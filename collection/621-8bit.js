window.pixelBatch("621-8bit",[
function(){
const teapicker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", D: "#453049", t: "#ffdab3",
    O: "#ca7026", I: "#ffdf9e", b: "#2a56ae", R: "#f43c49",
    a: "#202e63", N: "#237942", U: "#4db349", L: "#adec55",
    Y: "#fff28a"
  };
  const picker = [
    ".....WWWWW...",
    "...WWWWWWWWW.",
    "..WWWWWWWWWWW",
    "..WWWDDDDDDDD",
    ".WWWDDDtttttt",
    ".WW.WDDttttKt",
    ".W.WWttttttKt",
    "UL..WWDtttttt",
    "OOOOObbbtttt.",
    ".IIIOabbWbba.",
    ".OOIOaabbbba.",
    ".OOIOaRRRRRa.",
    "..IIObbbbbbb.",
    "..OOaabWbbWba",
    "....aaaaaaaab",
    ".....DD...DD.",
    ".....KKK..KKK"
  ];
  const bush = [
    "...ULU..",
    ".ULUNULU",
    "LUNLLNUL",
    "NUULUUNU",
    ".NNUUUN.",
    "..NNNN.."
  ];
  const shoot = [
    "...L",
    "L.YU",
    ".UL.",
    "..U."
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
    const t = frame % 56;
    const reach = pulse(t, 3, 13, 33, 48);
    const pick = pulse(t, 14, 24, 32, 46);
    const dx = -Math.round(4 * (1 - reach) + 2 * pick);
    const dy = -Math.round((1 - reach) + 3 * pick);
    paint(picker, 0, 0);
    paint(bush, 9, 11);
    paint(shoot, 12 - Math.round(2 * pick), 8 - Math.round(2 * pick));
    line(5, 9, 12 + dx, 11 + dy, "a", 2);
    line(6, 9, 12 + dx, 11 + dy, "b");
    dot(12 + dx, 11 + dy, "t", 2, 2);
    return canvas;
  };
})();
return teapicker_8bit;
},
function(){
const magnetbeetle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", a: "#202e63", h: "#9c6cfa", g: "#7241b1",
    i: "#cbb7ff", G: "#ffbf2f", H: "#733828", R: "#f43c49",
    b: "#2a56ae", W: "#fffefd", c: "#258ee8", d: "#64ceff",
    Y: "#fff28a", B: "#59587b", A: "#acbfe0", n: "#bcf4ff"
  };
  const feet = [
    "...GG..G..G....",
    "..G.HG.GH.G.G..",
    ".G..GH.GH..GGG.",
    ".G.G.G.G.G.G.G.",
    "G.G..G..G..G..G"
  ];
  const caseTop = [
    "...ggggg......",
    "..ghiihggg....",
    ".ghhhhhgggb...",
    "ghhhhhggccccc.",
    "gggggggcdKccKc",
    "aggggggcKKccKc",
    ".aagggabcccca.",
    "...aaaaaabb..."
  ];
  const magnet = [
    "....WW...",
    "...bcW..W",
    "..bc...RW",
    ".bc...RR.",
    ".bbRRRR..",
    "..RRR...."
  ];
  const bolt = [
    "AAW",
    ".BB",
    "A.A",
    ".B."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const pull = pulse(t, 3, 16, 30, 45);
    const fall = pulse(t, 30, 41, 43, 49);
    paint(feet, 0, 11);
    paint(caseTop, 0, 5);
    paint(magnet, 6, 1);
    const dx = Math.round(1 - 2.4 * pull);
    const dy = Math.round(7 * (1 - pull) + 3 * fall);
    if (t < 45 || t > 49) turn(bolt, 1, 1, .7 * pull + fall * 2, 14 + dx, 1 + dy);
    if (t >= 7 && t < 30 && t % 6 < 4) {
      spark(12, 1, "Y");
      dot(16, 4, "n");
    }
    return canvas;
  };
})();
return magnetbeetle_8bit;
},
function(){
const hummingbird_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", N: "#237942", o: "#ff6b22", G: "#ffbf2f", Y: "#fff28a",
    L: "#adec55", U: "#4db349", a: "#202e63", c: "#258ee8",
    b: "#2a56ae", Z: "#10959a", d: "#64ceff", R: "#f43c49",
    E: "#bf1c39", F: "#fff2ce", X: "#3bd7bf", n: "#bcf4ff"
  };
  const bloom = [
    "..LL..N",
    "...NNNN",
    ".....N.",
    "...GooN",
    "..GGoo.",
    ".ooooo.",
    "..o.oo.",
    "..o.o.."
  ];
  const tail = [
    "....ab",
    "...bbb",
    "..bddb",
    ".bbba.",
    "ab.a..",
    "..a..."
  ];
  const bird = [
    "....UUU....",
    "...ULLKU...",
    "..ULLLKKKKK",
    "..UZURR....",
    ".ccZERE....",
    ".cddFF.....",
    "bcFF.......",
    "b.........."
  ];
  const wing = [
    "Zn....",
    "ZXn...",
    ".ZXn..",
    ".ZZXn.",
    "..aZZX",
    "...aaZ",
    ".....Z"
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const sip = pulse(t, 6, 17, 30, 42);
    const x = Math.round(2 * sip);
    const y = Math.round(.65 * Math.sin(2 * a) - .45 * sip);
    turn(tail, 4, 1, Math.sin(a) * .27, 5 + x, 11 + y);
    paint(bird, 2 + x, 5 + y);
    turn(wing, 5, 6, .47 * Math.sin(a * 8) + .22, 6 + x, 9 + y);
    paint(bloom, 10, Math.round(sip));
    if (t > 18 && t < 28) spark(14, 5, "Y");
    return canvas;
  };
})();
return hummingbird_8bit;
},
function(){
const foldingladder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    T: "#ea9647", S: "#8893b6", R: "#f43c49", Y: "#fff28a"
  };
  const back = [
    "IO......IO",
    "IOOOOOOOOO",
    "IO......IO",
    "IO......IO",
    "IOOOOOOOOO",
    "IO......IO",
    "IO......IO",
    "IOOOOOOOOO",
    "IO......IO",
    "IO......IO",
    "IOOOOOOOOO"
  ];
  const front = [
    "TO........TO",
    "TOJJJJJJJJTO",
    "TO........TO",
    "TS........TS",
    "TOJJJJJJJJTO",
    "TO........TO",
    "TO........TO",
    "TOJJJJJJJJTO",
    "TO........TO",
    "TO........TO",
    "HH........HH"
  ];
  const latch = [
    "RR",
    "RR",
    "RR",
    "RY",
    "RR"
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 31) % 64;
    const up = pulse(k, 6, 25, 46, 61);
    const lock = pulse(k, 25, 30, 40, 46);
    paint(back, 3, Math.round((1 - up) * 5));
    paint(front, 2, 6);
    turn(latch, 1, 3, lock * Math.PI / 2, 3, 7);
    turn(latch, 0, 3, -lock * Math.PI / 2, 12, 7);
    if (k === 30 || k === 31) {
      spark(5, 7, "Y");
      spark(11, 7, "Y");
    }
    return canvas;
  };
})();
return foldingladder_8bit;
},
function(){
const lobster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", C: "#daeaff", F: "#fff2ce", G: "#ffbf2f",
    Y: "#fff28a", T: "#ea9647", A: "#acbfe0"
  };
  const dish = [
    "......RRR........",
    ".....RP...M...M..",
    "....WRRRM.M..M...",
    "..WWWWRRRMMM...RR",
    ".WWCCCCMRRR..RR..",
    "WWRRCCMRFFRRRRR.R",
    "WRRRCMRFFFREWRRRR",
    "WRPRRFFFFREWWWRRW",
    "CWRRRFFFREWGGYWWA",
    ".CRRMRRMEWYGYFGC.",
    "..CRRWWWWWGGGGA..",
    "....ACCCCCCCA....",
    "......AAAAA......"
  ];
  const butter = [
    "YYY.",
    "YWYG",
    "YGGG",
    ".GGT"
  ];
  const sauce = [
    ".YFY",
    "YFY.",
    "YY..",
    "Y..."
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
    const t = frame % 66;
    const settle = pulse(t, 2, 14, 60, 66);
    const melt = pulse(t, 15, 41, 54, 63);
    paint(dish, 0, 3);
    if (melt > 0) {
      stretch(sauce, 2, 0, .6 + .52 * melt, melt, 8, 8);
      const x = 7 - Math.round(melt);
      const y = 9 + Math.round(3 * melt);
      dot(x, y, "G");
      dot(x, y - 1, "Y");
    }
    stretch(butter, 2, 3, 1 - melt * .36, 1 - .82 * melt, 8, 8 - Math.round(5 * (1 - settle)));
    return canvas;
  };
})();
return lobster_8bit;
},
function(){
const rickshaw_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", K: "#251728", T: "#ea9647",
    G: "#ffbf2f", R: "#f43c49", C: "#daeaff", H: "#733828",
    E: "#bf1c39", O: "#ca7026"
  };
  const seat = [
    ".RR.......",
    ".RRE......",
    ".RRE......",
    ".RRE......",
    ".RREEEEEE.",
    ".RRRRRRRR.",
    "..HHOOOOOH",
    "...ERRRRRO"
  ];
  const hood = [
    "...DDDDDD..",
    ".BBBBDDDDD.",
    "DBBDDDDDDDD",
    "DBDDDTTTTTT",
    "DDDDB...T..",
    "DDBB...T...",
    ".DB...T....",
    "..D.TT.....",
    "..GG......."
  ];
  const rim = [
    "...CCC...",
    ".CC...CC.",
    ".C.....C.",
    "C.......C",
    "C...G...C",
    "C.......C",
    ".C.....C.",
    ".CC...CC.",
    "...CCC..."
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
    const t = frame % 60;
    const fold = pulse(t, 11, 27, 43, 56);
    paint(seat, 0, 3);
    line(7, 9, 16, 7, "D");
    line(7, 11, 16, 9, "O");
    dot(15, 7, "K", 2);
    dot(15, 9, "K", 2);
    hood.forEach((row, j) => {
      const y = j + Math.round((8 - j) * fold * .42);
      for (let i = 0; i < row.length; i++) {
        const x = i + Math.round(fold * ((3 - i) * .73 - (8 - j) * .27));
        dot(x, y, row[i]);
      }
    });
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + t * Math.PI / 15;
      line(5, 12, 5 + Math.round(Math.cos(a) * 3.5), 12 + Math.round(Math.sin(a) * 3.5), "C");
    }
    paint(rim, 1, 8);
    return canvas;
  };
})();
return rickshaw_8bit;
},
function(){
const starfruit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", N: "#237942", U: "#4db349", Y: "#fff28a",
    T: "#ea9647", G: "#ffbf2f", O: "#ca7026", L: "#adec55",
    F: "#fff2ce", W: "#fffefd"
  };
  const fruit = [
    "....UUUU....",
    ".H.ULUN.....",
    "..HNN.......",
    "..TGGY......",
    ".GTTGGYY....",
    "YYYTTGGGGG..",
    "GFFFYTTGYYG.",
    "NNYYYYTFYYGO",
    "..NNYYYFFG..",
    "....NGYG....",
    ".....NT.....",
    ".....O......"
  ];
  const slice = [
    "....O....",
    "...OGO...",
    "...GYG...",
    "OGGYYYGGO",
    ".GFYYFYG.",
    "..GYFYG..",
    "..GYGYG..",
    ".GGO.OGG.",
    ".O.....O."
  ];

  const rolled = [
    ".....G...",
    "....GG...",
    "....YG...",
    "GGGYYFGGG",
    ".GFYOYYG.",
    "..GYYYG..",
    "..GYFYG..",
    ".GG..GG..",
    ".G....OG."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 28) % 56;
    const roll = pulse(k, 5, 25, 39, 53);
    const bounce = pulse(k, 20, 22, 23, 26);
    paint(fruit, 0, 0);
    if (roll === 1) paint(rolled, 8, 8);
    else turn(slice, 4, 4, roll * 1.43, 8 + Math.round(4 * roll), 8 + Math.round(4 * roll - bounce));
    if (k > 19 && k < 39) {
      if (k < 28) spark(7, 8);
      else dot(7, 8, "W");
      dot(6, 11 + Math.round((k - 20) / 6), "W");
    }
    return canvas;
  };
})();
return starfruit_8bit;
},
function(){
const spinningwheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", O: "#ca7026", J: "#aa5128", T: "#ea9647",
    G: "#ffbf2f", A: "#acbfe0", F: "#fff2ce", W: "#fffefd"
  };
  const wheel = [
    "...JJTJJ...",
    "..J.....J..",
    ".J.......J.",
    "J.........J",
    "J.........J",
    "T....G....T",
    "J.........J",
    "J.........J",
    ".J.......J.",
    "..J.....J..",
    "...JJTJJ..."
  ];
  const spool = [
    ".GGGGG.",
    "..OAO..",
    "...A...",
    "HHHHHHH",
    "...A...",
    "..OAO..",
    ".GGGGG.",
    "...H..."
  ];
  const thread = [
    ".WWWA",
    "AWWWW",
    "WWWWA",
    "AWWWA"
  ];
  const pedal = [
    "TTTTTTTTTT",
    ".JJJJJJJJ."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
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
    const t = frame % 48;
    const a = t * Math.PI / 12;
    paint(spool, 10, 0);
    dot(13, 7, "O", 2, 9);
    line(2, 16, 5, 6, "J");
    line(9, 16, 5, 6, "J");
    dot(4, 12, "J", 10);
    for (let i = 0; i < 5; i++) {
      const b = a + i * 2 * Math.PI / 5;
      line(5, 6, 5 + Math.round(4.7 * Math.cos(b)), 6 + Math.round(4.7 * Math.sin(b)), "T");
    }
    paint(wheel, 0, 1);
    const x = 5 + Math.round(3 * Math.cos(a));
    const y = 6 + Math.round(3 * Math.sin(a));
    const rock = -.15 * Math.sin(a);
    line(x, y, 4, 14 - Math.round(8 * rock), "H");
    dot(x, y, "G");
    turn(pedal, 9, 0, rock, 12, 14);
    const size = .43 + .57 * pulse(t, 0, 32, 39, 48);
    stretch(thread, 2, 1, size, 1, 13, 3);
    line(6, 1, 13, 2 + Math.round(t % 8 / 3), "F");
    return canvas;
  };
})();
return spinningwheel_8bit;
},
function(){
const breathmeter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", W: "#fffefd", a: "#202e63", Q: "#0b5263",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", b: "#2a56ae",
    B: "#59587b"
  };
  const frameArt = [
    ".......ndd.......",
    "...AAAAcdcAAAA...",
    ".AAQQQQQQQQQQQAA.",
    ".AQaaaaaaaaaaaQA.",
    "AQaaaaaaaaaaaaaQA",
    "AQaaaaaaaaaaaaaQA",
    "AQaaaaaaaaaaaaaQA",
    "AQaaaaaaaaaaaaaQA",
    ".AQaaaaaaaaaaaQA.",
    "..AAQQQQQQQQQAA..",
    "....BBBBBBBBB...."
  ];
  const bubble = [
    ".nd.",
    "dWdc",
    "cddc",
    ".bc."
  ];
  const wave = [
    ".nn...nn...nn..",
    "nddnnnddnnnddnn",
    "cccdcccdcccdccc",
    ".QQ..QQ...QQ..."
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
    const t = frame % 60;
    paint(frameArt, 0, 1);
    const tide = pulse(t, 38, 45, 47, 55);
    for (let i = 0; i < 3; i++) {
      const delay = 13 * (2 - i);
      const size = 1 - .82 * pulse(t, 3 + delay, 13 + delay, 44, 49);
      stretch(bubble, 2, 2, size, size, 4 + i * 5, 7);
    }
    wave.forEach((row, j) => {
      const x = 1 + Math.round(Math.sin((32 + j * 3) * .21 + t * Math.PI / 15));
      paint([row], x, 11 + j - Math.round(tide * 4));
    });
    if (t > 46 && t < 55) {
      for (const x of [4, 9, 14]) spark(x, Math.round((65 - t) * .3));
    }
    return canvas;
  };
})();
return breathmeter_8bit;
},
function(){
const webcam_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", b: "#2a56ae", d: "#64ceff",
    c: "#258ee8", L: "#adec55", N: "#237942", a: "#202e63"
  };
  const camera = [
    "...BBBBBBBBBBB...",
    ".DBKKKbbbbbKKKBD.",
    "DBKKbcdWddcbKKKBD",
    "DKKKbdWWaaccbKKKD",
    "DKKKbdaKaadcbKKKD",
    "DBKKbcaKaddcbKKBD",
    "DKKKbbcccdWbbKKKD",
    "DBKKKbbbbbbbKKKBD",
    ".DBBKKKKKKKKKBBD.",
    "....BSKDDDKSB....",
    "....BSSSSSSSB....",
    ".....BBBBBBB....."
  ];
  const cover = [
    ".SSSSSSS.",
    "SSSSSSSSS",
    "SSAAAAASS",
    "SAASASASA",
    "SAASASASA",
    "SSAAAAASS",
    "SSSSSSSSS",
    ".BBBBBBB."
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
    const k = (frame + 23) % 56;
    const on = pulse(k, 6, 17, 39, 50);
    paint(camera, 0, 2);
    const x = 4 - Math.round(9 * on);
    cover.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (x + i >= 1) dot(x + i, j + 2, row[i]);
      }
    });
    if (on === 1) {
      dot(13, 5, "N", 2, 2);
      dot(13, 5, "L", 2);
      dot(13, 5, "W");
      if (k < 26) spark(6, 5);
    }
    return canvas;
  };
})();
return webcam_8bit;
}
]);
