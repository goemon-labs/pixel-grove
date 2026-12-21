window.pixelBatch("991-8bit",[
function(){
const play_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#39c94c", L: "#74e85b", Y: "#beff8c", U: "#17a442"
  };
  const triangle = [
    ".XX...........",
    "XXXX..........",
    "XLLXXX........",
    "XLYLLXXX......",
    "XYYLLLLXXX....",
    "XLLLLLLLLXXX..",
    "XLLXXXXXXXXXX.",
    "XLXXXXXXXXXXXX",
    "XLXXXXXXXXXXXX",
    "XXXXXXXXXXXXXU",
    "XXXXXXXXXXXUU.",
    "XXXXXXXXXUUU..",
    "XXXXXXXUUU....",
    "XXXXXUUU......",
    "XXXUUU........",
    "XXUU..........",
    ".UU..........."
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
    const t = frame % 36;
    const step = 1.54 * pulse(t, 3, 9, 11, 17) - .7 * pulse(t, 14, 18, 19, 25);
    paint(triangle, 1 + Math.round(step), 0);
    return canvas;
  };
})();
return play_8bit;
},
function(){
const pause_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", n: "#abefff", c: "#1f91f4", b: "#1959be"
  };
  const bar = [
    ".dddd.",
    "dnnndc",
    "dncccc",
    "dccccc",
    "dccccc",
    "dccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    "cccccc",
    ".bbbb."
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
    const t = frame % 40;
    const distance = Math.round(.93 * pulse(t, 4, 10, 15, 23));
    paint(bar, 1 - distance, 0);
    paint(bar, 9 + distance, 0);
    return canvas;
  };
})();
return pause_8bit;
},
function(){
const stop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7371", I: "#ffada0", R: "#fa3745", E: "#cd1737"
  };
  const face = [
    "..PPPPPPPPPPPP..",
    ".PPIIIIPPPPPPRR.",
    "RPIIPRRRRRRRRRRR",
    "RPIRRRRRRRRRRRRR",
    "RPRRRRRRRRRRRRRR",
    "RPRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    ".RRRRRRRRRRRRRR.",
    "..RRRRRRRRRRRR.."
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
    const t = frame % 44;
    const press = pulse(t, 4, 9, 16, 22) - .23 * pulse(t, 20, 24, 25, 31);
    dot(1, 3, "E", 14, 12);
    dot(0, 4, "E", 16, 10);
    dot(2, 15, "E", 12);
    paint(face, 0, Math.round(2 * press));
    return canvas;
  };
})();
return stop_8bit;
},
function(){
const next_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", n: "#abefff", c: "#1f91f4", b: "#1959be"
  };
  const chevron = [
    ".ddd.......",
    "dnncc......",
    "dncccc.....",
    ".cccccc....",
    "..cccccc...",
    "...cccccc..",
    "....cccccc.",
    ".....cccccc",
    "......ccccc",
    ".....cccccc",
    "....cccccb.",
    "...cccccb..",
    "..cccccb...",
    ".cccccb....",
    "dccccb.....",
    "ccccb......",
    ".bbb......."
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
    const t = frame % 40;
    const shift = 1.74 * pulse(t, 3, 9, 12, 26);
    paint(chevron, 2 + Math.round(shift), 0);
    return canvas;
  };
})();
return next_8bit;
},
function(){
const mute_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", n: "#abefff", b: "#1959be",
    P: "#ff8282", R: "#ff3946"
  };
  const speaker = [
    "......dc",
    ".....dcc",
    "....dncc",
    "...dnccc",
    "dddncccc",
    "dnbccccc",
    "ccbccccc",
    "ccbccccc",
    "ccbccccc",
    "bbbccccc",
    "...bcccc",
    "....bccc",
    ".....bcc",
    "......bb"
  ];
  const cross = [
    "PR...PR",
    "RRR.RRR",
    ".RRRRR.",
    "..RRR..",
    ".RRRRR.",
    "RRR.RRR",
    "RR...RR"
  ];
  const small = [
    "R...R",
    "RR.RR",
    ".RRR.",
    "RR.RR",
    "R...R"
  ];
  const large = [
    "PR....PR",
    "RRR..RRR",
    ".RRRRRR.",
    "..RRRR..",
    "..RRRR..",
    ".RRRRRR.",
    "RRR..RRR",
    "RR....RR"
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
    const t = frame % 48;
    paint(speaker, 0, 1);
    const squeeze = pulse(t, 3, 9, 10, 14) - .42 * pulse(t, 11, 16, 17, 22);
    if (squeeze > .48) paint(small, 11, 6);
    else if (squeeze < -.27) paint(large, 9, 4);
    else paint(cross, 10, 5);
    return canvas;
  };
})();
return mute_8bit;
},
function(){
const refresh_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", b: "#1959be", c: "#1f91f4"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const p = Math.min(1, t / 32);
    const angle = Math.PI * (1 - Math.cos(p * Math.PI));
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = x * c + y * s, v = y * c - x * s;
        const radius = Math.hypot(x, y);
        const arc = radius >= 5.25 && radius <= 8.34 && (u < 0 || v <= -.92 * u || v >= .57 * u);
        const end = (u - 5.7) ** 2 + (v - 3.65) ** 2 <= 2.65;
        const arrow = v <= .15 * u - 2.05 && v >= -.94 * u - 1.48 && u <= 8.53 + .433 * v;
        if (arc || end || arrow) {
          const color = y < -3 && x < 2 ? "d" : y > 4 && radius > 7.4 ? "b" : "c";
          dot(x + 8, y + 8, color);
        }
      }
    }
    return canvas;
  };
})();
return refresh_8bit;
},
function(){
const star_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19", I: "#fff0a1", W: "#fffeff"
  };
  const star = [
    "........Y........",
    ".......YYY.......",
    ".......YYG.......",
    "......YIYGG......",
    "......YYGGG......",
    ".....YYYGGGG.....",
    "YYYYYYYGGGGGGGGGG",
    "GYYYIYYGGGGGGGGGG",
    ".GYYYYGGGGGGGGGG.",
    "..GYGGGGGGGGGGG..",
    "...GGGGGGGGGGG...",
    "....GGGGGGGGG....",
    "....GGGGGGGGG....",
    "...GGGGG.GGGGG...",
    "...GGG.....GGG...",
    "...GG.......GG..."
  ];
  const tilted = [
    ".......Y.........",
    "......YYY........",
    "......YYG........",
    ".....YIYGG.......",
    ".....YYGGGG......",
    ".....YYGGGGGGGGGG",
    "....YYYGGGGGGGGGG",
    "YYYYYYGGGGGGGGGG.",
    "GYYYIYGGGGGGGGG..",
    ".GYYGGGGGGGGGG...",
    "..GGGGGGGGGGG....",
    "...GGGGGGGGGG....",
    "....GGGGGGGGGG...",
    "....GGGG.GGGGG...",
    "....GGG....GGG...",
    "....GG.......G...",
    "....G............"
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
    const t = frame % 52;
    const swing = pulse(t, 3, 11, 13, 20) - .62 * pulse(t, 16, 23, 25, 34);
    if (swing > .42) paint(tilted, 0, 0);
    else if (swing < -.35) paint(tilted.map(row => [...row].reverse().join("")), 0, 0);
    else paint(star, 0, 0);
    const shine = pulse(t, 7, 12, 14, 21);
    if (shine > .5) spark(3, 7 + Math.round(swing));
    else if (shine > 0) dot(3, 7 + Math.round(swing), "W");
    return canvas;
  };
})();
return star_8bit;
},
function(){
const file_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffb", A: "#a6c7ea", C: "#d6e9ff", S: "#7b95c7"
  };
  const paper = [
    ".WWWWWWA.....",
    "WWWWWWWAA....",
    "WWWWWWWAAA...",
    "WWWWWWWAAAA..",
    "WWWWWWWAAAAA.",
    "WWWWWWWAAAAAA",
    "WWWWWWWCCCCCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "WWWWWWWWWWWCA",
    "CCCCCCCCCCCCA",
    ".AAAAAAAAAAA."
  ];
  const fold = [
    "C.....",
    "CW....",
    "CCW...",
    "CCCW..",
    "CCCCW.",
    "SSSSSS"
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
    paint(paper, 2, 0);
    const lift = pulse(t, 6, 15, 23, 33) + .36 * pulse(t, 34, 39, 40, 46);
    fold.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round(Math.max(0, j - i) * .33 * lift);
        dot(9 + i, j - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return file_8bit;
},
function(){
const grid_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#91ecff", W: "#ffffff", d: "#42c6fc", c: "#1b99e2"
  };
  const tile = [
    ".nnnnn.",
    "nWddddc",
    "ndddddc",
    "ddddddc",
    "ddddddc",
    "ddddddc",
    ".ccccc."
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
    const t = frame % 56;
    [[0, 1], [9, 1], [9, 10], [0, 10]].forEach(([x, y], i) => {
      const step = t - i * 9;
      const jump = 1.15 * pulse(step, 0, 4, 5, 10) - .36 * pulse(step, 9, 11, 12, 16);
      paint(tile, x, y - Math.round(jump));
    });
    return canvas;
  };
})();
return grid_8bit;
},
function(){
const info_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", W: "#fffefd", C: "#deefff"
  };
  const circle = [
    "......ddddd......",
    "....ddddddddd....",
    "...dddcccccccd...",
    "..dddcccccccccd..",
    ".dddcccccccccccd.",
    ".ddccccccccccccd.",
    "ddccccccccccccccd",
    "dcccccccccccccccb",
    "dcccccccccccccccb",
    "dcccccccccccccccb",
    "ccccccccccccccccb",
    ".ccccccccccccccb.",
    ".ccccccccccccccb.",
    "..ccccccccccccb..",
    "...ccccccccccb...",
    "....bbbbbbbbb....",
    "......bbbbb......"
  ];
  const letter = [
    "WWWWW..",
    "..WWW..",
    "..WWW..",
    "..WWW..",
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW"
  ];
  const point = [
    "CWC",
    "WWW",
    "CWC"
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
    const t = frame % 56;
    paint(circle, 0, 0);
    const jump = pulse(t, 5, 11, 12, 17) + .48 * pulse(t, 17, 20, 21, 25);
    paint(letter, 5, 7);
    paint(point, 7, 3 - Math.round(jump * 1.17));
    const dx = Math.round(.69 * Math.sin(t * Math.PI / 28));
    paint([".W", "W"], 3 + dx, 3 - dx);
    return canvas;
  };
})();
return info_8bit;
}
]);
