#!/usr/bin/env python3
"""
Post-processes generated illustrations for "Pick Your Love Lines":
  - Characters: border-seeded chroma-key removal + soft alpha edge + despill
    -> compressed 768x1024 RGBA WebP
  - Backgrounds: aspect-fill crop/resize to 1080x1920 -> compressed RGB WebP
  - Splash screen: 1080x1920 dark PNG for Godot 4.3 boot splash
  - App Icon: 512x512 icon.png + 192x192 + 432x432 Android adaptive icons
  - Reference sheets: saved to docs/art_refs/ (not shipped in APK, via .gdignore)
"""
import collections
import glob
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.getcwd()
BRAIN = r"C:\Users\khan computers\.gemini\antigravity\brain\9430e5a7-c0de-43d6-9c0f-3b8526372bc0"


def find_latest(pattern):
    matches = sorted(glob.glob(os.path.join(BRAIN, pattern)))
    if not matches:
        return None
    return matches[-1]


def remove_chroma_bg(img: Image.Image, tol_hard: float = 52.0, tol_soft: float = 105.0) -> Image.Image:
    """
    Remove a flat solid backdrop (blue chroma or gray/white studio) using:
      1. Auto-sample median border color from the 4 corners.
      2. Border-seeded floodfill using Euclidean RGB distance so interior details
         (e.g. Julian's slate-blue eyes, Elena's ivory blouse) are NEVER erased.
      3. Anti-aliased soft alpha ramp along boundary pixels + gentle color despill.
    """
    rgb = np.array(img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape

    # Sample corner patches (16x16) to estimate exact backdrop RGB
    patch = 16
    corners = np.concatenate([
        rgb[:patch, :patch].reshape(-1, 3),
        rgb[:patch, -patch:].reshape(-1, 3),
        rgb[-patch:, :patch].reshape(-1, 3),
        rgb[-patch:, -patch:].reshape(-1, 3),
    ], axis=0)
    bg_color = np.median(corners, axis=0)
    is_blue_key = (bg_color[2] - max(bg_color[0], bg_color[1])) > 45.0

    # Euclidean color distance to backdrop
    diff = rgb - bg_color
    dist = np.sqrt(np.sum(diff * diff, axis=2))

    # Also detect strong chroma-blue similarity if blue screen is used
    if is_blue_key:
        blue_dominance = rgb[:, :, 2] - np.maximum(rgb[:, :, 0], rgb[:, :, 1])
        bg_candidate = (dist < tol_soft) | (blue_dominance > 55.0)
    else:
        bg_candidate = dist < tol_soft

    # Border-seeded BFS floodfill for connected background region
    visited = np.zeros((h, w), dtype=bool)
    queue = collections.deque()

    for x in range(w):
        for y in (0, h - 1):
            if bg_candidate[y, x] and not visited[y, x]:
                visited[y, x] = True
                queue.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg_candidate[y, x] and not visited[y, x]:
                visited[y, x] = True
                queue.append((y, x))

    while queue:
        cy, cx = queue.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_candidate[ny, nx]:
                visited[ny, nx] = True
                queue.append((ny, nx))

    # Compute smooth alpha ramp ONLY inside the connected background region
    alpha = np.ones((h, w), dtype=np.float32)
    alpha[visited] = np.clip((dist[visited] - tol_hard) / max(1.0, (tol_soft - tol_hard)), 0.0, 1.0)

    # Hard-clear definite background pixels inside visited region
    if is_blue_key:
        alpha[visited & (dist < tol_hard)] = 0.0
        blue_dom_v = (rgb[:, :, 2] - np.maximum(rgb[:, :, 0], rgb[:, :, 1])) > 65.0
        alpha[visited & blue_dom_v] = 0.0

    # Slight inward edge cleanup for blue fringe & despill
    out_rgb = rgb.copy()
    if is_blue_key:
        # Soft feather mask of the outer 3px boundary
        a_img = Image.fromarray((alpha * 255).astype(np.uint8), mode="L")
        eroded = np.array(a_img.filter(ImageFilter.MinFilter(5)), dtype=np.float32) / 255.0
        edge = (alpha > 0.01) & (eroded < 0.99)
        # Clamp excess blue channel on fringe pixels to max(R, G) * 1.04
        max_rg = np.maximum(out_rgb[:, :, 0], out_rgb[:, :, 1])
        out_rgb[:, :, 2] = np.where(
            edge & (out_rgb[:, :, 2] > max_rg),
            max_rg * 1.02,
            out_rgb[:, :, 2],
        )

    # Smooth alpha very slightly to eliminate jagged edges
    a_smooth = Image.fromarray(np.clip(alpha * 255, 0, 255).astype(np.uint8), mode="L")
    a_smooth = a_smooth.filter(ImageFilter.GaussianBlur(radius=0.6))
    a_arr = np.array(a_smooth, dtype=np.uint8)
    # Remove faint dust alpha < 12
    a_arr[a_arr < 12] = 0

    rgba = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), a_arr])
    return Image.fromarray(rgba, mode="RGBA")


