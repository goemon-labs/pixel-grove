window.pixelBatch("1691-8bit",[
function(){
const battle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", W: "#ffffff", R: "#fa3447", O: "#e67926",
    G: "#ffbf24", c: "#108cf1", Y: "#fff18b"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const draw = pulse(t, 3, 10, 11, 16);
    const hit = pulse(t, 15, 17, 18, 24);
    const angle = -Math.PI / 4 - .52 * draw + .038 * hit;
    const shift = Math.round(.63 * hit - 4.15 * draw);
    const reach = 1 - .15 * draw;
    for (const side of [1, -1]) {
      const point = (u, v) => [
        8 + side * (shift + Math.round((u * Math.cos(angle) - v * Math.sin(angle)) * reach)),
        8 + Math.round((u * Math.sin(angle) + v * Math.cos(angle)) * reach)
      ];
      for (let y = -8; y <= 8; y++) {
        for (let x = -8; x <= 8; x++) {
          const along = ((x - shift) * Math.cos(angle) + y * Math.sin(angle)) / reach;
          const across = (y * Math.cos(angle) - (x - shift) * Math.sin(angle)) / reach;
          if (along >= -4.6 && along <= 10.1 && Math.abs(across) <= Math.min(1.35, (10.1 - along) * .63)) {
            dot(8 + side * x, 8 + y, across > .25 ? "A" : "W");
          }
        }
      }
      line(...point(-10, 0), ...point(-4, 0), "R");
      line(...point(-4.9, -3.1), ...point(-4.9, 3.1), "O");
      line(...point(-4, -3.1), ...point(-4, 3.1), "G");
      dot(...point(-4, 0), "c");
      dot(...point(-10, 0), "G");
    }
    if (t >= 16 && t <= 23) {
      const radius = Math.round(2 + (t - 16) * .58);
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const x = 8 + dx * radius, y = 8 + dy * radius;
        if (hit > .7) spark(x, y, "Y");
        dot(x, y, hit > .55 ? "W" : "G");
      }
      if (t <= 19) spark(8, 8);
    }
    return canvas;
  };
})();
return battle_8bit;
},
function(){
const inventory_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", G: "#ffbf55", O: "#cd702f", J: "#ab4e27",
    j: "#541f25", F: "#fff1c0", I: "#ffd588", b: "#1a54b2",
    n: "#bdffff", d: "#55cdff", T: "#ec9345"
  };
  const lid = [
    "....HGGGH....",
    ".HHHHOOOHHHH.",
    "HJJJJJJJJJJJH",
    "HJJJJJJJJJJJH",
    "HJJJJJJJJJJJH",
    "HHHHHHHHHHHHH",
    "HHHHHHHHHHHHH"
  ];
  const pouch = [
    "..jjjjjjjjjjjjj..",
    ".jjjjjjjjjjjjjjj.",
    ".jjjjjjjjjjjjjjj.",
    "JOjjjjjjjjjjjjjOJ",
    "OOjjjjjjjjjjjjjOO",
    "GGjjjjjjjjjjjjjGG",
    "OOjjjjjjjjjjjjjOO",
    "OOHHHHHHHHHHHHHOO",
    ".HHHHHHHHHHHHHHH.",
    "..JJJJJJJJJJJJJ.."
  ];
  const slots = [
    "HHHHHHHHHHHHH",
    "HFFFHFFFHFFFH",
    "HIIIHIIIHIIIH",
    "HIIIHIIIHIIIH",
    "HHHHHHHHHHHHH",
    "HFFFHFFFHFFFH",
    "HIIIHIIIHIIIH",
    "HHHHHHHHHHHHH"
  ];
  const focus = [
    "bbbbb",
    "bnnnb",
    "bdddb",
    "bdddb",
    "bbbbb"
  ];
  const flap = [
    "HHHHHOOOHHHHH",
    "OTTTTOGOTTTTO",
    "OOOOOGHGOOOOO",
    "JOOOOOOOOOOOJ",
    ".JJJJJJJJJJJ."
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
    const t = frame % 60;
    const open = pulse(t, 3, 14, 38, 51);
    const move = pulse(t, 14, 23, 26, 34);
    stretch(lid, 6, 7, 1, .7 + .3 * open, 8, 7);
    paint(pouch, 0, 6);
    const y = 3 + Math.round(3 * (1 - open));
    paint(slots, 2, y);
    paint(focus, 2 + Math.round(8 * move), y);
    paint(flap, 2, 11);
    return canvas;
  };
})();
return inventory_8bit;
},
function(){
const cooldown_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#def3ff", a: "#12286e", W: "#ffffff", n: "#9af4ff",
    h: "#764af4", c: "#108cf1", B: "#4b5b91", D: "#32305b"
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const time = (t + 13) % 54;
    const fill = Math.min(1, time / 42);
    const flash = pulse(time, 41, 45, 47, 53);
    disc(8, 8, 8, "C");
    for (let y = -7; y <= 7; y++) {
      for (let x = -7; x <= 7; x++) {
        const d = x * x + y * y;
        if (d > 53) continue;
        if (d > 40) {
          dot(8 + x, 8 + y, fill < 1 ? "a" : flash > .6 ? "W" : "n");
          continue;
        }
        const a = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
        const ink = a < fill ? (d > 18 ? "h" : "c") : (y < -2 ? "B" : "D");
        dot(8 + x, 8 + y, ink);
      }
    }
    if (fill < 1) {
      const angle = fill * Math.PI * 2;
      const x = 8 + Math.round(5 * Math.sin(angle)), y = 8 - Math.round(5 * Math.cos(angle));
      line(8, 8, x, y, "W");
      spark(x, y);
    }
    return canvas;
  };
})();
return cooldown_8bit;
},
function(){
const poisonstatus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#9a40d7", i: "#e48cff", g: "#672097", C: "#def3ff",
    f: "#401364", W: "#ffffff"
  };
  const drop = [
    "......h......",
    ".....hhh.....",
    ".....hhh.....",
    "....hhhhh....",
    "...hhhhhhh...",
    "...ihhhhhhh..",
    "..ihhhhhhhh..",
    ".hihhhhhhhhh.",
    ".hhhhhhhhhhh.",
    "hhhhhhhhhhhhg",
    "hhhhhhhhhhhhg",
    "ghhhhhhhhhhhg",
    ".ghhhhhhhhhg.",
    "..ggghhhggg..",
    "...ggggggg..."
  ];
  const skull = [
    ".CCCCC.",
    "CCCCCCC",
    "CffCffC",
    "CffCffC",
    ".CCfCC.",
    ".CCCCC.",
    ".C.C.C."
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
    const t = frame % 48;
    const phase = Math.PI * t / 24;
    const height = 15 + 2 * Math.round(.7 * Math.sin(phase));
    stretch(drop, 0, 0, 1, height / 15, 2, (17 - height) / 2);
    for (const i of [0, 1, 2]) {
      const u = (t + i * 8) % 24;
      const y = 13 - Math.round(u / 3);
      const x = Math.round((i === 1 ? -1 : 1) * (4.8 - Math.abs(y - 9) * (y < 9 ? .44 : .27)));
      dot(8 + x, y, i === 0 ? "W" : "i");
    }
    const blink = t >= 17 && t < 24;
    skull.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        dot(5 + i, 7 + j, blink && ink === "C" ? "W" : ink);
      }
    });
    return canvas;
  };
})();
return poisonstatus_8bit;
},
function(){
const zoomout_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", a: "#12286e", b: "#1252ba", c: "#108cf1",
    C: "#def3ff", n: "#9af4ff", d: "#40cdff", W: "#ffffff"
  };
  const handle = [
    "A......",
    "AAA....",
    ".AAa...",
    "..abc..",
    "...abb.",
    "....abb",
    ".....ab"
  ];
  const lens = [
    "....CCCCC....",
    "..CCnnnnnCC..",
    ".CnnnnnnnddC.",
    ".CnWWnnnnddC.",
    "CnnWnnnnndddC",
    "CnnnnnnnddddC",
    "CnnnnnddddddC",
    "CnnnddddddddC",
    "CnddddddddddC",
    ".CdddddddcdC.",
    ".CddddddccdC.",
    "..CCddcccCC..",
    "....AAAAA...."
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
    const press = pulse(t, 5, 10, 15, 22);
    const shrink = pulse(t, 8, 18, 23, 35);
    const scale = 1 - .25 * shrink;
    paint(handle, 10, 10);
    stretch(lens, 10, 10, scale, scale, 10, 10);
    const width = 7 - 2 * Math.round(.8 * shrink);
    const pos = 6 + Math.round(shrink);
    dot(pos - (width - 1) / 2, pos + Math.round(.75 * press), "b", width, 2);
    return canvas;
  };
})();
return zoomout_8bit;
},
function(){
const textcursor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1252ba", d: "#40cdff"
  };
  const caret = [
    "bbb...bbb",
    "bbbbbbbbb",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "...bbb...",
    "bbbbbbbbb",
    "bbb...bbb"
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
    const t = frame % 44;
    const step = pulse(t, 8, 13, 24, 31);
    const x = 3 + Math.round(3 * step);
    caret.forEach((row, j) => {
      const lit = Math.abs(j * 3 - (t - 1) * 2) < 9;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(x + i, j, lit ? "d" : "b");
      }
    });
    return canvas;
  };
})();
return textcursor_8bit;
},
function(){
const erasertool_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#40cdff", n: "#9af4ff", c: "#108cf1", b: "#1252ba",
    p: "#ff84a9", u: "#ffced5", r: "#da3973", m: "#991647"
  };
  const rubber = [
    "........dd.....",
    ".......dncc....",
    "......dnnccc...",
    ".....dncccccc..",
    "....dncccccccb.",
    "...ppcccccccbbb",
    "..puppcccccbbb.",
    ".puuupppccbbb..",
    "puuupppppbbb...",
    "rppppppprrb....",
    ".rrpppprrm.....",
    "..rrprrrm......",
    "...rrrrm.......",
    "....mm........."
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
    const rub = pulse(t, 4, 22, 25, 43);
    const fresh = Math.max(0, Math.min(1, (t - 32) / 14));
    const x = Math.round(2 * rub);
    const y = 2 - Math.round(1.6 * pulse(t, 23, 30, 36, 43));
    const start = t <= 32 ? 1 + Math.round(8 * rub) : 1;
    const end = t <= 32 ? 9 : 1 + Math.round(8 * fresh);
    if (end > start && (t < 25 || t > 32)) dot(start, 15, "c", end - start, 2);
    paint(rubber, x, y);
    return canvas;
  };
})();
return erasertool_8bit;
},
function(){
const filltool_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", C: "#def3ff", W: "#ffffff", X: "#16d9b2",
    Z: "#008695", S: "#738ec5", B: "#4b5b91", n: "#9af4ff"
  };
  const pail = [
    "......AA.......",
    ".....ACWW......",
    "....ACCCWW.....",
    "...ACCCCCWW....",
    "..ACCCCCAAWW...",
    ".ACCCCCAAXXXW..",
    "ACCCCAAAXXXXXX.",
    "ACCACAAXZZZZXXX",
    ".AAAAACCCSSSS.X",
    "..AAACCSSSSS...",
    "...CCSSSSS.....",
    "....SSSS.......",
    ".....SS........"
  ];
  const wire = [
    "..SSS",
    ".S...",
    ".S...",
    ".S...",
    ".S...",
    ".S...",
    "..S..",
    "..S..",
    "..S..",
    "..SB.",
    "..BB."
  ];
  const drop = [
    ".X.",
    ".X.",
    "XnX",
    "XXX",
    ".Z."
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
    const pour = pulse(t, 3, 13, 20, 31);
    turn(pail, 6, 7, .19 * pour, 6, 8);
    paint(wire, 3, 1);
    if (t < 24) {
      const fall = Math.max(0, (t - 10) / 14);
      paint(drop, 13, 9 + Math.round(1.3 * pour + 2.3 * fall * fall));
    } else if (t < 32) {
      const splash = pulse(t, 23, 26, 27, 32);
      stretch(drop, 1, 5, 1 + .5 * splash, .46 * (32 - t) / 8, 14, 17);
    } else if (t > 35) {
      const form = Math.min(1, (t - 35) / 14);
      stretch(drop, 1, 0, form, form, 14, 9);
    }
    return canvas;
  };
})();
return filltool_8bit;
},
function(){
const alignleft_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#108cf1", b: "#1252ba", W: "#ffffff"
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
    const first = pulse(t, 3, 14, 18, 23);
    const second = pulse(t, 7, 16, 21, 28);
    const offsets = [0, Math.round(3 * first), Math.round(2 * second), 0];
    [17, 11, 15, 10].forEach((width, i) => {
      const x = offsets[i], y = 1 + 4 * i;
      dot(x, y, "c", width, 2);
      dot(x, y + 2, "b", width);
      if (t >= 28 && t < 36 && Math.abs((t - 28) * 5 - i * 11) < 7) {
        dot(1, y, "W", 2);
      }
    });
    return canvas;
  };
})();
return alignleft_8bit;
},
function(){
const pictureinpicture_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accafa", S: "#738ec5", B: "#4b5b91", a: "#12286e",
    D: "#32305b", c: "#108cf1", d: "#40cdff", b: "#1252ba",
    W: "#ffffff"
  };
  const player = [
    ".AAAAAAAAAAAAAAA.",
    "SBBBBBBBBBBBBBBBS",
    "SBBBBBBBBaaaaaaaS",
    "SBBBBBBBaaaaaaaaS",
    "SBBBBBBaaaaaaaaaS",
    "SBBBBBaaaaaaaaaaS",
    "SBBBBaaaaaaaaaaaS",
    "SBBBaaaaaaaaaaaaS",
    "SBBaaaaaaaaaaaaaS",
    "SBaaaaaaaaaaaaaaS",
    "SaaaaaaaaaaaaaaaS",
    "SDDDDDDDDDDDDDDDS",
    ".SSSSSSSSSSSSSSS."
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
    const shrink = pulse(t, 3, 20, 29, 44);
    const size = 1 - .34 * shrink;
    const lift = Math.round(pulse(t, 29, 34, 35, 42));
    paint(player, 0, 2);
    const w = Math.round(11 * size), h = Math.round(9 * size);
    const x = 16 - w, y = 14 - h - lift;
    dot(x + 1, y, "c", w - 2, h);
    dot(x, y + 1, "c", w, h - 2);
    dot(x + 1, y + 1, "d", w - 2, h - 3);
    dot(x + 1, y + h - 1, "b", w - 2);
    const cx = x + Math.floor(w / 2) - 1;
    const cy = y + Math.floor((h - 1) / 2);
    const radius = h >= 8 ? 2 : 1;
    for (let j = -radius; j <= radius; j++) {
      dot(cx, cy + j, "W", 1 + radius - Math.abs(j));
    }
    return canvas;
  };
})();
return pictureinpicture_8bit;
}
]);
