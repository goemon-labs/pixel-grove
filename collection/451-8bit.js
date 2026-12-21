window.pixelBatch("451-8bit",[
function(){
const firefighter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", R: "#f43c49",
    G: "#ffbf2f", Y: "#fff28a", D: "#453049", t: "#ffdab3",
    K: "#251728", B: "#59587b", a: "#202e63", s: "#f39964",
    b: "#2a56ae", S: "#8893b6", C: "#daeaff", O: "#ca7026",
    H: "#733828"
  };
  const fighter = [
    "...RRRR....",
    "..RRRGYGR..",
    ".RRRRGYGRR.",
    "RRRRRRRRRRR",
    ".RDDtttttt.",
    ".RDttKtttK.",
    ".RDttttttt.",
    "BRDasstttt.",
    "BBaabDbaaa.",
    "BBbaYDYbbb.",
    ".BaaaDaaaa.",
    "..YYYDYYYY.",
    "..aaaDaaaa.",
    "..aaa.aaa..",
    "..BBB.BBB..",
    "..DDD.DDDD."
  ];
  const hose = [
    ".ccYG.....SC",
    ".ccYGttSttCC",
    "...tttSSS...",
    "..OOO.......",
    ".OOH........",
    "OH..........",
    "O..........."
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
    const k = (frame + 22) % 48;
    const flow = Math.max(0, Math.min(1, (k - 6) / 9, (43 - k) / 7));
    const recoil = Math.round(flow);
    paint(fighter, 0, 0);
    paint(hose, 1 - recoil, 8);
    for (let j = 0; j < 5 * flow; j++) {
      const x = 13 + j - recoil;
      const y = 8 - Math.round(.95 * j - .13 * j * j);
      dot(x, y, "c");
      dot(x, y - 1, (j * 3 + k) % 7 < 4 ? "n" : "d");
      if ((3 * j - k) % 7 === 0 && j > 2) dot(x, y + 2, "d");
    }
    return canvas;
  };
})();
return firefighter_8bit;
},
function(){
const mossdeer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", p: "#ff90b5", Y: "#fff28a", Z: "#10959a",
    X: "#3bd7bf", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    H: "#733828", K: "#251728", D: "#453049"
  };
  const doe = [
    "........ZZX",
    ".C.....ZXXZ",
    "CCXXWXXXXYX",
    ".XXWXXWWXYZ",
    "..ZZXXCCZZZ",
    "..QZ..QZ..Q",
    "..Q...Q...Q",
    "..H...H...H"
  ];
  const head = [
    "U.H....U.H",
    "H.H....H.H",
    ".HH....HH.",
    "..H..XXH..",
    ".QXXXXXXX.",
    "..XXXKXKX.",
    "...ZXCCCDK",
    "....ZCCCC."
  ];
  const bowed = [
    ".U.........",
    ".H.U.......",
    "..HH....U..",
    "...H....H.U",
    ".QXX...HHH.",
    "..XXXXXXH..",
    "...XXXKXXX.",
    "....ZXCXKX.",
    ".....ZCCCDK",
    "......CCC.."
  ];
  const leg = [
    "XX",
    "QX",
    "Q.",
    "H."
  ];
  const bent = [
    "XX..",
    ".QXH",
    "..HH"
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
    const k = (frame + 28) % 72;
    const bow = Math.min(1, Math.max(0, (k - 6) / 15), Math.max(0, (56 - k) / 16));
    paint(doe, 0, 8);
    const lowered = bow >= .55;
    paint(bow > .35 ? bent : leg, bow > .35 ? 9 : 8, 12);
    paint(lowered ? bowed : head, lowered ? 5 : 4, 1 + Math.round(bow));
    const buds = lowered ? [[6, 2], [8, 3], [13, 4], [15, 5]] : [[4, 1], [6, 1], [11, 1], [13, 1]];
    buds.forEach(([x, y], i) => {
      if (k < 15 + i * 4 || k > 63 - i * 2) dot(x, y, "U");
      else {
        dot(x - 1, y, "p", 3);
        dot(x, y - 1, "p", 1, 3);
        dot(x, y, "Y");
      }
    });
    return canvas;
  };
})();
return mossdeer_8bit;
},
function(){
const axolotl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#981859", p: "#ff90b5", u: "#ffcedc", r: "#de4180",
    P: "#ff8980", K: "#251728"
  };
  const tail = [
    ".pp...",
    "puup..",
    "pprup.",
    ".pprup",
    "..pppp"
  ];
  const gills = [
    "..r.r....r.r.",
    "..rPr....Pr..",
    ".r.r......r.r",
    "rrrr......rrr",
    ".rrr......rr.",
    "r..r......r.r"
  ];
  const newt = [
    "......uuuu..",
    "....uuuuuuuu",
    "...uuuuKuuKu",
    ".pppuuPuuuuP",
    "pppppuuumuuu",
    ".pppuuuuuuu.",
    "..uuu......."
  ];
  const leg = [
    "p.",
    "p.",
    "mp"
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
    const x = 1 + Math.round(.62 * Math.sin(a)), y = 4 + Math.round(.6 * Math.cos(2 * a));
    tail.forEach((row, j) => paint([row], x, y + j - Math.round(Math.sin(a))));
    for (let i = 0; i < 2; i++) {
      const step = Math.round(Math.sin(2 * a + i * Math.PI));
      dot(x + 6 + 5 * i + step, y + 6, "m", 1, 3);
    }
    gills.forEach((row, j) => {
      const sway = Math.round(.61 * Math.sin(3 * a + .8 * j));
      paint([row], Math.min(4, x + 2 + sway), y - 1 + j);
    });
    paint(newt, x + 2, y + 1);
    for (let i = 0; i < 2; i++) {
      const step = Math.round(Math.sin(2 * a + (i + 1) * Math.PI));
      leg.forEach((row, j) => paint([row], x + 4 + 5 * i + Math.round(j * step / 2), y + 7 + j));
    }
    return canvas;
  };
})();
return axolotl_8bit;
},
function(){
const feathercollar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ca7026", H: "#733828", G: "#ffbf2f",
    R: "#f43c49", P: "#ff8980", c: "#258ee8", n: "#bcf4ff",
    Y: "#fff28a", X: "#3bd7bf", z: "#9cffe7", Z: "#10959a"
  };
  const collar = [
    ".....OOOOOO.....",
    "...OO......OO...",
    "..H..........H..",
    ".H............H.",
    "GH............HG",
    "WGHH........HHGW",
    "WW.GOHHHHHHOG.WW",
    ".W.WW......WW.W.",
    "...WW......WW...",
    "....W......W...."
  ];
  const red = [
    "...R",
    "..RR",
    ".RPR",
    ".RR.",
    "RR..",
    "R..."
  ];
  const blue = [
    "c...",
    "cc..",
    "cnc.",
    ".cc.",
    "..cc",
    "...c"
  ];
  const gold = [
    ".G.",
    "GYO",
    "GYO",
    "GGO",
    "GGO",
    ".GO",
    ".G."
  ];
  const stone = [
    ".GGGG.",
    "GXzzXG",
    "GXXXXG",
    ".GZZG.",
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
    const t = frame % 60, a = t * Math.PI / 30;
    paint(collar, 0, 0);
    for (const [plume, x, angle] of [
      [red, 3, .21 * Math.sin(2 * a)],
      [blue, 9, .16 * Math.sin(3 * a + .9)],
      [gold, 6, .25 * Math.sin(a - .6)]
    ]) {
      plume.forEach((row, j) => paint([row], x - Math.round(j * angle), 9 + j));
    }
    paint(stone, 5, 5);
    if (t > 21 && t < 34) {
      const r = Math.round(Math.sin((t - 22) * Math.PI / 11));
      dot(7, 6 - r, "W", 1, 1 + 2 * r);
      dot(7 - r, 6, "W", 1 + 2 * r);
    }
    return canvas;
  };
})();
return feathercollar_8bit;
},
function(){
const cannele_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", J: "#aa5128", O: "#ca7026", H: "#733828",
    T: "#ea9647", j: "#482333", I: "#ffdf9e", F: "#fff2ce"
  };
  const pastry = [
    "...JOOOOJ.",
    "..JOHHHHJO",
    ".JTHHjjjHO",
    ".JOOJJHHOO",
    ".JOHJOHHOT",
    ".JOHJOHHOH",
    ".JOHJOHHOH",
    "jJOHJOHHOH",
    "jJOHJOHHOH",
    "jJJHJJHHOH",
    ".HjHjJHHH.",
    "..jj.jj.j."
  ];
  const slice = [
    "...O.",
    "..OIO",
    ".OIIO",
    "OIFIO",
    "OIIIO",
    "OIFIO",
    "OIFIO",
    "OIIIO",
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
    const k = (frame + 23) % 60;
    const split = Math.min(1, Math.max(0, (k - 4) / 13), Math.max(0, (54 - k) / 12));
    paint(pastry, 0, 4);
    paint(slice, 6 + Math.round(5 * split), 7);
    for (let i = 0; i < 14; i++) {
      const age = k - i - 10;
      if (age < 0 || k > 52 + i % 5) continue;
      const x = 2 + i * 5 % 8, y = Math.min(4 + i % 3, Math.round(.56 * age));
      dot(x, y, i % 4 ? "W" : "I");
    }
    return canvas;
  };
})();
return cannele_8bit;
},
function(){
const windturbine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", C: "#daeaff", N: "#237942",
    U: "#4db349", L: "#adec55", A: "#acbfe0", S: "#8893b6",
    V: "#154336"
  };
  const mast = [
    ".WA.",
    ".WA.",
    ".WA.",
    ".WA.",
    ".WA.",
    ".WA.",
    ".CA.",
    "SCCS",
    "SVVS",
    "SSSS"
  ];
  const hub = [
    ".C.",
    "CRC",
    ".A."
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
    const a = frame % 72 * Math.PI / 36;
    paint(mast, 6, 6);
    for (let i = 0; i < 3; i++) {
      const angle = a + i * Math.PI * 2 / 3;
      const dx = Math.sin(angle), dy = -Math.cos(angle);
      for (let r = 1; r <= 7; r++) {
        const x = 8 + Math.round(r * dx), y = 7 + Math.round(r * dy);
        if (r > 1 && r < 6) dot(x - Math.round(dy), y + Math.round(dx), "C");
        dot(x, y, r > 5 ? "R" : "W");
      }
    }
    paint(hub, 7, 6);
    const pulse = Math.cos(a * 3);
    dot(7, 14, pulse > -.45 ? "U" : "N", 2);
    if (pulse > .2) dot(7, 14, "L", pulse > .7 ? 2 : 1);
    return canvas;
  };
})();
return windturbine_8bit;
},
function(){
const soapbubble_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", G: "#ffbf2f", p: "#ff90b5", X: "#3bd7bf",
    h: "#9c6cfa", W: "#fffefd", n: "#bcf4ff", Y: "#fff28a",
    b: "#2a56ae", i: "#cbb7ff"
  };
  const bubble = [
    "....ddnnnd....",
    "..dXX.....YY..",
    ".dX.WW.....Yd.",
    "bX.W........Yd",
    "X.W..........n",
    "d............d",
    "d............i",
    "d............i",
    "bY..........Wi",
    ".dY.........ih",
    ".bY........ih.",
    "..bpp....pih..",
    "....pppppp...."
  ];
  const small = [
    ".XWp.",
    "XW..p",
    "X...X",
    "X...X",
    ".XXX."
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
    const t = frame % 60, k = (t + 8) % 60;
    const a = t * Math.PI / 30;
    const y = 1 + Math.round(.65 * Math.sin(a));
    bubble.forEach((row, j) => {
      const drift = Math.round(.52 * Math.sin(a + j / 2.5));
      paint([row], 1 + drift, y + j);
    });
    if (k < 32) {
      const x = Math.round(11 - k * .095 + .45 * Math.sin(k / 5));
      paint(small, x, 11 - Math.round(.28 * k));
    } else if (k < 48) {
      const age = k - 32;
      for (let i = 0; i < 6; i++) {
        const angle = Math.PI * i / 3, r = 2 + age * .14;
        const x = 11 + Math.round(r * Math.cos(angle));
        const v = 4 + Math.round(r * Math.sin(angle) + age * age * .009);
        dot(x, v, ["d", "p", "G", "X", "h", "p"][i]);
        if (k < 40) dot(x, v - 1, "W");
      }
    }
    if (t % 30 < 8) {
      dot(5, y + 2, "W", 1, 3);
      dot(4, y + 3, "W", 3);
    }
    return canvas;
  };
})();
return soapbubble_8bit;
},
function(){
const filmreel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", B: "#59587b", W: "#fffefd",
    A: "#acbfe0", S: "#8893b6"
  };
  const disc = [
    "...CCCCC...",
    "..CWWWWCC..",
    ".CCAAAAASC.",
    ".CAAAAAAAS.",
    "CAAAAAAAAAS",
    "CAAAABAAAAS",
    "CAAAAAAAAAS",
    ".AAAAAAAAS.",
    ".SAAAAAAAS.",
    "..SSSSSSS..",
    "...BBBBB..."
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
    const t = frame % 60, a = t * Math.PI / 30;
    const length = 10 + Math.round(Math.sin(a));
    for (let j = 0; j < length; j++) {
      const x = 5 + j;
      const y = 10 + Math.round(1.45 * Math.sin(j / 2 + .5) + .45 * Math.cos(a - j / 2));
      dot(x, y, "K", 1, 4);
      if (j === length - 1) continue;
      if ((j - Math.floor(t / 3)) % 3) dot(x, y + 1, "B", 1, 2);
      if ((j - t) % 2 === 0) {
        dot(x, y, "C");
        dot(x, y + 3, "C");
      }
    }
    paint(disc, 0, 1);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * .4 - a;
      const x = Math.round(4.5 + 3 * Math.sin(angle));
      const y = Math.round(5.5 - 3 * Math.cos(angle));
      dot(x, y, "K", 2);
      ctx.clearRect(x + 2, y + 3, 2, 1);
    }
    dot(5, 6, "K");
    return canvas;
  };
})();
return filmreel_8bit;
},
function(){
const stealth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", b: "#2a56ae", c: "#258ee8", a: "#202e63",
    K: "#251728", D: "#453049", G: "#ffbf2f", B: "#59587b",
    X: "#3bd7bf", Y: "#fff28a"
  };
  const hood = [
    "......bbbb......",
    "....bbccbbbb....",
    "..abcccccbbbba..",
    "..bccbbbKKKKKba.",
    ".bccbbKKKKKKKKa.",
    ".bccbKKKKKKKKKKa",
    "accbKKKKKKKKKKKa",
    "accbKKKKKKKKKKKa",
    ".bbbDKKKKKKKKDDa",
    ".GGGDBBBBBBBBBBa",
    "..bbXDDDDBDDDDDa",
    ".bbXXbDDDDDDDDa.",
    ".bbbbbbaaaaaaab.",
    "abbbbbbaaaaaaabb",
    ".aaaaaaaaaaaaaa.",
    "....aaaaaaa....."
  ];
  const eyes = [
    "GG......G",
    ".GYYG.YYG",
    "..GG...G."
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
    const hide = Math.min(1, Math.max(0, (t - 8) / 21), Math.max(0, (55 - t) / 18));
    const edge = Math.round((1 - hide) * 18) - 2;
    hood.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const limit = edge + (i + t) % 3 - 1;
        if (j <= limit && row[i] !== ".") dot(i, j, j === limit && hide > 0 ? "d" : row[i]);
      }
    });
    const blink = Math.round(3 * (1 - .62 * hide));
    if (blink === 1) paint([eyes[1]], 5, 7);
    else paint(eyes.slice(0, blink), 5, 6);
    return canvas;
  };
})();
return stealth_8bit;
},
function(){
const scanpay_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", L: "#adec55", N: "#237942", W: "#fffefd",
    b: "#2a56ae", c: "#258ee8", Q: "#0b5263", G: "#ffbf2f",
    Y: "#fff28a", B: "#59587b", A: "#acbfe0"
  };
  const reader = [
    ".bbbbbbbb.",
    "bccccccccb",
    "bcQQQQQQcb",
    "bcQQGGQQcb",
    "bcQGYYGQcb",
    "bcQGGGGQcb",
    "bcQQQQQQcb",
    "bccccccccb",
    "bcBcBcBccb",
    "bcBcBcNccb",
    "bccccccccb",
    ".bbbbbbbb."
  ];
  const card = [
    ".....WWW",
    ".WWWWWWW",
    "WWWWWWWW",
    "WWWWWWWW",
    "WWWWWWWW",
    "AWWWWW..",
    ".AAA...."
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
    const k = (frame + 23) % 60;
    const approach = Math.min(1, Math.max(0, (k - 3) / 13), Math.max(0, (51 - k) / 14));
    reader.forEach((row, j) => paint([row], j < 6 ? 1 : 0, j + 4));
    if (k >= 30 && k <= 54) {
      dot(5, 7, "N", 2, 3);
      dot(4, 8, "L", 4);
      dot(5, 7, "W");
      dot(5, 9, "L", 2);
    }
    paint(card, 8 - Math.round(approach), Math.round(2 * approach));
    for (let i = 0; i < 3; i++) {
      if (k > 12 + 4 * i && k < 36) {
        dot(4 + 2 * i, 5 - i, "d", 2);
        dot(6 + 2 * i, 6 - i, "d", 1, 2);
      }
    }
    return canvas;
  };
})();
return scanpay_8bit;
}
]);
