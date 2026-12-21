window.pixelBatch("1341-8bit",[
function(){
const anchor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", B: "#344061", S: "#5c7299", W: "#fffef9"
  };
  const ring = [
    ".AAA.",
    "AB.BB",
    "AB.BB",
    ".BBB."
  ];
  const stem = [
    "......SBB......",
    "..ASSSSSSSSSA..",
    "..BBBBBBBBBBB..",
    "......SBB......",
    "......SBB......",
    "......SBB......",
    ".A....SBB....A.",
    ".AB...SBB...AB.",
    "AABB..SBB..AABB",
    "B.BB..SBB..BB.B",
    "...BBBSBBBBB...",
    "....BBBBBBB....",
    "......BBB......",
    ".......B......."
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
    const step = Math.round(3 * Math.sin(t * Math.PI / 28));
    const sway = step * .13;
    stem.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 1 + i - Math.round(j * sway / 4);
        const y = 3 + j + Math.round((i - 7) * sway / 4);
        dot(x, y, row[i]);
      }
    });
    paint(ring, 6, 0);
    for (const side of [-1, 1]) {
      const glow = side > 0 ? pulse(t, 8, 13, 15, 21) : pulse(t, 35, 41, 44, 49);
      const x = 8 + side * 6 - Math.round(step * .25);
      const y = 10 + Math.round(side * step * .18);
      if (glow > .6) spark(x, y);
      else if (glow) dot(x, y, "W");
    }
    return canvas;
  };
})();
return anchor_8bit;
},
function(){
const lifebuoy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", R: "#ff492c", W: "#fffef9"
  };
  const cord = [
    ".....CCCCCCC.....",
    "...CC.......CC...",
    "..C...........C..",
    ".C.............C.",
    ".C.............C.",
    "C...............C",
    "C...............C",
    "C...............C",
    "C...............C",
    "C...............C",
    ".C.............C.",
    ".C.............C.",
    "..C...........C..",
    "...CC.......CC...",
    ".....CCCCCCC....."
  ];
  const ring = [
    "....RRRRR....",
    "..WWRRRRRWW..",
    ".WWWWRRRWWWW.",
    ".WWWW...WWWW.",
    "RRWW.....WWRR",
    "RRR.......RRR",
    "RRR.......RRR",
    "RRR.......RRR",
    "RRCC.....CCRR",
    ".CCCC...CCCC.",
    ".CCCCRRRCCCC.",
    "..CCRRRRRCC..",
    "....RRRRR...."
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
    const phase = t * Math.PI / 28;
    const bob = Math.round(.68 * Math.sin(phase));
    const lag = Math.round(.66 * Math.sin(phase - .65));
    paint(cord, 0, 1 + lag);
    paint(ring, 2, 2 + bob);
    return canvas;
  };
})();
return lifebuoy_8bit;
},
function(){
const shipswheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", J: "#9c4926", G: "#ffbf2f", Y: "#fff28a",
    H: "#703422"
  };
  const rim = [
    "...TTTTT...",
    "..TTJJJTT..",
    ".TJ.....JT.",
    "TT.......TT",
    "TJ.......JT",
    "TJ.......JT",
    "TJ.......JT",
    "TT.......TT",
    ".TJ.....JT.",
    "..TTJJJTT..",
    "...TTTTT..."
  ];
  const hub = [
    ".GGG.",
    "GYYYJ",
    "GYHJG",
    "GJJJG",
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const turn = pulse(t, 5, 26, 29, 58) + .14 * pulse(t, 24, 31, 32, 41) - .08 * pulse(t, 55, 60, 61, 68);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + turn;
      const x = 8 + Math.round(7.35 * Math.cos(a));
      const y = 8 + Math.round(7.35 * Math.sin(a));
      line(8, 8, x, y, "H");
      disc(x, y, 1, "J");
      dot(x, y, "T");
    }
    paint(rim, 3, 3);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + turn;
      dot(8 + Math.round(5 * Math.cos(a)), 8 + Math.round(5 * Math.sin(a)), "G");
    }
    paint(hub, 6, 6);
    return canvas;
  };
})();
return shipswheel_8bit;
},
function(){
const fishhook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9"
  };
  const loop = [
    ".CC.",
    "C..A",
    "C..A",
    ".AA."
  ];
  const hook = [
    "CA.........",
    "CA.........",
    "CA.........",
    "CA.........",
    "CA......C..",
    "CA.....CAA.",
    "CA....CACAA",
    "CA....A..CA",
    "CA.......CA",
    "CA.......CA",
    ".CA.....CA.",
    ".CCA...CAA.",
    "..CCCCCAA..",
    "....AAA...."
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
    const t = frame % 64;
    const angle = Math.sin(t * Math.PI / 32) * .145;
    bend(hook, 3, 3, j => j * angle);
    paint(loop, 2, 0);
    const u = t - 11;
    if (u >= 0 && u < 25) {
      const a = Math.min(Math.PI / 2, u * .13);
      const y = u < 12 ? 12 + Math.round(3.7 * Math.cos(a)) : 12 - Math.round((u - 12) / 3);
      const x = 8 + Math.round(4.5 * Math.sin(a)) + Math.round((y - 3) * angle) - (u > 19 ? 1 : 0);
      if (u > 20) dot(x, y, "W");
      else spark(x, Math.min(15, y));
    }
    return canvas;
  };
})();
return fishhook_8bit;
},
function(){
const fishingfloat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffec76", R: "#fc3342", E: "#c21734", P: "#ff8478",
    W: "#fffef9", C: "#dcf1ff", B: "#424560"
  };
  const bobber = [
    "....Y....",
    "....R....",
    "....R....",
    "....E....",
    "...RRR...",
    ".RRPRRRR.",
    ".RWPRRRR.",
    "RRWPRRRRR",
    "WWWWWWWWW",
    ".WWWWWWC.",
    ".CWWWWCC.",
    "...CCC...",
    "....B....",
    "...B.B...",
    "....B...."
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
    const t = frame % 60;
    const sink = pulse(t, 20, 25, 27, 34);
    const crest = pulse(t, 32, 36, 37, 44) - .54 * pulse(t, 43, 46, 47, 54);
    const phase = t * Math.PI / 30;
    const y = Math.round(Math.sin(phase) * .28 + 1.3 * sink - .62 * crest);
    const lean = .12 * Math.sin(phase * 2) + .14 * sink;
    bend(bobber, 4, 1 + y, j => (j < 4 ? j - 4 : j > 11 ? j - 11 : 0) * 1.8 * lean);
    return canvas;
  };
})();
return fishingfloat_8bit;
},
function(){
const minecart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a19aac", D: "#31233a", B: "#50455a", S: "#766c7d",
    C: "#eee2dd"
  };
  const box = [
    "...AAAAAAAAAAAAAA",
    ".AADDDDDDDDDDDDBB",
    "AAAAAAAAAAAAAAABB",
    "BBBBBBBBBBBBBBBB.",
    ".SSCAAAAAACASSBB.",
    ".SSASSSSSSAASSBB.",
    "..SASSSSSSAASBB..",
    "..SASSSSSSAASBB..",
    "..SCAAAAAACASBB..",
    "...BBBBBBBBBBB..."
  ];
  const wheel = [
    ".DDD.",
    "DBBBD",
    "DBBBD",
    "DBBBD",
    ".DDD."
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
    const t = frame % 48;
    const bounce = pulse(t, 7, 9, 10, 14) + pulse(t, 31, 33, 34, 39);
    const turn = t * Math.PI / 24;
    dot(3, 11, "B", 11, 2);
    paint(box, 0, 2 - Math.round(bounce));
    for (const x of [4, 11]) {
      paint(wheel, x - 2, 11);
      for (let i = 0; i < 4; i++) {
        const a = turn + i * Math.PI / 2;
        dot(x + Math.round(Math.cos(a) * 1.72), 13 + Math.round(Math.sin(a) * 1.72), "S");
      }
      dot(x, 13, "C");
    }
    return canvas;
  };
})();
return minecart_8bit;
},
function(){
const railtrack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", H: "#703422", S: "#778bb2", W: "#fffef9",
    B: "#515778", C: "#daefff", A: "#abc2df"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for (const [y, left] of [[1, 3], [4, 2], [7, 2], [10, 1], [14, 0]]) {
      dot(left, y, "O", 17 - 2 * left);
      dot(left, y + 1, "H", 17 - 2 * left);
      for (const side of [-1, 1]) {
        const x = 8 + side * (3 + Math.round(y * .14));
        dot(x - 2, y, "S", 4);
      }
    }
    const level = t * .56 - 4.7;
    for (const side of [-1, 1]) {
      for (let y = 0; y <= 16; y++) {
        const x = 8 + side * (3 + Math.round(y * .14));
        const d = y + (x - 8) * .18 - level;
        const flash = d >= 0 && d < 2;
        dot(x - 1, y, flash ? "W" : y === 10 ? "B" : "C");
        dot(x, y, flash ? "C" : y === 10 ? "B" : "A");
      }
      if (Math.abs(10 + side * .83 - level) < 1) spark(8 + side * 4, 10);
    }
    return canvas;
  };
})();
return railtrack_8bit;
},
function(){
const haybale_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe778", G: "#fdb729", T: "#df921d", O: "#bf6416"
  };
  const bale = [
    "....YYYGGG.....",
    "..YYGGGGGGGG...",
    ".GGGGTTTTGGGG..",
    "GGTTTGGGGGGGGG.",
    "GGGGGYGGGGGGGGG",
    "GYYGGGGTGGGGGGG",
    "GGTTTTGGGGGGGGG",
    "TGGGGGTGGGGGGGG",
    "TTTTTGGTGGGGGGG",
    ".TOGGGGGTGGGGG.",
    "..TOOOOTGGGGGG.",
    "....TTTOTGGGG..",
    ".......TTTTT..."
  ];
  const curl = [
    "..OOO..",
    ".O...O.",
    "O.OO..O",
    "O.O.O.O",
    "O...O.O",
    ".OOO..O",
    "....OO."
  ];
  const right = [
    ".OOOO..",
    "O....O.",
    "O..OO.O",
    "O.O.O.O",
    "O.O...O",
    ".O...O.",
    "..OOO.."
  ];
  const left = [
    "..OOO..",
    ".O...O.",
    "O.OO..O",
    "O.O...O",
    "O..OO.O",
    ".O....O",
    "..OOOO."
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
    const t = frame % 64;
    const roll = Math.sin(t * Math.PI / 32), dx = Math.round(roll);
    paint(bale, 1 + dx, 2);
    paint([left, curl, right][dx + 1], 8 + dx, 6);
    for (const [x, y, u, v] of [[2, 6, 1, 4], [5, 4, 4, 2], [9, 4, 8, 2], [12, 5, 13, 4], [14, 11, 15, 12], [6, 11, 4, 12]]) {
      const flick = Math.round(.7 * Math.sin(t * Math.PI / 8 + x));
      line(x + dx, y, u + dx, v - flick, "Y");
    }
    return canvas;
  };
})();
return haybale_8bit;
},
function(){
const woodclub_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", T: "#e99147", J: "#9c4926", I: "#ffc779",
    H: "#703422"
  };
  const club = [
    ".........OOOO..",
    ".......OTTOOOJ.",
    "......OTITOOOJJ",
    ".....OTTOOJJOJJ",
    "...TTTOOOJTJOOJ",
    "...JTOOOOOJJJJ.",
    "....TOOJJJJJJ..",
    "...TOOJHHOIJ...",
    "..TOOJJ..OJ....",
    "..OOJJ........."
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
    const t = frame % 60;
    const weight = pulse(t, 10, 18, 20, 44) - .28 * pulse(t, 0, 6, 7, 12) - .27 * pulse(t, 20, 23, 24, 29);
    const pose = Math.round(6 * weight) + 2;
    const dx = Math.round(pose * .25), dy = Math.round(pose * .34);
    line(0, 14, 4 + dx, 7 + dy, "J", 3);
    line(0, 14, 4 + dx, 7 + dy, "O", 2);
    paint(club, dx, dy);
    return canvas;
  };
})();
return woodclub_8bit;
},
function(){
const archerytarget_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", D: "#2b263a", c: "#178ada", R: "#fc3342",
    G: "#ffb91d", W: "#fffef9", S: "#6b769b", d: "#54c4f7",
    P: "#ff8478", Y: "#ffec76"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const colors = ["C", "D", "c", "R", "G"];
    const bands = ["W", "S", "d", "P", "Y"];
    const glow = bands.map((_, i) => pulse(t, 2 + 7 * i, 6 + 7 * i, 9 + 7 * i, 16 + 7 * i));
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const r = Math.hypot(x, y);
        if (r > 8.4) continue;
        const i = r > 6.65 ? 0 : r > 5.1 ? 1 : r > 3.55 ? 2 : r > 1.8 ? 3 : 4;
        const bright = glow[i] > 0 && r > 8.4 - 1.65 * i - 1.75 * glow[i];
        dot(8 + x, 8 + y, bright ? bands[i] : colors[i]);
      }
    }
    const hit = pulse(t, 34, 39, 41, 50);
    if (hit > 0) {
      const r = Math.round(hit);
      disc(8, 8, 1 + r, "G");
      dot(8, 8, "Y");
      if (r) spark(8, 8);
    }
    return canvas;
  };
})();
return archerytarget_8bit;
}
]);
