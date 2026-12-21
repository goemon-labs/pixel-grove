window.pixelBatch("921-8bit",[
function(){
const sun_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbb0d", Y: "#ffdf28", O: "#f36b1a", W: "#fffefd"
  };
  const sun = [
    "...GGGGG...",
    "..GYYYYYG..",
    ".GYYYYYYYG.",
    "GYYYYYYYYYG",
    "GYYYYYYYYYG",
    "GYYYYYYYYYG",
    "GYYYYYYYYYG",
    "GYYYYYYYYYG",
    ".GYYYYYYYG.",
    "..GYYYYYG..",
    "...GGGGG..."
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
    const beat = Math.cos(t * Math.PI / 18);
    const a = Math.round(.56 - .56 * beat);
    const b = Math.round(.48 + .48 * beat);
    for (const sign of [-1, 1]) {
      dot(8, 8 + sign * (8 - a), "O");
      dot(7, 8 + sign * (7 - a), "O", 3);
      dot(7, 8 + sign * (6 - a), "O", 3);
      dot(8 + sign * (8 - a), 8, "O");
      dot(8 + sign * (7 - a), 7, "O", 1, 3);
      dot(8 + sign * (6 - a), 7, "O", 1, 3);
      for (const side of [-1, 1]) {
        dot(8 + side * (6 - b), 8 + sign * (6 - b), "O");
        dot(8 + side * (6 - b), 8 + sign * (5 - b), "O");
        dot(8 + side * (5 - b), 8 + sign * (6 - b), "O");
        dot(8 + side * (5 - b), 8 + sign * (5 - b), "O");
        dot(8 + side * (4 - b), 8 + sign * (4 - b), "O");
      }
    }
    paint(sun, 3, 3);
    if (beat < -.3) paint([".WW", "WW", "W"], 5, 5);
    else if (beat < .4) paint([".WW", "W"], 5, 5);
    else paint([".W", "W"], 5, 5);
    return canvas;
  };
})();
return sun_8bit;
},
function(){
const moon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffec75", G: "#ffcc29", O: "#fb9120", W: "#fffefd"
  };
  const moon = [
    "......YYY.......",
    "....YYYG........",
    "...YYGG.........",
    "..YYGG..........",
    ".YYGG...........",
    ".YGGG...........",
    "YYGGG...........",
    "YGGOGG..........",
    "YGGOOG..........",
    "YYGGGGG........G",
    ".YGGGGGG......GG",
    ".YYGGOOGGG..GGG.",
    "..YYGGGGGGGGGGG.",
    "...YYGGGGGGGGG..",
    "....YYYGGGGG....",
    "......YYYY......"
  ];
  const tilted = [
    ".....YY.........",
    "...YYG..........",
    "..YYGG..........",
    ".YYGG...........",
    ".YGGG...........",
    "YYGGG...........",
    "YGGOG...........",
    "YGGOOG.........G",
    "YYGGGGG.......GG",
    ".YGGGGGG.....GGG",
    ".YYGGOOGGGGGGGG.",
    "..YYGGGGGGGGGG..",
    "...YYGGGGGGGG...",
    "....YYGGGGGG....",
    "......YYYY......"
  ];
  const low = [
    ".......YYY......",
    ".....YYGG.......",
    "....YYGG........",
    "...YYGG.........",
    "..YYGG..........",
    ".YYGGG..........",
    ".YGGGG..........",
    "YYGGOG..........",
    "YGGOOG..........",
    "YGGGGGG.........",
    "YYGGGGGG.......G",
    ".YYGGOOGGG....GG",
    "..YYGGGGGGGGGGG.",
    "...YYGGGGGGGGG..",
    "....YYYGGGGG....",
    "......YYYYY....."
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
    const phase = Math.sin(t * Math.PI / 32);
    const body = phase < -.57 ? tilted : phase > .57 ? low : moon;
    const y = body === tilted ? 1 : 0;
    paint(body, 0, y);
    if (t && t < 35) {
      const a = (1.36 - t / 30) * Math.PI + phase * .11;
      const x = 8 + Math.round(6.5 * Math.cos(a));
      const v = 8 + Math.round(6 * Math.sin(a));
      const r = Math.round(.79 * pulse(t, 0, 9, 20, 35));
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const c = body[v + j - y]?.[x + i];
          if (c && c !== "." && Math.abs(i) + Math.abs(j) <= r) dot(x + i, v + j, "W");
        }
      }
    }
    return canvas;
  };
})();
return moon_8bit;
},
function(){
const cloud_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#c7e0f9", A: "#90b9eb", W: "#fffffc"
  };
  const bank = [
    "..CCCCCCCCCCCCC..",
    ".CCCCCCCCCCCCCCC.",
    "CCCCCCCCCCCCCCCCC",
    "ACCCCCCCCCCCCCCCA",
    ".AAAAACCCCCCAAAA.",
    "...AAAAAAAAAAA..."
  ];
  const left = [
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "WWWWWWW",
    "CWWWWWW"
  ];
  const middle = [
    "..WWWWW..",
    ".WWWWWWW.",
    ".WWWWWWW.",
    "WWWWWWWWW",
    "WWWWWWWWW",
    "WWWWWWWWW"
  ];
  const right = [
    "..WWW.",
    ".WWWWW",
    "WWWWWW",
    "WWWWWC"
  ];
  const light = [
    "..WWWWWWWWWWW..",
    "WWWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWW.",
    "...CCWWWWWWCC.."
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
    const phase = t * Math.PI / 32;
    const rise = delay => Math.round(.72 * Math.sin(phase - delay));
    paint(bank, 0, 8);
    paint(left, 0, 6 + rise(0));
    paint(middle, 4, 4 + rise(1.5));
    paint(right, 11, 7 + rise(3));
    paint(light, 1, 8 + Math.round(.54 * Math.sin(phase - .6)));
    return canvas;
  };
})();
return cloud_8bit;
},
function(){
const raindrop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#46caff", n: "#8eeaff", c: "#1a99f2", b: "#1663cb",
    W: "#fffefd"
  };
  const drop = [
    "......d......",
    "......d......",
    ".....ddd.....",
    "....ndddd....",
    "....ndddd....",
    "...nnddddd...",
    "..nnddddddd..",
    "..ndddddddc..",
    ".ndddddddddc.",
    ".ndddddddddc.",
    "ndddddddddddc",
    "ndddddddddddc",
    "cddddddddddcb",
    ".cddddddddcb.",
    ".cdddddddccb.",
    "..bcccccbbb..",
    "....bbbbb...."
  ];
  const reflection = [
    "...WW....",
    "..WW.....",
    ".WW......",
    ".W.......",
    ".........",
    "W........",
    ".........",
    ".........",
    "........W"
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
    const t = frame % 44;
    const press = pulse(t, 5, 10, 11, 16) - .46 * pulse(t, 12, 17, 18, 24) + .2 * pulse(t, 21, 25, 26, 30);
    const lag = pulse(t, 7, 12, 13, 18) - .5 * pulse(t, 14, 19, 20, 26);
    stretch(drop, 6, 16, 1 + press * .09, 1 - press * .085, 8, 16);
    stretch(reflection, 4, 12, 1 + lag * .07, 1 - lag * .1, 8 + Math.round(.65 * Math.sin(t * Math.PI / 22)), 16);
    return canvas;
  };
})();
return raindrop_8bit;
},
function(){
const lightning_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdf16", O: "#ef6813", F: "#fff587", G: "#ffa000",
    W: "#fffefd"
  };
  const flash = [
    "YYYYYYYO.......",
    ".FFFYYYYO......",
    ".YFFFYYYO......",
    "..YFFFYYYO.....",
    "...YFFYYYYO....",
    "....YYGGGGGO...",
    "....YYYO.......",
    ".....YYYO......",
    "......YYYO.....",
    "....OOGYYO.....",
    ".....GYYYYO....",
    ".......GYYYO...",
    "........GYYO...",
    "..........GYO..",
    "...........GYO.",
    "............GO.",
    ".............GO"
  ];
  const core = [
    ".WWW......",
    "..WWW.....",
    "...WWW....",
    "....WW....",
    "....W.....",
    ".....W....",
    ".....W....",
    "......W...",
    ".......W..",
    "........W.",
    "......WWWW",
    "........WW"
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
    paint(flash, 1, 0);
    const wave = t < 12 ? t : (t >= 16 && t < 26 ? t - 16 : -1);
    if (wave >= 0) {
      core.forEach((row, j) => {
        const d = 6 * wave - 3 * (j + 1);
        if (d < -5 || d >= 23) return;
        for (let x = 0; x < row.length; x++) {
          if (row[x] === "W") dot(1 + x, j, d < 15 ? "W" : "F");
        }
      });
    }
    return canvas;
  };
})();
return lightning_8bit;
},
function(){
const leaf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#39b941", L: "#91de40", N: "#137635", Y: "#cafa6e"
  };
  const leaf = [
    "..............U",
    "..........LLLLU",
    "........LLLLUUN",
    "......LLLLLYYNN",
    "....LLLLLYYUNNN",
    "...LLNLLYYUUUNN",
    "..LLLNLYYUUUNN.",
    "..LLNLYYNNNUNN.",
    ".LLLLYYUUUUNN..",
    ".LLLYYUUUUNN...",
    ".LLYYNNNNNN....",
    ".ULYUUUUN......",
    ".UYNNNN........",
    ".LN............",
    "LN.............",
    "N.............."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const wind = Math.sin(phase);
    for (let j = 0; j < 17; j++) {
      const x = 1 - Math.round((15 - j) * .055 * wind);
      for (let i = 0; i < leaf[0].length; i++) {
        const v = j - 1 - Math.round(i * wind * .029 + Math.max(0, i - 8) * .079 * Math.sin(phase - 1.1));
        const ink = leaf[v]?.[i];
        if (ink) dot(x + i, j, ink);
      }
    }
    return canvas;
  };
})();
return leaf_8bit;
},
function(){
const clover_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#107832", U: "#31bd45", L: "#7ce44c", Y: "#bdfd89"
  };
  const stem = [
    "......N",
    "......U",
    "......U",
    "......U",
    "......N",
    "......U",
    ".....UN",
    "....UN.",
    "..NUU.."
  ];
  const heart = [
    "...UUU.",
    "...ULLU",
    ".U.ULLU",
    "UULLYUU",
    "ULLYUUU",
    "ULYUUNN",
    ".UUUUNN",
    ".....NN"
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
    paint(stem, 2, 8);
    for (let i = 0; i < 4; i++) {
      const dx = i === 0 || i === 3 ? -1 : 1;
      const dy = i < 2 ? -1 : 1;
      const k = Math.sin(phase - i * 1.3);
      const width = 7 + Math.round(.62 * k);
      const height = 7 + Math.round(.77 * k);
      for (let j = 0; j < height; j++) {
        const row = heart[Math.floor((j + .5) * 8 / height)];
        for (let x = 0; x < width; x++) {
          const column = Math.floor((x + .5) * 7 / width);
          dot(8 + dx * (width - x), 7 + dy * (height - 1 - j), row[column]);
        }
      }
    }
    dot(8, 6, "U", 1, 3);
    dot(7, 7, "U", 3);
    dot(8, 7, "Y");
    return canvas;
  };
})();
return clover_8bit;
},
function(){
const rose_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#217731", U: "#53bb38", R: "#ff283b", P: "#ff7782",
    E: "#c31036", M: "#8c0f31"
  };
  const stem = [
    "......NU......",
    "......NU......",
    "......NU...UUU",
    "UUUU..NU.UNUN.",
    ".NNUU.NUUUNN..",
    "..NNUUNUNN....",
    "....NNNU......",
    ".....NU.......",
    ".....U........",
    "....NU........"
  ];
  const bloom = [
    "....RRRR....",
    "..RRPPRRER..",
    ".RMERMMRRMRE",
    "ERMREMPRMMRE",
    "EMRREMMRREM.",
    ".RMEERRREM..",
    "..RMMEEMM...",
    "..EEEEEEE...",
    "...NEEEN....",
    "....UNN....."
  ];
  const right = [
    "....RRE",
    "...PRRR",
    ".ERRRRE",
    "MRRRRE.",
    "MEEE..."
  ];
  const left = [
    "RRP......",
    "RRRPPM...",
    "ERRRRRRM.",
    ".ERRRRRRE",
    "..EERRREE",
    "...EEEE.."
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
    const phase = t * Math.PI / 32;
    const x = Math.round(.7 * Math.sin(phase));
    const bloomAmount = .5 - .5 * Math.cos(phase);
    const open = Math.round(bloomAmount);
    const drop = Math.round(.7 * bloomAmount);
    bend(stem, 2, 7, j => x * (9 - j) / 8);
    paint(bloom, 2 + x, 0);
    paint(right, 7 + x + open, 3 + drop);
    paint(left, 2 + x - open, 3 + drop);
    return canvas;
  };
})();
return rose_8bit;
},
function(){
const bamboo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#9add40", U: "#51aa2e", N: "#187633"
  };
  const cane = [
    ".LLL.",
    ".LUN.",
    ".LUN.",
    ".LUN.",
    "ULUUN",
    ".NNN.",
    ".LUN.",
    ".LUN.",
    ".LUN.",
    ".LUN.",
    "ULUUN",
    ".NNN.",
    ".LUN.",
    ".LUN.",
    ".LUN.",
    ".LUN.",
    ".NNN."
  ];
  const branchWest = [
    "U......",
    "UU.....",
    ".UU....",
    "..UU...",
    "UUUUUN.",
    ".....NN",
    "......N"
  ];
  const westLeaves = [
    "..UU.",
    ".UUUN",
    "UU.NN",
    "U..N.",
    "...N.",
    "...N."
  ];
  const branchEast = [
    "....UUU",
    "...UU..",
    "..UUUUU",
    ".NU....",
    ".N.....",
    "N......"
  ];
  const eastLeaves = [
    ".UU...",
    "U.UN..",
    "U..UN.",
    ".U..NN",
    ".U...U"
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
    const wind = t * Math.PI / 30;
    const rustle = a => Math.sin(wind + a) + .22 * Math.sin(2 * wind + a);
    paint(cane, 6, 0);
    bend(branchWest, 1, 5, j => (6 - j) * .14 * rustle(.7));
    bend(westLeaves, 1, 9, j => .4 * rustle(.7) + j * .116 * rustle(.15));
    bend(branchEast, 9, 0, j => (5 - j) * .15 * rustle(1.6));
    bend(eastLeaves, 10, 3, j => .39 * rustle(1.6) - j * .19 * rustle(1.1));
    return canvas;
  };
})();
return bamboo_8bit;
},
function(){
const mushroom_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffda8d", F: "#ffefc1", O: "#c36126", T: "#ef9e52",
    J: "#97421e"
  };
  const base = [
    "..IIIII..",
    "..IFFFI..",
    "..IFFFI..",
    ".IFFFFFI.",
    ".IFFFFFI.",
    "IFFFFFFFI",
    "IFFFFFFFI",
    "IFFFFFFFI",
    ".IFFFFFI.",
    "..IIIII.."
  ];
  const cap = [
    "......OOOOO......",
    "....OTTTOOOOO....",
    "...OTTOOOOOOOO...",
    "..OTTOOOOOOOOOO..",
    ".OTOOOOOOOOOOOOO.",
    ".OOOOOOOOOOOOOOO.",
    "OOOOOOOOOOOOOOOOO",
    "OOOJJTIIIIIJJJOOO",
    ".JITJTJJJJJTJTIJ.",
    "..JJITJTJTJTIJJ..",
    "....JJJJJJJJJ...."
  ];
  const join = [
    ".IIIII.",
    "IFFFFFI"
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
    const t = frame % 48;
    const spring = pulse(t, 1, 9, 10, 15) - .6 * pulse(t, 12, 17, 18, 23) + .25 * pulse(t, 20, 25, 27, 34);
    const lift = Math.round(.93 * spring);
    stretch(base, 4, 9, 1 + .05 * spring, 1 - .08 * spring, 8, 16);
    stretch(cap, 8, 8, 1 + .025 * spring, 1 - .02 * spring, 8, 9 + lift);
    paint(join, 5, 10 + lift);
    return canvas;
  };
})();
return mushroom_plain_8bit;
}
]);
