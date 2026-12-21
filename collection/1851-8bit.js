window.pixelBatch("1851-8bit",[
function(){
const flyingsaucer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#3dc7ff", c: "#326df7", n: "#92fffe", W: "#fffcf5",
    A: "#babce0", b: "#4438a2", C: "#dfefff", B: "#514d7e",
    m: "#981859", D: "#403047", Y: "#fff38b"
  };
  const saucer = [
    "......ddccc......",
    ".....nWdddcc.....",
    "....nWddddccc....",
    "....cdddddccc....",
    "..AAAbbbccbbAAA..",
    ".CCCCAAAAAAAACCC.",
    "ACCCCCCACCCCCCCCA",
    "BBmBBBBBBBBBBBmBB",
    ".BBBBmBBmBBmBBBB.",
    "...BBBBBBBBBBB...",
    "......DDDDD......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const tiltRight = .1 * Math.sin(a);
    const y = 2 + Math.round(.73 * Math.cos(a * 2));
    dot(6, 10 + y, "c", 5, 2);
    dot(7, 11 + y + (t % 4 < 2 ? 1 : 0), "n", 3);
    wave(saucer, 0, y, i => (i - 8) * tiltRight);
    [2, 5, 8, 11, 14].forEach((x, j) => {
      const phase = (t + 24 - j * 4) % 24;
      if (phase < 8) {
        const h = y + (j === 0 || j === 4 ? 7 : 8) + Math.round((x - 8) * tiltRight);
        dot(x, h, "Y");
        dot(x, h - 1, "W");
      }
    });
    return canvas;
  };
})();
return flyingsaucer_8bit;
},
function(){
const tank_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#3b6137", U: "#74943e", L: "#b1c961", V: "#1e372e",
    Q: "#1b353a", G: "#ffbd32", D: "#302b33", S: "#89848a",
    B: "#575261"
  };
  const hull = [
    ".....NNN.......",
    "....ULLUU......",
    "...UUNNNNN.....",
    "...NNVVVVN.....",
    "..NNNNNNNNNNN..",
    ".ULLLLLLLLLLUU.",
    "NNQQNNNNNNNNNGG",
    "VVVVVVVVVVVVVVV"
  ];
  const treads = [
    ".DDDDDDDDDDDDD.",
    "DSDDSDDSDDSDDSD",
    "BSBBSBBSBBSBBSB",
    ".DDDDDDDDDDDDD."
  ];
  const barrel = [
    "UUNNNNLL",
    "NNVVVVND"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const y = Math.round(.81 * Math.sin(t * Math.PI / 6));
    paint(treads, 0, 10);
    const a = t * Math.PI / 10;
    for (let i = 0; i < 5; i++) {
      const x = 1 + i * 3;
      dot(x + Math.round(.75 * Math.cos(a)), 12 + Math.round(.75 * Math.sin(a)), "L");
    }
    for (let x = 1; x <= 13; x++) dot(x, 14, (x + Math.floor(t / 2)) % 2 ? "S" : "B");
    paint(hull, 0, 3 + y);
    wave(barrel, 9, 5 + y, i => -(i - 1) * .2 * pulse(t, 7, 23, 33, 51));
    return canvas;
  };
})();
return tank_8bit;
},
function(){
const harvester_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33c3b", G: "#ffbd32", D: "#403047", d: "#5bd4ff",
    n: "#bffbff", B: "#505069", P: "#ff9281", c: "#198fe5",
    a: "#192d61", E: "#c11c32", I: "#ffdc98", W: "#fffcf5",
    A: "#afc3e2", O: "#cf722e", C: "#dfefff"
  };
  const chassis = [
    ".....RRRRRG......",
    ".....DddDdn......",
    "BBBBBDndDdd......",
    "RPPPRDddDccD.....",
    "RRRRRDaDaacD.....",
    "EEEEEDDDDDDD.....",
    "RIIIRRRRRRRG.....",
    "ERRRDDDDRRRRR....",
    ".EDDDDDDDDRRRRR..",
    "............ERRRR"
  ];
  const large = [
    "..DDD..",
    ".DBBBD.",
    "DBRRRBD",
    "DBRWRBD",
    "DBRRRBD",
    ".DBBBD.",
    "..DDD.."
  ];
  const small = [
    ".DDD.",
    "DBABD",
    "DAAAD",
    "DBABD",
    ".DDD."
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
    const a = t * Math.PI / 12;
    paint(chassis, 0, 1);
    paint(small, 0, 11);
    paint(large, 5, 9);
    dot(1, 9, "E", 4, 2);
    for (const [x, y, r, angle] of [[2, 13, 1.7, a * 1.5], [8, 12, 2.5, a]]) {
      for (let i = 0; i < 6; i++) {
        const b = i * Math.PI / 3 + angle;
        dot(x + Math.round(r * Math.cos(b)), y + Math.round(r * Math.sin(b)), "A");
      }
    }
    paint([".OOO", "O...O", "O...O", "O...O", ".OOO"], 12, 5);
    for (let j = 0; j < 6; j++) {
      const b = j * Math.PI / 3 + a * .5;
      const x = 14 + Math.round(2.25 * Math.cos(b));
      const y = 7 + Math.round(2.25 * Math.sin(b));
      line(14, 7, x, y, "D");
      dot(x, y, "G");
    }
    line(11, 9, 14, 7, "R");
    dot(14, 7, "C");
    return canvas;
  };
})();
return harvester_8bit;
},
function(){
const sled_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#73322d", D: "#403047", M: "#7e1933", T: "#fab555",
    R: "#f53a49", O: "#dc7c30", J: "#ae4f2c", I: "#ffe896"
  };
  const back = [
    ".............H",
    "..DD......M..H",
    "..D.......M.HT",
    ".TTTTTTTTTTTH.",
    "HHHHHHHHHHHH.."
  ];
  const posts = [
    "RR......RR",
    "RR......RR",
    "R..RRR..RR",
    "R.R...RR.R",
    "RR......RR",
    "R........R"
  ];
  const seat = [
    "...OOOOOOOOOO",
    "..TTTTTTTTTT.",
    ".JJJJJJJJJJ..",
    "IIIIIIIIII...",
    "HHHHHHHHHH..."
  ];
  const runner = [
    "............TT",
    ".............T",
    ".............T",
    "............TO",
    "TTTTTTTTTTTTO.",
    "OOOOOOOOOOO..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const travel = pulse(t, 1, 21, 27, 55);
    const x = Math.round(1.45 * travel);
    const lift = pulse(t, 10, 18, 23, 33) - .31 * pulse(t, 32, 36, 37, 42);
    const rise = i => -.1 * Math.max(0, i - 5) * lift;
    wave(back, x + 2, 6, i => rise(i + 2));
    wave(posts, x + 2, 7, i => rise(i + 2));
    wave(seat, x, 3, i => rise(i) + .58 * Math.max(0, 1 - Math.abs(i - 5) / 9) * lift);
    wave(runner, x, 8, rise);
    return canvas;
  };
})();
return sled_8bit;
},
function(){
const chairlift_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#565576", S: "#8393b4", A: "#afc3e2", c: "#277ce6",
    b: "#1e489f", d: "#65cafe", a: "#1b305c", D: "#403047",
    C: "#dfefff"
  };
  const chair = [
    "....BBBBBB..",
    "....SAASSS..",
    "....AS......",
    "...AS.......",
    "..AS........",
    ".AS.........",
    "AS..........",
    "AS..........",
    "ccb.........",
    "cccb........",
    "cccb........",
    "cccb........",
    "cccb........",
    "ccbbddddddd.",
    ".bbbbbbbbbbb",
    "..aaaaaaaaa.",
    "..DDDDDDDD.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const swing = .096 * Math.sin(2 * a);
    const lift = pulse(t, 6, 24, 31, 52);
    bend(chair, 3, 0, j => -(j - 1) * swing);
    const x = 4 - Math.round(8 * swing);
    const y = 10 - Math.round(4.5 * swing);
    const angle = swing - .43 * lift;
    const u = x + Math.round(10 * Math.cos(angle));
    const v = y + Math.round(10 * Math.sin(angle));
    line(x, y, u, v, "D", 2);
    line(x, y, u, v, "B");
    dot(x, y, "C", 2);
    dot(u, v, "D", 2, 2);
    return canvas;
  };
})();
return chairlift_8bit;
},
function(){
const washboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#cb7634", T: "#e9a14a", J: "#9e512a", F: "#fff4c4",
    I: "#ffd687"
  };
  const handle = [
    ".OOOOOOOOOOO.",
    "TTTTJJJJJTTTO",
    "OTOJ.....JOTO",
    "OTTTOOOOOTTTO"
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
    const t = frame % 64;
    const tiltDown = pulse(t, 4, 25, 31, 55);
    const sy = 1 - .11 * tiltDown;
    const y = 17 - Math.round(17 * sy);
    paint(handle, 2, y);
    dot(2, y + 4, "O", 13, 13 - y);
    dot(3, y + 4, "T", 1, 12 - y);
    dot(13, y + 4, "T", 1, 12 - y);
    for (let v = 15; v >= y + 4; v--) dot(4, v, v % 2 ? "T" : "J", 9);
    dot(2, 16, "J", 13);
    for (let i = 0; i < 8; i++) {
      const k = Math.round(t / 3 - i);
      if (k < 0 || k > 6) continue;
      const v = Math.round(16 + (-11 + 1.38 * i) * sy);
      dot(5 + k, v, k === 3 ? "F" : "I", 2);
    }
    return canvas;
  };
})();
return washboard_8bit;
},
function(){
const ironingboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf5ff", d: "#87d9ff", W: "#fffcf5", c: "#539fe4",
    Z: "#206894", A: "#afc3e2", B: "#565576", S: "#8393b4",
    D: "#403047"
  };
  const top = [
    ".nnnnnnnnnnnddd..",
    "dWWWWWWnnnnnnndd.",
    "ddddddddddddddddd",
    "ccccccccccccccccc",
    ".ZZZZZZZZZZZZZZZ."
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
    const lower = pulse(t, 4, 26, 38, 65);
    const y = 6 + Math.round(lower * 2);
    const run = Math.round(Math.sqrt(12 ** 2 - (14 - y) ** 2) / 2);
    for (const side of [-1, 1]) {
      const x = run * side;
      line(7 + x, y, 7 - x, 13, side === 1 ? "A" : "B", 2);
      line(7 + x, y, 7 - x, 13, side === 1 ? "W" : "S");
      dot(6 - x, 14, "D", 4);
    }
    dot(7, Math.round((y + 13) / 2), "B", 2);
    paint(top, 0, y - 4);
    return canvas;
  };
})();
return ironingboard_8bit;
},
function(){
const windowblinds_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#b3c7df", B: "#59617b", W: "#fffdfa", C: "#deeaf5",
    T: "#ef9945", I: "#ffdc98"
  };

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
    const open = pulse(t, 3, 22, 33, 55);
    dot(0, 0, "A", 17);
    dot(0, 1, "B", 17);
    dot(3, 2, "B", 1, 14);
    dot(12, 2, "B", 1, 14);
    for (let i = 0; i < 7; i++) {
      const y = 2 + i * 2;
      dot(0, y, "W", 15);
      if (open <= .68) {
        dot(0, y + 1, open < .32 ? "A" : "C", 15);
        dot(3, y, "A");
        dot(12, y, "A");
      }
    }
    dot(0, 16, "B", 15);
    const drop = Math.round(2 * open);
    dot(16, 1, "B", 1, 12 + drop);
    dot(15, 12 + drop, "T", 2, 3);
    dot(15, 12 + drop, "I");
    return canvas;
  };
})();
return windowblinds_8bit;
},
function(){
const doorknob_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e39935", I: "#ffe991", J: "#a44e25", O: "#c37523",
    H: "#743525", Y: "#ffdd65", G: "#ffc346", K: "#321b25",
    W: "#fffcf5"
  };
  const plate = [
    "....TTTTT....",
    "..TIIIIIIIJ..",
    ".ITTOOOOOTTJ.",
    ".ITOJJJJJOTT.",
    "ITOJJHHHHHOOJ",
    "ITOJHHHHHHHOJ",
    "ITOJHHHHHHHOJ",
    "ITOJHHHHHHHOJ",
    "ITOJHHHHHHHOJ",
    "ITOJHHHHHHHOJ",
    "ITOJJHHHHHOOJ",
    ".TTOJJJJJOTT.",
    ".JTTOOOOOTTJ.",
    "..JTTTTTTTJ..",
    "....JJJJJ...."
  ];
  const knob = [
    "....YYYYY....",
    "..GYYYYYGGG..",
    ".GYYYYYIGGGG.",
    "GYYGGGITTTTTG",
    "GGGGGGITTTTTG",
    "OOOJJJGTTTTTO",
    "JJJJJJGTTTTTO",
    ".OTTTTGGTTTGO",
    "..OTTTTTGGGO.",
    "...JJJJJJJ..."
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
    const t = frame % 60;
    const twist = pulse(t, 4, 21, 31, 50);
    paint(plate, 0, 1);
    paint(knob, 4, 3);
    const x = Math.round(1.77 * Math.sin(1.15 * twist));
    const y = Math.round(1.77 * Math.cos(1.15 * twist));
    line(12 + x, 8 - y, 12 - x, 8 + y, "K");
    const dx = Math.round(1.4 * twist);
    paint([".WW", "W"], 7 + dx, 5 - Math.round(twist));
    return canvas;
  };
})();
return doorknob_8bit;
},
function(){
const powerstrip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeafa", S: "#8293b5", W: "#fffcf5", D: "#403047",
    A: "#b2c5e0", R: "#f53a49", P: "#ff837f", E: "#be1833",
    M: "#7e1933", o: "#ff6b22", Y: "#fff38b", G: "#ffbd32"
  };
  const cord = [
    "..CC.",
    ".CC..",
    "CC...",
    "C....",
    "C....",
    "CC...",
    ".CCCC",
    "..SSS"
  ];
  const strip = [
    "............WWW..",
    "..........WWWWWC.",
    "........WWWWDDDDC",
    "......WWWDWWDDDDC",
    "....WWWWWWDWCCCCA",
    "..WWWWDWWWCCCAAS.",
    ".WWWWWWDWCCAAS...",
    ".WWDWWWCCAAS.....",
    ".WWWDCCAAS.......",
    ".CCCAAAS.........",
    "..AAAS...........",
    "...S............."
  ];
  const off = [
    ".RRP",
    "RREM",
    "EM.."
  ];
  const on = [
    ".ooE",
    "YGoo",
    ".G.."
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
    const t = frame % 64;
    const push = pulse(t, 6, 16, 36, 46);
    paint(cord, 0, 3);
    paint(strip, 0, 3);
    paint(push > .55 ? on : off, 11, 4 + Math.round(push));
    if (t > 14 && t < 39) {
      const flash = pulse(t, 14, 18, 20, 25);
      if (flash > .58) spark(12, 6, "Y");
      else dot(12, 6, "Y");
    }
    return canvas;
  };
})();
return powerstrip_8bit;
}
]);
