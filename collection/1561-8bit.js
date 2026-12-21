window.pixelBatch("1561-8bit",[
function(){
const orangutan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#b54b20", H: "#813624", O: "#ea6a22", k: "#784838",
    j: "#341d22", T: "#ff9343", D: "#432636", y: "#a06851",
    w: "#ca8961", W: "#fffef6"
  };
  const body = [
    "...JJJJHHH.....",
    ".JJOOJJHHHH....",
    ".JOOOJJJHHHJ...",
    "JOOJJHHHHHHJJ..",
    "JOJJHHH..HHJJ..",
    "JJJHHHH...HHJJ.",
    ".JJHHH....HHJJ.",
    "..kkkk.....Hkkk",
    "..jjjj.....jjjj"
  ];
  const arm = [
    ".OOO..",
    "OTOJJ.",
    "OOOJJ.",
    "OOOJ..",
    "OOOJ..",
    "JOOO..",
    ".JOOJ.",
    ".JOOJ.",
    "..JJJ.",
    "..Hkkk",
    "..jjjj"
  ];
  const mane = [
    "....OOO.....",
    "..JTOOOOO...",
    ".OOOTkkkkO..",
    "JOOOkkkkkkO.",
    "OOjOkkyyyyy.",
    "OOkODDDDDDD.",
    "OOOODywwwwy.",
    ".JOOOywjwwjy",
    ".JOOOwyyywwy",
    "..J.OOjjjjj.",
    ".....O......"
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
    const breathe = Math.sin(t * Math.PI / 32);
    const dy = Math.round(.8 * breathe);
    paint(body, 0, 7);
    stretch(arm, 0, 0, 1, (11 - dy) / 11, 4, 6 + dy);
    paint(mane, 5, 1 + dy);
    const blink = t >= 29 && t <= 31;
    for (const x of [11, 14]) {
      dot(x, 5 + dy, blink ? "j" : "W");
      dot(x, 6 + dy, blink ? "D" : "j");
    }
    return canvas;
  };
})();
return orangutan_8bit;
},
function(){
const quail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#bf8144", J: "#905428", I: "#f3cc86", F: "#fff3cd",
    H: "#5c3121", r: "#bc6655", s: "#fa9376", K: "#26192c",
    W: "#fffef6"
  };
  const body = [
    "....TTTTTJ....",
    "..JTIITTTTJFF.",
    "HHJTIJTIJJJFFF",
    ".HJITTIJJFFFFF",
    "..HJTIIJFFJFFI",
    "..HJJTFFFFFIFI",
    "...JTTIIIFFFI.",
    ".....JTTTII...",
    "......r..s....",
    ".....ss..sss.."
  ];
  const head = [
    "...JJJJ....",
    ".JJIIJJJ...",
    "JIIJJIII...",
    "JJHHHHHHHT.",
    "IIIHHHHHTTT",
    ".HIIFFFI...",
    "..HFFFF...."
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
    const t = frame % 50;
    const tuck = pulse(t, 5, 13, 18, 30);
    paint(body, 0, 6);
    const x = 6 - Math.round(.68 * tuck), y = 1 + Math.round(tuck);
    paint(head, x, y);
    if (t === 15 || t === 16) dot(x + 5, y + 3, "K", 2);
    else {
      dot(x + 6, y + 3, "W");
      dot(x + 5, y + 3, "K");
    }
    return canvas;
  };
})();
return quail_8bit;
},
function(){
const vulture_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#362637", H: "#5b3128", J: "#864c31", O: "#e2841c",
    G: "#ffb735", p: "#ff9290", u: "#ffcbaf", P: "#cf6963",
    Y: "#ffe673", W: "#fffef6", C: "#dfeefa", K: "#26192c"
  };
  const body = [
    ".....DDDDHH..",
    "....DHJJJHHJ.",
    "...DHJJJJHHJJ",
    "..DHHHHHDHHJJ",
    "..DHDHDDHHHJJ",
    ".DDDDDDHHHJJ.",
    "DDD...HHHHHJ.",
    "......O...O..",
    ".....GGG..GGG"
  ];
  const neck = [
    "..pppp....",
    ".puuupp...",
    "puuuuuup..",
    "ppuuuuGGG.",
    "PpppppHGYG",
    ".Pppp...GG",
    ".PPp....G.",
    ".ppp......"
  ];
  const ruff = [
    ".WWWWW.",
    "WWCWWWW",
    ".CWWWCC",
    "..C.C.."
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
    const t = frame % 56;
    const lean = pulse(t, 6, 20, 27, 46);
    const dx = Math.round(lean), dy = Math.round(.7 * lean);
    paint(body, 0, 8);
    paint(neck, 6 + dx, dy);
    if (t === 24 || t === 25) dot(10 + dx, 3 + dy, "K", 2);
    else dot(10 + dx, 2 + dy, "K", 1, 2);
    paint(ruff, 4 + dx, 6 + dy);
    return canvas;
  };
})();
return vulture_8bit;
},
function(){
const goose_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef6", C: "#dee9f8", A: "#a9b9da", O: "#ee6819",
    G: "#ffb51b", J: "#a64e29", H: "#783b28", K: "#26192c"
  };
  const body = [
    "WW....WWWWW.",
    ".WWWWWWWWWWW",
    ".CWWWWWWWWWW",
    "..CWWWCWWWWW",
    "..ACCCCCWWWC",
    "...ACWWWWWC.",
    ".....AAAAA..",
    ".....O..O...",
    "....GOO.OOO."
  ];
  const neck = [
    "..WWWW...",
    ".WWWWWW..",
    ".WWWWWOO.",
    ".CWWWWOOO",
    "..CWW....",
    "..CWW....",
    "..CWW....",
    "..CWW....",
    ".CWWW....",
    "CWWWW....",
    ".WWWW...."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const sway = Math.round(.73 * Math.sin(t * Math.PI / 30));
    const open = pulse(t, 10, 17, 21, 27);
    paint(body, 0, 8);
    const x = 7 + sway;
    line(x + 5, 4, x + 7, 4 + Math.round(open), "J");
    bend(neck, 7, 0, j => sway * Math.min(1, Math.max(0, (10 - j) / 5)));
    if (t >= 18 && t <= 20) dot(x + 3, 2, "H", 2);
    else dot(x + 4, 2, "K");
    return canvas;
  };
})();
return goose_8bit;
},
function(){
const javasparrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#363143", r: "#dd4761", W: "#fffef6", p: "#ff928f",
    A: "#afb7cc", K: "#20172a", F: "#ffe0d4", S: "#8188aa",
    B: "#515170", w: "#ceb3b0"
  };
  const bird = [
    "......DDD.....",
    "....DDDDDDD...",
    "...DDDDrrrDD..",
    "...DDDWrWrDpp.",
    "..ADWWWrKrprrp",
    ".AAADWWWWDrrr.",
    ".AAAADDDDDFF..",
    "AAASSSBFFFFF..",
    "BSASSSBFFFFF..",
    "BBSSBBFFFFF...",
    ".BBBBFFFFFw...",
    "...wwwwww.....",
    "....p..p......",
    "...pp..ppp...."
  ];
  const tail = [
    "...DDD",
    ".DDDDB",
    "DDD..."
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
    const t = frame % 52;
    const flick = pulse(t, 13, 19, 21, 30) - .3 * pulse(t, 30, 33, 34, 40);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, 9 + j + Math.round((i - 5) * .46 * flick), row[i]);
    });
    paint(bird, 3, 1);
    if (t >= 19 && t <= 21) {
      dot(11, 4, "r");
      dot(10, 5, "K", 2);
    }
    return canvas;
  };
})();
return javasparrow_8bit;
},
function(){
const saury_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#235594", a: "#192c54", Z: "#0c8aa3", A: "#abc7ea",
    K: "#1b1933", C: "#daefff", G: "#ffd742", D: "#302d4f",
    B: "#485184"
  };
  const fish = [
    "..bbb..........",
    ".aaaaaaaaaaa...",
    "bZZZZZZZAAKbb..",
    ".ACCCAACCCCCCAG",
    "...ACCCCCCA....",
    "....A...A......"
  ];
  const fork = [
    "D....",
    ".B...",
    ".BBA.",
    "..BAA",
    ".BBA.",
    ".B...",
    "D...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 32;
    const a = t * Math.PI / 16;
    const drift = Math.round(.7 * Math.sin(a));
    turn(fork, 3, 3, Math.sin(a + .7) * .2, 3, 8 + drift);
    fish.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = Math.min(28, i * 3);
        const wave = Math.round((.88 - x / 65) * Math.sin(a - x / 10));
        dot(i + 2, j + 6 + wave, row[i]);
      }
    });
    return canvas;
  };
})();
return saury_8bit;
},
function(){
const gardeneel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef6", G: "#ffb735", K: "#26192c", F: "#fff7da",
    P: "#ff7f7d", B: "#594557", C: "#efdebd"
  };
  const eel = [
    "......WWWW.",
    "....WWWWGKW",
    "...FFWWWWWW",
    "..FFKKFFFWP",
    "..FWKKFFF..",
    "..FFBF.....",
    "..CFFF.....",
    "...FKKF....",
    "....KKFF...",
    "......FBF..",
    ".......FFF.",
    ".....FFFKK.",
    "...FFBFFKK.",
    ".FFFFFFCC..",
    "FFF........",
    "CF.........",
    ".CC........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    bend(eel, 3, 0, j => (16 - j) * .097 * Math.sin(a - (16 - j) * .26));
    return canvas;
  };
})();
return gardeneel_8bit;
},
function(){
const clione_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#b6f2ff", W: "#fffefa", s: "#ff9740", d: "#78d3ff",
    P: "#ff626d", R: "#f33743", o: "#ee5e33", Y: "#fff18b"
  };
  const core = [
    ".....n.",
    ".n...W.",
    ".nnnnnn",
    "nWWsssn",
    "dnPRRsn",
    ".nRRRon",
    ".nYssRn",
    ".nssson",
    ".nRoonn",
    "..nRRd.",
    "..dnnd.",
    "...nd..",
    "...nd..",
    "...d...",
    "...d..."
  ];
  const fins = [
    ".dd..........dd.",
    "dWnn........nnWd",
    "dnnnnn....nnnnnd",
    ".dnnnnnddnnnnnd.",
    "..dddd....dddd.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const a = t * Math.PI / 22;
    const lift = 1 + Math.round(.66 * Math.cos(a * 2 - .4));
    const flap = .41 * Math.sin(a * 2);
    fins.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = Math.round((Math.abs(i - 7.5) - 2) * flap);
        dot(i, j + 4 + lift - y, row[i]);
      }
    });
    bend(core, 5, lift, j => Math.max(0, j - 6) * .08 * Math.sin(a * 2 - (j - 6) * .23));
    return canvas;
  };
})();
return clione_8bit;
},
function(){
const centipede_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", O: "#ed6918", K: "#27142a", W: "#fffefa",
    J: "#c33d22", T: "#ff9f3d", D: "#292039", S: "#5b5381"
  };
  const head = [
    ".RRR.",
    "ORRKW",
    "JRRRR",
    ".JJJ."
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const joints = [];
    for (let i = 0; i < 8; i++) {
      const x = 11 - Math.round(i * 1.4);
      const y = 8 + Math.round(1.4 * Math.sin(i * .86 - 1) + .6 * Math.sin(i * .58 + a));
      joints.push({ x, y });
      for (const side of [-1, 1]) {
        const wave = Math.sin(a * 2 - i * .63 + side);
        const v = y + side * ((i % 2 ? 3 : 1) + Math.round(.64 * wave));
        line(x, y, x, v, "O");
        dot(i === 7 ? x - 1 : x, v + side, "T");
        if (i === 7) dot(0, v + 2 * side, "T");
      }
    }
    const y = joints[0].y;
    for (const side of [-1, 1]) {
      const tip = 16 - Math.round(.7 * Math.cos(a + side));
      const v = y + Math.round(side * 3 + .72 * Math.sin(a + side));
      line(13, y, 15, v, "O");
      line(15, v, Math.min(tip, 16), v + side, "O");
    }
    for (let i = joints.length - 1; i >= 0; i--) {
      const {x, y} = joints[i];
      dot(x, y - 1, "D", 2, 3);
      dot(x, y - 1, i % 2 ? "S" : "D", 1, 2);
    }
    paint(head, 11, y - 2);
    return canvas;
  };
})();
return centipede_8bit;
},
function(){
const waterskater_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5225", G: "#ffb735", W: "#fffef6", H: "#6c3629",
    D: "#3a242b", T: "#cb8444"
  };
  const body = [
    "........JGW.",
    "..HHHHDDJJJD",
    "DDDDDDDDJGH.",
    ".........W.."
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const push = pulse(t, 5, 15, 17, 32);
    const advance = Math.round(1.25 * push);
    for (const side of [-1, 1]) {
      const x = advance + 7;
      const knee = x + 2 - Math.round(4 * push);
      const end = x - 1 - Math.round(5 * push);
      const v = side * (8 - Math.round(push));
      line(x, 8, x - 4, 8 + 3 * side, "H");
      line(x - 4, 8 + 3 * side, advance, 8 + 4 * side, "T");
      line(x + 2, 8, knee, 8 + side * 4, "H");
      line(knee, 8 + side * 4, end, 8 + v, "T");
      line(x + 3, 8, x + 5, 8 + side * 3, "H");
      line(x + 5, 8 + side * 3, x + 6, 8 + side * 4, "T");
      line(x + 5, 8, x + 8, 8 + side * (2 + Math.round(.66 * Math.sin(a))), "D");
    }
    paint(body, 2 + advance, 6);
    return canvas;
  };
})();
return waterskater_8bit;
}
]);
