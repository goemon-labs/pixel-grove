window.pixelBatch("1821-8bit",[
function(){
const carnation_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#1a7c42", U: "#45b547", P: "#ff6c69", R: "#f72b42",
    E: "#c81130"
  };
  const stalk = [
    "....NUUUN.....",
    "....NUUUN.....",
    ".....NUN......",
    "......U....UUU",
    "UUU...U..UUU..",
    "..UUU.U.UU....",
    "....UUNN......",
    "......N.......",
    "......N.......",
    "......N......."
  ];
  const bloom = [
    "....P..PP....",
    "..PPPRPRRRP..",
    ".PRRRRPPERRP.",
    "RRPPEPRRPRRRP",
    "PERPRRRREPRRR",
    "RRRREEEEPRRPE",
    ".EEPRRRRREEE.",
    "...EERRREE...",
    ".....EEE....."
  ];
  const left = [
    "P.PP.",
    "RRRRP",
    ".EPRR",
    "..EEE"
  ];
  const right = [
    ".P.PP",
    "PRRRR",
    "RRRE.",
    "EEE.."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const s = Math.sin(t * Math.PI / 36);
    const wind = .14 * s;
    const x = Math.round(.76 * s);
    const spread = .16 * (1 + Math.sin((t - 5) * Math.PI / 36));
    bend(stalk, 2, 7, j => (8 - j) * s * .14);
    wave(bloom, 2 + x, 1, i => (i - 6) * wind * .86);
    wave(left, 1 + x, 5 - Math.round(.6 * s), i => (i - 4) * (wind - spread));
    wave(right, 11 + x, 5 + Math.round(.6 * s), i => i * (wind + spread));
    return canvas;
  };
})();
return carnation_8bit;
},
function(){
const rapeseed_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#1a7c42", U: "#45b547", L: "#aced55", v: "#8ace38",
    Y: "#fff532", G: "#ffb91f"
  };
  const stalk = [
    "...N..N...N..",
    "....UUNNUU...",
    "......UN.....",
    "......UN.....",
    "......UN.....",
    "UU....UN.....",
    "ULLU..UN.....",
    ".NULU.UN..UUU",
    ".NNUUUNNUULUU",
    "....NNUNUUNN.",
    "......UNNN...",
    "......NN....."
  ];
  const cluster = [
    "..L.L..",
    ".vULUvv",
    "vUUUULU",
    "UUUNUUU",
    "..UUU.."
  ];
  const flower = [
    ".Y.",
    "YGY",
    ".Y."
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
    const t = frame % 84;
    const a = t * Math.PI / 42;
    const drift = y => Math.sin(a + (y - 8) * .14) * (15 - y) * .1;
    bend(stalk, 2, 5, j => drift(5 + j));
    bend(cluster, 5, 0, drift);
    for (const [x, y, lag] of [[4, 6, -1], [12, 6, -1], [8, 8, -1], [6, 4, 3], [10, 4, 13], [8, 2, 24]]) {
      const open = lag < 0 ? 1 : pulse(t - lag, 0, 10, 40, 54);
      const dx = x + Math.round(drift(y));
      if (open < .4) paint([".L", "Lv", "U."], dx - 1, y - 1);
      if (open > .2 && open < .72) dot(dx, y, "Y", 2);
      if (open >= .72) paint(flower, dx - 1, y - 1);
    }
    return canvas;
  };
})();
return rapeseed_8bit;
},
function(){
const aloe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#42ae59", L: "#9dda57", N: "#157552", I: "#fff6b7"
  };
  const center = [
    "....U.",
    "...LU.",
    "N..UN.",
    "NU.UN.",
    "NUUUN.",
    ".NUULN",
    ".NUNUN",
    ".NNUIN",
    "..NNUN",
    "..NUN.",
    "..NUN.",
    "...N.."
  ];
  const left = [
    "L......",
    "ULI....",
    ".NUL...",
    ".NULU..",
    "..NUUL.",
    "..INUN.",
    "...NNUN",
    "....NUN",
    ".....NN"
  ];
  const right = [
    "......N",
    ".....LU",
    "....LU.",
    "...ILI.",
    "...LUN.",
    "..UULN.",
    "..UIN..",
    ".NUN...",
    ".NN....",
    "NN....."
  ];
  const front = [
    "........L......",
    ".......NU......",
    ".......UUN.....",
    ".LLU...LIN...UU",
    ".NULU..UUN.ULUN",
    "...NUUUNUNUUN..",
    "....INUNUNNI...",
    "......NNNN.....",
    ".......NN......"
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
    const t = frame % 80;
    const wind = t * Math.PI / 40;
    for (const [blade, x, y, lag] of [
      [center, 6, 0, 1.5], [left, 1, 4, 0], [right, 9, 3, .5], [front, 0, 8, 1.9]
    ]) {
      bend(blade, x, y, j => Math.max(0, 14 - y - j) * .075 * Math.sin(wind - lag + (y + j - 8) * .11));
    }
    return canvas;
  };
})();
return aloe_8bit;
},
function(){
const camellia_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#146348", U: "#219052", R: "#f33039", P: "#ff7170",
    E: "#c20c28", Y: "#fff38b", G: "#ffbd32", L: "#80da7f"
  };
  const leaves = [
    "......NNN........",
    "...UUUNNNNNN.....",
    "..UUUUUNNNNNUUU..",
    ".UUUUNNNNNUUUUUU.",
    ".UUUNN..NNNNNUUUU",
    "UNNN......NNNNNNN",
    "NN............NNN",
    "N................"
  ];
  const flower = [
    ".....RRRR.....",
    "..RPRRRRRRR...",
    ".PRREERRRERRR.",
    "RRREPPRRREEERR",
    "RREPRYRYRYEERR",
    "RRERYGYGYGRERR",
    "ERRRRGGGGREERE",
    "ERREPRRRRPRRRR",
    ".EERRRRRRRREE.",
    "..RRREEEERRR..",
    "....EERRRE...."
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
    const t = frame % 76;
    const nod = pulse(t, 6, 27, 35, 55);
    paint(leaves, 0, 9);
    const x = 12 + Math.round(2 * Math.sin(t * Math.PI / 38));
    dot(x, 12 + Math.round((x - 11) * .4), "L", 2);
    wave(flower, 1 + Math.round(.84 * nod), 1 + Math.round(nod), i => (i - 6) * .105 * nod);
    return canvas;
  };
})();
return camellia_8bit;
},
function(){
const branchcoral_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fe564c", M: "#8c2246", E: "#d02b49", P: "#ffae79",
    Y: "#fff38b", F: "#fff1ca"
  };
  const coral = [
    ".........R......",
    ".....R.R.RR..R..",
    "...R.RRRRRR..R.R",
    ".R.R..R.RM.RRR.R",
    ".R.RR.R.R..RR.RR",
    ".RRER.RRR.RR...R",
    "..RRR..RRRR...RR",
    "..R.RR.RMR...RR.",
    "RRR.RR.RRR..RR..",
    ".RRRRR.RRRRRR...",
    "..MER.RRMRRE....",
    "....RRRRRR......",
    ".....RERRRR.....",
    ".....RRRRR......",
    "....ERRRRRE....."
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
    const t = frame % 72;
    paint(coral, 0, 2);
    const tips = [[1,10], [1,5], [3,4], [5,3], [7,3], [9,2], [11,5], [13,3], [15,4], [15,7]];
    tips.forEach(([x, y], i) => {
      const bloom = pulse((t + 72 - i * 5) % 72, 0, 7, 13, 24);
      dot(x, y, "P");
      if (bloom > .1) dot(x, y - 1, "Y");
      if (bloom > .85) dot(x, y - 2, "P");
      if (bloom > .64) {
        dot(x - 1, y - 1, "F");
        dot(x + 1, y - 1, "F");
      }
    });
    return canvas;
  };
})();
return branchcoral_8bit;
},
function(){
const clay_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f59563", O: "#d97445", I: "#ffc693", H: "#91402d",
    J: "#b95332"
  };
  const lump = [
    "....TOOO.......",
    "...TITHHOOOTT..",
    "..TOHHHHHTTOO..",
    "..OTTOOJJJHOOJ.",
    ".OTITTTTTOOOJH.",
    ".OOOOOOJJHHHHO.",
    "JOTTTTJJJOOOOOJ",
    "JOOJJHOOOOOOOJJ",
    "JOJHOOOOOJOHJJH",
    "HJJJHJJJJJJHJJH",
    ".HHHJHHHHHHHHH.",
    "....HHHHHHH...."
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
    const t = frame % 60;
    const push = pulse(t, 4, 21, 28, 51);
    stretch(lump, 7, 12, 1 + push * .108, 1 - push * .18, 8, 14);
    return canvas;
  };
})();
return clay_8bit;
},
function(){
const amber_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ff9012", G: "#ffbe1c", Y: "#fff15b", F: "#fff3a6",
    W: "#fffcf5", O: "#eb6d08", J: "#cd4b0f", I: "#ffdb76"
  };
  const resin = [
    "........TTTT.....",
    ".....TGGGYYGT....",
    "...TGGYYYYYGGG...",
    "..TGFFFYGGGGGGT..",
    ".TGFWFGGGTTTTGTO.",
    ".TGFFGTOOOOOOGTO.",
    "TGGGGOOOJOOOYOTO.",
    "TGYGTOOOOJOOOOTTO",
    "TGGTTOJJOOOOOJOTO",
    "OTTTOOJOOOOJTTGTO",
    ".OOOJJJTTTTGGYGTO",
    ".OGTOOTGGYYYTGTO.",
    "..OTGGYYGGTTOTO..",
    "...OOOTTTTOOOO...",
    "....JOOOOOOJJ....",
    ".......JJJ......."
  ];
  const haze = [
    "...G",
    ".T..",
    "G..I"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const roll = Math.sin(a) * .09;
    wave(resin, 0, 1, i => (i - 8) * roll);
    paint(haze, 6 + Math.round(.71 * Math.cos(a)), 6 + Math.round(.64 * Math.sin(a)));
    const flash = pulse(t, 12, 18, 20, 25);
    if (flash > .16) spark(5, 5);
    if (flash > .78) {
      dot(3, 5, "W", 5);
      dot(5, 3, "W", 1, 5);
    }
    return canvas;
  };
})();
return amber_8bit;
},
function(){
const obsidian_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#30243f", A: "#c4baf9", S: "#8c7fca", q: "#342e53",
    K: "#160f22", B: "#53487c", W: "#fffcf5", C: "#e9dbff"
  };
  const glass = [
    "..........D.....",
    ".........ASq....",
    ".......ASqKK....",
    "......ASBqKKB...",
    "....AASBqqKKBq..",
    "...SSBBqqKKKqS..",
    "..SBBBqqBKKKqBq.",
    "..BBBqBSKKqKKBBq",
    ".BBBqBSKKDqKKKqB",
    ".BBqBSSKDqKqqBBK",
    ".BKqKKBDDKqBBKKK",
    "KKqBBKKDKqKKKKKD",
    "KKKqqBKDKKKKqqKD",
    "KKKKKqKKKKKKBKD.",
    "..DKKKKKKKDKDD..",
    "....DDKKKKKD....",
    ".......DD......."
  ];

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
    const t = frame % 64;
    const sweep = t * 2 - 34;
    glass.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const d = (i - 8) * 3 + Math.round((j - 8) * 1.5) - sweep;
        let ink = row[i];
        if (d >= 0 && d <= 5) {
          if (ink === "A" || ink === "S") ink = d < 3 ? "W" : "C";
          else if (ink === "B") ink = "S";
        }
        dot(i, j, ink);
      }
    });
    if (t > 34 && t < 46) {
      if (Math.sin((t - 34) * Math.PI / 12) > .55) spark(12, 10, "C");
      else dot(12, 10, "C");
    }
    return canvas;
  };
})();
return obsidian_8bit;
},
function(){
const fossil_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#d8a165", O: "#b58056", I: "#f4d590", H: "#805039",
    F: "#ffeeb8", W: "#fffcf5", Y: "#fff38b"
  };
  const slab = [
    ".......TTTTT.....",
    "...TTTTTTTOOOO...",
    "..TIITTTOOOOOOO..",
    ".TITTOOOOOOOOOOO.",
    ".TTOOOOOOOOOOOOO.",
    "TTOOOOOOOOOOOOOOO",
    "TTOOOOOOOOOOOOOO.",
    "TOOOOOOOOOOOOOOO.",
    "OTOOOOOOOOOOOOOOO",
    "OTTOOOOOOOOOOOOOO",
    ".OTOOOOOOOOOOOOH.",
    ".HOOOOOOOOOOOOHH.",
    "..HHOOOOOOOOOHH..",
    "....HHHHHHHHH....",
    ".......HHH......."
  ];
  const shell = [
    "....ITII...",
    "..TIIFFITI.",
    "..IHHHHHHII",
    ".IFHHIFHHFI",
    ".THHIFIFHHF",
    "IFHHTHIFHHI",
    "ITHHIFIHHHT",
    ".IHHHHHHHFI",
    ".IITHHHHTFI",
    "..IFIITIFI.",
    "....FITII..",
    ".......I..."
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
    paint(slab, 0, 1);
    paint(shell, 3, 3);
    const step = Math.floor((t - 4) * .6);
    const spiral = [[6,3],[6,3],[7,4],[7,4],[7,5],[6,5],[6,6],[5,6],[4,6],[3,5],[3,4],
      [3,3],[3,2],[4,1],[5,1],[6,1],[8,1],[9,2],[10,3],[10,5],[10,7],[9,8],[8,10]];
    for (let j = 0; j < 4; j++) {
      const point = spiral[step - j];
      if (point) dot(3 + point[0], 3 + point[1], j < 2 ? "W" : "Y");
    }
    return canvas;
  };
})();
return fossil_8bit;
},
function(){
const sandpile_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffe08a", G: "#ffc659", F: "#fff3be", T: "#f4ac42",
    O: "#db8834"
  };
  const sand = [
    "........IG.......",
    ".......FITG......",
    "......FFIGTO.....",
    ".....FFIIGGTO....",
    "....FFIIGGGTT....",
    "...FIIIGGGGTTO...",
    "..IIIGGGGGTTTTO..",
    ".IIGGGGGGTTTTTTO.",
    "TGGGTGGGTTTTOOOTT",
    "O..OTTTTTTOO...O.",
    "..O....OO....O..."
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
    paint(sand, 0, 3);
    for (let j = 0; j < 5; j++) {
      const u = (t + [0, 5, 13, 20, 26][j]) % 30 / 30;
      const bend = Math.sin(Math.PI * u);
      const x = 9 + Math.round(6 * u + bend * (j % 3 - 2) * .6);
      const y = 4 + Math.round(7 * u + bend * (j % 3) * .35);
      dot(x, y, j % 2 && u < .9 ? "O" : "I");
    }
    const settle = Math.round(1.55 * pulse(t, 4, 29, 34, 56));
    dot(14, 11, "T", 1 + settle);
    if (settle) dot(15, 12, "O", settle);
    return canvas;
  };
})();
return sandpile_8bit;
}
]);
