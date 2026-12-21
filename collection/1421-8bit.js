window.pixelBatch("1421-8bit",[
function(){
const stethoscope_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", C: "#dbf1ff", X: "#24cab9", Z: "#027c89",
    S: "#6888b9", A: "#99bce6", B: "#4a537e"
  };
  const tips = [
    "..WW.WW..",
    ".CWW.WWC.",
    "CC.....CC",
    "C.......C",
    "C.......C",
    "CX.....XC",
    ".XZ...XZ.",
    ".XX...XZ.",
    "..XXZXZ..",
    "...XZZ...",
    "....S...."
  ];
  const bell = [
    "..CCC..",
    ".CWXXC.",
    "CWXAAXS",
    "CXCBBXC",
    "CXAAAXS",
    ".CCXXS.",
    "..SSS..",
    "..BB..."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tap = pulse(t, 3, 8, 8, 13) + .72 * pulse(t, 13, 18, 18, 24);
    const dx = Math.round(.5 + .49 * Math.sin(t * Math.PI / 24));
    const dy = Math.round(1.56 * tap);
    let x = 4, y = 10;
    for (let j = 1; j <= 14; j++) {
      const u = j / 14, a = Math.PI * u;
      const nx = 4 + Math.round((8 + dx) * (.5 - .5 * Math.cos(a)));
      const ny = 10 + Math.round((dy - 1) * u + Math.sin(a) * (5 + .38 * tap));
      line(x, y, nx, ny, "Z");
      if (Math.sin(a) > .4) dot(nx, ny - 1, "X");
      x = nx;
      y = ny;
    }
    paint(tips, 0, 0);
    paint(bell, 9 + dx, 2 + dy);
    return canvas;
  };
})();
return stethoscope_8bit;
},
function(){
const ivbag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf3ff", A: "#9ecbf4", W: "#fffffc", n: "#9af5ff",
    d: "#39d9ff", c: "#1095ee", Z: "#008ba8"
  };
  const bag = [
    "....CCC....",
    "...CC.CC...",
    ".CCCCCCCCC.",
    "CAAWWCCCCCA",
    "CAWnnnnnnCA",
    "CAWddddddCA",
    "CAWnnnnndCA",
    "CAWnnnnddCA",
    ".CddddddcA.",
    ".AAAAAAAAC.",
    "..ZZ.CCCC..",
    "..ZZ.CWCA..",
    ".....CWWA..",
    ".....CccA..",
    "......AA...",
    ".......AA..",
    ".........AA"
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
    paint(bag, 3, 0);
    const cycle = t % 20;
    if (cycle < 14) {
      const y = 10 + Math.round(Math.max(0, cycle - 8) ** 2 * .08);
      dot(9, y, "c");
      if (cycle > 2) dot(9, y - 1, "n");
      if (cycle > 6) dot(10, y, "d");
    } else if (cycle < 18) {
      dot(8, 13, "d", 3);
      dot(9, 13, "W");
    }
    return canvas;
  };
})();
return ivbag_8bit;
},
function(){
const eyedrops_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffc", C: "#dbf3ff", A: "#9ecbf4", n: "#9af5ff",
    d: "#39d9ff", c: "#1095ee", b: "#0b61bb", a: "#153b84"
  };
  const bottle = [
    "....WWWCC....",
    "....WWWCA....",
    "...WWWWCCA...",
    "...AAAAAAA...",
    "...CCCCCCC...",
    ".CWWnnnnnnCA.",
    "CWnnnnnnnnndA",
    "CWnnnnnnnnndA",
    "CnnnnnnnnnndA",
    "CnnnnnnnnnndA",
    "CddddddddddcA",
    ".CnnnnnnnnCA.",
    "..AAAAAAAAA.."
  ];
  const cap = [
    ".cccccc.",
    "cbccbcca",
    "ccccccca",
    "ccccccca",
    "ccccccca",
    "aaaaaaaa"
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
    paint(bottle, 2, 4);
    const twist = pulse(t, 5, 19, 24, 38);
    const y = 2 - Math.round(twist * 2);
    paint(cap, 4, y);
    for (let x = 4 + Math.round(twist * 4) % 3; x <= 10; x += 3) {
      dot(x, y + 1, x < 8 ? "b" : "a", 1, 4);
      dot(x + 1, y + 1, x < 8 ? "n" : "d", 1, 4);
    }
    return canvas;
  };
})();
return eyedrops_8bit;
},
function(){
const pill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d8e3ff", W: "#fffffa", A: "#afbde0", S: "#8189b7",
    B: "#5a5886"
  };
  const pill = [
    ".....CCCCC.....",
    "...CWWWWWWWC...",
    "..WWWWWWWWWWC..",
    ".WWWWWWWWWWWWC.",
    "CWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWC",
    "AWWWWWWWWWWWWWA",
    "ACWWWWWWWWWWWCS",
    "AACWWWWWWWWWCSS",
    "AAACCCWWWCCCSSS",
    ".AAAACCCCCASSS.",
    "..AAAACCAAASS..",
    "....SSSSSSS...."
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
    const t = frame % 56;
    const lean = Math.sin(t * Math.PI / 28);
    const shift = y => Math.round(lean * (12 - y) * .089);
    bend(pill, 1, 2, shift);
    const groove = lean > .72 ? "B" : lean > .3 ? "S" : lean < -.7 ? "C" : "A";
    for (let j = 1; j <= 9; j++) {
      const x = 4 + Math.round(.82 * j) + shift(j);
      dot(x, j + 2, groove);
      if (lean > .3 && j < 8) dot(x + 1, j + 2, "C");
    }
    return canvas;
  };
})();
return pill_8bit;
},
function(){
const crutch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd18e", T: "#e9a656", O: "#c47e3b", C: "#daefff",
    S: "#778bb2", J: "#9c5525", B: "#515778", D: "#35314b"
  };
  const post = [
    "III.....III",
    "ITTTTTTTTTI",
    ".OOOOOOOOO.",
    "..CS...CS..",
    "..CS...CS..",
    "..CS...CS..",
    "..COOOOOS..",
    "..CJJJJJS..",
    "..CS...CS..",
    "..CS...CS..",
    "...CS.CS...",
    "...CS.CS...",
    "....CCS....",
    "....CS.....",
    "....CS.....",
    "....CS....."
  ];
  const rubber = [
    "BBB",
    "DDD"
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
    const t = frame % 52;
    const press = pulse(t, 7, 16, 20, 31);
    const angle = Math.sin(t * Math.PI / 26);
    const compression = Math.round(press * .71);
    bend(post, 3, compression, j => (15 - j) * angle * .09);
    paint(rubber, 7, 15);
    if (compression) dot(7, 15, "S", 3);
    return canvas;
  };
})();
return crutch_8bit;
},
function(){
const tooth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffa", C: "#d8e3ff", A: "#afbde0", n: "#c7f6ff",
    d: "#6fd3ff"
  };
  const enamel = [
    "...WWWW..WWW...",
    ".WWWWWWCCWWWWC.",
    ".WWWWWCCWWWWWW.",
    "WWWWWWWCWWWWWWC",
    "WWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWCC",
    "CWWWWWWWWWWWCCA",
    ".CWWWWWWWWWWCC.",
    ".CWWWWWCCCWWCA.",
    "..CWCCCCACWCC..",
    "..CWCCA.ACCCA..",
    "..CWCCA.ACCCA..",
    "..CCCA...CCA...",
    "...CCA...CCA...",
    "...CCA...CCA...",
    "...CA....CA....",
    "....A.....A...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const beam = Math.round(t * .62 - 1.8);
    enamel.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        const d = i + Math.round((j - 3) * .28) - beam;
        if (ink !== "." && t < 31 && d >= 0 && d < 2) ink = d === 1 ? "n" : "W";
        dot(i + 1, j, ink);
      }
    });
    const glint = pulse(t, 19, 23, 24, 29);
    if (glint > 0) {
      if (glint > .55) {
        dot(11, 2, "d", 5);
        dot(13, 0, "d", 1, 5);
      }
      spark(13, 2);
    }
    return canvas;
  };
})();
return tooth_8bit;
},
function(){
const ear_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffcc99", T: "#ffa27b", F: "#ffe7bc", J: "#c95e45",
    O: "#ea8261", H: "#943e35", j: "#662537"
  };
  const ear = [
    ".....IIIII....",
    "...IIIIIIIIT..",
    "..IFIIIJJIIIT.",
    ".IFIJJJJJJJIT.",
    "IFIJITTOOJJJIT",
    "IFIJIIIJHITJIT",
    "IFIJIIIHJTTTTT",
    "TIIJTIIHTJJTT.",
    ".TIIJIIHjjjIT.",
    "..TIIJIHjjjT..",
    "...TIITTjjTT..",
    "...TIIIIIIT...",
    "...TTIIIIT....",
    "...TIFIIT.....",
    "...TIIIIT.....",
    "....TTTT......",
    ".....OO......."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const twitch = pulse(t, 5, 11, 13, 18) + .65 * pulse(t, 23, 27, 28, 33);
    const lag = pulse(t, 10, 16, 18, 25) - .5 * pulse(t, 25, 31, 32, 40);
    bend(ear, 2, 0, j => j < 8 ? (j - 8) * .155 * twitch : (j - 8) * .104 * lag);
    return canvas;
  };
})();
return ear_8bit;
},
function(){
const brain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#ca405f", I: "#ffc1b0", P: "#ff9b9f", R: "#f86b82",
    O: "#c36272", M: "#942947", W: "#fff2dd", u: "#ffd2c3"
  };
  const stem = [
    "..EEEEEEIII",
    ".EPPPREIIII",
    ".ERRRREOII.",
    "..EEEEE.OII",
    "........OII",
    ".........OI"
  ];
  const cortex = [
    ".......PPP.......",
    "....PPPPRRMPPP...",
    "...PPMRRPPMPRPP..",
    "..PPRMPPPRRPPPRP.",
    ".PPMMPPRMMRRMPRRP",
    ".PRRPPPMRRRMRRMMR",
    "PPPPMRPMRMMRRRRRE",
    "RPRRRMRRMMRRRRMRE",
    "ERRMRRRMRRRMREEE.",
    ".ERMEEERRRREE....",
    ".......EEEE......"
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
    paint(stem, 0, 10);
    const location = t * .43 - 2.5;
    cortex.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        const d = Math.abs(location - i - j * .24);
        if (t < 47 && d < 1.6) {
          if (ink === "P") ink = d < .65 ? "W" : "u";
          else if (ink === "R" && d < 1) ink = "P";
          else if (ink === "M" && d < .65) ink = "E";
        }
        dot(i, j + 1, ink);
      }
    });
    return canvas;
  };
})();
return brain_8bit;
},
function(){
const lungs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f86b82", P: "#ff9b9f", E: "#ca405f", u: "#ffd2c3",
    I: "#ffe0c3", T: "#ef8e8f"
  };
  const lobes = [
    ".....RR...RR.....",
    "....PRR...RRP....",
    "...PPRRE.ERRPP...",
    "..PPRRRE.ERRRPP..",
    "..PRRRRE.ERRRRP..",
    ".PPRRRRE.ERRRRPP.",
    ".PRRRRRE.ERRRRRP.",
    "PRRRRRRE.ERRRRRRP",
    "PRRRRRRE.ERRRRRRP",
    "PRRRRRRE.ERRRRRRP",
    "RRRRRRE...ERRRRRR",
    "RRRREE.....EERRRR",
    "REE...........EER",
    "EE.............EE"
  ];
  const tree = [
    "....uIT....",
    "....uIT....",
    "....uIT....",
    "....uIT....",
    "....uIT....",
    "...II.II...",
    "..I.....I..",
    ".III...III.",
    ".I.I...I.I.",
    "I..I...I..I"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 54;
    const breath = .5 - .5 * Math.cos(t * Math.PI / 27);
    stretch(lobes, 8, 3, .90 + .1 * breath, .94 + .06 * breath, 8, 6);
    stretch(tree, 5, 0, .94 + .06 * breath, 1 + .06 * breath, 8, 0);
    return canvas;
  };
})();
return lungs_8bit;
},
function(){
const foot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#c95e45",
    F: "#ffe7bc", I: "#ffcc99", T: "#ffa27b", O: "#ea8261"
  };
  const base = [
    "..FIIIIT......",
    "..FIIIIT......",
    "..FIIIIT......",
    "..FIIIIT......",
    "..FIIIIT......",
    ".TFIIIII......",
    ".TFIIIIIIT....",
    ".TIITIIIIIITTT",
    "TIIIIIIIIIIIII",
    "TTTIIITTTTIIII",
    "OTTTTTOOOTTTII",
    ".OOOO....OTTT.",
    "..........OOO."
  ];
  const big = [
    ".III..",
    "IIIFIT",
    "IITOO."
  ];
  const second = [
    "IIFIT",
    "..TO."
  ];
  const third = [
    "IIFT",
    "..JO"
  ];
  const fourth = [
    "IIT",
    ".OO"
  ];
  const little = [
    "IT",
    ".O"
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
    paint(base, 0, 2);
    const toes = [big, second, third, fourth, little];
    for (let i = 0; i < toes.length; i++) {
      const lift = pulse(t, 5 + i, 15 + i, 17 + 2 * i, 24 + 3 * i);
      const x = [11, 12, 12, 11, 10][i] - Math.round(.69 * lift);
      const y = [7, 10, 12, 14, 15][i] - Math.round(lift * (1.2 - .16 * i));
      paint(toes[i], x, y);
    }
    const bendToes = pulse(t, 5, 15, 18, 26);
    dot(9, 8 - Math.round(.78 * bendToes), "I", 3, 5);
    dot(9, 12, "T", 3, 3);
    dot(10, 14, "I", 2);
    dot(13, 13, "T");
    return canvas;
  };
})();
return foot_8bit;
}
]);
