window.pixelBatch("361-8bit",[
function(){
const magician_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", K: "#251728", D: "#453049",
    t: "#ffdab3", G: "#ffbf2f", P: "#ff8980", g: "#7241b1",
    h: "#9c6cfa", s: "#f39964", i: "#cbb7ff", R: "#f43c49",
    f: "#49266a", C: "#daeaff", B: "#59587b", A: "#acbfe0"
  };
  const mage = [
    "......K....",
    "..KKDDDKK..",
    ".KKDDDKKK..",
    ".KKKKKtK...",
    ".KKKttttt..",
    ".KtttKtKt..",
    ".KGttPtttt.",
    ".Gghstttt..",
    ".hiigRRRD..",
    "ihhhgDWDDDD",
    ".gigDDWDDDD",
    ".fggDDDDDDC",
    ".fgDDDKKKDC",
    ".ff.BB..BB.",
    "...KKK..KKK"
  ];
  const hat = [
    ".BBBBBB.",
    "KKKKKKKK",
    ".BBKKKD.",
    ".RRRRRR.",
    ".BBDDDD.",
    ".KKKKKK."
  ];
  const dove = [
    "....WK.",
    "...CWWG",
    "WCWWW..",
    ".CWWC.."
  ];
  const wing = [
    "W...",
    "WWW.",
    "AWWW",
    ".AWW"
  ];
  const hand = [
    "DDWWC",
    ".DBAC"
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
    const t = frame % 60;
    const k = (t + 30) % 60;
    const lift = Math.min(1, Math.max(0, (k - 17) / 11), Math.max(0, (52 - k) / 9));
    paint(mage, 0, 1);
    paint(hat, 8, 9);
    if (lift > 0) {
      const top = 9 - Math.round(6 * lift);
      for (const part of [dove, wing]) {
        part.forEach((row, j) => {
          const y = top + j - (part === wing ? 2 : 0);
          if (y > 9) return;
          const dx = part === wing ? Math.round((3 - j) * Math.sin(t * Math.PI / 3) / 3) : 0;
          for (let i = 0; i < row.length; i++) dot(9 + i + dx, y, row[i]);
        });
      }
    }
    const flick = Math.max(0, 1 - Math.abs(k - 16) / 9);
    const wrist = 11;
    for (let r = 0; r <= 7; r++) {
      dot(5 + r, wrist - Math.round(r * (0.56 - 0.38 * flick)), r > 5 ? "W" : r > 2 ? "B" : "K");
    }
    paint(hand, 2, wrist);
    if (k >= 16 && k <= 24) {
      const y = 8 - Math.round((k - 16) / 3);
      dot(10, y, "Y", 3);
      dot(11, y - 1, "Y", 1, 3);
    }
    return canvas;
  };
})();
return magician_8bit;
},
function(){
const starspider_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", B: "#59587b", W: "#fffefd", D: "#453049",
    g: "#7241b1", i: "#cbb7ff", h: "#9c6cfa", Y: "#fff28a",
    f: "#49266a", G: "#ffbf2f", K: "#251728", Z: "#10959a"
  };
  const spider = [
    "..ihhhh.....",
    ".ihhYhhg....",
    "hhhgYgggg...",
    "hgYYYYYgff..",
    "gggYYYffWWfW",
    ".fGYfYGfKZfK",
    "..fffffffWfW",
    ".....ffffff."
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
    const y = 3 + Math.round((1 - Math.cos(a)) * 1.5);
    for (let j = 0; j <= y; j++) dot(6, j, j % 3 === 0 ? "A" : "W");
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const wave = Math.round(0.65 * Math.sin(2 * a + i * 1.9));
        const knee = y - 1 + 3 * i;
        const x = side < 0 ? 1 + (i === 3 ? 1 : 0) : 14 - (i === 0 ? 1 : 0);
        dot(x, knee + wave, "D");
        dot(x + side, knee + wave + 1, "D", 1, 1);
        for (let j = 1; j <= 3; j++) {
          const end = y + 1 + i;
          const v = knee + wave + Math.round((end - knee - wave) * j / 3);
          dot(x - side * j, v, j === 1 ? "B" : "g");
        }
      }
    }
    paint(spider, 2, y);
    if (t >= 17 && t <= 27) {
      dot(5, y + 3, "W", 3);
      dot(6, y + 2, "W", 1, 3);
    }
    return canvas;
  };
})();
return starspider_8bit;
},
function(){
const stagbeetle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", R: "#f43c49", S: "#8893b6",
    B: "#59587b", j: "#482333", J: "#aa5128", H: "#733828",
    U: "#4db349", V: "#154336", O: "#ca7026"
  };
  const body = [
    "...D.....D.",
    ".D..D..DD..",
    ".DDDDDDDDR.",
    ".DSSDDDBDDK",
    "DDDDDDDDDRK",
    "KKKKKKDDDDK",
    ".jjjjjjjRJ.",
    "..H..H..HD.",
    ".DD.DD..DD.",
    "D..D...D..."
  ];
  const twig = [
    "..UU",
    ".UV.",
    "HOH.",
    ".HO.",
    ".HO.",
    ".HO.",
    ".HO.",
    ".HO.",
    ".H.."
  ];
  const upper = [
    "..KKKK",
    ".KK..K",
    "KK.K.."
  ];
  const lower = [
    "KK.K.K",
    "KK..KK",
    ".KKKK."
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
    const k = (frame % 60 + 22) % 60;
    const lift = Math.min(1, Math.max(0, (k - 14) / 12), Math.max(0, (46 - k) / 11));
    const angle = -0.55 * lift;
    const gap = Math.round(4 * Math.max(0, Math.min(1, (11 - k) / 6) + Math.min(1, (k - 49) / 6)));
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = 0; y < 16; y++) {
      for (let x = 8; x < 16; x++) {
        const u = 9 + Math.round((x - 9) * c + (y - 8) * s);
        const v = 8 + Math.round((y - 8) * c - (x - 9) * s);
        const stick = twig[v - 3];
        if (stick && stick[u - 12]) dot(x, y, stick[u - 12]);
        const offset = Math.round(gap * 0.33);
        const edge = v < 8 ? upper[v - 5 + offset] : lower[v - 8 - offset];
        if (edge && edge[u - 9]) dot(x, y, edge[u - 9]);
      }
    }
    paint(body, 0, 3);
    return canvas;
  };
})();
return stagbeetle_8bit;
},
function(){
const pendulum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", n: "#bcf4ff", G: "#ffbf2f", T: "#ea9647",
    Y: "#fff28a", H: "#733828", O: "#ca7026", g: "#7241b1",
    i: "#cbb7ff", W: "#fffefd", h: "#9c6cfa", f: "#49266a"
  };
  const pendant = [
    "...GGG...",
    "..G...G..",
    "..G...G..",
    "...GTG...",
    "...G.G...",
    "...GGG...",
    "..GYYGG..",
    "..HHHHH..",
    ".GYYYYGG.",
    "GGGGOGGGG",
    "giWihhhgf",
    ".iiihhhf.",
    ".iihhhgf.",
    "..ihhhg..",
    "...hhg...",
    "...hg....",
    "....f...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const swing = -0.48 * Math.cos(t * Math.PI / 24);
    const c = Math.cos(swing), s = Math.sin(swing);
    dot(7, 0, "G", 3);
    dot(6, 1, "G", 1, 2);
    dot(10, 1, "G", 1, 2);
    dot(7, 3, "G", 3);
    dot(8 - Math.round(2 * s), 3, "T");
    const k = (t + 6) % 48;
    const stripe = 10 + Math.round(k * 0.46);
    for (let y = 0; y < 17; y++) {
      for (let x = 0; x < 17; x++) {
        const i = 4 + Math.round((x - 8) * c + (y - 1) * s);
        const j = 1 + Math.round((y - 1) * c - (x - 8) * s);
        const color = pendant[j] && pendant[j][i];
        if (j < 4 || !color || color === ".") continue;
        const flash = k <= 11 && j === stripe;
        dot(x, y, flash ? i === 4 ? "n" : "d" : color);
      }
    }
    return canvas;
  };
})();
return pendulum_8bit;
},
function(){
const curry_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", J: "#aa5128", T: "#ea9647",
    c: "#258ee8", o: "#ff6b22", n: "#bcf4ff", R: "#f43c49",
    H: "#733828", Y: "#fff28a", b: "#2a56ae", a: "#202e63",
    A: "#acbfe0", S: "#8893b6", B: "#59587b"
  };
  const meal = [
    "....WWWW........",
    "...WWWWWWCC.....",
    "..WWWWWWJJTTC...",
    ".WWWWCCJJJJTJC..",
    "cCWWWWJJJooJJJc.",
    "cnWRRJJJJJoHJHnc",
    "ccnRRHJoJJJYHncc",
    "bccnnHHHHHHHnccb",
    ".bccccnnnnccccb.",
    "...bbbbbbbbbb...",
    ".....aaaaaa....."
  ];
  const spoon = [
    "........WS",
    ".......WS.",
    "......WS..",
    ".....WS...",
    "....SA....",
    ".AAAA.....",
    "CSSSB.....",
    ".BBB......"
  ];
  const bite = [
    ".WTo.",
    "WWJJH",
    ".CJH."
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
    const k = (frame % 60 + 25) % 60;
    const u = Math.max(0, Math.min(1, (k - 15) / 14, (50 - k) / 12));
    const dx = Math.round(-4 * (1 - u) + 2 * Math.sin((k - 15) * Math.PI / 30));
    const x = 5 + Math.round(dx / 3);
    const y = 4 - Math.round(4 * u);
    paint(meal, 0, 4);
    paint(spoon, x, y);
    if (k >= 13 && k <= 50) paint(bite, x, y + 4);
    return canvas;
  };
})();
return curry_8bit;
},
function(){
const ferry_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", n: "#bcf4ff", d: "#64ceff", Z: "#10959a",
    D: "#453049", G: "#ffbf2f", R: "#f43c49", Q: "#0b5263",
    b: "#2a56ae", a: "#202e63", M: "#7e1933"
  };
  const ship = [
    "..DDD..G........",
    "..RRR..D........",
    "..WWWWWWWWW.....",
    "..RRRWQQQQW.....",
    "..RRRWdQdQW.....",
    ".WWWWWWWWWWWW...",
    ".WQQWQQWQQWQWWWW",
    "WWWWWWWWWWWWWWW.",
    ".bbbbbbbbaaaaaW.",
    ".WWWWWWWWWWWWW..",
    "..MMMMMMMMMMM..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48, a = t * Math.PI / 24;
    const rise = Math.round(.65 * Math.cos(a));
    ship.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const pitch = Math.round((7 - x) * .10 * Math.sin(a));
        dot(x, y + 2 + rise + pitch, row[x]);
      }
    });
    const water = 13 + rise;
    dot(0, water, "d", 15);
    dot(2, water + 1, "Z", 10);
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      const x = 14 - Math.round(14 * k / 48);
      const y = water + (Math.sin(k / 4) > 0 ? 1 : 0);
      dot(x, y, "n", 2);
      dot(x, y, "W");
      if (k < 11) dot(x, water - 1 - Math.round(Math.sin(k / 3)), "W");
    }
    return canvas;
  };
})();
return ferry_8bit;
},
function(){
const bamboofountain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", W: "#fffefd", n: "#bcf4ff", Y: "#fff28a",
    L: "#adec55", V: "#154336", N: "#237942", I: "#ffdf9e",
    H: "#733828", U: "#4db349", A: "#acbfe0", S: "#8893b6",
    B: "#59587b", T: "#ea9647", J: "#aa5128", D: "#453049"
  };
  const spout = [
    ".UUU........",
    ".LUNUUUUNUUU",
    ".UNNNNNNVNNI",
    ".UU.........",
    ".UN.........",
    ".NN.........",
    ".UU.........",
    ".UN.........",
    ".UN.........",
    ".NN.........",
    ".UN.........",
    ".UN.........",
    ".UUASS......",
    ".AASSSB.....",
    "SSSSSBB.....",
    ".BBBB......."
  ];
  const post = [
    ".T.",
    "JDJ",
    "JAT",
    ".HT",
    ".HT",
    ".HT",
    ".HT",
    ".HJ",
    ".HJ"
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
    const t = frame % 72, k = (t + 9) % 72;
    const tip = Math.min(1, Math.max(0, (k - 34) / 10), Math.max(0, (58 - k) / 6));
    const slope = Math.round(-4 + 7 * tip) + (k === 59 ? -1 : 0);
    paint(spout, 0, 0);
    for (let j = 3; j < 7 + Math.round(tip * 4); j++) {
      dot(10, j, (t + 45 - j * 3) % 7 === 0 ? "W" : "d");
    }
    for (let x = 2; x < 15; x++) {
      const y = 8 + Math.round((x - 8) * slope / 6);
      const joint = x === 5 || x === 11;
      dot(x, y - 1, joint ? "V" : "L");
      dot(x, y, joint ? "V" : "U");
      dot(x, y + 1, "N");
    }
    const end = 8 + slope;
    dot(13, end - 1, "I", 2);
    dot(14, end, "H");
    dot(14, end + 1, "I");
    if (k > 40 && k < 56) {
      for (let y = end + 1; y < 15; y++) {
        dot(15, y, (y + t) % 6 < 4 ? "n" : "d");
      }
    }
    paint(post, 7, 7);
    if (k > 56 && k < 62) {
      dot(1, 10, "Y", 3);
      dot(2, 9, "Y", 1, 3);
    }
    return canvas;
  };
})();
return bamboofountain_8bit;
},
function(){
const spinningtop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", P: "#ff8980", I: "#ffdf9e", T: "#ea9647",
    O: "#ca7026", J: "#aa5128", Y: "#fff28a", G: "#ffbf2f",
    R: "#f43c49", c: "#258ee8", D: "#453049", A: "#acbfe0"
  };
  const top = [
    "......III......",
    "......TOJ......",
    "......TOJ......",
    "....YYTOJYY....",
    "..YYGGTOJGGYY..",
    ".YGGGGJJJGGGGY.",
    "YYGGGGGGGGGGGYY",
    ".RRYYYYYYYYYRR.",
    ".RRRRRRRRRRRRR.",
    "..ccRRRRRRRcc..",
    "...ccccccccc...",
    "....GGcccGG....",
    ".....JJJJJ.....",
    "......DAD......",
    ".......A.......",
    ".......D......."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = frame % 48 * Math.PI / 24;
    const lean = .17 * Math.sin(3 * a) * (1 - Math.cos(a)) / 2;
    const offset = y => 1 + Math.round((14 - y) * lean);
    top.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) dot(x + offset(y), y, row[x]);
    });
    for (let j = 0; j < 3; j++) {
      const p = 4 * a + j * 2 * Math.PI / 3;
      const x = 7 + Math.round(5 * Math.cos(p));
      const y = 5 + Math.round(1.5 * Math.sin(p));
      if (y >= 6 || x < 6 || x > 8) dot(x + offset(y), y, "F");
      if (Math.sin(p) > .18) dot(x + offset(8), 8, "P");
    }
    return canvas;
  };
})();
return spinningtop_8bit;
},
function(){
const jukebox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", X: "#3bd7bf", n: "#bcf4ff", Q: "#0b5263",
    G: "#ffbf2f", R: "#f43c49", Z: "#10959a", D: "#453049",
    K: "#251728", B: "#59587b", O: "#ca7026", Y: "#fff28a",
    J: "#aa5128", M: "#7e1933"
  };
  const jukebox = [
    "....RRRRR....",
    "..RRRZZZRRR..",
    ".RRZZDDDZZRR.",
    ".RZDDKKKDDZR.",
    "RZDKKKKKKKDZR",
    "RZDKBKKKBKDZR",
    "RZKKKRRRKKKZR",
    "OOYYYYYYYYYOO",
    "RZDDDDDDDDDZR",
    "RZDJDDYDDJDZR",
    "RZDDJGGMJDDZR",
    "RZDJDDMDDJDZR",
    "RZDDJDDDJDDZR",
    "RZDDDDDDDDDZR",
    "OGYYYYYYYYYGO",
    ".MMMMMMMMMMM."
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

  const arch = [[1,5], [1,4], [2,3], [3,2], [4,2], [5,1], [6,1],
    [7,1], [8,2], [9,2], [10,3], [11,4], [11,5]];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48, a = t * Math.PI / 24;
    paint(jukebox, 0, 0);
    arch.forEach(([x, y], j) => {
      const phase = (t + 48 - 2 * j) % 48;
      dot(x, y, phase < 12 ? "W" : phase < 25 ? "X" : "Q");
    });
    for (let j = 0; j < 6; j++) {
      const c = (t + 2 * j) % 16 < 9 ? "n" : "X";
      dot(1, 8 + j, c);
      dot(11, 8 + j, c);
    }
    const y = 2 - Math.round(2 * Math.abs(Math.sin(a)));
    const x = 14 - (Math.sin(2 * a) < -.65 ? 1 : 0);
    dot(x, y, "G", 2);
    dot(x, y + 1, "G", 1, 3);
    dot(x + 1, y + 1, "G");
    dot(x - 1, y + 3, "G", 2, 2);
    dot(x - 2, y + 4, "G", 2);
    dot(x - 2, y + 3, "Y");
    return canvas;
  };
})();
return jukebox_8bit;
},
function(){
const dashboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", U: "#4db349", d: "#64ceff", L: "#adec55",
    W: "#fffefd", S: "#8893b6", C: "#daeaff"
  };
  const panel = [
    "..WWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSWWWWWWWWWWWWW",
    "WWSSSSSSSSSSSSWW",
    "WWWWWWWWWWWWWWWW",
    ".CWWWWWWWWWWWWC.",
    "..CCCCCCCCCCCC.."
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

  const trend = [7, 6, 5, 4, 5, 6, 5, 4, 3, 2];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72, k = (t + 48) % 72;
    paint(panel, 0, 1);
    for (let i = 0; i < 3; i++) {
      const x = 4 + 3 * i;
      const h = Math.round((2 + 1.5 * i) * Math.min(1, Math.max(0, (k - i * 7) / 12), (72 - k) / 9));
      if (h > 0) {
        dot(x, 11 - h, "c", 2, h);
        dot(x, 11 - h, "d", 2);
      }
    }
    const reach = Math.round(10 * Math.max(0, Math.min(1, (k - 22) / 22, (69 - k) / 6)));
    for (let i = 0; i < reach; i++) dot(4 + i, trend[i], "U");
    if (reach === 10) {
      dot(11, 2, "U", 3);
      dot(13, 3, "U", 1, 2);
    }
    if (k >= 44 && k < 53) dot(13, 2, "L");
    return canvas;
  };
})();
return dashboard_8bit;
}
]);
