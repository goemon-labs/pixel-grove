window.pixelBatch("1871-8bit",[
function(){
const fruitjelly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7489f5", R: "#fc253edf", u: "#ffcedc", E: "#cf0934ed",
    M: "#950b36", W: "#fffcf5"
  };
  const jelly = [
    ".....PPPPPPP.....",
    "...PRRRRRRRRP....",
    "...PRRRRRRuuRR...",
    "..ERRPPPRRRRREM..",
    "..RPRRERRRREMPM..",
    "..uPREPRREREMPM..",
    ".PWPRERRRERREMRM.",
    ".PPREERRREREEMRM.",
    ".ERRERRRMEEREEME.",
    "ERRRERPRMEEEEEMRE",
    "ERREMRRRMEEEMMERE",
    ".MMMRRREMEEMMEMM.",
    "....MMMM.MMMM...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const wobble = .65 + .35 * Math.cos(phase);
    const shift = j => Math.max(0, 11 - j) * .14 * wobble *
      Math.sin(phase * 3 + (j - 6) * .22);
    bend(jelly, 0, 2, shift);
    const x = 5 + Math.round(shift(1) + .65 * Math.cos(phase * 3));
    dot(x, 3, "W", 2);
    dot(x - 1, 4, "u");
    return canvas;
  };
})();
return fruitjelly_8bit;
},
function(){
const applepie_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ffa539", I: "#ffe390", O: "#e3731d", J: "#a84418",
    H: "#772d20", G: "#ffc53a", Y: "#fff692", A: "#ffead8a0",
    W: "#fffcf5"
  };
  const slice = [
    "....TTT..........",
    "..TITOOTT........",
    ".TTOJHOTTJO......",
    "TTJHITTJHITTJ....",
    "OJHITTJHITTJITT..",
    "TTOOTJHITTJITTJTO",
    "OTTOOOOOOOOOTTTTT",
    "JOTTIIIIIIIIIIIGG",
    "JJOJJYYTTTJJIGGJO",
    ".OOTOOOIIIIITOOO.",
    "..JTTTTTTOOOOJ...",
    "....JJJJ........."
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
    const t = frame % 68;
    paint(slice, 0, 4);
    for (const [x, lag] of [[6, 0], [10, 22]]) {
      const age = (t + lag) % 34;
      if (age > 25) continue;
      const height = Math.round(3 * Math.sin(age * Math.PI / 26));
      for (let j = 0; j < height; j++) {
        const y = (x === 6 ? 6 : 8) - Math.round(age * .16) - j;
        const dx = Math.round(.64 * Math.sin(j * 1.4 - age * .45));
        dot(x + dx, y, age > 16 ? "A" : "W");
      }
    }
    return canvas;
  };
})();
return applepie_8bit;
},
function(){
const peas_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#217d39", U: "#62b631", L: "#b0e748", V: "#124630",
    F: "#fff1ca", v: "#98e443"
  };
  const back = [
    "..............NN.",
    ".......NNNNNNNUNN",
    ".....NNUUUUULLNN.",
    "...NNUULLLUNNNNV.",
    "..NULUUNNNNVVVV..",
    ".NLUUNNVVVVVVV...",
    ".NUNVVVVVVVVV....",
    "NUNVVVVVVV.......",
    "NNVVVVVV.........",
    ".NVVV............",
    ".NN.............."
  ];
  const pea = [
    ".LU.",
    "LFvN",
    "vvUN",
    ".UV."
  ];
  const lip = [
    "...............N",
    ".............NNU",
    "..........NNUUU.",
    ".......NNUULUN..",
    "....NNUULUUN....",
    "..NNUULUUN......",
    ".NULUUUNN.......",
    "NUUUNN..........",
    "NN.............."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const open = pulse(t, 4, 25, 41, 64);
    wave(back, 0, 3, i => -(15 - i) * (.02 + .125 * open));
    for (let j = 0; j < 4; j++) {
      const up = pulse(t - j * 4, 6, 18, 26, 47);
      const y = 9 - j - Math.round(.86 * up + .72 * open);
      paint(pea, 1 + Math.round(3.5 * j), y);
    }
    paint(lip, 0, 7);
    return canvas;
  };
})();
return peas_8bit;
},
function(){
const beetroot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#45b547", L: "#aced55", N: "#1a7c42", r: "#ce2256",
    m: "#98134d", M: "#620e37", P: "#f2577b", u: "#ffaaa1"
  };
  const stems = [
    ".......UU.....",
    "......ULUN....",
    ".UU...UrUN....",
    "UULUN.NrN..NUU",
    ".NUrUNmrN.UrUN",
    "...NmNNmNrNN..",
    "....mM.mr.....",
    ".....mMm......"
  ];
  const beet = [
    "..rrr..rrr.",
    ".rPuurrrrrm",
    "rPurrrrrrrm",
    "rrrrrrrrrrm",
    "mrrrrrrrrmm",
    ".mmmrrrmmm.",
    "..MmmmmMM..",
    "....MmM....",
    "....Mr.....",
    ".....MmM..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const a = t * Math.PI / 36;
    const roll = .123 * Math.sin(a);
    bend(stems, 1, 0, j => (9 - j) * roll +
      Math.sin(a - 1.1 + (j - 5) * .22) * Math.max(0, 5 - j) * .21);
    bend(beet, 3, 7, j => (5 - j) * roll);
    return canvas;
  };
})();
return beetroot_8bit;
},
function(){
const shimeji_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#dca676", O: "#be7a49", I: "#f5d3a1", J: "#97512f",
    H: "#673324", A: "#b9a18c", C: "#eed6b0", w: "#dec4a2",
    F: "#fff0cf", W: "#fffcf5"
  };
  const rear = [
    "...TOOO......",
    "..TITOJO.....",
    "..OOOJJJ.OTO.",
    "..JJHHJJOTITO",
    "...IIII.OOOOJ",
    "....ACA.JJJJ.",
    "....ACA..II..",
    "....ACA..AC..",
    "....ACA.AAC..",
    "....ACA.ACA..",
    "....ACAAAC...",
    "....AAAACA...",
    "....AAAAA...."
  ];
  const left = [
    ".TTO..",
    "OTITO.",
    "OOJOJ.",
    "JHHJJ.",
    ".III..",
    "..wFF.",
    "..wFF.",
    "...wF.",
    "...wFF",
    "....wF"
  ];
  const right = [
    "..TOO.",
    ".TITOJ",
    ".OOOJJ",
    ".JHHJJ",
    "..III.",
    ".FFw..",
    ".FFw..",
    "FFw...",
    "ww...."
  ];
  const front = [
    "..TTO......",
    ".TITOO.....",
    "OTTOOOJ....",
    "OJJHHJJ....",
    ".IIIII.TTO.",
    "..wFFwOTOOJ",
    "..wFFwOJJOJ",
    "..wFFwwIII.",
    "..wFFwWWw..",
    "...wFFFw...",
    "....www...."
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
    paint(rear, 2, 0);
    const a = pulse(t, 2, 22, 26, 49);
    const b = pulse(t, 10, 29, 34, 56);
    const c = pulse(t, 18, 37, 41, 64);
    bend(left, 1, 4, j => (j - 9) * .15 * a);
    bend(right, 9, 6, j => (8 - j) * .19 * b);
    bend(front, 3, 6, j => Math.max(0, 10 - j) * .061 * c);
    return canvas;
  };
})();
return shimeji_8bit;
},
function(){
const cornflakes_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ddff", C: "#dfefff", W: "#fffcf5", c: "#238be9",
    b: "#2351ae", n: "#bffbff", Y: "#ffea6c", G: "#ffba28",
    O: "#bf6c1a", T: "#ef8a1d", H: "#954f19"
  };
  const bowl = [
    ".....ddddddd.....",
    "..ddCWWWWWWWCdd..",
    ".dCWWWWWWWWWWWCd.",
    "dCWWWWWWWWWWWWWCd",
    "dWWWWWWWWWWWWWWWd",
    "cdCWWWWWWWWWWWCdc",
    ".bdddCCCCCCCdddb.",
    ".bccdddddddddccb.",
    "..cnddccccccccb..",
    "...cddcccccccb...",
    "....bccccccbb....",
    ".....bbbbbbb....."
  ];
  const flakes = [
    "....YG..YG...",
    ".YG.GOYGGTWYG",
    "YGOYGOOTOTYGG",
    ".GTGHGGTWGOO.",
    "..OW.OO..O..."
  ];
  const piece = [
    ".YYG",
    "YGGO",
    ".OT."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const sink = pulse(t, 8, 20, 24, 42);
    paint(bowl, 0, 3);
    paint(flakes, 2, 2);
    turn(piece, 2, 1, .3 * sink, 7, 6 + Math.round(sink));
    const spread = pulse(t, 16, 34, 36, 51);
    if (spread > 0) {
      const width = Math.round(4 * spread);
      for (let i = -width; i <= width; i++) {
        const y = 8 + Math.round(.9 * spread - (i / Math.max(1, width)) ** 2);
        dot(7 + i, y, "C");
        dot(7 + i, y - 1, "W");
      }
    }
    return canvas;
  };
})();
return cornflakes_8bit;
},
function(){
const yogurt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dfedff", A: "#acbcda", W: "#fffcf5", b: "#1b60bc",
    d: "#70dbff", c: "#199aec", a: "#243c75", S: "#7988a5",
    B: "#4a506c"
  };
  const cup = [
    ".....CCCCCCC....",
    "..CCAAAAAAAACC..",
    ".CCCWWWWWWWWCCC.",
    "CWWWWWWWWWWWWWWC",
    ".ACCCWWWWWWWCCA.",
    ".bWWWWWWWWWWAAb.",
    "..WWWWWWWWWWAA..",
    "..WWWWWWWWWAAA..",
    "..dcWWWWWWWccc..",
    "...cdddcccccb...",
    "...bccccccccb...",
    "...bbbbbbbbbb...",
    "....aaaaaaa....."
  ];
  const lid = [
    "......CCC......",
    ".....SAAAS.....",
    "...SSSSSSSSS...",
    "..ACCWWCAAAAC..",
    ".ACWWCAAAAAAAS.",
    ".SCAASSSSSSSSB.",
    "SSSSS.....SSSSB"
  ];
  const cream = [
    "....CW...",
    "...CWWA..",
    "..WWWWWC.",
    ".CWWWWWWA",
    "ACCCCCCCA"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const peel = pulse(t, 4, 27, 34, 59);
    paint(cup, 0, 4);
    stretch(lid, 7, 6, 1 - .05 * peel, .62 + .42 * peel, 8, 6);
    const sway = Math.sin((t - 6) * Math.PI / 18);
    bend(cream, 3, 4, j => Math.max(0, 3 - j) * .32 * sway);
    return canvas;
  };
})();
return yogurt_8bit;
},
function(){
const bubbletea_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#afc3e2", C: "#dfefff", T: "#d39461", I: "#f7cf98",
    w: "#e5ac77", J: "#b3774c", W: "#fffcf5", D: "#48303c",
    K: "#291b26", g: "#7037ade0", k: "#774e53", h: "#a368f9d0",
    u: "#cd9394", i: "#cfabff"
  };
  const cup = [
    ".AAAAAAAAAAA.",
    "CAAAAAAAAAAAC",
    "CTIwwwwwwwwJC",
    "CTIwwwwwwwTJC",
    ".CIwwwwwwwTC.",
    ".CIwwwwwwwTC.",
    ".CIwwwwwwwTC.",
    ".CIwwwwwwwTC.",
    ".CTwwwwwwwJC.",
    "..CwwwwwwTC..",
    "..CwwwwwwTC..",
    "..CAAAAAAAC.."
  ];
  const tea = [
    "TTwwwwwwTTJ",
    "IwwwwwwwwTJ"
  ];
  const rim = [
    ".CCCCCCCCCCC.",
    "CWWWWAAAAAACC",
    ".AAAACCCAAAA."
  ];
  const pearls = [
    ".DK..DK.",
    ".KK.wKK.",
    "DK.DK.DK",
    "KK.KK.KK"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    paint(cup, 2, 5);
    wave(tea, 3, 7, i => (i - 5) * .145 * Math.sin(a * 3));
    paint(rim, 2, 4);
    for (let y = 0; y <= 13; y++) {
      const x = 13 - Math.round(.4 * y);
      dot(x - 1, y, y < 7 ? "g" : "k", 3);
      dot(x, y, y < 7 ? "h" : "u");
    }
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 36) % 72) / 72;
      const y = 13 - Math.round(11 * u);
      const x = 13 - Math.round(.4 * y);
      dot(x, y, "D");
      dot(x, y - 1, "i");
    }
    paint(pearls, 5, 12);
    dot(4, 7, "W", 1, 4);
    dot(5, 16, "W", 2);
    dot(13, 9, "C", 1, 3);
    return canvas;
  };
})();
return bubbletea_8bit;
},
function(){
const cola_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeafc", A: "#b3b8d0", I: "#ffd897", F: "#fff1c4",
    H: "#7b261e", j: "#441421", M: "#691d1a", J: "#ae4825",
    O: "#df752b", T: "#eb9c4d", W: "#fffcf5"
  };
  const tumbler = [
    "..CCCCCCCC..",
    ".CAAAAAAAAC.",
    "CCIFFFFFIICC",
    "CHjjjjjjjjHC",
    "CHjjjjjjjjHC",
    "CHMjjjjjjJHC",
    "COMjjjjjjJOC",
    "COMjjjjjjJOC",
    "COMjjjjjjJOC",
    "COMjjjjjjJOC",
    "COMjjjjjjJOC",
    "COMjjjjjjJOC",
    "CHMjjjjjjJHC",
    "CHjjjjjjjjHC",
    "CCHHHHHHHHCC",
    ".ACCCCCCCCA.",
    "..AAAAAAAA.."
  ];
  const foam = [
    "..IIIFFI..",
    ".IFIFIFFII",
    "IFFIIFIIII",
    "TIIITIIIIT",
    "..T...T..."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(tumbler, 2, 0);
    for (let i = 0; i < 17; i++) {
      const age = (t + 11 * i) % 30;
      const y = 13 - Math.round(age * (i % 3 ? .32 : .4));
      const x = 5 + i * 7 % 6 + Math.round(.6 * Math.sin((age + i) * .5));
      if (y < 5) continue;
      if (i % 4 === 0) dot(x, y - 1, "J");
      dot(x, y, i % 3 ? "T" : "I");
    }
    wave(foam, 3, 1, i => .52 * Math.sin(i * 1.17 + t * Math.PI / 10));
    dot(3, 2, "W", 1, 6);
    dot(3, 10, "W", 1, 3);
    dot(12, 3, "C", 1, 3);
    return canvas;
  };
})();
return cola_8bit;
},
function(){
const blacktea_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffdf1", A: "#c0c7dd", H: "#671d1e", J: "#9c3310",
    O: "#cf540a", T: "#ef8820", C: "#eaedf5", I: "#ffd876",
    n: "#ffefd3bd", q: "#d6937270"
  };
  const cup = [
    "....WWWWW........",
    ".WWAHHHHHAWW.....",
    "WAHJJJOOOOTAW....",
    "WJJJOOOTTTTJWCCC.",
    "CWWJJOOOOJWWCA.WW",
    "CWWWWWWWWWCCA..CW",
    ".WWWWWWWWCCA...CW",
    ".CWWWWWWCCCA..CW.",
    "..ACWWWWWCAACCC..",
    "...AACCCAA.......",
    "....WWWWW........"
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
    paint(cup, 0, 5);
    const x = 4 + Math.round(Math.sin(t * Math.PI / 36));
    for (let i = 0; i < 4; i++) {
      const y = 8 + Math.round(.67 * Math.sin(t * Math.PI / 18 + i * 1.05));
      dot(x + i, y, i < 2 ? "T" : "I");
    }
    for (let i = 0; i < 2; i++) {
      const age = (t + 18 * i) % 36;
      for (let j = 0; j < 12; j += 3) {
        const h = age - j;
        if (h < 1 || h > 17) continue;
        const dx = Math.round(.72 * Math.sin(h * .45 - t * Math.PI / 18));
        dot(4 + i * 3 + dx, 5 - Math.round(h * .3), h < 14 ? "n" : "q");
      }
    }
    return canvas;
  };
})();
return blacktea_8bit;
}
]);
