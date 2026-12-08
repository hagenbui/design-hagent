#!/usr/bin/env python3
"""Composite ONE identical phone (same size, position, bezel on every shot) with the real app screen onto a
phone-free scene, with optional cut-out props behind and in front of it.

usage:
  compose_phone.py play-shot scene.png screen.png out.png [--props props.json] [--body "#6A3E1E"]
  compose_phone.py ios-shot  scene.png screen.png out.png ...
  add --edit-crop crop.png to also write the bottom 2:3 of the shot (the props-in-context edit input) and crop.json
  (where the crop and the screen sit), which scripts/merge_props.py reads.

Geometry (fractions of the canvas): the phone is centered and runs from 26.3% to 97.5% of the height (about 60% of
the width on a 9:16 Play shot); width is capped at 70%, so on the taller iOS canvas it is anchored at 97.5% and starts
lower, leaving more headline room and no dead space. Height follows the screen's own ratio. The scene is
cover-fitted to the canvas (no stretching).

props.json, coordinates as fractions of the canvas:
  [{"img": "kit/prop_2.png", "cx": 0.115, "by": 0.955, "w": 0.22, "layer": "front"}, ...]
  cx = center x, by = bottom y, w = width; layer "back" (behind the phone) or "front".
Front props may cover the bezel and the screen's outer margin only (SAFE, about 3.7% of the phone width); the
script refuses a layout that reaches further into the screen, so no button or label is ever hidden.
"""
import json, math, sys
from PIL import Image, ImageDraw, ImageFilter

MARK = (1, 2, 3)  # sentinel color for the corner flood fill
SIZES = {"play-shot": (1080, 1920), "ios-shot": (1320, 2868)}


