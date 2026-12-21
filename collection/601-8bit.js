window.pixelBatch("601-8bit",[
function(){
const pitcher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", t: "#ffdab3", j: "#482333",
    R: "#f43c49", K: "#251728", E: "#bf1c39", O: "#ca7026",
    H: "#733828"
  };
  const player = [
    "...R......",
    ".WWWWW....",
    "WWWWWWW...",
    "WWWARRRRRR",
    ".jjjtttt..",
    ".jjtttKt..",
    "..jtttKtt.",
    "...ttttt..",
    ".AWWRRW...",
    "AAWWRWW...",
    "..WWRWW...",
    "..EEEE...."
  ];
  const glove = [
    "..O.O.",
    ".OOOOH",
    "WOOOHH",
    ".AOHH."
  ];
  const ball = [
    ".W.",
    "RWW",
    ".W."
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
    const t = frame % 54;
    const knee = pulse(t, 4, 13, 17, 24);
    const pitch = pulse(t, 17, 24, 32, 47);
    const x = 3 + Math.round(1.4 * pitch - knee);
    const y = 1 + Math.round(pitch - knee);
    line(5 + Math.round(pitch), 11, 4, 14, "A", 2);
    dot(4, 15, "R", 2);
    dot(4, 16, "E", 3);
    const kx = 8 + Math.round(2 * pitch + knee);
    const ky = 13 - Math.round(4 * knee);
    line(7 + Math.round(pitch), 11, kx, ky, "W", 2);
    const toe = kx + 1 + Math.round(pitch - 2 * knee);
    line(kx, ky, toe, ky + 2, "A", 2);
    dot(toe, ky + 2, "R", 2);
    dot(toe, ky + 3, "E", 3);
    paint(player, x, y);
    paint(glove, x + 6 - Math.round(4 * pitch + 2 * knee), y + 7 + Math.round(pitch - .4 * knee));
    const cock = pulse(t, 3, 13, 19, 23);
    const cast = pulse(t, 18, 23, 26, 44);
    const u = 2 + Math.round(11 * cast - cock);
    const v = 11 - Math.round(5 * cock + 3 * cast - pitch);
    line(x + 1, y + 8, u, v, "R", 2);
    dot(x + 1, y + 8, "W", 2, 2);
    dot(u, v, "t", 2, 2);
    if (t < 23 || t >= 47) paint(ball, u - 1, v - 2);
    else if (t < 27) paint(ball, 12 + Math.round((t - 23) * .7), 6 - (t - 23));
    return canvas;
  };
})();
return pitcher_8bit;
},
function(){
const puffcastle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", A: "#acbfe0", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", G: "#ffbf2f",
    X: "#3bd7bf", Z: "#10959a", R: "#f43c49", p: "#ff90b5",
    K: "#251728"
  };
  const city = [
    "....d....",
    "...ddd...",
    ".d.ccc.d.",
    "dddAaAddd",
    "cccAAAccc",
    "AaAAGAaAA",
    "AAAAaAAAA"
  ];
  const whale = [
    ".....WWWWW...",
    "...WWWCCWWW..",
    "..WWWWWWWWWW.",
    ".CWWWWWWWWKWW",
    "CWWWWWWWWWKWW",
    ".CCWWWWWWpWWC",
    "..CCCCWWWWKC.",
    "....ACCCCCA.."
  ];
  const tail = [
    "WW...WW",
    "CWW.WWC",
    ".CWWWC.",
    "..CCW..",
    "...CCC."
  ];
  const fin = [
    "..CCW",
    ".CWWC",
    "AAC.."
  ];
  const crown = [
    "G.G.G",
    "GGRGG",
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
    const a = t * Math.PI / 30;
    const y = 1 + Math.round(.65 * Math.sin(a));
    const spout = pulse(t, 6, 18, 36, 50);
    const h = Math.round(3 * spout);
    turn(tail, 4, 4, .32 * Math.sin(a * 2), 5, 11 + y);
    paint(city, 3, y);
    paint(whale, 4, 6 + y);
    turn(fin, 4, 0, -.22 * Math.sin(2 * a + .5), 10, 11 + y);
    if (h) {
      dot(13, 6 + y - h, "X", 1, h + 1);
      dot(12, 6 + y - h, "Z", 3);
      dot(15, 7 + y - h, "n");
      dot(11, 7 + y - h, "n");
    }
    paint(crown, 11, 4 + y - h - Math.round(pulse(t, 17, 20, 22, 27)));
    if (t > 18 && t < 39) {
      const v = y + 4 + Math.round((t - 19) * .16);
      dot(16, v, "c", 1, 2);
      dot(16, v, "n");
      if (t < 26) spark(12, y + 1);
    }
    return canvas;
  };
})();
return puffcastle_8bit;
},
function(){
const alligator_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", L: "#adec55", U: "#4db349", W: "#fffefd",
    N: "#237942", V: "#154336", Y: "#fff28a", p: "#ff90b5",
    M: "#7e1933", P: "#ff8980"
  };
  const gator = [
    ".......V....",
    ".....V.NV...",
    "U..V.NNNNU..",
    "LU.NNNUUUU..",
    ".LLLLUUUUUU.",
    ".ULLUUUUYYYY",
    "...UUULLYULL",
    "....NLLL.NLL",
    ".....UWW..UW"
  ];
  const jaw = [
    "..LL.........",
    ".LLLL.LL.....",
    ".ULLUULL..UL.",
    ".UUULLLLLLVLU",
    "UUPUUUUUUUUUU",
    ".UUUNNNNNNNN.",
    "..UU........."
  ];
  const lower = [
    "...W..W.W",
    ".MMMppppM",
    "UYYYYYYY.",
    ".NNNNNN.."
  ];
  const eyes = [
    ".K..K",
    ".K..K"
  ];
  const lids = [
    "VV..V"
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
    const open = pulse(t, 11, 24, 38, 54);
    const hinge = -.67 * open;
    paint(gator, 0, 6);
    turn(lower, 1, 1, .13 * open, 8, 10);
    turn(jaw, 3, 5, hinge, 7, 10);
    for (const tooth of [3, 6]) {
      const x = 7 + Math.round(tooth * Math.cos(hinge) - Math.sin(hinge));
      const y = 10 + Math.round(tooth * Math.sin(hinge) + Math.cos(hinge));
      dot(x, y, "W", 1, 1 + Math.round(open));
    }
    if (t < 6 || t > 54) turn(lids, 1, 3, hinge, 7, 10);
    else turn(eyes, 1, 4, hinge, 7, 10);
    return canvas;
  };
})();
return alligator_8bit;
},
function(){
const tonfa_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", W: "#fffefd", c: "#258ee8",
    b: "#2a56ae", d: "#64ceff", G: "#ffbf2f", O: "#ca7026",
    Y: "#fff28a"
  };
  const club = [
    "..........c...",
    ".........cdc..",
    "........Gbcdc.",
    ".......DBGbccc",
    "......DBBDGbc.",
    ".....DBBDDDG..",
    "....DBBGGDD...",
    "...DBBGWdGD...",
    "..DBBDDGGO....",
    ".GBBDDD.OGG...",
    "dcGDDD...OGG..",
    "cdcbD.....GYG.",
    ".bccb.....GGG.",
    "..bc.......O..",
    "...b.........."
  ];
  const bolt = [
    "..........Y",
    ".........YG",
    "....G...YG.",
    "....YYGYG..",
    "....GYYG...",
    "....Y......",
    "...GY......",
    ".GGGY......",
    ".YWGY......",
    ".G..G......",
    "Y.........."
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
    const t = frame % 48;
    const spin = pulse(t, 18, 32, 48, 49);
    turn(club, 7, 7, spin * Math.PI * 2, 8, 8);
    if ((t <= 14 || t > 42) && t !== 5 && t !== 11) {
      paint(bolt, 2 + t % 3 - 1, 2 + t % 2);
      if (t % 4 > 0) spark(12, 3);
      else dot(12, 3, "W");
      spark(3, 12, "Y");
    } else if (t > 32 && t < 40) spark(8, 8);
    return canvas;
  };
})();
return tonfa_8bit;
},
function(){
const kakuni_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", I: "#ffdf9e", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", L: "#adec55", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf"
  };
  const bowl = [
    "...WWWWWWWWWW...",
    ".WWHHHHHHHHHHWW.",
    "WCHHHHHHHHHHHHCW",
    "XWWHHHHHHHHHHWWX",
    "ZXXWWWWWWWWWWXXZ",
    ".ZZZXXXXXXXXZZZ.",
    "..ZWWWWWWWWWWZ..",
    "...QZZZZZZZZQ...",
    ".....QQQQQQ....."
  ];
  const braise = [
    "......OOO..",
    "..OOOJJJJJJ",
    ".OJJJJJJJHI",
    ".JJJIIFIIHH",
    ".HIIIOHHHH.",
    ".HHHHJJHJH.",
    "..HHHHH...."
  ];
  const front = [
    ".........OO..",
    "..Y....OOJJJJ",
    ".YGG.JJJJJJHH",
    "GGGG.JJIIIFII",
    ".OOO.HHHJJJHH",
    "......HHHHH.."
  ];
  const onion = [
    "..W..W..",
    "W..FW..L",
    ".LWWFLW.",
    "..W.F..W"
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
    const t = frame % 54;
    const jiggle = Math.sin(t * .73) * pulse(t, 0, 6, 13, 26);
    paint(bowl, 0, 7);
    braise.forEach((row, j) => {
      const y = 2 + j - Math.round((6 - j) * .14 * jiggle);
      paint([row], 1, y);
      if (j < 6) paint([row], 1, y + 1);
    });
    paint(onion, 4 + Math.round(.65 * jiggle), 1 - Math.round(jiggle));
    front.forEach((row, j) => paint([row], 1 + Math.round((5 - j) * .23 * jiggle), 5 + j));
    if (t >= 19 && t < 42) {
      const y = 7 + Math.round(Math.min(1, (t - 19) / 17) ** 2 * 4);
      if (t < 35) dot(11, 7, "H", 1, y - 6);
      dot(11, y, "j", 1, t > 38 ? 1 : 2);
      dot(11, y - 1, "O");
    }
    if (t >= 7 && t <= 13) spark(8, 6);
    return canvas;
  };
})();
return kakuni_8bit;
},
function(){
const taxi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", U: "#4db349", V: "#154336", L: "#adec55",
    a: "#202e63", W: "#fffefd", A: "#acbfe0", d: "#64ceff",
    n: "#bcf4ff", G: "#ffbf2f", Y: "#fff28a", R: "#f43c49"
  };
  const car = [
    ".....GGG........",
    "....ULLLLU......",
    "...UDDDVadU.....",
    "..UDDDDVdndU....",
    "..LDDDDVddddU...",
    ".RLDDDDVLLLLLLL.",
    "RLLDDDDVLVVLLLYY",
    "WWWDDDDWWWWWWWWW",
    ".DDDUUUUUUUDDDU.",
    ".DAD.......DAD..",
    ".DDD.......DDD.."
  ];
  const door = [
    "..UL",
    ".Udd",
    "Udnd",
    "Uaaa",
    "VLLL",
    "VLVL",
    "WWWW",
    "UUUU"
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
    const x = Math.round(pulse(t, 4, 12, 15, 19));
    const open = pulse(t, 19, 29, 43, 52);
    const y = 3 + ((t < 10 || t > 55) && t % 4 === 0 ? 1 : 0);
    paint(car, x, y);
    if (t >= 12 && t < 54) {
      dot(x + 5, y, "Y", 3);
      if (t < 20) spark(6 + x, y);
    }
    door.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const swing = (3 - i) * open;
        dot(3 + x + i + Math.round(swing * .25), y + 1 + j + Math.round(swing * .58), row[i]);
      }
    });
    return canvas;
  };
})();
return taxi_8bit;
},
function(){
const physalis_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", V: "#154336", o: "#ff6b22",
    G: "#ffbf2f", J: "#aa5128", R: "#f43c49", Y: "#fff28a",
    E: "#bf1c39", W: "#fffefd"
  };
  const vine = [
    "..UU.......UUUUU",
    "...NUUU..UUUNU..",
    ".....NNNNUUU....",
    "...NNN..NU......",
    "..UNN....UU.....",
    ".GGooo....NU....",
    "GYGoooJ....U....",
    "GGooooJ.........",
    ".ooooJ..........",
    "..ooJ...........",
    "...J............"
  ];
  const fruit = [
    "..RRR..",
    ".RWRRR.",
    "RRRRRRE",
    "RRRRRRE",
    ".RRRRE.",
    "..EEE.."
  ];
  const left = [
    "..Uo",
    ".Goo",
    "GYoo",
    "GGoo",
    "Gooo",
    ".ooo",
    ".ooo",
    "..oo",
    "...o"
  ];
  const right = [
    "oU..",
    "ooo.",
    "oGoJ",
    "oooJ",
    "oooJ",
    "ooJ.",
    "ooJ.",
    "oJ..",
    "J..."
  ];
  const cap = [
    "..U..",
    "UVUVU",
    ".U.N."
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
    const open = pulse(t, 9, 27, 49, 67);
    paint(vine, 0, 0);
    paint(fruit, 8, 8);
    turn(left, 3, 0, .63 * open, 10, 7);
    turn(right, 0, 0, -.61 * open, 11, 7);
    paint(cap, 9, 5);
    if (t > 28 && t < 39) {
      if (t > 30 && t < 37) spark(10, 10);
      else dot(10, 10, "W");
    }
    return canvas;
  };
})();
return physalis_8bit;
},
function(){
const approvalstamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", S: "#8893b6", A: "#acbfe0",
    R: "#f43c49", E: "#bf1c39", H: "#733828", G: "#ffbf2f",
    M: "#7e1933", O: "#ca7026"
  };
  const paper = [
    "..CWWWWWWWWWWWC.",
    "..WWWWWWWWWWWWW.",
    ".CWWWWWWWWWWWWWC",
    ".WWWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWWWW",
    "CWWWWWWWWWWWAAS.",
    "CWWWWWWWWWWWAS..",
    "CWWWWWWWWWWWS...",
    ".AAAAAAAAAAA...."
  ];
  const seal = [
    "..RRRRR..",
    ".R.....R.",
    "R..EEE..R",
    "R.E...E.R",
    "R..EEE..R",
    ".R.....R.",
    "..RRRRR.."
  ];
  const stamp = [
    "....RRR....",
    "...RWRRR...",
    "...ERRRE...",
    "....MMM....",
    ".OGGGGGGGO.",
    "HHHHHHHHHHH",
    ".MRRRRRRRM."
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
    const down = pulse(t, 8, 14, 17, 25);
    const impact = t >= 14 && t <= 16;
    const y = impact ? 1 : 0;
    paint(paper, 0, 7 + y);
    if (t >= 14 && t < 45) paint(seal, 3, 8 + y);
    paint(stamp, 2 + Math.round(1.4 * (1 - down)), Math.round(6 * down) + y);
    if (impact) {
      line(0, 10, 2, 11, "G");
      line(15, 10, 13, 11, "G");
    }
    return canvas;
  };
})();
return approvalstamp_8bit;
},
function(){
const expbook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", E: "#bf1c39", R: "#f43c49", F: "#fff2ce",
    I: "#ffdf9e", T: "#ea9647", Y: "#fff28a", G: "#ffbf2f",
    A: "#acbfe0", C: "#daeaff"
  };
  const book = [
    "..FFFFF...FFFFF..",
    ".RWWWWWFIFFFFFFR.",
    ".RWWWWWFIFIIIIIR.",
    ".RWTTTWFIFTTTFFR.",
    "RFWWWWWFIFFFFFFFR",
    "RFFWWFFFIFTTTFFFR",
    "RIIIIIFIIIFIIIIER",
    "RTTTTTTIIITTTTEER",
    "RRRRRRRTTTRRRREEE",
    "......RRREE......"
  ];
  const star = [
    "..G..",
    ".YGG.",
    "GGGGG",
    ".GGG.",
    ".G.G."
  ];
  const empty = [
    "..A..",
    ".CAA.",
    "AAAAA",
    ".AAA.",
    ".A.A."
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
    const k = (frame + 46) % 66;
    paint(book, 0, 7);
    for (let i = 0; i < 3; i++) {
      const age = k - i * 14;
      const x = 6 * i;
      const y = (i === 1 ? 1 : 2) - Math.round(pulse(age, 10, 13, 14, 18));
      paint(age < 10 || k > 61 ? empty : star, x, y);
      if (age > 0 && age < 11) {
        for (const side of [-1, 1]) {
          const u = 8 + side * Math.round((10 - age) * .52);
          const v = 12 - Math.round(age * .37);
          if (age < 7) dot(u, v, "G");
          else {
            spark(u, v, "G");
            dot(u, v, "W");
          }
        }
      }
      if (age >= 11 && age <= 16) spark(x + 1, y + 2);
    }
    return canvas;
  };
})();
return expbook_8bit;
},
function(){
const zipfile_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", A: "#acbfe0", S: "#8893b6",
    D: "#453049", N: "#237942", U: "#4db349", L: "#adec55",
    B: "#59587b"
  };
  const sheet = [
    ".WWWWWWWWU....",
    "CWWWWWWWWNU...",
    "CWWWWWWWWNLU..",
    "CWWWWWWWWNLLU.",
    "CWWWWWWWWNUUUU",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWW",
    "CWWWWAAAWWWWWC",
    ".CCCCCCCCCCCC."
  ];
  const pull = [
    ".BBB.",
    "BAAAB",
    "BWCAB",
    ".ADA.",
    ".AAA.",
    "..B.."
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
    const t = frame % 56;
    const close = pulse(t, 5, 26, 38, 53);
    const y = 9 - Math.round(8 * close);
    paint(sheet, 1, 0);
    for (let j = 1; j <= 13; j++) {
      const gap = Math.round(1.45 * Math.min(1, Math.max(0, (y + 1 - j) / 3)));
      dot(5 - gap, j, "U");
      dot(9 + gap, j, "N");
      dot(6 - gap, j, j % 2 ? "D" : "A", j % 2 ? 2 : 1);
      dot(7 + gap + j % 2, j, "S", 2 - j % 2);
    }
    paint(pull, 5, y);
    if (t > 26 && t < 36) spark(6, 2);
    return canvas;
  };
})();
return zipfile_8bit;
}
]);
