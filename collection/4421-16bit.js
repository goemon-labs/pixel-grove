window.pixelBatch("4421-16bit",[
function(){
const ukai_fisher_16bit = (() => {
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
    const flame = Math.floor(f / 2) % 4;
    const nk = Math.round(Math.sin(p * 2) * 3);
    const bob = f % 24 < 12 ? 0 : 1;
    // かがり火の柱と籠
    part(() => {
      cap(54, 27, 55, 60, 1.4, 1.4, "pqrs"); cap(54, 52, 50, 61, 1, 1, "pqr"); cap(54, 52, 61, 61, 1, 1, "pqr");
    });
    const sw = [0, 2, -1, 1][flame], up = [0, 2, 1, 3][flame];
    part(() => {
      poly([[47, 23], [48, 15], [51, 18], [53 + sw, 6 + up], [56, 15], [60, 11 + (3 - up)], [60, 23]], "cde");
      poly([[49, 23], [51, 18], [53 + sw, 12 + up], [56, 19], [58, 17], [58, 23]], "ghij");
      ell(54, 22, 3, 3, "j");
    });
    part(() => {
      poly([[46, 23], [62, 23], [59, 31], [49, 31]], "LMN");
      for (let x = 49; x < 63; x += 4) line(x, 24, x + 1, 30, "Q");
      box(46, 23, 17, 2, "M");
    });
    for (const [x, o] of [[49, 0], [57, 8], [52, 16]]) {
      const t = (f + o) % 24;
      if (t < 16) glint(x + Math.sin(t * 0.6) * 2, 12 - t * 0.5, t < 8 ? "i" : "d");
    }
    // 脚
    part(() => {
      cap(24, 48, 22, 58, 3.4, 2.6, "QRST"); cap(36, 48, 38, 58, 3.4, 2.6, "QRST");
      cap(22, 59, 19, 60, 2.2, 2, "klm"); cap(38, 59, 41, 60, 2.2, 2, "klm");
    });
    // 黒装束
    part(() => {
      poly([[20, 30 + bob], [40, 30 + bob], [42, 48], [18, 48]], "QRSTU");
      line(30, 30 + bob, 24, 40, "U"); line(30, 30 + bob, 36, 40, "U");
      line(20, 42, 40, 42, "&"); box(19, 41, 22, 2, "%");
    });
    // 腰みの
    part(() => {
      const s = Math.round(Math.sin(p * 2));
      poly([[19, 43], [41, 43], [45 + s, 54], [41 + s, 51], [38 + s, 55], [34 + s, 51], [30 + s, 55], [26 + s, 51], [22 + s, 55], [19 + s, 51], [15 + s, 54]], "ghij");
      for (let x = 20; x < 42; x += 3) line(x, 45, x + s + (x - 30) * 0.2, 52, "f", "ghij");
      line(19, 43, 41, 43, "r");
    });
    // 腕
    part(() => { cap(22, 33 + bob, 14, 40, 3.8, 3, "RSTU"); ell(13, 41, 2.8, 2.8, "XYZ0"); });
    part(() => { cap(38, 33 + bob, 46, 38, 3.8, 3, "RSTU"); ell(46, 39, 2.8, 2.8, "XYZ0"); });
    // 頭と頭巾
    const y = bob;
    part(() => {
      ell(30, 19 + y, 11, 11, "XYZ0");
    });
    part(() => {
      poly([[18, 19 + y], [19, 11 + y], [25, 6 + y], [35, 6 + y], [41, 11 + y], [43, 20 + y], [48, 28 + y], [40, 25 + y], [39, 15 + y], [30, 13 + y], [21, 16 + y]], "QRSTU");
      line(21, 13 + y, 38, 12 + y, "&"); ell(42, 19 + y, 3, 2.5, "RSTU");
    });
    for (const x of [25, 34]) {
      if (f % 48 > 44) line(x - 1, 21 + y, x + 2, 21 + y, "K");
      else eye(x, 20 + y);
      line(x - 1, 17 + y, x + 2, 18 + y, "q");
    }
    box(22, 24 + y, 3, 2, "8"); box(36, 24 + y, 3, 2, "8");
    line(28, 26 + y, 32, 26 + y, "V");
    // 手縄
    line(46, 40, 48, 46, "m");
    // 鵜（首を左右に振る）
    const d = nk < 0 ? -1 : 1, nx = 12 + Math.round(nk * 0.6);
    line(13, 42, 8, 47, "m"); line(8, 47, 11, 52, "m");
    part(() => { ell(13, 57, 7.5, 5, "!$%&"); poly([[17, 54], [24, 60], [16, 61]], "!$%"); line(10, 56, 17, 58, "&"); });
    part(() => {
      tube([[11, 55], [9, 50], [nx, 45]], 2.6, 2.2, "!$%&");
      ell(nx, 45, 3.8, 3.4, "$%&");
    });
    part(() => { poly([[nx + d * 2, 44], [nx + d * 6, 47], [nx + d * 5, 49], [nx + d * 2, 48]], "ghij"); });
    ell(nx + d * 1.5, 47, 2, 1.4, "OPW");
    px(nx + d, 44, "x"); px(nx + d, 43, "W");
    line(8, 62, 11, 62, "g"); line(15, 62, 18, 62, "g");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return ukai_fisher_16bit;
},
function(){
const gaucho_rider_16bit = (() => {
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
    const spin = p * 2;
    const bob = Math.round(Math.sin(spin) * 0.6);
    const sway = Math.round(Math.sin(spin));
    const hand = [44 + Math.round(Math.cos(spin) * 2), 18 + Math.round(Math.sin(spin))];
    const balls = [0, 1, 2].map(i => {
      const a = spin + i * TAU / 3;
      return { x: 34 + Math.cos(a) * 23, y: 10.5 + Math.sin(a) * 3.5, front: Math.sin(a) > 0, a };
    });
    function bola(b) {
      const pts = bez(hand, [hand[0] + (b.x - hand[0]) * 0.3, hand[1] - 7], [b.x + (hand[0] - b.x) * 0.3, b.y - 2], [b.x, b.y], 14);
      for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], "r");
      part(() => { ell(b.x, b.y, 3.6, 3.6, "qrstm"); px(b.x - 1, b.y - 1, "n"); });
      for (let k = 1; k < 4; k++) {
        const a = b.a - k * 0.14;
        glint(34 + Math.cos(a) * 26, 10.5 + Math.sin(a) * 4.5, k < 3 ? "N" : "O");
      }
    }
    balls.filter(b => !b.front).forEach(bola);
    // ブーツとボンバチャ
    part(() => {
      for (const x of [27, 41]) { cap(x, 51, x, 59, 3.2, 3, "pqrs"); cap(x, 60, x + (x < 34 ? -4 : 4), 60, 2.2, 2, "pqrs"); }
    });
    part(() => {
      poly([[23, 43], [45, 43], [48, 50], [44, 55], [36, 54], [34, 48], [32, 54], [24, 55], [20, 50]], "klmn");
      line(25, 45, 23, 52, "k"); line(43, 45, 45, 52, "k"); line(34, 44, 34, 48, "k");
    });
    // 上着
    part(() => { poly([[23, 31 + bob], [45, 31 + bob], [44, 44], [24, 44]], "ABCD"); poly([[30, 31 + bob], [38, 31 + bob], [34, 41]], "OPW"); });
    // 幅広の革帯
    part(() => {
      box(23, 41, 23, 5, "r"); box(23, 41, 23, 1, "t"); box(23, 45, 23, 1, "q");
      for (let x = 25; x < 44; x += 4) { box(x, 43, 2, 2, "i"); px(x, 43, "j"); }
      ell(34, 43, 3.5, 3, "fghij");
    });
    // 左腕（腰に）と右腕（振り上げ）
    part(() => { tube([[25, 33 + bob], [15, 39], [22, 43]], 3.4, 2.6, "ABCD"); ell(23, 43, 2.8, 2.8, "XYZ0"); });
    part(() => { tube([[43, 33 + bob], [51, 29], [hand[0], hand[1] + 3]], 3.6, 2.6, "ABCD"); ell(hand[0], hand[1] + 1, 3, 3, "XYZ0"); });
    // 顔
    part(() => {
      ell(34, 25 + bob, 10, 8.5, "XYZ0");
      ell(24.5, 26 + bob, 2, 3, "QRS"); ell(43.5, 26 + bob, 2, 3, "QRS");
    });
    for (const x of [29, 38]) {
      if (f % 48 > 44) line(x - 1, 25 + bob, x + 2, 25 + bob, "K");
      else eye(x, 24 + bob);
    }
    line(28, 22 + bob, 31, 22 + bob, "q"); line(37, 22 + bob, 40, 22 + bob, "q");
    tube([[29, 30 + bob], [33, 28 + bob], [35, 28 + bob], [39, 30 + bob]], 1.3, 1.3, "pq");
    line(32, 31 + bob, 36, 31 + bob, "V");
    // 赤い首巻き
    part(() => {
      poly([[26, 32 + bob], [42, 32 + bob], [39, 35 + bob], [34, 38 + bob], [29, 35 + bob]], "2345");
      poly([[33, 36 + bob], [30 + sway, 43 + bob], [34 + sway, 42 + bob], [37, 37 + bob]], "1234");
    });
    // 平たい帽子
    part(() => {
      ell(34, 19 + bob, 16, 3.5, "QRSTU");
    });
    part(() => {
      poly([[26, 18 + bob], [27, 11 + bob], [41, 11 + bob], [42, 18 + bob]], "QRSTU");
      box(26, 16 + bob, 17, 2, "3"); px(30, 16 + bob, "j");
    });
    balls.filter(b => b.front).forEach(bola);
    part(() => { ell(hand[0], hand[1] + 1, 2.5, 2.5, "XYZ0"); });
    // 草
    part(() => { for (const x of [10, 56]) poly([[x - 4, 62], [x - 3, 56], [x - 1, 60], [x, 54 + (x > 34 ? 1 : 0)], [x + 2, 60], [x + 4, 57], [x + 4, 62]], "uvwx"); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return gaucho_rider_16bit;
},
function(){
const ice_sculptor_16bit = (() => {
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
    const t = f % 12;
    const wind = t < 7 ? t / 7 : t < 9 ? 1 - (t - 6) / 2 : 0;
    const hit = t === 8 || t === 9;
    const bob = hit ? 1 : 0;
    // 氷の台
    part(() => {
      poly([[33, 48], [61, 48], [59, 61], [35, 61]], "CDE");
      box(33, 47, 29, 3, "E");
      line(38, 51, 43, 58, "W"); line(41, 51, 44, 55, "W"); line(53, 52, 56, 58, "B");
    });
    // 白鳥の氷像
    part(() => {
      poly([[50, 36], [56, 26], [62, 27], [59, 33], [62, 36], [57, 40]], "CDEEW");
    });
    part(() => { ell(48, 40, 12, 8, "CDEEW"); });
    part(() => {
      tube(bez([41, 39], [33, 30], [50, 24], [46, 15], 14), 4, 2.6, "CDEEW");
      ell(44.5, 14, 4, 3.6, "CDEEW");
    });
    part(() => { poly([[42, 13], [35, 17], [42, 18]], "BCD"); });
    px(44, 13, "A"); px(45, 13, "A");
    part(() => {
      poly([[45, 37], [52, 31], [60, 30], [58, 35], [60, 37], [56, 39], [57, 42], [50, 44], [45, 42]], "DEW");
      line(48, 38, 58, 32, "C"); line(49, 41, 57, 37, "C");
    });
    // 脚と長靴
    part(() => {
      cap(12, 47, 10, 57, 4, 3, "!$%&"); cap(22, 47, 25, 57, 4, 3, "!$%&");
      cap(10, 58, 8, 60, 3, 2.4, "pqrs"); cap(8, 60, 7, 60, 2.2, 2.2, "pqrs"); cap(25, 58, 28, 60, 3, 2.4, "pqrs");
    });
    // 奥の腕（木槌）
    const mx = 13 - Math.round(wind * 6), my = 34 - Math.round(wind * 15);
    part(() => {
      cap(mx + 2, my, mx + 8, my - 3, 1.3, 1.3, "rstm");
      poly([[mx + 5, my - 9], [mx + 11, my - 7], [mx + 9, my + 1], [mx + 3, my - 1]], "qrstt");
    });
    part(() => { tube([[13, 34 + bob], [7 + wind * 2, 40 - wind * 6], [mx + 2, my + 1]], 4, 3, "1234"); ell(mx + 2, my, 3.2, 3.2, "pqrs"); });
    // 防寒着
    part(() => {
      poly([[11, 31 + bob], [25, 31 + bob], [29, 48], [8, 48]], "12345");
      line(18, 32 + bob, 18, 47, "1"); line(19, 32 + bob, 19, 47, "n");
      box(8, 46, 22, 3, "n"); box(10, 40, 5, 1, "1"); box(22, 40, 5, 1, "1");
    });
    // 頭（毛皮つきフード）
    const y = bob;
    part(() => { ell(19, 21 + y, 12, 12, "12345"); });
    part(() => {
      ell(21, 22 + y, 9.5, 9.5, "klmnW");
      for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; px(21 + Math.cos(a) * 10, 22 + y + Math.sin(a) * 10, "n"); }
    });
    part(() => { ell(22, 23 + y, 7, 7, "XYZ0"); });
    for (const x of [21, 26]) {
      if (f % 48 > 44) line(x - 1, 23 + y, x + 1, 23 + y, "K");
      else eye(x, 22 + y);
      line(x - 1, 19 + y, x + 2, 20 + y, "q");
    }
    box(18, 26 + y, 2, 1, "8"); box(28, 26 + y, 1, 1, "8");
    line(23, 28 + y, 26, 28 + y, "V");
    // 手前の腕とのみ
    const push = hit ? 2 : 0;
    part(() => { cap(28 + push, 36, 39 + push, 39, 1.2, 1.2, "MNOPW"); cap(28 + push, 36, 32 + push, 37, 1.9, 1.9, "rst"); });
    part(() => { tube([[22, 34 + bob], [24, 43], [30 + push, 37]], 4, 3, "2345"); ell(31 + push, 37, 3.4, 3.4, "pqrs"); });
    // 氷片
    if (t >= 8) {
      const d = t - 7;
      for (const [vx, vy, c] of [[-1.5, -3, "W"], [0.5, -3.6, "E"], [2, -2, "W"], [-0.5, 2, "E"], [1.5, 1.6, "D"], [-2.6, -0.8, "D"]]) {
        const x = 38 + vx * d * 1.6, yy = 39 + vy * d + d * d * 0.35;
        glint(x, yy, c); glint(x + 1, yy, c); glint(x, yy + 1, "C"); glint(x + 1, yy + 1, "B");
      }
      if (hit) spark(38, 39, t === 8 ? 4 : 2, "E");
    }
    const s = [[54, 20], [58, 44], [33, 12], [56, 12]][Math.floor(f / 12)];
    if (t < 6) spark(s[0], s[1], t < 3 ? 2 : 1, "D");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return ice_sculptor_16bit;
},
function(){
const astronomer_scholar_16bit = (() => {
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
    const sway = Math.round(Math.sin(p * 2) * 1.5);
    const bob = f % 24 < 12 ? 0 : 1;
    function star(x, y) { px(x, y, "j"); px(x - 1, y, "h"); px(x + 1, y, "h"); px(x, y - 1, "h"); px(x, y + 1, "h"); }
    // 巡る星と惑星
    const orbit = [[0, "planet"], [TAU * 0.25, "star"], [TAU * 0.5, "moon"], [TAU * 0.75, "star"]].map(([o, type]) => {
      const a = p + o;
      return { x: 32 + Math.cos(a) * 21, y: 14 + Math.sin(a) * 6, front: Math.sin(a) > 0, type };
    });
    function body(o) {
      if (o.type === "star") {
        part(() => { poly([[o.x, o.y - 4.5], [o.x + 1.5, o.y - 1], [o.x + 4.5, o.y], [o.x + 1.5, o.y + 1.5], [o.x, o.y + 4.5], [o.x - 1.5, o.y + 1.5], [o.x - 4.5, o.y], [o.x - 1.5, o.y - 1]], "hij"); px(o.x, o.y, "W"); });
      } else if (o.type === "planet") {
        part(() => { ell(o.x, o.y, 4, 4, "bcde"); line(o.x - 3, o.y + 1, o.x + 3, o.y, "m"); });
        line(o.x - 5, o.y + 2, o.x - 4, o.y + 2, "i"); line(o.x - 4, o.y + 2, o.x + 4, o.y - 1, "i"); line(o.x + 4, o.y - 2, o.x + 5, o.y - 2, "i");
      } else {
        part(() => { ell(o.x, o.y, 3.6, 3.6, "BCDE"); px(o.x + 1, o.y, "B"); px(o.x - 1, o.y + 1, "x"); });
      }
    }
    for (let k = 0; k < 40; k += 2) { const a = k / 40 * TAU; glint(32 + Math.cos(a) * 21, 14 + Math.sin(a) * 6, "g"); }
    orbit.filter(o => !o.front).forEach(body);
    // 靴
    part(() => { ell(24, 60, 4.5, 2.2, "pqrs"); ell(39, 60, 4.5, 2.2, "pqrs"); });
    // 長衣
    part(() => {
      poly([[23, 34 + bob], [39, 34 + bob], [44, 46], [47 + sway, 59], [38 + sway, 61], [31 + sway, 58], [23 + sway, 61], [15 + sway, 59], [18, 46]], "!$%&");
      line(31, 36, 31 + sway, 57, "i"); line(16 + sway, 58, 23 + sway, 60, "g"); line(39 + sway, 60, 46 + sway, 58, "g");
      star(23, 45); star(39 + sway, 52); star(24 + sway, 55); star(39, 41);
      box(22, 46, 19, 2, "h");
    });
    // 奥の腕
    part(() => { tube([[25, 37 + bob], [31, 45], [44, 35]], 3.6, 3, "!$%&"); });
    // 頭
    const y = bob;
    part(() => { ell(29, 26 + y, 11, 10, "XYZ0"); });
    part(() => {
      ell(20, 27 + y, 4, 7, "MNOP");
      poly([[24, 33 + y], [36, 32 + y], [34, 40 + y], [30, 43 + y], [26, 39 + y]], "NOPW");
    });
    // 丸眼鏡
    for (const x of [28, 37]) {
      part(() => { ell(x, 26 + y, 4, 4, "g"); ell(x, 26 + y, 2.6, 2.6, "E"); });
      if (f % 48 > 44) line(x - 1, 26 + y, x + 1, 26 + y, "K");
      else { box(x, 25 + y, 2, 3, "K"); }
      px(x - 1, 25 + y, "W");
    }
    line(32, 26 + y, 33, 26 + y, "g");
    line(31, 34 + y, 36, 33 + y, "M");
    // 尖り帽子
    part(() => {
      ell(29, 19 + y, 14, 3, "!$%&");
      poly([[19, 19 + y], [24, 10 + y], [21 - sway, 4 + y], [31, 8 + y], [39, 19 + y]], "!$%&");
      line(19, 18 + y, 39, 18 + y, "h");
      star(28, 13 + y);
    });
    // 真鍮の筒と手
    part(() => {
      cap(40, 27 + y, 49, 23, 2.4, 2.8, "fghij");
      cap(49, 23, 57, 19, 3.4, 3.8, "fghij");
      line(48, 20, 51, 26, "f", "fghij"); line(55, 16, 58, 23, "j", "fghij");
      ell(57.5, 19, 1.6, 3, "D");
    });
    part(() => { tube([[38, 39 + bob], [46, 38], [47, 28]], 3.6, 2.8, "!$%&"); ell(47, 26, 3, 3, "XYZ0"); });
    orbit.filter(o => o.front).forEach(body);
    if (f % 16 < 8) spark(f % 48 < 16 ? 60 : f % 48 < 32 ? 9 : 54, f % 48 < 16 ? 32 : f % 48 < 32 ? 38 : 44, f % 16 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return astronomer_scholar_16bit;
},
function(){
const tsuchinoko_16bit = (() => {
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
    const t = f % 24;
    const air = t >= 8 && t < 20 ? Math.sin((t - 8) / 12 * Math.PI) : 0;
    const h = Math.round(air * 13);
    const sq = (t >= 5 && t < 8) || (t >= 20 && t < 22) ? 2 : 0;
    const wig = Math.sin(p * 4) * (air ? 1 : 2);
    const flick = t < 4 || (t >= 12 && t < 16);
    const Y = y => y - h;
    // 草
    part(() => {
      for (const [x, s] of [[8, 0], [34, 2], [57, 1]]) poly([[x - 4, 62], [x - 3, 56 + s], [x - 1, 60], [x + 1, 54 + s], [x + 2, 60], [x + 5, 57 + s], [x + 4, 62]], "uvwx");
      ell(20, 61, 2.5, 1.5, "LMN"); ell(47, 61, 2, 1.4, "klm");
    });
    // 短い尾
    part(() => { tube(bez([48, Y(48)], [56, Y(49)], [58, Y(44 + wig)], [62, Y(36 + wig * 2)], 12), 4, 1, "pqrst"); });
    // ふくれた胴
    part(() => {
      tube([[24, Y(42 + sq)], [36, Y(44 + wig * 0.6 + sq)], [49, Y(47 + sq * 0.5)]], 10 + sq * 0.5, 7, "pqrst");
      ell(37, Y(44 + wig * 0.5 + sq), 15 + sq, 13 - sq, "pqrstt");
      // 鱗と背の模様
      for (const [x, y] of [[31, 34], [40, 33], [48, 39]]) ell(x, Y(y + wig * 0.4 + sq), 3.6, 3, "pq", "pqrst");
      for (let y = 36; y < 52; y += 4) for (let x = 26; x < 53; x += 5) {
        const xx = x + (y % 8 ? 2 : 0), yy = Y(y + wig * 0.4);
        line(xx, yy, xx + 1, yy + 1, "q", "rstt"); line(xx + 2, yy, xx + 1, yy + 1, "q", "rstt");
      }
    });
    // 腹
    part(() => {
      tube([[24, Y(50 + sq)], [36, Y(54 + wig * 0.4)], [48, Y(52)]], 4, 2.5, "klmn");
      for (let x = 27; x < 47; x += 4) line(x, Y(49), x, Y(58), "k", "klmn");
    }, "p");
    // 頭
    const hy = Y(34 + sq * 1.5 - (air ? 2 : 0) + Math.round(wig * 0.4));
    part(() => {
      ell(19, hy, 13, 11 - sq * 0.5, "pqrst");
      ell(19, hy + 6, 10, 5, "klmn", "pqrst");
      ell(23, hy - 7, 3, 2, "q", "pqrst");
    });
    for (const x of [13, 24]) {
      if (t >= 8 && t < 18) {
        line(x - 2, hy, x, hy - 2, "K"); line(x, hy - 2, x + 2, hy, "K");
        line(x - 2, hy + 1, x, hy - 1, "K"); line(x, hy - 1, x + 2, hy + 1, "K");
      } else {
        ell(x, hy - 1, 2.8, 3.4, "K"); box(x - 1, hy - 3, 2, 2, "W"); px(x + 1, hy + 1, "n");
      }
    }
    box(8, hy + 3, 3, 2, "7"); box(27, hy + 3, 3, 2, "7");
    px(16, hy + 3, "p"); px(21, hy + 3, "p");
    line(14, hy + 5, 17, hy + 7, "p"); line(17, hy + 7, 21, hy + 7, "p"); line(21, hy + 7, 24, hy + 5, "p");
    if (flick) {
      part(() => {
        box(18, hy + 8, 2, 4, "3");
        line(18, hy + 11, 15, hy + 14, "3"); line(19, hy + 11, 22, hy + 14, "3");
      }, null);
    }
    if (t >= 20 || t < 2) {
      const d = t >= 20 ? t - 20 : t + 4;
      for (const s of [-1, 1]) { glint(36 + s * (20 + d), 56 - d / 2, "N"); glint(36 + s * (21 + d), 56 - d / 2, "O"); glint(36 + s * (18 + d), 58, "N"); }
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
return tsuchinoko_16bit;
},
function(){
const amabie_16bit = (() => {
  // アマビエ
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const sw = Math.sin(ph), glow = Math.sin(ph * 2);
    // 後ろ髪（桃色と水色の房）
    part(() => {
      const locks = [[25, 16, 11, 52, "PQRS"], [47, 16, 61, 52, "CDEF"], [27, 20, 17, 57, "CDEF"], [45, 20, 55, 57, "PQRS"]];
      for (let k = 0; k < locks.length; k++) {
        const [x0, y0, x1, y1, ramp] = locks[k];
        const w = Math.sin(ph + k * 1.7) * 2;
        const mx = (x0 + x1) / 2 + (x1 < 36 ? -3 : 3) - w;
        L(x0, y0, mx, (y0 + y1) / 2, 7, 6, ramp[1]);
        L(mx, (y0 + y1) / 2, x1 + w, y1, 6, 1.5, ramp[1]);
        line([[x0 - 2, y0], [mx - 2, (y0 + y1) / 2], [x1 + w, y1 - 2]], 1.2, ramp[2]);
        line([[x0 + 2, y0 + 2], [mx + 2, (y0 + y1) / 2 + 1]], 0.6, ramp[0]);
        line([[x0 - 3, y0 + 1], [mx - 4, (y0 + y1) / 2 - 2]], 0.6, ramp[3]);
      }
    });
    // 波
    part(() => {
      for (let x = 5; x <= 66; x++) {
        const top = Math.round(56 - 3 * Math.abs(Math.sin(x * 0.21 - ph)));
        const end = 66 - Math.max(0, Math.abs(x - 36) - 26);
        for (let y = top; y <= end; y++) put(x, y, y === top ? "W" : y < top + 2 ? "F" : y < top + 4 ? "E" : (y === 62 && (x + Math.floor(f / 4)) % 9 < 4) ? "F" : y < 63 ? "D" : "C");
      }
    });
    // 三つの尾びれ
    const fins = [[20, 62], [52, 62], [36, 66]];
    for (let k = 0; k < 3; k++) {
      const s = Math.sin(ph + k * 2.1) * 3;
      const ex = fins[k][0] + s, ey = fins[k][1] - Math.abs(s) * 0.3;
      part(() => {
        L(36, 46, (36 + ex) / 2, (46 + ey) / 2, 4.5, 3, "3");
        P([[(36 + ex) / 2 - 2, (46 + ey) / 2 - 2], [ex - 7, ey - 2], [ex - 2, ey - 3], [ex, ey + 1], [ex + 2, ey - 3], [ex + 7, ey - 2], [(36 + ex) / 2 + 2, (46 + ey) / 2 - 2]], vg("234", ey - 9, ey));
        line([[36, 49], [ex - 4, ey - 3]], 0.5, "5");
        line([[36, 49], [ex + 4, ey - 3]], 0.5, "5");
      });
    }
    // 鱗の胴体
    part(() => {
      E(36, 40, 12, 14, (x, y) => {
        const row = Math.floor(y / 4), lx = ((x + (row & 1) * 3) % 6 + 6) % 6, ly = y % 4;
        const lit = (x < 34 ? 1 : 0) + (y < 40 ? 1 : 0) + (glow > 0.4 ? 1 : 0);
        const scaleEdge = ly === 3 ? lx > 0 && lx < 5 : ly === 2 && (lx === 0 || lx === 5);
        return scaleEdge ? "12223"[lit] : "33445"[lit];
      });
    });
    // 顔
    part(() => {
      E(36, 22, 12.5, 11.5, "xyzzZ");
    });
    // 前髪
    part(() => {
      P([[23, 22], [23, 13], [29, 8], [36, 7], [36, 12], [31, 15], [27, 16], [25, 24]], vg("QRS", 7, 22));
      P([[49, 22], [49, 13], [43, 8], [36, 7], [36, 12], [41, 15], [45, 16], [47, 24]], vg("DEF", 7, 22));
      line([[28, 11], [33, 9]], 0.6, "T");
      line([[40, 9], [45, 12]], 0.6, "F");
    });
    // 目
    const blink = f >= 40 && f <= 42;
    for (const ex of [30, 42]) {
      if (blink) { line([[ex - 2, 21], [ex + 2, 21]], 0.6, "K"); }
      else {
        E(ex, 20.5, 3.4, 3.4, "K");
        E(ex, 20.5, 2.2, 2.2, "D");
        R(ex - 1, 20, 2, 3, "B");
        R(ex - 2, 19, 2, 2, "W");
      }
      E(ex + (ex < 36 ? -2 : 2), 26, 2.2, 1.2, "S");
    }
    // くちばし
    part(() => {
      P([[31, 24], [41, 24], [38, 29], [36, 32], [34, 29]], vg("nopq", 23, 31));
      line([[33, 27], [39, 27]], 0.5, "m");
    });
    for (let k = 0; k < 5; k++) {
      const a = (f + k * 10) % 24;
      if (a < 10) spark([12, 59, 24, 50, 9][k], [34, 30, 46, 44, 17][k], a > 2 && a < 7 ? 2 : 1, k % 2 ? "q" : "4");
    }
    if (glow > 0.4) { glint(31, 36, "W"); glint(32, 35, "W"); glint(40, 42, "5"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amabie_16bit;
},
function(){
const raiju_beast_16bit = (() => {
  // 雷獣
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const bob = Math.round(Math.sin(ph) * 1.5);
    const flick = f % 8 < 4;
    const sn = Math.sin(ph * 2);
    // 二股の尾
    part(() => {
      const t1 = sn * 2;
      L(21, 39 + bob, 10, 32 + bob, 4, 4.5, "F");
      L(10, 32 + bob, 9 + t1, 20 + bob, 4.5, 3.5, "F");
      L(9 + t1, 20 + bob, 15 + t1 * 1.5, 9 + bob, 3.5, 0.5, "v");
      L(19, 37 + bob, 21, 26 + bob, 3.5, 3.5, "F");
      L(21, 26 + bob, 17 - t1, 17 + bob, 3.5, 2.5, "F");
      L(17 - t1, 17 + bob, 25 - t1, 9 + bob, 2.5, 0.5, "v");
      line([[18, 36 + bob], [11, 31 + bob], [9 + t1, 22 + bob]], 1, "E");
      P([[5, 27 + bob], [10, 25 + bob], [9, 33 + bob]], "F");
      P([[25, 24 + bob], [20, 24 + bob], [22, 31 + bob]], "F");
    });
    // 奥の脚
    part(() => {
      L(28, 44 + bob, 22, 53 + bob, 3.5, 2.5, "D");
      L(45, 43 + bob, 47, 53 + bob, 3.5, 2.5, "D");
    });
    // 胴体と逆立つ毛
    part(() => {
      E(34, 39 + bob, 17, 11, "DEEFF");
      for (let k = 0; k < 6; k++) {
        const x = 22 + k * 4.6;
        const h = 9 + ((k + Math.floor(f / 4)) % 2) * 2;
        P([[x - 3, 33 + bob], [x - 2, 32 - h + bob + k], [x + 4, 31 + bob]], vg("EFv", 22 + bob, 34 + bob));
      }
      P([[17, 40 + bob], [15, 48 + bob], [22, 46 + bob]], "E");
      E(36, 45 + bob, 9, 4, "F");
    });
    // 手前の脚と爪
    for (const [x0, x1] of [[23, 15], [40, 40]]) {
      part(() => {
        L(x0, 43 + bob, x1, 52 + bob, 4.5, 3, "F");
        E(x1 + 1, 53 + bob, 4.5, 3, "EFvW");
        for (let k = 0; k < 3; k++) { put(x1 - 1 + k * 3, 56 + bob, "p"); put(x1 - 1 + k * 3, 57 + bob, "o"); }
      });
    }
    // 頭
    part(() => {
      P([[43, 24 + bob], [39, 13 + bob], [51, 21 + bob]], "E");
      P([[46, 22 + bob], [48, 11 + bob], [53, 21 + bob]], "F");
      P([[52, 22 + bob], [58, 12 + bob], [59, 23 + bob]], "F");
      P([[55, 22 + bob], [66, 15 + bob], [62, 28 + bob]], "E");
      P([[44, 21 + bob], [42, 16 + bob], [49, 21 + bob]], "D");
      P([[57, 23 + bob], [63, 18 + bob], [61, 26 + bob]], "D");
      E(52, 30 + bob, 11.5, 9, "DEFFv");
      P([[43, 29 + bob], [36, 34 + bob], [42, 34 + bob], [39, 39 + bob], [47, 37 + bob]], "F");
      P([[61, 31 + bob], [68, 34 + bob], [63, 35 + bob], [66, 40 + bob], [57, 38 + bob]], "E");
      E(55, 35 + bob, 6, 4, "vvW");
    });
    for (const ex of [48, 58]) {
      E(ex, 29 + bob, 2.8, 2.4, "p");
      R(ex, 28 + bob, 1, 4, "K");
      put(ex - 1, 28 + bob, "W");
      line([[ex - 3, 25 + bob + (ex < 52 ? -1 : 1)], [ex + 3, 25 + bob + (ex < 52 ? 1 : -1)]], 0.6, "r");
    }
    R(54, 33 + bob, 3, 2, "K");
    line([[52, 37 + bob], [55, 38 + bob], [59, 37 + bob]], 0.5, "a");
    put(53, 38 + bob, "W"); put(57, 38 + bob, "W");
    // 黒雲
    part(() => {
      const d = Math.sin(ph) * 1;
      for (const [x, y, r] of [[13, 60, 8], [25, 59, 9], [39, 61, 10], [53, 59, 9], [61, 61, 6]]) E(x + d, y, r, r * 0.7, "6789");
    });
    // 体を走る稲妻
    const bolt = (pts) => { line(pts, 1.3, "n"); line(pts, 0.6, "q"); };
    if (flick) {
      bolt([[24, 36 + bob], [30, 39 + bob], [28, 42 + bob], [36, 45 + bob]]);
      bolt([[14, 61], [19, 58], [21, 63], [27, 61]]);
    } else {
      bolt([[34, 33 + bob], [39, 37 + bob], [36, 40 + bob], [43, 41 + bob]]);
      bolt([[45, 63], [50, 58], [53, 62], [58, 58]]);
    }
    const big = f % 12 < 6 ? 3 : 2;
    spark(15 + Math.round(sn * 3), 8 + bob, big, "p");
    spark(25 - Math.round(sn * 2), 8 + bob, 5 - big, "p");
    if (f % 16 < 5) { for (const [x, y] of [[31, 10], [32, 11], [31, 12], [32, 13], [33, 14], [62, 48], [63, 49], [62, 50], [64, 51]]) glint(x, y, "p"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return raiju_beast_16bit;
},
function(){
const ouroboros_16bit = (() => {
  // ウロボロス
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const cx = 36, cy = 36, rad = 19.5, a = T * TAU;
    const gap = TAU - 0.42;
    const half = rel => rel > 4 ? 6 - (rel - 4) / (gap - 4) * 3.6 : 6;
    // 背びれ
    part(() => {
      for (let k = 0; k < 11; k++) {
        const rel = 0.55 + k * 0.45;
        const h = half(rel), th = a + rel;
        const pt = (t2, rr) => [cx + Math.cos(t2) * rr, cy + Math.sin(t2) * rr];
        P([pt(th - 0.17, rad + h - 1), pt(th + 0.1, rad + h + h * 0.8), pt(th + 0.17, rad + h - 1)], (x, y) => (x + y < 66 ? "q" : x + y < 82 ? "p" : "o"));
      }
    });
    // 胴の輪
    part(() => {
      each(5, 5, 67, 67, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        const rel = ((Math.atan2(dy, dx) - a) % TAU + TAU) % TAU;
        if (rel > gap) return null;
        const h = half(rel), v = (r - rad) / h;
        if (v < -1 || v > 1) return null;
        const light = -(dx + dy) / (r * 1.414);
        const wave = Math.cos(rel * 2 - T * TAU * 3) > 0.82 ? 1 : 0;
        if (v < -0.42) {
          return Math.floor(rel * 9) % 2 ? "L" : (light > 0 ? "q" : "p");
        }
        const sc = ((rel * 8 + (Math.floor((v + 1) * 2.4) % 2) * 0.5) % 1 + 1) % 1;
        let k = v > 0.6 ? 1 : 2;
        if (light > 0.45) k++; else if (light < -0.45) k--;
        if (sc < 0.24) k--;
        k += wave;
        return "GHIJL"[Math.max(0, Math.min(4, k))];
      });
    });
    // 頭（尾をくわえる）
    const hp = (u, v) => [cx + (rad + v * 1.15) * Math.cos(a) + u * 1.15 * Math.sin(a), cy + (rad + v * 1.15) * Math.sin(a) - u * 1.15 * Math.cos(a)];
    part(() => {
      // 角
      P([hp(-2, 5), hp(-13, 10), hp(-7, 2)], "p");
      // 口の中と下あご
      P([hp(0, 3), hp(11, 3), hp(10, -5), hp(0, -4)], "a");
      P([hp(-4, -2), hp(2, -2.5), hp(11, -4), hp(11, -6), hp(3, -8), hp(-3, -6)], "I");
      // 上あごと頭
      P([hp(-4, 2), hp(-3, 7), hp(3, 8), hp(8, 6), hp(13, 5), hp(13, 2.5), hp(2, 1.5)], "J");
      const h = hp(-2, 1);
      E(h[0], h[1], 7, 7, "IJJL");
    });
    // くわえた尾の先
    part(() => {
      const at = d => [cx + Math.cos(a - d) * rad, cy + Math.sin(a - d) * rad];
      line([at(0.66), at(0.46)], 2.4, "J");
      line([at(0.46), at(0.28)], 1.7, "L");
      line([at(0.28), at(0.18)], 1, "q");
    });
    for (const q of [hp(10, 2), hp(7, 1.5), hp(9, -3.5), hp(6, -3)]) put(q[0], q[1], "W");
    const eye = hp(0, 4);
    E(eye[0], eye[1], 3, 3, "K");
    E(eye[0], eye[1], 2, 2, "d");
    glint(eye[0] - 1, eye[1] - 1, "q");
    const nose = hp(11, 5);
    put(nose[0], nose[1], "G");
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 12) spark([36, 33, 40][k], [33, 40, 39][k], s > 3 && s < 9 ? 2 : 1, "p");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ouroboros_16bit;
},
function(){
const shoe_shaped_house_16bit = (() => {
  // 長靴の家
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const sway = Math.sin(ph) * 1.6;
    const lit = Math.sin(ph * 2) > -0.3;
    // 煙突
    part(() => {
      R(50, 11, 7, 14, cyl("abcde", 50, 56));
      R(49, 10, 9, 3, "s");
      R(49, 10, 9, 1, "u");
    });
    // 靴の胴
    part(() => {
      P([[29, 24], [58, 24], [57, 40], [59, 50], [63, 56], [63, 62], [8, 62], [6, 56], [8, 48], [15, 43], [24, 41], [29, 36]], (x, y) => {
        if (y < 44) return cyl("fghij", 27, 62)(x);
        const q = ((x - 20) / 30) * ((x - 20) / 30) + ((y - 46) / 16) * ((y - 46) / 16);
        return x < 24 && y < 50 ? "j" : y > 58 ? "g" : q < 0.35 ? "i" : "h";
      });
      // つま先の縫い目
      for (let x = 10; x <= 28; x += 3) put(x, Math.round(47 + (x - 19) * (x - 19) / 22), "j");
      line([[29, 40], [40, 47], [42, 58]], 0.5, "f");
      R(29, 27, 29, 2, "g");
      E(15, 47, 4, 2, "j");
    });
    // 靴底
    part(() => {
      R(6, 61, 58, 5, "f");
      R(6, 61, 58, 1, "j");
      for (let x = 10; x < 62; x += 5) R(x, 64, 2, 2, "g");
    });
    // 赤い屋根
    part(() => {
      P([[22, 27], [42, 6], [65, 27]], (x, y) => {
        const row = Math.floor(y / 4), lx = (x + (row & 1) * 3) % 6;
        if (y % 4 === 3) return "a";
        if (lx === 0) return "b";
        return x < 38 ? "e" : x < 50 ? "d" : "c";
      });
      line([[22, 27], [42, 6]], 1, "e");
      line([[42, 6], [65, 27]], 1, "c");
      R(22, 26, 44, 2, "a");
    });
    // 窓
    const pane = lit ? "qp" : "po";
    const glassAt = (x, y, r) => {
      part(() => { E(x, y, r + 1.6, r + 1.6, "z"); });
      E(x, y, r, r, pane[0]);
      clip(pane[0], () => { R(x, y, r + 1, r + 1, pane[1]); });
      R(x, y - r, 1, r * 2 + 1, "g");
      R(x - r, y, r * 2 + 1, 1, "g");
    };
    glassAt(42, 18, 3.5);
    glassAt(50, 35, 4);
    glassAt(17, 53, 3);
    // 扉
    part(() => {
      E(51, 51, 6, 6, "h");
      R(45, 51, 13, 11, "h");
      E(51, 52, 4.5, 5, "mnoo");
      R(47, 52, 9, 10, cyl("mno", 47, 55));
      R(51, 48, 1, 14, "m");
      R(54, 56, 2, 2, "q");
    });
    // 編み上げ紐
    for (let k = 0; k < 3; k++) {
      const y = 31 + k * 5;
      line([[31, y], [39, y + 4]], 0.7, "y");
      line([[39, y], [31, y + 4]], 0.7, "Z");
      put(31, y, "p"); put(39, y, "p");
    }
    part(() => {
      line([[33, 31], [29, 27], [25, 30], [32, 32]], 0.8, "Z");
      line([[33, 31], [31, 38], [28 + sway, 43]], 0.8, "z");
      line([[34, 31], [27, 36], [23 + sway, 39]], 0.8, "Z");
      E(33, 31, 2, 2, "y");
    });
    // 煙
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = 54 + s * 7 + Math.sin(s * 6) * 2, y = 8 - s * 4;
      part(() => { E(x, Math.max(5, y), 2 + s * 1.8, 2 + s, "tuv"); });
    }
    R(8, 64, 1, 1, "f");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shoe_shaped_house_16bit;
},
function(){
const open_air_music_shell_16bit = (() => {
  // 野外音楽堂
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const cx = 36, cy = 50;
    // 貝殻形の屋根（奥へ段々に重なる白いアーチ）
    const arch = (rx, ry, ramp) => part(() => {
      each(cx - rx - 2, cy - ry - 3, cx + rx + 2, cy + 2, (x, y) => {
        if (y > cy + 2) return null;
        const ex = (x - cx) / rx, ey = Math.min(0, y - cy) / ry, ang = Math.atan2(-ey, ex);
        const lim = 1 + 0.07 * Math.abs(Math.sin(ang * 6));
        if (Math.hypot(ex, ey) > lim) return null;
        if (Math.abs(Math.sin(ang * 6)) < 0.14) return ramp[0];
        return ang > 2 ? ramp[3] : ang > 1.2 ? ramp[2] : ramp[1];
      });
    });
    arch(30, 34, "stuv");
    arch(25, 28, "tuvW");
    arch(20, 22, "stuv");
    part(() => {
      each(cx - 15, cy - 17, cx + 15, cy + 2, (x, y) => {
        const q = Math.hypot((x - cx) / 15, Math.min(0, y - cy) / 17);
        return q > 1 ? null : q > 0.72 ? "U" : y > cy - 4 ? "V" : "B";
      });
    });
    // 舞台
    part(() => {
      E(36, 53, 31, 8, "h");
      R(5, 53, 63, 5, "h");
      E(36, 58, 31, 8, cyl("fghh", 5, 67));
    });
    part(() => {
      E(36, 53, 31, 8, (x, y) => (x + Math.floor(y / 3) * 7) % 11 === 0 || y % 4 === 0 ? "h" : x < 34 ? "j" : "i");
    });
    for (let x = 12; x <= 60; x += 8) R(x, 62 + (x > 22 && x < 50 ? 2 : 0), 2, 2, "f");
    // 譜面台とマイク
    part(() => {
      R(35, 40, 2, 14, "s");
      E(36, 39, 3, 3.5, "rstuv");
      E(36, 54, 5, 1.5, "r");
    });
    // 順に色づく照明
    const hues = [["d", "e"], ["p", "q"], ["J", "L"], ["E", "F"], ["R", "S"]];
    for (let k = 0; k < 7; k++) {
      const ang = Math.PI * (0.1 + k * 0.133);
      const x = cx + Math.cos(ang) * 27.5, y = cy - Math.sin(ang) * 31;
      const on = (Math.floor(f / 4) + k) % 7;
      const hue = hues[(k + Math.floor(f / 12)) % 5];
      part(() => {
        E(x, y, 2.6, 2.6, on < 4 ? hue[0] : "s");
      });
      if (on < 4) { R(Math.round(x) - 1, Math.round(y) - 1, 2, 2, hue[1]); }
      if (on === 0) spark(Math.round(x), Math.round(y), 2, hue[1]);
    }
    // 舞い出る音符
    const notes = [["p", 24, -1], ["R", 36, 0.3], ["4", 48, 1]];
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = Math.round(notes[k][1] + notes[k][2] * s * 13 + Math.sin(s * 9 + k) * 2);
      const y = Math.round(44 - s * 34);
      const col = notes[k][0];
      part(() => {
        E(x - 1, y + 3, 2.5, 2, col);
        R(x + 1, y - 5, 1, 9, col);
        if (k === 1) {
          E(x + 6, y + 2, 2.5, 2, col);
          R(x + 8, y - 6, 1, 9, col);
          P([[x + 1, y - 5], [x + 9, y - 7], [x + 9, y - 4], [x + 1, y - 2]], col);
        } else {
          line([[x + 2, y - 4], [x + 5, y - 1]], 0.8, col);
        }
      });
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return open_air_music_shell_16bit;
}
]);
