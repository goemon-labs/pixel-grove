window.pixelBatch("301-8bit",[
function(){
const falconer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", G: "#ffbf2f", W: "#fffefd", C: "#daeaff",
    U: "#4db349", J: "#aa5128", t: "#ffdab3", K: "#251728",
    s: "#f39964", O: "#ca7026", H: "#733828", A: "#acbfe0",
    S: "#8893b6", D: "#453049", B: "#59587b"
  };
  const keeper = [
    "W.........",
    "WC..NN....",
    ".CCUUUUU..",
    "..CGGGGGG.",
    ".NNNNNNNNN",
    ".JJJttttt.",
    ".JJttKttK.",
    "..Jsttttt.",
    "..JNNttN..",
    ".OONHNNNN.",
    "OOONNHNNNN",
    ".OONNNGNN.",
    "..HHHGGHH.",
    "..NNNNNNN.",
    "..HHH..HH.",
    "..HHH..HHH"
  ];
  const glove = [
    "....OOO.",
    "JJGJOOOO",
    "HHGHHHH."
  ];
  const hawk = [
    "..AAA.",
    ".SSAK.",
    ".SSSGG",
    ".SCCC.",
    "DSCC..",
    "D.OO.."
  ];
  const rest = [
    "...BB",
    ".BBBD",
    "DD..."
  ];
  const half = [
    "D....",
    "BDD..",
    ".BBB.",
    ".DBBB",
    "...DD"
  ];
  const raised = [
    "D....",
    "DB...",
    "DBB..",
    ".DBAB",
    "..DBB",
    "...DD"
  ];
  const wide = [
    ".D...",
    ".D.D.",
    ".BBD.",
    ".BABD",
    "..BBB",
    "...BD"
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
    const open = Math.max(0, Math.sin((t - 6) * Math.PI / 30));
    const weight = t > 28 && t < 39 ? Math.sin((t - 28) * Math.PI / 11) : 0;
    const y = Math.round((open + weight) * 0.85);
    paint(keeper, 0, 0);
    paint(glove, 7, 8 + y);
    paint(hawk, 10, 3 + y);
    if (open > 0.82) paint(wide, 8, y);
    else if (open > 0.53) paint(raised, 8, 1 + y);
    else if (open > 0.22) paint(half, 8, 2 + y);
    else paint(rest, 9, 6 + y);
    return canvas;
  };
})();
return falconer_8bit;
},
function(){
const clockcrab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    R: "#f43c49", P: "#ff8980", K: "#251728", X: "#3bd7bf",
    Q: "#0b5263", Z: "#10959a", E: "#bf1c39", M: "#7e1933"
  };
  const shell = [
    ".....GG..GG.....",
    ".....GK..GK.....",
    "....XGGQQGGX....",
    "...XXXXXXXXZZ...",
    ".QQXQQQQQQQQZQQ.",
    "..QQQQQQQQQQQQ..",
    "..QZQQQQQQQQZQ..",
    ".ZZQQQQQQQQQQZZ.",
    "HH..QZQQQQZQ..HH",
    "H..HO.QQQQ.OH..H",
    "..HH.GG..GG.HH..",
    "..H..H....H..H.."
  ];
  const pincer = [
    ".R...",
    "RR...",
    "RP...",
    "RR.R.",
    "RRRRR",
    ".ERRR",
    "..MM."
  ];
  const wheel = [
    ".GGG.",
    "G...G",
    "G.H.G",
    "G...G",
    ".GGG."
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
    paint(shell, 0, 3);
    paint(wheel, 6, 7);
    for (let i = 0; i < 8; i++) {
      const a = phase + i * Math.PI / 4;
      const x = Math.cos(a), y = Math.sin(a);
      dot(8 + Math.round(3 * x), 9 + Math.round(3 * y), i === 0 ? "Y" : "G");
      if (i % 2 === 0) dot(8 + Math.round(x), 9 + Math.round(y), "O");
    }
    for (const side of [1, -1]) {
      const pinch = Math.round(2 * Math.max(0, side * Math.sin(phase * 2)));
      pincer.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) dot(side === 1 ? i : 15 - i, 1 + j, row[i]);
      });
      for (let j = 0; j < 3; j++) {
        const x = 4 - Math.round(pinch * (4 - j) / 4);
        dot(side === 1 ? x : 15 - x, 2 + j, j === 1 ? "P" : "R");
      }
    }
    return canvas;
  };
})();
return clockcrab_8bit;
},
function(){
const capybara_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", X: "#3bd7bf", n: "#bcf4ff",
    Q: "#0b5263", T: "#ea9647", H: "#733828", O: "#ca7026",
    J: "#aa5128", K: "#251728", P: "#ff8980", U: "#4db349",
    Y: "#fff28a", G: "#ffbf2f", Z: "#10959a"
  };
  const bath = [
    "...XXXXXXXXXX...",
    ".Xn..........nX.",
    "X..............X",
    "QX............XQ",
    "..QQXXXXXXXXQQ.."
  ];
  const capy = [
    "...TT......TT..",
    "..THHTOOOOTHT..",
    "..JJOOTTTTOOO..",
    "...OOTTTTTTOOO.",
    "..JOOTKKTTTKOO.",
    ".OOOOPPTOOOHHHJ",
    "OTTOOOOOOOHHOOJ",
    "OOOOOJOOOHHHHJ.",
    ".JJJJJJJJJJJJ..",
    "...HHHHHHHH...."
  ];
  const fruit = [
    "....UU",
    ".YYGG.",
    "GYYGGG",
    "GGGGGO",
    ".OOOO."
  ];
  const ripple = [
    "ZXn........WWXZ",
    "..ZXXXnnXXXXZ.."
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
    const y = Math.round(Math.sin(phase) * 0.65);
    paint(bath, 0, 11);
    paint(capy, 0, 5 + y);
    fruit.forEach((row, j) => {
      const sway = Math.round((4 - j) * Math.sin(phase * 2) / 4);
      for (let i = 0; i < row.length; i++) dot(5 + i + sway, 1 + y + j, row[i]);
    });
    paint(ripple, 1, 13);
    for (let i = 0; i < 2; i++) {
      const age = (t + 14 * i) % 28;
      if (age >= 22) continue;
      for (let j = 0; j < 4; j++) {
        const x = 1 + i * 13 + Math.round(Math.sin(j + age / 4) * 0.74);
        dot(x, 4 - Math.floor(age / 5) + j, j === 1 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return capybara_8bit;
},
function(){
const kukri_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", S: "#8893b6", C: "#daeaff", G: "#ffbf2f",
    L: "#adec55", U: "#4db349", g: "#7241b1", i: "#cbb7ff",
    f: "#49266a", O: "#ca7026", R: "#f43c49", M: "#7e1933"
  };
  const blade = [
    "...............S",
    "..............SW",
    ".............SCW",
    "............SCWW",
    "..........SCCWW.",
    "........SCCCWWW.",
    ".......SCCWWW...",
    "..GG..SCCWWW....",
    "...GGGCCWWW.....",
    "....GLUGW.......",
    "....gUGGG.......",
    "...gif..GG......",
    "..gig...........",
    ".Ggf............",
    "GGf.............",
    ".O.............."
  ];
  const knot = [
    "RR......",
    "..RG....",
    "...GRRR.",
    ".....RMR",
    "......M."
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
    paint(blade, 0, 0);
    knot.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const wave = Math.round(i * 0.19 * Math.sin(t * Math.PI / 12));
        dot(8 + i, 10 + j + wave, row[i]);
      }
    });
    const path = [[7,9],[8,9],[9,8],[10,8],[11,7],[12,6],[13,5],[13,4],[14,4],[14,3],[14,2],[15,2],[15,1]];
    const k = t - 6;
    if (path[k]) {
      const [x, y] = path[k];
      dot(x - 2, y, "W", 3);
      dot(x, y - 1, "W", 1, 3);
    }
    if (k > 20 && k < 28) {
      const r = Math.round((4 - Math.abs(k - 24)) / 3);
      dot(5 - r, 9, "W", 1 + r * 2);
      dot(5, 9 - r, "W", 1, 1 + r * 2);
    }
    return canvas;
  };
})();
return kukri_8bit;
},
function(){
const dumplings_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", H: "#733828", W: "#fffefd", L: "#adec55",
    Y: "#fff28a", U: "#4db349", N: "#237942", C: "#daeaff",
    A: "#acbfe0", u: "#ffcedc", F: "#fff2ce", p: "#ff90b5",
    r: "#de4180"
  };
  const green = [
    "..LLL..",
    ".LYYLL.",
    "LYYLLLU",
    "LLLLLLU",
    "ULLLLUU",
    ".UUUUU.",
    "..NNN.."
  ];
  const white = [
    "..WWW..",
    ".WWWWW.",
    "WWWWWWC",
    "WWWWWWC",
    "CWWWWCC",
    ".CCCCA.",
    "..AAA.."
  ];
  const pink = [
    "..uuu..",
    ".uFWup.",
    "uuuuupp",
    "puuuupp",
    "ppppppr",
    ".ppppr.",
    "..rrr.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    for (let i = 0; i < 12; i++) {
      dot(i, 15 - i, "T");
      if (i) dot(i, 16 - i, "H");
    }
    [green, white, pink].forEach((ball, i) => {
      const age = t - i * 6;
      const hop = Math.round(Math.max(0, age * (10 - age) / 6));
      const squash = age === 11 ? 1 : 0;
      ball.forEach((row, j) => {
        if (squash && j === 3) return;
        const y = 8 - Math.round(3.5 * i) + j - Math.round(hop / 3);
        for (let x = 0; x < row.length; x++) {
          dot(2 + Math.round(i * 3.5) + x, y + (j < 3 ? squash : 0), row[x]);
        }
      });
    });
    if (t >= 22 && t <= 30) {
      const r = Math.round((4 - Math.abs(26 - t)) / 2);
      dot(11 - r, 3, "W", 1 + r * 2);
      dot(11, 3 - r, "W", 1, 1 + r * 2);
    }
    return canvas;
  };
})();
return dumplings_8bit;
},
function(){
const pagoda_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    R: "#f43c49", D: "#453049", J: "#aa5128", M: "#7e1933"
  };
  const shrine = [
    ".......G.......",
    "......GGG......",
    ".......G.......",
    "..a..bbbbb..a..",
    "..abbbbbbbbba..",
    "....RDDDDDR....",
    "....RJDJDJR....",
    ".a..bbbbbbb..a.",
    ".abbbbbbbbbbba.",
    "...RRDDDDDRR...",
    "...RRJDJDJRR...",
    "a..bbbbbbbbb..a",
    "abbbbbbbbbbbbba",
    "..RRDDDDDDDRR..",
    "..RRJDJDJDJRR..",
    "..MMMMMMMMMMM.."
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
    const t = frame % 64;
    paint(shrine, 0, 0);
    for (let i = 0; i < 3; i++) {
      const y = 13 - i * 4;
      if (t >= 5 + 10 * i && t < 57) {
        for (let x = i ? 5 : 4; x <= (i ? 9 : 10); x += 2) {
          dot(x, y, "Y");
          dot(x, y + 1, "G");
        }
      }
      const turn = Math.round(Math.sin(t * Math.PI / 16 - i) * 0.72);
      for (const x of [1 + i, 13 - i]) {
        dot(x, y, "G");
        dot(x + turn, y + 1, "G");
      }
    }
    return canvas;
  };
})();
return pagoda_8bit;
},
function(){
const ladybug_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", U: "#4db349", N: "#237942",
    W: "#fffefd", n: "#bcf4ff", L: "#adec55", Q: "#0b5263",
    K: "#251728", B: "#59587b", P: "#ff8980", R: "#f43c49",
    E: "#bf1c39"
  };
  const leaf = [
    "...............V",
    ".....UUUUUUUUNNN",
    "...UUUUUUUUUNNN.",
    "..UWnLLUUUNNNN..",
    ".NUnQLLLNNNN....",
    "NNNNNNNNN......."
  ];
  const bug = [
    ".........K..K",
    "..........KK.",
    ".......BBBWWK",
    ".BBBBBBBBWKKW",
    "KBBBBBBBKPWKK",
    ".KKKKKKKKKKK.",
    ".K..K....K...",
    "K...K.....K.."
  ];
  const caseWing = [
    "...RRRRR..",
    "..RWRKRRR.",
    ".RKRRRRRKR",
    "RRRRKRRRRR",
    "RKRKRRRKRE",
    ".EEEEEE..."
  ];
  const wings = [
    "..nnn......",
    "nnWWnnnn...",
    "..nnnnnnnnn",
    ".......nnnn"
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
    const spread = Math.min(1, Math.max(0, Math.min(t - 7, 40 - t) / 8));
    const y = -Math.round(2 * Math.max(0, Math.sin((t - 12) * Math.PI / 24)));
    paint(leaf, 0, 10);
    paint(bug, 3, 4 + y);
    if (spread > 0.4) {
      const beat = Math.sin(t * Math.PI / 2);
      wings.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const h = Math.round((10 - i) * beat * 0.23);
          dot(i, 5 + j + y + h, row[i]);
        }
      });
    }
    caseWing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const h = Math.round((9 - i) * 0.46 * spread);
        dot(2 + i, 5 + y + j - h, row[i]);
      }
    });
    return canvas;
  };
})();
return ladybug_8bit;
},
function(){
const dungeonmap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", S: "#8893b6", A: "#acbfe0", G: "#ffbf2f",
    a: "#202e63", C: "#daeaff", B: "#59587b", R: "#f43c49",
    H: "#733828", E: "#bf1c39", Y: "#fff28a"
  };
  const plan = [
    ".SAAAAAAAAAAAAS.",
    "SGaaaaaaaaaaaaGS",
    "SaCCCaaaaaaaaaaS",
    "SaCCCaaaaaaaaaaS",
    "SaCCCaaaaaaaaaaS",
    "SaCCCaaWWWaaaaaS",
    "SaCCCAAWWWaaaaaS",
    "SaCCCaaWWWaaaaaS",
    "SaaAaaaaAaaaaaaS",
    "SaaAaaaaAaaaaaaS",
    "SaCCCaaCCCaaSSaS",
    "SaCCCAACCCAASSaS",
    "SaCCCaaCCCaaSSaS",
    "SaaaaaaaaaaaaaaS",
    "SGaaaaaaaaaaaaGS",
    ".BBBBBBBBBBBBBB."
  ];
  const vault = [
    "..WRRRW",
    "AAAHGHA",
    "A.WEGEW",
    "A......"
  ];
  const arrow = [
    ".G...",
    ".GGG.",
    "YYYYG",
    ".GGG.",
    ".G..."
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
    const age = (frame % 64 + 31) % 64;
    const x = 1 + Math.round(5 * Math.min(1, Math.max(0, (age - 4) / 12)));
    const y = 9 - Math.round(4 * Math.min(1, Math.max(0, (age - 18) / 11)));
    paint(plan, 0, 0);
    if (age >= 29) paint(vault, 8, 2);
    paint(arrow, x, y);
    if (age >= 32 && age < 41) {
      const r = Math.round((4 - Math.abs(36 - age)) / 3);
      dot(12 - r, 2, "W", 1 + 2 * r);
      dot(12, 2 - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return dungeonmap_8bit;
},
function(){
const mouseclick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", c: "#258ee8", X: "#3bd7bf", d: "#64ceff",
    C: "#daeaff", B: "#59587b", W: "#fffefd", A: "#acbfe0",
    S: "#8893b6", D: "#453049"
  };
  const mouse = [
    "....CCBWW....",
    "...CCCBWWC...",
    "..CCCCBWWWC..",
    ".CCCCCBWWWWC.",
    ".CCCCCBWWWWC.",
    "CCCCCCBWWWWWC",
    "CCCCCCBWWWWWC",
    "AAAAAABAAAAAA",
    "CWWWWWWWWWWCA",
    "CWWWWWWWWWWCA",
    "SWWWWWWWWWWCA",
    ".SWWWWWWWWCA.",
    ".SAWWWWWWCCA.",
    "..SAWWWWWCS..",
    "...SSAAASS...",
    ".....SSS....."
  ];
  const button = [
    "...WC",
    "..WCC",
    ".WCCC",
    ".WCCC",
    "WCCCC",
    "WCCCC"
  ];
  const wheel = [
    "BB",
    "DA",
    "DA",
    "DD"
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
    const press = t >= 4 && t < 10;
    paint(mouse, 2, 0);
    button.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = row[i];
        if (color === ".") continue;
        dot(3 + i, j + (press ? 2 : 1), press ? color === "W" ? "c" : "d" : color);
      }
    });
    paint(wheel, 7, 2);
    for (const lag of [0, 5]) {
      const age = t - 4 - lag;
      if (age < 1 || age > 12) continue;
      const r = Math.ceil(age / 3);
      for (let i = 0; i < 8 * r; i++) {
        const a = i * Math.PI / (4 * r);
        dot(5 + Math.round(r * Math.cos(a)), 4 + Math.round(r * Math.sin(a)), lag ? "X" : "b");
      }
    }
    return canvas;
  };
})();
return mouseclick_8bit;
},
function(){
const equalizer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", D: "#453049", S: "#8893b6", R: "#f43c49",
    I: "#ffdf9e", P: "#ff8980", E: "#bf1c39", G: "#ffbf2f",
    W: "#fffefd", Y: "#fff28a", O: "#ca7026", X: "#3bd7bf",
    n: "#bcf4ff", Z: "#10959a"
  };
  const red = [
    ".RRR.",
    "RIPRR",
    "PRRRR",
    "RRRRE",
    ".EEE."
  ];
  const gold = [
    ".GGG.",
    "GWYGG",
    "YGGGG",
    "GGGGO",
    ".OOO."
  ];
  const mint = [
    ".XXX.",
    "XWnXX",
    "nXXXX",
    "XXXXZ",
    ".ZZZ."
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
    const k = frame % 60 * Math.PI / 30;
    [red, gold, mint].forEach((thumb, i) => {
      const offset = [-1, 1.3, -0.11][i];
      const x = 7 + Math.round(5 * Math.sin((i + 1) * k + offset));
      const y = 5 * i;
      dot(0, y + 2, "D", 16);
      dot(1, y + 1, "S", 14);
      dot(1, y + 2, "b", 14);
      dot(1, y + 1, "PYn"[i], x);
      dot(1, y + 2, "RGX"[i], x);
      paint(thumb, x - 2, y);
    });
    return canvas;
  };
})();
return equalizer_8bit;
}
]);
