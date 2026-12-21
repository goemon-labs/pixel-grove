window.pixelBatch("701-8bit",[
function(){
const flutist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", N: "#237942", G: "#ffbf2f",
    H: "#733828", t: "#ffdab3", K: "#251728", J: "#aa5128",
    P: "#ff8980", R: "#f43c49", C: "#daeaff", E: "#bf1c39",
    W: "#fffefd", B: "#59587b", A: "#acbfe0"
  };
  const piper = [
    "......U.....",
    "...UULLLUU..",
    "..ULLUUUUUUU",
    ".NUUGUNNNNNN",
    ".HHHGHHttHt.",
    ".HHHHttttKt.",
    ".HJttttttKtt",
    ".HHHtPPtttt.",
    ".HHHRtttt...",
    "..RRRCCRRRR.",
    "..ERRRRRRE..",
    "...RRRGRR...",
    "..NNUUUUNN..",
    "..NNNNNNNN..",
    "...HH..HH...",
    "...JJJ.JJJ..",
    "...HHH.HHHH."
  ];
  const feather = [
    "W...",
    "WW..",
    ".CWW",
    "..CC"
  ];
  const pipe = [
    "CBCCBCCBCCC",
    "...t..t..AA",
    "...RRt.....",
    "..RR......."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const breath = Math.round(.56 * Math.sin(a * 2));
    paint(piper, 0, 0);
    turn(feather, 2, 2, .21 * Math.sin(a * 3), 3, 3);
    paint(pipe, 6, 8 + breath);
    for (let i = 0; i < 4; i++) {
      const lifted = Math.sin(a * 4 + i * 2.1) > .16;
      const x = [6, 8, 11, 13][i];
      dot(x, 8 + breath - (lifted ? 1 : 0), "t", 1, 2);
    }
    return canvas;
  };
})();
return flutist_8bit;
},
function(){
const peapod_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", V: "#154336", L: "#adec55",
    Y: "#fff28a", K: "#251728", P: "#ff8980", M: "#7e1933"
  };
  const shell = [
    "..NNN............",
    ".N..N............",
    ".NU..............",
    "N...............N",
    "NU.............NN",
    ".NNNVVVVVVVVVVVU.",
    ".NNUUUUUUUUUUUN..",
    ".NNUUUUUUUUUUN...",
    "...NNNNNNNNN....."
  ];
  const eldest = [
    "..LL.",
    ".YLLL",
    "LLKLK",
    "LPPLL",
    ".ULLU",
    "..UU."
  ];
  const middle = [
    "..N.N.",
    "...N..",
    "..LLL.",
    ".YLLL.",
    "LLKLKL",
    "LLPLML",
    ".ULLL.",
    "..UUU."
  ];
  const tiny = [
    "..LL.",
    ".LLLL",
    "LLKLK",
    "LPLLL",
    ".ULL.",
    "..U.."
  ];
  const lip = [
    "................N",
    "N..............NN",
    "NU............NU.",
    ".NLLLLLLLLLLLLU..",
    "..UUUUUUUUUUUN...",
    "...NNUUUUUUNN....",
    ".....NNNNNN......"
  ];
  const closed = [
    "..............UN",
    "...UULLLLLLUULU.",
    ".UULLLLLLLLLLUU.",
    "UUUUUUUUUUUUUUN.",
    ".NUUUUUUUUUUNN..",
    "...NNNNNNNN....."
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
    const k = (t + 20) % 64;
    const open = pulse(k, 6, 14, 49, 58);
    paint(shell, 0, 4);
    if (open > 0) {
      const peas = [eldest, middle, tiny];
      for (let i = 0; i < 3; i++) {
        const age = k - 12 - 10 * i;
        const hop = Math.sin(Math.PI * Math.max(0, Math.min(1, age / 13)));
        const y = Math.round((1 - open) * 3 - hop * (i === 1 ? 3 : 4));
        stretch(peas[i], i === 1 ? 3 : 2, i === 1 ? 5 : 3, .65 + open * .35, open, [3, 9, 13][i], 9 + y);
      }
    }
    stretch(lip, 8, 6, 1, 1.22 - .22 * open, 8, 15);
    if (open < 1) stretch(closed, 8, 4, 1, 1 - open, 8, 11);
    return canvas;
  };
})();
return peapod_8bit;
},
function(){
const mandrill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4a4641", y: "#837452", H: "#733828", K: "#251728",
    R: "#f43c49", c: "#258ee8", d: "#64ceff", b: "#2a56ae",
    M: "#7e1933", G: "#ffbf2f", J: "#aa5128", D: "#453049", w: "#bc936a",
    U: "#4db349", Y: "#fff28a", O: "#ca7026"
  };
  const ape = [
    "........k......",
    ".....k.kk.kk...",
    "....kkkkkkkkk..",
    "..kkkykHHHHHHk.",
    "...kykHKHHHHKH.",
    "..kyykHKKHRHKK.",
    ".kyykccdcbRRdcc",
    "..kykcdccRRRccc",
    ".kyykbbbMRRRMbb",
    "..kkkGGGGHHGGG.",
    ".yyyyykGGGGGG..",
    "yyyyyyykJGJJk..",
    "kyyyyyykkkkkk..",
    "kyyykkkkkkkkH..",
    ".kkkyyyykkkkHH.",
    "..DkkkkkDkkkHHH",
    "...DDDDD.DDDDD."
  ];
  const cheeks = [
    "..cddc...ddc.",
    ".ccddcb.ccddc",
    "cccccbb.bbbcc",
    ".bbbb....bbb."
  ];
  const fruit = [
    "...HU.",
    "..YGG.",
    ".YYGGG",
    "GGGGGO",
    ".GGGO.",
    "..OO.."
  ];
  const hands = [
    ".ww....w.",
    "ywwy..yww",
    ".kk....kk"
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
    const lift = pulse(t, 6, 20, 26, 38);
    const full = pulse(t, 20, 24, 42, 51);
    const x = -Math.round(1.3 * lift);
    const y = -Math.round(2.4 * lift);
    paint(ape, 0, 0);
    if (full > .35) {
      paint(cheeks, 3, 5 + Math.round(.6 * Math.sin(t * Math.PI / 4)));
      dot(9, 9, "H", 3);
    }
    line(4, 10, 9 + x, 13 + y, "k", 3);
    line(5, 10, 9 + x, 12 + y, "y");
    const bite = pulse(t, 19, 23, 51, 62);
    stretch(fruit, 3, 4, 1 - bite * .23, 1 - bite * .39, 12 + x, 13 + y);
    paint(hands, 8 + x, 12 + y);
    return canvas;
  };
})();
return mandrill_8bit;
},
function(){
const sunfan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", K: "#251728", B: "#59587b",
    R: "#f43c49", P: "#ff8980", M: "#7e1933", W: "#fffefd"
  };
  const raised = [
    "......GGGG.",
    "....YYKKKKG",
    "..YYBKKKKKG",
    ".YBKKKRRRKG",
    "GKKKKRPRRRG",
    "GKKKKRRRRRG",
    ".GKKKKRRRKG",
    ".GGKKKKKKKG",
    "..GGRKKKKG.",
    "..GGGGGGG..",
    ".BB........",
    "GG........."
  ];
  const fan = [
    ".......GGGG.",
    "....YYYKKKKG",
    "..YYBKKKKKKG",
    ".YBKKKRRRKKG",
    ".GKKKRPRRRKG",
    ".GKKKRRRRKG.",
    "..GKKKRRRKG.",
    "..GGRKKKKKG.",
    "..GGGGKKKG..",
    ".BB...GGG...",
    "GG.........."
  ];
  const sweep = [
    ".......YYYY...",
    "....YYYKKKKGG.",
    "..YBKKKKKKKKKG",
    "..GKKKKRRRKKKG",
    "..GKKKRPRRRKG.",
    "..GKKKRRRRRKG.",
    "...GKKKRRRKKG.",
    "..GGGRKKKKKG..",
    ".BB.GGGKKKKG..",
    "GG.....GGGG..."
  ];
  const level = [
    "......YYYYY...",
    "....YYBKKKKGG.",
    "...GKKKKKKKKKG",
    "...GKKKKRRRKKG",
    "...GKKKRPRRRKG",
    "...GKKKRRRRRKG",
    "...GGRKKRRRKG.",
    ".BBGGGKKKKKKG.",
    "GG....GKKKKG..",
    ".......GGGG..."
  ];
  const swinging = [
    ".....YYYYY.....",
    "....YBKKKKYYG..",
    "...GKKKKKKKKKG.",
    "...GKKKKRRRKKKG",
    "...GKKKRPRRRKKG",
    "...GGGKRRRRRKG.",
    ".BBGGRKKRRRKKG.",
    "GG...GKKKKKKG..",
    "......GGKKKG...",
    "........GGG...."
  ];
  const lowered = [
    "......YYY......",
    ".....YBBKYYG...",
    "....YKKKKKKKG..",
    "....GKKKRRRKKG.",
    "....GKKRPRRRKKG",
    "..BGGGKRRRRRKKG",
    "GGGBGGKRRRRRKG.",
    ".....GKKRRRKKG.",
    "......GKKKKKG..",
    ".......GGGGG..."
  ];
  const cord = [
    ".R.....",
    "R.R....",
    ".MRRRR.",
    "....RRR"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 56;
    const strike = pulse(t, 9, 17, 21, 37);
    const prep = pulse(t, 3, 8, 10, 14);
    const angle = .69 * strike - .14 * prep;
    const swing = pulse(t, 17, 24, 26, 41);
    const [pose, top] = angle < -.07 ? [raised, 0] : angle < .1 ? [fan, 1] :
      angle < .26 ? [sweep, 2] : angle < .42 ? [level, 3] :
      angle < .59 ? [swinging, 4] : [lowered, 5];
    pose.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(1 + i, top + j, row[i]);
    });
    turn(cord, 1, 0, -.64 * swing + .18 * Math.sin(t * Math.PI / 14), 2, 11);
    if (t > 36 && t < 45) spark(7, 4);
    return canvas;
  };
})();
return sunfan_8bit;
},
function(){
const eggtoast_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", W: "#fffefd",
    U: "#4db349", J: "#aa5128", N: "#237942", C: "#daeaff",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };
  const bread = [
    "...OOOO...OOOO...",
    ".OTTTTTTOTTTTTTO.",
    "OTIIIIIIIIIIIIITO",
    "OTIIIWWWWWWIIIITO",
    "OTIIWWWUUWWWWIITO",
    ".JTWWWWWWWWWWWTO.",
    ".JTWWWWWWWWWWWTO.",
    ".JIWWWWWWWWWWWTJ.",
    ".JWWNWWWWWWWWWWJ.",
    ".JWWNNWWWWWWWWWJ.",
    ".JIWWWWWWWWWNWTJ.",
    ".JTCWWWWWWWWWCTJ.",
    ".JTTTICCWCCTTTTJ.",
    ".JOTTTTTTTTTTTOJ.",
    ".JOOOOOOOOOOOOOJ.",
    "..JJJJJJJJJJJJJ.."
  ];
  const yolk = [
    "..GGGG..",
    ".GYYGGG.",
    "GYWYGGGo",
    "GGGGGGGo",
    "GGGGGGGo",
    ".oooooo.",
    "..oooo.."
  ];
  const trail = [
    "GGG",
    "GYG",
    ".GG",
    ".GG",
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
    const bounce = pulse(t, 2, 8, 12, 24) * Math.sin(t * Math.PI / 6);
    const drip = pulse(t, 20, 38, 42, 55);
    paint(bread, 0, 0);
    if (drip > 0) {
      stretch(trail, 1, 0, 1, drip, 9, 9);
      const y = 9 + Math.round(6 * drip);
      dot(8, y, "G", 2);
      dot(9, y + 1, "o");
      dot(8, y - 1, "Y");
    }
    stretch(yolk, 4, 6, 1 - .1 * bounce, 1 + .11 * bounce, 8, 10 - Math.round(Math.max(0, bounce)));
    return canvas;
  };
})();
return eggtoast_8bit;
},
function(){
const tuktuk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", Z: "#10959a", Y: "#fff28a", G: "#ffbf2f",
    d: "#64ceff", D: "#453049", C: "#daeaff", R: "#f43c49",
    Q: "#0b5263", A: "#acbfe0", O: "#ca7026", B: "#59587b",
    E: "#bf1c39"
  };
  const cab = [
    "..XXXXXXXX.....",
    ".XXXZZZZZZZZ...",
    "ZZZZZZZZZZZYG..",
    "YYYYYYYYYYZdZ..",
    ".D.....C..ZddZ.",
    ".DR....C...ZdZ.",
    ".DRR...C...QQQQ",
    ".DRRRRRC...GGYY",
    ".GGGGGGG...GGAC",
    "RGGGGGGG....GA.",
    ".OGGGGGGOOOOOC.",
    ".OOOOOOOOOOO..C"
  ];
  const wheel = [
    ".DDD.",
    "DAAAD",
    "DAXAD",
    "DAAAD",
    ".DDD."
  ];
  const fender = [
    ".YGG.",
    "GGGGG"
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
    const t = frame % 48;
    const phase = t * Math.PI / 8;
    const bump = Math.round(Math.sin(phase) * 1.3);
    paint(cab, 0, 1 + bump);
    const sway = .24 + .45 * Math.sin(phase - 1.35);
    const x = 2 - Math.round(3 * Math.sin(sway));
    line(2, 4 + bump, x, 6 + bump, "R");
    dot(x, 6 + bump, "R", 1, 2);
    dot(x, 8 + bump, "E");
    for (const hub of [3, 14]) {
      paint(wheel, hub - 2, 12);
      for (let i = 0; i < 3; i++) {
        const a = phase * 2 + i * Math.PI * 2 / 3;
        dot(hub + Math.round(Math.cos(a)), 14 + Math.round(Math.sin(a)), "B");
      }
    }
    paint(fender, 12, 10 + bump);
    return canvas;
  };
})();
return tuktuk_8bit;
},
function(){
const pussywillow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", A: "#acbfe0", O: "#ca7026",
    J: "#aa5128", H: "#733828", T: "#ea9647", Y: "#fff28a",
    G: "#ffbf2f"
  };
  const branch = [
    ".............CC.",
    ".....CC.....CWWC",
    "....CWWC....CWCC",
    "....WCCC....ACA.",
    "....CCCA...OJ...",
    ".....AAJO.JH....",
    ".......OJJ......",
    "..CC...JHJJJJ...",
    ".CWWC..JH.......",
    ".WCCA.JH........",
    ".CAAJJH..CCCCC..",
    "...OJJHOCWWWCCA.",
    "...JJH.JOCCCAA..",
    "..JH......AA....",
    ".JH.............",
    "JH..............",
    "J..............."
  ];
  const bud = [
    "..CCC.",
    ".CWWWC",
    "CWWCCC",
    ".CCCA.",
    "..AA.."
  ];
  const scale = [
    "..OO.",
    ".OTOO",
    "JOOOJ",
    ".JJJ."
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
    const opening = pulse(t, 8, 28, 51, 65);
    paint(branch, 0, 0);
    stretch(bud, 0, 2, .65 + .35 * opening, .58 + .42 * opening, 10, 7);
    if (t < 29) {
      const drop = Math.max(0, t - 9);
      turn(scale, 2, 2, .16 * drop, 12 + Math.round(1.4 * Math.sin(drop * .22)), 7 + Math.round(.021 * drop ** 2));
    } else if (t > 56) {
      stretch(scale, 0, 2, 1 - opening, 1, 10, 7);
    }
    if (opening > .7) {
      for (let i = 0; i < 8; i++) {
        const a = -1.8 + i * .48;
        const x = 13 + Math.round(Math.cos(a) * 3);
        const y = 7 + Math.round(Math.sin(a) * 2);
        dot(x, y, i % 2 ? "Y" : "G");
      }
    }
    return canvas;
  };
})();
return pussywillow_8bit;
},
function(){
const cafemill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", W: "#fffefd", O: "#ca7026",
    I: "#ffdf9e", J: "#aa5128", H: "#733828", D: "#453049",
    j: "#482333", T: "#ea9647"
  };
  const mill = [
    "......GGG......",
    "....GYYYYGG....",
    "...GYWWYYYGO...",
    "..GYYYYYYYGGG..",
    ".OGGGGGGGGGGGO.",
    "IIIIIIIIIIIIIII",
    "JOOOOOOOOOOOOOJ",
    ".OHHHHHHHHHHHJ.",
    ".OHDDDDDDDDDHJ.",
    ".OHDDDDDDDDDHJ.",
    ".OHDDDDDDDDDHJ.",
    ".OHDDDDDDDDDHJ.",
    ".OHDDDDDDDDDHJ.",
    "JOOOOOOOOOOOOOJ",
    "HHHHHHHHHHHHHHH"
  ];
  const drawer = [
    "OHHHJHHHO",
    "OjHjHjHjO",
    "OjjjjjjjO"
  ];
  const front = [
    "JTTTTTTTTTJ",
    "OHHHHGHHHHJ",
    "OHHHYGGHHHJ",
    ".JJJJJJJJJ."
  ];
  const knob = [
    ".OO.",
    "OTOJ",
    ".HH."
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
    const t = frame % 72;
    const wind = Math.min(1, t / 42);
    const angle = Math.PI * (4 * wind - .16);
    const x = 8 + Math.round(6 * Math.cos(angle));
    const y = 4 + Math.round(1.4 * Math.sin(angle));
    const pull = pulse(t, 38, 49, 60, 69);
    paint(mill, 1, 2);
    if (pull > 0) stretch(drawer, 4, 0, 1, pull, 8, 10);
    paint(front, 3, 10 + Math.round(3 * pull));
    line(8, 5, x, y + 1, "H");
    line(8, 4, x, y, "G");
    dot(x, y - 2, "O", 1, 3);
    paint(knob, x - 2, y - 3);
    return canvas;
  };
})();
return cafemill_8bit;
},
function(){
const turnbalance_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", d: "#64ceff", O: "#ca7026",
    R: "#f43c49", W: "#fffefd", E: "#bf1c39", c: "#258ee8",
    A: "#acbfe0", b: "#2a56ae"
  };
  const stand = [
    "........G....",
    ".......GYG...",
    "......GYddG..",
    ".......GGG...",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    "........G....",
    ".......YGG...",
    "......GGGGG..",
    "....OOOOOOOOO"
  ];
  const sling = [
    "...G...",
    "..Y.Y..",
    "..G.G..",
    ".Y...Y.",
    ".G...G.",
    "Y.....Y",
    "G.....G",
    "G.....G",
    "GGGGGGG",
    ".OOOOO."
  ];
  const blade = [
    "..RRR..",
    ".RRRRW.",
    "RRRRWWR",
    "RRRWWRR",
    "RYWWRRE",
    ".RYYEE.",
    "..GYE.."
  ];
  const shield = [
    "..ccc..",
    ".ccccc.",
    "cWWWWWc",
    "cWWWAWc",
    "cWWAAWc",
    ".bWWAb.",
    "..bbb.."
  ];
  const mark = [
    "WWWWW",
    ".WWW.",
    "..W.."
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
    const t = frame % 64;
    const offset = Math.round(2 * Math.sin((t + 14) * Math.PI / 32));
    const u = 3 + offset, v = 3 - offset;
    line(3, u + 1, 13, v + 1, "O");
    line(3, u, 13, v, "G");
    paint(stand, 0, 0);
    paint(sling, 0, u);
    paint(sling, 10, v);
    paint(blade, 0, u + 1);
    paint(shield, 10, v + 1);
    const drop = Math.round(.85 * Math.sin(t * Math.PI / 8));
    paint(mark, offset > 0 ? 1 : 11, Math.max(0, Math.abs(offset) + drop));
    return canvas;
  };
})();
return turnbalance_8bit;
},
function(){
const browserhistory_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", d: "#64ceff", c: "#258ee8", A: "#acbfe0",
    b: "#2a56ae", C: "#daeaff", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a"
  };
  const windowBack = [
    "..WWWWW..........",
    ".dWcccWddddddddd.",
    "cdAAAAAbddddddddc",
    "cCCCCCCCCCCCCCCCc",
    "cAbAbAWWWWWWWWAAc",
    "cAAAAAAAAAAAAAAAc",
    "cWWWWWWWWWWWWWWWc",
    "cWWAAAAAAWWWWWWWc",
    "cWWWWWWWWWWWWWWWc",
    "cWWCCCCWWWWWWWWWc",
    "cWWWWWWWWWWWWWWWc",
    "cWWCCCWWWWWWWWWWc",
    "cWWWWWWWWWWWWWWWc",
    ".bcccccccccccccb."
  ];
  const newTab = [
    ".CCCCCC.",
    "CWWWWWWC",
    "WcccccWW",
    "WWWWWWWW",
    "WWWWWWWW"
  ];
  const back = [
    "....O.....",
    "...GO.....",
    "..YGG.....",
    ".GGGGGGGG.",
    "GGYGGGGGGO",
    ".GGGO..OGG",
    "..GGO...GG",
    "...GO...GO",
    "....O..GO.",
    ".....OO..."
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const restore = pulse(k, 20, 32, 47, 56);
    const arrow = pulse(k, 4, 15, 33, 43);
    paint(windowBack, 0, 1);
    if (restore > 0) stretch(newTab, 4, 5, 1, restore, 12, 5);
    if (arrow > 0) turn(back, 6, 6, (1 - arrow) * .8, 11, 10 + Math.round(1.2 * (1 - arrow)));
    if (k > 30 && k < 41) spark(9, 1);
    return canvas;
  };
})();
return browserhistory_8bit;
}
]);
