window.pixelBatch("5381-hi",[
function(){
const balsam_pods_hi = (() => {
  // はじけるホウセンカの実　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU, sw = Math.round(Math.sin(a) * 1.2 * Z) / Z;
    const burst = f >= 20 && f < 42;
    function leaf(x, y, x2, y2, w, id) {
      const mx = (x + x2) / 2, my = (y + y2) / 2, dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy);
      const nx = -dy / L * w, ny = dx / L * w;
      const at = (t, s) => [x + dx * t + nx * s, y + dy * t + ny * s];
      part(() => {
        const p = [[x, y], at(0.18, 0.62), at(0.38, 1), at(0.6, 0.86), at(0.8, 0.5), [x2, y2], at(0.8, -0.5), at(0.6, -0.86), at(0.38, -1), at(0.18, -0.62)];
        poly(p, sl(GRN, 0.8), "leaf");
        poly([[x, y], at(0.38, 1), at(0.8, 0.5), [x2, y2]], sl(GRN, 0.2, 2.8), "leaf", true);
        line(x, y, x + dx * 0.88, y + dy * 0.88, at5(GRN, 4), 0.28, true);
        for (let i = 1; i < 5; i++) for (const s of [0.66, -0.66]) {
          const u = i * 0.17, q = at(u + 0.14, s);
          line(x + dx * u, y + dy * u, q[0], q[1], at5(GRN, s > 0 ? 1 : 3), 0.18, true);
        }
      }, at5(GRN, 0), "leaf" + id);
    }
    part(() => {
      const p = bez([30, 61], [34, 46], [26, 30], [29 + sw, 17], 18);
      path(p, 2.7, 1.4, LIME.subarray(0, 18), "leaf");
      for (let i = 2; i < 18; i += 4) line(p[i][0] - 2.4, p[i][1], p[i][0] + 2.2, p[i][1] - 0.6, at5(RED, 1), 0.22, true);
      for (let i = 1; i < 17; i += 2) dot(p[i][0] - 1.2, p[i][1], 0.4, at5(LIME, 4), true);
    }, at5(GRN, 0));
    leaf(30, 52, 8, 43, 6, 1);
    leaf(32, 55, 56, 50, 6, 2);
    leaf(29, 29, 10, 20, 4.5, 3);
    leaf(29, 24, 50, 13, 4.5, 4);
    let n = 0;
    for (const [bx, y] of [[29, 14], [20, 13]]) {
      const x = bx + sw;
      if (bx < 25) line(28 + sw, 21, x, y + 3, at5(GRN, 2), 0.45);
      part(() => {
        for (let i = 0; i < 5; i++) {
          const q = -Math.PI / 2 + i * TAU / 5, cx = bx + Math.cos(q) * 4, cy = y + Math.sin(q) * 3.4;
          part(() => {
            ell(cx, cy, 4, 3.5, sl(RED, 0.6), "soft");
            for (const d of [-0.3, 0, 0.3]) line(bx + Math.cos(q + d) * 2.2, y + Math.sin(q + d) * 1.9, bx + Math.cos(q + d * 0.8) * 5.6, y + Math.sin(q + d * 0.8) * 4.8, at5(RED, 1), 0.18, true);
          }, at5(RED, 0));
        }
      }, at5(RED, 0), "flower" + bx, sw, 0);
      part(() => {
        ell(bx, y, 2.1, 1.9, sl(GOLD, 1.6), "stone");
        for (let i = 0; i < 5; i++) { const q = i * TAU / 5; dot(bx + Math.cos(q) * 1.2, y + Math.sin(q), 0.42, at5(GOLD, 4)); }
        dot(bx - 0.8, y - 0.8, 0.45, W);
      }, at5(ORG, 1), "eye" + bx, sw, 0);
    }
    function pod(x, y, s, j) {
      part(() => {
        const X = x + j;
        const p = [[X - 1, y - 9 * s], [X + 2.4 * s, y - 7 * s], [X + 4.4 * s, y - 3.6 * s], [X + 5.6 * s, y + 2 * s], [X + 4 * s, y + 6 * s], [X + 1.4 * s, y + 8.6 * s], [X - 1, y + 11 * s], [X - 4 * s, y + 7.4 * s], [X - 6 * s, y + 2 * s], [X - 5.2 * s, y - 2.6 * s], [X - 3.4 * s, y - 6.4 * s]];
        poly(p, LIME, "leaf");
        ell(X - 2.4 * s, y - 1 * s, 2.4 * s, 5.4 * s, sl(LIME, 1.6), "leaf", true);
        for (const [o, b] of [[-0.6, -1.6], [2.4, 1.2], [-3.4, -1.4]]) {
          const c = bez([X - 1, y - 8.4 * s], [X + (o + b) * s, y - 3 * s], [X + (o + b) * s, y + 4 * s], [X - 1, y + 10 * s], 12);
          curve(c, at5(LIME, 1), 0.2, true);
          curve(c.map(q => [q[0] - 0.55, q[1]]), at5(LIME, 4), 0.18, true);
        }
        for (let i = 0; i < 14; i++) dot(X + ((i * 7) % 9 - 4.5) * s * 0.9, y + ((i * 5) % 15 - 7) * s, 0.24, at5(LIME, 4), true);
        ell(X - 3.4 * s, y - 2.6 * s, 0.8 * s, 1.8 * s, W, 0, true);
      }, at5(GRN, 0));
    }
    line(30, 34, 17, 29, at5(GRN, 2), 0.45); line(30, 33.2, 17, 28.2, at5(GRN, 3), 0.25);
    pod(16, 36, 0.8, 0);
    line(29, 33, 43, 27, at5(GRN, 2), 0.45); line(29, 32.2, 43, 26.2, at5(GRN, 3), 0.25);
    const cx = 44, cy = 36;
    if (!burst) {
      const s = f >= 42 ? 0.35 + (f - 42) * 0.12 : f < 6 ? 0.95 + f * 0.015 : 1.05 + (f - 6) * 0.012;
      const j = f > 11 && f < 20 ? (f % 2 ? 0.8 : -0.8) : 0;
      pod(cx, cy, Math.min(s, 1.2), j);
    } else {
      const t = f - 20, c = Math.min(1, (t + 1) / 4);
      for (const [dir, ang] of [[-1, 2.4], [1, 0.75], [-1, 3.6], [1, -0.4], [1, 1.75]]) {
        const p = [];
        for (let i = 0; i <= 14; i++) {
          const u = i / 14, th = ang + dir * u * u * 5 * c, r = 0.82 * (1 - u * 0.45);
          const last = p.length ? p[p.length - 1] : [cx, cy - 4];
          p.push([last[0] + Math.cos(th) * r, last[1] + Math.sin(th) * r]);
        }
        part(() => {
          path(p, 2, 0.9, sl(LIME, 0.6), "leaf");
          curve(p, at5(LIME, 4), 0.2, true);
        }, at5(GRN, 0));
      }
      if (t < 17) {
        for (let i = 0; i < 10; i++) {
          const q = i * TAU / 10 + 0.3, r = 7 + t * (1.5 + (i % 3) * 0.4);
          const x = cx + Math.cos(q) * r, y = cy - 4 + Math.sin(q) * r + t * t * 0.04;
          if (x > 7 && x < 59 && y > 7 && y < 59) {
            part(() => { ell(x, y, 1.9, 1.7, sl(BRN, 0.8), "stone"); dot(x - 0.7, y - 0.7, 0.45, at5(TAN, 3)); });
            if (t < 6) line(x - Math.cos(q) * 5.4, y - Math.sin(q) * 5.4, x - Math.cos(q) * 2.8, y - Math.sin(q) * 2.8, at5(GOLD, 2), 0.25);
          }
        }
      }
      if (t < 4) spark(cx, cy - 3, 5.4 - t, at5(GOLD, 2), at5(GOLD, 4));
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return balsam_pods_hi;
},
function(){
const mirage_oasis_hi = (() => {
  // 揺らぐ蜃気楼　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  let palms = null;
  function scene(f) {
    const a = f / N * TAU;
    const fade = Math.max(0, Math.sin(a - 1.6));
    part(() => {
      ell(10, 27, 4.6, 4.6, sl(GOLD, 2), "soft");
      ell(8.8, 25.6, 1.6, 1.6, at5(GOLD, 4));
    }, at5(GOLD, 1), "sun");
    if (!palms) {
      // 逆さの椰子と水面は一度だけ描き、行ごとにずらして揺らす
      const main = G, L = newLayer();
      G = L;
      part(() => {
        ell(34, 13, 25, 5.2, sl(BLUE, 2), "soft");
        ell(34, 11.4, 20, 3.2, sl(BLUE, 3), "soft");
        for (let i = 0; i < 9; i++) {
          const x = 13 + i * 5, y = 14.6 - (i % 3) * 2.2;
          line(x, y, x + 3.4, y, i % 2 ? W : at5(BLUE, 4), 0.22, true);
        }
      }, at5(BLUE, 1));
      function palm(x, y, len, sc) {
        const tx = x + 4 * sc, ty = y + len;
        const trunk = bez([x, y], [x - 2, y + len * 0.4], [x + 2, y + len * 0.7], [tx, ty], 12);
        part(() => {
          path(trunk, 2.4 * sc, 1.4 * sc, sl(BRN, 0.6), "wood");
          for (let i = 1; i < 12; i += 2) line(trunk[i][0] - 2.6, trunk[i][1] - 0.7, trunk[i][0] + 2.6, trunk[i][1] + 0.3, at5(BRN, 1), 0.2, true);
        });
        for (const [dx, dy] of [[-12, -5], [-10, 4], [-3, 8], [7, 7], [12, 0], [9, -7]]) {
          part(() => {
            const p = bez([tx, ty], [tx + dx * sc * 0.3, ty + (dy + 5) * sc * 0.6], [tx + dx * sc * 0.8, ty + (dy + 4) * sc], [tx + dx * sc, ty + dy * sc * 0.6], 10);
            path(p, 1.3 * sc, 0.4, sl(GRN, 0.8), "leaf");
            for (let i = 1; i < 10; i++) {
              const vx = p[i + 1][0] - p[i][0], vy = p[i + 1][1] - p[i][1], l = Math.hypot(vx, vy) || 1;
              const w = (3.2 - Math.abs(i - 5) * 0.3) * sc;
              for (const s of [1, -1]) seg(p[i][0], p[i][1], p[i][0] + (vx / l - vy / l * s) * w * 0.75, p[i][1] + (vy / l + vx / l * s) * w * 0.75, 0.75, 0.2, sl(GRN, s > 0 ? 0.6 : 1.4), "leaf");
            }
            curve(p, at5(GRN, 4), 0.2, true);
          }, at5(GRN, 0));
        }
        part(() => {
          ell(tx - 1.2, ty, 2 * sc, 2 * sc, BRN, "stone");
          ell(tx + 2, ty + 1, 2 * sc, 2 * sc, sl(ORG, 0, 3), "stone");
        });
      }
      palm(21, 15, 13, 0.85);
      palm(43, 14, 18, 0.95);
      G = main;
      palms = L;
    }
    const d = G.d, s = palms.d;
    for (let Y = palms.y0; Y <= palms.y1; Y++) {
      const y = Y / Z;
      const amp = (y > 14 ? 1 : 0.4) + fade * 2.6 + (y > 34 ? 1 : 0);
      const dx = Math.round(Math.sin(y * 0.75 - a * 3) * amp * Z);
      if (fade > 0.2 && ((Y + Math.floor(f / 2) * 2) % 12) < fade * 7.5) continue;
      for (let X = palms.x0; X <= palms.x1; X++) {
        const c = s[Y * S + X], nx = X + dx;
        if (c && nx >= LO && nx <= HI) put(nx, Y, c);
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = 40 + i * 3, x = 18 + i * 13 + Math.sin(a * 2 + i * 2) * 3;
      const p = [];
      for (let k = 0; k <= 11; k++) p.push([x + k, y + Math.sin(k * 0.9 + a * 4) * 0.8]);
      curve(p, i === 1 ? at5(BLUE, 3) : at5(GOLD, 3), 0.28);
      curve(p.slice(2, 7).map(q => [q[0], q[1] + 1.3]), i === 1 ? at5(BLUE, 4) : at5(GOLD, 4), 0.18);
    }
    part(() => {
      poly([[5, 55], [8, 52], [12, 50], [17, 48.6], [22, 48], [27, 49.4], [32, 51], [37, 49], [43, 47], [48, 47.4], [53, 49], [57, 51.6], [61, 55], [58, 60], [8, 60]], sl(TAN, 1), "sand");
      poly([[7, 57], [20, 53], [34, 57], [46, 54], [59, 57], [57, 60], [9, 60]], ramp("c4561c cda066 eac68a"), "sand");
      curve([[22, 49], [26, 50.6], [30, 53], [33, 55.6]], at5(TAN, 4), 0.35, true);
      curve([[43, 48], [47, 49.6], [52, 52], [56, 54]], at5(TAN, 4), 0.35, true);
      curve([[10, 55], [15, 53.4], [20, 53], [27, 55]], at5(TAN, 4), 0.2, true);
      curve([[36, 58], [42, 56], [48, 55.4], [54, 57]], at5(TAN, 1), 0.2, true);
    }, 0, "sand");
    part(() => {
      seg(14, 50.4, 14, 43, 1.7, 1.7, GRN, "soft");
      seg(14, 47, 11, 46.4, 1, 1, GRN); seg(11, 46.4, 11, 43.6, 1, 1, GRN);
      seg(14, 48.2, 17, 47.4, 1, 1, GRN); seg(17, 47.4, 17, 44.8, 1, 1, GRN);
      line(13.6, 43, 13.6, 50, at5(GRN, 1), 0.18, true); line(14.8, 43, 14.8, 50, at5(GRN, 1), 0.18, true);
      for (const [x, y] of [[13, 44], [15, 46], [13, 48], [11, 44.4], [17, 45.4], [15.2, 49.4]]) dot(x, y, 0.25, at5(WHT, 3), true);
      dot(14, 42, 0.8, at5(PINK, 2));
    }, at5(GRN, 0), "cactus");
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mirage_oasis_hi;
},
function(){
const lichen_rock_hi = (() => {
  // 岩を彩る地衣類　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU, grow = Math.round((1 - Math.cos(a)) / 2 * 8) / 8;
    const sage = ramp("3c6458 5e8c76 90bc98 c8e4b8 eef8d8");
    part(() => {
      poly([[5, 57], [6, 49], [7, 42], [10, 36], [14, 30], [18, 27], [23, 23], [29, 21.6], [36, 20], [42, 22], [48, 25], [52, 29], [56, 35], [59, 41], [61, 48], [60, 53], [59, 57], [50, 60], [33, 60.4], [15, 60]], sl(GRY, 0.8), "stone");
      poly([[14, 30], [23, 23], [36, 20], [48, 25], [43, 29], [38, 31], [31, 30], [24, 32], [19, 30]], sl(GRY, 2.6), "stone", true);
      poly([[48, 25], [56, 35], [61, 48], [59, 57], [47, 59], [45, 43], [38, 31]], sl(GRY, 0.6, 2.4), "stone", true);
      for (const c of [[[24, 32], [21.6, 37], [21, 43], [25, 49], [23.6, 53], [23, 57]], [[45, 43], [41, 46], [39, 47], [40.6, 50], [40, 52]], [[38, 31], [45, 43], [47, 51], [47, 59]], [[9, 47], [14, 46], [17, 49]]]) {
        curve(c, at5(GRY, 0), 0.22, true);
        curve(c.map(q => [q[0] + 0.6, q[1] + 0.3]), at5(GRY, 4), 0.18, true);
      }
      for (let i = 0; i < 70; i++) dot(8 + (i * 23) % 51 + (i % 4) * 0.3, 24 + (i * 17) % 35, i % 5 ? 0.3 : 0.6, i % 3 ? at5(GRY, 1) : at5(GRY, 4), true);
      function patch(x, y, r, col, seed) {
        const R = r * (0.68 + 0.42 * grow);
        area(x - R - 2, y - R - 2, x + R + 2, y + R + 2, (i, j, X, Y) => {
          const q = Math.atan2(j - y, i - x), d = Math.hypot(i - x, (j - y) * 1.15);
          const e = R + Math.sin(q * 7 + seed) * 0.55 + Math.sin(q * 11 + seed * 2) * 0.4 + Math.sin(q * 19 + seed) * 0.2;
          if (d > e + 0.45) return 0;
          if (d > e) return at5(GRY, 0);
          const u = d / e, n = nz(X + seed * 17, Y) * 0.16 + (wn(X, Y) > 0.9 ? 0.16 : 0) - ((i - x) + (j - y)) / R * 0.12;
          let v;
          if (u > 0.82) v = 0.82 - (u > 0.92 ? 0.12 : 0);
          else if (u > 0.54) v = 0.5 + Math.sin(q * 16 + seed) * 0.12;
          else if (u > 0.3) v = 0.26;
          else v = 0.62;
          return pick(col, v + n, X, Y);
        }, true);
        for (let k = 0; k < 5; k++) {
          const q = k * TAU / 5 + seed;
          part(() => { dot(x + Math.cos(q) * R * 0.2, y + Math.sin(q) * R * 0.17, 0.65, at5(col, 3)); });
        }
      }
      patch(19, 40, 9, ORG, 1);
      patch(39, 30, 8, sage, 3);
      patch(32, 49, 9.5, sage, 5);
      patch(50, 46, 8, ORG, 2);
      patch(29, 28, 5, ORG, 4);
      patch(13, 53, 5.5, sage, 2);
    }, 0, "rock" + grow);
    function cup(x, y, h) {
      const H = h * (0.3 + 0.7 * grow);
      part(() => {
        seg(x, y, x, y - H, 1.1, 1.4, sage, "stone");
        poly([[x - 1.2, y - H + 2], [x - 4, y - H - 2], [x + 4, y - H - 2], [x + 1.2, y - H + 2]], sage, "stone");
        ell(x, y - H - 2, 4.1, 1.9, sl(sage, 2.4), "stone");
        ell(x, y - H - 1.9, 2.8, 1.15, sl(sage, 0, 2));
        for (let i = 0; i < 6; i++) dot(x - 1 + (i % 2) * 1.8, y - (H * i / 6), 0.28, at5(sage, 4), true);
      }, hex("#24403c"), "cup" + x + grow);
      if (grow > 0.6) {
        for (const d of [-3.2, 0, 3.2]) part(() => { dot(x + d, y - H - (d ? 2.8 : 3.7), 0.9, at5(RED, 2)); dot(x + d - 0.3, y - H - (d ? 3.1 : 4), 0.3, at5(RED, 4)); }, at5(RED, 0));
      }
    }
    cup(20, 29, 10);
    cup(27, 25, 13);
    cup(46, 28, 11);
    cup(53, 34, 7);
    part(() => {
      for (const [x, y, r] of [[9, 59, 3], [14, 60, 2.2], [54, 59, 3.4], [58, 60, 2]]) {
        part(() => {
          ell(x, y, r, r * 0.8, GRN, "leaf");
          for (let i = 0; i < 9; i++) { const q = i * 2.4; dot(x + Math.cos(q) * r * 0.7, y + Math.sin(q) * r * 0.5, 0.45, at5(GRN, q % TAU > 3.14 ? 4 : 1), true); }
        }, at5(GRN, 0));
      }
    }, at5(GRN, 0), "moss");
    if (f % 24 < 8) spark(34, 22, 2.2 - Math.floor((f % 24) / 4), at5(GOLD, 3), W);
    if ((f + 12) % 24 < 8) spark(57, 20, 2.2 - Math.floor(((f + 12) % 24) / 4), at5(LIME, 3), W);
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lichen_rock_hi;
},
function(){
const shotel_blade_hi = (() => {
  // 三日月形の曲剣ショーテル　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 1.4 * Z) / Z;
    const cx = 34, cy = 31, R = 23, a0 = 150 * Math.PI / 180, span = 200 * Math.PI / 180;
    function at(s, off) {
      const q = a0 + span * s;
      return [cx + Math.cos(q) * (R + off), cy + Math.sin(q) * (R + off)];
    }
    const width = s => 4.6 * Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.75) + 0.3;
    const outer = [], inner = [], mid = [];
    for (let i = 0; i <= 44; i++) {
      const s = i / 44;
      outer.push(at(s, width(s))); inner.push(at(s, -width(s))); mid.push(at(s, 0));
    }
    part(() => {
      area(8, 3, 62, 56, (x, y, X, Y) => {
        const d = Math.hypot(x - cx, y - cy) - R;
        let q = Math.atan2(y - cy, x - cx) - a0;
        while (q < 0) q += TAU;
        const s = q / span;
        if (s > 1) return 0;
        const w = width(s), u = d / w;
        if (u < -1 || u > 1) return 0;
        let v;
        if (u > 0.74) v = 0.96;
        else if (u > 0.08) v = 0.72 - (u - 0.08) * 0.1;
        else if (u > -0.08) v = 0.14;
        else if (u > -0.2) v = 0.88;
        else if (u > -0.74) v = 0.42;
        else v = 0.8;
        v += nz(Math.round(s * 300), Math.round(d * 7)) * 0.08 - s * 0.06 + Math.sin(s * 7 + 0.6) * 0.07;
        return pick(GRY.subarray(3), v, X, Y);
      });
      for (let i = 4; i < 30; i += 4) { const p = mid[i]; dot(p[0] + 0.1, p[1] + 0.1, 0.42, at5(GRY, 1), true); }
    }, 0, "blade", 0, bob);
    const g0 = (f % 24) / 24;
    for (let j = -4; j <= 4; j++) {
      const s = g0 * 1.15 - 0.07 + j * 0.006;
      if (s > 0.02 && s < 0.96) {
        const p = at(s, width(s) * 0.9), q = at(s - 0.03, -width(s) * 0.9);
        line(p[0], p[1] + bob, q[0], q[1] + bob, Math.abs(j) < 2 ? W : at5(BLUE, 4), 0.25, true);
      }
    }
    const sp = at(Math.min(0.97, g0 * 1.15), width(Math.min(0.97, g0 * 1.15)));
    spark(sp[0], sp[1] + bob, 3.2, at5(BLUE, 3), at5(BLUE, 4));
    const h = at(0, 0), dx = 0.5, dy = 0.866;
    const E = [h[0] + dx * 14, h[1] + dy * 14];
    part(() => {
      seg(h[0], h[1], E[0], E[1], 2.8, 2.6, BRN, "woodv");
      for (let i = 3; i < 13; i += 2.2) {
        line(h[0] + dx * i - 2.4, h[1] + dy * i + 1.4, h[0] + dx * i + 2.4, h[1] + dy * i - 1.4, at5(TAN, 3), 0.3, true);
        line(h[0] + dx * i - 2.1, h[1] + dy * i + 2.1, h[0] + dx * i + 2.7, h[1] + dy * i - 0.7, at5(BRN, 0), 0.18, true);
      }
    }, 0, "grip", 0, bob);
    part(() => {
      seg(h[0] - 6, h[1] + 3.6, h[0] + 6, h[1] - 3.6, 2.1, 2.1, GOLD, "metal");
      dot(h[0] - 6, h[1] + 3.6, 2.3, at5(GOLD, 2)); dot(h[0] + 6, h[1] - 3.6, 2.3, at5(GOLD, 2));
      dot(h[0] - 6.6, h[1] + 3, 0.7, at5(GOLD, 4)); dot(h[0] + 5.4, h[1] - 4.2, 0.7, at5(GOLD, 4));
      part(() => { ell(h[0] + 0.5, h[1] + 0.5, 1.7, 1.7, RED); dot(h[0], h[1], 0.5, W); }, at5(GOLD, 0));
    }, 0, "guard", 0, bob);
    part(() => {
      ell(E[0] + 0.5, E[1] + 0.8, 3.5, 3.3, GOLD, "metal");
      ell(E[0] + 0.5, E[1] + 0.8, 1.6, 1.5, sl(GOLD, 0.6, 3));
      dot(E[0] - 0.9, E[1] - 0.6, 0.6, W);
    }, 0, "pommel", 0, bob);
    const t = (f + 24) % 48;
    if (t >= 24 && t < 40) {
      const u = (t - 24) / 16;
      for (let k = 0; k < 3; k++) {
        const p = bez([42 + k * 5, 33 + k * 2], [52 + k * 3, 39], [51 + k * 2, 50], [34 + k * 5, 58 - k], 30);
        const from = Math.floor(Math.max(0, u - 0.5) * 2 * 30), to = Math.floor(Math.min(1, u * 2) * 30);
        for (let i = from; i < to; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], i > to - 7 ? W : at5(BLUE, 3), i > to - 14 ? 0.55 : 0.25);
      }
    } else {
      line(48, 46, 52.4, 50.4, at5(BLUE, 3), 0.3); line(52, 44, 55.4, 47.4, at5(BLUE, 4), 0.25); line(46, 49, 48, 51, at5(BLUE, 4), 0.2);
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shotel_blade_hi;
},
function(){
const speargun_hi = (() => {
  // 水中銃　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const ux = 0.866, uy = -0.5, vx = 0.5, vy = 0.866;
    const bob = Math.round(Math.sin(a) * Z) / Z;
    // 本体は bob=0 の位置で描き、上下の揺れは位置ずらしで表す
    const P = (s, n) => [9 + s * ux + n * vx, 40 + s * uy + n * vy];
    const B = (s, n) => { const p = P(s, n); return [p[0], p[1] + bob]; };
    const Q = (list, c, t) => poly(list.map(q => P(q[0], q[1])), c, t);
    const ln = (s0, n0, s1, n1, c, r, over) => { const p = P(s0, n0), q = P(s1, n1); line(p[0], p[1], q[0], q[1], c, r, over); };
    const fired = f >= 12 && f < 36;
    let shift = 0;
    if (f >= 12 && f < 18) shift = (f - 11) * 3;
    else if (f >= 18 && f < 24) shift = 18;
    else if (f >= 24 && f < 36) shift = Math.round(18 * (36 - f) / 12);
    part(() => {
      Q([[-3, -1], [9, -2], [9, 4], [1, 5], [-3, 9]], sl(DRK, 0.8), "stone");
      Q([[9, 2], [16, 2], [13.6, 10], [12, 17], [5, 16], [7, 9]], sl(DRK, 0.6), "stone");
      for (let i = 0; i < 5; i++) {
        ln(10 - i * 0.9, 6 + i * 2, 13 - i * 0.9, 6 + i * 2, at5(DRK, 4), 0.25, true);
        ln(10 - i * 0.9, 7 + i * 2, 13 - i * 0.9, 7 + i * 2, at5(DRK, 0), 0.2, true);
      }
      ln(-2, 0, 8, -0.8, at5(DRK, 4), 0.25, true);
      for (const [s, n] of [[2, 2], [7, 14]]) { const q = P(s, n); part(() => { dot(q[0], q[1], 1.1, at5(GRY, 3)); dot(q[0], q[1], 0.45, at5(GRY, 0)); }); }
    }, 0, "stock", 0, bob);
    const tr = f >= 10 && f < 16 ? 1.5 : 0;
    path([B(15, 4), B(19, 5), B(22, 7), B(20.4, 10), B(19, 11), B(13, 11)], 0.95, 0.95, GRY, "metal");
    part(() => { path([P(17, 4), P(17 - tr, 6), P(17 - tr * 1.2, 8.6)], 1.3, 0.7, sl(ORG, 1), "metal"); }, 0, "trig" + tr, 0, bob);
    part(() => {
      const p = P(5, 1.5), q = P(41, 1.5);
      seg(p[0], p[1], q[0], q[1], 3.7, 3.3, DRK, "metal");
      ln(8, -0.4, 39, -0.4, at5(DRK, 4), 0.35, true);
      ln(8, 0.6, 39, 0.6, at5(DRK, 3), 0.18, true);
      ln(6, 3.6, 40, 3.6, at5(DRK, 0), 0.25, true);
      for (const s of [13, 14.6, 33, 34.6]) ln(s, -2, s, 5, at5(GRY, s % 1 > 0.5 ? 0 : 2), 0.3, true);
      for (let s = 21; s < 31; s += 1.6) ln(s, 1.6, s + 0.8, 3, at5(ORG, 2), 0.22, true);
    }, 0, "barrel", 0, bob);
    part(() => {
      Q([[38, -3], [44, -2], [44, 5], [38, 6]], GRY, "metal");
      for (const n of [-0.6, 2.8]) { const q = P(41, n); dot(q[0], q[1], 0.8, at5(GRY, 0)); }
    }, 0, "muzzle", 0, bob);
    part(() => {
      if (!fired) {
        for (const n of [-4.5, 5]) {
          const p = B(42, n < 0 ? -2 : 4), q = B(13, -3);
          seg(p[0], p[1], q[0], q[1], 1, 1, sl(ORG, 0.6), "soft");
          for (let i = 1; i < 14; i++) dot(p[0] + (q[0] - p[0]) * i / 14 - 0.3, p[1] + (q[1] - p[1]) * i / 14 - 0.3, 0.22, at5(ORG, 4), true);
        }
        const q = B(13, -3);
        part(() => { ell(q[0], q[1], 2.1, 2.1, DRK, "metal"); dot(q[0] - 0.6, q[1] - 0.6, 0.5, at5(GRY, 4)); });
      } else {
        const w = Math.sin(f * 2.2) * Math.max(0, 20 - f) * 0.4;
        path([B(42, -2), B(41 + w * 0.6, -6), B(40 + w, -8), B(38 + w * 0.6, -6), B(37, -2)], 1.2, 1.2, sl(ORG, 0.6), "soft");
        path([B(42, 4), B(40 - w * 0.6, 8), B(38 - w, 10), B(36 - w * 0.6, 8), B(34, 5)], 1.2, 1.2, sl(ORG, 0.6), "soft");
      }
    }, at5(ORG, 0));
    const tail = 9 + shift, tip = 47 + shift;
    if (shift > 2 && tail > 41) {
      const p = B(41, -3.6), q = B(tail, -3.6);
      line(p[0], p[1], q[0], q[1], at5(TAN, 3), 0.22);
    }
    part(() => {
      const p = B(tail, -3.6), q = B(tip - 4, -3.6);
      seg(p[0], p[1], q[0], q[1], 1.25, 1.25, sl(WHT, 0, 3), "metal");
      poly([B(tip + 5, -3.2), B(tip - 4, -7.2), B(tip - 2, -3.4), B(tip - 4, 1.2)], sl(WHT, 0.6), "metal");
      const m0 = B(tip + 4, -3.2), m1 = B(tip - 3, -3.6);
      line(m0[0], m0[1], m1[0], m1[1], at5(WHT, 1), 0.22, true);
      poly([B(tip - 7, -3), B(tip - 12, 1.2), B(tip - 9, -3)], GRY, "metal");
    });
    if (f >= 12) {
      const t = f - 12;
      for (let i = 0; i < 11; i++) {
        const s = 26 + i * 3.4;
        if (s > 45 + shift || t > 20 + i) continue;
        const q = B(s, -3 + Math.sin(i * 2.1 + t * 0.6) * 4);
        const y = q[1] - t * 0.5 - (i % 3), r = 1.3 + (i % 3) * 0.6;
        bubble(q[0], y, r);
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 48;
      bubble(40 + i * 6 + Math.sin(a * 3 + i * 2), 60 - t * 0.55, 1.6);
    }
    if (f >= 12 && f < 15) { const q = B(45, -3); spark(q[0], q[1], 4.4, at5(BLUE, 3), at5(BLUE, 4)); }
  }
  function bubble(x, y, r) {
    part(() => {
      ell(x, y, r, r, sl(BLUE, 2.6));
      ell(x + r * 0.1, y + r * 0.1, r * 0.55, r * 0.55, at5(BLUE, 4));
      dot(x - r * 0.35, y - r * 0.35, r * 0.3, W);
    }, at5(BLUE, 1));
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speargun_hi;
},
function(){
const taotie_hi = (() => {
  // 青銅に宿る饕餮　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const open = f < 16 ? 0 : f < 22 ? (f - 15) / 6 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    const o = Math.round(open * 9);
    const glow = f >= 10 && f < 40;
    const Y = Math.round(Math.sin(a) * Z) / Z;
    const DV = ramp("0e2a2c 163e3e 215450 306c60 4c8c74");
    const BZ = ramp("4a3418 765624 a47c30 cca444 ecd070");
    const VD = ramp("143c3c 206058 348a74 5cb494 a0dcbc");
    // 緑青の斑点
    const rust = (x0, y0, x1, y1, n, seed) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i * 29 + seed * 7) % 97) / 97 * (x1 - x0), y = y0 + ((i * 53 + seed * 11) % 89) / 89 * (y1 - y0);
        dot(x, y, i % 4 ? 0.35 : 0.8, i % 5 === 0 ? at5(BZ, 2) : at5(VD, i % 2 ? 4 : 1), true);
      }
    };
    part(() => {
      poly([[9, 8], [57, 8], [60, 11], [60, 57], [57, 60], [9, 60], [6, 57], [6, 11]], sl(DV, 0.8, 3.6), "stone");
      line(8, 9.6, 58, 9.6, at5(DV, 4), 0.3, true); line(8, 58.6, 58, 58.6, at5(DV, 0), 0.35, true);
      for (let x = 9; x < 56; x += 8) {
        for (const y of [12, 53]) {
          const key = [[0, 0], [5.6, 0], [5.6, 4.4], [1.6, 4.4], [1.6, 1.8], [4, 1.8], [4, 3]].map(q => [x + q[0], y + q[1]]);
          curve(key, at5(DV, 0), 0.35, true);
          curve(key.map(q => [q[0] + 0.45, q[1] + 0.55]), at5(DV, 3), 0.18, true);
        }
      }
      rust(8, 10, 58, 58, 90, 1);
    }, 0, "slab");
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        const p = bez([X(24), 24], [X(20), 11], [X(5), 9], [X(8), 23], 20);
        path(p, 4.1, 1.5, BZ, "metal");
        path(bez([X(8), 23], [X(9), 29], [X(16), 27], [X(14), 22], 10), 1.7, 0.8, BZ, "metal");
        for (let i = 3; i < 19; i += 3) {
          const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], l = Math.hypot(dx, dy) || 1;
          const nx = -dy / l * 3.4, ny = dx / l * 3.4;
          line(p[i][0] - nx, p[i][1] - ny, p[i][0] + nx, p[i][1] + ny, at5(BZ, 0), 0.25, true);
          line(p[i][0] - nx + 0.5, p[i][1] - ny + 0.4, p[i][0] + nx + 0.5, p[i][1] + ny + 0.4, at5(BZ, 4), 0.18, true);
        }
      }, at5(BZ, 0), "horn" + m, 0, Y);
      part(() => {
        poly([[X(14), 32], [X(7), 30], [X(9), 34.6], [X(9), 38], [X(7), 43], [X(12), 41], [X(16), 42]], sl(VD, 0.8), "stone");
        curve([[X(10), 33], [X(14), 36], [X(13), 39], [X(10), 38]], at5(VD, 1), 0.3, true);
      }, 0, "ear" + m, 0, Y);
    }
    part(() => {
      poly([[18, 40 + Y + o], [48, 40 + Y + o], [45, 50 + Y + o * 0.7], [38, 54 + Y + o * 0.6], [28, 54 + Y + o * 0.6], [21, 50 + Y + o * 0.7]], sl(VD, 0, 3), "stone");
      const by = 50.4 + Y + Math.round(o * 0.65);
      line(26, by, 40, by, at5(VD, 4), 0.28, true);
      curve([[22, by - 3], [26, by + 1.6], [33, by + 2.4], [40, by + 1.6], [44, by - 3]], at5(VD, 0), 0.25, true);
    });
    if (o > 0) {
      part(() => {
        rect(20, 42 + Y, 27, o + 2, hex("#2c0c14"));
        ell(33, 43 + Y + o, 8, Math.max(1, o * 0.35), sl(RED, 0, 3), "soft");
        if (o > 4) line(33, 42.6 + Y + o, 33, 44 + Y + o, at5(RED, 0), 0.25, true);
      });
    }
    for (const x of [22, 41]) part(() => { poly([[x, 45.4 + Y + o], [x + 4.4, 45.4 + Y + o], [x + 2.2, 38.6 + Y + o]], sl(TAN, 1.6), "soft"); }, at5(TAN, 0));
    part(() => {
      poly([[16, 21], [22, 18.6], [27, 17], [33, 20], [39, 17], [44, 18.6], [50, 21], [53, 26], [54, 31], [52, 38], [49, 43], [42, 45], [33, 43], [24, 45], [17, 43], [14, 38], [12, 31], [13, 26]], VD, "stone");
      line(33, 20, 33, 27, at5(BZ, 3), 0.9, true);
      poly([[33, 18.6], [37.4, 23], [33, 27.4], [28.6, 23]], sl(BZ, 0.8), "metal", true);
      poly([[33, 21], [35.2, 23], [33, 25], [30.8, 23]], sl(BZ, 0, 2), "metal", true);
      for (const m of [1, -1]) {
        const X = x => 33 + (x - 33) * m;
        curve([[X(15), 36], [X(17), 40], [X(21), 41], [X(23), 39], [X(21), 37.6]], at5(VD, 1), 0.3, true);
        curve([[X(27), 21], [X(24), 19.6], [X(19), 20.4], [X(18), 22.4], [X(20), 23]], at5(VD, 0), 0.25, true);
        curve([[X(27), 22], [X(24), 20.8], [X(20), 21.4]], at5(VD, 4), 0.18, true);
      }
      rust(14, 19, 52, 44, 46, 4);
    }, 0, "face", 0, Y);
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        const p = bez([X(29), 29], [X(24), 22], [X(17), 23], [X(14), 27], 14);
        path(p, 2.6, 1.2, BZ, "metal");
        for (let i = 2; i < 13; i += 3) line(p[i][0], p[i][1] - 2, p[i][0] - m, p[i][1] + 2, at5(BZ, 1), 0.22, true);
      }, at5(BZ, 0), "brow" + m, 0, Y);
      const lit = glow ? (f % 6 < 3 ? 1 : 2) : 0;
      part(() => {
        ell(X(22), 32, 6.3, 4.7, lit ? sl(RED, lit) : sl(TAN, 1, 3.6), "soft");
        ell(X(22), 32, 3.2, 3.4, lit ? sl(GOLD, 2) : hex("#2c1810"));
        ell(X(22), 32, 0.8, 2.7, lit ? at5(RED, 0) : hex("#2c1810"));
        dot(X(22) - 2, 30, 0.75, W); dot(X(22) + 1.6, 33.6, 0.35, W);
      }, at5(BZ, 0), "eye" + m + lit, 0, Y);
      if (glow && f % 12 < 6) spark(X(22), 32 + Y, 5.4, at5(RED, 2), at5(RED, 4));
    }
    part(() => {
      poly([[30, 29], [36, 29], [37, 35], [40, 36], [42, 38], [39, 42], [36, 40.6], [33, 40], [30, 40.6], [27, 42], [24, 38], [26, 36], [29, 35]], sl(VD, 0.6), "stone");
      for (const m of [1, -1]) {
        ell(33 + m * 4.6, 39, 1.5, 1.2, at5(VD, 0));
        curve([[33 + m * 3, 36.4], [33 + m * 6, 36.6], [33 + m * 7.4, 38.6]], at5(VD, 4), 0.2, true);
      }
      line(32.2, 30, 32.2, 36, at5(VD, 4), 0.45, true);
    }, 0, "nose", 0, Y);
    part(() => {
      rect(20, 42, 27, 2.4, sl(TAN, 1, 3.4), "soft");
      for (let x = 22; x < 46; x += 3.4) line(x, 42.2, x, 44, at5(TAN, 1), 0.2, true);
      for (const x of [19, 43]) {
        part(() => {
          poly([[x, 43], [x + 5, 43], [x + 4, 47], [x + 2.5, 51.6], [x + 1, 47]], sl(TAN, 1.6), "soft");
          line(x + 1.6, 44, x + 2.4, 49.4, at5(TAN, 4), 0.2, true);
        }, at5(TAN, 0));
      }
    }, 0, "teeth", 0, Y);
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return taotie_hi;
},
function(){
const homunculus_hi = (() => {
  // フラスコの中の小人　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 2 * Z) / Z;
    const LIQ = ramp("3c8ca0 56acb8 74c8c8 9ce0d4 c4f4e4");
    const SKW = ramp("9c98b8 c8c4dc e8e4f0 fbf8ff fffefd");
    const rim = hex("#3c4c78"), foam = hex("#d4f8ec"), glass = hex("#c4e8f4");
    part(() => {
      ell(33, 39, 22.6, 21.6, glass);
      rect(26, 11, 15, 10, glass);
    }, 0, "flask");
    // 液体（波打つ水面）
    {
      const d = G.d;
      for (let Yp = 56; Yp < 148; Yp++) {
        const y = (Yp + 0.5) / Z - 0.5;
        for (let Xp = 30; Xp < 134; Xp++) {
          const x = (Xp + 0.5) / Z - 0.5, i = Yp * S + Xp;
          const nx = (x - 33) / 20.6, ny = (y - 39) / 19.6, r = nx * nx + ny * ny;
          if (r > 1 || !d[i]) continue;
          const wl = 22 + Math.sin(x * 0.4 + a * 2);
          if (y < wl) continue;
          if (y < wl + 1.4) { d[i] = foam; continue; }
          d[i] = pick(LIQ, 1.02 - Math.sqrt(r) * 0.55 - (y - 22) / 72 + (r > 0.8 && nx > 0.2 && ny > 0.2 ? 0.2 : 0) + nz((Xp >> 1) + f, Yp >> 1) * 0.04, Xp, Yp);
        }
      }
    }
    part(() => {
      line(28.4, 13, 28.4, 21.6, W, 0.8); line(38.6, 14, 38.6, 20, at5(WHT, 2), 0.25);
    }, glass, "neck");
    part(() => {
      rect(23.6, 8.8, 20, 4.2, ramp("86b8d4 b4dcec e8faff"));
      line(25, 9.6, 34, 9.6, W, 0.3, true);
    }, rim, "lip");
    part(() => {
      poly([[28, 3.6], [39, 3.6], [37.4, 9], [29.4, 9]], sl(BRN, 1.6), "stone");
      for (const [x, y] of [[31, 6], [35, 5], [33, 7.6], [36.4, 7], [29.8, 4.8]]) dot(x, y, 0.4, at5(TAN, 2), true);
      line(29, 4.4, 38, 4.4, at5(TAN, 3), 0.25, true);
    }, 0, "cork");
    const tap = f % 12 < 6, hx = tap ? 51 : 47, y = bob;
    const kick = Math.round(Math.sin(a * 2) * Z) / Z;
    part(() => {
      path([[29, 44 + y], [26, 50 + y], [23, 52 + y + kick]], 2.5, 1.6, SKW, "soft");
      path([[34, 45 + y], [35, 51 + y], [32, 54 + y - kick]], 2.5, 1.6, SKW, "soft");
      path([[27, 39 + y], [21, 42 + y], [19, 38 + y]], 2.1, 1.5, SKW, "soft");
      for (const [dx, dy] of [[18, 37], [19.6, 36.6], [20.6, 38]]) dot(dx, dy + y, 0.65, at5(SKW, 2));
    }, rim);
    part(() => {
      ell(31, 42, 6.1, 6.6, SKW, "soft");
      dot(31.6, 45, 0.45, at5(SKW, 0), true);
    }, rim, "body", 0, y);
    part(() => {
      path([[35, 39 + y], [42, 42 + y], [hx, 36 + y]], 2.1, 1.6, SKW, "soft");
      ell(hx, 35 + y, 2.7, 2.9, sl(SKW, 1), "soft");
      for (let i = -1; i <= 1; i++) seg(hx + i * 1.1, 34 + y, hx + i * 1.7 + 0.5, 31.6 + y + Math.abs(i) * 0.6, 0.65, 0.55, sl(SKW, 1.6));
    }, rim);
    const blink = f % 24 >= 20 && f % 24 < 23;
    part(() => {
      ell(32, 30, 10.2, 9.2, SKW, "soft");
      path([[32, 22], [33, 19], [34.6, 17.6], [36.6, 18], [37.2, 19.4]], 1.3, 0.55, SKW);
      for (const x of [29.6, 37.6]) {
        if (blink) curve([[x - 1.8, 30.8], [x, 32], [x + 1.8, 30.8]], K, 0.35);
        else {
          ell(x, 30.8, 1.7, 2.3, K);
          ell(x, 31.8, 1.1, 1, hex("#3c4c78"));
          dot(x - 0.6, 29.8, 0.65, W); dot(x + 0.6, 32, 0.3, W);
        }
      }
      for (const x of [26, 41]) {
        ell(x, 34.4, 1.9, 1.1, at5(PINK, 3), 0, true);
        for (let i = -1; i <= 1; i++) line(x + i * 0.9, 34, x + i * 0.9 - 0.5, 35, at5(PINK, 2), 0.18, true);
      }
      ell(33.4, 35.4, 1.5, 0.75, hex("#8c4860"));
    }, rim, "head" + blink, 0, y);
    if (tap) {
      const r = (f % 12) * 0.5;
      line(54 + r * 0.3, 30 + y - r, 55.6 + r * 0.6, 27.6 + y - r, W, 0.35);
      line(55 + r * 0.6, 35 + y, 57.6 + r * 0.6, 35 + y, W, 0.35);
      line(54 + r * 0.3, 40 + y + r, 55.6 + r * 0.6, 42.4 + y + r, W, 0.35);
    }
    [[18, 0, 1.9], [45, 13, 1.5], [23, 27, 1.3], [43, 34, 2.1], [38, 8, 1.1], [16, 40, 1.3]].forEach(b => {
      const t = (f + b[1]) % 48, by = 55 - t * 0.64, bx = b[0] + Math.sin(a * 3 + b[1]);
      if (by > 25) {
        ell(bx, by, b[2], b[2], foam, 0, true);
        ell(bx + 0.25, by + 0.3, b[2] * 0.66, b[2] * 0.66, at5(LIQ, 2), 0, true);
        dot(bx - b[2] * 0.35, by - b[2] * 0.35, b[2] * 0.28, W, true);
      }
    });
    curve(bez([15.4, 39], [15.4, 29], [20, 25], [26, 22.6], 16), W, 0.5, true);
    curve(bez([17.6, 36], [18.4, 30], [21, 27.6], [24, 26], 10), foam, 0.18, true);
    dot(15.8, 43, 0.7, W, true); dot(17, 45.4, 0.5, W, true);
    curve(bez([51, 47], [49.4, 51], [47, 54], [43, 56], 10), at5(LIQ, 3), 0.5, true);
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homunculus_hi;
},
function(){
const amphisbaena_hi = (() => {
  // 双頭蛇アンフィスバエナ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  const ringPix = [];
  for (let Yp = 16; Yp < 148; Yp++) {
    for (let Xp = 16; Xp < 148; Xp++) {
      const x = (Xp + 0.5) / Z - 33.5, y = (Yp + 0.5) / Z - 33.5, rr = Math.sqrt(x * x + y * y);
      if (rr >= 12 && rr <= 26.4) ringPix.push(Yp * S + Xp, rr, Math.atan2(y, x));
    }
  }
  function scene(f) {
    const spin = f / N * TAU, cx = 33, cy = 33, R = 19;
    const SN = ramp("244a1c 3e7424 66a62a 96d034 d4f264");
    const h0 = -Math.PI / 2 - 0.66, h1 = -Math.PI / 2 + 0.66, len = TAU - (h1 - h0);
    // 胴体は極座標で1画素ずつ塗り、うろこは体に沿って並べる
    {
      for (let k = 0; k < ringPix.length; k += 3) {
          const i = ringPix[k], rr = ringPix[k + 1], Xp = i % S, Yp = (i / S) | 0;
          let q = ringPix[k + 2] - spin - h1;
          q -= Math.floor(q / TAU) * TAU;
          if (q > len) continue;
          const u = q / len, w = 4 + Math.sin(u * Math.PI) * 2.4, s = (rr - R) / w;
          if (s < -1 || s > 1) continue;
          const nx = Math.cos(ringPix[k + 2]), ny = Math.sin(ringPix[k + 2]), lit = -(nx * 0.55 + ny * 0.83) * s;
          let v = 0.55 + lit * 0.36 - s * s * 0.14;
          const ax = q * R * Z, ay = (s + 1) * w * Z;
          let c;
          if (s < -0.5) {
            v = 0.66 + lit * 0.24 + (((ax / 5.2) % 1) < 0.22 ? -0.3 : 0.06);
            c = pick(sl(GOLD, 1.4), v, Xp, Yp);
          } else {
            const row = Math.floor(ay / 4.4), e = ((ax + (row & 1) * 3) % 6) - 3, g = ay - row * 4.4 - 1.6;
            v += e * e / 9 + g * g / 7 > 0.95 ? -0.15 : g < 0 ? 0.08 : 0;
            if (s > 0.3 && ((u * 13) % 1) < 0.34 && s < 0.86) v -= 0.26;
            c = pick(SN, v, Xp, Yp);
          }
          if (Math.abs(s) > 0.9) c = at5(SN, 0);
          put(Xp, Yp, c);
      }
    }
    const at = (q, r) => [cx + Math.cos(q + spin) * r, cy + Math.sin(q + spin) * r];
    const phase = f % 16 < 8;
    [[h0, 1, phase], [h1, -1, !phase]].forEach(([q, dir, out]) => {
      const H = (along, side) => at(q + dir * along / R, R + side);
      if (out) {
        const c = at5(RED, 2);
        curve([H(7, 0), H(11, 0), H(13.8, -2.6)], c, 0.55);
        curve([H(11, 0), H(13.8, 2.4)], c, 0.55);
        curve([H(7.4, -0.3), H(11, -0.3)], at5(RED, 4), 0.18);
      }
      part(() => {
        const p = H(-0.6, 0), m = H(3, 0), s = H(6, 0);
        seg(p[0], p[1], m[0], m[1], 6.2, 6.4, SN, "scale");
        seg(m[0], m[1], s[0], s[1], 6.4, 4.2, SN, "leaf");
        curve([H(8.6, 2), H(5, 2.6), H(2.4, 4.4)], at5(SN, 0), 0.3, true);
        curve([H(8.4, -2), H(5, -2.6), H(2.4, -4.4)], at5(SN, 0), 0.3, true);
        for (const side of [3.2, -3.2]) {
          const e = H(2.8, side);
          part(() => {
            ell(e[0], e[1], 2.2, 2.2, sl(GOLD, 2));
            const a0 = H(2, side), a1 = H(3.8, side);
            line(a0[0], a0[1], a1[0], a1[1], K, 0.38);
            dot(e[0] - 0.7, e[1] - 0.7, 0.45, W);
          }, at5(SN, 0));
        }
        for (const side of [1.4, -1.4]) { const n = H(7.6, side); dot(n[0], n[1], 0.55, at5(SN, 0), true); }
        const horn = H(-1, 0); dot(horn[0], horn[1], 1.3, at5(GOLD, 3), true); dot(horn[0] - 0.3, horn[1] - 0.3, 0.5, at5(GOLD, 4), true);
      }, at5(SN, 0));
    });
    if (f % 16 >= 8 && f % 16 <= 10) spark(cx, cy, 4, at5(GOLD, 2), at5(GOLD, 4));
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amphisbaena_hi;
},
function(){
const krampus_hi = (() => {
  // 鎖を鳴らすクランプス　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const bob = Math.round(Math.sin(a * 2) * 0.8 * Z) / Z, sw = Math.sin(a * 2);
    const FUR = ramp("161020 2a2034 40324a 5c4a66 86708c");
    const FACE = ramp("4a2438 70384c 985058 c07468 dc9c8c");
    const fur = (cx, cy, rx, ry) => {
      ell(cx, cy, rx, ry, sl(FUR, 0, 3.4), "fur");
      const n = Math.round((rx + ry) * 1.5);
      for (let i = 0; i < n; i++) {
        const q = i * TAU / n, x = cx + Math.cos(q) * rx * 0.94, y = cy + Math.sin(q) * ry * 0.94;
        seg(x, y, x + Math.cos(q) * 2.2 - 0.4, y + Math.sin(q) * 2.2 + 1.6, 1.05, 0.2, at5(FUR, Math.sin(q) < -0.2 ? 2 : 1));
      }
      const m = Math.round(rx * ry * 0.32);
      for (let i = 0; i < m; i++) {
        const q = i * 2.4, d = Math.sqrt((i + 0.5) / m) * 0.86;
        const x = cx + Math.cos(q) * rx * d, y = cy + Math.sin(q) * ry * d;
        line(x, y, x - 0.9, y + 1.9, at5(FUR, (x - cx) / rx + (y - cy) / ry < -0.2 ? (i % 2 ? 3 : 4) : i % 3 ? 0 : 2), 0.18, true);
      }
    };
    part(() => {
      poly([[41, 24], [60, 22], [59, 34], [57, 46], [45, 48]], sl(TAN, 0, 3), "wood");
      for (let y = 26; y < 47; y += 3) for (let x = 40; x < 61; x += 4) {
        const o = (((y - 26) / 3) & 1) * 2;
        line(x + o, y, x + o + 2.2, y, at5(TAN, 3), 0.5, true);
        line(x + o, y + 1, x + o + 2.2, y + 1, at5(BRN, 1), 0.22, true);
      }
      for (let x = 43; x < 60; x += 4) line(x, 23, x - 1, 47, at5(BRN, 2), 0.3, true);
      seg(41, 24, 60, 22, 1.7, 1.7, sl(BRN, 0.8), "wood");
    }, 0, "basket", 0, bob);
    part(() => {
      seg(52, 22, 56, 14, 1.3, 0.8, BRN, "woodv"); seg(48, 23, 48, 16, 1.5, 0.8, BRN, "woodv");
      seg(54, 18, 58, 17, 0.7, 0.4, BRN); seg(48, 18, 45.6, 15, 0.7, 0.4, BRN);
    }, 0, "sticks", 0, bob);
    for (const x of [25, 41]) {
      const s = x < 33 ? -1 : 1, X = x + s * 2;
      part(() => { seg(x, 46, X, 55, 4.6, 3.1, FUR, "fur"); }, 0, "leg" + x);
      part(() => {
        poly([[X - 3, 54], [X + 3, 54], [X + 4.2, 60], [X - 4.2, 60]], sl(GRY, 0.6, 3), "stone");
        line(X, 56.6, X, 60, K, 0.35);
        line(X - 2.6, 55.2, X + 2.4, 55.2, at5(GRY, 4), 0.2, true);
      }, 0, "hoof" + x);
    }
    part(() => { fur(33, 39, 13, 12); }, 0, "torso", 0, bob);
    part(() => {
      path([[43, 33], [50, 40], [46, 47]], 3.9, 3, sl(FUR, 0, 3.6), "fur");
      ell(46, 48, 3.1, 3.1, sl(GRY, 0.6, 3), "soft");
      for (let i = -1; i <= 1; i++) seg(46 + i * 1.8, 50, 46 + i * 2.2, 52.4, 0.75, 0.2, at5(TAN, 3));
    }, 0, "armR", 0, bob);
    for (const m of [1, -1]) {
      const X = x => 31 + (x - 31) * m;
      part(() => {
        const p = bez([X(24), 16], [X(20), 5], [X(7), 6], [X(11), 18], 22);
        path(p, 3.7, 0.8, sl(TAN, 0, 3.6), "stone");
        for (let i = 2; i < 19; i += 2) {
          const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], l = Math.hypot(dx, dy) || 1;
          const nx = -dy / l * 3, ny = dx / l * 3;
          line(p[i][0] - nx, p[i][1] - ny, p[i][0] + nx, p[i][1] + ny, at5(BRN, 1), 0.22, true);
        }
        curve(p.slice(2, 14), at5(TAN, 4), 0.18, true);
      }, at5(BRN, 0), "horn" + m, 0, bob);
      part(() => {
        poly([[X(21), 23], [X(14), 21], [X(17), 26], [X(21), 29]], sl(FUR, 1.6), "fur");
        poly([[X(20), 24], [X(16), 22.8], [X(20), 27]], sl(FACE, 1), "soft");
      }, 0, "ear" + m, 0, bob);
    }
    part(() => { fur(31, 23, 11, 10); }, 0, "head", 0, bob);
    part(() => {
      ell(31, 26, 8.1, 8.1, FACE, "soft");
      for (const m of [1, -1]) {
        const X = x => 31 + (x - 31) * m;
        ell(X(27), 24, 1.9, 1.5, sl(GOLD, 2));
        line(X(27), 23, X(27), 25, K, 0.32);
        dot(X(27) - 0.8, 23.4, 0.35, W);
        seg(X(22.6), 19, X(29.4), 22.4, 1.5, 0.8, FUR, "fur");
        curve([[X(24), 27], [X(25.6), 29], [X(25), 31]], at5(FACE, 0), 0.2, true);
      }
      curve([[29, 19.6], [31, 20.8], [33, 19.6]], at5(FACE, 0), 0.2, true);
    }, at5(FUR, 0), "face", 0, bob);
    part(() => {
      ell(31, 27, 2.7, 2.1, sl(FACE, 1), "soft");
      dot(30, 27.8, 0.5, at5(FACE, 0)); dot(32, 27.8, 0.5, at5(FACE, 0)); dot(30.2, 26, 0.6, at5(FACE, 4));
    }, at5(FACE, 0), "nose", 0, bob);
    part(() => {
      ell(31.4, 31.6, 5.8, 2.1, hex("#24060e"));
      for (const x of [27, 35.4]) poly([[x - 0.6, 29.8], [x + 1.4, 29.8], [x + 0.4, 33]], W);
      for (const x of [29.4, 33]) poly([[x - 0.6, 29.8], [x + 0.8, 29.8], [x + 0.1, 31]], at5(WHT, 2));
    }, at5(FUR, 0), "mouth", 0, bob);
    const tx = Math.round(Math.sin(a * 3) * 2);
    part(() => {
      path(bez([31, 32], [31, 36], [31, 39], [31 + tx, 43], 10), 2.9, 2, sl(RED, 0.8), "soft");
      curve(bez([31, 33], [31, 36], [31, 39], [31 + tx * 0.8, 42], 8), at5(RED, 1), 0.22, true);
      line(29.6, 34, 29.8 + tx * 0.4, 39, at5(RED, 4), 0.2, true);
    }, at5(RED, 0), "tongue" + tx, 0, bob);
    const hx = 14 + sw, hy = 35 + bob - Math.abs(sw) * 2;
    part(() => {
      path([[23, 34 + bob], [15, 41 + bob], [hx, hy]], 3.9, 3, sl(FUR, 0, 3.6), "fur");
      for (let i = 1; i < 6; i++) line(23 - i * 1.5, 34 + bob + i * 1.3, 22 - i * 1.5, 36.4 + bob + i * 1.3, at5(FUR, 4), 0.18, true);
    });
    let x = hx, y = hy + 3;
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI / 2 + Math.sin(a * 2 - i * 0.45) * 0.55 * (i / 6 + 0.3);
      const X = x, Yc = y;
      part(() => {
        if (i % 2) {
          seg(X, Yc - 0.6, X + Math.cos(ang) * 2.7, Yc + Math.sin(ang) * 2.7, 1.05, 1.05, sl(GRY, 1.6), "metal");
        } else {
          ell(X, Yc + 1, 2.4, 2.7, sl(GRY, 1), "metal");
          ell(X, Yc + 1.1, 0.95, 1.35, at5(GRY, 0));
          dot(X - 1.3, Yc - 0.2, 0.42, at5(GRY, 4));
        }
      });
      x += Math.cos(ang) * 3; y += Math.sin(ang) * 3;
      if (y > 57) break;
    }
    part(() => {
      ell(hx, hy, 3.5, 3.3, sl(GRY, 0.6, 3), "soft");
      for (let i = -1; i <= 1; i++) line(hx - 2.6, hy + i * 1.3, hx + 0.6, hy + i * 1.3 + 0.3, at5(GRY, 0), 0.18, true);
    });
    if (f % 12 < 3) { line(8, 52, 5.6, 49.6, at5(GOLD, 3), 0.35); line(8, 56, 4.6, 57.2, at5(GOLD, 3), 0.35); }
    const t = f % 24;
    if (t < 18) {
      const bx = 22 - t * 0.8, by = 30 + bob - t * 0.15, mist = ramp("b8bcd4 e8ecf8 fffefd");
      part(() => {
        ell(bx, by, 1.6 + t * 0.14, 1.4 + t * 0.12, mist, "soft");
        if (t > 5) ell(bx - 3, by - 2, 1.1 + t * 0.08, 1.1 + t * 0.07, mist, "soft");
        if (t > 9) ell(bx - 3.4, by + 1.6, 1 + t * 0.05, 0.9 + t * 0.05, mist, "soft");
      }, at5(WHT, 0));
    }
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return krampus_hi;
},
function(){
const tea_stone_mill_hi = (() => {
  // 抹茶を挽く茶臼　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, LO = 10, HI = S - 11;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 5色の基準色を24段階に広げる
  function ramp(s) {
    const src = s.split(" ").map(h => hex("#" + h)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const at5 = (r, i) => r[Math.round(i * (r.length - 1) / 4)];
  const sl = (r, i, j) => r.subarray(Math.round(i * 23 / 4), j === undefined ? 24 : Math.round(j * 23 / 4) + 1);
  const K = hex("#251728"), W = hex("#fffefd");
  const RED = ramp("6e0f24 a81c30 d93438 f4604a ff9a78");
  const ORG = ramp("8a3414 c4561c f08228 ffab46 ffd488");
  const GOLD = ramp("7c4a14 b8781c eeb030 ffd858 fff4ac");
  const GRN = ramp("173f2c 246a3a 3a9a46 66c455 b0e678");
  const LIME = ramp("3d6220 649428 94c232 c4e250 eefa98");
  const BLUE = ramp("1a2660 24489c 2f74d4 50a8f0 a4e0ff");
  const PUR = ramp("2a1440 45245e 673a86 9460b0 c698d8");
  const PINK = ramp("8a2c58 c04a78 ea7098 ff9ebc ffd4e0");
  const BRN = ramp("3c1e1c 62321f 8c4c28 b87038 dc9c58");
  const TAN = ramp("7a5236 a87848 cda066 eac68a fbe6b8");
  const SKIN = ramp("94503c c47858 eaa478 fcc89c ffe4c4");
  const WHT = ramp("8c8cb0 b8bcd4 dce0ee f4f4fa fffefd");
  const GRY = ramp("33334a 50546c 767c92 a0a8ba ccd2de");
  const DRK = ramp("1c1424 2c2438 40384e 5a526c 807a98");

  // 質感用のノイズ表（なめらかな値と粒）
  const NT = new Float32Array(16384), WN = new Float32Array(16384);
  {
    let s = 12345;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    const lat = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) lat[i] = rnd() * 2 - 1;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = lat[yi * 32 + xi], b = lat[yi * 32 + ((xi + 1) & 31)];
        const c = lat[((yi + 1) & 31) * 32 + xi], d = lat[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NT[y * 128 + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        WN[y * 128 + x] = rnd();
      }
    }
  }
  const nz = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const wn = (x, y) => WN[((y & 127) << 7) | (x & 127)];
  // 質感：戻り値は明るさの増減
  function tex(t, x, y) {
    switch (t) {
      case "wood": return nz(x >> 2, y * 2) * 0.09 + (((y + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "woodv": return nz(x * 2, y >> 2) * 0.09 + (((x + (nz(x, y) * 4 | 0) + 128) % 7) === 0 ? -0.13 : 0);
      case "cloth": return (((x + y) & 3) === 0 ? -0.07 : ((x - y) & 3) === 0 ? 0.05 : 0) + nz(x, y) * 0.04;
      case "stone": { const w = wn(x, y); return nz(x, y) * 0.11 + nz(x >> 2, y >> 2) * 0.07 + (w > 0.93 ? -0.17 : w < 0.05 ? 0.15 : 0); }
      case "metal": return nz((x + y * 2) >> 3, (x - y * 2) * 3) * 0.07 + (wn(x, y) > 0.975 ? 0.14 : 0);
      case "paper": return nz(x, y) * 0.04 + nz(x >> 2, y >> 2) * 0.06 + (wn(x, y) > 0.95 ? -0.1 : 0);
      case "leaf": return nz(x, y) * 0.09 + (wn(x, y) > 0.95 ? 0.1 : 0);
      case "fur": return nz(x * 3 + y, y + (x >> 2)) * 0.17 + (wn(x, y >> 1) > 0.9 ? 0.1 : 0);
      case "soft": return nz(x >> 1, y >> 1) * 0.05 + (wn(x, y) - 0.5) * 0.03;
      case "sand": return (wn(x, y) - 0.5) * 0.17 + nz(x >> 1, y >> 1) * 0.05;
      case "scale": {
        const row = Math.floor(y / 5), dx = ((x + (row & 1) * 3 + 600) % 6) - 2.5, dy = y - row * 5;
        const e = dx * dx / 9 + dy * dy / 22;
        return e > 0.8 ? -0.14 : dy === 1 ? 0.09 : 0;
      }
      default: return 0;
    }
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const n = r.length - 1, k = Math.floor(v * n + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.47) * 1.1 + 0.5);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // レイヤー（使い回し）
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const root = newLayer(), pool = [newLayer(), newLayer(), newLayer()];
  let depth = 0, G = root;
  const post = [];
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function put(X, Y, c) {
    G.d[Y * S + X] = c;
    if (X < G.x0) G.x0 = X; if (X > G.x1) G.x1 = X;
    if (Y < G.y0) G.y0 = Y; if (Y > G.y1) G.y1 = Y;
  }
  const toP = v => Math.round((v + 0.5) * Z);
  // 設計座標（0〜67）の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor((x0 + 0.5) * Z)), xb = Math.min(HI, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(LO, Math.floor((y0 + 0.5) * Z)), yb = Math.min(HI, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !G.d[Y * S + X]) continue;
        const c = fn((X + 0.5) / Z - 0.5, y, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  // 楕円。色が段階配列なら左上光源の球面陰影＋照り返し
  function ell(cx, cy, rx, ry, c, t, over) {
    const solid = typeof c === "number", ax = toP(cx), ay = toP(cy);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (solid) return c;
      let v = 0.13 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d);
      if (d > 0.62 && nx * 0.6 + ny * 0.8 > 0.6) v += 0.14;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function poly(p, c, t, over, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const solid = typeof c === "number", ax = toP(p[0][0]), ay = toP(p[0][1]), n = p.length, xs = [];
    let row = -999;
    area(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        const sy = y + 0.011;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((p[j][0] - p[i][0]) * (sy - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x + 0.013 < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((x - a) / (e - a || 1) * 2 - 1) - 0.27 * ((y - b) / (f - b || 1) * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function rect(x, y, w, h, c, t, over, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, solid = typeof c === "number", ax = toP(x), ay = toP(y);
    area(x0, y0, x1, y1, (i, j, X, Y) => {
      if (i < x0 || j < y0 || i >= x1 || j >= y1) return 0;
      if (solid) return c;
      let v = 0.56 - 0.25 * ((i - x0) / w * 2 - 1) - 0.22 * ((j - y0) / h * 2 - 1) + (bias || 0);
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  // 太さが変わる棒。配列なら円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, t, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const solid = typeof c === "number", ax = toP(x0), ay = toP(y0);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ox = x - x0 - u * dx, oy = y - y0 - u * dy, r = r0 + (r1 - r0) * u, d2 = ox * ox + oy * oy;
      if (d2 > r * r) return 0;
      if (solid) return c;
      const s = (ox * 0.55 + oy * 0.83) / (r || 1);
      let v = 0.6 - 0.44 * s;
      if (s < -0.25 && s > -0.62) v += 0.13;
      if (s > 0.72) v += 0.1;
      if (t) v += tex(t, X - ax, Y - ay);
      return pick(c, v, X, Y);
    }, over);
  }
  function path(p, r0, r1, c, t, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, over);
  }
  // 細い線（r は設計座標の半径。0.25で約1画素）
  function line(x0, y0, x1, y1, c, r, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z * 1.2));
    const w = Math.max(1, Math.round((r || 0.22) * 2 * Z));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((x0 + (x1 - x0) * i / n + 0.5) * Z - w / 2), Y = Math.round((y0 + (y1 - y0) * i / n + 0.5) * Z - w / 2);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        const px = X + a, py = Y + b;
        if (px >= LO && px <= HI && py >= LO && py <= HI && (!over || G.d[py * S + px])) put(px, py, c);
      }
    }
  }
  function curve(p, c, r, over) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, r, over); }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, 0, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function lite(c, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function dark(c, k, lift) {
    const r = (c & 255) * k + lift, g = ((c >> 8) & 255) * k + lift * 0.5, b = ((c >> 16) & 255) * k + lift * 1.5;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // 別レイヤーに描き、縁の明暗と輪郭線をつけて重ねる。
  // key を付けた部品は一度だけ描いて使い回し、(mx,my) ずらして置ける（設計座標）
  const kept = new Map();
  function stamp(s, mx, my) {
    const ox = Math.round(mx * Z), oy = Math.round(my * Z), off = oy * S + ox, b = G.d;
    for (let k = 0; k < s.oi.length; k++) { const i = s.oi[k] + off; if (b[i]) b[i] = s.oc[k]; }
    for (let k = 0; k < s.pi.length; k++) b[s.pi[k] + off] = s.pc[k];
    if (s.x0 + ox < G.x0) G.x0 = s.x0 + ox; if (s.x1 + ox > G.x1) G.x1 = s.x1 + ox;
    if (s.y0 + oy < G.y0) G.y0 = s.y0 + oy; if (s.y1 + oy > G.y1) G.y1 = s.y1 + oy;
  }
  function part(fn, ol, key, mx, my) {
    if (key !== undefined && kept.has(key)) { stamp(kept.get(key), mx || 0, my || 0); return; }
    const L = pool[depth++];
    reset(L);
    const base = G;
    G = L;
    fn();
    G = base; depth--;
    if (L.x1 < 0) return;
    const d = L.d, b = base.d, pi = [], pc = [], oi = [], oc = [];
    const keep = key !== undefined;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        let c = d[i];
        if (!c) continue;
        if (!d[i + S] || !d[i + 1]) c = dark(c, 0.74, 4);
        else if (!d[i - S] || !d[i - 1]) c = lite(c, 0.28);
        if (keep) { pi.push(i); pc.push(c); } else put(x, y, c);
      }
    }
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (!n) continue;
        if (keep) { oi.push(i); oc.push(ol || dark(n, 0.3, 14)); }
        else if (b[i]) b[i] = ol || dark(n, 0.3, 14);
      }
    }
    if (keep) {
      const s = { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi), oc: Uint32Array.from(oc), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
      kept.set(key, s);
      stamp(s, mx || 0, my || 0);
    }
  }
  function glint(x, y, c) { post.push([toP(x), toP(y), 0, c, c]); }
  function spark(x, y, r, c, c2) { post.push([toP(x), toP(y), Math.round(r * Z), c, c2 || c]); }
  function dotP(x, y, c) { if (x >= LO && x <= HI && y >= LO && y <= HI) out[y * S + x] = c; }
  function flush() {
    const d = root.d;
    out.fill(0);
    const xa = Math.max(1, root.x0 - 1), xb = Math.min(S - 2, root.x1 + 1);
    const ya = Math.max(1, root.y0 - 1), yb = Math.min(S - 2, root.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { out[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) out[i] = dark(n, 0.2, 18);
      }
    }
    for (const s of post) {
      const x = s[0], y = s[1], r = s[2];
      if (!r) { dotP(x, y, s[3]); dotP(x + 1, y, s[3]); dotP(x, y + 1, s[3]); dotP(x + 1, y + 1, s[3]); continue; }
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? s[4] : s[3];
        dotP(x - k, y, c); dotP(x + k, y, c); dotP(x, y - k, c); dotP(x, y + k, c);
      }
      if (r > 2) { dotP(x - 1, y - 1, s[4]); dotP(x + 1, y - 1, s[4]); dotP(x - 1, y + 1, s[4]); dotP(x + 1, y + 1, s[4]); }
      dotP(x, y, W);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const ST = ramp("1c1a28 2e2c3e 454458 62627a 8c8ea4");
    const MT = ramp("3c6418 5c9020 88c02c b4e04c e0f890");
    function drum(cy, rx, ry, h, id) {
      part(() => {
        area(33 - rx, cy, 33 + rx, cy + h + ry, (x, y, X, Y) => {
          const nx = (x - 33) / rx;
          if (Math.abs(nx) > 1) return 0;
          const e = Math.sqrt(1 - nx * nx);
          if (y > cy + h + ry * e) return 0;
          let v = 0.6 - nx * 0.4 - Math.max(0, nx * nx - 0.6) * 0.5 + tex("stone", X, Y);
          if (y > cy + h + ry * e - 1.1) v += 0.18;
          return pick(ST, v, X, Y);
        });
        ell(33, cy, rx, ry, sl(ST, 2, 3.8), "stone");
        ell(33, cy, rx - 1.6, ry - 1, at5(ST, 1));
        ell(33, cy + 0.35, rx - 2.4, ry - 1.4, sl(ST, 1.2, 3), "stone");
      }, 0, id);
    }
    part(() => {
      ell(33, 53, 28, 7.6, sl(BRN, 0.6), "wood");
      ell(33, 51.6, 24.6, 5.1, at5(BRN, 0));
      ell(33, 52, 24, 4.6, sl(BRN, 0.8, 2.6), "wood");
    }, 0, "tray");
    drum(41, 21, 6, 8, "low");
    part(() => {
      ell(33, 40, 18.6, 5.3, sl(MT, 0.8), "sand");
      for (let i = 0; i < 50; i++) dot(16 + (i * 13) % 35 + (i % 3) * 0.3, 37.6 + (i * 3) % 7, i % 4 ? 0.28 : 0.55, at5(MT, i % 2 ? 4 : 1), true);
    }, at5(MT, 0), "ring");
    drum(27, 16, 6, 10, "up");
    part(() => {
      for (let x = 19.5; x < 48; x += 3.4) {
        const d = 6 * Math.sqrt(1 - ((x - 33) / 16) ** 2);
        line(x, 27.6 + d, x, 36 + d * 0.7, at5(ST, 0), 0.3);
        line(x + 0.6, 27.6 + d, x + 0.6, 36 + d * 0.7, at5(ST, 3), 0.18);
      }
    }, at5(ST, 0), "grooves");
    part(() => {
      ell(29, 26, 4.2, 1.9, at5(ST, 0));
      ell(29, 26.4, 2.8, 1.1, at5(MT, 2), "sand");
      dot(28.4, 26, 0.35, at5(MT, 4));
    }, at5(ST, 3), "hole");
    part(() => { ell(33, 26, 3.1, 1.6, sl(ST, 0.6, 3), "stone"); }, 0, "boss");
    const hx = 33 + Math.cos(a) * 21, hy = 25 + Math.sin(a) * 7;
    const sx = 33 + Math.cos(a) * 9, sy = 26 + Math.sin(a) * 3;
    part(() => {
      seg(sx, sy, hx, hy, 2.3, 2.3, sl(BRN, 0.8), "wood");
      line(sx, sy - 1.2, hx, hy - 1.2, at5(BRN, 4), 0.2, true);
    });
    part(() => {
      seg(hx, hy + 1, hx, hy - 10, 2.7, 2.7, TAN, "woodv");
      ell(hx, hy - 10, 2.7, 1.5, sl(TAN, 2.6), "soft");
      ell(hx, hy - 10, 1.4, 0.7, at5(TAN, 3));
      for (const o of [-2, -0.6]) line(hx - 2.6, hy + o, hx + 2.6, hy + o, at5(BRN, 1), 0.28, true);
    });
    for (let i = 0; i < 26; i++) {
      const t = (f * 2 + i * 11) % 48 / 48;
      const q = 0.15 + ((i * 7) % 26) / 26 * (Math.PI - 0.3);
      const x = 33 + Math.cos(q) * (17 + t * 5), y = 33 + Math.sin(q) * 6 + t * t * 14;
      dot(x, y, i % 4 ? 0.4 : 0.65, at5(MT, i % 3 ? 3 : 4));
      if (i % 4 === 0) dot(x, y - 1.3, 0.28, at5(MT, 2));
    }
    const grow = Math.round((0.7 + 0.3 * (1 - Math.cos(a)) / 2) * 30) / 30;
    for (const [x, y, r] of [[12, 52, 6], [54, 53, 5.5], [25, 56, 5], [43, 57, 4.5]]) {
      part(() => {
        const R = r * grow;
        poly([[x - R, y + 2], [x - R * 0.7, y + 0.4], [x - R * 0.4, y - R * 0.45], [x, y - R * 0.7], [x + R * 0.5, y - R * 0.35], [x + R * 0.75, y + 0.6], [x + R, y + 2], [x + R * 0.4, y + 3], [x - R * 0.4, y + 3]], sl(MT, 0.8), "sand");
        for (let i = 0; i < 9; i++) dot(x + ((i * 7) % 9 - 4) * R * 0.14, y + ((i * 5) % 7 - 3) * R * 0.12, 0.28, at5(MT, 4), true);
      }, at5(MT, 0), "pile" + x + grow);
    }
    if (f % 16 < 6) spark(49, 45, 2.2 - Math.floor(f % 16 / 2) * 0.8, at5(MT, 3), W);
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tea_stone_mill_hi;
}
]);
