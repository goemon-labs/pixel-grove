window.pixelBatch("681-8bit",[
function(){
const snowshoer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", K: "#251728", C: "#daeaff", h: "#9c6cfa",
    i: "#cbb7ff", g: "#7241b1", f: "#49266a", t: "#ffdab3",
    T: "#ea9647", o: "#ff6b22", J: "#aa5128", G: "#ffbf2f",
    A: "#acbfe0", H: "#733828", D: "#453049", I: "#ffdf9e"
  };
  const traveler = [
    "....WW......",
    "....CC......",
    "..hhhhhgg...",
    ".hhiihhhgg..",
    "iiiiiiiiiii.",
    "gWWWggggggg.",
    "WWWCDtttttt.",
    "WWWCDttttKt.",
    ".WCCtttttKt.",
    ".TTiiiiiiig.",
    "TTooJoGooooi",
    "hhgoooGooihg",
    ".foooGoooJ..",
    "..DDDDDDD..."
  ];
  const foot = [
    "..JJJ...",
    ".HIIHJT.",
    "THTHTHTT",
    ".JJJJJ.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const angle = t * Math.PI / 18;
    for (let i = 0; i < 2; i++) {
      const a = angle + i * Math.PI;
      const x = 5 + i * 7 + Math.round(Math.cos(a));
      const lift = Math.max(0, Math.sin(a));
      turn(foot, 4, 2, -.2 * lift, x, 15 - Math.round(2 * lift));
      const age = (t + 18 * i + 18) % 36;
      if (age < 9) {
        for (const side of [-1, 1]) {
          const u = x + side * (3 + Math.round(age * .17));
          const v = 16 - Math.round(age * (9 - age) * .13);
          if (u < 0 || u > 16) continue;
          dot(u, v, "A");
          dot(u, v - 1, "W");
        }
      }
    }
    paint(traveler, 2 + Math.round(.6 * Math.sin(angle)), 1 - Math.round(Math.abs(Math.sin(angle)) * .8));
    return canvas;
  };
})();
return snowshoer_8bit;
},
function(){
const geodebat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", D: "#453049",
    B: "#59587b", g: "#7241b1", f: "#49266a", h: "#9c6cfa",
    W: "#fffefd", i: "#cbb7ff"
  };
  const gem = [
    "....i....",
    "g..ihh..g",
    "gWgihhggg",
    "gggihhggg",
    ".ggKggKKg",
    ".gKWggKWg",
    ".giiggig.",
    "..ggWKgg.",
    "..hhiif..",
    "...ifh...",
    "....i...."
  ];
  const left = [
    "...AAA",
    "..AAAS",
    ".AASSS",
    "SSSSSB",
    "SSBBBD",
    "BBDggB",
    "BBggiB",
    "DBBgBB",
    ".DBBBB",
    ".DBBBB",
    "..DBBB",
    "....DD"
  ];
  const right = [
    "BS....",
    "SAAAS.",
    "SSAAAS",
    "DBBSSS",
    "BDDDDD",
    "hDBSSB",
    "hBSASB",
    "BBASSB",
    "BAASB.",
    "BSSBB.",
    "BBBD..",
    "DD...."
  ];
  const wingA = [
    "B......",
    "BBB....",
    "BSAA...",
    "BSSSB..",
    "BDBBBg.",
    "BDDghg.",
    "BggggDB",
    ".DDBBDB",
    ".D.BBBB",
    "...D.DB",
    "......D"
  ];
  const wingB = [
    ".....B",
    "...BBB",
    "..SASB",
    ".SSSBB",
    ".BggDB",
    "DDghBB",
    "DgDDBB",
    "DBBDD.",
    "DBB.B.",
    "DB....",
    "D....."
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
    const t = frame % 66;
    const k = (t + 28) % 66;
    const open = pulse(k, 6, 23, 45, 59);
    const lift = -Math.round(2 * open + .6 * Math.sin(t * Math.PI / 11) * open);
    const unfold = Math.max(0, (open - .36) / .64);
    const fold = Math.max(0, 1 - open / .6);
    const flap = 1 + .1 * Math.sin(t * Math.PI / 5.5);
    if (unfold > 0) {
      stretch(wingA, 6, 7, unfold, flap, 6, 10 + lift);
      stretch(wingB, 0, 7, unfold, flap, 11, 11 + lift);
    }
    paint(gem, 4, 5 + lift);
    if (fold > 0) {
      const x = Math.round(2 * (1 - fold));
      stretch(left, 2, 6, fold, 1, 4 + x, 10 + lift);
      stretch(right, 4, 6, fold, 1, 12 - x, 10 + lift);
    }
    if (k > 19 && k < 45) {
      if (Math.sin(t * .55) >= -.5) spark(9, 6 + lift, "i");
      dot(9, 6 + lift, "W");
    }
    return canvas;
  };
})();
return geodebat_8bit;
},
function(){
const cormorant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    T: "#ea9647", W: "#fffefd", G: "#ffbf2f", c: "#258ee8",
    n: "#bcf4ff"
  };
  const body = [
    ".....BB...",
    "....BBBD..",
    "....BBDD..",
    "...BBBDD..",
    "...BBDDD..",
    "..BDDDDD..",
    ".KDDDDKD..",
    "KKKDDDDDK.",
    "K..TT..TTT"
  ];
  const neck = [
    "..BBB...",
    ".BBKB...",
    ".BWWGGG.",
    ".DDWWG..",
    ".BD.....",
    "KD......",
    "KD......",
    "KD......",
    "KD......"
  ];
  const left = [
    "K........",
    "KDD......",
    ".KDBD....",
    "KDBBBD...",
    ".KDBBSDD.",
    "KKDBBBBBD",
    ".KDDDBBBD",
    "..KDDDBD.",
    "...KKDD..",
    ".....K..."
  ];
  const right = [
    "......K",
    ".....KK",
    "....KDK",
    "...DDDK",
    "..DDDKK",
    "DBBBDDK",
    "DBDDDK.",
    ".KDDK.."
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
    const k = (t + 25) % 72;
    const open = pulse(k, 4, 20, 49, 67);
    const shake = Math.sin(t * Math.PI / 3) * .11 * pulse(k, 17, 22, 32, 42);
    function spread(wing, pivot, base, side) {
      if (open === 1) {
        turn(wing, pivot, 6, side * shake, base, 9);
        return;
      }
      wing.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = i - pivot;
          const x = base + Math.round(d * (.47 + .53 * open));
          dot(x, 3 + j + Math.round(Math.abs(d) * (1 - open) * .86), row[i]);
        }
      });
    }
    spread(right, 0, 9, -1);
    paint(body, 2, 7);
    turn(neck, 0, 8, .29 * pulse(k, 25, 38, 49, 61), 8, 8);
    spread(left, 7, 8, 1);
    for (let i = 0; i < 3; i++) {
      const age = k - 19 - 4 * i;
      if (age < 0 || age > 12) continue;
      for (const side of [-1, 1]) {
        const x = 8 + side * (5 + Math.round(.25 * age));
        const y = 6 + Math.round(.07 * age * (age - 9)) + i;
        dot(x, y, "c");
        dot(x, y - 1, "n");
      }
    }
    return canvas;
  };
})();
return cormorant_8bit;
},
function(){
const rosepin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    A: "#acbfe0", C: "#daeaff"
  };
  const leaves = [
    "G...............G",
    "GYG...........GYG",
    "OGYYG.......GYYGO",
    ".GOGGG.....GGGOG.",
    "..GGGOO...OOGGG..",
    "....OGGGGGGGO....",
    "......OOGO......."
  ];
  const petals = [
    "....RRRER....",
    "..RRPPRRERR..",
    ".RRERRRRRRRE.",
    "RPPRERRRRMREE",
    "RREERRRRMPRRR",
    "RERMMMRMRRREE",
    "ERRERMMRRRREM",
    ".MERRRRRREEE.",
    "..MEEEERREM..",
    "....MMMMM...."
  ];
  const rose = [
    "..RPPR..",
    ".RRRRMR.",
    "RPERREER",
    "WRMERPMR",
    "RRMRMERP",
    "ERRRMMRR",
    ".MERRRE.",
    "..MEEE.."
  ];
  const chain = [
    ".G.",
    "WC.",
    ".A.",
    ".G.",
    ".CW",
    ".G.",
    "WCA",
    ".C."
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
    const t = frame % 64;
    const angle = Math.sin(t * Math.PI / 16) * .32;
    const s = .78 + .24 * pulse(t, 6, 28, 43, 61);
    turn(chain, 1, 0, angle, 8, 9);
    paint(leaves, 0, 3);
    stretch(petals, 6, 5, s, s, 8, 5);
    paint(rose, 4, 0);
    if (t > 23 && t < 34) spark(5, 3);
    if (t > 40 && t < 49) spark(7 - Math.round(5 * angle), 14);
    return canvas;
  };
})();
return rosepin_8bit;
},
function(){
const friedrice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", P: "#ff8980", N: "#237942",
    L: "#adec55", F: "#fff2ce", T: "#ea9647", O: "#ca7026",
    M: "#7e1933", R: "#f43c49", E: "#bf1c39", W: "#fffefd",
    A: "#acbfe0", C: "#daeaff", S: "#8893b6"
  };
  const plate = [
    ".....YYGGG......",
    "...YFPYYGPYG....",
    "..YPYNLYFFGGN...",
    "..YYGGYYGGGGLT..",
    ".RGGYFPGNYGGGTR.",
    "RFGLGGYPGGFYTGFR",
    "EFFTGGGGGNTTTOFE",
    ".REFFTTTTTTFFRE.",
    "..EERRRFFRRREE..",
    "....MMMMMMMM...."
  ];
  const spoon = [
    ".........W",
    "........WC",
    ".......WC.",
    "......WC..",
    ".....WC...",
    "....WC....",
    ".AAAWC....",
    "AWAAAS....",
    ".SSSS....."
  ];
  const bite = [
    ".GYNL.",
    "GFPGGT",
    ".OOOG."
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
    const dip = pulse(t, 4, 13, 18, 27);
    const lift = pulse(t, 16, 29, 39, 55);
    const x = Math.round(lift - dip);
    const y = Math.round(dip - 4 * lift);
    paint(plate, 0, 6);
    paint(spoon, 6 + x, 4 + y);
    if (t > 12 && t < 46) paint(bite, 6 + x, 8 + y);
    for (const [u, start] of [[7, 27], [10, 30], [9, 34], [6, 37]]) {
      const age = t - start;
      if (age < 0 || age > 10) continue;
      const v = 8 + Math.round(age * age * .04);
      dot(u, v, "O", 2);
      dot(u, v, "Y");
    }
    return canvas;
  };
})();
return friedrice_8bit;
},
function(){
const handcar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", G: "#ffbf2f", T: "#ea9647", O: "#ca7026",
    Y: "#fff28a", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    B: "#59587b", R: "#f43c49", E: "#bf1c39"
  };
  const cart = [
    ".......DD........",
    ".......OT........",
    "......O.TT.......",
    ".....OO..T.......",
    ".....O...TT......",
    "....OO....T......",
    "SSYYYYYYYYYYYYYSS",
    "AAGGGGGGGGGGGGGAA",
    "ASSASOOOOOOASSSA.",
    ".SDDDS....SDDDS..",
    "ADDCBDS..ADDCBDS.",
    "BDDBBDB..BDDBBDB.",
    ".BDDDB....BDDDB..",
    "..BBB......BBB..."
  ];
  const lever = [
    ".......G........",
    "DDDSSSYCAGSSSDDD",
    "DBBDDDGAGDDDDDBD"
  ];
  const rod = [
    "CRRRRRRRRC",
    ".EEEEEEEE."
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
    const a = (frame % 36) * Math.PI / 9;
    const twist = Math.sin(a) * .42;
    const x = Math.round(1.5 * Math.cos(a)), y = Math.round(1.5 * Math.sin(a));
    paint(cart, 0, 3);
    const u = 8 + Math.round(5 * Math.cos(twist));
    const v = 4 + Math.round(5 * Math.sin(twist));
    line(u, v, 12 + x, 13 + y, "R");
    turn(lever, 8, 1, twist, 8, 4);
    paint(rod, 3 + x, 13 + y);
    return canvas;
  };
})();
return handcar_8bit;
},
function(){
const rainshower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", A: "#acbfe0", S: "#8893b6",
    B: "#59587b", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const cloud = [
    "......CCC........",
    "....CWWWWW.WW....",
    "...WWWWWWWWWWW...",
    ".CWWWWWWWWWWWWC..",
    "CWWWWWWWWWWWWWCC.",
    "CWWWWWWWWWWWWWWWC",
    ".CCWWWWWWWWWWWCC.",
    "..CCCCCCCCCCCCC..",
    "....CCC..CCC....."
  ];
  const base = [
    "CCCCCCCAACCCCCA",
    "ACAAAACCAAAAAAS",
    ".SSAASSSSAAASS.",
    "...BSSSSSBB...."
  ];
  const pond = [
    "...ndnnndddn..",
    ".ddWWndddddddc",
    "ccdddddddddccc",
    "..QQcccccccQ.."
  ];
  const splash = [
    "..n..",
    "d.n.d",
    "dndnd",
    ".ddd."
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
    const k = (frame + 23) % 60;
    const rain = pulse(k, 4, 13, 44, 54);
    paint(pond, 1, 13);
    paint(cloud, 0, 0);
    if (rain > 0) stretch(base, 7, 2, .91 + .09 * rain, rain, 8, 7);
    for (let i = 0; i < 3; i++) {
      const age = k - 10 - i * 4;
      if (age < 0 || age > 38) continue;
      const x = 4 + i * 4;
      const v = age % 13;
      if (v < 9) {
        const y = 8 + Math.round(v * .62);
        dot(x, y, "c", 1, 3);
        dot(x, y + 1, "n");
      } else {
        stretch(splash, 2, 3, 1, v === 10 ? 1 : .62, x, 14);
      }
    }
    return canvas;
  };
})();
return rainshower_8bit;
},
function(){
const schedulepin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", W: "#fffefd", C: "#daeaff", S: "#8893b6",
    D: "#453049", c: "#258ee8", d: "#64ceff", b: "#2a56ae",
    Y: "#fff28a", o: "#ff6b22", J: "#aa5128", U: "#4db349",
    L: "#adec55"
  };
  const calendar = [
    "...D.........D...",
    ".cCAcccccccccACc.",
    "dddAdddddddddAddd",
    "ccccccccccccccccc",
    "bbbbbbbbbbbbbbbbb",
    "WWWWCWWWCWWWCWWWW",
    "WWWWSWWWSWWWSWWWW",
    "WAAWSAAWSAAWSAAWW",
    "WWWWSWWWSWWWSWWWW",
    "CCCCSCCCSCCCSCCCC",
    "WWWWSWWWSWWWSWWWW",
    "WWWWSWWWSWWWSWWWW",
    "WWWWSWWWSWWWSWWWW",
    ".AAAAAAAAAAAAAAA."
  ];
  const pin = [
    ".ooo.",
    "oYYoo",
    "ooooo",
    ".Joo.",
    "..J.."
  ];
  const tick = [
    ".....U",
    "....LU",
    "U..LU.",
    "ULUU..",
    ".UU..."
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
    const k = (frame + 8) % 60;
    const slide = pulse(k, 3, 9, 48, 52) + pulse(k, 12, 18, 48, 54) + pulse(k, 21, 27, 48, 56);
    const x = Math.round(4 * slide);
    const y = 4 - Math.round(Math.abs(Math.sin(slide * Math.PI)));
    paint(calendar, 0, 1);
    paint(pin, x, y);
    const check = pulse(k, 28, 33, 45, 51);
    if (check > 0) stretch(tick, 2, 2, check, check, 13, 12);
    if (k > 31 && k < 38) spark(15, 9);
    return canvas;
  };
})();
return schedulepin_8bit;
},
function(){
const streak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", D: "#453049", K: "#251728", G: "#ffbf2f",
    E: "#bf1c39", R: "#f43c49", o: "#ff6b22", O: "#ca7026",
    W: "#fffefd", Y: "#fff28a", H: "#733828"
  };
  const coals = [
    ".......BB........",
    "..BBB.BBBB.BBB...",
    ".BBBBDBBBBDBBBB..",
    "GDBEEDKBEEDKEEDDG",
    "YKKKKKKKKKKKKKKKY",
    ".GGGGYYYYYYGGGGG.",
    "..OYYYYYGGGGGGO..",
    "...OOGGGGGGGOO...",
    ".....HHHHHHH....."
  ];
  const ember = [
    "..R..",
    "..RR.",
    ".RoR.",
    ".RoRR",
    "RooYR",
    "RoYoR",
    ".RoR."
  ];
  const flame = [
    "....o.......",
    "....oo......",
    "....oGoo....",
    "...ooGGGo...",
    "o..oGGYGo..o",
    "ooGoGGYGGoGo",
    "oGGGGYYGGGGo",
    "oGGGYYWYGGGo",
    ".oGYYWWYYGo.",
    "..oGGYYGGo..",
    "....oooo...."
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
    const k = (t + 38) % 72;
    const merge = pulse(k, 26, 37, 52, 64);
    paint(coals, 0, 8);
    for (let i = 0; i < 3; i++) {
      const s = pulse(k, 3 + i * 8, 10 + i * 8, 30, 37);
      const x = 8 + Math.round((i - 1) * 5 * (1 - merge));
      if (s > 0) stretch(ember, 2, 6, 1, s, x, 10);
    }
    if (merge > 0) {
      const x = 8 + Math.round(.74 * Math.sin(t * .65));
      stretch(flame, 6, 10, .5 + .5 * merge, merge, x, 11);
    }
    for (const [base, start] of [[3, 33], [11, 36], [6, 43], [13, 47]]) {
      const age = k - start;
      if (age >= 0 && age < 12) {
        const x = base + Math.round(Math.sin(age * .5));
        const y = 7 - Math.round(age * .55);
        dot(x, y, "o");
        dot(x, y - 1, "Y");
      }
    }
    return canvas;
  };
})();
return streak_8bit;
},
function(){
const cuttrack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", B: "#59587b", Q: "#0b5263", d: "#64ceff",
    L: "#adec55", n: "#bcf4ff", Y: "#fff28a", W: "#fffefd",
    G: "#ffbf2f", O: "#ca7026", F: "#fff2ce"
  };
  const track = [
    ".BBBBBBBBBBBBBBB.",
    "BaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    "BQQQQQQQQQQQQQQQB",
    "BaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    "BaaaaaaaaaaaaaaaB",
    ".BBBBBBBBBBBBBBB."
  ];
  const grip = [
    ".O.",
    ".F.",
    ".G.",
    ".G.",
    ".G.",
    "YYY",
    "YOY",
    "YYY",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".O."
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
    const t = frame % 66;
    const trim = pulse(t, 3, 18, 50, 62);
    const left = 1 + Math.round(trim * 3);
    const right = 15 - Math.round(trim * 3);
    paint(track, 0, 3);
    const heights = [1, 2, 1, 3, 2, 1, 3, 1, 2, 3, 1, 2, 1];
    for (let i = 0; i < heights.length; i++) {
      const x = i + 2, h = heights[i];
      const inside = x > left && x < right && t >= 18 && t < 54;
      dot(x, 8 - h, inside ? "L" : "d", 1, 2 * h + 1);
      dot(x, 8 - h, inside ? "Y" : "n");
    }
    if (t >= 19 && t <= 50) {
      const x = 5 + Math.round(6 * (t - 19) / 31);
      dot(x, 2, "W", 1, 11);
      dot(x - 1, 2, "W", 3);
    }
    paint(grip, left - 1, 2);
    paint(grip, right - 1, 2);
    return canvas;
  };
})();
return cuttrack_8bit;
}
]);
