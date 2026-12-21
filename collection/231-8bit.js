window.pixelBatch("231-8bit",[
function(){
const woodcutter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", M: "#7e1933", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", K: "#251728", I: "#ffdf9e",
    W: "#fffefd", t: "#ffdab3", a: "#202e63", B: "#59587b",
    S: "#8893b6"
  };
  const person = [
    "..RRRR....",
    ".RRRRRRR..",
    "RRRRRRRRR.",
    "MMMMMMMMM.",
    ".HHHttttt.",
    ".HHttKttK.",
    ".HHtttHHH.",
    "..HHHHttHH",
    ".RMMHHHHH.",
    ".RMMRRMRR.",
    ".MRRMMRMM.",
    ".RMMRRMRR.",
    ".RMMRRMRR.",
    ".HHHIIHHH.",
    ".aaa..aaa.",
    ".HHH..HHH.",
    "HHHH..HHHH"
  ];
  const stump = [
    ".IIIII.",
    "IITTTTI",
    "JOJJOJO",
    "JOJJOJO",
    "HHHHHHH"
  ];
  const left = [
    "IT",
    "HT",
    "HT",
    "HJ"
  ];
  const right = [
    "IT",
    "OJ",
    "OJ",
    "JH"
  ];
  const bit = [
    ".BBBB.",
    ".BBSSW",
    "..BSWW",
    "...SW."
  ];
  const cut = [
    ".BS.",
    ".BSS",
    ".BSS",
    ".SWW",
    ".W.."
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
    const swing = Math.min(1, Math.max(0, Math.min((t - 6) / 5, (33 - t) / 12)));
    const split = Math.min(1, Math.max(0, Math.min(t - 10, 42 - t) / 4));
    paint(person, 0, 0);
    paint(stump, 10, 12);
    for (const side of [-1,1]) {
      const log = side < 0 ? left : right;
      log.forEach((row, j) => {
        const shift = side * Math.round((3 - j) * 0.6 * split);
        const x = (side < 0 ? 11 : 13) + shift;
        dot(x, 9 + j, row[0], 1);
        dot(x + 1, 9 + j, row[1]);
      });
    }
    const angle = -1.1 + 1.14 * swing;
    const y = 9 + Math.round(swing);
    for (let i = -2; i <= 7; i++) {
      const x = 7 + Math.round(i * Math.cos(angle));
      const h = y + Math.round(i * Math.sin(angle));
      dot(x, h, i === -1 || i === 2 ? "t" : "T", 1, 2);
    }
    if (swing < 0.5) paint(bit, 9 + Math.round(4 * swing), 2 + Math.round(5 * swing));
    else paint(cut, 12, 5 + Math.round(3 * swing));
    if (t > 10 && t < 18) {
      const k = t - 10;
      dot(14 + Math.round(k / 4), 10 - Math.round(k * (8 - k) / 10), "I");
    }
    return canvas;
  };
})();
return woodcutter_8bit;
},
function(){
const bonefish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", F: "#fff2ce", H: "#733828", K: "#251728",
    n: "#bcf4ff", c: "#258ee8"
  };
  const skull = [
    "...FFFF..",
    "..FFFFFI.",
    ".FFKKKFFI",
    "FFIKKKKFI",
    "FIHKKKKII",
    ".IIHHHHFI",
    "..IIIFFH.",
    "...I.I.I."
  ];
  const tail = [
    "II..",
    ".II.",
    "..II",
    ".II.",
    "II.."
  ];
  const rib = [
    "I.",
    "F.",
    "I.",
    "I.",
    ".H"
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
    const t = frame % 32;
    const phase = t * Math.PI / 16;
    const wave = i => Math.round((0.55 + i * 0.15) * Math.sin(phase - i * 0.63));
    paint(tail, 0, 6 + wave(5));
    for (let i = 4; i >= 0; i--) {
      const x = 11 - 2 * i;
      const y = 8 + wave(i);
      dot(x, y, "F", 3);
      paint(rib, x, y - 2);
    }
    paint(skull, 8, 4 + wave(0));
    dot(12, 7 + wave(0), "c", 2, 2);
    dot(13, 7 + wave(0), "n", 1, t % 16 < 8 ? 2 : 1);
    return canvas;
  };
})();
return bonefish_8bit;
},
function(){
const hamster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", T: "#ea9647", F: "#fff2ce", P: "#ff8980",
    s: "#f39964", t: "#ffdab3", H: "#733828", K: "#251728",
    D: "#453049", C: "#daeaff"
  };
  const hamster = [
    "..TTT.....TTT",
    ".TPsTTTTTTPsT",
    ".TTOTTTTTTOOT",
    ".TTTTTTTTTTTT",
    ".OTTTKFFFFFTK",
    ".OOTTKTFFFFTK",
    ".OOPPFFFHHFFP",
    "..OTFFFFHFFF.",
    "..OTFFFFFFFF.",
    "..OTFFFFFFFF.",
    ".OTTFFFFFFFFF",
    ".OTTFFFFFFFFF",
    ".OTTFFFFFFFFF",
    "..OTTFFFFFFT.",
    "..OTTTFFFFTT.",
    "..ttt....ttt."
  ];
  const cheek = [
    ".TFFF",
    "FPPFF",
    "FFFFF",
    ".TFFF"
  ];
  const right = [
    "FFT",
    "FPP",
    "FFF",
    "FFT"
  ];
  const seed = [
    ".D.",
    "DCD",
    "DCD",
    "DCD",
    ".D."
  ];
  const paws = [
    "ttt...ttt",
    ".ss...ss."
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
    const feed = Math.min(1, Math.max(0, Math.min(t - 4, 34 - t) / 8));
    const y = -Math.round(feed * 2);
    paint(hamster, 1, 0);
    const puff = Math.min(1, Math.max(0, Math.min(t - 12, 46 - t) / 5));
    if (puff) {
      const dx = Math.round(puff);
      paint(cheek, 1 - dx, 6);
      paint(right, 12 + dx, 6);
    }
    if (t < 16 || t > 46) paint(seed, 8, 9 + y);
    paint(paws, 5, 10 + y + (feed === 1 ? t % 2 : 0));
    return canvas;
  };
})();
return hamster_8bit;
},
function(){
const clawguard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", R: "#f43c49", O: "#ca7026", E: "#bf1c39",
    Y: "#fff28a", D: "#453049", S: "#8893b6", W: "#fffefd",
    A: "#acbfe0", C: "#daeaff"
  };
  const bracer = [
    ".GGRRRRO..",
    "GGGRRROOO.",
    "GYGRRROGGO",
    "GYGRROGGYO",
    "GYGRRRGODO",
    "GGGRRROOOO",
    "GGGREEROO.",
    ".GGEEEER.."
  ];
  const top = [
    "........WW",
    "......WWAA",
    "....WWWAA.",
    "...WAAA...",
    ".WAAA.....",
    "WA........"
  ];
  const middle = [
    "WWWWWWWWW",
    "SSSSSSSS."
  ];
  const bottom = [
    "CC........",
    ".CCS......",
    "..CCSS....",
    "....CCSS..",
    "......CCSS",
    "........SS"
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
    const age = (frame % 42 + 10) % 42;
    [middle, top, bottom].forEach((blade, i) => {
      const reach = Math.max(0, Math.min(1, (age - 2) / 4, (32 - age - 4 * i) / 5));
      const dx = Math.round(6 * (reach - 1));
      const dy = Math.round(5 * (1 - reach));
      const x = (i === 0 ? 7 : 6) + dx;
      const y = i === 1 ? 1 + dy : i === 2 ? 9 - dy : 7;
      blade.forEach((row, j) => {
        for (let u = 0; u < row.length; u++) {
          if (x + u >= 7) dot(x + u, y + j, row[u]);
        }
      });
    });
    paint(bracer, 0, 4);
    if (age >= 8 && age <= 15) {
      const x = 8 + Math.round((age - 8) * 0.85);
      dot(x - 1, 7, "W", 3);
      dot(x, 6, "W", 1, 3);
    }
    return canvas;
  };
})();
return clawguard_8bit;
},
function(){
const pizza_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", T: "#ea9647", J: "#aa5128", G: "#ffbf2f",
    R: "#f43c49", Y: "#fff28a", U: "#4db349"
  };
  const pizza = [
    ".OT.............",
    "OTTTG...........",
    "OTTTGRRG........",
    "OTTTGRRGYGG.....",
    "OTTTGGGUURRGGG..",
    "OTTTGYYGURRYGGGG",
    "OTTTGRRGYGGGTTJ.",
    ".OTTGRRGGTTJ....",
    ".OTTTTTJJ.......",
    "..OOJ..........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const stretch = (1 - Math.cos(frame % 40 * Math.PI / 20)) / 2;
    const angle = -0.28 * stretch;
    for (const [x, y, len] of [[11,8,4],[14,7,2]]) {
      const top = y - Math.round((x - 3) * 0.27 * stretch);
      const end = y + len + Math.round(2 * stretch);
      dot(x, top, "Y", 1, end - top);
      dot(x, end, "O");
    }
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const u = 3 + Math.round((x - 3) * Math.cos(angle) + (y - 7) * Math.sin(angle));
        const v = 5 + Math.round((y - 7) * Math.cos(angle) - (x - 3) * Math.sin(angle));
        const ink = pizza[v]?.[u];
        if (ink) dot(x, y, ink);
      }
    }
    return canvas;
  };
})();
return pizza_8bit;
},
function(){
const ferriswheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#10959a", X: "#3bd7bf", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", R: "#f43c49", U: "#4db349", n: "#bcf4ff",
    c: "#258ee8"
  };
  const legs = [
    "......Z......",
    ".....XXZ.....",
    ".....X.Z.....",
    "....X...Z....",
    "....X...Z....",
    "...X.....Z...",
    "...X.....Z...",
    "..XZZZZZZZZ..",
    ".XX.......ZZ.",
    "XX.........ZZ"
  ];
  const rim = [
    "....GGGGG....",
    "...G.....G...",
    "..G.......G..",
    ".G.........G.",
    "G...........G",
    "G...........G",
    "G...........G",
    "G...........G",
    "G...........G",
    ".G.........G.",
    "..G.......G..",
    "...G.....G...",
    "....GGGGG...."
  ];
  const axle = [
    ".Y.",
    "YRY",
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
    const angle = frame % 96 * Math.PI / 48;
    paint(legs, 2, 7);
    paint(rim, 2, 1);
    for (let k = 0; k < 6; k++) {
      const a = angle + k * Math.PI / 3;
      for (let r = 1; r <= 6; r++) {
        dot(8 + Math.round(r * Math.cos(a)), 7 + Math.round(r * Math.sin(a)), "O");
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = angle + k * Math.PI / 3;
      const x = 8 + Math.round(6.5 * Math.cos(a));
      const y = 8 + Math.round(6.5 * Math.sin(a));
      const color = "RUc"[k % 3];
      dot(x, y - 1, color);
      dot(x - 1, y, color, 3, 2);
      dot(x, y, "n");
    }
    paint(axle, 7, 6);
    return canvas;
  };
})();
return ferriswheel_8bit;
},
function(){
const coconuttree_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", T: "#ea9647", O: "#ca7026",
    U: "#4db349", N: "#237942", V: "#154336", L: "#adec55"
  };
  const trunk = [
    ".....JJ",
    "....HOH",
    "...JOH.",
    "..HHH..",
    "..JOH..",
    ".JOH...",
    ".HHH...",
    ".JJH...",
    ".JOH...",
    "HHHH...",
    "JOJH...",
    "HHHHH.."
  ];
  const palm = [
    "...UU.......U...",
    "..NUUUU...UUNN..",
    ".NN..UUN.UUN..N.",
    "......UNUNN.....",
    "...NNNUUUNNNN...",
    ".NUULLNVVNUUUUN.",
    "UUNN.NN.NN.UU.NU",
    "U.N.NU...NU..N.U",
    "...NN.....N.....",
    "...N............"
  ];
  const fruit = [
    ".O..O.",
    "OOHOOH",
    ".HJ.HJ"
  ];
  const nut = [
    ".T.",
    "TOH",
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
    const t = frame % 64;
    const wind = Math.sin(t * Math.PI / 16);
    paint(trunk, 2, 4);
    palm.forEach((row, j) => {
      const dx = Math.round((5 - j) * wind / 5);
      for (let i = 0; i < row.length; i++) dot(i + dx, j, row[i]);
    });
    paint(fruit, 5, 5);
    if (t < 56) {
      const k = Math.max(0, t - 18);
      const height = k < 11 ? Math.round(0.24 * k * k) : 25 - Math.max(0, Math.round((k - 11) * (21 - k) / 4));
      const x = Math.min(4, Math.round(k * 0.18));
      const y = 7 + Math.round(height / 4);
      paint(nut, 7 + x, y);
      if (x % 2) dot(8 + x, y + 1, "T");
    }
    return canvas;
  };
})();
return coconuttree_8bit;
},
function(){
const explosive_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", M: "#7e1933", R: "#f43c49",
    S: "#8893b6", W: "#fffefd", G: "#ffbf2f", T: "#ea9647",
    Y: "#fff28a", o: "#ff6b22"
  };
  const bomb = [
    ".......GGG....",
    "......GYYGG...",
    "...BBBDDGDD...",
    "..BBSBDDDDDD..",
    ".BBSBDDDDDDDD.",
    ".BBBDDDDDDDDD.",
    "DDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDD",
    ".DDDDDDDDDDDD.",
    ".DDDDDDDDDDDD.",
    "..DDDDDDDDDD..",
    "...DDDDDDDD...",
    ".....DDDD....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  const line = [3, 2, 1, 1, 1, 2];
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const burn = Math.min(17, Math.floor(t * 0.45));
    const flash = t > 20 && t % (t > 36 ? 4 : 8) < 2;
    bomb.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        dot(i, 2 + j, flash && ink === "D" ? "M" : flash && ink === "B" ? "R" : ink);
      }
    });
    const end = 14 - Math.round(burn / 3.4);
    for (let x = 9; x <= end; x++) dot(x, line[x - 9], "T");
    const y = line[end - 9];
    for (let j = 0; j < 4; j++) {
      const angle = t * 0.41 + j * Math.PI / 2;
      dot(end + Math.round(Math.cos(angle)), y + Math.round(Math.sin(angle)), j % 2 ? "G" : "o");
    }
    dot(end, y, "W");
    return canvas;
  };
})();
return explosive_8bit;
},
function(){
const heartcards_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", R: "#f43c49", Y: "#fff28a",
    b: "#2a56ae", G: "#ffbf2f", a: "#202e63"
  };
  const front = [
    ".WWWWWWWWWW.",
    "WWWWWWWWWWWW",
    "WWWWWWWWWWWW",
    "WWWWWWWWWWWW",
    "WWRRRWWRRRWW",
    "WRRRRRRRRRRW",
    "WRRRRRRRRRRW",
    "WRRRRRRRRRRW",
    "WWRRRRRRRRWW",
    "WWWRRRRRRWWW",
    "WWWWRRRRWWWW",
    "WWWWWRRWWWWW",
    "WWWWWWWWWWWW",
    "WWWWWWWWWWWW",
    "WWWWWWWWWWWW",
    ".CCCCCCCCCC."
  ];
  const back = [
    ".GGGGGGGGGG.",
    "GaaaaaaaaaaG",
    "GabbbbbbbbaG",
    "GabYbbbbbbaG",
    "GabbbYYbbbaG",
    "GabbYYbbbbaG",
    "GabYYbbYbbaG",
    "GabYYbbbbbaG",
    "GabYYYbbbYaG",
    "GabbYYYYYbaG",
    "GabbbYYYbbaG",
    "GabbbbbbbbaG",
    "GabbbYbbbbaG",
    "GabbbbbbbbaG",
    "GaaaaaaaaaaG",
    ".GGGGGGGGGG."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.PI * Math.min(1, Math.max(0, Math.min(t - 4, 44 - t) / 12));
    const face = Math.cos(angle) < 0 ? front : back;
    const w = Math.max(2, Math.round(12 * Math.abs(Math.cos(angle))));
    face.forEach((row, j) => {
      for (let i = 0; i < w; i++) dot(8 + i - Math.floor(w / 2), j, row[Math.round(i * 11 / (w - 1))]);
    });
    if (t >= 17 && t < 26) {
      const r = Math.round((4 - Math.abs(21 - t)) / 3);
      dot(5 - r, 6, "W", 1 + 2 * r);
      dot(5, 6 - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return heartcards_8bit;
},
function(){
const filter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", p: "#ff90b5", u: "#ffcedc",
    U: "#4db349", L: "#adec55", c: "#258ee8", d: "#64ceff",
    b: "#2a56ae", W: "#fffefd"
  };
  const funnel = [
    ".cccccccccccccc.",
    "cccccccccccccccc",
    ".bcdWdddccccccb.",
    "..bcdWddcccccb..",
    "...bcddcccccb...",
    "....bcdccccb....",
    ".....bccccb.....",
    "......bccb......",
    "......bbbb......"
  ];
  const gold = [
    ".G.",
    "GYG",
    ".G."
  ];
  const pink = [
    ".p.",
    "pup",
    ".p."
  ];
  const green = [
    ".U.",
    "ULU",
    ".U."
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
    [gold, pink, green].forEach((part, i) => {
      const k = Math.max(0, t - i * 3 - 3);
      if (t < 26 && k <= 11) paint(part, 2 + 4 * i, (i === 1 ? 0 : 1) + Math.round(k * k / 21));
    });
    paint(funnel, 0, 4);
    if (t >= 20 && t < 36) {
      const fall = Math.floor((t - 20) ** 2 / 65);
      green.forEach((row, j) => {
        if (j + fall >= 3) {
          for (let i = 0; i < row.length; i++) dot(6 + i, 10 + j + fall, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return filter_8bit;
}
]);
