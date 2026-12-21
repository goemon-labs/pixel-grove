window.pixelBatch("1201-8bit",[
function(){
const usbcable_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", A: "#99bce6", B: "#4a537e", W: "#fffef9"
  };
  const plug = [
    "CAAAA",
    "CBABA",
    "CAAAA",
    "WWWWW",
    "WCCCC",
    "WCCCC",
    "ACCCA",
    ".AAA."
  ];
  const mini = [
    ".CA.",
    ".CA.",
    "CCCC",
    "WCCA",
    "WCCA",
    ".AA."
  ];
  const wire = [
    "WC.......WC",
    "WC.......WC",
    "WC.......WC",
    "WC.......WC",
    ".WC.....WC.",
    ".WWC...WCC.",
    "..CWWWWCC..",
    "...CCCCC..."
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
    const open = pulse(t, 3, 15, 17, 31) - .4 * pulse(t, 30, 34, 35, 41);
    const spread = Math.round(1.35 * open);
    wire.forEach((row, j) => {
      const dx = Math.round(Math.max(0, 1 - j / 6) * 1.35 * open);
      for (let i = 0; i < row.length; i++) {
        dot(3 + i + (i < 5 ? -dx : dx), 8 + j - Math.max(0, spread), row[i]);
      }
    });
    dot(3 - spread, 7, "W", 2, 2);
    dot(12 + spread, 7, "C", 2, 2);
    paint(plug, 1 - spread, 0);
    paint(mini, 11 + spread, 2);
    if (t >= 8 && t <= 15) {
      const row = Math.round((15 - t) / 3);
      dot(1 - spread, row, "W", 5);
      dot(12 + spread, 2 + Math.round(row / 2), "W", 2);
    }
    return canvas;
  };
})();
return usbcable_8bit;
},
function(){
const computermouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", W: "#fffef9", C: "#daefff", A: "#abc2df",
    B: "#515778"
  };
  const body = [
    ".......DDWW..",
    ".....DDDDWWC.",
    "....DDDDWWWCA",
    "...DDDDDWWWCA",
    "..DDDDDWWWWCA",
    "..DDDDDWWCCCA",
    ".DDDDDCCCAAAB",
    ".WWWWWWWWWWAB",
    "CWWWWWWWWWCAB",
    "CWWWWWWWWWCAB",
    "CWWWWWWWWCAB.",
    "CCWWWWWWCCAB.",
    ".CCWWWWCCAB..",
    ".ACCCCCAAB...",
    "..AAAAAAB....",
    "...BBBBB....."
  ];
  const left = [
    ".....CW",
    "...CWWW",
    "..CWWW.",
    ".CWWWW.",
    "CWWWW..",
    "WWWWW..",
    "CCCC..."
  ];
  const wheel = [
    ".DD",
    ".DD",
    "DD.",
    "DD.",
    "DD."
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
    paint(body, 2, 0);
    const click = pulse(t, 24, 26, 29, 32) + pulse(t, 33, 35, 37, 40);
    if (click < .5) paint(left, 3, 0);
    else left.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== ".") dot(x + 3, j + 1, row[x] === "W" ? "C" : "A");
      }
    });
    paint(wheel, 8, 2);
    const turn = Math.round(14 * pulse(t, 2, 16, 39, 47));
    for (let i = 0; i < 5; i++) {
      if ((i + turn) % 3 === 0) dot(i < 2 ? 9 : 8, 2 + i, "A");
    }
    return canvas;
  };
})();
return computermouse_8bit;
},
function(){
const pctower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#768ab6", B: "#404a69", A: "#98b0d6", D: "#2d2b46",
    C: "#dcf1ff", X: "#3bd7bf", K: "#21172c", L: "#adec55",
    V: "#154336"
  };
  const box = [
    ".....SSSS.....",
    "..SSSSSSSSSS..",
    "BBBBBASSSSSAAB",
    "BDDDDBDDDDDDDB",
    "BDDDDBDDDDCCDB",
    "BDDDDBDDDDCXDB",
    "BDKKKBDKKDDDDB",
    "BKKKKBDBBBBDDB",
    "BKKKKBDDDDDDDB",
    "BDKKKBDKKKKKDB",
    "BDDDDBDDDDDDDB",
    "BDKKDBDKKKKKDB",
    "BDDDDBDDDDDDDB",
    "BDDDDBDDDDDDDB",
    ".BDDDBDDDDDDB.",
    "...BBBBBBBB...",
    ".....DDDD....."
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
    paint(box, 1, 0);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (i * .4 + t / 8);
      const x = 4 + Math.round(1.45 * Math.cos(a));
      const y = 8 + Math.round(2.2 * Math.sin(a));
      line(4, 8, x, y, "B");
      dot(x, y, "S");
    }
    dot(4, 7, "D", 1, 3);
    dot(11, 7, t % 16 < 10 ? "L" : "V", 2);
    return canvas;
  };
})();
return pctower_8bit;
},
function(){
const tablet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#99bce6", K: "#221a33", S: "#6888b9", X: "#13cabc",
    Z: "#0b9bb7", Q: "#0b679b", c: "#1164c9", b: "#2441a4",
    n: "#9be7ff", W: "#fffef9"
  };
  const casework = [
    ".AAAAAAAAAAAA.",
    "AKKKKKKSKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    "AKKKKKKKKKKKKA",
    ".AAAAAAAAAAAA."
  ];
  const lcd = [
    "XXXXXXXZZZ",
    "XXXXXXZZZZ",
    "XXXXZZZZZZ",
    "XXXZZZZZQQ",
    "XXZZZZQQQQ",
    "ZZZZZQQQQc",
    "ZZZQQQQccc",
    "ZZQQQccccc",
    "ZQQccccccb",
    "QQccccccbb",
    "Qcccccbbbn",
    "ccccbbnnnb",
    "ccbbnnnbbb"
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
    paint(casework, 1, 0);
    const glow = pulse(t, 3, 16, 25, 42);
    const sweep = Math.round(.6 * t - 3.3);
    lcd.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = i + 1 + Math.round((j + 2) * .5) - sweep;
        let ink = row[i];
        if (glow > .4) {
          if (ink === "Q") ink = "Z";
          else if (ink === "b") ink = "c";
          else if (glow > .87 && ink === "Z") ink = "X";
        }
        if (k === 0 || k === 1) ink = k === 0 ? "W" : "n";
        dot(i + 3, j + 2, ink);
      }
    });
    return canvas;
  };
})();
return tablet_8bit;
},
function(){
const speaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", O: "#c36b32", J: "#9c4926", D: "#35314b",
    B: "#515778", K: "#281725", A: "#abc2df", C: "#daefff"
  };
  const casework = [
    ".TTTTTTTTT.",
    "TOOOOOOOOOJ",
    "TOJJDDDJJOJ",
    "TOJDDDDDOOJ",
    "TOJDDDDDOOJ",
    "TOJJDDDJJOJ",
    "TOOOOOOOOOJ",
    "TOJDDDDDOOJ",
    "TODDDDDDDOJ",
    "TODDDDDDDOJ",
    "TODDDDDDDOJ",
    "TODDDDDDDOJ",
    "TODDDDDDDOJ",
    "TODDDDDDDOJ",
    "TOJDDDDDOOJ",
    "TOOOOOOOOOJ",
    ".JJJJJJJJJ."
  ];
  const woofer = [
    "..BBB..",
    ".BKKKB.",
    "BKKCKKB",
    "BKCACKB",
    "BKKAKKB",
    ".BKKKB.",
    "..BBB.."
  ];
  const tweeter = [
    ".B.",
    "BCA",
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
    const t = frame % 36;
    const beat = Math.max(pulse(t, 0, 2, 3, 8), pulse(t, 8, 10, 10, 15) * .65, pulse(t, 17, 20, 21, 27), pulse(t, 23, 25, 26, 31) * .8);
    paint(casework, 3, 0);
    const low = beat > .52 ? 9 / 7 : 1;
    stretch(woofer, 3, 3, low, low, 8, 11);
    const high = Math.round(beat * Math.sin(t * 2.3));
    paint(tweeter, 7, 2 + high);
    return canvas;
  };
})();
return speaker_8bit;
},
function(){
const router_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#424560", D: "#2b263a", C: "#dcf1ff", W: "#fffef9",
    A: "#98b0d6", L: "#6bff65", V: "#183531"
  };
  const shell = [
    "..BD.........BD..",
    "..BD.........BD..",
    "..BD.........BD..",
    "..BD.........BD..",
    "..BD.........BD..",
    "..BD.........BD..",
    "..BD.........BD..",
    "..CCCCCCCCCCCCC..",
    ".WWWWWWWWWWWWWWW.",
    ".WWWAWAWAWAWAWWW.",
    "CWWAAWAWAWAWAWWWC",
    "CCCCCCCCCCCCCCCCC",
    "ABBBBBBBBBBBBBBBA",
    ".AAAAAAAAAAAAAAA."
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
    const t = frame % 48;
    paint(shell, 0, 1);
    const rhythm = [0xffff, 0xe5f4, 0xd958, 0xb462, 0x9f5b];
    rhythm.forEach((bits, i) => {
      const on = bits & (1 << Math.floor(t / 3));
      dot(2 + 2 * i, 13, on ? "L" : "V");
    });
    return canvas;
  };
})();
return router_8bit;
},
function(){
const powerplug_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#6b769b", D: "#2b263a", A: "#98b0d6", B: "#424560",
    C: "#dcf1ff"
  };
  const plug = [
    "....SSD...",
    "...SASBB..",
    "..ABSDBBB.",
    ".SSSSDBBBB",
    "BBSSSDBBBD",
    "DBBBBDBBBB",
    ".DBBDDBBBD",
    ".DBBBDDDD.",
    "..DDDDD...",
    "...DD....."
  ];
  const pins = [
    "...C....",
    "..CA....",
    ".CA.....",
    "CA.....C",
    "......CA",
    ".....CA.",
    "....CA..",
    "...CA..."
  ];
  const cord = [
    ".....BBB",
    "....BBDD",
    "..BBBDD.",
    ".BBDD...",
    "BDD.....",
    "DD......"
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
    const push = pulse(t, 4, 12, 18, 32);
    const step = Math.round(1.5 * push);
    bend(cord, 0, 11 - Math.round(step * .5), j => step * (5 - j) / 5);
    paint(pins, 7 + step, 2 - step);
    paint(plug, 3 + step, 5 - step);
    return canvas;
  };
})();
return powerplug_8bit;
},
function(){
const memorycard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#203a6f", D: "#20243c", B: "#3d5482", A: "#abc2df",
    W: "#fffef9", Y: "#fff28a", T: "#e89519", G: "#ffbf23"
  };
  const card = [
    ".aaaaaaaaa....",
    "aDDDDDDDDDB...",
    "aDDDDDDDDDaB..",
    "aDDDDDDDDDDaB.",
    "aDDDDDDDDDDDaB",
    "aDDDDDDDDDDDaB",
    "aDDDDDDDDDDDaB",
    ".aaaaaaaaaaaaB",
    ".aaDDDDDDDDDaB",
    ".aaDBBDDDDDDaB",
    ".aaDBBDDDDDDaB",
    "aaaDBBDDDDDDaB",
    "aaaDDDDDDDDDaB",
    "aaaDDDDDDDDDaB",
    "aaaDDDDDDDDDaB",
    "aaaaaaaaaaaaaB",
    ".aaaaaaaaaaaa."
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
    paint(card, 1, 0);
    const shift = Math.round(2 * pulse(t, 3, 8, 36, 42));
    dot(1, 7 + shift, "A", 2, 2);
    const contacts = [2, 4, 5, 7, 9, 10, 12, 13];
    contacts.forEach((x, i) => {
      const y = 1 + t - 2 * i - 7;
      const start = i === 7 ? 10 : i % 4 === 2 ? 6 : 3;
      for (let j = Math.round(start / 3); j <= 5; j++) {
        const d = Math.abs(j * 3 - y);
        dot(x, j, d < 2 ? "W" : d < 4 ? "Y" : j === 5 || i === 2 || i === 5 || i === 7 ? "T" : "G");
      }
    });
    return canvas;
  };
})();
return memorycard_8bit;
},
function(){
const compactdisc_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#aeb9dd", Z: "#b5e5ff95", S: "#8892bb", W: "#fffef9",
    n: "#bdedff", i: "#aca2ef", C: "#dadff7", F: "#fff6b3"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const turn = t * Math.PI / 36;
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const r = Math.hypot(x, y);
        if (r > 8.5 || r < 1.6) continue;
        let ink = "A";
        if (r < 2.6) ink = "Z";
        else if (r < 3.3 || r > 7.85) ink = "S";
        else {
          const a = Math.atan2(y, x) - turn;
          const sector = Math.abs(Math.sin(a + .56));
          const sheen = Math.cos(a * 2 + 2.15);
          ink = sector < .1 ? "W" : sector < .33 ? "n" :
            sheen < -.72 ? "i" : sheen < -.22 ? "A" : "C";
          if (Math.abs(Math.cos(a - .32)) < .17) ink = "F";
        }
        dot(8 + x, 8 + y, ink);
      }
    }
    return canvas;
  };
})();
return compactdisc_8bit;
},
function(){
const solarpanel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", a: "#192349", A: "#8eb1e1", c: "#225dcc",
    g: "#1b357c", B: "#4a537e", W: "#fffef9", n: "#9afaff",
    d: "#48d4fc"
  };
  const panel = [
    "..CCCCCCCCCCCCC..",
    "..CaaAaaAaaAaaC..",
    "..CccAggAggAggC..",
    ".CcccAggAggAgggC.",
    ".CcccAggAggAgggC.",
    ".CAAAAAAAAAAAAAC.",
    ".CaaaAaaaAaaAaaC.",
    "CcccgAgggAggAgggC",
    "CcccgAgggAggAgggC",
    "CccggAgggAggAgggC",
    "CCCCCCCCCCCCCCCCC",
    ".BBBBBBBBBBBBBBB."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const front = Math.round((2 * t - 16) * .31);
    panel.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const d = i + Math.round(j / 2) - front;
        let color = row[i];
        if ("agcA".includes(color)) {
          if (Math.abs(d) <= 1 || d === 3) color = color === "A" ? "W" : d === 0 ? "n" : "d";
          else if (d < -1 && d > -5 && color === "g") color = "c";
        }
        dot(i, j + 2, color);
      }
    });
    return canvas;
  };
})();
return solarpanel_8bit;
}
]);
