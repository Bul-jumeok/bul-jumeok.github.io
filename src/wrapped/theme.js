/* 색은 네 가지만 쓴다: 페리윙클, 바닐라, 루비, 블러쉬 (작은 글자만 짙은 와인색). 번짐·그라데이션·떠다니는 장식은 넣지 않는다 */
import { h, svg, num } from "./util.js";
const PERI = "#9fadd0", VAN = "#fefad8", RUBY = "#ab1817", BLUSH = "#ffb6a8", WINE = "#3f0709";
export const PAL = { peri: PERI, van: VAN, ruby: RUBY, blush: BLUSH, wine: WINE };
/* 조직원마다 사진 뒤에 까는 색 [바탕, 그 위 글자] */
const WHO = [[PERI, WINE], [BLUSH, WINE], [VAN, RUBY], [RUBY, VAN], [PERI, WINE], [RUBY, VAN], [BLUSH, WINE]];
export const who = function (i) { return WHO[Math.max(0, i) % WHO.length]; };
function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); }); }
export function mix(a, b, k) { a = hex(a); b = hex(b); return "#" + a.map(function (x, i) { return Math.round(x + (b[i] - x) * k).toString(16).padStart(2, "0"); }).join(""); }
/* hd 제목, a 강조색(그 위 글자 on), a2 보조색, act 강조 글자, card 상자, bub 말풍선, nb 내 말풍선, mb 강조 말풍선(글자 mo) */
const V = {
  van: { bg: VAN, ink: WINE, hd: RUBY, a: RUBY, on: VAN, a2: PERI, act: RUBY, card: "#f7f0c8", card2: "#f3e9ba", bub: "#ffffff", nb: BLUSH, mb: RUBY, mo: VAN, bar: PERI },
  peri: { bg: PERI, ink: WINE, hd: RUBY, a: RUBY, on: VAN, a2: VAN, act: "#6b0d0e", card: "#b2bdda", card2: "#bcc6e0", bub: VAN, nb: BLUSH, mb: RUBY, mo: VAN, bar: VAN },
  blush: { bg: BLUSH, ink: WINE, hd: RUBY, a: RUBY, on: VAN, a2: VAN, act: "#8a1111", card: "#ffc8bd", card2: "#ffd2c8", bub: VAN, nb: PERI, mb: RUBY, mo: VAN, bar: "#db7069" },
  ruby: { bg: RUBY, ink: VAN, hd: VAN, a: VAN, on: RUBY, a2: BLUSH, act: "#ffcdc3", card: "#961413", card2: "#8a1111", bub: VAN, nb: BLUSH, mb: PERI, mo: WINE, bar: PERI }
};
const T = { c0: "peri", c1: "van", c2: "ruby", c3: "blush", c4: "van", c5: "peri", c6: "blush", c7: "van", c8: "ruby", c9: "blush", s0: "van", s2: "ruby", s3: "blush", s4: "van", s5: "peri", s6: "blush", s7: "van", s8: "ruby", s9: "blush", night: "ruby", hub: "van", intro: "van", admin: "van", gate: "ruby", winter: "peri", spring: "blush", summer: "van", autumn: "ruby" };
export function paint(el, k) {
  const t = V[T[k] || "van"], v = {}, m = function (x) { return mix(t.bg, t.ink, x); }; Object.keys(t).forEach(function (n) { v[n] = t[n]; });
  v.sub = m(.84); v.dim = m(.82); v.line = m(.22); v.chat = t.card; v.acc = v.red = v.gold = v.hot = t.a; v.redt = v.goldt = t.act; v.bink = WINE;
  [0, .2, .4, .62, .82, 1].forEach(function (x, i) { v["r" + i] = mix(t.card2, t.a, x); }); Object.keys(v).forEach(function (n) { el.style.setProperty("--" + n, v[n]); });
}
/* 사진 뒤가 한 가지 색이면 오려내고 투명하게 만든다 (보여줄 때만, 원본은 그대로). 아니면 원래 사진을 쓴다 */
export function cutout(src) {
  return new Promise(function (ok) {
    if (!src) return ok(""); const im = new Image(); if (/^https:/.test(src)) im.crossOrigin = "anonymous"; im.onerror = function () { ok(src); };
    im.onload = function () { try {
      const k = Math.min(1, 640 / Math.max(im.width, im.height)), w = Math.round(im.width * k), hh = Math.round(im.height * k), cv = document.createElement("canvas"); cv.width = w; cv.height = hh; const c = cv.getContext("2d"); c.drawImage(im, 0, 0, w, hh);
      const d = c.getImageData(0, 0, w, hh), p = d.data, at = (w * 2 + 2) * 4, R = p[at], G = p[at + 1], B = p[at + 2], near = function (i) { return Math.abs(p[i] - R) + Math.abs(p[i + 1] - G) + Math.abs(p[i + 2] - B) < 34; };
      let same = 0; for (let x = 0; x < w; x += 4) if (near((w * 2 + x) * 4)) same++; if (same < w / 4 * .9) return ok(src);
      const seen = new Uint8Array(w * hh), q = []; for (let x = 0; x < w; x++) q.push(x, (hh - 1) * w + x); for (let y = 0; y < hh; y++) q.push(y * w, y * w + w - 1);
      while (q.length) { const i = q.pop(); if (seen[i] || !near(i * 4)) continue; seen[i] = 1; p[i * 4 + 3] = 0; const x = i % w; if (x) q.push(i - 1); if (x < w - 1) q.push(i + 1); if (i >= w) q.push(i - w); if (i < w * (hh - 1)) q.push(i + w); }
      c.putImageData(d, 0, 0); ok(cv.toDataURL("image/png"));
    } catch (e) { ok(src); } }; im.src = src;
  });
}
/* ---------- 챕터 표지: 글자, 숫자, 사진, 색면으로만 ---------- */
export function cover(i, X, avatar) {
  const S = X.S, ids = S.order.filter(function (id) { return S.members[id].n; }), box = function (c) { return h.apply(null, ["div", { class: "wr-cvr v" + i, "aria-hidden": "true" }].concat(c)); }, big = function (t, c) { return h("b", { class: "wr-xl " + (c || ""), text: t }); };
  if (i === 0) return box(num(S.total).split(",").map(function (t) { return big(t); }));
  if (i === 1) { const mx = Math.max.apply(null, S.months); return box(S.months.map(function (n, k) { return h("b", { class: n === mx ? "on" : "", text: k + 1 }); })); }
  if (i === 2) return box([svg("svg", { viewBox: "0 0 350 230" }, svg("rect", { width: 350, height: 230, fill: VAN }), svg("path", { d: "M0 230L140 108M350 230L210 108", fill: "none", stroke: RUBY, "stroke-width": 2 }), svg("path", { d: "M0 0L175 138L350 0", fill: VAN, stroke: RUBY, "stroke-width": 2 }), svg("circle", { cx: 175, cy: 132, r: 27, fill: BLUSH }))]);
  if (i === 3) return box([h("b", { class: "q", text: "“" })]);
  if (i === 4) return box(ids.slice(0, 8).map(function (id) { return avatar(X, id, "sq"); }));
  if (i === 5) { let best = null; Object.keys(S.pairs).forEach(function (k) { if (!best || S.pairs[k].n > S.pairs[best].n) best = k; }); return box(best ? best.split("|").map(function (id) { return avatar(X, id, "sq"); }) : []); }
  if (i === 6) { const d = X.D.dict.filter(function (x) { return !x.off; }).sort(function (a, b) { return b.n - a.n; })[0]; return box([big(d ? d.w.split(" ")[0].slice(0, 3) : "말", "w")]); }
  if (i === 7) { const s = svg("svg", { viewBox: "0 0 350 260" }), on = [2, 0, 3, 1, 2]; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) s.appendChild(svg("circle", { cx: 24 + x * 64, cy: 24 + y * 52, r: 17, fill: x === on[y] ? RUBY : "none", stroke: RUBY, "stroke-width": 2 })); s.appendChild(svg("path", { d: "M120 138L188 218L344 18", fill: "none", stroke: PERI, "stroke-width": 22, class: "ck" })); return box([s]); }
  if (i === 8) return box([92, 100, 64, 100, 78, 40].map(function (w, k) { return h("i", { class: k === 2 ? "r" : "", style: "width:" + w + "%;--i:" + k }); }));
  return box([h("i")]);
}
