window.pixelBatch("1401-8bit",[
function(){
const vrheadset_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#424560", S: "#6b769b", A: "#98b0d6", W: "#fffef9",
    C: "#dcf1ff", D: "#2b263a", d: "#54c4f7", a: "#122545"
  };
  const strap = [
    "....BBBBB..",
    "..BBBSSBBB.",
    ".BB....BBBB",
    "BB....BBBBB",
    "BA....BBBB.",
    "BAA..BBB...",
    ".BSSSSBB...",
    "..BBBBBB...",
    "....BBBB..."
  ];
  const visor = [
    "....WWWWWWW..",
    "..WWWWWWWWWW.",
    ".BWABBBBBBBW.",
    "BBWABCCSBBDBW",
    "BBWABBBBBDDDW",
    "BBWABBDDDDDDW",
    ".BWADDDDDDDW.",
    ".BCAADDDCCDC.",
    "..CCCAC..CC.."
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
    const t = frame % 54;
    const pull = pulse(t, 4, 14, 23, 37);
    stretch(strap, 7, 6, 1 + .15 * pull, 1 + .11 * pull, 8, 8);
    paint(visor, 4, 5);
    for (const [x, y, start] of [[10, 10, 8], [14, 8, 15], [14, 10, 22]]) {
      const light = pulse(t, start, start + 4, start + 10, start + 15);
      dot(x, y, light === 1 ? "W" : light ? "d" : "a");
    }
    return canvas;
  };
})();
return vrheadset_8bit;
},
function(){
const arcadecabinet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", E: "#c21734", Y: "#ffec76", G: "#ffb91d",
    D: "#2b263a", a: "#122545", d: "#54c4f7", c: "#178ada",
    b: "#125195", L: "#adec55", S: "#6b769b", M: "#86122b",
    W: "#fffef9", C: "#dcf1ff", P: "#ff8478"
  };
  const cabinet = [
    ".RRRRRRRRRRR.",
    "RRREYYYYGGRRR",
    "RRREDDDDDDDRR",
    "RREDaaaaaaaD.",
    "RREDdcccccba.",
    "RREDccccccba.",
    "RREDbcccbbba.",
    "RRREaaaaaaaDD",
    "RRRERDDDDYDLL",
    "RRRGGRRRRRRRR",
    "RERRREERRRRE.",
    "RERRRRRDDRRE.",
    "RERRRRRDSRRE.",
    "RERRRRRDDRRE.",
    "RERRRRRRRRRE.",
    "MMMMMMMMMMMM.",
    ".DDDDDDDDDD.."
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
    paint(cabinet, 2, 0);
    if (t < 23) {
      for (let j = 0; j < 3; j++) {
        const x = 4 + Math.round((t - 1.5 * j) / 3);
        if (x >= 6 && x <= 12) dot(x, 4 + j, "W");
      }
    }
    const tilt = Math.round(pulse(t, 3, 8, 11, 16) - pulse(t, 19, 23, 27, 33));
    line(8, 8, 8 + tilt, 7, "C");
    dot(7 + tilt, 6, "R", 2, 2);
    dot(7 + tilt, 6, "P");
    if (t % 16 < 6) dot(10, 12, "Y");
    if (tilt) dot(tilt > 0 ? 11 : 13, 8, "W");
    return canvas;
  };
})();
return arcadecabinet_8bit;
},
function(){
const marble_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#39d9ff", n: "#86e3ff", b: "#0b61bb", R: "#f43c49",
    G: "#ffbf2f", W: "#fffef9"
  };
  const glass = [
    "......ddddd......",
    "....ddnnnnndd....",
    "...dnnnnnnnnnd...",
    "..dnnnnnnnnnnnd..",
    ".dnnnnnnnnnnnnnd.",
    ".dnnnnnnnnnnnnnd.",
    "dnnnnnnnnnnnnnnnd",
    "dnnnnnnnnnnnnnnnd",
    "dnnnnnnnnnnnnnnnd",
    "dnnnnnnnnnnnnnnnd",
    "ddnnnnnnnnnnnnndd",
    ".dnnnnnnnnnnnnnd.",
    ".bddnnnnnnnnnndb.",
    "..bddnnnnnnnddb..",
    "...bbdddddddbb...",
    "....bbbbbbbbb....",
    "......bbbbb......"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(glass, 0, 0);
    const angle = t * Math.PI / 30;
    for (let y = -5; y <= 5; y++) {
      const x = 8 + Math.round(y * .19);
      const radius = Math.sqrt(30 - y * y);
      for (const front of [false, true]) {
        for (let k = 0; k < 3; k++) {
          const a = angle + y * .29 + k * Math.PI * 2 / 3;
          if ((Math.sin(a) >= 0) !== front) continue;
          const end = x + Math.round(radius * .8 * Math.cos(a));
          const ink = ["R", "G", "b"][k];
          dot(Math.min(x, end), y + 8, ink, 1 + Math.abs(end - x));
        }
      }
    }
    const glint = Math.round(Math.sin(angle) * .77);
    spark(4 + glint, 4);
    dot(5 + glint, 3, "W", 2);
    dot(13 + glint, 11, "W");
    dot(12 + glint, 12, "W");
    return canvas;
  };
})();
return marble_8bit;
},
function(){
const kendama_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffcd86", T: "#e99147", O: "#c36b32", R: "#fa3745",
    P: "#ff7371", W: "#fffffb", E: "#cd1737", F: "#fff1bd"
  };
  const ken = [
    ".....I......",
    ".....I......",
    "....ITO.....",
    "III.ITOO....",
    "TOOITTTTIIII",
    ".OOTTTOOTTTT",
    "...OTTTOOO..",
    "....ITT.....",
    "....ITO.....",
    "....ITO.....",
    "...ITTTT....",
    "..ITTTTTT...",
    "..OOOOOOO..."
  ];
  const ball = [
    "..RRR..",
    ".RPRRR.",
    "RPWRRRR",
    "RRRRRRR",
    "RRRRRRE",
    ".ERRRE.",
    "..EEE.."
  ];
  const slack = [
    "......F..",
    ".......F.",
    "........F",
    "........F",
    "F......F.",
    ".F....F..",
    "..FFFF..."
  ];
  const taut = [
    "......F..",
    ".......F.",
    "........F",
    "........F",
    "........F",
    ".......F.",
    "F.....F..",
    ".FFFFF..."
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
    const t = frame % 48;
    paint(ken, 1, 4);
    const hop = pulse(t, 7, 18, 18, 29);
    const y = -Math.round(2 * hop * (2 - hop) + .75 * pulse(t, 29, 32, 33, 36));
    const x = Math.round(.8 * Math.sin(t * Math.PI / 24) * hop);
    const cord = y === 0 ? slack : taut;
    bend(cord, 7, y === 0 ? 6 : 4, j => x * Math.max(0, 1 - j / 6));
    paint(ball, 8 + x, 2 + y);
    return canvas;
  };
})();
return kendama_8bit;
},
function(){
const teddybear_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d57c3d", T: "#f6ac5e", F: "#fff0c5", I: "#ffda96",
    J: "#9f5127", K: "#291929"
  };
  const body = [
    "...OOOOOOO...",
    "..OOTTTTTTOO.",
    ".OOTFFFFFTOOO",
    "OOTFFFFFFFTOO",
    "OOTFFFFFFFTO.",
    ".OOFFFFFFFO..",
    "...OIIIIIO...",
    "....OOOOO...."
  ];
  const arm = [
    "..TOO",
    ".TTOO",
    "OTTO.",
    "OOO..",
    ".OO.."
  ];
  const feet = [
    ".TOOO....TOOO.",
    "OTTITO..OTTITO",
    "OIIIIO..OIIIIO",
    "OIIIIO..OIIIIO",
    ".OOOO....OOOO."
  ];
  const head = [
    ".OOO.....OOO.",
    "OTJOOOTOOOJTO",
    "OOOOTTTTTOOOO",
    ".OOTTTTTTTTOO",
    ".OTTTTTTTTTTO",
    ".OTTTKTTTTKTO",
    ".OTTTOFFKFFTO",
    "..OOTTFFFFFO.",
    "...OOOIIIOO..",
    ".....OOOO...."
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
    const t = frame % 64;
    const sink = pulse(t, 9, 23, 28, 43);
    const nod = pulse(t, 17, 30, 38, 55);
    stretch(body, 6, 7, 1 + .045 * sink, 1 - .115 * sink, 8, 15);
    paint(arm, 2 - Math.round(sink), 8 + Math.round(sink));
    paint(feet, 2, 12);
    bend(head, 1, Math.round(sink), j => (6 - j) * nod * .18);
    return canvas;
  };
})();
return teddybear_8bit;
},
function(){
const flyingdisc_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7371", R: "#fa3745", E: "#cd1737", W: "#fffffb"
  };
  const rim = [
    ".....PPPPPPP.....",
    "..PPRRRRRRRRRPP..",
    ".PRRREEEEEEERRRP.",
    "RRREERRRRRRREERRR",
    "RRRREEEEEEEEERRRR",
    "ERRRRRRRRRRRRRRRE",
    ".EERRRRRRRRRRREE.",
    "...EEEEEEEEEEE...",
    "......EEEEE......"
  ];
  const tilted = [
    "....PPPPP........",
    "..PPRRRRRRPP.....",
    ".PRRREEEERRRRP...",
    "RRREERRRREERRRPP.",
    "RRRREERRRRREERRR.",
    "ERRRRREEEEEERRRRR",
    ".EERRRRRRRRRRRRRE",
    "...EEERRRRRRRREE.",
    "......EEEEEEEE..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const a = t * Math.PI / 20;
    const pose = Math.round(Math.sin(a) * 2);
    const rows = pose ? tilted : rim;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = (i - 8) * (pose < 0 ? -1 : 1);
        const y = (j - 3 - x * pose * .06) * 2.55;
        const radius = Math.hypot(x, y);
        const light = Math.cos(Math.atan2(y, x) - a * 2 + 2.5);
        let ink = row[i];
        if (ink !== "." && radius > 5.4 && radius < 7.4) {
          if (light > .92) ink = "W";
          else if (Math.abs(light) > .79) ink = "P";
        }
        dot(8 + x, 4 + j - Math.trunc(pose / 2), ink);
      }
    });
    return canvas;
  };
})();
return flyingdisc_8bit;
},
function(){
const shuttlecock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffa", C: "#d8e3ff", N: "#18733a", A: "#afbde0",
    L: "#91df38", S: "#8189b7"
  };
  const cap = [
    "...WWWW..",
    "..WWWWWC.",
    ".WWWWWWWC",
    "NACWWWWWC",
    "NNACWWWCC",
    ".NLACCCC.",
    "..NLNAAA.",
    "...NNNN..",
    ".....N..."
  ];
  const skirt = [
    "........AA...",
    "......ACCCA..",
    "..AAAAAACCCA.",
    "WWWWWWCCACCCA",
    ".CCCCWAACACAA",
    ".WWWCCWAAACCA",
    "..CCCAAAWACCA",
    "...WWWWWACACC",
    "....CAAACAACA",
    ".....WWWCAACA",
    ".......CACCAC",
    ".........ACCC",
    "...........AC",
    "............A"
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
    const spin = Math.floor(t / 2) % 6;
    skirt.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        const rib = (x + y + spin) % 5;
        const flex = Math.sin((spin + (x + y) * .32) * Math.PI / 3);
        const edge = row.search(/[^.]/);
        if (x === edge && y > 2 && flex < -.6 && row[x + 1] !== ".") continue;
        if (x === edge && y > 2 && flex > .5) dot(x, y + 3, row[x]);
        let ink = row[x];
        if (y - x < 1 && rib === 1) ink = "S";
        if (y - x > -6 && rib === 2) ink = "W";
        dot(x + 1, y + 3, ink);
      }
    });
    paint(cap, 8, 0);
    return canvas;
  };
})();
return shuttlecock_8bit;
},
function(){
const bowlingball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    g: "#702ab4", h: "#9955e7", f: "#46136d", K: "#21142e",
    W: "#fffefd", C: "#efe5ff"
  };
  const ball = [
    "......ggggg......",
    "....ggghhhggg....",
    "...gghhhhhgggg...",
    "..ggghhhggggggg..",
    ".ggggggggggggggg.",
    ".ggggggggggggggg.",
    "ggggggggggggggggg",
    "ggggggggggggggggg",
    "ggggggggggggggggf",
    "ggggggggggggggggf",
    "ggggggggggggggggf",
    ".ggggggggggggggf.",
    ".gggggggggggghff.",
    "..fgggggggghhff..",
    "...ffggggggfff...",
    "....fffffffff....",
    "......fffff......"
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
    paint(ball, 0, 0);
    const turn = t * Math.PI / 36;
    for (const [offset, y, r] of [[-.34, 5, 6], [.34, 5, 6], [.02, 9, 6]]) {
      const angle = turn + offset;
      const width = Math.cos(angle);
      if (width <= 0) continue;
      const x = 8 + Math.round(Math.sin(angle) * r);
      const side = Math.round(width);
      if (side) dot(x - 1, y - 1, "f", 3, 3);
      dot(x, y - 1, "K", 1, 3);
      dot(x - side, y, "K", 1 + side * 2);
      dot(x, y + 2, "h");
    }
    const gloss = Math.round(.67 * Math.sin(turn));
    dot(3 + gloss, 4, "W", 1, 2);
    dot(4 + gloss, 3, "W", 2);
    dot(12 + gloss, 12, "C");
    return canvas;
  };
})();
return bowlingball_8bit;
},
function(){
const golfclub_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", B: "#515778", C: "#daefff", W: "#fffef9",
    S: "#778bb2"
  };
  const grip = [
    "....DD.",
    "...DBDD",
    "...DDD.",
    "..DDD..",
    "..DDD..",
    ".BDD...",
    "DDD....",
    ".D....."
  ];
  const head = [
    "..CC......",
    ".WCCCCCCC.",
    "WCCCCSBCCC",
    "CSSSCCCCCS",
    ".SSSSSSSS."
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
    const t = frame % 56;
    const pose = Math.round(3 * Math.sin(t * Math.PI / 28));
    const x = 2 - Math.round(.59 * pose);
    const y = 12 - Math.round(.24 * Math.max(0, pose));
    line(10, 6, x + 3, y + 1, "S", 2);
    line(10, 6, x + 3, y + 1, "C");
    paint(grip, 9, 0);
    paint(head, x, y);
    if (t >= 7 && t <= 15) {
      const light = x + 2 + Math.round(.67 * (t - 7));
      dot(light, y + (t < 12 ? 2 : 1), "W", 2);
    }
    return canvas;
  };
})();
return golfclub_8bit;
},
function(){
const swimgoggles_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#39d9ff", c: "#1095ee", a: "#153b84", b: "#0b61bb",
    W: "#fffef9"
  };
  const band = [
    "....ddddddddd....",
    "..dddcccaaddddd..",
    ".ddbb......bbbdc.",
    "dc.............cd",
    "db.............bd",
    "db.............bd",
    "bb.............bb"
  ];
  const seal = [
    "..aaaaa...aaaaa..",
    ".aaaaaaa.aaaaaaa.",
    "aacccccaaacccccaa",
    "abcdcccaaacccdcba",
    ".aacccaa.aacccaa.",
    ".aaaaaa...aaaaaa.",
    "..aaaa.....aaaa.."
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
    const t = frame % 48;
    const pull = pulse(t, 3, 16, 21, 39);
    stretch(band, 8, 6, 1, 1 + .19 * pull, 8, 10);
    paint(seal, 0, 7);
    for (const left of [2, 10]) {
      for (let y = 0; y < 4; y++) {
        const gap = y === 0 || y === 3 ? 1 : 0;
        for (let i = gap; i < 5 - gap; i++) {
          const x = left + i;
          const shine = x + Math.round(y / 2) - Math.round((t - 1) * .62);
          const ink = y === 0 ? "d" : y === 3 ? "b" : "c";
          dot(x, 8 + y, t < 30 && !shine ? "W" : ink);
        }
      }
    }
    return canvas;
  };
})();
return swimgoggles_8bit;
}
]);
