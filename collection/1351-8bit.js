window.pixelBatch("1351-8bit",[
function(){
const grassblock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", J: "#9c4926", H: "#703422", w: "#dfbe90",
    y: "#988472", L: "#91df38", U: "#39ad32", N: "#18733a"
  };
  const loam = [
    ".OOOOOOOOOOOJJJJ",
    ".OOOOOOOOOOOJJJJ",
    ".OOOOOOOOOOOJJJJ",
    ".OOOOOOOOOOOJJJJ",
    ".OJJOOOOOOOJHJJJ",
    ".OOOOOwwOOOJHJJJ",
    ".OOyOOOOOJOOJJyJ",
    ".OJOOJOOyOOOJJJJ",
    ".OOOJJJOOOOJJJJJ",
    ".JJJJJJJJJJJHHHH"
  ];
  const grass = [
    "..LLLLLLLLLLLLL..",
    ".LLLLLLLLLLLLLLL.",
    "LLLLLLLLLLLLLLLLL",
    "ULLLUULLLLLLUUULU",
    "UUUUUUUUUUUUUUUUU",
    ".NUUUNUUNUUUUUNU.",
    "..NU..UN..NUU..N.",
    "...........N....."
  ];
  const blade = [
    "U.L",
    ".UU"
  ];
  const tuft = [
    ".L.",
    "UUU",
    ".UU"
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
    paint(loam, 0, 6);
    paint(grass, 0, 2);
    const phase = t * Math.PI / 28;
    for (const [x, y] of [[3, 3], [7, 4], [10, 2], [14, 5]]) {
      const sway = Math.sin(phase - x * .39);
      const small = x === 3 || x === 14;
      bend(small ? blade : tuft, x - 1, y - (small ? 1 : 2), j => (2 - j) * sway * .49);
    }
    return canvas;
  };
})();
return grassblock_8bit;
},
function(){
const furrows_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#692e25", j: "#431c27", J: "#894123", O: "#ad5b2c",
    T: "#d9813d"
  };
  const dirt = [
    "...HHHHHHHHHHH...",
    "...HjjjjjjjjjH...",
    "..HHjjjjjjjjjHH..",
    "..HjjjjjjjjjjjH..",
    ".HHjjjjjjjjjjjHH.",
    ".HjjjjjjjjjjjjjH.",
    "HHjjjjjjjjjjjjjHH",
    "HjjjjjjjjjjjjjjjH",
    "HjjjjjjjjjjjjjjjH",
    "HJJJJHHJJJHHJJJJH",
    "HJJOOJJJJOOOOJJHH",
    ".HHHHHHHHHHHHHHH."
  ];
  const west = [
    "...OJ.",
    "..OTTJ",
    "..OTTH",
    ".OTTJ.",
    ".OTTJ.",
    ".OTTJ.",
    "OTTOJ.",
    "OTTOJ.",
    "OOOJJ.",
    ".HHH.."
  ];
  const middle = [
    ".OOJ.",
    ".OTJ.",
    ".OTJ.",
    "OTTOJ",
    "OTTOJ",
    "OTTOJ",
    "OTTOJ",
    "OTTOJ",
    "OOOJJ",
    ".HHH."
  ];
  const east = [
    "..OJ...",
    ".OTTJ..",
    ".OTTH..",
    "..OTTH.",
    "..OTTH.",
    "..OTTH.",
    "..OTTOJ",
    "..OTTOJ",
    "..OOOJJ",
    "...HHH."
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
    paint(dirt, 0, 3);
    [west, middle, east].forEach((ridge, i) => {
      const cycle = (t + 60 - i * 8) % 60;
      let previous = 0;
      ridge.forEach((row, j) => {
        const delay = j * 1.6;
        const rise = Math.round(pulse(cycle, delay, 6 + delay, 9 + delay, 21 + delay));
        for (let k = 0; k < row.length; k++) {
          const ink = row[k];
          if (ink === ".") continue;
          const x = [0, 6, 10][i] + k, y = 3 + j;
          if (rise) dot(x, y, "H");
          if (previous > rise) dot(x, y - 1, ink);
          dot(x, y - rise, ink);
        }
        previous = rise;
      });
    });
    return canvas;
  };
})();
return furrows_8bit;
},
function(){
const lavapool_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#442032", M: "#9c1123", o: "#ff620b", G: "#ffaf0a",
    Y: "#ffea48", F: "#fff2ce"
  };
  const lake = [
    ".........DD......",
    ".....DDDMooMD....",
    "....DMoooGGooD...",
    "..DDMooGGGoooMD..",
    ".DoMooYYooooooDD.",
    "DMoooGoooGGGGooMD",
    "DooGYooooooYoooMD",
    ".DMooooGGGoooMDD.",
    "..DDMMooooMDMD...",
    "....DDDDDDD.DD...",
    ".....DD.........."
  ];
  const bubble = [
    ".YY.",
    "YFGo",
    "oGGG"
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
    paint(lake, 0, 3);
    for (const [x, y, lag] of [[4, 9, 10], [10, 7, 23], [9, 10, 36], [13, 9, 51]]) {
      const u = (t + lag) % 60;
      if (u < 17) {
        const scale = .28 + u * .046;
        stretch(bubble, 2, 2, scale, scale, x, y);
      } else if (u < 25) {
        const d = u - 17;
        const h = Math.round(d * (7 - d) * .09);
        for (const side of [-1, 1]) {
          dot(x + side * Math.round(.65 + d * .17), y - 1 - h, "Y");
          dot(x + side, y, d < 4 ? "F" : "G");
        }
      }
    }
    return canvas;
  };
})();
return lavapool_8bit;
},
function(){
const icicle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffef9", n: "#9af5ff", d: "#39d9ff",
    c: "#1095ee"
  };
  const ice = [
    "..CCCCCC..",
    ".CWWWWWCC.",
    "nWWnnnnndc",
    "dnWnnnnddc",
    ".dWnnCCdc.",
    ".CCnnnndc.",
    ".dWWnnndc.",
    "..dWnncc..",
    "..nWnCcc..",
    "...dnnd...",
    "...dndc...",
    "....nd....",
    "....dc....",
    "....d....."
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
    const t = frame % 54;
    paint(ice, 3, 0);
    const u = (t + 23) % 54;
    if (u < 36) {
      const scale = .3 + .7 * pulse(u, 3, 24, 31, 36);
      const dy = u < 29 ? 0 : Math.round((u - 29) ** 2 * .08);
      const y = 13 + dy;
      dot(7, y, "d");
      if (scale > .5) dot(7, y + 1, "n", 2);
      if (scale > .78) {
        dot(8, y + 1, "c");
        dot(7, y + 2, "d");
        dot(7, y + 1, "W");
      }
    }
    if (u > 4 && u < 18) {
      if (pulse(u, 4, 10, 11, 18) > .45) spark(5, 4);
      else dot(5, 4, "W");
    }
    return canvas;
  };
})();
return icicle_8bit;
},
function(){
const bramble_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9c4926", O: "#c36b32", U: "#25a648", N: "#076644",
    L: "#99e350"
  };
  const vine = [
    "........J.......",
    "........O....UU.",
    ".......UUUNUU.UU",
    "......UUNNNJN.NU",
    ".....UUN..J...N.",
    ".....UN.........",
    "...JOUN.........",
    ".....UUN........",
    "......UUN..J....",
    ".......UNOJ.....",
    "......UUN.......",
    ".J..UUUN........",
    "..OUUNJ.........",
    ".UUN..J.........",
    "UUN.............",
    "UN..............",
    "N..............."
  ];
  const leaf = [
    "UUU...",
    ".NLLU.",
    "..NNUU",
    "....NN"
  ];
  const sprout = [
    "UUU..",
    "ULUU.",
    ".NLLU",
    "...NN"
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const lean = y => Math.sin(phase - y * .15) * Math.max(0, 14 - y) * .067;
    const flutter = Math.sin(phase - 1.6);
    bend(vine, 0, 0, lean);
    bend(leaf, 8, 10, j => lean(10) + j * .29 * flutter);
    bend(sprout, 1, 2, j => lean(4) + (3 - j) * .26 * flutter);
    return canvas;
  };
})();
return bramble_8bit;
},
function(){
const puddle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#53aced", d: "#7ed4fa", n: "#bbf9ff", W: "#fffef9",
    b: "#3285c7"
  };
  const water = [
    ".........ccccc...",
    "....cccdddnWWcc..",
    "...cWWddddddddc..",
    ".ccndddddddddddcc",
    "cdWWddddddddddddc",
    "cddddddddddddddcc",
    ".ccddddddddccccc.",
    "..bcccccccb......",
    ".....bbbb........"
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
    paint(water, 0, 4);
    for (const delay of [0, 12]) {
      const age = (t + 17 - delay + 48) % 48;
      if (age >= 31) continue;
      const rx = .55 + age * .153, ry = .4 + age * .064;
      for (let i = 0; i < 32; i++) {
        const a = Math.PI * i / 16;
        if (age > 20 && Math.cos(a * 3 + delay) < (age - 26) * .19) continue;
        const x = 8 + Math.round(rx * Math.cos(a));
        const y = 8 + Math.round(ry * Math.sin(a));
        dot(x, y, age > 25 ? "n" : i < 16 || i > 25 ? "W" : "c");
      }
    }
    return canvas;
  };
})();
return puddle_8bit;
},
function(){
const wave_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#16dabd", Z: "#008ba8", d: "#39d9ff", n: "#9af5ff",
    c: "#1095ee", b: "#0b61bb", W: "#fffef9", a: "#153b84"
  };
  const surf = [
    ".........XXXX....",
    ".......XXXXZZ....",
    "......XXXXZ......",
    ".....XXXXZ.......",
    ".....XddZZ.......",
    "....XXddZZ.......",
    "...XXdddZZ.......",
    "..XXddddZZZ......",
    ".XXddnndZZZZ.....",
    "XnnddddcZZZZZ....",
    "bcccccbbbbbbbbW..",
    "abbbbaaaaabbbbbb.",
    ".aaaa.....aaaaaaa"
  ];
  const crest = [
    "......WWW...",
    "....WWWWWW..",
    "..WWWWnWWWW.",
    ".WWWnnnddnWW",
    ".Wnnndd...nW",
    "Wnndd.......",
    "ndd........."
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
    const phase = t * Math.PI / 24;
    const surge = Math.cos(phase), reach = Math.sin(phase);
    bend(surf, 0, 3, j => reach * Math.max(0, 9 - j) * .12);
    const rise = -Math.round(.85 * surge);
    bend(crest, 4, 1 + rise, j => reach * (9 - j) * .11);
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 8) % 24;
      const x = 13 - i + Math.round(.94 * Math.sin(phase + i) + age * .056);
      const y = 5 + Math.round(age * age * .013);
      if (age < 4) continue;
      if (age >= 6 && age < 19) dot(x, y + 1, "n");
      dot(x, y, "W");
    }
    for (let i = 0; i < 5; i++) {
      const y = 13 + Math.round(Math.sin(phase * 2 + i) * .75);
      dot(2 + 3 * i, y, i % 2 ? "W" : "n", 2);
    }
    return canvas;
  };
})();
return wave_8bit;
},
function(){
const whirlpool_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1095ee", d: "#39d9ff", b: "#0b61bb", a: "#153b84",
    K: "#162245", W: "#fffef9", n: "#9af5ff"
  };
  const eddy = [
    "......ccccc......",
    "...ccddddddccc...",
    "..cddcccccccccc..",
    ".cddcbbbbbbbcccc.",
    "cddcbbbbaaabbbccc",
    "cdcbbbaaKKaaabbbc",
    "cccbbaaKKKaabbbcc",
    ".cccbbbbaaabbbbc.",
    "..cccbbbbbbbbbc..",
    "....cccbbbbbcc...",
    "......bbbbb......"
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
    paint(eddy, 0, 3);
    const phase = t * Math.PI / 24;
    for (let i = 0; i < 3; i++) {
      const start = phase + i * Math.PI * 2 / 3;
      for (let j = 0; j < 31; j++) {
        const a = start + j * .167;
        const r = 7 - j * .167;
        const x = 8 + Math.round(r * Math.cos(a));
        const y = 8 + Math.round(.56 * r * Math.sin(a));
        const ink = j < 6 ? "W" : j < 12 ? "n" : j < 19 ? "d" : j < 25 ? "c" : "b";
        dot(x, y, ink);
        if (j === 8 || j === 16) dot(x, y - 1, j === 8 ? "W" : "n");
      }
      dot(8 + Math.round(6.8 * Math.cos(start - .4)), 8 + Math.round(3.8 * Math.sin(start - .4)), "W");
    }
    return canvas;
  };
})();
return whirlpool_8bit;
},
function(){
const tornado_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acc8de", S: "#789bc0", B: "#4f6186", W: "#fffef9",
    C: "#e0f8ff"
  };
  const wind = [
    "....AAAAAAA....",
    "..AASSSSSSSAA..",
    ".ASSSBBBBBSSSA.",
    "AASBBBBBBBBBSSA",
    "SAASSSSSSSSSSAB",
    ".BBAAAAAAAAASB.",
    "..BSSSSSSSSSB..",
    "..AASSSSSSSSB..",
    "...BAAAAAASB...",
    "....BSSSSSB....",
    "....AASSSB.....",
    ".....BSAAB.....",
    ".....BSSB......",
    ".....ASB.......",
    "......AB.......",
    "......B........",
    "......B........"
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
    const phase = t * Math.PI / 24;
    const lean = y => .64 * Math.sin(phase * 2 - y * .48) + Math.cos(phase - y * .45) * y / 12;
    bend(wind, 1, 0, lean);
    for (const [x, y, width, depth] of [[8, 3, 6, 2], [8, 6, 4, 2], [8, 8, 3, 1], [7, 10, 2, 1], [7, 12, 1, 1]]) {
      const a = 3 * phase + 1.23 * y;
      for (let j = 0; j < 11; j++) {
        const u = a - j * .15;
        if (Math.sin(u) < 0) continue;
        const py = y + Math.round(depth * Math.sin(u));
        const px = x + Math.round(lean(py)) + Math.round(width * Math.cos(u));
        dot(px, py, j < 5 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return tornado_8bit;
},
function(){
const splash_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#39d9ff", n: "#9af5ff", c: "#1095ee", W: "#fffef9",
    b: "#0b61bb"
  };
  const crown = [
    "................d",
    "d...n......d...nd",
    "dn..dn.....dn..d.",
    ".dd.ddc...ndd.nd.",
    "..nd.ddc..cd.ndc.",
    "..cWncdcccdcnWc..",
    "...ddnndcdnndd...",
    "....cdddddddc....",
    "...ccccccccccc...",
    "..ccbbbbbbbbbcc.."
  ];
  const foam = [
    "..n...nnn...n.",
    "nnWWnddddnWWnn",
    ".bccccccccccb.",
    "...bbbbbbbb..."
  ];
  const bead = [
    ".W",
    "nd",
    ".d"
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
    const t = frame % 36;
    const u = (t + 11) % 36;
    const height = .2 + .8 * pulse(u, 0, 7, 10, 24);
    const width = .8 + .2 * pulse(u, 0, 6, 14, 29);
    stretch(crown, 8, 9, width, height, 8, 13);
    for (const [x, y, lag, size] of [[2, 3, 0, 1], [5, 4, 3, .68], [7, 2, 5, .57], [11, 3, 2, .77], [14, 3, 0, .87], [3, 7, 6, .53], [13, 5, 7, .61]]) {
      const age = (u - lag) / 25;
      if (age < .1 || age > 1) continue;
      const px = Math.round(x + (age - .5) * (x - 8) * .33);
      const py = 13 - Math.round(4 * age * (1 - age) * (13 - y));
      const s = size * (.7 + Math.sin(age * Math.PI) * .32);
      stretch(bead, 1, 1, s, s, px, py);
    }
    const wash = pulse(u, 13, 22, 25, 35);
    stretch(foam, 7, 2, .95 + .25 * wash, 1 - .36 * wash, 8, 14);
    return canvas;
  };
})();
return splash_8bit;
}
]);
