window.pixelBatch("4821-16bit",[
function(){
const thermal_camera_16bit = (() => {
  const S = 68, N = 48, PAD = (S - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const rgb = {};
  const post = [];
  let g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 円筒の陰影（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    const tone = [1, 2, 3, 4, 3, 2, 2, 1, 1, 0];
    rect(x, y, w, h, lx => ramp[tone[Math.max(0, Math.min(9, Math.floor((lx - x + 0.5) / w * 10)))]], over);
  }
  // 球状の陰影つき楕円（ramp が文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      const n = ramp.length, v = -0.4 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.08) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ring(cx, cy, rx, ry, t, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - t), q = (ly - cy) / (ry - t);
      if (p * p + q * q < 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R0 = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R0, Math.min(y0, y1) - R0, Math.max(x0, x1) + R0, Math.max(y0, y1) + R0, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 重なりの境目に輪郭線が出るレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置くきらめきや粒
  function glint(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const R = ["#6e0f24","#a3192e","#d42b34","#f25445","#ff8a6e"];
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const CS = ['#1c2a8a', '#2a6ad8', '#2cc0c8', '#4cd050', '#ffe040', '#ff8a1c', '#e8262c', '#ffd8d0'];
  // グリップ
  layer(() => {
    poly([[24, 40], [43, 40], [48, 60], [45, 62], [30, 62], [28, 58]], (x) => D[x < 30 ? 3 : x < 34 ? 4 : x < 40 ? 2 : 1]);
    for (let y = 47; y < 60; y += 3) line(33, y, 43, y, D[1]);
    rect(30, 57, 17, 3, Y[2]);
  });
  layer(() => {
    seg(21, 42, 24, 50, 2.5, 2, R[2]);
    path([[18, 40], [17, 50], [24, 55], [29, 55]], D[2]);
    path([[19, 40], [18, 49], [25, 54], [29, 54]], D[3]);
  });
  // 本体
  layer(() => {
    poly([[9, 8], [52, 8], [57, 12], [57, 36], [51, 42], [15, 42], [9, 36]],
      (x, y) => y < 11 ? Y[4] : x < 13 ? Y[3] : x > 52 || y > 38 ? Y[1] : Y[2]);
  });
  layer(() => {
    poly([[57, 15], [63, 17], [63, 29], [57, 31]], (x, y) => y < 20 ? E[3] : E[1]);
    rect(14, 5, 18, 4, E[2]);
    rect(14, 5, 18, 1, E[4]);
  });
  // 画面
  layer(() => rect(12, 12, 42, 27, D[1]), Y[0]);
  const cx = 32 + Math.sin(ph) * 5, cy = 25 + Math.sin(ph * 2) * 2;
  rect(15, 14, 36, 23, (x, y) => {
    const hx = (x - cx) / 7, hy = (y - cy + 4) / 6;
    const bx = (x - cx) / 11, by = (y - cy - 10) / 9;
    const d = Math.min(Math.sqrt(hx * hx + hy * hy), Math.sqrt(bx * bx + by * by));
    const n = Math.sin(x * 0.5 + ph * 3) * Math.sin(y * 0.6 - ph * 2) * 0.14;
    const v = 7 - (d + n) * 3.7;
    return CS[Math.max(0, Math.min(6, Math.floor(v + Math.sin(ph * 3) * 0.3)))];
  });
  // 温度バー
  for (let y = 15; y < 36; y++) rect(47, y, 3, 1, CS[6 - Math.floor((y - 15) / 3)]);
  line(46, 15, 46, 35, D[0]);
  // 照準
  const tx = Math.round(32 + Math.sin(ph - 0.5) * 5), ty = Math.round(22 + Math.sin(ph * 2 - 1) * 2);
  ring(tx, ty, 4.5, 4.5, 1.1, '#ffffff');
  line(tx - 7, ty, tx - 3, ty, '#ffffff');
  line(tx + 3, ty, tx + 7, ty, '#ffffff');
  line(tx, ty - 7, tx, ty - 3, '#ffffff');
  line(tx, ty + 3, tx, ty + 7, '#ffffff');
  dot(tx, ty, '#ffffff');
  // ボタン類
  ell(46, 40.5, 1.6, 1.3, f % 24 < 12 ? R[3] : R[1]);
  rect(20, 40, 5, 2, D[3]);
  rect(28, 40, 5, 2, D[3]);
  dot(11, 10, '#ffffff');
  if (f % 24 < 10) {
    glint(62, 12, R[3]); glint(63, 11, R[4]);
    glint(62, 33, R[3]); glint(63, 34, R[4]);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thermal_camera_16bit;
},
function(){
const aerogel_block_16bit = (() => {
  const S = 72, N = 48, PAD = (S - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const rgb = {};
  const post = [];
  let g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 円筒の陰影（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    const tone = [1, 2, 3, 4, 3, 2, 2, 1, 1, 0];
    rect(x, y, w, h, lx => ramp[tone[Math.max(0, Math.min(9, Math.floor((lx - x + 0.5) / w * 10)))]], over);
  }
  // 球状の陰影つき楕円（ramp が文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      const n = ramp.length, v = -0.4 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.08) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ring(cx, cy, rx, ry, t, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - t), q = (ly - cy) / (ry - t);
      if (p * p + q * q < 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R0 = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R0, Math.min(y0, y1) - R0, Math.max(x0, x1) + R0, Math.max(y0, y1) + R0, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 重なりの境目に輪郭線が出るレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置くきらめきや粒
  function glint(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];

  function scene(f, ph) {
  const AG = ['#6a8cc4', '#86aad8', '#a8c8ea', '#c8e0f8', '#e8f6ff'];
  const by = Math.round(Math.sin(ph) * 2.5);
  // 指先
  layer(() => {
    seg(19, 61, 32, 55, 5.5, 4.8, (x, y) => H[y < 55 ? 3 : y < 59 ? 2 : 1]);
    ell(33, 54.5, 5, 4.2, H);
    poly([[31, 51], [35, 51], [37, 53], [33, 53]], '#ffd8d0');
  });
  xf(Math.sin(ph) * 0.05, 34, 28, 0, by);
  // 立方体
  const glow = Math.sin(ph * 2);
  const inner = (x, y, base) => {
    const dx = (x - 34) / (12 + glow * 2), dy = (y - 29) / (11 + glow * 2);
    const d = dx * dx + dy * dy;
    let i = base;
    if (d < 0.35) i = 4; else if (d < 0.75) i = base + 1; else if (d < 1.05 && (x + y) % 2 === 0) i = base + 1;
    return AG[Math.min(4, i)];
  };
  layer(() => {
    poly([[9, 18], [34, 30], [34, 47], [9, 35]], (x, y) => inner(x, y, 2));
    poly([[34, 30], [59, 18], [59, 35], [34, 47]], (x, y) => inner(x, y, 1));
    poly([[9, 18], [34, 6], [59, 18], [34, 30]], (x, y) => inner(x, y, 3));
  }, AG[0]);
  path([[10, 18], [34, 30], [58, 18]], '#ffffff');
  line(34, 30, 34, 46, '#ffffff');
  path([[10, 18], [34, 7], [58, 18]], AG[4]);
  path([[10, 19], [10, 34], [33, 45]], AG[3]);
  // 煙のようなむら
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 22; i++) {
      const x = 13 + i + k * 9;
      const y = 27 + k * 4 + Math.sin(i * 0.33 + ph * 2 + k * 2) * 3 - (k === 2 ? 7 : 0);
      if (x < 57 && (i + k) % 4 !== 0) rect(x, y, 1, 1, '#e8f6ff', [AG[1], AG[2]]);
    }
  }
  line(14, 16, 24, 11, '#ffffff');
  home();
  // 光の粒
  for (let k = 0; k < 6; k++) {
    const u = (k / 6 + f / N) % 1;
    const x = [6, 62, 14, 57, 44, 50][k], y = 50 - u * 40 - (k % 2) * 3;
    if (u < 0.7 && y > 4) sparkle(x, Math.round(y), u < 0.35 ? 1 : 0, AG[3], '#ffffff');
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return aerogel_block_16bit;
},
function(){
const plastic_wrap_16bit = (() => {
  const S = 68, N = 48, PAD = (S - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const rgb = {};
  const post = [];
  let g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 円筒の陰影（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    const tone = [1, 2, 3, 4, 3, 2, 2, 1, 1, 0];
    rect(x, y, w, h, lx => ramp[tone[Math.max(0, Math.min(9, Math.floor((lx - x + 0.5) / w * 10)))]], over);
  }
  // 球状の陰影つき楕円（ramp が文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      const n = ramp.length, v = -0.4 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.08) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ring(cx, cy, rx, ry, t, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - t), q = (ly - cy) / (ry - t);
      if (p * p + q * q < 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R0 = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R0, Math.min(y0, y1) - R0, Math.max(x0, x1) + R0, Math.max(y0, y1) + R0, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 重なりの境目に輪郭線が出るレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置くきらめきや粒
  function glint(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const R = ["#6e0f24","#a3192e","#d42b34","#f25445","#ff8a6e"];
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
  const FM = ['#9cc0e0', '#c4dcf2', '#e4f2fc', '#ffffff'];
  const t = f % 48;
  const pull = Math.min(1, t / 20);
  const edge = 36 + pull * 16;
  poly([[11, 27], [56, 27], [58, edge], [9, edge]],
    (x, y) => ((x + y - (f * 2) % 48 + 96) % 24 < 3) ? '#ffffff' : FM[1]);
  // 器と料理
  layer(() => {
    poly([[11, 47], [57, 47], [53, 56], [45, 61], [23, 61], [15, 56]],
      (x) => W[x < 16 ? 2 : x < 24 ? 4 : x < 42 ? 3 : x < 50 ? 2 : 1]);
    rect(14, 53, 40, 2, B[2]);
  });
  layer(() => ell(34, 46, 24, 8, W));
  layer(() => ell(34, 45, 21, 6, G[1]), W[0]);
  const food = (x, y, rx, ry, ramp) => layer(() => ell(x, y, rx, ry, ramp), ramp[0]);
  food(22, 44, 7, 4, G);
  food(46, 44, 7, 4, G);
  food(34, 41, 6, 4.5, G);
  food(27, 45, 4.5, 4, R);
  food(41, 45, 4.5, 4, R);
  food(35, 46, 5, 3.5, Y);
  // 透明な膜のつや
  for (let y = 30; y < edge; y++) {
    for (let x = 12; x < 56; x++) {
      const d = (x + y - (f * 2) % 48 + 96) % 24;
      if (d < 1 || (d === 8 && y % 2 === 0)) rect(x, y, 1, 1, '#ffffff', [...G, ...R, ...Y, ...W]);
    }
  }
  path([[11, 27], [9, edge]], FM[0]);
  path([[56, 27], [58, edge]], FM[0]);
  path([[9, edge], [22, edge + 1.5], [34, edge + 2], [46, edge + 1.5], [58, edge]], FM[2]);
  path([[10, edge - 1], [34, edge + 1], [57, edge - 1]], '#ffffff');
  path([[12, 46], [22, 51], [34, 53]], '#ffffff');
  // 箱
  layer(() => {
    poly([[5, 14], [11, 7], [63, 7], [57, 14]], G[3]);
    poly([[57, 14], [63, 7], [63, 21], [57, 28]], G[1]);
    rect(5, 14, 53, 14, (x, y) => y < 16 ? G[3] : y > 25 ? G[1] : G[2]);
  });
  line(6, 14, 56, 14, G[4]);
  layer(() => {
    rect(11, 17, 34, 7, W[3]);
    ell(16, 20.5, 2.5, 2.5, R);
    rect(21, 19, 18, 1, G[2]);
    rect(21, 21, 12, 1, G[3]);
    ell(50, 20.5, 4, 4, Y);
  }, G[0]);
  // 刃
  for (let x = 6; x < 57; x++) {
    rect(x, 27, 1, 1, E[3]);
    if (x % 3 === 0) { rect(x, 28, 2, 1, E[4]); dot(x, 29, E[2]); }
  }
  if (t >= 22 && t < 40) {
    const x = 8 + (t - 22) * 2.8;
    sparkle(Math.round(x), 28, 3, Y[4], '#ffffff');
  }
  if (t >= 40) {
    sparkle(12, 36 + (t - 40), 2, '#ffffff');
    sparkle(55, 34 + (t - 40), 1, '#ffffff');
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return plastic_wrap_16bit;
},
function(){
const spotlight_beams_16bit = (() => {
  const S = 72, N = 48, PAD = (S - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const rgb = {};
  const post = [];
  let g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 円筒の陰影（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    const tone = [1, 2, 3, 4, 3, 2, 2, 1, 1, 0];
    rect(x, y, w, h, lx => ramp[tone[Math.max(0, Math.min(9, Math.floor((lx - x + 0.5) / w * 10)))]], over);
  }
  // 球状の陰影つき楕円（ramp が文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      const n = ramp.length, v = -0.4 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.08) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ring(cx, cy, rx, ry, t, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - t), q = (ly - cy) / (ry - t);
      if (p * p + q * q < 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R0 = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R0, Math.min(y0, y1) - R0, Math.max(x0, x1) + R0, Math.max(y0, y1) + R0, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 重なりの境目に輪郭線が出るレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置くきらめきや粒
  function glint(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const YL = ['#c2841a', '#f0b42c', '#ffd84e', '#fff3a0'];
  const PK = ['#b8416c', '#e4628a', '#ff90a8', '#ffc4cc'];
  const s = Math.sin(ph);
  const beam = (ox, oy, tx, col) => {
    const ty = 57, hw = 10;
    poly([[ox - 3, oy], [ox + 3, oy], [tx + hw, ty], [tx - hw, ty]], (x, y) => {
      const u = (y - oy) / (ty - oy);
      const c = ox + (tx - ox) * u, w = 3 + (hw - 3) * u;
      const d = Math.abs(x - c) / w;
      return d < 0.3 ? col[3] : d < 0.55 ? ((x + y) % 2 ? col[3] : col[2]) : d < 0.8 ? col[2] : col[1];
    });
    ell(tx, ty, hw, 4.5, col[2]);
    ell(tx, ty, hw * 0.6, 2.6, col[3]);
    return { ox, oy, tx, ty, hw };
  };
  const a = beam(16, 14, 40 + s * 11, YL);
  const inside = (b, x, y) => {
    const u = (y - b.oy) / (b.ty - b.oy);
    if (u < 0 || u > 1) return false;
    return Math.abs(x - (b.ox + (b.tx - b.ox) * u)) < 3 + (b.hw - 3) * u;
  };
  let b;
  layer(() => { b = beam(52, 14, 28 - s * 11, PK); }, PK[0]);
  // 交点の輝き
  let sx = 0, sy = 0, n = 0;
  for (let y = 14; y < 58; y++) {
    for (let x = 5; x < 63; x++) {
      if (!inside(a, x, y) || !inside(b, x, y)) continue;
      rect(x, y, 1, 1, (x + y) % 2 ? '#ffffff' : '#ffe0b0');
      sx += x; sy += y; n++;
    }
  }
  // 灯体
  const lamp = (x, y, tx, ramp) => {
    const ang = -Math.atan2(tx - x, 57 - y);
    rect(x - 1, 4, 3, y - 7, E[1]);
    xf(ang, x, y - 3, 0, 0);
    layer(() => {
      cyl(x - 6, y - 8, 13, 10, D);
      ell(x, y - 8, 6.5, 3, D);
      rect(x - 7, y + 1, 15, 3, E[2]);
      ell(x, y + 4, 6, 2, ramp[3]);
      rect(x - 6, y - 4, 13, 2, ramp[1]);
    });
    home();
  };
  lamp(15, 13, a.tx, YL);
  lamp(53, 13, b.tx, PK);
  rect(7, 3, 55, 2, E[2]);
  if (n) sparkle(Math.round(sx / n), Math.round(sy / n), 3 + (f >> 2) % 3, '#fff3a0', '#ffffff');
  for (let k = 0; k < 14; k++) {
    const u = (k * 0.19 + f / N) % 1;
    const x = 8 + (k * 17) % 53 + Math.sin(ph * 2 + k) * 2;
    const y = 60 - u * 40;
    glint(x, y, k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? YL[3] : PK[2]);
    if (u < 0.3) glint(x, y - 1, '#ffffff');
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return spotlight_beams_16bit;
},
function(){
const reed_boat_16bit = (() => {
  const S = 72, N = 48, PAD = (S - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const rgb = {};
  const post = [];
  let g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 円筒の陰影（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    const tone = [1, 2, 3, 4, 3, 2, 2, 1, 1, 0];
    rect(x, y, w, h, lx => ramp[tone[Math.max(0, Math.min(9, Math.floor((lx - x + 0.5) / w * 10)))]], over);
  }
  // 球状の陰影つき楕円（ramp が文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      const n = ramp.length, v = -0.4 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.08) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ring(cx, cy, rx, ry, t, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - t), q = (ly - cy) / (ry - t);
      if (p * p + q * q < 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R0 = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R0, Math.min(y0, y1) - R0, Math.max(x0, x1) + R0, Math.max(y0, y1) + R0, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 重なりの境目に輪郭線が出るレイヤー
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || K;
    }
  }
  // 輪郭の外に置くきらめきや粒
  function glint(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const R = ["#6e0f24","#a3192e","#d42b34","#f25445","#ff8a6e"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const BR = ["#3d2018","#5e3320","#874d28","#b27038","#d89a55"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
  const RD = ['#7a4a10', '#a87018', '#d49c24', '#f2c440', '#ffe680'];
  const bob = Math.round(Math.sin(ph) * 1.4);
  const tilt = Math.sin(ph - 1) * 0.035;
  const billow = Math.sin(ph * 2) * 1.8;
  // 水面
  ell(34, 55, 30, 8, B[1]);
  ell(34, 54, 27, 5.5, B[2]);
  xf(tilt, 34, 48, 0, bob);
  // 帆柱と帆
  layer(() => {
    rect(32, 6, 3, 40, BR[2]);
    rect(32, 6, 1, 40, BR[4]);
  });
  layer(() => {
    poly([[20, 11], [47, 11], [50 + billow, 20], [50 + billow, 28], [46, 36], [21, 36], [23 + billow, 28], [23 + billow, 20]],
      (x, y) => {
        const u = (x - 22 - billow * (1 - Math.abs(y - 24) / 14)) / 27;
        const i = u < 0.15 ? 2 : u < 0.5 ? 4 : u < 0.75 ? 3 : 2;
        return (y % 4 === 0) ? A[Math.max(0, i - 2)] : A[i];
      });
  });
  layer(() => {
    rect(18, 9, 32, 3, BR[3]);
    rect(19, 35, 30, 2, BR[2]);
  });
  poly([[34, 4], [44 + billow, 5], [34, 8]], R[2]);
  line(32, 9, 9, 33, A[1]);
  line(35, 9, 59, 33, A[1]);
  // 葦の舟
  const hull = [[4, 30], [8, 29], [13, 38], [20, 43], [34, 44], [48, 43], [55, 38], [60, 29], [64, 30], [62, 40], [55, 50], [44, 55], [24, 55], [13, 50], [6, 40]];
  layer(() => {
    poly(hull, (x, y) => {
      const curve = y + Math.pow((x - 34) / 9.5, 2);
      const k = Math.floor(curve) % 4;
      const base = y > 51 ? 1 : y > 47 ? 2 : 3;
      return RD[k === 0 ? base - 1 : k === 1 ? Math.min(4, base + 1) : base];
    });
  }, RD[0]);
  path([[9, 33], [14, 42], [22, 46], [34, 47], [46, 46], [54, 42], [59, 33]], RD[0]);
  path([[9, 32], [14, 41], [22, 45], [34, 46], [46, 45], [54, 41], [59, 32]], RD[4]);
  // 束ねる縄
  for (const x of [12, 21, 31, 41, 50, 56]) {
    const top = x < 14 || x > 54 ? 36 : 43;
    for (let y = top; y < 56; y++) {
      const px = x + (x - 34) * (50 - y) * 0.008;
      rect(px, y, 2, 1, y % 2 ? BR[1] : BR[3], RD);
    }
  }
  home();
  // 手前の水
  layer(() => {
    poly([[5, 55], [10, 52], [20, 54], [34, 53], [48, 54], [58, 52], [63, 55], [59, 60], [46, 63], [22, 63], [9, 60]],
      (x, y) => {
        const w = 54 + Math.sin(x * 0.4 + ph * 2) * 1.3;
        return y < w ? null : y < w + 1.5 ? B[4] : y < w + 4 ? B[3] : B[2];
      });
  }, B[0]);
  for (let k = 0; k < 6; k++) {
    const x = 9 + ((k * 11 + f) % 48);
    const y = 58 + (k % 3);
    line(x, y, x + 3, y, k & 1 ? B[4] : B[1]);
  }
  if (f % 24 < 9) sparkle(56, 14, f % 24 < 5 ? 2 : 1, '#ffffff');
  for (let k = 0; k < 2; k++) {
    const x = 8 + k * 7 + Math.sin(ph + k) * 2, y = 14 + k * 6 + Math.cos(ph * 2) * 1;
    glint(x, y, W[4]); glint(x - 1, y - 1, W[3]); glint(x - 2, y - 1, W[2]);
    glint(x + 1, y - 1, W[3]); glint(x + 2, y - 1, W[2]);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return reed_boat_16bit;
},
function(){
const sanity_gauge_16bit = (() => {
  // 正気度ゲージ
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const level = 0.62 + 0.38 * Math.cos(ph);
  const bad = level < 0.5, mid = level < 0.75;
  const C = 34.5;
  ell(C, C, 29.5, 29.5, "FFGHIJ");
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8;
    ell(C + 26.3 * Math.cos(a), C + 26.3 * Math.sin(a), 2.2, 2.2, "mnop");
  }
  part(() => ell(C, C, 23, 23, "0"));
  const hi = bad ? "abTU" : mid ? "ABRT" : "BCDE";
  rect(12, 12, 46, 46, (x, y) => {
    const dx = x - C, dy = y - C, r = Math.sqrt(dx * dx + dy * dy);
    if (r > 22) return null;
    let a = Math.atan2(dx, -dy); if (a < 0) a += Math.PI * 2;
    const w = Math.sin(3 * a + r * 0.42 - ph * 3);
    if (a > level * Math.PI * 2) return w > 0.55 ? "F" : "0";
    return w > 0.75 ? hi[3] : w > 0.25 ? hi[2] : w > -0.45 ? hi[1] : hi[0];
  });
  const sh = bad ? (f % 2 ? 1 : -1) : mid ? (f % 4 < 2 ? 0 : 1) : 0;
  part(() => {
    rect(20, 24, 30, 22, (x, y) => {
      const nx = (x - C - sh) / 14.5;
      const h = 10.5 * (1 - nx * nx);
      if (Math.abs(y - C) > h) return null;
      return y - C < -h + 3 ? "u" : y - C > h - 2.5 ? "v" : "w";
    });
  });
  const look = bad ? sh : Math.round(2 * Math.sin(ph * 2));
  const ix = C + sh + look;
  ell(ix, C, 7.5, 7.5, bad ? "abcde" : mid ? "RRTUV" : "ABCDE");
  ell(ix, C, bad ? 2 : 3.6, bad ? 5 : 3.8, "0");
  rect(ix - 3.5, C - 4, 2, 2, "W");
  dot(ix + 2.5, C + 3, "W");
  if (bad) {
    line(22 + sh, 35, 27 + sh, 33, "c"); line(47 + sh, 36, 42 + sh, 37, "c");
    line(24 + sh, 37, 27 + sh, 36, "c"); line(46 + sh, 32, 43 + sh, 33, "c");
  }
  sparkle(16, 17, f % 16 < 8 ? 2 : 1, "J", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sanity_gauge_16bit;
},
function(){
const kabuki_theater_16bit = (() => {
  // 芝居小屋
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  // 太鼓やぐら
  rect(26, 12, 18, 11, "2");
  rect(28, 13, 14, 9, "0");
  ell(35, 17.5, 5, 4.6, "uvwW");
  ell(35, 17.5, 2.4, 2.2, "abc");
  rect(26, 12, 2, 11, "4"); rect(42, 12, 2, 11, "3");
  part(() => {
    poly([[35, 4], [50, 11], [48, 13], [22, 13], [20, 11]], (x, y) => y < 7 ? "H" : (Math.round(x) % 4 === 0 ? "F" : "G"));
  });
  rect(33, 4, 5, 2, "o");
  // 大屋根
  part(() => {
    poly([[20, 21], [50, 21], [62, 32], [64, 31], [63, 35], [7, 35], [6, 31], [8, 32]], (x, y) => {
      const c = Math.round(x) % 5;
      if (y < 23) return "I";
      if (y > 32.5) return c < 2 ? "H" : "F";
      return c === 0 ? "F" : c === 1 ? "H" : "G";
    });
    rect(20, 20, 31, 2, "I");
  });
  ell(20, 20.5, 2.4, 2.4, "mnop"); ell(50, 20.5, 2.4, 2.4, "mnop");
  // 壁と木戸口
  part(() => box(11, 36, 49, 25, "tvw"));
  for (const x of [11, 22, 47, 58]) rect(x, 36, 2, 25, "2");
  rect(11, 46, 49, 2, "3");
  for (let x = 14; x < 21; x += 3) rect(x, 49, 1, 10, "3");
  for (let x = 50; x < 57; x += 3) rect(x, 49, 1, 10, "3");
  part(() => rect(27, 45, 17, 16, "0"));
  rect(28, 56, 15, 5, "1");
  for (let k = 0; k < 4; k++) {
    const d = Math.round(Math.sin(ph * 2 + k * 1.3) * 0.8);
    rect(28 + k * 4, 45, 3, 8, "l");
    rect(28 + k * 4 + d, 51, 3, 3, "k");
    rect(29 + k * 4, 46, 1, 5, "q");
  }
  rect(26, 43, 19, 2, "4");
  // 提灯
  for (let k = 0; k < 5; k++) {
    const x = 17 + k * 9, d = Math.round(Math.sin(ph * 2 + k) * 0.7);
    part(() => {
      ell(x + d, 40.5, 3.4, 4.2, "abcde");
      rect(x - 2 + d, 36, 5, 1, "1"); rect(x - 2 + d, 44, 5, 1, "1");
      rect(x - 2 + d, 40, 5, 1, k % 2 === (f >> 3) % 2 ? "o" : "p");
    });
  }
  rect(8, 61, 55, 3, (x, y) => y < 62 ? "H" : "G");
  // のぼり旗
  const flags = [[6, "abcde", 0], [57, "klqrs", 2.2]];
  for (const q of flags) {
    const x = q[0], r = q[1];
    part(() => {
      for (let y = 30; y < 57; y++) {
        const w = Math.sin(y * 0.34 - ph * 3 + q[2]);
        const d = Math.round(w * 1.3 * Math.min(1, (y - 28) / 8));
        rect(x + 1 + d, y, 7, 1, w > 0.45 ? r[3] : w < -0.45 ? r[1] : r[2]);
        if (y === 34 || y === 52) rect(x + 1 + d, y, 7, 1, "w");
      }
    });
    rect(x, 27, 1, 36, "4");
    rect(x, 28, 9, 2, "3");
    ell(x + 0.5, 26.5, 1.4, 1.4, "nop");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kabuki_theater_16bit;
},
function(){
const banyan_gajumaru_16bit = (() => {
  // ガジュマル
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const sw = k => Math.round(1.4 * Math.sin(ph * 2 + k));
  // 幹
  poly([[25, 30], [46, 30], [43, 46], [47, 57], [57, 63], [42, 62], [36, 58], [30, 63], [13, 63], [24, 56], [28, 46]], (x, y) => x < 30 ? "4" : x > 40 ? "2" : "3");
  const roots = [[[28, 32], [34, 45], [25, 61]], [[43, 32], [34, 46], [45, 62]], [[36, 34], [41, 48], [37, 62]], [[31, 33], [28, 48], [17, 62]], [[40, 33], [44, 47], [53, 62]]];
  for (const r of roots) {
    part(() => {
      seg(r[0][0], r[0][1], r[1][0], r[1][1], 2.3, 2, "3");
      seg(r[1][0], r[1][1], r[2][0], r[2][1], 2, 1.6, "3");
      line(r[0][0] - 1, r[0][1], r[1][0] - 1, r[1][1], "4");
      line(r[1][0] - 1, r[1][1], r[2][0] - 1, r[2][1], "4");
    }, "1");
  }
  // 垂れる気根
  const air = [[11, 25, 49], [17, 28, 56], [23, 28, 42], [50, 28, 45], [55, 27, 57], [60, 24, 46]];
  air.forEach((a, k) => {
    const d = sw(k * 1.7);
    seg(a[0], a[1], a[0] + d * 0.5, (a[1] + a[2]) / 2, 0.8, 0.8, "3");
    seg(a[0] + d * 0.5, (a[1] + a[2]) / 2, a[0] + d, a[2], 0.8, 0.6, "4");
    dot(a[0] + d, a[2] + 1, "5");
  });
  // 樹冠
  const crown = [[18, 22, 13, 10], [52, 22, 12.5, 10], [35, 14, 15, 10], [27, 23, 13, 10], [44, 24, 13, 10]];
  crown.forEach((c, k) => {
    part(() => {
      ell(c[0], c[1], c[2], c[3], "fghhij");
      for (let n = 0; n < 16; n++) {
        const a = n * 2.4 + k, r = Math.sqrt((n + 0.5) / 16) * 0.82;
        const x = c[0] + Math.cos(a) * r * c[2], y = c[1] + Math.sin(a) * r * c[3];
        const lit = y < c[1] - 1;
        rect(x, y, 2, 1, lit ? "j" : "g");
        dot(x, y + 1, lit ? "h" : "f");
      }
    }, "f");
  });
  // 精気の灯り
  const lights = [[15, 41], [52, 37], [35, 50], [58, 53]];
  lights.forEach((l, k) => {
    const x = l[0] + Math.round(2 * Math.sin(ph + k * 2)), y = l[1] + Math.round(2 * Math.sin(ph * 2 + k));
    const on = Math.sin(ph * 3 + k * 1.9);
    sparkle(x, y, on > 0.2 ? 3 : 2, on > 0.2 ? "d" : "b", "e");
    glint(x, y, on > 0.2 ? "p" : "o");
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return banyan_gajumaru_16bit;
},
function(){
const atlatl_16bit = (() => {
  // 投槍器と投げ槍
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const ease = u => u * u * (3 - 2 * u);
  let ang = 0, fly = 0, bend = 0, gone = false;
  if (f < 20) { const u = ease(f / 20); ang = -0.18 * u; bend = 3 * u; }
  else if (f < 26) { const u = ease((f - 20) / 6); ang = -0.18 + 0.82 * u; bend = 3 + Math.sin(u * Math.PI) * 2; }
  else if (f < 36) { ang = 0.64; fly = Math.min(1, (f - 25) / 4); bend = Math.sin((f - 26) * 2) * 2.5 * (36 - f) / 10; gone = true; }
  else { const u = ease((f - 36) / 12); ang = 0.64 * (1 - u); gone = f < 40; }
  const Gx = 38, Gy = 50, L = 25, a0 = Math.PI - 0.34 + ang;
  const Hx = Gx + L * Math.cos(a0), Hy = Gy + L * Math.sin(a0);
  const dx = 0.78, dy = -0.625;
  let bx = f < 26 ? Hx : f < 36 ? 16 + fly * 4 : Hx, by = f < 26 ? Hy - 2 : f < 36 ? 42 - fly * 2.5 : Hy - 2;
  if (f >= 36 && f < 40) { bx = 20 - (f - 36) * 1.5; by = 36.8 + (f - 36) * 3; gone = false; }
  // 投槍器
  part(() => {
    seg(Gx, Gy, Hx, Hy, 2.8, 2.2, "3");
    seg(Gx, Gy - 1, Hx, Hy - 1, 1, 0.8, "4");
    for (let k = 1; k < 5; k++) {
      const x = Gx + (Hx - Gx) * k / 5, y = Gy + (Hy - Gy) * k / 5;
      rect(x, y - 2, 2, 4, k % 2 ? "1" : "o");
    }
    seg(Hx, Hy, Hx - 2, Hy - 5, 1.8, 0.8, "u");
    ell(Gx + 2, Gy + 1, 5, 4, "1234");
    ell(Gx + 2, Gy + 1, 1.8, 1.5, "0");
    seg(Gx + 5, Gy + 3, Gx + 10, Gy + 9, 1.6, 1, "c");
    ell(Gx + 11, Gy + 11, 2, 2.6, "bcde");
  });
  // 槍
  const len = 45;
  const P = u => [bx + dx * len * u - dy * bend * Math.sin(u * Math.PI), by + dy * len * u + dx * bend * Math.sin(u * Math.PI)];
  part(() => {
    for (let k = 0; k < 10; k++) {
      const a = P(k / 10), b = P((k + 1) / 10);
      seg(a[0], a[1], b[0], b[1], 1.3, 1.3, k % 2 ? "4" : "5");
    }
    const tip = P(1);
    const q = (s, w) => [tip[0] + dx * s - dy * w, tip[1] + dy * s + dx * w];
    poly([q(-1, 0), q(2, 3.6), q(9, 0), q(2, -3.6)], (x, y) => ((x - tip[0]) * -dy + (y - tip[1]) * dx) > 0 ? "H" : "J");
    seg(q(-2, 0)[0], q(-2, 0)[1], q(1, 0)[0], q(1, 0)[1], 1.8, 1.8, "c");
    for (const side of [1, -1]) {
      const at = (u, w) => { const p = P(u); return [p[0] - dy * w * side, p[1] + dx * w * side]; };
      poly([at(0.02, 0), at(0, 5.5), at(0.13, 5), at(0.24, 0)], (x, y) => (Math.round(x + y * side) % 3 === 0 ? "a" : side > 0 ? "d" : "c"));
    }
    const n = P(0.25); ell(n[0], n[1], 1.8, 1.8, "nop");
  });
  if (f >= 26 && f < 35) {
    for (let k = 0; k < 3; k++) {
      const s = (f - 26) * 1.2 + k * 3, x = 10 + k * 8 + s, y = 29 - k * 7 - s * 0.5;
      for (let n = 0; n < 6 - (f - 26) / 2; n++) glint(x - n * dx * 1.6, y - n * dy * 1.6, n < 2 ? "r" : "I");
    }
  }
  if (f >= 22 && f < 28) sparkle(Hx + 3, Hy - 5, 2, "o", "p");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return atlatl_16bit;
},
function(){
const drop_spindle_16bit = (() => {
  // 手回し紡錘
  const S = 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const HEX = "K251728 0140e1c a6e0f1e ba3162a cd02432 dec3d3c eff7a62 m8a5412 ncf8d1e offcb3d pfff09a 14a241c 27a3d24 3a85c30 4d08a48 5f0bc78 f143d2e g1f6b3a h3a9a44 i6cc84a jb4ec6a k1c2a5e l2c4fa0 q3d82d6 r6cbcf2 sc2ecff A2c1248 B4e2378 C7a3cae Da866d8 Edca6f6 F3a3c50 G5e647c H8e96ac Ic0c8d8 Je8eef6 tb8977c ue2c8a4 vf6e6c4 wfff8e6 Wffffff M8a2e10 Nc24c14 Of07a1c Pffa636 Qffd070 R9c2c5c Td84c80 Uff7ca4 Vffaac4 Xffd8e4 6a85c48 7e09470 8fcc096 9ffe0bc Y0f4c52 Z1a8480 y35b8a8 z90e8d0";
  const rgb = {};
  for (const s of HEX.split(" ")) {
    const n = parseInt(s.slice(1), 16);
    rgb[s[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 面取りした箱（ramp: 影, 地, 光）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[0];
      if (ly < y + 0.5 || lx < x + 0.5) return ramp[2];
      return ramp[1];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, ramp) {
    rect(x, y, w, h, lx => {
      const t = (lx - x + 0.5) / w;
      return pick(ramp, 1 - Math.abs(t - 0.32) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c.length > 1 ? pick(c, 0.55 + (px * 0.45 + py * 0.6) / (r + 0.5) * 0.6) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 文字列で打つ小パーツ（"." は透明）
  function pix(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  // 手前の部品を内側の輪郭つきで重ねる
  function part(fn, line_) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const c = line_ || "K";
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = c;
    }
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k++) {
      const u = (k / h + 1 - t) % 1;
      if (u > 0.72) continue;
      const X = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI * 4 + off));
      glint(X, y - k, "I"); glint(X + 1, y - k, k < h * 0.6 ? "J" : "I");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
  const sw = Math.round(1.6 * Math.sin(ph));
  const cx = 35 + sw;
  // 羊毛
  const puffs = [[25, 12, 8, 6.5], [44, 12, 8, 6], [35, 10, 10, 7], [30, 15, 7, 5], [41, 15, 7, 5]];
  puffs.forEach(p => part(() => ell(p[0], p[1], p[2], p[3], "tuvwW"), "t"));
  for (let k = 0; k < 9; k++) {
    const x = 22 + (k * 11) % 27, y = 8 + (k * 7) % 9;
    dot(x, y, "u"); dot(x + 1, y - 1, "u");
  }
  poly([[30, 17], [40, 17], [36 + sw * 0.3, 26], [34 + sw * 0.3, 26]], (x, y) => (Math.round(x * 2 + y - f) % 4 === 0 ? "u" : "w"));
  // 撚り糸
  for (let y = 25; y <= 33; y++) {
    const x = 35 + Math.round(sw * (y - 17) / 18);
    dot(x, y, (y - f + 480) % 4 < 2 ? "w" : "u");
  }
  // 軸
  cyl(cx - 1, 29, 3, 31, "2345");
  ell(cx, 29, 2.2, 2.2, "3455");
  dot(cx + 2, 27, "4"); dot(cx + 2, 28, "4");
  ell(cx, 61, 1.8, 2.6, "234");
  // 巻き取った糸
  const grow = Math.sin(t * Math.PI) * 1.6;
  part(() => {
    ell(cx, 42, 9 + grow, 8, "tuvwW");
    shape(cx - 11, 34, cx + 11, 50, (x, y) => (Math.round(y * 1.6 + (x - cx) * 0.7 + f / 2) % 4 === 0 ? "t" : null), "uvwW");
  });
  cyl(cx - 1, 31, 3, 4, "2345");
  // 円盤の重り
  part(() => {
    ell(cx, 53.5, 22, 7.5, "1223");
    ell(cx, 51, 22, 7, "23445");
    for (let k = 0; k < 8; k++) {
      const a = ph * 4 / 4 * 2 + k * Math.PI / 4;
      const x = cx + Math.cos(a) * 16, y = 51 + Math.sin(a) * 4.6;
      ell(x, y, 2.4, 1.4, k % 2 ? "abc" : "opp");
    }
    ell(cx, 51, 9, 3, "122");
  });
  part(() => { cyl(cx - 1, 45, 3, 6, "2345"); });
  // 回転の筋
  for (let k = 0; k < 7; k++) {
    const a = (f % 12) / 12 * Math.PI + k * 0.13;
    glint(cx - 27 * Math.cos(a * 0.35), 51 + 9 * Math.sin(a * 0.35 + 0.2), k < 4 ? "H" : "I");
    glint(cx + 27 * Math.cos(a * 0.35), 51 - 9 * Math.sin(a * 0.35 + 0.2), k < 4 ? "H" : "I");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return drop_spindle_16bit;
}
]);
