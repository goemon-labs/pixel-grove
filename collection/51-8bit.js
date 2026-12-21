window.pixelBatch("51-8bit",[
function(){
const smith_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", R: "#f43c49",
    I: "#ffdab3", A: "#acbfe0", B: "#59587b", G: "#ffbf2f",
    O: "#ff6b22", Y: "#fff28a"
  };
  const apron = [
    "..AAJJAAA.",
    ".IIHJJJJJ.",
    ".IIHJJJJJJ",
    ".HHHGGHGG.",
    ".HHHJJJJJ.",
    "..JJJJJJJ.",
    "..KKK.KK..",
    ".KKKK.KKK."
  ];
  const head = [
    ".....K.....",
    "..KKKKKK...",
    ".KKKKKKKK..",
    "RRRRRRRRRR.",
    ".RRRIIIIII.",
    ".RKKIKKIKK.",
    "RRIKIKIIKI.",
    ".RKKKIIIIII",
    "...KKKKIKK.",
    "....KKKKKK.",
    ".....KKKK.."
  ];
  const anvil = [
    "..OOOO...",
    "AAAAAAAAA",
    ".BBBBBBB.",
    "..BBB....",
    "..BBB....",
    ".BBBBB...",
    "BBBBBBB.."
  ];
  const flat = [
    ".....AAAA",
    ".....ABBA",
    "HHHHHAGBA",
    ".....AAAA"
  ];
  const rising = [
    ".....AA.",
    "....AAAA",
    "...AAGBA",
    "...HABA.",
    ".HHH....",
    "HH......"
  ];
  const high = [
    ".AAA.",
    "AAAA.",
    ".AGAA",
    "..BAA",
    "...H.",
    "..HH.",
    ".HH..",
    ".H..."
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
    const stroke = [0,0,0,1,1,2,3,3,3,3,3,2,1,0,0,1,0][t] || 0;
    paint(apron, 0, 9);
    paint(head, 0, t === 13 || t === 14 ? 1 : 0);
    paint(anvil, 8, 10);
    if (stroke === 0) paint(flat, 7, 6);
    if (stroke === 1) paint(rising, 8, 4);
    if (stroke === 2) paint(rising, 8, 3);
    if (stroke === 3) paint(high, 10, 1);
    paint(["JJJ", "HHH"], 8, stroke >= 2 ? 8 : 9);
    const age = t - 13;
    if (age >= 0 && age < 7) {
      for (const [vx, vy] of [[2,-2],[1,-3],[-2,-2],[-1,-4]]) {
        const x = 13 + Math.round(vx * age / 4);
        const y = 10 + Math.round((vy * age + age * age / 4) / 3);
        dot(x, y, age < 3 ? "Y" : "O");
      }
    }
    return canvas;
  };
})();
return smith_8bit;
},
function(){
const chestling_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", D: "#482333", K: "#251728",
    G: "#ffbf2f", W: "#fffefd", P: "#ff90b5", R: "#de4180",
    M: "#7e1933"
  };
  const jaw = [
    "HHHDKKKKKKKKKKK",
    "HHHDKKKKKKKKKKK",
    "HHHDKKKKKKKKKKK",
    "HHHDWMWMWMWMWMW",
    "GHHGGGGGGGGGGGG",
    "GHHDGJJJGKGJJJG",
    "GHHDGJJJGKGJJJG",
    "GHHDGHHHGGGHHHG",
    "GHHDGHHHHHHHHHG",
    "GGGGGGGGGGGGGGG"
  ];
  const lid = [
    "..GGJJJJJJJGG..",
    ".JHGGJJJJJJJGG.",
    "HHHHGGJJJJJJJGG",
    "HHHHGGHHHHHHHGG",
    "HHHHGGJJGGGJJGG",
    "GGGGGGGGGGGGGGG"
  ];
  const fangs = [
    "WW.WW.WW.WW",
    ".W..W..W..W"
  ];
  const tongue = [
    "RRR....",
    "RPPPR..",
    ".RPPPR.",
    "..RRRPP",
    "..RRRR."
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
    const lift = [0,0,0,0,2,5,9,12,13,13,12,11,12,13,13,12,11,12,13,12,9,4,0,2][t] || 0;
    const gap = Math.round(lift / 3);
    paint(jaw, 0, 6);
    if (lift > 5) {
      tongue.forEach((row, j) => {
        const wave = Math.round(j / 5 * Math.sin(t * Math.PI / 4));
        for (let i = 0; i < row.length; i++) dot(8 + i + wave, 8 + j + (gap < 4 ? 1 : 0), row[i]);
      });
      paint(fangs, 4, 10 - gap);
    }
    paint(lid, 0, 4 - gap);
    return canvas;
  };
})();
return chestling_8bit;
},
function(){
const otter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", K: "#251728",
    F: "#fff2ce", I: "#ffdf9e", W: "#fffefd", B: "#258ee8",
    L: "#64ceff"
  };
  const back = [
    "...HH........",
    "...JJJIIIII..",
    "...HJJIIIIIII",
    ".H..JJJIIIIII",
    "HHHHHJJJJJJJ.",
    ".....HHHHHH.."
  ];
  const head = [
    ".HH..HH.",
    "HJOOOOJH",
    "HJOOOOOJ",
    "JOFKFFKF",
    "JFWWKKWW",
    ".JFWKKWF",
    "..JFFFF.",
    "...HHH.."
  ];
  const shell = [
    ".LLL.",
    "LBLBL",
    "BLBLB",
    ".BBB."
  ];
  const paw = [
    ".JJJ",
    "HJJH",
    ".HH."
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
    const bob = Math.round(0.7 * Math.sin(t * Math.PI / 16));
    const tap = [0,0,1,3,4,2,0,0,2,4,2][t] || 0;
    const hit = Math.round(tap / 3);
    paint(back, 0, 7 + bob);
    paint(head, 8, 3 + bob);
    dot(3 + hit, 6 + bob - hit, "O", 2, 3);
    paint(shell, 4, 5 + bob + (t === 5 || t === 10 ? 1 : 0));
    paint(paw, 7 - hit, 8 + bob - hit);
    return canvas;
  };
})();
return otter_8bit;
},
function(){
const wingboots_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", G: "#ffbf2f",
    H: "#733828", W: "#fffefd", C: "#daeaff"
  };
  const boot = [
    "ZZZZZZZZ.....",
    "GGGGGGGG.....",
    "GZZZZGGG.....",
    ".ZZXXXXQ.....",
    ".ZZXXGGQ.....",
    ".ZZXXQQQ.....",
    ".ZZXXGGQ.....",
    ".ZZXXXQQQ....",
    ".ZZXXXXXXZZZZ",
    ".ZZZZXXXXXXXX",
    ".GGGGGGGGGGGG",
    ".HHHHHHHHHHH.",
    ".HHH........."
  ];
  const up = [
    "W......",
    "WW.....",
    "WWW....",
    "CWWW...",
    ".CWWW..",
    "..CWWW.",
    "...WWGG",
    "....CGG"
  ];
  const mid = [
    "WW....",
    "WWWW..",
    ".WWWW.",
    "CCWWWW",
    ".WWWGG",
    "..CCGG"
  ];
  const down = [
    "WWW.....",
    ".WWWWW..",
    "CCCCWWGG",
    ".WWWWCGG",
    "...CC..."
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
    const phase = frame % 24 * Math.PI / 12;
    const y = 1 + Math.round(Math.sin(phase));
    const flap = Math.round(Math.sin(2 * phase - 0.4));
    paint(boot, 3, y);
    if (flap > 0) paint(up, 1, y);
    else if (flap < 0) paint(down, 0, y + 4);
    else paint(mid, 1, y + 2);
    return canvas;
  };
})();
return wingboots_8bit;
},
function(){
const compass_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", A: "#202e63", B: "#258ee8", R: "#f43c49",
    W: "#fffefd"
  };
  const face = [
    ".....GGG.....",
    "....G...G....",
    "....G...G....",
    ".....GGG.....",
    "....GGGGG....",
    "..GGGGBGGGG..",
    ".GGAAABAAAGG.",
    ".GABAABAABAG.",
    "GAAABBBBBAAAG",
    "GAAABBBBBAAAG",
    "GBBBBBBBBBBBG",
    "GAAABBBBBAAAG",
    "GAAABBBBBAAAG",
    ".GABAABAABAG.",
    ".GGAAABAAAGG.",
    "..GGGGBGGGG..",
    "....GGGGG...."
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
    const drift = Math.sin(t * Math.PI / 7) * Math.max(0, 1 - t / 35) ** 1.4;
    const angle = -Math.PI / 4 + 0.93 * drift;
    paint(face, 2, 0);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const length = x * dx + y * dy;
        const distance = Math.abs(y * dx - x * dy);
        if (Math.abs(length) <= 4.3 && distance < 1.32 - Math.abs(length) * 0.26) {
          dot(8 + x, 10 + y, length > 0 ? "R" : "W");
        }
      }
    }
    dot(8, 10, "G");
    return canvas;
  };
})();
return compass_8bit;
},
function(){
const shortcake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", F: "#fff2ce", R: "#f43c49", P: "#ff8980",
    T: "#ea9647", I: "#ffdf9e", N: "#237942", Y: "#fff28a"
  };
  const cake = [
    "....WW..........",
    "..WWWWWW........",
    ".WWWWWWWWWW.....",
    "WWWWWWWWWWWWWW..",
    "WWWWWWWWWWWWWWWW",
    "FFFFFFFFFFFFWWWW",
    "ITTTTTTTTTTTFFFF",
    "FFRRFFFRRFFFRRTT",
    "FRRRRFRRRRFRRRRF",
    "FFFFFFFFFFFFFFFF",
    "ITTTTTTTTTTTTTTT",
    "....IIIIIIIIIIII"
  ];
  const cream = [
    "..W....W.....",
    ".WWW..WWW..W.",
    "WWWWWWWWW.WWW",
    "FWWFFWWFFWWWF"
  ];
  const fruit = [
    "..RR...",
    ".RPRR..",
    "RPRRYR.",
    "RRYRRR.",
    ".RRRNNN",
    "..NNNN."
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
    const phase = frame % 36 * Math.PI / 18;
    const lift = Math.round(0.7 * Math.sin(phase));
    paint(cake, 0, 4);
    paint(cream, 0, 5 - lift);
    fruit.forEach((row, j) => {
      const tilt = Math.round((4 - j) * 0.2 * Math.sin(phase - 0.6));
      for (let i = 0; i < row.length; i++) dot(3 + i + tilt, 1 + j - lift, row[i]);
    });
    return canvas;
  };
})();
return shortcake_8bit;
},
function(){
const lighthouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", G: "#ffbf2f", Y: "#fff28a", W: "#fffefd",
    R: "#f43c49", H: "#733828", C: "#acbfe0"
  };
  const tower = [
    ".....G.....",
    "....AAA....",
    "..AAAAAAA..",
    ".AAAAAAAAA.",
    "..AGGGGGA..",
    "..AGGGGGA..",
    "..AGGGGGA..",
    ".AAAAAAAAA.",
    "...WWWWW...",
    "..WWAWWWW..",
    "..RRARRRR..",
    "..RRRRRRR..",
    ".WWWWWAWWW.",
    ".WWWWWAWWW.",
    ".RRRHHHRRR.",
    "RRRRHHHRRRR"
  ];
  const rail = [
    "A.A..A..A.A",
    "ACCCCCCCCCA"
  ];
  const beam = [
    "....YYY",
    "YYYYYYY",
    "....YYY"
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
    const t = frame % 42;
    paint(tower, 0, 0);
    if (t < 28) {
      const x = Math.min(7, 3 + Math.floor(t / 5));
      for (let i = 3; i < 8; i++) {
        if (Math.abs(i - x) <= 1) dot(i, 4, i === x ? "W" : "Y", 1, 2);
      }
    }
    if (t > 16 && t < 36) {
      const length = Math.min(7, 1 + t - 17, 36 - t);
      for (let i = 0; i < length; i++) {
        for (let j = 0; j < 3; j++) dot(9 + i, 3 + j, beam[j][i]);
      }
    }
    paint(rail, 0, 6);
    return canvas;
  };
})();
return lighthouse_8bit;
},
function(){
const pinepeaks_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", B: "#2a56ae", L: "#258ee8",
    D: "#202e63", V: "#154336", N: "#237942"
  };
  const mountains = [
    "......W..........",
    ".....WWW.........",
    "....WWWCW........",
    "...WWLCCBC.W.....",
    "...LLLBBBCWWW....",
    "..LLLBBBBBBCCC...",
    ".LLLBBBBBBBBBBB..",
    "LLLBBBBBBBBBDDDD.",
    "BBBBBDDDDDDDDDDDD",
    "BBDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDD."
  ];
  const forest = [
    "............N....",
    "...........NNV...",
    "..........NNNVV..",
    "...........NNV.V.",
    "...N....N.NNNVVV.",
    "..NNV..NVVNNVVVVV",
    "...NV...NVNNVVVV.",
    ".NNNVV.NNVVVVVVVV",
    "VVVVVVVVVVVVVVVV."
  ];
  const mist = [
    "..WWWWWWCC",
    "CCCCC....."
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
    const breeze = frame % 72 * Math.PI / 36;
    paint(mountains, 0, 3);
    mist.forEach((row, j) => {
      const x = 2 + Math.round(2 * Math.sin(breeze - j));
      for (let i = 0; i < row.length; i++) dot(x + i, 8 + 2 * j, row[i]);
    });
    paint(forest, 0, 5);
    return canvas;
  };
})();
return pinepeaks_8bit;
},
function(){
const managem_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", D: "#202e63", B: "#258ee8",
    C: "#64ceff", L: "#bcf4ff", W: "#fffefd"
  };
  const gem = [
    "......A......",
    ".....AAA.....",
    "....AADAA....",
    "....ADDDA....",
    "...ADDDDDA...",
    "..ADDDDDDDA..",
    ".ADDDDDDDDDA.",
    "ADDDDDDDDDDDA",
    "ADDDDDDDDDDDA",
    ".ADDDDDDDDDA.",
    "..ADDDDDDDA..",
    "...ADDDDDA...",
    "....ADDDA....",
    ".....ADA....."
  ];
  const foot = [
    ".SS.....SS.",
    "..AA...AA..",
    "...AABAA...",
    "..SSBCBSS..",
    "SSAAABAAASS"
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
    const level = 12 - Math.min(10, Math.floor(((t + 22) % 64) * 0.24));
    gem.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const water = level + Math.round(0.6 * Math.sin((i - 6 + t) * Math.PI / 8));
        let ink = row[i];
        if (ink === "D" && j >= water) ink = j === water ? "L" : "C";
        dot(1 + i, j, ink);
      }
    });
    for (let i = 0; i < 4; i++) {
      const y = 11 - Math.floor(((t + 7 * i) % 32) / 3);
      if (y > level + 1 && y >= 5 && y < 11) {
        dot(7 + Math.round(1.4 * Math.sin((i * 23 + t) * Math.PI / 16)), y, "W");
      }
    }
    dot(4, 6, "W", 1, 2);
    paint(foot, 2, 11);
    return canvas;
  };
})();
return managem_8bit;
},
function(){
const padlock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", D: "#251728", A: "#acbfe0",
    C: "#daeaff"
  };
  const body = [
    ".GGGGGGGGGGG.",
    "GGGGGGGGGGGGG",
    "GGGGGDDDGGGGG",
    "GGGGGDDDGGGGG",
    "GGGGGGDGGGGGG",
    "GGGGGDDDGGGGG",
    "GGGGGGGGGGGGG",
    ".GGGGGGGGGGG."
  ];
  const closed = [
    "..CCCCC..",
    ".CCAAAAC.",
    "CA.....AA",
    "AA.....AA",
    "AA.....AA",
    "AA.....AA",
    "AA.....AA",
    "AA.......",
    "AA......."
  ];
  const turning = [
    "....CCCC.",
    "..CCAAAAA",
    ".CA....AA",
    "CA.....AA",
    "AA.....AA",
    "AA.......",
    "AA.......",
    ".AA......",
    ".AA......"
  ];
  const open = [
    "....CCCC..",
    "..CCAAAAA.",
    ".CAA...AA.",
    "CA......AA",
    "AA......AA",
    "AA........",
    ".AA.......",
    ".AA.......",
    "..AA......"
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
    const lift = Math.min(1, Math.max(0, (t - 6) / 5), Math.max(0, (39 - t) / 4));
    const swing = Math.max(0, Math.min(1, (t - 11) / 6, (35 - t) / 6));
    const pose = Math.round(swing * 2);
    paint([closed, turning, open][pose], 3 - pose, 2 - Math.round(2 * lift));
    paint(body, 1, 8);
    dot(3, 9, "Y", 3);
    return canvas;
  };
})();
return padlock_8bit;
}
]);
