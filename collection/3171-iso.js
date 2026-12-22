window.pixelBatch("3171-iso",[
function(){
const spork_utensil_iso = (() => {
  // 先割れスプーン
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
  const SV = { t: "#eef2fa", l: "#a9b4cc", r: "#667290" };
  function render(t) {
    OX = 18; OY = 22; GS = 1.12;
    const lift = 0.2 * bump(t, 0.08, 0.7), gx = (t / N) * 70 - 14;
    SK = lift; SX = 4;
    const hf = (x, y) => {
      const X = ((y - OY + 1.5) * 2 + (x - OX)) / 2;
      const d = Math.abs(X - gx);
      return d < 1.6 ? "#ffffff" : d < 3.6 ? "#dce4f4" : "#c3cde2";
    };
    slab([[0, 6], [26, 4.6], [26, 11.4], [0, 10]], 0, 1.8, SV, { top: hf });
    // すくう部分
    slab(circ(34, 8, 10.5, 22, 8.6), 0, 2.4, SV);
    poly(circ(34, 8, 7.6, 22, 6.2).map((p) => pr(p[0], p[1], 2.4)), "#6f7c9c");
    poly(circ(34.8, 8.8, 6.4, 22, 5).map((p) => pr(p[0], p[1], 2.4)), "#93a1c0");
    poly(circ(33, 7, 4.6, 16, 3.2).map((p) => pr(p[0], p[1], 2.4)), "#dfe6f4");
    for (let k = 0; k < 4; k++) P(OX + 30 + k - 7 - 2, OY + 12 - 2.4 + (k % 2), "#ffffff");
    // 先割れの4本
    for (let i = 0; i < 4; i++) {
      const y = 2.2 + i * 3.9;
      box(41.5 + (i === 0 || i === 3 ? 0 : 1.2), y, 0, 9 - (i === 0 || i === 3 ? 0 : 1.2), 2.6, 2.6, SV);
    }
    SK = 0; GS = 1;
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spork_utensil_iso;
},
function(){
const kyushoku_can_iso = (() => {
  // 給食の食缶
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
  const BS = { t: "#f4f7fd", l: "#d5dcea", r: "#8a96b0" };
  function render(t) {
    OX = 40; OY = 56;
    const gx = ((t / N) * 52) - 12;
    // 持ち手(左右)
    for (const sd of [-1, 1]) {
      const x0 = OX + sd * 17, y0 = OY - 14;
      for (let k = 0; k < 6; k++) { P(x0 + sd * (1 + k), y0 + 2, "#6a7590"); P(x0 + sd * (1 + k), y0 - 4, "#6a7590"); }
      for (let k = -4; k <= 2; k++) { P(x0 + sd * 7, y0 + k, "#8a96b0"); P(x0 + sd * 6, y0 + k, "#dfe6f4"); }
      P(x0 + sd * 1, y0 + 1, "#3c4256"); P(x0 + sd * 1, y0 - 3, "#3c4256");
    }
    cyl(0, 0, 0, 17, 30, BS);
    // 胴体の筋
    for (const hh of [9, 21]) EA(OX, OY - hh, 16.4, 8.2, 0.12, Math.PI - 0.12, "#a9b4cb");
    // 光の走り
    for (let x = Math.round(OX - 16); x <= OX + 16; x++) {
      const d = Math.abs(x - (OX - 16 + gx));
      if (d > 1.2) continue;
      const u = (x - OX) / 17, yb = OY + 8.5 * Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = OY - 28; y <= yb - 1; y++) if (ink[Math.round(y) * S + x]) P(x, y, d < 0.6 ? "#ffffff" : "#eef3fb");
    }
    // ふた
    cyl(0, 0, 30, 17.6, 4, { t: "#ffffff", l: "#dde4f1", r: "#8996b0" });
    cyl(0, 0, 33.6, 7, 2.4, { t: "#eef2fa", l: "#c0c9dc", r: "#7d89a4" });
    // パッチン留め具
    for (const dx of [-10, 9]) { R(OX + dx, OY - 33 + 5, 4, 6, "#3c4256"); R(OX + dx + 1, OY - 33 + 6, 2, 1, "#8c96b4"); R(OX + dx, OY - 33 + 10, 4, 1, "#bcc6dc"); }
    // 湯気
    for (let k = 0; k < 2; k++) {
      const u = ((t / N) * 2 + k * 0.0) % 1;
      if (k === 1 && false) continue;
      if (u > 0.9) continue;
      const sz = Math.sin(Math.PI * Math.min(1, u * 1.15)), x = OX + 7 + 3 * Math.sin(tau * u), y = OY - 36 - u * 22 - 2, r = 2.5 + 4 * sz;
      E(x, y, r, r * 0.85, u < 0.55 ? "#ffffff" : "#e4ecf8");
      E(x - r * 0.9, y + r * 0.45, r * 0.7, r * 0.55, "#ffffff");
      E(x + r * 0.8, y + r * 0.3, r * 0.6, r * 0.5, "#eef3fb");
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
return kyushoku_can_iso;
},
function(){
const soft_men_iso = (() => {
  // ソフト麺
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
  const BW = { t: "#ffffff", l: "#f6f3ec", r: "#b9b3a6" };
  function steam(x, y, ph, big) {
    for (let k = 0; k < 2; k++) {
      const u = ((ph) + k * 0.5) % 1;
      if (u > 0.88) continue;
      const sz = Math.sin(Math.PI * Math.min(1, u * 1.12)), r = (1.6 + (big ? 3 : 2.2) * sz), xx = x + 2.2 * Math.sin(tau * (u + k * 0.25)), yy = y - u * 20;
      E(xx, yy, r, r * 0.85, u < 0.5 ? "#ffffff" : "#e6edf9");
      E(xx - r * 0.8, yy + r * 0.4, r * 0.6, r * 0.5, "#ffffff");
    }
  }
  function render(t) {
    OX = 40; OY = 40;
    // 手前左の麺の器
    const ax = -6, ay = 20, rx = 15;
    const cA = pr(ax, ay, 0);
    cyl(ax, ay, 0, rx, 10, BW, { top: "#f7efd9" });
    EA(cA[0], cA[1] - 6, rx - 0.5, (rx - 0.5) / 2, 0.15, Math.PI - 0.15, "#7fb0e6");
    sph(cA[0], cA[1] - 12, rx - 2.4, "#fff8e2", { ry: 8.5 });
    for (let i = 0; i < 46; i++) {
      const a = hs(i, 3) * tau, rr2 = Math.sqrt(hs(i, 5)) * (rx - 4.5);
      const x = cA[0] + Math.cos(a) * rr2, y = cA[1] - 12 + Math.sin(a) * rr2 * 0.55;
      const dir = i % 3 === 0 ? 1 : -1, c = i % 4 === 0 ? "#e6d8b2" : i % 4 === 1 ? "#ffffff" : "#f1e6c6";
      L(x, y, x + 3 * dir, y + 1.5 + (i % 2), c);
    }
    const sx = Math.floor(((t / N) * 2) * 8) % 16;
    P(cA[0] - 8 + sx, cA[1] - 15 + (sx % 3), "#ffffff");
    // 奥右のミートソース椀
    const bx = 22, by = 2, r2 = 11, cB = pr(bx, by, 0);
    cyl(bx, by, 0, r2, 8, BW, { top: "#b82e26" });
    EA(cB[0], cB[1] - 5, r2 - 0.5, (r2 - 0.5) / 2, 0.15, Math.PI - 0.15, "#e06a5a");
    sph(cB[0], cB[1] - 8, r2 - 1.5, "#d23c2c", { ry: 4.6 });
    for (let i = 0; i < 26; i++) {
      const a = hs(i, 9) * tau, rr3 = Math.sqrt(hs(i, 11)) * (r2 - 3.5);
      const x = cB[0] + Math.cos(a) * rr3, y = cB[1] - 8 + Math.sin(a) * rr3 * 0.5;
      P(x, y, i % 3 === 0 ? "#7a2018" : i % 3 === 1 ? "#ff8a68" : "#a83426"); if (i % 2) P(x + 1, y, "#7a2018");
    }
    steam(cA[0] + 3, cA[1] - 14, (t / N), true);
    steam(cB[0] - 1, cB[1] - 10, (t / N) + 0.3, false);
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soft_men_iso;
},
function(){
const frozen_mikan_iso = (() => {
  // 冷凍みかん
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
    const cx = 39, cy = 45, r = 26;
    // 果皮
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), i = -0.5 * nx - 0.6 * ny + 0.62 * nz;
      const base = i > 0.8 ? "#ffc060" : i > 0.5 ? "#ffa832" : i > 0.15 ? "#f58a1e" : i > -0.3 ? "#d96a14" : "#b24a10";
      const fr = 0.6 * hs(x >> 1, y >> 1) + 0.4 * hs(x, y), fr2 = hs(x, y + 99), cov = 0.5 + 0.12 * (-nx * 0.5 - ny * 0.5) + (d > 0.8 ? 0.08 : 0);
      let c = base;
      if (fr < cov) c = i > 0.4 ? "#ffffff" : i > -0.1 ? "#e6f0fc" : "#c3d3ee";
      else if (fr2 < 0.1) c = "#f4f8ff";
      P(x, y, c);
    }
    // へそと軸
    E(cx + 2, cy - r + 3.4, 4.2, 1.8, "#a8480e"); E(cx + 2, cy - r + 3.8, 2.4, 1, "#6a2c0a");
    R(cx + 1, cy - r + 1, 2, 2, "#6a7a3a");
    // きらめき
    const gs = [[cx - 13, cy - 11], [cx + 9, cy - 3], [cx - 5, cy + 12]], g = Math.floor(t / 16) % 3, u = bump(t % 16, 0, 1);
    const [gx, gy] = gs[g];
    if (u > 0.2) { P(gx, gy, "#ffffff"); P(gx - 1, gy, "#dff0ff"); P(gx + 1, gy, "#dff0ff"); P(gx, gy - 1, "#dff0ff"); P(gx, gy + 1, "#dff0ff"); if (u > 0.7) { P(gx - 2, gy, "#ffffff"); P(gx + 2, gy, "#ffffff"); P(gx, gy - 2, "#ffffff"); P(gx, gy + 2, "#ffffff"); } }
    // 冷気の粒
    for (let k = 0; k < 2; k++) {
      const v = ((t / N) + k * 0.5) % 1;
      if (v > 0.85) continue;
      const x = cx + 22 + k * -30 + 4 * Math.sin(tau * (v + k * 0.3)), y = cy - 20 - v * 14 - k * 2, c = v < 0.2 ? "#dff3ff" : v < 0.6 ? "#bfe6ff" : "#9fd6f8";
      R(x, y, 2, 2, c); P(x - 1, y + 1, lt(c, 0.5)); if (v < 0.5) P(x + 1, y - 1, "#ffffff");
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
return frozen_mikan_iso;
},
function(){
const chopstick_case_iso = (() => {
  // お箸ケース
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
  const BL = { t: "#c4e4f6", l: "#8cc2e2", r: "#5f95bc" };
  function render(t) {
    OX = 16; OY = 36;
    const s = Math.round(13 * bump(t, 0.1, 0.85));
    // 本体(箱)
    box(0, 0, 0, 46, 10, 6, BL);
    q3([14, 1.5, 6], [46, 1.5, 6], [46, 8.5, 6], [14, 8.5, 6], "#5a8fb4");
    // お箸(中)
    for (const y of [2.6, 5.6]) {
      box(14, y, 3.6, 38, 1.9, 1.9, { t: "#f0c88c", l: "#d9a566", r: "#a8743a" });
      box(52, y + 0.3, 3.8, 7, 1.4, 1.4, { t: "#e0b076", l: "#c28a4e", r: "#8e5c2a" });
    }
    // 上ぶた
    const lx = 14 - s;
    box(lx, -0.3, 6, 32, 10.6, 2, { t: "#f2fbff", l: "#cfeaf8", r: "#8fbcd8" });
    for (let k = 0; k < 3; k++) L3([lx + 1.5 + k * 1.6, 10.3, 7], [lx + 1.5 + k * 1.6, 10.3, 7.8], "#8fbad4");
    L3([lx + 6, 5, 8], [lx + 28, 5, 8], "#ffffff");
    L3([lx + 4, 10.3, 7.6], [lx + 30, 10.3, 7.6], "#d0ebf8");
  }
  return function(frame = 0) {
    ink.fill(0);
    render(((frame % N) + N) % N);
    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chopstick_case_iso;
},
function(){
const skeleton_model_iso = (() => {
  // 人体骨格模型　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.117, SX = -0.84, SY = 23.74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const BONE = C("#f3ecd8", 0.42), BONE2 = C("#e0d6bb", 0.45), STEEL = C("#aeb8cc", 0.55), STEELD = C("#6d7690", 0.5), BLK = F("#2a2030"), WHL = C("#3a3548", 0.5), EYE = F("#2b2030");
function scene(ph) {
  const rat = Math.sin(ph * TAU * 6), rat2 = Math.sin(ph * TAU * 6 + 1.7);
  // 台座（キャスター付きの5本脚）
  for (let k = 0; k < 5; k++) {
    const a = k * TAU / 5 + 0.4, ex = Math.cos(a) * 12, ey = Math.sin(a) * 12;
    seg(0, 0, 4, ex, ey, 2.6, 0.9, STEEL);
    sph(ex, ey, 1.5, 1.7, 1.7, 1.5, WHL);
  }
  cyl(0, 0, 3, 2.4, 3, STEEL);
  // 支柱は背中側
  cyl(-3, -3, 5, 0.9, 40, STEEL);
  const lightPos = ph * 70 - 20;
  const gloss = (cx, cy) => (lx, ly, lz) => Math.abs((cx + lx) - (cy + ly) - lightPos + (lz * 0.4)) < 2.2 ? BONE : BONE2;
  // 骨盤・背骨・肋骨
  sph(0, 0, 26, 6, 3.6, 3, BONE2);
  for (let i = 0; i < 6; i++) sph(0, -0.5, 29 + i * 2.6, 1.7, 1.7, 1.5, BONE);
  for (let i = 0; i < 6; i++) {
    const z = 31 + i * 2.1, w = 6.8 - Math.abs(i - 2) * 0.55 - (i > 3 ? 0.6 : 0);
    sph(0, 0.6, z, w, 4.3, 0.85, BONE, { tex: gloss(0, 0.6) });
  }
  box(0, 4.7, 31, 1.6, 0.9, 11, BONE2);
  // 鎖骨・肩・腕（カタカタ揺れる）
  sph(0, 0.4, 43, 8.5, 1.4, 1.1, BONE);
  for (const s of [-1, 1]) {
    const sw = (s < 0 ? rat : rat2) * 1.8, sx = s * 8.2;
    sph(sx, 0.4, 42.2, 1.9, 1.9, 1.9, BONE);
    seg(sx, 0.4, 42.2, sx + s * 1.2, 1.2 + sw * 0.5, 33, 1.05, BONE);
    sph(sx + s * 1.2, 1.2 + sw * 0.5, 33, 1.4, 1.4, 1.4, BONE);
    seg(sx + s * 1.2, 1.2 + sw * 0.5, 33, sx + s * 1.8, 3.2 + sw, 25, 0.95, BONE);
    sph(sx + s * 1.8, 3.2 + sw, 24.2, 1.7, 1.5, 1.8, BONE2);
  }
  // 脚
  for (const s of [-1, 1]) {
    seg(s * 3.6, 0, 24, s * 4, 1, 14, 1.3, BONE);
    sph(s * 4, 1, 13.6, 1.7, 1.7, 1.7, BONE2);
    seg(s * 4, 1, 13.6, s * 4, 1.4, 6.5, 1.0, BONE);
    box(s * 4, 2.6, 4.6, 3.2, 5.6, 1.8, BONE2);
  }
  // 頭蓋骨（カタカタ）
  const hx = rat * 0.7, hz = Math.abs(rat2) * 0.5;
  seg(0, 0, 44, 0, 0.3, 46.5, 1.1, BONE2);
  sph(hx, 0.8, 50 + hz, 5.4, 5, 5.2, BONE, { tex: gloss(hx, 0.8) });
  sph(hx, 3.2, 46.6 + hz, 3.6, 3, 2.4, BONE2);
  box(hx, 4.2, 43.4 + hz, 4.6, 2.6, 1.8, BONE);
  for (const s of [-1, 1]) sph(hx + s * 2.2, 4.8, 50 + hz, 1.5, 1, 1.6, EYE);
  sph(hx, 5.3, 48 + hz, 0.8, 0.8, 1, EYE);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skeleton_model_iso;
},
function(){
const torso_model_iso = (() => {
  // 人体模型　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.216, SX = 0.3, SY = 23.1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const SKIN = C("#f0c7a2", 0.45), SKIN2 = C("#d9a47e", 0.5), CAV = C("#b96a63", 0.55), HEART = C("#e0283c", 0.55), LUNG = C("#4a7fe0", 0.5), LIV = C("#a0522d", 0.55), GUT = C("#f09a9a", 0.5), GUTD = C("#d46a78", 0.5), BASE = C("#4a4a5c", 0.5), VEIN = C("#3050c0", 0.5), STEEL = C("#aeb8cc", 0.55);
function scene(ph) {
  const pop = pulse(ph, 0.15, 0.4) * 2.6 + pulse(ph, 0.55, 0.72) * 1.4;
  cyl(0, 0, 0, 12, 3, BASE);
  cyl(0, 0, 3, 3, 8, STEEL);
  // 胴体（下は腰、上は肩）
  box(0, 0, 10, 15, 9, 6, SKIN2);
  box(0, 0, 14, 20, 11, 22, SKIN);
  sph(0, 0, 36, 10.5, 5.8, 3.4, SKIN);
  cyl(0, 0, 36, 2.8, 4, SKIN2);
  sph(0, 0.4, 44, 5.2, 5.4, 6, SKIN);
  sph(0, 5.2, 43, 0.9, 0.9, 0.9, SKIN2);
  sph(0, 4.6, 41.5, 1.4, 1.6, 2.2, SKIN2);
  // 胸と腹の開いた部分（奥の面）
  box(0, 5.55, 16, 15.4, 0.4, 20, CAV);
  box(0, 5.7, 26.6, 15.4, 0.3, 0.9, SKIN2);
  // 臓器（ぷくっと浮く）
  const y0 = 6.6 + pop;
  sph(-4.6, y0, 31.5, 3.4, 2.2, 4.6, LUNG);
  sph(4.6, y0, 31.5, 3.4, 2.2, 4.6, LUNG);
  sph(0.8, y0 + 0.9 + pop * 0.4, 29.5, 3, 2.4, 3.2, HEART);
  seg(-0.6, y0 + 0.8, 33, -0.6, y0 + 0.6, 36, 0.8, VEIN);
  sph(4.5, y0, 22.5, 5, 2.2, 2.6, LIV);
  sph(-4, y0, 22.5, 3.2, 2, 2.4, GUT);
  for (let i = 0; i < 5; i++) sph(-4 + i * 2.2, y0 + 0.4, 18.6 + (i % 2) * 1.6, 2.2, 1.9, 1.9, i % 2 ? GUT : GUTD);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return torso_model_iso;
},
function(){
const lab_tripod_iso = (() => {
  // 実験用三脚と金網　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.378, SX = 0, SY = 17.22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const IRON = C("#3c3c4c", 0.55), IRONL = C("#565868", 0.5), WIRE = C("#c9ced8", 0.5), WIRED = C("#8a909c", 0.5);
function scene(ph) {
  const heat = pulse(ph, 0.1, 0.5) * 0.85 + pulse(ph, 0.5, 0.9) * 0.0;
  const ZR = 28, rad = 13;
  for (let k = 0; k < 3; k++) {
    const a = k * TAU / 3 + Math.PI / 2 - 0.9, tx = Math.cos(a) * rad, ty = Math.sin(a) * rad;
    seg(tx, ty, ZR, tx * 1.45, ty * 1.45, 0.8, 1.15, IRON);
    sph(tx * 1.45, ty * 1.45, 1, 1.3, 1.3, 1, IRONL);
  }
  // 三脚の輪（上部）
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * TAU, b = (i + 1) / 36 * TAU;
    seg(Math.cos(a) * rad, Math.sin(a) * rad, ZR, Math.cos(b) * rad, Math.sin(b) * rad, ZR, 1.25, IRON, { g: 5 });
  }
  // 金網（四角）と中央の耐熱円
  box(0, 0, ZR + 0.6, 26, 26, 0.9, WIRE, { tex: (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.5) return null;
    const m = (lx + 40) % 3.6 < 0.7 || (ly + 40) % 3.6 < 0.7;
    return m ? WIRED : null;
  } });
  const hot = CM("#f4f4f2", "#ffa45a", heat, 0.45);
  cyl(0, 0, ZR + 1.5, 8.2, 0.7, hot);
  const edge = CM("#9aa0ac", "#c47a3e", heat, 0.5);
  cyl(0, 0, ZR + 1.1, 8.8, 0.4, edge);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lab_tripod_iso;
},
function(){
const litmus_paper_iso = (() => {
  // リトマス試験紙　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.24, SX = 0, SY = 22.32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const BLU = C("#8db3ee", 0.45), PNK = C("#ff5fa8", 0.45), WATER = C("#bfe9fb", 0.4), WATD = C("#8cc6e6", 0.45);
function scene(ph) {
  const up = pulse(ph, 0.1, 0.45) * 14 + pulse(ph, 0.45, 0.8) * 0;
  const hh = up * (1 - ease((ph - 0.55) / 0.35));
  const wob = Math.sin(ph * TAU * 3) * 0.4;
  // 水たまりとしずく
  cyl(0, 0, 0, 13, 1.4, WATD);
  cyl(0, 0, 1.4, 11, 0.8, WATER);
  sph(7, 6, 3.8, 3.4, 3.4, 4, WATER, { tex: (lx, ly, lz, nx, ny, nz) => (nx * 0.3 - ny * 0.4 + nz * 0.8 > 0.78 ? C("#ffffff", 0.3) : null) });
  // リトマス試験紙
  const hv = hh + wob * 0;
  xf(Ry(-0.22), [0, 0, 1.6], [-2, 0, 1.6]);
  box(0, 0, 1.6, 9, 2, 42, BLU, { tex: (lx, ly, lz) => {
    const wave = Math.sin(lx * 2.2 + ph * TAU * 2) * 0.9;
    return (lz + 21) < hv + wave ? PNK : null;
  } });
  box(0, 0, 43.6, 9, 2, 0.5, C("#7a9ee0", 0.45));
  xf();
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return litmus_paper_iso;
},
function(){
const bulb_circuit_iso = (() => {
  // 豆電球の回路　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.17, SX = 0, SY = 4.09;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const HOLD = C("#3a3a4a", 0.55), HOLDL = C("#575a6e", 0.5), CELL = C("#3a9a56", 0.55), CAPS = C("#c8cedc", 0.5), RED = C("#e0303c", 0.55), BLUW = C("#2f66e0", 0.55), BRASS = C("#d8a640", 0.55), GLS = C("#dce8f0", 0.4), SOCK = C("#e8e2d2", 0.45), PLATE = C("#6a4a30", 0.5);
function scene(ph) {
  const on = pulse(ph, 0.12, 0.3) * 0.0 + (ph > 0.12 && ph < 0.62 ? ease((ph - 0.12) / 0.1) * (1 - ease((ph - 0.56) / 0.06)) : 0);
  // 台板
  box(0, 0, 0, 46, 28, 2, PLATE);
  // 乾電池ホルダーと電池
  box(-9, 4, 2, 22, 10, 4, HOLD);
    seg(-19, 4, 9, -18, 4, 9, 1.5, CAPS);
  seg(-18, 4, 9, -1, 4, 9, 3.4, CELL);
  seg(-1, 4, 9, 1, 4, 9, 1.3, CAPS);
  box(-9, 9.4, 2, 22, 1.2, 6.5, HOLDL);
  // ソケットと豆電球
  cyl(14, 4, 2, 5, 4, SOCK);
  cyl(14, 4, 6, 3.6, 3, BRASS);
  cyl(14, 4, 9, 3.4, 1.2, SOCK);
  const bx = 14, by = 4, bz = 17;
  const glow = on;
  const glassC = CM("#dce8f0", "#fff0a0", glow, 0.35);
  sph(bx, by, bz, 7.4, 7.4, 7.8, glassC, { tex: (lx, ly, lz, nx, ny, nz) => {
    const d = nx * VW[0] + ny * VW[1] + nz * VW[2];
    if (d > 0.82) return glow > 0.2 ? CM("#ffe46a", "#fff8d0", glow, 0.3) : C("#aeb8c6", 0.5);
    return null;
  } });
  cyl(bx, by, 9.6, 2, 4.2, C("#aeb8cc", 0.5));
  // フィラメントの光
  if (glow > 0.2) {
    const rays = [[-1, -1, 0.5], [1, 1, 0.5], [0, -1.2, 0.9], [-1.2, 0, 0.5], [1.2, -1, 0.6], [-1, 1.2, 0.5]];
    const L = 9.5 + glow * 3;
    for (const r of rays) {
      const l = Math.hypot(r[0], r[1], r[2]);
      seg(bx + r[0] / l * 9.8, by + r[1] / l * 9.8, bz + r[2] / l * 9.8, bx + r[0] / l * (L + 1.6), by + r[1] / l * (L + 1.6), bz + r[2] / l * (L + 1.6), 0.7, F("#ffe66a"));
    }
  }
  // 導線（赤と青）
  seg(-9, 9.6, 8, -9, 11.5, 3, 0.9, RED);
  seg(-9, 11.5, 3, 12, 11.5, 3, 0.9, RED);
  seg(12, 11.5, 3, 16, 7, 7, 0.9, RED);
  seg(-17, 4, 7, -21, 4, 3, 0.9, BLUW);
  seg(-21, 4, 3, -21, -9, 3, 0.9, BLUW);
  seg(-21, -9, 3, 14, -9, 3, 0.9, BLUW);
  seg(14, -9, 3, 14, -1, 4, 0.9, BLUW);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bulb_circuit_iso;
}
]);
