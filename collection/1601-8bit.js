window.pixelBatch("1601-8bit",[
function(){
const tannedhide_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e78642", O: "#c05c29", I: "#ffd588", J: "#9e3d23",
    F: "#fff1c0"
  };
  const hide = [
    "......TTTT......",
    "..TT..TOOT..TT..",
    ".TOOTTOOOOTTOOT.",
    "TIOOOOOOOOOOOOOT",
    ".JOOOTOOOOOOOOJ.",
    "..JOOOTOOOOOOJ..",
    "...TOOOOOOOOJ...",
    "...TOOOOOOOOJ...",
    "...TOOOTOOOOJ...",
    "..TOOOOOOOOOOJ..",
    "..TOOOOOOOOOOJ..",
    ".TOOOOOOOOOOOJJ.",
    "TIOOOJOOOOOJOJJJ",
    ".JOJJ.JOOJ..JJJ.",
    "..JJ...JJ....J.."
  ];
  const flap = [
    "..II.",
    ".IIFT",
    "IIITT",
    "TTTJ."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 48;
    const curl = pulse(t, 4, 17, 21, 33);
    hide.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (x + y <= 28 - 4 * curl) dot(x, y, row[x]);
      }
    });
    if (curl > .08) stretch(flap, 4, 3, curl, curl, 14, 12);
    return canvas;
  };
})();
return tannedhide_8bit;
},
function(){
const fleece_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#ffefce", I: "#ffd39a", W: "#fffef6"
  };
  const cloud = [
    "....FFF..FFF....",
    "..FFIIIFFIIIF...",
    ".FIIIIIIIIIIIF..",
    ".FIIIIIIIIIIIII.",
    "FFIIIIIIIIIIIIIF",
    "FIIIIIIIIIIIIIFI",
    "FIIIIIIIIIIIIIII",
    ".IIFIIIIIIIFIII.",
    "..IIIFIIIIFIII..",
    "....IIIIIIII...."
  ];
  const left = [
    ".FFF.",
    "FFWFF",
    "FIFFI",
    "FIIIF",
    ".III."
  ];
  const right = [
    "..FFF.",
    ".FFFWF",
    "FFIIIF",
    "IFFIFI",
    "..III."
  ];
  const top = [
    "..FFFF..",
    ".FFWFFF.",
    "FFFIIFIF",
    "FFFFFFFI",
    ".IFIIIIF",
    "..IIII.."
  ];
  const front = [
    "..FFFFF.",
    ".FFFFFFI",
    "FFIIFFFI",
    "FFIFFFII",
    ".FFFIII.",
    "..IIII.."
  ];
  const curl = [
    ".FFF.",
    "FWFFF",
    "FIIFI",
    ".FFI.",
    "..I.."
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
    const t = frame % 46;
    const lift = pulse(t, 2, 15, 17, 33);
    const fluff = pulse(t, 8, 20, 22, 38);
    const out = Math.round(.72 * fluff);
    paint(cloud, 0, 5);
    paint(left, 2 - out, 4 - out);
    paint(right, 9 + out, 4 - out);
    paint(top, 4, 3 - Math.round(lift));
    paint(front, 6 + out, 7 - Math.round(lift));
    paint(curl, 2 - out, 8 - out);
    return canvas;
  };
})();
return fleece_8bit;
},
function(){
const clothroll_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#148cef", n: "#a6f2ff", d: "#4dcfff", b: "#1552af"
  };
  const roll = [
    "..cccccccccc.",
    ".cndddddddddc",
    "cddcccccccccc",
    "ccccccccccccc",
    "bbbbbbbbbbbb.",
    ".bbbbbbbbbb.."
  ];
  const face = [
    "..ddd..",
    ".dnnbb.",
    "dnnbbbd",
    "dnbbnbb",
    "dnbbnbb",
    ".bnnnb.",
    "..bbb.."
  ];
  const cloth = [
    "cndddddc.....",
    "cncccccd.....",
    "cncccccd.....",
    "cncccccd.....",
    "bncccccdc....",
    ".bncccccdc...",
    ".bnccccccdc..",
    "..bnccccccddd",
    "...bbbbbbbbbb"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    paint(roll, 1, 2);
    paint(face, 10, 2);
    const twist = Math.round(.7 * wave);
    dot(14, 4 - twist, "n");
    dot(13, 5, "n");
    dot(15, 6 - twist, "n");
    bend(cloth, 1, 5, j => (j - 1) * .13 * Math.sin(t * Math.PI / 24 - (j - 2) * .3));
    return canvas;
  };
})();
return clothroll_8bit;
},
function(){
const pearl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#cdefff", F: "#ffdfce", u: "#ffc2dc", W: "#fffefb",
    i: "#b49df5", A: "#d4c8fc", z: "#9dffeb"
  };
  const gem = [
    "......CCCCC......",
    "....CCCCCCFFF....",
    "..CCCCCCCCFFFuu..",
    "..CCCWWCWWWFFuu..",
    ".CCCWWWWWWWWFFuC.",
    ".CCWWWWWWWWWFFuC.",
    "CCCWWWWWWWWWWFuuC",
    "CCCWWWWWWWWWWFuCC",
    "CCWWWWWWWWWWWuCCi",
    "CCCWWWWWWWWWFFCCi",
    "CWWWWWWWWWFFCCCCi",
    ".CCWWWWWFFFCCCii.",
    ".iCCCFFFFCCCCiii.",
    "..iCCCCCCCCCiiA..",
    "..AiCCCCiiiiAAA..",
    "....AiiiiiAAA....",
    "......AAAAA......"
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
    const gloss = Math.floor(4 * pulse(t, 11, 19, 20, 29));
    paint(gem, 0, 0);
    const radius = 1 + Math.round(gloss / 2);
    dot(3 - radius, 4, "W", 1 + radius * 2);
    dot(3, 4 - radius, "W", 1, 1 + radius * 2);
    if (t > 8 && t < 49) {
      for (let i = 0; i < 15; i++) {
        const a = .23 + (t - 9) * .057 - i * .04;
        if (a < .2 || a > 2.38) continue;
        dot(8 + Math.round(6 * Math.cos(a)), 8 + Math.round(6 * Math.sin(a)), i < 4 ? "W" : i < 9 ? "z" : "u");
      }
    }
    return canvas;
  };
})();
return pearl_8bit;
},
function(){
const fishscale_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#21bfbb", z: "#86f7fc", L: "#b3ffc0", W: "#fffef6",
    Z: "#1167a1"
  };
  const scale = [
    ".........XXXXX..",
    ".......XzzzzzXX.",
    ".....XzzzzzLLLXX",
    "....XzWWzzLLLLXX",
    "...XzzzzXLZLLZXX",
    "..XzzXZXXXZLZXXz",
    ".XzzZXXzzzZZXzzz",
    ".XzZXXzLLZzzzXzZ",
    "XXzXXzLLLLXXXzXZ",
    "XXzXXzLLLLLzzXX.",
    "XXzXXXzzzzzXXXZ.",
    "XXzXXXXXXzXXXZ..",
    ".ZXXzzzzXXXXZ...",
    ".ZXXXXXXXXZZ....",
    "..ZZXXXXXZ......",
    "....ZZZZ........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const lean = Math.sin(t * Math.PI / 27);
    const flash = Math.round(1.7 * t) - 40;
    scale.forEach((row, j) => {
      const y = j - 8;
      const dx = Math.round(.092 * lean * y);
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        const light = "XzLZ".includes(c) && Math.abs((i - 8 - .45 * y) * 2.75 - flash) < 3;
        dot(i + dx, j, light ? (c === "Z" ? "X" : c === "X" ? "L" : "W") : c);
      }
    });
    return canvas;
  };
})();
return fishscale_8bit;
},
function(){
const fang_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffcf78", T: "#f59330", J: "#b2501e", F: "#fff2c8",
    W: "#fffefa"
  };
  const fang = [
    "...IIIII.......",
    ".IIIIITTTT.....",
    "ITTTTTJJTT.....",
    "TJTJJTJTJT.....",
    "IITTTTIIII.....",
    "IFWWFFFFII.....",
    ".IFWFFFFI......",
    ".IFWFFFFI......",
    "..IFFFFFI......",
    "..IFWFFFFI.....",
    "...IFWFFFI.....",
    "....IFFFFII....",
    ".....IIFFFFI...",
    ".......IIFFFII.",
    ".........IIIIII",
    ".............II"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rock = pulse(t, 3, 14, 18, 33);
    turn(fang, 7, 8, -.10 * rock, 8, 8);
    if (t > 8 && t < 26) {
      const u = (t - 8) / 18;
      const x = 3 + Math.round(11 * u * u), y = 6 + Math.round(u * 8);
      dot(x, y, "W", 1 + Math.round(Math.sin(Math.PI * u)));
    }
    return canvas;
  };
})();
return fang_8bit;
},
function(){
const antler_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", O: "#cd702f", T: "#ec9345", J: "#ab4e27",
    W: "#fffefa"
  };
  const branch = [
    ".........I....",
    "....I....I....",
    "....I...IO....",
    "....O...OO..II",
    "....OO..O..IO.",
    ".I..OO.OOOOO..",
    ".I..OOOOO.....",
    ".T.OOTOOTTTII.",
    ".OOOO.........",
    "..OO..........",
    ".TOO..........",
    ".TO...........",
    "ITO...........",
    "TTOO..........",
    ".JJJ..........",
    "..J..........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    const shift = j => (13 - j) * .069 * sway;
    bend(branch, 1, 0, shift);
    for (const [u, y, beat] of [[1,5,10], [4,1,16], [9,0,22], [13,3,28], [12,7,34]]) {
      const a = pulse(t, beat - 4, beat, beat + 1, beat + 5);
      if (a > 0) {
        const x = 1 + u + Math.round(shift(y));
        dot(x, y, "W");
        if (a > .68) {
          if (u >= 12) dot(x - 1, y, "W");
          else dot(1 + u + Math.round(shift(y + 1)), y + 1, "W");
        }
      }
    }
    return canvas;
  };
})();
return antler_8bit;
},
function(){
const spiderweb_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    z: "#33e6ff", C: "#c7ddff", A: "#8da5d2"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const sway = pulse(t, 3, 15, 16, 28) - .38 * pulse(t, 26, 33, 34, 43);
    const center = 8 + Math.round(1.35 * sway);
    const spokes = [[0,-8],[6,-6],[8,0],[6,6],[0,8],[-6,6],[-8,0],[-6,-6]];
    function silk(x, y, u, v, color) {
      const length = Math.max(Math.abs(x - u), Math.abs(y - v));
      for (let i = 0; i <= length; i++) {
        const a = Math.round(x + (u - x) * i / length);
        const b = Math.round(y + (v - y) * i / length);
        const shine = t > 18 && Math.abs(a + b - t + 17) <= 1;
        dot(a, b, shine ? "z" : color);
      }
    }
    for (let i = 0; i < 8; i++) {
      const [x, y] = spokes[i], [u, v] = spokes[(i + 1) % 8];
      for (const r of [.5, 1]) {
        const cx = Math.round(8 + (center - 8) * (1 - r));
        const a = cx + Math.round(x * r), b = 8 + Math.round(y * r);
        const c = cx + Math.round(u * r), d = 8 + Math.round(v * r);
        const mx = Math.round((a + c) / 2 - (r === 1 && Math.abs(x + u) > 10 ? Math.sign(x + u) : 0));
        const my = Math.round((b + d) / 2 - (r === 1 && Math.abs(y + v) > 10 ? Math.sign(y + v) : 0));
        const ink = r === 1 ? "C" : "A";
        silk(a, b, mx, my, ink);
        silk(mx, my, c, d, ink);
      }
      silk(center, 8, 8 + x, 8 + y, "C");
    }
    return canvas;
  };
})();
return spiderweb_8bit;
},
function(){
const birdnest_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", O: "#cd702f", D: "#4c2935", J: "#ab4e27",
    H: "#7e3823", I: "#ffd588"
  };
  const bowl = [
    ".....TTTTOOO.....",
    "...OOTDDDDDTOO...",
    "..TODDDDDDDDDTO..",
    ".OTDDDDDDDDDDDTO.",
    "OTTOODDDDDDDOTTJO",
    ".TJTTTTOOOTTTTJO.",
    ".OOJOOOTTTJJOOOJ.",
    "..HTTOOHJJOOOTJ..",
    "...HOOOTTTOOOH...",
    ".....HHOOOHH....."
  ];
  const fork = [
    ".O...",
    ".J...",
    "TIJ..",
    "...O.",
    "...OT"
  ];
  const straw = [
    "...I.",
    "..IT.",
    "..O.I",
    ".TTT.",
    "O...."
  ];
  const fiber = [
    ".........II",
    ".II....TT..",
    "...TTTT...."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const wind = Math.sin(t * Math.PI / 26);
    paint(bowl, 0, 5);
    bend(fork, 1, 3, j => (4 - j) * .22 * wind);
    bend(straw, 11, 3, j => (4 - j) * .19 * Math.sin((t - 6) * Math.PI / 26));
    paint(fiber, 3 + Math.round(wind), 10);
    return canvas;
  };
})();
return birdnest_8bit;
},
function(){
const beehive_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbc22", Y: "#fff393", O: "#ce5b16", T: "#ee8e16",
    H: "#863125", D: "#4c2935"
  };
  const hive = [
    "......GGG......",
    ".....GYYGG.....",
    "...OGGGGGGGO...",
    "..GGGGGGGGGGG..",
    "..GTTTTTTTTTG..",
    ".GGYGGGGGGGGGG.",
    ".GGGGGGGGGGGGT.",
    "..TTTTTTTTTTT..",
    "GGGYGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    ".TTTTTTTTTTTTT.",
    ".GGYGGGGGGGGGT.",
    "..GGGGGGGGGGG..",
    "...TTTTTTTTT...",
    "....GGGGGGG....",
    "......TTT......"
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
    const t = frame % 56;
    const wind = t * Math.PI / 28;
    bend(hive, 1, 0, j => .085 * j * Math.sin(wind - Math.max(0, j - 7) * .056));
    const x = 10 + Math.round(.8 * Math.sin(wind - .13));
    dot(x - 1, 7, "H", 3);
    dot(x - 2, 8, "D", 5, 3);
    dot(x - 1, 11, "D", 3);
    return canvas;
  };
})();
return beehive_8bit;
}
]);
