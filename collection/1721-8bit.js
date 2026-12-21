window.pixelBatch("1721-8bit",[
function(){
const kitchentimer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", B: "#505478", W: "#fffefb", R: "#f33743",
    E: "#bd1734", P: "#ff7f7d", F: "#fffbd0"
  };
  const base = [
    ".SSSSSSSSSSSSS.",
    "SSSSSSSSSSSSSSS",
    "BWBWBWBWBWBWBWB",
    ".BBBBBBWBBBBBB.",
    ".RRRRRRRRRRRRR.",
    "..EERRWWWRREE..",
    "....EEEEEEE...."
  ];
  const shell = [
    ".....RRRRR.....",
    "...RRRRRRRRR...",
    "..RPPPRRRRRRR..",
    ".RRPPRRRRRRRRR.",
    ".RRPRRRRRRRRRR.",
    "RRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRR",
    ".REEEEEEEEEEER."
  ];
  const knob = [
    ".RP",
    "PRR",
    "PRR",
    "PRR",
    "ERR",
    "FFF"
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
    const t = frame % 54;
    const wind = pulse(t, 1, 15, 20, 36);
    const bell = t >= 36 && t <= 45 ? [0, 1, -1, 1, -1, 1, -1, 0, 0, 0][t - 36] : 0;
    paint(base, 1, 9);
    paint(shell, 1 + bell, 2);
    turn(knob, 1, 2, -.54 * wind, 8 + Math.round(1.65 * wind) + bell, 3);
    dot(8 + Math.round(3.55 * wind) + bell, 7, "F", 1, 3);
    return canvas;
  };
})();
return kitchentimer_8bit;
},
function(){
const ricepaddle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", C: "#daeefe", A: "#abc4e5"
  };
  const paddle = [
    "..........WWWWW..",
    "........WWWWWWWC.",
    ".......WWWWWWWWWC",
    "......WWWWCWWWWWC",
    ".....WWWCWWWCWWWC",
    ".....WWWWWCWWWWC.",
    ".....WWWCWWWWWWC.",
    ".....WWWWWWWWWC..",
    ".....CWWWWWWCC...",
    ".....WWCCCCCA....",
    "....WWCAA........",
    "...WWCCA.........",
    "..WWCCA..........",
    ".WWCCA...........",
    "WC.CA............",
    "CCCA.............",
    ".AA.............."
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
    const t = frame % 48;
    const flip = pulse(t, 3, 16, 20, 36);
    for (let y = 0; y < 17; y++) {
      for (let x = 0; x < 17; x++) {
        const weight = Math.min(1, Math.max(0, (x - y + 2) / 5));
        const narrow = Math.round((x + y - 16) * .23 * flip * weight);
        const ink = paddle[y + narrow]?.[x + narrow];
        if (ink) dot(x, y, ink);
      }
    }
    return canvas;
  };
})();
return ricepaddle_8bit;
},
function(){
const steamerbasket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#541f25", T: "#ec9345", O: "#cd702f", J: "#ab4e27",
    I: "#ffd588", G: "#ffbf55", W: "#fffefa", C: "#deeeff"
  };
  const basket = [
    "...jjjjjjjjjjj..",
    ".jjjjjjjjjjjjjjj",
    ".jjjjjjjjjjjjjjj",
    ".TOTTOTTOTTOTTOT",
    ".TOTTOTTOTTOTTOT",
    ".TTTTTTTTTTTTTTT",
    ".JJTTTTTTTTTTTJJ",
    "..JJJTTTTTTJJJJ.",
    ".....JJJJJJJ...."
  ];
  const lid = [
    "....IIIIIIIII....",
    "..IGTGTTTTTGTGI..",
    ".GTITIJJJJJITITG.",
    "GITITITITITITITIG",
    "GGTTITITITITITTGG",
    ".JGGGGGGGGGGGGGJ.",
    "...JJJJJJJJJJJ..."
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
    const pry = pulse(t, 6, 17, 21, 33) + .4 * pulse(t, 31, 34, 36, 40);
    paint(basket, 0, 7);
    lid.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 3 + j - Math.round((i - 2) * .15 * pry), row[i]);
      }
    });
    for (let k = 0; k < 2; k++) {
      const step = t - k * 5 - 12;
      if (step < 0 || step > 22) continue;
      const fade = pulse(step, -1, 5, 14, 23);
      const x = 14 - k * 3 + Math.round(.66 * Math.sin(step / 3));
      const y = 7 - Math.round(step / 3.2);
      dot(x, y, "W");
      if (fade > .55) dot(x - 1, y - 1, "C", 1, 2);
    }
    return canvas;
  };
})();
return steamerbasket_8bit;
},
function(){
const servingtray_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", H: "#7e3823", J: "#ab4e27", I: "#ffd588",
    O: "#cd702f", F: "#fff1c0"
  };
  const tray = [
    "..TTTTTTTTTTTTT..",
    ".THJJJJJJJJJJJHT.",
    ".IHTTTTTTTTTTTHT.",
    ".IHTTTTTIIIIITHT.",
    "TIHTTTTTTTTTTOHTT",
    "TIHTTTTOOOOOOTHTT",
    "THTTTTTTTTTTTTTHT",
    "TIIIIIIIIIIIIIIIT",
    "OJJJJJJJJJJJJJJJO",
    ".HHHHHHHHHHHHHHH."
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
    const t = frame % 52;
    const tip = pulse(t, 1, 17, 20, 44);
    stretch(tray, 0, 8, 1, 1 + tip * .21, 0, 12);
    if (tip > .5) dot(4, 11, "F", Math.round(2.6 * tip));
    return canvas;
  };
})();
return servingtray_8bit;
},
function(){
const papertowels_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", A: "#abc4e5", j: "#512131", C: "#daeefe"
  };
  const roll = [
    "...WWWWWW..",
    ".WWWAAAWWW.",
    "WWWWjjjWWWW",
    "CWWWjjjWWWC",
    "CCWWWWWWWCC",
    "CWCCCCCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    "CWWWWWCCCCA",
    ".CCCCCCCCA.",
    "...AAAAA..."
  ];
  const sheet = [
    ".....CCCC",
    "..CCWWWWW",
    "ACWWWWWWW",
    "AWWAWWWWW",
    "AWWWWWWWW",
    "AWWAWWWWW",
    "AWWWWWWWW",
    "AWWAWWWWW",
    "AWWWWWWWW",
    "AWWAWWWWW",
    "AWWWWWWWW",
    "AWWAWWCCC",
    "AWWCCC...",
    "ACC......"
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
    const t = frame % 52;
    paint(roll, 1, 0);
    const curl = pulse(t, 2, 14, 17, 31) - .18 * pulse(t, 30, 36, 39, 47);
    for (let j = 0; j < 15; j++) {
      for (let i = 0; i < 11; i++) {
        const wave = Math.max(0, i - 2) ** 2 / 42 * curl * Math.max(0, j - 3) / 9;
        const ink = sheet[j + Math.round(4 * wave)]?.[i - Math.round(wave)];
        if (ink) dot(6 + i, 3 + j, ink);
      }
    }
    return canvas;
  };
})();
return papertowels_8bit;
},
function(){
const canopener_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", P: "#ff7f7d", R: "#f33743",
    E: "#bd1734", G: "#ffc523", C: "#daeefe", S: "#788eb7",
    D: "#35314e"
  };
  const lever = [
    "........AA.",
    "......AAABB",
    ".....AAAB..",
    "...PRRRB...",
    "..PRRRRE...",
    ".PRRRRE....",
    "RRRRE......",
    "RREE.......",
    ".E........."
  ];
  const body = [
    "............AA..",
    "............AA..",
    ".RRRRRRRGAAAACCC",
    "RRRRRRRRGGSSSSSS",
    ".EEEEEEEGSSSSSSS"
  ];
  const blade = [
    "..CCC..",
    ".CAAAC.",
    "CAAAABC",
    "CAAAABC",
    "CAAAABC",
    ".CAAAC.",
    "..CCC.."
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
    const t = frame % 42;
    const close = pulse(t, 1, 12, 21, 35);
    const twist = pulse(t, 8, 23, 25, 40);
    turn(lever, 10, 0, .34 * close, 12, 7);
    paint(body, 0, 4);
    const radius = 1 + Math.round(2 * Math.abs(Math.cos(twist * Math.PI * 1.5)));
    dot(13 - radius, 1, "B", 2 * radius + 1, 2);
    dot(13 - radius, 3, "D", 2 * radius + 1);
    paint(blade, 10, 5);
    const spin = twist * 2.1;
    const x = Math.round(1.2 * Math.cos(spin)), y = Math.round(1.2 * Math.sin(spin));
    line(13 - x, 8 - y, 13 + x, 8 + y, "B");
    for (let i = 0; i < 8; i++) {
      const a = spin + i * Math.PI / 4;
      dot(13 + Math.round(3 * Math.cos(a)), 8 + Math.round(3 * Math.sin(a)), "A");
    }
    return canvas;
  };
})();
return canopener_8bit;
},
function(){
const icecreamscoop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", S: "#788eb7", A: "#abc4e5", B: "#505478",
    Z: "#098d9d", X: "#2dd1c5"
  };
  const cup = [
    "....CCC....",
    "..CCCCCCC..",
    ".CCSSSSSCC.",
    ".CSAAAAAAC.",
    "CCSAAAAAACC",
    "CCSAAAAAACC",
    "ACSAAAAAACA",
    ".CAAAAAAAC.",
    ".AACCCCCAA.",
    "..AAAAAAA..",
    "....BBB...."
  ];
  const grip = [
    "........CC",
    ".......CCA",
    "......CCAA",
    ".....ZCCA.",
    "...XXXZA..",
    "..XXXXZ...",
    ".XXXXZ....",
    "XXXXZ.....",
    "XXZZ......",
    ".Z........"
  ];
  const lever = [
    ".....A.",
    ".....AA",
    "....AAS",
    "..AAAS.",
    ".AASS..",
    "SSS...."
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
    const t = frame % 48;
    const squeeze = pulse(t, 3, 16, 20, 35);
    turn(lever, 5, 0, .26 * squeeze, 8, 11);
    dot(8, 10, "A", 2);
    paint(grip, 0, 6);
    paint(cup, 6, 0);
    const sweep = Math.cos(squeeze * Math.PI);
    let x = 9, y = 8;
    for (let i = 1; i <= 12; i++) {
      const a = Math.PI * i / 12;
      const u = 11 - Math.round(2 * Math.cos(a) + 3 * Math.sin(a) * sweep);
      const v = 5 + Math.round(3 * Math.cos(a) - 2 * Math.sin(a) * sweep);
      line(x, y, u, v, "C");
      x = u;
      y = v;
    }
    dot(9, 8, "B");
    dot(13, 2, "B");
    return canvas;
  };
})();
return icecreamscoop_8bit;
},
function(){
const citruspress_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe579", G: "#ffbb37", O: "#d9711a", F: "#fff2c8",
    W: "#fffefa"
  };
  const dish = [
    "....YYYYYYY......",
    "..YYGGGGGGGYY....",
    ".YGGGGGGGGGGGYYYY",
    "YGGGGGGGGGGGGGYO.",
    "YYOGGGGGGGGGOYY..",
    "GYYOOOOOOOOOYYG..",
    ".GGYYYYYYYYYGG...",
    "..OGGGGGGGGGO....",
    "....OOOOOOO......"
  ];
  const cone = [
    "....Y....",
    "...YYG...",
    "..YYGGG..",
    "..YGYGG..",
    ".YYGYGGO.",
    ".YGGYGOO.",
    "YYGGYGGOO",
    ".GGGYGGO.",
    "..OOGOO.."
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
    const t = frame % 48;
    paint(dish, 0, 6);
    paint(cone, 3, 1);
    const shine = pulse(t, 0, 14, 16, 27);
    if (shine) dot(7, 3, "F", 1, 1 + Math.round(4 * shine));
    if (t > 13 && t < 37) {
      const phase = Math.PI * (t - 13) / 24;
      const x = 7 + Math.round(6 * Math.cos(phase));
      const y = 7 + Math.round(3 * Math.sin(phase));
      if (t >= 16 && t <= 34) spark(x, y);
      else dot(x, y, "W");
    }
    return canvas;
  };
})();
return citruspress_8bit;
},
function(){
const handmixer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", C: "#daefff", E: "#bd1734", A: "#abc7ea",
    n: "#a6f2ff", d: "#4dcfff", B: "#485184", Z: "#008c9a"
  };
  const motor = [
    ".....WWWWWWWWW..",
    "....WCCCCCCCCEE.",
    "...CC.......CCA.",
    "..CC.........AA.",
    ".nnnnnnnnnnnnnnn",
    "nddddddddddddddd",
    "dCCCCCCCCCCCCCCd",
    "dCCBCBCBCCCCCCCd",
    ".ZZZZZZZZZZZZZZ.",
    ".......CA..CA...",
    ".......AA..AA..."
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
    const t = frame % 32;
    for (const x of [8, 12]) {
      const spin = Math.sin(t * Math.PI / 8 + (x === 8 ? 1 : 13) * .14);
      for (const w of [1, Math.round(spin)]) {
        for (const side of [-1, 1]) {
          const u = x + side * w;
          line(x, 10, u, 12, "A");
          dot(u, 12, "A", 1, 3);
          line(u, 14, x, 16, "A");
        }
      }
      dot(x + Math.round(spin), 13, "W", 1, 2);
    }
    paint(motor, 0, 0);
    return canvas;
  };
})();
return handmixer_8bit;
},
function(){
const foodcontainer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc7ea", W: "#ffffff", S: "#778fbf",
    z: "#9effe4", Z: "#158f96", X: "#2fd4b4"
  };
  const tub = [
    ".CCCCCCCCCCCCC.",
    "CAAAAAAAAAAAAAC",
    "ACCCCCCCCCCCCCA",
    "AWCCCCCCCCCCCCA",
    "AAWAAAAAAAAACCA",
    ".AWCCCCCCCCCCA.",
    ".AWCCCCCCCCCCA.",
    ".AAAAAAAAAAAAA.",
    "..SAAAAAAAAAS.."
  ];
  const cover = [
    "..zzzzzzzzzzzzz..",
    ".zZZZZZZZZZZZZZz.",
    "zZXXXXXXXXXXXXXZz",
    "XzzzzzzzzzzzzzzzX",
    "ZZZZZZZXXXZZZZZZZ",
    ".......XXX......."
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
    const t = frame % 42;
    paint(tub, 1, 6);
    const lift = pulse(t, 2, 12, 17, 25) + .14 * pulse(t, 25, 27, 28, 32);
    turn(cover, 2, 4, -.19 * lift, 2, 8);
    return canvas;
  };
})();
return foodcontainer_8bit;
}
]);
