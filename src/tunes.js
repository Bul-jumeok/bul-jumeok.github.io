/* 게임방 배경음악: 직접 지은 다섯 곡. 음 표기는 캐럴과 같다("음이름 박자", R = 쉼표), 모두 4박자
   feel: 반주 방식, swing: 엇박을 미는 정도 */
export const TUNES = {
  lounge: { name: "비밀본부 라운지", bpm: 100, swing: 0.13, feel: "lofi", vol: 1, cut: 5200,
    notes: "R 0.5 A4 0.5 C5 0.5 E5 1 D5 0.5 C5 1 | B4 1.5 G4 0.5 B4 2 | R 0.5 F4 0.5 A4 0.5 C5 1 B4 0.5 A4 1 | G4 1.5 A4 0.5 B4 2 | R 0.5 A4 0.5 C5 0.5 E5 1 G5 0.5 E5 1 | D5 1 B4 1 G4 2 | A4 1 C5 1 B4 0.5 A4 0.5 G4 1 | E4 3 R 1 | " +
           "E5 1 D5 0.5 C5 0.5 A4 2 | G4 1 B4 1 D5 2 | C5 1 A4 0.5 C5 0.5 E5 2 | D5 0.5 E5 0.5 D5 0.5 C5 0.5 G4 2 | F4 0.5 A4 0.5 C5 1 D5 1 C5 1 | B4 1.5 A4 0.5 G4 1 D5 1 | C5 2 B4 0.5 G4 0.5 E4 1 | R 2 D4 0.5 E4 0.5 G4 1",
    chords: ["FM7", "Em7", "Dm7", "G7", "FM7", "Em7", "Dm7 G7", "CM7", "Am7", "Em7", "FM7", "CM7", "Dm7", "G7", "CM7", "G7"] },
  calm: { name: "생각하는 산책", bpm: 108, swing: 0, feel: "bossa", vol: 0.9, cut: 4800,
    notes: "B4 1.5 D5 0.5 F#5 1 E5 1 | D5 3 R 1 | C5 1.5 E5 0.5 G5 1 E5 1 | F#5 2 D5 2 | D5 1 B4 1 A4 1 B4 1 | G4 3 R 1 | A4 1 C5 1 E5 1 C5 1 | D5 1.5 C5 0.5 A4 2 | " +
           "E5 1.5 D5 0.5 C5 1 B4 1 | D5 2 B4 2 | C5 1.5 B4 0.5 A4 1 G4 1 | B4 3 R 1 | G4 1 A4 1 B4 1 C5 1 | D5 1.5 E5 0.5 F#5 2 | G5 1 F#5 0.5 D5 0.5 B4 2 | A4 2 R 2",
    chords: ["GM7", "GM7", "Am7", "D7", "Bm7", "Em7", "Am7", "D7", "CM7", "Bm7", "Am7", "GM7", "CM7", "D7", "GM7", "D7"] },
  play: { name: "불주먹 출동", bpm: 124, swing: 0.05, feel: "funk", vol: 0.88, cut: 6200,
    notes: "F4 0.5 A4 0.5 C5 0.5 A4 0.5 R 0.5 C5 0.5 D5 0.5 C5 0.5 | A4 1 F4 0.5 A4 0.5 R 1 A4 0.5 C5 0.5 | D5 0.5 D5 0.5 C5 0.5 Bb4 0.5 R 0.5 D5 0.5 F5 1 | E5 1 C5 0.5 D5 0.5 E5 1 R 1 | F5 0.5 C5 0.5 A4 0.5 C5 0.5 R 0.5 C5 0.5 D5 0.5 C5 0.5 | A4 1 C5 0.5 A4 0.5 F4 1 R 1 | G4 0.5 Bb4 0.5 D5 1 C5 0.5 Bb4 0.5 G4 1 | A4 0.5 G4 0.5 F4 2 R 1 | " +
           "D5 1 F5 0.5 D5 0.5 Bb4 1 D5 1 | C5 1 E5 0.5 C5 0.5 G4 1 C5 1 | C5 0.5 E5 0.5 A5 1 G5 0.5 E5 0.5 C5 1 | D5 1 F5 0.5 D5 0.5 A4 2 | Bb4 0.5 D5 0.5 G5 1 F5 0.5 D5 0.5 Bb4 1 | C5 0.5 D5 0.5 E5 0.5 G5 0.5 Bb5 1 G5 1 | A5 1 F5 0.5 C5 0.5 F5 1 R 1 | C5 0.5 C5 0.5 D5 0.5 E5 0.5 R 2",
    chords: ["F", "Dm7", "Bb", "C7", "F", "Dm7", "Gm7 C7", "F", "Bb", "C7", "Am7", "Dm7", "Gm7", "C7", "F", "C7"] },
  mafia: { name: "가로등 아래 탐정", bpm: 104, swing: 0.15, feel: "noir", vol: 1, cut: 4200,
    notes: "D4 1.5 F4 0.5 A4 1 G#4 1 | A4 3 R 1 | Bb4 1.5 A4 0.5 G4 1 D4 1 | E4 1 C#4 1 E4 2 | D4 1.5 F4 0.5 A4 1 C5 1 | Bb4 1 A4 1 F4 2 | G4 1 Bb4 0.5 G4 0.5 E4 1 C#4 1 | D4 3 R 1 | " +
           "D5 1 C5 0.5 A4 0.5 F4 2 | D5 1 Bb4 0.5 G4 0.5 D4 2 | Bb4 1 A4 0.5 F4 0.5 D4 2 | C#4 0.5 E4 0.5 G4 0.5 Bb4 0.5 A4 2",
    chords: ["Dm7", "Dm7", "Gm7", "A7", "Dm7", "Bb", "Gm7 A7", "Dm7", "Dm7", "Gm7", "Bb", "A7"] },
  night: { name: "모두 잠든 밤", bpm: 76, swing: 0, feel: "night", vol: 1, cut: 2800,
    notes: "A4 2 E5 2 | C5 3 B4 1 | A4 1.5 F4 0.5 D5 2 | B4 2 G#4 2 | A4 1 C5 1 E5 2 | G5 1.5 E5 0.5 D5 2 | C5 1 A4 1 G#4 1 B4 1 | A4 3 R 1",
    chords: ["Am7", "FM7", "Dm7", "E7", "Am7", "CM7", "FM7 E7", "Am7"] }
};
const ROOT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/* "CM7", "Am7", "G7", "Bb" → [근음(옥타브 2~3), 3음, 5음, 7음]. 위 세 음은 한 옥타브 안에 모아 화음이 부드럽게 이어진다 */
export function voicing(name) {
  const m = /^([A-G])(#|b)?(M7|m7|7|m)?$/.exec(name), r = ROOT[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0), q = m[3] || "", minor = q[0] === "m";
  return { bass: 36 + r + (r < 4 ? 12 : 0), fifth: 7, top: [minor ? 3 : 4, 7].concat(q === "M7" ? [11] : q === "m7" || q === "7" ? [10] : [12]).map(function (x) { return 55 + ((r + x - 7) % 12 + 12) % 12; }).sort(function (a, b) { return a - b; }) };
}
/* 한 마디 연주. V(음, 시작박, 길이박, 옵션) N(시작박, 초, 주파수, 크기, 필터) */
export function tuneBar(song, bar, no, hz, V, N) {
  const f = song.feel, sw = function (b) { return b % 1 === 0.5 ? b + song.swing : b; }, half = bar.chords.length > 1 ? 2 : 4;
  bar.chords.forEach(function (name, ci) {
    const c = voicing(name), t = ci * half, chord = function (b, len, g, a) { c.top.forEach(function (n) { V(hz(n), sw(t + b), len, { type: "triangle", gain: g, attack: a || 0.012 }); }); }, bass = function (b, iv, len, g) { V(hz(c.bass + iv), sw(t + b), len, { type: "triangle", gain: g || 0.24 }); };
    if (f === "lofi") { chord(0, 1.3, 0.036, 0.02); if (half > 2) { chord(1.5, 1, 0.026, 0.02); chord(3, 0.8, 0.024, 0.02); } bass(0, 0, 1.4); if (half > 2) { bass(1.5, 7, 0.5, 0.17); bass(2, 0, 1); bass(3.5, 7, 0.5, 0.17); } }
    else if (f === "bossa") { bass(0, 0, 1.4); bass(1.5, 7, 0.5, 0.18); if (half > 2) { bass(2, 7, 1.4, 0.2); bass(3.5, 0, 0.5, 0.18); } (half > 2 ? no % 2 ? [0.5, 1.5, 2.5, 3.5] : [0, 1, 2.5, 3.5] : [0, 1]).forEach(function (b) { chord(b, 0.55, 0.032); }); }
    else if (f === "funk") { [[0, 0, 0.45], [0.5, 12, 0.3], [1.5, 0, 0.4]].concat(half > 2 ? [[2, 0, 0.45], [2.5, 7, 0.4], [3, 12, 0.3], [3.5, 7, 0.4]] : []).forEach(function (x) { bass(x[0], x[1], x[2], 0.23); }); (half > 2 ? [0.5, 1.5, 2.5, 3.5] : [0.5, 1.5]).forEach(function (b) { chord(b, 0.28, 0.03, 0.005); }); }
    else if (f === "noir") { (half > 2 ? [0, 7, 12, 7] : [0, 7]).forEach(function (iv, b) { bass(b, iv, 0.95, 0.25); }); chord(1.5, 0.3, 0.028); if (half > 2) chord(3, 0.7, 0.022); }
    else { bass(0, 0, half * 0.95, 0.17); chord(0, half, 0.03, 0.5); }
  });
  bar.notes.forEach(function (x) {
    if (x[0] == null) return; const b = sw(x[1]), len = Math.max(0.3, x[2] * 0.95), g = f === "night" ? 0.085 : 0.115;
    V(hz(x[0]), b, len, { type: "triangle", gain: g, attack: f === "night" ? 0.05 : 0.012 }); V(hz(x[0] + 12), b, len * 0.6, { type: "sine", gain: g * 0.28 });
    if (f === "funk") V(hz(x[0]), b, Math.min(0.45, len), { type: "square", gain: 0.018 });
  });
  const kick = function (b, g) { V(125, sw(b), 0.28, { type: "sine", gain: g || 0.4, slide: 45 }); }, snare = function (b, g) { N(sw(b), 0.13, 1700, g || 0.11); V(200, sw(b), 0.13, { type: "triangle", gain: (g || 0.11) * 0.6, slide: 130 }); };
  if (f === "night") { N(2, 0.3, 5200, 0.018); return; }
  for (let i = 0; i < 8; i++) N(sw(i / 2), i % 2 ? 0.045 : 0.03, 7600, (i % 2 ? 0.045 : 0.028) * (f === "bossa" ? 0.8 : 1));
  if (f === "lofi") { kick(0); kick(2.5, 0.3); snare(1, 0.085); snare(3, 0.085); }
  else if (f === "bossa") { kick(0, 0.3); kick(1.5, 0.2); kick(2, 0.3); kick(3.5, 0.2); (no % 2 ? [1, 2.5] : [0, 1.5, 3]).forEach(function (b) { V(1700, b, 0.05, { type: "triangle", gain: 0.05 }); }); }
  else if (f === "funk") { kick(0); kick(1.5, 0.28); kick(2); snare(1, 0.13); snare(3, 0.13); if (no % 8 === 7) { snare(3.25, 0.07); snare(3.5, 0.1); snare(3.75, 0.12); } }
  else { kick(0, 0.26); N(1, 0.16, 5200, 0.045); N(3, 0.16, 5200, 0.045); if (no % 4 === 3) snare(3.5, 0.06); }
}
