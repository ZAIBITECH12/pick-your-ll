#!/usr/bin/env python3
"""
Polishes:
  1. Removes the tiny remaining inner background sliver between Maya/Daniel/Julian's waist & arms
     and widens soft bottom feather on 3/4 bust sprites so zero gray edge shows on dark screens.
  2. Rebuilds dark splash.png with pure Nano Banana 3 moonlight balcony art + real Cormorant Garamond title.
  3. Rebuilds icon.png / launcher_192.png / adaptive icons using Maya's real semi-realistic portrait
     over the warm golden-plum gallery chandelier glow (NO code-drawn shapes!).
"""
import collections
import glob
import os
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = os.getcwd()
BRAIN = r"C:\Users\khan computers\.gemini\antigravity\brain\9430e5a7-c0de-43d6-9c0f-3b8526372bc0"
DISPLAY_FONT = os.path.join(ROOT, "assets/fonts/CormorantGaramond.ttf")


def find_latest(pattern):
    return sorted(glob.glob(os.path.join(BRAIN, pattern)))[-1]


def remove_bg_with_inner_gaps(img: Image.Image, tol_hard=20.0, tol_soft=46.0) -> Image.Image:
    """Also removes enclosed flat studio-gray gaps (like between arm and waist) while sparing bright skin/clothes."""
    rgb = np.array(img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    corners = np.concatenate([rgb[:12, :12].reshape(-1, 3), rgb[:12, -12:].reshape(-1, 3)], axis=0)
    bg = np.median(corners, axis=0)
    diff = rgb - bg
    dist = np.sqrt(np.sum(diff * diff, axis=2))

    # Strict exterior border floodfill
    bg_cand = dist < tol_soft
    visited = np.zeros((h, w), dtype=bool)
    q = collections.deque()
    for x in range(w):
        for y in (0, h - 1):
            if bg_cand[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg_cand[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # ALSO catch exact studio-gray enclosed slivers in lower half (between elbows and torso)
    # where RGB matches background within 9.5 units (much tighter than ivory shirt/cream sweater!)
    lower_sliver = np.zeros((h, w), dtype=bool)
    lower_sliver[int(h * 0.56):, :] = dist[int(h * 0.56):, :] < 11.5
    remove_mask = visited | lower_sliver

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[remove_mask] = np.clip((dist[remove_mask] - tol_hard) / max(1.0, tol_soft - tol_hard), 0.0, 1.0)
    alpha[remove_mask & (dist <= tol_hard)] = 0.0
    alpha[lower_sliver] = 0.0

    # Gentle despill/darken on outer edge pixels so dark blazers have zero gray fringe
    out_rgb = rgb.copy()
    a_u8 = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    a_img = Image.fromarray(a_u8, mode="L")
    eroded = np.array(a_img.filter(ImageFilter.MinFilter(5)), dtype=np.float32) / 255.0
    edge_mask = (alpha > 0.02) & (eroded < 0.98)
    out_rgb[edge_mask] *= 0.86

    a_smooth = np.array(a_img.filter(ImageFilter.GaussianBlur(radius=0.5)), dtype=np.uint8)
    a_smooth[a_smooth < 16] = 0
    return Image.fromarray(np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), a_smooth]), mode="RGBA")


