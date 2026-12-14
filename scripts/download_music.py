#!/usr/bin/env python3
"""
Search and download the best matching audio (preferring FLAC) via musicdl.
Outputs a single JSON object to stdout; all library logs go to stderr.
"""
import argparse
import contextlib
import json
import os
import re
import sys
import threading
import time
from pathlib import Path

from musicdl.musicdl import MusicClient

AUDIO_EXT_SCORE = {
    "flac": 1000,
    "wav": 800,
    "ape": 750,
    "alac": 700,
    "m4a": 220,
    "aac": 200,
    "mp3": 180,
    "ogg": 150,
}

DEFAULT_SOURCES = [
    "KuwoMusicClient",
    "TuneHubMusicClient",
    "QQMusicClient",
    "MiguMusicClient",
    "GDStudioMusicClient",
]

NOISE_KEYWORDS = ("伴奏", "instrumental", "karaoke", "dj", "remix", "live", "现场", "翻唱", "cover", "铃声")

SOURCE_LABELS = {
    "KuwoMusicClient": "酷我音乐",
    "TuneHubMusicClient": "TuneHub",
    "QQMusicClient": "QQ 音乐",
    "MiguMusicClient": "咪咕音乐",
    "GDStudioMusicClient": "GD 音乐台",
}


def emit_progress(stage: str, progress: int, text: str):
    payload = json.dumps({"stage": stage, "progress": max(0, min(100, int(progress))), "text": text}, ensure_ascii=False)
    sys.stderr.write(f"PROGRESS:{payload}\n")
    sys.stderr.flush()


