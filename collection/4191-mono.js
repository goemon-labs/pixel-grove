window.pixelBatch("4191-mono",[
function(){
const morin_khuur_mono = (() => {
  // 馬頭琴 1bit 12fps 48コマ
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
    part(() => rect(31, 16, 7, 22, cyl(31, 7, 0.1, 0.8)));
    part(() => {
      poly([[35, 5], [38, 2.8], [39, 8]], 0.7);
      poly([[29, 20], [30, 11], [27, 10], [20, 16], [16, 15], [16, 11], [24, 6], [30, 5], [31, 2.8], [34, 6], [39, 9], [41, 15], [40, 21]], (x, y) => (x + y > 52 ? 0.72 : 1));
    });
    path([[36, 7], [40, 12], [39, 19]], 1.3, 0);
    path([[35, 9], [37.5, 13], [37, 18]], 0.9, 0);
    seg(34, 8, 36, 12, 0.8, 0.25);
    part(() => ell(27.8, 9.6, 1.1, 1.5, 0), 1);
    ell(27.4, 9, 0.5, 0.5, 1);
    ell(18.3, 12.3, 0.8, 0.8, 0);
    seg(17, 14.2, 21.5, 13, 0.8, 0);
    for (const q of [[23, 24, 31, 25], [45, 29, 38, 30]]) {
      part(() => { seg(q[0], q[1], q[2], q[3], 2.4, 0.55); ell(q[0], q[1], 2.5, 3, [0.15, 0.9]); });
    }
    const half = y => (y - 34) * 0.214;
    part(() => poly([[19, 34], [49, 34], [55, 62], [13, 62]], (x, y) => {
      const left = 19 - half(y), right = 49 + half(y);
      if (x < left + 2.3 || y < 36) return 0.95;
      if (x > right - 2.3 || y > 59.5) return 0.6;
      if (x < left + 3.2 || x > right - 3.2 || y < 37 || y > 58.5) return 0;
      const v = (x - left) / (right - left) + (y - 34) / 70;
      return 0.5 - v * 0.34;
    }));
    for (const s of [-1, 1]) {
      const cx = 34 + s * 10;
      path([[cx, 39], [cx + s * 2, 42], [cx, 46]], 2.6, 1);
      path([[cx, 39], [cx + s * 2, 42], [cx, 46]], 1.2, 0);
    }
    part(() => rr(29, 54, 11, 3, 1, 1), 1.5);
    part(() => rr(31, 59, 7, 3, 1, 0.35), 1.5);
    for (const sx of [32, 36]) {
      const pts = [];
      for (let y = 22; y <= 54.1; y += 2) {
        pts.push([sx + Math.sin((y - 22) / 32 * Math.PI) * Math.sin(t * 8 + (sx === 32 ? 0 : 2)) * 1.3 + 0.5, y]);
      }
      path(pts, 1.8, 0);
      path(pts, 0.6, 1);
    }
    const bx = 5 * Math.sin(t * 2);
    part(() => seg(14 + bx, 52, 55 + bx, 47, 2, u => (u < 0.3 ? 0.4 : 0.8)), 1.8);
    part(() => seg(16 + bx, 54.4, 53 + bx, 50.2, 0.8, 1), 1.2);
    part(() => rr(11 + bx, 50, 5, 6, 1, 0.2), 1.6);
    const note = (x, y, tone) => {
      part(() => { ell(x, y, 2.5, 1.9, tone); rect(x + 0.9, y - 7, 1.6, 7, tone); seg(x + 1.8, y - 6.6, x + 5, y - 3.8, 1.5, tone); }, 2);
    };
    note(9, 33 - (f % 24) / 3, 0);
    note(52, 20 - ((f + 12) % 24) / 3, 0);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return morin_khuur_mono;
},
function(){
const wind_chime_bars_mono = (() => {
  // ウインドチャイム 1bit 12fps 48コマ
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
    path([[14, 14], [34, 6], [54, 14]], 1, 0);
    part(() => ell(34, 6.8, 2.7, 2.7, [0.25, 1.1]));
    for (let i = 0; i < 10; i++) {
      const x = 8.9 + i * 5.4, len = 36 - i * 2.1;
      const d = ((f - i * 3) % N + N) % N;
      const env = d < 20 ? 1 - d / 20 : 0;
      const sw = Math.sin(d * 0.8) * 3.2 * env;
      const top = 22, bot = top + len;
      seg(x + 1.6, 17, x + 1.6 + sw * 0.2, top, 0.8, 0);
      part(() => poly([[x + sw * 0.2, top], [x + 3.4 + sw * 0.2, top], [x + 3.4 + sw, bot], [x + sw, bot]], (xx, y) => {
        const u = xx - (x + sw * (0.2 + 0.8 * (y - top) / len));
        if (d < 6 && (y + d * 5) % 17 < 5) return 1;
        return u < 0.9 ? 1 : u < 1.9 ? 0.75 : u < 2.6 ? 0.45 : 0.15;
      }), 1.7);
      ell(x + 1.7 + sw * 0.2, top + 1.8, 0.7, 0.7, 0);
      if (d < 8) spark(x + 1.7 + sw, bot + 2.5, d < 4 ? 5 : 3);
    }
    part(() => rr(5, 12, 58, 7, 3, (x, y) => (y < 13.8 ? 0.9 : y > 17 ? 0.15 : Math.abs((y + Math.sin(x * 0.25)) % 2.2 - 1.1) < 0.25 ? 0.15 : 0.5)));
    for (let i = 0; i < 10; i++) ell(10.6 + i * 5.4, 16, 0.9, 0.9, 0);
    for (let k = 0; k < 6; k++) {
      const p = ((f + k * 8) % N) / N;
      const x = 7 + p * 53, y = 60 - p * 11 + Math.sin(p * 12 + k) * 2;
      spark(x, y, k % 2 ? 4 : 2);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return wind_chime_bars_mono;
},
function(){
const boombox_mono = (() => {
  // ラジカセ 1bit 12fps 48コマ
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
    const beat = f % 8 < 2 ? 2 : f % 8 < 4 ? 1 : 0;
    part(() => seg(52, 26, 59, 12, 1.2, 0.85), 1.6);
    part(() => ell(59, 12, 1.9, 1.9, [0.1, 0.8]), 1.6);
    part(() => {
      rect(15, 17, 4, 10, cyl(15, 4));
      rect(49, 17, 4, 10, cyl(49, 4));
      rr(15, 15, 38, 6, 2, (x, y) => (y < 17 ? 0.55 : 0.2));
    });
    part(() => { rect(10, 58, 9, 3, 0.25); rect(49, 58, 9, 3, 0.25); });
    part(() => rr(5, 25, 58, 34, 5, (x, y) => (y < 28 ? 1 : y < 33 ? 0.88 : y > 54 ? 0.3 : x > 59 || y > 49 ? 0.55 : 0.75)));
    for (let i = 0; i < 5; i++) {
      const down = Math.floor(f / 12) % 5 === i ? 1 : 0;
      part(() => rect(21 + i * 5.6, 27 + down, 4, 3.2 - down, i === 0 ? 0 : 0.45), 1.3);
    }
    for (const cx of [18, 49]) {
      part(() => ell(cx, 44, 11.5, 11.5, (x, y) => (x + y < cx + 42 ? 0.15 : 0.95)));
      part(() => ell(cx, 44, 8.5 + beat * 0.6, 8.5 + beat * 0.6, (x, y) => {
        const r = Math.hypot(x - cx, y - 44);
        if (Math.abs(r - 6.4) < 0.45) return 0.7;
        return 0.02 + Math.max(0, (cx - x) + (44 - y)) / 30;
      }), 1.5);
      part(() => ell(cx, 44, 3.5 + beat * 0.5, 3.5 + beat * 0.5, [0.45, 1.2]), 1.2);
    }
    part(() => rr(29.5, 33, 10, 14, 1, 0.25), 1.6);
    rect(31, 35, 7, 10, 1);
    rect(31, 35, 7, 2, 0.45);
    for (const cy of [39.5, 43]) {
      ell(34.5, cy, 1.6, 1.6, 0);
      const q = [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]][Math.floor(f / 3) % 4];
      ell(34.5 + q[0], cy + q[1], 0.6, 0.6, 1);
    }
    part(() => rect(29, 49.5, 11, 6, 0), 1.3, 1);
    for (let i = 0; i < 5; i++) {
      const h = 1 + Math.round(1.6 + 1.6 * Math.sin(t * 6 + i * 2));
      rect(30 + i * 1.9, 54.8 - h, 1.1, h, 1);
    }
    const note = (x, y) => part(() => { ell(x, y, 2.6, 2, 0); rect(x + 1, y - 7, 1.6, 7, 0); seg(x + 1.8, y - 6.6, x + 5, y - 3.8, 1.5, 0); }, 2.2, 1);
    const b = p => Math.abs(Math.sin(t * 3 + p)) * 3;
    note(8, 21 - b(0));
    note(28, 12 - b(1.6) * 0.8);
    note(41, 12 - b(3.1) * 0.8);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return boombox_mono;
},
function(){
const pager_beeper_mono = (() => {
  // ポケットベル 1bit 12fps 48コマ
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
    const buzz = f % 32 < 24;
    const dx = buzz ? [-2, 0, 2, 0][f % 4] : 0;
    part(() => rr(20 + dx, 11, 28, 8, 3, (x, y) => (y < 14 ? 0.95 : 0.55)));
    part(() => rr(11 + dx, 16, 46, 40, 10, (x, y) => {
      const u = x - dx;
      if (y > 51.5 || u > 53.5) return 0.1;
      if (u < 14.5 || y < 18.8) return 0.8;
      if ((u - y + 80) % 13 < 0.8) return 0.62;
      return 0.42;
    }));
    seg(15.5 + dx, 30, 15.5 + dx, 42, 1.1, 1);
    seg(17 + dx, 19.3, 26 + dx, 18.6, 1.1, 1);
    part(() => rr(17 + dx, 22, 34, 19, 3, 0.12), 2);
    const glow = buzz && f % 8 < 5;
    rect(19 + dx, 24, 30, 15, (x, y) => {
      const u = x - dx;
      if (y < 25.5) return 0.55;
      if (u > 45 - (y - 24) && u < 48 - (y - 24)) return 1;
      return glow ? 1 : 0.72;
    });
    const pts = [];
    for (let x = 21; x <= 46; x++) {
      const u = x + f * 2;
      const y = 31 + (buzz ? Math.sin(u * 0.7) * 4 * (0.5 + 0.5 * Math.sin((x - 21) / 25 * Math.PI)) : 0);
      pts.push([x + dx, y]);
    }
    path(pts, 1.3, 0);
    for (let k = 0; k < 3; k++) rect(21 + dx + k * 3, 36.2, 2, 2, 0);
    for (const x of [22, 36]) {
      const down = !buzz && f % 8 < 4 && x === 36 ? 1 : 0;
      part(() => rr(x + dx, 45 + down, 11, 6 - down, 2, (a, b) => (b < 47.2 + down ? 1 : b > 49 ? 0.45 : 0.82)), 1.8);
    }
    const on = buzz && f % 4 < 2;
    part(() => ell(50.5 + dx, 45.5, 2.3, 2.3, on ? 1 : 0.1), 1.8);
    if (on) spark(50.5 + dx, 45.5, 5);
    part(() => path([[48 + dx, 56.5], [52 + dx, 60.5], [57 + dx, 59.3]], 1.4, 0.85), 1.6);
    if (buzz) {
      const o = Math.floor(f / 3) % 2;
      for (const s of [-1, 1]) {
        const wave = [];
        for (let y = 24; y <= 46.1; y += 2) wave.push([34 + s * (27 + o + Math.sin(y * 0.9 + f) * 1.2), y]);
        part(() => path(wave, 1.2, 1), 1.6);
      }
      part(() => seg(12, 14, 8, 9, 1.5, 1), 1.6);
      part(() => seg(56, 14, 60, 9, 1.5, 1), 1.6);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return pager_beeper_mono;
},
function(){
const roof_tiles_kawara_mono = (() => {
  // 屋根瓦 1bit 12fps 48コマ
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
    const sweep = f / N * 96 - 14;
    const layerTile = (x0, y0, w, phase) => {
      const top = x => y0 + Math.sin((x - x0) / 15 * TAU + phase) * 3.4;
      const shine = (x, y) => {
        const d = Math.abs(x + (y - y0) * 0.6 - sweep);
        return d < 2 ? 0.45 : d < 5 ? 0.22 : 0;
      };
      part(() => fill(x0, y0 - 4, x0 + w, y0 + 16.5, (x, y) => {
        const r = y - top(x);
        if (r < 0 || r > 12.5) return null;
        const slope = Math.cos((x - x0) / 15 * TAU + phase);
        const base = 0.42 - slope * 0.3;
        if (r > 11) return 0.05;
        if (r > 8.8) return base * 0.5 + shine(x, y);
        if (r > 7.8) return 0;
        if (r < 1.1) return 0.95;
        return base + shine(x, y);
      }), 2);
    };
    layerTile(12, 13, 49, 0.6);
    layerTile(8, 25, 51, 0.6);
    layerTile(14, 38, 49, 0.6);
    part(() => rr(10, 51, 52, 9, 3, (x, y) => (y < 53 ? 0.9 : y > 57 ? 0.15 : 0.4) + (Math.abs(x - sweep - 3) < 3 ? 0.35 : 0)));
    part(() => ell(19, 48, 14, 14, (x, y) => {
      const d = Math.hypot(x - 19, y - 48);
      const light = (19 - x) + (48 - y);
      const glint = Math.abs(x + (y - 48) * 0.6 - sweep) < 3 ? 0.3 : 0;
      if (d > 8.2 && d < 9.2) return 0;
      let k = d > 11.2 ? 0.55 : d > 9.2 ? 0.25 : 0.4;
      k += light > 7 ? 0.28 : light < -7 ? -0.2 : 0;
      return k + glint;
    }), 2.5);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 - 0.5;
      const hx = 19 + Math.cos(a) * 3.4, hy = 48 + Math.sin(a) * 3.4;
      const tail = [[hx, hy]];
      for (let k = 1; k < 8; k++) {
        const q = a + k * 0.22;
        tail.push([19 + Math.cos(q) * (3.6 + k * 0.28), 48 + Math.sin(q) * (3.6 + k * 0.28)]);
      }
      part(() => { ell(hx, hy, 2.3, 2.3, 1); path(tail, 1.3, 1); }, 1.2);
      ell(hx + 0.3, hy + 0.3, 0.6, 0.6, 0);
    }
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU;
      part(() => ell(19 + Math.cos(a) * 10.6, 48 + Math.sin(a) * 10.6, 0.8, 0.8, 1), 1.1);
    }
    for (const p of [[30, 11], [50, 23], [23, 35], [46, 38], [14, 41], [55, 52]]) {
      const d = Math.abs(p[0] - sweep);
      if (d < 8) spark(p[0], p[1], d < 3 ? 7 : 3);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return roof_tiles_kawara_mono;
},
function(){
const rock_salt_block_mono = (() => {
  // 岩塩の塊 1bit 12fps 48コマ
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
    const pulse = 0.5 + 0.5 * Math.sin(t);
    const facet = (pts, base) => poly(pts, (x, y) => {
      const d = Math.hypot(x - 33, (y - 38) * 1.15);
      let k = base;
      if (d < 3 + pulse * 4) k += 0.45;
      else if (d < 7 + pulse * 5) k += 0.22;
      else if (d < 12 + pulse * 5) k += 0.1;
      if ((Math.floor(x * 1.4) * 7 + Math.floor(y * 1.4) * 13) % 37 === 0) k += 0.3;
      return k;
    });
    part(() => {
      facet([[13, 24], [28, 27], [27, 56], [12, 49], [9, 36]], 0.66);
      facet([[28, 27], [48, 23], [51, 53], [27, 56]], 0.48);
      facet([[48, 23], [58, 32], [56, 47], [51, 53]], 0.25);
      facet([[13, 24], [23, 10], [35, 14], [28, 27]], 0.84);
      facet([[35, 14], [44, 8], [48, 23], [28, 27]], 0.94);
      facet([[44, 8], [58, 32], [48, 23]], 0.62);
    }, 2.6);
    const ridge = (p, w = 0.9) => {
      path(p, w + 1, 0);
      path(p.map(q => [q[0] - 0.6, q[1] - 0.4]), 0.7, 1);
    };
    ridge([[13, 24], [28, 27], [48, 23]]);
    ridge([[28, 27], [27, 55]]);
    ridge([[28, 27], [35, 14], [48, 23], [51, 52]]);
    path([[32, 38], [38, 46], [46, 43]], 0.8, 1);
    path([[16, 32], [18, 44]], 0.8, 1);
    path([[36, 30], [41, 34], [44, 31]], 0.7, 1);
    for (const c of [[[5, 56], [10, 49], [17, 53], [18, 60], [8, 61]], [[45, 54], [53, 49], [59, 55], [55, 62], [47, 60]], [[22, 58], [27, 55], [31, 59], [28, 63], [23, 62]]]) {
      part(() => poly(c, (x, y) => (y < c[1][1] + 4 ? 0.92 : x < c[2][0] - 3 ? 0.66 : 0.34)));
      seg(c[0][0] + 1, c[0][1], c[1][0], c[1][1] + 1, 0.8, 1);
    }
    for (const q of [[37, 61], [41, 58], [61, 60], [33, 61.5]]) part(() => rect(q[0], q[1], 2, 2, 0.75), 1.6);
    const stars = [[23, 12], [44, 10], [13, 25], [48, 24], [56, 33], [28, 28], [11, 50], [53, 51]];
    stars.forEach((p, i) => {
      const d = (f + i * 17) % 24;
      if (d < 9) spark(p[0], p[1], d < 3 || d > 5 ? 3 : 7);
    });
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % N) / N;
      const a = i * 1.05 + 3.4;
      part(() => ell(33 + Math.cos(a) * (24 + p * 5), 34 + Math.sin(a) * (24 + p * 3), 0.8, 0.8, 1), 1.3);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return rock_salt_block_mono;
},
function(){
const auto_battle_toggle_mono = (() => {
  // オート戦闘ボタン 1bit 12fps 48コマ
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
    const p = f % 24 < 8 ? 1 : 0;
    part(() => ell(34, 34, 28 + p * 0.6, 28 + p * 0.6, (x, y) => {
      const d = Math.hypot(x - 34, y - 34);
      const v = (34 - x) + (34 - y) + (f % 24 < 8 ? 14 : f % 24 < 16 ? 4 : 0);
      if (d > 25.2 && d < 26) return 0;
      return v > 26 ? 1 : v > -6 ? 0.8 : v > -26 ? 0.55 : 0.3;
    }), 2.5);
    part(() => ell(34, 34, 23.5, 23.5, (x, y) => {
      const d = Math.hypot(x - 34, y - 34);
      if (d > 21.5) return y < 34 ? 0 : 0.9;
      const v = Math.hypot(x - 27, y - 24);
      return v < 9 ? 0.42 : v < 19 ? 0.28 : v < 29 ? 0.18 : 0.06;
    }), 2);
    const sword = dir => {
      rot(dir * 0.72, 34, 34, 0, 0, () => {
        part(() => fill(27, 16, 41, 51, (xx, yy) => {
          const x = xx - 34, y = yy - 34;
          if (y >= -17 && y < 5) {
            const hw = y < -12 ? (y + 18) * 0.55 : 2.8;
            if (Math.abs(x) <= hw) return x < -0.45 ? 1 : x < 0.45 ? 0 : 0.75;
            return null;
          }
          if (y >= 5 && y < 8) return Math.abs(x) <= 6.2 ? (y < 6.2 ? 1 : 0.5) : null;
          if (y >= 8 && y < 13) return Math.abs(x) <= 1.7 ? ((y * 1.1) % 2 < 0.8 ? 0 : 0.6) : null;
          if (Math.hypot(x, y - 14.5) <= 2.4) return x + y - 14.5 < 0 ? 1 : 0.5;
          return null;
        }), 2.2);
      });
    };
    sword(-1);
    sword(1);
    const spin = f / N * TAU;
    for (let k = 0; k < 2; k++) {
      const a0 = spin + k * Math.PI - 0.3;
      part(() => {
        fill(13, 13, 55, 55, (x, y) => {
          const d = Math.hypot(x - 34, y - 34);
          if (d < 16.2 || d > 20.4) return null;
          let q = (Math.atan2(y - 34, x - 34) - a0) % TAU;
          if (q < 0) q += TAU;
          if (q > 1.9) return null;
          return q < 0.5 ? 0.45 : q < 0.95 ? 0.75 : 1;
        });
        const a1 = a0 + 1.85;
        const P = (r, a) => [34 + Math.cos(a) * r, 34 + Math.sin(a) * r];
        poly([P(13, a1), P(23.8, a1), P(18.5, a1 + 0.5)], 1);
      }, 2.2);
    }
    if (p) {
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + k * Math.PI / 2;
        spark(34 + Math.cos(a) * 29, 34 + Math.sin(a) * 29, f % 8 < 4 ? 6 : 3);
      }
    }
    const s = (f % 24) - 12;
    if (s >= 0 && s < 8) spark(34, 34, s < 4 ? 8 : 3);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return auto_battle_toggle_mono;
},
function(){
const soap_bubble_swarm_mono = (() => {
  // シャボン玉の群れ 1bit 12fps 48コマ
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
    const list = [
      [20, 10, 0.34], [46, 9, 0.62], [36, 7, 0.06], [50, 6.5, 0.2], [16, 6, 0.74], [32, 8.5, 0.48], [45, 5, 0.88], [24, 5, 0.14]
    ];
    list.forEach((b, i) => {
      const p = (b[2] + f / N) % 1;
      const x = b[0] + Math.sin(p * TAU * 2 + i) * 3;
      const y = 52 - p * 37;
      if (p < 0.84) {
        const r = b[1] * Math.min(1, 0.4 + p * 2.2);
        const rx = r + Math.sin(t * 4 + i) * 0.6, ry = r - Math.sin(t * 4 + i) * 0.6;
        part(() => ell(x, y, rx, ry, (xx, yy) => {
          const nx = (xx - x) / rx, ny = (yy - y) / ry, d = nx * nx + ny * ny;
          const a = ((Math.atan2(ny, nx) / TAU + 1 + f / N + i * 0.17) * 7) % 7;
          if (d > 0.7) return [0.15, 0.35, 0.55, 0.75, 0.95, 0.6, 0.3][Math.floor(a)];
          if (d > 0.45) return nx + ny > 0 ? 0.72 : 0.9;
          return nx + ny > 0.3 ? 0.9 : 1;
        }), 2);
        const arc = [];
        for (let q = 3.5; q <= 4.55; q += 0.21) arc.push([x + Math.cos(q) * rx * 0.55, y + Math.sin(q) * ry * 0.55]);
        path(arc, r > 6 ? 1.7 : 1.1, 0);
        path(arc, r > 6 ? 0.6 : 0.4, 1);
        ell(x + r * 0.42, y + r * 0.42, 0.9, 0.9, 0);
        ell(x + r * 0.42 - 0.3, y + r * 0.42 - 0.3, 0.5, 0.5, 1);
      } else {
        const k = (p - 0.84) / 0.16;
        const reach = 3 + k * 7;
        for (let q = 0; q < 8; q++) {
          const a = q * TAU / 8 + 0.3;
          const sx = x + Math.cos(a) * reach, sy = y + Math.sin(a) * reach;
          if (sy > 3) part(() => seg(sx, sy, sx + Math.cos(a) * 1.4, sy + Math.sin(a) * 1.4, 1, 1), 1.4);
        }
        const r = k < 0.5 ? 4 : 2;
        part(() => poly([[x, y - r - 1], [x + 1.6, y - 1.4], [x + r + 1, y], [x + 1.6, y + 1.6], [x, y + r + 1], [x - 1.4, y + 1.6], [x - r - 1, y], [x - 1.4, y - 1.4]], 1), 2);
      }
    });
    for (let i = 0; i < 5; i++) {
      const p = (f / N + i * 0.2) % 1;
      const x = 10 + i * 12, y = 61 - p * 30;
      part(() => ell(x, y, 1.1, 1.1, 1), 1.4);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return soap_bubble_swarm_mono;
},
function(){
const ruyi_staff_mono = (() => {
  // 如意棒 1bit 12fps 48コマ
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
    const L = 30 + 6 * Math.sin(t), a = Math.PI / 4;
    const growing = Math.cos(t);
    const glint = -L + ((f % 24) / 24) * L * 2;
    rot(a, 34, 34, 0, 0, () => {
      part(() => rect(30.2, 34 - L + 3, 7.6, L * 2 - 6, (xx, yy) => {
        const x = xx - 34, y = yy - 34;
        if (Math.abs(y - glint) < 2 && x < 1) return 1;
        return x < -2.4 ? 0.55 : x < -1.1 ? 0.95 : x < 1.2 ? 0.34 : x < 2.4 ? 0.18 : 0.05;
      }), 2.2);
      for (const s of [-1, 1]) {
        part(() => fill(28, 34 + Math.min((L - 11) * s, L * s), 40, 34 + Math.max((L - 11) * s, L * s), (xx, yy) => {
          const x = xx - 34, y = yy - 34, u = y * s - (L - 11);
          if (u < 0 || u > 11) return null;
          const hw = u < 2.2 || u > 8.4 ? 5.6 : 4.4;
          if (Math.abs(x) > hw) return null;
          if ((u > 2.2 && u < 2.9) || (u > 7.7 && u < 8.4)) return 0;
          let k = x < -3 ? 0.75 : x < -1 ? 1 : x < 1.6 ? 0.75 : x < 3.4 ? 0.5 : 0.25;
          if (u > 3.4 && u < 7.4 && Math.abs(Math.abs(x) - (1.6 + Math.sin(u * 2) * 0.9)) < 0.55) return 0;
          if (Math.abs(y - glint) < 3) k += 0.35;
          return k;
        }), 2.2);
      }
    });
    for (const s of [-1, 1]) {
      const ex = 34 - Math.sin(a) * L * s, ey = 34 + Math.cos(a) * L * s;
      const d = (f + (s > 0 ? 12 : 0)) % 24;
      if (d < 9) spark(ex, ey, d < 3 || d > 5 ? 5 : 9);
      if (Math.abs(growing) > 0.5) {
        const dir = growing > 0 ? -1 : 1;
        for (const off of [-9, 9]) {
          const bx = 34 - Math.sin(a) * (L - 7) * s + Math.cos(a) * off;
          const by = 34 + Math.cos(a) * (L - 7) * s + Math.sin(a) * off;
          const vx = -Math.sin(a) * s * dir, vy = Math.cos(a) * s * dir;
          part(() => seg(bx, by, bx + vx * 6, by + vy * 6, 1.2, 1), 1.5);
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % N) / N;
      const y = -L + p * L * 2, off = (i % 2 ? 1 : -1) * (7 + Math.sin(p * TAU) * 2);
      part(() => ell(34 + Math.cos(a) * off - Math.sin(a) * y, 34 + Math.sin(a) * off + Math.cos(a) * y, 0.8, 0.8, 1), 1.3);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return ruyi_staff_mono;
},
function(){
const mosquito_net_mono = (() => {
  // 蚊帳 1bit 12fps 48コマ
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
    const sway = x => Math.sin(x * 0.17 - t) * 1.8;
    for (const q of [[12, 17, 6, 5], [56, 17, 62, 5], [20, 11, 17, 4], [48, 11, 51, 4]]) {
      seg(q[0], q[1], q[2], q[3], 1, 0);
      part(() => ell(q[2], q[3], 1.5, 1.5, [0.4, 1.1]), 1.6);
    }
    part(() => fill(6, 16, 62, 61, (x, y, X, Y) => {
      const k = (y - 17) / 40;
      const sx = sway(y * 0.9) * k;
      if (x < 12 - k * 4 + sx || x > 56 + k * 4 + sx) return null;
      if (y < 17 || y > 58 + sway(x)) return null;
      const u = x - sx * 1.5;
      const fold = Math.sin(u * 0.42 + sway(x) * 0.4);
      const mesh = (X + Math.round(sx * 2)) % 5 === 0 || Y % 5 === 0;
      const pillow = Math.hypot((x - 22) / 7, (y - 45) / 3.6);
      const bed = y > 45 && x > 14 && x < 54 && y < 56.5;
      if (pillow < 1) return pillow > 0.82 ? 0 : mesh ? 0.6 : 1;
      if (bed) {
        if (y < 46 || y > 55.6 || x < 15 || x > 53 || (x > 18 && Math.abs(y - 49) < 0.45)) return 0;
        return mesh ? 0.6 : y > 53 ? 0.82 : 1;
      }
      const base = fold > 0.7 ? 0.82 : fold < -0.6 ? 0.25 : 0.55;
      return mesh ? (base > 0.5 ? 0.12 : 0.9) : base;
    }), 2.2);
    part(() => poly([[20, 10], [48, 10], [56, 17], [12, 17]], (x, y, X, Y) => ((X % 5 === 0 || Y % 5 === 0) ? 0.2 : 0.9)), 2);
    part(() => {
      seg(20, 10, 48, 10, 2.2, 0.3);
      seg(20, 10, 12, 17, 2.2, 0.3);
      seg(48, 10, 56, 17, 2.2, 0.3);
      rect(11, 15.8, 47, 3.4, (x, y) => (y < 16.9 ? 1 : y < 18 ? 0.45 : 0.12));
    }, 1.8);
    for (const s of [0, 1]) {
      const edge = [];
      for (let y = 19; y <= 56; y += 3) {
        const k = (y - 17) / 40, sx = sway(y * 0.9) * k;
        edge.push([(s ? 56 + k * 4 : 12 - k * 4) + sx, y]);
      }
      part(() => path(edge, 2.2, 0.3), 1.6);
    }
    part(() => fill(8 + sway(52), 54, 60 + sway(52), 63, (x, y) => {
      const r = y - (58 + sway(x));
      return r < -1.7 || r > 1.7 ? null : r < -0.6 ? 1 : r < 0.6 ? 0.4 : 0.12;
    }), 1.8);
    for (let i = 0; i < 3; i++) {
      const d = (f + i * 16) % 48;
      const x = 6 + d * 0.3 + i * 2, y = 30 + i * 9 + Math.sin(d * 0.4) * 2;
      if (d < 14) part(() => seg(x - 1.4, y, x + 2.4, y, 0.9, 1), 1.3);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return mosquito_net_mono;
}
]);
