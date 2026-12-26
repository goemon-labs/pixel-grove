window.pixelBatch("5101-iso",[
function(){
const laryngoscope_iso = (() => {
  const N = 80, U = 1.25, OX = 20, OY = 65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let a = 0;
    if (f >= 24 && f < 30) a = (f - 23) / 6;
    else if (f >= 30 && f < 39) a = 1;
    else if (f === 39) a = 0.7;
    else if (f === 40) a = 0.25;
    else if (f === 41) a = -0.09;
    const lit = f < 24 || f >= 42;
    // 太い持ち手（溝入り）
    cyl([0, 0, 0], [0, 0, 4], 7.5, 7.5, "12345");
    cyl([0, 0, 4], [0, 0, 28], 6.2, 6.2, "12345", (x, y, z) => (Math.floor(z) % 4 === 0 ? "12223" : undefined));
    cyl([0, 0, 28], [0, 0, 33], 7.5, 7.5, "12345");
    box(-6, -6, 33, 7, 5, 40, "12345");
    ball([2, 6, 36.5], 2.4, "1234");
    // 平たく湾曲した刃
    const th = a * 0.92;
    const co = Math.cos(th), si = Math.sin(th);
    const R = (u, w, y) => [6 + u * co + w * si, y, 37 - u * si + w * co];
    const prof = [[0, 1], [8, 3], [16, 3], [23, 0.5], [29, -4], [33, -9]];
    for (let k = 0; k < prof.length - 1; k++) {
      const p = prof[k], q = prof[k + 1];
      const w0 = 5 - k * 0.5, w1 = 4.5 - k * 0.5;
      prism([R(p[0], p[1], -w0), R(q[0], q[1], -w1), R(q[0], q[1], w1), R(p[0], p[1], w0)],
        [-2.4 * si, 0, -2.4 * co], "12345");
      line(R(p[0], p[1] + 0.3, w0), R(q[0], q[1] + 0.3, w1), "5", 1.5);
      prism([R(p[0], p[1] - 2.4, -w0), R(q[0], q[1] - 2.4, -w1), R(q[0], q[1] - 5.4, -w1), R(p[0], p[1] - 5.4, -w0)],
        [0, 1.6, 0], "12234");
    }
    const tip = R(30, -2, 4);
    ball(tip, 2.8, lit ? "opq55" : "11233", null, 3);
    if (lit) {
      const r = (f >> 2) % 2;
      const s = proj(tip);
      for (const d of [[0.3, -1], [1, -0.55], [1, 0.25], [0.55, 1], [-0.35, 1]]) {
        const n = Math.hypot(d[0], d[1]);
        for (let k = 5; k <= 8 + r * 2; k++) fpix(s[0] + d[0] / n * k, s[1] + d[1] / n * k, k < 7 ? "q" : "p");
      }
    }
    if (f >= 41 && f < 45) spark([10, 4, 36], 4, "o", "p");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return laryngoscope_iso;
},
function(){
const ambu_bag_iso = (() => {
  const N = 80, U = 1.015, OX = 43, OY = 34;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 4;
    const sq = Math.max(0, Math.sin(t));
    const rx = 17 + 1.5 * sq, r = 13 - 4.5 * sq;
    // 尾部の接続口
    cyl([15, 0, 0], [22, 0, 0], 4.5, 4.5, "12345");
    cyl([22, 0, 0], [27, 0, 0], 3.2, 3.2, "xxyzz");
    // 卵形の袋
    ell([1, 0, 0], rx, r, r, "CDE45", (x, y, z) => {
      const u = (x - 1) / rx;
      if (Math.abs(u - 0.45) < 0.035 || Math.abs(u + 0.45) < 0.035) return "CCDEE";
      return undefined;
    });
    ell([-4, r * 0.35, r * 0.82], 4.5, 2, 1.4, "5", null, 3);
    dot([3, r * 0.6, r * 0.78], "5", 3);
    // 弁
    cyl([-21, 0, 0], [-14, 0, 0], 5.5, 5.5, "12345");
    cyl([-18, 0, 4], [-18, 0, 10], 3.2, 3.2, "xxyzz");
    cyl([-18, 0, -9], [-18, 0, 1], 4, 4.6, "12345");
    // 三角の口当て
    cyl([-18, 0, -19], [-18, 0, -8], 11, 4.2, "BCDE5");
    cyl([-18, 0, -22], [-18, 0, -19], 12.5, 12.5, "ABCDE");
    if (sq > 0.15) {
      const p = (f % 12) / 12;
      for (let k = 0; k < 3; k++) {
        const x = -24 + k * 7, z = -25 - p * 4 - (k === 1 ? 1 : 0);
        fline([x, 6, z], [x - 2 + k * 2, 8, z - 4], k === 1 ? "D" : "C");
        fdot([x + 1, 6, z], "E");
      }
      fline([-31, 1, -22 - p * 3], [-34, 1, -26 - p * 3], "D");
      fline([-6, 3, -22 - p * 3], [-2, 3, -26 - p * 3], "D");
    }
    if (sq > 0.6) {
      for (const k of [-7, 1, 9]) {
        fline([k, 0, r + 4], [k + (k - 1) * 0.15, 0, r + 8], "2");
        fline([k, r + 3, -5], [k, r + 6, -8], "2");
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ambu_bag_iso;
},
function(){
const insulin_pump_iso = (() => {
  const N = 80, U = 0.972, OX = 23, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const tb = bez([2, 0, 29], [14, -6, 46], [34, -18, 30], [27, -9, 5], 32);
    // 貼り付け部
    cyl([27, -8, 0], [27, -8, 2], 12, 12, "23455", (x, y, z) => {
      const d = Math.hypot(x - 27, y + 8);
      if (z > 1.5 && d < 9) return "rkllw";
      return undefined;
    });
    cyl([27, -8, 2], [27, -8, 5], 5.5, 4.5, "BCDE5");
    box(24, -12, 4, 30, -6, 7, "12345");
    tube(tb, 1.5, "DDEE5");
    for (let k = 0; k < 3; k++) {
      const s = ((f % 16) / 16 + k) / 3 * 32, i = Math.floor(s), u = s - i;
      const a = tb[i], b = tb[Math.min(32, i + 1)];
      ball([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], 2.2, "ABCDE", null, 3);
    }
    const on = f % 16 < 10;
    const bars = (f >> 3) % 4;
    // 本体
    box(-12, -5, 0, 12, 5, 30, "ABCD5", (x, y, z, face) => {
      if (face !== "l") return undefined;
      const u = x + 12;
      if (u >= 3 && u <= 21 && z >= 11 && z <= 27) {
        const dx = u - 8.5, dz = z - 17.5;
        const drop = (dx * dx + dz * dz <= 12) || (dz > 0 && dz < 7.5 && Math.abs(dx) <= (7.5 - dz) * 0.5);
        if (drop) return on ? (dx < -1 && dz < 0 ? "5" : "D") : "B";
        for (let k = 0; k < 4; k++) {
          if (u >= 15 && u <= 19 && z >= 13 + k * 3.2 && z < 15 + k * 3.2) return k <= bars ? "I" : "G";
        }
        return "V";
      }
      if (u >= 2 && u <= 22 && z >= 10 && z <= 28) return "1";
      return undefined;
    });
    box(-9, -3, 30, 3, 3, 33, "12345");
    for (let k = 0; k < 3; k++) {
      cyl([-7 + k * 7, 4, 5], [-7 + k * 7, 7, 5], 2.8, 2.8, k === 1 ? "mnopq" : "12345");
    }
    spark([10, 5, 29], f % 24 < 6 ? 2 : 1, "D", "5");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return insulin_pump_iso;
},
function(){
const blood_pack_iso = (() => {
  const N = 80, U = 0.831, OX = 43, OY = 57;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const th = 0.085 * Math.sin(ph);
    const sw = (p) => [p[0] + th * (52 - p[2]), p[1], p[2]];
    // 輸液管
    tube(bez(sw([0, 0, 0]), [th * 52, 0, -10], [20, 6, -12], [21, 6, 1], 26), 1.5, "bcdee");
    cyl([21, 6, 1], [21, 6, 7], 3, 3, "12345");
    // 四角い血液袋
    const out_ = [[-13, 19], [-10, 16], [10, 16], [13, 19], [13, 45], [10, 48], [-10, 48], [-13, 45]];
    const wave = (x) => 40 + 1.3 * Math.sin(x * 0.4 + ph * 3);
    prism(out_.map((q) => sw([q[0], -4, q[1]])), [0, 8, 0], "34455", (x, y, z) => {
      const u = x - th * (52 - z);
      if (y > 3.5 && u >= -8 && u <= 9 && z >= 21 && z <= 35) {
        if (u < -7 || u > 8 || z < 22 || z > 34) return "k";
        const dx = u + 3.5, dz = z - 27;
        if (dx * dx + dz * dz <= 7 || (dz > 0 && dz < 5.5 && Math.abs(dx) < (5.5 - dz) * 0.45)) return "c";
        if (u > 1 && u < 7 && (Math.floor(z) % 4 === 0)) return "2";
        return "w";
      }
      if (u > -12 && u < 12 && z < wave(u)) {
        if (z > wave(u) - 1.3) return "e";
        if (y > 3.5 && u > -11 && u < -9 && z > 20 && z < 38) return "e";
        return "abcde";
      }
      return undefined;
    });
    // つり輪
    box(th * 2 - 6, -2.5, 48, th * 2 + 6, 2.5, 52, "23455");
    const ring = [];
    for (let k = 0; k <= 16; k++) {
      const a = k / 16 * Math.PI * 2;
      ring.push([Math.cos(a) * 3.4, -Math.cos(a) * 1.2, 56 + Math.sin(a) * 3.6]);
    }
    tube(ring, 1.3, "12345");
    // 点滴の筒
    const c = sw([0, 0, 16]);
    cyl([c[0], 0, 13], [c[0], 0, 16.5], 3, 3, "12345");
    const cx = sw([0, 0, 8])[0];
    cyl([cx, 0, 1], [cx, 0, 13], 5, 5, "CDE45", (x, y, z) => (z < 5 ? "abcde" : (x - cx - y < -4 ? "5" : undefined)));
    cyl([cx, 0, -1], [cx, 0, 1], 3, 3, "12345");
    const d = f % 16;
    if (d < 10) {
      const z = 12 - Math.min(6, d * d * 0.08 + d * 0.1);
      ball([cx + 3.6, 3.6, z], 1.6, "bcdde", null, 6);
    } else {
      dot([cx + 1, 5, 6], "e", 8); dot([cx + 5, 2, 6], "e", 8);
    }
    spark([-22, 4, 42], 1 + ((f >> 3) % 2), "E", "5");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return blood_pack_iso;
},
function(){
const pelvis_bone_iso = (() => {
  const N = 80, U = 1.015, OX = 46, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bone = "rkllw";
    const Y = (x) => (Math.abs(x) - 8) * 0.34 - 2;
    const crest = [[6, 30], [10, 39], [17, 43], [24, 40], [27, 33]];
    // 仙骨と尾骨
    prism([[-9, -9, 36], [9, -9, 36], [6, -9, 22], [2, -9, 13], [-2, -9, 13], [-6, -9, 22]], [0, 5, 0], bone, (x, y, z) => {
      if (y > -4.5) {
        for (let k = 0; k < 4; k++) {
          const zz = 32 - k * 5, dx = 4.5 - k * 0.8;
          if (Math.hypot(Math.abs(x) - dx, z - zz) < 1.5) return "r";
        }
      }
      return undefined;
    });
    tube([[0, -6, 13], [0, -3, 9]], 2, bone, 1);
    box(-6, -9, 36, 6, -4, 39, bone);
    for (const s of [-1, 1]) {
      const P = (x, z, o) => [s * x, Y(x) + (o || 0), z];
      // 蝶の羽のような腸骨
      const wing = [[6, 30], [10, 39], [17, 43], [24, 40], [27, 33], [23, 25], [19, 19], [12, 16], [8, 21]];
      prism(wing.map((q) => P(q[0], q[1], -3)), [0, 3.5, 0], bone, (x, y, z) => {
        const u = Math.hypot((Math.abs(x) - 17) / 6.5, (z - 31) / 8);
        if (u < 1 && y > Y(x) - 0.8) return u < 0.65 ? "k" : "r";
        return undefined;
      });
      tube(crest.map((q) => P(q[0], q[1], -1)), 2.6, bone);
      tube([P(27, 33, -1), P(22, 24, 0), P(18, 16, 1)], 2.2, bone);
      // 恥骨と坐骨の輪
      tube([P(18, 14, 1), [s * 11, 6, 9], [s * 2, 9, 9]], 2.4, bone);
      tube([P(18, 14, 1), [s * 16, 3, 3], [s * 10, 6, 0], [s * 3, 9, 3], [s * 2, 9, 9]], 2.4, bone);
    }
    tube([[-2, 9, 9], [2, 9, 9]], 2.2, "DDEE5");
    const glow = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      const on = s > 0 ? glow < 0 : glow >= 0;
      const c = [s * 18, 4, 15];
      ball(c, 6, bone);
      ball([c[0], c[1] + 3.6, c[2] + 0.6], 3.4, on ? "opq55" : "rrkkk", null, 3);
      if (on) spark([c[0], c[1] + 6, c[2] + 2], 3 + (Math.abs(glow) > 0.7 ? 2 : 0), "p", "5");
    }
    // 輪郭を巡る光
    const half = [[0, 39], [6, 36], [10, 41], [17, 46], [25, 43], [30, 34], [26, 24], [25, 14], [18, 3], [11, -3], [3, 0], [0, 4]];
    const loop = half.map((q) => [q[0], q[1]]).concat(half.slice(1, -1).reverse().map((q) => [-q[0], q[1]]));
    const total = loop.length;
    for (let s = 0; s < 2; s++) {
      for (let k = 0; k < 4; k++) {
        const t = ((f / 48 + s / 2) * total - k * 0.3 + total) % total;
        const i = Math.floor(t), a = loop[i], b = loop[(i + 1) % total], u = t - i;
        const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u;
        const p = [x, Y(x) + 2, z];
        if (k === 0) spark(p, 2, "D", "5");
        else fdot(p, k < 3 ? "E" : "D");
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pelvis_bone_iso;
},
function(){
const mohawk_hair_iso = (() => {
  const N = 80, U = 0.771, OX = 37, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 肩と首
    box(-13, -9, -3, 13, 9, 4, "VWXYZ");
    cyl([0, 0, 2], [0, 0, 10], 7, 7, "sstuv");
    const C = [0, 0, 24];
    // 耳
    for (const s of [-1, 1]) ell([s * 17.5, 1, 23], 3.4, 4, 5.5, "sstuv");
    ell(C, 17, 15.5, 17, "sstuv", (x, y, z) => {
      const h = z - C[2];
      const fx = x * 0.9 - y * 0.44, fy = x * 0.44 + y * 0.9;
      if (fy > 5) {
        const ax = Math.abs(fx);
        if (Math.hypot((ax - 6.5) / 2.5, (h + 1) / 3.2) < 1) return (h > 0 && fx - Math.sign(fx) * 6.5 < 0) ? "5" : "V";
        if (ax > 2.5 && ax < 10.5 && Math.abs(h - (3 + (ax - 2.5) * 0.45)) < 1) return "M";
        if (Math.hypot((ax - 10.5) / 2.6, (h + 6) / 1.7) < 1) return "S";
        if (ax < 1.3 && h > -6.5 && h < -3.5) return "s";
        if (ax < 6 && h < -8 && h > -13 + ax * 0.4) return h > -9.6 ? "5" : "a";
      }
      // 刈り込み
      if ((h > 8.5 + (y < 0 ? y * 0.6 : 0) || (y < -9 && h > -5)) && Math.abs(x) > 4.5) {
        return ((Math.floor(x) + Math.floor(y) + Math.floor(z)) % 2) ? "s" : "t";
      }
      return undefined;
    });
    // 扇状の赤紫の髪（前後に並ぶ）
    const order = [6, 5, 4, 3, 2, 1, 0];
    for (const i of order) {
      const t = ((f - (6 - i) * 4 + 96) % 48);
      const hop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
      const a = (i - 3) * 0.33 - 0.42;
      const len = 19 - Math.abs(i - 3) * 0.7 + hop * 3.5;
      const sn = Math.sin(a), cs = Math.cos(a);
      const base = [-3, sn * 12, C[2] + cs * 13];
      const at = (u, w) => [-3, base[1] + sn * u + cs * w, base[2] + cs * u - sn * w];
      prism([at(-1, -4.5), at(len * 0.55, -3.6), at(len, hop * 2.5), at(len * 0.55, 3.6), at(-1, 4.5)], [6, 0, 0], "MNOPQ",
        (x, y, z) => {
          if (x > 2.5) {
            const u = (y - base[1]) * sn + (z - base[2]) * cs;
            const w = (y - base[1]) * cs - (z - base[2]) * sn;
            if (u > 4 && u < len - 4 && Math.abs(w + 0.8) < 0.8) return "P";
            if (w > 1.2) return "N";
            if (hop > 0.4 && u > len - 6) return "Q";
            return "O";
          }
          return undefined;
        });
      if (hop > 0.85) spark(at(len + 5, 3), 2, "Q", "5");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mohawk_hair_iso;
},
function(){
const yawn_mouth_iso = (() => {
  const N = 80, U = 1, OX = 37, OY = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let o = 1;
    if (f >= 14 && f < 22) o = 1 - (f - 13) / 9 * 0.85;
    else if (f >= 22 && f < 36) o = 0.15;
    else if (f >= 36) o = 0.15 + (f - 35) / 13 * 0.85;
    const RX = 19, RY = 19, RZ = 21;
    const W = (lx, ly, z) => [lx * 0.9 + ly * 0.44, ly * 0.9 - lx * 0.44, z];
    const rx = 5.5 + 4.5 * o, rz = 1.6 + 8.4 * o, cz = -1.5 - rz * 0.55;
    const surf = (x, z, out_) => W(x, RY * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (z / RZ) ** 2)) + (out_ || 0), z);
    for (const s of [-1, 1]) ell(W(s * 19.5, -1, -1), 4, 4, 6, "sstuv");
    ell([0, 0, 0], RX, RY, RZ, "stuvv", (wx, wy, z) => {
      const x = wx * 0.9 - wy * 0.44, y = wx * 0.44 + wy * 0.9;
      if (y > 0) {
        const nx = x / rx, nz = (z - cz) / rz, d = nx * nx + nz * nz;
        if (d < 1) {
          const edge = Math.sqrt(Math.max(0, 1 - nx * nx * 0.8));
          const gap = Math.round(x) % 4 === 0;
          if (z > cz + rz * edge - 1.5 - 2 * Math.min(1, o * 1.5)) return gap ? "3" : "5";
          if (o > 0.35 && z < cz - rz * edge + 2.4) return gap ? "3" : "4";
          if (o > 0.35) {
            if (Math.hypot(x / 1.8, (z - cz - rz * 0.38) / (rz * 0.25)) < 1) return "d";
            if (Math.hypot(x / (rx * 0.55), (z - cz - rz * 0.12) / (rz * 0.48)) < 1) return "V";
            if (Math.hypot(x / (rx * 0.75), (z - cz + rz * 0.62) / (rz * 0.42)) < 1) return Math.abs(x) < 0.8 ? "c" : "d";
          }
          return "a";
        }
        if (d < 1 + 3.2 / Math.min(rx, rz + 4)) return "R";
        if (Math.hypot((Math.abs(x) - 14) / 3.6, (z + 3) / 2.4) < 1) return "S";
      }
      if (z > 14.5 + (y < 0 ? y * 0.9 : 0) + Math.sin(x * 0.55) * 1.8) return "Kffgh";
      return undefined;
    });
    // 閉じた目と眉
    const lift = o > 0.6 ? 0 : 1;
    for (const s of [-1, 1]) {
      const eye = [[13, 7 - lift], [8.5, 4.8], [4, 7 - lift]].map((q) => surf(s * q[0], q[1], 0.6));
      line(eye[0], eye[1], "K", 3); line(eye[1], eye[2], "K", 3);
      tube([surf(s * 12, 11 + o * 1.5, 0), surf(s * 4.5, 10.5 + o * 2 - lift, 0.3)], 0.9, "f");
    }
    line(surf(-1.5, 2.5, 0.6), surf(0.5, 1.5, 0.6), "s", 3);
    line(surf(0.5, 1.5, 0.6), surf(2, 2.5, 0.6), "s", 3);
    // 目尻の涙
    if (o > 0.3) {
      for (const s of [-1, 1]) {
        const z = 4.5 - (f % 12) * 0.2;
        const p = surf(s * 15, z, 1.5);
        ball(p, 2.6, "BCDE5", null, 3);
        ball([p[0], p[1], p[2] + 2.6], 1.2, "DDEE5", null, 3);
      }
    }
    // 息の雲
    if (f >= 18 && f < 36) {
      const t = (f - 18) / 18;
      const x = 14 + t * 14, z = -11 + t * 20, r = 3.4 + Math.sin(t * Math.PI) * 2.2;
      ball(W(x, 20, z), r, "34455");
      ball(W(x + r * 0.9, 19, z + r * 0.5), r * 0.75, "34455");
      ball(W(x - r * 0.7, 20, z - r * 0.55), r * 0.6, "34455");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return yawn_mouth_iso;
},
function(){
const pinched_fingers_iso = (() => {
  const N = 80, U = 0.831, OX = 40, OY = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const s = Math.sin(f / 48 * Math.PI * 8);
    const dz = 3.5 * s;
    const skin = "sstuv";
    gap = 1.2;
    // 袖
    cyl([0, 0, -30], [0, 0, -20], 11, 10, "ABCD5");
    cyl([0, 0, -20 + dz * 0.4], [0, 0, -16 + dz * 0.4], 9.5, 9.5, "34455");
    // 手首と手のひら
    cyl([0, 0, -18 + dz * 0.4], [0, 0, -6 + dz], 6.5, 7.5, skin);
    ell([0, 0, -1 + dz], 11.5, 10, 9.5, skin);
    // 指先を一点に寄せる五本の指
    const apex = [0, 1, 30];
    const fingers = [[-9, -6, 3.4], [2, -11, 3.3], [11, -4, 3.3], [8, 8, 3.3], [-10, 8, 4]];
    fingers.forEach((q, i) => {
      const tip = [apex[0] + q[0] * 0.3, apex[1] + q[1] * 0.3, apex[2] - (i === 4 ? 7 : i === 0 ? 2 : 0) + dz];
      const pts = bez([q[0] * 0.7, q[1] * 0.7, -1 + dz], [q[0] * 1.8, q[1] * 1.8, 7 + dz], [q[0] * 1.55, q[1] * 1.55, 20 + dz], tip, 10);
      tube(pts, q[2], skin, 2.1);
      if (i >= 1) ell([tip[0] + q[0] * 0.14, tip[1] + q[1] * 0.14, tip[2] - 0.5], 1.7, 1.7, 2.6, "STTww", null, 3);
    });
    // 上下に振る動きの線
    const off = s > 0 ? -3 : 3;
    const big = Math.abs(s) > 0.4;
    for (const sd of [-1, 1]) {
      const p = [sd * 14, -sd * 14, 6 + off];
      fline(p, [sd * 16, -sd * 16, 0 + off], "2");
      fline([sd * 16, -sd * 16, 0 + off], [sd * 16, -sd * 16, -7 + off], "2");
      if (big) fline([sd * 19, -sd * 19, 9 + off], [sd * 20.5, -sd * 20.5, 2 + off], "3");
    }
    fline([-9, 9, 30 - dz], [-5, 5, 26 - dz], "o");
    fline([9, -9, 31 - dz], [5, -5, 27 - dz], "o");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pinched_fingers_iso;
},
function(){
const wimshurst_machine_iso = (() => {
  const N = 80, U = 0.861, OX = 40, OY = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const spin = f / 48 * Math.PI * 2;
    // 台と支柱
    box(-25, -11, 0, 25, 11, 5, "fghij");
    box(-3, -10, 5, 3, -7, 23, "fghij");
    box(-3, 7, 5, 3, 10, 23, "fghij");
    const disc = (cx, y, dir, ramp, foil) => {
      const cz = 23, R = 16;
      cyl([cx, y - 1, cz], [cx, y + 1, cz], R, R, ramp, (x, yy, z) => {
        const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
        if (d > R - 1.6) return dx - dz < 0 ? ramp[3] : ramp[0];
        const a = Math.atan2(dz, dx) + dir * spin * 0.5;
        const u = (a / (Math.PI / 4) % 1 + 1) % 1;
        if (d > R * 0.42 && d < R - 3 && u < 0.34) return foil[u < 0.14 ? 1 : 0];
        return dz - dx > R * 0.6 ? ramp[3] : ramp[2];
      }, 24);
    };
    disc(4, -4, -1, "AABCD", "no");
    disc(-2, 4, 1, "xxyzE", "34");
    cyl([-2, 4, 23], [-2, 9, 23], 4.5, 4.5, "mnopq");
    ball([-2, 10, 23], 2, "1234", null, 2);
    line([-10, 7, 32], [6, 7, 13], "p", 6);
    ball([-10, 7, 32], 1.6, "mnopq"); ball([6, 7, 13], 1.6, "mnopq");
    // 集電子と金属球
    for (const s of [-1, 1]) {
      tube([[s * 22, 0, 5], [s * 22, 0, 34], [s * 15, 0, 45]], 1.4, "12345");
      tube([[s * 22, 0, 23], [s * 17, 0, 23]], 1.2, "12345");
      ball([s * 14, 0, 46], 5.5, "12345");
      dot([s * 14 - 2, 2, 49], "5", 12);
    }
    if (f % 8 < 6) {
      const seed = f >> 1;
      const pts = [[-8, 0, 46]];
      for (let k = 1; k < 5; k++) {
        const j = ((seed * 7 + k * 13) % 9) - 4;
        pts.push([-8 + k * 3.2, -(-8 + k * 3.2), 46 + j * (k % 2 ? 1 : -1) * 0.8]);
        pts[k][1] = 0;
      }
      pts.push([8, 0, 46]);
      for (let k = 0; k < 5; k++) {
        const a = pts[k], b = pts[k + 1];
        fline([a[0], a[1], a[2] - 1.5], [b[0], b[1], b[2] - 1.5], "C");
        fline([a[0], a[1], a[2] + 1.5], [b[0], b[1], b[2] + 1.5], "C");
        fline(a, b, "E");
      }
      fline(pts[2], [pts[2][0] + 2, 0, pts[2][2] - 6], "D");
      spark([-8, 0, 46], 2, "D", "5");
      spark([8, 0, 46], 2, "D", "5");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return wimshurst_machine_iso;
},
function(){
const bell_jar_vacuum_iso = (() => {
  const N = 80, U = 0.767, OX = 37, OY = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  const out = new Uint32Array(img.data.buffer);
  const col = new Array(N * N), mat = new Array(N * N), top = new Array(N * N);
  const dep = new Float64Array(N * N);
  const ids = new Int32Array(N * N);
  const kind = new Uint8Array(N * N);
  let gid = 0, held = false, gap = 3.5;

  // 斜め2:1投影（x=右下, y=左下, z=上）
  const proj = (p) => [OX + U * (p[0] - p[1]), OY + U * ((p[0] + p[1]) / 2 - p[2])];
  const next = () => { if (!held) gid++; };
  function group(fn) { gid++; held = true; fn(); held = false; }
  function put(i, d, c, m, k) {
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; mat[i] = m; ids[i] = gid; kind[i] = k;
  }
  function shade(m, nx, ny, nz, curved) {
    if (m.length === 1) return m;
    const v = -0.15 * nx + 0.45 * ny + 0.88 * nz;
    if (curved && v > 0.965) return m[4];
    return v > 0.72 ? m[3] : v > 0.25 ? m[2] : v > -0.4 ? m[1] : m[0];
  }

  // 平面の多角形。tex(x,y,z) が色を返せば上書き、null なら穴
  function poly(pts, m, tex, bias) {
    next();
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-6) return;
    nx /= len; ny /= len; nz /= len;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const sum = nx + ny + nz;
    if (sum < 0.02) return;
    const sp = pts.map(proj);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const s of sp) {
      x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
    const q = pts[0], base = shade(m, nx, ny, nz, false);
    const k = nz > 0.8 ? 1 : 2;
    const xs = [];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.013;
      xs.length = 0;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        const a = sp[i], b = sp[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs.length === 2 && xs[0] > xs[1]) xs.reverse();
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const from = Math.max(x0, Math.ceil(xs[s] - 0.007)), to = Math.min(x1, Math.floor(xs[s + 1] - 0.007));
        for (let px = from; px <= to; px++) {
          const a = (px - OX) / U, b = (py - OY) / U;
          const t = (nx * (q[0] - a / 2) + ny * (q[1] + a / 2) + nz * (q[2] + b)) / sum;
          const d = 3 * t - b + (bias || 0);
          const i = py * N + px;
          if (d <= dep[i]) continue;
          let c = base;
          if (tex) {
            const r = tex(a / 2 + t, t - a / 2, t - b);
            if (r === null) continue;
            if (r !== undefined) c = r.length > 1 ? shade(r, nx, ny, nz, false) : r;
          }
          put(i, d, c, m, k);
        }
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, m, tex) {
    group(() => {
      poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "t")));
      poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, tex && ((x, y, z) => tex(x, y, z, "l")));
      poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, tex && ((x, y, z) => tex(x, y, z, "r")));
    });
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // 底面の多角形を e の向きに押し出した立体。tex の第4引数は 0=底 1=天 2=側面
  function prism(base, e, m, tex) {
    group(() => {
      const up = base.map((p) => add(p, e));
      poly(base, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      poly(up, m, tex && ((x, y, z) => tex(x, y, z, 1)));
      for (let i = 0; i < base.length; i++) {
        const j = (i + 1) % base.length;
        poly([base[i], base[j], up[j], up[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
    });
  }
  // 任意の軸の円柱・円すい台
  function cyl(p0, p1, r0, r1, m, tex, seg) {
    const n = seg || 18;
    let ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let ux = -ay, uy = ax, uz = 0;
    const l = Math.hypot(ux, uy);
    if (l < 1e-4) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const A = [], B = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const dx = ux * c + vx * s, dy = uy * c + vy * s, dz = uz * c + vz * s;
      A.push([p0[0] + dx * r0, p0[1] + dy * r0, p0[2] + dz * r0]);
      B.push([p1[0] + dx * r1, p1[1] + dy * r1, p1[2] + dz * r1]);
    }
    group(() => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly([A[i], A[j], B[j], B[i]], m, tex && ((x, y, z) => tex(x, y, z, 2)));
      }
      if (r0 > 0.2) poly(A, m, tex && ((x, y, z) => tex(x, y, z, 0)));
      if (r1 > 0.2) poly(B, m, tex && ((x, y, z) => tex(x, y, z, 1)));
    });
  }
  // 楕円体（視線との交点を解く）
  function ell(c, rx, ry, rz, m, tex, bias) {
    next();
    const s = proj(c);
    const hw = U * Math.hypot(rx, ry), hh = U * Math.sqrt((rx * rx + ry * ry) / 4 + rz * rz);
    const x0 = Math.max(0, Math.floor(s[0] - hw)), x1 = Math.min(N - 1, Math.ceil(s[0] + hw));
    const y0 = Math.max(0, Math.floor(s[1] - hh)), y1 = Math.min(N - 1, Math.ceil(s[1] + hh));
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const a = (px - OX) / U, b = (py - OY) / U;
        const ex = a / 2 - c[0], ey = -a / 2 - c[1], ez = -b - c[2];
        const B = ex * ix + ey * iy + ez * iz, C = ex * ex * ix + ey * ey * iy + ez * ez * iz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const t = (-B + Math.sqrt(D)) / A;
        const d = 3 * t - b + (bias || 0);
        const i = py * N + px;
        if (d <= dep[i]) continue;
        let nx = (ex + t) * ix, ny = (ey + t) * iy, nz = (ez + t) * iz;
        const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        let col2;
        if (tex) {
          const r = tex(a / 2 + t, t - a / 2, t - b);
          if (r === null) continue;
          if (r !== undefined) col2 = r.length > 1 ? shade(r, nx, ny, nz, true) : r;
        }
        put(i, d, col2 || shade(m, nx, ny, nz, true), m, 3);
      }
    }
  }
  const ball = (c, r, m, tex, bias) => ell(c, r, r, r, m, tex, bias);
  // 点列に沿う管
  function tube(pts, r0, m, r1) {
    group(() => {
      const end = r1 === undefined ? r0 : r1;
      const n = pts.length - 1;
      for (let k = 0; k < n; k++) {
        const a = pts[k], b = pts[k + 1];
        const ra = r0 + (end - r0) * k / n, rb = r0 + (end - r0) * (k + 1) / n;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(1, Math.ceil(L / Math.max(0.8, Math.min(ra, rb) * 0.6)));
        for (let s = k ? 1 : 0; s <= steps; s++) {
          const t = s / steps;
          ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ra + (rb - ra) * t, m);
        }
      }
    });
  }
  function bez(a, b, c, d, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      pts.push([0, 1, 2].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return pts;
  }
  // 画面座標の線（奥行き指定）
  function sline(a, b, da, db, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (x >= 0 && y >= 0 && x < N && y < N) put(y * N + x, da + (db - da) * k / n, c, c, 0);
    }
  }
  function line(a, b, c, bias) {
    next();
    const o = bias === undefined ? 0.8 : bias;
    sline(proj(a), proj(b), a[0] + a[1] + a[2] + o, b[0] + b[1] + b[2] + o, c);
  }
  function dot(p, c, bias) { line(p, p, c, bias); }
  // 輪郭をつけない光・風・しぶき
  function fpix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) top[y * N + x] = c;
  }
  function fline(a, b, c) {
    const s = proj(a), e = proj(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let k = 0; k <= n; k++) fpix(s[0] + (e[0] - s[0]) * k / n, s[1] + (e[1] - s[1]) * k / n, c);
  }
  function fdot(p, c) { const s = proj(p); fpix(s[0], s[1], c); }
  function spark(p, r, c, c2) {
    const s = proj(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (let k = 1; k <= r; k++) {
      const h = k === r ? c : c2 || c;
      fpix(x - k, y, h); fpix(x + k, y, h); fpix(x, y - k, h); fpix(x, y + k, h);
    }
    fpix(x, y, c2 || c);
  }

  function render(f) {
    col.fill(""); top.fill(""); dep.fill(-1e9); ids.fill(0); kind.fill(0);
    gid = 0; held = false;
    scene(f);
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = col[i];
        const near = [x > 0 ? i - 1 : i, x < N - 1 ? i + 1 : i, y > 0 ? i - N : i, y < N - 1 ? i + N : i];
        if (c) {
          if (kind[i]) {
            let edge = false;
            for (const j of near) {
              if (col[j] && kind[j] && ids[j] !== ids[i] && dep[j] - dep[i] > gap) edge = true;
            }
            const m = mat[i];
            if (edge) c = m.length > 1 ? m[0] : "K";
            else if (kind[i] === 1 && m.length > 4 && c === m[3] && y < N - 1 && kind[i + N] === 2 && ids[i + N] === ids[i]) c = m[4];
          }
        } else if (col[near[0]] || col[near[1]] || col[near[2]] || col[near[3]]) {
          c = "K";
        }
        if (top[i]) c = top[i];
        if (c) out[i] = RGB[c];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const k = 0.5 - 0.5 * Math.cos(ph + 1.9);
    const stroke = Math.sin(ph * 4);
    // 台とガラスの底
    box(-20, -20, -8, 20, 20, -2, "VWXYZ");
    cyl([0, 0, -2], [0, 0, 2], 19, 19, "12345");
    // 手前右のポンプ
    tube([[14, 12, -4], [24, 2, -4], [29, -8, -4]], 1.8, "VVWXY");
    cyl([29, -11, -8], [29, -11, 9], 4.5, 4.5, "abcde");
    cyl([29, -11, 9], [29, -11, 12], 5.5, 5.5, "12345");
    const hz = 21 - Math.round(4 * stroke);
    cyl([29, -11, 12], [29, -11, hz], 1.4, 1.4, "12345");
    box(27.5, -17, hz, 30.5, -5, hz + 3, "fghij");
    // 風船
    const r = 6 + 8.5 * k;
    const bz = 8 + r;
    cyl([0, 0, 2], [0, 0, 5], 4, 3, "fghij");
    line([0, 0, 5], [0, 0, bz - r - 2], "r");
    cyl([0, 0, bz - r - 4], [0, 0, bz - r], 2.6, 0.8, "abccd");
    ell([0, 0, bz], r, r, r * 1.1, "abcde");
    ell([-r * 0.2, r * 0.65, bz + r * 0.6], r * 0.2 + 0.5, r * 0.14 + 0.5, r * 0.24 + 0.5, "STTw5", null, 3);
    // ガラスの釣鐘（輪郭と反射だけ）
    const R = 18, Hc = 25, front = 80;
    const c = proj([0, 0, Hc]), b = proj([0, 0, 2]);
    const ea = U * R * 1.414, eb = U * R * 1.225, fb = U * R * 0.707;
    let prev = null;
    for (let i = 0; i <= 28; i++) {
      const a = Math.PI + i / 28 * Math.PI;
      const p = [c[0] + Math.cos(a) * ea, c[1] + Math.sin(a) * eb];
      if (prev) sline(prev, p, front, front, i < 14 ? "E" : "D");
      prev = p;
    }
    sline([c[0] - ea, c[1]], [b[0] - ea, b[1]], front, front, "D");
    sline([c[0] + ea, c[1]], [b[0] + ea, b[1]], front, front, "C");
    prev = null;
    for (let i = 0; i <= 28; i++) {
      const a = i / 28 * Math.PI;
      const p = [b[0] + Math.cos(a) * ea, b[1] + Math.sin(a) * fb];
      if (prev) sline(prev, p, front, front, "E");
      prev = p;
    }
    ball([0, 0, 49], 3.6, "BCDE5", null, 30);
    for (let t = 0; t <= 14; t++) {
      const a = 3.55 + t / 18;
      fpix(c[0] + Math.cos(a) * (ea - 3), c[1] + Math.sin(a) * (eb - 3), "5");
    }
    for (let t = 0; t < 12; t++) fpix(c[0] - ea + 3, c[1] + 2 + t, t === 3 ? "E" : "5");
    for (let t = 0; t < 8; t++) fpix(c[0] + ea - 4, c[1] + 6 + t, "E");
    if (Math.cos(ph * 4) > 0) {
      const p = (f % 6) / 6;
      fdot([6 + p * 7, 5 + p * 6, 4], "D"); fdot([9 + p * 7, 4 + p * 6, 6], "E");
      fdot([-4 + p * 8, 8 + p * 3, 4], "D");
    }
    if (k > 0.85) {
      for (const s of [-1, 1]) {
        fpix(c[0] + s * (ea + 3), c[1] - 6, "o"); fpix(c[0] + s * (ea + 5), c[1] - 8, "o");
        fpix(c[0] + s * (ea + 3), c[1] + 4, "o"); fpix(c[0] + s * (ea + 5), c[1] + 4, "o");
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bell_jar_vacuum_iso;
}
]);
