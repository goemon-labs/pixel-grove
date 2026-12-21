window.pixelBatch("1611-8bit",[
function(){
const twig_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", H: "#7e3823",
    I: "#ffd588"
  };
  const branch = [
    "..............JJ",
    "...........OTJJ.",
    "...J......OJH...",
    "...TJ....OJ.....",
    "....OJ..OJ......",
    "....JTJOJ.......",
    ".....OJH........",
    "....TOIJ........",
    "...TOJH.........",
    "..OOJ...........",
    "TOJH............",
    "IIJ.............",
    "JJ.............."
  ];
  const bud = [
    ".T",
    ".O",
    "JJ",
    ".J",
    ".J",
    "J."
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
    const t = frame % 46;
    const bow = pulse(t, 4, 15, 16, 25) - .42 * pulse(t, 23, 29, 31, 38);
    bend(bud, 8 - Math.round(.72 * bow), 0, j => (5 - j) * .21 * bow);
    bend(branch, 0, 2, j => Math.min(0, j - 5) * .17 * bow);
    return canvas;
  };
})();
return twig_8bit;
},
function(){
const deadtree_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#805033", J: "#b5794b", D: "#4c2935"
  };
  const trunk = [
    ".........H......",
    "....H...JH......",
    "....HH..JH......",
    "H....HDHJH.....H",
    ".JH...HJHD..JHH.",
    "..HHHHJJHDHHH...",
    "......JHHD......",
    ".....JJHHD......",
    ".....JHHHD......",
    ".....JHDHHD.....",
    "....JHHDHJJH....",
    "..JJH.DHH..HH...",
    ".HH....D.....H.."
  ];
  const west = [
    "..J...",
    "HHH...",
    ".HH...",
    "..J..H",
    "..HHH.",
    "...H..",
    "...HH."
  ];
  const top = [
    ".J.HH",
    ".H.HH",
    "..HH.",
    "...HD",
    "....H"
  ];
  const east = [
    "..H..",
    "..HHH",
    "H.JH.",
    ".HH..",
    ".H...",
    "H....",
    "HH..."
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
    bend(west, 1, 2, j => .144 * (5 - j) * Math.sin(a));
    bend(top, 5, 0, j => .17 * (4 - j) * Math.sin(a - .55));
    bend(east, 11, 2, j => .14 * (5 - j) * Math.sin(a - 1.25));
    paint(trunk, 0, 4);
    return canvas;
  };
})();
return deadtree_8bit;
},
function(){
const ivy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#007948", U: "#31b23b", L: "#a2ec46"
  };
  const stem = [
    "..N.....",
    "..N.....",
    "..U.....",
    "...U....",
    "...U....",
    "...N....",
    "....N...",
    "....N...",
    "....U...",
    "...U....",
    "..N.....",
    ".N...NN.",
    "N...U..N",
    "N..U.N.N",
    ".NN...N.",
    "..N.....",
    "..N....."
  ];
  const upper = [
    ".UU.UU.",
    "ULUUUU.",
    "UULUUUN",
    ".NULUN.",
    "..NNUN.",
    "....NN."
  ];
  const left = [
    "UU..UU",
    "NUUULU",
    ".UULUN",
    ".UUNN.",
    "NUN...",
    "NN...."
  ];
  const right = [
    "U..U..",
    "ULLUU.",
    ".ULLUN",
    "..NUN.",
    "....N."
  ];
  const end = [
    ".U.UU",
    "UUULN",
    ".ULUN",
    "UUUN.",
    "NN..."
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
    const t = frame % 66;
    const wave = t * Math.PI / 33;
    const offset = j => (j - 1) * .08 * Math.sin(wave - (j - 8) * .15);
    bend(stem, 5, 0, offset);
    for (const [leaf, x, y, side] of [[upper,8,1,1],[left,2,3,-1],[right,9,7,1],[end,1,10,-1]]) {
      const sway = Math.sin(wave - (y - 8) * .15);
      const dx = Math.round(offset(y));
      bend(leaf, x + dx, y, j => -side * .14 * j * sway);
    }
    return canvas;
  };
})();
return ivy_8bit;
},
function(){
const sunflowerseed_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#402535", B: "#5f5157", C: "#ebd6b8", A: "#bda995",
    F: "#fff2cf"
  };
  const shell = [
    "............D",
    "..........DBD",
    "........DBBCD",
    "......DBBCCD.",
    ".....BACBCCD.",
    "....BFCBCCD..",
    "...BFCBBCCD..",
    "..BFCBBCBBD..",
    ".BFCBBCBBDD..",
    ".BCBBCCBBD...",
    "BCBBCCBBD....",
    "BBBCCBBDD....",
    "DBCCBBDD.....",
    "DBBBBBD......",
    ".DBBBD.......",
    "..DDD........"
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
    const t = frame % 52;
    const roll = pulse(t, 4, 18, 20, 37) - .27 * pulse(t, 35, 40, 41, 47);
    shell.forEach((row, j) => {
      const swing = Math.round((14 - j) * .082 * roll);
      for (let i = 0; i < row.length; i++) {
        const slide = row[i] !== "." && i > 1 && i < row.length - 2 && row[i - 2] !== "." && row[i + 2] !== ".";
        dot(1 + i + swing, j, row[slide ? i - Math.round(.72 * roll) : i]);
      }
    });
    return canvas;
  };
})();
return sunflowerseed_8bit;
},
function(){
const petal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#ffbed0", p: "#ff80a1", W: "#fff5ed", r: "#ed3273",
    m: "#ab1c50"
  };
  const petal = [
    "....uuuu.......",
    "..uuuuuup......",
    ".uuWWuuupp..u..",
    ".uuWuuuuuuuuuup",
    "puuuuuuuuuuuuup",
    "puuuuuuuuuuuup.",
    "puppuuuupuuupp.",
    "pppuuuppuuupp..",
    ".pppupuuuppp...",
    ".ppppuppprr....",
    ".prppprrr......",
    ".rrrrrr........",
    ".rrrm..........",
    ".rm............"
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const sway = Math.sin(a);
    const y = 1 + Math.round(.64 * (1 - Math.cos(a)));
    turn(petal, 7, 6, .2 * sway, 8 + Math.round(.6 * sway), y + 6);
    const fold = pulse(t, 6, 13, 15, 22);
    if (fold > .15) dot(13, y + 6, "W", 1 + Math.round(2 * fold));
    return canvas;
  };
})();
return petal_8bit;
},
function(){
const poppy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#43b746", L: "#b1ed58", N: "#167341", P: "#ff865a",
    R: "#ff3826", E: "#db1025", W: "#fffefa", K: "#2a1429",
    G: "#ffbf24"
  };
  const stem = [
    "..U.",
    "..UL",
    "..U.",
    ".NU.",
    ".U..",
    "LU..",
    ".U..",
    ".U..",
    ".N.."
  ];
  const back = [
    ".PRRR.RPPR.",
    "RPRRRRRRRRR",
    "RRRREERRRRR",
    ".EEEEEEEEE.",
    ".RREEEEERR.",
    "..RRREERR..",
    "...RRRR...."
  ];
  const left = [
    ".PPR.",
    "RWRRR",
    "RRRRR",
    "ERRRR",
    ".ERR.",
    "..E.."
  ];
  const right = [
    "..RRR",
    ".RRRP",
    "RRRRP",
    "RRRRR",
    ".RRRR",
    "..RR."
  ];
  const core = [
    "..KLLK..",
    ".KKLLKK.",
    ".KGKKGK.",
    "RRRERRRR",
    ".RRRRRR.",
    "..EEEE.."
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
    const t = frame % 62;
    const breeze = Math.sin(t * Math.PI / 31);
    const x = Math.round(.82 * breeze);
    const open = Math.round(.8 * pulse(t, 3, 17, 20, 40));
    bend(stem, 6, 8, j => (8 - j) * .103 * breeze);
    paint(back, 3 + x, 1 - open);
    paint(left, 1 + x - open, 3 + open);
    paint(right, 10 + x + open, 3 + open);
    paint(core, 4 + x, 4 + open);
    return canvas;
  };
})();
return poppy_8bit;
},
function(){
const violetflower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#43b746", L: "#b1ed58", N: "#167341", h: "#924ae4",
    i: "#e497ff", g: "#6324a2", W: "#fffef6", G: "#ffb735",
    Y: "#ffe673", f: "#41165b"
  };
  const leaf = [
    ".UU.UU.",
    "ULUULUU",
    "UULUUUN",
    ".UUULUN",
    "..UUULN",
    "....NNN"
  ];
  const bloom = [
    "...hhh..hhh..",
    "..hihhhhhhih.",
    "..hihhghhhih.",
    "hhhhhggghhhhh",
    "hihhgWWWhghih",
    "hhhgWWGYWghhh",
    ".ghhgiWiighg.",
    "...ghgfghhg..",
    "....hhfhhh...",
    "....hihih....",
    ".....hhh....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const phase = t * Math.PI / 30;
    const tilt = .18 * Math.sin(phase);
    line(9, 7, 8, 15, "U", 2);
    turn(leaf, 6, 5, .12 * Math.sin(phase - 1.1), 8, 16);
    turn(bloom, 6, 8, tilt, 8 + Math.round(5 * tilt), 9);
    return canvas;
  };
})();
return violetflower_8bit;
},
function(){
const mint_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#008054", U: "#27bb58", L: "#98e646", Y: "#dcffaf"
  };
  const stem = [
    "N",
    "U",
    "U",
    "N",
    "U",
    "U",
    "N",
    "N",
    "N",
    "U",
    "N",
    "N"
  ];
  const budL = [
    "LL..",
    "LYL.",
    ".LYL",
    ".LLL",
    "..LL"
  ];
  const budR = [
    "..LL",
    ".LYL",
    "LLYL",
    "LYL.",
    "LLN.",
    "LN.."
  ];
  const left = [
    "UU.U....",
    "ULUUUU..",
    "UULUUUU.",
    ".UULLUUU",
    "..NNUULU",
    ".....NNN"
  ];
  const right = [
    "...U.UU.",
    "..UULLUU",
    ".UULUUUN",
    "ULUUUN..",
    "UUNN...."
  ];
  const lowL = [
    "UUUU..",
    "ULULUU",
    ".NUULL",
    "...NNN"
  ];
  const lowR = [
    "..UUUN",
    ".UULUN",
    "ULUUN.",
    "UN...."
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
    const t = frame % 64;
    const spread = pulse(t, 3, 18, 25, 46);
    const sway = Math.sin(t * Math.PI / 32 - .8);
    paint(stem, 8, 5);
    turn(budL, 3, 4, -.28 * spread, 8, 6);
    turn(budR, 0, 5, .32 * spread, 9, 5);
    turn(left, 7, 4, -.1 * sway, 7, 10);
    turn(right, 0, 4, .12 * sway, 9, 9);
    turn(lowL, 5, 2, -.12 * Math.sin(t * Math.PI / 32 - 1.4), 8, 13);
    turn(lowR, 0, 3, .13 * sway, 9, 13);
    return canvas;
  };
})();
return mint_8bit;
},
function(){
const sugarcane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#b1ed58", Y: "#ffe673", F: "#fff2cf", U: "#92ba28",
    N: "#407326", m: "#7d3238", y: "#be6951", W: "#fffef6"
  };
  const stem = [
    ".......LLL.",
    "......LYFFL",
    "......LYYYU",
    "......YLLUN",
    ".....myymmm",
    ".....ULULN.",
    ".....YLLUN.",
    "....ULLUN..",
    "....yyymm..",
    "....mmmN...",
    "...ULLUN...",
    "...YLLUN...",
    "...YLLN....",
    "..yyymm....",
    "..mmmN.....",
    ".UULUN.....",
    "..NNN......"
  ];
  const blade = [
    "..LLUU.",
    ".UUUUUU",
    "UU....N",
    "N......"
  ];
  const leaf = [
    "..UUU..",
    ".ULLUU.",
    "UN..NUU",
    ".....NN"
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
    const t = frame % 62;
    const phase = t * Math.PI / 31;
    for (let j = 0; j < blade.length; j++) {
      for (let i = 0; i < 7; i++) {
        dot(10 + i, 3 + j + Math.round(i * .16 * Math.sin(phase)), blade[j][i]);
        dot(i, 5 + j + Math.round((6 - i) * .13 * Math.sin(phase - 1)), leaf[j][i]);
      }
    }
    paint(stem, 2, 0);
    const light = pulse(t, 12, 18, 19, 25);
    if (light > 0) dot(9, 1, "W", 1 + Math.round(1.5 * light));
    return canvas;
  };
})();
return sugarcane_8bit;
},
function(){
const horsetail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", T: "#ec9345", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f"
  };
  const stem = [
    "..IT..",
    "..IT..",
    "H.IT.H",
    ".JJTJ.",
    "..IT..",
    "..IT..",
    "H.IT.H",
    ".JJTJ.",
    "..IT..",
    "..IT..",
    "H.IT.H",
    ".JJTJ.",
    "..IT.."
  ];
  const spike = [
    "..TT..",
    ".ITOJ.",
    "TJTITT",
    "IITJTO",
    "TJTTIJ",
    "ITIJTT",
    ".OTOJ.",
    "..JJ.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 62;
    const angle = .17 * Math.sin(t * Math.PI / 31);
    const nod = Math.round(.72 * Math.sin(t * Math.PI / 15.5));
    bend(stem, 5, 4, j => angle * Math.max(0, 10 - j) ** 2 / 15);
    turn(spike, 3, 6, angle, 8 + Math.round(angle * 5), 7 + nod);
    return canvas;
  };
})();
return horsetail_8bit;
}
]);
