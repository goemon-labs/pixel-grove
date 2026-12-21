window.pixelBatch("941-8bit",[
function(){
const lemon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffde13", I: "#fff154", W: "#fffefd", G: "#ffb90d"
  };
  const peel = [
    ".....YYYYY.....",
    "...YYYYYYYYY...",
    "..YYIWWYYYYYY..",
    "..YIWYYYYYGYY..",
    ".GYYIYYYYYYYYG.",
    "GGYYYYYYYGYYYYY",
    "GGYYYGYYYYYYGGG",
    "..YYYYYYYYYYY..",
    "..YYYYYYYYGYG..",
    "...GGYYYYYGG...",
    ".....GGGGG....."
  ];
  const down = [
    "....YYYYY......",
    "...YYYYYYYY....",
    "..YYIWWYYYYY...",
    ".GYIWYYYYYGYY..",
    "GGYYIYYYYYYYY..",
    "GGYYYYYYYGYYYY.",
    "..YYYGYYYYYYYYY",
    "..YYYYYYYYYYGGG",
    "...YYYYYYYGYG..",
    "....GGYYYYGG...",
    "......GGGG....."
  ];
  const up = [
    "......YYYYY....",
    "....YYYYYYYY...",
    "...YYIWWYYYYY..",
    "..YYIWYYYYGYY..",
    "..YYYIYYYYYYYYY",
    ".GYYYYYYYGYYGGG",
    "GGYYYGYYYYYYY..",
    "GGYYYYYYYYYYY..",
    "..YYYYYYYGYY...",
    "...GGYYYYGG....",
    "....GGGGG......"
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
    const roll = pulse(t, 3, 11, 13, 20) - .72 * pulse(t, 14, 22, 24, 32) + .23 * pulse(t, 28, 34, 35, 42);
    const pose = roll > .39 ? down : roll < -.3 ? up : peel;
    paint(pose, 1 + Math.round(roll), 3);
    return canvas;
  };
})();
return lemon_8bit;
},
function(){
const peach_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff9c9b", I: "#ffc6ac", R: "#f86b76", F: "#ffe0c3",
    W: "#fffae8"
  };
  const peach = [
    "...PPPP..PPP...",
    "..PIIIIPRPIIP..",
    ".PIIIIIIRPIIIP.",
    "PIFIIIIIRPIIIIP",
    "PIFIIIIIRPIIIIP",
    "PIIIIIIRPIIIIIP",
    "PIIIIIIRPIIIIPP",
    "PIIIIIPRIIIIPPP",
    ".PIIIIPPIIIPPP.",
    ".PPIIIPPPPPPPR.",
    "..PPPPPPPPRRR..",
    "...RPPPPPRRR...",
    ".....RPPPR.....",
    "......RPR......",
    ".......R......."
  ];
  const shine = [
    ".WW......",
    "W.......F",
    ".......FF"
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
    const sway = Math.round(Math.sin(phase));
    paint(peach, 1 + sway, 1);
    paint(shine, 4 + sway + Math.round(.77 * Math.sin(phase - 1)), 4 + Math.round(.7 * Math.cos(phase)));
    return canvas;
  };
})();
return peach_8bit;
},
function(){
const cherry_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", N: "#2f8335", U: "#5aab33", R: "#f1193b",
    P: "#ff5a5d", E: "#bb0836", W: "#fffefd"
  };
  const stem = [
    "HH.",
    ".NU",
    ".NU",
    "..U",
    "..U",
    "..U",
    ".NU",
    ".U.",
    ".N."
  ];
  const fruit = [
    "..RRR..RRRR..",
    ".RPPRREERRPR.",
    "RPWWRRRRRRRRR",
    "RWWRRRRRRRRRR",
    "RWRRRRRRRRRRR",
    "RRRRRRRRRRRRE",
    ".RRRRRRRRPRE.",
    ".RRRRRRRRREE.",
    "..ERRRRRREE..",
    "....EEEEE...."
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
    const phase = t * Math.PI / 28;
    const sway = .175 * Math.sin(phase);
    const x = Math.round(-12 * Math.sin(sway));
    const y = Math.round(12 * (Math.cos(sway) - 1));
    paint(fruit, 2 + x, 7 + y);
    bend(stem, 7, 0, j => x * j / 8);
    return canvas;
  };
})();
return cherry_8bit;
},
function(){
const melon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#9ccc5b", I: "#dbec94", Y: "#b7dc6d", U: "#77aa49",
    N: "#3c823a", W: "#fffefd"
  };
  const melon = [
    ".....LLLLL.....",
    "...ILLYIYLLI...",
    "..LLIYILLILLU..",
    ".LYLLIYLLLILLU.",
    ".ILILYLILLLILU.",
    "ULILLYLLIIILILU",
    "UIILLILIILLILLI",
    "ULLIILIYLLLIILU",
    "UILLLILLILIILLI",
    ".ILLLLIIILLILU.",
    ".LIILIILLIILUU.",
    "..ULIULLIILUU..",
    "...UUIIUUUIU...",
    ".....UUUUU....."
  ];
  const vine = [
    "NUNNNNNUN",
    "....U....",
    "....N....",
    "....N...."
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
    const a = Math.sin(t * Math.PI / 30);
    paint(melon, 1, 3);
    bend(vine, 4, 0, j => (3 - j) * a * .3);
    if (t >= 5 && t < 38) {
      const k = 5 + (t - 5) * .71;
      melon.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "I" && Math.abs(i + j + 4 - k) <= .85) dot(i + 1, j + 3, "W");
        }
      });
    }
    return canvas;
  };
})();
return melon_8bit;
},
function(){
const kiwifruit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#daa355", U: "#75b31a", L: "#add62d", K: "#251728",
    Y: "#d3e541", F: "#fffeca", O: "#c58139", W: "#fffefd"
  };
  const slice = [
    "......TTTTT......",
    "....TTUUUUUTT....",
    "...TULLLLLLLUT...",
    "..TULLLLLLLLLUT..",
    ".TULLLLYKYLLLLUT.",
    ".TLLLKYYYYYKLLLT.",
    "TULLYYYFFFYYYLLUT",
    "TLLKYYFWWWFYYKLLT",
    "TLLLYYFWWWFYYLLLT",
    "TLLKYYFWWWFYYKLLT",
    "TULLYYYFFFYYYLLUT",
    ".TLLLKYYYYYKLLLT.",
    ".TULLLLYKYLLLLUT.",
    "..TULLLLLLLLLUT..",
    "...TTULLLLLUTT...",
    "....OTTTTTTTO....",
    "......OOOOO......"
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
    const t = frame % 52;
    paint(slice, 0, 0);
    if (t < 36) {
      for (let i = 7; i >= 0; i--) {
        const a = (t - i) * .146 - 3.2;
        const x = 8 + Math.round(5.75 * Math.cos(a));
        const y = 8 + Math.round(5.6 * Math.sin(a));
        if (i <= t && t - i < 30) dot(x, y, i < 3 ? "W" : "F");
      }
    }
    return canvas;
  };
})();
return kiwifruit_8bit;
},
function(){
const onion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c56925", T: "#e18c35", G: "#ffb952", I: "#ffda83",
    F: "#fff0ba", J: "#9f471c"
  };
  const bulb = [
    "......OOO......",
    ".....OTGTO.....",
    "....OTGGITO....",
    "..OTTTGIIITOO..",
    ".OTOTGIFIITOOT.",
    ".TOOGFIGGITOOT.",
    "OTOTGFIGGITOOTT",
    "OTOTGIGGGGTOOTT",
    "OTOTGIGGGGTOOTT",
    ".TOOTGGGGTOOTT.",
    ".OTOTTGGGTOOTO.",
    "..OTOTTTTOOTO..",
    "....OOOOOOO....",
    ".....J.J.J....."
  ];
  const skin = [
    "O..O",
    "GO.O",
    ".OGO",
    ".OTO",
    "..O."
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
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    paint(bulb, 1, 3);
    bend(skin, 6, 0, j => (4 - j) * (.2 * Math.sin(phase) + .092 * Math.sin(phase * 3)));
    return canvas;
  };
})();
return onion_8bit;
},
function(){
const cabbage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#9bda5e", Y: "#d0f087", U: "#69b844", N: "#2f8637"
  };
  const head = [
    "....LLLLL....",
    "..LLYYYYYLL..",
    ".LYYLLLUUULL.",
    "UULLUUULLLLUU",
    "ULLUULLLYYYLU",
    "ULLLLYYYLLLLU",
    "NUUUUUUULLLUN",
    "NUULLLLLLLUUN",
    ".NUULUUUUUUN.",
    ".NNUUUUUUUNN.",
    "..NNNUUUNNN..",
    "....NNNNN...."
  ];
  const right = [
    "......LUU",
    "....ULLLU",
    "...ULLYYU",
    "..ULLYLUU",
    "..LLYLULN",
    ".ULYLULNN",
    ".UYLUNNN.",
    "UYUUNNN..",
    "UNNN....."
  ];
  const left = [
    "LUU.......",
    "ULLLL.....",
    "ULLYLLL...",
    "NLLLYLLU..",
    "NULULYLLU.",
    "NULULLYLU.",
    ".NULLLLYU.",
    "..NUUULLYU",
    "...NNNUULU",
    ".....NNNNN"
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
    const open = .5 - .5 * Math.cos(t * Math.PI / 30);
    paint(head, 2, 1);
    bend(right, 7, 4 + Math.round(.82 * open), j => (8 - j) * .166 * open);
    bend(left, 1, 4 + Math.round(.65 * open), j => (9 - j) * -.125 * open);
    return canvas;
  };
})();
return cabbage_8bit;
},
function(){
const cucumber_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#56c335", U: "#15913c", N: "#086134", Y: "#afe756",
    F: "#deff92"
  };
  const fruit = [
    ".............LU",
    ".............UU",
    "..........UULNN",
    "........LLUUNUN",
    ".......LLUUUNN.",
    "......LUUUNNNN.",
    ".....LLUNNUNN..",
    "....LLUUUNNN...",
    "...LLUUNNN.....",
    "...LUUNNN......",
    "..LLUNNN.......",
    ".LLUNNN........",
    ".LUUNN.........",
    "LUUNN..........",
    "UUNNN..........",
    "NNNN...........",
    ".NN............"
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
    const a = Math.sin(t * Math.PI / 26);
    const roll = Math.round(.75 * a);
    const tilt = j => Math.round((8 - j) * .116 * a);
    bend(fruit, 1, 0, tilt);
    const lag = Math.round(.62 * Math.sin(t * Math.PI / 26 - 1));
    for (let i = 0; i < 7; i++) {
      const y = 4 + i + lag;
      const x = fruit[y].indexOf("L") + 1 + Math.max(0, roll);
      if (x > 0) dot(1 + x + tilt(y), y, i < 3 ? "Y" : "F");
    }
    return canvas;
  };
})();
return cucumber_8bit;
},
function(){
const daikon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#297c33", U: "#4ab033", L: "#93d64a", Y: "#cef78b",
    W: "#fffef4", C: "#daebe1"
  };
  const left = [
    "NN.....",
    "UUUU...",
    ".NNUUU.",
    "..NNLLU",
    ".....NU"
  ];
  const mid = [
    "NUU...",
    "NLLU..",
    ".UNLU.",
    ".UUULU",
    "..NNUL",
    "....NU"
  ];
  const right = [
    ".NUU",
    "NNUL",
    "NULU",
    "NUL.",
    "NU..",
    "U..."
  ];
  const root = [
    "..LLL........",
    ".LYYYLL......",
    "LLYYYYLL.....",
    "ULYYYLWWW....",
    ".LYLWWWWWW...",
    ".LWWWWWWWW...",
    "..CWWWWWWWW..",
    "...CCWWWWCW..",
    "....CCWWWWWW.",
    "......CCWWWW.",
    "........CCCW.",
    "...........C.",
    "............C"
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
    const t = frame % 52;
    const a = t * Math.PI / 26;
    bend(right, 6, 0, j => (5 - j) * Math.sin(a - 2.3) * .19);
    bend(left, 1, 3 + Math.round(.68 * Math.cos(a)), j => (4 - j) * Math.sin(a) * .24);
    bend(mid, 2, 0, j => (5 - j) * Math.sin(a - 1.2) * .17);
    paint(root, 4, 4);
    return canvas;
  };
})();
return daikon_8bit;
},
function(){
const eggplant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    g: "#4b2297", h: "#7440d7", a: "#281459", f: "#321443",
    i: "#b68fff", W: "#f8efff"
  };
  const fruit = [
    "...ggg........",
    ".gggghgg......",
    ".gghhhhhg.....",
    "gghhhhhhhg....",
    "gghhhhhhhgg...",
    ".gghhhhhhhgg..",
    "..gghhhhhhhgg.",
    "..ggghhhhhhhgg",
    "...ggghhhhhhgg",
    "...ggghhhhhhgg",
    "....gggghhhggg",
    "....ggggggggg.",
    ".....agggggga.",
    ".......aaaa..."
  ];
  const cap = [
    "ff.........",
    ".ggff......",
    "...gffff...",
    "..fggggfff.",
    ".fggffgg.f.",
    ".fgf..ff...",
    ".fg....f...",
    ".f........."
  ];
  const glint = [
    "iW...",
    ".WW..",
    "..Wi.",
    "....i"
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
    const t = frame % 56;
    const wave = t * Math.PI / 28;
    const sway = Math.sin(wave);
    const drift = y => (3 - y) * .071 * sway;
    const lag = Math.round(.72 * Math.cos(wave));
    bend(fruit, 2, 3, j => drift(j + 3));
    bend(cap, 1, 0, drift);
    bend(glint, 8, 6 + lag, j => drift(6 + lag + j));
    return canvas;
  };
})();
return eggplant_8bit;
}
]);