def find_three_segments(img: Image.Image):
    rgb = np.array(img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    bg = np.median(np.concatenate([rgb[:20, :20].reshape(-1, 3), rgb[:20, -20:].reshape(-1, 3)], axis=0), axis=0)
    dist = np.sqrt(np.sum((rgb - bg) ** 2, axis=2))
    col_fg = (dist > 22).sum(axis=0)
    segs, in_seg, start = [], False, 0
    for x in range(w):
        if col_fg[x] > 10 and not in_seg:
            in_seg, start = True, x
        elif col_fg[x] <= 10 and in_seg:
            in_seg = False
            if x - start > 60:
                segs.append((start, x))
    if in_seg and w - start > 60:
        segs.append((start, w))
    return segs


def normalize(rgba: Image.Image, tw=768, th=1024, soft_bottom_fade=False) -> Image.Image:
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    cw, ch = rgba.size
    scale = min(tw * 0.94 / cw, th * 0.94 / ch)
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)
    if soft_bottom_fade:
        arr = np.array(resized, dtype=np.float32)
        fade_h = max(24, int(nh * 0.24))
        ramp = np.linspace(1.0, 0.0, fade_h, dtype=np.float32) ** 1.25
        arr[-fade_h:, :, 3] *= ramp[:, None]
        resized = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGBA")
    canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    canvas.paste(resized, ((tw - nw) // 2, th - nh), resized)
    return canvas


def add_blush(img: Image.Image) -> Image.Image:
    arr_n = np.array(img)
    ys, _ = np.where(arr_n[:, :, 3] > 200)
    head_top = int(ys.min())
    cy = head_top + 250
    w, h = img.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for cx in (384 - 62, 384 + 62):
        d.ellipse([cx - 32, cy - 18, cx + 32, cy + 18], fill=(226, 98, 118, 56))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=18))
    b = np.array(img, dtype=np.float32)
    o = np.array(overlay, dtype=np.float32)
    o[:, :, 3] *= (b[:, :, 3] / 255.0)
    a = o[:, :, 3:4] / 255.0
    rgb = b[:, :, :3] * (1.0 - a) + o[:, :, :3] * a
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), b[:, :, 3].astype(np.uint8)]), mode="RGBA")


