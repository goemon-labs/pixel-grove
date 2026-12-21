window.pixelBatch("1281-8bit",[
function(){
const hamster_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#fa9c37", W: "#fffefa", I: "#ffce71", p: "#ffb79e",
    F: "#fff1c6", K: "#291a2b", M: "#7e1933", H: "#77422d"
  };
  const haunch = [
    "....TTTTTTT....",
    "..TTTTTWWWWW...",
    ".ITTTTWWWWWWW..",
    "TTTTTWWWWWWWWpp",
    "TIIITWWWWWWWWp.",
    "TIIITWWWWWWWW..",
    ".TITTTWWWWWWW..",
    ".TTTTTFWWWWW...",
    "..TTTTTWWWW....",
    "....ppp...ppp.."
  ];
  const face = [
    "..III.....TT...",
    ".ITTIT...TppT..",
    "ITppTTTTTTppT..",
    "ITppTTTIIITTT..",
    ".TTTTTTTTFFTTT.",
    ".TTTTTTTTTFTTT.",
    ".TTTTTTTWWWWTT.",
    "..TTTTTWWWWWWWW",
    "...TTTWWWWWWWWW",
    "....WWWWWWWWWW.",
    "......WWWWWWW.."
  ];
  const cheek = [
    "..FFF..",
    ".FFFWW.",
    "WWWpppW",
    "WWWWWWW",
    ".FWWWW.",
    "..FFF.."
  ];
  const paw = [
    ".IIFF.",
    "TIFFpp",
    ".FFF.."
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
    const t = frame % 64;
    const puff = pulse(t, 5, 16, 21, 31) + .7 * pulse(t, 34, 42, 46, 55);
    const blink = pulse(t, 18, 20, 22, 24) + pulse(t, 48, 49, 50, 52);
    const twitch = t % 16;
    const nose = twitch < 7 ? Math.round(Math.sin(twitch * 2)) : 0;
    paint(haunch, 0, 7);
    paint(face, 2, 0);
    stretch(cheek, 6, 3, 1 + puff * .25, 1 + puff * .17, 9, 9);
    if (blink > .8) {
      dot(9, 6, "K", 2);
      dot(14, 6, "K", 2);
    } else {
      const height = Math.max(1, 2 - Math.round(blink));
      dot(9, 7 - height, "K", 1, height);
      dot(14, 7 - height, "K", 1, height);
    }
    dot(12, 8 + nose, "M", 2);
    dot(12, 10, "H");
    paint(paw, 7, 11);
    return canvas;
  };
})();
return hamster_plain_8bit;
},
function(){
const beaver_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#5c2721", k: "#875645", O: "#a65a30", T: "#cd7b40",
    J: "#823d25", K: "#291929", I: "#ffd691", W: "#fffef8"
  };
  const paddle = [
    ".HHHH..",
    "HkHkHH.",
    "HHkHkHH",
    "HkHkHkH",
    ".HHHHH."
  ];
  const body = [
    "...OOOOT....",
    "..OOOOOOO...",
    ".OOOOOOOOO..",
    "OOOJOOOOOO..",
    "JOJJJJOOOJ..",
    "JJJJJJJJJJ..",
    ".HJJJJJJJHH.",
    ".HH.JJ.HJ.HH",
    ".HH....HH..."
  ];
  const face = [
    ".OO...JJ..",
    "OJJOOOOOO.",
    "OJJOTTTTO.",
    ".OOOOOOOO.",
    ".JOOOOOOOK",
    ".JOOIIIIKK",
    "..JIIIITTT",
    "...JJJHWW.",
    ".......WW."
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
    const sweep = pulse(t, 4, 20, 23, 43) + .35 * pulse(t, 44, 49, 49, 56);
    const tilt = Math.round(6 * sweep);
    paddle.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round(tilt * (6 - i) / 12);
        dot(i, 9 + j - rise, row[i]);
      }
    });
    paint(body, 4, 5);
    paint(face, 7, 2);
    const shut = pulse(t, 19, 21, 23, 25) + pulse(t, 48, 49, 49, 51);
    if (shut > .8) dot(12, 6, "K", 2);
    else dot(13, 5, "K", 1, 2 - Math.round(shut));
    return canvas;
  };
})();
return beaver_plain_8bit;
},
function(){
const guineapig_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ffb4a1", P: "#ef7c71", O: "#d58a4e", D: "#312632",
    W: "#fffefa", B: "#534457", J: "#a95c31", C: "#ebeefa",
    K: "#291a2b"
  };
  const paws = [
    "p.p...p..p.",
    "pp.PP.pp.PP"
  ];
  const coat = [
    ".........OOO.....",
    "....DDDWOOOOWW...",
    "..DDDDWWDDOOWW...",
    ".DBBBWWDppBOOWW..",
    "DBBBDWWDBBBOOWWW.",
    "DBBDDWWWJBOOOWWW.",
    "DDDDDWWOOOOWWWWWW",
    "DDDDWWWOJOWWWWWWW",
    ".DDDWWWOJJWWWWWW.",
    "..DDCCCJJCCCCCC.."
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
    const breath = (1 - Math.cos(t * Math.PI / 15)) / 2;
    const sniff = Math.round(Math.sin(t * Math.PI / 3) * pulse(t % 30, 2, 5, 13, 17));
    const y = -Math.round(.86 * breath);
    paint(paws, 3, 12);
    stretch(coat, 8, 10, 1, 1 + .086 * breath, 8, 13);
    if (t === 21 || t === 22 || t === 47) dot(11, 8 + y, "K", 2);
    else {
      dot(13, 7 + y, "W", 1, 2);
      dot(12, 7 + y, "K", 1, 2);
    }
    dot(15, 9 + sniff, "P", 2);
    dot(15, 10 + sniff, "D");
    return canvas;
  };
})();
return guineapig_8bit;
},
function(){
const ferret_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#4f343c", B: "#66464a", C: "#ecd1ad", w: "#c79e78",
    F: "#ffedc4", S: "#98705d", p: "#ffbfa5", W: "#ffffec",
    K: "#291a2b"
  };
  const tail = [
    ".D.....",
    "DB.....",
    "DB.....",
    ".BB....",
    ".BBBB..",
    "..BBBBB",
    "....BB."
  ];
  const legs = [
    ".DDDB....DDB.",
    ".D..B....D.B.",
    "DD..BB..DD.BB"
  ];
  const back = [
    "........CC.",
    "..wwwwwwCCC",
    ".wwwFFFFCCC",
    "SwwwSSwwCCC",
    "SSS...SSCC."
  ];
  const head = [
    ".FF..F...",
    "FpFFwFF..",
    ".FBBFFFW.",
    ".wDDDDDF.",
    ".BDDFDWWK",
    "..wwFFFF.",
    "...CCC..."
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
    const reach = pulse(t, 4, 17, 23, 35) + .5 * pulse(t, 36, 42, 44, 50);
    const dx = Math.round(.85 * reach), dy = -Math.round(1.25 * reach);
    const lift = Math.round(1.35 * pulse(t, 13, 28, 33, 45));
    paint(tail, 0, 6 - lift);
    paint(legs, 3, 11);
    paint(back, 3, 7);
    paint(head, 7 + dx, 3 + dy);
    if (t === 26 || t === 27 || t === 49) dot(12 + dx, 7 + dy, "K", 2);
    else {
      dot(14 + dx, 6 + dy, "W", 1, 2);
      dot(13 + dx, 6 + dy, "K", 1, 2);
    }
    return canvas;
  };
})();
return ferret_8bit;
},
function(){
const leopard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#37202a", T: "#ef8b20", G: "#ffbe24", O: "#c86e37",
    H: "#733b29", I: "#ffdc71", F: "#fff0c1", p: "#ffac92",
    K: "#291929", W: "#fffef8"
  };
  const tail = [
    ".DD..",
    "TG...",
    "G....",
    "D....",
    "T...T",
    ".GTGT",
    "..DD."
  ];
  const legs = [
    ".O.OO..O.O.",
    ".O.O...O.O.",
    ".O.O...O.O.",
    ".O.HH..O.HH"
  ];
  const body = [
    ".GGIGGGGT.",
    "GDDGGDGGGT",
    "GDGDDGTGDT",
    "TDDGGGDDTF",
    "TTGDDFFFFF",
    "TTT...TT..",
    "TT....TT..",
    "FFF...FFF."
  ];
  const head = [
    ".DD...D..",
    "DpDGGTGD.",
    "DTGGGGGG.",
    ".TDGGGGGT",
    ".GGDTFFFK",
    "..TFFFWFF",
    "...FFF..."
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
    const sway = Math.round(3 * Math.sin(a - .52));
    bend(tail, 1, 5 + Math.round(.85 * Math.sin(a)), j => sway * (5 - j) / 14);
    paint(legs, 5, 11);
    paint(body, 5, 7);
    paint(head, 8, 2);
    const close = pulse(t, 21, 23, 24, 26) + pulse(t, 52, 53, 54, 56);
    if (close > .8) dot(13, 6, "D", 2);
    else dot(14, 5, "K", 1, 2 - Math.round(close));
    return canvas;
  };
})();
return leopard_8bit;
},
function(){
const owl_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9f5127", O: "#c86e37", F: "#ffebbf", H: "#733b29",
    G: "#ffb31c", Y: "#ffdd54", K: "#291929", D: "#433244"
  };
  const body = [
    "...JJJJJJJJJ...",
    "..OOOFFFFFFJOO.",
    ".JOOOFFFFFFFOOJ",
    "JOOJFFOOFFOFFOJ",
    "JOJJFFFFFFFFFOJ",
    "JJJHFFFOFFOFFJH",
    "HHJHOFFFFFFFOHH",
    "HH..JJOOOOOJJ..",
    "....GGG...GGG..",
    "...G.G.G.G.G.G."
  ];
  const head = [
    "....OOOOOOO....",
    "..JJOOOOOOJJJ..",
    ".JJFFFFFOFFFFJ.",
    "JJFFFFFFOFFFFFJ",
    "JFFFFFFFFFFFFFJ",
    "JFFFFFFFFFFFFFJ",
    "HFFFFFFFFFFFFFH",
    ".HFFFFFFFFFFFH.",
    "..HHFFFFFFFHH..",
    "....HHHHHHH...."
  ];
  const eyes = [
    ".GGG.",
    "GYKKG",
    "GYKKG",
    ".GGG."
  ];
  const shutEyes = [
    "D...D",
    ".DDD."
  ];
  const beak = [
    "GO",
    "O."
  ];
  const tiltRight = [
    "....OOOOOO.....",
    "..JJOOOOOOJJ...",
    ".JJFFFFFOOOOJJ.",
    "JJFFFFFFOFFFFFJ",
    "JFFFFFFFFFFFFFJ",
    "JFFFFFFFFFFFFFJ",
    "HFFFFFFFFFFFFFJ",
    ".HFFFFFFFFFFFFH",
    "..HHFFFFFFFFFH.",
    "....HHHHHHHH..."
  ];
  const tiltLeft = [
    ".....OOOOOOO...",
    "...JJOOOOOOOJJ.",
    ".JJJFFFFOFFFFFJ",
    ".JFFFFFFOFFFFFJ",
    "JFFFFFFFFFFFFFJ",
    "JFFFFFFFFFFFFFH",
    "HFFFFFFFFFFFFFH",
    ".HFFFFFFFFFFHH.",
    "..HFFFFFFFHH...",
    "...HHHHHHH....."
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
    const lean = pulse(t, 5, 17, 28, 39) - .65 * pulse(t, 39, 48, 56, 65);
    const shut = pulse(t, 24, 26, 27, 29) + pulse(t, 55, 57, 59, 62);
    const nod = Math.round(3 * lean);
    const slant = Math.round(nod * .34);
    const offset = Math.round(lean * .83);
    paint(body, 0, 7);
    paint([tiltLeft, head, tiltRight][slant + 1], 1 + offset, 0);
    const eyesClosed = shut > .5;
    const look = eyesClosed ? shutEyes : eyes;
    const y = eyesClosed ? 5 : 3;
    paint(look, 4 + offset, y - slant);
    paint(look, 10 + offset, y + Math.sign(nod));
    paint(beak, 9, 7);
    return canvas;
  };
})();
return owl_plain_8bit;
},
function(){
const budgie_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#2ee8c6", Q: "#134461", Z: "#068d94", X: "#2ee8c6", N: "#258333",
    U: "#4dbf30", L: "#9ee524", Y: "#ffeb24", p: "#ffbfa5",
    D: "#26303b", c: "#258ee8", b: "#2a56ae", G: "#fcbf1e",
    K: "#201b2a", W: "#fffefa"
  };
  const tail = [
    "......QZZ",
    ".....QZXZ",
    "....QZXZN",
    "...QZXZN.",
    "..QZXZN..",
    ".QZXZN...",
    "QXZZ.....",
    "QZ......."
  ];
  const chest = [
    ".....UUULL..",
    "...UULLLLLY.",
    "..UULLLLLYYY",
    ".UULLLLLYYYY",
    ".UULLLLLLYYY",
    "UULLLLLLLLLY",
    "UUULLLLLLLL.",
    ".UUUULLLLL..",
    "..UUUUULL...",
    "....p..p....",
    "...ppp.ppp.."
  ];
  const wing = [
    "....NLL.",
    "..NDDLLD",
    ".NLLLDDL",
    ".NDDDLLD",
    "NLLLDDD.",
    "NDDDLL..",
    "QDDNN...",
    "QN......"
  ];
  const head = [
    "...LLYYYY...",
    "..LDLYYYYY..",
    ".LLDLYYYYYY.",
    "LDDLYYYYYYY.",
    "LLLYYYYYYcc.",
    "DDLYbbYYYGGG",
    "LLLYYDYYYG..",
    "..LLYYYYY..."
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
    const bob = pulse(t, 6, 11, 12, 19) + pulse(t, 20, 24, 25, 31);
    const y = Math.round(bob);
    const x = Math.round(.6 * bob);
    paint(tail, 0, 8 - Math.round(.8 * Math.sin(t * Math.PI / 15)));
    paint(chest, 3, 6);
    paint(wing, 2, 6);
    paint(head, 4 + x, y);
    const closed = t === 11 || t === 12 || t === 42 || t === 43;
    if (closed) dot(11 + x, y + 3, "D", 2);
    else {
      dot(11 + x, y + 2, "K", 2, 2);
      dot(11 + x, y + 2, "W");
    }
    return canvas;
  };
})();
return budgie_8bit;
},
function(){
const stagbeetle_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1426", J: "#733e3a", H: "#643336", T: "#c77958",
    B: "#805e65", D: "#492c34"
  };
  const legs = [
    ".....KKK...",
    ".....K...K.",
    "KKK..K..K..",
    "...K..K.K..",
    "...K..KKK..",
    "...........",
    "...........",
    "...........",
    "...........",
    "...........",
    "...K..KKK..",
    "...K..K.K..",
    "KKK..K..K..",
    ".....K...K.",
    ".....KKK..."
  ];
  const shell = [
    "..JJJJJ.....",
    ".HJTTJHKHBH.",
    "HHJJJJHKHHHK",
    "KKKKKKKKHHKK",
    "DHHHHHDKDDDK",
    ".DHHHHHKHDK.",
    "..DDDDD....."
  ];
  const upper = [
    "..DBBDD.",
    ".DDDDDDK",
    ".DK.K..K"
  ];
  const middle = [
    "....BDD.",
    "..DBDDDK",
    ".DDDK..K",
    ".DK....."
  ];
  const wide = [
    ".....DD.",
    "...DBDDK",
    "..DDK..K",
    ".DDK....",
    ".DK....."
  ];
  const lower = [
    ".DK.K..K",
    ".DHHDDDK",
    "..DDDDD."
  ];
  const half = [
    ".DK.....",
    ".DHDK..K",
    "..DHDDDK",
    "....DDD."
  ];
  const openJaw = [
    ".DK.....",
    ".DDK....",
    "..DHK..K",
    "...DHDDK",
    ".....DD."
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
    const open = pulse(t, 3, 14, 16, 21) + .7 * pulse(t, 24, 32, 33, 39);
    const spread = Math.round(2 * open);
    for (const side of [-1, 1]) {
      const x = 12 + Math.round(.65 * Math.sin(t * Math.PI / 7));
      line(10, 8 + side * 2, x, 8 + side * 6, "D");
      dot(x + 1, 8 + side * 7, "K", 2);
    }
    paint(legs, 0, 1);
    paint(shell, 0, 5);
    paint([upper, middle, wide][spread], 9, 5 - spread);
    paint([lower, half, openJaw][spread], 9, 9);
    return canvas;
  };
})();
return stagbeetle_plain_8bit;
},
function(){
const cicada_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#643727", K: "#291929", D: "#3c2631", J: "#92502b",
    T: "#feb23b", W: "#fffef8", O: "#cb6c21", A: "#dac4a0",
    B: "#4d4459", C: "#fff2cd", x: "#bba589c9"
  };
  const legs = [
    "..........H..",
    ".....H..H.HH.",
    "....HH.HH..KK",
    "...H..H.HH...",
    "..HH.K...KKKK",
    ".K..K........",
    "K...KKKK....."
  ];
  const belly = [
    ".......DDDD.",
    "....HHHHHHHH",
    "..HHHJDDJHHH",
    ".HHHHJDDJDD.",
    "HHJJDDJJDD..",
    "DJJDDJDD....",
    ".DDDDD......"
  ];
  const thorax = [
    ".......KK..",
    "..HHHHKKKK.",
    ".JTJJHKWKKH",
    "JJTTJHKKKKH",
    "HJHHHHHKKOH",
    "HHHHHHOOOH.",
    "DHHHHHOOH..",
    ".DDDDDD...."
  ];
  const wing = [
    ".......AAABB.",
    ".....CCxxBxxB",
    "...ACxBxxBBB.",
    "..AxBxxBBxB..",
    ".AxxxBBxxB...",
    "BxxBBxxBB....",
    "BxBxxBB......",
    "BBBBB........"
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const buzz = t % 3 === 1 && t < 31;
    const lift = Math.round(.65 * Math.sin(a)) - (buzz ? 1 : 0);
    paint(legs, 4, 8);
    paint(belly, buzz ? 2 : 1, 6 + (buzz ? 1 : 0));
    paint(thorax, 6, 2);
    paint(wing, 0, 5 + lift);
    return canvas;
  };
})();
return cicada_8bit;
},
function(){
const earthworm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ef6c74", r: "#cf3e59", p: "#ffa095", I: "#ffb47b",
    F: "#ffdfb4"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function segment(x, y, r, ink) {
    for (let v = Math.ceil(y - r); v <= y + r; v++) {
      const w = Math.sqrt(r * r - (v - y) ** 2);
      const left = Math.ceil(x - w), right = Math.floor(x + w);
      if (right >= left) dot(left, v, ink, right - left + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const belt = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const slide = .65 * Math.sin(a - 6 * u);
      const x = .75 + 13.45 * u + slide;
      const arch = .5 * (1 - Math.cos(u * Math.PI * 3.1));
      const y = 12 - 4.3 * arch - 5.3 * u ** 8 + .9 * Math.cos(a - 7 * u);
      const r = 1 + .52 * Math.min(1, u * 5);
      segment(x, y, r, "P");
      if (i >= 38 && i <= 46) belt.push([x, y]);
      if (i === 8 || i === 18 || i === 28 || i === 52) {
        segment(x, y, r, "r");
      }
      if (i === 60) dot(Math.round(x), Math.round(y) - 1, "p");
    }
    for (const [x, y] of belt) segment(x, y, 1.95, "I");
    const [bx, by] = belt[3];
    dot(Math.round(bx), Math.round(by) - 1, "F");
    return canvas;
  };
})();
return earthworm_8bit;
}
]);
