import json, re, collections, hashlib

inv_path = r"C:\Users\USER\Documents\Default Project\presentation-site\work\inventory\inventory.json"
d = json.load(open(inv_path, encoding="utf-8-sig"))

label_re = re.compile(r"^(\d{1,2})([AB])$")
choice_re = re.compile(r"My choice:\s*(\d{1,2}[AB])")

def clean(t):
    return t.replace("\r", "\n").replace("\x0b", "\n").strip()

def slide_texts(s):
    return [clean(t["text"]) for t in s["texts"] if clean(t["text"])]

def signature(s):
    joined = "\n||\n".join(slide_texts(s))
    return hashlib.md5(joined.encode("utf-8", "ignore")).hexdigest()[:10]

for deck in d:
    print(f"\n### {deck['file']}  slides={deck['slideCount']}")
    labels = []
    choices = []
    others = []
    for s in deck["slides"]:
        texts = slide_texts(s)
        labs = [t for t in texts if label_re.match(t.replace(" ", ""))]
        ch = [t for t in texts if choice_re.search(t)]
        if labs:
            labels.append((s["index"], labs, len(texts), s["shapeCount"]))
        if ch:
            choices.append((s["index"], choice_re.search(ch[0]).group(1)))
        if not labs and not ch:
            others.append((s["index"], len(texts), s["shapeCount"], texts[0][:70].replace("\n", " / ") if texts else "(no text)"))
    print("LABELS in order:")
    for idx, labs, nt, nsh in labels:
        print(f"  slide {idx}: {labs}  (textShapes={nt}, shapes={nsh})")
    print("CHOICES:")
    for idx, c in choices:
        print(f"  slide {idx}: My choice -> {c}")
    print("NON-LABELLED slides:")
    for idx, nt, nsh, first in others:
        print(f"  slide {idx}: textShapes={nt} shapes={nsh} first={first!r}")

print("\n\n### FULL ATTRIBUTION / TITLE TEXTS (verbatim, repr)")
for deck in d:
    for s in deck["slides"][:4]:
        for t in slide_texts(s):
            if "SHANKAR" in t or "HOW TO" in t.upper()[:40] or "Magnet" in t and s["index"] <= 4:
                print(f"\n{deck['file']} s{s['index']}: {t!r}")

print("\n\n### DUPLICATE TEXT SIGNATURES within Deck1 / Deck3")
for deck in d[:3]:
    sigs = collections.defaultdict(list)
    for s in deck["slides"]:
        sigs[signature(s)].append(s["index"])
    dups = {k: v for k, v in sigs.items() if len(v) > 1}
    print(deck["file"], dups)

print("\n\n### CROSS-DECK label text comparison (Deck1 vs Deck3)")
def label_map(deck):
    m = {}
    for s in deck["slides"]:
        for t in slide_texts(s):
            mm = label_re.match(t.replace(" ", ""))
            if mm:
                m.setdefault(t.replace(" ", ""), []).append(s["index"])
    return m

m1 = label_map(d[0]); m3 = label_map(d[2])
print("Deck1 labels:", m1)
print("Deck3 labels:", m3)
print("Deck2 labels:", label_map(d[1]))
alllabs = sorted(set(list(m1) + list(m3) + list(label_map(d[1]))), key=lambda x: (int(re.match(r'\d+', x).group()), x))
print("All labels:", alllabs)
for lab in alllabs:
    def texts_for(deck, lab):
        out = []
        for s in deck["slides"]:
            if lab in [t.replace(" ", "") for t in slide_texts(s)]:
                out.append((s["index"], slide_texts(s)))
        return out
    t1 = texts_for(d[0], lab); t3 = texts_for(d[2], lab); t2 = texts_for(d[1], lab)
    same13 = (t1 and t3 and ["\n".join(x[1]) for x in t1] == ["\n".join(x[1]) for x in t3])
    print(f"{lab}: deck1={ [x[0] for x in t1] } deck3={ [x[0] for x in t3] } deck2={ [x[0] for x in t2] } textIdentical1v3={same13}")
