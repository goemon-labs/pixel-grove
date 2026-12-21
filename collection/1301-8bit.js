window.pixelBatch("1301-8bit",[
function(){
const vendingmachine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#c21734", R: "#fc3342", C: "#dcf1ff", b: "#125195",
    G: "#ffb91d", U: "#4db349", h: "#9c6cfa", D: "#2b263a",
    L: "#adec55", A: "#98b0d6", Y: "#ffec76", c: "#178ada",
    W: "#fffef9", B: "#424560"
  };
  const cabinet = [
    ".ERRRRRRRRRRR.",
    "EERRCCCCCCCCCR",
    "EERRRCbCGCUChR",
    "EERRRCbCGCUChR",
    "EERRDDDDDDDDDR",
    "EERRCCCCCCCCCR",
    "EERRUChCRCbCGR",
    "EERRUChCRCbCGR",
    "EERRDDDDDDDDDR",
    "EERRRRRRRRRRRR",
    "EERRLLRRRADDAR",
    "EERRRRRRRAAAAR",
    "EERRRDDDDDDDRR",
    "EERRRDDDDDDDRR",
    "EERRRDDDDDDDRR",
    "EERRRRRRRRRRRR",
    ".DD........DD."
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
    const t = frame % 54;
    paint(cabinet, 1, 0);
    const selection = Math.floor(t / 3);
    for (let i = 0; i < 10; i++) {
      const x = 5 + 2 * (i % 5), y = i < 5 ? 4 : 8;
      const lit = selection === i || (i === 9 && t >= 30 && t < 39 && t % 4 < 2);
      dot(x, y, lit ? "Y" : "c");
      if (lit) dot(x, y - 1, "W");
    }
    const open = pulse(t, 32, 37, 42, 48);
    const height = Math.round(2 * (1 - .78 * open));
    if (height) dot(6, 12, "B", 7, height);
    return canvas;
  };
})();
return vendingmachine_8bit;
},
function(){
const fuelpump_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", R: "#fc3342", A: "#98b0d6", W: "#fffef9",
    U: "#4db349", S: "#6b769b", G: "#ffb91d", F: "#fff2ce",
    B: "#424560", M: "#86122b"
  };
  const hose = [
    "DDDD.",
    "...DD",
    "....D",
    "....D",
    "....D",
    "....D",
    ".D..D",
    ".D..D",
    ".D..D",
    ".D..D",
    ".D..D",
    ".D..D",
    "..DD."
  ];
  const pump = [
    "..RRRRRRR....",
    ".RRRRRRRRR...",
    ".RAAAAAAAR...",
    ".RWUUWRRWR...",
    ".RWWWWWWWRASA",
    ".RWWWWWWWR..A",
    ".RAAAAAAARDDD",
    ".RRRRRRRRR.GD",
    ".RRRRRRRRR.DD",
    ".RRRRFRRRR...",
    ".RRRFFFRRR...",
    ".RRFFFFFRR...",
    ".RRFFFFFRR...",
    ".RRRFFFRRR...",
    ".RRRRRRRRR...",
    "BBBBBBBBBBB..",
    "DDDDDDDDDDD.."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const fill = pulse(t, 3, 22, 29, 43);
    dot(9, 3, "D", 3);
    bend(hose, 11, 3, j => .9 * Math.sin(t * Math.PI / 24) * Math.max(0, j - 4) / 8);
    paint(pump, 0, 0);
    const a = -2.65 + 2.08 * fill;
    line(5, 5, 5 + Math.round(2.5 * Math.cos(a)), 5 + Math.round(2.5 * Math.sin(a)), "M");
    dot(5, 5, "D");
    return canvas;
  };
})();
return fuelpump_8bit;
},
function(){
const utilitypole_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", A: "#abc2df", S: "#778bb2", C: "#daefff",
    B: "#515778", W: "#fffef9"
  };
  const wire = [
    "D..........D",
    "D..........D",
    "D....D....D.",
    ".D...D...D..",
    ".D..D.......",
    "..DD........"
  ];
  const pole = [
    ".......AS......",
    "..C.C..AS..C.C.",
    "..C.C..AS..C.C.",
    ".BBBBBBBBBBBBBB",
    ".......AS......",
    "......BASB.CCC.",
    ".......ASBAAAAA",
    ".......ASACAAAA",
    "......BBBBAAAAA",
    ".......AS.BBBBB",
    ".......AS......",
    "......BASB.....",
    ".......AS......",
    ".......AS......",
    "......BASB.....",
    ".......AS......",
    ".......AS......"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    bend(wire, 2, 3 + Math.round(.6 * Math.sin(phase * 2)), j => .95 * Math.sin(phase) * j / 5);
    paint(pole, 0, 0);
    [2, 4, 11, 13].forEach((x, i) => {
      const flash = pulse(t, i * 8, i * 8 + 5, i * 8 + 6, i * 8 + 11);
      if (flash > .65) spark(x, 1);
      else if (flash > 0) dot(x, 1, "W");
    });
    return canvas;
  };
})();
return utilitypole_8bit;
},
function(){
const roadmirror_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffa532", T: "#ff7a16", O: "#d85a0d", B: "#4a537e",
    C: "#dbf1ff", W: "#fffef9", A: "#99bce6", S: "#6888b9"
  };
  const rim = [
    "....GGGGGG.....",
    "..GGGGGGGGGG...",
    ".GGTTTTTTTTTG..",
    "GGTTTTTTTTTTTT.",
    "GTTTTTTTTTTTTT.",
    "GTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTT",
    ".TTTTTTTTTTTTT.",
    "..OTTTTTTTTTT..",
    "...OOOTTTTTT...",
    "..BBBOOOOOO....",
    "..TT...........",
    "..TT...........",
    "..TT...........",
    "..TT...........",
    "..TT..........."
  ];
  const mirror = [
    "...CCCCC...",
    "..CCWCCCC..",
    ".CWWAAAAAC.",
    "CCWAAAAAAAA",
    "CAAAAAAAAAA",
    "AAAAAAAAAAA",
    ".AAAAAAAAS.",
    "..SSSSSSS..",
    "...SSSSS..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(rim, 1, 0);
    const sweep = t * .38 - 5.8;
    mirror.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const d = i + .55 * j + (j - 4) ** 2 * .085 - sweep;
        const flash = Math.abs(d) < .68 || Math.abs(d - 1.9) < .21;
        dot(i + 4, j + 2, flash ? "W" : row[i]);
      }
    });
    return canvas;
  };
})();
return roadmirror_8bit;
},
function(){
const barricade_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#98b0d6", G: "#ffb91d", D: "#2b263a", O: "#e95108",
    T: "#ff8912", Y: "#ffec76", W: "#fffef9"
  };
  const board = [
    "..AAA.......AAA..",
    ".GGDDDGGGDDDGGGD.",
    ".GDDDGGGDDDGGGDD.",
    ".DDDGGGDDDGGGDDD.",
    ".DDGGGDDDGGGDDDG.",
    ".DGGGDDDGGGDDDGG.",
    "..GGAA......GGAA.",
    "..GGAA......GGAA.",
    ".GG..AA....GG..AA",
    ".GG..AA....GG..AA",
    "DDD..DDD..DDD..DD"
  ];
  const lamp = [
    ".O.",
    "OTO",
    "OTO"
  ];
  const light = [
    ".G.",
    "GYG",
    "GYG"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 30;
    paint(board, 0, 5);
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 15) % 30, x = 2 + 10 * i;
      paint(u < 11 ? light : lamp, x, 2);
      if (u < 11) dot(x, 5, "G", 3);
      if (u > 1 && u < 9) spark(x + 1, 3);
    }
    return canvas;
  };
})();
return barricade_8bit;
},
function(){
const manhole_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#31354e", A: "#afc7d3", B: "#4d6079", S: "#8698ad",
    K: "#21172c"
  };
  const rim = [
    ".....DDDDDDD.....",
    "...DDDDDDDDDDD...",
    "..DDDDDDDDDDDDD..",
    ".DDDDDDDDDDDDDDD.",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDD.",
    "..DDDDDDDDDDDDD..",
    "...DDDDDDDDDDD...",
    ".....DDDDDDD....."
  ];
  const lid = [
    ".....AAAAAAA.....",
    "...AABBBBBBBAA...",
    "..ABSSBSSSBSSBA..",
    ".ABBBBBBBBBBBBBS.",
    "ABDKSSBSSSBSSKDBS",
    "ABDKBBBBBBBBBKDBS",
    "ABDKSSBSSSBSSKDBS",
    ".SBBBBBBBBBBBBBS.",
    "..SBSSBSSSBSSBS..",
    "...SSBBBBBBBSS...",
    ".....SSSSSSS....."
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
    const t = frame % 54;
    paint(rim, 0, 4);
    const lift = 4 * pulse(t, 7, 14, 17, 21) + 2 * pulse(t, 21, 23, 24, 27) + pulse(t, 30, 33, 33, 35);
    lid.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        const rise = Math.round(lift * .46 * (1 - x / 16));
        dot(x, 3 + j - rise, row[x]);
      }
    });
    return canvas;
  };
})();
return manhole_8bit;
},
function(){
const guardrail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", B: "#515778", S: "#778bb2",
    W: "#fffef9"
  };
  const post = [
    ".CC.",
    "CAAA",
    ".CB.",
    ".CB.",
    ".CB.",
    ".CB.",
    ".CB.",
    ".CB.",
    ".CB.",
    ".AB.",
    ".AB.",
    ".AB.",
    ".SB."
  ];
  const rail = [
    ".CCCCCCCCCCCCCCC.",
    "ACCCCCCCCCCCCCCCA",
    "ACCCCCCCCCCCCCCCA",
    "SAAAAAAAAAAAAAAAS",
    "ACCCCCCCCCCCCCCCA",
    "AWWWWWWWWWWWWWWWA",
    ".SAAAAAAAAAAAAAS."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(post, 3, 2);
    paint(post, 11, 2);
    paint(rail, 0, 4);
    for (let y = 5; y <= 6; y++) {
      const x = Math.round(.49 * t - 2.9 - (y - 5) * .7);
      for (const d of [0, 1, 3]) {
        if (x + d >= 2 && x + d <= 14) dot(x + d, y, "W");
      }
    }
    for (const x of [4, 12]) {
      dot(x, 5, "B");
      dot(x, 9, "S");
    }
    if (t >= 14 && t < 18) spark(4, 5);
    if (t >= 32 && t < 36) spark(12, 5);
    return canvas;
  };
})();
return guardrail_8bit;
},
function(){
const swing_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffac20", c: "#1f91f4", b: "#1959be", D: "#453049",
    P: "#ff8980", R: "#f43c49", E: "#bf1c39", A: "#9dbae5",
    W: "#fffefd"
  };
  const bars = [
    "......G...G......",
    ".cccccGcccGccccc.",
    "..ccb.........cb.",
    "..ccb.........cb.",
    "..ccb.........cb.",
    "..ccb..........b.",
    "..ccb..........b.",
    ".cc.b..........b.",
    ".cc.b..........b.",
    ".cc..b..........b",
    ".cc..b..........b",
    ".ccbbb......bbbbb",
    ".cc..b..........b",
    "cc...b..........b",
    "cc...b..........b",
    "cc...............",
    "DD..............."
  ];
  const leg = [
    "...cc",
    "...cc",
    "...cc",
    "..cc.",
    "..cc.",
    "..cc.",
    "..cc.",
    ".cc..",
    ".cc..",
    ".cc..",
    ".cc..",
    ".cc..",
    "cc...",
    "cc...",
    "DD..."
  ];
  const seat = [
    ".PPPPPP.",
    "RRRRRRRR",
    ".EEEEEE."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const swing = Math.sin(t * Math.PI / 20);
    const dx = Math.round(-1.45 * swing);
    const dy = Math.round(swing - 1.3 * swing ** 2);
    paint(bars, 0, 0);
    for (const x of [6, 10]) {
      for (let j = 0; j <= 9 + dy; j++) {
        dot(x + Math.round(dx * j / (9 + dy)), 2 + j, j % 2 ? "A" : "W");
      }
    }
    stretch(seat, 0, 0, 1, 1 - .24 * swing, 4 + dx, 10 + dy);
    paint(leg, 10, 2);
    return canvas;
  };
})();
return swing_8bit;
},
function(){
const playgroundslide_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb91d", R: "#fc3342", A: "#98b0d6", E: "#c21734",
    P: "#ff8478", C: "#dcf1ff", W: "#fffef9", I: "#ffdf9e"
  };
  const slide = [
    "........GGG......",
    "....GGGG...G.....",
    "...G..GG...G.....",
    "...G..GGRRRG.....",
    "...G..GRRRRR.....",
    "...AAAAEPRRRE....",
    "...ARRRAPPRRE....",
    "..A....AEPRRRE...",
    "..ACCCCAEPRRRE...",
    "..A....A.EPRRRE..",
    ".A.....A..EPRRRE.",
    ".ACCCCCA...EPRRRR",
    ".A.....A...EERRRR",
    "A......A.....EEEE",
    "ACCCCCCA.........",
    "A......A........."
  ];
  const glow = [
    "........W........",
    "........WW.......",
    ".........W.......",
    ".........WW......",
    "..........W......",
    "...........W.....",
    "............W....",
    ".............WW..",
    "...............WW"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(slide, 0, 0);
    if (t < 30) {
      for (let j = 0; j < 4; j++) {
        const u = t - j;
        if (u < 0 || u > 26) continue;
        const k = Math.round(u * 8 / 26);
        const row = glow[k];
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "W") dot(i, k + 4, u > 23 || j > 1 ? "I" : "W");
        }
      }
    }
    return canvas;
  };
})();
return playgroundslide_8bit;
},
function(){
const seesaw_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", D: "#453049", d: "#5dcaff", A: "#9dbae5",
    c: "#1f91f4", b: "#1959be", R: "#f43c49", I: "#ffc779",
    T: "#e99147", O: "#c36b32"
  };
  const foot = [
    ".BB.",
    ".BB.",
    "BBBB",
    "BBBB",
    "DDDD"
  ];
  const stand = [
    "...d...",
    "..dAc..",
    "..ccc..",
    ".dcccb.",
    ".dcccb.",
    "ccccccb"
  ];
  const bar = [
    "RRR...........RRR",
    "IIIIIITTTTTTTTIII",
    "TTTTTTTTTTTTTTTTT",
    "OOOOOOOOOOOOOOOOO"
  ];
  const grip = [
    "RRR",
    ".A.",
    ".A."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const tilt = .36 * Math.sin(t * Math.PI / 32);
    paint(foot, 7, 9);
    bar.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        dot(x, 6 + j + Math.round((x - 8) * tilt), row[x]);
      }
    });
    for (const x of [4, 12]) {
      bend(grip, x - 1, 4 + Math.round((x - 8) * tilt), j => (3 - j) * tilt * .6);
    }
    paint(stand, 5, 8);
    return canvas;
  };
})();
return seesaw_8bit;
}
]);
