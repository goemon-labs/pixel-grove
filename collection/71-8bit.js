window.pixelBatch("71-8bit",[
function(){
const minstrel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", X: "#3bd7bf", J: "#aa5128", M: "#bf1c39",
    K: "#251728", I: "#ffdab3", Z: "#10959a", O: "#ca7026",
    F: "#ffdf9e", W: "#fffefd"
  };
  const cape = [
    "..MMMMMMMM.",
    "..MMZZZZZZZ",
    ".MMMZZZZZZZ",
    ".MMMGZZZZZZ",
    "MMMMZZZZZZZ",
    "MMMMZZZZZZZ",
    "MM.JJJ.JJJ.",
    "...JGG.JGG."
  ];
  const bard = [
    "XX...GGGG...",
    ".XXGGGGGGG..",
    "..XXGGGGGGG.",
    "..GMMMMMMMM.",
    ".GGGGGGGGGG.",
    "..JJJJJIIJJ.",
    "..JJIIKIIIK.",
    "...JIIKIIIK.",
    "....JIIIMI..",
    ".....IIII..."
  ];
  const lute = [
    "...........J",
    ".........JOO",
    "........IOJ.",
    "..OOO..IOI..",
    ".OFFFOOO....",
    "OFFFKKFF....",
    "OFFFKKFO....",
    ".OFFFFO.....",
    "..OOOO......"
  ];
  const hand = [
    "WWGII",
    ".WGII"
  ];
  const note = [
    ".XX",
    ".X.",
    ".X.",
    "XX."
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
    const beat = frame % 36 % 12;
    const strum = [0,1,2,3,2,1,0,-1,-1,-1,0,0][beat];
    paint(cape, 0, 8);
    paint(bard, 0, strum >= 2 ? 1 : 0);
    paint(lute, 4, 6);
    paint(hand, 3, 11 + Math.sign(strum));
    if (beat >= 2) {
      const x = 12 + Math.round(0.5 + 0.5 * Math.sin(beat / 2));
      paint(note, x, 3 - Math.floor(beat / 3));
    }
    return canvas;
  };
})();
return minstrel_8bit;
},
function(){
const frosteye_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#64ceff", B: "#258ee8", A: "#202e63", W: "#fffefd",
    G: "#ffbf2f", K: "#251728", C: "#bcf4ff"
  };
  const ice = [
    ".....C.........",
    ".....LL....C...",
    ".CL..LLBLLLL...",
    "..LLLBBBBLLL..C",
    "..BBBAAAAAABBLL",
    "...LAAAAAAAAAL.",
    "..BBAAAAAAAAA..",
    ".LBLAAAAAAAAA..",
    "CLLBBAAAAAABL..",
    "...LLBBBAABLLL.",
    "...LL.LLLL..BLL",
    "...C..BLL....C.",
    ".......C......."
  ];
  const eye = [
    "..WWGGG.",
    ".WWGGKGG",
    "WWWGWKKG",
    ".WWGGKKG",
    "..WWGGG."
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
    const t = frame % 48;
    const bob = Math.round(0.7 * Math.sin(t * Math.PI / 24));
    const y = 1 + bob;
    const open = [2,1,0,0,0,1,2][t - 13] ?? 3;
    paint(ice, 0, y);
    eye.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const d = Math.abs(j - 2);
        const color = d < open ? row[i] : d === open ? "A" : "B";
        dot(5 + i, y + 4 + j, color);
      }
    });
    if (t >= 20 && t <= 32) {
      const fall = Math.round(Math.max(0, t - 24) ** 2 / 28);
      dot(7, y + 13 + fall, "L");
    }
    return canvas;
  };
})();
return frosteye_8bit;
},
function(){
const hedgehog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", F: "#fff2ce", P: "#ff8980",
    I: "#ffdf9e", K: "#251728"
  };
  const body = [
    "..JJJJJJ..",
    ".JJJJJJJJ.",
    "JJJJFFFFF.",
    "JJFFFFFFFF",
    "JFFFFFFFFF",
    ".IIIIIIII.",
    "..HH...HH."
  ];
  const quills = [
    ".....J..J...",
    "..J.JJJJJJJ.",
    ".JJJJJJJJJJJ",
    ".JJHHJJHHJJ.",
    "JHHJJJJJJJ..",
    ".JJJJHHJJ...",
    "JJJHHJJJ....",
    ".HHJJHH.....",
    "..HHH......."
  ];
  const face = [
    "..FF...",
    "JPJFFF.",
    "JPJFFKF",
    ".FFFFKF",
    ".FFPFFF",
    "..FFFF."
  ];
  const nose = [
    ".FK",
    "FF."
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
    const t = frame % 36;
    const sniff = [0,0,0,-1,-2,-1,0,-1,-2,-1,0,1,1][t] || 0;
    const alert = [0,1,2,3,3,3,2,2,1,1][t - 5] || 0;
    paint(body, 2, 6);
    paint(quills, alert > 1 ? 0 : 1, 3 - Math.round(alert / 2));
    paint(face, 7, 6);
    paint(nose, 13, 9 + Math.sign(sniff));
    return canvas;
  };
})();
return hedgehog_8bit;
},
function(){
const sunhelm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", R: "#f43c49",
    E: "#bf1c39", K: "#251728"
  };
  const shell = [
    ".....RRRRRR...",
    "...RRRERRERRR.",
    "..RRRERRERRR..",
    ".RRERRRRR.....",
    ".RRERGGGGG....",
    "RREGGGGGGGGG..",
    "RRGGGGGGGGGGG.",
    ".GGGGGGGGGGGGG",
    ".GGGGGGKKKKKKK",
    ".GGGGGGKKKKKKK",
    ".GGGGGGKKKKKKK",
    ".GGGGGGKKKKKKK",
    "GGGGGGGKKKKKK.",
    "OOOOOOGGKKKK..",
    ".....OOGGGG...",
    ".......OGG...."
  ];
  const guard = [
    "YYYYYYYYYY",
    "GGGGGGGGGG",
    "OGKGKGKGKG",
    ".GKGKGKGKG",
    ".GKGKGKGKG",
    "..GGGGGGG.",
    "...OOOOO.."
  ];
  const tilting = [
    "........YY",
    "......YYGG",
    "....YYGGKG",
    "..YYGGGKGK",
    "YYGGKGKGKG",
    "GGKGKGKGGO",
    ".GKGKGGO..",
    ".GKGGO....",
    "..OO......"
  ];
  const open = [
    ".....YY...",
    "....YYGG..",
    "...YYGKGG.",
    "..YYGKGKGG",
    ".YYGKGKGKG",
    "YYGKGKGKGG",
    "GGKGKGKGG.",
    "GGKGKGG...",
    ".GGGG....."
  ];
  const rivet = [
    ".OO.",
    "OYYO",
    "OYGO",
    ".OO."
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
    const t = frame % 48;
    const raise = Math.min(1, Math.max(0, (t - 6) / 8), Math.max(0, (38 - t) / 8));
    const step = Math.round(raise * 2);
    paint(shell, 0, 0);
    paint([guard, tilting, open][step], 6, [7,4,1][step]);
    paint(rivet, 3, 7);
    return canvas;
  };
})();
return sunhelm_8bit;
},
function(){
const wateringcan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#258ee8", L: "#64ceff", C: "#bcf4ff", G: "#ffbf2f",
    A: "#202e63"
  };
  const upright = [
    "..............G..",
    ".....CCC.....GGG.",
    ".CCCCAAACC...BGGG",
    "CL.LLLLLLL..BL.GG",
    "L..CLLLLLL.BLL...",
    "L..CLLLLLLBLL....",
    "BL.CLLLLLLLB.....",
    ".BLCLLLLLLL......",
    "...BLLLLLB.......",
    "....BBBBB........"
  ];
  const lean = [
    ".CCC...........",
    "CL.LLCCC.......",
    "L..CLAACCCC..G.",
    "L..CLLLLLLL.GGG",
    "BL.CLLLLLLL.BGG",
    ".BLCLLLLLLLBLBG",
    "...LLLLLLLBLBB.",
    "..BLLLLLLLB....",
    "...BBBBLLB.....",
    ".......BB......"
  ];
  const pouring = [
    "..CCC...........",
    ".C..LLC.........",
    "L...CLACC.......",
    "L..CLLLAAC......",
    "BL.CLLLLLLCC....",
    ".BLLLLLLLLLC..G.",
    "..CLLLLLLLLBBBGG",
    ".BLLLLLLLBBBBLGG",
    "..BBLLLLB.....GG",
    "....BBLL........",
    "......BB........"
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
    const t = frame % 48;
    const amount = Math.min(1, Math.max(0, (t - 4) / 9), Math.max(0, (37 - t) / 9));
    const pose = Math.round(amount * 2);
    paint([upright, lean, pouring][pose], 0, 3 - pose);
    for (const start of [13,18,23,27]) {
      const age = t - start;
      if (age >= 0 && age < 9) {
        const x = 15 + Math.round(age / 9);
        const y = 10 + Math.floor(age * age / 12);
        dot(x, y, "B");
        if (age < 4) dot(x, y - 1, "L");
      }
    }
    return canvas;
  };
})();
return wateringcan_8bit;
},
function(){
const observatory_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#2a56ae", A: "#202e63", W: "#fffefd", S: "#acbfe0",
    D: "#251728", J: "#aa5128", G: "#ffbf2f", O: "#ca7026",
    L: "#64ceff"
  };
  const dome = [
    ".....BBBA.....",
    "...BBBBSDAA...",
    "..BBBBSDDDDA..",
    ".BBBBSDDDDDAA.",
    ".BBBBSDDDDDDA.",
    "BBBBBSDDDDDDAA",
    "BBBBBSDDDDDDAA",
    "AAAAAAAAAAAAAA",
    ".SSSSSSSSSSSS.",
    ".WWAAWWWWWWWS.",
    ".WWLLWWWJJJWS.",
    ".WWAAWWJJJJJS.",
    ".WWWWWWJJJGJS.",
    "..SSSSSJJJJJ.."
  ];
  const low = [
    "......GG.",
    "..GGGGGGA",
    "GGGGGGGLA",
    "OOOOOOGGA",
    "......GG."
  ];
  const mid = [
    ".....GG..",
    "....GGGA.",
    "...GGGGLA",
    ".GGGOOGGA",
    "GGGO..GG.",
    "OOO......"
  ];
  const high = [
    "...GG...",
    "....GGA.",
    "...GGGLA",
    "..GGGGLA",
    ".GGOGGA.",
    ".GGO....",
    "GG......",
    "O......."
  ];
  const axle = [
    ".S.",
    "SGS",
    ".S."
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
    const aim = (1 - Math.cos(frame % 64 * Math.PI / 32)) / 2;
    const pose = Math.round(aim * 2);
    paint(dome, 0, 2);
    paint([low, mid, high][pose], 7, [5,3,0][pose]);
    paint(axle, 5, 6);
    return canvas;
  };
})();
return observatory_8bit;
},
function(){
const willow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", U: "#4db349", N: "#237942",
    L: "#adec55"
  };
  const willow = [
    ".....UUUUU.....",
    "...UUUULLUUU...",
    "..ULLLLLLLUUU..",
    ".ULLUUUULLLUUU.",
    "UUUUUUUUUUUULLU",
    ".UUNNNNNNUUUUU.",
    "...NNNNNNNNN...",
    "...HHJJHJHHH...",
    "....HHJJJH.....",
    ".....HJJH......",
    "......HJH......",
    "......HJJH.....",
    "......HJJH.....",
    ".....HJJHH.....",
    "....HJJHHHH....",
    "...HHHH..HHH..."
  ];
  const locks = [
    "LU",
    "LU",
    "UL",
    "UU",
    "LU",
    "UL",
    "UL",
    "UU",
    "U."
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
    const wind = frame % 56 * Math.PI / 28;
    paint(willow, 0, 0);
    const branches = [[0,4,9],[2,3,8],[4,2,7],[6,2,5],[9,2,7],[11,3,8],[13,4,7]];
    branches.forEach(([x,y,length], branch) => {
      for (let j = 0; j < length; j++) {
        const d = j / length;
        const gust = (1 + Math.sin(wind - 0.3 * branch - d * 1.5)) / 2;
        const sway = Math.round(1.6 * d * d * gust);
        dot(x + sway, y + j, locks[j][0]);
        if (j < length - 2) dot(x + sway + 1, y + j, "U");
      }
    });
    return canvas;
  };
})();
return willow_8bit;
},
function(){
const checkpoint_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", S: "#acbfe0", B: "#59587b", U: "#258ee8",
    W: "#fffefd"
  };
  const pole = [
    "...G...",
    "..GGG..",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "...S...",
    "..SSS..",
    ".SSSSS.",
    "BBBBBBB"
  ];
  const flag = [
    "GUUUU.......",
    "UUUUWUU.....",
    "UUUWWWUUU...",
    "UWWWWWWWUUU.",
    "UUUWWWUUUUUU",
    "UUWWUWWUUU..",
    "UUWUUUWU....",
    "GUUUUUU.....",
    "UUU........."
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
    const stage = (t + 30) % 60;
    const rise = Math.max(0, 1 - stage / 23);
    const y = 2 + Math.round(3 * rise * rise);
    paint(pole, 0, 0);
    flag.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const wave = Math.round(Math.max(0, i - 6) / 4 * Math.sin(t * Math.PI / 10 - i / 2));
        dot(i + 4, y + j + wave, row[i]);
      }
    });
    return canvas;
  };
})();
return checkpoint_8bit;
},
function(){
const windchime_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", G: "#ffbf2f", C: "#bcf4ff", L: "#64ceff",
    R: "#f43c49", W: "#fffefd", A: "#202e63", B: "#2a56ae"
  };
  const glass = [
    ".....H.....",
    "....GGG....",
    "...LLLLL...",
    ".LCCCCCCCL.",
    "LRCCCRRCCCL",
    "LRRCRRRRCCL",
    "LCRRRRRWRCL",
    "LRRCCRRRCCL",
    ".LCCCCCCCL.",
    "..ALLLLLA.."
  ];
  const tag = [
    ".G.",
    ".H.",
    "BAB",
    "BAB",
    "BAB",
    "BAB",
    "BAB"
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
    paint(glass, 2, 0);
    tag.forEach((row, j) => {
      const x = 6 + Math.round(0.48 * j * Math.sin(phase - j / 5));
      for (let i = 0; i < row.length; i++) dot(x + i, 9 + j, row[i]);
    });
    if (t > 6 && t < 23) {
      const x = 6 + Math.floor((t - 7) / 3);
      const y = 2 + Math.round((x - 7) ** 2 / 8);
      const r = t > 9 && t < 19 ? 1 : 0;
      dot(x - r, y, "W", 1 + 2 * r);
      dot(x, y - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return windchime_8bit;
},
function(){
const headphones_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", B: "#258ee8", L: "#64ceff", X: "#3bd7bf",
    S: "#acbfe0"
  };
  const band = [
    "....AAAAAAA....",
    "..AAAAAAAAAAA..",
    ".AAA.......AAA.",
    ".AA.........AA.",
    "AA...........AA",
    "AA...........AA",
    "SS...........SS",
    "SS...........SS"
  ];
  const cups = [
    ".LLL.......LLL.",
    "BLLL.......LLLB",
    "BLLL.......LLLB",
    "BLLL.......LLLB",
    "BLLL.......LLLB",
    "BLLL.......LLLB",
    ".LLL.......LLL."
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
    const t = frame % 36;
    paint(band, 0, 0);
    paint(cups, 0, 7);
    for (let i = 0; i < 3; i++) {
      const wave = t * Math.PI * (i + 2) / 18 + 2 * i;
      const height = 3 + Math.round(1.7 * Math.sin(wave));
      dot(5 + 2 * i, 11 - height, i === 1 ? "X" : "B", 1, height);
    }
    return canvas;
  };
})();
return headphones_8bit;
}
]);
