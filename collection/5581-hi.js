window.pixelBatch("5581-hi",[
function(){
const nazar_amulet_hi = (() => {
  // 青い目玉の魔除けガラス　12fps・48コマ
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

  const NAVY = M(["#0a0f4a", "#141f7c", "#2036ae", "#3458d6", "#6a90f4", "#a8c4ff"], T.grain(0.6));
  const GOLD = M(["#6a4a1a", "#b8862a", "#f4cc58", "#fff4b0"], T.metal(20, 1.2));
  const RED = M(["#5a0a14", "#8a1a24", "#d8343a", "#ff7a6a"], T.cloth(1.2));
  const AQUA = M(["#0a3a66", "#1a7ab0", "#40c0e0", "#c8f8ff"]);
  const WHT = M(["#9aa8d0", "#c8d4ee", "#eef3ff", "#ffffff", "#ffffff"]);
  const BLUE = M(["#16508c", "#1f6fb4", "#35a0dc", "#62c8f4", "#a4e8ff"]);
  const BLK = M(["#05040c", "#100c1e", "#2a2444", "#4a4470"]);
  const c1 = hex("#cfe0ff"), c2 = hex("#8fb0ff"), c3 = hex("#5a7ae0"), c4 = hex("#a4e8ff"), c5 = hex("#62c8f4"), c6 = hex("#fff09a");
  function scene(f) {
    const a = Math.sin(f / N * TAU) * 0.22;
    const px0 = 34, py0 = 5;
    const at = d => [px0 + Math.sin(a) * d, py0 + Math.cos(a) * d];
    const c = at(35), bead = at(11), knot = at(17);
    layer(() => { ell(34, 5, 3, 3, GOLD); });
    ell(34, 5, 1.3, 1.3, K);
    layer(() => { seg(at(3)[0], at(3)[1], knot[0], knot[1], 0.8, 0.8, RED); });
    for (let d = 4; d < 16; d += 1.2) { const q = at(d); dot(q[0], q[1], hex("#ff9a8a"), 1); }
    layer(() => { ell(bead[0], bead[1], 3.2, 3.2, AQUA); });
    dot(bead[0] - 1.1, bead[1] - 1.1, WHITE, 3);
    layer(() => { ell(knot[0], knot[1], 4, 2.4, GOLD); });
    for (let k = -2; k <= 2; k++) line(knot[0] + k * 1.4 - 0.4, knot[1] - 1.6, knot[0] + k * 1.4 + 0.4, knot[1] + 1.6, hex("#7a4a10"), 1);
    origin(c[0], c[1]);
    layer(() => { ell(c[0], c[1], 20, 20, NAVY); });
    OX = 0; OY = 0;
    const rot = (dx, dy) => [c[0] + dx * Math.cos(a) + dy * Math.sin(a), c[1] - dx * Math.sin(a) + dy * Math.cos(a)];
    const w = rot(0, 1), b = rot(0, 2.5), k = rot(0, 3.5);
    ell(w[0], w[1], 14.8, 14.8, M(["#0a0f4a", "#141f7c", "#2036ae"]));
    ell(w[0], w[1], 14.2, 14.2, WHT);
    ell(b[0], b[1], 10.4, 10.4, M(["#0e3460", "#16508c", "#2478b8"]));
    ell(b[0], b[1], 9.8, 9.8, BLUE);
    // 虹彩の放射模様
    for (let i = 0; i < 28; i++) {
      const q = i / 28 * TAU + a, r0 = 5.8, r1 = 8 + (i % 3) * 0.6;
      line(b[0] + Math.cos(q) * r0, b[1] + Math.sin(q) * r0 + 0.6, b[0] + Math.cos(q) * r1, b[1] + Math.sin(q) * r1, i % 2 ? c4 : hex("#2a80c4"), 1);
    }
    ell(k[0], k[1], 5.1, 5.1, BLK);
    // ガラスの艶
    for (let i = 0; i <= 60; i++) {
      const q = Math.PI * (1.02 + i / 60 * 0.52), th = Math.sin(i / 60 * Math.PI);
      dot(c[0] + Math.cos(q) * 17.2, c[1] + Math.sin(q) * 17.2, c1, th > 0.6 ? 3 : 2);
      if (i > 12 && i < 46) dot(c[0] + Math.cos(q) * 15.8, c[1] + Math.sin(q) * 15.8, c2, 2);
    }
    for (let i = 0; i <= 32; i++) {
      const q = Math.PI * (0.12 + i / 32 * 0.36);
      dot(c[0] + Math.cos(q) * 17.4, c[1] + Math.sin(q) * 17.4, c3, i > 6 && i < 26 ? 3 : 2);
      if (i > 10 && i < 22) dot(c[0] + Math.cos(q) * 18.3, c[1] + Math.sin(q) * 18.3, c2, 1);
    }
    for (const q of [[13, 6], [-6, 17], [15, -5], [-16, 4]]) { const s = rot(q[0], q[1]); dot(s[0], s[1], c2, 1); dot(s[0] + 0.5, s[1] + 0.3, c3, 1); }
    ell(c[0] - 9, c[1] - 9, 2.8, 1.9, WHITE, -0.7);
    ell(c[0] - 11.6, c[1] - 4.6, 0.9, 1.2, WHITE);
    const gl = f % 24;
    const r = gl < 8 ? [1, 2, 3, 5, 4, 3, 2, 1][gl] : 0;
    dot(k[0] - 2, k[1] - 2, WHITE, 3); dot(k[0] + 1.6, k[1] + 2, c2, 2);
    if (r) spark(k[0] - 2, k[1] - 2, r, WHITE, c4);
    if (f % 24 > 11 && f % 24 < 17) spark(10, 24, 2, WHITE, c5);
    if (f % 24 > 17) spark(58, 52, 1, c4);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nazar_amulet_hi;
},
function(){
const janggu_hi = (() => {
  // 砂時計形の杖鼓チャング　12fps・48コマ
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

  const WD = M(["#3a120a", "#4a1c10", "#7c3218", "#ad5024", "#d67a34", "#f4ac5c", "#ffd49a"], T.wood(2, 1.3));
  const HIDE = M(["#8a6a44", "#b08a5c", "#d6b483", "#f0d8ac", "#fff0d0"], T.leather(0.8));
  const CORD = M(["#4a0810", "#7a0c18", "#c4202c", "#f4504a", "#ff9a8a"]);
  const HAND = M(["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"], T.grain(0.4));
  const RING = M(["#14121c", "#22202e", "#44425a", "#6c6a86", "#9a98b4"], T.metal(90, 0.8));
  const BRASS = M(["#8a5412", "#d8981c", "#ffd040", "#fff09a"], T.metal(0, 1.2));
  const SLEEVE = M(["#122a50", "#1a3a6a", "#2a5ca4", "#4a88d0", "#7ab4ee"], T.cloth(1.1));
  const STICK = M(["#8a5a24", "#d8a85c", "#fff0c0"], T.wood(35, 0.8));
  const c0 = hex("#4a0810"), c2 = hex("#f4504a"), c3 = hex("#ff9a8a"), c1 = hex("#c4202c"), yl = hex("#ffe36b"), y2 = hex("#fff09a");
  function scene(f) {
    const t = f % 12, left = Math.floor(f / 12) % 2 === 0;
    const hitL = left && t < 3, hitR = !left && t < 3;
    const lift = hit => (hit ? 0 : Math.sin(clamp((t - 3) / 9, 0, 1) * Math.PI));
    const vib = [1, -1, 1][t] || 0;
    layer(() => { rect(9, 56, 10, 4, WD, 1); rect(49, 56, 10, 4, WD, 1); });
    layer(() => {
      scan(15, 27, 53, 57, (lx, ly, x, y) => {
        if (lx < 15 || lx > 53) return 0;
        const u = Math.abs(lx - 34) / 19;
        const h = u < 0.14 ? 6 : 6 + Math.pow((u - 0.14) / 0.86, 0.7) * 9;
        const d = (ly - 42) / h;
        if (Math.abs(d) > 1) return 0;
        const spec = Math.max(0, 1 - Math.abs(d + 0.5) * 5) * 0.3;
        const ridge = u > 0.2 && Math.abs(((u * 10) % 3) - 1.5) < 0.16 ? -0.18 : 0;
        return pick(WD, 0.54 - d * 0.42 + spec + ridge + (lx < 34 ? 0.04 : -0.06) - (u < 0.2 ? 0.05 : 0), x, y);
      });
    });
    layer(() => { rect(30.6, 35, 7.6, 15, BRASS, 1.5, 1.4); });
    for (const x of [32, 36.8]) line(x, 36, x, 49, hex("#8a5412"), 2);
    for (let y = 37; y < 49; y += 3) dot(34.4, y, hex("#8a5412"), 3), dot(34.2, y - 0.3, y2, 1);
    const head = (cx, sh) => {
      const dir = cx < 34 ? 1 : -1;
      layer(() => { ell(cx + sh, 42, 7, 18, RING); });
      layer(() => { ell(cx + sh, 42, 5, 15.5, HIDE); });
      ell(cx + sh, 42, 2.6, 8, M(["#b08a5c", "#c8a470", "#e0c08c", "#f0d8ac"], T.leather(1)));
      for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; dot(cx + sh + Math.cos(q) * 4, 42 + Math.sin(q) * 13.5, hex("#b08a5c"), 1); }
      for (let k = -3; k <= 3; k++) {
        const x = cx + sh + (Math.abs(k) === 3 ? 4 : 6) * dir, y = 42 + k * 4.6;
        ell(x, y, 1, 1.1, BRASS); dot(x - 0.3, y - 0.3, WHITE, 1);
      }
    };
    head(16, hitL ? vib * 0.7 : 0);
    head(52, hitR ? vib * 0.7 : 0);
    const zig = [[20, 29], [33, 51], [47, 29]];
    const zag = [[20, 55], [35, 33], [47, 55]];
    for (const z of [zag, zig]) {
      for (let i = 0; i < z.length - 1; i++) {
        const [a, b] = z[i], [c, d] = z[i + 1];
        line(a, b + 0.8, c, d + 0.8, c0, 3); line(a, b, c, d, z === zig ? c2 : c1, 3);
        const n = 14;
        for (let k = 1; k < n; k++) dot(a + (c - a) * k / n, b + (d - b) * k / n - 0.2, k % 2 ? (z === zig ? c3 : c2) : c0, 1);
      }
    }
    for (const x of [25, 43]) {
      layer(() => { rect(x - 0.2, 39, 2.4, 6, CORD, 0.8); });
      for (let y = 40; y < 45; y += 1.3) line(x, y, x + 1.8, y + 0.5, c0, 1);
      line(x + 0.4, 45, x + 0.2, 50, c1, 2); line(x + 1.6, 45, x + 2, 49, c2, 1);
    }
    const ly = 30 - lift(hitL) * 9 + (left ? 0 : 3), lx = 15 - lift(hitL) * 3;
    layer(() => { seg(lx - 3, ly - 11, lx, ly - 4, 4, 3, SLEEVE); });
    layer(() => { seg(lx - 0.8, ly - 5.2, lx, ly - 4, 3.3, 3.2, CORD); });
    layer(() => {
      ell(lx + 1, ly, 4.5, 4, HAND);
      for (let k = 0; k < 3; k++) seg(lx + 1 + k * 2.6, ly + 1, lx + 2 + k * 2.6, ly + 6 - k, 1.2, 1, HAND);
    });
    for (let k = 0; k < 2; k++) line(lx + 2.3 + k * 2.6, ly + 1.5, lx + 3 + k * 2.6, ly + 5 - k, hex("#a35a3c"), 1);
    const l2 = lift(hitR), tipx = 54 - l2 * 4, tipy = 34 - l2 * 16 + (left ? -2 : 0);
    layer(() => { path([[57, 20 - l2 * 6], [tipx, tipy]], 1, 0.8, STICK); ell(tipx, tipy, 1.8, 1.8, STICK); }, hex("#4a2a10"));
    layer(() => { seg(56, 11 - l2 * 4, 58, 17 - l2 * 6, 4, 3, SLEEVE); });
    layer(() => { seg(57.6, 16 - l2 * 6, 58, 17.2 - l2 * 6, 3.2, 3.2, CORD); });
    layer(() => { ell(57, 20 - l2 * 6, 3.6, 3.6, HAND); });
    for (let k = 0; k < 3; k++) line(54 + k * 0.4, 19 + k * 1.4 - l2 * 6, 57, 19.5 + k * 1.4 - l2 * 6, hex("#a35a3c"), 1);
    if (hitL || hitR) {
      const x = hitL ? 7 : 60, y = 30, s = hitL ? -1 : 1;
      for (let k = 0; k < 3 + t; k++) { fxdot(x + s * Math.min(k, 3), y - 3 - k, yl, 2); fxdot(x + s * Math.min(k, 3), 52 + k, yl, 2); }
      spark(hitL ? 22 : 46, hitL ? 22 : 24, 2 - (t > 1), WHITE, yl);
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
return janggu_hi;
},
function(){
const cardboard_sheets_hi = (() => {
  // 波芯の段ボール板　12fps・48コマ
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

  const CB = M(["#5a3618", "#86552a", "#ac7740", "#ca985a", "#e4bc7e", "#f6dca8"], T.grain(1.2));
  const FACE = M(["#86552a", "#ac7740", "#ca985a", "#e4bc7e", "#f6dca8", "#ffeac0"], (x, y) => nw(x, y) * 0.12 + ns(x, y) * 0.12 + (nw(x >> 2, y) > 0.42 ? -0.14 : 0));
  const c0 = hex("#5a3618"), c1 = hex("#86552a"), c2 = hex("#ac7740"), c3 = hex("#ca985a"), c4 = hex("#e4bc7e"), c5 = hex("#f6dca8"), cd = hex("#44280f");
  const gl = hex("#fff7bd");
  function sheet(x, y, tilt) {
    origin(x, y);
    layer(() => { poly([[x, y], [x + 10, y - 9 + tilt], [x + 49, y - 9 - tilt], [x + 39, y - tilt]], FACE, 0.8); });
    origin(x, y);
    layer(() => {
      scan(x, y - tilt - 1, x + 39, y + 9, (lx, ly, px0, py) => {
        const u = lx - x;
        if (u < -0.4 || u > 39.4) return 0;
        const k = ly - (y - tilt * u / 39);
        if (k < -0.2 || k > 8.4) return 0;
        if (k < 0.7) return c5;
        if (k < 1.5) return (px0 + py) & 3 ? c4 : c3;
        if (k < 1.9) return c2;
        if (k > 7.6) return c2;
        if (k > 6.9) return c3;
        const w = 4.4 + Math.sin(u * TAU / 7) * 2.3, d = k - w, slope = Math.cos(u * TAU / 7);
        if (Math.abs(d) < 0.85) return d < -0.25 ? (slope > 0 ? c5 : c4) : d > 0.35 ? c2 : c3;
        return d > 0 ? (d < 1.6 ? cd : c0) : (d > -1.6 ? cd : c0);
      });
    });
    origin(x, y);
    layer(() => { poly([[x + 39, y - tilt], [x + 49, y - 9 - tilt], [x + 49, y - 1 - tilt], [x + 39, y + 8 - tilt]], M(["#5a3618", "#86552a", "#ac7740", "#ca985a"], T.wood(-42, 0.8)), 0.6); });
    line(x + 39, y - tilt + 1.6, x + 49, y - 7.4 - tilt, c4, 1);
    line(x + 39, y - tilt + 6.6, x + 49, y - 2.6 - tilt, c3, 1);
    // 上面の擦れ
    for (let k = 0; k < 14; k++) {
      const u = (k * 7.3) % 34 + 4, v = (k * 3.7) % 7 + 1;
      const xx = x + u + v, yy = y - v - tilt * u / 39 + tilt * v / 9;
      line(xx, yy, xx + 1.4, yy - 0.2, k % 3 ? c3 : c5, 1);
    }
  }
  function scene(f) {
    const t = (f + 30) % N;
    sheet(10, 52, 0);
    sheet(8, 43, 0);
    sheet(10, 34, 0);
    const fall = ease(2, 24, t), away = ease(40, 48, t);
    const y = 25 - (1 - fall) * 9 - away * 9;
    const x = 9 + Math.sin(t / 24 * TAU) * 3 * (1 - fall) - away * 1;
    const tilt = Math.sin(t / 24 * TAU * 1.5) * 4 * (1 - fall);
    sheet(x, y, tilt);
    for (let k = 0; k < 24; k++) {
      const u = ((f + k * 9) % 24) / 24;
      const bx = k % 2 ? 9 + (k % 4) : 58 - (k % 5), by = 28 + (k * 7) % 28;
      const xx = bx + (k % 2 ? -1 : 1) * u * 3 + Math.sin(u * TAU + k) * 1.5, yy = by - u * 9;
      fxline(xx, yy, xx + Math.cos(k + u * 6), yy + Math.sin(k + u * 6) * 0.8, u < 0.6 ? c3 : c2, 1);
      if (k % 3 === 0) fxdot(xx + 1, yy - 1, c5, 2);
    }
    if (t >= 24 && t < 30) {
      const d = t - 23;
      for (const s of [-1, 1]) {
        disc(34 + s * (21 + d * 0.6), 37, 2 - d * 0.2, c4);
        disc(34 + s * (20 + d * 0.8), 39, 1.3 - d * 0.15, c3);
        fxdot(34 + s * (20 + d), 31 - d, c5, 2);
      }
    }
    if (f % 24 < 6) spark(52, 15, 1, gl);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cardboard_sheets_hi;
},
function(){
const airboat_hi = (() => {
  // 湿地のエアボート　12fps・48コマ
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

  const HULL = M(["#0c2a24", "#123c34", "#1d5e48", "#2c8460", "#48aa74", "#8ad89c"], T.metal(0, 0.9));
  const METAL = M(["#3a3f58", "#646c8c", "#98a0bc", "#ccd2e6", "#ffffff"], T.metal(0, 1));
  const DECK = M(["#3a3f58", "#646c8c", "#98a0bc", "#ccd2e6", "#e8ecf8"], (x, y) => ((x + y) % 7 === 0 && (y & 3) < 2 ? 0.18 : nw(x >> 3, y) * 0.08));
  const PROP = M(["#5a3414", "#8a5a24", "#d8a050", "#fff0b0"], T.wood(0, 0.8));
  const RD = M(["#4a0a14", "#7a1220", "#c22a30", "#f4584a", "#ff9a80"], T.leather(0.8));
  const PANTS = M(["#141c38", "#23305a", "#35488a", "#5068b4"], T.cloth(1));
  const VEST = M(["#7a3008", "#a84a12", "#e8761c", "#ffa630", "#ffd070"], T.cloth(1));
  const SKIN = M(["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"]);
  const STRAW = M(["#8a6a2a", "#c89c44", "#f0cc70", "#fff0a8"], (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.12 : -0.1));
  const REED = M(["#2c4a1c", "#3a6a28", "#6a9a34", "#a8c850"]);
  const CAT = M(["#3a1e0c", "#5a3418", "#8a5428", "#b87c3c"], T.fur(90, 1));
  const mt = hex("#646c8c"), ml = hex("#98a0bc"), dk = hex("#232840"), y1 = hex("#f4d35a"), y2 = hex("#c89c2c");
  const wd = hex("#d8fbff"), wm = hex("#62c8e4"), wb = hex("#2684b8"), wn = hex("#1a6090"), wl = hex("#8ae0f4"), ed = hex("#104870"), ws = hex("#e8f4ff"), rg = hex("#a8c850");
  function scene(f) {
    const p = f / N, bob = Math.sin(p * TAU * 4) * 0.8;
    for (let k = 0; k < 7; k++) {
      const x = (((k * 13 - f * 2.5) % 48) + 48) % 48 + 10, h = 12 + (k * 7) % 11;
      layer(() => {
        path([[x, 55], [x - 0.3, 55 - h * 0.35], [x - 1, 55 - h * 0.6], [x - 3, 55 - h]], 0.8, 0.5, REED);
        path([[x, 54], [x + 2, 48], [x + 4.5, 45 + (k % 3)]], 0.7, 0.2, REED);
        ell(x - 3, 55 - h - 1, 1.3, 3, CAT, -0.3);
      }, hex("#24421c"));
    }
    const cx = 18, cy = 29 + bob;
    layer(() => { seg(cx, cy + 10, cx - 3, cy + 20, 1.5, 1.5, METAL); seg(cx, cy + 10, cx + 7, cy + 20, 1.5, 1.5, METAL); });
    layer(() => { ell(cx, cy, 10.4, 16.4, METAL); });
    ell(cx, cy, 8.6, 14.6, K);
    ell(cx, cy, 8.1, 14.1, dk);
    for (let k = 0; k < 3; k++) {
      const a = f * TAU / 16 + k * TAU / 3;
      for (let j = 3; j >= 1; j--) {
        const b = a - j * 0.22;
        line(cx + Math.cos(b) * 3, cy + Math.sin(b) * 6, cx + Math.cos(b) * 7, cy + Math.sin(b) * 13, j === 1 ? hex("#7a6a58") : hex("#4a4658"), 2);
      }
      const ex = cx + Math.cos(a) * 6.5, ey = cy + Math.sin(a) * 12.5;
      layer(() => { seg(cx, cy, ex, ey, 0.9, 2.2, PROP); });
    }
    // 籠の格子
    for (const r of [0.34, 0.62]) for (let a = 0; a < 140; a++) dot(cx + Math.cos(a / 140 * TAU) * 8.6 * r, cy + Math.sin(a / 140 * TAU) * 14.4 * r, mt, 1);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(cx + Math.cos(a) * 1.5, cy + Math.sin(a) * 2, cx + Math.cos(a) * 8.4, cy + Math.sin(a) * 14.4, k % 2 ? mt : ml, 1); }
    layer(() => { ell(cx, cy, 2.4, 2.4, METAL); });
    dot(cx - 0.6, cy - 0.6, WHITE, 2);
    layer(() => { poly([[cx - 2, cy - 15.4], [cx - 10, cy - 12], [cx - 11, cy - 2], [cx - 7, cy - 8], [cx - 5, cy - 12.4]], RD, 0.8); });
    line(cx - 8.6, cy - 11, cx - 9.4, cy - 5, WHITE, 2);
    layer(() => { seg(36, 33 + bob, 36, 48 + bob, 1.5, 1.5, METAL); seg(40, 40 + bob, 34, 49 + bob, 1.2, 1.2, METAL); });
    layer(() => { rect(30, 36 + bob, 11, 3, METAL, 1); rect(29.6, 27.6 + bob, 3.6, 9.6, RD, 1.5); });
    layer(() => { seg(37, 36 + bob, 44, 39 + bob, 2.5, 2, PANTS); seg(44, 39 + bob, 45, 46 + bob, 2, 1.8, PANTS); });
    layer(() => { ell(46, 46.6 + bob, 3, 1.6, M(["#14101e", "#2c2a3a", "#53516a"])); });
    layer(() => { poly([[33, 27 + bob], [37, 25.6 + bob], [40, 26 + bob], [42, 37 + bob], [33, 37 + bob]], VEST, 1.2); });
    line(37.5, 27 + bob, 39, 36.4 + bob, hex("#7a3008"), 1); line(33.6, 32.5 + bob, 41, 32.5 + bob, hex("#e4e8f2"), 2);
    layer(() => { ell(38, 21 + bob, 4.8, 5, SKIN); });
    layer(() => { ell(37, 17.5 + bob, 6, 3, STRAW); seg(39, 19 + bob, 45, 19 + bob, 1, 1, STRAW); });
    line(32.4, 18 + bob, 42, 18 + bob, hex("#7a1220"), 2);
    dot(40.4, 22 + bob, K, 3); dot(40, 21.6 + bob, WHITE, 1); line(40, 24.6 + bob, 42, 24.2 + bob, hex("#8a3a2a"), 1); dot(37, 23.6 + bob, hex("#f08a7a"), 2);
    layer(() => { seg(39, 29 + bob, 45, 34 + bob, 2, 1.5, VEST); seg(45, 34 + bob, 47, 33 + bob, 1.3, 1.3, SKIN); seg(46, 34 + bob, 49, 27 + bob, 0.8, 0.8, METAL); });
    layer(() => { ell(49, 27 + bob, 1.6, 1.6, RD); });
    layer(() => { poly([[9, 47 + bob], [52, 47 + bob], [62, 44 + bob], [58, 53 + bob], [50, 58 + bob], [13, 58 + bob]], HULL, 1.5); });
    layer(() => { poly([[9, 46 + bob], [52, 46 + bob], [63, 42 + bob], [61, 46 + bob], [52, 50 + bob], [10, 50 + bob]], DECK, 0.9); });
    line(14, 53.6 + bob, 52, 53.6 + bob, y1, 2); line(14, 54.8 + bob, 51, 54.8 + bob, y2, 2);
    for (let x = 14; x < 52; x += 5) { dot(x, 51.4 + bob, hex("#8ad89c"), 2); dot(x + 0.4, 51.8 + bob, hex("#0c2a24"), 1); }
    layer(() => {
      scan(8, 55, 61, 62, (lx, ly, x, y) => {
        const s = 58 + Math.sin(lx * 0.5 + p * TAU * 6) + Math.sin(lx * 1.3 - p * TAU * 4) * 0.3;
        if (lx < 7.8 || lx > 61.4 || ly < s || ly > 62.4 - (lx < 10 || lx > 59 ? 1 : 0)) return 0;
        if (ly < s + 0.7) return wd;
        const w = ((x + f * 7 + (y >> 2) * 13) % 34 + 34) % 34;
        if (w < 9 && (y & 3) === 0) return wl;
        return ly > 61 ? wn : (w < 11 ? wm : wb);
      });
    }, ed);
    for (let k = 0; k < 44; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 16 - u * (6 + k % 7) + (k % 3), y = 57 - Math.sin(u * Math.PI) * (3 + (k * 5) % 10);
      if (x > 3) { if (k % 7 === 0) disc(x, y, 1, wd); else fxdot(x, y, k % 2 ? WHITE : wl, k % 3 ? 2 : 1); }
    }
    for (let k = 0; k < 10; k++) fxdot(57 + (k + f) % 6, 56 - (k * 3 + f) % 6, wd, k % 2 ? 2 : 1);
    for (let k = 0; k < 4; k++) {
      const x = 8 + ((k * 7 + 40 - f * 2) % 20 + 20) % 20, y = 7 + k * 5;
      if (x < 14) fxline(x - 3, y + 6, x + 1, y + 6, ws, 1);
    }
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24;
      fxline(56 - u * 6 + k * 2, 36 - Math.sin(u * Math.PI) * 14, 58.4 - u * 6 + k * 2, 34.8 - Math.sin(u * Math.PI) * 14, rg, 2);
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
return airboat_hi;
},
function(){
const turf_house_hi = (() => {
  // 草屋根の芝土の家　12fps・48コマ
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

  const TURF = M(["#14361a", "#1e4a1e", "#2f7028", "#4a9a30", "#70c23c", "#a8e458"], T.fur(100, 1.5));
  const PLANK = M(["#4a2714", "#6e3c1c", "#96582a", "#bd7c3c", "#dda45a", "#f4c478"], T.wood(90, 1.1));
  const FRAME = M(["#3a1c0c", "#4a2714", "#6e3c1c", "#96582a", "#bd7c3c"], T.wood(10, 1));
  const STONE = M(["#4a4a5c", "#6e6e82", "#9a9aae", "#c4c4d4", "#e4e4f0"], T.stone(0.9));
  const WARM = M(["#c87014", "#e8901c", "#ffc83a", "#fff09a", "#fffbd8"]);
  const t0 = hex("#14301a"), g3 = hex("#70c23c"), g4 = hex("#a8e458"), g5 = hex("#e0fa90"), g2 = hex("#4a9a30");
  const p0 = hex("#4a2714"), p1 = hex("#6e3c1c"), p4 = hex("#f4c478"), y1 = hex("#ffe36b"), y2 = hex("#c9861c"), sk0 = hex("#9a9ab4"), sk1 = hex("#e4e4f0"), sk2 = hex("#c4c4d8");
  const FL = ["#ff6a8a", "#ffffff", "#ffe36b", "#ff9ad0", "#ffffff", "#ffe36b", "#c49aff", "#ff6a8a"].map(hex);
  const ctr = hex("#e8761c"), ctr2 = hex("#ffd23a");
  function scene(f) {
    const p = f / N, sw = Math.sin(p * TAU * 2);
    layer(() => { rect(45, 15, 7, 17, STONE, 0.4); });
    for (let y = 17.6; y < 30; y += 2.8) { line(45.2, y, 51.6, y, hex("#4a4a5c"), 1); line(46 + ((y * 2) | 0) % 3 * 2, y, 46 + ((y * 2) | 0) % 3 * 2, y + 2.6, hex("#4a4a5c"), 1); }
    layer(() => { rect(44, 13, 9.4, 3.2, STONE, 0.8); });
    layer(() => { poly([[13, 58], [13, 42], [34, 17], [55, 42], [55, 58]], PLANK, 0, 0.66); });
    for (let x = 16; x < 55; x += 4) {
      const top = x < 34 ? 42 - (x - 13) * 25 / 21 : 42 - (55 - x) * 25 / 21;
      line(x, Math.max(18, top + 1), x, 58, p1, 1); line(x + 0.5, Math.max(18, top + 1), x + 0.5, 58, p4, 1);
      dot(x + 2, 55.6, p0, 2);
    }
    layer(() => { rect(12.6, 41, 43, 2.4, FRAME, 0.4); });
    for (let x = 15; x < 54; x += 6) dot(x, 42, p0, 2);
    layer(() => { rect(27.4, 45.6, 14, 13.4, FRAME, 0.4); ell(34, 46, 7, 4.6, FRAME); });
    layer(() => { rect(29, 46.4, 10.8, 12.6, PLANK, 0.4); ell(34.4, 46.6, 5.4, 3.4, PLANK); });
    for (const x of [31.6, 34.4, 37.2]) line(x, 44.4, x, 58, p0, 1);
    for (const y of [48.6, 55.4]) { line(29.4, y, 37, y, hex("#3a3f58"), 2); dot(30, y, hex("#c4c4d4"), 1); }
    ell(37.8, 52.4, 1, 1.1, M(["#c9861c", "#ffe36b", "#fff8c4"]));
    layer(() => { ell(34, 32, 4.5, 4.5, FRAME); });
    layer(() => { ell(34, 32, 3, 3, WARM); });
    line(34, 29.2, 34, 34.8, p1, 2); line(31.2, 32, 36.8, 32, p1, 2);
    for (const x of [16, 45]) {
      layer(() => { rect(x, 45.6, 8.4, 7.8, FRAME, 0.4); });
      rect(x + 1.2, 46.8, 6, 5.4, WARM, 0, 0.6);
      line(x + 4.2, 46.8, x + 4.2, 52, p1, 2); line(x + 1.2, 49.4, x + 7, 49.4, p1, 2);
      line(x + 1.8, 48.4, x + 2.8, 47.4, WHITE, 1);
      layer(() => { rect(x - 0.4, 53, 9.2, 2, FRAME, 0.3); });
      for (let k = 0; k < 4; k++) { const fxp = x + 0.8 + k * 2.2; dot(fxp, 52.8, g3, 3); dot(fxp + 0.3, 52, FL[(k + x) % 8], 2); }
    }
    const roof = side => {
      layer(() => {
        const e = 34 + side * 25;
        poly([[34, 7], [e, 41], [e - side * 3, 48], [34, 18]], TURF, 1.4, side < 0 ? 0.68 : 0.5);
        for (let k = 0; k <= 11; k++) {
          const u = k / 11, x = 34 + side * u * 24, y = 8 + u * 33;
          const s = sw * (k % 2 ? 1 : 0.5) + Math.sin(p * TAU * 3 + k) * 0.6;
          line(x, y, x + s + side, y - 4 - (k % 3), g4, 2);
          line(x + 1, y, x + 1 + s + side * 2, y - 2, g3, 2);
          line(x - 1, y + 0.6, x - 1.6 + s * 0.7, y - 2.6 - (k % 2), g5, 1);
          ell(x - side * 2, y + 9 - u * 3, 2.3, 1.9 + (k % 3) * 0.5, TURF);
        }
        for (let k = 0; k < 40; k++) {
          const u = (k * 0.381) % 1, d = 2 + (k * 7) % 8;
          const x = 34 + side * u * 23, y = 9 + u * 32 + d * (1 - u * 0.3);
          line(x, y, x + sw * 0.4 + side * 0.4, y - 1.8, k % 3 ? g3 : g4, 1);
          line(x + 0.6, y + 0.3, x + 0.8, y - 0.6, t0, 1);
        }
      }, t0);
    };
    roof(-1); roof(1);
    layer(() => { seg(34, 7.6, 34, 10, 1.6, 1.6, TURF); });
    const flowers = [[15, 34], [22, 26], [29, 16], [41, 17], [48, 29], [53, 37], [23, 35], [44, 27]];
    flowers.forEach((q, k) => {
      const x = q[0] + Math.sin(p * TAU * 2 + k) * 0.8, y = q[1], col = M(["#ffffff", "#ffffff"]);
      layer(() => {
        for (const d of [[-1, 0], [1, 0], [-0.3, -1], [-0.6, 0.85], [0.6, 0.85]]) ell(x + d[0], y + d[1], 0.85, 0.85, FL[k]);
      }, t0);
      ell(x, y, 0.65, 0.65, k % 3 === 2 ? ctr : ctr2);
      void col;
    });
    layer(() => { ell(34, 59.5, 25, 3, TURF); });
    for (let x = 11; x < 60; x += 2.2) if (x < 26 || x > 42) line(x, 59, x + sw * 0.8 + Math.sin(x) * 0.6, 55.6 - ((x | 0) % 3), (x | 0) % 2 ? g4 : g2, 1);
    for (const q of [[28, 60.6], [33, 61], [39, 60.4]]) layer(() => { ell(q[0], q[1], 2.4, 1.1, STONE); });
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const x = 49 + Math.sin(u * TAU * 1.3) * 4 + u * 6, y = 11 - u * 6.4;
      const r = 1.3 + Math.sin(u * Math.PI) * 2;
      disc(x, y + 0.5, r, sk0); disc(x - 0.3, y, r - 0.5, sk2); disc(x - 0.7, y - 0.5, r - 1.3, sk1);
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
return turf_house_hi;
},
function(){
const markhor_hi = (() => {
  // ねじれ角のマーコール　12fps・48コマ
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

  const FUR = M(["#4e3a30", "#7a604c", "#a88c70", "#d0b896", "#eee0c4", "#fffaf0"], T.fur(70, 1));
  const FURB = M(["#3a2a24", "#4e3a30", "#7a604c", "#a88c70"], T.fur(80, 1));
  const MANE = M(["#7a604c", "#a88c70", "#d0b896", "#eee0c4", "#fffaf0"], T.fur(95, 1.5));
  const HORN = M(["#3a2418", "#66442a", "#96704a", "#c8a470", "#ecd0a0"], T.grain(1));
  const HORND = M(["#24140c", "#3a2418", "#66442a", "#96704a"], T.grain(1));
  const HOOF = M(["#1c1210", "#3a2418", "#66442a"]);
  const RK = M(["#2a2c3c", "#454a60", "#666e86", "#8e98ac", "#bcc6d4"], T.stone(1.1));
  const EYE = M(["#c07c10", "#e8a01c", "#ffd23a", "#fff09a"]);
  const r0 = hex("#2a2c3c"), r4 = hex("#bcc6d4"), f0 = hex("#4e3a30"), f1 = hex("#7a604c"), f4 = hex("#eee0c4"), h0 = hex("#3a2418"), h3 = hex("#c8a470"), ear = hex("#c4807a"), wind = hex("#cfe4ff"), moss = hex("#6a9a50");
  function scene(f) {
    const p = f / N, up = (Math.sin(p * TAU) + 1) * 1.2, w = Math.sin(p * TAU * 3);
    layer(() => { poly([[5, 62], [9, 55], [13, 54], [18, 52], [31, 53], [42, 50], [55, 51], [59, 57], [62, 62]], RK, 2); });
    layer(() => { poly([[10, 56], [18, 53], [30, 54], [25, 57]], RK, 0.8, 0.78); }, hex("#454a60"));
    layer(() => { poly([[36, 53], [43, 51], [54, 52], [50, 55]], RK, 0.8, 0.78); }, hex("#454a60"));
    for (const c of [[[33, 55], [35, 58], [36, 61]], [[20, 57], [18, 59], [17, 61]], [[47, 56], [50, 58], [49, 61]]]) {
      for (let i = 0; i < 2; i++) { line(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], r0, 2); line(c[i][0] + 0.8, c[i][1], c[i + 1][0] + 0.8, c[i + 1][1], r4, 1); }
    }
    for (let x = 12; x < 28; x += 1.3) dot(x, 53.2 + Math.sin(x * 2) * 0.5 + (x > 20 ? 0.4 : 0), moss, 2);
    layer(() => { seg(22, 42, 24, 52, 2.4, 1.6, FURB); seg(40, 42, 39, 51, 2.4, 1.6, FURB); });
    layer(() => { path([[14, 34], [9, 31 - w], [8, 26 - w]], 2.5, 0.8, MANE); });
    const hy = 28 - up;
    const horn = (bx, by, ex, ey, ramp) => {
      layer(() => {
        for (let i = 0; i <= 56; i++) {
          const u = i / 56;
          const x = bx + (ex - bx) * u + Math.sin(u * TAU * 2.5) * 3.2 * (1 - u * 0.5);
          const y = by + (ey - by) * u;
          ell(x, y, 2.9 - u * 2.1, 2.3 - u * 1.5, ramp);
        }
      });
      // ねじれの稜線と節
      for (let i = 1; i < 18; i++) {
        const u = i / 18;
        const x = bx + (ex - bx) * u + Math.sin(u * TAU * 2.5) * 3.2 * (1 - u * 0.5), y = by + (ey - by) * u;
        const r = (2.9 - u * 2.1) * 0.85;
        line(x - r, y + 0.5, x + r, y - 0.7, h0, 1);
        if (ramp === HORN) line(x - r * 0.8, y - 0.2, x, y - 0.9, h3, 1);
      }
    };
    horn(50, hy - 5, 57, 6, HORND);
    origin(0, -up * 0.3);
    layer(() => { ell(27, 39, 15, 9.5, FUR); });
    layer(() => {
      ell(17, 40, 6, 8, FUR); seg(17, 43, 14, 49, 2.8, 2, FUR); seg(14, 49, 16, 54, 1.8, 1.6, FUR);
    });
    layer(() => { ell(17, 55, 2.5, 1.8, HOOF); });
    for (let k = 0; k < 16; k++) { const x = 17 + k * 1.3, y = 46 + Math.sin(k * 1.9) * 1.2 - Math.abs(k - 8) * 0.12; line(x, y, x - 0.8 - w * 0.5, y + 3.2, k % 2 ? f1 : f4, 1); }
    layer(() => { seg(35, 39, 46, hy + 3, 8, 5.5, FUR); });
    layer(() => { seg(34, 43, 34, 53, 2.8, 1.7, FUR); ell(35, 54, 2.5, 1.8, HOOF); });
    layer(() => { seg(41, 41, 45, 45, 3, 2, FUR); seg(45, 45, 45, 50, 1.8, 1.6, FUR); ell(46, 51, 2.5, 1.8, HOOF); });
    layer(() => {
      for (let k = 0; k < 7; k++) {
        const x = 37 + k * 1.8, y = 40 - k * 1.2;
        path([[x, y - up * k / 7], [x + 0.8 - w * 0.4, y + 3.4], [x + 1 - w, y + 6], [x - w * 2 - 1, y + 12 - (k % 2) * 3]], 2, 0.4, MANE);
      }
    });
    for (let k = 0; k < 9; k++) {
      const x = 37.5 + k * 1.3, y = 42 - k * 1.1 - up * k / 14;
      path([[x, y], [x + 0.6 - w * 0.6, y + 5], [x - w * 1.5, y + 9 - (k % 3)]], 0.18, 0.15, k % 2 ? f1 : f4);
    }
    layer(() => {
      for (let k = 0; k < 3; k++) path([[52 + k * 2, hy + 8], [52 + k * 2 - w * 0.4, hy + 11], [52 + k * 2 - w, hy + 14], [50 + k * 2 - w * 2.5, hy + 20 - k * 2]], 1.8, 0.3, MANE);
    });
    for (let k = 0; k < 4; k++) path([[52.5 + k * 1.4, hy + 9], [52 + k * 1.4 - w, hy + 15], [51 + k * 1.3 - w * 2, hy + 18 - k]], 0.18, 0.15, f1);
    origin(0, -up);
    layer(() => { ell(49, hy, 6.5, 6.5, FUR); seg(50, hy + 1, 57, hy + 6, 4.5, 2.8, FUR); });
    layer(() => { ell(57, hy + 6, 2.8, 2.4, FURB); });
    OX = 0; OY = 0;
    dot(58, hy + 5, K, 3); line(55, hy + 8, 58.4, hy + 7.6, h0, 1);
    horn(46, hy - 5, 37, 5, HORN);
    layer(() => { poly([[45, hy - 2], [40, hy - 1.8], [36, hy - 1], [34, hy + 2], [38, hy + 2.8], [43, hy + 3]], FUR, 1); });
    line(37, hy + 1, 42, hy + 1, ear, 2);
    layer(() => { ell(51, hy - 1, 2.3, 2.1, EYE); });
    rect(49.6, hy - 1.4, 3, 1.2, K, 0.4, 0); dot(50, hy - 2, WHITE, 2);
    path([[47.6, hy - 3.6], [50.6, hy - 4.2], [53.6, hy - 2.8]], 0.7, 0.3, f0);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 24) / 24;
      const x = 20 - u * 14, y = 14 + k * 7 + (k === 2 ? 1 : 0), l = 5 * Math.sin(u * Math.PI);
      fxline(x, y, x + l, y, wind, 2);
      fxline(x + l, y + 0.4, x + l * 1.6, y + 0.4, wind, 1);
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
return markhor_hi;
},
function(){
const sharps_box_hi = (() => {
  // 注射針の回収ボックス　12fps・48コマ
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

  const YEL = M(["#6a4004", "#8a5a08", "#c48c0c", "#eeb818", "#ffd93c", "#fff08c", "#fffbd0"], T.grain(0.5));
  const CRIM = M(["#3a040e", "#5c0a18", "#94141e", "#cc2428", "#f04a3c", "#ff8a70", "#ffc0a8"], T.grain(0.5));
  const LAB = M(["#8c90a4", "#b8bccc", "#e4e8f2", "#ffffff"], T.grain(0.4));
  const STL = M(["#4a5068", "#8a90a8", "#d0d6e8", "#ffffff"], T.metal(90, 1));
  const GLASS = M(["#3a7890", "#5aa8c8", "#a8e4f4", "#ecfcff"]);
  const ORG = M(["#a8480c", "#e8761c", "#ffb050", "#ffe0a0"]);
  const red = hex("#c4202c"), dk = hex("#22040c"), y2 = hex("#ffd23a"), air = hex("#e8f4ff"), ye = hex("#ffe36b"), y0 = hex("#8a5a08"), y4 = hex("#fff08c"), mk = hex("#2a6a8a");
  function scene(f) {
    const t = (f + 6) % 24;
    const open = t < 15 ? 1 : 1 - ease(15, 18, t) + ease(22, 24, t);
    layer(() => { poly([[49, 32], [58, 28], [55, 57], [46, 62]], YEL, 1, 0.3); });
    layer(() => { poly([[11, 32], [49, 32], [46, 62], [14, 62]], YEL, 1.8); });
    line(16.5, 36, 18.6, 59, y4, 2); line(43.6, 36, 41.8, 59, y0, 1);
    line(13, 36.6, 48, 36.6, y0, 1); line(13, 37.4, 48, 37.4, y4, 1);
    for (let y = 40; y < 55; y += 3) line(51.4, y, 53.6, y - 1.2, y0, 2);
    layer(() => { rect(19, 40.6, 23, 16, LAB, 2, 1); });
    const ring = (x, y) => {
      for (let a = 0; a < 80; a++) {
        const q = a / 80 * TAU;
        dot(x + Math.cos(q) * 3.5, y + Math.sin(q) * 3.5, red, 2);
      }
    };
    ring(30.5, 45.6); ring(27.4, 50.6); ring(33.6, 50.6);
    for (const q of [[30.5, 41.6], [24.2, 52.6], [36.8, 52.6]]) ell(q[0], q[1], 1.2, 1.2, hex("#e4e8f2"));
    for (let a = 0; a < 40; a++) dot(30.5 + Math.cos(a / 40 * TAU) * 2.5, 48.8 + Math.sin(a / 40 * TAU) * 2.5, red, 2);
    ell(30.5, 48.8, 1.5, 1.5, hex("#e4e8f2")); ell(30.5, 48.8, 1, 1, hex("#5c0a18"));
    layer(() => { poly([[9, 29], [50, 29], [59, 24], [59, 29], [50, 35], [9, 35]], CRIM, 1.2); });
    for (let x = 12; x < 48; x += 3) line(x, 31.4, x, 34, hex("#94141e"), 2);
    layer(() => { poly([[9, 29], [19, 23], [59, 23], [50, 29]], CRIM, 1, 0.72); });
    layer(() => { ell(34, 26, 11.4, 2.8, hex("#22040c")); });
    ell(34, 26.6, 9, 1.6, hex("#3a040e"));
    const h = open * 7;
    if (h > 0.8) {
      layer(() => { poly([[23, 26], [45, 26], [48, 26 - h], [26, 26 - h]], CRIM, 1.2); });
      if (h > 4) { line(28, 27.2 - h, 45, 27.2 - h, hex("#ff8a70"), 2); rect(33, 26 - h * 0.65, 8, 1.4, CRIM, 0.6, 0.5); }
    } else {
      layer(() => { ell(34, 26, 11.2, 2.7, CRIM); });
      line(28, 25, 37, 24.6, hex("#ff8a70"), 1);
    }
    if (t < 14) {
      const u = t / 14, y = 4 + u * u * 30, x = 30 + u * 3;
      layer(() => {
        const cut = (a, b) => Math.min(b, 25.6) >= a;
        const hh = (a, b) => Math.min(b - a, 25.6 - a);
        if (cut(y, y + 2)) rect(x - 3, y, 7, hh(y, y + 2), STL, 0.6, 0.6);
        if (cut(y + 2, y + 11)) rect(x - 2, y + 2, 5, hh(y + 2, y + 11), GLASS, 0.4, 0.8);
        if (cut(y + 11, y + 13)) rect(x - 1, y + 11, 3, hh(y + 11, y + 13), ORG, 0.4, 0.6);
        if (cut(y + 13, y + 17)) line(x, y + 13, x, Math.min(25, y + 17), hex("#c8cee0"), 2);
      });
      for (let k = 0; k < 5; k++) { const yy = y + 3 + k * 1.6; if (yy < 25) line(x - 1.6, yy, x + (k % 2 ? 0.2 : -0.4), yy, mk, 1); }
      if (y + 9 < 25) line(x + 1.6, y + 3, x + 1.6, y + 9, WHITE, 1);
      if (t > 3 && t < 11) { fxline(x - 6, y - 2, x - 6, y + 4, air, 2); fxline(x + 6, y, x + 6, y + 6, air, 2); fxline(x - 8, y + 1, x - 8, y + 3, air, 1); }
    }
    if (t >= 18 && t < 22) {
      spark(52, 19, t - 16, WHITE, ye);
      spark(17, 18, 2, WHITE, ye);
      for (const s of [-1, 1]) { fxline(34 + s * 15, 22, 34 + s * 19, 19, y2, 2); fxline(34 + s * 16, 24.4, 34 + s * 20, 23.6, y2, 1); }
    }
    line(14, 34.4, 30, 34.4, hex("#f04a3c"), 1);
    void dk;
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sharps_box_hi;
},
function(){
const night_light_hi = (() => {
  // 足元の常夜灯　12fps・48コマ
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

  const PLATE = M(["#5c6084", "#7c80a0", "#aab0ca", "#d4d8ea", "#f0f2fa", "#ffffff"], T.grain(0.4));
  const ON = M(["#c87010", "#d8901c", "#f8bc2c", "#ffdc4c", "#fff28c", "#fffbd8", "#ffffff"], T.grain(0.5));
  const HALF = M(["#7a5a28", "#9a7430", "#c09a40", "#dcbc5c", "#f0da8c", "#fbf0c0"], T.grain(0.7));
  const OFF = M(["#36385a", "#4a4c6c", "#64688a", "#8286a6", "#a4a8c4", "#c8cce0"], T.stone(0.4));
  const slot = hex("#2a2c44"), pl0 = hex("#7c80a0"), pl4 = hex("#ffffff"), face = hex("#6a3a14"), blush = hex("#ff9a6a"), eo = hex("#7a4210");
  const h1 = hex("#e8b43c"), h2 = hex("#f8c848"), h3 = hex("#ffdc5c"), sc = hex("#fffbd8"), sc2 = hex("#ffc83a"), sd = hex("#c9922c");
  function scene(f) {
    const p = f / N;
    const glow = 1 - (ease(0.6, 0.72, (p + 0.25) % 1) - ease(0.86, 0.98, (p + 0.25) % 1));
    layer(() => { rect(18, 39, 32.6, 22.6, PLATE, 3, 1.6); });
    layer(() => { rect(24.6, 49, 19, 9.6, PLATE, 1.6, 1); });
    for (const x of [29, 37]) { rect(x, 51, 2.2, 5.2, slot, 0.8, 0); line(x + 2.2, 51.4, x + 2.2, 55.4, pl4, 1); }
    for (const q of [[22, 43], [45.6, 43], [22, 56], [45.6, 56]]) {
      ell(q[0], q[1], 1.3, 1.3, M(["#7c80a0", "#aab0ca", "#f0f2fa"]));
      line(q[0] - 0.8, q[1] + 0.5, q[0] + 0.8, q[1] - 0.5, pl0, 1);
    }
    layer(() => { rect(26, 40, 16.4, 9.2, PLATE, 1.5, 1.2); });
    for (const y of [43, 45.4]) { line(29, y, 39, y, pl0, 2); line(29, y + 0.8, 39, y + 0.8, pl4, 1); }
    const on = glow > 0.6, half = glow > 0.2;
    const m = on ? ON : half ? HALF : OFF;
    layer(() => {
      scan(15, 7, 49, 41, (lx, ly, x, y) => {
        const d = Math.hypot(lx - 32, ly - 24), e = Math.hypot(lx - 42, ly - 19);
        if (d > 16.6 || e < 13) return 0;
        const nx = (lx - 32) / 16.6, ny = (ly - 24) / 16.6;
        const out = 16.6 - d, inn = e - 13;
        let v = 0.55 - nx * 0.22 - ny * 0.26;
        if (out < 1.4) v += (nx + ny < 0 ? 0.3 : -0.25);
        if (inn < 1.6) v += 0.38 - inn * 0.14;
        return pick(m, v, x, y);
      });
    }, on ? eo : K);
    // くぼみ
    for (const q of [[22, 30, 2], [27.6, 36, 1.6], [21, 20, 1.1], [34, 37.6, 1]]) {
      ell(q[0], q[1], q[2], q[2] * 0.85, m.r[2]);
      ell(q[0] + 0.3, q[1] + 0.35, q[2] * 0.65, q[2] * 0.55, m.r[4]);
    }
    path([[19.4, 24], [20.8, 25.2], [22.4, 25.2], [24.4, 24]], 0.35, 0.35, face);
    for (let k = 0; k < 3; k++) line(20 + k * 1.4, 25.6, 19.6 + k * 1.5, 26.6, face, 1);
    path([[24.6, 30], [25.8, 31.4], [27, 31.2], [27.8, 30]], 0.35, 0.35, face);
    if (on) ell(21, 28.2, 1.6, 0.9, blush);
    if (glow > 0.2) {
      const r = 19 + glow * 3 + Math.sin(p * TAU * 4);
      for (let y = 14; y < 126; y += 1) {
        for (let x = 16; x < 146; x += 1) {
          const i = y * S + x, lx = x / Z - 0.5, ly = y / Z - 0.5, d = Math.hypot(lx - 33, ly - 28);
          if (d > r || base[i] || base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) continue;
          if (d > r - 2.5) { if (x % 4 === 0 && y % 4 === 0) fx(x, y, h1); }
          else if (d > r - 7) { if (x % 3 === 0 && y % 3 === 0) { fx(x, y, h2); if (d < r - 4.5) fx(x + 1, y, h2); } }
          else if (x % 4 === ((y >> 1) & 2) && y % 2 === 0) fx(x, y, h3);
        }
      }
    }
    const stars = [[46, 14, 0], [54, 28, 7], [49, 37, 13], [13, 11, 19], [9, 34, 4], [39, 7, 10], [56, 47, 16], [11, 50, 22]];
    for (const s of stars) {
      const t = (f + s[2]) % 24, r = [0, 1, 2, 3, 2, 1][Math.floor(t / 2)] || 0;
      if (t < 12 && glow > 0.4) spark(s[0], s[1], r, sc, sc2);
      else fxdot(s[0], s[1], sd, 2);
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
return night_light_hi;
},
function(){
const shrink_light_hi = (() => {
  // 体が縮む縮小光　12fps・48コマ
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

  const VIO = M(["#2c0c5c", "#4c1c94", "#7434cc", "#a864f4", "#d4a8ff", "#f8ecff"]);
  const ARW = M(["#2c0c5c", "#4c1c94", "#7434cc", "#a864f4", "#d4a8ff", "#f8ecff"], T.grain(0.6));
  const ORB = M(["#4c1c94", "#7434cc", "#a864f4", "#d4a8ff", "#f8ecff", "#ffffff"], (x, y) => ns(x * 2, y * 2) * 0.22);
  const v0 = hex("#2c0c5c"), v1 = hex("#4c1c94"), v2 = hex("#7434cc"), v3 = hex("#a864f4"), v4 = hex("#d4a8ff"), v5 = hex("#f8ecff");
  function scene(f) {
    const t = (f + 4) % 24, u = t / 24;
    const cx = 33.5, cy = 33.5;
    for (let k = 0; k < 3; k++) {
      const v = (u + k / 3) % 1, r = 28 - v * 22;
      const th = 2.4 - v;
      const R1 = r * Z, R0 = (r - th) * Z;
      layer(() => {
        scan(cx - r, cy - r, cx + r, cy + r, (lx, ly, x, y) => {
          const dx = x + 0.5 - P(cx), dy = y + 0.5 - P(cy), d = Math.hypot(dx, dy);
          if (d > R1 || d < R0) return 0;
          const a = (Math.atan2(dy, dx) / TAU + 1) % 1 * 180;
          const s = (a + k * 20 + f * 3) % 60;
          if (s >= 45) return 0;
          const q = (R1 - d) / (R1 - R0);
          if (s > 40) return v5;
          return q < 0.3 ? v4 : q < 0.55 ? v3 : q < 0.8 ? v2 : v1;
        });
      }, v0);
      for (let i = 0; i < 12; i++) {
        const q = i / 12 * TAU - f * 0.08 + k;
        fxdot(cx + Math.cos(q) * (r + 1.6), cy + Math.sin(q) * (r + 1.6), i % 3 ? v3 : v4, i % 4 ? 1 : 2);
      }
    }
    const inward = ease(0, 0.8, u);
    for (let k = 0; k < 8; k++) {
      const q = k / 8 * TAU + Math.PI / 8 * 0;
      const r = 27.5 - inward * 12 - (k % 2) * 1.5;
      const c = Math.cos(q), s = Math.sin(q);
      const pt = (d, side) => [cx + c * d - s * side, cy + s * d + c * side];
      layer(() => {
        poly([pt(r - 7, 0), pt(r + 1, -5.5), pt(r - 2, 0), pt(r + 1, 5.5)], ARW, 1.3, 0.66);
      }, v0);
      line(pt(r - 5.6, 0)[0], pt(r - 5.6, 0)[1], pt(r - 2.4, 0)[0], pt(r - 2.4, 0)[1], v5, 1);
      line(pt(r - 5, -0.6)[0], pt(r - 5, -0.6)[1], pt(r - 0.6, -3.6)[0], pt(r - 0.6, -3.6)[1], v4, 1);
      fxline(pt(r + 2.5, 0)[0], pt(r + 2.5, 0)[1], pt(Math.min(30, r + 6), 0)[0], pt(Math.min(30, r + 6), 0)[1], v3, 2);
      for (const sd of [-2.2, 2.2]) fxline(pt(r + 2.5, sd)[0], pt(r + 2.5, sd)[1], pt(Math.min(29, r + 4.4), sd)[0], pt(Math.min(29, r + 4.4), sd)[1], v2, 1);
    }
    const rad = t < 18 ? 11 - ease(0, 17, t) * 9 : t < 21 ? 1.2 : 1.2 + (t - 20) * 3.2;
    if (rad > 2) {
      layer(() => {
        ell(cx, cy, rad + 1.5, rad + 1.5, VIO);
        ell(cx - 0.3, cy - 0.3, rad * 0.8, rad * 0.8, ORB);
        ell(cx - rad * 0.25, cy - rad * 0.25, rad * 0.35, rad * 0.35, hex("#ffffff"));
      }, v0);
      for (let i = 0; i < 5; i++) {
        const a = f * TAU / 24 + i * TAU / 5;
        for (let j = 0; j < 8; j++) { const q = a - j * 0.09; fxdot(cx + Math.cos(q) * (rad + 3), cy + Math.sin(q) * (rad + 3), j < 2 ? v5 : j < 5 ? v4 : v3, j < 4 ? 2 : 1); }
      }
    } else {
      disc(cx, cy, 2.2, v3); disc(cx, cy, 1.6, v4); disc(cx, cy, 0.9, WHITE);
    }
    if (t >= 17 && t < 21) {
      spark(33.5, 33.5, [6, 9, 7, 4][t - 17], WHITE, v4);
      for (const a of [1, 3, 5, 7]) {
        const q = a / 8 * TAU, d = 4 + (t - 17) * 2.5;
        disc(cx + Math.cos(q) * d, cy + Math.sin(q) * d, 1, v5);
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
return shrink_light_hi;
},
function(){
const bleeding_heart_hi = (() => {
  // ハート形のケマンソウ　12fps・48コマ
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

  const STEM = M(["#14381c", "#1c4a24", "#2c6c30", "#46943a", "#72bc4a", "#a8e070"], T.grain(0.7));
  const LEAF = M(["#1c4a24", "#2c6c30", "#46943a", "#72bc4a", "#a8e070", "#d0f0a0"], T.grain(1));
  const PINK = M(["#8a1448", "#c02868", "#ec4c8c", "#ff80b0", "#ffc0d8", "#ffe4f0"], T.grain(0.5));
  const PINKD = M(["#60082e", "#8a1448", "#c02868", "#ec4c8c", "#ff80b0"], T.grain(0.5));
  const DROP = M(["#8890bc", "#b0b8d8", "#e4ecff", "#ffffff"]);
  const e0 = hex("#123018"), s1 = hex("#2c6c30"), s2 = hex("#46943a"), s4 = hex("#a8e070"), pe = hex("#5a2450"), pk = hex("#4a0a2c"), p0 = hex("#8a1448"), p3 = hex("#ff80b0"), p4 = hex("#ffc0d8"), p2 = hex("#ec4c8c");
  function scene(f) {
    const p = f / N, sway = Math.sin(p * TAU);
    const stem = [[9, 62], [9.4, 54], [10, 46], [11, 38], [13, 31], [16, 25], [20, 20], [25, 16.4], [30, 14], [36, 12.8], [42, 13], [47, 14.4], [52, 17], [56, 21], [59, 26]];
    const leaf = (x, y, a, len) => {
      const c = Math.cos(a), s = Math.sin(a);
      const pt = (d, w) => [x + c * d - s * w, y + s * d + c * w];
      layer(() => {
        poly([pt(0, 0), pt(len * 0.3, -5), pt(len * 0.43, -3.2), pt(len * 0.55, -3), pt(len * 0.75, -5), pt(len * 0.82, -2.2), pt(len, 0), pt(len * 0.8, 1.8), pt(len * 0.7, 4), pt(len * 0.5, 2), pt(len * 0.25, 4)], LEAF, 1.2);
      }, e0);
      const tip = pt(len - 2, 0);
      line(x, y, tip[0], tip[1], s1, 2);
      for (const v of [[0.2, 0.34, 3], [0.55, 0.73, -3.6], [0.5, 0.66, 2.6], [0.16, 0.3, -3]]) {
        const a0 = pt(len * v[0], 0), a1 = pt(len * v[1], v[2]);
        line(a0[0], a0[1], a1[0], a1[1], s1, 1); line(a0[0], a0[1] - 0.5, a1[0], a1[1] - 0.5, s4, 1);
      }
    };
    leaf(10, 55, -0.35 + sway * 0.05, 24);
    leaf(10, 46, -0.9 - sway * 0.05, 14);
    leaf(10, 60, -0.05, 27);
    leaf(12, 39, 0.25 + sway * 0.05, 17);
    layer(() => { path(stem, 1.8, 0.8, STEM); }, e0);
    const blooms = [[19, 22, 7.5, 0], [31, 14, 7, 1], [43, 14, 6, 2], [53, 18, 5, 3]];
    for (const b of blooms) {
      const a = Math.sin(p * TAU * 2 - b[3] * 0.8) * 0.28;
      const len = 6 + (3 - b[3]) * 0.3, r = b[2];
      const x = b[0] + Math.sin(a) * len, y = b[1] + Math.cos(a) * len;
      const at = (dx, dy) => [x + dx * Math.cos(a) + dy * Math.sin(a), y - dx * Math.sin(a) + dy * Math.cos(a)];
      path([b, [(b[0] + x) / 2 + 0.8, (b[1] + y) / 2 - 0.6], [x, y - r * 0.2]], 0.35, 0.35, s2);
      const tip = at(0, r * 1.7), drop = at(0, r * 2.25);
      layer(() => { seg(tip[0], tip[1] - 2, drop[0], drop[1], 0.8, r * 0.22 + 0.4, DROP); }, pe);
      layer(() => {
        const l = at(-r * 0.42, r * 0.35), rr = at(r * 0.42, r * 0.35);
        ell(rr[0], rr[1], r * 0.63, r * 0.67, PINKD, -a);
        ell(l[0], l[1], r * 0.63, r * 0.67, PINK, -a);
        poly([at(-r, r * 0.45), at(-r * 0.3, r * 0.3), at(0, r * 0.05), at(0, r * 1.6), at(-0.6, r * 1.6)], PINK, 0.8, 0.56);
        poly([at(0, r * 0.05), at(r * 0.3, r * 0.3), at(r, r * 0.45), at(0.6, r * 1.6), at(0, r * 1.6)], PINKD, 0.8, 0.6);
      }, pk);
      const h = at(-r * 0.58, r * 0.12);
      ell(h[0], h[1], r * 0.13, r * 0.2, p4, 0.6 - a); dot(h[0] - 0.2, h[1] - 0.4, WHITE, 2);
      const n = at(0, -r * 0.05), m = at(0, r * 0.85);
      line(n[0], n[1], m[0], m[1], p0, 2);
      for (const sd of [-1, 1]) { const q0 = at(sd * r * 0.3, r * 0.75), q1 = at(sd * r * 0.12, r * 1.4); line(q0[0], q0[1], q1[0], q1[1], sd < 0 ? p2 : p0, 1); }
      const sA = at(-r * 0.75, r * 1.4), sB = at(r * 0.75, r * 1.4), s0 = at(0, r * 1.45);
      layer(() => {
        for (const [q, c] of [[sA, p3], [sB, p2]]) {
          path([s0, [(s0[0] + q[0]) / 2, (s0[1] + q[1]) / 2 + 0.6], q], 0.45, 0.35, c);
          ell(q[0], q[1], 0.7, 0.7, c);
        }
      }, pk);
    }
    for (let k = 0; k < 5; k += 2) {
      const u = ((f + k * 10) % N) / N;
      const x = 24 + k * 8 + Math.sin(u * TAU * 2) * 2, y = 38 + u * 22;
      fxdot(x, y, p3, 3); fxdot(x + 0.8, y - 0.4, p4, 2);
    }
    if (f % 24 < 6) spark(55, 7, 2, WHITE, p4);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bleeding_heart_hi;
}
]);
