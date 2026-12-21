window.pixelBatch("1801-8bit",[
function(){
const unicorn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    i: "#e1abff", h: "#ba74ef", g: "#7640b9", A: "#abb1dd",
    G: "#ffbd32", W: "#fffdf5", C: "#dedffd", Y: "#fff38b",
    u: "#ffcedc", K: "#271821"
  };
  const tail = [
    "..ihhh",
    ".ihhhg",
    "ihhhg.",
    "ihhg..",
    "hhgg..",
    "hgg...",
    "gg...."
  ];
  const far = [
    "AA....AA",
    "AA....AA",
    "AA....AA",
    "AA....AA",
    "GG....GG"
  ];
  const pony = [
    ".......WW.",
    ".......WWC",
    ".....WWWWC",
    ".WWWWWWWWC",
    "WWWWWWWWW.",
    "WWWWWWWWC.",
    "WWCCCCCWW.",
    "WC.....WC.",
    "WC.....WC.",
    "WC.....WC.",
    "GG.....GG."
  ];
  const mane = [
    "...ihh.",
    "..ihhhg",
    "ihhhgg.",
    ".hhgg..",
    ".gg...."
  ];
  const face = [
    "........Y",
    "W......G.",
    "WC....YG.",
    ".ihhhYG..",
    ".hWWWWW..",
    ".CWWWWWW.",
    ".CWuWWCuC",
    "..CCWuuu."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const nod = Math.round(.79 * pulse(t, 22, 32, 36, 48));
    bend(tail, 1, 8, j => Math.sin(2 * a - (j - 1) * .32) * Math.max(0, j - 1) * .25);
    paint(far, 5, 11);
    paint(pony, 3, 6);
    wave(mane, 5, 4, i => Math.sin(a * 2 + (i - 3) * .55) * Math.max(0, 5 - i) * .22 + nod * .46);
    paint(face, 8, nod);
    if (t >= 33 && t < 36) dot(12, 5 + nod, "K", 2);
    else dot(13, 4 + nod, "K", 1, 2);
    return canvas;
  };
})();
return unicorn_8bit;
},
function(){
const mermaid_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f03740", E: "#aa1933", X: "#1cc4b3", z: "#97ffe1",
    Z: "#0c7390", t: "#ffdcad", h: "#975bec", g: "#743eaa",
    s: "#f59b70", P: "#ff8464", p: "#ff90b5", K: "#271821"
  };
  const hair = [
    ".......RRRR..",
    ".....RRRRRRRR",
    "....RRRRRRREE",
    "...RRRRRRREEE",
    "..RRRRREEEEEE",
    ".RRREEEEEEEE.",
    "...EEEEE.EE.."
  ];
  const flukes = [
    "...X.",
    "X..zX",
    "Xz.XX",
    ".XXXZ",
    "..ZZ."
  ];
  const tail = [
    ".....XXXXX",
    ".....zXXXX",
    "X..zzXXXXZ",
    ".XXXXXXZZ.",
    "...ZZZZ..."
  ];
  const body = [
    "..tt..",
    ".hghhh",
    ".ggggg",
    ".sttt.",
    ".tttt."
  ];
  const face = [
    "...RRRRR..",
    ".RRRPPPRR.",
    "RRRRRRttRR",
    "RRRttttttt",
    "ERtttttttt",
    ".Etpttttt.",
    "..Ettttt.."
  ];
  const arm = [
    "..tt",
    ".tt.",
    "tt.."
  ];
  const far = [
    "t...",
    "tttt",
    ".stt"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const y = Math.round(.7 * Math.sin(a * 2));
    const kick = Math.sin(a * 2 - 1.1);
    wave(hair, 1, 3 + y, i => .12 * Math.max(0, 8 - i) * Math.sin(a * 2 + (i - 8) * .39));
    turn(flukes, 4, 3, -.21 * Math.sin(a * 2 - 1.8), 4, 13 + y + Math.round(kick));
    wave(tail, 3, 10 + y, i => Math.max(0, 5 - i) * kick * .22);
    turn(far, 0, 0, -.15 * Math.cos(a * 2), 13, 7 + y);
    paint(body, 8, 7 + y);
    turn(arm, 3, 0, .21 * Math.sin(a * 2), 9, 9 + y);
    paint(face, 6, 1 + y);
    for (const x of [11, 14]) {
      if (t >= 26 && t < 29) dot(x - 1, 5 + y, "K", 2);
      else dot(x, 4 + y, "K", 1, 2);
    }
    return canvas;
  };
})();
return mermaid_8bit;
},
function(){
const fairy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#66daffdf", n: "#c3faffbd", s: "#e9905e", t: "#ffdbaf",
    N: "#1a7c42", U: "#45b547", L: "#aced55", G: "#ffbd32",
    Y: "#fff38b", K: "#271821"
  };
  const far = [
    ".dd...",
    ".ddd..",
    "..ddd.",
    "...ddd",
    "...ddd",
    "....dd",
    "....dd",
    "...ddd",
    "..ddd.",
    ".ddd.."
  ];
  const wings = [
    ".nnn....",
    "nnnnnn..",
    ".dnnnnn.",
    "..dddnnn",
    ".....ddd",
    "...nnnnd",
    ".ndnnnn.",
    ".nddd..."
  ];
  const feet = [
    "..ss.tt",
    ".ss..t.",
    "NN..NUU"
  ];
  const tunic = [
    "....UUU....",
    "...ULLUUttt",
    "..UUUUUU...",
    ".LUUUUUN...",
    "NNUUNUUN..."
  ];
  const arm = [
    "..tt",
    ".tt.",
    "tt.."
  ];
  const head = [
    ".GGG......",
    "GGYGGGGG..",
    ".GGYYYGGG.",
    ".GGGGtttGG",
    "tttttttttt",
    ".ststttttt",
    "....tttt.."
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
    const flap = Math.cos(t * Math.PI / 3);
    const a = t * Math.PI / 15;
    const y = Math.round(.32 * (Math.sin(a) * 2 + .55 * flap));
    stretch(far, 5, 6, .98 - .13 * flap, 1.05, 8, 7 + y);
    stretch(wings, 7, 4, .82 + .18 * flap, .9 + .1 * flap, 7, 8 + y);
    turn(feet, 4, 0, Math.sin(a - 1) * .16, 10, 12 + y);
    paint(tunic, 6, 8 + y);
    turn(arm, 3, 0, .19 * Math.cos(a), 9, 9 + y);
    paint(head, 7, 1 + y);
    for (const x of [12, 15]) {
      if (t >= 28 && t < 31) dot(x - 1, 6 + y, "K", 2);
      else dot(x, 5 + y, "K", 1, 2);
    }
    return canvas;
  };
})();
return fairy_8bit;
},
function(){
const mummy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    w: "#dec699", y: "#9d7c78", F: "#fff1c8", B: "#565576",
    K: "#271821", Y: "#fff38b"
  };
  const feet = [
    "ww...yy.",
    "FF...Byy",
    "ww...yy.",
    "FFF..yyy",
    "www..BBB"
  ];
  const rag = [
    "....w",
    "...Fw",
    "wwwF.",
    ".FF.."
  ];
  const back = [
    "yywwyyy",
    "ByyByyw"
  ];
  const torso = [
    ".wwwyy.",
    "FFwwwyy",
    "wwFFFFw",
    "Fwyywwy",
    "wFFwwFF",
    "yywwwyy"
  ];
  const front = [
    "FFwFFwFFw",
    "wwFwwFwww"
  ];
  const head = [
    "..FFFFFF..",
    ".FFFwwwwF.",
    "wwwwwFFFFw",
    "FFFwwKKKKK",
    "wwwKKKKKKK",
    "FFFKKKKKKw",
    ".wFFFFFww.",
    "..wwwww..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean = pulse(t, 3, 21, 30, 51);
    paint(feet, 3, 12);
    bend(rag, 1, 9, j => Math.sin(t * Math.PI / 15 - j * .65) * j * .33 + .6 * lean);
    paint(back, 9 + Math.round(lean), 7 + Math.round(.65 * lean));
    bend(torso, 3, 7, j => Math.max(0, 5 - j) * lean * .25);
    const x = Math.round(1.3 * lean), y = Math.round(.72 * lean);
    paint(head, 3 + x, y);
    dot(8 + x, 4 + y, "Y", 1, 2);
    dot(11 + x, 4 + y, "Y");
    turn(front, 1, 1, -.13 * lean, 6 + Math.round(.68 * lean), 11);
    return canvas;
  };
})();
return mummy_8bit;
},
function(){
const alien_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#7cc5ac", Z: "#418888", z: "#bbecd0", K: "#271821"
  };
  const legs = [
    ".XX..ZZ.",
    ".X...ZZ.",
    ".X...Z..",
    "XX...Z..",
    "XXX..ZZZ"
  ];
  const body = [
    "....zX.....",
    "..XXXXXX...",
    ".XX.zXX.X..",
    ".X..XXX..X.",
    "XX...XX..XX",
    "XXX..ZZ.XXX",
    "X.X.....X.X"
  ];
  const head = [
    "....zzzzz....",
    "..zzzzXXXXz..",
    ".zzXXXXXXXXX.",
    "zXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "ZXXXXXXXXXXXX",
    ".ZXXXXXXXXXX.",
    "...ZXXXXXXX..",
    ".....ZZZZ...."
  ];
  const eyes = [
    "KKK....KK",
    ".KKK..KKK",
    "..KK..KK."
  ];
  const blink = [
    "KK.....KK",
    "..KK..K.."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const curiosity = pulse(t, 5, 23, 34, 55);
    const y = Math.round(-.58 * Math.sin(t * Math.PI / 18));
    paint(legs, 5, 12);
    stretch(body, 5, 5, 1, 1 - y * .12, 8, 12);
    const angle = .14 * curiosity;
    turn(head, 6, 7, angle, 8, 8 + y);
    wave(t >= 25 && t <= 27 ? blink : eyes, 5, 5 + y, i => (i - 3) * angle);
    return canvas;
  };
})();
return alien_8bit;
},
function(){
const yak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#513139", j: "#2b1925", y: "#98634d", k: "#75483b",
    F: "#fff1ca", w: "#d5986a", K: "#211521"
  };
  const base = [
    ".DDD.........",
    "DD.DDDDDDDDD.",
    "D.DDDDDDDDDDD",
    "D.DDDDDDDDDDD",
    "D.DDDDDDDDDD.",
    "D.DDDD..DDDDD",
    "j.jjDD...DDjj",
    "..jj.....jj.."
  ];
  const coat = [
    "......yykk..",
    "..yykkkkkkk.",
    ".ykkkkkkkkkk",
    "kkkkkkkkkkkD",
    "kkkkDkkkDkkD",
    "kDDkDDkkDDDD",
    "DDDjDDDDDjD.",
    ".Dj.DD.jj.D.",
    "....j...D..."
  ];
  const face = [
    "........F",
    "F.......F",
    ".FF.kk.F.",
    "..FFkkkF.",
    "Dyykkkkk.",
    "..kkkkkk.",
    "..Dkkkkkk",
    "...Dkywww",
    "....Dykyk",
    ".....DDD."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const rise = pulse(t, 4, 21, 31, 51);
    const a = t * Math.PI / 36;
    paint(base, 0, 7);
    bend(coat, 1, 5, j => Math.max(0, j - 4) * .28 * Math.sin(2 * a - j * .25));
    const y = 3 - Math.round(rise * 1.6);
    paint(face, 8, y);
    if (t >= 35 && t <= 37) dot(12, 6 + y, "K", 2);
    else dot(13, 5 + y, "K", 1, 2);
    return canvas;
  };
})();
return yak_8bit;
},
function(){
const gazelle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#783725", J: "#9a4425", D: "#352331", W: "#fffcf5",
    T: "#efaa5c", F: "#fff1ca", I: "#ffdc98", O: "#ca6c2d",
    P: "#ff837f", K: "#271821"
  };
  const far = [
    "H.......J.",
    "H.......J.",
    ".H......J.",
    ".H......J.",
    ".H......J.",
    ".D......DD"
  ];
  const tail = [
    "H..",
    ".H.",
    "..W"
  ];
  const body = [
    "..........T.",
    ".........TTF",
    "........TTTF",
    ".IIIIITTTTF.",
    "WTTTTTTTTTF.",
    "WDDDDDDTTTF.",
    ".TFFFFFTOF..",
    ".TT.....T...",
    ".T......T...",
    "T.......T...",
    "T.......T...",
    "DD......DD.."
  ];
  const head = [
    "D..D...",
    "D..D...",
    ".D..D..",
    ".D..D..",
    ".TTTF..",
    ".TFTTT.",
    ".JFFTTD",
    "..TFFFF",
    "...FFF."
  ];
  const ear = [
    "TI..",
    ".IPI",
    "..J."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const flick = pulse(t, 8, 16, 17, 24) - .65 * pulse(t, 25, 30, 31, 37);
    const wag = pulse(t, 30, 36, 38, 43) + pulse(t, 44, 49, 51, 57);
    paint(far, 4, 10);
    wave(tail, 0, 7, i => (2 - i) * wag * .86);
    paint(body, 2, 5);
    paint(head, 10, 0);
    turn(ear, 3, 1, .55 * flick, 11, 5);
    if (t >= 41 && t <= 43) dot(12, 6, "K", 2);
    else dot(13, 5, "K", 1, 2);
    return canvas;
  };
})();
return gazelle_8bit;
},
function(){
const turkey_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ffa345", I: "#ffdc98", D: "#422438", H: "#733329",
    J: "#a24927", O: "#d57531", G: "#ffbd32", R: "#f53a49",
    d: "#5bd4ff", c: "#198fe5", b: "#2453aa", K: "#271821"
  };
  const fan = [
    "......TIIT.",
    "....ITDITDI",
    "..TIDIHDJHD",
    ".ITDHDJDJJD",
    ".TDJHDJDJJD",
    "ITDDJDJDJD.",
    "IDJDHJDJJD.",
    "TDHHJHDDJ..",
    "IDDDJJDDJ..",
    "TIIHDJDD...",
    ".DJDDJD....",
    ".TTDHD.....",
    "..DD......."
  ];
  const feet = [
    ".O..O..",
    ".O..O..",
    ".O..O..",
    ".GG.GGG"
  ];
  const body = [
    ".....JJJJ.",
    "...JJJHHJJ",
    "..HOOOJJJJ",
    ".HOTTOOHJJ",
    "DHOHOOHHJJ",
    ".HHHHHHJJJ",
    "..DJJJJJH.",
    "....DDD..."
  ];
  const neck = [
    ".RRR...",
    "ddddd..",
    "dcccdG.",
    "bcddRGG",
    ".bccR..",
    ".RR....",
    ".RRR...",
    "..RR..."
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
    const t = frame % 72;
    const fanOut = pulse(t, 3, 19, 26, 49);
    const tuck = Math.round(pulse(t, 14, 26, 32, 44));
    stretch(fan, 8, 8, .86 + .14 * fanOut, .97 + .18 * fanOut, 8, 9);
    paint(feet, 6, 13);
    dot(9, 5, "J", 2, 2);
    paint(body, 4, 6);
    paint(neck, 10 - tuck, 2 + tuck);
    if (t >= 28 && t < 31) dot(12 - tuck, 5 + tuck, "K", 2);
    else dot(13 - tuck, 4 + tuck, "K", 1, 2);
    return canvas;
  };
})();
return turkey_8bit;
},
function(){
const falcon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#434367", S: "#64739b", F: "#fff1ca", a: "#292341",
    K: "#271821", G: "#ffbd32", H: "#783725", I: "#ffdc98",
    A: "#91a7c9"
  };
  const far = [
    "BBB......",
    ".BBBBB...",
    "...BBBBB.",
    "....BSSBB",
    ".....BSSB",
    ".....BBBB",
    "......BBB",
    ".......B."
  ];
  const body = [
    "...........BBBB..",
    ".......SSSSBFFB..",
    "....SSSSSSSaFKG..",
    "BBBSSSSSSFFaFFGGG",
    ".BBBBBFFHFFaFF..G",
    "......FFFFHF.....",
    "........II......."
  ];
  const wing = [
    "BB........",
    ".BBB......",
    "..BBBAA...",
    "..BBSSAAA.",
    "...BBSAAAA",
    "....BBSSSS",
    ".....BBBBB",
    "......BBB."
  ];
  const hover = [
    "BB........",
    ".BBBBBBA..",
    "..BBSSAAAA",
    "....BBSSSS",
    "......BBBB"
  ];
  const sweep = [
    "......SSAA",
    "...BBBAAAS",
    ".BBBAAASSS",
    "BBBBSSSBB."
  ];
  const dive = [
    "........AA",
    ".......AAA",
    "......AASB",
    ".....BASBB",
    "....BASBB.",
    "...BSBBB..",
    "..BBBB....",
    "BBBB......",
    "BB........"
  ];
  const farLow = [
    ".......BB",
    "....BBBBB",
    ".BBBSSBBB",
    "BBBBBBBBB"
  ];
  const farMid = [
    "BBB......",
    ".BBBBB...",
    "...BBBBB.",
    "....BSSBB",
    ".....BBBB",
    "......BBB"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const beat = t < 24 ? (1 - Math.cos(t * Math.PI / 6)) / 2 : 0;
    const y = Math.round(.55 * Math.sin(t * Math.PI / 24) - beat * .34);
    const phase = Math.round(beat * 4);
    const distant = phase < 1 ? far : phase < 3 ? farMid : farLow;
    paint(distant, 4, 1 + Math.round(5 * beat) + y);
    paint(body, 0, 7 + y);
    const near = [wing, hover, sweep, dive, dive][phase];
    const top = [2, 5, 8, 7, 8][phase];
    if (phase === 3) {
      wave(near, 1, top + y, i => -Math.max(0, 9 - i) * .27);
    } else paint(near, 1, top + y);
    return canvas;
  };
})();
return falcon_8bit;
},
function(){
const horseshoecrab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#603939", k: "#895646", y: "#b57652", D: "#403047",
    O: "#d49058", K: "#271821", W: "#fffcf5", j: "#38232d"
  };
  const hind = [
    "...H.H..",
    ".H.kkk..",
    "..kyyykk",
    ".HkyDDkk",
    "HHyyyykk",
    "..kyDDkk",
    ".HkkkyH.",
    "...HHHH.",
    "..H..H.."
  ];
  const shell = [
    "Hkkkk....",
    ".Hyyyyk..",
    "..HyyOOk.",
    "..HkyKWyH",
    "..Hkkkkkk",
    "..Hyykkkk",
    "..Hkkkkkk",
    "..HkkKkkH",
    ".HkkkkkH.",
    "HkkkkHH..",
    "HHHH....."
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const tip = 8 - Math.round(1.15 * Math.sin(a));
    line(0, tip, 7, 8, "j");
    dot(4, 8, "O", 3);
    for (let j = 0; j < 4; j++) {
      const p = a * 3 - j * 1.5;
      const x = 6 + Math.round(2 * j + .62 * Math.cos(p));
      const y = 12 + Math.round(.75 * Math.sin(p) + j * .27);
      dot(x, y - 1, "H", 1, 2);
      dot(x + 1, y, "y");
    }
    paint(hind, 5, 4);
    paint(shell, 8, 3 + Math.round(.53 * Math.sin(3 * a)));
    return canvas;
  };
})();
return horseshoecrab_8bit;
}
]);
