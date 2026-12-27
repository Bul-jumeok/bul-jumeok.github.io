/* 숫자 통계는 전부 여기서 코드로 센다. AI가 만든 숫자는 하나도 없다.
   analyze(msgs, { year, people:{ "카톡 이름": "멤버id" }, names:{ 멤버id:["부르는 말",...] } }) → 화면이 그대로 쓰는 JSON */
import { photoCount, URL_RE } from "./parse.js";

const H = 3600e3, D = 24 * H;
export const LEX = {
  swear: /시[1!ㅣ]?발|씨[1!ㅣ]?발|씨바|시바(?!견|스)|ㅅㅂ|ㅆㅂ|ㅂㅅ|병신|ㅈㄴ|존나|졸라|ㅈ같|좆|개새|ㅅㄲ|새끼|미친|ㅁㅊ|염병|지랄|ㅈㄹ|닥쳐|꺼져/,
  hungry: /배고(프|파|픈|플)|배곱|출출|허기/,
  home: /집에?\s?(가고\s?싶|갈래|가구\s?싶|보내줘|가자고)|퇴근(하고\s?싶|시켜|하구\s?싶)|퇴근\s?언제/,
  quit: /퇴사|사직서|때려\s?치|그만두고/,
  drink: /술|소주|맥주|막걸리|와인|하이볼|소맥|위스키|혼술|숙취|한잔/,
  diet: /다이어트|살\s?빼|살빠|살\s?쪄|살쪘|체중|몸무게|굶/,
  food: /먹|밥|배고|맛있|맛잇|메뉴|간식|야식|배달|치킨|떡볶|라면|고기|커피/,
  shop: /샀|삿|사고\s?싶|살까|지름|질렀|질럿|주문|결제|택배|배송|쿠팡|할인|세일|장바구니|무신사/,
  comfort: /괜찮아|괜찬|고생(했|햇|많|핸)|수고(했|햇|많)|힘내|화이팅|파이팅|홧팅|잘했|잘햇|대단|축하|추카|최고|토닥|걱정\s?마|고마(워|웡)|고맙|감사/,
  worry: /걱정|어떡|어뜩|우짜|불안|무섭|무서워|큰일/,
  positive: /좋아|좋다|조아|조타|굿|최고|대박|신나|행복|예쁘|이쁘|이뿌|예뿌|귀여|긔여|기여워|완벽/,
  react: /^(헐|헉|대박|와+|오+|오오+|미친|ㅁㅊ|진짜\??|레알|ㄹㅇ|캬+|굿|인정|그니까|맞아|맞지|아하|오호|우와|엥|잉|에+|웅+|응+|ㅇㅇ|ㅇㅈ|ㅇㅋ|오키|넹|넵|옹|오옹)[ㅋㅎ!?.~ㅠㅜ]*$/,
  anini: /^아니(?!면)/,
  nag: /(좀|제발|빨리|얼른)\s?.*(해|하자|자라|자|먹어|와|가)|하지\s?마|해야지|했어야지|자야지|챙겨/,
  meet: /만나자|만날(까|래|사람)|보자|볼까|모이자|놀러\s?(와|가)|언제\s?(봐|볼|만나|모여)|갈\s?사람|할\s?사람|번개/,
  book: /예약|몇\s?시에?\s?(볼|만|모)|날짜|일정|총무|정산|장소|숙소|예매/,
  love: /사랑(해|한다|헤|행)|보고\s?(싶|시퍼|싶어)|보고파|알라뷰|알라븅/,
  bday: /생일|생축|해피\s?벌스/,
  want: /집에?\s?(가고\s?싶|갈래|보내줘)|퇴근\s?시켜/,
  dawn: /잠(이)?\s?안\s?(와|옴)|안\s?자|못\s?자|불면/,
  tmi: /방금|오늘\s?(은|아침|점심|저녁)|나\s?지금|나\s?오늘|나\s?어제|똥|화장실|씻/
};
/* 단어 세기: 형태소 분석기가 없으니 띄어쓰기로 자르고 흔한 조사만 떼어낸다 (화면에 '띄어쓰기 기준'이라고 밝힌다) */
const JOSA = /(에서는|에서도|한테는|이라고|이라서|에서|한테|까지|부터|이랑|이라|이나|처럼|보다|으로|하고|라고|은|는|이|가|을|를|에|도|만|의|로|랑|와|과|야|아)$/;
const STOP = new Set(("나 너 내 네 저 제 우리 이거 그거 저거 이게 그게 저게 이건 그건 저건 근데 그런데 그래서 그리고 그러면 그럼 그냥 진짜 완전 너무 약간 아니 아냐 맞아 응 웅 엉 어 아 오 와 헐 헉 음 엥 네 넹 넵 뭐 뭔 왜 어디 언제 누구 어떻게 이제 지금 오늘 내일 어제 다 또 더 덜 좀 안 못 잘 많이 하나 거 게 것 수 때 데 듯 걸 건 겨 여 이 그 저 있어 없어 있는 없는 하는 해 했어 햇어 하고 해서 하면 할 한 된 되 돼 되는 같아 같은 같이 보니까 일단 다시 계속 원래 아직 벌써 하지 그렇게 이렇게 저렇게 그런 이런 저런 언니 언니들 사람 정도 다들 모두 혹시 아마 역시 바로 먼저 하는데 있는데 없는데 했는데 햇는데 아니야 그니까 그러니까 이거는 나는 나도 너도 우리는 내가 니가 네가 나두 난 넌 걍 막 쫌 머 모 겁나 존나 ㅈㄴ 개 제일 거의 하루 번 개나 ㄹㅇ 줄 중 봐 봐봐 보면 보고 갑자기 이미 별로 그때 여기 거기 저기 있음 없음 하니까 했다 햇다 햇더니 했더니 있다 없다 있고 없고 있지 없지 ㅇㅇ ㅇㅋ 사진 동영상 이모티콘 무슨 어떤 아예 전에 대신 하자 할게 할까 했지 햇지 인데 인가 인지 이야 이고 있을 잇는 잇어 잇는데 잇음 업어 업는 시간 생각 얘기 말 진심 해야 해야지 거야 거지 거임 건데 걸로 거기서 여기서 이번 이번에 저번 저번에 처음 다음 마지막 할거 하는거 있으면 없으면 있어서 없어서 가지고 그거는 이제는 얼마 이모티콘 메시지 그래도 근데도 있었 없었 했음 햇음 하는게 되는데 안돼 안되 않아 싶다 싶어 싶은데 바야 해봐 하던데 있던데 이런거 저런거 그런거 이런데 거라 거든 있네 없네 하네 같네 같애 같음 나왔 나온 해도 하나도 하나만 두개 한번 한개 두번 이정도 그정도 아까 우와 하는건 어떡 어떻 이래 그래 그랬 저래 왜케 외케 이케 저케 개많 아닌 아님 아닌데 맞는 맞다 봤어 봣어 봤는데 갔다 왔다 가서 와서 나서 라고 이라 다른 뭔가 하기 하는중 들어 들어가 나가 나와 나오 누가 뭐야 뭐지 머야 머지 뭐해 머해").split(" "));
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*/gu;
export function tokens(text) {
  const out = [];
  text.replace(URL_RE, " ").replace(/@\S+/g, " ").split(/[^가-힣A-Za-z0-9ㄱ-ㅎㅏ-ㅣ]+/).forEach(function (w) {
    w = w.replace(/[ㅋㅎㅠㅜㅡ]+/g, "").replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, function (x) { return x.length > 1 ? x : ""; });
    if (w.length < 2 || STOP.has(w) || /^\d+$/.test(w)) return;
    const s = w.length > 2 ? w.replace(JOSA, "") : w;
    const k = s.length >= 2 ? s : w;
    if (!STOP.has(k)) out.push(k);
  });
  return out;
}
export const FOODS = "치킨 피자 떡볶이 라면 김밥 삼겹살 곱창 막창 족발 보쌈 초밥 회 마라탕 마라샹궈 햄버거 돈까스 국밥 짜장면 짬뽕 탕수육 냉면 파스타 스테이크 샌드위치 샐러드 빵 케이크 케익 아이스크림 커피 아아 라떼 초콜릿 과자 쿠키 두쫀쿠 붕어빵 호떡 만두 김치찌개 된장찌개 부대찌개 제육 닭갈비 닭발 갈비 소고기 대창 육회 쌀국수 우동 칼국수 수제비 비빔밥 볶음밥 오므라이스 카레 찜닭 닭도리탕 감자탕 순대 튀김 핫도그 토스트 귤 딸기 수박 복숭아 포도 사과 망고 고구마 감자 옥수수 요거트 요아정 탕후루 도넛 떡 약과 소금빵 베이글 콩 계란 두부 샤브샤브 편육 월남쌈 전복 새우 대게 킹크랩 랍스터 굴 조개 장어 와플 크로플 빙수 밀크티 버블티".split(" ");
const FOOD_ONE = { "라면": /(^|[\s,.])라면(?!서|은|서)|(컵|봉지|매운|너구리|참깨|끓인|해물|짜장)\s?라면/, "회": /(^|[\s,])회(?=$|[\s,.!?ㅋ~]|를|가|는|랑|도|먹)/, "빵": /빵(?!빵|터|구)/, "떡": /떡(?!볶|락|상|대|해|하|함|져|졌|진|케|칠)/, "콩": /(^|\s|완두|커피)콩(?!이|아빠|스|머)/, "굴": /(^|\s)굴(?=$|\s|을|이|먹)/, "귤": /귤/, "아아": /(^|\s)아아\s?(한\s?잔|마시|마실|마셔|먹|시켜|시킬|샀|주문|를|두\s?잔)|아메리카노/, "감자": /(양념|알|찐|통|구운|튀긴|회오리)감자|감자\s?(튀김|칩|전|빵|샐러드|수프|스프|조림|채|먹)/, "햄버거": /버거(?!워|운)/, "사과": /사과(?!해|하|드|를\s?(해|하)|문)/, "갈비": /갈비(?!뼈)/, "튀김": /튀김/ };
/* 같은 글자가 들어 있을 뿐 뜻이 다른 말은 세기 전에 지운다 */
const NOISE = /미술|기술|수술|요술|마술|예술|입술|학술|술래|상술|새끼(손|발|고양)|시바(견|스)|빵터|초콜릿색/g;
const NOFOOD = /멜빵|대빵|선빵|만빵|몰빵|빵순|죽빵|빵날|빵빵|빵야|빵꾸|빵니|빵댕|찰떡|어떡|헐떡|벌떡|꿀떡꿀떡/g;
const LONG = 600;   /* 이보다 긴 글은 붙여넣기로 보고 단어·말버릇 통계에서 뺀다 */
function foodRe(f) { return FOOD_ONE[f] || new RegExp(f); }

