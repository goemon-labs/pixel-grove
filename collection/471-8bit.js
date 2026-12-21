window.pixelBatch("471-8bit",[
function(){
const knitter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", K: "#251728", T: "#ea9647", I: "#ffdf9e", R: "#f43c49", M: "#7e1933",
    C: "#daeaff", A: "#acbfe0", S: "#8893b6", t: "#ffdab3",
    G: "#ffbf2f", W: "#fffefd", P: "#ff8980", r: "#de4180",
    p: "#ff90b5", i: "#cbb7ff", g: "#7241b1", m: "#981859",
    f: "#49266a", J: "#aa5128", E: "#bf1c39"
  };
  const granny = [
    ".CC.............",
    "CAAAWCCAA.......",
    "CASCCCCAAA......",
    ".ASStttttt......",
    "..AtGGttGG......",
    "..tGKCGGKCG.....",
    "..ttGGttGG......",
    "...tPttttt......",
    "..rpprtrrr......",
    ".pppppiirr......",
    ".pppttrirrr...tt",
    ".rrrttggiii..ttt",
    "..mggggggg......",
    "..fggggggg......",
    "..ffJJ..JJ......",
    "...JJJ..JJJ....."
  ];
  const stitch = [
    "RPRPR",
    ".ERE."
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
    const t = frame % 72, k = (t + 38) % 72;
    const rows = 1 + Math.min(4, Math.floor(k / 12), Math.floor((71 - k) / 4));
    const turn = Math.round(Math.sin(t * Math.PI / 6));
    paint(granny, 0, 0);
    for (let j = 0; j < 9; j++) {
      dot(6 + j, 12 - Math.round((5 - turn) * j / 8), j > 5 ? "T" : "H");
    }
    for (let i = 0; i < rows; i++) paint(stitch, 9 + i % 2, 10 + i);
    for (let i = 0; i < 3; i++) dot(9 + i * 2, 11 + rows, i === 1 ? "M" : "R");
    for (let j = 0; j < 8; j++) {
      dot(15 - j, 12 - Math.round((5 + turn) * j / 7), j > 4 ? "I" : "H");
    }
    return canvas;
  };
})();
return knitter_8bit;
},
function(){
const sanddragon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", I: "#ffdf9e", h: "#9c6cfa", g: "#7241b1",
    i: "#cbb7ff", K: "#251728", C: "#daeaff", f: "#49266a",
    F: "#fff2ce", Z: "#10959a", n: "#bcf4ff"
  };
  const dragon = [
    ".......I...I..",
    "......IOhghOI.",
    ".....ghhhhhhh.",
    "...g.ghiiiKig.",
    "...hggiiKCCCCC",
    "...ggghhCCCCC.",
    "......ff..F...",
    ".g....g.......",
    "gg............",
    "gh............",
    "gh...Z........",
    ".ghhhg........",
    ".gghhhgggg....",
    "..fgggghhghhg.",
    "....ghhhg.ghhh",
    ".....ffC...ffC"
  ];
  const glass = [
    "GGGGGGG",
    "GnnnnnG",
    "O.nnn.O",
    "O..n..O",
    "O.nnn.O",
    "GnnnnnG",
    "GGGGGGG"
  ];
  const star = [
    "..G..",
    "GGYGG",
    ".GYG.",
    ".G.G."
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
    const t = frame % 72, fall = Math.min(1, t / 49, (72 - t) / 8);
    paint(dragon, 0, 0);
    paint(glass, 6, 7);
    const full = Math.round(2 * fall);
    for (let j = 0; j < 2; j++) {
      if (j < 2 - full) dot(8 - j, 9 - j, j ? "T" : "G", 3 + 2 * j);
      if (j >= 2 - full) dot(8 - j, 11 + j, j ? "T" : "G", 3 + 2 * j);
    }
    if (t < 50) dot(9, 10 + t % 3, "O");
    const y = 3 + Math.round(.65 * Math.sin(t * Math.PI / 12));
    paint(star, 0, y);
    if (t >= 49 && t < 65) {
      const r = Math.round(Math.sin((t - 49) * Math.PI / 16));
      dot(2 - r, y + 1, "Y", 1 + r * 2);
      dot(2, y + 1 - r, "W", 1, 1 + r * 2);
    }
    return canvas;
  };
})();
return sanddragon_8bit;
},
function(){
const ostrich_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", s: "#f39964", W: "#fffefd", K: "#251728",
    B: "#59587b", C: "#daeaff", D: "#453049", t: "#ffdab3",
    P: "#ff8980", O: "#ca7026"
  };
  const body = [
    "WW..KKKK...",
    ".WWKKKKKKK.",
    ".KKKKBBBKKK",
    "..KCCDDDKKK",
    "...KKKKKKK.",
    "....DDDDD.."
  ];
  const neck = [
    ".ttt..",
    "tttKt.",
    "tPPOOO",
    "st....",
    "st....",
    "st....",
    "st....",
    "st...."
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

  function limb(x, y, u, v, ink) {
    const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= n; i++) {
      dot(x + Math.round((u - x) * i / n), y + Math.round((v - y) * i / n), ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = frame % 12 * Math.PI / 6;
    const y = 1 - Math.round(.65 * Math.abs(Math.cos(a)));
    for (let i = 0; i < 2; i++) {
      const stride = Math.cos(a + i * Math.PI);
      const bend = Math.max(0, Math.sin(a + i * Math.PI));
      const footX = 6 + Math.round(5 * stride);
      const footY = 15 - Math.round(2 * bend + Math.abs(stride));
      const knee = 6 + Math.round(2 * stride - 2.5 * bend);
      const ink = i ? "H" : "s";
      limb(6 + i, y + 8, knee, y + 11, ink);
      limb(knee, y + 11, footX, footY, ink);
      dot(footX, footY, ink, 3);
    }
    paint(body, 0, y + 5);
    neck.forEach((row, j) => paint([row], 9 + Math.round(.14 * (7 - j) * Math.sin(a)), y + j));
    return canvas;
  };
})();
return ostrich_8bit;
},
function(){
const pauldron_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", R: "#f43c49", M: "#7e1933", B: "#59587b",
    A: "#acbfe0", S: "#8893b6", G: "#ffbf2f", c: "#258ee8",
    b: "#2a56ae", d: "#64ceff", X: "#3bd7bf", a: "#202e63"
  };
  const tassels = [
    ".RM...RM..RM..",
    ".RR...RR..RR..",
    ".RR..MRRR.RRR.",
    "MRR..RRMR.RMRR",
    "R.R..R..R.R..R"
  ];
  const plate = [
    "..BBBBBBBBBB..",
    ".BAAAAASSSSSB.",
    "BSSSSSSSSSSSBB",
    "..BBGGGGGGBB.."
  ];
  const shoulder = [
    "......cccb......",
    "....cccccccb....",
    "..bcddcccbbbb...",
    ".bccGYbbbGGbbb..",
    "bcbbbGGGGGbGbbb.",
    "bcbbbbGGXXGGbbba",
    "GGbbbbbGGbbbbGGG",
    "..GGbbbGGbbbGG..",
    "....baGGGGaa...."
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
    const rise = phase => Math.round(.82 * (1 - Math.cos(phase)));
    tassels.forEach((row, j) => {
      const x = 1 - Math.round(j * .17 * Math.sin(a - .9));
      paint([row], x, 11 - rise(a - .9) + j);
    });
    paint(plate, 1, 9 - rise(a - .7));
    paint(plate, 2, 7 - rise(a - .35));
    paint(shoulder, 0, 2 - rise(a));
    if (t > 18 && t < 28) {
      dot(8, 4, "Y", 1, 3);
      dot(7, 5, "Y", 3);
    }
    return canvas;
  };
})();
return pauldron_8bit;
},
function(){
const sandwich_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", W: "#fffefd", G: "#ffbf2f", R: "#f43c49",
    U: "#4db349", N: "#237942", I: "#ffdf9e", L: "#adec55",
    E: "#bf1c39", Y: "#fff28a", F: "#fff2ce"
  };
  const stack = [
    ".....TTT..",
    "...TTWWT..",
    "..TWWWWWT.",
    ".TWWWWWWWT",
    "TWWWWWWWWT",
    "TGGGGGGGGG",
    "TRRRRRRRRR",
    ".UNNNNUUUU",
    ".TTTTTTTT."
  ];
  const bread = [
    "....IIII.....",
    "..IIIIIIIIIII",
    "IIIIIIIIIIIII",
    "TTTTTTTTTTT..",
    ".TTTTT......."
  ];
  const green = [
    "...UUUULLUUUU",
    "UULLLUUUUUU..",
    ".UU..UU......"
  ];
  const tomato = [
    "..RRRRRRRR.",
    "RRRRRREEEEE",
    ".EEEEE....."
  ];
  const egg = [
    "...GGGGG...",
    "GYYYYYYFFYY",
    "YGGGGGGGY.."
  ];
  const topBread = [
    ".....II.....",
    "....IWWFI...",
    "..IWWWFFFI..",
    ".IWWWFFFFFFI",
    "IWWFFFFFITTT",
    "ITTTTTTT...."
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
    const hop = (start, width, h) => Math.round(h * Math.sin(Math.PI * Math.min(1, Math.max(0, (k - start) / width))));
    paint(stack, 0, 4);
    paint(bread, 3, 11);
    paint(green, 3, 11 - hop(10, 15, 1));
    paint(tomato, 4, 10 - hop(14, 17, 2));
    paint(egg, 4, 9 - hop(17, 21, 3));
    paint(topBread, 3, 6 - hop(3, 45, 6));
    return canvas;
  };
})();
return sandwich_8bit;
},
function(){
const bathhouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", B: "#59587b", S: "#8893b6", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", I: "#ffdf9e", D: "#453049",
    Q: "#0b5263", J: "#aa5128", R: "#f43c49", H: "#733828",
    O: "#ca7026", P: "#ff8980", Y: "#fff28a", T: "#ea9647",
    M: "#7e1933", C: "#daeaff"
  };
  const building = [
    "..........BBBB..",
    "...........SS...",
    "...........SS...",
    ".......aa..SS...",
    ".....bbbaaaSS...",
    "...bbcIIIDaaa...",
    ".bbcIIIIIIIDaa..",
    "bbbIIIIIIIIIaaaa",
    "QQQQQQQQQQQQQQQQ",
    ".JRRHOOOOOOHRRJ.",
    ".JRPHOYYYYOHRPJ.",
    ".JRRHOYYYYOHRRJ.",
    ".JIIHOYYYYOHIIJ.",
    ".JJTHOYYYYOHTJJ.",
    ".JJJHOOOOOOHJJJ.",
    "....SSSSSSSS...."
  ];
  const red = [
    "RRR",
    "RMR",
    "RMR",
    "RMR",
    "MMM"
  ];
  const blue = [
    "ccc",
    "cbc",
    "cbc",
    "cbc",
    "bbb"
  ];
  const steam = [
    ".WW.",
    "WWWW",
    ".WC."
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
    const opening = .55 * (1 - Math.cos(t * Math.PI / 30));
    paint(building, 0, 0);
    if (opening > .45) {
      for (let i = 0; i < 2; i++) {
        const age = (t + 10 * i) % 20;
        const x = 6 + Math.round(.7 * Math.sin(t / 4 + i));
        paint(steam, x, 10 - Math.round(age * .29));
      }
    }
    for (let j = 0; j < red.length; j++) {
      const shift = Math.round(j * .48 * opening);
      paint([red[j]], 5 - shift, 9 + j);
      paint([blue[j]], 8 + shift, 9 + j);
    }
    return canvas;
  };
})();
return bathhouse_8bit;
},
function(){
const glacier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", W: "#fffefd", C: "#daeaff", n: "#bcf4ff",
    c: "#258ee8", b: "#2a56ae", Z: "#10959a", A: "#acbfe0"
  };
  const arch = [
    "......WWWWW.....",
    "...WWWWWWWWWWW..",
    ".WWWWWWWWWWWWWW.",
    "WCCnnCCdddCCnnCW",
    "cndddcccCCbccddc",
    "cdndcb.CC..bbddc",
    "cdccb..C....bccd",
    "cddbb.......bccd",
    "ccbb........bbcc",
    "ccbb........bccc",
    ".bbbddddddddbbb.",
    "cdZZdddddddddZZc",
    "cddddddddddddddc",
    "...ZZcdddddZZ..."
  ];
  const floe = [
    ".WWW..",
    "WWWWWW",
    ".AAAC."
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
    const t = frame % 48, a = t * Math.PI / 24, k = t % 24;
    paint(arch, 0, 0);
    if (k < 14) {
      const y = 7 + Math.round(4 * (k / 13) ** 2);
      dot(7, y, "W");
      dot(7, y + 1, "d");
    } else {
      const radius = (k - 11) * .36;
      for (let j = 0; j < 24; j++) {
        const angle = j * Math.PI / 12;
        const x = 8 + Math.round(radius * Math.cos(angle));
        const y = 12 + Math.round(radius * .26 * Math.sin(angle));
        dot(x, y, "W");
      }
    }
    paint(floe, 1 + Math.round(.75 * Math.sin(a)), 12 + Math.round(.69 * Math.cos(2 * a)));
    return canvas;
  };
})();
return glacier_8bit;
},
function(){
const badminton_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", C: "#daeaff", B: "#59587b", A: "#acbfe0",
    S: "#8893b6", G: "#ffbf2f", c: "#258ee8", b: "#2a56ae",
    W: "#fffefd", R: "#f43c49"
  };
  const racket = [
    "..........BBBB..",
    "........BCAAAAB.",
    ".......BC.A.A.CB",
    "......B.A.A.A.AB",
    "......BCAAAAAACB",
    "......B.A.A.A.B.",
    "......BCAAAACB..",
    ".....ASBBBBBB...",
    "....AG..........",
    "...cb...........",
    "..cb............",
    ".cb.............",
    "cb.............."
  ];
  const shuttle = [
    "W..W.",
    "WCWWC",
    ".WCWC",
    "..WW.",
    "..RR.",
    "..GG."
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
    const hit = Math.max(0, 1 - Math.abs(t - 24) / 5);
    racket.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const flex = Math.round((i - 3) * (.12 * hit - .045 * Math.cos(a)));
        dot(i, j + 3 + flex, row[i]);
      }
    });
    const height = Math.round(5 * (1 - Math.abs(t - 24) / 24) ** 2);
    shuttle.forEach((row, j) => {
      const shift = Math.round((4 - j) * .32 * Math.sin(a));
      paint([row], 3 + Math.round(.48 * height) + shift, height + j);
    });
    if (hit > .7) {
      dot(9, 8, "Y", 3);
      dot(10, 7, "Y", 1, 3);
    }
    return canvas;
  };
})();
return badminton_8bit;
},
function(){
const talenttree_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", W: "#fffefd", S: "#8893b6",
    c: "#258ee8", A: "#acbfe0", B: "#59587b", n: "#bcf4ff",
    b: "#2a56ae", O: "#ca7026", P: "#ff8980", R: "#f43c49",
    M: "#7e1933"
  };
  const skills = [
    "..SSS......SSS..",
    ".ScccS....SAAAS.",
    "BcWWWcB..BAAAAAB",
    "BcWnWcB..BASSAAB",
    ".bcccB....BSSSB.",
    "..BBB......BBB..",
    "...G........G...",
    "...O........O...",
    "...OOOOOOOOOO...",
    ".......G........",
    ".....GGGGG......",
    "....GPRWWRG.....",
    "....GRRRRRG.....",
    "....GRRRRRG.....",
    ".....GRRRG......",
    "......GGG......."
  ];
  const fire = [
    "..GGG..",
    ".GMOMG.",
    "GGMYMMG",
    "GMYYYMG",
    ".GYYYG.",
    "..GGG.."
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
    const k = (frame + 36) % 60;
    paint(skills, 0, 0);
    const n = Math.round(Math.min(45, Math.max(0, (k - 5) * 1.8), (60 - k) * 6) / 3);
    for (let j = 0; j < n; j++) {
      const x = 7 + Math.max(0, Math.min(5, j - 4));
      const y = 12 - Math.min(4, j) - Math.max(0, j - 9);
      dot(x, y, n - j === 1 ? "W" : "Y");
    }
    if (k > 25 && k < 55) paint(fire, 9, 0);
    if (k > 26 && k < 36) {
      dot(10, 2, "W", 3);
      dot(11, 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return talenttree_8bit;
},
function(){
const contrast_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", Y: "#fff28a", G: "#ffbf2f", B: "#59587b",
    W: "#fffefd", O: "#ca7026", S: "#8893b6"
  };
  const monitor = [
    ".cccccccccccccc.",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    "caaaaaaaaaaaaaac",
    ".bbbbbbbbbbbbbb.",
    "......SSSS......",
    "....BBBBBBBB...."
  ];
  const sun = [
    ".YY.",
    "YGGG",
    "GGGG",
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
    const t = frame % 60;
    const light = (1 + Math.cos(t * Math.PI / 30)) / 2;
    paint(monitor, 0, 1);
    for (let j = 0; j < 8; j++) {
      const level = Math.min(4, Math.floor(3.3 * light + j / 5));
      dot(1, j + 2, "abcdn"[level], 14);
    }
    const x = Math.round(9 * light);
    dot(3, 10, "B", 10);
    if (x) dot(3, 10, "Y", x);
    dot(2 + x, 10, "W", 2, 2);
    if (light > .23) {
      const reach = Math.round((light - .23) * 1.45);
      for (const side of [-1, 1]) {
        const x = side < 0 ? 7 : 8, y = side < 0 ? 5 : 6;
        dot(x + 3 * side, 5, "Y", 1, 2);
        dot(7, y + (2 + reach) * side, "Y", 2);
        if (reach) dot(x + 4 * side, 5, "G", 1, 2);
        for (const v of [-1, 1]) dot(x + (1 + reach) * side, v < 0 ? 3 : 8, "Y");
      }
      paint(sun, 6, 4);
    } else {
      dot(6, 5, "O", 4, 2);
      dot(7, 4, "G", 2, 2);
      dot(7, 7, "O", 2);
    }
    if (light > .92) dot(7, 4, "W");
    return canvas;
  };
})();
return contrast_8bit;
}
]);
