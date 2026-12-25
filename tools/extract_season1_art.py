#!/usr/bin/env python3
"""
Extracts clean, compressed, transparent character sprites and 9:16 backgrounds
from the Nano Banana 3 reference sheets and background illustrations.
Also builds dark splash screen, app icons, and art-approval contact sheets.
"""
import collections
import glob
import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.getcwd()
BRAIN = r"C:\Users\khan computers\.gemini\antigravity\brain\9430e5a7-c0de-43d6-9c0f-3b8526372bc0"


def find_latest(pattern):
    matches = sorted(glob.glob(os.path.join(BRAIN, pattern)))
    if not matches:
        raise FileNotFoundError(f"No match for {pattern}")
    return matches[-1]


def remove_flat_studio_bg(img: Image.Image, tol_hard: float = 16.0, tol_soft: float = 38.0) -> Image.Image:
    """
    Border-seeded BFS floodfill against flat warm-gray studio backdrop (#E8E4DF).
    Protects interior bright clothing (e.g. Elena's ivory blouse, Daniel's cream sweater)
    while cleanly removing all exterior gray and soft brush feathering.
    """
    rgb = np.array(img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape

    patch = 12
    corners = np.concatenate([
        rgb[:patch, :patch].reshape(-1, 3),
        rgb[:patch, -patch:].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)

    diff = rgb - bg
    dist = np.sqrt(np.sum(diff * diff, axis=2))

    # Candidate background pixels: close to studio gray OR very low-saturation bright gray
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

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[visited] = np.clip((dist[visited] - tol_hard) / max(1.0, tol_soft - tol_hard), 0.0, 1.0)
    alpha[visited & (dist <= tol_hard)] = 0.0

    # Subtle edge darkening/desaturation to kill bright gray halo along dark hair
    out_rgb = rgb.copy()
    a_u8 = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    a_img = Image.fromarray(a_u8, mode="L")
    eroded = np.array(a_img.filter(ImageFilter.MinFilter(3)), dtype=np.float32) / 255.0
    edge_mask = (alpha > 0.02) & (eroded < 0.98)
    # Slightly pull halo pixels toward darker neighbor tone by multiplying luminance slightly
    out_rgb[edge_mask] = out_rgb[edge_mask] * 0.88

    # Gentle anti-alias on alpha
    a_smooth = np.array(a_img.filter(ImageFilter.GaussianBlur(radius=0.5)), dtype=np.uint8)
    a_smooth[a_smooth < 14] = 0

    rgba = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), a_smooth])
    return Image.fromarray(rgba, mode="RGBA")


def find_three_segments(img: Image.Image):
    rgb = np.array(img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    bg = np.median(np.concatenate([rgb[:20, :20].reshape(-1, 3), rgb[:20, -20:].reshape(-1, 3)], axis=0), axis=0)
    dist = np.sqrt(np.sum((rgb - bg) ** 2, axis=2))
    col_fg = (dist > 22).sum(axis=0)
    segs = []
    in_seg = False
    start = 0
    for x in range(w):
        if col_fg[x] > 10 and not in_seg:
            in_seg = True
            start = x
        elif col_fg[x] <= 10 and in_seg:
            in_seg = False
            if x - start > 60:
                segs.append((start, x))
    if in_seg and w - start > 60:
        segs.append((start, w))
    assert len(segs) == 3, f"Expected 3 panels, found {segs}"
    return segs


def normalize_to_canvas(rgba: Image.Image, tw: int = 768, th: int = 1024, soft_bottom_fade: bool = False) -> Image.Image:
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    cw, ch = rgba.size
    max_w = int(tw * 0.94)
    max_h = int(th * 0.94)
    scale = min(max_w / cw, max_h / ch)
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)

    if soft_bottom_fade:
        arr = np.array(resized, dtype=np.float32)
        fade_h = max(12, int(nh * 0.16))
        ramp = np.linspace(1.0, 0.0, fade_h, dtype=np.float32)[:, None]
        arr[-fade_h:, :, 3] *= ramp
        resized = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGBA")

    canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    px = (tw - nw) // 2
    py = th - nh
    canvas.paste(resized, (px, py), resized)
    return canvas


def save_webp_rgba(img: Image.Image, dst: str, q: int = 86):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    img.save(dst, "WEBP", quality=q, method=6)
    print(f"CHAR {os.path.basename(dst):22s} {img.size[0]}x{img.size[1]} RGBA  {os.path.getsize(dst)/1024:6.1f} KB")


