window.pixelBatch("691-8bit",[
function(){
const candymaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", R: "#f43c49",
    W: "#fffefd", M: "#7e1933", t: "#ffdab3", a: "#202e63",
    c: "#258ee8", b: "#2a56ae", I: "#ffdf9e", B: "#59587b",
    C: "#daeaff", u: "#ffcedc", E: "#bf1c39", p: "#ff90b5",
    G: "#ffbf2f"
  };
  const craft = [
    "....HHHH.......",
    "..HJJJJHH......",
    ".HJJJJJJHH.....",
    "RRRWRRRRWWR....",
    "WRRHHHHHH......",
    "R.HHtttttt.....",
    ".ttHttttKt.....",
    "..ttttttKt.....",
    "...tttttt......",
    ".cccaWccWc.....",
    ".cccbaWWac....H",
    ".bbbaaccbct.ttH",
    ".aaMMMIIMMttttH",
    "..aaaaaaa..tt.H",
    "..HHH.HHH.....H",
    ".JJJ..JJJ......",
    ".KKK..KKK......"
  ];
  const candy = [
    ".WWWW.",
    "WWWWWC",
    "WWWWWC",
    ".WWWC.",
    "..CC.."
  ];
  const rabbit = [
    "W...W",
    "Wu.Wu",
    "Wu.Wu",
    ".WuWu",
    ".WWW."
  ];
  const snout = [
    "....Wp",
    ".p.WC."
  ];
  const grip = [
    "..RR..",
    "ttMRB.",
    "tt.BBB",
    "..RRM."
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
    const k = (frame + 43) % 72;
    const long = pulse(k, 12, 29, 55, 64);
    const snip = pulse(k, 3, 11, 19, 32);
    const x = Math.round(2 * snip), y = -Math.round(3 * snip);
    paint(craft, 0, 0);
    paint(candy, 11, 5);
    if (long > 0) stretch(rabbit, 2, 4, 1, long, 13, 5);
    if (long > .6) paint(snout, 11, 7);
    if (k >= 33 && k < 60) dot(14, 6, "E");
    dot(14, 9, "I", 1, 2);
    line(2, 10, 5 + x, 11 + y, "b", 2);
    line(2, 10, 5 + x, 10 + y, "c");
    paint(grip, 4 + x, 9 + y);
    for (const side of [-1, 1]) {
      const v = 7 + y + side * Math.round((1 - snip) * 2);
      line(9 + x, 10 + y, 11 + x, v, "B");
      dot(11 + x, v, "W");
    }
    dot(9 + x, 10 + y, "G");
    return canvas;
  };
})();
return candymaker_8bit;
},
function(){
const onionsoldier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", T: "#ea9647",
    I: "#ffdf9e", O: "#ca7026", J: "#aa5128", D: "#453049",
    U: "#4db349", L: "#adec55", W: "#fffefd", A: "#acbfe0",
    B: "#59587b", C: "#daeaff", S: "#8893b6", r: "#de4180"
  };
  const soldier = [
    "...GGGG....",
    "..GYGGGGT..",
    ".GIIGGYGGT.",
    ".TIGKGGGKGO",
    "GTYGKGGGKGO",
    "GGTGGGGrGTO",
    ".GGOOGGGOO.",
    "..JJOOOJJ..",
    "..DD...DD.."
  ];
  const helm = [
    "........UL..",
    "....UU.UL...",
    ".....UUL....",
    "...WCCCCCCC.",
    "...AWAAAAAA.",
    "BBBSWAAAAAA.",
    "..WCCCCCCCCC",
    "..BBBBBBBBBB"
  ];
  const wood = [
    ".TO.",
    "TTOO",
    "TJOO",
    ".JJO",
    "..JT",
    "..T.",
    "..T.",
    "..T.",
    ".T..",
    ".YGG",
    "..G."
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
    const jump = pulse(t, 7, 16, 18, 28);
    const y = -Math.round(2 * Math.sin(jump * Math.PI / 2));
    const raise = pulse(t, 2, 11, 21, 36);
    const slip = pulse(t, 25, 30, 40, 51);
    paint(soldier, 2, 8 + y);
    turn(helm, 7, 6, .32 * slip, 7, 9 + y + Math.round(slip - .4 * jump));
    turn(wood, 2, 9, .39 - .57 * raise, 12, 12 + y - Math.round(raise));
    return canvas;
  };
})();
return onionsoldier_8bit;
},
function(){
const glidinglizard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", U: "#4db349", N: "#237942", L: "#adec55",
    V: "#154336", o: "#ff6b22", G: "#ffbf2f", Y: "#fff28a",
    J: "#aa5128"
  };
  const gecko = [
    "...........ULU..",
    "..........LLUKU.",
    ".......LLLLUUUUU",
    "......UUNUUNYYN.",
    "....ULUNNN......",
    "..ULU...........",
    "UUU............."
  ];
  const far = [
    "...oo..",
    ".oGGoo.",
    "oGGGoGo",
    "oGGGoGo",
    ".oGGoGo",
    "..ooJJ."
  ];
  const web = [
    "...ooo...",
    "..oGGJoo.",
    ".oGYGoJGo",
    "oGYGGoJGo",
    "oYGGGoJGo",
    ".oGGGoo..",
    "...ooo..."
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
    const t = frame % 60;
    const glide = pulse((t + 28) % 60, 5, 21, 41, 56);
    const x = Math.round(glide);
    const y = 8 - Math.round(Math.sin(t * Math.PI / 30));
    const s = .19 + .81 * glide;
    stretch(far, 3, 5, 1, s, 8 + x, y);
    stretch(web, 4, 0, 1, s, 8 + x, y);
    for (const dir of [-1, 1]) {
      if (dir === 1) paint(gecko, x, y - 3);
      for (const [joint, side] of [[6, -1], [10, 1]]) {
        const u = x + joint + side * Math.round(1.4 + 1.4 * glide);
        const v = y + dir * Math.round(2 + 3 * glide);
        line(x + joint, y, u, v, "U");
        dot(u, v, "V");
        dot(u - 1, v + dir, "L", 3);
        dot(u, v + 2 * dir, "L");
      }
    }
    return canvas;
  };
})();
return glidinglizard_8bit;
},
function(){
const dowsingrod_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", d: "#64ceff", a: "#202e63", G: "#ffbf2f",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff",
    W: "#fffefd", c: "#258ee8", Y: "#fff28a"
  };
  const twig = [
    "...........ndd.",
    "..........GYWdc",
    "..........GGcc.",
    ".dcbbG...TYYJ..",
    "bcbaGTI.TYTJ...",
    "abbbaTTITGJ....",
    ".....JTTTJ.....",
    "......JTJ......",
    ".......TJ......",
    "......GGG......",
    "......bca......",
    "......bba......",
    "......dba......",
    "......cba......",
    "......aa......."
  ];
  const ripple = [
    "..nnWWWnn..",
    "nn.......nn",
    "..nnWWWnn.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 60;
    const drop = pulse(t, 16, 28, 39, 53);
    const shaking = pulse(t, 3, 7, 15, 21);
    const angle = .89 * drop + .08 * Math.sin(t * 2.1) * shaking;
    turn(twig, 7, 6, angle, 8 - Math.round(drop), 7);
    if (t > 27 && t < 46) {
      const radius = Math.min(1, (t - 27) / 13);
      stretch(ripple, 5, 1, radius, radius, 11, 13);
      const y = 10 + Math.round(((t - 28) % 8) / 3);
      dot(12, y, "d");
      dot(11, y, "W");
    }
    return canvas;
  };
})();
return dowsingrod_8bit;
},
function(){
const churros_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    G: "#ffbf2f", H: "#733828", W: "#fffefd", j: "#482333",
    C: "#daeaff", S: "#8893b6"
  };
  const spare = [
    ".JJ...",
    "TIJO..",
    "TIJO..",
    "TIJG..",
    ".TIJG.",
    ".TIJG.",
    ".TIJG.",
    ".TIJG.",
    "..TIJO",
    "..TIJO",
    "..TIJO",
    "..TIJO",
    "...JTJ",
    "....J."
  ];
  const cup = [
    "..WWWWWW....",
    ".WHHHHHHW...",
    "WIjjjjjjjWW.",
    "CWjjjjjjWCCW",
    ".CWWWWWWC..W",
    ".CWWWWWWCCW.",
    ".SCWWWWCS...",
    "..SCCCCS...."
  ];
  const stick = [
    "....JJ.",
    "...IGJT",
    "...IGJT",
    "..OIGJT",
    "..IGJT.",
    "..IGJT.",
    ".OIGJT.",
    ".IGJT..",
    ".JJJ..."
  ];
  const dip = [
    ".jj..",
    ".jHHj",
    "jHTHj",
    ".jjj."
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
    const down = pulse(t, 4, 18, 26, 42);
    const lift = pulse(t, 27, 43, 50, 68);
    const y = Math.round(2 * down - 3 * lift);
    paint(spare, 0, 2);
    paint(cup, 5, 9);
    if (t >= 29 && t < 54 && y < 1) {
      line(9, 11 + y, 10, 12, "j");
      dot(9, 11 + y, "J");
    }
    for (const part of t > 22 && t < 66 ? [stick, dip] : [stick]) {
      part.forEach((row, j) => {
        const v = (part === stick ? 3 : 8) + j + y;
        if (v <= 12) paint([row], 7, v);
      });
    }
    return canvas;
  };
})();
return churros_8bit;
},
function(){
const phonebooth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", M: "#7e1933",
    W: "#fffefd", A: "#acbfe0", K: "#251728", C: "#daeaff",
    U: "#4db349", L: "#adec55", N: "#237942", V: "#154336",
    S: "#8893b6", G: "#ffbf2f", Y: "#fff28a"
  };
  const booth = [
    "....RRRRR....",
    "..RPRRRRRRE..",
    ".RRRRRRRRRRE.",
    "ERAAACCCCCARE",
    ".MMMMMMMMMMM.",
    ".ECCCAAAASSE.",
    ".EKKKLLLLASE.",
    ".EKCUNNNNUSE.",
    ".EKCUWWWWUSE.",
    ".EKCUUUUUNSE.",
    ".EKKKNNNNVSE.",
    ".EMMMMMMMMME.",
    ".ECCCAAAASSE.",
    ".ECCAAAAASSE.",
    ".ESSASSSSSSE.",
    ".PRRRRRRRRRP.",
    ".MMMMMMMMMMM."
  ];
  const door = [
    "REEEEREEEER",
    "R.W..R.W..R",
    "RW...RW...R",
    "RRRRRRRRRRR",
    "RG...R....R",
    "R....R....R",
    "RRRRRRRRRRR",
    "R....R....R",
    "R....R....R",
    "R....R....R",
    "REEEEREEEER"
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
    const t = frame % 64;
    const open = pulse(t, 13, 29, 43, 57);
    paint(booth, 2, 0);
    if (t > 6 && t < 55) {
      dot(5, 2, "Y", 7);
      dot(5, 3, "W", 7);
      if (t < 15) spark(5, 3);
    }
    stretch(door, 10, 5, 1 - open * .8, 1, 13, 9);
    if (open > 0) {
      const x = 8 + Math.round(4 * open);
      dot(x, 5, "M", 1, 9);
      dot(x + 1, 5, "P", 1, 9);
    }
    return canvas;
  };
})();
return phonebooth_8bit;
},
function(){
const morningglory_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", J: "#aa5128", N: "#237942", U: "#4db349",
    L: "#adec55", V: "#154336", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", c: "#258ee8", W: "#fffefd", b: "#2a56ae",
    Y: "#fff28a"
  };
  const vine = [
    ".....T...........",
    ".....T...........",
    ".....T...........",
    ".UUN.T...........",
    ".ULUNT...........",
    "..UUNU...........",
    "....NUU..........",
    ".....TUN..U......",
    ".....T.UUN.......",
    ".....TUN.........",
    "..UUUNT....UUN...",
    ".NLLLUN..NLLUUN..",
    "ULLUUTUNULLUUUUUN",
    "U..U.T.L.NUUUUN..",
    ".....TL...NUUU...",
    "....LJ...........",
    "....NJ..........."
  ];
  const flower = [
    "...ggiigg..",
    "..hiihhigg.",
    ".gihggWhhg.",
    "hhihggWggcc",
    "gWWWgWWWccc",
    "gbbWWYWWWWc",
    ".bbgWWWgcc.",
    ".bbWgggWcc.",
    "..WbbbbgW..",
    "....ggg...."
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
    const k = (frame + 34) % 72;
    const open = pulse(k, 8, 30, 49, 66);
    paint(vine, 0, 0);
    stretch(flower, 2, 6, .42 + open * .58, .27 + open * .73, 8, 7);
    const turns = pulse(k, 19, 37, 47, 66);
    for (let i = 0; i <= Math.floor(52 * turns); i++) {
      const a = i * .143;
      const x = 5 + Math.round(Math.cos(a) * 1.7);
      const y = 5 - Math.round(.63 * Math.sin(a) + i / 16);
      dot(x, y, "V");
      dot(x, y - 1, "U");
    }
    if (k > 32 && k < 44) spark(11, 5);
    return canvas;
  };
})();
return morningglory_8bit;
},
function(){
const broadcast_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", K: "#251728", c: "#258ee8", Q: "#0b5263",
    b: "#2a56ae", d: "#64ceff", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", C: "#daeaff", D: "#453049", B: "#59587b",
    Y: "#fff28a", N: "#237942", R: "#f43c49"
  };
  const camera = [
    "..bbb.........",
    ".abbbbaaa...K.",
    "abbbbbbbDB.KBc",
    "aaSSSSaaBBBBBc",
    "aAAAAASaDBBBBc",
    "aAAAAASaDB.KBc",
    ".aaaaaaaB...K.",
    "..BAAAB.......",
    "...ASA........",
    "..AC.SC.......",
    "..A..S.A......",
    ".A...S..A.....",
    "A....S...A....",
    "D....D...D...."
  ];
  const screen = [
    ".BBBBBB.",
    "BQddddQB",
    "BQddYYQB",
    "BQdNdNQB",
    "BQNNNNQB",
    ".BBBBBB."
  ];
  const wave = [
    "ccc..",
    "..dc.",
    "...d.",
    "....d"
  ];
  const inner = [
    "cd.",
    "..c"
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
    const k = (frame + 29) % 60;
    const extend = pulse(k, 7, 18, 47, 56);
    paint(camera, 3, 3);
    if (extend > 0) stretch(screen, 7, 3, extend, 1, 7, 9);
    if (k > 17 && k < 48) {
      dot(10, 4, "R", 2, 2);
      dot(10, 4, "W");
      const stage = (k - 18) % 14;
      if (stage < 12) paint(inner, 11, 2);
      if (stage >= 5) paint(wave, 11, 0);
    }
    return canvas;
  };
})();
return broadcast_8bit;
},
function(){
const warppath_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", I: "#ffdf9e", H: "#733828",
    L: "#adec55", U: "#4db349", N: "#237942", J: "#aa5128",
    T: "#ea9647", R: "#f43c49", Y: "#fff28a", W: "#fffefd",
    C: "#daeaff"
  };
  const islands = [
    "............G....",
    "............I....",
    "............I....",
    "............I....",
    "..........LLILU..",
    ".........LLLLUUNN",
    ".........NUUUUUNN",
    "..........HJOOJH.",
    "...........JTJ...",
    "............H....",
    ".LLLLUU..........",
    "LLLUUUUN.........",
    "NUUUUUNN.........",
    ".HJTTJH..........",
    "..JOOJ...........",
    "...HJ............",
    "...H............."
  ];
  const banner = [
    "RRRR",
    "RRRR",
    "RRR."
  ];
  const tile = [
    "YGY",
    ".O."
  ];
  const step = [
    ".W",
    "C."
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
    const k = (t + 32) % 72;
    paint(islands, 0, 0);
    banner.forEach((row, j) => {
      const dx = Math.round(.62 * Math.sin(t * Math.PI / 9 + j * 1.1));
      paint([row], 12 + dx, 1 + j);
    });
    const route = [[2, 11], [5, 9], [7, 7], [10, 6], [13, 5]];
    for (let i = 1; i < 4; i++) {
      const size = pulse(k, i * 5, i * 5 + 6, 54 + i * 2, 62 + i * 2);
      const [x, y] = route[i];
      if (size > 0) stretch(tile, 1, 0, size, size, x, y + Math.round(2 * (1 - size)));
    }
    for (let i = 0; i < 5; i++) {
      const age = k - 13 - 7 * i;
      if (age >= 0 && age < 14) {
        const [x, y] = route[i];
        paint(step, x - (i % 2 || i === 4 ? 1 : 0), y - (i === 4 ? 1 : 2));
      }
    }
    if (k >= 46 && k < 57) spark(13, 3, "Y");
    return canvas;
  };
})();
return warppath_8bit;
},
function(){
const finishline_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", O: "#ca7026", G: "#ffbf2f",
    J: "#aa5128", R: "#f43c49", F: "#fff2ce", E: "#bf1c39",
    M: "#7e1933", c: "#258ee8", b: "#2a56ae", X: "#3bd7bf",
    h: "#9c6cfa", d: "#64ceff"
  };
  const pole = [
    ".G.",
    "YFG",
    "OGO",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    ".G.",
    "JJJ"
  ];
  const left = [
    "RRWWRRWW",
    "RRWWRRWW",
    "EEWWEEWW"
  ];
  const right = [
    "WRRWWRRW",
    "WRRWWRRW",
    "WEEWWEEW"
  ];
  const medal = [
    "...GGGGG...",
    "..GWYbYGG..",
    ".GWWYcYYGG.",
    "GGYYbcbYYGO",
    "GbcccddccbO",
    "GGbcdcdcbGO",
    "OGYbcdcbYGO",
    ".OGbcGcbGO.",
    "..GbGGGbG..",
    "...OOOOO...",
    "..RRM.MRR..",
    ".RRR...RRR.",
    ".M.M...M.M."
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
    const k = (t + 27) % 64;
    const finish = pulse(k, 11, 21, 39, 54);
    const swing = .82 * pulse(k, 16, 24, 43, 57);
    paint(pole, 0, 1);
    paint(pole, 14, 1);
    turn(left, 0, 1, swing, 1, 8);
    turn(right, 7, 1, -swing, 15, 8);
    if (finish > 0) {
      const s = finish + .11 * pulse(k, 18, 22, 23, 28);
      stretch(medal, 5, 5, s, s, 8, 8);
    }
    if (k > 22 && k < 33) spark(5, 5);
    const colors = ["R", "G", "c", "X", "h"];
    for (let i = 0; i < 10; i++) {
      const age = k - 18 - i % 5 * 2;
      if (age < 0 || age > 20) continue;
      const x = 8 + (i % 2 ? 1 : -1) * Math.round(3.4 + age * .17 + Math.sin(i * 3 + age * .49) * .55);
      const y = 6 - Math.round(.06 * age * (16 - age)) + (i % 5 - 2);
      const c = colors[i % 5];
      dot(x, y, c);
      dot(x + (age % 2 ? 1 : -1), y + 1, c);
    }
    return canvas;
  };
})();
return finishline_8bit;
}
]);
