/* 9:16 저장용 카드 (1080×1920). 대화 원문은 넣지 않는다 — 단톡방 밖으로 나가도 괜찮은 것만 */
import { h } from "./util.js";
import { PAL } from "./theme.js";
const W = 1080, H = 1920;
function img(src) { return new Promise(function (ok) { if (!src) return ok(null); const i = new Image(); if (/^https:/.test(src)) i.crossOrigin = "anonymous"; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
function lines(c, text, max) {
  const out = []; String(text).split("\n").forEach(function (p) {
    let cur = ""; p.split(/(\s+)/).forEach(function (w) {
      if (c.measureText(cur + w).width <= max) { cur += w; return; }
      if (cur.trim()) out.push(cur.trim()); cur = w.trim();
      while (c.measureText(cur).width > max) { let k = cur.length; while (k > 1 && c.measureText(cur.slice(0, k)).width > max) k--; out.push(cur.slice(0, k)); cur = cur.slice(k); }
    });
    if (cur.trim()) out.push(cur.trim());
  });
  return out;
}
function text(c, s, x, y, o) {
  c.font = o.font; c.fillStyle = o.color; c.textAlign = o.align || "center"; c.textBaseline = "alphabetic"; let L = lines(c, s, o.max || W - 160); if (o.rows && L.length > o.rows) { L = L.slice(0, o.rows); L[o.rows - 1] = L[o.rows - 1].replace(/.$/, "…"); }
  L.forEach(function (t, i) { c.fillText(t, x, y + i * o.lh); }); return y + L.length * o.lh;
}
const D = function (n) { return "900 " + n + "px 'Noto Sans KR','IBM Plex Sans KR',sans-serif"; }, B = function (n, w) { return (w || 500) + " " + n + "px 'IBM Plex Sans KR',sans-serif"; }, Z = function (n) { return "700 " + n + "px 'Noto Serif KR',serif"; }, L = 72;
/* 사진은 가장자리까지 꽉 채운 네모로 */
async function face(c, P, x, y, w, hh) {
  const im = await img(P.photo); c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); c.fillStyle = P.col[0]; c.fillRect(x, y, w, hh);
  if (im) { const k = Math.max(w / im.width, hh / im.height), iw = im.width * k, ih = im.height * k; c.drawImage(im, x - (iw - w) / 2, y - (ih - hh) * 0.14, iw, ih); }
  else { c.fillStyle = P.col[1]; c.font = D(Math.min(w, hh) * .5); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(P.nick.slice(0, 1), x + w / 2, y + hh / 2); }
  c.restore();
}
function base(bg, ink, year, no) {
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d"); try { c.letterSpacing = "-2px"; } catch (e) {} c.fillStyle = bg; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic"; c.fillStyle = ink; c.font = B(32, 700); c.textAlign = "left"; c.fillText("불주먹비밀본부", L, H - 72); c.textAlign = "right"; c.fillText(year + " 연말결산" + (no ? " · " + no : ""), W - L, H - 72); return { cv: cv, c: c };
}
const line = function (c, y, col, x, w) { c.fillStyle = col; c.fillRect(x == null ? L : x, y, w || W - 2 * L, 3); };
async function fonts() { try { await Promise.all(["900 40px 'Noto Sans KR'", "700 40px 'Noto Serif KR'", "500 30px 'IBM Plex Sans KR'", "700 30px 'IBM Plex Sans KR'"].map(function (f) { return document.fonts.load(f, "불주먹 어워즈 확성기상 0123"); })); } catch (e) {} }
export async function awardCard(year, a, Ps, sample) {
  await fonts(); const ink = PAL.ruby, b = base(PAL.blush, ink, year, sample ? "SAMPLE" : ""), c = b.c, n = Math.min(3, Ps.length); for (let i = 0; i < n; i++) await face(c, Ps[i], i * W / n, 0, W / n + 1, 900);
  const nm = a.name.length > 9 ? 104 : 136; let y = text(c, a.name, L - 6, 900 + nm + 34, { font: D(nm), color: ink, lh: nm * 1.08, align: "left", max: W - 2 * L, rows: 2 }) - nm * .5;
  y = text(c, Ps.map(function (p) { return p.nick; }).join(" · "), L, y + 42, { font: D(66), color: PAL.wine, lh: 76, align: "left", rows: 1 }); y = text(c, a.big || "", L, y + 2, { font: B(42, 700), color: ink, lh: 56, align: "left", max: W - 2 * L, rows: 2 });
  line(c, y - 8, ink); text(c, a.ai || "", L, y + 74, { font: B(44), color: ink, lh: 64, align: "left", max: W - 2 * L, rows: Math.max(2, Math.floor((H - 150 - y - 60) / 64)) }); return b.cv;
}
export async function memberCard(year, P, m, rows, abil, sample) {
  await fonts(); const ink = PAL.ruby, sub = PAL.wine, b = base(PAL.van, ink, year, sample ? "SAMPLE" : P.no), c = b.c; await face(c, P, 0, 0, W, 800);
  text(c, P.nick, L - 6, 970, { font: D(168), color: ink, lh: 160, align: "left", rows: 1 }); text(c, m.alias || "", L, 1040, { font: B(44, 700), color: PAL.wine, lh: 56, align: "left", max: W - 2 * L, rows: 1 });
  rows.slice(0, 4).forEach(function (r, i) { const x = L + (i % 2) * 484, y = 1082 + Math.floor(i / 2) * 150; line(c, y, ink, x, 452); text(c, r[1], x, y + 78, { font: D(66), color: ink, lh: 60, align: "left", max: 452, rows: 1 }); text(c, r[0], x, y + 122, { font: B(30), color: sub, lh: 40, align: "left", max: 452, rows: 1 }); });
  abil.slice(0, 4).forEach(function (a, i) { const y = 1430 + i * 54; text(c, a[0], L, y, { font: B(34, 700), color: ink, lh: 40, align: "left" }); c.fillStyle = "#f3e9ba"; c.fillRect(270, y - 24, 630, 22); c.fillStyle = i ? PAL.peri : ink; c.fillRect(270, y - 24, 6.3 * a[1], 22); text(c, String(a[1]), W - L, y, { font: B(34, 700), color: ink, lh: 40, align: "right" }); });
  text(c, "〈" + (m.movie || "제목 미정") + "〉", L - 8, 1712, { font: Z(54), color: ink, lh: 66, align: "left", max: W - 2 * L, rows: 1 }); return b.cv;
}
export async function quizCard(year, P, score, right, total, grade, sample) {
  await fonts(); const w = PAL.van, b = base(PAL.ruby, w, year, sample ? "SAMPLE" : ""), c = b.c; text(c, "불주먹 수능 성적표", L, 160, { font: B(48, 700), color: w, lh: 60, align: "left" });
  try { c.letterSpacing = "-28px"; } catch (e) {} text(c, String(score), L - 24, 700, { font: D(score > 99 ? 500 : 600), color: w, lh: 600, align: "left", max: 4000 }); try { c.letterSpacing = "-2px"; } catch (e) {}
  line(c, 790, w); text(c, total + "문제 중 " + right + "개 정답", L, 860, { font: B(46, 700), color: w, lh: 50, align: "left" }); const y = text(c, grade, L - 4, 1010, { font: D(112), color: w, lh: 126, align: "left", max: W - 2 * L, rows: 3 });
  if (P) { const s = Math.min(420, H - 190 - y); await face(c, P, L, H - 170 - s, s, s); text(c, P.nick, L + s + 40, H - 180, { font: D(100), color: w, lh: 100, align: "left", rows: 1 }); } else text(c, "익명 응시자", L, H - 200, { font: D(90), color: w, lh: 90, align: "left" }); return b.cv;
}
export async function show(host, make, name, toast) {
  const st = h("p", { class: "wr-tip", text: "카드 만드는 중…" }), body = h("div", { class: "wr-cardbox" }, st), ov = h("div", { class: "wr-modal", role: "dialog", "aria-modal": "true", "aria-label": "이미지 카드" }, body); host.appendChild(ov);
  const close = function () { ov.remove(); }; ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
  let blob = null; try { const cv = await make(); blob = await new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok(b) : no(new Error("blob")); }, "image/png"); }); } catch (e) { st.textContent = "카드를 만들지 못했어요. 한 번만 더 눌러 주세요."; body.appendChild(h("button", { type: "button", class: "wr-btn", onclick: close, text: "닫기" })); return; }
  const url = URL.createObjectURL(blob), fn = name.replace(/[^\w가-힣-]+/g, "_") + ".png"; let file = null; try { file = new File([blob], fn, { type: "image/png" }); } catch (e) {}
  const can = file && navigator.canShare && navigator.canShare({ files: [file] });
  st.textContent = "이미지를 길게 눌러도 저장할 수 있어요"; body.insertBefore(h("img", { src: url, alt: name + " 카드", class: "wr-cardimg" }), st);
  body.appendChild(h("div", { class: "wr-row" },
    can ? h("button", { type: "button", class: "wr-btn gold", text: "공유하기", onclick: function () { navigator.share({ files: [file] }).catch(function (e) { if (e && e.name !== "AbortError") toast("공유하지 못했어요. 저장을 눌러 주세요."); }); } }) : null,
    h("a", { class: "wr-btn", href: url, download: fn, text: "이미지 저장" }), h("button", { type: "button", class: "wr-btn ghost", text: "닫기", onclick: close })));
}
