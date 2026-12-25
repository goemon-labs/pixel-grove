window.pixelBatch("4991-hi",[
function(){
const hair_follicle_hi = (() => {
  // 毛根の断面　12fps・48コマ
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

  const HR = ramp(["#0c0810", "#120c16", "#2a2030", "#4c3c50", "#80708c", "#b4a4c0"]);
  const skinL = mk(() => {
    const epi = ramp(["#b86c50", "#d8905c", "#e8a47c", "#ffd0a8", "#ffe8cc"]);
    const derm = ramp(["#b84c64", "#d46478", "#e88490", "#f49a9c", "#ffc0bc"]);
    const fat = ramp(["#a87418", "#c89020", "#e8b040", "#ffd060", "#ffec98"]);
    grp(() => {
      box(6.5, 26.5, 64.5, 65.5, (u, v, x, y) => {
        const w = 1.5 * Math.sin(u * 0.28);
        const side = u > 60.5 ? -0.24 : u < 8 ? 0.14 : 0;
        if (v < 30 + w) return pick(epi, 0.5 + side + (noise(x >> 2, y >> 1) - 0.5) * 0.4 + (v < 27.6 ? 0.3 : 0), x, y);
        if (v < 34 + w) {
          const cellx = (x + (Math.floor(y / 5) & 1) * 3) % 7;
          return pick(epi, 0.74 + side + (cellx === 0 || y % 5 === 0 ? -0.22 : 0) + (cellx === 3 && y % 5 === 2 ? -0.3 : 0), x, y);
        }
        if (v < 36 + w) return pick(derm, 0.1 + side + speck(0.3)(u, v, x, y), x, y);
        if (v < 55 + w) {
          const fib = Math.sin(v * 1.7 + Math.sin(u * 0.45) * 2.2 + smooth(x * 0.12, y * 0.12) * 5);
          return pick(derm, 0.7 + side + fib * 0.14 + (noise(x, y) > 0.95 ? -0.4 : 0), x, y);
        }
        const gu = (u + (Math.floor((v - 55) / 5) & 1) * 3) % 6 - 3, gv = (v - 55) % 5 - 2.5, d = Math.hypot(gu, gv * 1.2);
        return pick(fat, 0.82 - d * 0.19 + side + (gu < -0.6 && gv < -0.4 && d < 2 ? 0.2 : 0), x, y);
      });
    });
    for (const [u, v] of [[11, 60], [19, 62], [27, 60], [53, 60], [60, 62], [45, 63], [36, 64]]) {
      grp(() => ell(u, v, 3.6, 3, sh(["#c08018", "#d89420", "#f8c438", "#ffe068", "#fff6b0"], null, 0.15)));
      dot(u - 1.4, v - 1.3, "#fffbe0", 3, 2);
    }
    tube([[8, 51], [16, 47], [25, 52], [33, 56], [40, 60]], 1.3, 1.3, sh(["#8a1424", "#d02c3c", "#ff6470", "#ffa0a8"], null, 0.25));
    tube([[8, 54], [18, 51], [26, 55], [34, 59]], 1.2, 1.2, sh(["#24408c", "#4464c8", "#7c98ec", "#b4c8ff"], null, 0.25));
    tube([[16, 47.4], [18, 42], [22, 40]], 0.5, 0.3, "#d02c3c"); tube([[25, 52], [28, 47], [27, 43]], 0.5, 0.3, "#d02c3c");
    grp(() => tube([[32, 28], [36, 36], [40, 46], [42, 52]], 4.5, 6, sh(["#8c3450", "#a84c5c", "#cc6c74", "#e89090", "#ffc0b8"], (u, v, x, y) => (Math.sin((u * 0.4 + v) * 2.6) > 0.7 ? -0.2 : 0), 0.15)));
    for (const [u, v] of [[12, 32], [20, 31], [50, 32], [58, 31], [15, 41], [60, 48], [22, 43], [57, 44], [14, 37]]) { dot(u + 0.4, v, "#b85868", 4, 2); dot(u + 0.2, v - 0.4, "#ffd0c8", 2, 1); }
    path([[9, 28], [13, 27], [17, 27.4]], "#ffe4cc", 2); path([[48, 28], [52, 27.4], [56, 28]], "#ffe4cc", 2);
  }, false);
  const bulbs = [0, 1].map(beat => mk(() => {
    grp(() => ell(43, 54, 8 + beat, 7.5 + beat, sh(["#6c2038", "#8c3450", "#b85068", "#dc7884", "#f8a4a4", "#ffd0c8"], speck(0.18), 0.12)));
    ell(43, 54, 5.5, 5, sh(["#24101c", "#3c1c24", "#5c2c2c", "#80443c", "#a86450"], mott(0.4, 0.5), 0.1));
    grp(() => ell(43, 59, 2.6, 2.6, sh(["#8a1028", "#b01c34", "#e43c50", "#ff8088", "#ffc0c4"], null, 0.2)));
    const gland = sh(["#8a5c08", "#b88408", "#e8b418", "#ffd83c", "#fff48c", "#fffcd0"], speck(0.2), 0.1);
    for (const [u, v, r] of [[47, 39, 4], [52, 42, 4.2], [51, 36, 3.6], [55, 37, 3]]) { grp(() => ell(u, v, r, r, gland)); dot(u - r * 0.4, v - r * 0.45, "#fffcd0", 2, 2); }
    tube([[45, 40], [39, 38]], 1.2, 1.2, gland);
  }, false));
  function scene(f, ph) {
    const beat = f % 12 < 3 ? 1 : 0;
    put(skinL);
    put(bulbs[beat]);
    const g1 = f < 36 ? f / 36 : (48 - f) / 12;
    const top = 15 - 10 * g1;
    const lean = Math.sin(ph);
    grp(() => tube([[42, 53], [39, 44], [35, 36], [31, 28], [27, 20], [24 + lean - g1 * 2, top]], 3, 1, (u, v, x, y, nx, ny, nz, t, s) => {
      const scale = (t * 40 + Math.abs(s) * 1.4) % 1.9;
      return pick(HR, (-0.42 * nx - 0.52 * ny + 0.72 * nz) * 0.6 + (scale < 0.35 ? 0.2 : 0) + (Math.abs(s + 0.4) < 0.12 ? 0.3 : 0), x, y);
    }));
    if (beat) { spark(33, 55, 1.6, "#ffb0b8", "#ffe0e4"); spark(53, 52, 1.6, "#ffb0b8", "#ffe0e4"); }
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
return hair_follicle_hi;
},
function(){
const bungee_tower_hi = (() => {
  // バンジージャンプ台　12fps・48コマ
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

  const STEEL = ["#601810", "#8c2c20", "#c84428", "#f06c34", "#ffa45c", "#ffd098"];
  const steel = sh(STEEL.slice(1), speck(0.1), 0.14);
  const GREY = ["#505878", "#707898", "#b4bcd8", "#d8def0", "#f4f6ff"];
  const tower = mk(() => {
    grp(() => ell(38, 64, 31, 3.6, sh(["#1c4c24", "#2c6c34", "#449c44", "#6cc454", "#a0e470"], (u, v, x, y) => (noise(x, y >> 2) - 0.5) * 0.45, 0.14)));
    ell(53, 64, 11, 1.7, sh(["#2c7cb0", "#4cb4e8", "#8cd8f8", "#c8f0ff"], null, 0.3));
    ln(46, 63.6, 54, 63.6, "#c8f0ff", 1); ln(52, 65, 60, 65, "#c8f0ff", 1);
    grp(() => {
      tube([[13, 63], [18, 12]], 1.7, 1.5, steel);
      tube([[33, 63], [28, 12]], 1.7, 1.5, steel);
      for (let v = 12; v < 62; v += 10) {
        const a = 18 - (v - 12) * 0.098, b = 28 + (v - 12) * 0.098;
        ln(a, v, b + 1, v + 10, STEEL[2], 2); ln(b, v, a - 1, v + 10, STEEL[1], 2); ln(a, v, b, v, STEEL[3], 3); ln(a, v + 0.8, b, v + 0.8, STEEL[1], 1);
        dot(a, v, "#ffd098", 2, 2); dot(b, v, "#ffd098", 2, 2);
      }
    });
    for (const u of [13, 33]) grp(() => box(u - 2.8, 62, u + 2.8, 65, sh(["#4a4e68", "#7a7e98", "#b0b4c8"], speck(0.3), 0.1)));
    grp(() => {
      box(10.5, 10.5, 44.5, 14.6, (u, v, x, y) => C(v < 11.5 ? "#f4f6ff" : v > 13.6 ? "#505878" : (x % 6 < 1 ? "#707898" : "#b4bcd8")), 0.8);
      tube([[30, 12], [53, 10]], 1.4, 1.2, sh(GREY, null, 0.14));
    });
    for (let u = 12; u <= 40; u += 7) { ln(u, 6, u, 10.4, "#707898", 2); ln(u + 0.6, 6, u + 0.6, 10.4, "#d8def0", 1); }
    ln(12, 6, 40.4, 6, "#b4bcd8", 2); ln(12, 8.4, 40.4, 8.4, "#707898", 1);
    ln(23, 6, 52, 10, "#584c60", 1);
    grp(() => ell(52.6, 10.6, 1.6, 1.6, sh(GREY, null, 0.2)));
  }, false);
  function jumper(pose) {
    return memo("j" + pose, () => {
      const x = 36, y = 30, skinM = sh(["#b8704c", "#d08858", "#f8c49a", "#ffe0bc"], null, 0.2);
      grp(() => {
        tube([[x, y + 1], [x, y + 3]], 1.4, 1.4, sh(["#20346c", "#3c5cb0", "#6c8cd8"], null, 0.2));
        tube([[x, y + 3], [x, y + 7]], 2.6, 2.6, sh(["#701020", "#a01c30", "#e43c44", "#ff7c6c", "#ffb4a4"], weave(0.07), 0.16));
        tube([[x - 2, y + 5], [x - 4, y + 6.4], [x - 6, y + (pose ? 10 : 8)]], 1, 0.9, skinM);
        tube([[x + 2, y + 5], [x + 4, y + 6.4], [x + 6, y + (pose ? 8 : 10)]], 1, 0.9, skinM);
        ln(x - 2, y + 4, x + 2, y + 6, "#ffd83c", 2);
      });
      grp(() => {
        ell(x, y + 10, 3.2, 3.2, skinM);
        box(x - 3.5, y + 11, x + 3.5, y + 14, sh(["#b08010", "#e8b018", "#ffd83c", "#fff6a0"], null, 0.25), 1.4);
      });
      dot(x - 1, y + 9, "#251728", 2, 2); dot(x + 1.2, y + 9, "#251728", 2, 2); ln(x - 0.7, y + 7.8, x + 0.8, y + 7.8, "#8a3c30", 1);
    }, false);
  }
  const flag = [0, 1, 2, 3].map(k => mk(() => {
    const w = Math.sin(k * TAU / 4);
    grp(() => poly([[14, 6], [14, 1.4], [18, 2.4 + w * 0.8], [23, 4 - w * 0.6], [18, 4.8 + w * 0.8]], sh(["#b88808", "#ffd83c", "#fff48c"], null, 0.3)));
    ln(14, 1, 14, 6, "#d8def0", 2);
  }, false));
  function scene(f, ph) {
    put(tower);
    put(flag[(f >> 2) % 4]);
    const top = 14;
    let y;
    if (f < 12) y = top + (f / 11) ** 2 * 36;
    else if (f < 38) { const t = f - 12; y = 38 + 12 * Math.cos(t * Math.PI / 6.5) * Math.exp(-t / 18); }
    else { const t = (f - 38) / 10; y = 38 + 12 * Math.cos(26 * Math.PI / 6.5) * Math.exp(-26 / 18); y = y + (top - y) * t; }
    const x = 53 + (f >= 12 && f < 38 ? 3 * Math.sin((f - 12) / 5) * Math.exp(-(f - 12) / 20) : 0);
    const taut = y > 30;
    let qx = 53, qy = 11;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      const nx = 53 + (x - 53) * u + (taut || k === 12 ? 0 : (k % 2 ? 2.4 : -2.4) * Math.max(0, 1 - (y - 14) / 18)), ny = 11 + (y + 0.6 - 11) * u;
      ln(qx, qy, nx, ny, k % 2 ? "#f8d038" : "#3c3450", 2);
      qx = nx; qy = ny;
    }
    put(jumper(f % 8 < 4 ? 0 : 1), D(x - 36), D(y - 30));
    if (f >= 6 && f < 14) for (const s of [-4, 4]) { ln(x + s, y - 8, x + s, y - 2, "#8cc8f0", 2); ln(x + s * 1.5, y - 5, x + s * 1.5, y - 1, "#c8e8fc", 1); }
    if (f >= 10 && f < 18) for (const s of [-1, 1]) dot(52 + s * (4 + f - 10), 61 - (f - 10) * 0.4, "#c8f0ff", 2, 2);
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
return bungee_tower_hi;
},
function(){
const electric_mosquito_coil_hi = (() => {
  // 液体蚊取り器　12fps・48コマ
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

  const WHITE = ["#7880a4", "#8c94b4", "#b8c0dc", "#dce2f4", "#f4f6ff", "#ffffff"];
  const wr = ramp(WHITE);
  const LIQ = ramp(["#2c7c94", "#4c9cb0", "#74d0c4", "#a4ecdc", "#d8fff4"]);
  const plastic = (u0, w) => (u, v, x, y) => { const q = (u - u0) / w; return pick(wr, 1.02 - Math.abs(q - 0.32) * 1.35 + (q > 0.9 ? 0.2 : 0) + (noise(x, y) - 0.5) * 0.05, x, y); };
  const dev = mk(() => {
    grp(() => ell(28, 62, 20, 4, sh(WHITE.slice(0, 5), null, 0.1)));
    grp(() => {
      poly([[15, 34], [41, 34], [45, 61], [11, 61]], plastic(11, 34));
      ln(12.6, 58.6, 43.4, 58.6, WHITE[1], 1); ln(12.8, 59.6, 43.4, 59.6, WHITE[5], 1);
    });
    grp(() => box(17, 41.6, 39, 58, (u, v, x, y) => C(u < 20 ? "#e8fbff" : u > 35.5 ? "#78b4cc" : "#b4e0ec"), 2));
    grp(() => { ell(28, 32, 15, 8, sh(WHITE.slice(1), null, 0.14)); box(13, 31, 43.4, 36.6, plastic(13, 31), 1.4); ln(13.6, 36, 42.8, 36, WHITE[1], 1); }, true);
    grp(() => ell(28, 24, 8, 3.6, sh(WHITE.slice(1), null, 0.2)));
    for (let u = 23.6; u < 33; u += 1.9) { ln(u, 22.6, u - 0.6, 25.6, "#586488", 2); ln(u + 0.7, 22.8, u + 0.1, 25.4, "#ffffff", 1); }
    for (const u of [18, 21, 34, 37]) dot(u, 39, "#8c94b4", 2, 3);
  }, false);
  const leds = [["#0c5c30", "#1c9450", "#54c87c", "#9ce4b4"], ["#149c48", "#34e070", "#b4ffc8", "#ffffff"]].map(list => mk(() => {
    grp(() => ell(28, 34, 2.6, 2.6, sh(list, null, 0.25)));
  }, false));
  function mosquito(w) {
    return memo("m" + w, () => {
      const mx = 36, my = 36, body = sh(["#120e1c", "#1c1828", "#443c54", "#74688c", "#a89cc0"], (u, v) => ((u * 1.4) % 2 < 0.6 ? 0.16 : 0), 0.1);
      grp(() => { ell(mx, my, 3.4, 2, body); ell(mx - 4, my - 1, 2, 2, body); });
      grp(() => {
        ell(mx + 1, my - (w ? 5 : 3), 2.2, w ? 3 : 1.6, (u, v, x, y) => C(((x + y) & 3) === 0 ? "#a8c4e8" : "#d4ecff"));
        ln(mx + 0.6, my - (w ? 3 : 2), mx + 1.6, my - (w ? 7 : 4), "#8ca8d0", 1);
      });
      ln(mx - 5, my + 1, mx - 9, my + 3, "#251728", 1);
      path([[mx - 1, my + 2], [mx - 2.6, my + 4], [mx - 3, my + 7]], "#251728", 1);
      path([[mx + 1, my + 2], [mx + 2.4, my + 4.4], [mx + 2, my + 7]], "#251728", 1);
      path([[mx + 2.4, my + 1], [mx + 5, my + 3], [mx + 5.6, my + 6]], "#251728", 1);
      dot(mx - 5, my - 2, "#ff5c4c", 2, 2); dot(mx - 5.6, my - 2.6, "#ffc0b0", 1, 1);
    }, false);
  }
  function scene(f, ph) {
    put(dev);
    area(18, 44, 37.4, 56.8, (u, v, x, y) => {
      const s = 47 + Math.sin(u * 0.45 + ph * 2);
      if (v < s) return 0;
      if (v < s + 0.8) return C("#e8fffa");
      return pick(LIQ, 0.78 - (v - 47) * 0.03 - (u - 20) * 0.018, x, y);
    });
    box(26.8, 40, 29.8, 56, (u, v, x, y) => C((y + x) % 4 === 0 ? "#6c4c38" : u < 27.8 ? "#c8a880" : "#8a6c50"));
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      dot(22 + i * 6, 56 - t / 6, "#ffffff", 2, 2);
    }
    ln(19.2, 43, 19.2, 54, "#ffffff", 2); ln(21, 43, 21, 45, "#ffffff", 1); ln(36.6, 44, 36.6, 55, "#d8f4ff", 1);
    const lit = f % 16 < 12;
    put(leds[lit ? 1 : 0]);
    if (lit) for (const [a, b] of [[0, -1], [1, 0], [-1, 0]]) ln(28 + a * 3.6, 34 + b * 3.6, 28 + a * 4.8, 34 + b * 4.8, "#54e888", 2);
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const r = 5 + p * 15;
      for (let a = -2.5; a <= -0.62; a += 0.45 / r) {
        const wob = Math.sin(a * 9) * 0.8;
        dot(28 + Math.cos(a) * (r + wob), 23 + Math.sin(a) * (r + wob) * 0.95, p < 0.5 ? "#6cc8e8" : "#a8e0f4", p < 0.7 ? 2 : 1);
      }
    }
    const u = f / 48;
    const mx = 52 + 9 * Math.sin(u * Math.PI) + Math.sin(ph * 6);
    const my = 34 - 20 * Math.sin(u * Math.PI) + 2 * Math.sin(ph * 5);
    put(mosquito(f % 4 < 2 ? 1 : 0), D(mx - 36), D(my - 36));
    if (f % 12 < 6) for (const [a, b] of [[6, -6], [8, -3]]) { ln(mx + a, my + b, mx + a, my + b + 1.6, "#4cb4f0", 2); dot(mx + a, my + b - 0.4, "#a8e0f4", 2, 2); }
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
return electric_mosquito_coil_hi;
},
function(){
const hirezake_hi = (() => {
  // 炙りひれ酒　12fps・48コマ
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

  const CLAY = ["#121834", "#1c2448", "#2c3c6c", "#40589c", "#6484c4", "#a4c0f0", "#e4eeff"];
  const cr = ramp(CLAY);
  const sake = ramp(["#a86004", "#c07c0c", "#e8a41c", "#ffc83c", "#ffe884", "#fff8c4"]);
  const dried = ramp(["#24100a", "#3c1c10", "#80441c", "#b87430", "#e8b464"]);
  const glaze = (u0, w) => (u, v, x, y) => {
    const q = (u - u0) / w;
    return pick(cr, 0.84 - Math.abs(q - 0.3) * 1.05 + (Math.abs(q - 0.17) < 0.028 ? 0.34 : 0) + (q > 0.9 ? 0.16 : 0) + (smooth(x * 0.14, y * 0.09) - 0.5) * 0.2 + (noise(x, y) > 0.95 ? 0.24 : 0), x, y);
  };
  const cup = mk(() => {
    grp(() => {
      ell(34, 63, 22, 3.6, sh(["#4a2410", "#6e3a1c", "#9c5c2c", "#c8884c", "#e8b474"], woodH(0.22), 0.14));
    });
    grp(() => {
      poly([[14, 33], [54, 33], [51, 58], [47, 62], [21, 62], [17, 58]], glaze(14, 40));
      box(17, 44.6, 52, 46.8, (u, v, x, y) => C(u < 26 ? "#ffffff" : u < 44 ? "#e4e8f4" : "#a4b0d4"));
      box(17.4, 48.6, 51.4, 49.8, (u, v) => C(u < 44 ? "#e4e8f4" : "#a4b0d4"));
      for (let u = 20; u < 50; u += 7) { path([[u, 57], [u + 3, 53], [u + 6, 57]], "#c8d4f4", 2); dot(u + 3, 55.6, "#c8d4f4", 2, 2); }
      ln(19, 36, 20, 43, "#a4c0f0", 2); dot(19.4, 35.4, "#e4eeff", 3, 2);
    });
    grp(() => ell(34, 33, 20, 5.5, sh(CLAY.slice(2), null, 0.16)));
    ell(34, 33, 17, 4, "#8a5008");
    ell(34, 34, 16, 3, (u, v, x, y) => pick(sake, 0.55 - (u - 34) * 0.016 + Math.sin(u * 0.9 + v * 2.4) * 0.13, x, y));
    ln(24, 34, 30, 35, "#fff4b0", 2); dot(44, 33.6, "#fff4b0", 3, 1);
  }, false);
  const fin = mk(() => {
    grp(() => {
      poly([[36, 35], [37.4, 29], [39, 22], [41, 25], [43, 24], [45, 25], [47, 23], [49, 27], [53, 26], [50, 30], [46, 35]], (u, v, x, y) => {
        const a = Math.atan2(36 - v, u - 34);
        return pick(dried, 0.9 - (34 - v) * 0.055 + (Math.sin(a * 22) > 0.55 ? 0.2 : 0) + (smooth(x * 0.4, y * 0.4) - 0.5) * 0.4 + speck(0.2)(u, v, x, y), x, y);
      });
      ln(40, 34, 40, 25, "#e8b464", 1); ln(42, 34, 46, 26, "#e8b464", 1); ln(44, 34, 51, 27, "#e8b464", 1);
    });
    ln(35, 35.4, 47, 35.4, "#ffc83c", 2);
  }, false);
  const lid = mk(() => {
    grp(() => { ell(34, 28, 19, 6, sh(CLAY.slice(1, 6), (u, v, x, y) => (smooth(x * 0.14, y * 0.14) - 0.5) * 0.24, 0.12)); box(16, 29, 53, 31, glaze(16, 37), 0.8); });
    grp(() => ell(34, 22, 6, 2.8, sh(CLAY.slice(2), null, 0.2)));
    ell(34, 22, 3, 1.3, CLAY[2]);
    ln(20, 28, 25, 26, "#a4c0f0", 2); dot(32.6, 20.8, "#e4eeff", 4, 2);
    path([[24, 30], [34, 30.4], [44, 30]], "#e4e8f4", 2);
    for (const r of [11]) for (let a = 0.3; a < Math.PI - 0.2; a += 0.11) dot(34 + Math.cos(a) * r * 1.3, 27 + Math.sin(a) * r * 0.24, "#a4c0f0", 1, 1);
  }, false);
  function scene(f, ph) {
    put(cup); put(fin);
    const t = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
    if (t > 0.9) {
      const k = f - 16;
      const h = k < 4 ? 6 + k * 2 : k > 14 ? 14 - (k - 14) * 2 : 13 + (f % 3);
      const s = [0, 2, 0, -2][f % 4];
      grp(() => {
        poly([[18, 33], [19.6, 29.6], [21 + s, 33 - h * 0.7], [23, 30], [24, 29], [27 + s, 33 - h], [28.4, 29], [29, 27], [31, 29], [33 - s, 33 - h * 0.65], [34, 29], [35, 33], [27, 36]], (u, v, x, y) => C(smooth(x * 0.4, y * 0.25 + f) > 0.6 ? "#3c90ff" : "#2c74f0"));
        poly([[21, 33], [23, 30], [26 + s, 33 - h * 0.65], [28, 30], [29, 29], [32, 32], [27, 34]], "#5cd0ff");
        ell(27, 32, 3, 2.4, sh(["#8ce4ff", "#e0fcff", "#ffffff"], null, 0.4));
      });
      for (const [a, b] of [[20 - s, 20], [35 + s, 17], [26 + s * 0.6, 33 - h - 3]]) { dot(a, b, "#8cd8ff", 2, 3); dot(a, b - 0.8, "#e0fcff", 1, 1); }
    }
    put(lid, D(-6 * t), D(-16 * t));
    if (t < 0.5) { steam(52, 24, f, 13, 2); steam(14, 24, f + 12, 13, 2); }
    else steam(52, 30, f, 13, 3);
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
return hirezake_hi;
},
function(){
const fukusuke_doll_hi = (() => {
  // 福助人形　12fps・48コマ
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

  const SKINC = ["#9c6854", "#c08870", "#e8b494", "#fcd8bc", "#fff0e0"];
  const HAIR = ramp(["#0a0612", "#120c1c", "#2c2440", "#544870", "#8878a8"]);
  const hakama = ramp(["#24243c", "#3c3c60", "#585884", "#7878a0", "#a0a0c4"]);
  const shirt = ramp(["#6c6e90", "#8a8cac", "#c8cce0", "#eef0fa", "#ffffff"]);
  const skinM = sh(SKINC.slice(1), (u, v, x, y) => (noise(x, y) - 0.5) * 0.04, 0.2);
  const TEAL = ["#08242c", "#0c3c4c", "#14606c", "#20848c", "#48b4ac", "#90e0d0"];
  const lower = mk(() => {
    const cushion = ramp(["#5c0818", "#8a1428", "#c02838", "#e8484c", "#ff8074"]);
    grp(() => poly([[7, 56], [65, 56], [68, 63], [62, 66], [10, 66], [4, 63]], (u, v, x, y) => {
      const brocade = ((x + y) % 12 < 2 && (x - y + 240) % 12 < 2) ? 0.3 : 0;
      return pick(cushion, (v < 59 ? 0.72 : v < 63 ? 0.48 : 0.24) + weave(0.06)(u, v, x, y) + brocade - (u - 36) * 0.003, x, y);
    }));
    for (const u of [6, 66]) { grp(() => ell(u, 63, 2, 2.6, sh(["#8a5c08", "#c88c10", "#f8c428", "#ffe878"], null, 0.2))); ln(u - 0.6, 63, u - 1, 65.6, "#c88c10", 1); ln(u + 0.6, 63, u + 1, 65.6, "#f8c428", 1); }
    grp(() => poly([[18, 46], [54, 46], [61, 56], [54, 61], [18, 61], [11, 56]], (u, v, x, y) => pick(hakama, (v > 57 ? 0.18 : 0.55) + (u % 5 < 1 ? 0.32 : u % 5 < 2 ? -0.14 : 0) - (u - 36) * 0.005 + weave(0.05)(u, v, x, y), x, y)));
    grp(() => poly([[24, 40], [48, 40], [50, 55], [22, 55]], (u, v, x, y) => pick(shirt, 1.02 - Math.abs((u - 22) / 28 - 0.32) * 1.2 + weave(0.04)(u, v, x, y), x, y)));
    path([[31, 40], [36, 47], [41, 40]], "#8a8cac", 2);
  }, false);
  function arms(q) {
    return memo("a" + q, () => {
      const sy = 38 + q, teal = ramp(TEAL.slice(1));
      const cloth = u0 => (u, v, x, y) => pick(teal, 1 - Math.abs((u - u0) / 26 - 0.32) * 1.35 + weave(0.06)(u, v, x, y) + ((u * 1.3 + v) % 7 < 1 && (v - u * 0.6 + 70) % 7 < 2 ? 0.3 : 0), x, y);
      grp(() => poly([[8, sy], [26, sy - 3], [34, 55], [22, 55], [18, sy + 9]], cloth(8)));
      grp(() => poly([[64, sy], [46, sy - 3], [38, 55], [50, 55], [54, sy + 9]], cloth(46)));
      ln(10, sy, 25, sy - 2.2, "#f8d048", 2); ln(47, sy - 2.2, 62, sy, "#f8d048", 2);
      for (const u of [19, 53]) { ell(u, sy + 4, 2.5, 2.5, "#f4f6ff"); for (let k = 0; k < 5; k++) dot(u + Math.cos(k * TAU / 5) * 1.3, sy + 4 + Math.sin(k * TAU / 5) * 1.3, "#c02838", 2, 2); dot(u, sy + 4, "#e8b838", 2, 2); }
      grp(() => box(23.5, 52.6, 48.5, 56.8, sh(["#a87410", "#e8b838", "#fff0a0"], weave(0.2), 0.2), 0.8));
      ln(25, 54, 46, 54, "#fff0a0", 1);
      for (const u of [29, 43]) {
        grp(() => ell(u, 58, 5, 3, skinM));
        ln(u - 0.4, 57, u - 0.4, 60, SKINC[1], 1); ln(u + 1.8, 57.4, u + 1.8, 59.8, SKINC[1], 1); ln(u - 2.6, 57.4, u - 2.6, 59.8, SKINC[1], 1);
      }
    }, false);
  }
  function head(q) {
    return memo("h" + q, () => {
      const b = q / 10, hy = 28 + 11 * b * 0.8, ry = 17 - b * 2;
      for (const u of [16, 56]) { grp(() => ell(u, hy + 4, 4, 6, skinM)); ell(u + (u < 36 ? -0.6 : 0.6), hy + 4.6, 1.5, 3, SKINC[1]); }
      grp(() => ell(36, hy, 19, ry, skinM));
      grp(() => {
        area(15, hy - 20, 57, hy + 2, (u, v, x, y) => {
          const nx = (u - 36) / 19.6, ny = (v - hy) / (ry + 0.6);
          if (nx * nx + ny * ny > 1) return 0;
          const edge = hy - 10 + 9 * b + 8 * nx * nx * nx * nx;
          if (v > edge) return 0;
          const strand = Math.sin((u - 36) * 2.4 / (1 + (v - hy + 18) * 0.08) + smooth(x * 0.2, y * 0.2) * 2);
          return pick(HAIR, 0.4 - nx * 0.4 - ny * 0.2 - 0.12 + (strand > 0.7 ? 0.18 : 0) + (Math.abs(nx * nx * 0.7 + (ny + 0.66) * (ny + 0.66) * 6 - 0.2) < 0.08 && nx < 0.2 ? 0.3 : 0), x, y);
        });
      });
      const ky = hy - 19 + 7 * b;
      grp(() => {
        tube([[36, ky + 2], [36, ky - 2 + b * 3], [36, ky - 4 + b * 9]], 2.6, 2.2, sh(["#120c1c", "#2c2440", "#544870", "#8878a8"], (u) => (Math.sin(u * 5) > 0.5 ? 0.2 : 0), 0.14));
      });
      grp(() => box(32.5, ky - 0.5, 39.5, ky + 1.6, sh(["#c8cce0", "#f4f6ff", "#ffffff"], null, 0.3), 0.8));
      const ey = hy + 1 + 3 * b;
      if (b > 0.35) {
        for (const u of [27, 45]) path([[u - 3, ey + 1.8], [u - 1.4, ey + 2.9], [u, ey + 3.2], [u + 1.4, ey + 2.9], [u + 3, ey + 1.8]], "#251728", 2);
      } else {
        for (const u of [27, 45]) {
          ell(u, ey + 1, 2.4, 3, "#251728"); ell(u, ey + 2.2, 1.4, 1.2, "#5c3830");
          box(u - 1.6, ey - 1, u + 0.2, ey + 0.6, "#ffffff"); dot(u + 1, ey + 2.6, "#ffffff", 2, 2);
          path([[u - 3.2, ey - 4.2], [u - 1, ey - 5.2], [u + 2.4, ey - 4.6]], "#3c2c40", 3);
        }
      }
      for (const u of [23, 49]) { ell(u, ey + 6, 3.2, 1.8, (a, c, x, y) => (((x + y) & 1) && Math.abs(a - u) > 1.6 ? 0 : C("#f89090"))); ln(u - 1, ey + 5.4, u + 0.4, ey + 5.4, "#ffc0b8", 1); }
      ln(35.4, ey + 4.6, 36.4, ey + 4.8, SKINC[1], 2);
      path([[33, ey + 8], [35, ey + 9.2], [37, ey + 9.2], [39, ey + 8]], "#b02830", 3);
      ln(35, ey + 10.6, 37, ey + 10.6, SKINC[2], 1);
    }, false);
  }
  function scene(f, ph) {
    const t = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 30 ? 1 : f < 40 ? (40 - f) / 10 : 0;
    const b = t * t * (3 - 2 * t);
    put(lower);
    put(arms(Math.round(5 * b)));
    put(head(Math.round(10 * b)));
    if (f >= 30 && f < 46) {
      const k = f - 30;
      spark(8 + k * 0.25, 20 - k * 0.5, k > 12 ? 1.4 : 3);
      spark(64 - k * 0.25, 26 - k * 0.5, k > 12 ? 1.4 : 3);
    } else if (f < 8) spark(62, 14, f < 3 || f > 5 ? 1.2 : 2.4);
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
return fukusuke_doll_hi;
},
function(){
const corner_flag_hi = (() => {
  // コーナーフラッグ　12fps・48コマ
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
  function spin(L, a, cu, cv, dx, dy) {
    const cx = px(cu), cy = px(cv), ca = Math.cos(a), sa = Math.sin(a);
    dx = dx || 0; dy = dy || 0;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - cx, qy = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + dx + qx * ca - qy * sa, ry = cy + dy + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const qx = x + 0.5 - cx - dx, qy = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + qx * ca + qy * sa), sy = Math.floor(cy - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) cur[y * S + x] = c;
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

  const turf = ramp(["#1c5424", "#2c7c30", "#3c9c3c", "#52b848", "#8ce064", "#c4f48c"]);
  const YEL = ramp(["#b07808", "#d89810", "#ffcc24", "#ffe048", "#fff070", "#fffcc0"]);
  const RED = ramp(["#7c0c1c", "#b01828", "#e42c34", "#ff6454", "#ff9c88"]);
  const BR = ramp(["#6c7494", "#8c94b4", "#c4cce4", "#eef2fc", "#ffffff"]);
  const field = mk(() => {
    grp(() => {
      poly([[3, 52], [24, 42], [68, 54], [42, 68]], (u, v, x, y) => {
        const stripe = Math.floor((u + v * 2) / 14) % 2 ? 0.36 : 0.56;
        return pick(turf, stripe + (noise(x, y >> 2) - 0.5) * 0.4 + (smooth(x * 0.1, y * 0.1) - 0.5) * 0.18, x, y);
      });
      poly([[3, 52], [42, 65], [42, 68], [3, 55]], (u, v, x, y) => C(noise(x >> 1, y >> 1) > 0.6 ? "#6a4424" : "#256c2c"));
      poly([[68, 54], [42, 65], [42, 68], [68, 57]], (u, v, x, y) => C(noise(x >> 1, y >> 1) > 0.6 ? "#4a2c18" : "#1c5424"));
    });
    const arc = [];
    for (let k = 0; k <= 20; k++) {
      const a = k / 20;
      arc.push([(1 - a) * (1 - a) * 10 + 2 * a * (1 - a) * 33 + a * a * 33 + 0.4, (1 - a) * (1 - a) * 55 + 2 * a * (1 - a) * 56 + a * a * 45 + 0.4]);
    }
    path(arc, "#f8fcff", 4);
    path([[9, 55], [40, 65]], "#f8fcff", 3); path([[24, 43], [64, 53.4]], "#f8fcff", 3);
    for (const [u, v] of [[12, 51], [30, 47], [47, 52], [55, 57], [36, 63], [20, 57], [39, 50], [58, 52]]) {
      ln(u, v, u - 0.6, v - 1.6, "#8ce064", 1); ln(u + 0.8, v, u + 1, v - 2, "#c4f48c", 1); ln(u + 1.6, v, u + 2.6, v - 1.2, "#8ce064", 1);
    }
    ell(18, 53, 4, 2, "#2c7c30");
    grp(() => tube([[18, 53], [18, 7]], 1.3, 1.3, sh(["#6c7494", "#8c94b4", "#c8d0e8", "#ffffff"], null, 0.2)));
    for (const v of [38, 45]) ln(17, v, 19, v, "#6c7494", 1);
    grp(() => ell(18, 6, 2.4, 2.4, sh(["#8a5c08", "#c88c10", "#f8c428", "#fff09c"], null, 0.2)));
    dot(17.2, 5.2, "#ffffff", 2, 2);
  }, false);
  const balls = [0, 1, 2, 3, 4, 5, 6, 7].map(k => () => memo("b" + k, () => {
    const spin = k * TAU / 20;
    grp(() => ell(36, 36, 6, 6, (u, v, x, y, nx, ny, nz) => {
      const l = -0.42 * nx - 0.52 * ny + 0.72 * nz;
      let patch = Math.hypot(u - 36 - Math.cos(spin) * 0.8, v - 36 - Math.sin(spin) * 0.8) < 1.9;
      for (let i = 0; i < 5; i++) {
        const a = spin + i * TAU / 5;
        const du = u - 36 - Math.cos(a) * 5.2, dv = v - 36 - Math.sin(a) * 5.2;
        if (du * du + dv * dv < 2.2) patch = true;
        else {
          const t = (u - 36) * Math.cos(a) + (v - 36) * Math.sin(a), s = -(u - 36) * Math.sin(a) + (v - 36) * Math.cos(a);
          if (t > 1.6 && t < 4 && Math.abs(s) < 0.35) return pick(BR, l * 0.5, x, y);
        }
      }
      if (patch) return C(l > 0.7 ? "#544870" : "#302840");
      return pick(BR, l * 0.75 + 0.28, x, y);
    }));
  }, false));
  function scene(f, ph) {
    put(field);
    const wy = u => 2.6 * Math.sin((u - 19) * 0.32 - ph * 3) * (u - 19) / 24;
    grp(() => {
      area(19, 3, 45.6, 36, (u, v, x, y) => {
        const k = (u - 19) / 26;
        if (k < 0 || k > 1) return 0;
        const w = wy(u), y0 = 9 + k * 8 + w, y1 = 30 - k * 11 + w;
        if (v < y0 || v > y1) return 0;
        const slope = wy(u + 1.2) - wy(u - 0.4);
        const shade = -slope * 0.42 + weave(0.04)(u, v, x, y) - (u < 20.2 ? 0.2 : 0);
        const mid = y0 + (y1 - y0) * 0.5;
        if (v > mid) return pick(RED, 0.52 + shade + (v > y1 - 1 ? -0.14 : 0), x, y);
        return pick(YEL, 0.55 + shade + (v < y0 + 1 ? 0.2 : 0), x, y);
      });
    });
    let bx = 31, by = 52, moving = false, spin = 0;
    if (f >= 14 && f < 34) {
      const u = (f - 14) / 20;
      bx = 31 + 30 * u + 6 * Math.sin(u * Math.PI);
      by = 52 - 95 * u * (1 - u) - 30 * u;
      moving = true; spin = f * 0.9;
    } else if (f >= 34) {
      const u = (f - 34) / 14;
      bx = 61 - 30 * u; by = 45 + 7 * u - Math.abs(Math.sin(u * Math.PI * 3)) * 6 * (1 - u);
      spin = -f * 0.7;
    }
    if (moving) {
      for (let k = 1; k <= 3; k++) {
        const u = Math.max(0, (f - 14 - k * 1.4) / 20);
        puff(31 + 30 * u + 6 * Math.sin(u * Math.PI), 52 - 95 * u * (1 - u) - 30 * u, 3.4 - k, "#88a8d8", "#e4f2ff", "#b4ccf0");
      }
    }
    if (!moving) ell(bx, 58, 5, 1, "#2c7c30");
    const frame = ((Math.round(spin / (TAU / 40)) % 8) + 8) % 8;
    put(balls[frame](), D(bx - 36), D(by - 36));
    if (f >= 13 && f < 18) { spark(27, 55, 3.4); puff(24, 58, 1.8, "#8cc468", "#e8fcc8", "#c8e8a8"); dot(22, 55 - (f - 13), "#8ce064", 2, 2); dot(35, 57 - (f - 13) * 0.7, "#c4f48c", 2, 2); }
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
return corner_flag_hi;
},
function(){
const azuki_arai_hi = (() => {
  // 小豆洗い　12fps・48コマ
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

  const SKINC = ["#5c4838", "#7c6450", "#a8886c", "#ccaa88", "#e8ccac", "#fce8d0"];
  const water = ramp(["#1c5890", "#2c78bc", "#46a8dc", "#7cd4f0", "#c4f0fc"]);
  const robe = ramp(["#24160a", "#38240c", "#5c3c1c", "#80582c", "#a87c44", "#cca468"]);
  const bamboo = ramp(["#4a2808", "#8a5418", "#b07c30", "#d49c44", "#f0c068", "#ffe09c"]);
  const skinM = sh(SKINC.slice(1), (u, v, x, y) => (smooth(x * 0.25, y * 0.25) - 0.5) * 0.2 + (noise(x, y) > 0.95 ? -0.2 : 0), 0.14);
  const river = mk(() => {
    grp(() => poly([[3, 57], [14, 54], [34, 56], [56, 54], [69, 57], [66, 65], [52, 68], [20, 68], [6, 65]], (u, v, x, y) => pick(water, 0.86 - (v - 54) * 0.062 + Math.sin(u * 0.7 + v * 2.2 + Math.sin(u * 0.23) * 3) * 0.1, x, y)));
    const rock = sh(["#2c2840", "#4c4860", "#6c6884", "#9894ac", "#c4c0d4", "#e4e0ec"], (u, v, x, y) => (smooth(x * 0.3, y * 0.3) - 0.5) * 0.4 + speck(0.2)(u, v, x, y), 0.12);
    for (const [u, v, r] of [[8, 53, 5], [63, 52, 6], [56, 56, 3.6]]) {
      grp(() => ell(u, v, r, r * 0.7, rock));
      for (let k = -3; k <= 3; k++) dot(u + k * r * 0.2, v - r * 0.62 + Math.abs(k) * 0.3, noise(k + 9, r | 0) > 0.5 ? "#5c8c44" : "#80ac54", 3, 2);
    }
    for (const u of [25, 46]) {
      grp(() => ell(u, 52, 7, 5, sh(["#1c1630", "#2c2440", "#453860", "#5c4c7c", "#80709c"], weave(0.05), 0.14)));
    }
    grp(() => poly([[27, 31], [45, 31], [51, 53], [21, 53]], (u, v, x, y) => {
      const q = (u - 21) / 30;
      return pick(robe, 1.02 - Math.abs(q - 0.32) * 1.3 + weave(0.1)(u, v, x, y) + (Math.sin(u * 0.9 + v * 0.1) > 0.8 ? -0.16 : 0), x, y);
    }));
    path([[31, 33], [34, 37], [37, 41]], "#e0d4b4", 3); path([[41, 33], [38, 36], [35, 40]], "#e0d4b4", 3);
  }, false);
  const head = mk(() => {
    for (const u of [19, 53]) { grp(() => ell(u, 24, 4, 3, skinM)); ell(u, 24.2, 1.8, 1.3, SKINC[2]); }
    grp(() => ell(36, 21, 17, 14, skinM));
    ell(30, 11.6, 5, 2, (u, v, x, y) => (((x + y) & 1) ? 0 : C(SKINC[5])));
    path([[30, 11.4], [36, 10.4], [42, 11.4]], SKINC[1], 2); path([[32, 13.4], [36, 12.8], [40, 13.4]], SKINC[1], 2);
    for (const u of [28, 44]) path([[u - 4.6, 26.4], [u - 1, 27.6], [u + 3, 27]], SKINC[2], 1);
    dot(36, 25.6, SKINC[1], 4, 2); dot(36, 24.6, SKINC[5], 3, 3);
    grp(() => poly([[30, 29], [36, 29.8], [42, 29], [39, 33], [33, 33]], sh(["#5c1820", "#8a2c34", "#b4505c"], null, 0.25)));
    box(32.8, 29.4, 35, 31.6, "#fffbe8"); box(38.6, 29.4, 40.8, 31.6, "#fffbe8");
  }, false);
  const basket = mk(() => {
    grp(() => {
      area(17, 40, 55, 55.4, (u, v, x, y) => {
        const nx = (u - 36) / 19, ny = (v - 41) / 14;
        if (v < 41 || nx * nx + ny * ny > 1) return 0;
        const wu = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(1.02 - ny * ny)))) * 9;
        const wv = (v - 41) * 0.62;
        const over = (Math.floor(wu) + Math.floor(wv)) & 1;
        const t = over ? wu % 1 : wv % 1;
        const edge = Math.abs(((t + 2) % 1) - 0.5);
        return pick(bamboo, 0.7 - nx * 0.26 - ny * 0.2 + (over ? 0.1 : -0.08) - (edge > 0.36 ? 0.34 : 0), x, y);
      });
      ell(36, 41, 19, 5, (u, v, x, y, nx, ny) => pick(bamboo, 0.66 - nx * 0.25 - ny * 0.2 + (((u - v * 1.4 + 90) % 3) < 0.8 ? -0.34 : 0.1), x, y));
    });
    ell(36, 41, 16, 3.4, sh(["#4a2808", "#7c4c18", "#a86c28"], woodH(0.3), 0.1));
    for (let i = 0; i < 46; i++) {
      const u = 23.4 + (i * 11.3) % 25, v = 39.4 + (i * 7.7) % 4.2;
      if (((u - 36) / 15) ** 2 + ((v - 41) / 3.2) ** 2 > 1) continue;
      ell(u, v, 1.3, 1, i % 3 === 0 ? "#7c1424" : i % 3 === 1 ? "#a82434" : "#c43c48");
      dot(u - 0.4, v - 0.4, "#e8606c", 2, 1);
    }
    for (const s of [-1, 1]) {
      grp(() => ell(36 + s * 18, 43, 3.6, 3, skinM));
      for (const k of [-1, 0.4, 1.8]) ln(36 + s * 16.4, 43 + k, 36 + s * 18.4, 43.3 + k, SKINC[1], 1);
    }
  }, false);
  function scene(f, ph) {
    const s = 3 * Math.sin(ph * 4);
    put(river);
    for (let i = 0; i < 6; i++) {
      const u = 8 + (i * 13 + f * 54 / 48) % 54;
      ln(u, 60 + (i % 3) * 2, u + 4, 60 + (i % 3) * 2, "#d4f6ff", 2); ln(u - 2, 61 + (i % 3) * 2, u + 1, 61 + (i % 3) * 2, "#7cd4f0", 1);
    }
    put(head);
    for (const [u, v, dx, dy] of [[21, 16, -6, -3], [20, 20, -7, 1], [51, 16, 6, -3], [52, 20, 7, 1], [34, 8, -3, -5], [37, 7, 1, -4], [40, 8, 5, -3]]) {
      const w = Math.sin(ph * 2 + u);
      path([[u, v], [u + dx * 0.55, v + dy * 0.4 - 0.6 + w * 0.3], [u + dx, v + dy + w]], "#eef0fa", 2);
      ln(u, v + 0.9, u + dx * 0.7, v + dy * 0.6 + 0.9 + w * 0.5, "#b8bcd4", 1);
    }
    const blink = f >= 36 && f < 39;
    for (const u of [28, 44]) {
      if (blink) { path([[u - 4.4, 21.4], [u, 23], [u + 4.4, 21.4]], "#251728", 2); continue; }
      grp(() => ell(u, 21, 5.4, 5.4, sh(["#d8d0b8", "#fffbe8", "#ffffff"], null, 0.35)));
      const e = u + s * 0.4;
      ell(e, 22, 2.7, 2.9, "#2c1c28"); ell(e, 23.2, 1.7, 1.2, "#6c3c38"); ell(e, 21.8, 1.1, 1.3, "#0c0810");
      dot(e - 1, 20.8, "#ffffff", 3, 3); dot(e + 1.2, 23.4, "#ffffff", 1, 1);
    }
    path([[23, 14], [27, 13.4], [31, 15]], "#f4f4fc", 3); path([[41, 15], [45, 13.4], [49, 14]], "#f4f4fc", 3);
    put(basket, D(s), 0);
    const zx = 36 + s;
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 4) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const u = zx + dir * (8 + i + p * 9), v = 39 - Math.sin(p * Math.PI) * (7 + i % 3 * 3) + p * 8;
      grp(() => ell(u + 0.5, v + 0.5, 1.3, 1.1, "#c02c40"));
      dot(u, v, "#ff8088", 2, 2);
      const q = ((f + i * 4 + 6) % 12) / 12;
      const wx = zx + dir * (14 + q * 9), wy = 54 - Math.sin(q * Math.PI) * (8 + i % 3 * 2);
      ell(wx, wy + 0.4, 0.8, 1.2, sh(["#6cc8f0", "#b4e8fc", "#e0faff"], null, 0.4));
      dot(wx - dir * 1.2, wy + 2, "#6cc8f0", 2, 2);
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
return azuki_arai_hi;
},
function(){
const fez_hat_hi = (() => {
  // 房付きフェズ帽　12fps・48コマ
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
  function spin(L, a, cu, cv, dx, dy) {
    const cx = px(cu), cy = px(cv), ca = Math.cos(a), sa = Math.sin(a);
    dx = dx || 0; dy = dy || 0;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - cx, qy = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const rx = cx + dx + qx * ca - qy * sa, ry = cy + dy + qx * sa + qy * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const qx = x + 0.5 - cx - dx, qy = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + qx * ca + qy * sa), sy = Math.floor(cy - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) cur[y * S + x] = c;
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

  const CY = 58;
  const red = ramp(["#300410", "#4a0818", "#741022", "#9c182c", "#c42838", "#e85058", "#ff8c88"]);
  const felt = (u, v, x, y) => (smooth(x * 0.4, y * 0.4) - 0.5) * 0.14 + (noise(x, y) - 0.5) * 0.12;
  const hat = mk(() => {
    grp(() => {
      poly([[14, 55], [17, 40], [20, 24], [26, 21], [46, 21], [52, 24], [55, 40], [58, 55], [53, 58], [48, 59], [36, 60], [24, 59], [19, 58]], (u, v, x, y) => {
        const half = 15 + (v - 22) * 0.21;
        const q = (u - 36) / half;
        const l = 0.82 - Math.abs(q + 0.32) * 0.56 - (q > 0.8 ? 0.06 : 0) + (q > 0.9 ? 0.14 : 0);
        return pick(red, l - (v < 28 ? (28 - v) * 0.02 : 0) + felt(u, v, x, y), x, y);
      });
    });
    const band = [[15, 51], [20, 52.8], [25, 54], [36, 55], [47, 54], [52, 52.8], [57, 51]];
    path(band, "#300410", 4); path(band.map(p => [p[0], p[1] + 1.6]), "#741022", 3); path(band.map(p => [p[0], p[1] - 1.4]), "#c42838", 1);
    for (let u = 17; u < 56; u += 2.2) dot(u, 57.4 - (u - 36) * (u - 36) * 0.008, "#e85058", 2, 1);
    path([[22.4, 30], [21, 38], [19.4, 47]], "#e85058", 3); path([[24.6, 31], [23.4, 37]], "#ff8c88", 1);
    grp(() => poly([[20, 24], [24, 20], [31, 18], [41, 18], [48, 20], [52, 24], [46, 27], [36, 28], [26, 27]], (u, v, x, y) => pick(red, 0.66 - (u - 36) * 0.008 + (v - 23) * 0.01 + felt(u, v, x, y), x, y)));
    path([[27, 21], [32, 19.6], [40, 19.6]], "#e85058", 2);
  }, false);
  const CORD = ["#0c0812", "#181020", "#342840", "#64547c", "#9888b0"];
  const cordM = sh(CORD.slice(1), (u, v, x, y) => ((x + y) % 4 < 2 ? 0.2 : -0.06), 0.1);
  function scene(f, ph) {
    const a = 0.17 * Math.sin(ph);
    ell(36, 64.4, 21, 1.5, (u, v, x, y) => (((x + y) & 1) && Math.abs(u - 36) > 14 ? 0 : C("#8a86a4")));
    spin(hat, a, 36, CY);
    const ca = Math.cos(a), sa = Math.sin(a);
    const pt = (u, v) => [36 + (u - 36) * ca - (v - CY) * sa, CY + (u - 36) * sa + (v - CY) * ca];
    const sw = -Math.sin(ph - 0.9);
    const top = pt(36, 23);
    const knot = [top[0] + 14, top[1] - 1];
    const end = [knot[0] + Math.sin(sw * 0.75) * 15 + 1, knot[1] + Math.cos(sw * 0.75) * 17];
    const mid = [knot[0] + 4 + Math.sin(sw * 0.4) * 5, knot[1] + 4];
    grp(() => tube([top, [top[0] + 10, top[1] - 4], knot, mid, end], 1.15, 1.15, cordM));
    grp(() => {
      ell(top[0], top[1], 3.2, 2.2, sh(CORD.slice(1), weave(0.14), 0.16));
      dot(top[0] - 1, top[1] - 0.8, "#9888b0", 3, 2);
    });
    const dx = Math.sin(sw), dy = Math.cos(sw);
    grp(() => {
      for (let k = -4; k <= 4; k++) {
        const j = k * 0.75, len = 11 + (k & 1 ? -0.8 : 0.4);
        const ex = end[0] + dx * len + dy * j * 1.7, ey = end[1] + dy * len - dx * j * 1.7;
        const bend = Math.cos(ph - 0.9) * 0.7;
        const m = [end[0] + dx * 6 + dy * j * 1.3 + dy * bend, end[1] + dy * 6 - dx * j * 1.3 - dx * bend];
        path([end, m, [ex, ey]], k & 1 ? "#181020" : k < 0 ? "#64547c" : "#342840", 3);
        dot(ex, ey, "#9888b0", 1, 2);
      }
    });
    grp(() => {
      ell(end[0] + dx, end[1] + dy, 2.8, 2.4, sh(["#8a5c10", "#d89c20", "#ffd44c", "#fff4ac"], (u, v) => (((u - v) * 2) % 2 < 0.7 ? -0.2 : 0), 0.2));
    });
    if (f % 24 < 8) { const p = pt(27, 36); spark(p[0], p[1], f % 24 < 2 || f % 24 > 5 ? 1.4 : 2.8, "#ff9ca0", "#ffd8d8"); }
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
return fez_hat_hi;
},
function(){
const blue_flycatcher_hi = (() => {
  // オオルリ　12fps・48コマ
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

  const LAPIS = ["#080c38", "#101c64", "#1c34a4", "#2c58dc", "#4c8cf8", "#9cd4ff"];
  const lr = ramp(LAPIS);
  const green = ramp(["#14401c", "#246c2c", "#3c9c3c", "#6cc44c", "#a8e470", "#d8f8a0"]);
  const throat = ramp(["#0c0818", "#18102c", "#34284c", "#544878"]);
  const feather = (s) => (u, v, x, y) => {
    const row = Math.floor(v / s), k = ((u + (row & 1) * s * 0.7) % (s * 1.4)) / (s * 1.4) - 0.5;
    const edge = (v / s - row) - (1 - k * k * 2.2);
    return (edge > -0.28 && edge < 0.02 ? -0.17 : edge >= 0.02 ? 0.09 : 0) + (smooth(x * 0.6 - y * 0.2, y * 0.25) - 0.5) * 0.14;
  };
  const branch = mk(() => {
    const bark = sh(["#24120a", "#3c2010", "#5c3418", "#84502c", "#ac7444", "#d09c68"], (u, v, x, y) => (Math.sin(v * 3.4 + smooth(x * 0.14, y * 0.14) * 7) > 0.65 ? -0.24 : 0) + speck(0.24)(u, v, x, y), 0.1);
    grp(() => tube([[48, 54], [55, 60], [62, 62]], 1.6, 0.8, bark));
    grp(() => tube([[7, 60], [20, 56], [40, 56], [64, 50]], 2.8, 2, bark));
    ell(7.4, 60, 1.6, 2.4, sh(["#84502c", "#ac7444", "#e0b880"], (u, v) => (Math.hypot(u - 7.4, v - 60) % 1.2 < 0.5 ? -0.3 : 0), 0.3));
    for (const [u, v] of [[30, 56], [52, 53]]) { ell(u, v, 1.4, 1, "#3c2010"); dot(u - 0.5, v - 0.4, "#84502c", 2, 1); }
  }, false);
  function leaf(i, w) {
    return memo("l" + i + "," + w, () => {
      const [u0, v] = [[62, 45], [60, 62], [11, 63]][i], u = u0 + w * 0.5;
      grp(() => poly([[u - 5.6, v], [u - 3, v - 2.6], [u + 0.6, v - 2.8], [u + 3.4, v - 1.8], [u + 6, v], [u + 3, v + 2.2], [u - 0.6, v + 2.8], [u - 3.6, v + 1.8]], (a, b, x, y) => pick(green, (b < v ? 0.72 : 0.42) - (a - u) * 0.025 + (((a - u - Math.abs(b - v) * 1.1 + 40) % 2.4) < 0.6 ? -0.2 : 0), x, y)));
      ln(u - 5, v, u + 4.4, v, "#246c2c", 1);
    }, false);
  }
  const tails = [-2, 0].map(k => mk(() => {
    grp(() => tube([[25, 44], [15, 52], [8, 55 + k]], 5, 2.6, sh(LAPIS.slice(0, 5), feather(2.6), 0.04)));
    path([[9, 55 + k], [15, 52], [22, 48]], LAPIS[0], 2); path([[11, 52.4 + k * 0.6], [20, 46]], LAPIS[4], 2); path([[10, 57 + k], [18, 53]], LAPIS[1], 1);
  }, false));
  const feet = mk(() => {
    for (const u of [32, 40]) {
      ln(u, 51, u, 55.6, "#4c3440", 3); ln(u + 0.5, 51, u + 0.5, 55, "#8c6c74", 1);
      for (const d of [-2.2, 0, 2.2]) { path([[u, 55.6], [u + d, 56.6], [u + d * 1.1, 58]], "#4c3440", 2); dot(u + d * 1.1, 58, "#1c1018", 2, 2); }
    }
  }, false);
  function bird(p) {
    return memo("bd" + p, () => {
      const white = ramp(["#7c84ac", "#98a0c4", "#c8d0e8", "#eef2fc", "#ffffff"]);
      grp(() => ell(32, 39, 13 + p, 14 + p, sh(LAPIS.slice(0, 5), feather(2.8), 0.08)));
      grp(() => {
        area(26, 30, 50, 56, (u, v, x, y) => {
          const nx = (u - 37) / (9.5 + p), ny = (v - 42) / (11.5 + p);
          if (nx * nx + ny * ny > 1.02 || u + v < 68) return 0;
          return pick(white, 0.85 - nx * 0.3 - ny * 0.45 + feather(2.4)(u, v, x, y) * 0.55, x, y);
        });
      });
      const hx = 39, hy = 24 - p;
      grp(() => ell(hx, hy, 11, 10.5, sh(LAPIS.slice(0, 5), feather(2), 0.1)));
      grp(() => {
        area(hx - 6, hy, hx + 14, 40, (u, v, x, y) => {
          const a = ((u - hx - 4) / 8.5) ** 2 + ((v - hy - 7) / (7 + p)) ** 2;
          if (a > 1.02 || v < hy + 1 + Math.max(0, hx + 3 - u) * 0.5) return 0;
          return pick(throat, 0.62 - (u + v - hx - hy - 8) * 0.04 + feather(2)(u, v, x, y), x, y);
        });
      });
      path([[hx - 6, hy - 6], [hx - 2, hy - 8.6], [hx + 3, hy - 9.2]], LAPIS[5], 2); path([[hx - 8, hy - 3], [hx - 7, hy - 4.6]], LAPIS[5], 2);
      grp(() => tube([[30, 34], [24, 42], [17, 49]], 6, 1.6, sh(LAPIS.slice(0, 5), feather(2.4), 0.14)));
      path([[21, 40], [25, 36], [29, 33]], LAPIS[5], 2); path([[21, 45], [25, 42], [29, 39]], LAPIS[1], 2); path([[18, 48], [26, 43]], LAPIS[0], 2);
      path([[23, 41.6], [28, 37]], LAPIS[4], 1); path([[17, 49.4], [23, 46]], LAPIS[4], 1);
      grp(() => ell(hx + 4, hy - 1, 3, 3, "#141024"));
      ell(hx + 4, hy + 0.4, 1.8, 1.1, "#3c3468");
      box(hx + 2.6, hy - 3, hx + 4.8, hy - 1, "#ffffff"); dot(hx + 5.4, hy + 0.8, "#8c84b4", 2, 2);
    }, false);
  }
  const beaks = [0, 1].map(open => mk(() => {
    const bx = 49, hy = 24;
    const horn = sh(["#141020", "#241c38", "#383050", "#585078", "#8880a8"], null, 0.2);
    if (open) {
      grp(() => poly([[bx, hy - 2], [bx + 9, hy - 4], [bx + 1, hy + 2]], horn));
      grp(() => poly([[bx, hy + 3], [bx + 8, hy + 6], [bx - 1, hy + 5]], horn));
      box(bx - 0.2, hy + 1.8, bx + 3, hy + 3.2, "#f07484"); ln(bx + 0.6, hy - 1.8, bx + 6, hy - 3.2, "#b0a8cc", 1);
    } else {
      grp(() => poly([[bx, hy - 1], [bx + 9, hy + 2], [bx, hy + 4]], horn));
      ln(bx + 0.4, hy + 1.8, bx + 7, hy + 2, "#141020", 1); ln(bx + 0.8, hy - 0.2, bx + 5.6, hy + 1, "#b0a8cc", 1);
    }
  }, false));
  function note(u, v, c, dk) {
    grp(() => {
      ell(u + 1, v + 4.6, 1.8, 1.35, c);
      box(u + 1.9, v - 0.4, u + 3, v + 4.6, c);
      tube([[u + 2.6, v - 0.2], [u + 4.2, v + 1], [u + 4.6, v + 2.8]], 0.75, 0.35, c);
      dot(u + 0.4, v + 4, "#fff0c0", 3, 2); dot(u + 2.2, v + 2, dk, 1, 3);
    });
  }
  function scene(f, ph) {
    const sing = f % 24 >= 6 && f % 24 < 18;
    const p = sing ? 1 : 0;
    const open = sing && f % 6 < 4;
    put(branch);
    for (let i = 0; i < 3; i++) put(leaf(i, Math.round(2 * Math.sin(ph + i * 2))));
    put(tails[f % 24 < 4 ? 0 : 1]);
    put(feet);
    put(bird(p));
    put(beaks[open ? 1 : 0], 0, D(-p));
    for (let i = 0; i < 2; i++) {
      const q = ((f + 18 + i * 24) % 48) / 48;
      note(53 + i * 5 + Math.sin(q * 7) * 2, 6 + q * 27, i ? "#f0589c" : "#ffb024", i ? "#a82464" : "#b87008");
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
return blue_flycatcher_hi;
},
function(){
const smorrebrod_hi = (() => {
  // 北欧のオープンサンド　12fps・48コマ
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

  const crumb = ramp(["#24100a", "#321808", "#4c2818", "#6a3c20", "#7c4828", "#a86c3c", "#c49464", "#e4bc88"]);
  const pulp = ramp(["#d8a810", "#f8d428", "#ffee6c", "#fff8b4"]);
  const bread = mk(() => {
    const side = (base, crust) => (u, v, x, y) => {
      let l = base + (smooth(x * 0.35, y * 0.35) - 0.5) * 0.36;
      if (noise(x >> 1, y >> 1) > 0.86) l += 0.3; else if (noise((x >> 1) + 57, y >> 1) > 0.86) l -= 0.2;
      return pick(crumb, l, x, y);
    };
    grp(() => {
      poly([[5, 48], [42, 56], [42, 66], [5, 57]], side(0.34));
      poly([[42, 56], [67, 44], [67, 53], [42, 66]], side(0.18));
    });
    ln(5.6, 55.8, 42, 64.8, "#24100a", 3); ln(42, 64.8, 66.4, 52, "#24100a", 3);
    grp(() => poly([[5, 48], [30, 37], [67, 44], [42, 56]], side(0.54)));
    path([[6, 48], [42, 56]], "#c49464", 2); path([[43, 56], [66, 45]], "#a86c3c", 2);
    for (let i = 0; i < 34; i++) {
      const a = noise(i, 3), b = noise(i, 9);
      const u = 5 + 37 * a + 25 * b, v = 48 + 8 * a - 11 * b + (i % 2 ? 0 : 0.6);
      if (u > 8 && u < 64) ln(u, v, u + 1, v + 0.3, i % 3 ? "#e4bc88" : "#24100a", 2);
    }
    grp(() => poly([[9, 47], [27, 39], [60, 44], [43, 52]], sh(["#c89838", "#e8c05c", "#ffe488", "#fff6c0"], speck(0.16), 0.2)));
    ln(12, 47, 40, 51.4, "#fff6c0", 2);
  }, false);
  const salad = mk(() => {
    const g = ramp(["#1c5420", "#2c7c28", "#48a834", "#78d048", "#b8f070", "#e0fca8"]);
    for (const [u, v] of [[14, 47], [22, 42], [50, 44], [42, 50], [56, 45], [28, 50]]) {
      grp(() => ell(u, v, 6.3, 3.6, (a, b, x, y, nx, ny) => {
        const d = Math.hypot(nx, ny), ang = Math.atan2(ny, nx);
        if (d > 0.82 + Math.sin(ang * 11 + u) * 0.16) return 0;
        const vein = Math.abs(Math.sin(ang * 4.5)) < 0.22 && d > 0.2;
        return pick(g, 0.52 - nx * 0.18 - ny * 0.32 + (vein ? 0.22 : 0) + (d > 0.66 ? 0.14 : 0), x, y);
      }));
    }
  }, false);
  function eggLayer() {
    return mk(() => {
      grp(() => {
        ell(36, 36, 8, 5.6, sh(["#989cbc", "#b8bcd4", "#e4e6f2", "#ffffff"], speck(0.06), 0.34));
        ell(36, 36, 4.2, 3, sh(["#c86c04", "#e88c0c", "#ffb818", "#ffdc48", "#fff4a8"], (u, v, x, y) => (noise(x, y) - 0.5) * 0.2, 0.2));
        dot(34.2, 34.8, "#fffbe0", 3, 2);
      });
    }, false);
  }
  const egg = eggLayer();
  const shrimpL = [[-1, 28, 34], [1, 45, 33], [1, 36, 25]].map(([dir, x, y]) => mk(() => {
    const pts = [[x + 7 * dir, y + 3], [x + 6.6 * dir, y], [x + 5 * dir, y - 3], [x + 2 * dir, y - 4.8], [x - 1 * dir, y - 5], [x - 4 * dir, y - 3.6], [x - 6 * dir, y - 1], [x - 5.8 * dir, y + 2], [x - 4 * dir, y + 4]];
    const sr = ramp(["#98281c", "#b83c30", "#e8685c", "#ff9c84", "#ffc8ac", "#ffeadc"]);
    grp(() => poly([[x - 3.4 * dir, y + 3], [x - 8.4 * dir, y + 7.4], [x - 5 * dir, y + 6], [x - 4 * dir, y + 8.6], [x - 0.6 * dir, y + 6.6], [x - 2.4 * dir, y + 3.6]], sh(["#b83c30", "#f4503c", "#ff9c84"], speck(0.2), 0.2)));
    grp(() => tube(pts, 4, 1.8, (u, v, px0, py0, nx, ny, nz, t, s) => {
      const seg = (t * 7 + Math.abs(s) * 0.35) % 1;
      let l = (-0.42 * nx - 0.52 * ny + 0.72 * nz) * 0.6 + 0.3;
      if (seg < 0.17) l -= 0.24; else if (seg < 0.4) l += 0.3;
      return pick(sr, l + speck(0.1)(u, v, px0, py0), px0, py0);
    }));
    path([[x + 1 * dir, y - 4], [x - 1 * dir, y - 8], [x - 3 * dir, y - 8.6]], "#fff0e4", 1);
    path([[x - 3 * dir, y - 3], [x - 7 * dir, y - 5.4]], "#f4503c", 1);
    dot(x + 6.6 * dir, y + 2.2, "#251728", 2, 2); dot(x + 6.4 * dir, y + 1.8, "#ffffff", 1, 1);
  }, false));
  const mayo = mk(() => {
    grp(() => ell(36, 39, 11, 7, sh(["#a88848", "#c8a860", "#ecd090", "#fff0c0", "#fffbe4"], mott(0.3, 0.35), 0.14)));
    for (const [u, v] of [[30, 40], [40, 37], [43, 42], [33, 36]]) dot(u, v, "#7c9c40", 2, 2);
  }, false);
  const lemon = mk(() => {
    grp(() => {
      ell(27, 24, 6, 6, sh(["#a07c08", "#c8a010", "#f8d428", "#ffee6c"], speck(0.24), 0.2));
      ell(27, 24, 4.6, 4.6, "#fffbe0");
      ell(27, 24, 3.9, 3.9, (u, v, x, y) => {
        const a = Math.atan2(v - 24, u - 27), d = Math.hypot(u - 27, v - 24);
        if (Math.abs(Math.sin(a * 4)) < 0.3 || d < 0.7) return C("#fffbe0");
        return pick(pulp, 0.7 - d * 0.08 + (noise(x, y) - 0.5) * 0.6, x, y);
      });
    });
  }, false);
  function dill(i, w) {
    return memo("d" + i + "," + w, () => {
      const [x, y, lean] = i ? [33, 22, -2] : [42, 24, 5];
      const tx = x + lean + w * 0.5, ty = y - 12;
      grp(() => {
        ln(x, y, tx, ty, "#2c7428", 2);
        for (let k = 1; k <= 5; k++) {
          const q = k / 5.6, a = x + (tx - x) * q, b = y + (ty - y) * q, len = 4.6 - k * 0.35;
          for (const s of [-1, 1]) {
            ln(a, b, a + s * len, b - len * 0.6, (k + (s > 0 ? 1 : 0)) % 2 ? "#48a834" : "#78d048", 2);
            ln(a + s * len * 0.55, b - len * 0.33, a + s * len * 0.7, b - len * 0.85, "#78d048", 1);
            dot(a + s * len, b - len * 0.6, "#b8f070", 2, 2);
          }
        }
        ln(tx, ty, tx + 0.4, ty - 2, "#78d048", 2); dot(tx + 0.4, ty - 2, "#e0fca8", 2, 2);
      });
    }, false);
  }
  function scene(f, ph) {
    const w = k => Math.sin(ph * 2 + k) * 1.1;
    put(bread); put(salad);
    put(egg, D(20 - 36), D(42 - 36) + D(w(0)));
    put(egg, D(51 - 36), D(41 - 36) + D(w(2)));
    put(mayo);
    put(shrimpL[0], 0, D(w(1)));
    put(shrimpL[1], 0, D(w(3)));
    put(egg, 0, D(41 - 36) + D(w(4)));
    put(shrimpL[2], 0, D(w(5)));
    put(lemon, 0, D(w(2)));
    put(dill(0, Math.round(2 * Math.sin(ph * 2 + 1))), 0, D(w(5)));
    put(dill(1, Math.round(2 * Math.sin(ph * 2 + 3))), 0, D(w(5)));
    for (const [u, v] of [[14, 51], [33, 53], [58, 47], [47, 49]]) { ell(u + 0.4, v, 1.4, 0.9, sh(["#98101c", "#e42c40", "#ff8088"], null, 0.3)); dot(u, v - 0.4, "#ffd0d4", 1, 1); }
    [[22, 39], [43, 29], [52, 39], [32, 32]].forEach(([u, v], i) => {
      const t = (f + i * 12) % 48;
      if (t < 8) spark(u, v, t < 3 || t > 5 ? 1.4 : 3.2);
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
return smorrebrod_hi;
}
]);
