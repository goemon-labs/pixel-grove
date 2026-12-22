window.pixelBatch("3151-iso",[
function(){
const diploma_tube_iso = (() => {
  // 卒業証書筒
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const BK = "#3a3548", SPK = ["#e0a62c", "#fff0a0", 0.07, 0.1];
  function render(t) {
    OX = 40; OY = 66;
    const L = Math.round(8 * bump(t, 0.1, 0.65));
    cyl(0, 0, 0, 13, 36, BK, { spk: SPK, top: "#b81e30" });
    // 内側の赤い縁
    E(OX, OY - 36, 10.6, 5.2, "#7a1020");
    EA(OX, OY - 36, 12.4, 6.2, 0.15, Math.PI - 0.15, "#e8454e");
    cyl(0, 0, 34 + L, 13.8, 11, BK, { spk: SPK });
    R(OX - 13, OY - 33 - L + 5, 28, 1, "#e0a62c");
    const g = Math.floor(t / 12), gp = bump(t % 12, 0, 1);
    if (gp > 0.3) {
      const gx = [OX - 7, OX + 4, OX - 4, OX + 8][g % 4], gy = [OY - 14, OY - 24, OY - 6, OY - 18][g % 4];
      P(gx, gy, "#fff7c0"); P(gx - 1, gy, "#ffd95a"); P(gx + 1, gy, "#ffd95a"); P(gx, gy - 1, "#ffd95a"); P(gx, gy + 1, "#ffd95a");
    }
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diploma_tube_iso;
},
function(){
const school_desk_iso = (() => {
  // 学習机
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const W = 38, D = 28, WOOD = "#e2b472", PIPE = "#a9b2c4", ZT = 30;
  function render(t) {
    OX = 40; OY = 30;
    const xc = ((t / N) * (W + 26)) - 13, hk = Math.round(1.2 * sn(t, 2));
    const topf = (x, y) => {
      const X = (2 * (y - OY) + (x - OX)) / 2, Y = (2 * (y - OY) - (x - OX)) / 2;
      const gr = Math.sin(Y * 1.7 + Math.sin(X * 0.18) * 1.6);
      const dX = Math.abs(X - xc);
      if (dX < 2.2) return "#fff0cc";
      if (dX < 4.6) return "#f2cf96";
      return gr > 0.78 ? "#c98f50" : gr < -0.9 ? "#efc487" : "#e2b472";
    };
    // 奥の脚
    box(2, 2, 0, 2, 2, ZT, PIPE);
    // 棚(物入れ)
    box(4, 4, 12, W - 8, D - 8, 11, "#8f9bb2");
    q3([6, D - 4, 14], [W - 6, D - 4, 14], [W - 6, D - 4, 21], [6, D - 4, 21], "#4a5368");
    q3([6, D - 4, 14], [W - 6, D - 4, 14], [W - 6, D - 4, 15.5], [6, D - 4, 15.5], "#c8d0e0");
    box(W - 4, 2, 0, 2, 2, ZT, PIPE);
    box(2, D - 4, 0, 2, 2, ZT, PIPE);
    box(W - 4, D - 4, 0, 2, 2, ZT, PIPE);
    // 脇のフック
    L3([W - 3, D - 8, 22], [W + 1 + hk, D - 8, 22], "#d8dde8");
    L3([W + 1 + hk, D - 8, 22], [W + 1 + hk, D - 8, 25], "#d8dde8");
    P(OX + W + 1 + hk - D + 8, OY + (W + D) / 2 - 3.5 - 22 + 3, "#fff");
    // 天板
    box(0, 0, ZT, W, D, 3, { t: WOOD, l: "#c9954f", r: "#9a6a38" }, { topf });
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_desk_iso;
},
function(){
const school_chair_iso = (() => {
  // 学習椅子
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const WD = "#e8b878", PIPE = "#a9b2c4";
  function render(t) {
    OX = 40; OY = 50;
    const e = Math.round(2.4 * bump(t, 0.1, 0.8)), zs = e > 0 ? 1 : 0;
    // 奥の脚(後ろ脚は浮く)
    box(1, 1, e, 2, 2, 24, PIPE);
    box(1, 19, e, 2, 2, 24, PIPE);
    box(19, 1, 0, 2, 2, 24, PIPE);
    // 背もたれの支柱
    box(1, 3, 24 + e, 1.6, 1.6, 14, PIPE);
    box(1, 17.4, 24 + e, 1.6, 1.6, 14, PIPE);
    box(19, 19, 0, 2, 2, 24, PIPE);
    // 座面
    slab(rr(0, 0, 22, 22, 6, 4), 24 + e, 3, WD);
    // 背もたれ
    box(0, 0.5, 29 + e, 3, 21, 13, WD);
    L3([3, 21, 41 + e], [3, 0.5, 41 + e], "#fff0d0");
    // 座面のハイライト
    P(OX + 1, OY + 3 - 27 - e + zs, "#fff0d0");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_chair_iso;
},
function(){
const teacher_lectern_iso = (() => {
  // 教卓
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const BR = "#8a5a36", BRL = "#a97449", BRR = "#5e3a22";
  function render(t) {
    OX = 40; OY = 48;
    const xc = ((t / N) * 54) - 14;
    // 台座
    box(-1, -1, 0, 28, 26, 4, "#5a3a24");
    // 側面(左面・Y=24)と前面(右面・X=26)
    q3([0, 24, 4], [26, 24, 4], [26, 24, 34], [0, 24, 40], BRL);
    q3([26, 0, 4], [26, 24, 4], [26, 24, 34], [26, 0, 34], BRR);
    // はめ込み板
    q3([3, 24, 8], [23, 24, 8], [23, 24, 28], [3, 24, 33], "#7a4d2c");
    q3([4, 24, 9], [22, 24, 9], [22, 24, 27], [4, 24, 31.5], "#946037");
    q3([26, 3, 8], [26, 21, 8], [26, 21, 28], [26, 3, 28], "#3f2716");
    q3([26, 4, 9], [26, 20, 9], [26, 20, 27], [26, 4, 27], "#4f321d");
    // 収納棚(前面の小さな棚)
    q3([26, 4, 18], [26, 20, 18], [26, 20, 19.5], [26, 4, 19.5], "#b07a4a");
    q3([26, 5, 9.5], [26, 19, 9.5], [26, 19, 17], [26, 5, 17], "#2f1c10");
    // 斜めの天板
    const fl = (x, y) => {
      const X = (2 * (y - OY) + (x - OX)) / 2;
      const d = Math.abs(X - xc);
      if (d < 2.6) return "#fff3dc";
      if (d < 5.5) return "#d99a62";
      return ((x + y) % 7 === 0) ? "#ad7442" : "#c88a54";
    };
    q3([0, 0, 40], [26, 0, 34], [26, 24, 34], [0, 24, 40], fl);
    L3([0, 24, 40], [26, 24, 34], "#f3c590");
    L3([26, 24, 34], [26, 0, 34], "#e0a874");
    // 手前のふち
    box(25, 0, 33, 4, 24, 3, "#9a6a40");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teacher_lectern_iso;
},
function(){
const school_shoe_locker_iso = (() => {
  // 下駄箱
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const W = 44, D = 14, H = 34, CW = 11, CH = 10.5;
  function render(t) {
    OX = 26; OY = 40;
    const s = Math.round(3 * bump(t, 0.1, 0.7)), xc = (t / N) * 70 - 12;
    const wood = "#e6bd82";
    box(0, 0, 0, W, D, H, { t: "#f0cf9a", l: wood, r: "#b98a54" }, { topf: (x, y) => {
      const X = (2 * (y - OY) + (x - OX)) / 2;
      return Math.abs(X - xc) < 2.4 ? "#fff6dc" : "#f0cf9a";
    } });
    const Y = D;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const x0 = 1.5 + i * CW + 0.6, x1 = 1.5 + (i + 1) * CW - 0.6, z0 = 2 + j * (CH + 0.4), z1 = z0 + CH - 1.6;
      q3([x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1], "#4f3622");
      q3([x0, Y, z1 - 1.2], [x1, Y, z1 - 1.2], [x1, Y, z1], [x0, Y, z1], "#35241a");
      q3([x0, Y, z0], [x1, Y, z0], [x1, Y, z0 + 1.4], [x0, Y, z0 + 1.4], "#d2a468");
      q3([x0, Y, z0 + 1.4], [x0 + 1.2, Y, z0 + 1.4], [x0 + 1.2, Y, z1 - 1.2], [x0, Y, z1 - 1.2], "#6a4a30");
    }
    // 右側面にも板の筋
    q3([W, 2, 2], [W, D - 1, 2], [W, D - 1, H - 3], [W, 2, H - 3], "#a77a48");
    // 上履き(2段目: 1列目・下段)
    const bx = 1.5 + 1 * CW + 1.2;
    for (let k = 0; k < 2; k++) {
      const x = bx + k * 4.4;
      box(x, D - 7 + s, 2, 3.6, 7.5, 3.6, { t: "#ffffff", l: "#eef2fb", r: "#b9c4e0" });
      box(x, D - 3 + s, 5.2, 3.6, 3.2, 0.8, "#4a8ae0");
    }
    // 朝の光のきらめき
    const gx = Math.round(10 + (t / N) * 40);
    P(OX + gx - D, OY + (gx + D) / 2 - H + 4, "#fffbe0");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_shoe_locker_iso;
},
function(){
const eraser_cleaner_iso = (() => {
  // 黒板消しクリーナー
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const W = 32, D = 24, H = 22;
  function render(t) {
    OX = 30; OY = 38;
    const vb = Math.round(0.8 * sn(t, 12)), puffs = [0, 1, 2];
    // コードリール(横)
    cyl(40, 6, 0, 7, 11, { t: "#ffb766", l: "#e8863a", r: "#a8541f" });
    for (let k = 0; k < 4; k++) { const yy = OY + 23 - 3 - k * 2.5 - 1; for (let x = OX + 34 - 6; x <= OX + 34 + 6; x++) { const u = (x - (OX + 34)) / 7; if (Math.abs(u) < 1) P(x, yy + 3.5 * Math.sqrt(1 - u * u) * 0.5 + 2, k % 2 ? "#ffb766" : "#b8601f"); } }
    L(OX + 33, OY + 22, OX + 27, OY + 25, "#a8541f");
    // 本体
    box(0, 0, 0, W, D, H, { t: "#2f86f0", l: "#f6f8fd", r: "#b2bcd6" });
    // 前面の通気スリットと電源ボタン
    for (let k = 0; k < 3; k++) q3([4, D, 5 + k * 3], [14, D, 5 + k * 3], [14, D, 6.2 + k * 3], [4, D, 6.2 + k * 3], "#aab4cc");
    q3([22, D, 6], [25, D, 6], [25, D, 9], [22, D, 9], "#e8434e");
    q3([22, D, 8], [25, D, 8], [25, D, 9], [22, D, 9], "#ff8a8a");
    // ブラシ口
    const y0 = 7 + vb;
    q3([5, y0, H], [27, y0, H], [27, y0 + 8, H], [5, y0 + 8, H], "#16141e");
    for (let i = 0; i < 11; i++) {
      const X = 6.5 + i * 2, j = (i + t) % 2 ? 0.6 : 0;
      L3([X, y0 + 1 + j, H], [X, y0 + 7 - j, H], i % 2 ? "#4a4660" : "#6a6684");
    }
    L3([5, y0 + 8, H], [27, y0 + 8, H], "#dfe6f8");
    // 吸い込まれるチョークの粉
    for (const k of puffs) {
      const u = ((t / N) * 2 + k / 3) % 1, X = 16 + (k - 1) * 9, Y = 22 - u * 12, Z = H + 9 * (1 - u) + 1;
      if (u > 0.9) continue;
      const p = pr(X + (k - 1) * 4 * (1 - u), Y, Z);
      P(p[0], p[1], "#ffffff"); P(p[0] + 1, p[1], "#e4ecff"); P(p[0], p[1] - 1, "#ffffff");
      if (k === 1) P(p[0] - 1, p[1] + 1, "#e4ecff");
    }
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eraser_cleaner_iso;
},
function(){
const school_speaker_iso = (() => {
  // 校内放送スピーカー
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const W = 40, D = 14, H = 32;
  function render(t) {
    OX = 28; OY = 36;
    const vb = (t % 24 < 3) ? ((t % 2) ? 1 : 0) : 0;
    OY += vb;
    box(0, 0, 0, W, D, H, { t: "#fff3cf", l: "#efdba6", r: "#b9a272" });
    // 格子布
    q3([4, D, 4], [W - 4, D, 4], [W - 4, D, H - 4], [4, D, H - 4], (x, y) => {
      const X = x - OX + D;
      const wv = ((x + y) & 1) ? "#8a5632" : "#7a4a2a";
      if (X < 7) return "#a8703f";
      return ((X >> 2) + (Math.floor((OY + (X + D) / 2 - y) / 2))) % 2 ? wv : "#6c4024";
    });
    q3([4, D, H - 5], [W - 4, D, H - 5], [W - 4, D, H - 4], [4, D, H - 4], "#5c3820");
    q3([W - 8, D, H - 3], [W - 6, D, H - 3], [W - 6, D, H - 1.5], [W - 8, D, H - 1.5], "#ff6a5a");
    // 水色の音の輪
    for (let r = 0; r < 2; r++) {
      const u = ((t / N) * 1 + r * 0.5) % 1;
      if (u > 0.92) continue;
      const rad = 4 + u * 14, yy = D + 1 + u * 7, c = u < 0.45 ? "#bfe9ff" : u < 0.75 ? "#8fd2f5" : "#6ab8e8";
      const a0 = -0.15, a1 = Math.PI + 0.15;
      for (let k = 0; k <= 60; k++) {
        const a = a0 + (a1 - a0) * k / 60;
        const p = pr(W / 2 + Math.cos(a) * rad * 1.5, yy, H / 2 + Math.sin(a) * rad * 0.9);
        P(p[0], p[1], c); P(p[0], p[1] + 1, c);
      }
    }
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_speaker_iso;
},
function(){
const school_gate_iso = (() => {
  // 校門
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const BRK = "#bd523c";
  function brickL(Yc) {
    return (x, y) => {
      const X = x - OX + Yc, z = OY + (X + Yc) / 2 - y, row = Math.floor(z / 3), zz = z - row * 3;
      if (zz < 0.9) return "#7a3426";
      const xx = ((X + (row & 1) * 3.5) % 7 + 7) % 7;
      return xx < 0.9 ? "#8a3a2a" : (hs(Math.floor(X), row) > 0.7 ? "#cc5e46" : BRK);
    };
  }
  function brickR(Xc) {
    return (x, y) => {
      const Y = Xc - (x - OX), z = OY + (Xc + Y) / 2 - y, row = Math.floor(z / 3), zz = z - row * 3;
      if (zz < 0.9) return "#4c1f1a";
      const yy = ((Y + (row & 1) * 3.5) % 7 + 7) % 7;
      return yy < 0.9 ? "#5a2620" : (hs(Math.floor(Y), row) > 0.7 ? "#8e3a2c" : "#7b3024");
    };
  }
  function pillar(X) {
    box(X - 0.8, -0.8, 0, 10.6, 10.6, 2.5, { t: "#e8dcc0", l: "#cdbf9c", r: "#8f8268" });
    box(X, 0, 2.5, 9, 9, 28, { t: BRK, l: BRK, r: "#7b3024" });
    q3([X, 9, 2.5], [X + 9, 9, 2.5], [X + 9, 9, 30.5], [X, 9, 30.5], brickL(9));
    q3([X + 9, 0, 2.5], [X + 9, 9, 2.5], [X + 9, 9, 30.5], [X + 9, 0, 30.5], brickR(X + 9));
    box(X - 1.5, -1.5, 30.5, 12, 12, 3, { t: "#f2e8d0", l: "#d8ccaa", r: "#9b8f74" });
  }
  function door(Xd, dir) {
    const y1 = -12;
    const bar = "#2b2733", lite = "#6a6486";
    L3([Xd, -1, 7], [Xd, y1, 7], bar); L3([Xd, -1, 8], [Xd, y1, 8], lite);
    L3([Xd, -1, 17], [Xd, y1, 17], bar);
    L3([Xd, -1, 26], [Xd, y1, 26], bar); L3([Xd, -1, 27], [Xd, y1, 27], lite);
    for (let k = 0; k <= 6; k++) {
      const Y = -1 + k * (y1 + 1) / 6;
      L3([Xd, Y, 4], [Xd, Y, 29], k % 2 ? bar : "#403a55");
      const p = pr(Xd, Y, 30); P(p[0], p[1], "#8a84a8");
    }
  }
  function render(t) {
    OX = 15; OY = 44;
    // 背景の並木
    const tr = [[4, -18, 12, 10, "#3fa05a"], [22, -22, 14, 11, "#4cb868"], [12, -12, 5, 8, "#35904e"], [32, -10, 7, 7, "#3fa05a"]];
    for (const [X, Y, Z, r, c] of tr) { const p = pr(X, Y, Z); sph(p[0], p[1], r, c); }
    // 開いた鉄扉
    door(10.2); door(32.8);
    pillar(0); pillar(33);
    // 花びら
    for (let k = 0; k < 2; k++) {
      const u = ((t / N) + k * 0.5) % 1;
      const p = pr(12 + u * 19, 3, 20 + 4 * Math.sin(tau * (u * 2 + k * 0.3)) - u * 8);
      P(p[0], p[1], "#ffb7c8"); P(p[0] + 1, p[1], "#ff8fa8"); P(p[0], p[1] - 1, "#ffd5de");
    }
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_gate_iso;
},
function(){
const school_gym_iso = (() => {
  // 体育館
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const W = 40, D = 26, H = 18, A = 11;
  function render(t) {
    OX = 26; OY = 42;
    const hl = (t / N) * (W + 16) - 8;
    // 屋根の端(後ろ)は壁の上
    // 壁
    box(0, 0, 0, W, D, H, { t: "#f4f5fa", l: "#f4f5fa", r: "#b7bfd6" });
    // 妻側の入口
    q3([W, 9, 0], [W, 17, 0], [W, 17, 11], [W, 9, 11], "#3a3c54");
    q3([W, 9.4, 0], [W, 12.6, 0], [W, 12.6, 10.6], [W, 9.4, 10.6], "#4e5170");
    q3([W, 13.4, 0], [W, 16.6, 0], [W, 16.6, 10.6], [W, 13.4, 10.6], "#4e5170");
    // 妻側の半円アーチ壁
    const pts = [];
    for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; const p = pr(W, D / 2 - Math.cos(a) * D / 2, H + Math.sin(a) * A); pts.push(p); }
    poly(pts.concat([pr(W, D, H), pr(W, 0, H)].reverse().reverse()), "#b7bfd6");
    // 長辺の窓
    for (let i = 0; i < 6; i++) {
      const x0 = 3 + i * 6, gl = Math.abs(x0 + 2 - hl) < 3.4;
      q3([x0, D, 10.5], [x0 + 4.4, D, 10.5], [x0 + 4.4, D, 15.5], [x0, D, 15.5], "#2c4f8a");
      q3([x0 + 0.5, D, 11], [x0 + 3.9, D, 11], [x0 + 3.9, D, 15], [x0 + 0.5, D, 15], gl ? "#bfe2ff" : "#6fb3ea");
      if (gl) L3([x0 + 0.8, D, 11.4], [x0 + 3.6, D, 14.6], "#ffffff");
      L3([x0 + 0.5, D, 15], [x0 + 3.9, D, 15], "#a5d4f8");
    }
    q3([0, D, 2.5], [W, D, 2.5], [W, D, 3.5], [0, D, 3.5], "#d4d9ea");
    // かまぼこ屋根
    const M = 14;
    for (let k = 0; k < M; k++) {
      const a0 = Math.PI * k / M, a1 = Math.PI * (k + 1) / M, am = (a0 + a1) / 2;
      const y0 = D / 2 - Math.cos(a0) * D / 2, y1 = D / 2 - Math.cos(a1) * D / 2;
      const z0 = H + Math.sin(a0) * A, z1 = H + Math.sin(a1) * A;
      const ny = -Math.cos(am) / (D / 2), nz = Math.sin(am) / A, nl = Math.hypot(ny, nz);
      const b = Math.max(0, (ny * 0.55 + nz * 0.83) / nl);
      const c = b > 0.92 ? "#c4cad8" : b > 0.8 ? "#aab2c4" : b > 0.62 ? "#8f98ad" : b > 0.4 ? "#7a839a" : "#666f87";
      q3([0, y0, z0], [W, y0, z0], [W, y1, z1], [0, y1, z1], c);
    }
    for (let k = 1; k < M; k += 3) { const a = Math.PI * k / M, yy = D / 2 - Math.cos(a) * D / 2, zz = H + Math.sin(a) * A; L3([0, yy, zz], [W, yy, zz], "#d6dbe8"); }
    L3([0, D, H], [W, D, H], "#e4e8f4");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_gym_iso;
},
function(){
const school_pool_iso = (() => {
  // 学校のプール
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const ink = new Uint32Array(S * S);
  let OX = 40, OY = 40;
  const cc = {};
  const col = (c) => {
    let v = cc[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cc[c] = v;
    }
    return v;
  };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (r, g, b) => "#" + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
  const lt = (c, k) => mix(c, "#fffbe8", k);
  const dk = (c, k) => mix(c, "#1e1430", k);
  const tn = (base) => ({ t: lt(base, 0.28), l: base, r: dk(base, 0.4) });
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tau = Math.PI * 2;
  const sn = (t, k, o) => Math.sin(tau * (k * t / N + (o || 0)));
  const bump = (t, a, b) => { const u = ((t / N - a) % 1 + 1) % 1, w = (b - a + 1) % 1 || 1; return u >= w ? 0 : Math.sin(Math.PI * u / w); };

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) ink[y * S + x] = col(c);
  }
  function R(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); }
  function L(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp - 0.5); x <= Math.floor(cx + sp - 0.5); x++) P(x, y, c);
    }
  }
  function EA(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((rx + ry) * 3);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
  }
  function poly(pts, c) {
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; }
    const n = pts.length, cf = typeof c === "function";
    for (let y = Math.floor(mn); y <= Math.ceil(mx); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x < Math.ceil(xs[i + 1] - 0.5); x++) { const v = cf ? c(x, y) : c; if (v) P(x, y, v); }
    }
  }
  let SK = 0, SX = 0, GS = 1;
  const pr = (X, Y, Z) => [OX + (X - Y) * GS, OY + ((X + Y) / 2 - Z - SK * (X - SX)) * GS];
  const q3 = (a, b, c, d, k) => poly([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2]), pr(c[0], c[1], c[2]), pr(d[0], d[1], d[2])], k);
  function L3(a, b, c) { const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]); L(p[0], p[1], q[0], q[1], c); }
  function box(X, Y, Z, w, d, h, base, o) {
    const k = typeof base === "string" ? tn(base) : base;
    o = o || {};
    q3([X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h], o.topf || k.t);
    q3([X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h], k.l);
    q3([X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h], k.r);
    if (!o.flat) {
      const e = lt(k.t, 0.45);
      L3([X, Y + d, Z + h], [X + w, Y + d, Z + h], e);
      L3([X + w, Y + d, Z + h], [X + w, Y, Z + h], lt(k.t, 0.2));
      L3([X + w, Y + d, Z], [X + w, Y + d, Z + h], lt(k.l, 0.22));
    }
  }
  function cyl(X, Y, Z, rx, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const c = pr(X, Y, Z), cx = c[0], cy = c[1], ry = rx / 2;
    const bands = [lt(k.l, 0.35), k.t, k.l, mix(k.l, k.r, 0.5), k.r, dk(k.r, 0.3)];
    for (let x = Math.ceil(cx - rx - 0.5); x <= Math.floor(cx + rx - 0.5); x++) {
      const u = (x + 0.5 - cx) / rx;
      const yb = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const bi = u < -0.62 ? 1 : u < -0.2 ? 2 : u < 0.2 ? 3 : u < 0.62 ? 4 : 5;
      const yt = cy - h;
      for (let y = Math.ceil(yt - 0.5); y <= Math.floor(yb - 0.5); y++) {
        let cl = bands[bi];
        if (o.spk) { const r = hs(x, y); if (r < o.spk[2]) cl = o.spk[0]; else if (r < o.spk[3]) cl = o.spk[1]; }
        P(x, y, cl);
      }
    }
    if (!o.notop) {
      E(cx, cy - h, rx, ry, o.top || k.t);
      EA(cx, cy - h, rx - 0.3, ry - 0.3, 0.1, Math.PI - 0.1, lt(o.top || k.t, 0.5));
    }
  }
  function sph(cx, cy, r, base, o) {
    o = o || {};
    for (let y = Math.ceil(cy - r - 0.5); y <= Math.floor(cy + r - 0.5); y++) for (let x = Math.ceil(cx - r - 0.5); x <= Math.floor(cx + r - 0.5); x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (o.ry ? o.ry : r);
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      P(x, y, i > 0.78 ? lt(base, 0.45) : i > 0.45 ? lt(base, 0.18) : i > 0.1 ? base : i > -0.3 ? dk(base, 0.3) : dk(base, 0.5));
    }
  }
  // 平面図形(XY)を厚み付きで立体化する
  function rr(x, y, w, d, r, n) {
    const pts = [], q = n || 4;
    const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (const c of cs) for (let i = 0; i <= q; i++) { const a = c[2] + (Math.PI / 2) * i / q; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  }
  function circ(cx, cy, r, n, ry) {
    const pts = [], m = n || 20;
    for (let i = 0; i < m; i++) { const a = tau * i / m; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
    return pts;
  }
  function slab(pts, Z, h, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1], len = Math.hypot(ex, ey) || 1;
      const nx = ey * sg / len, ny = -ex * sg / len;
      if (nx + ny <= 0.02) continue;
      const s = (ny - nx) / Math.SQRT2;
      const cl = s > 0.55 ? lt(k.l, 0.12) : s > 0.1 ? k.l : s > -0.35 ? mix(k.l, k.r, 0.5) : k.r;
      faces.push([(a[0] + b[0] + a[1] + b[1]) / 2, a, b, cl]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], f[1][1], Z], [f[2][0], f[2][1], Z], [f[2][0], f[2][1], Z + h], [f[1][0], f[1][1], Z + h], f[3]);
    poly(pts.map((p) => pr(p[0], p[1], Z + h)), o.top || k.t);
  }
  // XZ平面の図形を奥行き(Y)方向へ押し出す。前面(Y=Y0+d)は後で details を描く
  function slabV(pts, Y0, d, base, o) {
    o = o || {};
    const k = typeof base === "string" ? tn(base) : base;
    const n = pts.length;
    let ar = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, faces = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez) || 1;
      const nx = ez * sg / len, nz = -ex * sg / len;
      if (nx + nz <= 0.02) continue;
      faces.push([a[0] + b[0], a, b, nz > 0.45 ? k.t : mix(k.r, k.l, 0.3)]);
    }
    faces.sort((p, q) => p[0] - q[0]);
    for (const f of faces) q3([f[1][0], Y0, f[1][1]], [f[2][0], Y0, f[2][1]], [f[2][0], Y0 + d, f[2][1]], [f[1][0], Y0 + d, f[1][1]], f[3]);
    poly(pts.map((p) => pr(p[0], Y0 + d, p[1])), o.front || k.l);
  }
  function finish() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, v = ink[i];
      if (v) { out[i] = v; continue; }
      let nb = 0;
      if (x > 0 && ink[i - 1]) nb = ink[i - 1]; else if (x < S - 1 && ink[i + 1]) nb = ink[i + 1];
      else if (y > 0 && ink[i - S]) nb = ink[i - S]; else if (y < S - 1 && ink[i + S]) nb = ink[i + S];
      if (nb) {
        const r = (nb & 255) * 0.28 + 16, g = ((nb >> 8) & 255) * 0.26 + 8, b = ((nb >> 16) & 255) * 0.3 + 18;
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else out[i] = 0;
    }
  }
  const W = 40, D = 26, H = 5, WZ = 2;
  function render(t) {
    OX = 26; OY = 38;
    // リム
    box(0, 0, 0, W, D, H, { t: "#ece7db", l: "#d9d2c2", r: "#a39b88" });
    q3([3, 3, WZ], [W - 3, 3, WZ], [W - 3, 3, H], [3, 3, H], "#7fd0ec");
    q3([3, 3, WZ], [3, D - 3, WZ], [3, D - 3, H], [3, 3, H], "#4aa6d6");
    q3([3, 3, H - 1], [W - 3, 3, H - 1], [W - 3, 3, H], [3, 3, H], "#b6e8f8");
    const wf = (x, y) => {
      const X = (2 * (y - OY) + (x - OX)) / 2 + 0, Y = (2 * (y - OY) - (x - OX)) / 2;
      const w = Math.sin(X * 0.55 + Y * 0.9 - tau * t / N) + Math.sin(X * 0.3 - Y * 0.5 + tau * 2 * t / N);
      for (const ly of [8.5, 14.5, 20.5]) if (Math.abs(Y - ly) < 0.75) return w > 1.5 ? "#7fdcff" : "#2f9fdc";
      return w > 1.55 ? "#d4f4ff" : w > 0.9 ? "#7fdcff" : w > -0.6 ? "#43bff2" : "#2fa6e4";
    };
    q3([3, 3, WZ], [W - 3, 3, WZ], [W - 3, D - 3, WZ], [3, D - 3, WZ], wf);
    // コースロープ(赤白の浮き)
    for (const Yr of [8.5, 14.5, 20.5]) {
      const n = 17;
      for (let k = 0; k < n; k++) {
        const X = 4.5 + k * 2.1, z = WZ + 1.4 + 0.9 * Math.sin(tau * (t / N + k / 8.5));
        const p = pr(X, Yr, z), c = k % 2 ? "#f5f5f5" : "#e8404e";
        P(p[0], p[1], c); P(p[0] + 1, p[1], c); P(p[0], p[1] - 1, lt(c, 0.3)); P(p[0] + 1, p[1] - 1, c);
        if (k % 2 === 0) P(p[0] - 1, p[1], dk(c, 0.3)); else P(p[0] + 2, p[1], "#b9c4d8");
      }
    }
    // はしご
    for (const X of [9, 12.5]) { L3([X, D - 2, H + 6], [X, D - 2, H], "#e4ebf8"); L3([X, D - 4, H - 1], [X, D - 4, WZ], "#c4cee4"); L3([X, D - 2, H + 6], [X, D - 4, H + 5], "#e4ebf8"); }
    L3([9, D - 3.4, H + 2], [12.5, D - 3.4, H + 2], "#c4cee4");
    // リムの手前の縁を再描画
    L3([0, D, H], [W, D, H], "#fff9ec");
    L3([W, D, H], [W, 0, H], "#f5efe0");
    L3([3, D - 3, H], [W - 3, D - 3, H], "#c9c2b0");
    L3([W - 3, D - 3, H], [W - 3, 3, H], "#b8b09c");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_pool_iso;
}
]);
