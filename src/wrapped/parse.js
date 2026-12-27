/* 카카오톡 대화 내보내기 → 메시지 배열. 브라우저와 Node(tools/) 양쪽에서 같은 코드를 쓴다.
   대응 형식: PC(.txt) · 안드로이드(.txt) · 아이폰(.txt, 12/24시간제) · 맥(.csv)
   결과 메시지: { id, t(그 지역 시각을 UTC로 본 ms), who(내보내기에 적힌 이름), type, text } */
const RE_PC_DAY = /^-{3,}\s*(\d{4})년 (\d{1,2})월 (\d{1,2})일.*?-{3,}\s*$/;
const RE_PC_MSG = /^\[(.+?)\] \[(오전|오후|AM|PM)?\s*(\d{1,2}):(\d{2})\s*(AM|PM)?\] ([\s\S]*)$/;
const RE_DAY = /^(\d{4})년 (\d{1,2})월 (\d{1,2})일 (?:월|화|수|목|금|토|일)요일\s*$/;
const RE_AOS = /^(\d{4})년 (\d{1,2})월 (\d{1,2})일 (오전|오후)?\s*(\d{1,2}):(\d{2})(?:, (.+?) : ([\s\S]*)|, ([\s\S]*))$/;
const RE_IOS = /^(\d{4})\. (\d{1,2})\. (\d{1,2})\. (오전|오후)?\s*(\d{1,2}):(\d{2})(?:, (.+?) : ?([\s\S]*)|[:,] ([\s\S]*))$/;

function hour(ap, h) { h = +h; if (ap === "오후" || ap === "PM") return h % 12 + 12; if (ap === "오전" || ap === "AM") return h % 12; return h; }
export function hash(s) {
  let a = 0x811c9dc5, b = 0x1b873593;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519) ^ (b >>> 13); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
