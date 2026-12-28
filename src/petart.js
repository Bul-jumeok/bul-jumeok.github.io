/* 마스코트 그림: 조직 로고(불타는 주먹)에 얼굴과 팔다리를 단 도트 캐릭터. 몽타주처럼 어두운 테두리 + 왼쪽 위 빛.
   작은 격자(64x80)에 도형을 찍고, 같은 색끼리 이어진 칸을 SVG path 로 바꾼다. */
const GW = 64, GH = 80, LINE = "#2b0a08";
const SKIN = ["#ffcf9f", "#ffe6c6", "#ea9f68"], RED = ["#ab1817", "#d2382f", "#7a0d0f"], VAN = ["#fefad8", "#ffffff", "#e2cf9d"], BLK = ["#2c2a35", "#4b4858", "#17151d"], GOLD = ["#f2b01e", "#ffe27a", "#b87408"], PERI = ["#6f83b8", "#9fadd0", "#4d5f92"];
function layer() {
  const a = new Array(GW * GH).fill(null), set = function (x, y, c) { if (x >= 0 && y >= 0 && x < GW && y < GH) a[y * GW + x] = c; }, get = function (x, y) { return x >= 0 && y >= 0 && x < GW && y < GH ? a[y * GW + x] : null; };
  const L = {
    a: a, get: get, px: set,
    rect: function (x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); return L; },
    rr: function (x, y, w, h, r, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = Math.max(r - i - .5, i + .5 - (w - r), 0), dy = Math.max(r - j - .5, j + .5 - (h - r), 0); if (dx * dx + dy * dy <= r * r) set(x + i, y + j, c); } return L; },
    ell: function (cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1) set(x, y, c); } return L; },
    poly: function (p, c) { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const A = p[i], B = p[j]; if ((A[1] > y + .5) !== (B[1] > y + .5) && x + .5 < (B[0] - A[0]) * (y + .5 - A[1]) / (B[1] - A[1]) + A[0]) k = !k; } if (k) set(x, y, c); } return L; },
    line: function (x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); return L; },
    map: function (x, y, rows, pal) { rows.forEach(function (r, j) { for (let i = 0; i < r.length; i++) if (pal[r[i]]) set(x + i, y + j, pal[r[i]]); }); return L; },
    /* 같은 색 덩어리의 오른쪽·아래 가장자리는 어둡게, 왼쪽 위는 밝게 */
    shade: function (c, n) { const src = a.slice(), at = function (x, y) { return x >= 0 && y >= 0 && x < GW && y < GH && src[y * GW + x] === c[0]; }; n = n || 2;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (at(x, y)) { if (!at(x + n, y) || !at(x, y + n)) a[y * GW + x] = c[2]; else if (!at(x - 1, y - 1) && !at(x - 2, y)) a[y * GW + x] = c[1]; } return L; },
    out: function () { const src = a.slice(), f = function (x, y) { return x >= 0 && y >= 0 && x < GW && y < GH && src[y * GW + x]; }; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (!f(x, y) && (f(x - 1, y) || f(x + 1, y) || f(x, y - 1) || f(x, y + 1))) a[y * GW + x] = LINE; return L; },
    add: function (o) { o.a.forEach(function (c, i) { if (c) a[i] = c; }); return L; },
    svg: function (cls) { const m = {}; for (let y = 0; y < GH; y++) for (let x = 0; x < GW;) { const c = a[y * GW + x]; let n = 1; while (x + n < GW && a[y * GW + x + n] === c) n++; if (c) m[c] = (m[c] || "") + "M" + x + " " + y + "h" + n + "v1h-" + n + "z"; x += n; }
      return "<g" + (cls ? ' class="' + cls + '"' : "") + ">" + Object.keys(m).map(function (c) { return '<path fill="' + c + '" d="' + m[c] + '"/>'; }).join("") + "</g>"; }
  };
  return L;
}
/* 불꽃: cx 가운데, by 바닥, w 반폭, t 높이, f 흔들림(0/1) */
function flame(cx, by, w, t, f, pal) {
  const P = pal || ["#d3231a", "#f1581c", "#ffae2b", "#fff0a8"];
  const s = f ? 1 : -1, sh = function (k, c) { const W = w * k, H = t * k, X = function (u) { return cx + u * W; }, Y = function (v) { return by - v * H; };
    return [[X(-.86), by + 4], [X(-1), Y(.22)], [X(-1.04), Y(.5)], [X(-.86) - s, Y(.72)], [X(-.66), Y(.46)], [X(-.52) + s, Y(.84)], [X(-.3), Y(.62)], [X(0) + s * 1.6 * k, Y(1.04)], [X(.3), Y(.64)], [X(.5) + s, Y(.88)], [X(.66), Y(.48)], [X(.92) - s, Y(.7)], [X(1.04), Y(.46)], [X(1), Y(.2)], [X(.86), by + 4]]; };
  const L = layer(); [1, .8, .58, .36].forEach(function (k, i) { if (P[i]) L.poly(sh(k), P[i]); }); return pal ? L : L.out();
}
function egg(crack) {
  const L = layer(); L.ell(32, 53, 18, 23, VAN[0]).shade(VAN, 3);
  L.poly([[32, 36], [36, 44], [41, 47], [42, 56], [38, 62], [32, 64], [26, 62], [22, 56], [23, 48], [27, 50], [28, 43]], "#d3231a"); L.poly([[32, 45], [36, 52], [36, 58], [32, 61], [28, 58], [28, 53]], "#ffae2b");
  [[18, 58], [44, 38], [20, 40], [43, 66]].forEach(function (p) { L.rect(p[0], p[1], 3, 3, "#ffb6a8"); }); L.out();
  if (crack) [[15, 45, 20, 41], [20, 41, 24, 47], [24, 47, 29, 38], [29, 38, 34, 44], [34, 44, 38, 36]].forEach(function (p) { L.line(p[0], p[1], p[2], p[3], LINE); L.line(p[0], p[1] + 1, p[2], p[3] + 1, LINE); });
  return '<g class="pet-b">' + L.svg() + "</g>";
}
const EYE = { K: "#1c0b08", b: "#7a3410", o: "#b8601f", w: "#ffffff" };
function face(cx, y, d, mood, baby, brow, joy) { // y 눈 윗줄, d 눈 사이 반폭
  const L = layer(), S = layer(), sad = mood === "sulk", zz = mood === "sleep", lx = cx - d - 2, rx = cx + d - 2, m = y + 8;
  const shut = function (Q, x) { Q.map(x, y + 3, ["K...K", ".KKK."], EYE); };
  [lx, rx].forEach(function (x, i) {
    if (zz) shut(L, x); else if (joy > 2) { L.map(x - 1, y, ["...K...", "..KyK..", "KKKyKKK", "KyywyyK", ".KyyyK.", "KyyKyyK", "KKK.KKK"], { K: LINE, y: "#ffc93c", w: "#ffffff" }); } else if (joy) { L.map(x, y + 2, ["..K..", ".KKK.", "KK.KK", "K...K"], EYE); } else if (sad) { L.map(x, y + 2, ["KKKKK", ".KbK.", ".KKK."], EYE); } else if (mood === "scare") { L.map(x - 1, y, [".KKKKK.", "KwwwwwK", "KwwwwwK", "KwwKwwK", "KwwwwwK", "KwwwwwK", ".KKKKK."], EYE); } else if (mood === "one") { L.map(x, y + 2, ["KKKKK", "KwbbK", "KbobK", ".KKK."], EYE); } else { S.rect(x, y, 5, 7, SKIN[0]); shut(S, x); L.map(x, y, [".KKK.", "KwwKK", "KwwKK", "KKKbK", "KKboK", "KbowK", ".KKK."], EYE); if (mood === "fire") L.rect(x + 1, y + 1, 3, 5, "#d3231a").rect(x + 1, y + 3, 3, 3, "#ffae2b").rect(x + 2, y + 4, 1, 2, "#fff6cf").rect(x + 1, y + 1, 1, 1, "#ffffff"); }
    if (brow) { const u = sad || mood === "one" || mood === "scare" ? 1 : 0, a = i ? x - 1 : x, b = i ? x + 4 : x + 5; if (i) L.line(a, y - 2 + u, b, y - 4 + u, LINE); else L.line(a, y - 4 + u, b - 1, y - 2 + u, LINE); }
    L.rect(i ? x + 4 : x - 3, y + 7, 4, 2, "#ff9d86");
  });
  if (mood === "eat") L.rr(cx - 3, m - 1, 6, 5, 2, LINE).rect(cx - 1, m + 1, 3, 2, "#e0483e");
  else if (joy > 2 && !baby) L.rr(cx - 6, m - 1, 12, 8, 3, LINE).rect(cx - 5, m, 10, 2, "#fff").rect(cx - 3, m + 3, 6, 3, "#e0483e");
  else if (joy > 1 && !baby) L.rr(cx - 4, m - 1, 8, 6, 2, LINE).rect(cx - 3, m, 6, 1, "#fff").rect(cx - 2, m + 2, 4, 2, "#e0483e");
  else if (joy && !baby) L.map(cx - 4, m, ["K......K", "KK....KK", ".KKKKKK."], EYE);
  else if (mood === "scare") L.map(cx - 5, m + 1, [".KK..KK..KK", "K..KK..KK.."], EYE).map(rx + 7, y - 2, [".c.", "ccc", "ccc", ".c."], { c: "#86b7ea" });
  else if (mood === "hungry") L.map(cx - 4, m, [".KK..KK.", "K..KK..K"], EYE).map(cx + 2, m + 2, ["c.", "cc", "cc"], { c: "#86b7ea" });
  else if (mood === "one") L.map(cx - 4, m + 1, [".KK..KK.", "K..KK..K"], EYE);
  else if (mood === "two" && !baby) L.map(cx - 3, m + 1, ["K....K", ".KKKK."], EYE).map(rx + 7, y - 3, [".c.", "ccc", "ccc", ".c."], { c: "#86b7ea" });
  else if (mood === "fire") L.rr(cx - 5, m - 2, 10, 7, 3, LINE).rect(cx - 4, m - 1, 8, 2, "#fff").rect(cx - 2, m + 2, 4, 2, "#e0483e");
  else if (sad) L.map(cx - 3, m + 1, [".KKKK.", "K....K"], EYE);
  else if (zz) L.rect(cx - 1, m, 2, 3, LINE);
  else if (baby) L.rr(cx - 4, m - 1, 8, 5, 2, "#9fadd0").rect(cx - 1, m, 2, 3, "#fefad8");
  else L.map(cx - 4, m - 1, ["KKKKKKKK", "KwwwwwwK", ".KrrrrK.", "..KKKK.."], { K: LINE, w: "#fff", r: "#e0483e" });
  return zz || sad || mood === "one" || mood === "scare" || joy ? L.svg() : L.svg("pet-open") + S.svg("pet-shut");
}
function fist(cx, top, fw, bot, tx) { // 손가락 넷 + 손바닥 + 엄지
  const L = layer(), x0 = cx - fw * 2, w = fw * 4 + 1, up = [2, 0, 0, 2]; L.rr(x0, top + 5, w, bot - top - 5, Math.round(fw * .7), SKIN[0]);
  up.forEach(function (u, i) { L.rr(x0 + i * fw, top + u, fw + 1, 13, Math.round(fw * .45), SKIN[0]); }); L.shade(SKIN, 2);
  [1, 2, 3].forEach(function (i) { L.line(x0 + i * fw, top + up[i] + 1, x0 + i * fw, top + 9, LINE); }); L.out();
  const T = layer(); T.rr(x0 - 2, bot - 3, tx, fw > 6 ? 7 : 5, 2.5, SKIN[0]).shade(SKIN, 2).rect(x0 - 1 + tx - 5, bot - 2, 2, 2, SKIN[1]).out(); return [L, T];
}
const cache = {};
/* joy: 놀아준 기분 0~3. 불꽃은 밥, 얼굴은 기분을 나타낸다. 삐짐·잠·먹는 중에는 얼굴이 안 바뀐다 */
/* omen: 어젯밤 꿈의 해몽(luck 길몽, dog 개꿈, scare 악몽, seer 예지몽) */
export function petSvg(stage, mood, joy, omen) { if (!stage) omen = ""; const j = stage && ["hungry", "one", "two", "full", "fire", "feast"].indexOf(mood) >= 0 ? joy || 0 : 0, k = stage + mood + j + (omen || ""); return cache[k] || (cache[k] = draw(stage, mood, j, omen)); }
function draw(stage, mood, joy, omen) {
  if (stage === 0) return egg(mood === "crack");
  const baby = stage === 1, sad = mood === "sulk", low = mood === "hungry" ? .2 : sad ? .55 : mood === "sleep" ? .38 : mood === "one" ? .4 : mood === "two" ? .66 : mood === "full" ? .9 : 1, cx = 32, out = [];
  const top = baby ? 46 : 30, bot = baby ? 72 : 60, fw = baby ? 6 : 9, hw = fw * 2;
  /* 불꽃 크기: 밥이 바탕을 정하고, 놀아준 사람이 늘수록 머리 불꽃이 커지고 뒤쪽 불이 붙는다 (1명 없음, 3명 낮은 불, 6명 큰 불) */
  const blue = mood === "feast", h0 = Math.max((baby ? 24 : 28) * low + 4, omen === "luck" ? 19 : 0), big = joy > 2 ? Math.max(h0 + 11, 43) : joy > 1 ? Math.max(h0 + 5, 31) : joy ? Math.max(h0, 17) : h0, ht = baby ? big * .82 : big;
  const wide = (hw + 2) * (.72 + .28 * Math.max(low, [omen === "luck" ? .5 : 0, .5, .85, 1.1][joy || 0])), k = baby ? .7 : 1;
  const tall = function (cls, draw) { return '<g class="' + cls + '">' + draw(0).svg() + '<g transform="translate(0 -80)">' + draw(80).svg() + "</g></g>"; }; // 격자 위로 넘치는 부분은 한 칸 위 격자에 이어 그린다
  const both = function (draw) { [0, 1].forEach(function (f) { out.push(tall("pet-f" + (f + 1), function (d) { return draw(f, d); })); }); };
  const gold = omen === "luck", scare = omen === "scare", aura = gold && (blue || joy > 1 || mood === "fire") ? [["#f0a81a", "#ffd04a", "#ffe99a", "#fffbe0"], blue || joy > 2 ? 92 : mood === "fire" ? joy > 1 ? 78 : 72 : 46] : blue ? [["#2b3f8f", "#4a72d4", "#9fc3fa", "#fefad8"], 92] : joy > 2 ? [["#d3231a", "#f1581c", "#ffae2b", "#fff6cf"], 92] : mood === "fire" ? joy > 1 ? [["#f1581c", "#ffae2b", "#fff6cf"], 78] : [["#ffae2b", "#ffd766", "#fff6cf"], 72] : joy > 1 ? [["#ffae2b", "#ffd766", "#fff6cf"], 46] : null;
  if (aura) both(function (f, d) { return flame(cx + .5, 76 + d, baby ? 22 : 30, aura[1] * k, f, aura[0]); });
  both(function (f, d) { const L = flame(cx + .5, top + 6 + d, wide, ht, f, blue ? ["#2b3f8f", "#4a72d4", "#8fb8f5", "#fefad8"] : gold ? ["#f0a010", "#ffc832", "#ffe584", "#fffbe0"] : null); return gold && !blue ? L.out() : L; });
  if (joy > 2) { const S = layer(), c = blue ? ["#4a72d4", "#fefad8"] : ["#f1581c", "#ffd766"]; [[6, 14], [55, 10], [1, 26], [61, 40], [2, 50]].forEach(function (p) { const y = baby ? p[1] + 22 : p[1]; S.map(p[0], y, [".a.", "aba", ".a."], { a: c[0], b: c[1] }); }); out.push(S.svg("pet-zz")); }
  if (gold) out.push(layer().map(8, baby ? 34 : 20, ["..a..", "..a..", "aabaa", "..a..", "..a.."], { a: GOLD[0], b: "#fff" }).map(52, baby ? 28 : 14, [".a.", "aba", ".a."], { a: GOLD[0], b: "#fff" }).map(3, baby ? 54 : 46, [".a.", "aba", ".a."], { a: GOLD[0], b: "#fff" }).svg("pet-zz"));
  if (mood === "one" && !joy) { // 불이 약해서 연기만 폴폴
    const G = ["#8d8a99", "#b4b1bf", "#6c6a78"], K = layer(); K.ell(cx - 5, top - 13, 3, 3, G[0]).ell(cx - 2, top - 15, 3, 3, G[0]).ell(cx + 5, top - 21, 2.5, 2.5, G[0]).ell(cx + 7, top - 23, 2.5, 2.5, G[0]).shade(G, 1); out.push(K.svg("pet-zz")); }
  const feet = layer(); if (baby) feet.rr(23, 72, 8, 5, 2, SKIN[0]).rr(34, 72, 8, 5, 2, SKIN[0]).shade(SKIN, 2).out();
  else { const shoe = stage >= 4 ? BLK : stage === 3 ? VAN : RED, pant = stage === 5 ? VAN : stage === 2 ? PERI : BLK; feet.rect(24, 69, 7, 6, pant[0]).rect(34, 69, 7, 6, pant[0]).shade(pant, 2).out(); feet.add(layer().rr(21, 74, 11, 5, 2, shoe[0]).rr(33, 74, 11, 5, 2, shoe[0]).shade(shoe, 2).out()); }
  out.push(feet.svg());
  const cloth = [null, null, VAN, BLK, BLK, RED][stage];
  if (!baby) {
    const b = layer(); b.rr(21, 56, 23, 15, 4, cloth[0]).shade(cloth, 2).out();
    if (stage === 2) b.poly([[32, 61], [35, 65], [34, 69], [31, 69], [29, 66]], "#d3231a");
    if (stage === 3) b.line(32, 60, 32, 69, "#fefad8").rect(24, 62, 1, 8, "#fefad8").rect(40, 62, 1, 8, "#fefad8");
    if (stage === 4) b.poly([[26, 58], [39, 58], [32.5, 69]], "#fefad8").poly([[31, 60], [34, 60], [35, 67], [32.5, 70], [30, 67]], "#ab1817");
    if (stage === 5) b.rect(29, 58, 7, 13, "#fefad8").rect(21, 58, 5, 12, "#fefad8").rect(39, 58, 5, 12, "#fefad8").rect(23, 62, 2, 2, "#e2cf9d").rect(40, 65, 2, 2, "#e2cf9d").line(27, 61, 32, 66, "#b87408").line(37, 61, 32, 66, "#b87408").rect(31, 65, 3, 4, "#f2b01e");
    out.push(b.svg());
  }
  const hand = fist(cx, top, fw, bot, baby ? 14 : 18); out.push(hand[0].svg());
  out.push(face(cx + (baby ? 0 : 1), baby ? 55 : 41, baby ? 6 : 8, scare && !joy && ["hungry", "one", "two", "full", "fire"].indexOf(mood) >= 0 ? "scare" : mood, baby, !baby && !joy && !scare, joy)); out.push(hand[1].svg());
  if (!baby) { // 손가락 반창고: 조직원의 훈장
    out.push(layer().rect(cx + 11, top + 5, 6, 4, "#fefad8").rect(cx + 13, top + 6, 2, 2, "#e08a5a").svg()); }
  if (stage === 3) { const H = layer(); H.poly([[13, 34], [32, 36], [52, 34], [52, 38], [32, 40], [13, 38]], RED[0]).poly([[51, 34], [59, 30], [57, 35], [61, 40], [51, 38]], RED[0]).shade(RED, 2).out(); H.rect(30, 36, 5, 4, "#fefad8"); out.push(H.svg()); }
  if (stage === 4) { const H = layer(); H.rr(16, 32, 14, 7, 2, BLK[0]).rr(35, 32, 14, 7, 2, BLK[0]).rect(29, 33, 7, 2, BLK[0]).out().line(19, 37, 22, 34, "#9fadd0").line(20, 37, 23, 34, "#9fadd0").line(38, 37, 41, 34, "#9fadd0").line(39, 37, 42, 34, "#9fadd0"); out.push(H.svg()); }
  if (stage === 5) { const H = layer(); H.poly([[19, 32], [17, 18], [25, 25], [32.5, 14], [40, 25], [48, 18], [46, 32]], GOLD[0]).shade(GOLD, 2).out(); H.rect(31, 26, 4, 4, "#d2382f").rect(23, 27, 3, 3, "#6f83b8").rect(40, 27, 3, 3, "#6f83b8"); out.push(H.svg()); }
  const arm = function (r) { const a = layer(), x = baby ? (r ? 46 : 18) : r ? 48 : 17, y = baby ? 66 : 63, up = (mood === "full" || mood === "fire" || joy > 1) && !baby; // 기분 좋으면 두 주먹 불끈
    const c = baby ? SKIN : cloth, hx = r ? x + (up ? 6 : 3) : x - (up ? 6 : 3), hy = up ? y - (joy > 2 ? 15 : 7) : y + 5; for (let i = 0; i <= 6; i++) a.ell(x + (hx - x) * i / 6, y + (hy - y) * i / 6, baby ? 2 : 3, baby ? 2 : 3, c[0]); a.shade(c, 2).out();
    const f = layer(); f.rr(hx - (baby ? 3 : 4), hy - (baby ? 3 : 4), baby ? 6 : 8, baby ? 6 : 8, 2, SKIN[0]).shade(SKIN, 2).out(); if (!baby) f.line(hx - 2, hy - 4, hx - 2, hy - 2, LINE).line(hx + 1, hy - 4, hx + 1, hy - 2, LINE); a.add(f);
    if (gold && r && !sad) { const w = baby ? 9 : 12, t = baby ? 8 : 10, px = Math.min(63 - w, Math.round(hx - w / 2 + 1)), py = Math.min(78 - t, hy + 3), b = layer(); b.rr(px, py, w, t, 3, RED[0]).rect(px + 2, py - 2, w - 4, 3, RED[0]).shade(RED, 2).out().rect(px + 1, py + 1, w - 2, 1, GOLD[0]).map(px + Math.floor(w / 2) - 2, py + (baby ? 3 : 4), [".g.g", "gggg", ".gg."], { g: GOLD[1] }); a.add(b); } // 복주머니
    return a; };
  if (sad) { const s = layer(); s.line(45, 71, 60, 44, "#8a5a2b").line(46, 71, 61, 44, "#8a5a2b").out(); const g = layer(); g.ell(57, 47, 6, 6, RED[0]).poly([[54, 42], [52, 37], [57, 40], [62, 37], [60, 43]], RED[0]).shade(RED, 2).out(); [[54, 46], [58, 44], [57, 49], [61, 47]].forEach(function (p) { g.rect(p[0], p[1], 2, 2, "#fefad8"); }); out.push(s.svg() + g.svg()); }
  if (omen === "dog") { // 강아지 귀, 코, 혀
    const D = ["#8a5a2b", "#b07a42", "#5f3a17"], e = layer(), ew = baby ? 4 : 5, eh = baby ? 9 : 13; [-1, 1].forEach(function (s) { const x = cx + .5 + s * (hw + (baby ? 1 : 1)); e.ell(x + s, top + (baby ? 7 : 10), ew, eh, D[0]).ell(x - s * 3, top + 2, ew, baby ? 4 : 5, D[0]); }); e.shade(D, 2).out(); out.push(e.svg());
    const fx = cx + (baby ? 0 : 1), fy = baby ? 55 : 41; out.push(layer().map(fx - 3, fy + 4, [".KKKK.", "KwKKKK", ".KKKK."], { K: LINE, w: "#8b8794" }).svg()); if (["two", "full", "fire", "feast"].indexOf(mood) >= 0 || joy > 0 && !sad) out.push(layer().rr(fx - 2, fy + (joy > 1 || mood === "fire" ? 13 : 11), 5, baby ? 5 : 6, 2, "#ff8d8d").rect(fx, fy + (joy > 1 || mood === "fire" ? 13 : 11), 1, 3, "#d9595f").out().svg()); }
  if (scare) { // 이불을 뒤집어쓰고 얼굴만 빼꼼
    const q = layer(), y0 = top - 4, w = hw + (baby ? 5 : 6), X = function (u) { return cx + .5 + u * w; }, e = baby ? 75 : 74; // 정수리는 둥글고 아래로 퍼지는 담요, 밑단은 물결
    q.poly([[X(-.38), y0], [X(.38), y0], [X(.72), y0 + 4], [X(.9), y0 + 12], [X(1), y0 + 24], [X(1.16), e - 1], [X(.95), e + 2], [X(.7), e - 1], [X(.45), e + 2], [X(.2), e - 1], [X(-.05), e + 2], [X(-.3), e - 1], [X(-.55), e + 2], [X(-.8), e - 1], [X(-1.02), e + 2], [X(-1.16), e - 2], [X(-1), y0 + 24], [X(-.9), y0 + 12], [X(-.72), y0 + 4]], PERI[0]).shade(PERI, 3);
    [[-.72, .82], [.74, .8], [-.3, .9], [.32, .9]].forEach(function (c) { const y = Math.round(y0 + (e - y0) * c[1]), x = Math.round(X(c[0])); q.line(x, y, Math.round(x + (c[0] > 0 ? 1 : -1)), e - 1, PERI[2]); });
    for (let y = y0 + 3, i = 0; y < 72; y += 7, i++) for (let x = cx - w + 3 + (i % 2) * 4; x < cx + w - 1; x += 9) if (q.get(x, y) && q.get(x + 1, y + 1)) q.rect(x, y, 2, 2, "#fefad8");
    const a = baby ? 12 : 17, t = baby ? 51 : 36, b = baby ? 71 : 57; q.rr(cx - a, t, a * 2 + 2, b - t, baby ? 7 : 11, null); q.out(); out.push(q.svg());
    const f = layer(), s = baby ? 6 : 8; [cx - (baby ? 9 : 12), cx + (baby ? 3 : 5)].forEach(function (x) { f.rr(x, b - 3, s, s - 1, 2, SKIN[0]); }); f.shade(SKIN, 2).out(); out.push(f.svg()); }
  else out.push(arm(0).svg("pet-al") + arm(1).svg("pet-ar"));
  if (omen === "seer") { // 수정구슬
    const V = ["#9fadd0", "#dfe6f7", "#6f83b8"], R = baby ? 6 : 8, by = baby ? 70 : 65, s = layer(); s.rr(cx - R + 1, by + R - 3, R * 2 - 1, baby ? 4 : 5, 2, GOLD[0]).shade(GOLD, 2).out(); const o = layer(); o.ell(cx + .5, by, R, R, V[0]).shade(V, 2).out(); o.rect(cx - R + 3, by - R + 3, 3, 2, "#fff").rect(cx - R + 2, by - R + 5, 2, 2, "#fff"); s.add(o); out.push(s.svg());
    out.push(layer().map(cx - 1, by - 2, ["..a..", ".aaa.", "aabaa", ".aaa.", "..a.."], { a: "#fefad8", b: "#ab1817" }).map(cx + R + 4, by - R - 2, [".a.", "aba", ".a."], { a: "#fefad8", b: "#fff" }).map(cx - R - 7, by - R + 2, [".a.", "aba", ".a."], { a: "#fefad8", b: "#fff" }).svg("pet-zz")); }
  if (sad) out.push(layer().map(8, baby ? 44 : 30, ["..r.r..", "..r.r..", "rrr.rrr", ".......", "rrr.rrr", "..r.r..", "..r.r.."], { r: "#d2382f" }).svg());
  if (joy > 1) { const N = { K: LINE, r: "#ab1817" }; out.push(layer().map(3, baby ? 40 : 34, [".KKKK", ".K..K", ".K..K", "KK.KK", "KK.KK"], N).map(baby ? 52 : 57, baby ? 34 : 24, ["r.r", "rrr", ".r."], N).svg("pet-zz")); }
  const z = mood === "sleep" ? layer().map(50, baby ? 40 : 22, ["KKKK", "..K.", ".K..", "KKKK"], { K: LINE }).map(56, baby ? 30 : 12, ["KKKKKK", "KKKKKK", "...KK.", "..KK..", ".KK...", "KKKKKK", "KKKKKK"], { K: LINE }).svg("pet-zz") : "";
  return '<g class="pet-b">' + out.join("") + "</g>" + z;
}
