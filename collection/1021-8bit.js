window.pixelBatch("1021-8bit",[
function(){
const warehouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#23549e", C: "#daefff", d: "#82e6ff", S: "#778bb2",
    B: "#515778", D: "#35314b", G: "#ffbf2f", A: "#abc2df"
  };
  const shed = [
    ".......bbb.......",
    "....bbbbbbbbb....",
    "..bbbCCCCCCCbbb..",
    "bbbCCCCCCCCCCCbbb",
    ".CCdddddddddddCC.",
    ".CCbbbbbbbbbbbCC.",
    ".SCBBBBBBBBBBBCS.",
    ".SCSDDDDDDDDDSCS.",
    ".SCSDDDDDDDDDSCS.",
    ".SCSDDDDDDDDDSCS.",
    ".SCGDDDDDDDDDGCS.",
    ".SCGDDDDDDDDDGCS.",
    ".SCSDDDDDDDDDSCS.",
    ".BBBBBBBBBBBBBBB."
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
    const t = frame % 66;
    paint(shed, 0, 1);
    const rise = Math.round(3 * pulse(t, 7, 22, 34, 53));
    for (let row = 0; row < 5 - rise; row++) {
      dot(4, row + 8, (row + rise) % 2 ? "A" : "C", 9);
    }
    dot(4, 13 - rise, "S", 9);
    return canvas;
  };
})();
return warehouse_8bit;
},
function(){
const station_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#036c78", W: "#fffef9", d: "#62bcfc", X: "#12b594",
    Q: "#10435b", A: "#abc2df", S: "#778bb2", T: "#ea9647",
    Y: "#fff28a", L: "#adec55", R: "#f43c49"
  };
  const station = [
    "......ZZZZZ......",
    ".....ZWWWWWZ.....",
    ".....ZWQQQWZ.....",
    ".....ZWdQdWZ.....",
    "WWWWWZWQQQWZWWWWW",
    "WdddWZWQWQWZWdddW",
    "XXXXXXWWWWWXXXXXX",
    "ZZZZZZZZZZZZZZZZZ",
    ".WQQQQQQQQQQQQQW.",
    ".WQQQQQQQQQQQQQW.",
    ".WAAQQAAQQAAQQAW.",
    ".WAAQQAAQQAAQQAW.",
    ".WAAQQAAQQAAQQAW.",
    ".SSSSSSSSSSSSSSS."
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
    paint(station, 0, 1);
    for (let lane = 0; lane < 3; lane++) {
      const open = pulse(t, 3 + lane * 4, 12 + lane * 4, 24 + lane * 4, 36 + lane * 4);
      const a = 1.5 * open;
      const x = 4 + lane * 4;
      line(x, 11, x + Math.round(Math.cos(a)), 11 - Math.round(1.52 * Math.sin(a)), "T");
      dot(x, 11, "Y");
      dot(x - 1, 11, open > .7 ? "L" : "R");
    }
    return canvas;
  };
})();
return station_8bit;
},
function(){
const stadium_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", B: "#515778", W: "#fffef9", b: "#215493",
    c: "#2087ce", R: "#f36f3d", L: "#81da46", A: "#abc2df",
    Y: "#fff28a"
  };
  const stadium = [
    ".CCC.........CCC.",
    ".BBB.........BBB.",
    "..B..WWWWWWW..B..",
    "..BWWbbbbbbbWWB..",
    ".WWbcccccccccbWW.",
    "WWbcRRRRRRRRRcbWW",
    "WbcRLLLLWLLLLRcbW",
    "WbcRLLLLWLLLLRcbW",
    "WWbcRRRRRRRRRcbWW",
    ".CWWbcccccccbWWC.",
    ".CACWWWWWWWWWCAC.",
    "..CACCWbbbWCCAC..",
    "...CAAWbbbWAAC...",
    ".....CCbbbCC....."
  ];
  const lit = [
    "WYW",
    "YYY"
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
    paint(stadium, 0, 2);
    for (let side = 0; side < 2; side++) {
      const x = 1 + 12 * side;
      const u = t - side * 11;
      if (u >= 4 && u < 35) paint(lit, x, 2);
      if (pulse(u, 5, 8, 9, 12) > .45) spark(x + 1, 2);
    }
    return canvas;
  };
})();
return stadium_8bit;
},
function(){
const garage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#dc502c", F: "#ffeac3", O: "#ce7546", W: "#fffefc",
    T: "#e9995b", D: "#443048", B: "#595775", J: "#ae5530",
    A: "#9dbbdb"
  };
  const garage = [
    "........R........",
    "......RRRRR......",
    "....RRRFFFRRR....",
    "...RRFFFFFFFRR...",
    ".RRRFFFOOOFFFRRR.",
    "RRFFFOOOOOOOFFFRR",
    ".WWWWWWWWWWWWWWW.",
    ".TWDDDDDDDDDDDWT.",
    ".TWDDDDDDDDDDDWT.",
    ".TWDDDDDDDDDDDWT.",
    ".TWDDDDDDDDDDDWT.",
    ".TWDDDDDDDDDDDWT.",
    ".TWDDDDDDDDDDDWT.",
    ".TWBBBBBBBBBBBWT."
  ];
  const door = [
    "WTTTTTTTTTW",
    "WOOOOOOOOOW",
    "WJJJJJJJJJW",
    "WTTTTTTTTTW",
    "WOOOOOOOOOW",
    "WJJJDDDJJJW",
    "WWWWWWWWWWW"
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
    const t = frame % 64;
    paint(garage, 0, 1);
    const rise = pulse(t, 7, 23, 34, 55);
    const angle = Math.PI * .46 * rise;
    const height = Math.max(.26, Math.cos(angle));
    const out = Math.sin(angle);
    stretch(door, 5, 0, 1 + .13 * out, height, 8, 8);
    if (out > .35) {
      const edge = 8 + Math.round(6 * height);
      dot(2, edge, "A", 13);
      dot(3, edge, "W", 8);
    }
    return canvas;
  };
})();
return garage_8bit;
},
function(){
const controltower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", S: "#778bb2", C: "#daefff", b: "#1765ab",
    d: "#52d8fa", c: "#219ce4", A: "#abc2df", P: "#ff8980",
    Y: "#fff28a"
  };
  const tower = [
    "......R......",
    "...S..S..S...",
    "..CCCCCCCCC..",
    "SSSSSSSSSSSSS",
    ".bddbdddbddb.",
    ".bccbcccbccb.",
    "..bcbcccbcb..",
    "..CCCCCCCAA..",
    "...CCCCCAA...",
    "....SSSSS....",
    "....CCCSA....",
    "....CCCCA....",
    "....CCCSA....",
    "....CCCCA....",
    "....CCCCA....",
    "...CCCCAAA..."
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

  function spark(x, y, ink = "C") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(tower, 2, 1);
    const light = pulse(t, 3, 6, 9, 12) + pulse(t, 13, 16, 19, 22);
    if (light > 0) {
      spark(8, 1, light < .6 ? "P" : "C");
      dot(8, 1, "Y");
    }
    return canvas;
  };
})();
return controltower_8bit;
},
function(){
const trafficlight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#778bb2", B: "#515778", D: "#35314b", V: "#13463f",
    H: "#713622", M: "#76182c", L: "#61ff82", W: "#fffef9",
    Y: "#fff28a", R: "#ff303f"
  };
  const housing = [
    "..SS..SSS..SS...",
    ".BBBBBBBBBBBBBB.",
    "DDDDDDDDDDDDDDDD",
    "DDVVDDDHHDDDMMDD",
    "DVVVVDHHHHDMMMMD",
    "DVVVVDHHHHDMMMMD",
    "DDVVDDDHHDDDMMDD",
    ".DDDDDDDDDDDDDD."
  ];
  const go = [
    ".LL.",
    "LWLL",
    "LLLL",
    ".LL."
  ];
  const wait = [
    ".YY.",
    "YWYY",
    "YYYY",
    ".YY."
  ];
  const halt = [
    ".RR.",
    "RWRR",
    "RRRR",
    ".RR."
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
    const t = frame % 84;
    paint(housing, 0, 4);
    if (t < 35) paint(go, 1, 7);
    else if (t < 49) paint(wait, 6, 7);
    else paint(halt, 11, 7);
    return canvas;
  };
})();
return trafficlight_8bit;
},
function(){
const streetlight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", S: "#778bb2", B: "#515778", Y: "#ffe959",
    G: "#ffba26", W: "#fffef9", F: "#fff69e"
  };
  const lamp = [
    "..........AAAAA.",
    ".......AAAAAAASS",
    ".....AASSBBBBBBB",
    "...AASS...SSSSS.",
    "..AAS...........",
    ".AAS............",
    ".AS.............",
    ".AS.............",
    ".AS.............",
    ".AS.............",
    ".AS.............",
    ".AS.............",
    ".AS.............",
    ".AS.............",
    ".AAS............",
    ".AAS............",
    ".SSS............"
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
    const t = frame % 64;
    paint(lamp, 0, 0);
    const level = pulse(t, 6, 15, 43, 55);
    if (level > .08) {
      const lit = level > .48 && t !== 14;
      dot(10, 3, lit ? "Y" : "G", 5);
      dot(11, 3, lit ? "W" : "Y", 3);
      if (level === 1) dot(11, 4, "F", 3);
    }
    return canvas;
  };
})();
return streetlight_8bit;
},
function(){
const busstop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f53d44", W: "#fffef9", b: "#1362aa", n: "#9deeff",
    Y: "#fff28a", D: "#35314b", A: "#abc2df", S: "#778bb2"
  };
  const sign = [
    "...RRRRR...",
    "..RWWWWWR..",
    ".RWbbbbbWR.",
    "RWWbnbnbWWR",
    "RWbbnbnbbWR",
    "RWWbbbbbWWR",
    "RWWYbbbYWWR",
    ".RWDWWWDWR.",
    "..RWWWWWR..",
    "...RRRRR..."
  ];
  const post = [
    "...AS...",
    "RRRRRRRR",
    "WWWAWWWW",
    "WAWAWAAW",
    "WWWAWWWW",
    "...AS...",
    "...AS..."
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
    paint(post, 5, 10);
    paint(sign, 3, 0);
    if (t < 24) {
      const shine = Math.round((t - 1) * .73);
      sign.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = i + Math.round(j / 2) - shine;
          if (d >= 0 && d < 1 && "R".includes(row[i])) dot(3 + i, 0 + j, "W");
        }
      });
    }
    return canvas;
  };
})();
return busstop_8bit;
},
function(){
const hydrant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", E: "#cd1737", C: "#daeaff",
    S: "#777ea1", W: "#fffffb"
  };
  const hydrant = [
    ".......RRR.......",
    "......RRRRR......",
    ".....RPRRRRR.....",
    "....RPRRRRRRE....",
    "...RRRRRRRRRRE...",
    "...EEEEEEEEEEE...",
    "....RRRRRRRRE....",
    ".RR.RRRRRRRRE.RR.",
    "RPRERRRCCCRRRERPR",
    "RRRERRCSSSCRRERRR",
    "RRRERRSSSSSRRERRR",
    "EERERRRSSSRRREREE",
    ".EE.RRRRRRRRE.EE.",
    "....RRRRRRRRE....",
    "....RRRRRRRRE....",
    "...RRRRRRRRRRE...",
    "...EESSEEEESSE..."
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
    const t = frame % 54;
    paint(hydrant, 0, 0);
    if (t >= 3 && t <= 32) {
      const shine = Math.round(1 + (t - 3) * .7);
      hydrant.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = i + Math.round(j / 2) - shine;
          if (d >= 0 && d < 1 && (j < 5 || (j > 7 && (i < 3 || i > 13)) || j === 15) && "RP".includes(row[i])) dot(0 + i, 0 + j, "W");
        }
      });
    }
    return canvas;
  };
})();
return hydrant_8bit;
},
function(){
const trafficcone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff541f", P: "#ff8c47", E: "#c92a18", C: "#eeeefe",
    A: "#adb4d5", W: "#fffef9"
  };
  const cone = [
    ".......RR.......",
    ".......PR.......",
    "......RPRE......",
    "......RPRE......",
    ".....CCCCAA.....",
    ".....CCCCAA.....",
    ".....PRRRRE.....",
    "....RPRRRRRE....",
    "....RPRRRRRE....",
    "...CCCCCCCCAA...",
    "...CCCCCCCCAA...",
    "...PRRRRRRRRE...",
    "..RPRRRRRRRRRE..",
    ".RRRRRRRRRRRRRE.",
    "RRREEEEEEEEEERRR",
    ".EEEEEEEEEEEEEE."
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
    const t = frame % 54;
    paint(cone, 0, 0);
    if (t >= 4 && t <= 16) {
      const x = 4 + Math.round((t - 4) * .55);
      if (x >= 5 && x <= 10) dot(x, 4, "W");
      if (x > 5 && x <= 11) dot(x - 1, 5, "W");
    }
    if (t >= 18 && t <= 35) {
      const x = 3 + Math.round((t - 18) * .6);
      if (x <= 12) dot(x, 9, "W");
      if (x > 3 && x <= 13) dot(x - 1, 10, "W");
    }
    return canvas;
  };
})();
return trafficcone_8bit;
}
]);