function bump(o, k, n) { o[k] = (o[k] || 0) + (n || 1); }
export function top(o, n) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, n); }
function median(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; }
export function dayKey(t) { return new Date(t).toISOString().slice(0, 10); }
export function clip(m, n) { return { id: m.id, t: m.t, by: m.by, text: m.text.slice(0, n || 400) }; }

export function analyze(all, opt) {
  const people = opt.people, ids = [];
  Object.keys(people).forEach(function (k) { if (ids.indexOf(people[k]) < 0) ids.push(people[k]); });
  const from = Date.UTC(opt.year, 0, 1), to = Date.UTC(opt.year + 1, 0, 1);
  const msgs = [], skipped = {};
  const posts = {}, noise = opt.noise ? new RegExp(opt.noise, "g") : null;   /* 이 방에서만 통하는 이름 때문에 잘못 세는 말 */
  all.forEach(function (m) {
    if (m.type === "notice" && m.t >= from && m.t < to && people[m.who] && /^톡게시판 '(공지|일정|투표)'/.test(m.text)) bump(posts, people[m.who]);
    if (m.t < from || m.t >= to || m.type === "system" || m.type === "notice" || !m.who) return;
    const by = people[m.who]; if (!by) { bump(skipped, m.who); return; }
    msgs.push(Object.assign({}, m, { by: by }));
  });
  if (!msgs.length) throw new Error("이 해의 대화가 없어요");
  const first = msgs[0].t, last = msgs[msgs.length - 1].t;
  const d0 = Math.floor(first / D), days = Math.floor(last / D) - d0 + 1;
  const names = opt.names || {}, nameRe = {};
  ids.forEach(function (id) { if (names[id] && names[id].length) nameRe[id] = new RegExp(names[id].join("|")); });

  const G = { total: msgs.length, days: days, from: dayKey(first), to: dayKey(last), chars: 0, types: {}, months: Array(12).fill(0), dow: Array(7).fill(0), hours: Array(24).fill(0), heat: [], day: {}, kw: {}, laughMsgs: 0, laughChars: 0, cryMsgs: 0 };
  for (let i = 0; i < 7; i++) G.heat.push(Array(24).fill(0));
  const M = {}, words = {}, emo = {}, foods = {}, docs = {};
  ids.forEach(function (id) {
    M[id] = { n: 0, chars: 0, text: 0, photos: 0, videos: 0, emoticons: 0, links: 0, laugh: 0, laughChars: 0, cry: 0, q: 0, months: Array(12).fill(0), hours: Array(24).fill(0), dow: Array(7).fill(0), day: {}, kw: {}, dawn: 0, first: 0, lastOf: 0, shorts: 0, longest: null, longestLaugh: null, burst: { n: 0 }, kill: 0, revive: 0, reviveMax: null, absence: null, replies: [], ment: {}, mentioned: 0, words: {}, emo: {}, foods: {}, starts: {}, laughedAt: 0, pastes: 0, pasteChars: 0, bang: 0, bangMax: null };
  });
  const pair = {}; function P(a, b) { const k = a < b ? a + "|" + b : b + "|" + a; return pair[k] || (pair[k] = { n: 0, ab: 0, ba: 0, dawn: 0, food: 0, drink: 0, swear: 0, laugh: 0, love: 0, months: Array(12).fill(0) }); }
  const mention = {}; ids.forEach(function (a) { mention[a] = {}; });
  const laughFor = {}; ids.forEach(function (a) { laughFor[a] = {}; });
  let run = { by: null, n: 0, start: 0 }, conv = { start: 0, n: 0 }, bestConv = { ms: 0 }, silence = { ms: 0 };
  const lastBy = {}, firstDay = {}, lastDay = {};

  msgs.forEach(function (m, i) {
    const p = M[m.by], d = new Date(m.t), hr = d.getUTCHours(), mo = d.getUTCMonth(), dw = (d.getUTCDay() + 6) % 7, dk = dayKey(m.t), prev = msgs[i - 1];
    G.months[mo]++; G.dow[dw]++; G.hours[hr]++; G.heat[dw][hr]++; bump(G.day, dk);
    p.n++; p.months[mo]++; p.hours[hr]++; p.dow[dw]++; bump(p.day, dk); if (hr < 5) p.dawn++;
    bump(G.types, m.type);
    if (m.type === "photo") p.photos += photoCount(m.text); else if (m.type === "video") p.videos++; else if (m.type === "emoticon") p.emoticons++; else if (m.type === "link") p.links++;
    /* 하루의 시작은 새벽 5시로 본다 */
    const dk5 = dayKey(m.t - 5 * H); if (!firstDay[dk5]) { firstDay[dk5] = m; p.first++; } lastDay[dk5] = m;
    if (lastBy[m.by] != null) { const gap = m.t - lastBy[m.by]; if (!p.absence || gap > p.absence.ms) p.absence = { ms: gap, from: lastBy[m.by], to: m.t }; } lastBy[m.by] = m.t;
    if (prev) {
      const gap = m.t - prev.t;
      if (gap > silence.ms) silence = { ms: gap, from: prev.t, to: m.t, by: m.by, text: m.type === "text" ? m.text.slice(0, 120) : "(" + m.type + ")" };
      if (gap >= 3 * H) { p.revive++; if (!p.reviveMax || gap > p.reviveMax.ms) p.reviveMax = { ms: gap, t: m.t, text: m.text.slice(0, 100) }; const ph = new Date(prev.t).getUTCHours(); if (ph >= 8 && ph < 22) M[prev.by].kill++; }
      if (gap > 10 * 60e3) { conv = { start: m.t, n: 0 }; }
      if (prev.by !== m.by && gap <= 5 * 60e3) {
        const q = P(prev.by, m.by); q.n++; q.months[mo]++; if (m.by < prev.by) q.ab++; else q.ba++; if (hr < 5) q.dawn++;
        if (LEX.food.test(m.text)) q.food++; if (LEX.drink.test(m.text)) q.drink++; if (LEX.swear.test(m.text)) q.swear++; if (LEX.love.test(m.text) || LEX.comfort.test(m.text)) q.love++;
        if (/ㅋㅋㅋ/.test(m.text)) { q.laugh++; bump(laughFor[m.by], prev.by); M[prev.by].laughedAt++; }
        p.replies.push(gap);
      }
    } else conv.start = m.t;
    conv.n++; if (m.t - conv.start > bestConv.ms) bestConv = { ms: m.t - conv.start, from: conv.start, to: m.t, n: conv.n };
    if (run.by === m.by && m.t - run.last <= 10 * 60e3) { run.n++; run.last = m.t; } else run = { by: m.by, n: 1, start: m.t, last: m.t, id: m.id };
    if (run.n > p.burst.n) p.burst = { n: run.n, from: run.start, to: m.t };
    if (!m.text || (m.type !== "text" && m.type !== "link" && m.type !== "emoticon")) return;
    let s = m.text;
    p.text++; p.chars += s.length; G.chars += s.length;
    if (s.length <= 5) p.shorts++;
    const bg = (s.match(/!/g) || []).length; p.bang += bg; if (bg && (!p.bangMax || bg > p.bangMax.n)) p.bangMax = { n: bg, t: m.t, id: m.id };
    if (s.length > LONG) { p.pastes++; p.pasteChars += s.length; }
    if (!p.longest || s.length > p.longest.len) p.longest = { len: s.length, t: m.t, text: s.slice(0, 160), id: m.id };
    if (s.length > LONG) return;
    s = s.replace(NOISE, " "); if (noise) s = s.replace(noise, " ");
    const kk = s.match(/[ㅋㅌ]{2,}|[가-힣]ㅋ+/g), kn = (s.match(/ㅋ/g) || []).length;
    if (/ㅋㅋ/.test(s) || (kk && kn > 1)) { p.laugh++; G.laughMsgs++; } p.laughChars += kn; G.laughChars += kn;
    if (kn && (!p.longestLaugh || kn > p.longestLaugh.n)) p.longestLaugh = { n: kn, t: m.t };
    if (/[ㅠㅜ]/.test(s)) { p.cry++; G.cryMsgs++; }
    if (/[?？]/.test(s)) p.q++;
    Object.keys(LEX).forEach(function (k) { if (LEX[k].test(s)) { bump(p.kw, k); bump(G.kw, k); } });
    ids.forEach(function (o) { if (o !== m.by && nameRe[o] && nameRe[o].test(s)) { bump(mention[m.by], o); M[o].mentioned++; } });
    (s.match(EMOJI) || []).forEach(function (e) { bump(emo, e); bump(p.emo, e); });
    const sf = s.replace(NOFOOD, " ");
    FOODS.forEach(function (f) { if (foodRe(f).test(f === "갈비" ? sf.replace(/닭갈비/g, "") : f === "커피" ? sf.replace(/커피콩/g, "") : sf)) { bump(foods, f); bump(p.foods, f); } });
    const st = s.trim().split(/[\s,.!?ㅋㅠㅜ~]+/)[0]; if (st && st.length <= 5) bump(p.starts, st);
    const seen = {}; tokens(s).forEach(function (w) { bump(words, w); bump(p.words, w); if (!seen[w]) { seen[w] = 1; (docs[w] = docs[w] || {})[m.by] = (docs[w][m.by] || 0) + 1; } });
  });
  Object.keys(lastDay).forEach(function (k) { M[lastDay[k].by].lastOf++; });

  const calendar = []; for (let i = 0; i < days; i++) { const k = dayKey((d0 + i) * D); calendar.push(G.day[k] || 0); }
  const dayList = calendar.map(function (n, i) { return { date: dayKey((d0 + i) * D), n: n }; });
  const busy = dayList.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
  const least = dayList.slice().sort(function (a, b) { return a.n - b.n; }), quietDays = dayList.filter(function (d) { return d.n === 0; }).length;
  const hideRe = [].concat.apply([], ids.map(function (id) { return names[id] || []; })).concat(opt.hide || []).filter(Boolean);
  const nameWords = { has: function (w) { return hideRe.some(function (x) { return w.indexOf(x) >= 0; }); } };
  const wordTop = top(words, 400).filter(function (w) { return !nameWords.has(w[0]); });

  const outM = {};
  const order = ids.slice().sort(function (a, b) { return M[b].n - M[a].n; });
  ids.forEach(function (id) {
    const p = M[id], act = Object.keys(p.day).length;
    /* 이 사람만 유독 많이 쓰는 말 (전체 대비 비율) */
    const own = Object.keys(p.words).filter(function (w) { return p.words[w] >= 8 && !nameWords.has(w); }).map(function (w) { const a = p.words[w] / p.n, b = (words[w] - p.words[w] + 1) / (G.total - p.n); return [w, p.words[w], Math.log(a / b) * Math.sqrt(p.words[w])]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 12).map(function (x) { return [x[0], x[1]]; });
    let pt = null, pn = 0; ids.forEach(function (o) { if (o === id) return; const q = P(id, o); if (q.n > pn) { pn = q.n; pt = o; } });
    outM[id] = {
      n: p.n, posts: posts[id] || 0, share: p.n / G.total, rank: order.indexOf(id) + 1, perDay: p.n / days, active: act, chars: p.chars, avgLen: p.text > p.pastes ? (p.chars - p.pasteChars) / (p.text - p.pastes) : 0, pastes: p.pastes, bang: p.bang, bangMax: p.bangMax, text: p.text,
      photos: p.photos, videos: p.videos, emoticons: p.emoticons, links: p.links, laugh: p.laugh, laughChars: p.laughChars, longestLaugh: p.longestLaugh, cry: p.cry, q: p.q,
      months: p.months, hours: p.hours, dow: p.dow, dawn: p.dawn, first: p.first, lastOf: p.lastOf, shorts: p.shorts, longest: p.longest, burst: p.burst, kill: p.kill, revive: p.revive, reviveMax: p.reviveMax,
      absence: p.absence, reply: median(p.replies), fast: p.replies.length ? p.replies.filter(function (x) { return x < 60e3; }).length / p.replies.length : 0, repliesN: p.replies.length,
      kw: p.kw, mention: mention[id], mentioned: p.mentioned, topMention: top(mention[id], 1)[0] || null, partner: pt ? [pt, pn] : null, words: top(p.words, 40).filter(function (w) { return !nameWords.has(w[0]); }).slice(0, 10), own: own,
      emo: top(p.emo, 5), foods: top(p.foods, 5), starts: top(p.starts, 8), laughFor: laughFor[id], laughedAt: p.laughedAt
    };
  });
  return {
    v: 1, year: opt.year, order: order, skipped: skipped,
    total: G.total, days: days, from: G.from, to: G.to, perDay: G.total / days, chars: G.chars, types: G.types,
    photos: ids.reduce(function (a, id) { return a + M[id].photos; }, 0),
    months: G.months, dow: G.dow, hours: G.hours, heat: G.heat, calendar: calendar, busy: busy, least: least[0], zeroDays: quietDays, silence: silence, conv: bestConv,
    laughMsgs: G.laughMsgs, laughChars: G.laughChars, cryMsgs: G.cryMsgs, kw: G.kw, words: wordTop.slice(0, 60), emo: top(emo, 12), foods: top(foods, 15), members: outM, pairs: pair,
    monthTop: G.months.map(function (n, mo) { if (!n) return null; const b = order.slice().sort(function (x, y) { return M[y].months[mo] - M[x].months[mo]; })[0]; return [b, M[b].months[mo]]; })
  };
}
