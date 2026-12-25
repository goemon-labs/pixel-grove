window.pixelBatch("4411-16bit",[
function(){
const binturong_16bit = (() => {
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
    const yawn = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? (38 - f) / 8 : 0;
    const curl = Math.sin(p);
    function fur(cx, cy, rx, ry, ramp) {
      ell(cx, cy, rx, ry, ramp);
      for (let k = 0; k < 22; k++) {
        const a = k / 22 * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        if (k % 2) line(x, y, x + Math.cos(a) * 2, y + Math.sin(a) * 2 + 1, ramp[1]);
      }
      for (let k = 0; k < 18; k++) {
        const x = cx + ((k * 13) % 17 - 8) / 9 * rx, y = cy + ((k * 7) % 13 - 6) / 7 * ry;
        line(x, y, x - 1, y + 2, ramp[ramp.length - 1], ramp);
      }
    }
    // 尾
    part(() => {
      const c = curl * 4;
      tube(bez([45, 35], [62, 33], [60 - c * 0.3, 59], [46 + c * 0.7, 56 - curl * 2], 16), 5.5, 4, "RSTU");
      tube(bez([46 + c * 0.7, 56 - curl * 2], [38 + c, 54], [43 + c, 47 + curl], [50 + c * 0.6, 51], 10), 4, 2.5, "RSTU");
      for (const [x, y] of [[52, 37], [55, 44], [53, 51]]) line(x, y, x + 3, y + 2, "U", "RSTU");
    });
    // 枝
    part(() => {
      tube([[8, 49], [20, 47], [40, 49], [58, 46]], 3.6, 3, "pqrs");
      cap(14, 49, 10, 56, 2, 1.2, "pqrs");
      for (let x = 10; x < 55; x += 7) line(x, 48, x + 3, 48, "s", "pqrs");
    });
    part(() => { ell(9, 57, 3.5, 2.5, "vwxy"); ell(14, 59, 3, 2, "vwx"); ell(58, 42, 2.8, 2, "vwxy"); });
    // 胴
    part(() => fur(37, 34, 17, 13, "RSTU"));
    // 後ろ脚・前脚
    part(() => { cap(46, 40, 48, 48, 4.5, 3.2, "QRST"); for (let k = 0; k < 3; k++) px(46 + k * 2, 50, "m"); });
    part(() => { cap(27, 40, 24, 48, 4.5, 3.2, "QRST"); for (let k = 0; k < 3; k++) px(22 + k * 2, 50, "m"); });
    // 頭
    const hy = Math.round(-yawn) + 1;
    part(() => {
      poly([[8, 18 + hy], [6, 5 + hy], [16, 13 + hy]], "QRSTU");
      poly([[30, 13 + hy], [39, 5 + hy], [38, 19 + hy]], "QRSTU");
      line(6, 5 + hy, 7, 14 + hy, "P"); line(39, 5 + hy, 38, 14 + hy, "P");
      line(9, 10 + hy, 12, 13 + hy, "M"); line(36, 10 + hy, 33, 13 + hy, "M");
    });
    part(() => {
      fur(23, 25 + hy, 14, 12, "RSTU");
      ell(23, 30 + hy + yawn * 2, 9, 7 + yawn * 2, "LMN");
    });
    if (yawn < 0.5) {
      for (const x of [17, 28]) {
        if (yawn > 0 || f % 48 === 44) line(x - 2, 23 + hy, x + 2, 24 + hy, "j");
        else { ell(x, 23 + hy, 2.6, 2.6, "g"); box(x, 22 + hy, 1, 3, "K"); px(x - 1, 22 + hy, "W"); }
      }
    } else {
      line(14, 24 + hy, 17, 22 + hy, "P"); line(17, 22 + hy, 20, 24 + hy, "P");
      line(26, 24 + hy, 29, 22 + hy, "P"); line(29, 22 + hy, 32, 24 + hy, "P");
    }
    part(() => { ell(23, 28 + hy, 3, 2, "67"); }, "Q");
    if (yawn > 0) {
      const o = yawn * 5;
      part(() => {
        ell(23, 33 + hy + o * 0.5, 4 + yawn * 2, 1 + o, "1");
        ell(23, 34 + hy + o, 3 * yawn + 1, 2 * yawn, "78");
      });
      if (yawn > 0.6) { box(20, 33 + hy, 1, 2, "W"); box(26, 33 + hy, 1, 2, "W"); }
    } else {
      line(23, 30 + hy, 23, 32 + hy, "Q"); line(20, 33 + hy, 23, 32 + hy, "Q"); line(23, 32 + hy, 26, 33 + hy, "Q");
    }
    for (const s of [-1, 1]) {
      line(23 + s * 6, 30 + hy, 23 + s * 17, 27 + hy, "P");
      line(23 + s * 6, 32 + hy, 23 + s * 17, 33 + hy, "O");
    }
    if (yawn >= 1) { glint(33, 27 + hy, "D"); glint(33, 28 + hy, "E"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return binturong_16bit;
},
function(){
const aardwolf_16bit = (() => {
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
    const lick = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? (44 - f) / 6 : 0;
    const tongue = lick === 1 ? Math.abs(Math.sin((f - 18) * Math.PI / 5)) : 0;
    const perk = f % 24 < 3 ? 1 : 0;
    const hx = Math.round(-lick) + 3, hy = Math.round(lick * 13);
    // 奥の脚
    part(() => {
      cap(30, 40, 31, 57, 3, 2, "qrs"); cap(48, 40, 50, 57, 3.5, 2, "qrs");
      cap(31, 57, 28, 58, 2, 2, "QRS"); cap(50, 57, 47, 58, 2, 2, "QRS");
    });
    // 胴
    function body() {
      ell(38, 36, 15, 10, "sdtmn");
      ell(27, 36, 9, 11, "rsdtm");
      for (const x of [28, 34, 40, 46]) tube([[x, 26], [x + 2, 35], [x, 45]], 1.7, 1, "QRS", "rsdtmn");
    }
    part(body);
    // たてがみ
    part(() => {
      for (let k = 0; k < 10; k++) {
        const x = 24 + k * 2.8, h = 6 + (k % 2) * 2 + Math.round(Math.sin(p * 2 + k) * 0.8);
        const top = 27 - (k > 6 ? 0 : 1);
        poly([[x - 2, top + 3], [x + 3, top - h], [x + 3.5, top + 3]], k % 3 === 1 ? "QRS" : "rsdt");
      }
    });
    // 手前の脚
    part(() => {
      for (const [x0, x1] of [[24, 22], [43, 43]]) {
        cap(x0 + 1, 40, x1, 50, 3.2, 2.4, "sdtm"); cap(x1, 50, x1, 59, 2.4, 2.1, "sdtm");
        cap(x1, 59, x1 - 3, 60, 2.2, 2, "QRS");
        for (const y of [44, 48, 53]) line(x1 - 2, y, x1 + 3, y + 1, "R", "sdtm");
      }
    });
    // 尾
    part(() => {
      const s = Math.sin(p * 2) * 1.5;
      tube(bez([48, 32], [59, 29], [59, 40], [56 + s, 51], 12), 3.5, 4.5, "sdtm");
      ell(56 + s, 51, 4, 5.5, "QRS");
    });
    // 首と頭
    part(() => { tube([[28, 34], [21 + hx, 30 + hy * 0.6], [18 + hx, 26 + hy]], 6.5, 5, "rsdtm"); line(22 + hx, 29 + hy * 0.7, 27, 32 + hy * 0.3, "R"); });
    part(() => {
      poly([[20 + hx, 20 + hy], [23 + hx + perk, 6 + hy], [28 + hx, 22 + hy]], "rsdtm");
      poly([[22 + hx, 19 + hy], [23 + hx + perk, 11 + hy], [25 + hx, 20 + hy]], "67");
    });
    part(() => {
      poly([[10 + hx, 20 + hy], [10 + hx - perk, 7 + hy], [17 + hx, 19 + hy]], "rsdtm");
      poly([[11 + hx, 19 + hy], [11 + hx - perk, 12 + hy], [14 + hx, 19 + hy]], "67");
    });
    part(() => {
      ell(18 + hx, 26 + hy, 9, 8, "sdtmn");
      poly([[11 + hx, 24 + hy], [3 + hx, 32 + hy], [5 + hx, 35 + hy], [17 + hx, 33 + hy]], "QRST");
      ell(4.5 + hx, 33 + hy, 2, 2, "Q");
    });
    eye(15 + hx, 22 + hy, f % 48 > 44);
    line(13 + hx, 20 + hy, 18 + hx, 21 + hy, "q");
    line(5 + hx, 35 + hy, 13 + hx, 34 + hy, "K");
    line(22 + hx, 28 + hy, 25 + hx, 31 + hy, "R");
    // 長い舌
    if (lick > 0.5) {
      const len = 3 + tongue * 4;
      part(() => { tube([[9 + hx, 36 + hy], [8 + hx - tongue * 2, 36 + hy + len], [5 + hx - tongue * 2, 37 + hy + len]], 2, 1.6, "789"); });
    }
    // 地面の小石
    part(() => { ell(9, 61, 2, 1.4, "LMN"); ell(16, 62, 1.6, 1.2, "klm"); ell(38, 61, 2.5, 1.5, "klm"); });
    if (lick === 1 && tongue < 0.4) { glint(5, 58, "k"); glint(15, 57, "k"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return aardwolf_16bit;
},
function(){
const douc_langur_16bit = (() => {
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
    const chew = f % 8 < 4 ? 0 : 1;
    const bob = f % 16 < 8 ? 0 : 1;
    const sway = Math.sin(p) * 4;
    // 枝
    part(() => {
      tube([[9, 55], [30, 53], [58, 56]], 3.4, 3, "pqrs");
      for (let x = 12; x < 54; x += 8) line(x, 54, x + 3, 54, "t", "pqrs");
    });
    // 長い白い尾
    part(() => {
      tube(bez([45, 46], [57, 42], [48 + sway * 0.7, 59], [54 + sway * 0.7, 59], 16), 2.8, 2, "NOPW");
    });
    // 胴
    part(() => { ell(36, 39, 13, 14, "LMNO"); for (let k = 0; k < 12; k++) line(30 + (k * 7) % 14, 32 + (k * 5) % 15, 29 + (k * 7) % 14, 34 + (k * 5) % 15, "N", "LMN"); });
    // 脚（赤茶）
    part(() => {
      tube([[43, 45], [53, 40], [49, 53]], 5, 3, "1234");
      cap(49, 53, 45, 54, 2.6, 2.4, "QRS");
    });
    part(() => {
      tube([[30, 47], [17, 43], [20, 53]], 5.5, 3, "12345");
      cap(20, 53, 25, 54, 2.8, 2.4, "QRS");
    });
    // 奥の腕
    part(() => { tube([[44, 33], [46, 42], [36, 42]], 4, 2.6, "NOPW"); });
    // 顔まわり
    const y = bob + 2;
    part(() => {
      ell(20, 20 + y, 3, 3.5, "LMN"); ell(50, 20 + y, 3, 3.5, "LMN");
      ell(35, 18 + y, 14, 13, "LMNO");
      // 白いひげ
      for (const s of [-1, 1]) {
        poly([[35 + s * 9, 17 + y], [35 + s * 18, 25 + y], [35 + s * 14, 25 + y], [35 + s * 16, 30 + y], [35 + s * 10, 28 + y], [35 + s * 8, 32 + y], [35 + s * 4, 27 + y]], "OPW");
      }
      ell(35, 29 + y, 7, 4, "OPW");
    });
    part(() => {
      ell(30.5, 19 + y, 6, 6.5, "cdef"); ell(39.5, 19 + y, 6, 6.5, "cdef"); ell(35, 24 + y, 8, 6, "cdef");
    });
    line(25, 11 + y, 34, 13 + y, "Q"); line(36, 13 + y, 45, 11 + y, "Q");
    line(26, 10 + y, 34, 12 + y, "1"); line(36, 12 + y, 44, 10 + y, "1");
    for (const x of [30, 40]) {
      if (f % 48 > 43) line(x - 2, 18 + y, x + 2, 18 + y, "K");
      else { ell(x, 18 + y, 2.6, 2.2, "j"); box(x - 1, 17 + y, 2, 3, "K"); px(x - 1, 17 + y, "W"); }
    }
    part(() => { ell(35, 25 + y, 5, 3.6, "mno"); }, "b");
    px(33, 24 + y, "p"); px(37, 24 + y, "p");
    line(32, 26 + y, 38, 26 + y, "q");
    if (chew) box(33, 27 + y, 5, 2, "1");
    // 葉と手
    part(() => {
      poly([[29, 30 + chew], [21, 28 + chew], [12, 32], [18, 39], [27, 37]], "uvwxy");
      line(13, 32, 30, 33 + chew, "y");
      for (const x of [18, 23]) { line(x, 33, x - 2, 30, "y"); line(x, 33, x - 2, 36, "y"); }
    });
    part(() => { tube([[27, 34], [22, 44], [28, 36]], 4, 2.6, "NOPW"); ell(29, 34 + chew, 3, 2.8, "QRST"); });
    if (chew) { glint(27, 29, "x"); glint(42, 31 + f % 8, "x"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return douc_langur_16bit;
},
function(){
const golden_pheasant_16bit = (() => {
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
    const fan = Math.max(0, Math.sin(p));
    const turn = Math.round(Math.sin(p * 2) * 2);
    const nod = f % 24 < 6 ? 1 : 0;
    const wave = Math.sin(p * 2) * 1.6;
    // 長い尾
    part(() => {
      tube(bez([36, 37], [48, 30], [56, 44 + wave], [63, 56 + wave], 16), 5.5, 1, "pqrst");
      for (let k = 0; k < 30; k++) {
        const x = 40 + (k * 11) % 21, y = 34 + (x - 40) * 0.9 + (k % 5) * 2 - 3;
        line(x, y, x + 1, y + 1, "m", "pqrst");
      }
    });
    part(() => {
      tube(bez([36, 42], [44, 42], [48, 52], [54 + wave, 61], 14), 3, 1, "234");
      tube(bez([38, 36], [52, 26 - wave], [58, 34], [63, 42 - wave], 14), 2.4, 1, "fghi");
    });
    // 脚
    part(() => {
      for (const x of [23, 31]) {
        cap(x, 47, x - 1, 57, 1.4, 1.2, "fgh");
        cap(x - 1, 58, x - 5, 59, 1, 1, "fgh"); cap(x - 1, 58, x + 2, 59, 1, 1, "fgh");
      }
    });
    // 胴（赤い腹）
    part(() => { ell(30, 40, 14, 10, "12345"); ell(27, 46, 8, 4, "234"); });
    // 背と翼
    part(() => { ell(37, 34, 10, 6, "ghij"); });
    part(() => {
      poly([[28, 35], [40, 34], [50, 41], [38, 46], [30, 43]], "ABCD");
      for (const [x, y] of [[33, 38], [38, 39], [36, 42], [42, 41]]) { line(x, y, x + 3, y + 1, "A"); px(x + 1, y - 1, "D"); }
      line(34, 45, 49, 42, "r");
    });
    part(() => { ell(31, 33, 6, 4, "uvwx"); for (let x = 27; x < 36; x += 3) px(x, 33, "y"); });
    // 縞の襟飾り
    const hx = 22 + turn, hy = 18 + nod;
    const w = fan * 4;
    part(() => {
      poly([[hx - 2, hy - 2], [hx + 9, hy - 2], [hx + 14 + w, hy + 9], [hx + 9 + w, hy + 18 + w * 0.5], [hx + 2, hy + 14], [hx - 4 - w * 0.6, hy + 11]], "cdef");
      for (let k = 0; k < 4; k++) {
        const r = 5 + k * 3.6 + w * k / 4;
        const pts = [];
        for (let i = 0; i <= 8; i++) { const a = -0.2 + i * 0.27; pts.push([hx + 1 + Math.cos(a) * r, hy + Math.sin(a) * r]); }
        tube(pts, 0.8, 0.8, "Q", "cdef");
      }
    });
    // 頭
    part(() => { ell(hx, hy + 1, 7, 6.5, "ghij"); ell(hx - 1, hy + 4, 4.5, 3.5, "cde"); });
    // 金の冠羽
    part(() => {
      tube(bez([hx - 4, hy - 3], [hx - 2, hy - 12], [hx + 10, hy - 11], [hx + 17, hy - 2 + wave], 14), 3, 1, "ghij");
      tube(bez([hx - 1, hy - 3], [hx + 5, hy - 8], [hx + 11, hy - 4], [hx + 14, hy + 4 + wave], 12), 2, 0.8, "ghij");
    });
    part(() => { poly([[hx - 6, hy], [hx - 13, hy + 4], [hx - 6, hy + 5]], "fghi"); }, "K");
    line(hx - 11, hy + 3, hx - 7, hy + 3, "r");
    ell(hx - 2, hy + 0.5, 2.6, 2.6, "j");
    if (f % 48 > 44) line(hx - 3, hy + 1, hx - 1, hy + 1, "K");
    else { box(hx - 3, hy, 2, 2, "K"); px(hx - 3, hy, "W"); }
    if (f % 24 >= 12 && f % 24 < 18) spark(hx + 8, hy - 9, 2);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return golden_pheasant_16bit;
},
function(){
const fairy_pitta_16bit = (() => {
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
    const jump = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
    const h = Math.round(jump * 7);
    const squash = t === 12 || t === 13 || t === 23 ? 1 : 0;
    const flick = f % 12 < 6 ? Math.round(Math.sin(f % 6 / 6 * Math.PI) * 4) : 0;
    const by = 36 - h + squash;
    // 地面の草と小石
    part(() => {
      for (const [x, s] of [[9, 0], [56, 1]]) {
        poly([[x - 3, 61], [x - 2, 55 - s], [x, 59], [x + 1, 53], [x + 3, 59], [x + 5, 56], [x + 5, 61]], "vwxy");
      }
      ell(18, 61, 2.5, 1.5, "LMN"); ell(46, 61, 2, 1.4, "klm");
    });
    // 脚
    part(() => {
      for (const x of [27, 37]) {
        const fy = 59 - h + (jump > 0.3 ? -2 : 0);
        cap(x, by + 12, x - 1, fy, 1.3, 1.1, "789");
        cap(x - 1, fy, x - 5, fy + 1, 1, 1, "789"); cap(x - 1, fy, x + 2, fy + 1, 1, 1, "789");
      }
    });
    // 尾
    part(() => {
      poly([[46, by], [61, by - 8 - flick], [63, by - 3 - flick], [50, by + 7]], "ABCD");
      line(58, by - 6 - flick, 61, by - 3 - flick, "Q");
    });
    // 体
    part(() => {
      ell(34, by, 19, 15 - squash, "lmno");
    });
    part(() => { ell(36, by + 9, 8, 6 - squash, "2345"); }, "d");
    // 緑の背
    part(() => {
      poly([[28, by - 15], [42, by - 12], [51, by - 3], [53, by + 4], [43, by + 1], [34, by - 6]], "uvwxy");
    });
    // 翼
    part(() => {
      const w = jump > 0.2 ? Math.round(jump * 5) : 0;
      poly([[32, by - 4], [44, by - 5], [55, by + 2 - w], [50, by + 7], [39, by + 7], [32, by + 2]], "uvwx");
      poly([[36, by - 1], [46, by - 1], [50, by + 3 - w * 0.5], [39, by + 3]], "BCDE");
      line(40, by + 5, 54, by + 3 - w, "A"); line(45, by + 6, 53, by + 3 - w, "Q");
      px(45, by + 3, "W"); px(46, by + 3, "W");
    });
    // 頭
    part(() => {
      ell(23, by - 9, 12, 11, "lmno");
    });
    poly([[13, by - 16], [20, by - 21], [30, by - 19], [35, by - 12], [25, by - 15]], "qrst", "klmno");
    line(16, by - 19, 30, by - 18, "s", "qrstlmno");
    line(22, by - 20, 33, by - 15, "Q", "qrstlmno");
    tube([[12, by - 10], [22, by - 11], [34, by - 7]], 3.4, 2.4, "QRS", "klmnoqrstuvwxy");
    // 目とくちばし
    if (t > 20) line(17, by - 10, 20, by - 10, "P");
    else { ell(18, by - 10, 2.5, 2.5, "K"); px(17, by - 11, "W"); px(18, by - 11, "W"); px(19, by - 9, "M"); }
    part(() => { poly([[12, by - 10], [4, by - 7], [12, by - 4]], "RSTU"); }, "K");
    line(5, by - 7, 11, by - 7, "Q");
    box(17, by - 5, 3, 2, "8");
    if (t >= 12 && t < 17) { const d = t - 11; glint(22 - d, 60 - d / 2, "N"); glint(42 + d, 60 - d / 2, "N"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return fairy_pitta_16bit;
},
function(){
const king_cobra_hood_16bit = (() => {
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
    const sx = Math.sin(p) * 4, hx = 34 + Math.round(sx), hy = 17 + Math.round(Math.cos(p * 2));
    const flick = f % 12 < 6 ? [2, 5, 7, 7, 5, 2][f % 6] : 0;
    // とぐろ
    part(() => { tube(bez([52, 52], [66, 48], [62, 62], [44, 61], 12), 4, 1.5, "pqrst"); });
    function ring(cy, rx, ry) {
      part(() => {
        const pts = [];
        for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU; pts.push([34 + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
        tube(pts, 5, 5, "qrstm");
        for (let k = 1; k < 24; k += 2) { line(pts[k][0], pts[k][1] - 4, pts[k][0] + 1, pts[k][1] + 1, "q", "rstm"); }
      });
    }
    ring(54, 20, 4);
    ring(48, 14, 3);
    // 持ち上げた胴と頭巾
    part(() => { tube(bez([34, 50], [34 - sx, 42], [34 + sx * 0.5, 34], [hx, hy + 8], 14), 7, 5, "rstdm"); });
    part(() => {
      poly([[hx - 4, hy - 4], [hx - 12, hy + 1], [hx - 18, hy + 10], [hx - 15, hy + 20], [hx - 7, hy + 28], [hx + 7, hy + 28], [hx + 15, hy + 20], [hx + 18, hy + 10], [hx + 12, hy + 1], [hx + 4, hy - 4]], "rstdm");
      for (let y = hy + 4; y < hy + 24; y += 4) {
        line(hx - 16, y + 3, hx - 9, y, "q", "rstdm"); line(hx + 9, y, hx + 16, y + 3, "q", "rstdm");
      }
      ell(hx - 10, hy + 9, 2.4, 3.4, "q"); ell(hx - 10, hy + 9, 1, 1.6, "n");
      ell(hx + 10, hy + 9, 2.4, 3.4, "q"); ell(hx + 10, hy + 9, 1, 1.6, "n");
    });
    // 腹の鱗
    part(() => {
      tube([[hx, hy + 7], [hx - sx * 0.4, hy + 18], [34 - sx * 0.3, 44], [34, 50]], 5.5, 6, "klmno");
      for (let y = hy + 9; y < 52; y += 3) line(hx - 8, y, hx + 8, y, "k", "klmno");
    }, "q");
    // 頭
    part(() => {
      ell(hx, hy, 9.5, 8, "rstdm");
      ell(hx, hy + 4, 6, 4, "stdm");
    });
    line(hx - 3, hy - 7, hx, hy - 4, "q"); line(hx + 3, hy - 7, hx, hy - 4, "q");
    for (const s of [-1, 1]) {
      const ex = hx + s * 5;
      ell(ex, hy - 1, 2.6, 2.2, "i");
      box(ex, hy - 2, 1, 3, "K"); px(ex - 1, hy - 2, "W");
      line(ex - s * 3, hy - 5, ex + s * 3, hy - 3, "p");
    }
    px(hx - 2, hy + 3, "p"); px(hx + 2, hy + 3, "p");
    line(hx - 6, hy + 5, hx - 3, hy + 6, "p"); line(hx - 3, hy + 6, hx + 3, hy + 6, "p"); line(hx + 3, hy + 6, hx + 6, hy + 5, "p");
    // 二股の舌
    if (flick) {
      part(() => {
        const y = hy + 7;
        line(hx, y, hx, y + flick, "3"); line(hx + 1, y, hx + 1, y + flick - 1, "4");
        line(hx, y + flick, hx - 2, y + flick + 2, "3"); line(hx + 1, y + flick, hx + 3, y + flick + 2, "3");
      }, null);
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
return king_cobra_hood_16bit;
},
function(){
const sea_hare_16bit = (() => {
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
    const stretch = Math.round(Math.sin(p * 2) * 2);
    const bump = x => Math.round(Math.sin(p * 2 - x * 0.22) * 2);
    const slide = Math.floor(f / 2) % 24;
    // 海底の小石と海藻
    part(() => {
      for (let k = 0; k < 4; k++) {
        const x = 8 + (k * 14 + 48 - slide * 2) % 48;
        ell(x, 59 + k % 2, 3.5 - k % 2, 2, k % 2 ? "LMN" : "klm");
      }
    });
    part(() => { const w = Math.sin(p) * 2; tube([[58, 60], [61, 52], [57 + w, 45], [60 + w, 39]], 2, 1, "uvwx"); });
    // 体
    part(() => {
      tube([[16 - stretch, 46], [23, 43 + bump(23)], [35, 40 + bump(35)], [46, 44 + bump(46)], [56 + stretch * 0.5, 52]], 9, 3.5, "z()*");
      ell(34, 43 + bump(34) * 0.5, 17, 12, "z()*");
    });
    // 足の縁
    part(() => {
      const pts = [];
      for (let x = 14; x <= 56; x += 6) pts.push([x, 53 + bump(x * 2) * 0.7]);
      tube(pts, 3.2, 2.2, "(sdm");
    });
    // 背のひらひら膜
    part(() => {
      const pts = [[24, 36 + bump(23)]];
      for (let x = 26; x <= 50; x += 3) pts.push([x, 25 + (x > 40 ? (x - 40) * 1.1 : 0) + bump(x * 1.6) + ((x % 6) === 2 ? -3 : 1)]);
      pts.push([53, 43 + bump(52)], [44, 39 + bump(44)], [32, 36 + bump(32)]);
      poly(pts, "()*9");
      for (let x = 29; x < 48; x += 5) line(x, 29 + bump(x * 1.6), x + 2, 39 + bump(x), "z", "()*9");
    });
    part(() => {
      tube([[23, 39 + bump(23)], [31, 37 + bump(31)], [40, 39 + bump(40)], [51, 47 + bump(48)]], 2.2, 1.6, "()*9");
    });
    // 頭と角
    const h = bump(12);
    part(() => { tube(bez([22, 38 + h], [23, 30], [23 + h, 26], [27 + h, 21 + h], 8), 2.8, 1.7, "z()*"); });
    part(() => { ell(19 - stretch, 44 + h * 0.5, 9.5, 9, "z()*9"); });
    part(() => { tube(bez([17 - stretch, 38 + h], [14, 30], [13 - h, 26], [11 - h * 0.5, 21 - h], 8), 3, 1.7, "z()*9"); });
    part(() => { ell(11 - stretch * 0.5, 50 + h * 0.5, 4, 2.8, "()*9"); });
    eye(16 - stretch, 41 + Math.round(h * 0.5), f % 48 > 44);
    box(17 - stretch, 46 + Math.round(h * 0.5), 3, 2, "7");
    line(11 - stretch, 47, 14 - stretch, 48, "z");
    // 斑点
    for (const [x, y] of [[29, 45], [35, 49], [42, 45], [48, 49], [32, 41], [39, 42], [25, 49]]) {
      const yy = y + Math.round(bump(x) * 0.5);
      box(x, yy, 2, 2, "*"); px(x + 1, yy + 1, "z");
    }
    const t = f % 24;
    for (const [x, y] of [[36, 22], [51, 25]]) {
      const yy = y - (t + (x > 40 ? 12 : 0)) % 24 / 3;
      glint(x, yy - 1, "C"); glint(x - 1, yy, "D"); glint(x + 1, yy, "C"); glint(x, yy + 1, "C");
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
return sea_hare_16bit;
},
function(){
const sea_squirt_16bit = (() => {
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
    const open = (Math.sin(p * 2) + 1) / 2;
    const open2 = (Math.sin(p * 2 + 2) + 1) / 2;
    const br = Math.sin(p * 2) * 0.8;
    // 岩
    part(() => {
      poly([[6, 61], [9, 54], [18, 51], [30, 53], [45, 50], [57, 53], [63, 61]], "LMNN");
      line(14, 55, 20, 59, "L"); line(48, 53, 44, 58, "L");
      ell(12, 55, 3, 1.5, "vwx"); ell(55, 55, 4, 1.8, "vwx");
    });
    // 水管
    function siphon(x0, y0, x1, y1, o) {
      part(() => {
        tube([[x0, y0], [x1, y1]], 7, 4.5, "2acd");
        ell(x1, y1, 5 + o * 1.5, 3 + o, "4de5");
        ell(x1, y1, 1.5 + o * 2.5, 0.6 + o * 1.8, "1");
      });
    }
    siphon(27, 29, 21, 12, open);
    siphon(41, 30, 48, 17, open2);
    // 本体
    part(() => { ell(34, 40, 19 + br, 17, "2acd"); });
    const knobs = [[18, 33, 4], [17, 44, 4.5], [22, 52, 4], [33, 55, 4.5], [45, 52, 4], [51, 43, 4.5], [50, 32, 4], [34, 25, 4], [27, 36, 4.5], [40, 37, 4.5], [31, 45, 5], [44, 45, 3.5], [23, 43, 3]];
    for (const [x, y, r] of knobs) {
      const dx = (x - 34) / 19 * br;
      part(() => { ell(x + dx, y, r, r * 0.85, x < 36 && y < 45 ? "acde5" : "2acde"); px(x + dx - 1, y - 2, "f"); }, "2");
    }
    line(28, 27, 33, 31, "a"); line(37, 49, 40, 53, "a");
    // 泡
    for (const [x, y, off] of [[21, 9, 0], [21, 9, 12], [48, 14, 6], [48, 14, 18]]) {
      const t = (f + off) % 24;
      const yy = y - t * 0.25, xx = x + Math.sin(t * 0.5) * 2 - (x < 34 ? t * 0.3 : -t * 0.3);
      const r = t < 6 ? 1 : 2;
      for (let k = 0; k < 8; k++) glint(xx + Math.cos(k * TAU / 8) * r, yy + Math.sin(k * TAU / 8) * r, k > 3 && k < 7 ? "D" : "C");
      if (r > 1) glint(xx - 1, yy - 1, "W");
    }
    glint(25, 34, "f"); glint(26, 34, "j");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return sea_squirt_16bit;
},
function(){
const tiger_beetle_16bit = (() => {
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
    // 右へ走る → 止まって振り返る → 左へ走る → 振り返る
    const half = f % 24, mir = f >= 24;
    const run = half < 10 ? half / 10 : 1;
    const moving = half < 10;
    const look = half >= 13 && half < 22;
    const off = Math.round(-2 + run * 4);
    const bob = moving ? half % 2 : 0;
    const X = x => mir ? 69 - (x + off) : x - 2 + off;
    const P = pts => pts.map(q => [X(q[0]), q[1] + bob]);
    const seg = (pts, r0, r1, ramp) => tube(P(pts), r0, r1, ramp);
    const gait = i => moving ? ((half + i * 2) % 4 < 2 ? 2 : -2) : 0;
    // 地面の小石
    part(() => { ell(10, 60, 2.5, 1.5, "klm"); ell(34, 61, 1.8, 1.2, "LMN"); ell(57, 60, 2.5, 1.5, "klm"); });
    // 奥の脚
    part(() => {
      seg([[28, 41], [20 + gait(1), 32], [14 + gait(1), 54 - bob]], 1.6, 1, "uvw");
      seg([[36, 41], [37 + gait(0), 34], [34 + gait(0), 55 - bob]], 1.6, 1, "uvw");
      seg([[42, 41], [52 + gait(1), 33], [55 + gait(1), 54 - bob]], 1.6, 1, "uvw");
    });
    // 翅と腹
    part(() => {
      poly(P([[8, 39], [13, 29], [23, 24], [33, 27], [38, 36], [35, 45], [22, 47], [12, 45]]), "ABCDE");
      seg([[13, 35], [22, 29], [33, 31]], 3, 2, "234");
      seg([[11, 41], [23, 37], [36, 38]], 1, 1, "vxy");
      for (const [x, y] of [[16, 41], [25, 43], [31, 35], [19, 33]]) ell(X(x), y + bob, 2.2, 1.7, "OPW");
    });
    // 胸
    part(() => { ell(X(39), 37 + bob, 6, 6.5, "uvwxy"); ell(X(39), 34 + bob, 4, 2.5, "3de"); });
    // 頭・触角・大顎
    const hx = 48, hy = 33;
    part(() => {
      const a = moving ? Math.sin(half * 2) * 2 : 0;
      if (look) {
        seg([[hx - 2, hy - 7], [hx - 8, hy - 17], [hx - 18, hy - 15]], 1, 0.8, "RST");
        seg([[hx + 2, hy - 7], [hx + 1, hy - 19], [hx - 8, hy - 22]], 1, 0.8, "RST");
      } else {
        seg([[hx, hy - 7], [hx + 4, hy - 17 + a], [hx + 12, hy - 15 + a]], 1, 0.8, "RST");
        seg([[hx - 3, hy - 7], [hx - 2, hy - 19 - a], [hx + 6, hy - 22 - a]], 1, 0.8, "RST");
      }
    });
    part(() => { ell(X(hx), hy + bob, 9, 8.5, "uvwxy"); });
    const snap = !moving && half % 4 < 2 ? 1 : 0;
    part(() => {
      if (look) {
        seg([[hx - 4, hy + 6], [hx - 7 - snap, hy + 11], [hx - 2, hy + 13]], 2, 0.8, "lmnoW");
        seg([[hx + 4, hy + 6], [hx + 7 + snap, hy + 11], [hx + 2, hy + 13]], 2, 0.8, "lmnoW");
      } else {
        seg([[hx + 6, hy + 3], [hx + 12, hy + 4 - snap], [hx + 13, hy + 10]], 2.2, 0.8, "lmnoW");
        seg([[hx + 4, hy + 6], [hx + 8, hy + 10 + snap], [hx + 12, hy + 11]], 2, 0.8, "klmn");
      }
    });
    // 複眼
    for (const ex of look ? [hx - 6, hx + 6] : [hx + 3]) {
      part(() => { ell(X(ex), hy - 2 + bob, 4.2, 4.6, "RSTU"); });
      box(X(ex) - 1, hy - 4 + bob, 2, 2, "W"); px(X(ex) + 1, hy + bob, "D");
    }
    if (!look) { ell(X(hx - 6), hy - 4 + bob, 2, 2.5, "RST"); }
    // 手前の脚
    part(() => {
      seg([[29, 43], [18 + gait(0), 40], [15 + gait(0), 51], [12 + gait(0), 60 - bob]], 2, 1, "vwxy");
      seg([[37, 43], [44 + gait(1), 49], [40 + gait(1), 60 - bob], [44 + gait(1), 60 - bob]], 2, 1, "vwxy");
      seg([[43, 42], [56 + gait(0), 42], [55 + gait(0), 53], [58 + gait(0), 60 - bob]], 2, 1, "vwxy");
    });
    // 金属光沢
    glint(X(19), 28 + bob, "W"); glint(X(20), 27 + bob, "E"); glint(X(21), 27 + bob, "E"); glint(X(45), 27 + bob, "j");
    if (f % 12 < 6) spark(X(26), 27 + bob, 1, "E");
    if (moving && half > 2) for (const y of [34, 42, 50]) { glint(X(7), y, "N"); glint(X(8), y, "N"); glint(X(9), y, "M"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N * TAU);
    flush();
    return canvas;
  };
})();
return tiger_beetle_16bit;
},
function(){
const allosaurus_16bit = (() => {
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
    const roar = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
    const shake = roar === 1 ? f % 2 : 0;
    const breathe = Math.round(Math.sin(p * 2));
    const hx = Math.round(-roar * 1) + 2, hy = Math.round(-roar * 2) + shake;
    const tail = Math.sin(p) * 2 - roar * 4;
    // 尾
    part(() => {
      tube(bez([38, 32], [48, 30], [54, 38 + tail], [59, 27 + tail], 16), 8, 1.5, "[]{{");
      for (let k = 0; k < 4; k++) line(44 + k * 4, 28 + (tail * k) / 6, 45 + k * 4, 34 + (tail * k) / 6, "1", "]{}");
    });
    // 奥の脚
    part(() => {
      tube([[35, 37], [30, 46], [36, 54], [33, 59]], 4.5, 2, "[]{");
      cap(33, 59, 27, 60, 1.8, 1.2, "[]{");
    });
    // 胴
    part(() => {
      tube([[24, 30 + hy * 0.3], [33, 34], [42, 35]], 9, 9 + breathe * 0.4, "[]{}");
      tube([[21, 33], [30, 41], [40, 42]], 4, 2.5, "klmn");
      for (let x = 30; x < 46; x += 5) line(x, 25, x - 2, 31, "1", "]{}}");
    });
    // 首
    part(() => { tube([[29, 32], [21 + hx, 25 + hy * 0.6], [20 + hx, 19 + hy]], 8, 6, "[]{}"); });
    // 下あご
    const j = roar * 8;
    part(() => {
      tube([[21 + hx, 23 + hy], [13 + hx, 25 + hy + j * 0.6], [6 + hx, 24 + hy + j]], 4.5, 2.4, "]{}^");
    });
    if (roar > 0) {
      part(() => { poly([[20 + hx, 20 + hy], [6 + hx, 20 + hy], [7 + hx, 23 + hy + j], [15 + hx, 24 + hy + j * 0.6]], "1"); }, null);
      line(9 + hx, 22 + hy + j, 16 + hx, 23 + hy + j * 0.5, "7"); line(10 + hx, 22 + hy + j - 1, 15 + hx, 22 + hy + j * 0.5, "8");
      for (let x = 7; x < 17; x += 3) px(x + hx, Math.round(22 + hy + j - (x - 7) * 0.25 * roar) - 1, "W");
    }
    // 頭
    part(() => {
      poly([[26 + hx, 17 + hy], [22 + hx, 10 + hy], [16 + hx, 10 + hy], [5 + hx, 13 + hy], [3 + hx, 17 + hy], [5 + hx, 21 + hy], [18 + hx, 22 + hy], [25 + hx, 24 + hy]], "]{}}^");
      line(8 + hx, 13 + hy, 15 + hx, 11 + hy, "e");
    });
    part(() => { poly([[14 + hx, 11 + hy], [17 + hx, 5 + hy], [21 + hx, 11 + hy]], "{}^^"); poly([[22 + hx, 12 + hy], [26 + hx, 8 + hy], [26 + hx, 14 + hy]], "]{}"); });
    for (let x = 6; x < 18; x += 3) { px(x + hx, 22 + hy, "W"); if (roar > 0) px(x + hx, 23 + hy, "W"); }
    line(6 + hx, 21 + hy, 19 + hx, 22 + hy, "1");
    ell(17 + hx, 15 + hy, 2.6, 2.2, "i");
    box(16 + hx, 14 + hy, 2, 3, "K"); px(16 + hx, 14 + hy, "W");
    line(13 + hx, 11 + hy + roar, 21 + hx, 13 + hy, "1");
    px(6 + hx, 15 + hy, "1"); px(7 + hx, 15 + hy, "1");
    // 小さな腕
    part(() => {
      const a = roar * 3;
      tube([[27, 38], [22, 45 - a], [16, 43 - a]], 3, 1.6, "]{}}");
      line(16, 43 - a, 13, 42 - a, "o"); line(16, 44 - a, 13, 46 - a, "o"); line(17, 45 - a, 16, 48 - a, "o");
    });
    // 手前の脚
    part(() => {
      ell(40, 39, 8, 9, "[]{}");
      tube([[39, 42], [35, 50], [43, 53], [40, 59]], 5, 2.4, "]{}}");
      cap(40, 59, 32, 60, 2.4, 1.4, "]{}}");
      for (const x of [31, 35, 39]) { px(x, 62, "o"); px(x - 1, 62, "m"); }
    });
    // 咆哮
    if (roar === 1) {
      const d = f % 4;
      for (const [x, y, dx, dy] of [[4, 27, -0.3, 0.3], [5, 33, -0.2, 1], [8, 37, 0.2, 1]]) {
        for (let k = 0; k < 3; k++) glint(x + dx * (d + k), y + dy * (d + k), k ? "M" : "N");
      }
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
return allosaurus_16bit;
}
]);
