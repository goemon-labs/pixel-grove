window.pixelBatch("1431-8bit",[
function(){
const lipstick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7182", I: "#ffb7a8", R: "#f52e45", E: "#c61736",
    Y: "#ffeb67", G: "#ffbd19", W: "#fffeff", O: "#db7510",
    B: "#515778", D: "#35314b", K: "#2b1626", A: "#abc2df"
  };
  const wax = [
    "....PP",
    "..PIPP",
    "PIPPRE",
    "PPPRRE",
    "RPRRRE",
    "RPRRRE",
    "RRRRRE",
    "RRRRRE"
  ];
  const casework = [
    ".YYYYYYYG.",
    ".GWGGGGGO.",
    ".GWGGGGGO.",
    ".GYGGGGGO.",
    "GGGGGGGGGO",
    "OBBOOOOOOO",
    "DBBDDDDDDK",
    "KKKKKKKKKK",
    "DBBDDDDDDK",
    "DBBDDDDDDK",
    ".DDDDDDDD."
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
    const up = pulse(t, 6, 21, 29, 46);
    paint(wax, 5, 2 - Math.round(2 * up));
    paint(casework, 3, 6);
    for (let x = 3 + Math.round(7 * up) % 3; x <= 11; x += 3) {
      dot(x, 14, "K", 1, 2);
      dot(x + 1, 14, x < 7 ? "A" : "B", 1, 2);
    }
    return canvas;
  };
})();
return lipstick_8bit;
},
function(){
const nailpolish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d8e3ff", A: "#afbde0", u: "#ffbcdb", B: "#5a5886",
    D: "#35314b", S: "#8189b7", p: "#ff66a2", m: "#9e0f57",
    r: "#d9156b", W: "#fffffa"
  };
  const bottle = [
    "....CAAAAC..",
    "..CCCCCCCCC.",
    ".CuuuuuuuuuC",
    ".CuuuuuuuuuC",
    ".CuuuuuuuuuC",
    ".CuuuuuuuuuC",
    ".CuuuuuuuuuC",
    ".CuuuuuuuuuC",
    ".CCCuuuuuCCC",
    "..AAAAAAAAA."
  ];
  const brush = [
    ".BBBBB.",
    "DSBDDDD",
    "DSBDDDD",
    "DSBDDDD",
    "DSBDDDD",
    "DSBDDDD",
    "DDDDDDD",
    "..AAB..",
    "..AAB..",
    "..AAB..",
    "..AAB.."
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
    const open = pulse(t, 8, 19, 24, 34);
    paint(bottle, 2, 7);
    paint(brush, 5, 2 - Math.round(open * 2));
    const slosh = pulse(t, 24, 33, 36, 47);
    for (let x = 4; x <= 12; x++) {
      const y = 10 + Math.round(slosh * .79 * Math.sin((x - 4) * .94 + t * .55));
      dot(x, y, "p");
      dot(x, y + 1, x === 12 ? "m" : "r", 1, 14 - y);
    }
    dot(5, 9, "W", 1, 4);
    dot(11, 13, "p");
    return canvas;
  };
})();
return nailpolish_8bit;
},
function(){
const perfume_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19", O: "#db7510", C: "#d8e3ff",
    W: "#fffeff", i: "#c29aff", u: "#ded0ff", h: "#9b60ea",
    g: "#6b389e", H: "#78311a", A: "#afbde0"
  };
  const bottle = [
    ".....YYYY.....",
    "....GYGGGO....",
    "....OOOOOO....",
    "..CCCWCCCCCC..",
    ".CWWiiiiiiuuC.",
    "CWWiiiWuiiiiuC",
    "CWihiuuuuiihiC",
    "ihhhiuuuuuuhhi",
    "ihhhiiuuuiihhi",
    "CghhhiiuiihhgC",
    ".CghhhiiihhgC.",
    "..CggghhhggC..",
    "....CCCCCC...."
  ];
  const button = [
    "YYYY.",
    "GWGGH",
    "GWGGO",
    ".AAC."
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
    const press = pulse(t, 5, 9, 14, 21);
    paint(button, 5, 1 + Math.round(press));
    paint(bottle, 0, 4);
    if (t >= 9 && t <= 21) {
      const clouds = [
        [[0,3]],
        [[1,3],[2,2],[2,4]],
        [[1,3],[3,2],[3,4],[4,3]],
        [[2,3],[3,1],[4,3],[3,5],[5,2]],
        [[3,3],[4,1],[5,4],[4,5],[6,2]],
        [[4,2],[5,0],[6,3],[4,5],[6,6]],
        [[6,1],[5,4],[6,6]]
      ];
      const age = t - 9;
      for (const [x, y] of clouds[Math.floor((age + 1) / 2)]) {
        dot(10 + x, y, age < 5 || x < 4 ? "h" : "i");
      }
    }
    return canvas;
  };
})();
return perfume_8bit;
},
function(){
const hairbrush_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", J: "#9c4926", H: "#703422", I: "#ffc779",
    D: "#56425c", K: "#281725"
  };
  const brush = [
    "..........TTTT...",
    "........TTJJJJTT.",
    ".......TJJJJJJJTT",
    "......TJJJJJJJJJT",
    ".....TJJJJJJJJJHT",
    ".....TJJJJJJJJHHT",
    ".....TJJJJJJHHHT.",
    ".....TTJJJHHHTT..",
    ".....TITTTTTT....",
    "....TITJ.........",
    "...TITJ..........",
    "..TITJ...........",
    ".TITJ............",
    "TITJ.............",
    ".TJ.............."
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
    paint(brush, 0, 2);
    const roots = [
      [10, 3], [12, 3], [14, 4],
      [8, 5], [10, 6], [12, 6], [14, 7],
      [7, 8], [9, 9], [11, 9]
    ];
    for (const [x, y] of roots) {
      const sweep = pulse(t - Math.round((15 - x + y) * .56), 3, 13, 16, 25);
      const u = x - 2 + Math.round(sweep);
      dot(x - 1, y - 1, "D");
      dot(u, y - 2, "K");
    }
    return canvas;
  };
})();
return hairbrush_8bit;
},
function(){
const handbag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#77232a", J: "#ae3726", O: "#d85632", T: "#e9884d",
    G: "#ffbf2f", Y: "#fff28a", W: "#fffefd"
  };
  const body = [
    "......HHHJJJ.....",
    ".....HHJJ..JJ....",
    "....HHJJ....JJ...",
    "...HH.J.....JJ...",
    "...HH.J.....JJ...",
    "..JJJJJJJJJJJJJ..",
    "..JHJJJJJJJJJJJ..",
    ".HJHJJJJJJJJJJJH.",
    ".HJJHJJJJJJJJJJH.",
    ".HHJHJJJJJJJJJJH.",
    ".HHJHHHHHHHHHHHH.",
    ".HHJHOOOOOOOOOOH.",
    "HHHJJOOOOOOOOOOJH",
    "HHJJJOOOOOOOOOOJH",
    "HHJJJOOOOOOOOOOJH",
    ".JJJJJJJJJJJJJJJ.",
    "..HHHHHHHHHHHHH.."
  ];
  const flap = [
    ".TTTTTTTTTT.",
    "TOOOOOOOOOOJ",
    "OOOOOOOOOOOJ",
    "OOOOOOOOOOOJ",
    ".JOOOOOOOOJ.",
    "..JJJGGJJJ..",
    "....HHHH...."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(body, 0, 0);
    const dy = -Math.round(1.3 * pulse(t, 17, 25, 32, 41));
    stretch(flap, 5, 0, 1, 1 + dy / 7, 9, 5);
    dot(8, 9 + dy, "G", 4, 3);
    dot(9, 9 + dy, "H", 2, 3);
    if (t < 10 || t > 48) dot(8, 10, "Y", 4);
    else if (t < 14 || t > 44) line(9, 9, 11, 11, "Y");
    else dot(9, 9 + dy, "Y", 1, 3);
    if (t === 50 || t === 51) spark(11, 10);
    return canvas;
  };
})();
return handbag_8bit;
},
function(){
const sweater_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#f2ac24", Y: "#ffdd5b", T: "#df841d", O: "#cd6617",
    H: "#78311a"
  };
  const sleeves = [
    "...GGGGGGGGGGG...",
    "..GGGGGGGGGGGGG..",
    ".YGGGGGGGGGGGGGT.",
    ".YGGGGGGGGGGGGGT.",
    ".GGGG.......GGGT.",
    "YGGG.........GGGT",
    "YGG...........GGT",
    "GGT...........GGT",
    "GGT...........GGT",
    "GGG...........GGG",
    "OTO...........OTO",
    "OTO...........OTO"
  ];
  const knit = [
    "..OHHHO..",
    ".GYOHOYG.",
    "YGGYOYGGG",
    "YGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "GGGGGGGGT",
    "TTTTTTTTT",
    "OGOGOGOGO",
    "OGOGOGOGO"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const sway = Math.sin(t * Math.PI / 32);
    const tuck = (1 - Math.cos(t * Math.PI / 32)) * .5;
    sleeves.forEach((row, j) => {
      const pull = Math.round(tuck * Math.max(0, j - 6) * .18);
      for (let i = 0; i < row.length; i++) {
        dot(i + (i < 8 ? pull : -pull), j + 2, row[i]);
      }
    });
    bend(knit, 4, 1, j => Math.max(0, j - 7) * sway * .12);
    return canvas;
  };
})();
return sweater_8bit;
},
function(){
const rainboot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#515778", D: "#35314b", G: "#ffbd19", Y: "#ffeb67",
    T: "#ef9516", W: "#fffeff"
  };
  const boot = [
    ".BBBBBBBB......",
    ".DDDDDDDD......",
    ".GYYGGGGT......",
    ".GYWGGGGT......",
    ".GYWGGGGT......",
    ".GYYGGGGT......",
    ".GYGGGGGT......",
    ".GYGGGGGT......",
    ".GGTTTTGG......",
    ".GYGGGGGGGGG...",
    ".GYGGGGGGYYGGG.",
    ".GGGGGGGGGGGGGG",
    ".TGGGGGGGGGGGGT",
    ".BBBBBBBBBBBBBB",
    ".DDDDD..DDDDDDD",
    ".DD.DD..DD.DD.D"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = pulse(t, 4, 15, 19, 30) + .48 * pulse(t, 30, 34, 35, 40);
    boot.forEach((row, j) => {
      const fold = Math.round(Math.max(0, 1 - Math.abs(8 - j) / 2) * lift);
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round(Math.max(0, 11 - i + fold) * .105 * lift);
        dot(i + 1 - fold, j + 1 - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return rainboot_8bit;
},
function(){
const hibiscus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fb2d3f", P: "#ff6767", E: "#ca1033", Y: "#fff28a",
    G: "#ffbf2f", M: "#861133"
  };
  const top = [
    "..RR.RR.",
    ".RPRRRRR",
    "RPPRRRRR",
    ".RRRRRRE",
    ".RRRRRRE",
    "..RRRRE.",
    "..ERRRE.",
    "...EEE.."
  ];
  const right = [
    "..RRR...",
    ".RRRPRR.",
    "RRRRRPRR",
    "RRRRRRRR",
    "ERRRRRR.",
    "EERRREE.",
    ".EEEE..."
  ];
  const lower = [
    "EEERR...",
    "ERRRRRR.",
    "ERRPRRRR",
    ".RRRRRRR",
    ".RRRRRR.",
    "..RRR.R.",
    "...RR..."
  ];
  const base = [
    "....EERR.",
    "..RRRRRR.",
    ".RRRRRRRE",
    "RRRPRRRE.",
    "RRRRRRR..",
    ".RRRRRR..",
    "..RR.R..."
  ];
  const left = [
    ".RRR....",
    "RRPRRR..",
    "RRPPRRR.",
    "RRRRRRRR",
    ".RRRRREE",
    "RRRRREE.",
    ".RREE..."
  ];
  const stamen = [
    "......RR",
    ".....YPR",
    "....YG..",
    "...Y.Y..",
    "..GYG...",
    "..G.....",
    ".G......",
    "G......."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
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
    const t = frame % 64;
    const wave = t * Math.PI / 32;
    const petals = [
      [top, 2, 0, 0, 1], [right, 9, 2, -1, 1], [lower, 8, 8, -1, -1],
      [base, 1, 10, 1, -1], [left, 0, 4, 1, 0]
    ];
    disc(8, 8, 4, "R");
    petals.forEach(([petal, x, y, dx, dy], i) => {
      const tuck = Math.round(.38 - Math.sin(wave + i * .81) * .38);
      paint(petal, x + dx * tuck, y + dy * tuck);
    });
    disc(8, 8, 2, "E");
    disc(8, 8, 1, "M");
    bend(stamen, 8, 1, j => (7 - j) * Math.sin(wave + .45) * .119);
    return canvas;
  };
})();
return hibiscus_8bit;
},
function(){
const daisy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#39ad32", N: "#18733a", L: "#91df38", W: "#fffffa",
    C: "#d8e3ff", Y: "#ffec74", G: "#ffbf2f", O: "#ca7026"
  };
  const stem = [
    "U",
    "U",
    "U",
    "U",
    "N",
    "U",
    "U",
    "N",
    "N",
    "N",
    "U"
  ];
  const leaf = [
    "....LL",
    "..LLUN",
    ".LUUN.",
    "UNN..."
  ];
  const petals = [
    ".....WWW.....",
    "..WW.WWW.WW..",
    ".WWW.WWW.WWW.",
    ".WWWWCWCWWWW.",
    "...WWCCCWW...",
    "WWWCCWWWCCWWW",
    "WWWWWWWWWWWWW",
    "WWWCCWWWCCWWW",
    "...WWCCCWW...",
    ".WWWWCWCWWWW.",
    ".WWW.WWW.WWW.",
    "..WW.WWW.WW..",
    ".....WWW....."
  ];
  const core = [
    ".YYG.",
    "YYGGG",
    "YGGGG",
    "GGGGO",
    ".OOO."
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
    const t = frame % 60;
    const breeze = Math.sin(t * Math.PI / 30);
    const swing = Math.round(breeze);
    bend(stem, 8, 6, j => (10 - j) * breeze * .105);
    bend(leaf, 8, 12 + swing, j => (3 - j) * Math.sin(t * Math.PI / 30 - .73) * .29 + breeze * .37);
    paint(petals, 2 + swing, 0);
    paint(core, 6 + swing, 4);
    return canvas;
  };
})();
return daisy_8bit;
},
function(){
const lily_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#39ad32", N: "#18733a", L: "#91df38", C: "#d8e3ff",
    W: "#fffffa", Y: "#f1fb80", O: "#ef7214"
  };
  const stem = [
    "U.......",
    "NUU....N",
    ".NUL..N.",
    "..NULN..",
    "...NU...",
    "...NU...",
    "..NU....",
    "..NU....",
    "..NU....",
    "..NU...."
  ];
  const back = [
    ".CCCC.........",
    "..WWWWC......C",
    "...WWWWCC..CWW",
    "...CWWWWCCWWC.",
    "....CWWLCCWC..",
    "....CWLWLLC...",
    "....CLYLLC....",
    "....LLYLC.....",
    "....LLYC......"
  ];
  const left = [
    "..CWWWC..",
    ".CWWWYWC.",
    "CC...CWWC",
    "......CWC",
    ".......YC",
    "........C"
  ];
  const right = [
    "....CCWWW.",
    "..CWWWWWWC",
    ".LWWCCC..C",
    "LLCC......"
  ];
  const stamens = [
    "...OO.....",
    "....L.....",
    "OO.L..OO..",
    ".L.L..L.OO",
    ".LL..L.L..",
    ".LL.L.L...",
    "LL.L.L....",
    "LLL.......",
    "LL........"
  ];
  const front = [
    "..WWWWC...",
    ".LYWWWWWW.",
    "LCWWCCC.WW",
    "..CWWC...C",
    "..CWC.....",
    "..CC......"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const open = .5 - Math.cos(a) * .5;
    paint(stem, 0, 7);
    bend(back, 2, 0, j => open * (j - 8) * .096);
    stretch(left, 8, 5, 1 + open * .11, 1 - open * .04, 9, 9);
    stretch(right, 0, 3, .94 + open * .08, 1 - open * .06, 7, 8);
    bend(stamens, 5, 0, j => (8 - j) * Math.sin(a + .3) * .09);
    stretch(front, 0, 1, .96 + open * .065, 1 + open * .12, 5, 9);
    return canvas;
  };
})();
return lily_8bit;
}
]);
