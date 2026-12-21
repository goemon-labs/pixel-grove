window.pixelBatch("1891-8bit",[
function(){
const usergroup_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#2dcc7b", L: "#87ed98", N: "#128e51", h: "#a275fc",
    i: "#d8aaff", g: "#6933b6", c: "#2389ef", d: "#5acaff",
    n: "#bffbff", b: "#1f58b1"
  };
  const green = [
    "..UUU..",
    ".LLUUU.",
    ".LUUUN.",
    ".UUUUN.",
    "..NNN..",
    ".......",
    "..LUU..",
    ".LUUUN.",
    "UUUUUUN",
    "NNNNNNN"
  ];
  const purple = [
    "..hhh..",
    ".iihhh.",
    ".ihhhg.",
    ".hhhhg.",
    "..ggg..",
    ".......",
    "..ihh..",
    ".ihhhg.",
    "hhhhhhg",
    "ggggggg"
  ];
  const bust = [
    "....ccc....",
    "..cdddddc..",
    ".ndddccccb.",
    "ndccccccccb",
    "ccccccccccb",
    ".bbbbbbbbb."
  ];
  const face = [
    "..ddd..",
    ".nddddc",
    "ndddddc",
    "cdddccb",
    "ccccccb",
    ".ccccb.",
    "..bbb.."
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
    const a = Math.round(pulse(t, 3, 15, 25, 43));
    const b = Math.round(pulse(t, 10, 22, 32, 50));
    paint(green, 1 - a, 1 - a);
    paint(purple, 9 + b, 1 - b);
    paint(bust, 3, 11);
    paint(face, 5, 4 + Math.round(Math.sin(t * Math.PI / 30)));
    return canvas;
  };
})();
return usergroup_8bit;
},
function(){
const hashtag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#beffff", c: "#188afa", b: "#1c52b5", d: "#5dd2ff",
    W: "#fffcf5"
  };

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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const slide = Math.round(1 - pulse(t, 3, 14, 26, 42));
    for (let y = 0; y < 17; y++) {
      const x = 6 - Math.floor((y + 2) / 5);
      for (const dx of [0, 6]) {
        dot(x + dx, y, y === 0 ? "n" : "c", 3);
        dot(x + dx + 2, y, "b");
      }
    }
    for (const [x, y] of [[1 - slide, 4], [1 + slide, 10]]) {
      dot(x, y, "d", 15);
      dot(x, y + 1, "c", 15);
      dot(x, y + 2, "b", 15);
    }
    for (const [x, y, lag] of [[6, 5, 0], [12, 5, 3], [11, 11, 6], [5, 11, 9]]) {
      dot(x - 1, y - 1, "c", 3, 3);
      const shine = pulse(t - lag, 11, 15, 16, 21);
      if (shine > .45) spark(x, y, "n");
      else if (shine > 0) dot(x, y, "n");
    }
    return canvas;
  };
})();
return hashtag_8bit;
},
function(){
const atsign_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#19c8bd", z: "#89fff0", Z: "#087b8c", W: "#fffcf5"
  };
  const curl = [
    ".....XXXXXXX.....",
    "...XXXzzXXXXXZ...",
    "..XzXZ.....ZXXZ..",
    ".XzZ.........XXZ.",
    ".XX....XXX.XX.XX.",
    "XX...XXXzXXXX..XZ",
    "XX...XX...XXX..XZ",
    "XX..XX.....XX..XZ",
    "XX..XX.....XX..XZ",
    "XX..XXZ...XXZ.XXZ",
    ".XX..XXXXXXZXXXZ.",
    ".XXZ..ZZZZ..ZZZ..",
    "..XXX............",
    "...XXXX..........",
    ".....XXX........."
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
    paint(curl, 0, 1);
    const phase = t * Math.PI / 32;
    const end = 10 + Math.round(2 * (.3 + .7 * Math.sin(phase)));
    dot(6, 14, "X", end - 5);
    dot(7, 15, "Z", end - 6);
    if (t < 44) {
      const a = 1.56 + t * .114;
      const x = 8 + Math.round(7.2 * Math.cos(a));
      const y = 8 + Math.round(6.4 * Math.sin(a));
      dot(x, y, "W");
      const u = 8 + Math.round(7.2 * Math.cos(a - .18));
      const v = 8 + Math.round(6.4 * Math.sin(a - .18));
      dot(u, v, "z");
    }
    return canvas;
  };
})();
return atsign_8bit;
},
function(){
const subtitles_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#bbd5fa", C: "#dfefff", S: "#839ac0", b: "#2c396d",
    q: "#374580", a: "#1f2653", B: "#4c5169", W: "#fffcf5"
  };
  const screen = [
    "..ACCCCCAAAAAAA..",
    ".SbbbbbbbbbbbbbS.",
    "SbqqqqqqqqaaaaaaB",
    "SbqqqqqqqaaaaaaaB",
    "SbqqqqqaaaaaaaaaB",
    "SbqqqaaaaaaaaaaaB",
    "SbaaaaaaaaaaaaaaB",
    "SaaaaaaaaaaaaaaaB",
    "SaaaaaaaaaaaaaaaB",
    "SaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    ".BaaaaaaaaaaaaaB.",
    "..BBBBBBBBBBBBB.."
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
    const t = frame % 72;
    paint(screen, 0, 2);
    const cycle = (t + 24) % 72;
    const progress = cycle % 36;
    const slide = Math.round(pulse(progress, 29, 35, 36, 38) * 2);
    const a = [[3, 3], [7, 4], [12, 2]], b = [[3, 4], [8, 2], [11, 2]];
    if (slide < 2) {
      for (const [x, width] of cycle < 36 ? a : b) {
        dot(x, 9 - slide, "W", width);
      }
    }
    for (const [x, width] of cycle < 36 ? b : a) {
      const count = Math.round(Math.min(width, (progress - 1) * .5 - x + 3));
      if (count > 0) dot(x, 11 - slide, "W", count);
    }
    return canvas;
  };
})();
return subtitles_8bit;
},
function(){
const accessibility_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#198ae8", d: "#38a6ff", b: "#1457c8", W: "#fffcf5",
    C: "#dfefff", n: "#97eaff"
  };
  const badge = [
    "......ccccc......",
    "....cddddddcc....",
    "...cdddddddddc...",
    "..cddddddddddcc..",
    ".cdddddddddddccc.",
    ".cdddddddddddccc.",
    "cddddddddddddcccb",
    "cdddddddddddccccb",
    "cddddddddddcccccb",
    "ccddddddddccccccb",
    "cccddddddcccccccb",
    ".ccccddccccccccb.",
    ".ccccccccccccccb.",
    "..ccccccccccccb..",
    "...bcccccccccb...",
    "....bbcccccbb....",
    "......bbbbb......"
  ];
  const person = [
    "...WWW..",
    "...WWW..",
    "...CWC..",
    "........",
    "...WWW..",
    "...WWW..",
    "...WWW..",
    "...WWW..",
    "..WW.WW.",
    "..WW.WW.",
    ".WW...WW",
    ".WW...WW"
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
    const t = frame % 72;
    const raise = pulse(t, 5, 23, 32, 57);
    paint(badge, 0, 0);
    const a = t * Math.PI / 36 - 2;
    for (let j = 5; j >= 0; j--) {
      const x = Math.round(7 * Math.cos(a - j * .08));
      const y = Math.round(7 * Math.sin(a - j * .08));
      dot(8 + x, 8 + y, j < 3 ? "W" : "n");
    }
    for (let x = -5; x <= 5; x++) {
      const y = 6 - Math.round(Math.abs(x) * .18 * raise);
      dot(8 + x, y, "W", 1, 2);
    }
    paint(person, 4, 2);
    return canvas;
  };
})();
return accessibility_8bit;
},
function(){
const qrcode_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#172043", W: "#fffdf8", b: "#1649ab", c: "#108bef",
    d: "#2cb9ff", n: "#91ebff"
  };
  const code = [
    ".......a.a......",
    "........a.......",
    ".......aaa......",
    ".......a........",
    "........aa......",
    ".......a.a......",
    ".a.aa..a..aa.a.a",
    "..a..aaa.a..aa..",
    ".aa.a..aa.aaa.a.",
    ".......a...a.aa.",
    "........aaaa...a",
    ".......aa..a.aa.",
    ".........a.aa...",
    ".......aa.a..aaa",
    "........aaa.a..a"
  ];
  const finder = [
    "aaaaa",
    "aWWWa",
    "aWaWa",
    "aWWWa",
    "aaaaa"
  ];
  const lit = [
    "bcccb",
    "cWWWc",
    "cWdWc",
    "cWWWc",
    "bcccb"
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
    const t = frame % 60;
    dot(0, 0, "W", 17, 17);
    paint(code, 0, 1);
    [[1, 1], [11, 1], [1, 11]].forEach(([x, y], i) => {
      const age = t - 14 * i;
      paint(age >= 5 && age < 17 ? lit : finder, x, y);
      if (age >= 7 && age < 13) dot(x + 2, y + 1 + Math.floor((age - 7) / 2), "n");
    });
    return canvas;
  };
})();
return qrcode_8bit;
},
function(){
const edit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f7394c", P: "#ff837f", A: "#afc3e2", W: "#fffcf5",
    Y: "#ffe446", F: "#fff1ca", B: "#565576", G: "#ffb715",
    O: "#cf722e", I: "#ffcd89", D: "#403047", d: "#5bd4ff",
    c: "#198fe5", b: "#2453aa"
  };
  const pencil = [
    "........RR..",
    ".......RPRR.",
    "......AWRRRR",
    ".....YAAARRR",
    "....YFYAABR.",
    "...YFYGGAB..",
    "..YFYGGGO...",
    ".YFYGGGO....",
    ".FIYGGO.....",
    ".FIIIO......",
    "BBII........",
    "DD..........",
    "D..........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const h = (t + 29) % 60;
    const write = pulse(h, 6, 28, 36, 52);
    const raise = 1 - pulse(h, 1, 6, 28, 37);
    const x = 1 + Math.round(4 * write);
    const length = 5 + x;
    dot(0, 14, "d", length);
    dot(0, 15, "c", length);
    dot(0, 16, "b", length);
    const angle = -.04 + .09 * raise - .10 * write;
    bend(pencil, x, 2 - Math.round(2 * raise), j => (12 - j) * angle);
    return canvas;
  };
})();
return edit_8bit;
},
function(){
const applause_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffeaa6", T: "#ff9836", O: "#df7021", G: "#ffb42e",
    Y: "#ffdb62", J: "#c66a1c", o: "#ff6b22"
  };
  const far = [
    "......I.....",
    "....TITO.T..",
    "..T.ITOTTT..",
    ".ITITOTOOO..",
    ".TOTOTOTO...",
    ".TTTTOTOT.IT",
    "TTTTTTTOOTT.",
    "TTTTTTOOTT..",
    "OTTTTTOOO...",
    ".OTTTTOO....",
    "..OOOOO....."
  ];
  const near = [
    "..GY....YG...",
    "..IY...IYG.YG",
    "..YG..IYGJYIG",
    ".YYG.GYGJYIG.",
    ".YYYGYGJYIGJG",
    ".YYYYGJYYGJIG",
    "GYYYYYYYGGIG.",
    "GYYYYYYGGGO..",
    "OGYYYYGGGO...",
    ".OGGGGGO.....",
    "..OOOO......."
  ];
  const openPalm = [
    "...GY........",
    "..YIY....YG..",
    "..YYG...IYG..",
    "..YG...IYGJYG",
    ".YYG.GYYGJYIG",
    ".YYYGYGJYIGG.",
    ".YYYYGGYYGJYG",
    "GYYYYYYGGJIG.",
    "GYYYYYGGGGO..",
    "OGGGGGGGO....",
    ".OOOOO......."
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
    const t = frame % 54;
    const clap = Math.max(pulse(t, 2, 8, 10, 16), pulse(t, 16, 21, 23, 32));
    const gap = 1 - clap;
    bend(far, 3, 3 - Math.round(gap), j => -(2 + (8 - j) * .2) * gap);
    const offset = Math.round(2 * gap);
    paint(gap > .6 ? openPalm : near, 2 + offset, 4 + offset);
    const pop = Math.max(pulse(t, 7, 9, 10, 14), pulse(t, 20, 22, 23, 28));
    if (pop > 0) {
      for (const [x, y, dx, dy] of [[3, 3, -2, -2], [8, 1, 0, -1], [14, 3, 2, -2]]) {
        line(x, y, x + Math.round(dx * pop), y + Math.round(dy * pop), "o");
      }
    }
    return canvas;
  };
})();
return applause_8bit;
},
function(){
const quotation_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#9753ef", i: "#d0a5ff", g: "#6e32b5", W: "#fffcf5"
  };
  const mark = [
    "..hhh..",
    ".hiihh.",
    "hiihhhh",
    "hihhhhh",
    "hhhhhhg",
    "ghhhhhg",
    ".gggghg",
    "....hhg",
    "...hhg.",
    "..hhg..",
    ".ggg...",
    ".g....."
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
    const t = frame % 48;
    for (let j = 0; j < 2; j++) {
      const h = t - j * 7;
      const up = pulse(h, 1, 9, 10, 18);
      const y = 15 - Math.round(Math.sin(up * Math.PI / 2) * 2);
      const squash = pulse(h, 17, 19, 20, 24);
      const x = j ? 13 : 3;
      stretch(mark, 3, 11, 1 + .045 * squash, 1 - .094 * squash, x, y);
      if (h >= 23 && h <= 33) {
        dot(x - 1 + Math.round((h - 27) * .23), y - 9, "W", 2);
      }
    }
    return canvas;
  };
})();
return quotation_8bit;
},
function(){
const speedometer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#798ba4", C: "#daecff", a: "#203663", U: "#19c56a",
    Y: "#fff38b", G: "#ffb113", L: "#92f488", R: "#fa3441",
    P: "#ff837f", B: "#434968", W: "#fffcf5"
  };
  const dial = [
    ".....SCCCCCS.....",
    "...SSaaaaaaaSS...",
    "..SaUUaYYYGGaaS..",
    ".SaULUaaGaaGRRaS.",
    ".SaUUaaaCaaaRRaS.",
    "SaUUaCaaaaaCaRRaS",
    "SaUaaaaaaaaaaPRaS",
    "SaLUaaaaaaaaaRRaS",
    "SaUUaCaaaaaCaRRaS",
    ".SaUaaaaaaaaaRaS.",
    ".SaaaaaaaaaaaaaS.",
    "..SBBBBBBBBBBBS..",
    "..SS.........SS.."
  ];
  const hub = [
    ".C.",
    "SWB",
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const rate = pulse(t, 4, 27, 39, 64);
    const settle = pulse(t, 26, 29, 30, 33) - .6 * pulse(t, 33, 36, 37, 40);
    const angle = -1.67 + 3.15 * (rate * rate * (3 - 2 * rate)) + .18 * settle;
    paint(dial, 0, 2);
    const x = Math.round(6 * Math.sin(angle)), y = -Math.round(6 * Math.cos(angle));
    const dx = Math.round(3 * Math.sin(angle)), dy = -Math.round(3 * Math.cos(angle));
    line(8, 10, 8 + dx, 10 + dy, "R", 2);
    line(8, 10, 8 + x, 10 + y, "P");
    dot(8 + x, 10 + y, "P");
    paint(hub, 7, 9);
    return canvas;
  };
})();
return speedometer_8bit;
}
]);
