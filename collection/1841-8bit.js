window.pixelBatch("1841-8bit",[
function(){
const chainsaw_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#343144", T: "#ff9332", O: "#ec5a17", A: "#adc0da",
    J: "#a84e29", C: "#dde8f4", B: "#514f64", S: "#828ea9"
  };
  const motor = [
    "....DDDDDD",
    "...D...DDD",
    "...D...DD.",
    "...DTTTTD.",
    "DDDOTTTTTO",
    "D..OODOOOO",
    "D..ODDOTAA",
    "D..OOOOOOO",
    "DDDDJJJJJ."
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
    const run = pulse(t, 2, 10, 34, 44);
    const y = 8 + Math.round(run * (t % 2 ? 1 : -1) * .6);
    dot(8, y - 1, "A", 8, 3);
    dot(8, y - 1, "C", 7);
    dot(8, y, "B", 7);
    const progress = Math.max(0, Math.min(1, (t - 2) / 42));
    const offset = Math.round(10 * progress ** 2 * (3 - 2 * progress));
    const track = [[8,-2], [9,-2], [10,-2], [11,-2], [12,-2], [13,-2], [14,-2], [15,-2],
      [16,-1], [16,0], [16,1], [15,2], [14,2], [13,2], [12,2], [11,2], [10,2], [9,2]];
    for (let i = 0; i < track.length; i++) {
      const [x, dy] = track[i];
      dot(x, y + dy, (i + offset) % 2 ? "D" : "S");
    }
    paint(motor, 0, y - 5);
    return canvas;
  };
})();
return chainsaw_8bit;
},
function(){
const scissorjack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#403047", B: "#474864", A: "#afc3e2", J: "#ba5318",
    G: "#ffb121", S: "#8393b4", C: "#dfefff"
  };
  const top = [
    "DDDDDDDDD",
    ".BBBBBBB.",
    "...AAA..."
  ];
  const base = [
    "....AAA....",
    ".BBBBBBBBB.",
    "DDDDDDDDDDD"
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
    const t = frame % 72;
    const lift = pulse(t, 4, 30, 40, 66);
    const y = 9 - Math.round(1.7 * lift);
    const x = Math.round(Math.sqrt(7.5 ** 2 - (13 - y) ** 2));
    for (const h of [13, 2 * y - 13]) {
      for (const side of [-1, 1]) {
        line(7, h, 7 + side * x, y, "J");
        line(7, h - 1, 7 + side * x, y - 1, "G", 2);
      }
    }
    dot(0, y, "S", 17);
    for (let i = Math.round(lift * 10) % 2; i < 16; i += 2) dot(i, y, "C");
    dot(15, y, "B", 2, 2);
    for (const side of [-1, 1]) {
      dot(7 + side * x, y - 1, "G", 3, 3);
      dot(8 + side * x, y, "D");
    }
    paint(base, 3, 14);
    paint(top, 4, 2 * y - 14);
    return canvas;
  };
})();
return scissorjack_8bit;
},
function(){
const unicycle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#31293a", R: "#f53a49", E: "#be1833", A: "#afc3e2",
    C: "#dfefff", O: "#cf722e", S: "#8188a1", B: "#525366",
    Y: "#fff38b", W: "#fffcf5"
  };
  const wheel = [
    "...DDDDD...",
    "..DD...DD..",
    ".D.......D.",
    "DD.......DD",
    "D.........D",
    "D.........D",
    "D.........D",
    "DD.......DD",
    ".D.......D.",
    "..DD...DD..",
    "...DDDDD..."
  ];
  const seat = [
    "R......R",
    "RRRRRRRR",
    "..EEEE..",
    "...AC..."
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
    const a = t * Math.PI / 24;
    const x = Math.round(3 * Math.cos(a)), y = Math.round(3 * Math.sin(a));
    line(8, 11, 9 - x, 11 - y, "D");
    dot(8 - x, 11 - y, "D", 3);
    dot(9 - x, 11 - y, "O");
    for (let j = 0; j < 10; j++) {
      const b = a + j * Math.PI / 5;
      line(8, 11, 8 + Math.round(4.5 * Math.cos(b)), 11 + Math.round(4.5 * Math.sin(b)), j % 2 ? "S" : "B");
    }
    paint(wheel, 3, 6);
    const tilt = Math.round(.72 * Math.sin(2 * a));
    line(7, 10, 7 + tilt, 2, "A", 2);
    paint(seat, 4 + tilt, 0);
    line(8, 11, 7 + x, 11 + y, "D", 2);
    line(8, 11, 7 + x, 11 + y, "A");
    dot(6 + x, 11 + y, "D", 3);
    dot(7 + x, 11 + y, "Y");
    dot(8, 11, "W");
    return canvas;
  };
})();
return unicycle_8bit;
},
function(){
const lawnmower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#45bf3f", N: "#1c883d", V: "#164837", B: "#505364",
    D: "#2c2533", R: "#f53a49", A: "#afc3e2", E: "#be1833",
    S: "#8393b4", W: "#fffcf5"
  };
  const mower = [
    "....UUUUUUUUUUU.",
    "...UNNNNNNNNNNNN",
    "...NNNNNNNNNNNNN",
    "...VVVVVVVVVVVVV"
  ];
  const motor = [
    ".BBBBB.",
    "DDRRRDD",
    "BARREBB",
    "DDDDDDD",
    ".BBBBD."
  ];
  const wheel = [
    ".DDD.",
    "DASAD",
    "DSWSD",
    "DASAD",
    ".DDD."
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
    const a = t * Math.PI / 12;
    const vibration = Math.round(.7 * Math.cos(5 * a));
    const start = 1 + vibration;
    dot(start, 1, "D", 5);
    line(start + 4, 1, 9, 9, "B");
    line(start + 1, 2, 5, 9, "D", 2);
    line(start + 2, 3, 6, 9, "A");
    paint(mower, 1, 9);
    paint(motor, 8, 5 + vibration);
    for (const x of [6, 14]) {
      paint(wheel, x - 2, 11);
      for (let j = 0; j < 3; j++) {
        const b = a + j * 2 * Math.PI / 3;
        dot(x + Math.round(1.35 * Math.cos(b)), 13 + Math.round(1.35 * Math.sin(b)), "B");
      }
    }
    return canvas;
  };
})();
return lawnmower_8bit;
},
function(){
const benchvise_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#afc3e2", S: "#8393b4", d: "#59d4ff", c: "#2886da",
    b: "#184dac", B: "#565576", D: "#403047", a: "#152e60",
    C: "#dfefff", W: "#fffcf5"
  };
  const vise = [
    ".AAAAA........",
    ".SSSSS........",
    ".dcccc........",
    ".dcccb........",
    ".dcccb........",
    ".dcccbbbbbbbb.",
    ".cccbAAAAAAAAS",
    ".cccbBBBBBBBBS",
    ".cccbDDDDDDDDD",
    "..bbb.........",
    "...bbbbb......",
    "...abbbbbb....",
    ".SAAccccbbSSS.",
    "BBBBBBBBBBBBBB",
    ".DDDDDDDDDDDD."
  ];
  const jaw = [
    "AAAAA.",
    "SSSSS.",
    "cdccb.",
    "cdccb.",
    "cdccb.",
    "cdccbb",
    "cdccAA",
    "ccccSS",
    "ccbbDD",
    ".bbbb."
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
    const t = frame % 72;
    const close = pulse(t, 4, 29, 38, 64);
    const x = 14 - Math.round(3 * close);
    paint(vise, 0, 1);
    paint(jaw, x - 5, 1);
    const a = .3 + close * Math.PI * 1.25;
    const dx = Math.round(1.65 * Math.sin(a)), dy = Math.round(4.4 * Math.cos(a));
    line(x - dx, 8 - dy, x + dx, 8 + dy, "S");
    line(x - dx + 1, 8 - dy, x + dx + 1, 8 + dy, "C");
    for (const side of [-1, 1]) {
      dot(x + side * dx, 8 + side * dy, "B", 2, 2);
      dot(x + side * dx, 8 + side * dy, "W");
    }
    return canvas;
  };
})();
return benchvise_8bit;
},
function(){
const hotel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd32", E: "#cd1d39", Y: "#fff38b", I: "#eebd7d",
    F: "#ffe4b0", d: "#57c6f4", b: "#2262a8", R: "#f83d43",
    A: "#afc3e2", C: "#dfefff", a: "#192d61"
  };
  const facade = [
    ".......GGG.......",
    ".....EEGYGEE.....",
    "EEEEEEEGGGEEEEEEE",
    ".IIIFFFFFFFFFIII.",
    ".IddIFddFddFIddI.",
    ".IbbIFbbFbbFIbbI.",
    ".IbbIFbbFbbFIbbI.",
    ".IIIFFFFFFFFFIII.",
    ".IddIFddFddFIddI.",
    ".IbbIFbbFbbFIbbI.",
    ".IbbIRRRRRRRIbbI.",
    ".IIIEEEEEEEEEIII.",
    ".IddIGdddddGIddI.",
    ".IbbIGbbbbbGIbbI.",
    ".IbbIGbbbbbGIbbI.",
    ".IIIIGbbbbbGIIII.",
    "AAAACCCCCCCCCAAAA"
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
    const t = frame % 96;
    paint(facade, 0, 0);
    const a = t * Math.PI / 24;
    for (let i = 0; i < 4; i++) {
      const x = 8 + Math.round(2 * Math.sin(a + i * Math.PI / 2));
      dot(x, 12, i % 2 ? "a" : "C", 1, 4);
    }
    const rooms = [[2,4], [13,8], [6,8], [2,12], [9,4], [13,4]];
    rooms.forEach(([x, y], j) => {
      const phase = (t + 96 - j * 10) % 96;
      if (phase > 6 && phase < 43) {
        dot(x, y, "Y", 2, 2);
        dot(x, y + 2, "G", 2);
      }
    });
    return canvas;
  };
})();
return hotel_8bit;
},
function(){
const postoffice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff3932", W: "#fffcf5", E: "#d11d30", C: "#dfefff",
    Q: "#104566", M: "#8c162c", D: "#403047", n: "#bffbff",
    d: "#5bd4ff", b: "#2453aa", c: "#198fe5"
  };
  const office = [
    "RRRRRRRRRRRRRRRRR",
    "RWWWWWWWWWWWWWWWR",
    "EEEEEEEEEEEEEEEEE",
    ".CWWWWWWWWWWWWWC.",
    ".CWRRRRRWQQQQQQC.",
    ".CWRMMMRWQQQQQQC.",
    ".CWRRRRRWQQQQQQC.",
    ".CCRRRRRCQQQQQQC.",
    ".RRRRRRRRQQQQQQR.",
    ".EEEEEEEEQQQQQQE.",
    ".DDDDDDDDDDDDDDD."
  ];
  const door = [
    "ndbbdn",
    "ddbbdd",
    "dWbbWd",
    "ccbbcc",
    "ccbbcc",
    "bbbbbb"
  ];
  const envelope = [
    "MMMMMMMMM",
    "MWWWWWWWM",
    "MWWWWWWWM",
    "MWWWWWWWM",
    "MMMMMMMMM"
  ];
  const flap = [
    "MCCCCCCCM",
    ".MCWWWCM.",
    "..MCWCM..",
    "...MMM..."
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
    paint(office, 0, 5);
    const open = Math.round(2 * pulse(t, 15, 32, 41, 58));
    door.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const u = i + (i < 3 ? -open : open);
        if (u >= 0 && u < 6) dot(9 + u, 9 + j, row[i]);
      }
    });
    paint(envelope, 4, 3);
    const lift = pulse(t, 4, 18, 32, 46);
    flap.forEach((row, j) => paint([row], 4, 3 + Math.round(j * (1 - 1.85 * lift))));
    return canvas;
  };
})();
return postoffice_8bit;
},
function(){
const pharmacy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffcf5", N: "#007e55", U: "#15c270", Q: "#123553",
    z: "#9effeb", X: "#33c6cd", Z: "#107f91", S: "#8393b4",
    B: "#565576", n: "#bffbff", d: "#5bd4ff", c: "#198fe5",
    L: "#71f5a3"
  };
  const front = [
    ".....WWWWWWW.....",
    ".....WWWNWWW.....",
    ".....WWWNWWW.....",
    ".....WNNNNNW.....",
    ".....WWWNWWW.....",
    "UUUUUWWWNWWWUUUUU",
    "NNNNNWWWWWWWNNNNN",
    "UWWUUWWUUUWWUUWWU",
    ".WWWWWQQQQQWWWWW.",
    ".WzzzWQQQQQWzzzW.",
    ".WzzXWQQQQQWXzzW.",
    ".WXXXWQQQQQWXXXW.",
    ".WZZZWQQQQQWZZZW.",
    ".WWWWWQQQQQWWWWW.",
    ".SSSSSSSSSSSSSSS.",
    "BBBBBBBBBBBBBBBBB"
  ];
  const panel = [
    "nd",
    "dd",
    "dd",
    "cc",
    "cc",
    "ZZ"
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
    const t = frame % 80;
    paint(front, 0, 0);
    const light = pulse(t, 0, 19, 36, 59);
    for (let j = -2; j <= 2; j++) {
      if (Math.abs(j) > light * 2.6) continue;
      const w = j === 0 ? 2 : 0;
      dot(8 - w, 3 + j, light > .7 ? "L" : "U", 2 * w + 1);
    }
    const gap = Math.round(1.47 * pulse(t, 17, 32, 49, 64));
    for (const side of [-1, 1]) {
      panel.forEach((row, j) => {
        for (let i = 0; i < 2 - gap; i++) dot(8 + side * (gap + i + 1), 8 + j, row[i]);
      });
    }
    return canvas;
  };
})();
return pharmacy_8bit;
},
function(){
const silo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#565576", D: "#403047", A: "#afc3e2", C: "#dfefff",
    S: "#8393b4", J: "#ae3522", O: "#e9642f", R: "#da4a2b",
    W: "#fffcf5"
  };
  const silo = [
    "....BBBB......",
    "....DDDD......",
    "...AACCAA.....",
    "..ACCCCAAA....",
    ".ACCCACCAAA...",
    "SSSSSSSSSSSS.A",
    ".JORORJRORJA.A",
    ".JORORJRORJAAA",
    ".ACCCCCCCAAA.A",
    ".JORORJRORJA.A",
    ".JORORJRORJAAA",
    ".ACCCCCACAAA.A",
    ".JORORJRORJA.A",
    ".JORORJRORJAAA",
    ".ACCCCCACAAA.A",
    ".JORORJRORJA.A",
    ".SSSSSSSSSSSSA"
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
    paint(silo, 2, 0);
    for (let j = 0; j < 2; j++) {
      const x = 6 + Math.floor(((Math.floor(t / 2) + j * 5) % 10) * .4);
      dot(x, 1, "A");
    }
    [8, 11, 14].forEach((y, i) => {
      const dx = t - i * 7;
      if (dx >= 0 && dx < 21) dot(4 + Math.round(dx / 3), y, "W", 2);
    });
    return canvas;
  };
})();
return silo_8bit;
},
function(){
const watchtower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#692e20", T: "#ef9b40", O: "#c86e28", J: "#a04923",
    D: "#403047", I: "#ffd386", G: "#ffbd32", Y: "#fff38b"
  };
  const rear = [
    ".H.......H.",
    ".HH.....HH.",
    ".H.H...H.H.",
    ".H..H.H..H.",
    "H....H....H",
    "H...H.H...H",
    "H..H...H..H",
    "H.H.....H.H"
  ];
  const tower = [
    ".......T.......",
    ".....TTOOO.....",
    "...TTTOOOOOJ...",
    ".TTTTTOOOJJJJ..",
    "OOOOOOOOOOOOOOO",
    "...JHDDDDHJH...",
    ".O.JHDDDDHJH.O.",
    ".O.JHDDDDHJH.O.",
    "OOOOOOOOOOOOOOO",
    "..JJJ.....JJJ..",
    "..O.J.....J.O..",
    "..O..J...J..O..",
    ".JO...J.J...OJ.",
    ".JOOOOOOOOOOOJ.",
    ".J..O.....O..J.",
    ".J.O.......O.J.",
    ".JJ.........JJ."
  ];
  const shutter = [
    "TJJH",
    "JOJT",
    "HJOO"
  ];
  const ladder = [
    "T..I",
    "TTTI",
    "T..I",
    "TTTI",
    "T..I",
    "TTTI",
    "T..I",
    "T..I"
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
    const t = frame % 84;
    paint(rear, 3, 9);
    paint(tower, 1, 0);
    const open = pulse(t, 8, 25, 48, 66);
    if (open > 0) {
      dot(6, 5, "O", 4, 3);
      dot(7, 5, "G", 3, 3);
      dot(8 + Math.round(Math.sin(t * 1.2)), 6, "Y");
    }
    stretch(shutter, 0, 1, 1 - open * .81, 1, 6, 6);
    paint(ladder, 6, 9);
    return canvas;
  };
})();
return watchtower_8bit;
}
]);
