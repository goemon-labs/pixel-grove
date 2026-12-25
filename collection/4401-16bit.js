window.pixelBatch("4401-16bit",[
function(){
const sarauduon_crispy_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    // 白い皿
    ell(34, 48, 29, 14, "MNOPW");
    ell(34, 47, 25, 11, "NOOP");
    // 揚げ細麺
    part(() => {
      ell(34, 42, 23, 12, "ghi");
      for (let k = 0; k < 46; k++) {
        const a = k * 2.4, r = 0.35 + (k % 7) * 0.11;
        const x = 34 + Math.cos(a) * 23 * r, y = 42 + Math.sin(a) * 12 * r;
        const dx = 4 + (k % 3), dy = (k % 5) - 2;
        line(x - dx, y - dy, x, y + 1, k % 3 ? "i" : "j");
        line(x, y + 1, x + dx, y + dy, k % 4 ? "h" : "s");
      }
    });
    // とろみあん
    const d1 = Math.round(2 * Math.sin(p)), d2 = Math.round(2 * Math.sin(p + 2.2));
    part(() => {
      ell(34, 36, 17, 9, "rsth");
      ell(24, 40, 7, 5, "rst");
      ell(44, 40, 8, 5, "rst");
      cap(20, 41, 19, 47 + d1, 2.5, 1.8, "rsth");
      cap(46, 42, 47, 49 + d2, 2.6, 1.9, "rsth");
      cap(34, 43, 33, 48 - d1, 2.2, 1.6, "rst");
    }, "q");
    // 白菜
    part(() => { poly([[19, 36], [23, 30], [28, 32], [26, 38], [21, 39]], "wxyoo"); line(21, 37, 26, 32, "o"); });
    part(() => { poly([[34, 27], [41, 27], [42, 33], [36, 33]], "wxyoo"); line(37, 32, 39, 28, "o"); });
    part(() => { poly([[30, 43], [36, 41], [39, 44], [33, 46]], "wxyo"); });
    // 人参
    part(() => { poly([[26, 28], [31, 26], [33, 30], [28, 31]], "cdef"); });
    part(() => { poly([[36, 37], [41, 35], [42, 40], [37, 41]], "cdef"); });
    part(() => { poly([[20, 44], [25, 43], [26, 46], [21, 47]], "cdef"); });
    // 海老（丸まった身と尾）
    for (const [x, y, m] of [[29, 36, 1], [45, 39, -1]]) {
      part(() => {
        const at = a => [x + Math.cos(a) * 5.4 * m, y + Math.sin(a) * 5];
        const arc = [];
        for (let k = 0; k <= 12; k++) arc.push(at(2 + k * 0.33));
        tube(arc, 3, 1.3, "4589");
        for (const a of [2.6, 3.4, 4.2, 5]) line(x + Math.cos(a) * 3 * m, y + Math.sin(a) * 2.7, x + Math.cos(a) * 8 * m, y + Math.sin(a) * 7.4, "4", "4589");
        const [tx, ty] = at(5.9);
        poly([[tx - m, ty], [tx + 5 * m, ty + 2], [tx + 2 * m, ty + 3], [tx + 2 * m, ty + 7], [tx - m, ty + 3]], "234");
      });
    }
    // 艶
    const t = Math.floor(f / 8) % 6;
    const gl = [[27, 33], [39, 35], [46, 39], [20, 43], [34, 31], [30, 37]][t];
    spark(gl[0], gl[1], f % 8 < 4 ? 2 : 1);
    glint(25, 37, "W"); glint(26, 37, "W"); glint(41, 39, "W");
    steam(23, 26, f, 0, 12);
    steam(34, 22, f, 8, 10);
    steam(47, 27, f, 16, 12);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return sarauduon_crispy_16bit;
},
function(){
const taimeshi_pot_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    const lift = Math.round(2.4 * Math.sin(p * 2));
    // 土鍋
    part(() => {
      ell(9, 45, 4, 3.5, "pqrs"); ell(59, 45, 4, 3.5, "pqrs");
    });
    part(() => {
      poly([[9, 42], [59, 42], [56, 55], [49, 61], [19, 61], [12, 55]], "pqrrs");
      for (let x = 15; x < 55; x += 6) line(x, 53, x + 2, 56, "m", "pqrs");
      line(14, 50, 54, 50, "l", "pqrs");
      box(22, 61, 6, 2, "q"); box(40, 61, 6, 2, "q");
    });
    part(() => { ell(34, 42, 27, 9, "pqrst"); });
    part(() => {
      ell(34, 41, 23, 7, "lmnoW");
      for (let k = 0; k < 30; k++) {
        const x = 14 + (k * 17) % 40, y = 38 + (k * 5) % 9;
        line(x, y, x + 1, y, k % 2 ? "W" : "m", "mnoW");
      }
    });
    // 鯛
    part(() => {
      poly([[47, 36], [58, 28], [55, 37], [59, 44], [48, 41]], "2345");
      line(50, 37, 55, 32, "5"); line(50, 39, 56, 41, "1");
    });
    part(() => { poly([[24, 33], [33, 25], [42, 28], [46, 34]], "2345"); for (let x = 29; x < 43; x += 3) line(x, 32, x + 2, 27, "1", "2345"); });
    part(() => {
      tube(bez([15, 40], [22, 29], [39, 29], [51, 39], 12), 5.5, 3, "2345");
      ell(28, 37, 13, 6.5, "23458");
      ell(27, 41, 11, 3, "789");
      for (const x of [30, 36, 42]) { line(x, 33, x + 3, 39, "r"); line(x + 1, 33, x + 4, 39, "q"); }
      for (let y = 32; y < 42; y += 3) for (let x = 25; x < 47; x += 4) px(x + (y % 2), y, "8");
      line(23, 33, 24, 41, "1");
      ell(18, 36, 2.6, 2.6, "W"); box(17, 35, 2, 3, "K"); px(17, 35, "W");
      line(13, 41, 18, 42, "1");
      poly([[27, 39], [33, 40], [30, 44]], "345");
    });
    // 三つ葉
    for (const [x, y] of [[20, 45], [44, 45]]) {
      part(() => {
        ell(x - 2.5, y, 2.8, 2, "vwxy"); ell(x + 2.5, y, 2.8, 2, "vwxy"); ell(x, y - 2.5, 2, 2.6, "vwxy");
        line(x, y, x + 1, y + 3, "v");
      });
    }
    // 持ち上がる蓋
    const y = 16.5 + lift;
    part(() => {
      poly([[16, y + 2], [20, y - 4], [28, y - 7], [40, y - 7], [48, y - 4], [52, y + 2]], "pqrst");
      ell(34, y + 2, 19, 3, "pqrs");
      line(21, y - 2, 47, y - 2, "m", "pqrst");
      for (let x = 24; x < 46; x += 6) box(x, y - 1, 2, 2, "m", "pqrst");
      ell(34, y - 8, 5, 2.5, "qrst");
    });
    steam(12, 34, f, 0, 14);
    steam(56, 26, f, 12, 12);
    steam(21, 29, f, 6, 6);
    steam(46, 26, f, 18, 5);
    if (f % 12 < 6) spark(40, 39, 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return taimeshi_pot_16bit;
},
function(){
const chinsuko_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    // 紺の布
    part(() => {
      poly([[5, 49], [28, 38], [63, 47], [42, 61]], "!$%&");
      line(12, 49, 40, 58, "%"); line(27, 41, 55, 48, "&");
      for (let k = 0; k < 7; k++) { px(13 + k * 7, 49 + (k % 3) * 2 - 1, "D"); px(14 + k * 7, 49 + (k % 3) * 2 - 1, "D"); }
      line(8, 49, 41, 59, "C"); line(60, 47, 42, 59, "B");
    });
    function cookie(x0, y0, x1, y1) {
      const n = 5, dx = x1 - x0, dy = y1 - y0;
      for (let k = 0; k <= n; k++) {
        const x = x0 + dx * k / n, y = y0 + dy * k / n;
        ell(x, y - 4, 2.7, 2.4, "ghim");
        ell(x, y + 4, 2.7, 2.4, "gshi");
      }
      cap(x0, y0, x1, y1, 4, 4, "hhimn");
      for (let k = 1; k < n; k += 1) {
        const x = x0 + dx * k / n, y = y0 + dy * k / n;
        px(x, y, "g"); px(x, y - 1, "n");
      }
      line(x0, y0 + 3, x1, y1 + 3, "g", "ghim");
    }
    part(() => cookie(14, 43, 37, 35));
    part(() => cookie(31, 35, 54, 44));
    part(() => cookie(20, 31, 43, 27));
    // 割れる一本
    const t = f < 16 ? 0 : f < 22 ? (f - 16) / 2 : f < 36 ? 3 : (48 - f) / 4;
    const s = Math.round(t), lift = Math.round(Math.sin(Math.min(1, t / 3) * Math.PI) * 1.5);
    part(() => cookie(19 - s, 51 - s - lift, 30 - s, 50 - lift));
    part(() => cookie(36 + s, 50 - lift, 47 + s, 48 + s - lift));
    if (s === 0) { line(33, 45, 32, 49, "s"); line(32, 49, 34, 53, "s"); }
    if (f >= 16 && f < 38) {
      const a = (f - 16) / 22;
      for (let k = 0; k < 16; k++) {
        const an = k * 2.4, r = 3 + a * (7 + k % 5 * 2);
        const x = 33 + Math.cos(an) * r, y = 47 + Math.sin(an) * r * 0.8 - a * 6 + a * a * 9;
        if (a < 0.75 || k % 2) { glint(x, y, k % 3 ? "m" : "h"); if (k % 4 === 0) glint(x + 1, y, "g"); }
      }
    }
    if (f >= 2 && f < 14) spark(26, 27, f < 8 ? 2 : 1);
    if (f >= 38) spark(48, 40, f < 43 ? 2 : 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return chinsuko_16bit;
},
function(){
const karinto_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    function stick(x0, y0, x1, y1, hot) {
      part(() => {
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        tube([[x0, y0], [mx + 1, my - 0.8], [x1, y1]], 3.3, 3, "pqrs");
        ell(x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3 + 1, 2.6, 2.6, "pqr");
        ell(x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.72 - 1, 2.4, 2.4, "qrst");
        line(x0 + (x1 - x0) * 0.15, y0 + (y1 - y0) * 0.15 - 1, x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5 - 2, hot ? "m" : "t", "pqrst");
        if (hot) line(mx + 2, my - 1, x1, y1 - 1, "o", "pqrst");
      });
    }
    ell(30, 40, 24, 8, "pqr");
    const list = [[17, 35, 28, 27], [28, 25, 40, 32], [42, 28, 49, 39], [12, 40, 23, 35], [22, 30, 36, 38], [34, 25, 27, 37], [37, 38, 50, 34], [23, 22, 33, 28], [14, 37, 30, 42], [30, 42, 45, 40], [38, 30, 34, 42]];
    const hot = Math.floor(f / 4) % 12;
    list.forEach((s, i) => stick(s[0], s[1], s[2], s[3], (i * 5) % 12 === hot));
    // 木の器
    part(() => {
      poly([[5, 40], [15, 45], [30, 47], [45, 45], [55, 40], [52, 51], [43, 59], [17, 59], [8, 51]], "qrstt");
      line(8, 47, 20, 52, "q"); line(20, 52, 44, 52, "q"); line(44, 52, 53, 45, "q");
      line(12, 55, 30, 56, "q"); line(33, 49, 46, 49, "t");
      line(10, 44, 24, 48, "e"); line(24, 49, 36, 49, "t");
      box(19, 60, 23, 2, "r");
    });
    part(() => { tube(bez([5, 40], [14, 48], [46, 48], [55, 40], 14), 1.8, 1.8, "rsted"); });
    // 転がる一本
    const q = (1 - Math.cos(p)) / 2;
    const cx = 54 - Math.round(q * 4), cy = 55, a = 1.25 - q * 2.5;
    stick(cx - Math.cos(a) * 6, cy - Math.sin(a) * 6, cx + Math.cos(a) * 6, cy + Math.sin(a) * 4);
    const gl = [[23, 30], [40, 27], [46, 36], [30, 34]][Math.floor(f / 12)];
    if (f % 12 < 8) spark(gl[0], gl[1], f % 12 < 4 ? 2 : 1);
    if (f % 24 < 6) spark(cx - 2, cy - 4, 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return karinto_16bit;
},
function(){
const sweet_chestnut_kinton_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    // 黒漆の皿
    ell(34, 51, 29, 10, "QRSTU");
    ell(34, 49, 26, 7, "RRS");
    line(12, 56, 28, 60, "g"); line(28, 60, 46, 59, "h");
    function kinton(x, y, ph) {
      const t = (f + 48 - ph) % 48;
      const h = t < 10 ? Math.round(Math.sin(t / 10 * Math.PI) * 5) : 0;
      const sq = t === 10 || t === 11 ? 1 : 0;
      const by = y - h + sq;
      part(() => {
        ell(x, by, 11 + sq, 9 - sq, "ghijn");
        poly([[x - 7, by - 6 + sq], [x - 1, by - 11 + sq], [x + 1, by - 14 + sq], [x + 3, by - 10 + sq], [x + 7, by - 6 + sq]], "hijn");
        for (const [ex, ey] of [[-9, 2], [-5, 7], [2, 8], [8, 4]]) {
          const pts = bez([x + 1, by - 11 + sq], [x + ex * 0.2, by - 8], [x + ex, by - 4], [x + ex, by + ey], 8);
          for (let k = 1; k < pts.length - 1; k++) { px(pts[k][0], pts[k][1], "g"); px(pts[k][0] + 1, pts[k][1], "j"); }
        }
        px(x + 1, by - 13 + sq, "n");
      });
    }
    kinton(29, 33, 0);
    kinton(18, 46, 16);
    kinton(40, 47, 32);
    // 生栗
    part(() => {
      poly([[48, 46], [54, 38], [56, 36], [58, 39], [63, 46], [62, 52], [56, 55], [50, 52]], "pqrst");
      ell(56, 46, 7.5, 7.5, "pqrst");
      ell(56, 52, 6, 3, "klmn", "pqrst");
      line(52, 42, 54, 40, "e");
      px(56, 36, "m");
    });
    // 金粉
    const spots = [[10, 24], [48, 20], [40, 30], [12, 39], [53, 29], [20, 18]];
    spots.forEach((s, i) => {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(s[0], s[1], t < 3 || t > 5 ? 1 : 2, "h");
      else if (t < 14) glint(s[0], s[1] + (t - 8), "h");
    });
    glint(26, 31, "i"); glint(36, 45, "i"); glint(15, 43, "W"); glint(32, 27, "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return sweet_chestnut_kinton_16bit;
},
function(){
const jalebi_sweet_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    ell(34, 50, 28, 11.5, "MNOPW");
    ell(34, 49, 25, 9, "NOOP");
    ell(34, 52, 17, 5, "cd");
    function coil(cx, cy, r, turn, ph) {
      const pts = [];
      for (let k = 0; k <= 44; k++) {
        const t = k / 44, a = turn + t * TAU * 2.25, rr = 1 + t * (r - 1);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75]);
      }
      part(() => {
        tube(pts, 2.2, 2.5, "abcde");
        // 渦を巡る艶
        const h = Math.floor(((f + ph) % 24) / 24 * 44);
        for (let k = 0; k < 6; k++) {
          const q = pts[Math.min(44, h + k)];
          px(q[0], q[1] - 1, k > 1 && k < 4 ? "j" : "e");
        }
        for (let k = 6; k < 44; k += 9) px(pts[k][0], pts[k][1] - 1, "e");
      });
    }
    coil(23, 31, 13, 0.4, 0);
    coil(45, 33, 13, 2.6, 8);
    coil(33, 45, 14, 4.4, 16);
    // 蜜の滴
    for (const [x, y, off] of [[12, 34, 0], [55, 38, 12], [24, 54, 6]]) {
      const t = (f + off) % 24;
      part(() => {
        const len = t < 14 ? t / 3 : 1;
        cap(x, y, x, y + len, 1.2, t < 14 ? 1.7 : 0.8, "bcde");
        px(x, y + len - 1, "e");
      }, null);
      if (t >= 14 && t < 22) {
        const d = t - 14, yy = y + 6 + d * d * 0.22;
        if (yy < 61) { glint(x, yy, "e"); glint(x, yy + 1, "d"); glint(x - 1, yy + 1, "d"); glint(x + 1, yy + 1, "c"); glint(x, yy + 2, "c"); }
      }
    }
    if (f % 16 < 8) {
      const s = [[18, 22], [52, 26], [40, 40]][Math.floor(f / 16)];
      spark(s[0], s[1], f % 16 < 4 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return jalebi_sweet_16bit;
},
function(){
const tres_tamales_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    const bob = Math.round(Math.sin(p));
    // 敷いた皮
    part(() => {
      poly([[4, 50], [18, 43], [42, 41], [64, 49], [52, 58], [24, 61]], "uvwx");
      line(8, 50, 60, 50, "x", "uvwx"); line(14, 54, 50, 57, "u", "uvwx"); line(16, 47, 44, 44, "u", "uvwx");
    });
    // 結んだ一個
    part(() => {
      poly([[8, 21], [14, 25], [14, 37], [7, 42], [6, 36], [9, 31], [5, 26]], "klmn");
      poly([[52, 22], [46, 26], [46, 38], [53, 43], [54, 36], [51, 31], [55, 27]], "klmn");
    });
    part(() => {
      poly([[13, 25], [20, 21], [40, 21], [47, 26], [47, 37], [40, 42], [20, 42], [13, 37]], "klmnn");
      for (const y of [25, 29, 34, 38]) line(14, y, 46, y + 1, "l", "klmn");
      line(17, 23, 43, 23, "o", "klmno");
      line(16, 41, 42, 40, "k", "klmn");
    });
    part(() => {
      for (const x of [16, 44]) {
        line(x, 22, x - 1, 41, "r"); line(x + 1, 22, x, 41, "t");
      }
      line(16, 22, 12, 18, "s"); line(16, 22, 19, 17, "s");
      line(44, 22, 41, 17, "s"); line(44, 22, 48, 18, "s");
    });
    // 開いた一個
    part(() => {
      poly([[18, 46], [28, 36], [48, 33], [63, 39], [58, 52], [44, 60], [27, 57]], "klmnn");
      for (const [x, y] of [[30, 57], [44, 58], [56, 50]]) line(40, 47, x, y, "l", "klmn");
      line(22, 45, 34, 38, "o", "klmno");
    });
    part(() => {
      ell(41, 45, 15, 9, "ghij");
      cap(29, 49, 52, 41, 5, 5, "ghij");
      for (let k = 0; k < 14; k++) px(29 + (k * 11) % 25, 41 + (k * 7) % 11, k % 2 ? "g" : "j");
    });
    part(() => {
      ell(42, 43, 8, 4.5, "1234");
      ell(36, 45, 4, 3, "234"); ell(48, 41, 4, 3, "234");
      box(38, 42, 2, 2, "5"); box(45, 43, 2, 2, "d"); box(42, 40, 2, 1, "x"); box(35, 46, 2, 1, "x"); px(49, 40, "e");
    });
    part(() => { poly([[17, 46], [27, 50], [34, 58], [23, 57]], "lmno"); line(19, 47, 30, 56, "l"); });
    glint(34, 40 + bob, "W"); glint(33, 41 + bob, "j");
    steam(30, 17, f, 0, 9);
    steam(41, 30, f, 8, 14);
    steam(52, 33, f, 16, 14);
    if (f % 24 < 8) spark(47, 45, f % 24 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return tres_tamales_16bit;
},
function(){
const khachapuri_boat_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    const jig = Math.sin(p * 4) * (f < 24 ? 1 : 0.4);
    // 舟形の生地
    part(() => {
      poly([[6, 33], [11, 36], [18, 27], [34, 23], [50, 27], [57, 36], [62, 33], [59, 43], [50, 54], [34, 59], [18, 54], [9, 43]], "abcde");
      ell(8, 35, 2.8, 2.8, "rsde"); ell(60, 35, 2.8, 2.8, "rsde");
    });
    part(() => {
      tube(bez([10, 37], [20, 20], [48, 20], [58, 37], 16), 3.4, 3.4, "bcdem");
      tube(bez([10, 38], [19, 60], [49, 60], [58, 38], 16), 4.2, 4.2, "abcde");
      for (const [x, y] of [[20, 53], [34, 56], [47, 53], [24, 27], [43, 27]]) line(x, y, x + 3, y - 1, "r", "abcdem");
      for (const [x, y] of [[14, 30], [30, 24], [52, 33], [28, 55], [41, 54]]) { px(x, y, "j"); px(x + 1, y, "e"); }
    });
    // 溶けたチーズ
    part(() => {
      poly([[11, 39], [19, 32], [34, 28], [49, 32], [57, 39], [49, 48], [34, 52], [19, 48]], "hjnoo");
      for (const [x, y] of [[20, 40], [27, 46], [45, 45], [49, 37]]) line(x, y, x + 3, y + 1, "i");
    }, "s");
    // チーズの泡
    for (const [x, y, off] of [[18, 40, 0], [48, 41, 9], [24, 46, 17], [44, 34, 5], [40, 48, 13]]) {
      const t = (f + off) % 24;
      if (t < 16) {
        const r = 1 + Math.floor(t / 6);
        ell(x, y, r + 0.3, r, "ijoo");
        line(x - r + 1, y + r, x + r - 1, y + r, "h"); px(x - (r > 1 ? 1 : 0), y - (r > 1 ? 1 : 0), "W");
      } else if (t < 19) { px(x - 2, y, "h"); px(x + 2, y, "h"); px(x, y - 2, "W"); }
    }
    // 卵黄
    part(() => { ell(34, 39 - jig * 0.5, 9.5 + jig, 7.5 - jig, "bcdfi"); }, "h");
    ell(30.5 + jig * 0.5, 36, 2.2, 1.6, "j"); px(30, 35, "W"); px(31, 35, "W");
    // バター
    const by = Math.round(Math.sin(p * 2) * 0.6);
    part(() => {
      poly([[42, 37 + by], [50, 35 + by], [53, 39 + by], [45, 41 + by]], "j");
      poly([[42, 37 + by], [45, 41 + by], [45, 45 + by], [42, 42 + by]], "h");
      poly([[45, 41 + by], [53, 39 + by], [53, 43 + by], [45, 45 + by]], "i");
    }, "g");
    for (const [x, y] of [[22, 36], [29, 48], [39, 32]]) { px(x, y, "w"); px(x + 1, y + 1, "x"); }
    steam(21, 24, f, 0, 10);
    steam(35, 20, f, 9, 9);
    steam(49, 24, f, 17, 10);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return khachapuri_boat_16bit;
},
function(){
const semla_bun_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    const lift = Math.round(2 * Math.sin(p));
    const wob = Math.round(Math.sin(p * 2 + 1));
    // 下のパン
    part(() => {
      ell(34, 49, 25, 12, "pqrst");
      poly([[9, 43], [59, 43], [57, 52], [47, 59], [21, 59], [11, 52]], "rstde");
      ell(34, 43, 25, 5, "mnoo");
      for (let x = 15; x < 56; x += 5) px(x, 43 + (x % 3) - 1, "l");
      line(15, 53, 22, 57, "e", "rstde");
    });
    // 木の実餡
    part(() => {
      ell(34, 43, 22, 4.5, "rstl");
      for (let x = 15; x < 55; x += 4) { px(x, 43 + (x % 5) - 2, "m"); px(x + 1, 45, "q"); }
    }, "q");
    // 白いクリーム
    part(() => { for (const x of [16, 25, 34, 43, 52]) ell(x + (x === 34 ? 0 : wob * (x < 34 ? -0.5 : 0.5)), 39, 6.5, 5.5, "NOPWW"); });
    part(() => { for (const x of [22, 34, 46]) ell(x + wob * 0.6, 34, 7, 5.5, "NOPWW"); });
    part(() => { ell(34 + wob, 30, 9, 5, "NOPWW"); line(30 + wob, 31, 36 + wob, 28, "O"); });
    // 浮いた蓋
    const y = 17 + lift;
    part(() => {
      poly([[15, y + 5], [18, y - 2], [25, y - 7], [34, y - 8], [43, y - 7], [50, y - 2], [53, y + 5], [45, y + 7], [34, y + 8], [23, y + 7]], "qrstt");
      ell(34, y, 18, 7, "rstde");
      line(17, y + 5, 51, y + 5, "n", "qrstde");
      // 粉糖
      for (let k = 0; k < 40; k++) {
        const x = 22 + (k * 13) % 25, yy = y - 6 + (k * 7) % 6;
        px(x, yy, k % 3 ? "P" : "W");
      }
      ell(33, y - 5, 9, 2.5, "OPW");
    });
    for (let k = 0; k < 14; k++) {
      const t = ((f + k * 7) % 24) / 24;
      const x = 9 + (k * 17) % 50 + Math.sin(t * TAU + k) * 1.5;
      const yy = y + 2 + t * 20;
      if (x < 15 || x > 53 || t < 0.3) { glint(x, yy, k % 2 ? "O" : "N"); if (k % 4 === 0) glint(x + 1, yy, "N"); }
    }
    if (f % 24 < 8) spark(f < 24 ? 14 : 54, 30, f % 24 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return semla_bun_16bit;
},
function(){
const halo_halo_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const HEX = ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ");
  const rgb = {};
  for (const h of HEX) {
    const n = parseInt(h.slice(1), 16);
    rgb[h[0]] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  let layer = new Array(S * S).fill("");
  const post = [];

  // 左上からの光で色段階を選ぶ（ramp は暗→明）
  function tone(ramp, u, w) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const d = u * u + w * w;
    const v = -0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0);
    const k = Math.floor(v * n + 0.3);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, w = (y - cy) / ry;
      return u * u + w * w > 1.04 ? null : tone(ramp, u, w);
    }, over);
  }
  // 太さが変化する曲がった筒（首・尾・手足など）
  function tube(pts, r0, r1, ramp, over) {
    const m = pts.length - 1, R = Math.max(r0, r1) + 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 1.08, u = 0, w = 0;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * (k + t) / m;
        const ox = (x - p[0] - t * dx) / r, oy = (y - p[1] - t * dy) / r;
        const d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; }
      }
      return best < 1.08 ? tone(ramp, u, w) : null;
    }, over);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, over) {
    tube([[x0, y0], [x1, y1]], r0, r1, ramp, over);
  }
  function poly(p, ramp, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sy = y + 0.01, sx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(ramp, (x - mx) / hw * 0.7, (y - my) / hh * 0.7) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (over && (x < 0 || y < 0 || x >= S || y >= S || !g[y * S + x] || over.indexOf(g[y * S + x]) < 0)) continue;
      px(x, y, c);
    }
  }
  function bez(a, b, c, d, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, edge = "K") {
    const base = g;
    g = layer; g.fill("");
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) g[i] = layer[i];
        else if (edge && g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = edge;
      }
    }
  }
  // 輪郭線の後に載せる粒（湯気・きらめきなど）
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "i") {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    for (let k = 0; k < len; k++) {
      const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
      glint(sx, by - k, k < 2 || k > len - 3 ? "N" : "O");
      if (k > 1 && k < len - 2) glint(sx + 1, by - k, "N");
    }
  }
  function eye(x, y, shut) {
    if (shut) { box(x - 1, y + 1, 4, 1, "K"); return; }
    box(x, y, 2, 3, "K");
    px(x, y, "W");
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

  function scene(f, p) {
    const melt = f % 48;
    // ガラス器
    part(() => {
      poly([[16, 25], [52, 25], [47, 53], [42, 56], [26, 56], [21, 53]], "DEPP");
    });
    ell(34, 60, 13, 3, "CDEP");
    box(31, 55, 6, 5, "D"); box(32, 55, 2, 5, "E");
    // 層
    part(() => {
      poly([[20, 43], [48, 43], [46, 52], [41, 55], [27, 55], [22, 52]], "r");
      for (let k = 0; k < 18; k++) {
        const x = 24 + (k % 6) * 4 + (k / 6 | 0) % 2 * 2, y = 46 + (k / 6 | 0) * 3;
        ell(x, y, 2, 1.6, ["1234", "gij", "vxy"][k % 3]);
      }
    }, null);
    poly([[19, 37], [49, 37], [48, 43], [20, 43]], "GHI");
    for (let k = 0; k < 6; k++) {
      const x = 21 + k * 5;
      box(x, 38 + k % 2, 4, 4, k % 3 === 0 ? "d" : k % 3 === 1 ? "x" : "i");
      box(x, 38 + k % 2, 2, 1, "o");
    }
    poly([[17, 27], [51, 27], [49, 37], [19, 37]], "OPW");
    for (let k = 0; k < 22; k++) px(20 + (k * 11) % 29, 29 + (k * 5) % 8, k % 2 ? "E" : "W");
    line(20, 36, 48, 36, "N");
    // ガラスの反射と縁
    line(20, 29, 24, 51, "W", "ODEPHIrGNox"); line(21, 29, 25, 51, "E", "ODEPHIrGN");
    line(47, 29, 44, 50, "E", "OPWHIr");
    part(() => { box(15, 24, 39, 2, "E"); box(17, 24, 12, 1, "W"); });
    // 匙
    part(() => {
      cap(47, 23, 56, 10, 1.6, 1.6, "MNOPW");
      ell(57, 10, 3.5, 4.5, "MNOPW");
    });
    // 氷の山と芋アイス
    part(() => {
      ell(34, 23, 17, 5, "NOPWW");
      ell(22, 22, 5, 4, "OPWW"); ell(47, 22, 5, 4, "OPWW");
    });
    part(() => {
      ell(32, 15, 11, 9, "FGHIJ");
      ell(32, 21, 12.5, 3.5, "GHI");
      for (let x = 22; x < 44; x += 4) ell(x, 22 + (x % 3) * 0.5, 2.2, 1.8, "GHI");
      for (let k = 0; k < 8; k++) px(26 + (k * 7) % 14, 10 + (k * 5) % 9, "J");
    });
    // とろける滴
    const d = melt < 36 ? melt / 6 : 6;
    part(() => {
      cap(24, 21, 23, 24 + d * 0.5, 1.6, 1.1, "GHIJ");
      cap(39, 22, 40, 24 + d, 1.4, 1.2, "GHIJ");
    }, null);
    if (melt >= 36) { const y = 31 + (melt - 36) * 1.1; glint(40, y, "I"); glint(40, y + 1, "H"); }
    part(() => { ell(44, 19, 5, 3.5, "ghij"); });
    px(28, 11, "W"); px(27, 12, "W"); px(29, 10, "J");
    if (f % 24 < 8) spark(f < 24 ? 14 : 54, f < 24 ? 16 : 32, f % 24 < 4 ? 2 : 1, "E");
    if (f % 12 < 6) glint(46, 32, "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return halo_halo_16bit;
}
]);
