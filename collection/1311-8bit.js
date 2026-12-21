window.pixelBatch("1311-8bit",[
function(){
const fireextinguisher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", R: "#fc3342", E: "#c21734", B: "#424560",
    P: "#ff8478", W: "#fffef9", A: "#98b0d6", K: "#21172c"
  };
  const cylinder = [
    "....DDDDDDDDDD",
    "..DDD.RRRE....",
    ".DD...RRRE....",
    ".D..RRRRRRE...",
    ".D.RRRRRRRRE..",
    "BD.RPWRRRRRE..",
    "BD.RPRRRRRRE..",
    "BD.RPRRRRRRE..",
    "BD.RPRRRRRRE..",
    "DD.RPRRRRRRE..",
    "...RRRRRRRRE..",
    "...RRRRRRRRE..",
    "...RRRRRRRRE..",
    "...EEEEEEEEE..",
    "....DDDDDDD..."
  ];
  const gauge = [
    ".AAA.",
    "AWRWA",
    "AWWWA",
    "AWWWA",
    ".AAA."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const press = pulse(t, 6, 13, 20, 32);
    paint(cylinder, 1, 2);
    const drop = Math.round(2 * press);
    line(8, 2, 14, drop, "D");
    dot(13, drop, "D", 3);
    paint(gauge, 5, 1);
    const a = -1.4 - press * .85;
    line(7, 3, 7 + Math.round(1.6 * Math.cos(a)), 3 + Math.round(1.3 * Math.sin(a)), "K");
    dot(7, 3, "D");
    return canvas;
  };
})();
return fireextinguisher_8bit;
},
function(){
const walloutlet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffa", C: "#d8e3ff", A: "#afbde0", D: "#35314b"
  };
  const plate = [
    ".WWWWWWWWWW.",
    "WCCCCCCCCCCC",
    "WCAAAAAAAACC",
    "WCACWWWWCACC",
    "WCAWDWWDWACC",
    "WCAWDWWDWACC",
    "WCAWDWWDWACC",
    "WCACCCCCCACC",
    "WCAAAAAAAACC",
    "WCACWWWWCACC",
    "WCAWDWWDWACC",
    "WCAWDWWDWACC",
    "WCAWDWWDWACC",
    "WCACCCCCCACC",
    "WCAAAAAAAACC",
    "WCCCCCCCCCCC",
    ".AAAAAAAAAA."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const level = Math.floor(t * .41) - 3;
    plate.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const v = j + Math.round(.04 * (i - 4) ** 2) - level;
        const c = row[i];
        const shine = v >= 0 && v < 2 && (c === "A" || c === "C");
        dot(2 + i, j, shine ? (c === "A" ? "C" : "W") : c);
      }
    });
    return canvas;
  };
})();
return walloutlet_8bit;
},
function(){
const lightswitch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffa", C: "#d8e3ff", B: "#5a5886", A: "#afbde0",
    X: "#31d65c", V: "#0a4533", L: "#80f36b", z: "#c7ffdf"
  };
  const rim = [
    ".WWWWWWWWWWW.",
    "WCCCCCCCCCCCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCBBBBBBBBBCW",
    "WCCCCCCCCCCCW",
    ".AAAAAAAAAAA."
  ];
  const paddle = [
    ".CCCCCCC.",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CWWWWWWWC",
    "CCCCCCCCC",
    ".AAAAAAA."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const on = pulse(t, 10, 14, 34, 38);
    const offset = Math.round(2 * on);
    paint(rim, 2, 0);
    paint(paddle, 4, 2 + offset);
    dot(7, 4 + offset, on > .5 ? "X" : "V", 3);
    if (on > .5) {
      dot(7, 4 + offset, "L");
      dot(6, 5 + offset, "z", 5);
      dot(6, 11 + offset, "W", 5);
    }
    return canvas;
  };
})();
return lightswitch_8bit;
},
function(){
const washbasin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", c: "#336ad7", W: "#fffffa", A: "#afbde0",
    C: "#d8e3ff", S: "#8189b7", B: "#5a5886", d: "#6f9fff",
    n: "#9cdbff"
  };
  const sink = [
    "....RR.....cc....",
    "..WWAAWWWWWAAWW..",
    ".WWWWWWWWWWWWWWW.",
    "WWAAACCCCCCCAAAWW",
    "WWCCCCCSBSCCCCCWW",
    "CWWCCCCCCCCCCCWWC",
    ".CWWWWWWWWWWWWWC.",
    "..CCWWWWWWWWWCC..",
    "....AAACCCAAA....",
    "......WWCCA......",
    "......WWCCA......",
    "......WWCCA......",
    ".....CWWWCCA.....",
    ".....AAAAAAA....."
  ];
  const tap = [
    ".AA",
    "AWS",
    "AWS",
    ".AS"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(sink, 0, 3);
    const flow = pulse(t, 6, 12, 32, 37);
    for (let layer = 0; layer < 3; layer++) {
      const u = t - 11 - 10 * layer;
      if (u < 0 || u > 16) continue;
      const width = 1 + Math.round(u * .22);
      const h = u < 5 ? 0 : 1;
      const ink = u < 10 ? "d" : "W";
      if (u < 13) {
        dot(9 - width, 7 + h, ink, 2 * width - 1);
        dot(9 - width, 7 - h, u < 10 ? "n" : "W", 2 * width - 1);
      }
      dot(8 - width, 7, ink);
      dot(8 + width, 7, ink);
    }
    const len = Math.round(4 * flow);
    for (let j = 0; j < len; j++) {
      const y = (t < 32 ? 4 : 8 - len) + j;
      dot(8, y, (t - y) % 3 ? "d" : "n");
    }
    paint(tap, 7, 0);
    return canvas;
  };
})();
return washbasin_8bit;
},
function(){
const curtains_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", C: "#deefff", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff"
  };
  const rail = [
    "G..............G",
    "GCCCCCCCCCCCCCCG",
    "G..............G"
  ];
  const panel = [
    ".G..G..G",
    ".bccbccb",
    ".bccbccb",
    ".bdcbdcb",
    ".bdcbdcb",
    ".bdcbdcb",
    ".bdcbdcb",
    ".bccbccb",
    "bcccbccb",
    "bcccbccb",
    "bcccbccb",
    "bcccbccb",
    "bcccbccb",
    "bcccbccb",
    ".bbb.bb."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(rail, 0, 0);
    const slide = pulse(t, 4, 27, 37, 63);
    for (const side of [-1, 1]) {
      panel.forEach((row, j) => {
        const fold = Math.max(0, (j - 2) / 12);
        const lag = pulse(t - fold * 6, 4, 27, 37, 63);
        const pull = 1.55 * slide + fold * (1.6 * lag + .52 * Math.sin(t * Math.PI / 12) * lag);
        const outer = j < 8 ? 1 : 0;
        const width = 8 - Math.round(pull);
        for (let i = outer; i < width; i++) {
          const x = side < 0 ? i : 15 - i;
          const column = Math.min(7, Math.floor((i + .5) * 8 / width));
          const ink = j === 14 ? (i % 3 === 0 ? "." : "b") : row[column];
        dot(x, j + 1, ink);
        }
      });
    }
    return canvas;
  };
})();
return curtains_8bit;
},
function(){
const chandelier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", J: "#b44b15", C: "#dbf1ff", W: "#fffef9",
    Y: "#ffeb67", F: "#fff8cd", X: "#24cab9"
  };
  const arms = [
    "........G........",
    ".......G.G.......",
    "........G........",
    "........G........",
    ".......GGG.......",
    "GGG....JGJ....GGG",
    ".G......G......G.",
    ".G.GGG..G..GGG.G.",
    "..GGG..GGG..GGG..",
    "....G..JGJ..G....",
    "....GGGGGGGGG....",
    ".....JJGGGJJ.....",
    "........G........",
    "........G........"
  ];
  const bulb = [
    ".C.",
    "CWC",
    ".C."
  ];
  const lit = [
    ".Y.",
    "YFY",
    ".Y."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(arms, 0, 0);
    const phase = t * Math.PI / 36;
    for (const [x, y, delay] of [[1, 5, 0], [15, 5, 4], [4, 7, 8], [12, 7, 11], [8, 10, 15]]) {
      const power = pulse(t, delay, delay + 8, 41 + delay, 54 + delay);
      paint(power > .56 ? lit : bulb, x - 1, y - 3);
      if (power > .28) dot(x - 1, y, "Y", 3);
      if (power > .75) spark(x, y - 2);
    }
    for (const [x, y, delay] of [[2, 9, 0], [14, 9, 1], [5, 12, 2], [11, 12, 3], [8, 14, 4]]) {
      const a = Math.sin(phase * 2 - delay * .47);
      const u = x + Math.round(a * .8);
      dot(x, y, "C");
      dot(u, y + 1, "C");
      dot(u, y + 2, "X");
      if (t >= 16 + delay * 4 && t <= 20 + delay * 4) spark(u, y + 1);
    }
    return canvas;
  };
})();
return chandelier_8bit;
},
function(){
const locker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#567caf", B: "#3b4f77", D: "#35314b", A: "#80a6ce",
    C: "#b8dcf2", W: "#fffef9"
  };
  const locker = [
    ".SSBBBBBBBB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "SSBDDDDDDDB",
    "BBBBBBBBBBB"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open = pulse(t, 10, 25, 33, 51);
    const grip = pulse(t, 4, 9, 47, 54);
    paint(locker, 3, 0);
    const dx = Math.round(2 * open);
    const spread = Math.round(.65 * open);
    dot(6, 1 - spread, "A", 7 - dx, 15 + 2 * spread);
    dot(6, 1 - spread, "C", 1, 15 + 2 * spread);
    for (const y of [2, 4, 6, 10, 12, 14]) {
      const h = y < 8 ? y - spread : y + spread;
      dot(8 - Math.floor(dx / 2), h, "B", 4 - Math.round(dx / 2));
    }
    const y = 7 + Math.round(grip);
    dot(11 - dx, y, "B", 2, 2);
    dot(12 - dx, y, "W", 1, 2);
    return canvas;
  };
})();
return locker_8bit;
},
function(){
const safe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#344464", S: "#5c79a0", D: "#26233c", A: "#abc2df",
    C: "#daefff", G: "#ffbf2f"
  };
  const vault = [
    ".BBBBBBBBBBBBBBB.",
    "BSSSSSSSSSSSSSSSB",
    "BSDDDDDDDDDDDDDSB",
    "BSDBBBBBBBBBBBDSB",
    "BAAABBBBBBBBBBDSB",
    "BAAABBDDDBBBBBDSB",
    "BSDBBDDDDDDBBBDSB",
    "BSDBBDDDDDDBBBDSB",
    "BSDBBDDDDDDBBBDSB",
    "BSDBBBDDDBBBBBDSB",
    "BAAABBBBBBBBBBDSB",
    "BAAABBBBBBBBBBDSB",
    "BSDDDDDDDDDDDDDSB",
    "BSSSSSSSSSSSSSSSB",
    ".DDDDDDDDDDDDDDD.",
    "..DDD.......DDD.."
  ];
  const dial = [
    "..AAA..",
    ".ADDDA.",
    "ADCCCDA",
    "ADCCCDA",
    "ADCCCDA",
    ".ADDDA.",
    "..AAA.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(vault, 0, 1);
    const spin = 2.8 * pulse(t, 3, 16, 19, 32) - 1.6 * pulse(t, 21, 34, 48, 66);
    paint(dial, 4, 5);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + spin;
      dot(7 + Math.round(3 * Math.cos(a)), 8 + Math.round(3 * Math.sin(a)), i === 0 ? "G" : "A");
    }
    line(7, 8, 7 + Math.round(1.4 * Math.cos(spin)), 8 + Math.round(1.4 * Math.sin(spin)), "B");
    const down = pulse(t, 37, 42, 46, 56);
    const angle = down * .7;
    dot(11, 7, "S", 2, 3);
    line(11, 8, 11 + Math.round(3 * Math.cos(angle)), 8 + Math.round(3 * Math.sin(angle)), "C");
    return canvas;
  };
})();
return safe_8bit;
},
function(){
const spaceheater_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d8e3ff", B: "#5a5886", D: "#35314b", S: "#8189b7",
    A: "#afbde0", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    o: "#ff6b22", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };
  const stove = [
    ".CCCCCCCCCCCCCCC.",
    "CCCCCCCCCCCCCCCCC",
    "CCBBBBBBBBBBCCBCC",
    "CCDDDDDDDDDDCBSBC",
    "CCDDDDDDDDDDCBBBC",
    "CCDDDDDDDDDDCCBCC",
    "CCDDDDDDDDDDCCCCC",
    "CCDDDDDDDDDDCCCCC",
    "CCDDDDDDDDDDCCCCC",
    "CCDDDDDDDDDDCCCCC",
    "CCBBBBBBBBBBCCCCC",
    ".AAAAAAAAAAAAAAA.",
    "..BBB.......BBB..",
    "..BBB.......BBB.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(stove, 0, 2);
    const cycle = (t + 21) % 72;
    for (let i = 0; i < 2; i++) {
      const delay = i * 9, y = 6 + 4 * i;
      const heat = pulse(cycle, 3 + delay, 19 + delay, 34 + delay, 58 + delay);
      const step = Math.round(heat * 4);
      const body = ["D", "M", "E", "R", "o"][step];
      const core = ["B", "R", "o", "G", "Y"][step];
      dot(2, y - 1, body, 10, 3);
      dot(2, y, core, 10);
      dot(14, 9 + 2 * i, body);
      if (step === 4) dot(2 + Math.floor((cycle % 19) / 2.4), y, "F", 2);
    }
    for (const x of [3, 6, 9]) dot(x, 5, "A", 1, 7);
    return canvas;
  };
})();
return spaceheater_8bit;
},
function(){
const humidifier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4a537e", C: "#dbf1ff", A: "#90bbe0", W: "#fffef9",
    d: "#48d4fc", n: "#9afaff", X: "#24cab9", L: "#adec55",
    U: "#4db349"
  };
  const tank = [
    ".....BBB.....",
    "...CCCCCCC...",
    "..CAAAAAAAC..",
    ".CWddddddddC.",
    "CdWnnnnnnnndC",
    "dnWnnnnnnnnnd",
    "XXWXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "CWWWWWWWWWWWC",
    "CWWWWBBBWWWWC",
    ".CCCCCCCCCCC.",
    "..AAAAAAAAA.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(tank, 2, 5);
    const cycle = (t + 23) % 60;
    const power = pulse(cycle, 2, 6, 37, 41);
    if (power > 0) dot(7, 14, power > .6 ? "L" : "U", 3);
    for (let i = 0; i < 6; i++) {
      const age = cycle - (4 + i * 6);
      if (age < 0 || age >= 19) continue;
      const x = 8 + Math.round(Math.sin(i * 1.7 + age / 6) * age / 12);
      const y = 4 - Math.round(age * .23);
      const scale = .35 + pulse(age, 0, 7, 11, 18) * .72;
      if (scale > .75) dot(x - 1, y, "C", 3);
      dot(x, y, "W", scale > .65 ? 2 : 1);
      if (age > 11 && age < 16) dot(x + 2, y - 1, "W");
    }
    return canvas;
  };
})();
return humidifier_8bit;
}
]);
