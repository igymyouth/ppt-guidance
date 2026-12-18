(function () {
  "use strict";
  var D = window.SITE_DATA;
  var ORDER_KEY = "shankarAb.order.v1";
  var PICKS_KEY = "shankarAb.picks.v1";

  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  // Randomised left/right order per slot, generated once and kept on this device.
  var order = load(ORDER_KEY, null);
  if (!order) {
    order = {};
    D.slots.forEach(function (s) { order[s.num] = Math.random() < 0.5 ? ["A", "B"] : ["B", "A"]; });
    save(ORDER_KEY, order);
  }
  var picks = load(PICKS_KEY, {}); // num -> "A" | "B"

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function orderedVersions(slot) {
    return order[slot.num].map(function (k) { return { key: k, ver: slot[k], label: slot[k].label }; });
  }

  /* ---------- view switching ---------- */
  var currentView = "home";
  var frameTimer = null;
  function show(view) {
    currentView = view;
    document.querySelectorAll(".view").forEach(function (v) { v.classList.remove("active"); });
    document.getElementById("view-" + view).classList.add("active");
    document.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-view") === view);
    });
    stopFrameCycle();
    if (view === "choose") renderChoose();
    if (view === "reveal") renderReveal();
    window.scrollTo({ top: 0 });
  }
  document.getElementById("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("[data-view]");
    if (b) show(b.getAttribute("data-view"));
  });

  /* ---------- home ---------- */
  document.getElementById("homeTitleImg").src = D.titleImg;
  document.getElementById("homeTalkTitle").textContent = D.titleLines[0];
  if (D.titleSubtitle) document.getElementById("homeTalkSubtitle").textContent = D.titleSubtitle;
  document.getElementById("homeByline").textContent = D.titleLines[1];
  document.getElementById("footByline").textContent = D.titleLines[1].split("\n").slice(2).join("\n");
  document.getElementById("howtoTitle").textContent = D.deck4TitleLines[0];
  document.getElementById("howtoByline").textContent = D.deck4TitleLines[1];

  var passGrid = document.getElementById("passGrid");
  [
    ["1 · CHOOSE", "Choose A or B", "Sixteen slide pairs. Look at both versions and click the one you prefer. Nothing is revealed yet.", "choose"],
    ["2 · REVEAL", "The author's choices", "See what the author chose for every pair, with his reasons exactly as he wrote them.", "reveal"],
    ["3 · PRESENT", "The author's deck", "The author's chosen slide in every pair, assembled in order, ready to present full-screen.", "present"],
    ["4 · INSTRUCTIONS", "How to present", "The author's presentation instructions as a slideshow: before the talk, during the talk, and general issues.", "howto"]
  ].forEach(function (p) {
    var b = el("button", "pass-card");
    b.appendChild(el("div", "pn", p[0]));
    b.appendChild(el("h3", null, p[1]));
    b.appendChild(el("p", null, p[2]));
    b.addEventListener("click", function () { show(p[3]); });
    passGrid.appendChild(b);
  });

  /* ---------- choose ---------- */
  var chooseIdx = 0;
  function stopFrameCycle() { if (frameTimer) { clearInterval(frameTimer); frameTimer = null; } }

  function renderChoose() {
    var slot = D.slots[chooseIdx];
    document.getElementById("chooseCounter").textContent =
      "Slide pair " + slot.num + " of 16";
    document.getElementById("chooseHeading").textContent = "Which fits better — A or B?";
    document.getElementById("chooseProgress").style.width = ((chooseIdx) / 16 * 100) + "%";
    document.getElementById("choosePrev").disabled = chooseIdx === 0;
    document.getElementById("chooseNext").textContent = chooseIdx === 15 ? "Finish →" : "Next →";

    var dots = document.getElementById("chooseDots");
    dots.innerHTML = "";
    D.slots.forEach(function (s, i) {
      var d = el("button", "dot" + (i === chooseIdx ? " current" : "") + (picks[s.num] ? " chosen" : ""), String(s.num));
      d.title = "Slide pair " + s.num + (picks[s.num] ? " — your choice: " + s.num + picks[s.num] : " — not chosen yet");
      d.addEventListener("click", function () { chooseIdx = i; renderChoose(); });
      dots.appendChild(d);
    });

    var wrap = document.getElementById("chooseCards");
    wrap.innerHTML = "";
    stopFrameCycle();
    orderedVersions(slot).forEach(function (o) {
      var card = el("button", "card" + (picks[slot.num] === o.key ? " selected" : ""));
      card.setAttribute("aria-pressed", picks[slot.num] === o.key ? "true" : "false");
      var top = el("div", "card-top");
      top.appendChild(el("span", "card-label", o.label));
      top.appendChild(el("span", "pick-tag", "✓ Your choice"));
      card.appendChild(top);
      if (o.ver.steps) {
        var stack = el("div", "step-stack");
        var simgs = o.ver.steps.map(function (src, i) {
          var si = el("img", "step-img" + (i === 0 ? " on" : ""));
          si.src = src; si.alt = "Version " + o.label + " build step " + i + " of 4";
          stack.appendChild(si); return si;
        });
        card.appendChild(stack);
        var ctl = el("div", "step-controls");
        var prevB = el("button", "btn small", "‹ Step");
        var playB = el("button", "btn small primary", "❚❚ Pause");
        var nextB = el("button", "btn small", "Step ›");
        var sLabel = el("span", "step-label");
        ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(sLabel);
        card.appendChild(ctl);
        var stepNames = ["Before the first click", "Click 1 — title", "Click 2 — 'A case is made out for:'", "Click 3 — 'Next, see if…'", "Click 4 — the three points"];
        var cur = 0, last = o.ver.steps.length - 1, timer = null;
        function setStep(k) {
          cur = Math.max(0, Math.min(last, k));
          simgs.forEach(function (si, i) { si.classList.toggle("on", i === cur); });
          sLabel.textContent = stepNames[cur];
          prevB.disabled = cur === 0; nextB.disabled = cur === last;
        }
        function stopPlay() { if (timer) { clearInterval(timer); timer = null; } playB.textContent = "▶ Play build"; }
        function startPlay() {
          if (cur >= last) setStep(0);
          playB.textContent = "❚❚ Pause";
          timer = setInterval(function () { if (cur >= last) stopPlay(); else setStep(cur + 1); }, 1500);
          frameTimer = timer;
        }
        function ctlClick(fn) { return function (ev) { ev.stopPropagation(); ev.preventDefault(); fn(); }; }
        prevB.addEventListener("click", ctlClick(function () { stopPlay(); setStep(cur - 1); }));
        nextB.addEventListener("click", ctlClick(function () { stopPlay(); setStep(cur + 1); }));
        playB.addEventListener("click", ctlClick(function () { timer ? stopPlay() : startPlay(); }));
        setStep(0); startPlay();
      } else {
      var im = el("img");
      im.src = o.ver.img;
      im.alt = "Version " + o.label + " of slide pair " + slot.num;
      im.loading = "eager";
      card.appendChild(im);
      if (o.ver.frames) {
        var fd = el("div", "frame-dots");
        var dotsArr = [];
        o.ver.frames.forEach(function (f, i) {
          var b = el("button", "fdot" + (i === 0 ? " on" : ""));
          b.type = "button";
          b.title = "Frame " + (i + 1) + " of " + o.ver.frames.length;
          b.addEventListener("click", function (ev) { ev.stopPropagation(); im.src = f; dotsArr.forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); });
          dotsArr.push(b); fd.appendChild(b);
        });
        card.appendChild(fd);
        var fi = 0;
        frameTimer = setInterval(function () {
          fi = (fi + 1) % o.ver.frames.length;
          im.src = o.ver.frames[fi];
          dotsArr.forEach(function (x, i) { x.classList.toggle("on", i === fi); });
        }, 1400);
      }
      }
      card.addEventListener("click", function () {
        picks[slot.num] = o.key;
        save(PICKS_KEY, picks);
        renderChoose();
      });
      wrap.appendChild(card);
    });

    var done = Object.keys(picks).length;
    document.getElementById("chooseCount").textContent =
      done + " of 16 chosen.  Tip: keys A and B choose a version; ← → move between pairs.";
  }
  document.getElementById("choosePrev").addEventListener("click", function () { if (chooseIdx > 0) { chooseIdx--; renderChoose(); } });
  document.getElementById("chooseNext").addEventListener("click", function () {
    if (chooseIdx < 15) { chooseIdx++; renderChoose(); } else { show("reveal"); }
  });
  document.getElementById("toReveal").addEventListener("click", function () { show("reveal"); });

  /* ---------- reveal ---------- */
  function slotSection(slot) {
    var sec = el("div", "reveal-slot");
    var mine = picks[slot.num] || null;
    var authorL = slot.authorChoice;
    sec.appendChild(el("h3", null, "Slide pair " + slot.num + " — " + slot.choiceHeading + (slot.num === 12 ? " (the proportions lesson is part of this same lesson, below)" : ""))).id = "rev-" + slot.num;
    var verdict;
    if (!mine) verdict = el("span", "verdict none", "You did not choose on this pair");
    else if (mine === authorL.slice(-1)) verdict = el("span", "verdict same", "✓ Same as the author — you both chose " + slot.num + mine);
    else verdict = el("span", "verdict diff", "✗ Different from the author — you chose " + slot.num + mine + ", the author chose " + authorL);
    sec.appendChild(verdict);

    var thumbs = el("div", "thumbs");
    orderedVersions(slot).forEach(function (o) {
      var t = el("div", "thumb" + (o.label === authorL ? " is-author" : "") + (mine === o.key ? " is-mine" : ""));
      t.appendChild(el("span", "tlabel", o.label));
      var badges = el("div", "badges");
      if (o.label === authorL) badges.appendChild(el("span", "badge author", "★ Author’s choice"));
      if (mine === o.key) badges.appendChild(el("span", "badge mine", "Your choice"));
      t.appendChild(badges);
      var im = el("img"); im.src = o.ver.img; im.alt = "Version " + o.label + " of slide pair " + slot.num; im.loading = "lazy";
      t.appendChild(im);
      thumbs.appendChild(t);
    });
    sec.appendChild(thumbs);

    var cw = el("div", "choice-wrap");
    var cim = el("img"); cim.src = slot.choiceImg; cim.alt = slot.choiceHeading + " — author's slide with reasons"; cim.loading = "lazy";
    cw.appendChild(cim);
    var rb = el("div", "reason");
    rb.appendChild(el("div", "reason-head", slot.choiceHeading));
    var body = el("div"); body.textContent = slot.reason;
    rb.appendChild(body);
    cw.appendChild(rb);
    if (slot.num === 15) cw.appendChild(el("div", "warn", D.warnings.slot15));
    if (slot.num === 16) cw.appendChild(el("div", "warn", D.warnings.slot16));
    sec.appendChild(cw);
    if (slot.num === 12) sec.appendChild(distortBlock());
    return sec;
  }

  function distortBlock() {
    var sec = el("div", "distort-block");
    sec.appendChild(el("h4", null, "Same lesson — the proportions choice: keep the figure’s proportions"));
    var v = el("span", "verdict same", D.distort.choiceHeading + " (the correctly proportioned figure)");
    sec.appendChild(v);
    var thumbs = el("div", "thumbs");
    [["distort-bad", D.distort.bad, "Distorted — do not use"], ["distort-good", D.distort.good, "Correct proportions — the author's choice"]].forEach(function (p) {
      var t = el("div", "thumb" + (p[0] === "distort-good" ? " is-author" : ""));
      var badges = el("div", "badges");
      if (p[0] === "distort-good") badges.appendChild(el("span", "badge author", "★ Author’s choice"));
      else badges.appendChild(el("span", "badge", "✗ Distorted"));
      badges.querySelector("span").style.background = "rgba(0,0,0,.7)";
      badges.querySelector("span").style.color = "#fff";
      t.appendChild(badges);
      var im = el("img"); im.src = p[1]; im.alt = p[2]; im.loading = "lazy";
      t.appendChild(im);
      var cap = el("div", null, p[2]); cap.style.cssText = "padding:8px 12px;font-size:13.5px;color:var(--muted)"; cap.style.background = "#151519";
      t.appendChild(cap);
      thumbs.appendChild(t);
    });
    sec.appendChild(thumbs);
    var cw = el("div", "choice-wrap");
    var cim = el("img"); cim.src = D.distort.choiceImg; cim.alt = D.distort.choiceHeading; cim.loading = "lazy";
    cw.appendChild(cim);
    var rb = el("div", "reason");
    rb.appendChild(el("div", "reason-head", D.distort.choiceHeading));
    var body = el("div"); body.textContent = D.distort.reason;
    rb.appendChild(body);
    cw.appendChild(rb);
    sec.appendChild(cw);
    return sec;
  }

  function renderReveal() {
    var onlyDiff = document.getElementById("revealFilter").checked;
    var agree = 0, diff = 0, none = 0;
    D.slots.forEach(function (s) {
      var m = picks[s.num];
      if (!m) none++; else if (m === s.authorChoice.slice(-1)) agree++; else diff++;
    });
    var sum = document.getElementById("revealSummary");
    sum.innerHTML = "";
    sum.appendChild(el("div", null,
      "You agreed with the author on " + agree + " of 16 slide pairs" +
      (diff ? ", differed on " + diff : "") +
      (none ? ", and left " + none + " without a choice" : "") + "."));
    sum.appendChild(el("div", null, "Below, every pair is shown again with the author's choice marked ★ and his reasons in his own words."));

    var list = document.getElementById("revealList");
    list.innerHTML = "";
    D.slots.forEach(function (s) {
      var m = picks[s.num];
      if (onlyDiff && m && m === s.authorChoice.slice(-1)) return;
      list.appendChild(slotSection(s));
    });
    if (!list.children.length) list.appendChild(el("p", "hint", "There are no remaining slide pairs to show under this filter."));
  }
  document.getElementById("revealFilter").addEventListener("change", renderReveal);

  /* ---------- generic slideshow ---------- */
  function makeSlideshow(mount, items) {
    var idx = 0;
    var stage = el("div", "show-stage");
    var im = el("img"); im.alt = "";
    stage.appendChild(im);
    var prev = el("button", "show-nav show-prev", "‹"); prev.title = "Previous slide";
    var next = el("button", "show-nav show-next", "›"); next.title = "Next slide";
    stage.appendChild(prev); stage.appendChild(next);
    var bar = el("div", "show-bar");
    var cap = el("div", "show-caption");
    var btns = el("div");
    btns.style.display = "flex"; btns.style.gap = "8px";
    var fsBtn = el("button", "btn small", "⛶ Full screen");
    var stripBtn = el("button", "btn small", "Thumbnails");
    btns.appendChild(fsBtn); btns.appendChild(stripBtn);
    bar.appendChild(cap); bar.appendChild(btns);
    var strip = el("div", "strip"); strip.style.display = "none";
    items.forEach(function (it, i) {
      var th = el("img"); th.src = it.img; th.loading = "lazy"; th.alt = it.caption || "";
      th.addEventListener("click", function () { go(i); });
      strip.appendChild(th);
    });
    mount.appendChild(stage); mount.appendChild(bar); mount.appendChild(strip);

    function go(i) {
      idx = Math.max(0, Math.min(items.length - 1, i));
      im.src = items[idx].img;
      im.alt = items[idx].caption || "";
      cap.innerHTML = "";
      var strong = el("strong", null, (idx + 1) + " / " + items.length);
      cap.appendChild(strong);
      if (items[idx].caption) cap.appendChild(document.createTextNode("  ·  " + items[idx].caption));
      Array.prototype.forEach.call(strip.children, function (c, i) { c.classList.toggle("on", i === idx); });
      prev.disabled = idx === 0; next.disabled = idx === items.length - 1;
      prev.style.opacity = idx === 0 ? ".35" : "1"; next.style.opacity = idx === items.length - 1 ? ".35" : "1";
    }
    prev.addEventListener("click", function () { go(idx - 1); });
    next.addEventListener("click", function () { go(idx + 1); });
    fsBtn.addEventListener("click", function () {
      if (stage.requestFullscreen) stage.requestFullscreen();
    });
    stripBtn.addEventListener("click", function () {
      strip.style.display = strip.style.display === "none" ? "flex" : "none";
    });
    go(0);
    return { go: go, step: function (d) { go(idx + d); } };
  }

  var presentItems = [{ img: D.titleImg, caption: "Title slide" }];
  D.slots.forEach(function (s) {
    var ch = s[s.authorChoice.slice(-1)];
    if (ch.frames) {
      ch.frames.forEach(function (f, i) { presentItems.push({ img: f, caption: s.authorChoice + " — frame " + (i + 1) + " of " + ch.frames.length }); });
    } else if (ch.steps) {
      ch.steps.forEach(function (f, i) {
        presentItems.push({ img: f, caption: i === 0 ? s.authorChoice + " — ready (before the first click)" : s.authorChoice + " — build click " + i + " of 4" });
      });
    } else {
      presentItems.push({ img: ch.img, caption: s.authorChoice });
    }
    if (s.num === 12) {
      presentItems.push({ img: D.distort.bad, caption: "Slide 12 figure, distorted" });
      presentItems.push({ img: D.distort.good, caption: "Slide 12 figure, correct proportions — 12A" });
    }
  });
  D.closing.forEach(function (c) { presentItems.push({ img: c.img, caption: "Closing" }); });

  var presentShow = makeSlideshow(document.getElementById("presentShow"), presentItems);
  var howtoItems = D.deck4.map(function (d) { return { img: d.img, caption: d.heading }; });
  var howtoShow = makeSlideshow(document.getElementById("howtoShow"), howtoItems);

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (currentView === "choose") {
      var slot = D.slots[chooseIdx];
      if (e.key === "a" || e.key === "A") { picks[slot.num] = "A"; save(PICKS_KEY, picks); renderChoose(); }
      else if (e.key === "b" || e.key === "B") { picks[slot.num] = "B"; save(PICKS_KEY, picks); renderChoose(); }
      else if (e.key === "ArrowRight" && chooseIdx < 15) { chooseIdx++; renderChoose(); }
      else if (e.key === "ArrowLeft" && chooseIdx > 0) { chooseIdx--; renderChoose(); }
    } else if (currentView === "present") {
      if (e.key === "ArrowRight" || e.key === " ") presentShow.step(1);
      else if (e.key === "ArrowLeft") presentShow.step(-1);
    } else if (currentView === "howto") {
      if (e.key === "ArrowRight" || e.key === " ") howtoShow.step(1);
      else if (e.key === "ArrowLeft") howtoShow.step(-1);
    }
  });

  /* ---------- reset ---------- */
  document.getElementById("resetBtn").addEventListener("click", function () {
    order = {};
    D.slots.forEach(function (s) { order[s.num] = Math.random() < 0.5 ? ["A", "B"] : ["B", "A"]; });
    picks = {};
    save(ORDER_KEY, order); save(PICKS_KEY, picks);
    chooseIdx = 0;
    show(currentView === "home" ? "home" : currentView);
  });

  show("home");
})();
