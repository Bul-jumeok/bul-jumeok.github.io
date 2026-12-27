/* 타임캡슐: 12월 27일부터 1월 31일까지 쓰고, 그해 12월 27일에 다 같이 연다.
   여는 날 전에는 서버 규칙(firestore.rules 의 capsules)이 두목까지 포함해 아무에게도 내용을 주지 않는다. 화면은 봉인 여부만 안다. */
import { cutout, who } from "./wrapped/theme.js";
const H9 = 9 * 36e5, FIRST = 2027, MAXP = 3;
export function capPhase(now) { // 한국 시간 기준. w 쓰는 해, o 열린 해, s 잠긴 해
  const d = new Date(now + H9), y = d.getUTCFullYear(), md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  return md >= 1227 ? { w: y + 1, o: y } : md < 201 ? { w: y, o: y - 1 } : { s: y, o: y - 1 };
}
export const capOpenAt = function (y) { return Date.UTC(y, 11, 27) - H9; };
export function initCapsule(C) {
  const h = C.h, S = C.S, F = C.F, db = C.db, toast = C.toast, render = C.render, go = C.go;
  const T = { y: 0, seals: {}, state: "", off: null, edit: false, busy: false, open: {}, pick: null, cut: {}, clear: null, rules: null };
  const now = function () { return C.now ? C.now() : Date.now(); };
  const phase = function () { return capPhase(now()); }, crew = function () { return S.members.filter(function (m) { return !m.guest; }); };
  const dday = function (y) { return Math.max(0, Math.ceil((capOpenAt(y) - now()) / 864e5)); };
  const KEY = function (y, k) { return "cap-" + y + "-" + k; };
  const save = function (y) { try { const o = {}; Object.keys(S.drafts).forEach(function (k) { if (k.indexOf("cap-" + y + "-") === 0 && S.drafts[k]) o[k] = S.drafts[k]; }); if (Object.keys(o).length) localStorage.setItem("bf-cap-" + y, JSON.stringify(o)); else localStorage.removeItem("bf-cap-" + y); } catch (e) {} };
  const wipe = function (y) { Object.keys(S.drafts).forEach(function (k) { if (k.indexOf("cap-" + y + "-") === 0) delete S.drafts[k]; }); save(y); };
  function watch() {
    const p = phase(), y = p.w || p.s; if (T.y === y) return;
    if (T.off) T.off(); T.y = y; T.seals = {}; T.state = ""; T.edit = false;
    try { Object.assign(S.drafts, JSON.parse(localStorage.getItem("bf-cap-" + y) || "{}")); } catch (e) {}
    T.off = F.onSnapshot(F.collection(db, "capsules", String(y), "seals"), function (q) { const o = {}; q.docs.forEach(function (d) { o[d.id] = d.data(); }); T.seals = o; T.state = "ok"; render(); }, function (e) { T.state = e.code === "permission-denied" ? "norules" : "err"; render(); });
  }
  function face(m, on) {
    const i = crew().indexOf(m), c = who(i), src = C.safePhoto(m.photo), b = h("span", { class: "tc-face" + (on === false ? " no" : ""), style: on === false ? null : "background:" + c[0] + ";color:" + c[1] });
    if (!src) { b.textContent = m.nick.slice(0, 1); return b; }
    const im = h("img", { alt: "", src: T.cut[m.id] && T.cut[m.id][0] === src ? T.cut[m.id][1] : src }); b.appendChild(im);
    if (!T.cut[m.id] || T.cut[m.id][0] !== src) cutout(src).then(function (u) { T.cut[m.id] = [src, u]; im.src = u; });
    return b;
  }
  const count = function () { return crew().filter(function (m) { return T.seals[m.id]; }).length; };
  /* ---------- 본부 화면 버튼 ---------- */
  function entry() {
    watch(); const p = phase(), me = C.me(), y = p.w || p.s;
    if (p.o >= FIRST && p.w) return card(p.o, "봉인 해제! 작년에 쓴 다짐, 지켰는지 확인하기", "capsule-" + p.o);
    if (T.state === "norules" ? !C.isBoss() : T.state !== "ok" || (p.s && !count())) return null;
    return card(y, T.state === "norules" ? "두목에게만 보여요 · 규칙을 붙여넣으면 열려요" : p.s ? count() + "명 봉인 완료 · 개봉까지 " + dday(y) + "일" : me && !T.seals[me.id] ? "새해 다짐 봉인하기 · " + count() + "/" + crew().length + "명 완료" : count() + "/" + crew().length + "명 봉인 완료 · 1월 31일 마감", "capsule");
  }
  function card(y, sub, to) { return h("button", { type: "button", class: "px-win gc-event cap-entry", onclick: function () { go(to); } }, h("span", { class: "gc-event-ico", "aria-hidden": "true", text: "⏳" }), h("span", null, h("b", { text: y + " 타임캡슐" }), h("small", { text: sub })), h("span", { class: "arr", text: "→" })); }
  function cover(y, sub, right) { return h("div", { class: "tc-cover" }, h("p", { class: "tc-eye" }, h("span", { text: "불주먹조직 비밀본부" }), h("span", { text: right })), h("p", { class: "tc-year", text: y }), h("h2", { text: "타임캡슐" }), h("p", { class: "tc-sub", text: sub })); }
  const back = function () { return h("button", { class: "back", type: "button", onclick: function () { go("hq"); }, text: "본부" }); };
  const page = function () { return h.apply(null, ["section", { class: "screen" }, back(), h.apply(null, ["div", { class: "tc" }].concat([].slice.call(arguments)))]); };
  function board(y, w) {
    const l = crew(), no = l.filter(function (m) { return !T.seals[m.id]; });
    return h("div", { class: "tc-sec peri" }, h("h3", { text: l.length + "명 중 " + count() + "명 봉인" }),
      h("ul", { class: "tc-board" }, l.map(function (m) { const s = T.seals[m.id]; return h("li", null, face(m, !!s), h("b", { text: m.nick }), h("small", { text: s ? "봉인" : w ? "아직" : "불참" })); })),
      w && no.length ? h("button", { type: "button", class: "tc-btn line", text: "아직 안 쓴 사람 재촉하기", onclick: async function () {
        const t = "📮 " + y + " 타임캡슐 독촉장\n아직 안 쓴 사람: " + no.map(function (m) { return m.nick; }).join(", ") + "\n1월 31일이 지나면 못 써요. 개봉은 " + y + "년 12월 27일!\n" + location.origin + location.pathname + "#capsule";
        try { await navigator.clipboard.writeText(t); toast("독촉장을 복사했어요. 단톡방에 붙여넣어 주세요!"); } catch (e) { window.prompt("이 글을 복사해 주세요", t); } } }) : null);
  }
  /* ---------- 쓰기 ---------- */
  function field(tag, y, k, a) { const id = KEY(y, k), el = C.draft(tag, id, a); el.addEventListener("input", function () { save(y); }); return el; }
  const val = function (y, k) { return String(S.drafts[KEY(y, k)] || "").trim(); };
  function form(y, me) {
    const others = crew().filter(function (m) { return m.id !== me.id; }), old = !!T.seals[me.id];
    const f = h("form", { novalidate: true },
      h("div", { class: "tc-sec" }, h("h3", { text: "1. 새해 다짐" }), h("p", { text: "개봉하는 날 조직원들이 지켰는지 판결해요. 하나만 써도 돼요." }),
        [0, 1, 2].map(function (i) { return field("input", y, "p" + i, { type: "text", maxlength: "60", autocomplete: "off", "aria-label": "다짐 " + (i + 1), placeholder: ["예: 금연 7일 넘기기", "두 번째 다짐 (안 써도 돼요)", "세 번째 다짐 (안 써도 돼요)"][i] }); })),
      h("div", { class: "tc-sec blush" }, h("h3", { text: "2. " + y + "년 끝의 나에게" }), h("p", { text: "개봉하는 날 다른 조직원도 함께 읽어요." }), field("textarea", y, "note", { rows: "5", maxlength: "500", "aria-label": "내년의 나에게", placeholder: "잘 살아 있냐…" })),
      h("div", { class: "tc-sec" }, h("h3", { text: "3. 조직원 예언" }), h("p", { text: "올해 이 사람에게 생길 일을 맞혀보세요. 한 명 이상 써주세요." }),
        others.map(function (m) { return h("label", { class: "tc-guess" }, face(m), h("span", null, h("b", { text: m.nick }), field("input", y, "g-" + m.id, { type: "text", maxlength: "80", autocomplete: "off", placeholder: m.nick + "의 " + y + "년은…" }))); })),
      h("div", { class: "tc-sec ruby" }, h("p", { text: "봉인하면 " + y + "년 12월 27일까지 아무도 못 읽어요. 두목도 못 봐요. 1월 31일까지는 이 기기에서 고칠 수 있어요." }),
        h("button", { type: "submit", class: "tc-btn", disabled: T.busy || !S.user, text: T.busy ? "봉인하는 중…" : old ? "고친 내용으로 다시 봉인하기" : "봉인하기" }),
        old ? h("button", { type: "button", class: "tc-btn line", text: "고치지 않고 닫기", onclick: function () { T.edit = false; wipe(y); render(); } }) : null));
    f.addEventListener("submit", async function (e) {
      e.preventDefault(); if (T.busy) return;
      const p = [0, 1, 2].map(function (i) { return val(y, "p" + i); }).filter(Boolean).slice(0, MAXP), note = val(y, "note"), g = {}; others.forEach(function (m) { const v = val(y, "g-" + m.id); if (v) g[m.id] = v; });
      const miss = !p.length ? ["p0", "새해 다짐을 하나 이상 써주세요."] : !note ? ["note", "내년의 나에게 한마디를 써주세요."] : !Object.keys(g).length ? ["g-" + (others[0] || {}).id, "조직원 예언을 한 명 이상 써주세요."] : null;
      if (miss && (others.length || miss[0] === "p0" || miss[0] === "note")) { toast(miss[1]); const el = document.getElementById(KEY(y, miss[0])); if (el) el.focus(); return; }
      T.busy = true; render();
      try {
        const b = F.writeBatch(db), u = C.uid(), at = F.serverTimestamp(); b.set(F.doc(db, "capsules", String(y), "letters", me.id), { uid: u, p: p, note: note, g: g, at: at }); b.set(F.doc(db, "capsules", String(y), "seals", me.id), { uid: u, at: at });
        await b.commit(); T.edit = false; wipe(y); C.sfx("ding"); toast("봉인했어요! " + y + "년 12월 27일에 만나요."); window.scrollTo(0, 0);
      } catch (er) { toast(er.code === "permission-denied" ? "봉인하지 못했어요. 이미 다른 기기에서 쓴 캡슐이 있거나 마감됐어요." : "봉인하지 못했어요. 쓴 글은 남아 있으니 잠시 뒤 다시 눌러주세요."); }
      T.busy = false; render();
    });
    return f;
  }
  async function reopen(y, me) {
    try { const d = await F.getDoc(F.doc(db, "capsules", String(y), "letters", me.id)), x = d.data(); wipe(y); x.p.forEach(function (t, i) { S.drafts[KEY(y, "p" + i)] = t; }); S.drafts[KEY(y, "note")] = x.note; Object.keys(x.g).forEach(function (k) { S.drafts[KEY(y, "g-" + k)] = x.g[k]; }); T.edit = true; render(); }
    catch (e) { toast("캡슐을 꺼내지 못했어요. 인터넷을 확인해 주세요."); }
  }
  function sealed(y, me) {
    const mine = T.seals[me.id].uid === C.uid();
    return h("div", { class: "tc-sec blush tc-done" }, h("div", { class: "tc-env", "aria-hidden": "true" }, h("i", { text: "봉인" })), h("h3", { text: me.nick + "의 캡슐은 봉인됐어요" }),
      h("p", { text: mine ? "1월 31일까지는 꺼내서 고칠 수 있어요." : "다른 기기나 브라우저에서 봉인한 캡슐이에요. 고치려면 그 기기로 들어와 주세요. 본인이 쓴 게 아니라면 두목에게 비워달라고 하세요." }),
      mine ? h("button", { type: "button", class: "tc-btn", text: "꺼내서 고치기", onclick: function () { reopen(y, me); } }) : null);
  }
  function bossTools(y) {
    const l = crew().filter(function (m) { return T.seals[m.id]; }); if (!C.isBoss() || !l.length) return null;
    return h("details", { class: "tc-sec tc-boss" }, h("summary", { text: "두목 전용: 캡슐 비우기" }), h("p", { text: "누가 이름을 잘못 골라 썼거나 기기를 바꿨을 때 쓰세요. 내용은 두목에게도 보이지 않고, 비우면 되돌릴 수 없어요." }),
      l.map(function (m) { return h("div", { class: "tc-line" }, h("b", { text: m.nick }), T.clear === m.id ? h("span", null, h("button", { type: "button", class: "tc-btn sm line", text: "취소", onclick: function () { T.clear = null; render(); } }), h("button", { type: "button", class: "tc-btn sm", text: "정말 비우기", onclick: async function () {
        try { const b = F.writeBatch(db); b.delete(F.doc(db, "capsules", String(y), "letters", m.id)); b.delete(F.doc(db, "capsules", String(y), "seals", m.id)); await b.commit(); toast(m.nick + "의 캡슐을 비웠어요."); } catch (e) { toast(C.errText(e)); } T.clear = null; render(); } })) : h("button", { type: "button", class: "tc-btn sm line", text: "비우기", onclick: function () { T.clear = m.id; render(); } })); }));
  }
  /* 서버 규칙을 아직 안 붙여넣었을 때 두목에게만 보이는 안내 */
  function setup(y) {
    if (T.rules == null) { T.rules = ""; fetch("firestore.rules?t=" + Date.now()).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { T.rules = t.indexOf("/capsules/") > 0 ? t : ""; render(); }).catch(function () {}); }
    return page(cover(y, "아직 준비 중이에요", "두목 전용"), h("div", { class: "tc-sec" }, h("h3", { text: "규칙을 한 번만 붙여넣어 주세요" }), h("p", { text: "여는 날 전에는 두목도 못 읽게 서버를 잠그는 규칙이에요." }),
      h("ol", { class: "tc-steps" }, h("li", { text: "아래 '규칙 복사'를 누르기" }), h("li", { text: "'규칙 화면 열기'로 가서 있던 글을 전부 지우고 붙여넣기" }), h("li", { text: "오른쪽 위 '게시' 누르기" }), h("li", { text: "여기로 돌아와 새로고침" })),
      h("button", { type: "button", class: "tc-btn", disabled: !T.rules, text: T.rules ? "규칙 복사" : "규칙을 불러오는 중…", onclick: async function () { try { await navigator.clipboard.writeText(T.rules); toast("규칙을 복사했어요."); } catch (e) { toast("복사가 막혀 있어요. 다른 브라우저로 열어주세요."); } } }),
      h("a", { class: "tc-btn line", href: C.rulesUrl, target: "_blank", rel: "noopener", text: "규칙 화면 열기" })));
  }
  /* ---------- 개봉 ---------- */
  function loadOpen(y) {
    if (T.open[y]) return T.open[y]; const o = T.open[y] = { l: null, v: {}, err: false };
    F.getDocs(F.collection(db, "capsules", String(y), "letters")).then(function (q) { o.l = {}; q.docs.forEach(function (d) { o.l[d.id] = d.data(); }); render(); }, function () { o.err = true; render(); });
    F.onSnapshot(F.collection(db, "rooms", "capsule-" + y, "live"), function (q) { const v = {}; q.docs.forEach(function (d) { const x = d.data(); if (x.v) v[x.m] = Object.assign(v[x.m] || {}, x.v); }); o.v = v; render(); }, function () {});
    return o;
  }
  function tally(o, id) { let a = 0, b = 0; Object.keys(o.v).forEach(function (m) { if (C.isCrew(m) && o.v[m][id] === true) a++; else if (C.isCrew(m) && o.v[m][id] === false) b++; }); return [a, b]; }
  function votes(y, o, id, yes, no) {
    const me = C.me(), t = tally(o, id), mine = me && o.v[me.id] ? o.v[me.id][id] : null, set = async function (x) {
      if (!me) { toast("조직원만 판결할 수 있어요."); return; }
      try { await F.setDoc(F.doc(db, "rooms", "capsule-" + y, "live", C.uid() + "-" + me.id), { uid: C.uid(), m: me.id, v: { [id]: x } }, { merge: true }); C.sfx("click"); } catch (e) { toast(C.errText(e)); } };
    const b = function (x, label, n) { return h("button", { type: "button", class: "tc-vote" + (mine === x ? " on" : ""), "aria-pressed": mine === x ? "true" : "false", onclick: function () { set(x); } }, label + " ", h("b", { text: String(n) })); };
    return h("div", { class: "tc-votes" }, b(true, yes, t[0]), b(false, no, t[1]), t[0] + t[1] > 1 && t[0] !== t[1] ? h("em", { text: t[0] > t[1] ? yes : no }) : null);
  }
  function opened(y) {
    if (now() < capOpenAt(y)) return page(cover(y, "아직 열 수 없어요", "D-" + dday(y)));
    const o = loadOpen(y), p = phase(), next = p.w && p.w !== y ? h("button", { type: "button", class: "tc-btn", text: p.w + " 타임캡슐 쓰러 가기", onclick: function () { go("capsule"); } }) : null;
    if (!o.l) return page(cover(y, o.err ? "캡슐을 불러오지 못했어요. 새로고침해 주세요." : "캡슐을 여는 중…", "개봉"));
    const l = crew().filter(function (m) { return o.l[m.id]; }); if (!l.length) return page(cover(y, "이 해에는 묻어둔 캡슐이 없어요", "개봉"), next ? h("div", { class: "tc-sec" }, next) : null);
    const m = l.filter(function (x) { return x.id === T.pick; })[0] || l[0], x = o.l[m.id], about = l.filter(function (w) { return w.id !== m.id && (o.l[w.id].g || {})[m.id]; });
    let kept = 0, all = 0; l.forEach(function (w) { o.l[w.id].p.forEach(function (_, i) { const t = tally(o, w.id + "_p" + i); all++; if (t[0] > t[1]) kept++; }); });
    return page(cover(y, "다짐 " + all + "개 중 " + kept + "개 지킴 판결", "봉인 해제"),
      h("div", { class: "tc-sec peri" }, h("div", { class: "tc-board pick" }, l.map(function (w) { return h("button", { type: "button", "aria-pressed": w === m ? "true" : "false", onclick: function () { T.pick = w.id; C.sfx("pop"); render(); } }, face(w), h("b", { text: w.nick })); }))),
      h("div", { class: "tc-sec" }, h("h3", { text: m.nick + "의 다짐" }), x.p.map(function (t, i) { return h("div", { class: "tc-item" }, h("p", { class: "tc-big", text: t }), votes(y, o, m.id + "_p" + i, "지켰다", "못 지켰다")); })),
      h("div", { class: "tc-sec blush" }, h("h3", { text: "1년 전 " + m.nick + "의 편지" }), h("p", { class: "tc-letter", text: x.note })),
      about.length ? h("div", { class: "tc-sec" }, h("h3", { text: m.nick + "에 대한 예언" }), about.map(function (w) { return h("div", { class: "tc-item" }, h("div", { class: "tc-from" }, face(w), h("b", { text: w.nick })), h("p", { class: "tc-big", text: o.l[w.id].g[m.id] }), votes(y, o, w.id + "_g_" + m.id, "적중", "빗나감")); })) : null,
      next ? h("div", { class: "tc-sec ruby" }, next) : null);
  }
  function screen(yr) {
    watch(); if (yr) return opened(+yr);
    const p = phase(), y = p.w || p.s, me = C.me();
    if (T.state === "norules") return C.isBoss() ? setup(y) : page(cover(y, "아직 준비 중이에요", "D-" + dday(y)));
    if (T.state !== "ok") return page(cover(y, T.state === "err" ? "불러오지 못했어요. 새로고침해 주세요." : "불러오는 중…", "D-" + dday(y)));
    return page(cover(y, y + "년 12월 27일에 다 같이 열어요", "D-" + dday(y)), board(y, !!p.w),
      p.s ? h("div", { class: "tc-sec" }, h("p", { text: "1월 31일에 마감했어요. 개봉일까지 두목도 못 봐요." })) : !me ? h("div", { class: "tc-sec" }, h("p", { text: "타임캡슐은 조직원만 쓸 수 있어요." })) : T.seals[me.id] && !T.edit ? sealed(y, me) : form(y, me),
      p.w ? bossTools(y) : null, p.o >= FIRST ? h("div", { class: "tc-sec" }, h("button", { type: "button", class: "tc-btn line", text: p.o + " 타임캡슐 다시 보기", onclick: function () { go("capsule-" + p.o); } })) : null);
  }
  return { entry: entry, screen: screen, T: T };
}
