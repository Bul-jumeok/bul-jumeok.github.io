/* 차트: 챕터마다 한 가지 색의 진하기로만 크기를 말하고, 글자는 글자색을 쓴다. 눌러서 값을 볼 수 있고 표로도 볼 수 있다 */
import { h, num, pct, dayOf } from "./util.js";
const RAMP = [0, 1, 2, 3, 4, 5].map(function (i) { return "var(--r" + i + ")"; });
export function tip(host) { const t = h("p", { class: "wr-tip", role: "status" }); host.appendChild(t); return function (s) { t.textContent = s; }; }
export function table(head, rows) {
  return h("details", { class: "wr-table" }, h("summary", { text: "표로 보기" }), h("div", { class: "wr-tscroll" },
    h("table", null, h("thead", null, h("tr", null, head.map(function (x) { return h("th", { text: x }); }))),
      h("tbody", null, rows.map(function (r) { return h("tr", null, r.map(function (c) { return h("td", { text: String(c) }); })); })))));
}
/* 세로 막대: labels[], values[] */
export function columns(labels, values, opt) {
  opt = opt || {}; const mx = Math.max.apply(null, values.concat(1)), box = h("div", { class: "wr-cols" + (opt.dense ? " dense" : ""), role: "group", "aria-label": opt.label || "막대 그래프" }), wrap = h("div", { class: "wr-chart" }, box), say = tip(wrap);
  const best = values.indexOf(mx);
  values.forEach(function (v, i) {
    const show = opt.all || i === best || (opt.mark || []).indexOf(i) >= 0;
    const txt = (opt.full ? opt.full(i) : labels[i]) + " · " + num(v) + (opt.unit || "건");
    const b = h("button", { type: "button", class: "wr-col" + (i === best ? " best" : ""), "aria-label": txt, onclick: function () { say(txt); }, onpointerenter: function () { say(txt); } },
      h("span", { class: "wr-cv", text: show ? num(v) : "" }), h("span", { class: "wr-cb", style: "--v:" + (v / mx) + ";--i:" + i }), h("span", { class: "wr-cl", text: labels[i] }));
    box.appendChild(b);
  });
  say(opt.hint || "막대를 누르면 숫자가 나와요");
  return wrap;
}
/* 가로 막대: [{icon(el), name, v, text}] */
export function bars(rows) {
  const mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat(1e-9));
  return h("ol", { class: "wr-bars" }, rows.map(function (r, i) {
    return h("li", { style: "--v:" + Math.max(0.01, r.v / mx) + ";--i:" + i, class: i === 0 ? "best" : "" }, r.icon || h("span", { class: "wr-rank", text: i + 1 }), h("div", { class: "wr-bbody" }, h("div", { class: "wr-bhead" }, h("b", { text: r.name }), h("span", { text: r.text })), h("div", { class: "wr-btrack" }, h("i"))));
  }));
}
function level(v, cuts) { let k = 0; if (v <= 0) return 0; while (k < cuts.length && v > cuts[k]) k++; return Math.min(RAMP.length - 1, k + 1); }
function legend(cuts, unit) { return h("div", { class: "wr-scale" }, h("span", { text: "적음" }), RAMP.map(function (c, i) { return h("i", { style: "background:" + c, title: i === 0 ? "0" + unit : (i > cuts.length ? cuts[cuts.length - 1] + 1 : i === 1 ? 1 : cuts[i - 2] + 1) + unit + "부터" }); }), h("span", { text: "많음" })); }
/* 1년 활동 달력: 한 줄이 한 달 */
export function calendar(from, days, year) {
  const nz = days.filter(Boolean).sort(function (a, b) { return a - b; }), q = function (p) { return nz[Math.floor(nz.length * p)] || 1; }, cuts = [q(.3), q(.6), q(.85), q(.96)];
  const start = Date.parse(from + "T00:00:00Z"), wrap = h("div", { class: "wr-chart" }), grid = h("div", { class: "wr-cal", role: "group", "aria-label": year + "년 날짜별 메시지 수" });
  for (let m = 0; m < 12; m++) {
    const row = h("div", { class: "wr-calrow" }, h("span", { text: m + 1 + "월" })), last = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
    for (let d = 1; d <= 31; d++) {
      if (d > last) { row.appendChild(h("i", { class: "no" })); continue; }
      const t = Date.UTC(year, m, d), v = days[Math.round((t - start) / 864e5)], key = new Date(t).toISOString().slice(0, 10);
      row.appendChild(h("i", { class: v == null ? "out" : "", style: v == null ? "" : "background:" + RAMP[level(v, cuts)], "data-k": key, "data-v": v == null ? "" : v }));
    }
    grid.appendChild(row);
  }
  wrap.appendChild(grid); wrap.appendChild(legend(cuts, "건")); const say = tip(wrap); say("칸 하나가 하루예요. 눌러보세요");
  function hit(e) { const k = e.target.getAttribute && e.target.getAttribute("data-k"); if (!k) return; const v = e.target.getAttribute("data-v"); say(dayOf(k) + " · " + (v === "" ? "기록 없음" : num(+v) + "건")); }
  grid.addEventListener("click", hit); grid.addEventListener("pointerover", hit);
  return wrap;
}
const WD = ["월", "화", "수", "목", "금", "토", "일"];
export function heat(rows) {
  const flat = [].concat.apply([], rows).filter(Boolean).sort(function (a, b) { return a - b; }), q = function (p) { return flat[Math.floor(flat.length * p)] || 1; }, cuts = [q(.35), q(.6), q(.8), q(.94)];
  const wrap = h("div", { class: "wr-chart" }), g = h("div", { class: "wr-heat", role: "group", "aria-label": "요일과 시간대별 메시지 수" });
  rows.forEach(function (r, i) { g.appendChild(h("span", { text: WD[i] })); r.forEach(function (v, hr) { g.appendChild(h("i", { style: "background:" + RAMP[level(v, cuts)], "data-s": WD[i] + "요일 " + hr + "시 · " + num(v) + "건" })); }); });
  g.appendChild(h("span")); for (let k = 0; k < 24; k++) g.appendChild(h("em", { text: k % 6 === 0 ? k + "시" : "" }));
  wrap.appendChild(g); wrap.appendChild(legend(cuts, "건")); const say = tip(wrap); say("칸을 누르면 그 시간대 숫자가 나와요");
  function hit(e) { const s = e.target.getAttribute && e.target.getAttribute("data-s"); if (s) say(s); } g.addEventListener("click", hit); g.addEventListener("pointerover", hit);
  return wrap;
}
/* 능력치 레이더 (한 사람씩만 그린다) */
export function radar(names, vals, svg) {
  const R = 92, C = 150, CY = 128, n = names.length, pt = function (i, r) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + Math.cos(a) * r, CY + Math.sin(a) * r]; };
  const poly = function (r) { return names.map(function (_, i) { return pt(i, typeof r === "function" ? r(i) : r).map(function (x) { return x.toFixed(1); }).join(","); }).join(" "); };
  const s = svg("svg", { viewBox: "0 0 300 256", class: "wr-radar", role: "img", "aria-label": names.map(function (x, i) { return x + " " + vals[i] + "점"; }).join(", ") });
  [25, 50, 75, 100].forEach(function (k) { s.appendChild(svg("polygon", { points: poly(R * k / 100), class: "grid" })); });
  s.appendChild(svg("polygon", { points: poly(function (i) { return R * vals[i] / 100; }), class: "area" }));
  names.forEach(function (nm, i) {
    const p = pt(i, R * vals[i] / 100), l = pt(i, R + 20); s.appendChild(svg("circle", { cx: p[0], cy: p[1], r: 4, class: "dot" }));
    const an = Math.abs(l[0] - C) < 12 ? "middle" : l[0] > C ? "start" : "end";
    s.appendChild(svg("text", { x: l[0], y: l[1] - 2, "text-anchor": an, class: "lab", text: nm })); s.appendChild(svg("text", { x: l[0], y: l[1] + 11, "text-anchor": an, class: "val", text: vals[i] }));
  });
  return s;
}
export function cloud(words) {
  const mx = words.length ? words[0][1] : 1, mn = words.length ? words[words.length - 1][1] : 0, wrap = h("div", { class: "wr-chart" }), box = h("div", { class: "wr-cloud" }), say = null;
  const order = words.map(function (w, i) { return [w, (i * 7) % words.length]; }).sort(function (a, b) { return a[1] - b[1]; });
  wrap.appendChild(box); const t = tip(wrap); t("단어를 누르면 횟수가 나와요 (띄어쓰기 기준으로 셌어요)");
  order.forEach(function (o, i) { const w = o[0], k = Math.sqrt((w[1] - mn) / Math.max(1, mx - mn)); box.appendChild(h("button", { type: "button", style: "--k:" + k.toFixed(3) + ";--i:" + i, text: w[0], onclick: function () { t("'" + w[0] + "' · " + num(w[1]) + "번"); } })); });
  return wrap;
}
export { pct };
