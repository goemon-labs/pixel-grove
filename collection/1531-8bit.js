window.pixelBatch("1531-8bit",[
function(){
const pocketlighter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", A: "#abc4e5", B: "#505478", D: "#35314e",
    R: "#f33743", P: "#ff7f7d", E: "#cf321a", G: "#ff8219",
    Y: "#fff66a", c: "#198be8", n: "#bdffff"
  };
  const lighter = [
    "WWAAA..",
    "WABAB..",
    "WAABBBB",
    "DDDDDDD",
    "RPRRRRE",
    "RPRRRRE",
    "RPRRRRE",
    "RPRRRRE",
    "RPRRRRE",
    "RPRRRRE",
    "RRRRRRE",
    ".RRRRE."
  ];
  const fire = [
    "..G.",
    ".GG.",
    ".GYG",
    "GYYG",
    "GYYG",
    ".cnG",
    ".cc."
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
    const down = pulse((t + 18) % 56, 5, 10, 35, 39);
    const heat = pulse((t + 18) % 56, 8, 12, 34, 40);
    paint(lighter, 5, 5);
    dot(10, 6 + Math.round(down), "D", 3);
    dot(9, 4, "B", 2, 2);
    dot(9 + Math.round(down), 4, "A");
    if (heat > 0) {
      const wave = Math.sin(t * Math.PI / 4);
      const h = Math.max(1, Math.round(6 * heat * (.71 + .11 * wave)));
      stretch(fire, 0, 0, .83 + heat * .16, h / 7, 5 + Math.round(.7 * wave), 5 - h);
    }
    return canvas;
  };
})();
return pocketlighter_8bit;
},
function(){
const funnel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffde61", O: "#e56013", T: "#f8972a", H: "#8e3920",
    G: "#ffad24", W: "#fffefa"
  };
  const cone = [
    "....YYYYYYY......",
    "..YYOOOOOOOYY....",
    ".YOTTTTTTTTTOYOO.",
    "YOTTTTTTTTTTTOY.O",
    "YOTTTTHHHTTTTOY.O",
    ".YOTTTTHHTTTOYOO.",
    ".OOYYYYYYYYYOO...",
    "..OGGYGGGGGOO....",
    "...OGYGGGGOO.....",
    "....OGYGGOO......",
    ".....OGGOO.......",
    "......GGO........",
    "......YGO........",
    "......GGO........",
    "......GGO........",
    "......OOO........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = Math.sin(t * Math.PI / 26);
    const x = 7 + Math.round(5 * Math.cos(t * Math.PI / 26));
    const y = 3 + Math.round(2 * a);
    cone.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const offset = Math.round((i - 7) * .078 * a);
        const ink = i === x && j === y ? "W" : i === x && j === y + 1 ? "Y" : row[i];
        dot(i, j + offset, ink);
      }
    });
    return canvas;
  };
})();
return funnel_8bit;
},
function(){
const teabag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfdf", B: "#575677", C: "#deeeff", F: "#fff1c0",
    W: "#fffefa", O: "#cb905e", J: "#ac6841", T: "#deb489",
    U: "#43b746", L: "#b1ed58", N: "#167341"
  };
  const bag = [
    "...AABAA...",
    "..CFWBWFC..",
    ".CFFFFFFFC.",
    "CFFFFFFFFFC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CFFFFFFFFFC",
    ".CCCCCCCCC."
  ];
  const tea = [
    "..OO...O.",
    ".OOJOJOOO",
    "OJTTOOOOJ",
    "JOOJOTJOO",
    ".OOJJOOJ."
  ];
  const tag = [
    "UUUU",
    "ULUU",
    "UUUU",
    "UUUU",
    "NNNN"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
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
    const t = frame % 54;
    const a = Math.sin(t * Math.PI / 27);
    const lag = Math.sin((t - 7) * Math.PI / 27);
    const dx = -Math.round(.55 * a), dy = Math.round(lag);
    bend(bag, 1, 1, j => -j * .065 * a);
    bend(tea, 2, 8 + Math.round(.53 * lag), j => -(j + 7) * .085 * a);
    line(6, 1, 9, 0, "W");
    line(9, 0, 12 + dx, 1, "W");
    line(12 + dx, 1, 14 + dx, 8 + dy, "W");
    bend(tag, 12 + dx, 7 + dy, j => -j * .13 * lag);
    return canvas;
  };
})();
return teabag_8bit;
},
function(){
const hardhat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdf4b", G: "#ffbd0a", O: "#c56411", D: "#35314e",
    F: "#fffbd0"
  };
  const hat = [
    ".....YYYY........",
    "...GGGGOYYY......",
    "..GYYYYYOGGG.....",
    ".GYYYGGGGOGGG....",
    ".GYYGGGGGOGGG....",
    "GGYGGGGGGGGGGG...",
    "GGOGDGDGGGGGGG...",
    "GGOGGGGGGGYYYYY..",
    "GOOOOOOOGGGGGGGGG",
    "OGGGGGGGGGGOOOOOO",
    "DDDDDDDDDDDDD....",
    "..DDDDDD........."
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
    const t = frame % 50;
    const nod = pulse(t, 3, 14, 19, 28) - .22 * pulse(t, 28, 31, 32, 36);
    hat.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 3 + j - Math.round((i - 1) * .098 * nod), row[i]);
      }
    });
    if (t >= 27 && t < 44) {
      const x = 3 + Math.round((t - 27) / 3);
      const y = 5 + Math.round((x - 7) ** 2 / 7);
      dot(x, y, "F", t < 30 || t > 39 ? 1 : 2);
    }
    return canvas;
  };
})();
return hardhat_8bit;
},
function(){
const foodcan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", D: "#35314e", A: "#abc4e5", N: "#0d7951",
    U: "#21b55d", L: "#75ea81", X: "#9bffa5", B: "#505478",
    W: "#fffefb"
  };
  const tin = [
    "...CCCCCCC...",
    ".CDDDDDDDDDC.",
    "CDDDDDDDDDDDC",
    "ACDDDDDDDDDCA",
    ".AACCCCCCCAA.",
    ".NUUUUUUUUNN.",
    ".ULXUUUUUUNN.",
    ".ULXUUUUUUNN.",
    ".ULXUUUUUUNN.",
    ".ULXUUUUUUNN.",
    ".ULXUUUUUUNN.",
    ".ULXUUUUUUNN.",
    ".NUUUUUUUUNN.",
    "CAANNNNNNNAAA",
    ".AACCCCCCCAA."
  ];
  const lid = [
    "..CCCCCCC..",
    "AAABBAABBAA",
    ".AAAAAAAAB."
  ];
  const ring = [
    ".WWW.",
    "WB.BW",
    ".WWW.",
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
    const lift = pulse(t, 7, 20, 25, 39);
    const flip = pulse(t, 3, 14, 28, 44);
    paint(tin, 2, 2);
    stretch(lid, 0, 0, 1, 1 - .46 * lift, 3, 3);
    if (flip < .5) paint([".WWW.", "WB.BW", ".WWW."], 6, 2);
    else paint(ring, 6, 1 - Math.round(lift));
    return canvas;
  };
})();
return foodcan_8bit;
},
function(){
const sprayer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4dcfff", c: "#148cef", b: "#1552af", n: "#a6f2ff",
    S: "#485184", A: "#abc7ea", W: "#ffffff", X: "#1adac3",
    Z: "#008c9a", z: "#9effe4"
  };
  const bottle = [
    "..dddddddd...",
    ".cccccccccbbc",
    ".bbbccccccbbc",
    "....bbbb.....",
    "...bcccb.....",
    "...nnSnA.....",
    "...nnSnA.....",
    "...WnSnA.....",
    "..AnnSnnA....",
    ".AWnnSnnnA...",
    ".AWnnSnnnA...",
    "AnnnnSnnnnA..",
    "AXXXXSXXXXA..",
    "AXXXXSXXXXA..",
    "AXXXXSXXXXA..",
    "AXXXXSXXXXA..",
    ".AAAAAAAA...."
  ];
  const lever = [
    "ZZ..",
    ".ZX.",
    ".ZX.",
    "..ZX",
    "...Z"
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
    const squeeze = pulse(t, 6, 14, 18, 28);
    paint(bottle, 0, 0);
    bend(lever, 8, 3, j => -.55 * j * squeeze);
    for (let x = 1; x <= 9; x++) {
      if (x === 5) continue;
      const y = 12 + Math.round(Math.cos((3 * x - 15 + t) / 4) * (.38 + .37 * squeeze));
      for (let j = 11; j <= 13; j++) dot(x, j, j < y ? "n" : j === y ? "z" : "X");
    }
    // 噴霧の粒は順にノズルを離れて広がる。
    const drops = [];
    for (let i = 0; i < 7; i++) {
      const age = t - 10 - i;
      if (age < 0 || age > 8) continue;
      const x = 13 + Math.round(age * .375);
      const y = 2 + Math.round(((i * 5) % 7 - 3) * (.12 + age / 15));
      if (drops.some(([u, v]) => Math.abs(u - x) + Math.abs(v - y) <= 1)) continue;
      drops.push([x, y]);
      dot(x, y, age < 3 ? "c" : "n");
    }
    return canvas;
  };
})();
return sprayer_8bit;
},
function(){
const bathroomscale_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", B: "#485184", A: "#abc7ea", C: "#daefff",
    X: "#1adac3", z: "#9effe4", Z: "#008c9a", R: "#f33743"
  };
  const base = [
    "..WWWWWWWWWWWWW..",
    ".WWWWBBBABBBWWWW.",
    "WWWWBAWBAWBABWWWW",
    "WWWWWACCCCCAWWWWW",
    "WWWWWWABBBAWWWWWW",
    "WWXXXWWWWWWWXXXWW",
    "WXzXXZWWWWWXzXXZW",
    "WXXXXZWWWWWXXXXZW",
    "WXXXXZWWWWWXXXXZW",
    "WXXXXZWWWWWXXXXZW",
    "WWZZZWWWWWWWZZZWW",
    ".ACCCCCCCCCCCCCA.",
    "..BBBBBBBBBBBBB.."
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
    const t = frame % 52;
    const press = pulse(t, 4, 15, 25, 36);
    const y = 1 + Math.round(press);
    paint(base, 0, y);
    const a = -.76 + 1.32 * press + .23 * pulse(t, 13, 16, 17, 22);
    line(8, y + 4, 8 + Math.round(3.2 * Math.sin(a)), y + 4 - Math.round(3 * Math.cos(a)), "R");
    return canvas;
  };
})();
return bathroomscale_8bit;
},
function(){
const plunger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#f87f86", R: "#d93144", E: "#ba1e39", M: "#861736",
    O: "#cd702f", I: "#ffd588", J: "#ab4e27"
  };
  const cup = [
    "....PPP....",
    "....RRE....",
    "...RMMME...",
    "..PPRRRRE..",
    ".RPRRRRRRE.",
    ".RRRRRRRRE.",
    ".RRRRRRREE.",
    "RPPPRRRRRRR",
    ".EEEEEEEEE."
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
    const t = frame % 48;
    const push = pulse(t, 3, 14, 17, 23) - .23 * pulse(t, 22, 25, 26, 32);
    const rise = Math.round(3 * push);
    dot(7, 1 + rise, "O", 3, 9);
    dot(7, 1 + rise, "I", 1, 8);
    dot(9, 1 + rise, "J", 1, 8);
    const w = 5 + Math.round(push);
    stretch(cup, 0, 0, (2 * w + 1) / 11, (9 - rise) / 9, 8 - w, 8 + rise);
    return canvas;
  };
})();
return plunger_8bit;
},
function(){
const cottonswab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbeaff", W: "#ffffff", A: "#afc6e8", n: "#a6f2ff"
  };
  const swab = [
    "...CWW.",
    "..CWWWW",
    ".CWWWWC",
    "CWWWWC.",
    "CWWCC..",
    ".CCA..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 46;
    const pressure = pulse(t, 6, 17, 20, 31);
    const bow = Math.round(pressure);
    for (let j = 4; j <= 12; j++) {
      const bend = Math.round(pressure * Math.max(0, 1 - Math.abs(j - 8) / 4));
      dot(15 - j + bend, j, "n", 2);
      if (j === 10 && bend) dot(5, 10, "n");
    }
    turn(swab, 3, 2, Math.PI, 3, 14);
    stretch(swab, 0, 0, 1 - .1 * pressure, 1 - .16 * pressure, 10 - bow, bow);
    return canvas;
  };
})();
return cottonswab_8bit;
},
function(){
const electricshaver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#778fbf", B: "#485184", D: "#302d4f", Z: "#008c9a",
    A: "#abc7ea", W: "#ffffff", C: "#daefff", X: "#1adac3",
    b: "#1552af", c: "#148cef", d: "#4dcfff"
  };
  const body = [
    "SBBBBBBBBD",
    "SBBDDDDBBD",
    ".SBBDBBBD.",
    ".SBBDBBBD.",
    ".SBBBBBBD.",
    "..SBBBBD..",
    "..SBBBBD..",
    "..SBBBBD..",
    "..SBDDDB..",
    "..BBZZBB..",
    "..BDDDDB..",
    "..BBAABB..",
    "...BDDB..."
  ];
  const foil = [
    ".WWWWCCCCCC.",
    "AABABABABABA",
    "WCCCCCCCCCCA",
    "BSSSSSSSSSSB",
    ".DDDDDDDDDD."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const on = t >= 7 && t < 35;
    const press = pulse(t, 2, 6, 8, 13) + pulse(t, 30, 34, 36, 40);
    paint(body, 3, 4);
    if (on) {
      dot(7, 13, "X", 2);
      dot(8, 13, "W");
    }
    disc(8, 9, 1, press > .5 ? "b" : "c");
    dot(8, 8 + Math.round(press), "d");
    const x = on ? [0, 1, 0, -1][t % 4] : 0;
    paint(foil, 2 + x, 0);
    return canvas;
  };
})();
return electricshaver_8bit;
}
]);
