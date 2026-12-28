/* 마스코트 효과음. 파일 없이 그때그때 합성한다. T(음높이, 길이, {to, gain, at, type}) / H(길이, {f, fTo, gain, at, filter}) */
export function petSfx(T, H) {
  const run = function (l, step, dur, type, gain, at) { l.forEach(function (f, i) { T(f, i === l.length - 1 ? dur * 2 : dur, { type: type, gain: gain, at: (at || 0) + i * step }); }); };
  const thump = function (f, g, at) { T(f, 0.16, { to: f / 3, gain: g, at: at }); H(0.05, { filter: "lowpass", f: 1400, gain: g * 0.8, at: at, attack: 0.002 }); };
  const yip = function (f, to, d, at, g) { T(f, d, { to: to, type: "triangle", gain: g || 0.15, at: at }); T(f * 2, d, { to: to * 2, gain: 0.03, at: at }); };
  return {
    /* 먹는 소리: 바삭 / 후루룩 / 말랑. 음식이 떨어지고 나서 씹는다 */
    petEat: function (kind) {
      T(900, 0.45, { to: 320, gain: 0.05 }); thump(180, 0.12, 0.55);
      if (kind === "slurp") { H(0.55, { f: 700, fTo: 2600, q: 3, gain: 0.32, at: 0.75, attack: 0.08 }); T(300, 0.12, { to: 720, gain: 0.12, at: 1.36 }); }
      else if (kind === "crunch") [0.75, 0.97, 1.19, 1.41].forEach(function (a) { H(0.07, { filter: "highpass", f: 2200, gain: 0.2, at: a, attack: 0.002 }); H(0.05, { f: 1100, gain: 0.25, at: a + 0.035, attack: 0.002 }); T(190, 0.07, { to: 120, gain: 0.08, at: a }); });
      else [0.75, 0.97, 1.19, 1.41].forEach(function (a, i) { yip(i % 2 ? 330 : 390, i % 2 ? 230 : 270, 0.1, a, 0.14); H(0.06, { filter: "lowpass", f: 700, gain: 0.2, at: a }); });
    },
    petYes: function (at) { run([784, 988, 1175, 1568], 0.08, 0.2, "triangle", 0.14, at); run([2349, 3136], 0.09, 0.2, "sine", 0.05, (at || 0) + 0.34); },
    petNo: function (at) { T(311, 0.2, { type: "square", gain: 0.06, at: at }); T(233, 0.42, { type: "square", gain: 0.06, to: 208, at: (at || 0) + 0.2 }); },
    /* 알과 가출 */
    petWarm: function () { [0, 0.2, 0.8, 1].forEach(function (a, i) { T(i % 2 ? 82 : 98, 0.16, { gain: 0.22, to: 55, at: a }); T(i % 2 ? 165 : 196, 0.12, { type: "triangle", gain: 0.17, at: a }); }); },
    petHatch: function () { [0, 0.22, 0.38, 0.48].forEach(function (a) { H(0.05, { filter: "highpass", f: 2600, gain: 0.24, at: a, attack: 0.002 }); }); yip(500, 1200, 0.2, 0.7); run([523, 659, 784, 1047], 0.1, 0.22, "triangle", 0.13, 0.95); },
    petCall: function () { T(880, 0.18, { to: 1320, gain: 0.12 }); T(1320, 0.3, { to: 780, gain: 0.12, at: 0.26 }); },
    petBack: function () { [0, 0.13, 0.26, 0.39].forEach(function (a, i) { thump(150 + i * 15, 0.13, a); }); yip(420, 900, 0.16, 0.6); yip(520, 1150, 0.2, 0.8); },
    /* 쓰다듬을 때 목소리: 상태마다 다르다 */
    petVoice: function (mood) {
      if (mood === "egg" || mood === "none") { T(1100, 0.05, { type: "triangle", gain: 0.12 }); T(980, 0.06, { type: "triangle", gain: 0.12, at: 0.12 }); }
      else if (mood === "hungry") { [0, 0.13, 0.24, 0.4].forEach(function (a, i) { T(130 - i * 9, 0.15, { type: "sawtooth", gain: 0.1, to: 88 - i * 5, at: a }); }); H(0.5, { filter: "lowpass", f: 420, gain: 0.2, attack: 0.05 }); }
      else if (mood === "one") { yip(420, 250, 0.3, 0, 0.12); H(0.35, { f: 900, fTo: 500, gain: 0.1, at: 0.1, attack: 0.08 }); }
      else if (mood === "sulk") { T(240, 0.13, { type: "sawtooth", gain: 0.08, to: 200 }); H(0.22, { f: 1500, fTo: 700, gain: 0.25, at: 0.12, attack: 0.02 }); }
      else if (mood === "sleep") { T(260, 0.5, { type: "triangle", gain: 0.13, to: 620 }); T(620, 0.35, { type: "triangle", gain: 0.12, to: 300, at: 0.5 }); }
      else if (mood === "feast") { [0, 0.09, 0.18, 0.27, 0.36].forEach(function (a, i) { yip(640 + i * 90, 980 + i * 110, 0.08, a); }); T(2637, 0.3, { gain: 0.05, at: 0.45 }); }
      else if (mood === "fire") { yip(420, 900, 0.14, 0, 0.17); yip(560, 1250, 0.18, 0.16, 0.17); }
      else { yip(480, 820, 0.16, 0, 0.17); yip(560, 760, 0.14, 0.17, 0.14); }
    },
    /* 스페셜: 불이 확 붙고 팡파르 */
    petFeast: function (at) { const a = at || 0; H(0.7, { f: 300, fTo: 2400, gain: 0.4, at: a, attack: 0.35 }); T(110, 0.6, { to: 440, type: "sawtooth", gain: 0.07, at: a }); run([523, 659, 784, 1047, 1319, 1568], 0.09, 0.24, "square", 0.06, a + 0.6); run([262, 392, 523], 0.18, 0.4, "triangle", 0.13, a + 0.6); run([3136, 2637, 3520], 0.1, 0.2, "sine", 0.04, a + 1.25); },
    /* 주먹 맞대기: 연속 성공이면 음이 올라간다 */
    petGo: function () { T(660, 0.1, { type: "square", gain: 0.06 }); T(990, 0.2, { type: "square", gain: 0.06, at: 0.12 }); },
    petPerfect: function (combo) { const k = Math.pow(2, Math.min(7, Math.max(0, (combo || 1) - 1)) / 12); H(0.06, { filter: "highpass", f: 2500, gain: 0.45, attack: 0.001 }); thump(210, 0.4, 0); T(1175 * k, 0.16, { type: "triangle", gain: 0.13, at: 0.05 }); T(1760 * k, 0.3, { type: "triangle", gain: 0.11, at: 0.13 }); },
    petHit: function () { thump(170, 0.28, 0); T(520, 0.1, { type: "triangle", gain: 0.08, at: 0.03 }); },
    petMiss: function () { H(0.26, { f: 1800, fTo: 500, q: 1.4, gain: 0.35, attack: 0.05 }); T(330, 0.25, { to: 190, gain: 0.08, at: 0.12 }); },
    petEnd: function (rank) { if (rank === 2) { run([523, 659, 784, 1047, 784, 1047], 0.11, 0.18, "square", 0.065); } else if (rank === 1) run([587, 740, 880], 0.12, 0.22, "triangle", 0.13); else { run([392, 370, 349], 0.2, 0.2, "triangle", 0.13); T(330, 0.5, { type: "triangle", gain: 0.12, to: 260, at: 0.6 }); } },
    /* 가위바위보: 내가 이김 / 짐(주먹이가 웃음) / 비김 / 가위 반칙 */
    petRpsWin: function () { run([784, 1047, 1319], 0.08, 0.16, "triangle", 0.14); T(220, 0.2, { type: "sawtooth", gain: 0.06, to: 160, at: 0.36 }); },
    petRpsLose: function () { thump(150, 0.25, 0); [0.14, 0.27, 0.4, 0.53].forEach(function (a, i) { yip(620 - i * 45, 480 - i * 40, 0.09, a, 0.16); }); },
    petRpsDraw: function () { thump(190, 0.32, 0); thump(190, 0.24, 0.13); },
    petTrick: function () { [0, 0.16].forEach(function (a) { H(0.04, { filter: "highpass", f: 4500, gain: 0.22, at: a, attack: 0.002 }); H(0.05, { filter: "highpass", f: 3200, gain: 0.2, at: a + 0.06, attack: 0.002 }); }); [0.38, 0.5, 0.62].forEach(function (a) { yip(820, 1100, 0.08, a); }); },
    /* 꿈 */
    petDream: function () { run([523, 659, 784, 988, 1175], 0.13, 0.5, "sine", 0.1); H(0.9, { f: 2200, fTo: 4200, q: 2, gain: 0.05, attack: 0.3 }); },
    /* 해몽: 길몽 동전 / 개꿈 멍멍 / 악몽 덜덜 / 예지몽 신비한 울림 */
    petOmen: function (k) { const a = 0;
      if (k === "luck") { run([1976, 2637], 0.08, 0.22, "triangle", 0.1, a); run([2349, 3136, 3951], 0.07, 0.16, "sine", 0.05, a + 0.22); }
      else if (k === "dog") [0, 0.2].forEach(function (b) { T(430, 0.12, { to: 210, type: "sawtooth", gain: 0.11, at: a + b }); T(620, 0.1, { to: 260, type: "triangle", gain: 0.14, at: a + b }); H(0.08, { f: 900, gain: 0.25, at: a + b, attack: 0.004 }); });
      else if (k === "scare") { [0, 0.09, 0.18, 0.27, 0.36, 0.45].forEach(function (b, i) { yip(i % 2 ? 560 : 610, i % 2 ? 520 : 570, 0.07, a + b, 0.13); H(0.03, { filter: "highpass", f: 3000, gain: 0.12, at: a + b, attack: 0.002 }); }); }
      else { run([440, 554, 698, 880], 0.16, 0.5, "sine", 0.11, a); T(1760, 0.9, { to: 1865, gain: 0.03, at: a + 0.3 }); } },
    petLol: function () { [0, 0.1, 0.2].forEach(function (a, i) { yip(700 - i * 60, 560 - i * 50, 0.07, a, 0.13); }); },
    petVote: function () { T(740, 0.08, { type: "triangle", gain: 0.12 }); T(1110, 0.16, { type: "triangle", gain: 0.12, at: 0.08 }); },
    petBye: function () { T(784, 0.12, { type: "triangle", gain: 0.13 }); T(523, 0.2, { type: "triangle", gain: 0.13, at: 0.1 }); }
  };
}
export const EAT = { 0: "crunch", 1: "slurp", 3: "slurp", 4: "crunch", 5: "crunch", 7: "crunch", 8: "crunch", 11: "soft", 14: "slurp", 15: "slurp" };
