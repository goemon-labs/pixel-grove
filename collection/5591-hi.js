window.pixelBatch("5591-hi",[
function(){
const incline_cart_hi = (() => {
  // 斜面の台車実験　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const PLY = M(["#5a3414", "#8a5422", "#ba7a34", "#e0a454", "#f8cc84", "#ffe4b0"], T.wood(31, 1.2));
  const PLYV = M(["#3a2008", "#5a3414", "#8a5422", "#ba7a34"], T.wood(90, 1.2));
  const STL = M(["#3a3f58", "#646c8c", "#98a0bc", "#ccd2e6", "#ffffff"], T.metal(0, 1));
  const RD = M(["#5a0810", "#8a101c", "#c8242c", "#f0483c", "#ff8a70", "#ffc0a8"], T.grain(0.4));
  const YL = M(["#8a5a08", "#eeb818", "#ffe060", "#fff8b0"], T.metal(31, 0.8));
  const DOT = M(["#102c70", "#1a48a0", "#3484e8", "#a8d8ff"]);
  const TYRE = M(["#0c0c14", "#181824", "#2c2c40", "#4a4a64", "#70708c"]);
  const p0 = hex("#5a3414"), p4 = hex("#f8cc84"), hi = hex("#ffb0a0"), sp = hex("#8ab8e8"), sp2 = hex("#c4dcf8"), dn = hex("#101c48"), hub = hex("#ccd2e6"), ye = hex("#ffe36b"), mk = hex("#4a2a10");
  function scene(f) {
    const t = (f + 33) % N;
    const x0 = 9, y0 = 23, x1 = 58, y1 = 52;
    const len = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / len, s = (y1 - y0) / len;
    const at = (d, h) => [x0 + c * d + s * h, y0 + s * d - c * h];
    layer(() => { poly([[11, 27], [21, 33], [21, 58], [11, 58]], PLYV, 1.2); });
    for (const q of [[[13, 30], [19, 56]], [[19, 35], [13, 56]]]) { line(q[0][0], q[0][1], q[1][0], q[1][1], p0, 4); line(q[0][0] + 0.3, q[0][1], q[1][0] + 0.3, q[1][1], hex("#ba7a34"), 2); }
    for (const q of [[13.4, 31], [18.6, 36], [13.4, 55], [18.6, 55]]) { ell(q[0], q[1], 0.9, 0.9, STL); }
    layer(() => { rect(8, 57, 53.4, 5.4, STL, 1.4, 1.3); });
    for (let x = 12; x < 58; x += 4) { line(x, 58.2, x, 59.4, hex("#3a3f58"), 1); }
    for (const x of [10.6, 58]) ell(x, 60, 0.9, 0.9, hex("#3a3f58"));
    layer(() => { poly([at(-1, 0), at(len + 1, 0), at(len + 1, -7), at(-1, -7)], PLY, 1.2, 0.62); });
    line(at(0, -0.7)[0], at(0, -0.7)[1], at(len, -0.7)[0], at(len, -0.7)[1], p4, 2);
    line(at(0, -5.8)[0], at(0, -5.8)[1], at(len, -5.8)[0], at(len, -5.8)[1], p0, 1);
    // 目盛り
    for (let d = 3, k = 0; d < len; d += 2.6, k++) { const a = at(d, -5.6), b = at(d, k % 4 ? -4.8 : -4); line(a[0], a[1], b[0], b[1], mk, 1); }
    const u = clamp(t / 36, 0, 1);
    const dist = 9 + u * u * (len - 19);
    for (let k = 0; k <= 5; k++) {
      const uk = k / 6;
      if (t >= uk * 36) {
        const q = at(9 + uk * uk * (len - 19), -2.8);
        const grow = t - uk * 36 < 3 ? 2.1 : 1.6;
        layer(() => { ell(q[0], q[1], grow, grow, DOT); }, dn);
        dot(q[0] - 0.5, q[1] - 0.5, WHITE, 1);
      }
    }
    const fade = t >= 44;
    const d = fade ? 9 : dist;
    if (!fade || t % 2 === 0) {
      origin(at(d, 8)[0], at(d, 8)[1]);
      layer(() => { poly([at(d - 9, 4), at(d + 9, 4), at(d + 9, 9.6), at(d + 7.6, 11), at(d - 7.6, 11), at(d - 9, 9.6)], RD, 1.5, 0.56); });
      layer(() => { poly([at(d - 6, 11), at(d + 2, 11), at(d + 1, 15), at(d - 5, 15)], YL, 1.2, 0.56); });
      line(at(d - 3.6, 12)[0], at(d - 3.6, 12)[1], at(d - 3.2, 14)[0], at(d - 3.2, 14)[1], hex("#8a5a08"), 2);
      line(at(d - 1, 12)[0], at(d - 1, 12)[1], at(d - 0.6, 14)[0], at(d - 0.6, 14)[1], hex("#8a5a08"), 2);
      line(at(d - 7.6, 9.4)[0], at(d - 7.6, 9.4)[1], at(d + 7.6, 9.4)[0], at(d + 7.6, 9.4)[1], hi, 2);
      line(at(d - 8, 6.4)[0], at(d - 8, 6.4)[1], at(d + 8, 6.4)[0], at(d + 8, 6.4)[1], hex("#ffffff"), 1);
      for (const w of [-6, 6]) {
        const q = at(d + w, 3.5);
        layer(() => { ell(q[0], q[1], 3.7, 3.7, TYRE); });
        ell(q[0], q[1], 2.2, 2.2, STL);
        const a = d / 3.6;
        for (let k = 0; k < 3; k++) { const b = a + k * TAU / 3; line(q[0], q[1], q[0] + Math.cos(b) * 2, q[1] + Math.sin(b) * 2, hex("#3a3f58"), 1); }
        ell(q[0], q[1], 0.8, 0.8, hub);
        dot(q[0] + Math.cos(a) * 2.9, q[1] + Math.sin(a) * 2.9, WHITE, 2);
      }
      OX = 0; OY = 0;
      if (t > 14 && t < 44) {
        for (let k = 0; k < 3; k++) {
          const l = 3 + u * 6 - k, a = at(d - 11, 6 + k * 3), b = at(d - 11 - l, 6 + k * 3), m = at(d - 11 - l * 0.45, 6 + k * 3);
          fxline(a[0], a[1], m[0], m[1], sp, 2);
          fxline(m[0], m[1], b[0], b[1], sp2, 1);
        }
      }
    }
    if (t >= 36 && t < 42) { const q = at(len - 2, 8); spark(Math.min(59, q[0]), q[1], 3 - ((t - 36) >> 1), WHITE, ye); }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return incline_cart_hi;
},
function(){
const vyshyvanka_shirt_hi = (() => {
  // 刺繍シャツのヴィシヴァンカ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const linTex = (x, y) => ((x & 1) && (y & 3) === 1 ? -0.09 : (y & 1) && (x & 3) === 2 ? 0.07 : ns(x, y >> 2) * 0.12);
  const LINEN = M(["#8c7458", "#a89070", "#c4ac88", "#e6d4ae", "#f8ecce", "#fffaea"], linTex);
  const TAS = M(["#5a0610", "#7a0c18", "#c4182c", "#f0483c", "#ff8a70"], T.fur(90, 1));
  const CORD = M(["#8a101c", "#d8242c", "#ff7a6a"]);
  const RD = hex("#c4182c"), RDH = hex("#e8404c"), BK = hex("#1c1420"), BKH = hex("#443450"), ghost = hex("#d8c49c"), edge = hex("#ff8a70");
  const l1 = hex("#c4ac88"), l2 = hex("#e6d4ae"), l4 = hex("#fffaea"), l0 = hex("#8c7458"), ye = hex("#ffd23a");
  function scene(f) {
    const p = f / N, sway = Math.sin(p * TAU * 2);
    const t = (f + 36) % N;
    layer(() => { poly([[21, 12], [15, 15], [11, 20], [8, 34], [5, 49], [15, 52], [19, 40], [23, 29]], LINEN, 1.6, 0.66); });
    layer(() => { poly([[47, 12], [53, 15], [57, 20], [60, 34], [63, 49], [53, 52], [49, 40], [45, 29]], LINEN, 1.6, 0.54); });
    for (const q of [[[20, 18], [15, 30], [13, 38]], [[21, 26], [17, 36]], [[48, 18], [53, 30], [55, 38]], [[47, 26], [51, 36]]]) {
      for (let i = 0; i + 1 < q.length; i++) { line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], l1, 2); line(q[i][0] - 0.8, q[i][1], q[i + 1][0] - 0.8, q[i + 1][1], l4, 1); }
    }
    layer(() => {
      scan(19, 8, 49, 61, (lx, ly, x, y) => {
        if (ly < 8 || ly > 61.4) return 0;
        let l, r;
        if (ly < 11) { l = 28 - (ly - 8) * 7 / 3; r = 40 + (ly - 8) * 7 / 3; }
        else if (ly < 30) { l = 21 + (ly - 11) / 19; r = 68 - l; }
        else { l = 22 - (ly - 30) * 3 / 31; r = 68 - l; }
        if (lx < l || lx > r) return 0;
        let v = 0.74 - (lx - 34) * 0.008 + Math.sin(lx * 0.55 + Math.sin(ly * 0.09) * 1.5) * 0.07 * clamp((ly - 30) / 12, 0, 1);
        if (lx - l < 1.4) v += 0.14; else if (r - lx < 1.6) v -= 0.22;
        return pick(LINEN, v, x, y);
      });
    });
    for (const x of [26, 42]) line(x, 46, x + (x < 34 ? -2 : 2), 59, l1, 2);
    line(23, 31, 25, 37, l2, 2); line(45, 31, 43, 37, l1, 2);
    layer(() => { poly([[28, 7], [40, 7], [37, 12], [34, 13], [31, 12]], M(["#3a2a1c", "#5a4432", "#8c7458", "#a89070"], linTex), 0.8, 0.4); });
    const front = 60 - t * 1.6;
    const stitch = (x, y, c) => {
      const X = Math.round(P(x) - 1.2), Y = Math.round(P(y) - 1.2);
      if (!(t >= 38 || y >= front)) { set(X, Y, ghost); set(X + 1, Y + 1, ghost); return; }
      const hot = t < 38 && y < front + 3;
      const main = hot ? edge : c, hl = hot ? WHITE : c === RD ? RDH : BKH;
      set(X, Y, hl); set(X + 1, Y + 1, main); set(X + 2, Y + 2, main); set(X + 2, Y, main); set(X, Y + 2, main); set(X + 1, Y, main); set(X + 1, Y + 2, main);
    };
    const block = (ox, oy, rows) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") stitch(ox + i, oy + j, row[i] === "r" ? RD : BK);
      });
    };
    const motif = ["..r.r..", ".rkrkr.", "rk.r.kr", ".rrkrr.", "rk.r.kr", ".rkrkr.", "..r.r.."];
    for (let y = 13; y < 41; y++) { stitch(29.8, y, RD); stitch(38.2, y, RD); }
    for (let k = 0; k < 4; k++) block(31, 13 + k * 7, motif);
    for (let x = 25; x <= 43; x++) { if (x > 29 && x < 39) continue; stitch(x, 11 + (x % 2), RD); stitch(x, 13.2 - (x % 2), BK); }
    for (let x = 21; x <= 47; x++) {
      stitch(x, 53.8, RD); stitch(x, 59.2, RD);
      const k = x % 6;
      stitch(x, 55.2 + (k < 4 ? k : 6 - k) * 0.95, BK);
      stitch(x, 57.8 - (k < 4 ? k : 6 - k) * 0.95, RD);
    }
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const cx = 34 + side * (19 + k * 1.3), cy = 23 + k * 6;
        block(Math.round(cx - 3), cy - 3, ["...r...", "..rkr..", ".rk.kr.", "..rkr..", "...r..."]);
      }
      for (let i = -4; i <= 4; i++) {
        const x = 34 + side * 25 + i, y = 45 - side * i * 0.3;
        stitch(x, y, RD); stitch(x, y + 3.2, BK); stitch(x, y + 1 + (i & 1), RD);
      }
    }
    for (const side of [-1, 1]) {
      const ex = 34 + side * 6 + sway * 2.5, ey = 27 + side * 2;
      layer(() => {
        path([[34, 13], [34 + side * 1.6 + sway * 0.4, 16.6], [34 + side * 3 + sway, 20], [34 + side * 4.8 + sway * 1.8, 24], [ex, ey]], 0.65, 0.65, CORD);
        poly([[ex - 1, ey], [ex + 1, ey], [ex + 3 + sway * 0.5, ey + 7], [ex + 1 + sway * 0.5, ey + 6.2], [ex + sway * 0.5, ey + 7.4], [ex - 1.4 + sway * 0.5, ey + 6.2], [ex - 3 + sway * 0.5, ey + 7]], TAS, 0.7);
      }, hex("#3a0610"));
      for (let k = -1; k <= 1; k++) line(ex + k * 0.4, ey + 2, ex + k * 1.6 + sway * 0.5, ey + 6, hex("#7a0c18"), 1);
      ell(ex, ey + 0.6, 1.3, 1.1, M(["#c88c10", "#ffd23a", "#fff6a8"]));
    }
    if (t >= 38 && t < 46) { spark(10, 10, 2, WHITE, hex("#ffe36b")); spark(58, 57, 1, WHITE); }
    void l0; void ye;
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vyshyvanka_shirt_hi;
},
function(){
const overheat_gauge_hi = (() => {
  // 武器の過熱ゲージ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = M(["#10121c", "#1c1e2e", "#343850", "#545a78", "#8890ac", "#c4cce0", "#f4f8ff"], T.metal(90, 0.9));
  const GLASSB = M(["#08060e", "#14101e", "#241c34"]);
  const SM1 = M(["#3c3c50", "#54546a", "#7c7c94", "#a8a8bc", "#d4d4e0"], T.stone(0.5));
  const SM2 = M(["#62627a", "#7c7c94", "#a8a8bc", "#d4d4e0", "#f4f4fc"], T.stone(0.4));
  const ICEB = M(["#10305c", "#1c4a78", "#3c9ae8", "#c4ecff", "#ffffff"]);
  const PAL = {
    blue: ["#10388c", "#1c58b8", "#3c9ae8", "#a4e4ff", "#e4f8ff"], red: ["#6a0814", "#9c1020", "#e42c28", "#ff8a6a", "#ffd0b0"],
    orange: ["#802c04", "#b04808", "#f87c14", "#ffc060", "#ffe8b0"], yellow: ["#8a5c04", "#b88408", "#ffc820", "#fff08c", "#fffcd8"]
  };
  for (const k in PAL) PAL[k] = PAL[k].map(hex);
  const F0 = [["#e4281c", "#ff9a1c", "#fff08c"], ["#1c4a78", "#2c6aa0", "#58a0d0"], ["#4a3040", "#6a4450", "#8a6060"]].map(a => a.map(hex));
  const n0 = hex("#0a0a14"), tick = hex("#f4f8ff"), tick2 = hex("#8890ac"), ye = hex("#ffe36b"), or = hex("#ff6a26"), ib = hex("#58b8ff"), ib2 = hex("#a4e4ff"), ib3 = hex("#e4f8ff"), se = hex("#34344a"), hz = hex("#ffc820");
  function scene(f) {
    const t = (f + 20) % N;
    const rise = ease(0, 26, t), cool = ease(34, 47, t);
    const level = clamp(0.12 + rise * 0.88 - cool * 0.88, 0.12, 1);
    const hot = t >= 24 && t < 37;
    const shake = hot ? (f % 2 ? 0.6 : 0) : 0;
    const x = 24 + shake;
    const tube = (cx, hw) => (v, px0, py) => {
      const u = ((px0 + 0.5) / Z - 0.5 - cx + hw) / (hw * 2);
      const k = u < 0.08 ? 0.3 : u < 0.3 ? 0.55 + (u - 0.08) * 2 : u < 0.55 ? 0.95 - (u - 0.3) * 1.5 : u < 0.86 ? 0.55 - (u - 0.55) : 0.34;
      return pick(STEEL, k, px0, py);
    };
    origin(shake, 0);
    layer(() => { rect(x - 7, 6, 15, 8, tube(x, 7.5), 0.4, 0); rect(x - 9, 5, 19, 3, tube(x, 9.5), 1, 0); });
    layer(() => { rect(x - 9, 13, 19, 40, tube(x, 9.5), 1, 0); });
    layer(() => { rect(x - 11, 52, 23, 5, tube(x, 11.5), 1.2, 0); });
    layer(() => { rect(x - 8, 57, 17, 6, tube(x, 8.5), 1.4, 0); });
    OX = 0; OY = 0;
    for (const y of [9, 11, 59, 61]) line(x - (y < 30 ? 6.6 : 7.6), y, x + (y < 30 ? 7 : 8), y, n0, 1);
    ell(x, 6, 4.2, 1.4, STEEL); ell(x, 6, 3.2, 1, n0);
    layer(() => { rect(x - 5.4, 14.6, 11.8, 36.8, GLASSB, 2.4, 0.8); });
    const blue = t >= 37;
    const top = 50 - level * 34;
    scan(x - 4, top, x + 4, 49, (lx, ly, px0, py) => {
      const dx = lx - x;
      if (dx < -4.3 || dx > 4.3 || ly < top - 0.3 + Math.sin(lx * 1.6 + f * 1.3) * 0.35 || ly > 49.4) return 0;
      const h = (50 - ly) / 34;
      let r = blue ? PAL.blue : h > 0.72 ? PAL.red : h > 0.45 ? PAL.orange : PAL.yellow;
      let k = dx < -3.2 ? 1 : dx < -1.4 ? 3 : dx < 1.8 ? 2 : dx < 3.4 ? 1 : 0;
      if (hot && f % 4 < 2) k = Math.min(4, k + 1);
      if ((py % 8) < 2 && k > 0) k--;
      return r[k];
    });
    line(x - 3.8, top + 0.2, x + 3.8, top + 0.2, blue ? ib3 : hex("#fff8c4"), 2);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 7) % 12) / 12, by = 49 - u * (49 - top);
      if (by > top + 1) fxdot(x - 1.6 + (k * 3) % 5, by, blue ? ib3 : hex("#fff8c4"), k % 2 ? 2 : 1);
    }
    for (let y = 18; y <= 46; y += 2.5) line(x + ((y - 18) % 5 < 0.1 ? 2.4 : 3.6), y, x + 4.6, y, (y - 18) % 5 < 0.1 ? tick : tick2, 1);
    line(x - 3.4, 17, x - 3.4, 30, WHITE, 1);
    for (const y of [15.4, 54.4]) for (const dx of [-7, 7]) { ell(x + dx, y, 1.1, 1.1, STEEL); line(x + dx - 0.6, y + 0.4, x + dx + 0.6, y - 0.4, n0, 1); }
    for (let k = 0; k < 6; k++) poly([[x - 9 + k * 3.2, 52.8], [x - 7.6 + k * 3.2, 52.8], [x - 9 + k * 3.2, 56], [x - 10.4 + k * 3.2, 56]], hz, 0);
    const blink = hot && f % 6 < 4;
    layer(() => { rect(42, 38, 20.6, 22.6, STEEL, 2.4, 1.5); });
    rect(44, 40, 16.6, 18.6, GLASSB, 1.2, 0.8);
    for (const q of [[43, 39], [61.4, 39], [43, 59.4], [61.4, 59.4]]) dot(q[0], q[1], STEEL.r[10], 2);
    const F = blink ? F0[0] : blue ? F0[1] : F0[2];
    const lick = blink || hot ? Math.sin(f * 2.1) * 0.8 : 0;
    layer(() => { poly([[52 + lick, 41.6], [53.4, 45], [55, 47], [57, 45.4 - lick], [57.4, 49], [58.2, 52], [56, 56], [52, 57], [48, 56], [46, 52], [46.4, 49], [47, 46.4 + lick], [49, 49], [50, 45]], F[0], 0); }, hex("#14101e"));
    poly([[52, 46.6], [53.6, 49.4], [55, 52], [54, 55], [52, 55.8], [50, 55], [49, 52], [50.4, 50]], F[1], 0);
    poly([[52, 50.6], [53.2, 53], [52.6, 55], [51.4, 55], [50.8, 53.4]], F[2], 0);
    const smoke = ease(24, 30, t) - ease(40, 46, t);
    if (smoke > 0.1) {
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 6) % 24) / 24;
        const sx = 50 + Math.sin(u * TAU + k) * 3 + u * 4, sy = 34 - u * 24;
        const r = (1.5 + u * 4) * smoke;
        layer(() => {
          ell(sx, sy, r, r * 0.85, u < 0.5 ? SM1 : SM2);
          ell(sx - r * 0.6, sy + r * 0.3, r * 0.55, r * 0.5, u < 0.5 ? SM1 : SM2);
          ell(sx + r * 0.5, sy - r * 0.35, r * 0.55, r * 0.5, u < 0.5 ? SM1 : SM2);
        }, se);
      }
      for (const q of [[9, 12], [38, 9], [10, 27]]) if ((f + q[0]) % 8 < 4) spark(q[0], q[1], 2, ye, or);
    } else {
      layer(() => { ell(52, 29, 3.2, 3.2, ICEB); });
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 - Math.PI / 2, ex = 52 + Math.cos(a) * 7.4, ey = 27 + Math.sin(a) * 7.4;
        fxline(52, 27, ex, ey, ib, 2);
        for (const d of [-0.7, 0.7]) fxline(52 + Math.cos(a) * 4.6, 27 + Math.sin(a) * 4.6, 52 + Math.cos(a) * 4.6 + Math.cos(a + d) * 2.4, 27 + Math.sin(a) * 4.6 + Math.sin(a + d) * 2.4, ib2, 1);
      }
      if (blue) spark(12, 12, 2, WHITE, ib2);
      spark(52, 27, 2, ib3, ib);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return overheat_gauge_hi;
},
function(){
const retiarius_net_hi = (() => {
  // 闘士の重り付き投網　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const ROPE = ["#4a2c10", "#6a4420", "#a87838", "#d8ac60", "#f8dc98"].map(hex);
  const ROPEM = M(["#4a2c10", "#6a4420", "#a87838", "#d8ac60", "#f8dc98"], (x, y) => (((x + y) % 5) < 2 ? -0.2 : 0.08));
  const LEAD = M(["#1c1e30", "#2a2c40", "#4c506c", "#7c82a0", "#b4bcd4", "#eef2ff"], T.stone(0.45));
  const w1 = hex("#8aa8d8"), w2 = hex("#e4f0ff"), l4 = hex("#eef2ff"), l1 = hex("#4c506c");
  function scene(f) {
    const p = f / N;
    const open = 0.5 + 0.5 * Math.cos(p * TAU);
    const spin = p * TAU * 1 + Math.sin(p * TAU) * 1.2;
    const R = 10 + open * 16, cx = 34, cy = 33 + (1 - open) * 2;
    const tw = (1 - open) * 2.4;
    const at = (k, u) => {
      const a = k / 10 * TAU + spin + tw * u;
      const sag = 1 + (1 - open) * 0.12 * Math.sin(u * Math.PI * 3 + k);
      return [cx + Math.cos(a) * R * u * sag, cy + Math.sin(a) * R * u * (0.62 + (1 - open) * 0.28) * sag];
    };
    const rope = (a, b, c) => {
      fxline(a[0] + 0.5, a[1] + 0.7, b[0] + 0.5, b[1] + 0.7, ROPE[0], 2);
      const X0 = P(a[0]), Y0 = P(a[1]), X1 = P(b[0]), Y1 = P(b[1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(X0 + (X1 - X0) * i / n - 1), y = Math.round(Y0 + (Y1 - Y0) * i / n - 1);
        const tw1 = ((x + y) % 5) < 2;
        fx(x, y, ROPE[tw1 ? c - 1 : Math.min(4, c + 1)]); fx(x + 1, y, ROPE[tw1 ? c - 1 : c]);
        fx(x, y + 1, ROPE[c]); fx(x + 1, y + 1, ROPE[c - 1]);
      }
    };
    for (let ring = 1; ring <= 4; ring++) {
      const u = ring / 4;
      for (let k = 0; k < 10; k++) {
        const a = at(k, u), b = at(k + 1, u), m = at(k + 0.5, u * 0.92);
        const q1 = at(k + 0.25, u * 0.945), q3 = at(k + 0.75, u * 0.945), c = ring === 4 ? 3 : 2;
        rope(a, q1, c); rope(q1, m, c); rope(m, q3, c); rope(q3, b, c);
      }
    }
    for (let k = 0; k < 10; k++) {
      for (let j = 0; j < 8; j++) rope(at(k, j / 8), at(k, (j + 1) / 8), 3);
    }
    // 結び目
    for (let ring = 1; ring <= 3; ring++) for (let k = 0; k < 10; k++) { const q = at(k, ring / 4); fxdot(q[0], q[1], ROPE[1], 3); fxdot(q[0] - 0.3, q[1] - 0.3, ROPE[4], 1); }
    const hand = [57, 57];
    const mid = [cx + 14 + Math.sin(p * TAU * 2) * 4, cy + 18];
    let prev = [cx, cy];
    for (let i = 1; i <= 16; i++) {
      const u = i / 16, v = 1 - u;
      const q = [v * v * cx + 2 * v * u * mid[0] + u * u * hand[0], v * v * cy + 2 * v * u * (mid[1] + 3) + u * u * hand[1]];
      rope(prev, q, 2); prev = q;
    }
    disc(cx, cy, 2.8, K); disc(cx, cy, 2.2, ROPE[2]); disc(cx - 0.4, cy - 0.4, 1.4, ROPE[3]); fxdot(cx - 1, cy - 1, ROPE[4], 2); fxdot(cx + 0.3, cy + 0.3, ROPE[1], 2);
    const balls = [];
    for (let k = 0; k < 10; k++) balls.push(at(k, 1));
    balls.sort((a, b) => a[1] - b[1]);
    for (const b of balls) {
      const X = P(b[0]), Y = P(b[1]), Rb = 3.2 * Z;
      for (let y = Math.floor(Y - Rb - 1); y <= Math.ceil(Y + Rb + 1); y++) {
        for (let x = Math.floor(X - Rb - 1); x <= Math.ceil(X + Rb + 1); x++) {
          const dx = x + 0.5 - X, dy = y + 0.5 - Y, d = Math.hypot(dx, dy);
          if (d > Rb + 0.9) continue;
          if (d > Rb - 0.3) fx(x, y, K);
          else fx(x, y, pick(LEAD, lit(dx / Rb, dy / Rb, Math.sqrt(Math.max(0, 1 - (d * d) / (Rb * Rb)))) * 0.9, x, y));
        }
      }
      fxdot(b[0] - 1.2, b[1] - 1.2, l4, 2);
      fxline(b[0] - 2, b[1] + 0.7, b[0] + 2, b[1] + 0.3, l1, 1);
    }
    disc(hand[0], hand[1], 4.6, K);
    for (let j = 0; j < 4; j++) { disc(hand[0], hand[1], 4 - j * 0.9, ROPE[j % 2 ? 1 : 2]); disc(hand[0] - 0.5, hand[1] - 0.5, 3.2 - j * 0.9, ROPE[j % 2 ? 2 : 3]); }
    disc(hand[0], hand[1], 0.8, K);
    if (open > 0.6) {
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 30; i++) {
          const a = spin * 1.5 + k * TAU / 3 + i * 0.015;
          fxdot(cx + Math.cos(a) * 29.4, cy + Math.sin(a) * 22.4, i > 17 ? w2 : w1, i > 10 ? 2 : 1);
        }
      }
    }
    void ROPEM;
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return retiarius_net_hi;
},
function(){
const capillary_net_hi = (() => {
  // 網目の毛細血管　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const STOPS = [["#3c040e", "#5c0a18", "#c4202c", "#ff7a6a", "#ffc0b4"], ["#38061e", "#5a0e38", "#b02864", "#f880ac", "#ffc4dc"], ["#240a40", "#3c1460", "#7c34ac", "#c488e8", "#ecd0ff"], ["#0e1048", "#1c2070", "#4448c4", "#8c98f8", "#ccd4ff"], ["#04163c", "#0c2c6c", "#1c64c8", "#6cb8ff", "#c8e8ff"]].map(a => M(a, T.grain(0.7)));
  const mix = u => STOPS[clamp(Math.floor(u * 5), 0, 4)];
  const col = (v, x, y) => mix(((x + 0.5) / Z - 10.5) / 48 + (((x >> 1) + (y >> 1)) % 2) * 0.03);
  const tube = (v, x, y) => pick(col(v, x, y), v, x, y);
  function scene(f) {
    const beat = Math.sin(f / N * TAU * 4) > 0.6 ? 0.3 : 0;
    const routes = [
      [[9, 33], [15, 32], [20, 22], [27, 15], [35, 13], [44, 17], [50, 26], [53, 33], [59, 33]],
      [[9, 33], [15, 32], [21, 33], [27, 29], [34, 32], [42, 36], [49, 33], [53, 33], [59, 33]],
      [[9, 33], [15, 32], [19, 44], [26, 51], [35, 53], [44, 48], [50, 41], [53, 33], [59, 33]]
    ];
    const twigs = [
      [[20, 22], [15, 15], [11, 12]], [[27, 15], [25, 8], [19, 6]], [[35, 13], [40, 7], [47, 6]], [[50, 26], [54, 19], [57, 14]],
      [[19, 44], [14, 49], [11, 54]], [[26, 51], [24, 57], [19, 60]], [[44, 48], [47, 56], [54, 60]], [[50, 41], [54, 46], [57, 52]],
      [[20, 22], [27, 29]], [[35, 13], [37, 23], [34, 32]], [[36, 43], [35, 53]], [[42, 36], [44, 48]], [[27, 29], [26, 40], [19, 44]]
    ];
    const tips = [[[15, 15], [9.6, 16.4]], [[11, 12], [9, 8]], [[25, 8], [28.6, 5.4]], [[19, 6], [14, 6.6]], [[40, 7], [39, 4.6]], [[47, 6], [52, 8]], [[54, 19], [59.6, 21]], [[14, 49], [8.6, 47]], [[24, 57], [28, 60.6]], [[47, 56], [43, 60]], [[54, 46], [59.4, 44]], [[26, 40], [31, 42.6]], [[37, 23], [43, 25.4]], [[15, 32], [11, 24], [8, 23]], [[15, 32], [12, 39], [8, 42]]];
    layer(() => {
      for (const tp of tips) path(tp, 0.45, 0.25, tube);
      for (const tw of twigs) path(tw, 0.9, 0.45, tube);
      for (const r of routes) {
        for (let i = 0; i < r.length - 1; i++) {
          const w = k => (k === 0 || k === r.length - 1 ? 3 : k === 1 || k === r.length - 2 ? 2.2 + beat : 1.2);
          seg(r[i][0], r[i][1], r[i + 1][0], r[i + 1][1], w(i), w(i + 1), tube);
        }
      }
    });
    for (const x of [9, 59]) { ell(x, 33, 1.6, 2.9, K); ell(x, 33, 1.1, 2.3, mix((x - 10) / 48).r[1]); }
    const along = (r, u) => {
      const n = r.length - 1, i = Math.min(n - 1, Math.floor(u * n)), v = u * n - i;
      return [r[i][0] + (r[i + 1][0] - r[i][0]) * v, r[i][1] + (r[i + 1][1] - r[i][1]) * v];
    };
    routes.forEach((r, j) => {
      for (let k = 0; k < 3; k++) {
        const u = (f / N + k / 3 + j * 0.11) % 1;
        const q = along(r, u), m = mix((q[0] - 10) / 48).r;
        disc(q[0], q[1], 2.9, K); disc(q[0], q[1], 2.35, m[8]); disc(q[0] - 0.35, q[1] - 0.35, 1.75, m[6]); disc(q[0] + 0.15, q[1] + 0.15, 1, m[4]);
        fxdot(q[0] - 1.2, q[1] - 1.2, WHITE, 2);
        const b = along(r, (u + 1 - 0.05) % 1);
        if (u > 0.05) fxdot(b[0], b[1], m[7], 2);
      }
    });
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return capillary_net_hi;
},
function(){
const crokinole_hi = (() => {
  // 指ではじくクロキノール盤　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const ringWood = (x, y) => { const d = Math.hypot(x - 82, (y - 82) / 0.74); return (Math.sin(d * 0.9 + ns(x >> 2, y >> 1) * 5) > 0.8 ? -0.13 : 0) + ns(x >> 1, y >> 1) * 0.1; };
  const MAPLE = M(["#8a5422", "#b87c36", "#dca454", "#f2c87a", "#ffe4a8", "#fff2cc"], ringWood);
  const DARK = M(["#1a0804", "#2a1008", "#4e2010", "#78361a", "#a45428", "#cc7c40"], T.wood(0, 0.9));
  const BLUE = M(["#14285c", "#1c3a8c", "#2c60c8", "#4c90f0", "#9ccaff"], T.grain(0.4));
  const REDD = M(["#5c0a18", "#94141e", "#cc2428", "#f04a3c", "#ff9a80"], T.grain(0.4));
  const BRASS = M(["#8a5412", "#c48c24", "#e8b83c", "#fff6b0"]);
  const RUBBER = M(["#6a6e88", "#b8c0d8", "#ffffff"]);
  const SK = M(["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"], T.grain(0.4));
  const k1 = hex("#1c0a06"), line1 = hex("#4e2010"), b0 = hex("#14285c"), bl = hex("#e4f2ff"), rd = hex("#94141e"), ye = hex("#ffe36b"), nail = hex("#ffe4d4"), crease = hex("#a35a3c");
  let board = null;
  function scene(f) {
    const t = (f + 6) % N;
    const cx = 34, cy = 34, k = 0.74;
    const E = (rx, c, dy) => ell(cx, cy + (dy || 0), rx, rx * k, c);
    const flat = (rx, m, base0) => scan(cx - rx, cy - rx * k, cx + rx, cy + rx * k, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / (rx * k), d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(m, base0 - nx * 0.14 - ny * 0.16, x, y);
    });
    // 動かない盤面は最初の1回だけ描く
    if (board) base.set(board);
    else {
      layer(() => { E(28, DARK, 5); E(28, DARK, 3); });
      layer(() => { flat(28, DARK, 0.62); });
      for (let a = 0; a < 200; a++) { const q = Math.PI * (0.75 + a / 200 * 0.9); dot(cx + Math.cos(q) * 27, cy + Math.sin(q) * 27 * k, DARK.r[9], 1); }
      E(25.2, k1);
      layer(() => { flat(23.5, MAPLE, 0.36); }, k1);
      E(19.2, line1); flat(18.4, MAPLE, 0.66);
      E(14.2, line1); flat(13.4, MAPLE, 0.54);
      for (let a = 0; a < 130; a++) { const q = a / 130 * TAU; dot(cx + Math.cos(q) * 8, cy + Math.sin(q) * 8 * k, MAPLE.r[3], 1); }
      for (let a = 0; a < 26; a++) { const q = Math.PI * (1.08 + a / 90); dot(cx + Math.cos(q) * 16, cy + Math.sin(q) * 16 * k, MAPLE.r[10], 2); }
      for (let q = 0; q < 4; q++) {
        const a = q * Math.PI / 2 + Math.PI / 4;
        line(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19 * k, cx + Math.cos(a) * 23.2, cy + Math.sin(a) * 23.2 * k, line1, 2);
      }
      layer(() => { E(4.6, hex("#4e2010")); });
      E(3.8, hex("#14060a")); ell(cx, cy + 0.9, 2.8, 1.7, hex("#2a1008"));
      board = base.slice();
    }
    let dx, dy, sink = 0;
    if (t < 8) { dx = 21; dy = 52; }
    else if (t < 15) { const u = (t - 8) / 7; dx = 21 + u * 6; dy = 52 - u * 12; }
    else if (t < 24) { const u = ease(15, 24, t) * 0.5 + (t - 15) / 18; dx = 27 + u * 11; dy = 40 - u * 7; }
    else if (t < 30) { const u = (t - 24) / 6; dx = 38 - u * 4; dy = 33 + u; }
    else { dx = 34; dy = 34; sink = ease(30, 34, t); }
    if (t >= 42) { dx = 21; dy = 52; sink = 0; }
    const disk = () => {
      if (sink < 0.95) {
        const s = 1 - sink * 0.35;
        layer(() => { ell(dx, dy + 2 + sink * 1, 4.6 * s, 3.2 * s, BLUE.r[1]); ell(dx, dy + sink, 4.6 * s, 3.2 * s, BLUE); });
        ell(dx, dy + sink, 2.7 * s, 1.75 * s, b0);
        ell(dx + 0.2, dy + sink + 0.2, 2.2 * s, 1.35 * s, BLUE);
        dot(dx - 2.4, dy - 1.2 + sink, bl, 2); dot(dx - 1.4, dy - 1.8 + sink, bl, 2);
      } else {
        ell(34, 35, 3, 1.8, BLUE.r[2]); ell(34.3, 35.3, 1.8, 1, BLUE.r[0]);
      }
    };
    const peg = i => {
      const a = i / 8 * TAU + TAU / 16;
      let x = cx + Math.cos(a) * 10.5, y = cy + Math.sin(a) * 10.5 * k;
      if (i === 0 && t >= 22 && t < 28) x += t % 2 ? 1 : -1;
      ell(x + 1.2, y + 0.5, 1.6, 0.8, MAPLE.r[1]);
      layer(() => { seg(x, y - 2, x, y, 1.1, 1.1, RUBBER); ell(x, y - 2.5, 1.7, 1.4, BRASS); });
      dot(x - 0.6, y - 3, WHITE, 2);
    };
    for (let i = 4; i < 8; i++) peg(i);
    disk();
    for (let i = 0; i < 4; i++) peg(i);
    if (t >= 30) disk();
    for (const q of [[18, 29], [50, 41]]) {
      layer(() => { ell(q[0], q[1] + 2, 4, 2.8, REDD.r[1]); ell(q[0], q[1], 4, 2.8, REDD); });
      ell(q[0], q[1], 2.3, 1.45, rd); ell(q[0] + 0.2, q[1] + 0.2, 1.8, 1.1, REDD);
      dot(q[0] - 2.2, q[1] - 1.2, hex("#ffd0c0"), 2);
    }
    if (t < 11 || t >= 42) {
      const flick = t >= 8 && t < 11;
      const hx = 12 + (flick ? 3 : 0), hy = 58 - (flick ? 2 : 0);
      const tx = flick ? 21 : 17, ty = flick ? 52 : 55;
      layer(() => { ell(11, 57, 5.5, 4.5, SK); });
      layer(() => { path([[hx, hy], [hx + 4, hy - 4], [tx, ty]], 2.4, 1.8, SK); });
      layer(() => { path([[hx - 2, hy + 2], [hx + 5, hy + 3], [17, 58]], 2.2, 1.6, SK); });
      ell(tx + 0.3, ty - 0.4, 1.1, 0.9, nail, -0.7);
      line(hx + 3, hy - 4.6, hx + 5, hy - 2.6, crease, 1);
    }
    if (t >= 11 && t < 15) for (let i = 0; i < 3; i++) { fxline(dx - 5 - i * 2, dy + 3 + i * 3, dx - 8 - i * 2, dy + 8 + i * 3, WHITE, 2); }
    if (t >= 22 && t < 26) spark(44, 33, 3 - (t - 22 >> 1), WHITE, ye);
    if (t >= 32 && t < 41) {
      spark(34, 23, t < 36 ? 3 : 2, WHITE, ye);
      spark(23, 30, 1, ye); spark(46, 29, 1, ye);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crokinole_hi;
},
function(){
const barber_chair_hi = (() => {
  // 理髪店の昇降椅子　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const LEATHER = M(["#30040c", "#4a0612", "#7c0e1c", "#b01a28", "#dc3438", "#ff7a6a", "#ffb4a4"], T.leather(1));
  const chromeTex = (x, y) => (((x + (y >> 3)) % 9) === 0 ? 0.2 : ((x + (y >> 3)) % 9) === 4 ? -0.16 : nw(x, y >> 3) * 0.08);
  const CHR = M(["#22263c", "#343850", "#60688a", "#9aa4c0", "#d4dcf0", "#ffffff"], chromeTex);
  const sp = hex("#8ab8f0"), pipe = hex("#ff7a6a"), seamD = hex("#4a0612"), l4 = hex("#ffb4a4"), c0 = hex("#343850"), w1 = hex("#d4dcf0");
  function scene(f) {
    const t = (f + 22) % N;
    const rise = (ease(2, 16, t) - ease(34, 46, t)) * 5;
    const rec = (ease(17, 25, t) - ease(27, 34, t)) * 0.6;
    const pump = t >= 2 && t < 16 && t % 6 < 3;
    const sy = 40 - rise;
    const top = 26;
    layer(() => { ell(33, 58, 18, 4.5, CHR); });
    ell(33, 56.6, 13.4, 2.4, CHR.r[2]); ell(33, 56.2, 12.4, 1.9, CHR.r[7]);
    for (const x of [20, 46]) { ell(x, 58.8, 0.9, 0.7, c0); }
    layer(() => { rect(29, 45, 9, 13, CHR, 1, 0.8); });
    line(31, 46, 31, 57, WHITE, 2);
    layer(() => { rect(31, sy + 6, 5, 48 - sy - 4, CHR, 0.4, 0.8); });
    line(32.2, sy + 7, 32.2, 45, WHITE, 1);
    layer(() => { rect(28, 46, 11.4, 3.2, CHR, 1.2, 1); });
    layer(() => { seg(36, 52, 49, pump ? 58 : 53, 1.3, 1.3, CHR); rect(47, pump ? 57 : 52, 8.4, 3.2, CHR, 1, 0.8); });
    for (let k = 0; k < 4; k++) line(48.4 + k * 1.7, pump ? 57.6 : 52.6, 47.8 + k * 1.7, pump ? 59.4 : 54.4, c0, 1);
    const bx = 24, by = sy;
    const at = (d, w) => [bx - Math.sin(rec) * d + Math.cos(rec) * w, by - Math.cos(rec) * d - Math.sin(rec) * w];
    origin(bx, by);
    layer(() => { seg(at(1, -2)[0], at(1, -2)[1], at(19, -2)[0], at(19, -2)[1], 5, 5.5, LEATHER); });
    layer(() => { poly([at(3, -2), at(3, 3), at(5, 4), at(17, 4), at(19, 2.6), at(19, -2)], LEATHER, 1.6, 0.52); });
    for (const d of [8, 14]) for (const w of [-4, 1]) {
      const q = at(d, w);
      for (const s of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) line(q[0], q[1], q[0] + s[0], q[1] + s[1], seamD, 1);
      ell(q[0], q[1], 0.75, 0.75, seamD); dot(q[0] - 0.7, q[1] - 0.7, l4, 1);
    }
    for (let d = 3; d <= 18; d += 1.2) { const q = at(d, 3); dot(q[0], q[1], pipe, 1); }
    layer(() => { seg(at(22, -1)[0], at(22, -1)[1], at(25, -1)[0], at(25, -1)[1], 1, 1, CHR); });
    layer(() => { const q = at(top, -1); ell(q[0], q[1], 5.6, 3.7, LEATHER, -rec); });
    { const q = at(top, -1); for (let i = -3; i <= 3; i += 0.7) dot(q[0] + i * Math.cos(rec), q[1] - i * Math.sin(rec) + 0.8, pipe, 1); }
    origin(0, sy);
    layer(() => { rect(21, sy + 3, 29.4, 5.2, CHR, 1.4, 1.2); });
    for (let x = 24; x < 48; x += 3) line(x, sy + 5, x, sy + 7.2, c0, 1);
    line(22.4, sy + 5.6, 49, sy + 5.6, w1, 1);
    layer(() => { seg(24, sy + 1, 46, sy + 1, 3.6, 3.6, LEATHER); });
    for (let x = 23; x <= 47; x += 1.2) dot(x, sy + 2.3, pipe, 1);
    for (const x of [31.4, 39]) line(x, sy - 2, x, sy + 3.4, seamD, 1);
    layer(() => { seg(48, sy + 3, 54, sy + 10 - rec * 8, 2, 2, LEATHER); });
    layer(() => { seg(54, sy + 10 - rec * 8, 56, sy + 14 - rec * 9, 1, 1, CHR); rect(51, sy + 14 - rec * 9, 10, 3.2, CHR, 0.8, 0.8); });
    for (let k = 0; k < 5; k++) dot(52.4 + k * 1.8, sy + 15.4 - rec * 9, c0, 2);
    layer(() => { seg(29, sy - 1, 30, sy - 7, 1.5, 1.5, CHR); seg(42, sy - 1, 42, sy - 7, 1.5, 1.5, CHR); });
    layer(() => { seg(27, sy - 8, 45, sy - 8, 2.4, 2.4, CHR); });
    layer(() => { seg(28, sy - 10, 42, sy - 10, 1.8, 1.8, LEATHER); });
    OX = 0; OY = 0;
    if (t >= 2 && t < 16) {
      for (const x of [12, 57]) {
        const y = sy - 2 - (t % 4);
        fxline(x, y, x, y + 5, sp, 2); fxline(x, y, x - 2, y + 2, sp, 2); fxline(x, y, x + 2, y + 2, sp, 2);
      }
    }
    if (t >= 38 || t < 2) spark(52, 14, 2, WHITE, hex("#a4d8ff"));
    if (f % 24 < 6) spark(31, 49, 1, WHITE);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barber_chair_hi;
},
function(){
const hk_milk_tea_hi = (() => {
  // 香港の布こしミルクティー　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const TEA = ["#4a1404", "#82280a", "#b84c12", "#e07c24", "#ffc060"].map(hex);
  const ENAM = M(["#5c6490", "#7c84a8", "#b0b8d4", "#dce2f2", "#ffffff", "#ffffff"]);
  const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.07 : -0.07) + ns(x, y) * 0.1;
  const CLOTH = M(["#8a6a48", "#b89c70", "#c4985c", "#e4d0a4", "#f8ecd0", "#fffaec"], weave);
  const STAIN = M(["#3a1806", "#5c2c10", "#84461c", "#a8642c", "#c88448"], weave);
  const STL = M(["#3a3f58", "#60688a", "#8890ac", "#d4dcf0", "#ffffff"], T.metal(0, 1));
  const HANDLE = M(["#2a1408", "#4a2410", "#8a4c20", "#c4823c", "#e8ac64"], T.wood(-12, 1));
  const SKIN = M(["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"], T.grain(0.4));
  const MILK = M(["#8a5428", "#b87c48", "#daa872", "#f0cc98", "#fce8c4"]);
  const seam1 = hex("#a8845c"), seam2 = hex("#6a3c18"), blu = hex("#2c5ab0"), blu2 = hex("#5c8ae0"), red = hex("#c4202c"), red2 = hex("#f0645a"), st1 = hex("#e4ecff"), st2 = hex("#b8c4e4"), chip = hex("#1c2038");
  function scene(f) {
    const p = f / N, bob = Math.sin(p * TAU * 2) * 1.5 + 1;
    const sag = Math.sin(p * TAU * 4);
    origin(0, bob);
    layer(() => {
      const pts = [[10, 10 + bob], [30, 10 + bob], [29, 14.6 + bob], [28, 18 + bob], [26.6, 23 + bob], [24.5, 27 + bob], [22 + sag * 0.5, 34 + bob], [20, 35.2 + bob], [18, 34 + bob], [15.5, 27 + bob], [13.6, 23 + bob], [12, 18 + bob], [11, 14.6 + bob]];
      poly(pts, (v, x, y) => {
        const lx = (x + 0.5) / Z - 0.5, ly = (y + 0.5) / Z - 0.5;
        const wet = ly > 22 + bob + Math.sin(lx * 0.9) * 1.2;
        const side = (lx - 20) / 10;
        const fold = Math.sin((lx - 20) * 1.1 / clamp(1 - (ly - bob - 10) / 40, 0.3, 1)) * 0.09;
        return pick(wet ? STAIN : CLOTH, (wet ? 0.55 : 0.68) - side * 0.34 + fold, x, y);
      }, 0);
    });
    OX = 0; OY = 0;
    line(17, 13.6 + bob, 19, 31 + bob, seam1, 1); line(24, 13.6 + bob, 22, 31 + bob, seam2, 1);
    for (let y = 14; y < 31; y += 1.6) { dot(17.6 + (y - 14) * 0.115, y + bob, seam2, 1); }
    layer(() => { ell(20, 10 + bob, 11, 2.8, STL); });
    ell(20, 10 + bob, 8.4, 1.6, TEA[0]); ell(20, 10.4 + bob, 7, 1, TEA[1]); ell(17.6, 10.2 + bob, 2, 0.5, TEA[3]);
    layer(() => { seg(30, 10 + bob, 45, 7 + bob, 1.4, 1.4, HANDLE); });
    layer(() => { ell(46, 7 + bob, 3.6, 3.1, SKIN); seg(47, 6.6 + bob, 52, 5.6 + bob, 2.4, 2.2, SKIN); });
    layer(() => { ell(44.2, 8.8 + bob, 1.6, 1.3, SKIN); });
    for (let k = 0; k < 2; k++) line(45 + k * 1.6, 5.4 + bob, 44.4 + k * 1.6, 8 + bob, hex("#a35a3c"), 1);
    layer(() => { path([[10, 47], [7, 49], [7, 52], [7.5, 55], [11, 57]], 1.7, 1.7, ENAM); });
    layer(() => { poly([[9, 43], [32, 43], [31, 51], [30, 58], [27, 61], [14, 61], [11, 58], [10, 51]], (v, x, y) => {
      const u = ((x + 0.5) / Z - 0.5 - 9) / 23;
      return pick(ENAM, u < 0.1 ? 0.6 : u < 0.22 ? 0.95 : u < 0.6 ? 0.68 : u < 0.82 ? 0.5 : 0.34, x, y);
    }, 0); });
    line(11.4, 55.6, 29.6, 55.6, blu, 2); line(11.8, 57.2, 29.2, 57.2, blu2, 2);
    for (let x = 13; x < 29; x += 3.4) { dot(x, 49, blu, 2); dot(x - 0.8, 49.8, blu2, 2); dot(x + 0.8, 49.8, blu2, 2); dot(x, 50.6, blu, 2); }
    ell(29.6, 59, 0.9, 0.7, chip);
    layer(() => { ell(20.5, 43, 12.5, 3, M(["#1c3a80", "#2c5ab0", "#7ca8f0"])); });
    ell(20.5, 43, 9.8, 1.9, TEA[0]); ell(20.5, 43.3, 8.6, 1.4, TEA[1]); ell(16, 43.2, 2.4, 0.5, TEA[2]);
    for (let y = Math.round(P(35 + bob)); y <= P(43); y++) {
      const ly = y / Z, w = Math.round(Math.sin(ly * 0.9 - f * TAU / 8) * 1.3), X = Math.round(P(20)) + w;
      for (let i = -3; i <= 3; i++) fx(X + i, y, Math.abs(i) === 3 ? TEA[0] : i === -2 ? TEA[2] : (y - f * 2) % 11 < 4 && i === -1 ? TEA[4] : i > 0 ? TEA[2] : TEA[3]);
    }
    ell(20, 43, 2.2, 0.7, TEA[3]);
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 3) % 12) / 12, s = k % 2 ? 1 : -1;
      fxdot(20 + s * (2 + u * (4 + k % 3)), 42 - Math.sin(u * Math.PI) * (3 + k % 3), k % 2 ? TEA[3] : TEA[2], k % 3 ? 2 : 1);
    }
    layer(() => { ell(46.5, 58, 13.5, 3.2, ENAM); });
    ell(46.5, 57.6, 8.4, 1.7, ENAM.r[2]);
    layer(() => { path([[55, 46], [57.4, 46], [59, 47.6], [59, 51], [57.6, 53.6], [55, 55]], 1.9, 1.9, ENAM); });
    layer(() => { poly([[36, 40], [58, 40], [57.2, 48], [56, 55], [52, 58], [42, 58], [38, 55], [36.8, 48]], (v, x, y) => {
      const u = ((x + 0.5) / Z - 0.5 - 36) / 22;
      return pick(ENAM, u < 0.1 ? 0.6 : u < 0.24 ? 0.95 : u < 0.6 ? 0.7 : u < 0.82 ? 0.52 : 0.36, x, y);
    }, 0); });
    line(38, 50.8, 56, 50.8, red, 2); line(38.4, 52.4, 55.6, 52.4, red2, 1);
    for (let x = 40; x < 55; x += 3) dot(x, 54, red, 2);
    layer(() => { ell(47, 40, 11.5, 3.6, ENAM); });
    layer(() => { ell(47, 40, 9.2, 2.5, MILK.r[1]); }, ENAM.r[0]);
    ell(47, 40.3, 8.4, 2, MILK.r[2]);
    const spread = 2 + ((f % 24) / 24) * 7;
    ell(47, 40, Math.min(8.5, spread), Math.min(2.2, spread * 0.28), MILK.r[6]);
    ell(47 + Math.sin(p * TAU * 2) * 2, 40, Math.min(5, spread * 0.55), 1.1, MILK.r[8]);
    for (let i = 0; i < 34; i++) { const a = i / 34 * 9 + p * TAU * 2, r = 0.5 + i * 0.13; if (r < spread) fxdot(47 + Math.cos(a) * r, 40 + Math.sin(a) * r * 0.26, MILK.r[5], 1); }
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      for (let i = 0; i < 6; i += 0.4) {
        const y = 33 - u * 12 - i;
        const x = 42 + k * 10 + Math.sin(y * 0.55 + k * 2) * 1.8;
        if (i < 6 - u * 4) { fxdot(x, y, st1, i > 1 && i < 4 ? 2 : 1); fxdot(x + 0.8, y, st2, 1); }
      }
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hk_milk_tea_hi;
},
function(){
const peg_light_art_hi = (() => {
  // 光るペグのお絵かき盤　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const FRAME = M(["#0c1440", "#14225c", "#2444a0", "#3870d0", "#68a0f0", "#b0d0ff"], T.grain(0.7));
  const BOARD = M(["#06040c", "#0e0b16", "#14101e", "#221c34"], T.grain(0.9));
  const SCREW = M(["#8a5412", "#f0b832", "#fff09a"]);
  const COL = {
    y: ["#c87c0c", "#ffc41c", "#fff27c", "#ffffff"], p: ["#b0145c", "#ff3c90", "#ff94c4", "#ffe4f0"],
    g: ["#127834", "#2cc454", "#8cf48c", "#e4ffd8"], b: ["#1c4cc0", "#38a0ff", "#94dcff", "#e8faff"], r: ["#9c1428", "#f4343c", "#ff8c78", "#ffe0d8"]
  };
  const RAMP = {};
  for (const k in COL) RAMP[k] = [M(COL[k].slice(0, 3)), M(COL[k].slice(1)), hex(COL[k][0]), hex(COL[k][1]), hex(COL[k][2]), hex(COL[k][3])];
  const h1 = hex("#3a3450"), h2 = hex("#2a2440"), h0 = hex("#06040c");
  const PEGS = [
    [34, 53, "g"], [34, 47, "g"], [28, 47, "g"], [22, 41, "g"], [34, 41, "g"], [40, 47, "g"], [46, 41, "g"],
    [34, 23, "y"], [31, 29, "y"], [37, 29, "y"],
    [34, 15, "p"], [28, 17, "p"], [40, 17, "p"], [25, 23, "p"], [43, 23, "p"], [26, 30, "p"], [42, 30, "p"], [30, 35, "r"], [38, 35, "r"],
    [16, 15, "b"], [52, 17, "b"], [15, 29, "b"], [53, 31, "b"], [17, 52, "b"], [51, 52, "b"]
  ];
  function scene(f) {
    const t = (f + 36) % N;
    layer(() => { rect(6, 6, 56, 56, FRAME, 4, 2); });
    rect(9.2, 9.2, 49.6, 49.6, FRAME.r[1], 2.4, 0);
    layer(() => { rect(10, 10, 48, 48, BOARD, 2, 1.2); });
    for (let y = 13; y <= 55; y += 3) for (let x = 13; x <= 55; x += 3) {
      const big = (x - 13) % 6 === 0 && (y - 13) % 6 === 0;
      if (big) { ell(x, y, 1, 1, h0); dot(x + 0.5, y + 0.8, h1, 2); }
      else dot(x, y, h2, 1);
    }
    for (const q of [[8, 8], [59, 8], [8, 59], [59, 59]]) { layer(() => { ell(q[0], q[1], 1.4, 1.4, SCREW); }); line(q[0] - 0.8, q[1] + 0.5, q[0] + 0.8, q[1] - 0.5, hex("#8a5412"), 1); }
    PEGS.forEach((q, i) => {
      const born = i * 1.4;
      const c = RAMP[q[2]];
      if (t < born) return;
      const fresh = t - born < 3 && t < 40;
      const tw = (t >= 36 && (i + f) % 8 < 3) || fresh;
      // 盤面に落ちる光
      const R = (tw ? 4.8 : 3.9) * Z, X = P(q[0]), Y = P(q[1]);
      for (let y = Math.floor(Y - R); y <= Y + R; y++) {
        for (let x = Math.floor(X - R); x <= X + R; x++) {
          const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
          if (d < R && ((x + y) & 1) === 0 && (d < R * 0.82 || (y & 1) === 0)) set(x, y, c[2]);
        }
      }
      layer(() => { ell(q[0], q[1], 2.8, 2.8, tw ? c[1] : c[0]); }, c[2]);
      ell(q[0] + 0.2, q[1] + 0.3, 1.45, 1.45, tw ? c[4] : c[3]);
      ell(q[0] - 0.9, q[1] - 1, 0.9, 0.65, c[5], -0.7);
      dot(q[0] + 1.2, q[1] + 1.3, c[4], 1);
      if (tw) { ell(q[0], q[1], 1, 1, c[5]); fxline(q[0] - 4.2, q[1], q[0] - 3.2, q[1], c[4], 1); fxline(q[0] + 3.2, q[1], q[0] + 4.2, q[1], c[4], 1); }
      if (fresh) spark(q[0], q[1], 3, WHITE, c[4]);
    });
    const next = Math.floor(t / 1.4) + 1;
    if (next < PEGS.length) {
      const q = PEGS[next], c = RAMP[q[2]];
      layer(() => { seg(q[0], q[1] - 4, q[0] + 2.4, q[1] - 7.6, 1.6, 1.6, c[0]); });
      line(q[0], q[1] - 4.6, q[0] + 1.8, q[1] - 7.4, c[5], 1);
      for (let k = 0; k < 3; k++) fxdot(q[0] - 2 + k * 2, q[1] - 1.6 - (k % 2), c[4], 1);
    }
    if (t >= 36) {
      for (const s of [[21, 22, 0], [48, 40, 3], [46, 12, 6], [19, 45, 9]]) if ((t + s[2]) % 12 < 6) spark(s[0], s[1], 2, WHITE, hex("#8ca8ff"));
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return peg_light_art_hi;
},
function(){
const skeleton_sled_hi = (() => {
  // 頭から滑るスケルトン　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const iceTex = (x, y) => (nw(x, y) > 0.46 ? 0.2 : ns(x >> 2, y) * 0.16);
  const ICE = M(["#1c4478", "#2c5c98", "#5898cc", "#94d0ec", "#d0f4fc", "#ffffff"], iceTex);
  const SUIT = M(["#0a1240", "#12205c", "#1c38a0", "#2c5cd8", "#5c94f8", "#a4c8ff"], T.cloth(0.7));
  const SUITD = M(["#080e30", "#0a1240", "#12205c", "#1c38a0", "#2c5cd8"], T.cloth(0.7));
  const BOOT = M(["#5a0a10", "#8a1018", "#c4202c", "#f04a3c", "#ff9a80"], T.leather(0.8));
  const DECK = M(["#3a0610", "#5c0a18", "#c4202c", "#f04a3c", "#ff9a80"], T.metal(9, 0.8));
  const STL = M(["#343850", "#545a78", "#8890ac", "#c4cce0", "#ffffff"], T.metal(9, 1));
  const HELM = M(["#6a3c04", "#8a5a08", "#d89c10", "#ffc820", "#ffe460", "#fff8b4"], T.grain(0.3));
  const VISOR = M(["#0c0a14", "#14101e", "#24304c", "#3c5884", "#8cc4ec"]);
  const GLOVE = M(["#0c0a14", "#14101e", "#343850", "#60688a"], T.leather(1));
  const ic3 = hex("#d0f4fc"), ic4 = hex("#ffffff"), ic2 = hex("#94d0ec"), ic1 = hex("#5898cc"), sp1 = hex("#8ac4f4"), sp2 = hex("#e4f4ff"), st1 = hex("#c4202c"), st2 = hex("#f04a3c"), ye = hex("#ffd23a"), sd = hex("#12205c");
  function scene(f) {
    const p = f / N, bob = [0, 0, 0.7, 0, -0.7, 0][f % 6];
    const tilt = x => (x - 34) * 0.16;
    const curve = x => 48 + tilt(x) + Math.pow((x - 34) / 28, 2) * -3;
    layer(() => {
      scan(5, 38, 62, 63, (lx, ly, x, y) => {
        const s = curve(lx);
        if (lx < 5 || lx > 62.4 || ly < s || ly > 62.4 - Math.max(0, Math.abs(lx - 33.5) - 25)) return 0;
        const d = ly - s;
        if (d < 0.9) return ic4;
        const stripe = ((((lx + f * 4) % 16) + 16) % 16);
        if (stripe < 6 && ((d > 5.6 && d < 6.6) || (d > 9.8 && d < 10.5))) return stripe < 4 ? ic3 : ic2;
        if (stripe > 8 && stripe < 13 && d > 3 && d < 3.5) return ic4;
        return pick(ICE, 0.86 - d * 0.056 - (lx - 34) * 0.002, x, y);
      });
    });
    const Q = (x, y) => [x, y + bob + tilt(x)];
    const S2 = (a, b, r0, r1, c) => seg(a[0], a[1], b[0], b[1], r0, r1, c);
    for (let x = 13; x < 52; x += 1.2) { const a = Q(x, 47.4); fxdot(a[0], a[1], ic1, 2); }
    origin(0, bob);
    layer(() => { S2(Q(13, 46), Q(52, 46), 0.8, 0.8, STL); S2(Q(52, 46), Q(55, 43), 0.8, 0.8, STL); });
    layer(() => { for (const x of [19, 43]) S2(Q(x, 43), Q(x, 45), 0.8, 0.8, STL); });
    layer(() => { S2(Q(14, 42), Q(50, 42), 2, 2, DECK); });
    layer(() => { S2(Q(26, 34), Q(15, 33), 3, 2.2, SUITD); S2(Q(15, 33), Q(8, 31), 2.2, 1.8, SUITD); });
    layer(() => { S2(Q(9, 31), Q(6, 28), 2.2, 1.8, BOOT); });
    layer(() => { S2(Q(24, 36), Q(41, 33), 5.5, 7, SUIT); });
    layer(() => { S2(Q(27, 37), Q(17, 39), 3.8, 2.8, SUIT); S2(Q(17, 39), Q(10, 38), 2.6, 2, SUIT); });
    { const a = Q(12, 38), b = Q(23, 38); line(a[0], a[1] - 0.6, b[0], b[1] - 0.8, ye, 1); }
    layer(() => { S2(Q(10, 38), Q(7, 37), 2.6, 2.2, BOOT); });
    for (let k = 0; k < 3; k++) { const a = Q(7 + k * 1.2, 38.8); dot(a[0], a[1], STL.r[6], 1); }
    for (let i = 0; i < 3; i++) {
      const a = Q(27 + i * 5, 30.4), b = Q(24 + i * 5, 40.4);
      line(a[0], a[1], b[0], b[1], i === 1 ? ye : WHITE, 2);
      line(a[0] + 0.9, a[1], b[0] + 0.9, b[1], sd, 1);
    }
    layer(() => { const h = Q(50, 33); ell(h[0], h[1], 9, 8.5, HELM); });
    layer(() => { const v = Q(54, 36); ell(v[0], v[1], 5.5, 3.8, VISOR, 0.16); });
    {
      const v = Q(52.4, 34.6); line(v[0], v[1], v[0] + 2.4, v[1] - 0.2, ic4, 2); dot(v[0] - 0.8, v[1] + 1, ic3, 2); line(v[0] + 3.4, v[1] + 2.4, v[0] + 5.4, v[1] + 1.6, ic2, 1);
      const h = Q(45, 28);
      line(h[0], h[1] + 2, h[0] + 7.4, h[1] - 2.4, st1, 2); line(h[0], h[1] + 3.2, h[0] + 8, h[1] - 1.4, st2, 2); line(h[0] + 0.4, h[1] + 4.6, h[0] + 8.4, h[1] - 0.2, ic4, 1);
      const g = Q(46, 29); ell(g[0], g[1], 1.8, 1, hex("#fff8b4"), -0.6);
    }
    layer(() => { S2(Q(40, 35), Q(34, 41), 3.4, 2.4, SUIT); S2(Q(34, 41), Q(25, 43), 2.2, 1.8, SUIT); });
    layer(() => { const h = Q(24, 43); ell(h[0], h[1], 2.6, 2.3, GLOVE); });
    OX = 0; OY = 0;
    for (let k = 0; k < 7; k++) {
      const u = ((f * 2 + k * 7) % 24) / 24;
      const x = 34 - u * 30 + (k % 3) * 5, y = 8 + k * 3.6 + (k % 2) * 2;
      const len = 5 + (k * 3) % 7;
      if (x + len > 4) {
        const a = Math.max(3, x), b = Math.max(3, x + len), m = Math.max(3, x + len * 0.45);
        fxline(a, y, m, y, k % 2 ? ic1 : sp1, 1); fxline(m, y, b, y, k % 2 ? sp1 : sp2, 2);
      }
    }
    for (let k = 0; k < 20; k++) {
      const u = ((f + k * 5) % 12) / 12;
      const x = 20 - u * 16 + (k % 4) * 2, y = curve(Math.max(5, x)) - 1 - Math.sin(u * Math.PI) * (2 + (k * 3) % 8);
      if (x > 3) {
        if (k % 3 === 0) { fxdot(x, y, ic4, 2); fxdot(x + 0.8, y, ic2, 2); fxdot(x, y + 0.8, ic1, 2); }
        else fxdot(x, y, k % 2 ? ic3 : ic1, k % 2 ? 2 : 1);
      }
    }
    void p;
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skeleton_sled_hi;
}
]);
