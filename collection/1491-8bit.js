window.pixelBatch("1491-8bit",[
function(){
const logout_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1f91f4", b: "#1959be", d: "#5dcaff", Y: "#ffeb67",
    G: "#ffb72a", T: "#ff8a14", O: "#db7510"
  };
  const frameBlue = [
    ".ccccccccc",
    "cccccccccc",
    "bb......bb",
    "bb......bb",
    "bb........",
    "bb........",
    "bb........",
    "bb........",
    "bb........",
    "bb........",
    "bb........",
    "bb........",
    "bb......bb",
    "bb......bb",
    "bbbbbbbbbb",
    ".bbbbbbbb."
  ];
  const door = [
    "...dd",
    ".dddd",
    "ddddd",
    "ddccc",
    "ddccc",
    "dcccc",
    "dcccc",
    "dcYcc",
    "dcGcc",
    "ccccc",
    "ccccc",
    "ccccc",
    "ccccc",
    "bcccc",
    ".bccc",
    "...bc",
    "....b"
  ];
  const arrow = [
    ".....G....",
    ".....GG...",
    ".....GTG..",
    "YYYYYGTTG.",
    "TTTTTTTTTT",
    "TTTTTTTTTT",
    "OOOOOTTTG.",
    ".....OTG..",
    ".....OG...",
    ".....O...."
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
    const away = pulse(t, 4, 16, 24, 39);
    paint(frameBlue, 0, 0);
    stretch(door, 0, 8, .94 + .26 * away, 1, 0, 8);
    paint(arrow, 6 + Math.round(away), 3);
    return canvas;
  };
})();
return logout_8bit;
},
function(){
const fullscreenexit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be"
  };
  const corner = [
    "...dcc",
    "...dcc",
    "...dcc",
    "dddccc",
    "cccccc",
    "bbbbbb"
  ];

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
    const t = frame % 48;
    const inward = pulse(t, 5, 15, 22, 35);
    const offset = Math.round(inward - .66 * pulse(t, 35, 37, 38, 42));
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        corner.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            if (row[i] === ".") continue;
            const x = 8 + dx * (7 - i - offset);
            const y = 8 + dy * (7 - j - offset);
            const ink = dy < 0 ? row[i] : j === 5 ? "d" : j === 0 ? "b" : "c";
            dot(x, y, ink);
          }
        });
      }
    }
    return canvas;
  };
})();
return fullscreenexit_8bit;
},
function(){
const hidden_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#7182ad", A: "#9dbae5", C: "#deefff", W: "#fffffb",
    B: "#59587b", b: "#1959be", c: "#1f91f4", K: "#29172d",
    a: "#143478", n: "#abefff", D: "#453049", R: "#fa3745",
    E: "#cd1737", P: "#ff7371"
  };
  const eye = [
    "......SSSSS......",
    "....SSAAAAASS....",
    "..SSCCWWWWWCCSS..",
    ".SACWWWWWWWWWCAS.",
    "SACWWWWWWWWWWWCAS",
    "BBCWWWWWWWWWWWCBB",
    ".BBCWWWWWWWWWCBB.",
    "..BBCWWWWWWWCBB..",
    "....BBCCCCCBB....",
    "......BBBBB......"
  ];
  const iris = [
    "..bbb..",
    ".bcWWb.",
    "bcWKKab",
    "baKKKab",
    "baKKKbb",
    ".abnnb.",
    "..aaa.."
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
    paint(eye, 0, 3);
    const cover = pulse(t, 6, 19, 33, 46);
    const shadow = {a: "D", b: "B", c: "S", n: "A", W: "S"};
    iris.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        dot(5 + i, 5 + j, cover > .51 && shadow[ink] ? shadow[ink] : ink);
      }
    });
    const span = Math.round(4.6 + 1.5 * cover);
    for (let j = -span; j <= span; j++) {
      dot(7 + j, 8 - j, "R", 3);
      dot(9 + j, 8 - j, "E");
    }
    dot(8 + span, 7 - span, "P");
    dot(8 - span, 9 + span, "E");
    return canvas;
  };
})();
return hidden_8bit;
},
function(){
const paste_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#afbde0", C: "#d8e3ff", B: "#5a5886", O: "#db7510",
    I: "#fff0a1", T: "#ef9516", J: "#b44b15", W: "#fffeff",
    d: "#6f9fff", b: "#2340a2", c: "#336ad7"
  };
  const board = [
    ".....AAA.....",
    "....ACBCA....",
    ".OOAAAAAAAOO.",
    "OOOCCCCCCCOOO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OITTTTTTTTTTO",
    "OOOOOOOOOOOOO",
    ".JJJJJJJJJJJ."
  ];
  const page = [
    ".WWWWWWWd...",
    "CWWWWWWWdd..",
    "CWWWWWWWddd.",
    "CWWWWWWWbbbA",
    "CWWWWWWWWWWA",
    "CWWWWWWWWWWA",
    "CWWWWWWWWWWA",
    "CWWWWWWWWWWA",
    "CWWWWWWWWWWA",
    "CWWWWWWWWWWA",
    "CWWWWWWWWWWA",
    ".CCCCCCCCCA."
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
    paint(board, 0, 0);
    const insert = pulse(t, 5, 17, 35, 44);
    const y = 5 - Math.round(1.6 * (1 - insert));
    paint(page, 5, y);
    for (let i = 0; i < 4; i++) {
      const width = Math.round([4, 7, 7, 5][i] * pulse(t, 12 + i * 3, 19 + i * 3, 34 + i, 40 + i));
      if (width) dot(7, y + 3 + i * 2, "c", width);
    }
    return canvas;
  };
})();
return paste_8bit;
},
function(){
const zoomin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", b: "#1959be", a: "#143478", d: "#5dcaff",
    c: "#1f91f4", C: "#deefff", W: "#fffefd"
  };
  const handle = [
    ".BB....",
    "BBBb...",
    ".Baba..",
    "..abda.",
    "...abda",
    "....aba",
    ".....a."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pop = pulse(t, 3, 10, 12, 19) - .26 * pulse(t, 19, 22, 23, 27);
    const zoom = pulse(t, 9, 18, 24, 34);
    const center = 7;
    paint(handle, 10, 10);
    const radius = 6 + Math.round(zoom * .8);
    disc(center, center, radius, "c");
    disc(center, center, radius - 1, "C");
    dot(center - 4, center - 2, "W", 1, 2);
    dot(center - 2, center - 4, "W", 2);
    const y = center - Math.round(pop * .55);
    const arm = 3 + Math.round(.88 * pop);
    dot(center - arm, y - 1, "a", 2 * arm + 1, 3);
    dot(center - 1, y - arm, "a", 3, 2 * arm + 1);
    return canvas;
  };
})();
return zoomin_8bit;
},
function(){
const barcodescan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#143478", U: "#0faf4a", c: "#1f91f4", X: "#31d65c",
    d: "#5dcaff", E: "#cd1737", P: "#ff7371"
  };
  const bars = [
    "a.aa.a.aa.a",
    "a.aa.a.aa.a",
    "a.aa.a.aa.a",
    "a.aa.a.aa.a",
    "a.aa.a.aa.a",
    "a.aa.a.aa.a",
    "a.aa.a.aa.a"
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
    const t = frame % 52;
    const done = t >= 31 && t < 44;
    for (const x of [0, 15]) {
      for (const y of [0, 15]) {
        const left = x ? x - 3 : x;
        const top = y === 0 ? y : y - 3;
        dot(x, top, done ? "U" : "c", 2, 5);
        dot(left, y, done ? "U" : "c", 5, 2);
        dot(left, y, done ? "X" : "d", 5);
      }
    }
    paint(bars, 3, 5);
    if (t <= 30 || t >= 47) {
      const y = t >= 47 ? 5 : 5 + Math.round(6 * t / 30);
      dot(1, y, "E", 15);
      dot(2, y - 1, "P", 13);
    }
    return canvas;
  };
})();
return barcodescan_8bit;
},
function(){
const navigation_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", b: "#1959be", c: "#1f91f4", W: "#fffefd"
  };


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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const swing = 3 * pulse(t, 3, 12, 14, 23) - 3 * pulse(t, 23, 29, 30, 38) + 1.4 * pulse(t, 38, 44, 45, 51);
    const pose = 3 + Math.round(swing);
    const [tipX, tipY, leftY, bottomX] = [
      [13, 0, 10, 10], [14, 0, 9, 10], [15, 1, 8, 9],
      [15, 1, 7, 9], [16, 1, 7, 8], [16, 2, 7, 8], [16, 3, 6, 7]
    ][pose];
    const notchX = 7, notchY = [12, 11, 10, 9, 9, 9, 8][pose];
    for (let y = tipY; y <= 16; y++) {
      const right = Math.ceil(tipX + (bottomX - tipX) * (y - tipY) / (16 - tipY));
      let left;
      if (y <= leftY) left = Math.round(tipX * (leftY - y) / (leftY - tipY));
      else if (y <= notchY) left = Math.round(notchX * (y - leftY) / (notchY - leftY));
      else left = Math.round(notchX + (bottomX - notchX) * (y - notchY) / (16 - notchY));
      const join = Math.round(tipX + (notchX - tipX) * (y - tipY) / (notchY - tipY));
      for (let x = left; x <= right; x++) {
        const ink = x < join && y < notchY ? "d" : x === right ? "b" : "c";
        dot(x, y, ink);
      }
    }
    const gleam = Math.round(2 * pulse(t, 50, 54, 55, 60));
    if (gleam === 2) spark(13, 3);
    else if (gleam) dot(13, 3, "W");
    return canvas;
  };
})();
return navigation_8bit;
},
function(){
const draghandle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#9dbae5", C: "#deefff", S: "#7182ad", B: "#59587b",
    d: "#5dcaff", n: "#abefff", c: "#1f91f4", b: "#1959be",
    W: "#fffefd"
  };
  const stud = [
    ".AA.",
    "CAAS",
    "ASSB",
    ".BB."
  ];
  const lit = [
    ".dd.",
    "ncdc",
    "dccb",
    ".bb."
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
    const drag = pulse(t, 13, 22, 28, 39);
    for (let i = 0; i < 6; i++) {
      const x = 3 + 6 * (i % 2) + Math.round(1.45 * drag);
      const y = 1 + Math.floor(i / 2) * 6 - Math.round(drag);
      const focus = pulse(t, i * 2 + 1, i * 2 + 5, 29 + i, 34 + i);
      paint(focus > .42 ? lit : stud, x, y);
      if (focus > 0 && focus <= .74) dot(x + 1, y + 1, "W");
    }
    return canvas;
  };
})();
return draghandle_8bit;
},
function(){
const codebrackets_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", L: "#80f36b",
    X: "#31d65c", U: "#0faf4a"
  };
  const less = [
    "..dc",
    ".dcc",
    "dcc.",
    "cc..",
    "ccb.",
    ".ccb",
    "..cb"
  ];
  const greater = [
    "dc..",
    "dcc.",
    ".ccc",
    "..cc",
    ".ccb",
    "ccb.",
    "cb.."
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
    const spread = pulse(t, 5, 16, 25, 38);
    const gap = Math.round(spread);
    paint(less, 1 - gap, 5);
    paint(greater, 12 + gap, 5);
    const height = Math.round(6 + 2 * spread);
    for (let j = -height; j <= height; j++) {
      const x = 8 - Math.round(j * .26);
      dot(x - 1, 8 + j, j < -4 ? "L" : "X");
      dot(x, 8 + j, "U");
    }
    return canvas;
  };
})();
return codebrackets_8bit;
},
function(){
const signaloffline_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", S: "#778bb2", A: "#abc2df", B: "#515778",
    D: "#35314b", P: "#ff7371", R: "#fa3745", E: "#cd1737",
    I: "#ffada0", W: "#fffffb"
  };
  const outer = [
    ".....CCSSSAA.....",
    "...CCSSSSSSSAA...",
    "..CSSB.....BSSA..",
    ".CSS.........SSA.",
    "CSB...........BSA",
    ".B.............B."
  ];
  const middle = [
    "....CSSSA....",
    "..CCSSSSSAA..",
    ".CSB.....BSA.",
    "CSB.......BSA",
    ".B.........B."
  ];
  const inner = [
    "..CSSSA..",
    ".CSSSSSA.",
    "CSB...BSA",
    ".B.....B."
  ];
  const hub = [
    ".AAA.",
    "AASSS",
    "SSSSB",
    ".BBB."
  ];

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
    const t = frame % 56;
    const disconnect = pulse(t, 5, 24, 35, 49);
    const dim = {B: "D", S: "B", A: "B", C: "S"};
    const waves = [[outer, 0, 0], [middle, 2, 4], [inner, 4, 8], [hub, 6, 13]];
    waves.forEach(([part, x, y], i) => {
      const dark = disconnect > .14 + i * .23;
      part.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          const c = row[k];
          dot(x + k, y + j, dark && dim[c] ? dim[c] : c);
        }
      });
    });
    const span = Math.round(4.25 + 2.75 * disconnect);
    for (let j = -span; j <= span; j++) {
      dot(7 + j, 8 - j, disconnect > .8 ? "P" : "R", 3);
      dot(8 + j, 8 - j, "R");
      dot(9 + j, 8 - j, "E");
    }
    if (t >= 22 && t <= 33) {
      const x = t - 19;
      dot(x - 1, 16 - x, "I", 3);
      dot(x, 16 - x, "W");
    }
    return canvas;
  };
})();
return signaloffline_8bit;
}
]);
