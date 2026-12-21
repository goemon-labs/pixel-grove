window.pixelBatch("1-8bit",[
function(){
const knight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#de213b", G: "#ffbf2f", A: "#a9bdd9", S: "#65799e", K: "#251728", C: "#90a9cc", W: "#fffefd"
  };
  const plumes = [
    ["..RRRRR.", ".RRRRRRR", "RRRR..RR", "RR......"],
    ["...RRRR.", ".RRRRRRR", ".RRRR.RR", "RRR.....", "R......."],
    ["....RRR.", "..RRRRRR", ".RRRR.RR", ".RRR....", "RR......", "R......."]
  ];
  const capes = [
    ["...RRRR", ".RRRRRR", "RRRRRRR", "RRRRRRR", "R..RRRR"],
    ["....RRR", "..RRRRR", ".RRRRRR", "RRRRRRR", "RRRRRRR", "RR....."],
    ["....RRR", "...RRRR", "..RRRRR", ".RRRRRR", ".RRRRRR", "RRRR...", "RR....."]
  ];
  const knight = [
    "....GG....",
    "...AAAAA..",
    "..AAAAAAA.",
    ".AAAAAAAAA",
    ".AAAGKKKKK",
    ".AAAAAAAAA",
    "..AAAASAS.",
    "...AAAAA..",
    "..GRRRRR..",
    ".AAASSAAA.",
    ".AASSGGSS.",
    "..AAAAAA..",
    "..SSS.SSS.",
    ".SSSS.SSSS"
  ];
  const blade = [
    "......C",
    ".....CC",
    "....CC.",
    "...CC..",
    "GGCC...",
    ".GGG...",
    ".AAG...",
    "G......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wind = frame % 24 * Math.PI / 12;
    paint(capes[1 + Math.round(Math.sin(wind - 2.7))], 2, 11);
    paint(plumes[1 + Math.round(Math.sin(wind - 1.05))], 2, 2);
    paint(knight, 4, 4);
    paint(blade, 11, 9);

    const t = frame % 48 - 10;
    if (t >= 0 && t < 10) {
      const step = Math.floor(t / 3);
      const x = 14 + step, y = 12 - step;
      dot(x, y, "W");
      if (t === 3 || t === 4 || t === 7) {
        dot(x - 1, y, "W");
        dot(x + 1, y, "W");
        dot(x, y - 1, "W");
        dot(x, y + 1, "W");
      }
    }
    return canvas;
  };
})();
return knight_8bit;
},
function(){
const fox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#f47a24", K: "#251728", I: "#fff0cc", T: "#b94722"
  };
  const fox = [
    ".K.....K..",
    ".KK...KK..",
    ".KFF.FFK..",
    ".FFFFFFF..",
    ".FFFFFFFF.",
    "FFFFFFFFIK",
    ".FIIFFIII.",
    "..IIIIII..",
    "..FFFFI...",
    ".FFFIIII..",
    ".FFFFII...",
    "FFFFFIT...",
    "FFFFTIT...",
    "FFFTK.K...",
    ".FFKK.KK.."
  ];
  const tail = [
    "..I....",
    "..II...",
    ".IIII..",
    ".IIII..",
    "IIIII..",
    "IFIIF..",
    "FFFIF..",
    "FFFFF..",
    ".FFFFF.",
    ".FFFFFF",
    "..FFFFF"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sway = Math.sin(frame % 32 * Math.PI / 16 - 0.8);
    tail.forEach((row, j) => {
      const dx = Math.round(sway * ([1.45, 1.25, 1, 0.7, 0.45][j] || 0));
      for (let i = 0; i < row.length; i++) dot(2 + dx + i, 7 + j, row[i]);
    });
    paint(fox, 8, 3);
    dot(13, 8, "K");
    if ([31, 32].includes(frame % 48)) dot(14, 8, "K");
    else dot(13, 7, "K");
    return canvas;
  };
})();
return fox_8bit;
},
function(){
const mushroom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", I: "#ffebba", L: "#df9044", N: "#339b42", Z: "#83ce40"
  };
  const stem = [
    "..III..",
    ".IIIII.",
    ".IIIII.",
    "IIIIIII",
    "IIIIIII",
    "IIIIIII",
    ".IIIII."
  ];
  const cap = [
    ".....RRRRR.....",
    "...RRRWWWRRR...",
    "..RRRRWWWRRRR..",
    ".RRRRRRRRRWWRR.",
    ".RWWWRRRRRWWRR.",
    "RRWWWRRWWRRRRRR",
    "RRRRRRRWWRRRRRR",
    ".RRRRRRRRRRRRR.",
    "...LLLLLLLLL..."
  ];
  const leaves = [
    "......",
    "...N..",
    "ZZ.NN.",
    ".ZZ.NN",
    "..ZZZN"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const dy = [0, 1, 1, 1, 0, -1, -1, -1, -1, -1, 0, 0, 1, 0, 0, -1, -1][t] || 0;
    paint(stem, 6, 10);
    paint(cap, 2, 3 + dy);
    paint(leaves, 2, 12);
    return canvas;
  };
})();
return mushroom_8bit;
},
function(){
const key_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb521", U: "#1487f2", T: "#4aecff", Y: "#fff28a", W: "#fffefd"
  };
  const key = [
    "...........G...",
    "..........GGG..",
    ".........GGGGG.",
    "........GGG.GGG",
    ".......GGG...GG",
    "......GGGGG....",
    "...GGGTUGGGG...",
    "..GGGUUUG..G...",
    ".GG..GUGG......",
    "GG....GGG......",
    "GG.....GG......",
    "GG.....GG......",
    ".GG...GG.......",
    "..GGGGG........",
    "...GGG........."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sweep = 2 * (t - 13);
    key.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const d = Math.abs(x - y - sweep);
        const glint = row[x] === "G" && d <= 1;
        dot(x + 2, y + 2, glint ? (d ? "Y" : "W") : row[x]);
      }
    });
    if (t >= 10 && t <= 14) {
      dot(8, 8, "W");
      if (t === 12 || t === 13) {
        dot(7, 8, "W");
        dot(9, 8, "W");
        dot(8, 7, "W");
        dot(8, 9, "W");
      }
    }
    return canvas;
  };
})();
return key_8bit;
},
function(){
const ship_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", H: "#733828", J: "#c7642b", G: "#ffbf2f", U: "#1e81e4", W: "#fffefd"
  };
  const ship = [
    ".......G.......",
    ".......H.......",
    ".......H.......",
    ".......H.......",
    ".HHHHHHHH......",
    ".UUWUUWU.W.....",
    "..UWUUWU.WW....",
    "..UWUUWU.WWW...",
    "..UWUUWU.WWWW..",
    ".UUWUUWU.WWWWW.",
    "UUWUUWUU.WWW...",
    "GG.....H......G",
    "JJGGGGGGGGGGGGJ",
    ".JJHJJHJJHJJJJ.",
    "..JJJJJJJJJJJ..",
    "...HHHHHHHHH..."
  ];
  const flags = [
    ["RRRRRR", ".RRRRR", "RR...."],
    ["RR..RR", ".RRRRR", "RRRR.."],
    ["....RR", "RRRRRR", ".RRRRR"],
    ["..RRRR", "RRRRRR", ".RR..R"]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave = frame % 36 * Math.PI / 18;
    const x = 4 + Math.round(0.65 * Math.sin(2 * wave));
    const y = 3 + Math.round(0.8 * Math.sin(wave));
    const wind = [0, 1, 2, 2, 3, 3, 0, 0, 0][Math.floor((frame % 18) / 2)];
    paint(flags[wind], x + 1, y);
    paint(ship, x, y);
    return canvas;
  };
})();
return ship_8bit;
},
function(){
const mail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#9ac5f5", I: "#ffeed1", S: "#7a87a9", R: "#e9213c"
  };
  const envelope = [
    ".TTTTTTTTTTTTT.",
    "STTTTTTTTTTTTTS",
    "ISSTTTTTTTTTSSI",
    "IIISSTTTTTSSIII",
    "IIIIISSTSSIIIII",
    "IIIIIIISIIIIIII",
    "IIIIISSISSIIIII",
    "IIISSIIIIISSIII",
    "ISSIIIIIIIIISSI",
    "SIIIIIIIIIIIIIS",
    ".IIIIIIIIIIIII."
  ];
  const seal = [
    ".R.R.",
    "RRRRR",
    "RRRRR",
    ".RRR.",
    "..R.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(envelope, 2, 4);
    const lift = [0, -1, -1, -2, -2, -1, -1, 0, 1, 0, -1, -1][frame % 32] || 0;
    paint(seal, 7, 7 + lift);
    return canvas;
  };
})();
return mail_8bit;
},
function(){
const bell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", H: "#99451f", W: "#fff28a"
  };
  const loop = [
    "GGG",
    "G.G",
    "G.G"
  ];
  const body = [
    "....GGGGG....",
    "...GGGGGGG...",
    "..GGGGGGGGG..",
    "..GGGGGGGGG..",
    "..GGGGGGGGG..",
    "..GGGGGGGGG..",
    ".GGGGGGGGGGG.",
    "GGGGGGGGGGGGG",
    "GGGGGGGGGGGGG",
    ".HHHHHHHHHHH."
  ];
  const tilted = [
    "....GGGGG......",
    "...GGGGGGG.....",
    "...GGGGGGGGG...",
    "...GGGGGGGGG...",
    "...GGGGGGGGG...",
    "...GGGGGGGGGG..",
    "...GGGGGGGGGGG.",
    "...GGGGGGGGGGGG",
    "..GGGGGGGGGGGGG",
    "..GGGGGGGGHHHH.",
    "...HHHHHHH....."
  ];
  const tongue = [
    "GGG",
    "GGG",
    ".G."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const angles = [0, 2, 5, 7, 6, 3, -2, -6, -8, -6, -2, 2, 5, 5, 3, 0, -3, -3, -2, 0, 1, 1];
    const angle = angles[t] || 0;
    const side = Math.sign(angle);
    paint(loop, 9, 3);
    if (Math.abs(angle) >= 6) {
      tilted.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) dot(10 + side * (i - 6), 6 + j, row[i]);
      });
    } else {
      body.forEach((row, j) => {
        const shift = Math.round((j + 2) * angle * Math.PI / 180);
        for (let i = 0; i < row.length; i++) dot(4 + i + shift, 6 + j, row[i]);
      });
    }
    const glint = Math.abs(angle) >= 6 ? side : 0;
    paint([".WW", "W..", "W.."], 8 + glint, 7);
    const lag = Math.round((angles[t - 1] || 0) * Math.PI / 20);
    paint(tongue, 9 + lag, 15);
    return canvas;
  };
})();
return bell_8bit;
},
function(){
const cart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", S: "#8692b2", C: "#c6d7ed", K: "#352941"
  };
  const basket = [
    "RRRR...........",
    "RRRRS..........",
    "...SSSSSSSSSSSS",
    "...S...S..S...S",
    "...SS..S..S..SS",
    "....SSSSSSSSSS.",
    "....S..S..S..S.",
    "....S..S..S.SS.",
    "....SSSSSSSSS..",
    "....S..........",
    "...SSSSSSSSSS.."
  ];
  const wheel = [
    ".KK.",
    "KCCK",
    "KCCK",
    ".KK."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = frame % 36 * Math.PI / 18;
    const x = 3 + Math.round(Math.sin(phase));
    const angle = 0.85 * Math.sin(phase);
    paint(basket, x, 3);
    for (const axle of [x + 4, x + 11]) {
      paint(wheel, axle - 1, 14);
      const step = Math.round(1.5 * Math.sin(angle));
      dot(axle + step, step < 0 ? 15 : 14, "S");
      dot(axle + 1 - step, step < 0 ? 16 : 17, "S");
    }
    return canvas;
  };
})();
return cart_8bit;
},
function(){
const heart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff3548", W: "#fffefd"
  };
  const rest = [
    "..RRR...RRR..",
    ".RRRRR.RRRRR.",
    "RRRWWRRRRRRRR",
    "RRWRRRRRRRRRR",
    "RRWRRRRRRRRRR",
    "RRRRRRRRRRRRR",
    ".RRRRRRRRRRR.",
    "..RRRRRRRRR..",
    "...RRRRRRR...",
    "....RRRRR....",
    ".....RRR.....",
    "......R......"
  ];
  const swell = [
    "..RRRR...RRRR..",
    ".RRRRRR.RRRRRR.",
    ".RRRWWRRRRRRRR.",
    "RRRWRRRRRRRRRRR",
    "RRRWRRRRRRRRRRR",
    "RRRRRRRRRRRRRRR",
    ".RRRRRRRRRRRRR.",
    "..RRRRRRRRRRR..",
    "...RRRRRRRRR...",
    "....RRRRRRR....",
    ".....RRRRR.....",
    "......RRR......",
    ".......R......."
  ];
  const beat = [
    "..RRRR...RRRR..",
    ".RRRRRR.RRRRRR.",
    "RRRWWRRRRRRRRRR",
    "RRWRRRRRRRRRRRR",
    "RRWRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRR",
    ".RRRRRRRRRRRRR.",
    "..RRRRRRRRRRR..",
    "...RRRRRRRRR...",
    "....RRRRRRR....",
    ".....RRRRR.....",
    "......RRR......",
    ".......R......."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pulse = [0, 1, 2, 2, 1, 0, 0, 1, 1][frame % 24] || 0;
    if (pulse === 2) paint(beat, 2, 2);
    else if (pulse === 1) paint(swell, 2, 3);
    else paint(rest, 3, 3);
    return canvas;
  };
})();
return heart_8bit;
},
function(){
const search_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb521", T: "#84c9f8", W: "#fffefd", C: "#daeaff", H: "#99451f"
  };
  const handle = [
    "..H....",
    ".HHH...",
    "HHHHH..",
    ".HHHHH.",
    "..HHHHH",
    "...HHHH",
    "....HH."
  ];
  const glass = [
    "...GGGGG...",
    "..GGTTTGG..",
    ".GGTTTTTGG.",
    "GGTTWWTTTGG",
    "GTTWTTTTTTG",
    "GTTWTTTTTTG",
    "GTTTTTTTTTG",
    "GGTTTTTTTGG",
    ".GGTTTTTGG.",
    "..GGTTTGG..",
    "...GGGGG..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(handle, 10, 10);
    const stripe = Math.floor((3 * (frame % 42) - 20) / 4);
    glass.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        const d = i + Math.floor(j / 2) - stripe;
        if (ink === "T" && d === 0) ink = "W";
        if (ink === "T" && d === 1) ink = "C";
        dot(i + 2, j + 2, ink);
      }
    });
    return canvas;
  };
})();
return search_8bit;
}
]);
