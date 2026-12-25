window.pixelBatch("4651-hi",[
function(){
const bathysphere_hi = (() => {
  // 深海潜水球　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.04, 0.2);
  const SHELL = M(["#101828", "#1e2a40", "#324866", "#4e6c8c", "#7a9ab4", "#b8d2e0", "#eef8ff"], 5, 0.045, 0.25);
  const BAND = M(["#14203a", "#324866", "#6488a8", "#b8d2e0", "#f0faff"], 5, 0.04);
  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8", "#ffffff"], 5, 0.04, 0.25);
  const GLASS = M(["#081636", "#0f2a54", "#17508a", "#2486bc", "#62c8dc", "#d8fbff"], 0, 0, 0.3);
  const cx = 29, cy = 37;

  const legs = sprite(() => {
    layer(() => { seg(18, cy + 15, 14, cy + 21, 2.2, 2, STEEL); seg(40, cy + 15, 44, cy + 21, 2.2, 2, STEEL); });
    layer(() => { seg(10, cy + 22, 18, cy + 22, 1.6, 1.6, STEEL); seg(40, cy + 22, 48, cy + 22, 1.6, 1.6, STEEL); });
    for (const x of [14, 44]) { dot(x, cy + 21, "#2a3048", 3); dot(x - 0.4, cy + 20.6, "#e6eefa", 1); }
  });
  const hull = sprite(() => {
    layer(() => box(cx - 6, cy - 24, 13, 6, STEEL, 2));
    line(cx - 4, cy - 21, cx + 5, cy - 21, "#3a4258", 1);
    for (const x of [-4, 0, 4]) { dot(cx + x + 0.5, cy - 22.6, "#3a4258", 2); dot(cx + x + 0.3, cy - 22.9, "#ffffff", 1); }
    layer(() => ell(cx, cy, 20, 20, SHELL));
    // 外板の継ぎ目
    for (let k = -1; k <= 1; k += 2) {
      path(bez([cx + k * 6, cy - 19], [cx + k * 21, cy - 6], [cx + k * 16, cy + 11], 24), "#26385a", 1);
      path(bez([cx + k * 6 + 0.5, cy - 19], [cx + k * 21.5, cy - 6], [cx + k * 16.5, cy + 11], 24), "#8fb0c8", 1);
    }
    // 帯と鋲
    const up = [], dn = [];
    for (let x = -19.6; x <= 19.6; x += 1.4) {
      const bend = 4 * Math.sqrt(Math.max(0, 1 - x * x / 400));
      up.push([cx + x, cy + 8.8 + bend]); dn.unshift([cx + x, cy + 13 + bend]);
    }
    layer(() => poly(up.concat(dn), BAND, -0.02), "#14203a");
    for (let x = -16.5; x <= 17; x += 5.5) {
      const y = cy + 10.9 + 4 * Math.sqrt(1 - x * x / 400);
      layer(() => ell(cx + x, y, 0.95, 0.95, GOLD), "#2a2440");
    }
    // 丸窓の金枠
    layer(() => ell(cx, cy - 2, 12, 12, GOLD));
    layer(() => ell(cx, cy - 2, 8.6, 8.6, M(["#2e1404", "#6a3410", "#a86418"])), "#4e2408");
    layer(() => ell(cx, cy - 2, 7.8, 7.8, GLASS), "#0a1430");
    path(bez([cx - 5.8, cy - 3], [cx - 5, cy - 7.6], [cx - 0.5, cy - 8.2], 12), "#d8fbff", 2);
    line(cx - 4.6, cy, cx - 4.4, cy + 1, "#d8fbff", 1);
    path(bez([cx + 5.6, cy - 1], [cx + 4.5, cy + 3], [cx + 1, cy + 4], 10), "#62c8dc", 1);
    // 中の小さな明かり
    dot(cx + 2, cy - 1, "#ffe9a0", 2); dot(cx - 2, cy + 1, "#62c8dc", 1);
    for (let k = 0; k < 8; k++) {
      const q = k * TAU / 8 + 0.39, x = cx + 10.3 * Math.cos(q), y = cy - 2 + 10.3 * Math.sin(q);
      layer(() => ell(x, y, 1, 1, GOLD), "#6a3410");
    }
    layer(() => { box(44, 40, 6, 7, STEEL, 1); });
    layer(() => ell(50, 43, 3, 4.6, GOLD));
    layer(() => ell(51, 43, 1.5, 2.8, M(["#ffd54a", "#fff3a8", "#ffffff"])), "#8a4a14");
  });
  const linkA = sprite(() => {
    layer(() => ell(cx, 7, 3, 3.1, STEEL));
    layer(() => ell(cx, 7, 1.2, 1.8, M(["#141022", "#251728", "#3a4258"])), 0);
  });
  const linkB = sprite(() => layer(() => seg(cx, 5, cx, 9, 1.35, 1.35, STEEL)));

  function scene(f, p) {
    const y = 2 * Math.sin(p), yi = R(y * Z) / Z;
    for (let i = 0; i < 4; i++) put(i % 2 ? linkB : linkA, 0, i * 3.5 + i * y / 4);
    // 探照灯の光（点描で透け感）
    const a = 0.32 + 0.3 * Math.sin(p * 2);
    const lx = 50, ly = 43 + yi;
    area(lx, 14, 62.6, 62, (x, py, X, Y) => {
      const dx = x - lx, dy = py - ly, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 3.5 || dist > 13.6) return 0;
      const diff = Math.abs(Math.atan2(dy, dx) - a);
      if (diff > 0.46) return 0;
      if (dist > 11.6 && (X + Y) % 2) return 0;
      if (dist > 9 && diff > 0.3 && ((X | Y) & 1)) return 0;
      if (diff < 0.1) return col(dist < 9 ? "#ffffe0" : "#fff8b8");
      return col(diff < 0.24 ? "#fff0a0" : diff < 0.36 ? "#ffdc6a" : "#e8b848");
    });
    put(legs, 0, y);
    put(hull, 0, y);
    // 泡
    for (let i = 0; i < 9; i++) {
      const u = ((f / N) * (i % 2 + 1) + hash(i + 3)) % 1;
      const bx = [7, 11, 53, 58, 47, 14, 5, 60, 9][i] + Math.sin(u * TAU * 2 + i) * 1.6;
      const by = 59 - u * 52, r = i < 6 ? 0.9 + (i % 3) * 0.35 : 0.55;
      layer(() => area(bx - r, by - r, bx + r, by + r, (x, py) => {
        const d = Math.hypot(x - bx, py - by) / r;
        if (d > 1 || (d < 0.5 && r > 0.7)) return 0;
        return col(x - bx + py - by < 0 ? "#e8fbff" : "#62c8dc");
      }), "#1c4a78");
      dot(bx - r * 0.35, by - r * 0.35, "#ffffff", 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bathysphere_hi;
},
function(){
const noh_stage_hi = (() => {
  // 能舞台　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const HINOKI = M(["#5a3016", "#8a4e24", "#b87432", "#da9c4c", "#f0bc6c", "#ffdc98", "#fff0c4"], 2, 0.06);
  const WOOD = M(["#2a140e", "#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c", "#f8cc86"], 1, 0.07);
  const FLOOR = M(["#6e3b20", "#97562b", "#bd7a3c", "#e0a45c", "#f4c47c", "#ffe4ac"], 1, 0.08);
  const PANEL = M(["#8a5e30", "#a87a44", "#c89a5c", "#e2b874", "#f4d490", "#fce6ac"], 2, 0.05);
  const BARK = M(["#1c0e16", "#2c1a20", "#452a2a", "#63402f", "#85593a", "#a9794a", "#c89a68"], 1, 0.06);
  const TRUNK = M(["#241008", "#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"], 6, 0.11);
  const PINE = M(["#081f1c", "#0f3326", "#19523a", "#287044", "#45944a", "#7cba58", "#b0da70"], 7, 0.13);
  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 5, 0.06, 0.2);
  const STONE = M(["#262c40", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"], 4, 0.09);
  const WALL = M(["#3a2018", "#6b3f28", "#855236", "#9c6642", "#b67c50"], 2, 0.06);

  function pine(x, y, rx, ry) {
    layer(() => { ell(x, y, rx, ry, PINE); ell(x - rx * 0.6, y + 1, rx * 0.55, ry * 0.8, PINE); ell(x + rx * 0.6, y + 1, rx * 0.55, ry * 0.8, PINE); }, "#0c2a22");
    for (let k = -rx * 0.9; k <= rx * 0.9; k += 1.7) {
      const top = y - ry * 0.45 + Math.abs(k) * 0.14 + hash(k + x) * 1.2;
      line(x + k, top, x + k - 0.9, top + 0.9, "#8cc85c", 1);
      line(x + k, top, x + k + 0.9, top + 0.9, "#8cc85c", 1);
      line(x + k + 0.5, top + 2, x + k + 0.5, top + 2.8, "#0f3326", 1);
    }
  }
  const back = sprite(() => {
    layer(() => box(26, 20, 32, 29, PANEL));
    for (let x = 30.5; x < 58; x += 4.6) { line(x, 25, x, 47, "#a87a44", 1); line(x + 0.45, 25, x + 0.45, 47, "#fce6ac", 1); }
    layer(() => curve([[39, 48], [40, 41], [45, 36], [42, 30], [43, 25]], 3.2, 1.2, TRUNK));
    layer(() => seg(43, 36, 50, 33, 1.2, 0.8, TRUNK));
    layer(() => seg(41, 31, 35, 34, 1.1, 0.6, TRUNK));
    for (const k of [[40, 44], [43, 38], [42, 32]]) { line(k[0] - 1, k[1], k[0] + 0.6, k[1] - 0.6, "#2a140e", 1); dot(k[0] + 0.5, k[1] + 1, "#e0a45c", 1); }
    pine(42, 25.5, 8, 4);
    pine(51, 33, 5, 3);
    pine(34, 34, 6, 3);
    pine(49, 41, 5, 2.6);
    // 橋掛かり
    layer(() => box(5, 30, 17, 19, WALL));
    for (let x = 8.5; x < 22; x += 3.5) line(x, 31, x, 47, "#4a2618", 1);
    layer(() => poly([[5, 23], [22, 25], [23, 30], [5, 29]], BARK));
    for (let x = 7; x < 22; x += 1.8) line(x, 24.4 + (x - 5) * 0.11, x, 29, "#2c1a20", 1);
    line(5, 23.2, 21.6, 25.2, "#ffd54a", 2);
  });
  const front = sprite(() => {
    layer(() => box(5, 47, 20, 4, WOOD));
    for (const x of [6, 13, 20]) layer(() => box(x, 43, 2, 5, HINOKI));
    layer(() => box(5, 41.8, 18, 2, HINOKI));
    layer(() => poly([[22, 47], [60, 47], [63, 52], [20, 52]], FLOOR, 0.06));
    for (let x = 26; x < 60; x += 4.4) { line(x, 47.6, x - 1.2, 51.6, "#97562b", 1); line(x + 0.45, 47.6, x - 0.75, 51.6, "#ffe4ac", 1); }
    layer(() => box(21, 52.6, 42, 6.4, WOOD));
    line(21.5, 53.4, 62.5, 53.4, "#ffd88c", 1);
    for (let x = 25; x < 61; x += 6) { layer(() => box(x, 54.4, 2.2, 3.8, M(["#1c0e0a", "#3a1e12", "#5a3018"])), 0); }
    for (const x of [6, 14]) layer(() => box(x, 51.4, 3, 8.4, WOOD));
    layer(() => box(30, 59, 24, 4, STONE, 1));
    line(38, 60, 38, 62.6, "#3a4258", 1); line(46, 60, 46, 62.6, "#3a4258", 1);
    // 柱
    for (const x of [23, 57]) {
      layer(() => box(x, 20, 4, 31, HINOKI));
      line(x + 0.9, 25, x + 0.9, 50, "#ffe8b4", 1);
      layer(() => box(x - 0.5, 49.6, 5, 2.2, GOLD));
    }
    // 屋根
    layer(() => poly([[30, 7], [53, 7], [57, 14], [63, 16], [62, 21], [52, 19.8], [31, 19.8], [21, 21], [20, 16], [26, 14]], BARK, 0.04));
    for (let x = 26; x <= 58; x += 2.6) {
      const x0 = x + (x - 41.5) * -0.15;
      line(x0, 9.6, x, 19.2, "#2c1a20", 1);
      line(x0 + 0.45, 9.6, x + 0.45, 19.2, "#a9794a", 1);
    }
    for (const y of [13, 16.4]) path(bez([23, y + 0.6], [41.5, y - 0.6], [60, y + 0.6], 24), "#452a2a", 1);
    layer(() => box(29, 4.8, 26, 4.2, GOLD, 1));
    for (let x = 32; x < 54; x += 4) { dot(x, 7, "#8a4a14", 2); dot(x - 0.3, 6.7, "#fff3a8", 1); }
    layer(() => ell(29.4, 5.2, 1.4, 1.8, GOLD));
    layer(() => ell(54.6, 5.2, 1.4, 1.8, GOLD));
    path([[21, 20.4], [31, 19.4], [52, 19.4], [62, 20.4]], "#eaa92a", 2);
    layer(() => box(24, 22, 36, 3, WOOD));
    for (let x = 28; x < 58; x += 5) dot(x, 23.5, "#ffd54a", 2);
  });
  const lamps = [false, true].map(hot => [27, 55].map(x => sprite(() => {
    const glow = M(hot ? ["#f4a224", "#ffc83a", "#ffe466", "#fff6a8", "#ffffee"] : ["#b86a14", "#ea9c22", "#ffc83a", "#ffe466", "#fff6a8"]);
    layer(() => box(x - 2, 40, 6, 7, glow, 2.2), "#4a2618");
    for (let y = 41.6; y < 46.5; y += 1.6) line(x - 1.6, y, x + 3.6, y, hot ? "#ffc83a" : "#c07a1c", 1);
    layer(() => { box(x - 2, 39, 6, 1.8, WOOD); box(x, 47, 2, 3, WOOD); box(x - 2, 49, 6, 2, WOOD); });
    if (hot) {
      for (const s of [[-4, 43], [-3.6, 40.4], [-3.6, 45.6], [5.6, 43], [5.2, 40.4], [5.2, 45.6]]) dot(x + s[0], s[1], "#ffe466", 2);
    }
  })));
  const CLOTH = ["#3fa25a", "#f4c232", "#d42e36", "#f2f4fb", "#6a46a8"].map((c, i) =>
    M([["#14482c", "#f4c232", "#6e1020", "#8f93b4", "#2a1c5a"][i].replace("#f4c232", "#8a5a10"), c, ["#8ce08c", "#fff3a8", "#ff8a72", "#ffffff", "#b496ea"][i]], 3, 0.04));

  function scene(f, p) {
    const lift = 6 * Math.max(0, Math.sin(p));
    put(back);
    // 揚幕
    layer(() => {
      const bottom = 47 - lift;
      area(6, 31, 16, 48, (x, y, X, Y) => {
        if (x < 6 || x >= 16) return 0;
        const n = Math.floor((x - 6) / 2), t = (y - 31) / 16;
        const wob = Math.sin(p * 2 + x * 0.8) * (lift > 0.5 ? 0.9 : 0);
        if (y > bottom + wob) return 0;
        const fold = Math.sin((x - 6 + wob * t) * Math.PI) * 0.28;
        const hem = bottom + wob - y < 1 ? -0.2 : 0;
        return sh(CLOTH[n], 0.52 + fold + hem - t * 0.08, X, Y);
      });
      box(5.6, 30.6, 11, 1.6, GOLD);
    });
    put(front);
    const hot0 = Math.sin(p * 3 + 0.01) > 0, hot1 = Math.sin(p * 3 + 2) > 0;
    put(lamps[hot0 ? 1 : 0][0]);
    put(lamps[hot1 ? 1 : 0][1]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return noh_stage_hi;
},
function(){
const nemophila_hi = (() => {
  // ネモフィラの花群れ　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const LEAF = M(["#0c2c22", "#17472e", "#24703a", "#3c9a42", "#68c24c", "#a8e468", "#d8f898"], 4, 0.03);
  const SHADE = M(["#0a241e", "#17472e", "#24703a"], 4, 0.1);
  const SOIL = M(["#1e100a", "#4a2618", "#6e3b20", "#97562b", "#bd7a3c"], 4, 0.16);
  const PETAL = M(["#2c4aa8", "#3f70cc", "#58a0ea", "#7cc4fa", "#a8dcff", "#d2f0ff"], 0);
  const HEART = M(["#b8d8f4", "#e8f6ff", "#ffffff"]);

  const ground = sprite(() => {
    layer(() => ell(34, 57, 22, 5, SOIL));
    for (let i = 0; i < 26; i++) dot(15 + hash(i + 31) * 38, 56 + hash(i + 77) * 4.4, i % 3 ? "#bd7a3c" : "#2a140c", 2);
    layer(() => ell(34, 49, 22, 10, SHADE));
  });
  const leaves = [];
  for (let i = 0; i < 46; i++) {
    const u = hash(i + 1), v = hash(i + 101);
    const x = 10 + u * 48, top = 33 + Math.pow((x - 34) / 25, 2) * 16;
    leaves.push({ x, y: top + v * (56 - top), a: (x - 34) / 30 + (hash(i + 7) - 0.5) * 1.4 });
  }
  leaves.sort((a, b) => a.y - b.y);
  for (const l of leaves) {
    l.s = sprite(() => {
      const c = Math.cos(l.a), s = Math.sin(l.a);
      layer(() => {
        ell(l.x, l.y, 2.1, 4.9, LEAF, l.a);
        ell(l.x - 3, l.y + 2, 3.4, 1.6, LEAF, l.a);
        ell(l.x + 2.4, l.y + 2.6, 2.6, 1.3, LEAF, l.a - 0.6);
      }, "#123a28");
      line(l.x + s * 3.6, l.y - c * 3.6, l.x - s * 3.4, l.y + c * 3.4, "#a8e468", 1);
      for (const k of [-1.2, 1.2]) line(l.x - s * k, l.y + c * k, l.x + s * (1.4 - k) + c * 1.4, l.y - c * (1.4 - k) + s * 1.4, "#68c24c", 1);
    });
  }
  const flowers = [[20, 20, 7], [45, 16, 7], [33, 27, 7.5], [13, 35, 6], [55, 30, 6.5], [24, 41, 6.5], [46, 39, 7], [35, 12, 5.5], [56, 46, 5], [13, 49, 5], [36, 49, 6]]
    .map((q, n) => {
      const x = 34 + (q[0] - 34) * 0.95, y = q[1], r = q[2];
      return {
        q, x, y,
        s: sprite(() => {
          for (let k = 0; k < 5; k++) {
            const a = -Math.PI / 2 + k * TAU / 5 + n * 0.35, ca = Math.cos(a), sa = Math.sin(a);
            layer(() => ell(x + ca * r * 0.55, y + sa * r * 0.55, r * 0.53, r * 0.47, PETAL, a), "#1c2a66");
            for (const o of [-0.34, 0, 0.34]) {
              const b = a + o;
              line(x + Math.cos(b) * r * 0.45, y + Math.sin(b) * r * 0.45, x + Math.cos(b) * r * (o ? 0.72 : 0.84), y + Math.sin(b) * r * (o ? 0.72 : 0.84), o ? "#58a0ea" : "#3f70cc", 1);
            }
          }
          layer(() => ell(x, y, r * 0.46, r * 0.46, HEART), "#a8dcff");
          for (let k = 0; k < 5; k++) {
            const a = Math.PI / 2 + k * TAU / 5 + n * 0.35;
            line(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, "#3f70cc", 1);
            dot(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, "#1c2a66", 2);
          }
          dot(x, y, "#ffd54a", 3);
          dot(x - 0.3, y - 0.3, "#fff3a8", 1);
          for (let k = 0; k < 3; k++) {
            const a = k * TAU / 3 + n;
            dot(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2, "#1c2a66", 2);
          }
        })
      };
    });

  function scene(f, p) {
    const sway = (x, k) => 2 * k * Math.sin(p - x * 0.11);
    put(ground);
    for (const l of leaves) put(l.s, sway(l.x, (60 - l.y) / 40), 0);
    for (const w of flowers) {
      const q = w.q, d = sway(q[0], 1), dy = Math.sin(p - q[0] * 0.11 + 1.3);
      const sx = q[0] * 0.6 + 14, ex = w.x + d, ey = w.y + dy;
      const stem = bez([sx, 54], [sx + (ex - sx) * 0.2, (ey + 54) / 2], [ex, ey], 14);
      path(stem, "#24703a", 2);
      path(stem, "#68c24c", 1);
      put(w.s, d, dy);
    }
    spark(8, 18 + Math.sin(p) * 2, f % 24 < 12 ? 5 : 3, "#a8dcff");
    spark(60, 16, f % 24 < 12 ? 3 : 5, "#a8dcff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nemophila_hi;
},
function(){
const temari_sushi_hi = (() => {
  // 手まり寿司　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const RICE = M(["#948696", "#b4aab8", "#d6ccd0", "#efe8e2", "#fdf9f0", "#ffffff"], 4, 0.05);
  const SALMON = M(["#8a2420", "#b83c2c", "#e0603c", "#fa8656", "#ffa878", "#ffd0ac", "#fff0e0"], 4, 0.025, 0.2);
  const TUNA = M(["#3c0418", "#5e0c24", "#8c142c", "#b82236", "#dc3c46", "#ff7a72", "#ffc0b4"], 4, 0.03, 0.25);
  const GREEN = M(["#0c2c20", "#143d2c", "#1f6238", "#348c42", "#5cb84c", "#a0e06a", "#d4f89c"], 4, 0.06);
  const EGG = M(["#804808", "#b06c12", "#e09a1c", "#ffc62c", "#ffde58", "#fff6b0"], 4, 0.05, 0.15);
  const PINK = M(["#7a2444", "#a23a5e", "#d45a7c", "#f48098", "#ffaab6", "#ffd6da"], 4, 0.04, 0.2);
  const NORI = M(["#08100c", "#14241c", "#1f3a2a", "#32503a", "#56764e"], 4, 0.16);
  const LACQ = M(["#3c0410", "#8a1424", "#b8202e", "#e04038", "#ff7a62"], 0, 0, 0.3);
  const BASE = M(["#08060c", "#14101c", "#251c30", "#382c48", "#54446a"], 0);
  const INNER = M(["#0c0812", "#14101c", "#1c1626", "#2a2038", "#3a2e4c", "#564670"], 1, 0.015);

  function ball(x, y, kind) {
    return sprite(() => {
      layer(() => ell(x, y + 1, 8.6, 8.2, RICE));
      for (let i = 0; i < 34; i++) {
        const a = hash(i + kind * 40) * Math.PI, d = 0.35 + hash(i + 7 + kind) * 0.55;
        const gx = x + Math.cos(a) * d * 8, gy = y + 1 + Math.sin(a) * d * 7.6;
        line(gx, gy, gx + 0.8, gy + (i % 2 ? 0.4 : -0.4), i % 3 ? "#ffffff" : "#b4aab8", 1);
      }
      const top = [SALMON, TUNA, GREEN, EGG, PINK][kind];
      layer(() => {
        area(x - 10, y - 9, x + 10, y + 5, (px, py, X, Y) => {
          const nx = (px - x) / 9.2, ny = (py - y) / 8.6, d = nx * nx + ny * ny;
          if (d > 1) return 0;
          const u = (px - x) / 9;
          const edge = y + 2 - u * u * 4 + (kind === 2 ? Math.sin(px * 2.1) * 0.9 : Math.sin(px * 1.3) * 0.25);
          if (py > edge) return 0;
          let v = light(nx, ny, Math.sqrt(1 - d));
          if (edge - py < 0.7) v -= 0.14;
          return sh(top, v, X, Y);
        });
      });
      if (kind === 0) {
        for (let k = -1; k <= 1; k++) {
          path(bez([x + k * 4.4 - 3, y - 6.4 + Math.abs(k)], [x + k * 4.4 + 0.6, y - 4.4], [x + k * 4.4 + 2, y - 0.6 - Math.abs(k)], 10), "#ffe4d0", 2);
        }
      }
      if (kind === 1) {
        path(bez([x - 6.4, y - 1], [x - 5, y - 5], [x - 1.6, y - 6.6], 10), "#ff9a90", 2);
        path(bez([x - 1, y + 0.4], [x + 2, y - 2], [x + 4.6, y - 5], 10), "#8c142c", 1);
        path(bez([x + 2, y + 0.4], [x + 5, y - 1], [x + 6.4, y - 3], 8), "#ff7a72", 1);
      }
      if (kind === 2) {
        path(bez([x - 7, y - 0.6], [x - 1, y - 3], [x + 5.6, y - 6.4], 14), "#a0e06a", 2);
        for (const v of [[-4, -1.7, -4.6, -5], [-1, -3, 0, -6.4], [1.6, -4.4, 5.6, -3], [-2.6, -2.2, 1, -0.4]]) line(x + v[0], y + v[1], x + v[2], y + v[3], "#a0e06a", 1);
        layer(() => ell(x, y - 7, 2.4, 2, PINK), "#143d2c");
        dot(x - 0.8, y - 7.6, "#ffffff", 1);
      }
      if (kind === 3) {
        layer(() => poly([[x - 2.2, y - 8], [x + 2.8, y - 8], [x + 3, y + 3], [x - 2, y + 3]], NORI, 0.04));
        for (let k = -6; k < 3; k += 2.2) dot(x - 0.8 + hash(k + 9) * 2, y + k, "#56764e", 1);
      }
      if (kind === 4) {
        for (let k = -1; k <= 1; k++) path(bez([x + k * 4 - 1.6, y - 6.4 + Math.abs(k)], [x + k * 4 + 0.6, y - 3.6], [x + k * 4 + 1, y + 0.2 - Math.abs(k)], 10), "#ffffff", 1);
        layer(() => { ell(x - 1.4, y - 7.6, 1.8, 0.9, GREEN, 0.6); ell(x + 1.4, y - 8, 1.8, 0.9, GREEN, -0.6); }, "#143d2c");
      }
      path(bez([x - 5.6, y - 3.6], [x - 5, y - 5.6], [x - 3, y - 6.8], 8), "#ffffff", 2);
      dot(x - 6, y - 2, "#ffffff", 1);
    });
  }
  const tray = sprite(() => {
    layer(() => ell(34, 47, 29, 16, BASE));
    layer(() => ell(34, 45, 29, 15, LACQ));
    layer(() => ell(34, 45, 26, 12.5, INNER));
    for (let a = 0; a < TAU; a += 0.16) {
      const x = 34 + 27.5 * Math.cos(a), y = 45 + 13.8 * Math.sin(a);
      dot(x, y, "#ffd54a", R(a / 0.16) % 2 ? 2 : 1);
    }
    path(bez([10, 42], [14, 34], [30, 33.2], 20), "#564670", 1);
  });
  const spots = [[18, 33, 0], [34, 29, 2], [50, 33, 3], [23, 46, 1], [43, 46, 4]];
  const balls = spots.map(s => ball(s[0], s[1], s[2]));
  const shadows = spots.map(s => sprite(() => layer(() => ell(s[0] + 1.4, s[1] + 8.4, 7.6, 2.4, "#0a0810"), 0)));
  const garnish = sprite(() => {
    layer(() => ell(52, 49, 4, 2.6, PINK), "#6e1c38");
    layer(() => ell(55, 46, 3.4, 2.4, PINK, 0.5), "#6e1c38");
    path(bez([49.6, 49], [52, 47.6], [54.6, 49.4], 8), "#ffd6da", 1);
    path(bez([53.6, 45.6], [55.6, 44.8], [57, 46.8], 8), "#ffd6da", 1);
    layer(() => poly([[7, 46], [14, 41], [12, 46], [16, 49], [9, 50]], GREEN, 0.05));
    line(8, 46.4, 15, 48.8, "#d4f89c", 1); line(10, 46.8, 13, 43, "#a0e06a", 1);
  });

  function scene(f) {
    put(tray);
    for (let i = 0; i < spots.length; i++) {
      const k = (f - i * 8 + N) % N;
      const hop = k < 12 ? 7 * Math.sin(k / 12 * Math.PI) : 0;
      put(shadows[i]);
      put(balls[i], 0, -hop);
    }
    put(garnish);
    if (f % 16 < 8) spark(58, 24, 5, "#ffd54a"); else spark(9, 22, 5, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return temari_sushi_hi;
},
function(){
const yamata_orochi_hi = (() => {
  // 八岐大蛇　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const SCALE = M(["#061c1c", "#0c2c28", "#144434", "#20603e", "#358448", "#64ac58", "#a8d474"], 8, 0.09);
  const BELLY = M(["#5a4a1c", "#8a7a34", "#b8a448", "#dccc68", "#f8ec9c"], 4, 0.05);
  const HORN = M(["#6e4a34", "#a9805e", "#d3ac83", "#ecd2a8", "#fbeaca", "#fffaea"], 2, 0.08);

  function headSprite(dir, blink, tongue) {
    const x = 34, y = 34;
    return sprite(() => {
      if (tongue) {
        const tx = x + dir * 7, ty = y + 3.2;
        layer(() => { curve([[tx - dir * 2, ty], [tx + dir, ty + 0.9], [tx + dir * 3, ty + 0.3]], 0.55, 0.45, M(["#a3203c", "#ff5a6a", "#ffb0b8"])); seg(tx + dir * 1.2, ty + 0.9, tx + dir * 2.6, ty + 2.6, 0.45, 0.35, M(["#a3203c", "#ff5a6a", "#ffb0b8"])); }, "#5c0c24");
      }
      layer(() => {
        curve([[x - dir * 1.6, y - 3], [x - dir * 3.4, y - 5.8], [x - dir * 5.6, y - 7]], 1.5, 0.45, HORN);
      });
      layer(() => { ell(x, y, 5, 4.6, SCALE); ell(x + dir * 4, y + 1, 4, 3, SCALE); });
      line(x + dir * 1.6, y + 2.2, x + dir * 7.2, y + 2, "#0a1414", 2);
      for (const k of [3, 6]) { line(x + dir * k, y + 2.4, x + dir * (k + 0.2), y + 3.7, "#ffffff", 1); line(x + dir * (k + 0.5), y + 2.4, x + dir * (k + 0.5), y + 3, "#fbeaca", 1); }
      dot(x + dir * 7, y - 0.2, "#061c1c", 2);
      if (blink) path([[x - dir * 0.2, y - 1.4], [x + dir * 1.4, y - 0.8], [x + dir * 2.8, y - 1.2]], "#0a1414", 2);
      else {
        layer(() => ell(x + dir * 1.4, y - 1.4, 1.5, 1.2, M(["#a80c10", "#ff3a30", "#ff8a50"])), "#2c0808");
        line(x + dir * 1.6, y - 2, x + dir * 1.6, y - 0.8, "#ffd54a", 1);
        dot(x + dir * 1, y - 1.9, "#ffffff", 1);
        line(x - dir * 0.6, y - 3.6, x + dir * 3.4, y - 2.6, "#061c1c", 2);
      }
      line(x - dir * 3, y - 2.4, x - dir, y - 3.6, "#a8d474", 1);
    });
  }
  const sets = [-1, 1].map(dir => [headSprite(dir, false, false), headSprite(dir, false, true), headSprite(dir, true, false), headSprite(dir, true, true)]);

  const tail = sprite(() => {
    layer(() => curve([[46, 55], [50, 57.4], [54, 58], [57.4, 56.4], [59, 54], [58.6, 51], [57, 49]], 4, 0.8, SCALE));
    for (const s of [[53, 57.6], [57, 55], [58.4, 51.6]]) dot(s[0], s[1] - 1.4, "#a8d474", 2);
  });
  const body = sprite(() => {
    layer(() => ell(33, 54, 19, 9, SCALE));
    layer(() => ell(33, 57, 12, 5.5, BELLY));
    for (let y = 53.6; y <= 61.6; y += 2) path(bez([22.6, y - 0.6], [33, y + 1.6], [43.4, y - 0.6], 16).filter(q => Math.pow((q[0] - 33) / 11.4, 2) + Math.pow((q[1] - 57) / 5.1, 2) < 1), "#8a7a34", 1);
    for (const s of [[18, 53], [21, 57], [46, 52], [49, 56], [20, 49], [44, 58], [29, 48], [38, 49], [16, 56], [46.4, 48.6]]) {
      path([[s[0] - 0.9, s[1] + 0.8], [s[0], s[1]], [s[0] + 0.9, s[1] + 0.8]], "#a8d474", 1);
      line(s[0] - 0.9, s[1] + 1.4, s[0] + 0.9, s[1] + 1.4, "#0c2c28", 1);
    }
  });
  const heads = [[22, 15, -1], [42, 14, 1], [15, 28, -1], [51, 23, 1], [31, 23, -1], [16, 43, -1], [42, 33, 1], [51, 41, 1]];

  function scene(f, p) {
    put(tail);
    heads.forEach((h, i) => {
      const x = h[0] + 2 * Math.sin(p + i * 1.7), y = h[1] + 2 * Math.cos(p * (i % 2 ? 1 : 2) + i * 2.3);
      const bx = 34 + (h[0] - 34) * 0.28, mx = 34 + (h[0] - 34) * 0.35 - h[2] * 5 + 3 * Math.sin(p + i * 2.1);
      const neck = bez([bx, 52], [mx, (y + 52) / 2 - 4], [x - h[2] * 2, y + 1], 9);
      layer(() => curve(neck, 4.6, 2.8, SCALE));
      for (let k = 1; k < 9; k++) {
        const q = neck[k], n = neck[k + 1], dx = n[0] - q[0], dy = n[1] - q[1], l = Math.hypot(dx, dy) || 1;
        const ox = -dy / l, oy = dx / l, s = ox * h[2] >= 0 ? 1 : -1;
        const cx = q[0] + ox * s * 1.7, cy = q[1] + oy * s * 1.7;
        line(cx - ox * 1.3, cy - oy * 1.3, cx + ox * 1.3, cy + oy * 1.3, "#dccc68", 2);
      }
      const blink = (f + i * 11) % N < 2, tongue = (f + i * 7) % 16 < 6;
      put(sets[h[2] < 0 ? 0 : 1][(blink ? 2 : 0) + (tongue ? 1 : 0)], x - 34, y - 34);
    });
    put(body);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yamata_orochi_hi;
},
function(){
const lederhosen_hi = (() => {
  // 革の半ズボン民族服　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 5, 0.07, 0.3);
  const RED = M(["#3c0814", "#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"], 3, 0.05);
  const WHITE = M(["#666a90", "#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"], 3, 0.035);
  const SKIN = M(["#8a4238", "#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"], 0);
  const LEATHER = M(["#1e0e0a", "#3c1e16", "#5c301c", "#804624", "#a46232", "#c8864a", "#e8b070"], 6, 0.085);
  const HAT = M(["#081e18", "#14382c", "#1f523a", "#2e6e48", "#468c56", "#6cac68"], 4, 0.07);
  const PLUME = M(["#6e1020", "#a31a2c", "#d42e36", "#f2f4fb", "#ffffff"], 7, 0.1);

  const HORN = M(["#c07a1c", "#ffd54a", "#fff3a8"]);
  function stitches(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], n = Math.max(1, R(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3));
      for (let k = 0; k < n; k++) {
        const t = k / n, u = (k + 0.5) / n;
        line(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, c, 1);
      }
    }
  }
  function edelweiss(x, y) {
    layer(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        ell(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.5, 0.65, WHITE, a);
      }
    }, "#3c1e16");
    for (const d of [[0, 0], [-0.6, -0.3], [0.6, -0.2], [0, 0.6]]) dot(x + d[0], y + d[1], "#ffd54a", 2);
    dot(x - 0.3, y - 0.3, "#fff3a8", 1);
  }
  const outfit = sprite(() => {
    // シャツと腕
    layer(() => { ell(17, 27, 8, 6.5, WHITE, -0.5); ell(51, 27, 8, 6.5, WHITE, 0.5); });
    layer(() => { seg(13, 30, 11, 37, 3, 2.6, SKIN); seg(55, 30, 57, 37, 3, 2.6, SKIN); });
    layer(() => { ell(11, 39, 3, 3, SKIN); ell(57, 39, 3, 3, SKIN); });
    for (const [x, s] of [[11, 1], [57, -1]]) for (const k of [-0.9, 0.3, 1.4]) line(x + k, 39.8, x + k - s * 0.2, 41.6, "#a85a4a", 1);
    layer(() => { seg(15, 30, 13, 32, 3.5, 3.5, WHITE); seg(53, 30, 55, 32, 3.5, 3.5, WHITE); });
    layer(() => poly([[19, 22], [28, 20], [40, 20], [49, 22], [47, 41], [21, 41]], WHITE));
    path(bez([21.4, 26], [24, 31], [22.6, 38], 10), "#b8bdd6", 1);
    path(bez([46.6, 26], [44, 31], [45.4, 38], 10), "#8f93b4", 1);
    layer(() => { poly([[27, 19], [34, 24], [29, 27]], WHITE, 0.2); poly([[41, 19], [34, 24], [39, 27]], WHITE); }, "#8f93b4");
    for (const y of [28, 30.4]) { dot(34, y, "#8f93b4", 3); dot(33.8, y - 0.2, "#ffffff", 1); }
    // 半ズボン
    layer(() => poly([[20, 40], [48, 40], [52, 58], [37, 59], [34, 49], [31, 59], [16, 58]], LEATHER, -0.02));
    layer(() => poly([[16, 55], [31, 56], [31, 61], [16, 60]], LEATHER, 0.06), "#2a140e");
    layer(() => poly([[37, 56], [52, 55], [52, 60], [37, 61]], LEATHER), "#2a140e");
    for (let x = 18; x <= 30; x += 2.6) {
      for (const xx of [x, x + 21]) { path([[xx - 0.8, 57.2], [xx, 58.6], [xx + 0.8, 57.2]], "#ecd2a8", 1); dot(xx, 59.4, "#ecd2a8", 1); }
    }
    stitches([[22, 44], [19, 53.6]], "#ecd2a8"); stitches([[46, 44], [49.4, 53.6]], "#ecd2a8");
    layer(() => box(20, 39, 29, 4, LEATHER));
    stitches([[21, 40], [48, 40]], "#ecd2a8"); stitches([[21, 42.3], [48, 42.3]], "#ecd2a8");
    // 吊り帯と胸当て
    layer(() => { seg(24, 21, 26, 39, 2, 2, LEATHER); seg(44, 21, 42, 39, 2, 2, LEATHER); });
    stitches([[23.4, 23], [24.8, 37]], "#ecd2a8"); stitches([[44.6, 23], [43.2, 37]], "#ecd2a8");
    layer(() => box(23, 30, 23, 8, LEATHER, 2));
    for (const y of [31.2, 36.8]) { line(25, y, 44, y, "#ffd54a", 1); stitches([[25, y + (y < 34 ? 0.8 : -0.8)], [44, y + (y < 34 ? 0.8 : -0.8)]], "#c07a1c"); }
    edelweiss(34.5, 34);
    for (const x of [27.4, 41.6]) {
      layer(() => { ell(x - 1.2, 34.6, 1.5, 0.8, HAT, 0.6); ell(x + 1.2, 34.6, 1.5, 0.8, HAT, -0.6); ell(x, 33.2, 1.2, 1.2, RED); }, "#1e0e0a");
      dot(x - 0.3, 32.9, "#ffd0c0", 1);
    }
    for (const x of [25, 43]) { layer(() => ell(x, 40, 1.7, 1.7, GOLD), "#4e2408"); dot(x - 0.5, 39.5, "#ffffff", 1); }
    // 前当て
    path([[25, 44], [25, 48.4], [44, 48.4], [44, 44]], "#2a140e", 1);
    stitches([[25.6, 44], [25.6, 47.8], [43.4, 47.8], [43.4, 44]], "#ecd2a8");
    for (const x of [29, 34.5, 40]) { layer(() => ell(x, 45.6, 0.9, 0.9, HORN), "#3c1e16"); }
  });
  const hat = sprite(() => {
    layer(() => ell(34, 10, 11, 7, HAT));
    path(bez([26.6, 8], [34, 4.6], [41.4, 8], 16), "#14382c", 1);
    layer(() => ell(34, 15, 18, 3.5, HAT));
    path(bez([17.6, 15.6], [34, 20], [50.4, 15.6], 30), "#6cac68", 1);
    layer(() => box(24, 11, 21, 3, GOLD));
    for (let x = 26; x < 44; x += 2.4) line(x, 11.4, x + 1.2, 13.4, "#8a4a14", 1);
    layer(() => ell(42, 11, 2.2, 2.2, RED), "#3c0814");
    dot(41.4, 10.3, "#ffffff", 2);
  });
  // シャツ以下は固定（帽子と羽根が揺れる）
  function scene(f, p) {
    const hy = Math.sin(p), sw = Math.sin(p * 2);
    put(outfit);
    const plume = bez([40, 10 + hy], [46 + sw * 2, 5 + hy], [52 + sw * 3, 4 + hy - sw], 9);
    layer(() => curve(plume, 2.6, 0.8, PLUME));
    path(plume, "#fff6e0", 1);
    for (let k = 2; k < 8; k += 1) {
      const q = plume[k];
      line(q[0], q[1], q[0] + 1.6, q[1] + 1.8 - k * 0.12, k < 5 ? "#ff8a72" : "#dadfee", 1);
    }
    put(hat, 0, hy);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lederhosen_hi;
},
function(){
const gecko_yamori_hi = (() => {
  // ヤモリ　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const SKINY = M(["#4c3a38", "#6a5650", "#8c766a", "#ac9684", "#cab6a0", "#e8dac4", "#fff4e0"], 4, 0.06);
  const PINK = M(["#7a2444", "#a23a5e", "#d45a7c", "#f48098", "#ffaab6", "#ffd6da"], 4, 0.03, 0.3);
  const EYE = M(["#6a340c", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 4, 0.04);

  function hand(x, y, dir) {
    layer(() => {
      for (let k = 0; k < 4; k++) {
        const a = dir + (k - 1.5) * 0.75, ex = x + Math.cos(a) * 6, ey = y + Math.sin(a) * 6;
        seg(x, y, ex, ey, 1.25, 0.9, SKINY);
        ell(ex, ey, 2, 2, SKINY);
      }
      ell(x, y, 3, 3, SKINY);
    });
    for (let k = 0; k < 4; k++) {
      const a = dir + (k - 1.5) * 0.75, ex = x + Math.cos(a) * 6, ey = y + Math.sin(a) * 6;
      for (const s of [-0.55, 0.45]) line(ex - 0.8, ey + s, ex + 0.8, ey + s, "#cab6a0", 1);
      dot(ex - 0.6, ey - 1, "#fff4e0", 2);
    }
  }
  const limbs = sprite(() => {
    layer(() => { curve([[28, 29], [23, 31], [18, 31], [15, 28], [13, 24]], 3.6, 2.2, SKINY); curve([[40, 29], [45, 31], [50, 31], [52.6, 28], [54, 24]], 3.6, 2.2, SKINY); });
    layer(() => { curve([[28, 42], [22, 41], [17, 41], [15.4, 45], [15, 50]], 4, 2.4, SKINY); curve([[40, 42], [46, 40.4], [50, 40], [52.4, 44], [53, 48]], 4, 2.4, SKINY); });
    hand(12, 22, -2.1);
    hand(55, 22, -1.0);
    hand(13, 52, 2.3);
    hand(55, 50, 0.7);
  });
  const torso = sprite(() => {
    layer(() => ell(34, 35, 10, 14, SKINY));
    path(bez([34, 24], [32.6, 35], [34, 47], 20), "#e8dac4", 1);
    for (let i = 0; i < 46; i++) {
      const x = 34 + (hash(i + 3) - 0.5) * 16, y = 35 + (hash(i + 33) - 0.5) * 24;
      if (Math.pow((x - 34) / 8.6, 2) + Math.pow((y - 35) / 12.6, 2) > 1) continue;
      dot(x, y, "#8c766a", i % 4 === 0 ? 3 : 2); dot(x - 0.35, y - 0.35, i % 2 ? "#e8dac4" : "#6a5650", 1);
    }
    for (const s of [[30, 29], [37, 31], [32, 37], [39, 39], [31, 43], [35, 46]]) {
      layer(() => ell(s[0], s[1], 1.3, 1, M(["#4c3a38", "#6a5650", "#8c766a"])), 0);
    }
  });
  const head = sprite(() => {
    layer(() => ell(34, 17, 14, 11, SKINY));
    layer(() => { ell(22, 13, 7.5, 7.5, SKINY); ell(46, 13, 7.5, 7.5, SKINY); });
    for (const e of [22, 46]) {
      layer(() => ell(e, 13, 5.7, 5.7, EYE), "#3a2418");
      layer(() => ell(e, 13, 1.6, 4.3, "#14101c"), "#6a340c");
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.3;
        line(e + Math.cos(a) * 3, 13 + Math.sin(a) * 3.6, e + Math.cos(a) * 4.4, 13 + Math.sin(a) * 4.6, "#c07a1c", 1);
      }
      layer(() => ell(e - 2, 10.6, 1.5, 1.3, "#ffffff"), 0);
      dot(e + 2.2, 15.4, "#fff3a8", 3); dot(e - 0.4, 9.4, "#ffffff", 1);
      path(bez([e - 6.6, 10.6], [e, 3.8], [e + 6.6, 10.6], 20), "#6a5650", 1);
    }
    path([[27, 22], [30, 23.4], [34, 24], [38, 23.4], [41, 22]], "#4c3a38", 2);
    dot(31.4, 17, "#4a3a38", 3); dot(36.8, 17, "#4a3a38", 3);
    for (const x of [27.6, 40.4]) {
      area(x - 2, 18.8, x + 2, 21.4, (lx, ly, X, Y) => {
        const d = Math.hypot((lx - x) / 1.9, (ly - 20.1) / 1.1);
        if (d > 1 || (d > 0.6 && (X + Y) % 2)) return 0;
        return col("#f48098");
      });
    }
    for (let i = 0; i < 14; i++) dot(26 + hash(i + 8) * 16, 8 + hash(i + 18) * 6, i % 2 ? "#8c766a" : "#e8dac4", 1);
  });

  function scene(f, p) {
    const tail = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      tail.push([33 + Math.sin(u * 3.2) * 13 + Math.sin(p - u * 4) * 5 * u, 43 + u * 19 - u * u * 6 * (1 + 0.4 * Math.cos(p - 1))]);
    }
    layer(() => curve(tail, 5.5, 1.1, SKINY));
    for (let k = 3; k < 15; k += 2) {
      const a = tail[k], b = tail[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = 4 * (1 - k / 17);
      line(a[0] - dy / l * r, a[1] + dx / l * r, a[0] + dy / l * r, a[1] - dx / l * r, "#6a5650", 1);
    }
    put(limbs);
    put(torso);
    put(head);
    const k = (f + 12) % N;
    const lick = k < 16 ? Math.sin(k / 16 * Math.PI) : 0;
    if (lick > 0.05) {
      const tongue = bez([35, 23], [35 + 16 * lick, 25], [34 + 14 * lick, 23 - 13 * lick], 10);
      layer(() => curve(tongue, 1.9, 2.4, PINK), "#6e1020");
      path(tongue.slice(1, 9), "#d45a7c", 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gecko_yamori_hi;
},
function(){
const poutine_hi = (() => {
  // チーズがけポテトのプーティン　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.08, 0.3);
  const PLATE = M(["#666a90", "#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"], 4, 0.025);
  const STRIPE = M(["#4a0a16", "#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"], 4, 0.025);
  const FRY = M(["#6e3408", "#9a5410", "#cc8018", "#f0ac2c", "#ffd250", "#ffee94", "#fffad0"], 4, 0.07);
  const CURD = M(["#9a7a48", "#c8a46c", "#e8cc90", "#fce8b4", "#fff6d8", "#ffffff"], 4, 0.045);
  const GRAVY = M(["#200c08", "#3a1a12", "#5c2c16", "#82431e", "#aa622c", "#d49050", "#f8d090"], 4, 0.035, 0.25);

  function curd(x, y, r) {
    layer(() => { ell(x, y, r, r * 0.8, CURD); ell(x + r * 0.6, y + 1, r * 0.6, r * 0.55, CURD); }, "#5c2c16");
    path(bez([x - r * 0.7, y - r * 0.1], [x - r * 0.5, y - r * 0.6], [x, y - r * 0.55], 8), "#ffffff", 2);
    dot(x + r * 0.2, y + r * 0.3, "#e8cc90", 2);
  }
  const food = sprite(() => {
    layer(() => ell(30, 43, 25, 7, PLATE));
    const fries = [[10, 44, 8, 28], [17, 40, 14, 22], [24, 40, 26, 20], [31, 40, 29, 24], [37, 40, 44, 22], [45, 42, 51, 27], [52, 46, 57, 34], [15, 46, 30, 30], [40, 44, 24, 28], [48, 46, 36, 29], [7, 47, 20, 37], [33, 46, 50, 34], [12, 48, 27, 44], [50, 48, 33, 40]];
    for (const q of fries) {
      const dx = q[2] - q[0], dy = q[3] - q[1], l = Math.hypot(dx, dy), nx = -dy / l * 2.5, ny = dx / l * 2.5;
      layer(() => {
        poly([[q[0] + nx, q[1] + ny], [q[2] + nx, q[3] + ny], [q[2] - nx, q[3] - ny], [q[0] - nx, q[1] - ny]], FRY, 0.06);
      }, "#6e3408");
      line(q[0] + nx * 0.45, q[1] + ny * 0.45, q[2] + nx * 0.45, q[3] + ny * 0.45, "#ffee94", 1);
      line(q[0] - nx * 0.6, q[1] - ny * 0.6, q[2] - nx * 0.6, q[3] - ny * 0.6, "#cc8018", 1);
      layer(() => ell(q[2], q[3], 2.1, 1.5, FRY, Math.atan2(ny, nx)), "#9a5410");
    }
  });
  const cheese = sprite(() => {
    line(24, 34, 30, 32, "#d49050", 2);
    curd(17, 36, 4.5); curd(30, 31, 5); curd(42, 37, 4.6); curd(25, 43, 4); curd(36, 45, 4); curd(50, 44, 3.6); curd(13, 45, 3.5);
  });
  const plate = sprite(() => {
    const shape = [[5, 45], [14, 49], [30, 50], [46, 49], [56, 45], [50, 60], [42, 62], [18, 62], [11, 60]];
    layer(() => area(5, 45, 56, 62, (x, y, X, Y) => {
      if (!inPoly(shape, x, y)) return 0;
      const u = x + (y - 54) * (x - 30) * 0.012;
      const red = Math.floor((u + 40) / 5) % 2 === 0;
      const ridge = Math.abs(((u + 40) % 2.5) - 1.25) < 0.3 ? -0.07 : 0;
      return sh(red ? STRIPE : PLATE, 0.9 - Math.abs((x - 24) / 50) * 0.7 - (y - 45) / 75 + ridge, X, Y);
    }));
    path([[6, 46], [14, 50], [30, 51], [46, 50], [55, 46]], "#ffffff", 2);
    path([[6, 47], [14, 51], [30, 52], [46, 51], [55, 47]], "#b8bdd6", 1);
  });
  const tongs = sprite(() => {
    layer(() => seg(50, 16, 58, 10, 1.6, 2.2, STEEL));
    line(52, 13.6, 57, 9.8, "#ffffff", 1);
  });
  const piece = sprite(() => curd(47, 20, 5));
  const jaws = sprite(() => {
    layer(() => { seg(45, 20, 51, 16, 0.8, 1.4, STEEL); seg(48, 22, 52, 17, 0.8, 1.4, STEEL); });
  });

  function steam(x, y, i, f) {
    for (let k = 0; k < 18; k++) {
      const u = (k + (f % 12) / 1.5) / 25;
      const sx = x + Math.sin(u * 8 + i * 2) * 2.2, sy = y - u * 14;
      if (((k >> 1) + i) % 4 !== 3) { dot(sx, sy, "#b8bdd6", k < 12 ? 2 : 1); dot(sx + 0.8, sy, "#dadfee", 1); }
    }
  }
  function scene(f, p) {
    put(food);
    layer(() => {
      ell(29, 36, 13, 5.5, GRAVY);
      ell(19, 40, 7, 4, GRAVY);
      ell(40, 41, 9, 4.5, GRAVY);
      [[20, 41, 49], [31, 38, 47], [44, 43, 50]].forEach((d, i) => {
        const len = d[2] - d[1] + 1.5 * Math.sin(p + i * 2);
        seg(d[0], d[1], d[0], d[1] + len, 1.8, 1.5, GRAVY);
      });
    }, "#2a0e0a");
    put(cheese);
    line(38, 40, 43, 39, "#d49050", 2); line(17, 39.6, 20, 39, "#f8d090", 1);
    const lift = 4 * Math.sin(p);
    const fy = 19 - lift;
    const s1 = bez([33, 31], [40 + lift * 0.5, 29], [46, fy + 3], 10), s2 = bez([36, 32], [49, 30 - lift * 0.3], [49, fy + 3], 10);
    layer(() => curve(s1, 2.4, 1.1, CURD), "#8a5a1c");
    layer(() => curve(s2, 1.3, 0.8, CURD), "#8a5a1c");
    path(s1.slice(1, 9), "#ffffff", 1);
    put(tongs, 0, -lift);
    put(piece, 0, -lift);
    put(jaws, 0, -lift);
    put(plate);
    steam(12, 26, 0, f); steam(24, 22, 1, f); steam(58, 36, 2, f);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poutine_hi;
},
function(){
const soba_master_hi = (() => {
  // 蕎麦打ち職人　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const WOOD = M(["#2a140e", "#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c", "#f8cc86"], 1, 0.07);
  const TOP = M(["#8a5428", "#bd7a3c", "#e0a45c", "#f4c47c", "#ffe0a4"], 1, 0.06);
  const PIN = M(["#6e3b20", "#97562b", "#d89a54", "#f4c47c", "#ffe0a4", "#fff6d8"], 1, 0.05, 0.3);
  const WHITE = M(["#666a90", "#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"], 3, 0.04);
  const SKIN = M(["#8a4238", "#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"], 0);
  const SAMUE = M(["#080c24", "#131a3c", "#1f2c5e", "#2e4284", "#4660aa", "#7090d0", "#a0bcec"], 3, 0.05);
  const HAIR = M(["#08060c", "#14101c", "#251c30", "#382c48", "#54446a"], 2, 0.09);
  const DOUGH = M(["#6e5c50", "#8c7a6c", "#ab9886", "#c8b6a0", "#ded0b8", "#f2e8d4", "#fffaea"], 4, 0.035);

  const torso = sprite(() => {
    layer(() => poly([[22, 27], [46, 27], [50, 46], [18, 46]], SAMUE));
    layer(() => poly([[28, 26], [34, 36], [40, 26]], WHITE), "#131a3c");
    line(28.6, 27, 36.6, 40, "#7090d0", 2); line(39.4, 27, 34, 36, "#131a3c", 2);
    path(bez([25, 31], [24, 37], [22.4, 43], 10), "#1f2c5e", 1);
    path(bez([43, 31], [44, 37], [45.6, 43], 10), "#131a3c", 1);
  });
  const head = sprite(() => {
    const hy = 17;
    layer(() => box(31, hy + 7, 7, 5, SKIN));
    layer(() => ell(34, hy, 11, 10.5, SKIN));
    layer(() => { ell(34, hy - 6, 11.5, 5.5, HAIR); box(23, hy - 5, 3, 7, HAIR); box(43, hy - 5, 3, 7, HAIR); });
    layer(() => box(23, hy - 6, 23, 4, WHITE, 1));
    path(bez([24, hy - 4], [34.5, hy - 5.4], [45, hy - 4], 20), "#4660aa", 2);
    layer(() => { ell(46, hy - 4, 2.5, 2, WHITE); seg(47, hy - 3, 51, hy, 1.5, 0.8, WHITE); });
    path(bez([27.4, hy - 1], [29.4, hy - 1.6], [31.4, hy], 8), "#251c30", 2);
    path(bez([36.8, hy], [38.8, hy - 1.6], [40.8, hy - 1], 8), "#251c30", 2);
    for (const x of [30, 39]) {
      layer(() => ell(x, hy + 2, 1.2, 1.4, "#251728"), 0);
      dot(x - 0.3, hy + 1.4, "#ffffff", 2);
    }
    path([[34.4, hy + 2.4], [35, hy + 4], [33.8, hy + 4.2]], "#d4856a", 1);
    path(bez([31.6, hy + 6], [34.2, hy + 7.4], [36.8, hy + 6], 10), "#a85a4a", 2);
    for (const x of [27.4, 41.6]) {
      area(x - 2, hy + 3, x + 2, hy + 6, (lx, ly, X, Y) => {
        const d = Math.hypot((lx - x) / 1.9, (ly - hy - 4.4) / 1.1);
        if (d > 1 || (d > 0.55 && (X + Y) % 2)) return 0;
        return col("#ff8a72");
      });
    }
  });
  const table = sprite(() => {
    layer(() => poly([[10, 41], [58, 41], [63, 56], [5, 56]], TOP, 0.06));
    line(10.6, 41.8, 57.4, 41.8, "#ffe0a4", 1);
    layer(() => box(5, 56, 59, 5, WOOD));
    line(5.6, 56.8, 63, 56.8, "#f8cc86", 1);
    layer(() => { box(8, 61, 6, 3, WOOD); box(54, 61, 6, 3, WOOD); });
  });
  const flour = sprite(() => {
    for (let i = 0; i < 90; i++) {
      const x = 9 + hash(i) * 50, y = 43 + hash(i + 50) * 12;
      dot(x, y, i % 3 ? "#fff6e0" : "#ffffff", i % 9 === 0 ? 2 : 1);
    }
  });
  const pin = sprite(() => {
    layer(() => box(13, 44, 43, 5, PIN, 2));
    line(15, 45, 54, 45, "#fff6d8", 1);
    layer(() => { box(8, 45, 6, 3, WOOD, 1); box(55, 45, 6, 3, WOOD, 1); });
  });
  const hand = sprite(() => {
    layer(() => ell(34, 34, 4.2, 3.6, SKIN));
    for (const k of [-1.5, 0.1, 1.6]) line(34 + k, 34.6, 34 + k, 36.8, "#a85a4a", 1);
    path(bez([31.4, 33], [33, 31.6], [35.6, 31.8], 8), "#ffe6c8", 1);
  });

  function scene(f, p) {
    const roll = Math.sin(p * 2), ry = 46 + 4 * roll, lean = 1.2 * roll;
    put(torso, 0, lean);
    put(head, 0, lean);
    put(table);
    const wide = 16 + 5 * (0.5 - 0.5 * Math.cos(p));
    layer(() => area(34 - wide, 41, 34 + wide, 55, (x, y, X, Y) => {
      const nx = (x - 34) / wide, ny = (y - 48) / 6.8, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = 0.72 - nx * 0.16 - ny * 0.18 - (d > 0.78 ? (ny > 0 ? 0.2 : -0.1) : 0);
      if (Math.abs(d - 0.45) < 0.035 && ny < 0.2) v += 0.14;
      return sh(DOUGH, v, X, Y);
    }), "#6e3b20");
    put(flour);
    put(pin, 0, ry - 46);
    layer(() => {
      curve([[23, 30 + lean], [16.6, 33], [14, 36], [15, ry - 4], [17, ry - 2]], 4.6, 3, SAMUE);
      curve([[45, 30 + lean], [51.4, 33], [54, 36], [53, ry - 4], [51, ry - 2]], 4.6, 3, SAMUE);
    });
    put(hand, 18 - 34, ry - 34);
    put(hand, 50 - 34, ry - 34);
    // 打ち粉
    for (let i = 0; i < 28; i++) {
      const u = (f / 24 + hash(i + 9)) % 1, side = i % 2 ? 1 : -1;
      const x = 34 + side * (16 + hash(i) * 8 + u * 6), y = 50 - Math.sin(u * Math.PI) * (6 + hash(i + 3) * 14);
      dot(x, y, u < 0.5 ? "#ffffff" : "#dadfee", u < 0.4 && i % 3 === 0 ? 3 : 2);
      if (u < 0.3) dot(x + side, y + 0.6, "#dadfee", 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return soba_master_hi;
},
function(){
const water_electrolysis_hi = (() => {
  // 水の電気分解装置　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.08, 0.2);
  const RED = M(["#3c0814", "#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72", "#ffc4b0"], 0, 0, 0.3);
  const DARK = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"], 0, 0, 0.2);
  const TUBE = M(["#5c80a8", "#7aa0c4", "#9cc0e0", "#b8d8ee", "#d4ecfc", "#f4fdff"]);
  const WATER = M(["#104880", "#1d64a8", "#2e8ccc", "#4eb4e4", "#86d6f4", "#d8fbff"]);
  const BRASS = M(["#4a2608", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 5, 0.05);
  const CELL = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"], 5, 0.05);
  const EDGE = "#2b3a66";

  // ガラス内の水（levelより下を円柱の陰影で塗る）
  function water(x0, x1, top, bot) {
    area(x0, top, x1, bot, (x, y, X, Y) => {
      if (x < x0 || x >= x1 || y < top || y >= bot) return 0;
      const u = (x - x0) / (x1 - x0);
      let v = 0.82 - Math.abs(u - 0.25) * 0.75 - (y - top) / 90;
      if (y - top < 0.5) v = 1;
      else if (y - top < 1.1) v += 0.16;
      return sh(WATER, v, X, Y);
    });
  }
  function glassTube(x) {
    return sprite(() => layer(() => box(x, 8, 11, 45, TUBE, 4), EDGE));
  }
  const tubeA = glassTube(11), tubeB = glassTube(46);
  const scale = x => sprite(() => {
    for (let y = 12, k = 0; y < 48; y += 2.5, k++) line(x + (k % 2 ? 7.8 : 6.8), y, x + 9, y, "#2b3a66", 1);
    line(x + 2, 12, x + 2, 40, "#ffffff", 2);
    line(x + 3.4, 13, x + 3.4, 17, "#ffffff", 1);
    layer(() => box(x + 4, 43.5, 3, 9, STEEL), "#14101c");
    for (let y = 45; y < 50; y += 1.3) line(x + 4.3, y, x + 6.6, y, "#3a4258", 1);
    layer(() => box(x - 1, 51, 13, 4, DARK, 1));
    layer(() => box(x + 2, 4.8, 7, 4, STEEL, 1));
    layer(() => box(x, 6.4, 11, 2.2, RED, 0.8));
  });
  const scaleA = scale(11), scaleB = scale(46);
  const center = sprite(() => {
    layer(() => box(31, 16, 6, 28, TUBE), EDGE);
    layer(() => ell(34, 13, 8, 7, TUBE), EDGE);
    layer(() => ell(34, 15, 5.5, 3.5, WATER), EDGE);
    path(bez([28.4, 12], [29.6, 7.8], [34, 7.8], 10), "#ffffff", 2);
  });
  const manifold = sprite(() => {
    layer(() => box(18, 38, 32, 6, TUBE), EDGE);
    water(19, 49, 39.6, 42.8);
  });
  const base = sprite(() => {
    for (const w of [[[16, 54], [10, 58], [14, 60], [21, 60]], [[52, 54], [58, 58], [54, 60], [47, 60]]]) {
      const red = w[0][0] < 30;
      const c = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        c.push([0, 1].map(k => u * u * u * w[0][k] + 3 * u * u * t * w[1][k] + 3 * u * t * t * w[2][k] + t * t * t * w[3][k]));
      }
      layer(() => curve(c, 1.2, 1.2, red ? RED : DARK));
    }
    layer(() => box(21, 54, 27, 9, BRASS, 2));
    layer(() => box(36, 54, 12, 9, CELL, 1));
    layer(() => box(18, 56.6, 3, 4, STEEL));
    line(26, 58.5, 30.4, 58.5, "#4a2618", 2); line(28.2, 56.3, 28.2, 60.7, "#4a2618", 2);
    line(40, 58.5, 44.4, 58.5, "#e6eefa", 2);
    line(34.6, 55, 34.6, 62, "#8a4a14", 1); line(35.2, 55, 35.2, 62, "#fff3a8", 1);
  });

  function scene(f, p) {
    const t = f / N;
    const u = t < 0.82 ? t / 0.82 : 1 - (t - 0.82) / 0.18;
    const lv = [17 + 18 * u, 17 + 9 * u];
    put(center);
    water(32.6, 35.6, 27 - 7 * u, 42);
    put(manifold);
    [11, 46].forEach((x, k) => {
      put(k ? tubeB : tubeA);
      water(x + 1.4, x + 9.6, lv[k], 50.5);
      const rate = k ? 5 : 10;
      for (let i = 0; i < rate; i++) {
        const q = (f / 24 + i / rate + hash((k ? 17 : 3) + i) * 0.1) % 1;
        const by = 46 - q * (44 - lv[k]);
        const bx = x + 5.5 + Math.sin(q * TAU * 2 + i) * 2.1;
        const r = 0.55 + (i % 3) * 0.3 + q * 0.2;
        if (by <= lv[k] + 1) continue;
        layer(() => ell(bx, by, r, r, M(["#86d6f4", "#d8fbff", "#ffffff"])), r > 0.7 ? "#1d64a8" : 0);
        dot(bx - r * 0.3, by - r * 0.3, "#ffffff", 1);
      }
      put(k ? scaleB : scaleA);
    });
    put(base);
    const bx = f % 8 < 4 ? 8 : 60, s = f % 8 < 4 ? -1 : 1;
    path([[bx, 43.6], [bx + s * 1.4, 45.2], [bx, 45.2], [bx + s * 1.2, 47.4]], "#ffd54a", 2);
    dot(bx - s * 1.6, 44, "#fff3a8", 2); dot(bx - s * 1.6, 47, "#fff3a8", 2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return water_electrolysis_hi;
}
]);
