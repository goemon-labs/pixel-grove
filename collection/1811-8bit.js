window.pixelBatch("1811-8bit",[
function(){
const piranha_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#425175", S: "#6c86a6", W: "#fffcf5", D: "#403047",
    E: "#be1833", R: "#f44231", A: "#9ec6db", C: "#d5f5ff",
    G: "#ffbd32", K: "#271821"
  };
  const tail = [
    "B....",
    "BB...",
    ".BBB.",
    "..BBB",
    "..SBB",
    ".BBB.",
    "BB...",
    "B...."
  ];
  const jaw = [
    "..W.W.W",
    ".DDDDDD",
    "ERRRRRR",
    ".ERRRR.",
    "..EE..."
  ];
  const fish = [
    "...BBB.......",
    "....BBBB.....",
    "..BSSSSBBB...",
    ".SSAACCAAAA..",
    "SAACCAAAEGKA.",
    "SAAAAAAAAGKAA",
    "SAAAABBARRDWD",
    ".ERRRRRRR....",
    "..ERRRRR.....",
    "....EEE......"
  ];
  const fin = [
    "..AAB",
    ".BBB.",
    "BB..."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(.61 * Math.sin(a));
    const bite = pulse(t, 3, 12, 14, 17) + .45 * pulse(t, 18, 23, 24, 27);
    turn(tail, 4, 4, .24 * Math.sin(4 * a), 5, 9 + y);
    wave(jaw, 10, 9 + y, i => (i - 1) * .29 * bite);
    paint(fish, 4, 3 + y);
    turn(fin, 4, 0, .22 * Math.cos(2 * a), 9, 9 + y);
    return canvas;
  };
})();
return piranha_8bit;
},
function(){
const sardine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#205797", c: "#1e8abc", d: "#52d4e2", C: "#dfefff",
    A: "#a4c6df", G: "#ffbd32", K: "#271821", a: "#192a54",
    B: "#565576", W: "#fffcf5"
  };
  const tail = [
    "b...",
    "bc..",
    ".bdc",
    ".bdc",
    "bc..",
    "b..."
  ];
  const fish = [
    "...b..........",
    "...bbbbbbb....",
    ".bccccccccbb..",
    "bdCCCCCCAACGKA",
    "ACaCaCaCaCCGKC",
    ".CCCCCCACCCCC.",
    "...AAAABAAA...",
    "...B.........."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(.59 * Math.sin(a));
    const swish = Math.sin(a * 5);
    stretch(tail, 3, 3, .86 + swish * .14, 1 - swish * .09, 3, 8 + y + Math.round(.62 * swish));
    paint(fish, 3, 4 + y);
    dot(6, 7 + y, "C", 5);
    if (t < 20) {
      const x = 5 + Math.round(t * .32);
      dot(x, 9 + y, "W", 2);
      if (t > 4) dot(x - 1, 10 + y, "C");
    }
    return canvas;
  };
})();
return sardine_8bit;
},
function(){
const oyster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#605967", S: "#898494", A: "#b5b7c1", W: "#fffcf5",
    D: "#3b3344", w: "#dec0a1", y: "#9b7d71", F: "#fff1ca",
    I: "#ffdc98", C: "#dedfe4"
  };
  const base = [
    "......BBBB.......",
    "....SSAAABBBB....",
    "...SAWWWWWWWSS...",
    "..SAWWWWWWWWWWB..",
    ".SAWWWWWWWWWWWWB.",
    "BAWWWWWWWWWWWWWAB",
    "BSAWWWWWWWWWWWASB",
    ".BBSSAAAWWAAASSB.",
    "...DBBSSSSSABBBD.",
    ".....DBBBBBB.....",
    "........DB......."
  ];
  const meat = [
    "...wwww...",
    ".yyFFFFFw.",
    ".wFFFFFFII",
    "yFFFFFIIIw",
    ".yIIIIwwww",
    "..yyywwy.."
  ];
  const lid = [
    ".....SSBB.....",
    "...BBAASSBB...",
    ".BBSAACCCASBB.",
    ".BACCCCCWWCCSB",
    "BSSCCWWWWWWCSS",
    ".BSSCCCCCCCBSB",
    "..BSSSCSSSBB..",
    "....BBBBBB...."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open = pulse(t, 2, 19, 34, 54);
    paint(base, 0, 6);
    paint(meat, 3, 7);
    stretch(lid, 7, 7, 1 - .06 * open, .54 + open * .48, 8, 7 + Math.round((1 - open) * 2));
    if (open > .5) {
      const x = Math.round(2 * Math.sin((t - 18) * Math.PI / 22));
      dot(7 + x, 9, "W", 2);
      if (t >= 25 && t < 31) spark(11, 10, "F");
    }
    return canvas;
  };
})();
return oyster_8bit;
},
function(){
const hornet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd977ba", F: "#fff4c2d6", D: "#412839", T: "#ff9d21",
    O: "#e46c13", G: "#ffbd32", K: "#271821"
  };
  const back = [
    ".II...",
    ".FFI..",
    "..FFI.",
    "...FFI",
    "....II",
    ".....I"
  ];
  const wings = [
    ".FFF.....",
    "FFFFII...",
    ".IIIIII..",
    "....III..",
    ".III..II.",
    "IIIIIIIII"
  ];
  const wasp = [
    "...........D...DD",
    "..........D...D..",
    "...........TTTTO.",
    ".......DD.TTGKKO.",
    "....GGDDDDTTTKKO.",
    "..GGKKGDDDDDOTO..",
    ".KGKKGGKKDD..DDD.",
    "KKKGGKK........D.",
    "..KKK............"
  ];
  const level = [
    ".....FI..",
    "..FFFFFI.",
    ".IIIIIIII",
    ".......II",
    "..IIIIIII",
    "IIIIII..."
  ];
  const low = [
    "......FI.",
    "....FFFI.",
    "...FFFFII",
    "..IIII.II",
    ".II..III.",
    "...IIII..",
    "..III....",
    ".II......"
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const flap = Math.cos(t * Math.PI / 2);
    const y = Math.round(.66 * Math.sin(a));
    const swing = Math.sin(a - .7);
    const lift = Math.round(.54 * (1 - Math.cos(a)));
    const knee = 13 + y - lift;
    const backX = 5 - Math.round(.8 * swing);
    line(8, 10 + y, backX, knee, "D");
    line(backX, knee, backX - 2, knee + 1 - Math.round(swing), "D");
    line(10, 10 + y, 10, knee, "D");
    line(10, knee, 11 - Math.round(swing), knee + 1, "D");
    line(11, 9 + y, 14, knee - 1 + Math.round(swing), "D");
    stretch(back, 5, 5, .86, .75 + .24 * flap, 9, 7 + y);
    paint(wasp, 0, 4 + y);
    if (flap > .5) paint(wings, 1, 2 + y);
    else if (flap < -.5) paint(low, 1, 5 + y);
    else paint(level, 1, 4 + y);
    return canvas;
  };
})();
return hornet_8bit;
},
function(){
const bagworm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#6a3525", J: "#9c5228", j: "#3a2227", T: "#e3aa54",
    O: "#ca7d3d", I: "#ffdc98", y: "#9b7d71", k: "#63515a",
    K: "#271821"
  };
  const sack = [
    "...HHHHH..",
    "..HJjjjjH.",
    ".THOOjjHIJ",
    ".JHOJJJHyI",
    "JJTJOOTJHH",
    "HJOJTTJHJO",
    ".HJJOOJJOJ",
    ".JOJHJJOH.",
    "..HJJTJOH.",
    "..HHOJJH..",
    "...HJOJH..",
    "....HHH...",
    ".....H...."
  ];
  const grub = [
    ".kkk.",
    "OkKkI",
    "OOkkI",
    ".OO.."
  ];
  const lip = [
    "T...O",
    ".THHH"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const peek = pulse(t, 4, 20, 36, 55);
    const sway = Math.sin(t * Math.PI / 36) * .105;
    dot(8, 0, "y", 1, 6);
    bend(sack, 3, 4, j => -(j - 1) * sway);
    const drop = Math.round((1 - peek) * 4);
    grub.forEach((row, j) => {
      const y = 1 + j + drop;
      if (y > 5) return;
      const x = Math.round(8 + (peek - 1) * 2 - sway * (y - 5));
      paint([row], x, y);
    });
    turn(lip, 2, 1, sway, 8, 7);
    return canvas;
  };
})();
return bagworm_8bit;
},
function(){
const cherrytree_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#773434", J: "#aa5840", u: "#ffccd0", p: "#ff90ac",
    F: "#fff4dd", r: "#e85384"
  };
  const wood = [
    "H....HH....HH",
    ".HH.JHH...HH.",
    "..HHJHH..HH..",
    "....JHHHH....",
    ".....JHH.....",
    ".....JH......",
    "....JJH......",
    "....JHHH.....",
    "...JJ.HHH....",
    "..HH...HHH..."
  ];
  const flowers = [
    "......upppp......",
    "....uppuupppp....",
    "..uppFpupprpupp..",
    ".puuuppprrpppuu..",
    ".ppppprpuuuppFpp.",
    "upFppuuppFpppppuu",
    "ppupprppuupprpppp",
    "rppprrrrrrrrruppp",
    ".rrprr.....rrrpr.",
    "..rr.........rr.."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const a = t * Math.PI / 42;
    paint(wood, 2, 7);
    wave(flowers, 0, 0, i => Math.sin(2 * a + (i - 8) * .43) * Math.abs(i - 8) * .13);
    for (let j = 0; j < 2; j++) {
      const h = (t + 42 * j) % 84;
      if (h >= 51) continue;
      const x = (j ? 3 : 12) + Math.round(Math.sin(h * .19) + h * .028);
      const y = 7 + Math.round(h * .16);
      dot(x, y, Math.cos(h * .21) > 0 ? "u" : "p");
    }
    return canvas;
  };
})();
return cherrytree_8bit;
},
function(){
const pinetree_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733026", J: "#b8542c", O: "#da8336", U: "#2e9e54",
    N: "#13664b", L: "#8cda50", V: "#0d3a38"
  };
  const wood = [
    ".......HH.....",
    ".......HH.....",
    "..HHHH.HH.....",
    ".....HHHHHHH..",
    ".....JH.......",
    ".....JHH.....H",
    "..H..JJH...HH.",
    "..HHHHJHHHHH..",
    "......OH......",
    "......OH......",
    ".....JOH......",
    "....JJHHH.....",
    "..HHHH..HHH..."
  ];
  const back = [
    "..UU...",
    ".UNUUN.",
    "NNNNNNN"
  ];
  const top = [
    "...ULU...",
    ".UUUUNUN.",
    "NNNNNNNNN",
    ".V.V..V.."
  ];
  const mid = [
    ".ULUU..",
    "UUUUUN.",
    "NNNNNNN"
  ];
  const left = [
    "..ULUU.",
    ".UNUUUN",
    "NNNNNNN"
  ];
  const right = [
    "..LUU...",
    ".UUUUUN.",
    "NNNNNNNN"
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const a = t * Math.PI / 42;
    paint(wood, 1, 4);
    for (const [tuft, x, y, pivot, lag] of [
      [back, 1, 4, 5, 2], [top, 5, 0, 3, 3], [mid, 8, 4, 1, 1],
      [left, 1, 9, 5, 0], [right, 8, 7, 2, -1]
    ]) {
      const dx = Math.round(.61 * Math.cos(a + lag));
      wave(tuft, x + dx, y, i => Math.sign(i - pivot) * (Math.abs(i - pivot) > 2 ? .75 : .22) * Math.sin(2 * a + lag));
    }
    return canvas;
  };
})();
return pinetree_8bit;
},
function(){
const moss_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#8bd03c", L: "#b5e949", U: "#56af35", N: "#258247",
    Q: "#0b6351", J: "#a84e29", G: "#ffbd32"
  };
  const clump = [
    "......vLLv.......",
    "...vLLvvvUUvU....",
    "..vUUUvvUUULvvU..",
    ".UUNUUUUvLUvvUUU.",
    "vLUUUNUvLLvUUUNNU",
    "UUUNNNUvvUUUUNNNQ",
    "QNNNNUUUUUUUNNNQ.",
    "..QQNNNUUUNNQ....",
    "......QQQQ......."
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    for (const [x, y, angle] of [[4, 7, -.4], [6, 6, -.12], [8, 6, .31], [11, 8, .43]]) {
      const lean = angle + .19 * Math.sin(2 * a - (x - 8) * .53);
      const top = x + Math.round(5 * Math.sin(lean));
      line(x, y + 1, top, y - 4, "N");
      dot(top, y - 4, "J");
      dot(top, y - 5, "G", 2);
    }
    paint(clump, 0, 7);
    return canvas;
  };
})();
return moss_8bit;
},
function(){
const seaweed_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#b1ee55", U: "#3dbe5b", N: "#108159"
  };
  const left = [
    ".L....",
    "LU....",
    "LUN...",
    ".UNN..",
    "..UN..",
    "..ULN.",
    "..LUN.",
    "..UUN.",
    "...NN.",
    "....N.",
    "....NN",
    ".....N"
  ];
  const right = [
    "......U.",
    ".....LU.",
    ".....UN.",
    ".....UUN",
    ".....LUN",
    "....LUU.",
    "...UUN..",
    "..UUN...",
    "..UN....",
    ".NN.....",
    ".N......",
    "N......."
  ];
  const center = [
    "...N..",
    "..UN..",
    ".LUN..",
    "LUUN..",
    "ULUUN.",
    ".NUUUN",
    "..NUUN",
    "...UUN",
    "...UN.",
    "..LUN.",
    ".LUUN.",
    ".UUUN.",
    "..UN..",
    "..NN..",
    "..N..."
  ];
  const base = [
    "LU.........U",
    "ULU.......LU",
    ".NUN....NLU.",
    "..NNUUUNNN..",
    "...NNNNNN...",
    ".....NN....."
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    for (const [leaf, x, y, phase] of [
      [left, 1, 3, 0], [right, 8, 3, 1.4], [center, 5, 0, .65], [base, 2, 11, 2]
    ]) {
      bend(leaf, x, y, j => (15 - y - j) * .111 * Math.sin(a + (j + y - 8) * .39 - phase));
    }
    return canvas;
  };
})();
return seaweed_8bit;
},
function(){
const flowerbud_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#1a7c42", U: "#45b547", L: "#aced55", p: "#ff69a0",
    u: "#ffacca", r: "#d72864", W: "#fffcf5"
  };
  const stem = [
    ".......NU......",
    "UU.....NU......",
    ".NLUU..NU....UU",
    "..NLUU.NU.UULU.",
    "...NNNUNUUUUN..",
    "......NNNN.....",
    ".......NU......",
    ".......NU......",
    ".......NU......"
  ];
  const back = [
    "...ppp...",
    "..puuup..",
    ".rpppppr.",
    ".rpppppr.",
    "rrpppprrr",
    "rrppprrrr",
    ".rrrrrrr.",
    "..rrrrr.."
  ];
  const outer = [
    "....p.",
    "...up.",
    "..upp.",
    "..uppp",
    ".ppppr",
    ".rrrrr",
    ".rrr.."
  ];
  const front = [
    ".p....",
    ".up...",
    "pWup..",
    "puupp.",
    "pppppr",
    ".rpppr",
    "..rrr."
  ];
  const sepals = [
    "....U....",
    "N..ULU..N",
    ".NULUUNN.",
    "..NNNNN..",
    "...NNN..."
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
    const t = frame % 64;
    const bloom = pulse(t, 3, 24, 34, 58);
    paint(stem, 1, 8);
    stretch(back, 4, 8, 1 + .09 * bloom, 1 + .068 * bloom, 8, 9);
    bend(outer, 7, 2, j => (6 - j) * .19 * bloom);
    bend(front, 4, 2, j => (j - 6) * .21 * bloom);
    paint(sepals, 4, 6);
    return canvas;
  };
})();
return flowerbud_8bit;
}
]);
