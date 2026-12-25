window.pixelBatch("4791-hi",[
function(){
const butterfly_wings_back_hi = (() => {
  // 背中の蝶の羽　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const wing = ramp(["#1a1054", "#2a1c78", "#3a30a8", "#4c50d8", "#6c7cf4", "#9cb0ff", "#d8e4ff"]);
  const vio = ramp(["#2c0c54", "#4a1c80", "#6c2cac", "#9444d0", "#b870ec", "#dcaaff", "#f8e4ff"]);
  const rim = M(["#08040f", "#181028", "#2c1c48"], TX.noise(1.4, 0.3));
  const skin = ["#9c543c", "#d08868", "#f0b28c", "#ffd2aa", "#ffe8d0"];
  const hairC = ["#240c08", "#4a1c10", "#6e2e18", "#985028", "#c47c3c", "#f0b468"];
  const dress = M(["#7c2450", "#b84870", "#e06c90", "#f89cb4", "#ffc8d4", "#ffecf0"], TX.weave(2, 0.07));
  // 翅は左右を全開で一度描き、開き具合で横につぶして重ねる
  function halfWing(s) {
    const X = v => 35 + s * (2 + v);
    const up = [[X(0), 33], [X(5), 23], [X(8), 17], [X(13), 12], [X(17), 9], [X(23), 7.6], [X(27), 8], [X(28.4), 12], [X(28), 17], [X(27), 23], [X(25), 29], [X(22), 33], [X(18), 36.4], [X(10), 38], [X(2), 39]];
    const low = [[X(0), 39], [X(9), 37.6], [X(14), 38], [X(19), 40], [X(22.4), 43.6], [X(22), 48], [X(20), 53.4], [X(17), 58], [X(13), 61.4], [X(10), 61], [X(7), 58], [X(4), 54], [X(1), 48]];
    const scales = (u, v, x, y) => (h2(x, y) > 0.8 ? 0.14 : h2(x, y) < 0.14 ? -0.14 : 0) + (vn(u * 0.5, v * 0.5) - 0.5) * 0.16;
    part(() => {
      poly(up, rim);
      const inner = up.map(p => [35 + s * 4 + (p[0] - 35 - s * 4) * 0.8, 29 + (p[1] - 29) * 0.78]);
      poly(inner, (l, u, v, x, y) => pick(wing, 1.02 - Math.hypot(u - 35, v - 34) / 32 + (v < 22 ? 0.1 : 0) + scales(u, v, x, y), x, y));
      for (const t of [[23, 12], [25, 18], [24, 25], [19, 31], [11, 35], [15, 14], [8, 21]]) {
        const ex = X(t[0] * 0.92), ey = t[1];
        curve([[35 + s * 4, 33], [(35 + s * 4 + ex) / 2, (33 + ey) / 2 - 1.4], [ex, ey]], "#181028", 2);
        curve([[35 + s * 5, 31.6], [(35 + s * 4 + ex) / 2 + s * 0.4, (33 + ey) / 2 - 2.6], [ex - s * 0.4, ey - 0.8]], "#7c8cf8");
      }
    });
    part(() => {
      poly(low, rim);
      const inner = low.map(p => [35 + s * 5 + (p[0] - 35 - s * 5) * 0.75, 45 + (p[1] - 45) * 0.73]);
      poly(inner, (l, u, v, x, y) => pick(vio, 1.02 - Math.hypot(u - 35, v - 39) / 27 + scales(u, v, x, y), x, y));
      for (const t of [[12, 55], [17, 45], [15, 50], [7, 54]]) {
        curve([[35 + s * 4, 42], [(35 + s * 4 + X(t[0])) / 2 + s, (42 + t[1]) / 2 - 1], [X(t[0]), t[1]]], "#181028", 2);
      }
    });
    // 縁の白斑
    for (const d of [[26.4, 10.6, 1.6], [26.6, 17, 1.35], [25.2, 23.4, 1.3], [22.6, 29.4, 1.05], [21, 9.6, 1.05], [17.6, 11.4, 0.7], [20, 46, 1.25], [18.4, 52.6, 1.35], [13, 58.4, 1.05], [9.4, 57.6, 0.75], [20.6, 41.8, 0.7]]) {
      ell(X(d[0] * 0.98), d[1], d[2], d[2] * 1.05, ["#b0b8e8", "#e8ecff", "#ffffff"]);
    }
  }
  const left = sprite(() => halfWing(-1));
  const right = sprite(() => halfWing(1));
  const person = sprite(() => {
    const Sk = M(skin, TX.noise(0.6, 0.08));
    part(() => { rr(30, 50, 4.2, 11, 1.4, Sk); rr(36.8, 50, 4.2, 11, 1.4, Sk); });
    part(() => {
      for (const x of [28.8, 36.2]) {
        rr(x, 59, 6.2, 4.2, 1.4, ["#2c100c", "#5a2418", "#8c3c24", "#b8603c"]);
        line(x + 1.2, 60.2, x + 4, 60, "#e8a070");
      }
    });
    part(() => {
      poly([[31, 32], [40, 32], [42, 43], [46.4, 53], [24.6, 53], [29, 43]], (l, u, v, x, y) => {
        const fold = Math.sin((u - 35.5) / (v - 28) * 22);
        return dress(0.66 - (u - 35.5) / 40 + (v > 43 ? fold * 0.17 : 0), u, v, x, y);
      });
      rect(29, 42, 13, 2, ["#c89c50", "#fff0c0", "#ffffff"]);
      curve([[25, 51.8], [35.5, 52.4], [46, 51.8]], "#ffe4ec", 2);
      for (let x = 27; x < 46; x += 3) dot(x, 50, "#fff0c0", 2);
    });
    part(() => { seg(30, 35, 27, 46.4, 1.9, 1.45, Sk); seg(41, 35, 44, 46.4, 1.9, 1.45, Sk); });
    part(() => {
      ell(35.5, 25, 8.7, 8.7, M(hairC, TX.wood(0, 1.1, 0.2)));
      poly([[28, 27], [43, 27], [42, 31], [40, 36.4], [37.6, 34.4], [35, 33], [33, 35], [31, 36.4], [29, 31]], M(hairC.slice(0, 5), TX.wood(0, 1.1, 0.22)));
      curve([[35.5, 16.6], [35, 20], [35.6, 24]], "#4a1c10", 2);
      curve([[30, 22], [31.6, 19.4], [34, 18]], "#f0b468", 2);
      curve([[29, 27], [30, 30], [31, 33.6]], "#c47c3c");
      curve([[41.6, 26], [40.6, 30], [39.4, 33.6]], "#985028");
    });
    part(() => { ell(40.6, 20, 2, 1.7, ["#c85878", "#ffb4c4", "#ffe8ee"]); dot(40.4, 19.8, "#ffe060", 2); });
  });
  // 翅の横幅を開き具合で縮めて貼る
  function flap(L, s, open) {
    const hinge = (35 + s * 2) * Z;
    for (let x = Math.max(2, Math.floor(hinge - 30 * Z)); x <= Math.min(S - 3, Math.ceil(hinge + 30 * Z)); x++) {
      const sx = Math.floor(hinge + (x + 0.5 - hinge) / open);
      if (sx < L.x0 || sx > L.x1) continue;
      const lift = Math.round((1 - open) * 8 * Z * cl((x - hinge) * s / (27 * Z), 0, 1));
      for (let y = L.y0; y <= L.y1; y++) {
        const v = L.d[y * S + sx];
        if (v) stamp(L, x, y - (y < 40 * Z ? lift : -lift), v);
      }
    }
  }
  function scene(f, ph) {
    const open = 0.74 + 0.26 * Math.cos(ph * 2);
    flap(left, -1, open);
    flap(right, 1, open);
    paste(person);
    // こぼれる鱗粉
    for (let i = 0; i < 14; i++) {
      const t = ((f + i * 19) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 35 + s * (10 + (i * 7) % 18) * open + Math.sin(t * 9 + i) * 2, y = 30 + t * 30 + (i % 4) * 2;
      if (y > 65) continue;
      fx(x, y, i % 3 ? "#8c9cf8" : "#d090f8", 2);
      fx(x, y, "#ffffff");
      if ((f + i) % 6 < 3) { fx(x + 1.1, y + 0.2, "#7c8cf4"); fx(x - 0.8, y + 0.2, "#7c8cf4"); fx(x, y - 0.9, "#b0c4ff"); fx(x, y + 1.2, "#b0c4ff"); }
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return butterfly_wings_back_hi;
},
function(){
const zipline_ride_hi = (() => {
  // ジップライン滑走　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const wood = ["#2c180c", "#4a2a18", "#6e4022", "#985c30", "#c4844a", "#e8b478"];
  const skin = ["#a45c48", "#d08868", "#f0b28c", "#ffd2aa", "#ffe8d0"];
  const redC = ["#5c0c20", "#8c1c30", "#d83844", "#ff7060", "#ffb0a0"];
  const orange = ["#7c3408", "#b85c10", "#e8881c", "#ffb038", "#ffd470", "#fff0b0"];
  const jeans = ["#101c40", "#1c2c60", "#2c4890", "#4c70bc", "#7c9cd8"];
  const grassC = ["#143c20", "#2c6a34", "#48943c", "#7cc04c", "#b8e470"];
  const metal = ["#242c4c", "#3c4466", "#606a94", "#98a4cc", "#d8e0f8", "#ffffff"];
  const posts = sprite(() => {
    for (const x of [11, 59]) {
      part(() => {
        ell(x, 60, 5.4, 2.6, M(grassC, TX.speck(0.76, 0.24)));
        for (let k = -4; k <= 4; k += 1.3) curve([[x + k, 60], [x + k * 1.15, 57.6 - (Math.round(k * 3) & 1)]], k < 0 ? "#7cc04c" : "#48943c");
      });
    }
    const bark = TX.wood(1.57, 1.0, 0.24);
    for (const p of [[8, 10, 50, 10, 25, 17], [58, 31, 29, 59, 42, 53]]) {
      part(() => {
        rr(p[0], p[1], 5.2, p[2], 1, M(wood, bark));
        seg(p[3], p[4], p[5], 59, 1.3, 1.3, M(wood.slice(0, 5), bark));
        ell(p[0] + 2.6, p[1] + 14, 1, 1.5, ["#2c180c", "#6e4022", "#985c30"]);
        for (let y = p[1] + 2; y < p[1] + 8; y += 1.6) line(p[0] + 0.2, y, p[0] + 5, y + 0.8, "#c8a878");
      });
    }
    part(() => {
      for (const p of [[7, 9], [57, 30]]) { rr(p[0], p[1], 7.2, 3.2, 1, redC); dot(p[0] + 1, p[1] + 1.4, "#fff0c0", 2); }
    });
  });
  const rope = x => 14 + (x - 8) * 22 / 54;
  const zip = sprite(() => {
    line(9, 13.4, 61, 35.4, "#f4e8c8", 2);
    line(9, 14.2, 61, 36.2, "#8c6c44");
    for (let x = 10; x < 61; x += 1.6) line(x, rope(x) - 0.6, x + 0.7, rope(x) + 0.2, "#c0a070");
  }, null);
  const Sk = M(skin, TX.noise(0.6, 0.06)), Jn = M(jeans, TX.weave(2, 0.12)), Og = M(orange, TX.weave(2, 0.08));
  function scene(f, ph) {
    const g = f < 36 ? Math.pow(f / 36, 1.6) : 1 - ease(36, 47, f);
    const fast = f > 10 && f < 36;
    const x = 20 + g * 26;
    const y = rope(x);
    const swing = fast ? 3 : Math.sin(ph * 4);
    const bx = x - swing, by = y + 17;
    paste(posts);
    const flag = Math.sin(ph * 4);
    part(() => {
      poly([[14, 9], [18.5, 9.4 + flag], [23.4, 11 + flag * 0.6], [18.5, 11.6 + flag], [14, 13.2]], ["#8c5c0c", "#c88c10", "#ffc828", "#fff08a"]);
    });
    paste(zip);
    part(() => path([[x, y + 3], [bx, by + 5]], 0.8, 0.8, metal.slice(1, 5)));
    part(() => {
      seg(bx + 1, by + 5, bx + 8, by + 6, 2.7, 2.3, Jn);
      seg(bx + 8, by + 6, bx + 11 - swing, by + 12, 2.3, 1.8, Jn);
    });
    part(() => {
      ell(bx + 12 - swing, by + 13, 3, 2.1, redC);
      line(bx + 9.6 - swing, by + 14.2, bx + 14.6 - swing, by + 14.2, "#fff4f0");
    });
    part(() => {
      seg(bx - 1, by - 2, bx, by + 4, 4.1, 4.3, Og);
      curve([[bx - 3, by - 2], [bx - 2, by + 2], [bx - 2.6, by + 5]], "#b85c10");
      rect(bx - 3.6, by + 4, 7.4, 1.4, metal.slice(0, 4));
    });
    part(() => { ell(bx, by + 8, 7.2, 2.1, M(wood, TX.wood(0, 1.2, 0.3))); });
    part(() => seg(bx - 3, by - 1, x - 3, y + 6, 1.85, 1.45, Sk));
    part(() => ell(bx - 1.5, by - 6, 6.3, 6.1, Sk));
    part(() => {
      ell(bx - 2, by - 11, 6.6, 3.5, ["#0c4430", "#1c6a44", "#2c9c5c", "#5cd07c", "#b0f4b8"]);
      rr(bx - 8, by - 10, 12.2, 1.6, 0.7, ["#0c4430", "#1c6a44", "#2c9c5c"]);
      for (const k of [-4.4, -2, 0.4]) line(bx + k, by - 13.4, bx + k + 0.8, by - 11, "#1c6a44");
    });
    if (fast) {
      part(() => {
        poly([[bx - 6, by - 7], [bx - 10, by - 9.4 + flag * 0.6], [bx - 12.6, by - 8.6 + flag], [bx - 9.6, by - 6.6], [bx - 12, by - 4.6 - flag * 0.6], [bx - 7, by - 3]], M(["#4a2410", "#8a4c28", "#c47c3c"], TX.wood(0.3, 1.2, 0.2)));
      });
    }
    for (const k of [-1, 3]) {
      ell(bx + k, by - 5, 1.15, 1.5, ["#140a18", "#251728", "#5a3c70"]);
      dot(bx + k - 0.7, by - 5.9, "#ffffff", 2);
    }
    curve([[bx - 0.2, by - 2.2], [bx + 1, by - 1.2], [bx + 2.6, by - 2.4]], "#8c2430", 2);
    ell(bx - 3.6, by - 3, 1.4, 0.9, ["#f08478", "#ff9c8c"]);
    part(() => {
      seg(bx + 5, by + 1, x + 7, y + 6, 1.85, 1.55, Sk);
      seg(x + 7, y + 6, x + 2, y + 4, 1.55, 1.85, Sk);
    });
    part(() => {
      rr(x - 2.2, y + 1, 5.4, 6.2, 1, redC);
      line(x - 1.4, y + 3, x + 2.4, y + 3, "#8c1c30"); line(x - 1.4, y + 5, x + 2.4, y + 5, "#8c1c30");
    });
    part(() => {
      ell(x, y, 3.7, 3.7, metal);
      for (let k = 0; k < 3; k++) {
        const a = g * 40 + k * 2.094;
        line(x, y, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, "#3c4466", 2);
      }
      ell(x, y, 1.1, 1.1, ["#181c34", "#606a94"]);
      dot(x - 2, y - 2, "#ffffff", 2);
    });
    if (fast) {
      for (let i = 0; i < 7; i++) {
        const s = (f * 3 + i * 5) % 14;
        const sx = x - 9 - s, sy = y + 4 + i * 4.6;
        for (let k = 0; k < 8; k += 0.45) {
          const px2 = sx - k, py = sy - k * 0.4;
          if (px2 > 14 && py < 64) fx(px2, py, k < 2.5 ? "#5c84cc" : k < 5 ? "#8cb0e8" : "#b8d0f4", k < 4 && i % 2 === 0 ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return zipline_ride_hi;
},
function(){
const towel_warmer_hi = (() => {
  // タオルウォーマー　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const white = ["#6c7898", "#8894b4", "#b4bed6", "#dae0ee", "#f2f5fc", "#ffffff"];
  const pink = ["#8c3050", "#c85878", "#ec84a0", "#ffb4c4", "#ffdce4", "#ffffff"];
  const blue = ["#245480", "#3c80b8", "#60a8dc", "#98d0f4", "#d0eeff", "#ffffff"];
  const cream = ["#8c6434", "#c89c54", "#e8c27c", "#fce0a4", "#fff4d4", "#ffffff"];
  const terry = (u, v, x, y) => (h2(x, y) - 0.5) * 0.34 + (vn(u * 1.3, v * 1.3) - 0.5) * 0.2;
  const enamel = M(white, TX.brush(0.06));
  // 巻いたタオル：パイル地と渦巻き
  function towel(x, y, c) {
    part(() => {
      ell(x, y, 5.8, 5.5, M(c, terry));
      const pts = [];
      for (let k = 0; k <= 34; k++) {
        const a = k * 0.34, r = 0.4 + k * 0.125;
        pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.96]);
      }
      curve(pts, c[1], 2);
      curve(pts.slice(6).map(p => [p[0] - 0.5, p[1] - 0.5]), c[4]);
      curve([[x - 4.6, y + 2.6], [x - 1, y + 4.8], [x + 3, y + 4.2]], c[1]);
    }, "#3c2c44");
  }
  const box = sprite(() => {
    part(() => {
      rr(12, 17, 42.4, 44.4, 4, enamel);
      line(16, 18.2, 50, 18.2, "#ffffff", 2);
    });
    for (const x of [16, 45]) part(() => rr(x, 61, 6, 3, 1, ["#181a2c", "#2c3048", "#474e70", "#727ca0"]));
    rr(14, 19, 38.4, 5.4, 1, M(white.slice(1), TX.brush(0.2)));
    rr(17, 19.8, 10, 3.6, 0.5, ["#0c1c24", "#1c3c48", "#2c5c68"]);
    ell(41, 21.6, 2, 2, ["#5c6488", "#8894b4", "#dae0ee"]);
    line(40.4, 21.6, 41.6, 20.6, "#2c3048");
    // 庫内
    rect(15.6, 25.6, 35, 31.8, M(["#3c2c44", "#5c4660", "#7c5c74", "#9c7c90"], TX.brush(0.12)));
    rect(17, 27, 32, 29, M(["#5c4660", "#7c5c74", "#9c7c90"], TX.noise(0.4, 0.3)));
    line(15.6, 25.8, 50, 25.8, "#2c1c34", 2);
    for (const y of [40.8, 56]) {
      line(16, y, 50, y, "#e4eaf8", 2); line(16, y + 0.9, 50, y + 0.9, "#606a94");
      for (let x = 18; x < 49; x += 2.4) dot(x, y, "#8894b4");
    }
    towel(23, 35, pink); towel(35, 35, cream); towel(44, 36, blue);
    towel(22, 50, blue); towel(33, 50, pink); towel(44, 50, cream);
  });
  const glassR = ramp(["#7cc0e4", "#a8dcf4", "#d0f0ff", "#ffffff"]);
  function scene(f, ph) {
    const open = ease(6, 18, f) - ease(34, 46, f);
    paste(box);
    part(() => ell(47, 21.6, 2, 2, f % 24 < 12 ? ["#c85a14", "#ff8c28", "#ffd080"] : ["#7c3408", "#c85a14", "#e88838"]));
    const on1 = f % 16 < 8;
    line(18.4, 21.6, 21.4, 21.6, "#60f0b0", 2); line(22.6, 21.6, on1 ? 25.6 : 24, 21.6, "#60f0b0", 2);
    const w = 36 - open * 31;
    const skew = open * 4;
    part(() => {
      const q = [[15, 25], [15 + w, 25 - skew], [15 + w, 58 + skew], [15, 58]];
      if (open < 0.02) {
        const fr = M(white.slice(1), TX.brush(0.2));
        rect(15, 25, 36.4, 2.2, fr); rect(15, 56, 36.4, 2.2, fr); rect(15, 25, 2.2, 33.2, fr); rect(49.2, 25, 2.2, 33.2, fr);
      } else {
        // 透けるガラス：斜めの照りと粗い網点だけを重ねる
        poly(q, (l, u, v, x, y) => {
          const k = ((((u - 15) / w * 14 + v) % 17) + 17) % 17;
          if (k < 1.6) return pick(glassR, (x + y) & 1 ? 0.95 : 0.7, x, y);
          return (x & 3) === (y & 3) && (x & 1) === 0 ? glassR[8] : 0;
        });
        for (let i = 0; i < 4; i++) {
          line(q[i][0], q[i][1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], "#ffffff", 2);
        }
        line(q[0][0] + 1, q[0][1] + 1.2, q[1][0] - 0.6, q[1][1] + 1.2, "#8894b4");
        line(q[3][0] + 1, q[3][1] - 0.8, q[2][0] - 0.6, q[2][1] - 0.8, "#8894b4");
      }
      const hx = 15 + w - 3.4;
      rr(hx, 36, 2.4, 12.4, 1, ["#2c3048", "#606a94", "#c0c8e0", "#ffffff"]);
    }, "#606a94");
    if (open < 0.3) {
      line(18, 40, 27, 28, "#ffffff", 2); line(20, 41.6, 29, 29.6, "#d8f4ff"); line(22.4, 42.4, 27, 36, "#d8f4ff");
      line(38, 54, 46, 43, "#d8f4ff", 2); line(41, 54.6, 47, 46, "#d8f4ff");
    }
    if (open > 0.3) {
      for (let i = 0; i < 6; i++) {
        const t = ((f * 2 + i * 8) % 48) / 48;
        const x = 24 + i * 5.5 + Math.sin(t * 6 + i) * 3, y = 32 - t * 22;
        const r = (1 + Math.sin(t * Math.PI) * 2.7) * open;
        puff(x, y, r, "#ffffff", "#b8c4e4", cl(t - 0.35, 0, 0.6));
        puff(x + r * 0.7, y + r * 0.3, r * 0.6, "#ffffff", "#a8b4d8", cl(t - 0.2, 0, 0.7));
      }
    } else {
      steam(26, 14, f, 4, 7); steam(40, 14, f, 16, 7);
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return towel_warmer_hi;
},
function(){
const mead_horn_hi = (() => {
  // 角杯のはちみつ酒　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const horn = ["#24100a", "#4a2814", "#76441e", "#a86c30", "#d09c54", "#f0d09c", "#fff0cc"];
  const silver = ["#363c64", "#58608c", "#8c96b8", "#c0cadf", "#eef4ff", "#ffffff"];
  const mead = ["#7c3c04", "#b86a08", "#e8980c", "#ffc420", "#ffe25c", "#fff8b0"];
  const foam = ["#c89438", "#e0b860", "#f8dc90", "#fff0c4", "#ffffff"];
  const P0 = [23, 24], P1 = [24, 50], P2 = [44, 62], P3 = [61, 43];
  const bez = t => {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]);
  };
  const rad = t => 13.5 * (1 - t) + 1.2;
  const hr = ramp(horn), sr = ramp(silver);
  const samples = [];
  for (let i = 0; i <= 64; i++) { const p = bez(i / 64); samples.push([p[0], p[1], rad(i / 64), i / 64]); }
  const vessel = sprite(() => {
    // 台座
    part(() => {
      const m = M(silver, TX.brush(0.2));
      path([[19, 56], [28, 46]], 2.1, 2.1, m);
      path([[36, 57], [28, 46]], 2.1, 2.1, m);
      ell(19, 59, 4.2, 2.5, m); ell(37, 60, 4.2, 2.5, m);
    });
    part(() => {
      scan(8, 8, 66, 66, (u, v, x, y) => {
        let best = 0, s = null, cross = 0;
        for (let i = 0; i < samples.length; i++) {
          const q = samples[i], dx = u - q[0], dy = v - q[1];
          const k = 1 - (dx * dx + dy * dy) / (q[2] * q[2]);
          if (k > best) { best = k; s = q; }
        }
        if (!s) return 0;
        const i = Math.round(s[3] * 64), a = samples[Math.max(0, i - 1)], b = samples[Math.min(64, i + 1)];
        const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
        cross = ((u - s[0]) * -ty + (v - s[1]) * tx) / L / s[2];
        const t = s[3];
        const n = lit((u - s[0]) / s[2] * 0.95, (v - s[1]) / s[2] * 0.95, Math.sqrt(best));
        // 銀の飾り帯
        for (const bd of [[0.2, 0.28], [0.55, 0.62]]) {
          if (t >= bd[0] && t <= bd[1]) {
            const e = Math.min(t - bd[0], bd[1] - t);
            if (e < 0.008) return sr[1];
            const rope = Math.sin((t * 90 + cross * 5));
            return pick(sr, n + (e > 0.022 ? (rope > 0.4 ? 0.14 : rope < -0.6 ? -0.2 : 0) : 0.14), x, y);
          }
          if (t > bd[0] - 0.012 && t < bd[1] + 0.012) return hr[0];
        }
        // 角の成長線と縞
        let l = n * 0.95 + (vn(cross * 5.5, t * 9) - 0.5) * 0.42 + (vn(u * 0.8, v * 0.8) - 0.5) * 0.12;
        if (((t * 34 + vn(cross * 2, 3) * 1.4) % 1) < 0.18) l -= 0.14;
        l -= cl((t - 0.66) * 1.4, 0, 0.3);
        return pick(hr, l, x, y);
      });
      for (const t of [0.24, 0.585]) {
        const p = bez(t);
        part(() => { ell(p[0], p[1], 1.9, 1.9, ["#0c6080", "#30c8e0", "#c8f8ff", "#ffffff"]); }, "#363c64");
      }
      for (const t of [0.38, 0.43, 0.72]) {
        const p = bez(t);
        curve([[p[0] - 2.6, p[1] + 1.4], [p[0], p[1] - 0.8], [p[0] + 1.8, p[1] - 2.8]], "#f0d09c");
      }
    });
    const e = bez(1);
    part(() => { ell(e[0], e[1], 3.1, 3.1, silver); dot(e[0] - 1.4, e[1] - 1.4, "#ffffff", 2); });
    part(() => {
      ell(23, 22, 17.2, 7.7, M(silver, TX.brush(0.16)));
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * 6.283;
        dot(23 + Math.cos(a) * 15.6, 22 + Math.sin(a) * 6.4, Math.sin(a) > 0 ? "#58608c" : "#ffffff", 2);
      }
      curve([[8, 25.4], [14, 28.4], [23, 29.4], [32, 28.4], [38, 25.4]], "#eef4ff");
    });
    ell(23, 21.2, 14.2, 5.2, M(mead, TX.noise(0.6, 0.3)));
  });
  const bub = [[13, 20, 3.6], [19, 16, 5], [27, 17, 4.6], [33, 20, 3.4], [23, 20, 4.4], [17, 21, 3.2], [29, 21, 3.2]];
  const Fm = M(foam, TX.speck(0.88, 0.2)), Md = M(mead);
  function scene(f, ph) {
    paste(vessel);
    bub.forEach((b, i) => {
      const s = Math.sin(ph * 3 + i * 2) * 0.6;
      part(() => {
        ell(b[0], b[1] - s, b[2] + s * 0.4, b[2] * 0.85 + s * 0.4, Fm);
        for (let k = 0; k < 4; k++) {
          const x = b[0] + (h2(i, k) - 0.5) * b[2] * 1.3, y = b[1] - s + (h2(k, i + 5) - 0.4) * b[2] * 0.8;
          dot(x, y, "#e0b860", 2); dot(x - 0.3, y - 0.3, "#ffffff");
        }
      }, "#c8902c");
    });
    const t = f % 48;
    const len = 4 + ease(0, 30, t) * 12 - ease(40, 47, t) * 12;
    part(() => {
      seg(11, 23, 10, 23 + len, 2.7, 1.8, Fm);
      ell(10, 24 + len, 2.5, 2.9, Fm);
      dot(9, 23 + len, "#ffffff", 2);
    }, "#a86c1c");
    const d = (f + 20) % 24;
    const dy = 31 + d * d * 0.055;
    part(() => {
      ell(36, dy, 2.1, 2.5, Md);
      seg(36, dy - 3.6, 36, dy - 1.4, 0.4, 1.2, Md);
      dot(34.8, dy - 1, "#ffffff", 2);
    }, "#7c3c04");
    // 杯の中で昇る気泡と照り
    for (let k = 0; k < 3; k++) {
      const q = (f + k * 16) % 48;
      fx(36 - k * 1.6, 23.8 - q * 0.05, "#fff8b0", 2);
    }
    [[8, 10], [39, 9], [51, 24]].forEach((p, i) => {
      const s = (f + i * 8) % 24;
      if (s < 10) spark(p[0], p[1], s < 3 || s > 6 ? 1.4 : 2.4, "#ffcc30");
    });
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return mead_horn_hi;
},
function(){
const paper_cutting_red_hi = (() => {
  // 赤い切り紙細工　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const red = ramp(["#420410", "#6e0a1c", "#9c1024", "#c81a2c", "#e83438", "#ff6a5c", "#ffac94"]);
  const light = ramp(["#f0b860", "#ffd878", "#ffe8a0", "#fff4c8", "#fffbe8", "#ffffff"]);
  function fish(u, v) {
    const bend = v - u * u * 0.012;
    if ((u * u) / 56 + (bend * bend) / 18 <= 1) {
      if (Math.hypot(u - 4, bend + 0.5) < 1.35) return Math.hypot(u - 4, bend + 0.5) < 0.5 ? 1 : 0;
      if (Math.abs(u - 1.6 + bend * bend * 0.14) < 0.45 && Math.abs(bend) < 3.2) return 0;
      // うろこの切り抜き
      if (u < 0.4 && u > -5.6 && Math.abs(bend) < 3) {
        const row = Math.floor((bend + 3) / 1.5);
        const cu = ((u + (row & 1) * 1.1) % 2.2 + 2.2) % 2.2 - 1.1, cv = (bend + 3) - row * 1.5 - 0.75;
        const d = Math.hypot(cu, cv);
        if (cu > 0 && d > 0.6 && d < 1.05) return 0;
      }
      return 1;
    }
    if (u < -5 && u > -12.5 && Math.abs(bend) < (-u - 5) * 0.75 + 0.6) {
      if (u < -9.5 && Math.abs(bend) < (-u - 9.5) * 0.9) return 0;
      return u < -8 && Math.abs(Math.abs(bend) - (-u - 6.6) * 0.62) < 0.3 ? 0 : 1;
    }
    if (u > -3 && u < 2 && Math.abs(bend) > 3.6 && Math.abs(bend) < 6.2 - (u + 3) * 0.5) return ((u + 3) % 1.6) < 0.45 ? 0 : 1;
    return 0;
  }
  function flower(u, v, size) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    const edge = size * (0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.5));
    if (r > edge) return 0;
    if (r < 0.8) return 1;
    if (r > 1.6 && r < 2.7) return 0;
    if (r > 3.5 && r < edge - 1.2 && (Math.abs(Math.sin(a * 2.5)) < 0.2 || Math.abs(Math.sin(a * 2.5 + 0.5)) < 0.09 || Math.abs(Math.sin(a * 2.5 - 0.5)) < 0.09)) return 0;
    return 1;
  }
  // 紙は回転前の座標で一度だけ判定して持つ（0=外 1=紙 2=透かし）
  const G = 260, cut = new Uint8Array(G * G);
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      const u = i / 4 - 32.4, v = j / 4 - 32.4;
      const r = Math.hypot(u, v), a = Math.atan2(v, u);
      if (r > 27.4 + 2.2 * Math.abs(Math.cos(a * 8))) continue;
      let paper = false;
      if (r > 23) {
        paper = true;
        const k = ((a / 6.2832 * 16 + 0.5) % 1 + 1) % 1;
        const du = (k - 0.5) * r * 0.39, d = Math.hypot(du, r - 25.8);
        if (d < 1.7 && d > 0.6) paper = false;
        const k2 = ((a / 6.2832 * 16) % 1 + 1) % 1;
        if (Math.hypot((k2 - 0.5) * r * 0.39, r - 24.8) < 0.7) paper = false;
        if (Math.abs(r - (28.2 + 1.4 * Math.abs(Math.cos(a * 8)))) < 0.25) paper = false;
      } else {
        if (fish(u - 2, -v - 16) || fish(-u - 2, v - 16)) paper = true;
        if (flower(u - 17, v, 6.6) || flower(u + 17, v, 6.6) || flower(u, v, 7.8)) paper = true;
        for (let n = 0; n < 4; n++) {
          const q = n * Math.PI / 2 + Math.PI / 4;
          const lu = u * Math.cos(q) + v * Math.sin(q), lv = -u * Math.sin(q) + v * Math.cos(q);
          if (Math.abs(lv) < 0.65 && lu > 7 && lu < 24) paper = true;
          for (const s of [10.4, 13.6]) {
            const du = lu - s - Math.abs(lv) * 0.7;
            if (Math.abs(lv) < 2.6 && Math.abs(du) < 0.75 - Math.abs(lv) * 0.1) paper = true;
          }
          if ((lu - 18) * (lu - 18) + lv * lv < 6.4) paper = lu < 16.8 || Math.abs(lv) > 0.5;
        }
        if (r > 22.2) paper = true;
      }
      cut[j * G + i] = paper ? 1 : 2;
    }
  }
  function scene(f, ph) {
    const open = 0.93 + 0.07 * Math.sin(ph);
    const rot = Math.sin(ph) * 0.07;
    const C = Math.cos(rot), Sn = Math.sin(rot);
    const beam = ((f * 2) % 96) - 20;
    scan(4, 4, 67, 67, (x0, y0, x, y) => {
      const dx = (x0 - 35) / open, dy = (y0 - 35) / open;
      const u = dx * C + dy * Sn, v = -dx * Sn + dy * C;
      const i = Math.round((u + 32.4) * 4), j = Math.round((v + 32.4) * 4);
      if (i < 0 || j < 0 || i >= G || j >= G) return 0;
      const c = cut[j * G + i];
      if (!c) return 0;
      const glow = Math.abs(x0 + y0 * 0.5 - 17 - beam);
      if (c === 1) {
        // 和紙の繊維と切り口の厚み
        let l = 0.6 - (dx + dy) / 130 + (vn(u * 1.9, v * 0.6) - 0.5) * 0.16 + (vn(u * 0.5, v * 2.1) - 0.5) * 0.1 + (glow < 3 ? 0.26 : glow < 5 ? 0.12 : 0);
        const up = cut[(j - 3) * G + i - 3], dn = cut[(j + 3) * G + i + 3];
        if (up !== 1) l += 0.2;
        else if (dn !== 1) l -= 0.24;
        return pick(red, l, x, y);
      }
      const r = Math.hypot(u, v);
      const shade = cut[(j - 3) * G + i - 3] === 1 ? 0.22 : 0;
      return pick(light, (glow < 4 ? 1 : glow < 9 ? 0.82 : r < 14 ? 0.42 : 0.62) - shade, x, y);
    });
    const s = f % 24;
    if (s < 10) spark(60, 10, s < 3 || s > 6 ? 1.4 : 2.4, "#ffcc30");
    else if (s > 12 && s < 22) spark(9, 60, s < 15 || s > 18 ? 1.4 : 2.4, "#ffcc30");
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return paper_cutting_red_hi;
},
function(){
const petanque_balls_hi = (() => {
  // ペタンク　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const steel = ramp(["#1a1e34", "#2e3450", "#56607e", "#8a94b0", "#c2cbdd", "#eef3fc", "#ffffff"]);
  const sand = ["#7c5428", "#a87a3c", "#c4964e", "#dab066", "#ecca86", "#fbe4ac", "#fff4d0"];
  const sandTx = (u, v, x, y) => (h2(x, y) > 0.86 ? 0.2 : h2(x, y) < 0.14 ? -0.2 : 0) + (vn(u * 0.55, v * 0.8) - 0.5) * 0.24;
  const ground = sprite(() => {
    part(() => {
      ell(35, 48, 29.2, 15.2, M(sand.slice(0, 6), sandTx));
      ell(34, 45, 25, 11, M(sand.slice(2), sandTx));
      // 砂の筋と小石
      for (let k = 0; k < 7; k++) {
        const x = 14 + h2(k, 31) * 36, y = 39 + h2(k, 32) * 18;
        curve([[x, y], [x + 3, y - 0.8], [x + 6.4, y - 0.4]], "#c4964e");
        curve([[x, y + 0.6], [x + 3, y - 0.2], [x + 6.4, y + 0.2]], "#fbe4ac");
      }
      for (let k = 0; k < 24; k++) {
        const x = 11 + h2(k, 41) * 48, y = 38 + h2(k, 42) * 21;
        ell(x, y, 0.5 + h2(k, 43) * 0.7, 0.4 + h2(k, 43) * 0.45, ["#7c5428", "#b4863f", "#ecca86", "#fff4d0"]);
      }
    });
  });
  function shadow(x, y, rx) {
    scan(x - rx, y - 3.2, x + rx, y + 3.2, (u, v, px2, py) => {
      const d = Math.hypot((u - x) / rx, (v - y) / 3.1);
      return d > 1 ? 0 : d < 0.66 || (px2 + py) & 1 ? shadeC[d < 0.66 ? 0 : 1] : 0;
    });
  }
  const shadeC = [hex("#8a6030"), hex("#a87a3c")];
  // 磨かれた鋼の球：空と砂の映り込み、刻み模様
  function ball(x, y, r, a) {
    on(() => shadow(x + 2.6, y + r - 1.4, r + 0.6));
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      scan(x - r, y - r, x + r, y + r, (u, v, px2, py) => {
        const nx = (u - x) / r, ny = (v - y) / r, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const nz = Math.sqrt(1 - d);
        let l = lit(nx, ny, nz) * 0.86;
        if (ny > 0.32 && d > 0.55) l += 0.2 * (ny - 0.32);
        l += Math.abs(ny + nx * 0.18 - 0.12) < 0.07 ? -0.14 : 0;
        const rx = (u - x) * c + (v - y) * s, ry = -(u - x) * s + (v - y) * c;
        for (const off of [-2.3, 2.3]) {
          const g = ry - off - Math.sin(a * 1.3) * Math.sqrt(Math.max(0, r * r - rx * rx)) * 0.3;
          if (d < 0.78 && g > -0.42 && g < 0.42) l = g < 0 ? l - 0.3 : l + 0.2;
        }
        return pick(steel, l, px2, py);
      });
      ell(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.19, ["#d8e4fc", "#ffffff", "#ffffff"]);
      dot(x - r * 0.08, y - r * 0.62, "#ffffff", 2);
    });
  }
  function scene(f, ph) {
    paste(ground);
    const go = f < 18 ? 1 - Math.pow(1 - f / 18, 1.8) : f < 30 ? 1 : 1 - ease(30, 47, f);
    const push = ease(18, 24, f) - ease(32, 46, f);
    const mx = 15 + go * 14.5, my = 52 - go * 4;
    ball(47, 31, 8.5, -0.5);
    ball(43 + push * 6, 46 - push * 1.5, 10.5, 0.7 + push * 1.4);
    on(() => shadow(59, 56.6, 3.8));
    part(() => {
      ell(57.5, 54, 3.9, 3.9, M(["#6c3c04", "#9a5c08", "#d89410", "#ffc820", "#ffe860", "#fffbd0"], TX.noise(1.4, 0.18)));
      dot(55.8, 52.2, "#ffffff", 2);
    });
    ball(mx, my, 10.5, mx / 4.5);
    if (f > 2 && f < 16) {
      for (let i = 0; i < 6; i++) {
        const x = mx - 11.6 - i * 1.5 - (f % 3), y = my + 6 + (i % 3) * 2.2;
        if (x > 4) puff(x, y, 0.9 - i * 0.07, "#fbe4ac", "#c4964e", i * 0.1);
      }
    }
    if (f >= 18 && f < 25) {
      const x = 37, y = 43, k = f - 18;
      spark(x, y, k < 3 ? 4 : 2.4, "#ffd020");
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (let j = 0; j < 4; j++) {
          const q = 3 + k + j * 0.5;
          fx(x + d[0] * q, y + d[1] * q, j < 2 ? "#ffffff" : "#e8841c", 2);
        }
      }
    }
    if (f % 24 >= 8 && f % 24 < 14) spark(43, 27, 2.2, "#d8ecff");
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return petanque_balls_hi;
},
function(){
const kodama_hi = (() => {
  // こだまの木霊　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const spirit = ["#4c8c84", "#7cbcaa", "#a8dcc4", "#cff0da", "#ecfdee", "#ffffff"];
  const barkC = ["#20140c", "#3a2418", "#5c3a22", "#825430", "#a8743e", "#cc9c60"];
  const mossC = ["#0f3020", "#1f5a30", "#348040", "#58a844", "#94d058", "#c8ec7c", "#f0ffb4"];
  const mossTx = (u, v, x, y) => (h2(x, y) - 0.5) * 0.46 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.3;
  const moss = M(mossC, mossTx);
  const glow = M(spirit, TX.noise(0.45, 0.16));
  const branch = sprite(() => {
    part(() => {
      const bark = M(barkC, TX.wood(1.48, 0.8, 0.26));
      path([[10, 58], [23, 55], [44, 57], [59, 51]], 4.5, 2.7, bark);
      path([[46, 57], [55, 62], [61, 62]], 2.1, 1.2, bark);
      path([[16, 56], [12, 48]], 1.9, 1, bark);
      for (const s of [[12, 59, 20, 57], [36, 59, 44, 60], [52, 55, 58, 53], [24, 58, 30, 58.4]]) {
        curve([[s[0], s[1]], [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2 + 0.6], [s[2], s[3]]], "#20140c", 2);
      }
      ell(41, 58.4, 1.8, 1.2, ["#20140c", "#3a2418", "#825430"]);
    });
    for (const m of [[13, 54, 4.6, 2.7], [21, 52, 6.2, 3.1], [47, 53, 7.2, 3.1], [55, 50, 4.2, 2.3], [32, 55, 8.2, 2.7]]) {
      part(() => {
        ell(m[0], m[1], m[2], m[3], moss);
        for (let k = 0; k < m[2] * 2; k++) {
          const x = m[0] - m[2] * 0.8 + k * 0.8, y = m[1] - m[3] * Math.sqrt(Math.max(0, 1 - Math.pow((x - m[0]) / m[2], 2))) * 0.9;
          line(x, y, x + (k % 3 - 1) * 0.4, y - 0.8 - (k & 1) * 0.5, k % 2 ? "#c8ec7c" : "#58a844");
        }
      }, "#173a24");
    }
    for (const l of [[11, 46, -1], [59, 46, 1]]) {
      part(() => {
        ell(l[0], l[1], 3.5, 2.3, moss);
        line(l[0] - l[2] * 2.6, l[1] + 0.8, l[0] + l[2] * 2.4, l[1] - 0.6, "#c8ec7c");
      });
    }
  });
  const body = sprite(() => {
    part(() => { poly([[29, 37], [40, 37], [43.4, 52], [25.6, 52]], (l, u, v, x, y) => glow(0.78 - (u - 34.5) / 24 - (v - 40) / 60 - (v < 40 ? 0.22 : 0), u, v, x, y)); }, "#2c5c58");
    part(() => { seg(29, 40, 24, 49, 2.5, 2, glow); seg(40, 40, 45, 49, 2.5, 2, glow); }, "#3c7c70");
  });
  // 頭は傾き0で描いて、回して重ねる
  const px0 = 34.5, py0 = 38;
  const head = sprite(() => {
    const sk = ramp(spirit);
    part(() => {
      scan(18, 8, 51, 38, (u, v, x, y) => {
        const nx = (u - px0) / 15.5, ny = (v - 24) / (v < 24 ? 15 : 13.5), d = nx * nx + ny * ny;
        if (d > 1) return 0;
        let l = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.7 + 0.34;
        if (d > 0.8 && nx > 0.2) l += 0.24;
        if (d > 0.93 && nx < 0) l -= 0.08;
        l += (vn(u * 0.4, v * 0.4) - 0.5) * 0.14 + (vn(u * 1.3, v * 1.3) - 0.5) * 0.07;
        return pick(sk, l, x, y);
      });
      ell(27, 16, 3.4, 2.2, ["#ecfdee", "#ffffff", "#ffffff"]);
      for (const c of [[25, 29], [43, 30]]) ell(c[0], c[1], 2.4, 1.3, ["#a8dcc4", "#c4ecc8", "#dcf8d0"]);
    }, "#2c5c58");
    for (const e of [[28.5, 24, 2.9, 3.7], [40, 25.5, 2.4, 3.1]]) {
      ell(e[0], e[1], e[2], e[3], ["#0c2024", "#1c3c40", "#3c7470"]);
      dot(e[0] - 1.3, e[1] - 2, "#c8fff0", 3); dot(e[0] + 0.6, e[1] + 1.2, "#7cbcaa");
    }
    part(() => {
      line(35.5, 11, 39.5, 8.5, "#348040", 2);
      ell(39.6, 8.4, 3.7, 2.3, moss);
      line(37, 9.8, 42.4, 7, "#c8ec7c");
    });
  });
  function scene(f, ph) {
    paste(branch);
    paste(body);
    const kick = Math.sin(ph * 2);
    part(() => {
      seg(31, 51, 29 - kick, 61, 2.7, 2.2, glow);
      seg(39, 51, 41 + kick, 61, 2.7, 2.2, glow);
    }, "#2c5c58");
    const tilt = 0.42 * Math.sin(ph) + (f >= 30 && f < 40 ? (f % 2 ? 0.12 : -0.12) : 0);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    spin(head, tilt, px0, py0);
    const m = [px0 + 0.5 * c + 6 * s, py0 + 0.5 * s - 6 * c];
    ell(m[0], m[1], 1.9, f >= 30 && f < 40 ? 2.3 : 1.45, ["#0c2024", "#1c3c40", "#3c7470"]);
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = (i % 2 ? 51 : 14) + Math.sin(i * 2.3 + t * 5) * 5 + (i % 3) * 2, y = 9 + (i % 4) * 3 + t * 34;
      puff(x, y, 1.1, "#fff6a0", "#e8c830", cl(t - 0.6, 0, 0.6));
      if (t < 0.75 && (f + i) % 8 < 5) {
        for (const d of [[-1.7, 0], [1.7, 0], [0, -1.7], [0, 1.7]]) fx(x + d[0], y + d[1], "#8cd870", 2);
        fx(x - 0.4, y - 0.4, "#ffffff", 2);
      }
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return kodama_hi;
},
function(){
const kebaya_hi = (() => {
  // ケバヤ衣装　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const pinkC = ["#8c3c60", "#c86c8c", "#e890a8", "#f8b4c4", "#ffd4dc", "#fff0f2", "#ffffff"];
  const batik = ["#2a120a", "#3c1c10", "#5c2e14", "#80451c", "#a86428", "#d09850", "#e8c078", "#f8e4b0"];
  const skin = ["#8c5034", "#b87450", "#d8966c", "#f0b890", "#ffd8b8"];
  const br = batik.map(hex);
  const sheer = TX.weave(2, 0.07);
  const lace = M(pinkC, (u, v, x, y) => sheer(u, v, x, y) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.2);
  const stand = sprite(() => {
    part(() => {
      const w = M(["#5c3818", "#8a5a30", "#b8844c", "#e0b070", "#f8d8a0"], TX.wood(1.57, 1.1, 0.22));
      rr(32, 7, 7.2, 9.4, 1, w);
      ell(35.5, 7, 4.6, 2.1, w);
      curve([[33, 7], [35.5, 6], [38, 7]], "#f8d8a0");
    });
  });
  // 蝋染めの模様を一画素ずつ判定し、裾の揺れに合わせて描く
  function sarong(sway) {
    part(() => {
      scan(20, 38, 51, 63.6, (u0, v, x, y) => {
        const t = (v - 38) / 25.6, off = sway * t * t;
        const half = 11.4 + 3 * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2) - t * 2.4;
        const u = u0 - 35 - off, w = v - 38;
        if (t > 1 || Math.abs(u) > half) return 0;
        const q = u / half;
        let l = 3 + (q < -0.45 ? 1 : q > 0.5 ? -1 : 0);
        const fold = Math.sin(q * 7.4 + t * 1.6);
        const d = ((u + w) % 8 + 8) % 8, e = ((u - w) % 8 + 8) % 8;
        const du = ((u % 8) + 8) % 8 - 4, dw = ((w % 8) + 8) % 8 - 4;
        let idx = l;
        if (d < 0.8 || e < 0.8) idx = 6;
        else if (d < 1.5 || e < 1.5) idx = 1;
        else {
          const rad = Math.hypot(du, dw), pet = Math.abs(Math.cos(Math.atan2(dw, du) * 2));
          if (rad < 0.7) idx = 7;
          else if (rad < 0.8 + pet * 1.5) idx = rad > pet * 1.5 + 0.2 ? 6 : 5;
          else if (h2(Math.floor(u * 1.6) + 40, Math.floor(w * 1.6)) > 0.9) idx = 5;
        }
        if (w > 20.6) {
          const tri = Math.abs(((u % 3.2) + 3.2) % 3.2 - 1.6);
          idx = w < 21.6 ? 7 : w > 24.6 ? 2 : tri < (w - 21.6) * 0.6 ? 6 : 1;
        }
        const k = idx + (fold > 0.7 ? 1 : fold < -0.75 ? -1 : 0) + ((x + y) % 2 && h2(x, y) > 0.7 ? -1 : 0);
        return br[k < 0 ? 0 : k > 7 ? 7 : k];
      });
      const at = k => [39 + sway * k * k, 41 + k * 22.4];
      curve([at(0), at(0.25), at(0.5), at(0.75), at(1)], "#2a120a", 2);
      curve([at(0), at(0.25), at(0.5), at(0.75), at(1)].map(p => [p[0] + 1.1, p[1]]), "#e8c078");
    });
  }
  function scene(f, ph) {
    const sway = Math.sin(ph * 2) * 2.4;
    const s = sway * 0.4;
    paste(stand);
    sarong(sway);
    for (const side of [-1, 1]) {
      part(() => {
        const X = v => 35.5 + side * v;
        path([[X(11.5), 18], [X(20.5), 28], [X(25.5) + s, 42]], 5.3, 3.5, lace);
        curve([[X(12), 21], [X(18), 29], [X(22.6) + s, 39]], "#c86c8c");
        curve([[X(14.4), 16.4], [X(23), 26], [X(28) + s, 40]], "#fff0f2");
      });
    }
    part(() => {
      const o = sway * 0.4;
      poly([[29, 13], [42, 13], [50, 17], [47, 28], [44, 34], [49.4 + o, 49], [40, 45], [35.5, 50.6], [31, 45], [21.6 + o, 49], [27, 34], [24, 28], [21, 17]], (l, u, v, x, y) => {
        const waist = Math.abs(u - 35.5) - (v < 34 ? 11 - (v - 17) * 0.14 : 7);
        const fold = v > 34 ? Math.sin((u - 35.5 - o * (v - 34) / 15) / (v - 24) * 17) * 0.12 : 0;
        return lace(0.68 - (u - 35.5) / 46 - (waist > -1.6 ? 0.16 : 0) + fold, u, v, x, y);
      });
      for (const side of [-1, 1]) curve([[35.5 + side * 10.5, 18], [35.5 + side * 8, 27], [35.5 + side * 7.6, 34], [35.5 + side * 11 + o, 46]], "#d8708c");
    });
    poly([[30, 13], [41, 13], [35.5, 28]], M(["#c88868", "#e8b088", "#f8c8a0", "#ffe0c4"]));
    poly([[31, 20], [40, 20], [35.5, 29.4]], M(["#7c1c40", "#b02c58", "#d44878", "#f07098"], TX.weave(2, 0.16)));
    for (let x = 32; x < 40; x += 1.6) dot(x, 20.4, "#ffe060");
    for (const side of [-1, 1]) {
      const X = v => 35.5 + side * v;
      curve([[X(6.5), 13], [X(3.4), 22], [X(0.4), 30]], "#fff4f4", 2);
      curve([[X(7.6), 13.6], [X(4.4), 22.6], [X(1.4), 30.6]], "#d8708c");
      // 透かし模様の縁飾り
      for (let k = 0.08; k < 1; k += 0.13) dot(X(6 - 5.4 * k), 14 + 15.4 * k, "#d8487c");
    }
    line(35.5, 31, 35.5, 49, "#d8708c", 2);
    for (const y of [32, 38.4]) {
      part(() => {
        ell(35.5, y, 2.3, 2.3, ["#6c4008", "#a86c10", "#e8ac20", "#ffe060", "#fff8c0"]);
        ell(35.5, y, 0.8, 0.8, ["#7c1428", "#e83c48", "#ffb0b0"]);
      }, "#8c3c58");
    }
    // 透ける生地の小花
    on(() => {
      for (let j = 0; j < 12; j++) {
        for (let i = 0; i < 9; i++) {
          const x = 24 + i * 3.2 + (j % 2) * 1.6, y = 17 + j * 2.5;
          if (x > 30 && x < 41 && y < 31) continue;
          if (Math.abs(x - 35.5) > 2 && y < 45) { dot(x, y, "#fff4f8"); dot(x + 0.45, y + 0.45, "#e890a8"); }
        }
      }
    });
    [[26, 20], [45, 21], [28, 40], [43, 41], [30, 27], [41, 29], [19, 25], [52, 25], [13 + s, 36], [58 + s, 36]].forEach((p, i) => {
      const glint = Math.floor((f + i * 7) / 4) % 6 === 0;
      const x = p[0], y = p[1];
      ell(x + 2, y + 1.8, 1.4, 0.8, ["#3c7854", "#5ca878", "#a8dcb8"]);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566 - 1.57;
        ell(x + Math.cos(a) * 1.35, y + Math.sin(a) * 1.35, 0.85, 0.85, glint ? ["#ffc8dc", "#ffffff", "#ffffff"] : ["#a82c60", "#d8487c", "#f880a8"]);
      }
      ell(x, y, 0.7, 0.7, ["#e8941c", "#ffc830", "#fff4a0"]);
      if (glint) spark(x, y, 2.6, "#ffd860");
    });
    for (let x = 23; x < 49; x += 2.2) {
      on(() => dot(x + sway * 0.4, 46.6 - (x > 31 && x < 40 ? 1.2 : 0) + Math.sin(x * 2.8) * 0.5, "#fff8fa", 2));
    }
    part(() => { ell(10 + s, 45, 2.5, 2.9, skin); ell(61 + s, 45, 2.5, 2.9, skin); });
    for (const p of [[7.6, 41.8, 13.2, 43], [57.8, 43, 63.4, 41.8]]) {
      line(p[0] + s, p[1], p[2] + s, p[3], "#fff4f4", 2);
      for (let k = 0.1; k < 1; k += 0.25) dot(p[0] + s + (p[2] - p[0]) * k, p[1] + (p[3] - p[1]) * k + 1, "#d8487c");
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return kebaya_hi;
},
function(){
const archerfish_hi = (() => {
  // テッポウウオ　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const silver = ["#3c4a70", "#5c6c90", "#8c9cbc", "#bcc8dc", "#e0e8f4", "#ffffff"];
  const fin = ["#8c6408", "#c89820", "#e8c030", "#ffe060", "#fff8b0"];
  const leafC = ["#0c3020", "#17492f", "#216638", "#348a40", "#58ac48", "#9cd468", "#d8f4a0"];
  const sv = ramp(silver), bands = ramp(["#06080f", "#141828", "#2c3454", "#4c587c"]);
  const water = ramp(["#1c4c80", "#3278b8", "#489ed8", "#6cc4ec", "#a8e4f8", "#e0f8ff"]);
  const pool0 = sprite(() => {
    rr(7, 31, 56, 32, 7, (l, u, v, x, y) => {
      const ray = Math.sin((u + v * 0.55) * 0.42) * Math.sin((u + v * 0.55) * 0.17);
      return pick(water, 0.86 - (v - 31) / 36 + (ray > 0.55 ? 0.11 : 0) + (vn(u * 0.12, v * 0.3) - 0.5) * 0.1, x, y);
    });
    for (let k = 0; k < 16; k++) ell(11.6 + k * 3.1, 61.6 + (k % 3) * 0.3, 1.4 + h2(k, 71), 1, ["#3c3c58", "#6c6c88", "#a8a8bc"]);
  });
  // 魚は水平に描いてから傾ける
  const cx = 26, cy = 47, A = -0.55;
  const ux = Math.cos(A), uy = Math.sin(A);
  const at = (u, v) => [cx + ux * u - uy * v, cy + uy * u + ux * v];
  const finM = M(fin);
  const fish = sprite(() => {
    part(() => {
        poly([at(-9, -6), at(-5, -13), at(3, -7)], M(silver.slice(0, 4)));
        poly([at(-9, 6), at(-7, 12), at(0, 7)], finM);
        for (let k = 0; k < 4; k++) {
          const a = at(-7 + k * 2.6, -6), b = at(-5.4 + k * 0.6, -12 + k * 1.4);
          curve([a, b], "#3c4668");
          const c = at(-7 + k * 2, 6), d = at(-6.8 + k * 0.6, 11.4 - k * 1.1);
          curve([c, d], "#8c6408");
        }
    });
    part(() => {
      scan(6, 28, 52, 66, (x0, y0, x, y) => {
        const u = (x0 - cx) * ux + (y0 - cy) * uy, v = -(x0 - cx) * uy + (y0 - cy) * ux;
        const top = u > 0 ? 8.4 * (1 - Math.pow(u / 16, 1.5)) : 8.4 * (1 - Math.pow(u / -15, 2) * 0.72);
        const bot = 8.8 * (1 - Math.pow(Math.abs(u) / (u > 0 ? 16.5 : 17), 2));
        if (u > 15.4 || u < -13 || v < -Math.max(top, 1) || v > Math.max(bot, 1.5)) return 0;
        let l = 0.64 - v / 24 + (v > 5 ? 0.2 : 0);
        // うろこ
        const row = Math.floor(v / 1.8), su = ((u + (row & 1) * 1.2) % 2.4 + 2.4) % 2.4 - 1.2, sv0 = v - row * 1.8 - 0.9;
        const sd = Math.hypot(su, sv0);
        const scale = u < 6 ? (su < 0 && sd > 0.8 && sd < 1.3 ? -0.14 : sd < 0.5 ? 0.1 : 0) : 0;
        if (v < -top + 1.8) l -= 0.18;
        for (const b of [-9, -3, 3]) {
          const e = Math.abs(u - b + v * 0.1 + (vn(v, b + 20) - 0.5) * 0.7);
          if (e < 1.9 && v < 2.5 - (b === -3 ? -1.5 : 0)) return pick(bands, (e > 1.3 ? 0.9 : 0.55) - (v + 8) / 30 + scale, x, y);
        }
        return pick(sv, l + scale, x, y);
      });
      curve([at(3, -5), at(1.8, -2.6), at(1.6, 0.6), at(2.4, 3), at(3.8, 5.2)], "#3c4a70", 2);
      curve([at(4, -4.6), at(2.9, -2.4), at(2.8, 0.6), at(3.6, 3), at(5, 4.8)], "#ffffff");
      curve([at(14.6, 0.5), at(12.4, 1.4), at(10, 2.6)], "#1c2444", 2);
      curve([at(15, -0.6), at(12.6, -1), at(10.6, -0.6)], "#e0e8f4");
    });
    const eye = at(8, -2.5);
    part(() => {
      ell(eye[0], eye[1], 3.5, 3.5, ["#8c5c08", "#d8a018", "#ffd838", "#fff4a0"]);
      ell(eye[0] + 0.8, eye[1] - 0.6, 1.8, 1.9, ["#04060c", "#141828", "#3c4468"]);
      dot(eye[0] - 0.4, eye[1] - 1.8, "#ffffff", 3);
    });
  });
  const branch = sprite(() => {
    part(() => { path([[63, 9], [56, 11], [52, 17]], 1.7, 1.2, M(["#201008", "#3a2418", "#5c3a22", "#825430", "#b8844c"], TX.wood(0.9, 1.1, 0.2))); });
    const leafM = M(leafC, TX.noise(0.7, 0.3));
    part(() => {
      poly([[55, 11], [53.6, 6.6], [50, 4.6], [44, 6], [41, 10], [44.6, 11.6], [48, 13], [52, 12.6]], leafM);
      curve([[54.6, 10.6], [49, 8.6], [42, 9.8]], "#9cd468");
      for (const k of [[51.6, 9.4, 49.4, 6], [48.4, 8.8, 45.6, 6.8], [50, 9, 47.6, 12], [46.6, 9.2, 44, 11]]) curve([[k[0], k[1]], [k[2], k[3]]], "#58ac48");
    });
    part(() => {
      poly([[56, 17], [52, 16], [47, 17], [43, 19], [39, 23], [43.6, 24.4], [48, 24], [52, 23], [55, 21]], leafM);
      curve([[55, 18.6], [48, 20], [40, 22.8]], "#d8f4a0");
      for (const k of [[52, 19, 49, 17.4], [48, 20, 45, 18.6], [50, 19.6, 48, 23], [45.6, 20.8, 43.6, 23.4]]) curve([[k[0], k[1]], [k[2], k[3]]], "#58ac48");
    });
  });
  const hit = 18;
  const bodyP = ["#5c0c14", "#8c1420", "#c8202c", "#f0443c", "#ff8a6c"];
  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 1.2;
    paste(pool0);
    for (let x = 9; x < 61.4; x += 0.42) {
      const y = 31 + Math.sin(x * 0.42 + ph * 3);
      line(x, y - 0.9, x, y - 0.9, "#d8f6ff");
      line(x, y - 0.4, x, y - 0.4, "#ffffff", 2);
    }
    for (const w of [[12, 14, 0], [57, 11, 2]]) {
      const pts = [];
      for (let k = 0; k <= w[1]; k++) pts.push([w[0] + Math.sin(k * 0.55 - ph * 2 + w[2]) * 1.6 * cl(k / 4, 0, 1), 61.6 - k]);
      part(() => path(pts, 1.25, 0.5, leafC.slice(1, 5)), "#123c38");
    }
    const wag = Math.sin(ph * 4) * 2;
    part(() => {
      const tail = [at(-11, -2), at(-18, -8 + wag), at(-16, wag * 0.6), at(-18, 7 + wag), at(-11, 2)].map(p => [p[0], p[1] + bob]);
      poly(tail, finM);
      for (let k = -5; k <= 5; k += 2) {
        const a = at(-12, k * 0.3), b = at(-16.6, k + wag);
        curve([[a[0], a[1] + bob], [b[0], b[1] + bob]], "#8c6408");
      }
    });
    paste(fish, 0, bob);
    part(() => {
      const q = [at(-1, 1), at(-8, 3 + wag * 0.5), at(-2, 6)].map(p => [p[0], p[1] + bob]);
      poly(q, finM);
      curve([q[0], [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]], "#8c6408");
    });
    paste(branch);
    let bx = 45, by = 16;
    if (f >= hit && f < 34) {
      const t = f - hit;
      bx = 45 + t * 0.6; by = 16 + t * t * 0.09 - Math.min(t, 3);
    } else if (f >= 34) {
      bx = 63 - ease(34, 47, f) * 18; by = 27 - ease(34, 47, f) * 11;
    }
    if (by < 30) {
      part(() => {
        ell(bx - 3, by - 0.5, 2.1, 2.1, ["#0c0814", "#2c2438", "#5c506c"]);
        ell(bx, by, 3.7, 3.1, bodyP);
        curve([[bx - 0.4, by - 3], [bx + 0.3, by], [bx - 0.1, by + 3]], "#2c2438", 2);
        for (const d of [[-1.8, -1.2], [-1.6, 1.4], [1.8, -1], [1.6, 1.2]]) dot(bx + d[0], by + d[1], "#2c2438", 2);
        dot(bx + 1, by - 2.2, "#ffd0c0", 2);
      });
      dot(bx - 4.2, by - 1.4, "#ffffff", 2);
      curve([[bx - 4, by - 2.4], [bx - 5.4, by - 4.2]], "#2c2438");
      if (f >= 34) {
        for (const d of [[-0.5, 0], [1.5, 1]]) fx(bx + d[0], by - 4.6 - ((f + d[1]) % 2) * 0.8, "#8c9cbc", 2);
      }
    } else {
      for (const d of [[-3, -1], [-2, -3], [0, -4], [2, -3], [3, -1]]) puff(bx + d[0], 30.6 + d[1], 0.9, "#e8faff", "#6cc4ec");
    }
    const tip = at(16.5, 0.5);
    tip[1] += bob;
    if (f >= 11 && f <= hit + 1) {
      const t = Math.min(1, (f - 11) / (hit - 11));
      for (let k = 9; k >= 0; k--) {
        const tt = t - k * 0.045;
        if (tt < 0) continue;
        const x = tip[0] + (44 - tip[0]) * tt, y = tip[1] + (17 - tip[1]) * tt - Math.sin(tt * Math.PI) * 2;
        const r = k < 2 ? 1.5 : 1.15 - k * 0.08;
        puff(x, y, r + 0.45, "#1c6cac", "#14609c");
        puff(x, y, r, "#8fd4f8", "#3c9cd8");
        if (k < 4) fx(x - 0.6, y - 0.7, "#ffffff", 2);
      }
    }
    if (f >= hit && f < hit + 5) spark(44, 16, f < hit + 2 ? 5 : 2.6, "#8fd8ff");
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      const x = 46 + i * 4 + Math.sin(t * 0.3) * 1.5, y = 59 - t * 0.5, r = 0.6 + i * 0.3;
      for (let a = 0; a < 12; a++) fx(x + Math.cos(a / 12 * 6.283) * r, y + Math.sin(a / 12 * 6.283) * r, "#d8f6ff");
      fx(x - r * 0.4, y - r * 0.4, "#ffffff");
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return archerfish_hi;
},
function(){
const douhua_hi = (() => {
  // 豆花のデザート　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const bowlC = ["#1c2c50", "#2c4878", "#40689c", "#5c8cc0", "#8cb8e4", "#c4e0fc", "#eef8ff"];
  const tofuC = ["#a89470", "#c8b898", "#e4d8bc", "#f6eeda", "#fffaee", "#ffffff"];
  const amberC = ["#5c2404", "#8a3c08", "#b85c0c", "#e08818", "#ffb830", "#ffe080"];
  const rimC = ["#66708c", "#8c98b8", "#c8d4ec", "#eef4ff", "#ffffff"];
  const tr = ramp(tofuC), bw = ramp(bowlC), rm = ramp(rimC);
  const amber = M(amberC, TX.noise(0.7, 0.22));
  const back = sprite(() => {
    part(() => ell(35, 37, 29.2, 10.2, M(rimC, TX.noise(0.5, 0.1))));
    ell(35, 38, 25.2, 7.6, M(bowlC.slice(1, 5), TX.noise(0.4, 0.2)));
    ell(35, 40, 22, 5, M(["#8a3c08", "#b85c0c", "#d8881c"]));
  });
  const front = sprite(() => {
    part(() => {
      scan(5, 36, 65, 60, (u, v, x, y) => {
        const nx = (u - 35) / 29;
        if (Math.abs(nx) > 1) return 0;
        const lip = 37 + 10 * Math.sqrt(1 - nx * nx) - 1.5;
        const t = (v - 37) / 22.6;
        if (v < lip || t > 1 || Math.abs(nx) > Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.4)))) return 0;
        const l = 0.72 - nx * 0.42 - t * 0.25;
        if (v < lip + 1.8) return pick(rm, l + 0.22, x, y);
        if (v < lip + 2.4) return bw[3];
        const gloss = Math.exp(-Math.pow((nx + 0.55 + t * 0.14) / 0.07, 2)) * 0.34 + (Math.abs(nx - 0.72 + t * 0.1) < 0.03 ? 0.14 : 0);
        return pick(bw, l + gloss + (vn(u * 1.6, v * 1.6) - 0.5) * 0.07, x, y);
      });
      rr(25, 59, 21.4, 4, 1, M(bowlC.slice(0, 6)));
      line(26, 59.4, 45, 59.4, "#1c2c50");
    });
    // 染付の花と唐草
    for (let x = 13; x <= 57; x += 11) {
      const y = 52.4 - Math.abs(x - 35) * 0.06;
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566 - 1.57;
        on(() => ell(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.15, 1.15, ["#8cb8e4", "#c4e0fc", "#eef6ff"]));
      }
      on(() => ell(x, y, 0.75, 0.75, ["#1c2c50", "#2c4878", "#5c8cc0"]));
      if (x < 56) on(() => curve([[x + 2.8, y + 1], [x + 4.6, y + 2], [x + 6.6, y + 0.4], [x + 5.8, y - 0.8], [x + 5, y], [x + 8.2, y + 1]], "#c4e0fc"));
    }
  }, null);
  const bean = ["#3c0c18", "#4c101c", "#7c2030", "#a83848", "#d0646c", "#f8b0b0"];
  const nutM = M(["#7c4c1c", "#b07834", "#dca858", "#f8d488", "#fff0c0"], TX.noise(1.4, 0.2));
  function scene(f, ph) {
    const amp = Math.exp(-(f % 24) / 11);
    const wob = Math.sin((f % 24) * Math.PI / 3) * amp;
    paste(back);
    const h = 20 + wob * 3.6, w = 21 - wob * 2.4, lean = wob * 2.2;
    part(() => {
      scan(10, 40 - h - 1, 60, 46, (u, v, x, y) => {
        const t = (40 - v) / h;
        if (t > 1) return 0;
        const half = t >= 0 ? w * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.3))) : w * Math.sqrt(Math.max(0, 1 - Math.pow((v - 40) / 6, 2)));
        const off = lean * Math.max(0, t);
        if (Math.abs(u - 35 - off) > half) return 0;
        const nx = (u - 35 - off) / w;
        let l = 0.62 - nx * 0.34 + t * 0.28;
        if (Math.abs(nx) > 0.8 * half / w + 0.02) l -= 0.2;
        // すくった跡のなめらかな面
        const cut = Math.sin((nx * 2.2 + t * 2.6) * 2.4);
        l += cut > 0.82 ? 0.14 : cut < -0.9 ? -0.09 : 0;
        l += (vn((u - off) * 0.45, v * 0.45) - 0.5) * 0.1;
        return pick(tr, l, x, y);
      });
    });
    const top = 40 - h;
    const X = v => 35 + lean * 0.8 + v;
    curve([[X(-16), top + 13], [X(-14.6), top + 8.6], [X(-12), top + 5.4]], "#ffffff", 3);
    part(() => {
      poly([[X(-10), top + 6], [X(-8), top + 3], [X(-5), top + 1], [X(0), top + 0.2], [X(4), top], [X(8), top + 1.4], [X(11), top + 4], [X(12.2), top + 8], [X(11), top + 12.4], [X(9), top + 13], [X(8), top + 10], [X(5), top + 8], [X(2), top + 8], [X(-1), top + 9], [X(-3), top + 10], [X(-4), top + 14.6], [X(-5.6), top + 15.6], [X(-7), top + 13], [X(-8), top + 9]], (l, u, v, x, y) => amber(0.78 - (u - X(-8)) / 40 - (v - top) / 34, u, v, x, y));
      curve([[X(-7), top + 5], [X(-4.6), top + 2.8], [X(-1), top + 1.8]], "#fff0b0", 2);
      dot(X(8.6), top + 3.4, "#fff0b0", 2);
    }, "#8a3c08");
    dot(X(-5.4), top + 13.6, "#ffe080", 3); dot(X(9.6), top + 11, "#ffe080", 2);
    for (const b of [[-9, 6], [-5, 4], [-8, 3], [-4, 7], [-2, 4]]) {
      part(() => {
        ell(X(b[0]), top + b[1], 2.3, 1.9, bean);
        dot(X(b[0]) - 1.2, top + b[1] - 1, "#ffc8c8", 2);
        line(X(b[0]) - 0.4, top + b[1] + 0.3, X(b[0]) + 1, top + b[1] + 0.1, "#e8d0b0");
      }, "#3c0c18");
    }
    for (const n of [[4, 3], [8, 6], [3, 6]]) {
      part(() => {
        ell(X(n[0]), top + n[1], 2.7, 2.05, nutM);
        curve([[X(n[0]) - 2, top + n[1] + 0.3], [X(n[0]), top + n[1] - 0.2], [X(n[0]) + 2, top + n[1] + 0.1]], "#b07834");
        dot(X(n[0]) - 1.3, top + n[1] - 1.3, "#fffbe0", 2);
      }, "#7c4c1c");
    }
    part(() => {
      ell(X(1), top - 1, 2.5, 2.3, M(["#0f3020", "#1f5a30", "#348040", "#94d058", "#d8f4a0"], TX.noise(1.3, 0.3)));
      curve([[X(-0.6), top - 0.4], [X(1), top - 1], [X(2.6), top - 2.4]], "#d8f4a0");
    });
    paste(front);
    if (f % 24 < 9) spark(X(-13), top + 8, f % 24 < 3 ? 1.4 : 2.4, "#ffe48a");
    steam(20, 19, f, 3, 10);
    steam(52, 21, f, 15, 10);
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return douhua_hi;
}
]);
