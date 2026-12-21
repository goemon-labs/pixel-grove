window.pixelBatch("551-8bit",[
function(){
const huladancer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#f39964", t: "#ffdab3", D: "#453049", R: "#f43c49",
    G: "#ffbf2f", K: "#251728", Y: "#fff28a", E: "#bf1c39",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const legs = [
    "ss..ss..",
    "stt.sttt"
  ];
  const dancer = [
    "....DDDDD...",
    "..RRDDDDDD..",
    ".RRGRRDsssD.",
    ".RRRRDssssss",
    ".DDRssKsssKs",
    ".DDsssssssss",
    ".DDGsssGGss.",
    ".DDGGGGYGG..",
    "DDDRRGRRR...",
    "DDDRRRRRE...",
    "DDssssss...."
  ];
  const skirt = [
    "..NULUNUN..",
    ".NULUNNLUUN",
    "NULUNUULUUN",
    "NU.UN.LN.UU"
  ];
  const front = [
    "sttttGstt",
    "..ssssG.."
  ];
  const far = [
    "..sstt",
    "sss..."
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
    const a = (frame % 48) * Math.PI / 24;
    const sway = Math.sin(a);
    paint(legs, 4, 14);
    far.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(10 + i, 6 + j + Math.round(.33 * i * Math.sin(2 * a + 1)), row[i]);
    });
    dancer.forEach((row, j) => paint([row], 1 + Math.round(sway * (j - 7) * .14), j));
    skirt.forEach((row, j) => paint([row], 2 + Math.round(sway * (1 - .6 * j)), 10 + j));
    front.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(5 + i, 10 + j + Math.round((.29 * Math.sin(2 * a) - .26) * i), row[i]);
      }
    });
    return canvas;
  };
})();
return huladancer_8bit;
},
function(){
const inkking_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", p: "#ff90b5", r: "#de4180", u: "#ffcedc",
    m: "#981859", G: "#ffbf2f", z: "#9cffe7", X: "#3bd7bf",
    K: "#251728", F: "#fff2ce", B: "#59587b"
  };
  const king = [
    ".....r.....",
    "....mrr....",
    "...mrppr...",
    "..mrppGrr..",
    ".mrrrGzGrr.",
    "mGGGGGXGGGG",
    "rrKKKrrrKKK",
    "mrFFKFrFFKF",
    ".rrrFrrrFr.",
    "..mmmDDmm.."
  ];
  const feet = [
    "mrprmrmrpm",
    "upupuupupp",
    "p.p.p.p.pp",
    ".m.m.m.m.m"
  ];
  const ink = [
    ".BB",
    "BDD",
    ".D."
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
    const k = (t + 27) % 60;
    const thrust = Math.max(0, Math.min(1, (k - 10) / 7, (35 - k) / 12));
    const x = 2 - Math.round(2 * Math.max(0, Math.min(1, (k - 19) / 6, (50 - k) / 19)));
    const y = 1 + Math.round(.8 * Math.sin(t * Math.PI / 30));
    feet.forEach((row, j) => {
      paint([row], Math.max(0, x + Math.round(Math.sin(t * Math.PI / 10) * j * .34)), 9 + y + j);
    });
    for (let j = 0; j < 6; j++) {
      const px = x + 8 + Math.round(j * Math.cos(.78 - 1.12 * thrust));
      const py = y + 9 + Math.round(j * Math.sin(.78 - 1.12 * thrust));
      dot(px, py, "p");
      dot(px, py + 1, "u");
    }
    paint(king, x, y);
    for (let j = 0; j < 7; j++) {
      const px = x + 5 + Math.round(j * Math.cos(.61 - .88 * thrust));
      const py = 10 + y + Math.round(j * Math.sin(.61 - .88 * thrust));
      dot(px, py, "r");
      dot(px, py + 1, "p");
    }
    if (k >= 17 && k <= 32) {
      const age = k - 17;
      paint(ink, 10 + Math.round(age / 4), 5 + y + Math.round(age ** 2 * .014));
      if (age > 5) dot(10 + Math.round(age / 4), 8 + y + Math.round(age / 12), "D");
    }
    return canvas;
  };
})();
return inkking_8bit;
},
function(){
const fennec_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", D: "#453049", T: "#ea9647", I: "#ffdf9e",
    O: "#ca7026", F: "#fff2ce", P: "#ff8980", K: "#251728"
  };
  const body = [
    ".D.............",
    "DD..TTII.......",
    "DDDIIIIII......",
    "DDTTIIIIIIIII..",
    "OTTTIIIIFFFFFI.",
    ".TTIIIIIITTIFIF",
    "..OTTTOOTTTTII."
  ];
  const near = [
    "I.....",
    "IIT...",
    "IPIT..",
    "IPPIT.",
    ".IPPTI",
    ".TIPPI",
    "..TIII"
  ];
  const far = [
    "...I",
    "..II",
    ".IPI",
    "IPPI",
    "IPPI",
    "III."
  ];
  const flat = [
    "II....",
    "TIPI..",
    ".TPPII",
    "..TIII"
  ];
  const flatFar = [
    "...II",
    ".IPP.",
    "IPP..",
    "II..."
  ];
  const face = [
    "..TTIIIIT..",
    ".TTTIIIIITT",
    "TTTTIIITTTT",
    "TTTKIIITKTT",
    "FFPKIFDFFPF",
    ".FFFFDDFFF.",
    "...FFFFF..."
  ];
  const blink = [
    ".TTTTIITTT",
    ".FHHIFDFHH"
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
    const k = (frame + 31) % 60;
    const level = delay => Math.max(0, Math.min(1, (k - delay) / 9, (57 - k) / 10));
    const y = Math.round(2 * (1 - level(14)));
    const a = level(3), b = level(12);
    paint(body, 0, 8);
    paint(a < .5 ? flatFar : far, 11, y + (a < .5 ? 3 : 1) - Math.round(a));
    paint(b < .5 ? flat : near, 2 + Math.round(b * 2), y + (b < .5 ? 3 : 1) - Math.round(b));
    paint(face, 5, 5 + y);
    if (k < 15 || k >= 51) paint(blink, 5, 8 + y);
    return canvas;
  };
})();
return fennec_8bit;
},
function(){
const lionshield_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", A: "#acbfe0", C: "#daeaff",
    R: "#f43c49", E: "#bf1c39", G: "#ffbf2f", D: "#453049",
    H: "#733828", O: "#ca7026", K: "#251728", I: "#ffdf9e"
  };
  const left = [
    "..AC..",
    ".ACRE.",
    "RREERR",
    "RRGERR",
    "RRGRRR",
    "REGGGG",
    "ERGGGR",
    "ERRRRE",
    ".ERRRG",
    ".ERRGE",
    "..EREE",
    "...EEE",
    "....EE"
  ];
  const right = [
    ".CA...",
    "ERCA..",
    "RREERR",
    "RREGRR",
    "RRRGRR",
    "GGGGER",
    "RGGGRE",
    "ERRRRE",
    "GRRRE.",
    "EGRRE.",
    "EERE..",
    "EEE...",
    "EE...."
  ];
  const crest = [
    "....GG....",
    "..GGDDGG..",
    ".GDDRRDDG.",
    ".GHGYYGHG.",
    "OGGGYYGGGO",
    ".OGGGGGGO.",
    ".OHKGGKHO.",
    "..OGHHGO..",
    "..OIIIIO..",
    "..HHGGHH..",
    "..GDOODG..",
    "..GDDDDG..",
    "...GDDG...",
    "...GDDG...",
    "....GG....",
    "....GG...."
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
    const k = (frame + 27) % 60;
    const fold = 1 - Math.max(0, Math.min(1, (k - 5) / 14, (52 - k) / 11));
    for (let j = 0; j < left.length; j++) {
      const shift = Math.round((4 + (7 - j) * .27) * fold);
      paint([left[j]], shift, j + 1);
      paint([right[j]], 10 - shift, j + 1);
    }
    paint(crest, 3, 0);
    if (!fold) {
      for (const x of [6, 9]) {
        dot(x, 6, "Y");
        if (k < 30) {
          dot(x, 6, "W");
          dot(x + (x === 6 ? -1 : 1), 5, "Y");
        }
      }
    }
    return canvas;
  };
})();
return lionshield_8bit;
},
function(){
const lasagna_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", F: "#fff2ce", Y: "#fff28a", O: "#ca7026",
    Q: "#0b5263", Z: "#10959a", H: "#733828", X: "#3bd7bf",
    E: "#bf1c39", M: "#7e1933", W: "#fffefd", S: "#8893b6",
    B: "#59587b", T: "#ea9647", A: "#acbfe0", z: "#9cffe7"
  };
  const dish = [
    "...GGGGGG......",
    "..YYOOYYGQQQQ..",
    ".ZGYYYYGGHHHHZ.",
    "ZXEEGGGEEMHHHXX",
    "ZXGGGGGGGMHHHXX",
    ".QMEEEEEEMHHHQ.",
    ".ZZZZZZZZZZZZZ.",
    "..ZZZZZZZZZZZ..",
    "...QQQQQQQQQ..."
  ];
  const portion = [
    ".GGGOY...",
    "GYOYYG.WS",
    "OGGGGEWS.",
    "EEEEEEB..",
    "TTTTTT...",
    ".AAAA...."
  ];
  const lip = [
    "zWWWzzzzzzzzXX",
    ".XXXXXXXXXXXX."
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
    const k = (frame + 29) % 60;
    const lift = Math.max(0, Math.min(1, (k - 8) / 15, (55 - k) / 14));
    const dx = Math.round(lift), dy = Math.round(6 * lift);
    paint(dish, 0, 7);
    paint(portion, 6 + dx, 6 - dy);
    for (let i = 0; i < 3; i++) {
      const n = 3 + dy - i;
      for (let j = 0; j < n; j++) {
        const x = Math.round(7 + i * 2 + dx - j / n * (1 + dx) - .48 * Math.sin(j * Math.PI / n));
        dot(x, 9 + i - dy + j, j < 2 ? "G" : "F");
      }
    }
    paint(lip, 0, 12);
    return canvas;
  };
})();
return lasagna_8bit;
},
function(){
const watergate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", n: "#bcf4ff", W: "#fffefd", A: "#acbfe0",
    S: "#8893b6", B: "#59587b", O: "#ca7026", J: "#aa5128",
    H: "#733828", C: "#daeaff", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", E: "#bf1c39", d: "#64ceff", c: "#258ee8"
  };
  const stone = [
    ".SSSSSSSSSSSSSS.",
    "SSBBBOOOOOOBBBSS",
    ".OOJ........OOJ.",
    ".JOJ........JOJ.",
    ".HHH........HHH.",
    ".OJO........OJO.",
    ".JJO........JJO.",
    ".HHH........HHH.",
    ".OOJ........OOJ.",
    ".JOJ........JOJ.",
    "SSSSS......SSSSS"
  ];
  const door = [
    "SSSSSSSS",
    "ACASACAS",
    "ACASACAS",
    "ACASACAS",
    "ACASACAS",
    "ACASACAS",
    "ACASACAS",
    "ACASACAS",
    "BBBBBBBB"
  ];
  const locks = [
    "QQQQQQQQ",
    "QQQQQQQQ",
    "QQQQQQQQ",
    "QQQQQQQQ",
    "QZQZZZZQ",
    "ZZZZZZZZ",
    "ZXXZZXXZ",
    "ZXXZZXXZ",
    "ZXXXXXXZ"
  ];
  const handle = [
    "..RR..",
    "RR..RR",
    "R.AA.R",
    "E.AA.E",
    "EE..EE",
    "..EE.."
  ];
  const waves = [
    ".WWWWnWWW.",
    "nndddnnnnn",
    "cccccddcc."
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
    const k = (t + 30) % 72;
    const lift = Math.max(0, Math.min(1, (k - 3) / 20, (67 - k) / 20));
    const dy = Math.round(lift * 6);
    paint(locks, 4, 4);
    paint(door.slice(dy), 4, 4);
    paint(stone, 0, 3);
    paint(handle, 5, 0);
    for (let i = 0; i < 4; i++) {
      const a = lift * Math.PI * 2 + i * Math.PI / 2;
      dot(Math.round(7.5 + 1.5 * Math.cos(a)), Math.round(2.5 + 1.5 * Math.sin(a)), i === 0 ? "W" : "R");
    }
    if (dy > 1) {
      for (let i = 0; i < 4; i++) {
        const y = 12 - Math.floor(((i * 4 + 72 - t) % 16) / 3);
        if (y >= 13 - dy) dot(4 + 2 * i, y, "n");
      }
      const a = t * Math.PI / 6;
      waves.forEach((row, j) => paint([row], 3 + Math.round(Math.sin(j + a)), 12 + j + Math.round(.6 * Math.sin(a))));
    }
    return canvas;
  };
})();
return watergate_8bit;
},
function(){
const blueberry_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", H: "#733828", U: "#4db349", L: "#adec55",
    N: "#237942", T: "#ea9647", O: "#ca7026", J: "#aa5128",
    g: "#7241b1", b: "#2a56ae", i: "#cbb7ff", c: "#258ee8",
    a: "#202e63", D: "#453049", d: "#64ceff", r: "#de4180",
    p: "#ff90b5", m: "#981859"
  };
  const sprig = [
    "..H.........UULU",
    "UNUHT.....ULLUN.",
    "NUULHT..NULUNN..",
    ".NNUULLNNUUN....",
    "....NHHOHH......",
    "....H.H..H......",
    "...J..H...O.....",
    "..J...J.........",
    ".....J.........."
  ];
  const cluster = [
    "....gggb..",
    "..ggiccgb.",
    ".bcccaDaab",
    "ccddcbaggb",
    "cWcccbgga.",
    "bccagcdbb.",
    ".abbgbbab.",
    "...gabDa..",
    "....aab..."
  ];
  const red = [
    ".rpr.",
    "rpWpr",
    "rrarr",
    "raDar",
    ".mam."
  ];
  const blue = [
    ".bcc.",
    "bcWcb",
    "ccacc",
    "baDab",
    ".aaa."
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
    const k = (t + 26) % 72;
    const sway = Math.sin(t * Math.PI / 18);
    paint(sprig, 0, 0);
    cluster.forEach((row, j) => paint([row], 6 - Math.round(.08 * j * sway), 5 + j));
    if (k < 59) {
      const age = Math.max(0, k - 43);
      const x = 1 + Math.round(.7 * sway + age * .06);
      const y = 6 + Math.round(age * age * .021);
      const h = Math.round(Math.max(0, (k - 6) * .31));
      red.forEach((row, j) => paint([j < h ? blue[j] : row], x, y + j));
    }
    if (k >= 25 && k < 31) {
      dot(2, 7, "W", 3);
      dot(3, 6, "W", 1, 3);
    }
    return canvas;
  };
})();
return blueberry_8bit;
},
function(){
const vacuum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", I: "#ffdf9e", T: "#ea9647", J: "#aa5128",
    Y: "#fff28a", X: "#3bd7bf", R: "#f43c49", Z: "#10959a",
    Q: "#0b5263", z: "#9cffe7", A: "#acbfe0", W: "#fffefd",
    C: "#daeaff", B: "#59587b", D: "#453049"
  };
  const cleaner = [
    "...XXXRR.......",
    "..XX...XX......",
    "..X.....X......",
    ".ZQQQQQQQQ.....",
    ".XzzXXAAAQZ....",
    "XXWXXQWWWCA....",
    "XXXXXCWCCCAQ...",
    "ZXXXXCCCCCAQQB.",
    "QZZXXQAACAQBBBA",
    ".QQQQQQQQQDBBBB"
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
    paint(cleaner, 0, 3);
    for (let i = 0; i < 4; i++) {
      const age = (t + 12 * i) % 48;
      if (age < 12) {
        const x = 15 - Math.round(.015 * age * age);
        const y = 13 - Math.round(Math.sin(age * Math.PI / 18));
        dot(x, y, "O");
        dot(x, y - 1, "I");
      } else {
        const a = (age - 12) * Math.PI / 13;
        const x = 8 + Math.round(1.6 * Math.cos(a));
        const y = 9 + Math.round(1.35 * Math.sin(a));
        dot(x, y, "J");
        dot(x, y - 1, "T");
      }
    }
    if (t % 12 < 6) dot(6, 3, "Y");
    return canvas;
  };
})();
return vacuum_8bit;
},
function(){
const rollcall_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", A: "#acbfe0", D: "#453049", B: "#59587b",
    R: "#f43c49", M: "#7e1933", W: "#fffefd", G: "#ffbf2f",
    C: "#daeaff", S: "#8893b6", K: "#251728", O: "#ca7026",
    H: "#733828", E: "#bf1c39", U: "#4db349", I: "#ffdf9e",
    g: "#7241b1", h: "#9c6cfa", f: "#49266a", i: "#cbb7ff",
    J: "#aa5128", t: "#ffdab3"
  };
  const waiting = [
    "..AAA..",
    ".ADDDA.",
    "ADDDDDA",
    "ADDDDDA",
    "ADDDDDA",
    ".ADDDA.",
    "..BBB.."
  ];
  const knight = [
    "...R...",
    "..RRM..",
    ".RRRM..",
    ".MMMRR.",
    ".AWWWA.",
    "GCAAASG",
    "BKKKKKB",
    "GBKKKBG",
    ".OBBBO.",
    "..HHH.."
  ];
  const healer = [
    "..WEW..",
    ".WEEEW.",
    "CWWEWWC",
    "CUUUUUC",
    "OUIIIUO",
    "OIIKIKO",
    ".GIIIG.",
    "..OOO.."
  ];
  const mage = [
    ".....g....",
    "....hhg...",
    "...hhgg...",
    "..hhgggf..",
    "..ggYGGf..",
    ".gGGGMGGg.",
    "figggggggf",
    ".HHHHHHHH.",
    ".HJtttttH.",
    "..tKttKt..",
    "..tttttt..",
    "...tttt..."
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
    const t = frame % 66;
    const k = (t + 30) % 66;
    paint(waiting, 0, 6);
    paint(waiting, 10, 6);
    for (const [face, delay, x] of [[knight, 4, 0], [healer, 18, 10]]) {
      const age = k - delay;
      if (age < 0 || k >= 57 + Math.round(delay / 5)) continue;
      const jump = Math.max(0, 1 - Math.abs(age - 4) / 5);
      paint(face, x, 13 - face.length - Math.round(jump * 2));
      if (age < 7) {
        const y = 6 - Math.round(age / 3);
        dot(x + 2, y, "Y", 3);
        dot(x + 3, y - 1, "Y", 1, 3);
      }
    }
    paint(mage, 3, 3 + Math.round(.8 * Math.sin(t * Math.PI / 11)));
    return canvas;
  };
})();
return rollcall_8bit;
},
function(){
const piechart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", b: "#2a56ae", d: "#64ceff", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", R: "#f43c49", M: "#7e1933",
    W: "#fffefd", P: "#ff8980"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 41) % 72;
    const grow = Math.max(0, Math.min(1, k / 31, (68 - k) / 14));
    const lift = Math.max(0, Math.min(1, (k - 30) / 8, (54 - k) / 8));
    const arc = grow * Math.PI * 1.34;
    const join = Math.min(arc, Math.PI * .56);
    function wedge(start, end, sector, offset = 0) {
      if (end <= start) return;
      for (let j = -5; j <= 5; j++) {
        for (let i = -7; i <= 7; i++) {
          const r = (i / 7.3) ** 2 + (j / 5.55) ** 2;
          if (r > 1) continue;
          const a = (2 * Math.PI + Math.atan2(i / 7, -j / 5)) % (2 * Math.PI);
          if (a < start || a >= end) continue;
          const x = 7 + i + offset;
          const y = 8 + j - offset;
          const top = sector === 2 ? (j < -3 ? "Y" : "G") :
            sector === 1 ? (i + j < 1 ? "P" : "R") : (j < -2 ? "d" : "c");
          dot(x, y + 1, ["b", "M", "O"][sector], 1, 2);
          dot(x, y, top);
        }
      }
    }
    wedge(0, Math.PI * 2, 0);
    wedge(join, arc, 1);
    wedge(0, join, 2, Math.round(lift * 2));
    if (lift === 1) {
      dot(10, 3, "W", 3);
      dot(11, 2, "W", 1, 3);
    }
    return canvas;
  };
})();
return piechart_8bit;
}
]);
