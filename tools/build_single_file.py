"""
build_single_file.py - puts index.html, the styles, fonts and scripts into ONE
file, dist/math-p2.html, for sharing or for opening without the folder.

Run:  python3 tools/build_single_file.py
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def font(match):
    data = base64.b64encode((ROOT / "css" / match.group(1)).resolve().read_bytes()).decode()
    return f"url(data:font/woff2;base64,{data})"


html = read("index.html")
css = re.sub(r"url\((\.\./fonts/[^)]+)\)", font, read("css/app.css"))
html = html.replace('<link rel="stylesheet" href="css/app.css">', f"<style>\n{css}\n</style>")
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: f"<script>\n{read(m.group(1))}\n</script>", html)

out = ROOT / "dist" / "math-p2.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"Wrote {out.name} ({len(html) // 1024} KB)")
