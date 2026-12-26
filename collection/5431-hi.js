window.pixelBatch("5431-hi",[
function(){
const moccasins_hi = (() => {
  // ビーズ刺繍のモカシン　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const TAN = ["#4a2414", "#7a4422", "#a86430", "#cc8844", "#e6ab62", "#f8cd88", "#ffe4b0"];
  const hide = M(TAN.slice(1), "leather", 0.2), cuff = M(TAN.slice(1, 6), "leather", 0.32), sole = M(["#341608", "#4a2414", "#6e381c", "#8c4c26", "#a86434"], "grain", 0.24);
  const BEAD = [[8, 14], [11, 12], [14, 11], [18, 11], [21, 13], [18, 16], [14, 17], [10, 16]];
  const shoeLayer = (ox, oy) => {
    const L = layer(() => {
      const P = p => p.map(q => [q[0] + ox, q[1] + oy]);
      poly(P([[24, 6], [32, 2], [40, 3], [43, 7], [42, 14], [24, 15]]), cuff, undefined, "d");
      ell(ox + 33, oy + 7, 8, 3.4, ["#2a1008", "#4a2414", "#6e381c"]);
      ell(ox + 33, oy + 8, 6.6, 1.8, ["#200c04", "#341608", "#4a2414"], 0);
      poly(P([[1, 17], [2, 13], [6, 10], [13, 8], [24, 8], [28, 11], [36, 11], [42, 7], [44, 13], [43, 20], [39, 23], [10, 23], [4, 21]]), (v, x, y) => {
        const lx = (x + 0.5) / Z - ox, ly = (y + 0.5) / Z - oy;
        let s = 0.78 - (ly - 9) * 0.033 - Math.max(0, lx - 30) * 0.012;
        const gl = ((lx - 30) / 9) ** 2 + ((ly - 14.5) / 2.2) ** 2;
        if (gl < 1) s += 0.2 * (1 - gl);
        return hide(s, x, y);
      });
      poly(P([[2, 19], [10, 21], [40, 21], [43, 18], [42, 23], [38, 25], [9, 25], [3, 22]]), sole, undefined, "v");
      for (let x = 6; x < 42; x += 2.2) line([[ox + x, oy + (x < 10 ? 20 : 21.4)], [ox + x + 0.9, oy + (x < 10 ? 20.3 : 21.4)]], TAN[5], 2);
      // 縫い目
      for (let x = 27; x < 41; x += 1.8) dot(ox + x, oy + 19, TAN[1]);
      line(P([[25, 13], [30, 15], [38, 14]]), "#6e381c", 2);
      line(P([[25, 13.8], [30, 15.8], [38, 14.8]]), TAN[5], 1);
      for (let x = 27; x < 41; x += 2.4) ell(ox + x, oy + 17, 0.85, 0.85, (Math.round(x * 10) % 2) ? ["#7a1220", "#d02432", "#ff8a7a"] : ["#14407a", "#2b6fd8", "#9cd0ff"], 0);
      // ビーズの甲飾り
      poly(P([[5, 14], [9, 11], [15, 10], [22, 10], [24, 13], [21, 17], [12, 18], [7, 17]]), M(["#b8a48c", "#dccab0", "#f4ead8", "#fffaf0"], "weave", 0.24), "#6e381c", "d");
      for (const [x, c] of [[11, ["#14407a", "#2b6fd8", "#8fc4ff"]], [15, ["#7a1220", "#d02432", "#ff8a7a"]], [19, ["#14407a", "#2b6fd8", "#8fc4ff"]]]) {
        for (const [dx, dy] of [[0, -1.4], [0, 1.4], [-1.3, 0], [1.3, 0]]) ell(ox + x + dx, oy + 14 + dy, 0.75, 0.75, c, 0);
        ell(ox + x, oy + 14, 0.7, 0.7, "#ffcb3d", 0);
      }
      line(P([[23, 14], [27, 15], [42, 12]]), "#4a2414", 3);
    });
    // 重なり用の輪郭を層に焼き込む
    const b = L.buf, edge = [];
    for (let i = 0; i < NPX; i++) if (!b[i] && (b[i - 1] || b[i + 1] || b[i - size] || b[i + size])) edge.push(i);
    for (const i of edge) b[i] = C("#2e140a");
    L.x0--; L.y0--; L.x1++; L.y1++;
    return L;
  };
  const back = shoeLayer(16, 10), front = shoeLayer(7, 34);
  function render(f, t) {
    const step = Math.floor(f / 3) % 8;
    const shoe = (L, ox, oy, ph) => {
      blit(L);
      for (let i = 0; i < 8; i++) {
        const [x, y] = BEAD[i], on = i === step;
        ell(ox + x, oy + y, 1.25, 1.25, on ? ["#8fc4ff", "#e8f6ff", "#ffffff"] : i % 2 ? ["#14407a", "#2b6fd8", "#9cd0ff"] : ["#7a1220", "#d02432", "#ff8a7a"]);
      }
      star(ox + BEAD[step][0], oy + BEAD[step][1], f % 3 === 1 ? 2.8 : 1.7, "#bfe4ff");
      for (let i = 0; i < 7; i++) {
        const x = 25 + i * 3, y = 13 - (i > 4 ? (i - 4) * 1.5 : 0);
        const s = Math.sin(t * 2 + i * 0.7 + ph) * 1.6;
        seg(ox + x, oy + y, ox + x + s, oy + y + 6, 0.85, ["#7a4422", "#a86430", "#e6ab62", "#f8cd88"]);
        ell(ox + x, oy + y, 1, 0.9, ["#4a2414", "#8c4c26", "#cc8844"], 0);
        line([[ox + x + s * 0.75, oy + y + 4.4], [ox + x + s * 0.75 + 0.1, oy + y + 4.4]], i % 2 ? "#d02432" : "#2b6fd8", 3);
      }
      ell(ox + 25, oy + 12, 2.1, 2.1, ["#6e0f1e", "#a3162a", "#d02432", "#ff6a58"]);
      const s = Math.sin(t + ph) * 2;
      seg(ox + 24, oy + 13, ox + 21 + s, oy + 20, 0.9, ["#7a1220", "#d02432", "#ff6a58"], "#4a1408");
      ell(ox + 21 + s, oy + 20, 1.7, 1.9, ["#14305e", "#1f4a86", "#2b6fd8", "#8fc4ff"]);
      dot(ox + 20.4 + s, oy + 19.2, "#ffffff");
    };
    shoe(back, 16, 10, 2);
    shoe(front, 7, 34, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return moccasins_hi;
},
function(){
const boater_hat_hi = (() => {
  // カンカン帽　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const STRAW = ["#6e4410", "#96641c", "#bd8a2c", "#dcac44", "#f2cc68", "#ffe89c", "#fff6c8"];
  const straw = M(STRAW, "grain", 0.08);
  const crownRed = M(["#4a0814", "#6e0f1e", "#a3162a", "#c8222e", "#ff6a58"], "twill", 0.12);
  const crownNavy = M(["#0c1028", "#141a3c", "#232f66", "#3a4a96", "#5a6cc0"], "twill", 0.12);
  // 麦わら真田の編み目（a=横方向, b=段方向）
  const braid = (s, a, b) => {
    const row = Math.floor(b / 1.7), q = b / 1.7 - row;
    const k = ((a / 1.5 + q * (row & 1 ? 1 : -1)) % 1 + 1) % 1;
    return s + (q < 0.2 ? -0.22 : 0) + (k < 0.45 ? 0.09 : k < 0.6 ? -0.1 : 0);
  };
  function render(f, t) {
    let hop = 0, spin = 0, tilt = 0;
    if (f >= 8 && f < 36) {
      const u = (f - 8) / 28;
      hop = Math.sin(u * Math.PI) * 17;
      spin = u * TAU * 2;
      tilt = Math.sin(u * TAU) * 0.22;
    } else if (f >= 36 && f < 42) {
      hop = [0, 2, 3, 2, 1, 0][f - 36];
      tilt = [0.07, 0.04, 0, -0.04, -0.02, 0][f - 36];
    }
    const sh = 1 - hop / 40;
    ell(34, 58, 22 * sh, 3.5 * sh, M(["#7a80a0", "#8288a6", "#9aa0bc", "#b0b6d0"], "grain", 0.14), "#8288a6");
    const cy = 44 - hop, cx = 34, ca = Math.cos(tilt), sa = Math.sin(tilt);
    const R = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const local = (fn, o, v0, v1) => shape(cx - 26, cy + v0, cx + 26, cy + v1, (x, y, X, Y) => fn((x - cx) * ca + (y - cy) * sa, -(x - cx) * sa + (y - cy) * ca, X, Y), o);
    // つばの厚み
    local((u, v, x, y) => (u / 24) ** 2 + ((v - 4.5) / 9.5) ** 2 > 1 ? 0 : straw(0.14 + (u < 0 ? 0.08 : 0) + ((((u + spin * 8) / 1.4) % 1 + 1) % 1 < 0.3 ? 0.12 : 0), x, y), undefined, -5, 20);
    local((u, v, x, y) => {
      const nx = u / 24, ny = (v - 2) / 9.5, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (d > 0.88) return straw(ny < 0 ? 0.88 : 0.55, x, y);
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx) - spin * 0.6;
      let s = braid(0.6 - nx * 0.2 - ny * 0.04, ang * r * 20, r * 16);
      if (nx * nx / 0.6 + ((v + 1) / 6.6) ** 2 < 1 && v > 0) s -= 0.16;
      return straw(s, x, y);
    }, 0, -13, 17);
    // クラウン側面
    local((u, v, x, y) => {
      if (Math.abs(u) > 16) return 0;
      const e = 5.5 * Math.sqrt(1 - (u / 16) * (u / 16));
      if (v < -14 || v > e) return 0;
      const nx = u / 16, lv = (-0.5 * nx + 0.66 * Math.sqrt(Math.max(0.02, 1 - nx * nx)) + 0.34) / 1.16;
      const a = Math.asin(u / 16.01) - spin;
      if (v > e - 9) {
        const mark = ((a % (TAU / 6)) + TAU / 6) % (TAU / 6) < 0.14;
        if (v > e - 8.6 && v < e - 8.1) return C("#fff6c8");
        if (v > e - 6 && v < e - 3) return crownRed(lv * 0.9 + (mark ? 0.2 : 0), x, y);
        return crownNavy(lv * 0.8 + (mark ? 0.18 : 0) + (v < e - 7.4 ? 0.12 : 0), x, y);
      }
      return straw(braid(lv * 0.86, a * 16, v + 20), x, y);
    }, undefined, -18, 10);
    // 天面
    local((u, v, x, y) => {
      const nx = u / 16, ny = (v + 14) / 5.5, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (d > 0.76) return straw(ny < 0 ? 0.9 : 0.72, x, y);
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx) - spin;
      return straw(braid(0.66 - nx * 0.18 - ny * 0.08, ang * r * 14, r * 11), x, y);
    }, STRAW[1], -23, -5);
    // リボンの結び目（帯の上を回る）
    const ka = spin - 0.7;
    if (Math.cos(ka) > 0.05) {
      const u = Math.sin(ka) * 14.5, v = 5.5 * Math.cos(ka) - 4.5, w = 0.35 + 0.65 * Math.cos(ka);
      const k = R(u, v);
      seg(k[0], k[1], k[0] - 5 * w, k[1] + 7, 1.9, crownNavy);
      seg(k[0], k[1], k[0] + 3 * w, k[1] + 8, 1.9, crownNavy);
      line([[k[0], k[1]], [k[0] - 4.6 * w, k[1] + 6.4]], "#5a6cc0", 1);
      line([[k[0], k[1]], [k[0] + 2.8 * w, k[1] + 7.4]], "#5a6cc0", 1);
      ell(k[0] - 2.2 * w, k[1], 2.2 * w + 0.3, 2.4, crownRed);
      ell(k[0] + 2.2 * w, k[1], 2.2 * w + 0.3, 2.4, crownRed);
      ell(k[0], k[1], 1.5 * w + 0.4, 2, ["#6e0f1e", "#c8222e", "#ff6a58", "#ffb0a0"]);
    }
    if (f >= 6 && f < 11) { star(11, 50, 2 + (f % 2), "#ffcb3d"); fx(8, 46, "#ffcb3d", 3); fx(14, 55, "#ffcb3d", 3); }
    if (f >= 36 && f < 41) { const d = f - 36; for (const s of [-1, 1]) { fx(34 + s * (23 + d * 0.7), 56 - d, "#c8c7d0", 4); fx(34 + s * (21 + d * 0.7), 59, "#c8c7d0", 3); fx(34 + s * (24.6 + d * 0.6), 58 - d * 0.5, "#c8c7d0", 2); } }
    if (hop === 0 && f % 16 < 6) star(22, cy - 12, f % 16 < 3 ? 1.6 : 2.8, "#fff09a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return boater_hat_hi;
},
function(){
const inverness_cape_hi = (() => {
  // 二重仕立てのインバネス　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const PL = ["#24120a", "#3a2014", "#5a3420", "#7a4a2c", "#9a643a", "#bc8450", "#dca868"];
  const wool = [M(PL.slice(0, 5), "twill", 0.14), M(PL.slice(1, 6), "twill", 0.14), M(PL.slice(2), "twill", 0.14)];
  // 織り格子。tone が大きいほど明るい
  const plaid = (tone, slant) => (v, x, y) => {
    const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
    const a = (((lx + ly * slant) % 7) + 7) % 7, b = (((ly - lx * slant) % 7) + 7) % 7;
    const s = 0.3 + v * 0.55 - (a < 1.8 ? 0.2 : 0) - (b < 1.8 ? 0.2 : 0);
    if ((a > 4.2 && a < 4.7) || (b > 4.2 && b < 4.7)) return C(tone ? "#e8bc6c" : "#c08c48");
    if ((a > 2.8 && a < 3.2) || (b > 2.8 && b < 3.2)) return C("#8a2a22");
    return wool[tone](s, x, y);
  };
  const lining = M(["#4a0814", "#6e0f1e", "#a3162a", "#d02432", "#ff6a58"], "cloth", 0.14);
  const collar = M(["#1e0e08", "#2a160e", "#4a2a18", "#6e4228", "#8c5a34", "#ac7444"], "soft", 0.3);
  const brass = ["#6a3c0a", "#8a5412", "#ffcb3d", "#fff09a"];
  const button = (x, y) => { ell(x, y, 1.7, 1.7, brass); dot(x - 0.3, y, "#6a3c0a"); dot(x + 0.5, y, "#6a3c0a"); };
  function render(f, t) {
    const gust = Math.max(0, Math.sin(t)) + 0.14 * Math.sin(t * 4);
    const lift = Math.max(0, gust), flut = Math.sin(t * 3);
    const coat = plaid(1, 0.08), coatD = plaid(0, 0.08);
    poly([[25, 12], [41, 12], [45, 30], [50 + lift * 3, 57 + flut], [42, 60], [34, 59], [24, 60], [16, 58], [22, 30]], (v, x, y) => {
      const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
      const fold = Math.sin((lx - 34) / (3.2 + ly * 0.04)) * 0.18 * Math.min(1, (ly - 30) / 16);
      return (lx < 28 ? coat : lx > 42 ? coatD : coat)(0.72 - (lx - 16) * 0.012 + (ly > 30 ? fold : 0), x, y);
    });
    line([[33.6, 34], [32.4, 59]], "#24120a", 2);
    line([[34.6, 34], [33.4, 59]], "#dca868", 1);
    line([[24, 40], [21, 56]], "#3a2014", 2); line([[43, 40], [46, 56]], "#3a2014", 2);
    line([[17, 56.4], [24, 58.2], [32, 57.4]], "#24120a", 1);
    for (let y = 40; y < 56; y += 6) button(36, y);
    const rx = 50 + lift * 8, ry = 36 - lift * 14;
    // 左の外掛け
    poly([[34, 12], [24, 13], [18, 18], [10 - flut * 0.6, 34], [16, 37], [21, 35], [27, 38], [33, 33]], plaid(2, 0.34), undefined, "d");
    line([[20, 20], [15, 34]], "#3a2014", 2); line([[26, 24], [25, 35]], "#5a3420", 2);
    line([[21, 20], [16.2, 34]], "#dca868", 1);
    if (lift > 0.15) {
      poly([[44, 20], [rx + 1, ry], [rx - 3, ry + 4 + lift * 5], [49, 32], [46, 39], [40, 36]], lining, undefined, "d");
      line([[rx - 2, ry + 3 + lift * 3], [48, 30], [45, 37]], "#4a0814", 2);
      line([[46, 23], [rx - 1.6, ry + 1.4]], "#ff8a74", 1);
    }
    const edge = [[rx + 2, ry - 1], [rx - 1, ry + 2], [47, 36 - lift * 10], [41, 37 - lift * 5], [35, 33]];
    poly([[34, 12], [44, 13], [50, 18]].concat(edge), plaid(1, -0.34), undefined, "d");
    line([[45, 19], [rx - 3, ry - 2]], "#3a2014", 2);
    line(edge.slice(1), "#f4cc80", 2);
    line([[11, 35], [16, 37], [21, 36], [27, 39], [33, 35]], "#1e0e08", 3);
    line([[11, 33], [16, 35], [21, 33], [27, 36], [33, 31]], "#f4cc80", 1);
    for (let i = 0; i < 9; i++) dot(11.6 + i * 2.6, 34.2 + (i % 2) * 0.9 + (i > 2 ? 1 : 0) * 0.8, "#f4cc80");
    // 襟
    poly([[25, 11], [28, 5], [34, 9], [40, 5], [43, 11], [38, 17], [34, 12], [30, 17]], collar);
    line([[28.2, 6], [31, 15.6]], "#ac7444", 1); line([[39.8, 6], [37, 15.6]], "#6e4228", 1);
    line([[34, 13], [34, 33]], "#24120a", 3); line([[35, 13], [35, 32]], "#dca868", 1);
    for (let y = 19; y < 32; y += 6) button(31, y);
    // 風
    if (lift > 0.35) {
      const d = (f * 2) % 10;
      line([[4 + d * 0.6, 48], [8 + d * 0.6, 48], [10 + d * 0.6, 47]], "#8fb6ff", 2);
      line([[6 + d * 0.6, 54], [10 + d * 0.6, 54]], "#8fb6ff", 2);
      line([[5 + d * 0.6, 43], [8 + d * 0.6, 43]], "#c4dcff", 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return inverness_cape_hi;
},
function(){
const blue_hawaii_hi = (() => {
  // 青い常夏カクテル　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const BLUE = ["#08286a", "#12408c", "#1b66c4", "#2694e8", "#4cc4ff", "#9ce8ff"];
  const GLASS = ["#7a96c4", "#a8c4e8", "#d4e6fa", "#eef8ff", "#ffffff"];
  const juice = M(BLUE.slice(1), "soft", 0.14), glass = M(GLASS, "grain", 0.05);
  const stem = layer(() => {
    ell(31, 57, 13, 3.8, glass);
    ell(31, 56.4, 7, 1.6, ["#a8c4e8", "#d4e6fa", "#ffffff"], 0);
    box(29, 46, 4, 11, glass, undefined, "h");
    line([[30, 47], [30, 55]], "#ffffff", 2);
    ell(31, 48.4, 3.2, 1.6, glass);
    line([[21, 57.4], [26, 59.4], [32, 60]], "#ffffff", 1);
  });
  const pine = layer(() => {
    poly([[6, 14], [20, 22], [17, 29], [12, 30], [7, 27], [5, 21]], M(["#c87808", "#d88a10", "#ffc21f", "#ffe466", "#fff6b0"], "grain", 0.2), undefined, "d");
    line([[6, 15], [5, 21], [7, 27], [12, 30]], "#8a5c10", 4);
    for (let i = 0; i < 9; i++) line([[5 + i * 0.9 - (i > 6 ? 1 : 0), 19 + i * 1.3], [6 + i * 0.9 - (i > 6 ? 1 : 0), 18.6 + i * 1.3]], "#d8a830", 2);
    for (const [x, y] of [[8, 20], [11, 23], [9, 25], [14, 25], [12, 18]]) { ell(x, y, 0.9, 0.8, ["#b06c0c", "#d88a10", "#e8a418"], 0); dot(x + 0.7, y + 0.8, "#fff6b0"); }
    for (const [a, b] of [[[13, 20], [17, 23]], [[10, 22], [15, 27]], [[8, 23], [11, 28]]]) line([a, b], "#fff09a", 1);
    poly([[7, 15], [6, 7], [10, 12], [12, 6], [13, 13], [18, 9], [14, 18]], M(["#1e4a20", "#2f6a2c", "#46923a", "#7cc24a", "#b4e474"], "wood", 0.2), undefined, "d");
    line([[7.4, 8.6], [9.6, 15]], "#b4e474", 1); line([[12, 7.6], [11.8, 15]], "#b4e474", 1); line([[17, 10], [13, 16]], "#7cc24a", 1);
  });
  function render(f, t) {
    blit(stem);
    // 杯と液
    shape(13, 24, 49, 48, (x, y, X, Y) => {
      const nx = (x - 31) / 18, ny = (y - 32) / 16, d = nx * nx + ny * ny;
      if (d > 1 || y < 24) return 0;
      const lv = 26.5 + Math.sin(x * 0.45 + t) * 0.8;
      if (y < lv) return glass(d > 0.8 ? 0.3 : 0.62 - nx * 0.2, X, Y);
      if (d > 0.84) return glass(nx < 0 ? 0.85 : 0.15, X, Y);
      if (y < lv + 1.6) return juice(y < lv + 0.6 ? 1 : 0.85, X, Y);
      let s = 0.55 - 0.42 * nx - 0.34 * ny + Math.sin(x * 0.5 + y * 0.32 - t * 2) * 0.07;
      const cau = ((x - 36) / 8) ** 2 + ((y - 43) / 3) ** 2;
      if (cau < 1) s += 0.35 * (1 - cau);
      return juice(s, X, Y);
    });
    for (const [x, y, p] of [[23, 30, 0], [36, 32, 2], [29, 36, 4]]) {
      const b = Math.sin(t * 2 + p);
      poly([[x - 4, y - 2 + b], [x + 1, y - 4 + b], [x + 5, y - 1 + b], [x + 3, y + 4 + b], [x - 3, y + 3 + b]], M(["#2694e8", "#4cc4ff", "#8cdcff", "#c4f0ff", "#f0fcff"], "soft", 0.3), "#1b66c4", "d");
      line([[x - 2.6, y - 1 + b], [x + 1, y - 2.6 + b], [x + 3.4, y - 1 + b]], "#ffffff", 2);
      line([[x + 1, y - 2 + b], [x + 0.6, y + 2.6 + b]], "#c4f0ff", 1);
    }
    for (let i = 0; i < 14; i++) {
      const y = 45 - ((f * (i % 2 + 1) * 17 / N + i * 3.7) % 17);
      const x = 20 + (i * 7) % 23 + Math.sin(t * 2 + i);
      ell(x, y, i % 3 ? 0.6 : 0.95, i % 3 ? 0.6 : 0.95, i % 3 ? "#9ce8ff" : "#d4f6ff", 0);
      dot(x - 0.2, y - 0.2, "#ffffff");
    }
    line([[16.6, 30], [17.4, 36], [20, 40.6], [23, 43]], "#ffffff", 3);
    line([[45.4, 34], [44, 39], [41, 43]], "#9ce8ff", 2);
    // ふち
    for (let i = 0; i < 160; i++) {
      const a = i * TAU / 160;
      dot(31 + Math.cos(a) * 15.6, 24 + Math.sin(a) * 2, Math.sin(a) > 0 ? "#ffffff" : "#a8c4e8");
    }
    // 傘
    const hx = 43, hy = 12;
    seg(hx, hy, 36, 30, 0.8, ["#8a5a1c", "#d29a54", "#f4cc88"]);
    const cols = [M(["#9a0c44", "#d81e62", "#ff4f8c", "#ff9cbc", "#ffd0e0"], "brush", 0.14), M(["#b8600c", "#e88a10", "#ffcb3d", "#fff09a", "#fffbe0"], "brush", 0.14)];
    const spin = f / N * 4;
    shape(hx - 15, hy - 9, hx + 15, hy + 6, (x, y, X, Y) => {
      const u = (x - hx) / 14, v = y - hy;
      if (Math.abs(u) > 1) return 0;
      const topY = -8 * (1 - u * u);
      const botY = 1 + 2 * Math.sqrt(1 - u * u) - Math.abs(Math.sin((Math.asin(u) / Math.PI + 0.5) * 6 * Math.PI)) * 1.6;
      if (v < topY || v > botY) return 0;
      const ang = Math.asin(Math.max(-1, Math.min(1, u / Math.max(0.15, Math.min(1, (v - topY + 1) / (botY - topY + 1))))));
      const g = ang / Math.PI * 6 + spin + 60, q = g % 1;
      if (q < 0.09) return C("#8a4a14");
      return cols[Math.floor(g) % 2](0.6 - u * 0.34 - (v - topY) * 0.025 + Math.sin(q * Math.PI) * 0.18, X, Y);
    });
    ell(hx, hy - 8.6, 1.1, 1.3, ["#8a5a1c", "#d29a54", "#fff09a"]);
    blit(pine);
    // 紫の花
    const px = 47, py = 27;
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.4 + Math.sin(t) * 0.12;
      ell(px + Math.cos(a) * 4.5, py + Math.sin(a) * 4.5, 3.6, 3.6, M(["#3c1868", "#5a2a92", "#8a46c8", "#b476ee", "#dcb0ff", "#f4e0ff"], "soft", 0.2));
      line([[px + Math.cos(a) * 2, py + Math.sin(a) * 2], [px + Math.cos(a) * 6.2, py + Math.sin(a) * 6.2]], "#dcb0ff", 1);
    }
    ell(px, py, 2.3, 2.3, M(["#a8660c", "#cf8d1e", "#ffcb3d", "#fff09a"], "stone", 0.5));
    if (f % 24 < 8) star(20, 33, f % 24 < 4 ? 1.6 : 2.8, "#9ce8ff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return blue_hawaii_hi;
},
function(){
const cider_bottle_glass_hi = (() => {
  // りんごの発泡酒シードル　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const GRN = ["#0c2a1c", "#143c2a", "#1f6a3c", "#2f9450", "#5cc46c", "#b0f0a4"];
  const GOLD = ["#8a5008", "#b06c0c", "#e09a14", "#ffc52e", "#ffe070", "#fff6b8"];
  const CER = ["#6a3e26", "#8a5a3c", "#b9835a", "#dcae82", "#f4d4a8", "#fff0d4"];
  const RED = ["#4a0812", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffb094"];
  const A = 0.42, R = p => rot(p, 41, 14, A);
  const pottery = M(CER.slice(0, 5), "stone", 0.16), cider = M(GOLD.slice(1), "soft", 0.18), apple = M(RED, "leather", 0.1);
  const mouth = R([[22.5, 14.5]])[0];
  const bottle = layer(() => {
    const green = M(GRN, "grain", 0.05);
    poly(R([[24, 11.5], [31, 11.5], [36, 8], [56, 8], [58, 10], [58, 19], [56, 21], [36, 21], [31, 17.5], [24, 17.5]]), (v, x, y) => {
      const d = ((y + 0.5) / Z - 14 - ((x + 0.5) / Z - 41) * Math.tan(A)) * Math.cos(A);
      return green(d < -5 ? 0.62 : d < -3.4 ? 0.95 : d < -1 ? 0.68 : d < 2 ? 0.56 : d < 4 ? 0.34 : d < 5.4 ? 0.16 : 0.5, x, y);
    });
    line(R([[37, 10.2], [53, 10.2]]), "#e0ffd8", 2); line(R([[25, 12.8], [32, 12.8]]), "#b0f0a4", 2);
    poly(R([[39, 9], [52, 9], [52, 20], [39, 20]]), M(["#a88858", "#c9a878", "#f0dcb0", "#fff4d8"], "cloth", 0.14), undefined, "d");
    for (const u of [40, 51]) line(R([[u, 9.4], [u, 19.6]]), "#cf8d1e", 2);
    const lab = R([[45.5, 14.5]])[0];
    ell(lab[0], lab[1], 3.1, 3.1, apple);
    ell(lab[0] + 1, lab[1] - 3.8, 1.7, 0.9, ["#2f6a2c", "#46923a", "#8cd24a"]);
    dot(lab[0] - 1, lab[1] - 1, "#ffffff");
    poly(R([[23, 10.5], [26, 10.5], [26, 18.5], [23, 18.5]]), M(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "brush", 0.24), undefined, "d");
  });
  const bowlBack = layer(() => {
    ell(27, 44, 20, 6, pottery);
    ell(27, 44, 17, 4.4, M(GOLD.slice(1, 5), "soft", 0.3), CER[1]);
    line([[13, 43], [18, 41.2], [27, 40.4]], CER[1], 1);
  });
  const bowlFront = layer(() => {
    poly([[7, 44], [9, 46.5], [15, 49], [27, 50.5], [39, 49], [45, 46.5], [47, 44], [45, 52], [39, 57], [33, 58], [32, 61], [22, 61], [21, 58], [15, 57], [9, 52]], pottery, undefined, "h");
    line([[9, 45], [15, 48], [27, 50], [39, 48], [45, 45]], CER[5], 3);
    line([[12, 53], [18, 55], [27, 56], [36, 55], [42, 53]], "#2b5fb8", 2);
    line([[12, 51.6], [18, 53.6], [27, 54.6], [36, 53.6], [42, 51.6]], "#2b5fb8", 1);
    for (let x = 15; x < 42; x += 4.5) { const y = 53.4 - Math.abs(x - 27) * 0.06; ell(x, y - 0.3, 0.8, 0.8, "#4d8ae0", 0); }
    line([[22, 58.4], [27, 58.8], [32, 58.4]], CER[1], 2);
  });
  const apples = layer(() => {
    ell(49, 52, 9, 8.5, apple);
    ell(55, 53, 6, 7.5, apple, 0);
    for (let i = 0; i < 40; i++) dot(42 + h2(i, 11) * 17, 46 + h2(i, 13) * 11, i % 3 ? "#ff9a70" : "#ffc85a");
    line([[52, 45], [52, 46], [51, 47.4]], "#4a0812", 2);
    seg(52, 45, 54, 40, 0.8, ["#4a2410", "#6e3a1c", "#a86a32"]);
    poly([[54, 42], [58, 38], [61, 39], [59, 43]], M(["#1e4a20", "#2f6a2c", "#46923a", "#8cd24a"], "grain", 0.16), undefined, "d");
    line([[54.6, 41.8], [60.4, 39.2]], "#b4e474", 1);
    ell(45.6, 48.6, 1.8, 2.4, ["#ff9a8a", "#ffc4b4", "#fff0ea"], 0);
  });
  function render(f, t) {
    blit(bottle);
    blit(bowlBack);
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      pts.push([mouth[0] - 6 * u + Math.sin(u * 9 - t * 4) * 0.5 * u, mouth[1] + (44 - mouth[1]) * u * u * 0.55 + (44 - mouth[1]) * u * 0.45]);
    }
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1.4, cider, "#a8660c");
    line(pts.map(p => [p[0] - 0.4, p[1]]), GOLD[4], 2);
    for (let i = 0; i < 6; i++) { const p = pts[Math.floor((f / 3 + i * 2.5) % 15)]; dot(p[0], p[1], "#ffffff"); }
    const end = pts[14];
    for (let i = 0; i < 11; i++) {
      const r = 1.3 + Math.sin(t * 3 + i * 2.1) * 0.6;
      ell(end[0] - 7 + i * 1.45, 43.3 + (i % 3) * 0.6, r, r * 0.8, ["#ffc52e", "#ffe070", "#fff6b8", "#ffffff"], "#e09a14");
    }
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 4.8) % 16) / 16, s = i % 2 ? 1 : -1;
      fx(end[0] + s * u * (5 + i * 0.8), 42 - Math.sin(u * Math.PI) * (4 + i % 3 * 2.4), i % 3 ? "#ffc52e" : "#fff6b8", i % 4 ? 2 : 3);
    }
    blit(bowlFront);
    blit(apples);
    if (f % 16 < 6) star(46, 49, f % 16 < 3 ? 1.6 : 2.8, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return cider_bottle_glass_hi;
},
function(){
const buttered_rum_hi = (() => {
  // ホットバタードラム　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const RUM = ["#4a1c04", "#6e2c08", "#96440c", "#c06414", "#e48a20", "#ffb43c", "#ffd880"];
  const GLASS = ["#7a96c4", "#a8c4e8", "#d4e6fa", "#eef8ff", "#ffffff"];
  const rum = M(RUM.slice(1), "soft", 0.12), glass = M(GLASS, "grain", 0.05);
  const bark = M(["#3a1608", "#4a1e0c", "#7a3416", "#a85424", "#d07c3c", "#eca45c"], "wood", 0.3);
  const mug = layer(() => {
    shape(38, 29, 59, 55, (x, y, X, Y) => {
      const nx = (x - 44) / 14, ny = (y - 42) / 12, ix = (x - 44) / 8, iy = (y - 42) / 7;
      const o = nx * nx + ny * ny, i = ix * ix + iy * iy;
      if (x < 44 || o > 1 || i < 1) return 0;
      const q = (Math.sqrt(i) - 1) / (Math.sqrt(i) - 1 + 1 - Math.sqrt(o) || 1);
      let s = 0.62 - ny * 0.25;
      if (q < 0.2) s -= 0.32; else if (q > 0.55 && q < 0.75) s += 0.42; else if (q > 0.85) s -= 0.2;
      return glass(s, X, Y);
    });
    shape(10, 27, 47, 61, (x, y, X, Y) => {
      if (x < 11 || x > 46) return 0;
      const b = 57 + 3.5 * Math.sqrt(Math.max(0, 1 - ((x - 28.5) / 17.5) ** 2));
      if (y < 29 || y > b) return 0;
      const u = (x - 11) / 35;
      if (y > b - 4.2) {
        const cut = Math.abs(((x * 0.34) % 1) - 0.5) < 0.12;
        return glass((u < 0.3 ? 0.66 : u < 0.7 ? 0.36 : 0.12) + (cut ? 0.32 : 0) + (y < b - 3.6 ? 0.4 : 0), X, Y);
      }
      if (x < 13 || x > 44) return glass(x < 13 ? 0.7 - (x - 11) * 0.1 : (x - 44) * 0.2, X, Y);
      let s = 0.62 - (u - 0.3) * (u - 0.3) * 1.3 + (u < 0.25 ? 0.05 : 0) - (y - 45) * 0.008;
      s += Math.sin(u * 14 + y * 0.28) * 0.05;
      return rum(s, X, Y);
    });
    line([[16, 35], [16, 52]], "#ffe8b8", 3); line([[19, 36], [19, 39]], "#ffc86a", 2); line([[19, 42], [19, 51]], "#ffc86a", 2);
    line([[42.4, 36], [42.4, 51]], "#c06414", 2);
    ell(28.5, 30, 17.5, 5.5, glass);
    ell(28.5, 30.5, 15.5, 4.2, M(["#7a3408", "#96440c", "#c06414", "#e48a20", "#ffb43c"], "soft", 0.22), "#6e2c08");
    line([[13, 31.6], [20, 33.6], [28, 34.4], [37, 33.6], [44, 31.6]], "#ffd27a", 1);
    seg(38, 30, 50, 12, 2.4, bark);
    line([[37.4, 28], [48.4, 11.6]], "#3a1608", 2); line([[39.6, 29.6], [50.8, 13]], "#eca45c", 1);
    ell(50.5, 11.5, 2.5, 2.5, bark);
    for (let i = 0; i < 16; i++) { const a = i * 0.55, r = 0.25 + i * 0.1; dot(50.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r, "#3a1608"); }
  });
  function render(f, t) {
    blit(mug);
    for (let i = 0; i < 10; i++) {
      const x = 22 + (i * 7) % 20 + Math.sin(t * 2 + i) * 0.6, y = 53 - ((f * 16 / N + i * 4.3) % 16);
      ell(x, y, i % 3 ? 0.55 : 0.85, i % 3 ? 0.55 : 0.85, "#ffc456", 0);
      dot(x - 0.2, y - 0.25, "#fff0c0");
    }
    const melt = (1 - Math.cos(t)) / 2;
    ell(25, 31, 6 + melt * 6, 2 + melt * 1.4, M(["#e8a418", "#ffc21f", "#ffd84a", "#ffee8c"], "soft", 0.3), 0);
    for (let i = 0; i < 6; i++) dot(25 + Math.cos(i * 1.1 + t) * (5 + melt * 5.4), 31 + Math.sin(i * 1.1 + t) * (1.6 + melt), "#fff6c0");
    const w = 6.5 - melt * 2, h = 6 - melt * 2.5, cx = 25 + Math.sin(t) * 2;
    const c = [0, 1, 2, 3].map(i => [cx + Math.cos(t + i * Math.PI / 2) * w, 27.5 + melt * 2 + Math.sin(t + i * Math.PI / 2) * w * 0.4]);
    for (let i = 0; i < 4; i++) {
      const p = c[i], q = c[(i + 1) % 4];
      if (p[1] + q[1] > 2 * (27.5 + melt * 2) - 0.01) {
        poly([p, q, [q[0], q[1] + h], [p[0], p[1] + h]], M(p[0] + q[0] > 2 * cx + 1 ? ["#e8a418", "#ffd44a", "#ffe88a"] : ["#c8860e", "#e8a418", "#ffc83c"], "soft", 0.2), "#b06c0c", "v");
      }
    }
    poly(c, M(["#ffd84a", "#ffe466", "#fff09a", "#fff9c8", "#fffdea"], "grain", 0.12), "#cf8d1e", "d");
    // 湯気
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 32; i++) {
        const q = i / 2, y = 22 - q;
        if ((q + 32 - f * 32 / N - k * 5 + 32) % 16 > 9 || y < 4) continue;
        const x = 15 + k * 9 + Math.sin(q * 0.42 - t * 2 + k * 2) * 2.4;
        fx(x, y, "#ffffff", i % 5 ? 3 : 2); fx(x + 1.1, y, "#c8cce4", 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return buttered_rum_hi;
},
function(){
const honey_lemonade_jar_hi = (() => {
  // はちみつレモンの仕込み湯　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const MUG = ["#124450", "#1f6a78", "#2e8e96", "#46b4b0", "#76d4c4", "#b8f0dc", "#e4fff4"];
  const WOOD = ["#4a2410", "#6e3a1c", "#9c5a2a", "#c98440", "#eab264", "#ffd894"];
  const glaze = M(MUG.slice(1), "soft", 0.1), wood = M(WOOD.slice(1), "woodh", 0.28);
  const honey = ["#a8660c", "#cf8d1e", "#ffcb3d", "#fff09a", "#fffbe0"];
  const mug = layer(() => {
    shape(36, 33, 60, 58, (x, y, X, Y) => {
      const nx = (x - 43) / 14, ny = (y - 45) / 11.5, ix = (x - 43) / 8, iy = (y - 45) / 6;
      const o = nx * nx + ny * ny, i = ix * ix + iy * iy;
      if (x < 43 || o > 1 || i < 1) return 0;
      const q = (Math.sqrt(i) - 1) / (Math.sqrt(i) - Math.sqrt(o) || 1);
      return glaze(0.6 - ny * 0.3 + (q > 0.55 && q < 0.75 ? 0.3 : q < 0.18 ? -0.3 : 0), X, Y);
    });
    poly([[8, 35], [47, 35], [47, 52], [44, 58], [36, 61], [19, 61], [11, 58], [8, 52]], glaze, undefined, "h");
    line([[12.4, 40], [12.4, 52], [15, 56.6]], "#e4fff4", 3);
    line([[11, 56.4], [19, 59.2], [28, 59.8], [36, 59.2], [44, 56.4]], MUG[1], 2);
    line([[9, 42], [18, 44], [28, 44.6], [38, 44], [46, 42]], "#b8f0dc", 2);
    for (let x = 14; x < 45; x += 9) {
      ell(x, 50, 3.2, 3.2, M(["#c87808", "#e8a418", "#ffd84a", "#fff09a"], "grain", 0.14));
      ell(x, 50, 2.3, 2.3, "#fff9c8", 0);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ell(x + Math.cos(a) * 1.2, 50 + Math.sin(a) * 1.2, 0.72, 0.72, "#ffd84a", 0); }
      dot(x, 50, "#ffffff");
    }
    ell(27.5, 35, 19.5, 7, M(MUG.slice(2), "grain", 0.08));
    line([[10, 36.6], [16, 40], [27, 41.4], [39, 40], [45, 36.6]], "#e4fff4", 1);
    ell(27.5, 35.5, 17, 5.4, M(["#b8700a", "#d8900e", "#f2ae1a", "#ffc83c", "#ffe070"], "soft", 0.3), "#1f6a78");
  });
  const lemon = layer(() => {
    ell(19, 35, 8, 4, M(["#c89408", "#e8b010", "#ffd21f", "#ffe860"], "stone", 0.3), "#a8760c");
    ell(19, 35, 6.6, 3.1, "#fff6c8", 0);
    ell(19, 35, 5.6, 2.5, M(["#f4c820", "#ffd838", "#ffe466", "#fff4a0"], "brush", 0.4), 0);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.3;
      line([[19, 35], [19 + Math.cos(a) * 5.8, 35 + Math.sin(a) * 2.7]], "#fff6c8", 2);
    }
    ell(19, 35, 1.2, 0.8, "#ffffff", 0);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.7; dot(19 + Math.cos(a) * 3.4, 35 + Math.sin(a) * 1.6, "#fffbe0"); }
  });
  function render(f, t) {
    const sink = (1 - Math.cos(t)) / 2;
    blit(mug);
    blit(lemon, 0, Math.sin(t * 2) * 0.8);
    blit(lemon, 17, 2 + Math.sin(t * 2 + 2) * 0.8);
    const hx = 34 + sink * -2, hy = 17 + sink * 10;
    seg(hx + 2, hy - 2, hx + 21, hy - 11 + sink, 1.7, wood);
    ell(hx + 21, hy - 11 + sink, 2.1, 2.1, wood);
    const A = -0.45, ux = Math.cos(A), uy = Math.sin(A);
    seg(hx - 5 * ux, hy - 5 * uy, hx + 3 * ux, hy + 3 * ux * uy, 5, wood);
    for (const k of [-4.6, -2.3, 0, 2.3]) {
      const px = hx + k * ux, py = hy + k * uy;
      line([[px + uy * 4.6, py - ux * 4.6], [px - uy * 4.6, py + ux * 4.6]], "#5a2c12", 2);
      line([[px + uy * 4.4 + 0.6, py - ux * 4.4], [px - uy * 4.4 + 0.6, py + ux * 4.4]], "#ffd894", 1);
    }
    ell(hx - 2.4, hy + 1.6, 3.4, 2.6, M(honey.slice(0, 4), "soft", 0.3), 0);
    const sx = hx - 3, sy = hy + 6;
    for (let y = sy; y < 35; y += 0.4) {
      const x = sx + Math.sin(y * 0.6 - t * 3) * 0.6;
      dot(x - 0.5, y, "#cf8d1e"); dot(x, y, "#ffcb3d"); dot(x + 0.5, y, "#ffe466", 1);
      if (((y - f) % 6 + 6) % 6 < 0.5) dot(x, y, "#ffffff");
    }
    ell(sx, sy, 2.4, 2.7, honey, "#8a5412");
    dot(sx - 0.8, sy - 0.8, "#ffffff");
    ell(sx, 35, 3.6 + Math.sin(t * 3), 1.5, ["#ffcb3d", "#ffe466", "#fff09a"], "#cf8d1e");
    ell(sx, 35, 1.6, 0.7, "#fffbe0", 0);
    for (const [bx, ph] of [[13, 0], [23, 2.4]]) {
      for (let k = 0; k < 36; k++) {
        const i = k / 2;
        if ((i + 36 - f * 36 / N + ph * 3) % 18 > 11) continue;
        const a = i * 0.45 - t * 2 + ph, x = bx + Math.sin(a) * (1 + i * 0.16), y = 26 - i;
        fx(x, y, "#ffffff", k % 5 ? 3 : 2); fx(x + 1.1, y, "#c8cce4", 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return honey_lemonade_jar_hi;
},
function(){
const lamp_alley_night_hi = (() => {
  // ガス灯の石畳路地　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const WALL = ["#10122c", "#1a1c40", "#272a56", "#383c6e", "#4c5288", "#646ca4"];
  const SILL = "#6a70a4", INK = "#101230";
  // れんが壁（消失点に向かって目地が傾く）
  const brick = (ramp, slope) => {
    const m = M(ramp, "stone", 0.3);
    return (v, x, y) => {
      const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z + (lx - 34) * slope;
      const row = Math.floor(ly / 2.6), col0 = (lx + (row & 1) * 2.4) / 4.8;
      const seam = ly / 2.6 - row < 0.17 || col0 - Math.floor(col0) < 0.09;
      const edge = !seam && ly / 2.6 - row < 0.34;
      return m(v * 0.8 + (h2(row, Math.floor(col0)) - 0.5) * 0.3 + (seam ? -0.34 : edge ? 0.14 : 0), x, y);
    };
  };
  const base = layer(() => {
    const sky = M(["#0c1234", "#141c48", "#1e2c66", "#2c4488", "#4664a8"], "grain", 0.1);
    poly([[6, 14], [9, 9], [14, 6], [54, 6], [59, 9], [62, 14], [62, 58], [58, 62], [10, 62], [6, 58]], (v, x, y) => sky(Math.min(1, ((y + 0.5) / Z - 8) / 30), x, y));
    ell(38, 11, 3.1, 3.1, M(["#d8c480", "#e8d890", "#fff0b0", "#fffbe0"], "stone", 0.3), 0);
    ell(40, 10, 2.5, 2.5, M(["#141c48", "#1e2c66"], "grain", 0.2), 0);
    poly([[25, 36], [25, 26], [31, 21], [37, 26], [37, 36]], brick(["#181a40", "#232550", "#32346a"], 0), INK, 0.6);
    line([[25, 26], [31, 21], [37, 26]], "#54589c", 2);
    box(29, 27, 3.2, 4.2, "#ffcb6a", INK); line([[30.6, 27], [30.6, 31]], "#8a4a14", 1);
    poly([[6, 12], [17, 10], [25, 24], [25, 42], [6, 56]], brick(WALL.slice(1), 0.24), INK, 0.62);
    poly([[62, 14], [50, 11], [38, 25], [38, 40], [62, 56]], brick(WALL.slice(0, 5), -0.24), INK, 0.58);
    line([[7, 12], [17, 10], [25, 24]], "#7078b0", 2); line([[61, 14], [50, 11], [38, 25]], "#5a609a", 2);
    // 石段
    const stone = M(["#1e2248", "#2c3060", "#3c4272", "#50578c", "#6a72a8"], "stone", 0.4);
    poly([[25, 34], [38, 34], [62, 56], [58, 62], [10, 62], [6, 58], [6, 56], [25, 42]], stone, INK, "v");
    for (const [y, a, b] of [[36, 24, 38], [40, 21, 42], [45, 17, 47], [51, 12, 53], [57, 8, 58]]) {
      const e = Math.min(61, b + (y - 36) * 0.3);
      line([[a, y], [e, y]], "#8c94c8", 2);
      line([[a, y + 0.9], [e, y + 0.9]], "#10122c", 2);
      for (let x = a + 3; x < e - 1; x += 5.4) line([[x + (y % 3), y + 1.6], [x + (y % 3) - 0.3, y + 3.4]], "#1a1c40", 1);
    }
    for (let i = 0; i < 40; i++) dot(12 + h2(i, 21) * 44, 37 + h2(i, 23) * 23, i % 3 ? "#646ca4" : "#1e2248");
    seg(48, 26, 48, 52, 1.2, ["#0c0c1c", "#232038", "#4a466a", "#7a76a0"]);
    box(45, 51, 6, 3, M(["#181430", "#2c2a48", "#4a466a"], "brush", 0.2));
    ell(48, 33, 2, 1, ["#232038", "#4a466a", "#7a76a0"]);
  });
  const glass = (x, y, w, h, on) => {
    box(x, y, w, h, on ? M(["#d88a20", "#f0a830", "#ffc450", "#ffe088"], "soft", 0.3) : M(["#1a1e40", "#2a3058", "#404878"], "grain", 0.2), INK, "v");
    if (on) line([[x + 0.3, y + 0.5], [x + w - 0.3, y + 0.5]], "#fff6b0", 2);
    else line([[x + 0.8, y + h - 1], [x + w - 1, y + 1]], "#5a64a0", 1);
    line([[x + w / 2, y], [x + w / 2, y + h]], "#6a3610", 2);
    line([[x, y + h / 2], [x + w, y + h / 2]], "#6a3610", 2);
    box(x - 1, y + h, w + 2, 1.2, SILL, INK);
    box(x - 0.6, y - 1.2, w + 1.2, 1, "#4c5288", INK);
  };
  function render(f, t) {
    blit(base);
    for (const [x, y, p] of [[27, 10, 0], [35, 14, 2], [41, 9, 4], [31, 20, 1], [44, 19, 3], [23, 8, 5], [46, 8, 2.5]]) {
      const on = (f + p * 8) % 24 < 18;
      dot(x, y, on ? "#fff6d0" : "#8fa0e0");
      if (on && (f + p * 8) % 24 < 5) star(x, y, 1.1, "#8fa0e0");
    }
    glass(10, 18, 5, 7, true);
    glass(12, 30, 5, 6, f % 48 < 30);
    glass(54, 22, 4, 7, true);
    glass(46, 24, 4, 5, false);
    glass(52, 36, 5, 6, f % 48 > 10);
    const fl = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0][f % 12];
    // 足元の灯りだまり
    shape(33, 48, 58, 59, (x, y, X, Y) => {
      const d = ((x - 45) / (11.5 - fl)) ** 2 + ((y - 53.4) / 4.4) ** 2;
      const i = Y * size + X;
      if (d > 1 || !tg[i]) return 0;
      return d < 0.22 ? mix(tg[i], C("#f0c070"), 0.6) : d < 0.56 ? mix(tg[i], C("#d8a068"), 0.45) : ((X + Y) & 1) ? mix(tg[i], C("#b08060"), 0.36) : 0;
    }, 0);
    seg(48, 40, 48, 52, 1.2, ["#0c0c1c", "#232038", "#6a5a70", "#b08a70"], 0);
    // 灯の光の輪
    shape(38, 10, 58, 31, (x, y, X, Y) => {
      const d = Math.hypot(x - 48, y - 20.5), i = Y * size + X;
      if (d > 10 - fl || !tg[i]) return 0;
      if (d < 6.4) return mix(tg[i], C("#ffc868"), 0.42);
      return ((X + Y) & 1) && d < 8.4 ? mix(tg[i], C("#e8a850"), 0.4) : (X % 2 === 0 && Y % 2 === 0 ? mix(tg[i], C("#c89848"), 0.4) : 0);
    }, 0);
    poly([[44, 17], [52, 17], [51, 26], [45, 26]], fl ? ["#e89a20", "#ffc040", "#ffe070", "#fff0a8"] : ["#ffb428", "#ffdc50", "#fff6b0", "#fffce0"], "#181430", "v");
    ell(48, 22.4, 1.7, 2.6 - fl * 0.4, ["#ffdc50", "#fff6b0", "#ffffff"], 0);
    line([[46, 17.4], [46.6, 25.6]], "#8a4a14", 1); line([[50, 17.4], [49.4, 25.6]], "#8a4a14", 1);
    poly([[42, 17.2], [48, 12], [54, 17.2]], M(["#181430", "#2c2a48", "#4a466a", "#7a76a0"], "brush", 0.2));
    ell(48, 11.4, 1.1, 1.1, ["#8a5412", "#ffcb3d", "#fff09a"]);
    box(44.6, 25.8, 6.8, 1.4, "#181430", 0); line([[45, 26], [51, 26]], "#5a567c", 1);
    // 黒猫の影
    const cx = 2 + f * 1.25;
    if (f > 3 && f < 46) {
      const cy = 50, gait = Math.floor(f / 3) % 2;
      shape(cx - 11, cy - 9, cx + 12, cy + 6.5, (x, y) => {
        if (x < 7 || x > 61) return 0;
        const dx = x - cx, dy = y - cy;
        const body = (dx / 6.4) ** 2 + (dy / 3.2) ** 2 <= 1, head = (dx - 7) ** 2 + (dy + 3) ** 2 <= 10.5;
        const ear = dy >= -7.8 && dy < -5 && [5, 9].some(e => Math.abs(dx - e) < (dy + 7.8) * 0.55);
        let leg = false;
        [-4, -2, 2, 4].forEach((lx, i) => { const s = (i + gait) % 2; if (dy > 1 && dy < 5.6 && Math.abs(dx - lx - (dy > 3.4 ? s : 0)) < 0.65) leg = true; });
        const tx = -8.4 + (dy + 6) * (dy + 6) * 0.04 + Math.sin(t * 4) * 0.4 * Math.max(0, -dy - 2) / 3;
        const tail = dy > -7 && dy < 0 && Math.abs(dx - tx) < 1;
        return body || head || ear || leg || tail ? C(body && dy < -1.8 && dx < 4 ? "#1c1a3a" : "#07060f") : 0;
      }, 0);
      if (cx + 9 < 61 && cx + 6 > 7) { dot(cx + 6, cy - 3.2, "#c8ff5a"); dot(cx + 9, cy - 3.2, "#c8ff5a"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return lamp_alley_night_hi;
},
function(){
const lava_forge_cavern_hi = (() => {
  // 溶岩の大鍛冶洞　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const ROCK = ["#12080e", "#1e1018", "#341c24", "#4e2a2c", "#6e3c34", "#8e5440", "#b4704c"];
  const LAVA = ["#7a1004", "#a81c08", "#e03c08", "#ff7010", "#ffb020", "#ffe860", "#fff8c0"];
  const IRON = ["#14141e", "#22222e", "#3c3e52", "#5c6078", "#8a90a8", "#c4cadc", "#eef2ff"];
  const rock = M(ROCK.slice(1), "stone", 0.55), rockD = M(ROCK.slice(0, 6), "stone", 0.55), iron = M(IRON.slice(1, 6), "brush", 0.16), lava = M(LAVA.slice(1), "soft", 0.18);
  const cave = layer(() => {
    poly([[6, 18], [10, 9], [19, 6], [34, 5], [50, 6], [59, 11], [62, 22], [62, 56], [57, 62], [11, 62], [6, 56]], rock);
    const glow = M(["#1c0810", "#2a0e16", "#3a1418", "#551c18", "#7a2c18", "#a84418"], "stone", 0.34);
    poly([[10, 22], [15, 13], [26, 10], [44, 10], [55, 16], [58, 28], [58, 50], [10, 50]], (v, x, y) => {
      const ly = (y + 0.5) / Z, lx = (x + 0.5) / Z;
      return glow(Math.max(0, (ly - 12) / 38) + Math.max(0, 0.22 - Math.abs(lx - 33) / 100) * (ly > 28 ? 1 : 0), x, y);
    }, "#1e1018");
    for (const [a, b, c] of [[14, 9, 8], [23, 7, 6], [47, 8, 9], [55, 13, 6], [39, 8, 4], [30, 7, 3]]) {
      poly([[a - 3, b], [a + 3, b], [a, b + c]], rock, "#1e1018");
      line([[a - 1.4, b + 1], [a - 0.2, b + c - 1.4]], ROCK[5], 1);
    }
    for (const p of [[[14, 24], [17, 30], [15, 36]], [[50, 18], [53, 24], [52, 30]], [[30, 14], [33, 19], [31, 23]], [[40, 15], [44, 22]]]) line(p, "#12080e", 1);
    for (let y = 9; y < 23; y += 2.6) {
      const even = Math.round(y / 2.6) % 2;
      box(18.4 - (even ? 0 : 0.5), y, even ? 1.2 : 2.2, 3, M(IRON.slice(2, 7), "brush", 0.2), "#14141e");
    }
    ell(19, 26, 3.1, 3.1, iron, "#22222e"); ell(19, 26, 1.4, 1.4, "#3a1418", 0);
  });
  const fore = layer(() => {
    poly([[6, 46], [13, 49], [15, 56], [10, 62], [6, 56]], rock);
    poly([[62, 45], [55, 50], [52, 58], [57, 62], [62, 56]], rockD);
  });
  const anvil = layer(() => {
    poly([[21, 53], [25, 46], [45, 46], [49, 53], [45, 58], [25, 58]], M(ROCK.slice(2), "stone", 0.6));
    line([[27, 50], [31, 54], [29, 57]], ROCK[1], 1); line([[41, 49], [43, 54]], ROCK[1], 1);
    poly([[29, 41], [41, 41], [39, 44], [45, 47], [25, 47], [31, 44]], iron, undefined, "h");
    poly([[14, 33], [22, 32], [47, 32], [47, 38], [41, 42], [28, 42], [24, 38], [18, 36]], iron, undefined, "v");
    line([[15, 33], [46, 33]], IRON[6], 2); line([[24, 37.6], [46, 37.6]], IRON[1], 1); line([[24, 38.4], [46, 38.4]], IRON[4], 1);
    ell(43, 34.8, 1, 0.8, IRON[0], 0);
    line([[25, 46], [45, 46]], "#ff7010", 2); line([[29, 58], [43, 58]], "#a84418", 2);
  });
  function render(f, t) {
    blit(cave);
    shape(8, 46, 60, 60, (x, y, X, Y) => {
      const topY = 49 + Math.sin(x * 0.35 + t) * 1.2;
      if (y < topY || y > 59 - (x < 12 || x > 56 ? 2 : 0)) return 0;
      if (y < topY + 0.6) return C(LAVA[6]);
      if (y < topY + 1.2) return C(LAVA[5]);
      const v = Math.sin(x * 0.42 - t * 2 + y * 0.6) + Math.sin(x * 0.17 + t - y * 0.9);
      if (v < -1.35) return C("#3a1010");
      return lava(0.42 + v * 0.27, X, Y);
    }, "#1e1018");
    blit(fore);
    for (const [bx, p] of [[18, 0], [48, 17], [27, 33]]) {
      const u = (f + p) % 24;
      if (u < 14) { ell(bx, 55, 1 + u / 5, 0.8 + u / 8, LAVA.slice(3), "#a81c08"); dot(bx - u / 14, 54.6 - u / 16, "#ffffff"); }
      else if (u < 19) for (const s of [-1, 0, 1]) fx(bx + s * (u - 12), 53 - (u - 13) - (s === 0 ? 2 : 0), "#ffe860", 3);
    }
    blit(anvil);
    const u = f % 24;
    const hot = u >= 10 && u < 16;
    box(27, 30, 13, 2.2, hot ? M(["#ffb020", "#ffe860", "#fff8c0"], "soft", 0.3) : M(["#e03c08", "#ff7010", "#ffb020"], "soft", 0.3), "#a81c08", "v");
    line([[29, 30.4], [37, 30.4]], "#fff6b0", 2);
    const ang = u < 8 ? 0.75 + u * 0.04 : u < 10 ? [0.6, 0.0][u - 8] : u < 14 ? (u - 10) * 0.03 : 0.1 + (u - 14) * 0.065;
    const px = 52, py = 30, hx = px - Math.cos(ang) * 18, hy = py - 3 - Math.sin(ang) * 18;
    seg(px, py - 1, hx, hy, 1.3, ["#4a2410", "#6e3a1c", "#9c5a2a", "#c98440", "#eab264"]);
    for (let k = 0.08; k < 0.34; k += 0.07) dot(px + (hx - px) * k, py - 1 + (hy - py + 1) * k, "#4a2410", 3);
    poly(rot([[hx - 4, hy - 6], [hx + 4, hy - 6], [hx + 4, hy + 4], [hx - 4, hy + 4]], hx, hy, ang), iron, undefined, "h");
    line(rot([[hx - 4, hy - 3.6], [hx + 4, hy - 3.6]], hx, hy, ang), IRON[1], 2);
    line(rot([[hx - 4, hy + 2], [hx + 4, hy + 2]], hx, hy, ang), IRON[1], 2);
    line(rot([[hx - 3.6, hy + 3.4], [hx + 3.6, hy + 3.4]], hx, hy, ang), "#ff9040", 2);
    if (u >= 10 && u < 18) {
      const d = u - 9;
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (0.05 + i * 0.07), r = d * (1.8 + i % 3 * 0.7);
        const x = 33 + Math.cos(a) * r, y = 29 + Math.sin(a) * r + d * d * 0.18;
        if (x < 4 || x > 64) continue;
        fx(x, y, d < 4 ? "#ffffff" : "#ffe860", i % 3 ? 2 : 3); fx(x - Math.cos(a), y - Math.sin(a), "#ffb020", 2); fx(x - Math.cos(a) * 1.8, y - Math.sin(a) * 1.8, "#ff7010", 2);
      }
      if (d < 3) star(33, 28, 5, "#ffe860");
    }
    for (let i = 0; i < 9; i++) {
      const y = 46 - ((f + i * 8) % 24) * 1.1;
      fx(11 + i * 5.8 + Math.sin(t * 2 + i) * 2, y, i % 2 ? "#ffb020" : "#ff7010", i % 3 ? 2 : 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return lava_forge_cavern_hi;
},
function(){
const world_tree_hamlet_hi = (() => {
  // 大樹の根元の村　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const BARK = ["#24140c", "#3a2016", "#5c3420", "#7e4c2c", "#a2683a", "#c48c50"];
  const LEAF = ["#0e2c24", "#143c30", "#1f5c38", "#34823c", "#5cac44", "#9cd456", "#d0ee7c"];
  const bark = M(BARK.slice(1), "wood", 0.34), leaf = M(LEAF.slice(1, 6), "stone", 0.34), plaster = M(["#8a6a44", "#b08a5c", "#d8b078", "#f2d29c", "#fff0c4"], "stone", 0.2);
  const trunk = layer(() => {
    ell(34, 55, 25, 5.5, M(["#22442a", "#2c5432", "#41753a", "#609c42", "#88bc4e"], "stone", 0.34));
    poly([[24, 20], [44, 20], [43, 34], [47, 44], [58, 56], [48, 55], [44, 58], [39, 49], [34, 59], [29, 50], [24, 57], [20, 54], [10, 56], [21, 43], [25, 34]], bark, undefined, "h");
    for (const p of [[[29, 24], [30, 36], [26, 48], [22, 54]], [[39, 24], [37, 36], [42, 48], [47, 53]], [[34, 30], [33, 36]], [[34, 50], [34, 56]], [[25.6, 34], [23, 44], [17, 53]], [[42, 33], [45, 45], [53, 54]]]) {
      line(p, BARK[0], 2); line(p.map(q => [q[0] + 0.8, q[1]]), BARK[4], 1);
    }
    line([[31, 24], [32, 34], [29, 46]], BARK[5], 1);
    ell(27, 33, 1.6, 2.2, ["#24140c", "#3a2016", "#5c3420"]);
    ell(34, 44, 4.2, 4.7, ["#c87808", "#ffcb50", "#fff0a0"], BARK[0]);
    box(30, 44, 8, 5, M(["#c87808", "#f0a830", "#ffcb50", "#ffe488"], "wood", 0.2), 0, "v");
    line([[30, 49], [30, 43], [32, 40], [36, 40], [38, 43], [38, 49]], BARK[0], 2);
    line([[34, 40.4], [34, 49]], "#8a4a0c", 2); dot(33, 45, BARK[0]); dot(35, 45, BARK[0]);
    for (const x of [13, 18, 45, 52]) { line([[x, 56.6], [x - 1, 54.4]], "#88bc4e", 2); line([[x + 1, 56.6], [x + 2, 54.8]], "#b8dc6c", 1); }
  });
  const clumps = [[15, 22, 9, 7], [53, 22, 9, 7], [21, 16, 11, 8], [47, 16, 11, 8], [34, 14, 13, 8], [27, 22, 9, 6], [42, 22, 9, 6]].map((c, i) => layer(() => {
    ell(c[0], c[1], c[2], c[3], leaf, "#0e2c24");
    // 葉の房
    for (let k = 0; k < 40; k++) {
      const a = k * 2.4 + i, r = Math.sqrt((k + 0.5) / 40);
      const x = c[0] + Math.cos(a) * r * (c[2] - 0.6), y = c[1] + Math.sin(a) * r * (c[3] - 0.6);
      const lit = (c[0] - x) / c[2] * 0.45 + (c[1] - y) / c[3] * 0.55;
      const n = lit > 0.35 ? 3 : lit > -0.05 ? 2 : 1;
      ell(x, y, 1.5, 1.05, [LEAF[n], LEAF[n + 1], LEAF[n + 2]], n > 2 ? 0 : LEAF[1]);
    }
  }));
  const house = (x, y, w, roof, seed) => layer(() => {
    box(x, y, w, 9, plaster, undefined, "h");
    line([[x + 0.4, y + 8.4], [x + w - 0.4, y + 8.4]], "#6a4a2c", 2);
    line([[x + 1, y + 1], [x + 1, y + 8]], "#7e4c2c", 2); line([[x + w - 1, y + 1], [x + w - 1, y + 8]], "#7e4c2c", 2);
    const tile = M(roof, "grain", 0.14);
    poly([[x - 3, y + 1], [x + w / 2, y - 7], [x + w + 3, y + 1]], (v, px, py) => {
      const lx = (px + 0.5) / Z, ly = (py + 0.5) / Z, row = Math.floor((ly - y) / 1.7);
      const q = (ly - y) / 1.7 - row, k = (((lx + (row & 1) * 1.1) / 2.2) % 1 + 1) % 1;
      return tile(v * 0.9 + (q > 0.7 ? -0.3 : q < 0.3 ? 0.16 : 0) + (k < 0.16 ? -0.2 : 0), px, py);
    });
    ell(x + w / 2 + (seed % 2 ? 2 : -2), y - 4.6, 1.3, 0.8, ["#41753a", "#88bc4e", "#b8dc6c"], 0);
  });
  const houses = [
    [10, 45, 11, ["#5a100c", "#8e241c", "#c2382a", "#ee6040", "#ff9468"], 0],
    [47, 45, 11, ["#102a52", "#1f4a86", "#2b6fc0", "#54a0e8", "#98ccff"], 9],
    [22, 51, 8, ["#5a340a", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], 17]
  ].map(h => ({ x: h[0], y: h[1], w: h[2], ph: h[4], L: house(h[0], h[1], h[2], h[3], h[4]) }));
  function render(f, t) {
    blit(trunk);
    const br = Math.sin(t) * 0.9;
    clumps.forEach((L, i) => blit(L, i < 4 ? (i % 2 ? br : -br) : 0, i >= 4 ? Math.sin(t * 2 + i) * 0.3 : 0));
    for (const [x, y, p] of [[20, 12, 0], [44, 9, 12], [52, 24, 24], [31, 18, 36]]) {
      const u = (f + p) % 48;
      if (u < 18) {
        star(x, y, u < 5 || u > 13 ? 1.4 : 2.8, "#fff6a0");
        for (let i = 1; i < 5; i++) fx(x + i * 1.3, y + i * 2.2, "#f4ffa0", 2);
      }
    }
    for (const h of houses) {
      blit(h.L);
      const lit = (f + h.ph) % 24 < 18, cx = h.x + h.w / 2, cy = h.y + 4;
      ell(cx, cy, 2.9, 2.9, lit ? ["#ffc838", "#ffe060", "#fff6b0"] : ["#d88a20", "#f0a830", "#ffc860"], "#5c3420");
      line([[cx - 2.6, cy], [cx + 2.6, cy]], "#8a4a0c", 2); line([[cx, cy - 2.6], [cx, cy + 2.6]], "#8a4a0c", 2);
      if (lit) line([[cx - 3, h.y + 8], [cx + 3, h.y + 8]], "#ffe488", 1);
    }
    line([[34, 50], [36, 53], [35, 56], [39, 59]], "#e8d0a0", 4);
    line([[33, 50], [35, 53], [34, 56], [38, 59]], "#c8a870", 2);
    for (let i = 0; i < 5; i++) dot(34.2 + (i % 3) * 1.4, 50.6 + i * 2, "#a88858");
    for (let i = 0; i < 9; i++) {
      const bx = [11, 18, 27, 41, 52, 57, 45, 14, 55][i], by = [38, 33, 38, 34, 32, 40, 52, 50, 56][i];
      const x = bx + Math.sin(t + i * 2.3) * 3, y = by + Math.cos(t * 2 + i) * 2;
      if ((f + i * 5) % 16 < 11) {
        fx(x, y, "#f4ff8c", 3);
        if ((f + i * 5) % 16 < 6) { for (const [dx, dy] of [[1.1, 0], [-1.1, 0], [0, -1.1], [0, 1.1]]) fx(x + dx, y + dy, "#b8e040", 2); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return world_tree_hamlet_hi;
}
]);
