"""Export an offline copy of the current deck, including the typeface and its license."""
from pathlib import Path
from base64 import b64encode
import re

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8")

def embed(name, mime):
    data = b64encode((root / name).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"

html = re.sub(r'<link rel="preload" [^>]+>', "", read("index.html"))
for css in ["deck.css", "mobile.css", "dashboard.css"]:
    html = html.replace(f'<link rel="stylesheet" href="{css}">', "<style>\n" + read(css) + "\n</style>")
for script in ["deck.js", "board-views.js", "dashboard.js", "motion.js"]:
    html = html.replace(f'<script src="{script}"></script>', "<script>\n" + read(script) + "\n</script>")
html = html.replace("wafer.webp", embed("wafer.webp","image/webp"))
html = html.replace("fonts/PretendardVariable.woff2", embed("fonts/PretendardVariable.woff2","font/woff2"))
html = html.replace("</head>", "<!--\n" + read("fonts/Pretendard-LICENSE.txt") + "\n-->\n</head>")
(root / "P1D-ETCH-AX-2027.html").write_text(html, encoding="utf-8")