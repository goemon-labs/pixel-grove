window.pixelBatch("671-8bit",[
function(){
const boxer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", t: "#ffdab3", W: "#fffefd", s: "#f39964",
    a: "#202e63", b: "#2a56ae", d: "#64ceff", c: "#258ee8",
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", M: "#7e1933",
    B: "#59587b", D: "#453049"
  };
  const feet = [
    ".tt....tt.",
    ".tt....tt.",
    ".BB...BBB.",
    "DBB...DBBB",
    "DDD...DDDD"
  ];
  const body = [
    "...cccccc..",
    "..cdddcccb.",
    ".ccbbbbbbbb",
    ".ccccWWcccb",
    "cbbbaaaaaaa",
    "ccbattttttt",
    "ccbatttKttt",
    ".bbatttKttt",
    "..bcccccct.",
    "..tWWWWWW..",
    "..tWWWWWWW.",
    "..bRRbbbbRb",
    "..aRRbbbbRb"
  ];
  const guard = [
    ".PRR.",
    "PWRRR",
    "RRRRE",
    "RRRRE",
    ".REEE",
    "..MW."
  ];
  const fist = [
    ".PRR.",
    "PWRRE",
    "RRRRE",
    "RRREE",
    ".MW.."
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
    const t = frame % 48;
    const punch = pulse(t % 24, 5, 9, 10, 16);
    const y = 1 + Math.round(.65 * Math.sin(t * Math.PI / 6));
    const lean = Math.round(punch);
    paint(feet, 2, 12);
    paint(body, 1 + lean, y);
    const x = Math.round((t < 24 ? 2 : 3) * punch);
    const v = y - Math.round(punch * 2);
    line(9 + lean, 9 + y, 10 + x, 8 + v, "s", 2);
    paint(fist, 9 + x, 6 + v);
    paint(guard, lean + Math.round(punch), 6 + y + Math.round(punch));
    return canvas;
  };
})();
return boxer_8bit;
},
function(){
const frostpuff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    S: "#8893b6", W: "#fffefd", n: "#bcf4ff", A: "#acbfe0",
    p: "#ff90b5", b: "#2a56ae", d: "#64ceff"
  };
  const feet = [
    ".BB.....BB.",
    ".BB.....BB.",
    "DDD.....DDD",
    "DD.......DD"
  ];
  const ears = [
    "KKK.........KD",
    "KBBK......DSSD",
    ".KBBK....DSSD.",
    "..KKK....DDD.."
  ];
  const fluff = [
    ".....C..C......",
    "...CCWWWWCC....",
    ".CCWWWWWWWWC...",
    ".CWWWWWWWWWWC..",
    "WWWWWWWWWWWWWW.",
    "CWWWWWWWWWWWWWC",
    ".CCWWnnnnWnnnn.",
    ".CCCnnpnnWDnpn.",
    "CCCCCCnnnnnnnC.",
    ".ACCCCCCCCCCCA.",
    "...AAACCCAAA...",
    ".....A..A......"
  ];
  const veil = [
    ".WWWCCWWW.",
    "CWCCWWCCW.",
    "CCCCCCCCCA",
    ".SSSSSSSA."
  ];
  const flakes = [
    ".d.....nn..",
    "dWb......db",
    ".b........."
  ];
  const eyes = [
    "KW..KW",
    "KK..KK"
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
    const shake = pulse(t, 5, 10, 24, 30);
    const x = Math.round(Math.sin(t * 2.2) * shake);
    const show = pulse(t, 13, 24, 47, 58);
    paint(feet, 3, 13);
    paint(ears, 1 - x, 1 + Math.abs(x));
    paint(fluff, 1 + x, 3);
    paint(eyes, 8 + x, 8);
    paint(veil, 6 + x, 6 - Math.round(3 * show));
    if (t < 27 || t > 54) paint(flakes, 3 - x, 3);
    for (const [start, side] of [[10, -1], [14, 1], [19, -1], [23, 1]]) {
      const age = t - start;
      if (age < 0 || age >= 19) continue;
      const u = 8 + side * Math.round(4 + 4 * Math.sin(age * .11));
      const v = 5 + Math.round(age * .04 * (age - 5));
      dot(u, v, "d");
      dot(u, v - 1, "W");
    }
    return canvas;
  };
})();
return frostpuff_8bit;
},
function(){
const zebra_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", C: "#daeaff", A: "#acbfe0",
    B: "#59587b", D: "#453049", V: "#154336", U: "#4db349",
    L: "#adec55", N: "#237942"
  };
  const torso = [
    "..WWKWWK.......",
    ".WKKWKKWWK.....",
    "CWKKWKKWKKW....",
    "CWWKWWKWWKW....",
    ".CWKKWKKCCW....",
    "..CCKCCCKC.....",
    "..BAA..BAA.....",
    "..K.D..K.D...U.",
    "..C.A..C.A..ULU",
    "..K.K..K.K.VUUV"
  ];
  const head = [
    "...KK..K...",
    "..KKWWKWA..",
    "..KKKWWWAW.",
    ".KKWKKWWKW.",
    ".KKWWWKWWWC",
    "KKKWKWWWBBB",
    "KWWKKWKABBD",
    ".KKWWKK.BBB",
    "..KKW......"
  ];
  const tail = [
    "..D",
    ".D.",
    ".D.",
    "D..",
    "KK.",
    "KB.",
    "B.."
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
    const dip = pulse(t, 5, 24, 36, 54);
    const chew = Math.sin(t * Math.PI / 3) * pulse(t, 32, 36, 61, 68);
    const a = 1.04 * dip + .04 * chew;
    turn(tail, 2, 0, .25 * Math.sin(t * Math.PI / 12), 3, 8);
    paint(torso, 2, 6);
    turn(head, 4, 7, a, 8, 8);
    if (t > 28 && t < 66) {
      const x = 8 + Math.round(6 * Math.cos(a) + Math.sin(a));
      const y = 8 + Math.round(6 * Math.sin(a) - Math.cos(a));
      const len = Math.max(1, Math.round((66 - t) / 15));
      line(x, y, x, y + len, "N");
      line(x, y, x + 1, y + len, "L");
    }
    return canvas;
  };
})();
return zebra_8bit;
},
function(){
const armillary_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", W: "#fffefd",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    U: "#4db349", L: "#adec55", F: "#fff2ce"
  };
  const orbit = [
    "..........GG...",
    ".....OOOOOGG...",
    "...OO....GOO...",
    "..O.....G...O..",
    ".O.....G.....O.",
    ".O....G......O.",
    "O....G........O",
    "O...G.........O",
    "O..G..........O",
    "O.G...........O",
    ".O...........O.",
    ".O...........O.",
    "..O.........O..",
    "...OO.....OO...",
    "....GOOOOO.....",
    "..GG...........",
    "..G............"
  ];
  const world = [
    "..ddd..",
    ".dnUUc.",
    "dUULUcc",
    "ccUUccd",
    "bccdcLU",
    ".bccUc.",
    "..bbb.."
  ];
  const sun = [
    ".G.",
    "GFG",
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    function position(angle, tilt) {
      const x = 7 * Math.cos(angle), y = 2.5 * Math.sin(angle);
      return [8 + Math.round(x * Math.cos(tilt) - y * Math.sin(tilt)),
              8 + Math.round(x * Math.sin(tilt) + y * Math.cos(tilt))];
    }
    function circles(front) {
      for (const tilt of [-.53, 1.05]) {
        for (let i = 0; i <= 40; i++) {
          const [x, y] = position((front ? 1 : -1) * i * Math.PI / 40, tilt);
          dot(x, y, front ? "G" : "Y");
        }
      }
    }
    const [x, y] = position(a, -.53);
    paint(orbit, 1, 0);
    circles(false);
    if (Math.sin(a) < 0) paint(sun, x - 1, y - 1);
    paint(world, 5, 5);
    circles(true);
    if (Math.sin(a) >= 0) {
      paint(sun, x - 1, y - 1);
      if (t > 12 && t < 24) spark(x - 1, y - 1);
    }
    return canvas;
  };
})();
return armillary_8bit;
},
function(){
const oden_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", T: "#ea9647", O: "#ca7026", I: "#ffdf9e",
    F: "#fff2ce", W: "#fffefd", Y: "#fff28a", G: "#ffbf2f",
    S: "#8893b6", B: "#59587b", J: "#aa5128"
  };
  const pan = [
    "..HHHHHHHHHHHHH..",
    ".TOTIITTHTIFFOTT.",
    ".TIFFFIYHWFGOFIT.",
    ".TFFWWFIHFFGOFIT.",
    ".TOIIIOTHOOFFOTT.",
    ".TOOSSTTHITTTTOT.",
    "TOOSSSSBHOOOOOOOT",
    "TOSSSSBBHTOOOOTOT",
    "THHHHHHHHHHHHHHHT",
    "TIIIIIIIIIIIIIIIT",
    "JOGGOOOOOOOOOGGOJ",
    ".HHHHHHHHHHHHHHH."
  ];
  const skewer = [
    "......I",
    ".....I.",
    "...ITO.",
    "..IFHH.",
    "..JOIT.",
    "..TFF..",
    ".JOO...",
    "TFI....",
    ".I....."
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
    const t = frame % 64;
    const lift = pulse(t, 6, 23, 37, 56);
    const y = -Math.round(4 * lift);
    paint(pan, 0, 5);
    turn(skewer, 3, 4, .18 * lift, 11 + Math.round(lift), 8 + y);
    for (const start of [22, 32]) {
      const age = t - start;
      if (age < 0 || age > 9) continue;
      const v = 8 + Math.round(age * age * .04);
      dot(10, v, "J");
      dot(10, v - 1, "Y");
    }
    return canvas;
  };
})();
return oden_8bit;
},
function(){
const pipeorgan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", W: "#fffefd", H: "#733828", J: "#aa5128",
    T: "#ea9647", G: "#ffbf2f", O: "#ca7026", Y: "#fff28a",
    A: "#acbfe0", C: "#daeaff", S: "#8893b6"
  };
  const caseArt = [
    ".......JJJ.......",
    ".....JJTTTJJ.....",
    "...JJTTTTTTTJJ...",
    "GGTTOOOOOOOOOTTGG",
    "HJTTTTTTTTTTTTTJH",
    "HJTTTTTTTTTTTTTJH",
    "HJTTTTTTTTTTTTTJH",
    "HJTTTTTTTTTTTTTJH",
    "HJTTTTTTTTTTTTTJH",
    "HJTTTTTTTTTTTTTJH",
    "GGYYYYYYYYYYYYYGG",
    "HOOOOOOOOOOOOOOOH",
    "HDDDDDDDDDDDDDDDH",
    "HDDDDDDDDDDDDDDDH",
    "HDDDDDDDDDDDDDDDH",
    "HOOOOOOOOOOOOOOOH",
    ".HHHHHHHHHHHHHHH."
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
    const tune = [0, 2, 4, 6, 5, 3, 1, 2];
    const note = tune[Math.floor(t / 8)];
    const held = pulse(t % 8, 0, 2, 5, 7);
    paint(caseArt, 0, 0);
    for (let i = 0; i < 7; i++) {
      const x = 2 + i * 2;
      const y = Math.abs(i - 3) * 2;
      dot(x, y, "A", 1, 9 - y);
      dot(x + 1, y, "S", 1, 10 - y);
      dot(x, y, "C");
      dot(x, 9, "D");
      dot(x, 12 + (note === i ? Math.round(held) : 0), "W", 2, 3);
      if (i === note && held > .1) {
        dot(x, 8, "G", 2, 2);
        dot(x, 9, "Y", 2);
        if (held === 1) spark(x, 9);
      }
    }
    for (const i of [0, 1, 3, 4, 5]) dot(3 + i * 2, 12, "D", 1, 2);
    return canvas;
  };
})();
return pipeorgan_8bit;
},
function(){
const moonlake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", c: "#258ee8", h: "#9c6cfa",
    g: "#7241b1", f: "#49266a", G: "#ffbf2f", Y: "#fff28a",
    T: "#ea9647", W: "#fffefd", F: "#fff2ce", i: "#cbb7ff"
  };
  const lake = [
    ".......GGG.......",
    "......GFFYG......",
    ".....GFFFYYG.....",
    ".....GFFYYYG.i...",
    "....hGYYYYYGigf..",
    "...hhgGYYYGigggf.",
    "..hhgggGGGiggggf.",
    ".hggggggfigggggaa",
    ".aaaaaaaafaaaaaaa",
    "abbccccbbbbbbaaaa",
    "bbbbbbbbbbbbbbbbb",
    "baaaaaaaaaaaabbbb",
    "baaaabbbbaaaaaaab",
    ".bbaaaaaaaacccba.",
    "..bbbaaaaaaaabb..",
    "....bbccccbb....."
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
    paint(lake, 0, 0);
    const a = t * Math.PI / 36;
    for (let row = 0; row < 8; row += 2) {
      const swing = .7 * Math.sin(2 * a + row * 1.3);
      const length = Math.round((5.5 - row * .52) * (.83 + .25 * Math.cos(4 * a + row)));
      const x = Math.round(8.5 - length / 2 + swing);
      const y = 9 + row;
      if (!length) continue;
      dot(x, y, row < 4 ? "G" : "T", length);
      if (row < 6) dot(x + 1, y, "Y", Math.max(1, length - 2));
      const gap = (t + 5 * row) % 13;
      if (gap < length - 1) dot(x + gap, y, row < 3 ? "b" : "a");
    }
    if (t > 8 && t < 17) spark(6, 10);
    if (t > 40 && t < 50) spark(10, 13);
    return canvas;
  };
})();
return moonlake_8bit;
},
function(){
const alarmclock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", M: "#7e1933", E: "#bf1c39",
    P: "#ff8980", G: "#ffbf2f"
  };
  const dial = [
    ".....AAAAA....",
    "....RRRRRRR...",
    "...RRWWBWWRR..",
    "..RWWWWWWRWWR.",
    ".RRWWWWWWWWWRR",
    ".RWWWWWWWWWWWR",
    ".RBWWWWWWWWWBR",
    ".RWWWWWWWWWWWR",
    ".ERWWWWWWWWWRE",
    "..EWWWWWWWWWE.",
    "...EEWWBWWEE..",
    "...ACEEEEECA..",
    "..AC.......CA.",
    "..B.........B."
  ];
  const left = [
    "..RRR.",
    ".RWPRR",
    "RPRRRE",
    "RREE..",
    "ME...."
  ];
  const right = [
    ".RRR..",
    "RRWPR.",
    "ERRRPR",
    "..EERR",
    "....EM"
  ];
  const hammer = [
    "AAA",
    ".B.",
    ".B.",
    ".B."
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
    const onset = pulse(t, 2, 24, 51, 63);
    const dir = t >= 24 && t < 51 ? Math.sin(t * Math.PI / 2) : 0;
    paint(dial, 1, 3);
    turn(left, 3, 3, .17 * dir, 4, 4);
    turn(right, 2, 3, -.17 * dir, 12, 4);
    turn(hammer, 1, 3, dir * .59, 8, 3);
    line(8, 9, 8, 5, "B");
    const angle = -.99 + onset * 1.52;
    line(8, 9, 8 + Math.round(3 * Math.sin(angle)), 9 - Math.round(3 * Math.cos(angle)), "K");
    dot(8, 9, "G");
    dot(7, 8, "W");
    return canvas;
  };
})();
return alarmclock_8bit;
},
function(){
const digspot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", L: "#adec55", V: "#154336", U: "#4db349",
    O: "#ca7026", J: "#aa5128", H: "#733828", T: "#ea9647",
    E: "#bf1c39", G: "#ffbf2f", W: "#fffefd", A: "#acbfe0",
    C: "#daeaff", S: "#8893b6"
  };
  const hill = [
    "...U.....U..U....",
    ".ULUUUVUUUULUVU..",
    "..UULUUUUUVVUU...",
    "..LLLUUUUUUUUVV..",
    ".VVVVUUVVUUVVVUU.",
    "VJTOOOOOTOOTOOTOV",
    "HJJOOOOTOOTOJOOJH",
    ".HJJJJJJJJJJJJJH.",
    "...HHHHHHHHHHH..."
  ];
  const cross = [
    "R....R",
    "RR..RR",
    ".RRRR.",
    "..RRR.",
    ".RR.RR",
    "RR...R"
  ];
  const box = [
    ".GGGGGGG.",
    "GWRRRRREG",
    "GREEREREG",
    "GGGHHHGGG",
    "HHRHGHREH",
    "HHHHHHHHH"
  ];
  const spade = [
    ".......RRR",
    "......R..R",
    "......RTRR",
    ".....TT...",
    "....TT....",
    "..SCT.....",
    ".AWCAS....",
    "CWWCAS....",
    "CCAAS.....",
    "SSS......."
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
    const scoop = pulse(t, 12, 25, 41, 55);
    const dig = pulse(t, 3, 12, 14, 24);
    paint(hill, 0, 8);
    if (scoop > 0) stretch(box, 4, 4, 1, scoop, 8, 14);
    paint(cross, 2 - Math.round(scoop), 5);
    turn(spade, 8, 2, -.44 * scoop, 14, 4 + Math.round(2 * dig - 2 * scoop));
    if (t > 16 && t < 32) {
      const age = t - 17;
      const x = 9 + Math.round(age * .31), y = 11 - Math.round(.08 * age * (14 - age));
      dot(x, y, "H", 2);
      dot(x, y - 1, "O", 2);
      dot(x + 2, y + 1, "J");
    }
    if (t > 26 && t < 37) spark(7, 11);
    return canvas;
  };
})();
return digspot_8bit;
},
function(){
const rotatephoto_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", W: "#fffefd",
    n: "#bcf4ff", G: "#ffbf2f", Y: "#fff28a", L: "#adec55",
    N: "#237942", U: "#4db349", O: "#ca7026"
  };
  const scene = [
    ".bbbbbbb.",
    "cdddddddc",
    "cdddddddc",
    "cnnnnnnnc",
    "cnGGGnnnc",
    "cGYYYGnWc",
    "cGYYYGWWc",
    "cUUGGWLLc",
    "cUUULLNNc",
    "cUULLNNNc",
    "cULNNNNNc",
    "cUUUUUUUc",
    ".bbbbbbb."
  ];
  const arrow = [
    ".GGGG.....",
    "GYYGGGG...",
    ".....OGO..",
    "......OG..",
    "....G.GG.G",
    ".....GGGG.",
    "......GG..",
    ".......G.."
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
    const angle = pulse(t, 7, 29, 47, 60);
    const eased = angle * angle * (3 - 2 * angle);
    turn(scene, 4, 6, Math.PI / 2 * eased, 7, 9);
    paint(arrow, 7, Math.round(Math.sin(Math.PI * angle)));
    if (t >= 29 && t <= 38) spark(10, 3);
    return canvas;
  };
})();
return rotatephoto_8bit;
}
]);
