window.pixelBatch("401-8bit",[
function(){
const liondance_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", N: "#237942", U: "#4db349", F: "#fff2ce",
    V: "#154336", Y: "#fff28a", W: "#fffefd", D: "#453049", G: "#ffbf2f",
    R: "#f43c49", M: "#7e1933", C: "#daeaff"
  };
  const mantle = [
    "...NNNNNNNN..",
    "..UUUUNNNNNN.",
    ".NUUFUUNNFNN.",
    ".NUFFUNNFFNNN",
    "NUFUUUNFNNFNN",
    "NNNFFNNNFFNNN",
    "VVVVVVVVVVVVV",
    "..WWW....WWW.",
    "..DDD....DDD."
  ];
  const jaw = [
    "..GKGKGKG",
    ".RRRRRRRR",
    "..MMMMMM."
  ];
  const lion = [
    "....WW.R.......",
    ".WWWWRRRRRRRR..",
    "WWWRRGGRRRRGGG.",
    ".WWRGGGKWWGGWK.",
    "WWWWRRRGKKRGKK.",
    ".WWWWGGRRKKKKKK",
    "WWWWWGGRRRRRRRR",
    ".WWWC..GYGYGYGY",
    ".WWC...........",
    ".W............."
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
    const clap = Math.max(0, Math.min(1, (t - 4) / 5, (38 - t) / 6));
    const open = t >= 7 && t <= 35 ? Math.abs(Math.sin((t - 7) * Math.PI / 14)) : 0;
    const y = 2 - Math.round(clap);
    paint(mantle, 0, 7);
    const gap = Math.round(open);
    dot(7, y + 7 - gap, "K", 9, 2 + gap * 2);
    paint(jaw, 7, y + 8 + gap);
    lion.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i + 1, j + y - Math.round(open * (i - 5) / 9), row[i]);
      }
    });
    return canvas;
  };
})();
return liondance_8bit;
},
function(){
const stormram_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", G: "#ffbf2f", S: "#8893b6",
    D: "#453049", K: "#251728", B: "#59587b", f: "#49266a",
    O: "#ca7026", L: "#adec55", P: "#ff8980", T: "#ea9647"
  };
  const ram = [
    "...........GGGG.",
    "....SSSGGGGDKKG.",
    "..SSSBGYYYGGDDG.",
    ".SSBBGGOODDGGDD.",
    "SBBBBGGDGGDGDYYK",
    "BBfBBGGODGGKDKKK",
    "BBLLBSGGGGDDDPK.",
    ".BBLBBBBBBDDDD..",
    ".DfBBBDDBBD.....",
    "...DDDDDDD......"
  ];
  const hooves = [
    "BBB.BBB.BB",
    "BTB.BTB.TT",
    ".TT..TT..."
  ];
  const bolt = [
    "...Y...",
    ".Y.YY.Y",
    "Y.Y..Y."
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
    const y = 4 + Math.round(.7 * Math.cos(a));
    const charge = (1 - Math.cos(a)) / 2;
    paint(hooves, 3, y + 8 - Math.round(2 * charge));
    paint(ram, 0, y);
    if (t > 13 && t < 33 && t % 5 !== 0) {
      paint(bolt, 7, y - 3);
      const x = t % 2 ? 8 : 13;
      dot(x, y - 1, "W");
      dot(x, y - 2, "Y");
    }
    return canvas;
  };
})();
return stormram_8bit;
},
function(){
const platypus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", n: "#bcf4ff", W: "#fffefd", J: "#aa5128",
    O: "#ca7026", H: "#733828", K: "#251728", I: "#ffdf9e",
    S: "#8893b6", B: "#59587b", T: "#ea9647", D: "#453049"
  };
  const tail = [
    ".JJJ..",
    "JOOJJ.",
    "HHJJJJ",
    "..HHHH"
  ];
  const platypus = [
    "......OOO....",
    "..HHHOOOOO...",
    ".JJOOOKOOK...",
    "OOOOOOOISSSSS",
    "OOOOOJJJBBBBB",
    ".JTTTTTTH....",
    "..HHHHHH....."
  ];
  const kick = [
    "..H.",
    "DBBB",
    "D.D."
  ];
  const pull = [
    ".HH.",
    ".BB.",
    "DBDB"
  ];
  const sweep = [
    "HH..",
    ".BB.",
    "DBDB"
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
    const t = frame % 36, a = t * Math.PI / 18;
    const y = 4 + Math.round(.7 * Math.sin(2 * a));
    paint(tail, 0, y + 2 - Math.round(Math.cos(a)));
    paint(platypus, 3, y);
    for (let i = 0; i < 2; i++) {
      const swing = Math.round((i ? -1 : 1) * Math.sin(a));
      paint([kick, pull, sweep][swing + 1], 4 + 5 * i + swing, y + 5 - i);
    }
    for (let i = 0; i < 3; i++) {
      const age = (t + 6 * i) % 18;
      const x = 5 - Math.round(age * .29);
      const v = 9 - Math.round(age * .24) - i;
      dot(x, v, age % 3 ? "d" : "n");
      if (age > 9) dot(x, v - 1, "W");
    }
    return canvas;
  };
})();
return platypus_8bit;
},
function(){
const kusarigama_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", D: "#453049", G: "#ffbf2f",
    K: "#251728", W: "#fffefd", R: "#f43c49", B: "#59587b"
  };
  const sickle = [
    "......GGKK......",
    "......KKAWWAA...",
    ".....KK..WWWAA..",
    "....KK.....WWAA.",
    "...RG.......WWA.",
    "..GGR........WWA",
    "..RR..........WA",
    ".RR...........W.",
    "RG..............",
    "GG.............."
  ];
  const weight = [
    ".DD.",
    "DSBD",
    "DBBD",
    ".DD."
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
    const a = frame % 48 * Math.PI / 24;
    paint(sickle, 0, 0);
    let x = 1, y = 9;
    for (let i = 0; i < 4; i++) {
      const angle = .61 + .56 * Math.sin(a - .16 * i);
      x += Math.sin(angle);
      y += Math.cos(angle);
      dot(Math.round(x), Math.round(y), i % 2 ? "S" : "D");
    }
    paint(weight, Math.round(x) - 1, Math.round(y) - 1);
    return canvas;
  };
})();
return kusarigama_8bit;
},
function(){
const pancakes_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    R: "#f43c49", P: "#ff8980", W: "#fffefd", C: "#daeaff",
    T: "#ea9647", J: "#aa5128", I: "#ffdf9e", F: "#fff2ce",
    n: "#bcf4ff", c: "#258ee8", b: "#2a56ae"
  };
  const stack = [
    "..........V.....",
    "........RV......",
    ".......RPRR.....",
    "......WWRRC.....",
    ".....WWWWWW.....",
    "...TTWWWWWCJT...",
    "..OIIIIIIIIIIO..",
    "..JFFFFFFFFFFJ..",
    "..OJJJJJJJJJJO..",
    "..JIIIIIIIIIIJ..",
    "..OJJJJJJJJJJO..",
    "..JFFFFFFFFFFJ..",
    "nnJJTTTTTTTTJJnn",
    ".cnnWWWWWWWWnnc.",
    "..cccccccccccc..",
    "....bbbbbbbb...."
  ];
  const syrup = [
    ".OGGGGO.",
    "OOOGOOOO"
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
    const k = (frame + 24) % 60;
    paint(stack, 0, 0);
    paint(syrup, 4, 6);
    for (const [x, start, max] of [[9, 0, 16], [5, 9, 8], [11, 15, 6]]) {
      const depth = Math.max(0, Math.min(max, Math.floor((k - start) / 2), 59 - k));
      const length = Math.round(depth * .29);
      dot(x, 7, "G", 1, length + 1);
      dot(x, 7 + length, "O");
      dot(x, 6 + length, "Y");
    }
    if (k > 33 && k < 40) dot(9, 13 + Math.floor((k - 34) / 3), "O");
    return canvas;
  };
})();
return pancakes_8bit;
},
function(){
const citybus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", b: "#2a56ae", d: "#64ceff", S: "#8893b6",
    W: "#fffefd", A: "#acbfe0", K: "#251728", Q: "#0b5263",
    a: "#202e63", Y: "#fff28a", O: "#ca7026", I: "#ffdf9e"
  };
  const bus = [
    ".GGGGGGGGGGGG....",
    "GddGddGddKKGdd...",
    "GddGddGddKKGdd...",
    "GQQGQQGQQKKGQQ...",
    "GGGGGGGGGKKGGGGG.",
    "aaaaaaaaaKKaaaaaY",
    "GGGGGGGGGKKGGGGGY",
    "OOOOOOOOOIIOOOOOO"
  ];
  const wheel = [
    ".KK.",
    "KAAK",
    "KAAK",
    ".KK."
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
    const park = k >= 15 && k <= 56;
    const gap = Math.round(2 * Math.min(1, Math.max(0, (k - 19) / 9), Math.max(0, (53 - k) / 9)));
    const y = 3 + (park ? 0 : Math.round(.67 * Math.sin(k * Math.PI / 4)));
    paint(bus, 0, y);
    for (let side = 0; side < 2; side++) {
      const x = 9 + side;
      if (gap > side) continue;
      dot(x, y + 1, side ? "S" : "A", 1, 3);
      dot(x, y + 4, "G", 1, 3);
      dot(x, y + 5, "b");
      dot(x, y + 7, "S");
    }
    const roll = k <= 15 ? k : k <= 56 ? 15 : k - 41;
    const a = roll * Math.PI * 4 / 31;
    for (const x of [2, 11]) {
      paint(wheel, x, 10);
      dot(x + 1 + Number(Math.cos(a) > 0), 11 + Number(Math.sin(a) > 0), "W");
    }
    return canvas;
  };
})();
return citybus_8bit;
},
function(){
const pampas_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", F: "#fff2ce", T: "#ea9647", O: "#ca7026",
    J: "#aa5128", G: "#ffbf2f", U: "#4db349", L: "#adec55",
    N: "#237942", V: "#154336"
  };
  const left = [
    "T......",
    ".II....",
    ".TIO...",
    "..TIO..",
    "...TO..",
    "....O..",
    "....J..",
    ".....J.",
    ".....J.",
    "......J"
  ];
  const center = [
    "..T.",
    ".TI.",
    ".ITI",
    ".ITO",
    ".TIO",
    ".OO.",
    "..G.",
    "..J.",
    "..J.",
    "..J.",
    "..J.",
    "..J.",
    "..J."
  ];
  const right = [
    ".....T",
    "....II",
    "...ITO",
    "..ITO.",
    "..TO..",
    ".O....",
    ".J....",
    ".J....",
    "J.....",
    "J....."
  ];
  const leaves = [
    "....U......L...",
    ".LU..U....UL...",
    "...L..U..UU.UUL",
    "....UNU.NUUN...",
    ".....UUNNUU....",
    "....NUUNNUUU...",
    "......NNNN.....",
    ".......VV......"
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
    [left, center, right].forEach((head, i) => {
      head.forEach((row, j) => {
        const y = [3, 0, 2][i] + j;
        const wind = Math.round(.118 * (15 - y) * Math.sin(a - .45 * i + y * .07));
        paint([row], [1, 5, 8][i] + wind, y);
      });
    });
    paint(leaves, 0, 8);
    if (t > 12 && t < 40) {
      const x = 10 + Math.round(.16 * (t - 12));
      const y = 2 + Math.round(Math.sin(4 * a));
      dot(x, y, "I");
      dot(x + 1, y - 1, "F");
    }
    return canvas;
  };
})();
return pampas_8bit;
},
function(){
const accordion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", B: "#59587b", S: "#8893b6", R: "#f43c49",
    G: "#ffbf2f", W: "#fffefd", K: "#251728", H: "#733828"
  };
  const keyboard = [
    ".RGR",
    "WWWR",
    "KKWR",
    "WWWR",
    "KKWR",
    "WWWR",
    "WWWR",
    "KKWR",
    "WWWR",
    "KKWR",
    "WWWR",
    ".RGR"
  ];
  const buttons = [
    "RGR..",
    "RRRR.",
    "RWRRH",
    "RRWRH",
    "RWRRH",
    "RRWRH",
    "RWRRH",
    "RRWRH",
    "RWRRH",
    "RRWRH",
    "RRRR.",
    "RGR.."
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
    const close = 1 - Math.round(Math.cos(a));
    const width = 7 - 2 * close;
    for (let i = 0; i < width; i++) {
      const x = close + 4 + i, edge = i % 2;
      dot(x, 3 + edge, edge ? "B" : "a", 1, 10 - 2 * edge);
      dot(x, 5, "G");
      dot(x, 10, "G");
    }
    paint(keyboard, close, 2);
    paint(buttons, 11 - close, 2);
    if (t % 4 < 3) {
      const key = [1, 3, 4, 2, 5, 3, 6, 4, 2, 3, 1, 0][Math.floor(t / 4)];
      dot(close, 4 + key, "S", 3);
    }
    return canvas;
  };
})();
return accordion_8bit;
},
function(){
const buffboots_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    z: "#9cffe7", Z: "#10959a", U: "#4db349", L: "#adec55",
    T: "#ea9647", N: "#237942", F: "#fff2ce", H: "#733828",
    G: "#ffbf2f", O: "#ca7026", V: "#154336", J: "#aa5128",
    Y: "#fff28a"
  };
  const boot = [
    ".UUUUUU......",
    ".ULLLLU......",
    ".TTTTTT......",
    "..NNUUF......",
    "..NUUFH......",
    "..NNUUF......",
    ".GGOUNHH.....",
    ".NHGUUNNLLL..",
    ".NNNNNNNNUUU.",
    ".VVVVVVVVVVVV",
    ".JOOOOOOOOOOJ",
    ".JJJ..JJJJJJ."
  ];
  const speed = [
    "..G..",
    ".YGG.",
    "YG.GG"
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
    const t = frame % 36, step = Math.sin(t % 18 * Math.PI / 18);
    const x = 2 + Math.round(step), y = 4 - Math.round(step);
    for (let i = 0; i < 3; i++) {
      const w = Math.round((4 - i % 2) * step);
      if (w) dot(x + 1 - w, y + 5 + 2 * i, i === 1 ? "Z" : "z", w);
    }
    boot.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(x + i, y + j + Math.round(.09 * step * (i - 6)), row[i]);
      }
    });
    const rise = 1 + Math.round(Math.cos(t * Math.PI / 18));
    paint(speed, x + 8, rise);
    paint(speed, x + 8, rise + 4);
    return canvas;
  };
})();
return buffboots_8bit;
},
function(){
const browsertabs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", O: "#ca7026", A: "#acbfe0", S: "#8893b6",
    W: "#fffefd", d: "#64ceff", G: "#ffbf2f", Y: "#fff28a",
    U: "#4db349", L: "#adec55", V: "#154336"
  };
  const panel = [
    ".AAAA.AAAA.AAAA.",
    ".AAAA.AAAA.AAAA.",
    "SSSSSSSSSSSSSSSS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    "SWWWWWWWWWWWWWWS",
    ".SSSSSSSSSSSSSS."
  ];
  const tab = [
    ".dd.",
    "cccc",
    "cccc",
    "cccc"
  ];
  const sun = [
    "...G...",
    ".G...G.",
    "..YYY..",
    "G.YYG.G",
    "..GGG..",
    ".G...G.",
    "...G..."
  ];
  const leaf = [
    ".....UU",
    "..UUUUU",
    ".UULUUU",
    "ULLUUV.",
    "UULUV..",
    "UVVV...",
    "V......"
  ];
  const moon = [
    "..Y....",
    ".YY....",
    "GYY....",
    "GYY....",
    "GYYY..Y",
    ".GYYYY.",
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
    const t = frame % 72, i = Math.floor(t / 24), k = t % 24;
    const dy = k < 3 ? 1 : 0;
    paint(panel, 0, 2);
    paint(tab, 1 + i * 5, 1 + dy);
    dot(1 + i * 5, 4, "c", 4);
    paint([sun, leaf, moon][i], 5, 6 + dy);
    if (i === 2 && k >= 6) {
      dot(9, 7, "O");
      if (k % 8 < 4) dot(10, 8, "O");
    }
    return canvas;
  };
})();
return browsertabs_8bit;
}
]);
