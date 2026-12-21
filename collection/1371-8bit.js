window.pixelBatch("1371-8bit",[
function(){
const lotusroot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e9a656", O: "#c47e3b", I: "#ffd18e", F: "#fff4ca",
    J: "#9c5525"
  };
  const root = [
    "....TTTTTT....",
    "..OITTTTTTTT..",
    ".OITTTTTTTTTT.",
    "OOITTTTTTTTTTT",
    "OOTTTTTTTTTTTT",
    "OOTTTTTTTTTTTT",
    "OOTTTTTTTTTTTT",
    "OOTTTTTTTTTTTT",
    ".OOTTTTTTTTTT.",
    ".OOTTTTTTTTT..",
    "..OOTTOOOOO...",
    "....OOOOO....."
  ];
  const slice = [
    "...IIIII...",
    "..IFFFFFI..",
    ".IFFFFFFFI.",
    ".IFFFFFFFI.",
    "IFFFFFFFFFI",
    "IFFFFFFFFFI",
    "IFFFFFFFFFI",
    ".IFFFFFFFI.",
    ".IFFFFFFFI.",
    "..IFFFFFI..",
    "...IIIII..."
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
    const roll = Math.sin(t * Math.PI / 28);
    const dx = Math.round(.81 * roll);
    paint(root, 1 + dx, 2);
    dot(4 + dx, 4 + Math.round(roll * .75), "F", 2);
    paint(slice, 5 + dx, 3);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + roll * .21;
      const x = 10 + dx + Math.round(3 * Math.cos(angle));
      const y = 8 + Math.round(3.3 * Math.sin(angle));
      if (i % 2) dot(x, y, "O");
      else dot(x, y, "J", 1, 2);
    }
    return canvas;
  };
})();
return lotusroot_8bit;
},
function(){
const burdock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#7a3d25", O: "#a35a32", T: "#c98543", I: "#f3ce91",
    F: "#fff3bc"
  };
  const root = [
    "................J",
    "..............OJ.",
    "............TOJ..",
    "..........TTOJ...",
    "........TTOOJ....",
    "......TTTOJJ.....",
    ".....TOOJOJ......",
    "....TTOOJJ.......",
    "...TTJOOJ........",
    "..TTTOJJ.........",
    ".IIITOJ..........",
    "IFFFIJ...........",
    "IIFIJ............",
    ".IIJ............."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const flex = x => {
      const wave = Math.max(0, x - 3) / 13;
      return Math.round(1.07 * wave * Math.sin(phase - wave));
    };
    const flutter = Math.round(.65 * Math.sin(phase * 2 - .4));
    for (const [x, y, u, v] of [[6, 8, 4, 6], [4, 12, 8, 12], [8, 9, 11, 9], [11, 6, 15, 6], [12, 5, 14, 2]]) {
      line(x, y + flex(x), u, v + flex(u) + flutter, "J");
    }
    root.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, 2 + j + flex(i), row[i]);
    });
    return canvas;
  };
})();
return burdock_8bit;
},
function(){
const wasabi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#f4fc95", L: "#bfde43", U: "#81b629", N: "#477e24",
    J: "#aa5128", I: "#ffdf9e", T: "#ea9647", W: "#fffefd"
  };
  const stems = [
    "...YY.....",
    "YY.LU..YY.",
    "NU.LU.ULN.",
    ".UNLUUUN..",
    ".NNNUUN..Y",
    "..NNUUNUUN",
    "..NNNNNN..",
    "...NNNN..."
  ];
  const root = [
    "......LLYYLL.",
    ".....UYLLLUUN",
    "....ULLJULUNN",
    "....NUUUNLLUN",
    "...LYLLLUUNN.",
    "..UNUUUNNN...",
    "..LLJLLUN....",
    ".ULUUNNN.....",
    ".NNNLUU......",
    ".LLUJN.......",
    "ITTNN........",
    ".TT.........."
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
    const wind = Math.sin(t * Math.PI / 28);
    bend(stems, 6, 0, j => (6 - j) * .16 * wind);
    paint(root, 0, 5);
    for (let i = 0; i < 4; i++) {
      const age = t - 6 - 5 * i;
      if (age < 0 || age > 7) continue;
      dot([10, 7, 5, 3][i], [6, 7, 9, 11][i], age > 5 ? "Y" : "W");
    }
    return canvas;
  };
})();
return wasabi_8bit;
},
function(){
const celery_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#339142", L: "#b0e65a", U: "#62bd41", Y: "#ecfc94",
    F: "#fff2ce", I: "#ffdf9e", W: "#fffefd"
  };
  const leaves = [
    "......NN....",
    ".....NLLNU..",
    "...U.UUUU...",
    ".UUU.NUU..N.",
    "NLUUNUNN.UNN",
    ".UULUNNNUUUN",
    ".NUNNUUULNN.",
    "...NNUUUUN..",
    "....NNN....."
  ];
  const stalk = [
    ".........U.",
    "........LU.",
    ".......LLUN",
    "......LULU.",
    ".....LYLUL.",
    "....LYLULU.",
    "...LYYLYU..",
    "..FYYLFU...",
    ".FFFFFF....",
    "IWWFFF.....",
    ".IFWFI.....",
    "..II......."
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
    const phase = t * Math.PI / 30;
    const angle = Math.sin(phase);
    bend(leaves, 4, 1 + Math.round(.68 * angle), j => angle * .6 + .13 * Math.sin(phase - .72) * (6 - j));
    bend(stalk, 0, 5, j => Math.max(0, 8 - j) * angle * .1);
    return canvas;
  };
})();
return celery_8bit;
},
function(){
const walnut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c47e3b", T: "#e9a656", J: "#9c5525", F: "#fff3bc",
    I: "#ffd18e"
  };
  const shell = [
    ".......O.......",
    ".....TTTTT.....",
    "...OTTTTTTTJ...",
    "..OTJTTTTJJTJ..",
    ".TTJJTTTTJTTOO.",
    ".TTJOOTTTTOOTJ.",
    "OTTOJJTTTTTJOTJ",
    "OTTOTTTTTTJJOOJ",
    "OJJJOTTTTTTJJOO",
    "OJOOTTTTTOTTOOO",
    "JTOOJJTTTJJJOOJ",
    ".OOJJOTTTOOJJO.",
    ".OOJTOTOOTTOOJ.",
    "..OOJOOTOJJOO..",
    "...JJJOOOOJJ...",
    ".....JJJJJ.....",
    ".......J......."
  ];
  const seam = [
    ".T.",
    ".TJ",
    "OTJ",
    "OTJ",
    "TJ.",
    "TJ.",
    "TJ.",
    "TJ.",
    "OTJ",
    "OTJ",
    ".TJ",
    ".TJ",
    ".TJ",
    ".TJ",
    ".J."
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
    const roll = Math.sin(t * Math.PI / 30);
    const dx = Math.round(.72 * roll);
    const lean = j => dx + (8 - j) * roll * .072;
    bend(shell, 1, 0, lean);
    bend(seam, 7, 1, j => lean(j + 1) + Math.sin(Math.PI * (j + 1) / 16) * .94 * roll);
    if (roll > 0) dot(4 + dx, 4, "F", 2);
    else dot(11 + dx, 5, "I", 2);
    return canvas;
  };
})();
return walnut_8bit;
},
function(){
const coffeebean_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#733023", O: "#944329", T: "#c86835", H: "#512027",
    j: "#341521", I: "#ed9859"
  };
  const bean = [
    "........JJJJJ....",
    ".....JJOOOOOJJJ..",
    "....JOOTTTOOOOJJ.",
    "...JOTTOOOOJJJHJ.",
    "..JOTOOOOJJJjHTOJ",
    ".JOTOOOJJHjjTTOOJ",
    ".JOOOJJjjjHTTOOOJ",
    "JOOJJjjHTTTOOOOJJ",
    "JOJjjHTTOOOOOJJJ.",
    "JJjHJTTOOOOJJJH..",
    ".jHJOOOOOJJJJH...",
    ".HJOOOJJJJHH.....",
    "..HJJJJHH........",
    "....HH..........."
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
    const gloss = (t + 6) % 56;
    bean.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = j + 1 + Math.round((i - 8) * .102 * roll);
        const d = i + 2.5 - gloss / 3;
        const glow = j >= 4 && j < 11 && Math.abs(d) < 1 && row[i] === "T";
        dot(i, y, glow ? "I" : row[i]);
      }
    });
    return canvas;
  };
})();
return coffeebean_8bit;
},
function(){
const chikuwa_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff1c9", I: "#ffd893", O: "#d46b22", J: "#aa4920",
    T: "#f39838", W: "#fffefd", H: "#70301c"
  };
  const cake = [
    "............FFF..",
    "..........FFFFFI.",
    ".........OJFFFFI.",
    ".......TTTOJFFFII",
    "......TTTJOJJFII.",
    ".....OTITTOOJJJI.",
    "...TTTIOTTTJOJJ..",
    "..TIITTTJOJJJJ...",
    ".WTOITTTOOOJJ....",
    "WWFJOOOTJJJ......",
    "WWFFJOJOJJ.......",
    "IWWFIJOOJ........",
    ".IFWFFIJ.........",
    "..IFFFII.........",
    "....II..........."
  ];
  const cut = [
    "..FFF..",
    ".FWWWF.",
    "FWHHHFF",
    "FWHHHFI",
    ".FIIFI.",
    "..III.."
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
    const swing = Math.sin(t * Math.PI / 28);
    cake.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const offset = Math.round(Math.sin(i * .225) * swing * .86);
        dot(i, j + 1 + offset, row[i]);
      }
    });
    bend(cut, 10, 1, j => (j - 3) * swing * .18);
    return canvas;
  };
})();
return chikuwa_8bit;
},
function(){
const narutomaki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffcee", C: "#ffe2dc", p: "#ff7995"
  };
  const slice = [
    ".....WW.WW.....",
    "...WWWWWWWWW...",
    "..WWWWWWWWWWW..",
    ".WWWWWWWWWWWWW.",
    ".WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWWC",
    ".CWWWWWWWWWWWC.",
    ".CCWWWWWWWWWCC.",
    "..CCWWWWWWWCC..",
    "...CCCCCCCCC...",
    ".....CC.CC....."
  ];
  const curl = [
    "....ppppp.",
    "..pp......",
    ".p..pppp..",
    ".p.p....p.",
    "p..p.....p",
    "p..p..p..p",
    "p...ppp..p",
    ".p......p.",
    "..p....pp.",
    "...pppp..."
  ];
  const clockwise = [
    "...ppppp..",
    ".pp.....pp",
    ".p..ppp...",
    "p..p...pp.",
    "p..p.p..p.",
    "p...pp..p.",
    ".p......p.",
    "..pp..pp..",
    "....pp...."
  ];
  const counter = [
    ".....ppp..",
    "...pp.....",
    "..p..ppp..",
    ".p..p...p.",
    ".p.p.....p",
    ".p.p..p..p",
    ".p.p.pp..p",
    "..p.p....p",
    "..p.....p.",
    "...pp..p..",
    ".....pp..."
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
    const t = frame % 56;
    const bounce = pulse(t, 4, 10, 12, 18) - .72 * pulse(t, 18, 23, 25, 31) + .42 * pulse(t, 31, 34, 35, 41);
    const sx = 1 + .11 * bounce, sy = 1 - .13 * bounce;
    stretch(slice, 7, 14, sx, sy, 8, 15);
    if (bounce > .48) paint(clockwise, 3, 4);
    else if (bounce < -.34) paint(counter, 3, 2);
    else paint(curl, 3, 3);
    return canvas;
  };
})();
return narutomaki_8bit;
},
function(){
const noriroll_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#31514b", D: "#1d3032", S: "#547566", W: "#fffefa",
    G: "#ffbf2f", L: "#adec55", R: "#f43c49", C: "#e6e1da",
    U: "#4db349"
  };
  const nori = [
    "BBBBBBBBBBBBBBB",
    "BDDDDDDDDDDDDDB",
    "BDDDDDDDDDDDDDB",
    "BDDDDDDDDDDDDDB",
    "BBSDDDDDDDDDDDB",
    "BBSDDDDDDDDDDDB",
    "BBSDDDDDDDDDDDB",
    ".BBDDDDDDDDDDB.",
    ".BBBBDDDDDDDBB.",
    "..BBBBBBBBBBB..",
    "....BBBBBBB...."
  ];
  const rice = [
    "....BBBBBBB....",
    "..BBWWWWWWWBB..",
    ".BWWWWWWWWWWWB.",
    "BWWWGGGGLLLWWWB",
    "BWWWGGGGRRRWWWB",
    "BCWWWUUURRRWWCB",
    ".BCCWWWWWWWCCB.",
    "..BBCCCCCCCBB..",
    "....BBBBBBB...."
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
    const lift = pulse(t, 5, 12, 14, 21);
    const impact = pulse(t, 20, 23, 24, 29) - .38 * pulse(t, 29, 32, 33, 39);
    const dy = -Math.round(lift * (.8 + 1.2 * lift));
    const sx = 1 + impact * .12, sy = 1 - impact * .14;
    stretch(nori, 7, 10, sx, sy, 8, 16 + dy);
    stretch(rice, 7, 14, sx, sy, 8, 16 + dy - Math.round(.68 * pulse(t, 29, 32, 34, 40)));
    return canvas;
  };
})();
return noriroll_8bit;
},
function(){
const inarisushi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e9841b", G: "#fba237", J: "#ae4919", O: "#d56318",
    I: "#fec563", W: "#fffefb"
  };
  const tofu = [
    "..........TTTT...",
    ".......TGGGTTJO..",
    ".....TGIIGTTTGJO.",
    "...TGGGGTGTTTTJO.",
    "..TGIIITTTOOTTJJO",
    ".TGGTTTTTGTTTTJJO",
    "TGTGTTTGGTTTOOJJO",
    "OTTGTTTTTTTOOJJJ.",
    "OJJOTTTTTOOJJJJ..",
    ".JOJTTTOJJJJJ....",
    "..JOJJJJJJ.......",
    "...JJJJ.........."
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
    const dent = pulse(t, 6, 15, 18, 29) - .4 * pulse(t, 29, 34, 35, 44);
    for (let i = 0; i < tofu[0].length; i++) {
      const strength = Math.max(0, 1 - Math.abs(i - 8) / 7);
      const scale = 1 - .19 * dent * strength;
      const glow = t - 22 - i * 1.55;
      for (let y = -1; y < tofu.length; y++) {
        const source = y >= 9 ? y : 9 + Math.round((y - 9) / scale);
        const ink = tofu[source]?.[i];
        if (ink) dot(i, 2 + y, glow > 0 && glow < 4 && ink === "I" ? "W" : ink);
      }
    }
    return canvas;
  };
})();
return inarisushi_8bit;
}
]);
