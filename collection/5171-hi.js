window.pixelBatch("5171-hi",[
function(){
const dhow_boat_hi = (() => {
  // 三角帆のダウ船　12fps・48コマ
  const S = 76, N = 48, OX = 4, OY = 4;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const WC = ["#3e1c10", "#6a3418", "#9a5424", "#c87c38", "#eeaa60"];
  const WR = ramp(WC);
  const WD = M(WC, "wood", 0.03);
  const SAIL = ramp(["#b89a6c", "#d8bc88", "#f0dcae", "#fff4d4"]);
  const RED = M(["#9a1c24", "#e0383c", "#ff7a70"], "cloth");
  const SEA = ramp(["#143c7c", "#1c5cac", "#2c88d8", "#64c0f0", "#d4f4ff"]);
  const mast = layer(() => { seg(36, 47, 34, 8, 1.9, WD); for (const y of [14, 22]) line(32.6, y, 37, y, "#e8c888", 0.8); });
  const tipX = 62, tipY = 4, lowX = 7, lowY = 38;
  function sail(puff) {
    const pts = [tipX, tipY];
    for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push(tipX + (54 - tipX) * u + Math.sin(u * Math.PI) * (5 + puff), tipY + (41 - tipY) * u); }
    for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push(54 + (lowX - 54) * u, 41 + (lowY - 41) * u + Math.sin(u * Math.PI) * (3 + puff)); }
    const len = Math.hypot(tipX - lowX, tipY - lowY);
    part(() => poly(pts, (x, y, px, py, edge) => {
      const off = ((x - lowX) * -(tipY - lowY) + (y - lowY) * (tipX - lowX)) / len;
      const along = ((x - lowX) * (tipX - lowX) + (y - lowY) * (tipY - lowY)) / (len * len);
      const belly = Math.sin(cl(off / (30 + puff), 0, 1) * Math.PI);
      let v = 0.66 + belly * 0.2 - off * 0.011 + Math.sin(along * 26 + off * 0.12) * 0.05;
      v += (((px >> 1) + (py >> 1)) & 1 ? 0.02 : -0.02) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.08;
      if (off < 3) v += 0.14;
      if (edge < 0.8) v -= 0.16;
      return pick(SAIL, v, px, py);
    }));
    for (const u of [0.28, 0.5, 0.72]) {
      const seam = [], light = [];
      for (let i = 0; i <= 8; i++) {
        const v = i / 8;
        const ax = lowX + (tipX - lowX) * u, ay = lowY + (tipY - lowY) * u;
        const x = ax + (54 - ax) * v + Math.sin(v * Math.PI) * puff, y = ay + (41 - ay) * v + Math.sin(v * Math.PI) * 2;
        seam.push(x, y); light.push(x + 0.6, y - 0.3);
      }
      curve(seam, 0.3, hex("#b8945c"));
      curve(light, 0.2, hex("#fff4d4"));
    }
    part(() => seg(lowX - 2, lowY + 1, tipX + 1, tipY - 1, 1.35, WD));
    for (let u = 0.08; u < 0.96; u += 0.11) {
      const x = lowX + (tipX - lowX) * u, y = lowY + (tipY - lowY) * u;
      line(x - 0.6, y - 1.2, x + 0.8, y + 1.4, "#f4e0b0", 0.45);
    }
  }
  const sails = {};
  const hull = layer(() => {
    part(() => poly([3, 41, 9, 45, 18, 48, 48, 48, 57, 45, 65, 39, 62, 50, 55, 57, 43, 61, 24, 61, 13, 56, 7, 49], (x, y, px, py, edge) => {
      const u = y - Math.sin((x - 3) / 62 * Math.PI) * 3;
      let v = u < 45 ? 0.86 : u < 47 ? 0.26 : u < 51 ? 0.68 : u < 52 ? 0.24 : u < 55 ? 0.52 : u < 56 ? 0.14 : 0.3;
      v += -(x - 34) * 0.004 + (vn(x * 0.35, y * 2.2) - 0.5) * 0.18;
      if (Math.abs(x - 12 - Math.floor((x - 12) / 11) * 11) < 0.3 && u > 47) v -= 0.14;
      if (edge < 0.7 && y < 49) v += 0.18;
      return pick(WR, v, px, py);
    }));
    part(() => box(52, 41, 10, 4, WD));
    for (const x of [53.5, 56.5, 59.5]) { line(x, 42.6, x, 44, "#ffd878", 0.9); }
    line(51.6, 40.6, 61.6, 40.6, "#eeaa60", 0.6);
    for (const x of [18, 27, 36, 45]) { ell(x, 53, 1.3, 1.3, M(["#a87020", "#ffd878", "#fff4c0"], "flat")); dot(x - 0.3, 52.6, 0.35, "#ffffff"); }
    curve([4, 42, 12, 47, 24, 49.4, 46, 49.4, 58, 45.6, 64, 40.4], 0.3, hex("#ffd878"));
  });

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph * 2) * 1.5;
    const puff = Math.round(Math.sin(ph * 2 + 1) * 4) / 2;
    draw(mast, 0, bob);
    draw(sails[puff] || (sails[puff] = layer(() => sail(puff))), 0, bob);
    const fl = Math.sin(ph * 4);
    part(() => poly([34, 3 + bob, 29, 3.4 + bob + fl * 0.7, 24, 3.6 + bob + fl, 27, 6 + bob + fl, 23, 9 + bob + fl, 29, 8.4 + bob + fl * 0.7, 34, 9 + bob], RED));
    line(34, 2.4 + bob, 34, 9 + bob, "#c87c38", 1);
    draw(hull, 0, bob);
    part(() => area(2, 52, 66, 67, (x, y, px, py) => {
      const top = 58 + Math.sin(x * 0.35 + ph * 4) * 1.8;
      if (y < top || Math.hypot((x - 34) / 32, (y - 57) / 9.5) > 1) return 0;
      const d = y - top;
      let v = d < 1 ? 0.86 : d < 3 ? 0.55 : 0.34 - (y - 62) * 0.04;
      const r = Math.sin(x * 0.6 + Math.sin(y * 1.1) * 2 + ph * 4);
      v += d > 2 && r > 0.82 ? 0.2 : d > 2 && r < -0.85 ? -0.14 : 0;
      return pick(SEA, v, px, py);
    }));
    for (let i = 0; i < 5; i++) {
      const x = 8 + ((i * 13 - f * 13 / 12 + 65) % 52);
      line(x, 62 + (i % 2) * 2, x + 4, 62 + (i % 2) * 2, "#d4f4ff", 0.6);
    }
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 2) % 12) / 12;
      fx(9 - t * 5 + i * 0.7, 55 - Math.sin(t * Math.PI) * 5 + i * 0.7, "#d4f4ff", 1.6 - t);
      fx(59 + t * 5, 58 - Math.sin(t * Math.PI) * 3 - i * 0.7, "#d4f4ff", 1.6 - t);
    }
    sheen(6, 3, 62, 44, 14 + f * 90 / N, 2.6, 0.35);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return dhow_boat_hi;
},
function(){
const ornithopter_hi = (() => {
  // 羽ばたき飛行機械　12fps・24コマ
  const S = 76, N = 24, OX = 4, OY = 4;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const WD = M(["#4a2410", "#7a4420", "#ac6c32", "#dc9c54"], "woodv", 0.04);
  const CL = ramp(["#b08c64", "#d8b888", "#f2dcb0", "#fff4d8"]);
  const BR = M(["#7a500c", "#b88418", "#e8b830", "#ffe478"], "metal", 0.04);
  const RED = M(["#8a1420", "#d03038", "#ff7060"], "soft");
  const STEEL = M(["#4a5270", "#8a94b4", "#d0d8ec", "#ffffff"], "metal");
  const cx = 34;
  const phases = [];
  function wings(flap, cy) {
    for (const d of [-1, 1]) {
      const s = [cx + d * 5, cy - 2];
      const el = [cx + d * 18, cy - 12 - flap * 10];
      const tip = [cx + d * 31, cy - 6 - flap * 20];
      const f1 = [cx + d * 26, cy + 6 - flap * 13], f2 = [cx + d * 19, cy + 6 - flap * 8], f3 = [cx + d * 10, cy + 9 - flap * 3];
      const back = [cx + d * 4, cy + 7];
      const n1 = [(tip[0] + f1[0]) / 2 - d * 3, (tip[1] + f1[1]) / 2 - 3];
      const n2 = [(f1[0] + f2[0]) / 2, (f1[1] + f2[1]) / 2 - 4];
      const n3 = [(f2[0] + f3[0]) / 2, (f2[1] + f3[1]) / 2 - 4];
      const n4 = [(f3[0] + back[0]) / 2, (f3[1] + back[1]) / 2 - 4];
      part(() => poly([...s, ...el, ...tip, ...n1, ...f1, ...n2, ...f2, ...n3, ...f3, ...n4, ...back], (x, y, px, py, edge) => {
        const a = Math.atan2(y - el[1], (x - el[0]) * d);
        let v = 0.68 - d * 0.08 + Math.sin(a * 7) * 0.13 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.14;
        v += (((px >> 1) + (py >> 1)) & 1 ? 0.02 : -0.02) - (y - cy) * 0.006;
        if (edge < 0.9) v -= 0.2;
        return pick(CL, v, px, py);
      }));
      for (const p of [f1, f2, f3]) { line(el[0], el[1], p[0], p[1], "#ac6c32", 0.9); line(el[0] - 0.3, el[1] - 0.3, p[0] - 0.3, p[1] - 0.3, "#dc9c54", 0.35); }
      line(s[0] + d, s[1] + 3, f3[0], f3[1], "#ac6c32", 0.55);
      part(() => { seg(s[0], s[1], el[0], el[1], 1.9, WD, 1.6); seg(el[0], el[1], tip[0], tip[1], 1.6, WD, 0.9); });
      part(() => ell(el[0], el[1], 2.3, 2.3, BR));
      dot(el[0] - 0.6, el[1] - 0.6, 0.6, "#ffffff");
    }
  }
  function gear(x, y, r, rot, teeth) {
    part(() => area(x - r - 2, y - r - 2, x + r + 2, y + r + 2, (lx, ly, px, py) => {
      const d = Math.hypot(lx - x, ly - y), a = Math.atan2(ly - y, lx - x) + rot;
      const rr = r + (Math.cos(a * teeth) > 0 ? 1.5 : 0);
      if (d > rr) return 0;
      if (d < r * 0.24) return WD.r[2];
      let v = 0.66 - ((lx - x) + (ly - y)) / (r * 4.4);
      if (d > r * 0.42 && d < r * 0.78 && Math.cos(a * 4) > -0.35) v -= 0.34;
      if (d > r * 0.8 && d < r * 0.94) v += 0.14;
      return pick(BR.r, v, px, py);
    }));
    dot(x - 0.3, y - 0.3, 0.55, "#ffe478");
  }
  function scene(f) {
    const ph = f * TAU / N;
    const flap = Math.sin(ph);
    const lift = -Math.cos(ph) * 2.5;
    const cy = 33 + lift;
    const L = phases[f] || (phases[f] = {
      w: layer(() => wings(flap, 33)),
      g: layer(() => { gear(cx - 2, 34, 5.5, ph, 8); gear(cx + 5, 40, 3.2, -ph / 6 * 2, 6); })
    });
    draw(L.w, 0, lift);
    draw(body, 0, lift);
    draw(L.g, 0, lift);
    const pd = Math.sin(ph * 2) * 2.5;
    for (const d of [-1, 1]) {
      part(() => seg(cx + d * 4, cy + 12, cx + d * 8, cy + 20 + d * pd, 1.15, STEEL));
      part(() => box(cx + d * 9 - 3, cy + 20 + d * pd, 7, 3, WD));
      dot(cx + d * 8, cy + 20 + d * pd, 1, "#e8b830");
    }
    if (flap < 0.2 && Math.cos(ph) < 0.6) {
      for (const d of [-1, 1]) { line(cx + d * 18, cy + 22, cx + d * 18, cy + 27.5, "#8cc0f0", 0.9); line(cx + d * 24, cy + 18, cx + d * 24, cy + 22.5, "#8cc0f0", 0.9); }
    }
    sheen(3, 6, 65, 62, 20 + f * 80 / N, 2, 0.45);
    if (f % 12 < 6) spark(cx - 4, cy - 2, 2, "#ffe478");
  }
  const body = layer(() => {
    const cy = 33;
    part(() => poly([cx - 3, cy + 12, cx + 3, cy + 12, cx + 11, cy + 27, cx + 4, cy + 24, cx, cy + 28, cx - 4, cy + 24, cx - 11, cy + 27], (x, y, px, py, edge) => {
      let v = (x < cx - 3 ? 0.72 : x > cx + 3 ? 0.46 : 0.86) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.14;
      if (edge < 0.8) v -= 0.18;
      return pick(CL, v, px, py);
    }));
    for (const [x, y] of [[cx, cy + 27], [cx - 9, cy + 26], [cx + 9, cy + 26]]) line(cx + (x - cx) * 0.1, cy + 12, x, y, "#ac6c32", 0.75);
    part(() => poly([cx - 7, cy - 6, cx + 7, cy - 6, cx + 9, cy + 8, cx + 4, cy + 15, cx - 4, cy + 15, cx - 9, cy + 8], M(["#4a2410", "#7a4420", "#ac6c32", "#dc9c54"], "woodv", 0.02, 2.2)));
    line(cx - 8, cy + 8, cx + 8, cy + 8, "#4a2410", 0.6);
    for (const [x, y] of [[-6, -4], [6, -4], [-7.4, 7], [7.4, 7], [0, 13]]) dot(cx + x, cy + y, 0.6, "#ffe478");
    part(() => seg(cx, cy - 6, cx, cy - 16, 1.35, WD));
    part(() => ell(cx, cy - 17, 3.1, 3.1, RED));
    dot(cx - 1, cy - 18, 0.7, "#ffffff");
  });

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return ornithopter_hi;
},
function(){
const wind_direction_hud_hi = (() => {
  // 風向きと風力の表示　12fps・48コマ
  const S = 74, N = 48, OX = 3, OY = 3;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const FRAME = M(["#2c3c6c", "#44609c", "#6c90cc", "#b0d0f8"], "metal", 0.02);
  const FACE = ramp(["#101c40", "#1c2c58", "#263a70", "#3c58a0"]);
  const GOLD = M(["#8a5408", "#d08c10", "#ffc428", "#ffe878", "#fff8d0"], "soft", 0.05, 1.1);
  const TAIL = M(["#a82c20", "#ff6a50", "#ffac90"], "soft", 0, 1);
  const BOX = M(["#101830", "#1c2448", "#34406c"], "soft", 0, 1.2);
  const BARC = [["#1c7c48", "#38c470", "#a0f4b8"], ["#1c6cac", "#30a8ec", "#a8e8ff"], ["#a83c10", "#f07420", "#ffc070"]].map((c) => ramp(c));
  const cx = 25, cy = 34;
  const dial = layer(() => {
    part(() => ell(cx, cy, 23, 23, (nx, ny, d, x, y, px, py) => {
      const r = Math.sqrt(d);
      const bevel = r > 0.91 ? 0.14 : r < 0.86 ? -0.14 : 0;
      return sh(FRAME, 0.6 - (nx + ny) * (r < 0.86 ? -0.22 : 0.3) + bevel, x, y, px, py);
    }));
    part(() => ell(cx, cy, 18.5, 18.5, (nx, ny, d, x, y, px, py) => {
      let v = 0.46 + (nx + ny) * 0.16;
      if (d > 0.82) v = 0.12 + (nx + ny > 0 ? 0.12 : 0);
      const g = nx + ny + 0.75;
      if (Math.abs(g) < 0.09 && d < 0.75) v += 0.16;
      return pick(FACE, v, px, py);
    }));
    for (let i = 0; i < 24; i++) {
      const b = i * Math.PI / 12;
      const r0 = i % 6 === 0 ? 12.8 : i % 3 === 0 ? 14.2 : 15.6;
      line(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0, cx + Math.cos(b) * 16.8, cy + Math.sin(b) * 16.8, i % 6 === 0 ? "#e0f0ff" : "#5c78bc", i % 6 === 0 ? 1.1 : 0.45);
    }
    area(cx - 10, cy - 10, cx + 10, cy + 10, (x, y) => (Math.abs(Math.hypot(x - cx, y - cy) - 9) < 0.25 ? hex("#34488c") : 0));
    for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2; const x = cx + Math.cos(b) * 20.8, y = cy + Math.sin(b) * 20.8; part(() => ell(x, y, 1.9, 1.9, GOLD)); dot(x - 0.5, y - 0.5, 0.5, "#ffffff"); }
  });
  const boxes = layer(() => {
    for (let i = 0; i < 3; i++) {
      const y = 46 - i * 13;
      part(() => box(50, y, 17, 9, BOX));
      box(51, y + 1, 15, 7, M(["#0c1028", "#141c3c", "#283460"], "flat"));
    }
  });
  const hub = layer(() => { part(() => ell(cx, cy, 3.5, 3.5, FRAME)); ell(cx, cy, 1.6, 1.6, GOLD); dot(cx - 0.8, cy - 0.8, 0.6, "#ffffff"); });
  function arrow(a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    const pl = (list, m) => { const p = []; for (const [u, v] of list) p.push(...P(u, v)); poly(p, m); };
    part(() => {
      pl([[16.4, 0], [4, -8], [6, 0]], GOLD);
      pl([[16.4, 0], [4, 8], [6, 0]], M(["#8a5408", "#d08c10", "#ffc428"], "soft", 0, 1));
      pl([[6, -2.6], [-9, -2.6], [-9, 2.6], [6, 2.6]], GOLD);
      pl([[-6, -2], [-12, -7], [-15.4, -7], [-11, 0], [-15.4, 7], [-12, 7], [-6, 2]], TAIL);
      const q = [P(14.8, 0), P(-8, 0)];
      line(q[0][0], q[0][1], q[1][0], q[1][1], "#fff8d0", 0.5);
      for (const d of [-1, 1]) for (const k of [-12.6, -10.4]) { const m = P(k, d * 4.8), n = P(k + 2.4, d * 2); line(m[0], m[1], n[0], n[1], "#a82c20", 0.45); }
    });
  }

  function scene(f) {
    const dirs = [-0.7, 0.9, 2.7, -0.7];
    const k = (f / 16) | 0, t = f % 16;
    const e = t < 8 ? 0 : (t - 7) / 8;
    let diff = dirs[k + 1] - dirs[k];
    if (diff < 0) diff += TAU;
    const a = dirs[k] + diff * (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e)) + (e === 0 ? Math.sin(t * 1.7) * 0.06 : 0);
    draw(dial);
    if (e > 0.1 && e < 0.9) {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const b = a - 0.25 - i * 0.09; pts.push(cx + Math.cos(b) * 12, cy + Math.sin(b) * 12); }
      curve(pts, 0.8, hex("#6c90cc"), 0.15);
    }
    arrow(a);
    draw(hub);
    draw(boxes);
    const strength = [[1, 0.55, 0.25], [1, 0.9, 0.5], [0.7, 0.4, 0.15], [1, 1, 0.95]];
    for (let i = 0; i < 3; i++) {
      const y = 46 - i * 13;
      const v = strength[k][i] + (strength[(k + 1) % 4][i] - strength[k][i]) * e;
      const len = Math.min(15, Math.round(4 + v * 12));
      area(50, y, 67, y + 8, (lx, ly, px, py) => {
        if (lx < 50.5 || lx > 50.5 + len || ly < y + 0.5 || ly > y + 7.5) return 0;
        const u = (ly - y - 0.5) / 7;
        let val = u < 0.3 ? 0.86 - u * 0.4 : u > 0.72 ? 0.24 : 0.56;
        if (((lx - 50.5) % 3) < 0.45) val -= 0.18;
        return pick(BARC[i], val, px, py);
      });
      const o = (f + i * 5) % 16;
      for (let x = 0; x < 4; x++) {
        const xx = 51 + ((o + x) % 16);
        if (xx < 50.5 + len) dot(xx, y + 3 + (x > 1 ? 0 : 0.8), 0.55, "#ffffff");
      }
    }
    for (const i of [0, 2]) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 3 + u * 44, y = 6 + i * 2.5 + Math.sin(u * 12) * 2;
      const pts = [];
      for (let j = 0; j < 7; j++) pts.push(x + j, y + Math.sin((j + f) * 0.6));
      curve(pts, 0.25, hex("#58b4ec"), 0.75);
      dot(x + 6, y + Math.sin((6 + f) * 0.6), 0.55, "#d8f4ff");
    }
    sheen(2, 11, 48, 58, 14 + f * 76 / N, 2.2, 0.45);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return wind_direction_hud_hi;
},
function(){
const double_jump_mark_hi = (() => {
  // 二段跳びの足跡印　12fps・36コマ
  const S = 76, N = 36, OX = 3, OY = 3;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const BC = ["#6a1c14", "#a83020", "#dc4c2c", "#f8783c", "#ffac6c"];
  const BOOT = ramp(BC);
  const CLOUD = M(["#6c94d4", "#a0c4f0", "#d4eaff", "#ffffff"], "soft", 0.12);
  const CUFF = M(["#c89c60", "#f0d498", "#fff4d0"], "cloth", 0.03);
  const SOLE = M(["#5a3418", "#8a5c34", "#c89c60", "#f0d498"], "leather");
  const GEM = M(["#a86c08", "#e8a814", "#ffdc48", "#fff4a8"], "soft", 0.04);
  const FEATHER = M(["#9cb4e0", "#d8e8ff", "#ffffff"], "soft", 0.08);
  function cloudRing(cx, cy, rx, ry, pop, n, r) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + Math.PI / n;
      list.push([cx + Math.cos(a) * (rx + pop), cy + Math.sin(a) * (ry + pop * 0.4), Math.sin(a)]);
    }
    list.sort((p, q) => p[2] - q[2]);
    for (const [x, y, s] of list) part(() => ell(x, y, r + s * 0.6, r * 0.82 + s * 0.4, CLOUD));
  }
  const rings = {};
  const ring = (key, cx, cy, rx, ry, pop, n, r) => rings[key + pop] || (rings[key + pop] = layer(() => cloudRing(cx, cy, rx, ry, pop, n, r)));
  // 靴（上端 y=10 で作って上下に動かす）
  const boot = layer(() => {
    const y = 10;
    part(() => poly([20, y + 1, 34, y + 1, 35, y + 10, 42, y + 13, 50, y + 15, 53, y + 19, 52, y + 23, 19, y + 23, 18, y + 14], (x, yy, px, py, edge) => {
      let v = 0.62 - (x - 34) * 0.006 - (yy - y - 12) * 0.014 + (vn(x * 1.4, yy * 1.4) - 0.5) * 0.14;
      if (x < 25) v += 0.14 - Math.abs(x - 22) * 0.04;
      if (x > 43 && yy < y + 19 && edge < 3) v += 0.28;
      if (yy > y + 20) v -= 0.22;
      if (edge < 0.8) v += yy < y + 16 ? 0.16 : -0.1;
      return pick(BOOT, v, px, py);
    }));
    curve([43, y + 14, 42, y + 18, 43, y + 22.4], 0.3, hex("#a83020"));
    curve([44, y + 14.4, 43.2, y + 18, 44, y + 22], 0.25, hex("#ffac6c"));
    for (let x = 22; x < 42; x += 2.4) dot(x, y + 20.6, 0.35, "#ffd0a0");
    part(() => box(18, y, 19, 5, CUFF));
    for (let x = 19.5; x < 36; x += 2.6) line(x, y + 0.4, x, y + 3.6, "#c89c60", 0.4);
    part(() => box(18, y + 22, 36, 4, SOLE));
    for (let x = 20; x < 53; x += 5) box(x, y + 25, 2, 1, M(["#14101e", "#251728", "#504868"], "flat"));
    for (let i = 0; i < 3; i++) {
      line(32 + i, y + 8 + i * 3, 38 + i * 2, y + 8 + i * 3, "#fff4d0", 0.8);
      dot(31.6 + i, y + 8 + i * 3, 0.75, "#ffd040"); dot(38.4 + i * 2, y + 8 + i * 3, 0.65, "#ffd040");
    }
    line(21, y + 7, 21, y + 17, "#ffac6c", 0.8);
    part(() => ell(27, y + 14, 3.6, 3.6, GEM));
    dot(26, y + 13, 0.8, "#ffffff");
  });
  const wings = [0, 2].map((wg) => layer(() => {
    const y = 10;
    for (let i = 2; i >= 0; i--) {
      const x1 = 9 + i * 3, y1 = y + 6 + i * 4 + wg * (i === 0 ? 1.5 : 0.7);
      part(() => seg(19, y + 11 + i * 3, x1, y1, 2.3, FEATHER, 1.2));
      line(17.6, y + 10.8 + i * 3, x1 + 1, y1 + 0.3, "#9cb4e0", 0.35);
    }
  }));

  function scene(f) {
    const ys = [20, 23, 26, 28, 26, 21, 17, 15, 14, 15, 17, 19, 20, 19, 16, 11, 7, 5, 4, 3, 3, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19];
    const y = Math.max(3, ys[f] - 2);
    const kick1 = f >= 2 && f < 12, kick2 = f >= 12 && f < 22;
    const pop1 = kick1 ? [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 2] : 0;
    const pop2 = kick2 ? [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 12] : 0;
    draw(ring("a", 34, 57, 23, 6.5, pop1, 18, 3.6), 0, kick1 && f < 7 ? 1 : 0);
    draw(ring("b", 34, 46, 16, 4.5, pop2, 14, 2.9), 0, kick2 && f < 16 ? 1 : 0);
    draw(boot, 0, y - 10);
    draw(wings[f % 8 < 4 ? 0 : 1], 0, y - 10);
    if ((f >= 4 && f < 9) || (f >= 13 && f < 19)) {
      for (const [x, l] of [[24, 7], [36, 10], [47, 6]]) { line(x, y + 28, x, y + 28 + l, "#ffc428", 1); line(x, y + 28, x, y + 28 + l * 0.5, "#ffe878", 0.5); }
    }
    if (pop1 > 2) for (const d of [-1, 1]) { line(34 + d * 27, 50, 34 + d * 31, 47, "#ffc428", 1); line(34 + d * 28, 56, 34 + d * 32, 56, "#ffc428", 1); }
    if (pop2 > 2) for (const d of [-1, 1]) { line(34 + d * 21, 39, 34 + d * 25, 36, "#ffc428", 1); line(34 + d * 22, 44, 34 + d * 26, 44, "#ffc428", 1); }
    sheen(8, y, 56, y + 27, 6 + f * 80 / N, 2, 0.45);
    if (f >= 19 && f < 28) { spark(12, 12, f < 22 || f > 25 ? 2 : 3.4, "#ffd040"); spark(57, 9, f < 23 ? 3.4 : 2, "#ffd040"); }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return double_jump_mark_hi;
},
function(){
const nagaya_hi = (() => {
  // 下町の長屋　12fps・48コマ
  const S = 76, N = 48, OX = 4, OY = 4;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const bufs = [];
  let depth = 0;
  const post = [];
  const cache = {};
  let tg = fb;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const SHADE = hex("#1e0c30"), SHINE = hex("#fffaea");
  function ramp(hs) {
    const list = typeof hs === "string" ? [mix(hex(hs), SHADE, 0.5), hex(hs), mix(hex(hs), SHINE, 0.5)] : hs.map(hex);
    const src = [mix(list[0], SHADE, 0.35), ...list, mix(list[list.length - 1], SHINE, 0.35)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = (i / 19) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  // 材質: c=色の並び, t=質感, b=明るさ補正, e=面取り幅
  function M(c, t, b, e) { return { r: ramp(c), t: t || "soft", b: b || 0, e: e === undefined ? 1.6 : e }; }

  const NS = new Float32Array(65536);
  for (let i = 0, s = 9137; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NS[i] = s / 4294967296; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = (xi & 255), b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
    const p = NS[c | a] + (NS[c | b] - NS[c | a]) * u;
    return p + (NS[d | a] + (NS[d | b] - NS[d | a]) * u - p) * v;
  }
  function hs(x, y) { return NS[((y & 255) << 8) | (x & 255)]; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.055) * 19 + 0.5);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 質感つきの色を返す
  function sh(m, v, lx, ly, x, y) {
    v += m.b;
    switch (m.t) {
      case "wood": {
        const w = Math.sin(ly * 3.1 + vn(lx * 0.22, ly * 0.5) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.14;
        break;
      }
      case "woodv": {
        const w = Math.sin(lx * 3.1 + vn(lx * 0.5, ly * 0.22) * 9);
        v += (w > 0.82 ? -0.13 : w < -0.93 ? 0.08 : 0) + (vn(lx * 2.4, ly * 0.5) - 0.5) * 0.14;
        break;
      }
      case "metal": {
        v = (v - 0.55) * 1.3 + 0.55;
        const w = Math.sin((lx * 0.8 + ly * 0.45) + vn(lx * 0.2, ly * 0.2) * 2);
        v += w > 0.9 ? 0.2 : w < -0.9 ? -0.12 : 0;
        break;
      }
      case "stone": v += (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.3 + (hs(x, y) > 0.93 ? 0.12 : hs(x, y) < 0.07 ? -0.12 : 0); break;
      case "cloth": v += (((x >> 1) + (y >> 1)) & 1 ? 0.03 : -0.03) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.07; break;
      case "leather": v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.2 + (hs(x, y) > 0.95 ? -0.1 : 0); break;
      case "fur": v += (vn(lx * 2.6, ly * 0.9) - 0.5) * 0.3 + (hs(x, y >> 1) > 0.9 ? 0.1 : 0); break;
      case "flat": break;
      default: v += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.06;
    }
    return pick(m.r, v, x, y);
  }

  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX + 1) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, ly, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円。m が関数なら (nx,ny,d,lx,ly,x,y) で色を返す
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof m === "function") return m(nx, ny, d, lx, ly, x, y);
      let v = lt(nx, ny, Math.sqrt(1 - d));
      const hx = nx + 0.4, hy = ny + 0.48;
      if (hx * hx + hy * hy < 0.045) v += 0.16;
      if (d > 0.7 && nx * 0.6 + ny * 0.8 > 0.5) v += 0.09;
      return sh(m, v, lx, ly, x, y);
    });
  }
  // 面取りつきの多角形。m が関数なら (lx,ly,x,y,edge,light)
  function poly(p, m) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area2 = 0;
    const n = p.length;
    for (let i = 0; i < n; i += 2) {
      a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
      area2 += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
    }
    const wind = area2 > 0 ? 1 : -1, bw = typeof m === "function" ? 1.6 : m.e;
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xi - xj, dy = yi - yj, L = dx * dx + dy * dy || 1;
        const t = cl(((lx - xj) * dx + (ly - yj) * dy) / L, 0, 1);
        const qx = xj + t * dx - lx, qy = yj + t * dy - ly, q = qx * qx + qy * qy;
        if (q < best) { best = q; const l = Math.sqrt(L); ex = dy / l * wind; ey = -dx / l * wind; }
      }
      if (!inside) return 0;
      const dist = Math.sqrt(best);
      let v = 0.62 - ((lx - a) / (c - a || 1) - 0.5) * 0.14 - ((ly - b) / (d - b || 1) - 0.5) * 0.2;
      if (dist < bw) v += (-0.6 * ex - 0.75 * ey) * 0.34 * (1 - dist / bw * 0.5);
      if (typeof m === "function") return m(lx, ly, x, y, dist, v);
      return sh(m, v, lx, ly, x, y);
    });
  }
  function box(x, y, w, h, m) { poly([x - 0.5, y - 0.5, x + w - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, x - 0.5, y + h - 0.5], m); }
  // 円柱の陰影を持つ太い線分（r0→r1）
  function seg(x0, y0, x1, y1, r0, m, r1) {
    if (r1 === undefined) r1 = r0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L, 0, 1);
      const qx = lx - x0 - t * dx, qy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, q = qx * qx + qy * qy;
      if (q > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(q) / r, side = qx * -dy + qy * dx >= 0 ? s : -s;
      const v = lt(-dy / len * side, dx / len * side, Math.sqrt(1 - s * s));
      return sh(m, v, t * len, side * r, x, y);
    });
  }
  // 単色の線（w は太さ・設計単位）
  function line(x0, y0, x1, y1, c, w) { seg(x0, y0, x1, y1, (w || 0.7) / 2, typeof c === "number" ? c : hex(c)); }
  function dot(x, y, r, c) {
    const k = typeof c === "number" ? c : hex(c);
    area(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? k : 0));
  }
  function curve(pts, r, m, r1) {
    const n = pts.length / 2 - 1;
    if (r1 === undefined) r1 = r;
    for (let i = 0; i < n; i++) seg(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], r + (r1 - r) * i / n, m, r + (r1 - r) * (i + 1) / n);
  }

  function ink(c) { return pack(18 + (c & 255) * 0.24, 8 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.26); }
  // 部品を1枚の層にする（輪郭つき）
  function layer(fn) {
    const prev = tg;
    const tmp = bufs[depth] || (bufs[depth] = new Uint32Array(size * size));
    depth++;
    tmp.fill(0);
    tg = tmp;
    fn();
    tg = prev;
    depth--;
    const at = [], col = [], eat = [], ecol = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = tmp[i];
        if (c) { at.push(i); col.push(c); continue; }
        const n = tmp[i - size] || tmp[i - 1] || tmp[i + 1] || tmp[i + size];
        if (n) { eat.push(i); ecol.push(ink(n)); }
      }
    }
    return { at: Int32Array.from(at), col: Uint32Array.from(col), eat: Int32Array.from(eat), ecol: Uint32Array.from(ecol) };
  }
  function memo(key, fn) { return cache[key] || (cache[key] = layer(fn)); }
  // 層を (dx,dy) ずらして重ねる。clipY より下は描かない
  function draw(L, dx, dy, clipY) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), shift = oy * size + ox;
    const lim = clipY === undefined ? size - 1 : Math.min(size - 1, Math.round((clipY + OY + 1) * Z));
    const max = lim * size;
    for (let k = 0; k < L.eat.length; k++) {
      const i = L.eat[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max && tg[j]) tg[j] = L.ecol[k];
    }
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = (i % size) + ox, j = i + shift;
      if (x > 0 && x < size - 1 && j >= size && j < max) tg[j] = L.col[k];
    }
  }
  function part(fn) { draw(layer(fn)); }
  // 斜めに走る艶。x+y*0.6 が pos 付近の明るい画素を持ち上げる
  function sheen(x0, y0, x1, y1, pos, w, amt) {
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const c = fb[y * size + x];
      if (!c) return 0;
      const d = Math.abs(lx + ly * 0.6 - pos);
      if (d > w || (c & 255) + ((c >> 8) & 255) + ((c >> 16) & 255) < 130) return 0;
      return mix(c, SHINE, (amt || 0.5) * (d < w * 0.45 ? 1 : 0.5));
    });
  }

  // 仕上げ後に重ねる光（設計座標）
  function fx(x, y, c, s) { post.push(0, x, y, s || 1, hex(c)); }
  function spark(x, y, r, c) { if (r > 0) post.push(1, x, y, r, hex(c)); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    const W = hex("#ffffff");
    for (let k = 0; k < post.length; k += 5) {
      const x = Math.round((post[k + 1] + OX + 0.5) * Z), y = Math.round((post[k + 2] + OY + 0.5) * Z), c = post[k + 4];
      if (post[k] === 0) {
        const s = Math.max(1, Math.round(post[k + 3] * Z));
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i !== 0 && i !== s - 1) || (j !== 0 && j !== s - 1)) put(x - (s >> 1) + i, y - (s >> 1) + j, i + j < s - 1 ? mix(c, W, 0.35) : c);
        continue;
      }
      const R = Math.round(post[k + 3] * Z);
      put(x, y, W); put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let i = 2; i <= R; i++) {
        const q = i <= R / 2 ? mix(c, W, 0.6) : c;
        put(x - i, y, q); put(x + i, y, q); put(x, y - i, q); put(x, y + i, q);
      }
    }
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = ink(n);
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const TILE = ramp(["#232c48", "#384670", "#54689c", "#8298c8"]);
  const WC = ["#3c2012", "#663a1e", "#94592c", "#c08446", "#e4b070"];
  const WD = M(WC, "woodv", 0);
  const WDH = M(WC, "wood", 0.04);
  const STONE = M(["#585668", "#848296", "#b0aec0", "#dcdae8"], "stone", 0.02);
  const PAPER = ramp(["#8c8ca8", "#b8b8cc", "#d4d4e4", "#f4f2fa"]);
  const LAMP = ramp(["#b86a18", "#e89c30", "#ffd458", "#fff0a0"]);
  const tileTone = M(["#232c48", "#384670", "#54689c", "#8298c8"], "stone");
  const house = layer(() => {
    part(() => box(3, 24, 51, 32, M(["#3c2012", "#663a1e", "#94592c"], "woodv", 0.04, 1)));
    for (let x = 3; x < 54; x += 3.4) line(x, 26, x, 55, "#3c2012", 0.35);
    for (let i = 0; i < 3; i++) part(() => box(6 + i * 16, 30, 13, 24, WDH));
    part(() => box(2, 56, 53, 4, STONE));
    for (let x = 8; x < 52; x += 9) line(x, 56, x - 1, 60, "#585668", 0.45);
    part(() => poly([10, 8, 49, 8, 56, 24, 2, 24], (x, y, px, py) => {
      const t = (y - 8) / 16;
      const spread = 1 + t * 0.38;
      const u = ((x - 29.5) / spread + 200) % 4.4;
      const row = (y + Math.abs(u - 2.2) * 0.55) % 3.6;
      let v = u < 0.8 ? 0.08 : u < 1.8 ? 0.86 - (u - 0.8) * 0.2 : u < 3.2 ? 0.55 : 0.34;
      if (row < 0.7) v -= 0.24; else if (row < 1.4) v += 0.08;
      return pick(TILE, v - t * 0.08 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1, px, py);
    }));
    part(() => { box(9, 6, 42, 3, tileTone); ell(9, 7, 2.6, 3.1, tileTone); ell(51, 7, 2.6, 3.1, tileTone); });
    for (let x = 14; x < 48; x += 4) line(x, 5.8, x, 8.4, "#232c48", 0.5);
    part(() => { for (let x = 4; x <= 54; x += 5) ell(x, 24.5, 2.1, 2.3, tileTone); });
    for (let x = 4; x <= 54; x += 5) dot(x, 24.6, 0.8, "#232c48");
    part(() => box(2, 28, 53, 2, WDH));
  });
  const doors = [0, 1, 2].map((i) => [false, true].map((lit) => layer(() => {
    const x = 6 + i * 16;
    part(() => box(x + 1, 31, 11, 16, (lx, ly, px, py) => {
      const a = lx - (x + 0.5), b = ly - 30.5;
      if (a > 4.5 && a < 6.5) return pick(WD.r, a < 5.5 ? 0.62 : 0.3, px, py);
      if (Math.abs(a - 2.5) < 0.35 || Math.abs(a - 8.5) < 0.35 || (b % 4) > 3.45) return pick(WD.r, lit ? 0.56 : 0.42, px, py);
      const g = lit ? 0.86 - Math.hypot(a - 5.5, b - 9) * 0.075 : 0.82 - b * 0.012 - (b < 2 ? 0.2 : 0);
      return pick(lit ? LAMP : PAPER, g + (vn(lx * 1.6, ly * 1.6) - 0.5) * 0.1, px, py);
    }));
    part(() => box(x + 1, 48, 11, 5, WD));
    for (const k of [3.5, 6, 8.5]) line(x + k, 48, x + k, 52.4, "#3c2012", 0.4);
    dot(x + 4.4, 42, 0.8, "#3c2012"); dot(x + 7.6, 42, 0.8, "#3c2012");
    line(x, 54, x + 12, 54, "#3c2012", 0.6);
  })));
  const well = layer(() => {
    part(() => { box(52, 34, 2, 19, WD); box(65, 34, 2, 19, WD); });
    part(() => poly([52, 29, 66, 29, 68, 35, 50, 35], M(WC, "woodv", 0.04, 1.4)));
    for (let x = 54; x < 66; x += 3) line(x, 29.4, x + (x - 59) * 0.2, 34.6, "#663a1e", 0.45);
    line(50.4, 34.6, 67.6, 34.6, "#e4b070", 0.5);
    line(59.5, 35, 59.5, 37, "#3c2012", 0.8);
    part(() => ell(59.5, 37.6, 1.6, 1.6, STONE));
  });
  const stone = layer(() => {
    part(() => box(50, 51, 19, 11, STONE));
    for (const y of [54.6, 58.2]) line(50, y, 68, y, "#585668", 0.45);
    for (const [x, y] of [[56, 51], [63, 51], [53, 54.6], [59.5, 54.6], [66, 54.6], [56, 58.2], [63, 58.2]]) line(x, y, x, y + 3.6, "#585668", 0.45);
    part(() => box(49, 49, 20, 3, M(["#848296", "#b0aec0", "#dcdae8"], "stone", 0.08)));
    line(2, 33, 2, 59, "#c08446", 1.4);
    dot(2, 32.4, 1.1, "#e4b070");
    part(() => poly([44, 57, 50, 57, 49, 62, 45, 62], M(["#7a3818", "#b05c30", "#e0884c"], "stone")));
    line(43.6, 57, 50.4, 57, "#e0884c", 0.8);
    part(() => ell(47, 54, 3.6, 3.1, M(["#1f5a2c", "#348a3a", "#6cc44c"], "stone")));
    for (const [x, y, c] of [[45, 53, "#7c5ce0"], [48.6, 55, "#e06098"], [48, 52.4, "#7c5ce0"]]) { dot(x, y, 1.05, c); dot(x, y, 0.45, "#e8e0ff"); }
  });
  const CLOTHES = [[4, "#e8f4ff", "#a8c4e8", 9, 9], [16, "#e85050", "#a82838", 7, 11], [26, "#3c78d0", "#24509c", 10, 8]];
  const cloths = CLOTHES.map(([x, c, d, w, h]) => ({ m: ramp([d, c, mix(hex(c), SHINE, 0.45) === hex(c) ? c : "#ffffff"]) }));

  function scene(f) {
    const ph = f * TAU / N;
    draw(house);
    for (let i = 0; i < 3; i++) draw(doors[i][f >= 6 + i * 8 && f < 36 + i * 4 ? 1 : 0]);
    draw(well);
    const bucket = Math.sin(ph * 2) * 1.5;
    line(59.5, 38.6, 59.5, 43 + bucket, "#d8b878", 0.6);
    part(() => box(57, 43 + bucket, 5, 5, WD));
    line(56.6, 44.6 + bucket, 61.6, 44.6 + bucket, "#848296", 0.7);
    line(56.6, 47 + bucket, 61.6, 47 + bucket, "#848296", 0.7);
    draw(stone);
    const rope = [];
    for (let i = 0; i <= 12; i++) { const x = 2 + i * 38 / 12; rope.push(x, 33 + Math.sin(x / 40 * Math.PI) * 2); }
    curve(rope, 0.35, hex("#f4e0b0"));
    CLOTHES.forEach(([x, c, d, w, h], k) => {
      const sway = Math.sin(ph * 2 + k * 1.6) * 2.5;
      const top = 34 + Math.sin((x + w / 2) / 40 * Math.PI) * 2;
      const rm = cloths[k].m;
      part(() => area(x - 4, top - 1, x + w + 4, top + h + 1, (lx, ly, px, py) => {
        const j = ly - top + 0.5;
        if (j < 0 || j > h) return 0;
        const a = lx - x + 0.5 - sway * j / h;
        if (a < 0 || a > w) return 0;
        let v = 0.56 + Math.sin(a * 1.4 + j * 0.18 - ph * 2 + k) * 0.18 - (a / w - 0.5) * 0.3;
        if (j < 1.2) v -= 0.14;
        if (j > h - 1) v -= 0.1;
        if (k === 0 && (j % 4) > 2.2 && (j % 4) < 3) v -= 0.3;
        if (k === 2 && ((a % 3.4) < 0.6)) v += 0.2;
        return pick(rm, v, px, py);
      }));
      for (const px of [x + 1.2, x + w - 1.6]) line(px, top - 1.8, px, top + 0.6, "#e4b070", 1);
    });
    if (f % 16 < 8) spark(62, 13, f % 16 < 4 ? 2.2 : 3.4, "#ffd458");
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    tg = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return nagaya_hi;
},
function(){
const charcoal_kiln_hi = (() => {
  // 山の炭焼き窯　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const soil = R("3a2028 4a2a22 714232 98603f bd8655 d9ab72 efc994", (x, y) => T.stone(x, y) * 0.55 + T.speck(x, y) * 0.5, 14);
  const rock = R("35324a 4d4a5c 77748a a5a2b4 d3d0dc eeeaf2", T.stone, 12);
  const smoke = R("8f98b4 a9b2c8 d8dfec eef1f8 ffffff", T.soft, 10);
  const bark = R("3a2018 5a3424 8a5128 a8682f", T.grain, 8);
  const ringwood = R("8a5128 c4843f e0a65a f0c27a ffe0a8", null, 10);
  const dark = hex("#1d0f16"), fire = R("b0261c f2601f ff8a22 ffad2e ffd04a ffe978 fffbe0", null, 14);

  function scene(f) {
    const t = f / N;
    for (let k = 2; k >= 0; k--) {
      const p = (t + k / 3) % 1;
      const x = 29 + Math.sin(p * 5) * 4 + p * 6, y = 24 - p * 14;
      const r = 2.2 + Math.sin(p * Math.PI * 0.85) * 3.4;
      part(() => {
        ell(x - r * 0.55, y + 1.1, r * 0.55, r * 0.5, smoke);
        ell(x, y, r, r * 0.85, smoke);
        ell(x + r * 0.72, y + 0.9, r * 0.6, r * 0.55, smoke);
      });
    }
    memo("kiln", () => {
      part(() => area(5, 27, 51, 59, (lx, ly, x, y) => {
        const nx = (lx - 28) / 23, ny = (ly - 58.6) / 31.6, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        let v = lit(nx, ny, Math.sqrt(1 - d)) + T.stone(lx * 0.9, ly * 0.9) * 0.45 + T.speck(lx, ly) * 0.45;
        const crack = Math.abs(vn(lx * 0.33, ly * 0.33) - 0.5);
        if (crack < 0.018) v -= 0.22;
        return tone(soil.c[0] && { c: soil.c }, v, x, y, lx, ly);
      }));
      for (const [x, y, r] of [[13, 44, 3], [19, 35, 2.5], [41, 39, 3], [45, 50, 2.5], [33, 33, 2]]) {
        part(() => ell(x, y, r + 0.7, r, rock));
        line(x - r * 0.4, y - r * 0.5, x + r * 0.2, y - r * 0.65, rock.c[11]);
      }
      part(() => ell(28, 28, 6.2, 2.8, soil));
      ell(28, 28.1, 4, 1.4, dark);
      curve([[23, 28.6], [28, 30.2], [33, 28.6]], soil.c[10]);
      for (let i = 0; i < 7; i++) {
        part(() => ell(8 + i * 7, 58 + (i % 2), 4.5, 3.2, rock));
        line(6 + i * 7, 56.5 + (i % 2), 8.5 + i * 7, 55.8 + (i % 2), rock.c[10]);
      }
      part(() => {
        ell(28.5, 49, 9.5, 9.5, rock);
        box(19, 49, 38, 59.5, 1, rock, 1.2, 0.5);
      });
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI + i * Math.PI / 6;
        line(28.5 + Math.cos(a) * 6.5, 49.5 + Math.sin(a) * 6.5, 28.5 + Math.cos(a) * 9.4, 49.5 + Math.sin(a) * 9.4, rock.c[0]);
      }
      part(() => {
        ell(28.5, 50, 6.4, 6.4, dark);
        box(22.1, 50, 35, 59.5, 0.3, dark, 0);
      });
    });
    for (let i = -2; i <= 2; i++) {
      const h = 7 - Math.abs(i) * 1.5 + 2.2 * Math.sin(f * TAU / 12 + i * 2.1);
      const bx = 28.5 + i * 2.3, tx = 28.5 + i * 1.9 + Math.sin(f * TAU / 16 + i);
      for (let s = 0; s < 3; s++) {
        const k = [1, 0.66, 0.38][s], w = 2.1 * k, hh = h * k;
        poly([[bx - w, 58.5], [bx - w * 0.6 + (tx - bx) * 0.4, 58.5 - hh * 0.5], [bx + (tx - bx) * k, 58 - hh - 0.6], [bx + w * 0.7 + (tx - bx) * 0.3, 58.5 - hh * 0.4], [bx + w, 58.5]], fire.c[[2, 7, 11][s]]);
      }
    }
    box(24.5, 57.3, 32.5, 59, 0.6, fire.c[12], 0);
    line(23, 59, 34, 59, fire.c[0], 2);
    line(25, 58, 29, 57.6, fire.c[13]);
    curve([[22.4, 52], [22.4, 56.5]], fire.c[0]);
    memo("wood", () => {
      for (const [x, y] of [[49, 56], [57, 56], [53, 50]]) {
        part(() => {
          cap(x - 2.6, y - 2.4, x, y - 0.6, 4.1, 4.1, bark);
          ell(x, y, 4.1, 4.1, bark);
          ell(x, y, 3.3, 3.3, ringwood);
          for (let r = 2.5; r > 0.6; r -= 0.9) {
            for (let a = 0; a < TAU; a += 0.12) dot(x + Math.cos(a) * r, y + Math.sin(a) * r, ringwood.c[2]);
          }
          dot(x, y, ringwood.c[0], 2);
          line(x, y, x + 2, y - 2.2, ringwood.c[1]);
        });
      }
      part(() => curve([[49.4, 46.8], [53, 49], [57.4, 52.4]], hex("#e8c272"), 3));
      curve([[49.6, 46.6], [53, 48.7], [57, 51.8]], hex("#fff0b0"));
    });
    for (let k = 0; k < 4; k++) {
      const p = (f / 16 + k / 4) % 1;
      const x = 29 + Math.sin(k * 2.4 + p * 5) * 3, y = 46 - p * 9;
      if (p < 0.7) glint(x, y, p < 0.35 ? 1 : 0, fire.c[6], fire.c[11]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return charcoal_kiln_hi;
},
function(){
const hyacinth_hi = (() => {
  // 水栽培のヒヤシンス　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const glass = R("4a78ac 5a8fc4 86bce6 b9e0f8 e8f8ff", null, 12);
  const water = R("3d6a9e 5a8fc4 74a8d8 86bce6 a8d4f2", null, 10);
  const leaf = R("123e2a 1f5c32 35873a 62b646 8fd058 c4ee8a", T.vgrain, 14);
  const bulb = R("431a3c 6b2f55 9c4a70 bd6278 d07c8c eaa8a8", (x, y) => Math.sin(Math.atan2(y - 26, x - 34) * 16) > 0.7 ? -0.12 : T.soft(x, y), 14);
  const flA = R("2a1258 3b1a6e 5d2ea3 8246cf a86bf0 c48cfa", null, 10);
  const flB = R("3b1a6e 5d2ea3 8246cf a86bf0 d3a8ff ecd6ff", null, 10);
  const root = hex("#f4eedc"), rootD = hex("#b9ad9a"), white = hex("#ffffff");

  function scene(f) {
    const ph = f * TAU / N, grow = (1 - Math.cos(ph)) / 2;
    const sway = Math.sin(ph) * 1.1;
    memo("jar", () => {
      part(() => {
        poly([[21.5, 37], [46.5, 37], [39.5, 45.5], [28.5, 45.5]], glass, 1.6);
        poly([[29, 43], [39, 43], [47, 49], [49.5, 54], [48.5, 60], [44.5, 63.3], [23.5, 63.3], [19.5, 60], [18.5, 54], [21, 49]], glass, 2.6);
      });
    });
    area(20, 47, 48.6, 62, (lx, ly, x, y) => {
      if (!fb[y * SIZE + x]) return 0;
      const surf = 48.4 + Math.sin(lx * 0.45 + ph * 2) * 0.55;
      if (ly < surf) return 0;
      if (ly < surf + 0.6) return water.c[9];
      const nx = (lx - 34) / 15, ny = (ly - 54) / 10;
      let v = 0.66 - nx * 0.28 - Math.max(0, ny) * 0.4 + Math.sin(ly * 1.6 + lx * 0.5 + ph * 3) * 0.04;
      return tone(water, v, x, y, lx, ly);
    });
    for (let k = 0; k < 6; k++) {
      const x0 = 29 + k * 2, len = 8 + grow * 7 + (k % 3) * 1.5;
      const pts = [[x0, 39]];
      for (let j = 1; j <= len; j += 0.8) {
        const nx = x0 + (k - 2.5) * j * 0.33 + Math.sin(j * 0.55 + k + ph) * 1.2;
        const ny = 39 + j * 1.05;
        if (ny > 61) break;
        pts.push([nx, ny]);
      }
      curve(pts, rootD, 2);
      curve(pts.map(q => [q[0] - 0.3, q[1]]), k % 2 ? root : hex("#ded4bc"));
      const e = pts[pts.length - 1];
      dot(e[0], e[1], white, 2);
    }
    curve([[22.6, 50.5], [21.4, 54], [22.2, 58]], white, 2);
    curve([[22.8, 59.5], [25, 61.2]], white);
    curve([[25.6, 39], [29, 43]], white, 2);
    curve([[45.4, 51.5], [46.6, 55], [46, 58]], glass.c[9]);
    curve([[29, 62], [39, 62.2]], glass.c[10]);
    line(28.6, 45.6, 39.4, 45.6, glass.c[9]);
    for (const [a, b, c, r] of [[[30, 33], [13, 28], [13 + sway, 11], 4.2], [[38, 33], [56, 29], [54 + sway, 13], 4.2], [[32, 33], [22, 30], [21, 20], 3.1]]) {
      const p = bez(a, b, c, 10);
      part(() => path(p, r, 0.8, leaf));
      curve(p.slice(0, 9).map(q => [q[0] + 0.2, q[1] - 0.3]), leaf.c[11]);
      curve(p.slice(1, 8).map(q => [q[0] + 1.1, q[1] + 0.8]), leaf.c[2]);
    }
    memo("bulb", () => {
      part(() => {
        ell(34, 35.2, 9.4, 6.2, bulb);
        poly([[28.5, 33], [34, 26.5], [39.5, 33]], bulb, 1.5);
      });
      curve([[30.5, 32], [29, 35.5], [31, 40]], bulb.c[2]);
      curve([[37.5, 31.5], [39.5, 35], [38, 39.5]], bulb.c[2]);
      curve([[33, 30], [31.6, 34], [32.4, 38]], bulb.c[10]);
    });
    part(() => cap(34, 30, 34 + sway, 12, 2.2, 1.7, leaf));
    const list = [
      [27, 27], [41, 27], [34, 28], [28, 22], [40, 22], [34, 23], [29, 17], [39, 17],
      [34, 18], [30, 12], [38, 12], [34, 13], [34, 8]
    ];
    const open = 3 + grow * 11;
    list.forEach(([x, y], i) => {
      const s = clamp(open - i, 0, 1);
      const dx = x + (y < 20 ? sway : 0);
      const m = i % 2 ? flB : flA;
      part(() => {
        if (s > 0.35) {
          const k0 = 1.8 + s * 2.4;
          for (let k = 0; k < 6; k++) {
            const a = k * TAU / 6 + 0.3 + (i % 3) * 0.2;
            cap(dx, y, dx + Math.cos(a) * k0, y + Math.sin(a) * k0 * 0.9, 1.6, 0.6, m);
            line(dx + Math.cos(a), y + Math.sin(a), dx + Math.cos(a) * (k0 - 0.4), y + Math.sin(a) * (k0 - 0.5) * 0.9, m.c[8]);
          }
          ell(dx, y, 1.6, 1.6, flB);
          dot(dx, y, hex("#ffe36a"), 2);
          dot(dx - 0.5, y - 0.5, white);
        } else {
          ell(dx, y, 2.4 + s * 2, 3 + s, m);
          line(dx, y - 2, dx, y + 1, m.c[1]);
          dot(dx - 1, y - 1.4, m.c[9], 2);
        }
      });
    });
    if (f % 24 < 8) glint(47, 9, f % 8 > 2 && f % 8 < 6 ? 4 : 2, hex("#d3a8ff"), white);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return hyacinth_hi;
},
function(){
const azalea_bush_hi = (() => {
  // 満開のツツジ　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const bush = R("0c2c22 123d2a 1f5e35 338a3c 4aa042 58b244", (x, y) => T.speck(x * 0.8, y * 0.8) * 0.8, 14);
  const leafL = hex("#93d65c"), leafM = hex("#58b244"), leafD = hex("#123d2a");
  const trunk = R("3a2018 5a3424 8a5636 a8744a", T.vgrain, 8);
  const petA = R("70103f a81f62 e0428a f872ac ffacce ffd2e4", null, 14);
  const petB = R("a81f62 e0428a f872ac ffacce ffd2e4 fff0f6", null, 14);
  const gold = R("a8600c d98a14 ffd83a ffee84", null, 10), stripe = hex("#251728");
  const wing = R("8fb6e8 cfe8ff ffffff", null, 8), white = hex("#ffffff");

  function flower(k) {
    const m = k % 3 === 1 ? petB : petA;
    const a0 = -Math.PI / 2 + (k % 3 - 1) * 0.25;
    part(() => {
      for (let j = 0; j < 5; j++) {
        const a = a0 + j * TAU / 5;
        part(() => {
          ell(30 + Math.cos(a) * 3.3, 30 + Math.sin(a) * 3, 2.9, 2.6, m, a);
        });
      }
      ell(30, 30, 2.4, 2.2, petA);
    });
    for (let j = 0; j < 5; j++) {
      const a = a0 + j * TAU / 5;
      line(30 + Math.cos(a) * 1.4, 30 + Math.sin(a) * 1.3, 30 + Math.cos(a) * 3.6, 30 + Math.sin(a) * 3.3, m.c[5]);
    }
    for (const [dx, dy] of [[-1.4, -0.4], [-0.8, -1.5], [0.4, -1.9]]) dot(30 + dx, 30 + dy, petA.c[1]);
    curve([[30, 30], [31.6, 29.4], [33, 30.4]], white);
    curve([[30, 30.3], [31, 31.8], [32.6, 32.3]], white);
    dot(33, 30.4, hex("#ffd83a"), 2);
    dot(32.6, 32.3, hex("#ffd83a"), 2);
    dot(30, 30, petA.c[0], 2);
  }

  function scene(f) {
    const ph = f * TAU / N;
    memo("bush", () => {
      part(() => {
        path([[30, 60], [29, 55], [28, 50]], 3, 2, trunk);
        path([[36, 60], [38, 55], [40, 50]], 3, 2, trunk);
        cap(33, 60, 34, 50, 2.5, 2, trunk);
      });
      part(() => {
        for (const [x, y, rx, ry] of [[34, 40, 23, 17], [34, 27, 13, 9], [22, 32, 11, 10], [46, 32, 11, 10], [17, 46, 11, 10], [51, 46, 11, 10], [27, 50, 12, 8], [43, 50, 12, 8]]) {
          ell(x, y, rx, ry, bush);
        }
      });
      for (let i = 0; i < 170; i++) {
        const x = 9 + rnd(i, 3) * 50, y = 20 + rnd(i, 17) * 37;
        const px = Math.round(x * Z), py = Math.round(y * Z);
        if (!fb.length || !cur.d[py * SIZE + px] || !cur.d[(py - 4) * SIZE + px + 3]) continue;
        const up = y < 42 && x < 46;
        const s = i % 2 ? 1 : -1;
        poly([[x - 1.4 * s, y + 0.7], [x - 0.2, y - 0.7], [x + 1.6 * s, y - 1.1], [x + 0.3, y + 0.7]], up ? (i % 3 ? leafM : leafL) : (i % 3 ? bush.c[6] : leafM));
        line(x - s, y + 0.5, x + s, y - 0.6, up ? leafD : bush.c[3]);
      }
    });
    const fl = [
      [33, 24, 0], [21, 29, 1], [46, 29, 2], [13, 42, 3], [29, 36, 4], [42, 39, 5],
      [54, 43, 6], [21, 48, 7], [35, 50, 8], [48, 52, 9]
    ];
    for (const [x, y, k] of fl) {
      const dx = Math.sin(ph * 2 + k * 1.3), dy = Math.sin(ph * 2 + k * 2.1) * 0.6;
      memo("fl" + (k % 3), () => flower(k % 3), Math.round((x + dx - 30) * Z), Math.round((y + dy - 30) * Z));
    }
    const bx = 34 + 23 * Math.cos(ph), by = 18 + 5 * Math.sin(ph * 2);
    const d = Math.sin(ph) > 0 ? -1 : 1;
    const flap = f % 4 < 2 ? 0 : 2;
    part(() => {
      ell(bx - d, by - 4 + flap, 2.6, 3.2 - flap * 0.6, wing, -0.4 * d);
      ell(bx + d * 2, by - 3 + flap, 1.9, 2.5 - flap * 0.5, wing, 0.4 * d);
    });
    line(bx - d, by - 3 + flap, bx - d * 2, by - 5.5 + flap, hex("#8fb6e8"));
    part(() => {
      ell(bx, by, 4.7, 3.4, gold);
    });
    area(bx - 5, by - 4, bx + 5, by + 4, (lx, ly, x, y) => {
      const u = (lx - bx) * d;
      if (((lx - bx) / 4.7) ** 2 + ((ly - by) / 3.4) ** 2 >= 1) return 0;
      return (u > -2.6 && u < -1.2) || (u > 0 && u < 1.3) ? (ly < by - 1.5 ? hex("#4a3a58") : stripe) : 0;
    });
    part(() => ell(bx + d * 4.3, by, 2.3, 2.3, R("1a0e20 3a2a48 5a4a68")));
    dot(bx + d * 4.6, by - 0.8, white, 2);
    curve([[bx + d * 4.6, by - 2], [bx + d * 5.6, by - 4], [bx + d * 7, by - 4.4]], stripe);
    poly([[bx - d * 4.4, by - 0.8], [bx - d * 6.4, by], [bx - d * 4.4, by + 0.8]], stripe);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return azalea_bush_hi;
},
function(){
const crepuscular_rays_hi = (() => {
  // 雲間の天使のはしご　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const cloud = R("2e3358 3f4570 5d6794 8791b8 b6bfda e4e9f6 ffffff", (x, y) => (vn(x * 0.45, y * 0.45) - 0.5) * 0.22 + (vn(x * 1.4, y * 1.4) - 0.5) * 0.08, 18);
  const gold = R("e89a2c ffc447 ffe47a fff6bd ffffff", null, 12);
  const rays = [[-0.82, 0.07, 0], [-0.43, 0.085, 1.7], [-0.02, 0.1, 3.4], [0.41, 0.085, 5.1], [0.8, 0.07, 2.5]];
  const rayA = new Float32Array(SIZE * SIZE), rayC = [hex("#f0a830"), hex("#ffc447"), hex("#ffd45e"), hex("#ffe47a"), hex("#fff0a2"), hex("#fff9d4")];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) rayA[y * SIZE + x] = Math.atan2((x + 0.5) / Z - 34, (y + 0.5) / Z - 14);

  function scene(f) {
    const ph = f * TAU / N;
    const rs = rays.map(([c, w, k]) => [c + 0.025 * Math.sin(ph + k), w * (1 + 0.45 * Math.sin(ph * 2 + k)), 58 + 3 * Math.sin(ph + k * 2)]);
    for (let y = Math.round(26 * Z); y < Math.round(62 * Z); y++) {
      const ly = (y + 0.5) / Z;
      for (let x = 12; x < SIZE - 12; x++) {
        const a = rayA[y * SIZE + x];
        for (const [c, w, end] of rs) {
          let d = Math.abs(a - c) / w;
          if (d > 1.15 || ly > end) continue;
          const bay = BAYER[((y & 3) << 2) | (x & 3)] + 0.5;
          if (d > 0.82 && bay < (d - 0.82) * 3) continue;
          if (ly > end - 7 && bay < (ly - end + 7) / 8) continue;
          const stripe = Math.sin((a - c) / w * 9) * 0.35;
          const v = (1 - d) * 3.6 + 1.4 - (ly - 27) / 26 + stripe + (bay - 0.5) * 0.8;
          back(x, y, rayC[clamp(Math.floor(v), 0, 5)]);
        }
      }
    }
    const white = hex("#ffffff");
    for (let k = 0; k < 9; k++) {
      const p = (f / N + k / 9) % 1;
      const r = rays[k % 5];
      const y = 56 - p * 25;
      const x = 34 + Math.tan(r[0]) * (y - 14) + Math.sin(k * 3) * 0.8;
      if (x > 9 && x < 59) glint(x, y, k % 3 === 0 && p > 0.25 && p < 0.75 ? 2 : 1, gold.c[7], white);
    }
    const bob = Math.round(Math.sin(ph) * Z);
    const puffs = list => {
      for (const [x, y, r] of list) part(() => ell(x, y, r, r * 0.82, cloud));
    };
    memo("cl", () => {
      puffs([[11, 29, 5.2], [13, 24, 8.2], [27, 25, 6.4], [21, 16.5, 10.2]]);
      part(() => ell(18, 28.5, 13.5, 5, cloud));
      curve([[15, 11], [19, 9.2], [24, 9.4]], cloud.c[17], 2);
      curve([[7, 22], [8.5, 19], [11, 17.6]], cloud.c[16]);
    }, -Math.round(bob * 0.5));
    memo("cr", () => {
      puffs([[57, 30, 5.2], [53, 25, 9.2], [41, 26.5, 6.4], [46, 17.5, 10.2]]);
      part(() => ell(50, 29.5, 12.5, 5, cloud));
      curve([[40, 11.5], [44, 9.8], [49, 10.4]], cloud.c[17], 2);
    }, Math.round(bob * 0.5));
    memo("ct", () => {
      part(() => ell(27, 12, 6.2, 4.2, cloud));
      part(() => ell(41, 12, 6.2, 4.2, cloud));
      part(() => ell(34, 10.2, 9.2, 5.2, cloud));
    });
    const open = Math.sin(ph * 2);
    const star = [[31, 14], [37, 13], [39 + open, 18], [46, 23], [40, 26], [41 + open, 31], [34, 29], [27 - open, 32], [28, 25], [22, 22], [29 - open, 19]];
    for (let y = Math.round(10 * Z); y < 36 * Z; y++) {
      for (let x = Math.round(17 * Z); x < 51 * Z; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (!c) continue;
        const dx = (x / Z - 34) / 17, dy = (y / Z - 22) / 13, d = dx * dx + dy * dy;
        if (d < 1) fb[i] = mix(c, gold.c[2], Math.floor((1 - d) * 4 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 5);
      }
    }
    part(() => poly(star, (v, lx, ly, x, y) => tone(gold, 0.92 - Math.hypot(lx - 34, ly - 22) / 22, x, y, lx, ly)));
    ell(34, 22, 6.2 + open * 0.6, 5.2, (v, lx, ly, x, y) => tone(gold, 1.16 - Math.hypot(lx - 34, ly - 22) / 12, x, y, lx, ly));
    ell(33, 21, 2.6, 2.2, white);
    glint(34, 19, f % 24 < 12 ? 7 : 5, gold.c[9], white);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return crepuscular_rays_hi;
},
function(){
const tomahawk_hi = (() => {
  // 投げ斧トマホーク　12fps
  const SIZE = 164, Z = SIZE / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(SIZE * SIZE);
  const tops = [];
  const bg = new Uint32Array(SIZE * SIZE);
  let hasBg = false;
  const cache = {};

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0; g = g < 0 ? 0 : g > 255 ? 255 : g | 0; b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const NZ = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NZ[i] = (s >>> 16) / 65535; }
  function rnd(x, y) { return NZ[((x & 63) << 6) | (y & 63)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(xi, yi), b = rnd(xi + 1, yi), c = rnd(xi, yi + 1), d = rnd(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

  // 色の並び（暗→明）を n 段に補間した素材。tex(lx,ly) は明るさの増減
  function R(list, tex, n) {
    const a = list.split(" ").map(s => hex("#" + s)), N2 = n || Math.max(8, a.length * 2);
    const c = new Uint32Array(N2);
    for (let i = 0; i < N2; i++) {
      const t = i / (N2 - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(t));
      c[i] = a.length === 1 ? a[0] : mix(a[k], a[k + 1], t - k);
    }
    return { c, tex: tex || null };
  }
  // 質感
  const T = {
    grain: (x, y) => (Math.sin(y * 3.1 + vn(x * 0.25, y * 0.6) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 1.7, y * 4) - 0.5) * 0.12,
    vgrain: (x, y) => (Math.sin(x * 3.1 + vn(x * 0.6, y * 0.25) * 7) > 0.55 ? -0.13 : 0) + (vn(x * 4, y * 1.7) - 0.5) * 0.12,
    stone: (x, y) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.3 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.22,
    cloth: (x, y) => ((Math.floor(x * Z) + Math.floor(y * Z)) % 3 === 0 ? -0.07 : 0.02) + (vn(x * 0.7, y * 0.7) - 0.5) * 0.1,
    soft: (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.12,
    speck: (x, y) => { const v = vn(x * 2.3, y * 2.3); return v > 0.72 ? 0.2 : v < 0.26 ? -0.18 : 0; },
    metal: (x, y) => (Math.sin((x + y * 0.6) * 0.9) > 0.8 ? 0.14 : 0) + (vn(x * 0.4, y * 3.5) - 0.5) * 0.1,
    skin: (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.07
  };

  function newLayer() { return { d: new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = SIZE; L.y0 = SIZE; L.x1 = -1; L.y1 = -1;
  }
  const base = { d: fb, x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 };
  const pool = [];
  let cur = base, depth = 0;

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function tone(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, lx, ly, x, y);
    const n = m.c.length;
    if (m.tex) v += m.tex(lx, ly);
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] * 0.7);
    return m.c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function lit(nx, ny, nz) { return (-0.42 * nx - 0.52 * ny + 0.7 * nz) * 0.74 + 0.2; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(SIZE - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(SIZE - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円（球の陰影）。rot は回転角
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), r = rot ? Math.max(rx, ry) : 0;
    const ex = r || rx, ey = r || ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d >= 1) return 0;
      const nx = dx / Math.max(rx, ry) * (rx < ry ? ry / rx : 1), ny = dy / Math.max(rx, ry) * (ry < rx ? rx / ry : 1);
      return tone(m, lit(rot ? u * ca - v * sa : nx, rot ? u * sa + v * ca : ny, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 多角形。bv>0 なら縁を面取りして立体にする
  function poly(p, m, bv, flat) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a + 0.001, h = f - b + 0.001;
    area(a, b, e, f, (lx, ly, x, y) => {
      if (!inPoly(p, lx, ly)) return 0;
      let v = flat !== undefined ? flat : 0.86 - (lx - a) / w * 0.34 - (ly - b) / h * 0.4;
      if (bv) {
        let best = 1e9, bx = 0, by = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
          const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const ox = x0 + dx * t - lx, oy = y0 + dy * t - ly, d = ox * ox + oy * oy;
          if (d < best) { best = d; bx = ox; by = oy; }
        }
        best = Math.sqrt(best);
        if (best < bv && best > 0) v += (-(bx / best) * 0.55 - (by / best) * 0.7) * 0.38 * (1 - best / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱。bv は縁の丸み幅
  function box(x0, y0, x1, y1, r, m, bv, flat) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    bv = bv === undefined ? 1.5 : bv;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const px = lx - mx, py = ly - my, qx = Math.abs(px) - hw, qy = Math.abs(py) - hh;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d >= 0) return 0;
      let v = flat !== undefined ? flat : 0.78 - (lx - x0) / (x1 - x0) * 0.26 - (ly - y0) / (y1 - y0) * 0.3;
      if (-d < bv) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        v += (-nx * 0.55 - ny * 0.7) * 0.4 * (1 + d / bv * 0.5);
      }
      return tone(m, v, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const Rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - x0 - t * dx, oy = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d >= 1) return 0;
      return tone(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y, lx, ly);
    });
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function path(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 細線。w は画素数
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    w = w || 1;
    const o = w >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n) - o, y = Math.round(ay + (by - ay) * i / n) - o;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w) {
    w = w || 1;
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, c);
  }
  // 輪郭線を付けず最前面に描く光
  function glint(x, y, r, c1, c2) { tops.push([Math.round(x * Z), Math.round(y * Z), r, c1, c2 === undefined ? c1 : c2]); }

  function composite(L, dx, dy, edge) {
    const s = L.d, d = cur.d;
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const i = sy * SIZE + sx, j = y * SIZE + x, c = s[i];
        if (c) set(x, y, c);
        else if (edge && d[j]) {
          const n = s[i - 1] || s[i + 1] || s[i - SIZE] || s[i + SIZE];
          if (n) d[j] = ink(n, 0.22);
        }
      }
    }
  }
  // 部品：下の絵との境目に輪郭線が入る
  function part(fn) {
    const L = pool[depth] || (pool[depth] = newLayer()), under = cur;
    depth++; cur = L; fn(); cur = under; depth--;
    composite(L, 0, 0, true);
    wipe(L);
  }
  // 一度だけ描いて使い回す部品。dx, dy は画素
  function memo(key, fn, dx, dy, flat) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    composite(L, dx || 0, dy || 0, !flat);
  }
  // 一度だけ描いた部品を回転させて重ねる。(cx,cy) が支点、(tx,ty) は移動量（設計座標）
  function spin(key, fn, a, cx, cy, tx, ty) {
    let L = cache[key];
    if (!L) {
      L = cache[key] = newLayer();
      const under = cur; cur = L; fn(); cur = under;
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = cx * Z, py = cy * Z, ox = (tx || 0) * Z, oy = (ty || 0) * Z;
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
        const rx = px + ox + u * ca - v * sa, ry = py + oy + u * sa + v * ca;
        x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
          const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
          if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
          const c = L.d[sy * SIZE + sx];
          if (c) set(x, y, c);
        }
      }
    });
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) data[y * SIZE + x] = c; }
  // 輪郭を付けない背面の画素（画素座標）
  function back(x, y, c) { if (x > 0 && y > 0 && x < SIZE - 1 && y < SIZE - 1) { bg[y * SIZE + x] = c; hasBg = true; } }
  function mist(x, y, c, w) {
    const px = Math.round(x * Z - w / 2), py = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) back(px + i, py + j, c);
  }
  function begin() { fb.fill(0); tops.length = 0; if (hasBg) { bg.fill(0); hasBg = false; } cur = base; depth = 0; }
  function end() {
    data.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1, i = y * SIZE + 1; x < SIZE - 1; x++, i++) {
        const c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) data[i] = ink(n, 0.18);
      }
    }
    if (hasBg) for (let i = 0; i < SIZE * SIZE; i++) if (bg[i] && !data[i]) data[i] = bg[i];
    for (const [x, y, r, c1, c2] of tops) {
      put(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const wood = R("3e1e14 5a2f1c 8a4c27 b97637 e0a65a f4c884", T.vgrain, 14);
  const iron = R("252a3c 3c4256 69728c 9ea9c2 d5deee ffffff", T.metal, 16);
  const edge = R("69728c 9ea9c2 d5deee f4f8ff ffffff", T.metal, 12);
  const leather = R("2e140e 4a2414 6e3a1e 8a4c27 a86434", T.cloth, 10);
  const red = R("6a1020 a4222a e0483a ff8a6a", T.cloth, 10), teal = R("14505a 2a8c8a 55c2b4 a4ece0", null, 10);
  const cream = hex("#f4ead2"), gold = hex("#ffe28a"), white = hex("#ffffff");

  function axe() {
    part(() => {
      cap(34, 14, 34, 55, 2.5, 2.9, wood);
      cap(34, 55.5, 35, 57, 3.1, 3.1, wood);
    });
    curve([[33.2, 19], [33, 30], [33.4, 40]], wood.c[11]);
    part(() => poly([[32, 16], [24, 19], [32, 23.5]], iron, 1.4));
    part(() => poly([[35, 15], [41, 16], [46, 10], [50, 16], [50, 23], [46, 29], [41, 23], [35, 23]], iron, 1.6));
    poly([[46, 10.6], [49.6, 16], [49.6, 23], [46, 28.6], [44, 25], [46.6, 21], [46.6, 17], [44, 14]], edge, 0.8);
    curve([[46.4, 11], [49.6, 16.2], [49.6, 23], [46.2, 28.2]], white);
    curve([[37, 17.5], [42, 18], [45, 15]], iron.c[5]);
    curve([[37, 21], [42, 21], [45, 24.5]], iron.c[12]);
    part(() => cap(32.4, 19, 38, 19, 3.2, 3.2, iron));
    part(() => ell(35, 19, 1.5, 1.5, R("8a5a10 c8922c ffe28a fff8d8")));
    part(() => cap(34, 45.5, 34, 53, 3.3, 3.3, leather));
    for (let k = 0; k < 4; k++) {
      line(31.4, 46.6 + k * 2, 36.6, 45.2 + k * 2, leather.c[8], 2);
      line(31.4, 47.6 + k * 2, 36.6, 46.2 + k * 2, leather.c[0]);
    }
    part(() => cap(32, 25, 36, 25, 1.9, 1.9, red));
    line(32, 24.4, 36, 24.4, red.c[8]);
  }

  function scene(f) {
    let ang = 0.62, cx = 33, cy = 34;
    if (f < 16) {
      ang += Math.sin(f * TAU / 16) * 0.09;
      cy += Math.sin(f * TAU / 16);
    } else {
      const u = (f - 16) / 32;
      const e = u * u * (3 - 2 * u);
      ang += e * TAU * 3;
      cx += Math.sin(u * TAU) * 3;
      cy -= Math.sin(u * Math.PI) * 3;
      if (u > 0.12 && u < 0.9) {
        for (let k = 0; k < 70; k++) {
          const a = ang - 0.5 - k * 0.022;
          if (k % 20 > 15) continue;
          const c = k < 24 ? hex("#9ea9c2") : k < 48 ? hex("#b9c4da") : hex("#d5deee");
          const w = k < 30 ? 2 : 1;
          const put2 = (x, y, col, s) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) back(Math.round(x * Z) + i, Math.round(y * Z) + j, col); };
          put2(cx + Math.sin(a) * 21, cy - Math.cos(a) * 21, c, w);
          put2(cx - Math.sin(a) * 17, cy + Math.cos(a) * 17, c, w);
          if (k < 34) put2(cx + Math.sin(a) * 17.5, cy - Math.cos(a) * 17.5, hex("#d5deee"), 1);
        }
      }
    }
    spin("axe", axe, ang, 34, 34, cx - 34, cy - 34);
    const co = Math.cos(ang), si = Math.sin(ang);
    const P = (x, y) => [cx + (x * co - y * si) * 0.88, cy + (x * si + y * co) * 0.88];
    const base = P(-2.3, -9);
    const sw = f < 16 ? Math.sin(f * TAU / 16) * 2 : -Math.sin((f - 16) / 32 * TAU * 2) * 4;
    for (const [off, len, m] of [[-6, 13, teal], [-1, 16, red]]) {
      const ex = base[0] + off + sw, ey = base[1] + len;
      const mx = base[0] + off * 0.5, my = base[1] + 5;
      line(base[0], base[1], mx, my, leather.c[2], 2);
      const spine = bez([mx, my], [(mx + ex) / 2 - 1.4, (my + ey) / 2], [ex, ey], 10);
      part(() => {
        for (let i = 0; i < 10; i++) {
          const r0 = 0.7 + Math.sin(i / 10 * Math.PI) * 2.1, r1 = 0.7 + Math.sin((i + 1) / 10 * Math.PI) * 2.1;
          cap(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], r0, r1, m);
        }
      });
      for (let i = 2; i < 9; i += 2) {
        const q = spine[i], w = Math.sin(i / 10 * Math.PI) * 2;
        line(q[0], q[1], q[0] - w, q[1] + 1.1, m.c[1]);
        line(q[0], q[1], q[0] + w, q[1] + 0.9, m.c[8]);
      }
      curve(spine, cream);
      dot(mx, my, gold, 3);
    }
    if (f >= 3 && f < 11) {
      const q = P(14, -16);
      glint(q[0], q[1], f < 5 || f > 8 ? 3 : 7, gold, white);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    end();
    return canvas;
  };
})();
return tomahawk_hi;
}
]);
