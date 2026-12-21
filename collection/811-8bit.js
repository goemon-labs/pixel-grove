window.pixelBatch("811-8bit",[
function(){
const mouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", A: "#aeadbd", u: "#ffcedc", K: "#251728",
    S: "#9b94a3", W: "#fffefd", C: "#daeaff", B: "#666071"
  };
  const tail = [
    "..p.....",
    "..p.....",
    ".pp.....",
    ".p......",
    "p.......",
    "p.......",
    "p.......",
    ".pp....p",
    "...pppp."
  ];
  const mouse = [
    "...AAA...AA..",
    "..AuppAAppuA.",
    ".AupppAAuppA.",
    ".AupppAAAAA..",
    "..ApAAAAAAA..",
    "..AAAAAAKAAS.",
    ".AAAAAAAKAASS",
    "AAAAAASSSAASS",
    "ASSSSSSWWWWWC",
    ".SSSSSWWWWWW.",
    "..SSSSSCCCC..",
    "...pp....pp.."
  ];
  const nose = [
    "pp",
    ".p"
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const sniff = Math.round(Math.sin(7 * a) * pulse(t, 4, 9, 29, 38));
    bend(tail, 0, 6, j => (8 - j) * .1 * Math.sin(a + (j + 5) * .32) + (j < 7 ? .32 : 0));
    paint(mouse, 3, 2);
    dot(12, 8, "B", 2);
    line(11, 10 - sniff, 14, 10 + sniff, "B");
    dot(12, 12, "B", 2);
    paint(nose, 15, 9 + sniff);
    return canvas;
  };
})();
return mouse_8bit;
},
function(){
const squirrel_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d96f2c", T: "#f3a444", J: "#ae4b26", P: "#ff8980",
    K: "#251728", F: "#fff2ce"
  };
  const plume = [
    "..OOOO...",
    ".OTTTTO..",
    "OTOOOOOJ.",
    "OOO.JTOJ.",
    "OOJ..JJ..",
    "OOJ......",
    "OOOJ.....",
    ".OOOJ....",
    ".OOOOJ...",
    "..OOOOJJ.",
    "...OOOOJJ",
    "....JJJJJ",
    "......JJJ"
  ];
  const squirrel = [
    "....O.....O..",
    "....OP...PO..",
    "....OOOTTOO..",
    "...OOOTTTTTT.",
    "...OOOTKTTTT.",
    "...OOOTKTTFFK",
    "....OPPFFFFF.",
    ".....OOFFFF..",
    "...OOOFFFF...",
    "..OOOOFFFF...",
    ".OOOOOFFFFF..",
    "OOOOOOFFFFF..",
    "OOOTOOFFFFF..",
    "OOJJJOFFFF...",
    ".JJJTTTTTT...",
    "..JOOO.OOOO.."
  ];
  const paws = [
    "OO..J.",
    ".OOOTJ",
    "..OTT."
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const hold = pulse(t, 12, 22, 34, 45);
    bend(plume, 1, 2 - Math.round(.8 * Math.sin(a)), j => (12 - j) * .074 * Math.sin(a + .2 * j));
    paint(squirrel, 4, 0);
    if (hold > .63) paint(["...TT", "OOOOT", ".OJJ"], 8, 8);
    else paint(paws, 9 - Math.round(hold), 8);
    return canvas;
  };
})();
return squirrel_plain_8bit;
},
function(){
const deer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#653728", O: "#c87738", T: "#d9934a", F: "#fff2ce",
    K: "#251728", I: "#ffdf9e", P: "#ff8980"
  };
  const stag = [
    ".....H..H......H.",
    ".....H.HH....H.H.",
    ".....HHHH....HHHH",
    "........H....H...",
    "........HHOOOHO..",
    ".........OOOOTTO.",
    ".........OOOOTTFK",
    ".........OOOTFFF.",
    "F.......OOOIFFF..",
    ".OOOOOOOOOOFF....",
    ".OFTOFOTOOOF.....",
    ".OOOTOOFOOOF.....",
    ".OOHHHHHOOOH.....",
    ".O..H...O..H.....",
    ".O..H...O..H.....",
    ".O..H...O..H.....",
    ".H......H........"
  ];
  const ear = [
    "OOOO.",
    ".OPPO",
    "..OOO"
  ];
  const alert = [
    "OO...",
    ".OPO.",
    "..OPO",
    "...OO"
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
    const perk = pulse(t, 12, 16, 17, 24) + pulse(t, 27, 30, 31, 38);
    paint(stag, 0, 0);
    if (perk > .84) paint(alert, 5, 3);
    else paint(ear, 5, 4 - Math.round(perk * 1.4));
    const closed = t === 41 || t === 42 || t === 62 || t === 63;
    if (closed) dot(11, 6, "K", 2);
    else dot(11, 5, "K", 1, 2);
    return canvas;
  };
})();
return deer_8bit;
},
function(){
const bear_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#7d4026", H: "#552b21", K: "#251728", T: "#cb8650",
    I: "#ffd392"
  };
  const legs = [
    ".JJJHHHHJJJHHH",
    ".JJJHHHHJJJHHH",
    ".JJJ.HH.JJJ.HH",
    ".JJJ.HH.JJJ.HH",
    ".JJJ.HH.JJJ.HH",
    ".HHH....HHHH.."
  ];
  const bear = [
    "........JJ...JJ.",
    ".......JHHJ.JHHJ",
    ".....JJJJJJJJJJJ",
    "..JJJJJJJJJJJJJJ",
    ".JJJJJJJJJKJJJKJ",
    "JJJJJJJJJJKJJJKJ",
    "JJJJJJJJJJJJJJJJ",
    "JJJJJJJJJJJJJJJJ",
    "JJJJJJJJJJJJJJJ.",
    ".JJJJJJJJJJJJ...",
    "..JHHHHHHHJJ...."
  ];
  const snout = [
    "..TTKKK",
    ".TTIKKK",
    ".TTIIII",
    "..TTTT."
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
    const lift = Math.sin(t * Math.PI / 15);
    const nose = pulse(t, 14, 19, 22, 29) + pulse(t, 30, 33, 35, 42);
    paint(legs, 0, 10);
    const h = Math.round(lift);
    paint(bear, 0, 1 + h);
    paint(snout, 10, 7 + h - Math.round(nose));
    return canvas;
  };
})();
return bear_8bit;
},
function(){
const wolf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#707f9e", B: "#495579", C: "#daeaff", p: "#ff90b5",
    A: "#9cb9d0", W: "#fffefd", K: "#251728", D: "#453049",
    G: "#ffbf2f"
  };
  const tail = [
    "....BBB",
    "...BBB.",
    "..BBBB.",
    ".ABBB..",
    ".ABBB..",
    "CCBB...",
    "CC.....",
    "C......"
  ];
  const wolf = [
    "......B.....B.",
    "......BB...BB.",
    "......BpB.BpB.",
    "......BAAAAAA.",
    ".....BBAAAAAB.",
    ".....BBBAAAAAB",
    "....BBWWWWWWWK",
    "....BBWWWWWWW.",
    ".BAAAASBWWW...",
    "BBBBBBBBWWW...",
    "BBBBBBBBWW....",
    "BBBCCCBBWW....",
    "BB.B..BB.B....",
    "B..B..B..B....",
    "C..C..C..C....",
    "CC....CC......"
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
    const t = frame % 68;
    const a = t * Math.PI / 34;
    bend(tail, 1, 8, j => Math.sin(2 * a - j * .27) * j * .16);
    paint(wolf, 3, 0);
    const narrow = pulse(t, 15, 21, 26, 31);
    const height = 2 - Math.round(narrow);
    dot(10, 4, "D", 2, 2);
    dot(14, 4, "D", 2, 2);
    dot(11, 6 - height, "G", 1, height);
    dot(15, 6 - height, "G", 1, height);
    return canvas;
  };
})();
return wolf_8bit;
},
function(){
const lion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#ab4822", G: "#ffbf2f", O: "#d37624", F: "#fff2ce",
    K: "#251728", j: "#482333", R: "#f43c49"
  };
  const lion = [
    ".........JJ.JJ...",
    ".......JJJJJJJJ..",
    "......JJGGJJGGJJ.",
    "......JJJGGGGGGJ.",
    ".....JJJGGGGGGGGJ",
    ".....JJJGGGGGGGGJ",
    "......JJGGGGGGGGJ",
    "...GGGJJJGGGGGGJ.",
    "..GGGGJJJJJGGJJJ.",
    "..GGGGGJJJJJJJJ..",
    "..GGGGGGJJJJJJJ..",
    "..GGGOOOGGJJOO...",
    "..GG.OO.GG..OO...",
    "..GG.OO.GG..OO...",
    "..GGG...GGG......"
  ];
  const tail = [
    ".J..",
    "JJJ.",
    "JJ..",
    "G...",
    "G...",
    "G...",
    ".G..",
    "..GG"
  ];
  const muzzle = [
    ".FFKKFF",
    ".FFFFFF"
  ];
  const eyes = [
    "K...K",
    "K...K"
  ];
  const shut = [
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const yawn = pulse(t, 13, 24, 32, 42);
    const sway = Math.sin(t * Math.PI / 18);
    bend(tail, 1, 2, j => (7 - j) * .15 * sway);
    paint(lion, 0, 1);
    const gap = Math.round(2 * yawn);
    dot(11, 9 + gap, "F", 4);
    if (gap) {
      dot(11, 8, "j", 4, gap + 1);
      dot(12, 8 + gap, "R", 2);
    }
    paint(muzzle, 9, 7);
    if (yawn > .16) paint(shut, 10, 6);
    else paint(eyes, 10, 5);
    return canvas;
  };
})();
return lion_8bit;
},
function(){
const tiger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#e7761c", T: "#ffa226", W: "#fffefd",
    J: "#b74c12", F: "#fff2ce", p: "#ff90b5"
  };
  const tail = [
    ".KK.",
    "OO..",
    "KK..",
    "OOO.",
    ".KK.",
    ".OO.",
    "..KK",
    "...O"
  ];
  const body = [
    ".KOOTKOOT..",
    "OKOTKOTOTO.",
    "OKOTKOOOOOT",
    "KKOWWWWWKKT",
    "OOJJJJJFOOJ",
    "OO.J..OO.JJ",
    "KK.J..KK.JJ",
    "WW.WW.WW.WW"
  ];
  const ears = [
    ".KK....KK.",
    "KppK..KppK",
    "KOO....OO."
  ];
  const head = [
    "..TTKTKTT..",
    ".KTTKTKTTT.",
    ".OKTTTTTTT.",
    "OOKTKTTTKT.",
    "WOOTKTTTKW.",
    ".WWWWWKWWWW",
    "..WWWWWWWW.",
    "....WWWW..."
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
    const swish = t * Math.PI / 32;
    bend(tail, 1, 2, j => Math.sin(swish - .24 * j) * (7 - j) * .19);
    paint(body, 3, 8);
    const perk = pulse(t, 16, 19, 20, 26);
    if (perk > .42) paint(["KK......KK", "KpK....KpK"], 6, 2);
    else paint(ears, 6, 1);
    paint(head, 6, 3);
    return canvas;
  };
})();
return tiger_8bit;
},
function(){
const elephant_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#758db2", A: "#99b5da", B: "#4b5678", C: "#c7e4f8",
    K: "#251728", P: "#ff8980", p: "#ff90b5", W: "#fffefd"
  };
  const body = [
    "...SSSSSSSS.",
    "..SSSSSSSSSS",
    ".SSSSSSSSSSS",
    "ASSSSSSSSSSS",
    "ASSSSSSSSSSS",
    "ASSSSSSSSSSS",
    "BSSSBBBSSSBB",
    ".SS.BB.SS.BB",
    ".SS.BB.SS.BB",
    ".SS.BB.SS.BB",
    ".CS....CS..."
  ];
  const head = [
    "..AAAAA..",
    ".AAAAAAA.",
    "AAAAAAAAA",
    "AAAAAAAKA",
    "AAAAAAAKA",
    "AAAAAAPAA",
    ".AAAAAAAA",
    "..AAAAAA."
  ];
  const ear = [
    "..AAAS.",
    ".AppppA",
    "ApppppA",
    "ApppppA",
    "ApppppA",
    ".AppppA",
    ".AAppA.",
    "..AAAS."
  ];
  const straight = [
    "SS..",
    "SS..",
    "SS..",
    ".SS.",
    ".SS.",
    ".SSS",
    "..SS"
  ];
  const hook = [
    "SS...",
    "SS...",
    "SS..A",
    ".SS.A",
    ".SSSS",
    "..SS."
  ];
  const rolled = [
    "SS..A",
    "SS.SS",
    "SS..S",
    ".SSSS",
    "..SS."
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
    const t = frame % 72;
    const curl = .085 + .915 * pulse(t, 9, 28, 38, 62);
    const flutter = Math.sin(t * Math.PI / 12);
    paint(body, 0, 5);
    paint(head, 5, 1);
    if (curl > .76) paint(rolled, 12, 7);
    else if (curl > .38) paint(hook, 12, 7);
    else paint(straight, 12, 7);
    paint(["WW..W", ".WWW"], 10, 8);
    stretch(ear, 6, 4, .94 + flutter * .14, 1 + flutter * .07, 9, 5);
    return canvas;
  };
})();
return elephant_plain_8bit;
},
function(){
const panda_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", D: "#383247", K: "#251728", S: "#8893b6"
  };
  const body = [
    "..WWWWDDDD...",
    ".WWWWWDDDDD..",
    "WWWWWWDDDDD..",
    "WWWWWWDDDDDD.",
    "DDWWWWDDDDDDD",
    "DDDWWWWDDDDDD",
    "DDD.DD.DDD.DD",
    "DDD.DD.DDD.DD",
    "DDD.DD.DDD.DD",
    "DDD....DDD..."
  ];
  const head = [
    ".DD....DD.",
    "DDDDWWDDDD",
    ".DWWWWWWD.",
    ".WWWWWWWWW",
    "WWDDDWWDDD",
    "WWDDDWWDDD",
    "WDDDWWWWDD",
    ".WWWWWKKWW",
    "..WWWWWWW.",
    "....WWW..."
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
    const t = frame % 64;
    const x = Math.round(.84 * Math.sin(t * Math.PI / 32));
    const y = Math.round(.73 * Math.sin(t * Math.PI / 16));
    paint(body, 0, 6);
    paint(head, 5 + x, 1 + y);
    const blink = t === 19 || t === 20 || t === 48 || t === 49;
    if (blink) {
      dot(8 + x, 6 + y, "S", 2);
      dot(13 + x, 6 + y, "S", 2);
    } else {
      dot(8 + x, 6 + y, "W");
      dot(13 + x, 6 + y, "W");
    }
    return canvas;
  };
})();
return panda_plain_8bit;
},
function(){
const monkey_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9b4923", I: "#ffdf9e", O: "#ce7635", t: "#ffdab3",
    p: "#ff90b5", K: "#251728", P: "#ff8980", H: "#613022"
  };
  const tail = [
    ".JJJ...",
    "JJ.JJ..",
    "J...J..",
    "J..JJ..",
    "J......",
    "JJ...JJ",
    ".JJJJJ."
  ];
  const seated = [
    "...JJJJJ..",
    "..JJIIIJJ.",
    "..JOIIIIJ.",
    ".JJOIIIIJO",
    "JJJOIIIIJO",
    "JOJttIIttO",
    "JJJtIIIItJ",
    ".JJtt..Jtt"
  ];
  const head = [
    ".....JJ.....",
    "...JJJJJJ...",
    "..JJJJJJJJ..",
    "..JJtttJttJ.",
    "JJJtttttttJJ",
    "JpJttKtttKtJ",
    "JpJttKtttKtJ",
    ".JJtPtttttP.",
    "...JtttHHtt.",
    "....JJtttJ.."
  ];
  const tilted = [
    "......JJ....",
    "....JJJJJJ..",
    "...JJJJJJJJ.",
    "..JJtttJJtJ.",
    "JJJttttttttJ",
    "JpJttKtttttJ",
    "JpJttKtttKtJ",
    ".JJtPttttKt.",
    "...JtttHHtP.",
    "....JJtttt..",
    "......JJ...."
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
    const t = frame % 72;
    const tip = pulse(t, 12, 25, 33, 46);
    bend(tail, 1, 9, j => (j - 6) * .11 * Math.sin(t * Math.PI / 36 + j * .3));
    paint(seated, 5, 9);
    paint(tip > .52 ? tilted : head, 4 + Math.round(tip), 0);
    return canvas;
  };
})();
return monkey_8bit;
}
]);
