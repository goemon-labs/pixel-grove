window.pixelBatch("1391-8bit",[
function(){
const smokepuff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#afb9ce", C: "#dee6f1", W: "#fffcf3"
  };
  const plume = [
    "..AA",
    ".ACA",
    ".AC.",
    "AC..",
    "A..."
  ];
  const cloud = [
    "..CCC..",
    ".CWWCC.",
    "CCCCCCA",
    "CCCCAAA",
    ".AAAAA.",
    "..AAA.."
  ];
  const curl = [
    ".CCC.",
    "CWWCC",
    "CCCAA",
    ".AAA."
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    bend(plume, 7, 12, j => Math.sin(phase * 3) * (4 - j) * .24);
    for (let i = 0; i < 6; i++) {
      const age = t % 10 + i * 10;
      const shape = (i + 6 - Math.floor(t / 10)) % 2;
      const x = 8 + Math.round((1 + age * .027) * Math.sin(age * .14 + phase));
      const y = 13 - Math.round(age * .21);
      const size = (.54 + .8 * pulse(age, 0, 33, 37, 60)) * Math.min(1, (60 - age) / 13);
      const part = shape ? curl : cloud;
      stretch(part, shape ? 2 : 3, shape ? 2 : 3, size, size, x, y);
      if (age > 35 && age < 55) {
        const side = shape ? 1 : -1;
        const s = .48 * (55 - age) / 20;
        stretch(curl, 2, 2, s, s, x + side * 3, y - 1);
      }
    }
    return canvas;
  };
})();
return smokepuff_8bit;
},
function(){
const explosion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ef360e", o: "#ff5b05", G: "#ffac0c", Y: "#ffec40",
    W: "#fffdeb", E: "#cd1914"
  };
  const blast = [
    "........R........",
    "..R....RRR.......",
    "..RRR..RRRR...R..",
    "...RRRRRRRRRRRR..",
    "...RRRRRRRRRRR...",
    "...RRRRRRRRRRR...",
    "RRRRRRRRRRRRRRRRR",
    ".RRRRRRRRRRRRRRR.",
    "..RRRRRRRRRRRRR..",
    "...RRRRRRRRRRRR..",
    "..RRRRRRRRRRRRRR.",
    ".RRRRRRRRRRRRRRRR",
    "...RRRRRRRRRRR...",
    "...RRRRRRRRRRRR..",
    "..RRR..RRRR...RR.",
    "..R.....RR.......",
    ".........R......."
  ];
  const flame = [
    ".RRR.",
    "RoGGo",
    "oGYGo",
    "RoGoR",
    ".RRR."
  ];
  const core = [
    ".......Y....",
    "...Y..YW....",
    "...YYYYWY.Y.",
    ".YYWWWWWWYY.",
    "..YWWWWWWWYY",
    "YYWWWWWWWWY.",
    ".YWWWWWWWYY.",
    "..YWWWWWWWYY",
    ".YYYWWWWYY..",
    "...YWYYYY...",
    "...Y....Y..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const age = (t + 9) % 36;
    const pop = pulse(age, 0, 6, 9, 21);
    const bloom = .24 + .76 * pop;
    if (age > 3 && age < 20) disc(8, 8, Math.round(6 * pulse(age, 3, 9, 16, 20)), "E");
    stretch(blast, 8, 8, bloom, bloom, 8, 8);
    for (let i = 0; i < 9; i++) {
      const life = age - (i * 5) % 4;
      if (life <= 0 || life >= 27) continue;
      const a = i * Math.PI * 2 / 9 + .2;
      const distance = Math.min(6.3, 1.15 + life * .37);
      const x = 8 + Math.round(Math.cos(a) * distance);
      const y = 8 + Math.round(Math.sin(a) * distance);
      const size = .16 + pulse(life, 0, 7, 10, 26) * (i % 2 ? 1.05 : .86);
      stretch(flame, 2, 2, size, size, x, y);
      if (life > 17 && life < 24) {
        const px = 8 + Math.round(8 * Math.cos(a + .24));
        const py = 8 + Math.round(8 * Math.sin(a + .24));
        dot(px, py, life < 20 ? "Y" : "o");
      }
    }
    const flash = .18 + .89 * pulse(age, 0, 4, 6, 20) + .13 * pulse(age, 25, 30, 32, 36);
    stretch(core, 6, 5, flash, flash, 8, 8);
    return canvas;
  };
})();
return explosion_8bit;
},
function(){
const fireball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#d7161c", o: "#ff5b09", G: "#ffac0b", Y: "#ffe933",
    W: "#ffffed", R: "#fa3419"
  };
  const fire = [
    ".......EE........",
    "........EooooE...",
    "....EEEooGGGGoo..",
    "......ooGGGGGGoo.",
    ".EEEooooGGYYYGGoE",
    "...ooGGYYYYYYYGoE",
    "..EEooooYYYYYGGoE",
    ".....EoooGGGGGooE",
    "....EEEoooGGGooE.",
    ".......EEooooEE..",
    "......E.........."
  ];
  const heart = [
    "..YYY..",
    ".YWWWW.",
    "YWWWWWY",
    "YWWWWWY",
    ".YWWWW.",
    "..YYY.."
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
    const t = frame % 32;
    const phase = t * Math.PI / 16;
    fire.forEach((row, j) => {
      const drift = 1.1 * Math.sin(phase * 2 + 1.12 * j);
      for (let x = 0; x < row.length; x++) {
        const k = x - Math.round(Math.max(0, 1 - x / 10) * drift);
        if (k >= 0 && k < row.length) dot(x, j + 3, row[k]);
      }
    });
    const size = 1 + .09 * Math.sin(phase * 2);
    stretch(heart, 3, 3, size, size, size > 1.07 ? 11 : 12, 8);
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 5) % 16;
      const x = 7 - Math.round(age * .45);
      const y = [5, 9, 12][i] + Math.round(Math.sin(phase * 2 + i) * .72);
      dot(x, y, age < 9 ? "G" : "R", age < 10 ? 2 : 1);
    }
    return canvas;
  };
})();
return fireball_8bit;
},
function(){
const slash_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", n: "#9af5ff", d: "#39d9ff", b: "#0b61bb"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const u = (t + 14) % 36;
    const head = Math.min(1, .085 + u * .07);
    const tail = Math.min(.94, Math.max(0, (u - 16) / 20));
    const bright = 1 - Math.min(1, Math.max(0, (u - 14) / 8));
    const points = [];
    for (let step = 0; step <= 32; step++) {
      const p = step / 32;
      if (p < tail || p > head) continue;
      const curve = Math.sin(Math.PI * p);
      const x = Math.round(p * 16 - 3.1 * curve);
      const y = x + 16 - step;
      const taper = Math.min(1, (head - p) * 6, (p - tail) * 5);
      const width = Math.round(2.7 * curve * taper * (1 - tail));
      const gleam = bright * Math.max(0, 1 - (head - p) * 3);
      points.push({x, y, width, gleam});
    }
    for (let radius = 3; radius >= 0; radius--) {
      for (const {x, y, width, gleam} of points) {
        if (radius > width) continue;
        const ink = radius === 0 || radius === 1 && gleam > .52 ? "W"
          : radius === 1 ? "n" : radius === 2 ? "d" : "b";
        for (let j = -radius; j <= radius; j++) {
          const w = radius - Math.abs(j);
          const left = Math.max(0, x - w), right = Math.min(16, x + w);
          if (y + j >= 0 && y + j <= 16) dot(left, y + j, ink, right - left + 1);
        }
      }
    }
    return canvas;
  };
})();
return slash_8bit;
},
function(){
const sparkle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffeff", G: "#ffbd19", Y: "#ffeb67"
  };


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
    const u = (t + 15) % 48;
    const vertical = pulse(u, 0, 11, 18, 39);
    const width = pulse(u, 5, 16, 21, 43);
    const shine = pulse(u, 9, 17, 21, 35);
    const h = Math.round(8 * (.42 + .58 * vertical));
    const w = Math.round(7 * (.42 + .58 * width));
    const light = .29 + .77 * shine;
    for (let y = -h; y <= h; y++) {
      for (let x = -w; x <= w; x++) {
        const nx = Math.abs(x) / w, ny = Math.abs(y) / h;
        const edge = Math.sqrt(nx) + Math.sqrt(ny);
        if (edge > 1.09) continue;
        const core = Math.sqrt(Math.abs(x) / (4 * light)) + Math.sqrt(Math.abs(y) / (5 * light));
        const ink = core <= 1 ? "W" : edge > .94 ? "G" : "Y";
        dot(8 + x, 8 + y, ink);
      }
    }
    return canvas;
  };
})();
return sparkle_8bit;
},
function(){
const openhand_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdf72", G: "#ffbf32", T: "#f2911d"
  };
  const palm = [
    "......YY.......",
    "...YY.YG.......",
    "...YG.YG.YY....",
    "...YG.YG.YG....",
    "...YG.YG.YG....",
    "YY.YG.YG.YG....",
    "YG.YG.YG.YG....",
    ".YGYGGGGGGG....",
    ".YYYGGGGGGG...Y",
    ".YYYGGGGGGG..YG",
    "..YYGGGGGGGGYGG",
    "..YYGGGGGGGTGG.",
    "..YGGGGGGGTGG..",
    "...YGGGGGGGG...",
    "....GGGGGGG....",
    "....GGGGGG.....",
    "....GGGGGG....."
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
    const t = frame % 64;
    const wave = Math.sin(t * Math.PI / 16) * pulse(t, 1, 8, 48, 62);
    const pose = Math.round(wave * 3);
    const lag = Math.sin((t - 2) * Math.PI / 16) * pulse(t, 3, 10, 50, 64);
    palm.forEach((row, j) => {
      const dx = Math.round(pose * Math.pow(Math.max(0, 1 - j / 14), 1.7));
      for (let i = 0; i < row.length; i++) {
        const shift = i < 3 && j < 8 ? Math.round((lag - wave) * 2) : 0;
        if (j === 7 && shift < 0) dot(i + 1 + dx, j, row[i]);
        dot(i + 1 + dx, j + shift, row[i]);
      }
    });
    return canvas;
  };
})();
return openhand_8bit;
},
function(){
const bootprint_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#372638", B: "#594459", K: "#20172a", S: "#806477",
    A: "#9f8492", C: "#bda4aa", n: "#dcc2bc"
  };
  const sole = [
    ".......DDDDD..",
    ".....DBBBBBBD.",
    "....DBKKKBBBBD",
    "...DBBBBKKKBBB",
    "..DKKBBBBBKKBD",
    ".DBBKKKBBBBBDD",
    ".DBBBBBKKKBDD.",
    "DKKKBBBBBKKD..",
    "DDBBKKKBBBD...",
    ".DDDBBKKBD....",
    "....DDDBD.....",
    "......DD......"
  ];
  const heel = [
    "..DD....",
    ".DBBKD..",
    "DDBBKKD.",
    "DBKKBBBD",
    "DDBBBBD.",
    ".DDDD..."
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
    const cycle = (t + 16) % 48;
    for (const part of [heel, sole]) {
      const left = part === heel ? 1 : 3, top = part === heel ? 11 : 0;
      part.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const x = left + i, y = top + j;
          const delay = Math.round((x - y + 16) / 2);
          const ink = pulse(cycle, delay, delay + 6, delay + 16, delay + 29);
          const index = ["K", "D", "B", "S"].indexOf(row[i]);
          const tone = index + Math.round(3 * (1 - ink));
          dot(x, y, ["K", "D", "B", "S", "A", "C", "n"][tone]);
        }
      });
    }
    return canvas;
  };
})();
return bootprint_8bit;
},
function(){
const brokenheart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", W: "#fffffb", E: "#cd1737"
  };
  const left = [
    "..RRR..",
    ".RPPRR.",
    "RPWRRRR",
    "RWRRRR.",
    "RRRRR..",
    "RRRRRR.",
    "ERRRRR.",
    ".ERRRRR",
    "..ERRR.",
    "...ERR.",
    "....ER.",
    ".....E."
  ];
  const right = [
    ".....RRR..",
    "....RPPRR.",
    "...RPRRRRR",
    "..RRRRRRRR",
    ".RRRRRRRRR",
    "..RRRRRRRR",
    "...RRRRRRE",
    "...RRRRRE.",
    "..RRRRRE..",
    "..RRRRE...",
    "..RRRE....",
    "..RRE.....",
    "...E......"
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
    const t = frame % 52;
    const split = pulse(t, 6, 14, 28, 45);
    const shake = t > 13 && t < 27 ? [0, 1, 0, -1][t % 4] : 0;
    const gap = Math.round(split);
    paint(left, 1 - gap + Math.max(0, -shake), 2 - gap);
    paint(right, 6 + gap - Math.max(0, shake), 2 + gap);
    return canvas;
  };
})();
return brokenheart_8bit;
},
function(){
const rssfeed_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb530", Y: "#ffe17a", O: "#f0650b", T: "#ff8614",
    W: "#fffeff"
  };
  const beacon = [
    ".GGG.",
    "GYGGO",
    "GGGGO",
    "GGGGO",
    ".OOO."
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
    const t = frame % 60;
    const pop = pulse(t, 2, 7, 9, 16);
    const lift = Math.round(.72 * pop);
    beacon.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, 12 + j - lift, row[i]);
    });
    for (const [radius, lag] of [[10.6, 8], [16.35, 20]]) {
      const flash = pulse(t, lag, lag + 6, lag + 9, lag + 22);
      const travel = (t - lag) * .092;
      for (let y = 0; y <= 16; y++) {
        for (let x = 0; x <= 16; x++) {
          const d = radius - Math.hypot(x, 16 - y);
          if (d < 0 || d > 3.25) continue;
          const angle = Math.abs(Math.atan2(x, 16 - y) - travel);
          let ink = d > 2.55 ? "O" : flash > .5 ? "G" : "T";
          if (flash > 0 && angle < .23) ink = angle < .11 ? "W" : "Y";
          dot(x, y, ink);
        }
      }
    }
    return canvas;
  };
})();
return rssfeed_8bit;
},
function(){
const eject_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be"
  };
  const arrow = [
    "........d........",
    ".......ddd.......",
    "......ddccc......",
    ".....ddccccc.....",
    "....ddccccccc....",
    "...ddccccccccc...",
    "..ddccccccccccc..",
    ".dcccccccccccccc.",
    "bbbbbbbbbbbbbbbbb"
  ];
  const bar = [
    ".ddddddddddddddd.",
    "ccccccccccccccccc",
    ".bbbbbbbbbbbbbbb."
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
    const t = frame % 52;
    const press = pulse(t, 4, 8, 11, 16);
    const jump = pulse(t, 10, 16, 17, 27);
    const settle = pulse(t, 27, 29, 30, 34);
    const dy = Math.round(.7 * press - 1.8 * jump * (2 - jump) + .72 * settle);
    paint(bar, 0, 13 + Math.round(.75 * press));
    paint(arrow, 0, 2 + dy);
    return canvas;
  };
})();
return eject_8bit;
}
]);
