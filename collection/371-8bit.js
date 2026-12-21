window.pixelBatch("371-8bit",[
function(){
const hunter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", c: "#258ee8", G: "#ffbf2f", d: "#64ceff",
    J: "#aa5128", t: "#ffdab3", K: "#251728", P: "#ff8980",
    s: "#f39964", H: "#733828", b: "#2a56ae", Z: "#10959a",
    O: "#ca7026", T: "#ea9647"
  };
  const hunter = [
    "....ccccccc..",
    "..ccWWWWWWWc.",
    ".WWGWWWWWWWWW",
    ".WGdGWWWWWWWW",
    "WWWGJJJJJttJt",
    "WWWJtttKtttKt",
    ".WWWtPtttttts",
    "..WWWWttttts.",
    ".WWcWWWWWccc.",
    "..ccccWcccccc",
    "..ccccWcccccc",
    "..HHHHGGHHHH.",
    "..bbbbbbbbbb.",
    "..WWW...WWW..",
    "..JJJJ..JJJJ.",
    "..HHHH..HHHH."
  ];
  const glasses = [
    ".....KKKKKKK",
    "....KKZdKKZd",
    "..OOKKZZKKZZ",
    ".WTTJKKKKKOO",
    "ccWOJ....JTT",
    "ccc........."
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
    const k = (frame + 8) % 60;
    const lift = Math.min(1, Math.max(0, (k - 9) / 9), Math.max(0, (51 - k) / 9));
    const scan = Math.round(.7 * lift * Math.sin((k - 18) * Math.PI / 12));
    const x = 3 + scan - Math.round(1 - lift);
    paint(hunter, 0, 0);
    paint(glasses, x, 4 + Math.round(4 * (1 - lift)));
    if (k >= 20 && k < 31) dot(x + 7 + Math.round((k - 20) * .4), 5, "W");
    return canvas;
  };
})();
return hunter_8bit;
},
function(){
const mushroommimic_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", L: "#adec55", f: "#49266a", K: "#251728",
    G: "#ffbf2f", P: "#ff8980", W: "#fffefd", M: "#7e1933",
    T: "#ea9647", H: "#733828", g: "#7241b1", h: "#9c6cfa",
    I: "#ffdf9e"
  };
  const body = [
    "....ffKKKKKK..",
    "...fKKKKKKKKK.",
    "...KKKKGKKKGK.",
    "...KKPKKKKKKK.",
    "....KKWWMMWWK.",
    "....TKKWMMWK..",
    "....T.KKKK.T..",
    "..HHH......HHH"
  ];
  const cap = [
    ".....gggg.....",
    "...ghhWWggg...",
    "..hWWghhggWg..",
    ".ghWWgggggWWg.",
    ".ggggggggggggg",
    "ffffffffffffff",
    ".IIITIITIIIIT."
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
    const k = (frame + 8) % 36;
    const jump = Math.max(0, 1 - ((k - 13) / 12) ** 2);
    const y = 3 - Math.round(3 * jump);
    const squash = k >= 25 ? Math.round(Math.sin((k - 25) * Math.PI / 11)) : 0;
    paint(body, 1, y + 5);
    const hood = squash ? cap.filter((_, i) => i !== 4) : cap;
    paint(hood, 1, y + squash);
    for (let i = 0; i < 7; i++) {
      const age = k - i;
      if (age < 0 || age > 22) continue;
      const x = Math.round(7.5 + (i - 3) * (1.4 + age * .05));
      const h = (6.5 - Math.abs(i - 3) * .55) * Math.sin(age * Math.PI / 22);
      const v = Math.round(5.5 + i * .32 - h);
      dot(x, v, "L");
      if (i % 3 === 0) dot(x, v + 1, "N");
    }
    return canvas;
  };
})();
return mushroommimic_8bit;
},
function(){
const elephant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", n: "#bcf4ff", S: "#8893b6", A: "#acbfe0",
    u: "#ffcedc", p: "#ff90b5", K: "#251728", F: "#fff2ce",
    B: "#59587b", C: "#daeaff"
  };
  const calf = [
    "........SS...",
    "....SSSAAAAA.",
    "...SuuuSAAAAA",
    "..SSupppSAKAA",
    ".SASupppSAKAA",
    "SSASpppSAAAAA",
    ".SSSSSSAAAAF.",
    ".SSSSSSSSSFF.",
    "SSSSBBBSSSB..",
    ".SSSB..SSSB..",
    ".CCC...CCC..."
  ];
  const trunkUp = [
    "...SS",
    "...SA",
    "...SA",
    "AAASA",
    ".SSS."
  ];
  const trunkMid = [
    "AA..AA",
    ".AAASA",
    "..SSS."
  ];
  const trunkLow = [
    "AA...",
    ".AA..",
    "..AAA",
    "..SSA"
  ];
  const trunkDown = [
    "AA..",
    ".AA.",
    ".AA.",
    ".AA.",
    ".SSA",
    "..CC"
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
    const k = (frame + 25) % 60;
    const lift = Math.max(0, Math.min(1, k / 13, (55 - k) / 13));
    paint(calf, 0, 5);
    const stage = Math.round(3 * lift);
    const trunk = [trunkDown, trunkLow, trunkMid, trunkUp][stage];
    paint(trunk, stage === 2 ? 10 : 11, [10, 10, 10, 7][stage]);
    if (k >= 12 && k <= 47) {
      for (let j = Math.max(0, k - 30); j < Math.min(k - 11, 25); j++) {
        const x = 14 - Math.round(.009 * j * j);
        const y = 6 - Math.round((2.35 * j - .08 * j * j) * .32);
        dot(x, y, "d");
        if ((j + k) % 6 < 2) dot(x - 1, y, "n");
      }
      if (k > 19) for (let i = 0; i < 3; i++) {
        const age = (k + 5 * i) % 16;
        const x = 12 - Math.round(.25 * age) - i;
        const y = 1 + Math.round((.1 * age * age - .7 * age + i) * .32);
        dot(x, y, "d");
      }
    }
    return canvas;
  };
})();
return elephant_8bit;
},
function(){
const locket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    M: "#7e1933", p: "#ff90b5", u: "#ffcedc", c: "#258ee8",
    d: "#64ceff", b: "#2a56ae", I: "#ffdf9e", F: "#fff2ce"
  };
  const chain = [
    "G........G",
    ".OG....GO.",
    "...G..G...",
    "...OGGO...",
    "...G..G...",
    "....GG...."
  ];
  const jewel = [
    "..GGGG..",
    ".GMMMMG.",
    "GMMppMMO",
    "GMpuupMO",
    "GppYYppO",
    "GupGGpuO",
    "GMuppuMO",
    "GMpMMpMO",
    ".OMMMMO.",
    "..OOOO.."
  ];
  const cover = [
    "..GGGG..",
    ".GYccGO.",
    "GcdWcccO",
    "GcdWccbO",
    "GcddcbbO",
    "GcccbbbO",
    "GccbbbbO",
    "GbbbbbGO",
    ".OGbbGO.",
    "..OOOO.."
  ];
  const inside = [
    "..GGGG..",
    ".GIIIIG.",
    "GIIIIIFG",
    "GIIIIFIG",
    "GIIIFIIG",
    "GIIFFIIG",
    "GIFIIIIG",
    "GIIIIIIG",
    ".OIIIIG.",
    "..OOOO.."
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
    const k = (frame + 31) % 72;
    const open = Math.max(0, Math.min(1, (k - 7) / 19, (64 - k) / 17));
    const angle = Math.cos(open * Math.PI);
    const hinge = 4 + Math.round(4 * open);
    const lid = angle < 0 ? inside : cover;
    const width = Math.max(1, Math.round(8 * Math.abs(angle)));
    paint(chain, hinge - 1, 0);
    paint(jewel, hinge, 6);
    dot(hinge - 1, 10, "G", 2, 2);
    lid.forEach((row, y) => {
      for (let j = 0; j < width; j++) {
        const x = angle < 0 ? hinge - j - 1 : hinge + j;
        dot(x, 6 + y, row[Math.floor((j + .5) * 8 / width)]);
      }
    });
    if (angle < 0) dot(hinge - 1, 9, "O", 1, 4);
    if (k >= 26 && k < 45) {
      dot(hinge + 3, 10, "W");
      if (k >= 30 && k < 42) {
        dot(hinge + 2, 10, "Y", 3);
        dot(hinge + 3, 9, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return locket_8bit;
},
function(){
const eggcup_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", W: "#fffefd",
    C: "#daeaff", c: "#258ee8", d: "#64ceff", b: "#2a56ae"
  };
  const egg = [
    "..GYYYYYG..",
    ".WWGYGGGWW.",
    ".WWWWWWWWW.",
    ".WWWWWWWWC.",
    ".WWWWWWWWC.",
    "cdWWWWWWCcc",
    "cddcccccccb",
    ".ccccccccb.",
    "..bbccbbb..",
    "....ccc....",
    "..ccccccc..",
    ".bbbbbbbbb."
  ];
  const shut = [
    "...WWWW...",
    "..WWWWWW..",
    ".WWWWWWWC.",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    ".W.W.WWW.."
  ];
  const rising = [
    "...WWWW...",
    "..WWWWWW..",
    ".WWWWWWWW.",
    ".WWWWWWWWC",
    "WWWWWWW.C.",
    "WW.WW.W...",
    ".W........"
  ];
  const tilted = [
    "..WWWW...",
    ".WWWWWW..",
    ".WWWWWWWC",
    "WWWWWW.C.",
    "WWWW.W...",
    "WWW......",
    ".W......."
  ];
  const openShell = [
    "..WWWC.",
    ".WWWWWC",
    "WWWWWWW",
    "WWWW.W.",
    "WW.W...",
    ".W....."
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
    const k = (frame + 30) % 60;
    const open = Math.min(1, Math.max(0, (k - 6) / 12), Math.max(0, (54 - k) / 13));
    paint(egg, 3, 4);
    const drip = Math.max(0, Math.min(1, (k - 16) / 21, (51 - k) / 10));
    if (drip > 0) {
      const h = Math.round(4 * drip);
      dot(9, 5, "G", 2, h + 1);
      dot(9, 5, "Y", 1, h + 1);
      dot(9, 6 + h, "G");
      dot(9, 5 + h, "F");
    }
    const stage = Math.round(open * 3);
    paint([shut, rising, tilted, openShell][stage], [4, 3, 2, 0][stage], [1, 1, 0, 0][stage]);
    return canvas;
  };
})();
return eggcup_8bit;
},
function(){
const cablebridge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", T: "#ea9647", j: "#482333", G: "#ffbf2f",
    O: "#ca7026", J: "#aa5128", I: "#ffdf9e", S: "#8893b6",
    U: "#4db349", N: "#237942", B: "#59587b", D: "#453049"
  };
  const rocks = [
    "..O..........O..",
    "..O..........O..",
    "..O..........O..",
    "..O..........O..",
    "..O..........O..",
    "UUOU........UOUU",
    "NNO..........ONN",
    "SSBD........DBSS",
    "SSB..........DBS",
    "SB............BB",
    ".B............B."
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
    const t = frame % 48, a = t * Math.PI / 24;
    const sag = x => Math.round((2.25 + .65 * Math.sin(a - x * .57)) * Math.sin((x - 2) * Math.PI / 11));
    paint(rocks, 0, 1);
    for (let x = 2; x <= 13; x++) {
      const y = 3 + sag(x);
      if (x === 5 || x === 10) dot(x, y + 1, "H", 1, 4);
      dot(x, y, "T");
      dot(x, y + 4, x % 2 ? "O" : "I");
      dot(x, y + 5, x % 2 ? "J" : "H");
    }
    for (let x = 2; x <= 13; x++) {
      const y = 5 + sag(x);
      if (x === 2 || x === 13) {
        dot(x, y, "J", 1, 4);
        dot(x, y, "G");
      } else dot(x, y, "j");
    }
    const fall = (t + 24) % 48;
    if (fall < 32) {
      const k = Math.max(0, fall - 18);
      dot(3 + Math.round(k / 7), 8 + Math.round(.028 * k * k), "S");
    }
    return canvas;
  };
})();
return cablebridge_8bit;
},
function(){
const venusflytrap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", W: "#fffefd", N: "#237942", U: "#4db349",
    L: "#adec55", R: "#f43c49", Y: "#fff28a", C: "#daeaff",
    K: "#251728"
  };
  const stem = [
    "....NN.........",
    ".....UU........",
    ".....NU........",
    "......NU.......",
    ".LUU..NU...UUUU",
    ".NLLUUNULLLUNN.",
    "..NNLLLULUNN...",
    "....NNUNNN....."
  ];
  const lower = [
    "...W.W.W.W.",
    ".NRRRRRRRRU",
    "..ULRRRRLU.",
    "...NLLLLU..",
    "....NNNN..."
  ];
  const upper = [
    "...UUUU..",
    "..ULLLLU.",
    ".UYLLLRRU",
    ".ULRRRWWU",
    "ULRRWW..W",
    "URWW.W...",
    "UW.......",
    "N........"
  ];
  const closing = [
    "....UUUU..",
    "..UULLLLUU",
    ".UYLLLRRRU",
    ".ULRRRWWRW",
    "ULRRWW..W.",
    "UW.W......",
    "N........."
  ];
  const closed = [
    "....UUUU...",
    "..UUYLLLUU.",
    ".UULLLLLLLU",
    "ULRRRRRRRRU",
    "N.W.W.W.W.."
  ];
  const fly = [
    "A.C",
    "KRK"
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
    const k = (frame + 7) % 60;
    const bite = Math.max(0, Math.min(1, (k - 21) / 3, (55 - k) / 14));
    paint(stem, 0, 9);
    paint(lower, 3, 7 - Math.round(bite));
    if (k <= 24 || k >= 53) {
      const dx = k <= 24 ? -Math.round(6 * Math.max(0, (k - 5) / 19)) : Math.round((60 - k) / 6);
      paint(fly, 13 + dx, 5 + Math.round(.8 * Math.sin(k * Math.PI / 4)));
    }
    const stage = Math.round(2 * bite);
    paint([upper, closing, closed][stage], 3, [0, 1, 3][stage]);
    return canvas;
  };
})();
return venusflytrap_8bit;
},
function(){
const metronome_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", S: "#8893b6", K: "#251728", Y: "#fff28a", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f"
  };
  const wood = [
    "......HHHHH.....",
    ".....JJOJOJJ....",
    ".....JHGOGHJ....",
    ".....JHGJJHJ....",
    "....JJHGOGHJJ...",
    "....JHHGJJHHJ...",
    "....JHHGOGHHJ...",
    "...JJHHGJJHHJJ..",
    "...JHHHGOGHHHJ..",
    "...JHHHGJGHHHJ..",
    "..JJHHHGGGHHHJJ.",
    "..JHHHHHHHHHHHJ.",
    "..JHHHHHHHHHHHJ.",
    ".JJJJJJJJJJJJJJJ",
    ".HHHHHHHHHHHHHHH",
    "..HHH.......HHH."
  ];
  const pivot = [
    ".G.",
    "GYG",
    ".O."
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
    const t = frame % 24;
    const angle = .56 * Math.cos(t * Math.PI / 12);
    paint(wood, 0, 1);
    const x = h => 8 + Math.round(h * Math.tan(angle));
    const length = Math.round(12 * Math.cos(angle));
    for (let h = 1; h <= length; h++) dot(x(h), 12 - h, "W");
    const h = Math.round(7 * Math.cos(angle));
    dot(x(h) - 1, 11 - h, "K", 3, 3);
    dot(x(h) - 1, 11 - h, "S", 3);
    paint(pivot, 7, 11);
    if (t % 12 < 3) {
      const side = t < 12 ? 15 : 1, y = t % 12 < 2 ? 3 : 2;
      dot(side - 1, y, "Y", 3);
      dot(side, y - 1, "Y", 1, 3);
    }
    return canvas;
  };
})();
return metronome_8bit;
},
function(){
const gamepad_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", c: "#258ee8", R: "#f43c49", B: "#59587b",
    C: "#daeaff", W: "#fffefd", a: "#202e63", G: "#ffbf2f",
    U: "#4db349", S: "#8893b6"
  };
  const pad = [
    "...BBB....BBB...",
    "..CWWWWWWWWWWC..",
    ".CWWaWWWWWWGGWC.",
    ".WWWaWWWWWWGGWW.",
    ".WaaaaaWWUUWWWW.",
    "CWWWaWWWWUUWWWWW",
    "CWWWaWWWWWWWWWWC",
    "CWWWWWWSSWWWWWWC",
    "CWWWWWWWWWWWWWWC",
    "CWWWCCCCCCCCWWWC",
    ".CCC........CCC."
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
    const down = t % 24 >= 5 && t % 24 < 16;
    paint(pad, 0, 3);
    if (down) {
      dot(5, 7, "X", 2);
      dot(7, 6, t < 24 ? "R" : "c");
    }
    dot(13, down && t < 24 ? 8 : 7, "R", 2, 2);
    dot(11, down && t >= 24 ? 10 : 9, "c", 2, 2);
    return canvas;
  };
})();
return gamepad_8bit;
},
function(){
const crop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", d: "#64ceff", Y: "#fff28a", W: "#fffefd",
    G: "#ffbf2f", n: "#bcf4ff", N: "#237942", b: "#2a56ae", U: "#4db349",
    L: "#adec55"
  };
  const photo = [
    "dddddddddddddd",
    "dddddddddddddd",
    "dddWWddddYYddd",
    "ddWWWWddGYYYdd",
    "ddddddddGYYGdd",
    "nnnnnnnnnGGnnn",
    "nnnnWnnnnnnnnn",
    "nnnWWWnnnnNNnn",
    "nnNNUNNnnNUUNn",
    "nNNUUUNNNUUUUN",
    "NNUUUUUNNUUUUU",
    "UUUUUUULUUUUUU",
    "ULLLLLLLLLLLLU",
    "UUUUUUUUUUUUUU"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const u = Math.min(1, Math.max(0, (t - 6) / 18), Math.max(0, (57 - t) / 10));
    const cut = Math.min(1, Math.max(0, (t - 24) / 7), Math.max(0, (54 - t) / 8));
    const trim = Math.round(2 * cut);
    for (let y = trim; y < 14 - trim; y++) {
      for (let x = trim; x < 14 - trim; x++) {
        const edge = cut === 1 && (x === 2 || x === 11 || y === 2 || y === 11);
        dot(x + 1, y + 1, edge ? "b" : photo[y][x]);
      }
    }
    const x = Math.round(2 * u), y = Math.round(2 * u);
    for (const left of [true, false]) for (const top of [true, false]) {
      dot(left ? x : 12 - x, top ? y : 14 - y, "a", 4, 2);
      dot(left ? x : 14 - x, top ? y : 12 - y, "a", 2, 4);
    }
    return canvas;
  };
})();
return crop_8bit;
}
]);
