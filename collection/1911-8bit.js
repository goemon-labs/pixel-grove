window.pixelBatch("1911-8bit",[
function(){
const gasbottle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", S: "#788eb7", B: "#505478",
    P: "#ff7f7d", R: "#f33743", M: "#7a1536", G: "#ffc523",
    O: "#d97a12", W: "#fffefb"
  };
  const cylinder = [
    "..CCCCCCCC..",
    "..A......S..",
    "..A......S..",
    "..A......S..",
    "..BBBBBBBB..",
    ".ACCCCCAASS.",
    "ACCCAAAAAAAS",
    "ACCAAAAAAAAS",
    "ACCAAAAAAAAS",
    "ACCAAAAAAAAS",
    "SSSSSSSSSSSS",
    "ACCAAAAAAAAS",
    "ACCAAAAAAAAS",
    "SAAAAAAAAAAS",
    ".SSSSSSSSSS.",
    "..BBBBBBBB..",
    "...BBBBBB..."
  ];
  const tap = [
    "PPRRR",
    "MRRRM"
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
    const twist = pulse(t, 3, 18, 21, 36);
    paint(cylinder, 2, 0);
    dot(7, 3, "G", 2, 2);
    dot(9, 3, "O", 2);
    stretch(tap, 2, 1, 1 - .53 * twist, 1, 8, 2);
    const x = 4 + Math.round(2 * twist);
    dot(x, 5, "W", 2);
    dot(x - 1, 6, "W");
    return canvas;
  };
})();
return gasbottle_8bit;
},
function(){
const gatevalve_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffed76", G: "#ffc523", c: "#198be8", b: "#1a54b2",
    d: "#55cdff", B: "#505478", C: "#daeefe", P: "#ff7f7d",
    R: "#f33743", W: "#fffefb", E: "#bd1734", A: "#abc4e5"
  };
  const body = [
    "......YGGGG......",
    ".....ccccccb.....",
    "dbb..BBBBBBB..dbb",
    "dccdddccccccdddcc",
    "dcbdcdddddcccdcbb",
    "ccbccdccccccbcccb",
    "ccbbbbccccccbbbbb",
    "bCb..bbcccbb..bCb",
    "bbb...bbbbb...bbb"
  ];
  const wheel = [
    "...PRRRRR..",
    ".PW......RR",
    "RR........R",
    "RR........R",
    ".RR......RR",
    "...ERRRRE.."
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
    const t = frame % 46;
    const lift = pulse(t, 3, 18, 26, 43);
    const y = 4 - Math.round(2 * lift);
    dot(7, y, "B", 3, 7);
    for (let j = 0; j <= 6; j += 2) dot(7, y + j, "A", 2);
    paint(body, 0, 8);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI * 2 * i / 3 + lift * 3.3;
      line(8, y, 8 + Math.round(5 * Math.cos(a)), y + Math.round(2 * Math.sin(a)), "R");
    }
    paint(wheel, 3, y - 2);
    dot(7, y, "G", 3);
    dot(8, y - 1, "Y");
    return canvas;
  };
})();
return gatevalve_8bit;
},
function(){
const piston_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", D: "#35314e", C: "#daeefe", S: "#788eb7",
    W: "#fffefb", K: "#201729", B: "#505478"
  };
  const piston = [
    ".AAAAAAA.",
    "DDDDDDDDD",
    "ACCCAAAAS",
    "DDDDDDDDD",
    "ACCAAAAAS",
    "DDDDDDDDD",
    "CWWADAAAS",
    "CWDKKDAAS",
    ".CCADAAA.",
    ".BBBBBBB."
  ];
  const joint = [
    ".AAA.",
    "AC..S",
    "AC..S",
    ".SSS."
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
    const t = frame % 24;
    const angle = t * Math.PI / 12;
    const shift = Math.round(1 - Math.cos(angle));
    const x = 8 + Math.round(2.5 * Math.sin(angle));
    const y = 12 + shift - Math.round(.65 * Math.sin(angle) ** 2);
    line(7, 8 + shift, x - 1, y - 3, "B", 3);
    line(7, 8 + shift, x - 1, y - 2, "C");
    paint(joint, x - 2, y - 1);
    paint(piston, 4, shift);
    return canvas;
  };
})();
return piston_8bit;
},
function(){
const woodscrew_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", B: "#505478", S: "#788eb7",
    W: "#fffefb", D: "#35314e"
  };
  const shaft = [
    ".......AA..",
    "......CAAA.",
    ".....CCAABB",
    "....CCASSBB",
    "...CCASSBB.",
    "...CASBBB..",
    "..CASBBB...",
    ".AASBBB....",
    "CASBBB.....",
    "ASBBB......",
    "SBB........",
    "B.........."
  ];
  const head = [
    "..CCC....",
    ".AWWCCA..",
    "ACCCCCAA.",
    "SCCCAAAAA",
    "BSCAAAAAA",
    ".BSSAAAAS",
    "..BBSSSSS",
    "....BBBB."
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
    const twist = pulse(t, 4, 17, 23, 39);
    const h = Math.round(twist);
    paint(shaft, 1 - h, 4 + h);
    const ridge = Math.round(8 * twist) % 4;
    for (let i = 0; i < 7; i++) {
      const x = 8 - i - h, y = 6 + i + h;
      if ((i + ridge) % 4 !== 1) continue;
      dot(x - 1, y, "W", 2);
      dot(x, y + 1, "C", 2);
      dot(x + 2, y + 2, "S", 2);
    }
    paint(head, 8 - h, h);
    for (let i = 0; i < 2; i++) {
      const a = 1.2 * Math.PI * twist + i * Math.PI / 2;
      const dx = Math.round(2 * Math.cos(a) - Math.sin(a));
      const dy = Math.round(2 * Math.cos(a) + Math.sin(a));
      line(12 - h - dx, 3 + h - dy, 12 - h + dx, 3 + h + dy, "D");
    }
    return canvas;
  };
})();
return woodscrew_8bit;
},
function(){
const flatwasher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", W: "#fffefb", A: "#abc4e5", S: "#788eb7",
    B: "#505478"
  };
  const washer = [
    ".....CCCCCCC.....",
    "...CWWCCCCAAAA...",
    "..AWCCAAAASSSAA..",
    ".ACCAASBBBBSAAAC.",
    "ACCAAS.....BSACCA",
    "ACCAS.......BACCA",
    "ACCAS.......BAACA",
    "SAACCA.....ACCCCS",
    ".SAACCAAAACCCCAS.",
    "..SSAAAAAAAASSB..",
    "...BSSSSSSSSBB...",
    ".....BBBBBBB....."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const rock = pulse(t, 3, 16, 20, 40);
    const height = 1 - .36 * rock;
    stretch(washer, 8, 5, 1, height, 8, 8);
    if (t >= 5 && t < 25) {
      const x = -6 + Math.round((t - 5) * .65);
      const y = 8 - Math.round(4 * height * Math.sqrt(1 - x * x / 49));
      spark(8 + x, y);
    }
    return canvas;
  };
})();
return flatwasher_8bit;
},
function(){
const whetstone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ffad78", I: "#ffce99", s: "#fa9366", O: "#ce6042",
    J: "#954336", H: "#71303a", A: "#acbfdf", S: "#818db3",
    d: "#55cdff", W: "#fffefa", c: "#198be8", t: "#ffdbba"
  };
  const block = [
    "..........T......",
    "........ITssO....",
    "......ITssssssO..",
    "....ITsssssOsssOO",
    "..ITsssssssssOOJJ",
    "OTsssssssssOOJJJJ",
    "JOsssssTsOOJJJJHA",
    "JJJOsssOOJJJJHAAS",
    "HJJJJOOJJJJHAAS..",
    "AAHJJJJJJHAAS....",
    "..AAHJJHAAS......",
    "....AAHAS........",
    "......S.........."
  ];
  const drop = [
    ".d",
    "Wd",
    "cc"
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
    paint(block, 0, 2);
    if (t < 23) {
      const x = 2 + Math.round(t * .43);
      const y = 7 - Math.floor(x / 2);
      dot(x, y, "t", 2);
      dot(x + 2, y + 1, "W");
    }
    const size = pulse(t, 6, 14, 26, 34);
    if (size > .26) {
      const y = 9 + Math.round(3 * pulse(t, 11, 30, 35, 41));
      stretch(drop, 0, 1, size, size, 6, y);
    }
    return canvas;
  };
})();
return whetstone_8bit;
},
function(){
const tweezers_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", S: "#788eb7", B: "#505478",
    W: "#fffefb"
  };
  const joint = [
    ".CA.",
    "ASSB",
    ".BB."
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
    const pinch = pulse(t, 3, 10, 12, 18) + pulse(t, 19, 24, 26, 35);
    const reach = Math.round(2 * pinch);
    for (let i = 0; i < 15; i++) {
      const x = 1 + Math.round((11 + reach) * i / 14);
      const y = 14 - i + Math.round(reach * i / 14);
      dot(x, y, "A", i < 11 ? 3 : 2);
      dot(x, y, "W");
    }
    for (let i = 0; i < 15; i++) {
      const x = 2 + i - Math.round(reach * i / 14);
      const y = 15 - Math.round((10 + reach) * i / 14);
      dot(x, y, "B", 1, 2);
      dot(x, y, i >= 3 && i <= 8 && i % 2 ? "C" : "A");
    }
    paint(joint, 0, 14);
    return canvas;
  };
})();
return tweezers_8bit;
},
function(){
const pipewrench_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", B: "#505478", S: "#788eb7",
    R: "#f33743", P: "#ff7f7d", E: "#bd1734", M: "#7a1536",
    D: "#35314e"
  };
  const jaw = [
    "....CCC..",
    "...CAAAA.",
    "..CAAABAA",
    ".CAAB..BS",
    "SAAB.....",
    "ABB......",
    "BB......."
  ];
  const handle = [
    "........RRR....",
    ".......RPRRRBAC",
    "......RRRRREASB",
    "......RRRREEASB",
    ".....RPRRREMBB.",
    "....RPRREM.....",
    "...RPRREM......",
    "..RPRREM.......",
    ".RPRREM........",
    "RRRREM.........",
    "R.RRE..........",
    "ERRM...........",
    ".M............."
  ];
  const wheel = [
    ".DDB.",
    "DDBDB",
    "BDDBD",
    ".BDD."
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
    const shift = Math.round(2 * pulse(t, 3, 16, 22, 37));
    paint(jaw, 8 - shift, shift);
    paint(handle, 0, 4);
    paint(wheel, 6, 2);
    for (let i = 0; i < 3; i++) {
      const x = 7 + i + (shift % 2);
      dot(x, 3 + i, i % 2 ? "S" : "C");
    }
    return canvas;
  };
})();
return pipewrench_8bit;
},
function(){
const staplegun_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", S: "#788eb7", B: "#505478",
    W: "#fffefb", R: "#f33743", D: "#35314e", P: "#ff7f7d",
    M: "#7a1536"
  };
  const body = [
    ".CCCCCCCCCCCCCCA.",
    "AACAAAAAAAAAAASSB",
    "AAABBBBBBBBBAAASB",
    "AA........BSCWASB",
    "AA.........ACWASB",
    "AA........BACWASB",
    "AABBBBBBBBBBAAASB",
    "SAAAAARRRAAAAAASB",
    ".DBBBBBBBBBBBBBD."
  ];
  const grip = [
    "RPPPPPPPPPPPR.",
    "MRRRRRRRRRRRRM",
    ".MMMMMMMMMMMM."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const squeeze = pulse(t, 4, 12, 15, 23) + pulse(t, 24, 30, 32, 39);
    const kick = t === 13 || t === 31 ? 1 : 0;
    dot(13, 13 + kick, "B", 3, 3);
    dot(14, 14 + kick, "C");
    wave(grip, 1, 0, i => 4 + (.33 - .25 * squeeze) * (i - 12) - kick);
    paint(body, 0, 6 - kick);
    return canvas;
  };
})();
return staplegun_8bit;
},
function(){
const hosereel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#778fbf", B: "#485184", b: "#1552af", L: "#b1ed58",
    U: "#43b746", N: "#167341", A: "#abc7ea", c: "#148cef",
    n: "#a6f2ff", d: "#4dcfff", G: "#ffbf24", C: "#daefff",
    O: "#e67926", a: "#15295e", W: "#ffffff"
  };
  const stand = [
    "...SSSSSSS...",
    "..B.......S..",
    ".BB.......Sb.",
    ".B..LLLLLLLb.",
    ".BUUUUUNUNUNb",
    ".UUUNUUNUNUNb",
    ".UUUNUUNUNUNb",
    ".UUUNUUNUNUNb",
    ".UUUNUUNUNUNb",
    ".UUUNUUNUNUNb",
    "..NNNNNNNNNN.",
    ".B........b..",
    "SBAAAAAAAbbSS"
  ];
  const wheel = [
    "...cccc...",
    "..cndddcb.",
    ".cbbbbbccb",
    "dcbbccbbcb",
    "ccbcddcbcb",
    "cbbcccbccb",
    ".ccbbbbcb.",
    "..cccccb..",
    "...bbbb..."
  ];
  const tap = [
    "UUUGGC",
    "NNNOO."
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
    const t = frame % 48;
    const wind = pulse(t, 1, 20, 27, 47);
    const a = Math.PI * (1.3 + 2 * wind);
    const x = 5 + Math.round(3 * Math.cos(a));
    const y = 8 + Math.round(3 * Math.sin(a));
    paint(stand, 0, 2);
    paint(tap, 11 - Math.round(2 * wind), 10);
    paint(wheel, 0, 4);
    line(5, 8, x, y, "a", 2);
    line(5, 8, x, y, "A");
    dot(5, 8, "S");
    dot(x, y, "B", 2, 2);
    dot(x, y, "W");
    return canvas;
  };
})();
return hosereel_8bit;
}
]);
