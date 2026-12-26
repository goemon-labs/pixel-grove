window.pixelBatch("5241-mono",[
function(){
const castle_town_view_mono = (() => {
  // 城下町の夕景遠望
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const inPanel = (x, y) => {
    if (x < 5 || x > 62 || y < 6 || y > 61) return false;
    const dx = Math.max(0, 9 - x, x - 58), dy = Math.max(0, 10 - y, y - 57);
    return dx * dx + dy * dy <= 18;
  };
  const panel = (c) => (u, v, x, y) => (inPanel(u, v) ? (typeof c === "function" ? c(u, v, x, y) : c) : null);
  const sky = bake(() => {
    shape(5, 6, 62, 61, panel((u, v) => clamp(0.12 + (v - 7) * 0.031, 0.12, 0.94)), { ol: 0 });
    ell(51, 33, 5, 5, 1, { ol: 1 });
  });
  const lights = [[26, 30, 2, 2.4], [31, 30, 2, 2.4], [36, 30, 2, 2.4], [28, 23, 2, 2], [34, 23, 2, 2], [31, 17, 2, 2]];
  for (const [x, y, w] of [[13, 43, 8], [27, 42, 9], [43, 43, 8], [6, 52, 10], [21, 52, 8], [34, 51, 10], [50, 52, 9]]) {
    lights.push([x + Math.floor(w / 2) - 1, y + 2, 3, 3]);
  }
  const town = bake(() => {
    // 丘
    shape(5, 28, 62, 61, panel((u, v, x, y) => {
      const top = 30 + Math.pow(Math.abs(u - 31) / 31, 1.6) * 20;
      if (v < top) return null;
      return v < top + 1.4 ? 0.85 : (x + (y % 6 < 3 ? 0 : 3)) % 6 < 2 && y % 3 < 2 ? 0.08 : 0.5;
    }), { ol: 2 });
    // 石垣と天守
    poly([[19, 33], [43, 33], [46.4, 39.4], [15.6, 39.4]], (u, v) => {
      const row = Math.floor((v - 33) / 2.2);
      return (((v - 33) % 2.2) < 0.7 || ((((u + row * 3) % 6) + 6) % 6) < 0.8) ? 0.1 : 0.72;
    });
    const tier = (cx, y, w, h) => {
      rect(cx - w, y, w * 2 + 1, h, (u) => (u > cx + w - 3 ? 0.72 : 1));
      poly([[cx - w - 4.6, y + 1.4], [cx - w + 1, y - 3], [cx + w - 1, y - 3], [cx + w + 4.6, y + 1.4]], (u, v) => (v > y - 0.2 ? 0.7 : (((u % 2.4) + 2.4) % 2.4) < 0.9 ? 0.4 : 0.02), { ol: 2 });
    };
    tier(31, 28, 9, 6);
    tier(31, 21, 6, 5);
    tier(31, 15, 4, 4);
    poly([[26.4, 12.4], [31, 7.6], [35.6, 12.4]], 0.05);
    dot(27, 9.8, 1, 1); dot(35, 9.8, 1, 1); dot(31, 10, 2, 2);
    for (const [x, y, w, h] of lights.slice(0, 6)) rect(x, y, w, h, 0, { ol: 1 });
    // 町並み
    const house = (x, y, w, dark) => {
      shape(x - 0.5, y, x + w - 0.5, y + 7.5, panel((u) => (u > x + w - 3 ? 0.68 : 0.96)), { ol: 2 });
      shape(x - 2.5, y - 5.4, x + w + 1.5, y + 0.6, panel((u, v) => {
        const inset = Math.max(0, y - 2 - v);
        if (u < x - 2.5 + inset || u > x + w + 1.5 - inset) return null;
        if (v > y - 0.4) return 0;
        const m = (((u + (Math.floor(v / 1.6) % 2) * 1.2) % 2.4) + 2.4) % 2.4;
        return m < 0.7 ? 0.1 : (((v % 2) + 2) % 2) < 0.6 ? 0.2 : dark;
      }), { ol: 2, glow: 1 });
      path([[x + 0.4, y - 5], [x + w - 1.4, y - 5]], 1, 2);
      rect(x + Math.floor(w / 2) - 1, y + 2, 3, 3, 0.06, { ol: 1 });
    };
    house(13, 43, 8, 0.55);
    house(27, 42, 9, 0.78);
    house(43, 43, 8, 0.55);
    house(6, 52, 10, 0.78);
    house(21, 52, 8, 0.55);
    house(34, 51, 10, 0.78);
    house(50, 52, 9, 0.55);
  });
  function scene(f) {
    G.set(sky);
    const ph = f / N * TAU;
    for (const [cx, cy, w] of [[14, 14, 8], [51, 12, 8], [13, 24, 5]]) {
      const x = cx + Math.round(2 * Math.sin(ph + cy));
      shape(x - w, cy - 1.6, x + w, cy + 1.6, panel((u, v) => (Math.abs(u - x) < w - Math.abs(v - cy) * 2.6 ? (v > cy + 0.3 ? 0.6 : 0.95) : null)), { ol: 1 });
    }
    // 町（静止部分）を重ねる
    for (let i = 0; i < S * S; i++) if (town[i]) G[i] = town[i];
    // 旗
    beam([[46, 20], [46, 34]], 1, 1);
    dot(46, 19, 3, 1); dot(46, 19, 1, 2);
    for (let i = 0; i < 9; i++) {
      const dy = Math.round(Math.sin(i * 0.8 - ph * 3) * (i / 5));
      rect(47 + i, 21 + dy, 1, 5.4, (u, v) => (Math.abs(v - 23.2 - dy) < 1 ? 1 : i % 4 < 2 ? 0.04 : 0.25), { ol: 0, glow: 0 });
      dot(47 + i, 20.4 + dy, 1, 1); dot(47 + i, 26 + dy, 1, 1);
    }
    // 順にともる灯り
    const order = [6, 9, 0, 12, 7, 3, 10, 1, 8, 4, 11, 2, 5];
    order.forEach((idx, n) => {
      if (f < 2 + n * 3 && !(n < 3)) return;
      const [x, y, w, h] = lights[idx];
      rect(x, y, w, h, 1, { ol: 2 });
      if (w > 2) path([[x + 1, y], [x + 1, y + 2]], 0, 1);
    });
    // 帰る鳥
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 5 + Math.round(3 * Math.sin(ph)), y = 23 + k * 2 + (k % 2);
      const up = Math.floor(f / 4 + k) % 2 ? -1 : 0.4;
      const pts = [[x - 1.8, y + up], [x, y], [x + 1.8, y + up]];
      path(pts, 2, 2); path(pts, 0, 1);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return castle_town_view_mono;
},
function(){
const cone_hills_mono = (() => {
  // 円錐丘の群れる大地
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const ground = bake(() => {
    ell(34, 47, 27, 13, 0.45);
    ell(34, 51, 23, 11, 0.2);
    for (const [x, y] of [[12, 52], [22, 58], [39, 60], [50, 56], [30, 55]]) path([[x, y], [x + 2, y]], 1, 2);
    ell(34, 42, 27, 14, (u, v, x, y) => {
      const m = (x + (y % 8 < 4 ? 0 : 3)) % 6;
      return m === 0 && y % 4 < 2 ? 0.1 : 0.86;
    });
  });
  const hills = [[23, 35, 9, 17], [44, 34, 10, 19], [33, 40, 11, 26], [15, 45, 8, 15], [53, 45, 8, 16], [24, 51, 10, 18], [45, 51, 11, 20]];
  function scene(f) {
    G.set(ground);
    const lit = Math.floor(f * 7 / N);
    const rank = [1, 4, 3, 0, 6, 2, 5];
    hills.forEach(([cx, base, w, h], i) => {
      const on = rank[i] === lit;
      shape(cx - w - 1, base - h, cx + w + 1, base + 3, (u, v, x, y) => {
        const t = (v - (base - h)) / h;
        const half = t <= 1 ? w * Math.pow(Math.max(0, t), 0.68) + 0.8 : 0;
        const d = u - cx;
        if (t < 0) return null;
        if (t <= 1) { if (Math.abs(d) > half) return null; }
        else { const nx = d / (w + 0.8), ny = (v - base) / 3; if (nx * nx + ny * ny > 1) return null; }
        const k = d / (half || w) + (hash(x >> 1, y >> 1) > 0.86 ? 0.35 : 0);
        const b = k < -0.55 ? 0.9 : k < -0.1 ? 0.74 : k < 0.45 ? 0.56 : k < 0.75 ? 0.4 : 0.26;
        return on ? b + 0.3 : b - 0.04;
      }, { ol: 3 });
      for (let x = cx - w + 1; x <= cx + w - 1; x += 1.6) {
        const y = base + 2.4 * Math.sqrt(Math.max(0, 1 - (x - cx) * (x - cx) / ((w + 1) * (w + 1))));
        path([[x, y], [x + 0.5, y - 1.2]], 0, 1);
        dot(x + 0.8, y + 0.2, 0, 2);
      }
    });
    for (const [x, y] of [[11, 39], [35, 52], [56, 37], [16, 53], [38, 54]]) ell(x, y, 2, 1.8, ball(0.1, 0.9));
    // 渡る雲影
    for (const off of [0, 40]) {
      const cx = ((f * 80 / N + off) % 80) - 6;
      shape(cx - 11, 16, cx + 11, 62, (u, v, x, y) => {
        const nx = (u - cx + (v - 40) * 0.25) / 8, ny = (v - 42) / 24;
        const d = nx * nx + ny * ny;
        if (d > 1 || G[y * S + x] !== 2) return null;
        return (d > 0.6 ? x % 4 === 0 && y % 4 === 0 : x % 2 === 0 && y % 2 === 0) ? 0 : null;
      }, { ol: 0 });
    }
    // 空の小雲
    for (const [cx, cy, k] of [[15, 13, 1], [52, 10, -1]]) {
      const x = cx + Math.round(3 * Math.sin(f / N * TAU) * k);
      ell(x, cy, 6, 2.6, ball(0.6, 1.3), { ol: 2, halo: true });
      ell(x - 1, cy - 2, 3.4, 3, ball(0.7, 1.4), { ol: 1 });
      ell(x + 3, cy - 1, 2.6, 2.2, ball(0.7, 1.4), { ol: 1 });
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cone_hills_mono;
},
function(){
const wave_sandstone_mono = (() => {
  // 波打つ縞の砂岩谷
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const gapL = (y) => 27 + 5 * Math.sin(y * 0.13 - 0.6) - Math.max(0, 20 - y) * 0.06 + Math.max(0, y - 44) * 0.55;
  const gapR = (y) => 41 + 5 * Math.sin(y * 0.11 - 0.2) + Math.max(0, 20 - y) * 0.06 - Math.max(0, y - 46) * 0.4;
  const bandAt = (x, y, side) => y + 4.5 * Math.sin((x + side * 9) * 0.19) + (x - 34) * side * 0.28 + 2 * Math.sin(x * 0.07 + y * 0.09);
  const cols = [1, 0.62, 0.32, 0.9, 0.06, 0.72, 1, 0.44, 0.16, 0.78];
  const back = bake(() => {
    shape(14, 14, 54, 56, (u, v) => {
      const k = Math.floor((v + 3 * Math.sin(u * 0.28) - u * 0.1) / 4 + 20) % 4;
      return [0.02, 0.3, 0.14, 0.42][k];
    }, { ol: 0 });
    shape(24, 9, 46, 24, (u, v) => {
      const lim = 19 + 3 * Math.sin(u * 0.7);
      return v >= 9 && v < lim ? (v < lim - 4 ? 0.95 : 0.66) : null;
    });
  });
  function scene(f) {
    G.set(back);
    const beamX = f / N * 72 - 2;
    for (const side of [1, -1]) {
      shape(4, 6, 64, 58, (u, v, x, y) => {
        const lo = side > 0 ? 6 + Math.max(0, 14 - v) * 0.7 + Math.max(0, v - 52) * 0.3 : gapR(v);
        const hi = side > 0 ? gapL(v) : 62 - Math.max(0, 16 - v) * 0.6 - Math.max(0, v - 52) * 0.3;
        const top = side > 0 ? 9 + 2 * Math.sin(u * 0.3) : 7 + 2.4 * Math.sin(u * 0.25 + 2);
        if (u < lo || u > hi || v < top) return null;
        const b = bandAt(u, v, side) / 3.2;
        let c = cols[((Math.floor(b) % cols.length) + cols.length) % cols.length];
        if (b - Math.floor(b) < 0.2) c = 0;
        if (side < 0 && u > 57) c -= 0.18;
        const edge = side > 0 ? hi - u : u - lo;
        if (edge < 2) c = side > 0 ? 0.92 : 0.22;
        if (v <= top + 1.4) c = 0.95;
        const d = Math.abs(u + (v - 30) * 0.3 - beamX);
        if (d < 5) c += d < 2.6 ? 0.45 : 0.22;
        return c;
      }, { ol: 3 });
    }
    // 砂の床
    poly([[9, 57], [22, 53], [34, 55], [46, 52], [59, 56], [56, 61.4], [12, 61.4]], (u, v, x, y) => (hash(x, y) > 0.9 ? 0.2 : v > 58.4 ? 0.62 : 0.9));
    ell(34, 55, 9, 3.5, ball(0.55, 1.2), { ol: 1 });
    // さらさら落ちる砂
    const pts = [];
    for (let y = 24; y <= 54; y += 3) pts.push([34 + Math.sin(y * 0.18), y]);
    path(pts, 3, 1);
    for (let y = 24; y < 54; y += 0.5) {
      const k = (((y - f * 2) % 8) + 8) % 8;
      if (k < 5) dot(34 + Math.sin(y * 0.18), y, k < 2.5 ? 1 : 0, 2);
    }
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 4) % 12, dir = i % 2 ? 1 : -1;
      bead(34 + dir * (1 + k * 0.7), 53 - k * (12 - k) / 10, k < 6 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wave_sandstone_mono;
},
function(){
const sinking_platform_mono = (() => {
  // 乗ると沈む石の足場
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const water = (u) => 42 + 8.5 * Math.sqrt(Math.max(0, 1 - (u - 34) * (u - 34) / 441));
  function scene(f) {
    let d = 0;
    if (f >= 8 && f < 16) d = Math.round((1 - Math.pow(1 - (f - 7) / 8, 2)) * 8);
    else if (f >= 16 && f < 24) d = 8 + (f === 17 || f === 18 ? -1 : 0);
    else if (f >= 24 && f < 44) d = Math.round(8 * (1 + Math.cos((f - 23) / 21 * Math.PI)) / 2);
    const dy = d + (f < 8 ? Math.round(0.7 * Math.sin(f / 8 * Math.PI)) : 0);
    // 水面
    ell(34, 46, 29, 15, 0.45);
    ell(34, 45, 27, 13, (u, v, x, y) => {
      const k = (((u + 3 * Math.sin(v * 0.8 + f / N * TAU) + Math.floor(v) * 5) % 17) + 17) % 17;
      return k < 4 && Math.floor(v) % 3 === 0 ? 0.95 : 0.14;
    }, { ol: 1 });
    const ring = (rx, ry, r, gap) => {
      for (let i = 0; i < 200; i++) {
        const a = i / 200 * TAU;
        const x = 34 + rx * Math.cos(a), y = 44 + ry * Math.sin(a);
        const nx = (x - 34) / 28, ny = (y - 45.4) / 14;
        if (nx * nx + ny * ny < 1 && (!gap || i % 10 < 6)) dot(x, y, r, 2);
      }
    };
    for (let k = 0; k < 3; k++) {
      const t = f - 10 - k * 7;
      if (t >= 0 && t < 24) {
        const r = 21 + t * 0.4;
        ring(r, r * 0.46, t < 9 ? 1 : 0, t > 14);
      }
    }
    ring(22.6, 10.8, f % 16 < 8 ? 0 : 1, true);
    // 苔むした石板
    const top = 27 + dy;
    shape(13, top + 8, 55, 62, (u, v) => {
      const k = (u - 34) / 20.5;
      if (Math.abs(k) > 1 || v > water(u) || v < top + 9 || v > top + 15 + 9 * Math.sqrt(1 - k * k)) return null;
      if ((((u + (v - dy > 48 ? 4 : 0)) % 9) + 9) % 9 < 0.8) return 0;
      return cyl(14, 54, 0.14, 0.72)(u);
    }, { ol: 3 });
    shape(13, top - 1, 55, top + 19, (u, v, x, y) => {
      const nx = (u - 34) / 20.5, ny = (v - top - 9) / 9.5, q = nx * nx + ny * ny;
      if (q > 1 || v > water(u)) return null;
      if (q > 0.82) return ny > 0 ? 0.7 : 1;
      return hash(x >> 1, y >> 1) > 0.9 ? 0.35 : nx + ny * 1.4 > 0.7 ? 0.62 : 0.86;
    }, { ol: 3 });
    // 苔
    const moss = [[22, 7, 6, 3], [30, 3.4, 7, 3], [44, 5, 5, 2.6], [47, 11, 6, 3], [27, 14, 6, 2.6], [38, 16, 5, 2], [17, 11, 3, 2]];
    moss.forEach(([x, y, rx, ry], i) => {
      shape(x - rx - 1, top + y - ry - 1, x + rx + 1, top + y + ry + 1, (u, v, px, py) => {
        const nx = (u - x) / rx, ny = (v - top - y) / ry;
        const a = Math.atan2(ny, nx);
        if (Math.sqrt(nx * nx + ny * ny) > 1 + 0.14 * Math.sin(a * 8 + i) || !G[py * S + px] || v > water(u)) return null;
        const leaf = hash(px >> 1, py >> 1) > 0.62;
        return ny < -0.25 ? (leaf ? 1 : 0.55) : ny > 0.35 ? (leaf ? 0.3 : 0.05) : (leaf ? 0.75 : 0.3);
      }, { ol: 1 });
    });
    path([[33, top + 8], [37, top + 11], [41, top + 10]], 0, 1);
    for (const [x, len] of [[15, 4], [24, 8], [46, 6], [52, 2]]) {
      const k = (x - 34) / 20.5, y = top + 9 + 9.5 * Math.sqrt(1 - k * k);
      const end = Math.min(y - 4 + len, water(x) - 1);
      if (end > y - 4) { path([[x, y - 4], [x + 0.6, end]], 2, 1); path([[x, y - 4], [x + 0.6, end]], 0, 2); }
    }
    // 水際の泡
    for (let x = 14; x <= 54; x++) {
      const w = water(x), k = (x - 34) / 20.5;
      if (Math.abs(k) <= 1 && top + 15 + 9 * Math.sqrt(1 - k * k) >= w && top + 9 - 9 * Math.sqrt(1 - k * k) <= w) {
        dot(x, w + ((x + f) % 6 < 3 ? 0 : 0.8), (x + Math.floor(f / 2)) % 5 < 2 ? 2 : 1, 2);
      }
    }
    // しぶきと泡
    if (f >= 11 && f < 22) {
      const t = f - 11;
      for (const [x0, dir] of [[14, -1], [54, 1], [20, -1], [48, 1]]) {
        const x = x0 + dir * Math.round(t * 0.6), y = 49 - Math.round(t * (11 - t) * (x0 < 18 || x0 > 50 ? 0.45 : 0.3));
        bead(x, y, 1); bead(x + dir * 1.2, y + 1.4, 0);
      }
    }
    if (f >= 22 && f < 42) {
      for (const [x, o] of [[12, 0], [56, 7], [20, 12]]) {
        const k = (f + o) % 10;
        if (k < 6) bead(x, 52 - (k >> 1), k > 2 ? 1 : 0);
      }
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sinking_platform_mono;
},
function(){
const thunder_cloud_floor_mono = (() => {
  // 帯電した雷雲の床
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const puff = Math.sin(ph * 2);
    const burst = f % 16;
    const hot = burst >= 9 && burst < 14;
    const lumps = [[22, 31, 9, 8], [35, 28, 11, 9], [48, 31, 9, 8], [14, 37, 7, 7], [54, 37, 7, 7], [19, 42, 9, 8], [49, 42, 9, 8], [30, 43, 10, 9], [41, 44, 8, 8]];
    lumps.forEach(([x, y, rx, ry], i) => {
      const g = puff * (i % 2 ? 1 : -0.6);
      ell(x, y, rx + g + 0.6, ry + g * 0.8 + 0.6, ball(hot ? 0.18 : 0.02, hot ? 0.78 : 0.55), { ol: 3 });
    });
    ell(34, 30, 24 + puff, 7, 0, { ol: 2 });
    ell(34, 29, 24 + puff, 6, hot ? 0.8 : 0.45, { ol: 0 });
    ell(34, 28, 19 + puff, 3.5, hot ? 1 : 0.62, { ol: 0 });
    for (const [x, y] of [[20, 29], [31, 26], [40, 29], [47, 27]]) path([[x, y], [x + 5, y]], 0, hot ? 1 : 2);
    // 内部の稲妻
    const zig = (x0, y0, x1, y1, seed, thick) => {
      const pts = [[x0, y0]];
      const tall = Math.abs(y1 - y0) > Math.abs(x1 - x0);
      for (let i = 1; i <= 6; i++) {
        const t = i / 6;
        const j = i === 6 ? 0 : (((seed * 7 + i * 5) % 7) - 3);
        pts.push([x0 + (x1 - x0) * t + (tall ? j : 0), y0 + (y1 - y0) * t + (tall ? 0 : j)]);
      }
      beam(pts, thick, 2);
      return pts;
    };
    const s = Math.floor(f / 4);
    const a = zig(11, 39, 33, 41, s, 1);
    const b = zig(33, 41, 57, 37, s + 3, 1);
    if (s % 2 === 0) zig(22, 34, 30, 49, s + 1, 0);
    else zig(46, 34, 39, 49, s + 2, 0);
    const all = a.concat(b.slice(1));
    const head = (f * 3) % 48;
    for (let i = 0; i < all.length; i++) if (Math.abs(all[i][0] - 11 - head) < 4) bead(all[i][0], all[i][1], 2);
    // 放電
    if (hot) {
      const n = Math.floor(f / 16);
      const bases = [[[18, 27], [44, 25]], [[30, 25], [52, 29]], [[14, 31], [37, 24]]][n];
      bases.forEach(([x, y], i) => {
        const len = burst < 11 ? 11 : 14;
        const pts = [[x, y + 3]];
        for (let k = 1; k <= 4; k++) pts.push([x + ((k + i + burst) % 2 ? 3 : -3) * (k < 4 ? 1 : 0.4), y + 3 - len * k / 4]);
        beam(pts, 1, 2);
        spark(x, y + 3, 7);
        const [ax, ay] = pts[4];
        bead(ax - 4, ay + 2, 0); bead(ax + 4, ay + 1, 1); bead(ax + 2, ay - 2, 0);
      });
      const bx = [26, 42, 33][n];
      beam([[bx, 50], [bx - 4, 55], [bx + 1, 55], [bx - 2, 61.4]], 1, 2);
    } else {
      for (let i = 0; i < 5; i++) {
        const x = 12 + (i * 13 + f * 2) % 46, y = 20 + (i * 7) % 9;
        if ((f + i) % 4 < 2) { bead(x, y, 1); bead(x + 1.4, y - 1.4, 0); }
      }
    }
    // 浮き雲
    for (const [x, y, k] of [[14, 55, 1], [52, 57, -1]]) {
      const cx = x + Math.round(2 * Math.sin(ph) * k);
      ell(cx, y, 7, 1.8, 0.4, { ol: 2, halo: true });
      ell(cx - 2, y - 1, 3, 2.4, ball(0.15, 0.85), { ol: 1 });
      ell(cx + 2, y - 1, 2.6, 2, ball(0.1, 0.7), { ol: 1 });
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return thunder_cloud_floor_mono;
},
function(){
const cipher_machine_mono = (() => {
  // 歯車式の暗号機
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const wood = (lo, hi, k) => (u, v) => ((((v * 1 + Math.sin(u * 0.17 + k) * 1.2) % 4) + 4) % 4 < 0.8 ? lo : hi);
  const back = bake(() => {
    // 開いた蓋
    poly([[13, 5.6], [55, 5.6], [57.4, 25], [10.6, 25]], wood(0.12, 0.46, 1), { ol: 2 });
    rect(16, 7.6, 37, 13, 0, { ol: 2, glow: 1 });
    // 木箱
    poly([[11, 25], [57, 25], [62.4, 52], [5.6, 52]], wood(0.34, 0.72, 0), { ol: 3 });
    rect(6, 52, 57, 9, (u, v, x, y) => (v < 52.8 ? 1 : (x + y * 3) % 17 === 0 ? 0.7 : wood(0.05, 0.32, 2)(u, v)), { ol: 2 });
    rect(13.6, 26.6, 42, 13, 0, { ol: 1, glow: 1 });
    for (const [x, y] of [[8, 53], [58, 53], [8, 58], [58, 58]]) rect(x, y, 3, 2.4, 0.95, { ol: 2 });
  });
  function scene(f) {
    G.set(back);
    const step = Math.floor(f / 8), k = f % 8;
    const down = k >= 1 && k < 5;
    const glow = down ? [2, 6, 0, 4, 7, 1][step % 6] : -1;
    const lx = (i) => 20 + (i % 4) * 9 + (i % 4 > 1 ? 1 : 0);
    for (let i = 0; i < 8; i++) {
      const x = lx(i), y = i < 4 ? 10.6 : 17.4;
      ell(x, y, 3.1, 3, 0.7, { ol: 1 });
      if (i === glow) { ell(x, y, 2.4, 2.3, 1, { ol: 1 }); }
      else { ell(x, y, 2, 1.9, 0.04, { ol: 0 }); dot(x - 0.8, y - 0.8, 0, 2); }
    }
    // 三つの刻み歯車
    const turn = f / N * TAU / 8;
    for (let i = 0; i < 3; i++) {
      const x = 20 + i * 14, y = 33;
      const rot = turn * [6, -3, 2][i];
      shape(x - 7.2, y - 7.2, x + 7.2, y + 7.2, (u, v) => {
        const dx = u - x, dy = v - y, d = Math.hypot(dx, dy);
        if (d > (Math.cos((Math.atan2(dy, dx) - rot) * 8) > 0.1 ? 7 : 5.4)) return null;
        if (d < 1.2) return 0;
        if (d < 2.6) return 1;
        if (d < 3.1) return 0;
        const s = -dx - dy;
        return s > 4 ? 1 : s > 0 ? 0.82 : s > -5 ? 0.6 : 0.4;
      }, { ol: 2 });
      for (let n = 0; n < 4; n++) {
        const q = rot + n * TAU / 4;
        dot(x + 4.1 * Math.cos(q), y + 4.1 * Math.sin(q), 1, 1);
      }
    }
    // 丸い鍵盤
    const pressed = [3, 11, 7, 1, 14, 9][step % 6];
    let id = 0;
    for (const [y, n, x0] of [[43, 6, 15], [49, 7, 12], [55, 6, 15]]) {
      for (let i = 0; i < n; i++, id++) {
        const x = x0 + i * 7.4, on = down && id === pressed;
        const yy = y + (on ? 1.2 : 0);
        if (!on) ell(x, yy + 1.2, 2.8, 2.4, 0, { ol: 1 });
        ell(x, yy, 2.8, 2.5, on ? 0.02 : 1, { ol: 2 });
        ell(x, yy, 1.5, 1.3, on ? 1 : 0.1, { ol: 0 });
        if (!on) dot(x, yy, 1, 2);
      }
    }
    if (glow >= 0 && k < 4) {
      const gx = lx(glow), gy = glow < 4 ? 10.6 : 17.4;
      for (const [ox, oy] of [[-5, 0], [5, 0], [0, -5], [-4, -3.4], [4, -3.4]]) bead(gx + ox, gy + oy, 1);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cipher_machine_mono;
},
function(){
const pen_plotter_mono = (() => {
  // ペンプロッター
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const curve = (t) => {
    const a = t * TAU;
    const r = 6 + 9.5 * Math.abs(Math.cos(a * 3));
    return [34 + r * Math.cos(a), 32 + r * Math.sin(a)];
  };
  const inner = (t) => {
    const a = t * TAU;
    const r = 3.5 + 2 * Math.cos(a * 6);
    return [34 + r * Math.cos(a), 32 + r * Math.sin(a)];
  };
  const route = (t) => (t < 0.75 ? curve(t / 0.75) : inner((t - 0.75) / 0.25));
  const STEPS = 360;
  const back = bake(() => {
    poly([[9, 10], [59, 10], [62.4, 54], [5.6, 54]], (u, v, x, y) => ((x + y) % 6 === 0 ? 0.2 : 0.62), { ol: 2 });
    rect(6, 54, 57, 6.4, (u, v) => (v < 54.6 ? 1 : v > 57.6 ? 0.15 : 0.38), { ol: 2 });
    poly([[15, 13], [53, 13], [55.4, 51], [12.6, 51]], 1, { ol: 3 });
    for (const x of [10, 57]) {
      rect(x - 1, 9, 4, 44, (u) => (u < x - 0.2 ? 1 : u > x + 1.6 ? 0.3 : 0.72), { ol: 3 });
      rect(x - 2, 8, 6, 3, 0.2);
      rect(x - 2, 51, 6, 3, 0.2);
    }
    // 下書きの点線
    for (let i = 0; i < STEPS; i += 5) { const [x, y] = route(i / STEPS); dot(x, y, 0, 1); }
    for (const [x, y] of [[18, 17], [50, 17], [18, 47], [50, 47]]) {
      path([[x - 1.6, y], [x + 1.6, y]], 0, 1); path([[x, y - 1.6], [x, y + 1.6]], 0, 1);
    }
  });
  function scene(f) {
    G.set(back);
    const prog = ((f + 20) % 48) / 48;
    for (let i = 1; i <= prog * STEPS; i++) {
      const t = i / STEPS;
      const [ax, ay] = route(Math.max(0, t - 1 / STEPS)), [bx, by] = route(t);
      if (Math.hypot(bx - ax, by - ay) < 4) line(ax, ay, bx, by, t < 0.75 ? 1 : 0, 1);
    }
    for (let i = 0; i < 4; i++) rect(12 + i * 5, 56, 3, 2.4, i === Math.floor(f / 6) % 4 ? 1 : 0, { ol: 1, glow: 1 });
    ell(52, 57, 2.8, 2.2, ball(0.2, 0.9), { ol: 2, glow: 1 });
    const [hx, hy] = route(prog);
    const x = Math.round(hx), y = Math.round(hy);
    rect(8, y - 9, 53, 3, (u, v) => (v < y - 8.3 ? 1 : v > y - 7 ? 0.3 : 0.75), { ol: 2 });
    rect(8, y - 11, 5, 7, 0.08);
    rect(56, y - 11, 5, 7, 0.08);
    dot(10, y - 9, 1, 2); dot(58, y - 9, 1, 2);
    rect(x - 4, y - 12, 9, 8, cyl(x - 4, x + 5, 0.02, 0.7), { ol: 3 });
    rect(x - 2, y - 14, 5, 2.4, 0.85);
    dot(x - 1.6, y - 10, f % 8 < 4 ? 2 : 1, 2);
    rect(x - 1, y - 6, 3, 4, (u) => (u < x - 0.3 ? 1 : u > x + 0.3 ? 0.2 : 0.6), { ol: 2 });
    path([[x, y - 2], [x, y]], 1, 1);
    dot(x, y, 2, 1);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pen_plotter_mono;
},
function(){
const ham_radio_mono = (() => {
  // アマチュア無線機
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const back = bake(() => {
    // アンテナ
    seg(52, 22, 56, 7, 1.1, 0.8, 0.75, { ol: 2, halo: true });
    ell(56, 7, 1.9, 1.9, ball(0.15, 0.9), { ol: 2, halo: true });
    // 筐体
    rect(8, 21, 52, 4, 0.42, { ol: 2 });
    rect(6, 24, 55, 29, (u, v, x, y) => (v < 25 ? 1 : u > 57.4 ? 0.35 : y % 4 === 0 ? 0.45 : 0.9), { ol: 2 });
    rect(6, 53, 55, 3, 0.22);
    for (const x of [9, 53]) rect(x, 57, 6, 2.4, 0.05);
    for (const [x, y] of [[8.4, 26], [58, 26], [8.4, 50], [58, 50]]) { dot(x, y, 2, 1); dot(x, y, 0, 2); }
    rect(10, 27, 21, 13, 0, { ol: 2 });
    rect(10, 42, 21, 8, 0, { ol: 2 });
    ell(45, 37, 11.2, 11.2, ball(0.05, 0.5), { ol: 3 });
  });
  function scene(f) {
    G.set(back);
    const ph = f / N * TAU;
    // 電波
    for (let k = 0; k < 3; k++) {
      const r = 3.4 + ((f / 4 + k * 3) % 9);
      for (const s of [-1, 1]) {
        const pts = [];
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.165;
          const x = 56 + s * r * Math.cos(a), y = 8.6 + r * Math.sin(a);
          if (x < 64 && y > 3 && y < 18) pts.push([x, y]);
        }
        if (pts.length > 1) path(pts, 0, 1);
      }
    }
    // 針式メーター
    rect(11.4, 28.4, 18.4, 10.4, 1, { ol: 0 });
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.24;
      path([[20.5 + 9 * Math.sin(a), 39 - 9 * Math.cos(a)], [20.5 + 10 * Math.sin(a), 39 - 10 * Math.cos(a)]], i > 1 ? 1 : 0, 1);
    }
    const na = 0.62 * Math.sin(ph * 2) + 0.24 * Math.sin(ph * 6 + 1);
    path([[20.5, 38], [20.5 + 8.4 * Math.sin(na), 38 - 8.4 * Math.cos(na)]], 1, 1);
    rect(18, 37, 6, 2.4, 0.05, { ol: 1 });
    // 波形
    const wave = [];
    for (let x = 12; x <= 29; x += 0.5) wave.push([x, 46 + 2.4 * Math.sin((x - 11) * 0.8 - ph * 4) * (0.45 + 0.55 * Math.sin((x - 11) / 19 * Math.PI))]);
    path(wave, 1, 2);
    // 選局つまみ
    ell(45, 37, 8, 8, ball(0.3, 1.2), { ol: 3, glow: 1 });
    const ka = ph + Math.sin(ph) * 0.6;
    for (let i = 0; i < 12; i++) {
      const a = ka + i * TAU / 12;
      dot(45 + 9.8 * Math.cos(a), 37 + 9.8 * Math.sin(a), 1, 2);
    }
    ell(45 + 4.5 * Math.cos(ka - 1.8), 37 + 4.5 * Math.sin(ka - 1.8), 2, 2, 0.1, { ol: 1 });
    // 小つまみとランプ
    for (const x of [36, 55]) {
      ell(x, 50, 2.4, 2.4, 0.1, { ol: 2, glow: 1 });
      dot(x + Math.sin(ph), 48.8, 1, 2);
    }
    rect(41, 50, 3, 2.4, f % 12 < 7 ? 1 : 0.35, { ol: 2 });
    rect(46, 50, 3, 2.4, 0.1, { ol: 2 });
    // 手持ちマイクと巻きコード
    const cord = [];
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      cord.push([29 - t * 10 + Math.sin(i * 1.5) * 1.6 * (1 - t * 0.2) - t * t, 55 + Math.sin(t * Math.PI) * 4.6 + t * 2]);
    }
    path(cord, 2, 1);
    for (let i = 0; i < cord.length; i += 3) dot(cord[i][0], cord[i][1], 0, 2);
    poly([[9, 50], [19, 50], [22.4, 54], [20, 62], [9, 62], [5.6, 54]], (u) => (u < 9.6 ? 0.85 : u > 18.4 ? 0.1 : 0.45), { ol: 3, halo: true });
    ell(14, 55, 5, 3.6, 0, { ol: 1, glow: 1 });
    for (let y = 53.2; y <= 57; y += 1.8) for (let x = 11; x <= 17; x += 2) dot(x, y, 0, 2);
    rect(11, 60, 7, 2, 0.95, { ol: 1 });
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ham_radio_mono;
},
function(){
const diya_lamp_mono = (() => {
  // 素焼きの灯明皿
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 光の輪
    const R = 18 + Math.round(1.6 * Math.sin(ph * 2));
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * TAU;
      bead(34 + R * Math.cos(a), 28 + R * Math.sin(a), i % 2 ? 1 : 0);
      if ((i + Math.floor(f / 3)) % 5 === 0) bead(34 + (R - 4) * Math.cos(a), 28 + (R - 4) * Math.sin(a), 0);
    }
    const petal = (x, y, a, lit) => {
      const dx = Math.cos(a), dy = Math.sin(a) * 0.6;
      seg(x, y, x + dx * 5, y + dy * 5, 3, 1.2, lit, { ol: 3, halo: true });
      path([[x, y], [x + dx * 4, y + dy * 4]], 0, lit > 0.6 ? 1 : 2);
    };
    petal(14, 50, Math.PI + 0.4, 0.45);
    petal(54, 50, -0.4, 0.45);
    petal(16, 55, Math.PI - 0.5, 0.8);
    petal(52, 55, 0.5, 0.8);
    // 素焼きの皿
    poly([[52, 42], [62.4, 39.6], [55, 50]], 0.55, { ol: 2, halo: true });
    shape(10.4, 45, 57.6, 61, (u, v) => {
      const k = (u - 34) / 23;
      if (Math.abs(k) > 1 || v < 45 || v > 45 + 15.4 * Math.sqrt(1 - k * k)) return null;
      return cyl(11, 57, 0.06, 0.7)(u);
    }, { ol: 3, halo: true });
    for (let x = 14; x <= 54; x += 0.5) {
      const k = (x - 34) / 23, c = Math.sqrt(1 - k * k);
      dot(x, 45 + 8.4 * c + 1, 0, 2);
      dot(x, 45 + 12.6 * c, 0, 1);
    }
    for (let x = 16; x <= 52; x += 6) {
      const k = (x - 34) / 23, y = 45 + 10.6 * Math.sqrt(1 - k * k);
      dot(x, y, 3, 1); dot(x, y, 2, 2); dot(x, y, 0, 1);
    }
    ell(34, 45, 23, 7, (u, v, x, y, nx, ny) => (ny < 0 ? 0.92 : 0.72), { ol: 2 });
    ell(34, 45, 18.5, 4.6, 0.04, { ol: 0 });
    ell(34, 46, 17, 3.4, 0.3, { ol: 0 });
    ell(29, 46.4, 8, 1.6, 0.6, { ol: 0 });
    path([[21, 46], [25, 47.2]], 0, 2);
    for (let x = 14; x <= 54; x += 4) {
      const k = (x - 34) / 21;
      dot(x, 45 + 5.8 * Math.sqrt(Math.max(0, 1 - k * k)), 1, 1);
    }
    // 綿芯
    seg(34, 46, 40, 46, 1.6, 1.4, 1, { ol: 2 });
    seg(34, 46, 34, 39, 1.8, 1.2, 1, { ol: 2 });
    path([[34, 39.4], [34, 37.6]], 1, 1);
    // 炎
    const sway = Math.sin(ph * 3) * 1.6 + Math.sin(ph * 5 + 1) * 0.7;
    const h = 24 + Math.round(2 * Math.sin(ph * 4));
    const flame = (scale, rise, c, o) => {
      const hh = h * scale;
      shape(24, 39 - rise - hh, 44, 39 - rise, (u, v) => {
        const t = (39 - rise - v) / hh;
        if (t < 0 || t > 1) return null;
        const cx = 34 + sway * t * t * 2;
        const w = 7.6 * scale * (t < 0.3 ? Math.sqrt(1 - Math.pow((0.3 - t) / 0.3, 2) * 0.8) : Math.pow((1 - t) / 0.7, 0.9));
        return Math.abs(u - cx) <= w ? c : null;
      }, o);
    };
    flame(1, 0, 0.1, { ol: 3, halo: true });
    flame(0.86, 0.5, 0.35, { ol: 0 });
    flame(0.68, 1, 0.65, { ol: 0 });
    flame(0.5, 1, 0.86, { ol: 0 });
    flame(0.32, 1.5, 1, { ol: 0 });
    ell(34, 36, 1.5, 2, 1, { ol: 0 });
    path([[33, 40], [35, 40]], 1, 1);
    // 花びらと火の粉
    petal(12, 60, -0.2, 0.62);
    petal(56, 60, Math.PI + 0.2, 0.62);
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 24;
      if (k < 18) bead(34 + (i % 2 ? 1 : -1) * (6 + (i >> 1) * 3) + Math.round(Math.sin(k * 0.5)), 24 - k * 0.8, k < 8 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return diya_lamp_mono;
},
function(){
const chinese_knot_mono = (() => {
  // 赤い吉祥結び
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const sx = 0.52 + 0.48 * Math.abs(Math.cos(ph / 2));
    const sway = Math.sin(ph);
    const X = (u, y) => 34 + u * sx + sway * (y - 4) / 30;
    // 赤い紐（黒地に白い撚り目）
    const cord = (pts, r) => {
      path(pts, r + 1, 1);
      path(pts, r, 2);
      for (let i = 1; i < pts.length; i += 3) dot(pts[i][0], pts[i][1], 1, 1);
    };
    const circle = (u, v, rx, ry, n) => {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = i / n * TAU, y = v + ry * Math.sin(a);
        pts.push([X(u + rx * Math.cos(a), y), y]);
      }
      return pts;
    };
    cord(circle(0, 7.4, 4.8, 4, 28), 1);
    cord([[X(0, 10), 10], [X(0, 11), 11], [X(0, 12), 12], [X(0, 13), 13], [X(0, 14), 14], [X(0, 15), 15]], 2);
    ell(X(0, 12), 12, 2.8 * sx + 0.6, 2.2, ball(0.2, 0.95), { ol: 2 });
    for (const [u, v] of [[-15.6, 27], [15.6, 27]]) cord(circle(u, v, 4.6, 4.6, 30), 1);
    for (const s of [-1, 1]) { cord(circle(s * 10, 17.6, 4, 4, 26), 1); cord(circle(s * 10, 36.4, 4, 4, 26), 1); }
    // 菱形の編み目
    shape(14, 11, 54, 43, (x, y) => {
      const u = (x - X(0, y)) / sx, v = y - 27;
      if (Math.abs(u) + Math.abs(v) > 15.6) return null;
      const p = Math.floor((u + v + 40) / 4), q = Math.floor((u - v + 40) / 4);
      const a = ((u + v + 40) % 4 + 4) % 4, b = ((u - v + 40) % 4 + 4) % 4;
      const t = (p + q) % 2 === 0 ? a : b;
      if (t < 0.9) return 0;
      if (Math.abs(u) + Math.abs(v) > 13.8) return u < 0 ? 0.65 : 0.35;
      if (t < 1.9) return u + v < 0 ? 1 : 0.6;
      return t < 3 ? (u + v < 4 ? 0.45 : 0.25) : 0.08;
    }, { ol: 3, halo: true });
    // 中央の金の飾り
    ell(X(0, 27), 27, 3.2 * sx + 0.5, 3.2, ball(0.5, 1.3), { ol: 3 });
    dot(X(0, 26), 26, 1, 2);
    // 翡翠の玉
    cord([[X(0, 42), 42], [X(0, 43), 43], [X(0, 44), 44], [X(0, 45), 45]], 1);
    ell(X(0, 46.4), 46.4, 4.6, 4.2, ball(0.2, 1.05), { ol: 3, halo: true });
    dot(X(-1.5, 45), 45, 2, 2);
    // 房
    const tail = Math.sin(ph - 1.1) * 3.2;
    shape(18, 51, 52, 62, (x, y) => {
      const t = (y - 51) / 11;
      if (t < 0 || t > 1) return null;
      const cx = X(0, y) + tail * t * t;
      const w = (3.5 + 4.2 * t) * (0.7 + 0.3 * sx);
      const o = x - cx;
      if (Math.abs(o) > w) return null;
      if (y > 60.4 && Math.floor(o + 20) % 2) return null;
      const k = Math.floor((o / (0.6 + t) + 30) * 1.1) % 3;
      return k === 0 ? 0 : o < -w * 0.35 ? 0.9 : o > w * 0.45 ? 0.2 : 0.55;
    }, { ol: 3, halo: true });
    rect(Math.round(X(0, 51)) - 4, 49.6, 9, 3.2, (x, y) => (y < 50.6 ? 1 : y > 51.8 ? 0.3 : 0.75), { ol: 2 });
    const gl = [[-6, 21], [0, 27], [7, 30], [-2, 45], [-9, 28], [3, 17]];
    const i = Math.floor(f / 8);
    spark(X(gl[i][0], gl[i][1]), gl[i][1], [0, 3, 7, 8, 5, 3, 0, 0][f % 8]);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chinese_knot_mono;
}
]);
