window.pixelBatch("721-8bit",[
function(){
const shogiplayer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", A: "#acbfe0", t: "#ffdab3",
    D: "#453049", K: "#251728", s: "#f39964", h: "#9c6cfa",
    i: "#cbb7ff", g: "#7241b1", I: "#ffdf9e", O: "#ca7026",
    T: "#ea9647", J: "#aa5128", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a"
  };
  const sage = [
    "..WWW......",
    ".WWWCC.....",
    ".CWCCC.....",
    "..CCWWWWW..",
    ".CWWWCCCCC.",
    "CCCACtttttA",
    "CCAAtDDttDD",
    ".CtttttKttK",
    ".AtstttKttK",
    "..AAtttttt.",
    "..hhiCCt...",
    ".hhiihii...",
    ".hihhgihh..",
    ".ghhttggg..",
    ".ghhhttgh..",
    ".AAAgghhhg.",
    "AAAggggggg."
  ];
  const board = [
    ".IIOIIOII.",
    "IIIOIIOIII",
    "TTTOTTOITT",
    "OOOOOOOOOO",
    "JJJJJJJJJJ",
    ".HH....HH.",
    ".HH....HH."
  ];
  const arm = [
    "..iiiC",
    ".iiiiC",
    "gggghC",
    ".gggg."
  ];
  const piece = [
    "..H..",
    ".HIH.",
    "HIIIH",
    "HTTTH"
  ];
  const hand = [
    "..ttt",
    ".tttt",
    "tt..t"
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
    const t = frame % 60;
    const lift = pulse(t, 2, 14, 20, 24);
    const reach = pulse(t, 27, 36, 44, 59);
    const h = Math.round(3 * lift);
    const u = Math.round(lift - 3 * reach);
    const y = -h - Math.round(1.3 * reach);
    paint(sage, 0, 0);
    paint(board, 7, 10);
    turn(arm, 1, 2, -.36 * lift - .21 * reach, 7 + Math.round(u / 2), 12 + Math.round(y * .48));
    paint(piece, 11 + Math.round(lift), 9 - h);
    paint(hand, 10 + u, 7 + y);
    if (t >= 24 && t <= 27) {
      const i = Math.round((t - 24) / 3);
      line(14 + i, 9 - i, 15 + i, 8 - i, "G");
      dot(15, 11, "Y", 2);
    }
    return canvas;
  };
})();
return shogiplayer_8bit;
},
function(){
const chimneyimp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", T: "#ea9647", J: "#aa5128",
    O: "#ca7026", H: "#733828", W: "#fffefd", C: "#daeaff"
  };
  const boots = [
    ".KK....KK..",
    ".DD....DD..",
    "KKKK..KKKK.",
    "KKKKK.KKKKK"
  ];
  const brick = [
    "...TTTTTT...",
    ".TTJJJJJTTT.",
    "TOOKKKKKKOO.",
    "OOOJJOOOJOOO",
    "HHHHHHHHHHHH",
    ".JOOOJOOOJ..",
    ".JTTJWWJJWW.",
    ".JJTJWKJJWK.",
    ".HHHHKKHHKK.",
    ".OOOJOOOJJ..",
    ".TTOOJOOJKKK",
    ".JJJJHJJJKK.",
    ".HHHHHHHHH.."
  ];
  const small = [
    ".W.",
    "W.C",
    ".C."
  ];
  const ring = [
    "..WW..",
    ".WCCW.",
    "WC..WW",
    "WW..WC",
    ".CWWC.",
    "..CC.."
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
    const push = pulse(t, 2, 10, 11, 15) + pulse(t, 20, 26, 27, 31);
    const pop = pulse(t, 11, 14, 15, 20) + pulse(t, 27, 30, 31, 36);
    paint(boots, 1, 13);
    stretch(brick, 5, 12, 1 + .07 * push, 1 - .12 * push + .055 * pop, 6 - Math.round(pop), 14);
    for (const start of [12, 28]) {
      const f = ((t - start + 60) % 60) / 29;
      if (f >= 1) continue;
      const size = (.18 + Math.min(.82, f * 2.3)) * (start === 12 ? 1 : .68) * Math.min(1, (1 - f) * 5);
      const x = 11 + Math.round(3 * Math.sin(f * 1.86));
      const y = 12 - Math.round(10 * f ** 1.6);
      if (size > .33 && size < .76) {
        paint(small, x - 1, y - 1);
      } else stretch(ring, 3, 3, size * .88, size, x, y);
    }
    return canvas;
  };
})();
return chimneyimp_8bit;
},
function(){
const wildebeest_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", k: "#63515a", y: "#9b7d71", w: "#dec0a1",
    D: "#453049", A: "#acbfe0", W: "#fffefd"
  };
  const bull = [
    "........K.K..",
    "......KKKKKK.",
    "....kyyyyyKK.",
    "...yyyywykyK.",
    "..ywwwyykyykk",
    "..yyyyyykyyk.",
    ".Kyyyykyyykk.",
    "KKkyykkkkkkk.",
    "K.kkkDDkkkk..",
    "..DkD.D..Dk..",
    "..Dk.DD..Dk..",
    "..Dk.KK..DD..",
    "..KKK....KKK."
  ];
  const leg = [
    ".kk",
    ".kk",
    ".kk",
    ".kk",
    ".DD",
    "DD.",
    "KKK"
  ];
  const mask = [
    "D.......D.",
    "DA.....AD.",
    ".DAADDAD..",
    "..DDykDD..",
    ".wwkkWkyy.",
    "...DKKKyy.",
    "...DDkyyyk",
    "...KKkykDk",
    "....KKKKK.",
    "....K.K..."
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
    const t = frame % 56;
    const kick = Math.sin(Math.PI * 2 * (t % 12) / 12) * pulse(t, 0, 4, 20, 24);
    const lower = pulse(t, 13, 26, 31, 36);
    const lift = pulse(t, 31, 36, 39, 53);
    paint(bull, 0, 4);
    turn(leg, 2, 1, .37 * kick, 8, 11 - Math.round(Math.abs(kick)));
    turn(mask, 3, 4, .41 * lower - .36 * lift, 9 + Math.round(.9 * lower), 7 + Math.round(1.3 * lower - lift));
    return canvas;
  };
})();
return wildebeest_8bit;
},
function(){
const coralwand_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", X: "#3bd7bf", G: "#ffbf2f",
    W: "#fffefd", C: "#daeaff", d: "#64ceff", n: "#bcf4ff",
    c: "#258ee8", o: "#ff6b22", F: "#fff2ce", M: "#7e1933"
  };
  const rod = [
    ".......R.........",
    ".....R.R.........",
    ".....RRR.........",
    "......P..........",
    "......R..........",
    ".....RRR.........",
    "....R.RR......R..",
    ".....RRRX....RR.R",
    "......GXXGRRRRRR.",
    ".....WWGGRRR.....",
    "....WCC..R.......",
    "...WWC...........",
    "..WCC............",
    ".WWC.............",
    "dCC..............",
    "XX..............."
  ];
  const foam = [
    "..dddd..",
    ".dWnndd.",
    "dWnnnddd",
    "dndddddd",
    "dddddddc",
    "cddddddc",
    ".ccddcc.",
    "..cccc.."
  ];
  const fish = [
    "o.GGo.",
    ".oGFoM",
    "o.ooo."
  ];
  const small = [
    ".d.",
    "dWc",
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
    const a = t * Math.PI / 32;
    const split = pulse(t, 17, 31, 43, 57);
    const y = Math.max(3, 4 - Math.round(split - .55 * Math.sin(a)));
    paint(rod, 0, 1);
    const size = 1 - .28 * split;
    stretch(foam, 4, 4, size, size, 11, y);
    for (const sign of [-1, 1]) {
      if (split <= 0) continue;
      const x = 11 + sign * Math.round(2.6 + split * 1.4);
      const dy = sign < 0 ? Math.round(2 - split * 4) : Math.round(2 + Math.sin(a * 3));
      stretch(small, 1, 1, split, split, x, Math.max(1, y + dy));
    }
    turn(fish, 3, 1, .13 * Math.sin(4 * a), 11 - Math.round(Math.cos(a)), y + Math.round(.55 * Math.sin(a * 2)));
    return canvas;
  };
})();
return coralwand_8bit;
},
function(){
const galette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", Y: "#fff28a",
    W: "#fffefd", G: "#ffbf2f", o: "#ff6b22", p: "#ff90b5",
    u: "#ffcedc", r: "#de4180", O: "#ca7026"
  };
  const crust = [
    "...TTTTTTTTTII.",
    ".ITTTTTJTTTTTIT",
    "TTIITTTTTIITTJT",
    "ITJTJJJJJJJTTIT",
    "ITTITYYYYYYYTIT",
    ".TITTYYYYYYYTTT",
    ".ITTIYYYYYYYTTT",
    ".ITTJYYYYYYYTTT",
    ".ITJTYYYYYYYTTT",
    ".ITTTJJJJJJTTTT",
    ".ITTTIIIIITTTTT",
    ".TTIJIITTTTJJTT",
    ".TTTTTTTJJTTTTT",
    "..JJJJJJJJJJJJ."
  ];
  const egg = [
    "..WWWW..",
    ".WGGooW.",
    "WGWWGooW",
    "WGGGGooW",
    "WWooooWW",
    ".WWWWWW."
  ];
  const ham = [
    "..ppp.",
    ".ppupu",
    "pppupp",
    "rpppup",
    "rpuppp",
    ".rpppp",
    "..rrpp"
  ];
  const flap = [
    "....J.",
    "...JIT",
    "..JITT",
    ".JIITT",
    "JIIOTT",
    "JITOOT",
    ".JTTTT",
    "..JTTT",
    "...JJT",
    ".....J"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(crust, 0, 2);
    paint(ham, 8, 5);
    paint(egg, 3, 5);
    const lift = pulse(t, 8, 23, 37, 52);
    const x = Math.round(1.35 * lift), y = -Math.round(2.5 * lift);
    if (lift) {
      for (const [u, v] of [[10, 7], [11, 9], [12, 11]]) {
        line(u, v + 1, u + x + 1, v + y, "Y");
      }
    }
    turn(flap, 4, 5, .35 * lift, 13 + x, 9 + y);
    if (t > 19 && t < 33) {
      const s = t - 26;
      const u = 7 + Math.round(s / 3);
      const v = 7 + Math.round(s / 8);
      if (Math.abs(s) < 5) spark(u, v);
      else dot(u, v, "W");
    }
    return canvas;
  };
})();
return galette_8bit;
},
function(){
const speedskiff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", B: "#59587b", n: "#bcf4ff", d: "#64ceff",
    W: "#fffefd", R: "#f43c49", P: "#ff8980", D: "#453049",
    C: "#daeaff", S: "#8893b6", M: "#7e1933", c: "#258ee8"
  };
  const hull = [
    ".......bb.......",
    ".BB...bndb......",
    "BBB..bdWddb..RRR",
    "RRRRRRRRRRRRRPP.",
    ".DDWWWWWWWWWWW..",
    ".DDCCCCCCCCCR...",
    ".DSDBWWWWBBM....",
    ".DD.MMMMMM......",
    "..D............."
  ];
  const prop = [
    ".C.",
    ".B.",
    "BSB",
    ".C."
  ];
  const splash = [
    ".d.....WW..",
    "cddcdddnndd",
    ".ccccccc..."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const run = pulse(t, 4, 14, 32, 45);
    const lift = -.14 * run + .024 * Math.sin(4 * a);
    const y = Math.round(Math.sin(3 * a));
    paint(splash, 1 + Math.round(.65 * Math.cos(a * 3)), 11);
    turn(hull, 2, 6, lift, 3, 9 + y);
    turn(prop, 1, 2, a * 7, 3, 12 + y);
    if (run) {
      for (let i = 0; i < 6; i++) {
        const f = ((t + i * 2) % 12) / 12;
        const x = 3 - Math.round(3 * f);
        const v = 12 - Math.round((2 + i % 3) * Math.sin(f * Math.PI) * run);
        dot(x, v, "d");
        dot(x, v - 1, "W");
      }
    }
    return canvas;
  };
})();
return speedskiff_8bit;
},
function(){
const oystercap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", N: "#237942", H: "#733828",
    J: "#aa5128", w: "#dec0a1", I: "#ffdf9e", y: "#9b7d71",
    F: "#fff2ce", G: "#ffbf2f", Y: "#fff28a"
  };
  const log = [
    "...UU..",
    ".UULUU.",
    "UUUUUN.",
    ".HJJHH.",
    ".HJHHH.",
    ".HJHHH.",
    "HHJHHH.",
    "HHJHHH.",
    "HHJHHH.",
    ".HJHHH.",
    ".HJJHH.",
    ".HJJHHH",
    ".HJJHHH",
    ".LLUJHH",
    "LUUUNHH",
    "NNHHHHH",
    ".HHHHH."
  ];
  const high = [
    ".......wwIII..",
    ".....wIIIwwwww",
    "...wIwwwwwwwww",
    "..wwwyyFyFFyy.",
    ".wwyFyFyy.....",
    ".yyFyy........",
    "yFF...........",
    "yF............"
  ];
  const middle = [
    "........wwww..",
    "......wwIIwww.",
    "....Iwwwwwwwww",
    "..wwyyyFyFFyyy",
    ".wwyyFFyFy....",
    "yyFyFy........",
    "yFF..........."
  ];
  const low = [
    ".....wwwww..",
    "...wwIIwwwww",
    ".wwwwwwwwww.",
    "wyyFyyFFFyy.",
    "yFFyFy......"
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
    paint(log, 0, 0);
    paint(high, 2, 0);
    paint(middle, 3, 5);
    paint(low, 3, 11);
    for (let i = 0; i < 8; i++) {
      const j = t - i * 4;
      if (j < 0 || j >= 40) continue;
      const k = j % 20;
      const start = j < 20 ? 4 : 9;
      const x = 7 + (i * 3) % 7 + Math.round(.7 * Math.sin(j / 3)) - (j < 20 ? 0 : 1);
      const y = start + Math.round(4 * ((k + 1) / 20) ** 1.4);
      if (k < 16) dot(x, y, k % 2 ? "G" : "Y");
      else spark(x, y, "Y");
    }
    return canvas;
  };
})();
return oystercap_8bit;
},
function(){
const threadneedle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", A: "#acbfe0", R: "#f43c49",
    P: "#ff8980"
  };
  const needle = [
    "............CC.",
    "...........CWWA",
    "..........CW..A",
    ".........CW..A.",
    "........CW..A..",
    ".......CWCCA...",
    "......CWWAA....",
    "......CWA......",
    ".....CWA.......",
    "....CWA........",
    "....CA.........",
    "...CA..........",
    "..CA...........",
    "..C............",
    ".C.............",
    "C.............."
  ];
  const loop = [
    "..RRRR......",
    ".R....R.....",
    "R......R....",
    "R...........",
    "PR..........",
    ".RR.........",
    "...PRRRRRR..",
    "..........RR"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const pull = pulse(t, 5, 36, 48, 68);
    const through = Math.max(0, (pull - .45) / .55);
    const finish = Math.min(1, pull / .45);
    let x = 7, y = 5;
    for (let i = 1; i <= 12; i++) {
      const f = i / 12;
      const u = 7 + Math.round(f * (1 + 4 * finish));
      const v = 5 - Math.round((1 + finish) * f + Math.sin(f * Math.PI) * 1.25);
      line(x, y, u, v, "R");
      x = u;
      y = v;
    }
    paint(loop, 0, 3);
    paint(needle, 0, 0);
    if (through) {
      const thread = f => 3 + Math.round(5 * f + .9 * Math.sin(4 * f));
      for (let i = 0; i < Math.round(4 * through); i++) {
        line(12 + i, thread(i / 4), 13 + i, thread((i + 1) / 4), "R");
      }
      if (through < .36) spark(12, 3);
    }
    return canvas;
  };
})();
return threadneedle_8bit;
},
function(){
const guardstack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", n: "#bcf4ff", W: "#fffefd", d: "#64ceff",
    a: "#202e63", A: "#acbfe0", c: "#258ee8", P: "#ff8980",
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a"
  };
  const barrier = [
    ".....b.....",
    "...bbnnb...",
    ".bnnnnnnnb.",
    "bWWddaadddb",
    "bdnnaWWaadb",
    "bdnaWWWAadb",
    "bdnaWWAAadb",
    "bddnaAAadcb",
    ".bdddaaccb.",
    "...bdccb...",
    ".....b....."
  ];
  const stone = [
    ".PR.",
    "RWRR",
    "RRRM",
    ".MM."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = (t + 25) % 64;
    paint(barrier, 3, 4);
    for (let j = 0; j < 2; j++) {
      const f = pulse(phase, 3 + j * 9, 10 + j * 9, 54 - j * 6, 61 - j * 6);
      const r = 6 + 2 * j;
      const points = [[8, 3 - j], [8 + r, 6 - j], [8 + r, 12 + j], [8, 15 + j], [8 - r, 12 + j], [8 - r, 6 - j], [8, 3 - j]];
      for (let i = 0; i < f * 6; i++) {
        const [x, y] = points[i], [u, v] = points[i + 1];
        const k = Math.min(1, f * 6 - i);
        line(x, y, x + Math.round((u - x) * k), y + Math.round((v - y) * k), j ? "G" : "Y");
      }
    }
    if (phase >= 18 && phase < 48) {
      const f = (phase - 18) / 30;
      const x = 2 + Math.round(11 * f);
      const y = Math.round(f < .5 ? 2 + (f * 2) ** 2 : 3 - 1.35 * Math.sin((f - .5) * 5));
      const scale = pulse(phase, 17, 21, 43, 48);
      stretch(stone, 2, 2, scale, scale, x, y);
      if (phase > 30 && phase < 38) spark(7, 3);
    }
    return canvas;
  };
})();
return guardstack_8bit;
},
function(){
const lineheight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", A: "#acbfe0", c: "#258ee8",
    d: "#64ceff", a: "#202e63"
  };
  const page = [
    ".WWWWWWWWC...",
    "CWWWWWWWWWAC.",
    "CWWWWWWWWWACC",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    "CWWWWWWWWWWWA",
    ".AAAAAAAAAAA."
  ];
  const tip = [
    "..c..",
    ".cdc.",
    "cddcc"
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
    const t = frame % 56;
    const delta = Math.round(3.6 - 1.35 * Math.cos(t * Math.PI / 28));
    paint(page, 4, 0);
    for (const y of [8 - delta, 8, 8 + delta]) dot(7, y, "a", 7);
    dot(2, 7 - delta, "c", 1, 2 * delta + 3);
    paint(tip, 0, 6 - delta);
    turn(tip, 2, 0, Math.PI, 2, 10 + delta);
    return canvas;
  };
})();
return lineheight_8bit;
}
]);
