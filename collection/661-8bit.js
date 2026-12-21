window.pixelBatch("661-8bit",[
function(){
const basketweaver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", W: "#fffefd", B: "#59587b", t: "#ffdab3",
    K: "#251728", U: "#4db349", N: "#237942", V: "#154336",
    C: "#daeaff", J: "#aa5128", H: "#733828", T: "#ea9647",
    O: "#ca7026", G: "#ffbf2f", I: "#ffdf9e", Y: "#fff28a"
  };
  const person = [
    ".....DDDDD....",
    "...DDDBBBBB...",
    "..DDBBBBBBBB..",
    "WWWWWWWWWWWWW.",
    ".WWWWWWWWWWWW.",
    ".W.DDDDDttttt.",
    "W..DttDDtttKt.",
    "....tttttttKt.",
    "...UUNNttttt..",
    "..UUNVCCVVUNtt",
    "..UNNVVCCVUNtt",
    "..VNNVVVCVNN..",
    "..VDDDDDDDD...",
    "..VVNNNVVNN...",
    "..NNNNBBBB....",
    "..VVVBBBCCB...",
    ".....KKKK....."
  ];
  const basket = [
    "..JJHHHHJJ..",
    ".JHHTHHHTHJ.",
    "OHHHTHHHTHHO",
    "OGGOIGGOIGGO",
    ".IIOTIIOTII.",
    ".OGHOGGHOGO.",
    "..OOOTTOOO..",
    "....JJJJ...."
  ];
  const rim = [
    "GYYYYYYYYYYG",
    ".OOOOOOOOOO."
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
    const t = frame % 60;
    const weave = pulse(t, 3, 19, 27, 42);
    const finish = pulse(t, 36, 45, 51, 59);
    const hx = 6 + Math.round(5 * weave + 2 * finish);
    const hy = 10 + Math.round(Math.cos(t * .54) * weave + finish);
    paint(person, 0, 0);
    paint(basket, 5, 9);
    for (let x = 5; x <= 16; x++) {
      const y = 11 + Math.round(.7 * Math.sin((x - hx) * 1.4) - 3 * (1 - weave) * (16 - x) / 11);
      if (weave > .3 && x % 4 === 1 && x > hx) continue;
      dot(x, y + 1, "G");
      dot(x, y, "I");
    }
    if (finish > 0) stretch(rim, 6, 0, finish, 1, 11, 10);
    line(2, 10, hx - 1, hy, "N", 2);
    line(2, 9, hx - 1, hy - 1, "U");
    dot(hx - 1, hy - 1, "t", 3, 2);
    dot(hx - 1, hy + 1, "t", 2);
    return canvas;
  };
})();
return basketweaver_8bit;
},
function(){
const paperfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", A: "#acbfe0", M: "#7e1933",
    C: "#daeaff", E: "#bf1c39", K: "#251728", Y: "#fff28a",
    G: "#ffbf2f", J: "#aa5128", O: "#ca7026"
  };
  const tail = [
    "R.....",
    ".RR...",
    ".RWR..",
    ".RWWR.",
    "..AWWR",
    ".RAAWR",
    ".RAMM.",
    ".RM...",
    "R....."
  ];
  const fish = [
    "....WWRRR....",
    "..WWWWARRRR..",
    ".WRRWWWARGYG.",
    "RRRRRWWWWGKKW",
    "ERRRRRRWWWGGW",
    ".ERRRRRCCCCC.",
    "..EMMMCCCC...",
    "....M.CC....."
  ];
  const fin = [
    "...GGGG..",
    ".GGYJYGG.",
    "GGGYJYGYG",
    ".GGYJYGYG",
    "..GGYJYGO",
    "...OOYOO."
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
    const t = frame % 52;
    const a = t * Math.PI / 26;
    const unfold = pulse(t, 4, 18, 37, 49);
    const y = Math.round(.7 * Math.sin(a));
    turn(tail, 4, 4, .3 * Math.sin(a * 3), 5, 10 + y);
    stretch(fin, 5, 5, .6 + .4 * unfold, .21 + .79 * unfold, 8, 7 + y);
    paint(fish, 4, 6 + y);
    if (t >= 19 && t < 30) spark(8, 4 + y);
    return canvas;
  };
})();
return paperfish_8bit;
},
function(){
const sloth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", U: "#4db349", L: "#adec55",
    y: "#9b7d71", k: "#63515a", w: "#dec0a1", F: "#fff2ce",
    K: "#251728", p: "#ff90b5"
  };
  const branch = [
    ".UU..............",
    "ULLUJJJJJJJJJJJJJ",
    ".UUHHHHHHHHHHHHHH",
    ".U..............."
  ];
  const back = [
    "...FF.F..FF.",
    "...yFyk..yF.",
    "...yykk..kk.",
    "...yykk..kk.",
    "...yykkkkkk.",
    "..yywwwwyyyy",
    ".yykywwwyyyy",
    "yyykkyyyykyy",
    "yywyykyyyykk",
    ".ywwwyyyykk.",
    "..kyyyyykk..",
    "....kkkk...."
  ];
  const head = [
    "...wwyy..",
    ".ywwFFFy.",
    "yyFFFFFFF",
    "yHHKFHHKF",
    "kHpHFKFHH",
    ".kFFFFFF.",
    "..kkFFk.."
  ];
  const hand = [
    "F.F",
    "wFy",
    "yky",
    ".yy"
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
    const t = frame % 80;
    const reach = pulse(t, 8, 36, 53, 77);
    const swing = Math.sin(Math.PI * reach);
    const x = 7 + Math.round(7 * reach), y = 2 + Math.round(3 * swing);
    const dx = Math.round(reach);
    paint(branch, 0, 1);
    back.forEach((row, j) => paint([row], 1 + Math.round(dx * j / 11), 1 + j));
    const elbow = 7 + Math.round(reach * 4);
    line(6 + dx, 10, elbow, y + 4, "k", 2);
    line(elbow, y + 4, x, y, "y", 2);
    paint(hand, x - 1, y - 1);
    paint(head, 6 + dx, 7 + Math.round(.8 * swing));
    return canvas;
  };
})();
return sloth_8bit;
},
function(){
const hookblade_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    o: "#ff6b22", I: "#ffdf9e", T: "#ea9647", J: "#aa5128",
    G: "#ffbf2f", d: "#64ceff", D: "#453049", b: "#2a56ae",
    c: "#258ee8", a: "#202e63", W: "#fffefd", Y: "#fff28a"
  };
  const sword = [
    "...........IIooo.",
    ".........TIooJJoo",
    "........TIoJ...Jo",
    ".......TIoJ....Jo",
    "......TIoJ..J..oo",
    "...G.TIoJ...Jooo.",
    "...YGToJ.....JJ..",
    "....GddG.........",
    "...DDGGGG........",
    "..DD...GY........",
    ".GDD.............",
    "GDDG.............",
    "G.GG.............",
    ".GG.............."
  ];
  const ribbon = [
    ".c........",
    "ccdc......",
    ".bcddbbbb.",
    "...bbcccca",
    ".....aaa.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const a = t * Math.PI / 33;
    paint(sword, 0, 0);
    ribbon.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = Math.round(i * .14 * Math.sin(2 * a - i * .76));
        dot(1 + i, 11 + j + y, row[i]);
      }
    });
    if (t >= 8 && t <= 40) {
      const k = t - 8;
      const angle = (k - 12) * .225 - Math.PI * .87;
      const x = k < 12 ? 6 + Math.round(k * .36) : Math.round(13 + 2.5 * Math.cos(angle));
      const y = k < 12 ? 6 - Math.round(k * .36) : Math.round(3 + 2 * Math.sin(angle));
      if (k % 9 < 4) spark(x, y);
      else dot(x, y, "W");
    }
    return canvas;
  };
})();
return hookblade_8bit;
},
function(){
const gratinbread_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", I: "#ffdf9e", U: "#4db349", L: "#adec55",
    N: "#237942", W: "#fffefd", P: "#ff8980", E: "#bf1c39",
    T: "#ea9647", F: "#fff2ce", H: "#733828", O: "#ca7026"
  };
  const bread = [
    ".....IIIIII.....",
    "...IILLLJLLUI...",
    "..ILUUNPWUUNJI..",
    ".IWNNPEPWNNWWFI.",
    "TIWWWPWEPWWWWFIJ",
    "TTIIIFFFFFFIIITT",
    ".TTTTHIIIIHTTTO.",
    "..JTTTTTTTTTOJ..",
    "...JOOOOOOOJJ...",
    "......JJJJ......"
  ];
  const lid = [
    ".....TTTTT.....",
    "...TTIITTITO...",
    ".TTIITTIITTTTO.",
    "TTFIITFITTTITOJ",
    "JOTTTTTTTTTTOOJ",
    ".JOOOOOOOOOOOJ."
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
    const k = (frame + 28) % 66;
    const open = pulse(k, 3, 20, 44, 60);
    paint(bread, 0, 7);
    if (open > .6) {
      for (const [x, y, delay] of [[5, 11, 0], [9, 10, 7], [12, 11, 3], [7, 10, 11]]) {
        const age = (k + delay) % 13;
        if (age > 10) continue;
        const rise = Math.floor(age / 4);
        dot(x, y - rise, "T", rise > 1 ? 2 : 1);
        if (rise) dot(x, y - rise - 1, "F");
        dot(x - 1, y - rise, "W");
      }
    }
    paint(lid, Math.round(open), 6 - Math.round(6 * open));
    return canvas;
  };
})();
return gratinbread_8bit;
},
function(){
const hangglider_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", A: "#acbfe0", C: "#daeaff", d: "#64ceff",
    c: "#258ee8", b: "#2a56ae", a: "#202e63", t: "#ffdab3",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", G: "#ffbf2f",
    Y: "#fff28a"
  };
  const frameArt = [
    ".....A......",
    "....W.A.....",
    "...W...A....",
    "..W....SA...",
    "..C...bccd..",
    ".C...bccdaC.",
    "bbbbbbbaatC.",
    "bCCCCCCCCCCC"
  ];
  const kite = [
    "R..............",
    ".RRRR..........",
    "..RGGRRRR......",
    "...RGGGGGRRRR..",
    "...SGGGGGGGGGRR",
    "...SAAAAAAAAM..",
    "...RYYYYRRM....",
    "..RYYRRM.......",
    ".RRM..........."
  ];
  const ribbon = [
    "...Y",
    ".RRY",
    "RM.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = (frame % 60) * Math.PI / 30;
    const bank = .19 * Math.sin(a);
    const y = 7 + Math.round(Math.sin(a * 2));
    turn(frameArt, 5, 0, bank * .45, 9, y);
    turn(kite, 7, 4, bank, 9, y);
    const x = 9 + Math.round(-5 * Math.cos(bank) - 4 * Math.sin(bank));
    const v = y + Math.round(4 * Math.cos(bank) - 6 * Math.sin(bank));
    turn(ribbon, 3, 1, bank + .42 * Math.sin(a * 5), x, v + 1);
    return canvas;
  };
})();
return hangglider_8bit;
},
function(){
const riceears_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", J: "#aa5128", Y: "#fff28a", U: "#4db349",
    L: "#adec55", N: "#237942"
  };
  const early = [
    "....GGJ",
    "...YGJG",
    "..YGG.G",
    "..GG..G",
    ".YG...G",
    ".GGY..G",
    ".YG...G",
    ".G....G",
    "......G",
    "......G",
    "......G",
    "......G",
    "......G",
    "......G"
  ];
  const late = [
    "..GG...",
    ".GYYG..",
    ".G.GYG.",
    ".G..GG.",
    ".G...GY",
    ".G...GG",
    ".G....Y",
    ".G....G",
    ".G.....",
    ".G.....",
    ".G.....",
    ".G.....",
    "G......",
    "G......"
  ];
  const center = [
    "..GG.",
    ".GYGG",
    ".G.GY",
    ".G..G",
    ".G.YG",
    ".G..G",
    ".G.GY",
    ".G..G",
    ".G...",
    ".G...",
    ".G...",
    ".G...",
    "G....",
    "G....",
    "G....",
    "G....",
    "G...."
  ];
  const leaves = [
    "U...............",
    ".L....U........L",
    ".UL...U......UL.",
    "..UL..U.....LU..",
    "...UU..L...LU...",
    "....UU.L..LU....",
    ".....NUL.LU.....",
    "......NULU......",
    ".......NU......."
  ];
  const grain = [
    "Y",
    "G"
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
    const t = frame % 72;
    const wind = pulse(t, 9, 26, 32, 56);
    turn(early, 6, 13, -.09 * wind, 6, 16);
    turn(late, 0, 13, .13 * wind, 8, 16);
    paint(leaves, 0, 8);
    turn(center, 0, 16, .18 * wind, 6, 16);
    if (t > 30 && t < 59) {
      const age = t - 31;
      turn(grain, 0, 1, .17 * age, 10 + Math.round(1.5 * Math.cos(age * .27)), 7 + Math.round(age * .3));
    }
    return canvas;
  };
})();
return riceears_8bit;
},
function(){
const accordionlist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", c: "#258ee8", W: "#fffefd", S: "#8893b6",
    A: "#acbfe0", L: "#adec55", U: "#4db349", C: "#daeaff",
    d: "#64ceff"
  };
  const heading = [
    ".cccccccccccccc.",
    "cWWWWWWWWWWWWWWc",
    "cWWWWWWWWWWWWWWc",
    "cWccccccWWWWWWWc",
    "cWWWWWWWWWWWWWWc",
    ".bbbbbbbbbbbbbb."
  ];
  const toggle = [
    "c..",
    "cd.",
    "ccc",
    "cd.",
    "c.."
  ];
  const entry = [
    "LU.AAAAAAA",
    "UU.SSSSSSS"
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
    const k = (frame + 33) % 60;
    const open = pulse(k, 5, 25, 44, 55);
    const y = Math.round(5 * (1 - open));
    if (open > 0) {
      const h = Math.round(10 * open);
      dot(0, 4 + y, "c", 16, h + 1);
      dot(1, 4 + y, "C", 14, h + 1);
      dot(1, 5 + y, "W", 14, h);
      dot(1, 5 + h + y, "b", 14);
      for (let i = 0; i < 3; i++) {
        const show = Math.min(1, Math.max(0, (h - 3 * i) / 3));
        if (show > 0) stretch(entry, 0, 0, 1, show, 3, 6 + 3 * i + y);
      }
    }
    paint(heading, 0, y);
    turn(toggle, 1, 2, Math.PI * .5 * pulse(k, 3, 13, 44, 54), 12, 2 + y);
    return canvas;
  };
})();
return accordionlist_8bit;
},
function(){
const armorbreak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", B: "#59587b",
    S: "#8893b6", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a"
  };
  const plate = [
    "..SBB.....BSS..",
    ".SSASB...BASSB.",
    "BCAASCBBCSSAASB",
    "SCBBACCCAAABBAS",
    "AACACWWCAAAACCS",
    ".BBSWWWWCAAASB.",
    ".MMMMMMMMMMMMM.",
    "..RRRRRRRRRRR..",
    "...CAACCAAAAS..",
    "...CCWCCAAAS...",
    "...SCWCCACAS...",
    "...SCCCCAASS...",
    "....SSSAAAB....",
    ".....BBBBB.....",
    ".......B......."
  ];
  const flare = [
    ".....R.....",
    ".....R.....",
    "....MRM....",
    "....RYR....",
    "R..RRYRR..R",
    ".RRRYWYRRR.",
    "..RYYWYYR..",
    ".RRRYWYRRR.",
    "RR.RRYRR.RR",
    "....RYR....",
    "....MRM....",
    ".....R.....",
    ".....R....."
  ];
  const stud = [
    "YG",
    "GG"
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
    const t = frame % 60;
    const crack = pulse(t, 8, 17, 49, 54);
    const split = pulse(t, 17, 27, 39, 51);
    const gap = Math.round(split * 1.35);
    if (split > 0) stretch(flare, 5, 6, split, .91 + .09 * Math.sin(t * 1.5), 8, 8);
    plate.forEach((row, j) => {
      const cut = 7 + Math.round(.85 * Math.sin(j * 1.5));
      for (let i = 0; i < row.length; i++) {
        const dir = i < cut ? -1 : 1;
        const broken = row[i] !== "." && j < crack * 15 && i === cut;
        dot(1 + i + dir * gap, 1 + j, broken ? "K" : row[i]);
      }
    });
    const lift = Math.round(4 * pulse(t, 15, 24, 27, 41));
    paint(stud, 2 - gap, 4 - lift);
    paint(stud, 13 + gap, 4 - lift);
    return canvas;
  };
})();
return armorbreak_8bit;
},
function(){
const pollresult_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", A: "#acbfe0", W: "#fffefd", U: "#4db349",
    V: "#154336", O: "#ca7026", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a"
  };
  const lid = [
    "..ggggggggggg..",
    ".hiiiiiiiiiiih.",
    "hhKKKKKKKKKKKhh",
    "hhiiiiiiiiiiihh",
    "ggggggggggggggg"
  ];
  const ballot = [
    ".AAAAAAA.",
    "AWWWWWWWA",
    "AWWUUUWWA",
    "AWUWWWUWA",
    "AWUWWWUWA",
    "AWVWWWUWA",
    "AWWVVVWWA",
    "AWWWWWWWA",
    ".AAAAAAA."
  ];
  const box = [
    "ggggggggggggggg",
    "hihhhhOOOhhhhhg",
    "hihhhOGGGOhhhhg",
    "hihhhOGGGJhhhhg",
    "hihhhhJJJhhhhhg",
    "ghhhhhhhhhhhhhg",
    ".fffffffffffff."
  ];
  const light = [
    ".YYY.",
    "YWYYG",
    "YYGGG",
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const drop = pulse(t, 6, 26, 46, 55);
    paint(lid, 1, 6);
    if (drop < 1) {
      const y = Math.round(9 * drop);
      ballot.forEach((row, j) => {
        if (j + y > 8) return;
        const skew = Math.round((j - 7) * .23 * (1 - drop));
        paint([row], 4 + skew, j + y);
      });
    }
    paint(box, 1, 10);
    if (t > 24 && t < 48) {
      paint(light, 6, 11);
      if (t < 34) spark(7, 12);
    }
    return canvas;
  };
})();
return pollresult_8bit;
}
]);
