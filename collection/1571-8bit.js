window.pixelBatch("1571-8bit",[
function(){
const loquat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ff8b12", G: "#ffaf21", Y: "#ffd449", F: "#fff6c3",
    O: "#e56a0d", j: "#5e2223", H: "#79351b", J: "#a44411"
  };
  const fruit = [
    ".....TTT.....",
    "...GGGTTTT...",
    "..GYGGGGTTT..",
    ".GYFYGGGGTTT.",
    ".GYYGGGGGTTT.",
    "GGYGGGGGTTTTT",
    "GGGGGGGGTTTTT",
    "GGGGGGGTTTTTT",
    "GGGGGTTTTTTTT",
    "TGGGTTTTTTTTO",
    ".TTTTTjTTTTO.",
    ".OTTHjjjTTTO.",
    "..OOTjHjTOO..",
    "....OOOOO...."
  ];
  const stem = [
    "..JH",
    ".JH.",
    ".H..",
    "H..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const rock = pulse(t, 4, 15, 19, 31) - .45 * pulse(t, 30, 36, 38, 47);
    const drag = Math.sin((t - 3) * Math.PI / 29);
    turn(fruit, 6, 12, -.147 * rock, 8 + Math.round(.7 * rock), 15);
    const x = 8 - Math.round(1.15 * rock);
    bend(stem, x, 0, j => drag * .21 * (3 - j));
    return canvas;
  };
})();
return loquat_8bit;
},
function(){
const lychee_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff5e7", W: "#fffefa", C: "#ffe9d6", R: "#f03348",
    P: "#ff7082", E: "#be1839"
  };
  const flesh = [
    "....FFFFF....",
    "..FFFFWWFFF..",
    ".FFFWWWWFFFC.",
    ".FFWWFFFFFFC.",
    "FFWFFFFFFFFFC",
    "FFFFFFFFFFFFC",
    "FFFFFFFFFFFFC",
    "FFFFFFFFFFFFC",
    ".FFFFFFFFFFC.",
    ".CFFFFFFFFCC.",
    "..CCCCCCCCC.."
  ];
  const skin = [
    "R...PP...PP...R",
    "ERPPPPPRPPPPPRR",
    "RRRPPERRPPRPRER",
    "RPERPPRRERRRRRE",
    ".RRERPRRRPREER.",
    ".EPRRRRERPRRRE.",
    "..RREPRRRRERR..",
    "...EERRERREE...",
    ".....EEEEEE...."
  ];
  const edges = [
    "RP.........PR",
    ".RRP.....PRR.",
    "...RR...RR..."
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
    const rise = pulse(t, 3, 15, 18, 30) - .18 * pulse(t, 29, 33, 34, 40);
    paint(flesh, 2, 2 - Math.round(1.5 * rise));
    const open = Math.round(rise);
    stretch(skin, 0, 0, 1 + 2 * open / 15, 1, 1 - open, 8);
    if (open) {
      dot(1, 8, "R", 3);
      dot(13, 8, "R", 3);
    }
    stretch(edges, 0, 0, 1 + 2 * open / 13, 1, 2 - open, 6 + open);
    return canvas;
  };
})();
return lychee_8bit;
},
function(){
const olive_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#779c2c", L: "#b0cd39", V: "#233620", Y: "#dbf275",
    J: "#b2501e", N: "#466226"
  };
  const olive = [
    ".........UUU....",
    "......UULLLLUU..",
    "....UULLLLVVLLU.",
    "...ULLYYYLVJVLUN",
    "..ULLLYYLLUULUUN",
    "..ULLLLLLUUUUUUN",
    ".ULLLLLUUUUUUUUN",
    ".ULLLUUUUUUUUUN.",
    ".ULUUUUUUUUUUN..",
    ".ULUUUUUUUUUN...",
    ".UUUUUUUUUNN....",
    ".NUUUUUUNN......",
    "..NUUUNN........",
    "..NNNN.........."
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
    const t = frame % 54;
    const roll = pulse(t, 2, 14, 17, 31) - .42 * pulse(t, 29, 36, 38, 46);
    turn(olive, 6, 10, .138 * roll, 6, 12 - Math.round(.62 * roll));
    if (t >= 12 && t < 35) {
      const u = (t - 12) / 22;
      const x = Math.round(4 + 6 * u), y = Math.round(10 - 5 * u);
      dot(x, y, "Y", t >= 16 && t < 29 ? 2 : 1);
    }
    return canvas;
  };
})();
return olive_8bit;
},
function(){
const broadbean_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#afe85f", Y: "#dff788", U: "#7abc47", F: "#fcffe0",
    V: "#294424"
  };
  const bean = [
    "...LLLL....LLL...",
    "..LYYYLLUUULYYL..",
    ".LYFLLLLLLLULLLL.",
    "LLYLLLLLLLLLLLLLU",
    "LLLLLLLLLLLLLLLLU",
    "LLLLLLLLLLLLLLLUU",
    "ULLLLLLLLLLLLLUU.",
    ".ULLLLLLLLLLLLU..",
    "..UULLLLLLLLUU...",
    "....UUULLUUU.....",
    "......UUUU......."
  ];
  const hilum = [
    "V.......V",
    ".VV...VV.",
    "...VVV..."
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
    const lift = pulse(t, 5, 15, 18, 30);
    const angle = .136 * lift - .04 * pulse(t, 29, 34, 36, 44);
    bean.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, j + 4 + Math.round(angle * (i - 13)), row[i]);
    });
    if (lift > .55) paint(["V.....V", ".VV.VV.", "...V..."], 5, 5);
    else paint(hilum, 4, 6);
    return canvas;
  };
})();
return broadbean_8bit;
},
function(){
const myoga_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#841c43", p: "#ff7091", r: "#ba2759", u: "#ffc2bc",
    s: "#f99286", I: "#ffe0bb", F: "#fff8e4"
  };
  const core = [
    "..............mm",
    "..........mprrm.",
    "........ppprmm..",
    "......ppprmmm...",
    "....prrrrmmm....",
    "...rrpppmmmr....",
    "..rpppmmmrr.....",
    ".rpppmmrrr......",
    ".rppmmrrr.......",
    "ppmmrrr.........",
    "pmmrr...........",
    "mmm............."
  ];
  const back = [
    "..........m",
    ".......rrm.",
    ".....rpm...",
    "...rppm....",
    "..rppm.....",
    ".rupr......",
    ".uppm......",
    "uprm.......",
    "urm........",
    "rr.........",
    "m.........."
  ];
  const fold = [
    "..........rr",
    "........prr.",
    "......pprr..",
    "....pprrr...",
    "...psrrr....",
    "..psrrm.....",
    ".psrrm......",
    "ssrrm.......",
    "srm.........",
    "rm.........."
  ];
  const base = [
    ".......p",
    ".p...pp.",
    ".uu.uu..",
    ".IIuu...",
    "IIIIuu..",
    "IFIII...",
    ".II....."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(core, 1, 1);
    const wave = Math.sin(t * Math.PI / 30);
    const out = pulse(t, 4, 16, 21, 34);
    turn(back, 1, 10, -.116 * out, 3, 12);
    const curl = pulse(t, 11, 23, 27, 42);
    bend(fold, 4, 4 + Math.round(curl), j => (9 - j) * .12 * curl);
    bend(base, 0, 10, j => Math.max(0, 6 - j) * wave * .1);
    return canvas;
  };
})();
return myoga_8bit;
},
function(){
const kingoyster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#fff1cd", F: "#fffbeb", w: "#edd0a3", T: "#cd9058",
    J: "#94562e"
  };
  const stem = [
    "..IIIII..",
    "..IFFII..",
    "..IFIIw..",
    ".wIFIIIw.",
    ".wIFIIIw.",
    ".wIFIIIw.",
    "wIIFIIwIw",
    "wIFIwIIIw",
    "wIFIwIIIw",
    "wIIIwIIIw",
    ".wIIIIIIw",
    "..wwwww.."
  ];
  const cap = [
    "....TTTTTTT....",
    "..TTIIITTTTTT..",
    ".TTTTTTTTTTTTT.",
    "JJJJJJJJJJJJJJJ",
    ".IFwFFwFwFFwFI.",
    "...IIwIIIwII..."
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
    const rise = pulse(t, 4, 17, 25, 40);
    const h = 11 + Math.round(rise);
    stretch(stem, 0, 0, 1, h / 12, 4, 17 - h);
    const spring = pulse(t, 9, 22, 28, 45);
    cap.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = j + 1 - Math.round(1.3 * (rise - (rise - spring) * ((i - 7) / 7) ** 2));
        dot(1 + i, y, row[i]);
      }
    });
    return canvas;
  };
})();
return kingoyster_8bit;
},
function(){
const almond_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca6225", T: "#ef8d3a", J: "#973f1c", G: "#ffb257",
    I: "#ffd488"
  };
  const nut = [
    "............OOO",
    ".........TTTTTO",
    ".......TTTTOOOO",
    ".....TTTOOOOTOJ",
    "....TTGTOOTOOOJ",
    "...TGTOOOTOOJOJ",
    "..TGTOOOTOJOOJ.",
    ".TTTOOJTOJOOOJ.",
    ".TTOOJTOJOOOJ..",
    "TTOOJTOOJOOJ...",
    "TOOJTTOOOOJ....",
    "OOJOOTOOJJ.....",
    "OOOOOOJJJ......",
    ".JOOJJJJ.......",
    "..JJJJ........."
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
    const t = frame % 58;
    const tip = pulse(t, 3, 16, 17, 34);
    const angle = -.143 * tip + .039 * pulse(t, 34, 39, 40, 48);
    turn(nut, 5, 12, angle, 6 + Math.round(.6 * tip), 14 - Math.round(.53 * tip));
    if (t > 11 && t <= 30) {
      const x = 4 + Math.round((t - 12) / 3);
      const y = 9 - Math.round((t - 12) * .27);
      line(x, y, x + 1, y - 1, "I");
    }
    return canvas;
  };
})();
return almond_8bit;
},
function(){
const cashew_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#efad5b", I: "#ffdc8d", F: "#fff2c7", W: "#fffefa"
  };
  const kernel = [
    ".......TTTT...",
    ".....TIIIIIT..",
    "...TIFFFFIIIT.",
    "..TIFIIIIIIIT.",
    "..IFIIITTTTT..",
    ".TFIIIT.......",
    "TIFIIIT.......",
    "TIFIIIT.......",
    "TIFIIIT.......",
    "TIFIIIT.....TT",
    "TIIIIIIT...TIT",
    "TIIIIIITTTTIIT",
    ".TIIIIIIIIIIT.",
    "..TIIIIIIIIIT.",
    "...TIIIIIIIT..",
    ".....TTTTT...."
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
    const t = frame % 52;
    const sway = .088 * Math.sin(t * Math.PI / 26);
    // 下端を支点に、上の丸みを左右にゆらす。
    bend(kernel, 1, 1, j => j < 6 ? 12 * sway : 0);
    const shineAt = pulse(t, 5, 18, 20, 35);
    if (shineAt) {
      const a = 3.19 + 1.1 * shineAt - .34 + sway;
      const x = 8 + Math.round(5 * Math.cos(a) + 9 * sway);
      const y = 8 + Math.round(5.5 * Math.sin(a));
      dot(x, y, "W", t < 10 ? 1 : 2);
    }
    return canvas;
  };
})();
return cashew_8bit;
},
function(){
const prune_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    f: "#542348", g: "#77385f", h: "#a45384", D: "#29152b",
    i: "#dd91b3"
  };
  const plum = [
    ".........ffff..",
    "......fffgggff.",
    "....fhhggDfffgg",
    "...fhihgDDfhggf",
    "..fgghDDfghigff",
    ".fhhfffgggfffff",
    ".fhffghhfffDDff",
    "fgffghgffDDfffD",
    "fgfghgffDfgffD.",
    "ffDggfDDffffDD.",
    "fDfggffffDDfD..",
    "ffgDfffDDffD...",
    ".ffffDDfffD....",
    ".DfffffDDD.....",
    "...DDDDD......."
  ];
  const crease = [
    ".....D",
    "....DD",
    "..DDD.",
    ".DD...",
    "DD...."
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
    const t = frame % 50;
    const squeeze = pulse(t, 5, 15, 22, 32);
    const h = 15 - Math.round(1.5 * squeeze), w = 15 + Math.round(squeeze);
    stretch(plum, 0, 0, w / 15, h / 15, w === 15 ? 1 : 0, 16 - h);
    if (squeeze > .1) stretch(crease, 3, 4, 1 + squeeze * .34, 1, 7, 9 + Math.round(squeeze));
    if (squeeze > .48) dot(5, 9, "i");
    return canvas;
  };
})();
return prune_8bit;
},
function(){
const kombu_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#205442", U: "#387d48", L: "#86ac50", V: "#133732"
  };
  const kelp = [
    "...NN......",
    ".NNNUUNNN..",
    "NULUNUNUUNN",
    "NULUVLUUNNV",
    "NUUNNLNUNV.",
    ".NNVVLUNNVV",
    ".NUNULUNNNV",
    "NUUNNLUUVV.",
    ".VNUNLUNNV.",
    ".VNUULUNVV.",
    "..NUNLUNV..",
    "..NVULUVV..",
    "...NULUN...",
    "...VNLNV...",
    "....NLN....",
    ".....NN....",
    ".....V....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    kelp.forEach((row, j) => {
      const y = j * 3.2 - 26;
      const drift = Math.round((25 - y) * .033 * Math.sin(phase + y * .18));
      const scale = 1 + .12 * Math.cos(phase + y * .28);
      for (let x = -6; x <= 6; x++) {
        const ink = row[Math.round(x * scale) + 5];
        if (ink) dot(8 + x + drift, j, ink);
      }
    });
    return canvas;
  };
})();
return kombu_8bit;
}
]);
