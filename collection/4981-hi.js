window.pixelBatch("4981-hi",[
function(){
const serpent_horn_hi = (() => {
  // 蛇形の古管セルパン　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const px = u => (u + M + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }

  const GOLD = ["#4e2c08", "#7a4a10", "#b97c16", "#eab22c", "#ffdc5c", "#fff6b4"];
  const GR = ramp(GOLD);
  const gold = (bias) => { const r = ramp(GOLD); return (u, v, x, y, nx, ny, nz) => { const l = -0.42 * nx - 0.52 * ny + 0.72 * nz; return pick(r, l * 0.86 + (l > 0.78 ? 0.2 : 0) + (l < -0.2 ? 0.22 : 0) + (noise(x * 3, y * 3) - 0.5) * 0.08 + (bias || 0), x, y); }; };
  const PTS = [[17, 17], [24, 14], [31, 18], [33, 25], [28, 31], [19, 34], [13, 41], [13, 50], [19, 57], [29, 59], [38, 54], [42, 46], [47, 40], [53, 40], [57, 36], [57, 30]];
  const horn = mk(() => {
    const hide = ramp(["#0c0812", "#120d18", "#241c30", "#3a304a", "#5c5070", "#9688ac", "#c8bcd8"]);
    const leather = (u, v, x, y, nx, ny, nz, t, s) => {
      const len = t * 118;
      const wrap = (len + s * 2.4) % 3.3;
      let l = (-0.42 * nx - 0.52 * ny + 0.72 * nz) * 0.78 + 0.02 + (smooth(x * 0.5, y * 0.5) - 0.5) * 0.22 + speck(0.12)(u, v, x, y);
      if (wrap < 0.45) l -= 0.2; else if (wrap < 0.9) l += 0.1;
      if (Math.abs(s + 0.45) < 0.09 && (len % 1.6) < 0.8) l += 0.3;
      return pick(hide, l, x, y);
    };
    grp(() => tube([[5, 28], [8, 21], [12, 17], [18, 17]], 1.15, 1.35, gold(0.04)));
    grp(() => {
      tube([[3, 30], [6, 27]], 2.4, 1.2, gold());
      ell(3.4, 29.7, 1.8, 1.8, gold(0.1)); ell(3.4, 29.7, 0.8, 0.8, "#4e2c08");
    });
    grp(() => tube(PTS, 2.6, 6.2, leather));
    for (const i of [1, 4, 7, 10, 13]) {
      const a = PTS[i - 1], b = PTS[i + 1], p = PTS[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      const r = 2.8 + 3.4 * i / 15, nx = -dy / l, ny = dx / l;
      grp(() => {
        tube([[p[0] - nx * r, p[1] - ny * r], [p[0] + nx * r, p[1] + ny * r]], 1.15, 1.15, gold());
        for (const k of [-0.55, 0.05, 0.6]) dot(p[0] + nx * r * k, p[1] + ny * r * k, "#5a3408", 2, 2);
      });
    }
    grp(() => {
      poly([[51, 31], [49.6, 26], [47, 22], [67, 20], [64.4, 25], [63, 31]], (u, v, x, y) => {
        const q = (u - 47 - (v - 22) * 0.28) / (20 - (v - 22) * 0.9);
        return pick(GR, 1.02 - Math.abs(q - 0.32) * 1.45 + (q > 0.8 ? 0.34 : 0) + (noise(x * 8, 9) - 0.5) * 0.12, x, y);
      });
      ln(50.6, 27.4, 63.6, 26.6, "#7a4a10", 2); ln(50.8, 28.4, 63.4, 27.6, "#fff6b4", 1);
      ln(51.6, 30.4, 62.6, 30.2, "#7a4a10", 1);
    });
    grp(() => {
      ell(57, 21, 10.2, 4.5, gold(0.1));
      ell(57, 21.4, 7.7, 2.9, "#2a1420");
      ell(57, 22.4, 4.7, 1.5, sh(["#2a1420", "#5a2c28", "#8a4c34"], null, 0.1));
    });
    ln(49, 20.4, 53, 18, "#fff6b4", 1); dot(8, 23.6, "#fff6b4", 3, 2); ln(50, 24.4, 50.8, 27, "#fffbe0", 2);
  }, false);
  function note(u, v, c, hi, dk) {
    grp(() => {
      ell(u + 1, v + 4.6, 1.7, 1.3, (a, b) => (a + b < u + v + 5 ? C(hi) : C(c)));
      box(u + 1.8, v - 0.4, u + 2.9, v + 4.6, c);
      tube([[u + 2.6, v - 0.2], [u + 4, v + 1], [u + 4.6, v + 2.8]], 0.75, 0.35, c);
      dot(u + 0.5, v + 4.1, "#ffffff", 2, 1); dot(u + 2.4, v + 3.4, dk, 2, 3);
    });
  }
  function scene(f, ph) {
    put(horn);
    const g = (f % 24) / 24;
    if (g < 0.7) {
      const k = g / 0.7 * 14, i = Math.floor(k), q = k - i, a = PTS[i], b = PTS[i + 1];
      const r = 2.6 + 3.6 * k / 15;
      const u = a[0] + (b[0] - a[0]) * q - r * 0.35, v = a[1] + (b[1] - a[1]) * q - r * 0.45;
      dot(u, v, "#f0e8ff", 3, 2); dot(u + 0.8, v + 0.8, "#9688ac", 2, 2);
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const u = 49 - p * 14 + Math.sin(p * 9 + i) * 2, v = 14 - p * 5 + (i % 2) * 2;
      if (i !== 1) note(u - 2, v - 5, i ? "#6a4ad8" : "#8a6ae8", "#d8c8ff", "#4a2ca0");
      else {
        const r = 2 + p * 2;
        grp(() => {
          ell(u, v, r + 0.4, r + 0.4, (a, b, x, y) => {
            const d = Math.hypot(a - u, b - v) / (r + 0.4);
            if (d > 0.74) return C(a - u + b - v > 0 ? "#3c5cc8" : "#7a9cf0");
            if (d > 0.55 && ((x + y) & 1)) return C("#b8ccff");
            return 0;
          });
        }, false);
        dot(u - r * 0.35, v - r * 0.35, "#ffffff", 3, 2); dot(u + r * 0.4, v + r * 0.4, "#c8d8ff", 2, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return serpent_horn_hi;
},
function(){
const jacks_game_hi = (() => {
  // ジャックスとゴム球　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function spark(u, v, r, c1, c2) {
    const x = Math.round(px(u)), y = Math.round(px(v)), R = D(r);
    const a = C(c1 || "#ffcf3f"), b = C(c2 || "#fff6c8"), w = C("#ffffff");
    for (let k = 1; k <= R; k++) {
      const c = k > R * 0.6 ? a : b, t = k < R * 0.45 ? 2 : 1;
      stamp(x - k, y, 1, t, c); stamp(x + k, y, 1, t, c); stamp(x, y - k, t, 1, c); stamp(x, y + k, t, 1, c);
    }
    for (let k = 1; k <= R * 0.35; k++) {
      stamp(x - k, y - k, 1, 1, a); stamp(x + k, y - k, 1, 1, a); stamp(x - k, y + k, 1, 1, a); stamp(x + k, y + k, 1, 1, a);
    }
    stamp(x - 1, y - 1, 3, 3, w);
  }

  const STEEL = ["#343a5a", "#4a5070", "#7a84a4", "#b4c0da", "#dce6fa", "#ffffff"];
  const RED = ["#4a0612", "#6e0c1c", "#a81628", "#dc2c36", "#f85448", "#ff8a70", "#ffc4b0"];
  const SPOTS = [[11, 56], [27, 62], [45, 58], [61, 60], [20, 48], [55, 47]];
  const SR = ramp(STEEL);
  const jacks = SPOTS.map(([u, v]) => mk(() => {
    const metal = (a, b, x, y, nx, ny, nz) => {
      const l = -0.42 * nx - 0.52 * ny + 0.72 * nz;
      return pick(SR, l * 0.82 + (l > 0.8 ? 0.3 : 0) + (ny > 0.55 ? 0.25 : 0) + (noise(x * 3, y * 3) - 0.5) * 0.08, x, y);
    };
    grp(() => { tube([[u - 6, v - 3], [u + 6, v + 3]], 1.15, 1.15, metal); tube([[u - 6, v + 3], [u + 6, v - 3]], 1.15, 1.15, metal); });
    grp(() => tube([[u, v - 7], [u, v + 5]], 1.25, 1.25, metal));
    for (const [dx, dy] of [[-6, -3], [6, 3], [0, -7]]) grp(() => ell(u + dx, v + dy, 2.1, 2.1, metal));
    grp(() => { ell(u, v, 2.5, 2.5, metal); ell(u, v, 1, 1, "#7a84a4"); });
    dot(u - 1, v - 1.2, "#ffffff", 2, 2); dot(u - 0.6, v - 7.6, "#ffffff", 2, 2); dot(u - 6.6, v - 3.6, "#ffffff", 2, 2);
  }, false));
  const balls = [0, 1, 2].map(sq => mk(() => {
    const r = ramp(RED), cy = 40 + sq, rx = 10 + sq, ry = 10 - sq;
    ell(36, cy, rx, ry, (a, b, x, y, nx, ny, nz) => {
      let l = -0.42 * nx - 0.52 * ny + 0.72 * nz + (smooth(x * 0.35, y * 0.35) - 0.5) * 0.1;
      if (ny > 0.45 && nx > -0.2 && nx * nx + ny * ny > 0.74) l += 0.28;
      const seam = Math.abs(ny - nx * 0.28 - 0.12 - nx * nx * 0.18);
      if (seam < 0.045) l -= 0.22; else if (seam < 0.1) l += 0.1;
      return pick(r, l, x, y);
    });
    ell(32, cy - 4, 2.6, 1.8, sh(["#ff8a70", "#ffc4b0", "#ffe8e0"], null, 0.35));
    dot(31, cy - 4.8, "#ffffff", 4, 3); dot(34.4, cy - 2, "#ffd6cc", 2, 2);
  }));
  function scene(f, ph) {
    const gone = Math.floor(f / 8);
    SPOTS.forEach(([u, v], i) => {
      const order = [4, 1, 5, 0, 3, 2].indexOf(i);
      const t = (f % 16) / 16, h = 4 * t * (1 - t);
      if (order >= gone) {
        for (let k = -5; k <= 5; k += 1) dot(u + k, v + 6, "#8a86a8", 3, 1);
        put(jacks[i]);
      } else if (order === gone - 1 && f % 8 < 5) {
        const d = f % 8;
        spark(u, v - d, 3.4 - d * 0.5, "#ffcf3f", "#fff6c8");
        for (const s of [-1, 1]) { dot(u + s * (3 + d), v - 2 - d, "#8fd0ff", 3, 3); dot(u + s * (2 + d), v + 2, "#ffcf3f", 2, 2); dot(u + s * (5 + d * 0.6), v - 5 + d * 0.4, "#c8ecff", 2, 2); }
      }
    });
    const t = (f % 16) / 16;
    const h = 4 * t * (1 - t);
    const by = 50 - h * 33;
    const sq = f % 16 === 0 ? 2 : f % 16 === 1 || f % 16 === 15 ? 1 : 0;
    const half = 7.5 - h * 4;
    ell(36, 63, half, 1.1, (a, b, x, y) => (Math.abs(a - 36) > half * 0.7 && ((x + y) & 1) ? 0 : C(Math.abs(a - 36) < half * 0.5 ? "#6a6688" : "#8a86a8")));
    put(balls[sq], 0, D(by - 40));
    if (sq === 2) for (const s of [-1, 1]) { ln(36 + s * 14, 60, 36 + s * 17, 57, "#ff8a70", 2); ln(36 + s * 14, 63, 36 + s * 18, 62, "#ffc4b0", 2); }
    if (h > 0.3 && f % 16 < 8) for (const u of [31, 36, 41]) { ln(u, by + 12, u, by + 14, "#ffb4a4", 2); ln(u, by + 14.4, u, by + 16.4, "#ffd8d0", 1); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jacks_game_hi;
},
function(){
const microcar_ev_hi = (() => {
  // 一人乗り超小型車　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const woodH = a => (u, v, x, y) => (Math.sin(y * 1.5 + smooth(x * 0.07, y * 0.12) * 9) > 0.72 ? -a : (smooth(x * 0.12, y * 0.8) - 0.5) * a);
  const weave = a => (u, v, x, y) => (((x >> 1) ^ (y >> 1)) & 1 ? a : -a);

  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function puff(u, v, r, dark, light, mid) {
    const d = C(dark || "#bfc9e0"), l = C(light || "#ffffff"), m = C(mid || "#e2e8f6");
    const R = r + 0.4;
    area(u - R, v - R, u + R, v + R, (a, b, x, y) => {
      const nx = (a - u) / R, ny = (b - v) / R, q = nx * nx + ny * ny + (smooth(x * 0.45, y * 0.45) - 0.5) * 0.5;
      if (q > 1) return 0;
      if (q > 0.72 && ((x + y) & 1) && nx + ny > 0) return 0;
      const s = nx + ny + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.4;
      return s < -0.35 ? l : s < 0.55 ? m : d;
    });
  }

  const BLUE = ["#173e66", "#245a8a", "#3484b4", "#52b0d8", "#86d6ee", "#c6f4ff", "#ffffff"];
  const X0 = 33;
  const bodyL = mk(() => {
    const x = X0, blue = ramp(BLUE);
    grp(() => {
      area(x - 28, 8, x + 29, 54, (a, b, i, j) => {
        const nx = (a - x) / (a > x ? 27 : 25), ny = (b - 36) / (b < 36 ? 25 : 22);
        const d = nx * nx + ny * ny;
        if (d > 1.02 || b > 54) return 0;
        let l = 0.3 - 0.35 * nx - 0.45 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - d));
        if (d > 0.78 && d < 0.86 && ny < -0.2 && nx < 0.3) l += 0.3;
        if (ny > 0.35 && ny < 0.5) l -= 0.1;
        return pick(blue, l * 0.9 + (noise(i * 2, j * 2) - 0.5) * 0.04, i, j);
      });
      box(x - 22.5, 48.6, x + 23.5, 50.6, "#f4fbff"); box(x - 22.5, 50.6, x + 23.5, 53.6, BLUE[1]); ln(x - 20, 53, x + 21, 53, BLUE[0], 2);
    });
    grp(() => {
      const glass = ramp(["#1c4264", "#2e5a80", "#4a86ac", "#7cc0dc", "#b4ecfa", "#eafcff"]);
      poly([[x - 9, 18], [x - 2, 15.2], [x + 3, 14], [x + 10, 15.6], [x + 15, 19], [x + 22, 28], [x + 23, 36], [x - 11, 37]], (a, b, i, j) => {
        const k = (a - x) + b;
        return pick(glass, 0.98 - (k - 14) / 46 + (Math.abs(k - 33) < 1.4 || Math.abs(k - 37) < 0.6 ? 0.24 : 0), i, j);
      });
      grp(() => poly([[x - 7, 37], [x - 7, 30], [x - 4.6, 28], [x - 3, 31], [x - 3, 37]], sh(["#3a2c50", "#5c4c74", "#7c6c94"], weave(0.1), 0.1)), false);
      grp(() => {
        poly([[x - 3, 37], [x - 1.5, 33], [x + 6, 33], [x + 9, 37]], sh(["#a83c34", "#e8604a", "#ff9478"], weave(0.08), 0.15));
        ell(x + 2, 29, 4.6, 4.6, sh(["#a8684a", "#c9855c", "#f0b184", "#ffd6ac"], null, 0.3));
        poly([[x - 3, 29], [x - 3.4, 25], [x - 1, 22.6], [x + 3, 21.8], [x + 6.6, 24], [x + 7.4, 26], [x + 4, 25.6], [x + 0.6, 27], [x - 0.8, 29.6]], sh(["#3a1c18", "#5a3428", "#8a5a40"], woodH(0.2), 0.3));
        box(x + 3.4, 28, x + 5, 30, "#251728"); dot(x + 3.8, 28.4, "#ffffff", 1, 1);
        dot(x + 5.2, 30.8, "#f08a78", 2, 1); ln(x + 4, 32, x + 5.4, 31.8, "#8a3c30", 1);
        ln(x + 8, 33.6, x + 11, 31.4, "#3c3450", 3);
      });
      ln(x + 13, 20, x + 8, 34, "#e8fdff", 2); ln(x + 16, 22, x + 13, 30, "#e8fdff", 1);
    });
    ln(x - 14, 22, x - 14, 48, BLUE[1], 2); ln(x - 13.2, 22, x - 13.2, 48, BLUE[5], 1);
    ln(x + 12, 38, x + 12, 48, BLUE[1], 2); ln(x + 12.8, 38, x + 12.8, 48, BLUE[4], 1);
    box(x + 4.6, 39.6, x + 9, 41.8, "#f4fbff"); ln(x + 4.8, 42.2, x + 9, 42.2, BLUE[1], 1);
    grp(() => { ell(x + 23, 41, 2.7, 3.3, sh(["#c08010", "#e0a020", "#ffd84a", "#fff6b0", "#ffffff"], null, 0.2)); ln(x + 23, 39, x + 23, 43.4, "#e0a020", 1); });
    grp(() => ell(x - 18, 40, 3.6, 3.6, sh(["#9ab0c8", "#c8d8e4", "#e8f2f8", "#ffffff"], null, 0.3)));
    ln(x - 10, 12.4, x - 2, 10.8, "#e8fdff", 2); ln(x - 18, 18, x - 13, 13.8, "#e8fdff", 2);
  }, false);
  const wheelL = [6, 8].map(r => mk(() => {
    const tire = ramp(["#100c18", "#171322", "#2c2740", "#474060", "#6a6288"]);
    grp(() => ell(36, 55, r, r, (a, b, x, y, nx, ny) => {
      const d = Math.hypot(nx, ny), ang = Math.atan2(ny, nx);
      let l = 0.45 - nx * 0.3 - ny * 0.45;
      if (d > 0.82 && Math.sin(ang * 16) > 0.5) l -= 0.3;
      if (d > 0.7 && d < 0.78) l += 0.25;
      return pick(tire, l, x, y);
    }));
    ell(36, 55, r - 3, r - 3, sh(["#5c6484", "#7c84a0", "#bac4da", "#f2f6ff", "#ffffff"], null, 0.2));
  }, false));
  function wheel(u, r, a) {
    put(wheelL[r > 7 ? 1 : 0], D(u - 36), 0);
    for (let k = 0; k < 3; k++) ln(u, 55, u + Math.cos(a + k * 2.09) * (r - 3.6), 55 + Math.sin(a + k * 2.09) * (r - 3.6), "#4a5070", 2);
    dot(u, 55, "#f2f6ff", 3, 3);
  }
  function scene(f, ph) {
    const dx = f < 26 ? 0 : f < 36 ? (f - 25) * 0.6 : 6 * (48 - f) / 12;
    const bob = f >= 26 && f < 36 ? (f % 2) : 0;
    const x = 33 + dx, b = bob;
    ell(x, 63.4, 27, 1.3, (a, c, i, j) => (((i + j) & 1) && Math.abs(a - x) > 18 ? 0 : C("#8a90b0")));
    wheel(x - 8, 6, dx * 0.8); wheel(x + 22, 6, dx * 0.8);
    put(bodyL, D(dx), D(b));
    const lit = f % 8 < 5;
    ell(x - 18, 40 + b, 2.1, 2.1, sh(lit ? ["#149c48", "#3ef07a", "#b4ffc8", "#e0ffe8"] : ["#0c5c30", "#1e8a4a", "#54c87c"], null, 0.25));
    if (lit && f < 26) {
      for (const [a, c] of [[0, -6], [-5, -4], [-5, 5], [-6, 0]]) ln(x - 18 + a * 0.8, 40 + b + c * 0.8, x - 18 + a * 1.15, 40 + b + c * 1.15, "#3ef07a", 2);
      dot(x - 18.6, 39.4 + b, "#ffffff", 2, 2);
    }
    wheel(x - 15, 8, dx * 0.8); wheel(x + 15, 8, dx * 0.8);
    if (f >= 26 && f < 37) {
      for (const [v, l] of [[24, 4], [33, 6], [44, 3]]) { ln(x - 27 - l * 0.7 + (f % 2), v, x - 27 + (f % 2), v, "#8fc8e8", 2); ln(x - 28 - l * 0.6, v + 1, x - 28, v + 1, "#c8e8f8", 1); }
      puff(x - 25, 58, 2.2, "#98a0bc", "#f4f6ff", "#c8d0e0");
      puff(x - 28.6, 56.6, 1.2, "#98a0bc", "#f4f6ff", "#c8d0e0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microcar_ev_hi;
},
function(){
const tofu_shop_hi = (() => {
  // 町の豆腐屋　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const woodH = a => (u, v, x, y) => (Math.sin(y * 1.5 + smooth(x * 0.07, y * 0.12) * 9) > 0.72 ? -a : (smooth(x * 0.12, y * 0.8) - 0.5) * a);
  const woodV = a => (u, v, x, y) => (Math.sin(x * 1.5 + smooth(x * 0.12, y * 0.07) * 9) > 0.72 ? -a : (smooth(x * 0.8, y * 0.12) - 0.5) * a);
  const weave = a => (u, v, x, y) => (((x >> 1) ^ (y >> 1)) & 1 ? a : -a);

  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function warp(L, rowDx, colDy, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = dx + (rowDx ? rowDx(y) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (!c) continue;
        const tx = x + ox, ty = y + dy + (colDy ? colDy(x) : 0);
        if (tx > 0 && ty > 0 && tx < S - 1 && ty < S - 1) cur[ty * S + tx] = c;
      }
    }
  }
  function puff(u, v, r, dark, light, mid) {
    const d = C(dark || "#bfc9e0"), l = C(light || "#ffffff"), m = C(mid || "#e2e8f6");
    const R = r + 0.4;
    area(u - R, v - R, u + R, v + R, (a, b, x, y) => {
      const nx = (a - u) / R, ny = (b - v) / R, q = nx * nx + ny * ny + (smooth(x * 0.45, y * 0.45) - 0.5) * 0.5;
      if (q > 1) return 0;
      if (q > 0.72 && ((x + y) & 1) && nx + ny > 0) return 0;
      const s = nx + ny + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.4;
      return s < -0.35 ? l : s < 0.55 ? m : d;
    });
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      const sx = x + Math.sin(p * 6.3 + i * 2) * 2.4, sy = y - p * rise, r = p < 0.65 ? 0.6 + p * 1.9 : (1 - p) * 5.2;
      if (r < 0.3) continue;
      puff(sx, sy, r);
      puff(sx - Math.sin(p * 9 + i) * 1.3, sy + r + 0.5, r * 0.45);
    }
  }

  const WOOD = ["#2e160c", "#4a2616", "#6e3a1e", "#96572a", "#bd7a3a", "#dca05c"];
  const dk = ramp(["#1c0e0c", "#2e1818", "#3a2020", "#4c2c28"]);
  const cloth = ramp(["#8890ac", "#a8b0cc", "#c6cee4", "#dfe5f6", "#eef2fc", "#ffffff"]);
  const water = ramp(["#2c7cb0", "#3c9cd0", "#5ec0ec", "#96e0fa", "#d0f4ff"]);
  const BW = ramp(WOOD);
  const brick = ramp(["#6e4a44", "#8a6860", "#a89088", "#c4aca4", "#dcc8bc"]);
  const house = mk(() => {
    const w = ramp(WOOD);
    box(8.5, 18.5, 62.5, 63.5, (u, v, x, y) => {
      const k = (u - 0.5) % 9;
      return pick(w, (k < 0.7 ? 0.32 : k < 1.3 ? 0.78 : 0.58) + woodV(0.18)(u, v, x, y), x, y);
    });
    box(13.5, 23.5, 57.5, 55.5, (u, v, x, y) => {
      if (v > 39.6 && v < 41) return C("#7a4c38");
      if (v > 41 && v < 42) return C("#24120e");
      return pick(dk, 0.75 - (v - 24) / 60 + woodV(0.12)(u, v, x, y), x, y);
    });
    for (const [u, v] of [[18, 37], [26, 37.4], [48, 37]]) grp(() => { ell(u, v, 3, 2.6, sh(["#3c2418", "#6a4430", "#94664a"], woodH(0.2), 0.2)); ln(u - 2.6, v - 1.4, u + 2.6, v - 1.4, "#c89870", 1); });
    for (const u of [8.5, 58.5]) grp(() => box(u, 18.5, u + 4, 63.5, (a, v, x, y) => pick(w, 1 - Math.abs((a - u) / 4 - 0.32) * 1.45 + woodV(0.14)(a, v, x, y), x, y)));
    grp(() => {
      const tile = ramp(["#1c2036", "#2e3450", "#39405c", "#525c80", "#7a86a8", "#a8b4d0"]);
      poly([[11, 8], [61, 8], [68.5, 20], [3.5, 20]], (u, v, x, y) => {
        if (v < 10) return pick(tile, v < 9 ? 0.95 : 0.68, x, y);
        const k = (u - 36) / (1 + (v - 8) * 0.02) + 100.5, c = (k % 5) / 5, row = (v - 10) % 3.4;
        let l = 0.55 + Math.sin(c * TAU) * 0.3 + speck(0.12)(u, v, x, y);
        if (c < 0.18) l = 0.14;
        if (row < 0.6) l -= 0.2;
        return pick(tile, l, x, y);
      });
      box(3.5, 18.6, 68.5, 21.6, "#39405c"); ln(4, 19, 68, 19, "#7a86a8", 1);
      for (let u = 6; u < 68; u += 5) { ell(u, 20.2, 1.7, 1.7, sh(["#2e3450", "#525c80", "#7a86a8", "#b8c4e0"], null, 0.2)); dot(u, 20.2, "#2e3450", 2, 2); }
    });
    box(13.5, 22.3, 57.5, 24.6, WOOD[1]); ln(14, 23, 57, 23, WOOD[4], 1);
  }, false);
  const noren = [0, 1, 2, 3].map(i => mk(() => {
    const u = 15 + i * 11;
    grp(() => {
      box(u - 0.2, 23.5, u + 10.2, 38, (a, v, x, y) => {
        const q = (a - u) / 10;
        return pick(cloth, 0.72 - Math.abs(q - 0.3) * 0.55 - (q > 0.82 ? 0.3 : 0) + Math.sin(q * 9 + v * 0.1) * 0.08 + weave(0.07)(a, v, x, y) - (v < 25 ? 0.35 : 0) + (v > 36.6 ? -0.2 : 0), x, y);
      });
    });
  }, false));
  const emblem = [30, 38].map(u => mk(() => {
    box(u - 0.5, 27.5, u + 4.5, 32.5, sh(["#1c2c6c", "#2f4c9a", "#4c70c4"], weave(0.12), 0.1));
    box(u + 0.5, 28.5, u + 3.5, 31.5, "#eef2fc");
    dot(u + 2, 30, "#2f4c9a", 3, 3);
  }, false));
  const front = mk(() => {
    grp(() => {
      box(7.5, 45.5, 37.5, 50, "#dff4ff");
      box(8.5, 46.6, 36.5, 49.6, (u, v, x, y) => pick(water, 0.9 - (v - 46.6) / 4 + (smooth(x * 0.2, y) - 0.5) * 0.3, x, y));
      box(7.5, 49.5, 37.5, 62.5, (u, v, x, y) => {
        if (Math.abs(v - 52) < 0.6 || Math.abs(v - 59) < 0.6) return C(v % 1 < 0.5 ? "#8a90ac" : "#4a4e68");
        const k = (u - 2) % 6;
        return pick(BW, (k < 0.6 ? 0.2 : 0.75 - Math.abs(u - 17) / 38) + woodV(0.2)(u, v, x, y), x, y);
      });
      for (let u = 9; u < 37; u += 6) { dot(u, 52, "#e8eefc", 2, 2); dot(u, 59, "#e8eefc", 2, 2); }
    });
    grp(() => {
      box(42.5, 54.5, 64.5, 63.5, (u, v, x, y) => {
        const row = Math.floor((v - 54.5) / 3), k = (u + (row & 1) * 3.5) % 7;
        if (k < 0.55 || (v - 54.5) % 3 < 0.55) return C("#5a4a50");
        return pick(brick, 0.6 - (u - 50) / 60 + speck(0.35)(u, v, x, y) + (k < 1.3 ? 0.2 : 0), x, y);
      });
      box(49.5, 57.5, 57.5, 63.5, "#2a1418", 2.6);
    });
  }, false);
  const blocks = [11, 20, 29].map(u => mk(() => {
    grp(() => {
      box(u - 0.5, 42.5, u + 6.5, 47.5, sh(["#e2dcc6", "#f4f0e0", "#fffdf2", "#ffffff"], speck(0.12), 0.2), 0.8);
      box(u + 4.6, 43.4, u + 6.5, 47.5, "#e2dcc6"); ln(u, 43, u + 5, 43, "#ffffff", 2);
      dot(u + 1.6, 45, "#e2dcc6", 2, 2); dot(u + 3.4, 46, "#e2dcc6", 1, 2);
    });
  }, false));
  const pot = mk(() => {
    grp(() => ell(54, 50, 10, 7, sh(["#100e18", "#171422", "#2e2a40", "#4a4664", "#8884a4", "#c4c0dc"], speck(0.14), 0.05)));
    grp(() => box(42.5, 45.5, 65.5, 48.5, (u, v, x, y) => C(v < 46.5 ? "#c4c0dc" : u < 49 ? "#8884a4" : "#4a4664"), 1));
    grp(() => {
      ell(54, 44, 9.2, 2.8, sh(["#7a4a24", "#a86c34", "#d09450", "#ecbc74", "#ffdc9c"], woodH(0.22), 0.15));
      box(50.5, 39.5, 57.5, 42.5, sh(["#5c3818", "#8a5a2c", "#b8824c"], woodH(0.2), 0.2), 0.8);
    });
    ln(48, 51.6, 50, 54, "#8884a4", 1);
  }, false);
  function scene(f, ph) {
    put(house);
    for (let i = 0; i < 4; i++) {
      const s = 1.4 * Math.sin(ph * 2 - i * 0.9);
      const sway = y => Math.round(D(s) * Math.max(0, (y - D(26)) / D(13)));
      warp(noren[i], sway);
      if (i === 1 || i === 2) warp(emblem[i - 1], sway);
    }
    put(front);
    const b = f % 24 < 12 ? 0 : 1;
    blocks.forEach((L, i) => put(L, 0, D(i === 1 ? 1 - b : b)));
    for (let u = 9; u < 36; u += 1) {
      const w = Math.sin(u * 0.8 - ph * 4);
      dot(u, 47.8 + w * 0.5, "#c8f4ff", 2, 1);
      if (w > 0.6) dot(u, 49, "#3c9cd0", 2, 1);
    }
    ln(9, 49.2, 36, 49.2, "#9ee4fa", 1);
    for (let i = 0; i < 5; i++) dot(10 + (i * 6 + f / 4) % 26, 48.6, "#ffffff", 3, 1);
    const fl = Math.sin(ph * 8);
    poly([[50.6, 63], [51.6, 59.4 - fl], [53.4, 61.6], [55, 58.6 + fl], [56.4, 61], [57.4, 63]], (u, v) => C(v > 61.6 ? "#ff6a18" : "#ff8a20"));
    poly([[52.4, 63], [54, 60.4 + fl * 0.6], [55.6, 63]], "#ffd040");
    dot(54, 62.4, "#fff8c0", 3, 2);
    put(pot);
    steam(48, 40, f, 17, 4);
    steam(59, 41, f + 9, 15, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tofu_shop_hi;
},
function(){
const welwitschia_hi = (() => {
  // 砂漠の奇想天外　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const mott = (a, s) => (u, v, x, y) => (smooth(x * s, y * s) - 0.5) * a;
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  const layerCache = {};
  function memo(key, fn, ol) { return layerCache[key] || (layerCache[key] = mk(fn, ol)); }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function spark(u, v, r, c1, c2) {
    const x = Math.round(px(u)), y = Math.round(px(v)), R = D(r);
    const a = C(c1 || "#ffcf3f"), b = C(c2 || "#fff6c8"), w = C("#ffffff");
    for (let k = 1; k <= R; k++) {
      const c = k > R * 0.6 ? a : b, t = k < R * 0.45 ? 2 : 1;
      stamp(x - k, y, 1, t, c); stamp(x + k, y, 1, t, c); stamp(x, y - k, t, 1, c); stamp(x, y + k, t, 1, c);
    }
    for (let k = 1; k <= R * 0.35; k++) {
      stamp(x - k, y - k, 1, 1, a); stamp(x + k, y - k, 1, 1, a); stamp(x - k, y + k, 1, 1, a); stamp(x + k, y + k, 1, 1, a);
    }
    stamp(x - 1, y - 1, 3, 3, w);
  }

  const LEAF = ["#1e3420", "#2c4a2a", "#44703a", "#64964a", "#90bc62", "#c2dc8c", "#e4f4b4"];
  const DRY = ["#4a2810", "#6a3c1c", "#98602a", "#c08a40", "#e4b868"];
  const cone = ramp(["#5a1810", "#8a2c24", "#c04a34", "#e87a4a", "#ffb47a", "#ffd8a8"]);
  const leafR = ramp(LEAF), dryR = ramp(DRY);
  const sand = mk(() => {
    ell(36, 57, 30, 7, sh(["#94662c", "#b07c40", "#cc9a54", "#e4b86c", "#f4d48c", "#fff0b8"], (u, v, x, y) => Math.sin(v * 2.2 + Math.sin(u * 0.22) * 2) * 0.12 + speck(0.22)(u, v, x, y), 0.14));
    for (const [u, v] of [[14, 58], [21, 61.6], [36, 62], [47, 61.6], [59, 58]]) { ell(u, v, 1.3, 0.9, sh(["#6a4424", "#a07844", "#dcb878"], null, 0.3)); dot(u + 0.8, v + 1, "#94662c", 3, 1); }
  }, true);
  const BLADES = [
    [[[33, 40], [25, 27], [17, 25], [10, 31], [10, 23]], 4.4, 1.2, 0, 1],
    [[[39, 40], [47, 28], [55, 26], [61, 32], [62, 24]], 4.4, 1.2, 2, 3],
    [[[34, 43], [24, 40], [17, 48], [10, 52], [7, 46]], 4.6, 1, 3, 0],
    [[[38, 43], [48, 40], [55, 49], [61, 52], [65, 45]], 4.6, 1, -1, 1],
    [[[34, 46], [28, 49], [22, 57], [14, 61], [10, 59]], 4.2, 1, 2, 2],
    [[[38, 46], [45, 50], [50, 58], [58, 61], [62, 57]], 4.2, 1, 0, 3]
  ];
  function blade(i, a, b) {
    return memo("b" + i + "," + a + "," + b, () => {
      const [base, r0, r1] = BLADES[i];
      const pts = base.map(p => p.slice());
      pts[4] = [pts[4][0] + a * 0.5, pts[4][1] + b * 0.5];
      grp(() => {
        tube(pts, r0, r1, (u, v, x, y, nx, ny, nz, t, s) => {
          let l = 0.74 - t * 0.3 - ny * 0.22 - nx * 0.1;
          const vein = Math.abs(((s + 1) * 4.2 + (smooth(x * 0.1, y * 0.1) - 0.5)) % 1 - 0.5);
          if (vein > 0.36) l -= 0.18; else if (vein < 0.12) l += 0.08;
          if (Math.abs(s) < 0.09) l += 0.22;
          if (t > 0.86 || (t > 0.72 && smooth(x * 0.45, y * 0.45) > 0.66)) return pick(dryR, l + 0.06 + (noise(x, y) > 0.85 ? 0.2 : 0), x, y);
          return pick(leafR, l + speck(0.08)(u, v, x, y), x, y);
        });
      });
    }, false);
  }
  const caudex = mk(() => {
    grp(() => ell(36, 45, 11, 8, sh(["#34180c", "#4a2a1c", "#6e4228", "#966038", "#b8844c", "#d8ac6c", "#f0cc90"], (u, v, x, y) => (Math.sin((u - 36) * 1.8 + smooth(x * 0.2, y * 0.2) * 5) > 0.6 ? -0.24 : 0) + mott(0.3, 0.3)(u, v, x, y), 0.12)));
    grp(() => {
      ell(36, 41, 8, 3.4, sh(["#4a2a1c", "#6e4228", "#966038", "#c89858", "#e8c080"], speck(0.3), 0.15));
      for (const r of [2.2, 4.4]) for (let a = 0; a < TAU; a += 0.14) dot(36 + Math.cos(a) * r * 1.3, 41 + Math.sin(a) * r * 0.42, "#6e4228", 1, 1);
    });
    path([[30, 42], [34, 43], [38, 41.6], [42, 41]], "#34180c", 2);
    path([[31, 47], [32.4, 48.6], [33, 51]], "#34180c", 2); path([[40, 46], [39, 48.6], [39.4, 51]], "#34180c", 2);
  }, false);
  const cones = mk(() => {
    grp(() => {
      ell(36, 31, 2.3, 3.5, (u, v, x, y, nx, ny, nz) => pick(cone, -0.42 * nx - 0.52 * ny + 0.72 * nz + (((v * 1.3 + Math.abs(u - 36)) % 1.6) < 0.5 ? -0.3 : 0.08), x, y));
    });
  }, false);
  function scene(f, ph) {
    put(sand);
    BLADES.forEach((b, i) => put(blade(i, Math.round(4 * Math.sin(ph + b[3])), Math.round(4 * Math.sin(ph + b[4])))));
    put(caudex);
    for (const [u, v, k] of [[30, 34, 0], [36, 31, 1], [42, 35, 2]]) {
      const vv = v + Math.sin(ph + k * 2);
      grp(() => tube([[u, vv + 3], [(u + 36) / 2, (vv + 44) / 2], [36, 41]], 0.45, 0.6, "#8a3c2c"));
      put(cones, D(u - 36), D(vv - 31));
    }
    [[13, 24], [58, 27], [19, 47], [52, 44], [26, 56], [48, 55]].forEach(([u, v], i) => {
      const t = (f + i * 8) % 48;
      grp(() => ell(u + 0.4, v + 0.4, 1.3, 1.5, sh(["#5cacdc", "#8ad0f0", "#dff8ff"], null, 0.3)));
      dot(u - 0.1, v - 0.2, "#ffffff", 2, 2);
      if (t < 6) spark(u, v, 2.6, "#8ad0f0", "#e8fcff");
    });
    for (let i = 0; i < 6; i++) {
      const u = 8 + (i * 11 + f / 3) % 56;
      const v = 12 + (i * 7) % 12;
      dot(u, v, "#a8d4f0", 3, 2);
      if (i % 2) dot(u, v - 0.9, "#e8f8ff", 2, 2);
      dot(u + 1.8, v + 1.4, "#c8e4f8", 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return welwitschia_hi;
},
function(){
const babirusa_hi = (() => {
  // バビルサ　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const woodV = a => (u, v, x, y) => (Math.sin(x * 1.5 + smooth(x * 0.12, y * 0.07) * 9) > 0.72 ? -a : (smooth(x * 0.8, y * 0.12) - 0.5) * a);
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function spark(u, v, r, c1, c2) {
    const x = Math.round(px(u)), y = Math.round(px(v)), R = D(r);
    const a = C(c1 || "#ffcf3f"), b = C(c2 || "#fff6c8"), w = C("#ffffff");
    for (let k = 1; k <= R; k++) {
      const c = k > R * 0.6 ? a : b, t = k < R * 0.45 ? 2 : 1;
      stamp(x - k, y, 1, t, c); stamp(x + k, y, 1, t, c); stamp(x, y - k, t, 1, c); stamp(x, y + k, t, 1, c);
    }
    for (let k = 1; k <= R * 0.35; k++) {
      stamp(x - k, y - k, 1, 1, a); stamp(x + k, y - k, 1, 1, a); stamp(x - k, y + k, 1, 1, a); stamp(x + k, y + k, 1, 1, a);
    }
    stamp(x - 1, y - 1, 3, 3, w);
  }
  function puff(u, v, r, dark, light, mid) {
    const d = C(dark || "#bfc9e0"), l = C(light || "#ffffff"), m = C(mid || "#e2e8f6");
    const R = r + 0.4;
    area(u - R, v - R, u + R, v + R, (a, b, x, y) => {
      const nx = (a - u) / R, ny = (b - v) / R, q = nx * nx + ny * ny + (smooth(x * 0.45, y * 0.45) - 0.5) * 0.5;
      if (q > 1) return 0;
      if (q > 0.72 && ((x + y) & 1) && nx + ny > 0) return 0;
      const s = nx + ny + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.4;
      return s < -0.35 ? l : s < 0.55 ? m : d;
    });
  }

  const HIDE = ["#2a2434", "#3c3444", "#5c5264", "#807686", "#a69ca8", "#c8c0c8", "#e4dee2"];
  const fur = (u, v, x, y) => {
    const n = smooth(x * 0.75 + y * 0.35, y * 0.28 - x * 0.12);
    return (n - 0.5) * 0.3 + (noise(x, y) > 0.93 ? -0.18 : 0) + (Math.sin((u + v * 0.6) * 3.2 + smooth(x * 0.12, y * 0.12) * 6) > 0.86 ? -0.12 : 0);
  };
  const furDk = sh(HIDE.slice(0, 4), fur, 0.14);
  const furMd = sh(HIDE.slice(1, 6), fur, 0.1);
  const furLt = sh(HIDE, fur, 0.14);
  const leg = (u, mat, hoof) => {
    tube([[u, 46], [u - 1, 54], [u, 62]], 3.4, 2, mat);
    box(u - 2.5, 60.5, u + 2.8, 63.6, sh(["#140e18", hoof, "#5c4c60"], woodV(0.12), 0.15), 1);
    ln(u + 0.3, 61.4, u + 0.3, 63.4, "#140e18", 1);
    ln(u - 2, 57.4, u + 1.4, 57.8, "#3c3444", 1);
  };
  const back = mk(() => { grp(() => leg(20, furDk, "#241c28")); grp(() => leg(42, furDk, "#241c28")); }, false);
  const trunk = mk(() => {
    grp(() => ell(27, 39, 19, 14, furLt));
    for (const [u, v] of [[18, 30], [24, 27], [30, 29], [15, 37], [22, 35], [34, 33], [20, 41]]) { ln(u, v, u + 2, v - 1.2, "#4a4054", 1); ln(u + 0.3, v + 0.6, u + 2.3, v - 0.4, "#c8c0c8", 1); }
    ln(19, 45, 25, 48, HIDE[2], 2); ln(31, 46, 34, 43, HIDE[2], 2); ln(12, 38, 14, 45, HIDE[2], 1);
    for (let u = 14; u < 40; u += 1.4) ln(u, 25.6 + (u - 27) * (u - 27) * 0.032, u - 1, 23.8 + (u - 27) * (u - 27) * 0.034, "#3c3444", 1);
  }, false);
  const fore = mk(() => { grp(() => leg(15, furMd, "#342a38")); grp(() => leg(37, furMd, "#342a38")); }, false);
  const IV = ["#8a7040", "#a8905c", "#d8c48c", "#f6eabc", "#fffbe6", "#ffffff"];
  const head = mk(() => {
    grp(() => ell(45, 34, 12, 11, furLt));
    grp(() => tube([[48, 37], [56, 42], [61, 44]], 7, 4.4, furLt));
    grp(() => {
      ell(62, 44, 3.6, 5.2, sh(["#80505e", "#9a6a78", "#c08a94", "#dcaab0", "#f4ccd0"], speck(0.14), 0.12));
      ell(62.8, 42.4, 0.9, 1.2, "#3a1c28"); ell(62.8, 46.2, 0.8, 1, "#3a1c28");
      dot(61.4, 40.6, "#f4ccd0", 3, 2);
    });
    ell(47, 33, 2.8, 2.8, sh(["#c8bcc8", "#f4ecf0", "#ffffff"], null, 0.3));
    ell(47.6, 33.2, 1.3, 1.8, "#251728"); dot(47.2, 32.4, "#ffffff", 2, 2);
    path([[43.6, 29.2], [47, 29], [50.6, 30.4]], "#3c3444", 2);
    ln(44, 36.2, 48, 37.4, "#5c5264", 1);
    path([[48, 46], [52, 48.4], [56, 49]], "#3c3444", 2);
    for (const k of [0, 1, 2]) ln(53 + k * 2.2, 39 + k * 1.4, 54 + k * 2.2, 41.6 + k * 1.4, "#807686", 1);
    const tusk = (pts, r0, r1, list) => grp(() => {
      const r = ramp(list);
      tube(pts, r0, r1, (u, v, x, y, nx, ny, nz, t) => pick(r, -0.42 * nx - 0.52 * ny + 0.72 * nz - (t < 0.18 ? 0.25 : 0) + (Math.sin(t * 46) > 0.82 ? -0.14 : 0) + (noise(x, y) - 0.5) * 0.06, x, y));
    });
    tusk([[57, 40], [59, 36], [60, 31], [59.8, 27], [59, 23], [56, 20], [53, 19], [50, 20], [48, 22], [47.6, 24], [48, 26]], 2.1, 0.55, IV);
    tusk([[52, 40], [52.4, 36], [52, 31], [50.6, 28.6], [49, 27], [47, 26.4], [45, 27]], 1.65, 0.55, IV.slice(0, 4));
    tusk([[56, 49], [60, 49.2], [63, 48], [65.2, 45], [66, 42], [65.8, 39.4], [65, 37]], 1.6, 0.5, IV);
  }, false);
  const ears = [0, 1].map(k => mk(() => {
    grp(() => poly([[37, 28], [35, 17 + k * 2], [39, 19.6 + k], [44, 25]], sh(HIDE.slice(1, 5), fur, 0.2)));
    poly([[37.4, 25.6], [36.4, 19.4 + k * 2], [40.6, 24.6]], sh(["#80505e", "#c08a94", "#dcaab0"], speck(0.2), 0.2));
    ln(37.6, 21 + k, 39.6, 25, "#9a6a78", 1);
  }, false));
  function scene(f, ph) {
    const b = f % 24 < 12 ? 0 : 1;
    ell(32, 64, 27, 1.6, (u, v, x, y) => (((x + y) & 1) && Math.abs(u - 32) > 18 ? 0 : C("#8a86a0")));
    put(back);
    const sw = 2 * Math.sin(ph * 2);
    grp(() => tube([[10, 36 + b], [6, 40], [6, 47 + sw]], 1.4, 1, furMd));
    grp(() => {
      ell(5.5, 49 + sw, 1.8, 3, furDk);
      for (const k of [-1.2, 0, 1.2]) ln(5.5 + k * 0.6, 49 + sw, 5.5 + k, 52.6 + sw, "#3c3444", 1);
    });
    put(trunk, 0, D(b));
    put(fore);
    const o = b + (f >= 30 && f < 40 ? -1 : 0);
    put(ears[f % 24 < 3 ? 1 : 0], 0, D(o));
    put(head, 0, D(o));
    const t = f % 24;
    if (t < 7) spark(59 - t * 0.5, 23 + o + t, 2.6, "#ffe070", "#fff6c8");
    if (f >= 30 && f < 40) {
      const d = f - 30;
      puff(63 + d * 0.3, 52 + d * 0.8, Math.max(0.8, 2.4 - d * 0.2));
      puff(57 + d * 0.2, 54 + d * 0.6, Math.max(0.6, 1.8 - d * 0.2));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return babirusa_hi;
},
function(){
const eisbein_hi = (() => {
  // アイスバイン　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const woodV = a => (u, v, x, y) => (Math.sin(x * 1.5 + smooth(x * 0.12, y * 0.07) * 9) > 0.72 ? -a : (smooth(x * 0.8, y * 0.12) - 0.5) * a);
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function puff(u, v, r, dark, light, mid) {
    const d = C(dark || "#bfc9e0"), l = C(light || "#ffffff"), m = C(mid || "#e2e8f6");
    const R = r + 0.4;
    area(u - R, v - R, u + R, v + R, (a, b, x, y) => {
      const nx = (a - u) / R, ny = (b - v) / R, q = nx * nx + ny * ny + (smooth(x * 0.45, y * 0.45) - 0.5) * 0.5;
      if (q > 1) return 0;
      if (q > 0.72 && ((x + y) & 1) && nx + ny > 0) return 0;
      const s = nx + ny + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.4;
      return s < -0.35 ? l : s < 0.55 ? m : d;
    });
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      const sx = x + Math.sin(p * 6.3 + i * 2) * 2.4, sy = y - p * rise, r = p < 0.65 ? 0.6 + p * 1.9 : (1 - p) * 5.2;
      if (r < 0.3) continue;
      puff(sx, sy, r);
      puff(sx - Math.sin(p * 9 + i) * 1.3, sy + r + 0.5, r * 0.45);
    }
  }

  const MEAT = ["#4c1814", "#6e2c24", "#98443a", "#c26256", "#e08a78", "#f6b8a0"];
  const SKIN = ["#5c2208", "#7a3214", "#a84e1a", "#d07624", "#eca23c", "#ffd074", "#ffeeb0"];
  const mr = ramp(MEAT);
  const skinTex = (u, v, x, y) => (smooth(x * 0.2, y * 0.2) - 0.5) * 0.3 + (noise(x, y) > 0.92 ? 0.18 : 0) + (Math.sin((u - v) * 1.5 + smooth(x * 0.1, y * 0.1) * 7) > 0.9 ? -0.18 : 0);
  const plate = mk(() => {
    grp(() => {
      ell(36, 54, 32, 11, sh(["#5a6692", "#7a86b0", "#aab6d8", "#d6def2", "#f6f9ff", "#ffffff"], null, 0.3, 0.7));
      ell(36, 53, 26, 7.8, (u, v, x, y) => {
        const d = Math.hypot((u - 36) / 26.6, (v - 53) / 8);
        return C(d > 0.9 ? (v < 53 ? "#aab6d8" : "#ffffff") : d > 0.82 ? "#c8d0ea" : "#dde4f6");
      });
      for (let a = 0.2; a < TAU; a += TAU / 28) dot(36 + Math.cos(a) * 29.4, 54 + Math.sin(a) * 9.6, "#4c6cc4", 3, 2);
    });
  }, false);
  const kraut = mk(() => {
    grp(() => {
      ell(17, 46, 11, 8, sh(["#8a7430", "#b89a40", "#d8c060", "#eede88"], speck(0.4), 0.1));
      for (let i = 0; i < 46; i++) {
        const u = 7.4 + (i * 7.3) % 18.6, v = 39.6 + (i * 4.7) % 13;
        tube([[u, v], [u + 2.6, v + (i % 2 ? 1.8 : -1.8)], [u + 5.4, v + (i % 3) - 1]], 0.45, 0.35, i % 4 === 0 ? "#fff8c4" : i % 4 === 1 ? "#f0de80" : i % 4 === 2 ? "#dcc864" : "#b09438");
      }
      for (const [u, v] of [[12, 43], [20, 49], [24, 44], [16, 51]]) dot(u, v, "#5c7a30", 2, 2);
    });
  }, false);
  const meatL = mk(() => {
    const bone = sh(["#8a7450", "#a89068", "#d4c094", "#f4e8c4", "#fffcec", "#ffffff"], speck(0.14), 0.1);
    grp(() => tube([[47, 25], [56, 15]], 3.6, 3, bone));
    grp(() => { ell(55, 12, 3.6, 3.6, bone); ell(60, 16, 3.6, 3.6, bone); ln(56.6, 13.6, 58.4, 15.4, "#a89068", 2); });
    dot(54.6, 17, "#a89068", 2, 2); dot(52, 20, "#a89068", 1, 1);
    grp(() => {
      const m = sh(SKIN, skinTex, 0.12);
      ell(37, 38, 18, 16, m); ell(45, 29, 10, 9, m);
    });
    grp(() => ell(46, 27, 7, 4.5, (u, v, x, y, nx, ny, nz) => {
      const ring = (Math.hypot((u - 47.5) * 0.8, (v - 25.5) * 1.3) + smooth(x * 0.3, y * 0.3)) % 2.1;
      return pick(mr, 0.66 - ny * 0.25 - nx * 0.2 + (ring < 0.5 ? 0.24 : 0) + speck(0.16)(u, v, x, y), x, y);
    }));
    path([[27, 31], [30, 28], [35, 26.6]], "#ffe6a8", 2); ln(24.6, 35.6, 26, 33, "#ffe6a8", 2);
    dot(30, 30.4, "#ffffff", 3, 2); dot(44, 33, "#ffeeb0", 2, 2);
    for (const [u, v] of [[30, 38], [37, 33], [43, 42], [33, 46], [48, 36]]) { ln(u, v, u + 3, v + 3, "#7a3214", 2); ln(u + 1, v, u + 4, v + 3, "#ffd074", 1); }
    poly([[24, 41], [31, 38], [34, 51], [28, 52]], sh(MEAT.slice(1, 5), woodV(0.3), 0.1));
    for (let k = 0; k < 4; k++) { ln(26 + k * 2, 41, 30 + k, 50, MEAT[k % 2 ? 4 : 3], 2); ln(26.8 + k * 2, 41, 30.8 + k, 50, MEAT[1], 1); }
  }, false);
  const slice = mk(() => {
    grp(() => {
      const m = ramp(MEAT), s = ramp(SKIN);
      poly([[22, 36], [29, 36], [30.8, 42], [32, 48], [26, 51], [20, 45]], (u, v, x, y) => {
        if (v < 39.6) return pick(s, 0.68 + skinTex(u, v, x, y) * 0.7, x, y);
        if (v < 41) return pick(s, 0.92, x, y);
        const fib = Math.sin((u * 1.2 + v * 0.5) * 2.6 + smooth(x * 0.15, y * 0.15) * 5);
        return pick(m, 0.66 + fib * 0.2 - (u - 24) * 0.02 + (noise(x, y) > 0.94 ? 0.25 : 0), x, y);
      });
    });
  }, false);
  const mustard = mk(() => {
    const mus = sh(["#8a5c04", "#b07c08", "#d8a410", "#f8d028", "#ffee6c", "#fff8b0"], speck(0.16), 0.1);
    grp(() => { ell(56, 50, 8, 4.6, mus); ell(55, 46, 5, 3.6, mus); ell(54, 43, 2.2, 2.2, mus); ln(50, 49, 54, 51, "#fff29c", 2); });
    dot(53, 45, "#ffffff", 3, 2); dot(58, 49, "#8a5c04", 2, 2); dot(52, 51.6, "#8a5c04", 2, 2);
    for (const [u, v] of [[41, 55], [45, 57], [15, 55], [62, 55]]) grp(() => { ell(u + 0.6, v, 1.8, 0.9, sh(["#2c5020", "#4a7a30", "#8ac04c", "#b8e478"], null, 0.25)); });
  }, false);
  function scene(f, ph) {
    put(plate); put(kraut); put(meatL);
    const t = f < 16 ? 0 : f < 28 ? (f - 16) / 12 : f < 40 ? 1 : (48 - f) / 8;
    put(slice, D(-4 * t), D(5 * t));
    put(mustard);
    if (t > 0.3) for (const [u, v] of [[25, 53], [30, 55], [21, 52]]) { dot(u, v - (1 - t) * 3, "#c26256", 3, 2); dot(u, v - (1 - t) * 3 - 0.5, "#f6b8a0", 2, 1); }
    steam(24, 25, f, 16, 3);
    steam(37, 19, f + 10, 13, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eisbein_hi;
},
function(){
const goldfish_seller_hi = (() => {
  // 天秤棒の金魚売り　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const woodH = a => (u, v, x, y) => (Math.sin(y * 1.5 + smooth(x * 0.07, y * 0.12) * 9) > 0.72 ? -a : (smooth(x * 0.12, y * 0.8) - 0.5) * a);
  const weave = a => (u, v, x, y) => (((x >> 1) ^ (y >> 1)) & 1 ? a : -a);

  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function tube(pts, r0, r1, m) {
    const f = asMat(m), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, R = Math.max(r0, r1) + 0.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (u, v, x, y) => {
        let k = ((u - a[0]) * dx + (v - a[1]) * dy) / l2;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = u - a[0] - dx * k, oy = v - a[1] - dy * k;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * k) / total;
        const r = r0 + (r1 - r0) * t + 0.12, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) return 0;
        return f(u, v, x, y, ox / r, oy / r, Math.sqrt(1 - d), t, (ox * -dy + oy * dx) / Math.sqrt(l2) / r);
      });
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }

  const ROBE = ["#101c40", "#1c2c5c", "#2c4484", "#4468ac", "#6c94cc", "#9cc0ec"];
  const SKINC = ["#8c4c34", "#b8704c", "#e09c70", "#f8c49a", "#ffe0bc"];
  const BOWL = ramp(["#1c4c8c", "#3484c4", "#5cbcec", "#96e0f8", "#c8f4ff", "#ffffff"]);
  const skinM = sh(SKINC.slice(1), null, 0.2);
  const robeM = sh(ROBE, weave(0.07), 0.16);
  const body = mk(() => {
    const robe = ramp(ROBE);
    grp(() => {
      poly([[29, 31], [43, 31], [46, 53], [26, 53]], (u, v, x, y) => {
        const q = (u - 27) / 19;
        const fold = Math.sin(u * 0.9 + (v - 31) * 0.12) * Math.max(0, v - 40) * 0.012;
        return pick(robe, 0.98 - Math.abs(q - 0.32) * 1.25 + fold + weave(0.06)(u, v, x, y), x, y);
      });
      for (let u = 29; u < 45; u += 4.6) for (let v = 47; v < 53; v += 3.4) { ln(u - 0.8, v, u + 0.8, v, "#a8c4ec", 1); ln(u, v - 0.8, u, v + 0.8, "#a8c4ec", 1); }
    });
    path([[33, 31.4], [35.6, 36], [38.4, 41]], "#e8ecf8", 3); path([[39, 31.4], [37.6, 34], [36, 37]], "#e8ecf8", 3);
    grp(() => { box(27.6, 41.6, 44.4, 45, sh(["#8a5c10", "#b88020", "#e8b838", "#ffdc6c"], weave(0.16), 0.15)); box(33, 41.4, 36.6, 45.4, sh(["#b88020", "#ffdc6c", "#fff0a8"], null, 0.3), 0.8); });
  }, false);
  const face = mk(() => {
    grp(() => ell(36, 24, 8, 8, skinM));
    for (const u of [32.5, 39.5]) { ell(u, 23, 1.1, 1.7, "#251728"); dot(u - 0.3, 22.2, "#ffffff", 2, 2); }
    ln(30.6, 20.6, 34, 20.2, "#5c3020", 2); ln(38, 20.2, 41.4, 20.6, "#5c3020", 2);
    ell(31, 26.2, 1.6, 1, "#f08a78"); ell(41, 26.2, 1.6, 1, "#f08a78");
    path([[34.4, 27.8], [36, 28.6], [37.6, 27.8]], "#8a3c30", 2);
    dot(36, 25.6, "#b8704c", 2, 2);
    ln(28.6, 20, 30.6, 28, "#c82c2c", 1); ln(43.4, 20, 41.4, 28, "#c82c2c", 1);
  }, false);
  const hat = mk(() => {
    const straw = ramp(["#6a4410", "#8a6420", "#b0802c", "#c89838", "#e8bc50", "#f8dc80", "#fff2b4"]);
    grp(() => {
      poly([[36, 3], [45, 9.6], [54, 17], [50, 19], [36, 19.6], [22, 19], [18, 17], [27, 9.6]], (u, v, x, y) => {
        const a = Math.atan2(u - 36, v - 1), ring = (v + Math.abs(u - 36) * 0.18) % 3.4;
        let l = 0.72 - a * 0.28;
        if ((a * 9 + 40) % 1 < 0.22) l -= 0.24;
        if (ring < 0.55) l -= 0.26; else if (ring < 1.2) l += 0.1;
        return pick(straw, l + speck(0.14)(u, v, x, y), x, y);
      });
      path([[18.4, 17.2], [22, 18.8], [36, 19.2], [50, 18.8], [53.6, 17.2]], "#8a6420", 2);
      ell(36, 3.8, 1.5, 1.1, "#c89838");
    });
  }, false);
  const bowls = [12, 59].map(u => mk(() => {
    grp(() => {
      ell(u, 50, 9, 8.5, (a, b, x, y, nx, ny) => {
        let l = 0.55 - nx * 0.28 - ny * 0.12;
        if (b < 46) l = 0.82 - nx * 0.1;
        const d = nx * nx + ny * ny;
        if (d > 0.8) l += nx + ny > 0 ? 0.2 : -0.24;
        return pick(BOWL, l + (smooth(x * 0.12, y * 0.3) - 0.5) * 0.12, x, y);
      });
      grp(() => { box(u - 6.4, 40.6, u + 6.8, 43, sh(["#5c9cd4", "#96e0f8", "#d0f0ff", "#ffffff"], null, 0.3), 1); });
    });
    ln(u - 6.6, 46, u + 6.6, 46, "#c8f4ff", 2); ln(u - 6, 47, u + 6, 47, "#3484c4", 1);
  }, false));
  function fish(u, v, dir, s) {
    grp(() => {
      poly([[u - dir * 2 * s, v], [u - dir * 5 * s, v - 3 * s], [u - dir * 4 * s, v], [u - dir * 5 * s, v + 3 * s]], "#ff8434");
      ell(u, v, 2.8 * s, 1.8 * s, sh(["#a82008", "#d83010", "#f85428", "#ff9c50", "#ffd090"], speck(0.2), 0.25));
    });
    dot(u + dir * 1.6 * s, v - 0.5 * s, "#251728", 2, 2); dot(u + dir * 1.6 * s, v - 0.9 * s, "#ffffff", 1, 1);
    ln(u - dir * 0.6, v - 1.6 * s, u - dir * 1.8, v - 2.8 * s, "#ff9c50", 1);
  }
  function scene(f, ph) {
    const step = Math.floor(f / 6) % 4;
    const bob = step % 2 ? -1 : 0;
    const sw = 2 * Math.sin(ph * 4 - 0.6);
    const l = step === 1 ? 3 : step === 3 ? -3 : 0;
    ell(36, 64.6, 13, 1.2, "#8a86a0");
    for (const [u, k, lift] of [[33, -l, l < 0 ? 1 : 0], [39, l, l > 0 ? 1 : 0]]) grp(() => {
      tube([[u, 50], [u + k, 60]], 2.6, 2.2, skinM);
      box(u + k - 3.4, 59.6 - lift, u + k + 3.6, 62.8 - lift, sh(["#5c3814", "#8a5a28", "#a86c30", "#d09850"], weave(0.2), 0.15), 1);
      ln(u + k - 1.6, 59.8 - lift, u + k + 0.2, 61 - lift, "#c82c2c", 1); ln(u + k + 2, 59.8 - lift, u + k + 0.2, 61 - lift, "#c82c2c", 1);
    });
    put(body, 0, D(bob));
    put(face, 0, D(bob));
    grp(() => {
      tube([[11, 33 - bob], [23, 31 + bob], [36, 33 + bob], [49, 31 + bob], [61, 33 - bob]], 1.3, 1.3, sh(["#4a2a0c", "#6a3c14", "#a86c28", "#dca048", "#f8cc78"], woodH(0.2), 0.2));
    });
    for (const u of [16, 28, 44, 56]) ln(u, 31.2 + bob * (u > 20 && u < 52 ? 1 : -1), u + 0.4, 33.4 + bob * (u > 20 && u < 52 ? 1 : -1), "#6a3c14", 1);
    for (const s of [-1, 1]) grp(() => {
      tube([[36 + s * 5, 33 + bob], [36 + s * 10, 37 + bob], [36 + s * 13, 33 + bob]], 2.6, 2, robeM);
      ell(36 + s * 13, 32 + bob, 2.4, 2.4, skinM);
      ln(36 + s * 13 - 1, 31.4 + bob, 36 + s * 13 + 1, 31.4 + bob, "#b8704c", 1);
    });
    put(hat, 0, D(bob));
    [[12, sw > 0 ? sw : 0, 0, 0], [59, sw < 0 ? sw : 0, 2.5, 1]].forEach(([cx, s, phase, k]) => {
      const bx = cx + D(s) / Z;
      ln(cx, 33 - bob, bx - 7, 43, "#6a4024", 2); ln(cx, 33 - bob, bx + 7, 43, "#6a4024", 2); ln(cx, 33 - bob, bx, 41, "#6a4024", 2);
      dot(cx, 33 - bob, "#c82c2c", 4, 3);
      put(bowls[k], D(s), 0);
      const fx = bx + 3 * Math.sin(ph * 2 + phase), dir = Math.cos(ph * 2 + phase) > 0 ? 1 : -1;
      for (const [a, h] of [[-3, 4], [-1.6, 3]]) tube([[bx + a, 57], [bx + a - 0.8 + Math.sin(ph * 2 + a) * 0.6, 57 - h * 0.6], [bx + a + Math.sin(ph * 2 + a), 57 - h]], 0.55, 0.25, a < -2 ? "#2c8c4c" : "#4cb464");
      fish(fx, 51, dir, 0.95);
      ell(bx + 3, 55, 1.4, 0.9, "#ff8434");
      for (let i = 0; i < 3; i++) dot(bx - 4 + i * 3.4, 57.4 - (i % 2) * 0.7, "#e8d8b0", 3, 2);
      ln(bx - 6.4, 48.4, bx - 5.6, 52, "#ffffff", 2); dot(bx - 4.8, 46.8, "#ffffff", 3, 2); dot(bx - 6, 54, "#c8f4ff", 2, 2);
      const bu = (f + k * 11) % 24;
      dot(bx - 1 + Math.sin(bu), 54 - bu * 0.28, "#e8fcff", 2, 2);
    });
    const t = f % 24;
    if (t < 10) {
      const u = 11 + t * 0.6, v = 43 - Math.sin(t / 10 * Math.PI) * 15;
      fish(u, v, 1, 1.05);
      dot(u - 6, v + 5, "#5cbcec", 3, 3); dot(u + 2, v + 7, "#96e0f8", 3, 3); dot(u - 2, v + 9, "#c8f4ff", 2, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goldfish_seller_hi;
},
function(){
const periodic_table_panel_hi = (() => {
  // 周期表パネル　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  function sh(list, tex, bias, amp) {
    const r = ramp(list), b = bias || 0, a = amp === undefined ? 1 : amp;
    return (u, v, x, y, nx, ny, nz) => pick(r, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * a + b + (tex ? tex(u, v, x, y) : 0), x, y);
  }
  const speck = a => (u, v, x, y) => (noise(x * 3 + 11, y * 5 + 7) - 0.5) * a;
  const woodH = a => (u, v, x, y) => (Math.sin(y * 1.5 + smooth(x * 0.07, y * 0.12) * 9) > 0.72 ? -a : (smooth(x * 0.12, y * 0.8) - 0.5) * a);
  const woodV = a => (u, v, x, y) => (Math.sin(x * 1.5 + smooth(x * 0.12, y * 0.07) * 9) > 0.72 ? -a : (smooth(x * 0.8, y * 0.12) - 0.5) * a);
  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function spark(u, v, r, c1, c2) {
    const x = Math.round(px(u)), y = Math.round(px(v)), R = D(r);
    const a = C(c1 || "#ffcf3f"), b = C(c2 || "#fff6c8"), w = C("#ffffff");
    for (let k = 1; k <= R; k++) {
      const c = k > R * 0.6 ? a : b, t = k < R * 0.45 ? 2 : 1;
      stamp(x - k, y, 1, t, c); stamp(x + k, y, 1, t, c); stamp(x, y - k, t, 1, c); stamp(x, y + k, t, 1, c);
    }
    for (let k = 1; k <= R * 0.35; k++) {
      stamp(x - k, y - k, 1, 1, a); stamp(x + k, y - k, 1, 1, a); stamp(x - k, y + k, 1, 1, a); stamp(x + k, y + k, 1, 1, a);
    }
    stamp(x - 1, y - 1, 3, 3, w);
  }

  const WOOD = ["#3a200c", "#5a3418", "#845026", "#b07438", "#d69c54", "#f0c47c"];
  const paper = ramp(["#c8c4b4", "#dcd8c8", "#f2f0e4", "#fffef6"]);
  const COLS = {
    a: ["#7c1428", "#a8283c", "#e84c5c", "#ff9aa0"], b: ["#8a4408", "#b86410", "#f4942c", "#ffc878"],
    t: ["#1c3c7c", "#2c5ca8", "#4c8ce4", "#98c4ff"], m: ["#185c30", "#2c7c44", "#48b464", "#98e4a4"],
    n: ["#806404", "#a88808", "#e8c41c", "#ffe878"], h: ["#4c2474", "#6c3c9c", "#9c64d4", "#d0a8f8"],
    g: ["#045c58", "#08807c", "#1cbcb4", "#90f0e8"], f: ["#7c2460", "#a43c80", "#d864ac", "#fca8d8"]
  };
  const panel = mk(() => {
    const w = ramp(WOOD);
    for (const pts of [[[16, 58], [21, 58], [17, 68], [12, 68]], [[55, 58], [60, 58], [64, 68], [59, 68]]]) grp(() => poly(pts, (u, v, x, y) => pick(w, 0.45 + woodV(0.2)(u, v, x, y), x, y)));
    grp(() => {
      box(4.5, 9.5, 70.5, 61.5, (u, v, x, y) => {
        const top = v - 9.5, left = u - 4.5, right = 70.5 - u, bot = 61.5 - v;
        const m = Math.min(top, left, right, bot);
        const base = m === top ? 0.8 : m === left ? 0.72 : m === right ? 0.3 : 0.2;
        const grain = m === top || m === bot ? woodH(0.18)(u, v, x, y) : woodV(0.18)(u, v, x, y);
        return pick(w, base + grain + (m < 0.5 ? 0.14 : 0), x, y);
      });
      box(6.5, 11.5, 68.5, 59.5, "#2a2c4c");
      box(7.5, 12.5, 67.5, 58.5, (u, v, x, y) => pick(paper, 0.86 - (u - 8) * 0.003 - (v - 13) * 0.005 + speck(0.14)(u, v, x, y), x, y));
      ln(8, 13, 67, 13, "#b8b4a8", 1); ln(8, 13, 8, 58, "#b8b4a8", 1);
      for (const [u, v] of [[6, 11], [69, 11], [6, 60], [69, 60]]) { ell(u - 0.5, v - 0.5, 1.2, 1.2, sh(["#a07010", "#e8b030", "#ffdc6c", "#fff6c0"], null, 0.25)); }
    });
  }, false);
  const CELLS = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 12; c++) {
      if (r === 0 && c > 0 && c < 11) continue;
      if (r < 3 && c > 1 && c < 6) continue;
      const k = c === 0 ? (r === 0 ? "h" : "a") : c === 1 ? "b" : c < 6 ? "t" : c === 11 ? "g" : c === 10 ? "h" : (c - 6 < r - 2 ? "m" : "n");
      CELLS.push([k, 8 + c * 5, 15 + r * 5, c, 4]);
    }
  }
  for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) CELLS.push([r ? "a" : "f", 18 + c * 5, 50 + r * 4, c + 2, 3.6]);
  function cell(name, u, v, lit, h, seed) {
    const q = COLS[name], x = Math.round(px(u - 0.5)), y = Math.round(px(v - 0.5)) - (lit ? 2 : 0);
    const w = D(4.3), t = D(h + 0.2);
    if (lit) stamp(x, y + t, w, 2, C("#8a86a0"));
    stamp(x, y, w, t, C(q[0]));
    stamp(x, y, w - 1, t - 1, C(q[lit ? 3 : 2]));
    stamp(x, y, w - 1, 1, C(lit ? "#ffffff" : q[3])); stamp(x, y, 1, t - 1, C(lit ? "#ffffff" : q[3]));
    stamp(x + 1, y + t - 2, w - 2, 1, C(q[lit ? 2 : 1]));
    const ink = C(lit ? q[0] : "#ffffff");
    stamp(x + 2, y + 3, 1 + seed % 3, t > 8 ? 3 : 2, ink); stamp(x + 3 + seed % 3 + (seed % 2), y + 3, 1, t > 8 ? 3 : 2, ink);
    if (t > 8) stamp(x + 2, y + t - 3, w - 5 - seed % 2, 1, ink);
    stamp(x + w - 3, y + 1, 1, 1, ink);
  }
  function scene(f, ph) {
    put(panel);
    const wave = (f / 48 * 15) % 15;
    CELLS.forEach(([name, u, v, k, h], i) => cell(name, u, v, (wave - k + 15) % 15 < 1.6, h, i * 7 % 11));
    ln(10, 56.6, 14, 56.6, "#8a86a0", 1); ln(10, 54.8, 12.6, 54.8, "#8a86a0", 1);
    if (f % 24 < 8) spark(68, 10, f % 24 < 2 || f % 24 > 5 ? 2 : 3.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return periodic_table_panel_hi;
},
function(){
const nurse_cap_white_hi = (() => {
  // ナースキャップ　12fps・48コマ
  const S = 164, M = 2, Z = S / 76, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const pool = [];
  let depth = 0;
  const olI = new Int32Array(S * S), olC = new Uint32Array(S * S);
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NZ = new Float32Array(65536);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      NZ[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
  }
  function noise(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = noise(xi, yi), b = noise(xi + 1, yi), c = noise(xi, yi + 1), d = noise(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return r;
  }
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.9 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function solid(h) { const c = C(h); return () => c; }
  function asMat(m) { return typeof m === "string" ? solid(m) : m; }
  const weave = a => (u, v, x, y) => (((x >> 1) ^ (y >> 1)) & 1 ? a : -a);

  const px = u => (u + M + 0.5) * Z;
  const D = d => Math.round(d * Z);
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(px(u0))), xb = Math.min(S - 3, Math.ceil(px(u1)));
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - M - 0.5, v, x, y);
        if (c) cur[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const f = asMat(m);
    rx *= 1.025; ry *= 1.025;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(u, v, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, r) {
    const f = asMat(m), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, q = r || 0;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      if (u < x0 || u >= x1 || v < y0 || v >= y1) return 0;
      if (q) {
        const ax = Math.max(Math.abs(u - cx) - (hw - q), 0), ay = Math.max(Math.abs(v - cy) - (hh - q), 0);
        if (ax * ax + ay * ay > q * q) return 0;
      }
      return f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
    });
  }
  function poly(pts, m) {
    const f = asMat(m);
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const p of pts) { u0 = Math.min(u0, p[0]); v0 = Math.min(v0, p[1]); u1 = Math.max(u1, p[0]); v1 = Math.max(v1, p[1]); }
    const cx = (u0 + u1) / 2, cy = (v0 + v1) / 2, hw = (u1 - u0) / 2 || 1, hh = (v1 - v0) / 2 || 1;
    const ya = Math.max(2, Math.floor(px(v0))), yb = Math.min(S - 3, Math.ceil(px(v1)));
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - M - 0.5;
      hit.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > v) !== (b[1] > v)) hit.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) {
        const xa = Math.max(2, Math.ceil(px(hit[k]) - 0.5)), xb = Math.min(S - 3, Math.floor(px(hit[k + 1]) - 0.5));
        if (xa > xb) continue;
        grow(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5) / Z - M - 0.5;
          const c = f(u, v, x, y, (u - cx) / hw * 0.7, (v - cy) / hh * 0.7, 0.7);
          if (c) cur[y * S + x] = c;
        }
      }
    }
  }
  function stamp(x, y, w, h, c) {
    const xa = Math.max(1, x), ya = Math.max(1, y), xb = Math.min(S - 2, x + w - 1), yb = Math.min(S - 2, y + h - 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) cur[j * S + i] = c;
  }
  function dot(u, v, col, w, h) {
    w = w || 2; h = h || w;
    stamp(Math.round(px(u) - w / 2), Math.round(px(v) - h / 2), w, h, C(col));
  }
  function ln(u0, v0, u1, v1, col, th) {
    const t = th || 2, c = C(col);
    const x0 = px(u0), y0 = px(v0), x1 = px(u1), y1 = px(v1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) stamp(Math.round(x0 + (x1 - x0) * i / n - t / 2), Math.round(y0 + (y1 - y0) * i / n - t / 2), t, t, c);
  }
  function path(pts, col, th) { for (let i = 1; i < pts.length; i++) ln(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, th); }

  function outline(d) {
    let n = 0;
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        let c = d[i - S], k = 0.2;
        if (!c) { c = d[i - 1] || d[i + 1]; k = 0.26; }
        if (!c) { c = d[i + S]; k = 0.36; }
        if (!c) continue;
        olI[n] = i;
        olC[n++] = (0xff000000 | ((28 + ((c >> 16) & 255) * k) << 16) | ((10 + ((c >> 8) & 255) * k) << 8) | (20 + (c & 255) * k)) >>> 0;
      }
    }
    for (let i = 0; i < n; i++) d[olI[i]] = olC[i];
    bx0 = xa; bx1 = xb; by0 = ya; by1 = yb;
  }
  function capture(fn, ol, done) {
    const prev = cur, o0 = bx0, o1 = by0, o2 = bx1, o3 = by1;
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    cur = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    if (ol !== false && bx0 <= bx1) outline(buf);
    cur = prev;
    done(buf);
    for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
    depth--;
    bx0 = Math.min(o0, bx0); by0 = Math.min(o1, by0); bx1 = Math.max(o2, bx1); by1 = Math.max(o3, by1);
  }
  function grp(fn, ol) {
    capture(fn, ol, buf => {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
        }
      }
    });
  }
  function mk(fn, ol) {
    const L = { d: new Uint32Array(S * S), x0: 0, y0: 0, x1: -1, y1: -1 };
    capture(fn, ol, buf => {
      if (bx0 > bx1) return;
      L.x0 = bx0; L.y0 = by0; L.x1 = bx1; L.y1 = by1;
      for (let y = by0; y <= by1; y++) L.d.set(buf.subarray(y * S + bx0, y * S + bx1 + 1), y * S + bx0);
    });
    return L;
  }
  function put(L, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    const xa = Math.max(L.x0, 1 - dx), xb = Math.min(L.x1, S - 2 - dx), ya = Math.max(L.y0, 1 - dy), yb = Math.min(L.y1, S - 2 - dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = L.d[y * S + x];
        if (c) cur[(y + dy) * S + x + dx] = c;
      }
    }
  }
  function spark(u, v, r, c1, c2) {
    const x = Math.round(px(u)), y = Math.round(px(v)), R = D(r);
    const a = C(c1 || "#ffcf3f"), b = C(c2 || "#fff6c8"), w = C("#ffffff");
    for (let k = 1; k <= R; k++) {
      const c = k > R * 0.6 ? a : b, t = k < R * 0.45 ? 2 : 1;
      stamp(x - k, y, 1, t, c); stamp(x + k, y, 1, t, c); stamp(x, y - k, t, 1, c); stamp(x, y + k, t, 1, c);
    }
    for (let k = 1; k <= R * 0.35; k++) {
      stamp(x - k, y - k, 1, 1, a); stamp(x + k, y - k, 1, 1, a); stamp(x - k, y + k, 1, 1, a); stamp(x + k, y + k, 1, 1, a);
    }
    stamp(x - 1, y - 1, 3, 3, w);
  }

  const WHITE = ["#7882ac", "#98a4c8", "#c2cce6", "#e2e8f8", "#f6f8ff", "#ffffff"];
  const wr = ramp(WHITE);
  const cloth = (u, v, x, y) => (((x + y * 2) % 5 === 0) ? -0.05 : 0) + (smooth(x * 0.09, y * 0.09) - 0.5) * 0.09;
  const cap = mk(() => {
    grp(() => {
      poly([[17, 40], [11, 27], [6, 16], [13, 12], [24, 9], [36, 8], [48, 9], [59, 12], [66, 16], [61, 27], [55, 40]], (u, v, x, y) => {
        const q = (u - 36) / 30;
        const crease = Math.abs(Math.abs(u - 36) - (15 - (v - 8) * 0.18)) < 0.8 ? -0.14 : 0;
        return pick(wr, 0.98 - Math.abs(q + 0.25) * 0.55 - (v > 33 ? (v - 33) * 0.05 : 0) + crease + cloth(u, v, x, y), x, y);
      });
    });
    path([[8, 16.4], [12, 26], [17, 36]], WHITE[2], 2); path([[64, 16.4], [60, 26], [55, 36]], WHITE[1], 2);
    path([[13, 17.4], [18, 15], [25, 12.6], [36, 11.4], [44, 12]], "#ffffff", 2);
    path([[12, 20], [24, 16], [36, 15], [48, 16], [60, 20]], "#1c2860", 3);
    path([[12, 21.4], [24, 17.4], [36, 16.4], [48, 17.4], [60, 21.4]], "#4c64b4", 2);
    path([[12.4, 22.8], [24, 18.8], [36, 17.8], [48, 18.8], [59.6, 22.8]], WHITE[2], 1);
    grp(() => {
      poly([[10, 37], [23, 34], [36, 33], [49, 34], [62, 37], [61, 43], [60, 48], [48, 46], [36, 45], [24, 46], [12, 48], [11, 43]], (u, v, x, y) => pick(wr, 1 - Math.abs((u - 36) / 27 + 0.3) * 0.55 - (v > 43 ? 0.25 : 0) + cloth(u, v, x, y), x, y));
    });
    path([[13, 40], [24, 37], [40, 36], [48, 36.6]], "#ffffff", 2);
    path([[14, 44], [26, 42], [36, 41.6]], WHITE[2], 1); path([[46, 42], [58, 44]], WHITE[2], 1);
    for (let u = 13; u < 60; u += 2.4) dot(u, 43.4 + Math.abs(u - 36) * 0.075, "#98a4c8", 2, 1);
    grp(() => {
      const red = ramp(["#8a1028", "#b01830", "#e42c40", "#ff6470", "#ffc0c4"]);
      const m = (u, v, x, y) => pick(red, 0.55 - (u - 36) * 0.035 - (v - 25) * 0.03 + weave(0.05)(u, v, x, y), x, y);
      box(32.5, 18.5, 39.5, 31.5, m, 1); box(29.5, 21.5, 42.5, 28.5, m, 1);
      ln(33.6, 19.8, 33.6, 22.6, "#ffc0c4", 2); ln(30.6, 23, 33, 23, "#ff6470", 2);
      ln(38.6, 29, 38.6, 30.8, "#8a1028", 2); ln(40, 27.6, 41.8, 27.6, "#8a1028", 2);
    });
  }, false);
  function scene(f, ph) {
    const dy = D(-4 * Math.sin(ph));
    const sh4 = 26 + 4 * Math.sin(ph);
    ell(38, 62.8, sh4 - 2, 1.6, (u, v, x, y) => (((x + y) & 1) && Math.abs(u - 38) > sh4 - 10 ? 0 : C("#8a90b0")));
    put(cap, 0, dy);
    const g = (f % 48) / 48 * 110 - 30;
    if (g > 6 && g < 58) {
      ln(g + 3, 36 + dy / Z, g + 7, 25 + dy / Z, "#ffffff", 2);
      ln(g + 6, 36 + dy / Z, g + 9, 28 + dy / Z, "#ffffff", 1);
    }
    [[8, 8], [63, 7], [66, 52], [7, 55], [36, 57]].forEach(([u, v], i) => {
      const t = (f + i * 10) % 48;
      if (t < 10) spark(u, v, t < 3 || t > 7 ? 1.4 : 3.4, "#7ab4ff", "#cfe4ff");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    cur = fb;
    scene(f, f * Math.PI / 24);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nurse_cap_white_hi;
}
]);
