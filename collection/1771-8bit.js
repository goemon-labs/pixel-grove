window.pixelBatch("1771-8bit",[
function(){
const papaya_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe579", F: "#fff2c8", T: "#ff9737", O: "#fa741c",
    K: "#321528", H: "#ac3218", G: "#ffbb37", N: "#80a022",
    L: "#b6c937", W: "#fffefa", A: "#acbfdf"
  };
  const fruit = [
    ".......YYYY....",
    "......YFFTTY...",
    ".....YFTTOOTY..",
    "....YYTOOOOOTY.",
    "...YYTOOOKOOTY.",
    "..YYTOHKOKHHOTY",
    ".YFTOHKHKHKKOTY",
    ".YTOOOKOOKHOOTY",
    "YYTOKHOKKOHKOTY",
    "YTOOHKKOHKKOOTY",
    "YTOOKOHKKHOOTYG",
    "GYYTOOHKHHOTYYN",
    "LGYTTTOOOOTYYGN",
    ".LGYYTTTTYYYGN.",
    "..LGGYYYYYGNN..",
    "...NLLLGLLNN...",
    ".....NNNNN....."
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
    const t = frame % 56;
    paint(fruit, 1, 0);
    const seeds = [[9,4], [7,5], [9,5], [6,6], [8,6], [6,7], [10,6],
      [9,7], [8,8], [11,8], [9,9], [5,9], [7,10], [7,11]];
    seeds.forEach(([x, y], i) => {
      const flash = t - i * 3;
      if (flash >= 0 && flash <= 7) {
        dot(x + 1, y, flash < 5 ? "W" : "A");
        if (flash === 2 || flash === 3) dot(x + 2, y, "Y");
      }
    });
    return canvas;
  };
})();
return papaya_8bit;
},
function(){
const durian_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffcf78", J: "#b2501e", O: "#d9711a", H: "#8e3920",
    G: "#ffbb37", Y: "#ffff96", F: "#fff2c8", L: "#d8ea55",
    U: "#afba39", N: "#758327"
  };
  const heart = [
    ".....IJJ.....",
    "....JOOJ.....",
    "....HJJJH....",
    "...GGOOOGG...",
    "..GYGGGGGOO..",
    ".GYYYGGFYGGO.",
    ".GYFGGYYYGGO.",
    ".GGGGOJGGGGO.",
    "GGGYGGGGGGOGO",
    "GGGYYGGFYGOOO",
    ".GGGGGYYYGOO.",
    ".GGGGGGGGOOO.",
    "..OGGGJJOOO..",
    "...OOOGOOO...",
    "....OOOOO....",
    ".....HHH....."
  ];
  const left = [
    ".....L..",
    "...L.LUH",
    ".L.LUUUH",
    ".UULUUNH",
    ".LUUUNLH",
    "LLUUNLLH",
    "..UNULUH",
    "LUULUUUH",
    ".ULUUNLH",
    "..UNLLUH",
    ".LULUUNH",
    "...UNLUH",
    "...U.UNH",
    ".....LUH",
    ".......N"
  ];
  const right = [
    "..U.....",
    ".NUN.U..",
    ".NUNNUN.",
    ".NNNUN..",
    ".UNUNUUU",
    ".NNNUUN.",
    ".UUNNNN.",
    ".UNNUNUU",
    ".NUNNUN.",
    ".NNUNU..",
    ".UNNNUN.",
    ".NUUN...",
    ".NN.U...",
    ".NU.....",
    ".N......"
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
    const t = frame % 62;
    const crack = pulse(t, 5, 21, 28, 47);
    const apart = Math.round(crack * 4);
    const split = j => apart * .49 * Math.max(0, 1 - ((j - 7) / 6.35) ** 2);
    paint(heart, 2, 0);
    bend(left, 1, 2, j => Math.max(-1, -split(j)));
    bend(right, 8, 2, j => Math.min(1, split(j) * .6));
    return canvas;
  };
})();
return durian_8bit;
},
function(){
const grapefruit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe579", F: "#fff2c8", P: "#f65353", s: "#ff784f",
    G: "#ffbb37", O: "#d9711a", W: "#fffefa"
  };
  const citrus = [
    ".....YYYYYYY.....",
    "...YYFFFFFFFYY...",
    "..YFFPFPPPFPFFY..",
    ".YFFPPFPsPFPPFFY.",
    "YFFPFPPFPFPPFPFFY",
    "YFPPPsFPFPFsPPPFY",
    "YFFFFFFFFFFFFFFFY",
    "YFPPPsFPFPFsPPPFY",
    "GFFPFPPFPFPPFPFFG",
    "GYFFPPFPsPFPPFFYG",
    ".GYYFPFPPPFPFYYG.",
    ".GGYYYFFFFFYYYGO.",
    "..GGGYYYYYYYGOO..",
    "...GGGGGGGGGOO...",
    ".....OOOOOOO....."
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
    const t = frame % 60;
    paint(citrus, 0, 1);
    for (let i = 0; i < 10; i++) {
      const phase = (t + 60 - 6 * i) % 60;
      if (phase >= 14) continue;
      const a = (i + .5) * Math.PI / 5;
      const r = 3.4 + Math.round(phase / 3) * .45;
      const x = 8 + Math.round(r * Math.cos(a));
      const y = 7 + Math.round(.74 * r * Math.sin(a));
      if (phase >= 4 && phase < 10) spark(x, y);
      else dot(x, y, "W");
    }
    return canvas;
  };
})();
return grapefruit_8bit;
},
function(){
const passionfruit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    g: "#802056", u: "#ffafb0", F: "#fff2c8", I: "#ffcf78",
    O: "#d9711a", f: "#53183d", h: "#bc4366", G: "#ffbb37",
    K: "#321528", Y: "#ffe579", T: "#f59330", W: "#fffefa"
  };
  const rind = [
    "......ggggg......",
    "....guFFFFFug....",
    "..guFFFFFFFFFug..",
    ".gFFFIIOOOIIFFFg.",
    "gFFIOOOOOOOOOIFFg",
    "gFFOOOOOOOOOOOFFg",
    "gFFOOOOOOOOOOOFFg",
    "gFFOOOOOOOOOOOFFg",
    "gfFFOOOOOOOOOFFfg",
    "gffFFIOOOOOIFFffg",
    ".gffuFFFFFFFuffg.",
    ".gfffgguuuggfffg.",
    "..fgghhhhhhggff..",
    "...fffffffffff...",
    ".....fffffff....."
  ];
  const jelly = [
    "..GGKG...",
    ".GKGYGGKG",
    "YGGGKGYGG",
    "GKGTGGKGT",
    "..GGKYGG."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    paint(rind, 0, 1);
    bend(jelly, 4, 5 + Math.round(.82 * Math.cos(phase)), j => .72 * Math.sin(phase + (j - 3) * .8));
    for (let i = 0; i < 3; i++) {
      const beat = (t + 16 * i) % 48;
      if (beat >= 9) continue;
      const x = [5, 9, 11][i], y = [7, 5, 8][i];
      if (beat > 1 && beat < 7) spark(x, y);
      else dot(x, y, "W");
    }
    return canvas;
  };
})();
return passionfruit_8bit;
},
function(){
const cacao_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#8e3920", O: "#e76213", F: "#fff2c8", W: "#fffefa",
    I: "#ffcf78", J: "#b24019", T: "#ff9923", G: "#ffbb37",
    Y: "#ffe579"
  };
  const core = [
    ".....H......",
    "....HOOH....",
    "...OOOOOO...",
    "..OOFFFFOO..",
    ".OOFWFIWWOO.",
    ".OFIIFFIIJO.",
    ".OFWWFIWWFO.",
    "OOFFFIFFFFOJ",
    "OOFWWFIWWFOJ",
    "OOFFFIFFFFOJ",
    ".OFWWFIWWOJ.",
    ".OOIFIFFFJO.",
    "..OOFFFFOJ..",
    "...JOOOOJ...",
    "....JOOJ....",
    ".....JJ....."
  ];
  const peel = [
    ".....O.....",
    "....OTO....",
    "...OTTGO...",
    "..OTTOGGO..",
    ".JTITOOGOJ.",
    ".JTITJYGOJ.",
    ".TITOJYGOJ.",
    ".JTTOJGGTOJ",
    ".JTOOJGGOOJ",
    ".JTOOJGGOOJ",
    ".JOOOJGGOTJ",
    ".JOOOOGGOJ.",
    "..JOOJGGOJ.",
    "...JOJGOJ..",
    "....JOJJ...",
    ".....JJ...."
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
    const t = frame % 66;
    const slide = pulse(t, 5, 22, 31, 50);
    const x = 4 + Math.round(slide);
    paint(core, x, 1);
    const shift = Math.round(2 * slide);
    bend(peel, 4 - shift, 1, j => (j - 12) * .29 * slide);
    paint([".H", "HOO"], x + 4, 0);
    return canvas;
  };
})();
return cacao_8bit;
},
function(){
const artichoke_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    g: "#84558a", N: "#50803d", U: "#9cbc47", L: "#d9ee61",
    V: "#233d32"
  };
  const bud = [
    "......g......",
    "...g.NUN.g...",
    "..gUNULUNUg..",
    ".gUUNUUNNUUg.",
    ".NUUNNgNNUUN.",
    "NNUggUUUggUNN",
    "NUULUNUNUULUN",
    "NUUUNNNNNUUUN",
    ".NUNNNUUNNUN.",
    ".NNUNNUUNUNN.",
    "..NNNUUUNNN..",
    "...VNNNNNV...",
    "....VVVVV....",
    ".....NUN.....",
    ".....NUN.....",
    "....NUUN.....",
    "....NNNN....."
  ];
  const left = [
    "g.....",
    "ggN...",
    "ULUNN.",
    "NUUUNN",
    ".NUUNN",
    "..VNN."
  ];
  const right = [
    ".....g",
    "...Ngg",
    ".NNULU",
    "NNUUUN",
    "NNUUN.",
    ".NNV.."
  ];
  const outer = [
    "...g...",
    "..ggN..",
    ".ULUUN.",
    "NUUUNNN",
    ".NUUNN.",
    "..NNN.."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const open = pulse(t, 2, 21, 26, 48);
    paint(bud, 2, 0);
    bend(left, 1, 6, j => (j - 5) * .23 * open);
    bend(right, 10, 6, j => (5 - j) * .23 * open);
    stretch(outer, 3, 5, 1, 1 - .17 * open, 8, 12);
    return canvas;
  };
})();
return artichoke_8bit;
},
function(){
const beansprout_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe579", G: "#ffbb37", O: "#d9711a", F: "#fffad8",
    J: "#b2501e", I: "#ffe4ad", W: "#fffefa"
  };
  const seed = [
    "..YYY.....",
    ".YYYGGYYY.",
    "GYYYOGYFFG",
    "GGGGOJJOOG",
    ".OOOGIJOJO",
    "..OO..OO.."
  ];
  const stalk = [
    ".......WI..",
    ".......WWI.",
    "........WI.",
    "........WWI",
    "........WWI",
    ".......WWI.",
    ".....WWWI..",
    "...WWWWI...",
    "..WWFI.....",
    ".IIF.......",
    "II........."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const sway = Math.sin(t * Math.PI / 27);
    const wave = Math.sin((t - 6) * Math.PI / 27);
    paint(seed, 5, 0);
    const x = Math.round(sway);
    line(3 + x, 15, 1 + x, 15 + Math.round(wave * .84), "I");
    bend(stalk, 3, 5, j => (j + 1) * sway * .098);
    return canvas;
  };
})();
return beansprout_8bit;
},
function(){
const taro_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdfac", F: "#fff2c8", W: "#fffefa", J: "#88432d",
    O: "#b0643c", T: "#ca8051", H: "#612f28"
  };
  const root = [
    "....IFFFFI....",
    "...FIWWWWFI...",
    "..JJIIIIIIJJ..",
    "..OTJJJJJJOO..",
    ".JJTTTTTTTOOJ.",
    ".TJJJOOOJJJJJ.",
    "JTOHHHHHHHOOOJ",
    "JJTTTTTTTOOOJJ",
    "JTTITTTOOOOJJJ",
    ".JJHHHHHHHHHJ.",
    ".OTTTTTTOOOJJ.",
    "..OOJJJJOJJJ..",
    "..JJHHHHHHJJ..",
    "...JOOOOOJJ...",
    "....JJJJJJ....",
    ".....HHHH....."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const roll = pulse(t, 3, 16, 20, 36) - .2 * pulse(t, 34, 40, 42, 49);
    const x = 1 + Math.round(roll);
    const quiver = Math.round(Math.cos(t * Math.PI / 2) * pulse(t, 10, 14, 24, 38));
    turn(root, 7, 10, .13 * roll, x + 7, 10);
    for (const [u, v] of [[2, 3], [7, 4], [4, 8], [9, 11], [6, 14]]) {
      dot(u + x + quiver, v + Math.round((u - 7) * .13 * roll), "H");
    }
    line(x + 11, 5, x + 13 + quiver, 3, "H");
    line(x + 2, 9, x - 1 + quiver, 8, "H");
    line(x + 11, 11, x + 13 + quiver, 10, "H");
    return canvas;
  };
})();
return taro_8bit;
},
function(){
const buttonmushroom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#8d4b2f", O: "#d9711a", H: "#8e3920", w: "#dfb081",
    I: "#ffe0ad", W: "#fffefa", F: "#fff2ce", y: "#bc8558"
  };
  const gills = [
    "..JOOOOOOOJ..",
    ".JOOOHHHOOOJ.",
    "JHOHHHOHHHOHJ",
    ".HOHHOHOHHOH.",
    "..JHOHHHOHJ.."
  ];
  const stem = [
    ".wIIIIw.",
    ".wIIIIw.",
    ".WFFIIw.",
    ".WFFFIw.",
    "wFFFFIIw",
    "wFFFFIIw",
    ".wIIIIw."
  ];
  const cap = [
    "....FFFFFFF....",
    "...FWWWWFFFF...",
    "..FWWWWWWFFFF..",
    ".FWWWWWWWWFFFI.",
    ".FWWWWWWWFFFFI.",
    "FFWWWWWWFFFFFFI",
    "FFFFFFFFFFFFFII",
    "IFFIIIIIIIIIIFw",
    "wIIIwwwwwwwwIIw",
    ".yy.........yy."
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
    const t = frame % 52;
    const lift = pulse(t, 3, 17, 21, 34) - .18 * pulse(t, 32, 37, 39, 48);
    const up = -Math.round(1.55 * lift);
    paint(gills, 2, 8 + Math.round(up / 3));
    for (const side of [-1, 1]) {
      line(8 + 3 * side, 10, 8 + 4 * side, 12, "y");
      line(8 + 3 * side, 10, 8 + 5 * side, 11, "y");
    }
    paint(stem, 5, 10);
    paint(cap, 1, 2 + up);
    return canvas;
  };
})();
return buttonmushroom_8bit;
},
function(){
const peanutbutter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeeff", O: "#ca6b22", A: "#acbfdf", T: "#ef963e",
    S: "#818db3", W: "#fffefa", I: "#ffc97a", J: "#99461d"
  };
  const jar = [
    "...CCCCCCC...",
    ".CCOOOOOOOCC.",
    "ACTTTTTTTTTCA",
    ".STTOOOTTOTS.",
    ".ACCCCCCCCCA.",
    "CCTTTTTTTTTCC",
    "CWTIIITTTOOOC",
    "CWTTOOOTTTIOC",
    "CWTTTTTOOOIOC",
    "CCTTIIOTTTTOC",
    "CWTTOOTTTOOJC",
    "CWOOTTTTOOJJC",
    "CCJJOOOOOJJCC",
    ".SCCCCCCCCCS.",
    "..SSSSSSSSS.."
  ];
  const swirl = [
    ".....O....",
    "....OTT...",
    "..OTIITO..",
    ".OTTTTOOO.",
    "OTTTIIITTO"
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
    const t = frame % 58;
    const melt = pulse(t, 0, 18, 30, 51);
    paint(jar, 2, 2);
    bend(swirl, 3, Math.round(melt * .8), j => -((4 - j) ** 2) * .12 * melt);
    return canvas;
  };
})();
return peanutbutter_8bit;
}
]);
