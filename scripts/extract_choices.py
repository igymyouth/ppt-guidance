import json, re
inv = json.load(open(r"C:\Users\USER\Documents\Default Project\presentation-site\work\inventory\inventory.json", encoding="utf-8-sig"))
def clean(t): return t.replace("\r","\n").replace("\x0b","\n").strip()
def texts(s): return [clean(t["text"]) for t in s["texts"] if clean(t["text"])]
deck3 = inv[2]; deck1 = inv[0]
print("=== ALL DECK3 CHOICE SLIDES (verbatim extracted text) ===")
for s in deck3["slides"]:
    ts = texts(s)
    joined = "\n".join(ts)
    if "My choice:" in joined:
        print(f"\n--- Deck3 slide {s['index']} ---")
        for t in ts:
            print(t)
            print("  ~~~shape~~~")

print("\n\n=== 12B DIFF Deck1 s42 vs Deck3 s53 ===")
for name, deck, idx in [("deck1", deck1, 42), ("deck3", deck3, 53)]:
    s = deck["slides"][idx-1]
    print(f"\n{name} slide {idx}:")
    for t in texts(s): print(repr(t))

print("\n\n=== 10A DIFF Deck1 s35 vs Deck3 s44 ===")
for name, deck, idx in [("deck1", deck1, 35), ("deck3", deck3, 44)]:
    s = deck["slides"][idx-1]
    print(f"\n{name} slide {idx}:")
    for t in texts(s): print(repr(t))

print("\n\n=== 16A Deck1 s56 vs Deck3 s72 ===")
for name, deck, idx in [("deck1", deck1, 56), ("deck3", deck3, 72)]:
    s = deck["slides"][idx-1]
    print(f"\n{name} slide {idx}: shapes={s['shapeCount']}")
    for t in texts(s): print(repr(t))
