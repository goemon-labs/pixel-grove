window.pixelBatch("1921-8bit",[
function(){
const skis_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7f7d", R: "#f33743", E: "#bd1734", W: "#fffefb",
    D: "#35314e", B: "#505478", A: "#abc4e5", C: "#daeefe",
    M: "#7a1536"
  };
  const ski = [
    ".P.",
    "PRR",
    "RRE",
    "RRE",
    "WWW",
    "RRE",
    "RRE",
    "DBD",
    "DAD",
    "DBD",
    "DBD",
    "CWC",
    "DDD",
    "RRE",
    "RRE",
    "CCC",
    "EME"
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
    const t = frame % 44;
    const spread = .19 + .21 * pulse(t, 1, 13, 15, 29) - .23 * pulse(t, 29, 34, 35, 43);
    for (const side of [-1, 1]) {
      bend(ski, 7 + 2 * side, 0, j => side * (13 - Math.min(j, 14)) * spread);
    }
    return canvas;
  };
})();
return skis_8bit;
},
function(){
const surfboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#21c6e9", W: "#ffffff", z: "#8ff8fe", Z: "#107eb2",
    T: "#f6a454", O: "#e67926", n: "#a6f2ff"
  };
  const board = [
    "....X.....",
    "...XWX....",
    "..XXWXX...",
    "..XXWXX...",
    ".zXXWXXZ..",
    ".zXXWXXZ..",
    "XzXXWXXXZ.",
    "XzXXWXXXZ.",
    "XzXXWXXXZ.",
    "XXXXWXXXZ.",
    "XXXXWXXXZ.",
    "ZXXXWXXXZ.",
    ".ZXXWXXZ..",
    ".ZXXWXXZT.",
    "..ZXWXZOTT",
    "..ZZWZZ.OO",
    "...ZZZ...."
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
    const t = frame % 52;
    const slope = Math.sin(t * Math.PI / 26);
    const shift = j => Math.round((9 - j) * .15 * slope);
    bend(board, 4, 0, shift);
    if (t < 32) {
      const y = 4 + Math.floor(t / 3);
      const x = y <= 5 || y >= 12 ? 1 : 0;
      dot(4 + x + shift(y), y, "W");
      dot(4 + x + shift(y + 1), y + 1, "n");
    }
    return canvas;
  };
})();
return surfboard_8bit;
},
function(){
const boxingglove_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3a48", E: "#bb1531", S: "#818db3", W: "#fffefa",
    C: "#deeeff", A: "#acbfdf", M: "#781935", P: "#ff827e"
  };
  const cuff = [
    ".RRRRRRRE.",
    ".SSSSSSSS.",
    "WCCCCCCCAA",
    "WCCCCCCCAA",
    ".SSSSSSSS.",
    ".EEEEEEEM."
  ];
  const fist = [
    "...RRRRRR.....",
    ".PRPPPRRRRE...",
    "RPWWRRRRRRRE..",
    "RPRRRRRRRRRE..",
    "RRRRRRRRRRREM.",
    "RRRRRRRRRRMEPR",
    "ERRRRRRRRMERRR",
    "ERRRRRRRMEEMMR",
    ".EERRRRRMMEERR",
    "..EEEEEEEMEEE.",
    "..MRRRRREMEM..",
    "...MMMMMMM...."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const pull = pulse(t, 2, 8, 9, 13);
    const punch = pulse(t, 9, 13, 15, 26);
    const x = 1 + Math.round(2 * punch - pull);
    wave(cuff, x + 1, 11, i => (i - 5) * .16 * punch);
    stretch(fist, 6, 11, 1 - .06 * punch, 1 + .05 * pull, x + 6, 12 - Math.round(.75 * punch));
    return canvas;
  };
})();
return boxingglove_8bit;
},
function(){
const hurdle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7f7d", R: "#f33743", C: "#daeefe", W: "#fffefb",
    E: "#bd1734", S: "#788eb7", c: "#198be8", a: "#1b2b61",
    d: "#55cdff", A: "#abc4e5", B: "#505478", b: "#1a54b2"
  };
  const bar = [
    "PPRCCRRCCCRRCCRR",
    "RRRWWRRWWWRRWWRR",
    "EEESSEESSSEESSEE"
  ];
  const foot = [
    "...cc",
    "..cca",
    ".dca.",
    "dcaa.",
    "WAA..",
    "BBB.."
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
    const t = frame % 42;
    const lean = pulse(t, 4, 14, 17, 29) - .24 * pulse(t, 29, 32, 33, 39);
    const dx = Math.round(lean);
    const y = 2 + Math.round(2.2 * lean);
    for (const x of [1, 12]) {
      paint(foot, x - 1, 9);
      line(x, 12, x + dx, y + 1, "b", 2);
      line(x, 12, x + dx, y + 1, "d");
    }
    paint(bar, dx, y);
    return canvas;
  };
})();
return hurdle_8bit;
},
function(){
const baton_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffe1ab", Y: "#ffed76", j: "#512131", G: "#ffc523",
    J: "#ad531d", O: "#d97a12", W: "#fffefb"
  };
  const baton = [
    ".........III..",
    "........YIjjG.",
    "........YIJjjG",
    ".......YGGIJjG",
    "......YGGGOIIJ",
    ".....YGGGGOJJ.",
    "....YGGGGOJ...",
    "...YGGGGOJ....",
    "..YGGGGOJ.....",
    ".YGGGGOJ......",
    "YGGGGOJ.......",
    "YGGGOJ........",
    "YGGOJ.........",
    "OGGJ..........",
    ".JJ..........."
  ];
  const swingTip = [
    "..........IIW..",
    ".........YIjjG.",
    "........YYIJjjG",
    "......YYGGGIJjG",
    ".....YYGGGGOIIJ",
    "....YYGGGGGOJ..",
    "...YYGGGGOOJ...",
    "..YYGGGGOJ.....",
    ".YYGGGGOJ......",
    "YYGGGGOJ.......",
    "YGGGGOJ........",
    "GGGGJJ.........",
    "OGGJ...........",
    ".JJ............"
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
    const t = frame % 36;
    const swing = pulse(t, 1, 12, 14, 28);
    const angle = .115 * swing;
    const x = 7 + Math.round(.95 * swing);
    if (swing > .57) paint(swingTip, 2, 2);
    else paint(baton, x - 7, 1);
    if (t >= 4 && t <= 21) {
      const along = (t - 4) / 17;
      const dx = -5 + 8 * along, dy = 4 - 9 * along;
      const u = x + Math.round(dx * Math.cos(angle) - dy * Math.sin(angle));
      const v = 8 + Math.round(dy * Math.cos(angle) + dx * Math.sin(angle));
      spark(u, v);
    }
    return canvas;
  };
})();
return baton_8bit;
},
function(){
const hockeystick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#ffffff", A: "#abc7ea", B: "#485184",
    S: "#778fbf", D: "#302d4f", a: "#15295e", c: "#148cef"
  };
  const tape = [
    "......CW",
    "...CWWCA",
    "BWCAWCCC",
    "BASSSS.."
  ];
  const grip = [
    "BD.",
    "DSD",
    ".DD"
  ];
  const drawn = [
    "......WW",
    "...CWWCA",
    "BWCACCCA",
    "BASSSSS."
  ];
  const struck = [
    "......CW",
    "....WWCA",
    "..CWCASS",
    "BWCAS...",
    "BSS....."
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
    const t = frame % 44;
    const back = pulse(t, 3, 10, 12, 16);
    const strike = pulse(t, 12, 16, 18, 34);
    const x = 1 - Math.round(back);
    const toe = 7 + Math.round(2 * strike - 3 * back);
    const y = 13 + Math.round(back - strike);
    line(x, 1, toe, y, "a", 2);
    line(x, 1, toe, y, "c");
    line(x + 1, 5, x + 2, 6, "W");
    paint(grip, x, 0);
    if (back > .55) paint(drawn, toe, y - 1);
    else if (strike > .45) paint(struck, toe, y - 3);
    else paint(tape, toe, y - 2);
    return canvas;
  };
})();
return hockeystick_8bit;
},
function(){
const hockeypuck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#737fa3", B: "#464768", D: "#2c2947", K: "#1b1933",
    A: "#abc7ea"
  };
  const puck = [
    "....SBBBBBB....",
    "..SBBBBDDDBBB..",
    ".SBBDDBBBBDDBB.",
    "SBBDBBBBBBBBDDB",
    "BBDBBBBBBBBBDBB",
    "BBBDDBBBBBBBDDB",
    "DBBBBDDDDDDBBBD",
    "DKKBBBBBBBBBKKD",
    "DDDKKKKKKKKKDDD",
    "KDDDDDDDDDDDDDK",
    ".KDDDDDDDDDDDK.",
    "...KKKKKKKKK..."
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
    const glide = pulse(t, 1, 17, 22, 39);
    const x = Math.round(2 * glide);
    paint(puck, x, 2);
    for (let i = -6; i <= 6; i++) {
      const edge = Math.round(3 * Math.sqrt(1 - i * i / 49));
      for (let j = 0; j < 2; j++) {
        const raised = (i + 8 + j - Math.round(glide * 6)) % 2 === 0;
        const light = Math.abs(i + 4 - 3 * glide) < 2;
        dot(x + 7 + i, 8 + edge + j, raised ? (light ? "S" : "B") : "D");
      }
    }
    const a = 1.25 * Math.PI * glide;
    dot(x + 7 + Math.round(5 * Math.cos(a)), 5 + Math.round(2 * Math.sin(a)), "A", 2);
    return canvas;
  };
})();
return hockeypuck_8bit;
},
function(){
const curlingstone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7f7d", R: "#f33743", W: "#fffefb", E: "#bd1734",
    B: "#5a546a", M: "#7a1536", C: "#daeefe", A: "#bbbacd",
    D: "#35314e", S: "#8e8ba4"
  };
  const rock = [
    ".....PPPRRR.....",
    "...PWWPPRRRRRE..",
    "..RRRRRRRRRRREE.",
    ".EERRRRRRRRRREEB",
    "BBMEEEEEEEEEMMBB",
    "BCCBMMMMMMMMBAAB",
    "BAAAAAAAAAAAAAAB",
    "DBAAAASAAASAAABD",
    ".DBBSSSSSSSSBBD.",
    "..DBBBBBBBBBBD..",
    "....DDDDDDDD...."
  ];
  const handle = [
    "..PWWPPPR",
    ".PRRRRRRE",
    ".RRE.....",
    ".RRE.....",
    "ERRRE...."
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
    const slide = pulse(t, 2, 18, 22, 44);
    const x = Math.round(slide);
    paint(rock, x, 5);
    stretch(handle, 2, 4, 1 - .39 * slide, 1, 6 + x + Math.round(slide), 5 + Math.round(.75 * slide));
    const u = Math.round(-5 + 9 * slide);
    dot(7 + x + u, 12 - Math.round(u * u / 14), "C", 2);
    return canvas;
  };
})();
return curlingstone_8bit;
},
function(){
const yogamat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#ba69ed", g: "#732f9d", i: "#e5a6ff", f: "#502260",
    W: "#fffefa"
  };
  const mat = [
    "....hhghhghhh",
    "...hhighhighh",
    "..hhighhighhg",
    ".hhighhighhgg",
    "hhhhhhhhhhggf",
    "ggggggggggff.",
    "fffffffffff.."
  ];
  const rolled = [
    ".....iiiih..",
    "...iWWihhhg.",
    "..ihhhhhhhgg",
    ".ffffffggggg",
    "fiiiihhfgggg",
    "hiffffhhfggf",
    "hifhhfhhfgf.",
    "hifhffhhff..",
    "hifhhhhfg...",
    ".hiffffg....",
    "..hhhhf....."
  ];
  const slim = [
    "....iiiih.",
    "..iWihhhhg",
    ".ifffffhgg",
    "fiiihhhfgg",
    "hiffffhhfg",
    "hifhhfhfg.",
    "hiffffhf..",
    ".hhhhff...",
    "..fff....."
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
    const t = frame % 42;
    const open = pulse(t, 2, 16, 21, 40);
    stretch(mat, 0, 6, 1 + .1 * open, 1, 0, 13);
    if (open > .66) paint(slim, 7, 5);
    else if (open > .27) stretch(rolled, 0, 0, .92, .91, 6, 4);
    else paint(rolled, 5, 3);
    return canvas;
  };
})();
return yogamat_8bit;
},
function(){
const pommelhorse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#55cdff", c: "#198be8", b: "#1a54b2", A: "#acbfdf",
    B: "#575677", T: "#ec9345", I: "#ffd588", O: "#cd702f",
    J: "#ab4e27", H: "#7e3823", W: "#fffefa", C: "#deeeff",
    S: "#818db3"
  };
  const stand = [
    "..dcb.......dcb.",
    "..dcb.......dcb.",
    "..dcb.......dcb.",
    "..dcb.......dcb.",
    "..dcb.......dcb.",
    ".AAAAA.....AAAAA",
    ".BBBBB.....BBBBB"
  ];
  const saddle = [
    "..TIIIIIIIIIIIT..",
    ".TTTTTTTTTTTTTTO.",
    "OOOOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOOOO",
    "JOOOOOOOOOOOOOOOJ",
    ".JJJJJJJJJJJJJJJ.",
    "..HHHHHHHHHHHHH.."
  ];
  const handle = [
    ".WWW.",
    "C...A",
    "C...A",
    "S...B"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const left = pulse(t, 3, 13, 16, 25);
    const right = pulse(t, 25, 34, 37, 46);
    paint(stand, 0, 9);
    wave(saddle, 0, 4, i => .3 * (left + right) + (i - 8) * .052 * (right - left));
    paint(handle, 3, 1 + Math.round(left));
    paint(handle, 9, 1 + Math.round(right));
    return canvas;
  };
})();
return pommelhorse_8bit;
}
]);
