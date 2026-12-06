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
  document.querySelector(".brand").insertAdjacentHTML("beforeend", '<small class="role empty"></small>');
  $("#year").textContent = new Date().getFullYear();

  // ---------- герой: главы, барабан проектов, ролик-хронограф ----------
  function titleHtml(t) { var w = t.split(" "); var last = w.pop(); return (w.length ? esc(w.join(" ")) + " " : "") + "<em>" + esc(last) + "</em>"; }
  var CH = [null];  // CH[1..4] = { cat, list }
  CATS.forEach(function (c) {
    var list = P.filter(function (p) { return p.category === c; }).sort(function (x, y) { return (y.shots ? 1 : 0) - (x.shots ? 1 : 0) || (y.featured ? 1 : 0) - (x.featured ? 1 : 0) || y.end.localeCompare(x.end); });
    var oth = (window.OTHERS || {})[c]; if (oth) list.push({ title: "Другие проекты", summary: oth.text, details: oth.text, tags: [], isOther: true, items: oth.items || [] });
    CH.push({ cat: c, list: list });
  });
  var NCH = CH.length;
  CH.forEach(function (ch, n) { if (!n) return; var L = ch.list.length; ch.L = L; ch.N = L > 1 ? L * Math.ceil(6 / L) : 1; ch.step = L > 1 ? 360 / ch.N : 0; });
  var ROLES = ["", "BI Analyst", "Automation Engineer", "Product Builder", "AI Engineer"];
  var slidesEl = $("#slides"), html = "";
  html += '<section class="slide intro"><div class="bg" style="background-image:url(assets/shots/bg-bi.webp)"></div><div class="shade"></div><div class="txt wide">' +
    '<div class="story"><p>Начал с BI-аналитики: строил аналитику с нуля и оптимизировал существующую. Работал в частном, государственном и аграрном секторах.</p><p>Перешёл к автоматизации: от Make.com к self-hosted n8n, скриптам и полноценным приложениям.</p><p>Сегодня строю продукты от идеи до деплоя: проектирую, разрабатываю, запускаю.</p><p>Развиваюсь в AI-инженерии: корпоративная база знаний и собственный ассистент.</p><p>Беру проекты на код-ревью и проверку на соответствие требованиям безопасности.</p></div>' +
    '<div class="four"><div><b>BI Analyst</b><span>Power BI, Looker Studio, Apache Superset</span></div><div><b>Automation Engineer</b><span>Make.com, n8n, скрипты и приложения</span></div><div><b>Product Builder</b><span>От идеи до деплоя</span></div><div><b>AI Engineer</b><span>База знаний и собственный ассистент</span></div></div></div></section>';
  function faceHtml(p, k, c) {
    var s = p.shots && p.shots[0], at = ' data-k="' + k + '" style="--i:' + k + '"', w = '<div class="fwrap"><div class="glow"></div>', e = "</div></div>";
    if (p.isOther) return '<div class="face"' + at + '>' + w + '<div class="frame"><div class="bar"><b></b><b></b><b></b></div><div class="others"><b>И другие проекты</b><ul>' + p.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div>" + e;
    if (s && s.bare) return '<div class="face"' + at + '>' + w + '<div class="frame bare"><img src="' + esc(s.src) + '" alt="' + esc(s.cap) + '"></div>' + e;
    return '<div class="face"' + at + '>' + w + '<div class="frame"><div class="bar"><b></b><b></b><b></b></div>' + (s ? '<img src="' + esc(s.src) + '" alt="' + esc(s.cap) + '">' : '<div class="ph"><span>0' + c + "</span><em>Место под скриншот</em></div>") + "</div>" + e;
  }
  for (var c = 1; c < NCH; c++) {
    var ch = CH[c], p0 = ch.list[0], faces = "";
    for (var k = 0; k < ch.N; k++) faces += faceHtml(ch.list[k % ch.L], k, c);
    html += '<section class="slide chap" data-c="' + c + '"><div class="bg" style="background-image:url(' + esc((p0.shots && p0.shots[0].src) || "assets/shots/bg-bi.webp") + ')"></div><div class="shade"></div>' +
      '<div class="txt"><span class="eyebrow">0' + c + " · " + esc(ch.cat) + '</span><div class="swap"><h2 class="pt"></h2><p class="lead pd"></p></div>' +
      (ch.L > 1 ? '<div class="subnav">' + ch.list.map(function (p, n) { return '<button data-pj="' + n + '">' + esc(p.title) + "</button>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="drumwrap"><div class="drum">' + faces + "</div></div></section>";
  }
  slidesEl.innerHTML = html;
  var sl = slidesEl.querySelectorAll(".slide");
  slidesEl.querySelectorAll(".face img").forEach(function (im) { function chk() { if (im.naturalHeight / im.naturalWidth > 1.2) im.closest(".face").classList.add("phone"); } im.complete ? chk() : im.addEventListener("load", chk); });

  function glowColor(im) {
    try {
      var cv2 = document.createElement("canvas"), n = 28; cv2.width = cv2.height = n; var x = cv2.getContext("2d"); x.drawImage(im, 0, 0, n, n);
      var d = x.getImageData(0, 0, n, n).data, R = 0, G = 0, B = 0, W = 0;
      for (var i = 0; i < d.length; i += 4) { var r = d[i], g2 = d[i + 1], b = d[i + 2], al = d[i + 3] / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), sat = mx ? (mx - mn) / mx : 0, lum = (r + g2 + b) / 765, w = al * (.15 + sat * 2) * (lum > .08 && lum < .95 ? 1 : .2); R += r * w; G += g2 * w; B += b * w; W += w; }
      if (!W) return null; R /= W; G /= W; B /= W;
      // оттенок из картинки; насыщенность и яркость поднимаем до неона (HSL)
      var mx = Math.max(R, G, B) / 255, mn = Math.min(R, G, B) / 255, dl = mx - mn, h = 30, s0 = mx ? dl / mx : 0;
      if (dl > .04) { var rr = R / 255, gg = G / 255, bb = B / 255; h = mx === rr ? 60 * (((gg - bb) / dl) % 6) : mx === gg ? 60 * ((bb - rr) / dl + 2) : 60 * ((rr - gg) / dl + 4); if (h < 0) h += 360; }
      return "hsl(" + Math.round(h) + "," + Math.round(Math.max(70, Math.min(100, s0 * 160 + 40))) + "%,58%)";
    } catch (err) { return null; }
  }
  slidesEl.querySelectorAll(".face").forEach(function (f) {
    var im = f.querySelector("img"), wrap = f.querySelector(".fwrap"); if (!im) return;
    function paint() { var col = glowColor(im); if (col) wrap.style.setProperty("--glow", col); }
    im.complete && im.naturalWidth ? paint() : im.addEventListener("load", paint);
  });
  function sizeDrum() {
    var w = slidesEl.querySelector(".drumwrap"); if (!w) return; var h = w.clientHeight || 480;
    document.documentElement.style.setProperty("--H", h + "px");
    slidesEl.querySelectorAll(".chap").forEach(function (sec) {
      var ch = CH[+sec.dataset.c], d = sec.querySelector(".drum");
      d.style.setProperty("--R", (ch.N > 1 ? h / 2 / Math.tan(ch.step / 2 * Math.PI / 180) : 0) + "px"); d.style.setProperty("--stepn", ch.step + "deg");
    });
  }
  sizeDrum(); addEventListener("resize", sizeDrum);
  var hero = $("#top"), curC = 0, shownC = 0, last = 0, idx = {};
  for (var q = 1; q < NCH; q++) idx[q] = 0;
  var mod = function (a, n) { return ((a % n) + n) % n; };

  // показать проект c главы c по накопленному индексу барабана (idx не обнуляется: вращение непрерывное и по кругу)
  function showProj(c, instant) {
    var ch = CH[c], sec = sl[c], i = idx[c], j = mod(i, ch.L), p = ch.list[j], sw = sec.querySelector(".swap"), drum = sec.querySelector(".drum");
    sw.classList.add("out");
    setTimeout(function () { var pt = sw.querySelector(".pt"); pt.innerHTML = titleHtml(p.title); pt.classList.toggle("long", Math.max.apply(null, p.title.split(" ").map(function (w) { return w.length; })) > 8); sw.querySelector(".pd").textContent = p.summary; sw.classList.remove("out"); }, sw.dataset.ready && !instant ? 260 : 0);
    sw.dataset.ready = 1;
    sec.querySelectorAll(".subnav button").forEach(function (b, n) { b.classList.toggle("on", n === j); });
    sec.querySelectorAll(".face").forEach(function (f) { var on = mod(+f.dataset.k - i, ch.N) === 0; f.style.opacity = on ? 1 : 0; f.style.pointerEvents = on ? "" : "none"; });
    if (instant) { drum.style.transition = "none"; drum.style.setProperty("--rot", i * ch.step + "deg"); void drum.offsetWidth; drum.style.transition = ""; }
    else drum.style.setProperty("--rot", i * ch.step + "deg");
  }
  function goP(c, delta) { if (CH[c].L < 2) return; idx[c] += delta; last = Date.now(); showProj(c); }
  function goC(c, dir) {
    if (c === curC) return; var fwd = dir > 0, from = sl[shownC], to = sl[c];
    from.classList.remove("on"); from.style.setProperty("--in", fwd ? "-32%" : "32%");      // уходит в сторону движения линейки
    to.classList.remove("on"); to.style.setProperty("--in", fwd ? "32%" : "-32%"); void to.offsetWidth; to.classList.add("on");   // приходит с противоположной стороны
    if (c) { idx[c] = 0; showProj(c, true); }
    shownC = curC = c; last = Date.now(); setRole(dir); setTarget(c);
  }
  function setRole(dir) {
    document.body.classList.toggle("on-intro", curC === 0);
    var host = document.querySelector(".brand .role"), text = ROLES[curC], old = host.querySelector(".rl.on"), d = dir > 0 ? 1 : -1;
    if (old && old.textContent === text) return; if (!old && !text) return;
    if (old) { old.classList.remove("on"); old.classList.add("outr"); old.style.setProperty("--d", d); setTimeout(function () { old.remove(); if (!host.querySelector(".rl.on")) host.classList.add("empty"); }, 650); }
    if (text) {
      var nw = document.createElement("span"); nw.className = "rl in"; nw.textContent = text; nw.style.setProperty("--d", d);
      host.classList.remove("empty"); host.appendChild(nw); void nw.offsetWidth; nw.classList.remove("in"); nw.classList.add("on");
    }
  }
  sl[0].classList.add("on"); document.body.classList.add("on-intro");
  hero.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pj]"); if (!b) return;
    var c = +b.closest(".slide").dataset.c, L = CH[c].L, d = mod(+b.dataset.pj - mod(idx[c], L), L); if (d > L / 2) d -= L; if (d) goP(c, d);
  });
  hero.addEventListener("pointerleave", function () { hero.style.setProperty("--px", 0); hero.style.setProperty("--py", 0); });
  hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3)); hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
  var wg = { ax: 0, ay: 0, t: 0, fired: false, prev: 0 };
  function wheelDir(e) {
    var n = Date.now(), mag = Math.max(Math.abs(e.deltaX), Math.abs(e.deltaY));
    if (n - wg.t > 140) { wg.ax = 0; wg.ay = 0; wg.fired = false; }
    if (wg.fired && n - last > 700 && mag >= 25 && mag > wg.prev * 1.35) { wg.ax = 0; wg.ay = 0; wg.fired = false; }
    wg.t = n; wg.prev = mag;
    if (wg.fired) return null;
    wg.ax += e.deltaX; wg.ay += e.deltaY;
    if (Math.max(Math.abs(wg.ax), Math.abs(wg.ay)) < 40 || n - last < 450) return null;
    wg.fired = true;
    return Math.abs(wg.ax) > Math.abs(wg.ay) ? { axis: "x", dir: wg.ax > 0 ? 1 : -1 } : { axis: "y", dir: wg.ay > 0 ? 1 : -1 };
  }
  function chapStep(d) { goC(mod(curC + d, NCH), d); }
  function drumStep(d) { if (!curC) { chapStep(d > 0 ? 1 : -1); return; } goP(curC, d); }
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

  // ---------- хронограф (canvas): без границ, по кругу ----------
  var cv = $("#roll"), g = cv.getContext("2d"), dial = $("#dial"), W = 0, H = 0, DPR = 1;
  var pos = 0, target = 0, dragging = false;
  function setTarget(c) { target = c + NCH * Math.round((pos - c) / NCH); kick(); }
  function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = dial.clientWidth; H = dial.clientHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); draw(); }
  var SUB = 20, raf = 0, STEPPX = innerWidth < 700 ? 270 : 340, LBL = innerWidth < 700 ? 12 : 15;
  function draw() {
    var cx = W / 2;
    var gb = g.createLinearGradient(0, 0, 0, H); gb.addColorStop(0, "rgba(21,12,7,.55)"); gb.addColorStop(1, "rgba(21,12,7,.94)");
    g.clearRect(0, 0, W, H); g.fillStyle = gb; g.fillRect(0, 0, W, H);
    var lo = Math.floor(pos - cx / STEPPX) - 1, hi = Math.ceil(pos + cx / STEPPX) + 1;
    function vg(y0, y1, a1, a0) { var q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, "rgba(255,244,230," + a1 + ")"); q.addColorStop(1, "rgba(255,244,230," + a0 + ")"); return q; }
    var gMaj = vg(22, 60, .95, .35), gMid = vg(32, 56, .8, .3), gFive = vg(32, 50, .6, .22), gMin = vg(32, 44, .42, .14);
    for (var c = lo; c <= hi; c++) for (var m = 0; m < SUB; m++) {
      var u = c + m / SUB, x = cx + (u - pos) * STEPPX;
      if (x < -4 || x > W + 4) continue;
      var mid = m === SUB / 2, five = m % 5 === 0;
      if (m === 0) {
        var real = mod(c, NCH), act = Math.abs(c - pos) < .5, red = "#ff4a3d";
        if (act) { g.fillStyle = red; g.fillRect(x - .8, 22, 1.6, 38); }
        else { g.fillStyle = "rgba(0,0,0,.75)"; g.fillRect(x - 1.4, 22, 1.2, 38); g.fillStyle = gMaj; g.fillRect(x - .2, 22, 1.2, 38); }
        if (real) {
          g.textAlign = "center"; g.font = "700 " + LBL + "px 'Segoe UI',sans-serif";
          g.fillStyle = act ? red : "rgba(255,255,255,.82)"; g.fillText("0" + real + "  " + CATS[real - 1].toUpperCase(), x, H - (LBL === 15 ? 26 : 16));
        }
      } else {
        var tall = mid ? 24 : five ? 18 : 12;
        g.fillStyle = "rgba(0,0,0,.7)"; g.fillRect(x - 1, 32, 1, tall);                       // тень внутри выемки
        g.fillStyle = mid ? gMid : five ? gFive : gMin; g.fillRect(x, 32, .9, tall);           // блик на нижней грани
      }
    }
    var ge = g.createLinearGradient(0, 0, W, 0); ge.addColorStop(0, "rgba(21,12,7,1)"); ge.addColorStop(.06, "rgba(21,12,7,0)"); ge.addColorStop(.94, "rgba(21,12,7,0)"); ge.addColorStop(1, "rgba(21,12,7,1)");
    g.fillStyle = ge; g.fillRect(0, 0, W, H);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0;
    if (!dragging) { var d = target - pos; if (Math.abs(d) < .0008) { pos = target = mod(target, NCH); } else { pos += d * .12; } }
    draw(); if (dragging || pos !== target) raf = requestAnimationFrame(tick);
  }
  addEventListener("resize", resize); resize();
  var dx0 = null, p0 = 0, moved = false, lastR = 0;
  dial.addEventListener("pointerdown", function (e) { dx0 = e.clientX; p0 = pos; lastR = Math.round(pos); moved = false; dragging = true; dial.setPointerCapture(e.pointerId); kick(); });
  dial.addEventListener("pointermove", function (e) {
    if (dx0 === null) return; var dx = e.clientX - dx0; if (Math.abs(dx) > 4) moved = true; if (!moved) return;
    pos = p0 - dx / STEPPX; var r = Math.round(pos);
    if (r !== lastR) { var dir = r > lastR ? 1 : -1; lastR = r; goC(mod(r, NCH), dir); }
  });
  function endDrag(e) {
    if (dx0 === null) return; dragging = false; var was = moved; dx0 = null;
    if (!was) { var r0 = Math.round(pos), nn = Math.round(pos + (e.clientX - W / 2) / STEPPX); if (nn !== r0) goC(mod(nn, NCH), nn > r0 ? 1 : -1); }
    setTarget(curC);
  }
  dial.addEventListener("pointerup", endDrag); dial.addEventListener("pointercancel", endDrag);

  // ---------- автопроигрыш: интро, затем проекты по порядку до конца ----------
  var steps = [{ c: 0, j: 0 }];
  for (var cc = 1; cc < NCH; cc++) for (var jj = 0; jj < CH[cc].L; jj++) steps.push({ c: cc, j: jj });
  function dwell(s) { var n = s.c ? CH[s.c].list[s.j].summary.length : sl[0].querySelector(".story").textContent.length; return Math.max(6000, 3000 + n * 40); }
  var play = { on: false, paused: false, si: 0, el: 0, dur: 0, t0: 0, iv: 0, wl: null }, btnP = $("#pl-toggle"), tl = $("#timer");
  function here() { var c = curC, j = c ? mod(idx[c], CH[c].L) : 0; for (var i = 0; i < steps.length; i++) if (steps[i].c === c && steps[i].j === j) return i; return 0; }
  function begin(si) { play.si = si; play.el = 0; play.dur = dwell(steps[si]); tl.style.width = "0%"; }
  function showStep(si) {
    var s = steps[si];
    if (s.c !== curC) goC(s.c, s.c > curC ? 1 : -1);
    else if (s.c) { var d = s.j - mod(idx[s.c], CH[s.c].L); if (d) goP(s.c, d); }
    begin(si);
  }
  function wake(on) {
    try { if (on && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { play.wl = l; }).catch(function () {}); else if (play.wl) { play.wl.release(); play.wl = null; } } catch (e) {}
  }
  function ui() { btnP.classList.toggle("on", play.on); btnP.setAttribute("aria-label", play.on ? "Пауза" : "Воспроизвести"); document.body.classList.toggle("pl-active", play.on || play.paused); }
  function tickPlay() {
    var n = performance.now(), dt = Math.min(250, n - play.t0); play.t0 = n;
    var h = here(); if (h !== play.si) begin(h);                      // ручная навигация: отсчёт заново с нового места
    play.el += dt; tl.style.width = Math.min(100, play.el / play.dur * 100) + "%";
    if (play.el >= play.dur) { if (play.si >= steps.length - 1) endPlay(); else showStep(play.si + 1); }
  }
  function startPlay() {
    if (play.on) return;
    if (!play.paused) { var h = here(); if (h === steps.length - 1) showStep(0); else begin(h); }
    play.on = true; play.paused = false; play.t0 = performance.now(); play.iv = setInterval(tickPlay, 100); wake(true); ui();
  }
  function pausePlay() { clearInterval(play.iv); play.on = false; play.paused = true; wake(false); ui(); }
  function endPlay() { clearInterval(play.iv); play.on = false; play.paused = false; tl.style.width = "0%"; wake(false); ui(); }
  function stopPlay(rewind) { var was = play.on || play.paused; endPlay(); if (rewind && was && curC) goC(0, -1); }
  btnP.addEventListener("click", function () { play.on ? pausePlay() : startPlay(); });
  $("#pl-stop").addEventListener("click", function () { stopPlay(true); });
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space" || document.body.classList.contains("mode-all") || document.querySelector("dialog[open]") || /INPUT|TEXTAREA|BUTTON|A/.test(document.activeElement.tagName)) return;
    e.preventDefault(); play.on ? pausePlay() : startPlay();
  });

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
  var hm = location.hash.match(/^#c([0-9])p([0-9]+)$/); if (hm) { var tc = +hm[1], tj = +hm[2]; if (tc) { goC(tc, 1); idx[tc] = tj; showProj(tc, true); } pos = target; draw(); }
  var om = location.hash.match(/^#open-(.+)$/); if (om) { var pp = P.filter(function (x) { return x.id === om[1]; })[0]; if (pp) openModal(pp); }
  function setMode() {
    var all = /^#all/.test(location.hash);
    if (all) stopPlay(false); document.body.classList.toggle("mode-all", all); document.body.classList.toggle("mode-hero", !all);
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
