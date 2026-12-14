#!/usr/bin/env python3
"""Evan's HeyGen digital twin for the corner of the Reels.

Cuts hook / middle / closing pieces out of the ElevenLabs voiceover, uploads each
to HeyGen, renders look "Evan Lange -- 43" lip-synced to it with a transparent
background (WebM + alpha), and downloads the clips. Max ~15 s of avatar total.

Usage: python3 video/heygen_avatar.py <voice.mp3> <outdir> hook:0.0-3.9 mid:21.3-26.9 close:31.2-35.7
The API key is injected by the session's network proxy (never put a key here).
"""
import json, subprocess, sys, time, uuid, urllib.request
from pathlib import Path

LOOK = "887428d81ca2415d9440ac2bdd2d38b1"  # Evan Lange -- 43 (digital twin)
API = "https://api.heygen.com"
H = {"X-Api-Key": "proxy-injected"}

def req(method, url, body=None, headers=None):
    h = dict(H, **(headers or {}))
    data = None
    if body is not None:
        data = json.dumps(body).encode(); h["Content-Type"] = "application/json"
    r = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e:
        sys.exit(f"{method} {url} -> {e.code}: {e.read().decode()[:400]}")

def upload(path):
    out = subprocess.run(["curl", "-s", "-X", "POST", f"{API}/v3/assets", "-H", "X-Api-Key: proxy-injected",
                          "-F", f"file=@{path};type=audio/mpeg"], capture_output=True, text=True).stdout
    return json.loads(out)["data"]["asset_id"]

def main():
    voice, outdir, segs = sys.argv[1], Path(sys.argv[2]), sys.argv[3:]
    outdir.mkdir(parents=True, exist_ok=True)
    total = sum(float(s.split(":")[1].split("-")[1]) - float(s.split(":")[1].split("-")[0]) for s in segs)
    if total > 15.5: sys.exit(f"{total:.1f}s of avatar requested; max is 15s")
    jobs = {}
    for s in segs:
        name, rng = s.split(":"); a, b = rng.split("-")
        mp3 = outdir / f"vo_{name}.mp3"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", a, "-to", b, "-i", voice, "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)
        asset = upload(mp3)
        r = req("POST", f"{API}/v3/videos", {"type": "avatar", "avatar_id": LOOK, "engine": {"type": "heygen-avatar-6"},
                "audio_asset_id": asset, "title": f"Lange corner avatar - {outdir.name} - {name}",
                "aspect_ratio": "auto", "resolution": "1080p", "output_format": "webm"},
                {"Idempotency-Key": str(uuid.uuid4())})
        jobs[name] = r["data"]["video_id"]; print(name, "->", jobs[name], flush=True)
    while jobs:
        time.sleep(15)
        for name, vid in list(jobs.items()):
            d = req("GET", f"{API}/v3/videos/{vid}")["data"]
            if d["status"] == "completed":
                subprocess.run(["curl", "-s", "-o", str(outdir / f"avatar_{name}.webm"), d["video_url"]], check=True)
                print(name, "done", flush=True); del jobs[name]
            elif d["status"] == "failed":
                sys.exit(f"{name} failed: {d.get('failure_message') or d}")

if __name__ == "__main__":
    main()
