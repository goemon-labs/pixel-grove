window.pixelBatch("1151-8bit",[
function(){
const flame_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff3921", T: "#ff8a01", Y: "#ffea20", W: "#fffdfa"
  };
  const flame = [
    ".........R....",
    "........RR....",
    ".......RRR....",
    "......RRRR....",
    ".....RRTRR....",
    ".....RTTTR..R.",
    "..R.RRTTTRR.R.",
    "..R.RTTTTTRRR.",
    ".RRRTTTTTTTRRR",
    ".RRTTTTTTTTTTR",
    "RRTTTTTTTTTTTR",
    "RTTTTTTTTTTTTR",
    "RTTTTTTTTTTTTR",
    ".RTTTTTTTTTTR.",
    ".RRTTTTTTTTRR.",
    "...RRRTTTRR...",
    ".....RRRR....."
  ];
  const splitTip = [
    "R.....",
    "RR....",
    ".RR...",
    ".RRR..",
    "..RRR.",
    "...RR.",
    "....RR"
  ];
  const gold = [
    "....Y....",
    "...YY....",
    "...YYY...",
    "..YYYY...",
    "..YYYYY..",
    "Y.YYYYY.Y",
    "YYYYYYYYY",
    "YYYYYYYYY",
    ".YYYYYYY.",
    "..YYYYY.."
  ];
  const core = [
    "..W..",
    "..W..",
    ".WW..",
    ".WWW.",
    "WWWWW",
    ".WWW."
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
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const flicker = Math.sin(phase * 3);
    const split = pulse(t, 4, 11, 14, 26);
    if (split) stretch(splitTip, 4, 6, .79 + .26 * split, split, 7 + Math.round(split), 7);
    bend(flame, 1, 0, j => Math.max(0, 12 - j) * (.095 * Math.sin(phase * 2 + j * .62) + .134 * split));
    stretch(gold, 4, 9, 1, .94 + .1 * Math.sin(phase * 2), 8 + Math.round(.56 * flicker), 15);
    stretch(core, 2, 5, 1 + .09 * flicker, .95 + .14 * flicker, 8, 14);
    return canvas;
  };
})();
return flame_8bit;
},
function(){
const icecube_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d6fdff", n: "#a4f3ff", W: "#fffefd", c: "#208df6",
    d: "#66caff"
  };
  const cube = [
    "......CCCCC......",
    "....CCnnnnnCC....",
    "..CCnnnnnnnnnCC..",
    ".CWnnnnnnnnnnnnC.",
    "CnnCCnnnnnnnCCnnc",
    "CnnddCCnnnCCndddc",
    "CndddddCCCndddddc",
    "CnWdddnndcddddddc",
    "CnddddnnncddWddcc",
    "CnddWddnncddddccc",
    "Cndddddnncdddcdcc",
    "Cndddddnncdddddcc",
    ".Cnddddnncdddccc.",
    "..CCnddnncdcccc..",
    "....CCdnncccc....",
    "......Cnncc......",
    "........c........"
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
    paint(cube, 0, 0);
    const travel = pulse(t, 0, 24, 27, 46);
    if (t > 1 && t < 30) {
      const x = Math.round(3 + travel * 5), y = Math.round(3 + travel * 4);
      dot(x - 1, y, "W", 2);
      dot(x, y - 1, "W", 2);
    }
    const glint = pulse(t, 20, 26, 27, 35);
    if (glint) {
      const r = Math.round(2 * glint);
      dot(8 - r, 7, "W", 1 + 2 * r);
      dot(8, 7 - r, "W", 1, 1 + 2 * r);
    }
    if (t > 27 && t < 40) dot(8, 7 + Math.round((t - 27) * .66), "W");
    return canvas;
  };
})();
return icecube_8bit;
},
function(){
const feather_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef5", C: "#deedff", A: "#aec6f0", S: "#7488bc"
  };
  const quill = [
    "...........WWW",
    ".........WWWWC",
    ".......WWWWCA.",
    "......WWWCCAA.",
    ".....WWWCWSSA.",
    "......WCWWCA..",
    "....WWCWWA....",
    "...WWCWWCCA...",
    "...WCWAAA.....",
    "..WCWWA.......",
    "..CWSA........",
    ".CWA..........",
    ".WA...........",
    "WS............",
    "C.............",
    "S............."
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
    const t = frame % 60;
    const a = Math.sin(t * Math.PI / 30);
    bend(quill, 1, 0, j => (13 - j) * .066 * a + Math.max(0, 6 - j) * .13 * Math.sin(t * Math.PI / 15 + j * .3));
    return canvas;
  };
})();
return feather_8bit;
},
function(){
const bone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fff8e0", C: "#eed6b8"
  };
  const bone = [
    "..........WWW....",
    ".........WWWWW...",
    ".........WWWWCW..",
    ".........WWWWWWWW",
    "........WWWWWWWWC",
    ".......WWWC..CWC.",
    "......WWWC.......",
    ".....WWWC........",
    ".WWWWWWC.........",
    "WWWWWWC..........",
    "WWWWWWCC.........",
    ".CCWWWWC.........",
    "...WWWWC.........",
    "...CWWC..........",
    "....CC..........."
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
    const lift = Math.max(0, 1 - ((t - 12) / 10) ** 2);
    const settle = Math.sin((t - 18) * Math.PI / 8) * pulse(t, 12, 19, 20, 32);
    bone.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const y = 2 + j - Math.round(1.55 * lift + settle * x * .076);
        dot(x, y, row[x]);
      }
    });
    return canvas;
  };
})();
return bone_8bit;
},
function(){
const ironore_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#5e3532", A: "#abb7cd", D: "#382637", C: "#d4e7f0",
    S: "#787d95", J: "#8e5140", W: "#fffdf6"
  };
  const ore = [
    "........HH.......",
    ".....HAAAAAD.....",
    "....HACCCASDHH...",
    "...HHSASSDDDJHD..",
    "..HAAASSDDAAAAD..",
    ".HAACCCSDACCCASD.",
    ".HSSSSSSDASSSSDD.",
    "HJDSSSDDHHSSDHHHD",
    "HJJHHDDDDHHHHJJHD",
    "HHHHJJHAAADHJJDD.",
    ".DDHHHACASHHHDD..",
    "...DDHSSSSDHD....",
    ".....DDDDDD......"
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
    const t = frame % 48;
    paint(ore, 0, 2);
    const glints = [[6, 2, 12, 0], [2, 5, 8, 9], [10, 5, 15, 17], [7, 10, 7, 28]];
    glints.forEach(([x, y, width, start], i) => {
      const age = t - start;
      if (age < 0 || age > width) return;
      const col = x + Math.round(age * .33);
      const row = y - Math.round(.68 * Math.sin(Math.PI * age / width));
      for (let j = row; j <= row + 1; j++) {
        if ("SAC".includes(ore[j][col])) dot(col, 2 + j, i === 3 ? "C" : "W");
      }
    });
    return canvas;
  };
})();
return ironore_8bit;
},
function(){
const goldbar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdf33", F: "#fff8cd", I: "#ffeb73", T: "#ef9516",
    G: "#ffbf13", O: "#db7510", J: "#b44b15", W: "#fffeff"
  };
  const ingot = [
    ".........YYYY...",
    "......FFFYYYYYY.",
    "...FFFFYYYYYYYIY",
    ".FFFYYYYYYYIYTTT",
    ".GGIIIYYIYTTTTTO",
    "GGGGGGITTTTTTOOO",
    "GGGGGGITTTTOOOJJ",
    "GGGGGGITTOOJJJ..",
    ".JOOGGIOOJJ.....",
    "...JOOIJJ.......",
    ".....JJ........."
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
    paint(ingot, 0, 3);
    if (t <= 28) {
      const x = 1 + Math.round(t * .47);
      const y = 6 + Math.round(Math.min(x - 1, 5) * .4) - Math.round(Math.max(0, x - 6) * .43);
      dot(x, y, "W");
      if (x > 6) dot(x - 1, y, "W");
    }
    const flash = pulse(t, 26, 32, 33, 41);
    if (flash > .2) spark(14, 5);
    if (flash > .7) {
      dot(12, 5, "W", 5);
      dot(14, 3, "W", 1, 5);
    }
    return canvas;
  };
})();
return goldbar_8bit;
},
function(){
const plank_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffc771", T: "#e69945", O: "#c96a2d", J: "#9c4926",
    H: "#703422", F: "#ffeaa7"
  };
  const board = [
    "..........II.....",
    "........IITTTT...",
    "......IITTTTOOII.",
    "....IITTTTOOTTTOO",
    "..IITTOOOTTTTOOJJ",
    ".IITTOOJOTTTOOJJH",
    "ITTOOTTTOOOOJJHH.",
    "TIIITTOOOOJJHH...",
    "JTOOIITOJJHH.....",
    ".JTOTTOJHH.......",
    "...JTOHH.........",
    ".....JJ.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const roll = Math.sin(t * Math.PI / 28);
    const shift = x => Math.round((Math.floor(x / 2) - 4) * roll * .22);
    board.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) dot(x, 2 + j + shift(x), row[x]);
    });
    const x = 2 * Math.round(2.5 * (1 - Math.cos(t * Math.PI / 28)));
    const y = 8 - x / 2;
    dot(x, y + shift(x), "F", 2);
    return canvas;
  };
})();
return plank_8bit;
},
function(){
const rope_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdd8a", T: "#eaa844", O: "#c66b27", J: "#904020"
  };
  const coil = [
    ".....ITOITO....",
    "...ITOJTTJITO..",
    "..TTOJJJJTTOJT.",
    ".TJJTITOTITJIO.",
    ".IJITOJTOJTOJIT",
    "TJITJ.....TJITO",
    "OTOTO.....OJTOJ",
    "JITO......TJJIT",
    "TOJT......IOJTO",
    "IOJTO....ITOJOJ",
    "JTOJTITOTTOJTT.",
    ".TTJJOJTOJJTOO.",
    "..JTOJJJJITOJ..",
    "...TOJTTJTO....",
    ".....JOOJ......"
  ];
  const binding = [
    "....IT",
    "..ITTJ",
    "ITTJOO",
    ".TOOIT",
    "..ITTJ",
    "...J.."
  ];
  const free = [
    "TTJ......",
    "OJTITO...",
    ".JTOJTIT.",
    "...JTOJTT",
    ".....JTOO",
    ".......J."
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
    const unwind = pulse(t, 4, 21, 25, 49);
    paint(coil, 0, 0);
    paint(binding, 1, 6);
    free.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const up = Math.round(Math.max(i - 2, 0) * .45 * unwind);
        dot(7 + i + Math.round(unwind), 10 + j - up, row[i]);
      }
    });
    return canvas;
  };
})();
return rope_8bit;
},
function(){
const brick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ef7950", R: "#d85236", M: "#641b25", E: "#ac3426",
    T: "#ffad79"
  };
  const clay = [
    ".........PPPR...",
    "......PPPRRRRRR.",
    "...PPPRRRRMMRRRP",
    ".PPRRRRMMRRRRPPE",
    "PRRMMRRRRRRPPEEE",
    "RTTRRRRRPPEEEEEE",
    "RRRTTTPPEEEEEEEE",
    "RRRRRREEEEEEEEM.",
    "RRRRRREEEEEMM...",
    ".ERRRREEEMM.....",
    "...ERRMMM.......",
    ".....M.........."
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
    const lift = Math.max(0, 1 - ((t - 11) / 8) ** 2);
    const knock = pulse(t, 13, 19, 20, 24) - .6 * pulse(t, 24, 26, 27, 30);
    const dy = Math.round(lift * 1.6);
    clay.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const tip = Math.max(0, knock > 0 ? x - 5 : 5 - x);
        dot(x, 3 + j - dy - Math.round(Math.abs(knock) * tip * .17), row[x]);
      }
    });
    return canvas;
  };
})();
return brick_8bit;
},
function(){
const chain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", B: "#515778",
    W: "#fffef9"
  };
  const link = [
    "...CCA.",
    "..CASSA",
    ".CS..AS",
    "CA...AS",
    "CS..AS.",
    ".AAAS..",
    "..SS..."
  ];
  const bridge = [
    "...A",
    "..CB",
    ".CB.",
    "AB.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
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
    const wave = Math.sin(t * Math.PI / 30);
    const shift = y => Math.round(Math.max(0, y - 4) * wave * .092);
    for (let i = 0; i < 3; i++) {
      const y = 10 - i * 5;
      bend(link, 1 + i * 4, y, j => shift(j + y));
    }
    for (let i = 0; i < 2; i++) {
      const y = 8 - i * 5;
      bend(bridge, 4 + i * 4, y, j => shift(j + y));
    }
    for (let i = 0; i < 3; i++) {
      const light = pulse(t, i * 11, i * 11 + 6, i * 11 + 7, i * 11 + 13);
      const y = 12 - i * 5, x = 2 + i * 4 + shift(y);
      if (light > .58) spark(x, y);
      else if (light) dot(x, y, "W");
    }
    return canvas;
  };
})();
return chain_8bit;
}
]);
