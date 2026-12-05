#!/usr/bin/env python3
"""Extract small, already-recorded figures from the project notebook.

This script never reads or copies the ImageNet dataset. It only decodes images
embedded in notebook outputs and crops their existing axes.

Usage:
    python -m pip install pillow
    python scripts/extract_notebook_assets.py
"""
from __future__ import annotations

import base64
import json
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
NOTEBOOK = ROOT / "Copy_of_CI_Project.ipynb"
OUT = ROOT / "public" / "assets"


def cell_image(cell: int, output: int = 0) -> Image.Image:
    notebook = json.loads(NOTEBOOK.read_text())
    payload = notebook["cells"][cell]["outputs"][output]["data"]["image/png"]
    if isinstance(payload, list):
        payload = "".join(payload)
    return Image.open(BytesIO(base64.b64decode(payload))).convert("RGB")


def save(image: Image.Image, relative: str, quality: int = 88) -> None:
    path = OUT / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "WEBP", quality=quality, method=6)


def column_ranges(image: Image.Image) -> list[tuple[int, int]]:
    """Known axes columns for the 9/11-frame Matplotlib contact sheets."""
    if image.width == 1790:
        return [(10, 193), (208, 391), (407, 590), (605, 788), (803, 986),
                (1002, 1185), (1200, 1383), (1398, 1581), (1597, 1780)]
    raise ValueError(f"Unexpected contact-sheet width: {image.width}")


def main() -> None:
    figures = {
        "umap-comparison": (65, 5),
        "tsne-val-means": (36, 0),
        "latent-comparative": (25, 1),
        "latent-per-class": (25, 3),
        "overlap-examples": (25, 4),
        "traversal-upgraded": (26, 0),
        "interpolation-upgraded": (27, 0),
        "traversal-recorded": (43, 0),
        "interpolation-originals": (46, 0),
        "interpolation-recorded": (48, 0),
        "label-efficiency": (63, 0),
        "validation-curves": (63, 1),
        "confusion-matrix": (64, 0),
    }
    for name, (cell, output) in figures.items():
        save(cell_image(cell, output), f"figures/{name}.webp")

    umap = cell_image(65, 5)
    save(umap.crop((0, 0, 995, 938)), "figures/umap-vae.webp")
    save(umap.crop((995, 0, 1990, 938)), "figures/umap-finetuned.webp")

    # Six actual VAL originals for each of the two most overlapping classes.
    overlap = cell_image(25, 4)
    sample_columns = [(79, 302), (317, 540), (555, 778), (793, 1016),
                      (1031, 1254), (1270, 1493)]
    for row, (top, bottom) in enumerate(((79, 301), (349, 571))):
        class_name = "cocker-spaniel" if row == 0 else "sussex-spaniel"
        for index, (left, right) in enumerate(sample_columns, 1):
            save(overlap.crop((left, top, right, bottom)), f"samples/{class_name}-{index}.webp")

    endpoints = cell_image(46, 0)
    save(endpoints.crop((10, 32, 337, 358)), "samples/cocker-spaniel-endpoint.webp")
    save(endpoints.crop((353, 32, 680, 358)), "samples/french-loaf-endpoint.webp")

    # Recorded traversal outputs: two rows (dims 36 and 67), seven frames each.
    traversal = cell_image(43, 0)
    traversal_columns = [(10, 207), (222, 419), (434, 631), (646, 843),
                         (859, 1056), (1071, 1268), (1283, 1480)]
    for dim, (top, bottom) in ((36, (63, 261)), (67, (280, 476))):
        for index, (left, right) in enumerate(traversal_columns):
            save(traversal.crop((left, top, right, bottom)), f"traversal/dim-{dim}-{index}.webp")

    # Eleven recorded decoder frames for cocker spaniel -> French loaf.
    interpolation = cell_image(48, 0)
    frame_columns = [(10, 157), (172, 319), (335, 482), (497, 644), (659, 806),
                     (821, 968), (984, 1131), (1146, 1293), (1308, 1455),
                     (1470, 1617), (1633, 1780)]
    for index, (left, right) in enumerate(frame_columns):
        save(interpolation.crop((left, 97, right, 243)), f"interpolation/cocker-loaf-{index}.webp")

    # Two additional recorded nine-frame endpoint pairs.
    pairs = cell_image(27, 0)
    pair_rows = (("partridge-dragonfly", 63, 245),
                 ("boathouse-pirate", 479, 661))
    for name, top, bottom in pair_rows:
        for index, (left, right) in enumerate(column_ranges(pairs)):
            save(pairs.crop((left, top, right, bottom)), f"interpolation/{name}-{index}.webp")

    print(f"Extracted notebook figures to {OUT}")


if __name__ == "__main__":
    main()
