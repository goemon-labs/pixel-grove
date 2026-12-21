window.pixelBatch("781-8bit",[
function(){
const bellringer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", T: "#ea9647", H: "#733828",
    t: "#ffdab3", K: "#251728", P: "#ff8980", G: "#ffbf2f",
    y: "#9b7d71", D: "#453049", Z: "#10959a", X: "#3bd7bf",
    Y: "#fff28a", Q: "#0b5263", I: "#ffdf9e"
  };
  const monk = [
    "...JJJJ..",
    "..JOOTOJ.",
    ".JOTHHHHJ",
    "HJOHHtttt",
    "HJJtttKtK",
    "HJJtttKtK",
    ".HJPttttt",
    ".JOJOOOJJ",
    ".HJJHHJJ.",
    ".HHHTGGH.",
    ".HHJJJJH.",
    "HHHHHHHHH"
  ];
  const shoes = [
    ".yyy..yyy",
    ".DDD..DDD"
  ];
  const bell = [
    "...GG...",
    "..G..G..",
    "..ZXXZ..",
    ".ZXXZZZ.",
    ".ZXXZZZ.",
    ".ZXXZZZ.",
    "ZYYYYYYZ",
    "QDDGGDDQ",
    "...GG..."
  ];
  const hands = [
    "..tt",
    ".ttt",
    "tt..",
    ".tt."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const t1 = t % 32;
    const pull = pulse(t1, 1, 10, 13, 25);
    const angle = .33 * Math.sin((t1 - 3) * Math.PI / 16);
    const x = 12 - Math.round(7 * Math.sin(angle));
    const y = 1 + Math.round(7 * Math.cos(angle));
    const dy = Math.round(2 * pull);
    paint(shoes, 0, 15);
    stretch(monk, 4, 11, 1 + pull * .03, 1 - .095 * pull, 4, 15);
    line(3, 11 + Math.round(dy / 2), 7, 12 + dy, "J", 2);
    line(6, 11, 9, 10 + dy, "H", 2);
    line(x, y, 9, 10 + dy, "O", 2);
    line(x, y, 9, 10 + dy, "I");
    line(9, 10 + dy, 7, 15 + Math.round(dy / 2), "I");
    paint(hands, 7, 9 + dy);
    turn(bell, 4, 1, angle, 11, 1);
    return canvas;
  };
})();
return bellringer_8bit;
},
function(){
const snowsnake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", C: "#daeaff", R: "#f43c49",
    Y: "#fff28a", M: "#7e1933", K: "#251728", o: "#ff6b22",
    G: "#ffbf2f", P: "#ff8980", E: "#bf1c39"
  };
  const end = [
    ".WW.",
    "WWWW",
    "AWCW",
    ".CA."
  ];
  const ball = [
    ".WWW.",
    "AWWWW",
    "AWWWC",
    "AWWCC",
    ".CCC."
  ];
  const collar = [
    "RRR....",
    ".RYYRR.",
    "..RRRRR",
    ".....MM"
  ];
  const snowman = [
    "..WWWW....",
    ".WWWWWW...",
    "WWWWKWWK..",
    "WWWWKWoooG",
    "CWWPWWK...",
    ".CWWWW....",
    "RRRRRRR...",
    "ERRMYYR...",
    "..MMM....."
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
    const t = frame % 60;
    const bounce = j => {
      const f = Math.max(0, Math.min(1, (t - 8 * j) / 19));
      return -Math.round((4 - .6 * j) * Math.sin(Math.PI * f));
    };
    const head = bounce(0);
    turn(end, 2, 2, Math.PI * 2 * Math.max(0, Math.min(1, (t - 24) / 24)), 2, 13 + bounce(3));
    paint(ball, 3, 10 + bounce(2));
    paint(ball, 6, 8 + bounce(1));
    collar.forEach((row, j) => {
      const x = Math.round(.68 * Math.sin(t * Math.PI / 6 + j));
      paint([row], 4 + x, 7 + j + head);
    });
    paint(snowman, 7, 5 + head);
    return canvas;
  };
})();
return snowsnake_8bit;
},
function(){
const shoebill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", B: "#59587b", C: "#daeaff", S: "#8893b6",
    W: "#fffefd", G: "#ffbf2f", K: "#251728", D: "#453049",
    T: "#ea9647", I: "#ffdf9e", O: "#ca7026", J: "#aa5128",
    H: "#733828", Y: "#fff28a"
  };
  const body = [
    "......AAAA..",
    "..B.AACCCCAS",
    "...BACCWWWAA",
    "....SAAAAAAA",
    "....SAAAAAAA",
    "...SSSAAAAAS",
    "..SSSSAAAAS.",
    "..SAASSSSA..",
    ".SAASSBSAA..",
    ".SSSBBSSAA..",
    "SSBBBSSAA...",
    "SB.SSSAA....",
    "....SSS....."
  ];
  const eye = [
    "BBB",
    ".GK",
    ".GK"
  ];
  const lid = [
    "DD.",
    "..D"
  ];
  const bill = [
    "..TTT...",
    "TIITITT.",
    "TITTTITT",
    "OJJJOTTT",
    "....OOT.",
    ".....O.."
  ];
  const chin = [
    "TTTTTT",
    ".HTITT",
    "..HHH."
  ];
  const foot = [
    "S...",
    "S...",
    "D...",
    "D...",
    "DDD.",
    "D.DD"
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
    const t = frame % 80;
    const step = pulse(t, 8, 32, 53, 74);
    const snap = pulse(t, 44, 50, 51, 53);
    paint(foot, 4, 11);
    turn(foot, 0, 0, -.51 * step, 7, 11 - Math.round(2 * step));
    paint(body, 0, 0);
    paint(t > 34 && t < 39 ? lid : eye, 5, 3);
    turn(chin, 0, 0, .36 * snap, 9, 7);
    paint(bill, 8, 3);
    if (t === 53 || t === 54) {
      dot(15, 9, "G");
      dot(16, 10, "G");
      dot(16, 7, "Y");
    }
    return canvas;
  };
})();
return shoebill_8bit;
},
function(){
const pocketknife_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff8980", R: "#f43c49", Y: "#fff28a", G: "#ffbf2f",
    E: "#bf1c39", M: "#7e1933", A: "#acbfe0", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", B: "#59587b"
  };
  const grip = [
    "..PPPPPP..",
    ".RRRRRRRR.",
    "RRYRRRRYRR",
    "RRGRRRRGRR",
    ".EEEEEEEE.",
    "..MMMMMM.."
  ];
  const knife = [
    "..AAAAAAA",
    ".SAACCCW.",
    "SCCWWWW..",
    ".SSSSS..."
  ];
  const saw = [
    "SSCCCCCC",
    ".SSSSSSS",
    "..B.B.B."
  ];
  const opener = [
    ".SS....",
    "SCC..SS",
    "SSSCCCS",
    ".SSSSS."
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
    const t = frame % 80;
    const k = (t + 44) % 80;
    const blade = pulse(k, 4, 23, 55, 76);
    const bottle = pulse(k, 19, 34, 55, 68);
    const teeth = pulse(k, 26, 42, 50, 62);
    if (blade) turn(knife, 0, 1, -Math.PI * (1 - blade), 8, 10);
    if (bottle) turn(opener, 6, 2, 1.77 * bottle, 8, 10);
    if (teeth) turn(saw, 0, 1, -1.36 * teeth, 3, 10);
    paint(grip, 1, 8);
    if (k > 38 && k < 51) spark(12 + Math.round((k - 39) * .26), 9);
    return canvas;
  };
})();
return pocketknife_8bit;
},
function(){
const warabimochi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", F: "#fff2ce", H: "#733828",
    O: "#ca7026", G: "#ffbf2f"
  };
  const leaf = [
    "NUUUUU...........",
    ".NLLLUUUUU.......",
    ".NNLLLLUUUUU.....",
    "..NNNLLLLUUUUU...",
    "...NNUUULLUUUUU..",
    "....NNUUUULLLUU..",
    ".....NNUUUULLLUU.",
    ".......NNNUULLLU.",
    ".........NNNUUUUU",
    "..............NNN"
  ];
  const sweet = [
    "..TTT..",
    ".TIITJ.",
    "TFFTTJJ",
    "JTTTJJJ",
    "HJJJOOH",
    ".HHHHH."
  ];
  const dust = [
    "..III..",
    ".TIITT.",
    "TITITTT",
    "TGGTTTO",
    "JOOOTOO",
    ".HJJJH."
  ];
  const pick = [
    ".....T",
    "....TH",
    "...TH.",
    "..TH..",
    ".TH...",
    "H....."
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
    const lift = pulse(t, 14, 30, 47, 66);
    const press = pulse(t, 3, 12, 60, 70);
    const x = 8 + Math.round(.7 * Math.sin(t * Math.PI / 9) * lift);
    const y = 9 - Math.round(4 * lift);
    paint(leaf, 0, 7);
    paint(sweet, 1, 8);
    paint(sweet, 8, 10);
    if (lift) {
      for (let i = y; i <= 12; i++) {
        const f = (i - y) / (12 - y);
        const w = Math.round(.62 + 1.7 * (1 - f) ** 3 + .55 * f ** 8);
        const u = Math.round(x * (1 - f) + 8 * f + .7 * lift * Math.sin(f * Math.PI));
        dot(u - w, i, "H", w * 2 + 1);
        dot(u - w, i, "T", w + 1);
        dot(u - w, i, "I");
      }
    }
    paint(dust, x - 3, y - 3);
    paint(pick, x + Math.round(2 * (1 - press)), y - 5 - Math.round(2 * (1 - press)));
    return canvas;
  };
})();
return warabimochi_8bit;
},
function(){
const skytrain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", S: "#8893b6", B: "#59587b", W: "#fffefd",
    A: "#acbfe0", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    n: "#bcf4ff", d: "#64ceff", D: "#453049", Y: "#fff28a",
    G: "#ffbf2f"
  };
  const track = [
    "CCCCCCCCCCCCCCCCC",
    "SSSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSSS",
    "BBBBBBBBBBBBBBBBB"
  ];
  const train = [
    ".WWWWWWWWWWW.....",
    "WCCCCCCCCCCCA....",
    "CbbCbbCbbCaaab...",
    "CccCccCccCbndba..",
    "CaaCaaCaaCCbbbaa.",
    "CCCCCCCCCCCCaaaaA",
    "dddddddddcccccccc",
    "ccccccccccccSSSSc",
    "ACCCCCCCCCCCCCAA.",
    ".DDDDDDDDDDDDD..."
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
    const t = frame % 48;
    paint(track, 0, 11);
    for (let i = 0; i < 3; i++) {
      const x = (i * 5 + 15 - Math.floor(t * 15 / 24) % 15) % 15;
      line(x, 11, x + 1, 14, "D");
    }
    const h = Math.round(.62 * Math.sin(t * Math.PI / 6));
    paint(train, 0, 2 + h);
    const lamp = (t + 20) % 48;
    if (lamp >= 8 && lamp < 42) {
      dot(13, 8 + h, "Y", 3);
      dot(13, 9 + h, "G", 3);
      dot(13, 8 + h, "W", 2);
      if (lamp < 17) spark(15, 8 + h);
    }
    return canvas;
  };
})();
return skytrain_8bit;
},
function(){
const cocoon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", O: "#ca7026", U: "#4db349",
    L: "#adec55", V: "#154336", N: "#237942", Y: "#fff28a",
    K: "#251728", o: "#ff6b22", G: "#ffbf2f", W: "#fffefd",
    R: "#f43c49", T: "#ea9647", D: "#453049"
  };
  const twig = [
    ".............J...",
    "..JJJJ.....JJJJJJ",
    "JJJHHJJJOOJJUULU.",
    ".......HH.....UU."
  ];
  const husk = [
    "...V",
    "..NU",
    ".NUL",
    "NULV",
    "NYUL",
    "NUUU",
    ".NUU",
    "..NU"
  ];
  const other = [
    "V...",
    "UU..",
    "ULL.",
    "VLLL",
    "ULLL",
    "UULU",
    "UUU.",
    "UV.."
  ];
  const west = [
    "KKK.....",
    "KooKK...",
    "KooGGKK.",
    "KWoGoGoK",
    ".KKooGoo",
    "...KKRoK",
    "..KRYTKK",
    "..KRTKK.",
    "...KK..."
  ];
  const east = [
    ".....KKK",
    "...KKooK",
    ".KKGGooK",
    "KoGoGoWK",
    "ooGooKK.",
    "KoRKK...",
    "KKTYRK..",
    ".KKTRK..",
    "...KK..."
  ];
  const insect = [
    "K...K.",
    ".KKWW.",
    ".KKKKG",
    ".DDK..",
    ".DHD..",
    "..D..."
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
    const t = frame % 80;
    const k = (t + 39) % 80;
    const crack = pulse(k, 5, 20, 56, 73);
    const leave = pulse(k, 13, 31, 54, 67);
    const spread = pulse(k, 25, 39, 51, 63);
    paint(twig, 0, 0);
    turn(husk, 3, 0, .39 * crack, 7, 3);
    turn(other, 0, 0, -.39 * crack, 8, 3);
    if (leave > 0) {
      const dy = Math.round((leave - 1) * 6);
      const scale = .21 * leave + .79 * spread;
      const width = scale * (.9 + .1 * Math.cos(k * Math.PI / 5));
      stretch(west, 8, 5, width, .5 + .5 * scale, 8, 13 + dy);
      stretch(east, 0, 5, width, .5 + .5 * scale, 9, 13 + dy);
      stretch(insect, 2, 3, Math.min(1, leave * 2), leave, 8, 13 + dy);
    }
    return canvas;
  };
})();
return cocoon_8bit;
},
function(){
const reflector_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", C: "#daeaff", B: "#59587b",
    G: "#ffbf2f", c: "#258ee8", d: "#64ceff", W: "#fffefd",
    n: "#bcf4ff", b: "#2a56ae", Y: "#fff28a"
  };
  const tripod = [
    ".....AAAA......",
    ".....SSSS......",
    "....CA.A.SA....",
    "...CA..A..SA...",
    "..CA...A...SA..",
    ".CA....A....SA.",
    ".B.....B.....B.",
    "BBB...BBB...BBB"
  ];
  const tube = [
    ".........GSAA.",
    "..SAS..ccGdddA",
    ".A.SccdddGdWnS",
    "..cdWdddccGdcS",
    ".cAcccccbbGSS.",
    "cAcbbbbbb.....",
    "bcAbbbb.......",
    "bbb..........."
  ];
  const pivot = [
    ".AAA",
    "SGGS",
    ".SS."
  ];
  const star = [
    "..G..",
    ".YG..",
    "GGYGG",
    ".YGY.",
    ".G.G."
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
    const t = frame % 72;
    const rise = pulse(t, 8, 26, 45, 64);
    const angle = .39 - .55 * rise;
    paint(tripod, 0, 9);
    turn(tube, 6, 5, angle, 7, 8);
    paint(pivot, 5, 8);
    paint(star, 12, 0);
    if (rise > .9) {
      const glow = Math.round(.65 * Math.sin(t * Math.PI / 5));
      spark(14, 2, "Y");
      if (glow >= 0) spark(12, 4, "Y");
      dot(12, 4, "W");
    }
    return canvas;
  };
})();
return reflector_8bit;
},
function(){
const dodge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", N: "#237942", D: "#453049",
    K: "#251728", Y: "#fff28a", R: "#f43c49", P: "#ff8980",
    B: "#59587b", A: "#acbfe0", G: "#ffbf2f", W: "#fffefd",
    C: "#daeaff"
  };
  const hood = [
    "......UUUU...",
    ".....ULLUUUU.",
    "...NUUUUDDDDD",
    "..NNNNDDKDDKK",
    ".NNNKKKYKDDYK",
    "..NNKKKKDDKKU",
    ".RRPUUURRRRBB",
    "RRRUAUNNNUU..",
    "...UAAUGGGG..",
    "....NNNNNN..."
  ];
  const feet = [
    ".BB..BB.",
    "BBB..BBB",
    "DDD..DDD"
  ];
  const arrow = [
    "......R...",
    "RRR...RR..",
    ".RRGGGRPRR",
    "RRR...RR..",
    "......R..."
  ];
  const dust = [
    ".WW.",
    "CWWC",
    ".CC."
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
    const k = (t + 23) % 56;
    const air = Math.max(0, Math.min(1, (k - 9) / 27));
    const lift = Math.sin(air * Math.PI);
    const dy = -Math.round(5 * lift);
    const duck = pulse(k, 4, 7, 9, 12) + pulse(k, 34, 36, 37, 43);
    const x = Math.round(lift);
    if (k >= 10 && k < 36) {
      const progress = (k - 10) / 26;
      const px = Math.round(-7 + progress * 20);
      const from = Math.max(0, -px), to = Math.min(10, 17 - px);
      paint(arrow.map(row => row.slice(from, to)), px + from, 11);
    }
    stretch(feet, 4, 0, 1 + lift * .3, 1 - lift * .5, 9 + x, 14 + dy);
    stretch(hood, 7, 9, 1, 1 - .15 * duck, 9 + x, 14 + dy);
    if (k >= 36 && k < 46) {
      for (const s of [-1, 1]) {
        const f = (k - 36) / 10;
        stretch(dust, 2, 1, 1 - f, 1 - f, 8 + Math.round((4 + 3 * f) * s), 15 - Math.round(2 * f));
      }
    }
    return canvas;
  };
})();
return dodge_8bit;
},
function(){
const deskshare_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", c: "#258ee8", d: "#64ceff", G: "#ffbf2f",
    Y: "#fff28a", W: "#fffefd", U: "#4db349", V: "#154336",
    L: "#adec55", n: "#bcf4ff", B: "#59587b", S: "#8893b6",
    C: "#daeaff", X: "#3bd7bf"
  };
  const monitor = [
    ".aaaaaaaaaa.",
    "acccccccccca",
    "adddGYddWWda",
    "addGYYYdddda",
    "addGYYYdddda",
    "aUUUUUddVVVa",
    "aUUUUULLLLLa",
    "aUUULLLLVVVa",
    "aUULLVVVVVVa",
    "aaaaannaaaaa",
    ".....BB.....",
    "....SBBS....",
    "..BBBBBBBB.."
  ];
  const phone = [
    ".BBBB.",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    "BaaaaB",
    ".BCCB."
  ];
  const scene = [
    "ddWW",
    "dYYd",
    "YYYd",
    "UUdV",
    "UULL",
    "ULLV",
    "LLVV"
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
    const t = frame % 72;
    const k = (t + 36) % 72;
    const link = pulse(k, 3, 24, 52, 69);
    const show = pulse(k, 23, 32, 47, 56);
    paint(monitor, 0, 3);
    paint(phone, 11, 6);
    const route = [[7, 1], [9, 0], [11, 0], [13, 1], [14, 3], [14, 5]];
    for (let i = 0; i < route.length * link; i++) {
      const [x, y] = route[i];
      dot(x, y, k % 18 < 3 * i ? "c" : "X");
    }
    if (show) stretch(scene, 2, 3, 1, show, 14, 11);
    if (show === 1) {
      if (Math.cos(k * Math.PI / 4) > -.5) spark(15, 8);
      else dot(15, 8, "W");
    }
    return canvas;
  };
})();
return deskshare_8bit;
}
]);
