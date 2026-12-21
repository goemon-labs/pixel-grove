window.pixelBatch("751-8bit",[
function(){
const netcaster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", d: "#64ceff", b: "#2a56ae", G: "#ffbf2f",
    H: "#733828", t: "#ffdab3", K: "#251728", P: "#ff8980",
    Y: "#fff28a", O: "#ca7026", D: "#453049", W: "#fffefd",
    C: "#daeaff", B: "#59587b", n: "#bcf4ff"
  };
  const fisher = [
    "....ccc...",
    "..ccddccc.",
    ".ccccccccb",
    "bGbbbbbbbb",
    "bHHHHttttt",
    ".HHtttKtKt",
    "..HtttKtKt",
    "..HtPPttt.",
    "..GGGttG..",
    ".GGGGGYGG.",
    ".GGGGGYGG.",
    "..OOGGGOO.",
    "..GGGGYGG.",
    "..OOOOOOO.",
    "..DD..DD..",
    "..GGG.GGG.",
    "..DDD.DDD."
  ];

  const spread = [
    ".....W.....",
    "...WW.WW...",
    "..WC.W.CW..",
    ".W.WCCCW.W.",
    "B.CW.W.WC.B",
    ".C.W.W.W.C.",
    "..BCCBCCB.."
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
    const t = frame % 64;
    const k = (t + 24) % 64;
    const throwNet = pulse(k, 7, 23, 36, 58);
    const wave = pulse(k, 6, 14, 15, 26);
    const x = 8 + Math.round(3 * throwNet);
    const y = 9 + Math.round(throwNet - 4 * wave);
    const width = 1 + 4 * throwNet;
    const hx = 5 + Math.round(4 * throwNet);
    const hy = 11 - Math.round(2.5 * wave + .65 * throwNet);
    paint(fisher, 0, 0);
    line(3, 10, hx, hy, "G", 2);
    line(3, 9, hx, hy, "Y");
    line(hx, hy, x, y, "W");
    dot(hx, hy, "t", 2, 2);
    if (throwNet >= .9) {
      paint(spread, x - 5, y);
    } else {
      const rim = (j, s) => {
        const v = (j - 2) / 2;
        return [x + Math.sign(v) * Math.round(Math.abs(v) * width * s), y + Math.round((5.2 - v * v * 2.3) * s)];
      };
      for (let j = 0; j <= 4; j++) {
        line(x, y, ...rim(j, 1), "W");
        if (j === 0) continue;
        for (const s of [.62, 1]) line(...rim(j - 1, s), ...rim(j, s), "C");
      }
      for (let j = 0; j <= 4; j++) dot(...rim(j, 1), "B");
    }
    if (k >= 24 && k < 37) {
      for (let j = 0; j < 7; j++) {
        const h = Math.round(Math.sin((k - 24) * Math.PI / 12) * (1 + j % 3));
        if (j % 2 && !h) continue;
        dot(9 + j, 16 - h, "d");
        if (h > 0) dot(9 + j, 15 - h, "n");
      }
    }
    return canvas;
  };
})();
return netcaster_8bit;
},
function(){
const cuckoohouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", I: "#ffdf9e", K: "#251728",
    T: "#ea9647", E: "#bf1c39", O: "#ca7026", J: "#aa5128",
    W: "#fffefd", G: "#ffbf2f", H: "#733828", d: "#64ceff",
    c: "#258ee8", b: "#2a56ae", n: "#bcf4ff"
  };
  const house = [
    ".....RRR.....",
    "....RPRRR....",
    "...RPRIRRR...",
    "..RRRIKIRRR..",
    ".RRRKKKKKRRR.",
    "RRRTKKKKKTRRR",
    "EETTOOOOOOTEE",
    "..JTTTTTTTTJ.",
    "..JOOKWOOOKW.",
    "..JOOKKOOOKK.",
    "..JTPPOTKTPP.",
    "..JJJJJJJJJJ."
  ];
  const feet = [
    "..G....G.",
    "..G....G.",
    "GGGG.GGGG",
    "G.G..G.G."
  ];
  const door = [
    ".OOO.",
    "OOHOO",
    "OGHGO"
  ];
  const bird = [
    "...dd...",
    "..ddKd..",
    "d.cdcdGG",
    "bccbcb..",
    "..bnnb.."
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
    const pop = pulse(t, 13, 20, 35, 45);
    const open = pulse(t, 5, 14, 45, 53);
    const j = Math.max(0, Math.min(1, (t - 15) / 15));
    const y = 2 - Math.round(2 * Math.sin(Math.PI * j));
    paint(feet, 3, 11 + y);
    paint(house, 0, y);
    if (open < 1) stretch(door, 0, 1, 1 - open, 1, 4, 4 + y);
    if (pop) {
      const x = Math.round(pop * 6);
      dot(6, 6 + y, "H", 2 + x);
      dot(6, 5 + y, "G", 2 + x);
      stretch(bird, 3, 4, .4 + .6 * pop, pop, 6 + x, 5 + y);
      dot(8, 10 + y, "K", 2);
      dot(8, 11 + y, "P");
    }
    return canvas;
  };
})();
return cuckoohouse_8bit;
},
function(){
const chinchilla_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", C: "#daeaff", S: "#8893b6", u: "#ffcedc",
    p: "#ff90b5", P: "#ff8980", K: "#251728", W: "#fffefd",
    I: "#ffdf9e", T: "#ea9647"
  };
  const tail = [
    ".AAA.....",
    "AACAA....",
    "AAACAA...",
    "SAAAAA...",
    "SSAAS....",
    ".SAA.....",
    ".SAA.....",
    "..SAA....",
    "..SAAAAA.",
    "...SSSSSS"
  ];
  const mouse = [
    "..AAA........",
    ".AuuuA..AAA..",
    "AupppuAAupuA.",
    "AupppuAACppA.",
    ".APPpAACCCAA.",
    "..AAAACCCKCA.",
    ".AACCCAAAKCCK",
    "AACAAAAPPCCC.",
    "AAAASSAAAWW..",
    "AAAAAASWWW...",
    "SAAAAAAWWC...",
    ".SAWWAAAAWW..",
    "..SSSS..SS..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 64;
    const roll = Math.max(0, Math.min(1, (t - 13) / 28));
    const tucked = pulse(t, 6, 16, 38, 50);
    const x = Math.round(Math.sin(roll * Math.PI));
    const y = -Math.round(tucked * (.3 + 1.15 * Math.sin(roll * Math.PI) ** 2));
    if (tucked < .96) stretch(tail, 7, 8, 1 - .7 * tucked, 1 - .55 * tucked, 7 + x, 12);
    turn(mouse, 6, 6, roll * Math.PI * 2, 8 + x, 9 + y);
    for (let j = 0; j < 14; j++) {
      const seed = (j * 7 + t) % 17;
      const dust = Math.round(Math.sin(seed * Math.PI / 17) * tucked * (1 + (j % 4) * 1.2));
      const u = Math.round(1 + j * 1.1);
      const v = 16 - ((j * 7) % 4 < 2 ? 0 : 1) - dust;
      if (dust || j % 3) dot(u, v, j % 2 ? "I" : "T");
    }
    return canvas;
  };
})();
return chinchilla_8bit;
},
function(){
const embertongs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", R: "#f43c49", E: "#bf1c39",
    o: "#ff6b22", Y: "#fff28a", G: "#ffbf2f", A: "#acbfe0",
    O: "#ca7026"
  };
  const upper = [
    ".........D",
    "........DD",
    ".......BD.",
    "......BD..",
    ".....BD...",
    ".....D....",
    "....DD....",
    "....D.....",
    "...RR.....",
    "..RR......",
    ".RRE......",
    "RRE.......",
    "EE........"
  ];
  const lower = [
    "...............D",
    ".............DDD",
    "..........DBBBD.",
    ".......DBBD.....",
    ".....DDD........",
    "...RRR..........",
    ".RRRE...........",
    ".RR............."
  ];
  const coal = [
    "..ooo.",
    ".oYYYD",
    "oGGYYo",
    "DooDoD",
    ".DDooD",
    "..DDD."
  ];
  const joint = [
    ".G.",
    "GAG",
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const close = pulse(t, 6, 19, 51, 59);
    const lift = pulse(t, 19, 30, 40, 51);
    const y = -Math.round(3 * lift);
    const gap = .21 * (1 - close);
    paint(coal, 9, 3 + y);
    turn(upper, 4, 7, -gap, 6, 10 + y);
    turn(lower, 6, 4, gap, 6, 10 + y);
    paint(joint, 5, 9 + y);
    if (lift > 0) {
      for (let j = 0; j < 4; j++) {
        const f = (t + j * 4) % 16;
        const x = 12 + Math.round(2 * Math.sin(j * 2 + f / 5));
        const h = 7 + y + Math.round(f * f / 33);
        dot(x, h, "o");
        dot(x, h - 1, "Y");
      }
    }
    return canvas;
  };
})();
return embertongs_8bit;
},
function(){
const samosa_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", I: "#ffdf9e", L: "#adec55", U: "#4db349",
    N: "#237942", E: "#bf1c39", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", T: "#ea9647", W: "#fffefd"
  };
  const sauce = [
    "..RRRR...",
    ".RILLUIR.",
    "RIULUUUIR",
    "RIUNNNUIR",
    ".RIIIIRR.",
    ".ERRRRRE.",
    "..EEEE..."
  ];
  const inside = [
    "...G...",
    "..GYY..",
    "..YFG..",
    ".GYYGG.",
    ".YYFGG.",
    ".YYYLL.",
    "OLLUGUO",
    "GLUYYYO",
    ".GGYGG."
  ];
  const left = [
    "......T.",
    ".....TGT",
    ".....TGO",
    "....TGG.",
    "...TYGO.",
    "..TGGGO.",
    "..TYGGO.",
    ".TYYGGO.",
    "TYYGGGO.",
    "TGGGGGO.",
    ".OOOOOO."
  ];
  const right = [
    "O......",
    "OG.....",
    "OGT....",
    "OGGT...",
    "OGGT...",
    "OGGGT..",
    "OYGGGT.",
    "OGGGGT.",
    "OGGGGGT",
    "OGGGGGO",
    "OOOOOO."
  ];
  const pea = [
    ".L.",
    "LWU",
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
    const t = frame % 64;
    const k = (t + 29) % 64;
    const split = pulse(k, 8, 17, 46, 60);
    const f = Math.max(0, Math.min(1, (k - 16) / 26));
    const x = Math.round(1.3 * split);
    paint(sauce, 0, 2);
    if (split > 0) paint(inside, 5, 4);
    turn(left, 6, 9, -.11 * split, 8 - Math.round(1.55 * split), 11);
    turn(right, 0, 9, .11 * split, 9 + x, 11);
    if (k >= 16 && k < 52) {
      const hop = Math.abs(Math.sin(f * Math.PI * 2)) * (1 - f) * 3;
      const size = Math.min(1, (52 - k) / 6);
      stretch(pea, 1, 1, size, size, 9 + Math.round(f * 5), 10 + Math.round(5 * Math.min(1, f * 2) - hop));
    }
    return canvas;
  };
})();
return samosa_8bit;
},
function(){
const lumberyard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", A: "#acbfe0", B: "#59587b", J: "#aa5128",
    O: "#ca7026", H: "#733828", j: "#482333", T: "#ea9647",
    I: "#ffdf9e", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a"
  };
  const shed = [
    ".............SSS",
    "..........SSSAAA",
    ".......SSSAAASSS",
    "....SSSAAASSSBBJ",
    ".SSSAAASSSBJJJOJ",
    "SAAASSSBJJJJJJOJ",
    "SSSBJJJOJJJJJJOJ",
    "BBJHHHHHHHHHHHHJ",
    "..JOjjjjjjjjjjOJ",
    "..JOjjjjjjjjjjOJ",
    "..JOjjjjjjjjjjOJ",
    "..JOjjjjjjjjjjOJ",
    "..JOjjjjjjjjjjOJ",
    "..JOjjjjjjjjjjOJ",
    "..JOjjjjjjjjjjOJ",
    "..JJJ........JJJ",
    "..HHH........HHH"
  ];
  const log = [
    ".TTTTTTT.",
    "TIOJOOOOO",
    "TOTJOOOOO",
    ".TJJJJJJ."
  ];
  const saw = [
    "....C....",
    ".A.ACAA..",
    ".CWWWCSA.",
    "ACCAAAA..",
    ".AAAGASSA",
    ".SAAASSA.",
    ".BASSSA..",
    "...SS..A.",
    "...B....."
  ];
  const rail = [
    "SAAAAAAAAAAAAAAS",
    "BBBBBBBBBBBBBBBB"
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
    for (let v = 0; v < 13; v++) {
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
    const cut = pulse(t, 4, 34, 40, 54);
    paint(shed, 0, 0);
    paint(log, Math.round(2.5 * cut), 10);
    if (cut > .28) {
      const length = 1 + Math.round(10 * (cut - .28));
      dot(9, 11, "I", length);
      dot(9, 12, "T", length);
    }
    turn(saw, 4, 4, t * Math.PI / 7, 9, 10);
    paint(rail, 1, 13);
    if (t > 9 && t < 39) {
      for (let i = 0; i < 4; i++) {
        const k = (t + i * 3) % 12;
        const x = 7 - Math.round(k * .32);
        const y = 10 - Math.round(Math.sin(k * Math.PI / 12) * (3 + i * .6));
        dot(x, y, "Y");
        dot(x + 1, y + i % 2, "T");
      }
    }
    return canvas;
  };
})();
return lumberyard_8bit;
},
function(){
const balloonflower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", L: "#adec55", h: "#9c6cfa",
    i: "#cbb7ff", g: "#7241b1", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", F: "#fff2ce"
  };
  const bough = [
    "...........U...",
    "..........UN...",
    "....N.....U....",
    "....U....UN....",
    ".....U...U....L",
    ".....NU.UN..LUU",
    "......UUU.LUUN.",
    ".UUN...NULUNN..",
    "..LUUNUNNNN....",
    "...NUUUUNN.....",
    ".....NNN.......",
    "......N........",
    ".....U........."
  ];
  const violet = [
    "....h....",
    "...hih...",
    "...hih...",
    "hhiiiiiih",
    ".ghhWhhg.",
    "..hgGYh..",
    "..hgggh..",
    ".hh...hh.",
    ".g.....g."
  ];
  const bud = [
    "..bcb..",
    ".bdcdb.",
    "bddbccb",
    "cdbcbbc",
    "bccbccb",
    ".bbbcb.",
    "..bbb.."
  ];
  const top = [
    "..b.",
    ".cdc",
    ".bnc",
    "..c."
  ];
  const right = [
    "..ccb",
    ".dcc.",
    "cc..."
  ];
  const lowerRight = [
    "cc...",
    ".cdc.",
    "..ccb",
    "...b."
  ];
  const lowerLeft = [
    "...c",
    "..dc",
    ".bcc",
    "bcb."
  ];
  const left = [
    "bccc.",
    ".ccdc",
    "...cc"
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
    const t = frame % 68;
    const f = pulse(t, 7, 29, 44, 63);
    paint(bough, 0, 4);
    dot(11, 5, "U", 1, 2);
    paint(violet, 0, 2);
    if (f < .9) stretch(bud, 3, 3, 1 - .54 * f, 1 - .5 * f, 12, 4);
    const petals = [[top, 2, 4], [right, 0, 2], [lowerRight, 0, 0], [lowerLeft, 3, 0], [left, 4, 2]];
    if (f > 0) {
      petals.forEach(([rows, x, y], j) => {
        const size = Math.min(1, .18 + Math.max(0, 1.2 * f - j * .09));
        stretch(rows, x, y, size, size, 12, 4);
      });
    }
    if (f > .42) {
      dot(12, 4, "G", 2, 2);
      dot(11, 3, "F");
    }
    return canvas;
  };
})();
return balloonflower_8bit;
},
function(){
const bunsen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", C: "#daeaff", W: "#fffefd", A: "#acbfe0",
    K: "#251728", G: "#ffbf2f", O: "#ca7026", R: "#f43c49",
    B: "#59587b", M: "#7e1933", F: "#fff2ce", o: "#ff6b22",
    Y: "#fff28a", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    X: "#3bd7bf"
  };
  const burner = [
    "....SSS..........",
    "....CCC..........",
    "....WAS..........",
    "....WAS..........",
    "....WAS..........",
    "....WKS..........",
    "....WAS..........",
    "...SCAAGG........",
    "...ACAOGGGGRRR...",
    ".BBAAAAAABBBRRRR.",
    "KBBBCCCBBBB...RRR",
    ".KKKKKKKKK.....MR"
  ];
  const tap = [
    ".R.",
    "RFR",
    ".M."
  ];
  const warm = [
    "..o.",
    ".oo.",
    "oYYo",
    ".oo."
  ];
  const hot = [
    "..b..",
    "..c..",
    ".bdc.",
    ".bdc.",
    "cdddc",
    "cdWdc",
    "cWWWc",
    ".bXb."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const flow = pulse(t, 10, 21, 46, 56);
    const drift = Math.sin(t * Math.PI / 4);
    paint(burner, 0, 5);
    turn(tap, 1, 1, flow * Math.PI * .8, 8, 13);
    if (flow < .43) {
      warm.forEach((row, j) => paint([row], 4 + Math.round((3 - j) * .27 * drift), 2 + j));
    } else {
      const h = Math.round(5 * (1 - flow));
      for (let j = 0; j < 8 - h; j++) {
        const row = hot[Math.round(j * 7 / (7 - h))];
        const dx = Math.round((7 - j - h) * .115 * Math.sin(j * .9 + t * Math.PI / 4));
        paint([row], 3 + dx, j + h);
      }
    }
    return canvas;
  };
})();
return bunsen_8bit;
},
function(){
const cursebreak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", f: "#49266a", W: "#fffefd", Y: "#fff28a",
    G: "#ffbf2f"
  };
  const skull = [
    "...KKKKK...",
    ".KKKDDKKKK.",
    "KKDDDDDDDKK",
    "KDDDDDDDDDK",
    "KKiiKKKiiKK",
    "KKiiKKKiiKK",
    ".KKKKgKKKK.",
    "...KKKKK...",
    "...K.K.K..."
  ];
  const left = [
    "...i",
    "..ih",
    ".ihg",
    "hhgg",
    ".gg.",
    "..g."
  ];
  const right = [
    "h...",
    "ih..",
    "ihh.",
    ".hhi",
    ".hg.",
    ".g.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const breakApart = pulse(t, 8, 23, 53, 69);
    const fade = pulse(t, 29, 40, 53, 64);
    const y = Math.round(2 * breakApart);
    for (let j = 0; j < 3; j++) {
      for (let q = 0; q < 16; q++) {
        const a = t * Math.PI / 36 + j * Math.PI * 2 / 3 + q * .12;
        const r = 8 - .17 * q;
        const x = 8 + Math.round(r * Math.cos(a));
        const v = 8 + Math.round(r * Math.sin(a));
        dot(x, v, q < 6 ? "h" : "g");
        if (q > 3) dot(x - Math.sign(x - 8), v - Math.sign(v - 8), "f");
      }
    }
    if (fade < 1) stretch(skull, 5, 5, 1 - fade, 1 - fade, 8, 7);
    turn(left, 2, 3, -.65 * breakApart, 7 - 2 * y, 12 - y);
    turn(right, 1, 3, .65 * breakApart, 9 + 2 * y, 12 - y);
    if (t >= 15 && t < 44) {
      for (let i = 0; i <= Math.min(75, (t - 15) * 3); i++) {
        const a = i * Math.PI / 37.5;
        const x = 8 + Math.round(6 * Math.sin(a));
        const v = 8 - Math.round(6 * Math.cos(a));
        dot(x, v, "W");
        if (i === (t - 15) * 3) spark(x, v);
      }
    }
    if (fade) {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + .063 * t;
        const r = (3 + 2.5 * (i % 2)) * fade;
        const x = 8 + Math.round(Math.cos(a) * r), v = 8 + Math.round(Math.sin(a) * r);
        dot(x, v, "Y");
        if (i % 2) dot(x, v + 1, "G");
      }
    }
    return canvas;
  };
})();
return cursebreak_8bit;
},
function(){
const offlineread_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", F: "#fff2ce", c: "#258ee8", J: "#aa5128",
    d: "#64ceff", H: "#733828", O: "#ca7026", R: "#f43c49",
    L: "#adec55", U: "#4db349", W: "#fffefd", N: "#237942"
  };
  const right = [
    "..IIIIII.",
    ".IFFccFFJ",
    "IFFdccFFJ",
    "IFFdccFFJ",
    "IFFcccFFJ",
    "IFFcFcFFJ",
    "IFFFFFFFJ",
    "IFFFFFFFJ",
    "IFFFFFFFJ",
    "IFFFFFFFJ",
    "IFFFFFFIJ",
    "HIIIIIIJ.",
    "HHHHHHHH."
  ];
  const left = [
    ".IIIII..",
    "JFFFFFI.",
    "JFFFFFFI",
    "JFFFFFFI",
    "JFFFFFFI",
    "JFFFFFFI",
    "JFFFFFFI",
    "JFFFFFFI",
    "JFFFFFFI",
    "JFFFFFFI",
    "JIFFFFFI",
    ".JIIIIII",
    ".HHHHHHH"
  ];
  const cover = [
    ".OOOOOO.",
    "JOIIccIO",
    "JOIFccIO",
    "JOIFccIO",
    "JOIFccIO",
    "JOIFcFIO",
    "JOIFFFIO",
    "JOIFFFIO",
    "JOIFFFIO",
    "JOIFFFIO",
    "JOIIIIIO",
    "JOOOOOOJ",
    ".HHHHHHH"
  ];
  const signal = [
    "R.cccc..",
    ".RR...cc",
    "c.RR...c",
    "..cRRc..",
    ".c..RRc.",
    "...c.RR.",
    "......RR"
  ];
  const done = [
    "..LLL..",
    ".LUUUU.",
    "LUUUUWU",
    "UWUUWWU",
    "UWWWUUN",
    ".UWUUN.",
    "..NNN.."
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
    const t = frame % 68;
    const shut = pulse(t, 6, 23, 46, 62);
    const dx = -Math.round(4 * shut);
    paint(right, 8 + dx, 4);
    if (shut < .5) stretch(left, 8, 0, 1 - 2 * shut, 1, 8 + dx, 4);
    else if (shut > .5) stretch(cover, 0, 0, 2 * shut - 1, 1, 8 + dx, 4);
    paint(signal, 9, 0);
    const k = pulse(t, 23, 30, 43, 50) + .14 * pulse(t, 27, 30, 31, 35);
    if (k > 0) stretch(done, 3, 3, k, k, 12, 12);
    return canvas;
  };
})();
return offlineread_8bit;
}
]);
