window.pixelBatch("1291-8bit",[
function(){
const checkbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#9dbae5", S: "#7182ad", d: "#5dcaff",
    b: "#1959be", c: "#1f91f4"
  };
  const tick = [
    ".........W.",
    "........WWW",
    ".......WWWW",
    "..W...WWWW.",
    ".WWW.WWWW..",
    "WWWWWWWW...",
    ".WWWWWW....",
    "..WWWW.....",
    "...WW......"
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
    const time = (t + 37) % 60;
    const fill = pulse(time, 5, 14, 43, 55);
    const write = pulse(time, 12, 23, 41, 48);
    const radius = 11 * fill;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dx = Math.min(x, 15 - x), dy = Math.min(y, 15 - y);
        if (dx + dy < 2) continue;
        const edge = dx < 2 || dy < 2 || dx + dy < 5;
        const selected = (x - 7.5) ** 2 + (y - 7.5) ** 2 <= radius ** 2;
        let ink = edge ? (y < 2 ? "A" : "S") : "W";
        if (selected) ink = y === 0 ? "d" : y >= 14 ? "b" : "c";
        dot(x, y, ink);
      }
    }
    const length = Math.round(tick[0].length * write);
    tick.forEach((row, y) => {
      for (let x = 0; x < length; x++) dot(2 + x, 4 + y, row[x]);
    });
    return canvas;
  };
})();
return checkbox_8bit;
},
function(){
const radiobutton_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#9dbae5", B: "#59587b", d: "#5dcaff",
    b: "#1959be", c: "#1f91f4"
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
    const t = frame % 56;
    const time = (t + 29) % 56;
    const on = pulse(time, 7, 13, 36, 43);
    const pop = pulse(time, 10, 16, 16, 21) - .43 * pulse(time, 20, 22, 23, 27);
    const size = .82 * on + .1 * pop;
    const gray = on < .42;
    const radius = size > .86 ? 4.35 : 4.25 * size;
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const r = x * x + y * y;
        if (r > 70) continue;
        let ink = "W";
        if (r > 38) {
          if (gray) ink = y < -5 ? "A" : "B";
          else ink = y < -5 ? "d" : y > 5 ? "b" : "c";
        } else if (size > 0 && r <= radius * radius) {
          ink = x + y <= -3 ? "d" : "c";
        }
        dot(x + 8, y + 8, ink);
      }
    }
    return canvas;
  };
})();
return radiobutton_8bit;
},
function(){
const listview_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", W: "#fffefd"
  };
  const bullet = [
    ".ddd.",
    "dcccc",
    "ccccc",
    "ccccc",
    ".bbb."
  ];
  const pressed = [
    ".dd.",
    "dccc",
    "cccc",
    ".bb."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for (let i = 0; i < 3; i++) {
      const k = t - 12 * i;
      const y = 6 * i;
      const press = pulse(k, 1, 4, 6, 10);
      const wave = pulse(k, 4, 10, 12, 19);
      const retreat = pulse(k, 0, 3, 4, 9);
      const width = 10 + Math.round(wave - retreat);
      paint(press >= .5 ? pressed : bullet, 0, y + Math.round(press));
      dot(7, y, "d", width - 2);
      dot(6, y + 1, "c", width, 3);
      dot(7, y + 4, "b", width - 2);
      if (press > .4) spark(2, y + 2);
      if (k >= 6 && k < 18) dot(7 + Math.floor((k - 6) * .65), y + 1, "W", 2);
    }
    return canvas;
  };
})();
return listview_8bit;
},
function(){
const rightarrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be"
  };
  const tip = [
    "d........",
    "dd.......",
    "dcd......",
    "dccd.....",
    "dcccd....",
    "cccccd...",
    "ccccccd..",
    "cccccccc.",
    "ccccccccc",
    "cccccccc.",
    "ccccccc..",
    "cccccb...",
    "ccccb....",
    "cccb.....",
    "ccb......",
    "bb.......",
    "b........"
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
    const t = frame % 40;
    const push = pulse(t, 4, 11, 13, 25);
    const follow = pulse(t, 8, 15, 19, 30);
    const front = Math.round(1.7 * push);
    const rear = Math.round(.85 * follow);
    const length = 6 + front - rear;
    dot(rear, 5, "d", length);
    dot(rear, 6, "c", length, 5);
    dot(rear, 11, "b", length);
    paint(tip, 6 + front, 0);
    return canvas;
  };
})();
return rightarrow_8bit;
},
function(){
const backtotop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#80f36b", X: "#31d65c", U: "#0faf4a", N: "#0b753c",
    W: "#fffefd"
  };
  const arrow = [
    "........L........",
    ".......LXX.......",
    "......LXXXX......",
    ".....LXXXXXX.....",
    "....LXXXXXXXX....",
    "...LXXXXXXUUUU...",
    "..LXXXXXUUUUUUU..",
    ".LXXXXUUUUUUUUUU.",
    "NNNNNXUUUUUUNNNNN",
    ".....XUUUUUU.....",
    ".....XUUUUUU.....",
    ".....XUUUUUU.....",
    ".....NNNNNNN....."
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
    const t = frame % 44;
    const rise = pulse(t, 3, 12, 13, 20) * 3 + pulse(t, 20, 25, 26, 35) * 2;
    dot(1, 0, "X", 15);
    dot(1, 1, "U", 15);
    paint(arrow, 0, 4 - Math.round(.4 * rise));
    if (t >= 11 && t < 19) dot(2 + Math.round((t - 11) * 1.55), 0, "W", 2);
    return canvas;
  };
})();
return backtotop_8bit;
},
function(){
const prohibition_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7371", E: "#cd1737", R: "#fa3745", W: "#fffffb",
    I: "#ffada0"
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
    const t = frame % 52;
    const press = pulse(t, 4, 10, 11, 17) - .24 * pulse(t, 17, 20, 20, 25);
    const scale = 1 - .09 * press;
    const lane = (t - 22) * .94 + 1.6;
    for (let y = 0; y <= 16; y++) {
      for (let x = 0; x <= 16; x++) {
        const r = (x - 8) ** 2 + (y - 8) ** 2;
        const slash = Math.abs(x - y) <= 2;
        if (r > 70 * scale ** 2 || (!slash && r < 32 * scale ** 2)) continue;
        let ink = y < 2 ? "P" : y > 13 ? "E" : "R";
        if (slash && t >= 22 && t < 45) {
          const d = Math.abs(x + y - lane);
          if (d < 1.7) ink = d <= .75 ? "W" : "I";
        }
        dot(x, y, ink);
      }
    }
    return canvas;
  };
})();
return prohibition_8bit;
},
function(){
const stopwatch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", B: "#515778",
    W: "#fffef9", D: "#35314b", R: "#f83032", M: "#8f1636"
  };
  const button = [
    "CCAAA",
    "SSBBB",
    ".ASA."
  ];
  const watch = [
    ".....CCCCC..SA.",
    "...CCCWDWCCASS.",
    "..CWWWWWWWWCAS.",
    ".CCWDWWWWWDWAA.",
    ".CWWWWWWWWWWWA.",
    "CWWWWWWWWWWWWWA",
    "CDWWWWWWWWWWWDA",
    "CWWWWWWWWWWWWWA",
    "AWWWWWWWWWWWWWA",
    ".AWWWWWWWWWWWS.",
    ".AAWDWWWWWDWSS.",
    "..AAWWWWWWWSS..",
    "...AAWWDWWSS...",
    ".....SSSSS....."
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
    const t = frame % 96;
    const down = pulse(t, 3, 6, 8, 11) + pulse(t, 77, 80, 82, 85);
    paint(button, 6, Math.round(down));
    paint(watch, 1, 3);
    const steps = Math.max(0, Math.min(36, Math.floor((t - 7) / 2)));
    const angle = steps * Math.PI / 18;
    const x = Math.sin(angle), y = -Math.cos(angle);
    line(8 - Math.round(x), 9 - Math.round(y), 8 + Math.round(4.4 * x), 9 + Math.round(4.4 * y), "R");
    dot(8, 9, "M");
    return canvas;
  };
})();
return stopwatch_8bit;
},
function(){
const pricetag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", O: "#db7510", G: "#ffbd19", T: "#ef9516"
  };
  const eyelet = [
    ".YY.",
    "O..O",
    "O..O",
    ".OO."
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

  // Left and right edges of each row, swinging around the fixed eyelet.
  const outlines = [
    [[13,15],[10,15],[9,15],[9,16],[8,16],[7,16],[6,16],[6,15],
     [5,15],[4,14],[3,13],[3,13],[2,12],[3,11],[5,10],[6,10],[8,9]],
    [[12,15],[10,16],[9,16],[8,16],[7,16],[6,16],[5,16],[5,15],
     [4,14],[3,14],[2,13],[1,12],[2,11],[3,10],[4,10],[5,9],[7,8]],
    [[10,16],[9,16],[8,16],[7,16],[6,16],[5,16],[4,16],[3,15],
     [2,14],[1,13],[0,12],[1,11],[2,10],[3,9],[4,8],[5,7],[6,6]],
    [[10,14],[9,16],[8,16],[7,16],[6,16],[5,16],[3,15],[2,14],
     [1,13],[0,12],[1,11],[2,10],[3,9],[3,8],[4,7],[5,6]],
    [[10,12],[8,16],[7,16],[6,16],[4,16],[3,16],[2,15],[1,14],
     [0,13],[0,12],[1,10],[2,9],[2,8],[3,6],[4,5]]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const sway = Math.round(4 * Math.sin(t * Math.PI / 32));
    const pose = Math.sign(sway) * Math.round(Math.abs(sway) / 2);
    const edges = outlines[2 + pose];
    edges.forEach(([left, right], y) => {
      for (let x = left; x <= right; x++) {
        if (x >= 12 && x <= 13 && y >= 3 && y <= 4) continue;
        const lower = y > 5 && x === right;
        const heel = y >= 10 - pose && x === left;
        let ink = y === 0 || (x < left + 2 && y < 10 - pose) ? "Y" : "G";
        if (lower || heel || y === edges.length - 1) ink = "T";
        dot(x, y, ink);
      }
    });
    paint(eyelet, 11, 2);
    return canvas;
  };
})();
return pricetag_8bit;
},
function(){
const imageicon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff371", G: "#ffc217", X: "#3ebb70", Z: "#15875c",
    L: "#91df38", U: "#39ad32", W: "#fffefd", c: "#1f91f4",
    d: "#5dcaff"
  };
  const sun = [
    ".YY.",
    "YGGG",
    "GGGG",
    ".GG."
  ];
  const peak = [
    ".....XX.",
    "....XXZZ",
    "...XXZZZ",
    "..XXZZZZ",
    ".XXZZZZZ",
    "XXZZZZZZ"
  ];
  const hill = [
    "....L.......",
    "...LLU......",
    "..LLUUU.....",
    ".LLUUUUU....",
    "LLUUUUUUU...",
    "LUUUUUUUUU..",
    "UUUUUUUUUUU.",
    "UUUUUUUUUUUU"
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
    const phase = (t + 28) % 64;
    const back = pulse(phase, 2, 13, 40, 55);
    const front = pulse(phase, 8, 19, 45, 59);
    const light = pulse(phase, 13, 25, 39, 49);
    dot(1, 1, "W", 15, 15);
    dot(0, 2, "W", 17, 13);
    dot(2, 3, "c", 13, 3);
    dot(2, 6, "d", 13, 8);
    const crop = (rows, x, y) => {
      rows.forEach((row, j) => {
        if (y + j >= 14) return;
        for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
      });
    };
    crop(sun, 10, 4 + Math.round(4 * (1 - light)));
    crop(peak, 7, 8 + Math.round(4 * (1 - back)));
    crop(hill, 2, 6 + Math.round(5 * (1 - front)));
    return canvas;
  };
})();
return imageicon_8bit;
},
function(){
const smiley_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe660", G: "#ffc31b", T: "#ef9516", K: "#2b1626",
    M: "#8b1031", R: "#e93344"
  };
  const face = [
    "......YYYYY......",
    "....YYYYYGGGG....",
    "...YYGGGGGGGGG...",
    "..YYGGGGGGGGGGG..",
    ".YYGGGGGGGGGGGGG.",
    ".YGGGGGGGGGGGGGG.",
    "YGGGGGGGGGGGGGGGG",
    "YGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGGGG.",
    ".TGGGGGGGGGGGGGT.",
    "..TGGGGGGGGGGGT..",
    "...TTGGGGGGGTT...",
    "....TTTGGGTTT....",
    "......TTTTT......"
  ];
  const lids = [
    ".KK.....KK.",
    "K..K...K..K"
  ];
  const smile = [
    "K.........K",
    "KK.......KK",
    ".KK.....KK.",
    "...KKKKK..."
  ];
  const laugh = [
    "K.........K",
    ".KKKKKKKKK.",
    ".KMMMMMMMK.",
    "..KRRRRRK..",
    "...KKKKK..."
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
    const happy = pulse(t, 7, 17, 25, 35);
    const blink = pulse(t, 47, 49, 50, 52);
    paint(face, 0, 0);
    if (happy > .6 || blink > .68) paint(lids, 3, 6);
    else {
      const h = 4 - Math.round(4 * Math.max(happy, blink * .85));
      for (const x of [4, 11]) dot(x, 5 + Math.floor((4 - h) / 2), "K", 2, h);
    }
    if (happy > .35) stretch(laugh, 5, 0, 1, .73 + .27 * happy, 8, 9);
    else paint(smile, 3, 9);
    return canvas;
  };
})();
return smiley_8bit;
}
]);
