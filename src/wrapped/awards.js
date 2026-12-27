/* 숫자로 정해지는 상: 이름과 기준만 여기 있고, 후보와 수상자는 analyze()가 센 값으로 자동 계산된다.
   수상 소감·근거 대화처럼 사람이(또는 AI가) 읽고 쓴 글은 결과 파일에만 있다. */
const n0 = function (n) { return Math.round(n).toLocaleString("ko-KR"); };
const pct = function (x) { return (x * 100).toFixed(1) + "%"; };
const DAY = 864e5;
export function span(ms) {
  const d = Math.floor(ms / DAY), hr = Math.floor(ms % DAY / 36e5), mi = Math.round(ms % 36e5 / 6e4);
  return d >= 3 ? d + "일" + (hr ? " " + hr + "시간" : "") : d ? d * 24 + hr + "시간" : hr ? hr + "시간" + (mi ? " " + mi + "분" : "") : mi + "분";
}
function kw(k) { return function (m) { return m.kw[k] || 0; }; }
function rate(k) { return function (m) { return m.text >= 500 ? (m.kw[k] || 0) / m.text : 0; }; }
function rateTxt(k) { return function (v, m) { return pct(v) + " (" + n0(m.kw[k] || 0) + "번)"; }; }
const cnt = function (unit) { return function (v) { return n0(v) + unit; }; };
/* id, 분류, 아이콘, 이름, 선정 기준, 값, 표시, 추정 여부 */
export const STAT_AWARDS = [
  ["loud", "활동", "📢", "올해의 확성기상", "메시지를 가장 많이 보낸 사람", function (m) { return m.n; }, cnt("건")],
  ["alive", "활동", "🫥", "살아는 계시죠상", "가장 오래 말이 없었던 기간", function (m) { return m.absence ? m.absence.ms : 0; }, span],
  ["dawn", "활동", "🌙", "잠은 죽어서 자상", "새벽 0시~5시에 보낸 메시지 수", function (m) { return m.dawn; }, cnt("건")],
  ["first", "활동", "⏰", "인간 모닝콜상", "새벽 5시 이후 그날의 첫 메시지를 보낸 날 수", function (m) { return m.first; }, cnt("일")],
  ["last", "활동", "🔒", "불 끄고 가상", "그날의 마지막 메시지를 보낸 날 수", function (m) { return m.lastOf; }, cnt("일")],
  ["fast", "활동", "📱", "너 폰만 보니상", "남의 말에 1분 안에 이어 말한 비율 (답장 300번 이상, 시각이 분 단위라 추정)", function (m) { return m.repliesN >= 300 ? m.fast : 0; }, pct, true],
  ["paper", "활동", "📄", "논문 제출하셨상", "메시지 하나의 최대 글자 수 (붙여넣기 포함)", function (m) { return m.longest ? m.longest.len : 0; }, cnt("자")],
  ["enter", "활동", "↩️", "엔터키 압수상", "10분 안에 남이 끼어들 틈 없이 혼자 연달아 보낸 최대 개수", function (m) { return m.burst.n; }, cnt("연타")],
  ["kill", "활동", "🧊", "갑분싸상", "낮(8~22시)에 이 사람 말을 끝으로 3시간 넘게 조용해진 횟수", function (m) { return m.kill; }, cnt("번")],
  ["revive", "활동", "⚡", "죽은 톡방도 살리상", "3시간 넘게 조용하던 방에 먼저 말을 건 횟수", function (m) { return m.revive; }, cnt("번")],
  ["photo", "활동", "📸", "갤러리 공유하셨상", "올린 사진 장 수", function (m) { return m.photos; }, cnt("장")],
  ["emoticon", "활동", "🎭", "이모티콘 부자상", "보낸 이모티콘 수", function (m) { return m.emoticons; }, cnt("개")],
  ["link", "활동", "🔗", "인간 알고리즘상", "공유한 링크 수", function (m) { return m.links; }, cnt("개")],
  ["bang", "활동", "❗", "느낌표 공장장상", "메시지 하나에 넣은 느낌표 최대 개수", function (m) { return m.bangMax ? m.bangMax.n : 0; }, cnt("개")],
  ["cinder", "활동", "👠", "신데렐라상", "새벽 0시~5시 메시지가 가장 적은 사람 (1년에 1,000건 이상 보낸 사람 중)", function (m) { return m.n >= 1000 ? 1 / (1 + m.dawn) : 0; }, function (v, m) { return "새벽 메시지 " + m.dawn + "건"; }],
  ["laugh", "캐릭터", "🤣", "웃음이 헤프상", "글 메시지 중 ㅋㅋ가 들어간 비율", function (m) { return m.text >= 500 ? m.laugh / m.text : 0; }, function (v, m) { return pct(v) + " (" + n0(m.laugh) + "번)"; }],
  ["button", "캐릭터", "🎯", "말만 하면 터지상", "내 말 바로 뒤에 남의 ㅋㅋㅋ가 따라온 비율", function (m) { return m.n >= 500 ? m.laughedAt / m.n : 0; }, function (v, m) { return pct(v) + " (" + n0(m.laughedAt) + "번)"; }],
  ["cry", "캐릭터", "😭", "눈물이 마르지 않상", "글 메시지 중 ㅠㅜ가 들어간 비율", function (m) { return m.text >= 500 ? m.cry / m.text : 0; }, function (v, m) { return pct(v) + " (" + n0(m.cry) + "번)"; }],
  ["swear", "캐릭터", "🌋", "분노조절잘안되상", "욕설·비속어가 들어간 메시지 수 ('미친', 'ㅈㄴ' 포함)", kw("swear"), cnt("번")],
  ["warm", "캐릭터", "🧣", "세상은 아직 따뜻하상", "축하·고마워·고생했어 같은 말이 들어간 메시지 수", kw("comfort"), cnt("번")],
  ["home", "캐릭터", "🏠", "집에가고싶상", "'집에 가고 싶다', '퇴근시켜줘' 계열 메시지 수", kw("home"), cnt("번")],
  ["eat", "캐릭터", "🍚", "먹으려고 태어났상", "글 메시지 중 먹는 얘기 비율", rate("food"), rateTxt("food")],
  ["drink", "캐릭터", "🍺", "간이 안녕하신가상", "글 메시지 중 술 얘기 비율", rate("drink"), rateTxt("drink")],
  ["shop", "캐릭터", "💸", "통장이 스쳐지나가상", "글 메시지 중 샀다·택배·할인 얘기 비율", rate("shop"), rateTxt("shop")],
  ["react", "캐릭터", "👏", "리액션이 밥먹여주상", "글 메시지 중 '헐', '대박', '웅' 같은 순수 맞장구 비율", rate("react"), rateTxt("react")],
  ["anini", "캐릭터", "🙅", "말끝마다 아니상", "'아니'로 시작하는 메시지 비율", rate("anini"), rateTxt("anini")],
  ["tmi", "캐릭터", "📣", "올해의 TMI상", "글 메시지 중 '방금', '나 지금', 씻는 얘기, 똥 얘기의 비율", rate("tmi"), rateTxt("tmi")],
  ["worry", "캐릭터", "😰", "걱정도 팔자상", "글 메시지 중 걱정·불안·무섭다 비율", rate("worry"), rateTxt("worry")],
  ["happy", "캐릭터", "🌞", "긍정왕상", "글 메시지 중 좋다·예쁘다·귀엽다 비율", rate("positive"), rateTxt("positive")],
  ["nag", "캐릭터", "👵", "엄마보다 엄마 같상", "글 메시지 중 '~해라', '하지 마', '챙겨' 같은 잔소리 비율", rate("nag"), rateTxt("nag")],
  ["meet", "약속", "🤙", "일단 만나상", "'보자', '할 사람', '언제 볼까' 같은 말의 수", kw("meet"), cnt("번")],
  ["push", "약속", "📋", "불주먹 추진위원장상", "톡게시판에 공지·일정·투표를 올린 횟수", function (m) { return m.posts; }, cnt("번")]
].map(function (a) { return { id: a[0], cat: a[1], icon: a[2], name: a[3], crit: a[4], val: a[5], fmt: a[6], est: !!a[7] }; });
/* 후보 3명과 1등(동점이면 공동 수상) */
export function statAward(def, S) {
  const list = S.order.map(function (id) { return { id: id, v: def.val(S.members[id]) }; }).filter(function (x) { return x.v > 0; })
    .sort(function (a, b) { return b.v - a.v; });
  if (!list.length) return null;
  const win = list.filter(function (x) { return x.v === list[0].v; }).map(function (x) { return x.id; });
  return { noms: list.slice(0, Math.max(3, win.length)).map(function (x) { return { who: [x.id], v: def.fmt(x.v, S.members[x.id]) }; }), win: win };
}
/* 100점 만점 능력치: 조직 안에서의 상대평가 (재미용) */
export const ABILS = [
  ["수다력", function (m) { return Math.log(m.n); }], ["추진력", function (m) { return ((m.kw.meet || 0) + (m.posts || 0) * 4) / m.text; }],
  ["공감력", function (m) { return ((m.kw.comfort || 0) * 3 + (m.kw.react || 0)) / m.text; }], ["드립력", function (m) { return m.laughedAt / m.n; }],
  ["귀차니즘", function (m) { return -m.active; }], ["잔소리력", function (m) { return (m.kw.nag || 0) / m.text; }],
  ["먹방력", function (m) { return (m.kw.food || 0) / m.text; }], ["리액션력", function (m) { return ((m.kw.react || 0) + m.laugh) / m.text; }],
  ["긍정력", function (m) { return (m.kw.positive || 0) / m.text; }], ["TMI력", function (m) { return (m.kw.tmi || 0) / m.text; }]
];
export function abilities(S) {
  const out = {}; S.order.forEach(function (id) { out[id] = []; });
  ABILS.forEach(function (a) {
    const v = S.order.map(function (id) { return S.members[id].text ? a[1](S.members[id]) : 0; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
    S.order.forEach(function (id, i) { out[id].push(hi > lo ? Math.round(42 + 57 * (v[i] - lo) / (hi - lo)) : 70); });
  });
  return out;
}
