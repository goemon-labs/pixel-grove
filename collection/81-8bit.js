window.pixelBatch("81-8bit",[
function(){
const ninja_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", B: "#2a56ae", S: "#daeaff", W: "#fffefd",
    K: "#251728", I: "#ffdab3", R: "#f43c49", G: "#ffbf2f",
    D: "#59587b"
  };
  const scarf = [
    "RR......",
    "RRRR....",
    ".RRRRR..",
    "...RRRRR",
    "..RRRRRR",
    ".RRRR..."
  ];
  const boots = [
    "...AAAAAA...",
    "..BBAAAAAA..",
    ".BBA...AAA..",
    ".SA.....AS..",
    "AA......AAA.",
    "AAA.....AAAA"
  ];
  const shinobi = [
    "...BBBBB...",
    "..BBBBBBB..",
    ".BBBAAAAAA.",
    ".BBSSSSASS.",
    ".BAIKIIIKII",
    ".AAAKIIIKIA",
    "..AAAAAAAA.",
    ".RRRRRRR...",
    ".BBBAAAB...",
    "SSBBAAAAB..",
    "AABBRGGRA.."
  ];
  const blade = [
    "......W",
    ".....WS",
    "....WSS",
    "...WSS.",
    "..GSD..",
    ".DD....",
    "DD....."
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
    const wind = frame % 32 * Math.PI / 16;
    const crouch = Math.round(0.5 - 0.5 * Math.cos(wind));
    scarf.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const wave = Math.round((1 - i / 8) * Math.sin(2 * wind + i / 2));
        dot(i, 4 + j + wave + crouch, row[i]);
      }
    });
    paint(boots, 2, 10);
    paint(shinobi, 3, crouch);
    paint(blade, 9, 5 + crouch);
    return canvas;
  };
})();
return ninja_8bit;
},
function(){
const scorpion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#7241b1", D: "#49266a", L: "#9c6cfa", R: "#f43c49",
    G: "#ffbf2f", O: "#ca7026", Y: "#fff28a"
  };
  const coiled = [
    "...LL.LL...",
    ".LLPPDPRR..",
    ".PPDD.D..R.",
    "LD.........",
    "LP.........",
    "PP.........",
    ".DL........",
    ".PPD.......",
    "..DPP......"
  ];
  const poised = [
    "....LL.LL..",
    "..LLPPDPPRR",
    ".LPPDD.D..R",
    ".PD........",
    "LP.........",
    "PP.........",
    ".DL........",
    ".PP........",
    "..DP.......",
    "..PPP......"
  ];
  const high = [
    "......LLRR.",
    "...LLDPP.RR",
    "..LPPDD...R",
    ".LPD.......",
    ".PD........",
    "LP.........",
    "PP.........",
    ".DL........",
    ".PP........",
    "..DP.......",
    "..PPP......"
  ];
  const bug = [
    ".......PPPPP.",
    "...LPLPLPPPP.",
    "..PPDPDPPYDY.",
    "..DPDPDPPPPP.",
    "..DDDDDDDDPPP",
    ".PP.PP.PP..PP",
    ".P..P..P....."
  ];
  const claw = [
    ".GGGG.",
    "GGG.OO",
    "GGGGGG",
    ".OOO.."
  ];
  const snap = [
    "..YY..",
    ".GGGG.",
    "GG....",
    "GGGGGG",
    ".OOO.."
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
    const t = frame % 40;
    const alert = Math.round(1 - Math.cos(t * Math.PI / 20));
    const snapOpen = t % 10 >= 2 && t % 10 <= 4;
    const pincers = snapOpen ? snap : claw;
    paint([coiled, poised, high][alert], 0, 3 - alert);
    paint(pincers, 11, snapOpen ? 3 : 4);
    paint(bug, 0, 7);
    paint(pincers, 11, snapOpen ? 10 : 11);
    return canvas;
  };
})();
return scorpion_8bit;
},
function(){
const rabbit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", P: "#ff90b5", S: "#ff8980",
    K: "#251728", O: "#ff6b22", G: "#ffbf2f", N: "#237942",
    U: "#4db349"
  };
  const ears = [
    ".W....W.",
    "WPW..WPW",
    "WPW..WPW",
    "WPW..WPW",
    ".WPWWPW.",
    ".WWWWW.."
  ];
  const bun = [
    ".....WWWW..",
    "...WWWWWWW.",
    "..WWWWWWWWW",
    "..WWWKWWWKW",
    "..WWWKWWWKW",
    "..WWPWWSPWW",
    "...CWWWWWW.",
    "WW.CWWWWWW.",
    "WWCWWWWWWW.",
    ".CCWWWWWW..",
    "..WWW..WWW."
  ];
  const carrot = [
    "......U.U",
    "....N.UNN",
    "....NNNN.",
    "..GOOO...",
    "WWGOOOWW.",
    "CCGOO.C..",
    ".GOO.....",
    ".O......."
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
    const jump = [0,0,0,1,0,0,-1,-2,-2,-2,-2,-1,0,0,1][t] || 0;
    const sway = [0,0,0,0,0,1,1,1,0,0,-1,-1,-1,0,0,1][t] || 0;
    ears.forEach((row, j) => {
      const bend = Math.round(sway * (5 - j) / 4);
      for (let i = 0; i < row.length; i++) dot(3 + i + bend, 2 + j + jump, row[i]);
    });
    paint(bun, 1, 5 + jump);
    paint(carrot, 7, 8 + jump + (t === 13 ? 1 : 0));
    return canvas;
  };
})();
return rabbit_8bit;
},
function(){
const spellbook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce", W: "#fffefd", H: "#733828", R: "#f43c49"
  };
  const book = [
    "...FFFF...FFFF...",
    ".FFFFFFFHFFFFFFF.",
    "GFFFFFFFHFFFFFFFG",
    "GFFFGFFFHFFFGFFFG",
    "NFFGUGFFHFFGUGFFN",
    "NFFFGFFFHFFFGFFFN",
    "NFFFFFFFHFFFFFFFN",
    "NFFFFFFFHFFFFFFFN",
    "GIIIIIIIHIIIIIIIG",
    "GGNNNNNNHNNNNNNGG",
    ".......NNN......."
  ];
  const lift = [
    "...WWI",
    ".WWWWI",
    "WWWWWI",
    "WWWWWI",
    "WWWWWI",
    "WWWWWI",
    "WWWWWI",
    "WWWWWI",
    "WWIII."
  ];
  const arch = [
    "..WI",
    ".WWI",
    ".WWI",
    "WWWI",
    "WWWI",
    "WWWI",
    "WWWI",
    "WWWI",
    "WWWI",
    "WWI."
  ];
  const upright = [
    ".I",
    ".W",
    "WI",
    "WI",
    "WI",
    "WI",
    "WI",
    "WI",
    "WI",
    "WI",
    "W."
  ];
  const mark = [
    "RRR",
    "RRR",
    "RRR",
    "R.R"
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
    paint(book, 0, 3);
    const stage = [0,0,1,1,2,2,1,1,0,0][t - 5];
    if (stage !== undefined) {
      const side = t < 10 ? 1 : -1;
      const page = [lift, arch, upright][stage];
      page.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) dot(8 + side * i, 2 - stage + j, row[i]);
      });
    }
    paint(mark, 7, 11);
    return canvas;
  };
})();
return spellbook_8bit;
},
function(){
const taiyaki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", H: "#733828", Y: "#fff28a",
    W: "#fffefd", C: "#daeaff"
  };
  const pastry = [
    ".......OOO......",
    "......OOOOO.....",
    "OO...GGGGGGGG...",
    "OOGGGGOGGOGGGG..",
    ".OGGGOGGOGGGYHG.",
    ".OGGGGOGGOGGHHGG",
    "..GGGOGGOGGGGGGG",
    ".OGGGGOGGOGGHHG.",
    "OOGGGOGGGGGGGG..",
    "OO..OOOOOOOOO...",
    "......OO.OO....."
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
    const t = frame % 40;
    paint(pastry, 0, 4);
    for (let i = 0; i < 2; i++) {
      const age = (t + 19 * i) % 40;
      if (age >= 32) continue;
      for (let j = 0; j < 3; j++) {
        if (3 * j < 7 - age || 3 * j > 31 - age) continue;
        const x = 5 + i * 6 + Math.round(0.7 * Math.sin((j * 3 + age) / 3));
        const y = 3 + j - i - Math.floor(age / 9);
        if (y >= 0) dot(x, y, j ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return taiyaki_8bit;
},
function(){
const torii_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", G: "#ffbf2f", W: "#fffefd",
    N: "#237942", U: "#4db349"
  };
  const bamboo = [
    ".N.............N.",
    "UN.............NU",
    ".NU...........UN.",
    ".N.............N.",
    ".N.............N.",
    "UNU............NU",
    ".N............UN.",
    ".N.............N.",
    "UN............UNU",
    ".NU............N.",
    ".N.............N.",
    ".N.............N."
  ];
  const gate = [
    "KK.............KK",
    "KKKKKKKKKKKKKKKKK",
    ".RRRRRRRRRRRRRRR.",
    "...RR..RGR..RR...",
    "...RR..RGR..RR...",
    "..RRRRRRRRRRRRR..",
    "...RR.......RR...",
    "...RR.......RR...",
    "...RR.......RR...",
    "...RR.......RR...",
    "...RR.......RR...",
    "...RR.......RR...",
    "...RR.......RR...",
    "...RR.......RR...",
    "...KK.......KK...",
    "..KKK.......KKK.."
  ];
  const rope = [
    "GG.......GG",
    "..GGGGGGG.."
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
    const phase = frame % 48 * Math.PI / 24;
    paint(bamboo, 0, 3);
    paint(gate, 0, 0);
    for (const [x,y,delay] of [[5,7,16],[8,8,24],[11,7,32]]) {
      const sway = -Math.round(Math.sin(phase + delay / 7));
      dot(x, y, "W", 1, 2);
      dot(x + sway, y + 2, "W");
    }
    paint(rope, 3, 6);
    return canvas;
  };
})();
return torii_8bit;
},
function(){
const cactus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", W: "#fffefd", T: "#ea9647",
    J: "#aa5128", I: "#ffdf9e", P: "#ff90b5", R: "#de4180",
    G: "#ffbf2f"
  };
  const plant = [
    ".....UUU......",
    "....UUUUN.....",
    "....UWUWN..UU.",
    "....UUUUN..UWU",
    ".UU.UUWUN.NUUU",
    "UWU.UUUUNNNUN.",
    "UUU.UWUWN.....",
    ".NNNUUUUN.....",
    "....UUWUN.....",
    "....UUUUN....."
  ];
  const pot = [
    "TTTTTTTTTTT",
    "JJJJJJJJJJJ",
    ".JIIJIIJIJ.",
    ".JTTTTTTTJ.",
    "..JJJJJJJ.."
  ];
  const bud = [
    ".P.",
    "PPR",
    ".R."
  ];
  const split = [
    ".P.P.",
    "PRPRP",
    ".RRR."
  ];
  const bloom = [
    ".P.P.P.",
    "PPRRRPP",
    ".RRGGR.",
    ".RPRP.."
  ];
  const open = [
    "...P....",
    ".PPPP...",
    "PPRGGRPP",
    ".RRGGRR."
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
    const spread = Math.sin(t * Math.PI / 64) ** 2;
    paint(plant, 1, 2);
    paint(pot, 2, 11);
    paint(bud, 6, 0);
    if (spread > 0.15) paint(split, 5, 0);
    if (spread > 0.4) paint(spread < 0.75 ? bloom : open, 4, 0);
    return canvas;
  };
})();
return cactus_8bit;
},
function(){
const hourglass_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", L: "#64ceff",
    C: "#bcf4ff"
  };
  const glass = [
    ".GGGGGGGGG.",
    "GGGGGGGGGGG",
    "GGLCCCCCLGG",
    "GGLCCCCCLGG",
    "GGLCCCCCLGG",
    "GG.LCCCL.GG",
    "GG..LCL..GG",
    "GG...L...GG",
    "GG..LCL..GG",
    "GG.LCCCL.GG",
    "GGLCCCCCLGG",
    "GGLCCCCCLGG",
    "GGLCCCCCLGG",
    "GGGGGGGGGGG",
    ".GGGGGGGGG."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const level = Math.min(1, t / 55);
    const flip = Math.max(0, (t - 56) / 16);
    const angle = Math.PI * (1 - Math.cos(flip * Math.PI)) / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const surface = 2 + Math.round(5 * (1 - Math.sqrt(1 - level)));
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = Math.round(x * c + y * s);
        const v = 7 + Math.round(y * c - x * s);
        if (v < 0 || v > 14 || Math.abs(u) > 5) continue;
        let ink = glass[v][5 + u];
        const hill = 13 - Math.round(5 * level + (1 - Math.abs(u) / 2) * Math.sin(level * Math.PI));
        if (ink === "C" && ((v < 7 && v >= surface) || v >= hill)) {
          ink = v === surface || v === hill ? "Y" : "O";
        }
        if (t < 55 && !u && v >= 6 && v < hill && (t - v) % 3) ink = "G";
        dot(8 + x, 8 + y, ink);
      }
    }
    return canvas;
  };
})();
return hourglass_8bit;
},
function(){
const camera_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", N: "#202e63", B: "#258ee8", L: "#64ceff",
    K: "#251728", W: "#fffefd", Y: "#fff28a", R: "#f43c49"
  };
  const body = [
    ".....AAAAAA.....",
    "....AANNNNAA....",
    ".AAAAAAAAAAAAAA.",
    "AYYYAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAA",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNN",
    ".AAAAAAAAAAAAAA."
  ];
  const lens = [
    "..AAAAA..",
    ".ANNNNNA.",
    "ANBLLLBNA",
    "ANLLLLLNA",
    "ANLLLLLNA",
    "ANLLLLLNA",
    "ANBLLLBNA",
    ".ANNNNNA.",
    "..AAAAA.."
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
    const t = frame % 40;
    const click = t >= 7 && t <= 13;
    dot(12, click ? 4 : 3, "R", 3, 2);
    paint(body, 0, 2);
    paint(lens, 4, 5);
    const radius = [2,2,1,0,0,0,1,2][t - 7] ?? 2;
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= radius * radius * 0.75 + (radius === 1 ? 0.25 : 0)) dot(8 + i, 9 + j, "K");
      }
    }
    dot(7, 7, "W");
    dot(9, 10, "W");
    if (t >= 9 && t <= 14) {
      const r = [1,2,3,2,1,0][t - 9];
      dot(3 - r, 5, "W", 2 * r + 1);
      dot(3, 5 - r, "W", 1, 2 * r + 1);
      if (r >= 2) {
        for (const dx of [-1,1]) for (const dy of [-1,1]) dot(3 + dx, 5 + dy, "Y");
      }
    }
    return canvas;
  };
})();
return camera_8bit;
},
function(){
const wifi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#258ee8", L: "#64ceff", W: "#fffefd", S: "#acbfe0"
  };
  const far = [
    "....LLLLLLL....",
    "..LLLLLLLLLLL..",
    ".LLL.......LLL.",
    "LLL.........LLL",
    ".L...........L."
  ];
  const middle = [
    ".....LLLLL...",
    "...LLLLLLLLL.",
    "..LLL.....LLL",
    "...L.......L."
  ];
  const near = [
    "......LLL..",
    "....LLLLLLL",
    "....LL...LL"
  ];
  const point = [
    ".B.",
    "BBB",
    ".B."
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
    const stage = (frame + 24) % 48;
    paint(point, 6, 12);
    for (const [arc, y, delay] of [[near,8,7],[middle,4,14],[far,0,21]]) {
      const age = stage - delay;
      arc.forEach((row, j) => {
        const ink = age < 0 ? "S" : age < 3 && j === 0 ? "W" : "L";
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ".") dot(i, y + j, ink);
        }
      });
    }
    return canvas;
  };
})();
return wifi_8bit;
}
]);
