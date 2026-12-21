window.pixelBatch("791-8bit",[
function(){
const bruleechef_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", H: "#733828", G: "#ffbf2f",
    t: "#ffdab3", K: "#251728", P: "#ff8980", W: "#fffefd",
    C: "#daeaff", B: "#59587b", D: "#453049", R: "#f43c49",
    A: "#acbfe0", S: "#8893b6", c: "#258ee8", b: "#2a56ae",
    I: "#ffdf9e", T: "#ea9647", d: "#64ceff", z: "#9cffe7"
  };
  const chef = [
    "....JJJ...",
    ".JJJOOJJJ.",
    "JJJJJJJJJJ",
    "JJJJJJJJJJ",
    ".HHHJJJHH.",
    ".HGGGGGGG.",
    ".HHtttttt.",
    ".HHttKtKt.",
    ".HtttKtKt.",
    "..HtPPtt..",
    ".WWWttWW..",
    ".CWWWBWWW.",
    "..WWWBWWW.",
    "..WWWBWW..",
    "..JJDDJJ..",
    "..HH..HH..",
    ".DDD..DDD."
  ];
  const torch = [
    "...R.....",
    "..ASSSSS.",
    ".tDcb..SS",
    "tttcb....",
    ".ttcb....",
    "..bbb...."
  ];
  const dish = [
    "..WWWWW..",
    ".WIIIIIW.",
    "WIIIIIIIW",
    "WWGGGGGWW",
    ".CWWWWWC.",
    "..CCCCC.."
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
    const t = frame % 72;
    const k = (t + 28) % 72;
    const heat = pulse(k, 6, 12, 42, 48);
    const scan = pulse(k, 10, 42, 59, 70);
    const x = Math.round(3 * scan) - 1;
    paint(chef, 0, 0);
    line(2, 11, 4 + x, 11, "W", 2);
    paint(torch, 4 + x, 8);
    paint(dish, 8, 11);
    for (let i = 0; i <= Math.floor(6 * scan); i++) {
      const h = i > 0 && i < 6 ? 2 : 1;
      dot(9 + i, 14 - h, i % 3 === 1 ? "J" : "T", 1, h);
    }
    if (heat) {
      const u = 11 + x, v = 10 + Math.round((2 + .55 * Math.sin(t * Math.PI / 2)) * heat);
      const end = Math.round(u + (10 + scan * 5 - u) * heat);
      line(u, 10, end, v, "d", 2);
      line(u, 10, end, v, "z");
    }
    return canvas;
  };
})();
return bruleechef_8bit;
},
function(){
const glasshorse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#9c6cfa", a: "#202e63", c: "#258ee8", d: "#64ceff",
    g: "#7241b1", i: "#cbb7ff", G: "#ffbf2f", Y: "#fff28a",
    K: "#251728", W: "#fffefd"
  };
  const rear = [
    "..haah",
    "..hhah",
    ".hcahh",
    ".ccahh",
    "caa.cc",
    "daa.dd",
    "aaa.aa"
  ];
  const tail = [
    "..ggg",
    ".ihha",
    "hhhd.",
    ".ghc.",
    ".gd..",
    ".g..."
  ];
  const foal = [
    ".........h..",
    ".....GGGah..",
    "....GYYGccc.",
    "...GGGccKcc.",
    "....GYhchhii",
    "...GYYahhhgh",
    "..cGGcaaahaa",
    ".cddccacch..",
    "cccccchhha..",
    "cgggahhhhaa.",
    ".aaaccahhhc.",
    "....ccaa.hh.",
    "....ddaa.dda",
    "....aaa..aaa"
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
    const t = frame % 64;
    const rearUp = pulse(t, 6, 17, 25, 38);
    const angle = -.34 * rearUp;
    const sway = .14 * Math.sin(t * Math.PI / 16) + rearUp * .33;
    paint(rear, 2, 10);
    turn(tail, 4, 1, sway, 4, 10);
    turn(foal, 2, 9, angle, 6, 12);
    const facets = [[11, 10], [9, 11], [7, 12], [5, 10], [3, 10], [2, 13]];
    facets.forEach(([u, v], i) => {
      const f = Math.abs(t - 19 - i * 4);
      if (f > 3) return;
      const a = i < 4 ? angle : sway;
      const x = i < 4 ? 6 : 4, y = i < 4 ? 12 : 10;
      const px = x + Math.round((u - x) * Math.cos(a) - (v - y) * Math.sin(a));
      const py = y + Math.round((v - y) * Math.cos(a) + (u - x) * Math.sin(a));
      if (f < 2) spark(px, py);
      else dot(px, py, "W");
    });
    return canvas;
  };
})();
return glasshorse_8bit;
},
function(){
const salamander_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", K: "#251728",
    T: "#ea9647", G: "#ffbf2f", M: "#7e1933", R: "#f43c49",
    n: "#bcf4ff", d: "#64ceff"
  };
  const tail = [
    "HHJJ.....",
    ".JHHHHJJJ",
    "..JJHHJJJ",
    "...HHHJJJ",
    "......HHH"
  ];
  const feet = [
    "..H.H......",
    "..HHH......",
    "...H.......",
    "...H.......",
    "...H.......",
    "..HH...H...",
    ".HH....HH..",
    "HHH.....HH.",
    "H.H.....H.H"
  ];
  const back = [
    "..JJJJ..",
    ".JOKOOJJ",
    "JKKOOOJJ",
    "HJJJKKJJ",
    ".HHKJJJ.",
    "..HHHH.."
  ];
  const jaw = [
    ".JTTT..",
    "JJTTTJ.",
    ".HJJJHH",
    "..HHHH."
  ];
  const face = [
    "..JJJJ..",
    ".JOJOGKJ",
    "JKKOJJJJ",
    "HJJJJJJH",
    ".HHHHHH."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const open = pulse(t, 8, 20, 27, 35);
    const a = t * Math.PI / 28;
    const bend = x => Math.round((1 - x / 9) * 2.4 * Math.sin(a * 2 + x * .66));
    for (let i = 0; i < tail[0].length; i++) {
      const v = bend(i);
      const last = i ? bend(i - 1) : v;
      tail.forEach((row, j) => {
        if (row[i] !== ".") dot(i, 6 + j + Math.min(v, last), row[i], 1, 1 + Math.abs(v - last));
      });
    }
    paint(feet, 4, 4);
    paint(back, 5, 6);
    if (open) {
      disc(12, 9, 3, "M");
      disc(13, 8, 2, "K");
      line(11, 9, 14, 10, "R");
    }
    turn(jaw, 1, 1, .36 * open, 10, 9 + Math.round(open));
    turn(face, 1, 3, -.21 * open, 10, 8 - Math.round(open));
    if (open > .4) {
      for (let i = 0; i < 3; i++) {
        const f = ((t + i * 4) % 12) / 12;
        const x = 16 - Math.round(f * 3);
        dot(x, 8 + i, "n");
        if (x < 16) dot(x + 1, 8 + i, "d");
      }
    }
    return canvas;
  };
})();
return salamander_8bit;
},
function(){
const windsock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", W: "#fffefd", H: "#733828",
    R: "#f43c49", E: "#bf1c39", C: "#daeaff"
  };
  const post = [
    ".G..",
    "GYG.",
    ".G..",
    ".W.H",
    ".WH.",
    "GGG.",
    ".WH.",
    ".W.H",
    ".W..",
    ".W..",
    ".W..",
    ".W..",
    ".W..",
    ".W..",
    ".W..",
    ".W..",
    ".W.."
  ];
  const fabric = [
    "RR...........",
    "RRRWWWRR.....",
    "RRRWWWRRRWWRR",
    "RRRWWWRRRWWRR",
    "RRRWWWRRRWWRR",
    "EEECCCEE.....",
    "EE..........."
  ];
  const hoop = [
    ".G.",
    "GYG",
    "GY.",
    "G..",
    "G..",
    "GG.",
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wind = .5 + .5 * Math.cos(t * Math.PI / 36);
    paint(post, 0, 0);
    const width = Math.round(7 + wind * 6);
    for (let i = 0; i < width; i++) {
      const f = i / (width - 1);
      const col = Math.round(f * (fabric[0].length - 1));
      const drop = Math.round((1 - wind) * 7 * f ** 1.35 + f * Math.sin(t * Math.PI / 9 - 5 * f));
      fabric.forEach((row, j) => dot(4 + i, 2 + j + drop, row[col]));
    }
    paint(hoop, 3, 2);
    return canvas;
  };
})();
return windsock_8bit;
},
function(){
const kamameshi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", S: "#8893b6", K: "#251728",
    O: "#ca7026", I: "#ffdf9e", J: "#aa5128", H: "#733828",
    W: "#fffefd", U: "#4db349", o: "#ff6b22", F: "#fff2ce",
    V: "#154336", Y: "#fff28a", G: "#ffbf2f", T: "#ea9647",
    C: "#daeaff"
  };
  const pot = [
    ".....DDDDD.....",
    "...DDDDDDDDD...",
    "..DDDDDDDDDDD..",
    ".DDDDDDDDDDDDD.",
    "DBBSDDDDDDDDBBD",
    "DBBBSSSSSSSBBBD",
    "..KKKKKKKKKKK..",
    "..SBBBBDDDDDD..",
    "..SBBBBDDDDDD..",
    "...SBBBDDDDD...",
    "....KKKKKKK...."
  ];
  const rice = [
    "..OO...OO..",
    ".OIIJ.OIJJ.",
    ".HHHJ.HHJW.",
    "WUUWJWWJWoo",
    "FFooUVVYGGo",
    ".WWFFFFWWI."
  ];
  const cover = [
    "...TTTTTTT...",
    "..TJJJJJJJT..",
    ".IOOOOOOOOOI.",
    "ITTTTTTTTTTTI",
    "JTTTIIIITTTTJ",
    ".JJTTTTTTTJJ.",
    "..JJJJJJJJJ.."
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
    const k = (t + 28) % 72;
    const off = pulse(k, 5, 24, 45, 64);
    paint(pot, 2, 6);
    paint(rice, 4, 5);
    if (off > .6) {
      for (let i = 0; i < 3; i++) {
        const f = ((k + i * 8) % 24) / 24;
        const y = 6 - Math.round(f * 5);
        for (let j = 0; j < 3; j++) {
          const x = 7 + i * 3 + Math.round(.68 * Math.sin(j * 1.4 + f * 8));
          dot(x, y + j, j === 0 ? "C" : "W");
        }
      }
    }
    turn(cover, 6, 3, -.28 * off, 9 - Math.round(3 * off), 7 - Math.round(3 * off));
    return canvas;
  };
})();
return kamameshi_8bit;
},
function(){
const punchmachine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", a: "#202e63", b: "#2a56ae", d: "#64ceff",
    S: "#8893b6", G: "#ffbf2f", Y: "#fff28a", A: "#acbfe0",
    B: "#59587b", H: "#733828", R: "#f43c49", P: "#ff8980",
    W: "#fffefd", E: "#bf1c39", M: "#7e1933", C: "#daeaff",
    D: "#453049"
  };
  const cabinet = [
    ".ccccccccccccc.",
    "caaaaaaaaaaaaac",
    "caaaaaaaaaaaaac",
    "caaaaaaaaaaaaac",
    ".bbbbbbbbbbbbb.",
    ".cdbaaaaSSS....",
    ".cdbba.........",
    ".cdba..........",
    ".cdba..........",
    ".cGYG..........",
    ".cdcc..........",
    ".cdcc..........",
    ".cGYG..........",
    ".cdcc..........",
    ".cdcc..........",
    "AAAAAAA........",
    "BBBBBBB........"
  ];
  const bag = [
    "..G..",
    ".GGG.",
    ".HHH.",
    ".RPR.",
    "RWRRR",
    "RPRRR",
    "RRRRE",
    ".ERE.",
    "..M.."
  ];
  const pivot = [
    ".C.",
    "CAD",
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
    const t = frame % 64;
    const fly = pulse(t, 9, 15, 16, 27);
    const back = pulse(t, 25, 29, 30, 36);
    const echo = pulse(t, 34, 39, 40, 47);
    paint(cabinet, 0, 0);
    turn(bag, 2, 0, -1.13 * fly + .26 * back - .14 * echo, 8, 5);
    paint(pivot, 7, 4);
    for (let i = 0; i < 5; i++) {
      const on = t > 10 + 4 * i && t < 53;
      const x = 1 + i * 3;
      dot(x, 1, on ? (i < 3 ? "G" : "R") : "S", 2, 2);
      dot(x, 1, on ? "W" : "C");
      if (t === 12 + i * 4 || t === 13 + i * 4) spark(x, 2, "Y");
    }
    return canvas;
  };
})();
return punchmachine_8bit;
},
function(){
const nightbloom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", L: "#adec55", R: "#f43c49",
    P: "#ff8980", E: "#bf1c39", C: "#daeaff", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", O: "#ca7026"
  };
  const stem = [
    "UUUU.....",
    "NLLUUN...",
    ".NLLLUN..",
    "..NNNNUU.",
    ".UUUUNNNU",
    "..NNNUUUN",
    "......UNN",
    ".......N."
  ];
  const bud = [
    ".UU...",
    "NUUN..",
    ".NURN.",
    ".NPRRE",
    ".EPRRE",
    ".EPRRE",
    "..ERRR",
    "..ERRR",
    "...ERE",
    "...EE.",
    "...E.."
  ];
  const outer = [
    ".......C.......",
    "....C..WC..C...",
    ".C..WC.CW.CW...",
    "..W.CWWCCWW.CW.",
    "..CW.CWWCW.WC..",
    "CC.CWWWWWWWC.C.",
    ".WWWWCCWWCWWWWC",
    "..CWWWCWWCWWW..",
    ".CWWCWWWWWCWWC.",
    "CW..WWCWWWW..WC",
    "..CWC.CWC.CWC..",
    "..WC..WCW..CW..",
    "..C..WC.CW..C..",
    ".....C...C....."
  ];
  const inner = [
    "..W..W..W..",
    "..WW.W.WW..",
    "C.WWWWWWW.C",
    ".WWWWCWWWW.",
    "..CWWWWWC..",
    "WWWWWWWWWWW",
    "..WWWWWWW..",
    ".WW.CWW.WW.",
    ".W..WWC..W.",
    "....W.W...."
  ];
  const crown = [
    "....G..",
    "..Y.G.Y",
    ".F.YGY.",
    "GGGGG.G",
    ".OOO..."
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
    const t = frame % 84;
    const k = (t + 38) % 84;
    const bloom = pulse(k, 6, 28, 55, 79);
    const heart = pulse(k, 17, 35, 51, 69);
    const center = pulse(k, 26, 39, 48, 60);
    paint(stem, 0, 0);
    if (bloom < 1) stretch(bud, 1, 1, 1 - bloom, 1 - bloom * .45, 8, 7);
    if (bloom) stretch(outer, 7, 7, bloom, .5 + .5 * bloom, 9, 10);
    if (heart) stretch(inner, 5, 5, heart, .3 + .7 * heart, 9, 10);
    if (center) stretch(crown, 2, 3, center, center, 9, 10);
    return canvas;
  };
})();
return nightbloom_8bit;
},
function(){
const rotaryphone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", S: "#8893b6", K: "#251728", B: "#59587b",
    A: "#acbfe0", C: "#daeaff"
  };
  const station = [
    ".....D......D...",
    ".....S......S...",
    "..DD.DDDDDDDDD..",
    ".K..DKBBBBBBBD..",
    "K..KDBBBBBBBBBD.",
    "DKK.DBBBBBBBBBD.",
    "K..DDBBBBBBBBBBD",
    "DK.KDBBBBBBBBBBD",
    "K..KDDDDDDDDDDDD",
    "DKDKDDDDDDDDDDDD",
    ".KKKKKKKKKKKKKKK",
    "...KKKKKKKKKKKKK",
    "....KKKKKKKKKKK."
  ];
  const receiver = [
    ".....AAAAA.....",
    "..BSSBBBBBBBB..",
    ".BBBDDDDDDDDBB.",
    "BDDDD......DDDD",
    "KKKKK......KKKK",
    ".DDDD......DDD."
  ];
  const dial = [
    "..CCCCC..",
    ".CCCCCCC.",
    "CCCAASCCC",
    "CCADDDACC",
    "CCADKDACC",
    "CCADDDACC",
    "CCCAASCCC",
    ".CCCCCCC.",
    "..CCCCC.."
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
    const t = frame % 72;
    const twist = pulse(t, 5, 25, 31, 63);
    const speed = t < 31 ? twist * twist : twist;
    paint(station, 0, 3);
    paint(dial, 5, 6);
    for (let i = 0; i < 10; i++) {
      const a = 3.98 * speed + i * Math.PI / 5;
      const x = 9 + Math.round(3.3 * Math.cos(a));
      const y = 10 + Math.round(3.3 * Math.sin(a));
      dot(x, y, i === 0 ? "S" : "K");
    }
    paint(receiver, 1, 1);
    dot(12, 11, "A", 3);
    dot(13, 12, "S", 2);
    return canvas;
  };
})();
return rotaryphone_8bit;
},
function(){
const treasuretrail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", U: "#4db349", N: "#237942", H: "#733828",
    O: "#ca7026", J: "#aa5128", G: "#ffbf2f", Y: "#fff28a",
    R: "#f43c49", c: "#258ee8", d: "#64ceff", b: "#2a56ae",
    S: "#8893b6", W: "#fffefd", a: "#202e63"
  };
  const layer = [
    ".LLLUUUUUULLLLUU.",
    "UNNNNNNUUUUUUNNNU",
    ".HOOONOOOOOOUOOH.",
    ".JJOOJJJOOJJJJOJ.",
    ".JJOJJJJJJJJOOJJ.",
    ".HJJJJJJJJJJJJJH.",
    "..HHJJJJJJJJJJH..",
    "..HHJJJJJJJJJHH..",
    "....HHHHHHHHH....",
    "......HHHHH......"
  ];
  const urn = [
    ".GGGGG.",
    "..HHH..",
    ".GYGGO.",
    "GGYRRGG",
    "OGRRRGO",
    ".OOGOO.",
    "..OOO.."
  ];
  const scanner = [
    ".ccc.....",
    ".cdb.....",
    "..bS.....",
    "...S.....",
    ".ccdddcc.",
    "cWaaaaaac",
    "bccdddccb",
    "..bbbbb.."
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
    const t = frame % 72;
    const x = 8 + Math.round(4 * Math.sin(t * Math.PI / 36));
    const close = Math.abs(8 - x);
    paint(layer, 0, 7);
    paint(urn, 5, 9);
    paint(scanner, x - 4, 0);
    for (let i = 0; i < 3; i++) {
      const on = close <= 3 - i;
      const u = x - 2 + i * 2;
      dot(u, 5, on ? "L" : "S");
    }
    if (close <= 1) {
      spark(7, 11, "Y");
      if (!close) spark(10, 13);
      dot(7, 11, "W");
    }
    return canvas;
  };
})();
return treasuretrail_8bit;
},
function(){
const linkpreview_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", b: "#2a56ae", W: "#fffefd", g: "#7241b1",
    R: "#f43c49", h: "#9c6cfa", D: "#453049", Y: "#fff28a",
    a: "#202e63", p: "#ff90b5", o: "#ff6b22", c: "#258ee8",
    S: "#8893b6", f: "#49266a", C: "#daeaff", G: "#ffbf2f"
  };
  const link = [
    "ddddddddddddd",
    ".bbbbbbbbbbb."
  ];
  const card = [
    ".WWWWWWWWWWWWWWW.",
    "WWggggRggWWWWWWWW",
    "WWhhWDRDhWWWWWWWW",
    "WWhYYWYWhWaaaaaWW",
    "WWpYYRRRpWWWWWWWW",
    "WWoooWWWoWWWWWWWW",
    "WWcccWWWWWSSSSWWW",
    "WWafffffaWWWWWWWW",
    ".WWWWWWWWWWWWWWW.",
    ".......CCC......."
  ];
  const hand = [
    "..C....",
    "..W....",
    "..W.W..",
    "C.WWWWC",
    ".WWWWWC",
    "..WWWC.",
    "..CCC.."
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
    const k = (t + 29) % 64;
    const touch = pulse(k, 5, 11, 16, 22);
    const popup = pulse(k, 12, 21, 47, 57);
    paint(link, 2, 10 + Math.round(touch));
    if (popup) stretch(card, 8, 10, .45 + popup * .55, popup, 8, 10);
    paint(hand, 5, 9 + Math.round(touch));
    if (k >= 10 && k < 17) {
      const f = Math.round((k - 10) / 3);
      line(5 - f, 9, 4 - f, 8, "G");
      line(10 + f, 9, 11 + f, 8, "G");
    }
    return canvas;
  };
})();
return linkpreview_8bit;
}
]);
