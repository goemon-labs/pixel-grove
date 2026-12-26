window.pixelBatch("5111-iso",[
function(){
const bernoulli_ball_iso = (() => {
  const N = 80, U = 0.784, OX = 40, OY = 60;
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
    const m = 4.5 * Math.sin(ph), bz = 46 + 2.5 * Math.sin(ph * 3);
    const bx = m, by = -m;
    // 送風機の箱と上向きの送風口
    box(-16, -16, 0, 16, 16, 10, "VWXYZ", (x, y, z, face) => {
      if (face === "l" && x > -10 && x < 6 && z > 2.5 && z < 8) return Math.floor(z) % 2 ? "V" : undefined;
      return undefined;
    });
    ball([9, 17, 5], 2, f % 24 < 18 ? "FGHIJ" : "FFFGG", null, 2);
    cyl([0, 0, 10], [0, 0, 22], 13, 8, "ABCDE");
    cyl([0, 0, 22], [0, 0, 25], 9.5, 9.5, "12345", (x, y, z) => {
      if (z > 24.5 && Math.hypot(x, y) < 7) return Math.abs(x - y) < 1 ? "1" : "V";
      return undefined;
    });
    // 風の筋（球を包んで上へ流れる）
    for (const s of [-1, 1]) {
      for (let lane = 0; lane < 2; lane++) {
        for (let z = 28; z <= 68 - lane * 6; z += 0.8) {
          const near = Math.max(0, 1 - Math.abs(z - bz) / 18);
          const off = s * (4 + lane * 3.5 + near * (9 + lane) + Math.max(0, z - 56) * 0.3);
          const x = bx * near + off, y = by * near - off;
          const u = ((-z + f * 2 + lane * 6) % 16 + 16) % 16;
          if (u > 6) {
            fdot([x, y, z], u > 13 ? "E" : lane ? "C" : "D");
            if (!lane && u > 10) fdot([x + s * 0.7, y - s * 0.7, z], "C");
          }
        }
      }
    }
    for (const dx of [-3, 3]) {
      for (let z = 27; z < bz - 13; z++) {
        if ((((-z + f * 2 + dx) % 8) + 8) % 8 < 4) fdot([dx + bx * (z - 27) / 20, -dx + by * (z - 27) / 20, z], "D");
      }
    }
    // 黄色い球
    const a = ph * 2;
    ball([bx, by, bz], 11, "mnopq", (x, y, z) => {
      const dx = (x - bx - (y - by)) * 0.707, dz = z - bz, dy = (x - bx + y - by) * 0.707;
      const v = dz * Math.cos(a) - dx * Math.sin(a) + dy * 0.35;
      return Math.abs(v) < 1.2 ? "mmnop" : undefined;
    });
    ell([bx - 1, by + 6.5, bz + 7], 2.6, 2.6, 2, "5", null, 4);
    spark([-22, 8, 52 + Math.round(2 * Math.sin(ph * 2))], f % 16 < 8 ? 2 : 1, "p", "5");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bernoulli_ball_iso;
},
function(){
const micropipette_iso = (() => {
  const N = 80, U = 0.596, OX = 33, OY = 56;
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
    const t = f % 48;
    const press = t < 6 ? t / 6 : t < 26 ? 1 : t < 34 ? 1 - (t - 26) / 8 : 0;
    const pz = 5 * press;
    // 色つきの小管と台
    const vial = (x, y, m, fill) => {
      cyl([x, y, 0], [x, y, 6], 3, 6.5, m, (px, py, z) => (fill > z ? m : undefined), 14);
      cyl([x, y, 6], [x, y, 15], 6.5, 6.5, "BCDE5", (px, py, z) => (z < fill ? m : (px - x - (py - y) < -6 ? "5" : "E")), 14);
      cyl([x, y, 15], [x, y, 17], 7.5, 7.5, "23455", (px, py, z) => (z > 16.5 && Math.hypot(px - x, py - y) < 5.5 ? "C" : undefined), 14);
    };
    vial(17, -10, "FGHIJ", 10);
    vial(27, 5, "ABCDE", 12);
    box(6, -20, -3, 37, 14, 1, "12345");
    vial(-4, 8, "MNOPQ", t >= 22 && t <= 40 ? 11 : 7);
    box(-14, -1, -3, 5, 18, 1, "12345");
    // 傾けた本体
    const tip = [-4, 8, 22], dir = [-0.14, -0.5, 0.854];
    const at = (u, o) => [tip[0] + dir[0] * u, tip[1] + dir[1] * u - (o || 0) * 0, tip[2] + dir[2] * u];
    cyl(at(0), at(13), 1, 3.6, "mnopq");
    if (press < 0.5 || t < 8) cyl(at(1), at(7), 1.2, 2.4, "NOPPQ");
    cyl(at(13), at(19), 3.4, 3.4, "12345");
    cyl(at(19), at(33), 4.6, 5.8, "34455");
    cyl(at(33), at(39), 6.2, 6.2, "ABCDE");
    const p = at(26);
    box(p[0] - 3.5, p[1] + 3, p[2] - 3, p[0] + 3.5, p[1] + 6, p[2] + 3, "VWXYZ", (x, y, z, face) => {
      if (face === "l" && Math.abs(x - p[0]) < 2.5 && (Math.abs(z - p[2] - 1) < 0.8 || Math.abs(z - p[2] + 1.5) < 0.8)) return "I";
      return undefined;
    });
    tube([at(35), [at(35)[0] + 8, at(35)[1], at(35)[2]], [at(28)[0] + 9, at(28)[1], at(28)[2]]], 2, "ABCDE");
    cyl(at(39), at(44 - pz), 2.4, 2.4, "12345");
    cyl(at(44 - pz), at(47 - pz), 5, 5, "BCDE5");
    // 親指
    const knob = at(48 - pz);
    tube([[knob[0] - 1, knob[1], knob[2] + 2], [knob[0] + 8, knob[1] - 2, knob[2] + 2], [knob[0] + 13, knob[1] - 3, knob[2] - 8], [knob[0] + 11, knob[1] - 2, knob[2] - 20]], 3.8, "sstuv", 5);
    ell([knob[0] - 2, knob[1] + 2.5, knob[2] + 4], 2.6, 2.2, 1.6, "STTww", null, 3);
    // 落ちる雫
    if (t >= 8 && t < 22) {
      const z = 21 - Math.min(14, (t - 8) * (t - 8) * 0.11);
      ball([tip[0], tip[1] + 1, z], 2.6, "MOPQ5", null, 12);
      dot([tip[0], tip[1] + 1, z + 3.4], "P", 16);
    }
    if (t >= 22 && t < 28) spark([-4, 8, 18], 3, "Q", "5");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return micropipette_iso;
},
function(){
const diatom_iso = (() => {
  const N = 80, U = 0.812, OX = 40, OY = 43;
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
    const rot = f / 48 * Math.PI / 3;
    const sweep = ph * 2;
    // 顕微鏡の円い視野
    cyl([0, 0, -6], [0, 0, 0], 29, 29, "VWXYZ", (x, y, z) => {
      if (z > -0.5) {
        const d = Math.hypot(x, y);
        if (d > 27) return "3";
        if (d > 24.5) return "W";
        return Math.hypot(x + 3, y + 3) < 20 ? "x" : "A";
      }
      return undefined;
    }, 40);
    // ガラス質の殻（円い箱形）
    const bob = 1.2 * Math.sin(ph);
    const z0 = 6 + bob, z1 = 13 + bob, R = 20;
    cyl([0, 0, z0], [0, 0, z1], R, R, "xyzE5", (x, y, z) => {
      const d = Math.hypot(x, y);
      const a = Math.atan2(y, x) - rot;
      const glint = Math.cos(Math.atan2(y, x) - sweep) > 0.82;
      if (z < z1 - 0.4) {
        if (z > z1 - 2) return glint ? "5" : "E";
        const u = ((a / (Math.PI / 18)) % 1 + 1) % 1;
        if (u < 0.35 && z > z0 + 1.5 && z < z1 - 3) return "x";
        return undefined;
      }
      const sec = Math.PI / 6;
      const u = ((a / sec) % 1 + 1) % 1;
      if (d > R - 2.2) return glint ? "5" : "z";
      if (d > 15.5) return u < 0.5 ? (glint ? "J" : "I") : "G";
      if (d > 13.8) return glint ? "5" : "J";
      if (d > 7) {
        if (u < 0.14 || u > 0.86) return glint ? "5" : "q";
        const ring = Math.floor((d - 7) / 3.2);
        if ((d - 7) % 3.2 < 1.7 && Math.abs(u - 0.5) < (ring === 0 ? 0.17 : 0.23)) return glint ? "z" : "x";
        return glint ? "J" : "H";
      }
      if (d > 5.6) return glint ? "5" : "q";
      const v = ((a / (Math.PI / 3)) % 1 + 1) % 1;
      return d < 5.6 * Math.sin(v * Math.PI) ? (d < 2.2 ? "o" : "p") : "H";
    }, 36);
    // 舟形の小さな仲間
    const z = 8 + Math.sin(ph) * 2.5;
    ell([28, -2, z], 3.6, 10, 2.8, "xyzE5", (x, y) => {
      if (Math.abs(x - 28) < 0.6) return "5";
      return Math.floor(y) % 3 === 0 ? "x" : undefined;
    });
    for (let k = 0; k <= 16; k++) {
      const a = 3.0 + k / 14;
      fdot([Math.cos(a) * 25.8, Math.sin(a) * 25.8, 0], "D");
    }
    fdot([-18, 14 + Math.sin(ph) * 2, 4], "z"); fdot([14, -20 + Math.cos(ph) * 2, 4], "z");
    fdot([8, 22, 2], "D");
    spark([-14, -4, 22], f % 24 < 10 ? 3 : 1, "E", "5");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return diatom_iso;
},
function(){
const limbo_dance_iso = (() => {
  const N = 80, U = 0.831, OX = 41, OY = 56;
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
    const dip = 1.5 + 1.5 * Math.sin(ph * 2);
    const bar = 35 - dip;
    // 支柱
    for (const x of [-25, 25]) {
      box(x - 4.5, -4.5, -3, x + 4.5, 4.5, 1, "fghij");
      cyl([x, 0, 1], [x, 0, 40], 2.6, 2.6, "klwww", (px, py, z) => (Math.floor(z / 4.5) % 2 ? "abcde" : undefined));
      ball([x, 0, 43], 3.8, "mnopq");
    }
    // 反り返ってくぐる人
    const my = 3 * Math.sin(ph);
    const b = Math.abs(Math.sin(ph * 4));
    const P = (x, y, z) => [x, y + my, z];
    const head = P(0, -13, 20);
    tube([P(-6, -3, 17), P(-13, -8, 9), P(-13, -9, 3 + b * 2)], 2.2, "sstuv", 1.8);
    ball([head[0], head[1] - 2, head[2] - 1], 6.6, "Kffgh");
    ball(head, 6, "sstuv", (x, y, z) => {
      if (z - head[2] < -0.5 && y - head[1] < 1) return "Kffgh";
      if (z - head[2] > 2.5 && x - head[0] > 1.5 && x - head[0] < 4) return "K";
      if (Math.hypot(x - head[0] - 4, y - head[1] - 1, z - head[2] - 2) < 1.8) return "a";
      return undefined;
    });
    tube([P(0, -4, 18), P(0, 5, 14)], 5.6, "ABCDD", 4.8);
    tube([P(0, 5, 14), P(0, 8, 13)], 4.8, "mnopq");
    tube([P(-4, 8, 13), P(-7, 15, 17 + b), P(-7, 17, 2)], 3, "sstuv", 2.2);
    box(-10.5, 16 + my, -3, -4, 23 + my, 1, "abcde");
    tube([P(4, 8, 13), P(7, 14, 18 - b), P(8, 15, 2 + (1 - b))], 3, "sstuv", 2.2);
    box(5, 14 + my, -3 + (1 - b), 11.5, 21 + my, 1 + (1 - b), "abcde");
    tube([P(5, -4, 19), P(13, -3, 22), P(16, 3, 26 - b * 2)], 2, "sstuv", 1.6);
    // 横棒と花飾り
    tube([[-25, 0, bar], [0, 0, bar - 1], [25, 0, bar]], 1.7, "ghijj");
    const flowers = [[-17, "bcde5"], [-8.5, "NOPQQ"], [1, "mnopq"], [10, "BCDE5"], [18, "NOPQQ"]];
    flowers.forEach(([x, c], i) => {
      const sw = 1.3 * Math.sin(ph * 3 + i);
      const z = bar - 6 - (i % 2);
      line([x, 1, bar - 1], [x + sw, 2, z], "G", 4);
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2 + sw * 0.25;
        ball([x + sw + Math.cos(a) * 1.6, 2 - Math.cos(a) * 1.6, z + Math.sin(a) * 2.2], 1.4, c, null, 3);
      }
      ball([x + sw, 3, z], 1.2, "nopqq", null, 5);
    });
    fline([-2, -20 + my, 2], [-2, -25 + my, 2], "3");
    fline([3, -22 + my, 6], [3, -26 + my, 6], "3");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return limbo_dance_iso;
},
function(){
const three_legged_race_iso = (() => {
  const N = 80, U = 0.959, OX = 39, OY = 61;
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
    const ph = f / 48 * Math.PI * 8;
    const s = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 2;
    const skin = "sstuv";
    // 脚（外脚どうし・内脚どうしで交互に踏み出す）
    const leg = (x, fx0, phase) => {
      const fwd = phase * 7, lift = Math.max(0, phase) * 4;
      tube([[x, 0, 14 + bob], [fx0, fwd * 0.6 + 2, 8 + lift * 0.6], [fx0, fwd, 1.5 + lift]], 2.7, skin, 2.2);
      box(fx0 - 3, fwd - 2.5, -2 + lift, fx0 + 3, fwd + 6, 2 + lift, "VWXYZ");
    };
    leg(-13, -14, s);
    leg(13, 14, s);
    leg(-5, -3.2, -s);
    leg(5, 3.2, -s);
    // 結んだ赤い鉢巻
    const bz = 5 + Math.max(0, -s) * 3, by = -s * 5;
    box(-7, by - 3.5, bz, 7, by + 3.5, bz + 3.5, "abcde");
    ball([0, by + 4.5, bz + 1.5], 2, "bcdee", null, 2);
    tube([[0, by + 5, bz + 1], [-2 - (f % 8 < 4 ? 1 : 0), by + 8, bz - 3]], 0.9, "bcdee");
    tube([[0, by + 5, bz + 1], [2, by + 8, bz - 3]], 0.9, "bcdee");
    const kid = (cx, shirt, hair, side) => {
      box(cx - 6.5, -4, 13 + bob, cx + 6.5, 4, 18 + bob, "AABCD");
      box(cx - 6, -4.5, 18 + bob, cx + 6, 4.5, 29 + bob, shirt, (x, y, z, face) => {
        if (face === "l" && Math.abs(x - cx) < 3.5 && z - bob > 20 && z - bob < 26) return Math.abs(x - cx) < 1 ? shirt[0] : "5";
        return undefined;
      });
      const sw = s * 5 * side;
      tube([[cx + side * 6, 0, 27 + bob], [cx + side * 11, 0, 22 + bob]], 2.4, shirt);
      tube([[cx + side * 11, 0, 22 + bob], [cx + side * 12, 4 + sw * 0.6, 25 + bob + sw * 0.5]], 2, skin);
      const h = [cx, 0, 39 + bob];
      ball(h, 9.5, skin, (x, y, z) => {
        const dx = (x - cx) * 0.9 - y * 0.44, fy = (x - cx) * 0.44 + y * 0.9, dz = z - h[2];
        if (dz > 2.2 && dz < 5) return dz > 4 ? "e" : "abcde";
        if (dz >= 5 || fy < -2 - dz) return hair;
        if (fy > 3) {
          if (Math.abs(Math.abs(dx) - 3.4) < 1.2 && Math.abs(dz + 0.6) < 1.7) return (dz > 0 && dx - Math.sign(dx) * 3.4 < 0) ? "5" : "V";
          if (Math.abs(dx) < 2.4 && dz < -3.5 && dz > -6.5) return "a";
          if (Math.abs(Math.abs(dx) - 6) < 1.3 && Math.abs(dz + 3.5) < 1) return "S";
        }
        return undefined;
      });
    };
    kid(-9, "ABCDE", "Kffgh", -1);
    kid(9, "FGHIJ", "VVWXY", 1);
    // 肩を組む腕
    tube([[-5, -5, 27 + bob], [0, -6, 28 + bob], [6, -5, 27 + bob]], 2.2, "ABCDD");
    ball([12, -3, 28 + bob], 2.4, skin, null, 2);
    // 土煙
    const p = (f % 6) / 6;
    for (const sd of [-1, 1]) {
      const x = sd * (10 + p * 4), y = -12 - p * 4;
      ball([x, y, 1 + p * 4], 3.8 - p * 1.6, "rkllw");
      ball([x + sd * 5, y + 3, p * 2], 2.4 - p, "rkllw");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return three_legged_race_iso;
},
function(){
const checkers_board_iso = (() => {
  const N = 80, U = 0.566, OX = 40, OY = 38;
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
    const t = (f + 14) % 48;
    const C = 9, H = C * 3;
    const P = (i, j) => [(i - 2.5) * C, (j - 2.5) * C];
    // 厚みのある市松の盤
    box(-H - 3, -H - 3, -7, H + 3, H + 3, 0, "fghij", (x, y, z, face) => {
      if (face === "t" && Math.abs(x) < H && Math.abs(y) < H) {
        const i = Math.floor((x + H) / C), j = Math.floor((y + H) / C);
        return (i + j) % 2 ? "g" : "l";
      }
      return undefined;
    });
    const piece = (x, y, z, ramp, crown) => {
      cyl([x, y, z], [x, y, z + 3.4], 4, 4, ramp, (px, py, pz) => {
        const d = Math.hypot(px - x, py - y);
        if (pz > z + 2.8 && d > 1.8 && d < 2.9) return ramp[1];
        return undefined;
      }, 14);
      if (crown) {
        cyl([x, y, z + 3.8], [x, y, z + 7], 3.4, 3.6, "mnopq", undefined, 12);
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * Math.PI * 2 + 0.3;
          cyl([x + Math.cos(a) * 3.1, y + Math.sin(a) * 3.1, z + 6], [x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6, z + 12], 1.7, 0.2, "mnopq", undefined, 6);
        }
        dot([x + 2.5, y + 2.5, z + 5.4], "d", 5);
      }
    };
    const black = "VWXYZ", red = "abcde";
    const at = (i, j, ramp) => { const p = P(i, j); piece(p[0], p[1], 0, ramp); };
    at(1, 0, black); at(3, 0, black); at(5, 0, black); at(0, 1, black); at(4, 1, black);
    at(0, 5, red); at(2, 5, red); at(4, 5, red); at(5, 4, red);
    const mid = P(2, 3);
    if (t < 20 || t >= 42) piece(mid[0], mid[1], 0, black);
    // 斜めに跳び越える駒
    const a = P(1, 4), b = P(3, 2);
    let k = 0, crown = false;
    if (t >= 8 && t < 20) k = (t - 8) / 12;
    else if (t >= 20 && t < 42) { k = 1; crown = true; }
    const pos = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, Math.sin(q * Math.PI) * 17];
    const p = pos(k);
    if (k > 0 && k < 1) {
      for (let j = 1; j <= 5; j++) {
        const q = k - j * 0.09;
        if (q > 0) { const s = pos(q); fdot([s[0], s[1], s[2] + 2], "e"); }
      }
    }
    piece(p[0], p[1], p[2], red, crown);
    if (crown) {
      const r = (t >> 2) % 2;
      spark([b[0] - 6, b[1] + 6, 10], 2 + r, "o", "5");
      spark([b[0] + 6, b[1] - 6, 8], 3 - r, "o", "5");
      spark([b[0], b[1], 17], 1 + r, "p", "5");
    }
    if (t >= 20 && t < 27) {
      const d = (t - 19) * 1.3;
      for (const q of [[-1, 0], [1, 0], [0, -1], [0, 1]]) spark([mid[0] + q[0] * d, mid[1] + q[1] * d, 3], 1, "3", "5");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return checkers_board_iso;
},
function(){
const smartball_iso = (() => {
  const N = 80, U = 0.694, OX = 38, OY = 51;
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
    const W = 18, L = 26;
    const H = (y) => 10 + (L - y) * 0.27;
    const at = (x, y, o) => [x, y, H(y) + (o || 0)];
    // 脚
    for (const x of [-W, W - 4]) {
      box(x, L - 5, -4, x + 4, L - 1, H(L - 1) - 2, "fghij");
      box(x, -L + 1, -4, x + 4, -L + 5, H(-L + 5) - 2, "fghij");
    }
    const holes = [[-10, 14], [1, 18], [11, 13]];
    const hit = f % 16 >= 11;
    const active = Math.floor(f / 16) % 3;
    // 緩い斜面の盤と外枠
    const side = (x) => [[x, -L, H(-L) - 5], [x, L, H(L) - 5], [x, L, H(L)], [x, -L, H(-L)]];
    prism(side(-W), [2 * W, 0, 0], "fghij");
    poly([at(-W, -L, 0.1), at(W, -L, 0.1), at(W, L, 0.1), at(-W, L, 0.1)], "FGHII", (x, y) => {
      for (let i = 0; i < 3; i++) {
        const d = Math.hypot(x - holes[i][0], y - holes[i][1]);
        if (d < 2.7) return "V";
        if (d < 4.6) return hit && i === active ? "p" : "n";
      }
      return (((Math.floor(x + y * 2)) % 11) + 11) % 11 < 1 ? "I" : "H";
    });
    for (const x of [-W - 2, W]) {
      prism([at(x, -L, -3), at(x, L, -3), at(x, L, 3), at(x, -L, 3)], [2, 0, 0], "ghijj");
    }
    prism([at(-W, L, -3), at(W, L, -3), at(W, L, 2), at(-W, L, 2)], [0, 2, 0], "ghijj");
    // 奥の飾り灯の板
    box(-W - 2, -L - 4, H(-L) - 5, W + 2, -L, H(-L) + 10, "fghij");
    for (let k = 0; k < 5; k++) {
      ball([-12 + k * 6, -L + 0.5, H(-L) + 5], 2.3, hit || (k + (f >> 2)) % 3 === 0 ? "opq55" : "mmmnn", null, 2);
    }
    // 打ち出しの仕切り
    line(at(12, -12, 1.5), at(12, 24, 1.5), "3", 3);
    // 釘
    const pins = [[-12, -16], [-4, -18], [4, -16], [-8, -9], [1, -10], [8, -8], [-13, -1], [-4, -2], [5, -1], [-9, 6], [0, 7], [8, 5], [-14, 9], [-4, 12]];
    for (const p of pins) {
      line(at(p[0], p[1]), at(p[0], p[1], 2.5), "2", 2);
      dot(at(p[0], p[1], 3), "5", 3);
    }
    // 転がる大玉
    const paths = [
      [[3, -20], [-4, -13], [-1, -5], [-10, 1], [-7, 8], [-10, 14]],
      [[-9, -20], [-3, -12], [-7, -4], [2, 2], [-1, 10], [1, 18]],
      [[-3, -20], [7, -12], [1, -4], [9, 0], [13, 7], [11, 13]]
    ];
    const roll = (p, t) => {
      const n = p.length - 1, q = Math.min(n - 0.001, t * n), i = Math.floor(q), u = q - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u;
      const y = p[i][1] + (p[i + 1][1] - p[i][1]) * u;
      const r = t > 0.9 ? 3.4 - (t - 0.9) * 16 : 3.4;
      ball(at(x, y, r * 0.9 + Math.sin(u * Math.PI)), r, "23455", null, 1);
    };
    const local = f % 16;
    if (local < 13) roll(paths[active], local / 12.5);
    roll(paths[(active + 1) % 3], 0.1 + local / 80);
    if (hit) {
      const h = holes[active];
      spark(at(h[0], h[1], 7), 3, "p", "5");
      spark(at(h[0] - 5, h[1] + 4, 4), 1, "p", "5");
      spark(at(h[0] + 5, h[1] - 4, 4), 1, "p", "5");
    }
    // 打ち出し棒
    const pull = f % 16 < 4 ? 3 : 0;
    cyl(at(15, L + 2 + pull, 0), at(15, L + 6 + pull, -1), 2.2, 2.2, "12345");
    ball(at(15, L + 7 + pull, -1), 3, "abcde");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return smartball_iso;
},
function(){
const deep_fryer_iso = (() => {
  const N = 80, U = 0.863, OX = 40, OY = 56;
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
    const t = (f + 20) % 48;
    let up = 0;
    if (t >= 10 && t < 18) up = (t - 10) / 8;
    else if (t >= 18 && t < 40) up = 1;
    else if (t >= 40) up = 1 - (t - 40) / 8;
    const lift = 19 * up;
    // 銀の角槽
    for (const x of [-20, 16]) for (const y of [-15, 11]) box(x, y, -3, x + 4, y + 4, 0, "VWXYZ");
    box(-22, -17, 0, 22, 17, 18, "12345", (x, y, z, face) => {
      if (face === "l" && x > -18 && x < 18 && z > 3 && z < 14) return x < -16 || x > 16 || z > 12.5 ? "V" : "VWXXY";
      if (face === "t" && Math.abs(x) < 19 && Math.abs(y) < 14) return Math.hypot(x + 9, y - 5) < 4 ? "q" : (x - y > 14 ? "o" : "p");
      return undefined;
    });
    cyl([-9, 17, 8.5], [-9, 20, 8.5], 4, 4, "abcde");
    line([-9, 20.5, 9], [-9, 20.5, 12], "5", 3);
    ball([4, 17.5, 8.5], 1.8, f % 16 < 8 ? "bcdee" : "aaabb", null, 2);
    ball([11, 17.5, 8.5], 1.8, "FGHIJ", null, 2);
    // 泡
    for (let k = 0; k < 11; k++) {
      const ph = (f * 3 + k * 17) % 24;
      const x = -15 + (k * 13) % 31, y = -10 + (k * 7) % 21;
      if (ph < 16) {
        ball([x, y, 18.3], 0.8 + ph / 12, "nopqq", null, 1);
      }
    }
    // 網かごと具
    const z0 = 13 + lift, z1 = 23 + lift;
    const edge = (a, b, c) => line(a, b, c, 1);
    const X = 13, Yb = 10;
    const bz = Math.max(z0, 18.5);
    edge([-X, -Yb, bz], [X, -Yb, bz], "2"); edge([-X, -Yb, bz], [-X, Yb, bz], "2");
    for (let k = -2; k <= 2; k++) edge([k * 5, -Yb, bz], [k * 5, -Yb, z1], "2");
    for (let k = -1; k <= 1; k++) edge([-X, k * 5, bz], [-X, k * 5, z1], "2");
    const food = [[-6, -3, 5.5], [3, -4, 5], [8, 2, 4.5], [-2, 4, 5.5]];
    for (const q of food) {
      if (z0 + 4 < 17) continue;
      ell([q[0], q[1], z0 + 5], q[2], q[2] * 0.85, q[2] * 0.75, "ghijp", (x, y, z) => ((Math.floor(x * 0.9) * 3 + Math.floor(y * 0.9) + Math.floor(z)) % 7 === 0 ? "p" : undefined));
    }
    for (let k = -2; k <= 2; k++) edge([k * 5, Yb, bz], [k * 5, Yb, z1], "3");
    for (let k = -1; k <= 2; k++) edge([X, k * 5, bz], [X, k * 5, z1], "3");
    edge([-X, Yb, bz], [X, Yb, bz], "3"); edge([X, -Yb, bz], [X, Yb, bz], "3");
    const rim = [[-X, -Yb], [X, -Yb], [X, Yb], [-X, Yb], [-X, -Yb]];
    for (let i = 0; i < 4; i++) tube([[rim[i][0], rim[i][1], z1], [rim[i + 1][0], rim[i + 1][1], z1]], 0.9, "23455");
    tube([[X, 0, z1], [X + 6, 0, z1 + 3]], 0.9, "12345");
    tube([[X + 6, 0, z1 + 3], [X + 16, 0, z1 + 3]], 2.2, "VWXYZ");
    // 油のしずくと湯気
    if (up > 0.5) {
      const d = f % 8;
      fdot([-6, 4, z0 - 1 - d * 0.6], "p"); fdot([4, 2, z0 - 1 - ((d + 4) % 8) * 0.6], "o");
      for (const x0 of [-8, 2, 10]) {
        for (let k = 0; k < 7; k++) {
          const wob = Math.sin((k + f * 0.5) * 0.9) * 1.2;
          fdot([x0 + wob, -wob, z1 + 6 + k - (f % 6) / 2], k < 4 ? "4" : "3");
        }
      }
      spark([20, -12, z1 + 8], 1 + (f >> 2) % 2, "p", "5");
    } else {
      for (const x0 of [-10, 0, 9]) {
        for (let k = 0; k < 8; k++) {
          const wob = Math.sin((k + f * 0.8) * 0.8) * 1.5;
          fdot([x0 + wob, -wob - 6, z1 + 6 + k], k < 4 ? "4" : "3");
        }
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return deep_fryer_iso;
},
function(){
const chest_freezer_iso = (() => {
  const N = 80, U = 0.624, OX = 37, OY = 58;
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
    if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
    else if (f >= 28 && f < 36) o = 0;
    else if (f >= 36 && f < 44) o = (f - 35) / 8;
    const X = 28, Yb = 16, H = 22;
    // 脚と白い箱（中は空洞）
    for (const x of [-X + 2, X - 8]) for (const y of [-Yb + 1, Yb - 6]) box(x, y, -3, x + 6, y + 5, 0, "VWXYZ");
    box(-X, -Yb, 0, X, -Yb + 3, H, "23455");
    box(-X, -Yb, 0, -X + 3, Yb, H, "23455");
    box(-X + 3, -Yb + 3, 0, X - 3, Yb - 3, 6, "AABCD");
    // 氷菓子
    const pops = [[-18, -4, "abcde"], [-8, 2, "mnopq"], [2, -5, "NOPQQ"], [12, 2, "FGHIJ"], [-14, 6, "BCDE5"], [6, 7, "abcde"]];
    pops.forEach(([x, y, m], i) => {
      const z = H - 4 + (i % 2) * 2 - (o < 0.3 ? 5 : 0);
      tube([[x, y, 6], [x, y, z - 6]], 1.2, "klwww");
      tube([[x, y, z - 6], [x, y, z]], 3.4, m);
      dot([x - 1, y + 2, z + 1], "5", 6);
    });
    const front = (x, y, z, face) => {
      if (face === "l") {
        if (z > 16 && z < 18.5) return "C";
        if (z >= 14.5 && z <= 16) return "A";
        if (x > -23 && x < -8 && z > 4 && z < 11) return "1";
      }
      if (face === "r" && y > -10 && y < 8 && z > 3 && z < 11 && Math.floor(z) % 2 === 0) return "1";
      return undefined;
    };
    box(X - 3, -Yb, 0, X, Yb, H, "23455", front);
    box(-X, Yb - 3, 0, X, Yb, H, "23455", front);
    ball([-19, Yb + 1, 7.5], 1.6, "FGHIJ", null, 2);
    ball([-12, Yb + 1, 7.5], 1.6, f % 12 < 6 ? "CDE55" : "ABBCC", null, 2);
    // 上ぶた（奥を軸に開閉）
    const a = o * 1.9;
    const co = Math.cos(a), si = Math.sin(a);
    const L = (x, l, n) => [x, -Yb + l * co - n * si, H + 0.5 + l * si + n * co];
    prism([L(-X, 0, 0), L(X, 0, 0), L(X, 2 * Yb, 0), L(-X, 2 * Yb, 0)], [0, -4 * si, 4 * co], "23455", (x, y, z, cap) => {
      if (cap === 0) {
        const l = (y + Yb) * co + (z - H - 0.5) * si;
        if (Math.abs(x) > X - 3 || l < 3 || l > 2 * Yb - 3) return "3";
        return Math.abs(x + 10 - l * 0.6) < 1.5 ? "5" : "E";
      }
      return undefined;
    });
    tube([L(-7, 2 * Yb + 1, 2), L(7, 2 * Yb + 1, 2)], 1.6, "12345");
    // 冷気
    const puff = (x, y, z, r) => {
      ball([x, y, z], r, "DE555");
      ball([x + r * 0.9, y - r * 0.5, z - 1], r * 0.65, "DE555");
    };
    if (o > 0.4) {
      const p = (f % 12) / 12;
      puff(-22 - p * 2, Yb + 3, H - 1 - p * 14, 4.5 - p * 1.8);
      puff(X + 3, 2 + p * 3, H - 1 - p * 16, 4.5 - p * 1.8);
      puff(3, Yb + 3, H - p * 9, 3.6 - p * 1.8);
      fdot([-14, 4, H + 8 + p * 10], "E"); fdot([14, -4, H + 6 + p * 10], "D"); fdot([2, 0, H + 10 + p * 9], "E");
      spark([X - 2, -Yb, H + 16], 2, "D", "5");
      spark([-X, Yb, H + 12], 1 + (f >> 3) % 2, "D", "5");
    } else {
      puff(-X - 2, Yb, H + (o === 0 ? (f - 28) * 0.4 : 0), 2.6);
      puff(X + 2, -6, H + (f % 8) * 0.5, 2.6);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return chest_freezer_iso;
},
function(){
const mosquito_racket_iso = (() => {
  const N = 80, U = 0.793, OX = 36, OY = 46;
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
    const t = (f + 24) % 48;
    const zap = t >= 24 && t < 34;
    const kick = zap && t % 2 === 0 ? 0.8 : 0;
    // 傾けた網面: u=横（右下がり）, v=上（奥へ倒れる）, n=厚み
    const P = (u, v, n) => [u + kick - (n || 0) * 0.05, -v * 0.55 + (n || 0) * 0.83, 22 + v * 0.83 + (n || 0) * 0.55];
    // 黄色い持ち手
    tube([P(0, -18, 0), P(0, -26, 0)], 2.2, "mnopq", 3);
    cyl(P(0, -26, 0), P(0, -46, 0), 4, 3.6, "mnopq", (x, y, z) => (Math.floor(z) % 4 === 0 && z < 0 ? "n" : undefined));
    cyl(P(0, -46, 0), P(0, -49, 0), 4.4, 4.4, "VWXYZ");
    ball(P(0, -30, 4.5), 2, "abcde", null, 2);
    // 網
    poly(Array.from({ length: 24 }, (_, i) => {
      const a = i / 24 * Math.PI * 2;
      return P(Math.cos(a) * 16, 2 + Math.sin(a) * 18, 0);
    }), "W", (x, y, z) => {
      const u = x - kick, v = (z - 22) * 0.83 - y * 0.55;
      const gu = ((Math.round(u) % 5) + 5) % 5 === 0, gv = ((Math.round(v) % 5) + 5) % 5 === 0;
      return gu ? "3" : gv ? "2" : "W";
    });
    // 枠
    const rim = [];
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * Math.PI * 2;
      rim.push(P(Math.cos(a) * 17.5, 2 + Math.sin(a) * 19.5, 0.5));
    }
    tube(rim, 2.3, "mnopq");
    const mosquito = (x, y, z, wing) => {
      ell([x - 3, y + 1, z + 4 - wing * 1.5], 3, 1.6, 1.3, "DEE55");
      ell([x + 2, y - 3, z + 4 - wing * 1.5], 1.6, 3, 1.3, "34455");
      for (const d of [-3, 0, 3]) line([x + d, y - d * 0.3, z], [x + d * 1.7, y - d * 0.3 + 2, z - 5], "V", 6);
      ell([x + 2, y, z], 3.6, 2.2, 2, "VWXYZ", (px) => (Math.floor(px - x) % 3 === 0 ? "3" : undefined), 6);
      ball([x - 2, y, z + 1], 2.2, "VWXYZ", null, 6);
      dot([x - 3, y + 2, z + 2], "d", 12);
      line([x - 4, y, z], [x - 7, y, z - 3], "V", 6);
    };
    const Q = P(2, 6, 6);
    if (t < 24) {
      const k = t / 24;
      mosquito(Q[0] + (1 - k) * 18 + Math.sin(k * 14) * 2, Q[1] - (1 - k) * 10, Q[2] + (1 - k) * 11 + Math.cos(k * 17) * 2, t % 2);
    } else if (zap) {
      const n = t - 24;
      const s = proj(P(2, 6, 3));
      const R = 9 + (n % 3) * 2;
      for (let i = 0; i < 8; i++) {
        const an = i / 8 * Math.PI * 2 + (n % 2) * 0.35;
        const r1 = i % 2 ? R : R + 5;
        for (let r = 4; r <= r1; r++) {
          const jag = (r % 4 < 2 ? 1 : -1);
          fpix(s[0] + Math.cos(an) * r - Math.sin(an) * jag, s[1] + Math.sin(an) * r + Math.cos(an) * jag, r < R * 0.7 ? "5" : r < R ? "E" : "D");
        }
      }
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 17) fpix(s[0] + x, s[1] + y, x * x + y * y < 8 ? "5" : "E");
      spark(P(-12, 16, 4), 2, "D", "5");
    } else {
      const k = (t - 34) / 14;
      ball(P(4 + k * 3, 8 + k * 9, 6), 3.6 * (1 - k) + 1, "XYZ34");
      mosquito(Q[0] + 18 + (1 - k) * 4, Q[1] - 10, Q[2] + 11 - k, t % 2);
    }
    spark(P(22, -10, 0), f % 16 < 8 ? 2 : 1, "p", "5");
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mosquito_racket_iso;
}
]);
