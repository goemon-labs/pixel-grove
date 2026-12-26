window.pixelBatch("5391-hi",[
function(){
const cotton_bow_hi = (() => {
  // 綿打ちの弓と槌　12fps・48コマ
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
    const a = f / N * TAU, k = f % 12;
    const hit = k >= 4 && k < 9;
    const amp = hit ? (9 - k) * 0.7 * (k % 2 ? -1 : 1) : 0;
    const A = [8, 39], B = [56, 17];
    const bow = bez(A, [4, 13], [30, 2], B, 40);
    part(() => {
      path(bow, 2.7, 2.1, BRN.subarray(5), "wood");
      curve(bow.map(p => [p[0] - 0.4, p[1] - 0.9]), at5(BRN, 4), 0.2, true);
      curve(bow.slice(2, 38).map(p => [p[0] + 0.2, p[1] + 0.5]), at5(BRN, 1), 0.18, true);
      for (let i = 15; i <= 25; i++) {
        ell(bow[i][0], bow[i][1], 2.7, 2.7, sl(RED, 1, 3.2), "cloth", true);
      }
      for (let i = 15; i <= 26; i += 2) line(bow[i][0] - 1, bow[i][1] - 2.6, bow[i][0] + 1, bow[i][1] + 2.6, at5(RED, 0), 0.2, true);
      for (const i of [3, 37]) {
        ell(bow[i][0], bow[i][1], 2.9, 2.9, sl(GOLD, 0.8), "metal", true);
        dot(bow[i][0] - 0.8, bow[i][1] - 0.8, 0.55, at5(GOLD, 4), true);
      }
    }, 0, "bow");
    const nx = 0.42, ny = 0.91;
    const str = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32, d = Math.sin(u * Math.PI) * amp;
      str.push([A[0] + (B[0] - A[0]) * u + nx * d, A[1] + (B[1] - A[1]) * u + ny * d]);
    }
    part(() => { curve(str, at5(TAN, 4), 0.45); }, at5(BRN, 0));
    if (hit) {
      for (let i = 1; i < 32; i++) dot(A[0] + (B[0] - A[0]) * i / 32 - nx * amp, A[1] + (B[1] - A[1]) * i / 32 - ny * amp, 0.3, at5(TAN, 2));
    }
    const COT = sl(WHT, 0.5);
    function fluff(x, y, r, id, mx, my) {
      part(() => {
        ell(x, y, r, r * 0.85, COT, "soft");
        ell(x - r * 0.8, y + r * 0.35, r * 0.7, r * 0.6, COT, "soft");
        ell(x + r * 0.8, y + r * 0.3, r * 0.72, r * 0.62, COT, "soft");
        ell(x + r * 0.2, y - r * 0.55, r * 0.65, r * 0.55, sl(WHT, 1.6), "soft");
        ell(x - r * 0.35, y - r * 0.2, r * 0.5, r * 0.45, sl(WHT, 2), "soft");
        for (let i = 0; i < Math.round(r * 2); i++) {
          const q = i * 2.4, d = Math.sqrt((i + 0.5) / (r * 2)) * 0.9;
          const px = x + Math.cos(q) * r * d * 1.2, py = y + Math.sin(q) * r * d * 0.7;
          curve([[px - 0.9, py], [px, py - 0.6], [px + 0.9, py + 0.2]], at5(WHT, i % 2 ? 1 : 2), 0.18, true);
        }
      }, at5(WHT, 0), id, mx, my);
    }
    fluff(13, 55, 5.5, "c0");
    fluff(28, 52, 7, "c1");
    fluff(43, 55, 6, "c2");
    fluff(22, 57, 4.5, "c3");
    fluff(36, 57, 4.5, "c4");
    [[18, 0, 3.4], [34, 16, 3], [26, 32, 2.6], [47, 8, 2.4], [12, 24, 2], [40, 40, 2]].forEach(p => {
      const t = (f + p[1]) % 48 / 48;
      const x = p[0] + Math.sin(a * 2 + p[1]) * 3 + (t - 0.5) * 6, y = 49 - t * 30;
      const r = Math.round(p[2] * (1 - t * 0.4) * 4) / 4;
      fluff(30, 30, r, "f" + r, x - 30, y - 30);
      line(x + r * 1.5, y, x + r * 1.5 + 1.2, y - 0.8, at5(WHT, 1), 0.18);
    });
    const ang = k < 4 ? -0.75 + k * 0.04 : k < 6 ? 0 : -0.15 - (k - 6) * 0.1;
    const piv = [58, 52], head = [38, 28];
    const h = rot(head[0], head[1], piv[0], piv[1], -ang);
    part(() => {
      seg(piv[0], piv[1], h[0], h[1], 2.1, 1.9, TAN, "woodv");
      for (let i = 1; i < 6; i++) {
        const u = i * 0.045;
        dot(piv[0] + (h[0] - piv[0]) * u, piv[1] + (h[1] - piv[1]) * u, 1.9, at5(BRN, i % 2 ? 1 : 3), true);
      }
    });
    const dx = h[0] - piv[0], dy = h[1] - piv[1], L = Math.hypot(dx, dy);
    const ex = -dy / L, ey = dx / L;
    part(() => {
      seg(h[0] - ex * 6, h[1] - ey * 6, h[0] + ex * 6, h[1] + ey * 6, 4.5, 4.5, BRN.subarray(5), "wood");
      for (const s of [-4, 4]) {
        line(h[0] + ex * s - dx / L * 4.6, h[1] + ey * s - dy / L * 4.6, h[0] + ex * s + dx / L * 4.6, h[1] + ey * s + dy / L * 4.6, at5(GRY, 1), 0.6, true);
        line(h[0] + ex * s - dx / L * 4.6 - ex * 0.5, h[1] + ey * s - dy / L * 4.6 - ey * 0.5, h[0] + ex * s + dx / L * 4.6 - ex * 0.5, h[1] + ey * s + dy / L * 4.6 - ey * 0.5, at5(GRY, 4), 0.18, true);
      }
      dot(h[0] + ex * 6, h[1] + ey * 6, 2.2, at5(TAN, 2), true); dot(h[0] + ex * 6, h[1] + ey * 6, 0.9, at5(TAN, 3), true);
    });
    if (k >= 4 && k < 7) spark(32, 26, 7.4 - k, at5(GOLD, 3), at5(GOLD, 4));
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cotton_bow_hi;
},
function(){
const noh_actor_hi = (() => {
  // 能面をかけた能楽師　12fps・48コマ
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
    const X = Math.round(Math.sin(a) * 2.4 * Z) / Z, step = Math.sin(a * 2);
    const tilt = Math.round(Math.sin(a * 2 + 0.6) * 1.4);
    const R = ramp("4a0c2c 781434 a82038 d03c40 ee6a50");
    const G2 = ramp("1c2448 283866 385488 5878a8 88a8c8");
    const M = ramp("b89c88 dcc4ac f4e4cc fffaec");
    for (const [x, s, id] of [[26, step, "a"], [39, -step, "b"]]) {
      const dx = s * 2;
      part(() => {
        ell(x, 58, 4.5, 2.7, sl(WHT, 0.6), "cloth");
        line(x - 1.4, 58, x - 0.8, 60.2, at5(GRY, 2), 0.22, true);
      }, 0, "tabi" + id, X + dx, 0);
    }
    part(() => {
      poly([[21, 40], [45, 40], [48, 48], [50, 56], [42, 56.6], [34, 57], [33, 52], [32, 57], [24, 56.6], [16, 56], [18, 48]], G2, "cloth");
      for (const x of [23, 28, 38, 43]) {
        const m = x < 33 ? -3 : 3;
        line(x, 43, x + m, 55.4, at5(G2, 0), 0.35, true);
        line(x + 1, 43, x + m + 1, 55.4, at5(G2, 3), 0.18, true);
      }
      for (const [x, y] of [[20, 52], [26, 49], [40, 49], [46, 52], [30, 46], [36, 46]]) {
        curve([[x - 1.6, y + 0.6], [x, y - 0.8], [x + 1.6, y + 0.6]], at5(GOLD, 2), 0.2, true);
        dot(x, y + 0.8, 0.35, at5(GOLD, 3), true);
      }
    }, 0, "hakama", X, 0);
    function crest(x, y) {
      for (let i = 0; i < 6; i++) {
        const q = i * TAU / 6;
        ell(x + Math.cos(q) * 1.7, y + Math.sin(q) * 1.7, 0.85, 0.85, at5(GOLD, i < 3 ? 2 : 3), 0, true);
      }
      dot(x, y, 0.85, at5(GOLD, 4), true); dot(x, y, 0.35, at5(RED, 2), true);
    }
    const lattice = (x0, y0, x1, y1) => {
      area(x0, y0, x1, y1, (x, y, px, py) => ((px + py) % 9 === 0 || (px - py + 900) % 9 === 0) && wn(px, py) > 0.45 ? at5(R, 4) : 0, true);
    };
    part(() => { poly([[24, 25], [13, 29], [9, 37], [6, 45], [19, 48], [25, 40]], sl(R, 0, 3.4), "cloth"); lattice(5, 25, 26, 49); crest(12, 40); crest(18, 33); }, 0, "sleeveB", X, 0);
    part(() => {
      poly([[23, 25], [43, 25], [44, 35], [46, 46], [20, 46], [22, 35]], R, "cloth");
      lattice(20, 25, 46, 46);
      crest(25, 34); crest(42, 34);
      poly([[27, 25], [39, 25], [33, 35]], sl(WHT, 1.4, 3), "cloth", true);
      poly([[29, 25], [37, 25], [33, 32]], sl(G2, 1), "cloth", true);
      curve([[27, 25], [33, 35], [39, 25]], at5(GOLD, 3), 0.35, true);
      rect(20, 39, 27, 5.4, sl(GOLD, 0.6, 3.6), "cloth", true);
      line(20, 39, 46, 39, at5(GOLD, 4), 0.25, true); line(20, 43.8, 46, 43.8, at5(GOLD, 0), 0.3, true);
      for (let x = 22; x < 46; x += 6) {
        poly([[x + 1, 39.8], [x + 2.6, 41.4], [x + 1, 43], [x - 0.6, 41.4]], at5(GOLD, 4), 0, true);
        dot(x + 1, 41.4, 0.5, at5(RED, 2), true);
        dot(x + 4, 41.4, 0.45, at5(G2, 1), true);
      }
      crest(25, 50); crest(41, 50);
    }, 0, "torso", X, 0);
    const fy = Math.round(Math.sin(a) * 1.5 * Z) / Z;
    part(() => {
      poly([[41 + X, 25], [49 + X, 30 + fy], [54 + X, 34 + fy], [53 + X, 40 + fy], [52 + X, 46 + fy], [42 + X, 44], [39 + X, 33]], R, "cloth");
      lattice(39 + X, 25, 55 + X, 47 + fy);
      crest(47 + X, 38 + fy);
      curve([[54 + X, 34 + fy], [53 + X, 40 + fy], [52 + X, 46 + fy]], at5(GOLD, 2), 0.35, true);
    });
    {
      const cx = 52 + X, cy = 34 + fy;
      part(() => {
        const p = [[cx, cy]];
        for (let i = 0; i <= 16; i++) {
          const q = -2.25 + i * 0.11 + Math.sin(a) * 0.1;
          p.push([cx + Math.cos(q) * 12, cy + Math.sin(q) * 14]);
        }
        poly(p, sl(GOLD, 0.8), "paper");
        for (let i = 1; i < 18; i += 2) line(cx, cy, p[i][0], p[i][1], at5(GOLD, 1), 0.2, true);
        curve(p.slice(1), at5(GOLD, 4), 0.35, true);
        ell(cx - 1, cy - 9, 2.9, 2.9, sl(RED, 1, 3.6), "soft", true);
      }, at5(BRN, 0));
      part(() => {
        ell(cx, cy + 1, 2.5, 2.5, sl(SKIN, 2), "soft");
        for (let i = 0; i < 3; i++) line(cx - 2, cy + 0.2 + i, cx + 0.4, cy + 0.4 + i, at5(SKIN, 1), 0.18, true);
      });
    }
    part(() => {
      ell(33, 14, 11.6, 10.6, sl(DRK, 0, 3), "woodv");
      poly([[22, 14], [23, 21], [25, 28], [29, 25], [37, 25], [41, 28], [43, 21], [44, 14]], sl(DRK, 0, 2.6), "woodv");
      rect(30, 3.6, 7, 3.6, sl(DRK, 0.6, 3), "woodv");
      rect(29, 7, 9, 1.4, sl(RED, 1, 3.6), "cloth");
      curve(bez([24, 12], [26, 6], [33, 5], [39, 7], 12), at5(DRK, 4), 0.3, true);
    }, 0, "hair", X, 0);
    const mx = 33 + Math.round(tilt * 0.4), t5 = tilt * 0.5, y = 15 + tilt;
    part(() => {
      poly([[mx - 7, 11 + t5], [mx - 3, 9 + t5], [mx + 3, 9 + t5], [mx + 7, 11 + t5], [mx + 7.4, 16 + t5], [mx + 6.4, 20.6 + t5], [mx + 3.4, 24.6 + tilt * 0.6], [mx, 25.8 + tilt * 0.6], [mx - 3.4, 24.6 + tilt * 0.6], [mx - 6.4, 20.6 + t5], [mx - 7.4, 16 + t5]], sl(M, 1), "soft", false, 0.08);
      for (const m of [-1, 1]) {
        ell(mx + m * 4, y - 6, 1.6, 0.9, hex("#605060"), 0, true);
        curve([[mx + m * 1.6, y - 3.4], [mx + m * 3.4, y - 4.2], [mx + m * 5.2, y - 3.2]], at5(M, 0), 0.22, true);
        curve([[mx + m * 1.4, y], [mx + m * 3, y - 0.6], [mx + m * 4.8, y + 0.2]], K, 0.3, true);
        line(mx + m * 2.2, y + 0.8, mx + m * 3.8, y + 0.8, at5(M, 0), 0.18, true);
        if (tilt < 0) dot(mx + m * 2, y + 0.9, 0.4, K, true);
        if (tilt > 0) dot(mx + m * 5, y - 0.6, 0.4, K, true);
        ell(mx + m * 4.6, y + 3.4, 1.4, 0.9, hex("#f4ccb8"), 0, true);
      }
      line(mx - 0.6, y + 0.4, mx - 0.6, y + 2.8, at5(M, 0), 0.2, true);
      curve([[mx - 1.2, y + 3.2], [mx, y + 3.6], [mx + 1.2, y + 3.2]], at5(M, 0), 0.22, true);
      const lift = tilt < 0 ? -0.9 : tilt > 0 ? 0.9 : 0;
      curve([[mx - 2.8, y + 6 + lift], [mx - 1, y + 6.2], [mx + 1, y + 6.2], [mx + 2.8, y + 6 + lift]], at5(RED, 1), 0.35, true);
      line(mx - 1, y + 7.2, mx + 1, y + 7.2, at5(RED, 2), 0.3, true);
    }, at5(M, 0), "mask" + tilt, X, 0);
    part(() => {
      for (const m of [-1, 1]) curve(bez([33 + m * 2, 8.4], [33 + m * 9, 10], [33 + m * 9, 18], [33 + m * 9.4, 26], 14), at5(DRK, 1), 0.6);
    }, at5(DRK, 0), "locks", X, 0);
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return noh_actor_hi;
},
function(){
const window_cleaner_hi = (() => {
  // 高層の窓拭き職人　12fps・48コマ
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
    const p = 0.5 - 0.5 * Math.cos(a + 1.5);
    const bob = Math.round(Math.sin(a * 2) * 0.8 * Z) / Z;
    const sx = Math.round(28 + p * 24), sy = 20 + Math.round(Math.sin(a * 4) * 6);
    const SKY = ramp("3c84d8 5cacf0 88ccfc bce6ff");
    part(() => {
      rect(9, 8, 49, 36, sl(GRY, 1.6), "metal");
      rect(11, 10, 45, 32, at5(GRY, 1));
      for (const [x, y] of [[10, 9], [56, 9], [10, 42], [56, 42]]) dot(x, y, 0.55, at5(GRY, 1));
      rect(12, 11, 43, 30, ramp("9ca2b0 b4bac4 c8ccd4"), "sand");
      for (let i = 0; i < 26; i++) {
        const x = 13 + (i * 17) % 40, y = 12 + (i * 11) % 27;
        line(x, y, x + 1.8 + (i % 3), y - 0.7, i % 2 ? hex("#8c92a0") : hex("#d8dce4"), 0.18, true);
      }
    }, 0, "frame");
    // ふいた側には青空が映る
    part(() => {
      area(12, 11, sx, 40.4, (x, y, X, Y) => x < 11.5 || y < 10.5 ? 0 : pick(SKY, (y - 9) / 34 + tex("soft", X, Y), X, Y));
      for (const [x, y, r] of [[19, 17, 3], [23, 16, 4], [27, 18, 3], [43, 31, 3], [47, 30, 3.6]]) {
        area(x - r - 1, y - r, Math.min(sx, x + r + 1), y + r + 0.6, (i, j, X, Y) => {
          const d = Math.hypot((i - x) * 0.8, j - y);
          return d <= r && j <= y + 1.2 ? j > y + 0.3 || d > r - 0.6 && i > x ? at5(WHT, 2) : W : 0;
        }, true);
      }
      for (let y = 11; y < 41; y += 0.4) {
        const x = sx - 10 + (40 - y) * 0.4;
        if (x < sx - 0.5 && x > 12) line(x, y, x, y, hex("#e8f8ff"), 0.3, true);
        if (x - 3 < sx - 0.5 && x - 3 > 12) line(x - 3, y, x - 3, y, at5(SKY, 3), 0.18, true);
      }
    });
    part(() => { rect(32.8, 11, 2.4, 30, sl(GRY, 1, 3.6), "metal"); }, at5(GRY, 0), "mullion");
    for (const x of [8, 59]) {
      line(x, 5, x, 48 + bob, at5(TAN, 1), 0.4);
      for (let y = 5.5 + (f % 8) * 0.25; y < 47; y += 2) line(x - 0.35, y + 0.7, x + 0.35, y, at5(TAN, 4), 0.18);
    }
    const bx = sx - 13;
    part(() => {
      poly([[43, 37], [57, 37], [58, 52], [42, 52]], sl(BLUE, 0, 3), "cloth");
      line(50, 39, 50, 49, at5(BLUE, 0), 0.3, true);
      for (const [x0, x1] of [[45, 47], [55, 53]]) {
        line(x0, 38, x1, 49, at5(GOLD, 2), 0.55, true);
        line(x0 - 0.3, 38, x1 - 0.3, 49, at5(GOLD, 4), 0.18, true);
      }
      rect(46, 42, 2.6, 2.6, at5(BLUE, 1), 0, true);
      line(43, 48, 57, 48, at5(DRK, 2), 0.6, true);
    }, 0, "body", bx - 50, bob);
    part(() => {
      ell(50, 32, 6.1, 6.1, sl(SKIN, 1), "soft");
      ell(45, 33, 1.7, 2.1, at5(SKIN, 2)); dot(45, 33, 0.6, at5(SKIN, 1));
      for (const x of [51.4, 54.4]) { ell(x, 32.6, 0.7, 1.2, K); dot(x - 0.25, 32, 0.3, W); }
      ell(49, 34.4, 1.3, 0.8, at5(PINK, 3), 0, true);
      curve([[51.6, 35.2], [53, 36.2], [54.4, 35.4]], hex("#8c3c3c"), 0.25, true);
    }, 0, "head", bx - 50, bob);
    part(() => {
      area(42, 23, 58, 30, (x, y, X, Y) => {
        const nx = (x - 50) / 7.1, ny = (y - 28.4) / 5.2, d = nx * nx + ny * ny;
        return d <= 1 && y < 30 ? pick(sl(GOLD, 0.8), 0.14 - 0.4 * nx - 0.5 * ny + 0.64 * Math.sqrt(1 - d), X, Y) : 0;
      });
      rect(43, 29, 16.4, 2.2, sl(GOLD, 1, 3.6), "metal");
      line(50, 23.6, 50, 28.6, at5(GOLD, 4), 0.4, true);
      ell(47, 26, 1.4, 0.9, at5(GOLD, 4), 0, true);
    }, at5(GOLD, 0), "helmet", bx - 50, bob);
    part(() => {
      path([[bx + 5, 40 + bob], [sx + 6, 34 + bob * 0.5], [sx + 1, sy + 7]], 2.7, 2.1, sl(BLUE, 1), "cloth");
    });
    part(() => { seg(sx, sy + 2, sx + 1, sy + 7, 1.25, 1.25, sl(GRY, 1.6), "metal"); });
    part(() => {
      rect(sx - 1, sy - 6, 3, 13, sl(ORG, 0.8), "soft");
      line(sx - 0.6, sy - 5, sx - 0.6, sy + 6, at5(ORG, 4), 0.18, true);
      rect(sx + 2, sy - 7, 1.4, 15, DRK.subarray(4), "metal");
    });
    part(() => {
      ell(sx + 1, sy + 7, 2.5, 2.3, sl(WHT, 0.6), "cloth");
      for (let i = 0; i < 2; i++) line(sx - 0.4, sy + 6.4 + i * 1.3, sx + 2, sy + 6 + i * 1.3, at5(WHT, 0), 0.18, true);
    });
    if (p > 0.15) {
      const u = f % 16;
      if (u < 8) spark(sx - 7, 25, 3.2 - Math.floor(u / 3), at5(SKY, 3), W);
      if (u >= 8) spark(sx - 13, 16, 3.2 - Math.floor((u - 8) / 3), at5(SKY, 3), W);
    }
    part(() => {
      rect(7, 48, 54, 3, sl(GRY, 2), "metal");
      for (const x of [9, 21, 33, 45, 57]) rect(x, 50, 2, 6, sl(GRY, 1.6, 3.6), "metal");
      rect(7, 55, 54, 5, sl(RED, 0.8), "metal");
      line(7, 55, 60, 55, at5(RED, 4), 0.25, true);
      for (let x = 11; x < 58; x += 8) {
        poly([[x, 56.6], [x + 3, 56.6], [x + 5, 58.8], [x + 2, 58.8]], at5(GOLD, 3), 0, true);
      }
      for (let x = 9; x < 60; x += 6) dot(x, 55.8, 0.4, at5(RED, 4), true);
    }, 0, "gondola", 0, bob);
    part(() => {
      poly([[47, 51], [56, 51], [54.4, 56], [48.6, 56]], sl(GRN, 0.8), "metal");
      rect(47, 50.8, 9.4, 1.4, sl(GRN, 2.4), "soft");
      line(49, 53, 49.6, 55, at5(GRN, 4), 0.3, true);
    }, at5(GRN, 0), "bucket", 0, bob);
    curve([[48, 51 + bob], [49, 49 + bob], [51, 48 + bob], [53.6, 49 + bob], [55, 51 + bob]], at5(GRY, 4), 0.3);
    for (let i = 0; i < 3; i++) {
      const y = 50.4 + bob - ((f + i * 16) % 24) * 0.12;
      dot(49.6 + i * 2.2, y, 0.55, at5(SKY, 3)); dot(49.4 + i * 2.2, y - 0.2, 0.22, W);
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
return window_cleaner_hi;
},
function(){
const cooper_hi = (() => {
  // 樽づくりの職人　12fps・48コマ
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
    const k = f % 12;
    const hit = k >= 5 && k < 8;
    const sq = hit ? 1 : 0;
    const bx = 43, top = 25 + (hit ? 1 : 0), bot = 58;
    const half = y => 12 + Math.sin((y - 25) / 33 * Math.PI) * (5 - sq);
    // 樽（回転する板目）
    {
      const turn = f / N * TAU * 2 / 14 * 3;
      part(() => {
        area(bx - 18, top, bx + 18, bot, (x, y, X, Y) => {
          const h = half(y), n = (x - bx) / h;
          if (n < -1 || n > 1) return 0;
          const q = Math.asin(n) - turn, u = q / (TAU / 14), fr = u - Math.floor(u), plank = ((Math.floor(u) % 3) + 3) % 3;
          let v = 0.72 - n * 0.4 - n * n * 0.3 + (plank - 1) * 0.05;
          v += nz(Math.floor((plank + fr) * 60) * 2, Y >> 3) * 0.09 + (wn(plank, Y >> 2) > 0.95 ? -0.12 : 0);
          if (fr < 0.1) v -= 0.34; else if (fr < 0.2) v += 0.12;
          return pick(BRN.subarray(5), v, X, Y);
        });
        for (const [y, th] of [[top + 3, 3], [36, 3], [50, 3], [bot - 3, 3]]) {
          area(bx - 18, y - 1, bx + 18, y + th, (x, j, X, Y) => {
            const n = (x - bx) / half(j), yy = j - (1 - n * n) * 1.4;
            if (yy < y - 1 || yy >= y + th - 1) return 0;
            const t = (yy - y + 1) / th;
            return pick(sl(GRY, 0.6), 0.72 - n * 0.45 + (t < 0.2 ? 0.24 : t > 0.8 ? -0.3 : 0) + tex("metal", X, Y), X, Y);
          }, true);
        }
      }, 0, "barrel" + (f % 24) + sq);
      for (let i = 0; i < 5; i++) {
        const q = i * TAU / 5 + f / N * TAU;
        if (Math.cos(q) > 0.3) for (const y of [38, 52]) { dot(bx + Math.sin(q) * 15, y, 0.6, at5(GRY, 4), true); dot(bx + Math.sin(q) * 15 + 0.3, y + 0.3, 0.3, at5(GRY, 1), true); }
      }
    }
    part(() => {
      ell(bx, top, 12.6, 3.7, sl(TAN, 1), "wood");
      ell(bx, top + 0.5, 9.6, 2.3, at5(BRN, 1));
      ell(bx, top + 0.9, 9, 1.7, sl(BRN, 0.6, 2.4), "wood");
    }, 0, "rim" + sq);
    const hy = hit ? top + 1 : top - 1;
    part(() => {
      area(bx - 14, hy - 4, bx + 14, hy + 4.4, (x, y, X, Y) => {
        const d = Math.hypot((x - bx) / 13.7, (y - hy) / 4.1);
        return d <= 1 && d > 0.74 && y >= hy - 1 ? pick(sl(GRY, 1.6), 0.8 - (x - bx) / 26 + tex("metal", X, Y), X, Y) : 0;
      });
    }, 0, "hoop" + sq);
    part(() => {
      seg(14, 45, 11, 56, 4.1, 3.1, sl(DRK, 0.6), "cloth");
      seg(21, 45, 24, 56, 4.1, 3.1, sl(DRK, 0.6), "cloth");
    }, 0, "legs");
    part(() => {
      for (const x of [10, 25]) part(() => {
        ell(x, 58, 4.7, 2.7, BRN, "stone");
        line(x - 3, 58.8, x + 3, 58.8, at5(BRN, 0), 0.25, true);
        dot(x + 2, 57, 0.5, at5(BRN, 4));
      });
    }, 0, "boots");
    part(() => {
      poly([[10, 29], [16, 27.6], [23, 28], [27, 36], [24, 48], [10, 48], [8, 38]], sl(WHT, 0.6), "cloth");
      curve([[11, 31], [10, 38], [12, 45]], at5(WHT, 0), 0.2, true);
    }, 0, "shirt");
    part(() => {
      poly([[15, 33], [24, 33], [27, 51], [20, 51.6], [12, 51]], sl(BRN, 1.4), "stone");
      line(16, 33, 13, 28, at5(BRN, 1), 0.55); line(23, 33, 22, 28, at5(BRN, 1), 0.55);
      rect(16, 40, 8, 5.4, sl(BRN, 0.6, 2.4), "stone", true);
      line(16, 40, 23.4, 40, at5(BRN, 3), 0.25, true);
      for (let x = 16.5; x < 23.5; x += 1.6) dot(x, 41.2, 0.25, at5(TAN, 3), true);
      for (const [x, y] of [[16, 34.6], [23, 34.6]]) { dot(x, y, 0.75, at5(GOLD, 3), true); dot(x - 0.2, y - 0.2, 0.3, at5(GOLD, 4), true); }
      curve([[14, 49], [20, 49.6], [25.4, 49]], at5(TAN, 2), 0.18, true);
    }, 0, "apron");
    const d = hit ? 1 : 0;
    part(() => {
      ell(18, 20, 8.1, 8.1, sl(SKIN, 1), "soft");
      ell(12.6, 22, 1.7, 2.1, at5(SKIN, 1));
      for (const x of [20.6, 24.4]) { ell(x, 21.6, 0.85, 1.2, K); dot(x - 0.3, 21, 0.35, W); }
      line(19.4, 19.8, 22, 19.4, at5(BRN, 0), 0.35, true); line(23.6, 19.4, 25.6, 20, at5(BRN, 0), 0.35, true);
      ell(18.4, 24, 1.5, 0.9, at5(PINK, 3), 0, true);
      poly([[18, 24.6], [22, 25.2], [26, 24.4], [24.6, 27.4], [21, 28.2], [18.6, 27]], sl(BRN, 0, 2), "fur", true);
      line(20, 25.4, 24, 25.6, at5(BRN, 3), 0.2, true);
      ell(23.6, 23, 1.2, 1.3, at5(SKIN, 1), 0, true);
    }, 0, "head", 0, d);
    part(() => {
      ell(17, 15, 9.1, 5.6, sl(DRK, 1), "cloth");
      rect(8, 17, 19, 2.2, sl(BLUE, 1, 3), "cloth");
      path([[9, 18], [6, 21], [6, 24]], 1.5, 0.8, sl(BLUE, 1), "cloth");
      curve([[11, 13], [15, 10.6], [21, 11]], at5(DRK, 4), 0.25, true);
    }, 0, "cap", 0, d);
    const ang = k < 4 ? -1.3 - k * 0.03 : k === 4 ? -0.8 : hit ? -0.12 : -0.3 - (k - 8) * 0.25;
    const sh = [20, 33], hand = [29 + Math.cos(ang) * 3, 33 + Math.sin(ang) * 7];
    const head = [hand[0] + Math.cos(ang) * 10, hand[1] + Math.sin(ang) * 10];
    part(() => { seg(hand[0] - Math.cos(ang) * 2, hand[1] - Math.sin(ang) * 2, head[0], head[1], 1.45, 1.45, TAN, "wood"); });
    part(() => {
      const ex = -Math.sin(ang), ey = Math.cos(ang);
      seg(head[0] - ex * 3.7, head[1] - ey * 3.7, head[0] + ex * 3.7, head[1] + ey * 3.7, 3.5, 3.5, GRY, "metal");
      for (const s of [-2.4, 2.4]) line(head[0] + ex * s - ey * 3, head[1] + ey * s + ex * 3, head[0] + ex * s + ey * 3, head[1] + ey * s - ex * 3, at5(GRY, 1), 0.28, true);
    });
    part(() => { path([sh, [19, 41], hand], 3.3, 2.5, sl(WHT, 0.6), "cloth"); });
    part(() => {
      ell(hand[0], hand[1], 2.9, 2.7, sl(SKIN, 1), "soft");
      for (let i = -1; i <= 1; i++) line(hand[0] - 0.4, hand[1] + i * 1.2, hand[0] + 2, hand[1] + i * 1.2 + 0.2, at5(SKIN, 1), 0.18, true);
    });
    if (hit) {
      spark(head[0] + 3, head[1] + 1, 4.4 - (k - 5), at5(GOLD, 2), at5(GOLD, 4));
      const r = (k - 5) * 3;
      line(48 + r, 19 - r * 0.5, 51 + r, 17 - r * 0.5, at5(GOLD, 3), 0.35);
      line(52 + r, 24, 55 + r, 23, at5(GOLD, 3), 0.35);
      line(44 + r, 16 - r, 45 + r, 13 - r, at5(GOLD, 3), 0.35);
    }
    for (let i = 0; i < 6; i++) {
      const x = 28 + i * 1.3 + (i > 2 ? 24 : 0);
      curve([[x, 60.6 - (i % 2)], [x + 1, 59.6 - (i % 2)], [x + 2, 60.4 - (i % 2)]], at5(TAN, 3), 0.25);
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
return cooper_hi;
},
function(){
const raise_hand_button_hi = (() => {
  // 会議の挙手ボタン　12fps・48コマ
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
    const press = f >= 8 && f < 13;
    const jump = f >= 13 && f < 25 ? Math.round(Math.sin((f - 13) / 12 * Math.PI) * 5 * Z) / Z : f >= 25 && f < 29 ? Math.round(Math.sin((f - 25) / 4 * Math.PI) * 2 * Z) / Z : 0;
    const d = press ? 2 : 0;
    // 角丸の板を1枚の面として塗る（左上が明るい）
    function round(y, c, t) {
      area(8.5, y - 0.5, 57.5, y + 31.5, (x, j, X, Y) => {
        const qx = Math.abs(x - 33) - 18.5, qy = Math.abs(j - y - 15.5) - 10;
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) > 6) return 0;
        return pick(c, 0.56 - (x - 33) / 100 - (j - y - 16) / 60 + tex(t, X, Y), X, Y);
      });
    }
    part(() => {
      round(25, sl(BRN, 1.4, 3), "soft");
    }, 0, "shadow");
    part(() => { round(22, sl(GOLD, 0.6, 2), "soft"); }, 0, "side", 0, d);
    part(() => {
      round(20, sl(GOLD, 1.8, 3.4), "soft");
      area(9, 20, 57, 52, (x, y, X, Y) => y < 23 ? at5(GOLD, 4) : y < 34 ? pick(sl(GOLD, 2.4, 3.6), (34 - y) / 11, X, Y) : 0, true);
      line(14, 22.4, 24, 22.4, W, 0.55, true); line(27, 22.4, 29, 22.4, W, 0.55, true);
      line(11.4, 26, 11.4, 31, W, 0.45, true);
      curve([[12, 48], [14, 50.6], [20, 51], [46, 51], [52, 50.4], [55, 47]], at5(GOLD, 1), 0.35, true);
    }, at5(GOLD, 0), "cap", 0, d);
    const Y = 3 + d - jump + (press ? 1 : 0);
    const wave = f >= 25 && f < 44 ? Math.sin((f - 25) * 0.9) * 0.16 : 0;
    const R = (x, y) => rot(x, y + Y, 33, 46 + Y, wave);
    const HW = sl(WHT, 0.4);
    part(() => {
      for (const [x0, y0, x1, y1] of [[27, 36, 25, 23], [32, 35, 32, 19], [37, 36, 39, 21], [41, 39, 45, 27]]) {
        const p = R(x0, y0), q = R(x1, y1);
        part(() => {
          seg(p[0], p[1], q[0], q[1], 2.95, 2.65, HW, "soft");
          for (const u of [0.42, 0.72]) {
            const mx = p[0] + (q[0] - p[0]) * u, my = p[1] + (q[1] - p[1]) * u;
            line(mx - 1.3, my, mx + 1.3, my + 0.2, at5(WHT, 1), 0.18, true);
          }
        }, at5(GOLD, 0));
      }
      const t0 = R(28, 43), t1 = R(19, 35);
      part(() => { seg(t0[0], t0[1], t1[0], t1[1], 3.45, 2.65, HW, "soft"); }, at5(GOLD, 0));
      const c = R(34, 41);
      ell(c[0], c[1], 10.1, 9.1, HW, "soft");
      poly([R(27, 45), R(41, 45), R(39, 49), R(29, 49)], HW, "soft");
      curve([R(28, 40.6), R(31, 43.4), R(31.6, 47)], at5(WHT, 1), 0.22, true);
      curve([R(30, 39), R(34, 40.6), R(39, 39.6)], at5(WHT, 2), 0.2, true);
      line(R(29, 48.6)[0], R(29, 48.6)[1], R(39, 48.6)[0], R(39, 48.6)[1], at5(WHT, 0), 0.25, true);
    }, at5(GOLD, 0));
    for (let i = 0; i < 3; i++) {
      const on = f >= 15 + i * 7 || f < 4;
      const x = 18 + i * 15, pop = f >= 15 + i * 7 && f < 18 + i * 7 ? 1.4 : 0;
      part(() => {
        ell(x, 10, 5 + pop, 5 + pop, on ? sl(GRN, 0.6) : sl(GRY, 1.6), "soft");
        ell(x, 10, 3.2 + pop * 0.6, 3.2 + pop * 0.6, on ? sl(GRN, 1.6) : sl(GRY, 2), "soft");
        ell(x - 1.6, 8.2, 1.3, 0.9, W);
        dot(x + 2, 12.4, 0.5, on ? at5(GRN, 4) : at5(GRY, 4));
      }, on ? at5(GRN, 0) : at5(GRY, 0), "lamp" + i + on + pop);
      if (pop) spark(x + 5, 6, 2.4, at5(GOLD, 2), at5(GOLD, 4));
    }
    if (jump > 3) {
      line(14, 16, 17, 20, at5(ORG, 2), 0.45); line(52, 16, 49, 20, at5(ORG, 2), 0.45); line(10, 22, 14, 23, at5(ORG, 2), 0.45); line(56, 22, 52, 23, at5(ORG, 2), 0.45);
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
return raise_hand_button_hi;
},
function(){
const elephant_shrew_hi = (() => {
  // ハネジネズミ　12fps・48コマ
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
    const c = a * 4, hop = Math.round(Math.max(0, Math.sin(c)) * 4 * Z) / Z, y = -hop;
    const FU = ramp("4a3434 6c5048 927060 b8947c d8b898");
    const swing = Math.sin(c + 0.8);
    part(() => {
      const p = bez([20, 38 + y], [6, 40 + y], [5, 30 + y + swing * 4], [9 + swing * 2, 16 + y + swing * 3], 22);
      path(p, 1.8, 0.7, sl(SKIN, 0, 3), "soft");
      for (let i = 1; i < 18; i += 2) line(p[i][0] - 1.2, p[i][1] - 0.8, p[i][0] + 1.2, p[i][1] + 0.8, at5(SKIN, 0), 0.18, true);
      for (let i = 18; i <= 22; i++) dot(p[i][0], p[i][1], 1.1 - (i - 18) * 0.12, at5(FU, i % 2));
    });
    function hind(dx, col, ph) {
      const s = Math.sin(c + ph);
      const hip = [23 + dx, 41 + y], knee = [31 + dx + s * 2, 47 + y * 0.8], ankle = [20 + dx - s * 4, 52 + y * 0.4], toe = [28 + dx - s * 6, 56 - hop * 0.3 * (1 + s)];
      part(() => {
        seg(hip[0], hip[1], knee[0], knee[1], 4.5, 2.1, col, "fur");
        seg(knee[0], knee[1], ankle[0], ankle[1], 1.7, 1.2, col, "fur");
        seg(ankle[0], ankle[1], toe[0], toe[1], 1.2, 1.4, sl(SKIN, 0.8), "soft");
        for (let i = -1; i <= 1; i++) seg(toe[0], toe[1] + i * 0.7, toe[0] + 2.4, toe[1] + i * 1.2 + 0.4, 0.55, 0.25, at5(SKIN, 2));
      });
    }
    function fore(x, col, ph) {
      const s = Math.sin(c + ph), end = [x + 2 + s * 4, 55 - hop * 0.4];
      part(() => {
        path([[x, 40 + y], [x + s * 3, 48 + y * 0.6], end], 2.1, 1.1, col, "fur");
        for (let i = -1; i <= 1; i++) seg(end[0], end[1], end[0] + 2, end[1] + i * 0.8 + 0.6, 0.55, 0.25, at5(SKIN, 2));
      });
    }
    hind(5, FU.subarray(0, 13), 1.2);
    fore(39, FU.subarray(0, 13), 2.6);
    part(() => {
      ell(28, 36, 13.1, 10.6, FU, "fur");
      ell(35, 37, 9.1, 8.6, FU, "fur");
      ell(31, 43, 10, 4, sl(TAN, 2.6), "fur", true);
      for (let i = 0; i < 60; i++) {
        const x = 17 + (i * 11) % 25 + (i % 3) * 0.3, Y = 28 + (i * 7) % 14 + (i % 2) * 0.5;
        line(x, Y, x - 1.8, Y + 0.8, at5(FU, i % 3 === 0 ? 4 : i % 3 === 1 ? 1 : 3), 0.18, true);
      }
      curve([[19, 34], [24, 30.6], [30, 29], [36, 29]], at5(FU, 1), 0.4, true);
      curve([[20, 37], [25, 33.6], [31, 32.4]], at5(FU, 4), 0.2, true);
    }, 0, "body", 0, y);
    hind(0, FU.subarray(6), 0);
    fore(35, FU.subarray(6), 3.4);
    const hy = y + Math.round(Math.sin(c + 0.5) * Z) / Z;
    part(() => {
      ell(38, 18, 4.5, 6.5, FU, "fur");
      ell(38, 19, 2.5, 4.3, sl(PINK, 1, 3.4), "soft");
      line(38, 17, 38.4, 22, at5(PINK, 1), 0.18, true);
    }, 0, "earB", 0, hy);
    const q = a * 6, tx = 56 + Math.cos(q) * 3, ty = 30 + hy + Math.sin(q) * 3.4;
    part(() => {
      path(bez([46, 31 + hy], [52, 33 + hy], [54, 28 + hy + Math.sin(q - 1) * 3], [tx, ty], 16), 3.7, 1.4, FU.subarray(6), "fur");
      ell(42, 28 + hy, 9.6, 8.6, FU.subarray(6), "fur");
    });
    part(() => { ell(tx + 0.5, ty, 1.9, 1.9, sl(PINK, 0, 2.6), "soft"); dot(tx + 0.9, ty - 0.4, 0.45, K); dot(tx - 0.2, ty - 0.8, 0.35, at5(PINK, 4)); }, at5(PINK, 0));
    part(() => {
      ell(45, 19, 4.1, 5.7, FU, "fur");
      ell(45, 20, 2.3, 3.7, sl(PINK, 1, 3.6), "soft");
      line(45, 18, 45.4, 22.4, at5(PINK, 2), 0.18, true);
    }, 0, "earF", 0, hy);
    part(() => {
      ell(43.5, 27, 4.3, 4.1, sl(TAN, 2.4), "soft");
      ell(44, 27, 2.9, 2.9, K);
      ell(44, 27.6, 2, 1.8, hex("#4a2c38"));
      dot(43, 25.8, 0.95, W); dot(45.2, 28.2, 0.45, at5(WHT, 0));
    }, at5(FU, 0), "eye", 0, hy);
    ell(42, 33.4 + hy, 2.1, 1.2, at5(PINK, 3), 0, true);
    line(50, 32 + hy, 56.6, 36.4 + hy, at5(FU, 0), 0.18); line(49, 33 + hy, 53.4, 39.6 + hy, at5(FU, 0), 0.18); line(48, 34 + hy, 49.6, 40 + hy, at5(FU, 1), 0.18);
    for (let i = 0; i < 3; i++) {
      const x = 56 - ((f * 3 + i * 17) % 48);
      if (x > 8) {
        line(x, 60 + (i % 2), x + 4, 60 + (i % 2), at5(TAN, 1), 0.35);
        dot(x + 5.4, 59.4 + (i % 2), 0.45, at5(TAN, 2));
      }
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
return elephant_shrew_hi;
},
function(){
const ribbon_eel_hi = (() => {
  // ハナヒゲウツボ　12fps・48コマ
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
  let depth = 0, G = root, under = false; // under: 塗り済みの画素は飛ばす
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
        if ((over && !G.d[Y * S + X]) || (under && G.d[Y * S + X])) continue;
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
    const EB = ramp("141c64 1c34a8 245ce0 3c94f8 8cd0ff");
    function spine(u) {
      const amp = 10 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2);
      return [30 + Math.sin(u * 7.4 - a * 2) * amp + u * 5, 54 - u * 37];
    }
    part(() => {
      ell(31, 56, 24, 5.1, sl(TAN, 0.8), "sand");
    }, 0, "bed");
    ell(30, 53.5, 7.6, 2.5, at5(BRN, 0), 0, true);
    const pts = [];
    for (let i = 0; i <= 22; i++) pts.push(spine(i / 22));
    part(() => {
      for (let i = 1; i < 21; i++) {
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        const nx = dy / L, ny = -dx / L;
        seg(p[0] + nx * 4.1, p[1] + ny * 4.1, q[0] + nx * 4.1, q[1] + ny * 4.1, 1.9, 1.9, sl(GOLD, 1.8), "soft");
        line(p[0] + nx * 3.4, p[1] + ny * 3.4, p[0] + nx * 5.6 - ny, p[1] + ny * 5.6 + nx, at5(GOLD, 1), 0.18, true);
      }
    }, at5(GOLD, 0));
    part(() => {
      // 後ろの節から描き、重なりの塗り直しを省く
      under = true;
      for (let i = 21; i >= 0; i--) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.7 + i / 22 * 0.6, 3.7 + (i + 1) / 22 * 0.6, EB);
      under = false;
      for (let i = 1; i < 21; i++) {
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        const nx = dy / L, ny = -dx / L;
        dot(p[0] - 1.3, p[1] - 0.2, 0.55, at5(EB, 4), true);
        if (i % 2 === 0) curve([[p[0] - nx * 2.4, p[1] - ny * 2.4], [p[0] + dx * 1.2, p[1] + dy * 1.2], [p[0] + nx * 2.4, p[1] + ny * 2.4]], at5(EB, 1), 0.18, true);
      }
    }, at5(EB, 0));
    const h = pts[22];
    const hx = h[0] + 2, hy = h[1] - 1;
    const gape = 1.6 + Math.sin(a * 4) * 1.2;
    part(() => {
      poly([[hx, hy + 1 + gape * 0.4], [hx + 12, hy + 1 + gape], [hx + 10, hy + 4 + gape], [hx + 4, hy + 5 + gape * 0.5], [hx, hy + 5]], sl(GOLD, 0.8), "soft");
      line(hx + 1, hy + 4, hx + 9, hy + 3.4 + gape, at5(GOLD, 1), 0.18, true);
    }, at5(GOLD, 0));
    if (gape > 1) line(hx + 3, hy + 2, hx + 10, hy + 2, at5(RED, 0), 0.45);
    part(() => {
      ell(hx, hy, 6.5, 5.7, EB, "soft");
      poly([[hx - 1, hy - 5], [hx + 6, hy - 4], [hx + 14, hy - 1], [hx + 13, hy + 2], [hx + 2, hy + 2], [hx - 2, hy]], sl(GOLD, 1), "soft");
      curve([[hx + 2, hy + 1.2], [hx + 8, hy + 1.4], [hx + 12.4, hy + 0.6]], at5(GOLD, 0), 0.22, true);
      curve([[hx + 3, hy - 4], [hx + 8, hy - 2.6], [hx + 12, hy - 1.2]], at5(GOLD, 4), 0.25, true);
      dot(hx + 11.4, hy - 0.8, 0.5, at5(BRN, 0));
    }, at5(EB, 0));
    part(() => {
      ell(hx + 1, hy - 2, 2.7, 2.7, sl(WHT, 2), "soft");
      ell(hx + 1.6, hy - 2, 1.45, 1.65, K);
      dot(hx + 1, hy - 2.8, 0.6, W); dot(hx + 2.2, hy - 1.2, 0.25, W);
    }, at5(EB, 0));
    const fl = Math.sin(a * 3);
    part(() => {
      for (const [x, y, rx, ry] of [[hx + 14, hy - 4 + fl, 2.3, 2.3], [hx + 16, hy - 1, 1.9, 1.9], [hx + 11, hy - 5 - fl, 1.9, 2.3]]) {
        part(() => {
          ell(x, y, rx, ry, sl(GOLD, 2), "soft");
          for (let i = 0; i < 5; i++) { const q = i * TAU / 5 - 1; line(x, y, x + Math.cos(q) * rx * 0.85, y + Math.sin(q) * ry * 0.85, at5(GOLD, 1), 0.16, true); }
          dot(x, y, 0.5, at5(ORG, 2));
        }, at5(GOLD, 0));
      }
      seg(hx + 11, hy - 1, hx + 14, hy - 3 + fl, 0.85, 0.85, at5(GOLD, 3));
    }, at5(GOLD, 0));
    curve([[hx + 10, hy + 4 + gape], [hx + 11.4, hy + 6 + gape], [hx + 12, hy + 7 + gape + fl]], at5(GOLD, 2), 0.3);
    part(() => {
      poly([[9, 57], [13, 55], [18, 54], [24, 52.5], [27, 55], [34, 55.5], [39, 53], [43, 53.6], [48, 55], [54, 57], [46, 60], [30, 60.6], [18, 60]], sl(TAN, 1), "sand");
      for (let i = 0; i < 26; i++) {
        const x = 13 + (i * 13) % 37 + (i % 3) * 0.4, y = 55 + (i * 3) % 5;
        dot(x, y, i % 5 ? 0.3 : 0.65, at5(TAN, i % 2 ? 4 : 1), true);
      }
      curve([[20, 55.4], [24, 54], [26.4, 56]], at5(TAN, 4), 0.22, true);
      curve([[35, 57], [40, 54.6], [46, 56.4]], at5(TAN, 4), 0.22, true);
    }, 0, "mound");
    part(() => {
      for (const [x, y, rx, ry] of [[11, 56, 3.5, 2.7], [52, 57, 4.1, 3.1]]) part(() => { ell(x, y, rx, ry, sl(GRY, 0.6), "stone"); dot(x - 1.2, y - 1, 0.55, at5(GRY, 4)); });
    }, 0, "rocks");
    part(() => {
      const s = Math.sin(a) * 1.5;
      path([[52, 54], [53.6, 51.6], [54, 49], [53 + s * 0.6, 46], [52 + s, 43]], 1.5, 0.7, sl(GRN, 0.6), "leaf");
      path([[53, 50], [55.6, 48.4], [58, 46 + Math.sin(a)]], 1.2, 0.55, sl(GRN, 0.8), "leaf");
      curve([[52, 54], [54, 49], [52 + s, 43]], at5(GRN, 4), 0.18, true);
    }, at5(GRN, 0));
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48, x = 11 + i * 3 + Math.sin(a * 3 + i * 2), y = 46 - t * 0.7;
      part(() => {
        ell(x, y, 1.7, 1.7, sl(BLUE, 2.6));
        ell(x + 0.2, y + 0.2, 0.9, 0.9, at5(BLUE, 4));
        dot(x - 0.6, y - 0.6, 0.45, W);
      }, at5(BLUE, 1));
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
return ribbon_eel_hi;
},
function(){
const bee_eater_hi = (() => {
  // 虹色のハチクイ　12fps・48コマ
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
    const PX = 24, PY = 36, CX = 40, CY = 21;
    const ease = t => t * t * (3 - 2 * t);
    let x = PX, y = PY, fly = false;
    if (f >= 16 && f < 24) { const t = ease((f - 15) / 9); x = PX + (CX - PX) * t; y = PY + (CY - PY) * t; fly = true; }
    else if (f >= 24 && f < 27) { x = CX; y = CY; fly = true; }
    else if (f >= 27 && f < 36) { const t = ease((f - 26) / 10); x = CX + (PX - CX) * t; y = CY + (PY - CY) * t; fly = true; }
    x = Math.round(x * Z) / Z; y = Math.round(y * Z) / Z;
    const shake = f >= 24 && f < 27;
    const AQ = ramp("1c8c9c 2cbcc0 68e0d0 b4f4e4");
    part(() => {
      path([[6, 53], [13, 51.2], [20, 50], [28, 50], [36, 51], [48, 49.4], [60, 46]], 2.9, 2, BRN.subarray(4), "wood");
      path([[42, 50], [46, 53], [50, 56], [54, 57.4], [58, 57]], 1.7, 0.8, BRN.subarray(4), "wood");
      for (let i = 0; i < 12; i++) line(9 + i * 4.2, 51 - (i % 2), 11.4 + i * 4.2, 50.4 - (i % 2), at5(BRN, 1), 0.2, true);
      for (const [kx, ky] of [[18, 50.6], [44, 50]]) { ell(kx, ky, 1.5, 1, at5(BRN, 1), 0, true); dot(kx, ky, 0.4, at5(BRN, 3), true); }
    }, 0, "branch");
    part(() => {
      for (const [lx, ly, dx, dy] of [[10, 53, -2, 5], [56, 46, 3, -5], [51, 56, -3, 3], [15, 50, 1, 7]]) {
        const ex = lx + dx, ey = ly + dy, mx = (lx + ex) / 2, my = (ly + ey) / 2, l = Math.hypot(dx, dy), nx = -dy / l * 2.5, ny = dx / l * 2.5;
        part(() => {
          poly([[lx, ly], [mx + nx, my + ny], [ex, ey], [mx - nx, my - ny]], sl(GRN, 0.8), "leaf");
          line(lx, ly, mx + dx * 0.3, my + dy * 0.3, at5(GRN, 4), 0.2, true);
        }, at5(GRN, 0));
      }
    }, at5(GRN, 0), "leaves");
    const flap = fly ? Math.sin(f * Math.PI * 0.5) : 0;
    const hb = !fly && f < 16 ? Math.round(Math.sin(a * 6) * 0.8 * Z) / Z : 0;
    const caught = f >= 24 && f < 46;
    function wing(dir, col) {
      part(() => {
        const tipY = y - 2 - dir * 16;
        poly([[x + 4, y - 3], [x + 3.6, y - 3 - dir * 8], [x + 2, tipY + 2], [x - 1.4, tipY - 0.4], [x - 5, tipY], [x - 9, tipY + 7 * dir], [x - 6, y + 2]], col, "leaf");
        for (let i = 0; i < 4; i++) {
          line(x + 2 - i * 2.4, y - 1, x - 0.4 - i * 2.6, tipY + (2 + i * 1.6) * dir, at5(GRN, i % 2 ? 4 : 1), 0.2, true);
        }
      });
    }
    if (fly) wing(flap * 0.8 + 0.2, sl(ORG, 0.8));
    part(() => {
      poly([[x - 6, y + 3], [x - 2, y + 8], [x - 11, y + 17], [x - 14, y + 14]], sl(GRN, 0.8), "leaf");
      seg(x - 10, y + 13, x - 17, y + 22, 1.35, 0.45, sl(BLUE, 0.4, 3), "soft");
      line(x - 4, y + 6, x - 12.4, y + 15.4, at5(GRN, 4), 0.2, true);
      line(x - 3, y + 7.4, x - 11, y + 16, at5(GRN, 1), 0.2, true);
    });
    if (!fly) {
      for (const o of [-1, 4]) {
        line(x + o, y + 9, x + o, 49, at5(GRY, 0), 0.45);
        curve([[x + o - 2, 49.6], [x + o, 48.6], [x + o + 2, 49.6]], at5(GRY, 0), 0.35);
      }
    }
    part(() => {
      poly([[x + 2, y - 8], [x + 5.6, y - 7], [x + 8, y - 5], [x + 9.4, y - 1], [x + 9, y + 3], [x + 7.4, y + 7], [x + 5, y + 10], [x - 2, y + 11], [x - 7, y + 6], [x - 6.6, y + 2], [x - 5, y - 2], [x - 2, y - 5.6]], sl(GRN, 0.8), "leaf");
      ell(x + 5, y + 5, 4.6, 6.1, AQ, "fur", true);
      for (let i = 0; i < 12; i++) {
        const px = x - 4 + (i * 5) % 11, py = y - 3 + (i * 7) % 11;
        curve([[px - 0.8, py], [px, py + 0.8], [px + 0.8, py]], at5(GRN, i % 2 ? 4 : 1), 0.18, true);
      }
    });
    const hx = x + 6, hy = y - 8 + hb + (shake ? (f % 2) * 0.8 : 0);
    part(() => {
      ell(hx, hy, 6.5, 5.9, sl(GRN, 0.8), "soft");
      ell(hx - 1, hy - 4, 6.1, 3.1, sl(ORG, 0.8), "soft", true);
      poly([[hx - 1, hy + 2], [hx + 6, hy + 1], [hx + 4, hy + 6], [hx, hy + 6]], sl(GOLD, 2), "soft", true);
      poly([[hx - 4.4, hy - 1.4], [hx + 6, hy - 1], [hx + 5.6, hy + 0.8], [hx - 3, hy + 1.2]], K, 0, true);
      line(hx - 3, hy + 1.6, hx + 5.6, hy + 1.2, at5(BLUE, 3), 0.35, true);
      line(hx - 1, hy + 5.6, hx + 4, hy + 5.4, K, 0.3, true);
      dot(hx + 1.4, hy - 0.2, 1.25, at5(RED, 2)); dot(hx + 1.6, hy - 0.2, 0.65, K); dot(hx + 0.9, hy - 0.8, 0.4, W);
    }, at5(GRN, 0));
    part(() => {
      path(bez([hx + 5, hy], [hx + 9, hy - 1], [hx + 13, hy], [hx + 15, hy + 4], 12), 1.65, 0.45, sl(DRK, 0.8), "soft");
      curve(bez([hx + 6, hy - 0.8], [hx + 9, hy - 1.6], [hx + 12, hy - 0.8], [hx + 14, hy + 1.6], 8), at5(GRY, 2), 0.18, true);
    }, at5(DRK, 0));
    if (!fly) {
      part(() => {
        poly([[x - 2, y - 2], [x + 2, y - 1], [x + 4, y + 1], [x + 3, y + 4], [x + 1, y + 6], [x - 10, y + 12], [x - 8, y + 4]], sl(GRN, 0.8), "leaf");
        poly([[x - 4, y + 4], [x + 1, y + 6], [x - 10, y + 12]], sl(ORG, 0.8), "leaf", true);
        for (const [x0, y0, x1, y1] of [[-2, 1, -8, 8], [1, 3, -6, 9], [3, 4, -3, 8.6]]) {
          line(x + x0, y + y0, x + x1, y + y1, at5(GRN, 1), 0.22, true);
          line(x + x0 - 0.3, y + y0 - 0.6, x + x1 - 0.3, y + y1 - 0.6, at5(GRN, 4), 0.18, true);
        }
      }, at5(GRN, 0));
    } else wing(flap, sl(GRN, 0.6, 3));
    function bee(bx, by) {
      const w = f % 2;
      part(() => {
        seg(bx, by - 2, bx - 2 + w, by - 7 + w, 1.3, 2.3, sl(WHT, 2), "soft");
        seg(bx + 2, by - 2, bx + 5 - w, by - 6, 1.3, 2.1, sl(WHT, 2), "soft");
        line(bx, by - 2, bx - 1.6 + w, by - 6.6 + w, at5(WHT, 1), 0.18, true);
        line(bx + 2, by - 2, bx + 4.4 - w, by - 5.6, at5(WHT, 1), 0.18, true);
      }, hex("#6478a8"));
      part(() => {
        ell(bx + 1, by, 4.3, 3.1, sl(GOLD, 1.8), "fur");
        line(bx + 0.6, by - 3, bx + 0.6, by + 3, K, 0.55, true); line(bx + 3, by - 3, bx + 3, by + 3, K, 0.55, true);
        seg(bx + 5, by, bx + 6.6, by + 0.2, 0.6, 0.15, at5(DRK, 0));
      });
      part(() => { ell(bx - 3, by, 2.1, 2.1, sl(DRK, 0.8), "soft"); dot(bx - 3.6, by - 0.6, 0.65, W); });
      curve([[bx - 3, by - 2], [bx - 4, by - 3.6], [bx - 5.4, by - 4]], K, 0.22);
    }
    if (caught) bee(Math.min(54, hx + 15), hy + 3);
    else if (f < 24) {
      const t = f / 24;
      bee(53 + Math.sin(a * 6) * 2 * (1 - t), 19 + Math.sin(a * 4) * 3 * (1 - t) - t);
    } else bee(53, 12);
    if (f >= 24 && f < 28) spark(56, 14, 28.4 - f, at5(GOLD, 2), at5(GOLD, 4));
  }

  return function(frame = 0) {
    reset(root);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bee_eater_hi;
},
function(){
const larb_salad_hi = (() => {
  // ひき肉のハーブ和えラープ　12fps・48コマ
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
    const lift = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 32 ? 1 : f < 42 ? (42 - f) / 10 : 0;
    const CAB = ramp("4c7c30 76a83c a4d054 cce87c f0fab4");
    const MEAT = ramp("4c2418 763820 a0582c c47c40 e4a860");
    const vein = (x0, y0, list) => {
      for (const [x, y] of list) {
        const mx = (x0 + x) / 2 + 1, my = (y0 + y) / 2;
        path([[x0, y0], [mx, my], [x, y]], 0.85, 0.3, CAB[20], 0, true);
        for (const s of [1, -1]) line((mx + x) / 2, (my + y) / 2, (mx + x) / 2 + s * 3, (my + y) / 2 - 2.4, CAB[18], 0.18, true);
        line((x0 + mx) / 2, (y0 + my) / 2, (x0 + mx) / 2 - 4, (y0 + my) / 2 - 3, CAB[17], 0.18, true);
      }
    };
    part(() => {
      ell(33, 48, 28.6, 12.1, sl(WHT, 0.4), "soft");
      ell(33, 47.7, 24.6, 9.3, at5(WHT, 1));
      ell(33, 48.2, 24, 8.6, sl(WHT, 1.4, 3.4), "soft");
      for (let i = 0; i < 26; i++) { const q = i * TAU / 26; dot(33 + Math.cos(q) * 26.4, 48 + Math.sin(q) * 10.6, 0.55, at5(BLUE, 2), true); }
    }, 0, "plate");
    part(() => {
      poly([[7, 40], [6.6, 34], [8, 29], [13, 31], [13.6, 25], [16, 22], [20, 25], [24, 26], [27, 21], [31, 20], [34, 24], [38, 25], [42, 20], [46, 19], [49, 23], [51, 28], [55, 26], [58, 27], [57.6, 33], [59, 40], [53, 50], [33, 55], [13, 50]], sl(CAB, 0.8), "leaf");
      vein(33, 52, [[11, 33], [19, 26], [32, 24], [46, 23], [55, 31]]);
    }, at5(CAB, 0), "back");
    function meat(x, y, rx, ry, seed) {
      ell(x, y, rx, ry, sl(MEAT, 0, 3), "stone");
      const n = Math.round(rx * ry / 4.2);
      for (let i = 0; i < n; i++) {
        const q = i * 2.4 + seed, d = Math.sqrt((i + 0.5) / n) * 0.92;
        const X = x + Math.cos(q) * rx * d, Y = y + Math.sin(q) * ry * d;
        part(() => { ell(X, Y, 2.3, 1.85, sl(MEAT, i % 3 === 0 ? 1.6 : 0.6), "stone"); }, at5(MEAT, 0));
        if (i % 3 === 1) part(() => { ell(X + 0.6, Y - 0.6, 1.1, 0.8, sl(TAN, 2.4)); }, at5(TAN, 0));
        if (i % 7 === 3) dot(X - 1, Y + 0.6, 0.7, at5(RED, 3));
        if (i % 5 === 2) dot(X + 1, Y + 0.4, 0.5, at5(GRN, 3));
      }
    }
    part(() => { meat(31, 40, 18, 10.5, 0); }, at5(MEAT, 0), "meat");
    function onion(x, y, r, q0) {
      part(() => {
        const p = [];
        for (let i = 0; i <= 14; i++) { const q = q0 + i * 0.206; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r * 0.8]); }
        path(p, 1.35, 0.7, ramp("673a86 c04a78 ea7098 ffd4e0"), "soft");
        curve(p.slice(1, 13).map(v => [v[0], v[1] - 0.3]), at5(PINK, 4), 0.18, true);
      }, at5(PUR, 1), "onion" + x);
    }
    function herb(x, y, q, mx, my, id) {
      const c = Math.cos(q), s = Math.sin(q);
      part(() => {
        const p = [[x - c * 5.2, y - s * 5.2], [x - c * 2 - s * 2.6, y - s * 2 + c * 2.6], [x + c * 1.6 - s * 2.8, y + s * 1.6 + c * 2.8], [x + c * 5.2, y + s * 5.2], [x + c * 1.6 + s * 2.8, y + s * 1.6 - c * 2.8], [x - c * 2 + s * 2.6, y - s * 2 - c * 2.6]];
        poly(p, sl(GRN, 0.8), "leaf");
        line(x - c * 3.4, y - s * 3.4, x + c * 3.4, y + s * 3.4, at5(GRN, 4), 0.2, true);
        for (const t of [-1.4, 1]) for (const v of [1, -1]) line(x + c * t, y + s * t, x + c * (t + 1.6) - s * v * 2, y + s * (t + 1.6) + c * v * 2, at5(GRN, 1), 0.16, true);
      }, at5(GRN, 0), id, mx, my);
    }
    onion(23, 37, 6, 2.6);
    onion(39, 41, 6.5, 0.2);
    onion(32, 34, 5, 3.6);
    herb(30, 31, -0.5, 0, 0, "h1");
    herb(36, 32, 0.6, 0, 0, "h2");
    herb(17, 41, 1.0, 0, 0, "h3");
    herb(44, 36, -0.9, 0, 0, "h4");
    herb(31, 45, 0.1, 0, 0, "h5");
    part(() => {
      path([[40, 34], [42, 32.6], [44, 32], [47, 33]], 1.45, 0.6, sl(RED, 0.8), "soft");
      line(40.6, 33.4, 44, 31.4, at5(RED, 4), 0.2, true);
      seg(40, 34, 38.6, 35.2, 0.8, 0.6, at5(GRN, 2));
    }, at5(RED, 0), "chili");
    part(() => {
      poly([[7, 46], [9, 43.6], [13, 44], [16, 47.6], [20, 50], [24, 47.8], [28, 48], [34, 52], [33, 55.6], [30, 58], [24, 58.4], [18, 59], [10, 55]], sl(CAB, 1), "leaf");
      vein(28, 56, [[11, 47], [18, 51], [27, 50]]);
    }, at5(CAB, 0), "front");
    const lx = Math.round((48 - lift * 2) * Z) / Z, ly = Math.round((50 - lift * 27) * Z) / Z;
    if (lift > 0.1) part(() => { meat(30, 30, 8, 5.5, 2); }, at5(MEAT, 0), "scoop", lx - 2 - 30, ly - 1 - 30);
    part(() => {
      poly([[35, 49], [40, 51], [45, 53], [52, 51], [56, 48.6], [59, 45], [60, 52], [55, 58], [45, 60], [38, 56]], sl(CAB, 0.8), "leaf");
      vein(58, 50, [[39, 54], [46, 57]]);
    }, at5(CAB, 0), "cup", lx - 48, ly - 50);
    if (lift > 0.1) {
      herb(30, 30, -0.3, lx - 3 - 30, ly - 5 - 30, "h6");
      const t = f % 8;
      if (lift >= 1) {
        const x = lx - 8, y = ly + 9 + t * 1.6;
        part(() => {
          ell(x, y, 1.45, 1.85, ramp("c07818 eeb030 ffe478"));
          seg(x, y - 1, x, y - 2.8, 0.7, 0.2, at5(GOLD, 2));
          dot(x - 0.45, y - 0.3, 0.35, W);
        }, hex("#8c5414"));
      }
    }
    const gl = [[22, 39], [34, 38], [42, 43], [28, 43], [17, 52], [lx + 7, ly + 4]];
    for (let i = 0; i < gl.length; i++) {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(gl[i][0], gl[i][1], t < 2 || t > 5 ? 1.1 : 2.2, at5(GOLD, 3), W);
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
return larb_salad_hi;
},
function(){
const pupusa_hi = (() => {
  // 具入り厚焼きププサ　12fps・48コマ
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
    const s = Math.max(0, Math.min(1, 0.55 - 0.75 * Math.cos(a + 1.4)));
    const sep = Math.round(s * 9 * Z) / Z, open = sep > 0;
    const DO = ramp("8c5420 c4863c e8b45c f8d484 fff0b4");
    const cx = 33, cy = 29;
    part(() => {
      ell(33, 48, 28.6, 12.1, ramp("6c3020 984830 c46c44 e49468"), "stone");
      ell(33, 46.8, 24.6, 9, at5(BRN, 2));
      ell(33, 47.4, 24, 8.4, ramp("a85838 d8845c e8a074"), "stone");
    }, 0, "plate");
    function half(m) {
      part(() => {
        for (let t = 6; t >= 0; t -= 0.4) {
          area(cx - 21, cy - 11 + t, cx + 21, cy + 11 + t, (x, y, X, Y) => {
            const dx = x - cx, dy = y - cy - t;
            if (m < 0 ? dx > 0 : dx < 0) return 0;
            const d = (dx / 20) * (dx / 20) + (dy / 10) * (dy / 10);
            if (d > 1) return 0;
            if (t < 0.4) {
              let v = 0.7 - dx / 55 - dy / 30 + tex("stone", X, Y) * 0.6;
              if (d > 0.84) v += dy < 0 ? 0.14 : -0.14;
              return pick(DO.subarray(5), v, X, Y);
            }
            return t > 4.4 ? DO[0] : pick(DO.subarray(0, 14), 0.6 - dx / 40 + tex("stone", X, Y), X, Y);
          });
        }
        [[-10, -3, 4.6, 2.5], [-4, 4, 3.7, 1.9], [8, -4, 4.1, 2.3], [11, 3, 4.6, 2.3], [1, -2, 2.5, 1.5], [-14, 2, 2.5, 1.5]].forEach(([dx, dy, rx, ry], n) => {
          if ((m < 0) !== (dx < 0) && open) return;
          area(cx + dx - rx, cy + dy - ry, cx + dx + rx, cy + dy + ry, (x, y, X, Y) => {
            const d = Math.hypot((x - cx - dx) / rx, (y - cy - dy) / ry) + nz(X + n * 13, Y) * 0.32;
            return d > 1 ? 0 : d > 0.74 ? DO[8] : d > 0.4 ? DO[4] : pick(sl(BRN, 1, 3), 0.5 + nz(X, Y) * 0.4, X, Y);
          }, true);
        });
        for (let i = 0; i < 40; i++) dot(cx - 18 + (i * 17) % 37, cy - 8 + (i * 11) % 17, 0.28, at5(DO, i % 3 ? 4 : 1), true);
        if (open) {
          area(cx - 3, cy - 10, cx + 3, cy + 16, (x, y) => {
            const d = (x - cx) * m, yy = y - cy, edge = 2 + Math.sin(y * 1.1) * 0.7;
            if (d < 0 || d > edge || yy < -8 || yy > 15) return 0;
            return yy < -6 || yy > 12 ? DO[17] : d < 1 ? at5(WHT, 3) : d > edge - 0.6 ? at5(TAN, 4) : W;
          }, true);
          for (const [o, yy] of [[0.8, -3], [1.4, 3], [0.6, 8]]) dot(cx + m * o, cy + yy, 0.5, at5(GOLD, 3), true);
        }
      }, at5(BRN, 0), "half" + m + open, m * sep, open ? m * s : 0);
    }
    if (open) {
      part(() => {
        for (const [y, th, sag] of [[26, 2.2, 3], [32, 1.8, 4], [37, 1.4, 3]]) {
          const w = Math.max(0.6, th * (1 - s * 0.55));
          const p = bez([cx - sep - 1, y], [cx - sep / 3, y + sag * s + 1], [cx + sep / 3, y + sag * s + 1], [cx + sep + 1, y], 16);
          path(p, w, w, ramp("dce0ee fff4ac fffefd"), "soft");
          curve(p.map(q => [q[0], q[1] - w * 0.35]), W, 0.18, true);
        }
      }, at5(TAN, 1));
    }
    half(-1);
    half(1);
    if (!open) curve([[33, 20], [31, 24], [34, 29], [32, 33], [33, 38]], DO[0], 0.35, true);
    const CU = ramp("8c9c68 b8cc90 dce8b4 f4fadc");
    part(() => {
      ell(20, 50, 12.1, 7.1, CU, "leaf");
      ell(12, 52, 6.1, 5.1, CU, "leaf");
      for (let i = 0; i < 48; i++) {
        const x = 7 + (i * 7) % 22 + (i % 3) * 0.3, y = 44.4 + (i * 5) % 12;
        const col = i % 5 === 0 ? at5(ORG, 2) : i % 11 === 0 ? at5(RED, 2) : i % 13 === 3 ? at5(PUR, 3) : i % 2 ? CU[23] : CU[1];
        curve([[x, y], [x + 1.8, y - 0.7 + (i % 3) * 0.5], [x + 3.4 + (i % 2), y + (i % 3) - 1]], col, i % 5 === 0 ? 0.3 : 0.22, true);
      }
    }, hex("#4c5c38"), "curtido");
    part(() => {
      path([[41, 55], [44, 53], [47, 52], [50, 52.2], [53, 53]], 2.5, 0.9, sl(RED, 0.8), "soft");
      curve([[42, 53.6], [46, 51], [51, 51.4]], at5(RED, 4), 0.25, true);
      path([[41, 55], [39.6, 54.2], [38, 54]], 1.05, 0.75, at5(GRN, 2));
    }, at5(RED, 0), "chili");
    if (s >= 0.2) {
      for (let i = 0; i < 3; i++) {
        const t = (f + i * 16) % 48;
        const x = 22 + i * 11 + Math.sin(t * 0.3 + i) * 2, y = 17 - t * 0.22;
        const p = [];
        for (let k = 0; k <= 10; k++) p.push([x + Math.sin(k * 0.7 + a * 2), y - k * 0.45]);
        curve(p, hex("#b8bcd4"), 0.25);
      }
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
return pupusa_hi;
}
]);
