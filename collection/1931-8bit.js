window.pixelBatch("1931-8bit",[
function(){
const liver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#43b746", L: "#b1ed58", N: "#167341", R: "#bf3e43",
    W: "#ffccb4", P: "#ef7761", I: "#ffdaa8", E: "#892134",
    M: "#57172f", T: "#db9c66"
  };
  const gall = [
    ".UU.",
    "ULUN",
    "ULUN",
    ".UUN",
    ".NN."
  ];
  const liver = [
    "....RRRRRW.......",
    "..RRPPPRRWIRRRRE.",
    ".RIPPRRRRIMRRRRRE",
    "RIPRRRRRRIERRRREE",
    "RPRRRRRRIMRRRREE.",
    "RRRRRRRRTMEREE...",
    "RRRRRRREMMEEM....",
    "RPRRREEEMM.......",
    "RRREEEM..........",
    "REEM.............",
    "EEM..............",
    ".M..............."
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
    const t = frame % 54;
    const breath = (1 - Math.cos(t * Math.PI / 27)) / 2;
    const down = Math.round(breath);
    paint(gall, 6 - down, 8 + down + Math.round(.65 * breath));
    stretch(liver, 9, 1, 1, 1 + .05 * breath, 9, 2 + down);
    return canvas;
  };
})();
return liver_8bit;
},
function(){
const kidneys_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#df353e", d: "#55cdff", c: "#198be8", I: "#ffe1a0",
    P: "#ff8470", E: "#a61c35", M: "#75132b"
  };
  const tubes = [
    ".....RRR....",
    ".....R.R....",
    ".RRRRR.RRRRR",
    "..ddc...cdd.",
    "...Icc.ccI..",
    "...IIc.cII..",
    "....II.II...",
    ".....I.I....",
    ".....I.I....",
    ".....I.I....",
    ".....I.I....",
    ".....I.I....",
    ".....I.I...."
  ];
  const left = [
    "..RRR.",
    ".RPPRR",
    "RPRRRE",
    "RRRRE.",
    "RRRE..",
    "RREM..",
    "RRRRE.",
    "RRRRRE",
    ".RRPRE",
    ".EEEM."
  ];
  const right = [
    ".RRR..",
    "RRRPR.",
    "ERRRPR",
    ".ERRRR",
    "..ERRR",
    "..MERR",
    ".ERRRR",
    "ERRRPR",
    "ERRRR.",
    ".MEE.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const beat = pulse(t, 5, 12, 14, 20) + .65 * pulse(t, 19, 23, 25, 31);
    stretch(tubes, 6, 4, 1, 1 + .055 * beat, 8, 6);
    stretch(left, 5, 5, 1 + .11 * beat, 1 + .075 * beat, 6, 7);
    stretch(right, 1, 5, 1 + .11 * beat, 1 + .075 * beat, 11, 7);
    return canvas;
  };
})();
return kidneys_8bit;
},
function(){
const nose_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e98a68", I: "#ffbd8a", F: "#ffdda8", W: "#fff3dc",
    P: "#ff977c", J: "#ca614b", H: "#963938", K: "#412034"
  };
  const bridge = [
    "..TT.........",
    ".TIIT........",
    ".TIIT........",
    ".TIIIT.......",
    ".TIIFT.......",
    ".TIIIFT......",
    ".TIIIFIT.....",
    ".TTIIFFITT...",
    ".TTIIIFFFIIT.",
    "TTTIIIIFWWFIT",
    "TTTTIIIIIIPIT",
    "TTTTTIIIIIIPJ",
    "JTTTTTTTTTTJ.",
    ".JJJTTTHHHH..",
    "...HHJJJ.....",
    "....JJ......."
  ];
  const wing = [
    "..III....",
    ".IIIII...",
    "IFIIIIT..",
    "IIIPPPIT.",
    "TIPPHHHHJ",
    ".TJHKKKKH",
    "..JJJ...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const t = frame % 42;
    const inhale = pulse(t, 3, 11, 14, 19) + pulse(t, 20, 25, 27, 34);
    stretch(bridge, 4, 1, 1, 1 - .035 * inhale, 7, 1);
    stretch(wing, 6, 3, 1 + .14 * inhale, 1 + .09 * inhale, 7, 11 - Math.round(inhale));
    return canvas;
  };
})();
return nose_8bit;
},
function(){
const lips_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f74a66", P: "#ff94a3", E: "#c91d46", M: "#931236",
    W: "#fffefa", K: "#41182f", C: "#deeeff"
  };
  const upper = [
    ".....RR...RR.....",
    "....RPPPRRRRR....",
    "..ERRRRRRRRRRRE..",
    ".EEERRRRRRRRREEE.",
    "MMMEEEEEMEEEEEMMM"
  ];
  const lower = [
    ".EEEEEMMMMMEEEEE",
    "..RRRRPWWPPRRRR.",
    "...ERRRPPPRRRE..",
    ".....EEEEEEE...."
  ];
  const teeth = [
    "..KKKKKKKKKKK..",
    ".KCWWWWWWWWWCK.",
    "KKKKKKKKKKKKKKK",
    ".MMMMMMMMMMMMM.",
    "..MMMMMMMMMMM.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const t = frame % 46;
    const purse = pulse(t, 0, 7, 9, 15);
    const speak = pulse(t, 12, 20, 23, 34);
    const half = Math.round(8 * (1 - .22 * purse - .06 * speak));
    if (speak > 0) stretch(teeth, 7, 2, 1, .2 + .8 * speak, 8, 8);
    for (let x = -half; x <= half; x++) {
      const h = Math.round(2 * speak * (1 - (x / half) ** 2));
      const i = 8 + Math.round(8 * x / half);
      upper.forEach((row, j) => dot(8 + x, 4 + j - h, row[i]));
      lower.forEach((row, j) => dot(8 + x, 9 + j + h, row[i] ?? "."));
    }
    return canvas;
  };
})();
return lips_8bit;
},
function(){
const redcell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff3f37", P: "#ff8576", W: "#ffe3bf", E: "#cc192e",
    M: "#86132b"
  };
  const cell = [
    ".......RRRRRR....",
    "....PPPRRRRRRRR..",
    "..PPPRRRRRRRRRRR.",
    ".PWWRREMMMMEEERRR",
    ".PWRREEMEEEEEEERR",
    "RPRREEEEEEERRERPP",
    "RRRREEERRRRREERPE",
    "RRRRRREEEEERRPPE.",
    ".ERRRRRRRRRPPEE..",
    "..EERRRRREEEEM...",
    "...MEEEEEEEM.....",
    ".....MMMM........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 42;
    const rock = Math.sin(t * Math.PI / 21);
    const scale = 1 - .21 * rock;
    stretch(cell, 8, 6, 1, scale, 8, 8);
    if (rock > 0) {
      const x = Math.round(3 - 5 * rock);
      const y = Math.round((3 - .27 * x) * scale);
      dot(8 + x, 8 + y, "P", 2);
    }
    return canvas;
  };
})();
return redcell_8bit;
},
function(){
const virus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    i: "#cb81fd", h: "#9e4ac8", g: "#7934a6", m: "#8e1250",
    r: "#db286a", p: "#ff7798", f: "#45215f"
  };
  const shell = [
    "..iihhh..",
    ".iiihhhg.",
    "ihhhghhhg",
    "hhhhhhihg",
    "hghhhhhhg",
    "hhhhghhhg",
    "ghhhhhhgg",
    ".ghhghgg.",
    "..ggggg.."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const lean = .23 * Math.sin(2 * phase - 2 * a);
      const x = 8 + Math.round(4 * Math.sin(a));
      const y = 8 - Math.round(4 * Math.cos(a));
      const u = x + Math.round(3.6 * Math.sin(a + lean));
      const v = y - Math.round(3.6 * Math.cos(a + lean));
      line(x, y, u, v, "m");
      const dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
      line(u - dx, v - dy, u + dx, v + dy, "r");
      dot(u, v, "p");
    }
    paint(shell, 4, 4);
    for (const [x, y] of [[-2, 1], [0, -2], [2, 0], [0, 3]]) {
      const u = 8 + x + Math.round(.8 * Math.sin(phase));
      const v = 8 + y + Math.round(.55 * Math.sin(x + 2 * phase));
      dot(u, v, "p");
      dot(u, v + 1, "f");
    }
    return canvas;
  };
})();
return virus_8bit;
},
function(){
const bloodpressure_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", A: "#abc7ea", S: "#778fbf", D: "#302d4f",
    a: "#15295e", b: "#1552af", c: "#148cef", W: "#ffffff",
    C: "#daefff", Q: "#104a64", Z: "#008c9a", z: "#9effe4",
    n: "#a6f2ff"
  };
  const tube = [
    "B.........B",
    "B.........B",
    ".B.......BB",
    "..B.....BB.",
    "...BBBBBB.."
  ];
  const wrap = [
    "..AAAS..",
    ".SDDDDS.",
    "SDDDDDDB",
    "BSDDDDSB",
    ".BBSSBBa",
    ".Babbcba",
    ".Bacccba",
    ".Babbbba",
    ".BBBBBBD",
    "..DDDDD."
  ];
  const gauge = [
    "..WWWWWWW.",
    ".CQQQQQQCA",
    ".CZZZZZZCA",
    ".CZZZZZZCA",
    "CWZZZZZZCA",
    "CCQQQQQQCA",
    "CCCCCCCCCA",
    "CCSSSbbCCA",
    "CCCCCbcCCA",
    ".AAAAAAAA.",
    ".BBBBBBBB."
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
    const t = frame % 44;
    const pump = pulse(t, 3, 17, 24, 41);
    dot(14, 9, "B", 1, 4);
    paint(tube, 4, 12);
    stretch(wrap, 0, 5, 1 + .14 * pump, 1 + .1 * pump, 8, 6);
    paint(gauge, 0, 2);
    const signal = [0, 0, 0, 1, 0, -2, 3, 1, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 6; i++) {
      const j = (2 * i + Math.round(t * 14 / 11)) % 14;
      const dy = Math.round((signal[j] + signal[(j + 1) % 14] * .7) * (.24 + .25 * pump));
      dot(i + 2, 5 - dy, "z");
    }
    if (pump > .85) dot(6, 9, "n", 1, 2);
    return canvas;
  };
})();
return bloodpressure_8bit;
},
function(){
const xray_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", Q: "#21486e", a: "#152447", C: "#b4e0fe",
    A: "#7baed4", W: "#ffffff"
  };
  const film = [
    ".BBBBBBBBBBB.",
    "BQQaaaaaaaQQB",
    "BQQaaaaaaaQQB",
    "BQaaaaaaaaaQB",
    "BQaaaaaaaaaQB",
    "BaaaaaaaaaaaB",
    "BaaaaaaaaaaaB",
    "BaaaaaaaaaaaB",
    "BaaaaaaaaaaaB",
    "BaaaaaaaaaaaB",
    "BaaaaaaaaaaaB",
    "BaaaaaaaaaaaB",
    "BQaaaaaaaaaQB",
    "BQaaaaaaaaaQB",
    "BQQaaaaaaaQQB",
    "BQQQaaaaaQQQB",
    ".BBBBBBBBBBB."
  ];
  const ribs = [
    ".....C.....",
    "AA...A...AA",
    "..AACCCAA..",
    ".....A.....",
    "...AACAA...",
    "..A..C..A..",
    ".A.AACAA.A.",
    "..A..C..A..",
    ".AAAACAAAA.",
    "A....C....A",
    ".AAAACAAAA.",
    ".A...C...A.",
    "..A..A..A..",
    ".....C....."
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
    const t = frame % 48;
    paint(film, 2, 0);
    const scan = 16 - Math.round(t * .39);
    ribs.forEach((row, j) => {
      const y = 2 + j, d = Math.abs(scan - y);
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(3 + i, y, d === 0 ? "W" : d < 3 ? "C" : row[i]);
      }
    });
    return canvas;
  };
})();
return xray_8bit;
},
function(){
const petridish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", I: "#ffe1ab", G: "#ffc523",
    S: "#788eb7", W: "#fffefb", Y: "#ffed76", F: "#fffbd0"
  };
  const glass = [
    ".....CCCCCCC.....",
    "...CCAAAAAAACC...",
    "..CAIIIIIIIIIAC..",
    ".AIIIIIIIIIIIIIA.",
    "CIIIIIIIIIIIIIIIC",
    "CIIIIIIIIIIIIIIIC",
    "CGIIIIIIIIIIIIIGC",
    ".AGIIIIIIIIIIIGA.",
    ".ACGGGGGGGGGGGCA.",
    "..ACGGGGGGGGGCA..",
    "...AACCCCCCCAA...",
    ".....SSSSSSS....."
  ];
  const front = [
    "W...............C",
    ".C.............C.",
    "..WWW.......CCC..",
    "...WWCCCCCCCA....",
    "...W............."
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
    paint(glass, 0, 2);
    for (const [x, y, delay, size] of [[6,6,0,.88], [11,5,6,.7], [10,8,12,.8],
        [4,8,16,.56], [8,4,20,.44], [13,7,9,.41]]) {
      const pulseSize = pulse(t, delay, delay + 13, 37, 53);
      const scale = .13 + size * (.32 + .74 * pulseSize);
      if (scale > .69) {
        dot(x - 1, y, "Y", 3);
        dot(x, y + 1, "Y");
        dot(x, y - 1, "F");
      }
      dot(x, y, scale > .65 ? "W" : scale > .4 ? "F" : "Y");
    }
    paint(front, 0, 7);
    return canvas;
  };
})();
return petridish_8bit;
},
function(){
const spiritlamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", T: "#f6a454", I: "#ffe1a0", A: "#abc7ea",
    C: "#daefff", n: "#a6f2ff", d: "#4dcfff", c: "#148cef",
    b: "#1552af"
  };
  const glass = [
    "......W......",
    ".....TIT.....",
    "....TIIIT....",
    "..ACCCCCCCA..",
    ".ACWCCCCCCCA.",
    "ACWnnnnnnnndA",
    "ACWnnnnnnnndA",
    "ACddddddddcdA",
    ".AccccccWWcA.",
    "..AbbbbbbbA..",
    "....AAAAA...."
  ];
  const flame = [
    "..c..",
    "..c..",
    ".cdc.",
    ".cddc",
    "cdddc",
    "cdndc",
    ".cdc."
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
    const t = frame % 36;
    const sway = Math.sin(t * Math.PI / 9);
    const heat = Math.sin(t * Math.PI / 6);
    paint(glass, 2, 6);
    bend(flame, 6, 0, j => sway * (j - 6) * .24);
    const h = 2 + Math.round(.7 * heat);
    dot(8 - Math.round(.7 * sway), 6 - h, "n", 1, h);
    dot(8, 6, "W");
    dot(5 + Math.round(sway), 10, "W", 1 + Math.round(.55 * heat) + 1);
    dot(4 + Math.round(sway), 11, "W");
    return canvas;
  };
})();
return spiritlamp_8bit;
}
]);
