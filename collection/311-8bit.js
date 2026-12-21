window.pixelBatch("311-8bit",[
function(){
const potter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", D: "#453049", A: "#acbfe0", C: "#daeaff",
    t: "#ffdab3", H: "#733828", K: "#251728", P: "#ff8980",
    N: "#237942", V: "#154336", U: "#4db349", X: "#3bd7bf",
    Q: "#0b5263", B: "#59587b", T: "#ea9647", j: "#482333",
    O: "#ca7026", J: "#aa5128", s: "#f39964"
  };
  const maker = [
    "....DDDD...",
    "A.DDDDDDDD.",
    "AWWWWWWWWWC",
    "ACCCCCCCCCC",
    "A.DDDttttt.",
    "..HHttKttK.",
    "..HHPttttt.",
    "...Httttt..",
    "..NNWttWNN.",
    ".NNNNWWNNNV",
    ".NUUUWNNNNV",
    ".NNUNNNNVV.",
    ".VVVVVVVV..",
    ".NXXVVVVV..",
    ".NNQQVVV...",
    "..NNNNNN..."
  ];
  const turntable = [
    "..AAAAAAA.",
    ".AAAAAAAAA",
    "BBBBBBBBBB",
    "..DDDDDD.."
  ];
  const clay = [
    ".TjjjT",
    "..TTT.",
    "..OOJ.",
    ".OOOOJ",
    "OTOOOJ",
    "OOOOJJ",
    ".JJJJ."
  ];
  const hands = [
    "....tt.....tt",
    "UUUttt.....ts",
    "NNNss........"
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
    const rise = (1 + Math.cos(t * Math.PI / 30)) / 2;
    const h = 3 + Math.round(4 * rise);
    paint(maker, 0, 0);
    paint(turntable, 6, 12);
    for (let j = 0; j < h; j++) {
      const row = clay[Math.round(j * 6 / (h - 1))];
      for (let i = 0; i < row.length; i++) dot(8 + i, 13 - h + j, row[i]);
    }
    paint(hands, 3, 10 - Math.round(2 * rise));
    const a = t * Math.PI / 6;
    if (Math.sin(a) >= 0) dot(11 + Math.round(3 * Math.cos(a)), 13 + Math.round(Math.sin(a)), "W", 2);
    return canvas;
  };
})();
return potter_8bit;
},
function(){
const lanternfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", W: "#fffefd", X: "#3bd7bf",
    Z: "#10959a", Q: "#0b5263", c: "#258ee8", K: "#251728",
    b: "#2a56ae", a: "#202e63", M: "#7e1933", R: "#f43c49",
    O: "#ca7026"
  };
  const angler = [
    ".......XXXX..",
    "......X....Z.",
    ".....X......Z",
    "..Q.QZ.......",
    ".QQQcccc.....",
    ".QcccXYYKK...",
    "cccccbYKKZb..",
    "bbXbbbbbbWW..",
    "bQXXXbWWKWKW.",
    ".abbaKMMMMMM.",
    "..aaaKKMM....",
    "...aaaaa....."
  ];
  const fin = [
    "Q....",
    "QZQ..",
    "QXXZ.",
    ".QZZZ",
    "QZX..",
    "QQ..."
  ];
  const jaw = [
    "..W..W.",
    "QRWRRWQ",
    ".QQQQQQ",
    "..XXQ.."
  ];
  const lure = [
    ".GG.",
    "GGGO",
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
    const a = frame % 48 * Math.PI / 24;
    const y = 1 + Math.round(0.65 * Math.sin(a));
    fin.forEach((row, j) => {
      const dx = Math.round((3 - j) * 0.25 * Math.sin(2 * a));
      for (let i = 0; i < row.length; i++) dot(1 + i + dx, y + 5 + j, row[i]);
    });
    paint(angler, 3, y);
    const turn = -0.32 + 0.58 * Math.max(0, Math.cos(a));
    jaw.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(8 + i, 9 + y + j + Math.round(i * turn), row[i]);
    });
    const x = 13 + Math.round(0.72 * Math.sin(a));
    const light = Math.cos(2 * a);
    paint(lure, x - 2, 2 + y);
    if (light > -0.6) dot(x - 1, 3 + y, "Y", 2);
    if (light > 0) {
      dot(x - 1, 2 + y, "W");
      dot(x, 3 + y, "W");
    }
    if (light > 0.6) dot(x + 1, y, "Y");
    return canvas;
  };
})();
return lanternfish_8bit;
},
function(){
const redpanda_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", N: "#237942",
    U: "#4db349", H: "#733828", O: "#ca7026", J: "#aa5128",
    F: "#fff2ce"
  };
  const branch = [
    "......NU",
    ".....NUU",
    "......HO",
    "......HO",
    ".....HO.",
    ".....HO.",
    "....HO..",
    "....HO..",
    "...HO...",
    "...HO...",
    "..HO....",
    "..HO....",
    ".HO.....",
    "HO......"
  ];
  const tail = [
    ".OO.....",
    ".OOO....",
    "HHHH....",
    "OOOH....",
    ".HHH...O",
    ".OOOHOOJ",
    "..OOHHJ.",
    "...HH..."
  ];
  const cub = [
    "HH.....HH",
    "HFHOOOHFH",
    ".HOOOOOOH",
    ".OOFFOOFF",
    ".FHOKFFOK",
    ".FHHFFKFF",
    ".OFFFFFF.",
    ".OOOOJJ..",
    ".JOOOJJ..",
    ".DJJJJ...",
    "..DDDDBB.",
    "...DDDD.."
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
    const a = frame % 36 * Math.PI / 18;
    const climb = (1 - Math.cos(a)) / 2;
    const x = Math.round(climb), y = 2 - Math.round(2 * climb);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((i - 5) * Math.sin(a) * 0.26);
        dot(x + i, 5 + y + j + dy, row[i]);
      }
    });
    paint(branch, 8, 2);
    paint(cub, 3 + x, y);
    const reach = Math.round(0.75 * Math.sin(a));
    dot(11 + x, 5 + y - reach, "B", 3, 2);
    dot(8 + x, 8 + y, "D", 4, 2);
    dot(11 + x, 8 + y + reach, "K", 2, 2);
    return canvas;
  };
})();
return redpanda_8bit;
},
function(){
const warhorn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", H: "#733828", I: "#ffdf9e",
    F: "#fff2ce", T: "#ea9647", R: "#f43c49", E: "#bf1c39",
    P: "#ff8980"
  };
  const horn = [
    ".........GGGG..",
    "........GYHHHG.",
    "........IGHHHHG",
    ".......IFFGGHHG",
    "......GGFFFFGGG",
    "GG...GFGGFFFI..",
    "GGIIFGFFFGGI...",
    "..ITTGIIIIG....",
    "...R.RRRII.....",
    "....RRR........"
  ];
  const cord = [
    ".R..",
    ".GG.",
    ".EPP",
    ".E.E"
  ];
  const wave = [
    "YY..",
    "..Y.",
    "...Y"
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
    const lift = Math.max(0, Math.sin((t + 1) * Math.PI / 39));
    horn.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((i - 5) * -0.19 * lift);
        dot(i, 4 + j + dy, row[i]);
      }
    });
    cord.forEach((row, j) => {
      const shift = Math.round(j * Math.sin(t * Math.PI / 12) * 0.38);
      for (let i = 0; i < row.length; i++) dot(5 + i - shift, 12 + j, row[i]);
    });
    for (const start of [8, 16]) {
      const k = t - start;
      if (k >= 0 && k < 16) paint(wave, 10 + Math.round(k / 7.5), 2 - Math.round(k / 7.5));
    }
    return canvas;
  };
})();
return warhorn_8bit;
},
function(){
const omeletrice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", M: "#7e1933", Y: "#fff28a",
    G: "#ffbf2f", W: "#fffefd", L: "#adec55", U: "#4db349",
    C: "#daeaff", O: "#ca7026", V: "#154336", H: "#733828",
    S: "#8893b6"
  };
  const dish = [
    ".....YYYYY......",
    "...GYYYGGGGG....",
    "..GYYGGGGGGGG...",
    ".WGGGGGGGGGGGLU.",
    "WWGGGGGGGGGYULUU",
    "WCOGGGGGGGGGVVUW",
    "CWWHOOOOOOOOWWWC",
    ".CWWWWWWWWWWWWC.",
    "..CCCCCCCCCCCC..",
    "....SSSSSSSS...."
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
    const stage = (frame % 60 + 24) % 60;
    paint(dish, 0, 4);
    const end = Math.min(28, stage - 3);
    const start = Math.max(0, (stage - 45) * 2);
    for (let j = start; j <= end; j++) {
      const x = 3 + Math.round(j / 3);
      const y = 7 - Math.round(0.7 * Math.sin(j * Math.PI / 28) + Math.sin(j * Math.PI / 6));
      if (j % 12 === 9) dot(x, y + 1, "M");
      dot(x, y, "R");
      if (j % 12 === 3) dot(x, y, "P");
    }
    if (stage < 4) dot(3, 1 + 2 * stage, "R", 2, 2);
    return canvas;
  };
})();
return omeletrice_8bit;
},
function(){
const airship_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", T: "#ea9647", O: "#ca7026", c: "#258ee8",
    F: "#fff2ce", b: "#2a56ae", Y: "#fff28a", I: "#ffdf9e",
    H: "#733828", J: "#aa5128", Z: "#10959a", Q: "#0b5263"
  };
  const balloon = [
    "c....ccFFFFc....",
    "cc..FcFFFFFcFF..",
    "cccFccFFFFFccFF.",
    "ccFFcFFGbbGFcFFF",
    "bbYYcFFbbbbFcFFI",
    "bbIYccYYYYYccYI.",
    "bbb.IcYYYYYcII..",
    "b....bcIIIIc....",
    ".....H..H..H....",
    ".....H..H..H...."
  ];
  const cabin = [
    "..GGGGGGGG.",
    "JJJZOQZOQZJ",
    "...JJJJJJJ.",
    "....HHHH..."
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
    const a = frame % 48 * Math.PI / 24;
    const y = 1 + Math.round(Math.sin(a) * 0.7);
    paint(balloon, 0, y);
    paint(cabin, 3, y + 10);
    const scale = Math.cos(a * 8);
    for (let i = -3; i <= 3; i++) {
      dot(3 + Math.sign(i), y + 10 + Math.round(i * scale), i < 0 ? "T" : "O", 2);
    }
    dot(3, y + 10, "G", 2);
    return canvas;
  };
})();
return airship_8bit;
},
function(){
const waterfall_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", n: "#bcf4ff", U: "#4db349", L: "#adec55",
    N: "#237942", c: "#258ee8", d: "#64ceff", B: "#59587b",
    A: "#acbfe0", S: "#8893b6", b: "#2a56ae", Z: "#10959a"
  };
  const wall = [
    "..........ULLU..",
    "..ULU.WWWWUUUUN.",
    ".ULLUWWWWWWNNNUU",
    "UNNNNcdnndcBAAN.",
    ".BSSBcdnndcBAAB.",
    ".BSSBcdnndcBAAB.",
    ".BSSBcdnndcBAAB.",
    ".ULUUcdnndcbSBB.",
    ".NNNbcdnndcbUUNN",
    "..SSbcdnndcbBNNB",
    ".BBBcddnnddcSSBB",
    ".BBbcddnnddcbBBB",
    ".BZccddnnddccZB.",
    "ZccccccccccccccZ",
    ".ZZccccccccccZZ.",
    "...ZZZZZZZZZZ..."
  ];
  const foam = [
    "...WW..W...",
    ".WWWWWWWWW.",
    "nWnnWWnnnWn",
    "...cWncc..."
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
    paint(wall, 0, 0);
    for (let i = 0; i < 6; i++) {
      const top = (t * (i % 2 ? 2 : 3) + i * 7) % 36;
      for (let j = 0; j < 3; j++) {
        const y = 2 + (Math.floor(top / 3) + j) % 12;
        const x = 5 + i + Math.round((i - 2) * y * y / 440);
        dot(x, y, i % 2 ? "n" : "W");
      }
    }
    const a = t * Math.PI / 6;
    foam.forEach((row, j) => {
      const x = 2 + Math.round(Math.sin(a + j * 0.5) * 0.65);
      for (let i = 0; i < row.length; i++) dot(x + i, 11 + j + Math.round(Math.cos(a) * 0.6), row[i]);
    });
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 7) % 12) / 12;
      dot(3 + Math.round(2.4 * i + (i - 2) * u), 11 - Math.round(2 * Math.sin(u * Math.PI)), "W");
    }
    return canvas;
  };
})();
return waterfall_8bit;
},
function(){
const chalkboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", N: "#237942", J: "#aa5128",
    V: "#154336", W: "#fffefd", C: "#daeaff", S: "#8893b6",
    G: "#ffbf2f"
  };
  const block = [
    "GGS",
    "GGS",
    "GGS",
    "GGS",
    "GGS",
    "GGS"
  ];
  const flat = [
    "SSSSSS",
    "GGGGGG"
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
    const k = (frame % 84 + 39) % 84;
    dot(0, 2, "T", 16, 12);
    dot(1, 2, "I", 14);
    dot(1, 3, "N", 14, 10);
    dot(1, 3, "V", 14);
    dot(0, 13, "J", 16);
    const path = [[8,4],[11,11],[3,6],[13,6],[5,11],[8,4]];
    const swipe = Math.min(11, Math.max(0, Math.round((k - 54) * 0.74)));
    for (let j = 0; j <= Math.min(40, k); j++) {
      const part = Math.min(4, Math.floor(j / 8));
      const u = j / 8 - part;
      const [x1, y1] = path[part], [x2, y2] = path[part + 1];
      const x = Math.round(x1 + u * (x2 - x1));
      const y = Math.round(y1 + u * (y2 - y1));
      if (part === 2 && x > 3 + swipe) dot(x - 1, y, "W");
      if (x >= 3 + swipe) dot(x, y, "W");
      if (j === k) {
        dot(x + 1, y - 1, "C");
        dot(x + 2, y - 2, "W");
      }
    }
    if (k < 49 || k > 80) paint(flat, 1, 12);
    else if (k < 54) paint(block, 2, 5 + 54 - k);
    else if (k <= 69) paint(block, 1 + Math.min(swipe, 10), 4 + Math.round(Math.sin((k - 54) * Math.PI / 3)));
    else {
      const u = (k - 69) / 12;
      paint(u < 0.5 ? block : flat, 11 - Math.round(10 * u), 4 + Math.round(7 * u));
    }
    return canvas;
  };
})();
return chalkboard_8bit;
},
function(){
const levelstairs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", S: "#8893b6", B: "#59587b",
    A: "#acbfe0", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    O: "#ca7026", L: "#adec55", U: "#4db349", V: "#154336"
  };
  const stone = [
    "..........CCCCCC",
    "..........SSSSSB",
    "..........SSSSSB",
    ".....CCCCCAAAAAB",
    ".....SSSSBSSSSSB",
    ".....SSSSBSSSSSB",
    "CCCCCAAAABAAAAAB",
    "SSSSBSSSSBSSSSSB",
    "SSSSBSSSSBSSSSSB",
    "BBBBBBBBBBBBBBBB"
  ];
  const token = [
    ".GGG.",
    "GYFFG",
    "GGFFG",
    "GFGGO",
    ".OOO."
  ];
  const arrow = [
    "...L...",
    "..LLU..",
    ".LUUUU.",
    "UUUUUUU",
    "..VUU..",
    "..VUU.."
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
    const k = (frame % 60 + 27) % 60;
    const step = Math.min(2, Math.max(0, (k - 5) / 12));
    const u = Math.max(0, Math.min(1, (k - 43) / 15));
    const x = Math.round(5 * step - 10 * u);
    const y = 7 + Math.round(-3 * step - 1.5 * Math.abs(Math.sin(step * Math.PI)) + 6 * u - 3 * Math.sin(u * Math.PI));
    paint(stone, 0, 6);
    paint(token, x, y);
    if (k >= 29 && k <= 43) {
      paint(arrow, 4, 2 - Math.round(2 * Math.sin((k - 29) * Math.PI / 14)));
      if (k > 31 && k < 39) {
        dot(13, 1, "W", 3);
        dot(14, 0, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return levelstairs_8bit;
},
function(){
const basket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", B: "#59587b", S: "#8893b6",
    c: "#258ee8", W: "#fffefd", b: "#2a56ae", R: "#f43c49",
    P: "#ff8980", M: "#7e1933", E: "#bf1c39"
  };
  const crate = [
    "ccccccc",
    "cccWWcb",
    "cccWWcb",
    "cccWWcb",
    "cYYWWcb",
    "cccWWcb",
    "bbbbbbb"
  ];
  const basket = [
    "RPPPPPPPPPPPPPPR",
    "RRRRRRRRRRRRRRRR",
    ".MMMMMMMMMMMMMM.",
    ".RR..RR..RR..RR.",
    ".RR..RR..RR..RR.",
    "..R..RR..RR..R..",
    "..ERRRRRRRRRRE..",
    "...MMMMMMMMMM..."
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
    const k = (frame % 60 + 13) % 60;
    const u = Math.max(0, Math.min(1, (k - 9) / 13));
    const lift = Math.max(0, Math.min(1, (k - 42) / 14));
    const y = Math.round(7 * u * u - 7 * lift);
    const fold = Math.min(1, Math.max(0, (k - 20) / 9), Math.max(0, (54 - k) / 10));
    const bounce = k >= 22 && k < 30 ? Math.round(0.7 * Math.sin((k - 22) * Math.PI / 4)) : 0;
    paint(crate, 5, y + bounce);
    paint(basket, 0, 7 + bounce);
    for (const side of [-1, 1]) {
      const pin = side < 0 ? 2 : 13;
      for (let h = 0; h <= 7; h++) {
        const x = pin - side * Math.round(h * (0.68 - 0.82 * fold));
        const py = 8 + bounce - Math.round(h * (1 - 0.8 * fold));
        dot(x, py, side < 0 ? "B" : "S", 2);
      }
      dot(pin, 7 + bounce, "G", 2, 2);
      dot(pin, 7 + bounce, "Y");
    }
    return canvas;
  };
})();
return basket_8bit;
}
]);
