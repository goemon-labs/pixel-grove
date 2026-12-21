window.pixelBatch("951-8bit",[
function(){
const broccoli_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#77b643", N: "#146132", L: "#b3dc63", O: "#52b33b",
    G: "#258e3c"
  };
  const stem = [
    ".....UUU.....",
    "NU...ULU...UN",
    "NUU..ULU..UUN",
    ".NUUUULUUUUN.",
    "..NUULLUUUN..",
    "...NULLLUU...",
    "....LLLLU....",
    "....LLLLU....",
    "....LLUUN....",
    "....LLLLU....",
    "....UUUUU...."
  ];
  const crown = [
    "..OO.OO..",
    ".OOOOOOO.",
    "GOOGGOOOG",
    "GGGGGGGGG",
    ".NGGGGGN.",
    "..NNNNN.."
  ];
  const leftBud = [
    ".OO.O.",
    "OOGGGO",
    "GGOGGG",
    "GGGGNG",
    ".NGNN.",
    "..NN.."
  ];
  const rightBud = [
    "..OOO..",
    ".OOGOOG",
    "GOGGGGG",
    "GGGGGN.",
    ".NGNNN.",
    "..NN..."
  ];
  const bud = [
    "..OOO.O..",
    ".OOOOOOO.",
    "GOOGOGOGG",
    "GGGGGGGGG",
    "NGGNGGGNN",
    ".NNNGNNN.",
    "...NNN..."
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
    const a = t * Math.PI / 32;
    const weight = (y, phase) => (12 - y) * .081 * Math.sin(a + phase);
    bend(stem, 2, 6, j => Math.max(0, 6 - j) * .083 * Math.sin(a));
    bend(crown, 4, 0, j => weight(j, -.32));
    bend(leftBud, 2, 2, j => weight(j + 2, .25));
    bend(rightBud, 8, 2, j => weight(j + 2, -.2));
    bend(leftBud, 1, 4, j => weight(j + 4, .5));
    bend(rightBud, 9, 4, j => weight(j + 4, 0));
    bend(bud, 4, 3 + Math.round(.56 * Math.cos(a)), j => weight(j + 3, .2));
    return canvas;
  };
})();
return broccoli_8bit;
},
function(){
const pumpkin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#2d9b46", N: "#105132", O: "#95712e", L: "#7dd150",
    T: "#daa44e"
  };
  const squash = [
    "...UUNUOOUNUU..",
    "..ULULNNNULUL..",
    ".UULLULUUULULU.",
    "UUNULNLUULUNULU",
    "ULNULNLUULUNULN",
    "ULNULNLUULUNUUN",
    "UNNULNUUULUNUUN",
    ".NNUUNUUUUNUUN.",
    ".NNNUUNUUNUUNN.",
    "...NNNUUUNNN...",
    ".....NNNNN....."
  ];
  const stem = [
    "..TT",
    ".TOO",
    ".TO.",
    "OOO."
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
    const roll = pulse(t, 4, 12, 15, 22) - .8 * pulse(t, 17, 25, 27, 35) + .36 * pulse(t, 31, 38, 39, 46);
    const dx = Math.round(roll * .89);
    bend(stem, 7 + dx, 1, j => (3 - j) * roll * .24);
    bend(squash, 1 + dx, 4, j => (3 - j) * .13 * roll);
    return canvas;
  };
})();
return pumpkin_8bit;
},
function(){
const corn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdf30", G: "#ffb608", U: "#59b62f", L: "#99dc40",
    N: "#208336", W: "#fffefd"
  };
  const kernels = [
    "...YYY...",
    "..YGYGY..",
    ".YGGYGGG.",
    ".GYYGYYG.",
    "GGYGGYGGG",
    "YYGYYGYYG",
    "GGGYGGYGG",
    "GYYGYYGYG",
    "GYGGYGGGG",
    "GYGYYGYYG",
    ".GGGYGGG.",
    ".GYYGYYG.",
    "..GGYGG..",
    "...GGG..."
  ];
  const left = [
    "U........",
    "LUU......",
    ".LLU.....",
    ".ULLU....",
    ".ULLLU...",
    "..ULLU...",
    "..ULLLU..",
    "...ULLLU.",
    "....ULLUU",
    ".....UNNN"
  ];
  const right = [
    "......N",
    ".....UN",
    ".....UN",
    "....UUN",
    "...ULUN",
    "..ULUU.",
    "..LLUN.",
    ".LLUUN.",
    ".LUUN..",
    "ULUN...",
    "UUN....",
    "NN....."
  ];
  const end = [
    "NUNUN",
    ".LLU.",
    ".UU.."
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
    const phase = t * Math.PI / 30;
    paint(kernels, 4, 0);
    if (t < 29) {
      const y = t * .47;
      kernels.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "Y" && Math.abs(y - j - (i - 4) * .3) < .48) dot(i + 4, j, "W");
        }
      });
    }
    bend(left, 1, 5, j => (9 - j) * .102 * Math.sin(phase));
    bend(right, 9, 3, j => (11 - j) * .081 * Math.sin(phase - 1.4));
    paint(end, 6, 14);
    return canvas;
  };
})();
return corn_8bit;
},
function(){
const cheese_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdf39", T: "#f99c10", I: "#ffec73", O: "#db7011",
    G: "#ffbe14"
  };
  const wedge = [
    "....YYY.........",
    "..YYYYYYYY......",
    ".YYYTTTYYYYYY...",
    "YYIYYOOYYYTTYYY.",
    "YIIIIYYYYYYYYYYY",
    "IIIIIIIIIIIIIIII",
    "GGGGGGOGGGGOOGGG",
    "GGGOOGGGGGOOOTGG",
    "GGOOTTGGGGGTTGGG",
    "GGGTTGGGOTGGGGOG",
    "GGGGGGGGGTGGGGGG",
    ".TTTTTTTTTTTTTT."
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
    const squash = pulse(t, 0, 4, 5, 8) - .5 * pulse(t, 6, 8, 10, 12) + 1.15 * pulse(t, 14, 16, 17, 20) - .35 * pulse(t, 18, 21, 22, 27);
    const jump = t >= 6 && t <= 16 ? Math.round(1.5 * Math.sin((t - 6) * Math.PI / 10)) : 0;
    stretch(wedge, 8, 11, 1 + .04 * squash, 1 - .105 * squash, 8, 14 - jump);
    return canvas;
  };
})();
return cheese_8bit;
},
function(){
const rawmeat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff1d8", R: "#f33249", P: "#ff8791", I: "#ffd2b7",
    E: "#ad1233", W: "#fffefd"
  };
  const cut = [
    "........FFFFF....",
    "......FFRRRRRFF..",
    ".....FRRRPPRRRRF.",
    "..FFFRRRPRRRRRRRF",
    ".FRRRIIIRRRRRRRRF",
    "FRRRRPIIIPRRRRREF",
    "FRRRRPRRRRRRRREII",
    "FRRRRRRFFRRRRIIPR",
    "IFFRRRFIIFIIIIPRE",
    "EPIFFFIPPPEEEEERE",
    ".ERPPPRREEEEEEEE.",
    ".EERRREEEE..EEE..",
    "...EEEE.........."
  ];
  const shine = [
    "........WW",
    ".......W..",
    "..........",
    ".WW.......",
    "W........."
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
    paint(cut, 0, 2);
    paint(shine, 3 + Math.round(.74 * Math.sin(phase)), 4 + Math.round(.65 * Math.cos(phase)));
    return canvas;
  };
})();
return rawmeat_8bit;
},
function(){
const milk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4dbaf9", C: "#dfeef7", b: "#134ca3", A: "#aec7e8",
    W: "#fffefd", S: "#7795be", B: "#42557c", D: "#453049"
  };
  const carton = [
    "..dddddddd..",
    ".ddCdddddbb.",
    ".ddCddddbbb.",
    "ddCdddddbbbb",
    "bbbbbbbbAAAA",
    "WWWWWWWWAAAA",
    "WWWWWWWWAAAA",
    "WWWWWWWWAAAA",
    "WWWWWWWWAAAA",
    "WWWWWWWWAAAA",
    "WWWWWWWWAAAA",
    "WWWWWWWWbbbb",
    "CCCCCCCCbbbb",
    "ddddddddbbbb",
    "ddddddddbb..",
    "bbbbbbbb...."
  ];
  const seal = [
    "WWWWWWWW",
    "CCCCCCCC"
  ];
  const closed = [
    ".W..",
    ".WC.",
    ".WSA",
    "WSSA",
    "SA.."
  ];
  const open = [
    "..CCCCCC",
    ".BBBBBD.",
    ".BCCCC..",
    "WWSAC...",
    "WCC.....",
    "S......."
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
    const t = frame % 64;
    const unfolding = pulse(t, 7, 16, 32, 43);
    paint(carton, 1, 1);
    paint(seal, 3, 0);
    if (unfolding < .45) stretch(closed, 0, 3, 1 + .36 * unfolding, 1, 9, 4);
    else stretch(open, 0, 4, .51 + .49 * unfolding, .69 + .31 * unfolding, 9, 4);
    return canvas;
  };
})();
return milk_8bit;
},
function(){
const rice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dae7f9", b: "#1d50af", c: "#2081e6", W: "#fffef6",
    I: "#8da2c297", F: "#f9f8f4db"
  };
  const bowl = [
    "..CCCCCCCCCCCCC..",
    ".CCCCCCCCCCCCCCC.",
    "bbbbbbbbbbbbbbbbb",
    "bcccccccccccccccb",
    ".bccWccccccccccb.",
    ".bccWccccccccccb.",
    "..bcCWccccccccb..",
    "...bcccccccccb...",
    "....bbbbbbbbb....",
    ".....bbbbbbb....."
  ];
  const rice = [
    ".....WWWWW.....",
    "...WWWWWWWWW...",
    "..WWCWWWWWCWW..",
    ".WWWWWWCWWWWWW.",
    "WWWCWWWWWWWWWCW",
    "CCWWWWWWWCWWWCC",
    "..CCCCWWCCCCC.."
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
    for (const [x, delay] of [[5, 0], [8, 14], [11, 25]]) {
      const p = (t + delay) % 32;
      if (p >= 22) continue;
      const y = 5 - Math.round(p * .19);
      const length = Math.min(3, Math.round(p / 2.8), Math.round((22 - p) / 2.8));
      for (let j = 0; j < length; j++) {
        const sway = Math.round(.81 * Math.sin(p * .24 - j * 1.16));
        dot(x + sway, y - j, j + 1 === length ? "I" : "F");
      }
    }
    paint(bowl, 0, 7);
    paint(rice, 1, 4);
    return canvas;
  };
})();
return rice_8bit;
},
function(){
const baguette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb442", O: "#d2691c", F: "#fff5bb", T: "#ec9328"
  };
  const loaf = [
    "............GGGG.",
    "..........GGGGGGO",
    ".........GGFFGGTO",
    "........GGGGFFGTO",
    ".......GGGGGGTTOO",
    "......GGFFGGGTTO.",
    ".....GGGGFFGTTO..",
    "....GGGGGGGTTO...",
    "...GGFFGGGTTO....",
    "..GGGGFFGTTO.....",
    ".GGGGGGGTTO......",
    ".GFFGGGTTO.......",
    "GGGFFGTTO........",
    "GGGGTTTO.........",
    "TGTTTOO..........",
    ".OOOO............"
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
    const t = frame % 44;
    const hit = pulse(t, 1, 7, 9, 15) - .4 * pulse(t, 11, 16, 17, 23);
    const tail = pulse(t, 5, 11, 13, 19) - .4 * pulse(t, 15, 20, 21, 27);
    loaf.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round((i < 8 ? hit : tail) * 1.2 * ((i - 8) / 8) ** 2);
        dot(i, j + 1 - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return baguette_8bit;
},
function(){
const cookie_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffce6b", G: "#f8b042", T: "#de8828", O: "#bf5f20",
    j: "#361723", H: "#632826"
  };
  const biscuit = [
    ".....IIIII.....",
    "...IIIIIIIGG...",
    "..IIIIGGGGGGG..",
    ".IIGGGGGGGGGGG.",
    ".IGGGGGGGGGGGG.",
    "IGGGGGGGGGGGGGT",
    "IGGGGGGGGGGGGGT",
    "GGGGGGGGGGGGGGT",
    "GGGGGGGGGGGGGGT",
    "TGGGGGGGGGGGGGT",
    ".TGGGGGGGGGGGT.",
    ".TTGGGGGGGGGTT.",
    "..TTTTGGGGTTT..",
    "...OTTTTTTTO...",
    ".....OOOOO....."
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
    const amount = pulse(t, 1, 12, 15, 21) - .6 * pulse(t, 17, 24, 25, 34) + .28 * pulse(t, 30, 36, 37, 44);
    const c = Math.cos(amount * .18), s = Math.sin(amount * .18);
    const dx = Math.round(amount);
    paint(biscuit, 1 + dx, 1);
    for (const [x, y, size] of [[0, -4, 2], [-4, -3, 2], [3, -3, 2], [-1, -1, 2], [-5, 1, 1], [5, 0, 1], [2, 2, 2], [-3, 3, 2], [0, 5, 1]]) {
      const u = 8 + dx + Math.round(x * c - y * s);
      const v = 7 + Math.round(y * c + x * s);
      dot(u, v, "j", size, size);
      if (size === 2) dot(u, v, "H");
    }
    return canvas;
  };
})();
return cookie_8bit;
},
function(){
const butter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff3b0", I: "#ffda6a", T: "#eca939", Y: "#ffea91",
    G: "#ffc04a", W: "#fffefd"
  };
  const block = [
    ".....FFFFFFFFFF.",
    "....FFFFIFFFFIFT",
    "...FFFFIFFFFIFTT",
    "..FFFFIFFFFIFTTT",
    ".FFFFIFFFFIFTTTT",
    "YFFFFFFFFFFTTTTT",
    "IIIIIIIIIIITTTTT",
    "IIIIIIIIIIITTTTT",
    "IIIIIIIIIIITTTTT",
    "IIIIIIIIIIITTTT.",
    "IIIIIIIIIIITT...",
    ".GGGGGGGGGG....."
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
    const t = frame % 52;
    const press = pulse(t, 3, 12, 14, 22) - .38 * pulse(t, 18, 23, 24, 31);
    const sy = 1 - .092 * press;
    stretch(block, 8, 11, 1 + .043 * press, sy, 8, 14);
    if (t < 30) {
      const x = 1 + Math.round(t * .27);
      const y = 14 - Math.round((8 - x / 9) * sy);
      dot(x, y, "W", 3);
    }
    return canvas;
  };
})();
return butter_8bit;
}
]);
