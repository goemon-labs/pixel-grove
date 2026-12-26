window.pixelBatch("5151-hi",[
function(){
const carved_bear_hi = (() => {
  // 鮭をくわえた木彫り熊　12fps・48コマ
  const S = 70, N = 48, OX = 1, OY = 2;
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

  const WOOD = M(["#1f110f", "#35201a", "#4c2e22", "#6a4330", "#8c5d3e", "#b58055"], "woodv", 0.02);
  const FAR = M(["#1f110f", "#35201a", "#4c2e22"], "woodv", -0.08);
  const BASE = M(["#6f4224", "#8a572f", "#a96f3c", "#c99254", "#e3b476"], "wood");
  // 鑿跡: 細い溝と受けの明かり
  function chisel(list) {
    for (const [x, y, l] of list) {
      line(x + 0.3, y + 0.8, x + l, y - 1, "#2b1814", 0.6);
      line(x, y, x + l - 0.4, y - 1.8, "#a9754d", 0.55);
      dot(x + 0.6, y - 0.4, 0.35, "#d29f6c");
    }
  }
  const back = layer(() => {
    part(() => {
      poly([9, 54.5, 60, 54.5, 63, 58, 6, 58], M(["#8a572f", "#c99254", "#e8bd80"], "wood", 0.04, 1));
      box(6, 58, 58, 4, BASE);
      for (let x = 10; x < 62; x += 7) line(x, 58.4, x + 2.5, 61, "#5a3318", 0.45);
    });
    part(() => { seg(27, 40, 25, 54, 4, FAR, 3.4); seg(48, 40, 46, 54, 4, FAR, 3.4); });
    part(() => { ell(40, 34, 22, 15, WOOD); ell(31, 30, 13, 13, WOOD); });
    part(() => { seg(33, 39, 34, 52, 5.8, WOOD, 4.2); ell(32, 53, 6.5, 3, WOOD); });
    part(() => { ell(52, 39, 9, 9, WOOD); seg(54, 41, 55, 52, 5.2, WOOD, 4); ell(53, 53, 6.5, 3, WOOD); });
    for (const x of [28, 31, 34, 50, 53, 56]) { line(x, 53, x - 0.6, 55.2, "#24130f", 0.6); dot(x - 0.8, 55, 0.55, "#e8c69a"); }
    part(() => ell(61, 31, 2.5, 3, WOOD));
    part(() => ell(26, 17, 4, 4.5, WOOD));
    part(() => { ell(20, 27, 11, 10, WOOD); seg(17, 30, 9, 34, 4.8, WOOD, 3.8); });
    part(() => { ell(19, 18, 3.6, 4.1, WOOD); ell(19.2, 18.4, 1.8, 2.3, M(["#24130f", "#4c2e22", "#6a4330"], "soft", -0.15)); });
    // 目と鼻
    ell(16, 25.8, 1.3, 1.4, () => hex("#0d0708")); dot(15.6, 25.3, 0.45, "#ffffff");
    line(14, 23.6, 18, 23.8, "#2b1814", 0.8);
    ell(6, 31.5, 2, 1.5, M(["#0d0708", "#24130f", "#6a4a48"], "soft")); dot(5.2, 30.9, 0.4, "#b59a92");
    chisel([[36, 27, 4], [44, 25, 4], [52, 28, 3], [40, 34, 5], [48, 34, 3], [30, 34, 3], [56, 35, 3], [35, 41, 4], [44, 42, 4], [23, 23, 3], [26, 29, 3], [31, 46, 2], [54, 46, 3], [39, 22, 4], [49, 22, 3], [55, 41, 3], [40, 47, 4], [33, 24, 2], [58, 30, 2], [32, 48, 2], [52, 34, 2]]);
  });
  // 鮭（尾は flap で振る）
  function salmon(flap) {
    return memo("s" + flap, () => {
      const FIN = M(["#8a3a3c", "#d9776a", "#f4a896"], "soft");
      part(() => {
        poly([23, 37, 29.5, 33 + flap, 27, 39, 30.5, 45 + flap, 22, 41], M(["#8a3a3c", "#d9776a", "#f4a896"], "soft", 0, 1));
        for (const k of [-2, 0, 2]) line(24, 39, 28.5, 39 + k * 2 + flap * 0.8, "#a44c48", 0.4);
        ell(17, 45.5, 3.5, 1.8, FIN);
        ell(14, 39.5, 11, 5.6, (nx, ny, d, lx, ly, x, y) => {
          const v = lt(nx * 0.6, ny, Math.sqrt(1 - d)) + 0.04;
          const col = ny < -0.35 ? ["#2c3c54", "#546b83", "#8aa4ba"] : ny < 0.1 ? ["#647c92", "#9fb6c4", "#dceaf0"] : ny < 0.5 ? ["#a85a52", "#f09a86", "#ffc4b0"] : ["#c8907c", "#ffd3bd", "#fff0e4"];
          const m = salmonTone[col[1]] || (salmonTone[col[1]] = M(col, "flat"));
          const sc = ny > -0.5 && lx > 10 && lx < 23 && ((Math.floor(lx * 1.1) + Math.floor(ly * 1.3)) & 1) ? -0.08 : 0;
          return sh(m, v + sc, lx, ly, x, y);
        });
      });
      for (const [x, y] of [[12, 36], [15, 35.6], [18, 36.2], [21, 37.4], [13.5, 37.6], [17, 37.8]]) dot(x, y, 0.5, "#26364c");
      line(9.5, 35.5, 9, 43, "#4a5a70", 0.6); line(10.4, 36, 10, 42.5, "#d8e8f0", 0.4);
      ell(6.6, 37.5, 1.4, 1.4, () => hex("#0d0708")); dot(6.3, 37.1, 0.45, "#ffffff");
      line(3.6, 40.3, 8.6, 40, "#7d3f45", 0.7);
      line(11, 39.6, 22, 39.4, "#f8c8b8", 0.4);
    });
  }
  const salmonTone = {};
  const jaw = layer(() => {
    part(() => seg(18, 30.5, 9.5, 33, 2.4, WOOD, 1.8));
    ell(6, 31.5, 2, 1.5, M(["#0d0708", "#24130f", "#6a4a48"], "soft")); dot(5.2, 30.9, 0.4, "#b59a92");
    for (const x of [12, 16]) poly([x - 1, 34, x + 1, 34, x, 36.2], M(["#c8b490", "#fff4e0", "#ffffff"], "flat"));
  });

  function scene(f) {
    const flap = Math.round(2 * Math.sin(f * TAU / N * 4));
    draw(back);
    draw(salmon(flap));
    draw(jaw);
    // 背を流れる艶
    sheen(8, 13, 63, 34, 26 + f * 60 / N, 3.2, 0.55);
    if (f < 12) spark(47, 14, f < 4 || f > 7 ? 1.4 : 2.6, "#ffe2a8");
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
return carved_bear_hi;
},
function(){
const balafon_hi = (() => {
  // 木の音板バラフォン　12fps・48コマ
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

  const BAMBOO = M(["#6e5222", "#a07a2c", "#cda443", "#eccf74"], "soft");
  const BAR = M(["#5d2a1c", "#8c4327", "#b8622f", "#dc8a45", "#f4b566"], "woodv", 0.05);
  const HOTBAR = M(["#c47030", "#f4b566", "#ffe3a0", "#fff6d0"], "woodv", 0.12);
  const GOURD = M(["#7a3512", "#a95418", "#d57d22", "#f2a93a", "#ffd673"], "soft");
  const STICK = M(["#9a6a34", "#d9a760", "#f3cf8c"], "wood");
  const HEAD = M(["#7d1f28", "#c43a3a", "#ef6a50", "#ffb08a"], "cloth");
  const barX = (i) => 7 + i * 8, barY = (i) => 25 + i;
  function node(x, y, r) { line(x - r, y, x + r, y, "#6e5222", 0.6); line(x - r, y + 0.7, x + r, y + 0.7, "#f8e4a0", 0.4); }
  const legs = layer(() => {
    part(() => { seg(6, 32, 8, 60, 2.2, BAMBOO); seg(62, 36, 60, 60, 2.2, BAMBOO); });
    node(6.6, 40, 2); node(7.3, 50, 2); node(61.4, 44, 2); node(60.6, 52, 2);
    part(() => seg(8, 56, 60, 56, 1.6, BAMBOO));
    for (const x of [24, 42]) line(x, 54.6, x, 57.4, "#6e5222", 0.6);
  });
  const gourds = [], bars = [], hot = [];
  for (let i = 0; i < 7; i++) {
    const r = 5.6 - i * 0.35, x = barX(i) + 2, y = 41 + i * 0.7;
    gourds.push(layer(() => {
      seg(x, y - 6, x, y - 1, 1.7, M(["#5a2a10", "#8a4a1c", "#c07830"], "soft"));
      ell(x, y + r - 2, r, r + 1.2, GOURD);
      for (const k of [-0.5, 0.35]) curve([x + k * 2, y - 1.6, x + k * r * 1.3, y + r - 2, x + k * 3, y + 2 * r - 1.4], 0.22, hex("#b86a20"));
      line(x - 1.6, y - 1.6, x + 1.6, y - 1.6, "#f4d488", 0.8);
      dot(x - r * 0.4, y + r - 2.6, 0.7, "#fff4c0");
    }));
    const h = 17 - i, bx = barX(i), by = barY(i);
    const mk = (m) => layer(() => {
      box(bx, by, 6, h, m);
      box(bx, by + h - 2, 6, 2, M(["#4a1c12", "#8c4327", "#b8622f"], "wood"));
      line(bx + 0.4, by + 0.4, bx + 0.4, by + h - 3, "#f8c478", 0.5);
      for (const yy of [by + 2.2, by + h - 3.8]) {
        dot(bx + 2.5, yy, 0.9, "#3a1a14");
        line(bx - 0.2, yy, bx + 5.2, yy, "#e8d4a0", 0.35);
      }
    });
    bars.push(mk(BAR));
    hot.push(mk(HOTBAR));
  }
  const frame = layer(() => {
    part(() => seg(4, 28, 64, 34, 2.1, BAMBOO));
    for (const x of [14, 30, 46]) { const y = 28 + (x - 4) * 0.1; line(x, y - 2, x + 0.4, y + 2, "#6e5222", 0.6); line(x + 0.8, y - 2, x + 1.2, y + 2, "#f8e4a0", 0.4); }
    dot(4.6, 28.2, 1, "#6e5222"); dot(63.6, 34, 1, "#6e5222");
  });
  const mallets = {};
  function mallet(side) {
    return mallets[side] || (mallets[side] = layer(() => {
      part(() => seg(34 + side * 8, 30 - 12, 34, 30, 1, STICK));
      part(() => {
        ell(34, 30, 3.3, 3.3, HEAD);
        curve([31.4, 29, 34, 30.6, 36.6, 29], 0.25, hex("#8a2430"));
        curve([32, 27.8, 34.4, 29, 36, 27.6], 0.22, hex("#ffc8a0"));
      });
    }));
  }
  const hits = [0, 4, 2, 5, 1, 6, 3, 5];

  function scene(f) {
    const beat = (f / 6) | 0, step = f % 6;
    const hit = hits[beat % 8];
    draw(legs);
    for (let i = 0; i < 7; i++) {
      const rang = hit === i && step < 5;
      const s = rang ? [1, -1, 0.7, -0.5, 0][step] : 0;
      const r = 5.6 - i * 0.35, x = barX(i) + 2, y = 41 + i * 0.7;
      draw(gourds[i], s, 0);
      if (rang) {
        for (const k of [-1, 1]) {
          line(x + k * (r + 1), y + r - 3, x + k * (r + 2), y + r - 2, "#f2a93a", 0.7);
          line(x + k * (r + 1), y + r + 1, x + k * (r + 2), y + r + 1.6, "#f2a93a", 0.7);
        }
        fx(x - 2, y + 2 * r + 3, "#ffd673"); fx(x + 2, y + 2 * r + 3, "#ffd673"); fx(x, y + 2 * r + 4, "#ffd673");
      }
    }
    draw(frame);
    for (let i = 0; i < 7; i++) {
      const down = hit === i && step < 2 ? 1 : 0;
      draw(hit === i && step < 3 ? hot[i] : bars[i], 0, down);
    }
    const lift = [0, 3, 8, 11, 9, 4][step];
    const cur = beat % 2;
    const lh = hits[(cur ? beat + 1 : beat) % 8], rh = hits[(cur ? beat : beat + 1) % 8];
    draw(mallet(-1), barX(lh) + 2 - 34, barY(lh) - 2 - (cur ? 11 - lift * 0.7 : lift) - 30);
    draw(mallet(1), barX(rh) + 3 - 34, barY(rh) - 2 - (cur ? lift : 11 - lift * 0.7) - 30);
    if (step < 3) {
      const x = barX(hit) + 2, y = barY(hit) - 5 - step;
      line(x - 4, y, x - 6, y - 1.6, "#ffc94a", 0.8); line(x + 5, y, x + 7, y - 1.6, "#ffc94a", 0.8);
      spark(x - 3, y + 6, step === 0 ? 2 : 1, "#ffc94a");
    }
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
return balafon_hi;
},
function(){
const nyckelharpa_hi = (() => {
  // 鍵盤擦弦ニッケルハルパ　12fps・48コマ
  const S = 72, N = 48, OX = 2, OY = 3;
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

  const WOOD = M(["#5a2c18", "#8a4a22", "#b86c2e", "#dc9444", "#f5bd6c"], "wood");
  const DARK = M(["#2e1710", "#4e2a1a", "#724226", "#946038"], "wood");
  const KEY = M(["#8a5a30", "#c08a4c", "#eac07a"], "wood");
  const KEYON = M(["#d9a15a", "#ffd995", "#fff0c4"], "soft", 0.1);
  const STRAP = M(["#6d1f2c", "#a93340", "#d8585a"], "leather");
  const at = (t, o) => [10 + t * 0.86 - o * 0.51, 55 - t * 0.51 - o * 0.86];
  const pts = (list) => { const r = []; for (const [t, o] of list) r.push(...at(t, o)); return r; };
  const bar = (t0, o0, t1, o1, r, m) => { const a = at(t0, o0), b = at(t1, o1); seg(a[0], a[1], b[0], b[1], r, m); };
  const ln = (t0, o0, t1, o1, c, w) => { const a = at(t0, o0), b = at(t1, o1); line(a[0], a[1], b[0], b[1], c, w); };
  const strap = layer(() => {
    const a = at(3, 2), b = at(56, 2), list = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      list.push(a[0] + (b[0] - a[0]) * u - Math.sin(u * Math.PI) * 13, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 16);
    }
    curve(list, 1.5, STRAP);
    for (let i = 2; i < list.length - 2; i += 2) dot((list[i] + list[i + 2]) / 2, (list[i + 1] + list[i + 3]) / 2, 0.3, "#f4c8a0");
  });
  const keys = [];
  for (let i = 0; i < 6; i++) {
    const t = 27 + i * 4.4;
    keys.push([0, 2].map((down) => layer(() => {
      bar(t, -4, t, -10 + down, 1.25, down ? KEYON : KEY);
      const e = at(t, -10 + down);
      ell(e[0], e[1], 1.7, 1.7, down ? KEYON : KEY);
    })));
  }
  const body = layer(() => {
    part(() => {
      poly(pts([[0, 4], [3, 10], [11, 11], [16, 6], [20, 6], [25, 9], [30, 7], [31, -6], [24, -10], [18, -6], [14, -6], [9, -11], [2, -10], [-1, -4]]), M(["#5a2c18", "#8a4a22", "#b86c2e", "#dc9444", "#f5bd6c"], "wood", 0.04, 2.4));
    });
    // 縁の象嵌
    const rim = pts([[1.6, 3.6], [4, 8.6], [10.6, 9.4], [16, 4.6], [20, 4.6], [25, 7.4], [29, 5.8], [29.6, -5], [24, -8.4], [18, -4.6], [14, -4.6], [9, -9.4], [2.8, -8.6], [0.8, -4], [1.6, 3.6]]);
    for (let i = 0; i < rim.length - 2; i += 2) line(rim[i], rim[i + 1], rim[i + 2], rim[i + 3], "#7a3a1c", 0.45);
    part(() => bar(27, 0, 54, 0, 4, DARK));
    part(() => bar(27, -2.5, 50, -2.5, 1.8, WOOD));
    for (let t = 29; t < 50; t += 4.4) ln(t, -4, t, -1, "#2e1710", 0.5);
    part(() => {
      const c = at(60, 1);
      bar(53, 0, 58, 0, 2.6, WOOD);
      ell(c[0], c[1], 4.6, 4.6, WOOD);
    });
    const c = at(60, 1), spiral = [];
    for (let i = 0; i <= 24; i++) { const a = i * 0.45, r = 3.4 - i * 0.13; spiral.push(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); }
    curve(spiral, 0.32, hex("#4e2a1a"));
    part(() => { bar(54, 4, 54, 8.4, 1.3, DARK); bar(50, -4, 50, -8, 1.3, DARK); const p = at(54, 9), q = at(50, -8.8); ell(p[0], p[1], 1.9, 1.9, DARK); ell(q[0], q[1], 1.9, 1.9, DARK); });
    for (const o of [3, 0.8, -1.2]) { ln(5, o, 54, o, "#f4ead2", 0.4); ln(5, o - 0.45, 30, o - 0.45, "#7a4a24", 0.28); }
    part(() => bar(6, -5, 6, 6, 1.3, DARK));
    for (const o of [3, 0.8, -1.2]) { const p = at(6, o); dot(p[0], p[1], 0.55, "#f8dca4"); }
    // 響孔と駒
    for (const o of [6, -7]) {
      ln(12, o, 17, o - 0.5, "#2e1710", 1.1);
      const p = at(12, o), q = at(17, o - 0.5);
      dot(p[0], p[1], 0.85, "#2e1710"); dot(q[0], q[1], 0.85, "#2e1710");
    }
    part(() => bar(14, -3, 14, 5, 0.9, M(["#c89858", "#f8dca4", "#fff4d8"], "wood")));
  });
  const bow = layer(() => {
    const bx0 = 12, by0 = 30, bx1 = 28, by1 = 55, mx = (bx0 + bx1) / 2 + 2, my = (by0 + by1) / 2 - 1;
    part(() => seg(bx0 - 3, by0 + 2, bx1 - 3, by1 + 2, 0.65, M(["#d8c8a8", "#fff6e0", "#ffffff"], "flat")));
    part(() => { seg(bx0, by0, mx, my, 1.1, DARK); seg(mx, my, bx1, by1, 1.1, DARK); seg(bx0, by0, bx0 - 3, by0 + 2, 1, DARK); });
    part(() => box(bx1 - 4, by1 - 1, 4, 4, WOOD));
    dot(bx1 - 2.5, by1 + 0.6, 0.8, "#f4ead2");
  });
  const notes = ["#3f8fd6", "#e0558a", "#e8a21e"].map((c) => layer(() => {
    const m = M(c, "flat", 0.05);
    ell(21, 25.4, 2, 1.6, m);
    seg(22.5, 25, 22.5, 20, 0.55, m);
    curve([22.5, 20, 25, 21.4, 25, 23.6], 0.65, m, 0.35);
    dot(20.4, 24.8, 0.45, "#ffffff");
  }));

  function scene(f) {
    const ph = f * TAU / N;
    draw(strap);
    for (let i = 0; i < 6; i++) draw(keys[i][((f / 4) | 0) % 6 === (i * 5) % 6 ? 1 : 0]);
    draw(body);
    const slide = 7 * Math.sin(ph * 4);
    draw(bow, slide * 0.55, slide * 0.75);
    sheen(4, 36, 36, 62, 44 + f * 40 / N, 2.2, 0.35);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % N) / N;
      const x = 24 - u * 17 + Math.sin(u * 7) * 2, y = 27 - u * 20;
      if (u < 0.85) draw(notes[i], x + 2 - 22, y + 2.5 - 23);
    }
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
return nyckelharpa_hi;
},
function(){
const kagura_suzu_hi = (() => {
  // 神楽鈴　12fps・36コマ
  const S = 72, N = 36, OX = 2, OY = 2;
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

  const GOLD = M(["#5a3608", "#7a4a0c", "#b87614", "#e8aa26", "#ffd54a", "#fff2a8"], "soft", 0.03);
  const RGOLD = M(["#7a4a0c", "#b87614", "#e8aa26", "#ffd54a"], "metal", -0.02);
  const RIB = [["#2c6a3a", "#48a050", "#8ad06a"], ["#a8780c", "#e8b420", "#ffe268"], ["#9a1c2c", "#dc3440", "#ff7a6a"], ["#8d93ab", "#e4e6f0", "#ffffff"], ["#43247a", "#7446b4", "#a87ee0"]].map((c) => M(c, "cloth"));
  const WOOD = M(["#6a2a18", "#a8482a", "#d8744a"], "woodv");
  const handle = layer(() => {
    part(() => seg(34, 40, 34, 8, 2.3, WOOD));
    for (let y = 40; y < 41; y++) {
      part(() => box(30, 36, 9, 4, GOLD));
      line(30, 37.4, 38, 37.4, "#7a4a0c", 0.4);
      for (let x = 31; x < 38; x += 2) dot(x, 38.4, 0.45, "#fff2a8");
    }
  });
  const knob = layer(() => { ell(34, 7, 3.1, 3.1, GOLD); line(31.6, 9.2, 36.4, 9.2, "#7a4a0c", 0.6); });
  const TIERS = [[14, 8, 4], [23, 12, 5], [32, 16, 7]];
  const rings = TIERS.map(([y, rx]) => layer(() => {
    area(34 - rx, y - 4, 34 + rx, y + 4, (lx, ly, x, yy) => {
      const nx = (lx - 34) / rx, ny = (ly - y) / 3.6, d = nx * nx + ny * ny;
      return d <= 1 && d > 0.56 ? sh(RGOLD, 0.62 - nx * 0.2 - ny * 0.2, lx, ly, x, yy) : 0;
    });
  }));
  const bell = layer(() => {
    ell(34, 30, 3.2, 3.4, GOLD);
    line(31.2, 29.8, 36.8, 29.8, "#b87614", 0.4);
    line(31.4, 30.5, 36.6, 30.5, "#fff2a8", 0.35);
    line(32.6, 32, 35.4, 32, "#4a2a08", 0.9);
    dot(32.6, 32, 0.75, "#4a2a08");
    dot(32.8, 28.6, 0.8, "#ffffff");
    dot(34, 26.4, 0.9, "#e8aa26");
  });

  function ribbon(i, f, shake) {
    const ph = f * TAU / N, mid = [], L = [], R = [];
    for (let k = 0; k <= 12; k++) {
      const y = 38 + k * 2, u = k / 12;
      const x = 34 + (i - 2) * (2.5 + u * 10) + Math.sin(ph * 3 - u * 4 + i) * 3 * u + shake * (0.6 - u);
      const w = 2.5 + u * 2.3;
      mid.push(x, y);
      L.push([x - w / 2 - 0.3, y]);
      R.push([x + w / 2 + 0.6, y]);
    }
    const p = [];
    for (const q of L) p.push(q[0], q[1]);
    p.push(mid[24], 60.5);
    for (let k = R.length - 1; k >= 0; k--) p.push(R[k][0], R[k][1]);
    part(() => {
      poly(p, (lx, ly, x, y) => {
        const u = (ly - 38) / 24;
        const fold = Math.sin(u * 8 - ph * 3 + i * 2);
        const k = cl(Math.floor((ly - 38) / 2), 0, 11);
        const t = (ly - 38) / 2 - k;
        const cx = mid[k * 2] + (mid[k * 2 + 2] - mid[k * 2]) * t;
        const across = (lx - cx) / (2.5 + u * 2.3);
        return sh(RIB[i], 0.56 + fold * 0.26 - across * 0.3 - (u < 0.08 ? 0.2 : 0), lx, ly, x, y);
      });
      curve(mid.slice(8), 0.18, mix(RIB[i].r[14], SHINE, 0.2));
    });
  }

  function scene(f) {
    const ph = f * TAU / N;
    const shake = 3 * Math.sin(ph * 3) * (f < 24 ? 1 : 0.35);
    for (const i of [0, 4, 1, 3, 2]) ribbon(i, f, shake);
    draw(handle, shake * 0.6, 0);
    draw(knob, shake, 0);
    TIERS.forEach(([y, rx, n], t) => {
      const ox = shake * (1 - t * 0.2);
      draw(rings[t], ox, 0);
      for (let k = 0; k < n; k++) {
        const bx = 34 + ox - rx + k * (2 * rx / (n - 1));
        const jig = f < 24 ? ((f + k + t) % 4 < 2 ? 0 : 0.8) : 0;
        const by = y + 2.5 + Math.sin(k / (n - 1) * Math.PI) * 2.5 + jig;
        draw(bell, bx - 34, by - 30);
      }
    });
    const spots = [[18, 36], [50, 20], [22, 14], [52, 35], [44, 9], [15, 24]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 6) % 36;
      if (t < 9) spark(spots[k][0] + shake, spots[k][1], t < 3 || t > 5 ? 1.4 : 3.2, "#ffd54a");
    }
    if (f < 24 && f % 8 < 4) {
      for (const s of [-1, 1]) { line(34 + s * 22, 22, 34 + s * 25.5, 20, "#e8aa26", 0.9); line(34 + s * 23, 28, 34 + s * 27, 28, "#e8aa26", 0.9); }
    }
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
return kagura_suzu_hi;
},
function(){
const cuica_hi = (() => {
  // 鳴き太鼓クイーカ　12fps・36コマ
  const S = 74, N = 36, OX = 3, OY = 4;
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

  const STEEL = ["#4a5470", "#6f7d9c", "#9aa9c4", "#c6d4e8", "#f2f8ff"];
  const CHROME = M(STEEL, "metal");
  const SKIN = M(["#a8784c", "#cda06c", "#e9c590", "#fbe2b4"], "leather", 0.04);
  const INNER = M(["#1e1428", "#3a2c40", "#5c4660"], "soft");
  const BRASS = M(["#8a5a14", "#c89030", "#e8b84a", "#fff0a0"], "metal");
  const STICK = M(["#8a5a22", "#d8a04c", "#ffd88a"], "wood");
  const GLOVE = M(["#98a4c4", "#c8d2ea", "#eef2fc", "#ffffff"], "cloth", 0.05);
  const SLEEVE = M(["#1f4a80", "#2f70b4", "#58a0dc"], "cloth");
  const HAND = M(["#c07850", "#eaa878", "#ffd0a4"], "soft");
  const srmp = ramp(STEEL);
  function shellTone(lx, ly, x, y) {
    const u = (ly - 15) / 38;
    const stops = [0.42, 0.78, 1.0, 0.82, 0.62, 0.52, 0.4, 0.22, 0.4, 0.62, 0.2];
    const k = cl(u * 10, 0, 9.999), i = k | 0;
    let v = stops[i] + (stops[i + 1] - stops[i]) * (k - i);
    v += (vn(lx * 0.15, ly * 2.5) - 0.5) * 0.14;
    return pick(srmp, v - (lx - 34) * 0.004, x, y);
  }
  const head = layer(() => ell(47, 34, 10, 19, SKIN));
  const shell = layer(() => {
    part(() => {
      poly([25, 15, 47, 15, 47, 53, 25, 53], shellTone);
      ell(25, 34, 12, 19, (nx, ny, d, lx, ly, x, y) => shellTone(lx, ly, x, y));
    });
    for (const x of [33, 40]) { line(x, 15.5, x, 52.5, "#59627c", 0.55); line(x + 0.8, 15.5, x + 0.8, 52.5, "#e4eefc", 0.4); }
  });
  const rim = layer(() => {
    area(36, 13, 60, 55, (lx, ly, x, y) => {
      const nx = (lx - 47) / 10.6, ny = (ly - 34) / 19.6, d = nx * nx + ny * ny;
      return d <= 1 && d > 0.62 && lx >= 45 ? sh(CHROME, 0.66 - ny * 0.34 + (d > 0.85 ? -0.14 : 0.12), lx, ly, x, y) : 0;
    });
    for (const [x, y] of [[53, 19], [56.6, 34], [53, 49]]) dot(x, y, 0.8, "#4a5470");
  });
  const lugs = layer(() => {
    for (const [x, y] of [[44, 18], [43, 34], [44, 50]]) {
      part(() => { box(x - 8, y - 1, 9, 3, CHROME); box(x, y - 2, 3, 5, BRASS); });
      dot(x - 6.5, y, 0.6, "#f2f8ff");
    }
  });
  const open = layer(() => {
    part(() => ell(25, 34, 10.4, 17.4, (nx, ny, d, lx, ly, x, y) => {
      if (d > 0.78) return sh(CHROME, 0.66 - ny * 0.3 - nx * 0.18, lx, ly, x, y);
      return sh(INNER, 0.3 + nx * 0.3 + ny * 0.3 + (d > 0.66 ? -0.2 : 0), lx, ly, x, y);
    }));
    ell(27, 34, 6.5, 12.5, (nx, ny, d, lx, ly, x, y) => sh(SKIN, 0.55 + (ny + nx) * 0.2 - (d > 0.8 ? 0.15 : 0), lx, ly, x, y));
  });
  const waves = [];
  for (let w = 0; w < 6; w++) {
    waves.push(layer(() => {
      const u = w / 6, rx = 2 + u * 4, ry = 3 + u * 8;
      area(27 - rx, 34 - ry, 27 + rx, 34 + ry, (lx, ly) => {
        const d = ((lx - 27) / rx) ** 2 + ((ly - 34) / ry) ** 2;
        return d <= 1 && d > 0.66 ? hex("#fff0cc") : 0;
      });
      ell(27, 34, 1.9, 2.6, M(["#3a2414", "#6a4428", "#a87850"], "soft"));
    }));
  }
  const legs = layer(() => { seg(30, 53, 28, 60, 1.6, CHROME); seg(46, 52, 49, 60, 1.6, CHROME); ell(28, 60, 2.2, 1.2, INNER); ell(49, 60, 2.2, 1.2, INNER); });
  const hand = layer(() => {
    const hx = 14, hy = 41;
    part(() => {
      ell(hx, hy, 4.6, 4.1, GLOVE);
      seg(hx - 1, hy + 3, hx - 4, hy + 8, 2.3, GLOVE);
      for (const k of [-1.6, 0.4, 2.4]) line(hx + k, hy - 2.8, hx + k + 1.2, hy + 0.6, "#98a4c4", 0.4);
    });
    part(() => { seg(hx - 4, hy + 11, hx - 5, hy + 14, 3.4, SLEEVE); line(hx - 7.6, hy + 11.8, hx - 0.8, hy + 10.8, "#8ccaf4", 0.7); });
    part(() => ell(hx - 3.5, hy + 8.5, 3.5, 3.2, HAND));
  });

  function scene(f) {
    const ph = f * TAU / N;
    const rub = 4 * Math.sin(ph * 3);
    const shk = Math.abs(rub) < 3 ? (f % 2 ? 0.6 : -0.6) : 0;
    draw(head, shk, 0);
    draw(shell);
    draw(rim, shk, 0);
    draw(lugs);
    draw(open);
    draw(waves[f % 6]);
    const hx = 14 - rub, hy = 41 + rub * 0.55;
    part(() => seg(27, 34, 7, 45 + shk, 1.25, STICK));
    draw(hand, hx - 14, hy - 41);
    draw(legs);
    sheen(14, 14, 45, 53, 34 + f * 48 / N, 2.4, 0.4);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 12) % 36) / 36;
      const bx = 33 + i * 9 + u * 6, by = 13 - u * 6 - (i === 1 ? 1 : 0);
      const c = ["#e0558a", "#2f9ad6", "#e8a21e"][i];
      if (u < 0.8) {
        part(() => {
          const m = M(c, "flat", 0.06), pts = [];
          for (let k = 0; k <= 12; k++) pts.push(bx + k * 0.75, by + Math.sin(k * 0.6 + ph * 3) * 2.5 + 0.5);
          curve(pts, 1.1, m, 0.55);
          ell(bx - 1, by + Math.sin(ph * 3) * 2.5 + 1, 2, 1.8, m);
        });
      }
    }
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
return cuica_hi;
},
function(){
const climbing_monkey_hi = (() => {
  // 紐のぼり猿のおもちゃ　12fps・48コマ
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

  const FUR = M(["#4a2414", "#73391c", "#a0582a", "#c87c3c", "#e8a45c"], "fur", 0.02);
  const FACE = M(["#c08a5c", "#e8b886", "#ffdcae", "#fff0d4"], "soft", 0.06);
  const BAR = M(["#5a3418", "#8a5626", "#bd8040", "#e8b468"], "wood", 0.04);
  const BELL = M(["#8a5a0c", "#c88a14", "#f2bc30", "#ffe474"], "metal", 0.05);
  const RBALL = M(["#8a1c28", "#d8333c", "#ff7a6a"], "soft");
  const BBALL = M(["#1c3f70", "#2f70b4", "#6ab0ee"], "soft");
  const bar = layer(() => {
    part(() => { seg(13, 8, 55, 8, 3, BAR); });
    part(() => { ell(12, 8, 3.6, 4.1, BAR); ell(56, 8, 3.6, 4.1, BAR); });
    for (const x of [30, 38]) { line(x - 1.4, 5.4, x - 0.2, 11, "#e8c888", 0.8); line(x + 0.2, 5.4, x + 1.4, 11, "#8a6434", 0.8); }
  });
  const lx = (y) => 30 - (y - 10) * 0.16, rx = (y) => 38 + (y - 10) * 0.16;
  const ropes = layer(() => {
    for (const sx of [lx, rx]) {
      part(() => area(sx(62) - 3, 11, sx(11) + 8, 62, (x, y, px, py) => {
        if (y < 11 || y > 62) return 0;
        const d = x - (sx(y) + 0.5);
        if (Math.abs(d) > 0.95) return 0;
        const tw = Math.sin((y + d * 1.1) * 2.6);
        return pick(BAR.r, 0.78 + tw * 0.2 - d * 0.14, px, py);
      }));
    }
    for (const [x, m] of [[lx(62), RBALL], [rx(62), BBALL]]) { part(() => ell(x + 0.5, 61, 3.6, 3.6, m)); line(x - 2.6, 61.6, x + 3.6, 61.6, "#fff0c8", 0.4); }
  });
  const bell = layer(() => {
    part(() => {
      ell(49, 15, 4.6, 4.6, BELL);
      seg(45, 17.8, 53, 17.8, 1.2, BELL);
    });
    dot(47, 13, 0.9, "#ffffff");
    line(45.4, 16, 52.6, 16, "#8a5a0c", 0.4);
    dot(49, 20.2, 1, "#4a2a08"); line(49, 20, 49, 21.4, "#4a2a08", 0.6);
    seg(49, 8.5, 49, 10.6, 0.8, BELL);
  });
  const monkeys = {};
  function monkey(cyc, up) {
    const key = cyc + "" + (up ? 1 : 0);
    return monkeys[key] || (monkeys[key] = layer(() => {
      const y = 30;
      part(() => {
        const pts = [37, y + 14];
        for (let i = 1; i <= 14; i++) {
          const a = i * 0.34;
          pts.push(42 + Math.sin(a - 0.9) * (9 - i * 0.3), y + 12 + Math.cos(a - 0.9) * -(6 - i * 0.2) + 6);
        }
        curve(pts, 1.6, FUR, 1.1);
      });
      const limb = (x0, y0, x1, y1) => {
        const mx = (x0 + x1) / 2 + (x1 < 34 ? -4 : 4), my = (y0 + y1) / 2 + 2;
        part(() => { seg(x0, y0, mx, my, 2.8, FUR, 2.4); seg(mx, my, x1, y1, 2.4, FUR, 2.2); });
        part(() => { ell(x1, y1, 3, 2.8, FACE); line(x1 - 2, y1 - 0.4, x1 + 2, y1 - 0.4, "#c08a5c", 0.4); line(x1 - 1.6, y1 + 1, x1 + 1.6, y1 + 1, "#c08a5c", 0.35); });
      };
      const a = cyc ? 0 : 5;
      limb(30, y + 4, lx(y - 8 + a), y - 8 + a);
      limb(38, y + 4, rx(y - 3 - a), y - 3 - a);
      limb(31, y + 12, lx(y + 16 - a), y + 16 - a);
      limb(37, y + 12, rx(y + 11 + a), y + 11 + a);
      part(() => ell(34, y + 8, 7, 8.6, FUR));
      ell(34, y + 10, 3.9, 4.9, FACE);
      part(() => { ell(26, y - 3, 3.6, 3.9, FUR); ell(42, y - 3, 3.6, 3.9, FUR); });
      ell(26, y - 2.6, 1.7, 2.1, FACE); ell(42, y - 2.6, 1.7, 2.1, FACE);
      part(() => ell(34, y - 3, 8.1, 7.6, FUR));
      const face = FACE;
      ell(31.5, y - 3, 3.4, 3.4, (nx, ny, d, mx, my, px, py) => sh(face, 0.72 - ny * 0.1 - nx * 0.1, mx, my, px, py));
      ell(36.5, y - 3, 3.4, 3.4, (nx, ny, d, mx, my, px, py) => sh(face, 0.68 - ny * 0.1 - nx * 0.1, mx, my, px, py));
      ell(34, y + 0.5, 5, 3.4, face);
      curve([32, y - 9.4, 34, y - 10.8, 36.4, y - 10], 0.6, FUR, 0.2);
      for (const ex of [31.4, 36.6]) {
        if (up) { ell(ex, y - 3.2, 1.15, 1.4, () => hex("#251728")); dot(ex - 0.35, y - 3.75, 0.45, "#ffffff"); line(ex - 1.4, y - 5.6, ex + 1.4, y - 5.8, "#73391c", 0.55); }
        else curve([ex - 1.5, y - 2.6, ex, y - 3.8, ex + 1.5, y - 2.6], 0.35, hex("#251728"));
      }
      dot(33.2, y - 0.6, 0.4, "#8a5030"); dot(34.8, y - 0.6, 0.4, "#8a5030");
      curve([31.8, y + 0.8, 34, y + 2, 36.2, y + 0.8], 0.35, hex("#8a3030"));
      dot(34, y + 2.5, 0.8, "#e05060");
      dot(29.4, y - 0.6, 0.9, "#e89878"); dot(38.6, y - 0.6, 0.9, "#e89878");
    }));
  }

  function scene(f) {
    const up = f < 36;
    const step = (f / 6) | 0;
    const cyc = up ? step % 2 : 0;
    const my = up ? 45 - step * 4 - (f % 6 > 2 ? 2 : 0) : 21 + Math.round(24 * Math.pow((f - 36 + 1) / 12, 1.6));
    const ring = f >= 30 && f < 42;
    const swing = ring ? [2, -2][((f / 2) | 0) % 2] : 0;
    draw(bar);
    draw(ropes);
    draw(bell, swing, 0);
    if (ring) { for (const [a, b, c, d] of [[56, 13, 60.5, 11], [56, 18, 61, 19.5], [43, 13, 40.5, 11]]) line(a, b, c, d, "#f2bc30", 0.9); }
    draw(monkey(cyc, up), 0, my - 30);
    if (!up && f < 45) for (const x of [25, 43]) { line(x, my - 16, x, my - 11, "#9ab0d0", 0.7); line(x + (x < 34 ? -3 : 3), my - 13, x + (x < 34 ? -3 : 3), my - 9, "#c8d8f0", 0.5); }
    if (ring && f % 4 < 2) spark(50 + swing, 11, 2, "#ffe474");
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
return climbing_monkey_hi;
},
function(){
const play_vegetables_hi = (() => {
  // 切れるままごと野菜　12fps・48コマ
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

  const RAD = M(["#aeb4cc", "#d4d8e8", "#f2f3fa", "#ffffff"], "woodv", 0.08);
  const BERRY = M(["#8a1028", "#bf1d34", "#e8343e", "#ff6a5c", "#ffa08c"], "soft");
  const LEAF = M(["#1f5a2c", "#348a3a", "#5cb844", "#9ade60"], "soft", 0.03);
  const BOARD = M(["#a86e32", "#d29a50", "#f0c478", "#ffe2a4"], "wood", 0.05);
  const SIDE = M(["#7a4a20", "#a86e32", "#d29a50"], "wood");
  const BLADE = M(["#c89048", "#e8bc74", "#ffe2a4", "#fff4d0"], "woodv", 0.04);
  const GRIP = M(["#3a1c10", "#6a3418", "#9c5428"], "woodv");
  const CUT = M(["#c8a878", "#e8cfa0", "#f8e8c8"], "wood");
  const board = layer(() => {
    part(() => {
      poly([8, 47, 60, 47, 65, 55.5, 3, 55.5], BOARD);
      box(3, 56, 63, 5, SIDE);
    });
    for (const [x, y, l] of [[9, 50, 9], [24, 53, 12], [46, 50.5, 10], [52, 53.5, 7], [14, 53, 5]]) line(x, y, x + l, y, "#d49a54", 0.45);
    line(8.4, 47.4, 59.6, 47.4, "#fff0c4", 0.5);
    for (const x of [8, 60]) { dot(x, 58.6, 1, "#7a4a20"); dot(x - 0.3, 58.3, 0.45, "#e0b478"); }
  });
  function radish(side) {
    return layer(() => {
      part(() => area(3, 30, 66, 52, (x, y, px, py) => {
        if (side < 0 ? x > 29.5 : x <= 29.5) return 0;
        const nx = (x - 27) / 19, ny = (y - 43) / 8.5;
        if (nx * nx + ny * ny > 1) {
          const tx = (x - 13.5) / 6.5, ty = (y - 45) / 2.6;
          if (tx * tx + ty * ty > 1) return 0;
          return sh(RAD, 0.6 - ty * 0.3, x, y, px, py);
        }
        return sh(RAD, lt(nx * 0.4, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + 0.02, x, y, px, py);
      }));
      const marks = side > 0 ? [[36, 41], [33, 46], [41, 45], [32, 39]] : [[15, 43], [20, 47], [22, 39], [11, 45]];
      for (const [x, y] of marks) { line(x, y, x + 3, y, "#b8bcd4", 0.45); line(x + 0.3, y + 0.7, x + 2.6, y + 0.7, "#ffffff", 0.35); }
    });
  }
  const halves = [radish(-1), radish(1)];
  const faces = [-1, 1].map((side) => layer(() => {
    const x = side < 0 ? 28 : 31;
    part(() => ell(x, 43, 2.8, 8.2, CUT));
    box(x - 1, 39, 2, 8, M(["#348a3a", "#5cb844", "#9ade60"], "cloth"));
    for (let y = 39.5; y < 47; y += 1.6) line(x - 1.2, y, x + 1.2, y, "#e8cfa0", 0.45);
  }));
  const leaves = layer(() => {
    const bx = 45;
    for (const [x, y, ex, ey] of [[bx + 6, 36, 4, 6.2], [bx + 10, 41, 6.2, 4], [bx + 8, 47, 5, 3.6]]) {
      part(() => { seg(bx, 43, x, y, 1.3, LEAF); ell(x, y, ex, ey, LEAF); });
      line(bx + 1, 43, x + (x - bx) * 0.25, y + (y - 43) * 0.25, "#c8f088", 0.4);
      for (const k of [0.45, 0.75]) {
        const mx = bx + (x - bx) * k * 1.1, my = 43 + (y - 43) * k * 1.1;
        line(mx, my, mx + 2.4, my - 0.4, "#9ade60", 0.3); line(mx, my, mx + 0.4, my - 2.4, "#9ade60", 0.3);
      }
    }
  });
  const berry = layer(() => {
    part(() => area(5, 45, 23, 61, (x, y, px, py) => {
      const u = (y - 47) / 13;
      if (u < 0 || u > 1) return 0;
      const w = u < 0.3 ? 6 + u * 8 : 8.4 * (1 - (u - 0.3) * 1.15);
      const d = (x - 14) / Math.max(1, w);
      if (Math.abs(d) > 1) return 0;
      return sh(BERRY, 0.56 - d * 0.3 - (u - 0.4) * 0.45 + (d > 0.8 ? 0.12 : 0), x, y, px, py);
    }));
    for (const [x, y] of [[11, 50], [16, 51], [13, 54], [18, 49], [15, 57], [9, 52], [14, 49.5], [11.5, 56]]) { dot(x, y, 0.55, "#ffe06a"); dot(x + 0.5, y + 0.6, 0.35, "#8a1028"); }
    line(8.6, 49.6, 8.2, 52, "#ffc0b0", 0.7);
    part(() => { poly([8, 46, 14, 43, 20, 46, 17, 49.4, 14, 46.6, 11, 49.4], M(["#2c7030", "#5cb844", "#9ade60"], "soft", 0, 1)); seg(14, 45, 15, 41, 1, LEAF); });
  });
  const knife = layer(() => {
    const kx = 29, y0 = 9;
    part(() => poly([kx - 4, y0, kx + 7, y0, kx + 7, y0 + 15, kx + 3, y0 + 19, kx - 4, y0 + 20], BLADE));
    line(kx - 3.4, y0 + 19, kx + 2.4, y0 + 18, "#fff8e0", 0.8);
    line(kx + 1, y0 + 3, kx + 1.2, y0 + 12, "#d29a50", 0.4); line(kx + 3.6, y0 + 6, kx + 3.4, y0 + 14, "#d29a50", 0.4);
    line(kx - 3, y0 + 1, kx - 3, y0 + 17, "#fff8e0", 0.6);
    part(() => { seg(kx + 1, y0 - 1, kx + 1, y0 - 6, 1.9, GRIP); box(kx - 2, y0 - 1, 7, 2, GRIP); });
    dot(kx + 1, y0 - 2.4, 0.6, "#e8c890"); dot(kx + 1, y0 - 5.2, 0.6, "#e8c890");
  });

  function scene(f) {
    let ky, gap;
    if (f < 10) { ky = 0; gap = 0; }
    else if (f < 14) { ky = [6, 14, 22, 26][f - 10]; gap = f === 13 ? 1 : 0; }
    else if (f < 20) { ky = 26; gap = [3, 5, 6, 5, 5, 5][f - 14]; }
    else if (f < 28) { ky = 26 - (f - 19) * 3; gap = 5; }
    else if (f < 36) { ky = 0; gap = 5; }
    else if (f < 41) { ky = 0; gap = [4, 3, 1, 0, 0][f - 36]; }
    else { ky = 0; gap = 0; }
    draw(board);
    for (const s of [-1, 1]) {
      draw(halves[s < 0 ? 0 : 1], s * gap, 0);
      if (gap > 1) draw(faces[s < 0 ? 0 : 1], s * gap, 0);
    }
    draw(leaves, gap, 0);
    draw(berry);
    draw(knife, 0, ky);
    if (f >= 13 && f < 17) {
      for (const s of [-1, 1]) { line(29 + s * 8, 32, 29 + s * 12, 27, "#ffb02e", 1); line(29 + s * 10, 36, 29 + s * 16, 34, "#ffb02e", 1); }
    }
    if (f >= 39 && f < 45) spark(29, 33, f < 41 || f > 43 ? 2.4 : 4.4, "#ffd54a");
    if (f < 10 && f > 3) spark(31, 14 + (f - 3), 1.4, "#ffe2a4");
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
return play_vegetables_hi;
},
function(){
const paper_dollset_hi = (() => {
  // 紙の着せ替え人形　12fps・60コマ
  const S = 72, N = 60, OX = 0, OY = 0;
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

  const CARD = M(["#d8c8a8", "#f0e4cc", "#fbf4e6", "#ffffff"], "stone", 0.14, 1);
  const BACK = M(["#b09870", "#d9c8a4", "#ecdfc0"], "stone", 0.02, 1);
  const DRESS = [["#a81c48", "#e0407a", "#ff86ac", "#ffd0de"], ["#1c4f8a", "#2f80cc", "#66b8f2", "#c4ecff"], ["#2c6a30", "#4ea044", "#8cd064", "#fff09a"]].map((c) => M(c, "cloth", 0, 1.2));
  const PANTS = M(["#2c2c54", "#4a4a78", "#7070a4"], "cloth");
  const HAIR = M(["#3a1c14", "#5e2e1c", "#88482a", "#b86c3a"], "woodv", 0.04);
  const SKIN = M(["#d8906c", "#f4b890", "#ffd8b4", "#ffe8cc"], "soft", 0.06);
  const SHOE = M(["#7a1424", "#c22c3c", "#f46a6a"], "soft");
  // 服（scale: 横の縮み）
  function cloth(k, cx, cy, sq) {
    const m = DRESS[k], w = (v) => cx + v * sq;
    part(() => {
      for (const s of [-1, 1]) {
        box(cx + s * 8 * sq - 2, cy - 2, 5, 4, CARD);
        box(cx + s * 11 * sq - 2, cy + 14, 5, 4, CARD);
      }
    });
    part(() => {
      if (k === 0) poly([w(-6), cy - 3, w(-2), cy - 1, w(2), cy - 1, w(6), cy - 3, w(9), cy + 3, w(5), cy + 5, w(5), cy + 8, w(12), cy + 20, w(-12), cy + 20, w(-5), cy + 8, w(-5), cy + 5, w(-9), cy + 3], m);
      else if (k === 1) {
        poly([w(-6), cy - 3, w(6), cy - 3, w(11), cy + 8, w(7), cy + 10, w(6), cy + 6, w(6), cy + 10, w(-6), cy + 10, w(-6), cy + 6, w(-7), cy + 10, w(-11), cy + 8], m);
        poly([w(-7), cy + 10, w(7), cy + 10, w(8), cy + 21, w(2), cy + 21, w(0), cy + 14, w(-2), cy + 21, w(-8), cy + 21], PANTS);
      } else {
        poly([w(-7), cy - 3, w(-2), cy, w(2), cy, w(7), cy - 3, w(8), cy + 8, w(11), cy + 20, w(-11), cy + 20, w(-8), cy + 8], m);
      }
    });
    const lit = m.r[16], dark = m.r[5];
    if (k === 0) {
      box(cx - 5 * sq, cy + 8, 11 * sq, 2, M(["#ff86ac", "#ffd0de", "#ffffff"], "flat"));
      for (const i of [-6, -2, 2, 6]) line(w(i * 0.5), cy + 10.5, w(i * 1.4), cy + 19.4, dark, 0.45);
      for (let i = -9; i <= 9; i += 3.6) dot(w(i), cy + 17.6, 0.75, "#ffd0de");
      curve([w(-4), cy - 0.8, w(0), cy + 1.6, w(4), cy - 0.8], 0.4, hex("#ffd0de"));
    }
    if (k === 1) {
      for (let y = cy; y < cy + 10; y += 3) line(w(-6), y, w(6), y, "#c4ecff", 0.7);
      dot(cx, cy + 1, 0.9, "#ffd54a"); dot(cx, cy + 5, 0.9, "#ffd54a");
      line(w(-6.4), cy + 11.6, w(6.4), cy + 11.6, "#7070a4", 0.6);
    }
    if (k === 2) {
      box(cx - 7 * sq, cy + 8, 15 * sq, 2, M(["#d89c1c", "#ffd54a", "#fff2a8"], "flat"));
      ell(cx, cy + 3, 1.6, 1.6, M(["#d8d8e8", "#ffffff", "#ffffff"], "soft"));
      for (const [i, j] of [[-6, 13], [-1, 16], [5, 13], [-3, 11.5], [3, 18], [-8, 17.5], [8, 17.5]]) dot(w(i), cy + j, 0.6, lit === dark ? "#ffffff" : "#fff09a");
    }
  }
  const doll = [0, 1].map((blink) => layer(() => {
    const cx = 27;
    part(() => {
      ell(cx, 18, 14, 13, (nx, ny, d, x, y, px, py) => sh(CARD, 0.8 - nx * 0.14 - ny * 0.14 - (d > 0.86 ? 0.1 : 0), x, y, px, py));
      poly([cx - 7, 28, cx + 7, 28, cx + 15, 45, cx + 11, 47, cx + 7, 39, cx + 8, 60, cx - 8, 60, cx - 7, 39, cx - 11, 47, cx - 15, 45], CARD);
      box(cx - 13, 58, 27, 6, BACK);
    });
    for (let x = cx - 10; x < cx + 12; x += 3) line(x, 62, x + 1.2, 62, "#b09870", 0.5);
    part(() => { ell(cx, 17, 11.6, 11.1, HAIR); ell(cx - 10, 24, 3.1, 5.1, HAIR); ell(cx + 10, 24, 3.1, 5.1, HAIR); });
    part(() => {
      for (const s of [-1, 1]) {
        seg(cx + s * 5, 31, cx + s * 11, 44, 2.1, SKIN, 1.7);
        seg(cx + s * 3, 42, cx + s * 4, 57, 2.4, SKIN, 1.9);
      }
      box(cx - 5, 30, 11, 15, SKIN);
    });
    box(cx - 5, 31, 11, 13, M(["#c8c8dc", "#eceef8", "#ffffff"], "cloth", 0.1));
    for (const s of [-1, 1]) part(() => { ell(cx + s * 4.5, 59, 3.6, 2.5, SHOE); line(cx + s * 4.5 - 2, 58.4, cx + s * 4.5 + 2, 58.4, "#f4a0a0", 0.5); });
    part(() => ell(cx, 21, 8.6, 8.1, (nx, ny, d, x, y, px, py) => sh(SKIN, 0.74 - nx * 0.2 - ny * 0.16 - (d > 0.82 ? 0.14 : 0), x, y, px, py)));
    part(() => poly([cx - 10, 18, cx - 8, 11, cx, 8, cx + 8, 11, cx + 10, 18, cx + 3, 15, cx - 1, 18.4, cx - 4, 15], HAIR));
    curve([cx - 6, 12, cx - 2, 9.8, cx + 2, 10], 0.45, hex("#e0a060"));
    line(cx + 3, 10.6, cx + 6.4, 13.4, "#3a1c14", 0.4); line(cx - 4, 12, cx - 4.4, 15, "#3a1c14", 0.4);
    for (const ex of [cx - 3.6, cx + 3.6]) {
      if (blink) curve([ex - 1.4, 22, ex, 23, ex + 1.4, 22], 0.35, hex("#3a1c14"));
      else {
        ell(ex, 22, 1.3, 1.9, () => hex("#3a1c14"));
        ell(ex, 22.6, 0.8, 0.9, () => hex("#88482a"));
        dot(ex - 0.4, 21.2, 0.55, "#ffffff");
      }
      line(ex - 1.5, 18.8, ex + 1.4, 18.6, "#5e2e1c", 0.45);
    }
    dot(cx - 5.6, 25.2, 1.3, "#ff9a90"); dot(cx + 5.6, 25.2, 1.3, "#ff9a90");
    curve([cx - 1.6, 25.8, cx, 26.8, cx + 1.6, 25.8], 0.4, hex("#c2404c"));
  }));
  const worn = [0, 1, 2].map((k) => layer(() => cloth(k, 27, 33, 1)));
  const tray = layer(() => { part(() => box(48, 37, 18, 26, BACK)); line(50, 39.5, 64, 39.5, "#b09870", 0.4); line(50, 60.5, 64, 60.5, "#b09870", 0.4); });
  const small = [0, 1, 2].map((k) => layer(() => cloth(k, 56.5, 41, 0.6)));

  function scene(f) {
    const k = (f / 20) | 0, t = f % 20, cx = 27;
    draw(doll[f % 30 > 27 ? 1 : 0]);
    draw(worn[t < 9 ? (k + 2) % 3 : k]);
    draw(tray);
    draw(small[(k + 1) % 3]);
    if (t < 9) {
      const u = t / 9;
      const x = 57 + (cx - 57) * u, y = 33 - Math.sin(u * Math.PI) * 15;
      cloth(k, x, y, 0.55 + 0.45 * Math.abs(Math.cos(u * Math.PI * 2)));
    }
    if (t >= 9 && t < 15) { spark(cx - 15, 34, t < 11 ? 3.2 : 2, "#ffd54a"); spark(cx + 15, 48, t < 11 ? 2 : 3.2, "#ffd54a"); }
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
return paper_dollset_hi;
},
function(){
const button_spinner_hi = (() => {
  // ぶんぶんゴマ　12fps・48コマ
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

  const HUE = [["#9a1c34", "#e0384c", "#ff8078"], ["#b87410", "#f4b028", "#ffe474"], ["#1c6a48", "#30a86c", "#7ce0a0"], ["#1c4a94", "#3078d8", "#78bcff"]].map((c) => ramp(c));
  const RIM = ramp(["#7a3c80", "#b464b8", "#eaa0e4"]);
  const WD = M(["#6a3a1a", "#9c5c28", "#cc8a44", "#f0bc74"], "woodv", 0.03);
  const CORD1 = ramp(["#b89058", "#e8c888", "#fff0c8"]), CORD2 = ramp(["#8a5418", "#b87830", "#e8a850"]);
  const HOLE = M(["#1e1028", "#3a2040", "#5c3a64"], "soft");
  const handle = layer(() => {
    const x = 34;
    part(() => seg(x, 25, x, 43, 2.9, WD));
    part(() => { ell(x, 24, 3.1, 2.6, WD); ell(x, 44, 3.1, 2.6, WD); });
    for (const y of [29, 39]) { line(x - 2.8, y, x + 2.8, y, "#6a3a1a", 0.6); line(x - 2.8, y + 0.8, x + 2.8, y + 0.8, "#f0bc74", 0.4); }
    for (let y = 31.6; y < 37; y += 1.3) line(x - 3, y - 0.6, x + 3, y + 0.6, "#e8c888", 0.8);
  });
  function cordPath(pts, r) {
    let len = 0;
    for (let i = 0; i + 3 < pts.length; i += 2) {
      const x0 = pts[i], y0 = pts[i + 1], x1 = pts[i + 2], y1 = pts[i + 3];
      const d = Math.hypot(x1 - x0, y1 - y0), at = len, rm = r[1];
      area(Math.min(x0, x1) - 1, Math.min(y0, y1) - 1, Math.max(x0, x1) + 1, Math.max(y0, y1) + 1, (lx, ly, x, y) => {
        const dx = x1 - x0, dy = y1 - y0, t = cl(((lx - x0) * dx + (ly - y0) * dy) / (d * d || 1), 0, 1);
        const q = Math.hypot(lx - x0 - t * dx, ly - y0 - t * dy);
        if (q > r[0]) return 0;
        const tw = Math.sin((at + t * d) * 3.2 + (ly - y0 - t * dy) * 4);
        return pick(rm, 0.62 + tw * 0.22 - q * 0.25, x, y);
      });
      len += d;
    }
  }
  const disc = (ang, fast, f) => {
    const cx = 34, cy = 34;
    part(() => {
      ell(cx, cy, 14.2, 14.2, (nx, ny, d, x, y, px, py) => {
        const r = Math.sqrt(d);
        const lit = -0.5 * nx - 0.6 * ny;
        if (r > 0.82) return pick(RIM, 0.55 + lit * 0.45 + (r > 0.93 ? -0.16 : 0.08), px, py);
        let a = Math.atan2(ny, nx) + ang;
        if (fast) {
          const band = Math.floor((a + r * 3) * 3);
          const q = ((Math.floor(r * 9 + f) % 4) + 4) % 4;
          if (((band % 5) + 5) % 5 === 0) return hex("#fff6d8");
          return pick(HUE[q], 0.6 + lit * 0.3, px, py);
        }
        a = ((a % TAU) + TAU) % TAU;
        const seam = a % (TAU / 4);
        return pick(HUE[Math.floor(a / (TAU / 4)) % 4], 0.56 + lit * 0.4 - (seam < 0.08 ? 0.22 : 0), px, py);
      });
    });
    area(cx - 9, cy - 9, cx + 9, cy + 9, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= 7 || d > 8.4) return 0;
      return hex(d > 7.7 === x + y < cx + cy ? "#5a2c60" : "#ffd0f4");
    });
    const c = Math.cos(fast ? 0.785 : -ang), s = Math.sin(fast ? 0.785 : -ang);
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      const x = cx + dx * c * 0.9 - dy * s * 0.9, y = cy + dx * s * 0.9 + dy * c * 0.9;
      part(() => ell(x, y, 2.3, 2.3, HOLE));
      curve([x - 0.4, y + 1.6, x + 1.1, y + 1.1, x + 1.6, y - 0.4], 0.3, hex("#eaa0e4"));
    }
    curve([cx - 11.6, cy - 4, cx - 9.4, cy - 8.4, cx - 5, cy - 11.2], 0.55, hex("#ffffff"));
    dot(cx - 11.8, cy - 1.4, 0.5, "#ffffff");
  };

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const speed = Math.abs(Math.sin(ph * 2));
    const cx = 34, cy = 34;
    const ang = -Math.cos(ph * 2) * 9;
    const twist = 1 - pull;
    part(() => {
      for (const s of [-1, 1]) {
        const end = cx + s * (30 - twist * 3);
        for (const o of [-1, 1]) {
          const pts = [];
          for (let i = 0; i <= 18; i++) {
            const u = i / 18;
            pts.push(cx + s * 14 + (end - cx - s * 14) * u, cy + 0.4 + o * (1.5 + 8 * (1 - u)) + o * Math.sin(u * 16 + ph * 4) * 3 * twist * Math.sin(u * Math.PI));
          }
          cordPath(pts, [0.9, o < 0 ? CORD1 : CORD2]);
        }
      }
    });
    for (const s of [-1, 1]) draw(handle, s * (30 - twist * 3), 0);
    disc(ang, speed > 0.75, f);
    if (speed > 0.6) {
      for (const a0 of [2.2, 5.3, 0.6, 3.9]) {
        const pts = [];
        for (let i = 0; i < 7; i++) {
          const a = a0 + i * 0.09 + ph * 3;
          pts.push(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19.8);
        }
        curve(pts, 0.2, hex("#5a90d8"), 0.7);
        dot(pts[12], pts[13], 0.6, "#c4e4ff");
      }
    }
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
return button_spinner_hi;
},
function(){
const catcher_gear_hi = (() => {
  // 捕手のマスクとミット　12fps・36コマ
  const S = 76, N = 36, OX = 4, OY = 4;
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

  const LEA = M(["#4a200f", "#7a3618", "#a85224", "#d27834", "#f0a458"], "leather");
  const LEA2 = M(["#4a200f", "#7a3618", "#a85224", "#d27834"], "leather", -0.06);
  const PAD = M(["#122650", "#1f4280", "#3064b0", "#5090dc"], "cloth", 0.02, 2);
  const STEEL = M(["#59627c", "#8c96b0", "#c4ccdc", "#f4f8ff"], "metal", 0.05);
  const STRAP = M(["#14101e", "#2a2438", "#504868"], "cloth");
  const BALL = M(["#a8b0c8", "#d6dcec", "#ffffff"], "leather", 0.12);
  const chest = layer(() => {
    part(() => poly([6, 34, 14, 31, 18, 36, 24, 36, 28, 31, 35, 34, 32, 46, 33, 60, 21, 63, 9, 60, 10, 46], PAD));
    for (const [y0, y1] of [[40, 48], [49.5, 55], [56.5, 60]]) {
      part(() => { poly([11, y0, 20, y0 + 1, 20, y1 + 1, 11, y1], PAD); poly([22, y0 + 1, 31, y0, 31, y1, 22, y1 + 1], PAD); });
      for (let x = 12; x < 30; x += 2.4) if (Math.abs(x - 21) > 1.6) dot(x, y1 - 0.6, 0.3, "#c4e0ff");
    }
    part(() => { seg(7, 34, 4, 44, 1.6, STRAP); seg(34, 34, 38, 44, 1.6, STRAP); });
    dot(5, 41, 1, "#c4ccdc"); dot(37, 41, 1, "#c4ccdc");
  });
  const mask = layer(() => {
    part(() => ell(21, 18, 15.2, 16.2, (nx, ny, d, x, y, px, py) => {
      if (d > 0.56) return sh(PAD, 0.58 - nx * 0.28 - ny * 0.28 - (Math.abs(d - 0.76) < 0.035 ? 0.2 : 0), x, y, px, py);
      return sh(STRAP, 0.22 + nx * 0.25 + ny * 0.25, x, y, px, py);
    }));
    part(() => { ell(21, 6, 8.2, 3.1, LEA); ell(21, 30, 7.2, 3.3, LEA); });
    curve([15, 6, 21, 4.8, 27, 6], 0.25, hex("#f4c088"));
    curve([15.6, 30.4, 21, 31.6, 26.4, 30.4], 0.25, hex("#f4c088"));
    for (const y of [12, 18, 24]) part(() => curve([10, y - 0.4, 15, y + 0.5, 21, y + 0.8, 27, y + 0.5, 32, y - 0.4], 1.1, STEEL));
    for (const x of [16, 26]) part(() => seg(x, 10, x, 27, 0.85, STEEL));
    for (const [x, y] of [[9.4, 12], [32.6, 12], [9.4, 24], [32.6, 24]]) dot(x, y, 0.9, "#c4ccdc");
  });
  function mitt(close) {
    return layer(() => {
      const mx = 46, my = 44;
      part(() => seg(mx + 8, my + 10, mx + 11, my + 15, 5, LEA2));
      line(mx + 8, my + 16, mx + 14.6, my + 11.4, "#ffd596", 0.7);
      part(() => ell(mx, my, 17.5 - close, 17, LEA));
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * TAU;
        const x = mx + Math.cos(a) * (13.6 - close), y = my + Math.sin(a) * 13.6;
        line(x, y, x + Math.cos(a + 0.5) * 2, y + Math.sin(a + 0.5) * 2, "#ffd596", 0.55);
      }
      if (close < 2) {
        part(() => ell(mx - 1, my + 1, 8.8 - close * 3, 8.8 - close, (nx, ny, d, x, y, px, py) => sh(LEA2, 0.34 + (ny + nx) * 0.24 - (d > 0.8 && nx + ny < 0 ? 0.12 : 0), x, y, px, py)));
        part(() => ell(mx - 11 + close * 4, my - 8 + close, 5.6, 8.1, LEA));
        curve([mx - 14 + close * 4, my - 10, mx - 12 + close * 4, my - 3, mx - 8 + close * 4, my - 1], 0.3, hex("#ffd596"));
        part(() => { seg(mx - 8 + close * 3, my - 13, mx - 1, my - 15, 1.2, LEA2); seg(mx - 7 + close * 3, my - 8, mx - 1, my - 14, 1, LEA); seg(mx - 9 + close * 3, my - 11, mx - 2, my - 11.5, 0.8, LEA); });
      } else {
        part(() => ell(mx - 6, my - 1, 9.2, 13.2, LEA));
        part(() => ell(mx + 4, my - 4, 7.2, 11.2, LEA));
        curve([mx - 1, my - 14, mx + 0.4, my, mx - 2, my + 12], 0.6, hex("#4a200f"));
        for (let y = -10; y < 8; y += 4) line(mx - 3, my + y, mx + 1.6, my + y + 1.2, "#ffd596", 0.7);
      }
      curve([mx + 6, my + 6, mx + 10, my + 2, mx + 11, my - 4], 0.3, hex("#7a3618"));
    });
  }
  const mitts = [mitt(0), mitt(1), mitt(2)];
  const ball = layer(() => {
    ell(20, 20, 5.3, 5.3, BALL);
    for (const s of [-1, 1]) {
      curve([20 + s * 3.4, 16.6, 20 + s * 2, 20, 20 + s * 3.2, 23.4], 0.3, hex("#d8343c"));
      for (let y = 17.6; y < 23; y += 1.4) line(20 + s * 1.6, y, 20 + s * 3.6, y + 0.3, "#d8343c", 0.35);
    }
  });

  function scene(f) {
    let bx = null, by = 0, close = 0;
    if (f < 12) { bx = 60 - f * 1.2; by = 8 + f * f * 0.16; }
    else if (f < 24) { close = f < 14 ? 1 : f < 22 ? 2 : 1; }
    const hit = f >= 12 && f < 17;
    const kx = hit ? [2, -1, 1, 0, 0][f - 12] : 0;
    const mx = 46 + kx, my = 44;
    draw(chest);
    draw(mask);
    draw(mitts[close], kx, 0);
    if (bx !== null) {
      for (let i = 1; i <= 3; i++) line(bx + 2 + i * 2.6, by - 2 - i * 1.5, bx + 3.6 + i * 2.6, by - 3 - i * 1.5, "#8ab4ee", 1.3 - i * 0.25);
      draw(ball, bx - 20, by - 20);
    } else if (close === 1) draw(ball, mx - 20, my - 21);
    else if (f >= 24) draw(ball, mx - 21, my - 19 - Math.sin((f - 24) / 12 * Math.PI) * 5);
    if (hit) {
      for (const [a, b, c, d] of [[-16, -16, -21, -21], [0, -21, 0, -27], [15, -15, 20, -20], [19, -2, 23, -3]]) {
        line(mx + a, my + b, mx + c, my + d, "#ffb428", 1.4); line(mx + a + 0.3, my + b - 0.3, mx + (a + c) / 2 + 0.3, my + (b + d) / 2 - 0.3, "#ffe474", 0.6);
      }
      if (f < 14) spark(mx, my - 14, 3, "#ffe474");
    }
    if (f >= 26 && f < 32) spark(12, 10, f < 28 || f > 29 ? 1.4 : 2.6, "#bcd8ff");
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
return catcher_gear_hi;
}
]);
