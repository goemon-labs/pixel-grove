window.pixelBatch("5231-mono",[
function(){
const sherwani_mono = (() => {
  // 金刺繍のシェルワニ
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
    const sweep = 60 - (f / N) * 66;
    // 金刺繍の粒: 光が通る所は白抜きの大粒になる
    const g = (x, y) => {
      if (Math.abs(y - sweep) < 4) { dot(x, y, 2, 1); dot(x, y, 1, 2); }
      else dot(x, y, 1, 1);
    };
    for (const s of [-1, 1]) {
      rect(34 + s * 5 - 3, 48, 7, 11, cyl(34 + s * 5 - 3, 34 + s * 5 + 3, 0.5, 1.1));
      ell(34 + s * 7, 60, 5.5, 2.6, ball(0.15, 0.85));
      path([[34 + s * 12, 59.4], [34 + s * 12.6, 57.4]], 1, 1);
    }
    for (const s of [-1, 1]) {
      seg(34 + s * 10, 16, 34 + s * 17, 37, 4.6, 3.4, s < 0 ? 0.97 : 0.82, { ol: 2 });
      path([[34 + s * 13, 20], [34 + s * 17.6, 35]], 0, 1);
      for (let i = -3; i <= 3; i++) g(34 + s * 16 + i, 34.5 - s * i * 0.3);
      for (let i = -3; i <= 3; i += 2) g(34 + s * 15 + i, 31 - s * i * 0.3);
      ell(34 + s * 18, 40, 2.6, 2.8, ball(0.35, 0.95));
    }
    // 象牙色の長上着
    poly([[24, 12], [44, 12], [46, 28], [44, 34], [49, 53.4], [19, 53.4], [24, 34], [22, 28]], (u, v) => {
      if (Math.abs(v - sweep) < 2.4) return 1;
      const t = (u - 22) / 24;
      return t > 0.85 ? 0.7 : t > 0.65 || (Math.abs(u - 27) < 0.6 && v > 36) || (Math.abs(u - 41) < 0.6 && v > 36) ? 0.82 : 0.96;
    }, { ol: 2 });
    path([[34, 14], [34, 52]], 0, 1);
    for (let y = 17; y <= 38; y += 4) { dot(35.2, y, 2, 1); dot(35.2, y, Math.abs(y - sweep) < 4 ? 1 : 0, 2); }
    for (let y = 36; y <= 48; y += 0.5) {
      for (const s of [-1, 1]) {
        const x = 34 + s * (7 + 2.5 * Math.sin((y - 36) * 0.9));
        dot(x, y, Math.abs(y - sweep) < 4 ? 1 : 0, 1);
      }
    }
    for (let y = 37; y <= 47; y += 4) {
      for (const s of [-1, 1]) { g(34 + s * 11.5, y); g(34 + s * 3, y + 1); g(34 + s * 12.6, y - 1.4); }
    }
    for (let x = 21; x <= 47; x += 1.5) g(x, 51);
    for (let x = 22; x <= 46; x += 3) g(x, 49);
    for (let y = 17; y <= 30; y += 3) { g(31.6, y); g(29.6, y + 1.4); g(38, y + 1.4); }
    // 立ち襟と首
    ell(34, 8, 3.6, 3.5, ball(0.45, 0.95));
    poly([[28, 9], [33, 11.4], [35, 11.4], [40, 9], [41, 14.4], [27, 14.4]], 0.85);
    for (let x = 28.5; x <= 40; x += 1.5) g(x, 13);
    // 赤い肩掛け
    const w = Math.round(Math.sin(f / N * TAU));
    poly([[40, 11], [48, 13], [50, 25], [52.4 + w, 47], [43.6 + w, 48], [43, 26], [39, 17]], (u, v, x, y) => {
      if (u > 48.5) return 0.1;
      return (x + y) % 8 === 0 && (x - y + 640) % 8 < 4 ? 0.9 : u < 43 ? 0.45 : 0.25;
    }, { ol: 3, halo: true });
    path([[42, 14], [45.4, 45]], 0, 2);
    path([[44.4 + w, 44.6], [51.8 + w, 44]], 1, 2);
    for (let x = 45; x <= 52; x += 2) beam([[x + w, 48.4], [x + w, 51]], 0, 2);
    for (let y = 17; y <= 40; y += 6) {
      for (const [ox, oy] of [[47, 0], [46, 1.2], [48, 1.2], [47, 2.4]]) dot(ox, y + oy, 1, 2);
    }
    for (const [ox, k] of [[24, 0], [39, 1], [30, 2]]) {
      const y = sweep + k * 2 - 2;
      if (y > 16 && y < 52 && f % 3 !== k) spark(ox, y, 7);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sherwani_mono;
},
function(){
const kariginu_mono = (() => {
  // 公家の狩衣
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
    const fl = Math.round(3 * Math.sin(ph)), fr = Math.round(3 * Math.sin(ph - 1.2));
    const moegi = (u, v, x, y) => ((x % 8 < 2 && y % 8 < 2) || ((x + 4) % 8 < 2 && (y + 4) % 8 < 2) ? 0.2 : 0.84);
    // 指貫と沓
    poly([[25, 45], [43, 45], [47.4, 58.4], [36, 58.4], [34, 50], [32, 58.4], [20.6, 58.4]], (u) => (((u % 4) + 4) % 4 < 1 ? 0.08 : u > 36 ? 0.3 : 0.45));
    for (const s of [-1, 1]) { ell(34 + s * 8, 60, 5.5, 2.4, ball(0, 0.4)); dot(34 + s * 9.6, 59, 1, 2); }
    // 大きな袖
    for (const s of [-1, 1]) {
      const d = s < 0 ? fl : fr;
      const X = (v) => 34 + s * v;
      poly([[X(10), 24], [X(18), 27], [X(27.4), 33 - d], [X(28.4), 49 - d], [X(20), 52.4 - Math.round(d / 2)], [X(12), 46]], (u, v, x, y) => {
        const a = Math.abs(u - 34);
        if (a > 25.5) return 0.4;
        return Math.abs((a - 14) - (v - 36) * 0.35) < 1 || v > 49 - d ? 0.4 : moegi(u, v, x, y);
      }, { ol: 2 });
      // 括り紐と垂れ
      for (let y = 34 - d; y <= 47 - d; y += 3) beam([[X(25), y], [X(25), y + 1]], 0, 2);
      beam([[X(25), 48 - d], [X(23), 56 - d]], 0, 2);
      beam([[X(25), 48 - d], [X(27), 55 - d]], 0, 2);
      bead(X(23), 57 - d, 1); bead(X(27), 56 - d, 1);
    }
    // 身頃
    poly([[25, 26], [43, 26], [46, 48.4], [22, 48.4]], (u, v, x, y) => (u > 40.5 ? 0.45 : u < 25 ? 0.96 : moegi(u, v, x, y)), { ol: 3 });
    for (const s of [-1, 1]) {
      poly([[34 + s * 6, 26], [34 + s * 12, 25], [34 + s * 14, 30], [34 + s * 9, 34]], 1);
      path([[34 + s * 9, 27], [34 + s * 11, 32]], 1, 1);
    }
    rect(24, 41, 21, 3, 0.3);
    rect(31, 41, 3, 8, 0.6);
    rect(35, 41, 2, 7, 0.25);
    // 顔
    ell(34, 19, 8, 7.5, (u, v, x, y, nx, ny) => (nx + ny * 0.3 > 0.72 ? 0.7 : 1), { ol: 2 });
    for (const x of [30.5, 37.5]) {
      if (f > 44) path([[x - 0.8, 20], [x + 0.8, 20]], 0, 1);
      else { ell(x, 19.6, 0.8, 1, 0, { ol: 0 }); dot(x - 0.3, 19.1, 0, 2); }
      path([[x - 0.8, 16.4], [x + 0.6, 16.2]], 1, 1);
    }
    path([[33, 23.2], [35, 23.2]], 1, 1);
    for (const x of [28.4, 29.8, 38.6, 40]) dot(x, 22.2, 0, 1);
    // 丸い襟
    poly([[27, 25], [34, 28], [41, 25], [40, 29.4], [34, 31.4], [28, 29.4]], 0.45);
    path([[28.6, 27], [34, 29.2], [39.4, 27]], 0, 2);
    // 烏帽子
    poly([[26, 15], [27, 8], [31, 3.6], [38, 3], [42.4, 7], [42.4, 15], [38, 12], [30, 12]], (u, v, x, y) => ((x + y * 2) % 7 === 0 && u < 34 ? 1 : 0.04), { ol: 2, glow: 0 });
    path([[29.6, 7.4], [32, 5.2], [35, 4.6]], 1, 2);
    path([[33, 8], [39, 8]], 0, 2);
    rect(26, 13, 17, 2, 0.1, { ol: 1 });
    path([[27, 15], [29, 23]], 0, 1); path([[41, 15], [39, 23]], 0, 1);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kariginu_mono;
},
function(){
const sheepskin_boots_mono = (() => {
  // もこもこムートンブーツ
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
    const ph = f / N * TAU * 2;
    const lift = [Math.max(0, Math.round(5 * Math.sin(ph))), Math.max(0, Math.round(-5 * Math.sin(ph)))];
    ell(34, 60, 27, 2.4, 0.4);
    const boot = (cx, base, up, back) => {
      const by = base - up;
      const jig = Math.round(1.2 * Math.sin(f / N * TAU * 4 + (back ? 2 : 0)));
      const suede = (lo, hi) => (u, v, x, y) => {
        const t = (u - cx + 9) / 21;
        const h = hash(x, y);
        const b = lo + (hi - lo) * clamp((1 - Math.abs(t - 0.32) * 1.45) * 1.3, 0, 1);
        return h > 0.93 ? b + 0.35 : h < 0.07 ? b - 0.3 : b;
      };
      const tex = back ? suede(0.05, 0.36) : suede(0.22, 0.66);
      poly([[cx - 8, by - 34], [cx + 9, by - 34], [cx + 11.4, by - 16], [cx + 11.4, by - 3], [cx - 7, by - 3], [cx - 8, by - 16]], tex, { ol: 3, halo: true });
      ell(cx - 8, by - 8, 10, 8, tex, { ol: 0 });
      rect(cx - 8, by - 9, 14, 7, tex, { ol: 0 });
      // 靴底
      poly([[cx - 17.4, by - 5], [cx + 11.4, by - 5], [cx + 11.4, by - 1], [cx + 8, by + 0.6], [cx - 14, by + 0.6], [cx - 17.4, by - 2]], (u, v) => (v >= by - 1.4 ? 0.1 : 0.92), { ol: 2 });
      for (let y = by - 28; y < by - 7; y += 3) line(cx + 3, y, cx + 3, y + 0.8, 0, 2);
      for (let x = cx - 13; x < cx; x += 2.6) dot(x, by - 12 + (x - cx + 7) * (x - cx + 7) / 18, 1, 2);
      // 羊毛の縁
      const top = by - 34;
      ell(cx + 0.5, top + 1, 10, 4, 0.9, { ol: 2 });
      const curl = (x, y, r, lo) => {
        ell(x, y, r, r + 0.2, ball(lo, 1.35), { ol: 1, halo: true });
        path([[x - 1.2, y + 0.4], [x - 0.2, y + 1.3], [x + 1.2, y + 0.8]], 0, 1);
      };
      for (let i = 0; i < 6; i++) curl(cx - 8 + i * 3.6, top + 2 + (i % 2 ? jig : -jig) * 0.6, 3.4, back ? 0.4 : 0.65);
      for (let i = 0; i < 5; i++) curl(cx - 6 + i * 3.4, top - 1 - (i % 2 ? -jig : jig) * 0.7, 3, back ? 0.5 : 0.75);
    };
    boot(46, 55, lift[0], true);
    boot(25, 60, lift[1], false);
    for (let i = 0; i < 2; i++) {
      const s = Math.sin(ph + i * Math.PI);
      if (lift[i] === 0 && s > -0.5 && s <= 0.1) {
        const x = i ? 25 : 46, y = i ? 59 : 54;
        for (const d of [-19, -21, 14, 16]) bead(x + d, y - (Math.abs(d) % 3), 0);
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
return sheepskin_boots_mono;
},
function(){
const tepache_mono = (() => {
  // パイナップルのテパチェ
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
    // 素焼きの壺
    seg(52, 10, 60, 17, 2.2, 2.2, 0.4);
    seg(58, 17, 54, 22, 2, 2, 0.25);
    ell(46, 18, 13, 11.5, ball(0.08, 0.78), { ol: 3 });
    path([[40, 25], [52, 9]], 1, 1); path([[43, 27], [56, 13]], 1, 1);
    for (let i = 0; i < 5; i++) { dot(43 + i * 2.6, 23 - i * 2.6, 1, 2); dot(45.2 + i * 2.6, 24.4 - i * 2.6, 1, 2); }
    seg(38, 17, 30, 20, 5, 3.5, (u, v) => (v < 17.5 ? 0.6 : 0.3));
    seg(31, 17, 27, 25, 2.4, 2.4, 0.75);
    seg(29, 20, 28, 23, 1, 1, 0, { ol: 0 });
    // パイナップル
    for (const [dx, dy, c] of [[-7, -5, 0.3], [7, -5, 0.3], [-4, -10, 0.55], [4, -10, 0.55], [0, -12, 0.75]]) {
      poly([[46, 36], [50 + dx, 36 + dy], [54, 36]], c, { ol: 2 });
      path([[50, 36], [50 + dx * 0.7, 36 + dy * 0.7]], 0, c > 0.5 ? 1 : 2);
    }
    ell(50, 48, 10.5, 13, ball(0.35, 1.05), { ol: 3 });
    shape(39.5, 35, 60.5, 61, (u, v) => {
      const nx = (u - 50) / 10.4, ny = (v - 48) / 12.9;
      if (nx * nx + ny * ny > 1) return null;
      const a = (((u + v) % 6) + 6) % 6, b = (((u - v) % 6) + 6) % 6;
      return a < 0.9 || b < 0.9 ? 0 : null;
    }, { ol: 0 });
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const x = 50 + i * 6 + (j % 2 ? 3 : 0), y = 48 + j * 6;
        if ((x - 50) * (x - 50) / 80 + (y - 48) * (y - 48) / 130 < 1) dot(x, y, 1, 1);
      }
    }
    // グラス
    poly([[9.6, 34], [35.4, 34], [32.4, 60.4], [12.6, 60.4]], (u, v) => {
      if (v < 38.5) return 1;
      if (v > 56) return 0.35;
      return u < 15 ? 0.9 : u > 29 ? 0.45 : 0.68;
    }, { ol: 3, halo: true });
    path([[11, 39], [34, 39]], 1, 1);
    for (let x = 12; x <= 33; x += 4) dot(x + (Math.floor(f / 4) % 4), 37.6, 1, 1);
    for (let i = 0; i < 2; i++) {
      const a = ph + i * Math.PI, x = 22 + Math.round(6 * Math.cos(a)), y = 46 + Math.round(2.5 * Math.sin(a)) + i * 2;
      poly([[x - 4, y - 3], [x + 3, y - 4], [x + 4, y + 3], [x - 3, y + 4]], 0.95, { ol: 2 });
      path([[x + 2.4, y - 2], [x + 2.6, y + 2], [x - 2, y + 2.4]], 0, 1);
    }
    for (let i = 0; i < 7; i++) {
      const y = 54 - (f + i * 7) % 15, x = 15 + (i * 7) % 16;
      dot(x, y, 2, 1); dot(x, y, 1, 2);
    }
    path([[13, 40], [14.8, 54]], 1, 2);
    // 注ぐ流れ
    const stream = [];
    for (let y = 24; y <= 39; y += 3) stream.push([26 - (y - 25) * (y - 25) / 50, y]);
    beam(stream, 2, 2);
    for (let y = 26; y < 39; y++) if ((y - f + 48) % 5 < 2) dot(26.4 - (y - 25) * (y - 25) / 50, y, 0, 1);
    for (let i = 0; i < 5; i++) {
      const a = (f + i * 5) % 12;
      bead(21 + (i - 2) * 3 + (i - 2) * a / 6, 36 - a * (12 - a) / 8, i % 2);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tepache_mono;
},
function(){
const mint_julep_mono = (() => {
  // ミントジュレップ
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
    const sway = Math.round(1.6 * Math.sin(ph * 2));
    // ストロー
    const sx = 16 + Math.round(5 * Math.cos(ph)), sy = 8 + Math.round(2 * Math.sin(ph));
    seg(sx, sy, 30, 34, 1.8, 1.8, (u, v) => ((((u + v * 2) % 8) + 8) % 8 < 4 ? 0 : 1), { ol: 3, halo: true });
    const leaf = (x, y, a, len, lit) => {
      const dx = Math.cos(a), dy = Math.sin(a);
      const mx = x + dx * len * 0.5, my = y + dy * len * 0.5;
      const tip = [x + dx * len, y + dy * len];
      poly([[x, y], [mx - dy * len * 0.36, my + dx * len * 0.36], tip, [mx + dy * len * 0.36, my - dx * len * 0.36]], lit, { ol: 3, halo: true });
      poly([[x, y], [mx + dy * len * 0.36, my - dx * len * 0.36], tip], lit + 0.3, { ol: 0 });
      path([[x, y], [x + dx * len * 0.8, y + dy * len * 0.8]], 1, 1);
      path([[x, y], [x + dx * len * 0.8, y + dy * len * 0.8]], 0, 2);
    };
    beam([[40, 30], [43, 17]], 1, 2);
    leaf(43, 20, -0.2 + sway * 0.08, 15, 0.35);
    leaf(42, 20, -2.6 + sway * 0.08, 11, 0.2);
    leaf(43, 17, -1.15 + sway * 0.1, 15, 0.55);
    leaf(42, 18, -2.0 + sway * 0.1, 13, 0.3);
    leaf(39, 27, 0.15 - sway * 0.06, 15, 0.2);
    // 砕き氷
    ell(33, 33, 17, 11, ball(0.6, 1.3), { ol: 3, halo: true });
    const ice = [[20, 32], [27, 27], [35, 25], [42, 30], [31, 32], [24, 35], [38, 34], [46, 34], [33, 29]];
    ice.forEach(([x, y], i) => {
      poly([[x - 3, y], [x - 1, y - 3], [x + 3, y - 2], [x + 4, y + 2], [x, y + 4]], i % 2 ? 0.82 : 1, { ol: 1 });
      path([[x, y + 2.4], [x + 2.6, y + 0.8]], 0, 1);
    });
    leaf(36, 33, -2.9 - sway * 0.05, 9, 0.3);
    leaf(38, 33, -0.7 + sway * 0.08, 11, 0.5);
    // 銀の杯
    poly([[14.6, 36], [52.4, 36], [47.4, 58], [19.6, 58]], (u, v) => {
      const l = 15 + (v - 36) * 0.23, t = (u - l) / (67 - l - l);
      if (t > 0.13 && t < 0.25) return 1;
      return t < 0.13 ? 0.45 : t < 0.55 ? 0.75 - (t - 0.25) : t < 0.86 ? 0.3 : 0.6;
    }, { ol: 3 });
    rect(14, 35, 40, 3, cyl(14, 53, 0.55, 1.2));
    rect(19, 55, 30, 3, cyl(19, 48, 0.35, 1.1));
    ell(33.5, 59, 16, 2.5, cyl(18, 50, 0.3, 1.1));
    // 霜
    for (let i = 0; i < 46; i++) {
      const x = 19 + hash(i, 3) * 29, y = 41 + hash(i, 11) * 12;
      if (x > 15 + (y - 36) * 0.23 + 2 && x < 52 - (y - 36) * 0.23 - 2) dot(x, y, i % 5 ? 0 : 1, 2);
    }
    const gl = [[22, 45], [41, 50], [34, 27], [27, 52], [45, 42], [20, 32]];
    const i = Math.floor(f / 8);
    spark(gl[i][0], gl[i][1], [3, 4, 7, 9, 9, 7, 4, 3][f % 8]);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mint_julep_mono;
},
function(){
const falooda_mono = (() => {
  // バラ色のファルーダ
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
    // 脚と台
    rect(31, 47, 7, 11, cyl(31, 37, 0.45, 1.2));
    ell(34, 51, 5, 2.4, ball(0.5, 1.2));
    ell(34, 59, 15, 3, ball(0.45, 1.2), { ol: 2 });
    // 高杯の中身
    const half = (v) => (v < 36 ? 17 - (v - 22) * 0.1 : 15.6 - (v - 36) * (v - 36) / 14);
    shape(17, 23, 51, 49.4, (u, v) => {
      const w = half(v), k = (u - 34) / w;
      if (w <= 0 || Math.abs(k) > 1 || v < 22.5) return null;
      if (v < 26) return 1;
      if (v < 39) return k < -0.6 ? 0.95 : k > 0.65 ? 0.55 : 0.76;
      if (v < 43) return k > 0.7 ? 0.4 : 0.58;
      return k < -0.5 ? 0.45 : 0.2;
    }, { ol: 3 });
    // 細麺
    for (let i = 0; i < 4; i++) {
      const pts = [];
      for (let x = 21; x <= 47; x += 2) {
        const y = 36 + i * 2.6 + 1.3 * Math.sin(x * 0.55 + i * 1.7 + ph);
        if (Math.abs(x - 34) < half(y) - 2) pts.push([x, y]);
      }
      if (pts.length > 1) beam(pts, 0, 1);
    }
    // 沈む小粒
    for (let i = 0; i < 16; i++) {
      const y = 28 + (i * 5 + Math.floor(f * (i % 2 ? 1 : 0.5))) % 22;
      const x = 22 + (i * 11) % 25 + Math.round(Math.sin(ph * 2 + i));
      if (Math.abs(x - 34) < half(y) - 2) { dot(x, y, 2, 2); dot(x, y, 1, 1); }
    }
    path([[19.4, 26], [20.4, 36], [23.4, 43]], 1, 2);
    rect(16, 23, 37, 3, cyl(16, 52, 0.55, 1.2), { ol: 2 });
    // ウエハース
    poly([[41, 22], [50, 4.6], [55.4, 8], [47, 23]], (u, v) => (((((u + v) % 4) + 4) % 4 < 1 || (((u - v) % 5) + 5) % 5 < 1) ? 0.1 : 0.72), { ol: 2, halo: true });
    // とろける氷菓
    const melt = Math.round(3 + 3 * Math.sin(ph - 1));
    ell(30, 17, 11, 9, ball(0.6, 1.35), { ol: 3, halo: true });
    ell(30, 22, 13, 3.6, ball(0.6, 1.25), { ol: 1 });
    seg(21, 23, 21, 26 + melt, 2, 1.6, 1, { ol: 2 });
    seg(39, 23, 39, 30 - melt, 1.8, 1.4, 0.85, { ol: 2 });
    for (const [x, y] of [[25, 14], [33, 19], [29, 11], [36, 15], [23, 19]]) dot(x, y, 1, 1);
    // シロップとさくらんぼ
    ell(31, 10, 6, 3, ball(0.15, 0.55), { ol: 2 });
    seg(26, 10, 25, 14, 1.4, 1, 0.35, { ol: 1 });
    seg(36, 11, 37, 16, 1.4, 1, 0.35, { ol: 1 });
    path([[29, 8.6], [31, 8.4]], 0, 2);
    beam([[31.6, 4], [35.6, 3.4]], 0, 2);
    ell(31, 6, 2.8, 2.6, 0.06, { ol: 2, glow: 1 });
    dot(30, 5, 1, 2);
    const dy = f % 24;
    if (dy < 9) bead(21, 29 + melt + dy, 1);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return falooda_mono;
},
function(){
const pulque_jar_mono = (() => {
  // 竜舌蘭の白酒プルケ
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
    // 取っ手
    seg(46, 7, 59, 13, 2.2, 2.2, 0.4, { ol: 2 });
    seg(59, 13, 58, 27, 2.2, 2.2, 0.3, { ol: 0 });
    seg(58, 27, 52, 33, 2.2, 2.2, 0.15, { ol: 2 });
    // 水差しと彩色の帯
    ell(45, 24, 13.5, 14, (u, v, x, y, nx, ny) => {
      const b = Math.round((v - 24) + (u - 45) * 0.45), a = (u - 45) - (v - 24) * 0.45;
      if (b >= -4 && b <= 3) {
        if (b === -4 || b === 3) return 1;
        const z = Math.abs((((a % 8) + 8) % 8) - 4) + Math.abs(b + 0.5);
        return z < 1.4 ? 0 : z < 3.2 ? 1 : 0.06;
      }
      if (b === 6 && (((a % 4) + 4) % 4) < 2) return 1;
      return ball(0.1, 0.75)(u, v, x, y, nx, ny);
    }, { ol: 3 });
    // 首と注ぎ口
    seg(37, 16, 30, 13, 5.4, 4, (u, v) => (v < 13 ? 0.75 : v < 18 ? 0.5 : 0.25));
    seg(31, 8, 26, 18, 2.4, 2.4, (u, v) => (v < 12 ? 0.8 : 0.55));
    seg(29, 11, 27, 16, 1.1, 1.1, 0.05, { ol: 0 });
    // 彩色した杯
    shape(8.5, 43, 40.5, 61, (u, v) => {
      const nx = (u - 24) / 17;
      if (Math.abs(nx) > 1 || v < 43 || v > 46.5 + 14 * Math.sqrt(1 - nx * nx)) return null;
      const m = (((u - 9) % 6) + 6) % 6;
      if (Math.abs(v - 48) < 0.6 || Math.abs(v - 53) < 0.6) return 1;
      if (v > 48 && v < 53) return Math.abs(m - 3) + Math.abs(v - 50.5) < 2.4 ? 1 : 0.06;
      return cyl(8, 40, 0.15, 0.8)(u);
    }, { ol: 3, halo: true });
    ell(24, 61, 7, 1.4, 0.2);
    ell(24, 43, 16, 4.5, 0.75);
    ell(24, 43, 13.5, 3.2, 1, { ol: 2 });
    path([[14, 44.2], [19, 45.2], [24, 45.4]], 0, 1);
    // 泡
    for (const [bx, off] of [[16, 0], [31.5, 16], [21, 32]]) {
      const k = (f + off) % 48;
      if (k < 10) dot(bx, 43, 1, 1);
      else if (k < 30) {
        const r = k < 18 ? 1.5 : 2.6;
        ell(bx, 43 - r + 1, r, r, ball(0.7, 1.4), { ol: 2, halo: true });
      } else if (k < 34) {
        for (const [ox, oy] of [[-3, -3], [3, -3], [0, -5]]) bead(bx + ox * (k - 29) / 2, 42 + oy * (k - 29) / 2, 0);
      }
    }
    // 糸を引くとろみ酒
    const at = (y) => 26.4 - 3 * Math.sqrt(Math.max(0, (y - 17) / 26));
    const pts = [];
    for (let y = 17; y <= 43; y += 2) pts.push([at(y), y]);
    beam(pts, 1, 2);
    for (let y = 18; y <= 41; y++) {
      const w = (y - f * 2 + 96) % 12;
      if (w < 3) {
        dot(at(y), y, w === 1 ? 5 : 4, 1);
      }
    }
    for (let y = 18; y <= 41; y++) {
      const w = (y - f * 2 + 96) % 12;
      if (w < 3) dot(at(y), y, w === 1 ? 3 : 2, 2);
    }
    beam([[19, 43], [21, 42 - ((f % 6) < 3 ? 1 : 0)], [25, 42 - ((f % 6) < 3 ? 0 : 1)], [27, 43]], 0, 1);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pulque_jar_mono;
},
function(){
const birch_forest_mono = (() => {
  // 白樺林の朝もや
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
    if (x < 5 || x > 62 || y < 7 || y > 60) return false;
    const dx = Math.max(0, 9 - x, x - 58), dy = Math.max(0, 11 - y, y - 56);
    return dx * dx + dy * dy <= 18;
  };
  const panel = (c) => (u, v, x, y) => (inPanel(u, v) ? (typeof c === "function" ? c(u, v, x, y) : c) : null);
  const back = bake(() => {
    shape(5, 7, 62, 60, panel((u, v, x, y) => {
      if (v < 46) return clamp(0.34 + (v - 14) * 0.022, 0.34, 0.96);
      if (v < 53) return hash(x >> 1, y) > 0.82 ? 0.15 : 0.72;
      return hash(x >> 1, y) > 0.8 ? 0.85 : 0.3;
    }), { ol: 0 });
    for (const x of [14, 26, 38, 53]) {
      rect(x, 14, 2, 36, (u, v) => ((((v + x) % 9) + 9) % 9 < 1 ? 0 : 0.72), { ol: 1 });
    }
    shape(20, 49, 48, 60, panel((u, v, x, y) => (Math.abs(u - 34 - Math.sin(v * 0.3) * 3) < (v - 47) * 0.8 ? (hash(x, y) > 0.9 ? 0.2 : 0.94) : null)), { ol: 2 });
  });
  function scene(f) {
    G.set(back);
    const ph = f / N * TAU;
    // 朝もやの帯
    shape(5, 36, 62, 48, panel((u, v, x, y) => {
      const band = Math.sin((u + f * 57 / N) * TAU / 19) * 2 + 42;
      return Math.abs(v - band) < 2.6 && (x + y) % 4 < 2 ? 1 : null;
    }), { ol: 0 });
    // 手前の白樺
    const trunks = [[9, 5, 57], [20, 4, 52], [44, 4, 53], [53, 6, 58]];
    trunks.forEach(([x, w, bottom], i) => {
      shape(x - 0.5, 7, x + w - 0.5, bottom + 0.5, panel((u) => (u > x + w - 2 ? 0.75 : 1)), { ol: 3 });
      for (let y = 17 + (i * 5) % 7; y < bottom - 1; y += 6) {
        const side = ((y + i) % 4) < 2;
        const len = 2 + (y * 3 + i) % Math.max(2, w - 2);
        const a = side ? x - 0.2 : x + w - 0.8, b = side ? x + len - 1 : x + w - len;
        path([[a, y], [b, y]], 1, 1);
        path([[a, y + 0.8], [(a + b) / 2, y + 0.8]], 0, 1);
        path([[x + 1.4, y + 3.2], [x + 2.6, y + 3.2]], 0, 1);
      }
    });
    path([[23, 30], [28, 25]], 1, 1); path([[44, 34], [40, 30]], 1, 1);
    // 下草
    for (let x = 7; x <= 60; x += 3) {
      const y = 55 + (x * 7) % 5;
      if (inPanel(x, y)) { path([[x, y + 1], [x + 0.8, y - 1.4]], 0, 1); dot(x - 0.8, y, 0, 2); }
    }
    for (const [x, y] of [[15, 57], [28, 56], [48, 57], [40, 58]]) { dot(x, y, 3, 1); dot(x, y, 1, 2); }
    // 葉むら
    const clumps = [[10, 14, 8, 6], [21, 11, 9, 5], [33, 12, 6, 4], [47, 12, 9, 6], [57, 17, 6, 6], [8, 24, 4, 4], [27, 18, 5, 3], [52, 25, 5, 3], [40, 9, 6, 3]];
    clumps.forEach(([cx, cy, rx, ry], i) => {
      const s = Math.round(Math.sin(ph + i * 1.3) * 0.8);
      shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, panel((u, v, x, y) => {
        const nx = (u - cx - s) / rx, ny = (v - cy) / ry;
        const a = Math.atan2(ny, nx);
        if (Math.sqrt(nx * nx + ny * ny) > 1 + 0.13 * Math.sin(a * 9 + i)) return null;
        const lit = -nx * 0.5 - ny * 0.8;
        const leaf = (((x - s * 2) % 6) + (y % 6 < 3 ? 0 : 3)) % 6 < 2 && y % 3 < 2;
        return lit > 0.35 ? (leaf ? 0.5 : 1) : lit > -0.25 ? (leaf ? 0.9 : 0.4) : (leaf ? 0.5 : 0.08);
      }), { ol: 2 });
    });
    // 移ろう木漏れ日
    const sh = Math.sin(ph) * 8;
    shape(5, 24, 62, 52, panel((u, v, x, y) => {
      const k = u + v * 0.6 - sh;
      return ((k > 35 && k < 40) || (k > 52 && k < 55)) && x % 4 === 0 && y % 4 === 0 && G[y * S + x] === 1 ? 1 : null;
    }), { ol: 0 });
    // 渡る小鳥の影
    const bx = 9 + f * 50 / N, by = 31 + Math.round(3 * Math.sin(ph));
    const wing = [-3, -1, 1.4, -1][Math.floor(f / 3) % 4];
    const pts = [[bx - 4, by + wing], [bx - 1, by - 0.4], [bx, by + 0.4], [bx + 1, by - 0.4], [bx + 4, by + wing]];
    path(pts, 3, 2); path(pts, 1, 1); dot(bx, by + 0.4, 3, 1);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return birch_forest_mono;
},
function(){
const ukiyo_great_wave_mono = (() => {
  // 逆巻く版画風の大波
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
    if (x < 5 || x > 62 || y < 7 || y > 60) return false;
    const dx = Math.max(0, 8 - x, x - 59), dy = Math.max(0, 10 - y, y - 57);
    return dx * dx + dy * dy <= 10;
  };
  const panel = (c) => (u, v, x, y) => (inPanel(u, v) ? (typeof c === "function" ? c(u, v, x, y) : c) : null);
  const back = bake(() => {
    shape(5, 7, 62, 60, panel((u, v) => (v < 14 ? 0.82 : v < 34 ? 0.96 : v < 42 ? 0.82 : 0.66)), { ol: 0 });
    rect(53, 11, 5, 9, 0.02);
    rect(54, 12, 3, 7, 0.3, { ol: 1 });
    dot(55, 14, 2, 2); dot(55, 16.4, 2, 2);
    poly([[34, 46], [43, 35], [46, 35], [56, 46]], 0.38);
    poly([[40, 39.4], [43, 35], [46, 35], [49.4, 39.4], [46, 38], [44, 40], [42, 38]], 1);
  });
  function scene(f) {
    G.set(back);
    const ph = f / N * TAU;
    const h = Math.round(2 * Math.sin(ph)), w = Math.round(1.5 * Math.cos(ph));
    const crest = [[5, 25 - h], [9, 17 - h], [17, 11 - h], [27, 10 - h], [35, 13 - h], [41 + w, 18 - h], [43 + w, 24 - h], [37 + w, 21 - h], [30 + w, 20 - h], [25, 24 - h], [23, 31], [26, 39], [33, 45], [44, 50], [62, 48 + h], [62, 60], [5, 60]];
    // 大波（木版画の筋）
    poly(crest, panel((u, v) => {
      const r = Math.sqrt((u - 36) * (u - 36) + (v - 33 + h) * (v - 33 + h));
      const z = (((r - f / 4) % 6) + 6) % 6;
      return z < 0.9 ? 1 : z < 1.9 ? 0.55 : z < 3.6 ? 0.08 : z < 4.4 ? 0.4 : 0;
    }), { ol: 3 });
    // 白い泡の帯と爪
    for (let i = 0; i < 6; i++) {
      const [ax, ay] = crest[i], [bx, by] = crest[i + 1];
      seg(ax, ay + 2, bx, by + 2, 2.4, 2.4, panel(1), { ol: 0 });
    }
    path(crest.slice(0, 7), 2, 1);
    const claws = [[12, 19], [19, 16], [27, 16], [34, 18], [40, 22], [43, 27]];
    claws.forEach(([cx, cy], i) => {
      const x = cx + (i > 2 ? w : 0), y = cy - h + Math.round(Math.sin(ph * 2 + i));
      for (const [ox, oy] of [[-2, 4.4], [1.2, 5.4], [4.4, 3]]) {
        seg(x + ox * 0.3, y + 1, x + ox, y + oy, 1.4, 0.6, panel(1), { ol: 1 });
        if (inPanel(x + ox + 1, y + oy + 1.4)) bead(x + ox + 0.6, y + oy + 1.4, 0);
      }
      ell(x, y, 3, 2.4, panel(1), { ol: 0 });
      path([[x - 1.4, y - 0.4], [x, y + 1], [x + 1.6, y + 0.6]], 0, 1);
    });
    // 小舟
    const bh = Math.round(2 * Math.sin(ph - 1.4));
    for (let i = 0; i < 4; i++) {
      const x = 36 + i * 4, y = 47 + bh;
      ell(x, y - 0.4, 1.9, 2.4, i % 2 ? 0.1 : 0.35, { ol: 2 });
      ell(x + 1, y - 3, 1.5, 1.5, 0.95, { ol: 2 });
    }
    poly([[28, 45 + bh], [32, 49 + bh], [52, 48 + bh], [59, 43 + bh], [53, 54.4 + bh], [35, 55.4 + bh]], (u, v) => (v < 51 + bh ? 0.82 : (((u % 5) + 5) % 5 < 1 ? 0.05 : 0.45)), { ol: 3 });
    path([[31, 50 + bh], [55, 49 + bh]], 1, 1);
    // 手前の波
    const top = (u) => 55 + 2.4 * Math.sin((u + f * 24 / N) * TAU / 24);
    shape(5, 49, 62, 60, panel((u, v, x) => {
      const d = v - top(u);
      if (d < 0) return null;
      if (d < 1.8) return (x + Math.floor(f / 3)) % 9 === 0 ? 0.4 : 1;
      return d < 2.8 ? 0 : d < 3.8 ? 0.6 : 0.12;
    }), { ol: 2 });
    // 飛沫の玉
    const drops = [[46, 17], [50, 24], [47, 31], [52, 35], [39, 27], [44, 12], [32, 29], [56, 29]];
    drops.forEach(([dx, dy], i) => {
      const k = (f + i * 11) % 24;
      const x = dx + Math.round(k / 6) - 2, y = dy + Math.round((k - 8) * (k - 8) / 20) - 3;
      if (!inPanel(x, y) || !inPanel(x + 1, y + 1) || k > 19) return;
      bead(x, y, i % 2 ? 0 : 1);
    });
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ukiyo_great_wave_mono;
},
function(){
const wisteria_tunnel_mono = (() => {
  // 藤の花のトンネル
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
    if (x < 6 || x > 61 || y > 61) return false;
    if (y >= 32) return y <= 59 || (x > 7 && x < 60);
    const nx = (x - 33.5) / 28, ny = (y - 32) / 27;
    return nx * nx + ny * ny <= 1;
  };
  const panel = (c) => (u, v, x, y) => (inPanel(u, v) ? (typeof c === "function" ? c(u, v, x, y) : c) : null);
  const back = bake(() => {
    shape(6, 5, 61, 61, panel((u, v, x, y) => {
      const d = Math.sqrt((u - 33.5) * (u - 33.5) + (v - 36) * (v - 36) * 0.8);
      if (v < 42) {
        if (d < 7) return 1;
        if (d < 17) return 1 - (d - 7) * 0.085;
        return hash(x >> 1, y >> 1) > 0.92 ? 0.5 : 0;
      }
      const half = (v - 40) * 1.15 + 4, k = Math.abs(u - 33.5);
      if (k < half) {
        if (k > half - 1.6) return 0;
        const stripe = Math.floor(30 / (v - 38) * 3) % 2;
        return hash(x, y) > 0.95 ? 0.2 : stripe ? 0.82 : 1;
      }
      return hash(x >> 1, y >> 1) > 0.8 ? 0.7 : 0.14;
    }), { ol: 0 });
    for (const s of [-1, 1]) {
      for (const [off, top, bot, wid] of [[11, 27, 45, 1.4], [20, 24, 55, 2.4]]) {
        const x = Math.round(33.5 + s * off);
        rect(x - 1, top, wid, bot - top, (u) => (u < x - 0.4 ? 0.7 : 0.1), { ol: 2, glow: 1 });
      }
    }
  });
  function scene(f) {
    G.set(back);
    const ph = f / N * TAU;
    // 花房（小花の粒の連なり）
    const cluster = (x, y, len, wid, i, pale) => {
      const sway = Math.sin(ph + i * 0.35) * (len / 9);
      const step = wid * 0.62 + 0.55;
      const balls = [];
      for (let k = 0, n = 0; k <= len; k += step, n++) {
        const t = k / len;
        const r = wid * (1 - t * 0.66) * 0.8;
        const cx = x + sway * t * t, side = (n % 2 ? 0.55 : -0.55) * r;
        for (const s of [side, -side]) {
          const px = cx + s, py = y + k + (s === side ? 0 : step * 0.45);
          if (inPanel(px, py)) balls.push([px, py, r, s < 0]);
        }
      }
      // 房全体を黒で縁取ってから小花を重ねる
      for (const [px, py, r] of balls) dot(px, py, clamp(Math.round(r * 2.22) + 2, 2, 5), 1);
      for (const [px, py, r, left] of balls) {
        ell(px, py, r - 0.3, r - 0.3, pale ? 1 : left ? 0.84 : 0.56, { ol: 0 });
        path([[px - r * 0.4, py + r * 0.75], [px + r * 0.5, py + r * 0.6]], 0, 1);
        if (!pale && r > 1.2) dot(px - 0.5, py - 0.5, 0, 2);
      }
    };
    [[24, 22, 8], [29, 20, 7], [38, 21, 8], [43, 23, 9], [34, 19, 6]].forEach(([x, y, l], i) => cluster(x, y, l, 1.6, i + 3, i % 2 === 1));
    [[15, 19, 14], [21, 14, 12], [46, 14, 13], [52, 20, 14], [28, 12, 9], [40, 11, 10], [34, 9, 8]].forEach(([x, y, l], i) => cluster(x, y, l, 2.6, i, i % 3 === 0));
    [[10, 23, 19], [57, 23, 20], [15, 12, 13], [52, 11, 12]].forEach(([x, y, l], i) => cluster(x, y, l, 3.2, i + 6, i === 2));
    // 上の葉むら
    shape(6, 5, 61, 24, panel((u, v, x, y) => {
      const lim = 9 + Math.abs(u - 33.5) * 0.12 + 2.2 * Math.sin(u * 0.9);
      if (inPanel(u, v - 4) && v >= lim) return null;
      const k = (x + (y % 8 < 4 ? 0 : 4)) % 8;
      return k < 2 && y % 4 < 2 ? 0.6 : 0;
    }), { ol: 2 });
    // 出口のまたたきと舞う花びら
    const tw = [[30, 33], [37, 37], [33, 29], [36, 31], [29, 39], [34, 36]];
    const i = Math.floor(f / 8);
    spark(tw[i][0], tw[i][1], [3, 4, 7, 9, 9, 7, 4, 3][f % 8]);
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 48;
      const x = 14 + (k * 17) % 40 + Math.round(Math.sin(t * 0.3 + k) * 2), y = 24 + Math.floor(t * 0.7);
      if (inPanel(x, y) && inPanel(x + 1, y + 1)) { bead(x, y, 1); bead(x + 0.8, y + 0.4, 0); }
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wisteria_tunnel_mono;
}
]);
