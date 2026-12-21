window.pixelBatch("1111-8bit",[
function(){
const seagull_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453043", S: "#7c8da8", W: "#fffefa", K: "#291a2b",
    G: "#ffbf2f", A: "#abbed9", C: "#dfe9f8"
  };
  const far = [
    ".....D",
    "....DD",
    "...DDS",
    "..DDSS",
    ".SSSS.",
    ".SSS..",
    "SSS..."
  ];
  const gull = [
    "..........WWW....",
    ".........WWWWW...",
    "........WWWKWWGG.",
    "AAWWWWWWWWWWWWGGG",
    ".AACCCCCWWWWW....",
    "..AAWWWWWWWW.....",
    ".....AWWWW......."
  ];
  const up = [
    "D.......",
    "DD......",
    "DDDA....",
    ".DDAAC..",
    ".DAAACC.",
    "..AAACCC",
    "....AACC",
    "......AC"
  ];
  const flat = [
    "DDDAAAAAA",
    ".DDDACCCC",
    ".....AAA."
  ];
  const down = [
    ".....ACC",
    "...AACCC",
    "..DAACC.",
    ".DDAAA..",
    "DDDA....",
    "DD......",
    "D......."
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
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const spread = Math.cos(phase);
    const dy = Math.round(.7 * Math.sin(phase + .5));
    if (spread >= 0) stretch(far, 0, 6, 1, Math.max(.25, spread), 7, 7 + dy);
    else stretch(down, 6, 0, .73, Math.max(.17, -spread * .9), 12, 8 + dy);
    paint(gull, 0, 5 + dy);
    if (Math.abs(spread) < .28) paint(flat, 0, 8 + dy);
    else if (spread > 0) stretch(up, 7, 7, 1, spread, 8, 8 + dy);
    else stretch(down, 6, 0, 1, -spread, 8, 8 + dy);
    return canvas;
  };
})();
return seagull_8bit;
},
function(){
const heron_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#322838", G: "#ffbf2f", W: "#fffefa", C: "#deebf8",
    A: "#abbcd6", S: "#9993ae", K: "#291a2b"
  };
  const legs = [
    "...D.D...",
    "..D...D..",
    ".D....D..",
    ".D....D..",
    "..D....D.",
    "..D....D.",
    "..D....D.",
    ".GGG..GGG"
  ];
  const plume = [
    "....WWWWW..",
    "..WWWWWWWW.",
    ".WCCCCCCWWW",
    "AAACCCAAAC.",
    "....SSSAA.."
  ];
  const neck = [
    "...WW",
    "..WW.",
    ".CW..",
    ".CW..",
    "..WW.",
    "...WW",
    "...CW",
    "..CCW"
  ];
  const head = [
    "....WWW....",
    "..WWWKWW...",
    "SSWWWWGGGGG"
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
    const t = frame % 64;
    const peer = pulse(t, 8, 23, 36, 53);
    const x = Math.round(peer), y = -Math.round(peer);
    paint(legs, 2, 9);
    paint(plume, 0, 8);
    stretch(neck, 2, 6, 1, 1 + .16 * peer, 8, 9);
    paint(head, 5 + x, 1 + y);
    if ((t > 25 && t < 29) || t === 50) dot(9 + x, 2 + y, "D", 2);
    return canvas;
  };
})();
return heron_8bit;
},
function(){
const woodpecker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d58a4e", D: "#31293e", W: "#fffefa", A: "#bbbdd7",
    R: "#ff3032", B: "#544f6b", K: "#291a2b"
  };
  const grip = [
    "..O..O..",
    ".O...O..",
    ".OOO.OOO",
    "O...O..."
  ];
  const body = [
    "......DDWWW.",
    ".....DDDDWWW",
    "....DDWDDWWW",
    "....DWWDWWW.",
    "...DDDDWWWW.",
    "...DWDDWWW..",
    "..DDDDWWWA..",
    "..DDDARRA...",
    "..DDR.......",
    ".DD.........",
    "DD..........",
    "D..........."
  ];
  const head = [
    "...RRRRR......",
    "..RRRRRRR.....",
    "RRRDDWWWW.....",
    "..DDWWKWWDBBBB",
    "..DWWWWWD.....",
    "..DDDDDD......"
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
    const t = frame % 48;
    const peck = pulse(t, 6, 9, 10, 16) + pulse(t, 16, 19, 20, 28);
    const windup = pulse(t, 0, 4, 5, 7);
    const x = Math.round(1.4 * peck - .8 * windup);
    paint(grip, 5, 12);
    bend(body, 0, 5, j => x * Math.max(0, 5 - j) / 6);
    paint(head, 2 + x, 1 + Math.round(peck));
    return canvas;
  };
})();
return woodpecker_8bit;
},
function(){
const lizard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#24783c", U: "#55b835", L: "#a3e638", Y: "#fff291",
    K: "#251728", P: "#ff8980", R: "#f43c49"
  };
  const legs = [
    "..N...N.N",
    "NNN...NN.",
    "..N...N..",
    "...N..N..",
    "...NNNNN."
  ];
  const tail = [
    ".NNN.....",
    "NN.U.....",
    "...UN...N",
    "....UUUUN",
    ".....NN.."
  ];
  const body = [
    "...LLLLL..",
    "..LUUUULU.",
    ".NUUUUUUUL",
    ".UULLLLLLN",
    "..N....N..",
    ".N.....NUU",
    "UUU....N.N"
  ];
  const face = [
    ".LLL..",
    "UYKYU.",
    "UYKYUU",
    ".UUUU.",
    "..YY.."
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
    const t = frame % 42;
    const taste = pulse(t, 7, 10, 12, 15) + pulse(t, 16, 19, 20, 23);
    bend(tail, 1, 5, j => Math.sin(t * Math.PI / 21) * Math.max(0, 4 - j) * .25);
    paint(legs, 4, 3);
    paint(body, 4, 6);
    paint(face, 9, 4);
    if (taste) {
      const x = 13 + Math.round(2 * taste);
      dot(13, 7, "P", x - 12);
      dot(x + 1, 6, "R");
      dot(x + 1, 8, "R");
    }
    return canvas;
  };
})();
return lizard_8bit;
},
function(){
const shark_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#76bbe2", S: "#4278ab", B: "#314475", C: "#bcdef9",
    K: "#1c1933", W: "#f4fdff", M: "#7e1933", R: "#f43c49"
  };
  const fork = [
    "A.....",
    "SA....",
    ".SSA..",
    ".SSSB.",
    "..SSSB",
    ".BBCB.",
    "BB....",
    "B....."
  ];
  const fins = [
    ".A....",
    ".SA...",
    ".SSA..",
    "SSSSA.",
    "SSSSSB",
    "......",
    "......",
    "......",
    "...BB.",
    "....BB"
  ];
  const body = [
    ".....AAAA.....",
    "..AASSSSSSSA..",
    ".ASSSSSSSSKSSA",
    "SSSSSSSSSSKSSS",
    "SCCCCCCWWWWWW.",
    "..WWWW........"
  ];
  const jaw = [
    "SMMMMMMM",
    "SRRRRRR.",
    ".CWWWW.."
  ];
  const flipper = [
    "..SSB",
    ".SSB.",
    "SSB..",
    "SB..."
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
    const t = frame % 36;
    const beat = Math.sin(t * Math.PI / 9);
    const bite = pulse(t, 8, 15, 19, 28);
    const flex = 1 - .19 * (1 - Math.cos(t * Math.PI / 9)) / 2;
    stretch(fork, 4, 4, flex, 1, 4, 8 + Math.round(beat));
    paint(fins, 6, 2);
    paint(jaw, 9 - Math.round(bite), 8 + Math.round(2 * bite));
    paint(body, 3, 5);
    if (bite > .5) {
      dot(11, 10, "W");
      dot(13, 10, "W");
    }
    paint(flipper, 5, 9);
    return canvas;
  };
})();
return shark_8bit;
},
function(){
const tuna_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#346ba2", B: "#203772", G: "#ffcc29", K: "#16142d",
    C: "#badff1", A: "#7fb4dd", W: "#f4fffb"
  };
  const tail = [
    "S.....",
    "BS....",
    ".BS...",
    "..BS..",
    "..BSS.",
    "...BBS",
    "..BSS.",
    ".BBS..",
    ".BS...",
    "BS....",
    "B....."
  ];
  const fish = [
    ".......B......",
    "....B.BB......",
    "..G.BBBBBB....",
    ".GBBBBBBBBBB..",
    ".BSSSSSSSSKBB.",
    "SSCCCCCCCAKCCW",
    ".CCWWWWWWWWWW.",
    ".G.BCCWWWWC...",
    "..G.BB..B.....",
    "....B........."
  ];
  const fin = [
    "...SS",
    ".SSS.",
    "SB..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const a = Math.sin(t * Math.PI / 6);
    const reach = 1 - .26 * (1 - Math.cos(t * Math.PI / 6)) / 2;
    stretch(tail, 4, 5, reach, 1, 4, 8 + Math.round(.75 * a));
    paint(fish, 3, 3);
    bend(fin, 6, 8 + Math.round(.58 * a), j => (j - .5) * Math.sin(t * Math.PI / 12) * .56);
    return canvas;
  };
})();
return tuna_8bit;
},
function(){
const carp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#6d3327",
    O: "#c46727", J: "#9a4623", T: "#e69937", I: "#fed177",
    F: "#ffefb4", K: "#291929", j: "#492338"
  };
  const tail = [
    "OJ....",
    "OTO...",
    ".OTO..",
    ".OOTJ.",
    "..TOOJ",
    ".OOTJ.",
    ".OTO..",
    "OTO...",
    "OJ...."
  ];
  const fish = [
    "......J......",
    "...JJJJJ.....",
    "..OOOTOOO....",
    ".OTIITITIIIT.",
    "OTTOJTTJIIFKT",
    "JOTIITJTIIFKT",
    ".OTJTTTIITTT.",
    "..IIIIIIII...",
    "....OOJO.....",
    "....J........"
  ];
  const fin = [
    "...TT",
    ".JTTO",
    ".JOO.",
    "JJ..."
  ];
  const lip = [
    "...TT",
    "..HT.",
    ".H...",
    "H...."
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
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 12);
    const gape = pulse(t, 3, 12, 15, 23) + pulse(t, 26, 34, 36, 44);
    bend(tail, 1, 4 + Math.round(.76 * wave), j => (j - 4) * wave * .25);
    paint(fish, 3, 3);
    paint(fin, 7, 9);
    dot(13, 9 + Math.round(gape), "O", 3);
    if (gape > .4) dot(15, 9, "j", 2);
    paint(lip, 12, 9 - Math.round(gape));
    return canvas;
  };
})();
return carp_8bit;
},
function(){
const squid_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dedffc", A: "#a5a9db", W: "#fffef4", K: "#291c36",
    P: "#ff98ad"
  };
  const longArms = [
    ".....C..C",
    "....C...A",
    "...C...C.",
    "..CC...C.",
    ".C....C..",
    "WW..CC...",
    "...WW...."
  ];
  const arms = [
    "...WWACACC.",
    ".AWC.CW..C.",
    "AW..CW...AW",
    "...AC..CW.A",
    "..WC..AW..."
  ];
  const mantle = [
    "..........W.",
    ".......AWWW.",
    "....CCCWWWWC",
    "...CWWWWWWWC",
    "...AWWWWWWWC",
    "..WWWWWWWWAC",
    ".WWWWKKCCCAA",
    "WWWWKWKACCCA",
    "WPWWKKWAAA..",
    ".AWWWWCA....",
    "..AAAA......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 48;
    const jet = pulse(t, 3, 11, 12, 30);
    const drift = pulse(t, 5, 15, 21, 43);
    const x = Math.round(jet), y = -Math.round(jet);
    bend(longArms, 1 + x, 9 + y + Math.round(drift), j => -Math.sin(j * .76 - t * Math.PI / 12) * j * .155 - drift);
    bend(arms, 1 + x, 10 + y, j => .17 * j * Math.sin(t * Math.PI / 12 - j * .75));
    stretch(mantle, 4, 8, 1 - .09 * jet, 1, 8 + x, 9 + y);
    return canvas;
  };
})();
return squid_8bit;
},
function(){
const jellyfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#2481c5", X: "#4bcdef", C: "#dbfcff", A: "#859ffa",
    z: "#a3f4fe", W: "#fffefd"
  };
  const inner = [
    "ZZXXXXXXXXXXXZZ",
    ".ZZXXZZZXXZZZZ.",
    "...Z..Z...Z...."
  ];
  const left = [
    "Z.",
    "X.",
    "XX",
    ".X",
    ".X",
    "XX",
    "X.",
    "C."
  ];
  const loop = [
    "X",
    "X",
    "X",
    "X",
    "X",
    "Z",
    "Z",
    "X",
    "Z"
  ];
  const right = [
    "X.",
    "Z.",
    ".X",
    ".X",
    "XX",
    "X.",
    "XC",
    ".C"
  ];
  const frill = [
    "A.",
    "CA",
    ".C",
    ".A",
    "CA",
    "C.",
    "C."
  ];
  const bell = [
    ".....zzzzz.....",
    "...zzWWzzzzz...",
    "..zzXXXXXXXXz..",
    ".zXXXXXXXXXXXz.",
    "zXXXXXXXXXXXXXz",
    "XXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXX",
    "ZZXXZZXXXZZXXZZ",
    ".ZZZ..ZZZ..ZZZ."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const squeeze = pulse(t, 5, 14, 16, 30);
    const rise = pulse(t, 7, 20, 21, 45);
    const dx = Math.round(.62 * Math.sin(phase));
    const dy = -Math.round(1.35 * rise);
    stretch(inner, 7, 1, 1 - squeeze * .16, 1, 8 + dx, 8 + dy);
    [loop, right, left, frill].forEach((leg, index) => {
      const x = [6, 11, 3, 8][index];
      bend(leg, x + dx, 8 + dy, j => j * .19 * Math.sin(j * .62 - phase * 2 + index * 1.5));
    });
    stretch(bell, 7, 7, 1 - .13 * squeeze, 1 + .06 * squeeze, 8 + dx, 8 + dy + Math.round(.6 * squeeze));
    for (const x of [6, 10]) {
      for (const y of [4, 7]) {
        const u = x + dx, v = y + dy + Math.round(.6 * squeeze);
        dot(u - 1, v, "C");
        dot(u + 1, v, "C");
        dot(u, v - 1, "C");
        dot(u, v + 1, "C");
      }
    }
    return canvas;
  };
})();
return jellyfish_8bit;
},
function(){
const crab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff502e", E: "#cb2f25", F: "#fff2ce", K: "#32192a",
    P: "#ff9377"
  };
  const legs = [
    ".RRRR.......RRRR.",
    "R...EE.....EE...R",
    "..RRR.......RRR..",
    ".R.............R.",
    "R..EE.......EE..R",
    "..E.EE.....EE.E..",
    ".E..E.......E..E.",
    "...E.........E..."
  ];
  const shell = [
    "...FF..FF...",
    "...FK..FK...",
    "..RRRRRRRR..",
    ".RRPRRRRRRR.",
    "RRPRRRRRRRRR",
    "ERRRRRRRRRRE",
    ".EPPPPPPPPE.",
    "...EEEEEE..."
  ];
  const left = [
    ".R..",
    "RR..",
    "RPR.",
    "RRRR",
    ".ERR",
    "..E."
  ];
  const right = [
    "..R.",
    "..RR",
    ".RPR",
    "RRRR",
    "RRE.",
    ".E.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const first = pulse(t, 3, 9, 11, 15);
    const second = pulse(t, 21, 27, 29, 33);
    paint(legs, 0, 7);
    paint(left, 0, 3 - Math.round(first));
    paint(right, 13, 3 - Math.round(second));
    const a = Math.round(first), b = Math.round(second);
    dot(3 + a, 4 - a, "R", 1, 3);
    dot(13 - b, 4 - b, "R", 1, 3);
    paint(shell, 3, 5);
    return canvas;
  };
})();
return crab_8bit;
}
]);
