window.pixelBatch("5131-hi",[
function(){
const kente_robe_hi = (() => {
  // ケンテ織の礼装　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const skin = ramp("2e120c 4e2416 763a20 9c542c c07a44 dea468", 14);
  const hair = ramp("0c0810 1c1420 342838 544660", 8);
  const gold = ramp("5a3008 8a5412 cf8d1e ffc63a ffe466 fff7bd", 12);
  const red = ramp("3a0810 6e0f1e a3162a d02432 ec3d3c ff7a62", 12);
  const grn = ramp("08281c 14432f 1f6b3c 359a45 6cc74e b4e86a", 12);
  const blk = ramp("100a16 251728 3e2c44", 6);
  const RAMPS = [gold, red, grn, blk];
  const grain = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) grain[y * S + x] = (h2(x, y) - 0.5) * 0.08;
  const body = layer(() => {
    ell(34, 12.4, 7.2, 8, (nx, ny, nz, lx, ly, x, y) => pick(skin, lt(nx, ny, nz) * 0.85 + 0.1, x, y));
    rect(31, 18, 7, 7, (lx, ly, x, y) => pick(skin, cyl(lx, 31, 38) * 0.8 - (ly < 21 ? 0.14 : 0), x, y));
    ell(34, 8, 8.2, 5.2, (nx, ny, nz, lx, ly, x, y) => pick(hair, lt(nx, ny, nz) + (vn(x * 0.6, y * 0.6) - 0.5) * 0.8, x, y));
    rect(27, 8, 2, 4.4, hair[2]); rect(40, 8, 2, 4.4, hair[1]);
    for (const ex of [30.9, 36.9]) {
      ell(ex, 12.8, 1.4, 1.2, WHITE); ell(ex + 0.2, 13, 0.85, 1, hair[0]); dot(ex, 12.6, WHITE, 1);
      line(ex - 1.6, 11, ex + 1.4, 10.6, hair[1]);
    }
    line(34, 13.4, 33.4, 15, skin[5]); line(32, 16.6, 35.6, 16.6, red[3]); line(32.6, 17.4, 35, 17.4, skin[3]);
  });
  const arm = layer(() => {
    ell(22, 30, 9, 8, (nx, ny, nz, lx, ly, x, y) => pick(skin, lt(nx, ny, nz) * 0.9 + 0.06, x, y));
    rod(17, 30, 13, 46, 4, 3, skin, 0.05);
    ell(12.6, 49, 3.2, 3.7, (nx, ny, nz, lx, ly, x, y) => pick(skin, lt(nx, ny, nz) * 0.85 + 0.08, x, y));
    line(11, 50, 11.6, 52.4, skin[2]); line(13, 50, 13.2, 52.6, skin[2]);
    poly([[24, 22], [44, 22], [44, 40], [22, 40]], (lx, ly, x, y) => pick(skin, 0.64 - (lx - 24) * 0.012 - (ly - 22) * 0.01, x, y));
    rect(12, 40, 6, 2.2, (lx, ly, x, y) => pick(gold, cyl(lx, 12, 18) + ((x & 3) === 0 ? -0.2 : 0.05), x, y));
  });
  let shine = 0, pw = 0;
  function weave(u, v, lx, ly, x, y) {
    const sx = u + Math.floor((v - 20) / 9);
    const band = Math.floor(sx / 6), col = sx - band * 6;
    const row = (((v + band * 4) % 12) + 12) % 12;
    const kind = ((band % 3) + 3) % 3;
    let r, l = 0.66;
    if (col < 0.55) { r = blk; l = 0.3; }
    else if (kind === 0) {
      if (row < 4) r = row >= 1.6 && row < 2.8 ? gold : red;
      else if (row < 8) { r = gold; l = ((Math.floor(col * 1.25) + Math.floor(row * 1.25)) & 1) ? 0.64 : 0.86; }
      else r = col >= 2.6 && col < 3.6 ? blk : grn;
    } else if (kind === 1) {
      if (row < 6) r = Math.abs(col - 3.4) + Math.abs(row - 3) < 1.2 ? grn : Math.abs(col - 3.4) + Math.abs(row - 3) < 2.7 ? red : gold;
      else { r = gold; if (row >= 8.8 && row < 10) l = 0.9; else if (row >= 7 && row < 7.5) { r = blk; l = 0.4; } }
    } else {
      if (row < 3) r = grn;
      else if (row < 6) r = (Math.floor(col * 0.9) & 1) ? gold : grn;
      else if (row < 9) r = red;
      else r = (Math.floor(col * 0.9) & 1) ? blk : gold;
    }
    if (((band % 12) + 12) % 12 === shine && r !== blk) l += 0.17;
    const fold = (lx * 0.8 + ly * 0.45 + pw) % 15;
    if (fold < 2.4) l -= 0.28; else if (fold < 3.6) l -= 0.12; else if (fold > 7 && fold < 9) l += 0.09;
    if (col >= 0.55 && col < 1.2) l -= 0.1;
    l += ((x + y) & 1 ? 0.05 : -0.04) + grain[y * S + x] - (lx - 34) * 0.004;
    return pick(r, l, x, y, 0.05);
  }
  function render(t) {
    const ph = t / 48 * TAU;
    shine = Math.floor(t / 4) % 12;
    pw = 0.6 * Math.sin(ph * 2) + 15;
    stamp(body);
    stamp(arm);
    obj(() => {
      const sw = i => 1.8 * Math.sin(ph * 2 + i * 1.3);
      const hem = [];
      for (let i = 0; i <= 8; i++) hem.push([56 - i * 5.25 + sw(i), 60 + 1.5 * Math.sin(ph * 2 + i * 1.8)]);
      poly([[39, 21], [50, 25], [55, 36]].concat(hem, [[20, 42], [27, 35], [34, 27]]), (lx, ly, x, y) => {
        const off = sw((56 - lx) / 5.25) * cl((ly - 30) / 30, 0, 1);
        return weave(lx - off, ly, lx, ly, x, y);
      });
      for (let i = 0; i < 8; i++) {
        const a = hem[i], b = hem[i + 1];
        for (let k = 0.15; k < 1; k += 0.25) {
          const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
          line(x, y, x + 0.4 * Math.sin(ph * 2 + i + k * 3), y + 1.8, k < 0.5 ? gold[9] : red[7]);
        }
      }
    });
    obj(() => {
      poly([[41, 20], [49, 22], [55, 30], [58, 47], [52, 50], [49, 36], [31, 40], [22, 45], [21, 40], [33, 30]], (lx, ly, x, y) => weave(ly + 3, lx, lx, ly, x, y));
    });
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 24) % 48;
      if (u % 12 < 4) spark([46, 27, 38, 49][Math.floor(u / 12)], [28, 47, 36, 54][Math.floor(u / 12)], u % 12 < 2 ? 5 : 3);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return kente_robe_hi;
},
function(){
const huipil_hi = (() => {
  // 刺繍の貫頭衣ウィピル　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const cloth = ramp("7d6e82 a89aa4 ccc0bc e8dcca f8f0e0 ffffff", 16);
  const red = ramp("6e0f1e a3162a d02432 ec3d3c ff7a62", 10);
  const blue = ramp("1c2a5e 2850a0 3a86d8 6cc0f0", 8);
  const pink = ramp("8e2a5a c8487e ee74a0 ffa6c0 ffd8e0", 10);
  const grn = ramp("14432f 1f6b3c 359a45 6cc74e b4e86a", 10);
  const gold = ramp("8a5412 cf8d1e ffc63a ffe466 fff7bd", 10);
  const teal = ramp("0e3c48 1f7c86 3fc4c8 a8f4ee", 8);
  const purple = ramp("3a1f5c 5e3390 8a52c4 b884e6 e2c4fa", 10);
  const orange = ramp("8a2e10 c4501a f47a24 ff9c32 ffc46a", 10);
  const dk = ramp("140e20 2e2a3e 4a4560", 6);
  const stitch = (r, base) => (lx, ly, x, y) => pick(r, base + (((x + y * 2) % 4 === 0) ? 0.28 : ((x + y * 2) % 4 === 2 ? -0.18 : 0)), x, y, 0.04);
  const dress = layer(() => {
    poly([[12, 9], [56, 9], [59, 51], [9, 51]], (lx, ly, x, y) => {
      const fold = Math.sin(lx * 0.55 + Math.sin(ly * 0.07) * 1.4) * cl((ly - 18) / 24, 0, 1);
      let v = 0.82 + fold * 0.11 - (lx - 34) * 0.0036 + (x % 3 === 0 ? -0.035 : 0) + (y % 3 === 0 ? -0.035 : 0) + (h2(x, y) - 0.5) * 0.045;
      if (ly < 10.4) v = 0.98;
      return pick(cloth, v, x, y);
    });
    for (const sx of [15, 51.4]) rect(sx, 10, 2.2, 41, (lx, ly, x, y) => ((ly - 10) % 6 < 3 ? stitch(red, 0.6) : stitch(blue, 0.55))(lx, ly, x, y));
    rect(10, 43.6, 49, 2.6, (lx, ly, x, y) => ((Math.abs((lx % 4) - 2) * 1.2 > ly - 43.6) ? stitch(pink, 0.55) : stitch(gold, 0.6))(lx, ly, x, y));
    rect(9, 46.2, 51, 2.6, (lx, ly, x, y) => ((lx % 4 < 2) !== (ly < 47.4) ? stitch(grn, 0.55) : stitch(teal, 0.5))(lx, ly, x, y));
    ell(34, 10, 12.4, 10.4, (nx, ny, nz, lx, ly, x, y) => (ly < 10 ? 0 : stitch(red, 0.5 - ny * 0.1)(lx, ly, x, y)));
    ell(34, 10, 10.2, 8.2, (nx, ny, nz, lx, ly, x, y) => (ly < 10 ? 0 : (Math.floor(Math.atan2(ny, nx) * 7) & 1 ? stitch(pink, 0.6) : stitch(gold, 0.5))(lx, ly, x, y)));
    ell(34, 10, 7.6, 5.6, (nx, ny, nz, lx, ly, x, y) => (ly < 9.4 ? 0 : pick(dk, 0.3 + ny * 0.4, x, y)));
    for (const [x, y] of [[30, 23], [38, 23], [19, 37], [49, 37], [34, 41], [20, 27], [48, 26], [34, 36]]) {
      for (const d of [-1, 1]) ell(x + d * 1.4, y - 0.6, 1.5, 0.9, (nx, ny, nz, lx, ly, px, py) => pick(grn, 0.6 - ny * 0.3, px, py));
      line(x, y - 0.4, x, y + 1.4, grn[3]);
    }
  });
  const COLS = [red, purple, pink, blue, orange, gold, pink];
  const FL = [[23, 18], [23, 29], [34, 27], [45, 29], [45, 18], [28, 38], [40, 38]];
  function flower(i, on) {
    const [fx, fy] = FL[i], c = COLS[i], big = i === 2 ? 1 : 0, n = c.length - 1;
    const r = 3 + big + (on ? 1 : 0);
    for (const d of [-1, 1]) {
      ell(fx + d * (5 + big), fy + 3, 2.8, 1.7, (nx, ny, nz, lx, ly, x, y) => pick(grn, lt(nx, ny, nz) + (Math.abs(ny) < 0.14 ? -0.3 : 0), x, y));
    }
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU - Math.PI / 2 + (on ? 0.35 : 0), ca = Math.cos(a), sa = Math.sin(a);
      ell(fx + ca * r * 0.8, fy + sa * r * 0.8, 2.3 + big * 0.4, 2.3 + big * 0.4, (nx, ny, nz, lx, ly, x, y) => {
        const out = nx * ca + ny * sa;
        let v = (on ? 0.62 : 0.46) + out * 0.22 - ny * 0.12 + ((x + y) % 3 === 0 ? 0.1 : -0.03);
        return pick(c, v, x, y);
      });
      line(fx + ca * 1.4, fy + sa * 1.4, fx + ca * r * 0.95, fy + sa * r * 0.95, c[on ? 3 : 1]);
    }
    ell(fx, fy, 1.7, 1.7, (nx, ny, nz, lx, ly, x, y) => pick(on && i !== 5 ? gold : i === 5 ? orange : gold, lt(nx, ny, nz) + ((x ^ y) & 1 ? 0.1 : -0.05), x, y));
  }
  const flowersOff = FL.map((q, i) => layer(() => flower(i, false)));
  const flowersOn = FL.map((q, i) => layer(() => flower(i, true)));
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(dress);
    const bloom = Math.floor(t / 6) % 8;
    for (let i = 0; i < 7; i++) stamp(bloom === i ? flowersOn[i] : flowersOff[i]);
    if (bloom < 7) spark(FL[bloom][0] + 4, FL[bloom][1] - 4, t % 6 < 3 ? 5 : 3);
    const TC = [red, gold, grn, blue, pink];
    obj(() => {
      for (let i = 0; i < 10; i++) {
        const x = 11 + i * 5, s = 1.7 * Math.sin(ph * 2 - i * 0.7), r = TC[i % 5], n = r.length - 1;
        line(x, 51.4, x + s * 0.4, 55, r[n >> 1], 2);
        ell(x + s * 0.5, 56, 1.6, 1.5, (nx, ny, nz, lx, ly, px, py) => pick(r, lt(nx, ny, nz) + 0.1, px, py));
        poly([[x + s * 0.5 - 1, 56.6], [x + s * 0.5 + 1, 56.6], [x + s * 1.25 + 1.8, 62], [x + s * 1.25 - 1.6, 62]], (lx, ly, px, py) => pick(r, 0.6 + ((px - Math.round(s * 3)) % 2 ? 0.25 : -0.15) - (ly - 57) * 0.05, px, py, 0.04));
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return huipil_hi;
},
function(){
const straw_mino_hi = (() => {
  // 藁の雨蓑　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const straw = ramp("4a2408 74400c a06814 cc9420 ecc038 ffe06a fff4b8", 18);
  const cord = ramp("3a1c10 6a361a 9c5a24 cc8a38", 8);
  const R = hex("#6cc0f0"), R2 = hex("#bdeaff"), R3 = hex("#3a86d8");
  let SEED = 0, P = 0;
  function layerDraw(top, bot, tw, bw, seed) {
    obj(() => {
      const ya = Math.floor(top * Z), yb = Math.ceil((bot + 4) * Z);
      for (let y = ya; y <= yb; y++) {
        const ly = y / Z, u = Math.min(1, Math.max(0, (ly - top) / (bot - top)));
        const half = tw + (bw - tw) * u;
        const xa = Math.floor((34 - half) * Z), xb = Math.ceil((34 + half) * Z);
        for (let x = xa; x <= xb; x++) {
          const lx = x / Z;
          const sway = Math.round(u * u * 3.2 * Math.sin(P * 3 + seed + lx * 0.12));
          const sc = (lx - 34) * (1 - u * 0.25) * 1.7 + 80 + seed * 3 + Math.sin(ly * 0.4 + lx * 0.3) * 0.25;
          const id = Math.floor(sc), f = sc - id;
          const end = bot + h2(id, seed * 7 + 1) * 4;
          if (ly > end) continue;
          let v = 0.42 + h2(id, seed + 11) * 0.34 + (f < 0.28 ? -0.24 : f < 0.6 ? 0.16 : 0);
          v -= (lx - 34) * 0.011;
          if (ly < top + 2.4) v -= 0.3;
          if (ly > end - 1) v -= 0.14;
          if (((ly * 1.7 + h2(id, 3) * 9) % 7) < 0.6) v -= 0.16;
          const xx = x + sway;
          if (xx >= 0 && xx < S && y >= 0 && y < S) scratchPut(xx, y, pick(straw, v, xx, y));
        }
      }
    });
  }
  function scratchPut(x, y, c) { dev(x, y, c, 1); }
  const collar = layer(() => {
    rect(22, 23, 25, 3.2, (lx, ly, x, y) => pick(cord, 0.6 + Math.sin((lx + ly) * 4.2) * 0.3 - (ly - 23) * 0.1, x, y));
    rod(29, 25, 27, 34.4, 0.8, 0.8, cord, -0.15); rod(39, 25, 41, 34.4, 0.8, 0.8, cord, -0.15);
    ball(34, 27, 2.6, 2.6, cord);
  });
  const hat = layer(() => {
    poly([[34, 6], [44, 11], [58, 21], [50, 24], [34, 25.2], [18, 24], [10, 21], [24, 11]], (lx, ly, x, y) => {
      const a = Math.atan2(ly - 3, lx - 34), rib = ((a * 17) % 1 + 1) % 1;
      const r = Math.hypot(lx - 34, (ly - 3) * 1.5);
      let v = (lx < 28 ? 0.74 : lx < 41 ? 0.62 : 0.4) + (rib < 0.22 ? -0.2 : rib < 0.55 ? 0.14 : 0) + ((r % 2.6) < 0.6 ? -0.12 : 0) + (h2(x, y) - 0.5) * 0.08;
      if (ly > 21.4) v -= 0.22;
      return pick(straw, v, x, y);
    });
    for (let i = 0; i <= 90; i++) {
      const x = 17 + i * 34 / 90, y = 17 + 2.6 * (1 - Math.pow((x - 34) / 17, 2));
      dot(x, y, cord[(i % 5) < 3 ? 2 : 5], 2);
    }
    ell(34, 7, 3.2, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(cord, lt(nx, ny, nz) + 0.1, x, y));
  });
  const drops = [[8, 0], [15, 20], [23, 9], [45, 31], [53, 15], [60, 38], [31, 27], [39, 3], [6, 34], [62, 5]];
  function render(t) {
    P = t / 48 * TAU;
    layerDraw(40, 56, 14, 24, 2);
    layerDraw(31, 44, 12, 21, 1);
    layerDraw(23, 34, 8, 17, 0);
    stamp(collar);
    stamp(hat);
    drops.forEach(([x, o], i) => {
      const u = (t + o) % 16;
      const onHat = x >= 14 && x <= 54;
      const floor = onHat ? 6 + Math.abs(x - 34) * 0.6 : 56 - (i % 3) * 5;
      const y = 3 + u * 4.4;
      if (y < floor) {
        for (let k = 0; k < 6; k++) {
          const yy = y - k * 0.5;
          if (yy > 1) glint(x - u / 4 + k * 0.08, yy, k < 2 ? R2 : k < 4 ? R : R3, k < 3 ? 2 : 1);
        }
      } else if (y < floor + 14) {
        const k = Math.floor((y - floor) / 4.4), bx = x - Math.floor(u / 4);
        glint(bx - 1 - k, floor - 1 - (k < 2 ? k : 1), R2); glint(bx + 1 + k, floor - 1 - (k < 2 ? k : 1), R2);
        glint(bx - 0.5 - k * 0.5, floor - 2 - k * 0.6, R); glint(bx + 0.5 + k * 0.5, floor - 2 - k * 0.6, R);
        if (!k) glint(bx, floor - 2.4, WHITE);
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return straw_mino_hi;
},
function(){
const pointe_shoes_hi = (() => {
  // トウシューズ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const satin = ramp("6a1e4a 9e3666 cc5a86 ee86a6 ffaec2 ffd2dc fff2f4", 18);
  const inner = ramp("8a2e4a c8606e ee9a88 ffc8a8", 10);
  const sole = ramp("7a5648 a8826a d2b294 ecd4b4", 8);
  function ribbon(cx, top, dir, ph) {
    let px0 = cx - 4 * dir, py0 = top;
    for (let k = 1; k <= 40; k++) {
      const u = k / 40, a = u * Math.PI * 3.6 - ph * 2 + (dir > 0 ? 0 : Math.PI);
      const x = cx - dir * (4 + u * 7) + Math.sin(a) * (u * 5);
      const y = top + u * (dir > 0 ? 31 : 27) + Math.cos(a) * u * 3;
      const face = Math.cos(a);
      cap(px0, py0, x, y, 1.15, 1.15, (nx, ny, nz, t, s, lx, ly, px, py) => pick(satin, 0.52 + face * 0.26 - s * 0.18 + (Math.abs(s + 0.25) < 0.22 ? 0.2 : 0), px, py));
      px0 = x; py0 = y;
    }
  }
  function shoeShape(cx, y, dir) {
    const P = list => list.map(q => [cx + q[0] * dir, y + q[1]]);
    poly(P([[-7, 9], [-2, 8], [-1, 15], [2, 22], [6, 28], [9, 35], [9, 40], [6, 46], [5, 52.4], [-4, 52.4], [-4, 45], [-1, 38], [0, 31], [-3, 25], [-7, 19], [-9, 13]]), (lx, ly, x, py) => {
      const d = (lx - cx) * dir, dy = ly - y;
      let v;
      if (dy > 45) v = 0.55 - (lx - cx) * 0.06 + (Math.abs(lx - cx + 1.6) < 0.7 ? 0.3 : 0) - (dy < 46.4 ? 0.14 : 0);
      else {
        const edge = dy < 24 ? d + 3 : dy < 34 ? d - 1 : d - 3;
        v = edge < -2 ? 0.34 : edge < -0.4 ? 0.5 : edge < 1.8 ? 0.68 : edge < 3 ? 0.9 : edge < 3.8 ? 0.7 : 0.46;
        v += Math.sin(dy * 0.5) * 0.04;
      }
      return pick(satin, v + (h2(x, py) - 0.5) * 0.04, x, py);
    });
    poly(P([[-6, 11], [-3, 10], [-2, 16], [1, 23], [6, 31], [1, 28], [-3, 21], [-7, 15]]), (lx, ly, x, py) => pick(inner, 0.14 + (ly - y - 12) * 0.008, x, py));
    poly(P([[-5, 14], [-3, 20], [1, 27], [2.2, 27], [-2, 20], [-3, 15]]), (lx, ly, x, py) => pick(inner, 0.85 - (ly - y - 14) * 0.02, x, py));
    const edge = P([[-8, 13], [-7, 19], [-2, 26], [0, 31], [-1, 38], [-4, 45], [-4, 51]]);
    for (let i = 1; i < edge.length; i++) line(edge[i - 1][0] + dir, edge[i - 1][1], edge[i][0] + dir, edge[i][1], sole[5], 2);
    line(cx + 7 * dir, y + 36, cx + 4 * dir, y + 45, WHITE);
    line(cx + 6.4 * dir, y + 36, cx + 3.4 * dir, y + 45, satin[15]);
    for (let i = -3; i <= 3; i++) line(cx + i * 1.1, y + 46.6, cx + i * 0.8, y + 50.4, satin[i < 0 ? 12 : 4]);
    line(cx - 3.4, y + 46, cx + 3.4, y + 46, satin[5], 2);
    rect(cx - 4, y + 51, 9, 2.2, (lx, ly, x, py) => pick(sole, 0.8 - (lx - cx + 4) * 0.06 - (ly - y - 51) * 0.2, x, py));
  }
  const shoes = [1, -1].map(dir => ({
    body: layer(() => shoeShape(34, 3, dir)),
    band: layer(() => rod(34 - 6 * dir, 20, 34 + 4 * dir, 30, 1.1, 1.1, satin, 0.2))
  }));
  function render(t) {
    const ph = t / 48 * TAU, swing = Math.cos(ph), depth = Math.sin(ph);
    const draw = (cx, y, dir) => {
      const s = shoes[dir > 0 ? 0 : 1];
      obj(() => ribbon(cx, y + 18, dir, ph));
      stamp(s.body, cx - 34, y - 3);
      stamp(s.band, cx - 34, y - 3);
    };
    const a = Math.round(34 - 12 * swing), b = Math.round(34 + 12 * swing);
    const ya = 3 + Math.round(2 * depth), yb = 3 - Math.round(2 * depth);
    if (depth >= 0) { draw(b, yb, -1); draw(a, ya, 1); }
    else { draw(a, ya, 1); draw(b, yb, -1); }
    for (let i = 0; i < 3; i++) {
      const u = (t + i * 16) % 48;
      if (u < 8) spark([9, 58, 34][i], [16, 30, 61][i], u < 2 || u > 5 ? 3 : 5, hex("#ffd8e0"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return pointe_shoes_hi;
},
function(){
const caipirinha_hi = (() => {
  // ライムのカイピリーニャ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const glass = ramp("4a6e96 7aa0c4 a8cce6 d2ecfa f0fbff ffffff", 14);
  const juice = ramp("2e6a20 4e9428 7cc034 a8e050 d0f47a f0ffb0", 14);
  const rind = ramp("0e3420 1a5c2c 2c8c34 56b83c 96dc58", 10);
  const pulp = ramp("5c9a20 8ac82c b4e648 d8f878 f4ffbe", 10);
  const wood = ramp("2e140c 562a14 86461e b86e2e dc9a4c f4c678", 16);
  const ice = ramp("6c94bc 98c0e0 c4e2f4 e8f8ff ffffff", 10);
  const PITH = hex("#f4ffd8");
  function wedge(cx, cy, r, a) {
    const sa = Math.sin(a), ca = Math.cos(a);
    ell(cx, cy, r, r, (nx, ny, nz, lx, ly, x, y) => {
      const s = (lx - cx) * sa - (ly - cy) * ca;
      if (s < -1) return 0;
      const d = Math.hypot(lx - cx, ly - cy);
      if (d > r - 1.3) return pick(rind, 0.55 + lt(nx, ny, 0.4) * 0.3 + (h2(x, y) - 0.5) * 0.4, x, y);
      if (d > r - 2.4) return PITH;
      const an = Math.atan2(ly - cy, lx - cx) - a;
      const seg = ((an * 2.6 + 30) % 1);
      if (d > 1.2 && (seg < 0.1 || s < -0.4)) return PITH;
      if (d <= 1.2) return PITH;
      return pick(pulp, 0.35 + seg * 0.45 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.45, x, y);
    });
  }
  const back = layer(() => {
    poly([[12, 29], [56, 29], [52, 61], [16, 61]], (lx, ly, x, y) => {
      let v = 0.56 - (lx - 34) * 0.006 + (lx < 15.6 ? 0.34 : 0) + (lx > 51.5 ? -0.16 : 0);
      if (ly > 56) v = 0.3 + (((lx - ly * 0.1) % 5 + 5) % 5 < 1.6 ? 0.5 : 0) - (ly - 56) * 0.02;
      return pick(glass, v, x, y);
    });
  });
  const liquid = layer(() => {
    poly([[15, 36], [53, 36], [50, 56], [18, 56]], (lx, ly, x, y) => {
      let v = 0.56 - (lx - 34) * 0.01 - (ly - 46) * 0.014 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.55;
      if (ly < 37) v += 0.3;
      if (h2(x >> 1, y >> 1) > 0.95) v += 0.4;
      return pick(juice, v, x, y);
    });
  });
  const cubes = [[20, 44], [29, 49], [40, 48], [46, 41], [35, 41], [23, 52], [45, 52]].map(([x, y]) => layer(() => {
    poly([[x - 4, y - 2], [x + 1, y - 4], [x + 5, y], [x, y + 3]], (lx, ly, px, py) => {
      const top = lx + ly < x + y - 2.4;
      const v = (top ? 0.86 : lx > x + 1.6 ? 0.3 : 0.56) + (vn(px * 0.4, py * 0.4) - 0.5) * 0.3;
      return pick(ice, v, px, py);
    });
    line(x - 3, y - 2, x + 1, y - 3.4, WHITE);
  }));
  const rim = layer(() => {
    line(15, 31, 17, 53, WHITE, 2); line(16.6, 31, 18.4, 45, glass[11]); line(51.6, 33, 49.4, 52, glass[8], 2);
    rect(12, 27.8, 45, 2.4, (lx, ly, x, y) => pick(glass, (ly < 29 ? 0.92 : 0.6) - (lx - 12) * 0.006, x, y));
  });
  const pestle = layer(() => {
    const y = 6;
    const grain = bias => (nx, ny, nz, u, s, lx, ly, px, py) => pick(wood, lt(nx, ny, nz) * 0.85 + bias + Math.sin((s * 3 + vn(u * 3, s * 3) * 2) * 4) * 0.06, px, py);
    cap(48, y, 36, y + 24, 3.6, 3.6, grain(0.12));
    cap(37.5, y + 21, 34.5, y + 27, 4.8, 4.8, grain(0.0));
    ell(48, y + 1, 4.2, 3.7, (nx, ny, nz, lx, ly, px, py) => pick(wood, lt(nx, ny, nz) + 0.1, px, py));
    line(39.6, y + 19.4, 43.4, y + 22, wood[3]);
  });
  const J1 = hex("#d0f47a"), J2 = hex("#8ac82c"), J3 = hex("#4e9428");
  function render(t) {
    const u = t % 16;
    const down = u < 4 ? u * 2 : u < 8 ? 8 : u < 12 ? 8 - (u - 7) * 2 : 0;
    const crush = u >= 3 && u < 9;
    stamp(back);
    stamp(liquid, 0, 0, true);
    cubes.forEach((c, i) => stamp(c, 0, crush && i % 2 ? 1 : 0, true));
    obj(() => wedge(22, 39 + (crush ? 2 : 0), 8, -0.5 + (crush ? 0.25 : 0)));
    obj(() => wedge(45, 46 - (crush ? 1 : 0), 7, 0.7));
    obj(() => wedge(31, 49 + (crush ? 1 : 0), 6.5, 3.3));
    stamp(pestle, 0, down);
    stamp(rim, 0, 0, true);
    obj(() => wedge(14, 27, 8, -0.9));
    if (u >= 4 && u < 14) {
      const k = u - 4;
      for (const [vx, vy, x0] of [[-1.9, -2.6, 33], [-1.1, -3.2, 34], [1.2, -3.0, 38], [2.0, -2.2, 40], [0.5, -3.4, 37], [-0.5, -2.4, 31]]) {
        const x = x0 + vx * k * 1.2, y = 31 + vy * k + 0.35 * k * k;
        if (y < 30 && y > 2) {
          glint(x, y, J2, 4); glint(x - 0.3, y - 0.3, J1, 2); glint(x + 0.5, y + 0.6, J3, 2);
          glint(x - vx * 0.8, y - (vy + 0.7 * k) * 0.6, J2, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return caipirinha_hi;
},
function(){
const moscow_mule_hi = (() => {
  // 銅マグのモスコミュール　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const cop = ramp("3a100c 6a2414 9e3e1a cc622a ee9250 ffc48a fff0d4", 20);
  const ice = ramp("6c94bc 98c0e0 c4e2f4 e8f8ff ffffff", 10);
  const drink = ramp("6a3a10 a8681c d89c34 f4cc68", 8);
  const lime = ramp("1a5c2c 2c8c34 56b83c 96dc58 d0f48a", 10);
  const mint = ramp("0e3c24 1f6b3c 359a45 6cc74e b4e86a", 10);
  const PITH = hex("#f4ffd8");
  const handle = layer(() => {
    const metal = bias => (nx, ny, nz, u, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.6 + 0.12 + bias;
      if (Math.abs(s + 0.3) < 0.17) v += 0.38; else if (s > 0.68) v -= 0.2; else if (Math.abs(s - 0.4) < 0.14) v += 0.14;
      return pick(cop, v + (vn(x * 0.35, y * 0.35) - 0.5) * 0.08, x, y);
    };
    cap(44, 29, 55, 31, 3, 3, metal(0.06));
    cap(55, 31, 57, 44, 3, 3, metal(-0.02));
    cap(57, 44, 44, 54, 3, 3, metal(-0.1));
    for (const [x, y] of [[47.6, 29.8], [47.6, 51.4]]) { ball(x, y, 1.2, 1.2, cop, 0.1); dot(x - 0.4, y - 0.4, WHITE, 1); }
  });
  const mug = layer(() => {
    const F = [0.5, 0.74, 0.94, 0.66, 0.48, 0.3, 0.2];
    poly([[11, 24], [47, 24], [47, 56], [43, 61], [15, 61], [11, 56]], (lx, ly, x, y) => {
      const f = Math.min(6, Math.floor((lx - 11) / 6)), u = (lx - 11) % 6;
      const row = Math.floor((ly - 24 + (f % 2) * 5) / 10), ry = (ly - 24 + (f % 2) * 5) % 10;
      let v = F[f] + (row % 2 ? -0.07 : 0.03) - ry * 0.014 + (vn(x * 0.35, y * 0.35) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.05;
      if (u < 0.5) v += 0.16; else if (u > 5.4) v -= 0.12;
      if (ry < 0.5) v += 0.1;
      if (ly > 56 && ly < 57.2) v -= 0.3; else if (ly >= 57.2 && ly < 58.6) v += 0.2;
      return pick(cop, v, x, y);
    });
    ell(29, 23, 19, 5, (nx, ny, nz, lx, ly, x, y, d) => d > 0.62 ? pick(cop, 0.82 - nx * 0.2 + ny * 0.1, x, y) : pick(drink, 0.25 + ny * 0.4 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.5, x, y));
    line(19.6, 27, 19.6, 54, cop[17]);
  });
  const cube = (x, y) => layer(() => {
    poly([[x - 5, y - 4], [x + 3, y - 6], [x + 6, y + 1], [x - 2, y + 4]], (a, b, px, py) => {
      const v = (a + b < x + y - 4 ? 0.95 : a - b > x - y + 5 ? 0.3 : 0.62) + (vn(px * 0.3, py * 0.3) - 0.5) * 0.35;
      return pick(ice, v, px, py);
    });
    line(x - 3.6, y - 3.4, x + 2.4, y - 5, WHITE); line(x - 1, y + 1, x + 2, y - 1, ice[2]);
  });
  const cubeA = cube(22, 20), cubeB = cube(34, 19);
  const garnish = layer(() => {
    ell(43, 17, 9, 9, (nx, ny, nz, lx, ly, x, y) => {
      const d = Math.hypot(lx - 43, ly - 17);
      if (d > 7.6) return pick(lime, 0.4 - (nx + ny) * 0.25 + (h2(x, y) - 0.5) * 0.3, x, y);
      if (d > 6.4) return PITH;
      const a = Math.atan2(ly - 17, lx - 43), s = ((a + 6.3) % 1.047);
      if (d < 1.3 || Math.abs(s - 0.52) > 0.43) return PITH;
      return pick(lime, 0.66 + (vn(x * 0.8, y * 0.8) - 0.5) * 0.5 + (d > 4 ? -0.08 : 0.14), x, y);
    });
  });
  const leaf = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
    const vein = rx > ry ? Math.abs(ny) < 0.14 || Math.abs((nx * 3 - Math.abs(ny) * 1.4) % 1) < 0.14 : Math.abs(nx) < 0.14 || Math.abs((ny * 3 - Math.abs(nx) * 1.4) % 1) < 0.14;
    return pick(mint, lt(nx, ny, nz) * 0.85 + (vein ? 0.22 : 0), x, y);
  });
  const mintA = layer(() => leaf(14, 17, 5.2, 3.2)), mintB = layer(() => leaf(18, 14, 3.2, 5.2));
  const front = layer(() => {
    rect(12, 24.8, 34, 2.2, (lx, ly, x, y) => pick(cop, (lx < 28 ? 0.92 : 0.7) - (ly - 25) * 0.14, x, y));
    for (const [x, y] of [[19, 49], [33, 52], [26, 30], [40, 50], [14, 41], [23, 37], [31, 43], [17, 33]]) {
      ell(x + 0.3, y + 0.5, 1.1, 1.2, cop[4]); ell(x, y, 0.9, 1, cop[17]); dot(x - 0.3, y - 0.3, WHITE, 1);
    }
  });
  const DR = [[16, 30, 0], [28, 36, 17], [37, 29, 31], [22, 44, 40], [42, 40, 9]];
  const B1 = hex("#c4e2f4"), B2 = hex("#98c0e0");
  function render(t) {
    stamp(handle);
    stamp(mug);
    const bob = t % 24 < 12 ? 0 : 1;
    stamp(cubeA, 0, bob);
    stamp(cubeB, 0, -bob);
    stamp(garnish);
    stamp(mintA);
    stamp(mintB);
    stamp(front, 0, 0, true);
    for (const [x, y, o] of DR) {
      const u = (t + o) % 48;
      const fall = u < 16 ? 0 : Math.pow((u - 16) / 32, 1.6) * (58 - y);
      if (u > 17) for (let k = 1; k < Math.min(fall, 9); k += 0.9) glint(x, y + fall - k, cop[k < 4 ? 17 : 14], 1);
      obj(() => { ell(x + 0.2, y + fall + 0.5, 0.95, 1.3, B1); dot(x - 0.1, y + fall, WHITE, 1); dot(x + 0.5, y + fall + 1, B2, 1); });
    }
    for (const [x, y, o] of [[20, 13, 0], [29, 11, 7], [36, 12, 3], [25, 9, 12], [52, 22, 9], [10, 22, 5]]) {
      const u = (t + o) % 16, by = y - u / 3;
      if (u < 9) {
        const r = u < 4 ? 0.7 : 1.2;
        for (let a = 0; a < 10; a++) glint(x + Math.cos(a / 10 * TAU) * r, by + Math.sin(a / 10 * TAU) * r, a > 3 && a < 8 ? WHITE : B2, 1);
      } else if (u < 12) {
        const k = 1.4 + (u - 9) * 0.5;
        for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [-0.7, -0.7], [0.7, -0.7]]) glint(x + a * k, by + b * k, WHITE, u < 11 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return moscow_mule_hi;
},
function(){
const cendol_hi = (() => {
  // 緑麺のチェンドル　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const glass = ramp("4a6e96 7aa0c4 a8cce6 d2ecfa f0fbff ffffff", 14);
  const milk = ramp("a89aa4 ccc0bc e8dcca f8f0e0 ffffff", 12);
  const sugar = ramp("2a0e08 4a2010 763a1c a65a2a cf8a48 eab876", 14);
  const green = ramp("14503a 228044 4cb440 90da50 ccf47a", 12);
  const steel = ramp("2a2e44 52597a 868fad bcc6d8 eef3fa ffffff", 14);
  const ice = ramp("6c94bc 98c0e0 c4e2f4 e8f8ff ffffff", 10);
  const back = layer(() => {
    poly([[15, 14], [51, 14], [46, 58], [20, 58]], (lx, ly, x, y) => pick(glass, lx < 19 ? 0.86 : lx > 45 ? 0.34 : 0.62 - (lx - 34) * 0.006, x, y));
    rect(29, 57.6, 9, 3, (lx, ly, x, y) => pick(glass, cyl(lx, 29, 38), x, y));
    ell(33.5, 60, 14, 2.3, (nx, ny, nz, lx, ly, x, y) => pick(glass, 0.66 - ny * 0.3 - nx * 0.2, x, y));
  });
  const front = layer(() => {
    line(19, 17, 22, 50, WHITE, 2); line(20.4, 17, 22.4, 34, glass[12]); line(46, 20, 44, 40, glass[11], 2);
    rect(15, 12.8, 37, 2.4, (lx, ly, x, y) => pick(glass, (ly < 14 ? 0.94 : 0.62) - (lx - 15) * 0.007, x, y));
  });
  const cubes = [[24, 19], [33, 17], [43, 20]].map(([x, y]) => layer(() => {
    poly([[x - 4, y - 2], [x + 2, y - 4], [x + 5, y + 1], [x - 1, y + 3]], (a, b, px, py) => pick(ice, (a + b < x + y - 3 ? 0.95 : a > x + 2 ? 0.3 : 0.64) + (vn(px * 0.3, py * 0.3) - 0.5) * 0.3, px, py));
    line(x - 3, y - 2.2, x + 1.6, y - 3.4, WHITE);
  }));
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(back);
    poly([[17, 19], [50, 19], [46, 55], [21, 55]], (lx, ly, x, y) => {
      const dx = (lx - 33.5) / 16, dy = (ly - 41) / 14, r = Math.sqrt(dx * dx + dy * dy);
      const bottom = 47 + 2 * Math.sin(lx * 0.3 + ph * 2);
      const side = -(lx - 33.5) * 0.008;
      if (ly > bottom) {
        const s = Math.sin(lx * 0.5 - ly * 0.9 + ph * 2);
        return pick(sugar, (ly > 51 ? 0.22 : 0.4) + s * 0.14 + side * 3 + (ly < bottom + 0.8 ? 0.3 : 0), x, y);
      }
      if (r < 1 && ly > 27) {
        const s = Math.sin(Math.atan2(dy, dx) * 2 + r * 8 - ph * 3);
        if (s > 0.45) return pick(sugar, s > 0.72 ? (r < 0.55 ? 0.55 : 0.7) + (s - 0.85) : 0.95, x, y);
      }
      return pick(milk, 0.76 + side * 2 - (ly > bottom - 1.4 ? 0.3 : 0) + (ly < 21 ? 0.2 : 0), x, y);
    });
    for (let i = 0; i < 6; i++) {
      const y0 = 29 + i * 3.6, from = 21 + (i * 5) % 7, to = 47 - (i * 3) % 6;
      obj(() => {
        let px = from, py = y0 + Math.sin(from * 0.5 + i * 2 - ph * 2) * 1.7;
        for (let x = from + 2; x <= to; x += 2) {
          const y = y0 + Math.sin(x * 0.5 + i * 2 - ph * 2) * 1.7;
          cap(px, py, x, y, 0.95, 0.95, (nx, ny, nz, u, s, lx, ly, ax, ay) => pick(green, lt(nx, ny, nz) * 0.9 + (i % 2 ? 0.0 : 0.18), ax, ay));
          px = x; py = y;
        }
      });
    }
    cubes.forEach((c, i) => stamp(c, 0, Math.round(Math.sin(ph * 2 + i * 2))));
    const sx = 33 + 9 * Math.sin(ph * 2), hx = 44 + 5.4 * Math.sin(ph * 2);
    obj(() => {
      rod(hx, 8, sx, 34, 1.4, 1.2, steel, 0.08);
      ball(hx, 8, 3.1, 3.7, steel);
      ell(sx, 37, 3.8, 5.2, (nx, ny, nz, lx, ly, x, y) => pick(steel, lt(-nx, -ny, nz) * 0.7 + (nx * nx + ny * ny > 0.7 ? 0.35 : 0.1), x, y));
    });
    stamp(front, 0, 0, true);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48;
      const x = [18, 48, 45, 22][i], y = 20 + u / 2;
      if (y < 44) obj(() => { ell(x, y + 0.6, 0.85, 1.3, ice[2]); dot(x - 0.2, y + 0.1, WHITE, 1); });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return cendol_hi;
},
function(){
const siphon_coffee_hi = (() => {
  // サイフォンで淹れる珈琲　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const steel = ramp("1c2038 3a3f55 5d6680 8a95ad bcc6d8 eef3fa ffffff", 16);
  const wood = ramp("2e140c 562a14 86461e b86e2e dc9a4c f4c678", 14);
  const glass = ramp("4a6e96 7aa0c4 a8cce6 d2ecfa f0fbff ffffff", 14);
  const water = ramp("1c3c74 2e66b0 4c98d8 80c8f0 c4ecff", 10);
  const amber = ramp("4a1404 8a2e08 c4560e f48a1e ffb84a ffe08a", 14);
  const coffee = ramp("1e0a06 3c180c 5e2c14 8a4820 b4702e dca050", 14);
  const F1 = hex("#3a86d8"), F2 = hex("#6cc0f0"), F3 = hex("#d8f6ff");
  const ST1 = hex("#f4eee6"), ST2 = hex("#d8d0d4");
  const stand = layer(() => {
    rect(50, 14, 5, 45, (lx, ly, x, y) => pick(steel, cyl(lx, 50, 55) + (vn(x * 0.8, y * 0.08) - 0.5) * 0.14, x, y));
    ball(52.5, 14, 3, 2, steel);
    rect(40, 23, 12, 3.2, (lx, ly, x, y) => pick(steel, 0.7 - (ly - 23) * 0.18, x, y));
    rect(12, 58.8, 45, 4.4, (lx, ly, x, y) => pick(wood, (ly < 59.8 ? 0.88 : 0.52 - (ly - 60) * 0.06) - (lx > 40 ? 0.14 : 0) + Math.sin(ly * 5 + fbm(lx * 0.14, ly * 0.4) * 6) * 0.07, x, y));
  });
  const globe = layer(() => {
    ell(29, 39, 13, 12, (nx, ny, nz, lx, ly, x, y, d) => pick(glass, d > 0.74 ? 0.5 - (nx + ny) * 0.32 : 0.6 - ny * 0.14, x, y));
  });
  const upper = layer(() => {
    rect(19, 7, 21, 20, (lx, ly, x, y) => pick(glass, lx < 22 ? 0.84 : lx > 36 ? 0.34 : 0.62 - (lx - 29) * 0.008, x, y));
    ell(29.5, 7, 11.5, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(glass, 0.66 - nx * 0.25 + ny * 0.2, x, y));
    ell(29.5, 7, 9.4, 1.5, glass[4]);
    poly([[19, 26], [40, 26], [33, 29.4], [26, 29.4]], (lx, ly, x, y) => pick(glass, 0.42 - (lx - 29) * 0.012, x, y));
    rect(25, 28, 10, 3.2, (lx, ly, x, y) => pick(steel, cyl(lx, 25, 35), x, y));
  });
  const burner = layer(() => {
    rect(21, 56.6, 17, 3.2, (lx, ly, x, y) => pick(steel, (ly < 57.8 ? 0.82 : 0.34) - (lx - 29) * 0.012, x, y));
    ball(29.5, 57, 6, 2.1, steel);
  });
  const shineL = layer(() => {
    line(21, 9, 21, 23, WHITE, 2); line(23, 9, 23, 14, glass[12]);
    for (let a = 2.6; a < 3.8; a += 0.04) dot(29 + Math.cos(a) * 10.6, 39 + Math.sin(a) * 9.8, WHITE, 2);
    dot(21, 32.6, WHITE, 3);
    line(38.4, 9, 38.4, 24, glass[10]);
  });
  function render(t) {
    const up = t < 16 ? t / 15 : t < 32 ? 1 : 1 - (t - 32) / 15;
    stamp(stand);
    const isAmber = t >= 32 || t < 3;
    stamp(globe);
    const level = 33 + up * 16;
    ell(29, 39, 11.6, 10.6, (nx, ny, nz, lx, ly, x, y) => {
      if (ly < level) return 0;
      const r = isAmber && !(t < 3 && (x + y) % 3 < t) ? amber : water;
      const v = ly < level + 0.8 ? 0.95 : 0.62 - nx * 0.22 - ny * 0.18 + Math.sin(lx * 0.5 + ly * 0.3) * 0.05;
      return (fb[y * S + x] = pick(r, v, x, y));
    });
    stamp(upper);
    const h = up * 14;
    if (h > 0.5) {
      const r = t >= 22 ? coffee : t < 16 ? amber : water;
      rect(21, 26 - h, 17, h, (lx, ly, x, y) => {
        let v = 0.56 - (lx - 29) * 0.022 + (vn(x * 0.14, (y + t * 2) * 0.14) - 0.5) * 0.4;
        if (ly < 27 - h) v = 0.92;
        return pick(r, v, x, y);
      });
    }
    const moving = t < 16 || t >= 32;
    const off = t < 16 ? t * 2 : -t * 2;
    rect(28, 25, 3, 21, (lx, ly, x, y) => {
      if (lx < 28.9) return WHITE;
      if (moving && ((ly + off) % 5 + 5) % 5 < 3) return t >= 32 ? amber[lx > 30 ? 7 : 10] : water[lx > 30 ? 4 : 7];
      return glass[lx > 30 ? 4 : 9];
    });
    stamp(shineL, 0, 0, true);
    if (t >= 12 && t < 32) {
      for (let i = 0; i < 9; i++) {
        const y = 24 - ((t * 2 + i * 3.4) % 12), x = 23 + (i * 5) % 14;
        if (y > 27 - h) { glint(x, y, amber[13]); glint(x + 0.4, y + 0.4, coffee[9], 1); }
      }
    }
    stamp(burner);
    const fh = (t < 32 ? 6 : 3) + (t % 4 < 2 ? 1 : 0);
    const sway = [0, 1, 0, -1][Math.floor(t / 2) % 4];
    const flame = (w, top, base, c) => poly([[29.5 - w, base], [29.5 - w * 0.6 + sway * 0.4, base - (base - top) * 0.5], [29.5 + sway, top], [29.5 + w * 0.6 + sway * 0.4, base - (base - top) * 0.5], [29.5 + w, base]], c);
    obj(() => { flame(3.6, 55 - fh, 55.8, F1); flame(2.2, 56.6 - fh * 0.8, 55.8, F2); flame(1.1, 57 - fh * 0.5, 55.6, F3); });
    if (t >= 16) {
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 8) % 16;
        const x = 14 - i * 4 + Math.sin(u / 2), y = 20 - u;
        if (y > 3) for (let k = 0; k < 6; k++) glint(x + Math.sin((u + k) / 1.6) * 1.1, y + k * 0.6, k < 3 ? ST1 : ST2, k < 4 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return siphon_coffee_hi;
},
function(){
const steppe_ger_view_hi = (() => {
  // 草原と白い天幕の朝　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const sky = ramp("2a68c4 3a86d8 5aa8ea 82c8f2 aee0fa d8f2ff", 24);
  const sun = ramp("cf8d1e ffc63a ffe466 fff7bd ffffff", 8);
  const hill = ramp("0e3c34 1a5c44 2a7c50 48a060", 8);
  const grass = ramp("14502c 1f6b3c 2e8a40 4cac44 76c84c a8e260 d4f486", 24);
  const felt = ramp("8a7680 b4a49c d8c8b0 ecdfc6 faf4e6 ffffff", 14);
  const redR = ramp("6e0f1e a3162a d02432 ec3d3c", 8);
  const wood = ramp("3a1c10 63301a 8e4c22 bd7634 dda050", 8);
  const horseA = ramp("2a100c 4a2014 763a20 a65a2a cf8440", 10);
  const horseB = ramp("3a180c 6a3014 a65a2a cf8440 efb568", 10);
  const MANE = hex("#2a1410"), C_W = hex("#ffffff"), C_S = hex("#e2effa"), SM = hex("#eef3fa"), SM2 = hex("#bcc6d8");
  function inPanel(x, y) {
    if (x < 5 || x > 65 || y < 8 || y > 62) return false;
    if ((x < 8 || x > 62) && (y < 11 || y > 59)) return Math.hypot(x - (x < 35 ? 8 : 62), y - (y < 35 ? 11 : 59)) <= 3.3;
    return true;
  }
  const back = layer(() => {
    rect(5, 8, 60, 54, (lx, ly, x, y) => (inPanel(lx, ly) ? pick(sky, (ly - 8) / 24 + (fbm(x * 0.05, y * 0.18) - 0.5) * 0.12, x, y, 0.05) : 0));
    ell(55, 15, 4.2, 4.2, (nx, ny, nz, lx, ly, x, y) => pick(sun, 0.55 + nz * 0.45 - (nx + ny) * 0.12, x, y));
  });
  const hills = layer(() => {
    rect(5, 28, 60, 9, (lx, ly, x, y) => {
      const far = 32 - 3 * Math.sin((lx - 5) / 13) - 1.2 * Math.sin(lx / 5);
      if (ly < far) return 0;
      const near = far + 2.4 + Math.sin(lx / 7 + 2) * 1.6;
      return pick(hill, (ly > near ? 0.82 : 0.4) + (ly < far + 0.7 ? 0.3 : 0) + (vn(x * 0.3, y * 0.5) - 0.5) * 0.35, x, y);
    });
  });
  const base = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const ly = y / Z;
    base[y * S + x] = 0.7 - (ly - 36) * 0.012 + (vn(x * 0.55, y * 0.2) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.1 + (ly < 38 ? -0.2 : 0);
  }
  function cloud(bx, y, k, t) {
    const x = ((bx + t * 60 / 48 * k) % 60 + 60) % 60 + 5;
    for (const o of [-60, 0, 60]) {
      if (x + o < -5 || x + o > 75) continue;
      for (const [dx, dy, rx, ry] of [[0, 0, 7, 2.5], [-2, -2, 3.5, 3], [3, -1, 3, 2.5]]) {
        ell(x + o + dx, y + dy, rx, ry, (nx, ny, nz, lx, ly, px, py) => (inPanel(lx, ly) && ly <= y + 1.4 ? (fb[py * S + px] = ly > y - 0.2 ? C_S : C_W) : 0));
      }
    }
  }
  const ger = layer(() => {
    poly([[10, 39], [16, 33], [24, 30], [32, 33], [38, 39]], (lx, ly, x, y) => {
      const rib = Math.abs(((Math.atan2(ly - 27, lx - 24) * 6) % 1 + 1) % 1 - 0.5) > 0.42;
      return pick(felt, (lx > 29 ? 0.56 : lx < 19 ? 0.92 : 0.76) - (rib ? 0.16 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.12, x, y);
    });
    rect(11, 39, 27, 11, (lx, ly, x, y) => pick(felt, cyl(lx, 9, 40) * 0.7 + 0.3 + ((lx + ly) % 4 < 0.4 || (lx - ly + 80) % 4 < 0.4 ? -0.07 : 0) + (h2(x, y) - 0.5) * 0.06, x, y));
    rect(11, 39, 27, 2.2, (lx, ly, x, y) => pick(lx % 4 < 2 ? redR : sun, (lx % 4 < 2 ? 0.7 : 0.35) - (ly - 39) * 0.1, x, y));
    rect(11, 46.8, 27, 1, felt[3]);
    rect(20.6, 41, 8.8, 9, (lx, ly, x, y) => pick(redR, lx < 21.6 || ly < 42 ? 0.95 : 0.55 - (lx - 22) * 0.04, x, y));
    rect(22.2, 42.4, 5.6, 7.6, (lx, ly, x, y) => (Math.abs(lx - 25) < 0.5 ? sun[2] : Math.abs(Math.abs(lx - 25) - 1.8) + Math.abs(ly - 46) < 1.3 ? sun[1] : pick(redR, 0.3, x, y)));
    rect(21.8, 29, 5.4, 2.2, (lx, ly, x, y) => pick(wood, cyl(lx, 21.8, 27.2), x, y));
    line(24, 30, 15, 38, felt[3]); line(24, 30, 33, 38, felt[2]);
  });
  function horse(x, y, graze, r, t) {
    const ph = t / 48 * TAU;
    obj(() => {
      const hx = x - 7, hy = graze ? y + 4 : y - 7;
      for (const [dx, k] of [[-3.8, -0.2], [2.4, -0.2]]) line(x + dx, y + 2, x + dx, y + 6.2, r[2], 2);
      ball(x, y, 5.2, 2.8, r);
      rod(x - 3, y - 1, hx + 1, hy, 1.7, 1.1, r);
      rod(hx + 0.4, hy, hx - 2, hy + 2.2, 1.3, 0.9, r, 0.06);
      poly([[hx + 0.4, hy - 0.6], [hx + 1.6, hy - 2.8], [hx + 2.2, hy - 0.6]], r[4]);
      line(x - 2, y - 3, hx + 2.6, hy - 1, MANE, 2);
      for (const [dx, k] of [[-2, 6], [4, 7]]) { line(x + dx, y + 2, x + dx, y + 6.2, r[k], 2); dot(x + dx, y + 6.4, MANE, 2); }
      rod(x + 4.8, y - 1, x + 7, y + 3 + Math.sin(ph * 4 + x), 1, 0.6, [MANE, MANE], 0);
      dot(hx - 0.2, hy - 0.2, C_W, 1); dot(hx - 2, hy + 2.2, MANE, 1);
    });
  }
  const FLOW = [[9, 56, "#ffe466"], [18, 58, "#ffffff"], [29, 55, "#ffe466"], [36, 59, "#ffa6c0"], [53, 58, "#ffffff"], [13, 52, "#ffffff"]].map(q => [q[0], q[1], hex(q[2])]);
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(back);
    cloud(8, 17, 1, t); cloud(36, 26, 1, t);
    stamp(hills, 0, 0, true);
    const ya = Math.floor(36 * Z), yb = Math.ceil(62 * Z), p3 = ph * 3;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z, side = ly < 39 || ly > 59;
      for (let x = 12; x <= 156; x++) {
        const lx = (x + 0.5) / Z;
        if (side || lx < 8 || lx > 62) { if (!inPanel(lx, ly)) continue; }
        const i = y * S + x;
        const w = Math.sin(lx * 0.28 + ly * 0.55 - p3 + base[i] * 0.8);
        fb[i] = pick(grass, base[i] + (w > 0.6 ? (w - 0.6) * 0.55 : w < -0.7 ? (w + 0.7) * 0.5 : 0), x, y, 0.04);
      }
    }
    stamp(ger);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48;
      const x = 25 + u / 6 + (i % 2), y = 27 - u / 4;
      if (y > 16) obj(() => { ell(x, y, 0.9 + u * 0.022, 0.8 + u * 0.018, u < 24 ? SM : SM2); });
    }
    horse(52, 38, t % 48 < 24, horseA, t);
    horse(50, 52, t % 48 >= 16 && t % 48 < 40, horseB, t);
    for (const [fx, fy, c] of FLOW) {
      const s = Math.sin(ph * 3 + fx);
      line(fx, fy + 2.4, fx + s, fy, grass[3]);
      for (const [a, b] of [[-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]]) dot(fx + s + a, fy + b, c, 2);
      dot(fx + s, fy, sun[0], 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return steppe_ger_view_hi;
},
function(){
const sky_whale_night_hi = (() => {
  // 夜空を泳ぐ大鯨　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const night = ramp("0e0a26 17123a 1c2056 2a2a70 3a1f5c 5a2e78", 24);
  const whale = ramp("0e1640 1c2a6e 2850a0 3a86d8 6cc0f0 bdeaff", 24);
  const belly = ramp("3a5a9a 6c94c8 a8cce6 d8f0ff ffffff", 12);
  const gold = ramp("cf8d1e ffc63a ffe466 fff7bd", 8);
  const W = hex("#ffffff"), V = hex("#bdeaff"), D = hex("#8a95ad"), A = hex("#a8f4ee"), U = hex("#6cc0f0"), PINK = hex("#ee74a0");
  function inPanel(x, y) {
    if (x < 5 || x > 65 || y < 6 || y > 64) return false;
    if ((x < 9 || x > 61) && (y < 10 || y > 60)) return Math.hypot(x - (x < 35 ? 9 : 61), y - (y < 35 ? 10 : 60)) <= 4.3;
    return true;
  }
  const sky = layer(() => {
    rect(5, 6, 60, 58, (lx, ly, x, y) => {
      if (!inPanel(lx, ly)) return 0;
      const band = (ly - 6 + Math.sin(lx * 0.14) * 4) / 52;
      const n = fbm(x * 0.06, y * 0.09);
      const milky = Math.max(0, 1 - Math.abs(ly - 16 - (lx - 34) * 0.4 + (n - 0.5) * 10) / 7);
      if (h2(x, y) > 0.985 - milky * 0.03) return pick(night, 0.8, x, y);
      return pick(night, band * 0.75 + (n - 0.5) * 0.22 + milky * 0.2, x, y, 0.06);
    });
    ell(55, 14, 4.6, 4.6, (nx, ny, nz, lx, ly, x, y) => (Math.hypot(lx - 53, ly - 13) < 3.8 ? 0 : pick(gold, 0.6 + (nx + ny) * 0.3 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.4, x, y)));
  });
  const body = layer(() => {
    ell(27, 30, 19, 12, (nx, ny, nz, lx, ly, x, y) => {
      let v = 0.5 - ny * 0.3 - nx * 0.08 + (fbm(x * 0.09, y * 0.09) - 0.5) * 0.3;
      if (ly < 24) v += 0.14;
      if (ly > 37 && (x + y) % 2 === 0) v += 0.18;
      return pick(whale, v, x, y);
    });
    ell(26, 37, 17, 6, (nx, ny, nz, lx, ly, x, y) => {
      if (ly < 36) return 0;
      const groove = Math.abs(((ly - 36 - (lx - 26) * (lx - 26) * -0.006) % 1.8 + 1.8) % 1.8) < 0.55;
      return pick(belly, (groove ? 0.34 : 0.74) - nx * 0.18 - ny * 0.1, x, y);
    });
    line(10, 34.4, 28, 34.4, whale[2], 2); line(28, 34.4, 31, 33, whale[2]);
    ell(17, 30, 2.3, 2.1, whale[20]); ell(17, 30.2, 1.6, 1.6, night[0]); dot(16.4, 29.4, W, 2);
    ell(20.6, 33, 2, 0.8, PINK);
    for (let k = 0; k < 6; k++) { dot(20 + k * 4, 22 + Math.abs(k - 2) * 0.8, V, 2); dot(21.4 + k * 4, 23.4 + Math.abs(k - 2) * 0.8, U, 1); }
  });
  const towns = [[5, 56, 8], [13, 53, 7], [20, 57, 9], [29, 54, 6], [35, 58, 8], [43, 52, 7], [50, 56, 8], [58, 54, 7]];
  const town = layer(() => {
    towns.forEach(([x, y, w], i) => {
      rect(x, y, w, 64 - y, (a, b, px, py) => (inPanel(a, b) ? pick(night, (a < x + 1 ? 0.2 : 0.02) + (h2(px, py) - 0.5) * 0.1, px, py) : 0));
      poly([[x, y], [x + w / 2, y - 4], [x + w, y]], (a, b, px, py) => (inPanel(a, b) ? pick(night, a < x + w / 2 ? 0.34 : 0.14, px, py) : 0));
      line(x + 0.6, y - 0.4, x + w / 2, y - 3.6, night[10]);
    });
  });
  const STARS = [];
  for (let i = 0; i < 26; i++) STARS.push([7 + (i * 37) % 56, 8 + (i * 23) % 40, i]);
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(sky, 0, 0, true);
    for (const [x, y, i] of STARS) {
      const tw = (t + i * 7) % 24;
      glint(x, y, tw < 6 ? W : tw < 14 ? V : D, tw < 14 ? 2 : 1);
    }
    for (const [x, y, i] of STARS) if ((t + i * 7) % 24 < 3 && i % 4 === 0) spark(x, y, 4, U);
    const bob = Math.round(1.6 * Math.sin(ph)), flap = Math.sin(ph * 2);
    const ty = 26 + bob + flap * 5;
    const tail = (lx, ly, x, y) => pick(whale, 0.55 - (ly - ty) * 0.035 + (vn(x * 0.15, y * 0.15) - 0.5) * 0.2, x, y);
    obj(() => {
      poly([[37, 26 + bob], [50, 27 + bob + flap * 2], [57, ty - 1], [57, ty + 3], [48, 34 + bob + flap * 2], [37, 38 + bob]], (lx, ly, x, y) => pick(whale, 0.56 - (ly - ty) * 0.04 + (ly < ty ? 0.1 : -0.08) + (vn(x * 0.12, y * 0.12) - 0.5) * 0.24, x, y));
      poly([[54, ty], [56, ty - 5], [58.4, ty - 8], [63.4, ty - 9.4], [61, ty - 4], [59, ty + 1]], tail);
      poly([[54, ty + 1], [59, ty], [63.4, ty + 4.6], [62.4, ty + 8.4], [57, ty + 5]], tail);
      line(58, ty - 1, 62.4, ty - 8.4, whale[20]);
    });
    stamp(body, 0, bob);
    obj(() => {
      const f = 3 * Math.sin(ph * 2 - 1);
      poly([[27, 36 + bob], [31, 34.6 + bob], [34, 35 + bob], [39, 41 + bob + f * 0.6], [40.6, 45 + bob + f], [35, 46.4 + bob + f], [30, 41 + bob]], (lx, ly, x, y) => pick(whale, 0.62 - (ly - 36 - bob) * 0.03 + (lx - ly * 0.6 < 9 ? 0.14 : 0), x, y));
    });
    for (let i = 0; i < 9; i++) {
      const u = (t + i * 16 / 3) % 24;
      const x = 40 + u + (i % 3) * 2, y = 40 + bob + Math.sin(u * 0.4 + i) * 3 + (i % 3) * 3 - 2;
      if (inPanel(x, y) && x < 63) {
        glint(x, y, u < 8 ? W : u < 16 ? A : U, u < 16 ? 2 : 1);
        if (u < 8) for (const [a, b] of [[-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]]) glint(x + a, y + b, A, 1);
      }
    }
    if (t % 48 < 12) for (let k = 0; k < 4; k++) {
      const yy = 15 + bob - (t % 4) - k * 1.2;
      glint(24.6 - k * k * 0.5, yy + k * 0.3, A, 2); glint(25.6 + k * k * 0.5, yy + k * 0.3, V, 2);
    }
    stamp(town);
    towns.forEach(([x, y, w], i) => {
      for (let k = 0; k < 2; k++) {
        const wx = x + 1 + k * 3, wy = y + 2 + ((i + k) % 2) * 2;
        const on = (t + i * 11 + k * 17) % 48 < 40;
        rect(wx, wy, 2, 2.2, (a, b, px, py) => (inPanel(a, b) ? (fb[py * S + px] = on ? gold[b < wy + 0.8 ? 7 : a < wx + 1 ? 4 : 1] : night[6]) : 0));
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return sky_whale_night_hi;
}
]);
