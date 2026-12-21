window.pixelBatch("1051-8bit",[
function(){
const towel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#229adc", b: "#1563ac", n: "#9fe8ff", d: "#52c9f2",
    W: "#fffef9"
  };
  const back = [
    "..ccccccccc.",
    ".ccccccccccb",
    ".ccccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..cccccccccb",
    "..bbbbbbbbbb",
    "..nddddddddb",
    "..cccccccccc"
  ];
  const front = [
    "..nnnnnnn..",
    ".nWWnnnddd.",
    "nnddddddddc",
    "nndddcddddc",
    "nddddcddddc",
    "nddddcddcdc",
    "nddddcddcdc",
    "nddddcddcdc",
    "nddddcddcdc",
    "ddddddddddc",
    "bbbbbbbbbbb",
    "nnnnnnnnnnn",
    "ddddddddddc",
    "ccccccccccc"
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    bend(back, 2, 0, j => .9 * Math.sin(phase - .7) * Math.max(0, (j - 6) / 10));
    bend(front, 2, 0, j => Math.max(0, j - 5) * (.14 * Math.sin(phase) + .035 * Math.sin(2 * phase)));
    return canvas;
  };
})();
return towel_8bit;
},
function(){
const hairdryer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#99bce6", D: "#35314b", C: "#dbf1ff",
    X: "#24cab9", S: "#6888b9", B: "#4a537e", R: "#f43c49"
  };
  const dryer = [
    "...WWWW..........",
    ".WWWWWWWWW.......",
    ".WADDDACWWWX.....",
    "WADDDDDACWWXSSSSB",
    "WADDDDDACWWXAAASB",
    "WADDDDDACWWXSSSSB",
    ".WADDDACWWXXBBBBB",
    ".WWAAACCCCAX.....",
    "..CCCCCAAAA......",
    "....CCCCA........",
    "....CWWAR........",
    "....CWCA.........",
    "...CWWCA.........",
    "...CWWCA.........",
    "...CWWCA.........",
    "...CWWA..........",
    "....AA..........."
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
    const t = frame % 48;
    paint(dryer, 0, 0);
    const angle = t < 30 ? Math.PI * 4 * t / 30 : 0;
    for (let i = 0; i < 3; i++) {
      const a = angle + i * Math.PI * 2 / 3;
      const x = 4 + Math.round(2 * Math.cos(a));
      const y = 4 + Math.round(2 * Math.sin(a));
      line(4, 4, x, y, "A");
      dot(4 + Math.round(1.8 * Math.cos(a + .5)), 4 + Math.round(1.8 * Math.sin(a + .5)), "A");
    }
    dot(4, 4, "W");
    dot(2, 4, "S");
    dot(6, 4, "S");
    return canvas;
  };
})();
return hairdryer_8bit;
},
function(){
const comb_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", E: "#cd1737", W: "#fffffb"
  };
  const comb = [
    ".RRRRRRRRRR......",
    "RPPPPPPPPPPPPPPP.",
    "RRRRRRRRRRRRRRRRR",
    "R.R.R.R.R.R.EEEER",
    "R.R.R.R.R.R......",
    "R.R.R.R.R.R......",
    "R.R.R.R.R.R......",
    "R.R.R.R.R.R......",
    "R.........R......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.sin(t * Math.PI / 24) * .105;
    const slope = Math.tan(angle);
    comb.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const y = 4 + j + Math.round((x - 10) * slope);
        const mirror = j >= 3 && x <= 10 && t >= 4 && t < 28 && Math.abs(x + j / 2 - .59 * (t - 3)) < .8;
        const ink = mirror && row[x] === "R" ? "W" : row[x];
        dot(x, y, ink);
      }
    });
    return canvas;
  };
})();
return comb_8bit;
},
function(){
const toilet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#a2b9da", C: "#deecfc", B: "#505472"
  };
  const bowl = [
    "WWWWW............",
    "AAAAA............",
    "CWWWA............",
    "CWWWA............",
    "CWWWA............",
    "CWWWA............",
    "CWWWA............",
    "CWWWAACWWWWWWWW..",
    ".CCCWWWWBBBBBBWW.",
    "..AAWWBBCCCCCCBW.",
    "...CCWWWWWWWWWWW.",
    "...CWWCCCCCCCCC..",
    "....CWWWWWWWWC...",
    "....CWWCCCCC.....",
    "...CWWCA.........",
    "..CWWWWCA........",
    "..AAAAAAA........"
  ];
  const lid = [
    "..WWWWWWW.",
    "WWWWWWWWWW",
    "CAAAAAAAA."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(bowl, 0, 0);
    const open = pulse(t, 7, 25, 37, 59);
    turn(lid, 0, 2, -1.35 * open, 6, 9);
    return canvas;
  };
})();
return toilet_8bit;
},
function(){
const tissuebox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#9afaff", b: "#1957b7", c: "#128fea", a: "#183783",
    d: "#48d4fc", W: "#fffef9", C: "#dbf1ff", A: "#99bce6"
  };
  const box = [
    "...nnnnnnnnnnnnnn",
    "..nnnbbbbbbbbbnnc",
    ".nnbbaaaaaaabbncc",
    "nnnnnbbbbbbnnnccc",
    "ddddddddddddddccb",
    "dnddddddddddddccb",
    "dnddddddddddddccb",
    "ddddddddddddddcb.",
    "ddddddddddddddb..",
    "cccccccccccccc..."
  ];
  const paper = [
    "...W....W..",
    ".WWWWWWWWW.",
    "WWWWWWWWWWC",
    ".CWWWWWCWW.",
    ".CWWCWWCW..",
    "..CWACWWC..",
    "...CCWCA...",
    "...AAAA...."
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
    const t = frame % 56;
    paint(box, 0, 6);
    const phase = t * Math.PI / 28;
    const sink = Math.round(2 * pulse(t, 12, 21, 24, 42));
    paper.forEach((row, j) => {
      const amount = Math.max(0, 7 - j) / 7;
      const x = 3 + Math.round(amount * Math.sin(phase * 2 - .32 * j));
      const y = 1 + j + Math.round(sink * amount);
      for (let i = 0; i < row.length; i++) dot(x + i, y, row[i]);
    });
    return canvas;
  };
})();
return tissuebox_8bit;
},
function(){
const pillow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefc", C: "#dae8fb", A: "#aabed8"
  };
  const pillow = [
    "WW....WWWWW....WW",
    "CWWWWWWWWWWWWWWWC",
    ".CWCWWWWWWWWWWCA.",
    ".CWWCCWWWWWWWCWC.",
    "CWWWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    ".CWWWWWWWWWWWWWC.",
    ".CWCCWWWWWWWWCWA.",
    ".CCAACCCCCCCCCCA.",
    "CCCAAAAAAAAAAACCA",
    "AA.............AA"
  ];
  const fold = [
    "...CCCCC.",
    "CCAAAAACC",
    ".CCC....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const press = pulse(t, 5, 15, 20, 36);
    const depth = Math.round(3 * press);
    pillow.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const weight = Math.max(0, 1 - Math.abs(i - 8) / 6);
        const inset = Math.round(depth * weight * Math.max(0, 1 - j / 7));
        dot(i, 2 + j + inset, row[i]);
      }
    });
    if (press > .26) {
      stretch(fold, 4, 1, press, .65 + .35 * press, 8, 7 + Math.round(press));
    }
    return canvas;
  };
})();
return pillow_8bit;
},
function(){
const hanger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", O: "#c36b32", T: "#e99147"
  };
  const hook = [
    "..CCC.",
    ".CA..A",
    ".A...A",
    ".A....",
    "..A...",
    "...A..",
    "...A.."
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
    const t = frame % 60;
    paint(hook, 5, 1);
    const sway = Math.round(3 * Math.sin(t * Math.PI / 30));
    const shift = -Math.round(sway * .67);
    const left = 2 + shift, right = 14 + shift;
    const start = 13 - Math.round(sway * .66);
    const end = 13 + Math.round(sway * .66);
    line(left, start, right, end, "O");
    for (const side of [-1, 1]) {
      const x = side < 0 ? left : right, y = side < 0 ? start : end;
      const shoulderX = 8 + side * 4 - Math.round(sway / 3);
      const shoulderY = 10 + Math.round(side * sway / 3);
      line(x, y, x, y - 1, "O");
      line(x, y - 1, shoulderX, shoulderY, "O");
      line(shoulderX, shoulderY, 8, 8, "O");
      line(x, y - 2, shoulderX, shoulderY - 1, "T");
      line(shoulderX, shoulderY - 1, 8, 7, "T");
    }
    dot(7, 7, "T", 3);
    return canvas;
  };
})();
return hanger_8bit;
},
function(){
const tshirt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1978df", d: "#42aefe", a: "#142955", b: "#114aaa"
  };
  const tee = [
    "....cc.....cc....",
    "...cdcaaaaaccb...",
    "..cddccaaaccccb..",
    ".cddcccccccccccb.",
    "cddcccccccccccccb",
    "cccbcdcccccccbccc",
    "bbb.cdccccccb.bbb",
    "....cdccccccb....",
    "....cdccccccb....",
    "....cdccccccb....",
    "....cdccccccb....",
    "....cdccccccb....",
    "....ccccccccb....",
    "....ccccccccb....",
    "....cbbbbbbbb....",
    "....bbbbbbbbb...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const breeze = Math.sin(t * Math.PI / 27);
    tee.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const hem = Math.max(0, (y - 7) / 8);
        const cuff = Math.max(0, (Math.abs(x - 8) - 4) / 4);
        const dx = Math.round(hem * Math.sin(t * Math.PI / 27 - .9));
        const dy = Math.round(cuff * breeze * Math.sign(x - 8));
        dot(x + dx, y + dy, row[x]);
      }
    });
    return canvas;
  };
})();
return tshirt_8bit;
},
function(){
const jeans_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1d4082", c: "#245ea7", d: "#3885ca", G: "#ffc45c",
    T: "#cd852f", a: "#142446"
  };
  const pants = [
    "..bbbbbbbbb..",
    "..cdccGccdc..",
    ".bcccccbcccb.",
    ".bbTcccTcTbb.",
    ".TTddccTddTT.",
    ".bcddccbcccb.",
    ".bcddcbbcccb.",
    ".bcddbabcccb.",
    ".bcccb.bcccb.",
    ".Tcccb.bcccT.",
    ".bcccb.bcccb.",
    ".bbcb...bcbb.",
    "bcccb...bcccb",
    "bTccb...bccTb",
    "bcccb...bcccb",
    "ddddd...ddddd",
    "bbbbb...bbbbb"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    pants.forEach((row, y) => {
      const amount = Math.max(0, y - 6) / 10;
      const left = Math.round(.89 * amount * Math.sin(phase));
      const right = Math.round(.89 * amount * Math.sin(phase - 2.4));
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + (i < 6 ? left : right), y, row[i]);
      }
    });
    return canvas;
  };
})();
return jeans_8bit;
},
function(){
const sneaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", R: "#ff3543", P: "#ff7564", C: "#dcf1ff",
    E: "#c91631", W: "#fffef9"
  };
  const shoe = [
    "......DD.........",
    ".RR..DDER........",
    ".RRDDDEERRR......",
    "RRRRREEEERRR.....",
    "RPRRRRREEERRR....",
    "RRRRRRRRRRRRRCCC.",
    "ERRRRRRRRRRRCWWWW",
    "EEEEERRRRRRRCWWWW",
    "WWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWC",
    ".CCCCCCCCCCCCCCC."
  ];
  const laces = [
    "..W....",
    ".W..W..",
    "...W..W",
    ".....W."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = pulse(t, 3, 11, 13, 22);
    const jump = Math.round(pulse(t, 16, 21, 22, 27));
    for (const part of [shoe, laces]) {
      part.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = i + (part === laces ? 5 : 0);
          const dy = Math.round(.15 * lift * Math.max(0, x - 2));
          dot(x, 3 + j - dy - (part === laces ? jump - 1 : 0), row[i]);
        }
      });
    }
    return canvas;
  };
})();
return sneaker_8bit;
}
]);
