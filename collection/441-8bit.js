window.pixelBatch("441-8bit",[
function(){
const teamaster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    t: "#ffdab3", K: "#251728", D: "#453049", R: "#f43c49",
    G: "#ffbf2f", P: "#ff8980", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", C: "#daeaff", p: "#ff90b5", f: "#49266a",
    U: "#4db349"
  };
  const master = [
    "..KKK.....",
    ".KDDDK....",
    "RRRGKKKKK.",
    ".KKPPGKKKK",
    "..KKKttKKK",
    "..KttKtttK",
    "..KtPttttt",
    "...tttttt.",
    "..ghiCCig.",
    ".ghhhiCggg",
    ".hhphhiggg",
    ".ghhGGGGGG",
    ".ghiGGGGGG",
    ".hipgggigg",
    ".gghgggggg",
    "...ff..ff."
  ];
  const bowl = [
    "..KKKKK..",
    ".KUUUUUK.",
    "KUUUUUUUK",
    ".KKKKKKK."
  ];
  const rim = [
    "iiittKKKKKKt",
    ".iiitDKGGKt.",
    "......DDDD.."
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
    const t = frame % 36, a = t * Math.PI / 6;
    paint(master, 0, 0);
    paint(bowl, 7, 9);
    const motion = Math.sin(a);
    for (let j = 0; j <= 4; j++) {
      const x = 13 - Math.round(.48 * motion * (j - 1));
      const y = 6 + j + Math.round(.55 * Math.cos(a));
      dot(x, y, j === 1 ? "t" : "J", 2);
      if (j > 1) dot(x - 1, y, "I");
    }
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 3) % 12;
      const x = 9 + i + Math.round(motion);
      const y = 11 - Math.round(1.3 * Math.sin(k * Math.PI / 12));
      dot(x, y, "L");
      if (k < 5) dot(x, y - 1, "F");
    }
    paint(rim, 4, 12);
    return canvas;
  };
})();
return teamaster_8bit;
},
function(){
const rockshark_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", D: "#453049", B: "#59587b",
    G: "#ffbf2f", W: "#fffefd", C: "#daeaff", K: "#251728",
    M: "#7e1933"
  };
  const fin = [
    "......B......",
    "....BSB......",
    "...BSSB......",
    "...SSSB......",
    "..SSSSBBB....",
    ".SSSBSSBBBB..",
    "SSSSBBBGBBBBD",
    ".BBBBDDBDDWWW",
    "..DBBCKWMMWM.",
    "....CCKMMM..."
  ];
  const tail = [
    "SS...",
    ".BSS.",
    "..BSB",
    "..BBB",
    ".SS..",
    "BB..."
  ];
  const jaw = [
    "WCWCWC",
    "DCCCCC"
  ];
  const openJaw = [
    ".CW..",
    "DCCCW",
    "...CC"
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
    const open = Math.max(0, Math.sin((t - 4) * Math.PI / 30));
    const beat = Math.round(Math.sin(t * Math.PI / 12));
    paint(tail, 0, 5 - beat);
    paint(fin, 3, 1);
    if (open > .55) paint(openJaw, 9, 10);
    else paint(jaw, 9, 9);
    for (const start of [14, 21]) {
      const age = t - start;
      if (age < 0 || age >= 13) continue;
      const x = 12 + Math.round(age * .18), y = 10 + Math.round(age * age * .029);
      dot(x, y, age % 4 < 2 ? "A" : "S");
      dot(x + (age % 4 < 2 ? 1 : 0), y + 1, "D");
    }
    return canvas;
  };
})();
return rockshark_8bit;
},
function(){
const crane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", K: "#251728", S: "#8893b6",
    D: "#453049", R: "#f43c49", I: "#ffdf9e"
  };
  const body = [
    "....CCWWWW.",
    "..KCCWWWWWW",
    ".KKKCWWWWWW",
    "KKKKSCCWWW.",
    "KK...DD..D.",
    ".....D..DD.",
    ".....DDD...",
    ".....D.....",
    ".....D.....",
    ".....DDD..."
  ];
  const neck = [
    ".RR....",
    "KWWKIII",
    ".KW....",
    "..K....",
    "..K....",
    "..K....",
    ".KW....",
    "KW.....",
    "W......"
  ];
  const back = [
    "......K",
    ".....KK",
    "....KKC",
    "...KKCC",
    "..KCCW.",
    ".CCCW..",
    ".CC...."
  ];
  const wing = [
    "K.......",
    "KK......",
    "KKKK....",
    ".KKCC...",
    "KKCCWW..",
    ".KCCWWW.",
    "..KCCWWW",
    "....CWW."
  ];
  const middle = [
    "KKK....",
    ".KKKC..",
    "KKCCWW.",
    ".KCWWWW",
    "...CWWW"
  ];
  const fold = [
    "..CCC.",
    "KKCCWW",
    ".KKKCC"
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
    const spread = (1 + Math.cos(frame % 60 * Math.PI / 30)) / 2;
    const stage = Math.round(spread * 2);
    if (stage > 0) paint(stage === 2 ? back : back.slice(2), 9, stage === 2 ? 2 : 4);
    paint(body, 0, 6);
    paint([fold, middle, wing][stage], 0, [7, 4, 0][stage]);
    neck.forEach((row, j) => {
      const x = 9 - Math.round(.25 * spread * (8 - j));
      paint([row], x, j + (stage ? 0 : 1));
    });
    return canvas;
  };
})();
return crane_8bit;
},
function(){
const sandals_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bf1c39", G: "#ffbf2f", R: "#f43c49", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", H: "#733828", P: "#ff8980",
    O: "#ca7026"
  };
  const back = [
    "......G......",
    ".....RRR.....",
    "...RR.R.RR...",
    ".TRTTTRTTTRTT",
    "TTTIRRTTTTTTT",
    "JJJJJJJJJJJJ.",
    "....HHJJ.....",
    "....HHJJ.....",
    "....HHJJ....."
  ];
  const front = [
    "......G......",
    ".....RPR.....",
    "...RR.R.RR...",
    ".TRTTTRTTTRTT",
    "TIITRRTTTTTTT",
    "JJJJJJJJJJJJ.",
    "....HOJJ.....",
    "....HOJJ.....",
    "....HOJJ....."
  ];
  const maple = [
    "..E..",
    ".EEE.",
    "EEPEE",
    "..O.."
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
    const a = frame % 48 * Math.PI / 24, hop = Math.max(0, Math.sin(a));
    paint(back, 3, 1);
    front.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 7 + j - Math.round((2 + .16 * (i - 6)) * hop), row[i]);
      }
    });
    const x = 3 + Math.round(1.5 * Math.sin(a)), y = 3 + Math.round(1.4 * Math.cos(a));
    const c = Math.cos(a), s = Math.sin(a);
    maple.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const u = Math.round((i - 2) * c - (j - 2) * s);
        const v = Math.round((j - 2) * c + (i - 2) * s);
        dot(x + u, y + v, row[i]);
      }
    });
    return canvas;
  };
})();
return sandals_8bit;
},
function(){
const roastcorn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", O: "#ca7026", Y: "#fff28a", G: "#ffbf2f",
    T: "#ea9647", U: "#4db349", N: "#237942", L: "#adec55",
    I: "#ffdf9e"
  };
  const corn = [
    "..........YGG...",
    "........GYGGGGT.",
    ".......YGGTGYGGT",
    "......YGGTGYGGTG",
    ".....YGGTGYGGTGG",
    "....YGGTGYGGTGGT",
    "...YGGTGYGGTGGT.",
    ".U.GGTNYGGTGGT..",
    ".NNGTNUGGTGGT...",
    ".NLNNUGGTGGT....",
    "..NULNNNGGT.....",
    "...NUULLNN......",
    "...INNN.........",
    "..II............",
    ".II.............",
    "I..............."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  const spots = [[9,2], [12,3], [13,3], [6,5], [7,5], [9,7], [12,6], [8,9]];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 17) % 60;
    const turn = Math.min(1, Math.max(0, (k - 4) / 13), Math.max(0, (55 - k) / 10));
    const roll = Math.round(1.5 * (turn - 1));
    const grain = c => c && "GYT".includes(c);
    corn.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const sample = corn[y - roll]?.[x - roll];
        dot(x, y, grain(row[x]) && grain(sample) ? sample : row[x]);
      }
    });
    for (const [x, y] of spots) {
      const u = x + roll, v = y + roll;
      if (x + y < 9 + 11 * turn && grain(corn[v][u])) dot(u, v, "H");
    }
    if (k >= 15 && k < 48) {
      const n = Math.min(6, Math.round((k - 14) / 3));
      for (let j = Math.max(0, Math.round((k - 32) / 3)); j <= n; j++) {
        const x = 7 + Math.round(j * .63 + .35 * Math.sin(j * 1.4));
        dot(x, 3 + j, "O");
      }
    }
    return canvas;
  };
})();
return roastcorn_8bit;
},
function(){
const jetski_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", K: "#251728", d: "#64ceff", R: "#f43c49",
    G: "#ffbf2f", W: "#fffefd", M: "#7e1933", Z: "#10959a"
  };
  const hull = [
    ".....KKKd.....",
    ".......Kddd...",
    ".KKKKKKKRRRR..",
    "KKKKRRRRRRRRG.",
    "RRWWWWRRKKRWWW",
    ".WWWWWWWWWWW..",
    "..MMMMMMMM...."
  ];
  const jet = [
    "WWn...",
    ".nnd..",
    "..ndd.",
    "...Zdd"
  ];
  const wake = [
    "WWWnnnddWWWnn",
    "..dddWWWWdd.."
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
    const jump = Math.max(0, Math.sin(a));
    const y = 6 - Math.round(2 * jump);
    jet.forEach((row, j) => {
      const x = Math.round(.55 + .6 * Math.sin(j + a * 6) + jump * (3 - j) * .28);
      paint([row], x, y + 2 + j);
    });
    hull.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(2 + i, y + j - Math.round(.19 * jump * (i - 3)), row[i]);
      }
    });
    paint(wake, 1 + Math.round(Math.sin(a * 3)), 12);
    for (let i = 0; i < 5; i++) {
      const k = (t + 3 * i) % 12;
      dot(5 - Math.round(k * .42), y + 5 - Math.round((3 + i * .5) * Math.sin(k * Math.PI / 12)), "n");
    }
    return canvas;
  };
})();
return jetski_8bit;
},
function(){
const pomegranate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", H: "#733828", U: "#4db349", L: "#adec55",
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", M: "#7e1933",
    I: "#ffdf9e", F: "#fff2ce"
  };
  const fruit = [
    ".NNN....H..UUUU",
    "..NULUN.H.UUUN.",
    "...NNUNNHUUN...",
    ".....RRRRRE....",
    "...RRRRRRRRRE..",
    "..RPPRRRRRRRRE.",
    "..RPRRRRRRRRRE.",
    ".RRRRRRRRRRRRRE",
    ".RRRRRRRRRRRRRE",
    ".ERRRRRRRRRRRRE",
    "..ERRRRRRRRRRE.",
    "...EERRRRRREE..",
    "....EEEMMEEE...",
    "......MMM......",
    "......MMM......",
    ".....M.M.M....."
  ];
  const flesh = [
    "...II...",
    "..IRRI..",
    ".IPMMRI.",
    "IMRIMPMI",
    "IPMIRRMI",
    "IMRMMIMI",
    ".IRIRRI.",
    "..IMMI..",
    "...II..."
  ];
  const seed = [
    "FP",
    "RM"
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
    const k = (frame + 32) % 72;
    const split = Math.min(1, Math.max(0, (k - 8) / 20), Math.max(0, (65 - k) / 14));
    paint(fruit, 0, 0);
    if (split > 0) flesh.forEach((row, j) => {
      const ridge = 3.5 + .54 * Math.sin(j);
      const width = Math.max(0, 4.8 - .17 * (j - 4) ** 2) * split;
      for (let i = 0; i < row.length; i++) {
        if (Math.abs(i - ridge) <= width) dot(4 + i, 4 + j, row[i]);
      }
    });
    if (k > 29 && k < 48) {
      const age = k - 30;
      const bounce = age > 9 ? Math.abs(Math.sin((age - 9) * Math.PI / 7)) : 0;
      const y = Math.round(Math.min(5, .054 * age * age) - bounce);
      paint(seed, 8 + Math.round(age * .33), 9 + y);
    }
    return canvas;
  };
})();
return pomegranate_8bit;
},
function(){
const compassdividers_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", c: "#258ee8", b: "#2a56ae", C: "#daeaff",
    B: "#59587b", R: "#f43c49", P: "#ff8980", G: "#ffbf2f"
  };
  const cap = [
    ".RRR.",
    "RPRRR",
    "SRGRS",
    ".SSS.",
    "..B.."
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
    const k = (frame + 46) % 72;
    const spread = Math.min(1, Math.max(0, (k - 3) / 10), Math.max(0, (67 - k) / 9));
    const arc = Math.max(0, Math.min(1, (k - 13) / 37));
    const angle = Math.PI * 2 * arc;
    const dx = Math.round(7 * Math.cos(angle) * spread);
    const height = Math.round(2 * Math.sin(angle)), pivot = 8 + Math.round(dx / 2);
    if (k < 63) for (let j = 0; j <= Math.floor(64 * arc); j++) {
      const a = j * Math.PI / 32;
      dot(8 + Math.round(7 * Math.cos(a)), 14 + Math.round(2 * Math.sin(a)), "c");
    }
    for (const right of [false, true]) {
      const end = right ? 8 + dx : 8;
      const length = 11 + (right ? height : 0);
      for (let j = 0; j <= length; j++) {
        const x = pivot + Math.round((end - pivot) * j / length);
        const pencil = right && j > 5;
        dot(x, 3 + j, j === length ? "B" : pencil ? "b" : "S");
        if (j < length - 1) dot(x + (right ? 1 : -1), 3 + j, pencil ? "c" : "C");
      }
    }
    paint(cap, pivot - 2, 0);
    return canvas;
  };
})();
return compassdividers_8bit;
},
function(){
const itemfusion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", W: "#fffefd", A: "#acbfe0", S: "#8893b6",
    C: "#daeaff", B: "#59587b", G: "#ffbf2f", T: "#ea9647",
    O: "#ca7026", n: "#bcf4ff", d: "#64ceff", c: "#258ee8",
    b: "#2a56ae", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1"
  };
  const anvil = [
    "..AAAAAAAAAAAA..",
    "..SSSSSSSSSSSS..",
    "CCSSSSSSSSSSSSCC",
    ".BBBBBBBBBBBBBB.",
    "....BBBBBBBB....",
    ".....BSSSSB.....",
    "....BSSSSSSB....",
    "...BBBBBBBBBB..."
  ];
  const amber = [
    "..GG..",
    ".GYYG.",
    "GGGTTO",
    "OGTTOO",
    ".OOO.."
  ];
  const aqua = [
    "..nd..",
    ".nndd.",
    "dndddc",
    ".ccccb",
    "..cbb."
  ];
  const fusion = [
    "...i...",
    "..iih..",
    ".iWhhg.",
    "hiihhgg",
    ".ihhhg.",
    "..hhg..",
    "...g..."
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
    const k = (frame + 6) % 60;
    paint(anvil, 0, 8);
    if (k < 20 || k > 50) {
      const n = k < 20 ? Math.max(0, k - 8) / 12 : (60 - k) / 10;
      const x = Math.round(4 * n), y = 2 + Math.round(n);
      for (let j = 0; j < 5; j++) {
        const shift = Math.round(.42 * (2 - j) * n);
        paint([amber[j]], x + shift, y + j);
        paint([aqua[j]], 10 - x - shift, y + j);
      }
    } else {
      paint(fusion, 4, 1 + Math.round(.7 * Math.cos((k - 20) * Math.PI / 14)));
    }
    if (k >= 18 && k <= 29) {
      const age = k - 18;
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI / 6;
        dot(8 + Math.round(.58 * age * Math.cos(a)), 6 - Math.round(.44 * age * Math.sin(a)), "Y");
      }
      if (age < 6) {
        const r = Math.round((6 - age) / 3);
        dot(8 - r, 5, "W", 2 * r + 1);
        dot(8, 5 - r, "W", 1, 2 * r + 1);
      }
    }
    return canvas;
  };
})();
return itemfusion_8bit;
},
function(){
const resize_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", C: "#daeaff", R: "#f43c49", G: "#ffbf2f",
    L: "#adec55", W: "#fffefd", d: "#64ceff", Y: "#fff28a",
    U: "#4db349", N: "#237942", X: "#3bd7bf", Z: "#10959a"
  };
  const landscape = [
    "dddY",
    "dUdd",
    "UUNN"
  ];
  const second = [
    "XXWX",
    "XWWX",
    "ZZZZ"
  ];
  const pointer = [
    "GG....",
    ".GG..G",
    "..GG.G",
    "...GGG",
    ".GGGGG"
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
    const u = Math.min(1, Math.max(0, (k - 6) / 20), Math.max(0, (55 - k) / 16));
    const w = 11 + Math.round(4 * u), h = 12 + Math.round(2 * u);
    dot(0, 2, "C", w, h - 3);
    dot(1, h - 1, "C", w - 2);
    dot(1, 0, "b", w - 2);
    dot(0, 1, "b", w, 2);
    dot(1, 3, "W", w - 2, h - 4);
    dot(1, 1, "R");
    dot(3, 1, "G");
    dot(5, 1, "L");
    paint(landscape, 2, 4);
    paint(second, 2 + Math.round(5 * u), 8 - Math.round(4 * u));
    paint(pointer, w - 5, h - 4);
    return canvas;
  };
})();
return resize_8bit;
}
]);
