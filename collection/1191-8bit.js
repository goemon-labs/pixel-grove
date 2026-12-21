window.pixelBatch("1191-8bit",[
function(){
const banknote_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4fbb66", Y: "#dbffc5", L: "#9aea8a", N: "#17794c"
  };
  const paper = [
    "UUUUUUUUUUUUUUUUU",
    "UYYYYYYYYLLLLLLLU",
    "UYNNNNNNUNNNNNNLU",
    "UYNLYLNUUUNLYLNLU",
    "UYNYYNUUUUUNYYNLU",
    "UYNLLNUUUUUNLLNLU",
    "UYNYYNUUUUUNYYNLU",
    "UYNLYLNUUUNLYLNLU",
    "ULNNNNNNUNNNNNNLU",
    "ULLLLLLLLLLLLLLLU",
    "NNNNNNNNNNNNNNNNN"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paper.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const phase = (t * .78 - x) / 15.3;
        const dy = phase > 0 && phase < 1 ? Math.round(.85 * Math.sin(phase * Math.PI * 2)) : 0;
        dot(x, j + 3 + dy, row[x]);
      }
    });
    return canvas;
  };
})();
return banknote_8bit;
},
function(){
const coinpurse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#b71332", R: "#f33246", P: "#ff7881", M: "#7b1133",
    C: "#daefff", W: "#fffef9", A: "#abc2df", S: "#778bb2",
    D: "#35314b"
  };
  const purse = [
    ".....EEEEE.....",
    "...ERRRRRRRE...",
    "..RPPPERRRRRE..",
    "..RPRRRRRRRRE..",
    ".RRERRRRRRRERE.",
    ".RRPRRRRRRRRRE.",
    "RPRRRRRRRRRRRRE",
    "RPRRRRRRRRRRRRE",
    "ERRRRRRRRRRRREE",
    ".ERRRRRRRRRREE.",
    "..EEEEEEEEEEE..",
    "....MMMMMMM...."
  ];
  const lock = [
    ".CW",
    "WCC",
    ".AS"
  ];
  const back = [
    "...AAAAAAA...",
    ".AA.......AA.",
    "A...........A"
  ];
  const rim = [
    "...CCCCAAA...",
    ".CCAAAAAAACA.",
    "WC.........CA",
    "A...........S"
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
    const opening = pulse(t, 6, 19, 24, 29);
    const gap = Math.round(1.55 * opening);
    const move = Math.round(1.33 * opening);
    paint(purse, 1, 5);
    paint(back, 2, 4 - gap);
    if (gap) {
      dot(4, 5 - gap, "D", 9, 2 * gap);
      dot(3, 6 - gap, "D", 11, 2 * gap);
      dot(2, 6 - gap, "A", 1, 2 * gap);
      dot(14, 6 - gap, "A", 1, 2 * gap);
    }
    paint(lock, 8 + move, 2 - gap);
    paint(rim, 2, 4 + gap);
    paint(lock, 5 - move, 2 + gap);
    return canvas;
  };
})();
return coinpurse_8bit;
},
function(){
const creditcard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffeff", G: "#ffbd19", Y: "#ffeb67",
    b: "#1957b7", c: "#128fea", d: "#48d4fc"
  };
  const card = [
    "..ddddddddccccc..",
    ".ddddddddddccccb.",
    "ddddddddcccbbbbcb",
    "dddddcccccbbbcccb",
    "ddddccddcbbbccccb",
    "ddcccddcbbbccccbb",
    "dcccddcbbbccccbbb",
    "ccddccbbbcccbbbbb",
    "cddccbbbccbbbbbbb",
    ".dccbbbccbbbbbbb.",
    "..bbbbbbbbbbbbb.."
  ];
  const chip = [
    ".YYY.",
    "YGGYG",
    "YGGGG",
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(card, 0, 3);
    if (t >= 16 && t < 54) {
      const sweep = (t - 16) * .62;
      card.forEach((row, j) => {
        for (let x = 0; x < row.length; x++) {
          const d = x + Math.round(j * .7) - sweep;
          if (row[x] !== "." && d >= 0 && d < 2.25) dot(x, 3 + j, d < 1 ? "C" : "d");
        }
      });
    }
    paint(chip, 2, 7);
    const flash = pulse(t, 4, 9, 10, 16);
    if (flash > .55) spark(3, 8, "W");
    else if (flash) dot(3, 8, "W");
    return canvas;
  };
})();
return creditcard_8bit;
},
function(){
const lightbulb_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#515778", A: "#abc2df", C: "#daefff", W: "#fffef9",
    O: "#ca7026", G: "#ffbf19", Y: "#ffdf35"
  };
  const lamp = [
    "....AAAAA....",
    "..ACCCCCCCA..",
    ".ACCWWWWWCCA.",
    ".CCWWWWWWWCC.",
    "ACWWWWWWWWWCA",
    "ACWWWWWWWWWCA",
    "ACWWWWWWWWWCA",
    ".CCWWWWWWWCC.",
    ".ACWWWWWWWCA.",
    "..ACCCCCCCA..",
    "...ACCCCCA...",
    "....ACCCA....",
    "...BBBAAAC...",
    "....BBBBAA...",
    "...BBBAAAC...",
    "....BBBBA....",
    ".....BBB....."
  ];
  const glow = [
    "...YYYYY...",
    "..YYYYYYY..",
    ".YYYYYYYYY.",
    "YYYYYYYYYYY",
    "YYYYYYYYYYY",
    "YYYYYYYYYYY",
    ".YYYYYYYYY.",
    ".GYYYYYYYG.",
    "..GGYYYGG..",
    "...GGGGG..."
  ];
  const wire = [
    "B.....B",
    ".B...B.",
    ".B...B.",
    "..B.B..",
    "..B.B..",
    ".BBBBB."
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
    const on = pulse(t, 4, 14, 36, 52);
    paint(lamp, 2, 0);
    if (on > .15) {
      glow.forEach((row, j) => {
        for (let x = 0; x < row.length; x++) {
          if (Math.hypot(x - 5, j - 5) < 6.6 * on) dot(x + 3, j + 1, row[x]);
        }
      });
    }
    paint(wire, 5, 6);
    const filament = on > .78 ? "W" : on > .2 ? "G" : "O";
    for (let x = 0; x < 7; x++) dot(5 + x, 5 + [0, 1, 1, 0, 1, 1, 0][x], filament);
    dot(5, 3, "W", 2);
    dot(4, 4, "W");
    dot(12, 7, "W");
    return canvas;
  };
})();
return lightbulb_8bit;
},
function(){
const skull_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fff8df", C: "#eedbb6", D: "#403040", K: "#22182a",
    A: "#c7b29f"
  };
  const bone = [
    ".....WWWWWWW.....",
    "...WWWWWWWWWWW...",
    "..WWWWWWWWWWWWC..",
    ".WWWWWWWWWWWWWWC.",
    ".WWWWWWWWWWWWWWC.",
    "CWWWWWWWWWWWWWWWC",
    "CWWWKKKWWWKKKWWWC",
    ".CWKKKKKWKKKKKWC.",
    ".CWKKKKKWKKKKKWC.",
    "..CWKKKWKWKKKWC..",
    "..CCWWWKKKWWWCC..",
    "....CCWWWWWCC....",
    "....WCDWWWDWW...."
  ];
  const jaw = [
    "WCDWWWDWC",
    ".CCCCCCC.",
    "..AAAAA.."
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
    const clack = pulse(t, 5, 10, 11, 14) + pulse(t, 14, 18, 20, 23);
    dot(4, 10, "D", 9, 3 + Math.round(2 * clack));
    paint(jaw, 4, 12 + Math.round(2 * clack));
    paint(bone, 0, 0);
    return canvas;
  };
})();
return skull_8bit;
},
function(){
const puzzlepiece_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#8decff", d: "#23b7fe", c: "#177ae4", b: "#164aaa"
  };
  const piece = [
    ".....nn.........",
    "....dndd........",
    "....dddc........",
    ".....dc.........",
    "nnnnnddnnnnn....",
    "nddddddddddc....",
    "dddddddddddc....",
    "ccccdddddddc.dd.",
    "...bdddddddcdndc",
    "....bddddccddddc",
    "...bddcccccccccc",
    "dddbccbbcccc.cc.",
    "dcccb...bccc....",
    "dccb.....bcc....",
    "cccb.....bcc....",
    "bbbcc...cbbb...."
  ];
  const clockwise = [
    "......nn.........",
    ".....dndd........",
    ".....dddc........",
    ".nnnnndc.........",
    ".ndddddnnnnnn....",
    ".dddddddddddc....",
    ".cccddddddddc....",
    "....bdddddcdc.dd.",
    ".....bdddddcdnndc",
    "....bddddccdddddc",
    ".dddbccccccccccc.",
    ".dcccb..bbccccc..",
    "dcccb....bccc....",
    "cccb.....bcc.....",
    "bbbc.....bcc.....",
    "........cbbb....."
  ];
  const counter = [
    "....nn..........",
    "...dndd.........",
    "...dddc.........",
    "....dcnnnnnn....",
    "nnnnnddddddc....",
    "nddddddddddc.dd.",
    "dddddddddddcdndc",
    "ccccdddddddcdddc",
    "...bdddddcccccc.",
    "....bddcccccc...",
    "...bddccbcccc...",
    ".dddbbb..bccc...",
    ".dccb....bccc...",
    ".dccb.....bcc...",
    ".cccb....cbbb...",
    ".bbbc..........."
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
    const lift = Math.max(0, 1 - ((t - 16) / 13) ** 2);
    const twist = Math.sin((t - 4) * Math.PI / 14) * lift;
    const rise = Math.round(1.12 * lift);
    const pose = twist > .44 ? clockwise : twist < -.4 ? counter : piece;
    paint(pose, 0, 1 - rise);
    return canvas;
  };
})();
return puzzlepiece_8bit;
},
function(){
const foldedmap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#eea85d", N: "#218457", U: "#45bc61", c: "#128fea",
    F: "#fff2ba", L: "#9fe677", W: "#fffef9", d: "#48d4fc"
  };
  const middle = [
    "T....",
    "NTT..",
    "NUUTT",
    "NUUUU",
    "NUUUU",
    "ccUUU",
    "NUccF",
    "NUUFc",
    "NUFUc",
    "NFUUU",
    "FUUUU",
    "NUUUU",
    "NUUUU",
    "TTTUU",
    "...TT"
  ];
  const left = [
    "....FF",
    "..FFLL",
    "FFLLLL",
    "FLLLLL",
    "FLLLLU",
    "FWWWWd",
    "FUUWdd",
    "FUUddW",
    "FLddUW",
    "FddLUW",
    "FdLLWW",
    "FLLWLU",
    "FLWWFF",
    "FLFF..",
    "FF...."
  ];
  const right = [
    "....FF",
    "..FFLF",
    "FFLLLF",
    "FLLWLF",
    "FLWWLF",
    "FWWUUF",
    "WWWWUF",
    "FLLWdd",
    "dddddF",
    "UULWLF",
    "UULWWF",
    "ULLLLF",
    "ULUUFF",
    "UUFF..",
    "FF...."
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
    const unfold = (1 - Math.cos(t * Math.PI / 28)) / 2;
    const columns = unfold < .22 ? [0, 1, 2, 4, 5] : unfold < .63 ? [0, 1, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
    paint(middle, 6, 1);
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i];
      for (let j = 0; j < left.length; j++) {
        dot(5 - i, j + 1, left[j][5 - column]);
        dot(11 + i, j + 1, right[j][column]);
      }
    }
    return canvas;
  };
})();
return foldedmap_8bit;
},
function(){
const flag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffef9", A: "#abc2df", S: "#778bb2",
    P: "#ff4c51", E: "#c60e33", R: "#f6293e", p: "#ff8d77"
  };
  const pole = [
    ".CC.",
    "WCAS",
    ".SA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".CA.",
    ".AS."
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
    const t = frame % 36;
    paint(pole, 0, 0);
    const phase = t * Math.PI / 18;
    for (let u = 0; u < 14; u++) {
      const angle = u * .46 - phase;
      const dy = Math.round((1 - Math.exp(-u / 3.7)) * 1.27 * Math.sin(angle));
      for (let j = 0; j < 9; j++) {
        const light = Math.cos(angle + j * .08);
        let color = light > .73 ? "P" : light < -.52 ? "E" : "R";
        if (j === 0) color = light > .6 ? "p" : "P";
        if (j === 8 || u === 0) color = "E";
        dot(3 + u, 3 + j + dy, color);
      }
    }
    return canvas;
  };
})();
return flag_8bit;
},
function(){
const pawprint_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff6593", u: "#ffacc4", r: "#de2768"
  };
  const pad = [
    ".....ppp.....",
    "....upppp....",
    "...upppppp...",
    "...upppppp...",
    ".upppppppppp.",
    "upppppppppppr",
    "ppppppppppppr",
    ".ppppprppppr.",
    "..rrr...rrr.."
  ];
  const outer = [
    "up..",
    "upp.",
    "pppr",
    ".ppr",
    "..r."
  ];
  const inner = [
    ".pp.",
    "uppp",
    "uppp",
    "pppr",
    ".rr."
  ];
  const right = [
    "..up",
    ".upp",
    "uppr",
    "ppr.",
    ".r.."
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
    const t = frame % 48;
    const press = pulse(t, 2, 9, 11, 18);
    stretch(pad, 6, 5, 1 - press * .14, 1 - press * .16, 8, 13);
    [outer, inner, inner, right].forEach((toe, i) => {
      const hop = pulse(t, 7 + i * 5, 11 + i * 5, 12 + i * 5, 18 + i * 5);
      paint(toe, [0, 4, 9, 13][i], (i === 0 || i === 3 ? 5 : 1) - Math.round(1.24 * hop));
    });
    return canvas;
  };
})();
return pawprint_8bit;
},
function(){
const wallclock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#dbf1ff", W: "#fffef9", E: "#ee2034",
    a: "#18254c", b: "#1e3775"
  };
  const dial = [
    ".....bbbbbbb.....",
    "....bbaaaaaab....",
    "..bCbCCCKCCCaaa..",
    "..CbWKWWWWWKWaa..",
    ".bbWWWWWWWWWWWaa.",
    "bbWKWWWWWWWWWKWaa",
    "baCWWWWWWWWWWWCaa",
    "baCWWWWWWWWWWWCaa",
    "baKWWWWWWWWWWWKaa",
    "baCWWWWWWWWWWWCaa",
    "baCWWWWWWWWWWWCaa",
    "baWKWWWWWWWWWKWaa",
    ".baWWWWWWWWWWWaa.",
    "..aaWKWWWWWKWaa..",
    "..aaaCCCKCCCaaa..",
    "....aaaaaaaaa....",
    ".....aaaaaaa....."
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
    const t = frame % 720;
    paint(dial, 0, 0);
    line(5, 6, 8, 8, "K");
    line(8, 8, 11, 5, "K");
    const angle = (Math.floor(t / 12) + 19) * Math.PI / 30;
    const x = Math.sin(angle), y = -Math.cos(angle);
    for (let r = -1.5; r <= 5.5; r += .5) {
      dot(8 + Math.round(r * x), 8 + Math.round(r * y), "E");
    }
    return canvas;
  };
})();
return wallclock_8bit;
}
]);
