window.pixelBatch("1661-8bit",[
function(){
const jumprope_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", P: "#ff7f7d", E: "#bd1734", A: "#abc4e5",
    G: "#ffc523"
  };
  const grip = [
    ".R.",
    "PRR",
    "RRR",
    "RRR",
    "RRR",
    "EEE",
    "AAA",
    ".G."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const phase = 2 * Math.PI * t / 52;
    const wave = Math.sin(phase);
    const bounce = Math.round(.7 * wave);
    let x = 2, y = 8;
    for (let i = 0; i <= 36; i++) {
      const u = Math.PI * i / 36;
      const px = 8 + Math.round(-6 * Math.cos(u) + wave * Math.sin(u));
      const py = 8 + Math.round(6.6 * Math.sin(u) + .8 * Math.sin(2 * u + phase) - .55 * wave);
      line(x, y, px, py, "G");
      x = px;
      y = py;
    }
    turn(grip, 1, 7, .17 + .115 * wave, 2, 8 + bounce);
    turn(grip, 1, 7, -.19 - .115 * Math.sin(phase - 1), 14, 8 - bounce);
    return canvas;
  };
})();
return jumprope_8bit;
},
function(){
const soccergoal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8ea4c4", A: "#abc4e5", C: "#daeefe", B: "#445379",
    W: "#fffefb"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    line(13, 3, 16, 12, "S");
    dot(3, 12, "A", 14);
    line(0, 14, 3, 12, "C");
    line(13, 14, 16, 12, "C");
    function knot(i, j) {
      const timing = t - Math.abs(2.5 - i) * 2;
      const tension = pulse(timing, 3, 12, 13, 24) - .38 * pulse(timing, 21, 28, 29, 36);
      const shift = Math.round(1.8 * tension * Math.sin(Math.PI * i / 5) * Math.sin(Math.PI * j / 3));
      return [1 + Math.round(2.4 * i + j * .9) + shift, 4 + Math.round(j * 2.6) - Math.round(shift * .65)];
    }
    for (let j = 0; j <= 3; j++) {
      for (let i = 0; i <= 5; i++) {
        const [x, y] = knot(i, j);
        if (i < 5) line(x, y, ...knot(i + 1, j), "S");
        if (j < 3) line(x, y, ...knot(i, j + 1), "B");
        dot(x, y, "A");
      }
    }
    dot(0, 2, "W", 14, 2);
    dot(0, 3, "W", 1, 12);
    dot(13, 3, "W", 1, 12);
    return canvas;
  };
})();
return soccergoal_8bit;
},
function(){
const basketballhoop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#15295e", d: "#4dcfff", c: "#148cef", W: "#ffffff",
    E: "#bd1734", C: "#daefff", R: "#f33743"
  };
  const board = [
    ".aaaaaaaaaaaaaaa.",
    "addddddddddddccca",
    "addddddddddccccca",
    "addddWWWWWWWcccca",
    "addddWdddccWcccca",
    "addddWddcccWcccca",
    "addddWcccccWcccca",
    "adcccWWWWWWWcccca",
    "acccccccaaaccccca",
    ".aaaaaaaaaaaaaaa."
  ];
  const rim = [
    "..EEEEEEE..",
    ".E.......E.",
    "E.........E"
  ];
  const net = [
    "W.C.C.C.W",
    ".W.C.C.W.",
    ".WC.C.CW.",
    ".W.C.C.W.",
    "..W.C.W..",
    "..WC.CW..",
    "..WWWWW.."
  ];
  const lip = [
    "R.........R",
    ".RRRRRRRRR."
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
    const t = frame % 50;
    const hit = pulse(t, 6, 12, 14, 22);
    const wind = pulse(t, 9, 17, 19, 29) - .48 * pulse(t, 25, 31, 33, 42);
    const y = Math.round(.74 * hit);
    paint(board, 0, 0);
    paint(rim, 3, 6 + y);
    bend(net, 4, 9 + y, row => (row - 1) * .32 * wind);
    paint(lip, 3, 8 + y);
    return canvas;
  };
})();
return basketballhoop_8bit;
},
function(){
const vaultingbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#dbecff", A: "#9fb7dc", T: "#ec9345",
    J: "#ab4e27", K: "#281524"
  };
  const pad = [
    ".WWWWWWWWW.",
    "WWWWWWWWWWW",
    "CWWWWWWWWWC",
    "ACCCCCCCCCA",
    ".AAAAAAAAA."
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
    const t = frame % 44;
    const recoil = pulse(t, 5, 14, 15, 21) - .25 * pulse(t, 21, 25, 26, 32);
    for (let i = 0; i < 4; i++) {
      const x = 3 - i, y = 5 + i * 3;
      const width = 11 + i * 2;
      dot(x, y, "T", width, 2);
      dot(x, y + 2, "J", width);
      dot(7, y + 1, "K", 3);
      dot(x, y, "A", 1, 2);
      dot(16 - x, y, "A", 1, 2);
    }
    const h = 4 - Math.round(recoil < 0 ? 3 * recoil : 1.4 * recoil);
    stretch(pad, 5, 0, 1 + .05 * recoil, h / 5, 8, 5 - h);
    return canvas;
  };
})();
return vaultingbox_8bit;
},
function(){
const gymrings_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", T: "#ec9345", A: "#9bb8e4", B: "#344978",
    D: "#1c1f3e"
  };
  const ring = [
    "..III..",
    ".I...T.",
    "I.....T",
    "T.....T",
    "T.....T",
    ".T...T.",
    "..TTT.."
  ];
  const tie = [
    "AAA",
    ".B."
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
    const t = frame % 52;
    for (const side of [-1, 1]) {
      const sway = Math.sin(t * Math.PI / 26 - side * .19);
      const x = 8 + side * 4;
      const shift = Math.round(sway);
      const y = 10 - Math.round(sway * sway);
      line(x, 0, x + shift, 9, "B");
      line(x - 1, 0, x + shift - 1, 9, "D");
      paint(ring, x + shift - 3, y);
      paint(tie, x + shift - 1, 8);
    }
    return canvas;
  };
})();
return gymrings_8bit;
},
function(){
const startingblock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc7ea", d: "#4dcfff", S: "#778fbf", c: "#148cef",
    b: "#1552af", G: "#ffbf24", a: "#15295e", C: "#daefff",
    W: "#ffffff"
  };
  const rear = [
    "....AAAAAA",
    "...AddddAS",
    "..AccccASS",
    ".AccccASSS",
    "AbbbbASGSS",
    "aaaaaSSSSS"
  ];
  const rail = [
    "..CCCCCCCCCCCCCCC",
    ".ASASASASASASASA.",
    "WWWWWWWWWWWWWWW..",
    "AAAAAAAAAAAAAAS.."
  ];
  const pedal = [
    "...AAAAAA",
    "..AccccAG",
    "..AccccAS",
    ".AccccASS",
    "AbbbbASSS",
    "aaaaaSSSS"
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
    const t = frame % 52;
    const advance = pulse(t, 3, 18, 22, 40);
    paint(rear, 7, 2);
    paint(rail, 0, 6);
    turn(pedal, 6, 2, -.18 * advance, 7 + Math.round(4 * advance), 10);
    return canvas;
  };
})();
return startingblock_8bit;
},
function(){
const hulahoop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", G: "#ffc523", c: "#198be8", U: "#43b746"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const angle = 2 * Math.PI * t / 52;
    const tilt = .32 * Math.sin(angle);
    const radius = 5 + Math.cos(angle) * .67;
    const bands = ["R", "G", "c", "U"];
    for (let y = -7; y <= 7; y++) {
      for (let x = -8; x <= 8; x++) {
        const v = (y - x * tilt) / radius, u = x / 7.32;
        const width = (Math.hypot(u, v) - 1) * (radius + (7.32 - radius) * Math.abs(u));
        if (Math.abs(width) > 1.03) continue;
        const sector = Math.floor((Math.atan2(v, u) - angle) * 4 / Math.PI + 16);
        dot(x + 8, y + 8, bands[sector % 4]);
      }
    }
    return canvas;
  };
})();
return hulahoop_8bit;
},
function(){
const kettlebell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", Q: "#284575", Z: "#3c6999",
    B: "#24335b"
  };
  const body = [
    "...AAAAAAA...",
    "..ACCCCCCAA..",
    ".AC.......AA.",
    ".CC.......AA.",
    ".CC.......AA.",
    ".CC..QQQ..AA.",
    "..CQQQQQQQA..",
    "..QZZZQQQQB..",
    ".QZCCZQQQQQB.",
    ".QZZQQQQQQQB.",
    "QQQQQQQQQQQQB",
    "QQQQQQQQQQQQB",
    "QQQQQQQQQQQQB",
    ".QQQQQQQQQQB.",
    "..BQQQQQQQB..",
    "..BBBBBBBBB.."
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
    const t = frame % 54;
    const angle = .17 * Math.sin(t * Math.PI / 27);
    bend(body, 2, 0, y => (2 - y) * angle);
    const drop = Math.round(angle * 4);
    if (drop !== 0) {
      const cx = 8 + Math.round(-13 * angle);
      const x = drop > 0 ? cx + 1 : cx - 4;
      dot(x, 16, "B", 4);
    }
    return canvas;
  };
})();
return kettlebell_8bit;
},
function(){
const punchingbag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", G: "#ffc523", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", M: "#7a1536", A: "#abc4e5"
  };
  const bag = [
    ".D.....D.",
    "DDDDDDDDD",
    "DGDDDDDGD",
    "ERPRRRRRE",
    "ERPRRRRRE",
    "ERPRRRRRE",
    "ERRRRRRRE",
    "ERRRRRRRE",
    "ERRRRRRRE",
    "ERRRRRRRE",
    "DDDDDDDDD",
    "DDDDDDDDD",
    ".MMMMMMM."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const hit = pulse(t, 3, 13, 15, 25) - .53 * pulse(t, 23, 30, 32, 40) + .18 * pulse(t, 39, 45, 46, 52);
    const lag = Math.sin(t * Math.PI / 29) * pulse(t, 3, 11, 29, 45);
    const angle = -.22 * hit - .028 * lag;
    const pivot = 8 + Math.round(.95 * hit);
    for (const side of [-1, 1]) {
      const dx = side * 3;
      line(8, 0, pivot + dx, 4 + Math.round(dx * angle), "A");
    }
    turn(bag, 4, 1, angle, pivot, 5);
    return canvas;
  };
})();
return punchingbag_8bit;
},
function(){
const golfball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", C: "#d2e6ff", A: "#a7bdd9", S: "#7e91b0"
  };
  const ball = [
    ".....WWWWW.....",
    "...WWWWWWWWW...",
    "..WWWWWWWWWWC..",
    ".WWWWWWWWWWWCC.",
    ".WWWWWWWWWWWCC.",
    "WWWWWWWWWWWWCCC",
    "WWWWWWWWWWWCCCC",
    "WWWWWWWWWWCCCCC",
    "WWWWWWWWWCCCCCA",
    "WWWWWWWCCCCCCAA",
    ".CCCCCCCCCCCAA.",
    ".CCCCCCCCCCAAA.",
    "..CCCCCCCAAAA..",
    "...CCCAAAAAA...",
    ".....AAAAA....."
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
    const roll = pulse(t, 4, 18, 22, 40) - .14 * pulse(t, 38, 43, 44, 49);
    const dx = Math.round(roll);
    paint(ball, 1 + dx, 1);
    for (let band = -3; band <= 3; band++) {
      const lat = band * .37;
      const radius = Math.cos(lat) * 6;
      const count = Math.round(Math.cos(lat) * 12);
      for (let i = 0; i < count; i++) {
        const a = (i + (band % 2) * .5) * 2 * Math.PI / count + roll * .48;
        const depth = Math.cos(a);
        if (depth < .38) continue;
        const x = Math.round(radius * Math.sin(a));
        const y = Math.round(band * 2);
        dot(8 + x + dx, 8 + y, x + y < -2 ? "C" : x + y < 4 ? "A" : "S");
      }
    }
    return canvas;
  };
})();
return golfball_8bit;
}
]);
