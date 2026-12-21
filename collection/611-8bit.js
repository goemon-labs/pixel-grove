window.pixelBatch("611-8bit",[
function(){
const cellist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", K: "#251728", t: "#ffdab3", h: "#9c6cfa",
    g: "#7241b1", i: "#cbb7ff", Y: "#fff28a", H: "#733828",
    O: "#ca7026", F: "#fff2ce", J: "#aa5128"
  };
  const player = [
    "...DDDDD....",
    ".DDDDDDDD...",
    "DDihDDDDDD..",
    "DhYiDDttDD..",
    ".DhDtttttt..",
    ".DDDtttKtt..",
    "..DDtttKtt..",
    "...Dttttt...",
    "...hhhYhh...",
    "...hgggh....",
    "..hhihhhh...",
    "..hhihhhhg..",
    ".hhiihhhhg..",
    ".hiihhhhhgg.",
    "ghhhhhhhgggg",
    ".gggggggggg.",
    "...DD...DD.."
  ];
  const cello = [
    "..OO...",
    ".HOHH..",
    "..HYH..",
    "...D...",
    "...D...",
    "...D...",
    "..OYO..",
    ".OOYOJ.",
    ".OOYOJ.",
    "..OYO..",
    ".OOYOJ.",
    "OOHYHOJ",
    "OOODOOJ",
    ".HODJH.",
    "...D...",
    "...D..."
  ];
  const bow = [
    "........HHH",
    "...HHHHHFFF",
    "ttHFFFFF...",
    "tt........."
  ];
  const sleeve = [
    ".ihh",
    "hhh.",
    "gg.."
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
    const a = (frame % 64) * Math.PI / 32;
    const dx = Math.round(1.6 * Math.sin(2 * a));
    const dy = -Math.round(dx * .32);
    player.forEach((row, j) => {
      paint([row], 1 + Math.round(Math.max(0, 9 - j) * .11 * Math.sin(a)), j);
    });
    paint(cello, 9, 1);
    dot(13, 5 + Math.round(Math.sin(3 * a)), "t", 2, 2);
    line(3, 9, 5 + dx, 10 + dy, "t", 2);
    paint(sleeve, 2, 8);
    paint(bow, 4 + dx, 8 + dy);
    return canvas;
  };
})();
return cellist_8bit;
},
function(){
const coinroot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", T: "#ea9647", J: "#aa5128", I: "#ffdf9e",
    P: "#ff8980", M: "#7e1933", H: "#733828", G: "#ffbf2f",
    N: "#237942", U: "#4db349", Y: "#fff28a", O: "#ca7026",
    L: "#adec55", W: "#fffefd"
  };
  const root = [
    "...IIIII...",
    "..IIIIIIIT.",
    ".IIIIIIIIIT",
    ".TIIKIIIKIT",
    ".TIIKIIIKIT",
    ".TIPIIMIIPT",
    "..JTTTTTTJ.",
    "...JJTTJJ..",
    "...TT..TT..",
    "..TJ....JT.",
    ".JJ......JJ"
  ];
  const branch = [
    "....U...GG..UUU",
    "....UL.GYWGULU.",
    ".GG..U.GGGO.N..",
    "GYWGHHT.OOHHH..",
    "GGGO..THHH.....",
    ".OO.UUTUU......",
    "....NLTUN......"
  ];
  const coin = [
    ".GG.",
    "GYWG",
    "GGGO",
    ".OO."
  ];
  const leaves = [
    "..........U",
    "..LLU....LU",
    "..NLLU..LU.",
    "....NNUUN..",
    ".....NN...."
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
    const t = frame % 66;
    const shake = Math.round(Math.sin(t * 1.3) * pulse(t, 4, 9, 16, 21));
    const catchIt = pulse(t, 15, 25, 42, 56);
    const fall = Math.min(1, Math.max(0, (t - 15) / 13));
    const bounce = Math.round(pulse(t, 28, 31, 32, 36));
    paint(root, 1, 6);
    branch.forEach((row, j) => paint([row], 1 + Math.round(shake * (6 - j) / 6), j));
    const y = Math.round(6 * fall ** 2) - bounce;
    if (t < 50 || t >= 58) paint(coin, 12 + shake - Math.round(.6 * catchIt), 3 + (t < 50 ? y : 0));
    paint(leaves, 6, 10 + Math.round(1 - catchIt + pulse(t, 26, 29, 30, 33)));
    if (t >= 46 && t < 55) {
      if (Math.abs(t - 50) < 3) spark(12, 10, "Y");
      else dot(12, 10, "Y");
    }
    return canvas;
  };
})();
return coinroot_8bit;
},
function(){
const dragonfly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", N: "#237942", X: "#3bd7bf",
    Q: "#0b5263", Z: "#10959a", U: "#4db349", d: "#64ceff",
    L: "#adec55", A: "#85bee0d9", n: "#a8eeffe0"
  };
  const hind = [
    "AA..",
    "AnA.",
    ".AA.",
    "..AA",
    "..An",
    "...A",
    "...A"
  ];
  const high = [
    "...AA",
    "..AnA",
    "..An.",
    ".An..",
    ".A...",
    "A....",
    "A...."
  ];
  const head = [
    "....XXX..",
    "...XXWKXX",
    ".ULLXXKXW",
    "ULLUNXQQX",
    ".NUUNNNN.",
    "..K.K....",
    ".K..K...."
  ];
  const fore = [
    "nnn.....",
    "nWWnn...",
    ".nnnnn..",
    "...ZZnn.",
    "......nn"
  ];
  const low = [
    "......nn",
    "....nnn.",
    "..nWWnn.",
    ".nWnn...",
    "nnn....."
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
    const t = frame % 36;
    const a = Math.PI * t / 18;
    const beat = Math.sin(a * 6);
    const y = Math.round(.7 * Math.sin(a));
    turn(hind, 3, 6, -.23 * beat, 9, 8 + y);
    turn(high, 0, 6, .24 * beat, 10, 8 + y);
    const bend = -.33 * pulse(t, 4, 13, 21, 34);
    for (let i = 0; i < 10; i++) {
      const v = 8 + y + Math.round((i - 9) * Math.sin(bend));
      dot(i, v, i % 3 === 2 ? "Q" : "d");
      dot(i, v + 1, "Z");
    }
    paint(head, 8, 5 + y);
    turn(low, 7, 0, -.29 * beat, 9, 9 + y);
    turn(fore, 7, 4, -.31 * beat, 10, 8 + y);
    return canvas;
  };
})();
return dragonfly_8bit;
},
function(){
const sling_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", E: "#bf1c39", P: "#ff8980",
    H: "#733828", J: "#aa5128", T: "#ea9647", S: "#8893b6",
    B: "#59587b", A: "#acbfe0", C: "#daeaff"
  };
  const ring = [
    ".GGG.",
    "GY..G",
    "G...G",
    "G...G",
    ".GGG."
  ];
  const pebble = [
    ".CCC.",
    "CAASS",
    "AASSB",
    "ASSBB",
    ".BBB."
  ];
  const pouch = [
    "G......G",
    "YT....TY",
    ".HJTTJH.",
    "..HJJH..",
    "...HH..."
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
    const t = frame % 56;
    const lift = pulse(t, 2, 15, 18, 26);
    const hang = pulse(t, 20, 31, 40, 54);
    const x = 7 + Math.round(lift - 5 * hang);
    const y = 5 + Math.round(-lift + 7 * hang);
    const start = 12 - Math.round(7 * hang);
    for (const side of [-1, 1]) {
      const end = x + (side > 0 ? 7 : 0);
      const mx = Math.round((2 + end) / 2 + side * (1 + hang));
      const my = Math.round((start + y) / 2 + side * 2.5 * (1 - hang));
      line(2, start, mx, my, "E");
      line(mx, my, end, y, "E");
      dot(mx, my, "P");
    }
    paint(ring, 0, start - 3);
    if (t < 18 || t >= 53) paint(pebble, x + 2, y - 3);
    else if (t < 22) paint(pebble, 10 + Math.round((t - 18) * .7), 1 - Math.round((t - 18) / 3));
    else if (t > 47) paint(pebble, x + 2, y - 3 - (53 - t));
    paint(pouch, x, y);
    return canvas;
  };
})();
return sling_8bit;
},
function(){
const millefeuille_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", R: "#f43c49", M: "#7e1933", P: "#ff8980",
    O: "#ca7026", G: "#ffbf2f", I: "#ffdf9e", T: "#ea9647",
    J: "#aa5128", N: "#237942", L: "#adec55", H: "#733828"
  };
  const pastry = [
    "TIIITTTTTTIIIIT",
    "JJJJJJJJJJJJJJJ",
    ".FFFFFGGFFFFFF.",
    ".GFFFFFFFFFFFG.",
    "OOOOOOOOOOOOOOO",
    "TITTTTIITTTTIIT",
    ".JJJJJJJJJJJJJ."
  ];
  const top = [
    "..LL..R...R....",
    "..NNLRPRRPRR...",
    "....RPRMRRMR...",
    "..IIRMRRMRRII..",
    "TIIIIFFIIFIIIIT",
    "OOOOOOOOOOOOOOO"
  ];
  const filling = [
    "FFRRRMFFFFRRM",
    "FGRRMFFGFFRRF",
    "GFFRMFFFFFRMG"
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
    const lift = pulse(t, 3, 13, 17, 27);
    const squish = pulse(t, 24, 28, 32, 46);
    paint(pastry, 1, 10);
    const spread = Math.round(squish);
    dot(2 - spread, 7 + spread, "G", 13 + spread * 2, 3 - spread);
    paint(filling.slice(spread), 2, 7 + spread);
    paint(top, 1 - Math.round(.6 * lift), 2 - Math.round(2 * lift) + spread);
    for (const [x, start, dir] of [[2, 26, -1], [14, 28, 1], [13, 33, 1]]) {
      const v = t - start;
      if (v < 0 || v > 11) continue;
      const px = x + dir * Math.round(v * .2);
      const py = 7 + Math.round(.07 * v * v);
      dot(px, py, "H");
      dot(px, py - 1, "T");
    }
    return canvas;
  };
})();
return millefeuille_8bit;
},
function(){
const dovecote_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", U: "#4db349", N: "#237942", L: "#adec55",
    G: "#ffbf2f", H: "#733828", I: "#ffdf9e", T: "#ea9647",
    O: "#ca7026", J: "#aa5128", W: "#fffefd", C: "#daeaff",
    A: "#acbfe0", S: "#8893b6"
  };
  const house = [
    ".......G.......",
    "......UUU......",
    ".....ULUUN.....",
    "....ULUUUNN....",
    "..UULUUUUNNN...",
    ".UULUUUUUUNNN..",
    "NNNNNNNNNNNNNNN",
    "..JTIHKKKHIJO..",
    "..JOIKKKKKIJO..",
    "..JOIKKKKKIJO..",
    "..JOIIKKKIIJO..",
    ".OTTTTIIIIIIITO",
    "..JJJJJHJJJJJJ.",
    "......TOJ......",
    "......TOJ......",
    "......TOJ......",
    "......TOJ......"
  ];
  const dove = [
    "......WWW.",
    ".....WWKW.",
    "...WWWWWWT",
    "CCWWWWWW..",
    ".SAACCC...",
    "....TT...."
  ];
  const wing = [
    "WWC...",
    ".WWWC.",
    "..CCCW",
    "....AA"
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
    const t = frame % 64;
    const flight = pulse(t, 9, 21, 46, 56);
    paint(house, 0, 0);
    if (flight > 0) {
      const x = 10 - Math.round(3 * (1 - flight));
      const flap = Math.sin(t * Math.PI / 6) * pulse(t, 20, 25, 39, 46);
      const size = .43 + .57 * flight;
      stretch(dove, 4, 3, size, size, x, 9);
      if (flight === 1) turn(wing, 5, 3, .41 + flap * .63, x, 9);
      else stretch(wing, 5, 3, size, size, x, 9);
    }
    return canvas;
  };
})();
return dovecote_8bit;
},
function(){
const lilyvalley_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", L: "#adec55", V: "#154336",
    W: "#fffefd", C: "#daeaff", G: "#ffbf2f", Y: "#fff28a"
  };
  const stem = [
    "........NNNNNN..",
    "......NN.U..U.N.",
    ".....N..U...U..N",
    "....N..........U",
    "....NUU.........",
    "U...N...........",
    "NU..N...........",
    "NLU.NU..........",
    ".ULUN.U.......L.",
    ".NLUN.......LLU.",
    ".NULN.....LLUU..",
    "..NULN...LUUUN..",
    "..NULN..LUUNN...",
    "...NULNLUUN.....",
    "....NUUUN.......",
    ".....NVN........",
    "......N........."
  ];
  const bell = [
    ".W.",
    "WWW",
    "CYC"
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
    paint(stem, 0, 0);
    const flowers = [[6, 8], [6, 5], [8, 2], [12, 1], [15, 4]];
    flowers.forEach(([x, y], i) => {
      const age = t - 8 * i;
      const swing = Math.sin(age * .38) * pulse(age, 0, 5, 15, 29);
      const sway = Math.round(swing);
      bell.forEach((row, j) => {
        const dx = j ? Math.min(15 - x, sway) : 0;
        paint([row], x - 1 + dx, y + j);
      });
      if (age > 9 && age < 23) {
        const px = Math.min(16, x + 1 + Math.round(.8 * Math.sin(age * .44)));
        const py = y + Math.round(age * .32);
        dot(px, py, "G");
        dot(px, py - 1, "Y");
      }
    });
    return canvas;
  };
})();
return lilyvalley_8bit;
},
function(){
const levelmeter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", c: "#258ee8", d: "#64ceff", b: "#2a56ae",
    A: "#acbfe0", S: "#8893b6", U: "#4db349", L: "#adec55",
    N: "#237942"
  };
  const antenna = [
    ".d.",
    "dWc",
    ".cb",
    ".S.",
    ".S.",
    ".S.",
    ".S.",
    ".S.",
    ".S.",
    ".S."
  ];
  const arc = [
    ".ccc.",
    "c...c"
  ];
  const echo = [
    ".ddddd..",
    "d.....d.",
    ".......d"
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
    const k = (frame + 33) % 64;
    paint(antenna, 0, 6);
    for (let i = 0; i < 4; i++) {
      const age = k - i * 11;
      const x = 3 + 4 * i, height = 5 + i * 3;
      dot(x + 1, 16 - height, "A");
      dot(x, 17 - height, "A", 3, height - 1);
      dot(x, 15, "S", 3);
      if (age > 3 && k < 57) {
        const h = Math.max(1, Math.round(height * Math.min(1, (age - 3) / 6)));
        dot(x + 1, 16 - h, "L");
        if (h > 1) dot(x, 17 - h, "U", 3, h - 1);
        if (h > 2) dot(x, 15, "N", 3);
      }
    }
    if (k < 46) {
      if (k % 11 < 8) paint(arc, 0, 4);
      if (k % 11 >= 3) paint(echo, 0, 1);
    }
    return canvas;
  };
})();
return levelmeter_8bit;
},
function(){
const repairaxe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", T: "#ea9647", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", A: "#acbfe0", W: "#fffefd", S: "#8893b6",
    C: "#daeaff", B: "#59587b", F: "#fff2ce"
  };
  const haft = [
    ".....TO.",
    "....TOHO",
    "...TOHO.",
    "..TOHO..",
    ".GGHO...",
    "TOGG....",
    ".OG....."
  ];
  const head = [
    ".A......T...",
    ".AAA...TOO..",
    "AAWAAGGTO...",
    ".AAAGYGGO...",
    "...BBGGS....",
    "....TOBSS...",
    "...TOHSSSSS.",
    "..TOH.SSSSSC",
    "..OH..SSSSCC",
    "......SSSCW.",
    "......SCW...",
    "......C....."
  ];
  const wrap = [
    "WC...",
    "CWW..",
    ".WWC.",
    "..CWW",
    "...CC"
  ];
  const band = [
    "....WF",
    "..WWF.",
    ".WWF..",
    "FF...."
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
    const t = frame % 58;
    const gap = Math.round(1 - pulse(t, 4, 16, 51, 57));
    paint(haft, 1 - gap, 9 + gap);
    paint(head, 4 + gap, 1 - gap);
    if (t > 15 && t < 51) {
      stretch(wrap, 2, 2, 1, Math.min(1, (t - 15) / 6), 6, 10);
      if (t > 22) stretch(band, 2, 1, Math.min(1, (t - 22) / 6), 1, 6, 10);
      if (t > 31 && t < 44) {
        const j = t - 32;
        const x = 11 + Math.round(j * .33), y = 12 - Math.round(j * .28);
        if (j < 3 || j > 8) dot(x, y, "W");
        else spark(x, y);
      }
    }
    return canvas;
  };
})();
return repairaxe_8bit;
},
function(){
const paperclipnote_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", I: "#ffdf9e", G: "#ffbf2f", F: "#fff2ce",
    O: "#ca7026", T: "#ea9647", W: "#fffefd", c: "#258ee8",
    d: "#64ceff", A: "#acbfe0"
  };
  const note = [
    ".GGGGGGGGGGG.",
    "GFFFFFFFFFFFG",
    "GFYYYYYYYYYYG",
    "GFYYYYYYYYYYG",
    "GYYYYYYYYYYYG",
    "GYYGGGGGYYYYG",
    "GYYYYYYYYYYYG",
    "GYYGGGGGGGYYG",
    "GYYYYYYYYYYYG",
    "GYYGGGGYYYYYG",
    "GYYYYYYYYYYYG",
    "GIIIIIIIIIIIG",
    ".GGGGGGGGGGG."
  ];
  const clip = [
    ".ccc.",
    "c...c",
    "c.c.c",
    "c.c.c",
    "..c.c",
    "..ccc"
  ];
  const fold = [
    "OOOOO",
    "TWWF.",
    "TFI..",
    "TT...",
    "T...."
  ];
  const chat = [
    "..WWWWW..",
    ".WWWdWWW.",
    "WWWWdWWWW",
    "WWdddddWW",
    "WWWWdWWWW",
    ".WWWdWWWA",
    "..WWWWAA.",
    "..WW.....",
    ".A......."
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
    const k = (frame + 24) % 52;
    const flat = pulse(k, 3, 14, 41, 49);
    const pop = pulse(k, 11, 18, 37, 44) + .09 * pulse(k, 16, 19, 20, 23);
    paint(note, 0, 2);
    paint(clip, 3, 0);
    if (flat < 1) stretch(fold, 4, 4, 1 - flat, 1 - flat, 12, 14);
    if (pop > 0) stretch(chat, 2, 6, pop, pop, 9, 14);
    return canvas;
  };
})();
return paperclipnote_8bit;
}
]);
