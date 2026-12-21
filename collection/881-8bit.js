window.pixelBatch("881-8bit",[
function(){
const car_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#126be1", C: "#b5eaff", W: "#fffefd", A: "#82badf",
    R: "#f43c49", b: "#1243a0", a: "#182560", S: "#8893b6",
    K: "#251728", B: "#59587b"
  };
  const car = [
    ".....cccccc......",
    "...ccCCCcCCc.....",
    "..ccCWCCcCWCc....",
    ".ccCAAACcCAACc...",
    ".ccAAAAAcCAAAAcc.",
    "cccccccccccccccc.",
    "RRcccccccbcccccWW",
    "RccccccccbccccccW",
    "bbbaaaabbbbaaabbS",
    "SbaaaaabbbbaaaaSS"
  ];
  const wheel = [
    ".KKK.",
    "KAAAK",
    "KABAK",
    "KAAAK",
    ".KKK."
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
    const t = frame % 24;
    const y = Math.round(.78 * Math.sin(t * Math.PI / 3));
    paint(car, 0, 3 + y);
    for (const x of [4, 12]) {
      paint(wheel, x - 2, 10);
      const a = t * Math.PI / 6;
      const dx = Math.round(Math.cos(a));
      const dy = Math.round(Math.sin(a));
      dot(x + dx, 12 + dy, "W");
      dot(x - dx, 12 - dy, "B");
    }
    return canvas;
  };
})();
return car_8bit;
},
function(){
const truck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#586078", S: "#8795b1", D: "#453049", W: "#fffefd",
    C: "#dfebf5", R: "#fa3035", A: "#acc4dc", E: "#bf1c39",
    Y: "#fff28a", M: "#7e1933", K: "#251728"
  };
  const chassis = [
    "BSSSSSSSSSSSSSSSB",
    "BBBBBBBBBBBBBBBBB",
    ".DDDDDDDDDDDDDD.."
  ];
  const box = [
    "WWWWWWWWWW",
    "WWCWWCWWCW",
    "WWCWWCWWCW",
    "WWCWWCWWCW",
    "WWCWWCWWCW",
    "WWCWWCWWCW",
    "WWCWWCWWCW",
    "CCCCCCCCCC",
    "RSSSSSSSSS"
  ];
  const cab = [
    ".RRRR..",
    "RRRRRR.",
    "RCWWAR.",
    "RCAAAAR",
    "RAAAAAR",
    "RERRRRR",
    "RRRRRYW",
    "MEERRSS"
  ];
  const tire = [
    ".KKK.",
    "KSSSK",
    "KSBSK",
    "KSSSK",
    ".KKK."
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
    const t = frame % 30;
    paint(chassis, 0, 10);
    paint(box, 0, 2 + Math.round(Math.sin((t - 1) * Math.PI / 5)));
    paint(cab, 10, 4 + Math.round(Math.sin((t + 1) * Math.PI / 5)));
    for (const x of [3, 13]) {
      paint(tire, x - 2, 11);
      const a = t * Math.PI / 5;
      dot(x + Math.round(Math.cos(a)), 13 + Math.round(Math.sin(a)), "W");
      dot(x - Math.round(Math.cos(a)), 13 - Math.round(Math.sin(a)), "B");
    }
    return canvas;
  };
})();
return truck_8bit;
},
function(){
const train_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", A: "#acbfe0", C: "#daeaff", B: "#59587b",
    d: "#6eb6db", Q: "#0b5263", c: "#3776b4", U: "#1caf68",
    Y: "#fff28a", D: "#453049"
  };
  const coach = [
    ".SSSSSSSSSSSSSSS.",
    "ACCCCCCCCCCCCCCCB",
    "AddSAAdddASddBddQ",
    "AdcScAddcASdcBdcQ",
    "AccScAcccASccBccQ",
    "ACCSCCCCCCSCCBCCC",
    "UUUSUUUUUUSUUUUUY",
    "AAASAAAAAASAAAAAA",
    ".SSSSSSSSSSSSSSS."
  ];
  const wire = [
    "BBBBBB",
    ".B..B.",
    "..BB..",
    ".B..B."
  ];
  const wheel = [
    ".B.",
    "BDB",
    ".B."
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
    const dy = Math.round(.83 * Math.sin(t * Math.PI / 6));
    dot(1, 12, "B", 15, 2);
    for (const x of [2, 5, 11, 14]) {
      paint(wheel, x - 1, 13);
      const a = t * Math.PI / 6;
      dot(x + Math.round(.8 * Math.cos(a)), 14 + Math.round(.8 * Math.sin(a)), "C");
    }
    paint(coach, 0, 4 + dy);
    paint(wire, 4, 1 + dy);
    return canvas;
  };
})();
return train_8bit;
},
function(){
const smartphone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#282536", K: "#251728", n: "#89dcff", d: "#53baff",
    c: "#197fe9", b: "#1552bf", C: "#c5f2ff", a: "#113c85",
    W: "#fffefd", A: "#acbfe0"
  };
  const phone = [
    ".DDDDDDDDD.",
    "KDDDDDDDDDK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KK.......KK",
    "KDDDDDDDDDK",
    ".DDDDDDDDD."
  ];
  const screen = [
    "nnnnddd",
    "nnndddc",
    "nndddcc",
    "ndddccc",
    "dddcccc",
    "ddccccb",
    "dccccbb",
    "ccccbbb",
    "cccbbbb",
    "ccbbbbc",
    "cbbbbcc",
    "bbbbccc",
    "bbbcccc"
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
    paint(phone, 3, 0);
    const glow = pulse(t, 4, 12, 38, 49);
    const tones = glow > .72 ? { b: "c", c: "d", d: "n", n: "C" } :
      glow < .3 ? { b: "a", c: "b", d: "c", n: "d" } : {};
    screen.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const sweep = i + Math.round(j / 2) - Math.round((t - 12) * .62);
        const shine = t >= 12 && t < 39 && sweep === 0;
        dot(5 + i, 2 + j, shine ? "W" : tones[row[i]] || row[i]);
      }
    });
    dot(7, 1, "K", 3);
    dot(9, 1, "A");
    return canvas;
  };
})();
return smartphone_8bit;
},
function(){
const laptop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", n: "#87e0ff", d: "#53c6ff", W: "#fffefd",
    c: "#1a91e5", b: "#1c60be", C: "#daeaff", A: "#acbfe0",
    S: "#8893b6"
  };
  const lid = [
    ".BBBBBBBBBBBBB.",
    "BnnnnnddddddddB",
    "BnnnWWdddddddcB",
    "BnWWddddddddccB",
    "BWddddddddccccB",
    "BdddddddccccccB",
    "BdddddcccccccbB",
    "BdddcccccccbbbB",
    "BdcccccccbbbbbB",
    "BccccccbbbbbbbB",
    "BBBBBBBBBBBBBBB"
  ];
  const keys = [
    ".CCCCCCCCCCCCCCC.",
    ".CBCBCBCBCBCBCBC.",
    "ACABABABABABABACA",
    "CCCCCCSSSSSCCCCCC",
    "CCCCCCAAAAACCCCCC",
    ".SSSSSSSSSSSSSSS."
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
    const t = frame % 64;
    const angle = pulse(t, 3, 17, 42, 58);
    const open = .72 + .28 * Math.sin(angle * Math.PI / 2);
    stretch(lid, 0, 11, 1, open, 1, 11);
    paint(keys, 0, 11);
    return canvas;
  };
})();
return laptop_8bit;
},
function(){
const pencil_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ffabb8", R: "#ef6480", A: "#acbfe0", C: "#daeaff",
    G: "#ffca14", T: "#ef961a", Y: "#ffed73",
    I: "#ffdfa4", K: "#251728"
  };
  const pencil = [
    "..PP...........",
    ".PPPA..........",
    "PPRACA.........",
    "RRACAAG........",
    ".ACAAGTT.......",
    "..AAGYGTT......",
    "...GYGGGTT.....",
    "....GYGGGTT....",
    ".....GYGGGTT...",
    "......GYGGGTT..",
    ".......GYGGGIT.",
    "........GYGIII.",
    ".........GIIII.",
    "..........IIIKK",
    ".............KK"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const pen = t * Math.PI / 24;
    const mark = pulse(t, 3, 22, 24, 39);
    const x = Math.round(2 * mark - 1);
    const y = t < 27 ? Math.round(.62 * Math.sin(pen * 6)) :
      -Math.round(.85 * pulse(t, 27, 33, 38, 47));
    const tilt = .03 * Math.sin(2 * pen);
    bend(pencil, 1 + x, 1 + y, j => (14 - j) * tilt * 1.5);
    return canvas;
  };
})();
return pencil_8bit;
},
function(){
const notebook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", b: "#18469d", n: "#abe9ff",
    d: "#56bcff", c: "#1a81e4", A: "#acbfe0", S: "#8893b6",
    B: "#59587b"
  };
  const pages = [
    ".WWWWWWWWWWW.",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".WWWWWWWWWWWC",
    ".bbbbbbbbbbbb"
  ];
  const cover = [
    ".bbndddddddc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbdccccccccc",
    "bbbbbbbbbbbb"
  ];
  const ring = [
    "ACA",
    ".SB"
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
    const t = frame % 62;
    const turn = pulse(t, 6, 22, 25, 44);
    const scale = 1 - .19 * turn;
    paint(pages, 2, 1);
    stretch(cover, 0, 0, scale, 1, 2, 0);
    if (turn > .25) {
      const x = 1 + Math.round(12 * scale);
      dot(x, 1, "d", 1, 13);
      dot(x - 1, 1, "n", 1, 3);
    }
    for (let j = 1; j < 15; j += 3) paint(ring, 1, j);
    return canvas;
  };
})();
return notebook_8bit;
},
function(){
const book_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9c3425", F: "#ffeec4", G: "#ffbf2f",
    I: "#ffd586", R: "#cf3632", E: "#a62329"
  };
  const pages = [
    "........JJJJ.....",
    ".....JJJFFFJJ....",
    "..JJJFFFFFFFJ....",
    ".JJFFFFFFFFFJJ...",
    ".JJFFFFFFFFFFJ...",
    ".JJJFFFFFFFFFJJ..",
    ".JJJFFFFFFFFFFJ..",
    "..JJFFFFFFFFFFJJ.",
    "..JJJFFFFFFFFFFJJ",
    "..JJJFFFFFFFIFFFJ",
    "...JJJFFFIFFJJJJJ",
    "...JJFIFFRRRJJ...",
    "....JJJJJRRR.....",
    ".........R.R....."
  ];
  const cover = [
    ".........EEE...",
    "......EEERRR...",
    "...EEERRRRRRE..",
    ".JJERRRRRRRRE..",
    ".GGERRRRRRRRRE.",
    ".JJERRRRRRRRRE.",
    "..JJERRRRRRRRRE",
    "..JJERRRRRRRRRE",
    "..JJERRRRRRREEE",
    "...GGERRREEE...",
    "...JJEEEE......",
    "...JJ.........."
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
    const lift = pulse(t, 9, 23, 28, 47);
    paint(pages, 0, 3);
    const angle = -.079 * lift;
    const shift = Math.round(lift);
    cover.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((i - 3) * angle);
        dot(i - shift, 2 + j + dy - shift, row[i]);
      }
    });
    return canvas;
  };
})();
return book_8bit;
},
function(){
const mug_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffcf6", A: "#a7b5d3", C: "#dce9fb"
  };
  const mug = [
    "...WWWWWW........",
    ".WWAAAAAAWW......",
    "WAAAAAAAAAAW.....",
    "WCAAAAAAAACW.....",
    "WCCCWWWWCCCWWWW..",
    "WCCCCWWWWWACCCWW.",
    "WCCCCWWWWWAC..CWW",
    "WCCCCWWWWWAC..CWW",
    "WCCCCWWWWWAC..CWW",
    "WCCCCWWWWWAC.WWA.",
    "WCCCCWWWWWACWWA..",
    ".CCCCWWWWWAAA....",
    ".CCCCWWWWCA......",
    "..ACCCCCCA.......",
    "....AAAA........."
  ];
  const shine = [
    ".W",
    "WW",
    "W.",
    "W.",
    "W.",
    "W."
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
    const a = t * Math.PI / 30;
    paint(mug, 0, 1);
    const x = Math.round(.85 * Math.cos(a));
    paint(shine, 2 + x, 6);
    const reflection = Math.round(Math.sin(a));
    dot(4 + reflection, 4, "W", 4);
    dot(5 + reflection, 5, "W", 2);
    return canvas;
  };
})();
return mug_8bit;
},
function(){
const glass_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#cef5ffe9", W: "#efffff", A: "#97ceeddc", x: "#96d9fc48",
    S: "#719bc6"
  };
  const glass = [
    "....CCCCCC....",
    "..WWAAAAAAWW..",
    ".WAxxxxxxxxAW.",
    "CxxxxxxxxxxxxC",
    "ACxxxxxxxxxxCA",
    ".AACCCCCCCCAA.",
    ".ACxxxxxxxxCA.",
    ".ACxxxxxxxxCA.",
    ".ACxxxxxxxxCA.",
    ".ACxxxxxxxxCA.",
    "..ACxxxxxxCA..",
    "..ACxxxxxxCA..",
    "..ACxxxxxxCA..",
    "..ACxxxxxxCA..",
    "..ACCCCCCCCA..",
    "...ACCCCCCA...",
    "....SSSSSS...."
  ];
  const glint = [
    "W......C",
    "W......C",
    "W.......",
    "W.......",
    ".W....C.",
    ".W....C.",
    "......W."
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
    paint(glass, 1, 0);
    const x = Math.round(.85 * Math.sin(t * Math.PI / 30));
    paint(glint, 4 + x, 6);
    dot(6 + 2 * x, 5, "W", 3);
    dot(6 + 2 * x, 14, "C", 2);
    return canvas;
  };
})();
return glass_8bit;
}
]);
