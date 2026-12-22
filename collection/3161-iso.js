window.pixelBatch("3161-iso",[
function(){
const school_rooftop_iso = (() => {
  // 学校の屋上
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
  const W = 38, D = 26, FL = 4, WH = 30, FH = 22;
  const skyc = (z) => z > 26 ? "#5aa9ee" : z > 18 ? "#74b9f2" : z > 11 ? "#8fcaf6" : "#a9dcfa";
  const CL = [[0, 0, 6], [7, 2, 8], [15, 0, 6.5], [4, 7, 5.5], [11, 8, 7], [19, 3, 4.5]];
  function cloud(u, z, cx, cz, k) {
    let ins = false;
    for (const c of CL) if (Math.hypot(u - cx - c[0] * k, z - cz - c[1] * k) < c[2] * k) { ins = true; break; }
    if (!ins) return null;
    const v = (z - cz) / k;
    return v > 8 ? "#ffffff" : v > 4 ? "#f2f7ff" : v > 0 ? "#dce8f8" : "#b9cbe8";
  }
  function mesh(u, z, gx) {
    const a = ((Math.floor(u + z) % 4) + 4) % 4, b = ((Math.floor(u - z) % 4) + 4) % 4;
    if (a !== 0 && b !== 0) return null;
    const d = Math.abs(u - gx);
    return d < 2.5 ? "#ffffff" : d < 5 ? "#eef2fa" : "#bfc7d8";
  }
  function render(t) {
    OX = 26; OY = 41;
    const sp = W + 40, cx = (t / N) * sp - 14;
    q3([0, 0, FL], [W, 0, FL], [W, 0, FL + WH], [0, 0, FL + WH], (x, y) => {
      const X = x - OX, z = OY + X / 2 - y;
      return cloud(X, z, cx, 6, 1.5) || cloud(X, z, cx - sp, 6, 1.5) || skyc(z - FL);
    });
    q3([0, 0, FL], [0, D, FL], [0, D, FL + WH], [0, 0, FL + WH], (x, y) => {
      const Y = OX - x, z = OY + Y / 2 - y, c2 = (t / N) * (D + 30) - 16;
      return cloud(Y, z, c2, 17, 0.7) || cloud(Y, z, c2 - (D + 30), 17, 0.7) || skyc(z - FL - 4);
    });
    L3([0, 0, FL + WH], [W, 0, FL + WH], "#bfe3ff"); L3([0, 0, FL + WH], [0, D, FL + WH], "#9fd0f8");
    box(0, 0, 0, W, D, FL, { t: "#bcc0cc", l: "#9ea3b3", r: "#747a8e" }, { topf: (x, y) => {
      const X = ((y - OY + FL) * 2 + (x - OX)) / 2, Y = ((y - OY + FL) * 2 - (x - OX)) / 2;
      return (((X % 7) + 7) % 7 < 0.9 || ((Y % 7) + 7) % 7 < 0.9) ? "#a3a8b8" : "#c3c7d3";
    } });
    box(0, D - 2, FL, W, 2, 3, "#d0d3dd"); box(W - 2, 0, FL, 2, D - 2, 3, "#d0d3dd");
    const gx = (t / N) * (W + 24) - 12, gy = (t / N) * (D + 24) - 12;
    q3([0, D - 1, FL + 3], [W - 1, D - 1, FL + 3], [W - 1, D - 1, FL + 3 + FH], [0, D - 1, FL + 3 + FH], (x, y) => {
      const X = x - OX + D - 1; return mesh(X, OY + (X + D - 1) / 2 - y, gx);
    });
    q3([W - 1, 0, FL + 3], [W - 1, D - 1, FL + 3], [W - 1, D - 1, FL + 3 + FH], [W - 1, 0, FL + 3 + FH], (x, y) => {
      const Y = W - 1 - (x - OX); return mesh(Y, OY + (W - 1 + Y) / 2 - y, gy);
    });
    const zt = FL + 3 + FH;
    box(0, D - 2, FL + 3, 1.6, 1.6, FH, "#8a92a6"); box(19, D - 2, FL + 3, 1.6, 1.6, FH, "#8a92a6");
    box(W - 2, D - 2, FL + 3, 1.8, 1.8, FH, "#9aa2b6"); box(W - 2, 0, FL + 3, 1.6, 1.6, FH, "#8a92a6"); box(W - 2, 12, FL + 3, 1.6, 1.6, FH, "#8a92a6");
    for (const o of [0, 1]) { L3([0, D - 1, zt - o], [W - 1, D - 1, zt - o], o ? "#8a92a6" : "#dfe5f2"); L3([W - 1, D - 1, zt - o], [W - 1, 0, zt - o], o ? "#8a92a6" : "#dfe5f2"); }
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_rooftop_iso;
},
function(){
const classroom_window_iso = (() => {
  // 教室の窓辺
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
  const W = 36, FD = 20, WT = 4, WZ = 3, WH = 34, X0 = 6, X1 = 30, Z0 = 12, Z1 = 31;
  const WD = "#e0aa62", WL = "#f2c789";
  function render(t) {
    OX = 32; OY = 44;
    box(0, 0, 0, W, FD, WZ, { t: "#d9a864", l: "#c08f4c", r: "#946a36" }, { topf: (x, y) => {
      const Y = ((y - OY + WZ) * 2 - (x - OX)) / 2, X = ((y - OY + WZ) * 2 + (x - OX)) / 2;
      const r = ((Y % 5) + 5) % 5;
      return r < 0.9 ? "#b98340" : (Math.floor(Y / 5) % 2 && ((X + 3) % 12) < 0.8) ? "#b98340" : "#dcab68";
    } });
    box(0, 0, WZ, W, WT, WH, { t: "#fbf5e4", l: "#f2ead4", r: "#c9bfa4" });
    q3([X0, WT, Z0], [X1, WT, Z0], [X1, WT, Z1], [X0, WT, Z1], (x, y) => {
      const X = x - OX + WT, z = OY + (X + WT) / 2 - y;
      const cx = X0 + (t / N) * 38 - 8;
      const cl = (u, v, r) => Math.hypot(X - cx - u, (z - 24 - v) * 1.4) < r;
      if (cl(0, 0, 5) || cl(5, 1, 4.5) || cl(10, 0, 4) || cl(2, 2, 3.5)) return z > 24.4 ? "#ffffff" : "#d9e7f8";
      const cx2 = X0 + (t / N) * 38 - 8 - 38;
      const c2 = (u, v, r) => Math.hypot(X - cx2 - u, (z - 24 - v) * 1.4) < r;
      if (c2(0, 0, 5) || c2(5, 1, 4.5) || c2(10, 0, 4) || c2(2, 2, 3.5)) return z > 24.4 ? "#ffffff" : "#d9e7f8";
      return z > 26 ? "#5aa9ee" : z > 20 ? "#7ec0f4" : "#a4d8fa";
    });
    box(X0 - 1.6, WT - 0.5, Z0 - 1.6, 1.8, 2.2, Z1 - Z0 + 3.2, WD);
    box(X1 - 0.2, WT - 0.5, Z0 - 1.6, 1.8, 2.2, Z1 - Z0 + 3.2, WD);
    box(X0 - 1.6, WT - 0.5, Z1 - 0.2, X1 - X0 + 3.4, 2.2, 1.8, WL);
    box(18 - 0.5, WT - 0.5, Z0, 1.2, 2, Z1 - Z0, WD);
    box(X0, WT - 0.5, 21.5, X1 - X0, 2, 1.2, WD);
    box(X0 - 3, WT - 0.5, Z0 - 3.6, X1 - X0 + 6, 5, 2.2, { t: "#f7d9a8", l: WL, r: "#b98340" });
    // カーテンレール
    L3([3, WT + 2.5, 34], [33, WT + 2.5, 34], "#8a92a6"); P(OX + 3 - WT - 2.5 - 1, OY + (3 + WT + 2.5) / 2 - 34, "#c8d0e0");
    // 束ねたカーテン
    box(4, WT + 0.6, 8, 5, 2.6, 26, { t: "#ffffff", l: "#f4f7fd", r: "#cdd9ee" });
    for (const Xl of [5.6, 7.2]) L3([Xl, WT + 3.2, 9], [Xl, WT + 3.2, 33], "#dde6f4");
    L3([4, WT + 3.2, 19], [9, WT + 3.2, 19], "#e8b84a");
    // 風でふくらむカーテン
    const A = 9 * (0.5 - 0.5 * Math.cos(tau * t / N)), ph = tau * t / N;
    const yo = (X, z) => {
      const s = Math.sin(Math.PI * (X - 11) / 22), g = Math.pow(1 - (z - 8) / 25, 1.15);
      return WT + 2.4 + Math.max(0, s) * g * (A * (1 + 0.22 * Math.sin(2 * ph + X * 0.35))) + 0.5 * Math.sin(X * 1.5 + ph);
    };
    for (let X = 11; X < 33; X++) {
      for (let z = 33; z > 8; z -= 2) {
        const z2 = Math.max(8, z - 2);
        const pl = Math.sin(X * 1.4 + 0.5 * Math.sin(ph) + z * 0.05);
        const c = pl > 0.5 ? "#ffffff" : pl > -0.1 ? "#f4f7fd" : pl > -0.6 ? "#e1e9f6" : "#c9d6ec";
        const zz = z2 === 8 ? 8 + 0.3 * A / 9 : z2;
        q3([X, yo(X, z), z], [X + 1, yo(X + 1, z), z], [X + 1, yo(X + 1, z2), zz], [X, yo(X, z2), zz], c);
      }
      L3([X, yo(X, 8), 8.3], [X + 1, yo(X + 1, 8), 8.3], "#b3c3df");
    }
    L3([11, yo(11, 33), 33], [33, yo(32.9, 33), 33], "#ffffff");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return classroom_window_iso;
},
function(){
const student_bag_iso = (() => {
  // 学生鞄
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
  const NV = "#2f4590", GY = "#aeb6c8";
  function strap(Y, dx, ph) {
    let pp = null;
    for (let i = 0; i <= 24; i++) {
      const s = i / 24, X = 8 + 24 * s + dx * Math.sin(Math.PI * s), Z = 20 + 15 * Math.sin(Math.PI * s) * (1 + ph);
      const p = pr(X, Y, Z);
      P(p[0], p[1], "#e4e9f4"); P(p[0] + 1, p[1], GY); P(p[0] + 1, p[1] + 1, "#808aa4");
    }
  }
  function render(t) {
    OX = 29; OY = 38;
    const dx = 2 * sn(t, 1), a = 0.6 * sn(t, 1, 0.12);
    strap(4.5, dx, 0);
    slab(rr(0, 0, 40, 18, 6, 4), 0, 20, NV);
    // 前ポケット
    box(6, 18, 2, 28, 3, 11, { t: "#4562c0", l: "#27397a", r: "#1a2757" });
    L3([6.4, 21, 10], [33.6, 21, 10], "#a9b9ee");
    P(OX + 25 - 21, OY + (25 + 21) / 2 - 10 + 1, "#ffd93c"); P(OX + 26 - 21, OY + (26 + 21) / 2 - 10 + 1, "#ffd93c");
    // 上ファスナー
    for (let i = 0; i < 16; i++) { const p = pr(6 + i * 1.9, 9, 20); P(p[0], p[1], i % 2 ? "#c4cde8" : "#6f7ea8"); }
    strap(13.5, dx * 0.8, 0.04);
    // 星のチャーム
    const sy = 9 + 7 * Math.sin(a), sz = 17 - 7 * Math.cos(a);
    L3([40, 9, 17], [41, sy, sz + 2], "#d8dff0");
    const c = pr(41, sy, sz);
    const star = ["..y..", ".yyy.", "yyyyy", ".yyy.", ".y.y."];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (star[j][i] === "y") P(c[0] - 2 + i, c[1] - 2 + j, (i === 2 && j === 1) ? "#fff3a0" : (j > 2 || i === 0 || i === 4) ? "#ff9f1c" : "#ffd93c");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return student_bag_iso;
},
function(){
const indoor_shoes_iso = (() => {
  // 上履き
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
  const WH = "#fbfcff", BL = "#2c7be8";
  function shoe(Y0, sk) {
    SK = sk; SX = 0;
    slab(rr(0, Y0, 34, 13, 5.5, 4), 0, 3, { t: "#ffffff", l: "#eef1fb", r: "#aab6d6" });
    slab(rr(0, Y0 + 0.5, 15, 12, 5, 4), 3, 9, WH);
    const op = rr(2.6, Y0 + 3, 9.6, 7, 3, 3).map((p) => pr(p[0], p[1], 12));
    poly(op, "#46507a");
    poly(rr(2.6, Y0 + 3, 9.6, 3, 1.4, 2).map((p) => pr(p[0] + 0.4, p[1] + 0.3, 12)), "#2f3760");
    slab(rr(11, Y0 + 1, 21, 11, 4.5, 4), 3, 5, WH);
    box(15, Y0 + 0.8, 3, 3, 11.4, 5.6, { t: "#5aa0f5", l: BL, r: "#1d4fa8" });
    slab(rr(25, Y0, 9, 13, 5, 4), 3, 4.4, { t: "#ffffff", l: "#f4f6ff", r: "#b4bfdc" });
    L3([25, Y0 + 1.5, 8], [25, Y0 + 11.5, 8], "#aab6d6");
    SK = 0;
  }
  function render(t) {
    OX = 36; OY = 28;
    shoe(0, 0);
    shoe(17, 0.2 * bump(t, 0.05, 0.6));
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return indoor_shoes_iso;
},
function(){
const gakuran_uniform_iso = (() => {
  // 学ラン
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
  const K = 1.25, BK = "#34303f";
  const G = (pts) => pts.map((p) => [p[0] * K, p[1] * K]);
  function render(t) {
    OX = 21; OY = 46;
    const a = 1.6 * sn(t, 1), b = 1.6 * sn(t, 1, 0.15), h = 0.6 * sn(t, 2, 0.3);
    const pts = G([[14, 34], [5, 31], [-3 + a, 8], [4 + a, 5], [7, 21], [7.5, 2 + h], [31.5, 2 - h], [31, 21], [34 + b, 5], [41 + b, 8], [33, 31], [25, 34]]);
    const Yf = 9;
    slabV(pts, 0, Yf, { t: "#5a5470", l: BK, r: "#1a1824" }, { front: (x, y) => {
      const X = x - OX + Yf, z = OY + (X + Yf) / 2 - y;
      return (X / K) < 19 ? ((hs(Math.floor(X), Math.floor(z)) > 0.93) ? "#4a4560" : "#3a3646") : "#2c2936";
    } });
    // 前合わせと袖口
    const c = 19.5 * K;
    L3([c, Yf, 4], [c, Yf, 33 * K], "#18161f"); L3([c + 1, Yf, 4], [c + 1, Yf, 33 * K], "#4a4560");
    L3([5, Yf, 9], [11, Yf, 9], "#18161f"); L3([32.5 + b * 0, Yf, 8], [37, Yf, 8], "#18161f");
    q3([9 * K, Yf, 4.5 * K], [14 * K, Yf, 4.5 * K], [14 * K, Yf, 5.2 * K], [9 * K, Yf, 5.2 * K], "#18161f");
    q3([25 * K, Yf, 4.5 * K], [30 * K, Yf, 4.5 * K], [30 * K, Yf, 5.2 * K], [25 * K, Yf, 5.2 * K], "#18161f");
    // 詰襟
    box(13.5 * K, 0.5, 33 * K, 12.5 * K, Yf - 1.5, 4.2, { t: "#5a5470", l: "#2c2936", r: "#18161f" });
    q3([14 * K, Yf - 0.8, 37 * K], [25.5 * K, Yf - 0.8, 37 * K], [25.5 * K, Yf - 0.8, 38.4 * K], [14 * K, Yf - 0.8, 38.4 * K], "#ffffff");
    L3([14 * K, Yf - 0.8, 37 * K], [25.5 * K, Yf - 0.8, 37 * K], "#c9d2ea");
    // 金ボタン
    const idx = Math.floor(t / 6) % 8;
    for (let i = 0; i < 5; i++) {
      const p = pr(c - 0.5, Yf, (29 - i * 5.5) * K - 6);
      sph(p[0], p[1], 2.2, i === idx ? "#ffe88a" : "#e8a92a");
      if (i === idx) { P(p[0] - 1, p[1] - 1, "#ffffff"); P(p[0] + 3, p[1] - 3, "#fff6b0"); P(p[0] - 3, p[1] - 3, "#fff6b0"); }
      else P(p[0] - 1, p[1] - 1, "#fff0a0");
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
return gakuran_uniform_iso;
},
function(){
const gym_uniform_iso = (() => {
  // 体操服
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
  const K = 1.16;
  const G = (pts) => pts.map((p) => [p[0] * K, p[1] * K]);
  function render(t) {
    OX = 23; OY = 41;
    const a = 1.4 * sn(t, 1), b = 1.4 * sn(t, 1, 0.2), h = 0.8 * sn(t, 2, 0.1), s = 0.9 * sn(t, 1, 0.3);
    const Yf = 8;
    // 紺の短パン
    const sh = G([[8, 12], [30, 12], [31 + s, 0.5], [20.6, 1 + h], [19.3, 6], [18, 1 - h], [7.6 - s, 0.5]]);
    slabV(sh, 0, Yf - 1, { t: "#4a63b8", l: "#27397a", r: "#162254" });
    L3([8 * K, Yf - 1, 11 * K], [30 * K, Yf - 1, 11 * K], "#5d78cf");
    L3([19.3 * K, Yf - 1, 6 * K], [19.3 * K, Yf - 1, 11 * K], "#162254");
    q3([8 * K, Yf - 1, 10.2 * K], [30 * K, Yf - 1, 10.2 * K], [30 * K, Yf - 1, 11 * K], [8 * K, Yf - 1, 11 * K], "#1d2c68");
    // 白い半袖シャツ
    const sp = G([[14, 35], [6, 33], [-2 + a, 24], [3 + a, 20], [7, 23], [7, 12 + h], [31, 12 - h], [31, 23], [35 + b, 20], [40 + b, 24], [32, 33], [24, 35], [22.5, 32.6], [19.5, 31.4], [16.5, 32.6]]);
    slabV(sp, 0, Yf, { t: "#ffffff", l: "#f6f8fe", r: "#bcc7e2" }, { front: (x, y) => {
      const X = x - OX + Yf, z = OY + (X + Yf) / 2 - y;
      return X < 14 * K ? "#ffffff" : X < 24 * K ? "#f5f7fd" : "#e6ebf7";
    } });
    // 襟ぐり
    q3([14 * K, Yf, 35 * K], [24 * K, Yf, 35 * K], [22.5 * K, Yf, 32.6 * K], [16.5 * K, Yf, 32.6 * K], "#aebbdc");
    for (const o of [0, 1]) {
      const z = (o ? 0 : 0.9);
      L3([14 * K, Yf, 35 * K], [16.5 * K, Yf, 32.6 * K - z], "#27397a"); L3([16.5 * K, Yf, 32.6 * K - z], [19.5 * K, Yf, 31.4 * K - z], "#27397a");
      L3([19.5 * K, Yf, 31.4 * K - z], [22.5 * K, Yf, 32.6 * K - z], "#27397a"); L3([22.5 * K, Yf, 32.6 * K - z], [24 * K, Yf, 35 * K], "#27397a");
    }
    // 袖のライン
    for (const [x0, z0, x1, z1] of [[-2 + a, 24, 3 + a, 20], [35 + b, 20, 40 + b, 24]]) {
      const dx = x0 < 10 ? 0.9 : -0.9;
      for (let k = 1; k <= 2; k++) L3([(x0 + dx * k * 2.2) * K, Yf, (z0 + (k * 2.4)) * K - 3], [(x1 + dx * k * 2.2) * K, Yf, (z1 + (k * 2.4)) * K - 3], k === 1 ? "#27397a" : "#3d57b0");
    }
    // 光の移動
    const gx = (t / N) * 60 - 10;
    for (let i = 0; i < 4; i++) P(gx + i * 2, OY - 14 + gx * 0.0 + i * 3 - 6, "#ffffff");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gym_uniform_iso;
},
function(){
const red_white_cap_iso = (() => {
  // 紅白帽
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
  const RD = 18, HZ = 13.5;
  const ptsD = [], nD = [], ptsB = [], nB = [];
  for (let i = 0; i < 48; i++) for (let j = 0; j < 150; j++) {
    const th = (Math.PI / 2) * (i + 0.5) / 48, ph = tau * j / 150;
    const x = RD * Math.sin(th) * Math.cos(ph), y = RD * Math.sin(th) * Math.sin(ph), z = HZ * Math.cos(th);
    const nx = x / (RD * RD), ny = y / (RD * RD), nz = z / (HZ * HZ), l = Math.hypot(nx, ny, nz);
    ptsD.push(x, y, z); nD.push(nx / l, ny / l, nz / l);
  }
  for (let gx = 0; gx < 70; gx++) for (let gy = 0; gy < 70; gy++) {
    const x = -3 + gx * 0.45, y = -15 + gy * 0.45;
    if (x < RD * 0.55 || (x * x) / (31 * 31) + (y * y) / (15.5 * 15.5) > 1 || x * x + y * y < RD * RD * 0.95) continue;
    ptsB.push(x, y, 0);
  }
  const zb = new Float32Array(S * S);
  const redc = (i) => i > 0.88 ? "#ff8a8e" : i > 0.66 ? "#f55560" : i > 0.4 ? "#e23442" : i > 0.15 ? "#b62034" : "#861528";
  const whc = (i) => i > 0.88 ? "#ffffff" : i > 0.62 ? "#f2f5fc" : i > 0.36 ? "#dde4f3" : i > 0.12 ? "#b9c4e0" : "#94a0c6";
  const LV = [0.2, 0.45, 0.87], VV = [0.577, 0.577, 0.577];
  function render(t) {
    OX = 36; OY = 40;
    const u = Math.min(1, Math.max(0, (t / N - 0.08) / 0.8)), e = u * u * (3 - 2 * u);
    const al = tau * e, ca = Math.cos(al), sa = Math.sin(al), lift = 12 * Math.sin(Math.PI * u);
    zb.fill(-1e9);
    const put = (x, y, z, nx, ny, nz, mode) => {
      const X = x * ca + z * sa, Z = -x * sa + z * ca + lift + 8, Y = y;
      const NX = nx * ca + nz * sa, NZ = -nx * sa + nz * ca;
      const dv = NX * VV[0] + ny * VV[1] + NZ * VV[2];
      const sgn = dv > 0 ? 1 : -1;
      if (mode > 0 && sgn < 0) return;
      const i = (NX * LV[0] + ny * LV[1] + NZ * LV[2]) * sgn;
      const p = pr(X, Y, Z), px = Math.round(p[0]), py = Math.round(p[1]);
      if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
      const d = X + Y + Z, k = py * S + px;
      if (d < zb[k]) return;
      zb[k] = d;
      ink[k] = col(mode === 0 ? (dv > 0 ? redc(i) : whc(i)) : mode === 1 ? redc(i) : whc(i));
    };
    for (let k = 0; k < ptsD.length; k += 3) put(ptsD[k], ptsD[k + 1], ptsD[k + 2], nD[k], nD[k + 1], nD[k + 2], 0);
    for (let k = 0; k < ptsB.length; k += 3) {
      put(ptsB[k], ptsB[k + 1], 0.9, 0, 0, 1, 1);
      put(ptsB[k], ptsB[k + 1], -0.9, 0, 0, -1, 2);
    }
    // あごゴム
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * i / 40, x = 0, y = -RD * Math.cos(a), z = -RD * 0.8 * Math.sin(a);
      const X = x * ca + z * sa, Z = -x * sa + z * ca + lift + 8;
      const p = pr(X, y, Z), px = Math.round(p[0]), py = Math.round(p[1]);
      if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
      const d = X + y + Z + 4;
      if (d >= zb[py * S + px]) { ink[py * S + px] = col("#ffffff"); zb[py * S + px] = d; }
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
return red_white_cap_iso;
},
function(){
const school_teacher_iso = (() => {
  // 学校の先生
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
  const NV = "#2d4080", SKN = "#f7d2aa";
  function limb(a, b, w, c, c2) {
    const p = pr(a[0], a[1], a[2]), q = pr(b[0], b[1], b[2]);
    const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) * 2 + 1;
    for (let i = 0; i <= n; i++) {
      const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) P(x + dx - (w >> 1), y + dy - (w >> 1), dx + dy > w ? c2 : c);
    }
  }
  function render(t) {
    OX = 40; OY = 56;
    const sw = Math.round(0.8 * sn(t, 1)), tap = 5 * (bump(t, 0.1, 0.24) + bump(t, 0.3, 0.44));
    // 脚と靴
    box(-5.5, -3, 0, 5, 6, 18, "#59607a"); box(0.5, -3, 0, 5, 6, 18, "#59607a");
    box(-6, -3.5, 0, 6, 9, 3, "#6b4a35"); box(0, -3.5, 0, 6, 9, 3, "#6b4a35");
    // 左腕(体の脇)
    box(-9.5, -2, 21, 3.4, 4.4, 17, { t: "#4560b0", l: NV, r: "#1d2a58" });
    box(-9.4, -1.6, 17, 3.2, 3.6, 4, SKN);
    // 胴体(ジャケット)
    box(-6.5, -4.5, 18, 13, 9, 22, { t: "#4560b0", l: NV, r: "#1d2a58" });
    q3([-2, 4.5, 40], [2, 4.5, 40], [0, 4.5, 31], [0, 4.5, 31], "#ffffff");
    q3([-2.2, 4.6, 40], [0, 4.6, 33], [-0.6, 4.6, 40], [-0.6, 4.6, 40], "#ffffff");
    L3([0, 4.5, 40], [0, 4.5, 20], "#1d2a58");
    L3([-5.5, 4.5, 30], [-5.5, 4.5, 20], "#3a5098");
    // 首
    box(-2, -2, 40, 4, 4, 2.5, SKN);
    // 頭
    const hc = pr(0, 0, 49), cx = hc[0], cy = hc[1];
    sph(cx, cy, 9, SKN);
    // 髪
    for (let y = cy - 10; y <= cy + 1; y++) for (let x = cx - 10; x <= cx + 10; x++) {
      const nx = (x + 0.5 - cx) / 9.4, ny = (y + 0.5 - cy) / 9.4;
      if (nx * nx + ny * ny > 1) continue;
      if (ny < -0.42 + 0.3 * Math.abs(nx) * 0 - (nx > 0.55 ? 0.1 : 0) || (nx > 0.35 && ny < 0.3)) P(x, y, ny < -0.75 ? "#8a6244" : (nx + ny > 0.55 ? "#3a261a" : "#5e3e2a"));
    }
    L(cx - 8, cy - 3, cx - 3, cy - 4, "#5e3e2a");
    // 顔
    const fx = cx - 3;
    for (const ex of [fx - 3, fx + 2]) {
      R(ex - 1, cy - 1, 4, 3, "#3b2f47"); R(ex, cy, 2, 1, "#fffdf8"); P(ex, cy, "#2a2030");
      P(ex - 1, cy - 1, "#e6eeff");
    }
    L(fx - 0, cy, fx + 1, cy, "#3b2f47");
    for (let i = 0; i < 4; i++) P(fx - 2 + i + (i === 0 || i === 3 ? 0 : 0), cy + 4 + (i === 1 || i === 2 ? 1 : 0), "#b8554a");
    P(fx - 4, cy + 3, "#f4a99a"); P(fx + 3, cy + 3, "#f4a99a");
    // 右腕と指示棒
    const sh = [7, 0, 37], el = [10, 3, 29], hd = [9, 8 + sw, 33];
    limb(sh, el, 4, NV, "#1d2a58"); limb(el, hd, 4, "#3a5098", "#1d2a58");
    const hp = pr(hd[0], hd[1], hd[2]);
    sph(hp[0], hp[1], 2.4, SKN);
    const tip = [hd[0] + 4, hd[1] - 14, hd[2] + 8 + tap];
    L3([hd[0], hd[1], hd[2]], tip, "#c28a52"); L3([hd[0], hd[1] - 1, hd[2] + 0.5], [tip[0], tip[1] - 1, tip[2] + 0.5], "#8a5a30");
    const tp = pr(tip[0], tip[1], tip[2]); P(tp[0], tp[1], "#fff0c8");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_teacher_iso;
},
function(){
const kyushoku_tray_iso = (() => {
  // 給食のトレイ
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
  const W = 42, D = 30;
  function render(t) {
    OX = 28; OY = 36;
    slab(rr(0, 0, W, D, 3, 3), 0, 3.5, { t: "#e4e9f2", l: "#c4cad6", r: "#8d96ab" });
    q3([2, 2, 2], [W - 2, 2, 2], [W - 2, D - 2, 2], [2, D - 2, 2], "#d6dce8");
    q3([2, 2, 2], [W - 2, 2, 2], [W - 2, 2, 3.5], [2, 2, 3.5], "#f2f5fa");
    q3([2, 2, 2], [2, D - 2, 2], [2, D - 2, 3.5], [2, 2, 3.5], "#a9b2c6");
    L3([0.3, D, 3.5], [W, D, 3.5], "#ffffff"); L3([W, D, 3.5], [W, 0.3, 3.5], "#f0f3fa");
    // コッペパン(奥)
    slab(circ(15, 9, 11, 26, 5.2), 2, 4.6, "#d28a3a");
    slab(circ(15, 9, 9.6, 24, 4.4), 6.6, 3.2, { t: "#f2c26a", l: "#e0a04a", r: "#b6742c" });
    P(OX + 12 - 9, OY + 10.5 - 9.5, "#fff0b0"); P(OX + 13 - 9, OY + 10.5 - 9.5, "#fff0b0"); P(OX + 11 - 9, OY + 10.5 - 9, "#fff0b0");
    // 牛乳パック
    const mx = 29, my = 4;
    box(mx, my, 2, 6, 6, 11, { t: "#ffffff", l: "#f6f8ff", r: "#bcc7e2" });
    q3([mx, my + 6, 5], [mx + 6, my + 6, 5], [mx + 6, my + 6, 9], [mx, my + 6, 9], "#5a9ff0");
    q3([mx + 6, my, 5], [mx + 6, my + 6, 5], [mx + 6, my + 6, 9], [mx + 6, my, 9], "#3a76c8");
    q3([mx, my + 6, 13], [mx + 6, my + 6, 13], [mx + 6, my + 3, 16], [mx, my + 3, 16], "#ffffff");
    q3([mx + 6, my, 13], [mx + 6, my + 6, 13], [mx + 6, my + 3, 16], [mx + 6, my + 3, 16], "#bcc7e2");
    box(mx, my + 2.5, 16, 6, 1, 1.4, "#e4eaf8");
    // シチューの器
    cyl(24, 21, 3.5, 11, 8, { t: "#ffffff", l: "#f4f6fb", r: "#b8c2dc" }, { top: "#fff4d8" });
    E(OX + 24 - 21, OY + 22.5 - 3.5 - 8, 8.4, 4.1, "#fff0c8");
    for (const [dx, dy, c] of [[-4, 0, "#f08a30"], [2, 1, "#f08a30"], [-1, -1, "#6cbc58"], [4, -1, "#d9b070"], [-3, 2, "#d9b070"], [0, 2, "#f08a30"], [5, 1, "#6cbc58"]]) { const x = OX + 3 + dx, y = OY + 22.5 - 11.5 + dy; P(x, y, c); P(x + 1, y, c); }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((t / N) + k / 3) % 1, y = OY + 22.5 - 14 - u * 20, x = OX + 3 + (k - 1) * 3 + 2.4 * Math.sin(tau * (u * 1.5 + k * 0.3)), r = 3.2 * (1 - u * 0.5);
      if (u < 0.85) { E(x, y, r, r * 0.8, u < 0.5 ? "#ffffff" : "#e6edf9"); }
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
return kyushoku_tray_iso;
},
function(){
const agepan_bread_iso = (() => {
  // きなこ揚げパン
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
  function render(t) {
    OX = 20; OY = 36;
    const k = 1 + 0.07 * sn(t, 2), z1 = 5 * k, z2 = 4.4 * k, z3 = 3 * k;
    slab(circ(26, 11, 29, 34, 10.5), 0, z1, { t: "#d79a44", l: "#b8742c", r: "#8e5320" });
    slab(circ(26, 11, 26.5, 34, 9.5), z1, z2, { t: "#ecb858", l: "#d99a42", r: "#a8692a" });
    slab(circ(26, 11, 21.5, 30, 7.5), z1 + z2, z3, { t: "#f6d078", l: "#e8b052", r: "#b97a32" });
    // きなこの粒
    for (let i = 0; i < 150; i++) {
      const x = 2 + Math.floor(hs(i, 7) * 76), y = 2 + Math.floor(hs(i, 13) * 76), j = y * S + x, v = ink[j];
      if (!v) continue;
      const r = hs(i, 29);
      ink[j] = col(r < 0.4 ? "#fbe3a0" : r < 0.75 ? "#c98a3a" : "#fff2c4");
    }
    // きらり
    for (let g = 0; g < 3; g++) {
      const u = ((t / N) * 3 + g / 3) % 1;
      if (u > 0.4) continue;
      const gx = [16, 38, 28][g] + 2, gy = [28, 30, 24][g], c = u < 0.2 ? "#ffffff" : "#fff2c4";
      P(OX + gx - 8 + 3, OY + 5 + gy - 40 + 3, c);
      if (u > 0.05 && u < 0.3) { P(OX + gx - 5, OY + gy - 32, c); P(OX + gx - 3, OY + gy - 32, c); P(OX + gx - 4, OY + gy - 33, c); P(OX + gx - 4, OY + gy - 31, c); }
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
return agepan_bread_iso;
}
]);
