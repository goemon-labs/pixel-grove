window.pixelBatch("1551-8bit",[
function(){
const banjo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfdf", O: "#cd702f", H: "#7e3823", C: "#deeeff",
    W: "#fffefa", B: "#575677", y: "#a07253", I: "#ffd588"
  };
  const body = [
    "............AAO..",
    ".............OOO.",
    "............HOOOA",
    "...........HOHO..",
    "........AAHOH.A..",
    "........AHOH.....",
    "...AAAA.HOH......",
    "..ACWWWHOHA......",
    ".AWWWWWOHA.......",
    "ACWWWWWHWWA......",
    "AWWWWWWWWWA......",
    "AWWWWWWWWWA......",
    "AWWWWWWWWWA......",
    "ACWWWWWWWWA......",
    ".ACWWWWWWA.......",
    "..AACWWCAA.......",
    "....AAAA........."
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
    paint(body, 0, 0);
    for (let i = 0; i < 3; i++) {
      const slide = t - 4 * i - 2;
      const strum = slide >= 0 && slide < 15 ? Math.round((1 - slide / 15) * Math.sin(slide * 2)) : 0;
      const u = 5 + i + strum, v = 10 + strum;
      line(3 + i, 13, u, v, i === 1 ? "B" : "y");
      line(u, v, 13 + i, 2, i === 1 ? "I" : "H");
    }
    const bounce = t >= 4 && t < 25 && t % 4 < 2 ? 1 : 0;
    line(3, 11 + bounce, 6, 14 + bounce, "H");
    return canvas;
  };
})();
return banjo_8bit;
},
function(){
const frenchhorn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe469", G: "#ffb51d", H: "#883b20", J: "#b45214",
    O: "#e27b14", W: "#fffefb", F: "#fffdd2"
  };
  const horn = [
    "..........YYY....",
    ".........GYHGG...",
    ".........GGHHJG..",
    ".........GGGHHJG.",
    "G.......GGGYGHHG.",
    "YGGGGGGGGGOYYGGGY",
    "G..GGGGGGGYOGOOO.",
    "..GGOOOOOOGGOY...",
    ".GG.GGGGGGO.OG...",
    ".G.OO....OG..G...",
    ".G.O.GGGG.O..G...",
    ".G.G.O..G.G.OG...",
    ".GG.GGGGGOO.GG...",
    "..GG.OOOO..GG....",
    "...YGGGGGGGY.....",
    ".....OOOOO......."
  ];
  const key = [
    "W",
    "G",
    "O"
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
    const t = frame % 54;
    paint(horn, 0, 0);
    for (let i = 0; i < 3; i++) {
      const push = pulse(t, i * 7 + 3, i * 7 + 8, i * 7 + 13, i * 7 + 18);
      paint(key, 4 + 2 * i, 6 + Math.round(push));
    }
    if (t >= 23 && t < 47) {
      const a = (t - 23) * Math.PI / 24;
      const x = 7 + Math.round(6 * Math.cos(a));
      const y = 9 + Math.round(5 * Math.sin(a));
      dot(x, y, "F", t % 4 === 0 ? 2 : 1);
    }
    return canvas;
  };
})();
return frenchhorn_8bit;
},
function(){
const castanets_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#1b2b61", D: "#502743", d: "#55cdff", b: "#1a54b2",
    c: "#198be8", W: "#fffefa", H: "#773520", P: "#ff827e",
    M: "#781935", E: "#bb1531", R: "#fa3a48"
  };
  const lower = [
    ".aaa.............",
    "aaDDaaaaaaaaaa...",
    "aDDDDDDDDDDDDDDa.",
    "aDDDDDDDDDDDDDDDd",
    "bccddddddddddcccb",
    ".bcccccccccccccb.",
    "...bbbbbbbbbbb..."
  ];
  const ring = [
    "..WWW.",
    ".W...W",
    ".W...W",
    "HW..W.",
    "HWWW..",
    "HH...."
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
    const t = frame % 40;
    const snap = pulse(t, 5, 9, 11, 15) + pulse(t, 18, 21, 23, 29);
    paint(lower, 0, 9);
    paint(ring, 0, 2);
    const rise = (1 - snap) * .32;
    for (let x = -8; x <= 8; x++) {
      const z = 8 - (x + 7) * rise;
      const h = Math.sqrt(1 - (x / 8.3) ** 2);
      const top = Math.round(z - h * 3.35), bottom = Math.round(z + h * 4);
      for (let y = top; y <= bottom; y++) {
        const ink = y === top && x < 4 ? (x < -3 ? "W" : "P") : y === bottom ? "M" : y === bottom - 1 ? "E" : "R";
        dot(x + 8, y, ink);
      }
    }
    dot(2, 8, "M", 2, 2);
    line(1, 6, 2, 8, "W");
    return canvas;
  };
})();
return castanets_8bit;
},
function(){
const maraca_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", P: "#ff7f7d", W: "#fffefa", G: "#ffbf55",
    U: "#43b746", E: "#bd1734", T: "#ec9345", I: "#ffd588",
    O: "#cd702f"
  };
  const head = [
    "....RRRR..",
    "..RRPPRRR.",
    ".RPWPRRRRR",
    ".GRRRRRRRR",
    "GGGRRRRRRR",
    "UUGGGRRRRE",
    "GUUUGGGGRE",
    ".GGUUUUGG.",
    "..RGGUUU..",
    "...RRR...."
  ];
  const grip = [
    ".TT",
    "ITO",
    ".OO"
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
    const swing = pulse(t, 1, 8, 17, 28);
    const angle = .164 * swing * Math.sin((t - 8) * Math.PI / 4.5);
    const x = 5 + Math.round(9 * angle), y = 2 + Math.round(8 * angle);
    line(1, 13, x + 2, y + 6, "O", 3);
    line(1, 13, x + 2, y + 6, "T");
    paint(grip, 0, 13);
    paint(head, x, y);
    return canvas;
  };
})();
return maraca_8bit;
},
function(){
const ocarina_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#039fd9", z: "#53e4ff", W: "#ffffff", Z: "#065ab0",
    Q: "#143769"
  };
  const flute = [
    "....XXXXXX.......",
    "..XXXzzzXXXX.....",
    ".XXzzXXXXXXXXX...",
    ".XWXXXXXXXXXXXX..",
    "XXXXXXXXXXXXXXXX.",
    "XXXXXXXXXXXXXXXXX",
    "ZXXXXXXXXXXXXXXZZ",
    ".ZZZZXXXXZZZZZZ..",
    "..ZZXXXXZZZZ.....",
    "...ZXXXZZZ.......",
    "...XXXZ..........",
    "..XXXZ...........",
    "...ZZ............"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = Math.sin(t * Math.PI / 28) * .079;
    const holes = [[2,4],[4,2],[7,1],[10,2],[12,4],[9,5],[6,5],[4,6]];
    flute.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, 2 + j + Math.round((i - 8) * a), row[i]);
    });
    holes.forEach(([x, y], i) => {
      const v = 2 + y + Math.round((x - 8) * a);
      dot(x, v, "Q");
      if (i === Math.floor(t / 5)) dot(x, v + 1, t % 5 < 3 ? "W" : "z");
    });
    return canvas;
  };
})();
return ocarina_8bit;
},
function(){
const trombone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffc523", Y: "#ffed76", H: "#883b20", O: "#d97a12",
    W: "#fffefb", A: "#abc4e5", C: "#daeefe"
  };
  const bell = [
    "............GG.",
    "...........GYHG",
    ".........GGYHHG",
    "...YYYYYYYYGHHG",
    ".GGGGGGGGGGGHHG",
    ".G...O....OGHHG",
    "G..GWAAYY..OGG.",
    "G....O.........",
    ".GGGGGG........",
    ".....G.........",
    ".....G.........",
    ".....O........."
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
    const extension = pulse(t, 3, 14, 17, 28) + .52 * pulse(t, 26, 33, 35, 44);
    const shift = Math.round(2 * extension);
    const left = 1 - Math.round(.4 * shift);
    paint(bell, left, 2);
    const end = 14 + shift;
    for (const y of [10, 13]) {
      dot(left + 5, y, "G", end - left - 5);
      dot(6, y, "Y", 3);
      dot(9 + shift, y, "C", 3);
    }
    dot(10 + shift, 10, "G", 1, 4);
    dot(end, 11, "G", 1, 2);
    return canvas;
  };
})();
return trombone_8bit;
},
function(){
const koto_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", T: "#ec9345", O: "#cd702f", G: "#ffbf55",
    W: "#fffefa", I: "#ffd588"
  };
  const board = [
    ".............HH..",
    "...........TTOHH.",
    ".........TTOOOGH.",
    ".......TTOOOOOGGH",
    ".....TTOOOOOOOOHH",
    "...TTOOOOOOOOOOOH",
    ".TTOOOOOOOOOOOOHH",
    "HOOOOOOOOOOOOHHH.",
    "HTOOOOOOOOOHHH...",
    "HHTOOOOOOHHH.....",
    ".HHTOOOHHH.......",
    "..HHHHHH.........",
    "...HHH..........."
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
    const t = frame % 56;
    paint(board, 0, 2);
    for (let i = 0; i < 5; i++) {
      const step = t - 5 * i;
      const bend = step > 0 && step < 11 ? Math.round(Math.sin(step * 2) * (1 - step / 12)) : 0;
      const x = 1 + Math.floor(i / 2), y = 9 + i;
      const ink = i % 2 ? "O" : "W";
      for (let k = 0; k < 12; k++) {
        const v = y - Math.floor(k / 2) + (k > 3 && k < 8 ? bend : 0);
        dot(x + k, v, k === step && step > 0 ? "I" : ink);
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 10 - i, y = 4 + i * 3;
      dot(x, y, "W", 1, 2);
      dot(x, y + 2, "H");
    }
    return canvas;
  };
})();
return koto_8bit;
},
function(){
const shamisen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#4c2935", O: "#cd702f", G: "#ffbf55", I: "#ffd588",
    W: "#fffefa", H: "#7e3823", T: "#ec9345", J: "#ab4e27"
  };
  const instrument = [
    ".........DD..O...",
    ".........DDDGGD..",
    ".........D.DDDD..",
    ".........DGGDDDDD",
    "..........DDD..DD",
    ".........DDDD....",
    "........DDDD.....",
    "....IIIDDDD......",
    "...IWWWDD........",
    "..IWWWWWIO.......",
    ".IWWWWWWWIO......",
    "IWWWWWWWWOH......",
    "IWWWWWWWOH.......",
    "HTWWWWWOH........",
    ".DTWWWOH.........",
    "..HTOOH..........",
    "...HHH..........."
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
    paint(instrument, 0, 0);
    for (let i = 0; i < 3; i++) {
      const age = t - 3 - i * 8;
      const sway = age > 0 && age <= 15 ? Math.round((1 - age / 16) * Math.sin(age * 1.85)) : 0;
      const x = 2 + i;
      line(x, 13, 6 + i, 9 + sway, i === 1 ? "T" : "J");
      if (i === 1) line(7, 9 + sway, 12, 4, "I");
      dot(x, 13, "G");
      if (age >= 1 && age <= 8) {
        const u = Math.round(age * .6);
        dot(6 + i + u, 9 - u, "W");
      }
    }
    line(2, 11, 5, 14, "H");
    return canvas;
  };
})();
return shamisen_8bit;
},
function(){
const cymbal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe672", G: "#ffbe20", H: "#883b20", O: "#dc7c15",
    F: "#fffbd0"
  };
  const brass = [
    "......YYYYY......",
    "...YYYGGGGGGGG...",
    "..YGGOYYYGGOOGG..",
    ".YGOOYGGHGGGOOGG.",
    "YGGOOYGGGGGGOOGGG",
    "GGGGOOOOOOOOGGGGO",
    "GGOGYYGGGGGGGGOGO",
    ".GGOYYGGGGGGOGGO.",
    "..OGGOOOOOOGGGO..",
    "....OOOOOOOOO...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const ring = pulse(t, 1, 5, 8, 37);
    const a = ring * Math.sin(t * Math.PI / 4 + 1.5);
    brass.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const shift = Math.round(a * ((i - 8) / 8) ** 3);
        dot(i, 3 + j + shift, row[i]);
      }
    });
    if (ring > 0) {
      const x = Math.round(Math.cos(t * .31) * 6);
      const y = Math.round(Math.sin(t * .31) * 3 + a * (x / 8) ** 3);
      dot(8 + x, 7 + y, "F", 1 + Math.round(ring));
    }
    return canvas;
  };
})();
return cymbal_8bit;
},
function(){
const trebleclef_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };
  const clef = [
    ".....GG..",
    "....GYG..",
    "...GG.G..",
    "...G..G..",
    "...GGG...",
    "..GGG....",
    ".GG.GGG..",
    "GG.GGGGG.",
    "G.GG.G.GG",
    "G.G..G..G",
    "GG.G.G.GG",
    ".GGGGGGG.",
    ".....G...",
    ".GG..G...",
    ".GG..G...",
    "..GGG...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const swing = pulse(t, 3, 11, 13, 20) - .42 * pulse(t, 20, 25, 27, 33);
    const height = 1 + swing * .065;
    const top = 1 - Math.round(swing);
    stretch(clef, 0, 0, 1 - .055 * swing, height, 4, top);
    const path = [[1,14],[3,15],[5,14],[5,12],[5,10],[5,8],[4,6],[3,4],[4,1],[5,0],[6,2],[5,4],[3,5],[1,6],[0,9],[1,11],[4,11],[7,11],[8,9],[7,7],[5,6],[3,8],[2,9]];
    if (t >= 9 && t < 9 + path.length) {
      const [x, y] = path[t - 9];
      dot(4 + x, top + Math.round(y * height), "F");
    }
    return canvas;
  };
})();
return trebleclef_8bit;
}
]);
