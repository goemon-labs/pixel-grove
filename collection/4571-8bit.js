window.pixelBatch("4571-8bit",[
function(){
const gold_leaf_8bit = (() => {
  // 金箔の束　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#8a5806", b: "#bc820c", c: "#e8b01c", d: "#ffd23c", e: "#ffee82", p: "#a89c88", q: "#d6ccb4", r: "#f2ebd8", j: "#5c6a1e", k: "#98a63c", l: "#cfd468" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function edge(c) {
    const src = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) g[i] = c;
      }
    }
  }

  function scene(f) {
  const ph = f * Math.PI / 24;
  poly([[1, 15], [12, 18], [20, 14], [20, 16.5], [12, 21], [1, 18]], "q");
  line(1, 16, 11, 19, "c"); line(12, 19, 19, 15, "b"); line(1, 18, 11, 20, "p"); line(12, 20, 19, 17, "p");
  poly([[1, 15], [9, 11], [21, 14], [12, 19]], "r");
  poly([[4, 15], [9, 13], [18, 14.5], [12, 17]], "d");
  line(6, 15, 9, 14, "e"); line(12, 17, 17, 15, "c");
  const lift = Math.round((0.5 - 0.5 * Math.cos(ph)) * 2);
  const base = g;
  g = new Array(S * S).fill("");
  let end = 0;
  for (let x = 3; x <= 15; x++) {
    const u = (x - 3) / 12;
    const wave = Math.sin(u * 5 - ph * 3), y = Math.round(8 - lift - wave * 1.2 + (u - 0.5) * 1.5);
    const sl = Math.cos(u * 5 - ph * 3);
    const top = x < 6 ? 6 - x : 0, bot = x > 12 ? x - 12 : 0;
    box(x, y - 2 + Math.floor(top / 2), 1, 5 - Math.floor(top / 2) - Math.floor(bot / 2), sl > 0.5 ? "e" : sl > -0.3 ? "d" : "c");
    dot(x, y + 2 - Math.floor(bot / 2), "b");
    if (x === 15) end = y;
  }
  edge("a");
  for (let i = 0; i < S * S; i++) if (!g[i]) g[i] = base[i];
  line(15, end - 1, 20, end - 5, "k"); line(15, end + 1, 20, end - 2, "k");
  dot(20, end - 5, "l"); dot(19, end - 4, "l"); dot(20, end - 2, "j");
  for (let i = 0; i < 6; i++) {
    const t = ((f + i * 11) % 48) / 48;
    const x = 3 + (i * 7) % 16 + Math.sin(t * Math.PI * 2 + i), y = 13 - t * 12 + (i % 3);
    if (t < 0.85) dot(x, y, i % 2 ? "c" : "b");
  }
  [[4, 3], [15, 2], [9, 1]].forEach(([x, y], i) => {
    const k = (f + i * 8) % 24;
    if (k < 10) spark(x, y + 1, [0, 1, 2, 2, 1, 1, 1, 0, 0, 0][k], "d");
  });
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return gold_leaf_8bit;
},
function(){
const folding_umbrella_8bit = (() => {
  // 折りたたみ傘　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#10163e", b: "#1c2a6a", c: "#2c4496", d: "#4666c0", e: "#7a9ae8", s: "#8890a8", t: "#cdd4e6", j: "#5a2e16", k: "#8c4c24", l: "#c47c3c", x: "#2f9fe8", y: "#8fd4ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  let open = 1, ext = 1;
  if (f >= 28 && f < 33) open = 1 - (f - 27) / 5;
  else if (f >= 33 && f < 38) { open = 0; ext = 1 - (f - 32) / 5; }
  else if (f >= 38 && f < 43) { open = 0; ext = (f - 37) / 5; }
  else if (f >= 43) open = [0.3, 0.65, 0.95, 1.08, 1.02][f - 43];
  const top = Math.round(10 - 6 * ext);
  box(10, top, 1, 16 - top, "t"); box(11, top, 1, 16 - top, "s");
  box(9, 13, 4, 1, "s");
  box(9, 16, 4, 4, "k"); box(9, 16, 1, 4, "l"); box(12, 16, 1, 4, "j"); box(10, 20, 2, 1, "j");
  line(13, 19, 15, 20, "b"); line(15, 20, 15, 17, "b"); dot(14, 16, "b");
  const hw = open > 0.02 ? 3 + 6.5 * open : 0;
  if (hw) {
    const apex = top - 1, rim = Math.round(apex + 11 - 4 * Math.min(1, open));
    const rot = Math.floor(f < 28 ? f / 28 * 8 : 0);
    for (let y = apex; y <= rim; y++) {
      const h = (rim - y) / Math.max(1, rim - apex);
      const half = hw * Math.sqrt(Math.max(0.06, 1 - h * h));
      for (let x = Math.ceil(10.5 - half); x <= Math.floor(10.5 + half); x++) {
        const seam = Math.round((x - 10.5) / half * 4 + 8 + rot * 0.5);
        let c = x < 7 ? "d" : x < 13 ? "c" : "b";
        if (((x + rot) % 4 + 4) % 4 === 0 && (y - apex) % 3 === 1) c = "W";
        else if (((x + rot) % 4 + 4) % 4 === 2 && (y - apex) % 3 === 2) c = "t";
        else if (y === rim && seam % 2) c = "a";
        dot(x, y, c);
      }
    }
    for (let k = 0; k <= 4; k++) dot(10.5 - hw + hw * k / 2, rim + 1, "s");
    box(10, apex - 1, 2, 1, "s");
  } else {
    poly([[10, top], [11.5, top], [14, top + 3], [12.5, 12.5], [8.5, 12.5], [7, top + 3]], "c");
    box(10, top + 1, 1, 12 - top, "b");
    dot(9, top + 3, "W"); dot(12, top + 5, "W"); dot(9, top + 7, "t"); box(9, 11, 4, 1, "a");
  }
  [2, 5, 14, 18, 8].forEach((x, i) => {
    const t = ((f * 2 + i * 7) % 24) / 24;
    const dx = hw ? (x - 10.5) / hw : 9;
    const hit = open > 0.6 && Math.abs(dx) < 1 ? top : 20;
    const y = Math.round(1 + t * 17);
    if (y < hit - 1) { dot(x, y, "y"); dot(x, y + 1, "x"); }
    else if (hit < 18 && y < hit + 6) { dot(x - 1, hit - 1, "x"); dot(x + 1, hit - 2, "y"); }
  });
  if (f >= 46 || f < 2) { spark(3, 11, 1, "x"); spark(18, 11, 1, "x"); }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return folding_umbrella_8bit;
},
function(){
const affection_meter_8bit = (() => {
  // 好感度ハート目盛り　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#8a1450", b: "#cc2874", c: "#ff4f94", d: "#ff8cba", e: "#ffc8de", p: "#3c2858", q: "#5c4480", r: "#8466ac", g: "#a8740c", y: "#f4be2c", z: "#ffee8c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function art(x, y, rows, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, c || row[i]);
    });
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
  const t = (f + 20) % 48, filled = t / 6, full = t >= 30;
  box(2, 10, 18, 8, "q"); box(1, 11, 20, 6, "q"); box(2, 10, 18, 1, "r");
  box(2, 12, 18, 4, "p");
  box(5, 19, 12, 2, "p");
  const w = Math.round(Math.min(1, t / 30) * 12);
  box(5, 19, w, 1, "d"); box(5, 20, w, 1, "b");
  for (let k = 0; k < 5; k++) {
    const x = 2 + k * 4, lv = Math.max(0, Math.min(1, filled - k));
    const hop = full && t < 45 && Math.sin((t - 30 - k * 1.5) * 0.7) > 0.5 && t - 30 > k * 1.5 ? 1 : 0;
    const c = lv >= 1 ? "c" : lv > 0 ? "b" : "r";
    art(x, 12 - hop, ["x.x", "xxx", ".x."], c);
    if (lv >= 1) dot(x, 12 - hop, "e");
  }
  const beat = full ? Math.sin((t - 30) * 0.8) > 0.3 : t % 6 < 2;
  if (beat) art(5, 1, [
    "..yy...yy..",
    ".yzzy.yzzy.",
    "yzccczccczy",
    "yzWWccccccy",
    "yzWccccccby",
    ".ycccccccby.",
    "..ycccccby.",
    "...ycccby..",
    "....yby....",
    ".....y....."
  ]);
  else art(6, 2, [
    ".yy...yy.",
    "yccy.yccy",
    "yWccycccy",
    "yWcccccby",
    ".ycccccy.",
    "..ycccy..",
    "...ycy...",
    "....y...."
  ]);
  if (full) {
    const u = (t - 30) / 18;
    for (const [s, h] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
      art(Math.round(9.5 + s * (7 + u * 1.5)), Math.round(7 - h * 4 - u * 2), ["x.x", "xxx", ".x."], h ? "d" : "c");
    }
  } else {
    spark(3, 4, t % 12 < 6 ? 1 : 0, "y"); spark(18, 3, t % 12 < 6 ? 0 : 1, "y");
  }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return affection_meter_8bit;
},
function(){
const golden_monkey_8bit = (() => {
  // キンシコウ　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", a: "#7a2e08", b: "#b44e0c", c: "#e27714", d: "#ffa424", e: "#ffcd55", h: "#ffeca0", p: "#4c7ca8", q: "#7eb6d8", r: "#b4e0f0", s: "#e2f8ff", m: "#c0506a", j: "#3a2a28", k: "#5c4438" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }

  function scene(f) {
  const ph = f * Math.PI / 24, w = Math.sin(ph), w2 = Math.round(Math.sin(ph * 2 - 1));
  const br = Math.sin(ph * 2) > 0.5 ? 1 : 0;
  const tx = Math.round(w);
  line(14, 18, 18, 18, "c"); line(18, 18, 19, 14, "c"); line(19, 18, 20, 14, "b"); line(18, 14, 18 + tx, 10, "d"); line(19, 13, 19 + tx, 10, "c"); dot(18 + tx, 9, "e");
  box(1, 19, 20, 1, "k"); box(2, 20, 18, 1, "j");
  ell(9.5, 14, 6.5, 5, "c");
  for (let i = 0; i < 3; i++) {
    const y = 11 + i * 3, s = i % 2 ? w2 : 0;
    poly([[4, y], [1.5 + s, y + 3.5], [5, y + 3]], "d"); poly([[15, y], [17.5 + s, y + 3.5], [14, y + 3]], "b");
  }
  ell(9.5, 7 + br, 6.8, 5.2, "d");
  dot(3, 9 + br + w2, "e"); dot(2, 10 + br + w2, "e"); dot(16, 9 + br + w2, "c"); dot(17, 10 + br + w2, "c");
  box(7, 2 + br, 6, 1, "e"); dot(9 + tx, 1 + br, "h"); dot(12 + tx, 1 + br, "e");
  box(8, 3 + br, 4, 1, "h");
  ell(7.5, 7 + br, 2.6, 2.8, "r"); ell(11.5, 7 + br, 2.6, 2.8, "r"); ell(9.5, 9 + br, 3.2, 2.4, "s");
  const blink = f >= 30 && f < 33;
  for (const x of [7, 12]) { if (blink) box(x - 0, 7 + br, 1, 1, "p"); else { box(x, 6 + br, 1, 2, "K"); } }
  dot(9, 8 + br, "p"); dot(10, 8 + br, "p"); box(8, 10 + br, 4, 1, "m");
  ell(9.5, 15, 3.4, 3.4, "h"); ell(9.5, 13.5 + br, 3, 2.6, "e");
  box(8, 13 + br, 4, 3, "r"); box(8, 13 + br, 1, 2, "K"); box(11, 13 + br, 1, 2, "K"); dot(10, 15 + br, "m");
  line(4, 12, 4, 16, "e"); line(4, 16, 8, 17, "d"); line(5, 12, 5, 15, "d");
  line(15, 12, 15, 16, "c"); line(15, 16, 11, 17, "c"); line(14, 12, 14, 15, "b");
  box(8, 17, 2, 1, "r"); box(11, 17, 2, 1, "r");
  box(5, 18, 3, 1, "q"); box(12, 18, 3, 1, "q");
  for (let k = 0; k < 2; k++) {
    const x = 1 + Math.floor((f * 18 / 48 + k * 9) % 18), y = [3, 14][k] + (k ? 0 : 0);
    if (!g[y * S + x]) dot(x, y, "q");
    if (!g[y * S + x + 1]) dot(x + 1, y, "r");
  }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return golden_monkey_8bit;
},
function(){
const shiromuku_8bit = (() => {
  // 白無垢の花嫁衣装　12fps・48コマ
  const S = 22;
  const PAL = { W: "#ffffff", K: "#251728", O: "#7c7c9c", b: "#b4b4d0", c: "#d8d9ea", p: "#8c0c24", q: "#d01c34", r: "#f4505a", y: "#e8ac24", z: "#ffd848", h: "#241626", s: "#e4bca8", i: "#fbe6da", j: "#6c3420", l: "#a45c30" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, c);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function edge(c) {
    const src = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) g[i] = c;
      }
    }
  }

  function scene(f) {
  poly([[7, 10], [15, 10], [15, 13], [18, 17], [21, 18.5], [1, 18.5], [4, 17], [7, 13]], "W");
  line(8, 13, 6, 17, "b"); line(13, 13, 15, 17, "b"); line(9, 15, 8, 17, "c");
  poly([[7, 10], [4, 12], [3, 16], [7, 16]], "W"); poly([[15, 10], [18, 12], [19, 16], [15, 16]], "c");
  box(3, 16, 4, 1, "q"); box(15, 16, 4, 1, "q"); line(7, 11, 7, 15, "b"); line(14, 11, 14, 15, "b");
  box(2, 18, 18, 1, "r");
  box(8, 13, 6, 2, "c"); box(8, 14, 6, 1, "y"); dot(13, 12, "q"); dot(13, 13, "z");
  box(10, 15, 2, 2, "y"); box(10, 17, 2, 1, "q");
  line(9, 11, 10, 12, "q"); line(12, 11, 11, 12, "q");
  ell(10.5, 6, 7, 5.4, "W"); box(5, 8, 12, 3, "W");
  line(5, 10, 7, 11, "b"); line(16, 10, 14, 11, "b"); dot(5, 9, "c"); dot(16, 9, "c"); line(14, 3, 16, 6, "c");
  ell(10.5, 8, 4.2, 3.4, "q"); box(8, 7, 6, 4, "h");
  box(9, 7, 4, 4, "i"); box(10, 11, 2, 1, "i"); box(8, 6, 6, 1, "r");
  dot(9, 8, "h"); dot(12, 8, "h"); box(10, 10, 2, 1, "q"); dot(9, 9, "s"); dot(12, 9, "s");
  const d = Math.sin(f * Math.PI / 12) > 0 ? 0 : 1;
  dot(7, 7, "z"); dot(14, 7, "r"); dot(7, 8 + d, "y");
  edge("O");
  box(2, 19, 18, 1, "l"); box(3, 20, 16, 1, "j");
  const motifs = [[5, 14], [17, 14], [7, 17], [15, 17], [9, 17], [13, 16], [17, 17], [4, 17]];
  const order = [0, 4, 2, 6, 1, 5, 3, 7];
  motifs.forEach(([x, y], i) => {
    const on = Math.floor(f / 6) === order[i];
    dot(x, y, on ? "z" : "b");
    if (on) spark(x, y, f % 6 < 3 ? 1 : 2, "z");
  });
  if (f % 24 < 8) spark(18, 3, f % 24 < 4 ? 2 : 1, "z");
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48;
    const x = [2, 19, 3][k], y = Math.round(1 + t * 9 + k);
    dot(x, y, "r"); dot(x + (Math.floor(f / 6) % 2), y + 1, "q");
  }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = PAL[g[i]];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return shiromuku_8bit;
},
function(){
const lobster_roll_8bit = (() => {
  // ロブスターロール　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 奥のパン
  part(() => {
    poly([[3, 10], [19, 7], [21, 8], [21, 14], [3, 17]], "#dd9433");
    line(4, 10, 19, 7, "#ffdc8a");
  });
  // 弾む海老の身
  [[6, 11], [10, 9], [15, 8], [18, 10], [8, 12], [13, 11]].forEach((m, i) => {
    const b = Math.sin(p * 2 - i * 0.9) > 0.4 ? 1 : 0;
    const x = m[0], y = m[1] - b;
    part(() => {
      ell(x, y, 2.3, 2, "#fff6ea");
      line(x - 1, y - 2, x + 1, y - 2, "#e23a2e");
      line(x, y - 1, x + 2, y - 1, "#ff6a45");
      put(x + 2, y, "#e23a2e");
    }, "#8c2a26");
  });
  // 手前のパン
  part(() => {
    poly([[3, 13], [21, 10], [21, 17], [19, 19], [4, 21], [3, 19]], (x, y) => {
      const d = y - (13 - (x - 3) / 6);
      if (d < 1) return "#ffdc8a";
      if (d < 3) return "#f4bb55";
      if (d < 5) return (x * 2 + y) % 5 < 2 ? "#8a4a1c" : "#b96a24";
      return "#dd9433";
    });
  });
  // 刻み葉
  [[5, 9], [12, 8], [17, 7], [11, 12], [19, 10]].forEach((c, i) => {
    const b = Math.sin(p * 2 - i * 0.9) > 0.4 ? 1 : 0;
    put(c[0], c[1] - b, "#7ed04a"); put(c[0] + 1, c[1] - b, "#2f7d32");
  });
  // バターの照り
  const gx = 4 + Math.floor(t * 16 / 48);
  fx(gx, Math.round(13.4 - (gx - 3) / 6), "#fffbd0"); fx(gx + 1, Math.round(13.3 - (gx - 2) / 6), "#fffbd0");
  if (t % 24 < 8) spark(10, 7, 1, "#ffe98a", "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return lobster_roll_8bit;
},
function(){
const peacock_chair_8bit = (() => {
  // 籐のピーコックチェア　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const dk = "#7a3f16", md = "#b86b22", lt = "#dc9838", hi = "#f6c566";
  const sweep = t * 36 / 48 - 4;
  const lit = (x, y) => Math.abs(x + y * 0.6 - sweep) < 1.6;
  // 丸く広がる背もたれ
  part(() => {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.83 + i * 1.34 / 8);
      const x = Math.round(11.5 + Math.cos(a) * 7.6), y = Math.round(10 + Math.sin(a) * 6.6);
      ell(x, y, 1.5, 1.5, lit(x, y) ? "#ffe9a8" : i < 4 ? hi : lt);
    }
    ell(11.5, 10, 7.8, 6.8, (nx, ny, x, y) => {
      if (nx * nx + ny * ny > 0.68) return lit(x, y) ? "#ffe9a8" : nx + ny < 0 ? hi : lt;
      if ((x + y) % 3 === 0) return lit(x, y) ? "#ffd46a" : md;
      return "#4a2414";
    });
  });
  // 中央の飾り枠
  part(() => {
    ell(11.5, 10.5, 3.6, 4.6, (nx, ny, x, y) => {
      if (nx * nx + ny * ny > 0.55) return lit(x, y) ? "#ffe9a8" : hi;
      return y % 2 ? (lit(x, y) ? "#ffd46a" : md) : dk;
    });
  }, "#7a3f16");
  // くびれた台座
  part(() => {
    poly([[7, 16], [17, 16], [15, 18], [18, 21], [6, 21], [9, 18]], (x, y) => x < 10 ? (lit(x, y) ? "#ffe9a8" : lt) : x > 13 ? dk : md);
    line(7, 20, 17, 20, lt);
  });
  // 肘掛けと座面
  part(() => {
    line(4, 13, 6, 15, hi); line(19, 13, 17, 15, md);
    line(4, 14, 6, 16, lt); line(19, 14, 17, 16, dk);
    line(6, 16, 17, 16, lt);
  });
  part(() => {
    rect(7, 15, 10, 2, "#c2484a"); line(8, 14, 15, 14, "#e2705e");
    put(8, 15, "#ffc7a8"); put(9, 14, "#ffc7a8");
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return peacock_chair_8bit;
},
function(){
const ad_balloon_8bit = (() => {
  // アドバルーン　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const sw = Math.round(Math.sin(p));
  const by = 6 + (Math.sin(p * 2) > 0.5 ? 1 : 0);
  // 屋上の台
  part(() => {
    rect(3, 19, 18, 2, "#aaa6ab"); line(3, 19, 20, 19, "#e9e4da");
    for (let x = 5; x < 19; x += 4) rect(x, 20, 2, 1, "#4b4f72");
    rect(19, 20, 2, 1, "#77737f");
  });
  line(3, 17, 20, 17, "#b8b6c4"); put(4, 18, "#6d6a7c"); put(19, 18, "#6d6a7c");
  // 綱
  line(11 + sw - 4, by + 3, 7, 18, "#8a6650");
  line(12 + sw + 4, by + 3, 16, 18, "#8a6650");
  // 無地の垂れ幕
  part(() => {
    for (let y = 0; y < 7; y++) {
      const x = 9 + Math.round(sw * (1 - y / 8) + Math.sin(p * 2 - y * 0.9) * 0.7);
      const sh = Math.cos(p * 2 - y * 0.9);
      rect(x, by + 6 + y, 6, 1, sh > -0.2 ? "#ffffff" : "#cfc4bd");
      put(x, by + 6 + y, "#e0413a"); put(x + 5, by + 6 + y, "#a92a32");
    }
  });
  // 気球
  part(() => {
    ell(11.5 + sw, by, 5.6, 4.6, (nx, ny) => {
      const u = nx / Math.sqrt(Math.max(0.1, 1 - ny * ny));
      const white = Math.abs(u) > 0.25 && Math.abs(u) < 0.7;
      const dim = nx + ny > 0.5;
      return white ? (dim ? "#d6d1de" : "#ffffff") : (dim ? "#b9262f" : "#e6423a");
    });
    put(8 + sw, by - 2, "#ffd9cc");
    line(10 + sw, by + 5, 13 + sw, by + 5, "#8f1f2c");
  });
  // 風の筋
  const wx = Math.floor(t / 4) % 12;
  if (wx < 6) { fx(2 + wx / 2, 8, "#7cc4ee"); fx(3 + wx / 2, 8, "#bfe0f5"); }
  else { fx(17 + (wx - 6) / 2, 13, "#7cc4ee"); fx(18 + (wx - 6) / 2, 13, "#bfe0f5"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ad_balloon_8bit;
},
function(){
const snowy_onsen_town_8bit = (() => {
  // 雪の温泉街の夕べ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 夕空と雪山
  for (let y = 3; y <= 20; y++) rect(3, y, 18, 1, y < 6 ? "#2b2c62" : y < 8 ? "#44387a" : y < 10 ? "#8a5a8a" : y < 12 ? "#e08a78" : "#f6b078");
  poly([[3, 12], [6, 8], [8, 10], [12, 5], [17, 10], [19, 8], [21, 10], [21, 14], [3, 14]], "#6b6fa8");
  line(11, 6, 13, 6, "#f4f0ff"); put(12, 5, "#f4f0ff"); line(10, 7, 11, 7, "#f4f0ff"); put(14, 7, "#c9c4ea"); put(6, 8, "#e6e4fa");
  // 川と灯りの映り込み
  for (let y = 14; y <= 20; y++) {
    for (let x = 3; x <= 20; x++) put(x, y, Math.sin(x * 0.9 + y * 2.1 - p * 2) > 0.8 ? "#8c9ad0" : y < 17 ? "#384a80" : "#26345f");
  }
  const o = Math.round(Math.sin(p * 2));
  put(9 + o, 18, "#f7b24a"); put(10 + o, 18, "#f7b24a"); put(14 - o, 19, "#d98a44");
  // 両岸の宿
  const house = (x, y, h) => {
    part(() => {
      rect(x, y, 5, h, "#6a3b2c");
      const lamp = (t + x) % 24 < 3 ? "#ffd76a" : "#ffeb9a";
      put(x + 1, y + 1, lamp); put(x + 3, y + 1, lamp);
      put(x + 1, y + 3, "#ffc457"); put(x + 3, y + 3, "#ffc457");
    });
    part(() => {
      line(x, y - 1, x + 4, y - 1, "#f2f4ff");
      line(x + 1, y - 2, x + 3, y - 2, "#ffffff");
      put(x - 1, y, "#b9c2e8"); line(x, y, x + 4, y, "#b9c2e8"); put(x + 5, y, "#b9c2e8");
    });
  };
  house(4, 11, 6); house(15, 10, 7);
  // 雪の岸
  part(() => {
    poly([[3, 17], [7, 18], [8, 19], [6, 21], [3, 21]], "#dfe4fb");
    poly([[21, 16], [17, 18], [16, 19], [18, 21], [21, 21]], "#c6ceef");
  });
  // 赤い橋
  part(() => {
    for (let x = 7; x <= 16; x++) {
      const y = Math.round(14 + Math.pow((x - 11.5) / 4.5, 2) * 2);
      put(x, y, "#ff7450"); put(x, y + 1, "#d8362f");
      put(x, y - 2, "#ee4a38");
      if (x === 8 || x === 15) { put(x, y - 1, "#c22c2c"); put(x, y - 3, "#ffd25a"); }
      if (x === 11 || x === 12) put(x, y - 1, "#c22c2c");
    }
  });
  // 湯煙
  [[9, 17, 0], [14, 18, 16], [18, 8, 32], [5, 9, 8]].forEach(s => {
    const k = (t + s[2]) % 48;
    if (k >= 36) return;
    const y = s[1] - Math.floor(k * 5 / 48), x = s[0] + Math.round(Math.sin(k * Math.PI / 12));
    fx(x, y, "#ffffff"); fx(x + 1, y, "#e9e6f8"); if (k > 12) fx(x + 1, y - 1, "#b7b4d8");
  });
  // 降る雪
  for (let i = 0; i < 11; i++) {
    const x = 3 + (i * 7) % 18;
    const y = 3 + ((i * 11) % 18 + Math.floor(t * 18 / 48)) % 18;
    put(x, y, "#ffffff");
  }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return snowy_onsen_town_8bit;
},
function(){
const antlion_pit_8bit = (() => {
  // 蟻地獄のくぼみ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 砂地
  part(() => {
    ell(11.5, 14.5, 9, 6.8, "#9a6a34");
    ell(11.5, 13.5, 9, 6.6, (nx, ny, x, y) => (x * 7 + y * 13) % 11 === 0 ? "#fbe6ac" : (x * 7 + y * 13) % 11 === 1 ? "#d0a052" : "#e8c270");
  });
  // すり鉢
  ell(11.5, 13, 7, 4.8, (nx, ny) => {
    const d = Math.sqrt(nx * nx + ny * ny), v = d * 0.9 + nx * 0.18 + ny * 0.28;
    if (d > 0.85) return ny > 0 ? "#f8dc94" : "#b07c3c";
    return v < 0.45 ? "#3c2018" : v < 0.65 ? "#5a3820" : v < 0.85 ? "#8a5a2c" : "#b07c3c";
  });
  // 流れ落ちる砂
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.3;
    const k = ((t * 2 + i * 13) % 48) / 48;
    const r = 1 - k * 0.75;
    put(11.5 + Math.cos(a) * 7 * r, 13 + Math.sin(a) * 4.5 * r, "#fff0bc");
  }
  // 開閉する顎
  const open = 0.5 + 0.5 * Math.sin(p * 2);
  const rise = Math.round(Math.max(0, Math.sin(p)) * 1.2);
  const w = Math.round(open * 2);
  [-1, 1].forEach(s => {
    const c = 11.5 + s * 0.5;
    part(() => {
      const mx = c + s * (2 + w), tx = c + s * w;
      line(c + s, 13 - rise, mx, 10 - rise, "#d8542c");
      line(c + s * 2, 13 - rise, mx + s, 10 - rise, "#a83420");
      line(mx, 10 - rise, tx + s, 6 - rise + (w > 1 ? 1 : 0), "#ff8a48");
      put(tx, 6 - rise + (w > 1 ? 1 : 0), "#ffd0a0");
    });
  });
  part(() => {
    ell(11.5, 14 - rise, 2.6, 1.6, "#8c4a2c");
    line(10, 13 - rise, 13, 13 - rise, "#b06a3c");
    put(10, 14 - rise, "#000000"); put(13, 14 - rise, "#000000");
  });
  // 手前にかかる砂と小石
  line(9, 16, 14, 16, "#b07c3c"); line(10, 17, 13, 17, "#d0a052");
  put(5, 17, "#c8bcae"); put(6, 17, "#9a8a80"); put(18, 10, "#c8bcae"); put(18, 11, "#6e5a58");
  const k = (t * 2) % 48;
  fx(6 + Math.floor(k / 16), 9 + Math.floor(k / 14), "#8a5a2c");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return antlion_pit_8bit;
}
]);
