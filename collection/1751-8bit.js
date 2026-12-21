window.pixelBatch("1751-8bit",[
function(){
const vinylrecord_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#37304c", D: "#201b30", Y: "#fff18b", I: "#ffe1a0",
    P: "#ff7f7d", R: "#f33743", A: "#a5aacb", S: "#625e82"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32 - 2.25;
    const dx = Math.cos(a), dy = Math.sin(a);
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const r = Math.hypot(x, y);
        if (!r || r > 8.35) continue;
        const cross = Math.abs(x * dy - y * dx);
        const groove = Math.round(r) === 5 || Math.round(r) === 7;
        let ink = groove ? "B" : "D";
        if (r < 2) ink = "Y";
        else if (r < 3.4) {
          ink = x * dx + y * dy > r * .58 ? (cross < r * .33 ? "I" : "P") : "R";
        } else if (r < 7.6 && cross <= r * .34) {
          ink = cross < r * .1 ? (groove ? "A" : "S") : (groove ? "S" : "B");
        }
        dot(8 + x, 8 + y, ink);
      }
    }
    return canvas;
  };
})();
return vinylrecord_8bit;
},
function(){
const turntable_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", O: "#cd702f", C: "#deeeff", D: "#242036",
    S: "#818db3", B: "#494763", Y: "#fff393", R: "#f33743",
    H: "#7e3823", J: "#ab4e27", W: "#fffefa"
  };
  const deck = [
    ".TTTTTTTTTTTTTTO.",
    "TTTTTCCCCCTTTTTOO",
    "TTTCCDDDDDCCSSTOO",
    "TTCDDDDBDDDDBOTOO",
    "TOCDDBBBBBDDBOTTO",
    "TOCDDBDSDBDDBOTTO",
    "TOCDDBBBBBDDBOTTO",
    "TOOCDDDBDDDBSTTTO",
    "TOOOSCCCCCSTTBBBO",
    "OOYOOOSSSOOOORSSO",
    "HHOOOOOOOOOOOOOHH",
    "HJJJJJJJJJJJJJJJH",
    ".HHHHHHHHHHHHHHH."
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
    const lower = pulse(t, 4, 21, 43, 64);
    paint(deck, 0, 2);
    const a = t * Math.PI / 12;
    dot(7 + Math.round(5 * Math.cos(a)), 7 + Math.round(3.6 * Math.sin(a)), "W");
    const tilt = .65 * lower - .14;
    const y = 4 + Math.round(lower);
    const elbow = 13 - Math.round(4 * Math.sin(tilt));
    const tip = 11 - Math.round(5 * Math.sin(tilt));
    const h = y + Math.round(4.6 * Math.cos(tilt) - 2 * Math.sin(tilt));
    line(13, y, elbow, y + Math.round(4 * Math.cos(tilt)), "W");
    line(elbow, y + Math.round(4 * Math.cos(tilt)), tip, h, "W");
    dot(tip - 1, h, "S", 2, 2);
    dot(tip - 1, h + 1, "D");
    dot(12, y - 1, "B", 3, 2);
    dot(13, y - 1, "W");
    return canvas;
  };
})();
return turntable_8bit;
},
function(){
const videocassette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#767991", B: "#413f56", H: "#773520", D: "#272638",
    A: "#abc7ea", R: "#f33743", C: "#daefff", W: "#ffffff",
    K: "#1b1933"
  };
  const cassette = [
    ".SSSSSSSSSSSSSSS.",
    "BHHHHHHHHHHHHHHHB",
    "BDDDDDDDDDDDDDDDB",
    "BBDDDDBBBBBBDDDDB",
    "BDAAASDRCCCDSAAAD",
    "BDWWWADRCCCDWWWAD",
    "BDWBWADRCCCDWBWAD",
    "BDWWWADRAAADWWWAD",
    "BBDDDDBBBBBDDDDDB",
    "BBBDDBBBBBBBDDBBB",
    ".DDDDDDDDDDDDDDD."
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
    const open = pulse(t, 2, 12, 26, 37);
    paint(cassette, 0, 3);
    const angle = 2 * Math.PI * pulse(t, 9, 27, 29, 40);
    for (const x of [3, 13]) {
      for (let i = 0; i < 3; i++) {
        const a = angle + i * Math.PI * 2 / 3;
        dot(x + Math.round(Math.cos(a) * 1.2), 9 + Math.round(Math.sin(a) * 1.2), "K");
      }
    }
    const y = 3 - Math.round(open);
    dot(1, y, "S", 15);
    dot(1, y, "A", 5);
    dot(1, y + 1, "D", 15, 2 - Math.round(open));
    return canvas;
  };
})();
return videocassette_8bit;
},
function(){
const powerbank_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc7ea", W: "#ffffff", S: "#778fbf",
    B: "#485184", D: "#302d4f", X: "#1adac3", n: "#a6f2ff",
    z: "#9effe4"
  };
  const pack = [
    "..CCCCCAA..",
    ".CWWWWWWCAS",
    "CWWWWWWWCCS",
    "CBBBBBBBBAS",
    "CWWWWWWWCCS",
    "CWWWWWWWCCS",
    "CWWWWWWCCCS",
    "CWWWWWWCCCS",
    "CWWWWWCCCAS",
    "CWWWWCCCAAS",
    "CWWWCCCAAAS",
    "CWWCCCAAAAS",
    "CWCCCAAAAAS",
    "ACCAAAAAAAS",
    "ASSSSSSSSSB",
    "BDXXXDBDDBB",
    ".BBBBBBBBB."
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
    const t = frame % 52;
    bend(pack, 3, 0, j => Math.round(Math.max(-5, Math.min(5, 8 - j)) * .38));
    for (let i = 0; i < 4; i++) {
      const glow = (t + 7 - i * 6 + 52) % 52;
      if (glow < 27) {
        dot(6 + i * 2, 2, "n");
        dot(6 + i * 2, 3, glow < 5 ? "z" : "X");
      }
    }
    return canvas;
  };
})();
return powerbank_8bit;
},
function(){
const electricguitar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", T: "#f79f2a", J: "#ad531d", R: "#f33743",
    W: "#fffefb", D: "#35314e", E: "#bd1734", I: "#ffe1ab",
    C: "#daeefe", S: "#788eb7"
  };
  const guitar = [
    ".............AATT",
    "...........ATTTTT",
    "...........TJJTTA",
    "..........JJJJJA.",
    ".........JJJJJ...",
    ".....RR.JJJJJ....",
    "....RR.JJJJJ.....",
    "...RRRJJJJJ......",
    "...RWWJJJJ..R....",
    "..RRWWDJDRRRR....",
    ".RRRWDWWWWRE.....",
    "RRRDWWWWRE.......",
    "RRRRDWWRI........",
    "RRRRRWWRE........",
    "ERRRRIRE.........",
    ".ERRRRE..........",
    "..EEEE..........."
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
    const t = frame % 42;
    paint(guitar, 0, 0);
    const vibration = t < 22 ? Math.round(Math.sin(t * 2.4) * (1 - t / 25)) : 0;
    for (const track of [-1, 1]) {
      const middle = track < 0 ? vibration : -vibration;
      const ink = track < 0 ? "C" : "A";
      line(4, 12 + track, 8, 8 + track + middle, ink);
      line(8, 8 + track + middle, 14, 2 + track, "C");
    }
    line(3, 11, 5, 13, "D");
    const drop = pulse(t, 2, 11, 14, 24);
    const y = 11 + Math.round(2 * drop);
    line(5, 12, 9, y, "S");
    dot(9, y, "W");
    return canvas;
  };
})();
return electricguitar_8bit;
},
function(){
const drumkit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#ffffff", c: "#148cef", d: "#4dcfff",
    B: "#485184", b: "#1552af", D: "#302d4f", A: "#abc7ea",
    S: "#778fbf", Y: "#fff18b", G: "#ffbf24", J: "#af5126"
  };
  const tom = [
    "CWWWC",
    "cdddc",
    "cdBdc",
    "cdddc",
    "bCCCc"
  ];
  const bass = [
    "...ccccc...",
    ".ccCWWWCcc.",
    ".cCWWWWWCc.",
    "cCWWWWWWWCc",
    "cWWWWWWWWWc",
    "cWWWWWDWWCc",
    "bCWWWDDDWAb",
    ".bCWWWDDCb.",
    ".bbACCCAbb.",
    "B..bbbbb..B"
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
    dot(2, 3, "S", 1, 10);
    dot(14, 4, "S", 1, 9);
    dot(2, 9, "S", 13);
    for (const side of [-1, 1]) {
      const x = 8 + side * 6;
      line(x, 12, x - 2, 14, "B");
      line(x, 12, x + 2, 14, "B");
      const hit = side < 0 ? t : (t + 24) % 32;
      const drop = Math.round(pulse(hit, -1, 1, 2, 6));
      paint(tom, 6 + side * 3, 4 + drop);
      const ring = (hit + 16) % 32;
      const swing = ring < 12 ? .37 * Math.sin(ring * 1.5) * (1 - ring / 12) : 0;
      const cy = side < 0 ? 2 : 3;
      for (let i = -3; i <= 3; i++) {
        const y = cy + Math.round(i * (side * .14 + swing));
        const u = x + i - side;
        dot(u, y, i === -1 ? "Y" : "G");
        if (Math.abs(i) < 3) dot(u, y + 1, "J");
      }
      dot(x - side, cy - 1, "G");
    }
    const beat = pulse(t, 13, 16, 17, 21) + pulse(t, 21, 24, 25, 29);
    stretch(bass, 5, 9, 1 + beat * .06, 1 - beat * .07, 8, 16);
    return canvas;
  };
})();
return drumkit_8bit;
},
function(){
const musicstand_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#434265", D: "#28243b", S: "#667397", A: "#abc7ea"
  };
  const rest = [
    "..BBBBBBBBBBBBB..",
    ".BDDDDDBBBDDDDDB.",
    ".BD..D..B..D..DB.",
    ".BD..D..B..D..DB.",
    ".BD..D..B..D..DB.",
    ".BD..D..B..D..DB.",
    ".BBBBBBBBBBBBBBB.",
    "DDDDDDDDDDDDDDDDD",
    ".BBBBBBBBBBBBBBB."
  ];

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
    dot(7, 8, "D", 3, 5);
    dot(8, 8, "S", 1, 5);
    line(7, 12, 3, 15, "D", 2);
    line(8, 12, 12, 15, "D", 2);
    dot(7, 12, "A", 3);
    dot(8, 13, "D", 1, 4);
    const raise = pulse(t, 2, 16, 24, 41);
    const angle = pulse(t, 11, 20, 23, 35);
    stretch(rest, 8, 8, 1, 1 - angle * .12, 8, 10 - Math.round(2 * raise));
    return canvas;
  };
})();
return musicstand_8bit;
},
function(){
const clarinet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#252033", A: "#abc4e5", B: "#3b3a50", G: "#ffc523",
    S: "#7485a4", C: "#daeefe", W: "#fffefb"
  };
  const tube = [
    "..............DD.",
    ".............DDDD",
    "............ADDDB",
    "...........DAGDB.",
    "..........DDBGGB.",
    ".........DDBBB...",
    "........DDBBS....",
    ".......DDBBS.....",
    "......DDBBS......",
    ".....DDBBS.......",
    "....DDBBS........",
    "..ASDBBS.........",
    "ACBDDDB..........",
    "DDAABDB..........",
    ".DDDAC...........",
    "..DDD............",
    "...D............."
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
    paint(tube, 0, 0);
    for (let i = 0; i < 5; i++) {
      const x = 12 - 2 * i;
      const y = 16 - x;
      const press = pulse(t - i * 4, 0, 4, 8, 14);
      const down = Math.round(press);
      dot(x + 1, y + 1, "A");
      dot(x - 1 + down, y - 1 + down, down ? "C" : "W");
      if (press === 1) dot(x - 1, y - 1, "B");
    }
    if (t < 26) {
      const x = 12 - Math.round(t / 3);
      dot(x, 17 - x, "W", 2);
    }
    return canvas;
  };
})();
return clarinet_8bit;
},
function(){
const flute_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", B: "#505478", S: "#788eb7",
    W: "#fffefb", D: "#35314e"
  };
  const flute = [
    "...............AC",
    ".............AACB",
    "...........AACCSS",
    ".........AACCSSB.",
    ".......AACCSSB...",
    ".....AACCSSB.....",
    "...AACCSSB.......",
    ".AWDDSSB.........",
    "ACCCSB...........",
    ".SSB.............",
    ".B..............."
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
    paint(flute, 0, 3);
    for (let i = 0; i < 6; i++) {
      const x = 4 + i * 2;
      const y = 13 - Math.round(x * .5);
      const phase = (t + 48 - i * 3) % 48;
      const press = Math.round(pulse(phase, 0, 3, 7, 10) + pulse(phase, 15, 19, 22, 26));
      dot(x, y, "D", 1, 2);
      dot(x, y + press, "W");
      dot(x + 1, y + 1, press ? "S" : "B");
    }
    if (t < 36) {
      const x = 1 + Math.round(t * .39);
      spark(x, 11 - Math.round(x * .5));
    }
    return canvas;
  };
})();
return flute_8bit;
},
function(){
const panpipes_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff393", O: "#cd702f", j: "#541f25", I: "#ffd588",
    H: "#7e3823", J: "#ab4e27", F: "#fff1c0", W: "#fffefa"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const angle = Math.sin(t * Math.PI / 28) * .09;
    const pipes = [0, 3, 5, 7, 10, 12, 14, 17];
    for (let i = 0; i < 7; i++) {
      const base = pipes[i], length = 15 - Math.round(i * 1.25);
      for (let x = base; x < pipes[i + 1]; x++) {
        const y = 1 + Math.round((x - 8) * angle);
        const seam = x === pipes[i + 1] - 1;
        dot(x, y, "Y");
        dot(x, y + 1, seam ? "O" : "j");
        dot(x, y + 2, seam ? "O" : "I", 1, length - 3);
        dot(x, y + 3, "H");
        dot(x, y + 4, seam ? "Y" : "J");
        dot(x, y + 5, seam ? "H" : "Y");
        dot(x, y + length - 1, "J");
      }
    }
    if (t < 28) {
      const x = pipes[Math.floor(t / 4)] + 1;
      const y = 3 + Math.round((x - 8) * angle);
      dot(x - 1, y, "F", 2);
      if (t % 4 === 1) spark(x, y);
    }
    return canvas;
  };
})();
return panpipes_8bit;
}
]);
