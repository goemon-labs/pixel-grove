window.pixelBatch("141-8bit",[
function(){
const detective_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", T: "#ea9647", J: "#aa5128", O: "#ca7026",
    I: "#ffdf9e", t: "#ffdab3", K: "#251728", G: "#ffbf2f",
    n: "#bcf4ff", W: "#fffefd", X: "#3bd7bf"
  };
  const sleuth = [
    ".....HHH......",
    "...JOOHJJJ....",
    "..JOOOHJJJJ...",
    "..HHHHHHHHH...",
    "TTTJJTTTTTTTTT",
    ".HHHHHHHHHHHH.",
    "..HHHHtttttt..",
    "..HHHttKtttK..",
    "...HHttKtttt..",
    "...JIIttttt...",
    "..TTTIHIITT...",
    ".TTTTTITITT...",
    ".TTHTTGGTTTT..",
    ".ttTTTIHTTTTT.",
    "...HHH..HHH...",
    "..HHHH..HHHH.."
  ];
  const lens = [
    "..GGG...",
    ".GWnnG..",
    "GWnnnnG.",
    "GnnnnnG.",
    "GnnnnnG.",
    ".GnnnG..",
    "..GGGHH.",
    "......HH",
    "......tt",
    ".......H"
  ];
  const eye = [
    "XKW",
    "XKK",
    "XKK"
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
    const lower = Math.max(0, Math.sin((t - 16) * Math.PI / 40));
    const x = 7 + Math.round(lower);
    const y = 4 + Math.round(lower * 2);
    paint(sleuth, 0, 0);
    paint(lens, x, y);
    if (lower < 0.35) paint(eye, x + 2, 6 + Math.round(lower));
    return canvas;
  };
})();
return detective_8bit;
},
function(){
const mimicflower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", V: "#154336", U: "#4db349", L: "#adec55",
    o: "#ff6b22", M: "#7e1933", G: "#ffbf2f", W: "#fffefd",
    F: "#fff2ce"
  };
  const stem = [
    "....NN.........",
    "...NNNN........",
    "..NNN.NNN......",
    "..NN...NNN.....",
    ".NNN....NN..UUU",
    "UNNN...NNNULUU.",
    ".UUUNNNNNNUUU..",
    "...UNNNNVV....."
  ];
  const cap = [
    "......ooooo.....",
    "....ooGGoFFooo..",
    "UU.ooGooooooooo.",
    ".UUNoooooooooooo",
    "..UNNooWWooWWoWW",
    ".UUUNNMMWMMMWMMW",
    "UU.NN...W......."
  ];
  const snapCap = [
    ".....oooo.......",
    "....ooGGoooo....",
    "UU.ooGoooFFooo..",
    ".UUNooooooooooo.",
    "..UNNoooooooooo.",
    ".UUUNNooWWooWWoo",
    "UU.NN.MMWMMMWMW."
  ];
  const jaw = [
    "ooo...........",
    ".oooWW........",
    "..oMMWMMM.W.W.",
    "...ooMMWWWMWM.",
    "....oGGooooo..",
    "......ooooo..."
  ];
  const shutJaw = [
    "oo..........",
    ".ooMMMMMMMMM",
    "..oMMWMMMWMW",
    "...oGGooooo.",
    ".....oooo..."
  ];
  const leaf = [
    "..LLUU",
    "UUUU.."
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
    const snap = [0.08,0.3,0.75,1,1,1,1,0.9,0.8,0.72,0.62,0.5,0.36,0.21,0.1][t - 7] || 0;
    const recoil = t > 9 && t < 20 ? Math.round(Math.sin((t - 10) * Math.PI / 3)) : 0;
    paint(stem, 0, 8);
    paint(leaf, 10, 11 + recoil);
    paint(snap > 0.65 ? shutJaw : jaw, 3, snap > 0.65 ? 6 : 5);
    paint(snap > 0.35 ? snapCap : cap, 0, Math.round(snap * 2));
    return canvas;
  };
})();
return mimicflower_8bit;
},
function(){
const owl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", F: "#fff2ce",
    G: "#ffbf2f", T: "#ea9647", K: "#251728", Y: "#fff28a"
  };
  const owl = [
    ".H..........HH..",
    ".HHH.JJJJJ.HHH..",
    "..HHOJJJJJOHH...",
    ".JJHFFFFOFFFFJ..",
    ".JOFFFFFFFFFFF..",
    "HJOFFFFFFFFFFF..",
    "HJOOFFFFFFFFFF..",
    "HJJHOFFFGGFFFJ..",
    "HJOJHOOOGOOOJJ..",
    ".HJOJHFFFFFFJ...",
    ".HHJOHFOFFOFJ...",
    "..HHHFFFFFFJ....",
    "...JHHJJJJH.....",
    ".....GG..GG.OOOO",
    ".OOOOGGOOGGOOO..",
    "HHHHHHHH........"
  ];
  const eye = [
    ".GG.",
    "GYKK",
    "GGKK",
    ".GG."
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
    const slit = [7,5,2,0,0,0,0,0,1,3,6][t - 22] ?? 10;
    paint(owl, 0, 0);
    for (const x of [4, 9]) {
      if (slit >= 7) {
        paint(eye, x, 3);
      } else {
        dot(x, 4, "T", 4, 2);
        dot(x, 5, "K", 4);
        if (slit > 2) {
          dot(x, 5, "G", 2);
          dot(x + 2, 4, "K", 2);
        } else if (slit) dot(x + 1, 5, "G");
      }
    }
    return canvas;
  };
})();
return owl_8bit;
},
function(){
const quill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    G: "#ffbf2f", h: "#9c6cfa", i: "#cbb7ff", g: "#7241b1",
    Y: "#fff28a"
  };
  const bottle = [
    "..aaaaaa..",
    "..bbbbbb..",
    ".abbbbbba.",
    "abddbbbbba",
    "abcbbbbbba",
    "abbbbbbbaa",
    ".aaaaaaaa."
  ];
  const quill = [
    "........hhh",
    "......hhiii",
    "....hhhYiih",
    "...hhhYhhg.",
    "..hhhYhh...",
    "..hhYhhhg..",
    ".hhYhhgg...",
    ".Yggg......",
    "Y.........."
  ];
  const rim = [
    ".GGYYYYGG"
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
    const lift = Math.max(0, Math.min(1, (t - 5) / 11, (40 - t) / 10));
    paint(bottle, 0, 9);
    paint(quill, 5, 3 - Math.round(3 * lift));
    if (t >= 17 && t < 25) {
      const y = 8 + Math.floor((t - 17) ** 2 / 23);
      dot(5, y, "a");
      if (y > 8) dot(5, y - 1, "c");
    }
    paint(rim, 0, 10);
    return canvas;
  };
})();
return quill_8bit;
},
function(){
const hotdog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", T: "#ea9647", J: "#aa5128",
    E: "#bf1c39", G: "#ffbf2f", I: "#ffdf9e", L: "#adec55",
    V: "#154336", Y: "#fff28a"
  };
  const dog = [
    ".............RR.",
    ".........TTTRPPR",
    ".......TTIIRRRRR",
    "......TILVRRRREL",
    "....TTILLRRRRELV",
    "...TILVRRRREEVTT",
    "..TILVRRRRETITTT",
    ".TILRRRREETIITTT",
    ".LVRRRRETTITTTTJ",
    "VRRRREETIITTTJJ.",
    "RPPRRETTTTTJJ...",
    "RRREETTTTTJJ....",
    ".ETTITTJJJ......",
    "..TTTTJJ........",
    "...JJJ.........."
  ];
  const mustard = [
    "..........YY",
    ".........GY.",
    ".......YYYG.",
    "......GY....",
    "....YYYG....",
    "...GY.......",
    ".YYYG.......",
    "YY.........."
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
    const length = Math.ceil(((t + 26) % 48) * 2 / 3.6);
    paint(dog, 0, 0);
    mustard.forEach((row, j) => {
      for (let i = 0; i < Math.min(length, row.length); i++) dot(i + 2, 3 + j, row[i]);
    });
    return canvas;
  };
})();
return hotdog_8bit;
},
function(){
const castle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", S: "#8893b6", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", G: "#ffbf2f",
    R: "#f43c49", H: "#733828", J: "#aa5128", K: "#251728"
  };
  const keep = [
    "........H........",
    "........H........",
    "........c........",
    ".......ccb.......",
    "..b...ccccb...b..",
    ".cbb.cccccbb.cbb.",
    "ccbbbGGGGGGGccbbb",
    "bbbbbCCCaCCCbbbbb",
    ".WWWCCCadaCCCWWW.",
    ".CaCWWWWWWWWWCaC.",
    ".CaCSSSSSSSSSCaC.",
    ".SSSCCCKKKCCCSSS.",
    ".CCCCCKKKKKCCCCC.",
    ".CCWCCKKKKKCCWCC.",
    ".SSSSSKKKKKSSSSS."
  ];
  const door = [
    ".JHH.",
    "JJHJJ",
    "JGHGJ",
    "JJHJJ"
  ];
  const flag = [
    "RRRRR",
    "RRRRR"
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
    paint(keep, 0, 2);
    const opening = Math.round(7 * Math.max(0, Math.sin((t - 10) * Math.PI / 32)));
    door.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (Math.abs(i - 2) * 3 >= opening) dot(6 + i, 13 + j, row[i]);
      }
    });
    flag.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const wave = Math.round(i * Math.sin(t * Math.PI / 7 - i * 0.9) / 4);
        dot(9 + i, 1 + j + wave, row[i]);
      }
    });
    return canvas;
  };
})();
return castle_8bit;
},
function(){
const carousel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    Y: "#fff28a", H: "#733828", O: "#ca7026", K: "#251728"
  };
  const roof = [
    ".......YG.......",
    "......GRRG......",
    "....RRRWWRRR....",
    "..RRWWWRRWWWRR..",
    "RRRWWWRRRRWWWRRR",
    "GGGGGGGGGGGGGGGG",
    ".EE..EE..EE..EE."
  ];
  const horse = [
    "......G.....",
    "......G.RW..",
    "......GRWKW.",
    ".E..GGGRWWWW",
    "EEEWWRRWW...",
    "E.WWWWWW....",
    ".WW...GWW...",
    ".W....G.W..."
  ];
  const stand = [
    ".......HG......",
    ".......HG......",
    ".......HG......",
    ".......HG......",
    ".......HG......",
    ".......HG......",
    ".......HG......",
    ".......HG......",
    "....OOOGGOOO...",
    ".GGGGGGGGGGGGGG",
    "..RRRRRRRRRRRR."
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
    const angle = t * Math.PI / 32;
    const x = 2 + Math.round(2 * Math.cos(angle));
    const y = 6 + Math.round(Math.sin(angle * 2));
    if (t >= 32) paint(horse, x, y);
    paint(stand, 0, 5);
    if (t < 32) paint(horse, x, y);
    paint(roof, 0, 0);
    return canvas;
  };
})();
return carousel_8bit;
},
function(){
const meteor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    b: "#2a56ae", d: "#64ceff", W: "#fffefd"
  };
  const tail = [
    ".......RRRG.",
    "......RRRGGb",
    ".....RRRGGbb",
    "....RRRGGdbb",
    "...RRGGGdbb.",
    "..RRGGGdbb..",
    "..RGGGdbb...",
    ".RRGGdbb....",
    ".RGGdbb.....",
    "RGGdb.......",
    "RGdb........",
    "Gdb........."
  ];
  const star = [
    ".....G.....",
    "....YGG....",
    "....YGG....",
    "YYYYYWWGGGG",
    ".GYYYGGGGG.",
    "..GGGGGGG..",
    "...GGGGG...",
    "..GGGGGGG..",
    "..GGO.OGG..",
    "..G.....G.."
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
    const phase = t * Math.PI / 18;
    const cut = Math.round(2 * (1 - Math.cos(phase)));
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (i + 12 - j > cut * 2) dot(i, j + 4, row[i]);
      }
    });
    const rise = Math.round(Math.sin(phase) * 0.65);
    paint(star, 4 + rise, 1 - rise);
    for (let i = 0; i < 4; i++) {
      const age = (t + 9 * i) % 36;
      if (age >= 31) continue;
      const x = (i % 2 ? 11 : 5) - Math.floor(age * 0.16);
      const y = (i % 2 ? 10 : 5) + Math.floor(age / 6);
      dot(x, y, i % 2 ? "G" : "W");
      if (age < 12) dot(x + 1, y, i % 2 ? "Y" : "W");
    }
    return canvas;
  };
})();
return meteor_8bit;
},
function(){
const joystick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", E: "#bf1c39", W: "#fffefd",
    B: "#59587b", C: "#daeaff", D: "#453049", S: "#8893b6",
    a: "#202e63", d: "#64ceff", c: "#258ee8"
  };
  const panel = [
    "..CCCCCCCCCCCC..",
    ".CCCBBBCCCCCCCC.",
    ".CCBBBBBCCCCCCC.",
    "CCCDBBBDCCaaaaCC",
    "SSSSSSSSSSSSSSSS",
    "BBBBBBBBBBBBBBBB",
    "BBBBBBBBBBBBBBBB",
    ".DDDDDDDDDDDDDD."
  ];
  const knob = [
    "..RRR..",
    ".RPPRR.",
    "RPWRRRR",
    "RRRRRRR",
    "RRRRRRE",
    ".RRREE.",
    "..EEE.."
  ];
  const button = [
    ".dd.",
    "dccc",
    "aaaa"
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
    paint(panel, 0, 8);
    paint(button, 10, t >= 25 && t < 32 ? 10 : 9);
    const angle = 0.41 * Math.sin(t * Math.PI / 24);
    for (let j = 0; j <= 6; j++) {
      const x = 5 + Math.round(j * Math.sin(angle));
      dot(x - 1, 10 - j, "B", 2);
      dot(x - 1, 10 - j, "S");
    }
    const x = 2 + Math.round(6 * Math.sin(angle));
    const y = Math.round(7 * (1 - Math.cos(angle)));
    paint(knob, x, y);
    return canvas;
  };
})();
return joystick_8bit;
},
function(){
const printer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", S: "#8893b6", B: "#59587b",
    D: "#453049", w: "#dec0a1", C: "#daeaff", U: "#4db349",
    Q: "#0b5263", d: "#64ceff", Y: "#fff28a", L: "#adec55",
    N: "#237942"
  };
  const paper = [
    "CWWWWWWWWC",
    "CWwwwwwwWC",
    "CWWWWWWWWC",
    "CWwwwwwWWC",
    "CWWWWWWWWC"
  ];
  const printer = [
    "..SBBBBBBBBBBS..",
    ".AAAAAAAAAAAAAA.",
    "AAAAAAAAAAAADNAA",
    "AAAASSSSSAAAAAAA",
    "BBBDDDDDDDDDDBBB",
    "SBBBDDDDDDDDBBBS",
    ".SBBBBBBBBBBBBS.",
    "..BBBBBBBBBBBB.."
  ];
  const photo = [
    "CWWWWWWWWC",
    "CWdddddYWC",
    "CWdUdddYWC",
    "CWUUUdQQWC",
    "CWUUUQQQWC",
    "CWWWWWWWWC",
    ".CCCCCCCC."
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
    const stage = (t + 34) % 56;
    const feed = Math.min(22, Math.floor(stage / 2) * 2);
    paint(paper, 3, Math.floor(feed / 7));
    paint(printer, 0, 4);
    photo.forEach((row, j) => {
      const y = 9 + j + Math.round(feed * 6 / 22) - 6;
      if (y < 9) return;
      for (let i = 0; i < row.length; i++) dot(3 + i, y, row[i]);
    });
    dot(3, 8, "D", 10);
    if (stage > 23 || stage % 6 < 3) dot(12, 6, "L", 2);
    return canvas;
  };
})();
return printer_8bit;
}
]);