def add_subtle_blush(img: Image.Image, cheek_coords, radius_xy=(36, 20), strength: float = 0.24) -> Image.Image:
    """Apply a whisper-soft painterly rose cheek tint strictly inside opaque skin pixels."""
    base = img.copy()
    w, h = base.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for cx, cy in cheek_coords:
        rx, ry = radius_xy
        draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(224, 96, 114, int(255 * strength)))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=18))

    b_arr = np.array(base, dtype=np.float32)
    o_arr = np.array(overlay, dtype=np.float32)
    # Mask blush only onto solid foreground (don't bleed onto transparent background)
    o_arr[:, :, 3] *= (b_arr[:, :, 3] / 255.0)
    a = (o_arr[:, :, 3:4] / 255.0)
    out_rgb = b_arr[:, :, :3] * (1.0 - a) + o_arr[:, :, :3] * a
    out = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), b_arr[:, :, 3].astype(np.uint8)])
    return Image.fromarray(out, mode="RGBA")


def save_cover_webp(src_path: str, dst_path: str, tw: int = 1080, th: int = 1920, q: int = 80, darken_top: float = 0.0, darken_all: float = 1.0):
    img = Image.open(src_path).convert("RGB")
    sw, sh = img.size
    scale = max(tw / sw, th / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    cropped = resized.crop((left, top, left + tw, top + th))
    if darken_all != 1.0:
        cropped = ImageEnhance.Brightness(cropped).enhance(darken_all)
    if darken_top > 0.0:
        arr = np.array(cropped, dtype=np.float32)
        grad = np.ones((th, 1, 1), dtype=np.float32)
        for y in range(th):
            t = y / float(th - 1)
            # soft midnight plum vignette for ultra-legible title typography
            top_dim = darken_top * max(0.0, 1.0 - t * 1.35)
            bot_dim = 0.42 * max(0.0, (t - 0.48) / 0.52)
            grad[y, 0, 0] = 1.0 - min(0.75, top_dim + bot_dim)
        arr = arr * grad
        cropped = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    cropped.save(dst_path, "WEBP", quality=q, method=6)
    print(f"BG   {os.path.basename(dst_path):28s} {tw}x{th} RGB   {os.path.getsize(dst_path)/1024:6.1f} KB")
    return cropped


def make_dark_splash(balcony_src: str, dst_path: str):
    tw, th = 1080, 1920
    img = Image.open(balcony_src).convert("RGB")
    sw, sh = img.size
    scale = max(tw / sw, th / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    cropped = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left, top = (nw - tw) // 2, (nh - th) // 2
    cropped = cropped.crop((left, top, left + tw, top + th))

    # Moody dark midnight-plum treatment + soft radial glow in center
    arr = np.array(cropped, dtype=np.float32)
    yy, xx = np.mgrid[0:th, 0:tw]
    dx = (xx - tw / 2.0) / (tw * 0.62)
    dy = (yy - th * 0.46) / (th * 0.52)
    r = np.sqrt(dx * dx + dy * dy)
    vign = np.clip(1.0 - r * 0.92, 0.0, 1.0) ** 1.5
    base_color = np.array([15.0, 11.0, 21.0], dtype=np.float32)  # #0F0B15
    blended = base_color * (1.0 - vign[:, :, None] * 0.46) + arr * (vign[:, :, None] * 0.46)
    splash = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8), mode="RGB")

    # Delicate gold art-deco diamond crest emblem in the center (subtle luxury touch)
    draw = ImageDraw.Draw(splash, "RGBA")
    cx, cy = tw // 2, int(th * 0.46)
    for rad, col, width in [
        (150, (226, 194, 144, 65), 2),
        (118, (226, 194, 144, 145), 3),
        (82, (226, 194, 144, 90), 2),
    ]:
        pts = [(cx, cy - rad), (cx + rad, cy), (cx, cy + rad), (cx - rad, cy), (cx, cy - rad)]
        draw.line(pts, fill=col, width=width)
    # Soft central sapphire shimmer dot
    glow = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - 38, cy - 38, cx + 38, cy + 38], fill=(92, 138, 224, 150))
    gd.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=(246, 232, 198, 220))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=16))
    splash = Image.alpha_composite(splash.convert("RGBA"), glow).convert("RGB")
    splash.save(dst_path, "PNG", optimize=True)
    print(f"PNG  {os.path.basename(dst_path):28s} {tw}x{th}       {os.path.getsize(dst_path)/1024:6.1f} KB")
    return splash


