window.pixelBatch("241-8bit",[
function(){
const scientist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", C: "#daeaff", W: "#fffefd", S: "#8893b6",
    t: "#ffdab3", n: "#bcf4ff", R: "#f43c49", G: "#ffbf2f",
    Y: "#fff28a", B: "#59587b", D: "#453049"
  };
  const doctor = [
    "....W..W....",
    ".W..WW.WWW..",
    ".WWWWWWWWWW.",
    ".CWWtttttWWW",
    "CCWbbbbtbbb.",
    ".CbWnnbbWnb.",
    "WWbnnnbbnnb.",
    ".SWbbbttbbt.",
    "..Wttttttt..",
    "..WCWtRWCC..",
    ".WWWWbWbCC..",
    ".WWWWbbWWW..",
    ".tWCWbWCCW..",
    "..WWWWWWWW..",
    ".WWWW..CCC..",
    "..DD...DD...",
    ".DDD..DDD..."
  ];
  const lamp = [
    ".GGG.",
    "GYYYG",
    "GYYYG",
    ".GGG.",
    ".SB..",
    ".BS..",
    ".tt..",
    ".tt.."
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
    const age = (frame % 48 + 19) % 48;
    const lower = 1 - Math.max(0, Math.min(1, Math.min(age - 3, 34 - age) / 9));
    const h = Math.round(3 * lower);
    paint(doctor, 0, 0);
    for (let j = 0; j < 5; j++) {
      const y = Math.round(10 + (h - 1) * j / 4);
      dot(8 + j, y, "C", 1, 2);
    }
    paint(lamp, 11, 3 + h);
    if (age > 12 && age < 33) {
      dot(13, 0, "G", 1, 2);
      dot(10, 2, "G");
      dot(16, 2, "G");
      dot(16, 5, "Y");
      const r = age % 6 < 3 ? 1 : 0;
      dot(13 - r, 5, "W", 1 + 2 * r);
      dot(13, 5 - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return scientist_8bit;
},
function(){
const thornsnail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", N: "#237942", P: "#ff8980",
    F: "#fff2ce", f: "#49266a", m: "#981859", r: "#de4180",
    p: "#ff90b5", K: "#251728"
  };
  const shell = [
    ".....F.....",
    "..F..F..F..",
    "..FrmrrrF..",
    "..rpppppm..",
    ".rrpmmmmrm.",
    "FFrmmrrmrmF",
    ".rmrmrrmrm.",
    ".mrrmmmmrm.",
    "..mmrrrmm..",
    "...ffmmf..."
  ];
  const foot = [
    "..........LLL.",
    ".........LLLLL",
    "...UUUUUULPLL.",
    ".UULUUULLLLUL.",
    "ULLLLLUUUUUN..",
    "..NNNNNNNN...."
  ];
  const eye = [
    ".U.",
    "UFK",
    ".U."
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
    const phase = frame % 48 * Math.PI / 24;
    const x = Math.round(0.6 * Math.sin(phase));
    foot.forEach((row, j) => {
      const dx = Math.round(x / 2 + 0.45 * Math.sin(2 * phase - j));
      for (let i = 0; i < row.length; i++) dot(1 + i + dx, 9 + j, row[i]);
    });
    shell.forEach((row, j) => {
      const lean = Math.round((7 - j) * 0.12 * Math.sin(phase * 2));
      for (let i = 0; i < row.length; i++) dot(1 + i + lean - x, 2 + j, row[i]);
    });
    for (const [i, u] of [11,14].entries()) {
      const y = 6 + Math.round(1.2 * Math.cos(phase + i * 0.8));
      dot(u + x, y, "U", 1, 11 - y);
      paint(eye, u + x - 1, y - 1);
    }
    return canvas;
  };
})();
return thornsnail_8bit;
},
function(){
const alpaca_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", t: "#ffdab3", I: "#ffdf9e",
    H: "#733828", K: "#251728", P: "#ff8980", p: "#ff90b5",
    d: "#64ceff", Q: "#0b5263", G: "#ffbf2f"
  };
  const wool = [
    ".........WWWW..",
    "........WWWWWWW",
    "........WWWWWWW",
    "........WtKtItK",
    "........WPIIHHI",
    "........WWttIII",
    "........WWWWWW.",
    ".WW.WWWWQddddQ.",
    "WWWWWWWWWQQGQ..",
    ".WWWWWWWWWWW...",
    "WWWWWWCCWWWW...",
    ".WCCWWCCWCWW...",
    "..WWWWWWWWW....",
    "..I.I...I.I....",
    "..H.H...H.H...."
  ];
  const ear = [
    "CC",
    "Cp",
    "CW"
  ];
  const back = [
    ".C",
    "pC",
    "CC"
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
    const flick = [0.15,0.4,0.22,-0.1][t - 10] || 0;
    const tilt = Math.round(4 * flick);
    for (let j = 0; j < 3; j++) {
      const dx = j === 2 ? 0 : j === 1 ? Math.round(tilt / 2) : tilt;
      paint([back[j]], 12 - dx, j);
    }
    paint(wool, 0, 1);
    for (let j = 0; j < 3; j++) {
      const dx = j === 2 ? 0 : j === 1 ? Math.round(tilt / 2) : tilt;
      paint([ear[j]], 7 + dx, j);
    }
    const chewing = t % 8 < 4;
    dot(12, 6, "H", chewing ? 1 : 2);
    if (chewing) dot(13, 6, "P");
    return canvas;
  };
})();
return alpaca_8bit;
},
function(){
const snowstaff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", n: "#bcf4ff", b: "#2a56ae",
    c: "#258ee8", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    d: "#64ceff"
  };
  const rod = [
    "........n......",
    "......nn.......",
    ".....nn........",
    ".....nc........",
    ".....nc........",
    ".....nd.......b",
    "......cn....bc.",
    ".....OGcddddbc.",
    ".....AWGbbbbG..",
    "....AW.....O...",
    "...AW..........",
    "..AW...........",
    ".AW............",
    "AW.............",
    "n.............."
  ];
  const bell = [
    ".G.",
    ".G.",
    "GYG",
    ".O."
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
    const phase = t * Math.PI / 24;
    paint(rod, 0, 0);
    for (let j = 0; j < 6; j++) {
      const angle = phase + j * Math.PI / 3;
      for (let r = 1; r <= 3; r++) {
        const x = 10 + Math.round(r * Math.cos(angle));
        const y = 3 + Math.round(r * Math.sin(angle));
        dot(x, y, r === 3 ? "n" : "W");
      }
    }
    dot(10, 3, "W");
    for (let i = 0; i < 2; i++) {
      bell.forEach((row, j) => {
        const dx = Math.round(j * 0.37 * Math.sin(phase * 2 - i));
        for (let u = 0; u < row.length; u++) dot(4 + i * 7 + dx + u, 7 + j + i, row[u]);
      });
    }
    if (t % 24 < 5) {
      const r = Math.abs(t % 24 - 2) < 2 ? 2 : 1;
      dot(10 - r, 3, "W", 2 * r + 1);
      dot(10, 3 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return snowstaff_8bit;
},
function(){
const takoyaki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", O: "#ca7026", J: "#aa5128", T: "#ea9647",
    H: "#733828", F: "#fff2ce", N: "#237942", s: "#f39964"
  };
  const boat = [
    ".IIIIIIIIIIIIIII.",
    "ITTTTTTTTTTTTTTTI",
    "ITTTTTTTTTTTTTTTI",
    "ITTTTTTTTTTTTTTTI",
    ".ITTTTTTTTTTTTTI.",
    "..ITTTTTTTTTTTI.."
  ];
  const cakes = [
    ".OOO...OOO...OOO.",
    "OHFNH.OHFNH.OHFNH",
    "OHFFH.OFFHH.OHHFO",
    "JOOOJ.JOOOJ.JOOOJ",
    ".JJJ...JJJ...JJJ.",
    "..OOO..OOO..OOO..",
    ".OHFNHOFHFHOFNHO.",
    ".OHHFOOFFNHOOFFO.",
    ".JOOOJJOOOJJOOOJ.",
    "..JJJ..JJJ..JJJ.."
  ];
  const rim = [
    "O...............O",
    ".O.............O.",
    "..OTTTTTTTTTTTO..",
    "...OOOOOOOOOOO...",
    ".....JJJJJJJ....."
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
    const t = frame % 36;
    paint(boat, 0, 5);
    paint(cakes, 0, 2);
    paint(rim, 0, 10);
    for (const [i, x, y] of [[0,2,2],[1,7,2],[2,13,2],[3,3,7],[4,8,7],[5,13,7]]) {
      const flutter = Math.sin(t * Math.PI / 6 + i * 1.8);
      const rise = Math.round(flutter);
      dot(x, y - rise, "s");
      dot(x + 1, y - rise + Math.round(0.6 * flutter), "s");
    }
    return canvas;
  };
})();
return takoyaki_8bit;
},
function(){
const helicopter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", G: "#ffbf2f", X: "#3bd7bf", Y: "#fff28a",
    n: "#bcf4ff", Q: "#0b5263", R: "#f43c49", B: "#59587b",
    S: "#8893b6"
  };
  const body = [
    ".........D......",
    "GG.......D......",
    ".GR....GGGGGG...",
    ".GG...GGGQXnnX..",
    ".GGGGGGYYQXXXXX.",
    "..GGGGGGGQXXXXQG",
    "......RRRRRRRRRR",
    ".......GGGGGGGG.",
    "........D...D...",
    "......BBBBBBBBB."
  ];
  const hook = [
    "D..",
    "D.D",
    ".DD"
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
    const bob = Math.round(0.65 * Math.sin(t * Math.PI / 12));
    const drop = Math.round(1 - Math.cos(t * Math.PI / 24));
    const base = 1 + bob;
    dot(9, base + 8, "D", 1, 3 + drop);
    paint(hook, 9, base + 10 + drop);
    paint(body, 0, base);
    const angle = t * Math.PI / 6;
    for (let j = -2; j <= 2; j++) {
      const x = 2 + Math.round(j * Math.cos(angle));
      const y = base + 3 + Math.round(j * Math.sin(angle));
      dot(x, y, "D");
    }
    dot(2, base + 3, "Y");
    const half = [7,5,1,5][t % 4];
    dot(9 - half, base, "S", half * 2 + 1);
    dot(9 - half, base, "G");
    dot(9 + half, base, "G");
    dot(9, base, "D");
    return canvas;
  };
})();
return helicopter_8bit;
},
function(){
const coral_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", E: "#bf1c39", U: "#4db349",
    L: "#adec55", N: "#237942", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", G: "#ffbf2f", S: "#8893b6",
    W: "#fffefd"
  };
  const kelp = [
    ".U.............",
    ".L........U....",
    "..U...P..U.....",
    "..UU..R..U.....",
    "U.UN..RR.U.....",
    ".UNN..R.......U",
    ".UN....R.....UL",
    "..UN.....U.U.LU",
    "...U.....U.NUU.",
    "...NNNNNNNNUN..",
    "....NUNNNNUU..."
  ];
  const reef = [
    "......P......",
    "....P.R......",
    "....R.R.P....",
    "....R.R.R....",
    "...P.RRR.....",
    "...R..R......",
    ".P.R..R..PP..",
    ".RRRRRR..R...",
    "......R.RR.P.",
    "....ERRRRRR..",
    "....ER.R.....",
    "...ER..RE....",
    "..SSSRRR..SS.",
    ".SSSS.SSSSSSS"
  ];
  const fish = [
    "...cc..",
    "G.cGdca",
    ".GdGnWa",
    "G..aaa."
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
    const phase = t * Math.PI / 28;
    paint(kelp, 0, 4);
    const x = 6 + Math.round(4 * Math.cos(phase));
    paint(fish, x, 4 + Math.round(Math.sin(phase * 2)));
    paint(reef, 0, 2);
    for (const n of [0, 14]) {
      const age = (t + n) % 28;
      const x = 15 + Math.round(0.6 * Math.sin(age / 4));
      const y = 5 - Math.floor(age / 5);
      dot(x, y, "n");
      if (age < 16) dot(x - 1, y, "d");
    }
    return canvas;
  };
})();
return coral_8bit;
},
function(){
const handbellows_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", O: "#ca7026",
    H: "#733828", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    D: "#453049", n: "#bcf4ff", d: "#64ceff"
  };
  const folds = [
    "RRR.....",
    "ERRRR...",
    "MEEERR..",
    "EMMMEEE.",
    "REEMMMMR",
    "MMEEERRR",
    "RRRMMMMM",
    "ERRREM..",
    "MEEER...",
    "EMM....."
  ];
  const plank = [
    "HHH.......",
    ".HOOO.....",
    "...HTOO...",
    ".....HTOO.",
    ".......HOO"
  ];
  const pipe = [
    "GGGGGD",
    "OOOGGD"
  ];
  const hinge = [
    ".G.",
    "GYG",
    ".O."
  ];
  const jet = [
    "..n",
    "ndd",
    "..n"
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
    const age = (frame % 36 + 6) % 36;
    const press = (1 - Math.cos(age * Math.PI / 9)) / 2;
    const h = 10 - Math.round(4 * press);
    for (let j = 0; j < h; j++) {
      const row = folds[Math.floor(j * folds.length / h)];
      for (let i = 0; i < row.length; i++) dot(i + 2, 8 + j - Math.floor(h / 2), row[i]);
    }
    paint(pipe, 8, 7);
    plank.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const squeeze = Math.round((9 - i) * 0.27 * press);
        dot(i, 2 + j + squeeze, row[i]);
        dot(i, 13 - j - squeeze, row[i]);
      }
    });
    paint(hinge, 8, 7);
    if (age % 18 > 3 && age % 18 <= 12) {
      const shift = Math.round((age % 18 - 4) / 8);
      paint(jet, 13 + shift, 7);
    }
    return canvas;
  };
})();
return handbellows_8bit;
},
function(){
const questscroll_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    F: "#fff2ce", G: "#ffbf2f", I: "#ffdf9e", Y: "#fff28a",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49"
  };
  const roll = [
    ".HHGYYYYYYGHH.",
    "JJGIIIIIIIIGJJ",
    ".HHOOOOOOOOHH."
  ];
  const paw = [
    "..G.G..",
    "G.G.G.G",
    "G.....G",
    "..GGG..",
    ".GGYGG.",
    ".GGGGG."
  ];
  const wax = [
    ".RRR.",
    "RGRRR",
    "RRGRR",
    ".ERE.",
    ".M.M.",
    ".M..."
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
    const age = (frame % 56 + 29) % 56;
    const drop = Math.round(34 * Math.min(1, Math.max(0, Math.min(age - 3, 52 - age) / 10)));
    const h = 1 + Math.round(drop * 9 / 34);
    paint(roll, 1, 0);
    dot(3, 3, "T", 10, h);
    dot(4, 3, "F", 8, h);
    if (drop >= 33) {
      const y = [0, -1, -1, -1, -1, 0, 1][age - 13] || 0;
      paint(paw, 4, 5 + y);
    }
    paint(roll, 1, 3 + h);
    if (age >= 20 && age <= 40) paint(wax, 10, 10 - Math.round(Math.max(0, 24 - age) / 2));
    return canvas;
  };
})();
return questscroll_8bit;
},
function(){
const share_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", d: "#64ceff", b: "#2a56ae", W: "#fffefd",
    n: "#bcf4ff"
  };
  const node = [
    ".ddd.",
    "dnddd",
    "ddddd",
    "ddddd",
    ".ddd."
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
    const t = frame % 36;
    for (const side of [-1, 1]) {
      for (let x = 0; x < 10; x++) {
        const y = 7 + side * Math.round(0.55 * x);
        dot(3 + x, y, "a", 1, 2);
        dot(3 + x, y, "b");
      }
    }
    paint(node, 1, 5);
    paint(node, 10, 0);
    paint(node, 10, 11);
    for (const side of [-1, 1]) {
      if (t < 15) {
        const x = 3 + Math.round(9 * t / 14);
        const y = Math.round(7.5 + side * 5.5 * t / 14);
        dot(x, y, "W", 2, 1);
      } else if (t < 23) {
        const r = Math.round((5 - Math.abs(t - 19)) / 3);
        const y = side < 0 ? 2 : 13;
        dot(12 - r, y, "W", 1 + r * 2);
        dot(12, y - r, "W", 1, 1 + r * 2);
      }
    }
    return canvas;
  };
})();
return share_8bit;
}
]);
