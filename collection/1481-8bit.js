window.pixelBatch("1481-8bit",[
function(){
const turnip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#eceaCE", W: "#fffef3", z: "#f3ffb1", U: "#39ad32",
    L: "#97d638", Y: "#def36c", N: "#18733a"
  };
  const tip = [
    "CC...",
    ".CW..",
    "..CCC"
  ];
  const root = [
    "....zzzzz....",
    "..zWWWWWWWz..",
    ".CWWWWWWWWWC.",
    "CWWWWWWWWWWWC",
    "CWWWWWWWWWWWC",
    "CWWWWWWWWWWCC",
    ".CWWWWWWWWCC.",
    "..CCWWWWWCC..",
    "....CCCCC...."
  ];
  const left = [
    ".UU....",
    "ULLUU..",
    "UULLLU.",
    ".NNUUYY",
    ".....UY"
  ];
  const right = [
    "....UUU.",
    "...ULLLU",
    "..ULYNN.",
    ".YLUN...",
    "YN......"
  ];
  const center = [
    ".UU.",
    "ULLL",
    "ULLU",
    "ULYU",
    ".NY.",
    "..Y.",
    "..Y."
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    bend(tip, 7, 14, j => j * Math.sin(a + 1) * .43);
    paint(root, 2, 6);
    bend(right, 8, 2, j => (5 - j) * .18 * Math.sin(a - .92));
    bend(left, 1, 2, j => (5 - j) * .18 * Math.sin(a + .92));
    bend(center, 6, 0, j => (6 - j) * .14 * Math.sin(a));
    return canvas;
  };
})();
return turnip_8bit;
},
function(){
const chinesecabbage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#97d638", U: "#39ad32", Y: "#def36c", W: "#fffef3",
    C: "#eceaCE", A: "#cbc5a6", N: "#18733a"
  };
  const heart = [
    "....LUUL....",
    "..LUUULULL..",
    ".UULYLULYLU.",
    ".ULYYLLYYLLU",
    "ULLLLYLLYYLU",
    "ULYYLYYLYLLU",
    "ULLLYYYYYLLU",
    "ULYYYYYYYLLU",
    "ULYYYYYYYYLU",
    "ULYYYYYYYYLU",
    ".ULYYYYYYLU.",
    ".ULYYYYYYLU.",
    "..ULLYYLLU..",
    "..ULLLLLLU..",
    "...UUUUUU..."
  ];
  const left = [
    ".U.....",
    "ULU....",
    "ULUL...",
    "UWLUL..",
    "ULWLUL.",
    "ULWWCLL",
    ".UUWWCC",
    ".UUCWWC",
    "..UACWC",
    "..UCACC",
    "...UACC",
    "....UU."
  ];
  const right = [
    "....N.",
    "...NUN",
    "..ULUN",
    ".LLYLN",
    "UULYLN",
    "LLCLUN",
    "LCCUN.",
    "CCCUN.",
    "CCCUN.",
    "CCCN..",
    "CCN..."
  ];
  const front = [
    "...Y.L.",
    "..YYLL.",
    ".LYCLYL",
    "LLYCYYL",
    ".CCCACC",
    ".CWCCWC",
    ".CWWCWC",
    "CCWWCWC",
    "CCWWWWC",
    ".CWWWWC",
    "..CCCC."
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    paint(heart, 2, 0);
    const loosen = .5 - .5 * Math.cos(a);
    bend(left, 2, 4, j => Math.max(0, 10 - j) * -.115 * loosen);
    bend(right, 9, 5, j => Math.max(0, 10 - j) * .061 * (1 - Math.cos(a - .8)));
    paint(front, 5, 6);
    return canvas;
  };
})();
return chinesecabbage_8bit;
},
function(){
const cauliflower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#eceaCE", W: "#fffef3", F: "#fff9dd", I: "#ffd894",
    U: "#39ad32", N: "#18733a", L: "#97d638", Y: "#def36c"
  };
  const stem = [
    "CCCCCCC",
    "CWWWWCC",
    ".CWWWC.",
    ".CWWWC.",
    ".CWWWC.",
    ".CCCCC."
  ];
  const curds = [
    "......FF.......",
    "...FFWWFF.FF...",
    "..WWFFWWFIWWF..",
    ".FFFFIFFFIWFFI.",
    "FWWFIWWWFFFFWWF",
    "WWFFIWWFFIWWFFF",
    "FFFWWIFFWFFFIFF",
    ".IFWFFWFFWWFFI.",
    "..IFFIWWFFFII..",
    "...IIFFFFII....",
    ".....III......."
  ];
  const left = [
    ".U.......",
    "NLU......",
    "NULUU....",
    ".NLYLUN..",
    ".NULLYUN.",
    "..NNULLUN",
    "...NNNLUN",
    ".....NNNU"
  ];
  const right = [
    "........U",
    "......ULN",
    ".....ULLN",
    "...NULYLN",
    "..UULYUN.",
    ".ULLLUN..",
    "NLYLNN...",
    "ULNN.....",
    "UN......."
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
    const t = frame % 64;
    paint(stem, 5, 11);
    paint(curds, 1, 0);
    const open = pulse(t, 5, 23, 31, 53);
    bend(right, 7, 5, j => Math.max(0, 8 - j) * .142 * open);
    bend(left, 1, 6, j => Math.max(0, 7 - j) * -.15 * pulse(t, 11, 29, 37, 59));
    return canvas;
  };
})();
return cauliflower_8bit;
},
function(){
const bittermelon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#72d43c", U: "#2fa442", N: "#0b7838", Y: "#bfec65",
    z: "#cfffb6"
  };
  const stalk = [
    "...L",
    ".UUU",
    "UN..",
    "N..."
  ];
  const melon = [
    "...........NUU..",
    ".......LUULNLUN.",
    ".....UULNLLUUUN.",
    "....ULLUUNUULUNN",
    "...LLNLLLLUUNNU.",
    "..ULULUNLUUNUUN.",
    "..LNUULLUUNUNN..",
    ".ULULUNUULUUN...",
    ".LULNUULUNNN....",
    "ULUNLUUUNN......",
    ".LUULUNNN.......",
    "ULUNNNN.........",
    "LYNN............",
    "N..............."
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
    bend(stalk, 12, 1 + Math.round(.7 * Math.cos(a)), j => (3 - j) * Math.sin(a) * .26);
    melon.forEach((row, j) => {
      const y = j + 3;
      for (let x = 0; x < row.length; x++) {
        let ink = row[x];
        const d = Math.abs(x - y + 14 - t * .55);
        if (ink === "L" && d < 1.28) ink = "Y";
        else if (ink === "Y" && d < .74) ink = "z";
        dot(x, y, ink);
      }
    });
    return canvas;
  };
})();
return bittermelon_8bit;
},
function(){
const enoki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff6da", W: "#fffefd", I: "#ffda92", T: "#e9a656",
    O: "#c47e3b"
  };
  const cap = [
    ".F.",
    "WFF",
    ".I."
  ];
  const root = [
    "ITFIFTI",
    "TIIIIIT",
    "OTTTTTO",
    ".OOOOO."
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const stems = [[2, 3, 5], [14, 3, 11], [8, 0, 8], [5, 1, 7], [11, 1, 9],
                   [3, 7, 6], [13, 7, 10], [8, 5, 8]];
    stems.forEach(([x, top, base], i) => {
      const sway = Math.sin(a - i * .52);
      const tip = x + Math.round((i < 5 ? .82 : .62) * sway);
      line(base, 13, tip, top + 1, i < 5 ? "F" : "W");
      paint(cap, tip - 1, top);
    });
    paint(root, 5, 13);
    return canvas;
  };
})();
return enoki_8bit;
},
function(){
const raspberry_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff6789", R: "#f2184b", E: "#bc0b3c", M: "#8a1035",
    j: "#690f30", I: "#ffb5b6"
  };
  const fruit = [
    "......PRPR......",
    "...PRRERRERPR...",
    "..PRREEMMMERRR..",
    ".RRREjjjjjjMRPR.",
    ".PRREjjjjjjMRRE.",
    "PRRERPRREPRRERRP",
    "RRRPERRRPRRRRPRR",
    "REERREERRREERRRE",
    ".PRRERRRPRRERRR.",
    ".RRRPRRERREPRRE.",
    "..REERRRRPERRE..",
    "..RPRREERREPR...",
    "...RRERPRERRE...",
    "....RREERRRR....",
    ".....RRERR......"
  ];
  const berry = [
    ".PRR.",
    "RRRRE",
    ".ERE."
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
    const spring = pulse(t, 5, 11, 12, 20) - .5 * pulse(t, 20, 25, 26, 32);
    const scale = 1 - .068 * spring;
    const glow = 14 - t * .39;
    const height = Math.round(fruit.length * scale);
    for (let j = 0; j < height; j++) {
      const y = 15 - height + j;
      const row = fruit[Math.floor((j + .5) * fruit.length / height)];
      for (let x = 0; x < row.length; x++) {
        const highlight = row[x] === "P" && Math.abs(y - glow) < 1.2;
        dot(x, y, highlight ? "I" : row[x]);
      }
    }
    const bounce = Math.round(.81 * pulse(t, 9, 13, 14, 19));
    paint(berry, 5, 13 + bounce);
    return canvas;
  };
})();
return raspberry_8bit;
},
function(){
const dragonfruit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    r: "#f82364", p: "#ff6994", m: "#a90d42", L: "#91df38",
    U: "#39ad32", N: "#18733a"
  };
  const body = [
    ".....rrr.....",
    "...rrppprr...",
    "..rppppprrr..",
    ".rppprrrrrrr.",
    ".rpprrrrrrrr.",
    "rppprrrrrrrrm",
    "rpprrrrrrrrrm",
    "rprrrrrrrrrrm",
    "rrrrrrrrrrrrm",
    ".rrrrrrrrrrm.",
    ".rrrrrrrrrrm.",
    "..rrrrrrrrm..",
    "...mrrrrmm...",
    ".....mmm....."
  ];
  const top = [
    "....L....",
    "....LU...",
    "U..ULU..U",
    ".LUrNrULU",
    ".rUrrrUr.",
    "..mrrrm..",
    "....m...."
  ];
  const lower = [
    "L.........",
    "ULU......L",
    ".ULU...ULU",
    ".rUN..rNU.",
    "..m....m.."
  ];
  const left = [
    "L....",
    "UL...",
    ".ULU.",
    ".rNUr",
    "..mmm"
  ];
  const right = [
    "....L",
    "...LU",
    "..ULU",
    "rUNU.",
    ".rrm."
  ];
  const scale = [
    "..L..",
    ".LU..",
    "rUNU.",
    "mrrrm",
    ".mm.."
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
    const t = frame % 64;
    paint(body, 2, 3);
    const layers = [[lower, 5, 10, 1], [left, 1, 7, -1], [right, 11, 5, 1],
                    [scale, 6, 6, -1], [top, 4, 0, 1]];
    layers.forEach(([part, x, y, sign], i) => {
      const flick = pulse(t - i * 6, 3, 12, 15, 26);
      bend(part, x, y, j => (part.length - j - 1) * flick * sign * .19);
    });
    return canvas;
  };
})();
return dragonfruit_8bit;
},
function(){
const pistachio_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9d5c39", I: "#efbd7c", T: "#c68c5e", U: "#39ad32",
    L: "#91df38", Y: "#f1fb80", F: "#ffe3a6", W: "#fffefd"
  };
  const shell = [
    "..........JJJJJ..",
    ".......JJJJJJJJJ.",
    ".....JJJJJJJJJJJI",
    "....JJJJJJJJJJJII",
    "...JJJJJJJJJJIII.",
    "..JJJJJJJJJIIIIT.",
    ".JJJJJJJJIIIIIT..",
    ".JJJJJJJIIIITT...",
    "JJJJJIIIIIITT....",
    "JJIIIIIIITT......",
    ".JIIIITTT........",
    "..TTTT..........."
  ];
  const kernel = [
    "..........UU.",
    "........ULLLU",
    "......ULYYLLU",
    "....ULLLLLUU.",
    "...ULLLLUU...",
    "..ULLLUU.....",
    ".UUUU........"
  ];
  const edge = [
    "..............FF",
    ".............FF.",
    "...........FFF..",
    ".........FFF....",
    "......FFFF......",
    "...FFFF.........",
    ".FFF............"
  ];
  const top = [
    "..........FFFFF",
    ".......IFFFFIII",
    ".....IFFFFII...",
    "....FFFFII.....",
    "...FWFIII......",
    "..FWFFII.......",
    ".FWFFII........",
    "IFFFII.........",
    "IFFII..........",
    "III............",
    ".T............."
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
    const t = frame % 64;
    const gape = pulse(t, 6, 22, 32, 52);
    paint(shell, 0, 3);
    paint(kernel, 2, 4);
    paint(edge, 0, 6);
    const pose = Math.round(gape * 6);
    top.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round(pose * Math.max(0, i - 2) * .031);
        dot(i, j + 2 - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return pistachio_8bit;
},
function(){
const soysauce_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9", J: "#792411",
    H: "#581d1a", j: "#381923", P: "#ff8980", R: "#f43c49",
    E: "#bf1c39", O: "#ad401c"
  };
  const glass = [
    "....CAAAAC...",
    "....CAAAAC...",
    "...CWJJJJA...",
    "...CWJJJJA...",
    "..CWJJJJJHA..",
    "..CWJJJJJHA..",
    ".CWJJJJJJHHA.",
    ".CWJJJJJHHHA.",
    ".CJJJJJHHHHA.",
    "CJJJJJHHHHHHA",
    "CHHHHHHHHHHHA",
    "CjjjjjjjjjjjA",
    ".CCCCCCCCCCA.",
    "..AAAAAAAAA.."
  ];
  const lid = [
    ".PRRRRR....",
    "RPRRRRRRRRR",
    "RRRRRRREE..",
    ".EEEEEE...."
  ];
  const tilted = [
    "PRRRR......",
    "RPRRRRR....",
    "RRRRRRRRRRR",
    ".EERRRRREE.",
    "....EEE...."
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
    const t = frame % 64;
    const pour = pulse(t, 6, 22, 34, 53);
    const pose = Math.round(pour * 6);
    glass.forEach((row, j) => {
      const y = 3 + j;
      const shift = Math.round((13 - j) * pose * .033);
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        if (["j", "H", "J"].includes(ink)) {
          const h = y - 8 + Math.round(pour * (.84 + Math.sin(t * .5 + i * 1.1) * .7));
          if (h < 0) ink = "A";
          else if (h === 0) ink = "O";
        }
        const tilt = Math.round(Math.max(0, j - 8) * (i - 6) * pose * .0045);
        dot(i + 1 + shift, y + Math.min(0, tilt), ink);
      }
    });
    const x = 3 + Math.round(pose * .5);
    paint(pose > 2 ? tilted : lid, x, 0);
    if (pour > .8) {
      const height = Math.round(pulse(t, 21, 29, 32, 37) * 2);
      if (height) {
        dot(x + 10, 3, "j", 1, height);
        if (height > 1) dot(x + 9, 4, "O");
      }
    }
    return canvas;
  };
})();
return soysauce_8bit;
},
function(){
const mayonnaise_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdb8c", F: "#fff2bd", W: "#fffffb", T: "#cf9455",
    P: "#ff7371", R: "#fa3745", E: "#cd1737"
  };
  const jar = [
    "...IIIII...",
    "..IFFFFFI..",
    ".IWFFFFFFI.",
    ".FWFFFFFFI.",
    ".FWFFFFFFI.",
    "..FFFFFFI..",
    "..FWFFFFI..",
    "..FFFFFFI..",
    ".FWFFFFFFI.",
    ".FWFFFFFFI.",
    "IFWFFFFFFFI",
    "IFWFFFFFFFI",
    "IFFFFFFFFFI",
    ".IIIIIIIII.",
    "..TTTTTTT.."
  ];
  const cap = [
    ".PRRR",
    "RERER",
    "RERER",
    ".EEE."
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
    const squeeze = pulse(t, 6, 16, 19, 29) + .52 * pulse(t, 30, 36, 38, 45);
    jar.forEach((row, j) => {
      const distance = (j - 6) / 2.28;
      const scale = 1 + squeeze * (.07 - .36 * Math.exp(-distance * distance));
      for (let x = -1; x <= 11; x++) {
        const i = Math.round(5 + (x - 5) / scale);
        if (row[i]) dot(3 + x, 2 + j, row[i]);
      }
    });
    paint(cap, 6, 1 - Math.round(squeeze));
    return canvas;
  };
})();
return mayonnaise_8bit;
}
]);