def hex_rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def cover(scene, W, H):
    k = max(W / scene.width, H / scene.height)
    scene = scene.resize((round(scene.width * k), round(scene.height * k)), Image.LANCZOS)
    return scene.crop(((scene.width - W) // 2, 0, (scene.width - W) // 2 + W, H)).convert("RGBA")


def lum(p): return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]


def clean_screen(im):
    """Remove what bleeds as a seam inside the bezel: transparent rounded corners (they turn black or white) and a
    thin light frame edge or stroke from the Figma export. A screen whose own background is light all the way to
    the edge keeps it, because only a light edge that differs from the content just inside is trimmed."""
    im = im.convert("RGBA"); im = im.crop(im.getbbox() or (0, 0, im.width, im.height))
    w, h = im.size; px = im.load(); k = max(2, round(w * 0.02))
    ring = sorted((px[x, y][:3] for x in range(k, w - k, 4) for y in (k, h - 1 - k)), key=lum)
    flat = Image.new("RGBA", im.size, ring[len(ring) // 2] + (255,)); flat.alpha_composite(im); im = flat.convert("RGB")
    for _ in range(6):
        px = im.load(); w, h = im.size
        sides = {"top": ([px[x, 0] for x in range(0, w, 3)], [px[x, 6] for x in range(0, w, 3)]),
                 "bottom": ([px[x, h - 1] for x in range(0, w, 3)], [px[x, h - 7] for x in range(0, w, 3)]),
                 "left": ([px[0, y] for y in range(0, h, 3)], [px[6, y] for y in range(0, h, 3)]),
                 "right": ([px[w - 1, y] for y in range(0, h, 3)], [px[w - 7, y] for y in range(0, h, 3)])}
        cut = [n for n, (o, i) in sides.items()
               if sum(lum(a) > 200 and lum(a) - lum(b) > 30 for a, b in zip(o, i)) > 0.6 * len(o)]
        if not cut: break
        im = im.crop((int("left" in cut), int("top" in cut), w - int("right" in cut), h - int("bottom" in cut)))
    # The export's rounded light edge survives at the corners: walk each corner's diagonal inward, and fill a light
    # arc found there with the screen's edge color, kept only if the fill stays inside that corner (never the UI).
    w, h = im.size; zone = round(w * 0.2); fill = ring[len(ring) // 2]
    for cx, cy, dx, dy in ((0, 0, 1, 1), (w - 1, 0, -1, 1), (0, h - 1, 1, -1), (w - 1, h - 1, -1, -1)):
        for i in range(zone // 2):
            x, y = cx + dx * i, cy + dy * i; v = im.getpixel((x, y))
            if lum(v) > 200 and lum(v) - lum(fill) > 30:
                trial = im.copy(); ImageDraw.floodfill(trial, (x, y), MARK, thresh=40); tp = trial.load()
                x0, x1 = (0, zone) if dx > 0 else (w - zone, w); y0, y1 = (0, zone) if dy > 0 else (h - zone, h)
                edge_x, edge_y = (x1 - 1 if dx > 0 else x0), (y1 - 1 if dy > 0 else y0)
                leaked = any(tp[edge_x, yy] == MARK for yy in range(y0, y1)) or any(tp[xx, edge_y] == MARK for xx in range(x0, x1))
                if not leaked:
                    for yy in range(y0, y1):
                        for xx in range(x0, x1):
                            if tp[xx, yy] == MARK: im.putpixel((xx, yy), fill)
                break
    return im


def screen_seams(img, box, r, n=400):
    """Count points on the screen's rounded edge (2 px in) that are much lighter than the screen 14 px further in:
    a frame edge, stroke or corner showing between the bezel and the UI."""
    px = img.load(); bad = 0
    def at(d, t):
        x0, y0, x1, y1 = box[0] + d, box[1] + d, box[2] - d, box[3] - d; rr = max(1, r - d)
        side, f = int(t), t - int(t)
        cs = [(x0 + rr, y0 + rr, math.pi), (x1 - rr, y0 + rr, 1.5 * math.pi), (x1 - rr, y1 - rr, 0), (x0 + rr, y1 - rr, 0.5 * math.pi)]
        cx, cy, a0 = cs[side]
        if f < 0.5: a = a0 + math.pi / 2 * f * 2; return cx + rr * math.cos(a), cy + rr * math.sin(a)
        a = a0 + math.pi / 2; nx, ny, na = cs[(side + 1) % 4]; g = (f - 0.5) * 2
        sx, sy, ex, ey = cx + rr * math.cos(a), cy + rr * math.sin(a), nx + rr * math.cos(na), ny + rr * math.sin(na)
        return sx + (ex - sx) * g, sy + (ey - sy) * g
    for i in range(n):
        (a, b), (c, e) = at(2, 4 * i / n), at(14, 4 * i / n)
        edge, inner = lum(px[int(a), int(b)]), lum(px[int(c), int(e)])
        if edge > 190 and edge - inner > 40: bad += 1
    return bad


def place(canvas, p, W, H, sbox, safe):
    im = Image.open(p["img"]).convert("RGBA")
    w = round(p["w"] * W); h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
    x, y = round(p["cx"] * W - w / 2), round(p["by"] * H) - h
    if x < 0 or y < 0 or x + w > W or y + h > H:
        sys.exit(f"refused: {p['img']} would be cut at the canvas edge (never-crop rule)")
    if p.get("layer") == "front":
        sx0, sy0, sx1, sy1 = sbox; a = im.split()[3].load()
        bad = sum(1 for yy in range(0, h, 4) for xx in range(0, w, 4)
                  if a[xx, yy] > 40 and sx0 + safe < x + xx < sx1 - safe and sy0 < y + yy < sy1)
        if bad:
            sys.exit(f"refused: front prop {p['img']} covers the app screen ({bad} sample points); move or shrink it")
    al = im.split()[3].point(lambda v: min(90, v)); sh = Image.new("RGBA", im.size, (60, 40, 20, 0)); sh.putalpha(al)
    pad = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0)); pad.alpha_composite(sh, (40, 58))
    canvas.alpha_composite(pad.filter(ImageFilter.GaussianBlur(18)), (x - 40, y - 40)); canvas.alpha_composite(im, (x, y))


def compose(kind, scene_p, screen_p, out_p, props=(), body="#2B2B2E"):
    W, H = SIZES[kind]; canvas = cover(Image.open(scene_p), W, H); screen = clean_screen(Image.open(screen_p))
    # Size the phone to run from the top line (26.3%) to 97.5% of the height (no dead space below), capped at 70% of
    # the width; on taller canvases (iOS) the cap wins and the phone is anchored at the bottom instead.
    ratio = (screen.height / screen.width) * (1 - 2 * 0.0216) + 2 * 0.0216
    BW = round(min(W * 0.70, H * (0.975 - 0.263) / ratio)); BEZEL = round(BW * 0.0216); SW = BW - 2 * BEZEL
    SH = round(SW * screen.height / screen.width); BH = SH + 2 * BEZEL
    X, Y = (W - BW) // 2, max(round(H * 0.263), round(H * 0.975) - BH); R = round(BW * 0.117); safe = round(BW * 0.037)
    sbox = (X + BEZEL, Y + BEZEL, X + BEZEL + SW, Y + BEZEL + SH)
    if Y + BH > H: sys.exit("refused: phone would run off the bottom; use a taller canvas or a shorter screen")
    for p in props:
        if p.get("layer") != "front": place(canvas, p, W, H, sbox, safe)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((X, Y + BW // 27, X + BW, Y + BH + BW // 27), R, fill=(40, 30, 20, 110))
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(BW // 23)))
    c = hex_rgb(body); light = tuple(min(255, v + 45) for v in c)
    phone = Image.new("RGBA", (BW, BH), (0, 0, 0, 0)); d = ImageDraw.Draw(phone)
    d.rounded_rectangle((0, 0, BW - 1, BH - 1), R, fill=c + (255,))
    d.rounded_rectangle((3, 3, BW - 4, BH - 4), R - 3, outline=light + (255,), width=3)
    canvas.alpha_composite(phone, (X, Y))
    m = Image.new("L", (SW, SH), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, SW - 1, SH - 1), R - BEZEL, fill=255)
    canvas.paste(screen.resize((SW, SH), Image.LANCZOS), sbox[:2], m)
    # Thin dark glass edge over the screen's outer pixel, like a real display border, so no anti-aliased halo shows.
    ImageDraw.Draw(canvas).rounded_rectangle((sbox[0] - 1, sbox[1] - 1, sbox[2], sbox[3]), R - BEZEL + 1,
                                             outline=tuple(v // 3 for v in c) + (255,), width=2)
    seams = screen_seams(canvas, sbox, R - BEZEL)
    for p in props:
        if p.get("layer") == "front": place(canvas, p, W, H, sbox, safe)
    canvas.convert("RGB").save(out_p)
    return {"canvas": (W, H), "phone": (X, Y, BW, BH), "body_ratio": round(BH / BW, 2), "top_pct": round(100 * Y / H, 1),
            "bottom_pct": round(100 * (Y + BH) / H, 1), "screen": sbox, "safe": safe, "screen_seams": seams}


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 4 or a[0] not in SIZES: sys.exit(__doc__)
    props = json.load(open(a[a.index("--props") + 1])) if "--props" in a else []
    body = a[a.index("--body") + 1] if "--body" in a else "#2B2B2E"
    r = compose(a[0], a[1], a[2], a[3], props, body); print(r)
    if r["screen_seams"]:
        print(f"bleed: {r['screen_seams']} light points between the bezel and the screen; re-export the staged screen "
              "with no corner radius, stroke or frame edge, then compose again", file=sys.stderr); sys.exit(4)
    if "--edit-crop" in a:  # the image generator edits at 2:3, so hand it the bottom 2:3, where the phone and props are
        crop_p = a[a.index("--edit-crop") + 1]; W, H = r["canvas"]; ch = min(H, round(W * 1.5))
        Image.open(a[3]).crop((0, H - ch, W, H)).save(crop_p)
        json.dump({"crop_y": H - ch, "crop_h": ch, **{k: r[k] for k in ("canvas", "phone", "screen", "safe")}}, open(crop_p.rsplit(".", 1)[0] + ".json", "w"))
