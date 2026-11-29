"""Compose source-conditioned multi-view opening sprite sheets.

Run with the project Python environment:
  D:/Anaconda3/envs/agent/python.exe scripts/assets/build-opening-multiview.py
"""

from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[2]
STUDIES = ROOT / "assets/processed/memes/studies"
RUNTIME = ROOT / "assets/game/memes/opening"
FRAME = (336, 224)
FOOT = 220


def cutout(source: Image.Image) -> Image.Image:
    image = source.convert("RGBA")
    pixels = image.load()
    width, height = image.size
    seen = bytearray(width * height)
    queue: deque[tuple[int, int]] = deque()

    def background(red: int, green: int, blue: int) -> bool:
        return red > 70 and blue > 50 and red - green > 35 and blue - green > 22

    def visit(x: int, y: int) -> None:
        if x < 0 or y < 0 or x >= width or y >= height:
            return
        index = y * width + x
        if seen[index]:
            return
        red, green, blue, alpha = pixels[x, y]
        if alpha < 12 or not background(red, green, blue):
            return
        seen[index] = 1
        queue.append((x, y))

    for x in range(width):
        visit(x, 0)
        visit(x, height - 1)
    for y in range(height):
        visit(0, y)
        visit(width - 1, y)
    while queue:
        x, y = queue.popleft()
        pixels[x, y] = (255, 255, 255, 0)
        visit(x - 1, y)
        visit(x + 1, y)
        visit(x, y - 1)
        visit(x, y + 1)

    for y in range(height):
        for x in range(width):
            red, green, blue, alpha = pixels[x, y]
            if not alpha:
                continue
            if red > green + 30 and blue > green + 30:
                pixels[x, y] = (green + 10, green, green + 15, alpha)
            elif red > green + 18 and blue > green + 18:
                pixels[x, y] = (green + (red - green) // 3, green, green + (blue - green) // 3, alpha)
            if alpha < 150 and red > green + 20 and blue > green + 20:
                pixels[x, y] = (255, 255, 255, 0)

    image.putalpha(image.getchannel("A").filter(ImageFilter.MinFilter(3)))
    bounds = image.getchannel("A").getbbox()
    if not bounds:
        raise ValueError(f"No visible subject in {source.filename}")
    return image.crop(bounds)


def panel(source: Image.Image, column: int, row: int) -> Image.Image:
    width, height = source.size
    margin, gutter = 4, 20
    left = margin if column == 0 else width // 2 + gutter
    top = margin if row == 0 else height // 2 + gutter
    right = width // 2 - gutter if column == 0 else width - margin
    bottom = height // 2 - gutter if row == 0 else height - margin
    return cutout(source.crop((left, top, right, bottom)))


def place(subject: Image.Image, target_height: int) -> Image.Image:
    scale = min(target_height / subject.height, 312 / subject.width)
    resized = subject.resize(
        (max(1, round(subject.width * scale)), max(1, round(subject.height * scale))),
        Image.LANCZOS,
    )
    frame = Image.new("RGBA", FRAME, (0, 0, 0, 0))
    frame.alpha_composite(resized, ((FRAME[0] - resized.width) // 2, FOOT - resized.height))
    return frame


def possum_sheet() -> None:
    source = Image.open(STUDIES / "mem-01-possum-multiview-chroma.png")
    side = panel(source, 0, 1)
    three_quarter = panel(source, 0, 0)
    front = panel(source, 1, 0)
    views = [side, three_quarter, front, ImageOps.mirror(side)]
    sheet = Image.new("RGBA", (FRAME[0] * len(views), FRAME[1]), (0, 0, 0, 0))
    for index, view in enumerate(views):
        sheet.alpha_composite(place(view, 212), (index * FRAME[0], 0))
    sheet.save(RUNTIME / "possum-lookaround.webp", "WEBP", quality=94, method=6)
    print(f"possum: {len(views)} views -> {sheet.width}x{sheet.height}")


def kungfu_sheet() -> None:
    existing = Image.open(STUDIES / "mem-02-kungfu-pounce-frames.webp").convert("RGBA")
    source = Image.open(STUDIES / "mem-02-kungfu-multiview-chroma.png")
    sit = panel(source, 0, 0)
    side = panel(source, 1, 1)
    paw = panel(source, 1, 0)
    frames = [existing.crop((index * FRAME[0], 0, (index + 1) * FRAME[0], FRAME[1])) for index in range(3)]
    frames += [place(sit, 194), place(side, 188), place(paw, 198)]
    sheet = Image.new("RGBA", (FRAME[0] * len(frames), FRAME[1]), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))
    sheet.save(RUNTIME / "kungfu-sequence.webp", "WEBP", quality=94, method=6)
    print(f"kungfu: {len(frames)} frames -> {sheet.width}x{sheet.height}")


if __name__ == "__main__":
    possum_sheet()
    kungfu_sheet()