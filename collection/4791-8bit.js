window.pixelBatch("4791-8bit",[
function(){
const butterfly_wings_back_8bit = (() => {
  // 背中の蝶の羽　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    const open = 0.78 + 0.22 * Math.cos(ph * 2);
    const lift = open < 0.7 ? 1 : 0;
    function side(s) {
      const X = v => (s > 0 ? 12.5 : 11.5) + s * v * open;
      part(() => {
        poly([[X(0), 11], [X(3), 5 - lift], [X(10), 2.9], [X(10), 9], [X(7), 14], [X(0), 14]], "#4c50d8");
        line(X(1), 11, X(6), 6, "#9cb0ff"); line(X(3), 12, X(7), 10, "#9cb0ff");
        // 黒い縁と白斑
        line(X(3.5), 4 - lift, X(9.4), 3, "#181028"); line(X(9.4), 3, X(9.4), 9, "#181028"); line(X(9.4), 9, X(6.5), 13, "#181028");
        put(X(6.5), 4 - lift, "#ffffff"); put(X(9.4), 5, "#ffffff"); put(X(9.4), 8, "#ffffff");
      });
      part(() => {
        poly([[X(0), 14], [X(8), 14], [X(9), 18], [X(5.5), 22], [X(1), 19]], "#9444d0");
        line(X(2), 15, X(5), 18, "#dcaaff");
        line(X(8), 16, X(5.5), 20, "#181028");
        put(X(7), 18, "#ffffff");
      });
    }
    side(-1);
    side(1);
    // 後ろ向きの人物
    part(() => {
      rect(11, 18, 1, 3, "#f0b28c"); rect(13, 18, 1, 3, "#f0b28c");
      rect(10, 21, 2, 1, "#8c3c24"); rect(13, 21, 2, 1, "#8c3c24");
    });
    part(() => {
      poly([[11, 11], [14, 11], [14.5, 15], [16, 18.9], [9, 18.9], [10.5, 15]], "#e06c90");
      line(11, 15, 13, 15, "#fff0c0"); line(10, 18, 14, 18, "#ffc8d4");
    });
    part(() => {
      rect(10, 6, 5, 4, "#985028"); rect(11, 5, 3, 6, "#985028");
      put(11, 6, "#c47c3c"); put(12, 6, "#c47c3c"); line(12, 8, 12, 10, "#6e2e18");
    });
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 19) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 12 + s * (5 + (i * 3) % 6) * open + Math.sin(t * 9 + i), y = 15 + t * 7;
      fx(x, y, i % 3 ? "#8c9cf4" : "#d090f0");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return butterfly_wings_back_8bit;
},
function(){
const zipline_ride_8bit = (() => {
  // ジップライン滑走　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    const g2 = f < 36 ? Math.pow(f / 36, 1.6) : 1 - ease(36, 47, f);
    const fast = f > 10 && f < 36;
    line(3, 21, 6, 21, "#48943c"); line(18, 21, 21, 21, "#48943c");
    part(() => { rect(3, 3, 2, 18, "#985c30"); line(5, 18, 6, 20, "#6e4022"); rect(3, 3, 2, 1, "#d83844"); });
    part(() => { rect(20, 10, 2, 11, "#985c30"); line(19, 17, 18, 20, "#6e4022"); rect(20, 10, 2, 1, "#d83844"); });
    const flag = Math.floor(f / 4) % 2;
    rect(5, 3, 2, 2, "#ffc828"); put(7, 3 + flag, "#ffc828");
    line(5, 6, 20, 12, "#8c6c44");
    const x = Math.round(10 + g2 * 7);
    const y = Math.round(6 + (x - 5) * 0.4);
    const sw = fast ? 1 : 0;
    // 乗り手
    part(() => {
      const bx = x - sw;
      line(x, y + 1, bx - 1, y + 7, "#747ea8");
      rect(bx - 2, y + 7, 4, 3, "#ffb038");
      rect(bx - 2, y + 2, 4, 4, "#ffd2aa");
      rect(bx - 2, y + 2, 5, 1, "#2c9c5c"); rect(bx - 2, y + 1, 4, 1, "#5cd07c");
      put(bx - 1, y + 4, K); put(bx + 1, y + 4, K); put(bx, y + 5, "#e06c70");
      line(bx + 2, y + 7, x + 1, y + 2, "#f0b28c");
      line(bx - 2, y + 10, bx + 2, y + 10, "#8a5a30");
      line(bx, y + 11, bx + 3, y + 11, "#2c4890"); put(bx + 4, y + 11, "#d83844");
    });
    part(() => { rect(x - 1, y - 1, 3, 3, "#98a4cc"); put(x, y, "#181c34"); put(x - 1, y - 1, "#ffffff"); });
    if (fast) {
      for (let i = 0; i < 3; i++) {
        const s = (f + i * 2) % 4;
        const sx = x - 4 - s, sy = y + 5 + i * 3;
        for (let k = 0; k < 3; k++) fx(sx - k, sy - (k > 1 ? 1 : 0), k < 2 ? "#4c80d0" : "#8cb4e8");
      }
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return zipline_ride_8bit;
},
function(){
const towel_warmer_8bit = (() => {
  // タオルウォーマー　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    const open = ease(6, 18, f) - ease(34, 46, f);
    part(() => {
      rect(5, 4, 15, 16, "#f2f5fc"); rect(4, 5, 17, 14, "#f2f5fc");
      line(20, 6, 20, 18, "#b4bed6"); line(5, 19, 19, 19, "#b4bed6");
    });
    rect(6, 20, 3, 2, "#474e70"); rect(16, 20, 3, 2, "#474e70");
    rect(6, 5, 5, 2, "#1c3c48"); line(7, 5, 9, 5, "#60f0b0");
    put(17, 6, f % 24 < 12 ? "#ff8c28" : "#c85a14"); put(15, 6, "#8894b4");
    rect(6, 8, 13, 11, "#5c4660");
    function towel(x, y, a, b) {
      rect(x, y, 4, 4, a);
      put(x + 1, y + 1, b); put(x + 2, y + 1, b); put(x + 2, y + 2, b);
    }
    towel(6, 9, "#ffb4c4", "#c85878"); towel(11, 9, "#fce0a4", "#c89c54"); towel(15, 9, "#98d0f4", "#3c80b8");
    towel(6, 14, "#98d0f4", "#3c80b8"); towel(10, 14, "#ffb4c4", "#c85878"); towel(15, 14, "#fce0a4", "#c89c54");
    // 左開きのガラス扉
    const w = Math.round(13 - open * 10);
    if (open < 0.05) {
      rect(6, 8, 13, 1, "#dae0ee"); line(7, 13, 10, 10, "#ffffff"); line(14, 17, 17, 14, "#d8f4ff");
    } else {
      part(() => {
        rect(5, 8, w, 11, "#b8e4f8");
        rect(5, 8, w, 1, "#ffffff"); rect(5, 18, w, 1, "#ffffff");
        line(6, 15, 4 + w, 10, "#ffffff");
      }, "#606a94");
    }
    if (open < 0.05) rect(17, 11, 1, 5, "#606a94");
    else rect(4 + w, 11, 1, 5, "#606a94");
    // あふれる湯気
    for (let i = 0; i < 4; i++) {
      const t = ((f * 2 + i * 12) % 48) / 48;
      const x = 9 + i * 3.4 + Math.sin(t * 6 + i), y = 10 - t * 7;
      if (open > 0.3) {
        fx(x, y, "#ffffff"); fx(x + 1, y, "#e4eaf8"); fx(x, y - 1, "#e4eaf8"); fx(x + 1, y + 1, "#a8b4d8");
      } else if (i % 2) fx(x, 2 + (i > 1 ? 1 : 0), t < 0.5 ? "#b4bfdc" : "#dae0ee");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return towel_warmer_8bit;
},
function(){
const mead_horn_8bit = (() => {
  // 角杯のはちみつ酒　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    // 銀の台座
    part(() => { line(9, 18, 8, 20, "#8c96b8"); line(14, 18, 15, 20, "#8c96b8"); rect(6, 21, 4, 1, "#c0cadf"); rect(14, 21, 4, 1, "#c0cadf"); });
    // 大きく曲がった角（行ごとの左右端）
    part(() => {
      [[4, 13], [4, 13], [5, 13], [5, 13], [6, 14], [7, 16], [8, 19], [10, 18], [12, 16]].forEach((r, j) => {
        const y = 10 + j;
        line(r[0], y, r[1], y, "#a86c30");
        line(r[0] + 1, y, r[0] + 3, y, "#d09c54"); put(r[0] + 1, y, "#f0d09c");
        put(r[1], y, "#76441e");
      });
      [[20, 21, 12], [19, 21, 13], [18, 20, 14], [17, 20, 15], [16, 19, 16]].forEach(r => {
        line(r[0], r[2], r[1], r[2], "#a86c30"); put(r[0], r[2], "#d09c54"); put(r[1], r[2], "#76441e");
      });
      line(5, 13, 13, 13, "#c0cadf"); put(6, 13, "#eef4ff");
      line(17, 14, 20, 17, "#c0cadf");
      rect(20, 11, 2, 1, "#eef4ff");
    });
    // 銀の縁と酒
    part(() => {
      rect(3, 8, 12, 2, "#c0cadf");
      line(4, 8, 13, 8, "#ffc420"); put(5, 9, "#eef4ff"); put(9, 9, "#30c8e0");
    });
    // 泡
    const b = Math.floor(f / 6) % 2;
    part(() => {
      ell(6, 6.5 - b, 1.6, 1.4, "#fff0c4");
      ell(9, 5.5 + b, 2, 1.8, "#fff0c4");
      ell(12, 7 - b, 1.5, 1.2, "#fff0c4");
      put(8, 5 + b, "#ffffff"); put(9, 4 + b, "#ffffff"); put(5, 6 - b, "#ffffff");
    }, "#c8902c");
    // あふれる泡
    const len = Math.round(1 + ease(0, 30, f) * 5 - ease(40, 47, f) * 5);
    part(() => { rect(3, 8, 2, len + 1, "#fff0c4"); put(3, 9 + len, "#ffffff"); }, "#a86c1c");
    // 蜜の滴
    const d = (f + 20) % 24, dy = 12 + Math.round(d * d * 0.015);
    if (d < 22) { fx(16, dy, "#ffc420"); fx(16, dy + 1, "#e8980c"); }
    if (f % 24 < 10) spark(18, 4, "#ffcc30");
    else if (f % 24 > 12) spark(19, 7, "#ffcc30");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mead_horn_8bit;
},
function(){
const paper_cutting_red_8bit = (() => {
  // 赤い切り紙細工　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f, ph) {
    const open = 0.95 + 0.05 * Math.sin(ph);
    const beam = ((f * 2) % 48) * 1.0 - 8;
    // #=紙  .=透かし
    const art = [
      "......###......",
      "...##.###.##...",
      "..####...####..",
      ".##..#.#.#..##.",
      ".#..#######..#.",
      ".##..##.##..##.",
      "###.##...##.###",
      "..#.#..#..#.#..",
      "###.##...##.###",
      ".##..##.##..##.",
      ".#..#######..#.",
      ".##..#.#.#..##.",
      "..####...####..",
      "...##.###.##...",
      "......###......"
    ];
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        const dx = (x - 12) / open, dy = (y - 12) / open;
        const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        if (r > 8.6 + 0.9 * Math.abs(Math.cos(a * 8))) continue;
        const glow = Math.abs(x + y * 0.5 - 6 - beam);
        const i = Math.round(dx) + 7, j = Math.round(dy) + 7;
        const hole = i >= 0 && i < 15 && j >= 0 && j < 15 && art[j][i] === ".";
        if (hole) put(x, y, glow < 2.5 ? "#ffffff" : "#ffe08a");
        else put(x, y, glow < 2 ? "#ff6a5c" : x + y < 20 ? "#e83438" : "#c81a2c");
      }
    }
    const s = f % 24;
    if (s < 10) spark(20, 3, "#ffcc30");
    else if (s > 12 && s < 22) spark(3, 20, "#ffcc30");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return paper_cutting_red_8bit;
},
function(){
const petanque_balls_8bit = (() => {
  // ペタンク　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    ell(12, 15.5, 9.4, 5.5, "#dab066");
    for (let i = 0; i < 18; i++) {
      const x = 4 + (i * 7) % 17, y = 12 + (i * 5) % 9;
      if (g[y * S + x]) put(x, y, i % 2 ? "#fbe4ac" : "#b4863f");
    }
    const go = f < 18 ? 1 - Math.pow(1 - f / 18, 1.8) : f < 30 ? 1 : 1 - ease(30, 47, f);
    const push = ease(18, 24, f) - ease(32, 46, f);
    function ball(x, y, a) {
      x = Math.round(x); y = Math.round(y);
      line(x - 1, y + 4, x + 3, y + 4, "#8a6030");
      part(() => {
        ell(x, y, 3.2, 3.2, ["#56607e", "#8a94b0", "#c2cbdd", "#eef3fc"]);
        const k = Math.floor(a) % 4;
        const groove = [[[-1, 1], [0, 1], [1, 1]], [[1, -1], [1, 0], [1, 1]], [[-1, 0], [0, 1], [1, 2]], [[-1, 2], [0, 1], [1, 0]]][k];
        for (const q of groove) put(x + q[0], y + q[1], "#56607e");
        put(x - 1, y - 2, "#ffffff"); put(x - 1, y - 1, "#ffffff");
      });
    }
    ball(16, 8, 0);
    ball(14 + push * 3, 14 - push, push * 3);
    part(() => { rect(19, 17, 3, 3, "#ffc820"); put(19, 17, "#fffbd0"); put(21, 19, "#d89410"); });
    const mx = 6 + go * 3;
    ball(mx, 17 - go * 1, mx * 1.4);
    if (f > 2 && f < 14) { fx(mx - 5, 18, "#c4964e"); fx(mx - 4, 20, "#c4964e"); }
    if (f >= 18 && f < 25) {
      spark(11, 12, "#ffd020");
      const k = f < 21 ? 2 : 3;
      fx(11 - k, 12 - k, "#e8841c"); fx(11 + k, 12 - k, "#e8841c"); fx(11 - k, 12 + k, "#e8841c");
    }
    if (f % 24 >= 8 && f % 24 < 14) spark(19, 5, "#8cc8ff");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return petanque_balls_8bit;
},
function(){
const kodama_8bit = (() => {
  // こだまの木霊　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, ph) {
    // 苔の枝
    part(() => {
      line(3, 20, 21, 18, "#825430"); line(3, 21, 21, 19, "#5c3a22"); line(17, 20, 20, 21, "#5c3a22"); line(4, 19, 3, 16, "#825430");
    });
    part(() => {
      rect(3, 19, 5, 2, "#58a844"); rect(16, 17, 5, 2, "#58a844"); line(4, 19, 5, 19, "#c8ec7c"); line(17, 17, 18, 17, "#c8ec7c");
      put(3, 15, "#94d058"); put(4, 16, "#58a844"); put(21, 16, "#94d058");
    }, "#173a24");
    // 体
    const kick = Math.floor(f / 12) % 2;
    part(() => {
      poly([[10, 13], [15, 13], [16, 18], [9, 18]], "#cff0da");
      line(9, 14, 8, 17, "#ecfdee"); line(15, 14, 17, 17, "#a8dcc4");
    }, "#2c5c58");
    part(() => {
      rect(9 - kick, 18, 2, 4, "#ecfdee"); rect(14 + kick, 18, 2, 4, "#a8dcc4");
    }, "#2c5c58");
    // 首を傾ける頭
    const tilt = 0.4 * Math.sin(ph) + (f >= 30 && f < 40 ? (f % 2 ? 0.12 : -0.12) : 0);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const at = (u, v) => [12 + u * c - v * s, 13 + u * s + v * c];
    const h = at(0, -4.5);
    part(() => ell(h[0], h[1], 5.6, 5, ["#7cbcaa", "#a8dcc4", "#cff0da", "#ecfdee", "#ffffff"]), "#2c5c58");
    const e1 = at(-2.4, -4.6), e2 = at(2.4, -4), m = at(0, -1.8);
    rect(Math.round(e1[0]), Math.round(e1[1]) - 1, 2, 2, "#1c3c40");
    rect(Math.round(e2[0]) - 1, Math.round(e2[1]) - 1, 2, 2, "#1c3c40");
    put(m[0], m[1], "#1c3c40");
    const top = at(1, -10);
    part(() => { put(top[0], top[1], "#348040"); rect(Math.round(top[0]) + 1, Math.round(top[1]) - 1, 3, 2, "#94d058"); });
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = (i % 2 ? 20 : 3) + Math.sin(i * 2.3 + t * 5), y = 3 + (i % 3) * 2 + t * 10;
      fx(x, y, "#e8c830");
      if ((f + i * 3) % 8 < 3) { fx(x - 1, y, "#8cd870"); fx(x + 1, y, "#8cd870"); }
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kodama_8bit;
},
function(){
const kebaya_8bit = (() => {
  // ケバヤ衣装　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f, ph) {
    const sway = Math.sin(ph * 2) * 1.2;
    rect(11, 3, 3, 3, "#b8844c"); put(11, 3, "#e0b070");
    // 蝋染めの腰巻き
    part(() => {
      for (let y = 14; y <= 21; y++) {
        const off = Math.round(sway * Math.pow((y - 14) / 7, 2));
        for (let u = -4; u <= 4; u++) {
          const d = ((u + y) % 4 + 4) % 4, e = ((u - y) % 4 + 4) % 4;
          let c = d === 0 || e === 0 ? "#c89048" : "#80451c";
          if (y === 20) c = "#f8e4b0";
          if (y === 21) c = "#5c2e14";
          put(12 + u + off, y, c);
        }
      }
    });
    const s = Math.round(sway * 0.6);
    // 袖
    part(() => {
      poly([[9, 5], [6, 8], [3 + s, 15], [6 + s, 16], [9, 10]], "#f8b4c4");
      poly([[16, 5], [19, 8], [22 + s, 15], [19 + s, 16], [16, 10]], "#f8b4c4");
    });
    // 上衣
    part(() => {
      poly([[9, 5], [16, 5], [17, 8], [15, 12], [17 + s, 17], [14, 16], [12.5, 18], [11, 16], [8 + s, 17], [10, 12], [8, 8]], "#f8b4c4");
    });
    poly([[10, 5], [15, 5], [12.5, 10]], "#d44878");
    put(11, 5, "#f0b890"); put(12, 5, "#f0b890"); put(13, 5, "#f0b890"); put(14, 5, "#f0b890"); put(12, 6, "#f0b890"); put(13, 6, "#f0b890");
    line(9, 5, 12, 10, "#ffffff"); line(16, 5, 13, 10, "#ffffff");
    put(12, 11, "#ffe060"); put(12, 14, "#ffe060");
    // 花の刺繍
    [[10, 9], [15, 9], [10, 14], [15, 14], [7, 9], [18, 9], [5 + s, 13], [20 + s, 13]].forEach((p, i) => {
      const lit = Math.floor((f + i * 7) / 4) % 6 === 0;
      put(p[0], p[1], lit ? "#ffffff" : "#d8487c");
      if (i < 4) { put(p[0] + (i % 2 ? -1 : 1), p[1], "#ffe4ea"); put(p[0], p[1] + 1, "#5ca878"); }
      if (lit) spark(p[0], p[1], "#ffc830");
    });
    put(6 + s, 17, "#f0b890"); put(5 + s, 17, "#f0b890"); put(19 + s, 17, "#f0b890"); put(20 + s, 17, "#f0b890");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kebaya_8bit;
},
function(){
const archerfish_8bit = (() => {
  // テッポウウオ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.013;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列で打った小さなドット絵
  function rows(x, y, art, map) {
    art.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, map[r[i]]); });
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function scene(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    // 水中
    rect(3, 12, 19, 9, "#2f78b8"); rect(4, 21, 17, 1, "#245e94");
    for (let x = 3; x <= 21; x++) {
      const w = (x + Math.floor(f / 3)) % 6 < 3 ? 0 : 1;
      put(x, 11 + w, "#d8f6ff"); put(x, 12 + w, "#6cc4ec");
    }
    // 口を斜め上へ向けた魚
    part(() => {
      rows(4, 13 + bob, [
        "........wwww",
        "y.....wwkwwwww",
        "yy...wkwwkwyyy",
        "yyy.wwkwwkwyKy",
        "yyywwwkwwkwyyw",
        "yy.wwwkwwkwwk",
        "y...sssssss",
        "......yy"
      ], { y: "#ffd838", w: "#f4f8ff", s: "#8c9cbc", k: "#1c2038", K: "#141828" });
      put(15, 15 + bob, "#ffffff");
    });
    // 枝と葉
    part(() => { line(21, 3, 19, 5, "#825430"); line(20, 3, 18, 5, "#5c3a22"); });
    part(() => {
      poly([[19, 4], [15, 3], [12, 5], [16, 6]], "#58ac48");
      poly([[21, 7], [17, 7], [13, 10], [18, 10]], "#348a40");
      line(15, 9, 19, 8, "#9cd468");
    });
    // 虫：撃たれて落ち、戻る
    let bx = 14, by = 6;
    if (f >= 18 && f < 34) {
      const t = f - 18;
      bx = 14 + t * 0.2; by = 6 + t * t * 0.03 - Math.min(t, 1);
    } else if (f >= 34) {
      bx = 19 - ease(34, 47, f) * 5; by = 9 - ease(34, 47, f) * 3;
    }
    if (by < 11) {
      part(() => { rect(Math.round(bx), Math.round(by), 3, 2, "#f0443c"); put(bx, by, "#2c2438"); put(bx, by + 1, "#2c2438"); put(bx + 2, by, "#ff8a6c"); });
    } else {
      for (const d of [[-2, 0], [-1, -2], [1, -3], [3, -2], [4, 0]]) fx(bx + d[0], 11 + d[1], "#63c0ee");
    }
    // 水の弾
    if (f >= 11 && f <= 19) {
      const t = Math.min(1, (f - 11) / 7);
      for (let k = 0; k < 3; k++) {
        const tt = t - k * 0.16;
        if (tt < 0) continue;
        const x = 17 - tt * 3, y = 11 - tt * 4;
        fx(x, y, k ? "#63c0ee" : "#2f8fd0");
        if (!k) { fx(x + 1, y, "#2f8fd0"); fx(x, y - 1, "#bfeaff"); }
      }
    }
    if (f >= 18 && f < 23) spark(13, 6, "#4fb0ee");
    fx(20, 20 - Math.floor(f % 24 / 4), "#d8f6ff");
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return archerfish_8bit;
},
function(){
const douhua_8bit = (() => {
  // 豆花のデザート　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 配列指定は暗→明の球面陰影
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        if (!Array.isArray(c)) { put(x, y, c); continue; }
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d))) * 0.8 + 0.22;
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = g, layer = new Array(S * S).fill(null);
    g = layer; draw(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = edge || K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（光・水・湯気）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f, ph) {
    const t = f % 24;
    const wob = Math.sin(t * Math.PI / 3) * Math.exp(-t / 11);
    ell(12, 14, 9.4, 2.6, "#eef4ff");
    ell(12, 14, 7.8, 1.8, "#40689c");
    // ぷるんと揺れる豆花
    const h = 8 + wob * 1.8, w = 7 - wob * 1.2, lean = wob * 1.4;
    const top = Math.round(14 - h);
    part(() => {
      for (let y = top; y <= 16; y++) {
        const k = Math.max(0, (14 - y) / h);
        const half = w * Math.sqrt(Math.max(0, 1 - Math.pow(k, 2.3)));
        const off = lean * k;
        for (let x = Math.round(12 + off - half); x <= Math.round(12 + off + half); x++) {
          put(x, y, x - 12 - off > w * 0.5 ? "#e4d8bc" : x - 12 - off < -w * 0.3 ? "#ffffff" : "#fffaee");
        }
      }
    });
    const X = v => Math.round(12 + lean * 0.8 + v);
    // 琥珀の蜜
    part(() => {
      line(X(-3), top + 1, X(3), top + 1, "#e08818"); line(X(-4), top + 2, X(4), top + 2, "#e08818");
      line(X(-4), top + 3, X(-4), top + 5, "#e08818"); put(X(4), top + 3, "#e08818"); put(X(1), top + 3, "#e08818");
      line(X(-2), top + 1, X(0), top + 1, "#ffb830");
    }, "#8a3c08");
    // 小豆と落花生
    for (const b of [[-3, 0], [-1, 1], [-3, 2]]) {
      put(X(b[0]), top + b[1], "#a83848"); put(X(b[0]) + 1, top + b[1], "#7c2030");
    }
    for (const n of [[1, 0], [3, 1]]) {
      put(X(n[0]), top + n[1], "#fff0c0"); put(X(n[0]) + 1, top + n[1], "#dca858");
    }
    // 碗の手前
    part(() => {
      for (let y = 14; y <= 20; y++) {
        for (let x = 3; x <= 21; x++) {
          const nx = (x - 12) / 9.4, k = (y - 14) / 7.4;
          if (Math.abs(nx) > Math.sqrt(1 - Math.pow(k, 2.4)) + 0.04) continue;
          const lip = 14 + 2.4 * Math.sqrt(Math.max(0, 1 - nx * nx));
          if (y < lip - 0.6) continue;
          put(x, y, y < lip + 0.6 ? "#eef4ff" : nx < -0.4 ? "#8cb8e4" : nx > 0.5 ? "#40689c" : "#5c8cc0");
        }
      }
      rect(9, 21, 7, 1, "#40689c");
      for (const x of [7, 12, 17]) { put(x, 18, "#eef6ff"); put(x, 19, "#c4e0fc"); put(x - 1, 19, "#eef6ff"); }
    });
    if (t < 9) spark(X(-7), top + 2, "#ffc830");
    for (const s of [[5, 3], [19, 15]]) {
      const u = (f + s[1]) % 24, y = 8 - Math.floor(u / 5);
      const x = s[0] + Math.round(Math.sin(u * 0.5));
      fx(x, y, "#b4bfdc"); fx(x, y - 1, "#dae0ee");
    }
  }

  // 本体に1ドットの輪郭を付けてから効果を重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = S; i < S * S - S; i++) {
      const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : null);
      if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill(null);
    post = [];
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return douhua_8bit;
}
]);
