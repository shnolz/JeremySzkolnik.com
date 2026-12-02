/* Site logic. You shouldn't need to edit this file; change js/config.js instead. */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var PREVIEW = !!window.SITE_PREVIEW; // true only in the claude.ai preview
  var TV_BASE = "https://s3.tradingview.com/external-embedding/embed-widget-";

  /* ---------- small helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, attrs) {
    var n = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) append(n, arguments[i]);
    return n;
  }
  function append(n, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(n, k); }); return; }
    n.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  function isTodo(s) { return typeof s === "string" && /^TODO/.test(s); }
  function todoText(s) { return s.replace(/^TODO:?\s*/, ""); }
  // Text, or a dashed placeholder, or nothing (when placeholders are off)
  function t(s, tag, cls) {
    tag = tag || "span";
    if (isTodo(s)) return C.showPlaceholders ? el(tag, { class: ((cls || "") + " ph").trim(), text: todoText(s) }) : null;
    if (!s) return null;
    return el(tag, { class: cls || null, text: s });
  }
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  function toast(msg) {
    var box = $("#toast");
    box.textContent = msg;
    box.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { box.hidden = true; }, 3200);
  }

  /* ---------- SHA-256 (no dependencies, works everywhere) ---------- */
  function sha256(str) {
    var ascii = unescape(encodeURIComponent(str));
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var maxWord = Math.pow(2, 32), i, j, result = "";
    var words = [], bitLen = ascii.length * 8, hash = [], k = [], pc = 0, composite = {};
    for (var cand = 2; pc < 64; cand++) {
      if (!composite[cand]) {
        for (i = 0; i < 313; i += cand) composite[i] = cand;
        hash[pc] = (Math.pow(cand, 0.5) * maxWord) | 0;
        k[pc++] = (Math.pow(cand, 1 / 3) * maxWord) | 0;
      }
    }
    hash = hash.slice(0, 8);
    ascii += "\x80";
    while (ascii.length % 64 - 56) ascii += "\x00";
    for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), old = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? "0" : "") + b.toString(16); }
    return result;
  }
  function normCode(c) { return String(c || "").trim().toLowerCase(); }
  // Console helper:  makeCodeHash("my code")
  window.makeCodeHash = function (code) { return sha256(normCode(code)); };

  /* ================= PORTFOLIO ================= */
  function renderPortfolio() {
    var p = C.profile || {};
    document.title = p.name || document.title;
    if (p.logo) document.querySelectorAll("#brand-logo, .footer-logo").forEach(function (i) { i.src = p.logo; });
    $("#brand-name").textContent = p.name || "";

    // hero
    var hero = $("#hero-text");
    hero.replaceChildren(
      el("p", { class: "eyebrow", text: p.role || "" }),
      el("h1", { class: "hero-name", text: p.name || "" }),
      t(p.tagline, "p", "hero-tagline"),
      el("dl", { class: "facts" },
        (p.facts || []).map(function (f) {
          if (isTodo(f.value) && !C.showPlaceholders) return null;
          return el("div", { class: "fact" }, el("dt", { text: f.label }), t(f.value, "dd") || el("dd"));
        })
      ),
      el("div", { class: "hero-actions" }, resumeButton("btn btn-gold"), linkedInButton())
    );

    // hero stat
    var hs = p.heroStat, statBox = $("#hero-stat");
    if (hs && hs.value) {
      var m = String(hs.value).match(/^(.*?)(%?)$/), unit = hs.unit || m[2];
      statBox.replaceChildren(
        el("div", { class: "stat-value" }, m[1], unit ? el("span", { class: "unit" + (unit === "%" ? " pct" : ""), text: unit }) : null),
        t(hs.label, "figcaption", "stat-label"),
        t(hs.note, "p", "stat-note"));
      statBox.hidden = false;
    } else statBox.hidden = true;

    // about
    var a = C.about || {};
    $("#about-body").replaceChildren(
      el("div", { class: "prose" }, (a.paragraphs || []).map(function (s) { return t(s, "p"); })));

    // resume-style sections: positions, leadership, education
    ["positions", "leadership", "education"].forEach(function (key) { renderRows(key, C[key]); });

    // projects
    var proj = (C.projects || []).filter(function (x) { return C.showPlaceholders || !isTodo(x.title); });
    $("#projects-body").replaceChildren(el("div", { class: "proj-grid" }, proj.map(function (x) {
      return el("article", { class: "proj" },
        x.image ? el("img", { src: x.image, alt: "", loading: "lazy" }) : null,
        el("div", { class: "proj-head" },
          x.when ? el("span", { class: "proj-when", text: x.when }) : el("span"),
          x.link ? el("a", { class: "proj-link", href: x.link, target: "_blank", rel: "noopener", text: "View ↗" }) : null),
        t(x.title, "h3"),
        t(x.org, "p", "proj-org"),
        t(x.summary, "p"),
        points(x.points),
        (x.tags || []).length ? el("ul", { class: "tags" }, x.tags.map(function (g) { return el("li", { text: g }); })) : null);
    })));
    $("#projects").hidden = proj.length === 0;

    // skills
    var sk = C.skills || [];
    $("#skills-body").replaceChildren(el("dl", { class: "skills" }, sk.map(function (g) {
      return el("div", { class: "skill-row" },
        el("dt", { text: g.group }),
        el("dd", {}, g.items
          ? el("ul", { class: "chips" }, g.items.map(function (s) { return el("li", { text: s }); }))
          : el("p", { text: g.text || "" })));
    })));
    $("#skills").hidden = sk.length === 0;

    // resume
    var r = C.resume || {};
    $("#resume-body").replaceChildren(
      t(r.blurb, "p", "lead"),
      el("div", { class: "resume-row" }, resumeButton("btn btn-gold"),
        r.updated ? el("span", { class: "muted small" }, "Updated ", t(r.updated)) : null)
    );

    // contact
    var c = C.contact || {};
    var links = (c.links || []).filter(function (l) { return l.show && (l.url || C.showPlaceholders); });
    $("#contact-body").replaceChildren(
      t(c.note, "p", "lead"),
      el("div", { class: "email-row" },
        el("a", { class: "email", href: "mailto:" + c.email, text: c.email }),
        el("button", { class: "btn btn-ghost btn-sm", type: "button", onclick: function () { copyText(c.email); } }, "Copy")),
      links.length ? el("ul", { class: "socials" }, links.map(function (l) {
        return el("li", {}, l.url
          ? el("a", { href: l.url, target: "_blank", rel: "noopener" }, l.label, el("span", { "aria-hidden": "true", text: " ↗" }))
          : el("span", { class: "ph", text: l.label + " (add the link in config.js)" }));
      })) : null
    );

    $("#footer-text").textContent = "© " + new Date().getFullYear() + " " + (p.name || "");
    checkResumeFile();
  }

  function points(list) {
    list = (list || []).filter(Boolean);
    return list.length ? el("ul", { class: "points" }, list.map(function (s) { return t(s, "li"); })) : null;
  }
  function renderRows(key, items) {
    items = (items || []).filter(function (x) { return C.showPlaceholders || !isTodo(x.title); });
    $("#" + key + "-body").replaceChildren(el("ul", { class: "rows" }, items.map(function (x) {
      return el("li", { class: "row" },
        el("span", { class: "row-when", text: x.when || "" }),
        el("div", { class: "row-main" }, t(x.title, "h3"), t(x.org, "p", "row-org"), t(x.detail, "p"), points(x.points)));
    })));
    $("#" + key).hidden = items.length === 0;
  }

  function resumeButton(cls) {
    var r = C.resume || {};
    var b = el("a", { class: cls + " js-resume", href: r.file, download: "" }, "Download resume (PDF)");
    if (PREVIEW) {
      b.addEventListener("click", function (e) { e.preventDefault(); toast("Downloads are off in this preview. On your site this downloads the PDF in /assets."); });
    }
    return b;
  }
  function linkedInButton() {
    var li = ((C.contact || {}).links || []).filter(function (l) { return /linkedin/i.test(l.label) && l.show; })[0];
    if (!li) return null;
    if (!li.url) return C.showPlaceholders ? el("span", { class: "btn btn-ghost ph-btn" }, "LinkedIn (add link)") : null;
    return el("a", { class: "btn btn-ghost", href: li.url, target: "_blank", rel: "noopener" }, "LinkedIn ↗");
  }
  // On the live site, if the PDF isn't uploaded yet, say so instead of a broken download.
  function checkResumeFile() {
    if (PREVIEW || !window.fetch || location.protocol === "file:") return;
    fetch((C.resume || {}).file, { method: "HEAD" }).then(function (res) {
      if (res.ok) return;
      document.querySelectorAll(".js-resume").forEach(function (a) {
        a.removeAttribute("href"); a.removeAttribute("download");
        a.classList.add("is-disabled"); a.setAttribute("aria-disabled", "true");
        a.textContent = "Resume PDF coming soon";
      });
    }).catch(function () {});
  }
  function copyText(s) {
    var done = function () { toast("Copied " + s); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(done, function () { selectEmail(); });
    } else selectEmail();
  }
  function selectEmail() {
    var a = $(".email"); if (!a) return;
    var range = document.createRange(); range.selectNodeContents(a);
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
    toast("Email selected. Press Ctrl+C or ⌘C to copy.");
  }

  /* ================= CODE BOX + OVERLAYS ================= */
  var unlocked = []; // overlay ids
  var codes = {};    // id -> code typed (kept only in this tab)
  var current = null;

  function overlayById(id) { return (C.overlays || []).filter(function (o) { return o.id === id; })[0]; }

  function setupCodeBox() {
    var btn = $("#code-btn"), pop = $("#code-pop"), form = $("#code-form"), input = $("#code-input"), msg = $("#code-msg");
    function open() { pop.hidden = false; btn.setAttribute("aria-expanded", "true"); msg.textContent = ""; input.value = ""; input.focus(); }
    function close() { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function () { pop.hidden ? open() : close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { close(); btn.focus(); } });
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = normCode(input.value);
      if (!code) { msg.textContent = "Type a code first."; return; }
      var h = sha256(code);
      var hit = (C.overlays || []).filter(function (o) { return o.codeHash === h; })[0];
      if (!hit) { msg.textContent = "That code doesn't open anything."; input.select(); return; }
      if (unlocked.indexOf(hit.id) < 0) unlocked.push(hit.id);
      codes[hit.id] = code;
      saveSession();
      close();
      showOverlay(hit.id);
    });
    $("#lock-btn").addEventListener("click", lockAll);
    $("#portfolio-btn").addEventListener("click", showPortfolio);
  }
  function saveSession() {
    store.set("site.unlocked", JSON.stringify({ ids: unlocked, codes: codes, current: current }));
  }
  function restoreSession() {
    var raw = store.get("site.unlocked");
    if (!raw) return;
    try {
      var s = JSON.parse(raw);
      unlocked = (s.ids || []).filter(overlayById);
      codes = s.codes || {};
      if (s.current && overlayById(s.current) && unlocked.indexOf(s.current) >= 0) showOverlay(s.current);
      else renderTabs();
    } catch (e) {}
  }

  function renderTabs() {
    var tabs = $("#overlay-tabs");
    tabs.replaceChildren.apply(tabs, unlocked.map(function (id) {
      var o = overlayById(id);
      return el("button", { type: "button", class: "tab" + (id === current ? " is-active" : ""), "aria-current": id === current ? "page" : null, onclick: function () { showOverlay(id); } }, o.title);
    }));
    document.body.classList.toggle("has-unlocked", unlocked.length > 0);
  }

  function showOverlay(id) {
    var o = overlayById(id);
    if (!o) return;
    stopLive();
    current = id;
    saveSession();
    document.body.dataset.mode = "overlay";
    $("#portfolio").hidden = true;
    var view = $("#overlay-view");
    view.hidden = false;
    renderTabs();
    var root = $("#overlay-body");
    root.replaceChildren();
    var fn = RENDERERS[o.type];
    if (fn) fn(o, root, codes[id]);
    else root.append(el("p", { class: "muted", text: 'No renderer for overlay type "' + o.type + '".' }));
    window.scrollTo(0, 0);
  }
  function showPortfolio() {
    stopLive();
    current = null; saveSession();
    document.body.dataset.mode = "portfolio";
    $("#overlay-view").hidden = true;
    $("#portfolio").hidden = false;
    renderTabs();
  }
  function lockAll() {
    unlocked = []; codes = {}; current = null;
    store.del("site.unlocked");
    $("#overlay-body").replaceChildren();
    showPortfolio();
    toast("Locked. Private views are closed.");
  }

  function overlayHead(title, sub) {
    var logo = (C.profile || {}).logo;
    return el("header", { class: "ov-head" }, logo ? el("img", { class: "ov-logo", src: logo, alt: "" }) : null, el("p", { class: "eyebrow", text: "Private view" }), el("h1", { text: title }), sub ? el("p", { class: "muted", text: sub }) : null);
  }

  /* ---------- TradingView ---------- */
  function tv(widget, settings, height, label) {
    var wrap = el("div", { class: "tv tradingview-widget-container" }, el("div", { class: "tradingview-widget-container__widget" }));
    if (height) wrap.style.height = height + "px";
    if (PREVIEW) {
      wrap.classList.add("tv-off");
      wrap.replaceChildren(el("div", { class: "tv-note" },
        label ? el("strong", { text: label }) : null,
        el("span", { text: "Live TradingView " + widget.replace(/-/g, " ") + " loads here on your site. Embeds are blocked in this preview." })));
      return wrap;
    }
    var s = document.createElement("script");
    s.src = TV_BASE + widget + ".js";
    s.async = true;
    s.textContent = JSON.stringify(settings);
    s.onerror = function () {
      wrap.replaceChildren(el("div", { class: "tv-note" }, el("span", { text: "TradingView didn't load. An ad blocker or a network filter may be blocking it." })));
    };
    wrap.appendChild(s);
    return wrap;
  }
  function tvSymbolUrl(sym) { return "https://www.tradingview.com/symbols/" + sym.replace(":", "-").replace("!", "") + "/"; }
  function isPair(sym) { return /\//.test(sym); }
  // Ratio charts open TradingView's full chart; single symbols open their symbol page.
  function tvLink(sym) { return isPair(sym) ? "https://www.tradingview.com/chart/?symbol=" + encodeURIComponent(sym) : tvSymbolUrl(sym); }

  /* ---------- Live prices (Alpaca relay, see worker/alpaca-worker.js) ---------- */
  var liveTimer = null, liveCards = [], liveStatus = null;
  var CRYPTO_EXCHANGES = /^(BITSTAMP|COINBASE|BINANCE|BINANCEUS|KRAKEN|GEMINI|CRYPTO|BITFINEX)$/;
  // "AMEX:SPY" -> {kind:"stock", key:"SPY"}; "BITSTAMP:BTCUSD" -> {kind:"crypto", key:"BTC/USD"}; futures -> null
  function alpacaLeg(sym) {
    if (/!/.test(sym)) return null;
    var parts = sym.split(":"), ex = parts.length > 1 ? parts[0].toUpperCase() : "", t = parts.pop().toUpperCase();
    if (CRYPTO_EXCHANGES.test(ex)) {
      var m = t.match(/^([A-Z0-9]+?)(USDT|USDC|USD)$/);
      return m ? { kind: "crypto", key: m[1] + "/" + m[2] } : null;
    }
    return /^[A-Z][A-Z0-9.]{0,9}$/.test(t) ? { kind: "stock", key: t } : null;
  }
  function alpacaLegs(x) {
    if (x.live === false) return null;
    var legs = x.symbol.split("/").map(function (s) { return alpacaLeg(s.trim()); });
    if (legs.length > 2 || legs.some(function (l) { return !l; })) return null;
    return legs;
  }
  function liveLine(x) {
    var legs = alpacaLegs(x);
    if (!legs) return el("div", { class: "live-line" },
      el("span", { class: "live-price muted", text: "Chart only" }),
      el("span", { class: "live-tag is-delayed", text: "Delayed" }));
    var n = {
      legs: legs, ratio: legs.length === 2,
      price: el("span", { class: "live-price", text: "…" }),
      chg: el("span", { class: "live-chg" }),
      tag: el("span", { class: "live-tag is-delayed", text: "…" })
    };
    liveCards.push(n);
    return el("div", { class: "live-line" }, n.price, n.chg, n.tag);
  }
  function liveStatusBox(o) {
    if (!o.liveEndpoint && !PREVIEW) return null;
    liveStatus = el("p", { class: "live-status muted small", text: PREVIEW ? "Sample prices. Live ones come from Alpaca once the relay is set up." : "Loading live prices…" });
    return liveStatus;
  }
  function fmtNum(v, ratio) {
    if (v == null || !isFinite(v)) return "–";
    var d = ratio ? (v >= 100 ? 2 : 4) : 2;
    return v.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  // Price (or ratio of the two prices) and change from the previous close.
  function cardValues(n, quotes) {
    var qs = n.legs.map(function (l) { return quotes[l.key]; });
    if (qs.some(function (q) { return !q || q.price == null; })) return null;
    var price = n.ratio ? qs[0].price / qs[1].price : qs[0].price;
    var prev = n.ratio
      ? (qs[0].prevClose && qs[1].prevClose ? qs[0].prevClose / qs[1].prevClose : null)
      : qs[0].prevClose;
    var times = qs.map(function (q) { return q.time ? new Date(q.time).getTime() : 0; });
    return { price: price, prev: prev, time: Math.min.apply(null, times) };
  }
  function paintCard(n, v) {
    if (!v) { n.price.textContent = "–"; n.chg.textContent = ""; n.tag.textContent = "No data"; n.tag.className = "live-tag is-delayed"; return; }
    n.price.textContent = (n.ratio ? "" : "$") + fmtNum(v.price, n.ratio);
    if (v.prev) {
      var c = v.price - v.prev, pct = c / v.prev * 100, up = c >= 0, sign = up ? "+" : "−";
      n.chg.textContent = n.ratio
        ? sign + Math.abs(pct).toFixed(2) + "%"
        : sign + fmtNum(Math.abs(c)) + " (" + sign + Math.abs(pct).toFixed(2) + "%)";
      n.chg.className = "live-chg " + (up ? "is-up" : "is-down");
    } else { n.chg.textContent = ""; }
    var age = v.time ? (Date.now() - v.time) / 60000 : Infinity;
    if (age <= 15) { n.tag.textContent = "Live"; n.tag.className = "live-tag"; }
    else {
      n.tag.textContent = v.time ? "As of " + new Date(v.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "Closed";
      n.tag.className = "live-tag is-delayed";
    }
  }
  function fillSamples() {
    liveCards.forEach(function (n, i) {
      var price = n.ratio ? 0.31 + i * 0.137 : 100 + i * 37.13;
      var prev = price * (1 - (i % 2 ? -1 : 1) * (0.003 + i * 0.001));
      paintCard(n, { price: price, prev: prev, time: Date.now() });
      n.tag.textContent = "Sample"; n.tag.className = "live-tag is-delayed";
    });
  }
  function startLive(o, code) {
    var stocks = {}, crypto = {};
    liveCards.forEach(function (n) { n.legs.forEach(function (l) { (l.kind === "crypto" ? crypto : stocks)[l.key] = 1; }); });
    var qs = [];
    if (Object.keys(stocks).length) qs.push("stocks=" + encodeURIComponent(Object.keys(stocks).join(",")));
    if (Object.keys(crypto).length) qs.push("crypto=" + encodeURIComponent(Object.keys(crypto).join(",")));
    if (!qs.length || !window.fetch) return;
    var url = o.liveEndpoint.replace(/\/+$/, "") + "/?" + qs.join("&");
    var every = Math.max(3, Number(o.refreshSeconds) || 5) * 1000;
    var busy = false;
    function tick() {
      if (busy || document.hidden) return;
      busy = true;
      fetch(url, { headers: { "X-Site-Code": code || "" }, cache: "no-store" })
        .then(function (res) {
          if (res.status === 401) { stopLive(); throw new Error("The price relay didn't accept this code. Make sure SITE_CODE on the relay matches your Markets code."); }
          return res.json().then(function (d) { if (!res.ok) throw new Error(d && d.error ? "Live prices: " + d.error : "Live prices unavailable (" + res.status + ")."); return d; });
        })
        .then(function (d) {
          var quotes = d.quotes || {};
          liveCards.forEach(function (n) { paintCard(n, cardValues(n, quotes)); });
          if (liveStatus) {
            liveStatus.className = "live-status small " + (d.errors ? "error" : "muted");
            liveStatus.textContent = d.errors ? "Some prices didn't load: " + d.errors.join("; ") : "Live prices from Alpaca, updated " + new Date().toLocaleTimeString();
          }
        })
        .catch(function (err) { if (liveStatus) { liveStatus.className = "live-status error small"; liveStatus.textContent = err.message || "Couldn't load live prices."; } })
        .then(function () { busy = false; });
    }
    tick();
    liveTimer = setInterval(tick, every);
  }
  /* ---------- Ratio charts (TradingView's free widgets can't draw A/B ratios) ---------- */
  var ratioCharts = [];
  var RANGE_DAYS = { "1D": 7, "5D": 10, "1M": 31, "3M": 93, "6M": 186, "12M": 366, "YTD": 366, "60M": 366, "ALL": 366 };
  function ratioChart(x, name) {
    var box = el("div", { class: "ratio-chart", role: "img", "aria-label": name + " ratio chart" },
      el("p", { class: "ratio-msg muted small", text: "Loading chart…" }));
    ratioCharts.push({ legs: alpacaLegs(x), box: box, name: name });
    return box;
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function shortDate(d) {
    var p = d.split("-");
    return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+p[1] - 1] + " " + (+p[2]);
  }
  // pts: [[YYYY-MM-DD, value], ...] oldest first
  function drawRatio(c, pts) {
    if (!pts || pts.length < 2) { c.box.replaceChildren(el("p", { class: "ratio-msg muted small", text: "Not enough price history yet." })); return; }
    var W = 300, H = 120, vals = pts.map(function (p) { return p[1]; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = (hi - lo) || hi * 0.01 || 1;
    var xy = pts.map(function (p, i) { return [i / (pts.length - 1) * W, H - 6 - (p[1] - lo) / span * (H - 12)]; });
    var line = xy.map(function (q, i) { return (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" ");
    var id = "rg" + Math.random().toString(36).slice(2, 8);
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "none", class: "ratio-svg", "aria-hidden": "true" });
    var defs = svgEl("defs"), grad = svgEl("linearGradient", { id: id, x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.append(svgEl("stop", { offset: "0", "stop-color": "rgb(196,150,70)", "stop-opacity": "0.22" }),
      svgEl("stop", { offset: "1", "stop-color": "rgb(196,150,70)", "stop-opacity": "0" }));
    defs.append(grad);
    svg.append(defs,
      svgEl("path", { d: line + " L" + W + " " + H + " L0 " + H + " Z", fill: "url(#" + id + ")", stroke: "none" }),
      svgEl("path", { d: line, fill: "none", stroke: GOLD, "stroke-width": "1.6", "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round" }));
    var first = vals[0], last = vals[vals.length - 1], pct = (last - first) / first * 100;
    c.box.replaceChildren(
      el("div", { class: "ratio-meta small" },
        el("span", { class: "muted", text: "High " + fmtNum(hi, true) + " · Low " + fmtNum(lo, true) }),
        el("span", { class: pct >= 0 ? "is-up" : "is-down", text: (pct >= 0 ? "+" : "−") + Math.abs(pct).toFixed(2) + "% over range" })),
      svg,
      el("div", { class: "ratio-axis small muted" }, el("span", { text: shortDate(pts[0][0]) }), el("span", { text: shortDate(pts[pts.length - 1][0]) })));
  }
  function ratioSeries(legs, closes) {
    var a = closes[legs[0].key] || [], b = closes[legs[1].key] || [], bm = {};
    b.forEach(function (p) { bm[p[0]] = p[1]; });
    return a.filter(function (p) { return bm[p[0]]; }).map(function (p) { return [p[0], p[1] / bm[p[0]]]; });
  }
  function loadRatioCharts(o, code) {
    if (!ratioCharts.length || !window.fetch) return;
    var stocks = {}, crypto = {};
    ratioCharts.forEach(function (c) { c.legs.forEach(function (l) { (l.kind === "crypto" ? crypto : stocks)[l.key] = 1; }); });
    var qs = ["days=" + (RANGE_DAYS[o.chartRange] || 31)];
    if (Object.keys(stocks).length) qs.push("stocks=" + encodeURIComponent(Object.keys(stocks).join(",")));
    if (Object.keys(crypto).length) qs.push("crypto=" + encodeURIComponent(Object.keys(crypto).join(",")));
    var charts = ratioCharts.slice();
    fetch(o.liveEndpoint.replace(/\/+$/, "") + "/?" + qs.join("&"), { headers: { "X-Site-Code": code || "" } })
      .then(function (res) { return res.json().then(function (d) { if (!res.ok) throw new Error(d && d.error ? d.error : "error " + res.status); return d; }); })
      .then(function (d) {
        if (!d.closes) throw new Error("the price relay needs the newer code (see README)");
        charts.forEach(function (c) { drawRatio(c, ratioSeries(c.legs, d.closes)); });
      })
      .catch(function (err) {
        charts.forEach(function (c) { c.box.replaceChildren(el("p", { class: "ratio-msg muted small", text: "Chart unavailable: " + (err.message || "couldn't load prices") + "." })); });
      });
  }
  function sampleRatioCharts() {
    ratioCharts.forEach(function (c, k) {
      var pts = [], v = 0.4 + k * 0.3, d = new Date(Date.UTC(2026, 10, 3));
      for (var i = 0; i < 22; i++) {
        v *= 1 + Math.sin(i / 3 + k) * 0.008 + (k % 2 ? 0.002 : -0.001);
        pts.push([d.toISOString().slice(0, 10), v]);
        d.setUTCDate(d.getUTCDate() + (d.getUTCDay() === 5 ? 3 : 1));
      }
      drawRatio(c, pts);
    });
  }

  function stopLive() { if (liveTimer) { clearInterval(liveTimer); liveTimer = null; } }

  var GOLD = "rgba(196, 150, 70, 1)";
  // One row per bundle on wide screens: as many equal columns as tickers.
  function rowGrid(n, kids) {
    var g = el("div", { class: "tv-grid tv-row" }, kids);
    g.style.setProperty("--cols", String(Math.max(1, n)));
    return g;
  }
  var RENDERERS = {
    stocks: function (o, root, code) {
      // Bundles: groups of tickers shown in the order given. An older config
      // with a flat "tickers" list still works as a single bundle.
      // A ticker can be a ratio of two symbols, e.g. "AMEX:RSP/AMEX:SPY".
      var bundles = (o.bundles && o.bundles.length) ? o.bundles : [{ name: "Watchlist", tickers: o.tickers || [] }];
      var liveOn = !!o.liveEndpoint || PREVIEW;
      liveCards = []; ratioCharts = [];
      var tape = [];
      bundles.forEach(function (b) { (b.tickers || []).forEach(function (x) { if (!isPair(x.symbol)) tape.push(x); }); });
      root.append(
        overlayHead(o.title || "Markets", o.liveEndpoint
          ? "Live prices from Alpaca. Charts from TradingView, which can be delayed."
          : "Quotes and charts from TradingView. Exchange data may be delayed."),
        liveStatusBox(o),
        tape.length ? tv("ticker-tape", {
          symbols: tape.map(function (x) { return { proName: x.symbol, title: x.display || x.label }; }),
          showSymbolLogo: true, isTransparent: false, displayMode: "adaptive", colorTheme: "dark", locale: "en"
        }, 46, "Ticker tape") : null);
      bundles.forEach(function (b) {
        var tickers = b.tickers || [];
        if (!tickers.length) return;
        root.append(el("section", { class: "ov-block" },
          el("h2", { class: "ov-h2", text: b.name || "Watchlist" }),
          rowGrid(b.columns || tickers.length, tickers.map(function (x) {
            var name = x.display || x.symbol.split(":").pop();
            return el("div", { class: "tv-card" },
              el("div", { class: "tv-card-head" },
                el("span", { class: "mono tv-card-name", text: name }),
                el("a", { href: tvLink(x.symbol), target: "_blank", rel: "noopener", text: "Open ↗" })),
              x.note ? el("p", { class: "tv-card-note", text: x.note }) : null,
              liveOn ? liveLine(x) : null,
              (liveOn && isPair(x.symbol) && alpacaLegs(x)) ? ratioChart(x, name) : tv("mini-symbol-overview", {
                symbol: x.symbol, width: "100%", height: "100%", locale: "en", dateRange: o.chartRange || "1M",
                colorTheme: "dark", isTransparent: false, autosize: true, largeChartUrl: "",
                trendLineColor: GOLD, underLineColor: "rgba(196, 150, 70, 0.18)", underLineBottomColor: "rgba(196, 150, 70, 0)"
              }, 210, name));
          }))));
      });
      if (o.liveEndpoint && !PREVIEW) { startLive(o, code); loadRatioCharts(o, code); }
      else if (PREVIEW) { fillSamples(); sampleRatioCharts(); }
    },

    ticktick: function (o, root, code) {
      root.append(overlayHead(o.title || "To-do", o.endpoint ? "Pulled from TickTick." : null));
      var body = el("div", { class: "ov-block" });
      root.append(body);
      if (!o.endpoint) {
        body.append(
          el("div", { class: "setup" },
            el("h2", { class: "ov-h2", text: "TickTick isn't connected yet" }),
            el("p", { text: "Your tasks need a private link or token, and anything in this site's files is public. So the tasks come through a small free relay that keeps the link secret and only answers when it gets the right code." }),
            el("p", { class: "muted small", text: "Set-up steps are in the README under “TickTick”. Then paste the relay's address into endpoint in config.js." })),
          el("div", { class: "sample-note" }, el("span", { class: "badge", text: "Sample" }), "These tasks are examples, not yours."),
          taskList(sampleTasks(), true));
        return;
      }
      body.append(el("p", { class: "muted", text: "Loading tasks…" }));
      fetch(o.endpoint, { headers: { "X-Site-Code": code || "" } })
        .then(function (res) {
          if (res.status === 401) throw new Error("The task feed didn't accept this code. Make sure SITE_CODE on the relay matches.");
          if (!res.ok) throw new Error("The task feed answered with an error (" + res.status + ").");
          return res.json();
        })
        .then(function (data) {
          body.replaceChildren(taskList(data.tasks || [], false),
            data.updated ? el("p", { class: "muted small", text: "Fetched " + new Date(data.updated).toLocaleString() }) : null);
        })
        .catch(function (err) { body.replaceChildren(el("p", { class: "error", text: err.message || "Couldn't load tasks." })); });
    },

    links: function (o, root) {
      root.append(overlayHead(o.title || "Links"),
        el("ul", { class: "link-list" }, (o.links || []).map(function (l) {
          return el("li", {}, el("a", { href: l.url, target: "_blank", rel: "noopener" }, l.label, " ↗"));
        })));
    }
  };

  /* ---------- tasks ---------- */
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function sampleTasks() {
    return [
      { title: "Upload resume PDF to /assets", due: addDays(-1), list: "Website" },
      { title: "Add LinkedIn link in config.js", due: addDays(0), list: "Website" },
      { title: "Point the domain at GitHub Pages", due: addDays(0), list: "Website" },
      { title: "Write project summaries", due: addDays(3), list: "Website" },
      { title: "Pick new overlay codes", due: addDays(12), list: "Website" },
      { title: "Ideas for a third overlay", due: "", list: "Inbox" }
    ];
  }
  function dueKey(due) {
    if (!due) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(due)) return due;
    var d = new Date(due);
    return isNaN(d) ? "" : ymd(d);
  }
  function taskList(tasks, sample) {
    var today = ymd(new Date()), week = addDays(7);
    var groups = [
      { name: "Overdue", tone: "late", items: [] },
      { name: "Today", tone: "today", items: [] },
      { name: "Next 7 days", tone: "", items: [] },
      { name: "Later", tone: "", items: [] },
      { name: "No date", tone: "", items: [] }
    ];
    tasks.forEach(function (x) {
      var k = dueKey(x.due);
      var g = !k ? 4 : k < today ? 0 : k === today ? 1 : k <= week ? 2 : 3;
      groups[g].items.push(Object.assign({ key: k }, x));
    });
    groups.forEach(function (g) { g.items.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; }); });
    var shown = groups.filter(function (g) { return g.items.length; });
    if (!shown.length) return el("p", { class: "muted", text: "Nothing on the list. Nice." });
    return el("div", { class: "tasks" + (sample ? " is-sample" : "") }, shown.map(function (g) {
      return el("section", { class: "task-group " + g.tone },
        el("h3", {}, g.name, el("span", { class: "count", text: String(g.items.length) })),
        el("ul", {}, g.items.map(function (x) {
          return el("li", { class: "task" },
            el("span", { class: "box", "aria-hidden": "true" }),
            el("span", { class: "task-title", text: x.title }),
            x.list ? el("span", { class: "task-list", text: x.list }) : null,
            x.key ? el("span", { class: "task-due mono", text: fmtDue(x.key, x.due) }) : null);
        })));
    }));
  }
  function fmtDue(key, raw) {
    var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
    var s = d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    if (raw && raw.length > 10) { var dt = new Date(raw); if (!isNaN(dt)) s += " · " + dt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); }
    return s;
  }

  /* ---------- boot ---------- */
  function boot() {
    renderPortfolio();
    setupCodeBox();
    document.body.dataset.mode = "portfolio";
    restoreSession();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
