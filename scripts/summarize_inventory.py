import json, sys
path = r"C:\Users\USER\Documents\Default Project\presentation-site\work\inventory\inventory.json"
d = json.load(open(path, encoding="utf-8-sig"))
for deck in d:
    print("==", deck.get("file"), "slides=", deck.get("slideCount"), "size=", deck.get("slideWidthPt"), "x", deck.get("slideHeightPt"), "bytes=", deck.get("sizeBytes"))
    if "error" in deck:
        print("  ERROR", deck["error"]); continue
    for s in deck["slides"]:
        texts = [t["text"].replace("\r", " / ").replace("\n", " / ")[:160] for t in s["texts"]]
        print(f"  s{s['index']} id={s['slideId']} name={s['name']!r} shapes={s['shapeCount']} textShapes={len(texts)} notesLen={len(s['notesText'] or '')} bgFill={s['backgroundFillType']}")
        for t in texts:
            print("     |", t)
        if s["notesText"] and s["notesText"].strip():
            print("     NOTES:", s["notesText"].replace("\r"," / ")[:300])
