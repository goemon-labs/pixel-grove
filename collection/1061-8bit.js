window.pixelBatch("1061-8bit",[
function(){
const glasses_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#703422", Y: "#fff28a", W: "#ffffff", n: "#caedff",
    d: "#93d7fa", A: "#719bd6", C: "#ddf7ff"
  };
  const left = [
    "..HHH..",
    "YHWndH.",
    "HACnnnH",
    "HnAAnnH",
    "HnnnAdH",
    ".HdddH.",
    "..HHH.."
  ];
  const right = [
    "..HHH..",
    ".HWndHY",
    "HnCnnAH",
    "HnnAAnH",
    "HdAnnnH",
    ".HdddH.",
    "..HHH.."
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
    const t = frame % 54;
    dot(6, 7, "H", 5);
    for (const x of [0, 10]) {
      const lens = x === 0 ? left : right;
      paint(lens, x, 5);
      if (t >= 3 && t <= 34) {
        const sweep = Math.round(.64 * (t - 3));
        lens.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            if ("nACd".includes(row[i]) && x + i + Math.round(j / 2) === sweep) dot(x + i, j + 5, "W");
          }
        });
      }
    }
    return canvas;
  };
})();
return glasses_8bit;
},
function(){
const wristwatch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#a24c2b", H: "#6a3021", A: "#abc2df", W: "#fffef9",
    D: "#35314b", S: "#778bb2", E: "#ee2138", M: "#7e1933"
  };
  const watch = [
    "....JJJJH....",
    "....JJJJH....",
    "....JJJJH....",
    "...AAWWWAA...",
    "..AWWWDWWWA..",
    ".AWWWWWWWWWA.",
    ".AWWDWWWDWWA.",
    ".WWWWDWDWWWW.",
    ".WDWWWDWWWDWS",
    ".WWWWWWWWWWWS",
    ".AWWWWWWWWWA.",
    ".AWWWWWWWWWA.",
    "..AWWWDWWWA..",
    "...AAAAAAA...",
    "....JJJJH....",
    "....JJJJH....",
    "....JJJJH...."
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
    const t = frame % 120;
    paint(watch, 2, 0);
    const angle = Math.floor(t / 2) * Math.PI / 30;
    const x = Math.sin(angle), y = -Math.cos(angle);
    line(8 - Math.round(x), 8 - Math.round(y), 8 + Math.round(3 * x), 8 + Math.round(3 * y), "E");
    dot(8, 8, "M");
    return canvas;
  };
})();
return wristwatch_8bit;
},
function(){
const kettle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2a2637", A: "#9fb1d0", C: "#dee8fd", W: "#fffef9",
    S: "#727891"
  };
  const handle = [
    "....DDDDD....",
    "..DDDDDDDDD..",
    ".DDD.....DDD.",
    ".DD.......DD.",
    "DD.........DD",
    "DD.........DD",
    "DD.........DD",
    "AA.........AA",
    "AA.........AA"
  ];
  const pot = [
    "..............DDD",
    "..............CCA",
    ".AADDDDDDDDAA.CA.",
    ".CCCCCCCCCCAACA..",
    ".CWWCCCCCCCAAAS..",
    "CWWCCAAAAAAASS...",
    "CWCCAAAAAAASS....",
    "CCAAAAAAAAAAS....",
    "CAAAAAAAAAAAS....",
    ".AAAAAAAAAAS.....",
    "..SSSSSSSSS......"
  ];
  const lid = [
    "...DDD...",
    "...DDD...",
    ".CCCCCC..",
    "CCCCCCCCC",
    "AAAAAAAAA"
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
    paint(handle, 0, 0);
    paint(pot, 0, 6);
    const tap = pulse(t, 7, 10, 11, 15) + .8 * pulse(t, 15, 18, 19, 23);
    paint(lid, 2, 5 - Math.round(1.9 * tap));
    return canvas;
  };
})();
return kettle_8bit;
},
function(){
const toaster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#ffebbc", D: "#35314b", I: "#edb47c", W: "#fffef5",
    A: "#abc2df", S: "#778bb2", R: "#f43c49"
  };
  const body = [
    "...FFFFFFFFF...",
    "..FFDDDDDDDFF..",
    ".FFFFFFFFFFFFF.",
    ".FDDDDDDDDDDDF.",
    "FFFFFFFFFFFFFFI",
    "FIIIIIIIIIIIIID",
    "FFWWFFFFFFFFFID",
    "FFWFFFFFFASSFID",
    "FFWFFFFFFSSSFID",
    "FFFFDDDFFFFFFID",
    "IFFFFFFFFFFFFID",
    ".AAAAAAAAAAAAA.",
    ".DDD......DDD.."
  ];
  const lever = [
    "AAAS",
    ".SSS"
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
    const push = pulse(t, 4, 13, 36, 40);
    const rebound = pulse(t, 40, 42, 43, 47);
    paint(body, 0, 2);
    paint(lever, 13, 6 + Math.round(4 * push - rebound));
    if (push > .94) dot(4, 11, "R", 3);
    return canvas;
  };
})();
return toaster_8bit;
},
function(){
const microwave_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", D: "#252335", X: "#39e59e", A: "#99bce6",
    Z: "#007a77", R: "#f43c49", G: "#ffbf2f", F: "#ffec9d",
    H: "#733828"
  };
  const oven = [
    ".WWWWWWWWWWWWWWW.",
    "WDDDDDDDDDDDWDDDW",
    "WDDDDDDDDDWDWXXXW",
    "WDDDDDDDDDWDWWWWW",
    "WDDDDDDDDDWDWAWAW",
    "WDDDDDDDDDWDWWWWW",
    "WDDDDDDDDDWDWAWAW",
    "WDDDDDDDDDWDWWWWW",
    "WDDDDDDDDDDDWZZRW",
    "AAAAAAAAAAAAAAAAA",
    ".DDD.........DDD."
  ];
  const light = [
    "GGGGGGGG",
    "GGGGGGGG",
    "GGGGGGGG",
    "GGGGGGGG",
    "GFFFFFFG",
    "..HHHH.."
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
    const t = frame % 72;
    paint(oven, 0, 3);
    if (t >= 7 && t < 53) {
      paint(light, 2, 5);
      dot(13, 5, "G", 3);
      const a = (t - 7) * Math.PI / 15;
      const x = Math.round(2 * Math.cos(a)), y = Math.round(Math.sin(a));
      dot(5 + x, 8 + y, "W", 2);
      dot(5 - x, 8 - y, "H", 2);
    }
    return canvas;
  };
})();
return microwave_8bit;
},
function(){
const ricecooker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a5b9d5", D: "#343045", B: "#4a516e", C: "#dfecf8",
    W: "#fffef9", S: "#7d88ab", X: "#a4d78d", R: "#f43c49"
  };
  const cooker = [
    "....AAAAAAAAA....",
    "..ADDDDDDDDDDDA..",
    ".ADDDDDDDDDDDDDA.",
    "ADDDDDDBBBDDDDDDA",
    "ADDDDBBBBBBBDDDDA",
    "ADDDDDDDDDDDDDDDA",
    "CAADDDDDDDDDDDAAC",
    "CWWAASSASASSAAWWC",
    "CWWAAXXXXXARACWWC",
    "CWWAAAAAAAACCCWWC",
    ".CWWWWWWWWWWWWCC.",
    "..CAAAAAAAAAAAC..",
    "...DD.......DD..."
  ];
  const lid = [
    "....WWWWWWWWW....",
    "..WWWWWWWWWWWWW..",
    ".WWWWWADDDAWWWWW.",
    "CWWWWWAAAAAWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    "CCWWWWWWWWWWWWWCC",
    ".ACCWWWWWWWWWCCA.",
    ".ACCCCCCCCCCCCCA.",
    "..AAAAAAAAAAAAA.."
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
    paint(cooker, 0, 4);
    const open = pulse(t, 6, 23, 33, 53);
    stretch(lid, 8, 2, 1, 1 - .32 * open, 8, 4 - Math.round(3 * open));
    return canvas;
  };
})();
return ricecooker_8bit;
},
function(){
const electricfan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#9dbdd8", W: "#fffef9", C: "#cdeafa", R: "#f43c49",
    c: "#158de4", n: "#9ff8ff", d: "#49d4ff"
  };
  const fan = [
    "....AAAAA....",
    "..AAWWWWWAA..",
    ".AWWWWWWWWWA.",
    ".AWWWWWWWWWA.",
    "AWWWWWWWWWWWA",
    "AWWWWWWWWWWWA",
    "AWWWWWWWWWWWA",
    "AWWWWWWWWWWWA",
    "AWWWWWWWWWWWA",
    ".AWWWWWWWWWA.",
    ".AWWWWWWWWWA.",
    "..AAWWWWWAA..",
    "....AAAAA....",
    ".....CAA.....",
    ".....CAA.....",
    "..CCCCCCRCC..",
    ".AAAAAAAAAAA."
  ];
  const grille = [
    "..A.....A..",
    "...A...A...",
    "....A.A....",
    ".....A.....",
    "AA..cnc..AA",
    ".....A.....",
    "....A.A....",
    "...A...A...",
    "..A.....A.."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(fan, 2, 0);
    for (let i = 0; i < 3; i++) {
      const angle = t * Math.PI / 18 + i * Math.PI * 2 / 3 - Math.PI / 2;
      const x = 8 + Math.round(3 * Math.cos(angle));
      const y = 6 + Math.round(3 * Math.sin(angle));
      line(8, 6, x, y, "c");
      disc(x, y, 1, "c");
      const edge = angle + .36;
      const u = 8 + Math.round(4 * Math.cos(edge));
      const v = 6 + Math.round(4 * Math.sin(edge));
      disc(u, v, 1, "c");
      dot(u, v, "d");
    }
    paint(grille, 3, 2);
    return canvas;
  };
})();
return electricfan_8bit;
},
function(){
const airconditioner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffef9", A: "#99bce6", D: "#35314b",
    B: "#4a537e", U: "#44f075"
  };
  const unit = [
    ".CCCCCCCCCCCCCCC.",
    "CWWWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    "CWWWWWWWWWWWWWWWC",
    ".CCCCCCCCCCCCCCC.",
    ".ADDDBDDDBDDDBDA.",
    ".ADDDBDDDBDDDBDA.",
    "..AAAAAAAAAAAAA.."
  ];
  const flap = [
    "AWWWWWWWWWWWWWA",
    ".ACCCCCCCCCCCA."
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
    const level = pulse(t, 6, 18, 48, 63);
    paint(unit, 0, 3);
    if (t >= 4 && t <= 64) dot(13, 7, "U", 2);
    if (level <= .45) {
      paint(flap, 1, 9 + Math.round(1.6 * level));
    } else {
      const sway = pulse(t, 21, 31, 35, 47);
      const y = 9 + Math.round(2 * level + sway);
      dot(1, y, "A", 15);
      dot(2, y, "C", 13);
    }
    return canvas;
  };
})();
return airconditioner_8bit;
},
function(){
const vacuumcleaner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", P: "#ff8478", C: "#dcf1ff", A: "#98b0d6",
    D: "#2b263a", B: "#424560"
  };
  const body = [
    "..RRRRR..",
    ".RRRPPRCA",
    "RRDDDRRRA",
    "RDCCCDRRR",
    "DDADADDDD",
    ".DCCCD.DD",
    "..DDD..D."
  ];
  const wand = [
    "DB.....",
    ".BD....",
    ".AB....",
    ".AC....",
    "..AC...",
    "..AC...",
    "..AC...",
    "...AC..",
    "...AC..",
    "..DDDD.",
    ".DAAAAD"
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
    const t = frame % 54;
    const sweep = Math.round(1.4 * Math.sin(t * Math.PI / 27));
    const bendX = 9 + sweep;
    dot(6, 1, "B", bendX - 5);
    dot(5, 2, "B", bendX - 3);
    dot(5, 2, "A", bendX - 5);
    dot(4, 3, "B", 2, 2);
    dot(4, 5, "B", 1, 4);
    dot(5, 5, "A", 1, 4);
    dot(bendX, 3, "B", 2, 2);
    paint(body, 0, 8);
    paint(wand, bendX, 4);
    return canvas;
  };
})();
return vacuumcleaner_8bit;
},
function(){
const iron_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", C: "#dbf1ff", A: "#99bce6", c: "#128fea",
    d: "#48d4fc", E: "#bf1c39", Y: "#fff28a", o: "#ff6b22"
  };
  const iron = [
    "....WWWWW......",
    "..WWWWWWWW.....",
    ".WWW....CWW....",
    ".WW......CWW...",
    "CWCCCCCCCCCCA..",
    "cdddddddddddc..",
    "ccEEcccccccddc.",
    "ccEEcccccccccc.",
    "CCCCCCCCCCCCCCC",
    "AAAAAAAAAAAAAA."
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
    const t = frame % 54;
    const x = Math.round(1 - Math.cos(t * Math.PI / 27));
    paint(iron, x, 3);
    if (t >= 7 && t < 33) {
      dot(2 + x, 9, "Y", 2);
      dot(2 + x, 10, "o", 2);
      dot(2 + x, 9, "W");
    }
    return canvas;
  };
})();
return iron_8bit;
}
]);
