window.pixelBatch("1581-8bit",[
function(){
const bacon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#9c2c2a", R: "#da4740", I: "#ffcc9c", F: "#fff3cf",
    P: "#fe7770", W: "#fffefa"
  };
  const bacon = [
    "............MMM..",
    ".........MMMRRRR.",
    "......MMMRRRRIII.",
    "....MMRRRRRIIFFFP",
    ".MMMRRIIIIIFFPPRR",
    "MRRRIIFPPPPPRRRRM",
    "RRIFIIPPRRRRRRMM.",
    "IIFPPRRRRIIIMM...",
    "MPRRRRIIIMM......",
    ".MRRIIMM.........",
    "..MMMM..........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const heat = t * Math.PI / 20;
    bacon.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i - 8;
        const lift = Math.round((x / 8) ** 2 * (.65 + .74 * Math.sin(heat + x * .23)));
        dot(i, j + 4 - lift, row[i]);
      }
    });
    if (t >= 5 && t <= 13) dot(5, 9, "F", t < 11 ? 1 : 2);
    if (t >= 23 && t < 30) dot(12, 7, "W");
    return canvas;
  };
})();
return bacon_8bit;
},
function(){
const shumai_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff6d5", I: "#ffe4ad", w: "#dd9670", T: "#dfab6a",
    t: "#f5b88d", s: "#ffc894", W: "#fffefa"
  };
  const wrap = [
    ".....FF..FFF....",
    "..FFFIFFFFIFFF..",
    ".FIIwwwwwwwwIFF.",
    "IFwwwwwwwwwwwwFI",
    "IFwwwwwwwwwwwwFI",
    "FIFwwwwwwwwwwIFI",
    "FFFwwwwwwwwwwFFF",
    "FIIFwwwwwwwwFIIF",
    "FIITFFFFFFFFTIIF",
    ".IFIIIIIIIIIIIF.",
    ".IFIIIIIIIIIIIF.",
    "..IIIIIIIIIIII..",
    "....IIIIIIII...."
  ];
  const meat = [
    "...tssts...",
    ".wsstttstt.",
    "wttwtssttww",
    "wtstttwttsw",
    ".wttstttww.",
    "...wwwww..."
  ];
  const folds = [
    "F..............I",
    "FF.W.......W.FFI",
    "FIIFW.FWW.FFFTIF",
    "FIITFFFFFFFTITIF",
    "FIITFFFFFFFTITII",
    ".FITIFFIIFTITII.",
    ".FIIIIITIFTIIII.",
    "..IIIIITIIIIII..",
    "....TTIIIITT...."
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
    const puff = pulse(t, 3, 14, 18, 32) - .28 * pulse(t, 31, 34, 37, 44);
    const wobble = pulse(t, 7, 18, 22, 37);
    const width = Math.round(.75 * puff);
    stretch(wrap, 0, 13, 1 + width / 16, 1 - .082 * puff, 0, 15);
    paint(meat, 2 + Math.round(wobble), 4 + Math.round(puff - wobble));
    stretch(folds, 0, 9, 1 + width / 16, 1 - .12 * puff, 0, 15);
    return canvas;
  };
})();
return shumai_8bit;
},
function(){
const springroll_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f29325", Y: "#ffd569", G: "#ffb533", O: "#d9741d",
    J: "#aa461c", F: "#fff2c8"
  };
  const roll = [
    "...........TTT..",
    ".........YGGGTO.",
    "........YGGTOOT.",
    "......YYGTTTTTTO",
    "....YYGGOTGGGTTO",
    "...YGGGTOTGTTOO.",
    ".YYGGGTTOGTTOO..",
    "YGGGTTTOTTOOO...",
    "TYYGTTTOOOO.....",
    "OTTTTOOOO.......",
    ".OYTOOOO........",
    "..TTOJ..........",
    "...JJ..........."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const settle = pulse(t, 3, 15, 18, 30) - .35 * pulse(t, 30, 34, 35, 42);
    turn(roll, 8, 6, -.117 * settle, 8 + Math.round(.62 * settle), 8 - Math.round(.7 * settle));
    if (t > 18 && t < 37) {
      const i = t - 19;
      const x = 4 + Math.round(i / 3);
      const y = 9 - Math.round(i * .24 + .5 * settle);
      line(x, y, x + 1, y - 1, "F");
    }
    return canvas;
  };
})();
return springroll_8bit;
},
function(){
const friedchicken_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#deeeff", G: "#ffb52f", Y: "#ffd562",
    T: "#f98922", O: "#e36715", J: "#b14317", I: "#ffe282"
  };
  const bone = [
    "....WWC",
    "...WWC.",
    "WWWWC..",
    "WWWC...",
    "..WWC..",
    "..WC..."
  ];
  const chicken = [
    "......GGG.....",
    "....GGYYGTTT..",
    "...GYGTTTTTTO.",
    "..TGGTTOTGTTO.",
    "..OGTTTGGTTTOO",
    ".TTGTOTTTOTTTO",
    ".GGTTTTTOTOOO.",
    "YGTTTTOTTTOOO.",
    "GTTOOTTTOOO...",
    "TTOOTOOOOJ....",
    "OOOOOOJJ......",
    ".JOOJ........."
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
    const rattle = pulse(t, 3, 10, 11, 16) + .57 * pulse(t, 16, 20, 21, 25);
    paint(bone, 0, 11);
    stretch(chicken, 0, 11, 1 + .039 * rattle, 1 + .07 * rattle, 2, 12);
    for (const [x, y, start] of [[6,8,3],[10,5,10],[12,3,17],[13,6,23]]) {
      if (t >= start && t <= start + 7) dot(x, y, "I", t - start < 4 ? 2 : 1);
    }
    return canvas;
  };
})();
return friedchicken_8bit;
},
function(){
const cupnoodles_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", T: "#f79f2a", Y: "#ffed76", G: "#ffc523",
    C: "#daeefe", R: "#f33743", P: "#ff7f7d", E: "#bd1734",
    A: "#abc4e5", S: "#788eb7"
  };
  const cup = [
    ".....WWWWW.....",
    "..WWWTTTTTWWW..",
    ".WTYGGTYYGGGTW.",
    "WTGYTTGYTTGYTTW",
    "WTTTYYTTYYTTYTW",
    ".WWWTTTTTTTWWW.",
    ".WWWWWWWWWWWWC.",
    ".RPRRRRRRRRRRE.",
    "..RPRRRRRRRRE..",
    "..RPRRRRRRRRE..",
    "..RPRRRRRRRRE..",
    "..RRRRRRRRRRE..",
    "...WWWWWWWWC...",
    "...GGGGGGGGG...",
    "...WWWWWWWWC...",
    "...WWWWWWWWC...",
    "....CCCCCCC...."
  ];
  const lid = [
    ".....CCCCC.....",
    "..CCWWWWCCCCW..",
    ".CWWCCCCWWWWCC.",
    "CWWCCCCCCCCCWWC",
    "AACCCCCCCCCCCAA",
    "..AAAAAWAAAAA..",
    ".....CWWCC....."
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
    const peel = pulse(t, 4, 20, 31, 47);
    paint(cup, 1, 0);
    stretch(lid, 0, 0, 1, 1 - .53 * peel, 1, 0);
    if (peel > .25) {
      const y = 6 - Math.round(3 * peel);
      dot(6, y - 1, "S", 5);
      dot(6, y, "C", 5);
    }
    return canvas;
  };
})();
return cupnoodles_8bit;
},
function(){
const natto_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", I: "#ffe3af", Y: "#f2ae59", O: "#d88534",
    H: "#8e4420", T: "#ea9e54", C: "#deeeff", A: "#acbfdf",
    F: "#fff4d2", q: "#fff8d8b4"
  };
  const tray = [
    ".WWWWWWWWWWWWWWW.",
    "WWYOHIOHOOHIYOHWW",
    "WCOOHOOHYOOHOOOCW",
    "WCHHIOHOHHIOHIOCW",
    "WCIYOOHIOHOOHOOCW",
    "WCOOHHOOHOYOHYOCW",
    "WCHIOHIOHOOHOOHCW",
    "WCOOOHOOHHOHOOOCW",
    ".CCCCCCCCCCCCCCC.",
    ".WWWWWWWWWWWWWWC.",
    "..WWWWWWWWWWWWC..",
    "...AAAAAAAAAAA..."
  ];
  const bean = [
    ".FO.",
    "TOOO",
    ".HH."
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
    const lift = pulse(t, 3, 18, 20, 39);
    const h = Math.round(4 * lift), x = 7 + Math.round(lift);
    paint(tray, 0, 3);
    for (const [u,v] of [[4,8],[9,9],[11,7],[7,9]]) line(u, v, x, 7 - h, "q");
    line(3, 6, 11, 7, "q");
    line(10, 7, 14, 5, "q");
    paint(bean, x - 1, 6 - h);
    return canvas;
  };
})();
return natto_8bit;
},
function(){
const potatochip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffca39", Y: "#ffe86c", O: "#e2881d", F: "#fffcda",
    I: "#fff19f", T: "#ffac28"
  };
  const crisp = [
    "......GGYYG......",
    "....GYYYYYYGG....",
    "..OGYYYYYYYYGGOO.",
    ".OYYFFYYYYYYYGGIO",
    "OGYFYYYTGYYYGGYGO",
    "TGYYYYYYYYTGYYGGO",
    "TGGGYYYYYYGGGGTO.",
    ".OTGGGYYGGGGGTO..",
    "..OOGGGGGGGTOO...",
    "....OOTTTTOO.....",
    ".......OO........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    crisp.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i - 8;
        const curl = 1.25 * (x / 8) ** 2 * Math.sin(a + x / 4.5);
        const bend = Math.round(curl + Math.cos(a) * .37 * (1 - (x / 8) ** 2));
        dot(i, 3 + j + bend, row[i]);
      }
    });
    return canvas;
  };
})();
return potatochip_8bit;
},
function(){
const chococornet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffb344", I: "#ffdc8d", T: "#f69825", O: "#d4721b",
    J: "#ae4817", k: "#864337", j: "#442028", w: "#c57951",
    D: "#4b2430"
  };
  const end = [
    ".GG.",
    "IGGT",
    "GOOO",
    ".OJ."
  ];
  const roll = [
    ".GGG.",
    "IGGTT",
    "OTTOO",
    "OTTOO",
    "OOTOO",
    ".JOJ."
  ];
  const third = [
    "..GGG.",
    ".IGGGT",
    "OGGTTT",
    "OGTTTO",
    "JTTTTO",
    "JTTTOO",
    ".OOOJ.",
    "..JJ.."
  ];
  const fourth = [
    "..GGGG.",
    ".IGGGTT",
    "OGGTTTT",
    "OGTTTTO",
    "JTTTTTO",
    "JTTTTTO",
    "JTTTTOO",
    ".OTTOOJ",
    ".OOOJJ.",
    "..JJJ.."
  ];
  const rim = [
    "..GGGG..",
    ".IGGGGT.",
    "OGGTTTTO",
    "OGTTTTTT",
    "JTTTTTTT",
    "JTTTTTTT",
    "JTTTTTTO",
    "JTTTTTTO",
    "OOTTTTOO",
    ".OOOOJO.",
    "..OOJJ..",
    "...JJ..."
  ];
  const cream = [
    "..II..",
    ".Ikkj.",
    "IkwwDj",
    "IjkDDD",
    "IjDDkD",
    "TDDkkD",
    ".jDDj.",
    "..jj.."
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
    const layers = [end, roll, third, fourth, rim];
    layers.forEach((part, i) => {
      const puff = pulse(t, 2 + i * 3, 8 + i * 3, 12 + i * 3, 20 + i * 3);
      const height = part.length + Math.round(.85 * puff);
      const x = [0, 2, 4, 6, 9][i];
      stretch(part, 0, 0, 1, height / part.length, x, 8 - Math.ceil(height / 2));
    });
    const filling = pulse(t, 17, 24, 25, 32) - .6 * pulse(t, 31, 34, 35, 42);
    paint(cream, 10, 4 + Math.round(filling));
    return canvas;
  };
})();
return chococornet_8bit;
},
function(){
const creampuff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#dc7624", T: "#f9a338", G: "#ffc65a", Y: "#ffe589",
    F: "#fff5c8", I: "#ffde91"
  };
  const bottom = [
    "..OOOOOOOOOOO..",
    ".OTTTTTTTTTTTO.",
    "TGGTTTTTTTTTTTO",
    "OTTTTTTTTTTTTTO",
    ".OOOTTTTTTOOOO.",
    "...OOOOOOOOO..."
  ];
  const custard = [
    ".YY.YYY.YY.YYY.",
    "YYYYYYYYYYYYYYY",
    "FFFFYFFFFYFFFFY",
    "YFFYFFFFFYFFFYY",
    ".YYY.YYY.YYYY.."
  ];
  const top = [
    "......GGGG.....",
    "...GGGIIGGGT...",
    "..GIGGGGGTTTGG.",
    ".GGGGTGGTTGGGGT",
    "GGTTTTTOOGGGTTT",
    "TGGGTOGTTTTGOTO",
    "OTTTOOTTTTTOOOO",
    ".OOO..OOOOO.OO."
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
    const lift = pulse(t, 3, 16, 20, 35);
    const squish = pulse(t, 20, 34, 36, 46);
    paint(bottom, 1, 10);
    const widen = Math.round(squish);
    stretch(custard, 0, 5, 1 + 2 * widen / 15, 1 + .17 * lift, 1 - widen, 13);
    paint(top, 1, 2 - Math.round(1.5 * lift) + Math.round(.7 * squish));
    return canvas;
  };
})();
return creampuff_8bit;
},
function(){
const montblanc_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", O: "#c07124", I: "#ffd96b", T: "#efa439",
    F: "#fff0ac"
  };
  const sponge = [
    ".WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWW",
    "OIIIIWWWWWIIIIO",
    ".OOOIIIIIIIOOO.",
    "...OOOOOOOOO..."
  ];
  const mound = [
    "......OOO......",
    ".....OOOOO.....",
    "....OOOOOOO....",
    "...OOOOOOOOO...",
    "...OOOOOOOOO...",
    "..OOOOOOOOOOO..",
    "..OOOOOOOOOOO..",
    ".OOOOOOOOOOOOO.",
    ".OOOOOOOOOOOOO.",
    "OOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOO"
  ];
  const peak = [
    "..TT..",
    ".ITT..",
    "TIFTTO"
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
    paint(sponge, 1, 12);
    paint(mound, 1, 2);
    function bounce(i) {
      const k = i * 2 + 3;
      return Math.round(.69 * pulse(t, k, k + 5, k + 6, k + 13));
    }
    for (let i = 0; i < 4; i++) {
      const r = 7 - i;
      const y = 12 - i * 2 - (i > 1 ? 1 : 0);
      const edge = y - 1 - bounce(2 * i);
      const center = y - bounce(2 * i + 1);
      dot(8 - r, edge, "I", 2);
      dot(7 + r, edge, "T", 2);
      dot(9 - r, center, "I", r - 1);
      dot(8, center, "T", r - 1);
      dot(10 - r, center, "F", 2);
    }
    paint(peak, 6, 1 - bounce(8));
    return canvas;
  };
})();
return montblanc_8bit;
}
]);
