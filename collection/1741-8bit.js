window.pixelBatch("1741-8bit",[
function(){
const iceberg_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", n: "#b2f8ff", c: "#278ced", d: "#5bcbfd",
    b: "#215ac2"
  };
  const ice = [
    ".....WWW.........",
    "....WWnnW........",
    "...WWWWnnW.......",
    "...WnnWWWW.......",
    "...nnnWWcW.WW....",
    "...nWWddcbWWWWW..",
    "..nnWnddcbWdnW...",
    "..WnnnddcbcdnnW..",
    ".WWWnddcbcddncnW.",
    "WWnddddcccccccnnW",
    ".dddccdccdcccccbb",
    "bccccccccccccccbb",
    "..bbccccccccbbb..",
    ".....bbcccbb.....",
    ".......bbb......."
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
    const bob = Math.round(.6 * Math.sin(t * Math.PI / 30));
    paint(ice, 0, 1 + bob);
    for (let i = 0; i < 5; i++) {
      const phase = (t * 2 + i * 13) % 30;
      const x = i * 3 + Math.round(phase / 15);
      const y = [12, 13, 14, 13, 12][i] + Math.round(bob / 2);
      const w = 1 + Math.round(1.5 * Math.sin(phase * Math.PI / 30));
      dot(x, y, "n", w);
      if (phase < 20) dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return iceberg_8bit;
},
function(){
const marsh_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#644027", U: "#89a431", N: "#63722d", V: "#233328",
    L: "#c9d94a", Z: "#506637", X: "#91b86d", F: "#fff2cf"
  };
  const marsh = [
    "......HHHHH......",
    "...U.HNNNNNNHH...",
    ".UUUNVVVVVVVNNH..",
    ".UULUNZZZZZZZVVN.",
    "NVVZZZZZZZZZZZZVN",
    "HNVXZZZZZZZZZZZV.",
    ".NVZZZZZZZZZZZVNN",
    "HHVVZZZZZZZZVVUUN",
    ".NNNVVVVVVVNUULL.",
    "..HHHNNNNNUHHUU..",
    ".....HHHHHHH....."
  ];
  const bubble = [
    ".XX.",
    "XFZX",
    "VZZV",
    ".VV."
  ];
  const ring = [
    ".LXXX.",
    "X....X",
    ".XXXX."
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
    const t = frame % 66;
    paint(marsh, 0, 3);
    for (const [x, y, lag, size] of [[8, 9, 0, 1.2], [5, 10, 43, .62], [11, 8, 13, .66]]) {
      const cycle = (t + lag) % 66;
      if (cycle < 22) {
        const r = size * pulse(cycle, -1, 15, 19, 22);
        stretch(bubble, 2, 3, r, r, x, y);
      } else if (cycle < 35) {
        const r = size * (cycle - 18) / 12;
        const w = Math.max(2, Math.round(6 * r));
        const left = x - Math.floor(w / 2);
        if (w > 3) stretch(ring, 0, 0, w / 6, 1, left, y - 1);
        else dot(left, y, "X", w);
      }
    }
    return canvas;
  };
})();
return marsh_8bit;
},
function(){
const dirtpath_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7736", J: "#a64e29", T: "#e6994d", N: "#167341",
    I: "#ffbd65", U: "#57b238", L: "#b1e44a"
  };
  const road = [
    "............OOO..",
    ".........JTTTTTTO",
    "........NNTTTIOOJ",
    ".......NTTITOOJ..",
    "......OTTITOOJ...",
    ".....OTTITOOJ....",
    "....OTTTTTOJ.....",
    "..NNTTITTOOJ.....",
    "..NJTTIITTON.....",
    "..OTTTIITTNNN....",
    ".JOTTTTTTTTOJ....",
    "NNOTTIITTTTOOJ...",
    "NNTTTTTITTTTOOJ..",
    "JOOOOOOOOOOOOOJ..",
    ".JJJJJJJJJJJJ...."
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
    const t = frame % 56;
    paint(road, 0, 1);
    for (const [x, y, delay] of [[9, 4, 0], [4, 9, 6], [11, 11, 13], [2, 14, 18]]) {
      const gust = pulse(t - delay, 0, 9, 12, 26) - .33 * pulse(t - delay, 24, 28, 29, 35);
      const h = y === 4 || y === 14 ? 2 : 3;
      const side = x > 8 ? 1 : -1;
      line(x, y, x + Math.round(h * .37 * gust), y - h, "U");
      line(x + side, y, x + 2 * side + Math.round(.65 * gust), y - 1, "N");
      dot(x, y - 1, "L");
    }
    return canvas;
  };
})();
return dirtpath_8bit;
},
function(){
const quicksand_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe673", T: "#ffa134", O: "#db7121", J: "#af481c",
    j: "#512535", K: "#26192c", I: "#ffcd64"
  };
  const pit = [
    ".....YYYYYY......",
    "...YYYYTTTTYY....",
    ".YYTTTOOOOOTTTYY.",
    "YYTOOOJJJJJOOOTT.",
    "YTOOJJjjjjjJJOOTT",
    "YTOJJjjKKKjjJJOTT",
    "TTOOJJjjKjjJJOOTT",
    "TTTOOOJJJJJOOOTT.",
    ".TYTTTOOOOOTTTT..",
    "..TTTTTTTTTTTO...",
    "....JJTTTTTJJ....",
    "......JJJ........"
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
    paint(pit, 0, 3);
    for (let i = 0; i < 19; i += 2) {
      const ft = (t + i * 11) % 36;
      const u = ft / 36;
      const a = i * 2.4 + .52 * u;
      const radius = 6.5 - 4.85 * u;
      const x = 8 + Math.round(Math.cos(a) * radius);
      const y = 8 + Math.round(Math.sin(a) * radius * .62);
      dot(x, y, ft < 16 ? "Y" : ft < 30 ? "I" : "O");
    }
    return canvas;
  };
})();
return quicksand_8bit;
},
function(){
const ripple_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", n: "#c4f6ff", c: "#42aafb"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    for (let k = 0; k < 2; k++) {
      const age = (t + 9 + k * 16) % 32;
      if (age === 0) continue;
      const radius = .65 + age * .236;
      for (let i = 0; i < 72; i++) {
        const a = i * Math.PI / 36;
        const end = 28 + 3 * Math.cos(3 * a + .4);
        if (age > end + 1) continue;
        const x = 8 + Math.round(radius * Math.cos(a));
        const y = 8 + Math.round(.44 * radius * Math.sin(a));
        const shine = i % 25 < 9;
        dot(x, y, shine ? "W" : Math.sin(a) > 0 ? "n" : "c");
      }
    }
    return canvas;
  };
})();
return ripple_8bit;
},
function(){
const dustpuff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd494", F: "#ffebba", T: "#ebad72", O: "#da985e"
  };
  const dust = [
    "....III...",
    "..IFIIIII.",
    ".FIIIIIIIT",
    "IIITTIIITT",
    "TTTTOOOTT.",
    ".TTO..OO.."
  ];
  const puff = [
    "..II..",
    ".IIIIT",
    "ITTTTT",
    "TTTTTO",
    ".OOOO."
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
    for (let i = 0; i < 3; i++) {
      const age = (t + 5 + 16 * i) % 48;
      const f = age / 48;
      const x = 1 + Math.round(15 * f);
      const y = 13 - Math.round(6 * f);
      const size = pulse(age, -1, 15, 23, 39);
      if (age < 38) stretch(dust, 5, 5, size, size * (1.6 - f), x, y);
      if (age > 7 && age < 33) {
        const rise = pulse(age, 7, 18, 20, 33);
        stretch(puff, 3, 4, rise * .85, rise, x + 2, y - 1 - Math.round(1.6 * rise));
      }
      if (age > 19) {
        for (let k = 0; k < 4; k++) {
          const dx = Math.round((age - 19) * (k - 1.25) * .064);
          const dy = Math.round(Math.sin((age - 19) * .12) * (2 + (k % 2) * 2));
          const size = pulse(age - k, 19, 25, 32, 45);
          if (size > .5) dot(Math.min(16, x + dx), y - dy, size > .85 ? "I" : "T");
        }
      }
    }
    return canvas;
  };
})();
return dustpuff_8bit;
},
function(){
const rainfall_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4dcfff", c: "#148cef", n: "#a6f2ff"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tracks = [
      [2, 4, 24], [2, 16, 24], [5, 8, 16], [5, 1, 16],
      [8, 2, 24], [8, 10, 24], [8, 18, 24], [11, 5, 16],
      [11, 13, 16], [15, 20, 24], [15, 8, 24]
    ];
    for (const [x, start, period] of tracks) {
      const f = (t + start) % period / period;
      const length = Math.min(1, f * 10, (1 - f) * 10);
      if (!length) continue;
      const long = period === 16;
      const h = Math.round((long ? 4 : 2) * length);
      const dx = x + Math.round((f - .5) * 3);
      const y = 1 + Math.round(f * 15);
      line(dx - Math.floor(h / 2), y - Math.round(h * .6), dx, y, long ? "d" : "c");
      dot(dx, y, long ? "n" : "d", 1, long ? 2 : 1);
    }
    return canvas;
  };
})();
return rainfall_8bit;
},
function(){
const snowfall_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#ccf5ff", W: "#fffefa", d: "#76bdec"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const lanes = [
      [1, 7, 72], [1, 39, 72], [5, 14, 36], [5, 30, 36], [8, 31, 72],
      [8, 69, 72], [11, 3, 36], [11, 23, 36], [15, 22, 72], [15, 55, 72]
    ];
    lanes.forEach(([x, offset, period], i) => {
      const age = (t + offset) % period / period;
      const sway = Math.round(Math.sin(age * Math.PI * 2 + i * 2));
      const y = Math.round(age * 16);
      const size = Math.min(1, age * 12, (1 - age) * 12);
      if (size <= .3) return;
      if (period === 36 && size >= .78) {
        dot(x + sway - 1, y, "n", 3);
        dot(x + sway, y - 1, "W", 1, 2);
        dot(x + sway, y + 1, "d");
      } else {
        dot(x + sway, y, "W");
      }
    });
    return canvas;
  };
})();
return snowfall_8bit;
},
function(){
const fog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#f8feff", C: "#cee3f2", A: "#97acc8"
  };
  const high = [
    "....WWCCC....",
    "..CCCCCCCCC..",
    "CCCCCCCCCCCCC",
    ".AAAAAAAAAAA."
  ];
  const mid = [
    ".CCCCCCCCCCCCC.",
    "AAAAAAAAAAAAAAA"
  ];
  const low = [
    "...CCCCCC....",
    ".WCCCCCCCCCC.",
    "AACCCCCCCCCAA",
    "..AAAAAAAAA.."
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
    const t = frame % 72;
    const a = Math.PI * t / 36;
    for (const [mist, shift, level, wind] of [[high, 4.5, -13, 1.65], [mid, 2.8, 0, 1], [low, 4.6, 14, 2]]) {
      const phase = a + shift;
      const dx = Math.round(wind * Math.sin(phase));
      const y = 8 + Math.round(level / 3) + Math.round(Math.sin(phase) * .6);
      paint(mist, 8 + dx - Math.floor(mist[0].length / 2), y - Math.floor(mist.length / 2));
      const edge = (t + level + 72) % 36;
      const x = 8 + dx - 5 + Math.round(edge / 3.5);
      dot(x, y, "C", 2);
      if (edge > 5 && edge < 30) dot(x, y - 1, "W", 2);
      if (edge > 12 && edge < 31) {
        const tail = Math.round(Math.sin((edge - 12) / 19 * Math.PI) * 2);
        dot(x - 2, y + 2, "A", tail + 1);
      }
    }
    return canvas;
  };
})();
return fog_8bit;
},
function(){
const breeze_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", z: "#95feed", X: "#21cec8", Z: "#0686ad"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    for (const [start, y, end, side, delay] of [[0, 5, 6, -1, 0], [2, 8, 14, -1, 7], [0, 11, 8, 1, 13]]) {
      const step = (t + 40 - delay) % 40;
      const curl = [[1, 0], [2, 1], [2, 2], [2, 3], [1, 4], [0, 4], [-1, 4], [-2, 3], [-2, 2]];
      for (let i = 0; i <= end - start + curl.length; i++) {
        const j = i - (end - start);
        const [x, dy] = j > 0 ? curl[j - 1] : [j, 0];
        const behind = step * 2 / 3 - i;
        const gleam = behind >= 0 && behind <= 3;
        dot(end + x, y + dy * side, gleam ? (behind < 1.25 ? "W" : "z") : "X");
        if (j <= 0) dot(end + x, y + 1, "Z");
      }
    }
    return canvas;
  };
})();
return breeze_8bit;
}
]);
