window.pixelBatch("651-8bit",[
function(){
const deejay_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", g: "#7241b1", f: "#49266a", h: "#9c6cfa",
    W: "#fffefd", A: "#acbfe0", t: "#ffdab3", D: "#453049",
    G: "#ffbf2f", c: "#258ee8", R: "#f43c49", B: "#59587b",
    C: "#daeaff"
  };
  const dj = [
    "......gggggg..",
    "....gWWhhhhhg.",
    "...gWWhhhhhhgg",
    "...gWggggggggg",
    "hhhWWWffGGGGGg",
    "..WAggWKKttttt",
    "..WghgAtttttKt",
    ".tttAWWtttttKt",
    ".tttDDtttttt..",
    "..DDDggGGGgDD.",
    "..DBDgggGgggB.",
    "...BBgggggggB."
  ];
  const mixer = [
    ".CCCCCCCCCCCCCCC.",
    "CKKKKKKCBCKKKKKKC",
    "CKKKRKKKBKKKcKKKC",
    "CKKKKKKCBCKKKKKKC",
    ".ACCCCCCACCCCCCA.",
    "..BBBBBBBBBBBBB.."
  ];
  const palm = [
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = (frame % 48) * Math.PI / 24;
    const scratch = Math.sin(a * 4);
    const x = 12 + Math.round(scratch * 1.6);
    const y = 1 + Math.round(.6 * Math.sin(a * 2));
    paint(dj, 0, y);
    paint(mixer, 0, 11);
    for (const [cx, angle] of [[4, a * 3], [12, scratch * 1.45 + 1]]) {
      const u = Math.round(2 * Math.cos(angle));
      const v = Math.round(Math.sin(angle));
      dot(cx + u, 13 + v, "A");
      dot(cx - u, 13 - v, "B");
    }
    line(11, 9 + y, x - 1, 11, "g", 2);
    paint(palm, x - 1, 11 + Math.round((y - 1) * .6));
    return canvas;
  };
})();
return deejay_8bit;
},
function(){
const stitchbear_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", O: "#ca7026",
    c: "#258ee8", D: "#453049", W: "#fffefd", K: "#251728",
    Y: "#fff28a", R: "#f43c49", F: "#fff2ce",
    H: "#733828"
  };
  const bear = [
    "..........OOO.",
    "...TTTTT.OTIIO",
    "..TIITTTTTTTOO",
    ".TccIITTTTTTO.",
    ".TcWcTTTTTTTO.",
    "OTccDDKTTJYJO.",
    "OTTTKWDTTYFYO.",
    ".OTTDKKFFFYJO.",
    ".OOTTTFFHFFO..",
    "..JOOOFFDFF...",
    "..TTTJIIOOTT..",
    ".OTTOIIIITTOO.",
    ".JJOIIIIIIOOJ.",
    ".OOJOIIIIJOOO.",
    "OTIITOJJJTIITO",
    "OIIIIO..OIIIIO",
    ".JJJJ....JJJJ."
  ];
  const ear = [
    ".OOO.",
    "OTIIO",
    "OIIIO",
    ".OOO."
  ];
  const paw = [
    ".TT.",
    "TIII",
    "OTTT",
    ".JJ."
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
    const t = frame % 68;
    const tug = pulse(t, 9, 27, 47, 63);
    const dx = -Math.round(2 * (1 - tug)), dy = -dx;
    const hand = Math.round(2 * tug);
    turn(ear, 2, 3, -.37 * (1 - tug), 5 + dx, 3 + dy);
    paint(bear, 3, 0);
    line(5 + dx, 3 + dy, 5, 6, "R");
    line(5, 6, 2 + dx, 8 + hand, "R");
    line(2 + dx, 8 + hand, 4, 10 + hand, "R");
    line(4, 10 + hand, 1, 12 + hand, "R");
    paint(paw, 3, 9 + hand);
    if (t >= 27 && t < 37) spark(6, 3, "Y");
    return canvas;
  };
})();
return stitchbear_8bit;
},
function(){
const hippo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#9786b9", A: "#c3b6df", K: "#251728", p: "#ff90b5",
    D: "#453049", B: "#665586", c: "#258ee8", Q: "#0b5263",
    d: "#64ceff", n: "#bcf4ff", W: "#fffefd", F: "#fff2ce",
    P: "#ff8980"
  };
  const water = [
    "...ndddddddddn...",
    ".nnddnnnnnnnnndd.",
    "cdddddddddddddddc",
    ".cccdddddddddccc.",
    "...QQcccccccQQ...",
    "......QQQQQ......"
  ];
  const ears = [
    ".SA.......AS.",
    "SpS.......SpS",
    ".BB.......BB."
  ];
  const face = [
    ".....SSS...SSS...",
    "....SAAASSAAASS..",
    "...BSWKSBSAAWKSB.",
    "...SSKKSBSBSKKSB.",
    "..SSSPPAAAAAAASB.",
    ".SAASSAWADAAADDA.",
    "SSSSSSAAADAAADAA.",
    "SSSSSSSAAAAAAAAAS",
    ".BBBBBBSSSSSSSSB.",
    "...BBBDDFDDDDDFD.",
    ".......FFBBBBFF.."
  ];
  const waves = [
    "..nnn....nnn...",
    "ccdddddccdddddc",
    ".QQQ..cccc..QQ."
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
    const k = (t + 35) % 72;
    const surface = pulse(k, 12, 28, 47, 65);
    const lift = pulse(k, 2, 9, 62, 71);
    const y = Math.round(10 - 3 * lift - 7 * surface);
    const twitch = Math.sin(t * Math.PI / 3) * pulse(k, 17, 26, 40, 50);
    paint(water, 0, 10);
    for (const part of [ears, face]) {
      part.forEach((row, j) => {
        const v = j + y + (part === ears ? 1 + Math.round(twitch) : 2);
        if (v <= 12) paint([row], part === ears ? 2 : 0, v);
      });
    }
    waves.forEach((row, j) => paint([row], 1 + Math.round(Math.sin(t * Math.PI / 12 + j * .53)), 12 + j));
    return canvas;
  };
})();
return hippo_8bit;
},
function(){
const moonboots_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", A: "#acbfe0", W: "#fffefd",
    S: "#8893b6", d: "#64ceff", c: "#258ee8", Q: "#0b5263",
    b: "#2a56ae", n: "#bcf4ff", C: "#daeaff"
  };
  const shoe = [
    "..AAAAAAB........",
    "..AdcBAWB........",
    "..BSSBWW.........",
    "..BSSBWW.........",
    "..BSSBWWB........",
    "AAAAACCAB........",
    "BBBbdcBAW........",
    "...cccbBWW.......",
    "...bbbBWWWWCCC...",
    "....CWWWWWWWWWWW.",
    "....BBBBBddddddBB",
    "....SSSSSQQQQQQSS",
    "....BB.BB.BB.BB.."
  ];
  const coil = [
    ".bbbd",
    ".bndc",
    "bd...",
    ".bbnd",
    "bbc.."
  ];
  const heel = [
    "AWWCCA",
    ".BBBB."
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
    const t = frame % 54;
    const compress = pulse(t, 4, 10, 11, 17);
    const jump = pulse(t, 12, 23, 26, 42);
    const release = pulse(t, 12, 17, 23, 34);
    const y = 3 - Math.round(3 * Math.sin(jump * Math.PI / 2));
    const sy = 1 - .42 * compress + .32 * release;
    const h = Math.round((sy - 1) * 5);
    paint(shoe, 0, y);
    stretch(coil, 2, 0, 1, (5 + h) / coil.length, 2, 6 + y);
    paint(heel, 0, 11 + y + h);
    return canvas;
  };
})();
return moonboots_8bit;
},
function(){
const baklava_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", T: "#ea9647", O: "#ca7026",
    L: "#adec55", J: "#aa5128", N: "#237942", U: "#4db349",
    V: "#154336", I: "#ffdf9e"
  };
  const base = [
    "......GGG......",
    "....GGYYYGG....",
    "..GGYYTGYYOGG..",
    "GGGYYTTTGGGGGOO",
    "TGGGTTTTGOOOOJJ",
    "UNNTTTGGGOJJNNU",
    ".VULUNTOJJNLUV.",
    "...TNUULUUNJJ..",
    ".....TTJJJJ....",
    ".......TT......"
  ];
  const piece = [
    "......GG......",
    "....YYGGGG....",
    "..YITGGNNUGG..",
    "GGTTTULLUTGGGO",
    "TGGGGGUNGGGGOO",
    "UTTTGGYGOOJJNU",
    ".VLUTTOOJNLUV.",
    "..TNULJNNJJJ..",
    "....TTJJJJ....",
    "......JJ......"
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
    const t = frame % 54;
    const shift = pulse(t, 7, 23, 34, 48);
    paint(base, 0, 6);
    paint(piece, Math.round(2 * shift), 2 - Math.round(shift));
    for (const [start, u, v] of [[18, 13, 6], [22, 12, 7], [28, 14, 5]]) {
      const age = t - start;
      if (age < 0 || age > 13) continue;
      const x = u + Math.round(2 * Math.sin(age * .2));
      const y = v + Math.round(.05 * age * age);
      dot(x, y, "V");
      dot(x, y - 1, "L");
    }
    return canvas;
  };
})();
return baklava_8bit;
},
function(){
const barn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", B: "#59587b", W: "#fffefd", E: "#bf1c39",
    R: "#f43c49", j: "#482333", D: "#453049", C: "#daeaff",
    Y: "#fff28a", G: "#ffbf2f", T: "#ea9647", J: "#aa5128",
    O: "#ca7026"
  };
  const barn = [
    ".......aaa.......",
    "....Baaaaaaaa....",
    "...BaaaEEEaaaa...",
    "..BaEECCCCCEEEa..",
    "..aEEECDCDCEEEa..",
    ".aEEEECDCDCEEEEa.",
    ".aEEEECCCCCEEEEa.",
    "aWRRRRRRRRRRRRRWa",
    ".WWWWWWWWWWWWWWW.",
    ".WREjjjjjjjjjERW.",
    ".WREjjjjjjjjjERW.",
    ".WREjjjjjjjjjERW.",
    ".WREjjjjjjjjjERW.",
    ".WREjjjjjjjjjERW.",
    ".WREjjjjjjjjjERW.",
    ".WWWDDDDDDDDDWWW."
  ];
  const door = [
    "WEEEW",
    "EWEWE",
    "EEWEE",
    "EWEWE",
    "WEEEW",
    "CCCCC"
  ];
  const hay = [
    ".GGGG.",
    "YTJYYG",
    "GJGTOG",
    "GTJOYG",
    ".GJTTO",
    "..OOO."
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
    const doors = pulse(t, 5, 17, 46, 59);
    const roll = pulse(t, 16, 34, 40, 51);
    const x = Math.round(3 * doors);
    paint(barn, 0, 0);
    paint(door, 3 - x, 9);
    paint(door, 8 + x, 9);
    if (roll > 0) {
      const y = Math.round(1.5 * roll - Math.sin(Math.PI * roll));
      turn(hay, 2, 2, 4.5 * roll, 8 + Math.round(1.5 * roll), 12 + y);
    }
    return canvas;
  };
})();
return barn_8bit;
},
function(){
const geyser_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", S: "#8893b6", A: "#acbfe0",
    Q: "#0b5263", d: "#64ceff", c: "#258ee8", n: "#bcf4ff"
  };
  const pool = [
    "....WWWW..WWWW...",
    "..WWWWdddddWWWA..",
    ".WWddddddddddWWW.",
    "WWccddddddddccWWA",
    "ACWWcccQQQcccWWCA",
    ".SACWWWWWWWWWACS.",
    "..SSAACCWCCAASS..",
    ".....SSSSSSS....."
  ];
  const jet = [
    "...nnn....",
    "..nWWWn...",
    "..WWWWnd..",
    ".WnWWWWdd.",
    "nWWWWWWnnW",
    "dddnWWnddd",
    "..cdWWd...",
    "...dWWd...",
    "...nWWd...",
    "..cnWWdc..",
    "..dnWWdd..",
    ".ndWWnndd.",
    "ccnnWWWncc"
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
    const k = (frame + 28) % 72;
    const up = pulse(k, 10, 24, 33, 51);
    paint(pool, 0, 9);
    if (up > 0) stretch(jet, 5, 12, .75 + .25 * up, up, 8 + Math.round(Math.sin(k * 1.3)), 12);
    for (const [origin, side] of [[19,-1], [22,1], [26,-1], [29,1]]) {
      const age = k - origin;
      if (age >= 0 && age < 22) {
        const x = 8 + side * Math.round(3 + age * .16);
        const y = 5 - Math.round(.056 * age * (15 - age));
        dot(x, y - 1, "W");
        dot(x, y, "d");
        dot(x, y + 1, "c");
      }
    }
    return canvas;
  };
})();
return geyser_8bit;
},
function(){
const photolab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", P: "#ff8980",
    M: "#7e1933", A: "#acbfe0", X: "#3bd7bf", Z: "#10959a",
    Y: "#fff28a", d: "#64ceff", c: "#258ee8", H: "#733828",
    O: "#ca7026", F: "#fff2ce"
  };
  const tray = [
    "..RRRRRRRRRRRRR..",
    ".RRXXXXXXXXXXXRR.",
    "RRXXXXXXXXXXXXXRR",
    "ERXXXXXXXXXXXXXRE",
    "EEEEEEEEEEEEEEEEE"
  ];
  const sheet = [
    ".AAAAAAAAAA.",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    "AWWWWWWWWWWA",
    ".AAAAAAAAAA."
  ];
  const boat = [
    "dddddddd",
    "dYYdHEEd",
    "dYYWHddd",
    "ddWWHFdd",
    "cWWWHFFc",
    "ccOOOOOc",
    "cccHHHcc",
    "ZZZZWZZZ"
  ];
  const rim = [
    "PPPPPPPPPPPPPPPPP",
    "ERRRRRRRRRRRRRRRE",
    ".ERRRRRRRRRRRRRE.",
    "..MMMMMMMMMMMMM.."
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
    const k = (frame + 44) % 72;
    const rise = pulse(k, 6, 25, 56, 68);
    const y = Math.round((1 - rise) * 9);
    paint(tray, 0, 9);
    for (const layer of [sheet, boat]) {
      layer.forEach((row, j) => {
        const photo = layer === boat;
        const v = j + y + (photo ? 2 : 0);
        if (v >= 13 || (photo && (j > (k - 20) * .4 || k > 59))) return;
        paint([row], photo ? 5 : 3, v);
      });
    }
    paint(rim, 0, 13);
    if (k > 25 && k < 46) {
      const v = 12 + Math.round((k - 25) * .1);
      dot(6, v, "Z");
      dot(5, v, "W");
    }
    return canvas;
  };
})();
return photolab_8bit;
},
function(){
const wavecount_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", S: "#8893b6", D: "#453049", K: "#251728",
    A: "#acbfe0", R: "#f43c49", Y: "#fff28a", o: "#ff6b22",
    G: "#ffbf2f"
  };
  const rock = [
    "....SSSSSSSS.....",
    "..SSSAAAAAASSSS..",
    ".SAASSSSSSSSSSSS.",
    "SAAAASSSSSASSASSS",
    "BSSSSDDSSSSSBSSSB",
    "BBBBBDBBBBDBBBBBB",
    ".DBBBBBBBDDDBBBB.",
    "...DDDDDDD......."
  ];
  const left = [
    "K.....K",
    "KK...KK",
    ".KDDDK.",
    ".DBBKKK",
    "DKKKKKK",
    "KKKKKKK",
    ".KKKKK.",
    "..KKK.."
  ];
  const right = [
    "K.....K",
    "KK...KK",
    "KDDDDDK",
    "DBBKKKK",
    "DKKKKKK",
    "KKKKKKK",
    ".KKKKK.",
    "..KKK.."
  ];
  const front = [
    ".D.....D.",
    ".DD...DD.",
    ".DDDDDDD.",
    ".DBBKKKD.",
    "DKKKKKKKK",
    "KKKKKKKKK",
    ".KKKKKKK.",
    "..KKKKK.."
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

  function eyes(x, y) {
    dot(x, y, "R", 2);
    dot(x + 3, y, "R", 2);
    if (x === 6) {
      dot(x + 1, y + 1, "Y");
      dot(x + 3, y + 1, "Y");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(rock, 0, 9);
    paint(left, 0, 4);
    paint(right, 10, 3);
    if (t > 12 && t < 47) eyes(1, 7);
    if (t > 20 && t < 49) eyes(11, 6);
    paint(front, 4, 6);
    if (t > 4 && t < 45) eyes(6, 10);
    const alert = pulse(t, 22, 28, 41, 49);
    if (alert > 0) {
      for (const sign of [-1, 0, 1]) {
        const a = sign * .91 * alert;
        const x = 8 + Math.round(Math.sin(a) * 2);
        const y = 4 - Math.round(alert);
        line(x, y, x + Math.round(3 * Math.sin(a)), y - Math.round(3 * Math.cos(a)), "o");
        dot(x, y, "G");
      }
    }
    return canvas;
  };
})();
return wavecount_8bit;
},
function(){
const quickreply_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", W: "#fffefd", S: "#8893b6", C: "#daeaff",
    F: "#fff2ce", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    L: "#adec55", U: "#4db349", N: "#237942"
  };
  const envelope = [
    "......AAA......",
    "....AAAAAAA....",
    "...AASSSSSAA...",
    ".AASSSSSSSSSAA.",
    "ASSSSSSSSSSSSSA",
    "AAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAA"
  ];
  const note = [
    ".ccccccnnnn",
    "cddddddcnnn",
    "cdWWWWddcnn",
    "cddddddddcc",
    "cdCCCCCCCdc",
    "cdddddddddc",
    "cdCCCCCdddc",
    "cdddddddddc",
    ".ccccccccc."
  ];
  const flap = [
    "W.............W",
    "WWW.........WWW",
    "WWWW.......WWWW",
    "CWWWWW...WWWWWC",
    "CCWWWWWFWWWWWCC",
    "WWCWWFFFFFWWCWW",
    "WWFFFFFFFFFFFWW",
    ".WWWWWWWWWWWWW.",
    "..CCCCCCCCCCC.."
  ];
  const arrow = [
    ".......U....",
    ".......UU...",
    ".......ULU..",
    "....UUULLUU.",
    "..ULLLLLLUUU",
    ".UUUUUUUUUU.",
    ".UU....UUN..",
    "UN.....UN...",
    "N......N....",
    "N..........."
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
    const k = (frame + 27) % 58;
    const move = pulse(k, 4, 18, 30, 45);
    const reply = pulse(k, 15, 28, 39, 53);
    paint(envelope, 0, 2);
    paint(note, 2 - Math.round(2 * move), 4 - Math.round(4 * move));
    paint(flap, 0, 7);
    if (reply > 0) stretch(arrow, 1, 9, reply, reply, 6, 12);
    return canvas;
  };
})();
return quickreply_8bit;
}
]);
