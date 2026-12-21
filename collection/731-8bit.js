window.pixelBatch("731-8bit",[
function(){
const doughspinner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", t: "#ffdab3", K: "#251728", P: "#ff8980",
    R: "#f43c49", W: "#fffefd", C: "#daeaff", J: "#aa5128",
    I: "#ffdf9e", F: "#fff2ce", T: "#ea9647"
  };
  const cook = [
    "...HHH....",
    ".HHHHHHH..",
    "HHHHHHHH..",
    "HHHHHttH..",
    ".HHtttKt..",
    ".HHtttKtt.",
    "..HtPPttt.",
    "RRRRtttt..",
    ".RWRRRRR..",
    ".WWCCCCW..",
    ".ttWWWWWW.",
    ".ttWWWWWW.",
    "..JJ..JJ..",
    ".HHHH.HHHH"
  ];
  const arm = [
    ".....t.",
    ".....t.",
    "....ttt",
    "....ttt",
    "..Wttt.",
    "WWWWt..",
    ".CC...."
  ];
  const dough = [
    "..IIII..",
    ".IFWWII.",
    "IIIIIIII",
    ".TTTTTT."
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
    const t = frame % 52;
    const a = t * Math.PI / 26;
    const k = pulse(t, 6, 12, 14, 17) + pulse(t, 33, 36, 37, 44);
    const toss = Math.max(0, Math.min(1, (t - 15) / 19));
    const rise = Math.round(4 * toss * (1 - toss) * 4);
    const hand = Math.round(k);
    paint(cook, 0, 3);
    paint(arm, 7, 8 + hand);
    const y = hand - rise;
    turn(dough, 4, 2, .15 * Math.sin(4 * a), 13, 6 + y);
    const spot = 13 + Math.round(2 * Math.cos(4 * a));
    dot(spot, 5 + y + Math.round(.65 * Math.sin(4 * a)), "T");
    if (rise > 2) {
      dot(8, y + 7, "I", 1, 2);
      dot(16, y + 5, "I");
    }
    return canvas;
  };
})();
return doughspinner_8bit;
},
function(){
const accordionworm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", z: "#9cffe7", Z: "#10959a", Q: "#0b5263",
    h: "#9c6cfa", i: "#cbb7ff", g: "#7241b1", K: "#251728",
    p: "#ff90b5", P: "#ff8980", Y: "#fff28a", G: "#ffbf2f"
  };
  const pleat = [
    ".X.",
    "ZXX",
    "ZXz",
    "ZXX",
    "ZXX",
    "QZZ",
    ".Q."
  ];
  const head = [
    "..hhhh..",
    ".hiiihh.",
    "hhhhhghh",
    "hhhKhhKh",
    "hhhKhhKh",
    "hpphKKhp",
    ".ghhhPg.",
    "..gggg.."
  ];
  const star = [
    ".Y.",
    "GYG",
    ".G."
  ];
  const boot = [
    ".G.",
    "GGG"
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
    const t = frame % 48;
    const bunch = pulse(t, 3, 18, 22, 29);
    const spring = pulse(t, 22, 29, 32, 46);
    const front = Math.round(spring - bunch);
    const back = Math.round(4 * bunch + spring);
    const up = Math.round(-spring + bunch);
    paint(boot, back, 14);
    paint(boot, 7 + front, 14);
    for (let j = 0; j < 5; j++) {
      const s = j / 4;
      const x = Math.round(1 + (1 - s) * back + s * (7 + front));
      const y = 11 - Math.round(Math.sin(Math.PI * s) * (1 + bunch * 4)) + Math.round(up * s);
      turn(pleat, 1, 3, -.52 * bunch * Math.cos(s * Math.PI), x, y);
    }
    for (const dir of [-1, 1]) {
      const x = 11 + front + dir * (2 + Math.round(.65 * Math.sin(t * Math.PI / 8)));
      const y = 3 + up + (dir < 0 ? -1 : 0);
      line(11 + dir + front, 7 + up, x, y, "g");
      paint(star, x - 1, y - 1);
    }
    paint(head, 8 + front, 5 + up);
    return canvas;
  };
})();
return accordionworm_8bit;
},
function(){
const okapi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", P: "#ff8980", H: "#733828", j: "#482333",
    K: "#251728", W: "#fffefd", J: "#aa5128", y: "#9b7d71",
    U: "#4db349", V: "#154336", L: "#adec55", h: "#9c6cfa",
    i: "#cbb7ff"
  };
  const okapi = [
    "....D......D.",
    "....DPD..DPD.",
    "....DPPHHPPD.",
    ".....jHHHHH..",
    "......HHHKH..",
    ".....jHHWKJJ.",
    "...HHjHWWyyyD",
    "..HHHjHHWWyyD",
    ".HWWjHHHHHK..",
    ".KHHWWHHHH...",
    "K.WWjHHHHj...",
    "K.KK.K..jH...",
    "..WW.D..jH...",
    "..HH.D..WW...",
    "..WW.D..HH...",
    "..KKKK..KKK..",
    "..KKKK..KKK.."
  ];
  const twig = [
    "....H",
    ".UUVH",
    "..UVH",
    "...H.",
    "...H.",
    "...H.",
    "..H..",
    "..H..",
    "..H..",
    "..H.."
  ];
  const leaf = [
    ".UUU",
    "LLUV",
    ".UV."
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
    const reach = pulse(t, 6, 20, 31, 49);
    const curl = pulse(t, 19, 25, 37, 46);
    paint(twig, 12, 2);
    paint(okapi, 0, 0);
    const x = 12 + Math.round(3 * reach);
    const y = 8 + Math.round(2 * reach - 3 * curl);
    if (reach) {
      line(11, 8, x, 8 + Math.round(2 * reach), "h");
      line(x, 8 + Math.round(2 * reach), x, y, "i");
    }
    if (t < 32) paint(leaf, 12, 6);
    else if (t < 48) stretch(leaf, 3, 0, reach, reach, x, y);
    else if (t > 53) {
      const grow = (t - 53) / 11;
      stretch(leaf, 3, 0, grow, grow, 15, 6);
    }
    return canvas;
  };
})();
return okapi_8bit;
},
function(){
const lionbangle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", G: "#ffbf2f", P: "#ff8980", E: "#bf1c39",
    M: "#7e1933", F: "#fff2ce", O: "#ca7026", Y: "#fff28a",
    H: "#733828", W: "#fffefd", D: "#453049"
  };
  const leftBand = [
    ".....RGG",
    "...RRRRG",
    "..RPRREE",
    ".RPRE...",
    ".RRE....",
    "GGR.....",
    "GGE.....",
    "RRE.....",
    "RRRG....",
    ".ERGGG..",
    "..EEGGG.",
    "...EEEEE"
  ];
  const rightBand = [
    "GGR.....",
    "GRRRR...",
    "EERRPR..",
    "...ERPR.",
    "....ERR.",
    ".....RGG",
    ".....EGG",
    ".....ERR",
    "....GRRR",
    "..GGGRE.",
    ".GGGEE..",
    "EEEEE..."
  ];
  const jaw = [
    "..MMM..",
    ".MRRRM.",
    "MMRRRMM",
    "FMRRRMF",
    ".OGGGO.",
    "..OOO.."
  ];
  const lion = [
    "....O....",
    ".G.GGG.G.",
    ".GGGGGGG.",
    "GYYGYGYYG",
    "OGHHGHHGO",
    "OYGWGWGYO",
    ".OGDDDGO.",
    "..GGDGG..",
    "..W...W.."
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
    const t = frame % 60;
    const roar = pulse(t, 5, 14, 39, 49);
    const open = pulse(t, 14, 25, 32, 39);
    turn(leftBand, 7, 1, .15 * open, 8, 1);
    turn(rightBand, 0, 1, -.15 * open, 8, 1);
    paint(jaw, 5, 9 + Math.round(2 * roar));
    paint(lion, 4, 4 - Math.round(roar));
    if (t >= 45 && t < 54) {
      for (const x of [4, 12]) {
        if (Math.abs(49 - t) < 3) spark(x, 10);
        else dot(x, 10, "W");
      }
    }
    return canvas;
  };
})();
return lionbangle_8bit;
},
function(){
const chawanmushi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", J: "#aa5128", C: "#daeaff", b: "#2a56ae",
    c: "#258ee8", A: "#acbfe0", Y: "#fff28a", L: "#adec55",
    E: "#bf1c39", F: "#fff2ce", P: "#ff8980", G: "#ffbf2f",
    V: "#154336", d: "#64ceff"
  };
  const cup = [
    "..WWWWWWWWWW..",
    ".WJJJJJJJJJJW.",
    "WJJJJJJJJJJJJW",
    "WJJJJJJJJJJJJW",
    "CWWJJJJJJJJWWC",
    ".CWWccWWccWWC.",
    ".bccWWccWWccb.",
    ".bccWWccWWccb.",
    "..WWccWWccWW..",
    "...CCCCCCCC...",
    "....AAAAAA...."
  ];
  const custard = [
    "...YYL..EE..",
    ".YFFLLLEPPE.",
    "YGGYVLLVEEPY",
    "YYGYVLYYYEPY",
    "..YYYYYYYY.."
  ];
  const lid = [
    ".....ddd......",
    "....dWddd.....",
    "..WWcccccWWW..",
    ".WcWWWWWWWWWc.",
    "WbWWWWWWWWWWbW",
    "CWccbWWWWbccWC",
    ".CWWbbbbbWWWC."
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
    const t = frame % 72;
    const phase = (t + 26) % 72;
    const rise = pulse(phase, 5, 21, 45, 63);
    const wobble = Math.sin(phase * Math.PI / 4) * pulse(phase, 11, 20, 27, 49);
    paint(cup, 0, 6);
    stretch(custard, 6, 4, 1 - wobble * .025, 1 + .12 * wobble, 7, 10);
    turn(lid, 7, 3, -.26 * rise, 7 + Math.round(2 * rise), 7 - Math.round(4 * rise));
    return canvas;
  };
})();
return chawanmushi_8bit;
},
function(){
const seadome_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", S: "#8893b6",
    d: "#64ceff", n: "#bcf4ff", R: "#f43c49", c: "#258ee8",
    O: "#ca7026", X: "#3bd7bf", G: "#ffbf2f", b: "#2a56ae",
    F: "#fff2ce"
  };
  const tube = [
    ".A.............A.",
    "ACWWWWWWWWWWWWWCA",
    "ACWWWWWWWWWWWWWCA",
    "ACWWWWWWWWWWWWWCA",
    "ACCCCCCCCCCCCCCCA",
    ".SSSSSSSSSSSSSSS."
  ];
  const glass = [
    "....ddd....",
    "..ddnnndd..",
    ".dnWWndddd.",
    ".dWWnRRddd.",
    "cnWdRRRRddc",
    "cndRRRRRRdc",
    "cdOOOOOOOOc",
    "cXGbbGGOGGc",
    "cXGbbGGOGGc",
    ".XGGGGGOGX.",
    ".AAAAAAAAA.",
    "..bbcccbb.."
  ];
  const bubble = [
    ".d.",
    "W.d",
    ".c."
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
    paint(tube, 0, 9);
    paint(glass, 3, 4);
    for (let j = 0; j < 4; j++) {
      const x = [3, 13, 1, 15][j];
      const on = pulse(t, j * 6, 5 + j * 6, 32 + j * 6, 39 + j * 6);
      dot(x, 11, on > .5 ? "G" : "b", 1, 2);
      dot(x, 10, on > .5 ? "F" : "d");
    }
    for (let i = 0; i < 3; i++) {
      const f = ((t + i * 20) % 60) / 60;
      const x = (i === 1 ? 3 : 13) + Math.round(Math.sin(12 * f));
      const y = 7 - Math.round(6 * f);
      const size = (i === 0 ? 1 : .7) * Math.min(1, f * 7, (1 - f) * 9);
      if (size >= .85) paint(bubble, x - 1, y - 1);
      else if (size > .16) {
        if (size > .46) dot(x, y + 1, "d");
        dot(x, y, "n");
      }
    }
    return canvas;
  };
})();
return seadome_8bit;
},
function(){
const cattleyas_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", L: "#adec55", i: "#cbb7ff",
    u: "#ffcedc", h: "#9c6cfa", W: "#fffefd", g: "#7241b1",
    m: "#981859", r: "#de4180", Y: "#fff28a", p: "#ff90b5",
    G: "#ffbf2f", V: "#154336", F: "#fff2ce"
  };
  const leaves = [
    "..............U.",
    ".............UN.",
    "............UN..",
    "N..........UN..N",
    "NLLUN..U..UN.UNN",
    ".NULLUNUNULLUUN.",
    ".NNUUUNUNUUUUN..",
    "...NNUNUNUUN....",
    ".....NNUNN......",
    ".......N........"
  ];
  const petals = [
    ".....ii......",
    "....iuii.....",
    ".ii.huiih.ii.",
    "iWiihiiihiiii",
    "iiiiiuuuiiiii",
    ".hhhiiiiihhh.",
    "..ihhiiihhi..",
    ".ihh.....hhi.",
    ".gh.......hg."
  ];
  const lip = [
    "...mr....",
    "..rYYr...",
    ".mpGGpm..",
    "mrpprpprm",
    "mrprrrprm",
    ".mrrmrrm.",
    "..m.m.m.."
  ];
  const bud = [
    ".i.",
    "iuu",
    "hii",
    ".UV"
  ];
  const side = [
    "..ii..",
    ".iuii.",
    "iihhii",
    "himYpi",
    ".rrpr.",
    "..mm.."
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
    const f = pulse(t, 5, 24, 48, 67);
    const budOpen = pulse(t, 23, 41, 53, 65);
    paint(leaves, 0, 7);
    dot(6, 7, "N", 1, 6);
    paint(petals, 0, 0);
    stretch(lip, 4, 0, .5 + f * .5, .53 + f * .47, 6, 5);
    paint(bud, 13, 4);
    if (budOpen) stretch(side, 3, 3, budOpen, .4 + .6 * budOpen, 14, 5);
    if (f > .6) {
      dot(6, 6, "Y", 2, 2);
      dot(5, 6, "F", 2);
    }
    return canvas;
  };
})();
return cattleyas_8bit;
},
function(){
const butterchurn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", H: "#733828", J: "#aa5128",
    S: "#8893b6", A: "#acbfe0", O: "#ca7026", Y: "#fff28a",
    W: "#fffefd", G: "#ffbf2f", C: "#daeaff", F: "#fff2ce"
  };
  const barrel = [
    "....TTTTT....",
    "..TIIIIIIIT..",
    ".TIHHHHHHHIT.",
    ".JTTTTTTTTTJ.",
    ".SAAAAAAAAAS.",
    ".JOHITTJOOOJ.",
    "JOOHITTJOOOJJ",
    "JOOHITTJOOOJJ",
    "JOOHITTJOOOJJ",
    "JOOHITTJOOOJJ",
    ".SAAAAAAAAAS.",
    ".JOHITTJOOOJ.",
    "..HHHHHHHHH.."
  ];
  const stick = [
    ".IIIII.",
    "OOOOOOO",
    "..IT...",
    "..IT...",
    "..IT...",
    "..IT...",
    "..IT..."
  ];
  const butter = [
    ".YYY.",
    "YWYYY",
    "YYGYG",
    ".GGG."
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
    const k = t % 16;
    const deep = Math.round(3 * (1 - Math.cos(k * Math.PI / 8)) / 2);
    const lift = pulse(t, 40, 48, 51, 57);
    paint(barrel, 2, 4);
    stretch(stick, 3, 6, 1, 1 - deep / 7, 8, 6);
    if (lift > 0) stretch(butter, 2, 1, .35 + .65 * lift, lift, 8, 6 - Math.round(3 * lift));
    if (k >= 6) {
      for (const dir of [-1, 1]) {
        const f = (k - 6) / 10;
        const x = 8 + dir * Math.round(2 + f * 6.3);
        const y = 6 - Math.round(Math.sin(f * Math.PI) * (dir < 0 ? 3 : 2));
        dot(x, y, "C");
        dot(x, y - 1, "W");
        dot(x - dir, y + 1, "F");
      }
    }
    return canvas;
  };
})();
return butterchurn_8bit;
},
function(){
const turnskip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", P: "#ff8980", N: "#237942",
    o: "#ff6b22", G: "#ffbf2f", K: "#251728", M: "#7e1933",
    J: "#aa5128", n: "#bcf4ff", d: "#64ceff", W: "#fffefd",
    b: "#2a56ae", V: "#154336", Y: "#fff28a"
  };
  const rest = [
    "..UUU..",
    ".ULLLU.",
    "ULLUUUU",
    "UUUUUUU",
    "UPUUUPU",
    ".NUUUN.",
    "..NNN..",
    ".NUUUN.",
    "UULLLUU",
    ".NNNNN."
  ];
  const awake = [
    "..ooo..",
    ".oGGGo.",
    "oGGGGGo",
    "oGKGKGo",
    "oPKGKPo",
    ".ooMoo.",
    "..JJJ..",
    ".ooooo.",
    "ooGGGoo",
    ".JJJJJ."
  ];
  const moon = [
    "..nn.",
    ".nd..",
    "nW...",
    "nd...",
    "bd..b",
    ".bdd."
  ];
  const halo = [
    "..WWW..",
    ".W...W.",
    "W.....W",
    ".WWWWW."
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
    const t = frame % 72;
    const sleep = pulse(t, 12, 21, 54, 64);
    const change = pulse(t, 16, 34, 50, 68);
    const y = Math.round(1.65 * sleep);
    const x = Math.round(3 + change * 10);
    paint(rest, 0, 5 + y);
    paint(awake, 10, 5);
    if (sleep < .5) {
      dot(2, 8 + y, "K", 1, 2);
      dot(4, 8 + y, "K", 1, 2);
    } else {
      dot(1, 9 + y, "K", 2);
      dot(4, 9 + y, "K", 2);
      dot(3, 10 + y, "V");
    }
    paint(moon, 6, 2 - Math.round(sleep * 2));
    const arc = Math.round(3 * Math.sin(change * Math.PI));
    paint(halo, x - 3, 3 - arc);
    if (change === 1) spark(15, 4 + Math.round(.55 * Math.sin(t * Math.PI / 4)), "Y");
    return canvas;
  };
})();
return turnskip_8bit;
},
function(){
const webhook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", d: "#64ceff", W: "#fffefd", a: "#202e63",
    S: "#8893b6", b: "#2a56ae", C: "#daeaff", L: "#adec55",
    z: "#9cffe7", U: "#4db349", N: "#237942", X: "#3bd7bf"
  };
  const socket = [
    "..ccc..",
    ".cdWWc.",
    "cdWaSWb",
    "cWaaaCb",
    "cWSaSCb",
    ".bCCCb.",
    "..bbb.."
  ];
  const light = [
    ".LLL.",
    "LLzUU",
    "LzWWU",
    ".UzUN",
    "..N.."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const points = [[8, 3], [3, 13], [13, 13], [8, 3]];
    for (let j = 0; j < 3; j++) {
      const [x, y] = points[j], [u, v] = points[j + 1];
      const bendX = [-2, 0, 2][j], bendY = [-1, 2, -1][j];
      const at = f => [
        Math.round(x + (u - x) * f + 4 * f * (1 - f) * bendX),
        Math.round(y + (v - y) * f + 4 * f * (1 - f) * bendY)
      ];
      for (let i = 0; i < 10; i++) line(...at(i / 10), ...at((i + 1) / 10), j === 1 ? "U" : "c", 2);
      if (Math.floor(t / 18) === j) {
        const [px, py] = at((t % 18) / 18);
        dot(px, py, "X", 2, 2);
        dot(px, py, "W");
      }
    }
    for (let j = 0; j < 3; j++) {
      const [x, y] = points[j];
      paint(socket, x - 3, y - 3);
      if (Math.abs(t - j * 18) <= 4 || (j === 2 && t > 36)) paint(light, x - 2, y - 2);
    }
    if (t > 33 && t < 44) spark(14, 11);
    return canvas;
  };
})();
return webhook_8bit;
}
]);