def normalize_text(value: str) -> str:
    text = (value or "").lower()
    text = re.sub(r"\([^)]*\)|\[[^\]]*\]|（[^）]*）|【[^】]*】", " ", text)
    text = re.sub(r"[^\w\u4e00-\u9fff]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def score_candidate(song, target_title: str, target_artist: str, target_duration_s: float) -> tuple[float, bool]:
    ext = (getattr(song, "ext", "") or "").lower().lstrip(".")
    if ext not in AUDIO_EXT_SCORE:
        return (-1e9, False)
    if not getattr(song, "with_valid_download_url", False) and not getattr(song, "download_url", ""):
        return (-1e9, False)

    score = float(AUDIO_EXT_SCORE[ext])
    cand_title = getattr(song, "song_name", "") or ""
    cand_artist = getattr(song, "singers", "") or ""

    norm_target_title = normalize_text(target_title)
    norm_cand_title = normalize_text(cand_title)
    raw_target_lower = (target_title or "").lower()
    raw_cand_lower = cand_title.lower()

    if norm_target_title and norm_cand_title:
        if norm_cand_title == norm_target_title:
            score += 400
        elif norm_target_title in norm_cand_title or norm_cand_title in norm_target_title:
            score += 200
        else:
            score -= 100

    for noise in NOISE_KEYWORDS:
        if noise in raw_cand_lower and noise not in raw_target_lower:
            score -= 260

    norm_target_artist = normalize_text(target_artist)
    norm_cand_artist = normalize_text(cand_artist)
    if norm_target_artist and norm_cand_artist:
        target_tokens = [t for t in norm_target_artist.split(" ") if t]
        hits = sum(1 for t in target_tokens if t in norm_cand_artist)
        if hits == len(target_tokens) and hits > 0:
            score += 260
        elif hits > 0:
            score += 140
        else:
            score -= 80

    cand_duration = float(getattr(song, "duration_s", 0) or 0)
    if target_duration_s > 0 and cand_duration > 0:
        diff = abs(cand_duration - target_duration_s)
        if diff <= 5:
            score += 160
        elif diff <= 15:
            score += 60
        elif diff > 30:
            score -= 180

    size_bytes = float(getattr(song, "file_size_bytes", 0) or 0)
    if size_bytes > 0:
        score += min(size_bytes / (1024 * 1024), 80.0)

    is_lossless = ext in ("flac", "wav", "ape", "alac")
    is_good_title = bool(norm_target_title and (norm_cand_title == norm_target_title or norm_target_title in norm_cand_title))
    return (score, is_lossless and is_good_title and score >= 1400)


def is_valid_audio_file(path: Path) -> bool:
    if not path.is_file() or path.stat().st_size < 16 * 1024:
        return False
    ext = path.suffix.lower().lstrip(".")
    try:
        with path.open("rb") as fp:
            head = fp.read(32)
    except OSError:
        return False
    # Reject HTML/JSON error pages disguised as audio
    stripped = head.lstrip()
    if stripped.startswith((b"<", b"{", b"[")):
        return False
    if ext == "flac":
        return head.startswith(b"fLaC")
    if ext == "wav":
        return head.startswith(b"RIFF")
    return True


def find_downloaded_file(downloaded_infos, outdir: str) -> Path | None:
    for info in downloaded_infos or []:
        for attr in ("save_path", "_save_path"):
            p = getattr(info, attr, None)
            if p and is_valid_audio_file(Path(p)):
                return Path(p)
    files = sorted(
        (p for p in Path(outdir).rglob("*") if p.suffix.lower().lstrip(".") in AUDIO_EXT_SCORE and is_valid_audio_file(p)),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    return files[0] if files else None


def download_best(title: str, artist: str, duration_ms: float, outdir: str, sources: list[str]) -> dict:
    os.makedirs(outdir, exist_ok=True)
    keyword = f"{title} {artist}".strip() if artist else title.strip()
    target_duration_s = duration_ms / 1000.0 if duration_ms > 1000 else duration_ms

    candidates_pool = []

    for idx, source in enumerate(sources):
        label = SOURCE_LABELS.get(source, source)
        emit_progress("searching", int((idx / max(1, len(sources))) * 100), f"正在从 {label} 搜索音源…")
        cfg = {
            source: {
                "search_size_per_source": 5,
                "disable_print": True,
                "work_dir": outdir,
            }
        }
        overrides = {source: {"timeout": (6, 15)}}
        try:
            with contextlib.redirect_stdout(sys.stderr):
                client = MusicClient(
                    music_sources=[source],
                    init_music_clients_cfg=cfg,
                    requests_overrides=overrides,
                )
                results = client.search(keyword)
        except Exception as exc:
            print(f"[musicdl] search failed on {source}: {exc}", file=sys.stderr)
            continue

        candidates = results.get(source, []) if isinstance(results, dict) else []
        found_early_stop = False
        for song in candidates:
            score, early_stop = score_candidate(song, title, artist, target_duration_s)
            if score >= 0:
                candidates_pool.append((score, song, client))
            if early_stop:
                found_early_stop = True

        if found_early_stop:
            break

    if not candidates_pool:
        return {"ok": False, "error": "未找到可下载的匹配音源"}

    candidates_pool.sort(key=lambda item: item[0], reverse=True)

    file_path = None
    chosen_song = None
    for _, candidate_song, candidate_client in candidates_pool[:3]:
        ext_label = (getattr(candidate_song, "ext", "") or "audio").upper()
        src_label = SOURCE_LABELS.get(getattr(candidate_song, "source", "") or "", "音源")
        expected_bytes = int(getattr(candidate_song, "file_size_bytes", 0) or 0)
        emit_progress("downloading", 0, f"已匹配 {src_label} ({ext_label})，准备下载…")

        stop_monitor = threading.Event()

        def monitor_download():
            while not stop_monitor.is_set():
                current_bytes = 0
                for p in Path(outdir).rglob("*"):
                    if p.is_file() and p.suffix.lower().lstrip(".") in AUDIO_EXT_SCORE:
                        current_bytes = max(current_bytes, p.stat().st_size)
                if current_bytes > 0 and expected_bytes > 0:
                    pct = min(99, int((current_bytes / expected_bytes) * 100))
                    cur_mb = current_bytes / (1024 * 1024)
                    tot_mb = expected_bytes / (1024 * 1024)
                    emit_progress("downloading", pct, f"正在下载 {ext_label} ({cur_mb:.1f}/{tot_mb:.1f} MB)")
                elif current_bytes > 0:
                    cur_mb = current_bytes / (1024 * 1024)
                    emit_progress("downloading", 50, f"正在下载 {ext_label} ({cur_mb:.1f} MB)")
                stop_monitor.wait(0.35)

        monitor_thread = threading.Thread(target=monitor_download, daemon=True)
        monitor_thread.start()
        try:
            with contextlib.redirect_stdout(sys.stderr):
                downloaded = candidate_client.download([candidate_song])
        except Exception as exc:
            print(f"[musicdl] download failed: {exc}", file=sys.stderr)
            downloaded = []
        finally:
            stop_monitor.set()
            monitor_thread.join(timeout=1.0)

        file_path = find_downloaded_file(downloaded, outdir)
        if file_path:
            chosen_song = candidate_song
            break

    if not file_path or not chosen_song:
        return {"ok": False, "error": "音源下载失败或音频文件无效"}

    best_song = chosen_song
    emit_progress("downloading", 100, f"已下载 {(best_song.ext or 'audio').upper()}，准备上传云盘…")

    ext = file_path.suffix.lower().lstrip(".")
    safe_base = re.sub(r'[\\/:*?"<>|]+', "_", f"{title} - {artist}" if artist else title).strip() or file_path.stem
    final_name = f"{safe_base}.{ext}"

    return {
        "ok": True,
        "filePath": str(file_path),
        "fileName": final_name,
        "ext": ext,
        "size": file_path.stat().st_size,
        "source": getattr(best_song, "source", "") or "",
        "songName": getattr(best_song, "song_name", "") or title,
        "singers": getattr(best_song, "singers", "") or artist,
    }


def main():
    parser = argparse.ArgumentParser(description="Search & download music via musicdl")
    parser.add_argument("--title", required=True)
    parser.add_argument("--artist", default="")
    parser.add_argument("--duration", type=float, default=0)
    parser.add_argument("--outdir", required=True)
    parser.add_argument("--sources", default=",".join(DEFAULT_SOURCES))
    args = parser.parse_args()

    sources = [s.strip() for s in args.sources.split(",") if s.strip()]
    try:
        result = download_best(args.title, args.artist, args.duration, args.outdir, sources)
    except Exception as exc:
        result = {"ok": False, "error": str(exc)}

    sys.stdout.write(json.dumps(result, ensure_ascii=False) + "\n")
    sys.stdout.flush()
    if not result.get("ok"):
        sys.exit(1)


if __name__ == "__main__":
    main()
