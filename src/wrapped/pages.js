import { h, svg, num, pct, dayText, dayOf, dt, clock, gapText, josa, shuffle, wait, set } from "./util.js";
import { columns, bars, calendar, heat, radar, cloud, table } from "./charts.js";
import { chat, fold, ai, avatar, visible, body } from "./chat.js";
import { ABILS } from "./awards.js";
import * as card from "./cards.js";
import { paint, cover } from "./theme.js";

export const SECS = ["숫자로 보는 불주먹", "월별 주요 사건", "불주먹 어워즈", "올해의 명언과 망언", "멤버별 생태보고서", "불주먹 관계도", "올해의 유행어", "불주먹 수능", "올해의 레전드 사건", "우리들의 "];
const MON = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], WD = ["월", "화", "수", "목", "금", "토", "일"];
const sec = function (cls) { return h.apply(null, ["section", { class: "wr-page " + cls }].concat([].slice.call(arguments, 1))); };
const eye = function (t) { return h("p", { class: "wr-eye", text: t }); };
const head = function (e, t, sub) { return h("header", { class: "wr-head" }, eye(e), h("h2", { text: t }), sub ? h("p", { class: "wr-sub", text: sub }) : null); };
const count = function (n, unit) { return h("span", { class: "wr-count", "data-n": n, "data-u": unit || "" }, num(n) + (unit || "")); };
export function runCounts(X, root) {
  root.querySelectorAll(".wr-count").forEach(function (el) {
    const n = +el.getAttribute("data-n"), u = el.getAttribute("data-u"); if (X.calm() || el.done) return; el.done = true; const t0 = performance.now(), dur = 1400;
    (function f(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = num(n * e) + u; if (k < 1) requestAnimationFrame(f); })(t0);
  });
}
function chapter(X, i, sub) { return { sec: i, id: "s" + (i + 1), title: SECS[i], cover: true, el: function () { return sec("wr-chapter" + (i === 2 ? " goldy" : i === 9 ? " warmy" : ""), cover(i, X, avatar), h("div", null, eye("사건 파일 " + String(i + 1).padStart(2, "0")), h("h2", { "aria-label": SECS[i] + (i === 9 ? X.year : "") }, (SECS[i] + (i === 9 ? X.year : "")).split(" ").map(function (w, k) { return h("span", { "aria-hidden": "true", style: "--i:" + k }, h("i", { text: w })); }).reduce(function (l, x) { return l.concat(l.length ? " " : [], x); }, [])), h("p", { class: "wr-sub", text: sub })), h("div", { class: "wr-stamp", "aria-hidden": "true", text: "기밀 해제" })); }, enter: function () { X.snd.stamp(); } }; }

