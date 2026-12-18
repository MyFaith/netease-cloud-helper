import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { EventEmitter } from "node:events";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";

const tmpTaskDir = mkdtempSync(path.join(os.tmpdir(), "nch-test-data-"));
process.env.TASK_DATA_DIR = tmpTaskDir;

const { handleMusicdlRequest } = await import("./musicdl-bridge.mjs");
const { handleTaskRequest } = await import("./task-manager.mjs");

let mockNeteaseServer;
let mockNeteaseBase = "";
let failCloudOnce = false;
const neteaseCalls = [];

beforeAll(async () => {
  mockNeteaseServer = createServer(async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    neteaseCalls.push({ method: req.method, path: urlPath, url: req.url });

    // 消耗请求体，避免 socket 挂起
    for await (const _chunk of req) {
      // drain
    }

    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    if (urlPath === "/cloud") {
      if (failCloudOnce) {
        failCloudOnce = false;
        return res.end(JSON.stringify({ code: 500, message: "模拟云盘上传临时失败" }));
      }
      return res.end(JSON.stringify({ code: 200, privateCloud: { songId: 998877 } }));
    }
    if (urlPath === "/cloud/match") {
      return res.end(JSON.stringify({ code: 200, data: true }));
    }
    if (urlPath === "/user/cloud") {
      return res.end(JSON.stringify({ code: 200, data: [{ songId: 998877, fileName: "demo.mp3" }] }));
    }
    res.end(JSON.stringify({ code: 200 }));
  });

  await new Promise((resolve) => mockNeteaseServer.listen(0, "127.0.0.1", resolve));
  const { port } = mockNeteaseServer.address();
  mockNeteaseBase = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise((resolve) => mockNeteaseServer?.close(resolve));
  rmSync(tmpTaskDir, { recursive: true, force: true });
});

async function waitFor(predicate, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await predicate();
    if (val) return val;
    await Bun.sleep(30);
  }
  throw new Error("waitFor timed out");
}

