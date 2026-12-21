window.pixelBatch("1081-8bit",[
function(){
const dpad_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#262235", S: "#535873", B: "#3d3a55", A: "#abbede"
  };
  const base = [
    "......DDDDD......",
    ".....DDDDDDD.....",
    ".....DDDDDDD.....",
    ".....DDDDDDD.....",
    ".....DDDDDDD.....",
    ".DDDDDDDDDDDDDDD.",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDD.",
    ".....DDDDDDD.....",
    ".....DDDDDDD.....",
    ".....DDDDDDD.....",
    ".....DDDDDDD.....",
    "......DDDDD......"
  ];
  const pad = [
    "......SSSSS......",
    ".....SBBABBB.....",
    ".....SBAAABB.....",
    ".....SBBBBBB.....",
    ".....SBBBBBB.....",
    ".SSSSSBBBBBBSSSS.",
    "SBBBBBBBBBBBBBBBB",
    "SBBABBBBBBBBBABBB",
    "SBAABBBBBBBBBAABB",
    "SBBABBBBBBBBBABBB",
    "SBBBBBBBBBBBBBBBB",
    ".....SBBBBBB.....",
    ".....SBBBBBB.....",
    ".....SBAAABB.....",
    ".....SBBABBB.....",
    "......BBBBB......"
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
    const t = frame % 72;
    paint(base, 0, 0);
    const side = Math.floor(t / 18), u = t % 18;
    const depth = pulse(u, 1, 5, 10, 15);
    for (let y = 0; y < 17; y++) {
      for (let x = 0; x < 17; x++) {
        const reach = [8 - y, x - 8, y - 8, 8 - x][side];
        const amount = depth * Math.max(0, Math.min(1, (reach - 1) / 3));
        const dx = Math.round(amount * [0, -1, 0, 1][side]);
        const dy = Math.round(amount * (side === 0 ? 1.5 : 1));
        const ink = pad[y - dy]?.[x - dx];
        if (ink) dot(x, y, amount > .55 && ink === "S" ? "B" : ink);
      }
    }
    return canvas;
  };
})();
return dpad_8bit;
},
function(){
const jump_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19"
  };
  const arrow = [
    ".......Y.......",
    "......YYY......",
    ".....YYGGG.....",
    "....YYGGGGG....",
    "...YYGGGGGGG...",
    "..YYGGGGGGGGG..",
    ".YYGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGG",
    ".....GYGGG.....",
    ".....GYGGG.....",
    ".....GYGGG.....",
    ".....GGGGG....."
  ];
  const land = [
    "YYYYYYYYYYYYY",
    "GGGGGGGGGGGGG"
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
    const t = frame % 42;
    paint(land, 2, 15);
    const crouch = pulse(t, 1, 4, 5, 8) + pulse(t, 17, 20, 21, 26);
    const jump = Math.max(0, 1 - ((t - 12) / 6) ** 2);
    stretch(arrow, 7, 11, 1 + .13 * crouch, 1 - .16 * crouch, 8, 13 - Math.round(2 * jump));
    return canvas;
  };
})();
return jump_8bit;
},
function(){
const healthbar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", D: "#35314b", S: "#778bb2", B: "#515778",
    P: "#ff7666", L: "#80f36b", R: "#fc3537", X: "#31d65c",
    E: "#be1332", N: "#0b753c", W: "#fffef9"
  };
  const rail = [
    ".AAAAAAAAAAAAAAA.",
    "ADDDDDDDDDDDDDDDA",
    "ADDDDDDDDDDDDDDDA",
    "ADDDDDDDDDDDDDDDA",
    "ADDDDDDDDDDDDDDDA",
    "SDDDDDDDDDDDDDDDS",
    ".BBBBBBBBBBBBBBB."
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
    const t = frame % 72;
    const loss = pulse(t, 7, 26, 37, 59);
    const length = 43 - Math.round(34 * loss);
    paint(rail, 0, 5);
    const width = Math.round(length * 13 / 43);
    const low = length < 15;
    dot(2, 7, low ? "P" : "L", width);
    dot(2, 8, low ? "R" : "X", width, 2);
    if (length < 43) {
      dot(1 + width, 8, low ? "E" : "N", 1, 2);
      dot(width, 7, "W");
    }
    return canvas;
  };
})();
return healthbar_8bit;
},
function(){
const dialogue_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefc", C: "#dfedff"
  };
  const bubble = [
    "...WWWWWWWWW...",
    ".WWWWWWWWWWWWW.",
    ".WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWW.",
    ".WWWWWWWWWWWWW.",
    "...CCCCCCWWWW.."
  ];
  const tail = [
    "WWWW",
    ".CWW",
    "..CW",
    "...C"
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
    const air = pulse(t, 2, 10, 11, 20) + .6 * pulse(t, 20, 26, 27, 35);
    const sway = Math.sin(t * Math.PI / 24 - .86);
    const w = Math.round(air * 1.15);
    const h = Math.round(air * 2);
    stretch(bubble, 7, 10, 1 + 2 * w / 15, 1 + h / 11, 8, 12);
    bend(tail, 10, 12, j => .38 * j * sway);
    return canvas;
  };
})();
return dialogue_8bit;
},
function(){
const move_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", n: "#abefff"
  };
  const up = [
    "...d...",
    ".ddccc.",
    "dcccccc"
  ];
  const right = [
    "d..",
    "dc.",
    "dc.",
    "dcc",
    "cc.",
    "cc.",
    "b.."
  ];
  const down = [
    "ccccccb",
    ".dcccb.",
    "...b..."
  ];
  const left = [
    "..d",
    ".dc",
    ".dc",
    "dcc",
    ".cc",
    ".bc",
    "..b"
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
    const reach = Math.round(2 * pulse(t, 4, 12, 15, 23) + pulse(t, 24, 29, 31, 39));
    const shift = reach ? 1 : 0;
    dot(7, 4 - shift, "c", 3, 9 + 2 * shift);
    dot(7, 4 - shift, "d", 1, 9 + 2 * shift);
    dot(4 - shift, 7, "c", 9 + 2 * shift, 3);
    dot(4 - shift, 7, "d", 9 + 2 * shift);
    paint(up, 5, 1 - shift);
    paint(right, 13 + shift, 5);
    paint(down, 5, 13 + shift);
    paint(left, 1 - shift, 5);
    if (reach === 2) {
      dot(8, 0, "n");
      dot(16, 8, "n");
      dot(8, 16, "n");
      dot(0, 8, "n");
    }
    return canvas;
  };
})();
return move_8bit;
},
function(){
const power_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#0faf4a", X: "#31d65c", L: "#80f36b", Y: "#c8ff96"
  };
  const ring = [
    "....U.......U....",
    "...UUU.....UUU...",
    "..UUUU.....UUUU..",
    ".UUUU.......UUUU.",
    ".UUU.........UUU.",
    "UUU...........UUU",
    "UUU...........UUU",
    "UUU...........UUU",
    "UUU...........UUU",
    ".UUU.........UUU.",
    ".UUUU.......UUUU.",
    "..UUUU.....UUUU..",
    "...UUUUUUUUUUU...",
    "....UUUUUUUUU....",
    "......UUUUU......"
  ];
  const stem = [
    ".X.",
    "LXX",
    "LXX",
    "LXX",
    "XXX",
    "XXX",
    "XXX",
    "XXX",
    ".X."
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
    const t = frame % 60;
    const press = pulse(t, 5, 10, 14, 21);
    const live = t >= 10 && t < 44;
    ring.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== "U") continue;
        const highlight = j <= 5 && x < 5 && x + j === 5;
        const ink = highlight ? (live ? "Y" : "L") : (live ? "X" : "U");
        dot(x, j + 2, ink);
      }
    });
    paint(stem, 7, Math.round(press));
    return canvas;
  };
})();
return power_8bit;
},
function(){
const cursor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#17223d", W: "#fffffc", A: "#9fbdea"
  };
  const arrow = [
    "............DD",
    "..........DDWD",
    "........DDWWWD",
    "......DDWWWWWD",
    "....DDWWWWWWWD",
    "..DDWWWWWWWWWD",
    "DDWWWWWWWWWWWD",
    ".DDDAWWWWWWWWD",
    "....DWWWWWAWWD",
    "....DWWWWDAAWD",
    "...DWWWWD.DDAD",
    "...DWWWD....DD",
    "..DWWWD.......",
    "..DAWD........",
    "...DAD........",
    "....D........."
  ];
  const pressed = [
    "...........DD",
    ".........DDWD",
    ".......DDWWWD",
    ".....DDWWWWWD",
    "...DDWWWWWWWD",
    ".DDWWWWWWWWWD",
    "DWWWWWWWWWWWD",
    ".DDDAWWWWAWWD",
    "....DWWWDDAWD",
    "...DWWWD..DAD",
    "...DWWD....DD",
    "..DWWD.......",
    "..DAD........",
    "...D........."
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
    const t = frame % 42;
    const move = pulse(t, 2, 11, 21, 34);
    const click = pulse(t, 12, 15, 17, 21);
    const x = 1 + Math.round(1.5 * move);
    const y = 1 - Math.round(move) + Math.round(click);
    paint(click > .5 ? pressed : arrow, x, y);
    return canvas;
  };
})();
return cursor_8bit;
},
function(){
const handpointer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#191934", W: "#fffffb", A: "#9cb8dd"
  };
  const palm = [
    "......DD.........",
    "...DDDWWD........",
    "..DWWDWWD.D...DD.",
    ".DDWWDWWD.D..DWWD",
    "DWDWWDWWWWDDDWWAD",
    "DWDWWWWWWWWDWWAD.",
    "DAWWWWWWWWWWWAD..",
    ".DAWWWWWWWWWAD...",
    "..DAWWWWWWWAD....",
    "...DAWWWWWAD.....",
    "...DWWWWWWWD.....",
    "...DDDDDDDDD....."
  ];
  const finger = [
    ".DD.",
    "DWWD",
    "DWWD",
    "DWWD",
    "DWWD",
    "DWWD",
    "DWWD",
    "DWWD",
    "DWWD",
    "DWWD"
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
    const t = frame % 42;
    const click = pulse(t, 5, 10, 13, 19) + .8 * pulse(t, 20, 24, 26, 32);
    paint(palm, 0, 5);
    stretch(finger, 2, 9, 1, 1 - .29 * click, 10, 9);
    dot(8, 9, "W", 2, 3);
    return canvas;
  };
})();
return handpointer_8bit;
},
function(){
const more_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#143478", W: "#fffefd", n: "#abefff", d: "#5dcaff",
    c: "#1f91f4"
  };
  const mark = [
    ".aaa.",
    "aWnda",
    "addda",
    "accca",
    ".aaa."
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
    const t = frame % 42;
    for (let i = 0; i < 3; i++) {
      const bounce = pulse(t, 2 + 7 * i, 7 + 7 * i, 8 + 7 * i, 15 + 7 * i);
      paint(mark, i * 6, 7 - Math.round(2 * bounce));
    }
    return canvas;
  };
})();
return more_8bit;
},
function(){
const visibility_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#202040", a: "#152e64", c: "#167ee7", W: "#fffefd",
    B: "#2b4073", d: "#3abaff"
  };
  const eye = [
    "......DDDDD......",
    "....DDDDDDDDD....",
    "...DDWacccaWDD...",
    "..DDWacWWccaWDD..",
    ".DDWWacWDDcaWWDD.",
    "DDWWWacDDDcaWWWDD",
    ".BBWWacDDDcaWWBB.",
    "..BBWaddcddaWBB..",
    "...BBWaaaaaWBB...",
    "....BBBBBBBBB....",
    "......BBBBB......"
  ];
  const closed = [
    "DD.............DD",
    ".DDDD.......DDDD.",
    "...DDDDDDDDDDD...",
    "......BBBBB......"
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
    const blink = pulse(t, 14, 18, 20, 25);
    if (blink === 1) paint(closed, 0, 8);
    else if (blink === 0) paint(eye, 0, 3);
    else {
      for (let x = 0; x < 17; x++) {
        const arch = 1 - (Math.max(0, Math.abs(x - 8) - 1) / 7) ** 2;
        const low = 8 + Math.round((-5 + 7 * blink) * arch);
        const high = 8 + Math.round((5 - 2 * blink) * arch);
        for (let y = low; y <= high; y++) {
          const c = eye[y - 3]?.[x];
          dot(x, y, y === low || c === "." ? "D" : y === high ? "B" : c);
        }
      }
    }
    return canvas;
  };
})();
return visibility_8bit;
}
]);
