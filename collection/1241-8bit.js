window.pixelBatch("1241-8bit",[
function(){
const saltshaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", C: "#daefff", D: "#35314b", S: "#778bb2",
    X: "#8fbce483", W: "#fffef9"
  };
  const glass = [
    "...AAAAA..",
    ".CCCCCCCA.",
    ".CDCDCDCA.",
    ".AAAAAAAS.",
    ".SACCCASS.",
    ".AXXXXXXA.",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "AXXXXXXXXA",
    "ACXXXXXXCA",
    ".ACCCCCCA.",
    "..SSSSSS.."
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
    const a = t * Math.PI / 30;
    const sway = y => Math.round(1.45 * Math.sin(a) * (15 - y) / 15);
    bend(glass, 3, 0, sway);
    for (let x = 0; x < 8; x++) {
      const h = 8 + Math.round((x - 3.5) * .32 * Math.sin(a - .85) + Math.abs(x - 3.5) * .15);
      for (let y = h; y <= 14; y++) {
        if ((x === 0 || x === 7) && y === 14) continue;
        const ink = x >= 6 || y === 14 || (13 * x + 19 * y) % 47 < 2 ? "C" : "W";
        dot(4 + x + sway(y), y, ink);
      }
    }
    for (let y = 6; y <= 9; y++) dot(5 + sway(y), y, "W");
    return canvas;
  };
})();
return saltshaker_8bit;
},
function(){
const ketchup_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f02b22", E: "#be1325", P: "#ff7550", W: "#fffffb",
    C: "#daefff", A: "#abc2df"
  };
  const jar = [
    "...RRRRR...",
    "...RRRRE...",
    "..RPPPRRE..",
    ".RPPRRRRRE.",
    "RPWPRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "ERRRRRRRRRE",
    ".EEEEEEEEE."
  ];
  const cap = [
    "...W...",
    "...C...",
    "..WWC..",
    ".WWWCC.",
    "WCCCCCA",
    "AAAAAAA"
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
    const squeeze = pulse(t, 6, 12, 16, 22) + .7 * pulse(t, 23, 28, 29, 36);
    const rise = Math.round(.71 * squeeze);
    jar.forEach((row, j) => {
      const inset = Math.round(1.05 * squeeze * Math.max(0, 1 - Math.abs(j - 7) / 3.4));
      const width = row.length - 2 * inset;
      for (let i = 0; i < width; i++) {
        const source = Math.round(i * (row.length - 1) / (width - 1));
        dot(3 + inset + i, 5 + j, row[source]);
      }
    });
    paint(cap, 5, 1 - rise);
    return canvas;
  };
})();
return ketchup_8bit;
},
function(){
const teapot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#1c296a", C: "#d8e3ff", W: "#fffffa", b: "#2340a2",
    A: "#afbde0", c: "#336ad7", d: "#6f9fff"
  };
  const vessel = [
    "......aaaaa......",
    "..CCCWWWWWWC..bbb",
    ".AWWWCWWWWWWC..WC",
    ".W..WWWWWWWWC.WCA",
    "W..WbbbbbbbbbbCA.",
    "W..WWWWWWWWWCCA..",
    "C..WWWWWWWWWCA...",
    ".A.CWWWWWWWWCA...",
    "..AACWWWWWWCA....",
    "....ACCCCCCA.....",
    "......AAAA......."
  ];
  const lid = [
    "...cc....",
    "..cddc...",
    ".WWWWWCA.",
    "bbbbbbbbb"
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
    const t = frame % 54;
    const lift = pulse(t, 5, 13, 16, 22) + .6 * pulse(t, 22, 26, 27, 32) + .35 * pulse(t, 32, 35, 35, 39);
    paint(vessel, 0, 5);
    lid.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const up = Math.round(lift * (1.32 + (i - 4) * .11));
        dot(4 + i, 2 + j - up, row[i]);
      }
    });
    return canvas;
  };
})();
return teapot_8bit;
},
function(){
const papercup_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffef9", A: "#99bce6", n: "#9afaff",
    d: "#48d4fc", c: "#128fea"
  };
  const cup = [
    "CWWWWWWWWWCCA",
    "CWWWWWWWWWCCA",
    "CWWWWWWWWWCCA",
    ".nnndddddddc.",
    ".nnndddddddc.",
    ".nWWnddddddc.",
    ".nnndddddddc.",
    ".ccdddddddcc.",
    ".WWWWWWWWCCA.",
    "..WWWWWWCCA..",
    "..WWWWWWCCA..",
    "..WWWWWCCCA..",
    "...CCCCCCC..."
  ];
  const rim = [
    "....WWWWWWW....",
    "..WWAAAAAAAWW..",
    ".WAAACCCCCAAAW.",
    "WWACCCCCCCCCACW",
    ".WWCCCCCCCCCWA.",
    "...WWWWWWWCA..."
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
    const t = frame % 40;
    const flex = pulse(t, 4, 11, 13, 19) + .45 * pulse(t, 21, 24, 25, 29);
    const squeeze = Math.round(flex * 4);
    cup.forEach((row, j) => {
      const inset = Math.round(squeeze * Math.max(0, 4 - j) / 13);
      for (let i = inset; i < row.length - inset; i++) dot(2 + i, 4 + j, row[i]);
    });
    stretch(rim, 7, 2, 1 - squeeze / 24, 1 + squeeze / 20, 8, 2);
    return canvas;
  };
})();
return papercup_8bit;
},
function(){
const laundrybasket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4ed6fa", n: "#9efbff", Q: "#192f60", b: "#1067ae",
    c: "#1d96d2"
  };
  const basket = [
    "......ddddd......",
    "...nnnQQQQQnnn...",
    ".nddbbbbbbbbbddn.",
    "ndbbcccccccccbbdn",
    "ndbcccccccccccbdn",
    "dnddbbbbbbbbbdddc",
    ".dnnnnQQQQQnnndc.",
    ".dnnnbbbbbbbdddc.",
    ".nQnQnQnQnQnQnQc.",
    ".nQnQnQnQnQnQnQc.",
    "..nnQnQnQnQnddc..",
    "..nnQnQnQnQnddc..",
    "..nnnddddddddcc..",
    "...dddbbbbbbbc...",
    "....bbbbbbbbb...."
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
    const flex = pulse(t, 4, 14, 18, 27) + .38 * pulse(t, 27, 31, 32, 38);
    basket.forEach((row, j) => {
      const pinch = Math.round(1.29 * flex * Math.max(0, 1 - j / 12));
      const width = row.length - 2 * pinch;
      for (let i = 0; i < width; i++) {
        const source = Math.round(i * (row.length - 1) / (width - 1));
        dot(pinch + i, j + 1, row[source]);
      }
    });
    return canvas;
  };
})();
return laundrybasket_8bit;
},
function(){
const sponge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#74c93a", U: "#259647", N: "#18733a", Y: "#ffe577",
    G: "#ffbf23", T: "#ff9836", O: "#d76622"
  };
  const foam = [
    "....LLLLL......",
    "..LLLUUUUUUU...",
    ".LLLUUUUUUUUUU.",
    "LUUUUUUULUUUUUU",
    "NUUUUUUUUUUUUUN",
    "YGNNNNNNNNNNNNG",
    "YYYGGYYYYYYGTTT",
    "YYGYYYYOYYGTTOT",
    "GYYYGTYYYYTTTTT",
    ".GYYYYYGGTTTOT.",
    "..GGGYYYYTTTT..",
    ".....GGGGG....."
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
    const t = frame % 42;
    const pressure = pulse(t, 5, 12, 15, 21) - .24 * pulse(t, 21, 24, 24, 29) + .15 * pulse(t, 29, 31, 32, 36);
    stretch(foam, 7, 10, 1 + pressure * .11, 1 - pressure * .32, 8, 12);
    return canvas;
  };
})();
return sponge_8bit;
},
function(){
const faucet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#9dbae5", C: "#deefff", S: "#7182ad",
    d: "#5dcaff", c: "#1f91f4", R: "#f43c49"
  };
  const spout = [
    "......WA.........",
    "......WA.........",
    ".AC...WA.........",
    "CWCA.ACCA........",
    "CWWWWWWWWWWWWWCA.",
    "CAAAAAAAAAAAAAACA",
    "CASA.AAAS...AASAA",
    ".AS...SS.....AAA.",
    ".............SSS."
  ];
  const drop = [
    ".d.",
    ".dc",
    "dWc",
    ".cc"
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
    const t = frame % 60;
    const turn = pulse(t, 3, 16, 29, 43);
    const drip = pulse(t, 15, 30, 38, 41);
    if (drip > 0) {
      const y = Math.round(2 * pulse(t, 34, 39, 42, 44) ** 2);
      stretch(drop, 1, 0, drip, drip, 14, 12 + y);
    }
    paint(spout, 0, 3);
    for (let i = 0; i < 4; i++) {
      const a = (turn + i) * Math.PI / 2;
      const x = 7 + Math.round(4 * Math.cos(a));
      const y = 3 + Math.round(1.6 * Math.sin(a));
      line(7, 3, x, y, "A");
      line(7, 2, x, y - 1, "A");
      dot(x - 1, y, "A", 2);
      dot(x, y - 1, "W");
    }
    dot(6, 2, "R", 2);
    dot(6, 3, "S", 2);
    return canvas;
  };
})();
return faucet_8bit;
},
function(){
const showerhead_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffef9", A: "#99bce6", d: "#48d4fc",
    c: "#128fea", S: "#6888b9", b: "#1957b7", B: "#4a537e",
    Z: "#027c89", z: "#92ffdc"
  };
  const shower = [
    "........CCCCCC...",
    "......CWAdddddc..",
    ".....CWdcCCCCAcc.",
    ".....WCcCCCCCCAc.",
    ".....WCcCCCCCCCAc",
    ".....WCcCCCCCCCAc",
    ".....ACcCCCCCCCAc",
    ".....AAccCCCCCCAc",
    ".....AWSbcCCCCAcc",
    "....AWSABbbbbbbb.",
    "...AWAAA..bbbb...",
    "..AWAAB..........",
    ".AWAAB...........",
    "AWWAB............",
    "AAAB.............",
    ".BB..............",
    ".B..............."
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
    const t = frame % 54;
    const push = pulse(t, 4, 9, 18, 22) + pulse(t, 29, 33, 42, 47);
    const step = Math.round(push);
    paint(shower, 0, 0);
    dot(3 + step, 11 - step, "Z", 2, 2);
    dot(4 + step, 11 - step, "z");
    const angle = pulse(t, 7, 16, 31, 42) * .72;
    dot(11, 5, "b");
    for (let ring = 1; ring <= 2; ring++) {
      const count = ring * 4;
      for (let i = 0; i < count; i++) {
        const a = angle + i * 2 * Math.PI / count;
        const x = 11 + Math.round(1.65 * ring * Math.cos(a));
        const y = 5 + Math.round(1.65 * ring * Math.sin(a));
        dot(x, y, "b");
      }
    }
    return canvas;
  };
})();
return showerhead_8bit;
},
function(){
const detergent_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#99bce6", W: "#fffef9", C: "#dbf1ff", d: "#48d4fc",
    c: "#128fea", x: "#38caf8bb", b: "#1957b7"
  };
  const bottle = [
    "......AAAAA..",
    "....WWWWCCCA.",
    "..WWWWWWCCCCA",
    ".WWC.CWWCCCCA",
    "WW...CWWCCCCA",
    "WC..AWWWCCCCA",
    "CC.AWWWCCCCCA",
    ".CCWWWCCCCCA.",
    "..WWWWCCCCCA.",
    ".CWWWCCCCCCCA",
    "CWWWCCCCCCCCA",
    "CWWCCCCCCCCCA",
    ".CCCCCCCCCCA.",
    "..AAAAAAAAA.."
  ];
  const cap = [
    ".dddddd.",
    "cxxxxxxb",
    "cxxxxxxb",
    "cxxxxxxb",
    "cccccccb"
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
    const turn = pulse(t, 3, 19, 23, 40);
    const y = 1 - Math.round(1.35 * turn);
    paint(bottle, 2, 3);
    paint(cap, 7, y);
    for (let i = 1; i <= 6; i++) {
      const k = (i + 9 - Math.round(7 * turn)) % 3;
      if (k === 0) {
        dot(7 + i, y + 1, "d", 1, 3);
        if (i < 5) dot(7 + i, y + 1, "W");
      }
    }
    return canvas;
  };
})();
return detergent_8bit;
},
function(){
const dustpan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#cd1737", R: "#fa3745", P: "#ff7371", M: "#9b1136",
    B: "#515778", D: "#35314b"
  };
  const scoop = [
    ".....EERRR.....",
    "...EPRRREERR...",
    "..EPRREEMMERR..",
    ".EPRREMMPPPPRR.",
    "EPRREMPPPPRRRBD",
    "EREEMPPPRRRBDD.",
    "EREEPPPRRRBDD..",
    "EREPPRRRBBD....",
    ".ERRPRRBDD.....",
    ".ERERRBDD......",
    "..ERRBDD.......",
    "..ERBDD........",
    "...EB..........",
    "...D..........."
  ];
  const grip = [
    ".RRR...",
    "RR.PR..",
    "R..RPR.",
    "RRRRRPR",
    ".RMMRRR",
    "...MMRR",
    ".....MM"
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
    const t = frame % 48;
    const tilt = pulse(t, 3, 15, 20, 32) + .32 * pulse(t, 32, 35, 36, 42);
    const rise = Math.round(1.56 * tilt);
    stretch(scoop, 7, 14, 1, 1 + .064 * tilt, 9, 17);
    paint(grip, 0, 2 - rise);
    return canvas;
  };
})();
return dustpan_8bit;
}
]);
