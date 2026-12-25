window.pixelBatch("4181-mono",[
function(){
const string_telephone_mono = (() => {
  // 糸電話 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const ang = -0.62, co = Math.cos(ang), si = Math.sin(ang);
    const x0 = 18 + 8 * co, y0 = 47 + 8 * si, x1 = 50 - 8 * co, y1 = 21 - 8 * si;
    const wob = s => Math.sin(s * Math.PI) * Math.sin(s * TAU * 2 - t * 4) * 4;
    const at = s => [x0 + (x1 - x0) * s - si * wob(s), y0 + (y1 - y0) * s + co * wob(s)];
    part(() => {
      for (let i = 0; i < 24; i++) {
        const p = at(i / 24), q = at((i + 1) / 24);
        seg(p[0], p[1], q[0], q[1], 1.2, 1);
      }
    }, 1.8);
    const cup = (cx, cy, dir, dark, light) => {
      rot(ang, cx, cy, 0, 0, () => {
        part(() => fill(cx - 8, cy - 10.5, cx + 8, cy + 10.5, (x, y) => {
          const u = (x - cx) * dir;
          const hw = 7.8 - u * 0.3;
          if (Math.abs(y - cy) > hw) return null;
          const v = (y - cy) / hw;
          if (u > -4.5 && u < -0.5) return u < -3.8 || u > -1.2 ? 0 : 1.05 - Math.max(0, v) * 0.7;
          if (u > 6.6) return u < 7.2 ? 0 : dark;
          return clamp(light - (v + 0.3) * 0.5) + (v > -0.65 && v < -0.45 ? 0.45 : 0);
        }));
        part(() => ell(cx - dir * 8, cy, 3.6, 10.8, (x, y) => {
          const d = ((x - cx + dir * 8) / 3.6) ** 2 + ((y - cy) / 10.8) ** 2;
          if (d > 0.55) return 1;
          return y < cy - 3 ? 0.1 : y < cy + 4 ? 0.3 : 0.65;
        }), 1.8);
      });
    };
    cup(18, 47, 1, 0.15, 0.4);
    cup(50, 21, -1, 0.45, 0.78);
    for (let k = 0; k < 2; k++) {
      const s = ((f + k * 12) % 24) / 24;
      const p = at(0.08 + s * 0.84);
      part(() => ell(p[0], p[1], 2.4, 2.4, [0.55, 1.2]), 2.4);
    }
    const phase = Math.floor(f / 4) % 3;
    for (let k = 0; k <= phase; k++) {
      const r = 8 + k * 4;
      const arc = [], arc2 = [];
      for (let q = -0.5; q <= 0.51; q += 0.2) arc.push([48 - r * Math.sin(q - 0.2) * 0.9, 13 - r * Math.cos(q - 0.2) * 0.45 + k]);
      for (let q = -0.55; q <= 0.56; q += 0.22) arc2.push([30 - r * Math.cos(q) * 0.9, 54 + r * Math.sin(q) * 0.35 + k]);
      part(() => path(arc, 0.8, 0), 1, 1);
      part(() => path(arc2, 0.8, 0), 1, 1);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return string_telephone_mono;
},
function(){
const tulip_windmill_field_mono = (() => {
  // 風車とチューリップ畑 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    part(() => rr(5, 6, 58, 56, 5, (x, y) => {
      if (y < 32) return y < 11 ? 0.42 : y < 16 ? 0.52 : y < 21 ? 0.64 : y < 26 ? 0.78 : 0.92;
      if (y < 35) return y < 32.8 ? 0 : (Math.floor(x * 1.3) % 3 === 0 ? 0.2 : 0.45);
      const depth = y - 29;
      const u = (x - 34) / depth * 5.2;
      const k = Math.floor(u + 30);
      const fr = u + 30 - k;
      if (fr > 0.76) return 0.08;
      const kind = k % 3;
      const cell = depth < 12 ? 1.8 : depth < 22 ? 2.8 : 3.8;
      const sway = Math.sin(t * 2 + k + y * 0.3) * 0.7;
      const a = ((x + sway + 68) % cell) / cell, b = (y % cell) / cell;
      const head = (a - 0.5) ** 2 + (b - 0.4) ** 2 < 0.17;
      if (!head) return 0.18;
      return kind === 0 ? (a < 0.45 && b < 0.4 ? 1 : 0.55) : kind === 1 ? 1 : 0.8;
    }));
    for (const c of [[14, 13, 1], [44, 22, 0.8]]) {
      const x = ((c[0] + f * (58 / N) - 5) % 58) + 5;
      for (const o of [0, -58]) {
        const puffs = [[x + o, c[1], 7 * c[2], 3 * c[2]], [x + o + 3, c[1] - 2, 4 * c[2], 3 * c[2]], [x + o - 4, c[1] + 1, 4 * c[2], 2.5 * c[2]]];
        for (const q of puffs) {
          ell(q[0], q[1], q[2], q[3], (i, j) => (i > 6 && i < 62 && j > 7 ? (j > q[1] + 1 ? 0.82 : 1) : null));
        }
      }
    }
    part(() => poly([[27, 46], [30, 24], [40, 24], [44, 46]], (x, y) => x < 33 ? 1 : x < 38 ? 0.85 : 0.55));
    part(() => poly([[28, 25], [31, 18], [35, 15.5], [39, 18], [42, 25]], (x, y) => ((y * 1.2) % 2.6 < 0.7 ? 0 : x < 34 ? 0.5 : 0.22)));
    part(() => rr(33, 38, 5, 9, 2, (x) => (x % 1.8 < 0.5 ? 0 : 0.3)), 1.5);
    part(() => rect(33.6, 30, 3.2, 3.2, 0.2), 1.5);
    seg(34.2, 30.6, 35.4, 30.6, 0.7, 1);
    const hx = 35, hy = 23;
    for (let k = 0; k < 4; k++) {
      const a = f / N * Math.PI + k * Math.PI / 2 + 0.55;
      const c = Math.cos(a), s = Math.sin(a);
      part(() => {
        rot(a, hx, hy, 0, 0, () => {
          rect(hx + 5, hy, 13.5, 5.8, (x, y) => ((x - hx - 5) % 3.3 < 0.65 || Math.abs(y - hy - 2.9) < 0.35 ? 0 : 1));
        });
        seg(hx, hy, hx + c * 18.5, hy + s * 18.5, 1.6, 0.25);
      }, 1.8);
    }
    part(() => ell(hx, hy, 2.6, 2.6, [0.1, 1]), 1.8);
    for (let i = 0; i < 9; i++) {
      const x = 8.5 + i * 6 + (i % 2), y = 55 + (i * 3) % 5;
      const sw = Math.sin(t * 2 + i) * 0.8;
      seg(x, y + 3, x + sw, y - 1, 1, 0);
      part(() => poly([[x + sw - 2.6, y - 5.4], [x + sw - 1.1, y - 3.4], [x + sw, y - 5.8], [x + sw + 1.1, y - 3.4], [x + sw + 2.8, y - 5.4], [x + sw + 2.2, y - 1.4], [x + sw, y - 0.2], [x + sw - 2.2, y - 1.4]], i % 3 === 0 ? 0.55 : i % 3 === 1 ? 1 : 0.82));
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return tulip_windmill_field_mono;
},
function(){
const pyramid_sunset_view_mono = (() => {
  // ピラミッドの夕景 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    part(() => rr(5, 7, 58, 55, 5, (x, y) => {
      const band = Math.floor((y - 7) / 5);
      return [0.06, 0.12, 0.2, 0.3, 0.42, 0.55, 0.68, 0.8, 0.8, 0.8, 0.8, 0.8][band];
    }));
    fill(19, 18, 49, 47, (x, y) => {
      const sx = x + Math.sin(y * 0.9 - t * 3) * (y > 33 ? 1.2 : 0);
      const d = Math.hypot(sx - 34, y - 33);
      if (d > 14.5) return null;
      if (d > 13) return 0;
      if (y > 36 && (y + Math.floor(f / 4)) % 4 < 1) return 0.45;
      return 1;
    });
    for (let i = 0; i < 6; i++) {
      const x = 9 + (i * 23) % 50, y = 10 + (i * 5) % 9;
      if ((f + i * 8) % 24 < 16) {
        ell(x, y, 0.7, 0.7, 1);
        if ((f + i * 8) % 24 < 6) { seg(x - 1.6, y, x + 1.6, y, 0.45, 1); seg(x, y - 1.6, x, y + 1.6, 0.45, 1); }
      }
    }
    const clip = fn => (x, y) => (x >= 5.5 && x <= 62.5 ? fn(x, y) : null);
    part(() => poly([[34, 47], [49, 25], [63, 47]], clip((x, y) => {
      const course = y % 3.4 < 0.6;
      return x < 49 ? (course ? 0 : 0.28) : (course ? 0.14 : 0);
    })), 1.6);
    part(() => poly([[5, 47], [19, 29], [35, 47]], clip((x, y) => {
      const course = y % 3.4 < 0.6;
      return x < 19 ? (course ? 0 : 0.28) : (course ? 0.14 : 0);
    })), 1.6);
    seg(19, 29.5, 8, 44, 0.8, 1);
    seg(49, 25.5, 38, 42, 0.8, 1);
    part(() => fill(5.5, 44, 62.5, 62, (x, y) => {
      const ridge = 46 + Math.sin(x * 0.13) * 1.5;
      if (y < ridge) return null;
      const dx = Math.max(10.5 - x, 0, x - 57.5), dy = Math.max(y - 57, 0);
      if (dx * dx + dy * dy > 25) return null;
      const d = y - ridge + Math.sin(x * 0.2 + 1) * 3;
      return d < 1.5 ? 1 : d < 8 ? 0.82 : d < 12 ? 0.65 : 0.45;
    }), 1.5);
    for (let k = -1; k < 4; k++) {
      const ox = 9 + k * 20 - f / N * 20, bob = (Math.floor(f / 3) + k + 4) % 2 * 0.7;
      const step = (Math.floor(f / 3) + k + 4) % 2;
      const inside = (x) => x > 7.5 && x < 60.5;
      const E = (x, y, rx, ry) => { if (inside(x)) ell(x, y + bob, rx, ry, 0); };
      const L = (x0, y0, x1, y1, w) => { if (inside(x0) && inside(x1)) seg(x0, y0, x1, y1, w, 0); };
      E(ox + 9, 50.5, 5, 2.9);
      E(ox + 9.5, 48, 2.2, 2.4);
      L(ox + 12.5, 50 + bob, ox + 14.5, 46 + bob, 1.8);
      E(ox + 15.6, 46, 2, 1.3);
      L(ox + 4.5, 49 + bob, ox + 3, 52 + bob, 0.8);
      const legs = step ? [[5.5, -0.8], [7.5, 1], [11, -1], [13, 0.6]] : [[5.5, 0.8], [7.5, -0.6], [11, 0.6], [13, 1.2]];
      for (const l of legs) L(ox + l[0], 51.5 + bob, ox + l[0] + l[1], 57.5, 1);
      if (inside(ox + 9.5)) seg(ox + 8.5, 46.4 + bob, ox + 10.5, 46.4 + bob, 1, 1);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return pyramid_sunset_view_mono;
},
function(){
const spaceship_cockpit_mono = (() => {
  // 宇宙船の操縦窓 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    part(() => rr(5, 6, 58, 56, 8, (x, y) => (y < 9 ? 0.85 : x < 8 ? 0.6 : x > 59 ? 0.25 : 0.42)));
    const glass = [[14, 10], [54, 10], [59, 19], [57, 40], [11, 40], [9, 19]];
    part(() => poly(glass, (x, y) => ((x - 24) ** 2 + (y - 20) ** 2 < 90 ? 0.07 : 0)), 2.5, 1);
    const inGlass = (x, y) => y > 12 && y < 38.5 && x > 11 + Math.max(0, 19 - y) * 0.6 && x < 57 - Math.max(0, 19 - y) * 0.6;
    for (let i = 0; i < 34; i++) {
      const a = i * 2.39996, p = ((i * 0.618) % 1 + f / N) % 1;
      const r = 3 + p * p * 34;
      const x = 30 + Math.cos(a) * r, y = 24 + Math.sin(a) * r * 0.7;
      const len = p > 0.7 ? 2.8 : p > 0.45 ? 1.4 : 0;
      const bx = x - Math.cos(a) * len, by = y - Math.sin(a) * len * 0.7;
      if (inGlass(x, y) && inGlass(bx, by) && Math.hypot(x - 45, y - 27) > 11 && Math.hypot(bx - 45, by - 27) > 11) {
        if (len) seg(bx, by, x, y, 0.5, 1);
        ell(x, y, p > 0.5 ? 0.6 : 0.4, p > 0.5 ? 0.6 : 0.4, 1);
      }
    }
    part(() => ell(45, 27, 9, 9, (x, y) => {
      const nx = (x - 45) / 9, ny = (y - 27) / 9, d = nx * nx + ny * ny;
      const v = -0.5 * nx - 0.5 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - d));
      const land = Math.sin(x * 0.6 + Math.sin(y * 0.5) * 2 + t) + Math.sin(y * 0.8 + x * 0.2) > 0.9;
      if (land) return v > 0 ? 0.12 : 0;
      return clamp(0.45 + v * 0.75);
    }), 2, 1);
    part(() => { seg(32, 10, 34, 13, 2, 0.45); poly([[30, 10], [38, 10], [36, 13], [32, 13]], 0.65); }, 1.5);
    part(() => poly([[7, 40], [61, 40], [63, 56], [58, 61], [10, 61], [5, 56]], (x, y) => (y < 42.5 ? 1 : y < 43.5 ? 0 : y < 52 ? 0.62 : 0.38)));
    part(() => rr(25, 44.5, 18, 11, 2, 0), 1.5, 1);
    for (let i = 0; i < 7; i++) {
      const h = 2 + Math.round(3 + 3 * Math.sin(t * 2 + i * 1.7));
      rect(27 + i * 2.1, 54 - h, 1.1, h, (x, y) => (y % 2 < 1.4 ? 1 : 0.3));
    }
    for (let i = 0; i < 10; i++) {
      const left = i < 5, x = left ? 10 + (i % 3) * 5 : 47 + ((i - 5) % 3) * 5, y = 45 + Math.floor((i % 5) / 3) * 5;
      const on = Math.floor(f / 4) % 6 === i % 6;
      part(() => rect(x, y, 3.2, 3.2, on ? 1 : 0.18), 1.6);
      if (on) spark(x + 1.6, y + 1.6, 4);
      else ell(x + 1, y + 1, 0.6, 0.6, 1);
    }
    for (const s of [[15, 56], [45, 56]]) {
      part(() => rect(s[0], s[1], 8, 3, 0), 1.2, 1);
      rect(s[0] + 1 + Math.floor(f / 6) % 5, s[1] + 0.8, 2.4, 1.4, 1);
    }
    part(() => { seg(34, 57.5, 34, 61.5, 3, 0.85); ell(34, 57, 4.2, 2.8, [0.05, 0.8]); }, 1.6);
    seg(13, 19, 19.5, 12, 0.7, 1);
    seg(15, 22.5, 17.5, 20, 0.7, 1);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return spaceship_cockpit_mono;
},
function(){
const moving_lift_platform_mono = (() => {
  // 動く昇降床 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const d = 4 * Math.sin(t);
    for (const cx of [21, 34, 47]) {
      const len = 10 + ((f + cx) % 4 < 2 ? 2 : 0) + (cx === 34 ? 2 : 0);
      const top = 42 + d;
      part(() => poly([[cx - 4.5, top], [cx + 4.5, top], [cx + 1.2, top + len], [cx, top + len + 3], [cx - 1.2, top + len]], (x, y) => {
        const e = Math.abs(x - cx), v = (y - top) / len;
        return e < 1.4 && v < 0.75 ? 1 : e < 2.6 && v < 1 ? 0.8 : 0.45;
      }), 1.8);
    }
    part(() => poly([[10, 30 + d], [58, 30 + d], [53, 39 + d], [42, 43 + d], [26, 43 + d], [15, 39 + d]], (x, y) => (x < 26 ? 0.68 : x < 44 ? 0.45 : 0.25)));
    path([[18, 38 + d], [22, 40 + d], [24, 42 + d]], 0.7, 0);
    for (const cx of [21, 34, 47]) part(() => rr(cx - 5, 39 + d, 11, 6, 2, cyl(cx - 5, 11)));
    part(() => poly([[11, 16 + d], [57, 16 + d], [63, 25 + d], [5, 25 + d]], (x, y) => {
      const yy = y - d;
      if (Math.abs(yy - 20.5) < 0.45) return 0;
      if ((yy < 20.5 && (x + 3) % 14 < 0.8) || (yy > 20.5 && (x + 10) % 14 < 0.8)) return 0;
      if ((Math.floor(x * 1.4) * 5 + Math.floor(yy * 1.4) * 11) % 23 === 0) return 0.3;
      return yy < 20.5 ? 0.92 : 0.76;
    }));
    part(() => rect(5, 25.5 + d, 59, 3.5, (x, y) => (y < 27 + d ? 1 : 0.55)), 1.5);
    part(() => rect(6, 29.5 + d, 57, 7, (x, y) => {
      const s = (x + y - d + f / 4) % 12;
      if (s < 6) return y > 34.5 + d ? 0.8 : 1;
      return 0;
    }));
    part(() => {
      rect(5, 29 + d, 4, 9, cyl(5, 4, 0.1, 1.05));
      rect(60, 29 + d, 4, 9, cyl(60, 4, 0.1, 1.05));
    }, 1.6);
    for (const x of [7, 62]) { ell(x, 31 + d, 0.8, 0.8, 0); ell(x, 35.5 + d, 0.8, 0.8, 0); }
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16) % 24) / 24;
      const x = 14 + (i * 17) % 40 + Math.sin(p * 5 + i);
      const y = 47 + d + p * (15 - d);
      if (y < 63) part(() => seg(x, y - (p < 0.6 ? 1.2 : 0), x, y, p < 0.5 ? 1.3 : 0.9, 1), 1.3);
    }
    spark(17 + (f % 24), 18.5 + d, f % 24 < 12 ? 4 : 2);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return moving_lift_platform_mono;
},
function(){
const stone_circle_mono = (() => {
  // 環状列石 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    part(() => ell(34, 48, 29, 14, (x, y) => {
      if (y > 57) return y > 59.5 ? 0.1 : ((Math.floor(x * 1.2) % 4 === 0) ? 0.1 : 0.3);
      const i = Math.floor(x * 1.15), j = Math.floor(y * 1.15);
      const v = (i * 13 + j * 29) % 17;
      return v === 0 ? 1 : v < 3 ? 0.2 : 0.65;
    }));
    const beam = k => {
      const phase = 0.5 + 0.5 * Math.sin(t + k * 2);
      const x0 = 50 + k * 7, y0 = 7 + k * 4;
      const x1 = x0 - 11 - phase * 5, y1 = y0 + 17 + phase * 8;
      const w = 1.6 + phase * 1.4;
      part(() => poly([[x0, y0], [x0 + 1, y0], [x1 + w, y1], [x1 - w, y1]], (x, y, X, Y) => ((X + Y) % 4 < 2 ? 1 : 0.7)), 1);
      spark(x1, y1, phase > 0.5 ? 4 : 2);
    };
    const stone = (cx, base, w, h, seed) => {
      part(() => poly([[cx - w / 2, base], [cx - w / 2 + 0.5, base - h + 3], [cx - w / 4, base - h], [cx + w / 4, base - h + 1], [cx + w / 2, base - h + 4], [cx + w / 2 + 0.5, base]], (x, y) => {
        const u = (x - cx) / w;
        const i = Math.floor(x * 1.6), j = Math.floor(y * 1.6);
        const edge = base - h + 4 + ((i + seed) % 3) * 0.9;
        if (y < edge) return u < 0 ? ((i + j) % 3 === 0 ? 1 : 0.3) : 0.12;
        if (y < edge + 0.7) return 0;
        if ((i * 7 + j * 5 + seed) % 29 === 0) return 0.1;
        return u < -0.2 ? 0.93 : u < 0.22 ? 0.62 : 0.3;
      }));
    };
    stone(20, 40, 8, 22, 2);
    stone(34, 37, 9, 26, 5);
    stone(48, 40, 8, 21, 9);
    beam(0);
    beam(1);
    stone(10, 49, 9, 24, 3);
    stone(58, 49, 9, 25, 7);
    part(() => {
      ell(34, 50, 11, 4, 0.3);
      ell(34, 48, 11, 4, [0.65, 1.15]);
    });
    path([[30, 47], [34, 48.5], [33, 50]], 0.6, 0);
    ell(29.5, 47, 1.6, 0.9, 0.25);
    ell(39, 49, 1.4, 0.8, 0.25);
    stone(17, 58, 9, 17, 11);
    stone(51, 58, 9, 18, 4);
    stone(34, 62, 8, 9, 6);
    const spots = [[10, 28], [34, 14], [58, 27], [20, 22], [48, 23], [17, 45], [51, 44], [34, 46], [8, 40], [60, 44], [37, 24], [24, 52], [45, 52], [34, 56]];
    for (let i = 0; i < 14; i++) {
      const p = (f + i * 7) % 24;
      if (p < 8) spark(spots[i][0], spots[i][1], p > 2 && p < 6 ? 4 : 2);
    }
    for (let i = 0; i < 5; i++) {
      const x = 24 + i * 5, y = 44 - ((f + i * 10) % 48) / 48 * 26;
      part(() => ell(x + Math.sin(t * 2 + i) * 2, y, 0.8, 0.8, 1), 1.3);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return stone_circle_mono;
},
function(){
const mushroom_rock_mono = (() => {
  // キノコ岩 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const shift = 2.4 * Math.sin(t);
    const band = y => { const m = (y + 70) % 9; return m < 2 ? -0.24 : m < 5 ? -0.1 : 0; };
    const grain = (x, y) => (Math.floor(x * 1.7) * 11 + Math.floor(y * 1.7) * 17) % 41 === 0;
    part(() => ell(34, 58, 28, 5.5, (x, y) => (grain(x, y) ? 0.2 : y < 56 ? 1 : y < 60 ? 0.85 : 0.6)));
    fill(34, 55, 56, 62, (x, y) => (((x - 44 - shift * 3) / 10) ** 2 + ((y - 58) / 3) ** 2 <= 1 ? 0.35 : null));
    part(() => poly([[23, 58], [28, 50], [30, 40], [27, 31], [42, 31], [39, 40], [40, 50], [47, 58]], (x, y) => {
      const u = (x - 34) / 9 - shift * 0.08 + Math.sin(y * 0.7) * 0.12;
      if (y < 37) return 0.18;
      if ((y + 70) % 9 < 0.7) return 0.05;
      return (u < -0.35 ? 0.95 : u < 0.3 ? 0.68 : u < 0.65 ? 0.42 : 0.2) + band(y) * 0.6;
    }));
    part(() => poly([[6, 27], [8, 19], [15, 14], [22, 8], [35, 5], [46, 9], [52, 14], [60, 18], [62, 26], [55, 32], [44, 34], [36, 32], [26, 35], [13, 33]], (x, y) => {
      const wave = Math.sin(x * 0.2) * 1.5;
      if (y > 28 + Math.sin(x * 0.5)) return y < 29 + Math.sin(x * 0.5) ? 0 : 0.15;
      if ((y + wave + 70) % 7 < 0.65) return 0.1;
      const v = -(x - 34) / 40 - (y - 19) / 17 + shift * (x - 34) * 0.004;
      if (grain(x, y)) return 0.1;
      return (v > 0.6 ? 1 : v > -0.05 ? 0.72 : v > -0.7 ? 0.5 : 0.28);
    }));
    fill(14, 8, 34, 15, (x, y) => (((x - 25 - shift) / 8) ** 2 + ((y - 11) / 2.4) ** 2 <= 1 ? 1 : null));
    path([[17, 22], [23, 24], [25, 28]], 0.8, 0);
    path([[46, 17], [50, 22], [49, 25]], 0.8, 0);
    for (const q of [[13, 58, 5, 3.5], [53, 60, 3.5, 2.5], [21, 61, 2.5, 2]]) part(() => ell(q[0], q[1], q[2], q[3], [0.2, 1]));
    for (let i = 0; i < 22; i++) {
      const p = ((f + i * 13) % N) / N;
      const x = 8 + p * 50, y = 40 + (i * 7) % 22 + Math.sin(p * 9 + i) * 2;
      part(() => seg(x - (i % 4 === 0 ? 2.4 : 0), y, x, y, 0.8, 1), 1);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return mushroom_rock_mono;
},
function(){
const abacus_counting_sticks_mono = (() => {
  // 数え棒セット 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const ease = x => x * x * (3 - 2 * x);
    const open = i => {
      const p = (f - (i < 0 ? 0 : i * 1.2) + N) % N;
      if (p < 14) return 1;
      if (p < 24) return 1 - ease((p - 14) / 10);
      if (p < 31) return 0;
      if (p < 39) return ease((p - 31) / 8);
      return 1;
    };
    part(() => poly([[10, 47], [58, 47], [61, 53], [7, 53]], (x, y) => (y < 50 ? 0 : 0.25)));
    for (let i = 0; i < 11; i++) {
      const s = open(i), a = (i - 5) * (0.02 + s * 0.085);
      const bx = 34 + (i - 5) * (1.7 - s * 0.7), by = 56;
      const len = 43 + ((i * 7) % 3) * (1 - s);
      const x1 = bx + Math.sin(a) * len, y1 = by - Math.cos(a) * len;
      const kind = i % 4;
      part(() => seg(bx, by, x1, y1, 3, (u, v) => {
        if (kind === 0) return v < -0.2 ? 0.6 : 0.3;
        if (kind === 1) return v < -0.2 ? 0.35 : 0.12;
        if (kind === 2) return v < 0.3 ? 1 : 0.7;
        return (u * len) % 4 < 1.6 ? 0.2 : v < 0.2 ? 1 : 0.65;
      }), 1.7);
    }
    const bw = 10 + open(-1) * 3, ry = 41 + open(-1);
    part(() => seg(34 - bw, ry, 34 + bw, ry, 3.4, (u, v) => (v < 0.15 ? 1 : 0.6)), 2);
    part(() => rr(7, 52, 55, 11, 2, (x, y) => {
      if (y < 54) return 1;
      if (x > 58 || y > 60.5) return 0.35;
      return Math.abs((y + Math.sin(x * 0.3) * 1.2) % 3 - 1.5) < 0.3 ? 0.45 : 0.82;
    }));
    part(() => rr(23, 54, 23, 7, 2, 1), 1.5);
    for (let k = 0; k < 4; k++) part(() => rect(26 + k * 4.8, 55.8, 3.2, 3.4, [0.45, 0.1, 0.85, 0.3][k]), 1.3);
    if (f > 30 && f < 44) {
      spark(9, 14, f % 4 < 2 ? 5 : 3);
      spark(59, 14, f % 4 < 2 ? 3 : 5);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return abacus_counting_sticks_mono;
},
function(){
const label_writer_mono = (() => {
  // ラベルライター 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const tape = x => (x < 31 ? 1 : x > 37 ? 0.5 : 0.82);
    const jit = f < 32 && f % 4 < 2 ? 0 : 0.8;
    if (f < 34) {
      const len = Math.min(20, 3 + Math.floor(f / 2) * 1.2);
      const top = 25 - len;
      part(() => rect(29, top, 11, len + 2, tape));
      for (let y = 22; y > top + 2; y -= 5) {
        rect(31.6, y - 1.4, 2.4, 2.6, 0);
        rect(35.6, y - 1.4, 2, 2.6, 0.3);
      }
    } else {
      part(() => rect(29, 22, 11, 4, tape));
      const k = f - 34, a = k * 0.09, cx = 34 + k * 1.3, cy = 15 + k * k * 0.22;
      if (cy < 52) {
        rot(a, cx, cy, 0, 0, () => {
          part(() => rect(cx - 5, cy - 9, 10, 18, (x, y) => (Math.abs(x - cx) <= 1.2 && (y - cy + 20) % 5 < 2.2 ? 0 : x < cx - 3 ? 1 : x > cx + 3 ? 0.5 : 0.82)));
        });
      }
    }
    part(() => rr(13, 25, 43, 38, 9, (x, y) => (x < 16.5 || y < 28 ? 1 : x > 51.5 || y > 58.5 ? 0.45 : 0.86)));
    part(() => rr(25, 24, 19, 4, 1, 0.35), 1.5);
    rect(28, 25.2, 13, 1.2, 0);
    if (f >= 32 && f < 36) spark(27, 22, 5);
    part(() => rr(18, 30, 33, 12, 2, 0.22), 2);
    rect(20, 32, 29, 8, 1);
    rect(20, 32, 29, 1, 0.5);
    const n = 1 + Math.floor((f % 34) / 5);
    for (let i = 0; i < n; i++) {
      const gx = 22 + i * 3.8;
      const pat = [[0, 0], [1, 0], [2, 1], [0, 2], [1, 2], [i % 3, 3], [2 - (i % 2), 3]];
      for (const q of pat) rect(gx + q[0] * 0.9, 34 + q[1], 1, 1, 0);
    }
    if (f % 8 < 4) rect(22 + n * 3.8, 37.4, 3, 1, 0);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 6; i++) {
        const x = 18 + i * 5.8, y = 45 + j * 5;
        const hit = f < 32 && j * 6 + i === (Math.floor(f / 3) * 7) % 18;
        const yy = y + (hit ? 1 : 0);
        const tone = hit ? 0 : i === 5 ? 0.3 : j === 2 && i === 0 ? 0.55 : 0.75;
        part(() => rr(x, yy, 4.2, 3.2, 0.9, (a, b) => (b < yy + 1.1 && !hit ? Math.min(1, tone + 0.4) : tone)), 1.4);
      }
    }
    part(() => rr(56, 33, 4, 12, 1, (x) => (x < 57.6 ? 0.55 : 0.2)));
    seg(14 + jit, 61.8, 17 + jit, 61.8, 1, 0);
    if (f < 32) {
      part(() => seg(22 - jit, 18, 25 - jit, 20.5, 0.9, 1), 1.2);
      part(() => seg(47 + jit, 18, 44 + jit, 20.5, 0.9, 1), 1.2);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return label_writer_mono;
},
function(){
const sho_mouth_organ_mono = (() => {
  // 笙 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const hs = [18, 26, 34, 28, 20, 14, 22, 31, 38, 30, 21];
    const lit = Math.floor(f / 4) % 12;
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const cy = 24 - p * 16, rx = 6 + p * 20, ry = 2 + p * 3;
      for (let q = 0; q < 28; q++) {
        if (p > 0.6 && q % 2) continue;
        const a = q / 28 * TAU;
        const x = 34 + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        part(() => ell(x, y, p < 0.4 ? 0.75 : 0.5, p < 0.4 ? 0.75 : 0.5, 1), 1.1);
      }
    }
    hs.forEach((h, i) => {
      const x = 17 + i * 3.3, top = 49 - h, on = lit === i;
      part(() => rect(x, top, 2.9, h, (xx, y) => {
        const u = xx - x;
        if (y < top + 1.1) return 0.15;
        if (on) return 1;
        const node = (y + i * 5) % 13;
        if (node < 0.8) return 0;
        if (node < 1.6) return 1;
        return u < 0.9 ? 1 : u < 1.9 ? 0.68 : 0.35;
      }), 1.7);
      if (on) spark(x + 1.5, top - 3, 5);
    });
    part(() => rect(15, 36, 39, 4, (x, y) => (y < 37.2 ? 1 : y > 38.8 ? 0.35 : 0.7)));
    for (let i = 0; i < 6; i++) ell(19 + i * 6.4, 38, 0.6, 0.6, 0);
    part(() => poly([[50, 51], [59, 49], [61, 56], [52, 58]], (x, y) => (y < 52.5 ? 0.45 : 0.1)));
    part(() => rect(59, 49, 4, 8, cyl(59, 4)));
    part(() => ell(34, 52.5, 20, 9.5, (x, y) => {
      const nx = (x - 34) / 20, ny = (y - 52.5) / 9.5;
      const hl = Math.hypot((x - 22) / 6, (y - 52) / 2.2);
      if (hl < 0.55) return 1;
      if (hl < 1) return 0.5;
      if (ny > 0.72 && ny < 0.86 && Math.abs(nx) < 0.55) return 0.45;
      return 0.02 + Math.max(0, -nx - ny) * 0.18;
    }));
    part(() => ell(34, 46, 19, 4.5, (x, y) => (y < 45 ? 1 : y < 48 ? 0.75 : 0.4)), 1.6);
    part(() => ell(34, 45.5, 16, 2.6, 0), 1);
    hs.forEach((h, i) => {
      const x = 17 + i * 3.3;
      part(() => rect(x, 42, 2.9, 4, (xx) => (lit === i ? 1 : xx < x + 1.1 ? 0.9 : 0.45)), 1.4);
    });
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.5;
      ell(34 - Math.cos(a) * 12, 56 + Math.sin(a) * 3, 0.8, 0.8, 1);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return sho_mouth_organ_mono;
}
]);
