window.pixelBatch("501-8bit",[
function(){
const fencer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", C: "#daeaff", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", B: "#59587b", E: "#bf1c39", a: "#202e63",
    b: "#2a56ae", R: "#f43c49"
  };
  const rear = [
    "...AA",
    "..AAA",
    ".AAW.",
    ".SS..",
    "BBS..",
    "BBB.."
  ];
  const lead = [
    "WWW..",
    ".AAW.",
    "..AW.",
    "..AA.",
    "..BEE"
  ];
  const coat = [
    "...WWWW..",
    "..WWaaaa.",
    "..Waabbba",
    "..WaAbaaa",
    "..Waaaaaa",
    "...Waaaa.",
    ".AARRRR..",
    "AAAWWW...",
    "A.WWWA...",
    "..AAAW...",
    "...AAAA.."
  ];
  const hand = [
    "....SSA",
    "WWWWBCA",
    ".AAAASS"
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
    const beat = (frame + 17) % 48;
    const thrust = Math.max(0, Math.min(1, (beat - 12) / 5, (35 - beat) / 11));
    const x = Math.round(2 * thrust), y = Math.round(thrust);
    paint(rear, 0, 10);
    paint(lead, 5 + x, 11);
    coat.forEach((row, j) => paint([row], Math.round(thrust * (13 - j) / 7), y + j));
    for (let i = 0; i < 6; i++) {
      dot(9 + x + i, 8 + y - Math.round(i * .5 * (1 - thrust)), i === 5 ? "C" : "S");
    }
    paint(hand, 3 + x, 7 + y);
    if (beat >= 17 && beat <= 22) {
      dot(14, 9, "n", 3);
      dot(15, 8, "n", 1, 3);
    }
    return canvas;
  };
})();
return fencer_8bit;
},
function(){
const florabbit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", u: "#ffcedc", r: "#de4180", G: "#ffbf2f",
    Y: "#fff28a", X: "#3bd7bf", z: "#9cffe7", K: "#251728",
    W: "#fffefd", m: "#981859", Z: "#10959a", U: "#4db349",
    N: "#237942", L: "#adec55"
  };
  const bunny = [
    ".......pp.",
    ".rr...pup.",
    ".pup..pup.",
    "..pup.pr..",
    "..rrGYrr..",
    "..XzXXzXX.",
    ".XXXKWWWKX",
    ".XXWKWWmWp",
    ".XXXpWWWW.",
    "XXXXXXWW..",
    "zzXXWWWX..",
    ".ZXXW.zzX.",
    ".ZZ...ZZ.."
  ];
  const tail = [
    ".UN.....",
    "N..N....",
    "U.N....U",
    ".N...UN.",
    "..NUU..."
  ];
  const near = [
    "LLLU...",
    ".ULLLU.",
    "..NUULU",
    "...NNUU"
  ];
  const far = [
    "...LU",
    ".LLU.",
    "UUU..",
    "NN..."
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
    const a = (t + 10) * Math.PI / 24;
    const y = 1 + Math.round(Math.sin(a));
    const flap = Math.cos(a * 2);
    const wing = (rows, x) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round(Math.abs(i + x - (x ? 11 : 6)) * flap * .48);
        dot(x + i, y + 6 + j - lift, row[i]);
      }
    });
    wing(far, 11);
    paint(tail, 0, y + 8 - Math.round(Math.sin(a - 1)));
    paint(bunny, 4, y);
    wing(near, 0);
    if (t >= 5 && t < 42) {
      const age = t - 5;
      const x = Math.round(4 - age / 24 + Math.cos(a * 2));
      const py = 3 + Math.round(age * .31);
      dot(x, py, "p");
      dot(x + Math.round(Math.cos(2 * a)), py + Math.round(Math.sin(2 * a)), "u");
    }
    return canvas;
  };
})();
return florabbit_8bit;
},
function(){
const rhino_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", A: "#acbfe0", S: "#8893b6",
    B: "#59587b", D: "#453049", p: "#ff90b5", F: "#fff2ce",
    K: "#251728", I: "#ffdf9e", P: "#ff8980"
  };
  const calf = [
    "...AAA.....",
    "..AAAAAS...",
    ".SAAAAAAS..",
    ".SSSSSSSSSS",
    "BSSSSSSSSSS",
    "BSSSSSSSSSS",
    "D.SSSBBBBSS",
    "..SS.BB..SS",
    "..AA.BB..SS"
  ];
  const head = [
    "S..........",
    "SpS..C...W.",
    ".SSAAC..FW.",
    ".AAAAC.FFW.",
    "SAAKSAFFI..",
    "SSAASCCCASS",
    ".SSPPAAASD.",
    "..BBAAAAAS.",
    "....BBBB..."
  ];
  const paw = [
    "SS.",
    "SSS",
    ".AA",
    ".AC"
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
    const k = (frame + 8) % 54;
    const scrape = k < 26 ? Math.sin(k * Math.PI / 6) : 0;
    const snort = Math.max(0, 1 - Math.abs(k - 32) / 7);
    paint(calf, 0, 5);
    paint(paw, 6 - Math.round(scrape), 10 + Math.min(0, Math.round(scrape)));
    paint(head, 4, 2 - Math.round(snort));
    for (let i = 0; i < 2; i++) {
      const age = k - 30 - i * 3;
      if (age < 0 || age >= 9) continue;
      const x = 13 + Math.round(age / 4) - i;
      const y = 6 + i * 2 + Math.round(age / 3) * (i ? 1 : -1);
      dot(x, y, "W");
      dot(x - 1, y, "C");
    }
    return canvas;
  };
})();
return rhino_8bit;
},
function(){
const chakram_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", G: "#ffbf2f", P: "#ff8980",
    E: "#bf1c39", C: "#daeaff"
  };
  const rim = [
    ".....CCCCC.....",
    "...CCGGGGGCC...",
    "..CGG.....GGC..",
    ".CG.........GC.",
    ".CG.........GC.",
    "CG...........GC",
    "CG...........GC",
    "CG...........GC",
    "CG...........GC",
    "CG...........GC",
    ".CG.........GC.",
    ".CG.........GC.",
    "..CGG.....GGC..",
    "...CCGGGGGCC...",
    ".....CCCCC....."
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

  const flame = [
    "..PGG..",
    "..PRRR.",
    "..RGGRE",
    "....RE."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = (frame % 48) * Math.PI / 24;
    paint(rim, 0, 0);
    for (let i = 0; i < 3; i++) {
      const angle = a + i * 2 * Math.PI / 3;
      const c = Math.cos(angle), s = Math.sin(angle);
      for (let v = -5; v <= 5; v++) {
        for (let u = -5; u <= 5; u++) {
          const x = 3 + Math.round(u * c + v * s);
          const y = 5 + Math.round(v * c - u * s);
          const ink = flame[y]?.[x];
          if (ink) dot(7 + u, 7 + v, ink);
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      const theta = a + Math.PI * i - .8;
      const x = 7 + Math.round(6 * Math.sin(theta));
      const y = 7 - Math.round(6 * Math.cos(theta));
      dot(x - 1, y, "W", 3);
      dot(x, y - 1, "W", 1, 3);
      if (Math.sin(3 * a) > .5) dot(x + 1, y + 1, "W");
    }
    return canvas;
  };
})();
return chakram_8bit;
},
function(){
const gyoza_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", J: "#aa5128", C: "#daeaff", I: "#ffdf9e",
    T: "#ea9647", c: "#258ee8", b: "#2a56ae", F: "#fff2ce",
    H: "#733828"
  };
  const plate = [
    "....CCCCCCCC....",
    "..CCIIIIIIIICC..",
    ".CIIIIIITTTTIIC.",
    "cITTTTTTTTTTTTIc",
    "cCIIIIIIIIIIIICc",
    ".bcCCCCCCCCCCcb.",
    "..bbbccccccbbb..",
    ".....bbbbbb....."
  ];
  const crisps = [
    "..FFFIF...",
    ".FFIFFIF..",
    "FFTTTTTOI.",
    ".OJJJJJIFF",
    "..FFFIFFIF",
    "..ITTTTTTO",
    "...OOOOOO."
  ];
  const bite = [
    "......T..",
    ".....H..T",
    "....H..T.",
    "...H..T..",
    "..FFIFT..",
    ".FIFFIIF.",
    "ITTTOTTO.",
    ".JJJJO..."
  ];
  const high = [
    "......H..",
    ".....H..T",
    "....H..T.",
    "...H..T..",
    "..FFIFFI.",
    ".FIFFITT.",
    "ITTTOOO..",
    ".JJJ....."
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
    const k = (frame + 26) % 60;
    const lift = Math.max(0, Math.min(1, (k - 8) / 16, (56 - k) / 15));
    paint(plate, 0, 8);
    if (lift > .3) {
      dot(12, 9, "O");
      dot(11, 10, "J", 2);
      dot(12, 11, "J");
    }
    paint(crisps, 1, 6);
    paint(lift > .6 ? high : bite, 6 + Math.round(lift), 5 - Math.round(5 * lift));
    if (k >= 14 && k < 24) {
      const j = k - 14;
      dot(11 + Math.round(j / 5), 8 + Math.round(j * j / 28), "O");
    }
    return canvas;
  };
})();
return gyoza_8bit;
},
function(){
const snowmobile_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", W: "#fffefd", b: "#2a56ae",
    d: "#64ceff", D: "#453049", n: "#bcf4ff", R: "#f43c49",
    E: "#bf1c39", Y: "#fff28a", B: "#59587b", C: "#daeaff",
    F: "#fff2ce", M: "#7e1933"
  };
  const sled = [
    ".......bd......",
    ".....DDbnd.....",
    "......D.bnd....",
    ".......RRRR....",
    "..DDDDERRRRY...",
    "BBDDEERRCCRYF..",
    "ERRRCCCCRRRREE.",
    ".EMMMMMMMMMMD..",
    "...........S...",
    "..........DS..D",
    ".........DDDDD."
  ];
  const track = [
    ".DDDDDDDD",
    "DBSBBBSBD",
    ".DBBBBBD.",
    "..DDDDD.."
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
    const jump = Math.sin(t * Math.PI / 18) ** 4;
    paint(track, 1, 11);
    for (let i = 0; i < 5; i++) dot(8 - Math.round((t + i * 4) % 20 / 4), 14, "S");
    sled.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = 4 + j - Math.round(Math.max(0, i - 2) * jump * .25);
        dot(i + 1, y, row[i]);
      }
    });
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 4) % 12;
      const y = 13 - Math.round(Math.sin(age * Math.PI / 12) * (2 + .5 * i));
      const x = 3 - Math.round(age / 4);
      dot(x, y, "A");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return snowmobile_8bit;
},
function(){
const pitcherplant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    z: "#9cffe7", n: "#bcf4ff", d: "#64ceff", W: "#fffefd",
    N: "#237942", U: "#4db349", L: "#adec55", G: "#ffbf2f",
    H: "#733828", R: "#f43c49", T: "#ea9647", E: "#bf1c39",
    P: "#ff8980", M: "#7e1933"
  };
  const vine = [
    ".......NUU......",
    ".UUU..NULU......",
    "...NN.NNN.......",
    ".....N.N........",
    "...UUUNN........",
    "..ULUUN..LGGGL..",
    "..ULUN.LLHHHHHL.",
    ".NLUN..GHHHHHHHG",
    ".UNN....LGGGGGL.",
    ".UN.....RTGRRRE.",
    "NN.....ETRGRRRE.",
    ".......RPRRGRRE.",
    ".......RTRRGRE..",
    ".......ERRRGRM..",
    "........ERRRM...",
    ".........MM....."
  ];
  const cap = [
    "...ULLU.",
    ".UNUUUUN",
    "NNNNNNNN"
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
    const tip = Math.max(0, Math.min(1, (k - 22) / 9, (48 - k) / 12));
    paint(vine, 0, 0);
    cap.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(7 + i, 2 + j + Math.round(i * tip * .33), row[i]);
    });
    if (k < 38) {
      const x = 11 + Math.round(tip);
      const y = k < 9 ? Math.max(0, k - 8) : k < 32 ? 1 + Math.round(tip * 2) : 3 + Math.round((k - 31) ** 2 / 13);
      dot(x, y, "d", 2);
      if (y > 0) dot(x, y - 1, "n");
      if (k >= 9) {
        dot(x, y, "W");
        dot(x, y + 1, "d");
      }
    } else if (k < 46) {
      const d = k - 37;
      dot(12 - Math.round(d / 3), 7, "z", 1 + Math.round(d / 3));
      dot(12 - Math.round(d / 2), 6 - Math.round(Math.sin(d * Math.PI / 8)), "n");
    }
    return canvas;
  };
})();
return pitcherplant_8bit;
},
function(){
const abacus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", I: "#ffdf9e", T: "#ea9647",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bead(x, y) {
    dot(x, y, "Y");
    dot(x - 1, y + 1, "O", 3);
    dot(x - 1, y + 1, "G", 2);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 16) % 72;
    dot(0, 1, "J", 1, 14);
    dot(16, 1, "J", 1, 14);
    dot(1, 1, "T", 15);
    dot(0, 15, "H", 17);
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 3;
      dot(x, 2, "I", 1, 13);
      const lift = Math.max(0, Math.min(1, (k - 5 * i) / 3, (66 - k - i * 2) / 4));
      const upper = i === 2 ? Math.max(0, Math.min(1, (k - 28) / 4, (55 - k) / 4)) : 0;
      bead(x, 2 + Math.round(2 * upper));
      for (let j = 0; j < 3; j++) {
        const y = 9 + 2 * j - (j <= i % 3 ? Math.round(2 * lift) : 0);
        bead(x, y);
      }
    }
    dot(0, 6, "H", 17);
    return canvas;
  };
})();
return abacus_8bit;
},
function(){
const frostlock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", d: "#64ceff", c: "#258ee8", b: "#2a56ae",
    n: "#bcf4ff", W: "#fffefd", T: "#ea9647", H: "#733828",
    O: "#ca7026", J: "#aa5128", G: "#ffbf2f", Y: "#fff28a"
  };
  const fist = [
    "......TT.....",
    "....TTHOHTT..",
    "...HOHOOHOHJT",
    "...HOHOOHOHOH",
    ".GGHOOOOHHHOH",
    "GGGGHOHTTTOJH",
    "GYGGHOHOOOHH.",
    "GGGGHOOOOJJ..",
    "GOOGJHJJJJ...",
    "GOOGHHHH.....",
    ".HHH........."
  ];
  const ice = [
    ".......nn.......",
    ".....nnnddd.....",
    "...nWWdddddnn...",
    "..WnndddcddWnn..",
    "..nddddddddddWn.",
    ".nddcccddccdddn.",
    ".ndddddddcdddddc",
    "ncdddddddddddddc",
    "bddddddddcdddddc",
    "bcdccdddddddddcb",
    "bcddddccdddddccb",
    ".bbcccddddddccb.",
    ".bbbddnnnndcbb..",
    "..bbbnnnnnnbb...",
    ".....bbbbbb....."
  ];
  const crack = [
    "......a",
    ".....a.",
    "....a..",
    "...Wa..",
    "...Wa..",
    "....a..",
    "....a..",
    "...aa..",
    "..a....",
    ".a.....",
    "a......"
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
    paint(fist, 1, 3);
    if (k < 39) {
      const start = Math.max(0, 16 - Math.floor(k * .62));
      for (let y = start; y < ice.length; y++) {
        for (let x = 0; x < ice[y].length; x++) {
          const color = ice[y][x];
          const glove = fist[y - 3]?.[x - 1];
          if (glove && glove !== "." && x > 2 && x < 13 && y > 3 && y < 12 && "cd".includes(color)) {
            dot(x, y, "HJ".includes(glove) ? "b" : "OT".includes(glove) ? "c" : "n");
          } else dot(x, y, color);
        }
      }
      if (k >= 30) paint(crack, 4, 2);
    } else if (k < 52) {
      const age = k - 39;
      const r = 3.5 + age / 4;
      for (let i = 0; i < 6; i++) {
        const a = (i + .25) * Math.PI / 3;
        const x = Math.round(7.5 + r * Math.cos(a));
        const y = Math.round(7.5 + r * Math.sin(a) - age * (1 - age * .08) / 3);
        dot(x, y, "d");
        dot(x + Math.round(Math.cos(a + age * .39)), y + Math.round(Math.sin(a + age * .39)), "n");
      }
    }
    return canvas;
  };
})();
return frostlock_8bit;
},
function(){
const pushpinboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ca7026", J: "#aa5128", T: "#ea9647",
    n: "#bcf4ff", c: "#258ee8", p: "#ff90b5", Y: "#fff28a",
    u: "#ffcedc", d: "#64ceff", E: "#bf1c39", F: "#fff2ce",
    I: "#ffdf9e", R: "#f43c49", P: "#ff8980", S: "#8893b6"
  };
  const board = [
    ".OOOOOOOOOOOOOO.",
    "OJTTTTTTTTTTTTJO",
    "OTTTTTTTTnncnnTO",
    "OTTTTppppnnnnnTO",
    "OTpppYppuunnnnTO",
    "OTpuuuuuuunnndTO",
    "OTpuuuuuuTddddTO",
    "OTTpuuuuuTTTTTTO",
    "OTTppppppTTTTTTO",
    "OJTTTTTTTTTTTTJO",
    ".JJJJJJJJJJJJJJ."
  ];
  const memo = [
    "FFFFFFF",
    "YYYYYYY",
    "YYYYYYY",
    "YYYYYYY",
    "YYYYYYY",
    "YYYYYYY",
    "OOOOOOO"
  ];
  const curl = [
    "IIW",
    "IWO",
    "WOO"
  ];
  const pin = [
    ".RR.",
    "RPRR",
    "REEE",
    ".S.."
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
    const k = (frame + 25) % 48;
    paint(board, 0, 4);
    if (k >= 4) {
      const enter = Math.max(0, (13 - k) / 9, (k - 43) / 5);
      const x = 5 - Math.round(2 * enter);
      const y = 6 - Math.round(5 * enter);
      memo.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          dot(x + i + Math.round(j * .16 * enter), y + j - Math.round(i * .16 * enter), row[i]);
        }
      });
      if (k >= 26 && k < 40) paint(curl, 9, 10);
    }
    if (k >= 14 && k < 43) {
      const drop = Math.max(0, 19 - k, k - 39);
      paint(pin, 7 + Math.round(drop / 3), 4 - Math.round(.8 * drop));
      if (k === 20 || k === 21) {
        dot(6, 7, "W", 3);
        dot(7, 6, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return pushpinboard_8bit;
}
]);
