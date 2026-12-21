window.pixelBatch("1121-8bit",[
function(){
const shrimp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#863537", T: "#ffa052", E: "#c82b2f", R: "#f75134",
    P: "#ff916b", K: "#32192a", I: "#ffce90"
  };
  const feet = [
    ".H.H.H.H",
    ".H.H.H.H",
    "T.T.T.T."
  ];
  const tail = [
    ".ERR.....",
    "RPR......",
    "RER......",
    ".RRR.....",
    "..ERR....",
    "...ERR.RR",
    "....RRRR.",
    ".....RRR.",
    "....RR.R."
  ];
  const body = [
    "......RRRRRR....",
    "...RERRPPRRRRRRR",
    "..RPEERPPPPKKR..",
    ".RPPRERRRRRIKRR.",
    "RREERRRERIIIII..",
    "RPRER..ERRRR...."
  ];
  const feelers = [
    "...TTTTTT...",
    ".TTT.....TT.",
    "TT...TTTT.TT",
    "....T....TTT",
    "..........T."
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
    const t = frame % 42;
    const curl = pulse(t, 6, 16, 17, 30);
    bend(tail, 0, 7 - Math.round(.92 * curl), j => (j - 1) * .34 * curl);
    paint(feet, 7, 9);
    paint(body, 1, 4);
    bend(feelers, 4, 1, j => (4 - j) * .23 * Math.sin(t * Math.PI / 21));
    return canvas;
  };
})();
return shrimp_8bit;
},
function(){
const starfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff6724", T: "#ffa136", Y: "#ffef95"
  };
  const star = [
    "........R........",
    ".......RTR.......",
    ".......RYR.......",
    "......RRTRR......",
    "......RTYTR......",
    ".....RRTTTRR.....",
    "RRRRRRTTTTTRRRRRR",
    "RTTYTTYTYTYTTYTTR",
    ".RRTTTTTTTTTTTRR.",
    "...RRTTTYTTTRR...",
    "....RRTTTTTRR....",
    "....RTYTRTYTR....",
    "....RTTR.RTTR....",
    "...RYTR...RTYR...",
    "...RTR.....RTR...",
    "...RR.......RR...",
    "...R.........R..."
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
    const t = frame % 60;
    const flex = [0, 1, 2, 3, 4].map(i => pulse((t + 60 - i * 12) % 60, 0, 7, 9, 19));
    star.forEach((row, y) => {
      const dx = Math.round(flex[0] * Math.max(0, 5 - y) * .24);
      for (let x = 0; x < row.length; x++) {
        const sway = flex[x > 8 ? 1 : 4] * Math.max(0, Math.abs(x - 8) - 4) * .32;
        const curl = flex[x > 8 ? 2 : 3] * Math.max(0, y - 11) * .24;
        const shift = x > 8 ? -Math.round(curl) : Math.round(curl);
        dot(x + dx + shift, y - Math.round(sway), row[x]);
      }
    });
    return canvas;
  };
})();
return starfish_8bit;
},
function(){
const rhinobeetle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#382030", H: "#632e2b", J: "#a75030", T: "#ffac60",
    I: "#ffe4ad", O: "#c66a37"
  };
  const backlegs = [
    "..D.......D.....",
    "..DD.....DD.....",
    "...DD...DD......",
    "....DDDDD.......",
    "....DDDDD...DD..",
    "...DDDDDD..D..D.",
    "DDDD....DDD....D",
    "..D..DD.DD......",
    "....D....DD....."
  ];
  const feet = [
    "..DD..D..",
    "..D...DD.",
    ".D.....D.",
    "DD.....DD"
  ];
  const front = [
    "D....",
    "DD...",
    ".DD..",
    "..DD.",
    "...DD"
  ];
  const shell = [
    ".........D..",
    "....HHH..DD.",
    "..HJTTJHDHH.",
    ".HJIIJJHDJHH",
    "HJHHHHHHDJHH",
    "HHHHHHHDDHHH",
    "DHHHHHDDDDD.",
    ".DDDDDDD...."
  ];
  const horn = [
    ".....D..",
    "....HD.D",
    "....HDHD",
    ".....HH.",
    "....HD..",
    "...HD...",
    ".DHHD...",
    "DDDDD...",
    "DDOHD...",
    ".DDD...."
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
    const t = frame % 54;
    const brace = pulse(t, 3, 10, 29, 40);
    const lift = pulse(t, 9, 22, 26, 39);
    paint(backlegs, 0, 4);
    paint(feet, 0, 12);
    bend(front, 10, 10, j => brace * j * .38);
    paint(shell, 0, 4);
    bend(horn, 8, 2 - Math.round(2 * lift), j => (1 - lift) * Math.max(0, 5 - j) * .21 - 1);
    return canvas;
  };
})();
return rhinobeetle_8bit;
},
function(){
const grasshopper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", N: "#23733a", L: "#acdf38", U: "#5eb531",
    F: "#fff2ce", K: "#251728"
  };
  const feelers = [
    "DD..D",
    ".DD.D",
    "..DDD",
    "...D."
  ];
  const feet = [
    ".......N....N..",
    ".......N....N..",
    ".......N.....N.",
    ".......NN....NN"
  ];
  const body = [
    "...........LLL..",
    ".........LLLLLL.",
    ".....LLLLUUFKFL.",
    "..LLLLUUUUUFKFLL",
    "NNNUUUUNUUULLLLL",
    "...NNNNNNNNNNN.."
  ];
  const fore = [
    "U...",
    "U...",
    ".U..",
    "..UU"
  ];
  const jumper = [
    "...NN...",
    "..NLLN..",
    "..N..LN.",
    ".N....LN",
    ".N.....N",
    "N.......",
    "N.......",
    "NNN....."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const squat = pulse(t, 2, 6, 7, 10) + pulse(t, 21, 23, 24, 30);
    const hop = Math.max(0, 1 - ((t - 15) / 6.5) ** 2);
    const y = -Math.round(2 * hop);
    const top = y + Math.round(squat);
    paint(feet, 2, 11 + y);
    bend(feelers, 10, 3 + top, j => (j - 3) * .28 * hop);
    paint(body, 1, 6 + top);
    paint(fore, 11, 11 + y);
    stretch(jumper, 5, 7, 1 + hop * .14, 1 - .13 * squat, 7 - Math.round(hop), 14 + y);
    return canvas;
  };
})();
return grasshopper_8bit;
},
function(){
const ladybug_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#32263a", R: "#ff303c", P: "#ff8980", W: "#fffefd",
    E: "#c9112d"
  };
  const far = [
    "..D...D..D...",
    ".D....D...D..",
    "DD....DD...DD"
  ];
  const legs = [
    ".D...D....D.",
    "D....D....D.",
    "DD...DD...DD"
  ];
  const feelers = [
    "D...",
    "D..D",
    ".DDD",
    "..DD",
    ".DD.",
    ".D.."
  ];
  const beetle = [
    "....RRRR........",
    "..RRRDDRRR......",
    ".RPPRDDRRRR.....",
    "RRWRRRRRRDDDD...",
    "RDDRRRDRRDWWDD..",
    "RDDRRRDRDWWDDWD.",
    "RRRRDDRRDDDDDDDD",
    ".ERRDDREDDDDDDD.",
    "..EEEEDDDDDDD..."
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
    const t = frame % 24;
    const phase = t * Math.PI / 6;
    const step = Math.sin(phase);
    const a = Math.round(.8 * step);
    const y = -Math.round(.6 * Math.abs(step));
    paint(far, 1 + a, 12 - Math.round(Math.max(0, Math.cos(phase)) * .8));
    paint(legs, 2 - a, 13 + Math.round(Math.min(0, Math.cos(phase)) * .8));
    bend(feelers, 11, 3 + y, j => Math.sin(phase / 2) * (4 - j) * .27);
    paint(beetle, 0, 5 + y);
    return canvas;
  };
})();
return ladybug_plain_8bit;
},
function(){
const sweetpotato_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#bf2a56", E: "#941c47", P: "#e55573", M: "#611737",
    I: "#ff96a1"
  };
  const root = [
    ".............RE",
    "...........RRRE",
    "........RRRRRE.",
    "......RRPPRMRE.",
    "....RRPPPRRRE..",
    "...RPPPRRRRRE..",
    "..RPRRRMRRRE...",
    "..RRRRRRRRE....",
    ".RRRMRRREE.....",
    ".RRRRREE.......",
    ".RRREE.........",
    "RREE...........",
    "EE............."
  ];
  const shine = [
    "..II",
    "II.."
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
    const roll = Math.sin(t * Math.PI / 24);
    const shift = j => (j - 6) * .14 * roll;
    bend(root, 1, 2, shift);
    bend(shine, 6, 6 + Math.round(.63 * roll), j => shift(j + 4) + roll);
    return canvas;
  };
})();
return sweetpotato_8bit;
},
function(){
const bellpepper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#2ba937", L: "#7ddd35", N: "#137132", W: "#fffefd"
  };
  const pepper = [
    "..UUU...UUUU...",
    ".ULLLUUUULLUU..",
    "ULLLNUUULLNUUU.",
    "ULUUNULLLUNULUU",
    "ULUUNULUUUNULUU",
    "UUUUNULUUUNUUUU",
    "NUUUNUUUUUNUUUN",
    ".UUUNUUUUUNUUU.",
    ".UUUNUUUUUNUUU.",
    ".NUUNUUUUUNUUN.",
    "..NUNUUUUUNUN..",
    "..NN.NUUUN.NN..",
    "......NNN......"
  ];
  const stem = [
    "....NN..",
    "...NNN..",
    "...NU...",
    "..NNUN..",
    "NNNNNNNN",
    "...NNN.."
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
    const t = frame % 48;
    const rock = Math.sin(t * Math.PI / 24);
    paint(pepper, 1, 4);
    bend(stem, 4, 0, j => rock * (4 - j) * .34);
    for (let i = 0; i < 3; i++) {
      const glow = pulse((t + 48 - i * 9) % 48, 0, 6, 10, 20);
      const h = Math.round(glow * [2, 3, 2][i]);
      if (h) dot([2, 7, 13][i], [6, 7, 7][i], "W", 1, h);
    }
    return canvas;
  };
})();
return bellpepper_8bit;
},
function(){
const garlic_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#f9e4df", S: "#ba8fb0", W: "#fffdf2", A: "#debbce",
    H: "#985439", T: "#efac6a"
  };
  const bulb = [
    ".......CS.......",
    "......WCCA......",
    "......WCCA......",
    ".....WCCWAA.....",
    "....WCWWWCWA....",
    "..WWCWWWWCSWCC..",
    ".WWAWWWWWWAWWWC.",
    "WWCAWWWWWWAWWWWC",
    "WWAWWWWWWWCAWWWC",
    "CWAWWWWWWCCAWWWA",
    ".CACWWWWWCAAWWA.",
    "..ACCWWCCCAACA..",
    "....AAACAAAA....",
    ".....HTHHTH....."
  ];
  const skin = [
    "WW...",
    ".CW..",
    "..WC.",
    "..WCS",
    "...CC",
    "...WC"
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
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    paint(bulb, 0, 3);
    bend(skin, 4, 0, j => Math.max(0, 5 - j) * (.31 * sway + .08 * Math.sin(j + t * Math.PI / 14)));
    return canvas;
  };
})();
return garlic_8bit;
},
function(){
const ginger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#efae55", I: "#ffd783", O: "#d58737", P: "#ff9192",
    F: "#fff4bb"
  };
  const knob = [
    ".........TTT.....",
    "........TIITT....",
    "...TTT..TITTO....",
    "..TITT..OTTT..TT.",
    ".TIIOTT..TTTOIITT",
    ".OTTTTTTTTTTOITTO",
    "...OOTTIITTTTTOO.",
    ".TTTTTOOTTTTTO...",
    "TIITTO..OTTTT....",
    "OTTTTO..OTITO....",
    ".OOOO....OTO.....",
    "..........O......"
  ];
  const sprout = [
    ".P",
    "PP"
  ];
  const bud = [
    "PP",
    ".P"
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
    const swell = pulse(t, 4, 9, 10, 16);
    paint(knob, 0, 3);
    paint(sprout, 9 + Math.round(swell), 2 - Math.round(swell));
    paint(bud, 3, 4 - Math.round(pulse(t, 15, 20, 21, 26)));
    const gleams = [[2, 11], [4, 10], [6, 8], [9, 7], [11, 8], [14, 7]];
    gleams.forEach(([x, y], i) => {
      const size = Math.round(1.6 * pulse(t, i * 5, i * 5 + 4, i * 5 + 5, i * 5 + 10));
      if (size) dot(x, y, "F", size);
    });
    return canvas;
  };
})();
return ginger_8bit;
},
function(){
const scallion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#39ad32", N: "#18733a", L: "#91df38", W: "#fffef2",
    C: "#dff3d7", T: "#ea9647"
  };
  const blade = [
    ".....UU.",
    "....UUNN",
    "....UUN.",
    "...LUNN.",
    "...LUN..",
    "..LUNN..",
    ".LLUN...",
    ".LUN....",
    ".LN.....",
    "LL......"
  ];
  const tube = [
    ".........UN",
    ".......UUUN",
    ".....LLUUNN",
    "...LLLUNN..",
    "..LUUNN....",
    ".LUN.......",
    "LL........."
  ];
  const stalk = [
    ".......LLL",
    "......LLLU",
    ".....WWLL.",
    "....WWWC..",
    "...WWWC...",
    "..WWWC....",
    ".WWWC.....",
    ".WWC......",
    ".TC.......",
    "T.T......."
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    bend(blade, 6, 0, j => Math.max(0, 7 - j) * .19 * Math.sin(phase));
    tube.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const flex = Math.round(Math.max(0, i - 4) * .19 * Math.sin(phase - .9));
        dot(6 + i, 4 + j + flex, row[i]);
      }
    });
    paint(stalk, 0, 7);
    return canvas;
  };
})();
return scallion_8bit;
}
]);
