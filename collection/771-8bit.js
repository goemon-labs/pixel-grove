window.pixelBatch("771-8bit",[
function(){
const umbrellaspin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", K: "#251728", G: "#ffbf2f", W: "#fffefd",
    R: "#f43c49", a: "#202e63", M: "#7e1933", c: "#258ee8",
    Y: "#fff28a", J: "#aa5128", T: "#ea9647", I: "#ffdf9e",
    t: "#ffdab3", P: "#ff8980", H: "#733828", O: "#ca7026"
  };
  const player = [
    ".DD.KKKK....",
    "DDDKKKKKKK..",
    ".GGKKKKKKK..",
    ".DWWKWWWKW..",
    "..WWKWWWKW..",
    "..WRRWWWRR..",
    ".aWaWWMWW...",
    "aaWaWaWcWcWc",
    "WaWaWaYYWcWc",
    ".aaWWaWaW...",
    ".JJJ..JJJ..."
  ];
  const shaft = [
    ".T...",
    ".T...",
    "..I..",
    "..I..",
    "..T..",
    "..T..",
    "...t.",
    "..ttt",
    ".ttt.",
    "...tt"
  ];
  const parasol = [
    ".......GGG.......",
    "....RRRRRRRRR....",
    ".RRPRRRRRRRRRRRR.",
    "RRRRRRRRRRRRRRRRR"
  ];
  const cup = [
    "YYYY",
    "GHHG",
    "OGGO"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = (t + 9) % 60;
    const a = phase * Math.PI / 30;
    paint(player, 0, 6);
    paint(shaft, 9, 5);
    paint(parasol, 0, 4);
    for (let i = 0; i < 4; i++) {
      const x = 2 + (i * 3 + Math.floor(t * 2 / 3)) % 12;
      line(8 + Math.round((x - 8) * .3), 5, x, 7, "M");
    }
    const f = (phase % 30) / 30;
    const x = 7 + Math.round(4 * Math.cos(a));
    const h = 3 + Math.round(Math.abs(x - 7) / 4 - 1.4 * Math.sin(Math.PI * f));
    turn(cup, 2, 1, f * Math.PI * 2, x, h);
    return canvas;
  };
})();
return umbrellaspin_8bit;
},
function(){
const bambooghost_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", N: "#237942", K: "#251728",
    Y: "#fff28a", G: "#ffbf2f", V: "#154336", H: "#733828",
    R: "#f43c49", P: "#ff8980", M: "#7e1933", W: "#fffefd",
    C: "#daeaff"
  };
  const stalk = [
    "....UULLUUUN....",
    "...NNNNNNNNNN...",
    "...NUUUUUUUNN...",
    "U..NULKKKKKKN..U",
    "UUNNULKYYKYKN.UU",
    ".ULNULKYGKGKNUU.",
    "..UNUUKKKKKKNU..",
    ".ULNUUUKKKKUNNUU",
    "NUUNNNNNNNNNNUU.",
    "...VVVVVVVVVV..."
  ];
  const top = [
    ".......YY",
    "...YYVVVY",
    ".YYVVYYHN",
    "YVYYUUUNN"
  ];
  const joint = [
    "NUULLUUUN",
    "LLLLLUUUN",
    "NNNNNNNNN"
  ];
  const tongue = [
    "RRR....",
    ".RRR..R",
    ".RPPRRR",
    "..MMMM."
  ];
  const bird = [
    "..WW...",
    ".WWWW..",
    "CWWKW..",
    "CWPWWGG",
    ".CCC..."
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
    const t = frame % 72;
    const phase = (t + 35) % 72;
    const a = pulse(phase, 6, 14, 53, 61);
    const b = pulse(phase, 19, 27, 45, 52);
    const birdOut = pulse(phase, 26, 33, 40, 46);
    const first = Math.round(2 * a), second = first + Math.round(2 * b);
    paint(stalk, 0, 7);
    if (a) paint(joint, 3, 8 - first);
    if (b) paint(joint, 3, 8 - second);
    paint(top, 3, 4 - second);
    if (birdOut) stretch(bird, 3, 4, .8 + .2 * birdOut, birdOut, 8, 9 - second - Math.round(birdOut));
    tongue.forEach((row, j) => {
      const x = Math.round((j + 1) * .27 * Math.sin((13 + j) - t * Math.PI / 9));
      paint([row], 8 + x, 13 + j);
    });
    return canvas;
  };
})();
return bambooghost_8bit;
},
function(){
const quetzal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", J: "#aa5128", H: "#733828", X: "#3bd7bf",
    Z: "#10959a", L: "#adec55", N: "#237942", K: "#251728",
    G: "#ffbf2f", R: "#f43c49"
  };
  const branch = [
    "U................",
    ".UU..............",
    "..UJ.............",
    "JJJJJJJJJJJJJJJJJ",
    "...HHHH.....HH..."
  ];
  const long = [
    "......XXZ",
    ".....XXZZ",
    "....XXZZ.",
    "...XXZ...",
    "..XXZ....",
    "..XZ.....",
    ".XXZ.....",
    ".XX......",
    ".Z.......",
    "Z........"
  ];
  const short = [
    "...ZZ",
    "..XZZ",
    "..XZZ",
    ".XZZ.",
    ".XZ..",
    ".XZ..",
    ".Z...",
    "Z...."
  ];
  const bird = [
    "......LLL...",
    "....ULLLLN..",
    "...NUUUKKNG.",
    "..NUUULUKGGG",
    ".NUULUNNRR..",
    "NUUUNNXRRR..",
    ".NNNNRRRR...",
    "...G.RGGR...",
    "...G..G....."
  ];
  const crown = [
    "..U...",
    "U.UU..",
    "NUULU.",
    ".UUUUU"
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
    const lift = pulse(t, 5, 14, 29, 52);
    paint(branch, 0, 7);
    const wave = (y, delay) => {
      const f = t - delay - (y - 7) * 1.6;
      return Math.max(0, y - 8) * .17 * Math.sin(f * Math.PI / 13) * pulse(f, 0, 7, 21, 35);
    };
    long.forEach((row, j) => paint([row], 1 + Math.round(wave(7 + j, 7)), 7 + j));
    short.forEach((row, j) => paint([row], 7 + Math.round(wave(8 + j, 11)), 8 + j));
    paint(bird, 5, 2);
    stretch(crown, 3, 3, 1, .46 + .54 * lift, 11, 3);
    return canvas;
  };
})();
return quetzal_8bit;
},
function(){
const rocketsatchel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", c: "#258ee8",
    d: "#64ceff", b: "#2a56ae", T: "#ea9647", a: "#202e63",
    Y: "#fff28a", D: "#453049", F: "#fff2ce", R: "#f43c49",
    W: "#fffefd", C: "#daeaff"
  };
  const harness = [
    "...JJJJJ...",
    ".JJ.....JJ.",
    "J.JJJJJJJ.J",
    "J.JOOOOOJ.J",
    "J.JOOOOOJ.J",
    "J.JOOOOOJ.J",
    "J.JOOOOOJ.J",
    "J.JOOOOOJ.J",
    "J.JOOOOOJ.J",
    ".JJJJJJJJJ."
  ];
  const tank = [
    "..GG..",
    ".cccc.",
    "cddccb",
    "JJTJJJ",
    "ccaacb",
    "cdaacb",
    "cdaacb",
    "JJGJJJ",
    ".cccb.",
    ".GYYG.",
    ".OOOO.",
    ".DDDD."
  ];
  const meter = [
    "..GGG..",
    ".GFFFR.",
    "GFFFFRG",
    "GFFFFFG",
    "GFFFFFG",
    ".GFFFG.",
    "..OOO.."
  ];
  const steam = [
    "..W..",
    ".WWW.",
    "CWWW.",
    "WWWWC",
    ".CWC."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 30) % 64;
    const pressure = pulse(k, 5, 21, 43, 57);
    const run = pulse(k, 18, 26, 42, 54);
    const dy = 2 - Math.round(run * (1.8 + .4 * Math.sin(k * Math.PI / 8)));
    paint(harness, 3, dy);
    for (const x of [0, 11]) {
      const f = ((k + (x ? 6 : 0)) % 12) / 12;
      if (run) stretch(steam, 2, 0, .68 + .32 * f, run * (.32 + .68 * Math.sin(f * Math.PI)), x + 3, 11 + dy);
      paint(tank, x, dy);
    }
    paint(meter, 5, 3 + dy);
    const angle = 3.36 + pressure * 2.85;
    const x = 8 + Math.round(2.35 * Math.cos(angle));
    const y = 6 + Math.round(2.35 * Math.sin(angle));
    line(8, 6 + dy, x, y + dy, "R");
    dot(8, 6 + dy, "D");
    return canvas;
  };
})();
return rocketsatchel_8bit;
},
function(){
const okonomiyaki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", J: "#aa5128", H: "#733828", F: "#fff2ce",
    U: "#4db349", R: "#f43c49", t: "#ffdab3", s: "#f39964"
  };
  const pancake = [
    ".....TTTTTTT.....",
    "...JHFHHHFHHFJ...",
    "..THFFHHFHUUFHT..",
    ".THFFHHFHRRFHHHT.",
    "THFHHFFHRRFHHFTHT",
    "TFFHHHFRFHHFFHHHT",
    "THHFFHHRHFFHHFHHT",
    "THHHHFFFFHHUUHHHT",
    "JTHHHHHTHHHHHHHTJ",
    ".TJJTTJHHHJJTTTJ.",
    "..JJTTTTTTTTTTJ..",
    "...HHJUUJJHHJJ...",
    ".....HHHHHHH....."
  ];
  const flake = [
    ".tts",
    "stts",
    "JJJ."
  ];
  const curl = [
    ".stt",
    "stts",
    ".JJ.",
    ".J.."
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
    const phase = t * Math.PI / 30;
    paint(pancake, 0, 3);
    const spots = [[3, 6], [6, 4], [10, 5], [13, 8], [10, 10], [5, 11]];
    for (let i = 0; i < spots.length; i++) {
      const [x, y] = spots[i];
      const f = .5 + .5 * Math.sin(phase - i);
      const h = .34 + .48 * f;
      if (f < .77) stretch(flake, 2, 2, .85 - f * .25, h, x, y);
      else turn(curl, 2, 3, .23 * Math.sin(3 * phase - i), x, y);
    }
    return canvas;
  };
})();
return okonomiyaki_8bit;
},
function(){
const glasslift_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", D: "#453049", a: "#202e63", c: "#258ee8",
    b: "#2a56ae", S: "#8893b6", G: "#ffbf2f", I: "#ffdf9e",
    d: "#64ceff", O: "#ca7026", W: "#fffefd", n: "#bcf4ff",
    Y: "#fff28a"
  };
  const tower = [
    ".BBBBBBBBBBBBBBB.",
    "DDDDDDDDDDDDDDDDD",
    ".acb.abaSaab.bca.",
    ".acbaabS.Sbaaaca.",
    ".acb.baS.Sab.bca.",
    "DDDDDDDDDDDDDDDDD",
    ".acb.aaS.Saa.aca.",
    ".acbaabS.Sbaaaca.",
    ".acb.aaS.Saa.aca.",
    "DDDDDDDDDDDDDDDDD",
    ".acb.baS.Sab.bca.",
    ".acbaaaS.Saaaaca.",
    ".acb.baS.Sab.bca.",
    "DDDDDDDDDDDDDDDDD",
    ".acb.aaS.Saa.aca.",
    ".acb.aaS.Saa.aca.",
    "SSSSSSSSSSSSSSSSS"
  ];
  const cab = [
    "....GGGGGGG....",
    "..GIIIIIIIIIG..",
    ".GGGGGGGGGGGGG.",
    "GdddGOBBBOGdddG",
    "GdWdGBBBBBGdndG",
    "GdWdGBBBBBGdndG",
    "GdndGBBBBBGdddG",
    "GdddGBBBBBGdddG",
    ".GddGBBBBBGddG.",
    ".GGGGGGGGGGGGG.",
    "...OOOOOOOOO..."
  ];
  const door = [
    "ccG",
    "nWG",
    "ndG",
    "ddG",
    "ddG",
    "ddG"
  ];
  const other = [
    "Gcc",
    "Gdd",
    "Gnd",
    "Gdd",
    "Gdd",
    "Gdd"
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
    const t = frame % 80;
    const up = pulse(t, 6, 27, 55, 76);
    const y = 5 - Math.round(5 * up * up * (3 - 2 * up));
    const open = pulse(t, 30, 38, 46, 54);
    paint(tower, 0, 0);
    paint(cab, 1, y);
    if (open) {
      dot(7, 4 + y, "W", 3);
      dot(7, 8 + y, "Y", 3);
    }
    stretch(door, 0, 5, 1 - .78 * open, 1, 6, y + 8);
    stretch(other, 3, 5, 1 - .78 * open, 1, 11, y + 8);
    for (const x of [4, 6, 8, 10, 12]) dot(x, y + 2, up === 1 ? "W" : "O");
    return canvas;
  };
})();
return glasslift_8bit;
},
function(){
const mossball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", S: "#8893b6", n: "#bcf4ff",
    z: "#9cffe7", d: "#64ceff", X: "#3bd7bf", A: "#acbfe0",
    U: "#4db349", L: "#adec55", N: "#237942"
  };
  const glass = [
    ".....CCCCCCC.....",
    "...CWWSSSSSWWC...",
    "..CWCCCCCCCCCCC..",
    "..CCCCCCCCCCCCC..",
    ".CCnnzzzzzzznnCC.",
    ".CdnnnnnnnnnnndC.",
    "CCnnnnnnnnnnnnnCC",
    "CdnnnnnnnnnnnnndC",
    "CdnnnnnnnnnnnnndC",
    "CdnnnnnnnnnnnnndC",
    ".CdnnnnnnnnnnndC.",
    ".CdnnnnnnnnnnddC.",
    "..CdXXXXXXXXXdC..",
    "...CXXXXXXXXXC...",
    "....AAnnnnnAA....",
    "......AAAAA......"
  ];
  const pearl = [
    ".C.",
    "CWA",
    ".A."
  ];
  const alga = [
    "...U.U..",
    ".ULLLUU.",
    "ULULLUUN",
    "UULUUUUN",
    "NUUUUUNN",
    ".NUUUNN.",
    "..NNNN.."
  ];
  const mini = [
    ".ULU.",
    "ULUUN",
    "UUUUN",
    ".NNN."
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
    const t = frame % 72;
    const lift = pulse(t, 10, 31, 38, 54);
    const bubble = pulse(t, 1, 11, 52, 58);
    const y = 11 - Math.round(4 * lift);
    paint(glass, 0, 1);
    paint(mini, 10, 10);
    paint(alga, 2 + Math.round(.65 * lift), y - 3);
    if (bubble) {
      const rise = Math.max(0, t - 38);
      const h = rise ? 4 - Math.round(rise * .22) : y - 3;
      const x = 7 + Math.round(.65 * lift + Math.sin(rise / 3));
      stretch(pearl, 1, 1, bubble, bubble, x, Math.max(1, h));
    }
    dot(3, 6, "W");
    dot(2, 7, "W", 1, 2);
    dot(14, 10, "W");
    dot(7, 15, "W", 3);
    return canvas;
  };
})();
return mossball_8bit;
},
function(){
const billiard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", I: "#ffdf9e", O: "#ca7026", J: "#aa5128",
    W: "#fffefd", C: "#daeaff", N: "#237942", U: "#4db349"
  };
  const cue = [
    "....A",
    "...II",
    "..IO.",
    ".IO..",
    "JO..."
  ];
  const white = [
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "WWWWWWW",
    "CWWWWWC",
    ".CWWWC.",
    "..CCC.."
  ];
  const stripe = [
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "WWWWWWW",
    "AWWWWWA",
    ".AWWWA.",
    "..AAA.."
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
    const back = pulse(t, 2, 8, 10, 14);
    const jab = pulse(t, 10, 14, 16, 25);
    const move = pulse(t, 14, 20, 50, 58);
    const p = pulse(t, 20, 43, 47, 55);
    const d = 1 - (1 - p) ** 2;
    const u = Math.round(jab - back);
    if (u < 0) paint(cue.slice(0, 4).map(row => row.slice(1)), 0, 13);
    else paint(cue, u, 12 - u);
    paint(white, 3 + Math.round(move - 2 * d), 6 - Math.round(move + 3 * d));
    const x = 12 + Math.round(d);
    const y = 4 - Math.round(d);
    const angle = 2.15 * d - .5;
    stripe.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const v = (j - 3) * Math.cos(angle) - (i - 3) * Math.sin(angle);
        const ink = Math.abs(v) < 1.8 ? (v > .8 ? "N" : "U") : row[i];
        dot(x + i - 3, y + j - 3, ink);
      }
    });
    dot(x - 1, y - 2, "W");
    return canvas;
  };
})();
return billiard_8bit;
},
function(){
const dropattack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", A: "#acbfe0", S: "#8893b6", B: "#59587b",
    D: "#453049", W: "#fffefd", o: "#ff6b22", G: "#ffbf2f"
  };
  const left = [
    ".CCCCCCC",
    "AAAAAASS",
    "SSSSSSS.",
    "BBBBBBBB",
    ".BBBBD.."
  ];
  const right = [
    "CCCCCC.",
    ".AAAAAA",
    "SSSSSSS",
    ".BBBBBB",
    ".DBBBB."
  ];
  const ball = [
    "...AAAAA...",
    "..AWWAAAB..",
    ".AWWAAAAAB.",
    "AAAAAAAAAAB",
    "SAAAAAAAAAB",
    "SSAAAAAAABB",
    "SSAAAAAACCB",
    ".SSSSSSSCB.",
    "..BBBBBBB..",
    "...DDDDD..."
  ];
  const arrow = [
    "..oGo..",
    "..oGo..",
    "..oGo..",
    "oooGGoo",
    ".ooooo.",
    "..ooo..",
    "...o..."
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
    const t = frame % 56;
    const f = pulse(t, 10, 20, 37, 50);
    const crack = pulse(t, 19, 25, 36, 47);
    const h = Math.round(f * f * 5);
    const gap = Math.round(crack);
    turn(left, 1, 4, .09 * crack, 2 - gap, 16);
    turn(right, 6, 4, -.09 * crack, 15 + gap, 16);
    paint(ball, 3, h);
    paint(arrow, 5, 2 + h + Math.round(.63 * Math.sin(t * Math.PI / 7)));
    if (t >= 19 && t < 36) {
      for (let i = 0; i < 6; i++) {
        const s = (t - 19) / 17, sign = i % 2 ? 1 : -1;
        const x = 8 + Math.round(sign * (4 + (3 + i * .25) * s));
        const y = 12 - Math.round((2.5 + i * .8) * Math.sin(Math.PI * s));
        dot(x, y, "B");
        dot(x, y - 1, "A");
      }
    }
    return canvas;
  };
})();
return dropattack_8bit;
},
function(){
const colorwheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", h: "#9c6cfa", G: "#ffbf2f", F: "#fff2ce",
    c: "#258ee8", U: "#4db349", X: "#3bd7bf", W: "#fffefd",
    E: "#bf1c39", O: "#ca7026", N: "#237942", Z: "#10959a",
    b: "#2a56ae", g: "#7241b1", P: "#ff8980", Y: "#fff28a",
    L: "#adec55", z: "#9cffe7", d: "#64ceff", i: "#cbb7ff"
  };
  const spectrum = [
    "......RRRRR......",
    "....hRRRRRRRG....",
    "..hhhRRRRRRRGGG..",
    ".hhhhhRRRRRGGGGG.",
    ".hhhhhFFFFFGGGGG.",
    "hhhhFFFFFFFFFGGGG",
    "hhhhFFFFFFFFFGGGG",
    "hhhhFFFFFFFFFGGGG",
    "ccccFFFFFFFFFUUUU",
    "ccccFFFFFFFFFUUUU",
    "ccccFFFFFFFFFUUUU",
    "cccccFFFFFFFUUUUU",
    ".cccccFFFFFUUUUU.",
    ".cccccXXXXXUUUUU.",
    "..cccXXXXXXXUUU..",
    "....cXXXXXXXU....",
    "......XXXXX......"
  ];
  const knob = [
    ".G.",
    "GWG",
    ".G."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36 - Math.PI / 2;
    const n = Math.floor((t + 6) / 12) % 6;
    const color = ["R", "G", "U", "X", "c", "h"][n];
    const side = ["E", "O", "N", "Z", "b", "g"][n];
    const light = ["P", "Y", "L", "z", "d", "i"][n];
    paint(spectrum, 0, 0);
    disc(8, 8, 3, side);
    disc(8, 7, 2, color);
    dot(6, 7, light, 2);
    dot(7, 6, "W");
    paint(knob, 7 + Math.round(7 * Math.cos(a)), 7 + Math.round(7 * Math.sin(a)));
    return canvas;
  };
})();
return colorwheel_8bit;
}
]);
