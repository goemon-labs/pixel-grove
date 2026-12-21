window.pixelBatch("531-8bit",[
function(){
const puppeteer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", T: "#ea9647", I: "#ffdf9e", H: "#733828",
    g: "#7241b1", h: "#9c6cfa", G: "#ffbf2f", t: "#ffdab3",
    K: "#251728", R: "#f43c49", P: "#ff8980", E: "#bf1c39",
    M: "#7e1933", J: "#aa5128", O: "#ca7026"
  };
  const artist = [
    "....ggg.....",
    "..ghhhgg....",
    ".Gggggggg...",
    "GGHggggggg..",
    "G.Htttttt.tt",
    "..HtKttKtRR.",
    "..HtttttRR..",
    ".RRRttGRR...",
    "RPRRRGGR....",
    "RRERRRRE....",
    ".ttERRGE....",
    ".ttRRGGR....",
    ".MMMMgMM....",
    ".MMM.gMM....",
    ".HH..HH.....",
    ".JJJ.JJJ...."
  ];
  const doll = [
    ".III",
    ".OKO",
    ".HTT",
    ".OO.",
    ".TJ."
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
    const bow = Math.max(0, Math.min(1, (t - 33) / 9, (57 - t) / 8));
    const wave = Math.sin(t * Math.PI / 10) * (1 - bow);
    const y = Math.round(.7 * wave);
    const x = Math.round(bow);
    paint(artist, 0, 1);
    const armY = 11 - Math.round(wave);
    for (let i = 0; i < 3; i++) {
      const u = [11, 13, 16][i];
      const end = i === 1 ? 8 + y : armY;
      dot(u, 4, "B", 1, end - 3);
    }
    dot(12, 2, "T", 1, 4);
    for (let i = 0; i < 7; i++) dot(10 + i, 4 + Math.round((i - 3) * .24 * wave), "H");
    dot(12, 13 + y, "T", 1, 2);
    dot(14, 13 + y, "H", 1, 2);
    dot(12 - Math.round(wave), 14 + y, "T");
    dot(14 + Math.round(wave), 14 + y, "H");
    dot(14, armY, "I", 3);
    doll.forEach((row, j) => {
      const dx = Math.round((4 - j) * .36 * bow);
      paint([row], 11 + dx, 8 + y + j + x);
    });
    dot(11 + x, armY, "T", 2);
    return canvas;
  };
})();
return puppeteer_8bit;
},
function(){
const cinderhound_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", D: "#453049", B: "#59587b", R: "#f43c49",
    E: "#bf1c39", Y: "#fff28a", K: "#251728", W: "#fffefd",
    o: "#ff6b22"
  };
  const body = [
    ".D............",
    ".DD...........",
    "..DBBBBD......",
    "..BBBDDBBG....",
    ".BBRDDDDGGD...",
    "BBRRRDDRRGGGD.",
    "D.BBDDDDGGGBDD",
    "..BB..DDBBBB.."
  ];
  const ear = [
    "B...",
    "BD..",
    "BRD.",
    "BBRD",
    ".BBB"
  ];
  const far = [
    "..D",
    ".DD",
    "DED",
    "DDD"
  ];
  const flat = [
    "BBB..",
    ".BRBB",
    "..BBB"
  ];
  const flop = [
    "..DD",
    "DDED",
    "DDD."
  ];
  const head = [
    "..BBRBDD",
    ".BBBBGDD",
    "BDDDDDDD",
    "BRYYDBRY",
    "DBRYBBKK",
    ".DDBBBBK",
    "..DDWD.."
  ];
  const flame = [
    "..o...",
    "..oR..",
    ".RoR.o",
    "RooGoR",
    "RoGYoR",
    ".RGGR.",
    "..RR.."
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
    const perk = Math.max(0, Math.min(1, (t - 5) / 7, (38 - t) / 10));
    paint(body, 1, 6);
    paint(perk > .5 ? far : flop, 12, 5 - Math.round(3 * perk));
    paint(perk > .5 ? ear : flat, 5 + Math.round(perk), 5 - Math.round(3 * perk));
    paint(head, 8, 6 - Math.round(perk));
    flame.forEach((row, j) => {
      const drift = Math.round((6 - j) * .21 * Math.sin(3 * a + j * .5));
      paint([row], Math.max(0, drift), j + 1 + Math.round(.7 * Math.cos(5 * a)));
    });
    if (perk && t % 12 < 8) {
      const age = t % 12;
      dot(4 + Math.round(age / 7), 4 - Math.round(age / 3), "G");
    }
    return canvas;
  };
})();
return cinderhound_8bit;
},
function(){
const mantis_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", U: "#4db349", L: "#adec55", N: "#237942",
    D: "#453049", K: "#251728", W: "#fffefd", Z: "#10959a"
  };
  const body = [
    ".........U....LU",
    "........UU....NU",
    "NNNU....UNNN.NU.",
    ".NLLU...U...NN..",
    "..NNNUUUN.......",
    "....VNVV........",
    "...NN..NV.......",
    "...N....V.......",
    ".NNNN..NNNN....."
  ];
  const face = [
    ".......D",
    "..D...D.",
    "..D..D..",
    ".ULU.LLU",
    "ULKWULKW",
    "UUZLLULU",
    "..NNUN.."
  ];
  const arm = [
    "....V.",
    "...ULU",
    "U..LU.",
    ".UUL..",
    "..U..."
  ];
  const swing = [
    "....U",
    "...UU",
    "..UL.",
    ".UUN.",
    "U...."
  ];
  const strikeArm = [
    "....LL.",
    "..UUL.N",
    "UULU..."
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
    const strike = Math.max(0, Math.min(1, (t - 19) / 3, (32 - t) / 7));
    const tilt = Math.sin(t * Math.PI / 24);
    paint(body, 0, 6);
    face.forEach((row, j) => paint([row], 5 + Math.round((6 - j) * .16 * tilt), j + 1));
    if (strike) {
      dot(8, 8, "V", 1 + Math.round(2 * strike));
      dot(9, 9, "U", 1 + Math.round(2 * strike));
    }
    if (strike < .25) paint(arm, 8, 7);
    else if (strike < .75) paint(swing, 9, 7);
    else paint(strikeArm, 9, 8);
    return canvas;
  };
})();
return mantis_8bit;
},
function(){
const frostglaive_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", d: "#64ceff", W: "#fffefd", b: "#2a56ae",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", a: "#202e63"
  };
  const pole = [
    "...............n",
    ".............bdW",
    "............bdnW",
    "..........bdnnW.",
    ".........bdnnnW.",
    "........bdnnnW..",
    "......GddnnWW...",
    "......YGnnWW....",
    "......bGGGO.....",
    ".....ab..GG.....",
    "....ba..........",
    "...Ga...........",
    "..ab............",
    ".Ga.............",
    "GYG.............",
    ".G.............."
  ];
  const shard = [
    "bdd..",
    "..nnd",
    "....n"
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
    for (let i = 0; i < 3; i++) {
      const out = Math.max(0, Math.min(1, (k - 4 - 5 * i) / 8, (55 - k - 4 * i) / 7));
      if (out) paint(shard, Math.min(11, 8 + 2 * i - Math.round(3 * out)), 6 - i * 2 - Math.round(2 * out));
    }
    paint(pole, 0, 0);
    if (k >= 17 && k < 32) {
      dot(12, 4, "W", 3);
      dot(13, 3, "W", 1, 3);
    }
    for (let i = 0; i < 3; i++) {
      const age = k - 22 - 5 * i;
      if (age >= 0 && age < 16) {
        const x = 14 + Math.round(Math.sin(.34 * age + i));
        dot(x, 1 + Math.round(age * .65), "W");
      }
    }
    return canvas;
  };
})();
return frostglaive_8bit;
},
function(){
const tiramisu_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", S: "#8893b6", W: "#fffefd", L: "#adec55",
    U: "#4db349", N: "#237942", J: "#aa5128", H: "#733828",
    F: "#fff2ce", A: "#acbfe0", I: "#ffdf9e", D: "#453049",
    T: "#ea9647"
  };
  const cup = [
    "......LL......",
    "..UU.LUN......",
    "..UNUNNJJJJJ..",
    ".WJJNJJJJJJJH.",
    "WJJJJJJHHHHHHW",
    "CHHHHHHHHHHHHC",
    ".CWFFFFFFFFWC.",
    ".CHHHHHHHHHHC.",
    ".CWFFFFFFFFWC.",
    "..CHHHHHHHHC..",
    "..CWFFFFFFWC..",
    "...CHHHHHHC...",
    "....AAAAAA...."
  ];
  const bite = [
    "HIIIH",
    "DHHHH",
    "JJJJH"
  ];
  const cake = [
    ".JJJ.",
    "JTTJJ",
    "HFFFH",
    ".HHH."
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
    const k = (frame + 34) % 66;
    const up = Math.max(0, Math.min(1, (k - 14) / 15, (59 - k) / 14));
    const x = 9 + Math.round(up), y = 9 - Math.round(4 * up);
    paint(cup, 0, 3);
    if (up > .1) paint(bite, 6, 7);
    for (let i = 0; i < 5; i++) {
      const u = x + 1 + i;
      const v = y - 1 - Math.round(i * (.5 + .5 * up));
      dot(u, v, "S");
      dot(u, v + 1, "C");
    }
    dot(x - 3, y, "C", 5);
    dot(x - 2, y + 1, "S", 3);
    if (k > 13 && k < 60) paint(cake, x - 3, y - 4);
    if (up > .87) {
      dot(11, 2, "W", 3);
      dot(12, 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return tiramisu_8bit;
},
function(){
const tunnel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", F: "#fff2ce", U: "#4db349", L: "#adec55",
    N: "#237942", A: "#acbfe0", S: "#8893b6", B: "#59587b",
    K: "#251728", H: "#733828", C: "#daeaff", T: "#ea9647",
    O: "#ca7026", c: "#258ee8", a: "#202e63", W: "#fffefd",
    d: "#64ceff", G: "#ffbf2f", b: "#2a56ae"
  };
  const hill = [
    "......UUU.......",
    ".....LUUUN......",
    "....UUNNUNN.....",
    "...UUASSBSNN....",
    "..UUAAKKKSSUN...",
    "..NASKKKKKBSUU..",
    ".UASKKKKKKKSNU..",
    ".NASKKKKKKKBSNU.",
    "UUSSKKKKKKKSSUU.",
    "UUSSKKKKKKKSSUUN",
    "UUUNKKKKKKKNUUUN",
    ".NNNHHCHHHHCHNN.",
    "......TCOTTOC...",
    ".......SCHHHSC..",
    "........COTTOOC.",
    ".........S....S."
  ];
  const train = [
    ".cccc.",
    "caWadd",
    "cadadd",
    "cCccCc",
    "aGccGa",
    ".abba."
  ];
  const mid = [
    ".ccc.",
    "cdadc",
    "cGccG",
    ".aaa."
  ];
  const far = [
    ".c.",
    "ada",
    "GaG"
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
    const k = (frame + 36) % 72;
    paint(hill, 0, 0);
    if (k > 8 && k < 63) {
      const approach = Math.max(0, Math.min(1, (k - 15) / 20, (63 - k) / 16));
      const x = 7 + Math.round(3 * approach);
      const y = 10 + Math.round(4 * approach);
      const car = approach < .3 ? far : approach < .68 ? mid : train;
      if (k > 15) paint(car, x - Math.floor(car[0].length / 2), y - car.length);
      const spread = Math.round(1 + approach);
      for (const side of [-1, 1]) {
        const u = x + side * spread - (approach >= .68 && side > 0 ? 1 : 0), v = y - (approach < .3 ? 1 : 2);
        if (k < 15 || k > 55) dot(u, v - 1, "F", 1, 3);
        dot(u, v, "Y");
      }
    }
    return canvas;
  };
})();
return tunnel_8bit;
},
function(){
const succulent_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#10959a", z: "#9cffe7", W: "#fffefd", T: "#ea9647",
    p: "#ff90b5", X: "#3bd7bf", Q: "#0b5263", H: "#733828",
    A: "#acbfe0", C: "#daeaff", U: "#4db349", N: "#237942",
    L: "#adec55", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026"
  };
  const rosette = [
    ".......p........",
    "...p..XzX..p....",
    "..zXX.ZXX.XXz...",
    "p.ZXXXpQpXXXZ.p.",
    "zXXZzXZZZXzzZXXz",
    ".ZXpZZpXpZZpXXZ.",
    "..ZZZXXQXXXZZZ..",
    ".pXXQZzpzZQXXp..",
    ".WHZZXZZZXZZHW..",
    ".WWWWHXXHWWWWW..",
    "..ACCWWWWWWCA...",
    "...ACCCCCCCA....",
    ".....AAAAA......"
  ];
  const stem = [
    ".....U",
    "....N.",
    "LL.NN.",
    ".UN.N.",
    "...N..",
    "..UN..",
    "..UN.."
  ];
  const flower = [
    ".T.T.",
    "TGYYT",
    "OYYGT",
    ".OTO."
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
    const k = (frame + 37) % 72;
    const rise = Math.max(0, Math.min(1, (k - 10) / 18, (66 - k) / 15));
    paint(rosette, 0, 3);
    if (rise > 0) {
      const y = Math.round(5 * (1 - rise));
      stem.forEach((row, j) => {
        if (j + y <= 6) paint([row], 5, 2 + j + y);
      });
      if (rise > .55) paint(flower, 8, y);
      else dot(10, 2 + y, "T");
    }
    for (const [x, y, start] of [[2, 6, 8], [13, 8, 28], [7, 11, 46]]) {
      dot(x, y, "Z");
      dot(x, y - 1, "z");
      if (k > start && k < start + 8) {
        dot(x - 1, y, "W", 3);
        dot(x, y - 1, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return succulent_8bit;
},
function(){
const bowling_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", f: "#49266a", W: "#fffefd", C: "#daeaff",
    R: "#f43c49", A: "#acbfe0", h: "#9c6cfa", i: "#cbb7ff",
    g: "#7241b1"
  };
  const pin = [
    ".WW.",
    ".WC.",
    ".RR.",
    ".WC.",
    ".RR.",
    ".WC.",
    "WWWC",
    "WWCC",
    "WCCA",
    ".WA."
  ];
  const left = [
    ".W.R.R.CC.",
    "WWRWRWWCCC",
    "......WCCA"
  ];
  const right = [
    "..WWC.....",
    ".ACWWRWRWW",
    "..CCC.R.RW"
  ];
  const lean = [
    ".....WW",
    "....WC.",
    "....RR.",
    "...WC..",
    "..RR...",
    "..WC...",
    ".WWC...",
    "WWC....",
    "CC....."
  ];
  const ball = [
    "..hhh..",
    ".hiihh.",
    "hiWhhhg",
    "hhhhhhg",
    "hhhhggg",
    ".hhggg.",
    "..ggg.."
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
    const k = (frame + 3) % 54;
    const hit = Math.max(0, Math.min(1, (k - 17) / 9, (47 - k) / 7));
    const roll = Math.max(0, Math.min(1, (k - 5) / 19, (51 - k) / 12));
    if (hit < .23) {
      paint(pin, 12, 0);
      paint(pin, 7, 2);
      paint(pin, 10, 4);
    } else {
      const x = Math.round(3 * hit);
      paint(lean, 10 - x, 0);
      if (hit < .58) {
        paint([...lean].map(row => [...row].reverse().join("")), 4, 4);
        paint(lean, 9, 7);
      } else {
        paint(left, 5 - x, 9);
        paint(right, 7, 14);
      }
    }
    const x = Math.round(9 * roll), y = 9 - Math.round(2 * roll);
    paint(ball, x, y);
    for (let i = 0; i < 3; i++) {
      const a = 3.9 * roll + i * 2.1;
      dot(x + 3 + Math.round(1.45 * Math.cos(a)), y + 2 + Math.round(1.45 * Math.sin(a)), "f");
    }
    if (k === 17 || k === 18) {
      dot(8, 8, "Y", 4);
      dot(10, 6, "Y", 1, 5);
    }
    return canvas;
  };
})();
return bowling_8bit;
},
function(){
const safespot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", D: "#453049", X: "#3bd7bf", Z: "#10959a",
    S: "#8893b6", G: "#ffbf2f", A: "#acbfe0", B: "#59587b",
    T: "#ea9647", Y: "#fff28a", O: "#ca7026"
  };
  const arch = [
    ".....SGGGS.....",
    "...AASGXGSSB...",
    "..AAABGGGBSSB..",
    ".AASB.....BSSB.",
    ".ASB.......BSB.",
    "AAS.........SSB",
    "GGG.........GGG",
    "BBB.........BBB",
    "AAS.........SSB",
    "AAS.........SSB",
    "AAS.........SSB",
    "BBB.........BBB",
    "AAS.........SSB",
    "AAS.........SSB",
    "BBBB.......BBBB"
  ];
  const inside = [
    "..DDDDD..",
    ".DDDDDDD.",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD",
    "DDDDDDDDD"
  ];
  const home = [
    "..TTTTT..",
    ".TGGGGGT.",
    "TGGYYYGGT",
    "TGYYWYYGT",
    "TGYWWWYGT",
    "TGWWWWWGT",
    "GWWWWWWWG",
    "TGWWOWWGT",
    "TGWWOWWGT",
    "TGGYYYGGT",
    "TTGGGGGTT",
    "OTTTTTTTO"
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
    const k = (frame + 32) % 60;
    const raised = Math.max(0, Math.min(1, (k - 6) / 20, (56 - k) / 12));
    paint(raised > .17 ? home : inside, 3, 3);
    for (let j = 0; j < 12; j++) {
      const y = 3 + j - Math.round(11 * raised);
      if (y < 3) continue;
      if (j % 4 === 1) dot(3, y, "Z", 9);
      for (let x = 3; x < 12; x += 2) dot(x, y, j % 4 === 1 ? "G" : "X");
    }
    paint(arch, 0, 0);
    if (k >= 26 && k <= 38) {
      dot(6, 1, "W", 3);
      dot(7, 0, "W", 1, 3);
    }
    return canvas;
  };
})();
return safespot_8bit;
},
function(){
const nightmode_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", a: "#202e63", c: "#258ee8", b: "#2a56ae",
    n: "#bcf4ff", d: "#64ceff", G: "#ffbf2f", Y: "#fff28a"
  };
  const frameSky = [
    "...cccccccccc...",
    ".cccccccccccccc.",
    ".cccccccccccccc.",
    "cccccccccccccccc",
    "cccccccccccccccc",
    "cccccccccccccccc",
    "cccccccccccccccc",
    "cccccccccccccccc",
    ".cccccccccccccc.",
    ".bbbbbbbbbbbbbb.",
    "...bbbbbbbbbb..."
  ];
  const sky = [
    "..nddddddddd..",
    ".nddddddddddd.",
    "dddddddddddddd",
    "dddddddddddddd",
    "dddddddddddddd",
    "dnnnnnnnnnnnnd",
    ".nnnnnnnnnnnn.",
    "..nnnnnnnnnn.."
  ];
  const sun = [
    ".GGG.",
    "GYYYG",
    "GYYYG",
    "GYYYG",
    ".GGG."
  ];
  const cloud = [
    ".......WW..",
    "..WW..WWWW.",
    ".WWWWWWWWWW",
    "WWWWWW....."
  ];
  const moon = [
    "..YY..",
    ".YY...",
    "GY....",
    "GY...G",
    ".GYYY.",
    "..GG.."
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
    const t = frame % 72;
    const night = Math.max(0, Math.min(1, (t - 12) / 16, (64 - t) / 14));
    paint(frameSky, 0, 2);
    sky.forEach((row, y) => {
      const level = Math.floor(night * 5 - y / 8);
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        dot(1 + x, 3 + y, level < 1 ? row[x] : level === 1 ? "c" : level === 2 ? "b" : "a");
      }
    });
    function inside(rows, dx, dy) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ink = sky[j + dy]?.[i + dx];
          if (ink && ink !== ".") dot(1 + dx + i, 3 + dy + j, row[i]);
        }
      });
    }
    inside(sun, 1 + Math.round(7 * night), 1 + Math.round(9 * night));
    inside(cloud, 3 + Math.round(5 * night), 4 + Math.round(4 * night));
    inside(moon, 7, 1 + Math.round(13 * (1 - night)));
    if (night > .77) {
      for (const [x, y] of [[3, 6], [5, 9], [7, 4], [13, 5]]) {
        dot(x, y, "W");
        if (Math.sin((3 * x + t) * .3) > .5) dot(x, y + 1, "W");
      }
    }
    return canvas;
  };
})();
return nightmode_8bit;
}
]);
