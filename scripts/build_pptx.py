#!/usr/bin/env python3
"""Assemble a 16:9 .pptx from rendered slide PNGs + speaker notes pulled from the HTML deck.

Usage: build_pptx.py <deck.html> <slides-dir> <out.pptx>
Each slide = one full-bleed PNG (index_NN.png) + the matching <div class="notes"> as PPT notes.
"""
import re, sys, html, glob, os
from pptx import Presentation
from pptx.util import Inches

deck_html, slides_dir, out = sys.argv[1], sys.argv[2], sys.argv[3]

# --- pull speaker notes (逐字稿), in slide order ---
src = open(deck_html, encoding="utf-8").read()
notes = re.findall(r'<div class="notes">(.*?)</div>', src, re.S)
notes = [html.unescape(re.sub(r'<[^>]+>', '', n)).strip() for n in notes]

imgs = sorted(glob.glob(os.path.join(slides_dir, "*.png")))
if len(imgs) != len(notes):
    print(f"warn: {len(imgs)} images vs {len(notes)} notes — pairing by index", file=sys.stderr)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

for i, img in enumerate(imgs):
    slide = prs.slides.add_slide(blank)
    slide.shapes.add_picture(img, 0, 0, width=prs.slide_width, height=prs.slide_height)
    if i < len(notes) and notes[i]:
        slide.notes_slide.notes_text_frame.text = notes[i]

prs.save(out)
print(f"done: {out}  ({len(imgs)} slides, {sum(1 for n in notes if n)} notes)")
