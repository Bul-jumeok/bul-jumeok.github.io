/* 카카오톡 말풍선 재현. 숨긴 톡은 어디에서도 나오지 않는다 */
import { h, dayText, clock } from "./util.js";
export function visible(X, talk) { const hid = X.hid; return (talk || []).filter(function (m) { return m && !hid[m.id]; }); }
export function avatar(X, id, cls) { const P = X.P(id); return h("span", { class: "wr-av " + (cls || ""), style: "--p:" + P.col[0] + ";--po:" + P.col[1] }, P.photo ? h("img", { src: P.photo, alt: "", loading: "lazy" }) : h("b", { text: P.nick.slice(0, 1) })); }
export function body(m) {
  if (m.y === "photo") return h("span", { class: "sys", text: "📷 사진" }); if (m.y === "video") return h("span", { class: "sys", text: "🎬 동영상" }); if (m.y === "call") return h("span", { class: "sys", text: "📞 통화" });
  if (m.y === "emoticon") return h("span", null, h("span", { class: "sys", text: "😊 이모티콘" }), m.x ? h("br") : null, m.x || null); return h("span", { text: m.x });
}
export function chat(X, talk, opt) {
  opt = opt || {}; const list = visible(X, talk), main = opt.main || [], box = h("div", { class: "wr-chat" + (opt.warm ? " warm" : ""), role: "group", "aria-label": "실제 대화" });
  if (!list.length) return h("p", { class: "wr-none", text: "보여줄 대화가 없어요 (숨김 처리됨)" });
  let prev = null, day = "";
  list.forEach(function (m, i) {
    const d = dayText(m.t, opt.year); if (d !== day) { box.appendChild(h("div", { class: "wr-day", text: d })); day = d; } else if (m.g) box.appendChild(h("div", { class: "wr-cut", text: "중간 생략" }));
    const same = prev && prev.by === m.by && !m.g && clock(prev.t) === clock(m.t), mine = X.me === m.by, next = list[i + 1], last = !next || next.by !== m.by || next.g || clock(next.t) !== clock(m.t);
    box.appendChild(h("div", { class: "wr-msg" + (mine ? " mine" : "") + (same ? " same" : "") + (main.indexOf(m.id) >= 0 ? " main" : ""), style: "--i:" + Math.min(i, 14), "data-id": m.id },
      mine ? null : same ? h("span", { class: "wr-av none" }) : avatar(X, m.by), h("div", { class: "wr-mb" }, mine || same ? null : h("b", { class: "wr-who", text: X.P(m.by).nick }), h("div", { class: "wr-line" }, h("div", { class: "wr-bub" }, body(m)), last ? h("time", { text: clock(m.t) }) : null))));
    prev = m;
  });
  return box;
}
/* 긴 대화는 접어 둔다 */
export function fold(X, talk, opt) {
  const list = visible(X, talk), n = (opt && opt.max) || 9; if (list.length <= n + 2) return chat(X, talk, opt);
  let start = 0; if (opt && opt.main && opt.main.length) { const k = list.findIndex(function (m) { return m.id === opt.main[0]; }); if (k > n - 3) start = k - (n - 3); }
  const box = h("div", null, chat(X, list.slice(start, start + n), opt)), b = h("button", { type: "button", class: "wr-more", text: "대화 전체 보기 (" + list.length + "개)", onclick: function () { box.replaceChildren(chat(X, list, opt)); } }); box.appendChild(b); return box;
}
export function ai(text, label) { return text ? h("p", { class: "wr-ai" }, h("span", { text: label || "AI 한마디" }), text) : null; }
