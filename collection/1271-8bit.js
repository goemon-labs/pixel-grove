window.pixelBatch("1271-8bit",[
function(){
const watermelon_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#177039", U: "#3ea638", V: "#113e32", L: "#75d631",
    Y: "#b8ee53", W: "#fffefd"
  };
  const vine = [
    "..NNN.",
    ".NU..N",
    ".NU...",
    "VVV..."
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
    const t = frame % 72;
    const roll = Math.sin(t * Math.PI / 36);
    const dx = Math.round(.82 * roll), shift = Math.round(1.28 * roll);
    for (let j = 0; j < 14; j++) {
      const height = (j - 6.5) / 7;
      const radius = 7.6 * Math.sqrt(1 - height * height);
      for (let i = -7; i <= 7; i++) {
        if (Math.abs(i) > radius) continue;
        const u = Math.max(-1, Math.min(1, (i + height * shift) / radius));
        const theta = Math.asin(u) - .17 * roll;
        const stripe = Math.cos(10 * theta + .24 * Math.sin(j * 2.1 + u * 3));
        const dark = Math.abs(u) > .96 || stripe > .23;
        const shade = i * .48 + j > 10;
        dot(i + 8 + dx, j + 3, dark ? shade ? "V" : "N" : shade ? "U" : "L");
      }
    }
    const tip = Math.sin((t - 5) * Math.PI / 36);
    bend(vine, 7 + dx + shift, 0, j => (3 - j) * tip * .29);
    dot(4 + dx, 7, "Y", 2);
    dot(5 + dx, 6, "W");
    return canvas;
  };
})();
return watermelon_plain_8bit;
},
function(){
const blueberry_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#758be0", h: "#6168c6", A: "#94adff", W: "#fffefd",
    C: "#c7e8ff", b: "#504dc0", g: "#3e3687", f: "#291442",
    a: "#2f2059"
  };
  const berry = [
    ".....SSSSS.....",
    "...SSSSSSSSS...",
    "..SSSSSSSSSSh..",
    ".SSSSSSSSSSShh.",
    ".SAWWSSSSSShhh.",
    "hSACSSSSSSShhhb",
    "hSSSSSSSSShhhbb",
    "hhSSSSSSShhhbbb",
    "bhhhSSShhhhhbbg",
    "bbhhhhhhhhhbbbg",
    ".bbhhhhhbbbbbg.",
    ".bbbbbbbbbbbgg.",
    "..gbbbbbbbbgg..",
    "...ggggggggg...",
    ".....ggggg....."
  ];
  const calyx = [
    "...f....",
    "..hfa..h",
    "faaagga.",
    ".hfffa..",
    ".af..af."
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
    const jump = Math.max(0, 1 - ((t - 17) / 8) ** 2);
    const squash = pulse(t, 3, 7, 7, 10) + pulse(t, 24, 26, 27, 32);
    const sx = 1 + .11 * squash, sy = 1 - .1 * squash;
    const y = 17 - Math.round(jump * 1.56);
    stretch(berry, 7, 15, sx, sy, 8, y);
    const turn = 2 * pulse(t, 9, 18, 18, 26) - 2 * pulse(t, 26, 31, 32, 43);
    stretch(calyx, 3, 14, sx, sy, 9 + Math.round(turn * .56), y);
    return canvas;
  };
})();
return blueberry_plain_8bit;
},
function(){
const fig_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#8a9d35", O: "#a27644", r: "#ae4260", p: "#c66e80",
    m: "#63214c", g: "#862c50", t: "#fac89b", f: "#44203f",
    L: "#c0c73e"
  };
  const fruit = [
    ".....UUU.......",
    ".....UOOO......",
    ".....OrOO......",
    "....prmrmg.....",
    "...gprmrrmg....",
    "..rprmrrrpmg...",
    ".grprmrrrprmg..",
    ".gprrmrrrprmgm.",
    "gprrrmrrrrrmgmm",
    "grrrrmrrrrrmgmm",
    "mgrrrrmrrrmgmmm",
    ".mgrrrmrrrmgmm.",
    "..mmggmrrgmmm..",
    "...mmmmtmmmm...",
    ".....mmfmm....."
  ];
  const stem = [
    ".LU..",
    ".LU..",
    "..LU.",
    "..UUU"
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
    const a = t * Math.PI / 28;
    const dx = Math.sin(a);
    bend(fruit, 1, 2, j => .85 * dx * Math.max(0, 1 - j / 12));
    bend(stem, 4, 0, j => .85 * dx + Math.sin(a - .6) * (3 - j) * .24);
    return canvas;
  };
})();
return fig_8bit;
},
function(){
const plum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    r: "#ba1839", T: "#ff9e33", R: "#f23336", O: "#fa5c30",
    P: "#ff7761", E: "#881337", J: "#ae4621", H: "#792e22",
    W: "#fffefb"
  };
  const skin = [
    "....rTTTTTT....",
    "..rROTTTTTTRr..",
    ".rROOOOOOOORRr.",
    ".RROOOOOORRRRr.",
    "RRPPRRRRRRRRRRr",
    "RRPPPRRRRRRRRRr",
    "RRRPRRRRRRRRRrr",
    "rRRRRRRRRRRRrrE",
    "rRRRRRRRRRRrrrE",
    ".rRRRRRRRRrrrE.",
    ".rrRRRRRRrrrEE.",
    "..ErrrrrrrrEE..",
    "...EErrrrEEE...",
    ".....EEEEE....."
  ];
  const fold = [
    "...E",
    "..E.",
    ".E..",
    ".E..",
    "PE..",
    "E...",
    "E...",
    "E...",
    ".r..",
    ".r..",
    "..r."
  ];
  const twig = [
    "..J",
    ".J.",
    "JH.",
    "H.."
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
    const phase = Math.sin(t * Math.PI / 28);
    const dx = Math.round(.86 * phase);
    paint(skin, 1 + dx, 3);
    bend(fold, 7 + dx, 4, j => phase * (1.32 - Math.abs(j - 4) * .16));
    paint(twig, 8 + dx * 2, 0);
    dot(4 + Math.round(phase), 7, "W", 2);
    dot(4 + Math.round(phase), 8, "W");
    return canvas;
  };
})();
return plum_8bit;
},
function(){
const lettuce_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#d5f462", L: "#98df3e", F: "#fff9ad", U: "#57ba27",
    I: "#ddd676", N: "#278d2e"
  };
  const heart = [
    "......YYY......",
    "....LYYYYYLL...",
    "..LLLYYFFYYLL..",
    ".LLYYYYYYYYLLL.",
    "LLLYYYYYYYYYLLU",
    "ULYYYYYYYYYLLLU",
    "ULYYYYYYYYYLLUU",
    "UUUYYYYYYYYLLUU",
    "UULLLYYYYYLLUUU",
    ".UULLYYYYYLLUU.",
    ".UUULLYYYYLUUU.",
    "..UULLLLLLUUL..",
    "...UULLLLUUU...",
    "....UUIIIUU....",
    ".....IFFFI.....",
    "......FFF......"
  ];
  const right = [
    "......LL.",
    "....LLLLU",
    "...LLUUNU",
    "..ULLUUUN",
    "..ULLLUN.",
    ".UULLUNN.",
    "ULYLUUN..",
    "LYLUN....",
    "YLUU.....",
    "LUU......",
    "UU......."
  ];
  const left = [
    ".LLL.......",
    "LLLLUU.....",
    "UNYLLLU....",
    "NUUUULL....",
    ".NUULLLY...",
    ".UNLLLYYU..",
    "NUUULYYLU..",
    ".NUUULYLLN.",
    "...NNUULYUN",
    "....NUUULYN",
    "......NNUU."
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
    const a = t * Math.PI / 32;
    paint(heart, 1, 0);
    bend(right, 7, 4, j => Math.sin(a * 2 - 1) * (10 - j) * .078);
    bend(left, 1, 4, j => Math.sin(a * 2 + .7) * (10 - j) * .084);
    return canvas;
  };
})();
return lettuce_8bit;
},
function(){
const asparagus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#5ba732", L: "#9ed146", N: "#348331", Y: "#f1fb80",
    F: "#fff2ce", B: "#6e4972"
  };
  const stem = [
    ".........ULUN",
    "........LLUNN",
    ".......NLUNN.",
    "......ULLUN..",
    ".....ULUNN...",
    "....LLNNN....",
    "...NLUNN.....",
    "..ULLUN......",
    ".LLUNN.......",
    "YLLNN........",
    "FYYN.........",
    ".YN.........."
  ];
  const tip = [
    ".....L.",
    "...LLUB",
    "..LUNNB",
    ".LUNUBN",
    "LUNUNN.",
    "NULUN..",
    ".NUN..."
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
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    bend(stem, 0, 5, j => .82 * Math.sin(phase) * Math.max(0, (11 - j) / 10));
    bend(tip, 9, 0, j => .76 * Math.sin(phase) + (6 - j) * Math.sin(phase - .7) / 8);
    return canvas;
  };
})();
return asparagus_8bit;
},
function(){
const okra_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#369833", L: "#79c439", N: "#1a7231", I: "#ddd97d",
    Y: "#aed94a"
  };
  const pod = [
    "..............U",
    "............LUU",
    "...........LUUN",
    ".........LLUUN.",
    ".......LLLUUUN.",
    "......LLUUUUN..",
    ".....LLUUUUN...",
    "...LLLUUUUNN...",
    "..UULLUUUNN....",
    ".LLUULUUNN.....",
    ".LLLLUUNN......",
    "..LUNUNN.......",
    ".LLUUN.........",
    "LLUUN..........",
    "IIN............"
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
    const turn = Math.sin(t * Math.PI / 30);
    const shift = Math.round(.87 * turn);
    paint(pod, 1 + shift, 1 + shift);
    for (let i = 0; i < 11; i++) {
      const delta = Math.round(.73 * turn * (11 - i) / 10);
      const x = 4 + i + delta, y = 12 - i + delta;
      dot(x + shift, y + shift, i < 3 ? "N" : "Y");
      if (i < 9) dot(x + shift, y + shift + 1, "L");
    }
    dot(2 + shift, 14 + shift + Math.round(.65 * turn), "I", 2);
    return canvas;
  };
})();
return okra_8bit;
},
function(){
const shiitake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#a9542e", T: "#ce7635", I: "#ffc477", J: "#803624",
    H: "#582323", F: "#fff0c3"
  };
  const top = [
    "......OOOOO......",
    "....OTTTTOOOO....",
    "..OTTIITOOOOOOO..",
    ".OTTTTOOOOOOOOOJ.",
    ".OOTOOOOOOJJJJJJJ",
    "OOOOOOOOOJJHHHHHJ",
    "OOOOOOJJJHH......",
    "JJJJJJHH.........",
    ".HHHH............"
  ];
  const gills = [
    ".....IIIIIIIIII.",
    "..IIIIFFFFFFFFFI",
    ".ITFFFFFFFFFFITI",
    "IITTFTFTFTFTFTTO",
    ".TTOFOTOTITOTTO.",
    "...OOOIIIOOO...."
  ];
  const stem = [
    ".FFI..",
    "FFIII.",
    "FFIII.",
    ".FFII.",
    ".FFIII",
    ".FFIII",
    ".IIIII",
    "..III."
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
    const y = Math.round(.84 * Math.sin(t * Math.PI / 24));
    paint(gills, 1, 6);
    paint(stem, 6, 9);
    paint(top, 0, 1 + y);
    return canvas;
  };
})();
return shiitake_8bit;
},
function(){
const bagel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffab43", I: "#ffca76", F: "#ffeaad", T: "#ef872c",
    O: "#da611b", J: "#ae4621"
  };
  const dough = [
    ".....GGGGG.....",
    "...GGIIIIIGG...",
    "..GIIFGGGGGTT..",
    ".GIIGGGGGGGTTO.",
    ".GIGGOJJJOGTTO.",
    "GIGGGO...JGTTTO",
    "IIGGGJ...JTTTTO",
    "ITGGGGGGGTTTTOO",
    ".TTGGGGGTTTTOO.",
    ".ITTGTTTTOTTOO.",
    "..IITTTTTOOOO..",
    "...IIIIIIIOO...",
    ".....JJJJJ....."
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
    const t = frame % 44;
    const squash = pulse(t, 4, 12, 14, 20) - .4 * pulse(t, 20, 24, 25, 30) + .18 * pulse(t, 30, 33, 34, 38);
    stretch(dough, 7, 13, 1 + .103 * squash, 1 - .13 * squash, 8, 15);
    return canvas;
  };
})();
return bagel_8bit;
},
function(){
const ham_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#dc632a", O: "#bd421b", J: "#982c1d", F: "#ffefcc",
    u: "#ffbdba", p: "#ff94a3", P: "#fe6e7a", R: "#cc3954"
  };
  const skin = [
    "....TTTT.......",
    "..TTTTTTTT.....",
    ".TTTTTTTTTTT...",
    ".TTTTTTTTTTTOO.",
    "OTTTTTTTTTTTTO.",
    "OTTTTTTTOOOOOOO",
    "OOTTOOOOOOOOOOO",
    "OOOOOOOOOOOOOOO",
    "JOOOOOOOOOOOOOJ",
    ".JOOOOOOOOOOOJJ",
    "..JJOOOOOOOJJJ.",
    "....JJJJJJJJJ..",
    ".......JJJJ...."
  ];
  const cut = [
    "...FFFFF...",
    "..FuuuuuF..",
    ".FuuuppppF.",
    "FuppppppppF",
    "FuppppppppF",
    "FpppppppPPF",
    "FpppppppPPF",
    ".FpppppPPF.",
    ".FPppPPPPF.",
    "..FPPPPPF..",
    "...FFFFF..."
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
    const roll = Math.sin(t * Math.PI / 28) * .32;
    const dx = Math.round(-roll * 2.48), dy = Math.round(roll * 3.38);
    skin.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        if (ink === ".") continue;
        const u = i + j * .5;
        const v = 5 * Math.asin(Math.max(-1, Math.min(1, (j - i * .5 - 3) / 6))) + 5 * roll;
        if (Math.min(Math.abs(Math.sin((u + v) * .84)), Math.abs(Math.sin((u - v) * .84))) < .26) {
          ink = ink === "T" ? "O" : "J";
        }
        dot(1 + i + dx, 1 + j + dy, ink);
      }
    });
    paint(cut, 5 + dx, 4 + dy);
    for (const [u, v, ink] of [[-2,-2,"F"], [1,-3,"u"], [1,1,"P"], [-3,1,"u"], [0,3,"u"], [3,-2,"R"]]) {
      const x = 10 + dx + Math.round(u * Math.cos(roll) - v * Math.sin(roll));
      const y = 9 + dy + Math.round(u * Math.sin(roll) + v * Math.cos(roll));
      dot(x, y, ink);
    }
    return canvas;
  };
})();
return ham_8bit;
}
]);
