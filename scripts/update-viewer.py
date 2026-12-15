#!/usr/bin/env python3
"""Build House v2 from the neighbouring source checkout and export the static site."""
import argparse
import os
from pathlib import Path
import subprocess
import sys


def main():
    root = Path(__file__).resolve().parents[1]
    house = root.parent / "house"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out-dir", type=Path, default=root)
    output = parser.parse_args().out_dir.resolve()
    if not (house / "v2/pages.py").is_file():
        parser.error("Expected the House v2 checkout in ../house")
    subprocess.run(["npm", "run", "build"], cwd=house, check=True,
                   env={**os.environ, "HOUSE_PY": sys.executable})
    subprocess.run([sys.executable, "-m", "v2.pages", "--out-dir", str(output)],
                   cwd=house, check=True)


if __name__ == "__main__":
    main()
