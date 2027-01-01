/* 마스코트와 놀기: 주먹 맞대기, 가위바위보, 꿈 먹이기.
   꿈은 일곱 칸짜리 문장이다. 조직원마다 매일 다른 칸 하나를 서로 모르게 채우고, 다음 날(또는 모두 채우면) 공개한다. 빈칸은 마스코트가 지어낸다. */
export const SLOTS = [
  { k: "언제", q: "언제 일어난 일이야?", ex: "월급날 새벽 3시에" }, { k: "어디서", q: "어디서?", ex: "편의점 앞에서" }, { k: "누가", q: "누가?", ex: "콧수염 난 두목이" }, { k: "누구랑", q: "누구랑?", ex: "외계인이랑" },
  { k: "뭘 하다가", q: "뭘 하다가? (~다가)", ex: "떡볶이를 훔치다가", end: /다가$/, need: "‘~다가’로 끝나게 써주세요." }, { k: "갑자기", q: "갑자기 어떻게 하더니? (~더니)", ex: "큰절을 하더니", end: /더니$/, need: "‘~더니’로 끝나게 써주세요.", pre: "갑자기 " }, { k: "결국", q: "결국 어떻게 됐어?", ex: "대통령이 됐다", pre: "결국 " }];
const POOL = [
  ["새벽 3시에", "월급날 아침에", "비 오는 화요일에", "방학 첫날에", "2년 뒤 겨울에", "점심시간 1분 전에", "보름달 뜬 밤에", "지구 멸망 하루 전에"],
  ["편의점 앞에서", "옥상에서", "달나라에서", "찜질방에서", "엘리베이터 안에서", "학교 운동장에서", "남의 집 냉장고 앞에서", "버스 맨 뒷자리에서"],
  ["콧수염 난 할머니가", "길 잃은 펭귄이", "월급 못 받은 산타가", "내가", "옆집 아저씨가", "말하는 감자가", "은퇴한 마법사가", "배고픈 기린이"],
  ["외계인이랑", "택배 기사님이랑", "자기 그림자랑", "전교 회장이랑", "눈사람이랑", "비둘기 열 마리랑", "미래의 나랑", "동네 고양이랑"],
  ["떡볶이를 훔치다가", "줄넘기를 하다가", "보물 지도를 그리다가", "김장을 하다가", "몰래 춤추다가", "라면 물을 맞추다가", "방귀를 참다가", "셀카를 찍다가"],
  ["눈물을 흘리더니", "춤을 추기 시작하더니", "신발을 벗어 던지더니", "영어로 말하더니", "하늘로 떠오르더니", "배를 부여잡더니", "큰절을 하더니", "노래를 부르더니"],
  ["대통령이 됐다", "경찰서에 갔다", "전국 대회에서 우승했다", "그대로 잠들었다", "결혼에 골인했다", "빚을 다 갚았다", "전설로 남았다", "아무 일도 없었다"]];
