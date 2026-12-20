#!/usr/bin/env python3
"""
OLEVS asset pipeline.

Turns the supplied asset pack into web-ready media:

  public/media/film/d/####.webp   desktop scrub sequence  (720x1280, 24 fps, 240 frames)
  public/media/film/m/####.webp   mobile scrub sequence   (540x960, 12 fps, every 2nd frame)
  public/media/stills/*.webp      one still per chapter (reduced-motion + posters)
  public/media/exploded/*.webp    exploded-view component layers (alpha, 3x upscaled)
  public/media/loupe-balance.webp

Usage:
  python3 scripts/prepare-assets.py /path/to/olevs_cinematic_assets

Requires ffmpeg on PATH and Pillow + numpy.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "media"

# Video 01 is the primary timeline. Video 02 and the product .webp show a
# different watch variant and are deliberately not exported.
VIDEO = "videos/01-main-cinematic-watch.mp4"
EXPLODED = "images/exploded/01-exploded-architecture-reference.png"

# Chapter stills (frame indices at 24 fps) used for reduced motion and posters.
STILLS = {
    "hero": 18,
    "dial": 52,
    "architecture": 110,
    "movement": 140,
    "case": 176,
    "durability": 206,
    "final": 236,
}

# Exploded view: component band in source pixels (title and labels excluded),
# and non-overlapping x boundaries between parts. Each slice receives a
# complementary feathered edge so the assembled image reconstructs seamlessly.
BAND = (10, 28, 525, 188)  # x0, y0, x1, y1
CUTS = [10, 72, 136, 192, 306, 386, 470, 525]
PARTS = ["crystal", "bezel", "dial", "movement", "case", "back", "bracelet"]
FEATHER = 3  # px (source) on each side of an internal cut
SCALE = 3


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True)


def export_sequence(src: Path, folder: Path, width: int, every: int, quality: int) -> int:
    folder.mkdir(parents=True, exist_ok=True)
    tmp = folder / "_tmp"
    tmp.mkdir(exist_ok=True)
    run([
        "ffmpeg", "-v", "error", "-y", "-i", str(src),
        "-vf", f"scale={width}:-2:flags=lanczos",
        "-c:v", "libwebp", "-quality", str(quality), "-compression_level", "6",
        str(tmp / "%04d.webp"),
    ])
    frames = sorted(tmp.glob("*.webp"))
    count = 0
    for i, f in enumerate(frames):
        if i % every == 0:
            shutil.move(str(f), folder / f"{i:04d}.webp")
            count += 1
    shutil.rmtree(tmp)
    return count


# Shot F burns in a logo card from frame ~200; crop the top band off its stills.
CROP_TOP = {"durability": 0.26, "final": 0.26}


def export_still(src: Path, frame: int, dest: Path, width: int = 900, crop_top: float = 0.0) -> None:
    crop = f"crop=iw:ih*{1 - crop_top:.3f}:0:ih*{crop_top:.3f}," if crop_top else ""
    run([
        "ffmpeg", "-v", "error", "-y", "-i", str(src),
        "-vf", f"select=eq(n\\,{frame}),{crop}scale={width}:-2:flags=lanczos",
        "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", str(dest),
    ])


def clean_exploded(img: Image.Image) -> np.ndarray:
    a = np.array(img.convert("RGB")).astype(np.float32)
    # Paint out the baked headline (top-left) and the leader lines below parts.
    # Fill from neighbouring background rather than pure black, so the
    # background estimate in luminance_alpha() stays smooth.
    a[0:40, 0:228] = a[44:48, 0:228].mean(axis=0, keepdims=True)
    for x, y0 in [(35, 166), (102, 172), (156, 166), (239, 166), (315, 166), (395, 183), (491, 183)]:
        side = (a[y0:200, x - 7 : x - 4] + a[y0:200, x + 5 : x + 8]) / 2
        a[y0:200, x - 3 : x + 4] = side.mean(axis=1, keepdims=True)
    return a


def luminance_alpha(rgb: np.ndarray) -> np.ndarray:
    """Alpha from brightness above an estimated background field.

    The source sits on a warm radial glow (max ~23/255). A min filter followed
    by a blur approximates that glow without the parts, so subtracting it lets
    the glow fall to zero alpha while dark steel keeps its body.
    """
    m = rgb.max(axis=2)
    field = Image.fromarray(m.clip(0, 255).astype(np.uint8), "L")
    field = field.filter(ImageFilter.MinFilter(31)).filter(ImageFilter.GaussianBlur(18))
    bg = np.array(field).astype(np.float32)
    t = np.clip((m - bg - 9.0) / 26.0, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def export_exploded(src: Path, folder: Path) -> dict:
    folder.mkdir(parents=True, exist_ok=True)
    rgb = clean_exploded(Image.open(src))
    x0, y0, x1, y1 = BAND
    band = rgb[y0:y1, :]
    alpha = luminance_alpha(band)

    layout = {"band": {"w": x1 - x0, "h": y1 - y0}, "parts": []}
    for i, name in enumerate(PARTS):
        a, b = CUTS[i], CUTS[i + 1]
        sa = a - (FEATHER if i > 0 else 0)
        sb = b + (FEATHER if i < len(PARTS) - 1 else 0)
        cols = np.arange(sa, sb, dtype=np.float32) + 0.5
        ramp = np.ones_like(cols)
        if i > 0:
            ramp *= np.clip((cols - (a - FEATHER)) / (2 * FEATHER), 0, 1)
        if i < len(PARTS) - 1:
            ramp *= np.clip(((b + FEATHER) - cols) / (2 * FEATHER), 0, 1)
        part_alpha = alpha[:, sa:sb] * ramp[None, :]
        part_rgb = band[:, sa:sb]
        rgba = np.dstack([part_rgb, part_alpha * 255]).clip(0, 255).astype(np.uint8)
        im = Image.fromarray(rgba, "RGBA")
        im = im.resize((im.width * SCALE, im.height * SCALE), Image.LANCZOS)
        r, g, bch, al = im.split()
        sharp = Image.merge("RGB", (r, g, bch)).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
        im = Image.merge("RGBA", (*sharp.split(), al))
        im.save(folder / f"{name}.webp", "WEBP", quality=88, method=6)
        layout["parts"].append({
            "id": name,
            "left": (sa - x0) / (x1 - x0),
            "width": (sb - sa) / (x1 - x0),
            "center": ((a + b) / 2 - x0) / (x1 - x0),
        })
    return layout


def export_loupe(src: Path, dest: Path) -> None:
    # Open-heart balance in the lower sub-dial (dial macro shot, frame 48).
    tmp = dest.with_suffix(".png")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", "select=eq(n\\,48)", "-frames:v", "1", str(tmp)])
    im = Image.open(tmp)
    box = (140, 770, 420, 1050)
    im.crop(box).resize((420, 420), Image.LANCZOS).filter(
        ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)
    ).save(dest, "WEBP", quality=82)
    tmp.unlink()


def main() -> None:
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    pack = Path(sys.argv[1]).resolve()
    video = pack / VIDEO
    OUT.mkdir(parents=True, exist_ok=True)

    d = export_sequence(video, OUT / "film" / "d", 720, 1, 66)
    m = export_sequence(video, OUT / "film" / "m", 540, 2, 64)
    stills = OUT / "stills"
    stills.mkdir(exist_ok=True)
    for name, frame in STILLS.items():
        export_still(video, frame, stills / f"{name}.webp", crop_top=CROP_TOP.get(name, 0.0))
    layout = export_exploded(pack / EXPLODED, OUT / "exploded")
    export_loupe(video, OUT / "loupe-balance.webp")

    manifest = {"desktop": {"count": d, "step": 1}, "mobile": {"count": m, "step": 2}, "exploded": layout}
    (ROOT / "src" / "data" / "media.generated.json").write_text(json.dumps(manifest, indent=2))
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