def save_character_sprite(src_path: str, dst_path: str, target_w: int = 768, target_h: int = 1024):
    img = Image.open(src_path)
    rgba = remove_chroma_bg(img)

    # Trim empty transparent space horizontally + top, keep bottom flush nicely
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)

    # Scale to fit comfortably inside target canvas, bottom-aligned with small top headroom
    cw, ch = rgba.size
    max_w = int(target_w * 0.94)
    max_h = int(target_h * 0.95)
    scale = min(max_w / cw, max_h / ch)
    nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    px = (target_w - nw) // 2
    py = target_h - nh  # bottom-aligned so sprites sit cleanly above the dialogue box
    canvas.paste(resized, (px, py), resized)

    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    canvas.save(dst_path, "WEBP", quality=86, method=6, exact=False)
    kb = os.path.getsize(dst_path) / 1024
    print(f"CHAR {os.path.basename(dst_path):24s} -> {target_w}x{target_h} RGBA ({kb:.1f} KB)")


def save_cover_webp(src_path: str, dst_path: str, tw: int = 1080, th: int = 1920, q: int = 82):
    img = Image.open(src_path).convert("RGB")
    sw, sh = img.size
    scale = max(tw / sw, th / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    cropped = resized.crop((left, top, left + tw, top + th))
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    cropped.save(dst_path, "WEBP", quality=q, method=6)
    kb = os.path.getsize(dst_path) / 1024
    print(f"BG   {os.path.basename(dst_path):28s} -> {tw}x{th} RGB ({kb:.1f} KB)")


def save_cover_png(src_path: str, dst_path: str, tw: int, th: int):
    img = Image.open(src_path).convert("RGB")
    sw, sh = img.size
    scale = max(tw / sw, th / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    cropped = resized.crop((left, top, left + tw, top + th))
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    cropped.save(dst_path, "PNG", optimize=True)
    kb = os.path.getsize(dst_path) / 1024
    print(f"PNG  {os.path.basename(dst_path):28s} -> {tw}x{th} ({kb:.1f} KB)")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    if mode in ("bgs", "all"):
        bg_map = {
            "bg_gallery_exterior.webp": "aurelia_gallery_exterior_twilight_*.jpg",
            "bg_grand_gallery.webp": "aurelia_gallery_reception_bg_*.jpg",
            "bg_harbor_cafe.webp": "harborfront_cafe_dusk_*.jpg",
            "bg_estate_conservatory.webp": "conservatory_moonlit_bay_bg_*.jpg",
            "bg_restoration_studio.webp": "jewelry_workshop_morning_*.jpg",
            "bg_vault_corridor.webp": "aurelia_back_corridor_bg_*.jpg",
            "bg_balcony_finale.webp": "moonlit_harbor_balcony_bg_*.jpg",
            "bg_title.webp": "*title*.jpg",
        }
        for out_name, pat in bg_map.items():
            src = find_latest(pat)
            if src:
                save_cover_webp(src, os.path.join(ROOT, "assets/backgrounds", out_name))
            else:
                print(f"MISS BG: {pat}")

    if mode in ("ui", "all"):
        splash = find_latest("*splash*.jpg")
        if splash:
            save_cover_png(splash, os.path.join(ROOT, "assets/ui/splash.png"), 1080, 1920)
        icon = find_latest("*icon*.jpg")
        if icon:
            save_cover_png(icon, os.path.join(ROOT, "icon.png"), 512, 512)
            save_cover_png(icon, os.path.join(ROOT, "assets/ui/launcher_192.png"), 192, 192)
            save_cover_png(icon, os.path.join(ROOT, "assets/ui/adaptive_fg_432.png"), 432, 432)
            bg = Image.new("RGB", (432, 432), (20, 13, 27))
            bg.save(os.path.join(ROOT, "assets/ui/adaptive_bg_432.png"), "PNG", optimize=True)
            print("PNG  adaptive_bg_432.png          -> 432x432")

    if mode == "single_char":
        save_character_sprite(sys.argv[2], sys.argv[3])
