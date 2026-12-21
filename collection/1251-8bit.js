window.pixelBatch("1251-8bit",[
function(){
const crown_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19", R: "#fc263a", T: "#ef9516",
    P: "#ff7376", E: "#b6112d", F: "#fff8cd", W: "#fffeff"
  };
  const gold = [
    "........Y........",
    ".......YGG.......",
    "....Y...G...Y....",
    "...YGG..G..YGG...",
    "....G..YGG..G....",
    "YG..G..YGG..G..YG",
    "GG.YGG.YGG.YGG.GG",
    ".GGYGGGGGGGGGYGG.",
    ".YGGGRGGGGGRGGYG.",
    "..TGGGGGRGGGGGT..",
    "..YYYYYPRRYYYYG..",
    "..GGTGPRRREGGTG..",
    "..GGGGGRREGGGGG..",
    "..TTTTTTETTTTTT..",
    "...GGGGGGGGGGG..."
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
    const t = frame % 72;
    paint(gold, 0, 1);
    const points = [[1, 6], [4, 4], [8, 2], [12, 4], [15, 6], [13, 11], [8, 12]];
    points.forEach(([x, y], i) => {
      const k = t - i * 7;
      const flash = pulse(k, 2, 6, 6, 11);
      if (flash > .6) spark(x, y, "F");
      if (flash) dot(x, y, "W");
      if (i === 6 && flash > .76) {
        dot(x - 2, y, "W", 5);
        dot(x, y - 2, "W", 1, 5);
      }
    });
    return canvas;
  };
})();
return crown_8bit;
},
function(){
const longbow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", T: "#e99147", J: "#9c4926", I: "#ffc779",
    O: "#c36b32", G: "#ffbf2f", H: "#703422", F: "#ffe6a9"
  };
  const limb = [
    "ATTJ.....",
    "..ITOJ...",
    "....ITO..",
    ".....ITO.",
    "......TO.",
    ".......OJ",
    ".......OJ",
    ".......OJ",
    ".......OJ"
  ];
  const drawn = [
    "ATTTTTJ....",
    "....IITOJ..",
    "......ITOJ.",
    "........TOJ",
    ".........OJ",
    ".........OJ",
    ".........OJ",
    ".........OJ"
  ];
  const grip = [
    "GGO",
    "JHH",
    "HOH",
    "JHH",
    "GGO"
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
    const pull = pulse(t, 4, 19, 24, 27);
    const step = Math.round(5 * pull);
    const recoil = t < 26 ? 0 : Math.round(1.3 * Math.cos((t - 27) * 1.7) * Math.max(0, (40 - t) / 13));
    const x = 5 - Math.round(5 * pull) + recoil;
    const bent = step >= 3;
    const tip = bent ? 3 : 5;
    const dy = bent ? 1 : 0;
    line(tip, dy, x, 8, "F");
    line(x, 8, tip, 16 - dy, "F");
    const arm = bent ? drawn : limb;
    arm.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(tip + i, j + dy, row[i]);
        dot(tip + i, 16 - j - dy, row[i]);
      }
    });
    paint(grip, 12, 6);
    return canvas;
  };
})();
return longbow_8bit;
},
function(){
const katana_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#90b9df", W: "#fffef9", D: "#35314b",
    I: "#fff0a1", G: "#ffbd19", Y: "#ffeb67"
  };
  const steel = [
    "...........C",
    "..........CA",
    ".........CAW",
    "........CAW.",
    ".......CAW..",
    "......CAW...",
    ".....CAW....",
    "...CCAW.....",
    "..CAWW......",
    "CCAWW.......",
    "AW.........."
  ];
  const grip = [
    "....DD",
    "...DID",
    "..DDD.",
    ".DID..",
    "DDD...",
    ".G...."
  ];
  const guard = [
    ".GG..",
    "GYGG.",
    ".GGYG",
    "..GGG",
    "...G."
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
    const t = frame % 60;
    const sweep = 30 + Math.round((t - 5) * .75);
    steel.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + 4, y = j + 1;
        let ink = row[i];
        const d = 3.35 * (x + y * .5) - sweep;
        if (ink !== "." && t > 4 && t < 38 && d >= 0 && d <= 3.1) ink = "W";
        dot(x, y, ink);
      }
    });
    paint(grip, 0, 11);
    paint(guard, 2, 9);
    const flare = pulse(t, 30, 34, 35, 41);
    if (flare > .47) spark(15, 1);
    else if (flare) dot(15, 1, "W");
    return canvas;
  };
})();
return katana_8bit;
},
function(){
const slingshot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", O: "#c36b32", J: "#9c4926", H: "#703422",
    Y: "#fff088", G: "#ffbc21"
  };
  const wood = [
    ".T.........T.",
    "TTO.......TTO",
    "TTO.......TTO",
    "TTO.......TTO",
    ".TTO.....TTO.",
    ".TTO.....TTO.",
    "..TTO...TTO..",
    "..OTTOOTTOO..",
    "...OTTTTOJ...",
    "....OOOOJ....",
    ".....OJO.....",
    "....JHHHJ....",
    "....JHHHJ....",
    "....JHHHJ....",
    "....JHHHJ....",
    "....JHHHJ....",
    ".....JJJ....."
  ];
  const leather = [
    "OJJJO",
    ".HHH."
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
    const pull = pulse(t, 3, 17, 21, 24);
    const rebound = t < 23 ? 0 : -4 * Math.cos((t - 24) * 1.22) * Math.max(0, (35 - t) / 11);
    const dy = Math.round((11 * pull + rebound) * .31);
    paint(wood, 2, 0);
    line(4, 2, 7, 3 + dy, "Y");
    line(12, 2, 9, 3 + dy, "Y");
    dot(2, 2, "G", 3);
    dot(12, 2, "G", 3);
    paint(leather, 6, 2 + dy);
    return canvas;
  };
})();
return slingshot_8bit;
},
function(){
const anvil_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302939", B: "#474563", S: "#666c8e", C: "#c3daef",
    A: "#979fcb", W: "#fffef9"
  };
  const base = [
    "DDDDDDDDDDDD",
    ".BBBBBBBBDD.",
    "...DBSSSD...",
    "....BSSBD...",
    "...DBSSBD...",
    "..DBBBBBBD..",
    ".DBBBBBBBBD.",
    "BBBBBDDDDDDD",
    "DDDD....DDDD"
  ];
  const plate = [
    ".CCCCCCCCCCC.....",
    "AAAAAAAAAAAACCCCC",
    "SSBBBBBBBBBBAAA..",
    "DDDDDDDDDDDDD...."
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
    const t = frame % 50;
    const bounce = pulse(t, 5, 7, 7, 10) + pulse(t, 12, 14, 14, 17);
    const dy = Math.round(bounce);
    paint(base, 0, 5);
    plate.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const d = x + Math.round(j * .5) - .63 * (t - 9);
        const bright = t >= 9 && t < 39 && d >= 0 && d < 1.45 && "CABS".includes(row[x]);
        dot(x, 2 + j + dy, bright ? "W" : row[x]);
      }
    });
    return canvas;
  };
})();
return anvil_8bit;
},
function(){
const horseshoe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", D: "#35314b",
    W: "#fffef9"
  };
  const upright = [
    ".CCCCC...CCCCC.",
    ".CAAAS...SAAAS.",
    ".CAAAS...SAAAS.",
    ".CADS.....SDAS.",
    ".CAAS.....SAAS.",
    "CAAS.......SAAS",
    "CADS.......SDAS",
    "CAAS.......SAAS",
    "CAAS.......SAAS",
    ".CDAS.....SADS.",
    ".CAAAS...SAAAS.",
    "..CAASSSSSAAS..",
    "...CADAAADAA...",
    "....SAAAAAS....",
    ".....SSSSS....."
  ];
  const lean = [
    "...CCCCC........",
    "...CAAAS...CCCCC",
    "..CAAAAS...SAAAS",
    "..CADS.....SAAAS",
    "..CAAS......SDAS",
    ".CAAS.......SAAS",
    ".CADS.......SAAS",
    ".CAAS.......SDAS",
    ".CAAS.......SAAS",
    ".CDAS......SAAS.",
    "..CAAS.....SADS.",
    "..CAAAS...SAAS..",
    "...CAASSSSAAAS..",
    "....CADAADAAS...",
    ".....SAAAAAS....",
    "......SSSSS....."
  ];
  const slant = [
    "....CCCCC........",
    "...SCAAAS........",
    "...CAAAAS...CCCCC",
    "..CADAS.....SAAAS",
    "..CAAS......SAAAS",
    ".CAAS........SDAS",
    ".CADS........SAAS",
    "CAAS.........SAAS",
    "CAAS........SDAS.",
    "CADS........SAAS.",
    ".CAAS......SAAS..",
    ".CAAAS....SADS...",
    "..CAASSSSSAAAS...",
    "...CADAADAAS.....",
    "....SAAAAAS......",
    ".....SSSSS......."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const tilt = Math.round(3 * Math.sin(t * Math.PI / 28));
    const level = Math.abs(tilt);
    const rows = level === 3 ? slant : level ? lean : upright;
    const sweep = Math.round((t - 4) * .61);
    rows.forEach((row, j) => {
      const y = j + (level === 3 ? 0 : 1);
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        if (ink === ".") continue;
        const x = tilt < 0 ? 16 - i : level ? i : i + 1;
        const d = x + Math.round(y / 2) - sweep;
        const glint = t > 4 && t < 43 && d === 0 && ink !== "D";
        dot(x, y, glint ? "W" : ink);
      }
    });
    return canvas;
  };
})();
return horseshoe_8bit;
},
function(){
const sack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#995127", O: "#c47b3c", T: "#eba461", I: "#fbd78f",
    H: "#703422"
  };
  const bag = [
    ".....JOOOJ.....",
    "....OTTOTTO....",
    "...OITTOTTTO...",
    "..OIITTTITTTO..",
    ".OTITTTTTTTTTO.",
    ".OTTTTTTTTTTTO.",
    "OTTTTTTTTTTTTOO",
    "OTTTTTTTTTTTOOO",
    "JOTTTTTTTTTTOOJ",
    ".JOTTTTTTTTOOJ.",
    ".JJOOOOOOOOOJJ.",
    "...JJJJJJJJJ..."
  ];
  const knot = [
    "..T..I..T",
    ".OOTIITTO",
    "..OTOTTO.",
    "...HHHH..",
    "..IIOOOJ.",
    "...HHHHHJ",
    ".......HJ",
    "........J"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const squash = pulse(t, 4, 15, 17, 27) - .4 * pulse(t, 26, 31, 33, 39);
    const lag = pulse(t, 8, 18, 19, 29) - .5 * pulse(t, 28, 35, 36, 44);
    stretch(bag, 7, 12, 1 + squash * .12, 1 - squash * .09, 8, 17);
    bend(knot, 3, Math.max(0, Math.round(lag)), j => lag * (4 - j) * .29);
    return canvas;
  };
})();
return sack_8bit;
},
function(){
const bandageroll_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef8", C: "#e5e5f2", A: "#c5bfd3", D: "#35314b",
    S: "#9e91a6"
  };
  const roll = [
    "......WWWW...",
    "....WWCAWWCC.",
    "..WWWWWWAACCC",
    ".WWAAAWWWAACC",
    ".WACCCAAWWACC",
    "WACAAAACAWWAC",
    "WAACDDACAWWAA",
    "WACDDDSCAWAAA",
    "WACASSACAACAA",
    ".WACCCCAAACS.",
    ".AWWAWWWCAS..",
    "..AWWWWACS...",
    "....AAASS...."
  ];
  const tail = [
    ".......WC",
    ".....WWWC",
    "...WWWWCC",
    ".WWWWWCCA",
    "WWWWCCAA.",
    "CACAAA...",
    ".AA......"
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
    const wind = pulse(t, 3, 21, 27, 48);
    const dx = Math.round(.87 * wind);
    paint(roll, 1 - dx, 1);
    const angle = 2.1 - 2.5 * wind;
    line(5 - dx + Math.round(2 * Math.cos(angle)), 8 + Math.round(3 * Math.sin(angle)),
      5 - dx + Math.round(3 * Math.cos(angle)), 8 + Math.round(4 * Math.sin(angle)), "A");
    tail.forEach((row, j) => {
      const width = row.length + 2 * dx;
      for (let i = 0; i < width; i++) {
        const u = i / (width - 1);
        const lift = Math.round(u * (1 + Math.sin(t * Math.PI / 14 - u * 4)) * .68);
        dot(7 + i - dx, 9 + j - lift, row[Math.round(u * (row.length - 1))]);
      }
    });
    return canvas;
  };
})();
return bandageroll_8bit;
},
function(){
const glassbottle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#65c3ab", Z: "#29817b", z: "#afffe0", x: "#b8ffe36e",
    W: "#fffef9"
  };
  const bottle = [
    "...XXXXX...",
    "..XZZZZZX..",
    "..XzzzzXX..",
    "...XzxxX...",
    "...XzxxX...",
    "...XzxxX...",
    "..ZXzxxXX..",
    ".XzzxxxzzX.",
    "XzzxxxxxzzX",
    "XzxxxxxxxzX",
    "XzxxxxxxxzX",
    "XzxxxxxxxzX",
    "XzxxxxxxxzX",
    "XzxxxxxxxzX",
    "XzxxxxxxxzX",
    ".XXZZZZZXX.",
    "..XXXXXXX.."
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
    const t = frame % 64;
    paint(bottle, 3, 0);
    const y = t - 4;
    if (y >= 0 && y <= 48) {
      const row = Math.round(y * .31);
      const x = row < 3 ? 6 : row < 6 ? 7 : row < 9 ? 13 - row : row < 13 ? 4 : 4 + row - 13;
      dot(x, row, "W", 2);
      if (y > 25 && y < 42) dot(11, row - 1, "z");
    }
    const flare = pulse(t, 47, 52, 53, 58);
    if (flare > .52) spark(7, 14);
    else if (flare) dot(7, 14, "W");
    return canvas;
  };
})();
return glassbottle_8bit;
},
function(){
const coal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#3f3b54", S: "#585678", D: "#292337", K: "#191425",
    A: "#7c8eac", C: "#b4cbe2"
  };
  const stone = [
    ".......BBBB......",
    "......SSSBBB.....",
    "....SSSSBBBBB....",
    "..BBBBBSBBDBBS...",
    ".SSSSSSDDDDBBBS..",
    ".SSSSBDDDDDKKKBB.",
    "SSBBBBDDDKKBBBDB.",
    "BBBBBDBDDKBBBBDKK",
    "BBBDDDDKKBBBBBDDK",
    ".BBBDDKKKDDDKKKDK",
    ".BBBDKKDDDKKKKKK.",
    "..DDKKKKKKKKKKK..",
    "...DDDDDKKKKKK...",
    "......KKKKKK....."
  ];
  const left = [
    "..AA",
    "ACC.",
    ".AA."
  ];
  const top = [
    ".AAAS.",
    "A...SS"
  ];
  const right = [
    ".SAA",
    "AAS."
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
    paint(stone, 0, 1);
    const light = (part, x, y, lag) => {
      const strength = pulse(t - lag, 2, 8, 10, 19);
      if (strength <= .28) return;
      part.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          if (c === ".") continue;
          const ink = c === "A" ? "S" : c === "C" ? "A" : "B";
          dot(x + i, y + j, strength < .8 ? ink : c);
        }
      });
    };
    light(left, 1, 4, 0);
    light(top, 6, 2, 11);
    light(right, 11, 7, 26);
    return canvas;
  };
})();
return coal_8bit;
}
]);
