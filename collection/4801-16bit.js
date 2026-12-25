window.pixelBatch("4801-16bit",[
function(){
const gulab_jamun_16bit = (() => {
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
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];

  function scene(f, ph) {
  const J = ['#35130f', '#571f12', '#7d3014', '#a8481a', '#d8742c'];
  const SY = ['#9a4a10', '#c96d14', '#ee9a22', '#ffc247'];
  // 銀の碗
  poly([[7, 37], [61, 37], [59, 44], [54, 50], [46, 55], [22, 55], [14, 50], [9, 44]],
    (x, y) => E[x < 13 ? 2 : x < 22 ? 3 : x < 26 ? 4 : x < 42 ? 3 : x < 51 ? 2 : 1]);
  poly([[24, 55], [44, 55], [48, 60], [20, 60]], (x) => E[x < 28 ? 2 : x < 34 ? 4 : x < 42 ? 2 : 1]);
  ell(34, 36, 28, 9.5, E[3]);
  ell(34, 36, 25.5, 7.6, SY[0]);
  ell(34, 37, 24, 6.4, SY[1]);
  const ball = (x, y, r, k) => {
    const bob = Math.round(Math.sin(ph * 2 + k * 1.9) * 0.8);
    layer(() => {
      ell(x, y + bob, r, r - 0.3, J);
      const gl = Math.round(Math.sin(ph + k) * 1.5);
      rect(x - 4 + gl, y - 5 + bob, 3, 2, '#f7b45a');
      dot(x - 3 + gl, y - 5 + bob, '#fff0c8');
      rect(x + 1, y - 7 + bob, 2, 2, G[3]);
      dot(x + 4, y - 4 + bob, G[4]);
      dot(x - 1, y - 4 + bob, G[2]);
    });
  };
  ball(22, 28, 9, 0);
  ball(46, 28, 9, 1);
  ball(34, 24, 9, 2);
  ball(17, 36, 8.5, 3);
  ball(51, 36, 8.5, 4);
  ball(34, 36, 10, 5);
  // 前面の蜜と碗のふち
  layer(() => {
    poly([[9, 38], [15, 40], [24, 42], [34, 43], [44, 42], [53, 40], [59, 38], [55, 43], [34, 46], [13, 43]],
      (x, y) => {
        const w = 41 + Math.sin(x * 0.35 + ph * 2) * 1.2 - Math.pow((x - 34) / 13, 2);
        return y < w - 1 ? null : y < w ? SY[3] : y < w + 2 ? SY[2] : SY[1];
      });
  }, SY[0]);
  layer(() => {
    ring(34, 36, 28.5, 10.5, 3, (x, y) => y > 36 ? E[x < 30 ? 4 : x < 48 ? 3 : 2] : null);
  });
  rect(14, 49, 40, 1, E[1], E);
  for (let x = 17; x < 52; x += 6) { dot(x, 51, E[4]); dot(x + 1, 52, E[1]); }
  if (f % 24 < 8) sparkle(13, 41, f % 24 < 4 ? 2 : 1, '#ffffff');
  sparkle(55, 20, (f >> 3) % 3, '#ffd84e', '#ffffff');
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
return gulab_jamun_16bit;
},
function(){
const pygmy_marmoset_16bit = (() => {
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
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];

  function scene(f, ph) {
  const M = ['#4a2814', '#7a461c', '#a86c26', '#d29a3c', '#efc56a'];
  const tilt = 0.2 * Math.sin(ph);
  const sw = Math.sin(ph * 2);
  // しっぽ
  const tail = [[40, 46], [49, 48], [55, 43], [57 + sw, 35], [55 + sw * 2, 28], [50 + sw * 2, 27], [48 + sw * 2, 31]];
  layer(() => {
    for (let i = 1; i < tail.length; i++) {
      seg(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 3.6, 3.2,
        (x, y) => ((Math.floor((x + y * 1.3) / 3) & 1) ? M[1] : M[3]));
    }
  });
  // 指と手
  layer(() => {
    seg(32, 58, 32, 34, 7.5, 6.5, (x) => H[x < 28 ? 2 : x < 31 ? 4 : x < 36 ? 3 : x < 38 ? 2 : 1]);
    ell(34, 58, 17, 5, H);
    line(27, 49, 36, 50, H[1]);
    ell(31, 32, 3.5, 2.5, H[4]);
  });
  // 胴
  layer(() => ell(39, 37, 10, 12, M));
  layer(() => ell(42, 46, 7, 6, M));
  // 腕と脚で指に抱きつく
  const limb = (pts) => layer(() => {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 3, 2.5, M[3]);
    const e = pts[pts.length - 1];
    ell(e[0] - 1, e[1], 2.8, 2.6, H);
    dot(e[0] - 3, e[1] + 1, H[0]);
    dot(e[0] - 3, e[1] - 1, H[0]);
  });
  limb([[41, 34], [35, 41], [28, 39]]);
  limb([[44, 46], [39, 52], [30, 49]]);
  // 頭
  xf(tilt, 32, 30, 0, 0);
  layer(() => {
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      const r = 13 + (k & 1) * 1.5;
      seg(31, 21, 31 + Math.cos(a) * r, 21 + Math.sin(a) * r, 4.5, 0.6, M[k > 7 ? 3 : 2]);
    }
    ell(31, 20, 11.5, 10.5, M);
  });
  layer(() => {
    ell(31, 23, 8.5, 7.5, ['#c48a5a', '#e0ae7a', '#f3cc98', '#fbe0b4']);
  }, M[0]);
  const blink = f === 30 || f === 31;
  for (const x of [27, 35]) {
    if (blink) line(x - 2, 21, x + 2, 21, K);
    else {
      ell(x, 21, 2.9, 3, K);
      rect(x - 1, 20, 2, 1, '#ffffff');
      dot(x + 1, 22, '#7a461c');
    }
  }
  line(31, 24, 31, 25, M[0]);
  dot(30, 24, M[0]);
  dot(32, 24, M[0]);
  path([[29, 27], [31, 28], [33, 27]], '#7a2c24');
  line(23, 14, 27, 16, M[4]);
  line(39, 14, 35, 16, M[4]);
  home();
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
return pygmy_marmoset_16bit;
},
function(){
const nue_16bit = (() => {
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
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const BR = ["#3d2018","#5e3320","#874d28","#b27038","#d89a55"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];

  function scene(f, ph) {
  const TG = ['#8a3214', '#bd5a18', '#e8871f', '#ffad38', '#ffd070'];
  const CL = ['#1e1630', '#2e2248', '#443468', '#62508c', '#8874b0'];
  const bob = Math.round(Math.sin(ph) * 1.2);
  xf(0, 0, 0, 0, bob);
  // 蛇の尾
  const s = Math.sin(ph * 2) * 1.5;
  layer(() => {
    const p = [[44, 36], [54, 36], [58, 29], [55, 22], [50 + s, 17], [53 + s, 11]];
    for (let i = 1; i < p.length; i++) {
      seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 3.2, 2.8,
        (x, y) => ((Math.floor((x - y) / 4) & 1) ? G[1] : G[3]));
    }
    ell(51 + s, 11, 6, 4.5, G);
    dot(50 + s, 10, Y[4]);
    dot(49 + s, 10, K);
  });
  if (f % 16 < 9) {
    const x = 45 + s, l = f % 16 < 3 || f % 16 > 6 ? 2 : 4;
    line(x, 12, x - l, 12, R[3]);
    glint(x - l - 1, 11 + bob, R[3]);
    glint(x - l - 1, 13 + bob, R[3]);
  }
  // 奥の脚
  const leg = (x, y, dx, far) => layer(() => {
    const col = (px, py) => ((Math.floor((py + px * 0.4) / 3) % 2 === 0) ? (far ? TG[0] : K) : (far ? TG[1] : TG[2]));
    seg(x, y, x + dx, y + 11, 4, 3, col);
    ell(x + dx - 1, y + 12, 4.5, 3, far ? [TG[0], TG[1], TG[2]] : TG);
    dot(x + dx - 4, y + 13, '#fff6e0');
    dot(x + dx - 2, y + 14, '#fff6e0');
  });
  const step = Math.round(Math.sin(ph * 2));
  leg(28, 38, -1 - step, true);
  leg(48, 37, 1 + step, true);
  // 狸の胴
  layer(() => {
    ell(37, 34, 16, 11.5, BR);
    ell(35, 40, 9, 5, A);
  });
  leg(23, 39, -2 + step, false);
  leg(43, 39, 1 - step, false);
  // 猿の顔
  layer(() => {
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      seg(20, 27, 20 + Math.cos(a) * 14, 27 + Math.sin(a) * 13, 4, 0.5, BR[k > 5 ? 2 : 1]);
    }
    ell(20, 26, 11.5, 11, BR);
    ell(10, 24, 3, 3.5, H);
    ell(30, 24, 3, 3.5, H);
  });
  layer(() => {
    ell(16.5, 25, 5, 4.5, R);
    ell(23.5, 25, 5, 4.5, R);
    ell(20, 30.5, 7, 5.5, H);
  }, BR[0]);
  for (const x of [16, 23]) {
    rect(x - 1, 24, 3, 3, Y[3]);
    rect(x, 24, 1, 3, K);
  }
  line(13, 21, 18, 23, K);
  line(26, 21, 21, 23, K);
  dot(18, 29, H[0]);
  dot(21, 29, H[0]);
  line(16, 32, 23, 32, '#6e0f24');
  dot(17, 33, '#ffffff');
  dot(22, 33, '#ffffff');
  home();
  // 黒雲
  layer(() => {
    const puff = [[11, 55, 6], [19, 57, 7], [29, 55, 7], [39, 57, 8], [49, 55, 7], [57, 56, 5]];
    puff.forEach((c, i) => ell(c[0] + Math.cos(ph + i) * 1.2, c[1] + Math.sin(ph * 2 + i * 2), c[2], c[2] * 0.72, CL));
  });
  for (let i = 0; i < 4; i++) {
    const cx = 14 + i * 13, cy = 56;
    for (let k = 0; k < 9; k++) {
      const a = k * 0.55 + ph * 2 + i, r = 1 + k * 0.4;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, CL[4]);
    }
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
return nue_16bit;
},
function(){
const perfumer_16bit = (() => {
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
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const T = ["#14454f","#1f6b70","#2f9a92","#5cc7b2","#a6ecd4"];
  const V = ["#33204f","#52337a","#7a50a8","#a878d0","#d6aef0"];
  const P = ["#80284f","#b8416c","#e4628a","#ff90a8","#ffc4cc"];
  const BR = ["#3d2018","#5e3320","#874d28","#b27038","#d89a55"];
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
  const HAIR = ['#2c1c24', '#4a2c2c', '#6e4434', '#946244'];
  const wave = Math.sin(ph * 3);
  // 体（白シャツ）
  layer(() => {
    poly([[10, 50], [12, 41], [18, 37], [34, 37], [40, 41], [42, 50]],
      (x) => W[x < 14 ? 2 : x < 24 ? 4 : x < 34 ? 3 : x < 38 ? 2 : 1]);
    poly([[21, 37], [26, 43], [31, 37]], H[2]);
    path([[20, 37], [26, 44], [32, 37]], W[0]);
    line(26, 44, 26, 49, W[1]);
    dot(27, 46, E[1]);
    path([[16, 43], [17, 49]], W[1]);
  });
  // 頭
  layer(() => {
    ell(25, 23, 14, 14, HAIR);
    ell(36, 14, 5, 5, HAIR);
  });
  layer(() => {
    ell(26, 27, 11, 10.5, H);
    poly([[14, 22], [18, 15], [32, 14], [38, 22], [33, 20], [30, 23], [24, 18], [18, 24]], HAIR[1]);
    line(19, 17, 27, 15, HAIR[3]);
  });
  const blink = f === 20 || f === 21;
  for (const x of [21, 31]) {
    if (blink) line(x - 1, 27, x + 1, 27, K);
    else { rect(x - 1, 26, 3, 3, K); dot(x - 1, 26, '#ffffff'); }
  }
  // 片眼鏡と鎖
  ring(31.5, 27, 4.6, 4.6, 1.2, Y[3]);
  dot(29, 25, Y[4]);
  path([[35, 30], [36, 34], [34, 38]], Y[2]);
  dot(18, 31, P[3]);
  dot(19, 31, P[3]);
  line(25, 33, 28, 33, '#8a3a34');
  // 試香紙を持つ腕
  layer(() => {
    seg(38, 43, 45, 44, 3.5, 3, W[2]);
    seg(45, 44, 47, 36 + wave, 3, 2.5, W[3]);
    ell(47.5, 34 + wave, 3, 3, H);
  });
  layer(() => seg(48, 33 + wave, 52 + wave * 3, 21, 1.4, 1.4, (x, y) => y < 24 ? P[3] : W[4]));
  // 香りの渦
  const cols = [P[3], V[4], T[4], P[4]];
  for (let k = 0; k < 30; k++) {
    const t = ((k / 30) + f / N) % 1;
    const a = t * Math.PI * 5 + ph;
    const x = 54 + Math.cos(a) * (2 + t * 5), y = 26 - t * 19 + Math.sin(a) * 2.5;
    if (y > 4) {
      glint(x, y, cols[(k >> 2) % 4]);
      if (t < 0.6) glint(x + 1, y, cols[(k >> 2) % 4]);
    }
  }
  // 台と小瓶
  layer(() => {
    rect(5, 56, 58, 3, BR[3]);
    rect(5, 59, 58, 3, BR[1]);
    rect(5, 56, 58, 1, BR[4]);
  });
  const bottle = (x, h, ramp, round) => layer(() => {
    if (round) ell(x + 4, 56 - h / 2, 5, h / 2 + 0.5, ramp);
    else cyl(x, 56 - h, 8, h, ramp);
    rect(x + 2, 56 - h - 2, 4, 2, W[2]);
    rect(x + 2, 56 - h - 5, 4, 3, Y[2]);
    dot(x + 2, 56 - h - 5, Y[4]);
    line(x + 1, 58 - h, x + 1, 52, '#ffffff');
  });
  bottle(8, 9, V, false);
  bottle(19, 7, T, true);
  bottle(36, 11, P, false);
  bottle(49, 8, Y, true);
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
return perfumer_16bit;
},
function(){
const dotera_16bit = (() => {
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
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const puff = Math.sin(ph * 2) * 0.8;
  const CK = ['#1f2c5c', '#2e4a86', '#a82c34', '#d4483e', '#f0d7a4'];
  const check = (x, y) => {
    const a = Math.floor((x + 1) / 6) & 1, b = Math.floor((y + 3) / 6) & 1;
    if ((x + 1) % 6 < 1 || (y + 3) % 6 < 1) return (a || b) ? CK[4] : CK[3];
    return a && b ? CK[0] : a || b ? CK[1] : CK[3];
  };
  // 袖
  const sleeve = (m) => layer(() => {
    const X = (x) => 34 + m * x;
    poly([[X(9), 21], [X(18), 22], [X(27 + puff), 33], [X(28 + puff), 43], [X(25), 47], [X(15), 45], [X(12), 32]], check);
    seg(X(27 + puff), 34, X(27 + puff), 43, 1.6, 1.6, D[2]);
    path([[X(13), 26], [X(20), 33], [X(21), 42]], CK[0]);
    path([[X(15), 45], [X(25), 46]], CK[4]);
  });
  sleeve(-1);
  sleeve(1);
  // 身頃
  layer(() => {
    poly([[24, 17], [44, 17], [51, 23], [50 + puff, 36], [53 + puff, 50], [52, 58], [46, 61],
      [22, 61], [16, 58], [15 - puff, 50], [18 - puff, 36], [17, 23]], check);
    ell(19, 40, 2, 14, CK[0], [CK[1], CK[0]]);
    for (let y = 30; y < 60; y += 9) {
      line(19, y, 22, y + 1, '#f7e8c0');
      line(46, y + 1, 49, y, '#f7e8c0');
    }
  });
  // 黒い襟
  layer(() => {
    ell(34, 16, 9, 4.5, D[1]);
    ell(34, 15.5, 6, 2.8, D[0]);
  });
  layer(() => {
    poly([[24, 15], [30, 15], [37, 34], [36, 61], [29, 61], [30, 36]], (x, y) => x < 30 - (36 - y) * 0.25 + 1.5 ? D[3] : D[2]);
  });
  layer(() => {
    poly([[38, 15], [44, 15], [40, 33], [39, 61], [33, 61], [33, 35]], (x, y) => x < 34 ? D[3] : D[1]);
  });
  rect(35, 26, 2, 14, D[4], D);
  // ひも
  layer(() => {
    ell(34.5, 42, 2.5, 2, A);
    seg(33, 43, 29 + puff, 50, 1, 1, A[3]);
    seg(36, 43, 41 - puff, 49, 1, 1, A[2]);
  });
  // 湯気
  for (let w = 0; w < 3; w++) {
    const bx = [9, 55, 59][w], by = [21, 19, 30][w];
    const t = (f / N * 2 + w / 3) % 1;
    for (let k = 0; k < 9; k++) {
      const y = by - t * 8 - k;
      const x = bx + Math.sin(k * 0.8 - ph * 3 + w) * 1.8;
      if (y > 3 && k < 9 - t * 6) {
        glint(x, y, W[4]);
        glint(x + 1, y, W[1]);
      }
    }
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
return dotera_16bit;
},
function(){
const electronic_balance_16bit = (() => {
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
  const T = ["#14454f","#1f6b70","#2f9a92","#5cc7b2","#a6ecd4"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const dip = [0, 0, 1, 2, 2, 2, 1, 1][(f % 24) >> 1] || 0;
  const GL = '#8fc4e8', GL2 = '#e4f6ff';
  // 風よけの奥
  layer(() => {
    poly([[14, 12], [22, 6], [54, 6], [54, 38], [46, 44], [14, 44]], (x, y) => ((x - y + 200) % 14 < 2) ? '#e8f7ff' : '#cbe6f6');
  });
  line(22, 7, 22, 37, GL);
  line(22, 37, 53, 37, GL);
  line(15, 43, 22, 37, GL);
  // 本体
  layer(() => {
    poly([[9, 46], [15, 40], [53, 40], [59, 46]], E[4]);
    rect(9, 46, 51, 14, (x, y) => y < 48 ? E[3] : y > 57 ? E[1] : x > 52 ? E[1] : E[2]);
    rect(12, 60, 6, 2, D[2]);
    rect(51, 60, 6, 2, D[2]);
  });
  // 表示窓
  layer(() => {
    rect(14, 49, 27, 9, D[1]);
    rect(15, 50, 25, 7, f % 24 < 3 ? '#a8f0b0' : '#6ed48a');
  });
  const seed = f % 24 < 8 ? (f >> 1) : 5;
  for (let k = 0; k < 4; k++) {
    const x = 18 + k * 5;
    const v = (seed * (k + 3) + k) % 4;
    rect(x, 51, 3, 1, '#14452c');
    rect(x, 53, 3, 1, v === 0 ? '#6ed48a' : '#14452c');
    rect(x, 55, 3, 1, '#14452c');
    line(x + (v & 1 ? 0 : 2), 51, x + (v & 1 ? 0 : 2), 55, '#14452c');
    line(x + 2, 53, x + 2, 55, '#14452c');
  }
  layer(() => { ell(46, 53, 2.5, 2.5, T); ell(53, 53, 2.5, 2.5, R); });
  // 支柱と皿
  layer(() => cyl(30, 36 + dip, 8, 8 - dip, E));
  layer(() => {
    ell(34, 35.5 + dip, 17, 5, E[1]);
    ell(34, 34 + dip, 17, 4.6, E);
  });
  // 薬包紙と粉
  layer(() => {
    poly([[20, 34 + dip], [31, 29 + dip], [48, 33 + dip], [36, 39 + dip]], W[4]);
    line(31, 29 + dip, 36, 39 + dip, W[2]);
  });
  layer(() => {
    poly([[26, 35 + dip], [31, 28 + dip], [34, 25 + dip], [38, 29 + dip], [43, 34 + dip], [34, 36 + dip]],
      (x, y) => x < 33 ? '#fff6e8' : '#f2c9cf');
    dot(32, 30 + dip, '#ffffff');
    dot(37, 32 + dip, '#d992a4');
    dot(29, 33 + dip, '#e6c6b4');
  }, '#b08a9a');
  // 風よけの手前の枠
  rect(12, 12, 2, 32, GL);
  rect(46, 12, 2, 32, GL);
  rect(54, 7, 1, 31, GL);
  rect(12, 12, 36, 2, GL);
  line(13, 12, 22, 6, GL2);
  line(47, 12, 54, 7, GL);
  line(12, 13, 12, 42, GL2);
  line(13, 12, 46, 12, GL2);
  rect(27, 9, 10, 2, E[2]);
  const gx = (f * 2) % 48;
  if (gx < 22) {
    line(16, 18 + gx, 19, 15 + gx, '#ffffff');
    line(42, 16 + gx, 44, 14 + gx, '#ffffff');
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
return electronic_balance_16bit;
},
function(){
const syrup_medicine_spoon_16bit = (() => {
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
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
  const SY = ['#8a1030', '#c01e48', '#ea3c62', '#ff708a', '#ffb0bc'];
  const AM = ['#3a1a10', '#62300f', '#8e4a14', '#b96a1c', '#e59a3a'];
  const lvl = Math.round(Math.sin(ph * 2) * 1);
  // 茶色の瓶（傾けて注ぐ）
  const a = -2.1;
  xf(a, 45, 19, 0, 0);
  layer(() => {
    cyl(36, 17, 19, 19, AM);
    ell(45.5, 35, 9.5, 3.5, AM);
    ell(45.5, 17.5, 9.5, 5, AM);
    cyl(41, 8, 9, 7, AM);
    rect(40, 6, 11, 3, AM[3]);
  });
  layer(() => {
    cyl(36, 21, 19, 10, W);
    ell(43, 26, 2.5, 3, SY);
    ell(48, 26, 2.5, 3, SY);
    dot(45, 22, G[2]);
    dot(46, 21, G[3]);
  }, AM[0]);
  line(38, 17, 38, 20, AM[4]);
  line(38, 32, 38, 35, AM[4]);
  home();
  // 匙の柄
  layer(() => {
    seg(34, 47, 46, 50, 2.6, 2.2, E[3]);
    seg(46, 50, 58, 58, 2.2, 3.2, E[2]);
    line(36, 46, 46, 49, E[4]);
  });
  // 目盛り付きの計量カップ匙
  layer(() => {
    poly([[9, 45], [39, 45], [37, 53], [32, 59], [16, 59], [11, 53]],
      (x) => x < 13 ? '#b8d4ec' : x < 17 ? '#ffffff' : x < 30 ? '#dceefa' : x < 35 ? '#b8d4ec' : '#8fb0d0');
    ell(24, 45, 15.5, 5.5, '#c8e0f4');
    ell(24, 45, 13.5, 4, '#7fa4c8');
  });
  // 中の薬
  poly([[12, 50 + lvl], [36, 50 + lvl], [35, 53], [31, 57], [17, 57], [13, 53]],
    (x, y) => y < 51 + lvl ? SY[3] : x < 18 ? SY[3] : x < 30 ? SY[2] : SY[1]);
  ell(24, 50 + lvl, 12, 1.8, SY[3]);
  ell(24 + Math.sin(ph * 4) * 2, 50 + lvl, 4, 1, SY[4]);
  for (let k = 0; k < 3; k++) line(31, 47 + k * 4, k === 1 ? 35 : 34, 47 + k * 4, '#3c4260');
  line(14, 48, 14, 53, '#ffffff');
  // 注ぐ薬の流れ
  layer(() => {
    const p = [[32, 27], [27, 29], [24, 33], [23, 39], [23, 49 + lvl]];
    for (let i = 1; i < p.length; i++) {
      const w = Math.sin(ph * 6 + i * 2) * 0.4;
      seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2 + w, 2 + w, SY[2]);
    }
  }, SY[0]);
  for (let k = 0; k < 3; k++) {
    const y = 30 + ((f * 2 + k * 6) % 18);
    dot(23, y, SY[4]);
    dot(23, y + 1, SY[4]);
  }
  // 艶の滴
  const d = f % 24;
  const dy = d < 12 ? 0 : (d - 12) * 0.9;
  if (d < 21) {
    layer(() => {
      ell(9.5, 48 + dy, 2.2, d < 12 ? 1.5 + d * 0.16 : 2.8, SY[2]);
      dot(9, 47 + dy, SY[4]);
    }, SY[0]);
  }
  if (f % 16 < 8) sparkle(55, 39, f % 16 < 4 ? 2 : 1, '#ffffff');
  sparkle(8, 24, (f >> 3) % 3, SY[3], SY[4]);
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
return syrup_medicine_spoon_16bit;
},
function(){
const bun_hair_16bit = (() => {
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
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const P = ["#80284f","#b8416c","#e4628a","#ff90a8","#ffc4cc"];
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
  const HR = ['#14101e', '#241c34', '#38304e', '#554c70', '#7c74a0'];
  const b = Math.sin(ph * 2);
  const squash = b * 1.1;
  // 後ろ髪
  layer(() => {
    ell(34, 37, 21, 20, HR);
    ell(16, 46, 5, 10, HR);
    ell(52, 46, 5, 10, HR);
  });
  // お団子
  const bun = (cx, m) => {
    const cy = 16 + squash * 0.9;
    layer(() => {
      ell(cx, cy, 11 + squash * 0.6, 10.5 - squash * 0.6, HR);
      for (let k = 0; k < 14; k++) {
        const a = 3.6 + k * 0.13;
        dot(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, HR[4]);
      }
      path([[cx - 3, cy + 1], [cx + 1, cy - 2], [cx + 5, cy + 1], [cx + 3, cy + 4]], HR[1]);
    });
    layer(() => {
      seg(cx - 7 * m, cy + 7 - m * 0, cx + 7 * m, cy + 9, 2, 2, R[2]);
      line(cx - 6, cy + 7, cx + 6, cy + 7, R[3]);
    });
  };
  bun(19, 1);
  bun(49, -1);
  // 顔
  layer(() => {
    ell(34, 43, 16, 15, H);
    ell(18, 44, 3, 4, H);
    ell(50, 44, 3, 4, H);
    ell(34, 58, 6, 4, H);
  });
  // 前髪
  layer(() => {
    poly([[17, 40], [19, 30], [26, 24], [42, 24], [49, 30], [51, 40], [46, 34], [43, 37], [38, 32], [34, 37], [29, 32], [24, 37], [21, 34]], HR[2]);
    ell(34, 27, 13, 4, HR[2]);
    path([[23, 30], [28, 26], [36, 25]], HR[4]);
    line(34, 27, 34, 33, HR[1]);
  });
  const blink = f % 48 >= 34 && f % 48 < 37;
  for (const x of [27, 41]) {
    if (blink) path([[x - 3, 44], [x, 46], [x + 3, 44]], K);
    else {
      ell(x, 44, 3.2, 4, K);
      rect(x - 2, 42, 2, 2, '#ffffff');
      dot(x + 1, 46, '#c8708c');
      line(x - 3, 39, x + 2, 39, HR[1]);
    }
  }
  ell(22, 50, 3, 1.8, P[3]);
  ell(46, 50, 3, 1.8, P[3]);
  path([[31, 51], [33, 53], [35, 53], [37, 51]], '#8a2c34');
  // 襟
  layer(() => {
    poly([[21, 63], [26, 58], [34, 62], [42, 58], [47, 63]], R);
    poly([[22, 63], [27, 58], [34, 62], [41, 58], [46, 63]], R[2]);
    path([[27, 59], [34, 63], [41, 59]], W[4]);
  });
  // 飾り紐の房
  const tassel = (x, m) => {
    const s = Math.sin(ph * 2 - 1.2) * 2.5 * m;
    const y = 24 + squash;
    layer(() => {
      seg(x, y, x + m * 2 + s * 0.5, y + 9, 1.3, 1.3, R[2]);
      seg(x + m * 2 + s * 0.5, y + 9, x + m * 2 + s, y + 17, 1.3, 1.3, R[3]);
      ell(x, y, 2.8, 2.8, R);
      ell(x + m * 2 + s, y + 18, 2.2, 2, Y);
      poly([[x + m * 2 + s - 2, y + 19], [x + m * 2 + s + 2, y + 19], [x + m * 2 + s + 3, y + 26], [x + m * 2 + s - 3, y + 26]], R[2]);
      line(x + m * 2 + s - 1, y + 21, x + m * 2 + s - 1, y + 25, R[4]);
    });
  };
  tassel(11, -1);
  tassel(57, 1);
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
return bun_hair_16bit;
},
function(){
const peg_solitaire_16bit = (() => {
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
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const V = ["#33204f","#52337a","#7a50a8","#a878d0","#d6aef0"];
  const BR = ["#3d2018","#5e3320","#874d28","#b27038","#d89a55"];

  function scene(f, ph) {
  // 十字の木盤
  const cross = (dy, c) => {
    poly([[24, 3 + dy], [44, 3 + dy], [47, 6 + dy], [47, 20 + dy], [61, 20 + dy], [63, 23 + dy], [63, 42 + dy],
      [60, 45 + dy], [47, 45 + dy], [47, 58 + dy], [44, 60 + dy], [24, 60 + dy], [21, 58 + dy], [21, 45 + dy],
      [8, 45 + dy], [5, 42 + dy], [5, 23 + dy], [8, 20 + dy], [21, 20 + dy], [21, 6 + dy]], c);
  };
  cross(3, (x) => x < 30 ? BR[1] : BR[0]);
  layer(() => cross(0, (x, y) => {
    const grain = (y + Math.floor(Math.sin(x * 0.23) * 2)) % 7 === 0;
    return grain ? BR[2] : x + y < 40 ? BR[4] : BR[3];
  }), BR[0]);
  const pos = (c, r) => [13 + c * 7, 11 + r * 7];
  const valid = (c, r) => (c >= 2 && c <= 4) || (r >= 2 && r <= 4);
  const jumps = [[[3, 1], [3, 3]], [[1, 2], [3, 2]], [[2, 0], [2, 2]], [[1, 4], [1, 2]]];
  const has = {};
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (!valid(c, r)) continue;
    const p = pos(c, r);
    ell(p[0], p[1] + 1, 2.8, 2.6, BR[0]);
    ell(p[0], p[1] + 2, 1.8, 1.4, BR[1]);
    has[c + ',' + r] = !(c === 3 && r === 3);
  }
  const step = Math.floor(f / 12), t = f % 12;
  for (let k = 0; k < step; k++) {
    const [a, b] = jumps[k];
    has[a] = false;
    has[b] = true;
    has[[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] = false;
  }
  const [a, b] = jumps[step];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  has[a] = false;
  if (t >= 7) has[mid] = false;
  const ramps = [R, B, G, Y, V];
  const peg = (x, y, ramp) => layer(() => {
    ell(x, y, 3.3, 3.3, ramp);
    dot(x - 1, y - 1, '#ffffff');
  });
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (has[c + ',' + r]) {
      const p = pos(c, r);
      peg(p[0], p[1] - 1, ramps[(c + r * 2) % 5]);
    }
  }
  const u = Math.max(0, Math.min(1, (t - 2) / 8));
  const p = pos(a[0], a[1]), q = pos(b[0], b[1]);
  const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
  const lift = Math.round(Math.sin(u * Math.PI) * 6);
  if (lift > 1) ell(x, y + 1, 3, 2, BR[1]);
  peg(x, y - 1 - lift, ramps[(a[0] + a[1] * 2) % 5]);
  if (t >= 7) {
    const m = pos(mid[0], mid[1]);
    const rr = t - 6;
    for (let k = 0; k < 6; k++) {
      const an = k * Math.PI / 3;
      glint(m[0] + Math.cos(an) * rr, m[1] + Math.sin(an) * rr, k & 1 ? '#ffffff' : Y[4]);
    }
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
return peg_solitaire_16bit;
},
function(){
const pet_camera_16bit = (() => {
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
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const P = ["#80284f","#b8416c","#e4628a","#ff90a8","#ffc4cc"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const turn = Math.sin(ph);
  const dx = turn * 6;
  // 台座
  layer(() => {
    ell(34, 55, 18, 6, E[2]);
    ell(34, 53, 18, 6, W);
  });
  layer(() => cyl(26, 43, 16, 9, W));
  rect(29, 55, 10, 2, D[1]);
  // 耳
  const ear = (x, m) => layer(() => {
    const X = x + dx * 0.5;
    poly([[X - 7, 20], [X + m * 3, 5], [X + 7, 18]], W[2]);
    poly([[X - 3, 17], [X + m * 2, 9], [X + 3, 15]], P[3]);
  });
  ear(21, -1);
  ear(47, 1);
  // 頭
  layer(() => ell(34, 29, 19.5, 18, W));
  layer(() => {
    ell(34 + dx, 29, 12.5 - Math.abs(turn), 11.5, D);
  }, W[0]);
  layer(() => {
    ell(34 + dx * 1.35, 29, 6.5 - Math.abs(turn), 6.5, ['#0c1430', '#182a5c', '#27479a', '#3670cc']);
    ell(34 + dx * 1.5, 29, 3, 3.2, '#0c1024');
  }, E[2]);
  rect(Math.round(31 + dx * 1.35), 25, 2, 2, '#ffffff');
  dot(37 + dx * 1.35, 32, '#9ed4ff');
  // 青い灯
  const on = f % 16 < 11;
  ell(34 + dx * 0.8, 43, 2.5, 1.8, on ? B[3] : B[1]);
  if (on) dot(33 + dx * 0.8, 42, '#ffffff');
  if (f % 16 < 6) {
    glint(34 + dx * 0.8, 49, B[4]);
    glint(30 + dx * 0.8, 47, B[3]);
    glint(38 + dx * 0.8, 47, B[3]);
  }
  // 骨形おやつ
  for (let k = 0; k < 2; k++) {
    const t = ((f + k * 24) % 48) / 24;
    if (t >= 1) continue;
    const m = k ? -1 : 1;
    const x = 34 + m * (8 + t * 18);
    const y = 50 - Math.sin(t * Math.PI) * 16 + t * 7;
    xf(t * Math.PI * 3 * m, x, y, 0, 0);
    layer(() => {
      rect(x - 3, y - 1, 7, 3, A[3]);
      for (const sx of [-3, 3]) { ell(x + sx, y - 1.5, 1.9, 1.9, A[4]); ell(x + sx, y + 1.5, 1.9, 1.9, A[3]); }
    });
    home();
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
return pet_camera_16bit;
}
]);
