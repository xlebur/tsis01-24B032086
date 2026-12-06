"""Build submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown and CSV sources.

    python tools/build_submission.py      (needs: pip install markdown; npx playwright for the PDF step)

The Markdown/CSV files stay the source of truth; this script only joins them into HTML and prints it with Chromium.
"""
import csv
import html
import pathlib
import subprocess
import sys

import markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUT = ROOT / "submission"
BUILD = ROOT / "test-results" / "submission-build"   # git-ignored scratch folder

CSS = """
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #111; }
h1 { font-size: 20pt; border-bottom: 2px solid #333; padding-bottom: 4px; page-break-before: always; }
h1.first, .cover h1 { page-break-before: avoid; }
h2 { font-size: 14pt; margin-top: 18px; } h3 { font-size: 12pt; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 8.5pt; }
th, td { border: 1px solid #999; padding: 3px 5px; vertical-align: top; text-align: left; }
th { background: #eee; }
code, pre { font-family: Consolas, monospace; font-size: 8.5pt; }
pre { background: #f5f5f5; padding: 6px; white-space: pre-wrap; word-break: break-word; }
blockquote { border-left: 3px solid #999; margin: 6px 0; padding-left: 10px; color: #333; }
img { max-width: 100%; max-height: 520px; display: block; margin: 6px 0; }
.cover { text-align: center; margin-top: 160px; } .cover p { font-size: 13pt; }
"""


def md(path: pathlib.Path) -> str:
    text = path.read_text(encoding="utf-8")
    if text.startswith("---"):                      # front matter of ai/exchange-*.md -> table
        _, front, body = text.split("---", 2)
        rows = [line.split(":", 1) for line in front.strip().splitlines() if ":" in line]
        table = "| Field | Value |\n|---|---|\n" + "".join(f"| {k.strip()} | {v.strip()} |\n" for k, v in rows)
        text = f"# {path.stem}\n\n{table}\n{body}"
    return markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists"])


def csv_table(path: pathlib.Path, title: str) -> str:
    with path.open(encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    head = "".join(f"<th>{html.escape(c)}</th>" for c in rows[0])
    body = "".join("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
    return f"<h1>{title}</h1><p>Source: <code>{path.relative_to(ROOT).as_posix()}</code></p><table><tr>{head}</tr>{body}</table>"


def page(title: str, parts: list[str], base: pathlib.Path) -> str:
    cover = (f"<div class='cover'><h1>{title}</h1><p>TSIS #01 — Software Engineering</p>"
             "<p>Omar Urazakov · 24B032086 · Thu, 14 - 17</p>"
             "<p>https://omar-urazakov.site.je<br>https://github.com/xlebur/tsis01-24B032086 (tag v1.0)</p></div>")
    return (f"<!doctype html><html><head><meta charset='utf-8'><base href='{base.as_uri()}/'>"
            f"<style>{CSS}</style><title>{title}</title></head><body>{cover}{''.join(parts)}</body></html>")


def main() -> int:
    BUILD.mkdir(parents=True, exist_ok=True)
    report = [md(DOCS / name) for name in (
        "01_requirements.md", "02_content_privacy.md", "03_design.md", "04_testing.md",
        "05_ai_review.md", "06_deployment.md", "07_reflection.md", "08_checkpoints.md")]
    report.insert(1, csv_table(DOCS / "requirements.csv", "Requirements table (requirements.csv)"))
    report.insert(5, csv_table(DOCS / "tests.csv", "Test table (tests.csv)"))
    ai = [md(DOCS / "05_ai_review.md"), md(DOCS / "evidence" / "initial-prompt.md"),
          md(DOCS / "evidence" / "first-output.md")]
    ai += [md(p) for p in sorted((ROOT / "ai").glob("exchange-*.md"))]
    (BUILD / "01_Report.html").write_text(page("Report", report, DOCS), encoding="utf-8")
    (BUILD / "03_AI_Evidence.html").write_text(page("AI Evidence", ai, DOCS), encoding="utf-8")
    return subprocess.call(["node", str(ROOT / "tools" / "print_pdf.mjs"), str(BUILD), str(OUT)], shell=False)


if __name__ == "__main__":
    sys.exit(main())
