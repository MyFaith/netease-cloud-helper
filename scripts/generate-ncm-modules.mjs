#!/usr/bin/env bun
/**
 * 生成 NeteaseCloudMusicApi 的接口模块清单。
 *
 * 接口包默认在启动时扫描目录动态加载模块，打包成单文件后找不到这些文件。
 * 这里在构建前把每个模块改成静态导入，生成的清单随项目一起提交。
 *
 *   bun run generate:ncm
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const pkgJsonPath = require.resolve("NeteaseCloudMusicApi/package.json");
const pkgDir = path.dirname(pkgJsonPath);
const pkg = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
const moduleDir = path.join(pkgDir, "module");

// 与接口包 getModulesDefinitions 的规则保持一致：倒序加载，下划线转路径
const special = {
  "daily_signin.js": "/daily_signin",
  "fm_trash.js": "/fm_trash",
  "personal_fm.js": "/personal_fm"
};
const files = readdirSync(moduleDir).filter((file) => file.endsWith(".js")).reverse();

const lines = [
  "// 本文件由 scripts/generate-ncm-modules.mjs 自动生成，请勿手动编辑。",
  `// 当前对应 NeteaseCloudMusicApi ${pkg.version}；升级依赖后请执行：bun run generate:ncm`,
  ""
];

files.forEach((file, index) => {
  lines.push(`import m${index} from "../node_modules/NeteaseCloudMusicApi/module/${file}";`);
});

lines.push("", "export const ncmModuleDefs = [");
files.forEach((file, index) => {
  const identifier = file.split(".")[0];
  const route = special[file] || `/${identifier.replace(/_/g, "/")}`;
  lines.push(`  { identifier: ${JSON.stringify(identifier)}, route: ${JSON.stringify(route)}, module: m${index} },`);
});
lines.push("];", "");

const outFile = path.join(SCRIPTS_DIR, "ncm-modules.generated.mjs");
writeFileSync(outFile, lines.join("\n"), "utf8");
console.log(`接口模块清单已生成：${files.length} 个（NeteaseCloudMusicApi ${pkg.version}）`);
