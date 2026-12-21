window.pixelBatch("561-8bit",[
function(){
const surfer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", s: "#f39964",
    J: "#aa5128", K: "#251728", t: "#ffdab3", X: "#3bd7bf",
    F: "#fff2ce", Q: "#0b5263", Z: "#10959a", b: "#2a56ae",
    c: "#258ee8", R: "#f43c49", E: "#bf1c39", n: "#bcf4ff",
    d: "#64ceff"
  };
  const rider = [
    "...G.GGG......",
    "..GGYYYYG.....",
    "..GGGsssGs....",
    "...JsKssKs....",
    "....Jssssssstt",
    "..sssXXFX.....",
    "ss..QXXZ......"
  ];
  const legs = [
    "..bbbbb..",
    ".cbb.bbs.",
    ".ss...ss.",
    ".ss...sss"
  ];
  const board = [
    "............GRR",
    "RRRRRWWWRRRRE..",
    "..EEEEEEEE....."
  ];
  const wave = [
    "..WWWW.WWW....",
    ".nnnWWnnddd...",
    "cdddddcccccbb.",
    "..ccccbbbbbbbb"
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
    const dy = Math.round(.7 * Math.cos(a));
    const tilt = .12 * Math.sin(a);
    wave.forEach((row, j) => paint([row], 1 + Math.round(Math.cos(a + .75 * j)), 12 + j + dy));
    function balance(rows, x, y, angle) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const h = Math.round((x + i - 7) * angle);
          dot(x + i, y + dy + j + h, row[i]);
        }
      });
    }
    balance(board, 2, 10, tilt);
    balance(legs, 4, 8, tilt);
    const knee = Math.round(.6 + .6 * Math.cos(a * 2));
    balance(rider, 2 + Math.round(.75 * Math.sin(a)), 1 + knee, -.12 * Math.sin(2 * a));
    for (let i = 0; i < 2; i++) {
      const age = (t + 6 * i) % 12;
      if (age < 10) dot(4 - Math.round(age / 3), 12 + dy - Math.round(2 * Math.sin(age * Math.PI / 10)), "W");
    }
    return canvas;
  };
})();
return surfer_8bit;
},
function(){
const aloeimp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", L: "#adec55", K: "#251728",
    P: "#ff8980", V: "#154336", Q: "#0b5263", Y: "#fff28a",
    X: "#3bd7bf", W: "#fffefd", z: "#9cffe7"
  };
  const sprout = [
    ".........N...",
    "...N....NN...",
    "...UN..NLN...",
    "N..NUN.NU..NN",
    ".UNNUUNN.NUN.",
    "..UNNUUNNUU..",
    "..NNLLLLLLN..",
    "..NLLKLLLKL..",
    "..ULLKLLLKL..",
    ".UUNLLLPPLL..",
    "UULVQYLLLYN..",
    ".UU.NNYYYUN..",
    "...NUUN.NUN..",
    "...VVV..VVV.."
  ];
  const arm = [
    "UN..",
    ".ULU",
    "..NN"
  ];
  const half = [
    "..LU",
    "ULL.",
    ".N.."
  ];
  const raised = [
    "..LU",
    ".UL.",
    "UN.."
  ];
  const gel = [
    ".X.",
    "XWz",
    "QXX",
    ".Q."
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
    const k = (frame + 24) % 54;
    const send = Math.max(0, Math.min(1, (k - 4) / 10, (39 - k) / 11));
    const lift = k > 6 && k < 16 ? Math.round(Math.sin((k - 6) * Math.PI / 10)) : 0;
    paint(sprout, 0, 1 + lift);
    paint(send < .33 ? arm : send < .7 ? half : raised, 10, 10 + lift - Math.round(2 * send));
    if (k > 8 && k < 51) {
      const u = Math.min(1, (k - 8) / 26);
      const x = 5 + Math.round(8 * u);
      const y = u === 1 ? 10 - Math.round(4 * Math.abs(Math.sin((k - 34) * Math.PI / 16))) :
        Math.round(2 + 8 * u - 6 * Math.sin(Math.PI * u));
      paint(gel, x, y);
    }
    return canvas;
  };
})();
return aloeimp_8bit;
},
function(){
const pangolin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#981859", p: "#ff90b5", T: "#ea9647", I: "#ffdf9e",
    O: "#ca7026", J: "#aa5128", H: "#733828", K: "#251728",
    w: "#dec0a1"
  };
  const belly = [
    "....TTTT..",
    "...TTTITTT",
    "...TIIIIIT",
    "..TOJTTTOO",
    "..HH...HH."
  ];
  const scales = [
    "......HJJ....",
    "....OOHJJOH..",
    "...HJJOHHJJO.",
    "..OJHJJOHHOJ.",
    ".OHJOHHJOHHOH",
    ".JHJJOHHHJ...",
    "HHHOHJJH.....",
    "HHHHH........",
    "H............"
  ];
  const snout = [
    ".OOT...",
    "OOOTTT.",
    ".HOTKTI",
    "..HIIIT",
    ".....Iw"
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
    const lean = .5 - .5 * Math.cos(t * Math.PI / 30);
    const reach = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 17) / 24)));
    paint(belly, 2, 7);
    scales.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, 2 + j + Math.round((i - 6) * .12 * lean), row[i]);
    });
    const y = 5 + Math.round(2 * lean);
    const x = 9 - Math.round(2 * lean);
    for (let j = 0; j < Math.round(3 * reach); j++) {
      const v = y + 5 + Math.round(Math.sin(j));
      dot(x + 6 + j, v, "m");
      dot(x + 6 + j, v + 1, "p");
    }
    paint(snout, x, y);
    return canvas;
  };
})();
return pangolin_8bit;
},
function(){
const oarstaff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", n: "#bcf4ff", W: "#fffefd", Q: "#0b5263",
    b: "#2a56ae", d: "#64ceff", a: "#202e63", G: "#ffbf2f",
    C: "#daeaff", A: "#acbfe0", T: "#ea9647", I: "#ffdf9e",
    H: "#733828", J: "#aa5128"
  };
  const oar = [
    "..........bbbb..",
    ".........bccdbb.",
    "........bcdnccbb",
    ".......bcdncacba",
    "......bcdncaaaba",
    ".....bGGGaaabba.",
    ".....cGWCGaaba..",
    "....bbGAAGaaa...",
    "...GGbbGGaaa....",
    "...TIGGbaaa.....",
    "..HTT.HG........",
    "..JT............",
    ".JH.............",
    "GJ..............",
    "HG..............",
    ".H.............."
  ];
  const drop = [
    ".n",
    "Wc",
    ".Q"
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
    const a = k * Math.PI / 30;
    function water(front) {
      if (k < 7 || k > 50) return;
      for (let i = 0; i < 60; i++) {
        const theta = a - i * .054;
        if ((Math.sin(theta) > 0) !== front) continue;
        const u = 5.7 * Math.cos(theta), v = 2.4 * Math.sin(theta);
        const x = Math.round(8 + u * .89 - v * .45);
        const y = Math.round(6 + v * .89 + u * .45);
        dot(x, y, "c");
        if (i < 30) dot(x, y - 1, "n");
      }
    }
    water(false);
    paint(oar, 0, 0);
    water(true);
    if (k < 16) {
      dot(7, 6, "W", 3);
      dot(8, 5, "W", 1, 3);
    }
    if (k > 37 && k < 52) {
      const age = k - 38;
      paint(drop, 12 + Math.round(2 * Math.sin(age / 7)), 2 + Math.round(age * .46));
    }
    return canvas;
  };
})();
return oarstaff_8bit;
},
function(){
const caramelapple_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", P: "#ff8980", F: "#fff2ce", R: "#f43c49",
    E: "#bf1c39", o: "#ff6b22", G: "#ffbf2f", M: "#7e1933",
    I: "#ffdf9e", T: "#ea9647", J: "#aa5128"
  };
  const apple = [
    "....RR..RR....",
    "..RRPPRRPPRR..",
    ".RRRRRRRRRRRE.",
    ".RRRRRRRRRRRE.",
    "RRRRRRRRRRRREE",
    "RRRRRRRRRRRREE",
    "RRRRRRRRRRRREE",
    ".RRRRRRRRRRRE.",
    ".EoRRRRRRREEE.",
    "..EoGooEEEEM..",
    "....MMMMMM....",
    "......IT......",
    "......IT......",
    "......IT......",
    "......IT......",
    "......JT......"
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
    const t = frame % 54;
    const a = t * Math.PI / 27;
    paint(apple, 1, 0);
    const x = 4 + Math.round(1.45 * Math.sin(a));
    const y = 4 + Math.round(.7 * Math.cos(a) - (x - 4) * .4);
    dot(x, y, "P", 2);
    dot(x, y - 1, "W");
    dot(x + 1, y - 2, "W", 2);
    dot(x - 1, y + 1, "F");
    if (t >= 11 && t < 46) {
      const age = t - 11;
      const end = Math.min(14, 10 + Math.floor(age / 7));
      const start = 10 + Math.round(Math.max(0, age - 19) / 4);
      dot(7, start, "E", 1, end - start + 1);
      dot(8, end, "M");
      dot(8, end - 1, "R");
      dot(7, end - 1, "F");
    }
    return canvas;
  };
})();
return caramelapple_8bit;
},
function(){
const hovercraft_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", W: "#fffefd", S: "#8893b6", G: "#ffbf2f",
    R: "#f43c49", O: "#ca7026", a: "#202e63", n: "#bcf4ff",
    C: "#daeaff", T: "#ea9647", B: "#59587b", D: "#453049"
  };
  const boat = [
    "..SSS...........",
    ".S...S...R......",
    "S.....SOOOO.....",
    "S.....SaaaaW....",
    "S.....SWddadd...",
    ".S...SWWdnaaddW.",
    ".CCCCCCCCCCCCCC.",
    "OOOTTTTOOWOWWOOO",
    ".OOOOOOOOOOOOOO."
  ];
  const skirt = [
    "..BBBBBBBBBBBB.",
    ".BSSBBBBBBBBBBB",
    "BDDDDDDDDDDDDDB",
    ".DDDDDDDDDDDDD."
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
    const pressure = .5 + .5 * Math.sin(t * Math.PI / 24);
    const y = 3 - Math.round(pressure * 2);
    const top = Math.round(1 - pressure);
    paint(skirt.slice(top), 0, 10 + top);
    paint(boat, 0, y);
    for (let i = 0; i < 3; i++) {
      const a = t * Math.PI / 8 + i * Math.PI * 2 / 3;
      for (let r = 1; r < 3; r++) {
        dot(3 + Math.round(Math.sin(a) * r), y + 3 - Math.round(Math.cos(a) * r), r === 1 ? "S" : "W");
      }
    }
    dot(3, y + 3, "G");
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 4) % 16;
      const x = 4 - Math.round(age / 4);
      const v = 14 - Math.round(Math.sin(age * Math.PI / 16) * (1 + 2 * pressure));
      dot(x, v, "d");
      dot(x, v - 1, "W");
    }
    return canvas;
  };
})();
return hovercraft_8bit;
},
function(){
const bamboogrove_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", W: "#fffefd", N: "#237942", L: "#adec55",
    U: "#4db349", V: "#154336"
  };
  const forest = [
    "..N...LUN....U.",
    "..ULU.LUN..LLU.",
    ".LUNNULUNNUNN..",
    ".UN...VVV..NNL.",
    "NNVV..LUN..UN.U",
    ".LUNU.LUN..UN..",
    ".UN..ULUN..VV..",
    ".UN...LUN.LUNU.",
    ".UN...VVVNUUN.L",
    ".VV.UNLUN..UN..",
    "LUNN..LUN..VV..",
    ".UN...LUN..UN..",
    ".UN..ULUNN.UN..",
    ".UN...VVV.LUN..",
    ".VV...LUN..UN..",
    "......LUN......"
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
    const a = t * Math.PI / 36;
    const drift = y => Math.round((15 - y) * .06 * Math.sin(a + y * .15));
    forest.forEach((row, y) => paint([row], Math.round(.5 + .5 * drift(y)), y));
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 18) % 72;
      if (age >= 40) continue;
      const y = 2 + Math.round(age * .3);
      const x = Math.round((i % 2 ? 13 : 9) - age * .145) + drift(y);
      if (Math.sin(age * Math.PI / 40) > .6) {
        dot(x - 1, y, "Y", 3);
        dot(x, y - 1, "Y", 1, 3);
      }
      dot(x, y, "W");
    }
    return canvas;
  };
})();
return bamboogrove_8bit;
},
function(){
const trumpet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", O: "#ca7026", Y: "#fff28a", C: "#daeaff",
    A: "#acbfe0", G: "#ffbf2f", H: "#733828", J: "#aa5128"
  };
  const pipe = [
    ".A...........",
    "AAGGGGGGGGGGG",
    ".SOOOOOOOOOO.",
    "..G......G...",
    "..G......G...",
    "...GGGGGG...."
  ];
  const bell = [
    "........G.",
    ".......GGH",
    "......GYJH",
    ".G.G.GYGJH",
    ".G.G.GGGJH",
    ".G.G.GOGJH",
    ".......OGH",
    "........O."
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
    paint(pipe, 0, 7);
    for (let i = 0; i < 3; i++) {
      const u = (t + 36 - i * 10) % 36;
      const depth = Math.min(1, u / 3, Math.max(0, (12 - u) / 4));
      const x = 4 + i * 2, y = 4 + Math.round(2 * depth);
      dot(x, y, "S", 1, 4);
      dot(x - 1, y, "C", 2);
    }
    paint(bell, 3, 4);
    for (let i = 0; i < 2; i++) {
      const age = (t + 6 * i) % 12;
      if (age < 10) {
        const x = 13 + Math.round(age / 4);
        dot(x, 6, "Y");
        dot(x + 1, 7, "O", 1, 3);
        dot(x, 10, "Y");
      }
    }
    return canvas;
  };
})();
return trumpet_8bit;
},
function(){
const miningnode_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", R: "#f43c49", Y: "#fff28a", G: "#ffbf2f",
    L: "#adec55", P: "#ff8980", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", z: "#9cffe7", U: "#4db349",
    N: "#237942", X: "#3bd7bf"
  };
  const meter = [
    ".....GGLLGG....",
    "...GG......GG..",
    ".RR..........RR",
    ".R............R"
  ];
  const needle = [
    "RPR",
    ".R."
  ];
  const rock = [
    ".....BBBBBB.....",
    "...BBSSSSSSBB...",
    "..BASSSSSSSSSB..",
    ".BAASSSSSSSSSSB.",
    "BSSSSSSSSSSSSBBB",
    "BSSSSSBBBBSSBBBB",
    ".BBBBBBDDDDBBBB.",
    "...DDDDDDDDDD..."
  ];
  const gem = [
    "...L...",
    "..WLL..",
    ".WzLLL.",
    "UzzLLUN",
    "UUXUNNN",
    ".UXNNN.",
    "..XNN..",
    "...N..."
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
    const k = (frame + 28) % 60;
    const a = k < 18 ? -.84 + k * .086 : k < 29 ? .71 - (k - 18) * .071 :
      k < 46 ? 0 : -.84 * (k - 46) / 14;
    const crack = Math.max(0, Math.min(1, (k - 28) / 5, (55 - k) / 10));
    paint(meter, 0, 1);
    paint(needle, 6 + Math.round(7 * Math.sin(a)), Math.round(8 * (1 - Math.cos(a))));
    paint(rock, 0, 8);
    paint(gem, 4, 4 + Math.round(crack));
    if (crack > 0) {
      for (let j = 0; j < Math.round(5 * crack); j++) dot([7, 8, 7, 6, 7][j], 11 + j, "D");
      const u = Math.min(1, (k - 28) / 19);
      if (u < 1) {
        const x = 7 + Math.round(6 * u);
        const y = 10 - Math.round(6 * Math.sin(Math.PI * u));
        dot(x, y, "U", 2, 2);
        dot(x + Math.round(Math.sin(u * 5)), y + Math.round(Math.cos(u * 5)), "L");
      }
      if (k < 37) {
        dot(6, 10, "Y", 3);
        dot(7, 9, "Y", 1, 3);
      }
    }
    return canvas;
  };
})();
return miningnode_8bit;
},
function(){
const shoppingreceipt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", b: "#2a56ae", c: "#258ee8", a: "#202e63",
    U: "#4db349", X: "#3bd7bf", V: "#154336", D: "#453049",
    C: "#daeaff", W: "#fffefd", S: "#8893b6"
  };
  const machine = [
    "..bbbbbbbbbbbb..",
    ".bccccccccccccb.",
    "bcaaaaaacccUUccb",
    "bcXXXXXacccVVccb",
    "aaaaaaaaaaaaaaaa",
    "aaDDDDDDDDDDDDaa",
    "aaDDDDDDDDDDDDaa",
    ".aaaaaaaaaaaaaa."
  ];
  const paper = [
    "CCCCCCCCCCC",
    "CWSSSSSSSWC",
    "CWWWWWWWWWC",
    "CWSSSSSSWWC",
    "CWWWWWWWWWC",
    "CWSSSSWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    ".W.W.W.W.W."
  ];
  const approval = [
    "......LU",
    ".....LUV",
    "....LUV.",
    "LU.LUV..",
    ".ULUV...",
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
    const k = (frame + 36) % 60;
    const feed = Math.max(0, Math.min(1, (k - 4) / 20, (57 - k) / 10));
    paint(machine, 0, 0);
    paint(paper.slice(Math.round(10 * (1 - feed))), 2, 6);
    if (k > 24 && k < 49) {
      const n = Math.round(8 * Math.min(1, (k - 24) / 9));
      approval.forEach((row, j) => {
        for (let i = 0; i < n; i++) dot(8 + i, 10 + j, row[i]);
      });
    }
    if (k < 24 && k % 6 < 3) dot(11, 2, "L", 2);
    return canvas;
  };
})();
return shoppingreceipt_8bit;
}
]);
