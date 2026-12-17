import hashlib, os
base = r"C:\Users\USER\Documents\Default Project\presentation-site\work\render"
def h(deck, n):
    p = os.path.join(base, deck, f"slide-{n:03d}.png")
    return hashlib.md5(open(p, "rb").read()).hexdigest()[:12]
pairs = [
    ("1B deck1#4 vs deck3#4", ("deck1",4), ("deck3",4)),
    ("10A deck1#35 vs deck3#44", ("deck1",35), ("deck3",44)),
    ("12B deck1#42 vs deck3#53", ("deck1",42), ("deck3",53)),
    ("16A deck1#56 vs deck3#72", ("deck1",56), ("deck3",72)),
    ("16B deck2#1 vs deck3#73", ("deck2",1), ("deck3",73)),
    ("16A deck1#56 vs deck3#73(16B)", ("deck1",56), ("deck3",73)),
    ("title deck1#1 vs deck3#1", ("deck1",1), ("deck3",1)),
    ("2A deck1#6 vs deck3#7", ("deck1",6), ("deck3",7)),
    ("4B[0] deck1#13 vs deck3#16", ("deck1",13), ("deck3",16)),
    ("distort deck1#44 vs deck3#56", ("deck1",44), ("deck3",56)),
    ("distort deck1#45 vs deck3#57", ("deck1",45), ("deck3",57)),
]
for name, a, b in pairs:
    ha, hb = h(*a), h(*b)
    print(f"{name}: {ha} vs {hb}  identical={ha==hb}")
# also file sizes of 4B frames
print("\n4B frames deck1 ns:")
for i in range(13,19):
    p = os.path.join(base, "deck1", f"slide-{i:03d}.png")
    print(i, os.path.getsize(p), h("deck1", i))
