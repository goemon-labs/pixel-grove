window.pixelBatch("351-8bit",[
function(){
const astralmonk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", t: "#ffdab3", I: "#ffdf9e",
    s: "#f39964", F: "#fff2ce", R: "#f43c49", H: "#733828",
    P: "#ff8980", O: "#ca7026", E: "#bf1c39", J: "#aa5128"
  };
  const monk = [
    ".....tttt.....",
    "...IIIItttt...",
    "..sIIFIItttt..",
    "..stttttRttt..",
    ".ttttHHtttHHt.",
    ".ttsttttttttt.",
    "..HtPPttttPt..",
    "..OHssssssHO..",
    "..EGHOEOOHOE..",
    ".OEEOHOHOEOOO.",
    "OOOGGEEEGOOOOJ",
    "OGOttttEtttOOJ",
    ".JJJsttEttJJJ.",
    "...HHHHHHHH..."
  ];
  const left = [
    ".....s",
    "....ts",
    "OOOHts",
    ".OOHss",
    "..HH.."
  ];
  const right = [
    "t....",
    "t....",
    "ttHOO",
    "ssHOJ",
    "..HH."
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
    const beat = t * Math.PI / 30;
    const y = Math.round(Math.sin(beat) * 0.67);
    const k = (t + 26) % 60;
    const gap = Math.round(5 * (1 - Math.min(1, k / 11, (60 - k) / 9)));
    const spread = Math.round(gap * 0.3);
    paint(monk, 1, 1 + y);
    paint(right, 10 + spread, 8 + y);
    paint(left, 4 - spread, 8 + y);
    if (k >= 10 && k < 52) {
      for (let i = 4; i >= 0; i--) {
        const a = (k - 10 - i) * Math.PI / 20;
        const x = 8 + Math.round(7 * Math.cos(a));
        const v = 8 + Math.round(6 * Math.sin(a)) + y;
        if (i === 0) {
          dot(x - 1, v, "Y", 3);
          dot(x, v - 1, "Y", 1, 3);
        } else dot(x, v, "G");
      }
    }
    return canvas;
  };
})();
return astralmonk_8bit;
},
function(){
const candlebeast_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    i: "#cbb7ff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    D: "#453049", L: "#adec55", K: "#251728", W: "#fffefd",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const imp = [
    "...g........g...",
    "..gi..iiiii.ig..",
    "..giiiiiiiiiig..",
    "...gihhDDDDhg...",
    "...ghDDhhhhDD...",
    "...giDLLhhDLL...",
    "..hhghhhKKhhgii.",
    ".DDhhhggWWghhhhD",
    "D...gggfffgg.ff.",
    "Dg..gggggghh....",
    ".ggggggg.fhhh...",
    ".....ff...fff..."
  ];
  const flame = [
    "..c...",
    "..cc..",
    ".ccdc.",
    "cdnddc",
    "cdnWdc",
    ".cccc."
  ];
  const wax = [
    "h.",
    "hi",
    ".h"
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
    paint(imp, 0, 4);
    const height = Math.round(15 + 5 * Math.cos(a) + Math.sin(a * 4));
    const h = Math.round(height * 0.29);
    for (let j = 0; j < h; j++) {
      const row = flame[Math.round(j * 5 / (h - 1))];
      const dx = Math.round(Math.sin(a * 3 + j * 0.6) * (1 - j / h));
      for (let i = 0; i < row.length; i++) dot(5 + dx + i, 6 - h + j, row[i]);
    }
    const age = t % 24;
    if (age < 14) paint(wax, 13, 11 + Math.round(age / 12));
    else if (age < 22) {
      const y = 13 + Math.round((age - 14) ** 2 / 25);
      dot(13, y, "f", 2);
      dot(14, y, "i");
    }
    return canvas;
  };
})();
return candlebeast_8bit;
},
function(){
const macaw_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", O: "#ca7026", H: "#733828", V: "#154336",
    R: "#f43c49", P: "#ff8980", E: "#bf1c39", a: "#202e63",
    c: "#258ee8", M: "#7e1933", D: "#453049", W: "#fffefd",
    K: "#251728", B: "#59587b", G: "#ffbf2f", d: "#64ceff"
  };
  const perch = [
    "..........UU.",
    "OOOOOOOOOOHVU",
    "HHHHHHHHHH.V."
  ];
  const parrot = [
    ".....RRRR..",
    "....RPPPRR.",
    "...RRRPPRRR",
    "...RRRRRREE",
    "...RRRRRRR.",
    "..aaREEEOO.",
    "..caRRMDDD.",
    ".acaRRa....",
    ".ac.Ma.....",
    "ac..a......",
    "a.........."
  ];
  const head = [
    "..RRRRR...",
    ".RPPPPRR..",
    "RRRRWWWW..",
    "RRRWWKWKK.",
    "ERRPWWWBKK",
    ".ERRRRW.KK",
    "..EEE...K."
  ];
  const close = [
    "...RRR.",
    "..RPRRR",
    "..RRRR.",
    ".GGGGO.",
    ".Gcccc.",
    "cddca..",
    "caaa...",
    "a......"
  ];
  const half = [
    "....RRR.",
    "..RRPRRR",
    ".RRRRRR.",
    "GGGGOOR.",
    "cddccc..",
    "ccaaa...",
    "aa......"
  ];
  const open = [
    "..RRRRRRR.",
    ".RRRRRPPRR",
    "RGGGGOGGGR",
    "cddcccccc.",
    "caaaa....."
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
    const a = frame % 60 * Math.PI / 30;
    const spread = Math.max(0, Math.sin(a + 0.6));
    paint(perch, 2, 10);
    paint(parrot, 1, 5);
    if (spread > 0.72) paint(open, 0, 5);
    else if (spread > 0.3) paint(half, 1, 5);
    else paint(close, 2, 5);
    const tilt = 0.21 * Math.sin(a - 0.9);
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(6 + i, 1 + j + Math.round((i - 4) * tilt), row[i]);
    });
    return canvas;
  };
})();
return macaw_8bit;
},
function(){
const caltrop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", W: "#fffefd", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", G: "#ffbf2f", Q: "#0b5263",
    D: "#453049", K: "#251728"
  };
  const bag = [
    "...aaaa.....",
    "..abbbba....",
    ".abbccbbb...",
    "abbcccbbba..",
    "abcccbbGGa..",
    "abbcGGGQDD..",
    ".abGGQDKSSDD",
    "..abDDSWWSD.",
    "...aDKSSDD..",
    "....DDDD...."
  ];
  const tipped = [
    "..aaaa...",
    ".abbbba..",
    "abbccba..",
    "abccbbGD.",
    "abccbGQDS",
    "abccGQDSD",
    "abbGQDKSD",
    ".abGDKWSD",
    "..aDDDSD.",
    "...aDDD.."
  ];
  const point = [
    "..S..",
    "..W.D",
    ".SSS.",
    ".DSD.",
    "D..SD"
  ];
  const turning = [
    "...D",
    "DS.S",
    ".SWS",
    "..SS",
    ".S.D"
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
    const k = (frame % 72 + 37) % 72;
    const tip = Math.min(1, k / 14, (72 - k) / 20);
    paint(tip > 0.45 ? tipped : bag, 0, 1 - Math.round(tip));
    for (let i = 0; i < 2; i++) {
      const age = k - 10 - i * 11;
      if (age < 0 || age > 49) continue;
      const roll = Math.min(1, age / 21, (49 - age) / 12);
      const x = 6 + Math.round((5 - 6 * i) * roll);
      const y = 5 + Math.round(6 * Math.min(1, roll * 2) - Math.abs(Math.sin(roll * Math.PI * 2)));
      const phase = Math.round(8 * roll) % 8;
      const shape = phase % 2 ? turning : point;
      shape.forEach((row, j) => {
        for (let q = 0; q < row.length; q++) {
          if (phase < 2) dot(x + q, y + j, row[q]);
          else if (phase < 4) dot(x + 4 - j, y + q, row[q]);
          else if (phase < 6) dot(x + 4 - q, y + 4 - j, row[q]);
          else dot(x + j, y + 4 - q, row[q]);
        }
      });
    }
    return canvas;
  };
})();
return caltrop_8bit;
},
function(){
const chocolate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", H: "#733828", T: "#ea9647", J: "#aa5128",
    j: "#482333", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", E: "#bf1c39", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a"
  };
  const chocolate = [
    "TTTHTTTH....",
    "OJJHOJJH....",
    "JJOHJJOH....",
    "jjjjjjjj....",
    "TTTHTTTHTTTH",
    "OJJHOJJHOJJH",
    "JJOHJJOHJJOH",
    "jjjjjjjj....",
    "TTTHTTTHTTTH"
  ];
  const chip = [
    "TTTH",
    "OJJH",
    "JHJH",
    "jjjj"
  ];
  const broken = [
    "..TO.",
    ".TJJH",
    "OJJHH",
    ".JHH.",
    "..j.."
  ];
  const wrapper = [
    ".A.......C...W",
    ".CAC..WWCCAWWC",
    "CCCACCCWWCCCCC",
    "MRRRRRWWWRRREM",
    "RPPPRRGYGRRRRE",
    "RRRRRRGGGRRRRE",
    ".GGGYYYYGGGGG."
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
    const k = (frame % 60 + 20) % 60;
    const pop = Math.min(1, Math.max(0, (k - 9) / 5), Math.max(0, (48 - k) / 12));
    paint(chocolate, 2, 2);
    paint(wrapper, 1, 9);
    const x = 10 + Math.round(1.3 * pop);
    const y = 2 - Math.round(2 * pop + 0.5 * Math.sin(pop * Math.PI));
    paint(pop > 0.52 ? broken : chip, x, y);
    if (k >= 10 && k < 23) {
      const h = k - 10;
      for (let i = 0; i < 4; i++) {
        const dx = Math.round(h * (i - 1) * 0.21);
        const dy = Math.round(2.7 * Math.sin(h / 4) - i * 0.36);
        dot(10 + dx, 3 - dy, i % 2 ? "H" : "O");
      }
    }
    return canvas;
  };
})();
return chocolate_8bit;
},
function(){
const monowheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", B: "#59587b", W: "#fffefd", K: "#251728",
    c: "#258ee8", D: "#453049", d: "#64ceff", a: "#202e63",
    G: "#ffbf2f", H: "#733828", R: "#f43c49", P: "#ff8980",
    M: "#7e1933", Y: "#fff28a", F: "#fff2ce", O: "#ca7026"
  };
  const tire = [
    ".....KKKKK.....",
    "...KKBBBBBKK...",
    "..KBB.....BBK..",
    ".KBB.......BBK.",
    ".KB.........BK.",
    "KB...........BK",
    "KB...........BK",
    "KB...........BK",
    "KB...........BK",
    "KB...........BK",
    ".KB.........BK.",
    ".KBB.......BBK.",
    "..KBB.....BBK..",
    "...KKBBBBBKK...",
    ".....KKKKK....."
  ];
  const chair = [
    "ccc...DD",
    "cdc....D",
    ".ac...D.",
    ".accccD.",
    "..aaaG..",
    "..HHGG..",
    "HHGGGGGH"
  ];
  const fender = [
    ".....RRRRR......",
    "...RPPRRRRRR....",
    "..RPRM...MRRR...",
    ".MR........MRR..",
    ".R..........RRY.",
    "............GYFG",
    "............GGGG",
    ".............OO."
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
    paint(tire, 0, 1);
    for (let i = 0; i < 12; i++) {
      const angle = a + i * Math.PI / 6;
      const x = 7 + Math.round(6.4 * Math.cos(angle));
      const y = 8 + Math.round(6.4 * Math.sin(angle));
      dot(x, y, i % 4 ? "B" : "S");
    }
    chair.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = 5 + j + Math.round(0.65 * Math.sin(3 * a) + (i - 4) * 0.12 * Math.sin(a * 2));
        dot(4 + i, y, row[i]);
      }
    });
    paint(fender, 0, 0);
    if (t % 24 < 5) {
      dot(13, 5, "W", 3);
      dot(14, 4, "W", 1, 3);
    }
    return canvas;
  };
})();
return monowheel_8bit;
},
function(){
const strawberryplant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", L: "#adec55", V: "#154336",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", C: "#daeaff",
    R: "#f43c49", P: "#ff8980", E: "#bf1c39"
  };
  const plant = [
    "......UUU.......",
    ".....UULUU......",
    ".....UULUU...NNN",
    "UUU..NULUN.NULUN",
    "NULUUNUVVNNLLUN.",
    ".NNLLUUVNUUUNN..",
    "...NNNUV.VVN....",
    "......V.........",
    "....VV.........."
  ];
  const flower = [
    "..WW..",
    ".WWWW.",
    "WWGYWW",
    "CWGGWW",
    ".WCCWC",
    ".WW.W."
  ];
  const bud = [
    "UVUU",
    "URVR",
    "RPRR",
    ".RRE",
    ".R.."
  ];
  const fruit = [
    ".UV.VU.",
    "VVVUVVV",
    "RPPVRRE",
    "RPYRRRE",
    ".RRRYE.",
    ".RYREE.",
    "..RRE.."
  ];
  const ripeBerry = [
    ".UV..VU.",
    ".VVUVVV.",
    "VVVUUVVV",
    "RPPVRRRE",
    "RPYRRRYE",
    "RRRRYRRE",
    ".RYRRRE.",
    "..RRYE..",
    "...EE..."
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
    const k = (frame % 84 + 47) % 84;
    const ripe = Math.min(1, k / 47, (84 - k) / 17);
    const rise = Math.round(2 * ripe);
    paint(plant, 0, 0);
    paint(flower, 0, 8);
    for (let i = 0; i <= 4; i++) {
      const y = Math.round(6 - Math.sin(i * Math.PI / 4) + rise * i / 4);
      dot(7 + i, y, "U");
    }
    const rows = ripe < 0.33 ? bud : ripe < 0.75 ? fruit : ripeBerry;
    const green = { R: "U", E: "N", P: "L" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        const color = j / rows.length < 2 - 2 * ripe ? green[c] || c : c;
        dot(11 - Math.floor(row.length / 2) + i, 5 + rise + j, color);
      }
    });
    return canvas;
  };
})();
return strawberryplant_8bit;
},
function(){
const toolbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", K: "#251728", B: "#59587b", n: "#bcf4ff",
    d: "#64ceff", c: "#258ee8", D: "#453049", A: "#acbfe0",
    S: "#8893b6", P: "#ff8980", R: "#f43c49", M: "#7e1933",
    O: "#ca7026", H: "#733828", I: "#ffdf9e", C: "#daeaff",
    a: "#202e63", b: "#2a56ae"
  };
  const lid = [
    ".....KKKKKK.....",
    "....KB....BK....",
    "....KK....KK....",
    ".nnnnnnnndddddd.",
    "cDDDDDDDDDDDDDDc",
    "cDKKKKKKKKKKKKDc",
    "cDKKKKKKKKKKKKDc",
    "cDKKKKKKKKKKKKDc"
  ];
  const tools = [
    "....AA........",
    "..SWWSS....PRR",
    "SSSSDDD...PRRM",
    "DSAOH.....RRM.",
    "...IOH...RRRM.",
    "....OH...DDM..",
    "....IOH..C....",
    ".....OH.CD....",
    ".....IOHD....."
  ];
  const chest = [
    ".cccccccccccccc.",
    "cccAAAccccAAAccc",
    "aaaSBSaDDaSBSaaa",
    "cccCSSccccCSScbc",
    "ccbbbbbbbbbbbbbc",
    "cbccccccccccccbc",
    ".bbbbbbbbbbbbbb.",
    "..aaaaaaaaaaaa.."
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
    const open = Math.min(1, Math.max(0, (k - 5) / 9), Math.max(0, (55 - k) / 11));
    const rise = Math.min(1, Math.max(0, (k - 12) / 11), Math.max(0, (46 - k) / 9));
    paint(lid, 0, 1 + Math.round(2 * (1 - open)));
    if (rise > 0) {
      const shift = Math.round(8 * (1 - rise));
      tools.forEach((row, j) => {
        if (j + shift >= 9) return;
        for (let i = 0; i < row.length; i++) dot(1 + i, j + shift, row[i]);
      });
    }
    paint(chest, 0, 8);
    if (k >= 23 && k < 32) {
      const x = 2 + Math.round((k - 23) * 0.6);
      const y = 3 - Math.round((k - 23) * 0.24);
      dot(x - 1, y, "W", 3);
      dot(x, y - 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return toolbox_8bit;
},
function(){
const aimreticle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", W: "#fffefd", C: "#daeaff",
    S: "#8893b6", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", M: "#7e1933"
  };
  const angle = [
    ".WCCC",
    "WSSSS",
    "CS...",
    "CS...",
    "CS..."
  ];
  const lock = [
    "...RRR...",
    ".RR...RR.",
    ".R..G..R.",
    "R..GYG..R",
    "R.GYFYG.R",
    "R..GYG..R",
    ".R..G..R.",
    ".MR...RM.",
    "...MMM..."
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
    const k = (frame % 48 + 25) % 48;
    const pinch = Math.round(4 * Math.max(0, Math.min(1, (k - 4) / 13, (46 - k) / 10)));
    dot(2, 7, "X", 11);
    dot(7, 2, "X", 1, 11);
    dot(7, 7, "W");
    const inset = Math.round(pinch * 0.32);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        angle.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            dot(7 + sx * (7 - i - inset), 7 + sy * (7 - j - inset), row[i]);
          }
        });
      }
    }
    if (k >= 16 && k < 37) {
      paint(lock, 3, 3);
      if (k < 24) {
        const r = k < 20 ? 1 : 0;
        dot(7 - r, 6, "W", 1 + 2 * r);
        dot(7, 6 - r, "W", 1, 1 + 2 * r);
      }
    }
    return canvas;
  };
})();
return aimreticle_8bit;
},
function(){
const wallet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", O: "#ca7026", J: "#aa5128", H: "#733828",
    j: "#482333", c: "#258ee8", b: "#2a56ae", a: "#202e63",
    Y: "#fff28a", G: "#ffbf2f", R: "#f43c49", T: "#ea9647"
  };
  const rear = [
    ".OOOOOOOOOOOOO.",
    "OJHHHHHHHHHHHHJ",
    "OJjjjjjjjjjjjjJ",
    "OJjjjjjjjjjjjjJ",
    ".JJJJJJJJJJJJJ."
  ];
  const card = [
    ".ccccccccc.",
    "ccccccccccb",
    "aaaaaaaaaaa",
    "cYYYccGGRRb",
    "cGGGccccccb",
    "ccccccccccb",
    ".bbbbbbbbb."
  ];
  const billfold = [
    ".TTTTTTTTTTTTT.",
    "OJOOOOOOOOOOOOJ",
    "OJOJJJJJJJJJJOJ",
    "OJOJJJJJJJJJJOJ",
    "OJOJJJJJJJJJJOJ",
    "OJOJJJJJJJJJJOJ",
    "OJOOOOOOOOOOOOJ",
    ".JJJJJJJJJJJJJ.",
    "..HHHHHHHHHHH.."
  ];
  const flap = [
    ".HHHHHH.",
    "JGYGTTTJ",
    "JYFGJJJJ",
    "HGOGJJJH",
    ".HHHHHH."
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
    const k = (frame % 60 + 23) % 60;
    const out = Math.min(1, Math.max(0, (k - 9) / 13), Math.max(0, (45 - k) / 10));
    const lift = Math.min(1, k / 8, Math.max(0, (51 - k) / 7));
    paint(rear, 0, 4);
    paint(card, 3, 1 + Math.round(6 * (1 - out)));
    paint(billfold, 0, 7);
    const angle = 0.72 * lift;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = -6; y <= 3; y++) {
      for (let x = -7; x <= 1; x++) {
        const i = 6 + Math.round(x * c + y * s);
        const j = 2 + Math.round(y * c - x * s);
        if (flap[j] && flap[j][i]) dot(14 + x, 11 + y, flap[j][i]);
      }
    }
    if (k >= 51 && k < 56) {
      dot(9, 10, "F", 3);
      dot(10, 9, "F", 1, 3);
    }
    return canvas;
  };
})();
return wallet_8bit;
}
]);
