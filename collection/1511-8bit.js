window.pixelBatch("1511-8bit",[
function(){
const babyrattle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf24", Y: "#fff18b", W: "#fffefa", K: "#2a1429",
    I: "#ffe1a0", R: "#fa3a48", E: "#bb1531", X: "#17c7cc",
    z: "#89ffec"
  };
  const head = [
    "...GGGG...",
    ".GGYYYGGG.",
    ".GWWGGKGG.",
    "GYWGGGGGKG",
    "IIGGGGGGGG",
    "RRIIIIGGGG",
    "RRKRRRIIII",
    ".RRRKRREE.",
    ".RRRRREEE.",
    "...EEE...."
  ];
  const loop = [
    "..XXX.",
    ".XXzzX",
    "XX..XX",
    "X....X",
    "XX..XX",
    ".XXXX."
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
    const shake = pulse(t, 3, 9, 17, 24);
    const angle = .18 * shake * Math.sin((t - 7) * Math.PI / 4);
    const x = 5 + Math.round(6 * angle), y = 2 + Math.round(7 * angle);
    paint(loop, 0, 11);
    line(4, 10, x + 2, y + 6, "X", 4);
    line(5, 9, x + 2, y + 6, "z", 2);
    paint(head, x, y);
    return canvas;
  };
})();
return babyrattle_8bit;
},
function(){
const pacifier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffe1a0", F: "#fff4d0", W: "#fffefa", z: "#b5f6ff",
    X: "#53cbfe", Q: "#13518c", Z: "#198bd9", G: "#ffbf24",
    Y: "#fff18b", O: "#e67926"
  };
  const shield = [
    ".............III.",
    "............IFWII",
    "...........IIFFII",
    "...zzXXXXXzXIII..",
    ".zzWXXXXXXzzzX...",
    "zXX..QQQQQXXXXZ..",
    "XX..QQQQQQQ..XX..",
    ".XXXQQQQQQQ..XZ..",
    "..ZXXQQQQQXXXZ...",
    "....ZXXXXXXZ....."
  ];
  const handle = [
    "..GGG..",
    ".GG.GG.",
    "GG...GG",
    "G.....G",
    "G.....G",
    "GG...GG",
    ".GGYGG.",
    "..GGG.."
  ];
  const fastener = [
    ".YYG.",
    "GWYGG",
    "GGGGO",
    ".OOO."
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
    paint(shield, 0, 0);
    const a = .26 * Math.sin(t * Math.PI / 27) + .045 * Math.sin(t * Math.PI / 9);
    bend(handle, 3, 9, j => -j * a);
    paint(fastener, 4, 6);
    return canvas;
  };
})();
return pacifier_8bit;
},
function(){
const feedingbottle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffbe7e", F: "#fff1ce", c: "#148cef", W: "#ffffff",
    d: "#4dcfff", b: "#1552af", A: "#abc7ea", n: "#a6f2ff",
    C: "#daefff"
  };
  const bottle = [
    "...II...",
    "...FI...",
    "..IFII..",
    ".IFIIII.",
    ".cWdddc.",
    "cddcdddc",
    ".bbbbbb.",
    ".AnnnnA.",
    "AWnnnnnA",
    "AWnnnbbA",
    "AWnnnnnA",
    "AWnnnnbA",
    "AWnnnnnA",
    "AWnnnbbA",
    "AWnnnnnA",
    ".ACCCCA.",
    "..AAAA.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 56;
    const pour = pulse(t, 2, 16, 21, 38);
    const angle = .14 * pour;
    const wave = Math.sin((t - 8) * Math.PI / 12) * pulse(t, 3, 12, 35, 48);
    const filled = bottle.map((row, j) => Array.from(row, (ink, i) => {
      const surface = 9 + Math.round((wave * .39 - angle) * (i - 3.5));
      if (ink !== "n" || j < surface) return ink;
      return j === surface || i === 6 ? "F" : "W";
    }).join(""));
    turn(filled, 4, 8, angle, 8, 8);
    return canvas;
  };
})();
return feedingbottle_8bit;
},
function(){
const babybib_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffde60", F: "#fffdd3", O: "#e87518", G: "#ffb42b",
    I: "#fff19c"
  };
  const bib = [
    "......YF.......",
    "....OGYYYGO....",
    "...OYYOOOYYO...",
    "..OYY.....YYO..",
    "..OYG.....GYO..",
    ".OYYO.....OYYO.",
    ".OYYYO...OYYYO.",
    ".OYFIYOOOYYYYO.",
    "OYYFIYYYYYYYYYO",
    "OYYIYYYYYYYYYYO",
    "OYYYYYYYYYYYYYO",
    "OYYYYYYYYYYYYYO",
    ".OYYYYYYYYYYYO.",
    "..OYYYYYYYYYO..",
    "...OOYYYYYOO...",
    ".....OOOOO....."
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
    const t = frame % 48;
    const a = Math.sin(t * Math.PI / 24);
    bend(bib, 1, 0, j => (j - 1) * (.056 * a + .014 * Math.sin(t * Math.PI / 12 - (3 * j - 27) / 7)));
    return canvas;
  };
})();
return babybib_8bit;
},
function(){
const diaper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acc9eb", W: "#ffffff", B: "#485184", S: "#7b8fb4",
    C: "#dbf3ff", X: "#46d9cd", z: "#9cfcef", Z: "#1398b5"
  };
  const pad = [
    "..AAAAAAAAAAA..",
    ".AWWBBBBBBBWWA.",
    "AWWSCCCCCCCSWWA",
    "WWWCCCCCCCCCWWW",
    "XXXXWWWWWWWXXXX",
    "XzzXZWWWWWZXzzX",
    "ACWWWWWWWWWWWCA",
    ".WCWWWWWWWWWCW.",
    "..AWCWWWWWCWA..",
    "..CWAAWWWAAWC..",
    "...ACAWWWACA...",
    ".....ACCCA.....",
    "......AAA......"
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
    const spread = pulse(t, 2, 16, 22, 38);
    const w = Math.round(spread);
    stretch(pad, 0, 12, 1 + w * 2 / 15, 1 - .056 * spread, 1 - w, 14);
    return canvas;
  };
})();
return diaper_8bit;
},
function(){
const cradle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#cd702f", T: "#ec9345", H: "#7e3823", W: "#fffefa",
    F: "#fff1c0", J: "#ab4e27", A: "#acbfdf", I: "#ffd588"
  };
  const basket = [
    "..OO............",
    ".OTTO...........",
    "OTTOO...........",
    "OTOOOHTTTTTTTTO.",
    "OTOOOWWWFFFFFOOO",
    "OTOOOTTTTTTTTOOO",
    "OTOOOHHHHHHHHOJO",
    "OTOOOAOAOAOAOOJO",
    "OJOOOAOAOAOAOOJO",
    "OJJOOOOOOOOOOOJO",
    "HHHHHHHHHHHHHHHH",
    "TT.OO......OO.TT",
    ".HTTII....IITTH.",
    "...HHHTTTTHHH..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rocking = Math.sin(t * Math.PI / 30);
    const dx = -Math.round(.62 * rocking);
    const lift = Math.round(.7 * rocking);
    for (let j = 0; j < basket.length; j++) {
      for (let i = 0; i < basket[j].length; i++) {
        const x = i + (dx > 0 ? 1 : 0);
        const y = j + 2 + (i < 5 ? -lift : i > 10 ? lift : 0);
        dot(x, y, basket[j][i]);
      }
    }
    return canvas;
  };
})();
return cradle_8bit;
},
function(){
const toybrick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#781935",
    P: "#ff827e", R: "#fa3a48", E: "#bb1531", M: "#781935",
    W: "#fffefa"
  };
  const brick = [
    ".....PPPPPRRR....",
    "...PPPRRRRRRRRRR.",
    ".PPRRRRRRRRRRRRRE",
    "PRRRRRRRRRRRRREEE",
    "RPPPRRRRRRRREEEEE",
    "RRRRPPPRRREEEEEEE",
    "RRRRRRRPPREEEEEEE",
    "RRRRRRRRRREEEEEM.",
    "RRRRRRRRRREEEM...",
    "..EERRRRRREM.....",
    ".....EERRR.......",
    "........EE......."
  ];
  const stud = [
    "PPP",
    "RRE",
    "MME"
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
    const t = frame % 42;
    const y = 2 - Math.round(1.5 * pulse(t, 3, 8, 10, 15));
    paint(brick, 0, y + 2);
    for (const [start, x, j] of [[16,5,0],[20,9,1],[24,13,2],[14,1,2],[18,5,3],[22,9,4]]) {
      paint(stud, x, y + j);
      if (t >= start && t < start + 6) dot(x + Math.floor((t - start) / 2), y + j, "W");
    }
    return canvas;
  };
})();
return toybrick_8bit;
},
function(){
const pinwheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff18b", G: "#ffbf24", J: "#af5126", P: "#ff7f7d",
    R: "#f33743", E: "#bd1734", T: "#f6a454", c: "#198be8",
    d: "#55cdff", b: "#1a54b2", U: "#43b746", L: "#b1ed58",
    N: "#167341", O: "#e67926"
  };
  const cap = [
    ".Y.",
    "YGJ",
    ".J."
  ];
  const straight = [
    "...PRRRR",
    "..PRRRR.",
    ".RRRRR..",
    ".ERRRR..",
    "..EER...",
    "...ER..."
  ];
  const slant = [
    "....PPR",
    "..PPRRR",
    ".PRRRRR",
    ".ERRRR.",
    "..EER..",
    "...ER.."
  ];
  const diagonal = [
    "....PP",
    "..PPRR",
    ".RRRRR",
    "ERRRRR",
    "EERRR.",
    ".ER..."
  ];
  const side = [
    "...PP.",
    ".PPRRR",
    ".RRRRR",
    "ERRRR.",
    "ERRR..",
    "..R..."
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
    dot(8, 7, "T", 1, 10);
    const w = t * Math.PI / 32;
    const step = Math.round((w + .52 * Math.sin(w)) * 8 / Math.PI);
    const [blade, dx, dy] = [[straight,-4,-6],[slant,-2,-6],[diagonal,-1,-6],[side,0,-4]][step % 4];
    const inks = ["RPE", "cdb", "ULN", "GYO"];
    for (let k = 0; k < 4; k++) {
      const colors = inks[(k + 4 - (step >> 2)) & 3];
      blade.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const u = dx + i, v = dy + j;
          const x = [u, -v, -u, v][k], y = [v, u, -v, -u][k];
          dot(8 + x, 7 + y, colors["RPE".indexOf(row[i])]);
        }
      });
    }
    paint(cap, 7, 6);
    return canvas;
  };
})();
return pinwheel_8bit;
},
function(){
const rockinghorse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", T: "#ec9345", O: "#cd702f", K: "#281524",
    I: "#ffd588", j: "#541f25", R: "#f33743", G: "#ffbf55"
  };
  const horse = [
    ".........H...H..",
    "........HHTTTH..",
    ".......HHTTTTT..",
    ".......HOTTKTTO.",
    "......HHOOTTIIjI",
    "....RRRROOOOIIII",
    "..OORRRROOOO....",
    ".HOTTRGGOOOO....",
    ".HHOOOOOOOOO....",
    ".H.OO.....OO....",
    "T..OO.....OO...T",
    "OT.HH.....HH..TO",
    ".OTTTT....TTTTO.",
    "...OOOOOOOOOO..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rock = Math.sin(t * Math.PI / 30);
    const lift = Math.round(rock * rock * .65);
    const dx = Math.round(.62 * rock);
    for (let j = 0; j < horse.length; j++) {
      for (let i = 0; i < horse[j].length; i++) {
        const x = i + (dx === 1 ? 1 : 0);
        const y = j + 2 - lift + Math.round((i <= 3 ? -1 : i >= 9 ? 1 : 0) * .8 * rock);
        dot(x, y, horse[j][i]);
      }
    }
    return canvas;
  };
})();
return rockinghorse_8bit;
},
function(){
const trampoline_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4dcfff", c: "#148cef", C: "#daefff", b: "#1552af",
    B: "#424264", A: "#abc7ea", D: "#28233e", S: "#848ab3"
  };
  const rim = [
    ".....ddddddd.....",
    "..ddccccccccccc..",
    ".dccCbCCbCCbCccc.",
    "ccCbBBBBBBBBBbCcc",
    "ccCBBBBBBBBBBBCcc",
    "ccCbBBBBBBBBBbCcc",
    "bccdCbCCbCCbCdccb",
    ".bccdddddddddccb.",
    "..bbbcccccccbbb..",
    ".....bbbbbbb....."
  ];
  const leg = [
    "A",
    "A",
    "A",
    "B"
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
    for (const x of [2, 8, 14]) paint(leg, x, x === 8 ? 11 : 10);
    paint(rim, 0, 3);
    const spring = 6 * pulse(t, 4, 14, 16, 20) - 4 * pulse(t, 19, 23, 24, 29)
      + 2 * pulse(t, 28, 32, 33, 37) - pulse(t, 36, 38, 40, 43);
    const depth = Math.round(spring) * .24;
    for (let y = -1; y <= 1; y++) {
      for (let x = -4; x <= 4; x++) {
        const d = (x / 3.6) ** 2 + ((y - depth) / 1.4) ** 2;
        dot(8 + x, 7 + y, d < .72 ? "D" : d < 1.32 ? "S" : "B");
      }
    }
    return canvas;
  };
})();
return trampoline_8bit;
}
]);
