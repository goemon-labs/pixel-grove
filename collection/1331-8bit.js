window.pixelBatch("1331-8bit",[
function(){
const hoe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", B: "#515778", O: "#c36b32", A: "#abc2df",
    S: "#778bb2", C: "#daefff"
  };
  const iron = [
    "..TT....",
    ".BBOO...",
    "BAABB...",
    "BAAAAS..",
    "..BAAAS.",
    "..BAAAAS",
    "..BAAASC",
    ".BAAAACC",
    ".BAACCC.",
    ".BCCC...",
    ".C......"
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
    const t = frame % 54;
    const arc = pulse(t, 9, 17, 18, 38) - .23 * pulse(t, 1, 5, 6, 10) - .32 * pulse(t, 18, 20, 21, 25);
    const pose = Math.round(arc * 7) + 2;
    const dx = Math.round(pose / 10), y = Math.round(pose / 3.2);
    line(0, 14, 10 + dx, 2 + y, "O", 3);
    line(0, 14, 10 + dx, 2 + y, "T", 2);
    paint(iron, 8 + dx, y);
    return canvas;
  };
})();
return hoe_8bit;
},
function(){
const rake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", J: "#9c4926", I: "#ffc779", O: "#c36b32",
    T: "#e99147", G: "#ffbc44"
  };
  const tie = [
    ".RR",
    "RIR",
    ".RR"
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
    const draw = pulse(t, 7, 16, 20, 34);
    const spring = pulse(t, 29, 35, 36, 44);
    let pose = 1 + Math.round(4 * draw - spring);
    if (t >= 25 && t < 33) pose = t < 29 ? 6 : 7;
    line(0, 15, 7, 8, "O", 2);
    line(0, 15, 7, 8, "T");
    const teeth = [[6, 0], [9, 1], [12, 3], [14, 5], [15, 8], [16, 11]];
    teeth.forEach(([x, y], i) => {
      const lag = pose === 6 ? (i === 0 || i === 5 ? 0 : 2) : pose === 7 ? -1 : pose - 1;
      const fall = Math.round(lag * .33);
      const endX = x + (i < 3 ? Math.round(lag * .35) : 0);
      const endY = y + fall;
      line(7, 9, endX - (i > 2 ? 1 : 0), endY + (i > 2 ? 0 : 1), "I");
      dot(endX, endY, "T");
      if (i > 2) dot(endX, endY + 1, "T");
    });
    line(6, 4, 13, 10, "J");
    line(6, 3, 13, 9, "G");
    paint(tie, 5, 7);
    return canvas;
  };
})();
return rake_8bit;
},
function(){
const sickle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", C: "#daefff", S: "#778bb2", B: "#515778",
    O: "#c36b32", T: "#e99147", W: "#fffef9"
  };
  const blade = [
    ".....AAAAAA...",
    "...AACCCAAAA..",
    "..ACAAAAAAAAS.",
    ".AAAACCCCAAAAS",
    ".AACC....CCAAS",
    "BAAC.......CAA",
    "BBC........CAA",
    "..........CCA.",
    "..........CA..",
    ".........CA...",
    ".......CCA....",
    "......CC......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const sweep = pulse(t, 6, 13, 15, 34) - .22 * pulse(t, 31, 37, 39, 45);
    const pose = 1 + Math.round(6 * sweep);
    const dx = Math.round(pose * .1), dy = Math.round(pose * .32);
    line(0, 14, 4 + dx, 5 + dy, "O", 3);
    line(0, 14, 4 + dx, 5 + dy, "T", 2);
    blade.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 2 + dx + i, y = j + dy;
        const glow = t >= 6 && t < 25 && Math.abs(x + y / 2 - (t * .66 + 3)) < .7;
        const ink = row[i];
        dot(x, y, glow && ink === "C" ? "W" : ink);
      }
    });
    return canvas;
  };
})();
return sickle_8bit;
},
function(){
const pruners_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#98b0d6", C: "#dcf1ff", D: "#2b263a", B: "#424560",
    S: "#6b769b", E: "#c21734", R: "#fc3342"
  };
  const cut = [
    "......AAAAA",
    "....AAAACC.",
    "...AAAACC..",
    "..AAAACC...",
    ".AAAAC.....",
    ".AAAC......",
    "AAC........",
    "AA........."
  ];
  const catcher = [
    "........D",
    ".......CD",
    "......CCD",
    "....CCCD.",
    "DDDDDDD.."
  ];
  const screw = [
    ".AA.",
    "CAAD",
    "ADCA",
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const close = pulse(t, 9, 16, 19, 29) + .6 * pulse(t, 31, 35, 36, 42);
    const step = Math.round(6 * close);
    const pinch = Math.round(3 * close);
    for (let i = 0; i < 3 - Math.round(close); i++) {
      line(4 + i, 9 + i, 5 + i, 8 + i, i % 2 ? "S" : "C");
    }
    line(0, 8 + pinch, 6, 7, "E", 2);
    line(0, 7 + pinch, 5, 6, "R", 2);
    paint(catcher, 7 - Math.round(close), 4 - Math.round(close));
    line(7, 8, 5 - Math.round(close * 2), 14, "E", 3);
    line(7, 9, 4 - Math.round(close * 2), 14, "R", 2);
    paint(cut, 6, Math.round(step / 3));
    paint(screw, 6, 6);
    return canvas;
  };
})();
return pruners_8bit;
},
function(){
const wheelbarrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#18733a", U: "#39ad32", L: "#91df38", D: "#35314b",
    A: "#abc2df", B: "#515778", K: "#201b2a", G: "#ffbf2f"
  };
  const cart = [
    "..............NNN",
    "....NNNNNNNNNNUU.",
    "...LLLLLLLLLLLLU.",
    ".DDDUUUUUUUUUUN..",
    "DDDDDUUUUUUUUNN..",
    "....AUUUUUUUNN...",
    "DDDDDAUUUUUNN....",
    "..BBBAAAAAABB....",
    ".....B...B.BBBB..",
    ".....B..B........",
    ".....BBB........."
  ];
  const tire = [
    "..KKK..",
    ".KDDDK.",
    "KDAAADK",
    "KDAAADK",
    "KDAAADK",
    ".KDDDK.",
    "..KKK.."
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
    const lift = pulse(t, 5, 17, 29, 47);
    const angle = 2.5 * pulse(t, 12, 28, 38, 50);
    const pose = Math.round(6 * lift);
    cart.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round((14 - i) * pose / 32);
        dot(i, j + 3 - rise, row[i]);
      }
    });
    paint(tire, 10, 8);
    for (let i = 0; i < 6; i++) {
      const a = angle + i * Math.PI / 3;
      dot(13 + Math.round(2.25 * Math.cos(a)), 11 + Math.round(2.25 * Math.sin(a)), "B");
    }
    dot(13, 11, "G");
    return canvas;
  };
})();
return wheelbarrow_8bit;
},
function(){
const crowbar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", P: "#ff8478", E: "#c21734", A: "#98b0d6",
    C: "#dcf1ff", B: "#424560"
  };
  const hook = [
    "....RRRR..",
    "..RRRPPRR.",
    ".RRRE.ERRR",
    "RRRE...ERR",
    "RRE.....RR",
    ".E.....AAR",
    "......CCAA",
    ".....CA.A.",
    ".......A.."
  ];
  const wedge = [
    "..CA",
    ".CAA",
    "CAA.",
    "BB.."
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
    const load = pulse(t, 5, 19, 24, 31) - .27 * pulse(t, 30, 33, 34, 42);
    const angle = Math.round(5 * load) + 1;
    const shift = Math.round(angle * .35);
    const y = 11 + Math.round(angle * .27);
    line(2 + shift, y, 9, 2, "E", 3);
    line(2 + shift, y, 9, 2, "R", 2);
    paint(hook, 7, 0);
    paint(wedge, shift, y);
    return canvas;
  };
})();
return crowbar_8bit;
},
function(){
const powerdrill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", D: "#35314b", Y: "#ffeb67", B: "#515778",
    J: "#b44b15", A: "#abc2df", L: "#adec55", R: "#f43c49",
    C: "#daefff"
  };
  const drill = [
    "..GGGGGGG........",
    ".DGYYGGGGDD......",
    "BBGGJJGGGDBB.....",
    "BBGGGGGGGDBBAAAAA",
    "BBGGJJGGGDBBAAAAA",
    ".DGGGGGGGDD......",
    "..JJJJJJJ........",
    "...GGDD..........",
    "...GGDD..........",
    "...GDDB..........",
    "..GGBD...........",
    "..GGBD...........",
    "..GGBD...........",
    ".GGGGGDD.........",
    ".DDDDDLD.........",
    ".BBBBBBB........."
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
    const throttle = pulse(t, 3, 9, 32, 38);
    const phase = Math.floor(t * 1.25) % 4;
    paint(drill, 0, 0);
    dot(7 - Math.round(throttle), 7, "R", 2, 2);
    for (let x = 12; x <= 16; x++) {
      const step = (x + (throttle > .5 ? phase : 0)) % 4;
      dot(x, 3 + (step >> 1), "D");
      dot(x, 4 - (step >> 1), "C");
    }
    if (throttle > .5) dot(10, 2 + phase, "A", 2);
    return canvas;
  };
})();
return powerdrill_8bit;
},
function(){
const tapemeasure_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", Y: "#ffeb67", B: "#515778", D: "#35314b",
    A: "#abc2df", C: "#daefff"
  };
  const caseBox = [
    "...GGGGG...",
    "..GYYYGGG..",
    ".GYGGGGGGG.",
    "GYGGBBBGGGG",
    "GGGBDGGDGGG",
    "GGGBDGGDGGG",
    "GGGGBBBGGGG",
    "DDGGGGGGGDD",
    "DDDDDDDDDDD",
    ".DDDDDDDDD."
  ];
  const lock = [
    "BBBBB",
    "DDDDD"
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
    const cycle = (t + 23) % 60;
    const first = pulse(cycle, 1, 8, 40, 47);
    const second = pulse(cycle, 14, 23, 37, 44);
    const end = 11 + Math.round(2 * first + 3 * second);
    const press = pulse(cycle, 25, 28, 34, 39);
    dot(9, 10, "Y", end - 8, 2);
    dot(9, 12, "G", end - 8);
    for (let x = end - 1; x > 9; x -= 2) dot(x, 10, "D", 1, (end - x) % 4 === 1 ? 2 : 1);
    dot(end, 10, "A", 1, 4);
    dot(end - 1, 13, "C", 2);
    paint(caseBox, 0, 4);
    paint(lock, 3, 2 + Math.round(press));
    return canvas;
  };
})();
return tapemeasure_8bit;
},
function(){
const airpump_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", G: "#ffb91d", A: "#98b0d6", B: "#424560",
    R: "#fc3342", P: "#ff8478", E: "#c21734"
  };
  const hose = [
    "......DD.",
    ".....D..D",
    ".....D..D",
    "....GGG.D",
    ".....A..D",
    "........D",
    "........D",
    "........D",
    ".......DD",
    "......DD.",
    "....DDD..",
    "DDDD....."
  ];
  const shaft = [
    "DDDDDDDDDD",
    "DDDBBBBDDD",
    "....AA....",
    "....AA....",
    "....AA....",
    "....AA....",
    "....AA...."
  ];
  const pump = [
    "...BBAABB...",
    "...AAAAAA...",
    "....RPRE....",
    "....RPRE....",
    "....RPRE....",
    "....RPRE....",
    "....RPRE....",
    "....RPRE....",
    "....RPRE....",
    "....RPRE....",
    ".DDDDDDDDDD.",
    "DDDDDDDDDDDD"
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
    const t = frame % 52;
    const press = pulse(t, 3, 10, 12, 21) + pulse(t, 23, 30, 32, 44);
    const flex = pulse(t, 8, 12, 13, 19) + pulse(t, 27, 31, 33, 40);
    bend(hose, 7, 3, j => Math.max(0, 1 - Math.abs(5 - j) / 4) * .78 * flex);
    paint(shaft, 1, Math.round(3 * press));
    paint(pump, 0, 5);
    return canvas;
  };
})();
return airpump_8bit;
},
function(){
const clamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1f91f4", d: "#5dcaff", b: "#1959be", C: "#deefff",
    S: "#7182ad", A: "#9dbae5", W: "#fffefd"
  };
  const frameC = [
    "...ccccccccc.",
    "..cddddcccccc",
    ".cccbbbbbcccc",
    ".cdb.....CCCC",
    "cddb.........",
    "cddb.........",
    "cddb.........",
    "cddb.........",
    "cddb.........",
    ".ccb.....cccc",
    ".cccbbbbbbccb",
    "..ccccccccccb",
    "...bbbbbbbbb."
  ];
  const plate = [
    "CCCCC",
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const turn = pulse(t, 3, 25, 32, 57);
    const rise = Math.round(turn * 2);
    paint(plate, 10, 6 - rise);
    dot(11, 8 - rise, "S", 2, 7);
    for (let y = 8 - rise; y < 15 - rise; y++) {
      dot(11 + (y + rise) % 2, y, "C");
    }
    paint(frameC, 1, 0);
    const y = 15 - rise, w = Math.round(4 * Math.cos(4 * Math.PI * turn));
    dot(12 - Math.abs(w), y, "A", Math.abs(w) * 2 + 1);
    for (const x of [12 - w, 12 + w]) {
      dot(x, y - 1, "W");
      dot(x, y, "S", 1, 2);
    }
    return canvas;
  };
})();
return clamp_8bit;
}
]);
