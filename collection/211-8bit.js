window.pixelBatch("211-8bit",[
function(){
const clown_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", R: "#f43c49", c: "#258ee8",
    W: "#fffefd", F: "#fff2ce", K: "#251728", a: "#202e63",
    b: "#2a56ae"
  };
  const clown = [
    "..RRR..ccc..",
    ".RRRRRccccb.",
    "GR..YYYYY.bG",
    ".RRFFFFFFcb.",
    "..RFFKFFFKc.",
    "...FFFRRRF..",
    "..WWFFFFWW..",
    "...RWWcWW...",
    "...RRRccY...",
    "..RRRRcccb..",
    "..KKK..aaa.."
  ];
  const ball = [
    "..GGG..",
    ".GYRYG.",
    "GYRRRYG",
    "GRRRRRG",
    "GGRRRGG",
    ".RRGRR.",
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
    const t = frame % 40;
    const sway = Math.sin(t * Math.PI / 20);
    const dx = Math.round(0.65 * sway);
    ball.forEach((row, j) => {
      const shift = Math.round((3 - j) * sway * 0.28);
      for (let i = 0; i < row.length; i++) dot(5 + i + dx + shift, 10 + j, row[i]);
    });
    paint(clown, 2 + dx, 0);
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 4; j++) {
        const x = 8 + dx + side * (3 + j);
        const y = 7 + Math.round(side * j * 0.48 * sway);
        dot(x, y, j >= 3 ? "W" : side < 0 ? "R" : "c", 1, 2);
      }
    }
    return canvas;
  };
})();
return clown_8bit;
},
function(){
const eyebook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", E: "#bf1c39",
    G: "#ffbf2f", M: "#7e1933", H: "#733828", F: "#fff2ce",
    K: "#251728", U: "#4db349", L: "#adec55", R: "#f43c49"
  };
  const book = [
    ".GGEEEEEGG",
    "GMHEEEEEEG",
    "MMHEKKKKEE",
    "GGHKFLUWKE",
    "MMKFLKKUFK",
    "GGHKUKKUKE",
    "MMHEKKKKEE",
    "GMHEEEEEEG",
    ".GGMMMMMGG",
    ".HCCCCCCCH",
    ".HHHHHHHHH"
  ];
  const pages = [
    "W..............W",
    "CW............WW",
    "CCWW........WWCW",
    "WCWWW......WWCWW",
    "WCWWW......WWCWW",
    ".CWWW......WWCW.",
    ".CCWW......WWC..",
    "..CC........C...",
    "...C............"
  ];
  const lid = [
    ".RRRR.",
    "RRRRRR",
    "MHHHHM",
    ".EMME."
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
    const phase = t * Math.PI / 9;
    const lift = Math.round(Math.sin(phase));
    pages.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const dy = Math.round(Math.max(0, 4 - Math.min(x, 15 - x)) * 0.5 * Math.cos(phase));
        dot(x, 3 + j + lift + dy, row[x]);
      }
    });
    paint(book, 3, 3 + lift);
    if (t >= 19 && t < 23) paint(lid, 6, 6 + lift);
    return canvas;
  };
})();
return eyebook_8bit;
},
function(){
const chameleon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", X: "#3bd7bf", Z: "#10959a",
    N: "#237942", K: "#251728", F: "#fff2ce", Y: "#fff28a",
    W: "#fffefd", H: "#733828", O: "#ca7026", r: "#de4180",
    p: "#ff90b5"
  };
  const lizard = [
    "........LL.....",
    ".......UFFFU...",
    ".....UXLFFFLU..",
    "....ULZXFFFULU.",
    "...UXLLUUYLLLLU",
    "..UXXLUUUNNNNNN",
    ".UUUNLLLLLULLL.",
    "UNNNNUULUUU....",
    "U...UNUU..UU...",
    "U.UUN.LL...LL..",
    ".UNUOOHHHHHHOOO",
    "HHHHHHHHHHHHHHH",
    "HHHHH.........."
  ];
  const tongue = [
    ".p",
    "pp",
    ".r"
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
    paint(lizard, 0, 2);
    const watch = Math.round(0.6 * Math.sin(t * Math.PI / 12));
    dot(9 + watch, 3, "K", 1, 3);
    dot(9 + watch, 3, "W");
    const reach = [0,3,8,12,12,10,6,3][t - 12] || 0;
    if (reach) {
      const len = Math.round(reach / 4);
      dot(12, 7, "r", len + 1);
      paint(tongue, 12 + len, 6);
    }
    return canvas;
  };
})();
return chameleon_8bit;
},
function(){
const flail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", H: "#733828", G: "#ffbf2f", T: "#ea9647"
  };
  const handle = [
    ".......GG",
    "......GHG",
    ".....TTH.",
    ".....TTH.",
    "....TTH..",
    "....TTH..",
    "...GHH...",
    "..DHG....",
    "..HHD....",
    ".HGD.....",
    ".DH......",
    "GHG......",
    "HH......."
  ];
  const iron = [
    "....B....",
    ".B..S..B.",
    "..BSSCB..",
    "..BSSSB..",
    "BBSBBBBBB",
    "..BBBDD..",
    "..BDDDB..",
    ".D..D..D.",
    "....D...."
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
    const angle = 0.49 + 0.29 * Math.sin((frame % 48) * Math.PI / 24);
    paint(handle, 0, 2);
    for (let j = 0; j < 4; j++) {
      const x = 8 + Math.round(j * 1.5 * Math.sin(angle));
      const y = 3 + Math.round(j * 1.5 * Math.cos(angle));
      dot(x, y, "A", j % 2 ? 1 : 2, j % 2 ? 2 : 1);
      dot(x + 1, y + 1, "D");
    }
    paint(iron, 4 + Math.round(6 * Math.sin(angle)), 1 + Math.round(6 * Math.cos(angle)));
    return canvas;
  };
})();
return flail_8bit;
},
function(){
const bento_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", H: "#733828", M: "#7e1933",
    Y: "#fff28a", G: "#ffbf2f", U: "#4db349", T: "#ea9647",
    L: "#adec55", K: "#251728"
  };
  const box = [
    ".RRRRRRRRRRRRRR.",
    "RWWWWWWRHYYHHHHR",
    "RWWWWWWRHGGHLLUR",
    "RWWRRWWRULUULLUR",
    "RWWRRWWRLLRRRUUR",
    "RWWWWWWRHRKRKRHR",
    "RWWWWWWRHRRRRRHR",
    "RWWWWWWRRHRHRHRR",
    ".RRRRRRRRRRRRRR.",
    ".MMMMMMMMMMMMMM."
  ];
  const egg = [
    "YYY",
    "YTG",
    "GGG"
  ];
  const sticks = [
    "...H.T",
    "..H.T.",
    ".H.T..",
    "H.T...",
    ".T...."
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
    const t = frame % 52;
    const h = Math.round(10 * (1 - Math.cos(t * Math.PI / 26)) / 2);
    const x = 10 - Math.round(h / 4);
    const y = 3 - Math.round(h / 3);
    paint(box, 0, 6);
    paint(egg, x + 1, y + 4);
    paint(sticks, x, y);
    return canvas;
  };
})();
return bento_8bit;
},
function(){
const steamtrain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", K: "#251728", c: "#258ee8", X: "#3bd7bf",
    n: "#bcf4ff", R: "#f43c49", S: "#8893b6", G: "#ffbf2f",
    W: "#fffefd", A: "#acbfe0"
  };
  const engine = [
    "DDDDDDD.........",
    ".ccccc.....GGG..",
    ".cnnXc.....KK...",
    ".cXXXc.GG..KK.G.",
    ".cccccKKKKKKKKG.",
    ".GGGGGKSKKKKSKK.",
    ".cccccKSKKKKSKK.",
    "RRRRRRRRRRRRRRRR",
    ".KKKKKKKKKKKK.R.",
    ".............RRR"
  ];
  const wheel = [
    ".RRR.",
    "RRKRR",
    "RKRKR",
    "RRKRR",
    ".RRR."
  ];
  const smoke = [
    ".WW.",
    "WWWW",
    ".WW."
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
    const angle = t * Math.PI / 6;
    for (let n = 0; n < 2; n++) {
      const age = (t + n * 9) % 18;
      const x = 12 - Math.round(age / 3.5);
      const y = 4 - Math.round(age / 5);
      if (age < 3) dot(x, y, "W", age === 2 ? 2 : 1);
      else paint(smoke, x - 2, y - 1);
    }
    paint(engine, 0, 2 + Math.round(0.65 * Math.sin(angle)));
    const dx = Math.round(Math.cos(angle));
    const dy = Math.round(Math.sin(angle));
    for (const x of [3, 8, 13]) {
      paint(wheel, x - 2, 11);
      dot(x - dx, 13 - dy, "S");
    }
    dot(3 + dx, 13 + dy, "A", 11);
    return canvas;
  };
})();
return steamtrain_8bit;
},
function(){
const aurora_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    z: "#9cffe7", X: "#3bd7bf", Z: "#10959a", a: "#202e63",
    W: "#fffefd", g: "#7241b1", f: "#49266a", b: "#2a56ae",
    n: "#bcf4ff"
  };
  const peaks = [
    ".........W......",
    "........WWW.....",
    ".......WWgWW....",
    "...W..WggafW....",
    "..WWWgggaaffW...",
    ".WWgaaabbbfffWW.",
    "WggaabbbbbbbffWW",
    "abbnbbbbbbnnnbbf",
    "bbbbbbbbbbbbbbbb",
    "..aaaaaa.aaaaa.."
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
    const phase = frame % 64 * Math.PI / 32;
    for (let x = 0; x < 16; x++) {
      const edge = Math.round(5 + 1.4 * Math.sin(phase - x * 0.45) + 0.75 * Math.cos(x * 0.9 + phase));
      const height = 3 + Math.round(Math.sin(2 * phase - x * 1.2));
      for (let i = 0; i < height; i++) {
        if (edge >= i) dot(x, edge - i, "zXZZ"[i]);
      }
    }
    for (const [x, y] of [[2,1],[11,1],[14,8]]) {
      const r = Math.sin(2 * phase + x * 3.5) > 0.45 ? 1 : 0;
      dot(x - r, y, "n", 1 + 2 * r);
      dot(x, y - r, "n", 1, 1 + 2 * r);
    }
    paint(peaks, 0, 6);
    return canvas;
  };
})();
return aurora_8bit;
},
function(){
const spyglass_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", d: "#64ceff", b: "#2a56ae", T: "#ea9647",
    G: "#ffbf2f", H: "#733828", O: "#ca7026", J: "#aa5128",
    Q: "#0b5263", X: "#3bd7bf", W: "#fffefd"
  };
  const lens = [
    "....GGGG..",
    "...GddcccG",
    "..GGdccbcb",
    ".GGGccbbbb",
    "TTGGGbbbbO",
    "TTTGGGGGO.",
    ".TTTTTTO..",
    "..OOO....."
  ];
  const tube = [
    "...HGGG.",
    "..HGGGGG",
    ".HGGOOOG",
    "HGGGOOO.",
    "GGGOOH..",
    "GGHOH...",
    ".GHH...."
  ];
  const grip = [
    "....HH..",
    "...HJJH.",
    "..HJJGGH",
    ".HJJGGHH",
    "HJGGHH..",
    "HQXXQ...",
    "QXXXQ...",
    ".QQQ...."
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
    const extend = v => Math.round(2 * Math.min(1, Math.max(0, Math.min(k - v, 46 - k - v / 2) / 6)));
    const a = extend(3) - 2;
    const b = a + extend(10) - 2;
    paint(lens, 6 + b, -b);
    paint(tube, 4 + a, 5 - a);
    paint(grip, 0, 8);
    if (k >= 18 && k < 29) {
      const r = Math.abs(k - 23) <= 2 ? 1 : 0;
      dot(11 - r, 2, "W", 2 * r + 1);
      dot(11, 2 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return spyglass_8bit;
},
function(){
const savepoint_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", W: "#fffefd", C: "#daeaff", S: "#8893b6",
    a: "#202e63", b: "#2a56ae", G: "#ffbf2f",
    d: "#64ceff", n: "#bcf4ff", z: "#9cffe7"
  };
  const altar = [
    "...ddbbbbdd...",
    ".ddbbbbbbbbdd.",
    "dbbbbbbbbbbbbd",
    "bzzzbbGGbbzzzb",
    ".aaaaaGGaaaaa.",
    "....aaGGaa...."
  ];
  const feather = [
    "........WW",
    "......WWCW",
    "....WWWYCC",
    "...WWWYCCS",
    "..WWWYCCC.",
    "..WWYCC...",
    ".WWYCCC...",
    ".WYCCS....",
    ".YSS......",
    "Y........."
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
    const phase = t * Math.PI / 24;
    paint(altar, 1, 10);
    const radius = 1 + Math.round((t % 16) / 3);
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      dot(8 + Math.round(radius * Math.cos(a)), 12 + Math.round(radius * Math.sin(a) / 4), "z");
    }
    feather.forEach((row, j) => {
      const dx = Math.round((5 - j) * 0.13 * Math.sin(phase));
      const y = 1 + Math.round(Math.cos(phase));
      for (let i = 0; i < row.length; i++) dot(4 + i + dx, y + j, row[i]);
    });
    for (let i = 0; i < 3; i++) {
      const age = (t + 8 * i) % 24;
      dot(3 + 5 * i + Math.round(Math.sin(phase + i)), 10 - Math.round(age / 3.5), "n");
    }
    return canvas;
  };
})();
return savepoint_8bit;
},
function(){
const toggle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", B: "#59587b", U: "#4db349", W: "#fffefd",
    N: "#237942", C: "#daeaff", Y: "#fff28a"
  };
  const button = [
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "WWWWWWW",
    "WWWWWWW",
    ".WWWWW.",
    "..CCC.."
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
    const k = (frame % 48 + 15) % 48;
    const u = Math.min(1, Math.max(0, Math.min(k - 5, 35 - k) / 8));
    const x = Math.round(7 * (1 - Math.cos(u * Math.PI)) / 2);
    const enabled = x >= 3;
    for (let j = 0; j < 9; j++) {
      const inset = [3,1,1,0,0,0,1,1,3][j];
      const ink = j === 8 ? (enabled ? "N" : "B") : (enabled ? "U" : "S");
      dot(inset, 3 + j, ink, 16 - 2 * inset);
    }
    paint(button, x + 1, 4);
    if (k >= 12 && k <= 18) {
      const r = Math.abs(k - 15) <= 1 ? 1 : 0;
      dot(3 - r, 7, "Y", 1 + 2 * r);
      dot(3, 7 - r, "Y", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return toggle_8bit;
}
]);
