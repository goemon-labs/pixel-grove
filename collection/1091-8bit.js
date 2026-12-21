window.pixelBatch("1091-8bit",[
function(){
const like_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", W: "#fffef9", A: "#99bce6", c: "#128fea",
    d: "#48d4fc", b: "#1957b7"
  };
  const hand = [
    ".....DD.......",
    "....DWWD......",
    "....DWWD......",
    "...DWWWD......",
    "..DWWWD.......",
    ".DWWWWDDDDDDD.",
    "DWWWWWWWWWWWWD",
    "DWWWWWWWWWWWWD",
    "DWWWWWWWAAAAD.",
    "DWWWWWWWWWWWWD",
    "DWWWWWWWWAAAD.",
    "DWWWWWWWWWWWD.",
    "DWWWWWWWAAAD..",
    ".DWWWWWWWWWD..",
    "..DAAAAAAAD..."
  ];
  const cuff = [
    ".ccc.",
    "ddccb",
    "ddccb",
    "ddccb",
    "ddccb",
    "ddccb",
    "dWWcb",
    "dcccb",
    ".bbb."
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
    const lift = pulse(t, 5, 12, 14, 22);
    const settle = pulse(t, 22, 25, 26, 32);
    const y = -Math.round(lift - .8 * settle);
    paint(hand, 3, 1 + y);
    paint(cuff, 0, 7 + Math.round(y * .72));
    return canvas;
  };
})();
return like_8bit;
},
function(){
const bookmarkribbon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", E: "#cd1737", I: "#ffada0"
  };
  const ribbon = [
    "..RRRRRRR..",
    ".RPPPPPPPR.",
    "RPPRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRRRRRRE",
    "RPRRRERRRRE",
    "RPRRE.ERRRE",
    "RPRE...ERRE",
    "RRE.....ERE",
    "RE.......EE",
    "E.........E"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const phase = t * Math.PI / 27;
    ribbon.forEach((row, y) => {
      const sway = Math.round(Math.max(0, y - 7) * .13 * Math.sin(phase - y / 5.5));
      for (let x = 0; x < row.length; x++) {
        const ink = row[x];
        const d = y + Math.floor(x / 4) - Math.round((t - 5) * .62);
        const lit = d >= 0 && d <= 1 && (ink === "R" || ink === "P");
        dot(3 + x + sway, y, lit ? (d === 0 ? "I" : "P") : ink);
      }
    });
    return canvas;
  };
})();
return bookmarkribbon_8bit;
},
function(){
const save_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1f91f4", D: "#28263f", d: "#5dcaff", b: "#1959be",
    a: "#143478", W: "#fffefd", A: "#9dbae5", C: "#deefff"
  };
  const disk = [
    ".cccDDDDDDDDDc...",
    "cddcDDDDDDDDDcc..",
    "cddcDDDDDDDDDccc.",
    "cddcDDDDDDDDDcccb",
    "cddcDDDDDDDDDcccb",
    "cddcDDDDDDDDDcccb",
    "cdccbbbbbbbbbcccb",
    "cdccccccccccccccb",
    "cdccccccccccccccb",
    "cccaaaaaaaaaaaccb",
    "cccWWWWWWWWWWWccb",
    "cccWWWWWWWWWWWccb",
    "cccWWWWWWWWWWWccb",
    "cccWWWWWWWWWWWccb",
    "cDcWWWWWWWWWWWcDb",
    "cccWWWWWWWWWWWccb",
    ".bbbbbbbbbbbbbbb."
  ];
  const shutter = [
    "AAAAAAA",
    "ACCCDAA",
    "ACCCDAA",
    "ACCCDAA",
    "ACCCDAA",
    ".AAAAAA"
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
    paint(disk, 0, 0);
    const slide = Math.round(2 * pulse(t, 6, 14, 28, 42));
    paint(shutter, 4 + slide, 0);
    return canvas;
  };
})();
return save_8bit;
},
function(){
const deletebin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a6b4ce", B: "#4b506a", C: "#dce8fb", S: "#76809d"
  };
  const bin = [
    "ABBBBBBBBBBBA",
    "ACCCCCCCCCCCA",
    "ACCBCCBCCBCCA",
    "ACCBCCBCCBCCA",
    "ACCBCCBCCBCCA",
    "ACCBCCBCCBCCA",
    ".ACBCCBCCBCA.",
    ".ACBCCBCCBCA.",
    ".ACCCCCCCCCA.",
    "..AAAAAAAAA..",
    "..SSSSSSSSS.."
  ];
  const lid = [
    ".....BBBBBBB.....",
    ".....B.....B.....",
    ".AAAAAAAAAAAAAAA.",
    "SSSSSSSSSSSSSSSSS"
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
    paint(bin, 2, 6);
    const lift = 5 * pulse(t, 5, 12, 16, 24) + 1.7 * pulse(t, 24, 27, 28, 33);
    paint(lid, 0, 2 - Math.round(lift * .4));
    return canvas;
  };
})();
return deletebin_8bit;
},
function(){
const login_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", L: "#80f36b",
    X: "#31d65c", U: "#0faf4a"
  };
  const door = [
    "..ddddddd..",
    ".dcccccccc.",
    "dc......ccb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    ".........cb",
    "dc......ccb",
    ".ccccccccb.",
    "..bbbbbbb.."
  ];
  const arrow = [
    "......L.....",
    "......LL....",
    "......LXXX..",
    "LLLLLLLXXXX.",
    "XXXXXXXXXXXX",
    "UUUUUUXXXXX.",
    "......XXXX..",
    "......XX....",
    "......U....."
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
    const enter = pulse(t, 5, 15, 22, 36);
    paint(door, 6, 0);
    paint(arrow, Math.round(2 * enter), 4);
    return canvas;
  };
})();
return login_8bit;
},
function(){
const fullscreen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be"
  };
  const corner = [
    "ddccc",
    "dcccc",
    "cccbb",
    "ccb..",
    "ccb.."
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
    const t = frame % 44;
    const spread = Math.round(2 * pulse(t, 4, 12, 17, 29));
    const margin = 2 - spread;
    corner.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = margin + i, y = margin + j;
        const ink = row[i];
        dot(x, y, ink);
        dot(16 - x, y, ink);
        dot(x, 16 - y, ink);
        dot(16 - x, 16 - y, ink);
      }
    });
    return canvas;
  };
})();
return fullscreen_8bit;
},
function(){
const record_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#cd1737", r: "#ff5155", R: "#fa3745", P: "#ff7371",
    W: "#fffffb"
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
    const t = frame % 42;
    const beat = pulse(t, 2, 12, 14, 31);
    const size = Math.round(2 * beat);
    const radius = 7.28 + size * .53;
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const d = x * x + y * y;
        if (d > radius * radius) continue;
        const shadow = y > 2 && d > (radius - 1.3) ** 2;
        dot(8 + x, 8 + y, shadow ? "E" : size === 2 ? "r" : "R");
      }
    }
    const step = size === 2 ? 1 : 0;
    dot(5 - step, 3, "P", 3);
    dot(4 - step, 4, "W", 2);
    dot(3 - step, 5, "W");
    dot(3 - step, 6, "P");
    return canvas;
  };
})();
return record_8bit;
},
function(){
const fastforward_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#1f91f4", d: "#5dcaff", b: "#1959be", n: "#abefff"
  };
  const triangle = [
    "c.......",
    "dc......",
    "ddcc....",
    "ddccc...",
    "dccccc..",
    "dccccccc",
    "cccccccc",
    "ccccccc.",
    "cccccb..",
    "ccccb...",
    "ccbb....",
    "cb......",
    "b......."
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
    const t = frame % 42;
    const step = Math.round(3 * pulse(t, 11, 17, 19, 27));
    for (let i = 0; i < 2; i++) {
      const lit = i === 0 ? t >= 4 && t < 13 : t >= 13 && t < 23;
      const x = i === 0 ? 0 : 8 + Math.round(step / 3);
      triangle.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          const ink = row[k];
          if (ink === ".") continue;
          const color = lit ? (ink === "c" ? "d" : ink === "d" ? "n" : "c") : ink;
          dot(x + k, 2 + j, color);
        }
      });
    }
    return canvas;
  };
})();
return fastforward_8bit;
},
function(){
const shuffle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", n: "#abefff",
    W: "#fffefd"
  };
  const back = [
    "ddddd............",
    "cccccc...........",
    "bbccccd..........",
    "....bccd.........",
    ".....bccd........",
    "......bccd.......",
    ".......bccd..c...",
    "........bccd.cc..",
    ".........bcccddc.",
    "..........bcccccc",
    "...........bbccc.",
    ".............cc..",
    ".............c..."
  ];
  const front = [
    ".............d...",
    ".............dc..",
    "..........ddddcc.",
    ".........dccccccc",
    "........dccbbccc.",
    ".......dccb..cc..",
    "......dccb...b...",
    ".....dccb........",
    "....dccb.........",
    "...dccb..........",
    "dddddcb..........",
    "cccccb...........",
    "bbbbb............"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    for (const part of [back, front]) {
      const y = part === front ? 1 : 3;
      const time = t - (part === front ? 10 : 0);
      const beam = Math.round(.55 * time);
      part.forEach((row, j) => {
        for (let x = 0; x < row.length; x++) {
          const ink = row[x];
          const d = x - beam;
          const lit = time >= 0 && time <= 34 && d >= 0 && d <= 1 && (ink === "c" || ink === "d");
          dot(x, y + j, lit ? (d === 0 ? "n" : "W") : ink);
        }
      });
    }
    return canvas;
  };
})();
return shuffle_8bit;
},
function(){
const repeat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", W: "#fffefd",
    n: "#abefff"
  };
  const arc = [
    "............d...",
    "............dc..",
    "...ddddddddddcc.",
    "..dccccccccccccc",
    ".dccbbbbbbbbbcc.",
    "dcc.........cc..",
    "dcb.........c...",
    "ccb............."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const segment = Math.floor(t / 30);
    const front = Math.round((t % 30) * .71) - 2;
    for (let side = 0; side < 2; side++) {
      arc.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ink = row[i];
          const path = i + (i < 4 ? Math.round((5 - j) * .7) : 0);
          const d = path - front;
          const light = segment === side && (ink === "c" || ink === "d") && Math.abs(d) <= 1;
          const x = side === 0 ? i : 16 - i;
          const y = side === 0 ? 1 + j : 15 - j;
          dot(x, y, light ? (d === 0 ? "W" : "n") : ink);
        }
      });
    }
    return canvas;
  };
})();
return repeat_8bit;
}
]);
