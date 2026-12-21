window.pixelBatch("1381-8bit",[
function(){
const frenchfries_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f93637", P: "#ff7470", E: "#cf1531", M: "#94122f",
    G: "#ffbb32", Y: "#ffeb72", T: "#ff9836"
  };
  const packet = [
    "RRR.........RRR",
    "RPRRR.....RRRRE",
    "RPRRRRRRRRRRRRE",
    ".RPRRRRRRRRRRE.",
    ".RPRRRRRRRRRRE.",
    ".RRRRRRRRRRRRE.",
    ".RRRRRRRRRRRRE.",
    "..RRRRRRRRRRE..",
    "..RRRRRRRRRRE..",
    "..RRRRRRRRRRE..",
    "..EEEEEEEEEEE.."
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
    dot(2, 5, "M", 13, 5);
    const chips = [
      [1, 3, 2, 2], [4, 1, 2, 1], [6, 2, 3, 1], [10, 2, 2, 0], [14, 3, 2, -2],
      [3, 5, 3, 1], [6, 4, 2, 0], [9, 5, 2, -1], [12, 4, 2, -1]
    ];
    chips.forEach(([x, y, width, tilt], i) => {
      const delay = [2, 10, 18, 25, 34, 6, 14, 22, 30][i];
      const bounce = pulse(t, delay, delay + 4, delay + 5, delay + 11);
      const top = y - Math.round((i % 2 ? 1 : 2) * bounce);
      for (let j = 0; j <= 9 - top; j++) {
        const left = x + Math.round(j * tilt / 7);
        dot(left, top + j, i % 3 ? "G" : "Y", width);
        dot(left + width - 1, top + j, "T");
        if (!j) dot(left, top, "Y", width - 1);
      }
    });
    paint(packet, 1, 6);
    return canvas;
  };
})();
return frenchfries_8bit;
},
function(){
const onionring_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf39", T: "#ef9224", F: "#fff3bc", O: "#cb6517"
  };
  const ring = [
    "......GGGGT......",
    "...TGTGTTGTTTT...",
    "..GGTTFFFFFTTGT..",
    ".TGTFF.....FFTTT.",
    ".TTF.........FTG.",
    "OTG...........GTO",
    "TTO...........TOT",
    "OGT...........GTO",
    ".OTTT.......TTGO.",
    ".OGTTGGTTGGGTTTO.",
    "..OOTTGGGGTTGTO..",
    "....OOOTTTTOO....",
    "......OOOOO......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 56;
    const wobble = Math.sin(t * Math.PI / 28);
    const sy = 1 - wobble * .1;
    stretch(ring, 8, 12, 1, sy, 8, 14);
    for (const [x, y, lag] of [[3, 3, 3], [5, 1, 7], [8, 0, 12], [12, 2, 18], [15, 6, 24], [9, 10, 32], [4, 9, 38]]) {
      const a = t - lag;
      if (a >= 0 && a < 6) dot(x, 14 + Math.round((y - 12) * sy), "F", a === 2 ? 2 : 1);
    }
    return canvas;
  };
})();
return onionring_8bit;
},
function(){
const steak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd18b", O: "#c75229", H: "#6c231f", T: "#ef8944",
    E: "#c3313a", J: "#943222", M: "#911931", F: "#fff3bc",
    Y: "#ffeb72"
  };
  const meat = [
    "..........IIIII..",
    ".......IIIOOHOII.",
    ".....IIOOHOHOHOI.",
    "..IIIOHOOOHOOOHI.",
    ".IHOOHOHOHOHOHOHI",
    "IOOHOOOHOOOHOOHII",
    "IOHOHOHOHOHOHOITE",
    "IJOOOHOOOHOOITTEE",
    "EIIOHOHOHOITTEEM.",
    "EMIIIIIITTTEEMM..",
    ".MEEEETEEEMMM....",
    "..MMEEEEMM.......",
    "....MMMM........."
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
    const t = frame % 54;
    const sizzle = pulse(t, 4, 8, 10, 16) + .55 * pulse(t, 23, 27, 28, 32) + pulse(t, 33, 36, 37, 44);
    const scale = 1 - .055 * sizzle;
    stretch(meat, 8, 9, scale, 1 - .035 * sizzle, 8, 11);
    for (const [x, y, n] of [[4, 8, 2], [6, 7, 10], [9, 5, 18], [12, 6, 24], [10, 9, 33], [6, 10, 39]]) {
      const a = pulse(t, n, n + 4, n + 5, n + 10);
      if (a) {
        const px = 8 + Math.round((x - 8) * scale);
        dot(px, y, a > .65 ? "F" : "I", 1 + Math.round(a));
        if (a === 1) dot(px + 1, y - 1, "Y");
      }
    }
    return canvas;
  };
})();
return steak_8bit;
},
function(){
const muffin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9e4120", I: "#ffd18b", F: "#fff3bc", T: "#ef8c29",
    G: "#ffaf3d", O: "#cb601e"
  };
  const paper = [
    "JJJJJJJJJJJJJ",
    "JIFJFIFJIITJJ",
    "JIFJFIFJIITJJ",
    ".IFJFIFJIITJ.",
    ".IFJFIFJIITJ.",
    "..FJFIFJIIT..",
    "..FJFIFJIIT..",
    "..JJJJJJJJJ.."
  ];
  const cap = [
    ".....TTTTT.....",
    "...TGGGGGGGT...",
    "..TGIIIGJGGGT..",
    ".TGGIGGJJJTGGG.",
    "TGGTGJJGGGGGTTT",
    "TGGGGGGGGTTTTTT",
    "OTTTTTTTTTTTTTO",
    ".OOTTTTTTTTTOO.",
    "..OOOOOOOOOOO..",
    "....JJJJJJJ...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rise = pulse(t, 4, 21, 25, 47);
    paint(paper, 2, 9);
    stretch(cap, 7, 9, 1 + .065 * rise, 1 + .16 * rise, 8, 10);
    if (rise > .16) {
      const d = Math.round(1.35 * rise);
      line(7, 5 - d, 8, 4 - 2 * d, "I");
      line(8, 4 - 2 * d, 9, 3 - 2 * d, "J");
      dot(6, 5 - d, "F");
    }
    return canvas;
  };
})();
return muffin_8bit;
},
function(){
const marshmallow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffb", F: "#fff1ed", C: "#ffd9dc", A: "#d99cae"
  };
  const mallow = [
    "....WWWWWW....",
    "..WWWWWWWWWW..",
    ".WWWFFFFFFWWW.",
    "WWFFFFFFFFFFWW",
    "WWFFFFFFFFFFWW",
    "WWWWFFFFFFWWWC",
    "CCWWWWWWWWWWCC",
    "WFFCCCCCCCCFFA",
    "WWWWWWWWWFFFFC",
    "WWWWWWWWWFFFFC",
    "WWWWWWWWFFFFFC",
    "CWWWWWWWFFFFCC",
    ".CWWWWFFFFFCA.",
    "..CCFFFFFFCA..",
    "....CCCCCC...."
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
    const prep = pulse(t, 4, 10, 11, 15);
    const hop = pulse(t, 11, 19, 19, 27);
    const squash = prep + .83 * pulse(t, 25, 28, 29, 34) - .28 * pulse(t, 32, 36, 37, 43);
    const air = 1 - (1 - hop) ** 2;
    const sy = 1 - .22 * squash + .025 * hop;
    const sx = 1 + .15 * squash - .05 * hop;
    stretch(mallow, 7, 14, sx, sy, 8, 16 - Math.round(1.55 * air));
    return canvas;
  };
})();
return marshmallow_8bit;
},
function(){
const wrappedcandy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", W: "#fffffb", E: "#cd1737",
    u: "#ffbed9a0", C: "#ffbfd2"
  };
  const sweet = [
    "...RRR...",
    ".RRPPPRR.",
    ".RWWRRRR.",
    "RRWRRRRRR",
    "RRRRRRRRR",
    "RRRRRRRRE",
    ".RRRRRRE.",
    ".ERRRREE.",
    "...EEE..."
  ];
  const left = [
    "u...",
    "uu..",
    "uWC.",
    "CuWW",
    "PPPP",
    "uCC.",
    "uu..",
    "u..."
  ];
  const right = [
    "...u",
    "..uu",
    ".WWu",
    "WWuC",
    "PPPP",
    ".CCu",
    "..uu",
    "...u"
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
    const t = frame % 48;
    const angle = Math.sin(t * Math.PI / 24);
    const flutter = Math.sin(t * Math.PI / 24 - .7);
    for (const part of [left, right]) {
      part.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part === left ? i : i + 13;
          const side = part === left ? 4 : 12;
          dot(x, 4 + j - Math.round((x - side) * flutter * .31), row[i]);
        }
      });
    }
    bend(sweet, 4, 4, j => (4 - j) * .18 * angle);
    dot(3, 7, "P", 1, 3);
    dot(13, 7, "P", 1, 3);
    return canvas;
  };
})();
return wrappedcandy_8bit;
},
function(){
const ricecracker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e68b38", I: "#feb554", O: "#c76520", J: "#99421a",
    F: "#ffe1a1"
  };
  const senbei = [
    "......TTTTT......",
    "...TTTTTTTTTT....",
    "..TTIITOOTTOTT...",
    ".TOOIIIIIITTOOTT.",
    ".TIITOOIITTIIITT.",
    "TOIIIIIITOOIIITTT",
    "TTTTOOIIITIITOOTT",
    "TOOIIITTTIIIIITOT",
    ".TIIIIOOITTOIIOT.",
    ".OOTTTIITIIITTTO.",
    "..OOOTTTOOTTTOO..",
    "....JOOOOOOOJ....",
    ".....JJJJJJJ....."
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
    const t = frame % 64;
    const wobble = Math.sin(t * Math.PI / 32);
    const sy = 1 + .085 * wobble;
    stretch(senbei, 8, 11, 1, sy, 8, 13);
    for (const [x, y, start] of [[2, 4, 7], [5, 2, 14], [6, 4, 20], [9, 2, 29], [12, 4, 36], [6, 7, 18], [11, 8, 33], [13, 6, 38]]) {
      const a = pulse(t, start - 4, start + 1, start + 2, start + 8);
      if (a > 0) dot(x, 13 + Math.round((y - 11) * sy), a > .6 ? "F" : "I", 1 + Math.round(.6 * a));
    }
    return canvas;
  };
})();
return ricecracker_8bit;
},
function(){
const dorayaki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd18b", F: "#fff3bc", O: "#c75e23", T: "#db7623",
    j: "#431527", H: "#672037", G: "#ef9531"
  };
  const base = [
    "....IIIIIIIII....",
    "..FFFFFFFFFFFFF..",
    ".FFFFFFFFFFFFFFF.",
    "IFFFFFFFFFFFFFFFI",
    "IFFFFFFFFFFFFFFFI",
    ".IFFFFFFFFFFFFFI.",
    "..OOTTTTTTTTTOO..",
    "....OOOOOOOOO...."
  ];
  const filling = [
    "....jjjjjjjjj...",
    "..jjjjjjjjjjjjj.",
    ".jjjjjjjjjjjjjjj",
    ".jHHjjjjjjjjjjHj",
    ".jjjHjjjjjHHjjjj",
    "..HHjjjjjjjjjHH.",
    "....HHHHHHHHH..."
  ];
  const top = [
    ".....GGGGGGG.....",
    "...GGGGGGGGGTT...",
    ".GGGIIGGTTTTTTTT.",
    "TTGGGTTTTTTTTTTTT",
    "OTTTTTTTTTTTTTTTO",
    "IOOTTTTTTTTTTTOOI",
    ".IIOOOOOOOOOOOII.",
    "...IIIIIIIIIII..."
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
    const t = frame % 56;
    const bounce = pulse(t, 5, 14, 18, 27) + .5 * pulse(t, 27, 31, 32, 38);
    paint(base, 0, 7);
    stretch(filling, 8, 7, 1, 1 + .22 * bounce, 8, 13);
    paint(top, 0, 3 - Math.round(1.65 * bounce));
    return canvas;
  };
})();
return dorayaki_8bit;
},
function(){
const castella_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#8c3214", G: "#ffb82d", Y: "#ffdf59", F: "#fff3bc",
    I: "#ffe77d", T: "#df781a"
  };
  const sponge = [
    "..........JJJ...",
    ".......JJJJJJJJ.",
    "....JJJJJJJJJJJJ",
    ".JJJJJJJJJJJJJJJ",
    "JJJJJJJJJJJJJGGG",
    "JJJJJJJJJJJYYYYG",
    "FFJJJJJJYYYYYYYG",
    "FFFIJYYYYYYYGTYG",
    "FFIIGYYYYYYYYYYG",
    "YFFIGYYGYYYGGGGG",
    "YYFIGYYYYGGGGJJJ",
    "GYIIGYYGGGJJJ...",
    "JJYYGYGJJJ......",
    "..JJJJJ........."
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
    const t = frame % 56;
    const squash = pulse(t, 6, 14, 16, 23) - .4 * pulse(t, 22, 26, 27, 34) + .2 * pulse(t, 32, 37, 38, 44);
    stretch(sponge, 8, 13, 1 + .057 * squash, 1 - .135 * squash, 8, 15);
    return canvas;
  };
})();
return castella_8bit;
},
function(){
const baumkuchen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#cb6019", T: "#eb8427", J: "#9d391a", I: "#ffe391",
    G: "#ffbd52", F: "#fff3bc", Y: "#ffeb72"
  };
  const loaf = [
    "OOOOO.......OOOOO",
    "OOOOO.......OOOOO",
    "OOOOOO.....OOOOOO",
    "OOOOOOO...OOOOOOO",
    "OTTTTOOOOOOOOOOJO",
    "OTTTTOOOOOOOOOOJO",
    "OTTTTOOOOOOOOOOJO",
    ".JTTTTOOOOOOOOJJ.",
    "..JJOOOOOOOOOJJ..",
    "....JJJJJJJJJ...."
  ];
  const rings = [
    ".....IIIIIII.....",
    "...IIOOOOOOOII...",
    "..IOOIIIIIIIOOI..",
    ".IOIIOOOOOOOIIOI.",
    "IGIOIIJ...JIIOIGI",
    "IGIOIIJ...JIIOIGI",
    ".IOIIOOOOOOOIIOI.",
    "..IOOIIIIIIIOOI..",
    "...IIOOOOOOOII...",
    ".....IIIIIII....."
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
    const t = frame % 60;
    const turn = Math.sin(t * Math.PI / 30);
    const sy = 1 + turn * .115;
    paint(loaf, 0, 6);
    stretch(rings, 8, 6, 1, sy, 8, 8);
    const x = 4 + Math.round(turn), y = 8 + Math.round(-4.35 * sy);
    dot(x, y, "F", 2);
    dot(x + 1, y - 1, "Y");
    return canvas;
  };
})();
return baumkuchen_8bit;
}
]);
