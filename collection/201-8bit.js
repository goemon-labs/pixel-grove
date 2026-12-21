window.pixelBatch("201-8bit",[
function(){
const samurai_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", S: "#8893b6", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", t: "#ffdab3", R: "#f43c49",
    W: "#fffefd", C: "#daeaff", B: "#59587b"
  };
  const legs = [
    ".aaKKKKaa..",
    ".aaKKKKaa..",
    "bbba..abbb.",
    "KSSK..KSSK.",
    "KKKK..KKKKK"
  ];
  const armor = [
    "..G.......G.",
    "..GGKKKK.GG.",
    ".KKGGGGGGGK.",
    ".KKKKKGGKKK.",
    "bSRKKKKKKKKK",
    "abRKKtttttK.",
    "abRKttKttKt.",
    "aaRKttttttK.",
    "..RRRKKKRR..",
    ".abbaSSaab..",
    ".aaaGGGGaa..",
    ".acbaaaabc..",
    "aaabbbbbaaa."
  ];
  const blade = [
    "..........C",
    ".........WC",
    ".......WWB.",
    "...G.WWBB..",
    ".RRGWBB....",
    "R..G......."
  ];
  const arm = [
    "cccaBB",
    "abaaSS",
    "..aa.."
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
    const stage = (frame % 48 + 16) % 48;
    const slash = Math.min(1, Math.max(0, Math.min((stage - 6) / 4, (34 - stage) / 10)));
    const y = Math.round(Math.min(1, Math.max(0, Math.min(stage - 1, 36 - stage) / 5)));
    paint(legs, 0, 12);
    paint(armor, 0, y);
    const slide = Math.round(5 * (1 - slash));
    blade.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 6 + i - slide;
        if (x > 4) dot(x, 6 + j + y + Math.round(slide / 2), row[i]);
      }
    });
    paint(arm, 1 + Math.round(slash), 10 + y);
    if (stage >= 11 && stage <= 17) {
      const x = 9 + stage - 11, y = 12 - Math.round((stage - 11) * 0.6);
      dot(x - 1, y, "W", 3);
      dot(x, y - 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return samurai_8bit;
},
function(){
const jellymage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    f: "#49266a", h: "#9c6cfa", i: "#cbb7ff", g: "#7241b1",
    a: "#202e63", n: "#bcf4ff", z: "#9cffe7", G: "#ffbf2f",
    W: "#fffefd"
  };
  const hood = [
    ".....hhhhhh.....",
    "...hiiihhhhhh...",
    "..hiihhhnhhnzh..",
    ".hhhzhhhnnhhnhh.",
    ".hhzzzhfffffffh.",
    "hhhhnffGGffGGffh",
    "hiihhfaaaaaaaahi",
    ".ghighhhggghhig.",
    "..gggggaaaaggg..",
    "....fggggggf...."
  ];
  const tendrils = [
    "h..h...g..g",
    "h..i...h..h",
    ".g..h.h...h",
    ".h..g.i..g.",
    "h..g...h.h.",
    "i......i..h"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const wave = t * Math.PI / 9;
    const squeeze = Math.round((1 - Math.cos(wave)) / 2);
    const y = 1 + Math.round(0.75 * Math.sin(wave + 0.6));
    tendrils.forEach((row, j) => {
      const sway = Math.round(Math.sin(wave - j * 0.65) * j / 4);
      for (let i = 0; i < row.length; i++) dot(2 + i + sway, 8 + j + y, row[i]);
    });
    hood.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dx = i < 5 ? squeeze : i > 10 ? -squeeze : 0;
        dot(i + dx, y + j, row[i]);
      }
    });
    if (t % 18 < 5) {
      const size = Math.abs(2 - t % 18) < 2 ? 1 : 0;
      dot(8 - size, y + 2, "W", 1 + size * 2);
      dot(8, y + 2 - size, "W", 1, 1 + size * 2);
    }
    return canvas;
  };
})();
return jellymage_8bit;
},
function(){
const beaver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    T: "#ea9647", G: "#ffbf2f", P: "#ff8980", K: "#251728",
    W: "#fffefd"
  };
  const beaver = [
    ".....OO..OO.OO.",
    "....OPOOOOOOPOO",
    "....OOOTTTOOOOO",
    ".....OTTKTTOOKO",
    ".....OTTKTIIIKI",
    "....JOOTTIIKKKI",
    ".HHHHOOOJJIIII.",
    "HJHJHJOOOIIII..",
    "JHJHJJOOOIIII..",
    "HJHJHJOOTIIII..",
    ".HHHHJOOOTTTT..",
    ".....JJTTJJTTT.",
    "....JJJJ..JJJJ."
  ];
  const log = [
    ".........OO",
    "....OOOOOOJ",
    ".JOGGOOOOJH",
    "OOOGTTOHHH.",
    "JJGTTGJ....",
    ".HHJJJ....."
  ];
  const teeth = [
    "WHW",
    "WHW"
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
    const bite = t < 24 ? Math.round(2 - 2 * Math.cos(t * Math.PI / 4)) : 0;
    paint(beaver, 0, 1);
    paint(log, 5, 7 - Math.round(bite / 3));
    paint(teeth, 10, bite > 2 ? 8 : 7);
    dot(6, 9, "J", 2, 2);
    dot(14, 8, "J", 2, 2);
    if (t >= 4 && t < 28) {
      const k = (t - 4) % 8;
      if (k < 6) {
        dot(13 + Math.round(k / 3), 7 + Math.round((k * k / 3 - k) / 2), "I");
        dot(12 + Math.round(k / 2), 8 + Math.floor(k / 2), "T");
      }
    }
    return canvas;
  };
})();
return beaver_8bit;
},
function(){
const crossbow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", S: "#8893b6", H: "#733828", J: "#aa5128",
    T: "#ea9647", W: "#fffefd", G: "#ffbf2f", R: "#f43c49",
    I: "#ffdf9e", B: "#59587b"
  };
  const bow = [
    "....GG........",
    ".....GSS......",
    ".......SWS....",
    ".........SW...",
    "..........SW..",
    "...........S..",
    "...........SG.",
    ".....JJJJJJGG.",
    ".TTTTTTTJJJGGJ",
    "JJJHHHHHHHHS..",
    "HH..HHH....S..",
    ".....H....SW..",
    ".........SW...",
    ".......SWS....",
    ".....GSS......",
    "....GG........"
  ];
  const bolt = [
    "RRR......B.",
    "RRIIIIIIIBW",
    "RR.......B."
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
    const age = (frame % 40 + 12) % 40;
    const fired = age >= 20 && age < 29;
    const tension = fired ? 0 : Math.max(0, Math.min(12, age - 4));
    const pull = Math.round(tension / 3);
    for (let y = 1; y <= 14; y++) {
      const x = 5 - pull + Math.round(Math.abs(y - 7) * pull / 7);
      dot(x, y, "D");
    }
    paint(bow, 0, 0);
    if (age < 23 || age >= 29) {
      const x = fired ? 1 + Math.round((age - 19) * 4 / 3) : 5 - pull;
      paint(bolt, x, 5);
    }
    return canvas;
  };
})();
return crossbow_8bit;
},
function(){
const donut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", u: "#ffcedc", r: "#de4180", J: "#aa5128",
    T: "#ea9647", W: "#fffefd", H: "#733828", Y: "#fff28a",
    X: "#3bd7bf", d: "#64ceff"
  };
  const ring = [
    ".....ppuppp.....",
    "...puuddupppp...",
    "..puppppppXppp..",
    ".pWppprrrrppYYp.",
    ".ppprJJJJJJrppp.",
    "pppprJ....Jppddp",
    "pXppp......ppppr",
    "rppYYp....ppWWpr",
    "TprppppXpppprprT",
    "JTrprpppppprrrTJ",
    ".JTrrrprrrrTTTJ.",
    "..JTTTTTTTTTTJ..",
    "....JJJJJJJJ...."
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
    const t = frame % 44;
    paint(ring, 0, 3);
    for (const [x, y, delay] of [[12,7,0],[8,5,5],[7,12,10]]) {
      const age = (t + 24 - delay) % 44;
      const lift = age < 8 ? y - Math.round(y * age * age / 64) : [0,1,1,1,0][age - 8] || 0;
      dot(x + Math.round(lift / 3), y - lift, "H");
    }
    if (t >= 9 && t < 16) {
      const r = Math.abs(t - 12) <= 1 ? 1 : 0;
      const x = 3 + Math.floor((t - 9) / 3);
      dot(x - r, 9 - x, "W", 1 + 2 * r);
      dot(x, 9 - x - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return donut_8bit;
},
function(){
const well_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", E: "#bf1c39", J: "#aa5128", H: "#733828",
    T: "#ea9647", G: "#ffbf2f", O: "#ca7026", d: "#64ceff",
    W: "#fffefd", a: "#202e63", A: "#acbfe0", S: "#8893b6",
    B: "#59587b", C: "#daeaff"
  };
  const shelter = [
    "......RRRR......",
    "....RRRRRRRE....",
    "..RRRRRRRREEEE..",
    ".RRRRREEEEJJJJJ.",
    "HHHHHHHHHHHHHHHH",
    "..TH........JH..",
    "..THHHHHHHHHJH..",
    "..TH........JH..",
    "..TH........JH..",
    "..TH........JH..",
    "..TaaaaaaaaaaH..",
    ".AAaaaaaaaaaaAA."
  ];
  const pail = [
    ".HHH.",
    "HdddH",
    "HTTTJ",
    "HOOOJ",
    ".HHH."
  ];
  const well = [
    "AACCAAAAASSSSAA",
    "ASSSAASSSAAASSA",
    ".BAASSAAASSSAB.",
    "..SBBBBBBBBBS.."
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
    const t = frame % 56;
    const depth = Math.round(8 - 8 * Math.cos(t * Math.PI / 28));
    const drop = Math.round(depth / 3.2);
    paint(shelter, 0, 0);
    dot(7, 6, "H", 1, drop + 2);
    dot(6, 5, "G", 3, 3);
    dot(7, 6, "H");
    dot(7 + Math.round(Math.cos(depth * 0.23)), 6 + Math.round(Math.sin(depth * 0.23)), "W");
    pail.forEach((row, j) => {
      if (7 + j + drop >= 12) return;
      for (let i = 0; i < row.length; i++) dot(5 + i, 7 + j + drop, row[i]);
    });
    if (t < 7) dot(10 + Math.floor(t / 5), 8 + Math.round(t / 2), t < 2 ? "W" : "d");
    paint(well, 0, 12);
    return canvas;
  };
})();
return well_8bit;
},
function(){
const dandelion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", C: "#daeaff", L: "#adec55",
    W: "#fffefd", T: "#ea9647", H: "#733828"
  };
  const leaves = [
    ".L...........",
    ".UU..L.....LU",
    "..UULU....UUL",
    ".NUUUN..LUUN.",
    "....UUN.UNUN.",
    "...NNUUNNN...",
    ".....NNN....."
  ];
  const puff = [
    "...W.W...",
    "..WWCWW..",
    ".WCWCCWW.",
    "WWCWWWCWW",
    ".CWCTCWC.",
    "WWCCTCCWW",
    ".WCWCCWW.",
    "..WWCWW..",
    "...W.W..."
  ];
  const seed = [
    "WWW",
    ".H."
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
    const gust = Math.sin(t * Math.PI / 30);
    const dx = Math.round(1.3 * gust);
    paint(leaves, 0, 9);
    for (let j = 0; j < 11; j++) {
      const x = 6 + Math.round(dx * (10 - j) / 9);
      dot(x, 5 + j, "N");
    }
    paint(puff, 2 + dx, 1);
    for (let i = 0; i < 3; i++) {
      const k = t - 8 - i * 6;
      if (k < 0 || k > 25) continue;
      const x = 8 + Math.round(k / 5);
      const y = 2 + i * 2 - Math.round(Math.sin(k / 6) + k / 18);
      paint(seed, x, y);
    }
    return canvas;
  };
})();
return dandelion_8bit;
},
function(){
const slotmachine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", G: "#ffbf2f", E: "#bf1c39", D: "#453049",
    A: "#acbfe0", P: "#ff8980", W: "#fffefd", N: "#237942",
    U: "#4db349", h: "#9c6cfa", Y: "#fff28a"
  };
  const cabinet = [
    "...GGGGGGG.....",
    "..GRRRRRRRG....",
    ".GGGGGGGGGGG...",
    "RRRRRRRRRRRRR..",
    "GDDDDDDDDDDDG..",
    "GWWWDWWWDWWWG..",
    "GWWWDWWWDWWWG..",
    "GWWWDWWWDWWWG..",
    "GWWWDWWWDWWWG..",
    "GDDDDDDDDDDDG..",
    "RRRRRRRRRRRRRDD",
    "RGGGRGGGRDDDRDD",
    "RRRRRRRRRRRRR..",
    ".EEEEEEEEEEE..."
  ];
  const cherry = [
    "..U",
    ".NN",
    "RRR",
    "R.R"
  ];
  const lemon = [
    "..U",
    ".GG",
    "GYG",
    "GG."
  ];
  const plum = [
    ".U.",
    "hh.",
    "hhh",
    ".hh"
  ];
  const knob = [
    ".R.",
    "RPR",
    ".R."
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
    const age = (frame % 64 + 43) % 64;
    const lever = Math.round(4 * Math.max(0, Math.sin(age * Math.PI / 14)));
    dot(15, 3 + lever, "A", 1, 9 - lever);
    paint(cabinet, 0, 1);
    paint(knob, 14, 1 + lever);
    const symbols = [cherry, lemon, plum];
    for (let i = 0; i < 3; i++) {
      const motion = Math.max(0, Math.min(age - 7, 18 + i * 6));
      const shift = Math.round(motion * [7, 5.25, 8.4][i]);
      for (let j = 0; j < 4; j++) {
        const index = (j * 3.5 + shift) % 42;
        const row = symbols[Math.floor(index / 14)][Math.floor(index % 14 / 3.5)];
        for (let k = 0; k < row.length; k++) dot(1 + i * 4 + k, 6 + j, row[k]);
      }
    }
    if (age >= 38 && age < 55 && age % 6 < 3) {
      for (const x of [4,6,8]) dot(x, 2, "W");
    }
    return canvas;
  };
})();
return slotmachine_8bit;
},
function(){
const clipboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", J: "#aa5128", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", U: "#4db349", L: "#adec55"
  };
  const board = [
    "....SSSS....",
    "...SAWWAS...",
    "OOOSSSSSSOOO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    "OWWWWWWWWWWO",
    ".JJJJJJJJJJ."
  ];
  const line = [
    "AAA.....",
    "AWA.SSSS",
    "AAA....."
  ];
  const check = [
    "...U",
    "U.U.",
    ".U.."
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
    const phase = (frame % 60 + 33) % 60;
    paint(board, 2, 0);
    for (let i = 0; i < 3; i++) {
      const y = 4 + i * 4;
      paint(line, 4, y);
      const amount = Math.min(4, Math.round(Math.max(0, phase - i * 11 - 3) * 2 / 3));
      check.forEach((row, j) => {
        for (let x = 0; x < Math.min(amount, row.length); x++) dot(4 + x, y + j, row[x]);
      });
    }
    if (phase >= 33 && phase <= 40) {
      const r = Math.abs(phase - 36) < 2 ? 1 : 0;
      dot(7 - r, 12, "L", 1 + 2 * r);
      dot(7, 12 - r, "L", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return clipboard_8bit;
},
function(){
const forecast_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", W: "#fffefd", C: "#daeaff"
  };
  const sun = [
    "..GGG..",
    ".GYYYG.",
    "GYYYYYG",
    "GYYYYYG",
    "GYYYYYG",
    ".GYYYG.",
    "..GGG.."
  ];
  const cloud = [
    "....WWWW.....",
    "...WWWWWW....",
    "..WWWWWWWW...",
    ".WWWWWWWWWWW.",
    "WWWWWWWWWWWWW",
    "WWWWWWWWWWWWW",
    ".CCCCCCCCCCC."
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
    const phase = frame % 60 * Math.PI / 30;
    for (let i = 0; i < 10; i++) {
      const angle = (2 * i + 1) * Math.PI / 10;
      const length = 5 + Math.round(Math.sin(phase * 2 - angle));
      for (let r = 5; r <= Math.max(5, length); r++) {
        dot(6 + Math.round(r * Math.cos(angle)), 6 + Math.round(r * Math.sin(angle)), "G");
      }
    }
    paint(sun, 3, 3);
    paint(cloud, 3 + Math.round(Math.sin(phase)), 7 + Math.round(Math.cos(phase)));
    return canvas;
  };
})();
return forecast_8bit;
}
]);
