/* 불주먹 연말결산: 앱 위에 뜨는 전체 화면. 앱이 다시 그려져도 여기는 그대로 있다 */
import { h, dayText, wait, num } from "./util.js";
import { buildPages, runCounts, SECS } from "./pages.js";
import { unseal, normPass } from "./crypt.js";
import { openAdmin } from "./admin.js";
import { paint, who, cutout } from "./theme.js";
const LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} } };
const INTRO = ["조직원 신원 확인 중", "카카오톡 대화 기록 불러오는 중", "흑역사 수집 중", "헛소리 분석 중", "위험인물 분류 중", "기밀 해제 완료"];

function mount(o) {
  const layer = h("div", { class: "wr", role: "dialog", "aria-modal": "true", "aria-label": "불주먹 연말결산" }), stage = h("div", { class: "wr-stage" }); layer.appendChild(stage); document.body.appendChild(layer);
  if (!document.getElementById("wr-font")) document.head.appendChild(h("link", { id: "wr-font", rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@900&family=Noto+Serif+KR:wght@700&display=swap" }));
  const prevOver = document.body.style.overflow; document.body.style.overflow = "hidden";
  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false }; let calm = LS.get("bfw-calm"); calm = calm == null ? mq.matches : calm === "1"; layer.classList.toggle("calm", calm); paint(layer, "gate");
  const T = o.snd, on = function (f) { return function () { if (T.on()) try { f(); } catch (e) {} }; };
  const snd = {
    pop: on(function () { T.tone(520, .07, { gain: .06, to: 820 }); }), tick: on(function () { T.tone(1300, .03, { type: "square", gain: .025 }); }), stamp: on(function () { T.hiss(.12, { f: 300, gain: .35, filter: "lowpass" }); T.tone(110, .22, { type: "triangle", gain: .25, to: 55 }); }),
    drum: on(function () { for (let i = 0; i < 26; i++) T.hiss(.07, { f: 220 + (i % 2) * 40, q: 1.2, gain: .06 + i * .008, at: i * .055 }); }), fanfare: on(function () { [523, 659, 784, 1047].forEach(function (f, i) { T.tone(f, i === 3 ? .7 : .16, { type: "triangle", gain: .13, at: i * .13 }); T.tone(f / 2, i === 3 ? .7 : .16, { type: "sawtooth", gain: .03, at: i * .13 }); }); T.hiss(.9, { f: 6000, filter: "highpass", gain: .06, at: .39 }); }),
    ok: on(function () { T.tone(784, .12, { type: "triangle", gain: .12 }); T.tone(1175, .3, { type: "triangle", gain: .12, at: .11 }); }), no: on(function () { T.tone(196, .32, { type: "sawtooth", gain: .06, to: 130 }); })
  };
  let X = null, pages = [], cur = -1, dead = false, head = o.head || null, onKey = null;
  function close() { if (dead) return; dead = true; document.removeEventListener("keydown", key); o.bgm(null); document.body.style.overflow = prevOver; layer.remove(); o.closed(); }
  function screen(cls) { const s = h.apply(null, ["div", { class: "wr-screen " + (cls || "") }].concat([].slice.call(arguments, 1))); stage.replaceChildren(s); paint(layer, (/intro|hub|admin/.exec(cls || "") || ["gate"])[0]); o.bgm(null); onKey = null; return s; }
  const back = function (txt) { return h("button", { type: "button", class: "wr-btn ghost", text: txt || "비밀본부로 돌아가기", onclick: close }); };
  const years = function () { return Object.keys((head && head.years) || {}).filter(function (y) { return head.years[y].n && (head.years[y].open || o.boss()); }).sort().reverse(); };

  /* ---------- 입구 ---------- */
  function gate(year) {
    const ys = years(); year = year || ys[0]; const H = head && head.years && head.years[year];
    if (o.guest()) { screen("center", h("p", { class: "wr-top", text: "TOP SECRET" }), h("h1", { text: "조직원 전용 문서" }), h("p", { class: "wr-sub", text: "손님은 열람할 수 없어요. 조직원으로 들어온 뒤 다시 와주세요." }), back()); return; }
    if (!H) {
      screen("center", h("p", { class: "wr-top", text: "SEALED" }), h("h1", { text: "연말결산은 아직 봉인 중" }), h("p", { class: "wr-sub", text: "두목이 공개하면 여기서 열 수 있어요." }), h("div", { class: "wr-row col" }, o.boss() ? h("button", { type: "button", class: "wr-btn gold", text: "연말결산 관리", onclick: admin }) : null, h("button", { type: "button", class: "wr-btn", text: "샘플로 미리보기", onclick: sample }), back())); return;
    }
    const pick = ys.length > 1 ? h("div", { class: "wr-chips" }, ys.map(function (y) { return h("button", { type: "button", class: y === String(year) ? "on" : "", text: y + "년", onclick: function () { gate(y); } }); })) : null;
    const link = o.key, kept = link || LS.get("bfw-pass-" + year); o.key = null; if (kept) { open(year, H, kept, link ? "링크에 든 암호가 맞지 않아요. 두목에게 새 링크를 받아 주세요." : "암호가 바뀌었어요. 새 암호를 입력해 주세요.", pick); return; } ask(year, H, pick);
  }
  function ask(year, H, pick, msg) {
    const inp = h("input", { type: "text", class: "wr-in", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "열람 암호", placeholder: "열람 암호" }), err = h("p", { class: "wr-err", role: "alert", text: msg || "" });
    screen("center", h("p", { class: "wr-top", text: "TOP SECRET" }), h("h1", { text: "암호를 대세요" }), h("p", { class: "wr-sub", text: "실제 톡이 들어 있어서 암호로 잠가 두었어요. 암호는 두목이 단톡방에 알려줘요." }), pick, h("form", { class: "wr-form", onsubmit: function (e) { e.preventDefault(); if (normPass(inp.value).length < 4) { err.textContent = "암호를 입력해 주세요."; return; } open(year, H, inp.value, false, pick); } }, inp, h("button", { class: "wr-btn gold big", text: "문서 열기" }), err), h("div", { class: "wr-row col" }, o.boss() ? h("button", { type: "button", class: "wr-btn", text: "연말결산 관리", onclick: admin }) : null, back()));
  }
  async function open(year, H, pass, kept, pick) {
    screen("center", h("div", { class: "wr-spin" }), h("p", { class: "wr-sub", text: "봉인을 푸는 중…" }));
    try {
      const parts = await o.store.load(year, H.n, H.rev), D = await unseal(H, parts, pass); if (dead) return;
      if (!D) { LS.set("bfw-pass-" + year, null); ask(year, H, pick, kept ? kept : "암호가 맞지 않아요. 띄어쓰기는 상관없어요."); return; }
      LS.set("bfw-pass-" + year, normPass(pass)); start(D);
    } catch (e) { if (dead) return; screen("center", h("h1", { text: "문서를 가져오지 못했어요" }), h("p", { class: "wr-sub", text: "인터넷 연결을 확인하고 다시 눌러 주세요." }), h("button", { type: "button", class: "wr-btn gold", text: "다시 시도", onclick: function () { open(year, H, pass, kept, pick); } }), back()); }
  }
  async function sample() {
    screen("center", h("div", { class: "wr-spin" }), h("p", { class: "wr-sub", text: "샘플을 가져오는 중…" }));
    try { const D = await o.store.sample(); D.sample = true; if (!dead) start(D); } catch (e) { if (!dead) screen("center", h("h1", { text: "샘플을 가져오지 못했어요" }), h("button", { type: "button", class: "wr-btn", text: "뒤로", onclick: function () { gate(); } })); }
  }
  function admin() { openAdmin({ layer: layer, stage: stage, screen: screen, o: o, head: function () { return head; }, back: function () { gate(); }, close: close, preview: function (D) { start(D, true); }, setKey: function (f) { onKey = f; } }); }

  /* ---------- 결과 준비 ---------- */
  function start(D, preview) {
    const mem = o.members(), by = {}; mem.forEach(function (m) { by[m.id] = m; }); const hid = {}; (D.hidden || []).forEach(function (i) { hid[i] = 1; }); D.members = D.members || {}; D.awards = D.awards || []; D.closing = D.closing || [];
    const ids = D.stats.order, cut = {}; if (!D.sample) Promise.all(ids.map(function (id) { const m = by[id]; return m && m.photo ? cutout(m.photo).then(function (u) { cut[id] = u; }) : null; })).then(function () { if (!dead && X && X.D === D && cur >= 0) X.refresh(); });
    X = { D: D, S: D.stats, year: D.year, me: D.sample ? null : ids.indexOf(o.me()) >= 0 ? o.me() : null, hid: hid, sample: !!D.sample, preview: !!preview, layer: layer, snd: snd, toast: o.toast, store: o.store, opened: {}, close: preview ? admin : close,
      calm: function () { return calm; }, P: function (id) { const m = by[id] || {}; return { id: id, nick: D.sample ? D.nick[id] : m.nick || (D.nick || {})[id] || "알 수 없음", photo: D.sample ? "" : cut[id] || m.photo || "", col: who(ids.indexOf(id)), no: m.no || "BF-" + String(ids.indexOf(id) + 1).padStart(3, "0") }; },
      go: function (id) { const i = pages.findIndex(function (p) { return p.id === id; }); if (i >= 0) show(i); }, refresh: function () { if (cur >= 0) show(cur, 0, true); }, replay: function () { X.opened = {}; X.quiz = null; intro(); }, confetti: confetti, watch: watchIn };
    pages = buildPages(X); intro();
  }
  function ribbon() { return X && (X.sample || X.preview) ? h("div", { class: "wr-ribbon", text: X.sample ? "SAMPLE · 가짜 대화로 만든 미리보기" : "미리보기 · 아직 공개 전" }) : null; }
  function intro() {
    cur = -1; const S = X.S, dot = function (k) { return k.replace(/-/g, "."); };
    screen("center intro", ribbon(), h("div", { class: "wr-doc" }, h("p", { class: "wr-top", text: "TOP SECRET" }), h("p", { class: "wr-org", text: "불주먹비밀본부" }), h("h1", null, h("span", { text: X.year }), "연말결산"), h("p", { class: "wr-en", text: X.year + " BULJUMEOK WRAPPED" }), h("p", { class: "wr-lead", text: "올해도 참 요란했습니다." }), h("dl", null, [["분석 대상", "불주먹비밀본부 조직원 전원"], ["분석 기간", dot(S.from) + " ~ " + dot(S.to)], ["보안 등급", "1급 기밀"], ["외부 유출", "절대 금지"]].map(function (r) { return h("div", null, h("dt", { text: r[0] }), h("dd", { text: r[1] })); })), h("div", { class: "wr-stamp", "aria-hidden": "true", text: "극비" })),
      h("button", { type: "button", class: "wr-btn gold big", text: "기밀문서 열람하기", onclick: loading }), h("div", { class: "wr-row" }, h("button", { type: "button", class: "wr-btn ghost sm", text: "바로 목차로", onclick: hub }), h("button", { type: "button", class: "wr-btn ghost sm", text: "나가기", onclick: X.close })));
  }
  async function loading() {
    let skip = false; const list = h("ol", { class: "wr-load" }), bar = h("i"), s = screen("center scan", h("div", { class: "wr-scan", "aria-hidden": "true" }), h("p", { class: "wr-top", text: "DECLASSIFYING" }), list, h("div", { class: "wr-lbar" }, bar), h("button", { type: "button", class: "wr-btn ghost sm", text: "건너뛰기", onclick: function () { skip = true; hub(); } }));
    snd.stamp(); for (let i = 0; i < INTRO.length; i++) { if (skip || !s.isConnected) return; const li = h("li", { class: "on", text: INTRO[i] }); list.appendChild(li); bar.style.width = 100 * (i + 1) / INTRO.length + "%"; snd.tick(); await wait(calm ? 150 : i === INTRO.length - 1 ? 800 : 620); li.className = "ok"; }
    if (skip || !s.isConnected) return; s.classList.add("flash"); snd.fanfare(); await wait(calm ? 50 : 450); if (!skip && s.isConnected) hub();
  }
  /* ---------- 목차 ---------- */
  function toggles() {
    const b1 = h("button", { type: "button", class: "wr-ic", onclick: function () { o.snd.set(!o.snd.on()); lab(); } }), b2 = h("button", { type: "button", class: "wr-ic", onclick: function () { calm = !calm; LS.set("bfw-calm", calm ? "1" : "0"); layer.classList.toggle("calm", calm); lab(); } });
    function lab() { b1.textContent = o.snd.on() ? "소리 켜짐" : "소리 꺼짐"; b2.textContent = calm ? "움직임 줄임" : "움직임 켜짐"; } lab(); return h("div", { class: "wr-row" }, b1, b2);
  }
  function hub() {
    cur = -1; const last = +(LS.get("bfw-last-" + X.year) || 0);
    screen("hub", ribbon(), h("header", { class: "wr-head" }, h("p", { class: "wr-eye", text: X.year + " BULJUMEOK WRAPPED" }), h("h1", { text: "기밀문서 목차" }), h("p", { class: "wr-sub", text: num(X.S.total) + "건의 대화를 열 개의 파일로 정리했어요." })), h("div", { class: "wr-row" }, h("button", { type: "button", class: "wr-btn gold big", text: "처음부터 쭉 보기", onclick: function () { show(0, 1); } }), last > 0 && last < pages.length && !X.preview ? h("button", { type: "button", class: "wr-btn", text: "이어서 보기", onclick: function () { show(last, 1); } }) : null),
      h("ol", { class: "wr-index" }, SECS.map(function (t, i) { const f = pages.findIndex(function (p) { return p.sec === i; }), n = pages.filter(function (p) { return p.sec === i; }).length; const b = h("button", { type: "button", style: "--i:" + i, onclick: function () { snd.pop(); show(f, 1); } }, h("i", { text: String(i + 1).padStart(2, "0") }), h("b", { text: t + (i === 9 ? X.year : "") }), h("small", { text: n + "쪽" })); paint(b, "c" + i); return h("li", null, b); })), toggles(), h("div", { class: "wr-row" }, o.boss() && !X.preview ? h("button", { type: "button", class: "wr-btn ghost sm", text: "연말결산 관리", onclick: admin }) : null, h("button", { type: "button", class: "wr-btn ghost sm", text: X.preview ? "관리 화면으로" : "비밀본부로 돌아가기", onclick: X.close })));
  }
  /* ---------- 넘기기 ---------- */
  function show(i, dir, keep) {
    if (i < 0) { hub(); return; } if (i >= pages.length) { hub(); return; }
    const old = stage.querySelector(".wr-scroll"), top = keep && old ? old.scrollTop : 0, p = pages[i], same = cur === i; cur = i; paint(layer, p.cover ? "c" + p.sec : p.theme || "s" + p.sec); if (!X.preview) LS.set("bfw-last-" + X.year, String(i));
    const mine = pages.filter(function (q) { return q.sec === p.sec; }), at = mine.indexOf(p), sc = h("div", { class: "wr-scroll" + (keep ? "" : dir < 0 ? " from-l" : " from-r"), tabindex: "-1" }, p.el());
    const bar = h("div", { class: "wr-prog", role: "progressbar", "aria-label": "전체 진행", "aria-valuenow": i + 1, "aria-valuemax": pages.length }, SECS.map(function (_, k) { return h("i", null, h("b", { style: "width:" + (k < p.sec ? 100 : k > p.sec ? 0 : 100 * (at + 1) / mine.length) + "%" })); }));
    const pv = h("button", { type: "button", class: "wr-nav", "aria-label": "이전", text: "←", onclick: function () { step(-1); } }), nx = h("button", { type: "button", class: "wr-nav next", "aria-label": "다음", onclick: function () { step(1); } }, h("span", { text: i === pages.length - 1 ? "목차" : "다음" }), "→");
    const runner = h("div", { class: "wr-runner" + (p.cover ? " wr-cov" : "") }, bar, h("div", { class: "wr-bar" }, h("button", { type: "button", class: "wr-ic", text: "☰ 목차", onclick: hub }), h("span", { text: String(p.sec + 1).padStart(2, "0") + " " + SECS[p.sec] + (p.sec === 9 ? X.year : "") }), h("button", { type: "button", class: "wr-ic", "aria-label": "닫기", text: "✕", onclick: X.close })), ribbon(), sc, h("div", { class: "wr-foot" }, pv, h("button", { type: "button", class: "wr-ic mid", onclick: jump }, h("span", { text: i + 1 + " / " + pages.length })), nx));
    stage.replaceChildren(runner); sc.scrollTop = top; if (!keep) { o.bgm(p.mood || null); if (p.enter) p.enter(); runCounts(X, sc); sc.focus({ preventScroll: true }); } watchIn(sc, keep && same); swipe(sc);
  }
  function step(d) { snd.tick(); show(cur + d, d); }
  function jump() {
    const p = pages[cur], ov = h("div", { class: "wr-modal", role: "dialog", "aria-modal": "true", "aria-label": "쪽 고르기", onclick: function (e) { if (e.target === ov) ov.remove(); } }, h("div", { class: "wr-panel" }, h("button", { type: "button", class: "wr-x", "aria-label": "닫기", text: "✕", onclick: function () { ov.remove(); } }), h("h2", { text: "어디로 갈까요?" }), SECS.map(function (t, k) { return h("details", { open: k === p.sec }, h("summary", { text: String(k + 1).padStart(2, "0") + " " + t + (k === 9 ? X.year : "") }), h("div", { class: "wr-chips" }, pages.map(function (q, j) { return q.sec === k ? h("button", { type: "button", class: j === cur ? "on" : "", text: j === pages.findIndex(function (z) { return z.sec === k; }) ? "표지" : q.title, onclick: function () { ov.remove(); show(j, 1); } }) : null; }))); }))); layer.appendChild(ov);
  }
  /* 화면에 들어온 것만 움직이기 시작 */
  function watchIn(root, all) {
    const els = root.querySelectorAll(".wr-msg,.wr-duo article,.wr-top3 li,.wr-env,.wr-people button,.wr-cols,.wr-bars,.wr-qcard,.wr-tiles article,.wr-word,.wr-boom,.wr-cloud,.wr-ai,.wr-stamp"); if (all || calm || !window.IntersectionObserver) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    const io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { root: root, rootMargin: "0px 0px -6% 0px" }); els.forEach(function (e) { io.observe(e); });
    new MutationObserver(function (ms, mo) { if (!root.isConnected) { mo.disconnect(); io.disconnect(); return; } root.querySelectorAll(".wr-msg:not(.in),.wr-qcard:not(.in),.wr-ai:not(.in),.wr-stamp:not(.in),.wr-bars:not(.in)").forEach(function (e) { io.observe(e); }); }).observe(root, { childList: true, subtree: true });
  }
  function swipe(el) {
    let x = 0, y = 0, t = 0, ok = false; el.addEventListener("touchstart", function (e) { ok = e.touches.length === 1 && !e.target.closest(".wr-tscroll,input,textarea"); x = e.touches[0].clientX; y = e.touches[0].clientY; t = Date.now(); if (x < 24 || x > innerWidth - 24) ok = false; }, { passive: true });
    el.addEventListener("touchend", function (e) { if (!ok) return; const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 60 && Math.abs(dx) > 1.8 * Math.abs(dy) && Date.now() - t < 700) step(dx < 0 ? 1 : -1); }, { passive: true });
  }
  function key(e) {
    if (e.key === "Escape") { e.stopPropagation(); const m = layer.querySelectorAll(".wr-modal"); if (m.length) m[m.length - 1].remove(); else if (cur >= 0) hub(); return; }
    if (cur < 0 || layer.querySelector(".wr-modal") || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1);
  }
  document.addEventListener("keydown", key);
  function confetti(root, n) {
    if (calm) return; const c = h("canvas", { class: "wr-confetti", "aria-hidden": "true" }), w = c.width = innerWidth, hh = c.height = innerHeight; layer.appendChild(c); const g = c.getContext("2d"), col = ["#fefad8", "#ffb6a8", "#9fadd0", "#ab1817"], P = []; for (let i = 0; i < (n || 130); i++) P.push({ x: w / 2 + (Math.random() - .5) * w * .5, y: hh * .38, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 3, r: Math.random() * 6, s: 4 + Math.random() * 6, c: col[i % col.length] }); const t0 = performance.now();
    (function f(t) { g.clearRect(0, 0, w, hh); P.forEach(function (p) { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .15; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); }); if (t - t0 < 2600 && c.isConnected) requestAnimationFrame(f); else c.remove(); })(t0);
  }
  if (o.admin && o.boss()) admin(); else gate();
  return { close: close, setHead: function (x) { const was = JSON.stringify(head); head = x; if (was !== JSON.stringify(x) && layer.querySelector(".wr-screen.center h1") && !X && /봉인 중/.test(layer.querySelector(".wr-screen.center h1").textContent)) gate(); }, el: layer };
}
window.BFWrapped = { mount: mount };
