window.pixelBatch("741-8bit",[
function(){
const ribbonathlete_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", G: "#ffbf2f", p: "#ff90b5", H: "#733828",
    t: "#ffdab3", K: "#251728", P: "#ff8980", d: "#64ceff",
    c: "#258ee8", W: "#fffefd", b: "#2a56ae", C: "#daeaff",
    r: "#de4180", Y: "#fff28a"
  };
  const athlete = [
    "..JJJ......",
    ".JJJJJ.....",
    "..JJJG.....",
    "..ppGHH....",
    ".HHHHHHH...",
    ".HHHtttH...",
    ".HHttKtKt..",
    "..HttKtKt..",
    "...ttPPt...",
    "....ttdcc.t",
    "tttttdccctt",
    ".WW..WWccb.",
    ".CWttbccW..",
    "...tbccbbb.",
    ".....tt....",
    ".....t.....",
    ".....WWW..."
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
    const a = t * Math.PI / 12;
    const x = 12 + Math.round(1.2 * Math.sin(a));
    const y = 8 + Math.round(2.4 * Math.cos(a));
    let lastX = x, lastY = y;
    for (let i = 1; i <= 40; i++) {
      const s = i / 40, u = a - 2 * Math.PI * s;
      const k = Math.min(1, s * 6);
      const px = Math.round(x + (13 + 3 * Math.sin(2 * u) - x) * k);
      const py = Math.round(y + (8 + 6 * Math.cos(u) - y) * k);
      line(lastX, lastY, px, py, i % 10 < 3 ? "p" : "r");
      lastX = px;
      lastY = py;
    }
    paint(athlete, 0, 0);
    line(9, 9, x, y, "Y");
    dot(8, 8, "t", 2, 2);
    return canvas;
  };
})();
return ribbonathlete_8bit;
},
function(){
const woodpeckerbot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", b: "#2a56ae", C: "#daeaff", S: "#8893b6",
    G: "#ffbf2f", a: "#202e63", H: "#733828", O: "#ca7026",
    J: "#aa5128", T: "#ea9647", R: "#f43c49", K: "#251728",
    W: "#fffefd", Y: "#fff28a", I: "#ffdf9e"
  };
  const body = [
    ".....cc...",
    "...ccccbb.",
    "..cccccCSS",
    "..ccGGbCCS",
    "..abbabCCS",
    "..abbbaCCS",
    ".aaabaaCS.",
    "aabbbbSS..",
    "aaa.G..G..",
    "...HH..HH.",
    "...OOO.OOO"
  ];
  const key = [
    ".GG.",
    "G..G",
    ".GG.",
    ".GG.",
    "G..G",
    ".GG."
  ];
  const wood = [
    "...J",
    ".JJJ",
    "JTTJ",
    "JTTT",
    ".JTJ",
    ".JJJ",
    ".JHJ",
    ".JHJ",
    "JTJJ",
    "JTJJ",
    "JOHJ",
    "JOHJ",
    "JJJJ",
    "JJJJ"
  ];
  const head = [
    "....R.......",
    ".RR.RR......",
    "..RRRRb.....",
    "RRRccGGcc...",
    "..ccGKGGc...",
    "..cWGKKGGYYY",
    "..bbWWWWWGG.",
    "....aaa....."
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
    const t = frame % 60;
    const k = t % 20;
    const peck = pulse(k, 6, 9, 10, 14);
    const recoil = pulse(k, 0, 5, 6, 9);
    paint(wood, 13, 2);
    paint(body, 1, 6);
    const spin = Math.abs(Math.cos(t * Math.PI / 20));
    if (spin < .36) dot(0, 8, "G", 5);
    else stretch(key, 2, 3, 1, .21 + .79 * spin, 2, 8);
    turn(head, 4, 7, .18 * peck - .14 * recoil, 7 - Math.round(2 * (1 - peck)), 8 - Math.round(.6 * peck));
    if (k >= 9) {
      for (let i = 0; i < 3; i++) {
        const u = k - 9;
        const x = 14 - Math.round(u * (.36 + .1 * i));
        const y = 7 - Math.round(((2 + i) * u - .35 * u * u) * .32);
        dot(x + 1, y + i - 1, "J");
        dot(x, y, "I");
      }
    }
    return canvas;
  };
})();
return woodpeckerbot_8bit;
},
function(){
const porcupine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", H: "#733828", J: "#aa5128", O: "#ca7026",
    K: "#251728", T: "#ea9647", I: "#ffdf9e", S: "#8893b6",
    W: "#fffefd", C: "#daeaff"
  };
  const belly = [
    "....DDDDD......",
    "..DDDDDDHJJ....",
    ".DDDHHHHHOOO...",
    "DDHHHHHHHHOOO..",
    "DDHHHHHHHOOKOO.",
    ".DHHHHHHHOOOOO.",
    "..HHHHHHHHHHTTT",
    "..DHHHHHHHHTIIT",
    "...HHHHHHHHHHH.",
    "...KKK....KKK.."
  ];
  const nose = [
    ".S",
    "KK",
    ".K"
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
    const fan = pulse(t, 15, 24, 34, 60);
    const sniff = Math.round(.85 * Math.sin(t * Math.PI / 4) * pulse(t, 0, 3, 12, 17));
    function quill(x, y, a, length) {
      for (let i = 0; i <= length; i++) {
        const u = x + Math.round(i * Math.sin(a));
        const v = y - Math.round(i * Math.cos(a));
        const ink = i === length ? "W" : i === length - 3 ? "C" : "K";
        dot(u, v, ink);
      }
    }
    for (let j = 0; j < 8; j++) {
      const f = j / 7;
      quill(7 + Math.round(2 * f), 11 - Math.round(2 * f), -1.65 + .8 * f + fan * (f * 1.14 - .09), 7 + Math.round(f * 2));
    }
    paint(belly, 1, 7);
    for (let j = 0; j < 5; j++) {
      const f = j / 4;
      quill(7 + Math.round(2 * f), 12 - Math.round(2 * f), -1.92 + .91 * f + fan * .74 * f, 6);
    }
    paint(nose, 14 + Math.abs(sniff), 12 + sniff);
    return canvas;
  };
})();
return porcupine_8bit;
},
function(){
const masquerade_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", h: "#9c6cfa", g: "#7241b1",
    i: "#cbb7ff", X: "#3bd7bf", z: "#9cffe7", Z: "#10959a",
    R: "#f43c49", W: "#fffefd", E: "#bf1c39"
  };
  const mask = [
    "G...............G",
    "GYGGG.......GGGYG",
    ".GhhgGG.G.GGghhG.",
    ".GhggggGiGgggghG.",
    ".Gg...ghihg...gG.",
    "..Gg...ggg...gG..",
    "...GGGGgggGGGG...",
    ".....ggggggg.....",
    ".......GgG.......",
    "........G........"
  ];
  const plume = [
    "..XX..",
    ".XzXX.",
    "XXXZZZ",
    "XXZZ..",
    ".XZZZ.",
    ".ZXZ..",
    "..Z..."
  ];
  const drop = [
    ".G..",
    ".G..",
    ".R..",
    ".RR.",
    "RWRR",
    "RRRE",
    ".EE."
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    plume.forEach((row, j) => {
      const bend = Math.round(.18 * (7 - j) * Math.sin(a * 2 + .17 * j));
      paint([row], 1 + bend, j);
    });
    turn(drop, 1, 1, .38 * Math.sin(a * 2 - 1.1) + .08 * Math.sin(a), 13, 11);
    paint(mask, 0, 5);
    if (t > 8 && t < 19) {
      if (Math.abs(13 - t) < 4) spark(8, 8);
      else dot(8, 8, "W");
    }
    return canvas;
  };
})();
return masquerade_8bit;
},
function(){
const cannoli_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", O: "#ca7026", J: "#aa5128",
    H: "#733828", W: "#fffefd", C: "#daeaff", V: "#154336",
    P: "#ff8980", R: "#f43c49", E: "#bf1c39", U: "#4db349"
  };
  const roll = [
    ".........TTTT...",
    ".......TIITTTO..",
    ".....TIIITTTTTO.",
    "...OTITTOOOOTTTO",
    "..TITOOOTTTTOOJJ",
    ".TITTOOTTTTTJJ..",
    "TIOHHHTTTTJJ....",
    "IOHHHHHTTJ......",
    "THHHHHHOJ.......",
    "THHHHHHO........",
    "JTHHHHT.........",
    ".JTITT..........",
    "..JJJ..........."
  ];
  const cream = [
    "..WW...",
    ".WWWW..",
    "WWWCWW.",
    "WWWWWWC",
    "CWWCWWC",
    "WWWWCC.",
    ".CCC..."
  ];
  const back = [
    "..WW..",
    ".WWWW.",
    "WWCWWW",
    "WWWWCW",
    ".CWWWC",
    "..CCC."
  ];
  const cherry = [
    "..V.",
    ".V..",
    ".PRR",
    "RWRR",
    "RRRE",
    ".EE."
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
    const t = frame % 60;
    const k = (t + 34) % 60;
    const fill = pulse(k, 3, 20, 48, 57);
    const garnish = pulse(k, 19, 28, 45, 53);
    const size = .55 + .45 * fill;
    stretch(back, 3, 4, size, size, 13 + Math.round(fill), 6 - Math.round(2 * fill));
    paint(roll, 1, 4);
    stretch(cream, 3, 4, .6 + .4 * fill, .6 + .4 * fill, 4 - Math.round(fill), 12 + Math.round(fill));
    if (garnish) {
      const y = -Math.round(4 * (1 - garnish));
      stretch(cherry, 2, 4, garnish, garnish, 2, 13 + y);
      for (const [u, v] of [[4,11], [5,14], [13,1], [15,2], [16,5]]) {
        if (v + y >= 0) dot(u, v + y, "U");
      }
    }
    return canvas;
  };
})();
return cannoli_8bit;
},
function(){
const iceyacht_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", A: "#acbfe0", c: "#258ee8", d: "#64ceff",
    b: "#2a56ae", Y: "#fff28a", S: "#8893b6", W: "#fffefd",
    C: "#daeaff", o: "#ff6b22", n: "#bcf4ff"
  };
  const runner = [
    ".........G......",
    ".........A......",
    ".........A......",
    ".........A......",
    ".........A......",
    ".........A......",
    ".........A......",
    ".........A......",
    ".........A......",
    ".........A....c.",
    ".........Accccc.",
    ".dddddddddcccc..",
    ".bbbYYbbbbbbb...",
    "..SA.......SA..W",
    ".CCCCC....CCCCC."
  ];
  const sail = [
    "........W",
    ".......WW",
    "......WWC",
    ".....WoWC",
    "....WoGWC",
    "...WooooC",
    "..WWWoWCC",
    ".WWWoWWCC",
    "CCCCCCCCC"
  ];
  const jib = [
    "W....",
    "WC...",
    "WWC..",
    "WWC..",
    "WWWC.",
    "WWWCC",
    "CCC.."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const wind = .5 + .5 * Math.sin(a);
    const h = Math.round(Math.sin(a * 3));
    paint(runner, 1, 1 + h);
    stretch(sail, 9, 8, .82 + .27 * wind, 1, 10, 10 + h);
    jib.forEach((row, j) => {
      const dx = Math.round(wind * Math.sin(j / 2));
      if (dx) dot(11, 3 + j + h, "C");
      paint([row], 11 + dx, 3 + j + h);
    });
    for (let j = 0; j < 7; j++) {
      const k = (t + 2 * j) % 12;
      const x = 5 - Math.round(k * .42);
      const y = 15 - Math.round((1 + j % 4 * .4) * wind * Math.sin(k * Math.PI / 12));
      dot(x, y, j % 2 ? "n" : "d", 2);
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return iceyacht_8bit;
},
function(){
const lotuspod_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", L: "#adec55", Y: "#fff28a",
    V: "#154336", S: "#8893b6", K: "#251728"
  };
  const lotus = [
    "...N............",
    "...N............",
    "..UN............",
    "..UN............",
    "..UN............",
    "..UN............",
    ".NN...LYLLLLLL..",
    ".NNNLLLLLLLU....",
    ".NUUUUUUULLLLLL.",
    ".VNUUUUUNUUUUUUU",
    "NV.NNNNNNNNNNN..",
    "NV..............",
    "V..............."
  ];
  const pod = [
    "...LLLL..",
    ".LYVYLLVL",
    "LYVYLYYLL",
    ".LVYLLVYL",
    ".UUULLLUU",
    "..NNLUNN.",
    "...NUUN..",
    "....NN..."
  ];
  const seed = [
    "SK",
    "KK",
    ".K"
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
    const t = frame % 72;
    const lean = pulse(t, 4, 17, 32, 48);
    paint(lotus, 1, 4);
    const a = .54 * lean;
    turn(pod, 4, 6, a, 4, 7);
    for (let j = 0; j < 2; j++) {
      const age = t - 15 - j * 7;
      if (age < 0) {
        const u = 2 - 2 * j, v = -5 + 2 * j;
        paint(seed, 4 + Math.round(u * Math.cos(a) - v * Math.sin(a)), 6 + Math.round(v * Math.cos(a) + u * Math.sin(a)));
      } else if (age < 38) {
        const f = Math.min(1, age / 18), hop = Math.max(0, age - 18);
        const x = Math.round(8 - j * 2 + f * 3.5 + hop * .1);
        const y = Math.round(4 + j + (6 - j) * f * f - 3 * Math.sin(f * Math.PI)
          - Math.abs(Math.sin(hop * Math.PI / 9)) * (2.5 - .12 * hop));
        turn(seed, 1, 1, age * .31, x, y);
      } else {
        const size = Math.min(1, (age - 37) / 9);
        stretch(seed, 0, 1, size, size, 6 - 2 * j, 2 + 2 * j);
      }
    }
    return canvas;
  };
})();
return lotuspod_8bit;
},
function(){
const pincushion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", R: "#f43c49", V: "#154336", P: "#ff8980",
    W: "#fffefd", E: "#bf1c39", c: "#258ee8", d: "#64ceff",
    C: "#daeaff", G: "#ffbf2f", Y: "#fff28a", L: "#adec55"
  };
  const cushion = [
    "......UU.UU......",
    ".....UUUUUUU.....",
    "...RRUVVUVVURR...",
    ".RPPRRUVRRRURRR..",
    "RRWWERRRRRRREERR.",
    "RRPEERRRRRRRERRRR",
    "RRRERRRRRRRREERRR",
    "ERRERRRRRRRREERRE",
    ".EEERRRRRRRREERE.",
    "...EEEEEEEEEEE...",
    "......EEEEE......"
  ];
  const blue = [
    ".cc.",
    "cWdc",
    ".cc.",
    ".C..",
    ".C..",
    ".C..",
    ".C.."
  ];
  const yellow = [
    ".GG...",
    "GYWG..",
    ".GG...",
    "..W...",
    "...C..",
    "...W..",
    "....C.",
    "....W.",
    ".....C"
  ];
  const green = [
    "....U.",
    "...ULU",
    "...UUU",
    "...W..",
    "..C...",
    "..W...",
    ".C....",
    "W....."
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
    const t = frame % 60;
    const thrust = pulse(t, 9, 18, 38, 55);
    const hit = pulse(t, 16, 19, 20, 26);
    const y = Math.round(hit);
    paint(blue, 6, 1 + y);
    stretch(cushion, 8, 10, 1 + .025 * hit, 1 - .1 * hit, 8, 16);
    paint(yellow, 0, 2 + y);
    const shake = Math.sin((t - 17) * Math.PI / 2) * pulse(t, 16, 18, 19, 31);
    const x = Math.round(1.4 * (1 - thrust));
    const h = y - Math.round(3 * (1 - thrust));
    turn(green, 0, 7, .14 * shake, 10 + x, 10 + h);
    return canvas;
  };
})();
return pincushion_8bit;
},
function(){
const walljump_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", A: "#acbfe0", S: "#8893b6", B: "#59587b",
    Y: "#fff28a", G: "#ffbf2f", E: "#bf1c39", R: "#f43c49",
    T: "#ea9647", W: "#fffefd", J: "#aa5128", D: "#453049"
  };
  const wall = [
    "CAAS",
    "CSSB",
    "CSSB",
    "BBBB",
    "CAAS",
    "CSSB",
    "CSSB",
    "BBBB",
    "CAAS",
    "CSSB",
    "CSSB",
    "BBBB",
    "CAAS",
    "CSSB",
    "CASS",
    "SSSB",
    "BBBB"
  ];
  const arrow = [
    "YGGGGG.....",
    "YYGGG......",
    "GYYGG......",
    "GYYGGG.....",
    "GY..GGG....",
    "G....GGG...",
    "......GGG..",
    ".......GGG.",
    "........YGG",
    "......YYGG.",
    "....YYGG...",
    "..YYGG.....",
    ".YGG.......",
    "GG........."
  ];
  const boot = [
    "GGGGG...",
    "ERRRE...",
    "ERRRE...",
    "ERREE...",
    "ETTTTRR.",
    "RRRRRWWR",
    "JJJJJJJJ",
    "DDDDDDD."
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
    const t = frame % 56;
    const run = pulse(t, 3, 15, 16, 37);
    const leap = pulse(t, 16, 30, 34, 50);
    paint(arrow, 1, 1);
    paint(wall, 13, 0);
    const x = 4 + Math.round(5 * run);
    const y = 13 - Math.round(2 * run + 7.5 * leap);
    turn(boot, 3, 4, -.25 * run + .44 * leap, x, y);
    if (t > 14 && t < 23) {
      spark(12, 11, "Y");
      if (Math.abs(t - 18) < 3) spark(11, 13);
    }
    return canvas;
  };
})();
return walljump_8bit;
},
function(){
const bugreport_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", F: "#fff2ce", S: "#8893b6", O: "#ca7026",
    W: "#fffefd", C: "#daeaff", H: "#733828", D: "#453049",
    R: "#f43c49", M: "#7e1933", K: "#251728", E: "#bf1c39",
    G: "#ffbf2f", Y: "#fff28a"
  };
  const board = [
    ".....AAA.....",
    "....AAFSA....",
    ".OOAAAAAAAOO.",
    "OWWWAAAAAWWWO",
    "OWWWWWWWWWWWO",
    "OWWAAAAAAWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OWWWWWWWWWWWO",
    "OCCCCCCCCCCCO",
    ".HHHHHHHHHHH."
  ];
  const bug = [
    "..DDD..",
    ".RRMRR.",
    "RWRMRRR",
    "RRRMKRR",
    "RKRMRRR",
    ".RRMRR.",
    "..EEE.."
  ];
  const warning = [
    "....G....",
    "...GYG...",
    "...YDY...",
    "..GYDYG..",
    "..YYDYY..",
    ".GYYYYYG.",
    ".YYYDYYY.",
    "GGGGGGGGG"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(board, 0, 0);
    const step = Math.round(.7 * Math.sin(t * Math.PI / 4));
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const y = 9 + j * 2;
        line(6 + 2 * s, y, 6 + 4 * s, y + (j === 1 ? -step : step) * s, "K");
      }
      line(6 + s, 8, 6 + 2 * s + step, 7, "K");
    }
    paint(bug, 3, 8);
    const phase = (t + 24) % 48;
    const size = pulse(phase, 12, 17, 38, 44);
    const pop = pulse(phase, 15, 17, 18, 22);
    const scale = size + .15 * pop;
    if (scale > 0) stretch(warning, 4, 4, scale, scale, 12, 5);
    return canvas;
  };
})();
return bugreport_8bit;
}
]);
