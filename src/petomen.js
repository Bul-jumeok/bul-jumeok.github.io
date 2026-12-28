/* 해몽: 꿈마다 점괘가 하나씩 붙고, 다음 날 하루 동안 마스코트 모습이 달라진다.
   점괘는 날짜로만 정해져서 늦게 넣은 재료 때문에 바뀌지 않는다. 나흘 안에 넷이 한 번씩, 이틀 연속 같은 건 안 나온다 */
function rnd(a, b) { let x = Math.imul(a * 31 + b * 7919 ^ 0x3c6ef372, 0x9e3779b1); x = Math.imul(x ^ x >>> 15, 0x85ebca6b); return (x ^ x >>> 13) >>> 0; }
const KINDS = ["luck", "dog", "scare", "seer"], pick = function (l, day, k) { return l[rnd(day, k) % l.length]; };
function block(b) { const l = KINDS.slice(); for (let i = 3; i > 0; i--) { const j = rnd(b, i) % (i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
export function omenOf(day) { const b = Math.floor(day / 4), l = block(b); if (l[0] === block(b - 1)[3]) { const t = l[0]; l[0] = l[1]; l[1] = t; } return l[day - b * 4]; }
/* 예언의 주인공은 돌아가면서 한 번씩 */
export function starOf(day, crew) { const l = crew.slice().sort(); return l[Math.floor(day / 4) % l.length]; }
export const CURE = 3; // 악몽은 이만큼 놀아주면 풀린다
export const OMENS = {
  luck: { name: "길몽", read: ["이 대목이 재물운이래요. 복이 굴러들어 오는 꿈!", "이 대목에서 황금 냄새가 났대요. 아주 좋은 꿈!", "이 대목은 백 년에 한 번 나오는 복이래요."], now: "오늘은 금빛 불꽃! 복주머니를 들고 다녀요. 쓰다듬으면 복이 옮는대요.",
    say: ["복 받아라! 자, 손 내밀어.", "나 만지면 복 옮는다? 진짜야.", "오늘 뽑기 하면 되는 날이야!", "주머니에 뭐 들었게? 복이지 뭐야."] },
  dog: { name: "개꿈", read: ["이 대목을 풀어보려다 포기했어요. 완벽한 개꿈!", "이 대목은 아무 뜻도 없대요. 개꿈이에요.", "이 대목에서 멍멍 소리가 났대요. 개꿈 확정!"], now: "오늘은 하루 종일 강아지예요. 말을 걸면 멍멍거려요.",
    say: ["멍! 멍멍! (배고프다는 뜻)", "왈! (반갑다는 뜻)", "끼잉… (더 쓰다듬으라는 뜻)", "멍멍멍! (단톡방 봤냐는 뜻)", "으르릉… (간식 뺏지 말라는 뜻)"] },
  scare: { name: "악몽", read: ["이 대목이 너무 무서웠대요. 자다가 소리 질렀어요.", "이 대목에서 벌떡 깼대요. 식은땀 줄줄.", "이 대목은 다시 떠올리기도 싫대요."], now: "무서운 꿈을 꿔서 이불 속에 숨었어요. 세 명이 놀아주면 나와요.", cured: "다 같이 놀아줘서 이불을 걷어찼어요. 이제 하나도 안 무섭대요!",
    say: ["부, 불 끄지 마…", "방금 무슨 소리 안 났어?", "이불 밖은 위험해.", "나 안 무서워. 추운 거야. 진짜야.", "조금만 옆에 있어주라…"] },
  seer: { name: "예지몽", read: ["이 대목에서 미래가 보였대요.", "이 대목은 곧 진짜로 일어난대요. 아마도요.", "이 대목에서 누군가의 얼굴이 스쳐 갔대요."], now: "",
    say: ["보인다… 보여… 너의 야식이…", "수정구슬은 거짓말을 안 해. 가끔 해.", "복채는 밥으로 받아.", "미래의 너는… 지금보다 조금 더 배고파."] }
};
const FATE = ["오늘 안에 커피를 쏠 운명", "지갑이 저절로 열릴 운명", "야식 앞에서 무너질 운명", "뜻밖의 칭찬을 들을 운명", "낮잠을 이기지 못할 운명", "게임방에서 연승할 운명", "하루 종일 웃음이 안 멈출 운명", "단톡방에서 오타로 큰 웃음을 줄 운명", "택배가 예상보다 빨리 올 운명", "먹고 싶던 걸 먹게 될 운명", "오늘의 분위기 메이커가 될 운명", "두목 자리를 살짝 넘볼 운명"];
/* 꿈의 한 대목을 콕 집어서 풀이한다 */
export function readOmen(d) { const o = OMENS[omenOf(d.day)]; return "‘" + pick(d.parts, d.day, 11).x + "’… " + pick(o.read, d.day, 12); }
export function fateOf(day, nick) { return nick + ", " + pick(FATE, day, 13) + "!"; }
