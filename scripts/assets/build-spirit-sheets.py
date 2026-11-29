"""Compose spirit-mount sprite sheets from source-conditioned meme cutouts.

Run with the project Python environment:
  D:/Anaconda3/envs/agent/python.exe scripts/assets/build-spirit-sheets.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
STUDIES = ROOT / "assets/processed/memes/studies"
PUBLIC = ROOT / "assets/game/memes/creatures"
FRAME = (336, 224)
FOOT = 220
CX = FRAME[0] // 2

# dx, dy, angle for pose 0/1/2. The game cycles these while riding and on greeting.
POSES = {
    "cow": (205, [(0, 0, 0), (0, -2, 1.5), (0, -1, -1.5)]),
    "penguin": (200, [(-2, 0, 0), (-3, -2, 2.8), (1, -1, -2.8)]),
    "duck": (210, [(0, 0, 0), (0, -2, 2), (0, -1, -2)]),
    "dog": (135, [(0, 0, 0), (0, -3, 1.2), (0, -1.5, -1.2)]),
}
SOURCES = {
    "cow": "mem-06-caodiniu-cutout.png",
    "penguin": "mem-07-gugugaga-cutout.png",
    "duck": "mem-03-jiangbanya-cutout.png",
    "dog": "mem-04-daodun-cutout.png",
    "cat": "mem-05-miaocuijiao-cat-cutout.png",
}
CAT_EARS = "mem-05-miaocuijiao-cone-cutout.png"


def fit_height(image: Image.Image, height: int) -> Image.Image:
    scale = height / image.height
    return image.resize((max(1, round(image.width * scale)), height), Image.LANCZOS)


def pose_frame(subject: Image.Image, height: int, dx: int, dy: int, angle: float) -> Image.Image:
    body = fit_height(subject, height)
    frame = Image.new("RGBA", FRAME, (0, 0, 0, 0))
    frame.alpha_composite(body, ((FRAME[0] - body.width) // 2 + dx, FOOT - body.height))
    if angle:
        frame = frame.rotate(angle, resample=Image.BICUBIC, center=(CX, FOOT), fillcolor=(0, 0, 0, 0))
    if dy:
        shifted = Image.new("RGBA", FRAME, (0, 0, 0, 0))
        shifted.alpha_composite(frame, (0, round(dy)))
        frame = shifted
    return frame


def cat_ear(cone: Image.Image, length: int, tilt: float) -> tuple[Image.Image, tuple[int, int]]:
    tip = cone.rotate(-55, expand=True, resample=Image.BICUBIC)
    scale = length / tip.height
    tip = tip.resize((max(1, round(tip.width * scale)), length), Image.LANCZOS)
    pad = max(tip.size) * 2
    canvas = Image.new("RGBA", (pad * 2, pad * 2), (0, 0, 0, 0))
    base = (pad, pad * 2 - 10)
    canvas.alpha_composite(tip, (base[0] - tip.width // 2, base[1] - tip.height))
    rotated = canvas.rotate(tilt, resample=Image.BICUBIC, center=base, fillcolor=(0, 0, 0, 0))
    return rotated, base


def cat_frame(body: Image.Image, cone: Image.Image, height: int, dx: int, dy: int, angle: float,
              ear_tilts: tuple[float, float]) -> Image.Image:
    frame = Image.new("RGBA", FRAME, (0, 0, 0, 0))
    top = FOOT - height
    body = fit_height(body, height)
    base_y = top + round(height * 0.34)
    for side, tilt in zip((-1, 1), ear_tilts):
        ear, base = cat_ear(cone, round(height * 0.75), tilt * -side)
        base_x = CX + side * round(body.width * 0.28)
        frame.alpha_composite(ear, (base_x - base[0], base_y - base[1]))
    frame.alpha_composite(body, (CX - body.width // 2 + dx, top))
    if angle:
        frame = frame.rotate(angle, resample=Image.BICUBIC, center=(CX, FOOT), fillcolor=(0, 0, 0, 0))
    if dy:
        shifted = Image.new("RGBA", FRAME, (0, 0, 0, 0))
        shifted.alpha_composite(frame, (0, dy))
        frame = shifted
    return frame


def portrait(frame: Image.Image) -> Image.Image:
    alpha = frame.getchannel("A").point(lambda value: 255 if value > 8 else 0)
    box = alpha.getbbox()
    if not box:
        raise ValueError("empty frame")
    pad = 4
    return frame.crop((max(0, box[0] - pad), max(0, box[1] - pad),
                       min(frame.width, box[2] + pad), min(frame.height, box[3] + pad)))


def checker(size: tuple[int, int], step: int = 16) -> Image.Image:
    image = Image.new("RGB", size, (238, 238, 238))
    draw = ImageDraw.Draw(image)
    for y in range(0, size[1], step):
        for x in range(0, size[0], step):
            if (x // step + y // step) % 2:
                draw.rectangle((x, y, x + step - 1, y + step - 1), fill=(208, 208, 208))
    return image


def main() -> None:
    PUBLIC.mkdir(parents=True, exist_ok=True)
    sheets: dict[str, list[Image.Image]] = {}
    for mount, (height, poses) in POSES.items():
        subject = Image.open(STUDIES / SOURCES[mount]).convert("RGBA")
        frames = [pose_frame(subject, height, dx, dy, angle) for dx, dy, angle in poses]
        sheets[mount] = frames
        sheet = Image.new("RGBA", (FRAME[0] * len(frames), FRAME[1]), (0, 0, 0, 0))
        for index, frame in enumerate(frames):
            sheet.alpha_composite(frame, (index * FRAME[0], 0))
        sheet.save(PUBLIC / f"meme-{mount}-frames.webp", "WEBP", quality=94, method=6)
        portrait(frames[0]).save(PUBLIC / f"meme-{mount}.webp", "WEBP", quality=95, method=6)
        print(f"{mount}: {len(frames)} frames -> {sheet.width}x{sheet.height}")

    body = Image.open(STUDIES / SOURCES["cat"]).convert("RGBA")
    cone = Image.open(STUDIES / CAT_EARS).convert("RGBA")
    cat_poses = [((0, 0, 0), (20, 20)), ((0, -2, 1.2), (24, 15)), ((0, -1, -1.2), (15, 24))]
    frames = [cat_frame(body, cone, 150, dx, dy, angle, tilts) for (dx, dy, angle), tilts in cat_poses]
    sheets["cat"] = frames
    sheet = Image.new("RGBA", (FRAME[0] * len(frames), FRAME[1]), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))
    sheet.save(PUBLIC / "meme-cat-frames.webp", "WEBP", quality=94, method=6)
    portrait(frames[0]).save(PUBLIC / "meme-cat.webp", "WEBP", quality=95, method=6)
    print(f"cat: {len(frames)} frames -> {sheet.width}x{sheet.height}")

    order = ["cow", "penguin", "duck", "dog", "cat"]
    scale = .58
    cell = (round(FRAME[0] * scale), round(FRAME[1] * scale))
    preview = Image.new("RGB", (cell[0] * 3 + 96, cell[1] * len(order)), (245, 245, 240))
    draw = ImageDraw.Draw(preview)
    for row, mount in enumerate(order):
        y = row * cell[1]
        draw.text((8, y + cell[1] // 2 - 5), mount, fill=(30, 40, 34))
        for column, frame in enumerate(sheets[mount]):
            thumb = frame.resize(cell, Image.LANCZOS)
            background = checker(cell)
            background.paste(thumb, (0, 0), thumb)
            preview.paste(background, (88 + column * cell[0], y))
    preview.save(STUDIES / "spirit-sheets-preview.png")
    print(f"preview -> {STUDIES / 'spirit-sheets-preview.png'}")


if __name__ == "__main__":
    main()