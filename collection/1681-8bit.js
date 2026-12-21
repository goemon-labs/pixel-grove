window.pixelBatch("1681-8bit",[
function(){
const orangejuice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeeff", W: "#fffefa", A: "#acbfdf", T: "#ff9511",
    G: "#ffbc29", O: "#f6750b", Y: "#ffe355", F: "#fff2c8"
  };
  const glass = [
    "..CCCCCCC..",
    "CWAAAAAAAWC",
    "ACCCCCCCCCA",
    "ACCCCCCCCCA",
    "ACCCCCCCCCA",
    "ACTGGGGGTCA",
    "ACTGGGGGTCA",
    "ACTGGGGGTCA",
    ".ATGGGGGTA.",
    ".AOGGGGGTA.",
    ".AOTGGGGTA.",
    ".AOTGGGTTA.",
    ".AOTGGGTOA.",
    ".AOTTGTTOA.",
    ".AOOOOOOOA.",
    ".ACCCCCCCA.",
    "..AAAAAAA.."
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
    const t = frame % 54;
    const phase = t * Math.PI / 27;
    paint(glass, 3, 0);
    for (let x = -4; x <= 4; x++) {
      const y = 4 + Math.round(.18 * x * Math.sin(phase));
      dot(8 + x, y, "G", 1, 6 - y);
      if (Math.abs(x) < 4) dot(8 + x, y, "Y");
    }
    for (const [x, y, k] of [[7, 10, 1], [8, 7, 2], [10, 12, 3], [8, 11, 4], [10, 8, 5], [7, 13, 6]]) {
      dot(x + Math.round(.55 * Math.sin(phase + k)), y + Math.round(.68 * Math.cos(phase + k)), "Y");
    }
    dot(4, 2, "W", 1, 5);
    dot(5, 8, "F", 1, 4);
    if (t > 6 && t < 28) spark(5, 8 + Math.round((t - 17) / 3));
    return canvas;
  };
})();
return orangejuice_8bit;
},
function(){
const beer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", G: "#ffbf1b", A: "#abc4e5", Y: "#ffed76",
    T: "#f2900d", O: "#db6b0b", W: "#fffefb", F: "#fffbd0"
  };
  const mug = [
    ".CCCCCCCCC.....",
    "CGGGGGGGGGA....",
    "CYTGGYGGTOACCCC",
    "CYTGGYGGTOAC.AC",
    "CYTGGYGGTOA..AC",
    "CYTGGYGGTOA..AC",
    "CYTGGYGGTOA..AC",
    "CYTGGYGGTOA..AC",
    "CYTGGYGGTOACCCC",
    "COOOOOOOOOA....",
    "CWWAAWWAAWC....",
    ".AAAAAAAAA....."
  ];
  const foam = [
    ".....WWW......",
    "..WWWWWWWWWW..",
    ".WWWWWWWWWWWW.",
    "WWWWWWWWFFWWWW",
    "WWWWFFFWWWWWCC",
    ".CWWWCC....CC.",
    ".WWW..........",
    ".WW..........."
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
    paint(mug, 1, 5);
    for (let i = 0; i < 7; i++) {
      const y = 12 - Math.floor((t + i * 11) % 20 / 3);
      const x = 3 + i + Math.round(.58 * Math.sin((t + i) * Math.PI / 10));
      dot(x, y, i % 2 ? "F" : "Y");
    }
    const foamUp = pulse(t, 1, 18, 24, 49);
    stretch(foam, 0, 6, 1, 1 + .15 * foamUp, 0, 7);
    return canvas;
  };
})();
return beer_8bit;
},
function(){
const redwine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", A: "#abc4e5", C: "#daeefe", M: "#720027",
    E: "#a30033", R: "#da1545", r: "#bd1540", P: "#ff7f7d"
  };
  const crystal = [
    "..WWWWWWWWW..",
    ".ACCCCCCCCCA.",
    ".ACCCCCCCCCA.",
    ".ACCCCCCCCCA.",
    "ACCCCCCCCCCCA",
    "AMEEEEEEEEEMA",
    "AMRRRRREEEEMA",
    ".AERRREEEEMA.",
    ".AMEEEEEEMMA.",
    "..AMMMMMMMA..",
    "....AAAAA....",
    "......C......",
    "......C......",
    "......C......",
    "......C......",
    "....ACCCA....",
    "..AAAAAAAAA.."
  ];
  const surface = [
    ".rrrrrrr.",
    "EEEEEEEEE",
    ".MMMMMMM."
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
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    paint(crystal, 2, 0);
    turn(surface, 4, 1, .135 * Math.sin(phase), 8, 5);
    dot(4, 2, "W", 1, 3);
    dot(4, 5, "P", 1, 2);
    const x = 8 + Math.round(3.5 * Math.sin(phase));
    const y = 5 + Math.round(.66 * Math.cos(phase));
    dot(x - 1, y, "P", 3);
    dot(x, y, "W");
    return canvas;
  };
})();
return redwine_8bit;
},
function(){
const blackcoffee_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", j: "#5e2223", H: "#8e3920", K: "#321528",
    C: "#deeeff", X: "#18bab6", Z: "#007889", z: "#8decd1",
    J: "#b2501e"
  };
  const cup = [
    "...WWWWWWWW......",
    ".WWjjjjjjjjWW....",
    "WjHKKKKKKKKKWCXX.",
    "XWjjKKKKKKjjCX.XX",
    "XXWWjjjjjjWWZ..XX",
    ".XzzXXXXXXXZ...XZ",
    ".XXzXXXXXXXZ..XX.",
    "..XXXXXXXXZZXXX..",
    "...ZXXXXXZZ......",
    "....ZZZZZZ......."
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
    const t = frame % 60;
    paint(cup, 0, 6);
    const phase = t * Math.PI / 30;
    const ripple = Math.round(1.45 * Math.sin(phase));
    dot(6 + ripple, 9, "H", 2);
    dot(5 + ripple, 8, "J", 2);
    for (let i = 0; i < 2; i++) {
      const f = (t + i * 13) % 30;
      const high = Math.min(13, f), low = Math.max(0, f - 14);
      for (let y = low; y <= high; y += 2) {
        const x = 4 + 4 * i + Math.round(.8 * Math.sin(phase * 2 - y * .53 + i));
        dot(x, 5 - Math.round(y / 3), y > 10 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return blackcoffee_8bit;
},
function(){
const miso_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", O: "#ce753b", T: "#e69c56", D: "#2d1f37",
    M: "#7a1536", F: "#fff2c8", W: "#fffefa", N: "#167341",
    V: "#124135"
  };
  const bowl = [
    ".....RRRRRRR.....",
    "..RRROOOOOOORRR..",
    ".ROTTTTTTTTTTTOR.",
    "ROTTTTTTTTTTTTTOR",
    "ROTTTTTTTTTTTTTOR",
    "DROOOTTTTTTTOOORD",
    ".DMRRRRRRRRRRRMD.",
    ".DDDMMMMMMMMMDDD.",
    "..DDDDDDDDDDDDD..",
    "...DDDDDDDDDDD...",
    ".....DDDDDDD.....",
    ".....MMMMMMM....."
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const motion = Math.round(.63 * Math.sin(phase));
    paint(bowl, 0, 5);
    dot(4 + motion, 7, "F", 3, 2);
    dot(10, 7 + Math.round(.6 * Math.cos(phase)), "W", 2, 2);
    dot(7 - motion, 9, "N", 2);
    dot(8 - motion, 8, "V", 2);
    dot(12 - motion, 9, "N", 2);
    dot(3 - motion, 9, "V");
    for (let i = 0; i < 2; i++) {
      const u = (Math.floor(t * 28 / 32) + i * 12) % 28;
      for (let j = 0; j < 14; j++) {
        const rise = u - j;
        if (rise < 0 || rise > 13) continue;
        const x = 5 + 5 * i + Math.round(.72 * Math.sin(.44 * rise - phase * 2));
        dot(x, 5 - Math.round(rise / 3), j > 6 ? "W" : "F");
      }
    }
    return canvas;
  };
})();
return miso_8bit;
},
function(){
const udon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", b: "#1347b2", O: "#d9711a", C: "#daeafa",
    A: "#acc2e4", F: "#fff2c8"
  };
  const bowl = [
    ".....WWbbbWW.....",
    "..WWbOOOOOOObWW..",
    ".WbOOOOOOOOOOObW.",
    "WbOOOOOOOOOOOOObW",
    "WbOOOOOOOOOOOOObW",
    "WWbOOOOOOOOOOObWW",
    ".bWWbbOOOOObbWWb.",
    ".bbbbWWbbbWWbbbb.",
    "..WWbbbbbbbbbWW..",
    "...WWWWWWWWWCC...",
    "....WWCCCCCCC....",
    ".....bbbbbbb.....",
    "......AAAAA......"
  ];
  const noodles = [
    ".FFF..FFF..",
    "F...FF...FF",
    ".FF..FF.F.F",
    "...FF..F..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const phase = t * Math.PI / 27;
    paint(bowl, 0, 4);
    bend(noodles, 3, 6 + Math.round(.6 * Math.cos(phase)), y => .65 * Math.sin(phase + 1.1 * y));
    for (let k = 0; k < 3; k++) {
      const beat = (t + k * 8) % 27;
      for (let j = 0; j <= 8; j++) {
        const v = beat - j;
        if (v > 12 || v < 0) continue;
        const x = 4 + k * 4 + Math.round(.72 * Math.cos(.54 * v - phase * 2 + k));
        dot(x, 4 - Math.round(v / 3), j > 2 ? "W" : "A");
      }
    }
    return canvas;
  };
})();
return udon_8bit;
},
function(){
const tonkatsu_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb838", J: "#b2501e", T: "#ef8f26", O: "#db6715",
    F: "#fff2c8", t: "#ffdab7"
  };
  const slices = [
    ".....GGJGG...",
    "...GTGJTTJGG.",
    "..GJTTJGTJTTG",
    ".TTJGTJTTJGTJ",
    "TGTJTJTTJTTTJ",
    "TTJGTJTTJTGJ.",
    "TGJTTJGTJTTJ.",
    "OTJTTJTTJTTJ.",
    ".OTTJTTJTOJ..",
    "..OJTOOJOOJ..",
    "....JJJJJJ..."
  ];
  const end = [
    ".GG.",
    ".TGT",
    ".TTT",
    "TTGO",
    "TTTO",
    "TTOJ",
    "OOJ.",
    "JJ.."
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
    const split = .36 + .64 * pulse(t, 5, 20, 26, 44);
    paint(slices, 0, 3);
    for (let j = -3; j <= 3; j++) {
      const edge = 12 - Math.round(j * .21);
      const w = Math.round((1.87 - Math.abs(j) * .17) * split);
      dot(edge, 8 + j, "J", w + 1);
      if (split > .43 && j > -3 && w > 0) dot(edge, 8 + j, j < 2 ? "F" : "t", w);
    }
    paint(end, 11 + Math.round(2 * split), 5 + Math.round(.62 * split));
    return canvas;
  };
})();
return tonkatsu_8bit;
},
function(){
const meatball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9d3f20", O: "#d26025", T: "#e58b3d", R: "#be351f",
    P: "#fa7541", F: "#fff2c8", E: "#972221", I: "#ffcf78",
    W: "#fffefa"
  };
  const meat = [
    ".....JJJJJ.....",
    "...OTTTTOOJ....",
    "..OTTTOOOOOJJ..",
    ".OTOOOOOOOOOOJ.",
    ".OOOOOOOOOOOOJ.",
    "OOOOOOOOOOOOOOJ",
    "OOOJJJJJJJJOOOJ",
    "OOJJJJJJJJJJOOJ",
    "JOOOOJOOJJJOOJJ",
    "JJOJJJJJOOJJJJO",
    ".JJJOOJJJJJOJJ.",
    ".JJJOJJJJJJJJJ.",
    "..JJJJJOJJJJJ..",
    "...JJJJJJJJ....",
    ".....JJJJJ....."
  ];
  const sauce = [
    "....RRRRR....",
    "..RRRRPPRRR..",
    ".RRFFRRRRRRR.",
    ".RRPRRRRRRRE.",
    "RRRRRREEEEERR",
    "EEERRRRREEEEE",
    ".EE..REE..EE.",
    "......EE....."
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
    const t = frame % 52;
    const hop = Math.round(1.6 * pulse(t, 6, 13, 14, 20));
    const squash = pulse(t, 15, 22, 23, 29);
    const run = pulse(t, 11, 24, 27, 40);
    stretch(meat, 7, 15, 1 + .06 * squash, 1 - .12 * squash, 8, 17 - hop);
    stretch(sauce, 6, 0, 1, 1 + .13 * run - .11 * squash, 8, 3 + Math.round(1.6 * squash) - hop);
    if (run > .22) spark(4 + Math.round(run * 2), 5 - hop + Math.round(2 * squash), "I");
    return canvas;
  };
})();
return meatball_8bit;
},
function(){
const rollcake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f19a41", G: "#ffb12c", I: "#ffdb84", F: "#fff2d2"
  };
  const cake = [
    "........TTTT.....",
    ".....TTGGGGGTT...",
    "...GGGGGGGGGGTT..",
    "..GIIIIIIIGGGGTT.",
    ".GIIFFFFFIIGGGTT.",
    ".GIFFGGGFFIIGGTTT",
    "GIIFFGGGGFFIGGTTT",
    "GIFGGGFFGGFIGGTTT",
    "GIFGGFFFGGFIGGTTT",
    "GIFGGGFFFFFIGGTT.",
    "GIFFGGGGGGIIGGTT.",
    ".GIFFGGGGFIIGTT..",
    ".GIIFFFFFFIGGT...",
    "..GGIIIIIIGG.....",
    "....GGGGGG......."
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
    const spring = pulse(t, 5, 16, 17, 27) - .27 * pulse(t, 25, 31, 33, 42);
    const press = Math.round(spring < 0 ? 3 * spring : 1.6 * spring);
    const rows = cake.slice();
    if (press > 0) rows.splice(5, 1);
    if (press > 1) rows.splice(9, 1);
    if (press < 0) rows.splice(7, 0, cake[7]);
    paint(rows, 0, 1 + press);
    return canvas;
  };
})();
return rollcake_8bit;
},
function(){
const daifuku_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffdf4", C: "#e5d3e3", A: "#c4abc9"
  };
  const mochi = [
    ".....WWWWW.....",
    "...WWWWWWWWC...",
    "..WWWWWWWWWWC..",
    ".WWWCWWWWWWWCC.",
    ".WWWWWWWWWWWCC.",
    "WWWWWWWWWWWWCCC",
    "CWWWWWWWWWWCCCA",
    "CCWWWWWWWWCCCCA",
    ".ACCCCCCCCCCAA.",
    "..AAAAAAAAAAA..",
    "....AAAAAAA...."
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
    const t = frame % 56;
    const press = pulse(t, 5, 18, 20, 33) - .28 * pulse(t, 32, 38, 41, 48);
    const w = 15 + 2 * Math.round(press * .72);
    const h = 11 - Math.round(press * (press < 0 ? 2.2 : 1.85));
    stretch(mochi, 0, 0, w / 15, h / 11, (17 - w) / 2, 14 - h);
    return canvas;
  };
})();
return daifuku_8bit;
}
]);
