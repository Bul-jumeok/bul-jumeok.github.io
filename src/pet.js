import { petSvg } from "./petart.js";
import { OMENS, CURE, omenOf, starOf, readOmen, fateOf } from "./petomen.js";
import { EAT } from "./petsfx.js";
import { SLOTS, tidy, slotOf, mineOf, dreamOf, dreamText, plays, loves, joyOf, joyLv, JOYS, initPlay } from "./petplay.js";
/* 본부 마스코트: 일곱 명이 같이 키운다.
   저장하는 건 '누가 며칠에 무엇을 먹였나' 뿐이고(rooms/pet/live/{uid}-{조직원}), 나이·기분·가출은 모든 기기가 petSim 으로 똑같이 계산한다. */
/* [그림, 이름, 혼잣말 셋]. 저장된 기록이 순서 번호를 쓰니 새 음식은 맨 뒤에만 더한다. 혼잣말은 여러 음식에 걸치게 애매하게 */
export const FOODS = [
  ["🍖", "고기", ["뒤집는 타이밍이 생명이야", "옷에 냄새 배는 건 각오했어", "집게 든 사람이 오늘의 대장"]],
  ["🌶️", "떡볶이", ["땀 좀 흘리고 싶은 날이야", "국물까지 싹 긁어야 끝나", "하굣길 생각이 나네"]],
  ["🎂", "케이크", ["자를 때가 제일 긴장돼", "눈 감고 시작해야 할 것 같아", "누가 한 살 더 먹나 봐"]],
  ["🍜", "라면", ["기다리는 시간이 제일 길어", "밤에 먹으면 내일 얼굴이 두 배", "뚜껑이 접시가 되는 날"]],
  ["🐟", "붕어빵", ["어디부터 먹을지 싸움 난다", "주머니에 현금 있어?", "추워야 나타나는 녀석이 있어"]],
  ["🍉", "수박", ["두드려 보고 골라야 해", "멀리 뱉기 대회 하자", "여름 냄새가 그리워"]],
  ["🍙", "주먹밥", ["손에 쥐는 맛이 있지", "소풍 가고 싶다", "한 입 먹기 전엔 속을 몰라"]],
  ["🍗", "치킨", ["두 개뿐이라 싸움 나겠는데", "오늘 경기 있는 날 아니야?", "반으로 나누면 평화가 와"]],
  ["🍕", "피자", ["마지막 하나가 제일 어색해", "끝부분 남기는 사람 꼭 있더라", "동그란데 네모난 데서 나와"]],
  ["🍣", "초밥", ["빙글빙글 도는 걸 보고 싶어", "코가 찡해야 제대로지", "접시 색깔이 무서워"]],
  ["🍦", "아이스크림", ["서두르지 않으면 사라져", "머리가 띵할 때까지", "한 바퀴 돌려가며 공략해"]],
  ["🍠", "고구마", ["답답한데 자꾸 생각나", "겉은 까만데 속은 노래", "목이 좀 막혀도 괜찮아"]],
  ["🥟", "만두", ["속을 알 수가 없네", "옆구리 터지면 슬퍼", "설날이 코앞이잖아"]],
  ["🍔", "햄버거", ["입을 최대한 크게 벌려 봐", "층층이 쌓인 걸 무너뜨리고 싶어", "혼자는 외로우니 세트로 가자"]],
  ["☕", "커피", ["오늘은 눈을 좀 떠야겠어", "쓴맛을 아는 나이가 됐어", "얼어 죽어도 차가운 걸로"]],
  ["🍛", "카레", ["어제 것이 더 맛있대", "흰옷 입고 오지 마", "노란 게 당겨"]]
];
export const STAGES = [["알", 0], ["불씨", 0], ["꼬마불", 15], ["행동대원", 50], ["부두목", 130], ["전설의 불주먹", 365]];
export const FEAST = 6; // 이만큼 오면 스페셜: 푸른 불꽃 + 놀아주지 않아도 기분 최고
export const WAKE = 7; // 밤 12시부터 이 시각까지 잔다. 일어날 때 꿈과 해몽이 공개된다
export const NEED = 3; // 하루에 이만큼은 와야 안 굶은 날
export const FREE = ["르네모"]; // 깍두기: 굶김 순위에서는 빠지지만, 가출하면 뽑힌 한 명과 함께 책임진다
export const dayOf = function (ms) { return Math.floor((ms + 9 * 36e5) / 864e5); };
function mixDay(d) { let x = Math.imul(d ^ 0x5bd1e995, 0x9e3779b1); x = Math.imul(x ^ x >>> 15, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0; }
export function craving(day) { return mixDay(day) % FOODS.length; }
export function hint(day) { return FOODS[craving(day)][2][(mixDay(day) >>> 8) % 3]; }
export function petSim(docs, today, crew, free) {
  const duty = crew.filter(function (m) { return !free || free.indexOf(m) < 0; });
  const by = {}, r = { state: "none", exp: 0, runs: [], feeds: {}, fed: {}, last: {}, today: {}, by: by, missed: 0, callers: [], warm: [], stage: 0, next: 0 };
  docs.forEach(function (x) { if (crew.indexOf(x.m) < 0 || !x.d) return; Object.keys(x.d).forEach(function (k) { const d = +k; if (d > today || !(x.d[k] >= 0 && x.d[k] < FOODS.length)) return; (by[d] = by[d] || {})[x.m] = x.d[k]; }); });
  const days = Object.keys(by).map(Number).sort(function (a, b) { return a - b; }); if (!days.length) return r;
  r.first = days[0]; let egg = true, warm = {}, away = null;
  for (let t = r.first; t <= today; t++) {
    const f = by[t] || {}, who = Object.keys(f);
    who.forEach(function (m) { r.exp += f[m] === craving(t) ? 2 : 1; r.feeds[m] = (r.feeds[m] || 0) + 1; r.last[m] = t; });
    if (egg) { who.forEach(function (m) { warm[m] = 1; }); if (Object.keys(warm).length >= 3 || t > r.first) { egg = false; r.born = t; } else continue; }
    if (away) {
      if (who.length) { away.days++; who.forEach(function (m) { away.who[m] = 1; }); }
      if (Object.keys(away.who).length >= 3 || away.days >= 2) { away.run.to = t; away.run.by = Object.keys(away.who); away = null; r.missed = 0; }
      continue;
    }
    if (who.length >= NEED) r.missed = 0; else if (t < today) r.missed++;
    if (r.missed >= 2) { // 이틀 연속 굶으면(NEED명 미만) 다음 날 집을 나간다. 책임자는 가장 오래 안 온 한 명(같으면 밥을 적게 준 사람, 그래도 같으면 제비뽑기)과 깍두기. 굶은 이틀 다 밥을 챙긴 깍두기는 뺀다
      const gap = function (m) { return t - (r.last[m] || r.first - 1); }, lot = function (m) { return mixDay(t * 16 + crew.slice().sort().indexOf(m)); };
      const one = duty.slice().sort(function (a, b) { return gap(b) - gap(a) || (r.feeds[a] || 0) - (r.feeds[b] || 0) || lot(a) - lot(b); })[0], extra = crew.filter(function (m) { return duty.indexOf(m) < 0 && !(f[m] != null && (by[t - 1] || {})[m] != null); });
      const run = { from: t + 1, to: null, blame: [one].concat(extra), gap: gap(one) }; r.runs.push(run); away = { run: run, who: {}, days: 0 };
    }
  }
  r.today = by[today] || {}; const n = Object.keys(r.today).length; r.warm = Object.keys(warm); r.callers = away ? Object.keys(away.who) : [];
  r.state = egg ? "egg" : away ? "away" : n >= NEED ? "fire" : n > 1 ? "two" : n ? "one" : r.missed ? "sulk" : "hungry"; r.n = n;
  let s = 1; STAGES.forEach(function (x, i) { if (i && r.exp >= x[1]) s = i; }); r.stage = egg ? 0 : s; r.next = STAGES[r.stage + 1] && !egg ? STAGES[r.stage + 1][1] - r.exp : 0;
  r.total = today - r.first + (n ? 1 : 0); crew.forEach(function (m) { const c = r.feeds[m] || 0, tot = today - r.first + (r.today[m] != null ? 1 : 0); r.fed[m] = { n: c, miss: Math.max(0, tot - c) }; });
  return r;
}
export function petName(docs, crew) { // 가장 많이 고른 이름, 같으면 먼저 나온 이름
  const c = {}; docs.forEach(function (x) { if (!x.name || crew.indexOf(x.m) < 0) return; const k = c[x.name] = c[x.name] || { who: {}, at: Infinity }; k.who[x.m] = 1; k.at = Math.min(k.at, x.nt || 0); });
  return Object.keys(c).map(function (n) { return { name: n, who: Object.keys(c[n].who), at: c[n].at }; }).sort(function (a, b) { return b.who.length - a.who.length || a.at - b.at; });
}
const SAY = {
  hungry: ["꼬르륵… 들었어? 내 배야.", "밥 줄 사람 손!", "어제는 어제고 오늘은 오늘이지.", "나 배고프면 불 꺼진다?", "냉장고 문 소리 나면 깨워줘."],
  one: ["한 명 왔네… 두 명만 더 오면 안 되나?", "간에 기별도 안 가…", "불씨가 간당간당해…", "두 숟갈째는 누가 줄 거야?"],
  fire: ["으아아아 힘이 넘친다!!!", "오늘 나 못 말린다!", "지금이면 전국 제패도 가능해.", "이게 바로 불주먹이다!!", "불은 물로 끄면 되지만, 지금 난 아무도 못 꺼."],
  feast: ["푸른 불꽃이다!!! 이게 진짜 불주먹이야!", "여섯 명이나 왔어… 나 울어도 돼?", "이 조직에 뼈를 묻겠습니다!!!", "배도 마음도 꽉 찼다!!!", "불은 파란색이 제일 뜨거운 거 알지?"],
  all: ["전원 다 왔어!!! 한 명도 안 빠졌어!", "일곱 명 전부라니… 나 진짜 울어.", "전원 출석! 이게 우리 조직이지!!!", "오늘은 빈자리가 없네. 최고의 날이다!", "모두가 왔어! 단체 사진 찍어야 되는 거 아냐?"],
  two: ["딱 한 명! 딱 한 명만 더!", "거의 다 찼는데… 아깝다.", "세 번째는 누구야? 기다리고 있어.", "여기서 멈추면 굶은 걸로 쳐. 진짜야.", "한 입만 더…"],
  sulk: ["…말 걸지 마.", "어제 밥 모자랐던 거 다 기억해.", "짐 싸는 중이야. 보지 마.", "일곱 명이나 있는데. 일곱 명."],
  sleep: ["zzz… 두목… 월급…", "zzz… 치킨…", "(주먹을 쥔 채 자고 있다)"], egg: ["(안에서 콩콩 소리가 난다)", "(따뜻하다)", "(방금 움직였다!)"]
};
export function initPet(C) {
  const h = C.h, S = C.S, F = C.F, db = C.db, toast = C.toast, render = C.render;
  const T = { docs: [], state: "", off: null, eat: null, tick: null, fix: 0, say: 0, pats: 0, busy: false, naming: false };
  const now = function () { return C.now ? C.now() : Date.now(); }, crew = function () { return S.members.filter(function (m) { return !m.guest; }); }, ids = function () { return crew().map(function (m) { return m.id; }); };
  const nick = function (id) { const m = crew().filter(function (x) { return x.id === id; })[0]; return m ? m.nick : "?"; }, names = function (l) { return l.length > 1 && l.length === crew().filter(function (m) { return FREE.indexOf(m.nick) < 0; }).length && !l.some(function (i) { return FREE.indexOf(nick(i)) >= 0; }) ? "깍두기 빼고 전원" : l.length === crew().length ? "전원" : l.map(nick).join(", "); };
  const date = function (d) { const x = new Date(d * 864e5); return x.getUTCMonth() + 1 + "월 " + x.getUTCDate() + "일"; };
  function watch() { if (T.off) return; T.off = F.onSnapshot(F.collection(db, "rooms", "pet", "live"), function (q) { T.docs = q.docs.map(function (d) { return d.data(); }); T.state = "ok"; render(); }, function () { T.state = "err"; T.off = null; }); }
  const JOY = [["나랑 놀아준 거 안 잊을게.", "오늘 좀 재밌는데?", "한 판 더 안 할래?"], ["으하하하 신난다!!", "오늘 최고야. 너희가 최고야!", "춤이 절로 나온다~", "밥 안 먹어도 배부… 아니 밥은 줘."], ["꺄아아아아 너무 좋아!!!!!", "나 지금 날 수 있을 것 같아!!!", "불주먹조직 영원하라!!!", "오늘을 기념일로 정하자!!!"]];
  const more = function (n) { return n === NEED - 1 ? "한 명만 더" : "두 명 더"; };
  const lv = function (r) { return r.feast ? 3 : joyLv(r.joy.length); };
  const lineOf = function (r) { if (r.mood === "sleep" && T.say % 2 === 0 && mutter(r)) return mutter(r); if (r.om && T.say % 4 === 0 && ["sulk", "sleep"].indexOf(r.mood) < 0) { const l = OMENS[r.om].say; return l[(T.say / 4 + r.day) % l.length]; } const k = T.say, happy = lv(r) && (["hungry", "one", "two", "fire"].indexOf(r.mood) >= 0 || r.mood === "feast" && joyLv(r.joy.length) > 2) && k % 3 !== 0, l = r.mood === "sulk" && lv(r) > 1 ? ["…놀아준 건 고마운데 밥은?", "조금은 풀렸어. 조금은."] : happy ? JOY[lv(r) - 1] : SAY[r.state === "none" ? "egg" : r.mood === "feast" && r.full ? "all" : r.mood] || [""]; return l[(k + r.day) % l.length]; };
  function info() { const t = dayOf(now()), g = ids(), fr = crew().filter(function (m) { return FREE.indexOf(m.nick) >= 0; }).map(function (m) { return m.id; }), r = petSim(T.docs, t, g, fr), l = petName(T.docs, g), hr = new Date(now() + 9 * 36e5).getUTCHours(); r.day = t; r.free = fr; r.names = l; r.joy = joyOf(T.docs, t, g); r.feast = r.state === "fire" && r.n >= FEAST; r.full = r.feast && r.n >= g.length; r.name = l.length ? l[0].name : ""; r.night = hr < WAKE; r.shown = t - (r.night ? 2 : 1); wake(hr); r.mood = r.night && ["hungry", "one", "two", "fire"].indexOf(r.state) >= 0 ? "sleep" : r.feast ? "feast" : r.state; omen(r, g); return r; }
  /* 보고 있는 동안 자정이나 기상 시각이 되면 화면을 새로 그린다 */
  function wake(hr) { if (T.tick) return; const t = now() + 9 * 36e5, end = Math.floor(t / 864e5) * 864e5 + (hr < WAKE ? WAKE : 24) * 36e5; T.tick = setTimeout(function () { T.tick = null; render(); }, end - t + 500); }
  /* 잠꼬대: 아침에 공개될 꿈에서 하룻밤에 딱 한 대목만 흘린다 */
  function mutter(r) { const p = dreamOf(T.docs, r.day - 1, ids()), l = p.parts.filter(function (x) { return x.by; }); return l.length ? "음냐… " + l[r.day * 7 % l.length].x + "… zzz" : ""; }
  /* 어젯밤 꿈이 있으면 오늘 하루 해몽 효과. 악몽은 세 명이 놀아주거나 스페셜이면 풀린다 */
  function omen(r, g) { r.om = ""; r.omen = ""; if (r.night || ["none", "egg", "away"].indexOf(r.state) >= 0 || !dreamOf(T.docs, r.day - 1, g).who.length) return; r.omen = omenOf(r.day - 1); r.cured = r.omen === "scare" && (r.joy.length >= CURE || r.feast); r.om = r.cured ? "" : r.omen; }
  function art(stage, mood, cls, label, joy, om) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 64 80"); s.setAttribute("shape-rendering", "crispEdges"); s.setAttribute("class", "pet-svg " + (cls || "")); if (label) { s.setAttribute("role", "img"); s.setAttribute("aria-label", label); } else s.setAttribute("aria-hidden", "true"); s.innerHTML = petSvg(stage, mood, joy, om); return s; }
  const P = initPlay({ h: h, render: render, sfx: C.sfx, art: art });
  const write = function (o) { const me = C.me(); return F.setDoc(F.doc(db, "rooms", "pet", "live", C.uid() + "-" + me.id), Object.assign({ uid: C.uid(), m: me.id }, o), { merge: true }); };
  const seen = function (d) { try { if (d != null) localStorage.setItem("bf-dream", d); return +localStorage.getItem("bf-dream") || 0; } catch (e) { return 0; } };
  const title = function (r) { return r.name || "본부 마스코트"; };
  function status(r) { const n = Object.keys(r.today).length; if (r.mood === "sleep") return "쿨쿨 자는 중 · 아침 " + WAKE + "시에 일어나요" + (n ? " · 오늘 " + n + "명이 밥 줬어요" : ""); return { none: "본부 앞에 수상한 알이 놓여 있어요", egg: "알이 따뜻해지는 중 · " + r.warm.length + "/3명", hungry: "배고파해요 · 오늘 아직 아무도 밥을 안 줬어요", one: r.missed ? "아직 삐져 있어요 · 두 명 더 오면 풀려요" : "간에 기별도 안 가요 · 두 명 더 오면 안 굶어요", two: r.missed ? "아직 삐져 있어요 · 한 명만 더 오면 풀려요" : "거의 다 왔어요 · 한 명만 더 오면 안 굶어요", fire: r.full ? "스페셜! 푸른 불꽃 · 오늘 전원이 밥 줬어요" : (r.feast ? "스페셜! 푸른 불꽃 · 오늘 " : "기운이 활활! · 오늘 ") + n + "명이 밥 줬어요", sulk: "삐졌어요! 오늘 세 명이 안 오면 가출해요", away: "가출했어요… 찾으러 가기" }[r.state]; }
  function entry() {
    watch(); if (T.state !== "ok") return null; const r = info();
    return h("button", { type: "button", class: "px-win gc-event pet-entry", onclick: function () { C.sfx(r.state === "away" ? "petBye" : "petVoice", r.mood); C.go("pet"); } }, r.state === "away" ? h("span", { class: "gc-event-ico", "aria-hidden": "true", text: "🏚️" }) : art(r.stage || 0, r.mood, "mini", "", lv(r), r.om), h("span", null, h("b", { text: title(r) }), h("small", { text: (dreamOf(T.docs, r.shown, ids()).who.length && seen() < r.shown ? "🌙 새 꿈 공개! · " : "") + status(r) })), h("span", { class: "arr", text: "→" }));
  }
  async function feed(r, i) {
    const me = C.me(); if (!me || T.busy || r.today[me.id] != null) return; T.busy = true;
    if (r.state !== "away" && r.state !== "none" && r.state !== "egg") { T.eat = { f: i, at: Date.now(), good: i === craving(r.day) }; C.sfx("petEat", EAT[i] || "soft"); C.sfx(T.eat.good ? "petYes" : "petNo", 1.75); setTimeout(function () { T.eat = null; render(); }, 2600); } else C.sfx(r.state === "away" ? "petCall" : "petWarm");
    render(); if (T.eat) requestAnimationFrame(function () { requestAnimationFrame(function () { const x = document.querySelector(".pet-room"); if (x) x.scrollIntoView({ block: "center" }); }); });
    try { await F.setDoc(F.doc(db, "rooms", "pet", "live", C.uid() + "-" + me.id), { uid: C.uid(), m: me.id, d: { [r.day]: i } }, { merge: true }); toast(r.state === "none" || r.state === "egg" ? "알을 따뜻하게 품어줬어요!" : r.state === "away" ? "밥 냄새를 풍겼어요. 듣고 있을 거예요." : (i === craving(r.day) ? "딱 먹고 싶던 거였어요! 두 배로 자라요." : "땡! 먹고 싶던 건 아니지만 잘 먹었어요.") + (r.n < NEED - 1 ? " " + more(r.n + 1) + " 오면 안 굶어요." : r.n === FEAST - 1 ? " 여섯 번째 밥! 스페셜 발동!" : r.n === crew().length - 1 ? " 이걸로 전원 출석!" : "")); }
    catch (e) { T.eat = null; toast(C.errText(e)); }
    T.busy = false; render();
  }
  function call(r) { return h("button", { type: "button", class: "tc-btn line", text: r.state === "away" ? "단톡방에 실종 신고하기" : "안 온 사람 부르기", onclick: async function () {
    const no = crew().filter(function (m) { return r.today[m.id] == null; }).map(function (m) { return m.nick; }).join(", "), url = location.origin + location.pathname + "#pet", n = title(r);
    const t = r.state === "away" ? "🏚️ [실종 신고] " + n + " 가출\n마지막 책임자: " + names(r.runs[r.runs.length - 1].blame) + "\n세 명이 밥 냄새를 풍기면 돌아온대요.\n" + url : r.state === "none" || r.state === "egg" ? "🥚 본부 앞에 수상한 알이 있어요.\n세 명이 품어주면 부화한대요!\n" + url : "🍚 " + n + " 밥 당번 호출\n오늘 아직 안 온 사람: " + no + (r.n < NEED ? "\n" + (r.n ? r.n + "명 왔고, " + more(r.n) + " 오면 돼요." : "세 명은 와야 안 굶어요.") + (r.missed ? " 오늘도 모자라면 가출해요!" : "") : "") + "\n" + url;
    try { await navigator.clipboard.writeText(t); toast("복사했어요. 단톡방에 붙여넣어 주세요!"); } catch (e) { window.prompt("이 글을 복사해 주세요", t); } } }); }
  /* 화면을 보는 동안 상태가 바뀐 순간의 소리: 부화, 귀가, 스페셜 */
  function moment(r) { if (T.state !== "ok") return; const now1 = r.feast ? "feast" : r.state, was = T.was; T.was = now1; if (!was || was === now1) return;
    if (was === "none" || was === "egg") { if (now1 !== "none" && now1 !== "egg") C.sfx("petHatch"); } else if (was === "away") C.sfx("petBack"); if (now1 === "feast" && was !== "none" && was !== "egg") C.sfx("petFeast", T.eat ? 2.5 : 0); }
  function stageBox(r) {
    moment(r);
    const ms = T.eat ? Date.now() - T.eat.at : 0, mood = T.eat ? "eat" : r.mood, st = r.stage || 0, me = C.me();
    const say = T.eat ? (T.eat.good ? "이거야!!! 어떻게 알았어?!" : "음… 맛은 있는데 이건 아니야.") : ["hungry", "one", "two"].indexOf(r.mood) >= 0 && T.say % 3 === 0 && !(r.om && T.say % 4 === 0) && !(me && r.today[me.id] != null) ? hint(r.day) + "…" : lineOf(r);
    if (r.state === "away") return h("div", { class: "pet-room away" }, h("div", { class: "pet-note" }, h("b", { text: "찾지 마세요" }), h("span", { text: "밥도 안 주는 조직은 나도 필요 없음" }), h("em", { text: "- " + (r.name || "마스코트") })), h("div", { class: "pet-rug" }));
    const hearts = h("div", { class: "pet-hearts", "aria-hidden": "true" });
    const b = h("button", { type: "button", class: "pet-touch " + mood + (lv(r) > 1 && r.mood !== "sulk" && r.mood !== "sleep" ? " joy joy" + lv(r) : "") + (r.om ? " om-" + r.om : ""), "aria-label": title(r) + " 쓰다듬기", onclick: function () {
      T.pats++; T.say++; const plain = !r.om || r.mood === "sulk" || r.mood === "sleep"; if (plain || r.om === "luck" || r.om === "seer") C.sfx("petVoice", r.state === "none" ? "egg" : r.mood); if (!plain) { const k = r.om; if (k === "luck" || k === "seer") setTimeout(function () { C.sfx("petOmen", k); }, 350); else C.sfx("petOmen", k); } bub.textContent = lineOf(r); b.classList.remove("pat"); void b.offsetWidth; b.classList.add("pat");
      const x = h("i", { text: r.mood === "sulk" ? "💢" : r.mood === "sleep" ? "z" : r.om === "luck" ? "福" : "♥", style: "left:" + (30 + Math.random() * 40) + "%" }); hearts.appendChild(x); setTimeout(function () { x.remove(); }, 1100); } }, art(st, st === 0 && r.state === "egg" && r.warm.length > 1 ? "crack" : mood, "", "", lv(r), r.om));
    const bub = h("p", { class: "pet-say", "aria-live": "polite", text: say });
    return h("div", { class: "pet-room p-" + r.state + (r.feast ? " p-feast" : lv(r) > 2 && r.state === "fire" ? " p-joy3" : "") + (r.mood === "sleep" ? " p-night" : "") }, r.mood === "sleep" ? h("div", { class: "pet-moon", "aria-hidden": "true" }) : null, lv(r) > 2 && r.mood !== "sulk" && r.mood !== "sleep" ? h("div", { class: "pet-conf", "aria-hidden": "true" }, Array.from({ length: 18 }, function (_, i) { return h("i", { style: "left:" + (i * 37 % 97 + 1) + "%;top:" + (i * 53 % 88) + "%;animation-delay:-" + (i * 0.37 % 2.6).toFixed(2) + "s" }); })) : null, bub, h("div", { class: "pet-rug" }), b, hearts, T.eat ? h("span", { class: "pet-food", "aria-hidden": "true", style: "animation-delay:-" + ms + "ms", text: FOODS[T.eat.f][0] }) : null);
  }
  /* 오늘의 해몽 띠: 무슨 꿈이었고 오늘 뭐가 달라졌는지 */
  function omenBox(r) {
    if (!r.omen) return null; const o = OMENS[r.omen], left = CURE - r.joy.length;
    return h("div", { class: "pet-omen om-" + r.omen }, h("b", { text: o.name }), h("p", { text: r.omen === "seer" ? "“" + fateOf(r.day - 1, nick(starOf(r.day - 1, ids()))) + "”" : r.cured ? o.cured : o.now + (r.omen === "scare" && r.joy.length ? " 지금 " + r.joy.length + "명, " + left + "명 더!" : "") }));
  }
  function feedBox(r) {
    const me = C.me(), n = Object.keys(r.today).length, egg = r.state === "none" || r.state === "egg";
    if (!me) return h("div", { class: "tc-sec" }, h("p", { text: "밥은 조직원만 줄 수 있어요. 쓰다듬는 건 괜찮아요!" }));
    if (r.today[me.id] != null) return h("div", { class: "tc-sec" }, h("h3", { text: egg ? "오늘은 충분히 품었어요" : "오늘 내 몫은 끝!" }), h("p", { text: egg ? "세 명이 품으면 바로, 아니면 내일 부화해요." : r.state === "away" ? r.callers.length + "명이 불렀어요. 세 명이 모이거나 내일도 부르면 돌아와요." : (r.day === r.first ? "🥚 알을 품어서 부화시켰어요. " : FOODS[r.today[me.id]][0] + " " + FOODS[r.today[me.id]][1] + " 먹였어요. " + (r.today[me.id] === craving(r.day) ? "정답! " : "땡! ")) + (n < NEED ? more(n) + " 오면 오늘은 안 굶어요!" : n < FEAST ? FEAST - n + "명 더 오면 스페셜 푸른 불꽃!" : r.full ? "오늘은 전원 출석! 기분 최고예요." : "오늘은 스페셜! 기분 최고예요.") }), n < crew().length ? call(r) : null);
    if (egg) return h("div", { class: "tc-sec" }, h("h3", { text: "알 품어주기" }), h("p", { text: "세 명이 품으면 바로 부화해요. 혼자 품어도 내일이면 나와요." }), h("button", { type: "button", class: "tc-btn", disabled: T.busy || !S.user, text: "꼬옥 품어주기", onclick: function () { feed(r, craving(r.day)); } }));
    return h("div", { class: "tc-sec" }, h("h3", { text: r.state === "away" ? "밥 냄새로 부르기" : "밥 주기" }), h("p", { text: r.state === "away" ? "세 명이 부르거나 이틀 부르면 돌아와요. 지금 " + r.callers.length + "명." : "한 사람당 하루 한 번, 세 명은 와야 안 굶어요. 먹고 싶어 하는 걸 맞히면 두 배로 자라요. 그날 정답은 모두 같아요.\n오늘의 혼잣말: “" + hint(r.day) + "…”" + (r.born && r.day > r.born ? "\n어제 정답은 " + FOODS[craving(r.day - 1)][1] : "") }),
      h("div", { class: "pet-foods" }, FOODS.map(function (f, i) { return h("button", { type: "button", disabled: T.busy || !S.user, onclick: function () { feed(r, i); } }, h("span", { "aria-hidden": "true", text: f[0] }), h("b", { text: f[1] })); })), r.state === "away" ? call(r) : null);
  }
  const awake = function (r) { return r.state !== "none" && r.state !== "egg" && r.state !== "away"; };
  function playBox(r) {
    if (!awake(r)) return null; const me = C.me(), l = plays(T.docs, r.day, ids());
    const save = async function (n) { if (!me) return; const b = (plays(T.docs, r.day, ids()).filter(function (x) { return x[0] === me.id; })[0] || [0, -1])[1]; if (n <= b) return; try { await write({ pl: { [dayOf(now())]: n } }); toast("오늘 최고 점수 " + n + "점!" + (r.joy.indexOf(me.id) < 0 ? " 기분이 좋아졌어요 ♥" : "")); } catch (e) { toast(C.errText(e)); } };
    const saveRps = async function () { if (T.docs.some(function (x) { return x.m === me.id && x.rp && x.rp[r.day]; })) return; try { await write({ rp: { [dayOf(now())]: 1 } }); if (r.joy.indexOf(me.id) < 0) toast("같이 놀아서 기분이 좋아졌어요 ♥"); } catch (e) { toast(C.errText(e)); } };
    return h("div", { class: "tc-sec peri" }, h("h3", { text: "놀아주기" }), h("div", { class: "pp-joy", role: "img", "aria-label": "오늘 " + r.joy.length + "명이 놀아줬어요" }, JOYS.map(function (x) { return h("div", { class: r.joy.length >= x[0] ? "on" : "" }, h("i", { text: "♥".repeat(joyLv(x[0])) }), h("b", { text: x[1] }), h("span", { text: x[0] + "명" + (x[0] === 6 ? " 이상" : "") })); })), r.feast ? h("p", { text: "밥 스페셜 덕분에 오늘은 벌써 기분 최고예요!" }) : null, h("p", { text: r.joy.length ? "오늘 놀아준 사람 " + r.joy.length + "명: " + r.joy.map(nick).join(", ") + (r.joy.length < 6 ? "\n" + (JOYS[joyLv(r.joy.length)][0] - r.joy.length) + "명 더 놀아주면 ‘" + JOYS[joyLv(r.joy.length)][1] + "’!" : "") : r.feast ? "아직 아무도 안 놀아줬어요. 지금 놀면 더 신나요!" : "아직 아무도 안 놀아줬어요. 심심하대요…" }), h("div", { class: "pp-pick" }, h("button", { type: "button", class: "tc-btn", text: "👊 주먹 맞대기", onclick: function () { P.bump(r, save); } }), h("button", { type: "button", class: "tc-btn", text: "✌️ 가위바위보", onclick: function () { P.rps(r, me ? saveRps : null); } })),
      l.length ? h("ol", { class: "pp-rank" }, l.map(function (x, i) { return h("li", null, h("b", { text: i + 1 + "위 " + nick(x[0]) }), h("span", { text: x[1] + "점" })); })) : h("p", { text: "주먹 맞대기 오늘 순위가 비어 있어요. 1등 자리 비었어요!" }));
  }
  function dreamCard(r, d, fresh) {
    const me = C.me(), mine = me && d.lol.indexOf(me.id) >= 0;
    return h("div", { class: "pd-card" + (fresh ? " fresh" : "") }, h("small", { text: date(d.day) + " 밤의 꿈" }), h("p", { class: "pd-text" }, d.parts.map(function (p, i) { return [p.pre, h("button", { type: "button", class: p.by ? "by" : "", onclick: function () { toast(p.k + ": " + (p.by ? nick(p.by) + "의 재료" : "마스코트가 지어냄")); }, text: p.x }), i < d.parts.length - 1 ? " " : "."]; })),
      h("div", { class: "pd-omen" }, h("b", { text: "해몽: " + OMENS[omenOf(d.day)].name }), h("span", { text: readOmen(d) })),
      h("small", { text: "재료: " + d.who.map(nick).join(", ") + (d.parts.some(function (p) { return !p.by; }) ? " · 나머지는 마스코트가 지어냄" : "") }),
      h("div", { class: "tc-votes" }, h("button", { type: "button", class: "tc-vote" + (mine ? " on" : ""), "aria-pressed": mine ? "true" : "false", onclick: async function () { if (!me) { toast("조직원만 누를 수 있어요."); return; } try { await write({ lol: { [d.day]: !mine } }); C.sfx(mine ? "pop" : "petLol"); } catch (e) { toast(C.errText(e)); } } }, "ㅋㅋㅋ ", h("b", { text: String(d.lol.length) })),
        h("button", { type: "button", class: "tc-vote", text: "단톡방에 자랑", onclick: async function () { const t = "🌙 " + title(r) + "의 꿈 (" + date(d.day) + ")\n\n“" + dreamText(d) + "”\n\n🔮 해몽: " + OMENS[omenOf(d.day)].name + "\n" + readOmen(d) + "\n\n재료 준 사람: " + d.who.map(nick).join(", ") + "\n오늘 재료 넣기 👉 " + location.origin + location.pathname + "#pet"; try { await navigator.clipboard.writeText(t); toast("복사했어요. 단톡방에 붙여넣어 주세요!"); } catch (e) { window.prompt("이 글을 복사해 주세요", t); } } })));
  }
  function dreamBox(r) {
    if (r.state === "none" || r.state === "egg") return null; const g = ids(), me = C.me(), now0 = dreamOf(T.docs, r.day, g), n = now0.who.length, past = []; // 몇 명이 넣든 꿈은 다음 날 아침에 공개
    for (let t = r.shown; t >= Math.max(r.first, r.day - 120); t--) { const d = dreamOf(T.docs, t, g); if (d.who.length) past.push(d); }
    const last = past[0], best = past.slice(1).filter(function (d) { return d.lol.length; }).sort(function (a, b) { return b.lol.length - a.lol.length; })[0], old = past.slice(1, 8); if (last) setTimeout(function () { seen(last.day); }, 0);
    const done = me && now0.who.indexOf(me.id) >= 0; let f = null;
    const old0 = done ? mineOf(T.docs, r.day, me.id) : null, fix = old0 && T.fix === r.day;
    if (me && (!done || fix) && r.state !== "away") {
      const k = fix ? old0.s : slotOf(r.day, me.id, g, r.free), S0 = SLOTS[k], key = fix ? "pet-dream-fix" : "pet-dream", inp = C.draft("input", key, { type: "text", maxlength: "24", autocomplete: "off", placeholder: "예: " + S0.ex, "aria-label": S0.q });
      f = h("form", { class: "pd-form", novalidate: true, onsubmit: async function (e) { e.preventDefault(); if (T.busy) return; const v = inp.value.trim(), t = tidy(k, v); if (!t) { toast(v && S0.need ? S0.need : "재료를 적어주세요."); return; } T.busy = true;
        try { await write({ dr: { [r.day]: { s: k, x: t, t: Date.now() } } }); S.drafts[key] = ""; T.fix = 0; C.sfx("petDream"); toast(fix ? "‘" + t + "’ 이걸로 고쳤어요!" : "‘" + t + "’ 꿈에 넣었어요. 아무한테도 말하지 마세요!"); } catch (er) { toast(C.errText(er)); } T.busy = false; render(); } },
        h("p", { class: "pd-q" }, h("small", { text: fix ? "내 재료 고치기" : "오늘 내 칸" }), h("b", { text: S0.q })), inp, h("button", { type: "submit", class: "tc-btn", disabled: !S.user, text: fix ? "이걸로 고치기" : "꿈에 넣기" }), fix ? h("button", { type: "button", class: "tc-btn line", text: "그냥 두기", onclick: function () { T.fix = 0; render(); } }) : null);
    }
    return h("div", { class: "tc-sec pd" }, h("h3", { text: "꿈 먹이기" }), h("p", { text: "매일 한 칸씩, 사람마다 다른 칸을 몰래 채워요. " + title(r) + " 꿈에서 전부 섞여요. 꿈은 다음 날 아침 " + WAKE + "시, 일어날 때 공개! 꿈마다 해몽이 붙어서 그날 하루 모습이 달라져요." + (me && r.free.indexOf(me.id) >= 0 ? "\n깍두기 칸은 넣어도 되고 안 넣어도 돼요. 안 넣으면 그 칸 없이 꿈이 이어져요." : "") }),
      h("div", { class: "pd-dots", role: "img", "aria-label": "오늘 재료 " + now0.who.length + "개" }, g.map(function (_, i) { return h("i", { class: i < n ? "on" : "" }); }), h("span", { text: "오늘 재료 " + n + "/" + g.length })),
      f || (r.state === "away" ? h("p", { text: "가출 중이라 꿈을 꿀 수 없어요. 먼저 불러와 주세요." }) : done ? h("div", { class: "pd-wait pd-mine" }, h("p", { text: "내 재료: ‘" + (old0 ? SLOTS[old0.s].pre || "" : "") + (old0 ? old0.x : "") + "’\n내일 아침 " + WAKE + "시에 어떤 꿈이 나올지 기대하세요!" }), old0 ? h("button", { type: "button", class: "tc-btn line", text: "고치기", onclick: function () { S.drafts["pet-dream-fix"] = old0.x; T.fix = r.day; render(); } }) : null, h("small", { text: "내 화면에만 보여요. 밤 12시 전까지 고칠 수 있어요." })) : null),
      r.night && dreamOf(T.docs, r.day - 1, g).who.length ? h("p", { class: "pd-wait", text: "🌙 지금 꿈꾸는 중이에요. 아침 " + WAKE + "시에 일어나면 공개! 쓰다듬으면 잠꼬대를 할지도 몰라요." }) : null,
      last ? dreamCard(r, last, true) : null, best && best.lol.length > (last ? 0 : -1) ? h("div", { class: "pd-best" }, h("h4", { text: "역대급 꿈" }), dreamCard(r, best)) : null,
      old.length ? h("details", null, h("summary", { text: "지난 꿈 일기 보기" }), old.map(function (d) { return dreamCard(r, d); })) : null);
  }
  function nameBox(r) {
    const me = C.me(); if (!me) return null; const mine = (r.names.filter(function (x) { return x.who.indexOf(me.id) >= 0; })[0] || {}).name;
    const put = async function (v) { try { await F.setDoc(F.doc(db, "rooms", "pet", "live", C.uid() + "-" + me.id), { uid: C.uid(), m: me.id, name: v, nt: Date.now() }, { merge: true }); S.drafts["pet-name"] = ""; C.sfx("petVote"); toast("‘" + v + "’에 한 표!"); render(); } catch (e) { toast(C.errText(e)); } };
    const inp = C.draft("input", "pet-name", { type: "text", maxlength: "8", autocomplete: "off", placeholder: "새 이름 (8자까지)", "aria-label": "마스코트 이름 제안" });
    return h("div", { class: "tc-sec blush" }, h("h3", { text: r.name ? "이름 투표" : "이름을 지어주세요" }), h("p", { text: "표가 가장 많은 이름으로 불러요. 언제든 바꿀 수 있어요." }),
      r.names.length ? h("div", { class: "tc-votes" }, r.names.map(function (x) { return h("button", { type: "button", class: "tc-vote" + (x.name === mine ? " on" : ""), "aria-pressed": x.name === mine ? "true" : "false", onclick: function () { if (x.name !== mine) put(x.name); } }, x.name + " ", h("b", { text: String(x.who.length) })); })) : null,
      h("form", { class: "pet-form", novalidate: true, onsubmit: function (e) { e.preventDefault(); const v = inp.value.replace(/\s+/g, " ").trim(); if (!v) { toast("이름을 적어주세요."); return; } put(v); } }, inp, h("button", { type: "submit", class: "tc-btn", text: "제안" })));
  }
  function records(r) {
    const l = crew(), days = []; for (let d = Math.max(r.first, r.day - 6); d <= r.day; d++) days.push(d);
    const rank = l.filter(function (m) { return r.free.indexOf(m.id) < 0; }).sort(function (a, b) { return r.fed[b.id].miss - r.fed[a.id].miss; }), top = rank.length ? r.fed[rank[0].id].miss : 0, good = l.slice().sort(function (a, b) { return r.fed[b.id].n - r.fed[a.id].n; })[0];
    return h("div", { class: "tc-sec" }, h("h3", { text: "밥 당번 기록" }),
      h("div", { class: "pet-scroll" }, h("table", { class: "pet-log" }, h("thead", null, h("tr", null, h("th", { scope: "col", text: "조직원" }), days.map(function (d) { return h("th", { scope: "col", text: d === r.day ? "오늘" : String(new Date(d * 864e5).getUTCDate()) }); }), h("th", { scope: "col", text: "굶김" }))),
        h("tbody", null, l.map(function (m) { return h("tr", null, h("th", { scope: "row", text: m.nick }), days.map(function (d) { const f = (r.by[d] || {})[m.id]; return h("td", { "aria-label": f != null ? (d === r.first ? "알 품음" : FOODS[f][1]) : d === r.day ? "아직" : "안 줌", class: f == null && d < r.day ? "pet-miss" : "", text: f != null ? (d === r.first ? "🥚" : FOODS[f][0]) : d === r.day ? "·" : "✕" }); }), h("td", { text: r.fed[m.id].miss + "일" })); })), h("tfoot", null, h("tr", null, h("th", { scope: "row", text: "온 사람" }), days.map(function (d) { const k = Object.keys(r.by[d] || {}).length; return h("td", { class: k < NEED && d < r.day && d !== r.first ? "pet-miss" : "", text: k + "명" }); }), h("td"))))),
      top > 0 ? h("p", { text: "굶김 1위: " + names(rank.filter(function (m) { return r.fed[m.id].miss === top; }).map(function (m) { return m.id; })) + " (" + top + "일)" }) : null, good && r.fed[good.id].n > 1 ? h("p", { text: "최고의 집사: " + names(l.filter(function (m) { return r.fed[m.id].n === r.fed[good.id].n; }).map(function (m) { return m.id; })) + " (" + r.fed[good.id].n + "번)" }) : null,
      (function () { const v = loves(T.docs, r.day, ids()); return v.length && v[0][1] > 1 ? h("p", { text: "요즘 최애(최근 7일): " + names(v.filter(function (x) { return x[1] === v[0][1]; }).map(function (x) { return x[0]; })) }) : null; })(),
      r.runs.length ? h("div", { class: "pet-runs" }, h("h4", { text: "가출 전과 " + r.runs.length + "범" }), r.runs.slice(-5).reverse().map(function (x) { return h("p", { text: date(x.from) + (x.to ? " 가출, " + date(x.to) + " 귀가" : " 가출, 아직 안 돌아옴") + " · 책임자: " + names(x.blame) }); })) : null);
  }
  function screen() {
    watch(); const back = h("button", { class: "back", type: "button", onclick: function () { C.go("hq"); }, text: "본부" });
    if (T.state !== "ok") return h("section", { class: "screen" }, back, h("div", { class: "empty", text: T.state === "err" ? "마스코트를 불러오지 못했어요. 새로고침해 주세요." : "마스코트를 부르는 중…" }));
    const r = info(), st = r.stage || 0, lo = STAGES[st][1], hi = (STAGES[st + 1] || [0, lo + 1])[1];
    return h("section", { class: "screen" }, back, h("div", { class: "tc pet" },
      h("div", { class: "pet-top" }, h("div", null, h("h2", { text: title(r) }), h("p", { text: status(r) })), h("p", { class: "pet-lv" }, h("b", { text: STAGES[st][0] }), r.born ? h("span", { text: "태어난 지 " + (r.day - r.born + 1) + "일" }) : null)),
      stageBox(r), omenBox(r), st ? h("div", { class: "pet-exp" }, h("div", { class: "pet-bar", role: "img", "aria-label": "성장 " + r.exp }, h("i", { style: "width:" + (r.next > 0 ? Math.max(4, Math.round((r.exp - lo) / (hi - lo) * 100)) : 100) + "%" })), h("span", { text: r.next > 0 ? STAGES[st + 1][0] + "까지 밥 " + r.next + "번" : "끝까지 다 컸어요!" })) : null,
      st && r.state !== "away" ? h("div", { class: "pet-power", role: "img", "aria-label": "오늘 " + r.n + "명이 밥을 줬어요" }, [["1명", "시들시들"], ["2명", "아직 출출"], ["3명", "활활"], ["6명 이상", "스페셜"]].map(function (x, i) { return h("div", { class: r.n >= [1, 2, 3, FEAST][i] ? "on" : "" }, h("b", { text: x[1] }), h("span", { text: x[0] })); })) : null,
      feedBox(r), playBox(r), dreamBox(r), nameBox(r), r.first ? records(r) : null,
      h("div", { class: "tc-sec peri" }, h("h3", { text: "돌보는 법" }), h("p", { text: "하루에 세 명은 밥을 줘야 안 굶어요. 한 명이면 시들시들, 두 명이면 아직 출출, 세 명부터는 활활 타올라요. 여섯 명 이상 주면 스페셜 푸른 불꽃이 되고, 안 놀아줘도 바로 기분 최고예요. 하루 굶으면 삐지고, 이틀 연속 굶으면 가출해요.\n밤 12시에 잠들어서 아침 " + WAKE + "시에 일어나요. 자는 동안에도 밥은 줄 수 있어요.\n놀아준 사람이 1명, 3명, 6명으로 늘 때마다 얼굴이 밝아지고 불꽃도 커져요.\n가출 책임자는 두 명이에요. 밥을 가장 오래 안 준 한 명, 그리고 " + FREE.join(", ") + "! 똑같이 오래 안 왔으면 밥을 더 적게 준 사람이 걸려요." }))));
  }
  return { entry: entry, screen: screen, T: T, leave: function () { T.was = null; if (P.G.node) P.close(); } };
}