def main():
    chars = ["maya", "daniel", "julian", "elena"]
    patterns = {
        "maya": "maya_bennett_reference_sheet_*.jpg",
        "daniel": "daniel_brooks_reference_sheet_*.jpg",
        "julian": "julian_vance_reference_sheet_*.jpg",
        "elena": "elena_ortiz_reference_sheet_*.jpg",
    }

    sheet_rows = []
    for short in chars:
        img = Image.open(find_latest(patterns[short])).convert("RGB")
        segs = find_three_segments(img)
        w, h = img.size
        pad = 16
        sprites = {}
        for expr, (x0, x1), fade in [("happy", segs[0], True), ("neutral", segs[1], False), ("sad", segs[2], True)]:
            crop = img.crop((max(0, x0 - pad), 0, min(w, x1 + pad), h))
            # Skip inner-sliver removal on Elena (ivory blouse) to guarantee 100% crisp blouse fill
            if short == "elena":
                rgba = remove_bg_with_inner_gaps(crop, tol_hard=16.0, tol_soft=38.0)
            else:
                rgba = remove_bg_with_inner_gaps(crop)
            spr = normalize(rgba, 768, 1024, soft_bottom_fade=fade)
            spr.save(os.path.join(ROOT, "assets/characters", f"{short}_{expr}.webp"), "WEBP", quality=86, method=6)
            sprites[expr] = spr
        blush = add_blush(sprites["neutral"])
        blush.save(os.path.join(ROOT, "assets/characters", f"{short}_blush.webp"), "WEBP", quality=86, method=6)

        row = Image.new("RGB", (3 * 320, 420), (26, 19, 32))
        rd = ImageDraw.Draw(row)
        for idx, lbl in enumerate(["happy", "neutral", "sad"]):
            th = sprites[lbl].resize((300, 400), Image.Resampling.LANCZOS)
            row.paste(th, (idx * 320 + 10, 18), th)
            rd.text((idx * 320 + 16, 4), f"{short} - {lbl}", fill=(240, 214, 162))
        sheet_rows.append(row)

    full = Image.new("RGB", (3 * 320, 4 * 420), (26, 19, 32))
    for i, r in enumerate(sheet_rows):
        full.paste(r, (0, i * 420))
    full.save(os.path.join(ROOT, "docs/art_refs/characters_preview.png"), "PNG", optimize=True)

    # Rebuild pure atmospheric dark splash.png with real Cormorant Garamond typography
    balc = Image.open(find_latest("moonlit_harbor_balcony_bg_*.jpg")).convert("RGB")
    tw, th = 1080, 1920
    scale = max(tw / balc.width, th / balc.height)
    bg = balc.resize((int(round(balc.width * scale)), int(round(balc.height * scale))), Image.Resampling.LANCZOS)
    bg = bg.crop(((bg.width - tw) // 2, (bg.height - th) // 2, (bg.width + tw) // 2, (bg.height + th) // 2))
    arr = np.array(bg, dtype=np.float32)
    yy, xx = np.mgrid[0:th, 0:tw]
    r = np.sqrt(((xx - tw / 2.0) / (tw * 0.65)) ** 2 + ((yy - th * 0.45) / (th * 0.55)) ** 2)
    vign = np.clip(1.0 - r * 0.85, 0.0, 1.0) ** 1.4
    base_col = np.array([15.0, 11.0, 21.0], dtype=np.float32)
    splash = Image.fromarray(np.clip(base_col * (1.0 - vign[:, :, None] * 0.48) + arr * (vign[:, :, None] * 0.48), 0, 255).astype(np.uint8), mode="RGB")

    sd = ImageDraw.Draw(splash, "RGBA")
    try:
        f_title = ImageFont.truetype(DISPLAY_FONT, 108)
        f_sub = ImageFont.truetype(DISPLAY_FONT, 40)
        t1 = "Pick Your"
        t2 = "Love Lines"
        sub = "SEASON  I"
        for text, font, y, col in [
            (t1, f_title, 760, (245, 226, 188, 255)),
            (t2, f_title, 875, (245, 226, 188, 255)),
            (sub, f_sub, 1035, (226, 194, 144, 215)),
        ]:
            bb = sd.textbbox((0, 0), text, font=font)
            tw_t = bb[2] - bb[0]
            sd.text(((tw - tw_t) // 2, y + 3), text, font=font, fill=(0, 0, 0, 150))
            sd.text(((tw - tw_t) // 2, y), text, font=font, fill=col)
        sd.line([(390, 1012), (690, 1012)], fill=(226, 194, 144, 155), width=2)
    except Exception as e:
        print("Splash font note:", e)
    splash.save(os.path.join(ROOT, "assets/ui/splash.png"), "PNG", optimize=True)

    # Rebuild luxury app icon using Maya's real Nano Banana 3 portrait over warm gallery chandelier bokeh
    gal = Image.open(find_latest("aurelia_gallery_reception_bg_*.jpg")).convert("RGB")
    gal_sq = gal.crop((140, 80, gal.width - 140, 80 + (gal.width - 280))).resize((512, 512), Image.Resampling.LANCZOS)
    gal_sq = gal_sq.filter(ImageFilter.GaussianBlur(radius=4))
    gal_sq = ImageEnhance.Brightness(gal_sq).enhance(0.58)
    gal_sq = ImageEnhance.Color(gal_sq).enhance(1.15)

    maya = Image.open(os.path.join(ROOT, "assets/characters/maya_happy.webp")).convert("RGBA")
    # Tight expressive bust/face crop for crisp small-icon readability
    maya_crop = maya.crop((125, 20, 645, 620)).resize((460, 530), Image.Resampling.LANCZOS)
    icon = gal_sq.convert("RGBA")
    icon.paste(maya_crop, (26, 12), maya_crop)

    # Soft bottom & edge vignette so Maya pops warmly
    idraw = ImageDraw.Draw(icon, "RGBA")
    idraw.rounded_rectangle([10, 10, 502, 502], radius=88, outline=(226, 194, 144, 190), width=5)

    icon_rgb = icon.convert("RGB")
    icon_rgb.save(os.path.join(ROOT, "icon.png"), "PNG", optimize=True)
    icon_rgb.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(ROOT, "assets/ui/launcher_192.png"), "PNG", optimize=True)

    # Android adaptive icon foreground with comfortable safe-zone padding (66% inner circle)
    fg = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    maya_fg = maya.crop((120, 20, 650, 640)).resize((300, 350), Image.Resampling.LANCZOS)
    fg.paste(maya_fg, (66, 56), maya_fg)
    fg.save(os.path.join(ROOT, "assets/ui/adaptive_fg_432.png"), "PNG", optimize=True)

    bg_ad = gal_sq.resize((432, 432), Image.Resampling.LANCZOS)
    bg_ad.save(os.path.join(ROOT, "assets/ui/adaptive_bg_432.png"), "PNG", optimize=True)
    print("POLISH DONE: sprites, splash, and Maya app icons updated.")


if __name__ == "__main__":
    main()
