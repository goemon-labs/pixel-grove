window.pixelBatch("181-8bit",[
function(){
const mechanic_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", R: "#f43c49", H: "#733828",
    c: "#258ee8", b: "#2a56ae", a: "#202e63", d: "#64ceff",
    W: "#fffefd", G: "#ffbf2f", t: "#ffdab3", B: "#59587b",
    A: "#acbfe0", C: "#daeaff"
  };
  const worker = [
    "...RRRRR....",
    "..RRRRRRR...",
    ".RRaaRRaaR..",
    "aaaWdSaWda..",
    ".HHaaRRaaRRR",
    ".HHHtttttt..",
    ".HHttKtttK..",
    "..Httttttt..",
    "..bcbttbcc..",
    ".SScbbbbccb.",
    ".BSHHHGGHHH.",
    ".SSbbbbbbba.",
    ".HHbbb.abbb.",
    "..HHH..HHH..",
    ".HHHH..HHHH."
  ];
  const wrench = [
    ".C..B",
    "WC..C",
    "WACCB",
    ".ABB.",
    ".AB..",
    ".AB..",
    ".AB..",
    ".AB..",
    ".AB..",
    ".BB.."
  ];
  const clockwise = [
    "...CC.",
    "..CC..",
    "..AACB",
    "..BAB.",
    ".AB...",
    ".AB...",
    ".AB...",
    "AB....",
    "AB...."
  ];
  const counter = [
    ".A..B.",
    ".A..B.",
    ".CCAB.",
    "..AB..",
    "..AB..",
    "...AB.",
    "...AB.",
    "...AB.",
    "....AB",
    "....BB"
  ];
  const grip = [
    "ccSAA",
    "bbSSB"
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
    const turn = Math.sin(t * Math.PI / 20);
    const y = 1 - Math.round(Math.abs(turn));
    paint(worker, 0, y);
    if (turn > 0.4) paint(clockwise, 10, 3 + y);
    else if (turn < -0.4) paint(counter, 8, 3 + y);
    else paint(wrench, 10, 3 + y);
    paint(grip, 8, 8 + y);
    if (t >= 8 && t <= 12) {
      const radius = Math.abs(t - 10) < 2 ? 1 : 0;
      dot(4 - radius, 3 + y, "W", 2 * radius + 1);
      dot(4, 3 + y - radius, "W", 1, 2 * radius + 1);
    }
    return canvas;
  };
})();
return mechanic_8bit;
},
function(){
const gargoyle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", A: "#acbfe0", B: "#59587b", D: "#453049",
    C: "#daeaff", f: "#49266a", R: "#f43c49", Y: "#fff28a",
    K: "#251728"
  };
  const right = [
    "....B",
    "..BSB",
    ".BSDB",
    "BDf.B",
    "BDB.B",
    "B.B.."
  ];
  const left = [
    "BB....",
    "BSSB..",
    "BffSB.",
    ".BfBBB",
    ".BBfB.",
    ".B.BBB",
    ".B..B.",
    "....B."
  ];
  const raised = [
    "B......",
    "BSB....",
    ".BSSB..",
    ".DffSB.",
    ".DfBfB.",
    "..BBffB",
    "..B.DB.",
    "..B..B."
  ];
  const statue = [
    "..B......B..",
    "..BS.SSS.SB.",
    "..BSSAAASB..",
    ".BBBBAAABB..",
    "BSDBSSSSSSB.",
    ".DBBDDDDBDD.",
    "..BBSSSSSSB.",
    "..BBDCKKKCD.",
    "...BSDCBBCB.",
    "..BSSSSSSSB.",
    ".SSBBSSBBSS.",
    "SSAABSSSSASB",
    "SBBBBBSBBBSS",
    ".BAASSSSAASB",
    ".DDDD..DDDD.",
    ".BBBB..BBBBB"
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
    const wake = Math.min(1, Math.max(0, Math.min(t - 8, 47 - t) / 10));
    const spread = Math.min(1, Math.max(0, Math.min(t - 14, 43 - t) / 10));
    paint(right, 10 + Math.round(spread), 4 - Math.round(2 * spread));
    paint(spread < 0.55 ? left : raised, 1 - Math.round(spread), 4 - Math.round(2 * spread));
    paint(statue, 2, 0);
    if (wake > 0.2) {
      for (const x of [6, 10]) {
        dot(x, 5, "R", 2);
        if (wake === 1) {
          dot(x + 1, 4, "R", 1, 3);
          dot(x + 1, 5, "Y");
        }
      }
    }
    return canvas;
  };
})();
return gargoyle_8bit;
},
function(){
const seahorse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", G: "#ffbf2f", K: "#251728", J: "#aa5128",
    I: "#ffdf9e", O: "#ca7026", W: "#fffefd", P: "#ff8980",
    Y: "#fff28a", H: "#733828"
  };
  const horse = [
    "..O..J......",
    ".JTTTTG.....",
    "..OGGGGI....",
    "JTTTGWKGGGTH",
    ".JTGPPIIITHH",
    "..OGGO......",
    ".TGGGI......",
    ".TGGII......",
    ".TGGGIT.....",
    ".OTGGI.OOO..",
    "..JJJ.O..TO.",
    "..OT..OG.TO.",
    "...OT....O..",
    "....OOOOO..."
  ];
  const fin = [
    ".JT.",
    "JTYG",
    ".TYG",
    "JGGG",
    ".TGG",
    ".J.."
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
    const y = 1 + Math.round(Math.sin(t * Math.PI / 18));
    const x = 3 + Math.round(Math.cos(t * Math.PI / 18));
    const shake = Math.sin(t * Math.PI / 3);
    fin.forEach((row, j) => {
      const flick = Math.round((j - 3) * 0.31 * shake);
      for (let i = 0; i < row.length; i++) dot(x - 2 + i + (flick < 0 ? 0 : flick), y + 4 + j, row[i]);
    });
    paint(horse, x, y);
    return canvas;
  };
})();
return seahorse_8bit;
},
function(){
const parachute_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", R: "#f43c49", W: "#fffefd",
    O: "#ca7026", H: "#733828", T: "#ea9647", I: "#ffdf9e",
    S: "#8893b6"
  };
  const canopy = [
    ".....RRRRR.....",
    "...RRWRRRWRR...",
    "..RRWWRRRWWRR..",
    ".RRWWWRRRWWWRR.",
    ".RWWWRRRRRWWWR.",
    "RRWWWRRRRRWWWRR",
    "R.WW.RR.RR.WW.R"
  ];
  const crate = [
    "HHHHHHH",
    "OSITOSO",
    "OSOTOSO",
    "OSOOTSO",
    "HHHHHHH"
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
    const phase = frame % 48 * Math.PI / 24;
    const x = 1 + Math.round(Math.sin(phase));
    const y = 1 + Math.round(Math.cos(2 * phase) * 0.65);
    const drift = 5 + Math.round(1.4 * Math.sin(phase - 0.95));
    const lower = 11 + Math.round(0.65 * Math.cos(2 * phase - 0.8));
    for (const [from, to] of [[0,0],[5,2],[9,4],[14,6]]) {
      const len = lower - 5 - y;
      for (let j = 0; j <= len; j++) {
        const px = x + from + Math.round((drift + to - from - x) * j / len);
        dot(px, 5 + y + j, "D");
      }
    }
    paint(canopy, x, y);
    crate.forEach((row, j) => {
      const tilt = Math.round((j - 2) * (x - drift + 4) / 4);
      for (let i = 0; i < row.length; i++) dot(drift + i + tilt, lower + j, row[i]);
    });
    return canvas;
  };
})();
return parachute_8bit;
},
function(){
const honey_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", W: "#fffefd", C: "#daeaff", A: "#acbfe0",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };
  const jar = [
    "..CHHHHHHC..",
    "..AHOOOOHA..",
    "..CCCCCCCC..",
    ".CWWGGGGGGC.",
    "CWWYYYYYYGGC",
    "CWYYGGGGGYGC",
    "CGWGGGYYGGOC",
    ".AOGGGGGGOA.",
    "..AJJOOJJA..",
    "...AAAAAA..."
  ];
  const stick = [
    "........TH",
    "......ITH.",
    ".GHGHTH...",
    "TGHGHG....",
    ".OGGO....."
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
    paint(jar, 0, 6);
    const lift = Math.round(8 * Math.sin(t * Math.PI / 48) ** 2);
    const x = Math.round(lift / 7);
    const start = 6 - Math.round(lift / 4);
    const end = t < 24 ? 7 : Math.max(start, 7 - Math.round((t - 24) / 2));
    for (let y = start; y <= end; y++) dot(7 + x, y, "G");
    if (t >= 24 && t <= 30) {
      const y = 4 + Math.round((t - 24) ** 2 / 12);
      dot(8, y, "O");
      dot(8, y - 1, "G");
    }
    if (t >= 30 && t <= 36) dot(6, 7, "Y", 3);
    paint(stick, 5 + x, 2 - Math.round(lift / 4));
    return canvas;
  };
})();
return honey_8bit;
},
function(){
const waterwheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", N: "#237942", U: "#4db349", V: "#154336",
    j: "#482333", I: "#ffdf9e", d: "#64ceff", n: "#bcf4ff"
  };
  const mill = [
    "........UUU.....",
    "......UUNNNN....",
    ".....UUNVTVNN...",
    "...UUUNGTGTGNN..",
    "..UUNNTGTGTGTNN.",
    ".UUNTTTHHHHTTTNN",
    ".VVVVVVVVVVVVVVV",
    "...HOOOOOTHHHHH.",
    "...HOOOOOTHJJTH.",
    "...HJJJJJTHJJTH.",
    "...HOOOOOTHGJTH.",
    "...HOOOOOTHJJTH.",
    "...HHHHHHHHHHHH."
  ];
  const rim = [
    "...jjj...",
    ".jjTTTjj.",
    ".j.....j.",
    "jT.....Tj",
    "jT.....Tj",
    "jT.....Tj",
    ".j.....j.",
    ".jjTTTjj.",
    "...jjj..."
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
    const angle = t * Math.PI / 32;
    paint(mill, 0, 1);
    paint(rim, 0, 6);
    for (let i = 0; i < 8; i++) {
      const a = angle + i * Math.PI / 4;
      for (let r = 1; r <= 4; r++) {
        const x = 4 + Math.round(r * Math.cos(a));
        const y = 10 + Math.round(r * Math.sin(a));
        dot(x, y, r === 4 ? "T" : "H");
      }
    }
    dot(3, 9, "O", 3, 3);
    dot(4, 10, "I");
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 2) % 8;
      const x = 4 - Math.round((k + i * 2) / 3.3);
      const y = 15 - Math.round((8 - k) * k * (i % 2 + 1) / 17);
      dot(x, y, i % 2 ? "d" : "n");
    }
    return canvas;
  };
})();
return waterwheel_8bit;
},
function(){
const snowflake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", d: "#64ceff", c: "#258ee8", n: "#bcf4ff"
  };
  const crown = [
    "........d........",
    "......d.c.d......",
    "...d...dcd...d...",
    "...c....c....c...",
    ".ndcd.d.c.d.dcdn.",
    "...ncd.dcd.dcn...",
    ".ddddnd.c.dndddd.",
    "......dncnd......",
    ".......cWc......."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const frost = Math.min(28, Math.max(0, t - 3));
    for (let y = -8; y <= 8; y++) {
      const row = crown[8 - Math.abs(y)];
      for (let x = -8; x <= 8; x++) {
        const ink = row[x + 8];
        if (ink === ".") continue;
        const r = Math.round(Math.hypot(x, y) * 3.4);
        const icy = r <= frost && t < 37;
        const light = r > frost - 3 || ink === "n" || ink === "W";
        dot(x + 8, y + 8, icy ? light ? "W" : "n" : ink);
      }
    }
    if (t >= 26 && t < 35) {
      const size = Math.round((4 - Math.abs(t - 30)) / 3);
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        const x = 8 + Math.round(7 * Math.sin(angle));
        const y = 8 - Math.round(7 * Math.cos(angle));
        dot(x - size, y, "W", 1 + 2 * size);
        dot(x, y - size, "W", 1, 1 + 2 * size);
      }
    }
    return canvas;
  };
})();
return snowflake_8bit;
},
function(){
const weathervane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", D: "#453049", R: "#f43c49",
    G: "#ffbf2f", O: "#ca7026", Y: "#fff28a"
  };
  const vane = [
    ".BBB............",
    "BKKKKB..........",
    "...DKKBDDD......",
    ".DDDDBBBBDD.....",
    "KK..DBBBBBB.....",
    "K...KKDDDD......",
    ".....DDDD.......",
    "......O.O.......",
    "GO....O.O....O..",
    ".GO...O.O...OGG.",
    "GGGYYYYYYYYYYGGG",
    ".GO....G....OGG.",
    "GO....OGO....O..",
    ".......G........",
    ".......O........"
  ];
  const cock = [
    "...R...",
    ".RRRRR.",
    ".RKKKR.",
    ".DDYKO.",
    ".DDDKOO",
    ".DDDRR.",
    "BDD.RR.",
    "DD....."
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
    const wind = Math.sin(t * Math.PI / 12) * (0.6 + 0.4 * Math.sin(t * Math.PI / 24));
    paint(vane, 0, 1);
    cock.forEach((row, j) => {
      const x = 8 + Math.round((8 - j) * 0.2 * wind);
      for (let i = 0; i < row.length; i++) dot(x + i, j, row[i]);
    });
    return canvas;
  };
})();
return weathervane_8bit;
},
function(){
const puzzle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    G: "#ffbf2f", o: "#ff6b22", W: "#fffefd"
  };
  const board = [
    ".ddddc.......",
    "dndddc.......",
    "dddccccc.....",
    "ddcccccc.....",
    "ddcccc.......",
    "ddcccc.......",
    "dccccc.......",
    "dccccccc...cc",
    "dcccccccccccc",
    "dcccccccccccc",
    "dcccccccccccc",
    "dcccccccccccc",
    ".bbbbbbbbbbb."
  ];
  const tab = [
    "..GGGGGG.",
    "..Goooooo",
    "....ooooo",
    "....ooooo",
    "..ooooooo",
    "..ooooooo",
    "..ooooooo",
    "....ooo.."
  ];
  const seam = [
    "..W......",
    "..WW.....",
    "....W....",
    "....W....",
    "..WW.....",
    "..W......",
    "..WW.....",
    "....W.WWW",
    ".....WW.."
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
    const separation = Math.min(1, Math.max(0, Math.max(17 - t, t - 37) / 10));
    const gap = Math.round(3 * separation);
    paint(board, 0, 3);
    paint(tab, 4 + gap, 3 - gap);
    if (t >= 17 && t <= 22) paint(seam, 4, 3);
    if (t >= 19 && t < 26) {
      const size = Math.round((4 - Math.abs(t - 22)) / 3);
      dot(6 - size, 7, "W", 2 * size + 1);
      dot(6, 7 - size, "W", 1, 2 * size + 1);
    }
    return canvas;
  };
})();
return puzzle_8bit;
},
function(){
const phone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", U: "#4db349", N: "#237942", L: "#adec55",
    Y: "#fff28a", W: "#fffefd", Q: "#0b5263", X: "#3bd7bf",
    z: "#9cffe7"
  };
  const phone = [
    "..UUU.........",
    ".ULLUU........",
    "ULWWUU........",
    "ULUUUUN.......",
    "UUUUUUN.......",
    "NUUVNN........",
    ".NUU..........",
    ".NUU.....UU...",
    "..NUU...NLYUU.",
    "...NUUUNULLUUU",
    "....VNUUUUUUUU",
    ".....VNNNUUUUN",
    ".......VVNNNN.",
    ".........VVV.."
  ];
  const first = [
    "XX..",
    ".QXX",
    "...X",
    "...Q"
  ];
  const second = [
    "zXX....",
    "..zXX..",
    "....XX.",
    ".....X.",
    "......X",
    "......X",
    "......Q"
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
    const ring = t % 12;
    const active = t < 24;
    const jitter = active ? [0, 1, 0, -1][t % 4] : 0;
    phone.forEach((row, j) => {
      const dx = Math.round(jitter * (1 - (j - 7) * 0.06));
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(jitter * (i - 6) * 0.08);
        dot(1 + i + dx, 1 + j + dy, row[i]);
      }
    });
    if (active && ring < 9) paint(first, 9, 3);
    if (active && ring > 2 && ring < 11) paint(second, 9, 0);
    return canvas;
  };
})();
return phone_8bit;
}
]);
