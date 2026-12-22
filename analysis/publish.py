"""Publish the self-contained study without inline CSS on the hosted site."""
import re
from pathlib import Path


def publish_study(report: Path, site: Path) -> None:
    document = report.read_text(encoding="utf-8")
    main = re.search(r"<style>(.*?)</style>", document, re.S)
    if not main:
        raise ValueError("Missing embedded study stylesheet")
    styles = [main.group(1).strip()]
    link = '<link rel="stylesheet" href="assets/study.css">'
    document = document[:main.start()] + link + document[main.end():]

    def bar(match):
        name = f"bar-{len(styles)}"
        styles.append(f".track .{name} {{ {match.group(1)} }}")
        return f'<i class="{name}">'

    document = re.sub(r'<i style="([0-9a-fA-F#%.:;a-z -]+)">', bar, document)
    if re.search(r"<style\b|\sstyle\s*=", document, re.I):
        raise ValueError("Unconverted inline styling in the study")
    (site / "assets").mkdir(parents=True, exist_ok=True)
    (site / "assets" / "study.css").write_text("\n".join(styles) + "\n", encoding="utf-8")
    (site / "data-study.html").write_text(document, encoding="utf-8")
