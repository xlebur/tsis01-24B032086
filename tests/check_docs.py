"""Checks the repository documents against the TSIS #01 minimums.

Usage: python -I tests/check_docs.py [--tests] [--review] [--ai] [--reflection]
Exit code 0 = all enabled checks pass, 1 = at least one failure (all failures are printed).
Standard library only.
"""
import csv
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
REQ_HEADER = ["id", "type", "parent", "text", "priority", "iteration"]
TEST_HEADER = ["test_id", "ac_id", "category", "steps", "expected", "actual", "result", "date", "evidence", "fix"]
ID_RE = re.compile(r"^(FR|NFR|US|AC)-\d{2}$")
STAGES = {"planning", "implementation", "testing", "debugging", "refactoring", "review"}

errors: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def read_csv(path: pathlib.Path) -> tuple[list[str], list[dict]]:
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        rows = list(reader)
    if not rows:
        return [], []
    header = rows[0]
    return header, [dict(zip(header, r)) for r in rows[1:] if any(c.strip() for c in r)]


def check_requirements() -> set[str]:
    header, rows = read_csv(DOCS / "requirements.csv")
    if header != REQ_HEADER:
        fail(f"requirements.csv header {header} != {REQ_HEADER}")
        return set()
    ids = {r["id"] for r in rows}
    by_type: dict[str, list[dict]] = {}
    for r in rows:
        if not ID_RE.match(r["id"]):
            fail(f"bad id {r['id']!r}")
        if r["type"] != r["id"].split("-")[0]:
            fail(f"{r['id']}: type {r['type']!r} does not match id prefix")
        if r["priority"] not in {"high", "medium", "low"}:
            fail(f"{r['id']}: priority {r['priority']!r}")
        by_type.setdefault(r["type"], []).append(r)
    for t, minimum in (("FR", 8), ("NFR", 6), ("US", 6)):
        n = len(by_type.get(t, []))
        if n < minimum:
            fail(f"{t} count {n} < {minimum}")
    for us in by_type.get("US", []):
        if us["parent"] not in ids or not us["parent"].startswith(("FR-", "NFR-")):
            fail(f"{us['id']}: parent {us['parent']!r} is not an existing FR/NFR")
        if not any(ac["parent"] == us["id"] for ac in by_type.get("AC", [])):
            fail(f"{us['id']}: has no AC")
    for ac in by_type.get("AC", []):
        if ac["parent"] not in {u["id"] for u in by_type.get("US", [])}:
            fail(f"{ac['id']}: parent {ac['parent']!r} is not an existing US")
        for word in ("Given", "When", "Then"):
            if word not in ac["text"]:
                fail(f"{ac['id']}: text lacks {word!r}")
    iterations = {r["iteration"] for r in rows}
    if not {"1", "2"} <= iterations:
        fail(f"iterations {sorted(iterations)} do not include both 1 and 2")
    return {ac["id"] for ac in by_type.get("AC", [])}


def check_tests(ac_ids: set[str]) -> None:
    header, rows = read_csv(DOCS / "tests.csv")
    if header != TEST_HEADER:
        fail(f"tests.csv header {header} != {TEST_HEADER}")
        return
    if len(rows) < 12:
        fail(f"tests.csv has {len(rows)} tests < 12")
    covered = set()
    for r in rows:
        if r["result"] not in {"PASS", "FAIL"}:
            fail(f"{r['test_id']}: result {r['result']!r}")
        if r["ac_id"]:
            if r["ac_id"] not in ac_ids:
                fail(f"{r['test_id']}: unknown ac_id {r['ac_id']!r}")
            covered.add(r["ac_id"])
    for ac in sorted(ac_ids - covered):
        fail(f"{ac} is not covered by any test")


def check_review() -> None:
    text = (DOCS / "05_ai_review.md").read_text(encoding="utf-8")
    decisions = re.findall(r"^\|\s*R-\d+\s*\|[^|]*\|\s*(\w+)\s*\|", text, re.M)
    for word, minimum in (("accepted", 3), ("corrected", 1), ("rejected", 1)):
        n = sum(1 for d in decisions if d.lower() == word)
        if n < minimum:
            fail(f"05_ai_review.md: {word} {n} < {minimum}")


def check_ai() -> None:
    files = sorted((ROOT / "ai").glob("exchange-*.md"))
    stages = set()
    real = 0
    for f in files:
        text = f.read_text(encoding="utf-8")
        m = re.search(r"^stage:\s*(\w+)", text, re.M)
        has_prompt = re.search(r"## Exact prompt\s*\n\s*\S", text) and not re.search(r"## Exact prompt\s*\n\s*## ", text)
        if m and has_prompt:
            stages.add(m.group(1))
            real += 1
    if real < 6:
        fail(f"only {real} filled AI exchanges < 6")
    for s in sorted(STAGES - stages):
        fail(f"no AI exchange with stage {s!r}")


def check_reflection() -> None:
    text = (DOCS / "07_reflection.md").read_text(encoding="utf-8")
    body = "\n".join(line for line in text.splitlines() if not line.startswith("#"))
    n = len(re.findall(r"\b[\w'’-]+\b", body))
    if not 400 <= n <= 600:
        fail(f"07_reflection.md has {n} words, needs 400-600")


def main(argv: list[str]) -> int:
    ac_ids = check_requirements()
    if "--tests" in argv:
        check_tests(ac_ids)
    if "--review" in argv:
        check_review()
    if "--ai" in argv:
        check_ai()
    if "--reflection" in argv:
        check_reflection()
    for e in errors:
        print("FAIL:", e)
    if not errors:
        print("OK: all enabled document checks pass")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
