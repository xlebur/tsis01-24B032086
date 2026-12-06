"""Build submission/05_presentation.pptx (16:9) from the project's own screenshots, diagrams and numbers.

    python tools/build_presentation.py      (needs: pip install python-pptx)
"""
import pathlib

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Inches, Pt

ROOT = pathlib.Path(__file__).resolve().parent.parent
EV = ROOT / "docs" / "evidence"
DIA = ROOT / "docs" / "diagrams"

BG = RGBColor(0x0A, 0x0B, 0x10)
TEXT = RGBColor(0xE8, 0xEA, 0xF1)
MUTED = RGBColor(0xA3, 0xAA, 0xBB)
ACCENT = RGBColor(0x8A, 0xB4, 0xFF)

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]


def slide(title: str, bullets: list[str] | None = None, image: pathlib.Path | None = None,
          text_width: float = 6.2, image_box=(7.0, 1.4, 5.9, 5.6), subtitle: str | None = None):
    s = prs.slides.add_slide(BLANK)
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = BG
    tb = s.shapes.add_textbox(Inches(0.6), Inches(0.45), Inches(12), Inches(0.9)).text_frame
    tb.text = title
    tb.paragraphs[0].font.size, tb.paragraphs[0].font.bold = Pt(32), True
    tb.paragraphs[0].font.color.rgb = TEXT
    if subtitle:
        p = tb.add_paragraph()
        p.text, p.font.size, p.font.color.rgb = subtitle, Pt(16), ACCENT
    if bullets:
        body = s.shapes.add_textbox(Inches(0.6), Inches(1.6), Inches(text_width), Inches(5.5)).text_frame
        body.word_wrap = True
        for i, b in enumerate(bullets):
            p = body.paragraphs[0] if i == 0 else body.add_paragraph()
            p.text = "•  " + b
            p.font.size, p.font.color.rgb = Pt(17), TEXT
            p.space_after = Pt(10)
    if image:
        left, top, width, height = image_box
        pic = s.shapes.add_picture(str(image), Inches(left), Inches(top))
        scale = min(Inches(width) / pic.width, Inches(height) / pic.height)
        pic.width, pic.height = int(pic.width * scale), int(pic.height * scale)
    return s


s = slide("Omar Urazakov — personal website", subtitle="TSIS #01 · Software Engineering · 24B032086 · Thu, 14 - 17",
          bullets=["https://omar-urazakov.site.je", "github.com/xlebur/tsis01-24B032086 (tag v1.0)",
                   "Built with Claude Code (Claude Opus 5.5), supervised by me"],
          image=EV / "deploy-desktop-en.png")

slide("Goal and scope", [
    "Show me as someone who does many things and cares about details",
    "One page in Kazakh, Russian and English: intro, education, courses, activities, projects, plans, contact, privacy",
    "Projects with public code: file hub (homehub) and ticket bot for óte entertainment; 3D work from Blender",
    "Facts only from me; no phone, address, email or grades on the site",
], image=EV / "deploy-mobile-kk.png", image_box=(8.6, 1.3, 4.2, 5.9))

slide("Architecture", [
    "Static HTML/CSS/JS modules, no framework, no third-party requests",
    "kk/ru/en dictionary, language kept in localStorage, <html lang> follows it",
    "three.js particle cloud: one shape per section, morph only near borders, still shape for reduced motion",
    "PHP 8 + MySQL only for the contact form (CSRF, honeypot, rate limits, prepared statements)",
], image=DIA / "components.png")

slide("Design decisions and the redesign", [
    "First version: the terminal style I chose in the mockups",
    "When I saw it: monospace text hard to read, particles looked cheap, shapes changed too fast",
    "Redesign: self-hosted Inter (all Kazakh letters), calm blue-violet palette, more space",
    "Particles: glowing points, wave-like morph only between sections",
], image=EV / "deploy-desktop-kk.png")

slide("Testing", [
    "Test first for every change; Playwright in Chromium, Firefox and WebKit",
    "Local suite: 236 passed, 4 skipped (by design)",
    "Live site: 68 passed, 12 skipped (form tests that would store rows)",
    "axe: no serious or critical accessibility violations in all three languages",
    "Every acceptance criterion AC-01…AC-13 mapped in tests.csv",
    "Manual: my own reviews, my phone and a friend's phone on the live site — all five checks passed",
], text_width=12)

slide("AI workflow and review", [
    "6 recorded exchanges: planning, implementation, testing, debugging, refactoring, review",
    "Review before publishing my bot: real buyers' IIN, names and phones replaced, Google Form IDs moved to .env",
    "Accepted: privacy fixes, site-wide form cap, not publishing a bot with a hard-coded token",
    "Corrected: .env loaded too late; README claim about the server address",
    "Rejected: linking three more repositories; changing particle code for my reduced-motion setting",
], text_width=12)

slide("Launch and security", [
    "InfinityFree over HTTPS; http:// redirects to https://",
    "config.php, lib.php, schema.sql → 403; no secrets in git history",
    "CSP default-src 'self', nosniff, frame DENY, referrer and permissions policies",
    "Limitations: no HSTS on the free plan, host bot check, Safari video not checked on a device",
], image=EV / "deploy-mobile-en.png", image_box=(8.6, 1.3, 4.2, 5.9))

slide("Reflection", [
    "Best part: how easy it was to build, and how much care went into protecting my data",
    "The AI's first design was weak, and I saw it straight away",
    "I decided what goes on the site and how it looks",
    "Hardest part: describing myself well enough for the AI to tell my story",
    "Next time: my own, more interesting design from the start",
], text_width=12)

prs.save(ROOT / "submission" / "05_presentation.pptx")
print("wrote submission/05_presentation.pptx,", len(prs.slides), "slides")
