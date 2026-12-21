window.pixelBatch("1141-8bit",[
function(){
const tofu_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#f2e2d6", I: "#fff1d9", A: "#cfbbc0"
  };
  const block = [
    "......WWW......",
    "....WWWWWWW....",
    "..WWWWWWWWWWW..",
    ".WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWW",
    "CIWWWWWWWWWWWCA",
    "CIIIWWWWWWWCAAA",
    "CIIIIIWWWCAAAAA",
    "CIIIIIIICAAAAAA",
    "CIIIIIIICAAAAAA",
    "CIIIIIIICAAAAAA",
    ".CIIIIIICAAAAA.",
    "...CIIIICAAA...",
    ".....CCCAA....."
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
    const t = frame % 48;
    const jiggle = Math.sin(t * Math.PI / 4.5) * pulse(t, 2, 5, 9, 27);
    bend(block, 1, 1, j => (13 - j) * jiggle * .123);
    return canvas;
  };
})();
return tofu_8bit;
},
function(){
const greentea_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d6f9eb", Z: "#328889", N: "#628f16", X: "#6dbbae",
    U: "#9aba21", L: "#cce83a", z: "#9de3cf", Y: "#f1ff83",
    F: "#fff2ce"
  };
  const cup = [
    ".....CCCCCCC.....",
    "..CCCZZZZZZZCCC..",
    ".CZZNNNNNNNNNZZC.",
    "CXNNUUUUUUUUUNNXC",
    "CXUUULLLLLLLUUUXC",
    "XCULLLLLLLLLLLUCX",
    ".XXZUULLLLLUUZXX.",
    ".XXXZZZZZZZZZXXX.",
    ".XzCzzzzzzzXXXXZ.",
    "..XCCzzzzzzXXXZ..",
    "..XCCzzzzzzXXXZ..",
    "..XXzzzzzzzXXXZ..",
    "...XXXzzzzzXXZ...",
    "....XXXXXXXZZ....",
    ".....ZZZZZZZ.....",
    ".....XzzzzXZ.....",
    "......ZZZZZ......"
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
    paint(cup, 0, 0);
    for (const start of [0, 8]) {
      const age = t - start;
      if (age < 2 || age >= 28) continue;
      const r = Math.round(.38 + age * .161);
      for (let x = -r; x <= r; x++) {
        const dy = Math.round(Math.sqrt(r * r - x * x) * .32);
        if (x < r * .4 || age < 17) dot(8 + x, 4 - dy, age < 20 ? "Y" : "L");
        if (x > -r * .7) dot(8 + x, 4 + dy, age < 19 ? "F" : "U");
      }
    }
    return canvas;
  };
})();
return greentea_8bit;
},
function(){
const sodacan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#99bce6", C: "#dbf1ff", S: "#6888b9", d: "#48d4fc",
    c: "#128fea", b: "#1957b7", n: "#9afaff", B: "#4a537e",
    W: "#fffef9"
  };
  const can = [
    "..AAAAAAA..",
    ".ACCCCSSSA.",
    ".SSAAAAASS.",
    "..ddccccb..",
    ".bnddccccb.",
    "bndddccccbb",
    "bnnddccccbb",
    "bnnddccccbb",
    "bnndcccccbb",
    "bnndcccccbb",
    "bnddcccccbb",
    "bnddcccccbb",
    "bndccccccbb",
    ".bddccccbb.",
    ".bbbbbbbbb.",
    "..AAAAAAA.."
  ];
  const tab = [
    ".BBB.",
    "BSSSB",
    ".BCC."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = pulse(t, 8, 17, 23, 31);
    paint(can, 3, 1);
    stretch(tab, 3, 2, 1 - .2 * lift, 1 + .58 * lift, 9, 3);
    if (lift > .2) dot(7, 2 - Math.round(lift), "B", 2);
    const light = pulse(t, 21, 26, 27, 33);
    if (light > .63) spark(11, 2);
    else if (light) dot(11, 2, "W");
    return canvas;
  };
})();
return sodacan_8bit;
},
function(){
const waterbottle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#2b88ce", W: "#fffef9", b: "#1957b7", A: "#99bce6",
    C: "#dbf1ff", d: "#58c3f8", n: "#96e9ff"
  };
  const bottle = [
    "..ccccc..",
    "..cWccb..",
    "..bbbbb..",
    "..ACCCA..",
    ".ACWWWCA.",
    "AWCCCCCCA",
    "cdddddddc",
    "cWnnnnndc",
    "cWnnnnndc",
    ".ccddccc.",
    ".cnddddc.",
    "cdddddddc",
    "cWnnnnndc",
    "cWnnnnndc",
    "cdddddddc",
    "ccccccccc",
    ".cc.c.cc."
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
    paint(bottle, 4, 0);
    for (const [start, x, r] of [[0, 8, 2], [18, 6, 1], [37, 10, 1]]) {
      const age = (t + 60 - start) % 60;
      if (age >= 40) continue;
      const y = 14 - Math.round(age * .18);
      const u = x + Math.round(Math.sin(age * .21) * .59);
      dot(u, y, "W");
      if (age > 4 && age < 36 && r === 2) {
        dot(u + 1, y, "d");
        dot(u, y - 1, "W");
      }
    }
    return canvas;
  };
})();
return waterbottle_8bit;
},
function(){
const popsicle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", T: "#ea9647", C: "#cbffff", W: "#fffef9",
    A: "#99bce6", n: "#94f6ff", d: "#54dbfa", c: "#20ade7"
  };
  const stick = [
    "ITT",
    "ITT",
    "ITT",
    "ITT",
    "ITT",
    "ITT",
    ".T."
  ];
  const drop = [
    ".C.",
    ".C.",
    "CWC",
    ".A."
  ];
  const ice = [
    "..nnnnnnn..",
    ".dnnnnnnnd.",
    "dnddddddddc",
    "dndccddccdc",
    "dndcnddcndc",
    "dndcnddcndc",
    "dndcnddcndc",
    "dndcnddcndc",
    "dndcnddcndc",
    "dddcnddcndc",
    "ddddddddddc",
    "ddddddddddc",
    ".ccccccccc."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const drip = pulse(t, 11, 27, 29, 39);
    paint(stick, 7, 10);
    if (drip > .08) stretch(drop, 1, 0, .72 + .28 * drip, drip, 11, 12);
    paint(ice, 3, 0);
    const sweep = pulse(t, 1, 9, 12, 23);
    if (sweep) {
      const x = 6 + Math.round(4 * sweep);
      dot(x, 1, "W", 2);
      if (sweep > .8) spark(11, 2);
    }
    return canvas;
  };
})();
return popsicle_8bit;
},
function(){
const acorn_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#612326", J: "#873821", O: "#c65b22", T: "#f69c34",
    W: "#fffefd", I: "#ffd071"
  };
  const acorn = [
    ".......H.....",
    "......HH.....",
    ".....HH......",
    "..HHHHHHHHH..",
    ".HJOOHOOHJHH.",
    "HJHOHHHOOHOJH",
    "HOOHJOOHOOHJH",
    "HHHHHHHHHHHHH",
    ".OTTTTTTTTOO.",
    ".OTWITTTTTOO.",
    ".OWITTTTTOOO.",
    ".OTTTTTTTOO..",
    "..OTTTTTOOO..",
    "..OOTTOOOOO..",
    "...OOOOOOO...",
    ".....JJJ.....",
    "......H......"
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
    const t = frame % 60;
    const lean = Math.sin(t * Math.PI / 30);
    bend(acorn, 2, 0, j => (16 - j) * lean * .091);
    return canvas;
  };
})();
return acorn_plain_8bit;
},
function(){
const seedling_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#187635", U: "#4ab824", L: "#9ce735", I: "#edff92"
  };
  const stalk = [
    "N..N",
    ".UN.",
    ".UN.",
    ".UN.",
    ".UN.",
    ".UN.",
    ".UN.",
    ".UN.",
    ".UN.",
    ".UN."
  ];
  const left = [
    "LLLLL...",
    "UIIILLU.",
    "UUNLLLU.",
    ".UUUNLUU",
    ".NUUNNLL",
    "...NNUUN",
    "......NN"
  ];
  const right = [
    "....LLL",
    "..LLIIL",
    ".LLLLLU",
    "LLLNUUU",
    "LLNUUN.",
    "NNUUN..",
    "NN....."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wind = Math.sin(t * Math.PI / 30);
    const arc = Math.sin((t - 5) * Math.PI / 30);
    const dx = Math.round(.79 * wind);
    bend(stalk, 7, 6, j => (9 - j) * wind * .09);
    stretch(left, 7, 6, 1, 1 + arc * .15, 8 + dx, 8);
    stretch(right, 0, 6, 1, 1 - arc * .12, 9 + dx, 7);
    return canvas;
  };
})();
return seedling_8bit;
},
function(){
const wheat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", Y: "#ffeb67", O: "#db7510", U: "#acb429",
    L: "#ddea55"
  };
  const ear = [
    "......G.....",
    "...G..G..G..",
    "...G.YG..G..",
    ".G.G.YG.GG.G",
    ".G.YGOGGYG.G",
    "..GGYGOYGGG.",
    "..GGOOGOGGG.",
    "...YYGOOYGG.",
    "...GGGOYGGO.",
    "U...OOOGOO..",
    ".LU.YYGOYG..",
    ".LLUUGOGG...",
    "..ULLUGO....",
    "...UUUG.....",
    ".....UG.....",
    "......G.....",
    "......G....."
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
    const gust = Math.sin(t * Math.PI / 32);
    bend(ear, 2, 0, j => ((16 - j) / 16) ** 2 * gust * 1.54);
    return canvas;
  };
})();
return wheat_8bit;
},
function(){
const cactus_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#38af43", L: "#97dd4c", N: "#177643", Y: "#effd87"
  };
  const left = [
    ".U....",
    "LUN...",
    "YUN...",
    "LUN...",
    "LUN...",
    "LUUUUU",
    ".ULUUN",
    "..NNNN"
  ];
  const right = [
    "....U.",
    "...LUN",
    "...LUY",
    "...LUN",
    "...YUN",
    "UUULUN",
    "NUUUN.",
    "NNNN.."
  ];
  const main = [
    "..UUU..",
    ".ULLUN.",
    "UUNLUNY",
    "UYNLUNN",
    "UUNLUYN",
    "UUNLUNN",
    "YUNLUNN",
    "UUNLYNN",
    "UUNLUNN",
    "UYNLUNN",
    "UUNLUNN",
    "UUNLUYN",
    "UUNLUNN",
    "UUNLUNN",
    "UYNLUNN",
    ".ULUUN.",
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
    const t = frame % 60;
    const open = (1 - Math.cos(t * Math.PI / 30)) / 2;
    bend(left, 1, 6, j => -open * Math.max(0, 7 - j) * .2);
    bend(right, 10, 3, j => open * Math.max(0, 7 - j) * .2);
    paint(main, 5, 0);
    return canvas;
  };
})();
return cactus_plain_8bit;
},
function(){
const diamond_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#acf7ff", C: "#d9fffc", d: "#4bd7ff", c: "#168bea",
    b: "#1545a1", W: "#fffefd"
  };
  const gem = [
    "....nnnCCCnnn....",
    "...dnndCCCcdnn...",
    "..dnndCCCCCcdnn..",
    ".dnndCCCCCCCcdnn.",
    "ncccccccccccccccn",
    ".cnnndCCnnndddcb.",
    "..cnddCCnndddcb..",
    "...cddCCnndccb...",
    "....ccdCndccb....",
    ".....cdCnccb.....",
    "......cCncb......",
    ".......ccb.......",
    "........b........"
  ];
  const left = [
    "...W.",
    "..WW.",
    ".WW..",
    "WW...",
    ".....",
    ".CCW.",
    "..CCW",
    "...CC"
  ];
  const center = [
    "..WWW..",
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    ".......",
    ".WWWCC.",
    ".WWWCC.",
    "..WWC..",
    "..WWC..",
    "...W..."
  ];
  const right = [
    "W...",
    "WW..",
    ".WW.",
    "..WW",
    "....",
    ".WW.",
    "WWC.",
    "WC.."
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
    paint(gem, 0, 2);
    [left, center, right].forEach((facet, i) => {
      const light = pulse(t, 3 + i * 6, 8 + i * 6, 9 + i * 6, 14 + i * 6);
      if (!light) return;
      const x = [1, 5, 12][i];
      facet.forEach((row, j) => {
        if (j > light * facet.length) return;
        for (let k = 0; k < row.length; k++) {
          if (gem[j][x + k] !== ".") dot(x + k, j + 2, row[k]);
        }
      });
    });
    const gleam = pulse(t, 26, 31, 32, 39);
    if (gleam) {
      const r = Math.round(2 * gleam);
      dot(4 - r, 4, "W", r * 2 + 1);
      dot(4, 4 - r, "W", 1, r * 2 + 1);
    }
    return canvas;
  };
})();
return diamond_8bit;
}
]);
