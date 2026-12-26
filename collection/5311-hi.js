window.pixelBatch("5311-hi",[
function(){
const pollen_grain_hi = (() => {
  // とげとげの花粉粒　12fps・48コマ
  const S = 72, PAD = 2, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const rim = mat(["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea"], "metal");
  const field = mat(["#6aa8d8", "#94ccee", "#b8e2f8", "#d6f2ff", "#eefaff", "#ffffff"], "soft", { bv: 0 });
  const pol = mat(["#4a2808", "#8a5412", "#c07c18", "#eaaa2c", "#ffcb3d", "#ffe57a", "#fff6c0"], "stone", { d: 0.035 });

  function scene(f, t) {
    part(() => {
      ell(34, 34, 29.5, 29.5, rim, { k: 0, f: (x, y) => 0.5 - (x + y - 68) * 0.008 });
      ell(34, 34, 28.4, 28.4, rim, { k: 0, f: (x, y) => 0.34 + (x + y - 68) * 0.007 });
      ell(34, 34, 26.6, 26.6, rim, { k: 0, v: -0.38 });
      ell(34, 34, 26, 26, field, { k: 0, f: (x, y) => { const d = Math.hypot(x - 31, y - 31); return (d < 21 ? 0.86 - d * 0.004 : 0.66 - (d - 21) * 0.012); } });
      for (let a = 0; a < 40; a++) { const th = a * TAU / 40; line(34 + Math.cos(th) * 27, 34 + Math.sin(th) * 27, 34 + Math.cos(th) * 28.2, 34 + Math.sin(th) * 28.2, rim, a % 5 ? 0.62 : 0.9, 0.22); }
      curve([[13, 24], [18, 16.5], [25, 12]], field, 1, 0.55);
    }, { key: "scope", bev: 3 });
    for (const q of [[15, 24], [20, 50], [48, 17], [52, 26], [24, 15]]) {
      const y = q[1] + Math.sin(t * TAU + q[0]);
      glint(q[0], y, 0.8, M.gold, 0.7); glint(q[0] - 0.2, y - 0.2, 0.3, M.gold, 1);
    }
    const grow = f < 8 ? 0 : f < 30 ? ease((f - 8) / 22) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const gx = 31, gy = 31;
    if (grow > 0.02) part(() => {
      let px = gx + 9, py = gy + 9;
      const L = grow * 18;
      for (let k = 1; k <= 8; k++) {
        const v = k / 8 * L;
        const x = gx + 9 + v * 0.8, y = gy + 9 + v * 0.55 + Math.sin(v * 0.35) * 2.5 * grow;
        tube(px, py, x, y, 3.4, 3, pol, 0.14);
        px = x; py = y;
      }
      ell(px, py, 3.6, 3.6, pol, { v: 0.14, gl: 0.3 });
      for (let k = 1; k <= 5; k++) {
        const v = k / 6 * L;
        ell(gx + 9 + v * 0.8, gy + 9 + v * 0.55 + Math.sin(v * 0.35) * 2.5 * grow + 0.6, 0.8, 0.65, pol, { k: 0, v: -0.14 });
      }
    });
    const rot = t * TAU / 4;
    part(() => {
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16 + rot;
        const x = gx + Math.cos(a) * 14, y = gy + Math.sin(a) * 14;
        const s = Math.sin(a), c = Math.cos(a);
        const light = 0.56 - (s + c) * 0.18;
        poly([[x - s * 2.8, y + c * 2.8], [gx + c * 18.8, gy + s * 18.8], [x + s * 2.8, y - c * 2.8]], pol, light);
        line(x - s * 0.6, y + c * 0.6, gx + c * 17.6, gy + s * 17.6, pol, light + 0.24, 0.35);
      }
    }, { bev: 1 });
    part(() => {
      ell(gx, gy, 15, 15, pol, { gl: 0.16 });
      for (let k = 0; k < 40; k++) {
        const lat = Math.asin(-0.9 + 1.8 * ((k * 0.618) % 1)), lon = k * 2.4 + t * TAU;
        const z = Math.cos(lat) * Math.cos(lon);
        if (z < 0.3) continue;
        const x = gx + Math.cos(lat) * Math.sin(lon) * 14, y = gy + Math.sin(lat) * 14;
        const nx = (x - gx) / 15, ny = (y - gy) / 15, v = 0.66 - (nx + ny) * 0.24;
        const r = 0.7 + z * 0.75;
        ell(x + 0.45, y + 0.55, r, r, pol, { k: 0, v: v - 0.88 });
        ell(x, y, r, r, pol, { k: 0.5, v: v - 0.52 });
      }
      curve([[gx - 9, gy - 3], [gx - 7, gy - 8], [gx - 3, gy - 10]], pol, 1, 0.55);
      ell(gx - 9.4, gy - 0.6, 0.7, 0.7, pol, { k: 0, v: 0.42 });
    }, { bev: 2 });
    if (f % 24 < 8) spark(48, 14, f % 24 < 4 ? 2 : 1, M.gold);
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pollen_grain_hi;
},
function(){
const planaria_hi = (() => {
  // 再生するプラナリア　12fps・72コマ
  const S = 72, PAD = 2, N = 72;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const flesh = mat(["#2a120c", "#4e2818", "#7c4422", "#a86830", "#c8883f", "#e2ac62", "#f8d498"], "stone", { d: 0.035 });
  const water = mat(["#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"], "none");

  function worm(hx, hy, len, ph, head, amp) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, x = hx - u * len;
      const y = hy + Math.sin(u * 5.5 - ph) * amp * (0.25 + u);
      const r = u < 0.08 ? 6 : u < 0.2 ? 5 : u < 0.7 ? 5.8 : Math.max(1.2, 5.8 - (u - 0.7) * 17);
      pts.push([x, y, r * clamp(len / 30, 0.75, 1)]);
    }
    part(() => {
      const y0 = pts[1][1], x0 = hx;
      if (head > 0.05) {
        const s = head;
        poly([[x0 + 10 * s, y0], [x0 + 3 * s, y0 - 7 * s], [x0 + 1 * s, y0 - 11 * s], [x0 - 3 * s, y0 - 5 * s], [x0 - 6, y0 - 3],
          [x0 - 6, y0 + 3], [x0 - 3 * s, y0 + 5 * s], [x0 + 1 * s, y0 + 11 * s], [x0 + 3 * s, y0 + 7 * s]], flesh, (lx, ly) => 0.64 - (ly - y0) * 0.014);
      }
      const bodyK = clamp(len / 30, 0.75, 1), tail = hx - len;
      shape(tail - 1.5, hy - 12, hx + 1, hy + 12, flesh, (lx, ly) => {
        const u = clamp((hx - lx) / len, 0, 1), i = Math.min(19, u * 20 | 0), k = u * 20 - i;
        const a = pts[i], b = pts[i + 1];
        const r = lx > hx - 1 ? Math.sqrt(Math.max(0, 1 - Math.pow((lx - hx + 1) / 2, 2))) * 6 * bodyK : a[2] + (b[2] - a[2]) * k;
        const n = (ly - (a[1] + (b[1] - a[1]) * k)) / (lx < tail ? r * Math.max(0, 1 - (tail - lx) / 1.5) : r);
        if (!(n >= -1 && n <= 1)) return null;
        return 0.62 - n * 0.2 - n * n * 0.12 + (n < -0.2 && n > -0.55 ? 0.12 : 0);
      });
      for (let i = 19; i > 2; i--) line(pts[i][0], pts[i][1] - 0.4, pts[i - 1][0], pts[i - 1][1] - 0.4, flesh, 0.45, 0.3);
      for (let i = 3; i < 19; i++) for (let j = 0; j < 3; j++) {
        const px = pts[i][0] + (rnd(i * 7 + j) - 0.5) * 2, py = pts[i][1] + (rnd(i * 13 + j) - 0.5) * pts[i][2] * 1.5;
        ell(px, py, 0.55, 0.5, flesh, { k: 0, v: j === 2 ? 0.28 : -0.26 });
      }
      for (let i = 18; i > 3; i--) line(pts[i][0], pts[i][1] + pts[i][2] - 0.9, pts[i - 1][0], pts[i - 1][1] + pts[i - 1][2] - 0.9, flesh, 0.8, 0.28);
      if (head > 0.6) {
        for (const s of [-1, 1]) {
          ell(x0 + 1, y0 + s * 3.2, 2.9, 2.9, M.white, { k: 0.5, v: 0.22 });
          ell(x0 + 1.9, y0 + s * 3.2 - s * 0.9, 1.35, 1.45, M.black, { k: 0, v: -0.36 });
          ell(x0 + 1.4, y0 + s * 3.2 - s * 0.9 - 0.5, 0.5, 0.5, M.white, { k: 0, v: 0.45 });
        }
        ell(x0 + 6.6, y0 - 1.2, 1.1, 0.7, flesh, { k: 0, v: 0.36 });
      }
    }, { bev: 2 });
  }
  function scene(f) {
    const ph = f / 72 * TAU * 4;
    let split;
    if (f < 18) split = 0;
    else if (f < 36) split = ease((f - 18) / 18);
    else if (f < 58) split = 1;
    else split = 1 - ease((f - 58) / 14);
    const sx = Math.sin(f / 72 * TAU) * 2;
    if (split < 0.04) worm(46 + sx, 34, 40, ph, 1, 3);
    else {
      const g1 = ease((split - 0.35) / 0.65);
      const frontY = 34 - g1 * 15, backY = 34 + g1 * 15;
      const L = lerp(21, 32, g1);
      worm(lerp(46, 48, g1) + sx, frontY, L, ph, 1, 2.6);
      worm(lerp(46 - 21 - split * 2, 46, g1) + sx, backY, L, ph + 2, ease((split - 0.3) / 0.6), 2.6);
      if (f >= 40 && f < 52) { spark(58, 49, f % 6 < 3 ? 2 : 1, M.gold); spark(12, 19, f % 6 < 3 ? 1 : 2, M.gold); }
    }
    for (let k = 0; k < 4; k++) {
      const x = 6 + ((k * 17 - f * 56 / 72) % 56 + 56) % 56, y = k % 2 ? 56 + (k % 3) : 9 - (k % 3);
      glint(x, y, 0.85, water, 0.5); glint(x + 1.2, y + 0.1, 0.5, water, 0.72); glint(x - 0.2, y - 0.25, 0.35, water, 1);
    }
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return planaria_hi;
},
function(){
const giant_ball_roll_hi = (() => {
  // 大玉転がし　12fps・48コマ
  const S = 76, PAD = 4, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const skin = mat(["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"], "skin");
  const shirtG = mat(C.green, "cloth"), shirtB = mat(C.blue, "cloth");
  const sand = mat(["#8a6a48", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"], "stone");

  function kid(x, y, ph, shirt, lean, key) {
    let n = 0;
    const s = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 1.5;
    const hipX = x, hipY = y - 9 - bob, shX = x + lean, shY = hipY - 9;
    for (const d of [-1, 1]) part(() => {
      const fx = hipX + (d < 0 ? -3 : -1) + d * s * 5, fy = y - 2 - Math.max(0, d * s) * 4;
      tube(hipX, hipY, fx, fy, 2.4, 2.2, skin, d < 0 ? -0.08 : 0);
      rbox(fx - 2, fy - 0.2, 5, 3, 1, M.white, 0.72);
      line(fx - 1.6, fy + 2, fx + 2.2, fy + 2, M.red, 0.62, 0.3);
    }, { bev: 1, key: key + "leg" + d });
    part(() => {
      tube(hipX, hipY, shX, shY, 4.2, 4.6, shirt);
      tube(hipX - 1, hipY + 1, hipX + 1, hipY, 3.4, 3.4, shirtB, -0.14);
      line(shX - 2.6, shY + 2, hipX - 2.6, hipY - 2, shirt, 0.86, 0.35);
    }, { bev: 1, key: key + "body" });
    const hx = shX + 2, hy = shY - 7;
    part(() => {
      ell(hx, hy, 6.5, 6.5, skin, { k: 0.8, v: 0.04 });
      shape(hx - 7, hy - 7, hx + 7, hy + 7, M.hair, (lx, ly) => (Math.hypot(lx - hx, ly - hy) <= 7 && (ly < hy - 3 || lx < hx - 3) ? 0.42 - (lx - hx + ly - hy) * 0.026 : null));
      rbox(hx - 6.6, hy - 3.3, 13.8, 2.4, 0.7, M.white, 0.84);
      ell(hx + 2.6, hy - 2.6, 0.9, 0.9, M.red, { k: 0 });
      ell(hx + 3.2, hy + 0.8, 0.75, 1.3, M.black, { k: 0, v: -0.45 });
      line(hx + 2.2, hy - 0.4, hx + 4.4, hy - 0.2, M.black, 0.16, 0.25);
      ell(hx + 1.8, hy + 2.9, 1.2, 0.8, M.pink, { k: 0, v: 0.12 });
      line(hx + 4.4, hy + 3.4, hx + 5.6, hy + 2.8, M.red, 0.2, 0.35);
      ell(hx - 2.6, hy + 0.6, 1.4, 1.7, skin, { k: 0.6 });
    }, { bev: 1, key: key + "head" });
    part(() => {
      tube(hx - 6.4, hy - 2.4, hx - 11, hy - 3 + s * 2, 0.9, 0.6, M.white, 0.1);
      tube(hx - 6.4, hy - 1.4, hx - 10, hy + 1 - s * 2, 0.9, 0.6, M.white, -0.06);
    }, { bev: 1, key: key + "tail" });
    part(() => {
      tube(shX + 1, shY + 1, shX + 9, shY + 2 + s, 2.3, 2, skin);
      ell(shX + 9.4, shY + 2 + s, 2.2, 2.4, skin, { v: 0.04 });
      ell(shX + 1.4, shY + 1.1, 2.8, 2.8, shirt, { k: 0.7 });
    }, { bev: 1, key: key + "arm" });
  }
  function scene(f, t) {
    const bx = 45, by = 38, R = 21, rot = t * TAU;
    part(() => {
      const cr = Math.cos(rot), sr = Math.sin(rot);
      shape(bx - R, by - R, bx + R, by + R, M.red, (lx, ly) => {
        const dx = lx - bx, dy = ly - by, d = Math.hypot(dx, dy);
        if (d > R) return null;
        const nx = dx / R, ny = dy / R;
        let v = 0.56 + (lit(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) - 0.56) * 0.8;
        if (d > R - 2.2 && nx * 0.6 + ny * 0.75 > 0.6) v += 0.1;
        const u = dx * cr + dy * sr, w = -dx * sr + dy * cr;
        if ((Math.abs(u) < 3.5 && d > 7) || d < 4.5) { SM = M.white; return v + 0.12; }
        const star = Math.hypot(Math.abs(w) - 12.5, u);
        if (star < 4.6) { SM = M.gold; return v; }
        if (Math.abs(u) < 4.3 && d > 7) return v - 0.18;
        return v - (Math.abs(w) < 0.4 ? 0.1 : 0);
      });
      ell(bx - 10, by - 12, 3.6, 2.2, M.white, { k: 0, v: 0.4 });
      ell(bx - 14.6, by - 6, 1.1, 1.3, M.white, { k: 0, v: 0.3 });
    }, { bev: 2 });
    kid(10, 49, t * TAU * 4 + 2.2, shirtG, 2, "a" + f % 12);
    kid(19, 60, t * TAU * 4, shirtB, 4, "b" + f % 12);
    part(() => {
      line(6, 62.3, 63, 62.3, sand, 0.55, 0.6); line(10, 63.6, 58, 63.6, sand, 0.3, 0.5);
      for (let x = 9; x < 62; x += 5) ell(x + rnd(x) * 3, 62.2 + rnd(x + 3), 0.8, 0.5, sand, { k: 0, v: 0.26 });
    }, { key: "ground", bev: 1 });
    for (let k = 0; k < 5; k++) {
      const q = (t * 4 + k / 5) % 1;
      const x = 44 - q * 14 + (k % 3) * 8, y = 60 - q * 5 - (k % 2) * 2;
      const r = q < 0.25 ? 0.9 : q < 0.7 ? 1.7 : 1;
      glint(x - r * 0.9, y + 0.3, r * 0.75, sand, 0.5); glint(x + r * 0.9, y + 0.4, r * 0.7, sand, 0.45);
      glint(x, y - r * 0.2, r, sand, 0.72); glint(x - r * 0.3, y - r * 0.5, r * 0.4, sand, 0.96);
    }
    for (let k = 0; k < 3; k++) {
      const x = 61 - ((t * 4 + k / 3) % 1) * 3, y = 10 + k * 5;
      part(() => { tube(x, y + 0.4, x + 4.5, y + 0.4, 0.35, 0.8, M.white, -0.1); }, { bev: 1, ink: false });
    }
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return giant_ball_roll_hi;
},
function(){
const crossword_puzzle_hi = (() => {
  // クロスワードの升目　12fps・48コマ
  const S = 76, PAD = 4, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const MAP = ["..#....", ".....#.", "#..#...", ".......", "...#..#", ".#.....", "....#.."];
  const ORDER = [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [4, 0], [4, 1], [4, 2], [4, 4], [4, 5]];
  const cell = mat(["#8a8098", "#b4aec2", "#d6d2e0", "#eeecf4", "#fbfaff", "#ffffff"], "paper", { bv: 0 });
  const tip = mat(["#8a5412", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"], "woodv");

  function scene(f) {
    part(() => {
      rbox(4, 9, 48, 48, 2.6, M.wood, 0.58, { g: 0.28 });
      line(6, 10.4, 49, 10.4, M.wood, 0.92, 0.35); line(6, 55, 49, 55, M.wood, 0.24, 0.35);
      for (const x of [5.6, 50]) for (const y of [10.8, 54.6]) ell(x, y, 0.8, 0.8, M.gold, { gl: 0.3 });
      rbox(7, 12, 43, 43, 0.4, M.black, 0.36);
    }, { key: "board", bev: 4 });
    part(() => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const x = 7 + c * 6, y = 12 + r * 6;
        if (MAP[r][c] === "#") { box(x, y, 5, 5, M.black, 0.16); line(x, y, x + 3.6, y, M.black, 0.6, 0.3); line(x, y, x, y + 3.6, M.black, 0.5, 0.3); }
        else {
          box(x, y, 5, 5, cell, 0.8, { g: 0.14 });
          line(x - 0.2, y + 4.1, x + 4.2, y + 4.1, cell, 0.34, 0.3); line(x + 4.1, y - 0.2, x + 4.1, y + 4, cell, 0.46, 0.3);
          line(x - 0.1, y - 0.1, x + 3.4, y - 0.1, cell, 1, 0.3);
        }
      }
    }, { key: "grid", bev: 1, hl: 0, sh: 0, ink: false });
    const n = Math.min(ORDER.length, Math.floor(f / 3));
    const done = f >= 36 && f < 46;
    if (n) part(() => {
      for (let k = 0; k < n; k++) {
        const c = ORDER[k][0], r = ORDER[k][1], x = 7 + c * 6, y = 12 + r * 6;
        const gold = done && c === 4;
        if (gold) { box(x, y, 5, 5, M.gold, 0.84, { g: 0.3 }); line(x, y + 4.1, x + 4.2, y + 4.1, M.gold, 0.4, 0.3); }
        const m = gold ? M.gold : M.blue;
        ell(x + 2, y + 2, 1.75, 1.75, m, { gl: 0.3, v: gold ? -0.1 : 0.02 });
      }
    }, { bev: 1, ink: false });
    if (done) {
      const k = (f - 36) % 5;
      spark(29, 9, k < 3 ? 3 : 2, M.gold); spark(37, 54, k < 3 ? 2 : 3, M.gold); spark(22, 30, 2, M.gold);
    }
    const writing = f < 36;
    const dy = writing ? [0, 2, 3, 1][f % 4] : Math.sin(f * 0.5);
    const dx = writing ? (f % 4 < 2 ? 0 : -1) : 0;
    xf(0.16, 61, 34, dx, dy);
    part(() => {
      rbox(57, 9, 9, 7.5, 2.4, M.pink, (x, y) => 0.66 - (x - 61) * 0.05 + (y < 11 ? 0.16 : 0));
      rbox(57, 16, 9, 4, 0.4, M.steel, (x) => 0.66 - (x - 60) * 0.06 + (x > 59 && x < 60 ? 0.3 : 0));
      line(56.6, 16.8, 65.4, 16.8, M.steel, 0.32, 0.25); line(56.6, 18.6, 65.4, 18.6, M.steel, 0.32, 0.25);
      box(57, 20, 9, 30, M.gold, (x) => (x < 59.6 ? 0.82 : x < 62.6 ? 0.64 : 0.42));
      line(59.6, 20, 59.6, 49.4, M.gold, 0.92, 0.28); line(62.6, 20, 62.6, 49.4, M.gold, 0.28, 0.25);
      poly([[56.5, 49.6], [65.5, 49.6], [61, 61]], tip, (x) => (x < 60 ? 0.82 : x > 62 ? 0.42 : 0.64));
      poly([[59.2, 56.4], [62.8, 56.4], [61, 61]], M.blue, (x) => (x < 61 ? 0.66 : 0.32));
    }, { bev: 2 });
    xf(0, 0, 0, 0, 0);
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crossword_puzzle_hi;
},
function(){
const kibasen_hi = (() => {
  // 騎馬戦　12fps・48コマ
  const S = 76, PAD = 4, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const skin = mat(["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"], "skin");

  function face(x, y, d) {
    ell(x + d * 2.2, y - 0.1, 0.65, 1.15, M.black, { k: 0, v: -0.45 });
    line(x + d * 1.2, y - 1.8, x + d * 3.4, y - 1.4, M.black, 0.12, 0.28);
    ell(x + d * 1.2, y + 2.4, 1.1, 0.75, M.pink, { k: 0, v: 0.12 });
    line(x + d * 3.2, y + 3.1, x + d * 4.2, y + 2.7, M.red, 0.18, 0.32);
  }
  function mini(x, y, d, o) {
    part(() => {
      ell(x, y, 5.5, 5.5, skin, { k: 0.8, v: 0.04 });
      shape(x - 6, y - 6, x + 6, y + 6, M.hair, (lx, ly) => (Math.hypot(lx - x, ly - y) <= 6 && ly < y - 2 + Math.sin(lx * 2.4) * 0.5 ? 0.46 - (lx - x + ly - y) * 0.03 : null));
      face(x, y, d);
    }, Object.assign({ bev: 1 }, o));
  }
  function team(x, d, sway, cap, shirt, hasCap, f) {
    const step = Math.sin(f / 48 * TAU * 4) * 1.5;
    const X = v => x + d * v, dx = Math.round(d * sway * Z);
    for (const k of [-10, 9]) {
      part(() => {
        tube(X(k), 49, X(k - 2 + step), 60, 2.4, 2, skin, -0.08);
        tube(X(k + 1), 49, X(k + 3 - step), 60, 2.4, 2, skin);
        for (const v of [k - 2 + step, k + 3 - step]) { rbox(X(v) - 2, 60, 5, 2.4, 1, M.steel, 0.3); line(X(v) - 1.4, 60.2, X(v) + 1.6, 60.2, M.steel, 0.66, 0.28); }
      }, { bev: 1, key: "leg" + x + k + "/" + f % 12 });
      part(() => {
        tube(X(k), 44, X(k), 50, 4.5, 4.5, M.whiteCloth, 0.06);
        rbox(X(k) - 4, 49, 9, 3, 0.8, M.cloth, 0.44);
      }, { bev: 1, key: "hip" + x + k });
      mini(X(k + (k > 0 ? 2 : 0)), 39, d, { key: "horse" + x + k });
    }
    part(() => { tube(X(-10), 46, X(10), 46, 2, 2, skin); ell(X(10), 46, 2.4, 2.4, skin); }, { bev: 1, key: "link" + x });
    const rx = X(sway), ry = 31;
    part(() => {
      tube(rx - d * 2, 40, X(sway + 6), 45, 2.6, 2.4, skin);
      tube(rx - d, 27, rx - d * 2, 38, 4.8, 5, shirt);
      rbox(rx - d * 2 - 4, 36, 9, 4, 1, M.cloth, 0.46);
      line(rx - d * 2 - 3.6, 36.6, rx - d * 2 + 4, 36.6, M.white, 0.82, 0.35);
      line(rx - d - 2.6, 28, rx - d * 2 - 2.8, 34.6, shirt, 0.84, 0.35);
    }, { bev: 2 });
    const hx = rx + d, hy = 18;
    mini(x + d, hy, d, { key: "rider" + x, dx });
    if (hasCap) part(() => {
      const hx = x + d;
      shape(hx - 7, hy - 8, hx + 7, hy - 1, cap, (lx, ly) => (((lx - hx) / 6.5) ** 2 + ((ly - hy + 1) / 6.5) ** 2 <= 1 && ly <= hy - 1.8 ? 0.62 - (lx - hx) * 0.035 - (ly - hy + 5) * 0.035 : null));
      rbox(hx + d * 5 - 2.4, hy - 3.2, 5, 2.2, 1, cap, 0.34);
      curve([[hx - 1, hy - 7.3], [hx + 1, hy - 4.5], [hx + 1.4, hy - 2.4]], cap, 0.34, 0.25);
      ell(hx, hy - 7.4, 1, 0.8, cap, { k: 0, v: 0.1 });
    }, { bev: 1, key: "cap" + x, dx });
  }
  function scene(f, t) {
    const sway = Math.sin(t * TAU * 2) * 2.5;
    const lost = f >= 14 && f < 42;
    const reach = f < 6 ? 0 : f < 14 ? ease((f - 6) / 8) : f < 24 ? 1 - ease((f - 14) / 10) : 0;
    const white = M.whiteCloth, red = M.redCloth;
    team(17, 1, sway, white, white, true, f);
    team(50, -1, sway * 0.7, red, red, !lost, f);
    const ax = 17 + sway, tx = lerp(ax + 7, 50 + sway * 0.7 - 7, reach), ty = lerp(30, 15, reach);
    part(() => { tube(ax + 1, 27, tx, ty, 2.6, 2, skin); ell(tx, ty, 2.5, 2.5, skin, { v: 0.05 }); ell(ax + 1, 27, 2.8, 2.8, white); }, { bev: 1 });
    const bx = 50 - sway * 0.7;
    part(() => {
      const ex = bx - 9 - Math.sin(t * TAU * 4) * 2, ey = 32 + Math.sin(t * TAU * 4) * 3;
      tube(bx - 2, 28, ex, ey, 2.6, 2, skin); ell(ex, ey, 2.2, 2.2, skin, { v: 0.05 }); ell(bx - 2, 28, 2.8, 2.8, red);
    }, { bev: 1 });
    if (lost) {
      const q = (f - 14) / 28;
      const x = 50 + Math.sin(q * Math.PI) * 9, y = 14 - Math.sin(q * Math.PI) * 6;
      xf(q * TAU, x, y, 0, 0);
      part(() => {
        shape(x - 7, y - 4, x + 7, y + 3, red, (lx, ly) => (((lx - x) / 6.5) ** 2 + ((ly - y - 2) / 6) ** 2 <= 1 && ly <= y + 2 ? 0.66 - (lx - x) * 0.035 - (ly - y) * 0.035 : null));
        rbox(x - 7, y + 1.4, 14, 2, 0.8, red, 0.34);
        ell(x, y - 3.8, 1, 0.8, red, { k: 0, v: 0.14 });
      }, { bev: 1 });
      xf(0, 0, 0, 0, 0);
      if (q < 0.3) spark(48, 8, 2, M.gold);
    }
    if (f % 16 < 8) { spark(33, 55, 1, M.gold); spark(34, 8, f % 16 < 4 ? 2 : 1, M.gold); }
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kibasen_hi;
},
function(){
const xiangqi_hi = (() => {
  // 中国象棋の盤　12fps・48コマ
  const S = 72, PAD = 2, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const board = mat(["#8a5a28", "#b4823c", "#d6a456", "#ecc478", "#f8dc9c", "#fff0c4"], "wood");
  const disc = mat(["#6a4a30", "#9a7448", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"], "wood", { d: 0.035 });
  const ink = mat(["#3a1c0c", "#6b3720", "#9a5a2c"], "none", { bv: 0 });
  const PCS = [];
  for (const red of [false, true]) {
    const row = v => red ? 9 - v : v;
    [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [1, 2], [7, 2], [0, 3], [4, 3], [8, 3]].forEach((p, i) => PCS.push({ c: p[0], r: row(p[1]), red, id: (red ? "r" : "b") + i }));
  }
  const GX = c => 10 + c * 6;
  const GY = r => r < 5 ? 8 + r * 5 : 37 + (r - 5) * 5;
  function piece(p, x, y, lift) {
    if (lift > 0) part(() => { ell(x + 1, y + 3, 3.6, 1.8, ink, { k: 0, v: -0.2 }); }, { ink: false });
    // 駒は一度だけ描いて位置だけずらして使う
    part(() => {
      ell(10, 9.1, 3.5, 3.5, disc, { k: 0.4, v: -0.24 });
      ell(10, 8, 3.5, 3.5, disc, { k: 0.35, v: 0.08 });
      const c = p.red ? M.red : M.black, v = p.red ? 0.46 : 0.24;
      shape(7, 5, 13, 11, c, (lx, ly) => { const d = Math.hypot(lx - 10, ly - 8); return d < 2.85 && d > 2.25 ? v + 0.06 : null; });
      line(8.7, 7.2, 11.3, 7.2, c, v, 0.33); line(10, 6.4, 10, 9.6, c, v, 0.33); line(8.9, 9.6, 11.1, 9.6, c, v, 0.33);
      if (p.id.charCodeAt(1) % 2) { line(9, 8.4, 11, 8.4, c, v, 0.28); } else { line(8.8, 9, 9.4, 8.2, c, v, 0.28); line(11.2, 9, 10.6, 8.2, c, v, 0.28); }
    }, { bev: 1, key: "pc" + p.id, dx: Math.round((x - 10) * Z), dy: Math.round((y - lift - 8) * Z) });
  }
  function scene(f) {
    part(() => {
      rbox(4, 3, 60, 62, 2.4, M.wood, 0.66, { g: 0.26 });
      line(6, 4.2, 61, 4.2, M.wood, 0.94, 0.35); line(6, 63, 61, 63, M.wood, 0.3, 0.35);
      rbox(6.4, 5.4, 55.2, 57.2, 0.5, M.wood, 0.34);
      rbox(7, 6, 54, 56, 0.3, board, 0.68, { g: 0.2 });
      for (let c = 0; c < 9; c++) { line(GX(c), 8, GX(c), 28, ink, 0.3, 0.24); line(GX(c), 37, GX(c), 57, ink, 0.3, 0.24); }
      for (let r = 0; r < 10; r++) line(GX(0), GY(r), GX(8), GY(r), ink, 0.3, 0.24);
      line(GX(0), 28, GX(0), 37, ink, 0.3, 0.24); line(GX(8), 28, GX(8), 37, ink, 0.3, 0.24);
      line(GX(3), GY(0), GX(5), GY(2), ink, 0.6, 0.24); line(GX(5), GY(0), GX(3), GY(2), ink, 0.6, 0.24);
      line(GX(3), GY(7), GX(5), GY(9), ink, 0.6, 0.24); line(GX(5), GY(7), GX(3), GY(9), ink, 0.6, 0.24);
    }, { key: "board", bev: 4 });
    part(() => {
      rbox(11, 30, 46, 6, 0.4, M.water, (x, y) => 0.66 - (y < 31.2 ? 0.16 : 0) - (x - 34) * 0.003);
    }, { key: "river" });
    part(() => {
      for (let x = 12; x < 55; x += 7) {
        const o = (f / 4) % 3;
        curve([[x + o, 33.6], [x + 1 + o, 32.6], [x + 2.4 + o, 32.2], [x + 3.4 + o, 33], [x + 4 + o, 33.6]], M.water, 0.98, 0.3);
      }
    }, { ink: false, bev: 1, hl: 0, sh: 0 });
    let go;
    if (f < 8) go = 0; else if (f < 20) go = ease((f - 8) / 12); else if (f < 34) go = 1; else go = 1 - ease((f - 34) / 12);
    const moving = PCS.find(p => p.red && p.c === 1 && p.r === 7);
    const target = PCS.find(p => !p.red && p.c === 1 && p.r === 2);
    const captured = f >= 20 && f < 40;
    for (const p of PCS) {
      if (p === moving || (p === target && captured)) continue;
      const back = p === target && f >= 40;
      piece(p, GX(p.c), GY(p.r), back ? 8 - (f - 40) : 0);
    }
    const mx = GX(1), my = lerp(GY(7), GY(2), go);
    piece(moving, mx, my, go > 0 && go < 1 ? 2 : 0);
    if (f >= 20 && f < 34) {
      const k = (f - 20) / 14, R = 5 + k * 9;
      for (let a = 0; a < 72; a++) {
        const c = Math.cos(a * TAU / 72), s = Math.sin(a * TAU / 72);
        glint(mx + c * R, GY(2) + s * R, 0.55, M.gold, k < 0.5 ? 0.97 : 0.68);
        if (k < 0.6) glint(mx + c * (R - 0.9), GY(2) + s * (R - 0.9), 0.45, M.gold, 0.6);
      }
      if (f < 26) spark(mx + 7, GY(2) - 6, 3, M.gold);
    }
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return xiangqi_hi;
},
function(){
const epilator_hi = (() => {
  // 光美容器　12fps・48コマ
  const S = 76, PAD = 4, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const shell = mat(["#3c3a5c", "#6b6a86", "#9b9cb8", "#c2c6da", "#dfe3f2", "#f2f4fc", "#ffffff"], "soft");
  const skin = mat(["#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffd6b2", "#ffeede"], "skin");
  const lamp = mat(["#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff", "#ffffff"], "soft");

  function scene(f) {
    const c = f % 24;
    const down = c < 6 ? ease(c / 6) : c < 16 ? 1 : 1 - ease((c - 16) / 8);
    const dy = Math.round((down - 1) * 5 * Z);
    const press = down > 0.9;
    part(() => {
      shape(2, 52, 56, 65, skin, (lx, ly) => {
        const top = 53 + Math.pow((lx - 28) / 26, 2) * 5 + (lx > 14 && lx < 32 && press ? Math.sin((lx - 14) / 18 * Math.PI) * 1.4 : 0);
        if (ly < top || ly > top + 9 || lx < 4 || lx > 54) return null;
        const d = ly - top;
        return (d < 1.2 ? 0.9 : d < 4 ? 0.74 - d * 0.03 : 0.6 - (d - 4) * 0.05) - Math.pow((lx - 28) / 26, 4) * 0.2;
      });
      for (let i = 0; i < 16; i++) ell(7 + i * 3 + rnd(i), 59 + rnd(i + 4) * 2 + Math.pow((i * 3 - 21) / 26, 2) * 4, 0.45, 0.4, skin, { k: 0, v: -0.14 });
    }, { key: "skin" + press, bev: 3 });
    part(() => {
      tube(32, 29, 52, 14, 9, 7, shell, 0.03); ell(52, 14, 7, 7, shell, { gl: 0.25 });
      line(33, 24.6, 49, 12.6, shell, 1, 0.55);
      curve([[38, 34.4], [50, 25], [56.4, 19]], shell, 0.3, 0.3);
    }, { key: "grip", dy, bev: 2 });
    part(() => { tube(36, 26, 47, 18, 3.5, 3, M.pink); ell(36, 26, 3.5, 3.5, M.pink); ell(47, 18, 3, 3, M.pink); line(36.4, 23.8, 45, 17.6, M.pink, 0.96, 0.35); }, { key: "pad", dy, bev: 1 });
    part(() => {
      ell(45, 19.5, 2.8, 2.8, M.steel, { v: 0.05 });
      ell(45, 19.5, 1.9, 1.9, M.water, { gl: 0.5 });
      for (let k = 0; k < 3; k++) ell(50.4 + k * 2.2, 15.6 - k * 1.6, 0.7, 0.7, M.steel, { k: 0, v: 0.06 });
    }, { key: "button", dy, bev: 1 });
    part(() => {
      poly([[14, 30], [28, 19], [40, 31], [31, 44], [31, 53], [13, 53], [13, 44]], shell, (lx, ly) => (lx + ly < 55 ? 0.92 - (ly - 19) * 0.004 : lx > 30 ? 0.56 - (ly - 30) * 0.004 : 0.76 - (lx - 13) * 0.005));
      line(17, 33, 25, 26.6, shell, 1, 0.55); line(15.6, 37, 17, 35.4, shell, 1, 0.45);
      curve([[31, 44], [39, 32.4]], shell, 0.36, 0.35);
      curve([[34, 21], [44, 13.4]], shell, 1, 0.35);
      curve([[13.4, 44], [30.6, 44]], shell, 0.5, 0.25);
    }, { key: "head", dy, bev: 3 });
    const lit1 = c >= 7 && c < 13;
    part(() => {
      rbox(13, 47, 19, 6.4, 1, M.steel, 0.4, { g: 0.24 });
      rbox(15, 49, 15, 4.4, 0.8, lamp, lit1 ? 0.76 : 0.24);
      line(16, 50.2, 20, 50.2, lamp, lit1 ? 1 : 0.5, 0.42);
      for (let x = 18; x < 29; x += 3) line(x, 49.6, x, 52.6, lamp, lit1 ? 0.92 : 0.36, 0.2);
    }, { key: "lamp" + lit1, dy, bev: 1 });
    if (c >= 7 && c < 16) {
      const k = (c - 7) / 9, R = 8 + k * 16;
      for (let a = 0; a <= 16; a++) {
        const th = -0.25 + a * (Math.PI + 0.5) / 16, len = a % 2 ? 3 : 5;
        for (let s = 0; s < len * 2; s++) {
          const u = s / 2;
          const x = 22 - Math.cos(th) * (R + u - 2), y = 52 - Math.sin(th) * (R * 0.55 + u * 0.6 - 2);
          if (k < 0.75 || s % 4 < 2) glint(x, y, u < 2 ? 0.55 : 0.4, lamp, u < 2 ? (k < 0.4 ? 0.96 : 0.7) : 0.48);
        }
      }
      if (c < 11) {
        spark(8, 45, 3, lamp); spark(39, 47, 2, lamp);
        for (let x = 12; x <= 34; x += 0.6) glint(x, 54 + Math.sin((x - 14) / 18 * Math.PI), 0.5, lamp, 0.72);
        for (let x = 16; x <= 30; x += 0.6) glint(x, 55.6 + Math.sin((x - 14) / 18 * Math.PI), 0.4, lamp, 0.6);
      }
    }
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return epilator_hi;
},
function(){
const donut_maker_hi = (() => {
  // ドーナツメーカー　12fps・48コマ
  const S = 72, PAD = 2, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const pan = mat(["#16101f", "#2a2440", "#3e3a58", "#57586e", "#7c7f96", "#a9adc0", "#dfe2f0"], "metal");
  const raw = mat(["#8a6a3c", "#c9a060", "#e8c888", "#fce6b0", "#fff6d8"], "soft");
  const half = mat(["#8a4a14", "#c07c28", "#e8ac48", "#ffd070", "#ffe9a8"], "soft");
  const done1 = mat(["#4a1c0a", "#8a3c10", "#bc6418", "#e28c24", "#ffb83c", "#ffdc80"], "stone", { d: 0.035 });

  function scene(f) {
    const T = (f + 30) % 48;
    const lid = T < 6 ? ease(T / 6) : T < 40 ? 1 : 1 - ease((T - 40) / 8);
    const bake = T < 8 ? 0 : T < 30 ? (T - 8) / 22 : 1;
    const cy = lerp(34, 21, lid), ry = lerp(8, 16, lid);
    if (lid > 0.3) {
      part(() => {
        ell(34, cy, 27, ry, M.red, { k: 0.8, gl: 0.3 });
        ell(34, cy + 1, 24, ry - 3, pan, { k: -0.3, v: -0.22 });
        ell(34, cy + 1, 23, ry - 4, pan, { k: -0.45, v: -0.08 });
        const sy = (ry - 4) / 12;
        for (const q of [[21, -5], [34, -6], [47, -5], [21, 4], [34, 5], [47, 4]]) {
          ell(q[0], cy + 1 + q[1] * sy, 5.4, 4 * sy, pan, { k: 0, v: 0.08 });
          ell(q[0], cy + 1.4 + q[1] * sy, 5, 3.6 * sy, pan, { k: -0.7, v: -0.3 });
          ell(q[0], cy + 1 + q[1] * sy, 2, 1.4 * sy, pan, { k: 0.8, v: 0.02 });
        }
      }, { key: lid === 1 ? "lid" : null, bev: 2 });
      part(() => { rbox(29, cy - ry - 2, 11, 4, 1.4, M.steel, 0.5, { g: 0.4 }); line(30.4, cy - ry - 1.6, 38, cy - ry - 1.6, M.steel, 0.92, 0.35); });
    }
    part(() => {
      ell(34, 52, 30, 13, M.red, { k: 0.6, v: -0.16 });
      shape(3.5, 43, 64.5, 52.5, M.red, (lx) => { const u = (lx - 34) / 30.5; return Math.abs(u) > 1 ? null : 0.56 - u * 0.18 - u * u * 0.14 + (u > -0.7 && u < -0.56 ? 0.22 : 0); });
      ell(34, 43, 30, 14, M.red, { k: 0.45, v: 0.06 });
      rbox(17, 62.6, 8, 2.6, 1, M.steel, 0.28); rbox(44, 62.6, 8, 2.6, 1, M.steel, 0.28);
    }, { key: "base", bev: 3 });
    part(() => { ell(34, 43, 27.5, 11.5, pan, { k: -0.3, v: -0.08 }); ell(34, 43.6, 26.4, 10.4, pan, { k: 0, v: -0.14 }); }, { key: "plate" });
    const pos = [[19, 39], [34, 36], [49, 39], [19, 49], [34, 51], [49, 49]];
    pos.forEach((q, i) => {
      const x = q[0], y = q[1];
      const k = clamp(bake * 1.3 - i * 0.04, 0, 1);
      const puff = Math.round(k * 2);
      const m = k < 0.35 ? raw : k < 0.65 ? half : done1;
      part(() => {
        ell(x, y, 7.5, 5, pan, { k: -0.8, v: -0.18 });
        const rx = 5.8 + k * 1.2, ry2 = 3.6 + k * 1.1, yy = y - puff * 0.5;
        shape(x - 8, y - 8, x + 8, y + 6, m, (lx, ly) => {
          const ox = (lx - x) / rx, oy = (ly - yy) / ry2;
          const d = ox * ox + oy * oy;
          const ix = (lx - x) / 2.2, iy = (ly - yy + 0.5) / 1.3;
          const di = ix * ix + iy * iy;
          if (d > 1 || di < 1) return null;
          return 0.68 - ox * 0.14 - oy * 0.24 - (d > 0.7 ? (d - 0.7) * 0.9 : 0) - (di < 1.7 ? (oy < 0 ? 0.18 : -0.1) : 0);
        });
        if (k > 0.75) curve([[x - 4.6, yy - 0.8], [x - 3, yy - 2.6], [x - 0.6, yy - 3.2]], m, 0.98, 0.4);
      }, { key: "d" + i + "/" + k.toFixed(2), bev: 2 });
    });
    part(() => {
      rbox(27, 57, 15, 5, 1.2, M.steel, 0.48, { g: 0.3 });
      ell(31.6, 59.5, 1.2, 1.2, bake < 1 ? M.red : M.green, { gl: 0.5 });
      ell(36.6, 59.5, 1.2, 1.2, M.gold, { gl: 0.5 });
    });
    if (lid < 0.3) {
      part(() => {
        ell(34, 40, 30, 17, M.red, { k: 0.9, gl: 0.34, v: 0.02 });
        curve([[8, 45], [16, 50.6], [34, 53.6], [52, 50.6], [60, 45]], M.red, 0.24, 0.5);
        curve([[13, 34], [18, 29], [25, 26.6]], M.red, 0.98, 0.7);
      }, { key: "shut", bev: 3 });
      part(() => { rbox(27, 53, 15, 4, 1.2, M.steel, 0.56, { g: 0.3 }); });
    }
    if (bake > 0.5) for (let k = 0; k < 3; k++) {
      const q = (f / 24 + k / 3) % 1;
      const x = 18 + k * 16, y = 36 - q * 24;
      for (let j = 0; j < 14; j++) {
        const v = j * 0.45;
        const sx = x + Math.sin((v * 0.6 + q * 6.28)) * 1.3;
        glint(sx + 0.8, y - v, 0.55, M.white, 0.5); glint(sx, y - v, 0.6 + (j > 4 && j < 10 ? 0.2 : 0), M.white, 0.86);
      }
    }
    if (T >= 30 && T < 40) { spark(9, 27, T % 4 < 2 ? 2 : 1, M.gold); spark(59, 28, T % 4 < 2 ? 1 : 2, M.gold); }
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return donut_maker_hi;
},
function(){
const hot_carpet_hi = (() => {
  // ホットカーペット　12fps・48コマ
  const S = 72, PAD = 2, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const rug = mat(["#3a0616", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"], "cloth");
  const tan = mat(["#8a3a10", "#c06418", "#e88a20", "#ffb347", "#ffd58a", "#ffeabc"], "cloth");
  const trim = mat(["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"], "cloth");
  const warm = mat(["#c0480c", "#f07016", "#ffa030", "#ffcc60", "#fff0b0"], "cloth", { bv: 0 });
  const cat = mat(["#6a2408", "#a8440c", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"], "fur");
  const belly = mat(["#a87850", "#d8b080", "#f4d8ac", "#fff0d4", "#fffbf0"], "fur");

  function scene(f, t) {
    const A = [3, 45], B = [42, 29], D = [26, 62];
    const C = [B[0] + D[0] - A[0], B[1] + D[1] - A[1]];
    const ux = B[0] - A[0], uy = B[1] - A[1], vx = D[0] - A[0], vy = D[1] - A[1], det = ux * vy - uy * vx;
    part(() => {
      poly([A, B, C, [C[0], C[1] + 3], [D[0], D[1] + 3], [A[0], A[1] + 3]], M.wood, (x, y) => (x < 26 ? 0.34 : 0.22));
    }, { key: "side" });
    part(() => {
      const wave = (t * 2) % 1;
      shape(A[0], B[1], C[0], D[1], rug, (lx, ly) => {
        const px = lx - A[0], py = ly - A[1];
        const u = (px * vy - py * vx) / det, v = (ux * py - uy * px) / det;
        if (u < 0 || u > 1 || v < 0 || v > 1) return null;
        const light = 0.06 - (u + v - 1) * 0.08;
        if (u < 0.05 || u > 0.95 || v < 0.08 || v > 0.92) {
          SM = trim;
          return (u < 0.025 || v < 0.04 || u > 0.975 || v > 0.96 ? 0.5 : (Math.floor((u + v) * 40) % 2 ? 0.78 : 0.9)) + light;
        }
        const gu = (u * 8) % 1, gv = (v * 5) % 1;
        const a = Math.floor(u * 8) % 2, b = Math.floor(v * 5) % 2;
        const line2 = Math.abs(gu - 0.5) < 0.07 || Math.abs(gv - 0.5) < 0.07;
        const heat = Math.abs(Math.hypot((u - 0.5) * 1.3, v - 0.5) - wave * 0.75) < 0.07;
        if (heat) { SM = warm; return (a && b ? 0.3 : a || b ? 0.54 : 0.8) + (line2 ? 0.2 : 0); }
        if (a && b) return 0.36 + light + (line2 ? 0.2 : 0);
        if (a || b) return 0.56 + light + (line2 ? 0.2 : 0);
        SM = tan;
        return 0.74 + light - (line2 ? 0.2 : 0);
      });
    }, { key: "rug" + (f % 24), bev: 2, hl: 0.06 });
    part(() => {
      curve([[55, 52], [52, 58], [46, 56]], M.steel, 0.3, 0.55);
      rbox(51, 47, 13, 9, 2.2, M.steel, 0.68, { g: 0.34 });
      rbox(53.4, 48.6, 5.4, 3.8, 0.6, f % 24 < 14 ? M.orange : M.gold, f % 24 < 14 ? 0.62 : 0.3);
      ell(61, 50, 1.6, 1.6, M.red, { gl: 0.4 });
      for (let x = 54; x < 62; x += 2) line(x, 53.8, x + 0.8, 53.8, M.steel, 0.3, 0.25);
    }, { key: "ctl" + (f % 24 < 14), bev: 2 });
    const s = ease(f < 12 ? 0 : f < 24 ? (f - 12) / 10 : f < 36 ? 1 : 1 - (f - 36) / 10);
    const br = Math.sin(t * TAU * 2) * 0.6;
    // 猫が静止している姿勢は一度だけ描く
    const hold = name => s === 0 || s === 1 ? name + s : null;
    part(() => {
      tube(44, 42, 52, 39 - s * 2, 3.5, 2.4, cat); ell(52, 39 - s * 2, 2.4, 2.4, cat);
      tube(52, 39 - s * 2, 47 - s * 3, 32 - s * 6, 2.4, 1.8, cat);
      tube(48 - s * 1.6, 33.4 - s * 5, 47 - s * 3, 32 - s * 6, 1.9, 1.9, belly);
    }, { key: hold("tail"), bev: 1 });
    part(() => {
      ell(35 + s, 42 - br - s * 2, 13 + s * 2, 8.5 + br - s, cat, { k: 0.75, v: 0.02 });
      for (const q of [31, 37, 43]) { curve([[q + s, 33.8 - br - s], [q + 1.8 + s, 36 - br - s], [q + 2 + s, 39.4 - s]], cat, 0.3, 0.75); }
      curve([[40 + s, 48 - s * 2], [44 + s, 45 - s * 2], [45.4 + s, 41 - s * 2]], cat, 0.34, 0.4);
    }, { bev: 2 });
    const px = 24 - s * 9;
    part(() => {
      for (const [x0, y0, x1, y1] of [[30, 46, px, 48 + s * 2], [34, 48, px + 6, 51 + s * 2]]) {
        tube(x0, y0, x1, y1, 3, 2.6, belly); ell(x1, y1, 2.7, 2.5, belly, { v: 0.06 });
        for (let i = -1; i <= 1; i += 2) line(x1 - 2.2, y1 + i * 0.8, x1 - 0.8, y1 + i * 0.8, belly, 0.3, 0.22);
      }
    }, { key: hold("paw"), bev: 1 });
    const hx = 25 - s * 2, hy = 38 - s * 5;
    part(() => {
      poly([[hx - 8, hy - 2], [hx - 8, hy - 12], [hx - 1, hy - 7]], cat, 0.66);
      poly([[hx + 8, hy - 2], [hx + 8, hy - 12], [hx + 1, hy - 7]], cat, 0.46);
      poly([[hx - 6.8, hy - 4], [hx - 6.8, hy - 9.6], [hx - 3, hy - 6.8]], M.pink, 0.7);
      poly([[hx + 6.8, hy - 4], [hx + 6.8, hy - 9.6], [hx + 3, hy - 6.8]], M.pink, 0.56);
      ell(hx, hy, 9, 8, cat, { k: 0.75, v: 0.04 });
      ell(hx, hy + 3, 5.2, 3.6, belly, { k: 0.6, v: 0.06 });
      for (const e of [-2.6, 0, 2.6]) line(hx + e, hy - 7.4, hx + e * 0.8, hy - 4.6, cat, 0.28, 0.4);
      for (const e of [-4, 4]) {
        if (s > 0.5) curve([[hx + e - 2, hy - 1.2], [hx + e, hy + 0.2], [hx + e + 2, hy - 1.2]], M.black, 0.16, 0.42);
        else curve([[hx + e - 2, hy - 1.2], [hx + e, hy - 0.6], [hx + e + 2, hy - 1.2]], M.black, 0.16, 0.42);
      }
      ell(hx, hy + 1.8, 1.1, 0.8, M.pink, { k: 0, v: -0.1 });
      curve([[hx - 1.8, hy + 4], [hx - 0.8, hy + 4.4], [hx, hy + 3.2], [hx + 0.8, hy + 4.4], [hx + 1.8, hy + 4]], M.wood, 0.3, 0.25);
      if (s > 0.8) { ell(hx, hy + 5.2, 1.6, 1.8, M.red, { k: 0, v: -0.22 }); ell(hx, hy + 5.9, 0.9, 0.9, M.pink, { k: 0, v: 0.06 }); }
    }, { key: hold("head"), bev: 1 });
    part(() => {
      for (const d of [-1, 1]) { curve([[hx + d * 5, hy + 2.6], [hx + d * 11, hy + 1.6]], M.white, 0.92, 0.2); curve([[hx + d * 5, hy + 3.8], [hx + d * 10.6, hy + 4.6]], M.white, 0.8, 0.2); }
    }, { key: hold("beard"), bev: 1, ink: false });
    [[8, 40], [17, 26], [45, 22], [59, 38], [36, 20]].forEach((q, k) => {
      const v = (t * 2 + k * 0.2) % 1;
      for (let j = 0; j < 15; j++) {
        const u = j * 0.46;
        glint(q[0] + Math.sin((u + v * 10) * 0.9) * 1.6, q[1] - v * 10 - u, j > 3 && j < 11 ? 0.7 : 0.45, M.orange, v < 0.6 ? 0.62 : 0.8);
      }
    });
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hot_carpet_hi;
},
function(){
const evaporative_cooler_hi = (() => {
  // 冷風扇　12fps・48コマ
  const S = 72, PAD = 2, N = 48;
  const size = 164, Z = size * 0.975 / S, OFF = (size - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const NP = size * size;
  const fb = new Uint32Array(NP), top = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP);
  const post = [], cache = {};
  let BX0 = size, BY0 = size, BX1 = -1, BY1 = -1;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); };

  // なめらかな乱れ模様（質感用）は最初に一度だけ作る
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { const v = Math.sin((x & 63) * 127.1 + (y & 63) * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      NZ[y * 256 + x] = lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) - 0.5;
    }
  })();
  const nz = (x, y) => NZ[(((y | 0) & 255) << 8) | ((x | 0) & 255)];

  // 材質: 暗→明の色の並びと手触り。引数の u,v は物体に貼りついた画素座標
  const TEX = {
    none: null,
    soft: (u, v) => nz(u * 0.7, v * 0.7) * 0.07,
    skin: (u, v) => nz(u * 1.3, v * 1.3) * 0.06 + nz(u * 4, v * 4) * 0.03,
    wood: (u, v) => Math.sin(v * 0.95 + nz(u * 0.25, v * 0.9) * 9) * 0.07 + nz(u * 0.6, v * 4) * 0.09,
    woodv: (u, v) => Math.sin(u * 0.95 + nz(u * 0.9, v * 0.25) * 9) * 0.07 + nz(u * 4, v * 0.6) * 0.09,
    cloth: (u, v) => (((u | 0) + (v | 0)) % 3 === 0 ? -0.07 : ((u | 0) - (v | 0)) % 4 === 0 ? 0.055 : 0) + nz(u * 0.8, v * 0.8) * 0.05,
    metal: (u, v) => Math.sin((u + v) * 0.17) * 0.09 + nz(u * 0.35, v * 4) * 0.08,
    stone: (u, v) => nz(u * 1.6, v * 1.6) * 0.14 + nz(u * 5, v * 5) * 0.07,
    paper: (u, v) => nz(u * 2.5, v * 1.2) * 0.07,
    fur: (u, v) => nz(u * 3.2, v * 0.8) * 0.2 + nz(u * 1.1, v * 1.1) * 0.06,
    hair: (u, v) => nz(u * 3.6 + nz(u, v * 0.4) * 6, v * 0.25) * 0.24
  };
  const MATS = [null];
  function mat(list, tex, o) {
    const src = list.map(hex), r = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(lerp(a & 255, b & 255, t) + 0.5 | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) + 0.5 | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) + 0.5 | 0);
    }
    const m = Object.assign({ r, t: TEX[tex || "soft"], d: 0.045, bv: 1, id: MATS.length }, o);
    MATS.push(m);
    return m;
  }
  const C = {
    red: ["#2a0514", "#5e0b1c", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"],
    orange: ["#4a1508", "#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffd58a", "#fff0c6"],
    gold: ["#4a2808", "#8a5412", "#cf8d1e", "#ffcb3d", "#ffe57a", "#fff6c0"],
    green: ["#0a2a22", "#16432f", "#22703f", "#39a34a", "#6fcf55", "#bdf08a", "#eaffcc"],
    blue: ["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"],
    water: ["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"],
    purple: ["#22103e", "#3b1f66", "#6334a0", "#9254d0", "#c08bf0", "#ead4ff"],
    wood: ["#241009", "#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"],
    paper: ["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"],
    skin: ["#5a2a2c", "#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffdcb8", "#fff1dd"],
    white: ["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e3e6f4", "#f6f7fd", "#ffffff"],
    steel: ["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea", "#ffffff"],
    black: ["#0c0814", "#16101f", "#261b38", "#3e3156", "#62557e", "#948aac"],
    pink: ["#5a1638", "#8e2752", "#b83a6a", "#ee6f98", "#ffb0c4", "#ffe2e8"]
  };
  const M = {
    red: mat(C.red), orange: mat(C.orange), gold: mat(C.gold, "metal"), green: mat(C.green),
    blue: mat(C.blue), water: mat(C.water), purple: mat(C.purple), pink: mat(C.pink),
    wood: mat(C.wood, "wood"), woodv: mat(C.wood, "woodv"), paper: mat(C.paper, "paper"),
    skin: mat(C.skin, "skin"), white: mat(C.white), steel: mat(C.steel, "metal"), black: mat(C.black),
    cloth: mat(C.blue, "cloth"), redCloth: mat(C.red, "cloth"), whiteCloth: mat(C.white, "cloth"),
    hair: mat(["#160a0c", "#2c1512", "#4a2517", "#6b3720", "#9a5a2c", "#d08f48", "#ffd89a"], "hair"),
    fur: mat(C.orange, "fur"), stone: mat(C.white, "stone")
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toPx = v => OFF + (v + PAD + 0.5) * Z;

  // 形を描く基本処理。fn は明るさ(0〜1)を返す。null なら塗らない。SM を入れるとその画素の材質を替える
  let SM = null;
  function shape(x0, y0, x1, y1, m, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    if (SA === 0 && CA === 1) { a = toPx(x0 + TX); e = toPx(x1 + TX); b = toPx(y0 + TY); f = toPx(y1 + TY); }
    else for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = toPx(OX + TX + cx * CA - cy * SA), Y = toPx(OY + TY + cx * SA + cy * CA);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 5 * Z : 1;
    const xa = Math.max(1, Math.floor(a - pad)), xb = Math.min(size - 2, Math.ceil(e + pad));
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(size - 2, Math.ceil(f) + 1);
    const flat = SA === 0;
    const tex = m.t, id = m.id;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - OFF) / Z - PAD - 0.5 - OY - TY;
      if (flat) { const q = OY + dy * CA; if (q < y0 || q > y1) continue; }
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - OFF) / Z - PAD - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        SM = null;
        const v = fn(lx, ly);
        if (v === null) continue;
        const i = y * size + x;
        LM[i] = SM ? SM.id : id;
        if (x < BX0) BX0 = x; if (x > BX1) BX1 = x; if (y < BY0) BY0 = y; if (y > BY1) BY1 = y;
        LV[i] = tex ? v + tex((lx + 40) * Z, (ly + 40) * Z) : v;
      }
    }
  }
  // 光は左上から
  const lit = (nx, ny, nz1) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const k = o.k === undefined ? 1 : o.k, base = o.v || 0;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      let v = 0.58 + (lit(nx, ny, Math.sqrt(1 - d)) - 0.58) * k + base;
      if (o.gl) { const a = (nx + 0.42) / 0.26, b = (ny + 0.48) / 0.2, h = a * a + b * b; if (h < 1) v += o.gl * (1 - h); }
      if (nx * 0.6 + ny * 0.75 > 0.82) v += 0.08 * k;
      return o.f ? o.f(lx, ly, v, nx, ny) : v;
    });
  }
  function poly(p, m, v, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.2;
    shape(a, b, e, f, m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - a) / (e - a || 1) * 0.5 + (ly - b) / (f - b || 1) * 0.5 - 0.5);
    });
  }
  // 角丸の箱。x,y,w,h は16ビット版と同じ取り方
  function rbox(x, y, w, h, r, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const base = v === undefined ? 0.6 : v, fn = typeof base === "function" ? base : null;
    const g = o && o.g !== undefined ? o.g : 0.18;
    shape(x0, y0, x1, y1, m, (lx, ly) => {
      const cx = clamp(lx, x0 + r, x1 - r), cy = clamp(ly, y0 + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.05) return null;
      if (fn) return fn(lx, ly);
      return base - g * ((lx - x0) / (w || 1) * 0.4 + (ly - y0) / (h || 1) * 0.6 - 0.5);
    });
  }
  const box = (x, y, w, h, m, v, o) => { if (w > 0 && h > 0) rbox(x, y, w, h, 0, m, v, o || { g: 0.08 }); };
  // 丸棒（太さ r0→r1）。円筒の陰影
  function tube(x0, y0, x1, y1, r0, r1, m, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const base = v || 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return null;
      return lit(px / r, py / r, Math.sqrt(1 - d2 / (r * r))) + base;
    });
  }
  // 細い線（w は半径）。明るさ一定
  function line(x0, y0, x1, y1, m, v, w) {
    const r = w || 0.45, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, m, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy;
      return px * px + py * py > r * r ? null : v;
    });
  }
  const curve = (p, m, v, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, v, w); };

  const INK = (c, k) => pack(20 + (c & 255) * k | 0, 11 + ((c >> 8) & 255) * k * 0.9 | 0, 32 + ((c >> 16) & 255) * k | 0);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 部品ごとの層を色に直す。縁には面取りの光と影を足す
  function resolve(bev, hl, sh) {
    for (let y = BY0; y <= BY1; y++) {
      for (let x = BX0; x <= BX1; x++) {
        const i = y * size + x, id = LM[i];
        if (!id) continue;
        const m = MATS[id];
        let v = LV[i];
        if (m.bv) {
          for (let k = 1; k <= bev; k++) {
            const a = i - k * size, b = i - k;
            if (a < 0 || !LM[a] || b < 0 || !LM[b]) { v += hl * (1 - (k - 1) / bev) * m.bv; break; }
          }
          for (let k = 1; k <= bev + 1; k++) {
            const a = i + k * size, b = i + k;
            if (a >= NP || !LM[a] || !LM[b]) { v -= sh * (1 - (k - 1) / (bev + 1)) * m.bv; break; }
          }
        }
        const n = (v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.d) * 19 + 0.5 | 0;
        top[i] = m.r[n < 0 ? 0 : n > 19 ? 19 : n];
      }
    }
    return [BX0, BY0, BX1, BY1];
  }
  // 層を下の絵に重ね、境目に輪郭線を入れる
  function stamp(src, bb, dx, oy, ink, row) {
    for (let y = bb[1] - 1; y <= bb[3] + 1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty >= size - 1) continue;
      const ox = row ? dx + row((y + 0.5 - OFF) / Z - PAD - 0.5) : dx;
      for (let x = bb[0] - 1; x <= bb[2] + 1; x++) {
        const tx = x + ox;
        if (tx < 1 || tx >= size - 1) continue;
        const s = y * size + x, i = ty * size + tx;
        if (src[s]) fb[i] = src[s];
        else if (ink && fb[i] && (src[s - 1] || src[s + 1] || src[s - size] || src[s + size])) fb[i] = INK(fb[i], 0.22);
      }
    }
  }
  // part: o.key を付けると一度だけ描いて使い回す（o.dx, o.dy は画素のずらし）
  function part(fn, o) {
    o = o || {};
    const ox = o.dx || 0, oy = o.dy || 0, ink = o.ink !== false;
    let c = o.key ? cache[o.key] : null;
    if (!c) {
      for (let y = BY0; y <= BY1; y++) { LM.fill(0, y * size + BX0, y * size + BX1 + 1); top.fill(0, y * size + BX0, y * size + BX1 + 1); }
      BX0 = size; BY0 = size; BX1 = -1; BY1 = -1;
      const keep = [CA, SA, OX, OY, TX, TY, WARP];
      fn();
      [CA, SA, OX, OY, TX, TY, WARP] = keep;
      const bb = resolve(o.bev === undefined ? 3 : o.bev, o.hl === undefined ? 0.14 : o.hl, o.sh === undefined ? 0.16 : o.sh);
      if (bb[2] < 0) return;
      if (!o.key) { stamp(top, bb, ox, oy, ink, o.row); return; }
      c = cache[o.key] = { d: top.slice(), bb };
    }
    stamp(c.d, c.bb, ox, oy, ink, o.row);
  }
  // 輪郭の後に載せる光や粒（座標は設計単位）
  function glint(x, y, r, m, v) { post.push([0, x, y, r, m, v]); }
  function spark(x, y, r, m) { post.push([1, x, y, r, m || M.gold, 0.85]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawPost() {
    for (const q of post) {
      const x = Math.round(toPx(q[1]) - 0.5), y = Math.round(toPx(q[2]) - 0.5), m = q[4];
      const col = v => m.r[clamp(v * 19 + 0.5 | 0, 0, 19)];
      if (q[0] === 0) {
        const r = q[3] * Z, n = Math.ceil(r);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          if (i * i + j * j > r * r + 0.3) continue;
          put(x + i, y + j, col(q[5] - (i + j) / (r + 1) * 0.12));
        }
      } else {
        const n = Math.max(2, Math.round(q[3] * Z * 1.15));
        const w = hex("#ffffff");
        for (let k = 1; k <= n; k++) {
          const c = k <= n * 0.45 ? w : col(k < n * 0.75 ? 0.85 : 0.62);
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
        const d = col(0.8);
        put(x, y, w); put(x - 1, y - 1, w); put(x + 1, y - 1, w); put(x - 1, y + 1, w); put(x + 1, y + 1, w);
        if (n > 4) { put(x - 2, y - 2, d); put(x + 2, y - 2, d); put(x - 2, y + 2, d); put(x + 2, y + 2, d); }
      }
    }
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = INK(n, 0.18); continue; }
        n = fb[i - 1] || fb[i + 1];
        if (n) { data[i] = INK(n, 0.22); continue; }
        n = fb[i + size];
        data[i] = n ? INK(n, 0.28) : 0;
      }
    }
    drawPost();
    ctx.putImageData(frameData, 0, 0);
  }

  const shell = mat(["#3c3a5c", "#6b6a86", "#9b9cb8", "#c2c6da", "#dfe3f2", "#f2f4fc", "#ffffff"], "soft");
  const air = mat(["#2a62c0", "#3d8be0", "#74c4f5", "#c8efff", "#ffffff"], "none");
  const ice = mat(["#2f6fc8", "#6ab4ec", "#a8dcfa", "#d8f4ff", "#ffffff"], "none");

  function scene(f, t) {
    part(() => {
      poly([[29, 8], [38, 5], [38, 56], [29, 61]], shell, (lx, ly) => (lx > 34 ? 0.3 : 0.46) - (ly - 8) * 0.0016);
      poly([[5, 8], [15, 5], [38, 5], [29, 8]], shell, 0.94);
      for (let y = 14; y < 50; y += 3) line(31.4, y + 0.6, 36, y - 0.8, shell, 0.16, 0.35);
    }, { key: "side" });
    part(() => {
      rbox(5, 8, 25, 54, 3, shell, 0.7, { g: 0.26 });
      rbox(8, 11, 18, 4.4, 0.8, M.black, 0.34);
      for (const [x, w, m] of [[10, 3, M.water], [15, 2, M.green], [19, 2, M.steel], [23, 2, M.steel]]) rbox(x, 12, w, 2.2, 0.5, m, 0.78);
      line(7, 45, 28, 45, shell, 0.34, 0.35); line(7, 46, 28, 46, shell, 0.96, 0.3);
      rbox(6.6, 17, 22.6, 27, 1, shell, 0.48);
    }, { key: "front", bev: 4 });
    part(() => {
      rbox(8, 18, 19, 25, 0.6, M.black, 0.26);
      const tilt = Math.sin(t * TAU) * 2;
      for (let k = 0; k < 6; k++) {
        const y = 19 + k * 4;
        poly([[8, y], [26.4, y + tilt * 0.4], [26.4, y + 2.2 + tilt * 0.4], [8, y + 2.2]], shell, (x, yy) => (yy < y + (x - 8) / 18 * tilt * 0.4 + 1 ? 0.92 : 0.56));
      }
      line(17, 18, 17, 42.4, shell, 0.4, 0.55);
    }, { bev: 1 });
    part(() => {
      rbox(8, 47, 19, 12, 1.4, M.water, (lx, ly) => {
        const w = 51 + Math.sin(lx * 0.6 + t * TAU * 3) * 1.2;
        if (ly < w) return 0.84 - (lx - 8) * 0.008;
        if (ly < w + 1) return 1;
        return 0.56 - (lx - 17) * 0.016 - (ly - w) * 0.022;
      });
      line(10, 49, 10, 56, M.water, 1, 0.45);
      for (let k = 0; k < 3; k++) { const v = (t * 3 + k / 3) % 1; ell(14 + k * 4, 57 - v * 6, 0.75, 0.75, M.water, { k: 0, v: 0.34 }); }
      for (let y = 50; y < 57; y += 2) line(23, y, 25.4, y, M.water, 0.9, 0.2);
    }, { bev: 1 });
    for (const x of [8, 22, 33]) part(() => { ell(x + 1, 63, 2.7, 2.7, M.steel, { v: -0.2 }); ell(x + 1, 63, 1, 1, M.steel, { v: 0.2 }); }, { key: "wheel" + x, bev: 1 });
    for (let k = 0; k < 4; k++) {
      const y0 = 21 + k * 6.5, x0 = 32;
      for (let j = 0; j < 30; j += 0.6) {
        const ph = ((j - f * 30 / 16 - k * 7) % 30 + 30) % 30;
        if (ph > 19) continue;
        const y = y0 + (k - 1.5) * j * 0.22 + Math.sin(j * 0.32 + k) * 2;
        const r = ph < 3 || ph > 16 ? 0.4 : 0.6;
        glint(x0 + j, y + 0.4, r, air, ph < 12 ? 0.52 : 0.68);
        if (ph < 12) glint(x0 + j, y - 0.2, r * 0.6, air, 0.82);
      }
    }
    for (let k = 0; k < 5; k++) {
      const v = (t * 2 + k / 5) % 1;
      const x = 40 + v * 21, y = 28 + (k - 2) * (4 + v * 6) + Math.sin(v * TAU + k) * 2;
      const r = k % 2 ? 2 : 3;
      part(() => {
        poly([[x - r, y], [x - r * 0.3, y - r], [x + r * 0.7, y - r * 0.7], [x + r, y + r * 0.2], [x + r * 0.2, y + r], [x - r * 0.7, y + r * 0.6]], ice,
          (lx, ly) => (lx + ly < x + y - 0.8 ? 0.92 : lx + ly > x + y + 1 ? 0.4 : 0.68));
        ell(x - r * 0.3, y - r * 0.35, 0.55, 0.55, ice, { k: 0, v: 0.42 });
      }, { bev: 1 });
    }
    if (f % 16 < 8) spark(58, 10, f % 16 < 4 ? 2 : 1, M.water);
  }

  function render(f) {
    fb.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    finish();
  }
  // 固定の部品を先に作っておき、再生開始直後のもたつきを防ぐ
  render(0);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return evaporative_cooler_hi;
}
]);
