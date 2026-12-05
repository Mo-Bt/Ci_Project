#!/usr/bin/env python3
"""Build the browser's compact latent-vector asset from an external result file.

The source .npy is deliberately not committed. Pass a local copy of the
read-only phase_c/val_mu.npy export and tsne_coordinates.csv.

Usage:
    python -m pip install numpy
    python scripts/build_latent_data.py /path/to/val_mu.npy /path/to/tsne_coordinates.csv
"""
from __future__ import annotations

import csv
import hashlib
import json
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "data"


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    mu_path, coords_path = map(Path, sys.argv[1:])
    mu = np.load(mu_path)
    if mu.ndim != 2 or mu.shape[1] != 128:
        raise ValueError(f"Expected a (N, 128) latent-mean matrix, got {mu.shape}")
    with coords_path.open(newline="") as handle:
        coords = list(csv.DictReader(handle))
    if len(coords) != len(mu):
        raise ValueError("Coordinate rows and latent rows do not match")

    OUT.mkdir(parents=True, exist_ok=True)
    # Little-endian float32 keeps the lazy-loaded payload at about 640 KiB.
    payload = np.asarray(mu, dtype="<f4").tobytes(order="C")
    (OUT / "latents.bin").write_bytes(payload)
    variance = np.var(mu, axis=0, ddof=1)
    meta = {
        "shape": list(mu.shape),
        "dtype": "float32",
        "byteOrder": "little",
        "source": "Notebook Phase C VAL latent-mean export",
        "sourceFiles": ["val_mu.npy", "tsne_coordinates.csv"],
        "sha256": {
            "val_mu.npy": hashlib.sha256(mu_path.read_bytes()).hexdigest(),
            "tsne_coordinates.csv": hashlib.sha256(coords_path.read_bytes()).hexdigest(),
        },
        "points": [
            {
                "id": index,
                "x": float(row["x"]),
                "y": float(row["y"]),
                "label": int(row["label"]),
                "className": row["class_name"],
            }
            for index, row in enumerate(coords)
        ],
        "variance": [float(value) for value in variance],
        "sampleImages": {
            "130": "/assets/samples/cocker-spaniel-endpoint.webp",
            "260": "/assets/samples/sussex-spaniel-1.webp",
            "1152": "/assets/samples/french-loaf-endpoint.webp",
        },
        "notes": [
            "Coordinates are the recorded t-SNE export from notebook Cell 38, not a new projection.",
            "The notebook did not save an explicit checkpoint hash beside this export; do not infer one.",
            "Sample-image mappings use the first VAL position of each class in the recorded class order.",
        ],
    }
    (OUT / "latents-meta.json").write_text(json.dumps(meta, separators=(",", ":")))
    print(f"Wrote {len(mu)} latent vectors and {len(coords)} recorded coordinates")


if __name__ == "__main__":
    main()
