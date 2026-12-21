window.pixelBatch("1731-8bit",[
function(){
const bullwhip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#cd702f", J: "#ab4e27", G: "#ffbf55", Y: "#fff393",
    H: "#7e3823", T: "#ec9345"
  };
  const coil = [
    ".....OOOOO....",
    "...OOJJJJJOO..",
    "..OJ..OOOO.JO.",
    ".OJ.OOJJJJOOJO",
    ".O.OJ.....JOJO",
    "OJ.O.......OJJ",
    "OJ.O.......OJJ",
    "OJ.JO.....OJ.J",
    ".OJ.JOOOOOJ.JJ",
    ".OOJ.JJJJJ.JJ.",
    "..JOO.....JJ..",
    "....JJJJJJ...."
  ];
  const grip = [
    "..GG.....",
    ".GYGJJ...",
    ".GGJOOJ..",
    "...JHOOJ.",
    "....JHOOJ",
    "......JGG",
    ".......GG"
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
    const t = frame % 44;
    paint(coil, 0, 2);
    const flick = pulse(t, 0, 14, 16, 32);
    let x = 10, y = 8;
    for (let i = 1; i <= 16; i++) {
      const u = i / 16;
      const sway = 1.45 * Math.sin(u * 5.52 + t * Math.PI / 22) * flick;
      const px = 10 + Math.round(u * (5 + sway));
      const py = 8 + Math.round(-6.4 * u + Math.sin(u * 6));
      line(x, y, px, py, i > 10 ? "J" : "T");
      x = px;
      y = py;
    }
    paint(grip, 8, 9);
    return canvas;
  };
})();
return bullwhip_8bit;
},
function(){
const nunchaku_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeeff", A: "#acbfdf", S: "#8b849f", T: "#ec9345",
    O: "#cd702f", B: "#51405d", D: "#302137", W: "#fffefa"
  };
  const fixed = [
    "...CCC",
    "...ASA",
    "...TOO",
    "...TOO",
    "..TOOO",
    "..TOO.",
    "..TOO.",
    "..TOO.",
    "..BDD.",
    ".BDDD.",
    ".BDD..",
    ".BDD..",
    ".BDD..",
    "BDD...",
    "BDD...",
    "ASS..."
  ];
  const loose = [
    "CCC",
    "ASA",
    "TOO",
    "TOO",
    "TOO",
    "TOO",
    "TOO",
    "BDD",
    "BDD",
    "BDD",
    "BDD",
    "BDD",
    "BDD",
    "BDD",
    "ASS"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const swing = pulse(t, 3, 16, 18, 36) - .22 * pulse(t, 34, 41, 44, 51);
    const pull = Math.round(.62 * swing);
    paint(fixed, 0, 1);
    turn(loose, 1, 1, -.07 - .26 * swing, 10 + pull, 3 - pull);
    line(5, 1, 8, 2 - pull, "A");
    line(8, 2 - pull, 10 + pull, 2 - pull, "A");
    dot(6, 1, "W");
    dot(8, 2 - pull, "C");
    return canvas;
  };
})();
return nunchaku_8bit;
},
function(){
const witchhat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#8952c1", g: "#65348c", O: "#e67926", H: "#773520",
    G: "#ffbf24", f: "#381c53"
  };
  const hat = [
    "........hh.......",
    ".......hhg.......",
    "......hhhg.......",
    "......hhhgg......",
    ".....hhhhgg......",
    ".....hhhhggg.....",
    "....hhhhhhggg....",
    "....OHHGGGHHH....",
    "..ggHHHGHGHHHgg..",
    "ghhhHHHGGGHHHgghg",
    "ghhhhhfffffhhhhgg",
    ".fgggggggggggggf.",
    "...fffffffffff..."
  ];
  const point = [
    "...hhh....",
    "..hhhhgg..",
    ".hhhggggg.",
    ".hhhgg..gg",
    "hhhg.....g"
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
    const droop = pulse(t, 2, 18, 22, 39) - .22 * pulse(t, 37, 43, 45, 51);
    paint(hat, 0, 3);
    point.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const fall = Math.round(droop * Math.max(0, i - 4) ** 2 / 10);
        dot(6 + i, j + fall, row[i]);
      }
    });
    return canvas;
  };
})();
return witchhat_8bit;
},
function(){
const saddle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", J: "#ab4e27", O: "#cd702f", H: "#7e3823",
    G: "#ffbf55", j: "#541f25", C: "#deeeff", A: "#acbfdf"
  };
  const seat = [
    ".............TTT.",
    "..TTT........JJ..",
    ".JOOOJ......HJO..",
    "JOOOOOJJJJJJJOOJ.",
    "HHGJJJJJJJJGHHHHO",
    ".HOOOHHHHHHHHHHH.",
    "..JHOOOOOOOHHHH..",
    "....JOOOOOOH.....",
    "....JOOOOOOH.....",
    "....JJOOOOJH.....",
    "....HJJJJJHH.....",
    ".....HHHHHH......"
  ];
  const stirrup = [
    "..j..",
    ".jjj.",
    ".GjG.",
    ".jjj.",
    "..j..",
    "..j..",
    ".CCC.",
    "A...A",
    "A...A",
    ".AAA."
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
    const t = frame % 56;
    paint(seat, 0, 1);
    const angle = Math.sin(t * Math.PI / 28) * .26;
    bend(stirrup, 6, 7, y => -(y - 1) * angle);
    return canvas;
  };
})();
return saddle_8bit;
},
function(){
const kunai_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", B: "#505478", A: "#abc4e5", D: "#35314e",
    W: "#fffefb"
  };
  const blade = [
    "..........S",
    ".......SSSB",
    ".....SSSABD",
    "...SSSSABBD",
    "..SSSSABBD.",
    ".SSSSABBB..",
    "SSSSABBBB..",
    ".BBABBBB...",
    ".DABBBB....",
    "..DDDD.....",
    "...DD......"
  ];
  const handle = [
    ".......WWW",
    "......WWBB",
    ".....AAWB.",
    "....WWBB..",
    ".BBBWWB...",
    "B...BB....",
    "B...B.....",
    "B...B.....",
    ".BBB......"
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
    const t = frame % 46;
    paint(handle, 0, 8);
    const roll = pulse(t, 0, 16, 20, 40);
    for (let y = 0; y <= 11; y++) {
      for (let x = 0; x <= 10; x++) {
        const shift = Math.round((x + y - 10) * .15 * roll);
        const ink = blade[y + shift]?.[x + shift];
        if (ink) dot(6 + x, y, ink);
      }
    }
    if (t < 26) {
      const x = 8 + Math.round(7 * t / 26);
      line(x, 16 - x, x + 1, 15 - x, "W");
    }
    return canvas;
  };
})();
return kunai_8bit;
},
function(){
const revolver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", B: "#505478", D: "#35314e", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", Y: "#ffed76", C: "#daeefe",
    A: "#abc4e5", W: "#fffefb"
  };
  const pistol = [
    ".SS..............",
    "..BBBBBBBB....BB.",
    "..BSSSSSSSDDDDDDD",
    "..BSSSSSSSBSSSSBD",
    "..DDSSSSSSDDDDDDD",
    "..BJJBBBBBDDDDDDD",
    "..OOJJ.D..D......",
    ".TOOJ.D...D......",
    ".OOJJ..DDD.......",
    "OOYJ.............",
    "OOJJ.............",
    "JJJ.............."
  ];
  const cylinder = [
    ".SSSS.",
    "CAAAAS",
    "CAAAAS",
    "CAAAAS",
    ".SSSS."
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
    const t = frame % 40;
    paint(pistol, 0, 2);
    paint(cylinder, 5, 3);
    const rotate = Math.round(2 * pulse(t, 4, 19, 23, 34));
    for (const row of [0, 2]) {
      const y = 4 + (row + rotate) % 4;
      dot(7, y, "B", 2);
    }
    if (t >= 10 && t <= 22) dot(5 + Math.round((t - 10) / 3), 4, "W", 2);
    return canvas;
  };
})();
return revolver_8bit;
},
function(){
const chessking_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#ffe8b8", I: "#ecbc86", O: "#b17b59", W: "#fffdee"
  };
  const king = [
    ".....F.....",
    "...FFFFF...",
    ".....F.....",
    "...IIFII...",
    ".FFFFFFFFF.",
    "..FFFFFII..",
    "...FFFFI...",
    "..IIIIIII..",
    "....FFF....",
    "....FFI....",
    "...FFFFI...",
    "...FFFFI...",
    "..FFFFFFI..",
    ".FFFFFFFII.",
    ".OOOOOOOOO.",
    "FFFFFFFFFII",
    ".IIIIIIIII."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const t = frame % 60;
    const bow = pulse(t, 1, 13, 16, 30) - .27 * pulse(t, 26, 33, 36, 44);
    bend(king, 3, 0, y => Math.max(0, 14 - y) * .14 * bow);
    if (t > 28 && t < 40) {
      if (t > 30 && t < 38) spark(8, 1);
      else dot(8, 1, "W");
    }
    return canvas;
  };
})();
return chessking_8bit;
},
function(){
const chessqueen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#ab92d3", S: "#69528b", B: "#422c59", D: "#271c3b",
    W: "#fffefa", i: "#c8a2ff"
  };
  const queen = [
    ".....A.....",
    "....ASA....",
    "..A..B..A..",
    "A.SB.B.BS.A",
    "B.BBSBSBB.B",
    ".BBBSBSBBB.",
    "..BBBBBBB..",
    "..AAAAAAA..",
    "...DDDDD...",
    "....SBB....",
    "....SBB....",
    "...SSBBB...",
    "..SBBBBBB..",
    ".BBBBBBBBB.",
    "SAASSSSSSSB",
    ".DDDDDDDDD."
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
    const t = frame % 54;
    const y = 1 - Math.round(1.25 * pulse(t, 1, 17, 21, 39));
    paint(queen, 3, y);
    for (let i = 0; i < 5; i++) {
      const flash = pulse(t - i * 4, 5, 8, 9, 12);
      const x = [3, 5, 8, 11, 13][i], row = y + [3, 2, 1, 2, 3][i];
      if (flash > .7) spark(x, row, i === 2 ? "W" : "i");
      else if (flash > 0) dot(x, row, "i");
    }
    return canvas;
  };
})();
return chessqueen_8bit;
},
function(){
const chessrook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#ffe8b8", I: "#ecbc86", O: "#b17b59", W: "#fffdee"
  };
  const rook = [
    "FFF.FFF.FFF",
    "FFF.FFF.FFF",
    "FFF.FFF.FFI",
    "FFFFFFFFFII",
    "FFFFFFFFFII",
    "OOOOOOOOOOO",
    "..FFFFFII..",
    "..FFFFFII..",
    "..FFFFFII..",
    "..FFFFFII..",
    "..FFFFFII..",
    ".FFFFFFFII.",
    ".OOOOOOOOO.",
    "FFFFFFFFFII",
    "IIIIIIIIIII"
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
    const slide = pulse(t, 6, 15, 21, 33);
    const dx = Math.round(2.5 * slide * (2 - slide));
    paint(rook, 1 + dx, 0);
    if (t >= 12 && t < 24) dot(4 + dx + Math.round((t - 12) / 3), 4, "W", 2);
    return canvas;
  };
})();
return chessrook_8bit;
},
function(){
const chessbishop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#ccfaff", A: "#859bc8", S: "#485785", B: "#313359",
    D: "#201b35", n: "#bdffff"
  };
  const bishop = [
    ".....C.....",
    "....ASA....",
    "....SSB....",
    "...SAASB...",
    "..SAASB.B..",
    "..SASB.BB..",
    "..BSB.BBB..",
    "...BBBBB...",
    "..AAAAAAA..",
    "....SBB....",
    "...ASBBB...",
    "..SBBBBBB..",
    ".BBBBBBBBB.",
    "AAAAAAAASSS",
    ".DDDDDDDDD."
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
    const shift = pulse(t, 3, 14, 22, 40);
    const step = Math.round(1.9 * shift);
    paint(bishop, 2 + step, 2 - step);
    if (t >= 13 && t <= 19) {
      const x = Math.round((t - 13) / 3);
      dot(7 + step + x, 8 - step - x, "n");
    }
    return canvas;
  };
})();
return chessbishop_8bit;
}
]);
