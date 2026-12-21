window.pixelBatch("1641-8bit",[
function(){
const foldingscreen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#541f25", H: "#7e3823", G: "#ffc23f", Y: "#ffe47b",
    O: "#df8127", T: "#ec9345", I: "#ffe6a4"
  };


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
    const t = frame % 64;
    const fold = pulse(t, 4, 21, 25, 44);
    const width = 4 - Math.round(fold);
    const flip = pulse(t, 12, 22, 24, 40) > .5;
    for (let panel = 0; panel < 4; panel++) {
      const reverse = panel % 2 === 1;
      const dim = flip ? !reverse : reverse;
      const x = 8 + (panel - 2) * width;
      for (let i = 0; i <= width; i++) {
        const u = reverse ? width - i : i;
        const y = 2 + Math.round((1 + fold) * u / width) - Math.round(fold);
        if (i === 0 || i === width) {
          dot(x + i, y, "j", 1, 13);
        } else {
          dot(x + i, y, "H", 1, 13);
          dot(x + i, y + 1, dim ? "G" : "Y", 1, 6);
          dot(x + i, y + 7, dim ? "O" : "G", 1, 5);
          if (u === 1) dot(x + i, y + 1, dim ? "T" : "I", 1, 7);
        }
      }
    }
    return canvas;
  };
})();
return foldingscreen_8bit;
},
function(){
const coatrack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", O: "#cd702f", J: "#ab4e27"
  };
  const pole = [
    ".....T....",
    "....OTO...",
    ".....O....",
    ".....O....",
    ".....J....",
    ".....T....",
    ".....O....",
    ".....O....",
    ".....J....",
    ".....O....",
    ".....O....",
    ".....O....",
    ".....O....",
    "....JOO...",
    "..OOTOTOO.",
    ".JJ..O..JJ",
    ".....J...."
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
    const swing = Math.sin(t * Math.PI / 28);
    function hook(side, span, y, ink) {
      const w = Math.round(span);
      const tip = 8 + side * w;
      dot(tip, y, ink, 1, 2);
      dot(tip - side, y + 2, ink);
      line(tip - 2 * side, y + 3, 8, y + 4, ink);
    }
    for (const side of [-1, 1]) hook(side, 3.5 - side * .73 * swing, 1, "J");
    paint(pole, 3, 0);
    for (const side of [-1, 1]) {
      hook(side, 6 + side * swing, 3, "O");
      const w = Math.round(4 - side * 1.3 * swing);
      const x = 8 + side * w;
      dot(x, 8, "T", 1, 2);
      line(x - side, 10, 8, 10, "O");
    }
    return canvas;
  };
})();
return coatrack_8bit;
},
function(){
const umbrellastand_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#344779", S: "#5674a8", A: "#a7c7e7", D: "#35314e",
    Q: "#104967", W: "#fffefb"
  };
  const basket = [
    "...BBBBBBB...",
    ".BSAAAAAAASB.",
    "SSDDDDDDDDDBB",
    "BAAAAAAAAAAAB",
    ".SBBBBBBBBBB.",
    ".SS...B...BB.",
    ".S.S.B.B.B.B.",
    ".S..B...B..B.",
    ".S.B.S.B.B.B.",
    ".SB...S...BB.",
    ".S.B.S.B.B.B.",
    ".S..B...B..B.",
    ".S.B.S.B.B.B.",
    ".SSQQQBQQQBB.",
    ".BSSBBBBBBBB.",
    ".BDDDDDDDDDB.",
    "...BBBBBBB..."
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
    paint(basket, 2, 0);
    const light = (t * 1.7 - 34) / 3;
    basket.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        if ("BSA".includes(ink) && Math.abs(i - 6 + (j - 8) * .87 - light) < .7) {
          dot(2 + i, j, ink === "B" ? "A" : "W");
        }
      }
    });
    return canvas;
  };
})();
return umbrellastand_8bit;
},
function(){
const chinacabinet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", O: "#cd702f", J: "#ab4e27", H: "#7e3823",
    Y: "#fff393", n: "#bdffff", d: "#79ccea", c: "#4290b4",
    Z: "#235f7e", G: "#ffbf55"
  };
  const cupboard = [
    ".TTTTTTTTTTTTT.",
    "OOOOOOOOOOOOOOO",
    ".JHHHHHHHHHHHJ.",
    ".JJJJJJJJJJJJJ.",
    ".JJJJJJJJJJJJJ.",
    ".JOOOOOOOOOOOJ.",
    ".JJJJJJJJJJJJJ.",
    ".JJJJJJJJJJJJJ.",
    ".JHHHHHHHHHHHJ.",
    ".JJJJJJJJJJJJJ.",
    "TTTTTTTOOOOOOOO",
    ".JOOOOOHOOOOOJ.",
    ".JOJJYJHJYJJOJ.",
    ".JOJJJJHJJJJOJ.",
    ".JOOOOOHOOOOOJ.",
    ".HHHHHHHHHHHHH.",
    ".HH.........HH."
  ];
  const left = [
    "nnndc",
    "nddcc",
    "ddccc",
    "ZZZZZ",
    "dccGc",
    "ccccc",
    "ZZZZZ",
    "ccccc"
  ];
  const right = [
    "nnddc",
    "nddcc",
    "ddccc",
    "ZZZZZ",
    "cGccc",
    "ccccc",
    "ZZZZZ",
    "ccccc"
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
    const t = frame % 68;
    const open = pulse(t, 8, 25, 32, 52);
    paint(cupboard, 1, 0);
    paint(left, 3, 2);
    dot(8, 2, "H", 1, 8);
    const w = 5 - Math.round(4 * open);
    const y = 2 + Math.round(open * .65);
    stretch(right, 0, 0, w / 5, 1 + open * .08, 14 - w, y);
    if (open > .3) dot(13 - w, y, "O", 1, 8);
    return canvas;
  };
})();
return chinacabinet_8bit;
},
function(){
const futon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#83bdef", W: "#fffefb", F: "#fff1d9", S: "#4a7fc6"
  };
  const folds = [
    "...........AAAA..",
    "..........AWWWWA.",
    ".........AWWWWWWA",
    ".........AWWWWWWA",
    "..AAAAAAAAFFFFFWA",
    ".AFFWWWWWWAFFFFA.",
    "AWWWWWWWWWWAAAA..",
    "AWWAAAAAAAAAAAA..",
    "AWWAFFFFFFFFFFWA.",
    ".AWWWWWWWWWWWWWWA",
    "..AAAAAAAAAAAAAA.",
    "...SSSSSSSSSSSS.."
  ];
  const quilt = [
    "..AAAAAAAAAA..",
    ".AWWWWWWWWWWA.",
    "AWWWWWWWWWWWWA",
    "AFFFFFFFFFFFFA",
    ".AASSSSSSSSAA."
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
    const press = pulse(t, 4, 17, 19, 32) - .25 * pulse(t, 31, 36, 37, 45);
    stretch(folds, 8, 12, 1 + .028 * press, 1 - .1 * press, 8, 15);
    stretch(quilt, 7, 5, 1 + .05 * press, 1 - .18 * press, 8, 7 + Math.round(press < 0 ? press * 3 : press));
    return canvas;
  };
})();
return futon_8bit;
},
function(){
const dryingrack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", A: "#abc4e5", C: "#daeefe", c: "#198be8",
    b: "#1a54b2"
  };
  const rack = [
    "......SSSSSSS.",
    ".....S.S.S.S..",
    "....A.A.A.A...",
    "...CCCCCCCC...",
    "...A.S...AS...",
    "....A.S.A..S..",
    ".....ASA..S...",
    "......cS.S....",
    ".....A.AS.....",
    "....A.S.A.S...",
    "...A.S...A.S..",
    "..bcS.....bcS."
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
    const t = frame % 62;
    const west = pulse(t, 2, 15, 23, 39);
    const east = pulse(t, 9, 22, 30, 46);
    paint(rack, 1, 3);
    function wing(x, dir, angle) {
      const u = x + dir * Math.round(4 * Math.cos(angle));
      const v = 6 - Math.round(4 * Math.sin(angle));
      for (let i = 2; i >= 0; i--) {
        line(x + i, 6 - i, u + i, v - i, i === 0 ? "C" : "S");
      }
      line(u, v, u + 2, v - 2, "A");
      dot(x, 6, "c");
    }
    wing(4, -1, .06 + .4 * west);
    wing(10, 1, .06 + .4 * east);
    return canvas;
  };
})();
return dryingrack_8bit;
},
function(){
const gardenparasol_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf24", J: "#af5126", O: "#e67926", R: "#fa3a48",
    W: "#fffefa", F: "#fff4d0", E: "#bb1531", C: "#deeeff"
  };
  const shaft = [
    "G",
    "J",
    "J",
    "J",
    "J",
    "J",
    "J",
    "J",
    "O",
    "O",
    "O",
    "O",
    "O",
    "O",
    "O",
    "O",
    "J"
  ];
  const canopy = [
    "........G........",
    ".......GGG.......",
    ".....RWFRFWR.....",
    "....RWWRRRFFR....",
    "..RRWWWRRRFFFRR..",
    ".RRRWWRRRRRFFRRR.",
    "RRRWWWRRRRRFFFRRR",
    "EEECCCEEEEECCCEEE"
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
    const t = frame % 58;
    const wind = t * Math.PI / 29;
    const lift = pulse(t, 2, 15, 18, 37);
    paint(shaft, 8, 0);
    stretch(canopy, 8, 1, 1, 1 - .075 * lift, 8, 1);
    for (const [i, x, width] of [[0, 0, 3], [1, 3, 3], [2, 6, 5], [3, 11, 3], [4, 14, 3]]) {
      const flutter = Math.sin(wind - i * .85);
      const y = 8 + Math.round(.74 * flutter - lift);
      dot(x, 6, i % 2 ? "F" : "R", width, y - 5);
      dot(x + 1, y + 1, i % 2 ? "C" : "E", width - 2);
    }
    return canvas;
  };
})();
return gardenparasol_8bit;
},
function(){
const ventfan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", S: "#788eb7", A: "#abc4e5", Q: "#18213d",
    B: "#505478"
  };
  const housing = [
    ".CCCCCCCCCCCCCCC.",
    "CCCCCCCCCCCCCCCCC",
    "CCSCCCCCCCCCCCSCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "CCSCCCCCCCCCCCSCC",
    "CCCCCCCCCCCCCCCCC",
    ".AAAAAAAAAAAAAAA."
  ];
  const vane = [
    ".AAA.",
    "AAAAS",
    "SSSSS",
    ".SSS.",
    "..S.."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t / 56;
    const angle = phase * 2 * Math.PI - Math.sin(phase * 2 * Math.PI);
    paint(housing, 0, 0);
    disc(8, 8, 6, "Q");
    for (let i = 0; i < 4; i++) {
      turn(vane, 2, 5, angle + i * Math.PI / 2, 8, 8);
    }
    disc(8, 8, 1, "C");
    dot(8, 8, "B");
    return canvas;
  };
})();
return ventfan_8bit;
},
function(){
const dishwasher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", S: "#788eb7", D: "#35314e", B: "#505478",
    A: "#abc4e5", W: "#fffefb", z: "#9dffeb", d: "#55cdff",
    L: "#b1ed58"
  };
  const casing = [
    ".CCCCCCCCCCCCC.",
    "SSCSSSSSSDDDDSB",
    "SSSSSSSSSDDDDSB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SDDDDDDDDDDDDDB",
    "SBBBBBBBBBBBBBB",
    ".DDDDDDDDDDDDD."
  ];
  const basket = [
    "ASASASASASA",
    "ASASASASASA",
    "CCCCCCCCCCC",
    "BBBBBBBBBBB"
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
    const open = pulse(t, 17, 28, 39, 56);
    paint(casing, 1, 0);
    paint(basket, 3, 4 - Math.round(open));
    const top = 3 + Math.round(4.8 * open);
    const wide = Math.round(.6 * open);
    dot(2 - wide, top, "C", 13 + 2 * wide, 15 - top);
    dot(3 - wide, top + 3, "A", 12 + 2 * wide, 12 - top);
    dot(5, top + 1, "D", 7);
    dot(5, top + 2, "W", 7);
    if (t < 19 && t % 6 < 4) {
      dot(10, 1, "z", 2);
      dot(10, 2, "d", 2);
    } else if (t >= 19 && t < 56) {
      dot(10, 1, "L", 2);
    }
    return canvas;
  };
})();
return dishwasher_8bit;
},
function(){
const wallshelf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", T: "#ec9345", O: "#cd702f", J: "#ab4e27",
    B: "#333672", A: "#afc5ec", D: "#1f1936"
  };
  const board = [
    "..IIIIIIIIIIIIIII",
    ".TTTTTTTTTTTTTTTI",
    "TTTTTTTTTTTTTTTTI",
    "OOOOOOOOOOOOJJTTJ",
    "JJJJJJJJJJJJJJOJJ"
  ];
  const brace = [
    "BBBBBB",
    "B...BB",
    ".B..BB",
    "..B.BB",
    "...BBB",
    "....BB",
    "....BB"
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const load = pulse(t, 8, 22, 27, 43);
    paint(brace, 0, 7);
    paint(brace, 9, 7);
    paint(board, 0, 3 + Math.round(.75 * load));
    for (const [x, start] of [[5, 0], [14, 13]]) {
      const f = pulse(t, start + 1, start + 12, start + 17, start + 29);
      const angle = Math.PI * f;
      const a = Math.round(Math.cos(angle)), b = Math.round(Math.sin(angle));
      disc(x, 12, 1, "A");
      line(x - a, 12 - b, x + a, 12 + b, "D");
    }
    return canvas;
  };
})();
return wallshelf_8bit;
}
]);