function rnd(d, i) { let x = Math.imul(d * 31 + i * 7919 ^ 0x5bd1e995, 0x9e3779b1); x = Math.imul(x ^ x >>> 15, 0x85ebca6b); return (x ^ x >>> 13) >>> 0; }
const tail = function (s) { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
/* 조사를 빼먹어도 문장이 이어지게 다듬는다. 고칠 수 없으면 null */
export function tidy(slot, v) {
  let t = String(v || "").replace(/\s+/g, " ").replace(/[.…~!?]+$/, "").trim(); const S = SLOTS[slot];
  if (S.pre && t.indexOf(S.pre) === 0) t = t.slice(S.pre.length).trim(); if (!t) return null; if (S.end && !S.end.test(t)) return null;
  if (slot === 1 && !/서$/.test(t)) t += /에$/.test(t) ? "서" : "에서"; if (slot === 2 && !/(이|가|은|는|도|께서)$/.test(t)) t += tail(t) ? "이" : "가"; if (slot === 3 && !/(랑|와|과|하고)$/.test(t)) t += tail(t) ? "이랑" : "랑"; return t;
}
/* 날마다 제비뽑기로 일곱 칸을 한 명씩 나눠 갖는다. put: 이미 넣은 사람 {이름: 칸}. 넣은 칸은 그대로 두고, 겹친 사람만 남은 칸을 받는다 */
export function slotOf(day, id, crew, put) {
  const l = crew.slice().sort(), q = SLOTS.map(function (_, i) { return i; }), got = {}, used = {}, again = day === 20819 ? 100 : 0; /* 2027-01-01은 한 번 다시 뽑았다 */ for (let i = q.length - 1; i > 0; i--) { const j = rnd(day, 100 + again + i) % (i + 1), t = q[i]; q[i] = q[j]; q[j] = t; }
  const give = function (m, k) { got[m] = k; used[k] = 1; }; l.forEach(function (m) { if (put && put[m] != null) give(m, put[m]); });
  l.forEach(function (m, i) { if (got[m] == null && q[i] != null && !used[q[i]]) give(m, q[i]); }); const left = q.filter(function (k) { return !used[k]; }).sort(); let n = 0;
  l.forEach(function (m) { if (got[m] == null) got[m] = left.length ? left[n++ % left.length] : q[n++ % q.length]; }); return got[id];
}
const SKIP = [3, 20819]; // 이날 전의 꿈은 '누구랑' 칸이 비면 빼고 이었다. 이미 공개된 꿈이 바뀌지 않게 그대로 둔다
export function dreamOf(docs, day, crew) {
  const got = {}, who = {}; docs.forEach(function (x) { const e = x.dr && x.dr[day]; if (!e || crew.indexOf(x.m) < 0 || !SLOTS[e.s] || typeof e.x !== "string" || !e.x) return; who[x.m] = 1; const o = got[e.s]; if (!o || (x.m === o.by ? (e.t || 0) > o.t : x.m < o.by)) got[e.s] = { x: e.x.slice(0, 40), by: x.m, t: e.t || 0 }; }); // 다른 기기에서 고쳤으면 나중 것이 이긴다
  const parts = SLOTS.map(function (s, i) { return { k: s.k, pre: s.pre || "", x: got[i] ? got[i].x : POOL[i][rnd(day, i) % 8], by: got[i] ? got[i].by : null }; }).filter(function (p, i) { return p.by || i !== SKIP[0] || day >= SKIP[1]; });
  return { day: day, parts: parts, who: Object.keys(who), lol: docs.filter(function (x) { return x.lol && x.lol[day] && crew.indexOf(x.m) >= 0; }).map(function (x) { return x.m; }).filter(function (m, i, a) { return a.indexOf(m) === i; }) };
}
export const dreamText = function (d) { return d.parts.map(function (p) { return p.pre + p.x; }).join(" ") + "."; };
export function plays(docs, day, crew) { const b = {}; docs.forEach(function (x) { const n = x.pl && x.pl[day]; if (n >= 0 && n <= 30 && crew.indexOf(x.m) >= 0) b[x.m] = Math.max(b[x.m] || 0, n); }); return Object.keys(b).map(function (m) { return [m, b[m]]; }).sort(function (a, c) { return c[1] - a[1]; }); }
/* 오늘 놀아준 사람들. 기분은 사람 수로 정한다: 1명·3명·6명. 밥(굶김)과는 따로 논다 */
export function joyOf(docs, day, crew) { const g = {}; docs.forEach(function (x) { if (crew.indexOf(x.m) >= 0 && x.rp && x.rp[day]) g[x.m] = 1; }); plays(docs, day, crew).forEach(function (x) { g[x[0]] = 1; }); return Object.keys(g); }
export const JOYS = [[1, "기분 좋음"], [3, "신남"], [6, "기분 최고"]];
export const joyLv = function (n) { return JOYS.filter(function (x) { return n >= x[0]; }).length; };
/* 그날 내가 넣은 재료. 기기마다 따로 저장돼서 가장 나중 것을 고른다 */
export function mineOf(docs, day, m) { return docs.reduce(function (a, x) { const e = x.m === m && x.dr && x.dr[day]; return e && SLOTS[e.s] && typeof e.x === "string" && e.x && (!a || (e.t || 0) > (a.t || 0)) ? e : a; }, null); }
/* 최근 7일 최애: 밥 + 놀기 + 꿈 재료 */
export function loves(docs, day, crew) { const c = {}; docs.forEach(function (x) { if (crew.indexOf(x.m) < 0) return; [["d", x.d], ["p", x.pl], ["g", x.rp], ["r", x.dr]].forEach(function (k) { for (let t = day - 6; t <= day; t++) if (k[1] && k[1][t] != null) (c[x.m] = c[x.m] || {})[k[0] + t] = 1; }); }); return Object.keys(c).map(function (m) { return [m, Object.keys(c[m]).length]; }).sort(function (a, b) { return b[1] - a[1]; }); }

export function initPlay(C) {
  const h = C.h, G = { node: null, stop: null, stage: 0 };
  /* 게임은 본문이 아니라 화면 전체를 덮는 창에 띄운다. 짧은 화면에서도 닫기가 늘 보이고, 본문을 다시 그려도 창은 그대로다 */
  const esc = function (e) { if (e.key === "Escape") close(); };
  const close = function () { if (G.stop) G.stop(); if (G.node) G.node.remove(); G.node = G.stop = null; document.documentElement.classList.remove("pp-lock"); document.removeEventListener("keydown", esc); C.render(); };
  const bye = function () { C.sfx("petBye"); close(); };
  const show = function () { document.body.appendChild(G.node); document.documentElement.classList.add("pp-lock"); document.addEventListener("keydown", esc); G.node.focus({ preventScroll: true }); };
  function shell(title, r) {
    if (G.node) close();
    const pet = h("div", { class: "pp-pet" }), say = h("p", { class: "pet-say", "aria-live": "polite" }), body = h("div", { class: "pp-body" });
    const mood = function (m) { pet.className = "pp-pet pet-touch " + m; pet.replaceChildren(C.art(r.stage, m, "", "", 0, r.om === "scare" ? "" : r.om)); }; mood("full");
    const hop = function () { pet.classList.remove("pat"); void pet.offsetWidth; pet.classList.add("pat"); };
    G.node = h("div", { class: "pp", role: "dialog", "aria-modal": "true", "aria-label": title, tabindex: "-1" }, h("div", { class: "pp-top" }, h("b", { text: title }), h("button", { type: "button", class: "pp-x", "aria-label": "그만 놀기", text: "✕", onclick: bye })), h("div", { class: "pp-room" }, say, h("div", { class: "pet-rug" }), pet), body, h("button", { type: "button", class: "pp-quit", text: "그만 놀기", onclick: bye }));
    return { pet: pet, say: say, body: body, mood: mood, hop: hop };
  }
  /* 주먹 맞대기: 왔다 갔다 하는 주먹이 가운데 올 때 누른다. 여덟 번, 점점 빨라진다 */
  function bump(r, save) {
    const U = shell("주먹 맞대기", r), mark = h("i", { class: "pp-mark", text: "👊" }), bar = h("div", { class: "pp-bar", "aria-hidden": "true" }, h("i", { class: "pp-ok" }), h("i", { class: "pp-best" }), mark), info = h("p", { class: "pp-info" }), btn = h("button", { type: "button", class: "tc-btn pp-hit", text: "시작!" });
    U.body.append(bar, info, btn); U.say.textContent = "가운데 올 때 쾅! 할 수 있지?"; let n = 0, pts = 0, combo = 0, raf = 0, t0 = 0, on = false, wait = 0; const ROUNDS = 8;
    const pos = function () { const p = 1500 - n * 125, k = (performance.now() - t0) % p / p; return k < .5 ? k * 2 : 2 - k * 2; };
    const tick = function () { if (on) mark.style.left = pos() * 100 + "%"; raf = requestAnimationFrame(tick); }, score = function () { info.textContent = Math.min(n + 1, ROUNDS) + " / " + ROUNDS + " · " + pts + "점" + (combo > 1 ? " · " + combo + "연속!" : ""); };
    const next = function () { t0 = performance.now() - Math.random() * 300; on = true; btn.textContent = "쾅!"; score(); };
    const end = function () { on = false; const w = pts >= 20 ? "이 정도면 의형제다!!" : pts >= 12 ? "손맛 좋은데? 한 판 더?" : "…주먹이 좀 약하네."; U.say.textContent = w; C.sfx("petEnd", pts >= 20 ? 2 : pts >= 12 ? 1 : 0); U.mood(pts >= 20 ? "fire" : pts >= 12 ? "full" : "one"); info.textContent = pts + "점 / " + ROUNDS * 3 + "점"; btn.textContent = "한 판 더"; n = 0; save(pts); };
    const hit = function () {
      if (!on) { if (Date.now() < wait) return; if (n === 0) { pts = combo = 0; U.mood("full"); U.say.textContent = "간다!"; C.sfx("petGo"); next(); } return; }
      on = false; const off = Math.abs(pos() - .5), s = off < .06 ? 3 : off < .15 ? 1 : 0; pts += s; combo = s ? combo + 1 : 0; n++; C.sfx(s === 3 ? "petPerfect" : s ? "petHit" : "petMiss", combo); U.say.textContent = s === 3 ? "쾅!!! 퍼펙트!" : s ? "오, 닿았어!" : "헛손질…"; if (s) U.hop(); U.mood(s === 3 ? "fire" : s ? "full" : "one"); if (s) U.hop(); score(); wait = Date.now() + 650;
      setTimeout(function () { if (!mark.isConnected) return; if (n >= ROUNDS) end(); else next(); }, 650);
    };
    btn.addEventListener("pointerdown", function (e) { e.preventDefault(); hit(); }); btn.addEventListener("click", function (e) { if (!e.detail) hit(); }); tick(); G.stop = function () { on = false; cancelAnimationFrame(raf); }; show();
  }
  /* 가위바위보: 주먹이라 바위밖에 못 낸다. 자꾸 보를 내면 손가락을 편다 */
  function rps(r, save) {
    const U = shell("가위바위보", r), N = ["✌️ 가위", "✊ 바위", "🖐️ 보"], out = h("p", { class: "pp-info", text: "마스코트는 주먹이라 바위밖에 못 내요. 아마도요." }); let paper = 0, me = 0, pet = 0; U.say.textContent = "안 내면 진다! 가위바위…";
    const go = function (x) { if (save) { save(); save = null; } const y = x === 2 && paper >= 2 && Math.random() < .75 ? 0 : 1; paper = x === 2 ? y === 0 ? 0 : paper + 1 : 0; const w = (x - y + 3) % 3; if (w === 1) me++; if (w === 2) pet++;
      U.say.textContent = y === 0 ? "가위! 손가락 있는 거 몰랐지? ㅋㅋ" : w === 1 ? ["또 보야?! 나 주먹인 거 알면서!", "치사하다 진짜…", "한 번만 더 보 내면 나 화낸다."][Math.min(2, paper - 1)] : w === 2 ? "바위 승! 가위를 왜 내 ㅋㅋㅋ" : "찌찌뽕! 주먹끼리 통했다.";
      U.mood(w === 1 ? "sulk" : w === 2 ? "fire" : "full"); U.hop(); C.sfx(y === 0 ? "petTrick" : w === 1 ? "petRpsWin" : w === 2 ? "petRpsLose" : "petRpsDraw"); out.textContent = "나 " + N[x] + " · 마스코트 " + N[y] + "  |  " + me + " : " + pet; };
    U.body.append(out, h("div", { class: "pp-rps" }, N.map(function (t, i) { return h("button", { type: "button", class: "tc-btn", text: t, onclick: function () { go(i); } }); }))); show();
  }
  return { G: G, bump: bump, rps: rps, close: close };
}
