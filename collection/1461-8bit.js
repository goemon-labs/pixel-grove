window.pixelBatch("1461-8bit",[
function(){
const orca_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#3c405d", D: "#24203a", W: "#fffef9", K: "#161328",
    C: "#daefff"
  };
  const tail = [
    "BD.....",
    ".BDD...",
    "..DBDDD",
    "..DDDDD",
    ".DD....",
    "DD....."
  ];
  const body = [
    "...D..........",
    "...DB.........",
    "...DBD........",
    "...DBDD.......",
    "..DDDDDBBBD...",
    ".DDBBDDDDDDDD.",
    "DBBDDDWWDDCKDD",
    "DDDDDWDDDDDDDD",
    ".CCCDDDDDDCCW.",
    "..CWWWWWWWWC..",
    "....CCCCCC...."
  ];
  const fin = [
    "..DBD",
    ".DBDD",
    "DBDD.",
    "DD...",
    "D...."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const bob = Math.round(Math.sin(a - 1) * .8);
    const pose = Math.round(3 * Math.sin(a - .37));
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((5 - i) * pose * .124);
        dot(i, j + 6 + bob + dy, row[i]);
      }
    });
    paint(body, 3, 2 + bob);
    bend(fin, 6, 10 + bob, j => (j - .6) * Math.cos(a) * .36);
    return canvas;
  };
})();
return orca_8bit;
},
function(){
const sealion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#5d322a", J: "#874831", O: "#ae6944", T: "#de9860",
    K: "#291929", I: "#ffd391", F: "#fff0c6"
  };
  const tail = [
    "HH.....",
    ".JHHH..",
    "..JHHHH",
    ".JJHHHH",
    "HHH...."
  ];
  const body = [
    ".......JJJO..",
    ".......JJOO..",
    "......JJOOT..",
    "......JJOOT..",
    ".....JJOOTT..",
    "...OOOJOOOH..",
    ".OOOJTOJJH...",
    "OJJJOOJHHH...",
    "JJHJOJHHHHHH.",
    "..JOJ....HHHH",
    ".HJH.........",
    ".HH.........."
  ];
  const head = [
    "...OOO....",
    "..OTTOO...",
    ".JOOOKOO..",
    "OHHOOOITKK",
    ".HJJJOTII.",
    "..JJJOOOO.",
    "...HHH...."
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
    const t = frame % 64;
    paint(tail, 0, 9);
    paint(body, 3, 5);
    const lift = pulse(t, 8, 20, 27, 43);
    const dy = -Math.round(1.2 * lift);
    const tilt = j => (3 - j) * .22 * lift;
    bend(head, 7, 1 + dy, tilt);
    if (t >= 33 && t <= 35) {
      dot(12, 3 + dy, "O");
      dot(11, 4 + dy, "K", 2);
    }
    const twitch = Math.round(.55 * Math.sin(t * Math.PI / 8));
    dot(13, 5 + dy, "I", 2);
    dot(15, 5 + dy + twitch, "F", 2);
    dot(14, 6 + dy, "F", 2);
    return canvas;
  };
})();
return sealion_8bit;
},
function(){
const manatee_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#bbbed0", S: "#8d889d", B: "#585775", C: "#e4e4ef",
    K: "#21172c"
  };
  const fluke = [
    ".ASS...",
    "AASSS..",
    "ASSSSSS",
    "SSSSSSS",
    "BSSSS..",
    ".BBS..."
  ];
  const body = [
    "......AAAA....",
    "....AACCAAA...",
    "..AAAASSSSSA..",
    ".AASSSSSSSSSS.",
    "ASSSSSSSAASSA.",
    "SSSSSSSSSCCCCA",
    "SSSSSSSSSASBSA",
    ".SSSSSSAAABBBA",
    "..AAAAAAAABB..",
    "....BBBBB....."
  ];
  const flipper = [
    "..AS.",
    ".ASSB",
    ".ASSB",
    "ASSB.",
    "BSB..",
    "BB..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const rise = Math.round(1.3 * Math.cos(a));
    const pose = Math.round(3 * Math.sin(a - .49));
    fluke.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 6 + rise + j + Math.round((5 - i) * pose * .094), row[i]);
      }
    });
    paint(body, 3, 3 + rise);
    if (t === 42 || t === 43) dot(12, 7 + rise, "K", 2);
    else dot(13, 6 + rise, "K", 1, 2);
    bend(flipper, 7, 8 + 2 * rise, j => Math.sin(a + .4) * (j - .8) * .36);
    return canvas;
  };
})();
return manatee_8bit;
},
function(){
const sunfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#41446d", S: "#697fa9", A: "#a6ccef", C: "#dcf5fc",
    K: "#21172c", W: "#fffef9"
  };
  const dorsal = [
    ".B.....",
    ".SB....",
    ".SSB...",
    ".BSSB..",
    "BSSSSB.",
    "BBBBBBB"
  ];
  const ventral = [
    "BBBBBB",
    ".BSSB.",
    ".BSS..",
    ".BS...",
    ".B...."
  ];
  const body = [
    "....SSSSS....",
    "..BSSSSSSSS..",
    ".SSBASAAASAA.",
    "..SBAACAAAKAA",
    "SASBCAAASAKAC",
    "SSSBASSAACCCC",
    "..SBAACCCCCCC",
    ".SSBBCCCCCCA.",
    "..BBBAAAAA...",
    ".....SSS....."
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const upper = Math.round(3 * Math.sin(a));
    const lower = Math.round(3 * Math.sin(a + .61));
    bend(dorsal, 5, 0, j => (5 - j) * upper * .11);
    bend(ventral, 5, 12, j => j * lower * .12);
    paint(body, 1, 4);
    const breath = pulse(t % 28, 3, 11, 15, 23);
    dot(13, 10 + Math.round(breath * .92), "A", 2);
    dot(13, 9, "W", 2);
    return canvas;
  };
})();
return sunfish_8bit;
},
function(){
const swordfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#153b84", b: "#0b61bb", c: "#1095ee", d: "#39d9ff",
    K: "#162245", S: "#6888b9", C: "#dbf1ff"
  };
  const tail = [
    "a......",
    ".ab....",
    "..ab...",
    "..abb..",
    "...abb.",
    "...abaa",
    "...ab..",
    "..ab...",
    ".ab....",
    "aa....."
  ];
  const sail = [
    "..a....",
    "..ab...",
    "..acb..",
    "..accb.",
    ".abccc.",
    "aabccba"
  ];
  const body = [
    "....bbba......",
    "..bccddbbb....",
    "abbbcccbKbaaaC",
    "SSSCCCCCCCCC..",
    "..SSSCbaC.....",
    "....abb.......",
    "...a.........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const a = t * Math.PI / 20;
    const beat = Math.cos(a);
    const y = Math.round(Math.sin(a) * .9);
    stretch(tail, 4, 5, .89 + beat * .078, .89 + beat * .1, 4, 9 + y);
    stretch(sail, 4, 5, 1, .86 + .14 * Math.sin(a + .4), 8, 7 + y);
    paint(body, 3, 6 + y);
    return canvas;
  };
})();
return swordfish_8bit;
},
function(){
const seabream_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff5c60", P: "#ff9582", E: "#cf3142", I: "#ffcaad",
    c: "#258ee8", G: "#ffbb32", K: "#2e1525", F: "#fff1d9",
    M: "#831933"
  };
  const tail = [
    "R.....",
    "RP....",
    ".RPP..",
    "..RRE.",
    "..RRRR",
    ".RRRE.",
    "RRE...",
    "R....."
  ];
  const dorsal = [
    "....R.R.R.",
    "..R.RRRRRR",
    ".RRRRRRRRR",
    "RRRRRRRREE",
    ".........R",
    "..........",
    "..........",
    "..........",
    "..ERR.....",
    "..ERREEERR",
    "..E...ERR.",
    "........E."
  ];
  const fish = [
    ".....RRRR.....",
    "...RRPPPPPR...",
    ".RRPPIcPPPPGR.",
    ".RPcPPPPRPGKGR",
    "RPPPPPPPcPRGGR",
    "RIPIIIIIIRRRR.",
    ".IIIIIFFIIFF..",
    "...IFFFFFI....",
    ".....III......"
  ];
  const fin = [
    "...PE",
    ".RRPE",
    "RRRE.",
    "RE..."
  ];
  const jaw = [
    "III"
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
    const t = frame % 44;
    const a = t * Math.PI / 22;
    const beat = Math.cos(2 * a);
    stretch(tail, 4, 4, .88 + beat * .12, 1, 4, 9 + Math.round(.7 * Math.sin(2 * a)));
    paint(dorsal, 4, 2);
    paint(fish, 3, 4);
    const open = Math.round(.75 * pulse(t, 9, 15, 19, 26));
    paint(jaw, 13 - open, 10 + open);
    dot(12, 10, "I");
    dot(13, 9, "M", 3);
    dot(13, 10, open ? "M" : "I", 2);
    dot(15, 8, "P", 2);
    bend(fin, 6, 8, j => (j - .5) * .41 * Math.sin(a));
    return canvas;
  };
})();
return seabream_8bit;
},
function(){
const salmon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#226574", Q: "#183346", S: "#6e93a2", A: "#b4c6ce",
    X: "#71c6bc", K: "#21172c", P: "#db817e", p: "#ffb5a0",
    C: "#daefff", B: "#515778", W: "#fffef9"
  };
  const tail = [
    "ZQ....",
    ".ZZZ..",
    ".ZSAZ.",
    ".AAAAZ",
    ".SSSZ.",
    ".ZZZ..",
    "ZZ...."
  ];
  const fish = [
    "......Z.......",
    "....ZZZ.......",
    ".Z..ZZZZ......",
    ".ZZZXXZXXXZZ..",
    "ZXKXXKXXKAAAAZ",
    "AAAPPPPPppAKAA",
    "APPpppppAAAACA",
    ".CCCCCABCCCWW.",
    ".SSS..SSBB....",
    "..Q..........."
  ];
  const cover = [
    ".AB",
    "AAB",
    ".AB"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const beat = Math.sin(a * 2);
    const dy = Math.round(Math.cos(a));
    stretch(tail, 4, 3, .9 + beat * .16, .91 + .1 * Math.cos(a * 2), 4, 8 + dy + Math.round(.68 * beat));
    paint(fish, 3, 3 + dy);
    const flow = .5 - Math.cos(a * 2) * .5;
    stretch(cover, 2, 0, 1 + flow * .35, 1, 12 - Math.round(flow), 7 + dy);
    return canvas;
  };
})();
return salmon_8bit;
},
function(){
const catfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#55414a", S: "#84656a", D: "#2e2431", A: "#b69482",
    K: "#291929", T: "#f29c4f", C: "#edd3b4"
  };
  const tail = [
    ".BB........",
    "BSSB.......",
    "BSSBB......",
    ".DBSSB.....",
    "..DBBBBBDDD",
    "...DBBBBBBD",
    "....DSSSSSS",
    ".....DDSSSS",
    ".......DDDD"
  ];
  const body = [
    "....BB.......",
    "...BBBSBBBB..",
    "..BBSAAAASSSB",
    ".BSSSSBBBKBTB",
    "DBBBBBBBBKBDD",
    ".DBDSBDCCCCCA",
    "..DDD..DDDD.."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const pose = Math.round(3 * Math.sin(a));
    const tuck = Math.round(pose / 3);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const offset = Math.round(pose * Math.max(0, 7 - i) * .076);
        dot(1 + i + tuck, 3 + j + offset, row[i]);
      }
    });
    paint(body, 3, 5);
    const wave = Math.sin(2 * a);
    line(10, 10, 7, 11, "A");
    line(7, 11, 5, 13, "A");
    line(5, 13, 5 + Math.round(wave), 15, "D");
    line(13, 10, 15, 9, "A");
    line(15, 9, 16, 7 + Math.round(.7 * Math.sin(a)), "D");
    const y = 11 + Math.round(.62 * wave);
    const tip = 15 + Math.round(.69 * Math.sin(a + .4));
    line(11, 10, 13, y, "A");
    line(13, y, tip, y + 2, "B");
    return canvas;
  };
})();
return catfish_8bit;
},
function(){
const scallop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#eb5b40", T: "#ff8960", I: "#ffbe87", P: "#ff8980",
    H: "#752235", F: "#ffeed0"
  };
  const hinge = [
    ".OOOOOOOOOOO.",
    "OOOOOOTOOOOOO",
    "OO...III...OO",
    ".....OOO....."
  ];
  const back = [
    ".......PPP.......",
    "....PPPHHHPPP....",
    "..PPHHHHHHHHHPP..",
    ".PHHHHHHHHHHHHHP.",
    ".PHHHHHHHHHHHHHP.",
    "PHHHHHHHHHHHHHHHP",
    "PHHHHHHHHHHHHHHHP",
    ".PHHHHHHHHHHHHHP.",
    ".PHHHHHHHHHHHHHP.",
    "..PHHHHHHHHHHHP..",
    "...PHHHHHHHHHP...",
    "....PHHHHHHHP....",
    ".....PHHHHHP.....",
    "......PPPPP......"
  ];
  const face = [
    ".......IFI.......",
    "....FITIFITIF....",
    "..IFTIITITIITFI..",
    ".FITIIITITIIITIF.",
    ".IITIIITITIIITII.",
    "FITIITITITITIITIF",
    "TIITITITITITITIIT",
    ".TITITITITITITIT.",
    "FIITIITITITIITIIF",
    ".TIITITITITITIIT.",
    "..TIITITITITIIT..",
    "....TTTITITTT....",
    ".....TTITITT.....",
    ".......TTT......."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const open = pulse(t, 5, 18, 25, 33) + .39 * pulse(t, 33, 37, 38, 42);
    paint(hinge, 2, 12);
    paint(back, 0, 1);
    stretch(face, 8, 13, 1, .98 - open * .17, 8, 14);
    return canvas;
  };
})();
return scallop_8bit;
},
function(){
const conch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd18e", F: "#fff3bc", T: "#e9a656", J: "#9c5525",
    O: "#c47e3b", P: "#ffa891", E: "#de5f57", M: "#923039"
  };
  const shell = [
    "II..............",
    "IFFTT...........",
    "IFJJJII.........",
    ".TJFIIFIT.......",
    ".TIITJJJTTII....",
    "..TJJFIIFIIIIT..",
    "..IIFIIJJOOTTIT.",
    "...FFJOTTIIIITTT",
    "...IJTIFFIIITTTT",
    "....IIFIIOOTTTTT",
    "....TIIOOOOTTTTT",
    ".....TOOOOTTJJJJ",
    "......TTTJJJJJJJ",
    "........JJJJJJJJ",
    ".............JJ."
  ];
  const opening = [
    ".....FFFF.",
    "...FFPPPPF",
    "..FFPEEEPF",
    ".FFPEMMMEP",
    ".FPEEMMEEP",
    "FFPEEEEPFF",
    ".FFPPPFFFF",
    "....JJJJFF",
    "........JF"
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
    const t = frame % 60;
    const swing = Math.sin(t * Math.PI / 30);
    const shift = y => (13 - y) * .073 * swing;
    bend(shell, 1, 1, shift);
    bend(opening, 7, 7, j => shift(6 + j));
    const d = Math.round(.87 * swing);
    dot(13 + d, 11 - d, "I", 2);
    return canvas;
  };
})();
return conch_8bit;
}
]);