export const URL_RE = /https?:\/\/[^\s]+/g;
export function typeOf(text) {
  const s = text.trim();
  if (/^사진( \d+장)?$/.test(s) || /^<사진 읽지 않음>$/.test(s)) return "photo";
  if (/^동영상$/.test(s)) return "video";
  if (/^이모티콘(\s|$)/.test(s)) return "emoticon";
  if (/^(음성메시지|보이스톡|페이스톡|라이브톡|그룹콜)/.test(s) && s.length < 40) return "call";
  if (/^파일: /.test(s)) return "file";
  if (/^(삭제된 메시지입니다\.?|메시지가 삭제되었습니다\.?)$/.test(s)) return "deleted";
  if (/^샵검색: ?#/.test(s)) return "search";
  if (/^(지도: |투표|일정|공지|송금|카카오페이|선물)/.test(s) && /^(지도: |투표 (등록|종료)|.{0,20}(보냈어요|받으세요))/.test(s)) return "system";
  if (/^(톡게시판 '|보이스룸이 |라이브톡이 )/.test(s)) return "notice";
  if (/https?:\/\//.test(s)) return "link";
  return "text";
}
/* "사진 3장" 은 3장으로 센다 */
export function photoCount(text) { const m = /^사진 (\d+)장/.exec(text.trim()); return m ? +m[1] : 1; }

function parseCsv(raw) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (q) { if (c === '"') { if (raw[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && raw[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.length > 1) rows.push(row); row = []; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
/* 파일 하나 → [{t, who, text}] (who 가 null 이면 입장/퇴장 같은 시스템 메시지) */
export function parseOne(raw) {
  raw = String(raw).replace(/^\uFEFF/, "");
  const out = [];
  if (/^"?Date"?,"?User"?,"?Message"?/i.test(raw)) {
    parseCsv(raw).slice(1).forEach(function (r) {
      const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):?(\d{2})?/.exec(r[0]); if (!m) return;
      out.push({ t: Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)), who: r[1] || null, text: r.slice(2).join(",") });
    });
    return { format: "mac-csv", msgs: out };
  }
  let day = null, last = null, format = "unknown";
  raw.split(/\r\n|\n|\r/).forEach(function (line) {
    let m;
    if ((m = RE_PC_DAY.exec(line))) { day = [+m[1], +m[2] - 1, +m[3]]; last = null; format = "pc"; return; }
    if (RE_DAY.test(line)) { last = null; return; }
    if (day && (m = RE_PC_MSG.exec(line))) {
      last = { t: Date.UTC(day[0], day[1], day[2], hour(m[2] || m[5], m[3]), +m[4]), who: m[1], text: m[6] }; out.push(last); return;
    }
    if ((m = RE_IOS.exec(line)) || (m = RE_AOS.exec(line))) {
      if (format === "unknown") format = /^\d{4}\./.test(line) ? "ios" : "android";
      last = { t: Date.UTC(+m[1], +m[2] - 1, +m[3], hour(m[4], m[5]), +m[6]), who: m[7] || null, text: m[7] ? m[8] : (m[9] || "") };
      out.push(last); return;
    }
    if (last) last.text += "\n" + line;      /* 여러 줄 메시지 */
  });
  out.forEach(function (x) { x.text = x.text.replace(/\s+$/, ""); });
  return { format: format, msgs: out };
}
/* 여러 파일 합치기: 기간이 겹치는 파일끼리만 중복을 지운다 (같은 분에 똑같이 두 번 친 'ㅋㅋㅋ'는 살려야 하니까) */
export function parseFiles(files) {
  const parts = files.map(function (f) { const p = parseOne(f.text); return { name: f.name, format: p.format, msgs: p.msgs }; }).filter(function (p) { return p.msgs.length; });
  parts.sort(function (a, b) { return a.msgs[0].t - b.msgs[0].t; });
  let all = [], dup = 0;
  parts.forEach(function (p) {
    const end = all.length ? all[all.length - 1].t : -Infinity, start = p.msgs[0].t;
    if (start >= end) { all = all.concat(p.msgs); return; }
    const have = new Map();
    all.forEach(function (m) { if (m.t >= start) { const k = m.t + "|" + m.who + "|" + m.text; have.set(k, (have.get(k) || 0) + 1); } });
    const add = p.msgs.filter(function (m) { const k = m.t + "|" + m.who + "|" + m.text, n = have.get(k) || 0; if (n) { have.set(k, n - 1); dup++; return false; } return true; });
    all = all.concat(add);
    all = all.map(function (m, i) { return [m, i]; }).sort(function (a, b) { return a[0].t - b[0].t || a[1] - b[1]; }).map(function (x) { return x[0]; });
  });
  const seen = {}; let deleted = 0;
  all.forEach(function (m) {
    /* 아이폰 내보내기는 삭제된 메시지를 앞 메시지의 다음 줄로 붙여 놓는다 */
    m.text = m.text.replace(/(\n메시지가 삭제되었습니다\.)+\s*$/, function (x) { deleted += x.split("\n").length - 1; return ""; });
    m.type = m.who == null ? "system" : typeOf(m.text);
    const k = hash(m.t + "|" + m.who + "|" + m.text); seen[k] = (seen[k] || 0) + 1; m.id = k + (seen[k] > 1 ? "-" + seen[k] : "");
    if (m.type === "emoticon") m.text = m.text.trim().replace(/^이모티콘\s*/, "");   /* 이모티콘과 같이 보낸 글만 남긴다 */
  });
  return { msgs: all, dup: dup, deleted: deleted, files: parts.map(function (p) { return { name: p.name, format: p.format, n: p.msgs.length, from: p.msgs[0].t, to: p.msgs[p.msgs.length - 1].t }; }) };
}
/* 민감한 숫자 가리기: 전화번호 · 주민번호 · 카드/계좌 · 이메일 · 상세주소 · 비밀번호로 보이는 것 */
export function mask(text) {
  return String(text)
    .replace(/https?:\/\/[^\s]+/g, "[링크]")
    .replace(/\b01[016789][-. ]?\d{3,4}[-. ]?\d{4}\b/g, "[전화번호 가림]")
    .replace(/\b0\d{1,2}[-. ]\d{3,4}[-. ]\d{4}\b/g, "[전화번호 가림]")
    .replace(/\b\d{6}[- ]?[1-4]\d{6}\b/g, "[주민번호 가림]")
    .replace(/\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b/g, "[카드번호 가림]")
    .replace(/\b\d{2,6}-\d{2,6}-\d{2,8}(-\d{1,6})?\b/g, function (m) { return /^20\d\d-\d\d?-\d\d?$/.test(m) ? m : "[계좌번호 가림]"; })
    .replace(/\b\d{11,16}\b/g, "[번호 가림]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[이메일 가림]")
    .replace(/[가-힣0-9]+(?:로|길) ?\d+(?:-\d+)?(?:번길 ?\d+)?(?: ?\d+동)?(?: ?\d+호)?(?=[\s,.)]|$)/g, "[주소 가림]")
    .replace(/\d+동 ?\d+호/g, "[주소 가림]")
    .replace(/(비번|비밀번호|패스워드|password)(\s*[:은는]?\s*)[^\s]{4,}/gi, "$1$2[가림]");
}