/* ---------- 01 숫자 ---------- */
function numbers(X) {
  const S = X.S, top = S.order[0], out = [chapter(X, 0, "말은 많았고, 숫자는 정직했습니다.")], people = S.order.filter(function (id) { return S.members[id].n; }).length, best = S.months.indexOf(Math.max.apply(null, S.months));
  const act = S.months.map(function (n, i) { return [n, i]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return a[0] - b[0]; }), quiet = act[0];
  const p = function (id, title, el) { out.push({ sec: 0, id: "n-" + id, title: title, el: el }); };
  p("total", "총 메시지", function () {
    return sec("", head("올해 우리가 보낸 메시지", "총 메시지 수"), h("div", { class: "wr-hero" }, count(S.total), h("small", { text: "건" })),
      h("p", { class: "wr-lead", text: "하루 평균 " + num(S.perDay) + "건. " + (S.perDay > 100 ? "알림을 켜둔 사람의 배터리에 애도를 표합니다." : S.perDay > 30 ? "적당히 시끄럽고 적당히 다정했습니다." : "말은 적어도 끊긴 적은 없었습니다.") }),
      h("dl", { class: "wr-facts" }, [["참여 인원", people + "명"], ["총 글자 수", num(S.chars) + "자"], ["사진", num(S.photos) + "장"], ["동영상", num(S.types.video || 0) + "개"], ["이모티콘", num(S.types.emoticon || 0) + "개"], ["링크", num(S.types.link || 0) + "개"]].map(function (r) { return h("div", null, h("dt", { text: r[0] }), h("dd", { text: r[1] })); })),
      h("p", { class: "wr-note", text: "글자만 모으면 소설책 약 " + Math.max(1, Math.round(S.chars / 150000)) + "권 분량이에요 (한 권 15만 자 기준). 줄거리는 없습니다." }));
  });
  p("rank", "멤버별 지분", function () {
    const a = S.members[top];
    return sec("", head("톡방 지분 공시", "누가 제일 떠들었나"), bars(S.order.filter(function (id) { return S.members[id].n; }).map(function (id) { return { icon: avatar(X, id), name: X.P(id).nick, v: S.members[id].n, text: num(S.members[id].n) + "건 · " + pct(S.members[id].share) }; })),
      ai(josa(X.P(top).nick, "이", "가") + " 전체의 " + pct(a.share, 0) + "를 혼자 말했습니다. 최대 주주에게 박수를."), table(["이름", "메시지", "지분", "하루 평균"], S.order.map(function (id) { const m = S.members[id]; return [X.P(id).nick, num(m.n), pct(m.share), m.perDay.toFixed(1)]; })));
  });
  p("month", "월별 메시지", function () {
    return sec("", head("월별 소음 측정", MON[best] + "에 무슨 일이 있었던 겁니까"), columns(MON.map(function (m) { return m.replace("월", ""); }), S.months, { full: function (i) { return MON[i]; }, mark: [quiet[1]], label: "월별 메시지 수" }),
      ai(MON[best] + "에만 " + num(S.months[best]) + "건, 가장 조용했던 " + MON[quiet[1]] + "의 " + Math.round(S.months[best] / quiet[0]) + "배입니다."), table(["월", "메시지", "가장 많이 말한 사람"], MON.map(function (m, i) { return [m, num(S.months[i]), S.monthTop[i] ? X.P(S.monthTop[i][0]).nick : "-"]; })));
  });
  p("cal", "1년 활동 달력", function () {
    return sec("", head("1년 활동 달력", "떠든 날과 조용했던 날"), calendar(S.from, S.calendar, X.year), h("h3", { text: "가장 불탄 날 TOP 5" }), h("ol", { class: "wr-list" }, S.busy.map(function (b) { return h("li", null, h("b", { text: dayOf(b.date) }), h("span", { text: num(b.n) + "건" })); })),
      h("h3", { text: "가장 조용했던 날" }), h("p", { class: "wr-note", text: S.zeroDays ? "한마디도 없던 날이 " + S.zeroDays + "일 있었어요. 첫 번째는 " + dayOf(S.least.date) + "." : dayOf(S.least.date) + ", 단 " + num(S.least.n) + "건." }));
  });
  p("heat", "요일과 시간", function () {
    const w = S.dow.indexOf(Math.max.apply(null, S.dow)), hr = S.hours.indexOf(Math.max.apply(null, S.hours)), wk = S.dow[5] + S.dow[6] < S.total * 0.2;
    return sec("", head("출몰 시간 분석", WD[w] + "요일과 " + hr + "시에 가장 위험"), columns(WD, S.dow, { full: function (i) { return WD[i] + "요일"; }, all: true, label: "요일별 메시지 수" }), h("h3", { text: "요일 × 시간" }), heat(S.heat),
      ai(wk && hr >= 9 && hr < 18 ? "주말보다 평일, 그것도 근무 시간에 제일 활발합니다. 사장님은 이 페이지를 보지 말아 주세요." : hr >= 21 || hr < 5 ? "밤이 되면 살아나는 조직입니다." : "일상 한가운데에 이 톡방이 있었습니다."));
  });
  p("gap", "침묵과 폭주", function () {
    const s = S.silence, c = S.conv; return sec("", head("침묵과 폭주", "제일 오래 조용했고, 제일 오래 떠들었다"),
      h("div", { class: "wr-duo" }, h("article", null, eye("가장 길었던 침묵"), h("b", { class: "wr-mid", text: gapText(s.ms) }), h("p", { text: dayText(s.from) + " " + clock(s.from) + "부터. " + josa(X.P(s.by).nick, "이", "가") + " 침묵을 깼습니다." })), h("article", null, eye("가장 길게 이어진 대화"), h("b", { class: "wr-mid", text: gapText(c.ms) }), h("p", { text: dayText(c.from) + " " + clock(c.from) + "부터 " + num(c.n) + "건. 10분 넘게 끊기지 않은 기록입니다." }))),
      ai(c.ms > 2 * 36e5 ? "영화 한 편보다 긴 대화였습니다. 결말은 없었고요." : "짧고 굵게 떠드는 편입니다."));
  });
  p("fun", "쓸데없는 통계", function () {
    const k = S.kw, T = [["ㅋㅋ", S.laughMsgs, "웃음이 들어간 메시지. ㅋ만 " + num(S.laughChars) + "글자"], ["ㅠㅠ", S.cryMsgs, "울음이 들어간 메시지. 웃다가 운 것도 포함"], ["욕설·비속어", k.swear, "감탄사로 쓴 것까지 포함"], ["배고프다", k.hungry, "생각보다 적은 이유: 배고프기 전에 먹음"], ["집에 가고 싶다", k.want || k.home, "속마음은 이보다 훨씬 많을 것으로 추정"], ["퇴사", k.quit, "말로만 하는 것과 진짜가 섞여 있음"], ["술 얘기", k.drink, "약속이 술로 끝난 횟수는 집계 불가"], ["다이어트", k.diet, "말한 횟수. 성공한 횟수는 집계 불가"]];
    return sec("", head("쓸데없는 통계", "굳이 세어봤습니다"), h("div", { class: "wr-tiles" }, T.map(function (t) { return h("article", null, h("b", null, count(t[1] || 0), h("small", { text: "번" })), h("strong", { text: t[0] }), h("p", { text: t[2] })); })), h("p", { class: "wr-note", text: "그 말이 들어간 메시지 수예요. 비슷한 표현을 코드로 묶어 셌어요." }));
  });
  p("top", "올해의 최다 언급", function () {
    const men = S.order.slice().sort(function (a, b) { return S.members[b].mentioned - S.members[a].mentioned; }), topic = [["먹는 얘기", "food"], ["쇼핑과 결제", "shop"], ["칭찬과 감탄", "positive"], ["서로 챙기기", "comfort"], ["모이자는 말", "meet"], ["술", "drink"]].map(function (x) { return [x[0], S.kw[x[1]] || 0]; }).sort(function (a, b) { return b[1] - a[1]; });
    const li = function (r) { return h("li", null, h("b", { text: r[0] }), h("span", { text: num(r[1]) + "번" })); };
    return sec("", head("최다 언급", "입에 제일 많이 오르내린 것들"), h("div", { class: "wr-duo" }, h("article", null, eye("음식"), h("ol", { class: "wr-list" }, S.foods.slice(0, 5).map(li))), h("article", null, eye("멤버"), h("ol", { class: "wr-list" }, men.slice(0, 5).map(function (id) { return li([X.P(id).nick, S.members[id].mentioned]); }))), h("article", null, eye("화제"), h("ol", { class: "wr-list" }, topic.slice(0, 5).map(li))), h("article", null, eye("이모지"), h("ol", { class: "wr-list" }, S.emo.slice(0, 5).map(li)))),
      h("p", { class: "wr-note", text: "장소는 집계 불가. 지명과 게임 속 장소를 코드로 구분하기 어려워 뺐어요." }));
  });
  p("cloud", "단어 구름", function () { return sec("", head("가장 많이 쓴 단어", "'" + (S.words[0] || ["-"])[0] + "'의 해"), cloud(S.words.slice(0, 40)), table(["단어", "횟수"], S.words.slice(0, 40).map(function (w) { return [w[0], num(w[1])]; }))); });
  return out;
}
/* ---------- 02 월별 ---------- */
function months(X) {
  const S = X.S; return [chapter(X, 1, "열두 달, 열두 개의 사건 기록.")].concat(X.D.months.map(function (m) {
    return { sec: 1, theme: ["winter", "spring", "summer", "autumn"][Math.floor((m.m + 1) % 12 / 3)], id: "m-" + (m.m + 1), title: MON[m.m] + " · " + m.key, el: function () {
      const t = S.monthTop[m.m], q = visible(X, [m.quote])[0];
      return sec("wr-month", h("span", { class: "wr-bigno", "aria-hidden": "true", text: m.m + 1 }), head(MON[m.m] + " · 키워드 " + m.key, m.title), h("ul", { class: "wr-top3" }, m.top.map(function (x) { return h("li", { text: x }); })),
        h("div", { class: "wr-duo slim" }, h("article", null, eye("대화량"), h("b", { class: "wr-mid" }, count(S.months[m.m], "건"))), t ? h("article", null, eye("최다 발언"), h("div", { class: "wr-inline" }, avatar(X, t[0]), h("div", null, h("b", { text: X.P(t[0]).nick }), h("small", { text: num(t[1]) + "건" })))) : null),
        q ? h("blockquote", { class: "wr-quote" }, h("p", null, body(q)), h("cite", { text: X.P(q.by).nick + " · " + dayText(q.t) + " " + clock(q.t) })) : null, h("h3", { text: "이달의 대화" }), fold(X, m.talk, { max: 16 }), ai(m.ai));
    } };
  }));
}
/* ---------- 03 어워즈 ---------- */
export function awardStat(a) { if (a.stat) return a.stat; const n = (a.noms || []).filter(function (x) { return a.win.indexOf(x.who[0]) >= 0; })[0]; return n ? n.v : ""; }
function awardBox(X, a, next) {
  const root = h("div", { class: "wr-award" + (X.opened[a.id] ? " open" : "") }), many = a.win.length > 1;
  const saveBtn = function () { return h("button", { type: "button", class: "wr-btn gold", text: "상장 이미지로 저장", onclick: function () { card.show(X.layer, function () { return card.awardCard(X.year, { icon: a.icon, name: a.name, ai: a.ai, big: awardStat(a) }, a.win.map(X.P), X.sample); }, X.year + " " + a.name, X.toast); } }); };
  function top() { return [h("div", { class: "wr-aicon", "aria-hidden": "true", text: a.icon }), eye(a.cat + " 부문"), h("h2", { class: "wr-aname", text: a.name }), h("p", { class: "wr-crit", text: "선정 기준 · " + a.crit + (a.est ? " · 추정" : "") })]; }
  function sealed() {
    const noms = shuffle(a.noms || [], a.id.length * 7919 + 3);
    set(root, top().concat([noms.length > 1 ? h("div", { class: "wr-noms" }, noms.map(function (n) { return h("figure", null, avatar(X, n.who[0], "big"), h("figcaption", { text: X.P(n.who[0]).nick })); })) : h("p", { class: "wr-judge", text: a.kind === "pick" ? "심사 방식 · 대화를 직접 읽고 골랐습니다" : "단독 후보 · 경쟁자가 없습니다" }),
      h("button", { type: "button", class: "wr-btn gold big", text: "수상자 공개", onclick: async function (e) { const b = e.currentTarget; b.disabled = true; b.textContent = "두구두구두구…"; root.classList.add("drum"); X.snd.drum(); await wait(X.calm() ? 200 : 1500); if (!root.isConnected) return; X.opened[a.id] = 1; root.classList.remove("drum"); root.classList.add("open"); X.snd.fanfare(); reveal(); X.confetti(root); } })]));
  }
  function reveal() {
    const noms = (a.noms || []);
    set(root, top().concat([h("div", { class: "wr-winner" + (many ? " two" : "") }, h("span", { class: "wr-trophy", "aria-hidden": "true", text: "🏆" }), h("div", { class: "wr-wfaces" }, a.win.map(function (id) { return avatar(X, id, "huge"); })), h("strong", { text: a.win.map(function (id) { return X.P(id).nick; }).join(" · ") }), awardStat(a) ? h("em", { text: awardStat(a) }) : null),
      a.reason ? h("p", { class: "wr-reason", text: a.reason }) : null, noms.length > 1 ? h("ol", { class: "wr-list" }, noms.map(function (n) { return h("li", null, h("b", { text: X.P(n.who[0]).nick }), h("span", { text: n.v })); })) : null,
      (a.talk || []).length ? h("h3", { text: "증거 자료" }) : null, (a.talk || []).length ? fold(X, a.talk, { max: 16 }) : null, ai(a.ai, "본부 심사평"), h("div", { class: "wr-row" }, saveBtn(), next ? h("button", { type: "button", class: "wr-btn", text: "다음 상", onclick: next }) : null)]));
  }
  if (X.opened[a.id]) reveal(); else sealed(); return root;
}
export function openAward(X, list, i) {
  const ov = h("div", { class: "wr-modal goldy", role: "dialog", "aria-modal": "true", "aria-label": "시상" }), close = function () { ov.remove(); X.refresh(); };
  paint(ov, "s2"); function draw() { const a = list[i], pan = h("div", { class: "wr-panel" }, h("button", { type: "button", class: "wr-x", "aria-label": "닫기", text: "✕", onclick: close }), awardBox(X, a, i < list.length - 1 ? function () { i++; draw(); } : null)); set(ov, pan); pan.scrollTop = 0; X.watch(pan); }
  X.layer.appendChild(ov); draw(); /* 화면에 붙인 뒤에 그려야 창 안 말풍선도 나타난다 */
}
function awards(X) {
  const live = X.D.awards.filter(function (a) { return !a.off && a.win && a.win.length; }), cats = ["활동", "캐릭터", "약속"], out = [chapter(X, 2, live.length + "개의 상. 전원 수상, 전원 억울.")];
  cats.concat(live.map(function (a) { return a.cat; }).filter(function (c, i, l) { return c !== "특별상" && cats.indexOf(c) < 0 && l.indexOf(c) === i; })).forEach(function (c, ci) {
    const list = live.filter(function (a) { return a.cat === c; }); if (!list.length) return;
    out.push({ sec: 2, id: "a-cat" + ci, title: c + " 부문", el: function () {
      return sec("goldy", head(c + " 부문", { "활동": "몸으로 증명한 기록", "캐릭터": "성격이 곧 수상 사유", "약속": "말만 한 사람과 해낸 사람" }[c] || c, "봉투를 누르면 시상이 시작돼요."),
        h("div", { class: "wr-envs" }, list.map(function (a, i) { const op = X.opened[a.id]; return h("button", { type: "button", class: "wr-env" + (op ? " open" : ""), onclick: function () { X.snd.pop(); openAward(X, list, i); } }, h("span", { class: "ic", "aria-hidden": "true", text: a.icon }), h("b", { text: a.name }), h("small", { text: op ? a.win.map(function (w) { return X.P(w).nick; }).join(" · ") : "봉인됨" })); })));
    } });
  });
  live.filter(function (a) { return a.cat === "특별상"; }).forEach(function (a) { out.push({ sec: 2, id: "a-" + a.id, title: a.name, el: function () { return sec("goldy", awardBox(X, a)); } }); });
  out.push({ sec: 2, id: "a-hall", title: "명예의 전당", el: function () { return hall(X, live); } }); return out;
}
export function trophies(X) { const w = {}; X.D.awards.forEach(function (a) { if (!a.off) (a.win || []).forEach(function (id) { (w[id] = w[id] || []).push(a); }); }); return w; }
function hall(X, live) {
  const w = trophies(X), ids = Object.keys(w).sort(function (a, b) { return w[b].length - w[a].length; });
  return sec("goldy", head("HALL OF FAME", "명예의 전당", "총 " + live.length + "개의 상, " + ids.length + "명의 수상자. 순위는 트로피 개수예요."), h("div", { class: "wr-hall" }, ids.map(function (id, i) {
    return h("details", { open: id === X.me }, h("summary", null, h("span", { class: "wr-rank", text: i + 1 }), avatar(X, id), h("b", { text: X.P(id).nick }), h("span", { class: "tr", text: w[id].length + "관왕" })), h("ul", null, w[id].map(function (a) { return h("li", null, h("button", { type: "button", onclick: function () { openAward(X, [a], 0); } }, a.name)); }))); })));
}
/* ---------- 04 명언 ---------- */
function quotes(X) {
  const cats = [], out = [chapter(X, 3, "캡처는 남고, 변명은 사라집니다.")]; X.D.quotes.forEach(function (q) { if (!q.off && cats.indexOf(q.cat) < 0) cats.push(q.cat); });
  cats.forEach(function (c, i) { const list = X.D.quotes.filter(function (q) { return q.cat === c && !q.off; }); out.push({ sec: 3, id: "q-" + i, title: "올해의 " + c, el: function () { return sec("", head("발언 기록 " + String(i + 1).padStart(2, "0"), "올해의 " + c), list.map(function (q) { return h("article", { class: "wr-qcard" }, fold(X, q.talk, { main: q.main, max: 10 }), ai(q.ai)); })); } }); });
  if (X.D.boomers.length) out.push({ sec: 3, id: "q-boom", title: "부메랑 발언", el: function () {
    return sec("", head("부메랑 발언", "던진 말은 돌아옵니다", "처음 한 말과 결말, 그리고 걸린 시간."), X.D.boomers.filter(function (b) { return !b.off; }).map(function (b) { return h("article", { class: "wr-boom" }, h("h3", null, b.title + " ", h("small", { text: X.P(b.who).nick })), h("span", { class: "tag", text: "던짐" }), chat(X, b.before, { main: [b.b] }), h("div", { class: "wr-gap" }, h("b", { text: gapText(b.gap) }), h("span", { text: b.gap < 6e4 ? "만에 회수" : "뒤 도착" })), h("span", { class: "tag red", text: "돌아옴" }), chat(X, b.after, { main: [b.a] }), ai(b.ai)); }));
  } });
  return out;
}
/* ---------- 05 멤버 ---------- */
export function memberCardBtn(X, id, label) { const S = X.S, m = S.members[id], e = X.D.members[id] || {}; return h("button", { type: "button", class: "wr-btn gold", text: label, onclick: function () { card.show(X.layer, function () { return card.memberCard(X.year, X.P(id), e, [["올해 보낸 메시지", num(m.n) + "건"], ["톡방 지분 " + m.rank + "위", pct(m.share)], ["받은 트로피", (trophies(X)[id] || []).length + "개"], ["ㅋㅋ가 들어간 메시지", num(m.laugh) + "번"]], ABILS.map(function (a, i) { return [a[0], X.D.abil[id][i]]; }).sort(function (a, b) { return b[1] - a[1]; }), X.sample); }, X.year + " " + X.P(id).nick, X.toast); } }); }
function members(X) {
  const S = X.S, ids = S.order.filter(function (id) { return S.members[id].n; }), out = [chapter(X, 4, "가까이서 관찰한 " + ids.length + "종의 생태 기록.")];
  out.push({ sec: 4, id: "p-all", title: "조직원 명단", el: function () { return sec("", head("조직원 명단", "누구부터 조사할까요?"), h("div", { class: "wr-people" }, ids.map(function (id) { return h("button", { type: "button", onclick: function () { X.go("p-" + id); } }, avatar(X, id, "big"), h("b", { text: X.P(id).nick }), h("small", { text: (X.D.members[id] || {}).alias || "" })); }))); } });
  ids.forEach(function (id) { out.push({ sec: 4, id: "p-" + id, title: X.P(id).nick, el: function () { return report(X, id); } }); }); return out;
}
function report(X, id) {
  const S = X.S, m = S.members[id], e = X.D.members[id] || {}, P = X.P(id), hr = m.hours.indexOf(Math.max.apply(null, m.hours)), mo = m.months.indexOf(Math.max.apply(null, m.months)), tr = trophies(X)[id] || [], q = visible(X, e.quote ? [e.quote] : [])[0], ab = X.D.abil[id], names = ABILS.map(function (a) { return a[0]; });
  const li = function (r) { return r[0] + " " + num(r[1]); }, rows = [["메시지", num(m.n) + "건 · 지분 " + pct(m.share)], ["전체 순위", m.rank + "위"], ["하루 평균", m.perDay.toFixed(1) + "건"], ["출몰 시간", hr + "시"], ["가장 활발한 달", MON[mo]], ["새벽 비율", pct(m.dawn / m.n)], ["많이 쓴 단어", m.words.slice(0, 5).map(li).join(", ") || "-"], ["유독 많이 쓰는 말", m.own.slice(0, 5).map(function (x) { return x[0]; }).join(", ") || "-"], ["가장 많이 부른 사람", m.topMention ? X.P(m.topMention[0]).nick + " " + num(m.topMention[1]) + "번" : "-"], ["가장 많이 대화한 사람", m.partner ? X.P(m.partner[0]).nick + " " + num(m.partner[1]) + "번" : "-"], ["많이 말한 음식", m.foods.length ? li(m.foods[0]) + "번" : "-"], ["대표 이모지", m.emo.length ? li(m.emo[0]) + "번" : "-"], ["ㅋㅋ 메시지", num(m.laugh) + "번"], ["가장 긴 메시지", m.longest ? num(m.longest.len) + "자" + (m.longest.len > 600 ? " (붙여넣기 포함)" : "") : "-"]];
  return sec("wr-report", h("div", { class: "wr-file", style: "--p:" + P.col[0] + ";--po:" + P.col[1] }, h("div", { class: "wr-ftop" }, h("span", { text: "조사 보고서 " + P.no }), h("span", { text: "보안 등급 1급" })), h("div", { class: "wr-pro" }, avatar(X, id, "huge"), h("div", null, eye("AGENT"), h("h2", { text: P.nick }), h("p", { text: e.alias || "" }))), h("div", { class: "wr-stamp sm", "aria-hidden": "true", text: "관찰 완료" })),
    e.trait ? h("p", { class: "wr-lead", text: e.trait }) : null, ai(e.ai, "본부 총평"), q ? h("blockquote", { class: "wr-quote" }, h("p", null, body(q)), h("cite", { text: "올해의 대표 발언 · " + dayText(q.t) })) : null,
    h("h3", { text: "능력치" }), radar(names, ab, svg), h("p", { class: "wr-note", text: "재미용. 톡 통계를 조직 안에서 상대평가한 점수예요 (42~99점)." }),
    h("h3", { text: "수사 기록" }), h("dl", { class: "wr-facts one" }, rows.map(function (r) { return h("div", null, h("dt", { text: r[0] }), h("dd", { text: r[1] })); })),
    e.manual && e.manual.length ? h("div", { class: "wr-manual" }, h("h3", { text: "카톡 사용설명서" }), h("ol", null, e.manual.map(function (x) { return h("li", { text: x }); }))) : null,
    (e.talk || []).length ? h("h3", { text: "현장 포착" }) : null, (e.talk || []).length ? fold(X, e.talk) : null, (e.bright || []).length ? h("h3", { text: "가장 빛난 순간" }) : null, e.brightT ? h("p", { class: "wr-sub", text: e.brightT }) : null, (e.bright || []).length ? fold(X, e.bright, { max: 7 }) : null,
    h("div", { class: "wr-movie" }, eye(X.year + "년을 영화로 만든다면"), h("b", { text: "〈" + (e.movie || "제목 미정") + "〉" }), e.one ? h("p", { text: e.one }) : null), h("div", { class: "wr-duo" }, h("article", null, eye(X.year + 1 + " 추천 목표"), h("p", { text: e.goal || "-" })), h("article", null, eye(X.year + 1 + " 예언 (재미용)"), h("p", { text: e.fore || "-" }))),
    tr.length ? h("div", null, h("h3", { text: "수상 내역 " + tr.length + "개" }), h("div", { class: "wr-chips" }, tr.map(function (a) { return h("button", { type: "button", onclick: function () { openAward(X, [a], 0); }, text: a.name }); }))) : null, h("div", { class: "wr-row" }, memberCardBtn(X, id, "인물 카드 저장")));
}
/* ---------- 06 관계도 ---------- */
function allTalks(D) { const o = []; [D.relations, D.quotes, D.awards, D.legends, D.months, D.quiz, D.dict].forEach(function (l) { (l || []).forEach(function (x) { if (x.talk) o.push(x.talk); }); }); return o; }
function pairTalk(X, a, b) {
  let best = null; allTalks(X.D).forEach(function (t) { let cur = []; visible(X, t).concat(null).forEach(function (m) { if (m && (m.by === a || m.by === b) && !(m.g && cur.length)) { cur.push(m); return; } const both = cur.some(function (z) { return z.by === a; }) && cur.some(function (z) { return z.by === b; }); if (both && (!best || cur.length > best.length)) best = cur; cur = m && (m.by === a || m.by === b) ? [m] : []; }); }); return best ? best.slice(0, 10) : null;
}
function relations(X) {
  const S = X.S, ids = S.order.filter(function (id) { return S.members[id].n; }), out = [chapter(X, 5, "누가 누구에게 답장했는지 전부 셌습니다.")], pk = function (a, b) { return S.pairs[a < b ? a + "|" + b : b + "|" + a]; };
  out.push({ sec: 5, id: "r-map", title: "관계도", el: function () {
    let c = X.me && ids.indexOf(X.me) >= 0 ? X.me : ids[0], sel = null; const map = h("div", { class: "wr-map" }), info = h("div", { class: "wr-pair" });
    function draw() {
      const others = ids.filter(function (x) { return x !== c; }), mx = Math.max.apply(null, others.map(function (o) { const p = pk(c, o); return p ? p.n : 0; }).concat(1)), s = svg("svg", { viewBox: "0 0 320 320", "aria-hidden": "true" }); set(map, s);
      const pos = {}; others.forEach(function (o, i) { const a = -Math.PI / 2 + i * 2 * Math.PI / others.length; pos[o] = [160 + Math.cos(a) * 118, 160 + Math.sin(a) * 118]; }); pos[c] = [160, 160];
      others.forEach(function (o) { const p = pk(c, o), n = p ? p.n : 0; if (n) s.appendChild(svg("line", { x1: 160, y1: 160, x2: pos[o][0], y2: pos[o][1], "stroke-width": (1.5 + 13 * n / mx).toFixed(1), class: sel === o ? "on" : sel ? "off" : "" })); });
      ids.forEach(function (id) { const n = id === c ? 0 : (pk(c, id) || {}).n || 0, b = h("button", { type: "button", class: "wr-node" + (id === c ? " c" : "") + (id === sel ? " on" : ""), style: "left:" + pos[id][0] / 3.2 + "%;top:" + pos[id][1] / 3.2 + "%", "aria-label": X.P(id).nick + (id === c ? " 중심" : " " + num(n) + "번 대화"), onclick: function () { X.snd.pop(); if (id === c) { sel = null; } else if (sel === id) { c = id; sel = null; } else sel = id; draw(); } }, avatar(X, id, "big"), h("b", { text: X.P(id).nick }), id === c ? null : h("small", { text: num(n) })); map.appendChild(b); });
      if (!sel) { const t = others.slice().sort(function (a, b) { return ((pk(c, b) || {}).n || 0) - ((pk(c, a) || {}).n || 0); })[0]; set(info, h("p", { class: "wr-sub", text: josa(X.P(c).nick, "과", "와") + " 가장 많이 주고받은 사람은 " + X.P(t).nick + ". 사진을 누르면 둘의 기록이, 한 번 더 누르면 그 사람 중심으로 바뀌어요." })); return; }
      const p = pk(c, sel) || { n: 0 }, rel = X.D.relations.filter(function (r) { return r.pair.indexOf(c) >= 0 && r.pair.indexOf(sel) >= 0; }), t = rel.length && rel[0].talk ? rel[0].talk : pairTalk(X, c, sel), a = c < sel ? c : sel, b = c < sel ? sel : c;
      set(info, h("h3", { text: X.P(c).nick + " × " + X.P(sel).nick }), rel.length ? h("div", { class: "wr-chips" }, rel.map(function (r) { return h("span", { text: r.name }); })) : null, h("dl", { class: "wr-facts" }, [["주고받은 횟수", num(p.n) + "번"], [X.P(a).nick + " → " + X.P(b).nick, num(p.ab || 0) + "번"], [X.P(b).nick + " → " + X.P(a).nick, num(p.ba || 0) + "번"], ["ㅋㅋㅋ로 받은 답", num(p.laugh || 0) + "번"], ["새벽 대화", num(p.dawn || 0) + "번"], ["먹는 얘기", num(p.food || 0) + "번"]].map(function (r) { return h("div", null, h("dt", { text: r[0] }), h("dd", { text: r[1] })); })), t ? h("h3", { text: "대표 대화" }) : null, t ? fold(X, t) : h("p", { class: "wr-note", text: "둘만의 대표 대화는 아직 골라두지 않았어요." }));
    }
    draw(); return sec("", head("불주먹 관계도", "선이 굵을수록 많이 떠든 사이"), map, info, h("p", { class: "wr-note", text: "카톡에는 누구에게 한 말인지 표시가 없어서, 5분 안에 바로 이어서 말한 것을 대화로 셌어요 (추정)." }));
  } });
  if (X.D.relations.length) out.push({ sec: 5, id: "r-list", title: "공식 관계 인증", el: function () { return sec("", head("공식 관계 인증", X.D.relations.length + "가지 관계"), X.D.relations.map(function (r) { const p = pk(r.pair[0], r.pair[1]); return h("article", { class: "wr-qcard" }, h("div", { class: "wr-rel" }, h("div", { class: "fs" }, avatar(X, r.pair[0], "big"), h("span", { text: r.icon }), avatar(X, r.pair[1], "big")), h("h3", { text: r.name }), h("p", { text: X.P(r.pair[0]).nick + (r.name === "일방적 사랑" ? " → " : " × ") + X.P(r.pair[1]).nick + (p ? " · " + num(p.n) + "번" : "") }), h("small", { text: "기준 · " + r.crit + (r.est ? " · 추정" : "") })), h("p", { class: "wr-reason", text: r.why }), (r.talk || []).length ? fold(X, r.talk, { max: 6 }) : null); })); } });
  return out;
}
/* ---------- 07 유행어 ---------- */
function slang(X) {
  const D = X.D.dict.filter(function (d) { return !d.off; }), out = [chapter(X, 6, "이 방 밖에서는 통하지 않는 언어.")], rank = D.slice().sort(function (a, b) { return b.n - a.n; });
  const copy = rank.map(function (d) { const me = d.first ? (d.users.filter(function (u) { return u[0] === d.first.by; })[0] || [0, 0])[1] : 0; return [d, d.n - me]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
  if (rank.length) out.push({ sec: 6, id: "w-top", title: "유행어 TOP 10", el: function () { return sec("", head("올해의 유행어", "TOP 10"), bars(rank.slice(0, 10).map(function (d) { return { name: d.w, v: d.n, text: num(d.n) + "번" }; })), copy && copy[1] > 0 ? h("div", { class: "wr-movie" }, eye("가장 많이 복제된 표현"), h("b", { text: copy[0].w }), h("p", { text: "처음 쓴 " + X.P(copy[0].first.by).nick + " 말고 다른 사람들이 " + num(copy[1]) + "번 따라 썼어요." })) : null); } });
  if (D.length) out.push({ sec: 6, id: "w-dict", title: "불주먹 국어사전", el: function () { return sec("wr-dict", head("불주먹 국어사전", X.year + " 개정판"), D.map(function (d) { return h("article", { class: "wr-word" }, h("h3", null, d.w, h("small", { text: d.pos })), h("p", { class: "mean", text: d.mean }), h("dl", null, [["최초 기록", d.first ? dayText(d.first.t, true) : "집계 불가"], ["최초 사용 기록자", d.first ? X.P(d.first.by).nick : "집계 불가"], ["누적 사용", num(d.n) + "번 (" + X.year + "년)"], ["주요 사용자", d.users.slice(0, 3).map(function (u) { return X.P(u[0]).nick + " " + num(u[1]); }).join(", ")], ["유래", d.origin || "뜻과 유래는 대화 맥락으로 추정"]].map(function (r) { return h("div", null, h("dt", { text: r[0] }), h("dd", { text: r[1] })); })), h("details", null, h("summary", { text: "실제 사용 예시" }), chat(X, d.talk))); }), h("p", { class: "wr-note", text: "최초 기록은 내보낸 대화 파일" + (X.D.src && X.D.src.from ? " (" + dayText(X.D.src.from, true) + "부터)" : "") + " 안에서 가장 먼저 나온 날이에요." })); } });
  const sp = Object.keys(X.D.speech || {}); if (sp.length) out.push({ sec: 6, id: "w-say", title: "멤버별 말투", el: function () { return sec("", head("성대모사 교본", "멤버별 대표 말투"), h("ul", { class: "wr-say" }, X.S.order.filter(function (id) { return X.D.speech[id]; }).map(function (id) { const s = X.D.speech[id], own = X.S.members[id].own.slice(0, 4).map(function (o) { return o[0] + " " + o[1]; }).join(" · "); return h("li", null, avatar(X, id, "big"), h("div", null, h("b", { text: X.P(id).nick }), h("strong", { text: s[0] }), h("p", { text: s[1] }), own ? h("small", { text: "유독 많이 쓴 말: " + own }) : null)); }))); } });
  return out;
}
/* ---------- 08 수능 ---------- */
export function grade(s) { return s >= 100 ? "불주먹비밀본부 국정원" : s >= 80 ? "불주먹 핵심 간부" : s >= 60 ? "불주먹 정회원" : s >= 40 ? "불주먹 명예회원" : "혹시 단톡방 알림 꺼놨어?"; }
function quiz(X) {
  const Q = X.D.quiz.filter(function (q) { return !q.off; }); const out = [chapter(X, 7, "1년치 톡을 제대로 읽었는지 확인하겠습니다.")]; if (!Q.length) return out;
  out.push({ sec: 7, id: "z-test", title: "불주먹 수능", lock: true, el: function () {
    const box = sec("wr-quiz"), Z = X.quiz || (X.quiz = { i: -1, right: 0, seed: 1 });
    function start() { X.quiz = { i: 0, right: 0, done: null, seed: Math.floor(Math.random() * 1e6) + 1 }; draw(); }
    function draw() {
      const z = X.quiz; box.scrollTop = 0;
      if (z.i < 0) { const board = h("div", { class: "wr-board" }); set(box, head(X.year + "학년도", "불주먹 수능", Q.length + "문제 · 4지선다 · 재수 무제한"), h("ul", { class: "wr-top3" }, h("li", { text: "답을 고르면 실제 대화와 해설이 나와요" }), h("li", { text: "가짜 보기는 문제용으로 만든 설명이고 실제 발언이 아니에요" })), h("button", { type: "button", class: "wr-btn gold big", text: "시험 시작", onclick: start }), board); scores(board); return; }
      if (z.i >= Q.length) { done(z); return; }
      const q = Q[z.i], ord = shuffle(q.o.map(function (_, i) { return i; }), z.seed + z.i * 97), after = h("div", { class: "wr-after" });
      const opts = h("div", { class: "wr-opts" }, ord.map(function (o, k) { return h("button", { type: "button", "data-o": o, onclick: function () { pick(o); } }, h("i", { text: "①②③④⑤"[k] }), h("span", { text: q.o[o] })); }));
      set(box, h("div", { class: "wr-qbar", role: "progressbar", "aria-valuenow": z.i + 1, "aria-valuemax": Q.length }, h("i", { style: "width:" + 100 * (z.i + 1) / Q.length + "%" })), eye(z.i + 1 + " / " + Q.length + " · " + (q.t || "문제")), h("h2", { class: "wr-qq", text: q.q }), opts, after);
      function pick(o) {
        if (z.done === z.i) return; z.done = z.i; const ok = o === q.a; if (ok) z.right++; X.snd[ok ? "ok" : "no"](); box.classList.remove("ok", "no"); void box.offsetWidth; box.classList.add(ok ? "ok" : "no");
        opts.querySelectorAll("button").forEach(function (b) { const v = +b.getAttribute("data-o"); b.disabled = true; if (v === q.a) b.classList.add("right"); else if (v === o) b.classList.add("wrong"); }); if (ok) X.confetti(box, 24);
        set(after, h("p", { class: "wr-verdict", role: "status", text: ok ? "정답입니다!" : "오답입니다. 정답은 '" + q.o[q.a] + "'" }), (q.talk || []).length ? chat(X, q.talk) : null, q.ex ? h("p", { class: "wr-reason", text: q.ex }) : null, h("button", { type: "button", class: "wr-btn gold big", text: z.i === Q.length - 1 ? "성적표 받기" : "다음 문제", onclick: function () { z.i++; draw(); } }));
        setTimeout(function () { after.scrollIntoView({ behavior: X.calm() ? "auto" : "smooth", block: "nearest" }); }, 60);
      }
    }
    function done(z) {
      const s = Math.round(100 * z.right / Q.length), g = grade(s), board = h("div", { class: "wr-board" }); X.snd.fanfare();
      set(box, head("성적표", g), h("div", { class: "wr-hero" }, count(s), h("small", { text: "점" })), h("p", { class: "wr-lead", text: Q.length + "문제 중 " + z.right + "개 맞혔어요." }), h("div", { class: "wr-row" }, h("button", { type: "button", class: "wr-btn gold", text: "성적표 저장", onclick: function () { card.show(X.layer, function () { return card.quizCard(X.year, X.me ? X.P(X.me) : null, s, z.right, Q.length, g, X.sample); }, X.year + " 불주먹 수능", X.toast); } }), h("button", { type: "button", class: "wr-btn", text: "재수하기", onclick: start })), board);
      runCounts(X, box); if (s >= 60) X.confetti(box);
      if (!z.saved && X.me && !X.sample && !X.preview) { z.saved = true; X.store.putScore(X.year, { m: X.me, s: s, n: Q.length }).catch(function () { X.toast("점수를 순위표에 올리지 못했어요."); }).then(function () { scores(board); }); } else scores(board);
    }
    function scores(b) { if (X.sample || X.preview) { set(b, h("p", { class: "wr-note", text: "미리보기에서는 순위표에 점수가 올라가지 않아요." })); return; } X.store.scores(X.year).then(function (l) { const best = {}; l.forEach(function (x) { if (X.S.members[x.m] && (best[x.m] == null || x.s > best[x.m])) best[x.m] = x.s; }); const ids = Object.keys(best).sort(function (a, c) { return best[c] - best[a]; }); set(b, h("h3", { text: "조직원 순위표 (최고 점수)" }), ids.length ? h("ol", { class: "wr-list" }, ids.map(function (id) { return h("li", null, h("b", { text: X.P(id).nick }), h("span", { text: best[id] + "점" })); })) : h("p", { class: "wr-note", text: "아직 응시자가 없어요. 첫 번째가 되어보세요." })); }).catch(function () { set(b, h("p", { class: "wr-note", text: "순위표를 불러오지 못했어요." })); }); }
    draw(); return box;
  } }); return out;
}
/* ---------- 09 레전드 ---------- */
function legends(X) {
  const L = X.D.legends.filter(function (l) { return !l.off; }).sort(function (a, b) { return b.rank - a.rank; }), out = [chapter(X, 8, "10위부터 1위까지, 사건 파일을 차례로 엽니다.")];
  L.forEach(function (l) { out.push({ sec: 8, id: "l-" + l.rank, title: l.rank + "위", el: function () {
    const box = sec("wr-case" + (l.rank === 1 ? " first" : "")), key = "l" + l.rank;
    function closed() { set(box, h("div", { class: "wr-folder" }, eye("사건 파일 제" + X.year + "-" + String(l.rank).padStart(2, "0") + "호"), h("strong", { class: "wr-brank", text: l.rank + "위" }), h("p", { class: "wr-redact", "aria-hidden": "true" }, h("i"), h("i"), h("i")), h("p", { class: "wr-sub", text: "발생 일시 " + (l.t0 ? dayText(l.t0, true) : "기록 없음") }), h("button", { type: "button", class: "wr-btn big", text: "기밀 해제", onclick: function () { X.opened[key] = 1; X.snd.stamp(); if (l.rank === 1) { X.snd.fanfare(); X.confetti(box); } open(); } }))); }
    function open() { set(box, h("div", { class: "wr-stamp sm", "aria-hidden": "true", text: "기밀 해제" }), head(l.rank + "위 · 사건 파일 제" + X.year + "-" + String(l.rank).padStart(2, "0") + "호", l.name), h("dl", { class: "wr-facts one" }, [["발생 일시", l.t0 ? dayText(l.t0, true) + " " + clock(l.t0) : "기록 없음"], ["발생 장소", l.place || "톡방"], ["관련 인물", l.who.map(function (id) { return X.P(id).nick; }).join(", ")], ["관련 메시지", l.n ? num(l.n) + "건" : "집계 불가"], ["소란 지수", l.index ? l.index + " / 100" : "집계 불가"]].map(function (r) { return h("div", null, h("dt", { text: r[0] }), h("dd", { text: r[1] })); })), h("div", { class: "wr-faces" }, l.who.map(function (id) { return avatar(X, id, "big"); })), h("div", { class: "wr-story" }, [["사건 개요", l.ov], ["발단", l.cause], ["전개", l.mid], ["결말", l.end]].map(function (r) { return r[1] ? h("div", null, h("h3", { text: r[0] }), h("p", { text: r[1] })) : null; })), h("h3", { text: "현장 기록" }), fold(X, l.talk, { max: 24 }), ai(l.verdict, "본부 판결"), h("p", { class: "wr-note", text: "순위는 대화를 읽고 정했고, 소란 지수는 메시지 수·웃음·참여 인원으로 따로 계산했어요." })); }
    if (X.opened[key]) open(); else closed(); return box;
  } }); }); return out;
}
/* ---------- 10 엔딩 ---------- */
function ending(X) {
  const E = X.D.ending.map(function (e) { return { h: e.h, talk: visible(X, e.talk) }; }).filter(function (e) { return e.talk.length; }), out = [chapter(X, 9, "웃긴 얘기는 다 했으니, 이제 조금만 진지하게.")];
  E.forEach(function (e, i) { out.push({ sec: 9, id: "e-" + i, title: e.h, mood: "calm", el: function () { return sec("warmy wr-slow", h("p", { class: "wr-eh", text: e.h }), chat(X, e.talk, { warm: true })); } }); });
  out.push({ sec: 9, theme: "night", id: "e-end", title: "엔딩", mood: "calm", el: function () {
    const lines = X.D.closing.length ? X.D.closing : ["별것 아닌 이야기로 시작해서", "서로의 하루를 나누고,", "가끔은 진지하게,", "대부분은 쓸데없이.", "", "그렇게 우리는 올해도", "서로의 일상에 있었습니다.", "", X.year + 1 + "년에도 잘 부탁해.", "우리 오래오래 철없자."];
    return sec("warmy wr-end", h("div", { class: "wr-closing" }, lines.map(function (t, i) { return t ? h("p", { style: "--i:" + i, text: t }) : h("br"); })), h("div", { class: "wr-sign", style: "--i:" + lines.length }, h("div", { class: "wr-faces" }, X.S.order.map(function (id) { return avatar(X, id, "big"); })), h("b", { text: "불주먹비밀본부" }), h("div", { class: "wr-row col" }, h("button", { type: "button", class: "wr-btn", text: "처음부터 다시 보기", onclick: X.replay }), X.me && X.S.members[X.me] ? memberCardBtn(X, X.me, "내 연말결산 카드 저장하기") : null, h("button", { type: "button", class: "wr-btn ghost", text: "불주먹비밀본부로 돌아가기", onclick: X.close }))));
  } }); return out;
}
export function buildPages(X) { return [].concat(numbers(X), months(X), awards(X), quotes(X), members(X), relations(X), slang(X), quiz(X), legends(X), ending(X)); }
