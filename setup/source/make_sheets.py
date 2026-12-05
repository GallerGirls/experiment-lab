import json, sys, os
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table,
                                TableStyle, KeepTogether, CondPageBreak)
from reportlab.lib.styles import ParagraphStyle

FONTS = "/home/claude/fonts"
pdfmetrics.registerFont(TTFont("N", f"{FONTS}/Nunito_400Regular.ttf"))
pdfmetrics.registerFont(TTFont("NB", f"{FONTS}/Nunito_700Bold.ttf"))
pdfmetrics.registerFont(TTFont("NX", f"{FONTS}/Nunito_800ExtraBold.ttf"))
pdfmetrics.registerFont(TTFont("DV", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
from reportlab.platypus import Flowable
class Num(Flowable):
    def __init__(self, n, color): super().__init__(); self.n, self.color = n, color; self.width = self.height = 20
    def draw(self):
        c = self.canv; c.setFillColor(self.color); c.circle(10, 9, 10, stroke=0, fill=1)
        c.setFillColor(colors.white); c.setFont("NX", 10.5); c.drawCentredString(10, 5.4, str(self.n))


data_path, out_dir, site = sys.argv[1], sys.argv[2], sys.argv[3]
EXPS = json.load(open(data_path))
INK = colors.HexColor("#1F2A44"); SOFT = colors.HexColor("#4A5570")
SUN = colors.HexColor("#FFD166"); LINE = colors.HexColor("#E2D6BE"); CREAM = colors.HexColor("#FFF9EE")

LOGS = {
    "glider": (["Trial", "Glider size", "Launcher or hand", "Distance", "Notes"], 10),
    "wind-house": (["Trial", "Shape", "Closest mark before tip", "Tip, slide, or collapse?", "Notes"], 9),
    "radish": (["Pot", "Covering", "Water each time", "Harvest weight", "Notes"], 9),
    "solar-fan": (["Trial", "Time of day", "Fan box temp", "No-fan box temp", "Difference"], 9),
    "water-filter": (["Round", "Filter", "Time to fill", "Clarity (0 to 3)", "Notes"], 12),
}

body = ParagraphStyle("b", fontName="N", fontSize=10.5, leading=14.5, textColor=INK)
small = ParagraphStyle("s", parent=body, fontSize=9, leading=12, textColor=SOFT)
h2 = ParagraphStyle("h2", fontName="NX", fontSize=14, leading=18, textColor=INK, spaceBefore=10, spaceAfter=6)
bullet = ParagraphStyle("bl", parent=body, leftIndent=14, bulletIndent=0, bulletFontName="DV")
stepS = ParagraphStyle("st", parent=body)
numS = ParagraphStyle("num", fontName="NX", fontSize=11, leading=13, textColor=colors.white, alignment=1)

def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

HEADER_H = 2.05 * inch

def make(e):
    color = colors.HexColor(e["color"])
    path = os.path.join(out_dir, e["id"] + ".pdf")
    W, H = letter
    M = 0.6 * inch

    def first_page(c, doc):
        c.saveState()
        c.setFillColor(color); c.rect(0, H - HEADER_H, W, HEADER_H, stroke=0, fill=1)
        # badge
        c.setFillColor(SUN); c.roundRect(M, H - 0.62 * inch, 1.25 * inch, 0.27 * inch, 0.13 * inch, stroke=0, fill=1)
        c.setFillColor(INK); c.setFont("NX", 9); c.drawCentredString(M + 0.625 * inch, H - 0.54 * inch, "TEST VERSION 1")
        c.setFillColor(colors.white); c.setFont("NB", 10)
        c.drawString(M + 1.4 * inch, H - 0.54 * inch, f"BIG QUESTIONS, BRIGHT FUTURES  ·  BOOK {e['book']}  ·  {e['lead'].upper()}'S EXPERIMENT")
        c.setFont("NX", 26); c.drawString(M, H - 1.08 * inch, e["title"])
        p = Paragraph(esc(e["question"]), ParagraphStyle("q", fontName="NB", fontSize=12.5, leading=16, textColor=colors.white))
        w, hh = p.wrap(W - 2 * M, 1 * inch); p.drawOn(c, M, H - 1.22 * inch - hh)
        footer(c, doc); c.restoreState()

    def later(c, doc):
        c.saveState()
        c.setFillColor(color); c.rect(0, H - 0.18 * inch, W, 0.18 * inch, stroke=0, fill=1)
        c.setFont("NB", 9); c.setFillColor(SOFT); c.drawString(M, H - 0.45 * inch, f"{e['title']}  ·  Test Version 1")
        footer(c, doc); c.restoreState()

    def footer(c, doc):
        c.setFont("N", 8.5); c.setFillColor(SOFT)
        c.drawString(M, 0.42 * inch, f"Tried it? Tell us what worked and what flopped at {site}")
        c.drawRightString(W - M, 0.42 * inch, f"Page {doc.page}  ·  The Galler Girls")

    doc = BaseDocTemplate(path, pagesize=letter, title=f"{e['title']} (Test Version 1)", author="The Galler Girls",
                          leftMargin=M, rightMargin=M, topMargin=0.6 * inch, bottomMargin=0.7 * inch)
    f1 = Frame(M, 0.7 * inch, W - 2 * M, H - HEADER_H - 0.85 * inch, id="f1", leftPadding=0, rightPadding=0, topPadding=6)
    f2 = Frame(M, 0.7 * inch, W - 2 * M, H - 0.65 * inch - 0.7 * inch, id="f2", leftPadding=0, rightPadding=0)
    doc.addPageTemplates([PageTemplate("first", [f1], onPage=first_page), PageTemplate("later", [f2], onPage=later)])
    from reportlab.platypus.doctemplate import NextPageTemplate
    story = [NextPageTemplate("later")]
    CW = W - 2 * M

    # info chips row
    info = Table([[Paragraph(f"<font name='NB'>Time</font><br/>{esc(e['time'])}", body),
                   Paragraph(f"<font name='NB'>Cost</font><br/>{esc(e['cost'])}", body),
                   Paragraph(f"<font name='NB'>Grown-up help</font><br/>{esc(e['adult'])}", body)]],
                 colWidths=[CW / 3] * 3)
    info.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), CREAM), ("BOX", (0, 0), (-1, -1), 1, LINE),
                              ("INNERGRID", (0, 0), (-1, -1), 1, LINE), ("VALIGN", (0, 0), (-1, -1), "TOP"),
                              ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                              ("LEFTPADDING", (0, 0), (-1, -1), 9)]))
    story += [info, Spacer(1, 8), Paragraph(esc(e["intro"]), body)]

    # materials in two columns
    mats = e["materials"]; half = (len(mats) + 1) // 2
    col = lambda items: [Paragraph(esc(m), bullet, bulletText="☐") for m in items]
    mt = Table([[col(mats[:half]), col(mats[half:])]], colWidths=[CW / 2] * 2)
    mt.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0)]))
    story += [KeepTogether([Paragraph("You will need", h2), mt])]

    # steps
    rows = []
    for i, s in enumerate(e["steps"], 1):
        rows.append([Num(i, color), Paragraph(esc(s), stepS)])
    st = Table(rows, colWidths=[0.34 * inch, CW - 0.44 * inch])
    sty = [("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (1, 0), (1, -1), 10),
           ("BOTTOMPADDING", (0, 0), (-1, -1), 7), ("TOPPADDING", (0, 0), (-1, -1), 2), ("LEFTPADDING", (0, 0), (0, -1), 0)]
    st.setStyle(TableStyle(sty))
    story += [Paragraph("Steps", h2), st]

    # measure + safety side by side
    meas = [Paragraph("What to measure", h2), Paragraph(esc(e["measure"]), body)]
    safe = [Paragraph("Stay safe", h2)] + [Paragraph(esc(s), bullet, bulletText="!") for s in e["safety"]]
    ms = Table([[meas, safe]], colWidths=[CW / 2 - 6, CW / 2 - 6], spaceBefore=4)
    ms.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("BACKGROUND", (1, 0), (1, 0), colors.HexColor("#FFF1E8")),
                            ("BOX", (1, 0), (1, 0), 1, colors.HexColor("#F6C9AE")), ("LEFTPADDING", (0, 0), (-1, -1), 10),
                            ("RIGHTPADDING", (0, 0), (-1, -1), 10), ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                            ("BACKGROUND", (0, 0), (0, 0), CREAM), ("BOX", (0, 0), (0, 0), 1, LINE)]))
    story += [Spacer(1, 6), KeepTogether(ms)]

    # data log
    cols, n = LOGS[e["id"]]
    widths = [0.6 * inch] + [(CW - 0.6 * inch) / (len(cols) - 1)] * (len(cols) - 1)
    hdr = [Paragraph(f"<font name='NB' color='white'>{esc(c)}</font>", small) for c in cols]
    log = Table([hdr] + [[str(i)] + [""] * (len(cols) - 1) for i in range(1, n + 1)], colWidths=widths, rowHeights=[None] + [0.34 * inch] * n)
    log.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), color), ("GRID", (0, 0), (-1, -1), 0.8, LINE),
                             ("FONTNAME", (0, 1), (-1, -1), "NB"), ("FONTSIZE", (0, 1), (-1, -1), 9), ("TEXTCOLOR", (0, 1), (0, -1), SOFT),
                             ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, CREAM])]))
    story += [CondPageBreak(3.2 * inch), Paragraph("My results", h2),
              Paragraph("Write down every trial, even the flops. A flop is real data.", small), Spacer(1, 6), log]

    # tell us
    tell = [Paragraph("Tell us how it went", h2),
            Paragraph(f"A grown-up can send your results, photos, and videos at <font name='NB'>{esc(site)}</font>. "
                      "Flops help us just as much as wins. We especially want to know:", body), Spacer(1, 4)]
    tell += [Paragraph(esc(t), bullet, bulletText="•") for t in e["tellUs"]]
    tell += [Spacer(1, 6), Paragraph("Photo tip: show hands and experiments, not faces.", small)]
    story += [Spacer(1, 4), KeepTogether(tell)]
    doc.build(story)
    return path

os.makedirs(out_dir, exist_ok=True)
for e in EXPS:
    print(make(e))
