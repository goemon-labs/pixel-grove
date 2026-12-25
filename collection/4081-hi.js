window.pixelBatch("4081-hi",[
function(){
const water_ring_game_hi = (() => {
  // ウォーターリングゲーム　12fps・48コマ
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

  const SHELL = R("0e3a62 1c5f8f 2577a8 2f8fc4 45a8d4 59bfe4 9be2f4 d8f8ff");
  const WATER = R("3a9cc8 59bfe4 7ed2ee 9be2f4 b8ecf8 cdf4fb eefcff");
  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8");
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0");
  const RINGS = [RED, GOLD, R("14501e 23762f 3aa655 5cc460 8fe06a cbf7a0"), R("3a1a62 5c2c8c 8b4fc0 aa6cd8 c794ee ead0ff"), R("5a0818 86102a b3243c d8485c ff7a7a ffc0b8")];
  const toy = bake(() => {
    part(() => {
      rr(13, 5, 47, 62, 6.5, (lx, ly, d) => {
        let v = 0.66 - (lx - 36) / 90 - (ly - 36) / 150;
        if (d > -1.8) v = 0.5 - (lx - 36) / 45 - (ly - 36) / 62;
        else if (d > -2.6) v += 0.16;
        if (ly > 49.5) v -= 0.14;
        return pk(SHELL, v);
      });
      line(16, 49.4, 56, 49.4, SHELL[1], 1);
      line(16, 50.1, 56, 50.1, SHELL[6], 1);
      for (const [x, y] of [[16.5, 63], [55.5, 63]]) { ball(x, y, 1, 1, SHELL, -0.2); line(x - 0.6, y, x + 0.6, y, SHELL[0], 1); }
    });
    part(() => {
      rr(17, 9, 39, 40, 2.5, (lx, ly, d) => {
        const caust = Math.sin(lx * 0.75 + fbm(lx * 0.14, ly * 0.14) * 8) * Math.sin(ly * 0.55 + fbm(lx * 0.2, ly * 0.1) * 6);
        let v = 0.88 - (ly - 9) / 56 + (caust > 0.55 ? 0.13 : 0);
        if (ly < 10.8) v = 1;
        else if (d > -0.8) v -= 0.22;
        return pk(WATER, v);
      });
    }, SHELL[1]);
    part(() => {
      for (const x of [28, 44]) {
        cyl(x - 1.1, 24, 3.2, 22, GOLD, 0.06);
        ball(x, 24, 1.7, 1.7, GOLD, 0.15);
        dot(x - 0.6, 23.3, WH, 1);
        rr(x - 4.2, 45, 9.4, 3.2, 1.2, (lx, ly) => pk(GOLD, 0.66 - (lx - x) / 14 - (ly - 45.6) / 5));
      }
    }, SHELL[2]);
  });
  const base = bake(() => {
    part(() => ell(36, 58, 8.7, 6.2, (nx, ny) => pk(SHELL, 0.24 + ny * 0.22 + (nx * nx + ny * ny > 0.7 && ny > 0 ? 0.2 : 0))));
    part(() => {
      for (const x of [22, 50]) {
        ball(x, 57, 2.7, 2.7, GOLD, 0);
        line(x - 1, 57, x + 1, 57, GOLD[1], 1);
        line(x, 56, x, 58, GOLD[1], 1);
        dot(x - 1, 55.8, WH, 2);
      }
    });
  });
  const RINGDEF = [[0, 23, 43, 26, 0], [1, 34, 45, 32, 1.7], [2, 49, 43, 24, 3.1], [3, 39, 33, 17, 4.4], [4, 28, 29, 13, 5.5]];
  function scene(f) {
    const t = f / N;
    stamp(toy);
    const lift = t < 0.08 ? 0 : t < 0.36 ? Math.sin((t - 0.08) / 0.28 * Math.PI / 2) : 0.5 + 0.5 * Math.cos((t - 0.36) / 0.64 * Math.PI);
    for (const [c, x0, y0, h, ph0] of RINGDEF) {
      const x = x0 + 3 * Math.sin(t * TAU * 2 + ph0) * (0.3 + lift);
      const y = y0 - h * lift;
      const squash = 2.2 + 1.2 * Math.abs(Math.sin(t * TAU * 2 + ph0));
      const oa = Math.sqrt(30), ob = Math.sqrt(squash * squash + 2), ia = Math.sqrt(6.5), ib = Math.max(0.9, squash - 1.6);
      part(() => ell(x, y, oa, ob, (nx, ny, nz, lx, ly) => {
        const ix = (lx - x) / ia, iy = (ly - y) / ib, inner = ix * ix + iy * iy;
        if (inner < 1) return 0;
        let v = 0.56 - ny * 0.26 - nx * 0.12;
        if (inner < 1.6) v += ny > 0 ? 0.18 : -0.24;
        if (nx < -0.2 && nx > -0.7 && ny < -0.45 && ny > -0.8) v = 1;
        return pk(RINGS[c], v);
      }));
    }
    if (t > 0.04 && t < 0.6) {
      const u = (t - 0.04) / 0.56;
      for (let k = 0; k < 13; k++) {
        const x = 36 + ((k * 7) % 13 - 6) * (0.5 + u * 2) + Math.sin(k + f * 0.5);
        const y = 46 - u * (20 + (k * 5) % 17);
        const r = k % 3 === 0 ? 1.4 : 0.75;
        if (r > 1) {
          ell(x, y, r, r, (nx, ny) => (nx * nx + ny * ny > 0.42 ? WH : WATER[3]));
          dot(x - 0.4, y - 0.4, WH, 1);
        } else ell(x, y, r, r, (nx, ny) => (nx + ny > 0.5 ? WATER[2] : WH));
      }
    }
    for (let k = 0; k < 14; k++) fx(19.6 + k / 3, 28 - k, WH, k < 11 ? 2 : 1);
    for (let k = 0; k < 6; k++) fx(22.6 + k / 3, 20 - k, WH, 1);
    for (let k = 0; k < 9; k++) fx(52.6 - k / 4, 34 + k, WATER[5], 1);
    stamp(base);
    const down = t > 0.02 && t < 0.18 ? 2 : 0;
    part(() => {
      ell(36, 56 + down * 0.9, 6.7, 4.7, (nx, ny, nz) => pk(RED, lit(nx, ny, nz) * 0.9 + 0.04));
      ell(33.6, 54.2 + down * 0.9, 1.8, 1, RED[6]);
      dot(33, 54 + down * 0.9, WH, 2);
    });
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
return water_ring_game_hi;
},
function(){
const senbon_torii_path_hi = (() => {
  // 千本鳥居の小道　12fps・48コマ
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

  const LEAF = R("0a1d17 10291f 163b27 1d4a30 2f6e3c 52984a 8cc25e c4e48a");
  const VER = R("4a0c0a 7a1a0e a82c14 c23a12 e8502a ff7a2e ffa352 ffd08a");
  const ROOF = R("10081a 1c1226 251728 3a2a40 58465e 7a6880");
  const STONE = R("33384a 4b4f60 6e7386 9599a8 b0b3c0 c2c4cc e4e6ea");
  const GLOW = R("52984a 8cc25e c4e48a fff09a fffbe0", 10);
  const inPanel = (x, y) => {
    const cx = x < 10 ? 10 : x > 61 ? 61 : x, cy = y < 10 ? 10 : y > 61 ? 61 : y;
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 30;
  };
  const forest = bake(() => {
    CL = inPanel;
    rect(4.5, 4.5, 63, 63, (lx, ly) => pk(LEAF, 0.1 + (fbm(lx * 0.35, ly * 0.35) - 0.4) * 0.3));
    for (let x = 7; x < 70; x += 7.6) seg(x, 20, x + 1, 67, 0.7, 1.2, LEAF[0]);
    const leaves = [[9, 12], [16, 8], [8, 24], [17, 20], [62, 13], [55, 8], [63, 26], [54, 20], [10, 37], [61, 39], [20, 30], [51, 30], [9, 50], [63, 52], [27, 9], [45, 8], [36, 7], [22, 39], [50, 39], [8, 62], [63, 63], [17, 54], [55, 55]];
    leaves.forEach(([x, y], k) => ell(x, y, 7.4, 6.4, (nx, ny, nz, lx, ly) => {
      const clump = fbm(lx * 0.9 + k * 3, ly * 0.9);
      if (nx * nx + ny * ny > 0.62 && clump < 0.46) return 0;
      return pk(LEAF, lit(nx, ny, nz) * (k % 3 ? 0.56 : 0.72) + (clump - 0.5) * 0.75 + (sp(lx, ly) > 0.9 ? 0.14 : 0));
    }));
    CL = null;
  }, 0);
  const gates = bake(() => {
    CL = inPanel;
    poly([[32.6, 36], [38.6, 36], [61, 67], [10, 67]], (x, y) => {
      const d = y - 34.5, q = Math.sqrt(d) * 2.6, row = Math.floor(q);
      if (q - row < 0.14 && y > 37) return STONE[0];
      const w = Math.max(2.6, d * 0.34), m = ((x - 36 + (row % 2) * w / 2) % w + w) % w;
      if (m < Math.max(0.35, d * 0.022)) return STONE[1];
      let v = 0.62 - Math.abs(x - 36) / (d * 1.6 + 4) * 0.2 - (x > 44 ? 0.14 : 0) + (fbm(x * 0.8, y * 0.8) - 0.5) * 0.45;
      if (q - row < 0.34) v += 0.2;
      if (row % 3 === 0) v += 0.1;
      return pk(STONE, v);
    });
    for (const [x, y] of [[14, 64], [17, 60], [55, 61], [58, 65], [21, 55], [50, 54]]) {
      ell(x, y, 3, 1.6, (nx, ny, nz, lx, ly) => pk(LEAF, 0.55 - ny * 0.2 + (sp(lx, ly) - 0.5) * 0.4));
    }
    for (const s of [0.2, 0.3, 0.44, 0.64, 0.95]) {
      const hw = 25 * s, top = 33 - 26 * s, bot = 35 + 29 * s;
      const th = Math.max(0.9, 4.6 * s);
      const l = 36 - hw * 0.82, r = 36 + hw * 0.82;
      const far = s < 0.4 ? 0.1 : 0;
      const lq = Math.max(0.5, th - 1.2);
      part(() => {
        for (const x of [l, r - th + 1]) {
          cyl(x, top + th, th, bot - top - th, VER, far - 0.02);
          const g = s > 0.4 ? 0.7 : 0;
          cyl(x - g, bot - th, th + g * 2, th, ROOF, 0.05);
        }
        rect(l - 1, top + th + 5 * s, r - l + 3, lq, (lx, ly) => pk(VER, (ly < top + th + 5 * s ? 0.74 : 0.44) + far + (lx < 36 ? 0.06 : -0.06)));
        const w = hw, rh = Math.max(0.8, th - 2);
        rect(36 - w, top, w * 2 + 1, th, (lx, ly) => pk(VER, (ly < top + th * 0.25 ? 0.88 : ly > top + th * 0.55 ? 0.4 : 0.66) + far + (sp(lx, ly) - 0.5) * 0.08 - (lx - 36) / 140));
        poly([[36 - w - 2.2 * s, top - rh - 1.4 * s], [36 - w + 2, top - rh], [36 + w - 2, top - rh], [36 + w + 2.2 * s, top - rh - 1.4 * s], [36 + w + 0.6, top], [36 - w - 0.6, top]], (lx, ly) => pk(ROOF, 0.75 - (ly - (top - rh)) / (rh + 0.4) * 0.6));
        if (s > 0.4) {
          rect(34.4, top + th, 3.4, 5 * s, (lx, ly) => pk(VER, 0.42 - (lx - 36) / 8));
          rect(35, top + th + 0.8, 2.2, 3.2 * s, ROOF[2]);
          line(35.6, top + th + 1.6, 36.6, top + th + 1.6, C("#ffcb3d"), 1);
        }
      }, s < 0.25 ? 0 : INK);
    }
    CL = null;
  }, 0);
  function scene(f) {
    const ph = f / N * TAU;
    stamp(forest);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    CL = inPanel;
    ell(36, 32, 9 + glow * 2, 10 + glow * 2, (nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      const v = (1 - d) * 1.7 + glow * 0.14 - 0.05;
      return v < 0.02 || (d > 0.82 && bay() > 0.5) ? 0 : pk(GLOW, v);
    });
    CL = null;
    stamp(gates);
    for (let k = 0; k < 16; k++) {
      const u = (f / N + k * 0.137) % 1;
      const x = 12 + (k * 23) % 49 + Math.sin(ph + k) * 2;
      const y = 12 + (k * 13) % 34 + u * 14;
      const on = Math.sin(u * Math.PI);
      if (on > 0.75) spark(x, y, on > 0.93 ? 1.6 : 0.9, C("#ffcb3d"), WH);
      else if (on > 0.3) fx(x, y, C("#fff09a"));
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
return senbon_torii_path_hi;
},
function(){
const sky_lantern_night_hi = (() => {
  // 天灯の夜空　12fps・60コマ
  const S = 164, N = 60, Z = 2.24, TAU = Math.PI * 2;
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

  const SKY = R("0d1028 141a40 1a2250 1f2a5c 2f3f7c 3c4c8c 48589a", 22);
  const HILL = R("070a1a 0d1028 141a40 1f2a5c 34447e");
  const PAPER = R("9c3416 c2451a d8561c f0721f ff8f26 ffac38 ffc24a ffd66a ffe58a fff6c8", 18);
  const FRAME = R("4a180c 7d2f1a a44420");
  const inPanel = (x, y) => {
    const cx = x < 10 ? 10 : x > 61 ? 61 : x, cy = y < 10 ? 10 : y > 61 ? 61 : y;
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 30;
  };
  const sky = bake(() => {
    CL = inPanel;
    rect(4.5, 4.5, 63, 63, (lx, ly) => pk(SKY, (ly - 8) / 54 + (fbm(lx * 0.07, ly * 0.14) - 0.5) * 0.3, 1));
    for (let k = 0; k < 46; k++) dot(6 + (h2(k, 3) * 60), 6 + h2(k, 7) * 40, SKY[k % 3 ? 15 : 19], 1);
    CL = null;
  }, 0);
  const hills = bake(() => {
    CL = inPanel;
    part(() => poly([[4, 67], [4, 57], [9, 54], [15, 48], [19, 52], [23, 56], [29, 53], [36, 51], [43, 57], [49, 61], [53, 57], [58, 53], [63, 57], [68, 60], [68, 67]], (x, y) => {
      const tree = fbm(x * 1.1, y * 0.7);
      return pk(HILL, y > 61 ? 0.2 + (tree > 0.62 ? 0.14 : 0) : 0.4 + (tree - 0.5) * 0.45 - (y - 52) / 60);
    }), C("#48589a"));
    CL = null;
  }, 0);
  function lantern(w, h, lift) {
    return bake(() => {
      const half = w / 2, top = 36 - h / 2;
      part(() => {
        shape(36 - half - 1, top, 36 + half + 1, top + h, (lx, ly) => {
          const v = (ly - top) / h;
          const ww = half * (v < 0.3 ? 0.65 + v * 1.17 : 1 - (v - 0.3) * 0.55) + 0.3;
          const e = (lx - 36) / ww;
          if (Math.abs(e) > 1 || (v < 0.12 && e * e + (1 - v / 0.12) ** 2 > 1)) return 0;
          const heat = Math.hypot(e * 0.85, (v - 0.82) * 0.95);
          let val = 0.98 - heat * 0.82 + lift + (fbm(lx * 1.3, ly * 0.9) - 0.5) * 0.14;
          if (h > 7 && Math.abs(Math.abs(e) - 0.5) < 0.07) val -= 0.14;
          return pk(PAPER, val);
        });
        rect(36 - half * 0.6, top + h - 0.4, half * 1.2 + 1, 1.3, (lx, ly) => pk(FRAME, 0.7 - (lx - 36) / w));
        ell(36, top + h - 1.2, Math.max(0.6, half * 0.22), Math.max(0.7, h * 0.1), WH);
        if (h > 7) line(36 - half * 0.5, top + 1.2, 36 + half * 0.5, top + 1.2, PAPER[5], 1);
      }, FRAME[1]);
    }, 0);
  }
  const small = lantern(4, 5.4, -0.06);
  const bigs = [[22, 0.62, 13, 16], [50, 0.2, 15, 18], [38, 0.95, 9, 11], [57, 0.68, 8, 10], [13, 0.3, 9, 11]].map(([x, o, w, h]) => [x, o, lantern(w, h, -0.04), lantern(w, h, 0.1)]);
  function scene(f) {
    const T = f / N;
    stamp(sky);
    CL = inPanel;
    for (let k = 0; k < 22; k++) {
      const x = 8 + (k * 37) % 56, y = 8 + (k * 17) % 40;
      const on = Math.sin(T * TAU * 2 + k * 1.7);
      if (on > 0.82) spark(x, y, 0.9, C("#8fa0d8"), WH);
      else dot(x, y, on > 0.3 ? WH : on > -0.3 ? C("#8fa0d8") : SKY[16], on > 0.5 ? 2 : 1);
    }
    [[13, 0.1], [27, 0.55], [46, 0.8], [58, 0.35], [36, 0.28], [20, 0.83]].forEach(([x, o], k) => {
      const u = (T + o) % 1;
      stamp(small, x + Math.sin(T * TAU * 2 + k) - 36, 70 - u * 70 - 36);
    });
    bigs.forEach(([x, o, dim, hot], k) => {
      const u = (T + o) % 1;
      const sx = x + 1.6 * Math.sin(T * TAU * 2 + k * 2);
      stamp(Math.sin(T * TAU * 6 + k * 2) > 0 ? hot : dim, sx - 36, 78 - u * 88 - 36);
    });
    stamp(hills);
    for (const [x, y] of [[14, 62], [18, 63], [44, 64], [47, 63], [59, 62], [27, 62]]) {
      fx(x, y, PAPER[(x + Math.floor(f / 6)) % 3 ? 11 : 7]);
      fx(x, y + 1.4, FRAME[1], 1);
    }
    CL = null;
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
return sky_lantern_night_hi;
},
function(){
const firefly_stream_hi = (() => {
  // 蛍舞う夜の小川　12fps・48コマ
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

  const SKY = R("0a1026 0e1730 131f42 182850 24407a");
  const WATER = R("0e1730 182850 1e336a 24407a 3a62a4 7fa6dc cfe2ff", 18);
  const BANK = R("081a18 102a26 163a2e 1c4a34 2f6b3c 59924a 8ab860", 16);
  const STONE = R("22263a 3c4258 4e556e 626a84 7c849e 98a0b8 c6cce0");
  const MOON = R("c9b896 e3cbb0 f2dfc4 fff3dc ffffff", 8);
  const FIRE = [C("#59924a"), C("#8ccc30"), C("#d8ff5a"), C("#f8ffc8")];
  const inPanel = (x, y) => {
    const cx = x < 10 ? 10 : x > 61 ? 61 : x, cy = y < 10 ? 10 : y > 61 ? 61 : y;
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 30;
  };
  const mid = (y) => 36 + 9 * Math.sin((y - 31) * 0.13 + 0.3) - 3;
  const wid = (y) => 3 + (y - 31) * 0.55;
  const bg = bake(() => {
    CL = inPanel;
    rect(4.5, 4.5, 63, 28, (lx, ly) => pk(SKY, (ly - 6) / 24 + (fbm(lx * 0.08, ly * 0.2) - 0.5) * 0.4, 1));
    ell(53, 15, 8.4, 8.4, (nx, ny) => {
      const d = nx * nx + ny * ny;
      return d > 0.55 && bay() > (1 - d) * 1.6 ? 0 : SKY[9];
    });
    ell(53, 15, 6.1, 6.1, (nx, ny, nz, lx, ly) => pk(MOON, 0.62 + lit(nx, ny, nz) * 0.4 - (fbm(lx * 0.75, ly * 0.75) > 0.58 ? 0.26 : 0)));
    [[8, 25, 9], [18, 28, 7], [27, 30, 6], [46, 30, 6], [56, 28, 8], [66, 25, 8]].forEach(([x, y, r], k) => ell(x, y, r, r, (nx, ny, nz, lx, ly) => {
      const n = fbm(lx * 0.95 + k, ly * 0.95);
      if (nx * nx + ny * ny > 0.66 && n < 0.45) return 0;
      return pk(BANK, lit(nx, ny, nz) * 0.34 - 0.06 + (n - 0.5) * 0.4);
    }));
    rect(4.5, 31, 63, 37, (x, y) => {
      const n = fbm(x * 0.5, y * 0.8);
      const blade = sp(x * 1.0, y * 0.4) > 0.86 ? 0.14 : 0;
      return pk(BANK, 0.2 + (n - 0.5) * 0.5 + blade - (y - 31) / 260);
    });
    for (const [x, y] of [[15, 49], [56, 47], [8, 55], [62, 51], [17, 36], [53, 35]]) {
      dot(x, y, C("#c9d8ff"), 2); dot(x + 1, y + 1, C("#7fa6dc"), 1);
    }
    CL = null;
  }, 0);
  const stones = bake(() => {
    CL = inPanel;
    for (const [x, y, rx, ry] of [[30, 46, 6, 4], [43, 55, 5, 3.5], [24, 60, 7, 4.5]]) {
      part(() => ell(x, y, rx, ry, (nx, ny, nz, lx, ly) => {
        let v = lit(nx, ny, nz) * 0.74 + (fbm(lx * 0.9, ly * 0.9) - 0.5) * 0.5;
        if (ny < -0.55 && nx < 0.2) v += 0.14;
        if (ny > 0.45) v -= 0.12;
        return pk(STONE, v);
      }), WATER[0]);
    }
    CL = null;
  }, 0);
  function scene(f) {
    const T = f / N, ph = T * TAU;
    stamp(bg);
    CL = inPanel;
    for (let k = 0; k < 14; k++) {
      const x = 9 + (k * 29) % 53, y = 7 + (k * 11) % 15;
      if (Math.hypot(x - 53, y - 15) < 9) continue;
      dot(x, y, Math.sin(ph * 2 + k) > 0 ? C("#cfe2ff") : C("#3a62a4"), 1 + (k % 3 === 0));
    }
    rect(4.5, 31, 63, 37, (x, y) => {
      const d = x - mid(y), w = wid(y);
      if (Math.abs(d) > w + 0.7) return 0;
      if (Math.abs(d) > w) return BANK[6];
      if (Math.abs(d) > w - 1.3) return WATER[0];
      const wave = ((y * 3 - f / 2 + (x + 3 * Math.sin(y * 0.7)) * 1.25 + Math.sin(x * 0.8 + y * 0.2) * 1.6) % 12 + 12) % 12;
      const ripple = Math.sin(x * 0.9 - y * 0.35) + Math.sin(x * 0.31 + y * 1.1);
      let v = (Math.abs(d) < w * 0.5 ? 0.2 : 0.12) + ripple * 0.035;
      if (wave < 0.75 && ripple > 0.3) v = 0.82;
      else if (wave < 1.7) v += 0.2;
      return pk(WATER, v);
    });
    for (let y = 33.6; y < 64; y += 2.1) {
      const k = Math.round(y * 7);
      const x = mid(y) + 3 + Math.sin(ph * 2 + y) * 1.2;
      const len = 2 + h2(k, 1) * 2.6;
      line(x, y, x + len, y, k % 2 ? MOON[1] : MOON[3], 1);
      if (k % 3 === 0) line(x - 1.6, y + 0.6, x - 0.6, y + 0.6, WATER[13], 1);
    }
    stamp(stones);
    for (const [x, y, rx, ry] of [[30, 46, 6, 4], [43, 55, 5, 3.5], [24, 60, 7, 4.5]]) {
      for (let k = -rx - 0.5; k <= rx + 0.5; k += 0.5) {
        const e = Math.sqrt(Math.max(0, 1 - (k / (rx + 0.8)) ** 2));
        const yy = y + ry * e + 0.4;
        const m = (Math.floor(k * 2 + f / 1.5) + 120) % 8;
        if (m < 4) dot(x + k, yy, m < 2 ? WH : WATER[14], 1);
        if (m === 1) dot(x + k, yy + 1.1, WATER[13], 2);
      }
    }
    const tuft = (x, y, h) => {
      for (let k = -4; k <= 4; k++) {
        const sway = Math.sin(ph + x + k * 0.6) * 1.2;
        const x0 = x + k * 0.8, tipx = x + k * 1.7 + sway, tipy = y - h + Math.abs(k) * 1.3 + (k & 1) * 1.4;
        const mx = (x0 + tipx) / 2 - sway * 0.35, my = (y + tipy) / 2 - 1.2;
        const col = BANK[k & 1 ? 11 : 9];
        line(x0, y, mx, my, BANK[7], 2);
        line(mx, my, tipx, tipy, col, 1);
        if (k < 0) dot(tipx, tipy, BANK[13], 1);
      }
    };
    tuft(12, 44, 9); tuft(58, 41, 8); tuft(10, 63, 13); tuft(62, 62, 14); tuft(54, 66, 9);
    [[15, 33], [24, 22], [47, 27], [58, 46], [35, 39], [13, 52], [50, 58], [39, 18], [60, 31]].forEach(([x0, y0], k) => {
      const x = x0 + 3.5 * Math.sin(ph + k * 2.1);
      const y = y0 + 3 * Math.sin(ph * 2 + k * 1.3);
      const on = Math.sin(ph * 2 + k * 2.4);
      if (on > 0.3) {
        const r = on > 0.8 ? 2.8 : 2;
        ell(x, y, r, r, (nx, ny) => {
          const d = nx * nx + ny * ny;
          return d < 0.14 ? FIRE[3] : d < 0.34 ? FIRE[2] : bay() > d * 0.95 ? FIRE[1] : 0;
        });
        if (on > 0.8) for (const [ax, ay] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) dot(x + ax, y + ay, FIRE[0], 1);
        if (y > 33 && Math.abs(x - mid(y + 6)) < wid(y + 6) - 2) {
          line(x - 0.9, y + 6, x + 0.9, y + 6, FIRE[1], 1);
          line(x - 0.4, y + 8, x + 0.4, y + 8, FIRE[0], 1);
        }
      } else if (on > -0.5) {
        dot(x, y, FIRE[1], 2);
        dot(x + 0.9, y - 0.4, FIRE[0], 1);
      } else dot(x, y, FIRE[0], 2);
    });
    CL = null;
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
return firefly_stream_hi;
},
function(){
const cloud_platform_hi = (() => {
  // 雲の足場　12fps・48コマ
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

  const CLOUD = R("47699c 5b83b4 71a0cc 86b4dc 9cc8e8 b3daf2 cae8f8 dcf1fc f0faff ffffff", 20);
  const GOLD = R("cf8d1e ffcb3d fff09a ffffff", 8);
  function puff(x, y, rx, ry, bias) {
    ell(x, y, rx, ry, (nx, ny, nz, lx, ly) => {
      const d = nx * nx + ny * ny;
      let v = 0.2 + lit(nx, ny, nz) * 0.72 + bias + (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.3;
      if (d > 0.72 && ny > 0.35) v += 0.1;
      return pk(CLOUD, v);
    });
  }
  const cloud = bake(() => {
    for (const [x, y, rx, ry] of [[21, 45, 11, 10], [51, 44, 12, 10], [36, 48, 14, 12], [13, 37, 8.5, 8], [59, 36, 8, 8]]) part(() => puff(x, y, rx, ry, -0.08), CLOUD[3]);
    for (const [x, y, rx, ry] of [[27, 40, 10, 8], [46, 39, 11, 8]]) part(() => puff(x, y, rx, ry, 0.02), CLOUD[5]);
    part(() => {
      ell(36, 30, 29, 8.5, (nx, ny, nz, lx, ly) => pk(CLOUD, 0.5 - ny * 0.22 - nx * 0.1 + (fbm(lx * 0.4, ly * 0.9) - 0.5) * 0.3));
      ell(36, 29, 28, 7, (nx, ny, nz, lx, ly) => pk(CLOUD, 0.76 - nx * 0.08 + (fbm(lx * 0.5, ly * 1.1) - 0.5) * 0.24));
      ell(34, 28, 25, 5.5, (nx, ny, nz, lx, ly) => pk(CLOUD, 0.98 - (nx * nx + ny * ny > 0.66 && ny > 0 ? 0.1 : 0) - (fbm(lx * 0.3, ly * 0.8) > 0.6 ? 0.09 : 0)));
      for (const [x, y] of [[18, 28], [30, 25], [44, 30], [52, 26], [26, 31]]) {
        line(x, y, x + 4, y, CLOUD[13], 2);
        line(x + 1.4, y - 1, x + 3, y - 1, CLOUD[14], 1);
      }
    }, CLOUD[4]);
  });
  const wisp = (s) => bake(() => {
    part(() => {
      puff(36 - s * 0.8, 37, s, s * 0.8, -0.06);
      puff(36 + s * 0.9, 37, s * 0.9, s * 0.7, -0.08);
      puff(36, 35, s * 1.1, s, 0.04);
    });
  });
  const w1 = wisp(3.4), w2 = wisp(4), w3 = wisp(2.8);
  function scene(f) {
    const ph = f / N * TAU;
    const bob = 2.4 * Math.sin(ph);
    stamp(cloud, 0, bob);
    const out = 0.5 - 0.5 * Math.cos(ph);
    stamp(w1, 17 - out * 6 - 36, 55 + out * 5 + Math.sin(ph * 2) - 36);
    stamp(w2, 55 + out * 5 - 36, 54 + out * 3 - Math.sin(ph * 2) - 36);
    stamp(w3, 54 + out * 4 - 36, 17 - out * 4 - 36);
    if (f % 24 < 12) spark(17, 17 + bob, f % 24 < 4 || f % 24 > 8 ? 1.2 : 3, GOLD[1], GOLD[2]);
    else spark(36, 63, f % 24 < 16 || f % 24 > 20 ? 1 : 2.2, CLOUD[8], WH);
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
return cloud_platform_hi;
},
function(){
const stepping_stones_hi = (() => {
  // 飛び石の小川　12fps・48コマ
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

  const WATER = R("123c6c 1a4f86 2674b4 3190ce 3d9cd8 5cb2e4 7cc8ee c4ecfc", 18);
  const STONE = R("34384a 4a4e62 5c6176 70758a 9a9fb0 c3c7d2 e2e5ea fafbfd", 18);
  const MOSS = R("1c4620 2f6b32 437f34 56a03c 76bc46 9ad252 c8ee84", 14);
  const STONES = [[20, 51, 9, 6], [32, 41, 8.5, 5.5], [43, 33, 8, 5], [52, 24, 7.5, 4.8]];
  const bg = bake(() => {
    part(() => ell(36, 38, 30, 27, (nx, ny, nz, lx, ly) => pk(MOSS, 0.14 + (fbm(lx * 0.8, ly * 0.8) - 0.5) * 0.3)));
    part(() => ell(36, 37, 29, 25, (nx, ny, nz, lx, ly) => pk(MOSS, 0.52 - (nx + ny) * 0.2 + (fbm(lx * 0.55, ly * 0.55) - 0.5) * 0.55 + (sp(lx, ly) > 0.91 ? 0.22 : 0))), MOSS[2]);
    part(() => {
      ell(36, 38, 25.7, 22.2, (nx, ny, nz, lx, ly) => pk(STONE, 0.3 + (fbm(lx * 1.2, ly * 1.2) - 0.5) * 0.6));
      ell(36, 38.8, 24.6, 20.8, (nx, ny, nz, lx, ly) => {
        const depth = Math.hypot((lx - 34) / 22, (ly - 41) / 17) + (fbm(lx * 0.16, ly * 0.3) - 0.5) * 0.45;
        let v = 0.16 + depth * 0.36;
        if (ny < -0.78) v = 0.06;
        return pk(WATER, v);
      });
    }, WATER[0]);
  });
  const stones = STONES.map(([x, y, rx, ry], k) => bake(() => {
    part(() => {
      ell(x, y + 3, rx, ry, (nx) => pk(STONE, 0.12 - nx * 0.1));
      ell(x, y, rx, ry, (nx, ny, nz, lx, ly) => {
        let v = 0.2 + lit(nx * 0.85, ny * 0.85, Math.sqrt(1 - (nx * nx + ny * ny) * 0.72)) * 0.66 + (fbm(lx * 0.95, ly * 0.95) - 0.5) * 0.4;
        const s = sp(lx, ly);
        if (s > 0.93) v -= 0.2; else if (s < 0.05) v += 0.2;
        return pk(STONE, v);
      });
    });
    line(x - 3.5, y - 2, x - 1.5, y - 2.6, STONE[17], 1);
    line(x + 1.6, y + 1.4, x + 3.6, y + 0.2, STONE[4], 1);
    line(x + 3.6, y + 0.2, x + 4.4, y + 1, STONE[4], 1);
    if (k % 2 === 0) {
      const mx = x + rx * 0.45, my = y + ry * 0.35;
      ell(mx, my, 3.6, 2.3, (nx, ny, nz, lx, ly) => (nx * nx + ny * ny > 0.5 && sp(lx, ly) > 0.55 ? 0 : pk(MOSS, lit(nx, ny, nz) * 0.75 + (sp(lx + 9, ly) - 0.5) * 0.45)));
    }
  }));
  const flowers = bake(() => {
    for (const [x, y] of [[16, 22], [55, 55], [44, 61]]) {
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - TAU / 4;
          ell(x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, 1.1, 1.1, k < 2 || k === 4 ? WH : C("#dbe4f4"));
        }
        ball(x, y, 0.8, 0.8, R("cf8d1e ffcb3d fff09a", 6), 0.1);
      });
    }
  });
  function scene(f) {
    const T = f / N, ph = T * TAU;
    stamp(bg);
    for (let k = 0; k < 20; k++) {
      const u = (T + k * 0.29) % 1;
      const y = 21 + (k * 11) % 35;
      const x = 12 + u * 46;
      const nx = (x + 2 - 36) / 23, ny = (y - 39) / 18;
      if (nx * nx + ny * ny >= 0.95) continue;
      const yy = y + Math.sin(u * 9 + k);
      line(x, yy, x + 1.4, yy - 0.8, WATER[13], 1);
      line(x + 1.4, yy - 0.8, x + 3.4, yy - 0.8, u > 0.2 && u < 0.8 ? WH : WATER[15], 1);
      line(x + 3.4, yy - 0.8, x + 4.8, yy, WATER[13], 1);
    }
    STONES.forEach(([x, y, rx, ry], k) => {
      for (let ring = 0; ring < 2; ring++) {
        const u = (T * 2 + k * 0.27 + ring * 0.5) % 1;
        const gr = 1 + u * 3.6;
        for (let a = 0; a < TAU; a += 0.045) {
          if (u > 0.45 && Math.floor(a * 6) % 2) continue;
          if (u > 0.75 && Math.floor(a * 24) % 2) continue;
          const px0 = x + Math.cos(a) * (rx + gr), py0 = y + 2.4 + Math.sin(a) * (ry + gr * 0.6);
          if (((px0 - 36) / 24) ** 2 + ((py0 - 38.8) / 20) ** 2 < 1) dot(px0, py0, u < 0.4 ? WH : WATER[u < 0.7 ? 14 : 12], 1);
        }
      }
    });
    stones.forEach((L) => stamp(L));
    for (const [x, y] of [[14, 27], [22, 19], [58, 50], [49, 58], [11, 41]]) {
      part(() => {
        for (let k = -3; k <= 3; k++) {
          const sway = Math.sin(ph + x + k * 0.4) * 1.2;
          seg(x + k * 0.8, y, x + k * 1.8 + sway, y - 9.5 + Math.abs(k) * 1.8 + (k & 1) * 1.2, 1.1, 0.35, (nx, ny, nz, t) => pk(MOSS, 0.3 + t * 0.45 - (k > 0 ? 0.12 : 0) + (nx < 0 ? 0.14 : 0)));
        }
        ell(x, y, 4.6, 2.5, (nx, ny, nz, lx, ly) => pk(MOSS, lit(nx, ny, nz) * 0.7 + (sp(lx, ly) - 0.5) * 0.4));
      });
    }
    stamp(flowers);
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
return stepping_stones_hi;
},
function(){
const tea_field_rows_hi = (() => {
  // 茶畑の畝　12fps・48コマ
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

  const TEA = R("0d2814 14391f 215a2b 2a6c30 338034 55a93a 6cba40 86cc48 a8dc58 c4ec6c e8faa0", 20);
  const SOIL = R("2e1a0e 472a16 5c3820 70471f 85562c ad7a40 d0a060 ecc88c", 18);
  const soil = bake(() => {
    part(() => {
      poly([[5, 49], [36, 61], [36, 66.5], [5, 54]], (lx, ly) => {
        const d = ly - (49 + (lx - 5) * 12 / 31);
        return pk(SOIL, 0.46 - d / 16 + (fbm(lx * 0.4, d * 1.4) - 0.5) * 0.4 + (sp(lx, ly) > 0.93 ? 0.22 : 0));
      });
      poly([[36, 61], [67, 49], [67, 54], [36, 66.5]], (lx, ly) => {
        const d = ly - (61 - (lx - 36) * 12 / 31);
        return pk(SOIL, 0.3 - d / 20 + (fbm(lx * 0.4, d * 1.4) - 0.5) * 0.35 + (sp(lx, ly) > 0.93 ? 0.18 : 0));
      });
    });
    part(() => poly([[5, 22], [36, 11], [67, 22], [67, 49], [36, 61], [5, 49]], (lx, ly) => {
      const s = sp(lx, ly);
      return pk(SOIL, 0.62 + (fbm(lx * 0.3, ly * 0.6) - 0.5) * 0.35 + (s > 0.9 ? 0.22 : s < 0.08 ? -0.2 : 0));
    }));
  });
  const rows = [0, 1, 2].map((boost) => bake(() => {
    for (let row = 0; row < 5; row++) {
      const base = 19 + row * 8.6;
      const x0 = row === 0 ? 17 : 10, x1 = row === 0 ? 55 : 62;
      const yAt = (x) => base - 2.2 * Math.sin((x - 8) / 56 * Math.PI) + (x - 36) * 0.06;
      part(() => {
        shape(x0 - 4.5, base - 9, x1 + 4.5, base + 6, (lx, ly) => {
          const end = lx < x0 ? (x0 - lx) / 4.5 : lx > x1 ? (lx - x1) / 4.5 : 0;
          const round = Math.sqrt(Math.max(0, 1 - end * end));
          const bump = Math.abs(Math.sin((lx + row * 1.7) * Math.PI / 4.3));
          const top = -(3.6 + bump * 1.1) * round - (sp(lx, 3 + row) - 0.5) * 0.7;
          const dy = ly - yAt(lx);
          if (dy < top || dy > 2.9 * (0.5 + round * 0.5)) return 0;
          const q = (dy - top) / (3 - top);
          const hx = Math.floor(lx * Z / 3), hy = Math.floor((ly * Z + (hx & 1) * 2) / 3);
          const leaf = h2(hx + row * 31, hy);
          let v = 0.66 - q * 0.62 + (leaf - 0.5) * 0.34 + (bump - 0.6) * 0.16 - end * 0.1;
          if (leaf > 0.88 && q < 0.55) v += 0.18;
          v += boost * (dy < 1 ? 0.13 : 0.05);
          return pk(TEA, v);
        });
      }, TEA[1]);
    }
  }));
  function scene(f) {
    const T = f / N;
    stamp(soil);
    stamp(rows[0]);
    const wave = T * 100 - 6;
    const band = (w) => (x, y) => Math.abs(x + y * 0.8 + Math.sin(y * 1.9 + x * 0.7) - wave) < w;
    CL = band(8);
    stamp(rows[1]);
    CL = band(3.8);
    stamp(rows[2]);
    CL = null;
    for (let k = 0; k < 4; k++) {
      const u = (T + k * 0.25) % 1;
      const x = 9 + u * 52, y = 9 + k * 3 + Math.sin(u * 12 + k) * 2;
      const a = Math.sin(u * 20 + k) * 0.6;
      part(() => {
        seg(x - Math.cos(a) * 1.8, y - Math.sin(a) * 1.8, x, y, 0.3, 1.1, TEA[14]);
        seg(x, y, x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8, 1.1, 0.2, TEA[17]);
      }, TEA[4]);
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
return tea_field_rows_hi;
},
function(){
const tanzaku_paper_hi = (() => {
  // 短冊と色紙　12fps・48コマ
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

  const GOLD = R("6a3c0a 8a5412 b0761c cf8d1e e8a82a ffcb3d ffe27a fff09a fffbe0", 16);
  const PAPER = R("d8c098 e3cbb0 f2dfc4 fff3dc fffcf2", 10);
  const PINK = R("8c2e52 b8486e cc5a82 e66f98 ff9dbd ffb8ce ffd0de ffeaf0", 14);
  const BLUE = R("1c567c 2f78a8 3e92c0 54aed6 72c2e2 8fd6ee cdf0fa eefcff", 14);
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a5c ffac8a", 10);
  const card = bake(() => {
    xf(-0.07, 25, 41, 0, 0);
    part(() => {
      rect(8, 23, 35, 38, (lx, ly) => {
        const flake = sp(lx * 0.5, ly * 0.5);
        return pk(GOLD, 0.6 + Math.sin((lx + ly) * 0.55) * 0.14 - (lx + ly - 66) / 130 + (flake > 0.86 ? 0.28 : flake < 0.1 ? -0.16 : 0));
      });
      line(8, 23, 42, 23, GOLD[14], 2); line(8, 23, 8, 60, GOLD[14], 2);
      line(42.3, 23, 42.3, 60.3, GOLD[2], 2); line(8, 60.3, 42.3, 60.3, GOLD[2], 2);
    });
    part(() => {
      rect(11, 26, 29, 32, (lx, ly) => {
        const fibre = fbm(lx * 1.8, ly * 0.35);
        return pk(PAPER, 0.74 - (lx + ly - 66) / 190 + (fibre > 0.68 ? -0.22 : 0) + (sp(lx, ly) - 0.5) * 0.14);
      });
      for (let i = 0; i < 26; i++) dot(12 + h2(i, 1) * 26, 27 + h2(i, 9) * 29, GOLD[i % 2 ? 9 : 13], 1);
      const leaf = (cx, cy, r, bias) => {
        for (let k = 0; k < 7; k++) {
          const a = -TAU / 4 + (k - 3) * 0.78;
          const len = r * (1 - Math.abs(k - 3) * 0.1);
          const mx = cx + Math.cos(a) * len * 0.45, my = cy + Math.sin(a) * len * 0.45;
          const tone = (nx, ny, nz, t) => pk(RED, 0.5 + bias - t * 0.18 + (k < 3 ? 0.2 : -0.08));
          seg(cx, cy, mx, my, 0.5, 1.4, tone);
          seg(mx, my, cx + Math.cos(a) * len, cy + Math.sin(a) * len, 1.4, 0.15, tone);
          line(cx, cy, cx + Math.cos(a) * len * 0.8, cy + Math.sin(a) * len * 0.8, RED[1], 1);
        }
        line(cx, cy, cx + 0.6, cy + r * 0.6, RED[0], 1);
        dot(cx, cy, GOLD[11], 2);
      };
      line(20, 30, 24, 31.5, GOLD[1], 2); line(24, 31.5, 28, 34, GOLD[1], 1);
      leaf(29, 36, 7.6, 0.1);
      leaf(19, 43.5, 5.8, 0.26);
      for (let x = 11.5; x < 39.5; x += 0.4) {
        dot(x, 50 + 2 * Math.sin(x * 0.4), BLUE[5], 1);
        dot(x, 51.2 + 2 * Math.sin(x * 0.4), BLUE[9], 1);
        dot(x, 54 + 2 * Math.sin(x * 0.4 + 1.5), BLUE[8], 1);
        dot(x, 55.2 + 1.8 * Math.sin(x * 0.4 + 1.9), BLUE[10], 1);
      }
    }, GOLD[1]);
    xf();
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(card);
    const g0 = (f % 48) * 2 - 10;
    xf(-0.07, 25, 41, 0, 0);
    rect(8, 23, 35, 38, (lx, ly) => {
      const d = lx - 8 + ly - 23 - g0;
      if (d < 0 || d >= 5) return 0;
      if (!(lx < 10.5 || lx > 39.5 || ly < 25.5 || ly > 57.5)) return 0;
      return d > 1.4 && d < 3 ? WH : GOLD[14];
    });
    xf();
    const slip = (ax, len, ang, turn, ramp, seed) => {
      const w = Math.max(1.8, Math.abs(Math.cos(turn)) * 6);
      const back = Math.cos(turn) < 0;
      xf(ang, ax, 8, 0, 0);
      line(ax, 8, ax, 17, GOLD[4], 2);
      part(() => {
        rect(ax - w, 16, w * 2 + 1, len, (lx, ly) => {
          const u = (lx - ax) / w;
          const sheen = Math.sin(u * 2.2 + Math.cos(turn) * 3 + (ly - 16) * 0.05);
          const tex = (sp(lx + seed, ly) - 0.5) * 0.08;
          if (back) return pk(ramp, 0.18 - u * 0.1 + sheen * 0.05 + tex);
          return pk(ramp, 0.54 - u * 0.16 + sheen * 0.14 + tex);
        });
        if (!back && w > 3) {
          for (let j = 0; j < 4; j++) {
            const y = 24 + j * 8, x = ax + (j % 2 ? 1.6 : -1.6) * Math.cos(turn);
            for (let k = 0; k < 5; k++) {
              const a = k * TAU / 5 - TAU / 4 + j;
              ell(x + Math.cos(a) * 1.4 * w / 6, y + Math.sin(a) * 1.4, 1.1 * w / 6, 1.1, WH);
            }
            dot(x, y, GOLD[10], 2);
          }
          rect(ax - w, 16 + len - 5, w * 2 + 1, 2.2, (lx, ly) => pk(GOLD, 0.62 - (lx - ax) / 18 + (ly < 16 + len - 4.4 ? 0.22 : 0)));
        }
        rect(ax - w, 16, w * 2 + 1, 2.4, (lx, ly) => pk(GOLD, 0.66 - (lx - ax) / 16 + (ly < 16.4 ? 0.22 : -0.04)));
      });
      ell(ax, 17.2, 1.1, 1.1, INK);
      ball(ax, 8, 1.9, 1.9, RED, 0);
      dot(ax - 0.6, 7.4, WH, 1);
      xf();
    };
    slip(46, 39, 0.09 * Math.sin(ph), ph, PINK, 0);
    slip(59, 43, 0.07 * Math.sin(ph + 1.7) - 0.02, ph + 2.2, BLUE, 40);
    if (f % 24 > 14) spark(10, 18, f % 24 > 17 && f % 24 < 21 ? 3 : 1.2, GOLD[11], WH);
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
return tanzaku_paper_hi;
},
function(){
const date_stamp_rotary_hi = (() => {
  // 回転日付印　12fps・48コマ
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

  const METAL = R("23263a 3b3f55 636a84 939bb2 c3cadb eef2f8 ffffff", 18);
  const WOOD = R("1a1018 2c1c28 3a2c3c 5c4452 8a6c70 b89a98", 16);
  const RUBBER = R("1c121c 3a2c3c 5c4452 7a5a60 8a6c70 ac8c8c", 12);
  const PAPER = R("c9b096 e3cbb0 f4e6cc fff3dc fffcf0", 10);
  const VERM = R("8a1e0e a82c14 c83a1c e8502a ff7a4a ffac88", 10);
  function paperLayer(mark) {
    return bake(() => {
      part(() => {
        poly([[14, 52], [61, 52], [58, 65.5], [9, 65.5]], (lx, ly) => pk(PAPER, ly > 64.2 ? 0.24 : 0.78 - (lx - 36) / 150 + (fbm(lx * 0.9, ly * 0.9) - 0.5) * 0.22));
        for (let y = 55.5; y < 65; y += 3.4) line(16 - (y - 52) * 0.35, y, 23 - (y - 52) * 0.35, y, C("#9ab4d4"), 1);
        line(53, 54, 57, 54, C("#c9b096"), 1);
        if (mark) {
          const cx = 36, cy = 59;
          ell(cx, cy, 11.4, 6, (nx, ny, nz, lx, ly) => {
            const d = Math.sqrt(nx * nx + ny * ny);
            if (d < 0.8 && !(d < 0.7 && d > 0.64)) return 0;
            return pk(VERM, 0.46 + (fbm(lx * 1.6, ly * 1.6) - 0.5) * 0.55);
          });
          line(cx - 7.6, cy - 1.9, cx + 7.6, cy - 1.9, VERM[5], 1);
          line(cx - 7.6, cy + 2, cx + 7.6, cy + 2, VERM[5], 1);
          for (const k of [-5, -2.8, -0.6, 2.4, 4.6]) {
            rect(cx + k, cy - 0.7, 1.3, 1.8, (lx, ly) => (sp(lx, ly) > 0.12 ? VERM[2] : 0));
          }
          line(cx - 2.6, cy - 4, cx + 2.6, cy - 4, VERM[4], 1);
          line(cx - 2, cy + 4, cx + 2, cy + 4, VERM[4], 1);
        }
      });
    });
  }
  const plain = paperLayer(false), marked = paperLayer(true);
  const body = bake(() => {
    part(() => {
      cyl(32, 17, 9, 9, WOOD, 0.02);
      ball(36.5, 13, 10.2, 7.2, WOOD, 0.02);
      ell(33, 9.4, 3.6, 2, (nx, ny) => (nx * nx + ny * ny < 0.5 || bay() > 0.5 ? WOOD[13] : 0));
      line(30.6, 9, 33, 8, WH, 2);
    });
    part(() => {
      cyl(29, 24, 15, 4.2, METAL, 0.06);
      line(29, 25.8, 43.6, 25.8, METAL[4], 1);
    });
    part(() => {
      rect(20, 27, 33, 4.4, (lx, ly) => pk(METAL, ly < 27.6 ? 0.92 : ly > 30 ? 0.32 : 0.7 - (lx - 36) / 80 + Math.sin(ly * 7) * 0.04));
      cyl(20, 30, 5.2, 18, METAL, 0.04);
      cyl(48, 30, 5.2, 18, METAL, -0.1);
      for (const x of [23, 50]) { ball(x, 29, 1.1, 1.1, METAL, 0.05); line(x - 0.6, 29.5, x + 0.6, 28.5, METAL[2], 1); }
    });
  });
  const front = bake(() => {
    part(() => {
      for (const x of [22, 51]) {
        ball(x, 40, 3.2, 3.2, METAL, 0);
        for (let a = 0; a < TAU; a += TAU / 8) dot(x + Math.cos(a) * 2.6, 40 + Math.sin(a) * 2.6, METAL[3], 1);
        ball(x, 40, 1, 1, METAL, -0.25);
      }
    });
    part(() => rect(23, 49, 27, 3.4, (lx, ly) => pk(VERM, (ly < 49.5 ? 0.9 : ly < 51 ? 0.55 : 0.18) - (lx - 36) / 90 + (sp(lx, ly) - 0.5) * 0.2)));
  });
  function scene(f) {
    const t = (f / N + 0.62) % 1;
    const down = t < 0.25 ? 0 : t < 0.36 ? (t - 0.25) / 0.11 : t < 0.48 ? 1 : t < 0.62 ? 1 - (t - 0.48) / 0.14 : 0;
    const slide = t > 0.9 ? (t - 0.9) / 0.1 * 64 : 0;
    CL = (x) => x >= 5.5 && x <= 66;
    stamp(t >= 0.36 ? marked : plain, -slide, 0);
    if (slide) stamp(plain, 64 - slide, 0);
    CL = null;
    const dy = down * 14 - 2;
    stamp(body, 0, dy);
    xf(0, 0, 0, 0, dy);
    const turn = t > 0.62 && t < 0.86 ? (t - 0.62) * 60 : 0;
    for (let k = 0; k < 4; k++) {
      const x = 25 + k * 6;
      part(() => {
        rect(x, 32, 5.2, 18, (lx, ly) => {
          const v = (((ly + turn * (k === 3 ? 1 : 0.35) + k * 2) % 4) + 4) % 4;
          const n = (lx + 0.5 - x) / 5.2 * 2 - 1;
          const curve = -Math.abs(ly - 41) / 34;
          if (v < 0.8) return RUBBER[0];
          return pk(RUBBER, 0.62 - n * 0.24 + curve + (v < 1.6 ? 0.24 : 0));
        });
        rect(x + 0.8, 38.6, 3.6, 4.8, (lx, ly) => pk(PAPER, 0.8 - (lx - x - 2) / 8 - (ly > 42.4 ? 0.3 : 0)));
        const cx = x + 2.2;
        line(cx + 0.2, 39.6, cx + 0.2, 42, VERM[1], 2);
        if (k % 3 !== 0) line(cx - 0.8, 39.6, cx + 0.2, 39.6, VERM[1], 2);
        if (k % 2 === 0) line(cx - 0.8, 42, cx + 1.2, 42, VERM[1], 1);
      });
    }
    xf();
    stamp(front, 0, dy);
    if (t >= 0.36 && t < 0.46) {
      for (const s of [-1, 1]) {
        const u = (t - 0.36) * 60;
        for (let k = 0; k < 3; k += 0.4) {
          fx(36 + s * (20 + u + k), 58 - k, C("#ffcb3d"));
          fx(36 + s * (19 + u + k), 52 - k * 2, C("#cf8d1e"));
        }
      }
    }
    if (t > 0.62 && t < 0.78) spark(54, 17, t < 0.66 || t > 0.74 ? 1.2 : 3, C("#ffcb3d"), WH);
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
return date_stamp_rotary_hi;
},
function(){
const harpsichord_hi = (() => {
  // チェンバロ　12fps・48コマ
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

  const GREEN = R("081c1a 0f2b28 1a4a3e 225c48 2b6e52 46946a 7cc096", 16);
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0", 14);
  const PINK = R("7a2450 a8386a c94f7c e86c98 f48fb1 ffbcd2 ffe4ee", 12);
  const LEAF = R("2a5a2a 468a3a 6fb356 a8da80", 6);
  const IVORY = R("b8a284 e3cbb0 f2e4cc fff8ea ffffff", 8);
  const WOOD = R("3a1e10 5a3320 8a5530 b07844", 8);
  const case0 = bake(() => {
    part(() => {
      for (const x of [13, 37, 58]) {
        seg(x, 52, x, 57, 2.8, 1.7, (nx, ny, nz) => pk(GOLD, lit(nx, ny, nz)));
        tube(x, 57, x, 64, 1.7, 1.2, GREEN, 0.05);
        ball(x, 57.4, 2.2, 1.3, GOLD, 0);
        rr(x - 2.3, 63.8, 5.6, 2.4, 0.8, (lx, ly) => pk(GOLD, 0.6 - (lx - x) / 8 - (ly - 64) / 5));
      }
    });
    part(() => {
      poly([[9, 36], [9, 9], [12, 6], [18, 4.8], [23, 6], [27, 9], [31, 18], [35, 21], [41, 22], [52, 24], [55, 29], [55, 36]], (lx, ly) => pk(GOLD, 0.62 - (lx - 30) / 80 - (ly - 20) / 70 + Math.sin((lx + ly) * 0.9) * 0.08));
      poly([[11, 34], [11, 11], [13.5, 8], [18, 6.8], [22.5, 8], [25.5, 10.5], [29.5, 20], [34, 23], [40, 24], [51, 26], [53, 30], [53, 34]], (lx, ly) => pk(GREEN, 0.84 - (ly - 8) / 56 - (lx - 11) / 180 + (fbm(lx * 0.25, ly * 0.25) - 0.5) * 0.24));
    });
    for (const [x, y, r] of [[18, 17, 4.4], [27, 27, 3.7], [15, 28, 2.9]]) {
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - TAU / 4;
          ell(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.62, (nx, ny, nz) => pk(PINK, lit(nx, ny, nz) * 0.6 + 0.28 - (k < 2 ? 0.2 : 0)));
        }
        ball(x, y, 1.6, 1.6, GOLD, 0);
        dot(x - 0.4, y - 0.4, WH, 1);
      }, PINK[0]);
    }
    for (const [x, y, a] of [[22.5, 22, -0.6], [32.5, 29, 0.4], [37, 30.5, -0.3], [20.5, 28, 0.9], [13.5, 21.5, -1.2], [44, 29.5, 0.2], [24, 14, 0.5]]) {
      const dx = Math.cos(a) * 2, dy = Math.sin(a) * 2;
      seg(x - dx, y - dy, x, y, 0.2, 1.1, LEAF[3]);
      seg(x, y, x + dx, y + dy, 1.1, 0.2, LEAF[2]);
      line(x - dx, y - dy, x + dx, y + dy, LEAF[0], 1);
    }
    line(14, 30, 20, 25, LEAF[1], 1); line(30, 29, 44, 31, LEAF[1], 1);
    line(55, 34, 40, 22.5, GOLD[3], 2);
    part(() => {
      poly([[6, 37], [10, 34], [55, 34], [61, 36], [65.4, 41], [65.4, 53], [6, 53]], (lx, ly) => {
        let v = 0.56 - (lx - 36) / 170 + (fbm(lx * 0.14, ly * 0.8) - 0.5) * 0.18;
        if (ly < 40) v -= 0.18;
        if (ly > 50) v -= 0.3;
        if (lx > 60) v -= 0.2;
        return pk(GREEN, v);
      });
      line(8, 37, 62, 37, GREEN[11], 1);
      for (const [y, h] of [[40, 1.3], [51.8, 1.3]]) rect(6, y, 60, h, (lx, ly) => pk(GOLD, 0.66 - (lx - 36) / 90 - (ly - y) * 0.3));
      for (const [x, y, w, h] of [[56, 43, 7, 1], [56, 49, 7, 1], [56, 43, 1, 7], [62, 43, 1, 7]]) rect(x, y, w, h, (lx) => pk(GOLD, 0.6 - (lx - 59) / 14));
      ball(59.5, 46.5, 2.1, 2.1, GOLD, 0);
      dot(58.8, 45.8, WH, 1);
      for (const y of [44, 49]) for (const x of [8.4, 9.8]) ball(x, y, 0.6, 0.6, GOLD, 0.2);
    });
  });
  function scene(f) {
    stamp(case0);
    const press = Math.floor(f / 3) % 16;
    const order = [0, 4, 8, 2, 10, 6, 12, 14, 1, 5, 9, 3, 11, 7, 13, 15];
    const keys = (y, h, x0, n, on) => {
      part(() => {
        rect(x0 - 2, y - 1, n * 3 + 4, h + 2, (lx, ly) => pk(WOOD, ly < y - 0.4 ? 0.8 : 0.35));
        for (let k = 0; k < n; k++) {
          const d = k === on ? 1 : 0, x = x0 + k * 3;
          rect(x, y + d, 2.6, h - d, (lx, ly) => (d ? pk(GOLD, 0.92 - (ly - y) / 14) : pk(IVORY, 0.92 - (lx - x) / 7 - (ly > y + h - 1.6 ? 0.4 : 0))));
          rect(x + 2.6, y, 0.4, h, IVORY[1]);
          if (d) rect(x, y, 2.6, 1, GOLD[2]);
        }
        for (let k = 0; k < n - 1; k++) {
          if (k % 7 === 2 || k % 7 === 6) continue;
          rect(x0 + k * 3 + 1.9, y, 1.9, h - 2, INK);
          line(x0 + k * 3 + 2.3, y, x0 + k * 3 + 2.3, y + h - 4, C("#5a4658"), 1);
        }
      });
    };
    keys(41, 5, 12, 13, order[press] % 13);
    keys(47, 5, 9, 14, order[(press + 7) % 16] % 14);
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = 39 + k * 9 + Math.sin(u * 9 + k) * 2.5;
      const y = 29 - u * 18;
      if (u > 0.92) { spark(x, y, 1, GOLD[9], GOLD[12]); continue; }
      part(() => {
        const head = (hx, hy) => {
          ell(hx, hy, 2.5, 1.9, (nx, ny, nz) => pk(GOLD, lit(nx, ny, nz) * 0.85 + 0.16));
          dot(hx - 0.8, hy - 0.6, WH, 1);
        };
        head(x, y);
        cyl(x + 1.5, y - 7, 1.1, 7, GOLD, 0.18);
        if (k % 2) {
          seg(x + 2.2, y - 6.8, x + 4.6, y - 5, 0.8, 0.6, GOLD[9]);
          seg(x + 4.6, y - 5, x + 4.2, y - 2.8, 0.6, 0.3, GOLD[8]);
        } else {
          head(x + 5, y - 1);
          cyl(x + 6.4, y - 8, 1.1, 7, GOLD, 0.1);
          seg(x + 2, y - 6.6, x + 7, y - 7.6, 1, 1, GOLD[10]);
        }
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
return harpsichord_hi;
}
]);
