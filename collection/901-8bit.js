window.pixelBatch("901-8bit",[
function(){
const frog_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#57bd36", N: "#1e8044", F: "#fff2ce", L: "#aff14b",
    P: "#ff9688", V: "#153931", K: "#251728"
  };
  const legs = [
    "....UUUUU.......",
    "..UUUUUUNNNN....",
    ".UUUUUUNFFFFN...",
    "UULUUUUNFFFFNU..",
    "UUUUUUNNFFFFNU..",
    "NUUUNNNFFFFFNU..",
    ".NNNNNNNFFF.NUUU",
    "NUUUU........NNU"
  ];
  const throat = [
    ".FFFF.",
    "FFFFFF",
    "FFFFFF",
    "FFFFFF",
    ".FFFF.",
    "..FF.."
  ];
  const hand = [
    "UU...",
    "NU...",
    "NUU..",
    ".NU..",
    ".NU..",
    "..UUU",
    ".NUNU"
  ];
  const head = [
    "..UUU...UUU..",
    ".UUUUU.UUUUU.",
    ".UUUUUUUUUUU.",
    ".UUUUUUUUUUU.",
    "UUUUUUUUUUUUU",
    "UUPPUVUUUVUPU",
    ".UUUUUVVVUUU.",
    "..UUFFFFFF..."
  ];
  const eyes = [
    ".FFF...FFF.",
    "FFKKF.FFKKF",
    "FFKKF.FFKKF",
    ".FFF...FFF."
  ];
  const closed = [
    "VVV...VVV"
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const gulp = pulse(t, 4, 12, 15, 22) + .72 * pulse(t, 28, 35, 37, 45);
    paint(legs, 0, 7);
    stretch(throat, 2, 3, 1 + .28 * gulp, 1 + .16 * gulp, 10, 10);
    paint(hand, 5, 8);
    paint(head, 3, 1);
    const blink = t === 25 || t === 26 || t === 49 || t === 50;
    if (blink) paint(closed, 6, 4);
    else paint(eyes, 4, 2);
    return canvas;
  };
})();
return frog_plain_8bit;
},
function(){
const snake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#23893c", U: "#6ac13d", Y: "#effa91", L: "#bde84c",
    K: "#251728", p: "#ff90b5", F: "#fff2ce", R: "#f43c49",
    E: "#bf1c39"
  };
  const coil = [
    "N..............",
    "N.....UUUU.....",
    "NU....UUUUUU...",
    ".NNNNNNNNNUUU..",
    "...UUUUUUUUNU..",
    "..UUUNNNNNNNNN.",
    ".NNUUUUUUUUUUUN",
    ".NUUYYYYYYYYUUN",
    "..NNNNNNNNNNNN."
  ];
  const neck = [
    "...UUUU",
    "..UUUUU",
    ".UUUUYY",
    ".UUUYY.",
    "UUUYY..",
    "UUUYY..",
    "UUUYY..",
    ".UUUYY.",
    "..UUUYY"
  ];
  const face = [
    "..UUUUU..",
    ".UULLLUU.",
    "UUUUKUUUU",
    "UUUUKUUUU",
    "UUpUUUUUN",
    ".UFFFFFF.",
    "..YYYYY.."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sway = Math.round(.83 * Math.sin(t * Math.PI / 24));
    const taste = pulse(t, 6, 10, 12, 16) + pulse(t, 15, 18, 20, 24);
    paint(coil, 0, 7);
    bend(neck, 2, 4, j => sway * (8 - j) / 6);
    paint(face, 4 + sway, 1);
    if (taste > 0) {
      const end = 12 + sway + Math.round(2 * taste);
      line(11 + sway, 6, end, 6, "R");
      if (taste > .55) {
        dot(end + 1, 5, "E");
        dot(end + 1, 7, "E");
      }
    }
    return canvas;
  };
})();
return snake_8bit;
},
function(){
const tortoise_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#eca54d", U: "#be722c", O: "#c77431", P: "#ff8980",
    I: "#ffdb87", J: "#9c5225", H: "#713722", K: "#251728"
  };
  const feet = [
    ".TTTUUTTTTUU.",
    ".TTTOO.TTTOO.",
    "TTT.OO.TTT.OO",
    "TTT....TTT..."
  ];
  const face = [
    "...TTTTT..",
    "..TTTTTTT.",
    "..TTTTTTTT",
    "..TTTTTTTT",
    "TTTTTTPIII",
    "TTTTTIIII.",
    ".TTTTTTT.."
  ];
  const shell = [
    "....JJJJ....",
    "..JJOHHOOJ..",
    ".JOOHOOHOJJ.",
    ".OOHOOOOHOJ.",
    "JHHHOOOOHHHJ",
    "JOOOHHHHOJJJ",
    "JOOHOOOOHJJO",
    "HHHHHHHHHHHH",
    ".TTTTTTTTTT."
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
    const t = frame % 68;
    const peek = pulse(t, 6, 23, 41, 60);
    const x = 6 + Math.round(1.5 * peek - .5);
    const y = 6 - Math.round(.84 * peek);
    paint(feet, 0, 11);
    paint(face, x, y);
    if (t >= 32 && t <= 34) dot(x + 6, y + 3, "K", 2);
    else dot(x + 7, y + 2, "K", 1, 2);
    paint(shell, 0, 2);
    return canvas;
  };
})();
return tortoise_8bit;
},
function(){
const mole_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#624448", K: "#251728", B: "#49313b", P: "#ff8980",
    w: "#dec0a1", F: "#fff2ce", p: "#ef998e", s: "#f7baa0",
    r: "#ce6868"
  };
  const body = [
    ".........kkkk...",
    ".......kkkkkkk..",
    "....kkkkkkkkkk..",
    "..kkkkkkkkkKkkk.",
    ".kkkkkkkkkkkkkkk",
    "BkkkkkkkkkPwwww.",
    ".BkkkkkkkwwwwFF.",
    "..BBkkkkkBBBww..",
    "..BBBBBBBBBBpss.",
    "....BsFF....FFF."
  ];
  const nose = [
    ".ppp",
    "pprr"
  ];
  const paw = [
    ".kkk...",
    "kkkpp..",
    "kkppss.",
    ".kppsss",
    "..pppFF",
    "..FpF..",
    "..F.F.."
  ];
  const dig = [
    "..kk....",
    ".kkppsF.",
    "kkppsssF",
    ".kpppsF.",
    "..pFp...",
    "...F.F.."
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
    const push = pulse(t, 14, 20, 21, 27) + pulse(t, 25, 30, 31, 36);
    const sniff = Math.sin(t * Math.PI / 4);
    paint(body, 0, 3);
    paint(nose, 12 + Math.round(.68 * sniff), 7 + Math.round(sniff));
    paint(push > .55 ? dig : paw, 4 + Math.round(push), 8);
    return canvas;
  };
})();
return mole_8bit;
},
function(){
const tanuki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#37232a", J: "#975930", O: "#bd7943", H: "#69402e",
    I: "#ffdf9e", W: "#fffefd", F: "#fff2ce", K: "#251728"
  };
  const tail = [
    ".DDD..",
    "DDDDJ.",
    "DDDJOJ",
    ".DJJOJ",
    "..HJJJ",
    "....HJ"
  ];
  const body = [
    "...JOOOOJJ..",
    ".JJOOOOOJJJ.",
    "JJOOOOOOJJJJ",
    "JOOOOOOJJJJJ",
    "JJJJJJJJJIIJ",
    "JJJJJJJIIIID",
    ".JJHHHJIIHDD",
    ".JJ.DD.JJ.DD",
    ".DD.DD.DD.DD",
    ".DD....DDD.."
  ];
  const head = [
    "...OOOOO...",
    ".OOOOOOOO..",
    ".OOOIIOOOO.",
    ".ODDDIODDD.",
    "DDDWDDIDWD.",
    "IDDDDIFDDD.",
    ".IFFFFKKFFF",
    "..IFFFFFFF.",
    "....IIII..."
  ];
  const ear = [
    ".JJ.",
    "JDDJ",
    "JDDJ",
    ".JJ."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wave = Math.sin(t * Math.PI / 30);
    const flick = pulse(t, 5, 9, 10, 16) + .7 * pulse(t, 36, 39, 40, 45);
    paint(tail, 0, 3 - Math.round(.82 * wave));
    paint(body, 3, 6);
    paint(ear, 12 + Math.round(flick), 1 + Math.round(flick));
    paint(head, 6, 2);
    bend(ear, 6, 1, j => -.25 * (3 - j) * flick);
    return canvas;
  };
})();
return tanuki_8bit;
},
function(){
const duck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#f27d21", W: "#fffefd", C: "#e1e6f2", K: "#251728",
    p: "#ff90b5", G: "#ffbe2f", M: "#7e1933"
  };
  const feet = [
    ".O....O..",
    ".O....O..",
    ".OOO..OOO",
    "OOOO.OOOO"
  ];
  const body = [
    "W............",
    "WW.....WWW...",
    ".WWWWWWWWWW..",
    ".WWWWWWWWWWW.",
    ".WWWWWWCWWWWW",
    ".WWWWWCCWWWWW",
    "..CCCCWWWWWW.",
    "...WWWWWWWW..",
    ".....CCC....."
  ];
  const head = [
    "..WWWW..",
    ".WWWWWW.",
    "WWWWWWWW",
    "WWWWKWWW",
    "WWWWKWWW",
    "WWppWWW.",
    ".WWWWWW.",
    "..WWWW.."
  ];
  const top = [
    ".GGG.",
    "GGGGG",
    ".OOO."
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
    const quack = pulse(t, 7, 11, 13, 19) + pulse(t, 19, 22, 23, 30);
    const x = Math.round(.83 * quack);
    paint(feet, 4, 12);
    paint(body, 0, 5);
    paint(head, 5 + x, 0);
    const gap = Math.round(1.6 * quack);
    if (quack > .22) dot(11 + x, 5, "M", 4, Math.max(1, gap));
    dot(11 + x, 5 + gap, "O", 4);
    paint(top, 11 + x, 3);
    return canvas;
  };
})();
return duck_8bit;
},
function(){
const swan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#dae7f8", K: "#251728", O: "#ed6926"
  };
  const body = [
    "W..........WW..",
    "WWW......WWWWW.",
    ".WWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWWW",
    "..WWWWWWWWWWWWW",
    "...CCCCWWWWWWW.",
    ".....CCCCCCC..."
  ];
  const neck = [
    "..WWWW....",
    ".WWWWKW...",
    ".WWWWWKO..",
    "..WWWWKOO.",
    "....WWW.OO",
    "....CWW...",
    "....CWW...",
    "...CWW....",
    "..CWW.....",
    ".CWWW.....",
    ".CWWW.....",
    "..WWW.....",
    "...WWW...."
  ];
  const wing = [
    ".W..W.....",
    ".WW.WW....",
    ".WWWWWW...",
    ".CWWWWWW..",
    "..WWWWWWW.",
    "..CCWWWWWC",
    "....CCCCCC"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const bow = pulse(t, 9, 28, 33, 52);
    const ruffle = pulse(t, 24, 33, 36, 49);
    paint(body, 0, 9);
    bend(neck, 7, 1 + Math.round(bow), j => -bow * Math.max(0, 10 - j) * .15);
    wing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round(Math.max(0, 8 - i) * .18 * ruffle);
        dot(i, 7 + j - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return swan_8bit;
},
function(){
const pigeon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#484866", D: "#2b2537", R: "#f43c49", Z: "#10959a",
    g: "#7241b1", S: "#7882a4", A: "#acbad2", G: "#ffbf2f",
    K: "#251728"
  };
  const base = [
    "....BBBBBBB.",
    "...BBBBBBBB.",
    "..BBBDDDDD..",
    ".BBBD.R..R..",
    "BDD...R..R..",
    ".....RRR.RRR"
  ];
  const breast = [
    "......ZZZ..",
    "....ZZZZZZ.",
    "...gggZZZZ.",
    "..SSgggggSS",
    ".AAAASSAAAA",
    "AAAAASAAAAA",
    "SSSSSAAAAA.",
    ".BSSSSSAA..",
    "...BBB....."
  ];
  const wing = [
    "....AAAA.",
    "...DAAAAA",
    "..AADAAAA",
    ".DAASDAAS",
    "SADAASSB.",
    "SSSDBBB..",
    "BB......."
  ];
  const head = [
    "..SSSS...",
    ".SSSSSS..",
    "SSSSGSS..",
    "SSSSKSBBD",
    "SSSSSBBB.",
    ".SSSS...."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const step = pulse(t, 3, 7, 9, 17) + pulse(t, 21, 25, 27, 35);
    const puff = Math.sin(t * Math.PI / 21);
    paint(base, 0, 10);
    bend(breast, 3, 4, j => .72 * puff * Math.sin(j * Math.PI / 8));
    paint(wing, 2, 7);
    paint(head, 7 + Math.round(step), 1 + Math.round(.85 * step));
    dot(9, 7, "Z", 4);
    dot(9, 8, "g", 3);
    return canvas;
  };
})();
return pigeon_8bit;
},
function(){
const sparrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca6b2c", H: "#683425", D: "#453049", T: "#ffad62",
    J: "#a45127", K: "#251728", F: "#fff3d8"
  };
  const feet = [
    "O..O..",
    "O..O..",
    "O..O..",
    "OO.OOO"
  ];
  const tail = [
    "H.....",
    "DHH...",
    ".DHHH.",
    "..DHHT",
    "....DD"
  ];
  const bird = [
    "......JJJJ....",
    "....JJJJJJJ...",
    "...JJOJJJJJJ..",
    "..JJJJDDDKDD..",
    "..JJFFFFDKDKKK",
    ".JJJFFDDFFFDD.",
    ".JHJJFDFFFFFF.",
    "HHHTJJFFFFFF..",
    "DHJJHHFFFFF...",
    ".DDHFFFFFF....",
    "...HFFFF......"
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
    const hop = pulse(t, 5, 9, 10, 14) + .69 * pulse(t, 16, 19, 20, 23);
    const y = -Math.round(1.9 * hop);
    const perk = pulse(t, 15, 24, 28, 38);
    paint(feet, 7, 12 + y + Math.round(.72 * hop));
    if (perk > .63) paint(["HH", "DH", ".DH", ".DHH", "..DHH", "...DH"], 0, 5 + y);
    else paint(tail, 0, 7 + y - Math.round(perk));
    paint(bird, 3, 2 + y + Math.round(pulse(t, 13, 14, 15, 17)));
    return canvas;
  };
})();
return sparrow_8bit;
},
function(){
const crow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b253e", B: "#423d62", K: "#171423", S: "#6b6a9b",
    W: "#fffefd", E: "#bf1c39", M: "#7e1933", P: "#ff8980"
  };
  const raven = [
    "........DDDD.",
    ".......DDDDDD",
    ".....DBBBDDDD",
    "....DBBBDDDDD",
    "...DBBBDDDDDD",
    "..DDDDDDDDDD.",
    ".DDKKKDDDDD..",
    "DDKK..K..K...",
    "KK....K..K...",
    ".....KKK.KKK."
  ];
  const skull = [
    "..BBB.",
    ".BBBBD",
    "BBSWBD",
    "DDDDDD",
    "DDDDDK",
    "DDDDD.",
    ".DDDD."
  ];
  const upper = [
    "BBBB.",
    "KKKKK"
  ];
  const lower = [
    "KKKK"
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
    const t = frame % 54;
    const caw = pulse(t, 5, 9, 13, 18) + .72 * pulse(t, 17, 22, 24, 29);
    const y = -Math.round(1.5 * caw);
    paint(raven, 0, 7);
    paint(skull, 7, 2 + y);
    if (t === 34 || t === 35) dot(9, 4, "K", 2);
    const gap = Math.round(1.8 * caw);
    if (gap > 0) dot(12, 7 + y, "E", 3, gap);
    if (caw > .55) dot(13, 7 + y, "M", 2);
    if (caw > .85) dot(14, 8 + y, "P");
    paint(gap === 2 ? ["KK", "KKKK"] : lower, 12, 7 + y + Math.round(caw));
    paint(upper, 12, 5 + y);
    return canvas;
  };
})();
return crow_8bit;
}
]);
