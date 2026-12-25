window.pixelBatch("4781-hi",[
function(){
const bodhran_hi = (() => {
  // バウロン　12fps・48コマ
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

  const goldR = ramp(["#a86c10", "#f4c23c", "#fff29a"]);
  const wood = ["#2c140c", "#4a2416", "#6e381c", "#985426", "#c07434", "#dd9a52", "#f6c47c"];
  const skin = ["#8c6c48", "#b08a60", "#cfae80", "#e6cb9e", "#f4e0b8", "#fff0d2", "#fffaea"];
  const grass = ["#0c2c20", "#14432e", "#22663c", "#2c7a44", "#4fae5a", "#8cd880"];
  const flesh = ["#8c4830", "#b0644a", "#dc9070", "#f4b894", "#ffd8b8", "#ffeede"];
  const drum = sprite(() => {
    const grain = TX.wood(0.7, 0.8, 0.16);
    ell(33, 39, 25.3, 25.3, M(wood.slice(0, 5), grain));
    part(() => ell(30, 36, 25.3, 25.3, M(wood.slice(2), grain)));
    part(() => ell(30, 36, 21.6, 21.6, M(["#4a2416", "#6e381c", "#985426"], grain)), null);
    part(() => {
      const skinR = ramp(skin);
      scan(9, 15, 51, 57, (u, v, x, y) => {
        const dx = u - 30, dy = v - 36, r = Math.hypot(dx, dy);
        if (r > 20.8) return 0;
        // 革のむらと手ずれ、ふちの影
        let l = 0.66 - (dx + dy) / 110 + (vn(u * 0.28, v * 0.28) - 0.5) * 0.28 + (vn(u * 1.4, v * 1.4) - 0.5) * 0.12;
        if (r > 18.6) l -= 0.16 + (dx + dy < -6 ? 0.14 : 0);
        l -= Math.max(0, 1 - Math.hypot(dx - 7, dy - 6) / 9) * 0.14;
        return pick(skinR, l, x, y);
      });
    });
    // 鋲
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * 6.283 + 0.1;
      const x = 30 + Math.cos(a) * 23.2, y = 36 + Math.sin(a) * 23.2;
      part(() => { ell(x, y, 1.15, 1.15, ["#7a4a08", "#c8901c", "#ffd850", "#fff8c0"]); });
    }
    // 緑の組紐模様
    const gr = ramp(grass);
    scan(12, 18, 48, 54, (u, v, x, y) => {
      const dx = u - 30, dy = v - 36, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const s = -(dx + dy) / 34;
      if (r < 5.6) {
        const leaf = Math.pow(Math.abs(Math.cos(a * 2)), 0.8) * 5.6;
        if (r < 1.8) return pick(goldR, 0.6 - (dx + dy) / 4, x, y);
        if (r < leaf) return Math.abs(Math.sin(a * 2)) * r < 0.28 ? gr[3] : pick(gr, 0.62 + s - (r > leaf - 0.7 ? 0.35 : 0), x, y);
        return 0;
      }
      const d1 = Math.abs(r - 12 - 3 * Math.sin(a * 4)), d2 = Math.abs(r - 12 + 3 * Math.sin(a * 4));
      const over = Math.cos(a * 4) > 0;
      const first = over ? d1 : d2, second = over ? d2 : d1;
      for (const d of [first, second]) {
        if (d < 1.25) return pick(gr, 0.78 + s - d * 0.3 - (Math.abs(d - 0.55) < 0.17 ? 0.34 : 0) - (d === second ? 0.14 : 0), x, y);
        if (d < 1.85) return gr[1];
      }
      return 0;
    });
  });
  const stick = sprite(() => {
    part(() => {
      seg(-16 + 42, 40, 16 + 42, 40, 1.75, 1.75, M(["#6a3414", "#a05a28", "#d08a42", "#f0b868", "#ffe0a0"], TX.wood(0, 1.2, 0.2)));
      line(28, 39.2, 56, 39.2, "#ffe0a0");
    });
    for (const k of [-17, 17]) {
      part(() => {
        ell(42 + k, 40, 3.9, 3.9, M(wood, TX.wood(1.57, 1.1, 0.18)));
        ell(42 + k - 1.4, 38.6, 0.9, 0.9, "#ffe8c0");
      });
    }
  }, "#251728");
  const hand = sprite(() => {
    part(() => {
      ell(42, 40, 4.7, 4.2, flesh);
      seg(44, 41, 55.5, 50.5, 3.6, 4.6, M(flesh, TX.noise(0.7, 0.12)));
      curve([[39, 41.4], [42, 42], [45, 41]], "#b0644a");
      curve([[38.6, 39.2], [42, 39.8], [44.5, 38.8]], "#b0644a");
      ell(39.2, 38.3, 1.4, 1, ["#dc9070", "#ffd8b8", "#ffffff"]);
    });
    part(() => {
      seg(54, 50, 58.6, 55.6, 5.2, 5.8, M(grass, TX.weave(2, 0.16)));
      curve([[51.4, 53.2], [55, 50], [58, 46.8]], "#8cd880", 2);
      dot(55.6, 51.6, "#fff29a", 3);
    });
  });
  function scene(f, ph) {
    paste(drum);
    const s = Math.sin(ph * 6);
    const ang = -1.05 + s * 0.42;
    spin(stick, ang, 42, 40);
    paste(hand);
    if (Math.abs(s) > 0.8) {
      const o = s > 0 ? [[55, 14], [59, 18.5], [60.5, 23.5]] : [[10.5, 8.5], [6.5, 13], [5, 19]];
      const dx = s > 0 ? 1 : -1;
      for (const p of o) {
        for (let k = 0; k < 7; k++) {
          const q = k * 0.45;
          fx(p[0] + dx * q, p[1] - q * 0.9, k < 3 ? "#c8501c" : "#ff9c48", k === 0 || k === 6 ? 1 : 2);
        }
      }
    }
    if (Math.abs(s) < 0.6) {
      // 撥の残像
      for (const k of [-17, 17]) {
        for (let i = 1; i < 6; i++) {
          const a = ang - Math.cos(ph * 6) * i * 0.07;
          fx(42 + Math.cos(a) * k * 1.12, 40 + Math.sin(a) * k * 1.12, i < 3 ? "#c89050" : "#e8c490");
        }
      }
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return bodhran_hi;
},
function(){
const wooden_snake_toy_hi = (() => {
  // くねくね木製ヘビ　12fps・48コマ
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

  const green = ["#0c2c20", "#14462c", "#1f6b38", "#2f9444", "#56b94c", "#a4e06c", "#e0fcb0"];
  const yellow = ["#6a3e08", "#96600f", "#c88c16", "#eeb824", "#ffd948", "#fff29a", "#fffcd8"];
  const flesh = ["#8c4830", "#b0644a", "#dc9070", "#f4b894", "#ffd8b8", "#ffeede"];
  const cord = ["#4a161a", "#7a2a2a", "#b0463a", "#d8705a", "#f8a488"];
  const grain = TX.wood(1.5, 0.85, 0.15);
  // 節は木目とニスのつやを持つ円盤
  const beads = [];
  for (let i = 0; i < 8; i++) {
    const r = 2.7 + Math.min(i, 5) * 0.62;
    const c = i % 2 ? yellow : green;
    beads.push(sprite(() => {
      part(() => {
        ell(30, 35, 3.2, r + 0.6, M(c, grain));
        line(31.6, 35 - r * 0.72, 32.2, 35 + r * 0.6, c[1]);
        line(28.6, 35 - r * 0.62, 28.4, 35 - r * 0.1, c[6], 2);
        line(29.4, 35 - r * 0.8, 29.4, 35 - r * 0.8, "#ffffff", 2);
        curve([[28.4, 35 + r * 0.3], [30, 35 + r * 0.5], [31.8, 35 + r * 0.35]], c[1]);
      });
    }, "#251728"));
  }
  const head = sprite(() => {
    part(() => {
      ell(31, 35, 7.8, 6.8, M(green, grain));
      seg(28, 38.6, 36.4, 37.4, 1.5, 1.5, M(yellow, grain));
      curve([[28, 40.2], [33, 39.8], [37.6, 37.4]], "#14462c");
    });
    part(() => ell(32.2, 33, 3, 3, ["#8c98b8", "#dce4f4", "#ffffff"]));
    ell(32.8, 33.2, 1.6, 2, "#251728");
    dot(32.2, 32, "#ffffff", 2); dot(33.4, 34.3, "#8c98d8");
    dot(36.8, 35, "#0f3020", 2);
    for (const q of [[26, 32], [27.6, 30], [25.6, 35.6], [28.6, 36]]) curve([[q[0], q[1]], [q[0] + 0.8, q[1] + 0.9], [q[0] + 1.8, q[1] + 0.6]], "#a4e06c");
  });
  const skinM = M(flesh, TX.noise(0.7, 0.14));
  function scene(f, ph) {
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const x = 15 + i * 4.3;
      pts.push([x, 37 + Math.sin(i * 0.85 - ph * 2) * (2 + i) * (i > 6 ? 0.8 : 1)]);
    }
    part(() => path(pts, 1.6, 2.4, M(cord, TX.weave(2, 0.18))));
    for (let i = 0; i < 8; i++) paste(beads[i], pts[i][0] - 30, pts[i][1] - 35);
    const hx = pts[8][0] + 2, hy = pts[8][1] - 1;
    const flick = f % 16;
    if (flick < 9) {
      const len = flick < 2 || flick > 6 ? 3 : 6;
      part(() => {
        seg(hx + 6, hy + 3.4, hx + 7 + len, hy + 3.6, 0.9, 0.7, ["#8c1028", "#c82040", "#f85868"]);
        if (len > 4) {
          seg(hx + 6.6 + len, hy + 3.5, hx + 8.8 + len, hy + 2, 0.7, 0.4, ["#c82040", "#f85868"]);
          seg(hx + 6.6 + len, hy + 3.7, hx + 8.8 + len, hy + 5.4, 0.7, 0.4, ["#a81c34", "#e8384c"]);
        }
      }, "#5c0c20");
    }
    paste(head, hx + 1 - 31, hy - 35);
    // 尾をつまむ手
    const ty = pts[0][1];
    part(() => path([[pts[0][0], ty], [9, ty + 1]], 2, 1.2, M(green, grain)));
    part(() => {
      seg(8, ty + 7, 9, 57, 3.7, 4.1, skinM);
      ell(9, ty + 5, 4.7, 4.5, skinM);
      seg(9, ty + 2, 14, ty + 1, 2.3, 1.8, skinM);
      curve([[7, ty + 3.6], [9.4, ty + 4.6], [12.4, ty + 4]], "#b0644a");
      curve([[6.6, ty + 6.4], [9, ty + 7.4], [12, ty + 6.8]], "#b0644a");
    });
    part(() => {
      seg(8, ty - 3, 13, ty - 2.5, 2.2, 1.7, skinM);
      ell(12.8, ty - 2.9, 1.1, 0.8, ["#dc9070", "#ffd8c8", "#ffffff"]);
    });
    part(() => {
      rr(4.5, 55.5, 10, 7, 1, M(["#101f44", "#1c3a70", "#2b579c", "#4b80c8", "#80b0e8"], TX.weave(2, 0.14)));
      line(5, 57.6, 14, 57.6, "#a8d0f8");
      ell(12, 60, 0.9, 0.9, ["#a86c10", "#ffd23c", "#fff29a"]);
    });
    if (f % 24 < 8) spark(56, 16, f % 8 < 4 ? 2.4 : 1.4, "#ffe36a");
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return wooden_snake_toy_hi;
},
function(){
const flying_boat_hi = (() => {
  // 大型飛行艇　12fps・48コマ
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

  const navyR = ramp(["#1c2446", "#35406a", "#4c5a8a", "#6878ac"]);
  const redR = ramp(["#7c1c2c", "#b8323c", "#e85850", "#ff9c80"]);
  const silver = ["#333c5c", "#4c5678", "#7a86a8", "#a8b4cc", "#d3dceb", "#f8fbff", "#ffffff"];
  const dark = ["#14182a", "#22263c", "#3a4060", "#5a6288", "#8c96b4"];
  const redC = ["#5c1020", "#8c1c30", "#c4303c", "#e85850", "#ff9c80"];
  const sil = ramp(silver);
  const metal = TX.brush(0.1);
  // 機体の部品は水平の状態で描いておき、毎コマ上下させる
  const tail = sprite(() => {
    part(() => {
      poly([[9, 36], [6, 17], [13, 17], [22, 37]], M(silver, metal));
      line(10, 19, 17, 35, "#7a86a8");
      poly([[6.6, 20], [14, 20], [16, 24.5], [7.6, 24.5]], M(redC, metal));
      line(7, 21, 14.4, 21, "#ff9c80");
      line(7.5, 17.5, 12.5, 17.5, "#ffffff");
    });
  });
  const hull = sprite(() => {
    part(() => {
      poly([[7, 35], [20, 36], [34, 33], [48, 32], [57, 35], [63.5, 41], [57, 47.5], [46, 52.5], [27, 51.5], [20, 45], [8, 39]], (l, u, v, x, y) => {
        const s = v - (u > 44 ? 0 : 0);
        if (s > 47) return pick(navyR, s > 49.6 ? 0.2 : 0.75 - (u - 20) / 90, x, y);
        if (s > 44.8) return pick(redR, s < 45.6 ? 0.9 : 0.55, x, y);
        // 丸い胴の陰影と外板の継ぎ目
        const roll = 1.02 - Math.pow((s - 31.5) / 14, 1.5) + metal(u, v) + (s > 34 && s < 35.2 ? 0.14 : 0);
        return pick(sil, roll, x, y);
      });
      for (const x of [15, 23, 47.5]) line(x, 36.5, x + 0.8, 44, "#8c96b4");
      for (let x = 11; x < 58; x += 2.4) dot(x, 43.4, "#7a86a8");
      line(21, 45, 57, 44.6, "#f8fbff");
      curve([[29, 51], [34, 48.6], [44, 48.4], [55, 46.6]], "#7c8cc0");
    });
    for (let x = 26; x < 46; x += 5) {
      part(() => {
        ell(x + 1.6, 41.4, 1.9, 1.9, ["#122848", "#2a4a78", "#4c80b4"]);
        dot(x + 0.6, 40.4, "#c8f0ff", 2);
      }, "#8c96b4");
    }
    part(() => {
      poly([[50, 34], [56, 36], [59.5, 40.4], [50, 40.4]], M(["#122848", "#1d3a6a", "#3a78b8", "#8fd0f4", "#e8faff"]));
      line(54, 35.6, 54, 40, "#1d3a6a");
      line(51, 38.6, 52.6, 35.4, "#ffffff");
    });
  });
  const wing = sprite(() => {
    line(30, 29, 32, 35, "#22263c", 3); line(42, 29, 40, 34, "#22263c", 3);
    rr(33, 27, 8, 7, 1, M(silver.slice(1, 4), metal));
    part(() => {
      poly([[5, 27], [22, 22], [52, 22], [65, 26.4], [52, 30.6], [21, 31.6]], M(silver.slice(2), metal));
      line(8, 27.4, 62, 26.6, "#7a86a8");
      line(23, 22.6, 51, 22.6, "#ffffff");
      for (let x = 14; x < 58; x += 6.4) line(x, 23.6, x - 0.6, 29.8, "#a8b4cc");
      poly([[5, 27], [9, 25.6], [9, 28.6]], M(redC));
      poly([[65, 26.4], [61, 24.6], [61, 27.8]], M(redC));
    });
  });
  const engines = [13, 25, 45, 57].map((x, i) => {
    const yy = 26 + (i === 0 || i === 3 ? 0 : 1);
    return { x, y: yy, spr: sprite(() => {
      part(() => {
        rr(x - 2.4, yy - 2.6, 5.4, 6.8, 2.4, M(silver.slice(0, 5), metal));
        line(x - 1.2, yy - 1.8, x + 1, yy - 1.8, "#f8fbff");
        line(x - 2, yy + 2.8, x + 2.4, yy + 2.8, "#4c5678");
      });
    }) };
  });
  const water = ramp(["#0e3a68", "#14508c", "#1f66a8", "#2f8fd0", "#63c0ee", "#a8e0ff", "#e8faff"]);
  function scene(f, ph) {
    const lift = (1 - Math.cos(ph)) / 2;
    const y = 3 - lift * 12;
    const tilt = Math.sin(ph) * 2;
    paste(tail, 0, y + tilt * 0.6);
    spin(hull, -tilt * 0.022, 35, 43, 0, y);
    paste(wing, 0, y);
    const sp = f % 3;
    engines.forEach((e, i) => {
      paste(e.spr, 0, y);
      const cx = e.x + 0.3, cy = e.y + 1.2 + y;
      // 回る羽根と円い残像
      for (let k = 0; k < 40; k++) {
        if ((k + f * 3) % 5 < 2) continue;
        const a = k / 40 * 6.283;
        fx(cx + Math.cos(a) * 6.3, cy + Math.sin(a) * 6.3, "#8c96b4");
      }
      for (let b = 0; b < 3; b++) {
        const a = b * 2.094 + ((sp + i) % 3) * 0.7 + 0.3;
        for (let k = 1.4; k <= 6.6; k += 0.4) {
          fx(cx + Math.cos(a) * k, cy + Math.sin(a) * k, k > 5.2 ? "#ffd23c" : "#2c3250", k < 4.6 ? 2 : 1);
        }
      }
      part(() => ell(cx, cy, 1.4, 1.4, ["#c8901c", "#ffd23c", "#fff8c0"]));
    });
    // 水面
    part(() => {
      scan(6, 53, 64, 63.5, (u, v, x, py) => {
        const top = 56 + Math.sin(u * 0.45 + ph * 4) * 1.2 + Math.sin(u * 1.1 - ph * 2) * 0.35;
        if (v < top || v > 63.4 - Math.max(0, Math.abs(u - 35) - 27) * 1.6) return 0;
        const d = v - top;
        const wave = Math.sin((u + d * 2.4) * 0.9 + ph * 6 + vn(u * 0.2, v) * 4);
        return pick(water, d < 0.8 ? 0.98 : 0.66 - d * 0.085 + (wave > 0.72 ? 0.22 : 0), x, py);
      });
    }, "#14407a");
    if (lift < 0.55) {
      const n = Math.round((0.55 - lift) * 70);
      for (let i = 0; i < n; i++) {
        const t = ((f * 3 + i * 11) % 24) / 24;
        const x = 46 - t * 36 - (i % 5) * 1.6, yy = 56 - Math.sin(t * Math.PI) * (3 + i % 7);
        if (x > 5) puff(x, yy, 0.8 + (i % 3) * 0.3, "#ffffff", "#8fd4f8", t * 0.5);
      }
      for (let x = 44; x < 57; x += 0.9) puff(x, 53.5 - ((x * 2 + f) % 3) * 0.7, 0.9, "#ffffff", "#bfe8ff");
    } else {
      for (let i = 0; i < 8; i++) {
        const t = (f + i * 4) % 12, x = 26 + i * 3.6, yy = 52 + y + t * 0.6 + 2;
        if (yy < 57) { fx(x, yy, "#8fd8ff", 2); fx(x, yy - 0.8, "#c8f0ff"); }
      }
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return flying_boat_hi;
},
function(){
const covered_arcade_hi = (() => {
  // 商店街のアーケード　12fps・48コマ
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

  const ironR = ramp(["#2c3658", "#3d4a74", "#6a78a0", "#8a98bc", "#c8d2ee"]);
  const glass = ramp(["#4478ac", "#5b90c4", "#7fb4dc", "#a8d4ee", "#cfeafa", "#f0fbff", "#ffffff"]);
  const wallL = ["#7c5440", "#a87a58", "#cfa078", "#ecc89c", "#f8e0ba", "#fff0d8"];
  const wallR = ["#5c4058", "#8a6a80", "#b08c98", "#d0aab0", "#e8c8c4", "#f8e4dc"];
  const bricks = (u, v) => {
    const row = Math.floor(v / 2.1);
    return (v / 2.1 - row < 0.2 || ((u + (row & 1) * 2) / 4) % 1 < 0.1 ? -0.16 : (h2(Math.floor((u + (row & 1) * 2) / 4), row) - 0.5) * 0.14);
  };
  const back = sprite(() => {
    part(() => {
      scan(6, 6, 64, 34.5, (u, v, x, y) => {
        const d = Math.hypot((u - 35) / 29, (v - 34) / 28.2);
        if (d > 1 || v > 34.4) return 0;
        if (d > 0.905) return pick(ironR, (d > 0.962 ? 0.15 : 0.75) - (u - 35) / 90 - (v - 20) / 100, x, y);
        const streak = ((u - v + 70) % 17);
        return pick(glass, 0.72 - (u - 6) / 110 - (v - 6) / 75 + (streak < 2.6 ? 0.28 : streak > 5 && streak < 6 ? 0.2 : 0) + (vn(u * 0.2, v * 0.2) - 0.5) * 0.08, x, y);
      });
      for (const a of [0.2, 0.34, 0.5, 0.66, 0.8]) {
        line(35, 36, 35 - Math.cos(Math.PI * a) * 27, 34 - Math.sin(Math.PI * a) * 26, "#4c5a88", 2);
        line(35.5, 36, 35.5 - Math.cos(Math.PI * a) * 27, 34 - Math.sin(Math.PI * a) * 26, "#98a6cc");
      }
      for (const k of [[17, 16, 1], [9, 8.5, 0]]) {
        const pts = [];
        for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; pts.push([35 - Math.cos(a) * k[0], 34 - Math.sin(a) * k[1]]); }
        curve(pts, "#5c6a96", 1 + k[2]);
      }
    });
    // 通りの奥
    rect(27, 30, 17, 20, M(["#4a3048", "#6c4a5c", "#8e6470", "#b08480", "#d0a498"], bricks));
    rect(30, 35.5, 11, 12.5, M(["#2c1c34", "#4a3450", "#685070"]));
    line(30, 35.5, 41, 35.5, "#d0a498");
    for (let y = 38; y < 46; y += 3.4) for (const x of [31.2, 37]) { rr(x, y, 3, 2, 0.4, ["#c88428", "#ffd878", "#fff4b8"]); line(x + 1.5, y, x + 1.5, y + 1.8, "#8a5a28"); }
    // 石畳の路面
    const stoneR = ramp(["#4c4c68", "#6a6a84", "#8a8aa4", "#a8a8c0", "#c6c6da", "#e0e0ee"]);
    part(() => poly([[28, 48], [43, 48], [59, 63.5], [11, 63.5]], (l, u, v, x, y) => {
      const z = 26 / (v - 41), row = Math.floor(z * 3.2);
      const col = (u - 35) * z * 0.34 + (row & 1) * 0.5;
      const fr = col - Math.floor(col), fz = z * 3.2 - row;
      let k = 0.56 + (v - 48) / 60 + (h2(Math.floor(col) + 99, row) - 0.5) * 0.26;
      if (fr < 0.1 || fz < 0.14) k -= 0.26;
      return pick(stoneR, k, x, y);
    }));
    function shop(left, stripe, stripeD) {
      const X = v => left ? v : 70 - v;
      const wl = left ? wallL : wallR;
      part(() => {
        poly([[X(6), 30], [X(27), 35], [X(27), 49], [X(12), 63], [X(6), 63]], M(wl, bricks));
        line(X(6), 30, X(27), 35, wl[5], 2);
      });
      poly([[X(8.6), 45.5], [X(19.4), 45.5], [X(19.4), 54.4], [X(8.6), 58.8]], "#3b2a44");
      poly([[X(10), 47], [X(18.2), 47], [X(18.2), 52.6], [X(10), 55.8]], M(["#e89c3c", "#ffd36a", "#fff4b8"]));
      // 品物と窓枠
      for (const g of [[11.6, 52.6, "#d83848"], [13.6, 52, "#2f9a68"], [15.8, 51.4, "#4878c8"], [17, 50.8, "#d83848"]]) ell(X(g[0]), g[1], 0.9, 1.1, g[2]);
      line(X(14), 46, X(14), 56, "#3b2a44", 2);
      line(X(9), 49.6, X(19), 49.6, "#6a4a58");
      poly([[X(21.6), 42.5], [X(25.6), 42.5], [X(25.6), 49.6], [X(21.6), 53]], M(["#c8904c", "#ffe9a8", "#fffbe0"]));
      line(X(23.6), 42.6, X(23.6), 51, "#8a5a38");
      // しま模様の日除け
      part(() => {
        const s = M([stripeD, stripe]), w = M(["#d8c8c0", "#fff4e2", "#ffffff"]);
        poly([[X(6), 34.6], [X(23), 38.8], [X(27.4), 45], [X(6), 43.8]], (l, u, v, x, y) => {
          const d = left ? u : 70 - u;
          const k = cl(1 - (v - 35) / 11, 0, 1);
          return Math.floor((d + (v - 40) * 0.5) / 3.6) % 2 ? w(k, u, v, x, y) : s(k, u, v, x, y);
        });
        line(X(6), 34.8, X(23), 39, "#ffffff");
        for (let v = 6; v < 27; v += 3.6) {
          const c = Math.floor(v / 3.6) % 2 ? stripe : "#fff4e2";
          const yy = 43.8 + (v - 6) / 21 * 1.2;
          ell(X(v + 1.8), yy, 1.8, 2.2, c);
        }
      });
      // 植木鉢
      part(() => {
        poly([[X(21), 55], [X(25.6), 55], [X(24.8), 59.4], [X(21.8), 59.4]], M(["#7a3418", "#b0582c", "#e08c4c"]));
        for (const q of [[22, 53.4], [24.6, 53.6], [23.3, 51.8]]) ell(X(q[0]), q[1], 1.9, 1.7, ["#14462c", "#2f7a47", "#7cbc62"]);
      });
    }
    shop(true, "#d83848", "#8c1c30");
    shop(false, "#2f9a68", "#176048");
  });
  const cols = [["#6c0c20", "#a81c34", "#e83c48", "#ff8a78", "#ffd0c0"], ["#7c4c08", "#b87a10", "#ffc028", "#fff08a", "#fffcd0"], ["#0c4464", "#1c6a9c", "#30a8d8", "#a0ecff", "#e8fcff"]];
  const lanterns = [[18, 19], [27, 24], [35, 16], [44, 24], [52, 19]].map((p, i) => {
    const c = cols[i % 3];
    return { p, c, spr: sprite(() => {
      part(() => {
        ell(p[0], p[1] + 3.2, 3.6, 4, c);
        for (const k of [-0.62, 0, 0.62]) {
          const pts = [];
          for (let q = 0; q <= 8; q++) { const a = -1.3 + q / 8 * 2.6; pts.push([p[0] + Math.cos(a) * 3.3 * k, p[1] + 3.2 + Math.sin(a) * 3.9]); }
          curve(pts, c[1]);
        }
        dot(p[0] - 1.6, p[1] + 1.4, "#ffffff", 2);
        rr(p[0] - 1.6, p[1] - 1.4, 3.2, 1.8, 0.4, ["#2c1820", "#4a2a30", "#8a5c58"]);
        rr(p[0] - 1.4, p[1] + 6.6, 2.8, 1.4, 0.4, ["#2c1820", "#4a2a30", "#8a5c58"]);
      });
    }) };
  });
  function scene(f, ph) {
    paste(back);
    lanterns.forEach((l, i) => {
      const sw = Math.sin(ph * 2 + i * 1.3) * 2, p = l.p;
      line(p[0], p[1] - 6, p[0] + sw * 0.7, p[1] - 1, "#2c3658");
      paste(l.spr, sw, 0);
      for (let k = -1; k <= 1; k++) line(p[0] + sw + k * 0.5, p[1] + 8, p[0] + sw * 1.5 + k * 0.9, p[1] + 10.6, l.c[2 + (k & 1)]);
    });
    for (let k = 1; k < 16; k++) {
      const a = Math.PI * k / 16;
      const x = 35 - Math.cos(a) * 28, y = 34 - Math.sin(a) * 27;
      const on1 = ((k - Math.floor(f / 3)) % 4 + 4) % 4 === 0;
      part(() => {
        ell(x + 0.3, y + 0.3, 1.4, 1.4, on1 ? ["#ffc020", "#fff6a0", "#ffffff"] : ["#8c5c28", "#c89040", "#f0c870"]);
      });
      if (on1) for (const d of [[-2.6, 0], [2.8, 0], [0, -2.6], [0, 2.8], [-1.9, -1.9], [2.1, -1.9]]) fx(x + d[0], y + d[1], "#ffd23c", 2);
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return covered_arcade_hi;
},
function(){
const gardenia_hi = (() => {
  // クチナシの花　12fps・48コマ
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

  const leaf = ["#08201a", "#0f3226", "#17492f", "#216638", "#348a40", "#5cac50", "#a8e088"];
  const petal = ["#7c8aa8", "#a9b4c8", "#cfd6de", "#ebeee8", "#fbfaf0", "#ffffff"];
  const leafR = ramp(leaf);
  // 艶のある葉（中脈と側脈つき）
  function blade(bx, by, tx, ty, w) {
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const at = (t, s) => [bx + dx * t + nx * s, by + dy * t + ny * s];
    const width = t => w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.8);
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push(at(i / 12, width(i / 12)));
    for (let i = 12; i >= 0; i--) pts.push(at(i / 12, -width(i / 12)));
    part(() => {
      poly(pts, (l, u, v, x, y) => {
        const t = ((u - bx) * dx + (v - by) * dy) / (L * L), s = (u - bx) * nx + (v - by) * ny;
        const q = s / (width(cl(t, 0.02, 0.98)) + 0.1);
        let k = 0.44 - q * (nx * -0.45 + ny * -0.55) * 0.34 + (t - 0.5) * 0.1;
        // 照り返しの帯
        k += Math.exp(-Math.pow((q * (ny < 0 ? 1 : -1) - 0.5) * 3.4, 2)) * 0.32 * Math.sin(Math.PI * cl(t, 0, 1));
        k += (vn(u * 0.5, v * 0.5) - 0.5) * 0.12;
        return pick(leafR, k, x, y);
      });
      line(bx, by, at(0.9, 0)[0], at(0.9, 0)[1], "#8cd070");
      for (let i = 1; i < 6; i++) {
        const t = i / 7;
        for (const s of [1, -1]) curve([at(t, 0), at(t + 0.09, s * width(t + 0.09) * 0.45), at(t + 0.18, s * width(t + 0.18) * 0.72)], s > 0 ? "#2c7a3c" : "#4c9c48");
      }
    });
  }
  const foliage = sprite(() => {
    part(() => path([[35, 63], [33, 50], [32, 42]], 1.7, 1.7, M(leaf, TX.noise(1.1, 0.3))));
    blade(33, 48, 7, 32, 7);
    blade(34, 50, 62, 36, 8);
    blade(34, 52, 12, 62, 7);
    blade(34, 54, 57, 62, 6);
    part(() => path([[46, 47], [51, 45], [55, 46]], 1, 1, leaf));
    // 橙の実と筋
    part(() => {
      ell(54, 51.5, 5.6, 7.1, M(["#6a2408", "#9a3c0c", "#cc5c10", "#f08418", "#ffac30", "#ffd870", "#fff0b0"], TX.noise(1.4, 0.14)));
      for (const k of [-0.62, 0, 0.62]) {
        const pts = [];
        for (let q = 0; q <= 8; q++) { const a = -1.35 + q / 8 * 2.7; pts.push([54 + Math.cos(a) * 5.4 * k, 51.5 + Math.sin(a) * 7]); }
        curve(pts, "#b84c0c");
      }
      line(51, 47.6, 50.4, 51.4, "#fff0c0", 2);
    });
    for (const s of [[52, 39.6], [57.4, 39.6], [54.8, 39]]) part(() => path([[54.4, 45], [s[0], s[1]]], 0.8, 0.4, leaf));
  });
  function whorl(cx, cy, n, len, wid, off) {
    const pr = ramp(petal);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + off;
      const P = (ang, r, sq) => [cx + Math.cos(a + ang) * r, cy + Math.sin(a + ang) * r * (sq || 1)];
      const pts = [[cx, cy], P(-0.55, len * 0.72, 0.92), P(-0.2, len * 0.95, 0.93), P(0.12, len * 1.02, 0.93),
        P(0.5, len * 1.01, 0.9), P(0.8, len * 0.94, 0.9), P(0.98, len * 0.74), P(0.9, wid)];
      part(() => {
        poly(pts, (l, u, v, x, y) => {
          const d = Math.hypot(u - cx, v - cy) / len;
          let t = Math.atan2(v - cy, u - cx) - a;
          t = Math.atan2(Math.sin(t), Math.cos(t));
          let k = 0.02 + d * 0.86 - (u - cx + v - cy) / len * 0.24;
          // ねじれた花びらの折り目
          if (t < -0.05) k -= 0.14 * cl(-t * 2, 0, 1) - 0.06;
          if (t > 0.55) k += 0.1;
          k += (vn(u * 0.9, v * 0.9) - 0.5) * 0.1;
          return pick(pr, k, x, y);
        });
        curve([[cx, cy], P(0.05, len * 0.5), P(0.32, len * 0.84, 0.93)], "#c4ccdc");
        curve([P(-0.5, len * 0.72, 0.9), P(-0.1, len * 0.94, 0.92), P(0.4, len * 0.97, 0.9)], "#ffffff");
      }, "#7c88a4");
    }
  }
  const flower = sprite(() => {
    whorl(30, 32, 6, 18.2, 9, 0.25);
    whorl(30, 32, 5, 11.8, 6, 0.9);
    part(() => {
      ell(30, 32, 5.6, 5.1, ["#a4a890", "#c8cbb8", "#eeeccf", "#fffde8", "#ffffff"]);
      const pts = [];
      for (let k = 0; k < 44; k++) { const a = k * 0.3, r = k * 0.11; pts.push([30 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.92]); }
      curve(pts, "#b4a868");
      for (let k = 0; k < 5; k++) curve([[30, 32], [30 + Math.cos(k * 1.256 + 0.4) * 4.6, 32 + Math.sin(k * 1.256 + 0.4) * 4.2]], "#d8d4a8");
    }, "#8c96ac");
  }, null);
  function scene(f, ph) {
    paste(foliage);
    const sway = Math.sin(ph) * 1.4;
    paste(flower, sway, 0);
    // 渦を描いて昇る香りの粒
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      const a = t * 9 + i;
      const x = 38 + Math.cos(a) * (5 + t * 9) + t * 8, y = 26 - t * 20 + Math.sin(a) * 3;
      for (let k = 1; k < 7; k++) {
        const tt = t - k * 0.012;
        if (tt < 0) break;
        const b = tt * 9 + i;
        fx(38 + Math.cos(b) * (5 + tt * 9) + tt * 8, 26 - tt * 20 + Math.sin(b) * 3, k < 4 ? "#f0b830" : "#e89828", k < 3 ? 2 : 1);
      }
      puff(x, y, 1.5 - t * 0.6, "#ffd860", "#e8a830", cl(t - 0.6, 0, 0.5));
      if (t < 0.7) fx(x - 0.5, y - 0.5, "#fffbe0", 2);
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return gardenia_hi;
},
function(){
const bilby_hi = (() => {
  // ミミナガバンディクート　12fps・48コマ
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

  const fur = ["#2c3450", "#3f4a6a", "#5c6a8c", "#7f8fac", "#a6b4cc", "#cbd6e6", "#eef4fc"];
  const pale = ["#8c8898", "#b9b4be", "#ded8da", "#f6f0ea", "#ffffff"];
  const pink = ["#8c3448", "#b85468", "#e07c8c", "#f6a6ac", "#ffd0cc"];
  const black = ["#0a0912", "#14121e", "#2a2838", "#45425a", "#6a6784"];
  // 毛並み：斜めに流れる細い毛
  const hair = (u, v) => (vn(u * 2.6 + v * 1.1, v * 0.8 - u * 0.35) - 0.5) * 0.34 + (vn(u * 0.4, v * 0.4) - 0.5) * 0.14;
  const F = M(fur, hair), Fd = M(fur.slice(0, 5), hair), P = M(pale, hair), Bk = M(black, hair);
  const tail = sprite(() => {
    part(() => {
      path([[20, 44], [12, 40], [9, 32]], 3.5, 2.7, Bk);
      path([[9, 31], [9, 25], [12, 20]], 3.1, 1, P);
      for (let k = 0; k < 9; k++) curve([[9.5 + (k % 3) - 1, 33 - k * 0.3], [8.6 + (k % 3), 30 - k * 0.4]], k % 2 ? "#ded8da" : "#2a2838");
    });
  });
  const farEar = sprite(() => {
    part(() => {
      path([[42, 28], [38, 18], [35, 13]], 3.7, 1.4, Fd);
      path([[40.6, 24], [38, 18.4], [36.2, 15.4]], 1.6, 0.6, pink.slice(0, 4));
    });
  });
  const body = sprite(() => {
    part(() => {
      ell(29, 45, 14.2, 12.2, F);
      ell(38, 42, 10.2, 10.2, F);
    });
    ell(34, 50, 9, 5, P);
    for (let k = 0; k < 22; k++) {
      const x = 18 + h2(k, 4) * 24, y = 35 + h2(k, 8) * 10;
      curve([[x, y], [x + 1.4, y + 0.3], [x + 2.4, y + 1.4]], k % 3 ? "#a6b4cc" : "#3f4a6a");
    }
  });
  const haunch = sprite(() => {
    part(() => {
      ell(25, 49, 8.2, 8.2, F);
      seg(25, 55, 33, 60, 2.9, 2.2, P);
      seg(27, 60.4, 36.4, 60.4, 1.9, 1.8, P);
      curve([[20, 44], [26, 43], [31.6, 47], [33, 52]], "#3f4a6a");
      for (const x of [33.6, 35.6]) line(x, 59.4, x + 0.4, 61.4, "#8c8898");
    });
  });
  const hx = 45, hy = 34;
  const head = sprite(() => {
    part(() => {
      ell(hx, hy, 9.6, 9.1, F);
      poly([[hx + 3, hy - 6], [hx + 16.4, hy + 3], [hx + 14, hy + 6.4], [hx + 2, hy + 8.2]], (l, u, v, x, y) => F(0.82 - (v - hy) / 14 - (u - hx) / 90, u, v, x, y));
    });
    ell(hx + 4, hy + 4.2, 7.2, 3.6, P);
    part(() => {
      ell(hx + 15.2, hy + 4, 2.3, 2.1, pink);
      dot(hx + 14.4, hy + 3, "#ffffff", 2);
    });
    curve([[hx + 9, hy + 5.4], [hx + 11.4, hy + 7.4], [hx + 13.6, hy + 9.6]], "#5c6a8c");
    curve([[hx + 9, hy + 4.4], [hx + 13, hy + 7], [hx + 17, hy + 7.6]], "#7f8fac");
    curve([[hx + 8, hy + 6], [hx + 9, hy + 9], [hx + 9.6, hy + 11.4]], "#7f8fac");
    ell(hx + 2.4, hy + 3.4, 1.8, 1.1, pink.slice(1));
  });
  function ear(tipDy) {
    part(() => {
      path([[hx - 1, hy - 6], [hx, hy - 14], [hx + 2, hy - 20 + tipDy]], 4.7, 1.6, F);
      path([[hx - 1, hy - 8], [hx, hy - 14], [hx + 1.2, hy - 17.4 + tipDy * 0.7]], 2.3, 0.8, pink);
      curve([[hx - 0.6, hy - 9], [hx - 0.2, hy - 13.6], [hx + 0.6, hy - 16 + tipDy * 0.6]], "#b85468");
    });
  }
  const ears = [ear.bind(null, 0), ear.bind(null, 1), ear.bind(null, 2), ear.bind(null, 3)].map(e => sprite(e));
  const ground = sprite(() => {
    part(() => {
      ell(36, 62, 24.5, 2.7, M(["#7c4c24", "#a8743c", "#c8924c", "#e4b66c", "#f8d89c"], TX.speck(0.8, 0.22)));
      for (let k = 0; k < 14; k++) dot(16 + h2(k, 2) * 40, 61 + h2(k, 7) * 2, k % 2 ? "#f8d89c" : "#7c4c24", 2);
    });
  });
  function scene(f, ph) {
    const hop = f < 24 ? Math.abs(Math.sin(f * Math.PI / 12)) * 7 : 0;
    const dig = f >= 24 ? Math.floor(f / 3) % 2 : 0;
    const lean = f >= 24 ? ease(24, 28, f) * 3 - ease(44, 47, f) * 3 : 0;
    const y = -hop;
    paste(ground);
    paste(tail, 0, y);
    paste(farEar, 0, y + lean * 0.8);
    part(() => seg(42, 48 + y, 45 + dig * 3, 58 + y - dig * 2, 2.9, 2.1, Fd));
    paste(body, 0, y + lean * 0.35);
    paste(haunch, 0, y);
    const dy = y + lean * 2;
    paste(head, 0, dy);
    paste(ears[Math.min(3, Math.max(0, Math.round((hop > 5 ? 2 : 0) + lean / 2)))], 0, dy);
    const ex = hx + 3.4, ey = hy + dy - 1.2;
    if (f % 24 === 11 || f % 24 === 12) curve([[ex - 2, ey], [ex, ey + 0.8], [ex + 2, ey]], "#251728", 2);
    else {
      part(() => ell(ex, ey, 2, 2.4, ["#0c0814", "#251728", "#5a3a58"]), "#3f4a6a");
      dot(ex - 1, ey - 1.4, "#ffffff", 2); dot(ex + 0.6, ey + 0.8, "#a884b0");
    }
    part(() => {
      seg(41, 47 + y + lean, 47 + dig * 4, 57 + y + dig * 3, 3.3, 2.2, F);
      ell(48 + dig * 4, 58 + y + dig * 2, 3.1, 2.3, P);
      for (const k of [0.4, 2]) line(48 + dig * 4 + k, 59 + y + dig * 2, 49 + dig * 4 + k, 60.4 + y + dig * 2, "#5c4a58");
    });
    if (f >= 26 && f < 46) {
      for (let i = 0; i < 12; i++) {
        const t = ((f * 2 + i * 7) % 16) / 16;
        const x = 51 - t * 4 + (i % 3) * 4 + t * (i % 2 ? 6 : -2), yy = 60 - Math.sin(t * Math.PI) * (5 + i % 4 * 2);
        puff(x, yy, i % 3 ? 0.65 : 0.95, "#e4b66c", "#a8743c", t * 0.4);
      }
    }
    if (f < 24 && hop < 3) {
      puff(15, 60.4, 1.7, "#f8d89c", "#c8924c", hop / 4);
      puff(12.4, 58.6, 1.1, "#f8d89c", "#c8924c", hop / 4);
      puff(11, 61, 0.9, "#e4b66c", "#a8743c", hop / 4);
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return bilby_hi;
},
function(){
const hotteok_hi = (() => {
  // 黒蜜入りホットク　12fps・48コマ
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

  const bread = ["#5c2408", "#8a3e10", "#b86018", "#de8a24", "#f4b23c", "#ffd66c", "#fff0ac"];
  const syrupC = ["#1c0806", "#2c0f0a", "#52200c", "#7c3710", "#ae581a", "#e8902c", "#ffc868"];
  const paper = ["#7c84a0", "#a9b0c4", "#cdd3e0", "#eceff5", "#ffffff"];
  const nutC = ["#6c3c14", "#a06a30", "#d6a05a", "#f4cc88", "#fff0c4"];
  const br = ramp(bread);
  const paperM = M(paper, TX.noise(1.6, 0.08));
  const syrup = M(syrupC, TX.noise(0.7, 0.2));
  const cake = sprite(() => {
    poly([[11, 33], [59, 33], [55, 46], [15, 46]], M(paper.slice(0, 4), TX.noise(0.3, 0.2)));
    part(() => {
      scan(9, 14, 61, 56, (u, v, x, y) => {
        const nx = (u - 35) / 26, ny = (v - 35) / 21, d = nx * nx + ny * ny;
        if (d > 1 + (vn(u * 0.5, v * 0.5) - 0.5) * 0.05) return 0;
        // 縁のふくらみ、焼き色のまだら、気泡
        const ix = (u - 34) / 21, iy = (v - 33) / 16, q = ix * ix + iy * iy;
        let k = 0.64 - nx * 0.14 - ny * 0.2;
        if (q > 1) k -= 0.1 + (d > 0.88 ? 0.16 : 0) + (ix + iy < -0.5 ? -0.22 : 0);
        else if (q > 0.84) k += ix + iy < 0 ? -0.04 : 0.14;
        const toast = vn(u * 0.19 + 3, v * 0.23);
        k -= Math.max(0, toast - 0.52) * 0.9 * (q < 1 ? 1 : 0.4);
        k += (vn(u * 0.9, v * 0.9) - 0.5) * 0.2;
        if (h2(x, y) > 0.955) k += 0.2;
        else if (h2(x, y) < 0.03) k -= 0.24;
        return pick(br, k, x, y);
      });
      for (const p of [[18, 30, 3.4], [46, 24, 4.4], [51, 40, 3.2], [23, 21, 2.6], [36, 18, 2], [17, 40, 2]]) {
        ell(p[0], p[1], p[2], p[2] * 0.6, M(["#8a3e10", "#b86018", "#c8701c", "#de8a24"], TX.noise(0.9, 0.35)));
        curve([[p[0] - p[2] * 0.7, p[1] + p[2] * 0.4], [p[0], p[1] + p[2] * 0.62], [p[0] + p[2] * 0.7, p[1] + p[2] * 0.4]], "#ffd66c");
      }
    });
  });
  const front = sprite(() => {
    part(() => {
      poly([[8, 41], [16, 45], [24, 43], [28, 47], [36, 48], [43, 45], [51, 47], [62, 40], [55, 59], [49, 63], [22, 63], [15, 59]], (l, u, v, x, y) => {
        const crease = Math.sin((u + v * (u < 35 ? -0.5 : 0.5)) * 0.62 + vn(u * 0.14, v * 0.14) * 3);
        return paperM(0.74 - (u - 35) / 130 - (v - 45) / 90 + crease * 0.1, u, v, x, y);
      });
      curve([[15, 45], [19, 53], [24, 62]], "#a9b0c4"); curve([[15.8, 45.6], [19.8, 53], [24.8, 62]], "#ffffff");
      curve([[56, 44], [52, 53], [47, 62]], "#a9b0c4"); curve([[55.2, 44.6], [51.2, 53], [46.2, 62]], "#ffffff");
      // 紙の朱い模様
      for (let x = 26.5; x < 47; x += 6.6) {
        for (const d of [[0, -1.6], [-1.6, 0], [1.6, 0], [0, 1.6]]) ell(x + d[0], 56.4 + d[1], 1.1, 1.1, ["#a84428", "#e8784c", "#ffb088"]);
        ell(x, 56.4, 0.8, 0.8, "#fff0c0");
      }
      curve([[20, 51], [35, 52.6], [50, 51.4]], "#e8a088", 2);
      curve([[21, 60.4], [35, 61], [49, 60.4]], "#e8a088");
    });
  });
  function nut(x, y, r, i) {
    part(() => {
      poly([[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.7, y - r * 0.7], [x + r, y + r * 0.2], [x + r * 0.2, y + r * 0.85], [x - r * 0.7, y + r * 0.6]], M(nutC, TX.noise(1.3, 0.4)));
      line(x - r * 0.4, y - r * 0.5, x + r * 0.4, y - r * 0.4, "#fff8dc");
    }, "#52200c");
  }
  function scene(f, ph) {
    paste(cake);
    const gap = 1 + Math.sin(ph * 2) * 0.5;
    part(() => {
      poly([[19, 34 - gap], [25, 27], [30, 30 - gap], [37, 25], [42, 30], [52, 28], [46, 35 + gap], [49, 40], [39, 38 + gap], [32, 43], [28, 37], [19, 37]], syrup);
      curve([[20, 34.2 - gap], [25, 27.8], [30, 30.8 - gap], [37, 26], [42, 30.8], [50.6, 28.8]], "#1c0806", 2);
    }, "#8a3e10");
    part(() => path([[24, 33], [30, 33.4], [36, 30], [43, 33]], 1.1, 1.1, syrupC.slice(2)), null);
    curve([[26, 31.4], [28, 31], [30, 31.6]], "#ffc868", 2);
    curve([[36.6, 28], [38, 28.2], [39.6, 29.4]], "#ffc868", 2);
    dot(42.6, 33, "#ffe4a8", 2);
    [[25, 34.6, 2.4], [34, 35.4, 2.9], [42.4, 32, 2.3], [31, 39.4, 1.9], [46.4, 31, 1.7], [38, 30, 1.6], [37, 37.4, 1.3], [22.6, 36, 1.2]].forEach((n, i) => nut(n[0], n[1], n[2], i));
    const t = f % 48;
    const len = t < 30 ? 3 + t * 0.35 : 3 + (48 - t) * 0.6;
    part(() => {
      seg(32, 41, 32, 43 + len, 2.4, 1.2, syrup);
      ell(32, 43 + len, 2.3, 2.7, syrup);
    });
    paste(front);
    if (len > 6) {
      part(() => { seg(32, 45.4, 32, 43 + len, 1.7, 1.1, syrup); ell(32, 43 + len, 2.3, 2.7, syrup); }, "#7c3710");
    }
    line(31.2, 45, 31.4, 42 + len, "#e8902c");
    dot(30.8, 42 + len, "#ffc868", 3); dot(30.8, 41.6 + len, "#fff0c8", 2);
    steam(23, 17, f, 0, 11);
    steam(36, 15, f, 9, 10);
    steam(49, 19, f, 17, 12);
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return hotteok_hi;
},
function(){
const train_conductor_hi = (() => {
  // 列車の車掌　12fps・48コマ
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

  const navy = ["#080d24", "#101838", "#1c2a5c", "#2c4284", "#4462ac", "#6c8cd0"];
  const gold = ["#6c3c08", "#a86c10", "#e0a41c", "#ffd23c", "#fff29a", "#ffffff"];
  const skin = ["#a45c48", "#d08868", "#f0b28c", "#ffd2aa", "#ffe6c8", "#fff6e8"];
  const glove = ["#8088a8", "#a8b0cc", "#d8deee", "#ffffff"];
  const hairC = ["#1c0c08", "#3a1c14", "#5c2e1c", "#8a4c28", "#c47c3c"];
  const wool = TX.weave(2, 0.1);
  const N1 = M(navy, wool), Sk = M(skin, TX.noise(0.5, 0.06));
  const legs = sprite(() => {
    part(() => {
      rr(26, 51, 8, 10.4, 1, N1); rr(37, 51, 8, 10.4, 1, N1);
      line(30, 52, 30, 60, "#2c4284"); line(41, 52, 41, 60, "#2c4284");
    });
    for (const x of [24, 36]) part(() => {
      rr(x, 59, 11, 5, 2, ["#08060c", "#141018", "#2c2636", "#4c4660", "#8c86a8"]);
      line(x + 2, 60.2, x + 5, 60, "#c8c4e0", 2);
      line(x + 0.6, 62.8, x + 10.4, 62.8, "#000000");
    });
  });
  const torso = sprite(() => {
    part(() => {
      poly([[26, 36], [45, 36], [49, 53], [22, 53]], (l, u, v, x, y) => N1(0.66 - (u - 35.5) / 40 - (v - 44) / 70, u, v, x, y));
      poly([[31, 36], [40, 36], [35.5, 43]], M(glove.slice(1)));
      poly([[34, 37], [37, 37], [36.2, 43], [35, 43]], M(["#7c1428", "#c82c40", "#f46470"]));
      curve([[29.4, 36.4], [32, 42], [35.5, 44.4], [39, 42], [41.6, 36.4]], "#4462ac", 2);
      line(35.5, 44, 35.5, 52.4, "#080d24", 2);
      for (const y of [45.4, 49.4]) for (const x of [32.6, 38.4]) ell(x, y, 1.1, 1.1, gold);
      line(22.6, 51.6, 48.4, 51.6, "#e0a41c", 2); line(22.8, 52.6, 48.2, 52.6, "#6c3c08");
      rr(40.6, 40.4, 4.4, 2.6, 0.4, gold.slice(1)); line(41.6, 41.6, 44, 41.6, "#6c3c08");
      curve([[25.6, 46], [27, 50], [30, 49]], "#101838"); curve([[45.4, 46], [44, 50], [41, 49]], "#101838");
    });
  });
  const head = sprite(() => {
    const hy = 26;
    part(() => {
      ell(35.5, hy, 12.1, 11.6, Sk);
      ell(23.5, hy + 1, 2.5, 3.1, Sk); ell(47.5, hy + 1, 2.5, 3.1, Sk);
      curve([[23, hy - 0.4], [24.4, hy + 1], [23.4, hy + 2.6]], "#d08868");
      curve([[48, hy - 0.4], [46.6, hy + 1], [47.6, hy + 2.6]], "#d08868");
    });
    part(() => {
      poly([[24, hy - 6], [47, hy - 6], [48, hy + 1], [45, hy - 1], [43, hy - 3.2], [38, hy - 2.4], [33, hy - 3.4], [28, hy - 3], [26, hy - 1], [23, hy + 1]], M(hairC, TX.wood(1.35, 0.9, 0.24)));
    });
    for (const x of [26, 39]) curve([[x + 0.4, hy - 0.8], [x + 2.6, hy - 1.6], [x + 5.4, hy - 0.8]], "#5c2e1c", 2);
    ell(27.4, hy + 6, 2.2, 1.3, ["#f08478", "#ff9c8c", "#ffc0ac"]);
    ell(43.8, hy + 6, 2.2, 1.3, ["#f08478", "#ff9c8c", "#ffc0ac"]);
    curve([[36, hy + 3.4], [36.8, hy + 4.6], [35.6, hy + 5]], "#d08868");
    curve([[32.6, hy + 6.4], [34, hy + 7.6], [36, hy + 8], [38, hy + 7.4], [39, hy + 6.2]], "#8c2c38", 2);
    part(() => {
      poly([[22, hy - 15], [28, hy - 19.4], [43, hy - 19.4], [49, hy - 15], [46, hy - 7], [25, hy - 7]], (l, u, v, x, y) => N1(0.62 - (u - 35.5) / 44 - (v - hy + 15) / 40 + (v < hy - 15 ? 0.14 : 0), u, v, x, y));
      curve([[22.6, hy - 14.8], [35.5, hy - 16.2], [48.4, hy - 14.8]], "#080d24");
      rect(25, hy - 10, 21.4, 3.2, M(gold, TX.wood(1.2, 0.8, 0.2)));
      line(25, hy - 8.6, 46.4, hy - 8.6, "#a86c10");
    });
    part(() => {
      poly([[24, hy - 6.4], [47, hy - 6.4], [44, hy - 3], [27, hy - 3]], M(["#05060e", "#0a0c1c", "#181c34", "#404870", "#8c98c8"]));
      curve([[28, hy - 4.8], [32, hy - 4.2], [36, hy - 4.4]], "#c8d0f0");
    });
    part(() => {
      ell(35.5, hy - 13, 2.9, 2.7, gold);
      ell(35.5, hy - 13, 1.2, 1.2, ["#7c1428", "#e83c48", "#ff9c9c"]);
    });
    for (const s of [-1, 1]) curve([[35.5 + s * 3.4, hy - 12], [35.5 + s * 5.6, hy - 12.4], [35.5 + s * 7, hy - 14.4]], "#ffd23c", 2);
  });
  function scene(f, ph) {
    const up = ease(6, 14, f) - ease(34, 42, f);
    const bob = up > 0.9 ? 0 : (1 - Math.cos(ph * 4)) / 2.4;
    paste(legs);
    paste(torso, 0, bob);
    // 切符ばさみを持つ手
    part(() => {
      seg(27, 39 + bob, 18, 47, 3.9, 3.3, N1);
      curve([[18.6, 43.4], [21.4, 46.4]], "#e0a41c", 4);
    });
    part(() => { ell(16, 48, 3.5, 3.3, glove); curve([[14, 47.4], [16, 48.4], [18.4, 47.6]], "#8088a8"); });
    const snip = f % 12 < 4 ? 0 : 2;
    const steel = M(["#3c4468", "#5a6288", "#98a2c0", "#c8d0e8", "#ffffff"], TX.brush(0.2));
    part(() => {
      seg(14, 47, 8, 41 - snip, 1.3, 1.7, steel);
      seg(14, 49, 7, 45 + snip, 1.3, 1.7, steel);
      dot(12.8, 47.6, "#251728", 3);
    });
    part(() => { rr(6.6, 41.6, 5.4, 4.4, 0.5, ["#c8a058", "#e8c880", "#fff0c0"]); line(7.6, 43, 10.8, 43, "#8c5c28"); line(7.6, 44.4, 9.8, 44.4, "#8c5c28"); });
    // 懐中時計
    const sw = Math.sin(ph * 3) * 2;
    curve([[33, 48], [37, 51], [41, 51]], "#a86c10", 2);
    curve([[41, 51], [41.6 + sw * 0.5, 52.6], [42 + sw, 54]], "#ffd23c", 2);
    part(() => {
      ell(42 + sw, 57.2, 4.2, 4.2, gold);
      ell(42 + sw, 57.2, 2.9, 2.9, ["#d8d0b8", "#fffdf0", "#ffffff"]);
      for (let k = 0; k < 12; k += 3) dot(42 + sw + Math.cos(k / 12 * 6.283) * 2.2, 57.2 + Math.sin(k / 12 * 6.283) * 2.2, "#6c3c08");
      line(42 + sw, 57.2, 42 + sw, 55.4, "#251728");
      line(42 + sw, 57.2, 43.4 + sw, 58.2, "#251728");
    });
    paste(head, 0, bob);
    const hy = 26 + bob;
    const blink = f % 48 === 24 || f % 48 === 25;
    for (const ex of [30.4, 41.4]) {
      if (blink) curve([[ex - 1.6, hy + 2], [ex, hy + 2.8], [ex + 1.6, hy + 2]], "#251728", 2);
      else {
        ell(ex, hy + 2.2, 1.7, 2.3, ["#140a18", "#251728", "#5a3c70"]);
        dot(ex - 0.9, hy + 0.8, "#ffffff", 2); dot(ex + 0.4, hy + 3.2, "#a890d0");
        curve([[ex - 2, hy + 0.2], [ex, hy - 0.6], [ex + 2, hy + 0.2]], "#3a1c14");
      }
    }
    // 敬礼する手
    const hxp = 55 - up * 6, hyp = 48 + bob - up * (28 + bob);
    const ex = 53 + up * 4, ey = 45 - up * 4;
    part(() => {
      seg(44, 39 + bob, ex, ey, 3.9, 3.5, N1);
      seg(ex, ey, hxp, hyp, 3.5, 3, N1);
    });
    line(hxp - 2 + up, hyp + 3.2, hxp + 2 + up, hyp + 3.2 - up, "#ffd23c", 3);
    part(() => {
      ell(hxp, hyp, 3.3, 3.3, glove);
      if (up > 0.5) {
        seg(hxp, hyp - 1, hxp - 6.2, hyp - 3.2, 2.1, 1.6, glove);
        curve([[hxp - 1, hyp - 1], [hxp - 5.6, hyp - 2.8]], "#8088a8");
      }
    });
    if (f >= 16 && f < 30) spark(58, 11, f % 6 < 3 ? 2.6 : 1.4, "#ffd23c");
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return train_conductor_hi;
},
function(){
const euglena_hi = (() => {
  // ミドリムシ　12fps・48コマ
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

  const bodyC = ["#0c3822", "#155a34", "#22854a", "#38b058", "#6cd460", "#b8f27c", "#eeffc0"];
  const br = ramp(bodyC);
  const chl = M(["#0c4028", "#14603a", "#1c7c42", "#2c9c4c", "#5cc054", "#a8e86c"], TX.noise(1.4, 0.3));
  const cx = 30, cy = 41, A = -0.62;
  const ux = Math.cos(A), uy = Math.sin(A);
  const at = (u, v) => [cx + ux * u - uy * v, cy + uy * u + ux * v];
  function scene(f, ph) {
    const pulse = Math.sin(ph * 4);
    const len = 21 + pulse * 2.2, wid = 10.5 - pulse * 1.4;
    // 鞭毛
    const pts = [at(len - 1, 0)];
    for (let i = 1; i <= 22; i++) {
      const t = i / 22;
      pts.push(at(len - 1 + i * 0.95 - t * t * 5, Math.sin(t * 8 - ph * 6) * (1.5 + t * 4)));
    }
    part(() => path(pts, 1.05, 0.55, ["#1c6c3c", "#3c9a58", "#56b868", "#a8ec98"]), "#0f4028");
    const half = u => {
      const t = u / len;
      return Math.abs(t) > 1 ? -1 : wid * Math.pow(1 - t * t, 0.72) * (1 + 0.12 * t) + 0.6;
    };
    part(() => {
      scan(5, 16, 55, 66, (u0, v0, x, y) => {
        const u = (u0 - cx) * ux + (v0 - cy) * uy, v = -(u0 - cx) * uy + (v0 - cy) * ux;
        const h = half(u);
        if (h < 0 || Math.abs(v) > h) return 0;
        const q = v / h;
        let l = 0.66 - q * 0.3 - u / len * 0.05;
        // 透ける膜：縁の光、らせん状の筋、細かな粒
        if (Math.abs(v) > h - 1.7) l += Math.abs(v) > h - 0.6 ? -0.34 : (q < 0 ? 0.24 : -0.08);
        const stripe = ((u + Math.asin(cl(q, -1, 1)) * wid * 0.9) % 3.4 + 3.4) % 3.4;
        if (stripe < 0.7) l -= 0.15;
        else if (stripe < 1.3) l += 0.07;
        l += (vn(u * 0.9 + 20, v * 0.9 + 20) - 0.5) * 0.22;
        if (h2(x, y) > 0.965) l += 0.2;
        return pick(br, l, x, y);
      });
    }, "#0b3020");
    // 葉緑体
    [[-12, -1], [-8, 4], [-5, -4], [8, 4], [10, -2], [-14, 3], [4, 5]].forEach((q, i) => {
      const p = at(q[0] + Math.sin(ph * 2 + i) * 0.8, q[1] * wid / 11);
      part(() => {
        ell(p[0], p[1], 2.8, 2.1, chl);
        dot(p[0] - 1.2, p[1] - 1.1, "#c8f884", 2);
      }, "#14603a");
    });
    // 核
    const n = at(-1, 1);
    part(() => {
      ell(n[0], n[1], 4.4, 4, M(["#2a5c6c", "#3a7c8c", "#58a8a8", "#90d4c4", "#d0f4e4"], TX.noise(1.2, 0.3)));
      ell(n[0] + 0.8, n[1] + 0.8, 1.5, 1.4, ["#1c4454", "#2a5c6c", "#4c8c94"]);
      dot(n[0] - 2, n[1] - 2, "#ffffff", 2);
    }, "#14603a");
    // 眼点
    const eye = at(len - 8, -2);
    part(() => {
      ell(eye[0], eye[1], 3.1, 2.9, ["#5c0814", "#8c1420", "#c8202c", "#f0443c", "#ff8a6c", "#ffd0b0"]);
      dot(eye[0] - 1.5, eye[1] - 1.5, "#ffffff", 3);
    }, "#0f4028");
    for (let k = -13; k < 9; k += 0.55) {
      const p = at(k * len / 21, -half(k * len / 21) + 2.3);
      if (((k + 13) % 6.6) < 5) fx(p[0], p[1], "#e4ffb4", k > -6 && k < 2 ? 2 : 1);
    }
    // 泡
    [[12, 0, 2.2], [57, 20, 2.4], [50, 33, 1.3], [20, 9, 1.4]].forEach(b => {
      const t = (f + b[1]) % 48;
      const x = b[0] + Math.sin(t / 48 * 12.566) * 1.5, y = 62 - t * 0.9;
      if (y < 9) return;
      const r = b[2];
      for (let a = 0; a < 26; a++) {
        const an = a / 26 * 6.283;
        fx(x + Math.cos(an) * r, y + Math.sin(an) * r, a < 7 ? "#3c90c8" : a < 14 ? "#5cb4e0" : "#8fd4f4");
      }
      fx(x - r * 0.45, y - r * 0.45, "#ffffff", r > 2 ? 3 : 2);
      fx(x + r * 0.4, y + r * 0.35, "#d8f4ff");
    });
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return euglena_hi;
},
function(){
const slit_lamp_hi = (() => {
  // 細隙灯顕微鏡　12fps・48コマ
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

  const bodyC = ["#5a6488", "#7c88a8", "#a8b4cc", "#d0d8e8", "#eef2fa", "#ffffff"];
  const dark = ["#0c0e1c", "#181a2c", "#2c3048", "#474e70", "#727ca0", "#a8b0d0"];
  const teal = ["#083848", "#12607a", "#1c8ca8", "#3cc0d0", "#90ecf0", "#e0ffff"];
  const lens = ["#0c2c50", "#1a5a8c", "#3c9cd0", "#a8ecff", "#ffffff"];
  const paint = M(bodyC, TX.brush(0.08)), D = M(dark, TX.noise(1.6, 0.16));
  const unit = sprite(() => {
    part(() => {
      poly([[10, 52], [60, 52], [64.4, 58], [5.6, 58]], M(bodyC.slice(1), TX.speck(0.9, 0.08)));
      line(10.4, 52.4, 59.6, 52.4, "#ffffff", 2);
      rect(5.6, 58, 59, 5.4, M(["#282e4c", "#3c4466", "#545e84", "#7480a8"], TX.brush(0.2)));
      line(8, 59, 62, 59, "#a8b4dc"); line(8, 62.4, 62, 62.4, "#282e4c");
      for (let x = 24; x < 46; x += 2) line(x, 60.2, x, 61.6, "#282e4c");
    });
    for (const x of [11, 59]) part(() => ell(x, 63, 3.1, 1.5, D));
    // 顎台と額当て
    part(() => {
      for (const x of [8, 23]) { rect(x, 12, 3.2, 42, paint); line(x + 0.9, 14, x + 0.9, 52, "#ffffff"); }
      rr(7, 8, 20.4, 6.2, 3, paint);
      for (const x of [9.6, 24.6]) { dot(x, 11, "#5a6488", 3); dot(x, 11, "#ffffff"); dot(x, 30, "#5a6488", 2); }
    });
    part(() => { rr(11, 13, 12.2, 4.2, 2, teal); line(13, 14.2, 20, 14.2, "#e0ffff"); });
    part(() => {
      rr(9, 36, 16.2, 5.2, 2.4, teal);
      curve([[11, 37.6], [17, 39], [23, 37.6]], "#e0ffff");
      rect(14, 41, 6.2, 11, paint);
      for (let y = 43; y < 50; y += 1.8) line(14.4, y, 19.6, y, "#7c88a8");
    });
    part(() => { rr(12, 45, 10.4, 3.2, 1, D); line(13, 46, 21, 46, "#a8b0d0"); });
    // 光源の塔
    part(() => {
      rect(36, 36, 8.2, 18, paint);
      rr(34, 17, 9.2, 21, 3, paint);
      rr(33, 9, 11.2, 10.4, 4, D);
      line(36, 24, 36, 34, "#ffffff", 2);
      line(34.4, 37.6, 42.6, 37.6, "#5a6488"); line(36.4, 51, 43.8, 51, "#7c88a8");
      for (let y = 11.6; y < 17.4; y += 1.7) line(36, y, 42, y, "#8c98c0");
    });
    rect(33.6, 25, 3, 9, M(["#d8f4ff", "#ffffff"])); line(33, 25, 33, 34, "#12607a", 2);
    // 双眼顕微鏡
    part(() => {
      rect(47, 33, 7.2, 21, paint);
      rr(40, 24, 18.2, 12.2, 4, paint);
      line(43, 27, 54, 27, "#ffffff"); curve([[41, 33.6], [49, 34.8], [57, 33.6]], "#7c88a8");
      dot(45, 30.4, "#40d890", 3);
      rr(48, 31, 7, 2, 0.6, D);
    });
    for (const p of [[53, 27, 63, 20], [54, 33, 63, 28]]) {
      part(() => {
        seg(p[0], p[1], p[2], p[3], 3, 3.5, D);
        for (const q of [0.35, 0.55]) {
          const x = p[0] + (p[2] - p[0]) * q, y = p[1] + (p[3] - p[1]) * q;
          line(x - 1.6, y - 2.2, x + 1.6, y + 2.2, "#727ca0");
        }
      });
    }
    for (const y of [19.5, 27.5]) part(() => { ell(63, y, 2, 3, lens); dot(62.2, y - 1.6, "#ffffff", 2); });
    part(() => ell(41, 30, 3.1, 4.7, D));
    part(() => { ell(40, 30, 1.7, 3.1, lens); dot(39.4, 28.4, "#ffffff", 2); });
    part(() => {
      ell(50, 45, 4.1, 4.1, D);
      for (let k = 0; k < 14; k++) dot(50 + Math.cos(k / 14 * 6.283) * 3.3, 45 + Math.sin(k / 14 * 6.283) * 3.3, "#727ca0");
      dot(48.6, 43, "#c8d0f0", 2);
    });
  });
  function scene(f, ph) {
    const sweep = Math.sin(ph * 2) * 5;
    paste(unit);
    line(50, 45, 50 + Math.cos(ph * 2) * 2.6, 45 + Math.sin(ph * 2) * 2.6, "#e8ecff", 2);
    part(() => {
      seg(34, 52, 30 + sweep * 0.4, 44, 1.25, 1.25, paint);
      ell(30 + sweep * 0.4, 43, 2.9, 2.9, D);
      dot(29 + sweep * 0.4, 42, "#c8d0f0", 2);
    });
    // 青白い縦の細い光
    const x = 18 + sweep;
    for (let y = 17.4; y <= 35.4; y += 0.4) {
      const edge = Math.min(y - 17.4, 35.4 - y);
      fx(x, y, "#ffffff", 2);
      fx(x + 0.9, y, "#bff4ff");
      if (edge > 1) {
        const k = Math.floor(y * Z + f) % 2;
        fx(x - 0.5 - k * 0.4, y, "#63d4ff");
        fx(x + 1.4 + k * 0.4, y, "#63d4ff");
      }
    }
    for (let y = 19; y <= 33; y += 3.4) fx(x - 2.4 - ((f + Math.round(y)) % 2) * 0.6, y, "#9ce4ff");
    for (let k = 33; k > x + 3; k -= 2.2) {
      fx(k - (f % 4) * 0.55, 23, "#7cdcff", 2);
      fx(k - 0.9 - (f % 4) * 0.55, 23, "#bff4ff");
    }
    spark(33.6, 23.4, f % 12 < 6 ? 1.6 : 1, "#bff4ff");
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return slit_lamp_hi;
}
]);
