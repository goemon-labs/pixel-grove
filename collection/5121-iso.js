window.pixelBatch("5121-iso",[
function(){
const deck_chair_iso = (() => {
  const N = 80, U = 0.75, OX = 35, OY = 56;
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
    const puff = 2.5 + 2.5 * Math.sin(ph * 2);
    const wood = "fghij";
    const rod = (a, b, r) => tube([a, b], r || 1.6, wood);
    // 折りたたみの木枠
    for (const x of [-15, 15]) {
      rod([x, -18, 40], [x, 17, 0], 1.8);
      rod([x, 4, 15], [x, -19, 0], 1.6);
      rod([x, 4, 15], [x, 20, 14], 1.5);
      rod([x, 20, 14], [x, 17, 0], 1.3);
    }
    rod([-15, -19, 0], [15, -19, 0], 1.3);
    // 青白縞の帆布（背から座面へ、風でふくらむ）
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const sag = Math.sin(u * Math.PI);
      pts.push([-18 + u * 36, 40 - u * 27 - sag * 8 + sag * puff]);
    }
    const W = 13, stripes = 7;
    for (let k = 0; k < 10; k++) {
      const a = pts[k], b = pts[k + 1];
      for (let i = 0; i < stripes; i++) {
        const x0 = -W + i * 2 * W / stripes, x1 = -W + (i + 1) * 2 * W / stripes;
        const belly = (i === 0 || i === stripes - 1) ? 0 : 0.6;
        const m = i % 2 ? "34455" : "ABCDE";
        poly([[x0, a[0], a[1] + belly], [x1, a[0], a[1] + belly], [x1, b[0], b[1] + belly], [x0, b[0], b[1] + belly]], m);
      }
      line([W, a[0], a[1] - 1], [W, b[0], b[1] - 1], "A", 1);
    }
    rod([-17, -18, 40], [17, -18, 40], 2.2);
    rod([-17, 18, 13], [17, 18, 13], 2.2);
    // 麦わら帽（角の柱に掛けて揺れる）
    const th = 0.22 * Math.sin(ph * 2 + 0.6);
    const hx = 20 + Math.sin(th) * 12, hy = -15, hz = 40 - Math.cos(th) * 11;
    line([15, -18, 41], [hx, hy, hz + 5], "r", 2);
    cyl([hx, hy, hz], [hx + 1.6, hy + 1.6, hz + 0.5], 10, 10, "nopqq", (x, y, z) => {
      const d = Math.hypot(x - hx - 1.6, z - hz - 0.5);
      return (d > 7 && d < 8.2) ? "n" : undefined;
    });
    cyl([hx + 1.6, hy + 1.6, hz + 0.5], [hx + 5, hy + 5, hz + 1.5], 5.5, 4.6, "nopqq");
    cyl([hx + 2, hy + 2, hz + 0.6], [hx + 3.2, hy + 3.2, hz + 1], 5.8, 5.6, "abcde");
    // 風
    const p = f % 16;
    for (const q of [[-6, -26, 44], [22, 14, 8]]) {
      fline([q[0] + p * 0.4, q[1] - p * 0.4, q[2]], [q[0] + 5 + p * 0.4, q[1] - 5 - p * 0.4, q[2]], "D");
      fdot([q[0] + 6 + p * 0.4, q[1] - 6 - p * 0.4, q[2] + 1], "D");
      fdot([q[0] + 5.5 + p * 0.4, q[1] - 5.5 - p * 0.4, q[2] + 2], "E");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return deck_chair_iso;
},
function(){
const barrel_table_iso = (() => {
  const N = 80, U = 0.907, OX = 40, OY = 64;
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
    // 古樽
    const rad = (z) => 14 + Math.sin(z / 28 * Math.PI) * 4.5;
    for (let k = 0; k < 8; k++) {
      const z0 = k * 3.5, z1 = z0 + 3.5;
      cyl([0, 0, z0], [0, 0, z1], rad(z0), rad(z1), "fghij", (x, y, z) => {
        const a = Math.atan2(y, x) / (Math.PI / 9);
        return ((a % 1) + 1) % 1 < 0.13 ? "f" : undefined;
      }, 24);
    }
    for (const z of [4, 21]) cyl([0, 0, z], [0, 0, z + 3], rad(z) + 1.1, rad(z + 3) + 1.1, "12345", undefined, 24);
    // 丸い天板
    cyl([0, 0, 28], [0, 0, 32], 25, 25, "ghijj", (x, y, z) => {
      if (z > 31.5) {
        const d = Math.hypot(x, y);
        if (d > 23) return "j";
        return Math.abs(((x + y) * 0.707 + 100) % 9 - 4.5) < 0.6 ? "h" : "i";
      }
      return undefined;
    }, 36);
    // ランタン
    const fl = Math.sin(ph * 6) + Math.sin(ph * 4) * 0.6;
    const lx = -11, ly = 3;
    cyl([lx, ly, 32], [lx, ly, 35], 7, 7, "VWXYZ");
    cyl([lx, ly, 35], [lx, ly, 48], 5.5, 5.5, "nopqq", (x, y, z) => {
      const u = x - lx - (y - ly);
      const h = z - 35;
      if (Math.abs(u - fl * 0.6) < (h < 4 ? h * 0.8 + 1 : (10 + fl - h) * 0.55)) return h < 6 ? "5" : "d";
      return Math.abs(Math.abs(u) - 5.5) < 0.8 ? "V" : undefined;
    });
    cyl([lx, ly, 48], [lx, ly, 52], 7.5, 3, "VWXYZ");
    const ring = [];
    for (let k = 0; k <= 14; k++) {
      const a = k / 14 * Math.PI * 2;
      ring.push([lx + Math.cos(a) * 3, ly - Math.cos(a) * 3, 55 + Math.sin(a) * 3.5]);
    }
    tube(ring, 0.9, "12345");
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + 0.4;
      const s = proj([lx, ly, 42]);
      const r = U * (11 + (fl > 0 ? 1 : 0));
      if (Math.sin(a) < 0.5) fpix(s[0] + Math.cos(a) * r, s[1] + Math.sin(a) * r, "p");
    }
    // 泡立つ杯
    const mx = 11, my = 6;
    cyl([mx, my, 32], [mx, my, 46], 6.5, 6.5, "mnopp", (x, y, z) => {
      if (z < 34) return "34455";
      const u = x - mx - (y - my);
      return (Math.abs(u + 3) < 0.9 || Math.abs(u - 3) < 0.9) && z < 43 ? "q" : undefined;
    });
    const handle = [];
    for (let k = 0; k <= 10; k++) {
      const a = -Math.PI / 2 + k / 10 * Math.PI;
      handle.push([mx + 6 + Math.cos(a) * 4.5, my - 2, 39 + Math.sin(a) * 4.5]);
    }
    tube(handle, 1.4, "34455");
    ball([mx - 2, my + 1, 46.5], 4.6, "34455");
    ball([mx + 3, my - 2, 47], 4.8, "34455");
    ball([mx + 1, my + 3, 45.5], 3.4, "34455");
    ball([mx - 4, my + 5, 43], 2, "34455", null, 2);
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 24;
      const c = [mx - 4 + (k * 11) % 10, my - (k % 2) * 3, 53 + (k % 2) * 2 + p * 0.3];
      if (p < 16) ball(c, 1.6, "DEE55");
      else if (p < 20) spark(c, 2, "4", "5");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return barrel_table_iso;
},
function(){
const murphy_bed_iso = (() => {
  const N = 80, U = 0.654, OX = 35, OY = 56;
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
    const ease = (u) => u * u * (3 - 2 * u);
    if (f >= 14 && f < 24) o = 1 - ease((f - 13) / 11);
    else if (f >= 24 && f < 32) o = 0;
    else if (f >= 32 && f < 42) o = ease((f - 31) / 11);
    const wood = "fghij";
    // 木の戸棚
    box(-20, -27, 0, 20, -23, 46, wood, (x, y, z, face) => {
      if (face === "l" && Math.abs(x) < 17 && z > 3 && z < 43) return Math.abs(x + 15) < 0.7 ? "g" : "f";
      return undefined;
    });
    box(-23, -27, 0, -19, -13, 46, wood);
    box(19, -27, 0, 23, -13, 46, wood);
    box(-24, -28, 46, 24, -12, 50, wood);
    // 棚の小物
    box(-12, -23, 30, 12, -18, 32, wood);
    box(-9, -22, 32, -5, -19, 39, "abcde");
    box(-4, -22, 32, -1, -19, 37, "BCDE5");
    ball([6, -20, 35], 3, "nopqq");
    // 倒れ出るベッド（手前下を軸に回る）
    const a = (1 - o) * Math.PI / 2;
    const co = Math.cos(a), si = Math.sin(a);
    const P = (x, l, n) => [x, -17 + l * co - n * si, 9 + l * si + n * co];
    const slab = (x0, x1, l0, l1, n0, n1, m, tex) => prism([P(x0, l0, n0), P(x1, l0, n0), P(x1, l1, n0), P(x0, l1, n0)], [0, -(n1 - n0) * si, (n1 - n0) * co], m, tex);
    const lenOf = (y, z) => (y + 17) * co + (z - 9) * si;
    slab(-18, 18, 0, 38, -3, 1, wood, (x, y, z, cap) => (cap === 0 && (Math.abs(x) < 0.6 || Math.abs(Math.abs(x) - 9) < 0.6) ? "g" : undefined));
    slab(-16, 16, 1, 37, 1, 7, "rkllw");
    ell(P(-1, 7, 9), 10, co * 5 + si * 3, co * 3 + si * 5, "RSTTw");
    slab(-17, 17, 15, 38.5, 6, 9, "ABCDE", (x, y, z) => {
      const l = lenOf(y, z);
      if (l < 19) return "34455";
      return (((x + 100) % 9) < 2 || (l > 28 && l < 30)) ? "D" : undefined;
    });
    // 脚
    if (o > 0.92) {
      for (const x of [-16, 13]) box(x, 17, -2, x + 3, 20, 6, "12345");
    }
    for (const x of [-18.5, 18.5]) box(x - 2, -20, 0, x + 2, -15, 11, wood);
    ball([21, -15, 9], 2, "mnopq", null, 4);
    // 動きの線
    if (o > 0 && o < 1) {
      for (let k = 0; k < 8; k++) {
        const b = a + (f < 24 ? -1 : 1) * (0.12 + k * 0.045);
        fdot([20, -17 + Math.cos(b) * 40, 9 + Math.sin(b) * 40], "3");
      }
    }
    if (o === 1) {
      const p = f % 8;
      spark([4, 4, 30 + (p > 3 ? 1 : 0)], 2, "p", "5");
      spark([16, -6, 34 - (p > 3 ? 1 : 0)], 1, "p", "5");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return murphy_bed_iso;
},
function(){
const vampire_coffin_iso = (() => {
  const N = 80, U = 0.683, OX = 37, OY = 50;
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
    const hex = [[-8, -27], [8, -27], [15, -12], [9, 27], [-9, 27], [-15, -12]];
    const scaled = (s) => hex.map((q) => [q[0] * s, q[1] * (1 - (1 - s) * 0.5)]);
    const inside = (x, y, pts) => {
      let hit = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) hit = !hit;
      }
      return hit;
    };
    const liner = scaled(0.8), dark = scaled(0.56);
    const blink = f >= 9 && f <= 10;
    // 黒塗りの本体と赤い内張り
    prism(hex.map((q) => [q[0], q[1], 0]), [0, 0, 11], "VWXXY", (x, y, z, cap) => {
      if (cap !== 1) return undefined;
      if (inside(x, y, dark)) {
        if (o > 0.55) {
          for (const s of [-1, 1]) {
            const u = x - s * 3.6 + 1, v = y + 9;
            if (Math.abs(u) < 2.4 && Math.abs(v) < (blink ? 0.7 : 2.2)) return blink ? "c" : (Math.abs(u) < 0.9 && Math.abs(v) < 1 ? "p" : "d");
          }
        }
        return "V";
      }
      if (inside(x, y, liner)) return ((Math.floor(y) % 7) + 7) % 7 === 0 ? "a" : "abcde";
      return "X";
    });
    // ふた（左の長辺を軸に開く）
    const th = o * 0.95;
    const co = Math.cos(th), si = Math.sin(th);
    const R = (x, y, n) => [-15 + (x + 15) * co - n * si, y, 11.3 + (x + 15) * si + n * co];
    const local = (x, z) => (x + 15) * co + (z - 11.3) * si - 15;
    const cross = (x, y) => (Math.abs(x) < 2 && y > -17 && y < 13) || (Math.abs(x) < 6.5 && y > -11 && y < -7);
    prism(hex.map((q) => R(q[0], q[1], 0)), [-4 * si, 0, 4 * co], "VWXXY", (x, y, z, cap) => {
      const u = local(x, z);
      if (cap === 1) {
        if (cross(u, y)) return u < 0 ? "5" : "3";
        if (!inside(u, y, liner)) return "Y";
        return undefined;
      }
      if (cap === 0) return inside(u, y, liner) ? (inside(u, y, dark) ? "b" : "abcde") : "W";
      return undefined;
    });
    // 銀の留め具
    for (const q of [[-7, -25], [7, -25], [13, -12], [-13, -12], [-8, 25], [8, 25]]) {
      ball(R(q[0], q[1], 4), 1.6, "12345", null, 2);
      ball([q[0] * 1.06, q[1], 6], 1.8, "12345", null, 1);
    }
    // こうもり
    const flap = (f % 8 < 4) ? 4 : -2;
    const b = [18, -20, 32 + 3 * Math.sin(f / 48 * Math.PI * 4)];
    for (const s of [-1, 1]) {
      poly([[b[0], b[1], b[2] + 1], [b[0] + s * 5, b[1] - s * 5, b[2] + flap + 2], [b[0] + s * 8, b[1] - s * 8, b[2] + flap - 2], [b[0] + s * 4, b[1] - s * 4, b[2] - 1], [b[0], b[1], b[2] - 3]], "N");
    }
    ball(b, 3, "MNNOO", null, 3);
    dot([b[0] - 2, b[1] + 2, b[2] + 4], "N", 6); dot([b[0] + 2, b[1] - 2, b[2] + 4], "N", 6);
    dot([b[0] + 1, b[1] + 3, b[2] + 1], "p", 12); dot([b[0] + 3, b[1] + 1, b[2] + 1], "p", 12);
    // 足元の霧
    const d = 2 * Math.sin(f / 48 * Math.PI * 2);
    for (const [x, y, w] of [[-20, 16, 9], [-12, 30, 11], [13, 24, 9], [18, 6, 8]]) {
      const s = x < 0 ? d : -d;
      fline([x + s, y - s, 1], [x + w + s, y - w * 0.3 - s, 1], "Z");
      fline([x + 2 + s, y - s, 3], [x + w - 3 + s, y - w * 0.3 - s, 3], "3");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return vampire_coffin_iso;
},
function(){
const erasing_shield_iso = (() => {
  const N = 80, U = 0.645, OX = 34, OY = 41;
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
    const L = -13, R = 14;
    let cut = L - 1;
    if (t >= 8 && t < 32) cut = L + (R - L) * Math.min(1, (t - 8) / 20);
    else if (t >= 32 && t < 44) cut = R + 1;
    const holes = (x, y) => {
      if (y >= -3 && y <= 3 && x >= L && x <= R) return 1;
      if (Math.hypot(x + 10, y + 10) < 3.6) return 2;
      if (y >= -13.5 && y <= -7 && Math.abs(x - 1) <= (y + 13.5) * 0.62) return 2;
      if (x >= 7 && x <= 17 && y >= -12 && y <= -8) return 2;
      if (x >= -14 && x <= -4 && Math.abs(y - (10 + Math.sin(x * 0.9) * 1.6)) < 1.8) return 2;
      if (x >= -1 && x <= 4 && y >= 7 && y <= 13) return 2;
      if (Math.abs(x - 12) + Math.abs(y - 10) <= 4.2) return 2;
      return 0;
    };
    // 紙の束
    box(-23, -20, -6, 23, 20, 0, "klwww", (x, y, z, face) => {
      if (face !== "t") return Math.floor(z) % 2 ? "k" : undefined;
      if (((Math.floor(y) % 8) + 8) % 8 === 4) return "D";
      return "w";
    });
    // 薄い銀色の板
    const plate = [[-19, -17], [19, -17], [22, -14], [22, 14], [19, 17], [-19, 17], [-22, 14], [-22, -14]];
    prism(plate.map((q) => [q[0], q[1], 0.5]), [0, 0, 2.5], "12345", (x, y, z, cap) => {
      if (cap !== 1) return undefined;
      const h = holes(x, y);
      if (h) {
        if (!holes(x - 1.5, y - 1.5)) return "1";
        if (h === 1 && Math.abs(y) < 1.2 && x > cut) return "V";
        if (h === 2 && (((Math.floor(y) % 8) + 8) % 8 === 2)) return "V";
        return "w";
      }
      const d = (x - y + 100) % 34;
      return d < 5 ? "4" : d < 7 ? "5" : "3";
    });
    // 消しゴムと削りかす
    let ex = 25, ey = -14, ez = 14;
    if (t >= 8 && t < 32) {
      ex = Math.min(cut, R) + 3 * Math.sin(t * 1.6);
      ey = 0; ez = 3;
    } else if (t < 8) {
      const k = t / 8;
      ex = 25 + (L - 25) * k; ey = -14 + 14 * k; ez = 14 - 11 * k;
    } else if (t < 44) {
      const k = Math.min(1, (t - 32) / 6);
      ex = R + (25 - R) * k; ey = -14 * k; ez = 3 + 11 * k;
    }
    const at = (x, y, h) => [ex + x + h * 0.45, ey + y - h * 0.15, ez + h];
    const block = (h0, h1, rx, ry, m) => prism([at(-rx, -ry, h0), at(rx, -ry, h0), at(rx, ry, h0), at(-rx, ry, h0)], [(h1 - h0) * 0.45, -(h1 - h0) * 0.15, h1 - h0], m);
    block(0, 7, 5, 4, "RSTTw");
    block(7, 20, 6, 5, "ABCDE");
    block(11, 14, 6.3, 5.3, "34455");
    if (t >= 12 && t < 44) {
      for (const q of [[-12, 17.5], [-6, 18], [4, 17.5], [11, 18]]) {
        if (q[0] < cut + 2) box(q[0], q[1], 0, q[0] + 3, q[1] + 1.5, 1.8, "23455");
      }
    }
    if (t >= 32 && t < 44) {
      spark([-10, 0, 9], 3, "o", "p");
      spark([0, 0, 8], 2, "o", "p");
      spark([9, 2, 9], (t >> 1) % 2 + 1, "o", "p");
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return erasing_shield_iso;
},
function(){
const eraser_stamp_iso = (() => {
  // 消しゴムはんこ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 51.47, K = 0.918;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const paper = ramp("#f4ecd9", 0.35), white = ramp("#f6f5f2", 0.38), red = ramp("#d02432"), ink = ramp("#e0442c", 0.4);
  const wood = ramp("#cf8440"), steel = ramp("#b4bfd2"), fur = ramp("#f08a68", 0.45);

  function cat(u, v) { // 0:なし 1:顔と耳 2:目鼻
    const head = u * u / 49 + v * v / 30 <= 1;
    const ear = v < -1 && v > -8.6 && Math.abs(Math.abs(u) - 4.6) < (v + 8.6) * 0.42;
    if (!head && !ear) return 0;
    if (Math.hypot(Math.abs(u) - 2.8, v + 0.4) < 1.15 || Math.hypot(u, v - 1.8) < 0.9) return 2;
    return 1;
  }

  function build(t, S) {
    const shown = t >= 18 || t < 9;
    S.box(0, 0, 0.8, 19, 17, 0.8, paper, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5 || !shown) return paper;
      const c = cat((x - y - 1) * 0.54, (x + y - 1) * 0.5);
      if (c !== 1) return paper;
      if (t > 2 && t < 9 && (Math.round(x) + Math.round(y)) % 2) return paper;
      return ink;
    });
    const down = t < 9 ? 0 : t < 17 ? (t - 8) / 8 : t < 22 ? 1 : t < 31 ? (31 - t) / 9 : 0;
    const z = 20 - down * 18.4 - (t >= 17 && t < 21 ? 0.4 : 0);
    S.box(0, 0, z + 1.5, 8.2, 8.2, 1.5, red);
    S.box(0, 0, z + 9, 8.2, 8.2, 6, white, (x, y, lz, nx, ny) => {
      if (ny < 0.5) return white;
      const c = cat(x, -(lz - z - 9) - 1);
      return c === 2 ? white : c === 1 ? fur : white;
    });
    S.box(0, 0, z + 15.6, 6, 6, 0.8, white);
    // 彫刻刀（手前右に寝かせる）
    S.chain([[16, -13, 3.6], [15, -1, 3.6]], 2, 2, wood, 0.7);
    S.chain([[15, -1, 3.4], [14.8, 2, 3.4]], 1.7, 1.7, steel, 0.6);
    S.chain([[14.8, 2, 3], [14.4, 9, 2.4]], 1.2, 0.4, steel, 0.5);
    if (t >= 17 && t < 22) {
      const k = t - 17;
      for (const [a, b] of [[-12, 4], [4, -12], [-9, 12], [11, 8]]) S.ln([a * (1 + k * 0.08), b * (1 + k * 0.08), 3], [a * (1.2 + k * 0.08), b * (1.2 + k * 0.08), 4], hex("#cf8d1e"), 3);
    }
    if (t > 22 && t < 34) S.spark(10, 10, 14, t < 28 ? 2 : 1, hex("#ffc63a"));
    if (t > 30 && t < 40) S.spark(2, 9, 3, t % 4 < 2 ? 2 : 1, hex("#3a86d8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return eraser_stamp_iso;
},
function(){
const type_sorts_iso = (() => {
  // 活版の金属活字　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.45, OY = 48.55, K = 0.905;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c9813f"), inner = ramp("#7a4226", 0.45), lead = ramp("#8a95ad"), leadTop = ramp("#cfd8e8", 0.4);
  const metal = ramp("#b4bfd2"), dark = flat("#2b2740"), brass = ramp("#e0aa45");
  const MARKS = [
    [[-1, -1], [0, 0], [1, 1]], [[-1, 0], [0, 0], [1, 0], [0, -1], [0, 1]],
    [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, 0]], [[-1, -1], [0, -1], [1, -1], [1, 0], [-1, 1], [0, 1]]
  ];

  function build(t, S) {
    t = (t + 44) % 48;
    const n = Math.floor(t / 16), k = t % 16;
    const sort = (x, y, z, mark) => {
      S.box(x, y, z + 4.5, 2.3, 3, 4.5, lead, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return lz > z + 7.6 ? leadTop : lead;
        const a = Math.floor((lx - x) / 1.25 + 0.5), b = Math.floor((ly - y) / 1.5 + 0.5);
        return MARKS[mark % 4].some(q => q[0] === a && q[1] === b) ? dark : leadTop;
      });
    };
    // 組み盆（奥の台）
    S.box(0, -12, 5.5, 19, 5, 5.5, wood);
    S.box(0, -12, 11.8, 19, 5, 0.8, metal);
    S.box(0, -16.4, 15, 19, 0.8, 2.6, metal);
    S.box(-18.4, -12, 14.4, 0.8, 4.6, 2, brass);
    // 木箱
    S.box(0, 6, 1.2, 20, 11, 1.2, inner);
    S.box(0, -4.3, 4.4, 20, 0.9, 4.4, wood);
    S.box(-19.2, 6, 4.4, 0.9, 11, 4.4, wood);
    S.box(19.2, 6, 3.4, 0.9, 11, 3.4, wood);
    S.box(0, 16.3, 3.4, 20, 0.9, 3.4, wood);
    for (let row = 0; row < 2; row++) {
      for (let c = 0; c < 6; c++) {
        if (row === 0 && c === 1 + n * 2 && k >= 2) continue;
        sort(-15.2 + c * 6.1, 1 + row * 9, 2.4 + (c % 2) * 0.8, c + row * 3);
      }
    }
    for (let i = 0; i < n; i++) sort(-12 + i * 6, -12, 12.6, 1 + i * 2);
    const sx = -15.2 + (1 + n * 2) * 6.1, tx = -12 + n * 6;
    if (k >= 2) {
      const u = Math.min(1, (k - 2) / 9);
      sort(sx + (tx - sx) * u, 1 - 13 * u, 3.2 + 9.4 * u + Math.sin(u * Math.PI) * 9, 1 + n * 2);
      if (k >= 11) S.spark(tx + 2, -12, 24, k < 14 ? 3 : 1, hex("#ffc63a"));
    } else {
      S.spark(sx, 1, 15, 2, hex("#ffc63a"));
    }
    for (let i = 0; i < n; i++) if ((t + i * 5) % 12 < 3) S.spark(-12 + i * 6, -10, 22, 1, hex("#6cc0f0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return type_sorts_iso;
},
function(){
const lightning_rod_iso = (() => {
  // 屋根の避雷針　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.46, OY = 59.44, K = 0.972;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wall = ramp("#ecdcc4", 0.45), mortar = ramp("#a8927e"), roof = ramp("#1f8c8a"), roofLine = ramp("#155e68"), trim = ramp("#cf8440");
  const copper = ramp("#d06f3c"), grass = ramp("#59a845"), soil = ramp("#763a20"), cloudA = ramp("#706b8e", 0.4), cloudB = ramp("#c4cbdd", 0.3);
  const door = ramp("#6e3a20"), glow = flat("#ffc63a"), glass = flat("#2850a0"), frame = flat("#4a2418");

  function build(t, S) {
    const flash = t >= 7 && t < 15;
    S.box(0, 0, 1.6, 15, 15, 1.6, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 2.2) ? ((x * 3 + y * 7 + 99) % 11 < 2 ? soil : grass) : soil);
    S.box(0, 0, 9.5, 9, 9, 6.3, wall, (x, y, z, nx, ny) => {
      const s = ny > 0.5 ? x : y;
      if ((ny > 0.5 || nx > 0.5) && Math.abs(s) < 3.2 && z < 11.5) {
        if (ny > 0.5) return door;
        if (z > 5.5) return Math.abs(s) < 0.7 || Math.abs(z - 8.5) < 0.6 || Math.abs(s) > 2.4 || z > 10.7 ? frame : t >= 24 && t < 40 ? glow : glass;
      }
      return Math.floor(z) % 4 === 0 || (Math.floor(s + (Math.floor(z / 4) % 2) * 4 + 80)) % 8 === 0 ? mortar : wall;
    });
    S.box(0, 0, 16.6, 12, 12, 0.9, trim);
    S.pyr(0, 0, 17.4, 34, 11.4, 11.4, 0.8, 0.8, roof, (x, y, z) => (Math.floor(z * 1.1) % 4 === 0 || Math.floor((x - y) / 3 + 40 + Math.floor(z / 3.6) * 0.5) % 2 === 0 && Math.floor(z * 1.1) % 4 === 1) ? roofLine : roof);
    S.cyl(0, 0, 33, 36, 2, 1.4, copper);
    S.ell(0, 0, 37, 2, 2, 1.6, copper);
    S.ln([0, 0, 37], [0, 0, 46], hex("#ee985a"), 1, true);
    S.pt(0, 0, 47, hex("#ffc994"), 1);
    // 導線
    const wire = [[0.5, 0.5, 35], [2, 11, 17.5], [2, 12.4, 16], [2, 12.4, 3.4], [2, 15.2, 3.2]];
    for (let i = 1; i < wire.length; i++) S.ln(wire[i - 1], wire[i], hex("#c4501a"), 3, true);
    const lens = []; let total = 0;
    for (let i = 1; i < wire.length; i++) { const d = Math.hypot(wire[i][0] - wire[i - 1][0], wire[i][1] - wire[i - 1][1], wire[i][2] - wire[i - 1][2]); lens.push(d); total += d; }
    const at = d => {
      for (let i = 0; i < lens.length; i++) {
        if (d <= lens[i]) { const u = d / lens[i]; return wire[i].map((v, j) => v + (wire[i + 1][j] - v) * u); }
        d -= lens[i];
      }
      return wire[wire.length - 1];
    };
    if (t >= 10 && t < 34) {
      const head = (t - 10) * 2.6;
      for (let d = Math.max(0, head - 14); d < Math.min(total, head); d += 0.6) {
        const q = at(d), tip = head - d < 4;
        S.fx(q[0], q[1], q[2], hex(tip ? "#ffffff" : "#6cf0ff"), 0, 0, 6);
        S.fx(q[0], q[1], q[2], hex(tip ? "#6cf0ff" : "#3a86d8"), 1, 0, 6);
      }
    }
    const c = flash ? cloudB : cloudA;
    for (const [dx, z, r] of [[-15, 45, 6], [-9, 48, 6.4], [-19, 43, 4], [-4, 44, 4.6]]) S.ell(dx * 0.72, -dx * 0.72, z, r, r, r * 0.8, c);
    if (flash && t !== 11) {
      const pts = [[-4, 4, 43], [-1, 1, 49], [-2.4, 2.4, 44], [0, 0, 47]];
      for (let i = 1; i < pts.length; i++) {
        S.ln(pts[i - 1], pts[i], hex("#ffffff"), 60);
        S.ln([pts[i - 1][0], pts[i - 1][1], pts[i - 1][2] - 1], [pts[i][0], pts[i][1], pts[i][2] - 1], hex("#3ac8ff"), 60);
      }
      S.spark(0, 0, 47, 4, hex("#3ac8ff"));
    } else if (t % 8 < 4) {
      S.spark(0, 0, 47, 1, hex("#6cc0f0"));
    }
    if (t >= 28 && t < 40) {
      const k = t - 28;
      S.spark(2, 15, 3.5, k < 6 ? 2 : 1, hex("#3ac8ff"));
      for (const s of [-1, 1]) S.fx(2 + s * k * 0.7, 15 - s * k * 0.3, 4 + (k % 4), hex("#3a86d8"), 0, 0, 8);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lightning_rod_iso;
},
function(){
const suikinkutsu_iso = (() => {
  // 水琴窟　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52.76, K = 1.063;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const soil = ramp("#8a5234"), soilD = ramp("#5e3424"), pebble = ramp("#8a95ad"), moss = ramp("#59a845"), mossD = ramp("#2f7a3c");
  const jar = flat("#d06f3c"), jarL = flat("#ffb46a"), air = flat("#241a36"), air2 = flat("#342a4a"), water = flat("#2850a0"), waterL = flat("#3a86d8");
  const ringA = flat("#a8f4ee"), ringB = flat("#3fc4c8"), ringC = flat("#1f7c86"), stone = ramp("#9aa4bd"), bamboo = ramp("#e0b847"), node = ramp("#8a5412");

  function build(t, S) {
    const hit = t % 24;
    const earth = (x, y, z, s) => (Math.floor(x * 7 + z * 13 + s * 5 + 900) % 37 < 3 ? pebble : z < 4 + Math.sin(s * 0.5) ? soilD : soil);
    S.box(0, 0, 12, 18, 13, 12, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y - 8) < 3.4 ? air : (Math.floor(x * 3 + y * 5 + 200) % 9 < 3 ? mossD : moss);
      if (ny < 0.5) return z > 21.6 ? mossD : earth(y, x, z, y);
      if (z > 22) return mossD;
      // 断面：伏せた甕
      const rad = v => v > 11 ? 14 * Math.sqrt(Math.max(0, 1 - ((v - 11) / 10.5) ** 2)) : 14 - (11 - v) * 0.18;
      const neck = Math.abs(x) < 1.8 && z > 19;
      if (z > 2.5 && z < 21.5 && Math.abs(x) < rad(z) && !neck) {
        const inside = z > 4 && z < 19.4 && Math.abs(x) < rad(z + 1.6) - 1.8;
        if (!inside) return x < -5 ? jarL : jar;
        if (z < 8.6) {
          if (z > 7.6) return waterL;
          const w = Math.min(10, 1 + ((hit + 15) % 24));
          return Math.abs(Math.abs(x) - w) < 1 && z > 5.6 ? ringA : water;
        }
        for (let k = 0; k < 3; k++) {
          const u = (hit - 8 - k * 4 + 24) % 24;
          if (u > 13) continue;
          if (Math.abs(Math.hypot(x, (z - 8.6) * 1.2) - (3 + u * 0.95)) < 0.65) return u < 5 ? ringA : u < 9 ? ringB : ringC;
        }
        return x > 4 ? air : air2;
      }
      if (neck) return air;
      return earth(x, y, z, x);
    });
    // 苔石
    for (const [x, y, r, h] of [[-12, -5, 5.5, 4], [-4, -9, 4, 3], [11, 4, 4.6, 3.4], [-13, 8, 3.4, 2.4]]) {
      S.ell(x, y, 24.5, r, r, h, stone, (lx, ly, lz) => (lz > 24.5 + h * 0.55 ? moss : stone));
    }
    // 竹の柄杓
    S.chain([[15, -10, 31], [4, 4, 29]], 1.3, 1.3, bamboo, 0.7);
    S.ell(10, -3.6, 30, 1.6, 1.6, 1.6, node);
    S.cyl(1.5, 7, 26.5, 31.5, 3.6, 3.6, bamboo, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 1.5, y - 7) < 2.6 ? waterL : bamboo) : z < 27.6 ? node : bamboo));
    if (hit < 5) {
      S.fx(1, 10.6, 26.5 - (hit > 2 ? 1 : 0), hex("#6cc0f0"), 0, 0, 8);
      if (hit > 2) S.fx(1, 10.6, 24.5, hex("#3a86d8"), 0, 0, 8);
    } else if (hit < 9) {
      const z = [22, 17, 13, 10][hit - 5];
      S.fx(0, 13.2, z, hex("#bdeaff"), 0, 0, 6);
      S.fx(0, 13.2, z + 1.2, hex("#6cc0f0"), 0, 0, 6);
      S.fx(0, 13.2, z + 2.6, hex("#3a86d8"), 0, 0, 6);
    } else if (hit < 12) {
      const k = hit - 9;
      S.fx(-2 - k, 13.2, 10 + k, hex("#bdeaff"), 0, 0, 6);
      S.fx(2 + k, 13.2, 10 + k, hex("#bdeaff"), 0, 0, 6);
      S.fx(0, 13.2, 10 + k * 1.6, hex("#ffffff"), 0, 0, 6);
    }
    if (t % 16 < 4) S.spark(14, -9, 33, 1, hex("#ffc63a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return suikinkutsu_iso;
},
function(){
const crosswalk_button_iso = (() => {
  // 押しボタン信号箱　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 46.14, OY = 60.77, K = 0.944;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const pole = ramp("#8a95ad"), body = ramp("#ffc63a", 0.45), cap = ramp("#ffe466", 0.4), dark = ramp("#2e2a3e"), red = ramp("#d02432");
  const lampOff = flat("#6e2e1e"), lampOn = flat("#ff9c32"), lampHot = flat("#ffe466"), screw = flat("#8a5412");
  const skin = ramp("#eaa97c", 0.4), nail = flat("#ffd8e0"), sleeve = ramp("#2850a0"), cuff = ramp("#bdeaff", 0.35);

  function build(t, S) {
    t = (t + 13) % 48;
    const press = t >= 8 && t < 18;
    const lit = t >= 12 ? Math.floor((t - 12) / 4) % 4 : -1;
    S.cyl(0, -6, 0, 2.5, 8, 7.4, dark);
    S.cyl(0, -6, 0, 50, 3.4, 3.4, pole);
    S.cyl(0, -6, 50, 52, 4.2, 3, dark);
    S.box(0, 0, 29, 10, 5.5, 16, body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return body;
      if (Math.abs(x) < 8.4 && z > 34.5 && z < 43) {
        for (let i = 0; i < 3; i++) {
          const d = Math.hypot(x - (i - 1) * 5.2, z - 38.8);
          if (d < 2.3) {
            if (lit !== i && lit !== 3) return lampOff;
            return d < 1 ? lampHot : lampOn;
          }
        }
        return dark;
      }
      if (Math.abs(Math.abs(x) - 7.6) < 1 && (Math.abs(z - 16) < 1 || Math.abs(z - 32) < 1)) return screw;
      if (z > 15 && z < 17 && Math.abs(x) < 5) return screw;
      return body;
    });
    S.box(0, 0, 45.8, 10.8, 6.3, 1, cap);
    S.ell(0, 5.5, 25, 7, 1.2, 7, dark);
    const depth = press ? 0.7 : 2.6;
    S.ell(0, 5.8, 25, 5.2, depth, 5.2, red);
    if (!press) S.fx(-1.8, 8.6, 27, hex("#ffa6c0"), 0, 0, 3);
    const d = t < 4 ? 10 : t < 8 ? 10 - (t - 3) * 2 : press ? 0 : t < 24 ? (t - 17) * 1.5 : 10;
    const y = 7.6 + d;
    S.chain([[0.6, y + 0.6, 25], [3, y + 7, 23.6]], 1.6, 1.9, skin, 0.7);
    S.pt(0.5, y + 1, 26.8, nail[2], 1);
    S.ell(5, y + 9.4, 21.5, 4, 4, 4, skin);
    for (const [a, b, c] of [[2.4, 7.8, 20], [3.2, 9, 17.8]]) S.ell(a, y + b, c, 2.2, 2.2, 1.6, skin);
    S.chain([[6, y + 11, 20], [7.6, y + 13, 18.6]], 3.8, 3.8, cuff, 0.8);
    S.chain([[8, y + 13.6, 18.2], [11, y + 17, 15.5]], 4.2, 4.4, sleeve, 1);
    if (t >= 8 && t < 12) {
      for (const [a, b] of [[-8, 25], [-6.5, 31], [-6.5, 19]]) S.ln([a, 7, b], [a * 1.4, 7, 25 + (b - 25) * 1.4], hex("#d02432"), 30);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crosswalk_button_iso;
}
]);
