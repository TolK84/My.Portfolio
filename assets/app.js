(function () {
  "use strict";
  var P = window.PROJECTS || [], CATS = window.CATEGORIES || [];
  var $ = function (s) { return document.querySelector(s); };
  var MON = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(ym) { var a = ym.split("-"); return MON[+a[1] - 1] + " " + a[0]; }
  function span(p) {
    if (p.start === p.end) return fmt(p.start);
    var s = p.start.split("-"), e = p.end.split("-");
    return s[0] === e[0] ? MON[+s[1] - 1] + " — " + MON[+e[1] - 1] + " " + e[0] : fmt(p.start) + " — " + fmt(p.end);
  }

  var owner = window.OWNER || "";
  document.querySelectorAll("[data-owner]").forEach(function (el) { el.textContent = owner || "Product Builder"; });
  document.title = owner ? owner + " — Product Builder" : "Портфолио";
  document.querySelector(".brand").insertAdjacentHTML("beforeend", '<small class="role"></small>');
  $("#year").textContent = new Date().getFullYear();

  // ---------- герой: главы, барабан проектов, ролик-хронограф ----------
  function titleHtml(t) { var w = t.split(" "); var last = w.pop(); return (w.length ? esc(w.join(" ")) + " " : "") + "<em>" + esc(last) + "</em>"; }
  var CH = [null];  // CH[1..4] = { cat, list }
  CATS.forEach(function (c) {
    var list = P.filter(function (p) { return p.category === c; }).sort(function (x, y) { return (y.shots ? 1 : 0) - (x.shots ? 1 : 0) || (y.featured ? 1 : 0) - (x.featured ? 1 : 0) || y.end.localeCompare(x.end); });
    var oth = (window.OTHERS || {})[c]; if (oth) list.push({ title: "Другие проекты", summary: oth.text, details: oth.text, tags: [], isOther: true, items: oth.items || [] });
    CH.push({ cat: c, list: list });
  });
  var NCH = CH.length, STEPDEG = 60;
  var ROLES = ["", "BI Analyst", "Automation Engineer", "Product Builder", "AI Engineer"];
  var slidesEl = $("#slides"), html = "";
  html += '<section class="slide intro"><div class="bg" style="background-image:url(assets/shots/bg-bi.webp)"></div><div class="shade"></div><div class="txt wide">' +
    '<p class="story">Начал с BI-аналитики: госструктуры, частный и аграрный сектор, аналитика с нуля и её оптимизация. Затем перешёл к автоматизации: от Make.com к self-hosted n8n, скриптам и полноценным приложениям. Сегодня беру продукт целиком: идея, разработка, деплой. Теперь добавил AI-инженерию: корпоративная база знаний и собственный ассистент.</p>' +
    '<div class="four"><div><b>BI Analyst</b><span>Power BI, Looker Studio, Apache Superset</span></div><div><b>Automation Engineer</b><span>Make.com, n8n, скрипты и приложения</span></div><div><b>Product Builder</b><span>От идеи до деплоя</span></div><div><b>AI Engineer</b><span>База знаний и собственный ассистент</span></div></div></div></section>';
  for (var c = 1; c < NCH; c++) {
    var ch = CH[c], p0 = ch.list[0];
    html += '<section class="slide chap" data-c="' + c + '"><div class="bg" style="background-image:url(' + esc((p0.shots && p0.shots[0].src) || "assets/shots/bg-bi.webp") + ')"></div><div class="shade"></div>' +
      '<div class="txt"><span class="eyebrow">0' + c + " · " + esc(ch.cat) + '</span><div class="swap"><h2 class="pt"></h2><p class="lead pd"></p></div>' +
      (ch.list.length > 1 ? '<div class="subnav">' + ch.list.map(function (p, k) { return '<button data-pj="' + k + '">' + esc(p.title) + "</button>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="drumwrap"><div class="drum">' + ch.list.map(function (p, k) {
        var s = p.shots && p.shots[0];
        if (p.isOther) return '<div class="face" style="--i:' + k + '"><div class="frame"><div class="bar"><b></b><b></b><b></b></div><div class="others"><b>И другие проекты</b><ul>' + p.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div></div>";
        if (s && s.bare) return '<div class="face" style="--i:' + k + '"><div class="frame bare"><img src="' + esc(s.src) + '" alt="' + esc(s.cap) + '"></div></div>';
        return '<div class="face" style="--i:' + k + '"><div class="frame"><div class="bar"><b></b><b></b><b></b></div>' + (s ? '<img src="' + esc(s.src) + '" alt="' + esc(s.cap) + '">' : '<div class="ph"><span>0' + c + "</span><em>Место под скриншот</em></div>") + "</div></div>";
      }).join("") + "</div></div></section>";
  }
  slidesEl.innerHTML = html;
  var sl = slidesEl.querySelectorAll(".slide");
  slidesEl.querySelectorAll(".face img").forEach(function (im) { function chk() { if (im.naturalHeight / im.naturalWidth > 1.2) im.closest(".face").classList.add("phone"); } im.complete ? chk() : im.addEventListener("load", chk); });

  function sizeDrum() { var w = slidesEl.querySelector(".drumwrap"); if (!w) return; var h = w.clientHeight || 480; document.documentElement.style.setProperty("--R", (h / 2 / Math.tan(STEPDEG / 2 * Math.PI / 180)) + "px"); document.documentElement.style.setProperty("--H", h + "px"); }
  sizeDrum(); addEventListener("resize", sizeDrum);
  var seq = [{ c: 0, j: 0 }];
  for (var cc = 1; cc < NCH; cc++) for (var jj = 0; jj < CH[cc].list.length; jj++) seq.push({ c: cc, j: jj });
  var cur = 0, last = 0, DUR = 9000, hover = false, tm, timer = $("#timer"), hero = $("#top"), pj = {};
  for (var q = 1; q < NCH; q++) pj[q] = 0;

  function fillText(c, j) {
    var sec = sl[c], p = CH[c].list[j], sw = sec.querySelector(".swap");
    sw.classList.add("out");
    setTimeout(function () { var pt = sw.querySelector(".pt"); pt.innerHTML = titleHtml(p.title); pt.classList.toggle("long", Math.max.apply(null, p.title.split(" ").map(function (w) { return w.length; })) > 9); sw.querySelector(".pd").textContent = p.summary; sw.classList.remove("out"); }, sw.dataset.ready ? 260 : 0);
    sw.dataset.ready = 1;
    sec.querySelectorAll(".subnav button").forEach(function (b, k) { b.classList.toggle("on", k === j); });
    sec.querySelectorAll(".face").forEach(function (f, k) { var d = Math.abs(k - j); f.style.opacity = d === 0 ? 1 : 0; f.style.pointerEvents = d ? "none" : ""; });
    sec.querySelector(".drum").style.setProperty("--rot", j * STEPDEG + "deg");
  }
  for (var z = 1; z < NCH; z++) fillText(z, 0);
  function arm() { timer.classList.remove("run"); }
  var shownC = 0;
  function go(n) {
    if (n === cur || n < 0 || n >= seq.length) return;
    var t = seq[n], fwd = n > cur || (cur === seq.length - 1 && n === 0);
    if (t.c !== shownC) {
      sl[shownC].classList.remove("on"); sl[shownC].classList.toggle("out", fwd);
      sl[t.c].classList.remove("out"); sl[t.c].style.setProperty("--in", fwd ? "14%" : "-14%"); void sl[t.c].offsetWidth; sl[t.c].classList.add("on");
      shownC = t.c;
    }
    if (t.c) { pj[t.c] = t.j; fillText(t.c, t.j); }
    cur = n; last = Date.now(); setRole(); setTarget(t.c); arm();
  }
  function setRole() {
    document.body.classList.toggle("on-intro", seq[cur].c === 0);
    var rl = document.querySelector(".brand .role"), rt = ROLES[seq[cur].c];
    if (rl && rl.textContent !== rt) { rl.style.opacity = 0; setTimeout(function () { rl.textContent = rt; rl.style.opacity = ""; }, 200); }
  }
  var firstOf = []; seq.forEach(function (s, k) { if (firstOf[s.c] === undefined) firstOf[s.c] = k; });
  sl[0].classList.add("on"); document.body.classList.add("on-intro");
  arm();
  hero.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pj]"); if (!b) return;
    var c = +b.closest(".slide").dataset.c; go(firstOf[c] + +b.dataset.pj);
  });
  hero.addEventListener("pointerenter", function () { hover = true; });
  hero.addEventListener("pointerleave", function () { hover = false; hero.style.setProperty("--px", 0); hero.style.setProperty("--py", 0); });
  hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3)); hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
  var wg = { ax: 0, ay: 0, t: 0, fired: false, prev: 0 };
  function wheelDir(e) {
    var n = Date.now(), mag = Math.max(Math.abs(e.deltaX), Math.abs(e.deltaY));
    if (n - wg.t > 140) { wg.ax = 0; wg.ay = 0; wg.fired = false; }
    // новый всплеск посреди инерции: сила события заметно выросла
    if (wg.fired && n - last > 700 && mag >= 25 && mag > wg.prev * 1.35) { wg.ax = 0; wg.ay = 0; wg.fired = false; }
    wg.t = n; wg.prev = mag;
    if (wg.fired) return null;
    wg.ax += e.deltaX; wg.ay += e.deltaY;
    if (Math.max(Math.abs(wg.ax), Math.abs(wg.ay)) < 40 || n - last < 450) return null;
    wg.fired = true;
    return Math.abs(wg.ax) > Math.abs(wg.ay) ? { axis: "x", dir: wg.ax > 0 ? 1 : -1 } : { axis: "y", dir: wg.ay > 0 ? 1 : -1 };
  }
  function drumStep(d) { var c = seq[cur].c; if (!c) { if (d > 0) chapStep(1); return; } var j = Math.max(0, Math.min(CH[c].list.length - 1, pj[c] + d)); if (j !== pj[c]) go(firstOf[c] + j); }
  function chapStep(d) { var c = Math.max(0, Math.min(NCH - 1, seq[cur].c + d)); if (c !== seq[cur].c) go(firstOf[c]); }
  document.addEventListener("wheel", function (e) {
    if (document.body.classList.contains("mode-all") || document.querySelector("dialog[open]")) return;
    e.preventDefault(); var w = wheelDir(e); if (!w) return;
    if (e.target.closest && e.target.closest("#dial")) chapStep(w.dir);
    else if (w.axis === "x") chapStep(w.dir); else drumStep(w.dir);
  }, { passive: false });
  var sx = null, sy = null;
  document.addEventListener("pointerdown", function (e) { if (document.body.classList.contains("mode-all") || e.target.closest("#dial") || e.target.closest("dialog") || e.target.closest("a,button,input")) return; sx = e.clientX; sy = e.clientY; });
  addEventListener("pointerup", function (e) {
    if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) > 60) drumStep(dy < 0 ? 1 : -1); } else if (Math.abs(dx) > 60) chapStep(dx < 0 ? 1 : -1);
  });
  document.addEventListener("keydown", function (e) {
    if (document.body.classList.contains("mode-all") || document.querySelector("dialog[open]") || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === "ArrowDown") drumStep(1); if (e.key === "ArrowUp") drumStep(-1); if (e.key === "ArrowRight") chapStep(1); if (e.key === "ArrowLeft") chapStep(-1);
  });

  // ---------- металлический ролик-хронограф (canvas) ----------
  var cv = $("#roll"), g = cv.getContext("2d"), dial = $("#dial"), W = 0, H = 0, DPR = 1;
  var pos = 0, target = 0, dragging = false;
  function setTarget(c) { target = c; kick(); }
  function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = dial.clientWidth; H = dial.clientHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); draw(); }
  var SUB = 20, raf = 0, STEPPX = innerWidth < 700 ? 190 : 340;
  function draw() {
    var cx = W / 2;
    var gb = g.createLinearGradient(0, 0, 0, H); gb.addColorStop(0, "rgba(21,12,7,.55)"); gb.addColorStop(1, "rgba(21,12,7,.94)");
    g.clearRect(0, 0, W, H); g.fillStyle = gb; g.fillRect(0, 0, W, H);
    var lo = Math.floor(pos - cx / STEPPX) - 1, hi = Math.ceil(pos + cx / STEPPX) + 1;
    for (var c = lo; c <= hi; c++) for (var m = 0; m < SUB; m++) {
      var u = c + m / SUB, x = cx + (u - pos) * STEPPX;
      if (u < -6 / SUB * 0 - 0.3 && false) continue;
      if (x < -4 || x > W + 4) continue;
      var major = m === 0 && c >= 0 && c < NCH, mid = m === SUB / 2, five = m % 5 === 0;
      if (major) {
        var act = Math.abs(c - pos) < .5, red = "#ff4a3d";
        g.fillStyle = act ? red : "rgba(255,255,255,.85)"; g.fillRect(x - 1, 22, 2, 38);
        if (c) {
          g.textAlign = "center"; g.font = "700 15px 'Segoe UI',sans-serif";
          g.fillStyle = act ? red : "rgba(255,255,255,.82)"; g.fillText("0" + c + "  " + CATS[c - 1].toUpperCase(), x, H - 26);
        }
      } else {
        var tall = mid ? 24 : five ? 18 : 12;
        g.fillStyle = "rgba(255,255,255," + (mid ? .75 : five ? .55 : .35) + ")"; g.fillRect(x - .5, 32, 1, tall);
      }
    }
    // плавное затухание по краям
    var ge = g.createLinearGradient(0, 0, W, 0); ge.addColorStop(0, "rgba(21,12,7,1)"); ge.addColorStop(.06, "rgba(21,12,7,0)"); ge.addColorStop(.94, "rgba(21,12,7,0)"); ge.addColorStop(1, "rgba(21,12,7,1)");
    g.fillStyle = ge; g.fillRect(0, 0, W, H);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0; if (!dragging) { var d = target - pos; if (Math.abs(d) < .0008) pos = target; else { pos += d * .12; } }
    draw(); if (dragging || pos !== target) raf = requestAnimationFrame(tick);
  }
  addEventListener("resize", resize); resize();
  var dx0 = null, p0 = 0, moved = false, PX = function () { return STEPPX; };
  dial.addEventListener("pointerdown", function (e) { dx0 = e.clientX; p0 = pos; moved = false; dragging = true; dial.setPointerCapture(e.pointerId); kick(); });
  dial.addEventListener("pointermove", function (e) {
    if (dx0 === null) return; var dx = e.clientX - dx0; if (Math.abs(dx) > 4) moved = true; if (!moved) return;
    pos = Math.max(0, Math.min(NCH - 1, p0 - dx / PX())); var n = Math.round(pos); if (n !== seq[cur].c) go(firstOf[n]);
  });
  function endDrag(e) { if (dx0 === null) return; dragging = false; var was = moved; dx0 = null; if (!was) { var nn = Math.max(0, Math.min(NCH - 1, Math.round(pos + (e.clientX - W / 2) / STEPPX))); go(firstOf[nn]); } target = seq[cur].c; kick(); }
  dial.addEventListener("pointerup", endDrag); dial.addEventListener("pointercancel", endDrag);

  // ---------- каталог ----------
  var state = { cat: "Все", q: "", tag: "" }, shown = [];
  function render() {
    $("#filters").innerHTML = ["Все"].concat(CATS).map(function (c) { return '<button class="chip' + (state.cat === c ? " on" : "") + '" data-c="' + c + '">' + c + "</button>"; }).join("") + (state.tag ? '<button class="chip on" data-c="__tag">' + esc(state.tag) + " ×</button>" : "");
    shown = P.filter(function (p) {
      if (state.cat !== "Все" && p.category !== state.cat) return false;
      if (state.tag && p.tags.indexOf(state.tag) < 0) return false;
      return !state.q || (p.title + " " + p.summary + " " + p.tags.join(" ")).toLowerCase().indexOf(state.q) >= 0;
    }).sort(function (a, b) { return (b.shots ? 1 : 0) - (a.shots ? 1 : 0) || b.end.localeCompare(a.end); });
    $("#list").innerHTML = shown.map(function (p, i) {
      return '<button class="card" data-i="' + i + '">' + (p.shots ? '<img class="thumb" loading="lazy" alt="" src="' + esc(p.shots[0].src) + '">' : "") +
        '<div class="meta"><span>' + span(p) + '</span><span class="badge">' + esc(p.kind) + "</span></div><h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + "</p>" +
        '<div class="tags">' + p.tags.slice(0, 4).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></button>";
    }).join("");
    $("#empty").hidden = shown.length > 0;
  }
  $("#filters").onclick = function (e) { var b = e.target.closest(".chip"); if (!b) return; if (b.dataset.c === "__tag") state.tag = ""; else state.cat = b.dataset.c; render(); };
  $("#search").oninput = function (e) { state.q = e.target.value.trim().toLowerCase(); render(); };
  $("#list").onclick = function (e) { var c = e.target.closest(".card"); if (c) openModal(shown[+c.dataset.i]); };

  // ---------- окно проекта ----------
  var modal = $("#modal");
  function openModal(p) {
    var sh = p.shots && p.shots.length ? '<figure class="shot">' + p.shots.map(function (s, i) { return '<img src="' + esc(s.src) + '" alt="' + esc(s.cap) + '"' + (i ? " hidden" : "") + ">"; }).join("") + "<figcaption>" + esc(p.shots[0].cap) + "</figcaption>" +
      (p.shots.length > 1 ? '<div class="dots">' + p.shots.map(function (s, i) { return '<button data-s="' + i + '" class="' + (i ? "" : "on") + '" aria-label="Скрин ' + (i + 1) + '"></button>'; }).join("") + "</div>" : "") + "</figure>" : "";
    $("#modal-body").innerHTML = '<div class="meta"><span>' + span(p) + '</span><span class="badge">' + esc(p.category) + "</span></div><h3>" + esc(p.title) + "</h3>" + sh + "<p>" + esc(p.details) + "</p>" +
      '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      (p.link ? '<p><a class="btn main" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + (/github\.com/.test(p.link) ? "Репозиторий" : "Открыть живую версию") + " ↗</a></p>" : "");
    modal._p = p; modal.showModal();
  }
  $("#close").onclick = function () { modal.close(); };
  modal.addEventListener("click", function (e) {
    if (e.target === modal) return modal.close();
    var fig = e.target.closest(".shot"); if (!fig) return;
    var imgs = fig.querySelectorAll("img"); if (imgs.length < 2) return;
    var d = e.target.closest(".dots button"), now = 0; imgs.forEach(function (im, i) { if (!im.hidden) now = i; });
    var n = d ? +d.dataset.s : (now + 1) % imgs.length;
    imgs.forEach(function (im, i) { im.hidden = i !== n; }); fig.querySelectorAll(".dots button").forEach(function (b, i) { b.classList.toggle("on", i === n); });
    fig.querySelector("figcaption").textContent = modal._p.shots[n].cap;
  });

  // ---------- технологии, контакты ----------
  var cnt = {}; P.forEach(function (p) { p.tags.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
  $("#cloud").innerHTML = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || a.localeCompare(b); }).map(function (t) { return '<button data-t="' + esc(t) + '" style="font-size:' + (1 + cnt[t] * .35) + 'rem">' + esc(t) + "</button>"; }).join("");
  $("#cloud").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; state.tag = b.dataset.t; state.cat = "Все"; render(); $("#projects").scrollIntoView(); };
  var ct = window.CONTACTS || [];
  if (ct.length) $("#contacts").innerHTML = ct.map(function (c) { return '<a class="btn main" href="' + esc(c.href) + '" target="_blank" rel="noopener">' + esc(c.label) + " ↗</a>"; }).join("");
  else { $("#contact").hidden = true; }
  var hm = location.hash.match(/^#c([0-9])p([0-9]+)$/); if (hm) { var tc = +hm[1], tj = +hm[2]; go(tc ? firstOf[tc] + tj : 0); pos = target; draw(); }
  var om = location.hash.match(/^#open-(.+)$/); if (om) { var pp = P.filter(function (x) { return x.id === om[1]; })[0]; if (pp) openModal(pp); }
  function setMode() {
    var all = /^#all/.test(location.hash);
    document.body.classList.toggle("mode-all", all); document.body.classList.toggle("mode-hero", !all);
    document.querySelectorAll(".top nav a").forEach(function (x) { x.classList.toggle("act", (x.dataset.mode === "all") === all); });
    if (all) scrollTo(0, 0); else { resize(); sizeDrum(); }
  }
  addEventListener("hashchange", setMode); setMode();
  $("#areas-list").innerHTML = CH.slice(1).map(function (ch, i) {
    var oth = (window.OTHERS || {})[ch.cat], real = ch.list.filter(function (p) { return !p.isOther; });
    return '<article class="area"><h3><i>0' + (i + 1) + "</i>" + esc(ch.cat) + '</h3><div class="area-body"><div class="chips">' + real.map(function (p) { return '<button class="chip" data-id="' + esc(p.id) + '">' + esc(p.title) + "</button>"; }).join("") + "</div>" +
      (oth ? '<p class="oth">' + esc(oth.text) + "</p><ul>" + oth.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") + "</div></article>";
  }).join("");
  $("#areas-list").onclick = function (e) { var b = e.target.closest("[data-id]"); if (b) openModal(P.filter(function (p) { return p.id === b.dataset.id; })[0]); };
  render();
})();
