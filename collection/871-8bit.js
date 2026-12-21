window.pixelBatch("871-8bit",[
function(){
const apple_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", R: "#f62e36", E: "#b70a2b", U: "#59bc2e",
    L: "#b6eb44", N: "#237942", W: "#fffefd"
  };
  const apple = [
    ".....HH........",
    "......HH.......",
    "......HH.......",
    "..RRRREHERRRR..",
    ".RRRRRRHRRRRRR.",
    "RRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRE",
    "RRRRRRRRRRRRRRE",
    ".RRRRRRRRRRRRE.",
    ".RRRRRRRRRRRRE.",
    "..RRRRRRRRRRE..",
    "...RRRREEEEE...",
    "....EEE.EEE...."
  ];
  const leaf = [
    "...UUUU",
    ".UUULUU",
    ".UUUUN.",
    "NNNN..."
  ];
  const shine = [
    ".WW",
    "WW.",
    "W.."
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
    const sway = Math.sin(t * Math.PI / 30);
    paint(apple, 1, 2);
    leaf.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(8 + i, 1 + j + Math.round(i * .13 * sway), row[i]);
      }
    });
    paint(shine, 4 + Math.round(sway), 7 + Math.round(.65 * Math.sin(t * Math.PI / 15)));
    return canvas;
  };
})();
return apple_8bit;
},
function(){
const banana_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#5c3023", G: "#ffcf25", Y: "#ffeb68", F: "#fff4b3",
    T: "#e48d10", W: "#fffefd"
  };
  const banana = [
    "............HH..",
    "...........HHH..",
    "............GG..",
    "............YG..",
    "............YGG.",
    "...........FYGGG",
    "..........FFYGGG",
    ".........FFYYGGG",
    "........FFYYGGGG",
    "......FFYYYGGGGT",
    "...FFFYYYGGGGGT.",
    "HHFFYYYGGGGGGT..",
    "HHYGGGGGGGGTT...",
    "..TTGGGGTTT.....",
    ".....TTTT......."
  ];
  const gloss = [
    "...F",
    "..FW",
    "FF.."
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
    const s = Math.sin(t * Math.PI / 30);
    bend(banana, 0, 1, j => (7 - j) * .085 * s + .48);
    paint(gloss, 7 + Math.round(s), 7 - Math.round(s));
    return canvas;
  };
})();
return banana_8bit;
},
function(){
const mandarin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ff9211", G: "#ffb61f", o: "#ef650a", Y: "#ffdb61",
    U: "#4db349", N: "#237942"
  };
  const orange = [
    ".....TTTTT.....",
    "...TTTTTTTTT...",
    "..TGGGTTTTTTT..",
    ".TGGTTTTTTTTTT.",
    "TTGTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTT",
    "oTTTTTTTTTTTTTo",
    ".oTTTTTTTTTTTo.",
    "..ooTTTTTTToo..",
    "....ooooooo...."
  ];
  const dimples = [
    "..Y....G..",
    ".........o",
    ".o..G.....",
    "......o...",
    "..Y......o",
    ".......o.."
  ];
  const stem = [
    "...U...",
    "NNUNUUU",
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wave = Math.sin(t * Math.PI / 36);
    const dx = Math.round(.83 * wave);
    paint(orange, 1 + dx, 3);
    bend(dimples, 3 + dx, 7, j => .2 * wave * (2 - j));
    paint(stem, 5 + dx + Math.round(.82 * wave), 2);
    return canvas;
  };
})();
return mandarin_8bit;
},
function(){
const strawberry_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fb3447", Y: "#ffdc65", E: "#c92240", N: "#237942",
    U: "#4db349", L: "#adec55", W: "#fffefd"
  };
  const berry = [
    "...RRRRRRRRR...",
    ".RRRRRRRRRRRRR.",
    "RRRRRRRYRRRYRRR",
    "RRRRRRRRRRRRRRE",
    "RRYRRYRRRYRRYYE",
    "RRRRRRRRRRRRREE",
    ".RRRYRRYRRRYRE.",
    "..RRRRRRRRRRE..",
    "..RRRYRRRYREE..",
    "...RRRRRRREE...",
    "....RRRYREE....",
    ".....RRREE.....",
    "......REE......"
  ];
  const top = [
    ".......N......",
    "..UU..UN..UU..",
    "...LLUUUUUU...",
    "..UUUNUNNNNUU.",
    "UU...LUN...NNN",
    ".....UN......."
  ];
  const raised = [
    "......NN.....",
    ".UU...NU...U.",
    "..UU..NU..UU.",
    "...LLUUUUUU..",
    "..UUNNUNNNUU.",
    ".N...LUN..NNN",
    ".....UN......"
  ];
  const glint = [
    ".WW",
    "W.."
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
    const t = frame % 54;
    const lift = pulse(t, 8, 13, 15, 25);
    paint(berry, 1, 4);
    if (lift > .5) paint(raised, 2, 0);
    else paint(top, 1, 1);
    paint(glint, 4 + Math.round(Math.sin(t * Math.PI / 27)), 6 - Math.round(lift));
    return canvas;
  };
})();
return strawberry_8bit;
},
function(){
const grapes_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#a0d335", N: "#237942", h: "#9346d9", i: "#c78bff",
    g: "#6525a8", f: "#431960", W: "#fffefd"
  };
  const vine = [
    "........LL",
    "LLL..LLLLN",
    ".NLLLLN...",
    "....LN....",
    "....LN...."
  ];
  const grape = [
    ".hhh.",
    "hihhg",
    "hhhhg",
    "ghhgg",
    ".ggg."
  ];
  const shadow = [
    ".ggg.",
    "ghhhg",
    "ghhhg",
    "fhhgg",
    ".fff."
  ];
  const front = [
    ".hhh.",
    "hWihh",
    "hhhhg",
    "ghhhg",
    ".ggg."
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
    const wave = t * Math.PI / 30;
    const sway = i => Math.round((.57 + .22 * i) * Math.sin(wave - i * .67));
    paint(vine, 3, 0);
    dot(5, 3, "g", 5);
    dot(5, 7, "g", 7);
    paint(grape, 6 + sway(3), 12);
    paint(shadow, 8 + sway(2), 9);
    paint(front, 4 + sway(2), 10 + Math.round(.6 * Math.sin(wave)));
    paint(grape, 2 + sway(1), 7);
    paint(front, 10 + sway(1), 6);
    paint(front, 6 + sway(1), 7 + Math.round(.6 * Math.cos(wave)));
    paint(shadow, 6, 3);
    paint(grape, 11 + sway(0), 2);
    paint(grape, 1 + sway(0), 3);
    paint(front, 6 + sway(0), 4);
    return canvas;
  };
})();
return grapes_8bit;
},
function(){
const carrot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ff901f", G: "#ffb932", O: "#d95d10", o: "#f66a13",
    U: "#62bf29", N: "#237942", L: "#b1e947"
  };
  const root = [
    "...TTTT.....",
    "..TGGGTT....",
    ".TGTTTTTT...",
    "TGTTTTGTT...",
    "TTTTTOTTTT..",
    "oTTTTTTTTT..",
    "ooTTTTTTTTT.",
    ".ooOTTTTOoT.",
    "..ooTTTTTTT.",
    "....ooTTTTTT",
    "......ooooTT",
    ".........ooT"
  ];
  const leaves = [
    "...U...N",
    "..LUU.LN",
    "...LUUNU",
    "LL..UUN.",
    ".UUUUNN.",
    "..NNNN..",
    "....NN.."
  ];
  const sprig = [
    ".UUU.",
    "LLNNU"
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
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    const x = Math.round(sway * .9);
    const y = Math.round(-sway * .8);
    bend(root, 4, 4, j => (6 - j) * .113 * sway);
    bend(leaves, 2 + x, 1 + y, j => (5 - j) * Math.sin(t * Math.PI / 14 - .5) * .18);
    paint(sprig, 1 + x, 6 + y - Math.round(.65 * sway));
    return canvas;
  };
})();
return carrot_8bit;
},
function(){
const potato_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e3aa62", I: "#f6cb84", O: "#c68948", J: "#9a582c"
  };
  const potato = [
    ".......TTTTT...",
    ".....TTIIIITT..",
    "...TTIIITTTOTT.",
    "..TIIITTTTTTTT.",
    ".TITTTTOTTITTTT",
    "TITTTTJJTTTTTTT",
    "TTTTTTTTTTTTTTO",
    "TTOTTTTTTTTJTOO",
    "OTTTTTTTOOOOOO.",
    ".OOOOTTTOOOO...",
    "..OOOOOOOO.....",
    "....OOOO......."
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
    const t = frame % 64;
    const roll = pulse(t, 6, 19, 23, 38) - .49 * pulse(t, 30, 39, 41, 53);
    bend(potato, 1, 3 - Math.round(roll), j => (10 - j) * .107 * roll);
    return canvas;
  };
})();
return potato_8bit;
},
function(){
const tomato_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f32a2d", P: "#ff8471", E: "#c41824", U: "#3a9c31",
    N: "#0f652c"
  };
  const fruit = [
    "...RRR.....RRR...",
    "..RRRRRRRRRRRRR..",
    ".RRRRRRRRRRRRRRR.",
    ".RRPPRRRRRRRRRRR.",
    "RRPPRRRRRRRRRRRRR",
    "RRPRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRRR",
    "ERRRRRRRRRRRRRRRE",
    ".ERRRRRRRRRRRRRE.",
    "..ERRRRRRRRRRRE..",
    "...ERRRRRRRRRE...",
    ".....EEEEEEE....."
  ];
  const crown = [
    "......U.....",
    ".....NU.....",
    "NN...NN...NN",
    "..NNUUUNNN..",
    "...NNNNN....",
    "..NN.N..NN..",
    ".N...N....N."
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
    const t = frame % 52;
    const hop = pulse(t, 9, 15, 16, 22);
    const rebound = pulse(t, 19, 22, 23, 28);
    const y = -Math.round(1.62 * hop);
    stretch(fruit, 8, 12, 1, 1 - .076 * rebound, 8, 17 + y);
    const delay = pulse(t, 15, 19, 21, 26);
    paint(crown, 3, 2 + y + Math.round(.72 * rebound - .72 * delay));
    return canvas;
  };
})();
return tomato_8bit;
},
function(){
const bread_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f6a33c", F: "#fff3cf", W: "#fffce9", O: "#d9802c",
    I: "#ffe29b"
  };
  const slice = [
    ".....TTTTT.....",
    "..TTTTTTTTTTT..",
    ".TTFFFFFFFFFTT.",
    "TTFFFFFFFFFFFTT",
    "TFFWFFFFFFFFFFT",
    "TFFFWFFFFFFFFFT",
    "OTFFFFFFFFFFFTO",
    ".OOFFFFFFFFFOO.",
    "..OFFFFFFFFFO..",
    "..OFFFFFFFFFO..",
    "..OFFFFFFFFFO..",
    "..OFFIFFFFFFO..",
    "..OFFFFFFFFFO..",
    "..OFIFFFFIFFO..",
    "..OFFFFFFFFFO..",
    "..OOOOOOOOOOO.."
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
    const compress = pulse(t, 5, 13, 15, 23);
    const spring = pulse(t, 15, 22, 24, 32);
    const delta = compress * .083 - spring * .032;
    stretch(slice, 7, 16, 1 + .64 * delta, 1 - delta, 8, 17);
    return canvas;
  };
})();
return bread_8bit;
},
function(){
const egg_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff8ec", W: "#ffffff", C: "#e9e3e6", A: "#cbc7d6"
  };
  const egg = [
    ".....FFF.....",
    "....FFFFF....",
    "...FFFFFFF...",
    "..FFFFFFFFF..",
    "..FWWFFFFFF..",
    ".FWWFFFFFFFF.",
    ".FWFFFFFFFFF.",
    ".FWFFFFFFFFF.",
    "FFFFFFFFFFFFC",
    "FFFFFFFFFFFFC",
    "FFFFFFFFFFFFC",
    "CFFFFFFFFFFFC",
    ".CFFFFFFFFFC.",
    ".CCFFFFFFFCC.",
    "..CCFFFFCCC..",
    "...ACCCCCA...",
    ".....AAA....."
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
    const lean = pulse(t, 3, 11, 12, 20) - .84 * pulse(t, 12, 21, 22, 29)
      + .52 * pulse(t, 22, 29, 30, 37) - .34 * pulse(t, 30, 37, 38, 45);
    const swing = Math.round(2 * lean);
    bend(egg, 2, 0, j => {
      const steps = [1, 2, 3, 5, 8].filter(cut => j < cut).length;
      return swing * steps / 5;
    });
    return canvas;
  };
})();
return egg_8bit;
}
]);
