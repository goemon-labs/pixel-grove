window.pixelBatch("1621-8bit",[
function(){
const escalator_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", Z: "#008c9a", S: "#778fbf", G: "#ffbf24",
    W: "#ffffff", D: "#302d4f", X: "#1adac3", A: "#abc7ea"
  };
  const base = [
    "............BBBB.",
    "...........BZZZZB",
    "..........BZZZSSS",
    ".........BZZSBBBB",
    "........BZZSBBBBB",
    ".......BZZSBBBBBB",
    "......BZZSBBBBBBB",
    ".....BZZSBBBBBBB.",
    "....BZZSBBBB.....",
    ".BBBZZSBBBB......",
    "BZZZZSBBBB.......",
    "BZZZSBBBB........",
    "BSSSBBBB.........",
    "BBBBBBB..........",
    "BBBBBB...........",
    ".BBBB............"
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
    const t = frame % 36;
    paint(base, 0, 0);
    const advance = Math.floor(t / 3) % 4;
    for (let i = 0; i < 15; i++) {
      const height = Math.min(9, Math.max(0, 12 - i));
      const y = 2 + height;
      dot(i + 1, y, "S", 1, 3);
      const phase = (i - advance + 16) % 4;
      dot(i + 1, y + (phase % 2), phase < 2 ? "G" : "W");
      if (phase === 0 || phase === 2) dot(i + 1, y + 2, "B");
    }
    for (let i = 0; i <= 16; i++) {
      const y = 4 + Math.min(9, Math.max(0, 13 - i));
      dot(i, y, "D", 1, 2);
      dot(i, y + 2, "X");
    }
    const x = 4 + Math.floor(t * 10 / 36);
    dot(x, 17 - x, "A");
    return canvas;
  };
})();
return escalator_8bit;
},
function(){
const crosswalk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#42475f", S: "#7586ac", W: "#ffffff", C: "#d3e4f6"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    for (let j = 0; j < 10; j++) {
      const margin = Math.max(0, 2 - Math.floor(j / 4));
      dot(margin, j + 3, "B", 17 - 2 * margin);
    }
    dot(0, 13, "S", 17);
    for (let i = 0; i < 5; i++) {
      const front = t - i * 3;
      for (let j = 0; j < 6; j++) {
        const shine = front >= 3 && front <= 23 && Math.abs(front - 18 + j * 3) <= 3;
        const x = 1 + i * 3;
        const inset = j < 3 && (i === 0 || i === 4);
        dot(x + (inset && i === 0 ? 1 : 0), 5 + j, shine ? "W" : "C", inset ? 1 : 2);
      }
    }
    return canvas;
  };
})();
return crosswalk_8bit;
},
function(){
const parkingmeter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", Q: "#104967", N: "#167341",
    R: "#f33743", W: "#fffefb", B: "#505478", D: "#35314e",
    S: "#788eb7", U: "#43b746", P: "#ff7f7d", L: "#b1ed58"
  };
  const meter = [
    "...AAAAA...",
    ".AACCCCCAA.",
    ".AQNNNRRQAA",
    "AQNWWWWWRQA",
    "AQNWWWWWRQA",
    ".AQQWWWQQA.",
    ".AAQQQQQAA.",
    ".ABDDDDBBA.",
    ".ABBBBAABA.",
    "..SSSSSSS..",
    "....WAB....",
    "....WAB....",
    "....WAB....",
    "....WAB....",
    "....WAB....",
    "....WAB....",
    "....AAB...."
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
    const elapsed = pulse(t, 3, 24, 29, 48);
    const a = Math.PI * (1.21 + .62 * elapsed);
    paint(meter, 3, 0);
    line(8, 5, 8 + Math.round(3 * Math.cos(a)), 5 + Math.round(2.9 * Math.sin(a)), "R");
    dot(8, 5, "D");
    dot(10, 7, elapsed > .6 ? "R" : "U", 2, 2);
    dot(10, 7, elapsed > .6 ? "P" : "L");
    return canvas;
  };
})();
return parkingmeter_8bit;
},
function(){
const waterfountain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", W: "#fffefb", A: "#abc4e5", S: "#788eb7",
    B: "#505478", Z: "#098d9d", z: "#9dffeb", X: "#2dd1c5",
    n: "#bdffff", d: "#55cdff"
  };
  const basin = [
    "....CCCCCCCCC....",
    ".WWWASSAAAAAACCC.",
    "WBAAAAAABAAAAAABW",
    "CCWWWWCCCCCCCCCAA",
    ".BACCCCCAAAAAAAB.",
    "..BAAAAABAAAAAB..",
    "....BBBBBBBBB....",
    ".....ZzXXZZB.....",
    ".....ZzXXZZB.....",
    ".....ZzXXZZB.....",
    ".....ZzXXZZB.....",
    ".....ZzXXZZB.....",
    "....BBBBBBBBB...."
  ];
  const tap = [
    "...CC.",
    ".ZWWCB",
    ".AAA..",
    ".BAB..",
    ".BBB.."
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
    const t = frame % 58;
    const flow = pulse(t, 3, 16, 28, 45);
    paint(basin, 0, 4);
    if (flow > 0) {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = Math.round(6 + u * (2 + flow * 4));
        const y = Math.round(3 + 3 * u - 4 * u * (1 - u) * (1 + flow * 3));
        dot(x, y, (i + 30 - t % 30) % 8 < 3 ? "W" : "n");
      }
      const end = 8 + Math.round(4 * flow);
      dot(end - 1, 6, "d", 3);
      dot(end, 5, "W");
    }
    paint(tap, 1, 2);
    return canvas;
  };
})();
return waterfountain_8bit;
},
function(){
const wellpump_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#103b37", N: "#087154", U: "#17b575", X: "#88ef9c",
    L: "#b1ed58", A: "#abc4e5", T: "#f79f2a", O: "#d97a12",
    Y: "#ffed76", W: "#fffefb", d: "#55cdff", c: "#198be8",
    n: "#bdffff"
  };
  const pump = [
    "...VVV......",
    "..VNNNV.....",
    "..VUUUV.....",
    ".VNNNNNV....",
    "..XUNNV.....",
    "..XUNNV.NNN.",
    "..XUNNUUUUUN",
    "..XUNNNNNNNN",
    "..XUNNV..NNN",
    ".LUUUUUV....",
    "..XUNNV.....",
    "..XUNNV.....",
    "..XUNNV.....",
    ".VNNNNNV....",
    "VNNNNNNNV...",
    "VVVVVVVVV..."
  ];
  const lever = [
    "......ANNN",
    "....NNN...",
    "...NN.....",
    "..UN......",
    ".UN.......",
    ".N........",
    "TT........",
    "TT........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const down = pulse(t, 3, 15, 17, 29);
    turn(lever, 7, 0, .34 * (1 - down), 9, 2 + Math.round(.8 * down));
    paint(pump, 5, 1);
    dot(8, 2, "O", 3, 2);
    dot(8, 2, "Y", 2);
    const flow = pulse(t, 10, 18, 21, 32);
    if (flow > 0) {
      const length = Math.round(5 * flow);
      for (let j = 0; j <= length; j++) {
        const x = 15 + Math.round(.53 * Math.sin((t - j * 3) * .6));
        dot(x, 10 + j, (t - j + 16) % 5 < 2 ? "W" : "d");
      }
    } else if (t >= 32 && t <= 39) {
      const y = 11 + Math.floor((t - 32) ** 2 * .1);
      dot(15, y, "c");
      dot(15, y - 1, "n");
    }
    return canvas;
  };
})();
return wellpump_8bit;
},
function(){
const ticketgate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1552af", A: "#abc7ea", Q: "#104a64", X: "#1adac3",
    d: "#4dcfff", B: "#485184", S: "#778fbf", R: "#f33743",
    P: "#ff7f7d", E: "#bd1734", L: "#b1ed58", z: "#9effe4"
  };
  const gate = [
    ".....bbbbbb.",
    "....bAAAAAAb",
    "...bbQQQQAAA",
    "..bbQXXXXAAd",
    ".bbQQQQQAddb",
    "bAAAAAAAddbB",
    "SbbbbbbBbbAA",
    "SQQQQQQBAAAA",
    "SQQQQQQBAAAA",
    "SQQQQQQBAAAA",
    "SQQQQQQBAAAA",
    "SbbbbbbBAAA.",
    "SAAAAAABAA..",
    "SAAAAAABA...",
    "BBBBBBBB...."
  ];
  const door = [
    "......RR.",
    "....RPRRR",
    "..RPRRRRR",
    "RPRRRRRRR",
    "RRRRRRRRE",
    "RRRRRREEE",
    "RRRREEE..",
    "EREEE....",
    "EEE......"
  ];
  const arrow = [
    "..L.",
    "LLLL",
    "..L."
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
    const t = frame % 50;
    const open = pulse(t, 8, 18, 28, 38);
    paint(gate, 0, 1);
    const active = t >= 3 && t <= 38;
    if (active) {
      dot(5, 3, "L", 2);
      dot(4, 4, "z", 4);
    }
    paint(arrow, 1 + Math.round(open), 8);
    if (open < 1) stretch(door, 0, 6, 1 - open, 1 - .5 * open, 8, 11);
    return canvas;
  };
})();
return ticketgate_8bit;
},
function(){
const beaconlight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", E: "#bd1734", o: "#ec5632", B: "#505478",
    D: "#35314e", P: "#ff7f7d", W: "#fffefb", G: "#ffc523",
    Y: "#ffed76"
  };
  const cover = [
    "......RRRRR......",
    "....RRRRRRRRE....",
    "...RRRRRRRRRRE...",
    "..RRRRRRRRRRRRE..",
    "..RRRRRRRRRRRRE..",
    ".RRRRRRRRRRRRRRE.",
    ".RRRRRRoooRRRRRE.",
    ".RRRRRRoooRRRRRE.",
    ".RRRRRRoooRRRRRE.",
    ".RRRRRRoooRRRRRE.",
    ".ERRRRRRRRRRRREE.",
    ".BEEEEEEEEEEEEEB.",
    "DBBBBBBBBBBBBBBBD",
    "DDDDDDDDDDDDDDDDD",
    "..DDDDDDDDDDDDD..",
    ".....DDDDDDD....."
  ];
  const glass = [
    "..PP",
    ".PW.",
    "WP..",
    "P...",
    "P..."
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
    const t = frame % 32;
    const phase = t * Math.PI / 16;
    const x = 8 + Math.round(-3 * Math.sin(phase));
    const front = (1 - Math.cos(phase)) / 2;
    const radius = 1 + Math.round(2 * front);
    paint(cover, 0, 0);
    disc(x, 7, radius, front > .35 ? "o" : "R");
    disc(x, 6, radius - 1, front > .35 ? "G" : "R");
    if (front > .47) {
      disc(x, 6, radius - 2, "Y");
      spark(x, 6);
      if (front > .85) dot(x - 2, 6, "W", 5);
    }
    paint(glass, 3, 1);
    dot(13, 9, "P", 1, 2);
    return canvas;
  };
})();
return beaconlight_8bit;
},
function(){
const cashmachine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#148cef", b: "#1552af", Q: "#104a64", n: "#a6f2ff",
    d: "#4dcfff", B: "#485184", A: "#abc7ea", U: "#43b746",
    C: "#daefff", G: "#ffbf24", D: "#302d4f", K: "#1b1933",
    L: "#b1ed58", N: "#167341", z: "#9effe4"
  };
  const machine = [
    ".ccccccccccc.",
    "bcccccccccccb",
    "bQQQQQQQQQQQb",
    "bQnnddddQBBQb",
    "bQnddddcQAAQb",
    "bQddcdccQBBQb",
    "bQccccccQUUQb",
    "bQQQQQQQQQQQb",
    "CCBABAACBBBCC",
    "CCABABACCUGCC",
    "CCCCCCCCCCCCC",
    "BDDDDDDDDDDDB",
    "BAQKKKKKKKQAB",
    "BAQKKKKKKKQAB",
    "BAQKKKKKKKQAB",
    ".BAAAAAAAAAB.",
    "..BBBBBBBBB.."
  ];
  const bill = [
    "ULLLNLLLU",
    "UNLLNNLLN",
    ".UUUUUUU."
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
    const raise = pulse(t, 6, 13, 34, 41);
    const cash = pulse(t, 13, 22, 25, 33);
    paint(machine, 2, 0);
    if (raise > 0 && t % 8 < 6) {
      dot(11, 5, "L", 2);
      dot(11, 6, "z", 2);
    }
    if (cash > 0) stretch(bill, 0, 0, 1, cash, 4, 12);
    const h = Math.round(2 * (1 - raise));
    if (h) {
      dot(5, 12, "A", 7);
      if (h === 2) dot(5, 13, "B", 7);
    }
    return canvas;
  };
})();
return cashmachine_8bit;
},
function(){
const gasometer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", B: "#505478", W: "#fffefb",
    Q: "#104967", D: "#35314e", P: "#ff7f7d", R: "#f33743",
    M: "#7a1536", L: "#b1ed58"
  };
  const meter = [
    ".CAAAA.....AAAAC.",
    "AACCAA.....AACCAA",
    "...CA.......AC...",
    "..BBBBB...BBBBB..",
    "..AAAAA...AAAAA..",
    "..BBBBB...BBBBB..",
    ".ACCCCCCCCCCCCCA.",
    "AACCCCWWWWWWWCCAA",
    "ACQQQQQQQQQQQQQCA",
    "ACQDDDDDDDDDDDQCA",
    "ACQDDDDDDDDDDDQCA",
    "ACQDDDDDDDDDDDQCA",
    "ACQQQQQQQQQQQQQCA",
    "ACAAAAACCCCAPRAAA",
    ".AAACCCCCCCARRAA.",
    "..AAAAAAAAAAAAA..",
    "....BBBBBBBBB...."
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
    paint(meter, 0, 0);
    for (let i = 0; i < 5; i++) {
      const start = 2 + i * 4;
      const tick = Math.round(3 * pulse(t, start, start + 8, start + 9, start + 17));
      for (let j = 0; j < 3; j++) {
        const y = (j + tick) % 3;
        dot(12 - 2 * i, 9 + j, i === 0 ? (y === 2 ? "M" : "P") : y === 2 ? "B" : y === 0 ? "A" : "C");
      }
    }
    dot(4, 14, t % 13 < 5 ? "L" : "D");
    return canvas;
  };
})();
return gasometer_8bit;
},
function(){
const bollard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", S: "#788eb7", D: "#35314e", C: "#daeefe",
    W: "#fffefb", B: "#505478", O: "#d97a12", G: "#ffc523",
    T: "#f79f2a", Y: "#ffed76"
  };
  const ring = [
    "...AAAAAAA...",
    ".AASSSSSSSAA.",
    "ASDDDDDDDDDSA",
    "DAASSSSSSSAAD",
    "..DDDDDDDDD.."
  ];
  const post = [
    "..CCC..",
    ".CWWCC.",
    "AWCCCAA",
    "SBBBBBS",
    "ACAAAAS",
    "OGTTTTO",
    "OGTTTTO",
    "SBBBBBS",
    "ACAAAAS",
    "ACAAAAS",
    "ACAAAAS",
    "ACAAAAS",
    "ACAAAAS",
    "ACAAAAS",
    ".SSSSS."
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
    const t = frame % 68;
    const down = pulse(t, 4, 22, 30, 49);
    const offset = Math.round(10 * down);
    paint(ring, 2, 12);
    post.forEach((row, j) => {
      const y = j + offset;
      for (let i = 0; i < row.length; i++) {
        if (y <= (i === 0 || i === 6 ? 13 : 14)) dot(i + 5, y, row[i]);
      }
    });
    if (t > 49 && t < 59) {
      const x = 8 + Math.round((t - 54) * .65);
      dot(x, 5, "Y", 1, 2);
      if (t >= 53 && t <= 55) dot(x, 5, "W");
    }
    return canvas;
  };
})();
return bollard_8bit;
}
]);
