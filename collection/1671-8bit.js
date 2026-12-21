window.pixelBatch("1671-8bit",[
function(){
const moose_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#98462b", H: "#692e25", w: "#db945f", j: "#422031",
    y: "#9c6143", I: "#ffda94", T: "#e5964e", O: "#c86e37",
    K: "#26192c"
  };
  const body = [
    ".......JJJ..",
    "...JJJJJJHH.",
    "wJJJJJJJJHH.",
    ".JJJJHHHHHH.",
    ".HHHHHHHHHH.",
    ".HHHjjjjHjj.",
    "..ww.y..ww.y",
    "..w..y..w..y",
    "..w..j..w..j",
    "..jj....jj.."
  ];
  const horn = [
    "...I.I...",
    ".I.I.I.T.",
    ".TIIIIIIT",
    "..TTTTTT.",
    "......TTT"
  ];
  const far = [
    "..T.T",
    "T.T.T",
    "TTTT.",
    "TT..."
  ];
  const face = [
    "..JJJJ...",
    ".HJJJJJ..",
    "HHJJJJJO.",
    "HHHHJwwwK",
    "HHHHwwwwK",
    ".jJJ.yyy.",
    "...j.....",
    "...j....."
  ];
  const ear = [
    "JJH.",
    ".jHH"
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
    const t = frame % 76;
    const nod = pulse(t, 6, 23, 29, 51);
    const twitch = pulse(t, 46, 52, 54, 61) - .45 * pulse(t, 59, 64, 66, 70);
    const y = Math.round(1.25 * nod);
    paint(body, 0, 7);
    paint(far, 12, 1 + y);
    paint(face, 8, 4 + y);
    turn(ear, 3, 1, .46 * twitch, 9, 6 + y);
    paint(horn, 2, y);
    if (t >= 22 && t < 25) dot(11, 6 + y, "K", 2);
    else dot(12, 5 + y, "K", 1, 2);
    return canvas;
  };
})();
return moose_8bit;
},
function(){
const cockatoo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffefb", Y: "#ffed76", D: "#35314e",
    B: "#505478", G: "#ffc523", A: "#8cc1e9", K: "#201729"
  };
  const tail = [
    "....CC",
    "...WWC",
    "..WWYC",
    ".WWYC.",
    "WYC..."
  ];
  const chest = [
    "..WWWWWW.",
    ".WWWWWWWW",
    "WWWWWWWWW",
    "CWWWWWWWW",
    ".CWWWWWWC",
    "..CCWWWC.",
    "....CCC.."
  ];
  const wing = [
    "...WWW.",
    "..WWWWC",
    ".WWWWC.",
    ".WWCWC.",
    "CCCYC..",
    ".CC...."
  ];
  const feet = [
    ".D..B..",
    "DDD.BBB"
  ];
  const crest = [
    "GGYYYYGG.",
    "..GGGGGGG",
    ".....GGG."
  ];
  const fan = [
    "......Y.G",
    "...Y..YGG",
    "Y..YYGGGG",
    "YYGGYGGGG",
    "..GGGGGGG",
    "....GGGGG"
  ];
  const head = [
    "...WWWWW..",
    "..WWWWWWW.",
    ".WWWWAAWWW",
    "WWWWAAAWCW",
    "WWWWWAAWWC",
    "CWWYYYYWC.",
    ".CWWWWWC.."
  ];
  const beak = [
    ".DD.",
    "DBBD",
    ".DDD",
    "..D."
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
    const t = frame % 68;
    const alert = pulse(t, 6, 17, 26, 40);
    paint(tail, 0, 11);
    paint(chest, 4, 8);
    paint(wing, 2, 8);
    paint(feet, 6, 15);
    if (alert > .42) stretch(fan, 0, 5, 1, .56 + alert * .55, 2, 6);
    else turn(crest, 7, 2, .25 * alert, 10, 4);
    paint(head, 5, 4);
    paint(beak, 13, 7);
    if (t >= 23 && t < 26) dot(10, 7, "K", 2);
    else dot(11, 7, "K");
    return canvas;
  };
})();
return cockatoo_8bit;
},
function(){
const ricefish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe579", G: "#ffbb37", I: "#ffd77a", F: "#fff2c8",
    T: "#ffa541", K: "#321528", W: "#fffefa", O: "#ef8129",
    P: "#ff7f7d"
  };
  const tail = [
    "Y...",
    "YY..",
    "YYYY",
    "YY..",
    "Y..."
  ];
  const dorsal = [
    "GG...",
    ".GGGG"
  ];
  const ventral = [
    "IIIII",
    ".III.",
    ".I..."
  ];
  const body = [
    "........FFF.",
    "..TTTTTTKWFT",
    "TIIIIIFGKKO.",
    "..FFFFFPFFI.",
    ".....FFF...."
  ];
  const fin = [
    "GGG",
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
    const t = frame % 42;
    const phase = t * Math.PI / 21;
    const x = 1 + Math.round(.8 * Math.sin(phase));
    const y = 8 + Math.round(.62 * Math.sin(phase + .65));
    const wave = Math.sin(phase * 2 - 1);
    const flick = Math.round(.78 * Math.sin(phase * 2));
    paint(tail, x, y - 2 - flick);
    dot(x + 2, y, "Y");
    bend(dorsal, x + 3, y - 3, j => (1 - j) * .64 * wave);
    bend(ventral, x + 4, y + 1, j => j * .48 * wave);
    paint(body, x + 3, y - 2);
    turn(fin, 2, 0, -.35 * Math.sin(phase * 2 - .32), x + 9, y + 1);
    return canvas;
  };
})();
return ricefish_8bit;
},
function(){
const loach_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#bc8a4a", H: "#502536", K: "#26192c", I: "#ffe29f",
    y: "#a16238", F: "#fff2cf", O: "#cb7130"
  };
  const fish = [
    "...........TT...",
    ".....TTTTHTTTKII",
    "yy..THHTTTHTTTTT",
    "yyyyTTTHHTTTIIIT",
    "yy..IIIIIFFFFF.."
  ];
  const fin = [
    "OOO",
    ".O."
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
    const t = frame % 44;
    const wave = t * Math.PI / 22;
    fish.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i * 3.2 - 27;
        const y = Math.round(1.5 * Math.max(0, 16 - x) / 41 * Math.sin(x * .14 + 2.6 + wave));
        dot(i, 5 + j + y, row[i]);
      }
    });
    turn(fin, 2, 0, Math.sin(wave + 2.2) * .33, 11, 8 + Math.round(.63 * Math.sin(wave + 3.7)));
    const twitch = Math.round(.65 * Math.sin(wave));
    line(13, 9, 11 + twitch, 10, "K");
    line(14, 9, 14 - twitch, 11, "K");
    line(15, 8, 16, 10 + twitch, "K");
    return canvas;
  };
})();
return loach_8bit;
},
function(){
const cricket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#372536", B: "#634451", H: "#663335", T: "#ba7f55",
    k: "#875345", I: "#ffdf95", K: "#26192c", W: "#fffef6"
  };
  const hind = [
    ".....DD.......",
    "....D..DD.....",
    "....D....D....",
    "...D......D.D.",
    "....D.....D.D.",
    "...DD....DD.DD"
  ];
  const body = [
    "....BBBBBDD.",
    ".DDDDDDDDDDD",
    "DDHHHHHHHDDD",
    "...DDDDDDD.."
  ];
  const farWing = [
    ".....BBBBB",
    "..BBBBBBBB",
    "DDDDDDDDDD"
  ];
  const wing = [
    ".....TTTkk",
    "..TTkkkkHH",
    "kkkHHHHDDD"
  ];
  const legs = [
    ".....TT.........",
    "....HTTH........",
    "....T..HH.......",
    "...HT...HH......",
    "...T.....HH.....",
    "..T......H..H...",
    "..H.....H.....H.",
    ".H......H.....H.",
    ".H.....H.......H",
    "HH.....HH.....HH"
  ];
  const head = [
    ".BBBB.",
    "BBIIIB",
    "BDIKWB",
    ".DIIIB",
    "..kkk."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const swing = Math.sin(2 * Math.PI * t / 62);
    const sing = pulse(t, 4, 10, 28, 35);
    const brush = sing * Math.sin(t * Math.PI / 2);
    paint(hind, 1, 8);
    turn(farWing, 9, 1, .34 * sing - brush * .06, 10, 8);
    paint(body, 0, 8);
    turn(wing, 9, 1, .22 * sing + .08 * brush, 10, 8);
    paint(legs, 0, 5);
    const twitch = Math.round(swing);
    line(12, 7, 10 + twitch, 4, "K");
    line(10 + twitch, 4, 8 + twitch, 2 - twitch, "K");
    dot(5, 2 - twitch, "K", 4 + twitch);
    line(14, 7, 15 - twitch, 4, "K");
    line(15 - twitch, 4, 16 - Math.max(0, twitch), 2, "K");
    paint(head, 10, 6);
    return canvas;
  };
})();
return cricket_8bit;
},
function(){
const slug_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ffa749", O: "#d57a31", P: "#ff7f7d", H: "#783b28",
    I: "#ffda94", K: "#26192c", W: "#fffef6"
  };
  const body = [
    "...........TTT.",
    "........TTOOTTT",
    ".....TOOOOOOOPT",
    "...TTTHHHHHOTTT",
    "..OOHHOOOOOOOO.",
    "OIIIIIIIIIIIII.",
    ".TTTTTTTTTTTT.."
  ];
  const eye = [
    ".KW",
    ".KK",
    ".T."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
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
    const t = frame % 58;
    const reach = Math.sin(t * Math.PI / 29);
    const tuck = pulse(t, 9, 16, 18, 23);
    const x = Math.round(.64 * reach);
    const high = 2 + Math.round(2 * tuck);
    const left = 8 + x + Math.round(.7 * reach);
    line(13 + x, 8, 14 + x, high + 2, "T");
    paint(eye, 13 + x, high);
    line(11 + x, 8, left, high + 3, "T");
    paint(eye, left - 1, high + 1);
    stretch(body, 5, 5, 1 + .09 * reach, 1 - .055 * reach, 5, 12);
    const tip = Math.round(.65 * Math.sin(t * Math.PI / 14.5));
    line(14 + x, 9, 15 + x, 9 + tip, "K");
    line(14 + x, 11, 15 + x, 11 - Math.min(0, tip), "K");
    for (let i = 0; i < 6; i++) {
      const step = Math.sin(t * Math.PI / 14.5 - i);
      dot(2 + 2 * i + Math.round(.63 * step), 13, step > 0 ? "I" : "T");
    }
    return canvas;
  };
})();
return slug_8bit;
},
function(){
const stomach_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff7b85", r: "#dc415f", u: "#ffc3b0"
  };
  const organ = [
    "....prr..........",
    "....pup..........",
    "....pup..........",
    "....pup....ppp...",
    "....pupr.pppppp..",
    ".....ppprpuuuppp.",
    "......ppppuupppp.",
    ".......rppupppppr",
    "........rpppppppr",
    "........rpppppppr",
    "...rr...rppppppr.",
    "..ppprrrpppppppr.",
    ".pppppppppppppr..",
    "pprr.rrppppprr...",
    "ppp....rrrrr.....",
    "ppr..............",
    ".rr.............."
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
    const t = frame % 64;
    const squeeze = pulse(t, 3, 18, 25, 43);
    organ.forEach((row, j) => {
      const wave = Math.exp(-(((3 * j - 13 - (t - 5) * .92) / 8) ** 2));
      const offset = Math.round(1.4 * squeeze * wave);
      const w = row.length - 2 * offset;
      for (let i = 0; i < w; i++) {
        dot(offset + i, j, row[Math.round(i * (row.length - 1) / (w - 1))]);
      }
    });
    return canvas;
  };
})();
return stomach_8bit;
},
function(){
const heartorgan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff806b", c: "#198be8", d: "#55cdff", R: "#f63d49",
    E: "#bb1634", b: "#1a54b2"
  };
  const pipes = [
    "....P.P.....",
    ".cd.R.R.P...",
    ".cdRRRRRR...",
    ".ccRREEccccc",
    ".ccREEccccc.",
    "..bbccREE...",
    "...bbc......"
  ];
  const upper = [
    "..PPPR....PR.",
    ".PRRRRRcccRRE",
    "RRRRRccccccRE",
    "ERRRbcbbbbbEE",
    ".EEbb....EEE."
  ];
  const lower = [
    "..RRRR.......",
    ".RRRRRc..RRR.",
    "RRPPRRbcRRRRE",
    "RRRRRREcccRRE",
    "ERRRREEcRRRRE",
    ".ERRERRRcRRRE",
    "..EERRRREcRRE",
    "...EERRRREcE.",
    ".....EERRRRE.",
    ".......EERE..",
    ".........E..."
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
    const t = frame % 30;
    const upperBeat = pulse(t, 1, 4, 5, 9);
    const lowerBeat = pulse(t, 5, 9, 10, 14) + .62 * pulse(t, 13, 16, 17, 23);
    paint(pipes, 3, 0);
    stretch(upper, 6, 4, 1 - .11 * upperBeat, 1 - .13 * upperBeat, 8, 8);
    stretch(lower, 6, 1, 1 - .09 * lowerBeat, 1 - .14 * lowerBeat, 8, 7);
    return canvas;
  };
})();
return heartorgan_8bit;
},
function(){
const inhaler_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#ffffff", A: "#abc7ea", S: "#778fbf",
    d: "#4dcfff", c: "#148cef", b: "#1552af", n: "#a6f2ff",
    a: "#15295e"
  };
  const can = [
    ".CCC.",
    "WCASS",
    "WCASS",
    "WCASS",
    "WCASS"
  ];
  const puffer = [
    ".ddccccb.....",
    "cddddcccb....",
    "bbbbbbbbb....",
    "cnddccccb....",
    "cnddccccb....",
    "cnddccccb....",
    "cnddccccb....",
    "cnddccccb....",
    "cnddccccbCCCC",
    "cnddccccbWWWC",
    "ccccccccbWWWC",
    "bbbbbbbbbAAAA",
    ".aaaaaaaaa..."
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
    const t = frame % 54;
    const press = pulse(t, 7, 13, 21, 28);
    paint(can, 3, Math.round(1.55 * press));
    paint(puffer, 1, 4);
    for (let i = 0; i < 4; i++) {
      const age = t - 11 - i * 2;
      if (age < 0 || age > 8) continue;
      const x = 13 + Math.round(age * .37);
      const y = 13 + Math.round((i % 3 - 1) * age * .27);
      dot(x, y, age < 7 ? "W" : "A");
    }
    return canvas;
  };
})();
return inhaler_8bit;
},
function(){
const stretcher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bdffff", d: "#55cdff", Z: "#098d9d", Q: "#104967",
    S: "#788eb7", G: "#ffc523", A: "#abc4e5", C: "#daeefe",
    B: "#505478", D: "#35314e", O: "#d97a12"
  };
  const cot = [
    "..............nn.",
    ".............nddd",
    ".nnnnnnnnnnndddZ.",
    ".ddddddddddddddZ.",
    "QQQQQQQQQQQQQQQQQ",
    "SSSGGSSSSSSSGGSSS"
  ];
  const fence = [
    "AAAAAAAAAA",
    "C..S..S..A",
    "C..S..S..A",
    "BBBBBBBBBB"
  ];
  const wheel = [
    ".B.",
    "DAD",
    ".D."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const fold = pulse(t, 2, 17, 23, 42);
    const w = 5 + Math.round(1.4 * fold);
    const y = 7 + Math.round(3 * fold);
    dot(8 - w, 13, "S", 2 * w + 1);
    for (const side of [-1, 1]) {
      line(8 - w * side, y, 8 + w * side, 13, "O", 2);
      line(8 - w * side, y, 8 + w * side, 13, "G");
      paint(wheel, 7 + side * w, 14);
    }
    dot(8, Math.round((14 + y) / 2), "A", 2);
    paint(cot, 0, y - 5);
    paint(fence, 2, y - 4);
    return canvas;
  };
})();
return stretcher_8bit;
}
]);