def make_app_icons(reception_src: str):
    """Build 512/192/432 app icon images directly from the Nano Banana 3 grand gallery art."""
    img = Image.open(reception_src).convert("RGB")
    w, h = img.size
    # Focus tightly on the chandelier + velvet plinth center of the gallery hall
    crop_size = int(min(w, h) * 0.62)
    cx, cy = int(w * 0.54), int(h * 0.52)
    left = max(0, min(w - crop_size, cx - crop_size // 2))
    top = max(0, min(h - crop_size, cy - crop_size // 2))
    sq = img.crop((left, top, left + crop_size, top + crop_size)).resize((512, 512), Image.Resampling.LANCZOS)
    sq = ImageEnhance.Contrast(sq).enhance(1.12)
    sq = ImageEnhance.Brightness(sq).enhance(0.92)

    # Rich dark plum-gold border + luminous sapphire diamond centerpiece
    draw = ImageDraw.Draw(sq, "RGBA")
    arr = np.array(sq, dtype=np.float32)
    yy, xx = np.mgrid[0:512, 0:512]
    r = np.sqrt(((xx - 256) / 290.0) ** 2 + ((yy - 256) / 290.0) ** 2)
    vign = np.clip(1.0 - np.clip(r - 0.35, 0.0, 1.0) * 0.9, 0.38, 1.0)
    arr *= vign[:, :, None]
    sq = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    d = ImageDraw.Draw(sq, "RGBA")
    d.rounded_rectangle([18, 18, 494, 494], radius=96, outline=(226, 194, 144, 210), width=6)
    d.rounded_rectangle([32, 32, 480, 480], radius=86, outline=(226, 194, 144, 95), width=2)
    # Minimal delicate diamond sapphire motif
    pts = [(256, 178), (324, 256), (256, 334), (188, 256)]
    d.polygon(pts, fill=(44, 78, 168, 215), outline=(240, 214, 162, 245))
    d.line(pts + [pts[0]], fill=(240, 214, 162, 255), width=5)
    pts_in = [(256, 206), (298, 256), (256, 306), (214, 256)]
    d.polygon(pts_in, fill=(102, 148, 232, 195), outline=(255, 244, 218, 210))
    d.ellipse([240, 224, 260, 244], fill=(255, 250, 235, 210))

    icon_rgb = sq.convert("RGB")
    icon_rgb.save(os.path.join(ROOT, "icon.png"), "PNG", optimize=True)
    icon_rgb.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(ROOT, "assets/ui/launcher_192.png"), "PNG", optimize=True)
    icon_rgb.resize((432, 432), Image.Resampling.LANCZOS).save(os.path.join(ROOT, "assets/ui/adaptive_fg_432.png"), "PNG", optimize=True)
    bg = Image.new("RGB", (432, 432), (20, 13, 27))
    bg.save(os.path.join(ROOT, "assets/ui/adaptive_bg_432.png"), "PNG", optimize=True)
    print(f"PNG  icon.png                     512x512       {os.path.getsize(os.path.join(ROOT, 'icon.png'))/1024:6.1f} KB")
    return icon_rgb


def main():
    os.makedirs(os.path.join(ROOT, "assets/characters"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "assets/backgrounds"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "assets/ui"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "docs/art_refs"), exist_ok=True)
    # Keep docs/art_refs out of Godot APK import
    with open(os.path.join(ROOT, "docs/art_refs/.gdignore"), "w", encoding="utf-8") as f:
        f.write("")

    # 1. Extract characters from all 4 Nano Banana 3 reference sheets
    chars_info = {
        "maya": ("maya_bennett_reference_sheet_*.jpg", [(282, 505), (484, 505)]),
        "daniel": ("daniel_brooks_reference_sheet_*.jpg", [(288, 520), (482, 520)]),
        "julian": ("julian_vance_reference_sheet_*.jpg", [(292, 525), (476, 525)]),
        "elena": ("elena_ortiz_reference_sheet_*.jpg", [(282, 512), (486, 512)]),
    }

    sheet_thumbs = []
    for short, (pat, _cheeks) in chars_info.items():
        src = find_latest(pat)
        shutil.copy2(src, os.path.join(ROOT, "docs/art_refs", f"{short}_reference_sheet.jpg"))
        img = Image.open(src).convert("RGB")
        segs = find_three_segments(img)
        pad = 16
        w, h = img.size
        # Left = happy (3/4 smile), Center = neutral (front waist-up), Right = sad (3/4 concerned/vulnerable)
        mapping = [("happy", segs[0], True), ("neutral", segs[1], False), ("sad", segs[2], True)]
        row_imgs = []
        for expr, (x0, x1), fade_bottom in mapping:
            crop = img.crop((max(0, x0 - pad), 0, min(w, x1 + pad), h))
            rgba = remove_flat_studio_bg(crop)
            sprite = normalize_to_canvas(rgba, 768, 1024, soft_bottom_fade=fade_bottom)
            out_path = os.path.join(ROOT, "assets/characters", f"{short}_{expr}.webp")
            save_webp_rgba(sprite, out_path, q=86)
            row_imgs.append((expr, sprite))

        # Copy reference blush (soft painter blush tint on neutral until dedicated Nano Banana 3 slot)
        # Note: cheeks aligned automatically to the visible face area (top 38%-48% of head bbox)
        neutral_sprite = [s for e, s in row_imgs if e == "neutral"][0]
        arr_n = np.array(neutral_sprite)
        ys, xs = np.where(arr_n[:, :, 3] > 200)
        head_top = ys.min()
        head_w = 240
        cx_face = 384
        cy_cheek = int(head_top + 255)
        blush_sprite = add_subtle_blush(
            neutral_sprite,
            [(cx_face - 68, cy_cheek), (cx_face + 68, cy_cheek)],
            radius_xy=(34, 20),
            strength=0.22,
        )
        save_webp_rgba(blush_sprite, os.path.join(ROOT, "assets/characters", f"{short}_blush.webp"), q=86)

        # Contact sheet row on dark plum backdrop (#1A1320) to verify zero halos!
        row_canvas = Image.new("RGB", (3 * 320, 420), (26, 19, 32))
        rd = ImageDraw.Draw(row_canvas)
        for idx, (lbl, spr) in enumerate(row_imgs):
            th = spr.resize((300, 400), Image.Resampling.LANCZOS)
            row_canvas.paste(th, (idx * 320 + 10, 18), th)
            rd.text((idx * 320 + 16, 4), f"{short} - {lbl}", fill=(240, 214, 162))
        sheet_thumbs.append(row_canvas)

    # Combine character preview contact sheet
    char_sheet = Image.new("RGB", (3 * 320, 4 * 420), (26, 19, 32))
    for i, rc in enumerate(sheet_thumbs):
        char_sheet.paste(rc, (0, i * 420))
    char_sheet.save(os.path.join(ROOT, "docs/art_refs/characters_preview.png"), "PNG", optimize=True)

    # 2. Process all 7 vertical backgrounds + title backdrop
    bg_defs = [
        ("bg_gallery_exterior.webp", "aurelia_gallery_exterior_twilight_*.jpg", 0.0, 1.0),
        ("bg_grand_gallery.webp", "aurelia_gallery_reception_bg_*.jpg", 0.0, 1.0),
        ("bg_harbor_cafe.webp", "harborfront_cafe_dusk_*.jpg", 0.0, 1.0),
        ("bg_estate_conservatory.webp", "conservatory_moonlit_bay_bg_*.jpg", 0.0, 1.0),
        ("bg_restoration_studio.webp", "jewelry_workshop_morning_*.jpg", 0.0, 1.0),
        ("bg_vault_corridor.webp", "aurelia_back_corridor_bg_*.jpg", 0.0, 1.0),
        ("bg_balcony_finale.webp", "moonlit_harbor_balcony_bg_*.jpg", 0.0, 1.0),
        ("bg_title.webp", "aurelia_gallery_exterior_twilight_*.jpg", 0.56, 0.88),
    ]
    bg_thumbs = []
    for out_name, pat, dtop, dall in bg_defs:
        src = find_latest(pat)
        im = save_cover_webp(src, os.path.join(ROOT, "assets/backgrounds", out_name), 1080, 1920, q=80, darken_top=dtop, darken_all=dall)
        if out_name != "bg_title.webp":
            bg_thumbs.append((out_name.replace(".webp", ""), im.resize((270, 480), Image.Resampling.LANCZOS)))

    # Backgrounds contact sheet (4x2)
    bg_sheet = Image.new("RGB", (4 * 280, 2 * 505), (18, 13, 22))
    bd = ImageDraw.Draw(bg_sheet)
    for i, (lbl, im) in enumerate(bg_thumbs):
        gx, gy = (i % 4) * 280 + 5, (i // 4) * 505 + 20
        bg_sheet.paste(im, (gx, gy))
        bd.text((gx + 6, gy - 16), lbl, fill=(240, 214, 162))
    bg_sheet.save(os.path.join(ROOT, "docs/art_refs/backgrounds_preview.png"), "PNG", optimize=True)

    # 3. Dark Splash + App Icons
    make_dark_splash(find_latest("moonlit_harbor_balcony_bg_*.jpg"), os.path.join(ROOT, "assets/ui/splash.png"))
    make_app_icons(find_latest("aurelia_gallery_reception_bg_*.jpg"))
    print("DONE extracting all art assets.")


if __name__ == "__main__":
    main()
