import json, os, re
SITE = r"C:\Users\USER\Documents\Default Project\presentation-site\site"
raw = open(os.path.join(SITE, "data.js"), encoding="utf-8").read()
assert raw.startswith("window.SITE_DATA = ")
D = json.loads(raw[len("window.SITE_DATA = "):].rstrip().rstrip(";"))
refs = []
def walk(o):
    if isinstance(o, dict):
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
    elif isinstance(o, str) and o.startswith("assets/img/"):
        refs.append(o)
walk(D)
missing = [r for r in refs if not os.path.exists(os.path.join(SITE, r))]
print("slots:", len(D["slots"]), "| deck4:", len(D["deck4"]), "| image refs:", len(refs), "| unique:", len(set(refs)), "| missing:", missing)
for s in D["slots"]:
    assert s["authorChoice"] in (s["A"]["label"], s["B"]["label"]), s
    assert s["choiceHeading"].startswith("My choice:"), s["choiceHeading"]
print("author choices:", [s["authorChoice"] for s in D["slots"]])
print("slot4 frames:", len(D["slots"][3]["B"]["frames"]))
print("title:", D["titleLines"][0].replace("\n", " / "))
print("byline first 120:", D["titleLines"][1][:120].replace("\n", " / "))
total = sum(os.path.getsize(os.path.join(SITE, r)) for r in set(refs))
print("referenced image bytes:", total)
html = open(os.path.join(SITE, "index.html"), encoding="utf-8").read()
app = open(os.path.join(SITE, "app.js"), encoding="utf-8").read()
for token in ["data.js", "app.js", "styles.css"]:
    assert token in html, token
floors = ["localStorage", "SITE_DATA", "requestFullscreen"]
for t in floors:
    assert t in app, t
print("html/app wiring OK")
