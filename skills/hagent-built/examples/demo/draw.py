# Draws the demo's placeholder screens at 3x (390 x 844 design units). Real prototypes use Figma exports.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

S, W, H = 3, 390, 844
out = Path(__file__).parent / "screens"
out.mkdir(exist_ok=True)
font = lambda size: ImageFont.load_default(size * S)


def canvas(h=H, w=W, bg="#F6F3EE"):
    im = Image.new("RGB", (w * S, h * S), bg)
    return im, ImageDraw.Draw(im)


def box(d, x, y, w, h, fill, r=16):
    d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], r * S, fill=fill)


def text(d, x, y, s, size, fill="#1E1B18", anchor="la"):
    d.text((x * S, y * S), s, font=font(size), fill=fill, anchor=anchor)


def button(d, y, label, fill="#2F5D50"):  # 342 x 56 at x 24
    box(d, 24, y, 342, 56, fill, 28)
    text(d, 195, y + 28, label, 18, "#FFFFFF", "mm")


im, d = canvas(bg="#2F5D50")
box(d, 155, 362, 80, 80, "#F2C14E", 24)
text(d, 195, 470, "Demo", 28, "#FFFFFF", "ma")
im.save(out / "splash.png")

im, d = canvas()
box(d, 24, 120, 342, 342, "#E4DDD2", 32)
text(d, 24, 500, "Feel it on a real phone", 26)
text(d, 24, 544, "Taps, haptics, sounds and transitions.", 16, "#5B554E")
button(d, 744, "Continue")
im.save(out / "welcome.png")

im, d = canvas(h=1400)  # taller than the phone: it scrolls
text(d, 24, 72, "Home", 30)
box(d, 24, 130, 342, 180, "#2F5D50", 24)
text(d, 48, 160, "Daily reward", 22, "#FFFFFF")
text(d, 48, 196, "Tap to claim", 16, "#CFE3DC")
for i in range(7):
    y = 340 + i * 150
    box(d, 24, y, 342, 128, "#FFFFFF", 20)
    box(d, 40, y + 16, 96, 96, "#E4DDD2", 14)
    text(d, 152, y + 36, f"Item {i + 1}", 18)
    text(d, 152, y + 66, "Scroll to feel the page", 14, "#8A8178")
im.save(out / "home.png")

im, d = canvas(h=420, bg="#FFFFFF")  # bottom sheet: only the sheet, the player draws the dim
box(d, 171, 10, 48, 5, "#D8D2C8", 3)
text(d, 195, 196, "+50 coins", 26, anchor="ma")
text(d, 195, 236, "Your daily reward", 16, "#5B554E", "ma")
button(d, 300, "Claim")
im.save(out / "reward.png")
print("wrote", out)
