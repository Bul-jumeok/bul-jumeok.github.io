/* 대화(msgs) → 화면용 결과 JSON 중 "코드로 세는 부분" 전부. 글(사유·AI 한마디·고른 대화)은 결과 파일에 이미 들어 있는 것을 그대로 둔다.
   같은 함수를 관리자 화면의 '다시 분석'과 샘플 만들기가 같이 쓴다. */
import { analyze } from "./analyze.js";
import { STAT_AWARDS, statAward, abilities, span } from "./awards.js";
import { mask } from "./parse.js";

export const MSG_MAX = 260;
export function slim(m, by, redact, rawOk) {
  let x = m.text || ""; (redact || []).forEach(function (r) { x = x.split(r[0]).join(r[1]); });
  if (!rawOk) x = mask(x);
  x = x.replace(/ㅋ{13,}/g, function () { return "ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ"; });
  x = x.replace(/!{41,}/g, function (s) { return "!".repeat(40) + " (느낌표 " + s.length.toLocaleString("ko-KR") + "개, 이하 생략)"; });
  if (x.length > MSG_MAX) x = x.slice(0, MSG_MAX) + "… (이하 생략)";
  const o = { id: m.id, by: by, t: m.t, y: m.type }; if (m.type === "photo") o.x = ""; else o.x = x;
  return o;
}
export function rangeStat(msgs, people, t0, t1) {
  let n = 0, k = 0; const w = {};
  msgs.forEach(function (m) { const by = people[m.who]; if (!by || m.t < t0 || m.t > t1 || m.type === "system" || m.type === "notice") return; n++; w[by] = (w[by] || 0) + 1; if (/ㅋㅋ/.test(m.text)) k++; });
  return { n: n, laugh: n ? k / n : 0, people: Object.keys(w).sort(function (a, b) { return w[b] - w[a]; }) };
}
/* 레전드 지수: 메시지 수 40 + 웃음 비율 35 + 참여 인원 25 (사건끼리 비교, 재미용) */
export function legendIndex(list) {
  const mx = function (f) { return Math.max.apply(null, list.map(f).concat(1e-9)); }, a = mx(function (l) { return Math.sqrt(l.n); }), b = mx(function (l) { return l.laugh; }), c = mx(function (l) { return l.people.length; });
  list.forEach(function (l) { l.index = Math.round(40 * Math.sqrt(l.n) / a + 35 * l.laugh / b + 25 * l.people.length / c); });
}
export function dictStat(all, d, people, year) {
  const re = new RegExp(d.re), u = {}; let first = null, n = 0;
  all.forEach(function (m) {
    const by = people[m.who]; if (!by || !m.text || m.type === "notice" || m.type === "system" || m.text.length > 600) return;
    if (!re.test(m.text.replace(/@\S+/g, " "))) return;
    if (!first) first = { by: by, t: m.t };
    if (new Date(m.t).getUTCFullYear() === year) { n++; u[by] = (u[by] || 0) + 1; }
  });
  d.first = first; d.n = n; d.users = Object.keys(u).map(function (k) { return [k, u[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4);
}
/* data 를 새 대화로 다시 센다. 돌려주는 목록: 사람이 다시 확인해야 할 것 */
export function recompute(data, all) {
  const S = analyze(all, { year: data.year, people: data.people, names: data.names, hide: data.hide, noise: data.noise }), flags = [];
  const nick = function (id) { return (data.nick || {})[id] || id; };
  const old = {}; (data.awards || []).forEach(function (a) { old[a.id] = a; });
  data.stats = S; data.abil = abilities(S); data.period = { from: S.from, to: S.to };
  if (!data.months || !data.months.length) data.months = S.months.map(function (n, i) { return { m: i, title: i + 1 + "월의 기록", key: "기록", top: [], talk: [], quote: null, ai: "" }; });
  data.src = { from: all.length ? all[0].t : 0 };
  STAT_AWARDS.forEach(function (def) {
    const r = statAward(def, S), a = old[def.id]; if (!r) { if (a) a.off = true; return; }
    if (!a) { (data.awards = data.awards || []).push(Object.assign({ id: def.id, cat: def.cat, icon: def.icon, name: def.name, crit: def.crit, kind: "stat", est: def.est, reason: "", ai: "", talk: [] }, r)); return; }
    if (a.fixed) return;       /* 관리자가 수상자를 직접 정한 상 */
    if (a.win && a.win.join() !== r.win.join() && a.reason) { flags.push(["awards-" + a.id, "'" + a.name + "' 수상자가 " + a.win.map(nick).join("·") + "에서 " + r.win.map(nick).join("·") + "(으)로 바뀌었어요. 수상 사유와 근거 톡을 다시 확인해 주세요."]); a.stale = true; }
    a.noms = r.noms; a.win = r.win; a.crit = a.critEdited ? a.crit : def.crit;
  });
  (data.awards || []).forEach(function (a) {
    if (a.count) {          /* 특정 말을 세서 주는 상 */
      const re = new RegExp(a.count), c = {}; all.forEach(function (m) { const by = data.people[m.who]; if (by && re.test(m.text) && new Date(m.t).getUTCFullYear() === data.year) c[by] = (c[by] || 0) + 1; });
      a.noms = Object.keys(c).sort(function (x, y) { return c[y] - c[x]; }).slice(0, 3).map(function (k) { return { who: [k], v: c[k] + (a.unit || "번") }; });
    } else if (a.pair) {
      const l = Object.keys(S.pairs).sort(function (x, y) { return S.pairs[y].n - S.pairs[x].n; }), k = a.pair.slice().sort().join("|"), r = l.indexOf(k) + 1;
      a.stat = "주고받은 횟수 " + (S.pairs[k] ? S.pairs[k].n : 0).toLocaleString("ko-KR") + "번 · 전체 " + l.length + "쌍 중 " + r + "위";
    }
  });
  (data.dict || []).forEach(function (d) { if (d.re) dictStat(all, d, data.people, data.year); });
  (data.legends || []).forEach(function (l) { if (!l.spans) return; let n = 0, k = 0; const p = {};
    l.spans.forEach(function (s) { const r = rangeStat(all, data.people, s[0], s[1]); n += r.n; k += r.laugh * r.n; r.people.forEach(function (x) { p[x] = 1; }); });
    l.n = n; l.laugh = n ? k / n : 0; l.people = Object.keys(p); });
  if (data.legends && data.legends.length) legendIndex(data.legends);
  data.review = (data.review || []).concat(flags.map(function (f) { return { at: f[0], text: f[1], done: false }; }));
  return flags;
}
/* 새 연도의 빈 틀: 숫자와 통계 상은 바로 채워지고 글은 비어 있다 */
export function skeleton(year, people, nick) {
  return { v: 1, year: year, sample: false, people: people || {}, nick: nick || {}, names: {}, hide: [], noise: "", awards: [], months: [], quotes: [], boomers: [], members: {}, relations: [], dict: [], speech: {}, quiz: [], legends: [], ending: [], closing: [], review: [], hidden: [] };
}
export { span };
