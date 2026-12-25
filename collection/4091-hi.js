window.pixelBatch("4091-hi",[
function(){
const handpan_drum_hi = (() => {
  // ハンドパン　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BRONZE = R("1c2a2a 2a3a3a 4a5c4e 5e6e56 6f7f5c 878a60 9a9a62 b0a66a c8b874 e0d08c efe2a0 fff8cc", 24);
  const GOLD = R("8a5412 cf8d1e ffcb3d fff09a fffbe0 ffffff", 10);
  const CYAN = [C("#2ea8a8"), C("#63d8d0"), C("#b6fff0")];
  const cx = 36, cy = 39;
  const hammer = (lx, ly) => (fbm(lx * 0.75, ly * 1.1) - 0.5) * 0.2 + (sp(lx, ly) - 0.5) * 0.05;
  const NOTES = [];
  for (let k = 0; k < 7; k++) {
    const a = Math.PI / 2 + k * TAU / 7;
    NOTES.push([cx + Math.cos(a) * 20, cy + Math.sin(a) * 11.2]);
  }
  const shellL = bake(() => {
    part(() => ell(cx, cy + 7, 30, 18, (nx, ny, nz, lx, ly) => pk(BRONZE, 0.3 - ny * 0.14 - nx * 0.16 + hammer(lx, ly) + (ny > 0.55 && ny < 0.66 ? 0.14 : 0))));
    part(() => {
      ell(cx, cy + 3, 31, 18.5, (nx, ny, nz, lx, ly) => pk(BRONZE, 0.16 - nx * 0.1 + hammer(lx, ly) * 0.5));
      ell(cx, cy, 31, 18.5, (nx, ny, nz, lx, ly) => pk(BRONZE, 0.78 - (nx + ny) * 0.14 + (sp(lx, ly) - 0.5) * 0.06));
      ell(cx, cy, 29.6, 17.4, (nx, ny, nz, lx, ly) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        const sheen = Math.cos(Math.atan2(ny, nx) * 2 + 1.6) * 0.14 * d;
        return pk(BRONZE, 0.55 - (nx + ny) * 0.14 + sheen + (d > 0.92 ? -0.1 : 0) + hammer(lx, ly));
      });
    });
  });
  function note(x, y, on) {
    ell(x, y, 6.3, 4.5, (nx, ny) => (on ? pk(GOLD, 0.42 - ny * 0.2) : pk(BRONZE, 0.72 + ny * 0.24)));
    ell(x, y + 0.35, 5.5, 3.7, (nx, ny, nz, lx, ly) => (on ? pk(GOLD, 0.7 + ny * 0.2) : pk(BRONZE, 0.3 + ny * 0.2 + hammer(lx, ly) * 0.5)));
    ell(x + 0.5, y + 0.95, 4.5, 2.9, (nx, ny, nz, lx, ly) => (on ? pk(GOLD, 0.92) : pk(BRONZE, 0.4 + ny * 0.14 + hammer(lx, ly) * 0.5)));
    ell(x - 0.3, y + 0.2, 2.5, 1.55, (nx, ny, nz) => (on ? pk(GOLD, 0.6 + nz * 0.2) : pk(BRONZE, lit(nx, ny, nz) * 0.8)));
    dot(x - 1.2, y - 0.4, on ? WH : BRONZE[20], 1);
  }
  function scene(f) {
    stamp(shellL);
    const step = Math.floor(f / 6) % 8;
    const order = [0, 3, 5, 1, 6, 2, 4];
    const on = step === 7 ? -1 : order[step];
    NOTES.forEach(([x, y], k) => note(x, y, k === on));
    part(() => {
      ell(cx, cy, 8.6, 5.6, (nx, ny, nz) => (step === 7 ? pk(GOLD, lit(nx, ny, nz) * 0.75) : pk(BRONZE, lit(nx, ny, nz) * 0.72 + 0.1)));
      ell(cx - 1, cy - 1.5, 5.1, 3.2, (nx, ny, nz, lx, ly) => (step === 7 ? pk(GOLD, lit(nx, ny, nz) * 0.5 + 0.5) : pk(BRONZE, lit(nx, ny, nz) * 0.56 + 0.34 + hammer(lx, ly) * 0.4)));
      line(cx - 3.8, cy - 2.6, cx - 1.8, cy - 3.4, WH, 1);
    }, BRONZE[2]);
    const u = (f % 6) / 6;
    const [sx, sy] = on < 0 ? [cx, cy] : NOTES[on];
    for (let ring = 0; ring < 2; ring++) {
      const r = 6 + (u + ring) * 5;
      for (let a = 0; a < TAU; a += 0.42 / r) {
        const x = sx + Math.cos(a) * r, y = sy + Math.sin(a) * r * 0.65;
        if (((x - cx) / 29) ** 2 + ((y - cy) / 17) ** 2 >= 1) continue;
        if (ring && !(Math.floor(a * 7) % 2)) continue;
        fx(x, y, ring ? CYAN[1] : CYAN[2], ring ? 1 : 2);
      }
    }
    for (let k = 0; k < 3; k++) {
      const v = (f / 24 + k / 3) % 1;
      const rx = 8 + v * 20;
      for (let a = -2.3; a <= -0.84; a += 0.45 / rx) {
        const x = cx + Math.cos(a) * rx, y = 29 + Math.sin(a) * (6 + v * 17);
        if (y < 20 && (v < 0.65 || Math.floor(a * 14) % 2)) {
          fx(x, y, v < 0.4 ? CYAN[2] : CYAN[1], v < 0.5 ? 2 : 1);
          if (v < 0.4) fx(x, y + 0.9, CYAN[0], 1);
        }
      }
    }
    if (on >= 0 && u < 0.5) spark(sx, sy - 4, 2.2, GOLD[4], WH);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return handpan_drum_hi;
},
function(){
const hurdy_gurdy_hi = (() => {
  // ハーディ・ガーディ　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const AMBER = R("2e1206 4a2008 5a2a10 8a4514 a0540c b9661c d0781e e08f2c f4a840 ffbe58 ffd98a", 22);
  const EBONY = R("140c10 2a1c22 3c2a30 543a3c 6b4c48 8a6c60", 10);
  const IVORY = R("b8a284 e3cbb0 f2e4cc fff3dc ffffff", 8);
  const STEEL = R("3a4056 6a728a 8a93a8 c9d0de eef2f8 ffffff", 12);
  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8");
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0");
  const wood = (base) => (lx, ly) => pk(AMBER, base - (lx - 40) / 130 - (ly - 45) / 80 + Math.sin(ly * 1.9 + fbm(lx * 0.12, ly * 0.45) * 8) * 0.07 + (sp(lx, ly) - 0.5) * 0.05);
  const bodyL = bake(() => {
    part(() => {
      seg(21, 43, 10, 38, 4, 2.7, (nx, ny, nz) => pk(AMBER, lit(nx, ny, nz) * 0.6 + 0.08));
      ball(10, 36, 5.6, 5.6, AMBER, 0.08);
      ell(10.5, 36.5, 3.5, 3.5, (nx, ny) => pk(AMBER, 0.14 + (nx + ny) * 0.14));
      ell(10.7, 36.8, 2.4, 2.4, (nx, ny, nz) => pk(AMBER, lit(nx, ny, nz) * 0.7));
      ell(11, 37, 1.1, 1.1, AMBER[18]);
      for (const [x, y] of [[15, 34], [20, 36]]) {
        tube(x, y + 6, x, y, 0.9, 0.9, EBONY, 0.1);
        ell(x, y, 2.5, 2, (nx, ny, nz) => pk(IVORY, lit(nx, ny, nz)));
        tube(x - 2, 46, x - 3, 51, 0.9, 0.9, EBONY, 0.1);
        ell(x - 3, 52, 2.5, 2, (nx, ny, nz) => pk(IVORY, lit(nx, ny, nz)));
      }
    });
    const inner = [[27, 34], [36, 39], [45, 30], [45, 62], [36, 53], [27, 56]];
    const sil = (dy, p) => {
      ell(28, 45 + dy, 11.1, 12.1, (nx, ny, nz, lx, ly) => p(lx, ly));
      ell(48, 46 + dy, 15.1, 17.1, (nx, ny, nz, lx, ly) => p(lx, ly));
      poly(inner.map(([x, y]) => [x, y + dy]), p);
    };
    part(() => sil(3, wood(0.16)));
    part(() => sil(0, wood(0.4)));
    part(() => {
      ell(28, 45, 9.6, 10.6, (nx, ny, nz, lx, ly) => wood(0.66)(lx, ly));
      ell(48, 46, 13.6, 15.6, (nx, ny, nz, lx, ly) => wood(0.66)(lx, ly));
      poly([[27, 36], [36, 41], [45, 32], [45, 60], [36, 51], [27, 54]], wood(0.66));
      line(45, 31, 53, 33, AMBER[19], 1); line(22, 39, 27, 36, AMBER[19], 1);
    }, AMBER[4]);
    for (const x of [31, 31.9]) { line(x, 50, x - 2, 52, AMBER[1], 1); line(x - 2, 52, x, 54, AMBER[1], 1); }
    for (const x of [43, 43.9]) { line(x, 54, x + 2, 56, AMBER[1], 1); line(x + 2, 56, x, 58, AMBER[1], 1); }
    part(() => {
      poly([[56, 42], [62.4, 40], [62.4, 51], [56, 49]], (lx, ly) => pk(EBONY, 0.7 - (ly - 41) / 16));
      for (let y = 43; y < 50; y += 2.4) dot(60, y, GOLD[4], 2);
    });
    line(17, 43, 58, 43, IVORY[4], 1); line(17, 43.6, 58, 43.6, AMBER[3], 1);
    line(17, 46, 58, 47, IVORY[2], 1); line(17, 46.6, 58, 47.6, AMBER[3], 1);
    part(() => {
      const arch = [];
      for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 16) arch.push([50 + Math.cos(a) * 5.2, 50 + Math.sin(a) * 14]);
      poly(arch, (lx, ly) => {
        const n = (lx - 50) / 5.2;
        return pk(AMBER, 0.66 - n * 0.34 + (Math.abs(n + 0.4) < 0.14 ? 0.24 : 0) + Math.sin(lx * 4) * 0.03);
      });
      rect(44.6, 48.6, 11, 1.4, (lx, ly) => pk(GOLD, 0.66 - (lx - 50) / 12));
      for (const x of [46, 50, 54]) dot(x, 46.4, GOLD[5], 1);
    });
  });
  const boxL = bake(() => {
    part(() => {
      rect(19, 36, 26, 11, (lx, ly) => wood(ly < 37.6 ? 0.88 : ly > 44 ? 0.34 : 0.6)(lx, ly));
      rect(21, 39.8, 22, 3.2, (lx, ly) => pk(EBONY, ly < 40.4 ? 0.05 : 0.22));
      for (let k = 0; k < 6; k++) {
        rect(22 + k * 4, 40, 1.4, 2.4, (lx, ly) => pk(GOLD, 0.8 - (ly - 40) / 6));
      }
      rect(19, 45, 26, 1.2, (lx) => pk(GOLD, 0.7 - (lx - 32) / 50));
      for (let x = 21; x < 44; x += 2) dot(x, 37.8, x % 4 === 1 ? IVORY[5] : AMBER[3], 1);
      for (const x of [20.4, 43]) ball(x, 38.4, 0.9, 0.9, GOLD, 0.1);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(bodyL);
    const press = Math.floor(f / 4) % 6;
    const seq = [0, 2, 4, 1, 5, 3];
    for (let k = 0; k < 6; k++) {
      const d = k === seq[press] ? -2 : 0;
      part(() => {
        cyl(21 + k * 4, 46 + d, 2.2, 6, d ? GOLD : EBONY, 0.14);
        rr(20 + k * 4, 51 + d, 4, 3.2, 0.9, (lx, ly) => (d ? pk(GOLD, 0.96 - (ly - 49) / 10) : pk(IVORY, 0.9 - (lx - 20 - k * 4) / 9 - (ly > 53 ? 0.3 : 0))));
      });
    }
    stamp(boxL);
    const a = ph * 2;
    const ex = 62 + Math.cos(a) * 2, ey = 45 + Math.sin(a) * 9;
    part(() => {
      ell(59, 45, 3.6, 5.1, (nx, ny, nz) => pk(STEEL, lit(nx, ny, nz)));
      ell(59.3, 45, 1.6, 2.4, (nx, ny) => pk(STEEL, 0.4 + (nx + ny) * 0.2));
    });
    part(() => seg(60, 45, ex, ey, 1.6, 1.4, (nx, ny, nz) => pk(STEEL, lit(nx, ny, nz) * 0.9 + 0.1)));
    part(() => {
      ball(ex, ey, 2.9, 2.9, RED, 0);
      dot(ex - 1, ey - 1, WH, 2);
    });
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = 24 + k * 15 + u * 6 + Math.sin(u * 8 + k) * 2;
      const y = 27 - u * 17;
      const ramp = k === 1 ? RED : GOLD;
      if (u > 0.9) { spark(x, y, 1, ramp[4], ramp[5]); continue; }
      part(() => {
        ell(x, y, 2.4, 1.9, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) * 0.8 + 0.16));
        dot(x - 0.8, y - 0.6, WH, 1);
        cyl(x + 1.4, y - 6.4, 1.1, 6.6, ramp, 0.14);
        seg(x + 2, y - 6, x + 4.4, y - 4.6, 0.8, 0.6, ramp[4]);
        seg(x + 4.4, y - 4.6, x + 4, y - 2.6, 0.6, 0.3, ramp[3]);
      });
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return hurdy_gurdy_hi;
},
function(){
const instant_camera_hi = (() => {
  // インスタントカメラ　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WHITE = R("8c90a4 b4b8c8 d5d8e4 e4e7ef eef0f6 f8f9fd ffffff", 14);
  const TEAL = R("2a4658 3f6078 5f88a0 73a0b4 86b0c4 9cc4d4 b0d2de d4ecf4", 16);
  const NAVY = R("0e1428 1c2a48 2f4a78 4a70a8 6fb0e8 cfe8ff", 14);
  const CORAL = R("6e0f1e a3162a d02432 ec3d3c ff7a5c ffb49a", 10);
  const PHOTO = R("c9b096 e3cbb0 f4e6cc fff3dc ffffff", 8);
  const GOLD = R("cf8d1e ffcb3d fff09a ffffff", 8);
  const bodyL = bake(() => {
    part(() => {
      rr(10, 12, 53, 37, 5.5, (lx, ly, d) => {
        const x = lx + 0.5, y = ly + 0.5;
        if (y < 33.4) {
          let v = 0.74 - (lx - 36) / 140 - (ly - 22) / 110 + (sp(lx, ly) - 0.5) * 0.04;
          if (y < 14.6) v = 0.96;
          if (x > 58.4) v -= 0.26;
          if (d > -0.8 && lx > 36) v -= 0.14;
          return pk(WHITE, v);
        }
        if (y < 35) return pk(WHITE, 0.98);
        let v = 0.62 - (lx - 36) / 120 - (ly - 40) / 60 + ((Math.floor(lx * 2.24 / 2) + Math.floor(ly * 2.24 / 2)) % 2 ? 0.06 : -0.04) + (sp(lx, ly) - 0.5) * 0.14;
        if (x > 58.4) v -= 0.22;
        if (y > 46) v -= 0.2;
        return pk(TEAL, v);
      });
      line(12, 34.8, 61, 34.8, TEAL[4], 1);
    });
    ["#d02432", "#ff8f26", "#ffcb3d", "#44b868", "#3f8ee0", "#8a5ad0"].forEach((c, k) => {
      const col = C(c);
      rect(30 + k * 2, 36, 2, 12.6, (lx, ly) => (lx < 30 + k * 2 + 0.2 ? mix(col, WH, 0.35) : ly > 45 ? mix(col, INK, 0.28) : col));
    });
    part(() => {
      rr(47, 16, 11, 9, 1.6, (lx, ly, d) => pk(NAVY, d > -0.9 ? 0.04 : 0.14));
      rr(49, 18, 7, 5, 0.8, (lx, ly) => pk(NAVY, 0.3 + (lx + ly < 71 ? 0.22 : 0)));
      line(49.4, 20.8, 51.6, 18.4, WH, 1);
      dot(50.8, 20.8, NAVY[9], 2);
    });
    ball(19, 29, 1.8, 1.8, CORAL, 0.05);
    dot(18.4, 28.4, WH, 1);
    part(() => ell(36, 27, 13.2, 13.2, (nx, ny, nz) => pk(WHITE, 0.64 - (nx + ny) * 0.32 + (nz < 0.42 ? -0.14 : 0))));
    part(() => ell(36, 27, 10.9, 10.9, (nx, ny, nz) => {
      const d = Math.sqrt(nx * nx + ny * ny), a = Math.atan2(ny, nx);
      return pk(TEAL, 0.34 - (nx + ny) * 0.16 + (d > 0.8 && Math.sin(a * 42) > 0.2 ? 0.22 : 0));
    }));
    part(() => {
      ell(36, 27, 8.3, 8.3, (nx, ny) => pk(NAVY, 0.16 + (nx + ny) * 0.14));
      ell(36.5, 27.5, 6.3, 6.3, (nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        return pk(NAVY, 0.22 + (nx + ny) * 0.14 + (Math.abs(d - 0.72) < 0.08 ? 0.18 : 0));
      });
      ell(37, 28, 3.5, 3.5, (nx, ny) => pk(NAVY, nx + ny > 0.6 ? 0.2 : 0.02));
      ell(32.6, 23.6, 2.3, 2.3, (nx, ny) => (nx * nx + ny * ny < 0.45 || bay() > 0.4 ? WH : NAVY[11]));
      ell(40.4, 30.8, 1.2, 1, NAVY[10]);
      dot(39, 32.6, NAVY[9], 1);
    });
    part(() => {
      rect(17, 46, 39, 3.2, (lx, ly) => pk(NAVY, ly < 46.6 ? 0.02 : 0.16));
      line(17.6, 48.4, 55, 48.4, TEAL[10], 1);
    });
  });
  const photoL = bake(() => {
    part(() => {
      rect(21, 48, 31, 18, (lx, ly) => pk(PHOTO, 0.84 - (lx - 36) / 110 - (lx > 49.4 ? 0.3 : 0) + (sp(lx, ly) - 0.5) * 0.06));
      rect(24, 51, 25, 11, (lx, ly) => {
        const hill = 58 + Math.sin(lx * 0.4) * 1.5;
        const peak = ly > 55 && Math.abs(lx - 34) < (ly - 55) * 2;
        if (ly > hill) return pk(R("1c5a34 2e8a48 44b868 8fdc7a", 8), 0.62 - (ly - hill) / 8 + (sp(lx, ly) - 0.5) * 0.5);
        if (peak) return pk(NAVY, ly < 56.6 ? 0.95 : 0.4 - (lx - 34) / 14);
        return pk(R("4a90d8 6fb0e8 a8d4f4 e4f4ff", 8), (ly - 51) / 9);
      });
      ell(43, 54, 2.3, 2.3, (nx, ny, nz) => pk(GOLD, lit(nx, ny, nz) * 0.6 + 0.4));
    }, 0);
  }, INK);
  function scene(f) {
    const t = (f / N + 0.55) % 1;
    const out = t < 0.14 ? 0 : t < 0.52 ? (t - 0.14) / 0.38 : t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
    const down = t > 0.02 && t < 0.14 ? 2 : 0;
    part(() => rr(46, 8 + down, 9, 6, 1.6, (lx, ly) => pk(CORAL, (ly < 8.6 + down ? 0.9 : 0.55) - (lx - 50) / 16)));
    stamp(bodyL);
    const flash = t < 0.1;
    part(() => {
      rr(14, 16, 12, 8, 1.4, (lx, ly) => pk(TEAL, 0.3));
      rect(15, 17, 10, 6, (lx, ly) => {
        if (flash) return WH;
        const rib = Math.abs(((lx * 1.0) % 1.6) - 0.8) < 0.3;
        return pk(R("8ab8d0 b0d2de fff09a fffbe0 ffffff", 8), (lx < 20 ? 0.6 : 0.2) + (rib ? 0.2 : 0) - (ly - 19) / 14);
      });
      line(15.4, 21, 18, 17.6, WH, 1);
    });
    const h = out * 17;
    if (h > 0.4) {
      CL = (x, y) => y >= 48.3;
      stamp(photoL, 0, h - 17);
      CL = null;
    }
    if (flash) {
      const r = t < 0.05 ? 9 : 6;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        for (let d = 3; d <= r; d += 0.45) fx(17 + Math.cos(a) * d, 16 + Math.sin(a) * d, d < 6 ? WH : GOLD[5], d < r - 1.5 ? 2 : 1);
      }
      spark(18, 18, 6, GOLD[5], WH);
    } else if (t > 0.6 && t < 0.72) spark(57, 36, t < 0.63 || t > 0.69 ? 1.2 : 3, GOLD[5], WH);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return instant_camera_hi;
},
function(){
const floppy_disk_hi = (() => {
  // フロッピーディスク　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BLUE = R("0a1848 14286e 2142a8 2a52c0 3367d6 447cec 5c95f0 9cc4ff d8e8ff", 18);
  const STEEL = R("3c4256 6b7288 8a92a8 a7aec2 c0c6d6 d3d8e6 eef2fa ffffff", 16);
  const LABEL = R("bcae98 e3cbb0 f2e4cc fff3dc fffcf2", 8);
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a5c ffb49a", 10);
  const DARK = R("120e1c 2a2438 4a3a52 6a5874", 8);
  const disk = bake(() => {
    const grit = (lx, ly) => (sp(lx, ly) - 0.5) * 0.07;
    part(() => {
      poly([[10, 10], [55, 10], [63.5, 18], [63.5, 64.5], [10, 64.5]], (lx, ly) => pk(BLUE, 0.1 + grit(lx, ly)));
      poly([[8.5, 7.5], [54, 7.5], [61.5, 15], [61.5, 62.5], [8.5, 62.5]], (lx, ly) => pk(BLUE, 0.5 - (lx - 36) / 170 - (ly - 34) / 200 + grit(lx, ly)));
      line(9, 8, 54, 8, BLUE[15], 2);
      line(9, 8, 9, 62, BLUE[12], 2);
      line(54, 8, 61, 15, BLUE[13], 2);
      line(60.6, 16, 60.6, 62, BLUE[4], 2);
      line(10, 61.6, 60, 61.6, BLUE[4], 2);
    });
    part(() => {
      rect(17, 10, 36, 19, (lx, ly) => pk(BLUE, (ly < 11.4 ? 0.1 : 0.28) + grit(lx, ly)));
    }, BLUE[1]);
    part(() => {
      const mag = (lx, ly) => {
        const d = Math.hypot(lx - 31, ly - 20);
        return pk(DARK, 0.2 + Math.sin(d * 4.4) * 0.09 + Math.max(0, Math.cos(Math.atan2(ly - 20, lx - 31) * 2 + 1.4)) * 0.26);
      };
      rect(20, 12, 11, 15, mag);
      ell(31, 20, 10, 10, (nx, ny, nz, lx, ly) => mag(lx, ly));
    });
    part(() => {
      rr(16, 35, 39, 28, 1.2, (lx, ly) => pk(LABEL, 0.86 - (lx - 36) / 140 - (lx > 52.4 ? 0.28 : 0) + (fbm(lx * 1.5, ly * 1.5) - 0.5) * 0.16));
      rect(16, 35, 39, 5, (lx, ly) => pk(RED, (ly < 35.4 ? 0.85 : ly > 38.6 ? 0.32 : 0.55) - (lx - 36) / 110));
      for (let y = 45; y < 60; y += 5) rect(19, y, 33, 0.8, (lx) => pk(BLUE, 0.82 + (lx - 36) / 200));
    });
    for (const x of [12, 58]) {
      part(() => {
        rect(x - 1.2, 55, 3.4, 4.2, (lx, ly) => pk(DARK, ly < 56 ? 0.02 : 0.28));
        line(x - 0.4, 58, x + 1.2, 58, BLUE[11], 1);
      }, BLUE[3]);
    }
    poly([[55, 31], [59.5, 31], [57.2, 34.5]], (lx, ly) => pk(BLUE, 0.92 - (ly - 31) / 10));
  });
  const shutter = bake(() => {
    part(() => {
      rect(19, 9, 22, 19, (lx, ly) => {
        const brush = (h2(Math.floor(ly * Z), 5) - 0.5) * 0.11;
        let v = 0.56 - (lx - 30) / 70 + Math.sin((lx - ly) * 0.34) * 0.16 + brush;
        if (ly < 10) v = 0.96;
        if (lx > 38.6 || ly > 26.4) v -= 0.22;
        return pk(STEEL, v);
      });
      rect(32, 12, 6, 13, (lx, ly) => pk(DARK, lx < 32.4 || ly < 12.6 ? 0.05 : 0.22));
      rect(33, 13, 4, 11, (lx, ly) => pk(BLUE, 0.48 - (ly - 18) / 40 + (lx < 34 ? 0.12 : 0)));
      line(22, 14, 22, 23, STEEL[14], 2); line(23, 14, 23, 23, STEEL[3], 1);
      line(25, 14, 25, 23, STEEL[4], 2); line(26, 14, 26, 23, STEEL[13], 1);
    });
  });
  function scene(f) {
    const t = f / N;
    const bob = Math.round(Math.sin(t * TAU * 2) * Z) / Z;
    const open = t < 0.15 ? 0 : t < 0.38 ? (t - 0.15) / 0.23 : t < 0.65 ? 1 : t < 0.88 ? 1 - (t - 0.65) / 0.23 : 0;
    const slide = open * open * (3 - 2 * open) * 12;
    stamp(disk, 0, bob);
    stamp(shutter, slide, bob);
    const g0 = ((t * 2) % 1) * 150 - 30;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!fb[i] || fb[i] === INK) continue;
        const d = (x + 0.5 - 82) / Z + 35.5 + ((y + 0.5 - 82) / Z + 35.5 - bob) * 0.7 - g0;
        if (d >= 0 && d < 4.6) fb[i] = mix(fb[i], WH, d > 1 && d < 3 ? 0.55 : 0.24);
        else if (d >= 6 && d < 7) fb[i] = mix(fb[i], WH, 0.22);
      }
    }
    if (t > 0.38 && t < 0.56) spark(19 + slide + 3, 9 + bob, t < 0.42 || t > 0.52 ? 1.2 : 3, C("#ffcb3d"), WH);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return floppy_disk_hi;
},
function(){
const jade_rough_hi = (() => {
  // 翡翠の原石　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const JADE = R("062c20 0b4a36 0f6244 127550 1a8c5e 20a26c 34b87c 52cc8c 7cdcaa a4ecc0 dcfce8", 22);
  const ROCK = R("302c3c 4e4a5c 62606e 76727e 8c8890 9e9aa2 b4b0b4 c6c2c4 d8d4d2 e6e2de f8f6f2", 22);
  const grain = (lx, ly) => (fbm(lx * 0.55, ly * 0.55) - 0.5) * 0.42 + (sp(lx, ly) > 0.9 ? 0.13 : sp(lx, ly) < 0.1 ? -0.13 : 0);
  const face = (v, sl) => (lx, ly) => pk(ROCK, v - (ly - 36) * sl + grain(lx, ly));
  const rockL = bake(() => {
    part(() => {
      poly([[5, 50], [9, 30], [20, 17], [33, 9], [48, 13], [62, 27], [67, 45], [60, 59], [44, 65], [22, 63], [9, 59]], face(0.54, 0.005));
      poly([[9, 30], [20, 17], [33, 9], [30, 24], [16, 36]], face(0.86, 0.004));
      poly([[33, 9], [48, 13], [40, 21], [30, 24]], face(0.72, 0.004));
      poly([[5, 50], [9, 30], [16, 36], [19, 52], [9, 59]], face(0.68, 0.007));
      poly([[9, 59], [19, 52], [34, 58], [44, 65], [22, 63]], face(0.34, 0.004));
      poly([[62, 27], [67, 45], [60, 59], [55, 46]], face(0.36, 0.006));
      poly([[44, 65], [60, 59], [55, 46], [42, 57]], face(0.2, 0.004));
      const crack = (pts) => {
        for (let i = 1; i < pts.length; i++) {
          line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], ROCK[3], 1);
          line(pts[i - 1][0] + 0.45, pts[i - 1][1] + 0.45, pts[i][0] + 0.45, pts[i][1] + 0.45, ROCK[18], 1);
        }
      };
      crack([[13, 44], [17, 47], [16, 51]]);
      crack([[24, 17], [23, 22], [26, 26]]);
      crack([[58, 35], [61, 39], [60, 45], [63, 48]]);
      line(16, 36, 30, 24, ROCK[20], 1); line(30, 24, 40, 21, ROCK[18], 1);
    });
  });
  const FACETS = [
    [[[29, 22], [42, 17], [44, 31], [33, 34]], 0.7],
    [[[42, 17], [55, 27], [44, 31]], 0.56],
    [[[29, 22], [33, 34], [20, 39]], 0.52],
    [[[20, 39], [33, 34], [32, 50], [23, 50]], 0.34],
    [[[33, 34], [44, 31], [47, 46], [32, 50]], 0.5],
    [[[44, 31], [55, 27], [58, 42], [47, 46]], 0.32],
    [[[32, 50], [47, 46], [42, 57], [31, 56]], 0.18],
    [[[23, 50], [32, 50], [31, 56]], 0.2],
    [[[47, 46], [58, 42], [53, 53], [42, 57]], 0.12]
  ];
  const jadeL = bake(() => {
    part(() => {
      for (const [q, v] of FACETS) {
        const mx = q.reduce((s, p) => s + p[0], 0) / q.length, my = q.reduce((s, p) => s + p[1], 0) / q.length;
        poly(q, (lx, ly) => {
          const cloudy = (fbm(lx * 0.32 + 5, ly * 0.32) - 0.5) * 0.34;
          const vein = Math.abs(fbm(lx * 0.22, ly * 0.22 + 4) - 0.5) < 0.025 ? 0.16 : 0;
          return pk(JADE, v + cloudy + vein - (lx - mx + ly - my) / 110);
        });
      }
      const edge = (x0, y0, x1, y1, k) => line(x0, y0, x1, y1, JADE[k], 1);
      edge(29, 22, 42, 17, 19); edge(29, 22, 20, 39, 19); edge(42, 17, 55, 27, 16); edge(29, 22, 33, 34, 18);
      edge(33, 34, 44, 31, 18); edge(33, 34, 32, 50, 14); edge(44, 31, 47, 46, 14); edge(42, 17, 44, 31, 15);
      edge(33, 34, 20, 39, 13); edge(47, 46, 58, 42, 11); edge(32, 50, 47, 46, 12);
      poly([[33, 24], [39, 21], [40.4, 25], [34, 28]], (lx, ly) => pk(JADE, 0.92 - (ly - 21) / 20));
      line(34.4, 25.8, 36.4, 23.2, WH, 2);
      dot(38, 23, WH, 2);
    }, JADE[0]);
  });
  const front = bake(() => {
    const l = (a, b, c, d, col) => line(a, b, c, d, col, 2);
    l(20, 39, 23, 50, ROCK[1]); l(23, 50, 31, 57, ROCK[1]); l(31, 57, 42, 58, ROCK[1]);
    l(29, 21, 42, 16, ROCK[20]); l(55, 26, 59, 42, ROCK[19]);
    part(() => {
      poly([[52, 62], [56, 56], [63, 58], [64, 65.5], [56, 66.5]], (lx, ly) => pk(JADE, (ly < 60 ? 0.72 : lx < 58 ? 0.48 : 0.28) + (fbm(lx * 0.8, ly * 0.8) - 0.5) * 0.3));
      line(56.4, 57, 62, 58.6, JADE[20], 1); line(58, 60, 56, 66, JADE[14], 1);
    });
    part(() => poly([[7, 65.5], [10, 61], [15, 62], [16.4, 66.5]], face(1.0, 0.009)));
  });
  function scene(f) {
    const T = f / N;
    stamp(rockL);
    stamp(jadeL);
    const g0 = T * 92 - 4;
    for (const i of jadeL.pix) {
      if (jadeL.d[i] === JADE[0]) continue;
      const x = i % S, y = (i / S) | 0;
      const v = (y + 0.5 - 82) / Z + 35.5;
      const d = (x + 0.5 - 82) / Z + 35.5 + v * 0.55 - g0;
      if (d < 0 || d > 9) continue;
      const core = d > 2 && d < 6;
      fb[i] = mix(fb[i], C("#d4ffe4"), (core ? 0.46 : 0.22) * (v > 48 ? 0.6 : 1));
    }
    stamp(front);
    for (const [x, y, o] of [[36, 20, 0], [52, 35, 0.33], [26, 45, 0.66]]) {
      const u = (T * 2 + o) % 1;
      if (u < 0.3) spark(x, y, u < 0.08 || u > 0.22 ? 1.2 : 3, JADE[18], WH);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return jade_rough_hi;
},
function(){
const marble_block_hi = (() => {
  // 大理石ブロック　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const MARBLE = R("505470 6c7088 80849c 9296ac a6aabc b9bccb cacddb d8dae4 e4e6ee eef0f5 f8f9fc ffffff", 30);
  const TOPQ = [[36, 8], [63, 21], [36, 36], [9, 21]];
  const LEFTQ = [[9, 21], [36, 36], [36, 64], [9, 49]];
  const RIGHTQ = [[36, 36], [63, 21], [63, 49], [36, 64]];
  const stone = (base, sx, sy) => (lx, ly) => {
    const u = lx * sx, v = ly * sy;
    const turb = fbm(u * 0.11, v * 0.11) * 9;
    const flow = Math.abs(Math.sin((u + v) * 0.14 + turb));
    let t = base + (fbm(u * 0.32 + 9, v * 0.32) - 0.5) * 0.22 + (sp(lx, ly) - 0.5) * 0.045;
    if (flow < 0.16) t -= (0.16 - flow) * 0.9;
    else if (flow < 0.3) t += 0.03;
    return pk(MARBLE, t);
  };
  const block = bake(() => {
    const vein = (pts, k, k2) => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const mx = (x0 + x1) / 2 + (h2(i, x0 | 0) - 0.5) * 2.4, my = (y0 + y1) / 2 + (h2(y1 | 0, i) - 0.5) * 2.4;
        line(x0, y0, mx, my, MARBLE[k], 1);
        line(mx, my, x1, y1, MARBLE[k], 1);
        if (k2 !== undefined) { line(x0 + 0.45, y0, mx + 0.45, my, MARBLE[k2], 1); line(mx + 0.45, my, x1 + 0.45, y1, MARBLE[k2], 1); }
      }
    };
    part(() => {
      poly(TOPQ, stone(0.88, 1, 1.9));
      poly(LEFTQ, (lx, ly) => stone(0.66 - (ly - 40) / 220, 1, 1)(lx, ly));
      poly(RIGHTQ, (lx, ly) => stone(0.47 - (ly - 40) / 200, -1, 1)(lx, ly));
      vein([[19, 17], [27, 19], [32, 17], [41, 22], [46, 28]], 16, 21);
      vein([[32, 17], [38, 13], [47, 15]], 21);
      vein([[24, 26], [31, 27], [36, 31]], 21);
      vein([[10, 30], [16, 32], [19, 39], [27, 43], [29, 52], [35, 57]], 10, 15);
      vein([[19, 39], [22, 47], [20, 52]], 11);
      vein([[27, 43], [33, 42]], 14);
      vein([[38, 46], [45, 44], [48, 37], [56, 35], [62, 28]], 5, 9);
      vein([[45, 44], [49, 51], [55, 50]], 7);
      vein([[40, 57], [44, 54]], 7);
      line(9, 21, 36, 36, WH, 2); line(36, 36, 63, 21, MARBLE[26], 2); line(36, 36, 36, 63.5, MARBLE[24], 2);
      line(36, 8, 9, 21, WH, 1); line(36, 8, 63, 21, WH, 1);
    });
    part(() => {
      poly([[56, 17], [64, 21], [64, 28], [58, 25]], (lx, ly) => pk(MARBLE, 0.34 + (sp(lx, ly) - 0.5) * 0.24));
      poly([[56, 17], [58, 25], [52, 22]], (lx, ly) => pk(MARBLE, 0.56 + (sp(lx, ly) - 0.5) * 0.2));
      poly([[9, 43], [15, 46], [13, 52], [9, 49]], (lx, ly) => pk(MARBLE, 0.2 + (sp(lx, ly) - 0.5) * 0.24));
      line(56, 17, 58, 25, WH, 1); line(58, 25, 64, 28, MARBLE[22], 1);
    }, MARBLE[2]);
    part(() => poly([[50, 63], [54, 60], [58, 62], [56, 66.5], [51, 66.5]], (lx, ly) => pk(MARBLE, ly < 63 ? 0.92 - (lx - 54) / 40 : 0.54 + (sp(lx, ly) - 0.5) * 0.2)));
    part(() => poly([[13, 61], [17, 59], [19, 63.5], [14, 63.5]], (lx, ly) => pk(MARBLE, ly < 61 ? 0.84 : 0.46)));
  });
  function scene(f) {
    const T = f / N;
    stamp(block);
    const g0 = T * 130 - 24;
    for (const i of block.pix) {
      if (block.d[i] === INK) continue;
      const x = i % S, y = (i / S) | 0;
      const d = (x + 0.5 - 82) / Z + (y + 0.5 - 82) / Z + 71 - g0;
      if (d >= 0 && d < 9) fb[i] = mix(fb[i], WH, d > 2 && d < 6 ? 0.62 : 0.3);
      else if (d >= 11 && d < 12.4) fb[i] = mix(fb[i], WH, 0.3);
    }
    for (const [x, y, o] of [[36, 36, 0], [12, 21, 0.4], [50, 15, 0.68]]) {
      const u = (T - o + 1 - 0.34) % 1;
      if (u < 0.22) spark(x, y, u < 0.05 ? 2 : u < 0.15 ? 5 : 2, C("#fff09a"), WH);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return marble_block_hi;
},
function(){
const login_bonus_calendar_hi = (() => {
  // ログインボーナス表　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = R("4a2a06 6e420c 8a5412 b0761c cf8d1e e8a82a ffcb3d ffe060 fff09a fffbe0", 20);
  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8", 12);
  const NAVY = R("141838 1e2448 2a3060 3f4a8a 6472b8", 12);
  const CREAM = R("a8906c c9b096 e3cbb0 f4e6cc fff3dc ffffff", 12);
  const GEM = R("0e5478 1c8ab8 2eaad8 46c8f0 80e0fc b6f0ff f0fdff", 12);
  const STEEL = R("3a4056 6a728a 8a93a8 c9d0de ffffff", 10);
  const coin = (x, y) => {
    ell(x, y, 4.7, 4.7, (nx, ny) => pk(GOLD, 0.2 - (nx + ny) * 0.12));
    ell(x, y, 3.9, 3.9, (nx, ny, nz) => pk(GOLD, lit(nx, ny, nz) * 0.66 + 0.3));
    ell(x, y, 2.6, 2.6, (nx, ny) => (nx * nx + ny * ny > 0.6 ? pk(GOLD, 0.34 + (nx + ny) * 0.3) : 0));
    rect(x - 0.1, y - 2, 1.2, 5, (lx) => pk(GOLD, lx < x + 0.3 ? 0.14 : 0.36));
    dot(x - 2.2, y - 2, WH, 2);
  };
  const gem = (x, y) => {
    poly([[x - 5.2, y - 1], [x - 2.4, y - 4.4], [x + 2.4, y - 4.4], [x + 5.2, y - 1], [x, y + 5.4]], (lx, ly) => {
      const n = lx - x;
      if (ly < y - 1) return pk(GEM, Math.abs(n) < 1.8 ? 0.72 : n < 0 ? 0.92 : 0.52);
      const inner = Math.abs(n) < 2 * (1 - (ly - y + 1) / 6.4);
      return pk(GEM, inner ? 0.58 - n / 14 : n < 0 ? 0.4 : 0.14);
    });
    line(x - 5, y - 1, x + 5, y - 1, GEM[11], 1);
    dot(x - 2, y - 2.6, WH, 2);
  };
  const box = (x, y) => {
    rect(x - 5, y - 3, 11, 8, (lx, ly) => pk(RED, (lx > x + 2.5 ? 0.24 : 0.46) - (ly - y) / 30));
    rect(x - 5.4, y - 4.4, 11.8, 3, (lx, ly) => pk(RED, (ly < y - 3.6 ? 0.82 : 0.58) - (lx - x) / 30));
    rect(x - 5, y - 1.2, 11, 0.8, RED[1]);
    rect(x - 1, y - 4.4, 3, 9.4, (lx) => pk(GOLD, 0.82 - (lx - x + 1) / 8));
    for (const s of [-1, 1]) {
      ell(x + 0.5 + s * 2, y - 5.2, 1.9, 1.3, (nx, ny, nz) => (nx * nx + ny * ny < 0.14 ? GOLD[4] : pk(GOLD, lit(nx, ny, nz) * 0.7 + 0.3)));
    }
  };
  const icons = [coin, coin, gem, box, coin, gem, coin, coin, box, gem, coin, box];
  const today = 6;
  const cellX = (k) => 11 + (k % 4) * 13, cellY = (k) => 19 + Math.floor(k / 4) * 14;
  function cell(k, gold) {
    const x = cellX(k), y = cellY(k), isToday = k === today;
    part(() => {
      rr(x, y, 12, 13, 1.4, (lx, ly) => {
        const u = (lx + 0.5 - x) / 12, v = (ly + 0.5 - y) / 13;
        const low = v > 0.84;
        if (gold) return pk(GOLD, low ? 0.3 : v < 0.1 ? 1 : 0.86 - (u + v) * 0.2 + (Math.abs(u + v - 0.55) < 0.08 ? 0.16 : 0));
        if (isToday) return pk(GOLD, low ? 0.6 : v < 0.1 ? 1 : 0.94 - (u + v) * 0.08);
        return pk(CREAM, low ? 0.3 : v < 0.1 ? 1 : 0.9 - (u + v) * 0.16 + (sp(lx, ly) - 0.5) * 0.05);
      });
    }, isToday ? GOLD[12] : INK);
    icons[k](x + 5.5, y + 5.8);
    if (k < today) {
      part(() => {
        ell(x + 8.6, y + 9.6, 3.7, 3.7, (nx, ny, nz) => pk(RED, lit(nx, ny, nz) * 0.6 + 0.24));
        line(x + 6.8, y + 9.6, x + 8.2, y + 11, WH, 2);
        line(x + 8.2, y + 11, x + 10.6, y + 8.4, WH, 2);
      });
    }
  }
  const board = bake(() => {
    part(() => {
      rr(6, 12, 61, 54, 2, (lx, ly, d) => {
        let v = 0.6 - (lx + ly - 74) / 220 + Math.sin((lx + ly) * 0.62) * 0.09 + (sp(lx, ly) - 0.5) * 0.06;
        if (d > -1.2) v += lx + ly < 74 ? 0.28 : -0.3;
        return pk(GOLD, v);
      });
      for (const [x, y] of [[7.8, 13.8], [64.2, 13.8], [7.8, 63.2], [64.2, 63.2]]) { ball(x, y, 1.1, 1.1, GOLD, 0.2); dot(x - 0.3, y - 0.3, WH, 1); }
    });
    part(() => rect(9, 15, 55, 48, (lx, ly) => pk(NAVY, ly < 16.2 || lx < 10.2 ? 0.02 : 0.24 - (ly - 39) / 210 + ((Math.floor(lx / 2) + Math.floor(ly / 2)) % 2 ? 0.05 : 0))), GOLD[2]);
    part(() => {
      poly([[13, 6.6], [59, 6.6], [55, 12], [59, 17.4], [13, 17.4], [17, 12]], (lx, ly) => pk(RED, (ly < 8.4 ? 0.82 : ly > 15.4 ? 0.22 : 0.56) - (lx - 36) / 120 + (Math.abs(lx - 24) < 2 ? 0.1 : 0)));
      line(17, 9, 55, 9, GOLD[13], 1); line(17, 15, 55, 15, GOLD[9], 1);
      for (const x of [27, 36, 45]) {
        const pts = [];
        for (let k = 0; k < 10; k++) {
          const a = -TAU / 4 + k * TAU / 10, r = k % 2 ? 1.2 : 2.9;
          pts.push([x + Math.cos(a) * r, 12.2 + Math.sin(a) * r]);
        }
        poly(pts, (lx, ly) => pk(GOLD, 0.95 - (ly - 10) / 9));
      }
    });
    for (let k = 0; k < 12; k++) if (k !== today) cell(k, false);
  });
  const plainCell = bake(() => cell(today, false)), goldCell = bake(() => cell(today, true));
  const mark = bake(() => {
    const x = cellX(today) + 5.5, y = cellY(today) + 5.8;
    ell(x, y, 5.9, 5.9, (nx, ny, nz, lx, ly) => (nx * nx + ny * ny < 0.6 ? 0 : pk(RED, 0.5 + (sp(lx, ly) - 0.5) * 0.4)));
    line(x - 3, y, x - 1, y + 2.2, RED[6], 3); line(x - 1, y + 2.2, x + 3.2, y - 2, RED[6], 3);
  }, 0);
  function scene(f) {
    const t = (f / N + 0.62) % 1;
    const stamped = t > 0.42;
    const hop = t > 0.42 && t < 0.66 ? Math.sin((t - 0.42) / 0.24 * Math.PI) * 4 : 0;
    stamp(board);
    stamp(stamped ? goldCell : plainCell, 0, -hop);
    if (stamped) stamp(mark, 0, -hop);
    const tx = cellX(today) + 5.5, ty = cellY(today) + 5.8;
    if (t > 0.14 && t < 0.42) {
      const u = Math.min(1, (t - 0.14) / 0.26);
      const y = ty - 20 * (1 - u * u);
      const x = tx + 9 * (1 - u);
      part(() => {
        cyl(x - 3, y - 12, 7, 8, STEEL, 0.04);
        ball(x + 0.5, y - 13, 5.1, 4.1, RED, 0.04);
        dot(x - 1.6, y - 15, WH, 2);
        rr(x - 6, y - 5, 13, 5.4, 1.2, (lx, ly) => pk(RED, (ly < y - 3.6 ? 0.82 : 0.5) - (lx - x) / 24));
        rect(x - 6, y, 13, 2, (lx) => pk(RED, 0.2 - (lx - x) / 40));
      });
    }
    if (t > 0.42 && t < 0.72) {
      const u = (t - 0.42) / 0.3;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.4, r = 8 + u * 9;
        spark(tx + Math.cos(a) * r, ty - hop + Math.sin(a) * r, u < 0.6 ? (k % 2 ? 2 : 1.2) : 0.5, GOLD[12], WH);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return login_bonus_calendar_hi;
},
function(){
const idea_lightbulb_burst_hi = (() => {
  // ひらめきエフェクト　12fps・36コマ
  const S = 164, N = 36, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const GLASS = R("c97a0c e8960e f2a216 ffb828 ffcb3d ffdc5c ffea80 fff09a fff8c8 fffdea ffffff", 24);
  const AMBER = R("5c3408 8a5412 cf8d1e f2a216 ffcb3d", 10);
  const METAL = R("3c4256 6b7288 8a92a8 a7aec2 d9deea ffffff", 14);
  const STARS = [[13, 16, "#4cd0f0", 0], [59, 18, "#ff6fa8", 0.1], [11, 46, "#ff6fa8", 0.18], [61, 45, "#4cd0f0", 0.06], [23, 61, "#ffcb3d", 0.14], [50, 60, "#ffcb3d", 0.22]];
  function scene(f) {
    const t = (f / N + 0.36) % 1;
    let s = 1, hop = 0;
    if (t < 0.14) { s = 0.45 + t / 0.14 * 0.75; hop = (1 - t / 0.14) * 8; }
    else if (t < 0.24) { s = 1.2 - (t - 0.14) / 0.1 * 0.25; hop = -1; }
    else if (t < 0.32) { s = 0.95 + (t - 0.24) / 0.08 * 0.05; }
    else if (t > 0.86) { s = 1 - (t - 0.86) / 0.14 * 0.55; hop = (t - 0.86) / 0.14 * 8; }
    const bright = t > 0.28 && t < 0.72;
    const flash = t > 0.3 && t < 0.4;
    const cx = 36, cy = 33 + hop;
    if (t > 0.2 && t < 0.82) {
      const u = (t - 0.2) / 0.62;
      const inner = 19 + (u < 0.25 ? u * 8 : 2), len = u < 0.2 ? u * 35 : u < 0.7 ? 7 : 7 * (1 - (u - 0.7) / 0.3);
      for (let k = 0; k < 8; k++) {
        if (k === 4) continue;
        const a = k * Math.PI / 4 - Math.PI / 2, l = k % 2 ? len * 0.7 : len;
        if (l < 1) continue;
        part(() => seg(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * (inner + l), cy + Math.sin(a) * (inner + l), 1.7, 1.2, (nx, ny, nz) => pk(GLASS, (k % 2 ? 0.36 : 0.6) + nz * 0.3)), AMBER[4]);
      }
    }
    const r = 15 * s;
    const by = cy + r * 0.95;
    part(() => {
      const w = Math.max(5, 13 * s), h = Math.max(4, 10 * s);
      cyl(cx - w / 2 + 0.5, by, w, h, METAL, 0.02);
      for (let k = 1; k < 4; k++) {
        line(cx - w / 2 + 0.2, by + k * 2.7 * s, cx + w / 2, by + k * 2.7 * s - 1.2, METAL[1], 2);
        line(cx - w / 2 + 0.2, by + k * 2.7 * s + 0.8, cx + w / 2, by + k * 2.7 * s - 0.4, METAL[11], 1);
      }
      ell(cx + 0.3, by + 10.5 * s, 4 * s, 2.5 * s, (nx, ny, nz) => pk(METAL, lit(nx, ny, nz) * 0.6));
    });
    const lift = flash ? 0.34 : bright ? 0.14 : -0.04;
    part(() => {
      poly([[cx - r * 0.75, cy + r * 0.5], [cx + r * 0.75, cy + r * 0.5], [cx + r * 0.42, by + 1], [cx - r * 0.42, by + 1]], (lx, ly) => pk(GLASS, 0.4 + lift - (lx - cx) / (r * 3.4)));
      ell(cx, cy, r, r, (nx, ny, nz) => {
        const d = nx * nx + ny * ny;
        let v = 0.5 + lift + lit(nx, ny, nz) * 0.3 + (1 - d) * 0.14;
        if (d > 0.74 && nx + ny > 0.5 && d < 0.9) v += 0.2;
        return pk(GLASS, v);
      });
      poly([[cx - r * 0.6, cy + r * 0.62], [cx + r * 0.6, cy + r * 0.62], [cx + r * 0.42, by], [cx - r * 0.42, by]], (lx, ly) => pk(GLASS, 0.36 + lift - (lx - cx) / (r * 2.8)));
    }, AMBER[2]);
    const fil = flash ? AMBER[7] : AMBER[4];
    for (const d of [-1, 1]) {
      line(cx + d * 4 * s, by - 1, cx + d * 4 * s, cy + 1, fil, 2);
    }
    for (let k = 0; k < 8; k++) {
      const x0 = cx - 4 * s + k * s, y0 = cy + 1 - (k % 2) * 3 * s;
      line(x0, y0, x0 + s, cy + 1 - ((k + 1) % 2) * 3 * s, flash ? AMBER[6] : bright ? AMBER[7] : AMBER[2], 2);
    }
    ell(cx - r * 0.45, cy - r * 0.45, r * 0.2, r * 0.3, (nx, ny) => (nx * nx + ny * ny < 0.55 || bay() > 0.45 ? WH : 0));
    dot(cx - r * 0.62, cy - r * 0.04, WH, 3);
    for (const [x, y, c, o] of STARS) {
      const u = (t - 0.28 - o * 0.5) / 0.5;
      if (u < 0 || u > 1) continue;
      const k = 0.65 + Math.min(1, u * 1.6) * 0.35;
      spark(cx + (x - cx) * k, 33 + (y - 33) * k, u < 0.12 ? 1 : u < 0.6 ? 3 : u < 0.8 ? 2 : 1, C(c), WH);
    }
    if (t > 0.55) {
      const u = (t - 0.55) / 0.45;
      for (let k = 0; k < 12; k++) {
        const a = k * 0.5236 + 0.26, d = 19 + u * 9;
        const x = cx + Math.cos(a) * d, y = 34 + Math.sin(a) * d + u * u * 5;
        if (y >= 66) continue;
        fx(x, y, k % 3 ? AMBER[8] : GLASS[18], u < 0.75 ? 3 : 2);
        if (u < 0.6) fx(x + 1.2, y, AMBER[5]);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return idea_lightbulb_burst_hi;
},
function(){
const oni_kanabo_hi = (() => {
  // 鬼の金棒　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const IRON = R("100e1a 1c1a2a 26243a 302e46 4a4a66 5c5e7a 70728e 8a8ea8 a4a8c0 c4c8da", 24);
  const SILVER = R("4a4e68 70728e a4a8c0 d8dcea f4f6fc ffffff", 14);
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0", 14);
  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8", 14);
  const studs = [];
  for (let r = 0; r < 5; r++) {
    const y = 8 + r * 7.5, w = 8 - (y - 4) * 0.122;
    studs.push([36 - w * 0.62, y, r * 2], [36 + w * 0.22, y + 3.6, r * 2 + 1]);
  }
  const club = bake(() => {
    xf(0, 0, 0, 0, -2);
    const iron = (v) => (lx, ly) => {
      const pit = sp(lx, ly);
      return pk(IRON, v - (ly - 24) / 260 + (fbm(lx * 0.8, ly * 0.35) - 0.5) * 0.22 + (pit > 0.94 ? 0.16 : pit < 0.06 ? -0.14 : 0));
    };
    part(() => {
      poly([[26, 5], [31, 2], [41, 2], [46, 5], [39, 45.5], [33, 45.5]], (lx, ly) => {
        const w = 10 - (ly - 4) * 0.17, u = (lx - 36) / w;
        return iron(u < -0.4 ? 0.6 : u < -0.28 ? 0.84 : u < 0.35 ? 0.42 : u < 0.45 ? 0.6 : 0.22)(lx, ly);
      });
      poly([[29, 5], [32, 2], [40, 2], [43, 5]], iron(0.82));
      line(29, 5, 43, 5, IRON[20], 1);
    });
    for (const [x, y] of studs) {
      part(() => {
        ball(x, y, 1.9, 1.9, SILVER, -0.08);
        dot(x - 0.7, y - 0.7, WH, 1);
      }, IRON[1]);
    }
    for (let r = 0; r < 5; r++) {
      const y = 9 + r * 7.5, w = 8 - (y - 4) * 0.122;
      ell(36 + w * 0.88, y, 1.3, 2, (nx, ny, nz) => pk(SILVER, lit(nx, ny, nz) * 0.6));
    }
    part(() => {
      rr(31, 45, 11, 4.4, 1.2, (lx, ly) => pk(GOLD, (ly < 45.6 ? 0.94 : ly > 47.6 ? 0.24 : 0.6) - (lx - 36) / 22));
      for (let x = 33; x < 41; x += 3) dot(x, 46.8, GOLD[2], 2);
    });
    part(() => {
      cyl(33, 49, 7, 17, RED, 0);
      rect(33, 49, 7, 17, (lx, ly) => {
        const m = (((ly * 2 + lx) % 9) + 9) % 9;
        const u = (lx - 36) / 3.5;
        return m < 1.8 ? pk(RED, 0.1 - u * 0.06) : m < 2.7 ? pk(RED, 0.74 - u * 0.3) : 0;
      });
    });
    part(() => {
      rr(32, 65, 9, 4.4, 1.2, (lx, ly) => pk(GOLD, (ly < 65.6 ? 0.94 : ly > 67.6 ? 0.26 : 0.6) - (lx - 36) / 18));
      ball(36.5, 70, 2.6, 1.9, GOLD, -0.06);
    });
  }, INK);
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const swing = 0.11 * Math.sin(ph * 2) + 0.03 * Math.sin(ph * 4);
    const ang = Math.PI / 4;
    const rot = (lx, ly, a) => [36 + (lx - 36) * Math.cos(a) - (ly - 36) * Math.sin(a), 34 + (lx - 36) * Math.sin(a) + (ly - 36) * Math.cos(a)];
    const [gx, gy] = rot(36, 68, ang + swing * 0.5);
    const sway = Math.sin(ph * 2 - 1.2) * 3;
    if (Math.abs(Math.cos(ph * 2)) > 0.6) {
      const dir = Math.cos(ph * 2) > 0 ? -1 : 1;
      for (let k = 0; k < 2; k++) {
        for (let a = 0.05; a < 0.42; a += 0.012) {
          const rad = 30 - k * 8;
          const th = -Math.PI / 4 + swing + dir * (0.2 + a);
          fx(36 + Math.cos(th) * rad, 36 + Math.sin(th) * rad, a < 0.22 ? IRON[20] : IRON[15], a < 0.3 ? 2 : 1);
        }
      }
    }
    spin(club, ang + swing, 36, 34, -1, 0);
    const lit0 = 9 - Math.floor(t * 20) % 10;
    for (const [x, y, k] of studs) {
      if (k !== lit0) continue;
      xf(ang + swing, 36, 36, -1, -2);
      ell(x, y, 1.9, 1.9, (nx, ny, nz) => pk(GOLD, lit(nx, ny, nz) * 0.4 + 0.62));
      xf();
    }
    const tx = gx + sway, ty = gy;
    part(() => {
      const cord = (nx, ny, nz, s, lx, ly) => pk(RED, lit(nx, ny, nz) * 0.7 + ((Math.floor((lx + ly) * 1.6) % 2) ? 0.14 : -0.04));
      seg(gx, gy, gx + 5 + sway * 0.5, gy - 2, 0.9, 0.9, cord);
      seg(gx + 5 + sway * 0.5, gy - 2, tx + 7, ty, 0.9, 0.9, cord);
    });
    part(() => {
      const hx = tx + 7 + sway * 0.3;
      for (let k = -3; k <= 3; k++) {
        seg(hx + k * 0.4, ty + 3, hx + k * 1.1 + sway * 0.8, ty + 8.6 - Math.abs(k) * 0.7, 0.8, 0.55, (nx, ny, nz, s) => pk(RED, (k < 0 ? 0.62 : k > 0 ? 0.36 : 0.76) + nz * 0.1 - s * 0.14));
      }
      ball(hx, ty + 1, 2.5, 2.5, GOLD, 0);
      line(hx - 1.8, ty + 2.6, hx + 1.8, ty + 2.6, GOLD[2], 2);
      dot(hx - 0.9, ty, WH, 1);
    });
    for (const [x, y, k] of studs) {
      if (k !== lit0) continue;
      const [sx, sy] = rot(x, y, ang + swing);
      spark(sx - 1, sy, 3.2, GOLD[10], WH);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return oni_kanabo_hi;
},
function(){
const alarm_bell_clock_hi = (() => {
  // ベル目覚まし時計　12fps・24コマ
  const S = 164, N = 24, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const RED = R("43060f 6e0f1e a3162a c01c2e d02432 ec3d3c ff7a5c ffc0a8", 18);
  const STEEL = R("41475e 5a6078 868ea6 b4bbcd dde1ec ffffff", 18);
  const GOLD = R("5c3408 8a5412 cf8d1e ffcb3d fff09a fffbe0", 12);
  const FACE = R("c4aa8c e3cbb0 f4e4ca fff3dc fffcf2", 10);
  const legs = bake(() => {
    part(() => {
      for (const s of [-1, 1]) {
        seg(36 + s * 12, 57, 36 + s * 18, 64, 2.7, 2.1, (nx, ny, nz) => pk(RED, lit(nx, ny, nz) * 0.8 + (s < 0 ? 0.14 : 0)));
        ball(36 + s * 18.5, 64.5, 3.1, 2.6, STEEL, 0.02);
        dot(36 + s * 18.5 - 1, 63.5, WH, 2);
      }
    });
    part(() => {
      for (let a = -2.5; a <= -0.64; a += 0.04) {
        seg(36 + Math.cos(a) * 17, 27 + Math.sin(a) * 18, 36 + Math.cos(a) * 17, 27 + Math.sin(a) * 18, 1.3, 1.3, (nx, ny, nz) => pk(STEEL, lit(nx, ny, nz) * 0.7 + 0.1));
      }
    });
  });
  const bells = [-1, 1].map((s) => bake(() => {
    part(() => tube(36 + s * 11, 27, 36 + s * 16, 19, 1.6, 1.6, STEEL, -0.2));
    const bx = 36 + s * 17, by = 18;
    xf(s * 0.65, bx, by, 0, 0);
    part(() => {
      const dome = [];
      for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 24) dome.push([bx + Math.cos(a) * 10.1, by + 3 + Math.sin(a) * 11]);
      poly(dome, (lx, ly) => {
        const n = (lx - bx) / 10, m = (ly - by - 3) / 11;
        let v = lit(n, m, Math.sqrt(Math.max(0, 1 - n * n - m * m))) * 0.72 + 0.14;
        if (Math.abs(n + 0.5) < 0.09 && m > -0.7) v += 0.34;
        if (Math.abs(n - 0.62) < 0.07) v += 0.2;
        return pk(STEEL, v);
      });
      rr(bx - 11, by + 2.8, 23, 3.4, 1.4, (lx, ly) => pk(STEEL, (ly < by + 3.6 ? 0.84 : 0.34) - (lx - bx) / 60));
      ball(bx, by - 9, 2.3, 2.1, GOLD, 0.02);
      dot(bx - 0.8, by - 9.8, WH, 1);
    });
    xf();
  }));
  const body = bake(() => {
    part(() => ell(36, 42, 21.1, 20.6, (nx, ny, nz, lx, ly) => {
      let v = lit(nx, ny, nz) * 0.84 + 0.04;
      const d = nx * nx + ny * ny;
      if (d > 0.76 && d < 0.88 && nx + ny > 0.6) v += 0.22;
      if (d > 0.7 && d < 0.8 && nx + ny < -0.9) v += 0.24;
      return pk(RED, v);
    }));
    part(() => ell(36, 42, 16.6, 16.1, (nx, ny) => pk(GOLD, 0.6 - (nx + ny) * 0.3)), RED[1]);
    part(() => {
      ell(36, 42, 14.6, 14.1, (nx, ny) => pk(FACE, 0.24 + (nx + ny) * 0.2));
      ell(35.5, 41.5, 13.5, 13, (nx, ny, nz, lx, ly) => pk(FACE, 0.82 - (nx + ny) * 0.08 + (sp(lx, ly) - 0.5) * 0.08));
    }, GOLD[2]);
    for (let k = 0; k < 60; k++) {
      const a = k * TAU / 60;
      if (k % 5) dot(36 + Math.cos(a) * 12, 42 + Math.sin(a) * 11.6, FACE[1], 1);
      else line(36 + Math.cos(a) * (k % 15 ? 11 : 9.8), 42 + Math.sin(a) * (k % 15 ? 10.7 : 9.6), 36 + Math.cos(a) * 12.2, 42 + Math.sin(a) * 11.8, INK, k % 15 ? 1 : 2);
    }
    seg(36, 42, 31, 38, 1.1, 0.5, INK);
    seg(36, 42, 43, 36, 0.8, 0.35, INK);
  });
  function scene(f) {
    const ph = f / N * TAU;
    const ringing = f < 18;
    const jump = ringing ? [0, -2, -3, -2, 0, 0][f % 6] : 0;
    const hit = ringing ? (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
    const tilt = hit * 0.045;
    spin(legs, tilt, 36, 60, 0, jump);
    bells.forEach((L, i) => {
      const s = i ? 1 : -1;
      spin(L, tilt, 36, 60, hit === s ? s : 0, jump);
    });
    xf(tilt, 36, 60, 0, jump);
    part(() => {
      tube(36, 25, 36 + hit * 6, 13, 1.2, 1.1, STEEL, -0.1);
      ball(36 + hit * 6.5, 12, 3.3, 3.3, STEEL, 0.02);
      dot(36 + hit * 6.5 - 1.2, 10.8, WH, 2);
    });
    xf();
    spin(body, tilt, 36, 60, 0, jump);
    xf(tilt, 36, 60, 0, jump);
    line(36, 42, 36 + Math.cos(ph) * 9.4, 42 + Math.sin(ph) * 9.2, RED[9], 1);
    line(36, 42, 36 - Math.cos(ph) * 3, 42 - Math.sin(ph) * 3, RED[7], 2);
    ball(36, 42, 1.9, 1.9, GOLD, 0);
    dot(35.3, 41.3, WH, 1);
    for (let a = 2.95; a < 4.25; a += 0.03) {
      dot(36 + Math.cos(a) * 13, 42 + Math.sin(a) * 12.6, WH, a > 3.3 && a < 3.9 ? 2 : 1);
    }
    xf();
    if (ringing) {
      for (const s of [-1, 1]) {
        const u = (f % 3) * 1.2;
        for (let a = -0.5; a <= 0.5; a += 0.03) {
          fx(36 + s * (26 + Math.cos(a) * 4 + u * 0.6), 34 + Math.sin(a) * 13, GOLD[5]);
        }
        for (let k = 0; k <= 8; k++) fx(36 + s * (26 + u + 3 * k / 8), 50 + 3 * k / 8, GOLD[5]);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return alarm_bell_clock_hi;
}
]);