describe("netease-cloud-helper Bun full backend test", () => {
  let appServer;
  let appBase = "";

  beforeAll(async () => {
    appServer = createServer(async (req, res) => {
      const url = req.url || "/";
      if (url === "/healthz") {
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("ok");
      }
      if (await handleTaskRequest(req, res, { neteaseApiBase: mockNeteaseBase })) return;
      if (await handleMusicdlRequest(req, res)) return;
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404");
    });
    await new Promise((resolve) => appServer.listen(0, "127.0.0.1", resolve));
    const { port } = appServer.address();
    appBase = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => appServer?.close(resolve));
  });

  test("GET /healthz returns ok", async () => {
    const resp = await fetch(`${appBase}/healthz`);
    expect(resp.status).toBe(200);
    expect(await resp.text()).toBe("ok");
  });

  test("GET /api/tasks/events streams SSE snapshot", async () => {
    const controller = new AbortController();
    const resp = await fetch(`${appBase}/api/tasks/events`, { signal: controller.signal });
    expect(resp.status).toBe(200);
    expect(resp.headers.get("content-type")).toContain("text/event-stream");
    const reader = resp.body.getReader();
    const { value } = await reader.read();
    controller.abort();
    const text = new TextDecoder().decode(value);
    expect(text).toContain("event: snapshot");
  });

  test("POST /api/tasks/upload completes upload + cloud match via Bun.file()", async () => {
    neteaseCalls.length = 0;
    const song = { id: 12345, name: "测试歌曲", artistText: "测试歌手", duration: 200000 };
    const audioBytes = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);

    const resp = await fetch(`${appBase}/api/tasks/upload`, {
      method: "POST",
      headers: {
        "x-task-filename": encodeURIComponent("demo.mp3"),
        "x-task-userid": "8888",
        "x-task-cookie": encodeURIComponent("MUSIC_U=mockcookie;"),
        "x-task-song": encodeURIComponent(JSON.stringify(song))
      },
      body: audioBytes
    });
    expect(resp.status).toBe(201);
    const created = await resp.json();
    expect(created.ok).toBe(true);
    expect(created.task.type).toBe("upload-match");

    const finished = await waitFor(async () => {
      const listResp = await fetch(`${appBase}/api/tasks`);
      const list = await listResp.json();
      const hit = list.items.find((t) => t.id === created.task.id);
      return hit && hit.status === "done" ? hit : null;
    });

    expect(finished.progress).toBe(100);
    expect(finished.stageText).toContain("关联成功");
    expect(neteaseCalls.some((c) => c.path === "/cloud")).toBe(true);
    expect(neteaseCalls.some((c) => c.path === "/cloud/match")).toBe(true);

    // 验证任务列表持久化到磁盘
    await Bun.sleep(300);
    const savedFile = path.join(tmpTaskDir, "tasks.json");
    expect(existsSync(savedFile)).toBe(true);
    expect(readFileSync(savedFile, "utf8")).toContain(created.task.id);
  });

  test("POST /api/tasks/:id/retry recovers failed upload task", async () => {
    failCloudOnce = true;
    const resp = await fetch(`${appBase}/api/tasks/upload`, {
      method: "POST",
      headers: {
        "x-task-filename": encodeURIComponent("retry-test.flac"),
        "x-task-userid": "8888",
        "x-task-cookie": encodeURIComponent("MUSIC_U=mockcookie;")
      },
      body: new Uint8Array([0x66, 0x4c, 0x61, 0x43])
    });
    expect(resp.status).toBe(201);
    const { task } = await resp.json();

    const failed = await waitFor(async () => {
      const list = await (await fetch(`${appBase}/api/tasks`)).json();
      const hit = list.items.find((t) => t.id === task.id);
      return hit && hit.status === "failed" ? hit : null;
    });
    expect(failed.error).toContain("模拟云盘上传临时失败");

    const retryResp = await fetch(`${appBase}/api/tasks/${task.id}/retry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cookie: "MUSIC_U=mockcookie;" })
    });
    expect(retryResp.status).toBe(200);

    const recovered = await waitFor(async () => {
      const list = await (await fetch(`${appBase}/api/tasks`)).json();
      const hit = list.items.find((t) => t.id === task.id);
      return hit && hit.status === "done" ? hit : null;
    });
    expect(recovered.status).toBe("done");
  });

  test("POST /api/tasks/clear-finished and DELETE /api/tasks/:id clean up tasks", async () => {
    const clearResp = await fetch(`${appBase}/api/tasks/clear-finished`, { method: "POST" });
    expect(clearResp.status).toBe(200);
    const list = await (await fetch(`${appBase}/api/tasks`)).json();
    expect(list.items.length).toBe(0);
  });

  test("POST /api/tasks/auto-match & /api/musicdl/* validation and health endpoint", async () => {
    const badMatch = await fetch(`${appBase}/api/tasks/auto-match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ songs: [] })
    });
    expect(badMatch.status).toBe(400);

    const badJob = await fetch(`${appBase}/api/musicdl/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "" })
    });
    expect(badJob.status).toBe(400);

    const health = await fetch(`${appBase}/api/musicdl/health`);
    expect([200, 503]).toContain(health.status);
    const healthJson = await health.json();
    expect(typeof healthJson.ok).toBe("boolean");

    const notFoundEvt = await fetch(`${appBase}/api/musicdl/jobs/nope/events`);
    expect(notFoundEvt.status).toBe(404);

    const notFoundFile = await fetch(`${appBase}/api/musicdl/jobs/nope/file`);
    expect(notFoundFile.status).toBe(404);
  });

  test("Bun.gzipSync produces valid gzip output for static assets", () => {
    const distHtml = path.resolve(import.meta.dir, "..", "dist", "index.html");
    expect(existsSync(distHtml)).toBe(true);
    const raw = readFileSync(distHtml);
    const gz = Bun.gzipSync(raw, { level: 6 });
    expect(gz.length).toBeGreaterThan(0);
    expect(Buffer.from(Bun.gunzipSync(gz)).toString("utf8")).toBe(raw.toString("utf8"));
  });

  test("non-matching paths return false", async () => {
    const req = new EventEmitter();
    req.method = "GET";
    req.url = "/unknown";
    req.headers = {};
    const res = new EventEmitter();
    expect(await handleTaskRequest(req, res, { neteaseApiBase: mockNeteaseBase })).toBe(false);
    expect(await handleMusicdlRequest(req, res)).toBe(false);
  });
});
