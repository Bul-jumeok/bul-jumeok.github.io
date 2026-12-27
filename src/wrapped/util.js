export function h(tag, a) {
  const el = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) {
    const v = a[k]; if (v == null || v === false) return;
    if (k === "class") el.className = v; else if (k === "text") el.textContent = v; else if (k === "style") el.style.cssText = v;
    else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? "" : v);
  });
  for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
}
function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(el, x); }); else el.appendChild(typeof c === "object" ? c : document.createTextNode(String(c))); }
export function svg(tag, a) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag); a = a || {};
  Object.keys(a).forEach(function (k) { if (a[k] == null) return; if (k === "text") el.textContent = a[k]; else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), a[k]); else el.setAttribute(k, a[k]); });
  for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
}
export const num = function (n) { return Math.round(n).toLocaleString("ko-KR"); };
export const pct = function (x, d) { return (x * 100).toFixed(d == null ? 1 : d) + "%"; };
const DOW = "일월화수목금토";
export function dt(t) { const d = new Date(t); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: DOW[d.getUTCDay()], h: d.getUTCHours(), mi: d.getUTCMinutes() }; }
export function dayText(t, withYear) { const d = dt(t); return (withYear ? d.y + "년 " : "") + d.m + "월 " + d.d + "일 (" + d.w + ")"; }
export function clock(t) { const d = dt(t); return (d.h < 12 ? "오전 " : "오후 ") + (d.h % 12 || 12) + ":" + String(d.mi).padStart(2, "0"); }
export function dayOf(key) { return dayText(Date.parse(key + "T00:00:00Z")); }
export function gapText(ms) {
  const m = Math.floor(ms / 6e4); if (m < 1) return "1분도 안 걸림"; if (m < 60) return m + "분"; const hr = Math.floor(m / 60); if (hr < 48) return hr + "시간" + (m % 60 ? " " + m % 60 + "분" : "");
  const d = Math.floor(hr / 24); return d + "일" + (hr % 24 ? " " + hr % 24 + "시간" : "");
}
/* 받침에 맞는 조사: 숫자 이름(3232)도 읽는 소리로 고른다 */
export function josa(w, a, b) {
  const c = String(w).slice(-1), code = c.charCodeAt(0); let fin = false;
  if (code >= 0xac00 && code <= 0xd7a3) fin = (code - 0xac00) % 28 > 0; else if (/[0-9]/.test(c)) fin = "013678".indexOf(c) >= 0;
  return w + (fin ? a : b);
}
export function shuffle(a, seed) { a = a.slice(); let s = seed || Math.floor(Math.random() * 1e9) + 1; for (let i = a.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
export function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
/* replaceChildren 은 null 을 글자로 넣어버려서 걸러서 넣는다 */
export function set(el) { el.replaceChildren.apply(el, [].concat.apply([], [].slice.call(arguments, 1)).filter(function (x) { return x != null && x !== false; })); return el; }
