window.pixelBatch("4811-16bit",[
function(){
const mannequin_torso_16bit = (() => {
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
  const P = ["#80284f","#b8416c","#e4628a","#ff90a8","#ffc4cc"];
  const BR = ["#3d2018","#5e3320","#874d28","#b27038","#d89a55"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const spin = Math.sin(ph);
  const sx = 0.86 + 0.14 * Math.cos(ph * 2);
  const X = (x) => 34 + x * sx;
  // 三脚
  layer(() => {
    seg(34, 52, 19, 62, 1.8, 1.8, D[2]);
    seg(34, 52, 49, 62, 1.8, 1.8, D[1]);
    seg(34, 52, 34 + spin * 4, 62, 1.8, 1.8, D[3]);
    cyl(32, 42, 5, 12, D);
    ell(34, 52, 4, 2.5, Y);
  });
  // 胴体
  layer(() => {
    poly([[X(-5), 9], [X(5), 9], [X(6), 15], [X(17), 19], [X(18), 25], [X(14), 31], [X(10), 37], [X(12), 43],
      [X(15), 49], [X(8), 52], [X(-8), 52], [X(-15), 49], [X(-12), 43], [X(-10), 37], [X(-14), 31], [X(-18), 25], [X(-17), 19], [X(-6), 15]],
      (x, y) => {
        const u = (x - 34) / (18 * sx);
        const i = u < -0.75 ? 2 : u < -0.3 ? 4 : u < 0.25 ? 3 : u < 0.65 ? 2 : 1;
        return A[((x + y * 2) % 7 === 0 && i > 1) ? i - 1 : i];
      });
  });
  // 縫い目
  for (let y = 16; y < 52; y++) {
    const w = y < 26 ? 1 : y < 38 ? 0.75 : 1;
    const x = X(spin * 11 * w);
    dot(x, y, A[0]);
    if (y % 3 === 0) { dot(x - 1, y, A[1]); dot(x + 1, y, A[1]); }
  }
  path([[X(-13), 30], [X(0), 33], [X(13), 30]], A[1]);
  // 首のふたと木の頭
  layer(() => {
    ell(34, 9, 6 * sx, 2.5, BR);
    cyl(32, 5, 5, 3, BR);
    ell(34.5, 4.5, 3, 2, BR);
  });
  // 黄色い巻き尺
  const sw = Math.sin(ph * 2) * 2.5;
  const tape = (pts) => layer(() => {
    for (let i = 1; i < pts.length; i++) {
      seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2, 2, (x, y) => (y % 3 === 0 ? BR[1] : x < pts[i][0] ? Y[4] : Y[3]));
    }
  }, Y[0]);
  tape([[X(-6), 14], [X(-9), 24], [X(-7) + sw * 0.5, 36], [X(-9) + sw, 47]]);
  tape([[X(6), 14], [X(9), 22], [X(6) - sw * 0.5, 32], [X(8) - sw, 41]]);
  tape([[X(-6), 14], [34, 17], [X(6), 14]]);
  rect(X(-9) + sw - 2, 47, 5, 2, E[2]);
  // 待ち針
  const pin = (a, y, ramp) => {
    const c = Math.cos(a + ph);
    if (c < -0.1) return;
    const x = X(Math.sin(a + ph) * 13);
    line(x, y, x + 3, y - 2, E[4]);
    layer(() => ell(x + 4, y - 3, 1.8, 1.8, ramp));
  };
  pin(0.8, 24, R);
  pin(-0.9, 42, B);
  pin(2.6, 31, G);
  pin(3.9, 22, P);
  pin(1.9, 45, V);
  if (f % 24 < 8) sparkle(57, 13, f % 24 < 4 ? 2 : 1, '#ffffff');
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
return mannequin_torso_16bit;
},
function(){
const butter_tea_16bit = (() => {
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
  const T = ["#14454f","#1f6b70","#2f9a92","#5cc7b2","#a6ecd4"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
  const TE = ['#8a5a44', '#b47c5c', '#d09c78', '#e4bc96', '#f4d8b4'];
  const WD = ['#3a140c', '#64240f', '#943a14', '#c05a1e', '#e68434'];
  // 高台と椀
  layer(() => poly([[23, 55], [45, 55], [48, 61], [20, 61]], (x) => WD[x < 27 ? 2 : x < 34 ? 3 : x < 43 ? 2 : 1]));
  layer(() => {
    poly([[5, 33], [63, 33], [61, 43], [55, 51], [46, 56], [22, 56], [13, 51], [7, 43]],
      (x) => WD[x < 9 ? 2 : x < 17 ? 3 : x < 21 ? 4 : x < 35 ? 3 : x < 47 ? 2 : x < 57 ? 1 : 0]);
  });
  // 模様の帯
  poly([[6, 41], [20, 45], [34, 46], [48, 45], [62, 41], [60, 46], [48, 51], [34, 52], [20, 51], [8, 46]], Y[2]);
  for (let k = 0; k < 7; k++) {
    const x = 10 + k * 8;
    const y = 47.5 + 2 - Math.pow((x - 34) / 13, 2);
    poly([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], k & 1 ? T[2] : R[2]);
    dot(x, y, Y[4]);
    dot(x + 4, y, Y[0]);
  }
  // 口縁とお茶
  layer(() => ell(34, 32, 29.5, 12, WD));
  ring(34, 32, 29.5, 12, 1.6, Y[2]);
  layer(() => {
    ell(34, 32, 25.5, 9.2, TE[1]);
    ell(34, 33, 24, 8, TE[2]);
    ell(30, 34, 17, 5.5, TE[3]);
  }, WD[0]);
  // 渦
  for (let arm = 0; arm < 2; arm++) {
    for (let k = 0; k < 36; k++) {
      const r = 3 + k * 0.52, a = k * 0.19 + arm * Math.PI - ph;
      const x = 34 + Math.cos(a) * r, y = 32.5 + Math.sin(a) * r * 0.34;
      dot(x, y, k < 16 ? Y[3] : k < 26 ? '#ffe9a8' : TE[4]);
      if (k < 20) dot(x + 1, y, k < 10 ? Y[3] : '#ffe9a8');
    }
  }
  // 溶けるバター
  const melt = Math.sin(ph);
  ell(34, 33, 10 + melt, 3.4 + melt * 0.4, Y[3]);
  layer(() => {
    const h = 5 + Math.round(melt);
    poly([[28, 33 - h], [33, 30 - h], [40, 32 - h], [35, 35 - h]], Y[4]);
    poly([[28, 33 - h], [35, 35 - h], [35, 35], [28, 33]], Y[3]);
    poly([[35, 35 - h], [40, 32 - h], [40, 32], [35, 35]], Y[2]);
    dot(31, 31 - h, '#ffffff');
    dot(32, 31 - h, '#ffffff');
  }, Y[1]);
  // 湯気
  for (let w = 0; w < 3; w++) {
    const bx = 19 + w * 15;
    const t = (f / N * 2 + w * 0.37) % 1;
    for (let k = 0; k < 10; k++) {
      const y = 19 - t * 7 - k;
      const x = bx + Math.sin(k * 0.6 - ph * 2 + w * 2) * 2.2;
      if (y > 4 && y < 19) { glint(x, y, W[4]); glint(x + 1, y, W[1]); }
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
return butter_tea_16bit;
},
function(){
const safety_mannequin_16bit = (() => {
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
  const O = ["#8a3214","#bd4f16","#ee7a1e","#ff9f32","#ffc466"];
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const P = ["#80284f","#b8416c","#e4628a","#ff90a8","#ffc4cc"];
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const th = -0.45 + 0.75 * Math.sin(ph * 2);
  const lit = f % 8 < 5;
  // 台
  layer(() => {
    ell(27, 60, 17, 3.5, D);
    rect(18, 56, 19, 4, D[3]);
  });
  // 脚
  layer(() => {
    cyl(19, 45, 8, 12, B);
    cyl(28, 45, 8, 12, B);
    rect(19, 52, 8, 2, W[3]);
    rect(28, 52, 8, 2, W[3]);
  });
  // 胴（反射ベスト）
  layer(() => {
    poly([[18, 29], [37, 29], [40, 34], [39, 47], [16, 47], [15, 34]],
      (x) => O[x < 19 ? 2 : x < 24 ? 4 : x < 33 ? 3 : x < 37 ? 2 : 1]);
    poly([[24, 29], [31, 29], [27.5, 35]], B[2]);
    const shine = (f % 16 < 4) ? '#ffffff' : Y[4];
    rect(16, 40, 24, 3, shine);
    line(20, 30, 23, 39, shine);
    line(21, 30, 24, 39, shine);
    line(35, 30, 32, 39, shine);
    line(34, 30, 31, 39, shine);
    line(27, 35, 27, 46, O[0]);
  });
  // 下がった腕
  layer(() => {
    seg(16, 33, 11, 43, 3.5, 3, B[2]);
    ell(10.5, 45, 3, 3, W);
  });
  // 頭とヘルメット
  layer(() => ell(27, 22, 10, 9, H));
  const blink = f === 15 || f === 16;
  for (const x of [23, 31]) {
    if (blink) line(x - 1, 22, x + 1, 22, K);
    else { rect(x - 1, 21, 3, 3, K); dot(x - 1, 21, '#ffffff'); }
  }
  path([[25, 27], [27, 28], [29, 27]], '#8a2c34');
  ell(19, 26, 1.8, 1.2, P[3]);
  ell(35, 26, 1.8, 1.2, P[3]);
  layer(() => {
    ell(27, 15, 13, 10, Y);
    rect(12, 18, 31, 8, null);
  });
  layer(() => {
    rect(13, 16, 29, 4, Y[2]);
    rect(13, 16, 29, 1, Y[4]);
    rect(25, 4, 5, 9, Y[3]);
    rect(25, 4, 1, 9, Y[4]);
    ell(27.5, 12, 4, 3, G);
    line(27, 10, 27, 14, W[4]);
    line(25, 12, 29, 12, W[4]);
  }, Y[0]);
  // 振る腕と誘導棒
  const hx = 40 + Math.cos(th) * 10, hy = 33 + Math.sin(th) * 10;
  const ba = th - 0.75;
  const ex = hx + Math.cos(ba) * 14, ey = hy + Math.sin(ba) * 14;
  layer(() => {
    seg(hx + Math.cos(ba) * 2, hy + Math.sin(ba) * 2, ex, ey, 3, 3, (x, y, t) => t < 0.16 ? D[2] : lit ? (t > 0.55 ? R[3] : R[4]) : R[1]);
    if (lit) seg(hx + Math.cos(ba) * 5, hy + Math.sin(ba) * 5, ex, ey, 0.9, 0.9, '#ffe0c0');
  });
  layer(() => {
    seg(38, 33, hx, hy, 3.8, 3, B[3]);
    ell(hx, hy, 3.2, 3.2, W);
  });
  if (lit) {
    for (let k = 0; k < 4; k++) {
      const a = ba - 1.6 + k * 1.05;
      glint(ex + Math.cos(a) * 5, ey + Math.sin(a) * 5, R[4]);
      glint(ex + Math.cos(a) * 6, ey + Math.sin(a) * 6, R[3]);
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
return safety_mannequin_16bit;
},
function(){
const aroma_candle_jar_16bit = (() => {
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
  const O = ["#8a3214","#bd4f16","#ee7a1e","#ff9f32","#ffc466"];
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const G = ["#144a35","#1f7040","#35994a","#62c255","#a8e57a"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const V = ["#33204f","#52337a","#7a50a8","#a878d0","#d6aef0"];
  const P = ["#80284f","#b8416c","#e4628a","#ff90a8","#ffc4cc"];
  const BR = ["#3d2018","#5e3320","#874d28","#b27038","#d89a55"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];

  function scene(f, ph) {
  const LV = ['#6e5090', '#8e6cb0', '#ac8cd0', '#c8aee6', '#e4d2f6'];
  const GL = ['#8ea6c8', '#aec4de', '#cfdeee', '#e8f0fa', '#ffffff'];
  // すりガラス瓶
  layer(() => {
    poly([[15, 29], [53, 29], [53, 56], [49, 61], [19, 61], [15, 56]],
      (x, y) => {
        const i = x < 18 ? 1 : x < 23 ? 4 : x < 28 ? 3 : x < 44 ? 2 : x < 49 ? 1 : 0;
        if (y >= 36 && y <= 57 && x > 17 && x < 51) return LV[Math.min(4, i + ((x * 3 + y * 5) % 11 === 0 ? 1 : 0))];
        return GL[i];
      });
  });
  line(19, 33, 19, 56, '#ffffff');
  line(20, 33, 20, 45, '#ffffff');
  // ラベル
  layer(() => {
    rect(22, 42, 24, 13, A[4]);
    rect(22, 42, 24, 1, A[2]);
    rect(22, 54, 24, 1, A[2]);
    line(34, 45, 34, 52, G[2]);
    path([[34, 51], [30, 48]], G[2]);
    path([[34, 51], [38, 48]], G[2]);
    for (const p of [[34, 45], [30, 47], [38, 47]]) ell(p[0], p[1], 1.6, 2.2, V[2]);
  }, A[1]);
  // 口と蝋
  layer(() => {
    ell(34, 29, 19.5, 6.5, GL[3]);
    ell(34, 29, 17, 5, GL[1]);
    ell(34, 30.5, 16, 3.8, LV[3]);
    ell(31, 30, 8, 2, LV[4]);
  }, GL[0]);
  // 乾燥花
  const flower = (x, y, ramp) => layer(() => {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.5;
      ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 1.8, 1.8, 1.6, ramp[3]);
    }
    ell(x, y, 1.4, 1.2, Y[1]);
  }, ramp[0]);
  line(19, 31, 27, 29, G[1]);
  line(42, 29, 50, 31, G[1]);
  flower(22, 30, P);
  flower(46, 31, A);
  flower(41, 33, V);
  layer(() => { ell(26, 33, 3, 1.5, G); ell(49, 28, 2.5, 1.5, G); }, G[0]);
  // 木芯と炎
  rect(33, 26, 3, 6, BR[1]);
  const fl = [0, 1, 2, 1, 0, -1, -1, 0][(f >> 1) % 8];
  const sway = Math.sin(ph * 4) * 1.2;
  layer(() => {
    poly([[34 + sway, 11 - fl], [37, 17], [39, 21], [37.5, 25], [34, 27], [30.5, 25], [29.5, 21], [31, 17]], O[3]);
    poly([[34 + sway * 0.7, 15 - fl], [37, 21], [36, 25], [34, 26], [32, 25], [31, 21]], Y[3]);
    ell(34, 23, 1.8, 3, '#fff8d8');
    dot(34, 26, B[3]);
  }, O[1]);
  // 香りの渦
  for (let s = 0; s < 2; s++) {
    const m = s ? 1 : -1;
    for (let k = 0; k < 24; k++) {
      const t = (k / 24 + f / N) % 1;
      const a = t * Math.PI * 4;
      const x = 34 + m * (11 + t * 8 + Math.cos(a) * 3.5);
      const y = 25 - t * 18 + Math.sin(a) * 2.5;
      if (y > 3) { glint(x, y, LV[3]); if (t < 0.7) glint(x + 1, y, LV[2]); }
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
return aroma_candle_jar_16bit;
},
function(){
const rubber_bands_16bit = (() => {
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
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];

  function scene(f, ph) {
  const AB = ['#7a4210', '#a86418', '#d28a26', '#eeb044', '#ffd884'];
  const band = (x, y, rx, ry, a, t) => {
    xf(a, x, y, 0, 0);
    layer(() => {
      ring(x, y, rx, ry, t || 2.2, (lx, ly) => ly < y - ry * 0.35 ? AB[4] : lx < x ? AB[3] : AB[2]);
    }, AB[0]);
    home();
  };
  // 箱の奥ふた
  layer(() => poly([[8, 28], [14, 12], [38, 12], [34, 28]], (x, y) => y < 15 ? Y[4] : Y[2]));
  // 箱の中
  layer(() => poly([[8, 29], [15, 23], [44, 23], [38, 30]], Y[0]));
  band(20, 26, 8, 3.5, 0.2);
  band(30, 25, 8, 3.5, -0.25);
  band(25, 28, 9, 3.8, 0.05);
  // 箱
  layer(() => {
    rect(7, 30, 31, 25, (x, y) => y < 32 ? Y[4] : x < 11 ? Y[4] : x > 33 ? Y[2] : Y[3]);
    poly([[38, 30], [45, 23], [45, 47], [38, 55]], Y[1]);
  });
  layer(() => {
    rect(12, 37, 21, 12, A[4]);
    ring(19, 43, 5, 4, 1.6, AB[2]);
    ring(26, 43, 5, 4, 1.6, AB[1]);
  }, Y[1]);
  // 伸びる輪ゴム
  const t = f;
  if (t < 24) {
    const u = Math.sin(t / 24 * Math.PI / 2);
    const len = 7 + u * 10;
    band(36 + len * 0.72, 27 - len * 0.2, len, Math.max(2.6, 6 - u * 3.4), -0.27, 1.9);
    layer(() => ell(36 + len * 1.45, 27 - len * 0.45, 2.4, 2.4, E));
  } else if (t < 36) {
    const u = (t - 24) / 12;
    const x = 52 - u * 3, y = 20 + u * u * 26 - Math.sin(u * Math.PI) * 10;
    band(x, y, 9 + Math.sin(u * 14) * 2.5, 6 - Math.sin(u * 14) * 2, u * 5);
    if (u < 0.5) {
      line(38, 19, 42, 22, AB[4]);
      line(60, 9, 56, 13, AB[4]);
      line(48, 6, 49, 10, AB[4]);
    }
  } else {
    const u = (t - 36) / 12;
    const y = 46 - Math.abs(Math.sin(u * Math.PI * 2)) * 10 * (1 - u) - u * 19;
    band(49 - u * 7, y, 9 - u * 2, 5.5 - u * 2, u * 1.2 - 0.3);
  }
  // こぼれた輪
  band(46, 52, 10, 5, -0.2);
  band(54, 57, 8, 4, 0.3);
  band(36, 57, 10, 4.5, 0.12);
  band(20, 58, 9, 3.8, -0.1);
  if (f % 24 < 8) sparkle(10, 33, f % 24 < 4 ? 2 : 1, '#ffffff');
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
return rubber_bands_16bit;
},
function(){
const harbor_fireworks_16bit = (() => {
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
  const O = ["#8a3214","#bd4f16","#ee7a1e","#ff9f32","#ffc466"];
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const T = ["#14454f","#1f6b70","#2f9a92","#5cc7b2","#a6ecd4"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const SKY = ['#0e1030', '#151a48', '#202a64', '#2e3c7c', '#47508e'];
  const SEA = ['#0a1636', '#12244c', '#1c3666', '#2a5088'];
  // 夜空と海のパネル
  poly([[7, 5], [61, 5], [63, 7], [63, 61], [61, 63], [7, 63], [5, 61], [5, 7]],
    (x, y) => {
      if (y < 42) return SKY[Math.min(4, Math.floor((y - 5) / 8))];
      return SEA[y < 47 ? 2 : y < 55 ? 1 : 0];
    });
  for (let k = 0; k < 16; k++) {
    const x = 8 + (k * 23) % 52, y = 8 + (k * 11) % 24;
    if ((f + k * 7) % 24 < 16) dot(x, y, k & 1 ? '#ffffff' : '#9ed4ff');
  }
  // 花火
  const bursts = [[21, 19, 14, 0, [R[4], R[3], R[2]]], [46, 16, 11, 16, [Y[4], Y[3], O[2]]], [43, 29, 9, 32, [T[4], T[3], B[3]]]];
  bursts.forEach(([cx, cy, size, off, col]) => {
    const t = (f - off + N) % N;
    if (t < 6) {
      for (let k = 0; k < 4; k++) dot(cx, cy + (6 - t) * 3 + k, k ? col[2] : col[0]);
      return;
    }
    if (t >= 36) return;
    const u = (t - 6) / 30;
    const r = size * Math.min(1, 0.25 + Math.sqrt(u) * 0.95);
    const fall = u * u * 4;
    const spokes = 16;
    for (let k = 0; k < spokes; k++) {
      const a = k * Math.PI * 2 / spokes;
      for (let j = u > 0.55 ? 3 : 0; j < 5; j++) {
        if (u > 0.8 && (j + k) % 2) continue;
        const rr = r * (0.3 + j * 0.175);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + fall;
        if (x > 6 && x < 62 && y > 6 && y < 41) dot(x, y, j === 4 ? col[0] : j > 1 ? col[1] : col[2]);
      }
    }
    if (u < 0.3) { ell(cx, cy, 2.5, 2.5, col[0]); dot(cx, cy, '#ffffff'); }
    // 水面の映り込み
    for (let k = 0; k < 7; k++) {
      const y = 45 + k * 2 + (k > 3 ? 2 : 0);
      const w = Math.max(0, Math.round(size * 0.45 * (1 - u) - k * 0.5));
      const x = cx + Math.round(Math.sin(ph * 4 + k * 2) * 2);
      if (y < 61) line(x - w, y, x + w, y, k < 3 ? col[1] : col[2]);
    }
  });
  // 対岸の街
  const hs = [5, 8, 4, 10, 6, 7, 4, 9, 5, 7, 4];
  hs.forEach((h, i) => {
    const x = 6 + i * 5.2;
    rect(x, 43 - h, 5, h, '#171230');
    for (let k = 0; k < h - 2; k += 3) {
      if ((i + k + (f >> 4)) % 4) dot(x + 1, 44 - h + k, Y[3]);
      if ((i * 3 + k) % 3) dot(x + 3, 44 - h + k, O[3]);
    }
  });
  rect(5, 43, 59, 1, '#3a3260');
  for (let k = 0; k < 9; k++) {
    const x = 9 + k * 6 + Math.round(Math.sin(ph * 3 + k));
    line(x, 45, x + 1, 45, Y[2]);
    if (k & 1) dot(x, 47, O[2]);
  }
  // 停泊する船
  const boat = (x, y, w, mast) => {
    const dy = Math.round(Math.sin(ph * 2 + x) * 0.8);
    line(x + w / 2, y - mast + dy, x + w / 2, y + dy, A[2]);
    line(x + w / 2, y - mast + dy, x + 2, y - 2 + dy, E[1]);
    line(x + w / 2, y - mast + dy, x + w - 2, y - 2 + dy, E[1]);
    line(x + w / 2 - 3, y - mast + 4 + dy, x + w / 2 + 3, y - mast + 4 + dy, A[1]);
    dot(x + w / 2, y - mast - 1 + dy, f % 24 < 12 ? R[3] : '#ffffff');
    layer(() => {
      poly([[x, y + dy], [x + w, y + dy], [x + w - 4, y + 5 + dy], [x + 3, y + 5 + dy]], D[0]);
      rect(x + 1, y + dy, w - 1, 1, E[2]);
      rect(x + 5, y - 3 + dy, 7, 3, D[2]);
      dot(x + 7, y - 2 + dy, Y[4]);
      dot(x + 10, y - 2 + dy, Y[4]);
    }, '#05061a');
  };
  boat(9, 52, 22, 21);
  boat(39, 55, 20, 18);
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
return harbor_fireworks_16bit;
},
function(){
const referee_cards_16bit = (() => {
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
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  const t = f % 48;
  const ease = (a) => Math.max(0, Math.min(1, a));
  const up = (s) => ease(s / 5) * ease((24 - s) / 5);
  const ur = up(t), uy = up((t + 24) % 48);
  const arm = (bx, hx, u, ramp, m, flash) => {
    const hy = 40 - u * 10;
    const x = hx + m * u * 2;
    // 袖と審判服
    layer(() => {
      seg(bx, 57, bx + m * 2, 50, 6, 5, D[1]);
      seg(bx + m * 2, 50, x, hy + 6, 5, 3.8, D[2]);
      line(bx - 3, 57, x - 3, hy + 9, D[4]);
    });
    layer(() => seg(x - m * 0.5, hy + 8, x, hy + 5, 4, 3.8, W[3]));
    // カード
    xf(m * (0.12 + u * 0.1), x, hy, 0, 0);
    layer(() => {
      rect(x - 7, hy - 19, 15, 20, (lx, ly) => (lx < x - 5 || ly < hy - 17) ? ramp[4] : lx > x + 5 ? ramp[1] : lx + ly < x + hy - 13 ? ramp[3] : ramp[2]);
    }, ramp[0]);
    if (flash) {
      const k = (t % 24) - 5;
      line(x - 7 + k, hy - 6, x - 1 + k, hy - 17, '#ffffff');
      line(x - 5 + k, hy - 6, x + 1 + k, hy - 17, '#ffffff');
    }
    // 指
    layer(() => ell(x, hy + 3, 5, 4.2, H));
    layer(() => {
      seg(x + m * 4, hy + 4, x + m * 3, hy - 3, 1.9, 1.7, H[3]);
    }, H[0]);
    line(x - 3, hy + 3, x + 1, hy + 3, H[1]);
    line(x - 3, hy + 5, x + 1, hy + 5, H[1]);
    home();
    if (u >= 1) {
      const r = (t % 24) < 12 ? 3 : 2;
      sparkle(x + m * 8, hy - 19, r, ramp[4], '#ffffff');
      glint(x - m * 3, hy - 23, ramp[3]);
      glint(x - m * 3, hy - 24, ramp[3]);
    }
  };
  arm(13, 18, ur, R, -1, t >= 5 && t < 12);
  arm(55, 50, uy, Y, 1, t >= 29 && t < 36);
  // 笛とひも
  const sw = Math.round(Math.sin(ph * 2) * 1.5);
  path([[25, 41], [28, 47], [32 + sw, 50]], W[2]);
  path([[43, 41], [40, 45], [36 + sw, 50]], W[2]);
  layer(() => {
    ell(32 + sw, 56, 7, 6.5, E);
    rect(32 + sw, 50, 14, 6, E[3]);
    rect(32 + sw, 50, 14, 1, E[4]);
    rect(32 + sw, 55, 14, 1, E[1]);
  });
  layer(() => ell(32 + sw, 56, 2.6, 2.6, D[1]), E[1]);
  rect(37 + sw, 50, 3, 2, D[2]);
  ring(33 + sw, 49.5, 2.8, 2.5, 1.2, Y[3]);
  if (t % 24 > 6 && t % 24 < 16) {
    for (let k = 0; k < 3; k++) {
      glint(49 + sw + (t % 3), 50 + k * 4, '#ffffff');
      glint(50 + sw + (t % 3), 50 + k * 4 + k - 1, W[1]);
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
return referee_cards_16bit;
},
function(){
const snow_cornice_16bit = (() => {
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


  function scene(f, ph) {
  const SN = ['#6c82b8', '#94aad8', '#bed2f0', '#e2eefc', '#ffffff'];
  const RK = ['#2a2440', '#433a58', '#5e5470', '#7e7290', '#a298ae'];
  // 岩の尾根
  layer(() => {
    poly([[4, 40], [16, 30], [30, 27], [37, 34], [35, 41], [41, 47], [40, 52], [48, 62], [4, 62]], RK[2]);
    poly([[4, 40], [16, 30], [14, 44], [20, 52], [12, 62], [4, 62]], RK[3]);
    poly([[25, 32], [37, 34], [35, 41], [41, 47], [40, 52], [48, 62], [31, 62], [33, 48], [26, 42]], RK[1]);
    path([[16, 30], [18, 41], [26, 49], [24, 62]], RK[0]);
    path([[20, 37], [27, 40]], RK[4]);
    path([[8, 48], [13, 52]], RK[4]);
  });
  layer(() => {
    poly([[11, 50], [18, 46], [16, 53], [21, 58], [14, 56]], SN[2]);
    poly([[30, 47], [34, 44], [34, 56]], SN[1]);
  }, RK[0]);
  // 雪庇
  layer(() => {
    poly([[4, 37], [12, 29], [20, 21], [29, 16], [39, 15], [48, 17], [56, 22], [61, 28], [62, 34], [59, 39],
      [56, 34], [50, 31], [43, 31], [38, 35], [32, 31], [24, 31], [16, 35], [9, 40], [4, 43]],
      (x, y) => {
        const top = x < 29 ? 37 - (x - 4) * 0.84 : x < 39 ? 15.5 : 15 + Math.pow((x - 39) / 7, 2) * 1.5;
        const d = y - top;
        return d < 3 ? SN[4] : d < 6 ? SN[3] : d < 11 ? SN[2] : d < 14 ? SN[1] : SN[0];
      });
  }, SN[0]);
  path([[42, 24], [50, 25], [56, 29], [59, 35]], SN[1]);
  path([[14, 33], [22, 27], [32, 24]], SN[3]);
  // つらら
  for (const [x, y, h] of [[41, 31, 5], [47, 31, 4], [35, 33, 4]]) {
    layer(() => poly([[x - 2, y], [x + 2, y], [x, y + h]], SN[3]), SN[0]);
  }
  // 落ちる雪塊
  const t = f % 48;
  if (t >= 10 && t < 38) {
    const u = (t - 10) / 28;
    const x = 58 + u * 1, y = 40 + u * u * 19;
    xf(u * 4, x, y, 0, 0);
    layer(() => poly([[x - 4, y - 2], [x, y - 4], [x + 4, y - 1], [x + 2, y + 3], [x - 3, y + 3]], (lx, ly) => ly < y ? SN[4] : SN[2]), SN[0]);
    home();
    if (u > 0.2) { glint(x - 3, y - 7, SN[3]); glint(x + 2, y - 9, SN[2]); }
  } else {
    const s = t < 10 ? t / 10 : (t - 38) / 10;
    layer(() => ell(58, 38, 2 + s * 2, 1.5 + s * 2, SN), SN[0]);
  }
  // 粉雪
  for (let k = 0; k < 34; k++) {
    const u = ((k * 0.137) + f / N * (1 + (k % 2))) % 1;
    const x = 22 + u * 42;
    const y = 13 - (k % 6) * 1.5 + u * u * 16 * ((k % 3) * 0.5 + 0.4) + Math.sin(ph * 3 + k) * 1;
    glint(x, y, k % 3 ? '#ffffff' : SN[2]);
    if (k % 4 === 0) glint(x - 1, y, SN[1]);
  }
  for (let k = 0; k < 8; k++) {
    const u = (k / 8 + f / N) % 1;
    glint(49 + Math.sin(k * 5) * 5 + u * 8, 43 + u * 17, SN[3]);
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
return snow_cornice_16bit;
},
function(){
const berimbau_16bit = (() => {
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
  const T = ["#14454f","#1f6b70","#2f9a92","#5cc7b2","#a6ecd4"];
  const A = ["#80583c","#ab8058","#d0a978","#ebcd9a","#fbeac4"];
  const H = ["#9a5648","#c77a60","#eda27e","#ffc59e","#ffe2c6"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];

  function scene(f, ph) {
  const WD = ['#4a2410', '#754016', '#a86420', '#d28c34', '#f0b860'];
  const t = f % 24;
  const hit = t < 12 ? Math.exp(-t / 4) : 0;
  const bend = 9 + hit * 2.5;
  const bx = (u) => 26 - Math.sin(u * Math.PI) * bend + u * 4;
  const by = (u) => 4 + u * 56;
  // 弦
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const vib = Math.sin(u * Math.PI) * hit * 2.2 * (f & 1 ? 1 : -1);
    pts.push([27 + u * 4 + vib, 5 + u * 54]);
  }
  path(pts, E[4]);
  // 弓
  layer(() => {
    for (let i = 0; i < 16; i++) {
      const u = i / 16, v = (i + 1) / 16;
      seg(bx(u), by(u), bx(v), by(v), 1.8 + u * 0.6, 1.8 + v * 0.6, (x, y) => (y % 9 < 2) ? WD[1] : x < bx((y - 4) / 56) ? WD[4] : WD[3]);
    }
  });
  layer(() => {
    rect(24, 3, 5, 4, R[2]);
    rect(28, 58, 5, 4, R[2]);
    rect(24, 4, 5, 1, Y[3]);
    rect(28, 59, 5, 1, Y[3]);
  });
  // ひょうたん
  layer(() => {
    ell(30, 47, 13 + hit, 12, ['#7a3c10', '#a85a16', '#d07e20', '#eca436', '#ffcf6a']);
  });
  layer(() => {
    ell(37, 48, 6, 9, A);
    ell(38, 48, 4, 7, '#3a1a10');
    ell(39, 50, 2, 4, '#1c0c10');
  });
  path([[20, 40], [24, 38], [28, 38]], '#ffe4a0');
  for (const p of [[21, 49], [24, 54], [20, 45], [28, 56]]) { dot(p[0], p[1], Y[0]); dot(p[0] + 1, p[1], Y[0]); }
  path([[25, 43], [30, 41], [37, 40]], R[2]);
  path([[25, 44], [30, 42], [37, 41]], R[1]);
  // 小石
  const push = t < 4 ? 1 : 0;
  layer(() => ell(23 + push, 31, 4, 4.5, E));
  layer(() => {
    ell(18 + push, 34, 4.5, 3.5, H);
    seg(16, 36, 10, 40, 3, 3.5, H[2]);
  });
  // 棒
  const sa = t < 12 ? Math.min(1, t / 6) : Math.max(0, Math.min(1, 1 - (t - 16) / 7));
  const tipx = 30 + sa * 9, tipy = 26 - sa * 5;
  layer(() => seg(tipx, tipy, tipx + 17, tipy - 8 - sa * 4, 1.3, 1.6, WD[3]));
  layer(() => {
    ell(tipx + 16, tipy - 8 - sa * 4, 4, 3.8, H);
    seg(tipx + 17, tipy - 7 - sa * 4, tipx + 19, tipy - 1, 2.8, 3, H[2]);
  });
  if (t < 3) sparkle(30, 27, 3 - t, Y[3], '#ffffff');
  // 音の輪
  for (let k = 0; k < 2; k++) {
    const u = ((f + k * 12) % 24) / 24;
    const r = 15 + u * 9;
    const col = k ? T[3] : T[4];
    for (let a = -0.75; a <= 0.75; a += 0.07) {
      if (u > 0.65 && Math.round(a * 14) & 1) continue;
      glint(34 + Math.cos(a) * r, 46 + Math.sin(a) * r, col);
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
return berimbau_16bit;
},
function(){
const penguin_slide_toy_16bit = (() => {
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
  const O = ["#8a3214","#bd4f16","#ee7a1e","#ff9f32","#ffc466"];
  const Y = ["#8a5412","#c2841a","#f0b42c","#ffd84e","#fff3a0"];
  const T = ["#14454f","#1f6b70","#2f9a92","#5cc7b2","#a6ecd4"];
  const B = ["#1c2a66","#27479a","#3670cc","#56a2ec","#9ed4ff"];
  const E = ["#3c4260","#646d8c","#929cb6","#c0c9da","#e9eef6"];
  const W = ["#8e93b4","#b9bfd6","#dde2ee","#f4f6fb","#ffffff"];
  const D = ["#1c1628","#2c2640","#443d5a","#625a7a","#8a83a0"];

  function scene(f, ph) {
  // 土台
  layer(() => {
    ell(34, 59, 29, 4, B);
    rect(6, 56, 57, 3, B[2]);
  });
  // 支柱
  layer(() => {
    cyl(29, 14, 5, 44, E);
    cyl(47, 25, 4, 32, E);
  });
  // 階段
  for (let k = 0; k < 8; k++) {
    const x = 6 + k * 2.2, y = 52 - k * 5;
    layer(() => {
      rect(x, y, 9, 3, Y[3]);
      rect(x, y, 9, 1, Y[4]);
      rect(x, y + 3, 9, 3, Y[1]);
    }, Y[0]);
  }
  // 滑り台
  const slide = [[25, 17], [40, 18], [55, 25], [52, 31], [38, 33], [31, 38], [36, 43], [52, 45], [56, 50], [46, 55], [13, 55]];
  const piece = (i) => layer(() => {
    const a = slide[i - 1], b = slide[i];
    seg(a[0], a[1] + 3, b[0], b[1] + 3, 3, 3, R[1]);
    seg(a[0], a[1] + 1.5, b[0], b[1] + 1.5, 2.4, 2.4, R[3]);
    line(a[0], a[1] + 3, b[0], b[1] + 3, R[4]);
  }, R[0]);
  for (let i = 1; i < slide.length; i++) piece(i);
  layer(() => {
    rect(18, 17, 10, 3, Y[3]);
    rect(31, 6, 2, 9, E[3]);
    poly([[33, 4], [43, 7], [33, 11]], f % 12 < 6 ? T[3] : T[2]);
  });
  // ペンギン
  const lens = [];
  let total = 0;
  for (let i = 1; i < slide.length; i++) {
    const d = Math.hypot(slide[i][0] - slide[i - 1][0], slide[i][1] - slide[i - 1][1]);
    lens.push(d);
    total += d;
  }
  const penguin = (x, y, m, lean) => {
    xf(lean, x, y, 0, 0);
    layer(() => {
      ell(x, y - 6, 4.6, 6, D);
      ell(x, y - 10, 4, 3.8, D);
      ell(x + m, y - 4.5, 3, 4, W);
      seg(x - m * 3, y - 7, x - m * 5, y - 3, 1.2, 1, D[2]);
    });
    rect(x + m - 1, y - 11, 2, 2, '#ffffff');
    dot(x + m * 1.2, y - 10, K);
    layer(() => {
      poly([[x + m * 3, y - 10], [x + m * 7, y - 8.5], [x + m * 3, y - 7]], O[3]);
      rect(x - 3, y - 1, 3, 2, O[3]);
      rect(x + 1, y - 1, 3, 2, O[3]);
    }, O[0]);
    home();
  };
  for (let n = 0; n < 3; n++) {
    const u = (f / N + n / 3) % 1;
    if (u < 0.42) {
      const s = u / 0.42 * 8;
      const k = Math.floor(s), q = s - k;
      const x = 11 + Math.min(7.5, s) * 2.2, y = 57 - k * 5 - Math.min(1, q * 2) * 5 - (q < 0.5 ? Math.sin(q * 2 * Math.PI) * 2 : 0);
      penguin(Math.round(x), Math.round(Math.max(18, y)), 1, (k & 1 ? 0.18 : -0.18));
    } else {
      let d = (u - 0.42) / 0.58 * total;
      let i = 0;
      while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
      const a = slide[i], b = slide[i + 1], q = Math.min(1, d / lens[i]);
      const m = b[0] >= a[0] ? 1 : -1;
      penguin(Math.round(a[0] + (b[0] - a[0]) * q), Math.round(a[1] + (b[1] - a[1]) * q + 1), m, -m * 0.3);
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
return penguin_slide_toy_16bit;
}
]);
