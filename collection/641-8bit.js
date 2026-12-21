window.pixelBatch("641-8bit",[
function(){
const fieldmedic_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", U: "#4db349", N: "#237942", V: "#154336",
    L: "#adec55", H: "#733828", t: "#ffdab3", R: "#f43c49",
    W: "#fffefd", C: "#daeaff", E: "#bf1c39", J: "#aa5128",
    A: "#acbfe0"
  };
  const medic = [
    "....UUUUU....",
    "..ULLLUUUUN..",
    ".ULLUUUUWWUN.",
    ".UUUUUUUWWUN.",
    "NNNNNNNNNNNNN",
    "UUUUUUUUUUUUU",
    ".JJJNttttttt.",
    ".JttVNttttKt.",
    "..tttVNtttKt.",
    ".UUUUHttttt..",
    "UWWWUUHUUUU..",
    ".WWWUUUHUUU..",
    ".tttUUUUHUU..",
    "..HHHHHHHHH..",
    "..NVVVVVVVV..",
    "..JJJ..JJJ...",
    "..KKKK.KKKK.."
  ];
  const bag = [
    ".RRRRR.",
    "RRRWRRR",
    "RRWWWRR",
    "RRRWRRR",
    "ERRRRRE",
    ".EEEEE."
  ];
  const roll = [
    ".WWW",
    "WAAC",
    "ACA."
  ];
  const hand = [
    ".tt",
    "ttt",
    ".tt"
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
    const lift = pulse(t, 4, 16, 42, 51);
    const pull = pulse(t, 14, 25, 32, 44);
    const h = Math.round((1 - lift) * 3);
    const x = Math.round(4 * pull);
    paint(medic, 0, 0);
    if (lift > 0) {
      line(9, 10, 11 + x, 9 + h, "N", 2);
      dot(9, 9 + h, "C", 3 + x, 2);
      dot(9, 9 + h, "W", 3 + x);
      paint(roll, 5, 8 + h);
    }
    paint(bag, 5, 10);
    paint(hand, 10 + x - Math.round(1 - lift), 9 + h);
    return canvas;
  };
})();
return fieldmedic_8bit;
},
function(){
const flyingclog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", d: "#64ceff", c: "#258ee8", b: "#2a56ae",
    a: "#202e63", W: "#fffefd", Y: "#fff28a", T: "#ea9647",
    J: "#aa5128", G: "#ffbf2f", O: "#ca7026", I: "#ffdf9e",
    A: "#acbfe0", C: "#daeaff"
  };
  const eyes = [
    "..cc..ccc.",
    ".ddWcbddWc",
    "cdWKcbddKc",
    "bcKKbbccKa",
    ".bbbbaaaa.",
    "..aa..aa.."
  ];
  const clog = [
    "......JJGGJ....",
    "J....GGYYIGG..J",
    "TJJJJGGYYGGGJJG",
    "TGGGGGGOGGGGGGT",
    "JGGGGOOTTGGGGT.",
    "JTTGGGGGGGTTT..",
    "JJTTTTTTTTTJ...",
    ".JJ....JJJJ...."
  ];
  const heel = [
    "WC....",
    ".WWWC.",
    "..WWWC",
    "CCAAAW",
    ".WCCCC",
    "...CC."
  ];
  const toe = [
    "...WW",
    "..WWA",
    ".WCWW",
    "WWWA.",
    "AA..."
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
    const lift = pulse(t, 6, 16, 32, 44);
    const kick = pulse(t, 2, 6, 7, 13);
    const y = -Math.round(2 * lift);
    const beat = Math.sin(t * Math.PI / 4) * lift;
    turn(toe, 0, 4, -.45 * beat, 11, 9 + y);
    const look = 3 + y - Math.round(1.5 * kick + .54 * beat);
    dot(6, look + 5, "a", 1, 10 + y - look - 5);
    dot(9, look + 5, "a", 1, 10 + y - look - 5);
    paint(eyes, 3, look);
    turn(clog, 12, 6, .12 * kick, 14, 15 + y);
    turn(heel, 5, 4, .61 * beat, 6, 11 + y - Math.round(kick));
    return canvas;
  };
})();
return flyingclog_8bit;
},
function(){
const fiddlercrab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", I: "#ffdf9e", H: "#733828", J: "#aa5128",
    T: "#ea9647", F: "#fff2ce", R: "#f43c49", P: "#ff8980",
    E: "#bf1c39", W: "#fffefd", M: "#7e1933"
  };
  const feet = [
    "..TT...TTT...",
    ".TJT..THTJT..",
    "T.J.TJ.JT..T.",
    "H.H.H..H..H.H"
  ];
  const body = [
    "........II.",
    "...II..TKW.",
    "..TKW...KJ.",
    "...KH...IJ.",
    "...IJIIII..",
    "..TIFFIIIIJ",
    ".TIIIIIIIIJ",
    ".TTIPPMIIJ.",
    "..JTTTTTJ..",
    "....JJJ...."
  ];
  const small = [
    "R..R",
    "RP.R",
    ".RRE",
    "..E.",
    "..TT",
    "...J"
  ];
  const claw = [
    "...E...",
    "...RR..",
    ".R..RR.",
    "RP..WR.",
    "RW..PRR",
    "RRERRRR",
    "ERRRRRE",
    ".EPPRE.",
    "..EEM..",
    ".TTJ...",
    "TTJ...."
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
    const t = frame % 54;
    const wave = pulse(t, 6, 17, 31, 47);
    paint(feet, 1, 12);
    paint(body, 1, 4);
    turn(small, 3, 5, .26 * Math.sin(t * Math.PI / 6.75), 4, 12);
    turn(claw, 1, 10, .29 - .8 * wave, 10 + Math.round(2 * wave), 12 - Math.round(wave));
    return canvas;
  };
})();
return fiddlercrab_8bit;
},
function(){
const eyepatch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", K: "#251728", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a"
  };
  const patch = [
    "..BBBBBBBBBB..",
    ".BBDDDDDDDDDD.",
    "DBBDDCWWWCDDDD",
    "DDDDCWWWWWCDDD",
    "DDDCCKKCKKCCDD",
    "DDDDCKKCKKCDDD",
    ".DDDDCCKCCDDD.",
    ".DDCDCKCKCDCD.",
    "..DCCDCCCDCCD.",
    "...DDDDDDDD...",
    ".....DDD......"
  ];
  const clasp = [
    "GGGG",
    "YDDG",
    "YDDG",
    "GGGG"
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
    const latched = pulse(t, 5, 18, 51, 58);
    const arc = Math.round(35 + 26 * latched);
    for (let j = 0; j <= arc; j++) {
      const a = Math.PI + j * .055;
      const x = 8 + Math.round(Math.cos(a) * 7);
      const y = 6 + Math.round(Math.sin(a) * (3 + 3 * latched));
      dot(x, y, "D", 2, 2);
    }
    paint(patch, 1, 5);
    paint(clasp, 12 + Math.round(1 - latched), 5 - Math.round(3 * (1 - latched)));
    for (const [x, start] of [[6, 19], [9, 26], [6, 33], [9, 40]]) {
      if (t >= start && t < start + 7) {
        dot(x, 9, "R", 2, 2);
        dot(x + 1, 9, "W");
      }
    }
    return canvas;
  };
})();
return eyepatch_8bit;
},
function(){
const anmitsu_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", U: "#4db349", N: "#237942", M: "#7e1933",
    m: "#981859", j: "#482333", R: "#f43c49", C: "#daeaff",
    W: "#fffefd", A: "#acbfe0", c: "#258ee8", n: "#bcf4ff",
    d: "#64ceff", Q: "#0b5263", H: "#733828", T: "#ea9647"
  };
  const dish = [
    "........UUUU.....",
    ".......LLLUUU....",
    "...mmmULLLLUUU...",
    "..mMMMUUUUUUUU...",
    ".jMMMMNUUUUUNWW..",
    "WjjjMMjNNNNNRWWC.",
    "WWCWWWCCWWCRRRACW",
    ".QWCCAAWCCARMAWQ.",
    "..cnWWAAAAAAAnc..",
    "...ccnWWAAAncc...",
    "....QccdddccQ....",
    "......QQQQQ......"
  ];
  const syrup = [
    "HH...jj",
    "jHHTjj.",
    ".jjj..."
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
    const t = frame % 64;
    paint(dish, 0, 4);
    const coat = pulse(t, 9, 26, 48, 61);
    if (coat > 0) stretch(syrup, 0, 1, coat, 1, 3, 10);
    if (t < 32) {
      const x = 3 + Math.round(coat * 6);
      const y = Math.round(Math.min(1, t / 10) ** 2 * 9);
      const top = 1 + Math.max(0, t - 23);
      line(x, top, x, y, "j");
      dot(x, y, "H", 2);
    }
    if (t > 25 && t < 53) {
      const y = Math.min(13, 10 + Math.floor((t - 26) / 6));
      dot(6, 10, "j", 1, y - 9);
      dot(6, y, "H");
      dot(5, y - 1, "T");
    }
    return canvas;
  };
})();
return anmitsu_8bit;
},
function(){
const windsurf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#84e3ffcc", D: "#453049", R: "#f43c49", W: "#fffefd",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    d: "#64ceff", Q: "#0b5263"
  };
  const sail = [
    ".......RD...",
    "......RRDR..",
    ".....RADDR..",
    "....RWADAR..",
    "...RAAADRAR.",
    "..RRRRRDRRR.",
    "..RYYYYDYYR.",
    ".RAAWAADAAR.",
    ".RDDDDDDAAAR",
    "RAAAAAADAAAR",
    "RMMMMMADRMMM",
    "....RRRDR...",
    ".......D...."
  ];
  const board = [
    "..............G",
    "YYYYYYYYYYYYYGG",
    ".GGGGGGGGGGGGO.",
    "...OOOOOOOOO..."
  ];
  const foam = [
    "W.W..",
    "dWWWd",
    ".QddQ"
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
    const gust = pulse(t, 4, 17, 27, 42);
    const y = Math.round(.6 * Math.sin(t * Math.PI / 12));
    turn(sail, 7, 12, .23 * gust - .07, 9, 13 + y);
    paint(board, 2, 12 + y);
    const age = t % 12;
    paint(foam, 2 - Math.round(age * .17), 13 + y - Math.round(gust));
    if (age < 10) {
      const x = 3 - Math.round(age / 3);
      const v = 13 + y - Math.round(.06 * age * (10 - age));
      dot(x, v, "d");
      dot(x, v - 1, "W");
    }
    return canvas;
  };
})();
return windsurf_8bit;
},
function(){
const wisteria_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", J: "#aa5128", N: "#237942", L: "#adec55",
    H: "#733828", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    f: "#49266a", W: "#fffefd", u: "#ffcedc"
  };
  const vine = [
    "......LLL........",
    "..UN.NLLUU.....JH",
    ".ULLUN.UJNHHHHHU.",
    "NUUUUJHHH.NULUUN.",
    ".NUJHH....NUUUN..",
    "JHH.........NU..."
  ];
  const left = [
    "..gh..",
    ".hihi.",
    "hhiihg",
    "ghghhg",
    ".hfhg.",
    ".gihg.",
    ".ghh..",
    "..gf..",
    "..f..."
  ];
  const middle = [
    "..hh..",
    ".ihiih",
    "hWhiih",
    "ghhggh",
    ".ghihg",
    ".higfg",
    ".hhgh.",
    ".gfhg.",
    "..ih..",
    "..hg..",
    "..fg..",
    "..f..."
  ];
  const right = [
    "..gg..",
    ".hiih.",
    "gihhhg",
    "hghgh.",
    ".ighg.",
    ".ghhg.",
    "..fi..",
    "..gh..",
    "..f..."
  ];
  const petal = [
    "ui",
    ".h"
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    paint(vine, 0, 0);
    for (const [spray, x, y, phase] of [[left, 0, 5, .1], [right, 11, 3, 1.7], [middle, 5, 3, .85]]) {
      spray.forEach((row, j) => {
        const bend = Math.round(j * .14 * Math.sin(2 * a - j * .27 - phase));
        paint([row], x + bend, y + j);
      });
    }
    if (t > 27 && t < 59) {
      const age = t - 28;
      turn(petal, 0, 0, .2 * age, 13 + Math.round(1.6 * Math.sin(age * .33)), 9 + Math.round(age * .22));
    }
    return canvas;
  };
})();
return wisteria_8bit;
},
function(){
const notifier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", W: "#fffefd", A: "#acbfe0", C: "#daeaff",
    S: "#8893b6", B: "#59587b", b: "#2a56ae", c: "#258ee8",
    n: "#bcf4ff", d: "#64ceff", R: "#f43c49", P: "#ff8980",
    E: "#bf1c39"
  };
  const tray = [
    ".aaaaaaaaaaaaa.",
    "aaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaa",
    ".aaaaaaaaaaaaa."
  ];
  const back = [
    ".AAAAAAAAA.",
    "AWWWWWWWWWA",
    "AWWWWWWWWWA",
    "AWWWWWWWWWA",
    "AWWWWWWWWWA",
    "AWWWWWWWWWA",
    ".SSSSSSSSS."
  ];
  const card = [
    ".SSSSSSSSSS.",
    "AWWWWWWWWWWB",
    "WWWWWWWWWWWA",
    "WWAAAAAAAWWA",
    "WWWWWWWWWWWA",
    "WWCCCCCWWWWA",
    "WWWWWWWWWWWA",
    ".CCCCCCCCCC."
  ];
  const lip = [
    "ccccc......ccccc",
    "bbbbccccccccbbbb",
    "bbbbbbnnddbbbbbb",
    "bbbbbbbbbbbbbbbb",
    ".abbbbbbbbbbbba.",
    "..aaaaaaaaaaaa.."
  ];
  const badge = [
    "..RR..",
    ".RPPR.",
    "RPWRRR",
    "RRRRRE",
    ".RRRE.",
    "..EE.."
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
    const k = (frame + 26) % 60;
    const first = pulse(k, 4, 9, 10, 16);
    const second = pulse(k, 16, 21, 22, 28);
    const scale = pulse(k, 2, 8, 44, 51) * (.86 + .33 * (first + second));
    paint(tray, 0, 7);
    paint(back, 4, 3);
    paint(card, 1, 5 - Math.round(3 * pulse(k, 25, 36, 46, 57)));
    paint(lip, 0, 10);
    if (scale > 0) stretch(badge, 3, 3, scale, scale, 13, 4);
    return canvas;
  };
})();
return notifier_8bit;
},
function(){
const deflect_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", G: "#ffbf2f", W: "#fffefd", C: "#daeaff",
    S: "#8893b6", H: "#733828", J: "#aa5128", Y: "#fff28a",
    d: "#64ceff", c: "#258ee8", b: "#2a56ae"
  };
  const blade = [
    "............AW",
    "..........AWCS",
    ".........AWCCS",
    "........AWCCS.",
    ".......AWCCS..",
    "..G...AWCCS...",
    "..GY.AWCCS....",
    "...GGWCCS.....",
    "...GddGS......",
    "...JGdGG......",
    "..JJHGGYY.....",
    ".GGH...G......",
    "GGG...........",
    ".G............"
  ];
  const orb = [
    ".dd.",
    "dWdc",
    "cccb",
    ".bb."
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
    const parry = pulse(t, 11, 17, 20, 33);
    turn(blade, 5, 9, .19 - .47 * parry, 5, 11);
    if (t >= 4 && t <= 28) {
      const age = t - 17;
      const x = 10 + Math.round(Math.abs(age) * .39);
      const y = 8 - Math.round(Math.max(0, age) * .55);
      line(x, y, x + (age < 0 ? 1 : -2), y + (age < 0 ? 0 : 2), "d");
      paint(orb, x - 2, y - 2);
    }
    if (t >= 17 && t < 26) {
      const age = t - 17;
      for (const [u, v] of [[2, 1], [-1, -1], [0, -2], [1, 2], [-2, 0]]) {
        const x = 9 + Math.round(age * u * .32);
        const y = 8 + Math.round(age * v * .32);
        dot(x, y, "G", 1, age < 4 ? 2 : 1);
        if (age < 4) dot(x, y, "W");
      }
      if (age <= 4) spark(9, 8);
    }
    return canvas;
  };
})();
return deflect_8bit;
},
function(){
const filesort_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", c: "#258ee8", b: "#2a56ae", d: "#64ceff",
    a: "#202e63", G: "#ffbf2f", O: "#ca7026", Y: "#fff28a",
    R: "#f43c49", P: "#ff8980", E: "#bf1c39", U: "#4db349",
    L: "#adec55", N: "#237942"
  };
  const arrow = [
    "..L..",
    "..U..",
    "..U..",
    "..U..",
    "..U..",
    "..U..",
    "LLULL",
    ".UUU.",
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function file(x, y, h, ink, edge, light, mark) {
    dot(x, y, edge, 2);
    dot(x, y + 1, ink, 4, h - 1);
    dot(x + 3, y + 1, edge, 1, h - 1);
    dot(x, y + 1, "W", 2);
    dot(x, y + 2, light, 1, h - 4);
    dot(x + 1, y + h - 2, mark, 2);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const first = pulse(t, 4, 17, 45, 56);
    const second = pulse(t, 17, 30, 41, 47);
    const shift = Math.round(4 * first);
    const lift = Math.round(1.6 * Math.sin(first * Math.PI));
    const pass = Math.round(4 * second);
    const rise = Math.round(2 * Math.sin(second * Math.PI));
    file(shift + pass, 2 - lift - rise, 13, "c", "b", "d", "a");
    file(8 - pass, 5 + rise, 10, "G", "O", "Y", "O");
    file(4 - shift, 8 + lift, 7, "R", "E", "P", "E");
    paint(arrow, 12, 4 + Math.round(pulse(t, 3, 24, 35, 46)));
    return canvas;
  };
})();
return filesort_8bit;
}
]);
