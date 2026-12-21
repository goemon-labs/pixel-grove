window.pixelBatch("491-8bit",[
function(){
const glassblower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff8980", Y: "#fff28a", o: "#ff6b22", d: "#64ceff",
    G: "#ffbf2f", n: "#bcf4ff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", t: "#ffdab3", D: "#453049",
    K: "#251728", s: "#f39964", A: "#acbfe0", C: "#daeaff",
    B: "#59587b"
  };
  const artisan = [
    "..HHHHH...",
    ".HJJOJJJJ.",
    "HHJJJJJJJJ",
    "HHHtttttt.",
    "HHDDKKKDKK",
    "HtstKAKtKA",
    ".sstttttt.",
    "..tttttH..",
    ".WWCCtWJJ.",
    "WCCCAJJJJ.",
    "ACCCWJJJJ.",
    ".AAAJHHHJ.",
    "..BJJOOHH.",
    "..HHHHHHH.",
    ".HJJH.HJJH",
    ".HHHH.HHHH"
  ];
  const tube = [
    ".......O",
    "...CCCCC",
    "...ttBB.",
    "tttt....",
    "tt......"
  ];
  const ball = [
    ".ooo.",
    "oGGoO",
    "oGGoo",
    "ooooo",
    ".ooo."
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
    const k = (frame + 29) % 72;
    const breath = Math.max(0, Math.min(1, k / 18, (39 - k) / 8));
    paint(artisan, 0, 1);
    if (breath > .4) {
      const x = 4 + Math.round(2 * breath);
      dot(x, 7, "t", 2, 2);
      dot(x - 2, 7, "P", 2);
      dot(x - 2, 8, "t", 2);
    }
    paint(tube, 4, 6);
    const grow = Math.min(1, k / 25, (72 - k) / 13);
    const size = Math.round(2 * grow);
    const cool = Math.round(6 * Math.max(0, Math.min(1, (k - 32) / 16)));
    for (let j = 2 - size; j <= 2 + size; j++) {
      for (let i = 0; i <= 2 * size; i++) {
        const key = ball[j][i + 2 - size];
        if (key === ".") continue;
        const cold = cool > 2 * size - i;
        dot(12 + i, 5 + j, cold ? (key === "G" ? "n" : "d") : (size ? key : "o"));
      }
    }
    if (size) dot(13, 6, cool < 3 ? "Y" : "W");
    if (k > 47 && k < 56) {
      dot(14, 9, "W", 3);
      dot(15, 8, "W", 1, 3);
    }
    return canvas;
  };
})();
return glassblower_8bit;
},
function(){
const teapotspirit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", X: "#3bd7bf", G: "#ffbf2f", Q: "#0b5263",
    Z: "#10959a", K: "#251728", P: "#ff8980", Y: "#fff28a",
    z: "#9cffe7", O: "#ca7026"
  };
  const kettle = [
    "..XXXGGQQGGZ..GG",
    ".ZZ.ZZZZZZZZ.XXZ",
    "Z..XXXXXZZZZZXZ.",
    "Z..XXWWXXXWWXZ..",
    "ZZ.XXWKXXXWKZ...",
    ".ZZXXPPXQXPPZ...",
    "...ZZXXZZZZZ....",
    "....QGGYYGZ.....",
    ".....QQQQQ......"
  ];
  const feet = [
    "..X...X..",
    ".XX...XX.",
    "QZZZ.QZZZ"
  ];
  const cap = [
    "...YG...",
    "..XXXX..",
    ".XzzzXZ.",
    "OGGGGGGO"
  ];
  const leftCap = [
    "..YG....",
    ".XXX....",
    "OzXXXXZ.",
    ".GGGzzzZ",
    ".....GOO"
  ];
  const rightCap = [
    "....GY..",
    "...XXX..",
    ".XXXXzzO",
    "XXzzGGG.",
    "OGG....."
  ];
  const steam = [
    ".WWW.",
    "W...W",
    ".WWW."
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
    const k = (frame + 12) % 60;
    const hop = n => n < 0 || n > 12 ? 0 : 1 - ((n - 6) / 6) ** 2;
    const lift = hop(k - 4) + .67 * hop(k - 16) + .4 * hop(k - 28);
    const y = Math.round(Math.sin(k * Math.PI / 15));
    paint(feet, 3, 13);
    paint(kettle, 0, 6 + y);
    const slope = lift * Math.cos(k * Math.PI / 9);
    const lid = Math.abs(slope) < .3 ? cap : slope > 0 ? leftCap : rightCap;
    paint(lid, 3, 3 + y - Math.round(2 * lift));
    if (k >= 9 && k < 34) {
      const u = (k - 9) / 25;
      const x = 8 + Math.round(2 * Math.sin(u * Math.PI));
      paint(steam, x, 5 - Math.round(5 * u));
      if (k < 20) dot(10, 6 - Math.round(3 * u), "W");
    }
    return canvas;
  };
})();
return teapotspirit_8bit;
},
function(){
const flyingfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", c: "#258ee8", W: "#fffefd", d: "#64ceff",
    b: "#2a56ae", C: "#daeaff", K: "#251728", A: "#acbfe0",
    P: "#ff8980"
  };
  const swell = [
    ".............WW.",
    "..WW......WW.ndn",
    ".nnnn....nddnbb.",
    ".bcccccCCcbbb...",
    "...bb..........."
  ];
  const farFin = [
    "cc.......",
    ".cdddc...",
    "..cndndc.",
    "...cndndc",
    "....ccndc",
    "......bcc"
  ];
  const fish = [
    "c........bbbb...",
    "bc.....ccnddcc..",
    ".bcc..cccccWKcb.",
    "..bcccccCCCWKCCb",
    "..AAACCCCWWWPPW.",
    "bcc..bAAAACCCA..",
    "b....b..bbb....."
  ];
  const nearFin = [
    ".......dcc",
    ".....dndcc",
    "...dnddcc.",
    ".dnndccb..",
    "cddbbb....",
    "bb........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 27) % 60;
    const progress = Math.max(0, Math.min(1, (k - 5) / 46));
    const air = Math.sin(progress * Math.PI);
    const fold = (1 - Math.min(1, air * 1.8)) ** 2;
    const dy = Math.round(6 * (1 - air));
    const pitch = -.23 * Math.sin(2 * Math.PI * progress);
    function fin(rows, x, y, angle) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const v = y + j + dy + Math.round((x + i - 9) * angle);
          if (v < 15) dot(x + i, v, row[i]);
        }
      });
    }
    fin(farFin, 1, Math.max(0, Math.round(8 * pitch) - dy), pitch - .44 * fold);
    fin(fish, 0, 4, pitch);
    fin(nearFin, 0, 7, pitch + .36 * fold);
    swell.forEach((row, j) => {
      const wave = Math.round(.7 * Math.sin(k * Math.PI / 15 + j));
      const y = 11 + j + Math.round(.7 * Math.cos(k * Math.PI / 10));
      for (let i = 0; i < row.length; i++) {
        const x = i + wave;
        if (x >= 0 && x < 16 && y < 16) dot(x, y, row[i]);
      }
    });
    for (let i = 0; i < 5; i++) {
      const age = k - (i < 3 ? 4 : 44) - 2 * (i % 3);
      if (age < 0 || age > 12) continue;
      const x = (i < 3 ? 3 : 10) + i + Math.round((i % 2 ? 1 : -1) * age * .16);
      const y = 12 - Math.round((3 + i % 2) * age * (1 - age / 12) / 3);
      dot(x, y, "c");
      dot(x, y - 1, "n");
    }
    return canvas;
  };
})();
return flyingfish_8bit;
},
function(){
const kaleidoscope_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", p: "#ff90b5", n: "#bcf4ff", u: "#ffcedc",
    W: "#fffefd", M: "#7e1933", G: "#ffbf2f", E: "#bf1c39",
    P: "#ff8980", Y: "#fff28a", R: "#f43c49", O: "#ca7026",
    a: "#202e63"
  };
  const barrel = [
    ".........MGGGG.",
    ".......MEPYYYGG",
    ".....MEPRRRRRYG",
    "...MPPYYRRRRREO",
    "..MPPRRRYRRREEO",
    ".EREERRRRYEEEM.",
    ".ERRRERRRYEMM..",
    "...MRRRREEOM...",
    ".....MEEEM.....",
    "......MMM......"
  ];
  const rim = [
    "...YYGGG...",
    ".YYaaaaaGG.",
    ".YaaaaaaaG.",
    "YaaaaaaaaaG",
    "YaaaaaaaaaG",
    "GaaaaaaaaaO",
    "GaaaaaaaaaO",
    "GaaaaaaaaaO",
    ".GaaaaaaaO.",
    ".GGaaaaaOO.",
    "...OOOOO..."
  ];
  const hub = [
    ".Y.",
    "YGG",
    ".G."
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
    const spread = .5 - .5 * Math.cos(2 * a);
    paint(barrel, 1, 0);
    paint(rim, 0, 5);
    for (let j = 0; j < 6; j++) {
      const angle = a + j * Math.PI / 3;
      const distance = 3.1 + .7 * Math.sin(spread * Math.PI);
      const turn = angle + Math.PI * spread;
      const x = Math.round(distance * Math.sin(angle));
      const y = -Math.round(distance * Math.cos(angle));
      dot(5 + x, 10 + y, "W");
      for (const side of [-1, 1]) {
        const dx = Math.round(.9 * Math.cos(turn) * side - .45 * Math.sin(angle));
        const dy = Math.round(.9 * Math.sin(turn) * side + .45 * Math.cos(angle));
        if ((x + dx) ** 2 + (y + dy) ** 2 < 21) {
          dot(5 + x + dx, 10 + y + dy, side < 0 ? "c" : "p");
        }
      }
      const dx = Math.round(2 * Math.sin(angle));
      const dy = -Math.round(2 * Math.cos(angle));
      dot(5 + dx, 10 + dy, spread < .5 ? "n" : "u");
    }
    paint(hub, 4, 9);
    if (t < 8 || t > 65 || (t > 28 && t < 40)) {
      const [x, y] = t > 28 && t < 40 ? [9, 13] : [2, 6];
      dot(x - 1, y, "W", 3);
      dot(x, y - 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return kaleidoscope_8bit;
},
function(){
const stewpot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", F: "#fff2ce", I: "#ffdf9e",
    T: "#ea9647", O: "#ca7026", H: "#733828", A: "#acbfe0",
    N: "#237942", L: "#adec55", U: "#4db349", B: "#59587b",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", M: "#7e1933"
  };
  const pot = [
    "......AAAAA......",
    "....ANLUFFFAA....",
    "...ALNUUFFLNUA...",
    "..AFTTFFFFUNUFA..",
    "BBWFOTFFFOTTFIWBB",
    "B.AWWFFFIFFWWWA.B",
    "BBERAAWWWWWAAEEBB",
    "..ERPPPRRRRRREE..",
    "..ERFPRRRRRRREE..",
    "...RRRRRRRRREE...",
    "....EEEEEEEEE....",
    "......MMMMM......"
  ];
  const foam = [
    ".II.",
    "IWWF",
    ".IF."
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
    paint(pot, 0, 5);
    const x = 8 + Math.round(3 * Math.cos(a));
    const y = 7 + Math.round(Math.sin(a));
    for (let j = 0; j < 6; j++) {
      const u = x + Math.round(j * (.66 + .17 * Math.cos(a)));
      dot(u, y - j, "T");
      dot(u + 1, y - j, "H");
    }
    dot(x - 2, y - 1, "O", 4);
    dot(x - 2, y - 1, "T", 2);
    dot(x - 2, y, "F", 4);
    dot(x - 1, y + 1, "W", 2);
    const age = t % 24;
    if (age < 6) dot(7, 8, "Y", 1 + Math.floor(age / 3));
    else if (age <= 15) paint(foam, 5, 6 - Math.floor((age - 6) / 3));
    else if (age < 22) {
      const v = age - 15;
      dot(7 - Math.round(v / 3), 7 - Math.round(v * (6 - v) / 6), "W");
      dot(8 + Math.round(v / 3), 6 - Math.round(v * (6 - v) / 8), "Y");
    }
    return canvas;
  };
})();
return stewpot_8bit;
},
function(){
const crossing_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", D: "#453049", E: "#bf1c39", S: "#8893b6",
    R: "#f43c49", Y: "#fff28a", B: "#59587b", M: "#7e1933",
    P: "#ff8980"
  };
  const post = [
    ".DD.....DD.",
    "..GG...GG..",
    "...GG.GG...",
    "....DGD....",
    "...GG.GG...",
    "..GG.D.GG..",
    ".BBBGGGBBB.",
    "BMEMBDDMEMB",
    "BEMEBDDEEMB",
    ".BBBGGGBBB.",
    "....GGG....",
    "....DDD....",
    "...BBBBB...",
    "...BBBBB...",
    "...BBBBB...",
    "...DDDDD...",
    "....DDD...."
  ];
  const hinge = [
    ".BSSB.",
    "BSGGBB",
    "BDGGBB",
    ".DDD.."
  ];
  const lamp = [
    ".RR.",
    "RYPR",
    "RPRR",
    ".RR."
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
    const k = (frame + 33) % 72;
    const drop = Math.max(0, Math.min(1, (k - 8) / 20, (66 - k) / 14));
    const angle = -.55 * (1 + Math.cos(drop * Math.PI));
    paint(post, 0, 0);
    const x = Math.floor(k / 6) % 2 * 6;
    paint(lamp, x, 6);
    if (k % 6 < 3) {
      dot(x, 7, "Y", 3);
      dot(x + 1, 6, "Y", 1, 3);
    }
    dot(6, 12, "B", 3);
    for (let i = 1; i <= 11; i++) {
      const ax = 5 + Math.round(i * Math.cos(angle) - 2 * Math.sin(angle));
      const ay = 12 + Math.round(i * Math.sin(angle));
      const ink = i === 11 ? "E" : Math.floor(i / 2) % 2 ? "G" : "D";
      dot(ax, ay, ink);
      if (angle < -Math.PI / 4) dot(ax + 1, ay, ink);
      else dot(ax, ay + 1, ink);
    }
    paint(hinge, 3, 11);
    return canvas;
  };
})();
return crossing_8bit;
},
function(){
const marigold_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", V: "#154336", I: "#ffdf9e",
    T: "#ea9647", J: "#aa5128", O: "#ca7026", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };
  const leaves = [
    ".......U.......",
    "......NU.NN....",
    "....N..N.UN....",
    ".....N.N.N.NN..",
    "..V..NUNNN.NN..",
    "U.NN..NN..UN...",
    "NNUUN.NN.NN.UUN",
    "..NNVUNVNNNUNN.",
    ".VVVVUNVUNV....",
    "....VNVNV......"
  ];
  const pot = [
    "ITTTTTTTTTT",
    "JOOOOOOOOOJ",
    ".HHHHHHHHH.",
    ".JTTOOOOJJ.",
    "..JOOOOJJ..",
    "..HJJJJJH.."
  ];
  const sun = [
    "..TO.T.",
    ".OGGGGO",
    "TGGYYGO",
    "OGYJGYT",
    ".JGYYGJ",
    ".OJGJO.",
    "..OO.O."
  ];
  const gold = [
    "..GGo.",
    "oGGYGo",
    "GYYJGo",
    "oGGGoJ",
    ".JooJ."
  ];
  const bud = [
    ".T.",
    "GTG",
    "NUN",
    ".N."
  ];
  const bloom = [
    ".TGT.",
    "TGYYO",
    "GGJGT",
    ".JOJ."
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
    const a = Math.sin(t * Math.PI / 36);
    const b = Math.sin((t - 5) * Math.PI / 36);
    const sway = y => (11 - y) * a * .1;
    leaves.forEach((row, j) => paint([row], 1 + Math.round(sway(3 + j)), 3 + j));
    paint(pot, 3, 11);
    paint(sun, 1 + Math.round(sway(3)), 1 + Math.round(b));
    paint(gold, 9 + Math.round(sway(4) + .65 * b), 1 - Math.round(b));
    const x = 12 + Math.round(sway(7));
    paint(bud, x, 7);
    const open = Math.max(0, Math.min(1, (t - 14) / 13, (64 - t) / 11));
    if (open > 0) {
      bloom.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (Math.abs(i - 2) <= 1 + Math.round(open) && Math.abs(j - 1) <= 1 + Math.round(open)) {
            dot(x + i - 1, 6 + j, row[i]);
          }
        }
      });
    }
    return canvas;
  };
})();
return marigold_8bit;
},
function(){
const waterlevel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", S: "#8893b6", B: "#59587b",
    A: "#acbfe0", Y: "#fff28a", G: "#ffbf2f", N: "#237942",
    U: "#4db349", L: "#adec55", D: "#453049", T: "#ea9647",
    F: "#fff2ce", V: "#154336"
  };
  const level = [
    ".S.............S.",
    "BAYYYYYYYYYYYYYAB",
    "BAGGNNNNNNNNNGGAB",
    "BBGULLLLLLLLLUGBB",
    "BBGULLLLLLLLLUGBB",
    "BBGULLLLLLLLLUGBB",
    "BBGGNNNNNNNNNGGBB",
    "BDTTTTTTTTTTTTTDB",
    ".D.............D."
  ];
  const bubble = [
    ".W.",
    "YFY",
    "VYV"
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
    const k = (frame + 30) % 60;
    const rise = Math.max(0, Math.min(1, (k - 35) / 15));
    const fall = Math.max(0, Math.min(1, (22 - k) / 15));
    const angle = -.25 * (k < 33 ? fall : rise);
    const amount = k < 7 ? 9 : k < 24 ? 9 * (24 - k) / 17 :
      k < 35 ? -2 * Math.sin((k - 24) * Math.PI / 11) : 9 * rise;
    const shift = x => Math.round((x - 8) * Math.sin(angle));
    level.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) dot(x, 4 + j + shift(x), row[x]);
    });
    const x = 8 + Math.round(amount * Math.cos(angle) / 3);
    paint(bubble, x - 1, 7 + shift(x));
    for (const mark of [6, 10]) dot(mark, 6 + shift(mark), "K", 1, 5);
    if (k >= 29 && k < 34) {
      dot(7, 7, "W", 3);
      dot(8, 6, "W", 1, 3);
    }
    return canvas;
  };
})();
return waterlevel_8bit;
},
function(){
const routeplan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", c: "#258ee8", W: "#fffefd",
    L: "#adec55", I: "#ffdf9e", U: "#4db349", N: "#237942",
    n: "#bcf4ff", d: "#64ceff", F: "#fff2ce", R: "#f43c49",
    M: "#7e1933", E: "#bf1c39", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828"
  };
  const map = [
    "....WW........WW",
    "..WWLLWW....WWLW",
    "WWIILWUIWWWWLLLW",
    "WLLILWUIIUNLLWLW",
    "WnLIIWUIIUNLWWLW",
    "WdddnWIIIUNLLWLW",
    "WLnddWnInnnnnndW",
    "WLLLFWUddcnddLLW",
    "WLLLLWUIUUNLUUWW",
    "WUUUWWUUUUNLWW..",
    "WLWW..WWUUWW....",
    "WW......WW......"
  ];
  const start = [
    ".cc.",
    "cWWb",
    "cWdb",
    ".bb."
  ];
  const goal = [
    ".RRR.",
    "RFFFR",
    "RFMFR",
    ".REE."
  ];
  const flag = [
    "GGYYG",
    "GYGGG",
    "GGOOG",
    "O....",
    "O....",
    "O....",
    "H...."
  ];
  const angled = [
    "....G.",
    "...GGG",
    "..YGGO",
    "..GGO.",
    "..G...",
    "...O..",
    "....H."
  ];
  const low = [
    "..G...",
    ".GGG..",
    "YGGGG.",
    ".GGG..",
    "..OO..",
    "....OH"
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
    const k = (frame + 45) % 72;
    paint(map, 0, 4);
    const trail = [[5,11],[6,11],[7,11],[7,10],[7,9],[7,8],
      [7,7],[8,7],[9,7],[10,7],[10,8],[11,8]];
    const count = Math.min(12, Math.floor(k / 3), (72 - k) * 2);
    for (let i = 0; i < count; i += 2) {
      const [x, y] = trail[i];
      dot(x, y, i === count - 1 ? "b" : "a");
    }
    paint(start, 1, 10);
    paint(goal, 10, 6);
    if (k >= 36 && k < 65) {
      const lift = Math.min(1, (k - 36) / 7, (65 - k) / 4);
      if (lift < .3) paint(low, 6, 2);
      else if (lift < .8) paint(angled, 7, 1);
      else paint(flag, 11, 0);
      if (k > 43 && k < 52) {
        dot(11, 1, "W", 3);
        dot(12, 0, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return routeplan_8bit;
},
function(){
const musicbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", B: "#59587b", W: "#fffefd", Y: "#fff28a",
    D: "#453049", r: "#de4180", m: "#981859", H: "#733828",
    T: "#ea9647", O: "#ca7026", C: "#daeaff", A: "#acbfe0",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };
  const caseBody = [
    "..GGDDDDDDG..",
    ".GDDDDDDDDDG.",
    ".GDDDDDDDDDG.",
    "GDDDDDDDDDDDG",
    "GGGGGGGGGGGGG",
    "rrmmmGGGmmmmr",
    "mGmmmGHGmmmGm",
    "mGTTmmGmmTTGm",
    ".HOOOOOOOOOH.",
    ".YY.......YY."
  ];
  const barrel = [
    ".GCCCCCCCG.",
    "OGWWWWWWWGO",
    "OGAAAAAAAGO",
    ".OBBBBBBBO."
  ];
  const cover = [
    "..rrrrrrrrr..",
    ".mGGGGGGGGGm.",
    "mGrrrGYGrrrGm",
    "mGmmmGYGmmmGm",
    "YYYYYYYYYYYYY"
  ];
  const lid = [
    ".rrrrrrrrr.",
    "rGGGGGGGGGm",
    "rGmmrGrmmGm",
    "rGrGGYGGmGm",
    "rGmrrGrrmGm",
    ".HHDDDDDHH."
  ];
  const key = [
    ".G.",
    "G.G",
    "GGG",
    ".G.",
    "GGG",
    "G.G",
    ".G."
  ];
  const note = [
    "..cc",
    "..bc",
    "..b.",
    ".dc.",
    "bb.."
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
    const k = (frame + 34) % 72;
    const open = Math.max(0, Math.min(1, (k - 10) / 12, (67 - k) / 10));
    paint(caseBody, 0, 6);
    const winding = k < 17 ? Math.PI * k / 8 : 0;
    const height = .23 + .77 * Math.abs(Math.cos(winding));
    dot(13, 11, "G", 2);
    key.forEach((row, j) => paint([row], 14, 11 + Math.round((j - 3) * height)));
    if (open > 0) {
      paint(barrel, 1, 6);
      const speed = k - 10;
      for (let i = 0; i < 7; i++) {
        const x = 3 + i;
        const y = 6 + Math.floor(((Math.floor(speed / 2) + i * 5) % 8) / 3);
        dot(x, y, "B");
        const pluck = (speed + 5 * i) % 8 < 2;
        dot(x, pluck ? 8 : 9, pluck ? "W" : i % 2 ? "G" : "Y");
        if (pluck) dot(x, 9, "G");
      }
      dot(2, 10, "Y", 9);
    }
    const closed = open < .42;
    const panel = closed ? cover : lid;
    const scale = closed ? 1 - open * 2 : (open - .42) / .58;
    panel.forEach((row, j) => {
      const y = closed ? 6 + Math.round(j * scale) : 6 - Math.round((5 - j) * scale);
      paint([row], closed ? 0 : 1, y);
    });
    for (let i = 0; i < 2; i++) {
      const age = k - 23 - 14 * i;
      if (age < 0 || age > 19) continue;
      const x = 10 + i * 2 + Math.round(Math.sin(age * .36));
      paint(note, x, 5 - Math.round(age * .26));
    }
    return canvas;
  };
})();
return musicbox_8bit;
}
]);
