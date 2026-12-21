window.pixelBatch("431-8bit",[
function(){
const saxophonist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", s: "#cc7751", D: "#453049", B: "#59587b",
    a: "#202e63", b: "#2a56ae", M: "#7e1933", K: "#251728",
    t: "#ffdab3", S: "#8893b6", H: "#733828", g: "#7241b1",
    W: "#fffefd", f: "#49266a", i: "#cbb7ff", G: "#ffbf2f",
    Y: "#fff28a"
  };
  const shoes = [
    ".DDD..DD..",
    ".BBD..BB..",
    "DDDDB.DDDD"
  ];
  const music = [
    "...aaaaa...",
    "..abbbbaa..",
    "..MMMMMMM..",
    ".aaaaaaaaaa",
    ".KKtsKSKKK.",
    ".DHssssss..",
    "..HsHHHHs..",
    "..gggWWDg..",
    ".fgigiWgfg.",
    ".ggigiWggg.",
    ".fgggggggf.",
    ".ffggggfff.",
    ".fffD.DDD.."
  ];
  const sax = [
    ".......DDG.....",
    ".......GGG.GGGG",
    ".....sttGY.HHGY",
    "..ggtttGG..GGG.",
    ".giitt.GY..GG..",
    "......HGG.GY...",
    ".......GGGG....",
    "........GG....."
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
    const t = frame % 48, sway = .079 * Math.sin(t * Math.PI / 12);
    paint(shoes, 1, 13);
    music.forEach((row, j) => paint([row], 1 + Math.round((12 - j) * sway), j));
    sax.forEach((row, j) => paint([row], 1 + Math.round((5 - j) * sway), 7 + j));
    dot(9, t % 8 < 4 ? 11 : 10, "s", 2);
    if (t % 12 < 5) dot(14, 8 + Math.round(8 * sway), "F");
    return canvas;
  };
})();
return saxophonist_8bit;
},
function(){
const icetortoise_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", n: "#bcf4ff", d: "#64ceff", c: "#258ee8",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae", X: "#3bd7bf",
    Z: "#10959a", C: "#daeaff", K: "#251728", P: "#ff8980"
  };
  const tortoise = [
    ".....W.....",
    "....Wn.....",
    "....Wnd....",
    ".W..Wnc..W.",
    ".WdWnnd.Wd.",
    ".WcWnnd.Wd.",
    ".dddnnccdd.",
    ".cQQcccccc.",
    ".abbbbbbba.",
    "aXXbbaabbXa",
    ".QaXXbbbbQ.",
    "..QZZ..QZZZ",
    "..Qdd..Qddd",
    "..CCC..CCCC"
  ];
  const neck = [
    "....C..",
    "...CdC.",
    "..ndddd",
    ".nndKdd",
    "dddPKdd",
    "ddZZZZ.",
    "QQQQ..."
  ];
  const breath = [
    ".WW.",
    "nWWW",
    ".nn."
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
    const k = (frame + 22) % 60;
    const stretch = Math.min(1, Math.max(0, (k - 5) / 13), Math.max(0, (52 - k) / 14));
    paint(tortoise, 0, 2);
    paint(neck, 7 + Math.round(2 * stretch), 7 - Math.round(stretch));
    if (k >= 18 && k < 38) {
      const drift = Math.floor(((k - 18) % 10) / 2);
      const x = Math.round(.45 * drift);
      paint(breath, 11 + x, 3 - x);
      dot(12 + x, 5 - x, "W");
      dot(16, 1 + Math.round(drift / 2), "n");
    }
    if (k > 9 && k < 21) {
      dot(4, 2, "W", 3);
      dot(5, 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return icetortoise_8bit;
},
function(){
const meerkat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", H: "#733828", D: "#453049", O: "#ca7026",
    I: "#ffdf9e", F: "#fff2ce", K: "#251728", P: "#ff8980"
  };
  const tail = [
    ".....TT",
    "....TTH",
    "DDTTTH."
  ];
  const legs = [
    ".OOTTTT...",
    "OOOTTTTT..",
    "HH....HH..",
    "HTTT..HTTT"
  ];
  const body = [
    ".TTI..",
    ".TTIF.",
    "TTTFFF",
    "TTIFFF",
    "TTIFFF",
    "TTIFF.",
    ".TIF.."
  ];
  const head = [
    "...TTTT..",
    ".TTTTITT.",
    "OHTTDDTDD",
    "HOTTDKTDK",
    ".HTPDFIFK",
    "..TIIFFK.",
    "....III.."
  ];
  const paws = [
    "TT...O",
    ".HO.OH",
    "..HHH."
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
    const t = frame % 60, k = (t + 24) % 60;
    const up = Math.max(0, Math.min(1, (k - 6) / 11, (52 - k) / 13));
    const y = Math.round((1 - up) * 3);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 12 + j - Math.round((6 - i) * .13 * Math.sin(t * Math.PI / 15)), row[i]);
      }
    });
    paint(legs, 5, 12);
    paint(body.slice(y), 6, 6 + y);
    const lean = .145 * up * Math.sin(k * Math.PI / 10);
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(5 + i, y + j + Math.round((i - 4) * lean), row[i]);
    });
    paint(paws, 7 - Math.round(up), 9 + Math.round(y * .64 - up));
    return canvas;
  };
})();
return meerkat_8bit;
},
function(){
const vikingaxe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", S: "#8893b6", C: "#daeaff", B: "#59587b",
    G: "#ffbf2f", A: "#acbfe0", J: "#aa5128", H: "#733828",
    X: "#3bd7bf", O: "#ca7026", n: "#bcf4ff"
  };
  const raised = [
    "....SSSS......",
    "..SWWWCCSB...G",
    ".SCCAAASSB..GG",
    ".SAAASSSGG.JH.",
    "..SSSSSGXXGH..",
    "......HGXXG.SS",
    ".....HJHGGOASC",
    "....HJH..BAASC",
    "...HJH..SBASWC",
    "..HJH..SSAAWC.",
    ".HJH....SSWC..",
    "GJH......CC...",
    "GG............"
  ];
  const ready = [
    ".....SSS......",
    "...SWWWCC.....",
    "..SCCAASSB...G",
    "..SAAASSSG..GH",
    "...SSSSSGXGH..",
    ".......GXXG...",
    "......HHGGGSSS",
    ".....HJH..BAAC",
    "....HJH..SAAWC",
    "...HJH..SSAWC.",
    "..HJH...SSWC..",
    ".GJH.....CC...",
    "GG............"
  ];
  const swing = [
    "........SSS.....",
    "......SWWCCC....",
    ".....SCCAASS....",
    ".....SSSASSS...G",
    "......SSSSSG..GH",
    ".........GXXGJH.",
    "........HGXXG...",
    ".....HHJHGGGB...",
    "..HHJH....BAAS..",
    "GHJH.....SAASC..",
    "GG......SAAWC...",
    ".........SWC....",
    "..........C....."
  ];
  const strike = [
    ".........SSS....",
    "........SWWC....",
    ".......SCAAS....",
    ".......SAAAS....",
    ".......SSSSS....",
    "........SGXGO.GG",
    "......HHGXXGJJH.",
    "..HHJJHHHGGG....",
    "GHJJH....BBSS...",
    "GG......BAAASC..",
    "........SSAAWC..",
    ".........SWWC...",
    "..........CC...."
  ];
  const arc = [
    "..C.",
    "...W",
    "...W",
    "...C",
    "..C.",
    "..n.",
    ".n..",
    "n..."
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
    const swingBy = Math.max(0, Math.min(1, (t - 12) / 6, (37 - t) / 13));
    const windup = t < 12 ? Math.sin(t * Math.PI / 12) : 0;
    if (windup > .4) paint(raised, 0, 0);
    else if (swingBy < .25) paint(ready, 0, 1);
    else if (swingBy < .75) paint(swing, 0, 2);
    else paint(strike, 0, 3);
    if (t >= 14 && t <= 20) paint(arc, 13, 6 + Math.round((t - 17) * .5));
    if (t === 18 || t === 19) {
      dot(13, 14, "W", 3);
      dot(14, 13, "W", 1, 3);
    }
    return canvas;
  };
})();
return vikingaxe_8bit;
},
function(){
const oyakodon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", U: "#4db349", O: "#ca7026", G: "#ffbf2f",
    V: "#154336", J: "#aa5128", Y: "#fff28a", T: "#ea9647",
    I: "#ffdf9e", D: "#453049", R: "#f43c49", K: "#251728",
    M: "#7e1933", B: "#59587b", C: "#daeaff", E: "#bf1c39"
  };
  const rice = [
    "......UU.UU....",
    "....OGUVUUG....",
    "..GGJJYUVGGTO..",
    ".WYOOYGGYOJJWW.",
    "WWWIGYOOJGGIIWW"
  ];
  const bowl = [
    "D.............D",
    "DRRRRRRRRRRRRRD",
    ".KKMMMMMMMMMKK.",
    "..KKKKKKKKKKK..",
    "...DDDDDDDDD...",
    "....KKKKKKK...."
  ];
  const lid = [
    "......GGG......",
    ".....KKKKK.....",
    "...BBBBBDDDD...",
    ".KKCCDDDDDDDDK.",
    "KDDDDDDDDDDDDDK",
    ".MEEEEEEEEEEEM."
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
    const t = frame % 60, k = (t + 26) % 60;
    const lift = Math.max(0, Math.min(1, (k - 6) / 11, (53 - k) / 13));
    if (lift > .2) paint(rice, 0, 6);
    paint(bowl, 0, 10);
    if (k >= 13 && k < 42) {
      const age = (k - 13) % 15;
      for (const side of [-1, 1]) {
        const x = 7 + side * (3 + Math.round(age / 6));
        const y = 8 - Math.round(age * .25);
        dot(x, y, "W");
        dot(x + Math.round(.6 * Math.sin(t)), y - 1, "W");
      }
    }
    lid.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = 6 + j - Math.round((6 + .16 * (i - 7)) * lift);
        dot(i + Math.round(lift), y, row[i]);
      }
    });
    return canvas;
  };
})();
return oyakodon_8bit;
},
function(){
const lodge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", b: "#2a56ae", A: "#acbfe0",
    C: "#daeaff", B: "#59587b", W: "#fffefd", S: "#8893b6",
    O: "#ca7026", J: "#aa5128", T: "#ea9647", H: "#733828"
  };
  const cabin = [
    "...........BBB..",
    ".....WWWWWWWSS..",
    "....WWWOWWWWSS..",
    "...WWJOOOWWWW...",
    "..WWJOOOOOWWWW..",
    ".WWJOOTOOOOWWWW.",
    "WWJJJJJJJJJJWWWW",
    ".OTTJJJJTTTTTTO.",
    ".HOHJJJJHHHHHOH.",
    ".TTOJJJJTbbbHTT.",
    ".OOHJJJGObbbHOO.",
    ".HTHJJJJHbbbHTH.",
    ".WWOJJJJOOOWWWW."
  ];
  const smoke = [
    ".CC",
    "CCA"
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
    const t = frame % 60, k = (t + 18) % 60;
    paint(cabin, 0, 3);
    const lit = k > 5 && k < 47;
    for (const x of [9, 11]) {
      dot(x, 12, lit ? "Y" : "b");
      dot(x, 14, lit ? "G" : "b");
    }
    dot(9, 13, "H", 3);
    dot(10, 12, "H", 1, 3);
    for (let i = 0; i < 2; i++) {
      const age = (t + 10 * i) % 20;
      if (age < 16) paint(smoke, 11 - Math.round(.23 * age), 2 - Math.round(.13 * age));
    }
    return canvas;
  };
})();
return lodge_8bit;
},
function(){
const fern_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", N: "#237942", V: "#154336"
  };
  const fronds = [
    "U...............U",
    ".UU.U.......U.UU.",
    ".NLUN.......NULN.",
    "UU.NU.U...U.UN.UU",
    ".NU.LNN...NNL.UN.",
    "..NN.NU...UN.NN..",
    ".UUUN.LU.UL.NUUU.",
    "...NVV.N.N.VVN...",
    "...UUNUL.LUNUU...",
    ".....NNUNUNN.....",
    "......NVVVN......",
    "........V........"
  ];
  const coil = [
    ".UUU.",
    "ULLNU",
    "UL.LU",
    "ULUU.",
    ".U..."
  ];
  const curl = [
    "..UUU.",
    ".U..LN",
    "UL.LLU",
    ".LNNU.",
    "..L..."
  ];
  const sprout = [
    ".LUUU.",
    ".L..LU",
    ".L.ULU",
    ".L..UU",
    ".L...."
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
    const u = Math.max(0, Math.min(1, (k - 4) / 26, (69 - k) / 17));
    const spread = Math.min(1, Math.max(0, (k - 22) / 15), Math.max(0, (61 - k) / 14));
    const y = 11 - Math.round(6 * u);
    paint(fronds, 0, 5);
    for (let j = y; j <= 15; j++) {
      const x = 8 - Math.round(.75 * Math.sin((j - y) / 2.6));
      dot(x, j, "U");
      dot(x - 1, j, "L");
    }
    if (spread > 0) {
      for (let j = 0; j < 3; j++) {
        const dx = Math.round(2 * spread);
        for (let i = 1; i <= dx; i++) {
          const x = 7 + (j === 1 ? i : -i);
          dot(x, y + 1 + j - i, "U", 1, 2);
        }
      }
    }
    const stage = Math.round(2 * spread);
    paint([coil, curl, sprout][stage], stage === 1 ? 5 : 6, y - 5);
    return canvas;
  };
})();
return fern_8bit;
},
function(){
const yoyo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", P: "#ff8980", G: "#ffbf2f",
    M: "#7e1933", E: "#bf1c39", K: "#251728", Y: "#fff28a"
  };
  const ring = [
    ".WW.",
    "W..W",
    "W..W",
    ".WW."
  ];
  const disc = [
    "...RRRRR...",
    "..RPPPRRR..",
    ".RPRRRRRRR.",
    "MERRRRRRRRR",
    "MKRRRRRRRRR",
    "MKRRRRRRRRR",
    "MERRRRRRRRR",
    ".ERRRRRRRR.",
    "..EERRRRR..",
    "...MMMMM..."
  ];
  const star = [
    "...G...",
    "...Y...",
    "GGYYGGG",
    ".GGYGG.",
    "..GGG..",
    ".GG.GG.",
    ".G...G."
  ];

  const rolling = [
    ".....G.",
    ".G..GG.",
    ".GGYYG.",
    "..GYGGG",
    ".GGGG..",
    "GG..G..",
    "....G.."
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
    const t = frame % 48, k = (t + 16) % 48;
    const down = Math.max(0, Math.min(1, (k - 3) / 12, (44 - k) / 14));
    const y = 3 + Math.round(3 * down), x = 2 + Math.round(Math.sin(t * Math.PI / 24));
    paint(ring, 6, 0);
    for (let j = 3; j < y + 4; j++) {
      const u = 7 + Math.round((x - 5) * (j - 3) / (y + 1));
      dot(u, j, "W");
    }
    paint(disc, x, y);
    const pose = k % 3 === 0 ? star : rolling;
    const quadrant = Math.floor((k + 1) / 3) % 4;
    pose.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const u = k % 3 === 2 ? 6 - i : i;
        const dx = [u, 6 - j, 6 - u, j][quadrant];
        const dy = [j, u, 6 - j, 6 - u][quadrant];
        dot(x + 2 + dx, y + 1 + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return yoyo_8bit;
},
function(){
const partyorder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", G: "#ffbf2f", S: "#8893b6", b: "#2a56ae",
    B: "#59587b", a: "#202e63", t: "#ffdab3", K: "#251728",
    P: "#ff8980", R: "#f43c49", J: "#aa5128"
  };
  const helmet = [
    "..cGc..",
    ".ccGcc.",
    "SSSSSSS",
    "Gccbbbb",
    "BattKtK",
    "BPPtttt",
    "..tttt."
  ];
  const hat = [
    "...R....",
    "..RRR...",
    "..RRRR..",
    ".RRRGR..",
    "RRRRRRRR",
    ".JJtKttK",
    ".JPttttt",
    "...tttt."
  ];
  const turn = [
    "...GGGGG....",
    ".GG.....GG.G",
    "G.........GG",
    ".........GGG"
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
    const t = frame % 72, half = t % 36;
    const u = Math.min(1, Math.max(0, (half - 8) / 18));
    const step = t < 36 ? u : 1 - u;
    const x = Math.round(9 * (1 - Math.cos(step * Math.PI)) / 2);
    const y = Math.round(3.6 * Math.sin(u * Math.PI)) * (t < 36 ? 1 : -1);
    const lift = Math.round(Math.sin(u * Math.PI));
    paint(turn, 2, 1 - lift);
    turn.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(14 - i, 15 + lift - j, row[i]);
    });
    paint(helmet, x, 5 - y);
    paint(hat, 9 - x, 4 + y);
    return canvas;
  };
})();
return partyorder_8bit;
},
function(){
const fingerprint_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", L: "#adec55", V: "#154336", Y: "#fff28a",
    z: "#9cffe7", Z: "#10959a", W: "#fffefd", c: "#258ee8",
    a: "#202e63"
  };
  const ridge = [
    "....cccc....",
    "..cc....cc..",
    ".c..cccc..c.",
    "c..c....c..c",
    "c.c..aa..c.c",
    "..c.a..a.c.c",
    ".c..a..a.c.c",
    ".c.a...a.c..",
    "c..a..a..c.c",
    "..a..a..c.c.",
    ".a..a..c.c..",
    "...a..c....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 13) % 60;
    for (const x of [0, 15]) for (const y of [0, 15]) {
      dot(x, y ? 12 : 0, "A", 1, 4);
      dot(x ? 12 : 0, y, "A", 4);
    }
    const scan = 1 + Math.round(13 * Math.min(1, k / 37, (60 - k) / 12));
    ridge.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        dot(i + 2, j + 2, j + 2 < scan ? (c === "a" ? "V" : "L") : c);
      }
    });
    if (k < 38 || k >= 48) {
      dot(1, scan, "Z", 14);
      dot(1, scan - 1, "z", 14);
      dot(2, scan - 1, "W", 4);
    } else {
      dot(12, 12, "Y");
      if (k < 43) {
        dot(11, 12, "Y", 3);
        dot(12, 11, "Y", 1, 3);
      }
    }
    return canvas;
  };
})();
return fingerprint_8bit;
}
]);
