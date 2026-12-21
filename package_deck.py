"""Version the online assets and export an offline copy with embedded assets."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
import re

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8")

def embed(name, mime):
    data = b64encode((root / name).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"

def revision(match):
    name = match.group(1)
    version = sha256(read(name).encode("utf-8")).hexdigest()[:12]
    return name + "?v=" + version

source = read("index.html")
assets = r'(?<=")([\w.-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?(?=")'
online = re.sub(assets, revision, source)
if online != source:
    (root / "index.html").write_text(online, encoding="utf-8", newline="\n")

html = re.sub(assets, lambda match: match.group(1), online)
html = re.sub(r'<link rel="preload" [^>]+>', "", html)
for css in ["deck.css", "mobile.css", "dashboard.css"]:
    html = html.replace(f'<link rel="stylesheet" href="{css}">', "<style>\n" + read(css) + "\n</style>")
for script in ["deck.js", "board-views.js", "dashboard.js", "motion.js"]:
    html = html.replace(f'<script src="{script}"></script>', "<script>\n" + read(script) + "\n</script>")
for plate in sorted(set(re.findall(r"assets/[a-z-]+\.webp", html))):
    html = html.replace(plate, embed(plate, "image/webp"))
html = html.replace("fonts/PretendardVariable.woff2", embed("fonts/PretendardVariable.woff2","font/woff2"))
html = html.replace("</head>", "<!--\n" + read("fonts/Pretendard-LICENSE.txt") + "\n-->\n</head>")
(root / "P1D-ETCH-AX-2027.html").write_text(html, encoding="utf-8")
