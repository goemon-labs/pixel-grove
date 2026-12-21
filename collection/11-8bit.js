window.pixelBatch("11-8bit",[
function(){
const witch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#592b91", N: "#5749bf", S: "#a8bbde", I: "#ffdbad",
    K: "#251728", G: "#ffb51c", H: "#914831", W: "#fffefd"
  };
  const witch = [
    "....VVV......",
    "..VVVVVV.....",
    ".VV..VVVV....",
    ".V..GVVVV....",
    "..GGGGGVVV...",
    "...GGGVGGG...",
    ".VVGVGVVVVV..",
    "VVVSSSSIII...",
    "..SSSIKIKI...",
    "..SSIIKIKI...",
    ".SSSIIIII....",
    "SSSNNNNNNNNG.",
    ".SNNNNGNNNNGI",
    "..GINHHHH...."
  ];
  const boots = [
    "KK.KK.",
    "HH.HHH"
  ];
  const wand = [
    ".G...",
    "G....",
    "G....",
    "GG..G",
    ".GGG.",
    "..H..",
    "..H..",
    "III..",
    ".H...",
    ".H...",
    ".G..."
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

  const skirts = [
    ["..NNNNNN.", "NNNNNNNN.", "GGGNNNNNG"],
    ["...NNNNN.", "..NNNNNN.", "NNNNNNNNG", "GG......."],
    ["...NNNNN.", "...NNNNNN", ".NNNNNNNG", ".GG......"]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const wave = t * Math.PI / 16;
    paint(boots, 6, 17);
    const hem = 1 + Math.round(Math.sin(wave));
    paint(skirts[hem], 3, 15);
    paint(witch, 2, 2);
    paint(wand, 14, 7);
    if (t === 2 || t === 3) {
      paint([".G.", "GWG", ".G."], 16, 7);
    } else {
      dot(17, 8, t === 1 || t === 4 ? "W" : "G");
    }
    return canvas;
  };
})();
return witch_8bit;
},
function(){
const bat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#33224d", L: "#c78aee", P: "#b84c8e", G: "#ffce33",
    W: "#fffefd", B: "#7154a4"
  };
  const head = [
    "V.......",
    "VV.....V",
    "VPV...VV",
    "VPVVVVPV",
    "VVVVVVVV",
    "VVVGVVGV",
    ".VVVVVVV",
    "..VWVWV."
  ];
  const body = [
    "..VVVV.",
    "VVVBBBV",
    ".VBBBBV",
    "..VVVV.",
    "..V..V."
  ];
  const up = [
    ".VV...",
    "VLLV..",
    "VLLVV.",
    "LLVLLV",
    "LLVLLL",
    "L..LLV",
    "...L.."
  ];
  const half = [
    "..VV..",
    ".VLLV.",
    "VLLVLV",
    "VLLVLL",
    "LLVLLL",
    "L..LL.",
    "...L.."
  ];
  const level = [
    "..VVVV",
    ".VLLVL",
    "VLLVLL",
    "LLVLLL",
    "LL..L.",
    "L....."
  ];
  const low = [
    "....VV",
    "..VVLL",
    ".VLLVL",
    "VLLVLL",
    "LLV.L.",
    "L....."
  ];
  const down = [
    ".....V",
    "...VVL",
    "..VLVL",
    ".VLLLV",
    ".LLVL.",
    ".LL...",
    ".L...."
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
    const t = frame % 12;
    const y = 5 + Math.round(Math.cos((t + 1) * Math.PI / 6 + 0.7));
    const pose = [0, 1, 2, 3, 4, 4, 4, 3, 2, 1, 0, 0][t];
    const wing = [up, half, level, low, down][pose];
    const top = y + pose + 1;
    wing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(17 - i, top + j, row[i]);
    });
    paint(body, 6, y + 6);
    paint(wing, 2, top);
    paint(head, 7, y);
    return canvas;
  };
})();
return bat_8bit;
},
function(){
const calico_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ff932a", K: "#373044", R: "#f12c43",
    G: "#ffbf2f", S: "#9895b5"
  };
  const cat = [
    ".O.......K.",
    ".OO.....KK.",
    ".OROOSSKKK.",
    ".OOOOWWWWS.",
    ".OOOWWWWWWS",
    "OOOOWWWWWWS",
    ".SWWWWWRWWS",
    ".SSWWWWWSS.",
    "..RRRRGGR..",
    "..KKWWGGS..",
    ".OOKWWWWS..",
    "OOOWWWWWS..",
    "OWWWSWWWS..",
    "SWWW.WW.SW.",
    ".SSS.SS.SS."
  ];
  const tail = [
    ".KK...",
    "KKK...",
    "KK....",
    "SW....",
    "SW....",
    ".OO...",
    ".OOOWW",
    "..OOWW"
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
    const wave = Math.sin(frame % 36 * Math.PI / 18 - 1);
    tail.forEach((row, j) => {
      const shift = Math.round(wave * Math.max(0, 1.4 - j * 0.3));
      for (let i = 0; i < row.length; i++) dot(3 + i + shift, 9 + j, row[i]);
    });
    paint(cat, 7, 3);
    const blink = frame % 48;
    if (blink === 25 || blink === 26) {
      paint(["KK..KK"], 11, 8);
    } else {
      paint(["K...K", "K...K"], 12, 7);
    }
    return canvas;
  };
})();
return calico_8bit;
},
function(){
const moonshield_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb924", N: "#233973", C: "#daeaff", T: "#11cfbe",
    L: "#93ffed", W: "#fffefd", Y: "#fff28a"
  };
  const shield = [
    ".....GGG.....",
    "..GGGGGGGGG..",
    "GGGGNNNNNGGGG",
    "GGNNNNNNNNNGG",
    "GGNNNNNNNNNGG",
    "GGNNNNNNNNNGG",
    "GGNNNNNNNNNGG",
    "GGNNNNNNNNNGG",
    ".GGNNNNNNNGG.",
    ".GGNNNNNNNGG.",
    "..GGNNNNNGG..",
    "...GGNNNGG...",
    "....GGNGG....",
    ".....GGG.....",
    "......G......"
  ];
  const moon = [
    "..CC...",
    ".CC....",
    "CC...C.",
    "CC.....",
    "CCC..CC",
    ".CCCCC."
  ];
  const gem = [
    "..G..",
    ".GTG.",
    "GTTTG",
    ".GTG.",
    "..G.."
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
    const phase = (frame + 36) % 48;
    const angle = phase * Math.PI / 16;
    shield.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        if (ink === "G" && phase < 32) {
          const light = Math.cos(Math.atan2(i - 6, 6 - j) - angle);
          if (light > 0.98) ink = light > 0.995 ? "W" : "Y";
        }
        dot(3 + i, 2 + j, ink);
      }
    });
    paint(moon, 6, 5);
    paint(gem, 7, 11);
    const glow = frame % 24;
    if (glow >= 8 && glow <= 17) {
      paint([".W.", "LLL", ".L."], 8, 12);
    }
    return canvas;
  };
})();
return moonshield_8bit;
},
function(){
const croissant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb635", O: "#e47922", J: "#b8501d", Y: "#ffe084",
    C: "#fffdf7"
  };
  const pastry = [
    "......GGGG......",
    "....GGYYGGGG....",
    "..GGJYGGGGGJGG..",
    ".GYGJGGGGGGJGYG.",
    ".GGGGJGGGGJGGGG.",
    "GJJGGJGOOGJGGJJG",
    "GGGJJOOOOOOJJGGG",
    "GGOOJJ....JJOOGG",
    "OJJOG......GOJJO",
    ".OGGGO....OGGGO.",
    "...OOO....OOO..."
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

  function curl(x, t) {
    if (t > 22) return;
    const height = Math.min(4, 1 + Math.floor(t / 3), Math.ceil((23 - t) / 3));
    const rise = Math.min(4, 1 + Math.floor(t / 3)) + Math.floor(t / 12);
    for (let j = 0; j < height; j++) {
      const bend = [0, 1, 1, 0][4 - height + j];
      dot(x + bend, 7 - rise + j, "C");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    curl(7, (frame + 9) % 32);
    curl(12, (frame + 19) % 32);
    paint(pastry, 2, 7);
    return canvas;
  };
})();
return croissant_8bit;
},
function(){
const windmill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#d9233c", I: "#ffdfa0", O: "#9a4d2b", H: "#673721",
    U: "#f7c435", B: "#247dba", W: "#fff4cc"
  };
  const tower = [
    ".....R.....",
    "....RRR....",
    "...RRRRR...",
    "..RRRRRRR..",
    ".RRRRRRRRR.",
    "RRRRRRRRRRR",
    "..IIIIIII..",
    "..IIIIIII..",
    ".IIIIIIIII.",
    ".IBBIIIIII.",
    ".IBBIIIOOI.",
    ".IIIIIOOOO.",
    "IIIIIIOOOOI",
    "IIIIIIOOUOI",
    "IIIIIIOOOOI"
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

  const blades = [
    [".HHHHH", "HHWHWH", ".HHHHH"],
    [".HHH..", "HHWHHH", ".HHHWH", "....HH"],
    [".H....", "HHHHHH", ".HWHWH", "..HHHH"],
    ["......", "HHHH..", ".HWHHH", ".HHHWH", "...HHH"],
    ["......", "HHH...", ".HWHH.", ".HHHHH", "..HHWH", "....H."],
    ["......", "HH....", "HHHH..", "HWHHH.", ".HHWH.", "...HH."],
    ["......", "H.....", "HHH...", "HWHH..", ".HHHH.", "..HWH.", "...H.."]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(tower, 6, 3);
    const step = Math.floor(((frame + 12) % 24) / 2);
    const blade = blades[Math.min(step, 12 - step)];
    // 右の羽根を軸の周りに90度ずつ回し、残りの3枚を描く。
    blade.forEach((row, j) => {
      const y = (j - 1) * (step > 6 ? -1 : 1);
      for (let i = 0; i < row.length; i++) {
        const x = i + 1;
        dot(8 + x, 8 + y, row[i]);
        dot(8 - y, 8 + x, row[i]);
        dot(8 - x, 8 - y, row[i]);
        dot(8 + y, 8 - x, row[i]);
      }
    });
    dot(8, 8, "U");
    return canvas;
  };
})();
return windmill_8bit;
},
function(){
const lantern_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#256062", G: "#ffb526", L: "#91d7bf", Y: "#ffe475",
    W: "#fffada", O: "#fa5719", Q: "#ffc457"
  };
  const casing = [
    "....GGG....",
    "...G...G...",
    "...G...G...",
    "...NNNNN...",
    ".NNNNNNNNN.",
    "GGGGGGGGGGG",
    ".NL.....LN.",
    ".NW.....LN.",
    ".NW.....LN.",
    ".NL.....WN.",
    ".NL.....LN.",
    ".NL.....LN.",
    ".GGGGGGGGG.",
    "NNNNNGNNNNN",
    ".NNNNNNNNN."
  ];
  const flames = [
    ["..O..", ".OOO.", ".OWO.", ".OOO."],
    ["..O..", "..OO.", ".OOOO", "OOWOO", ".OWO."],
    ["..O..", "..OO.", ".OOO.", "OOWOO", "OWWWO", ".OOO."]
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
    const t = frame % 24;
    const pulse = [1,1,2,2,1,1,0,0,1,2,1,0,0,1,1,2,2,2,1,0,1,1,0,1][t];
    const glow = ["Q", "Y", "W"][pulse];
    for (let y = 8; y < 14; y++) {
      for (let x = 7; x <= 11; x++) dot(x, y, glow);
    }
    const sway = Math.round(Math.sin(t * Math.PI / 4 - 1.9));
    const flame = flames[pulse];
    flame.forEach((row, j) => {
      const shift = j === 0 || (j === 1 && pulse) ? sway : 0;
      for (let i = 0; i < row.length; i++) dot(7 + i + shift, 14 - flame.length + j, row[i]);
    });
    paint(casing, 4, 2);
    return canvas;
  };
})();
return lantern_8bit;
},
function(){
const crystal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#412166", B: "#6130ac", N: "#8e43e9", U: "#bc85ff",
    Q: "#f1caff", W: "#fffefd"
  };
  const center = [
    "..U..",
    ".QUU.",
    "QQUUU",
    "UQNNB",
    "UUNNB",
    "UUNNB",
    "UUNNB",
    "UUNNB",
    "UUNNB",
    "UUNNB",
    "UUNNB",
    "UUNNB"
  ];
  const left = [
    ".Q.....",
    ".QUU...",
    "QUUUB..",
    "NQUUB..",
    ".NUNBB.",
    ".NUNNB.",
    "..NUNNB",
    "..NUNNB",
    "...NNNB"
  ];
  const right = [
    ".....U.",
    "...QUU.",
    "..QQUUU",
    "..UQUNB",
    ".UUNNBB",
    ".UUNNB.",
    "UUNNNB.",
    "UUNNB..",
    "UUNNB..",
    "UUNB..."
  ];
  const rock = [
    "....B.......B..",
    "..VBBBV..VVBBV.",
    ".VBBBVVVBVVVVVV",
    "VVVVVVVBBBVVVV.",
    ".VVVVVVBBVVVV..",
    "....VVVVVV....."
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

  const facets = { Q: 2, U: 4, N: 6, B: 8 };
  const lighter = { B: "N", N: "U", U: "Q", Q: "W" };
  function shine(rows, x, y, step) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        const distance = Math.abs(step - facets[ink]);
        if (distance < 2) {
          ink = lighter[ink];
          if (!distance && j < rows.length / 2) ink = lighter[ink] || ink;
        }
        dot(x + i, y + j, ink);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    shine(center, 7, 2, t - 10);
    shine(left, 2, 6, t);
    shine(right, 10, 5, t - 20);
    paint(rock, 2, 11);
    return canvas;
  };
})();
return crystal_8bit;
},
function(){
const folder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#e57a1a", G: "#ffbc29", W: "#fffefd", B: "#6796dc",
    C: "#b8d2f4"
  };
  const back = [
    ".OOOOO........",
    "OOOOOOO.......",
    "OOOOOOOOOOOOO.",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOO",
    ".OOOOOOOOOOOO."
  ];
  const paper = [
    "WWWWWWWW..",
    "WBBBBBWWC.",
    "WWWWWWWWCC",
    "WBBBBBBBBW",
    "WWWWWWWWWW",
    "WBBBBBWWWW",
    "WWWWWWWWWW",
    "WWWWWWWWWW"
  ];
  const cover = [
    ".GGGGGGGGGGGG.",
    "GGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGG",
    ".GGGGGGGGGGGG."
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
    const t = (frame + 3) % 40;
    const open = [0,0,0,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1,1][t] || 0;
    const lift = [0,0,0,1,1,2,2,3,2,2,2,2,2,2,2,2,2,1,1][t] || 0;
    paint(back, 2, 4);
    paint(paper, 5, 7 - lift);
    const height = cover.length - open;
    for (let j = 0; j < height; j++) {
      const shift = Math.round((1 + open) * (1 - j / (height - 1)));
      const row = cover[j === 0 ? 0 : j + open];
      for (let i = 0; i < row.length; i++) dot(2 + shift + i, 9 + open + j, row[i]);
    }
    return canvas;
  };
})();
return folder_8bit;
},
function(){
const chat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#7dcefb", N: "#233760", W: "#fffefd"
  };
  const bubble = [
    "...TTTTTTTTTT...",
    ".TTWWTTTTTTTTTT.",
    ".TWTTTTTTTTTTTT.",
    "TTTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTTT",
    ".TTTTTTTTTTTTTT.",
    ".TTTTTTTTTTTTTT.",
    "...TTTTTTTTTT...",
    "...TTTT.........",
    "..TTT...........",
    ".TT............."
  ];
  const mark = [
    "NN",
    "NN"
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
    paint(bubble, 2, 3);
    const bounce = [0, 0, 1, 2, 2, 1, 0, 0, -1, 0];
    for (let i = 0; i < 3; i++) {
      const t = (frame + 30 - i * 5) % 30;
      paint(mark, 5 + 4 * i, 8 - (bounce[t] || 0));
    }
    return canvas;
  };
})();
return chat_8bit;
}
]);
