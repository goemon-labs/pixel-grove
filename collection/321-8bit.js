window.pixelBatch("321-8bit",[
function(){
const beeknight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", G: "#ffbf2f", D: "#453049", X: "#3bd7bf",
    R: "#f43c49", H: "#733828", K: "#251728", n: "#bcf4ff",
    C: "#daeaff", B: "#59587b"
  };
  const guard = [
    ".G.....G..",
    "..D...D...",
    "..GGDDGG..",
    ".GGDDGGGG.",
    ".GGGGGGGGG",
    ".GDDDXDDX.",
    "..DDDXDDX.",
    "RRRHHDDDD.",
    "..GGGRRR..",
    ".GKKKGGGG.",
    ".KGGGKKKK.",
    "..KKKKKK..",
    "..GDD..GG.",
    "..DDD..DD."
  ];
  const fly = [
    "nW...",
    "nWWn.",
    ".nWWn",
    "..nWn",
    "...nn"
  ];
  const flick = [
    ".n...",
    ".nW..",
    ".nW..",
    "..Wn.",
    "..Wn.",
    "...nn"
  ];
  const flat = [
    "nWWnn.",
    ".nnWWW",
    "...nnn"
  ];
  const shaft = [
    "...........BC",
    ".........GCB.",
    "...BBBHHGG...",
    ".HHGBB.......",
    "HH..........."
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
    const k = (frame % 36 + 19) % 36;
    const phase = k * Math.PI / 18;
    const y = 1 + Math.round(Math.sin(phase) * 0.62);
    const jab = Math.max(0, 1 - Math.abs(k - 19) / 5);
    const x = Math.round(jab * 0.7);
    const flap = Math.round(Math.sin(phase * 9));
    if (flap > 0) paint(flick, x, 3 + y);
    else if (flap < 0) paint(flat, x, 6 + y);
    else paint(fly, x, 4 + y);
    paint(guard, 2 + x, y);
    paint(shaft, 1 + Math.round(2 * jab), 7 + y - x);
    if (k === 19 || k === 20) {
      dot(14, y + 5, "W", 1, 3);
      dot(13, y + 6, "W", 3);
    }
    return canvas;
  };
})();
return beeknight_8bit;
},
function(){
const sandcastle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", T: "#ea9647", H: "#733828", c: "#258ee8",
    b: "#2a56ae", I: "#ffdf9e", K: "#251728", p: "#ff90b5",
    u: "#ffcedc", J: "#aa5128"
  };
  const castle = [
    ".......Hccc.....",
    ".......Hbb......",
    ".......H........",
    "....II.II.II....",
    "....TTTTTTTT....",
    "....OOOOOOOO....",
    ".....ITTTTO.....",
    ".....IITTTT.....",
    "....IIITTTTT....",
    "...TTTTTKTTKT...",
    "..TTpuTTKTTKT...",
    ".TTTppTTTHTTTO..",
    ".OTTTTTTTTTTTTT.",
    "OOIIIIOTTTTTIIIO",
    "HHOOOOOOOOOOOOHH"
  ];
  const left = [
    "T.T.T",
    "IITTT",
    "OOOOO",
    ".ITTO",
    ".ITJO",
    ".ITJO",
    ".ITTO",
    ".TTTO"
  ];
  const right = [
    "I.I.I",
    "TTTTT",
    "OOOOO",
    "ITTJ.",
    "ITJO.",
    "ITJO.",
    "ITTO.",
    "TTOO."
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
    const a = t * Math.PI / 24;
    for (const side of [-1, 1]) {
      const h = Math.round(4 + 5 * side * Math.sin(a));
      paint(side < 0 ? left : right, side < 0 ? 0 : 11, 4 + Math.round(h * 0.34));
      for (let i = 0; i < 3; i++) {
        const y = 20 + (t * 2 + i * 9) % 24;
        if (y > 21 + h) dot(side < 0 ? i % 2 : 15 - i % 2, Math.round(y / 3.4), i % 2 ? "O" : "T");
      }
    }
    paint(castle, 0, 0);
    return canvas;
  };
})();
return sandcastle_8bit;
},
function(){
const lemur_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", U: "#4db349", B: "#59587b", P: "#ff8980",
    V: "#154336", R: "#f43c49", E: "#bf1c39", D: "#453049",
    G: "#ffbf2f"
  };
  const tail = [
    "....KKK",
    "...WWKK",
    "..KWW..",
    ".KKK...",
    ".WW....",
    ".WW....",
    "KK.....",
    "KK.....",
    "WW.....",
    ".KK....",
    ".KKWW..",
    "..KWWKK",
    "....WKK"
  ];
  const body = [
    "...SSS......",
    "..AAACC.....",
    ".SSSCCC...UU",
    "SSSSSBBCPPVR",
    "SSSSSBBBRRRE",
    "SSSBBBBBBEE.",
    ".BBBCCDBB...",
    ".DDD...DD..."
  ];
  const head = [
    "....AAAA...",
    ".AAAAAAAAB.",
    "ACAAWWWAAA.",
    "ADAWDDDWDD.",
    ".DWDGKDWGK.",
    "..WDDDCKKD.",
    "...WWWWCW..",
    "....BBB...."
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
    tail.forEach((row, j) => {
      const dx = Math.round((12 - j) * Math.sin(a + j / 4) / 8);
      for (let i = 0; i < row.length; i++) dot(1 + i + dx, j, row[i]);
    });
    paint(body, 4, 8);
    const look = Math.max(0, Math.sin(a));
    head.forEach((row, j) => {
      const dx = Math.round((5 - j) * look * 0.16);
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((1 + (i - 5) * 0.24) * look);
        dot(5 + i + dx, 2 + j + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return lemur_8bit;
},
function(){
const magiclamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", i: "#cbb7ff", R: "#f43c49", P: "#ff8980",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", M: "#7e1933",
    F: "#fff2ce", X: "#3bd7bf", Q: "#0b5263", H: "#733828",
    h: "#9c6cfa", g: "#7241b1", u: "#ffcedc"
  };
  const lamp = [
    ".......R.......",
    "......PRR.....O",
    ".....GYMGG...OG",
    ".GGGGFFFFGGGGGO",
    "GY..OOOOOOOOGO.",
    "G..GYYFFGGGGG..",
    "OGGGGGGXXXGO...",
    "..OOOGGQQGO....",
    ".....OOOOO.....",
    "....GYYYYGG....",
    "....HHHHHHH...."
  ];
  const curl = [
    ".hhhh..",
    "hhiiig.",
    "hi.ggg.",
    "ghhhhg.",
    "...ghhh",
    ".....hg",
    ".....g."
  ];
  const puff = [
    ".ii",
    "iui",
    ".g."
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
    const a = t * Math.PI / 30;
    paint(lamp, 0, 5);
    curl.forEach((row, j) => {
      const dx = Math.round((6 - j) * 0.17 * Math.sin(a + j * 0.5));
      for (let i = 0; i < row.length; i++) dot(9 + i + dx, j, row[i]);
    });
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 15) % 30;
      const x = 6 - Math.round(k / 6);
      if (k < 22) paint(puff, x, 2 - Math.round(k / 12));
      else {
        dot(x + 1, 1, "i");
        if (k < 26) {
          dot(x, 1, "i", 3);
          dot(x + 1, 0, "i", 1, 3);
        }
      }
    }
    if (t > 23 && t < 36) {
      const r = Math.round((1 + 2 * Math.sin((t - 24) * Math.PI / 12)) / 3);
      dot(4 - r, 10, "W", 2 * r + 1);
      dot(4, 10 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return magiclamp_8bit;
},
function(){
const mochi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", F: "#fff2ce", O: "#ca7026", T: "#ea9647",
    J: "#aa5128", C: "#daeaff", K: "#251728", Q: "#0b5263",
    D: "#453049", B: "#59587b", I: "#ffdf9e"
  };
  const cake = [
    "....WWWWWWWW....",
    "..WWWWWWWWWWWW..",
    ".FWWWWWWWWWWOOF.",
    "FTOOWWWWWWWWOJOW",
    "CFFWWKQQDDDKWWFC",
    "CCCFFKQQDDDKFFCC",
    ".CCCCKQQDDDKCCC.",
    "..BBBKQQDDDKBB..",
    ".....KKKKKK....."
  ];
  const dome = [
    "...FTTTT....",
    "..FTTOOOFF..",
    ".FWWWWIWWWF.",
    "WWWWWWWWWWWW",
    "WFWWWWWWWWWF",
    "CFWWWWWWWWFC",
    ".CFWWWWWWFC.",
    "..CCCFFCCC..",
    "....CCCC...."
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
    const k = (t + 32) % 60;
    const inflate = (1 - Math.cos(Math.min(1, k / 35) * Math.PI)) / 2;
    const settle = Math.max(0, Math.min(1, (k - 35) / 9));
    const height = Math.round(10 + 20 * inflate - 9 * settle - Math.max(0, k - 49));
    paint(cake, 0, 7);
    const h = Math.round(height * 0.3);
    for (let j = 0; j < h; j++) {
      const row = dome[Math.round(j * 8 / (h - 1))];
      for (let i = 0; i < row.length; i++) dot(2 + i, 11 - h + j, row[i]);
    }
    if (k > 37 && k < 56) {
      const lift = k - 38;
      for (let j = 0; j < 4; j++) {
        const dx = Math.round(0.75 * Math.sin(j + t / 3));
        dot(10 + dx, 3 + j - Math.round(lift * 0.17), "W");
        if (lift > 4) dot(5 + (j === 2 ? 1 : 0), 4 + j - Math.round(lift * 0.17), "C");
      }
    }
    return canvas;
  };
})();
return mochi_8bit;
},
function(){
const greenhouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    C: "#daeaff", U: "#4db349", N: "#237942", p: "#ff90b5",
    L: "#adec55", V: "#154336", M: "#7e1933", O: "#ca7026",
    J: "#aa5128", Z: "#10959a", F: "#fff2ce"
  };
  const glass = [
    "....WWWWWWWW....",
    "...WcWddddddW...",
    "..WcccWddddddW..",
    ".WcccdWdddddddW.",
    "WcccccWddddddddW",
    "WWWWWWWWWWWWWWWW",
    "WnnnnnnnWddddddW",
    "WnnnnnnnWddddddW",
    "WnnnnnnnWddddddW",
    "WnnnnnnnWddddddW",
    "WnnnnnnnWddddddW",
    "WnnnnnnnWddddddW",
    "WnnnnnnnWddddddW",
    "CCCCCCCCCCCCCCCC"
  ];
  const plants = [
    "..U......UU...",
    "U.U.....UUN..p",
    "ULV.....NV.UpM",
    ".V.......V..V.",
    "OOO.....OOO.OO",
    ".JJ.....JJJ.JJ"
  ];
  const door = [
    "CZZZC..C",
    "CdddC..C",
    "CdddC..C",
    "CddFC..C",
    "CdddC..C",
    "CdddC..C"
  ];
  const vent = [
    "WWWWW...",
    ".WdddW..",
    "..WdddW.",
    "...WWWWW"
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
    const open = (1 - Math.cos(t * Math.PI / 24)) / 2;
    paint(glass, 0, 2);
    plants.forEach((row, j) => {
      const bend = Math.round(Math.max(0, 4 - j) * 0.23 * open * Math.sin(t * Math.PI / 6));
      for (let i = 0; i < row.length; i++) dot(1 + bend + i, 9 + j, row[i]);
    });
    paint(door, 4, 9);
    if (open > 0.35) dot(10, 4, "Z", 3, 2);
    vent.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round((i - 1) * open * 0.54);
        dot(8 + i, 3 + j - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return greenhouse_8bit;
},
function(){
const peacock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", N: "#237942", V: "#154336", L: "#adec55",
    G: "#ffbf2f", a: "#202e63", W: "#fffefd", X: "#3bd7bf",
    c: "#258ee8", b: "#2a56ae", K: "#251728", O: "#ca7026",
    U: "#4db349"
  };
  const eye = [
    ".G.",
    "GaG",
    ".G.",
    ".N."
  ];
  const peafowl = [
    "......X.X.X.",
    ".......XXX..",
    "......ccccb.",
    "......ccWKO.",
    "......acWWGG",
    "......acc...",
    "......acc...",
    "..XXUUcccb..",
    ".UULLUUNcc..",
    "UULUUNNccb..",
    ".NNNNaccc...",
    "....aaab....",
    "....O.O.....",
    "...GG.GG...."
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
    const k = (frame % 60 + 29) % 60;
    const spread = Math.min(1, k / 19, (60 - k) / 17);
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
      const angle = i * (0.045 + 0.245 * spread);
      const shift = -Math.round(i * 0.66 * spread);
      const down = Math.round(i * i * 0.15);
      for (let r = 0; r < 12; r++) {
        const x = 8 + Math.round(r * Math.sin(angle) + shift * r / 12);
        const y = 13 - Math.round(r * Math.cos(angle)) + down;
        dot(x - 1, y, "N", 3);
        dot(x, y, r > 7 ? "L" : "V");
      }
      const x = 8 + Math.round(12 * Math.sin(angle)) + shift;
      const y = 13 - Math.round(12 * Math.cos(angle)) + down;
      paint(eye, x - 1, y - 1);
      const lit = k - (i + 3) * 3 - 19;
      if (lit >= 0 && lit < 7) {
        if (lit >= 2 && lit <= 4) dot(x, y - 1, "Y", 1, 3);
        dot(x, y, "W");
      }
    }
    paint(peafowl, 3, 3);
    return canvas;
  };
})();
return peacock_8bit;
},
function(){
const mortar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", U: "#4db349", N: "#237942", W: "#fffefd",
    V: "#154336", S: "#8893b6", B: "#59587b", T: "#ea9647",
    O: "#ca7026", I: "#ffdf9e", H: "#733828", A: "#acbfe0",
    C: "#daeaff"
  };
  const herbs = [
    "....N...........",
    "...NLN..........",
    "UU.NNLN.........",
    ".UULUNN..WWWW...",
    "..VULUNNSSSSSWW.",
    "WWSSNLLLLUUNSSSW",
    "WBBBVUUUUNNBBBBW",
    ".WWBBBBBBBBBBWW."
  ];
  const stick = [
    "......TT.",
    ".....TTOO",
    "....ITOHH",
    "...ITOOH.",
    "..ITOOH..",
    ".TOOOH...",
    "TOOOH....",
    "OOOH.....",
    ".OH......"
  ];
  const bowl = [
    "W..............W",
    "AWWW........WWWA",
    ".CWWWWWWWWWWWWC.",
    ".CCCCCCCCCCCCCA.",
    "..AACCCCCCCCAA..",
    "...AAAAAAAAAA...",
    "....BBBBBBBB...."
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
    const a = t * Math.PI / 18;
    paint(herbs, 0, 2);
    stick.forEach((row, j) => {
      const dx = Math.round((1.1 + (7 - j) * 0.16) * Math.cos(a));
      const dy = Math.round(0.68 * Math.sin(a));
      for (let i = 0; i < row.length; i++) dot(5 + i + dx, 1 + j + dy, row[i]);
    });
    paint(bowl, 0, 9);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 5) % 18 / 18;
      if (u < 0.85) {
        const x = Math.round(6 + (i - 1) * (0.7 + 3 * u));
        const y = Math.round(8 - (3 + i * 0.6) * Math.sin(u * Math.PI));
        dot(x, y, i % 2 ? "L" : "U");
      }
    }
    return canvas;
  };
})();
return mortar_8bit;
},
function(){
const mysterydoor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", Y: "#fff28a", K: "#251728", G: "#ffbf2f",
    O: "#ca7026", S: "#8893b6", B: "#59587b", A: "#acbfe0",
    D: "#453049", U: "#4db349", L: "#adec55", N: "#237942",
    V: "#154336", d: "#64ceff", W: "#fffefd", c: "#258ee8",
    a: "#202e63"
  };
  const cave = [
    "KKKKKKKK",
    "KKKKKKKK",
    "KKKKKKKK",
    "KKKKKKKK",
    "KKKKKKKK",
    "KKKYYKKK",
    "KKKGGKKK",
    "KKOYYOKK",
    "KKGGGGKK",
    "KOOOOOOK",
    "KGGGGGGK",
    "YYYYYYYY",
    "OOOOOOOO"
  ];
  const bricks = [
    "SSSBBSSS",
    "SSSBBSSS",
    "AAABBAAA",
    "SSSBBSSS",
    "SSSBBSSS",
    "DDDDDDDD",
    "AAABBAAA",
    "SSSBBSSS",
    "SSSBBSSS",
    "DDDDDDDD",
    "AAABBAAA",
    "SSSBBSSS",
    "SSSBBSSS"
  ];
  const arch = [
    "..ULU.........U.",
    ".UUUSSSBSSSSBUUU",
    "UUUNBBBBBBBBUUUN",
    ".NSUU......NNSUN",
    ".SSU........BSSV",
    ".UUN........BSSB",
    ".USB........BBBB",
    ".SSB........BSSB",
    ".SSB........BSSB",
    ".BBB........BSSB",
    ".AAA........BBBB",
    ".SSB........AAAA",
    ".SSB........BSSB",
    ".SSB........BSSB",
    "AAAA........AAAA",
    "BBBB........BBBB"
  ];
  const gem = [
    ".d.",
    "dWc",
    "aca",
    ".a."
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
    const k = (frame % 72 + 34) % 72;
    const slide = Math.round(14 * Math.max(0, Math.min(1, (k - 13) / 16, (67 - k) / 16)));
    paint(cave, 4, 3);
    bricks.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + (i < 4 ? -1 : 1) * Math.round(slide * 2 / 7);
        if (x >= 0 && x < 8) dot(4 + x, j + 3, row[i]);
      }
    });
    paint(arch, 0, 0);
    paint(gem, 12, k > 8 && k < 64 ? 6 : 5);
    if (k > 8 && k < 16) {
      dot(12, 7, "n", 3);
      dot(13, 6, "n", 1, 3);
    }
    if (k >= 25 && k < 49) {
      const r = Math.round(Math.sin((k - 25) * Math.PI / 24));
      dot(7 - r, 5, "Y", 2 * r + 1);
      dot(7, 5 - r, "Y", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return mysterydoor_8bit;
},
function(){
const profile_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", Y: "#fff28a", d: "#64ceff", c: "#258ee8",
    W: "#fffefd", b: "#2a56ae", C: "#daeaff", R: "#f43c49",
    G: "#ffbf2f", I: "#ffdf9e", O: "#ca7026", H: "#733828",
    K: "#251728", L: "#adec55", U: "#4db349", V: "#154336"
  };
  const badge = [
    ".....ddddd.....",
    "...ddddddddd...",
    "..dddcWWWccdd..",
    "..dccWWWWWccd..",
    ".dcccWWWWWcccd.",
    "dccccWWWWWccccd",
    "dcccccWWWcccccd",
    "dcccccccccccccd",
    "dccccWWWWWccccb",
    "dcccWWWWWWWcccb",
    ".bccWWWWWWWccb.",
    "..bcWWWWWWWcb..",
    "..bbbCCCCCbbb..",
    "....bbbbbbb....",
    ".....aaaaa....."
  ];
  const pencil = [
    ".....R.",
    "....CRR",
    "...YGC.",
    "..YGG..",
    ".IGO...",
    "IIH....",
    "K......"
  ];
  const check = [
    "......LU",
    ".....LUU",
    "U...LUU.",
    "UL.LUU..",
    ".ULUU...",
    "..UV...."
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
    const k = (frame % 60 + 12) % 60;
    paint(badge, 0, 0);
    const length = Math.round(12 * Math.min(1, Math.max(0, (k - 9) / 16)));
    if (k > 9 && k < 33) {
      for (let j = 0; j < length; j++) dot(6 + Math.round(j / 3), 14 - Math.round(j * 0.2), "a");
    }
    if (k >= 4 && k < 33) {
      const y = 8 + Math.round((k < 9 ? k - 9 : 0) / 3) - Math.round(length / 5);
      paint(pencil, 6 + Math.round(length / 4), y);
    }
    if (k >= 33 && k < 56) {
      const bounce = k < 39 ? Math.round(Math.sin((k - 33) * Math.PI / 6)) : 0;
      paint(check, 8, 10 - bounce);
      if (k > 36 && k < 45) {
        dot(12, 8, "Y", 3);
        dot(13, 7, "Y", 1, 3);
      }
    }
    return canvas;
  };
})();
return profile_8bit;
}
]);
