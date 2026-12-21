window.pixelBatch("1901-8bit",[
function(){
const pressureplate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", S: "#788eb7", B: "#505478",
    D: "#35314e", Q: "#104967", P: "#ff7f7d", R: "#f33743",
    W: "#fffefb", E: "#bd1734", M: "#7a1536", L: "#b1ed58"
  };
  const socket = [
    "...CCCCAAAAAAA...",
    "..ASSSSSSSSSSSB..",
    ".ASSDDDDDDDDDSSB.",
    "ASDDDDDDDDDDDDDSB",
    "SSDDDDDDDDDDDDDSS",
    "SSDDDDDDDDDDDDDSS",
    "BSSDDDDDDDDDDDSSB",
    "BSSSSDDDDDDDSSSSB",
    ".BBSSSSSSSSSSSBB.",
    "..BBBDQQQQQDBBB..",
    "...DDDDDDDDDDD..."
  ];
  const button = [
    "...PRRRR...",
    ".PWWRRRRRE.",
    "PRRRRRRRRRE",
    "RRRRRRRRRRE",
    "ERRRRRRRREE",
    "MERRRRRREEM",
    ".MEEEEEEEM.",
    "...MMMMM..."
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
    const press = pulse(t, 6, 14, 25, 33);
    paint(socket, 0, 3);
    stretch(button, 0, 8, 1, 1 - .23 * press, 3, 11);
    if (press > .8) {
      dot(6, 12, "L", 5);
      dot(6, 12, "W", 2);
    }
    return canvas;
  };
})();
return pressureplate_8bit;
},
function(){
const trapdoor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", O: "#cd702f", J: "#ab4e27", I: "#ffd588",
    H: "#7e3823", W: "#fffefa", A: "#acbfdf", S: "#818db3",
    B: "#575677", C: "#deeeff", K: "#281524"
  };
  const planks = [
    "TTOJTOJTOJTOO",
    "IIIITTTTTTTTT",
    "JJOHOOHOOHOOJ",
    "TTOHOOHTOHTOJ",
    "TOOHOOHTOHOOJ",
    "TOOHTOHOOHOOJ",
    "TOOHOOHTOHOOJ",
    "IITTTTTTTTTTT",
    "JJJJJJJJJJJJJ",
    "HHHHHHHHHHHHH"
  ];
  const hinge = [
    "WAA",
    "SBB",
    ".B."
  ];
  const ring = [
    ".CCA.",
    "C...S",
    "S...S",
    ".AAS."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open = pulse(t, 5, 19, 24, 39);
    const h = 10 - Math.round(5 * open);
    dot(0, 2, "H", 17, 13);
    dot(1, 3, "K", 15, 10);
    dot(1, 13, "J", 15);
    stretch(planks, 0, 0, 1, h / 10, 2, 3);
    for (const x of [3, 11]) {
      paint(hinge, x, 2);
      dot(x, 3 + h - 3, "A");
    }
    const swing = .24 * Math.sin(open * 3 + t * Math.PI / 12) * pulse(t, 4, 12, 36, 46);
    bend(ring, 6, 8 - Math.round(3 * open), j => -j * swing);
    return canvas;
  };
})();
return trapdoor_8bit;
},
function(){
const conveyor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", D: "#35314e", K: "#201729", A: "#abc4e5",
    C: "#daeefe", S: "#788eb7", Y: "#ffed76", G: "#ffc523",
    J: "#ad531d", W: "#fffefb"
  };
  const belt = [
    "..BBBBBBBBBBBBB..",
    ".BBBBBBBBBBBBBBB.",
    "DDDDDDDDDDDDDDDDD",
    "KKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKK.",
    "..DDDDDDDDDDDDD.."
  ];
  const roller = [
    ".ACA.",
    "ACBCA",
    "CBDBC",
    "ASBSA",
    ".ASA."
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
    const t = frame % 32;
    paint(belt, 0, 4);
    const offset = Math.floor(t % 8 * 3 / 8);
    for (let x = 2 + offset; x < 16; x += 3) {
      dot(x, 4, "A");
      dot(x - 1, 5, "S");
      dot(x - 1, 6, "B");
    }
    dot(5, 7, "Y", 7);
    dot(5, 8, "G", 7, 2);
    for (const x of [6, 9, 12]) dot(x, 8, "J");
    const a = t * Math.PI / 8;
    const dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
    for (const x of [3, 13]) {
      paint(roller, x - 2, 6);
      dot(x + dx, 8 + dy, "W");
      dot(x - dx, 8 - dy, "S");
    }
    return canvas;
  };
})();
return conveyor_8bit;
},
function(){
const farmgate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeeff", A: "#acbfdf", B: "#575677", T: "#ec9345",
    O: "#cd702f", J: "#ab4e27", H: "#7e3823", I: "#ffd588",
    S: "#818db3", G: "#ffbf55"
  };
  const post = [
    "CAA",
    "BBB",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "OOJ",
    "OOH",
    "JJH"
  ];
  const gate = [
    "O.........O",
    "ITTTTTTTTTT",
    "OOOOOOOOOOO",
    "OJ.....TTTO",
    "OJ...TTT.JO",
    "OJ.TTT...JO",
    "OTTT.....JO",
    "ITTTTTTTTTT",
    "OOOOOOOOOOO",
    "J.........J"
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
    const t = frame % 56;
    const open = pulse(t, 9, 23, 31, 45);
    const lift = pulse(t, 1, 8, 46, 53);
    paint(post, 0, 2);
    paint(post, 14, 2);
    dot(14, 6, "S", 2, 2);
    const width = Math.round(11 * (1 - .64 * open));
    for (let i = 0; i < width; i++) {
      const u = i / (width - 1);
      const y = 4 - Math.round(u * open * 2);
      const col = Math.round(u * 10);
      gate.forEach((row, j) => dot(3 + i, y + j, row[col]));
    }
    const pin = 1 + width, y = 6 - Math.round(open * 2);
    line(pin, y, pin + Math.round(3 * Math.cos(.88 * lift)), y - Math.round(3 * Math.sin(.88 * lift)), "A");
    dot(pin, y, "G");
    for (const height of [5, 11]) {
      dot(1, height, "B", 4);
      dot(1, height, "C");
    }
    return canvas;
  };
})();
return farmgate_8bit;
},
function(){
const scarecrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", I: "#ffd588", R: "#f33743", G: "#ffbf55",
    F: "#fff1c0", K: "#281524", P: "#ff7f7d", O: "#cd702f",
    H: "#7e3823", d: "#55cdff", c: "#198be8", b: "#1a54b2",
    J: "#ab4e27"
  };
  const hat = [
    "...TTTTT...",
    "..TIITTTT..",
    "..RRRRRRR..",
    "TGGGGGGGGGT"
  ];
  const face = [
    ".FFFFF.",
    "FFKFFKF",
    "PFFOFFP",
    ".HFHFH.",
    "..III.."
  ];
  const coat = [
    ".....RRRRR.....",
    "GGdddRRRcccccGG",
    "GGcccRccccccbGG",
    "....RbccGcb....",
    ".....bccccb....",
    ".....bbbbbb....",
    "....GTGGTGG....",
    "....G..G.G....."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const wind = Math.sin(t * Math.PI / 26);
    dot(7, 9, "J", 2, 8);
    dot(8, 10, "O", 1, 6);
    bend(coat, 1, 7, j => .14 * (7 - j) * wind);
    paint(face, 5 + Math.round(.83 * wind), 3);
    const tilt = .12 * wind + .04 * Math.sin(t * Math.PI / 13);
    wave(hat, 3 + Math.round(wind), 0, i => (i - 5) * tilt);
    return canvas;
  };
})();
return scarecrow_8bit;
},
function(){
const barbedwire_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", S: "#788eb7", B: "#505478",
    W: "#fffefb"
  };
  const coil = [
    "..AAA..",
    ".C...S.",
    "A.....B",
    "A.....S",
    "S.....A",
    "A.....A",
    "C.....A",
    ".S...C.",
    "..AAA.."
  ];
  const barbs = [
    "C.A.",
    ".AA.",
    ".A.C"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const tension = pulse(t, 2, 15, 20, 35);
    const pull = Math.round(tension);
    for (const side of [-1, 0, 1]) {
      stretch(coil, 3, 4, 1, 1 - .13 * tension, 8 + (4 + pull) * side, 8);
    }
    const sites = [[3, 4, 5], [8, 4, 13], [13, 4, 21], [11, 12, 29], [5, 12, 36]];
    for (const [x, y, at] of sites) {
      const dx = Math.round((x - 8) * tension * .11);
      const dy = y < 8 ? 0 : -pull;
      paint(barbs, x + dx - 1, y + dy - 1);
      const glow = pulse(t, at - 4, at, at + 1, at + 5);
      if (glow > .65) spark(x + dx, y + dy);
      else if (glow > .15) dot(x + dx, y + dy, "W");
    }
    return canvas;
  };
})();
return barbedwire_8bit;
},
function(){
const steeldrum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4dcfff", b: "#1552af", c: "#148cef", D: "#302d4f",
    W: "#ffffff", n: "#a6f2ff"
  };
  const drum = [
    "...ddddddd...",
    ".dbbbbbbbbbd.",
    "dcdddddddddcb",
    "bccccccccccbb",
    ".bbbbbbbbbbb.",
    ".cccccccccbb.",
    "dbdddddddddbb",
    "bbbbbbbbbbbbb",
    ".cccccccccbb.",
    ".cccccccccbb.",
    ".cccccccccbb.",
    "dbdddddddddbb",
    "bbbbbbbbbbbbb",
    ".cccccccccbb.",
    ".cccccccccbb.",
    ".bddddddddbb.",
    "...bbbbbbb..."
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
    const a = t * Math.PI / 24;
    paint(drum, 2, 0);
    const x = 8 + Math.round(3 * Math.cos(a));
    const y = 2 + Math.round(.7 * Math.sin(a));
    dot(x - 1, y, "D", 3);
    dot(x - 1, y - 1, "W", 2);
    const stripe = 5 + Math.round(Math.sin(a));
    dot(stripe, 5, "n");
    dot(stripe, 8, "d", 1, 3);
    dot(stripe, 13, "n", 1, 2);
    return canvas;
  };
})();
return steeldrum_8bit;
},
function(){
const mooringpost_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", D: "#35314e", S: "#788eb7",
    B: "#505478", G: "#ffc523", Y: "#ffed76", T: "#f79f2a",
    O: "#d97a12", W: "#fffefb"
  };
  const foot = [
    ".ACCDDDDDDDDDDDCA",
    "SABBBDDDDDDDDBBAS",
    "BBBBBBDDDDDDBBBBB",
    "BSSSSSSSSSSSSSSSB",
    "DBBBBBBBBBBBBBBBD",
    ".DDDDDDDDDDDDDDD."
  ];
  const iron = [
    "....GGGGGGG..",
    "..BGYYGGGGGGT",
    "..GYYYYGGGGGT",
    ".BBGGGGGGGGGO",
    ".SBBBOOOOOOO.",
    ".BSBBBBDDDD..",
    ".BSBBBBD.....",
    ".BABBBDD.....",
    ".BABBBDD.....",
    "BBBBBBDD.....",
    "BBBBBBDD.....",
    ".DDDDDD......"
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
    const pull = pulse(t, 4, 14, 17, 34);
    paint(foot, 0, 10);
    bend(iron, 3, 1, j => Math.max(0, 10 - j) * .09 * pull);
    for (const x of [2, 13]) {
      dot(x - (x === 2 ? 1 : -1), 10, "C", 2);
      dot(x, 13, "C", 2);
      dot(x, 14, "S", 2);
    }
    if (t >= 8 && t < 21) {
      const x = 8 + Math.round((t - 8) * .5);
      dot(x, 3, "Y");
      dot(x + 1, 2, "W");
    }
    return canvas;
  };
})();
return mooringpost_8bit;
},
function(){
const pier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", T: "#ec9345", J: "#ab4e27", H: "#7e3823",
    O: "#cd702f", j: "#541f25", D: "#4c2935", S: "#818db3"
  };
  const post = [
    ".I.",
    "ITI",
    "JJH",
    "OJH",
    "JHH",
    ".j."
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
    const t = frame % 44;
    for (const side of [-1, 1]) line(7 + side * 4, 2, 7 + side * 6, 14, "j", 2);
    for (let i = 0; i < 7; i++) {
      const up = pulse(t, i * 4, 6 + i * 4, 8 + i * 4, 16 + i * 4);
      const half = 4 + Math.floor(i / 2);
      const y = 2 + 2 * i - Math.round(up);
      dot(8 - half, y, "O", 2 * half + 1, 2);
      dot(8 - half, y + 2, "H", 2 * half + 1);
      dot(8 - half, y, "J", 2 * half + 1);
      dot(8 - half, y, "H");
      dot(5 + i % 3, y + 1, "T", 4);
    }
    for (let i = 0; i < 3; i++) {
      const rise = Math.round(pulse(t, 9 * i, 10 + 9 * i, 14 + 9 * i, 22 + 9 * i));
      for (const side of [-1, 1]) {
        const x = 7 + (5 + i) * side;
        paint(post, x, 5 * i);
        dot(x, 4 + 5 * i - rise, "D", 3);
        dot(x, 4 + 5 * i - rise, "S");
      }
    }
    return canvas;
  };
})();
return pier_8bit;
},
function(){
const buoy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", E: "#bd1734", B: "#505478", D: "#35314e",
    P: "#ff7f7d", W: "#fffefb", C: "#daeefe", M: "#7a1536",
    Y: "#ffed76"
  };
  const buoy = [
    ".....RRE.....",
    ".....RRE.....",
    "....BDDDB....",
    "......R......",
    "......R......",
    "....BDDDD....",
    "...PRRRRRE...",
    "...RRRRRRE...",
    "..WWWWWWWCC..",
    "..WWWWWWWCC..",
    ".RPPRRRRRREE.",
    ".RPRRRRRRRRE.",
    "RRRRRRRRRREEE",
    ".MMMMMMMMMMM.",
    "...DDDDDDD..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const rock = .145 * Math.sin(a);
    const y = 1 - Math.round(.78 * Math.sin(a * 2));
    buoy.forEach((row, j) => {
      const x = 2 + Math.round((11 - j) * rock);
      for (let i = 0; i < row.length; i++) {
        const tilt = Math.round((i - 6) * rock * .84);
        dot(x + i, y + j + tilt, row[i]);
      }
    });
    if ((t >= 9 && t < 14) || (t >= 17 && t < 21)) {
      dot(7 + Math.round(11 * rock), y, "Y", 3);
      dot(7 + Math.round(10 * rock), y + 1, "W", 2);
    }
    return canvas;
  };
})();
return buoy_8bit;
}
]);
