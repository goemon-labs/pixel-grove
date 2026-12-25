window.pixelBatch("4491-8bit",[
function(){
const guiro_8bit = (() => {
  // ギロ　12fps・20コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    poly([[16, 15], [21.6, 9.5], [20, 15], [21.6, 20], [16, 16.5]], "#c46a14");
    line(18, 14, 20, 12, "#8a4208"); line(18, 16, 20, 18, "#8a4208");
    poly([[7, 13], [12, 8.5], [15, 12]], "#c46a14");
    poly([[9, 18], [12, 21.6], [15, 18]], "#c46a14");
    ell(10.5, 15, 7.8, 4.4, "#ee9a28");
    for (let x = 6; x <= 16; x++) { put(x, 18, "#c46a14"); }
    rect(8, 19, 7, 1, "#c46a14");
    for (const x of [9, 11, 13, 15]) { line(x, 11, x, 15, "#6a2c04"); line(x + 1, 11, x + 1, 14, "#ffcc60"); }
    rect(4, 13, 3, 3, "#fff8e8");
    rect(5, 13, 2, 2, K);
    put(5, 13, "#ffffff");
    line(3, 17, 5, 17, "#5a2404");
    put(7, 17, "#ff8a68");
    const sx = 11 + Math.round(3.5 * Math.sin(TAU * t / 20));
    outline();
    line(sx - 1, 11, sx + 6, 4, K);
    line(sx + 1, 12, sx + 6, 7, K);
    line(sx, 11, sx + 3, 8, "#fff0c8");
    line(sx + 1, 11, sx + 4, 8, "#e8d09c");
    line(sx + 3, 8, sx + 6, 5, "#ff6a5c");
    line(sx + 4, 8, sx + 6, 6, "#e32f3c");
    line(sx + 3, 7, sx + 5, 5, "#e32f3c");
    put(sx + 6, 4, K);
    if (Math.abs(Math.cos(TAU * t / 20)) > 0.3) {
      const j = t % 2;
      for (const [a, b] of [[-3, 8], [-4, 10], [-1, 6]]) {
        put(sx + a - j, b - j, "#f08a10");
        put(sx + a - j - 1, b - j - 1, "#f08a10");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 20) + 20) % 20;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return guiro_8bit;
},
function(){
const tin_whistle_8bit = (() => {
  // ティンホイッスル　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    for (let k = 0; k <= 11; k++) {
      const x = 3 + k, y = 20 - k;
      put(x, y, "#ffffff"); put(x + 1, y, "#dfe6f6"); put(x + 1, y + 1, "#a4aecc"); put(x, y + 1, "#dfe6f6"); put(x - 1, y, "#ffffff");
    }
    put(3, 21, "#616a8c"); put(4, 21, "#a4aecc"); put(3, 20, "#a4aecc");
    for (let k = 0; k <= 4; k++) {
      const x = 14 + k, y = 8 - k;
      put(x, y, "#4cd484"); put(x + 1, y, "#1fa05c"); put(x + 1, y + 1, "#10643c"); put(x, y + 1, "#1fa05c");
      put(x - 1, y, "#c0ffd8");
    }
    put(14, 9, "#0a3420"); put(15, 8, "#0a3420");
    const closed = (Math.floor(t / 5) + 3) % 12;
    const count = closed <= 6 ? closed : 12 - closed;
    for (let i = 0; i < 6; i++) {
      const x = 12 - i * 1.5 + (i % 2 ? 0.5 : 0), y = 12 + i * 1.5 - (i % 2 ? 0.5 : 0);
      const px = Math.round(x), py = Math.round(y);
      if (i < count) { put(px, py, "#ffd4b0"); put(px + 1, py, "#f4b48c"); put(px + 1, py + 1, "#c07858"); }
      else put(px, py, "#1c1428");
    }
    outline();
    for (let i = 0; i < 2; i++) {
      const p = ((t + i * 30) % 60) / 60;
      const x = Math.round([15, 17][i] + Math.sin(p * TAU * 2 + i) * 0.8);
      const y = Math.round(19 - p * 6);
      rect(x - 1, y, 3, 2, "#27b868");
      put(x - 1, y, "#60e494");
      line(x + 1, y - 4, x + 1, y, "#0a6c3c");
      put(x + 2, y - 4, "#27b868");
      put(x + 3, y - 3, "#27b868");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return tin_whistle_8bit;
},
function(){
const handheld_dictionary_8bit = (() => {
  // 電子辞書　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const u = (t + 24) % 60;
    const open = u < 4 ? 0 : Math.min(1, (u - 4) / 10);
    const h = Math.round(open * 10);
    poly([[4, 14], [20.5, 14], [22, 20], [2.5, 20]], "#27357c");
    rect(3, 20, 19, 2, "#1c2458");
    poly([[5, 15], [19.5, 15], [20.5, 19.5], [4, 19.5]], "#4c569c");
    for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) {
      const hot = u > 18 && (c * 3 + r * 7) % 13 === Math.floor(u / 3) % 13;
      put(6 - r + c * 2, 16 + r * 2, hot ? "#ffd850" : "#eef0fc");
    }
    if (h === 0) {
      poly([[4, 13], [20.5, 13], [22, 19.5], [2.5, 19.5]], "#3e52aa");
      rect(10, 16, 5, 1, "#ffe070");
    } else {
      rect(4, 14 - h, 17, h, "#27357c");
      rect(4, 14 - h, 17, 1, "#3e52aa");
      if (h > 3) rect(6, 15 - h, 13, h - 2, "#d8f8e8");
      if (open === 1) {
        const shown = u < 14 ? 0 : Math.min(4, Math.floor((u - 12) / 2));
        const scroll = u > 26 ? Math.floor((u - 26) / 4) : 0;
        rect(6, 5, 13, 1, "#2c6c74");
        rect(7, 5, 4, 1, "#e8fff4");
        for (let i = 0; i < shown; i++) {
          put(7, 6 + i * 2 + 1, "#e86c3c");
          rect(9, 7 + i * 2, [8, 5, 9, 4, 7, 8, 3][(i + scroll) % 7], 1, "#1e4854");
        }
      }
      rect(5, 14, 15, 1, "#c0c8e8");
    }
    outline();
    if (u >= 12 && u < 20) { spark(2, 5, "#60e0ff", 0); spark(21, 8, "#60e0ff", 0); put(2, 4, "#60e0ff"); put(21, 9, "#60e0ff"); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return handheld_dictionary_8bit;
},
function(){
const film_projector_8bit = (() => {
  // 映写機　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    line(7, 17, 4, 21, "#35314a"); line(8, 17, 5, 21, "#35314a");
    line(12, 17, 15, 21, "#35314a"); line(13, 17, 16, 21, "#35314a");
    line(7, 9, 9, 12, "#514c6e"); line(14, 9, 12, 12, "#514c6e");
    for (const [cx, cy] of [[6, 6], [14, 6]]) {
      ell(cx, cy, 3.4, 3.4, "#d0d8ec");
      ell(cx, cy, 2, 2, "#4a2c20");
      for (let k = 0; k < 3; k++) {
        const a = TAU * t / 30 + k * TAU / 3;
        line(cx, cy, cx + Math.cos(a) * 2.4, cy + Math.sin(a) * 2.4, "#99a3c0");
      }
      put(cx, cy, "#ffffff");
    }
    rect(3, 11, 13, 7, "#35314a");
    rect(3, 11, 13, 1, "#514c6e");
    rect(4, 13, 4, 1, "#141019"); rect(4, 15, 4, 1, "#141019");
    ell(11.5, 14.5, 1.8, 1.8, "#d0d8ec");
    const a = TAU * t / 15;
    put(11.5 + Math.cos(a) * 1.4, 14.5 + Math.sin(a) * 1.4, "#5c6482");
    put(9, 12, t % 10 < 5 ? "#ff5a4a" : "#8a2430");
    rect(16, 12, 2, 5, "#99a3c0");
    rect(18, 11, 1, 7, "#514c6e");
    put(18, 13, "#d8f8ff"); put(18, 14, "#8cd8f8"); put(18, 15, "#3a70a8");
    outline();
    const flick = [0, 1, 0, 2, 1, 0][t % 6];
    for (let x = 19; x <= 21; x++) {
      const half = 1 + (x - 19) * 2 + (flick === 1 ? 1 : 0);
      for (let y = 14 - half; y <= 14 + half; y++) {
        const d = Math.abs(y - 14);
        if (d <= 0 && flick !== 2) put(x, y, "#ffffff");
        else if ((x + y + t) % 2 === 0) put(x, y, d < half - 1 ? "#fff6b0" : "#f0c850");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return film_projector_8bit;
},
function(){
const meteoric_iron_8bit = (() => {
  // 隕鉄　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    poly([[3, 15], [3.6, 9], [7, 5], [12, 3], [16, 4.5], [19, 6], [21.6, 11], [21, 17], [17, 20.4], [12, 21.6], [6.5, 20]], "#54475a");
    poly([[3, 14], [8, 17], [13, 21.6], [6.5, 20]], "#362c3c");
    poly([[14, 21], [21, 17], [21.6, 11], [18, 16]], "#362c3c");
    for (const [x, y] of [[6, 8], [10, 5], [5, 13], [8, 18], [15, 5], [19, 10], [12, 20]]) {
      put(x, y, "#1c1424"); put(x + 1, y, "#1c1424"); put(x, y + 1, "#8a7c90");
    }
    poly([[9, 8], [15, 7], [19.6, 10.5], [19.4, 16], [15.5, 19], [10, 17.6], [7.5, 13]], "#8a94b0");
    const sweep = -6 + (t % 30) * 1.1;
    const faces = { "#8a94b0": 1 };
    for (let y = 7; y <= 19; y++) for (let x = 8; x <= 19; x++) {
      if (!faces[G[y * S + x]] && G[y * S + x] !== "#8a94b0") continue;
      let col = (x + y) % 4 === 0 ? "#e8eefc" : (x * 2 - y + 40) % 5 === 0 ? "#c4cce4" : (y * 2 - x + 40) % 7 === 0 ? "#565e7c" : "#8a94b0";
      const d = x - y * 0.5 - sweep;
      if (d >= 0 && d < 3) col = col === "#e8eefc" || col === "#c4cce4" ? "#ffffff" : "#e0ecff";
      put(x, y, col);
    }
    const heat = 0.5 + 0.5 * Math.sin(TAU * t / 30);
    const hc = heat > 0.66 ? "#ffb040" : heat > 0.33 ? "#e87030" : "#a84428";
    for (let x = 3; x <= 21; x++) {
      for (let y = 21; y >= 15; y--) if (G[y * S + x]) { put(x, y, hc); break; }
    }
    outline();
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 10) % 30) / 30;
      const x = [3, 20, 4][i];
      const y = [8, 6, 6][i] - p * 3;
      if (p < 0.75) put(x, y, p < 0.4 ? "#ff8a30" : "#c85830");
    }
    if (t % 30 > 8 && t % 30 < 22) spark(16, 9, "#a8c8ff", 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return meteoric_iron_8bit;
},
function(){
const indigo_dye_ball_8bit = (() => {
  // 藍玉　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    poly([[9, 16], [22, 16], [20.5, 19.5], [18, 21.6], [13, 21.6], [10.5, 19.5]], "#8a5434");
    rect(12, 19, 8, 1, "#b87c48");
    ell(15.5, 16, 6, 2.2, "#b87c48");
    ell(15.5, 16, 5, 1.3, "#24389c");
    const r = (t % 20) / 20;
    for (const k of [r, (r + 0.5) % 1]) {
      const w = 1.5 + k * 3.5;
      put(15.5 - w, 16, k < 0.5 ? "#7c9cf0" : "#5874d0");
      put(15.5 + w, 16, k < 0.5 ? "#7c9cf0" : "#5874d0");
    }
    const level = t < 45 ? 15 - t * 0.21 : 5.5 + (t - 45) * 0.66;
    const sway = Math.sin(TAU * t / 30);
    [11, 14, 17, 20].forEach((x, i) => {
      const gap = i < 3;
      for (let y = 6; y <= 15; y++) {
        const q = (y - 6) / 9;
        const o = Math.round((i - 1.5) * 0.7 * Math.sin(Math.PI * q) + sway * q * (1 - q) * 2);
        const dyed = y >= level;
        const tw = (y + i) % 3 === 0;
        put(x + o - 1, y, dyed ? (tw ? "#6c8cec" : "#2c48b0") : tw ? "#c8bcb4" : "#ffffff");
        put(x + o, y, dyed ? "#1c2c80" : "#f4ecdc");
        if (gap) put(x + o + 1, y, dyed ? "#141f60" : "#9c8c90");
      }
    });
    rect(9, 4, 13, 2, "#8a5434");
    rect(9, 4, 13, 1, "#c48c50");
    for (const x of [10, 13, 16, 19]) rect(x, 4, 2, 2, "#f4ecdc");
    outline();
    for (const [x, y, rad] of [[6, 12.5, 2.8], [8, 18, 3], [5, 18, 2.4]]) {
      ell(x, y, rad + 1, rad + 1, K);
      ell(x, y, rad, rad, "#1c2c74");
      ell(x - 0.7, y - 0.7, rad - 1.2, rad - 1.2, "#3048a4");
      put(x - 1, y - 1, "#7c9cec");
      put(x + 1, y, "#0c1244");
      put(x, y + 1, "#0c1244");
    }
    const p = (t % 15) / 15;
    if (p < 0.8) { put(10, 12 + p * 4, "#3c60d0"); put(10, 13 + p * 4, "#2440a0"); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return indigo_dye_ball_8bit;
},
function(){
const day_night_cycle_dial_8bit = (() => {
  // 昼夜サイクル時計　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const cx = 12, cy = 12.5, rot = TAU * t / 60;
    ell(cx, cy, 9, 9, "#e09c18");
    ell(cx - 0.6, cy - 0.6, 8.2, 8.2, "#ffcc38");
    const nx = -Math.sin(rot), ny = Math.cos(rot);
    for (let y = 4; y <= 20; y++) for (let x = 4; x <= 20; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > 7.4) continue;
      const side = dx * nx + dy * ny;
      let c;
      if (side < 0) c = side > -1.6 ? "#ffc888" : "#56b8f4";
      else c = side < 1.6 ? "#4c3c90" : "#242a6c";
      put(x, y, c);
    }
    const at = (a, r) => [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)];
    const sun = at(rot - Math.PI / 2, 4.4);
    rect(sun[0] - 1, sun[1] - 1, 3, 3, "#ffa820");
    put(sun[0] - 1, sun[1] - 1, "#ffe048"); put(sun[0], sun[1], "#ffffe0");
    put(sun[0], sun[1] - 1, "#ffe048"); put(sun[0] - 1, sun[1], "#ffe048");
    for (const [a, b] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) put(sun[0] + a, sun[1] + b, "#fff070");
    const moon = at(rot + Math.PI / 2, 4.4);
    for (const [a, b] of [[-1, -1], [0, -2], [-2, 0], [-1, 0], [-1, 1], [0, 1], [1, 1], [-2, -1], [0, 2]]) put(moon[0] + a, moon[1] + b, "#f8ec9c");
    put(moon[0] - 1, moon[1], "#fffcd0");
    for (const [a, r] of [[0.8, 5.6], [2.4, 6], [1.2, 1.6]]) {
      const p = at(rot + a, r);
      put(p[0], p[1], (t + Math.floor(r)) % 12 < 6 ? "#ffffff" : "#a8b0f0");
    }
    for (let k = 0; k < 8; k++) {
      const p = at(k * TAU / 8, 8.3);
      put(p[0], p[1], k % 2 ? "#a86c10" : "#fff6b0");
    }
    put(12, 12, "#ffcc38"); put(12, 13, "#e09c18");
    outline();
    for (let y = 3; y <= 7; y++) {
      const half = y < 5 ? 2 : y < 7 ? 1 : 0;
      put(12 - half - 1, y, K); put(12 + half + 1, y, K);
      for (let i = -half; i <= half; i++) put(12 + i, y, i < 0 ? "#ff6a5c" : "#e32f3c");
    }
    put(12, 8, K);
    put(12, 3, "#ffdf5a"); put(12, 4, "#ffcc38");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return day_night_cycle_dial_8bit;
},
function(){
const spatial_rift_8bit = (() => {
  // 空間の裂け目　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > py) !== (p[j][1] > py) && px < (p[j][0] - p[i][0]) * (py - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
      }
      if (inside) put(x, y, c);
    }
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function rnd(n) {
    const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453;
    return v - Math.floor(v);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const pulse = 0.5 - 0.5 * Math.cos(TAU * t / 30);
    const w = 3 + pulse * 2.6;
    const right = [[12, 3, 0], [13.5, 6, 0.55], [12.5, 8, 0.45], [14, 11, 1], [13, 13, 0.8], [13.6, 16, 0.85], [12, 18, 0.4], [12, 21.6, 0]];
    const left = [[11, 6, 0.4], [11.8, 8, 0.75], [10, 11, 0.9], [11.5, 13, 0.8], [10.4, 16, 0.75], [11.8, 18, 0.4]];
    const shape = (k, c) => {
      const p = right.map(([x, y, q]) => [x + q * (w + k), y]);
      for (let i = left.length - 1; i >= 0; i--) p.push([left[i][0] - left[i][2] * (w + k), left[i][1]]);
      poly(p, c);
    };
    shape(2, "#8c3ce0");
    shape(1, "#c890ff");
    shape(-0.4, "#0e0a2c");
    for (let y = 3; y <= 21; y++) for (let x = 3; x <= 21; x++) {
      if (G[y * S + x] !== "#0e0a2c") continue;
      const v = Math.sin((x * 0.6) + (y * 0.4) + TAU * t / 60 * 2) + Math.sin(y * 0.55 - x * 0.25);
      if (v > 1.05) put(x, y, "#3c2478"); else if (v < -1.3) put(x, y, "#12305c");
    }
    [[12, 7], [11, 11], [13, 13], [11, 15], [12, 18], [14, 11]].forEach(([x, y], i) => {
      const c = G[y * S + x];
      if (c === "#0e0a2c" || c === "#3c2478" || c === "#12305c") put(x, y, (t + i * 7) % 20 < 10 ? "#ffffff" : "#8c9ce8");
    });
    put(12, 3, "#f4c8ff"); put(12, 21, "#f4c8ff");
    outline();
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      const p = ((t + i * 5) % 30) / 30;
      const x = Math.round(12 + side * (6 + pulse * 2 + p * 2));
      const y = Math.round([5, 6, 11, 14, 19, 18][i] - p * 2);
      put(x, y, "#c890ff");
      if (i % 3 === 0) { put(x + 1, y, "#8c48e0"); put(x, y + 1, "#8c48e0"); }
    }
    if (t % 10 < 5) {
      const k = Math.floor(t / 5);
      for (const side of [-1, 1]) {
        let x = 12 + side * Math.round(w + 1), y = 8 + Math.floor(rnd(k + side + 3) * 8);
        for (let i = 0; i < 3; i++) {
          put(x, y, "#ffffff");
          x += side; y += i % 2 ? -1 : 1;
          put(x, y, "#f4c8ff");
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return spatial_rift_8bit;
},
function(){
const hagoromo_robe_8bit = (() => {
  // 天女の羽衣　12fps・30コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const TAU = Math.PI * 2;
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const ph = TAU * t / 30;
    const base = [[3.6, 19], [6, 20], [7, 16], [4.6, 11], [7.5, 6], [12, 4.4], [16.6, 6], [19.4, 11], [17, 16], [18, 19.4], [20.4, 18]];
    const pos = (q) => {
      const n = base.length - 1;
      const i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i;
      const p0 = base[Math.max(0, i - 1)], p1 = base[i], p2 = base[i + 1], p3 = base[Math.min(n, i + 2)];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
      const end = Math.pow(Math.abs(q - 0.5) * 2, 1.6);
      return [cr(p0[0], p1[0], p2[0], p3[0]) + Math.sin(q * 13 - ph) * end * 0.6,
        cr(p0[1], p1[1], p2[1], p3[1]) + Math.sin(q * 9 - ph + 1) * (0.3 + end * 0.7)];
    };
    const pastel = [["#ffb4d4", "#ffe0ee"], ["#ffe0a0", "#fff4d0"], ["#b4f4cc", "#e4fff0"], ["#b0dcff", "#e0f4ff"], ["#d0bcff", "#f0e8ff"]];
    for (let k = 0; k <= 160; k++) {
      const q = k / 160;
      const a = pos(q), b = pos(Math.min(1, q + 0.01)), c = pos(Math.max(0, q - 0.01));
      const len = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
      const nx = -(b[1] - c[1]) / len, ny = (b[0] - c[0]) / len;
      const tw = Math.cos(q * 14 - ph);
      const half = (0.5 + 0.9 * Math.sin(Math.PI * (0.08 + q * 0.84))) * (0.55 + 0.45 * Math.abs(tw));
      for (let o = -half; o <= half; o += 0.4) {
        const band = Math.floor((((q * 3 - t / 30) % 1) + 1) % 1 * 5);
        put(a[0] + nx * o, a[1] + ny * o, pastel[band][o > 0.3 || tw > 0.85 ? 1 : 0]);
      }
    }
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = "#6a4a8c";
    }
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 5) % 30) / 30;
      const x = [11, 13, 9, 15, 12, 10][i];
      const y = [9, 12, 15, 17, 19, 12][i] + p * 2;
      if (p < 0.7) spark(x, y, ["#ffd860", "#ff9cc8", "#70d0ff"][i % 3], p > 0.2 && p < 0.45);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return hagoromo_robe_8bit;
},
function(){
const tea_canister_chazutsu_8bit = (() => {
  // 茶筒　12fps・60コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function outline() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r) {
    put(x, y, "#ffffff");
    if (r) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = G[y * S + x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function paint(t) {
    const u = (t + 6) % 60;
    const ease = (a) => Math.max(0, Math.min(1, a));
    const down = u < 40 ? ease((u - 14) / 20) : 1 - ease((u - 46) / 12);
    rect(3, 11, 11, 10, "#b04c30");
    rect(4, 21, 9, 1, "#8a3424");
    rect(4, 11, 2, 10, "#e88c60");
    rect(10, 11, 2, 10, "#8a3424");
    rect(12, 11, 2, 10, "#4c1c18");
    for (const [x, y] of [[6, 14], [8, 17], [4, 17], [9, 15], [6, 19]]) { put(x, y, "#5c2018"); put(x + 1, y, "#5c2018"); }
    for (const y of [13, 20]) {
      for (let x = 3; x <= 13; x++) put(x, y + (x > 4 && x < 12 ? 1 : 0), x < 5 ? "#ffe478" : x < 11 ? "#e0b038" : "#8a6418");
    }
    ell(8, 11, 5.2, 1.8, "#e4eaf8");
    rect(5, 10, 7, 2, "#2c2438");
    for (const [x, y, c] of [[5, 11, "#3c7a30"], [6, 11, "#70b048"], [7, 10, "#3c7a30"], [8, 11, "#3c7a30"], [9, 11, "#70b048"], [10, 10, "#70b048"], [11, 11, "#3c7a30"]]) put(x, y, c);
    const ly = 4 + Math.round(down * 6);
    if (down < 0.95) {
      rect(4, ly + 1, 9, 2, "#b0bad2");
      rect(4, ly + 1, 2, 2, "#e4eaf8");
      rect(11, ly + 1, 2, 2, "#68718f");
    }
    rect(4, ly, 9, 1, "#e4eaf8");
    rect(7, ly - 1, 3, 1, "#e0b038");
    put(7, ly - 1, "#ffe478");
    line(20, 11, 19, 17, "#d0a050");
    line(21, 11, 20, 17, "#8a5c24");
    ell(18, 19, 3.2, 2.4, "#d0a050");
    put(16, 20, "#f0cc7c"); put(17, 21, "#f0cc7c");
    ell(18, 18, 2.4, 1.2, "#4a9434");
    put(17, 17, "#90d060"); put(19, 18, "#1c4c20"); put(18, 18, "#a8e070"); put(16, 18, "#2c6c28");
    outline();
    if (down > 0.98) { put(2, 9, "#f0a020"); put(3, 8, "#f0a020"); put(15, 9, "#f0a020"); put(16, 8, "#f0a020"); }
    else if (u % 12 < 6) spark(14, ly, "#ffe478", 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return tea_canister_chazutsu_8bit;
}
]);
