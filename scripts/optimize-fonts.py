"""Rebuild checked-in web fonts. Optional tooling: pip install fonttools brotli.
Normal Next.js builds use the generated WOFF2 files, without Python dependencies.
Retain every Unicode character and shaping feature; remove TrueType hinting.
The original fonts and OFL license remain in public/fonts/vazir.
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent / "public/fonts/vazir"
for weight in ("Regular", "Bold"):
    source = root / f"Vazir-{weight}.woff2"
    target = root / f"Vazir-{weight}-web.woff2"
    subset.main([str(source), "--unicodes=*", "--layout-features=*", "--no-hinting", "--flavor=woff2", f"--output-file={target}"])
    original, optimized = TTFont(source), TTFont(target)
    assert set(original.getBestCmap()) == set(optimized.getBestCmap()), "Lost Unicode coverage"
    for tag in ("GSUB", "GPOS", "GDEF"):
        if tag in original:
            assert tag in optimized, f"Lost {tag} shaping data"
    print(f"{weight}: {source.stat().st_size} -> {target.stat().st_size} bytes")
