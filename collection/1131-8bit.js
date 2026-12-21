window.pixelBatch("1131-8bit",[
function(){
const spinach_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#136539", U: "#2b9d36", L: "#87d344", R: "#df5366",
    P: "#ffadb1", M: "#972648"
  };
  const west = [
    ".NNN...",
    "NUUUN..",
    "NUUUNN.",
    "NLUUNN.",
    ".NLUUN.",
    ".NNLUN.",
    "..NNLU.",
    "....NL.",
    ".....L.",
    "......L"
  ];
  const east = [
    ".....NNN.",
    "....NLLUN",
    "...NUUUUN",
    "..NUULUNN",
    "..NULUNN.",
    "..NLUNN..",
    "..LU.....",
    ".LU......",
    "LU.......",
    "L........"
  ];
  const north = [
    "..NNN..",
    ".NLUUN.",
    "NLUUUNN",
    "NUULUNN",
    "NUULUNN",
    ".NNLUN.",
    ".NNLU..",
    "..NLU..",
    "..UL...",
    "..UL...",
    "..UL...",
    "..UL..."
  ];
  const front = [
    "...UUUU.",
    "..NULUUN",
    ".NULUUNN",
    ".NLUNNN.",
    ".LNN....",
    "L......."
  ];
  const base = [
    "LULUL",
    ".LUL.",
    ".URR.",
    "..RP.",
    "..M.."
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    [west, east, north, front].forEach((leaf, i) => {
      const angle = .1 * Math.sin(phase - i * .58);
      const x = [1, 7, 5, 8][i], y = [3, 2, 0, 8][i];
      bend(leaf, x, y, j => (12 - y - j) * angle);
    });
    paint(base, 5, 12);
    return canvas;
  };
})();
return spinach_8bit;
},
function(){
const chili_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#18733a", U: "#39ad32", R: "#ff3022", P: "#ff8370",
    E: "#c61427", W: "#fffefd"
  };
  const stem = [
    "NN.....",
    ".NU....",
    "..NUU..",
    "..UNNUU",
    ".NUUUNN",
    ".NUNN..",
    "..N...."
  ];
  const pod = [
    "..RRRR.........",
    ".RRPPPR........",
    "RRRRRRPR.......",
    "RRRRRRRPR......",
    "ERRRRRRRR......",
    ".ERRRRRRPR.....",
    "..EERRRRRR.....",
    "...EERRRRRR....",
    "....EERRRRRR...",
    "......EERRRRR..",
    "........EERRR..",
    "..........EERR."
  ];
  const glint = [
    "WW",
    ".W"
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
    const snap = Math.sin(t * Math.PI / 3) * pulse(t, 0, 5, 9, 21);
    bend(pod, 2, 3, j => Math.max(0, j - 6) * snap * .23);
    paint(stem, 0, 1);
    const trail = pulse(t, 10, 24, 24.5, 40);
    paint(glint, 6 + Math.round(trail), 5 + Math.round(1.45 * trail));
    if (t >= 23 && t < 33) dot(10, 8 + Math.round((t - 23) * .29), "P", 2);
    return canvas;
  };
})();
return chili_8bit;
},
function(){
const coconut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", W: "#fffefb", A: "#c3bacd", C: "#ede7f2",
    J: "#9c4926", H: "#703422"
  };
  const shell = [
    "......OOOOO......",
    "...OOWWWWWWWOO...",
    "..OWWWWWWWWWWWO..",
    ".OWWWAAACCCWWWWO.",
    "JWWWAACCCCCCCWWWJ",
    "JWWWWCCCCCCCWWWWJ",
    "JOWWWWWWWWWWWWWOJ",
    "HJOOWWWWWWWWWOOJH",
    "HJJJOOOOOOOOOJJJH",
    ".HOJJJJJJHJJJJHH.",
    ".HJJJOJJJHJJHJHH.",
    "..HHJJHJHHJHHHH..",
    "....HHHHHHHHH....",
    "......HHHHH......"
  ];
  const gleam = [
    ".WWW",
    "WW.."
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
    const rock = Math.sin(t * Math.PI / 30);
    shell.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const shift = Math.round((x - 8) * .1 * rock);
        dot(x, 1 + j + shift, row[x]);
      }
    });
    paint(gleam, 6 + Math.round(rock), 4 - Math.round(.68 * rock));
    return canvas;
  };
})();
return coconut_8bit;
},
function(){
const mango_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", R: "#f13422", T: "#ff9128", G: "#ffd132",
    W: "#fffefb", I: "#ffd18b", F: "#fff3bc"
  };
  const fruit = [
    "......N........",
    "......NN.......",
    "....RRRRRRR....",
    "...RRRRRRRRRR..",
    "..RRRRRRRRRTRR.",
    ".RRRRRRRRTTTTT.",
    ".RRRRRTTTTTGGT.",
    "RRRRTTTTGGGGGGT",
    "RRRTTTGGGGGGGGT",
    "RRTTGGGGGGGGGGT",
    "TTGGGGGGGGGGGT.",
    "TGGGGGGGGGGGGT.",
    ".TGGGGGGGGGGT..",
    ".TGGGGGGGGGT...",
    "..TGGGGGGG.....",
    "...TGGGG.......",
    "....TT........."
  ];
  const shine = [
    ".WW",
    "WI.",
    "I.."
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
    const roll = Math.sin(t * Math.PI / 24);
    paint(fruit, 1, 0);
    paint(shine, 4 + Math.round(roll * .8), 5 + Math.round(1 - Math.cos(t * Math.PI / 24)));
    const sparkle = pulse(t, 15, 20, 21, 26);
    if (sparkle > .7) spark(9, 12, "F");
    else if (sparkle) dot(9, 12, "F");
    return canvas;
  };
})();
return mango_8bit;
},
function(){
const chestnut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#bc501b", J: "#913017", T: "#e79244", I: "#ffc773",
    W: "#fffefb"
  };
  const nut = [
    ".......O.......",
    "......OO.......",
    ".....OOOJ......",
    "....OOOOOJJ....",
    "...OOOOOOJJJ...",
    "..OOOOOOOOJJJ..",
    ".OOOOOOOOOOJJJ.",
    ".OOOOOOOOOOJJJ.",
    "OOOOOOOOOOOJJJJ",
    "OOOOOOOOOOOJJJJ",
    "OOOOOOOOOOJJJJJ",
    "JOOOOTOJJJTJJJJ",
    "JOTTTTTTTTTTTJJ",
    ".TTITTTTITTTTT.",
    ".TTTTTITTTTTTT.",
    "..TTTTTTTTTTT..",
    "....TTTTTTT...."
  ];
  const glint = [
    ".IW",
    "WW.",
    "W.."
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
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    const lean = j => (13 - j) * .085 * sway;
    bend(nut, 1, 0, lean);
    bend(glint, 4, 5 + Math.round(.63 * (1 - Math.cos(t * Math.PI / 28))), j => lean(j + 5) - sway * 1.42);
    return canvas;
  };
})();
return chestnut_8bit;
},
function(){
const peanut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#da8e40", T: "#f6b95a", I: "#ffdb8b", J: "#b26428"
  };
  const shell = [
    ".........OTTT..",
    "........TIIITT.",
    ".......TIIOIIIT",
    ".......TIOTTOTT",
    "......TOITTIOTO",
    "....TTITOIITTOO",
    "..TIIITTTOOTOJ.",
    ".TIOIITOTOOO...",
    "TIOITOITOO.....",
    "TIIOTTOTT......",
    "TOTTOTOJ.......",
    "OTOTTOO........",
    ".OTOOJ.........",
    "..JJJ.........."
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
    const roll = pulse(t, 3, 8, 9, 14) - .8 * pulse(t, 14, 19, 20, 26);
    const lift = Math.round(.86 * Math.abs(roll));
    shell.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const y = 2 + j + Math.round((x - 7) * .12 * roll) - lift;
        dot(1 + x + Math.round(roll), y, row[x]);
      }
    });
    return canvas;
  };
})();
return peanut_8bit;
},
function(){
const friedegg_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ff9621", I: "#ffd18b", W: "#fffef8", C: "#eee5dc",
    Y: "#ffe138", G: "#ffbe06"
  };
  const white = [
    "........TIWW.....",
    "......IWWWWWW....",
    "...WWWWWWWWWWI...",
    "..WWWWWWWWWWWWW..",
    ".IWWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWI.",
    ".WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWCI",
    "IWWWWWWWWWWWWWCT.",
    ".TCCCCWWWWWWWWI..",
    "..TTTICCCCCCI....",
    ".......TITT......"
  ];
  const yolk = [
    "..YYYY..",
    ".YYWWGG.",
    "GYWWGGGG",
    "GGGGGGGG",
    "GGGGGGGT",
    ".TGGGGT.",
    "..TTTT.."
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
    const t = frame % 40;
    const jiggle = Math.sin(t * Math.PI / 4) * pulse(t, 1, 4, 6, 23);
    paint(white, 0, 2);
    stretch(yolk, 4, 6, 1 + jiggle * .12, 1 - jiggle * .16, 8 + Math.round(jiggle), 11);
    return canvas;
  };
})();
return friedegg_8bit;
},
function(){
const sausage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#d94020", P: "#ff8550", J: "#881e1a", E: "#ac2a1b",
    I: "#ffd18b"
  };
  const sausage = [
    "......RRRRR......",
    "....RRPPRPRRR....",
    "...RRJRRJRRJRR...",
    "..RRJRRJRRJRRRR..",
    ".RRRRRRRRRRRRRRR.",
    ".RRRREEEEEERRRRR.",
    ".RREE.....EEERRR.",
    "..EE.........EE..",
    ".RR...........RR.",
    "RR.............RR"
  ];
  const gleam = [
    "..I",
    "II."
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
    const puff = pulse(t, 2, 11, 13, 26) + .55 * pulse(t, 27, 33, 34, 44);
    function arc(rows, left, top) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = left + i;
          const bow = Math.max(0, 1 - ((x - 8) / 7) ** 2);
          dot(x, top + j - Math.round(bow * puff * 1.45), row[i]);
        }
      });
    }
    arc(sausage, 0, 4);
    arc(gleam, 2 + Math.round(puff), 6);
    return canvas;
  };
})();
return sausage_8bit;
},
function(){
const salmonfillet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff9163", F: "#fff4da", I: "#ffd2a8", R: "#ff6243",
    A: "#abc2df", S: "#778bb2", W: "#fffef9", C: "#daefff"
  };
  const fillet = [
    "....PPPPP........",
    "..PPFIIRPPPPP....",
    ".PPFIRRIIRRIPPP..",
    "PRFIRRIRRIRRIIIP.",
    "RIRRRIIRRIRRIRRRP",
    "RRRRIIRRIIRRRIRRA",
    "RIRRIRRRIRRRIIRAA",
    "SARRRRRRRRRAAAASS",
    ".SSAAAAAAAASSSS..",
    "...SSSSSSSS......"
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
    paint(fillet, 0, 3);
    const sweep = Math.round(t * .6) - 1;
    fillet.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const d = x + Math.round(j / 2) - sweep;
        if (d < 0 || d > 1 || !"SA".includes(row[x])) continue;
        dot(x, 3 + j, d === 0 ? "W" : "C");
      }
    });
    const glint = pulse(t, 23, 27, 28, 33);
    if (glint > .65) spark(12, 6);
    else if (glint) dot(12, 6, "W");
    return canvas;
  };
})();
return salmonfillet_8bit;
},
function(){
const drumstick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f97017", G: "#ffa52a", J: "#9e2b16", O: "#d34a14",
    W: "#fffefb", C: "#eae1d6", F: "#fff3bc"
  };
  const roast = [
    ".........TTTT....",
    ".......TTGGGTTT..",
    "......TTGGGGGTTT.",
    ".....TTGGGTTTTTTJ",
    ".....TTTTTTTTTTOJ",
    "....TTTTTTTTTTOOJ",
    "....OTTTTTTTOOOOJ",
    "...OOTTTTTOOOOOJ.",
    "...OOOOOOOOOOJJ..",
    "...JOOOOOOOJJ....",
    "...WJJJJJJ.......",
    ".WWWC............",
    "WWWW.............",
    "WWC..............",
    ".CWW.............",
    "..CC............."
  ];
  const shine = [
    ".FFF",
    "WW.."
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
    const bounce = Math.max(0, 1 - ((t - 15) / 6) ** 2);
    const y = -Math.round(bounce);
    paint(roast, 0, 1 + y);
    const shift = Math.round(.84 * Math.sin(t * Math.PI / 24));
    paint(shine, 8 + shift, 3 + y + Math.abs(shift));
    return canvas;
  };
})();
return drumstick_8bit;
}
]);
