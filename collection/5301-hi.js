window.pixelBatch("5301-hi",[
function(){
const color_vision_plate_hi = (() => {
  // 色覚検査の点描図　12fps・48コマ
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

  // 蝶の形（左右の羽と胴と触角）
  function inFly(x, y) {
    const u = Math.abs(x - 34);
    const wing = (cx, cy, rx, ry, a) => { const dx = u - cx, dy = y - cy, c = Math.cos(a), s = Math.sin(a); return ((dx * c + dy * s) / rx) ** 2 + ((dy * c - dx * s) / ry) ** 2 <= 1; };
    return wing(11.5, 26.5, 11.5, 6.6, -0.52) || wing(8.2, 43.5, 7.2, 5.6, 0.62) || (u < 1.9 && y > 23 && y < 49) || (y > 14 && y < 24 && Math.abs(u - 1.2 - (24 - y) * 0.6) < 1.2);
  }
  const DOTS = [];
  let n = 0;
  for (let row = 0; row < 23; row++) for (let col = 0; col < 22; col++) {
    n++;
    const x = 7.5 + col * 2.6 + (row % 2) * 1.3 + (rnd(n) - 0.5) * 0.7, y = 7.8 + row * 2.4 + (rnd(n + 700) - 0.5) * 0.7;
    const r = 0.84 + rnd(n + 300) * 0.6;
    if (Math.hypot(x - 34, y - 34) + r > 27.8) continue;
    DOTS.push({ x, y, r, fly: inFly(x, y), a: rnd(n + 40), b: rnd(n + 500) });
  }
  const tone = l => mat(l, "soft", { bv: 0, d: 0.03 });
  const OR = [tone(["#8a2e10", "#c25316", "#ee7a1e", "#ffa03a", "#ffd58a"]), tone(["#9c3d14", "#d96318", "#ff8f24", "#ffb347", "#ffe3a4"]), tone(["#b85a14", "#e88a20", "#ffb347", "#ffd070", "#fff0c6"])];
  const GR = [tone(["#0f3a2a", "#1d5c38", "#2f8444", "#52b04e", "#a6e07a"]), tone(["#16432f", "#27703f", "#39a34a", "#6fcf55", "#c6f29a"]), tone(["#27703f", "#4aa84c", "#7ed45a", "#b4ea80", "#eaffcc"])];
  const card = mat(["#7a5c48", "#c9a878", "#e8d2a4", "#fbecc6", "#fffaea"], "paper");

  function scene(f, t) {
    part(() => {
      ell(34, 34, 30.4, 30.4, card, { k: 0.45, v: 0.06 });
      ell(34, 34, 28.6, 28.6, card, { k: 0, v: 0.1, f: (x, y, v) => { const d = Math.hypot(x - 34, y - 34); return d > 28 ? (x + y < 68 ? 0.4 : 0.98) : v + (d < 20 && x + y < 58 ? 0.07 : 0); } });
    }, { key: "base", bev: 4 });
    const reveal = 0.5 + 0.5 * Math.cos(t * TAU);
    part(() => {
      for (const d of DOTS) {
        const orange = d.fly && d.a * 0.8 < reveal + 0.1;
        const set = orange ? OR : GR;
        const m = set[d.b < 0.34 ? 0 : d.b < 0.7 ? 1 : 2];
        ell(d.x, d.y, d.r, d.r, m, { gl: d.r > 0.95 ? 0.22 : 0 });
      }
    }, { bev: 1, hl: 0, sh: 0, ink: false });
    DOTS.forEach((d, i) => {
      const k = (f + Math.floor(d.a * 48)) % 48;
      if (i % 29 === 0 && k < 6) spark(d.x, d.y, k < 2 || k > 3 ? 1 : 2.2, d.fly ? M.gold : M.green);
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
return color_vision_plate_hi;
},
function(){
const organ_cooler_hi = (() => {
  // 臓器搬送の保冷箱　12fps・48コマ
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
  const mist = mat(["#4f9fe8", "#86cdf6", "#c8efff", "#eefaff", "#ffffff"], "soft");
  const screen = mat(["#0a1030", "#131f52", "#1b2f6e", "#2a56b0"], "soft", { bv: 0 });
  function screw(x, y) { ell(x, y, 1, 1, M.steel, { v: 0.1 }); line(x - 0.5, y, x + 0.5, y, M.steel, 0.15, 0.25); }

  function scene(f, t) {
    part(() => {
      tube(21, 24, 23, 12, 3, 3, M.red);
      tube(23, 12, 45, 12, 3, 3, M.red);
      tube(45, 12, 47, 24, 3, 3, M.red);
      ell(23, 12, 3, 3, M.red); ell(45, 12, 3, 3, M.red);
      rbox(28, 9, 12, 6, 2, M.red, 0.34);
      for (let x = 29.5; x < 39; x += 2.2) line(x, 9.6, x, 13.6, M.red, 0.62, 0.45);
    }, { key: "handle" });
    part(() => {
      rbox(9, 30, 50, 29, 4, shell, 0.62, { g: 0.3 });
      for (const y of [33.5, 55]) { line(11, y, 56, y, shell, 0.34, 0.35); line(11, y + 0.9, 56, y + 0.9, shell, 0.92, 0.3); }
      line(12, 36, 12, 52, shell, 0.95, 0.5); line(56.5, 36, 56.5, 52, shell, 0.34, 0.5);
      for (const x of [13, 54]) for (const y of [56.6]) screw(x, y);
      rbox(13, 59, 8, 3, 1, M.steel, 0.36); rbox(47, 59, 8, 3, 1, M.steel, 0.36);
    }, { key: "body", bev: 4 });
    part(() => {
      rbox(7, 21, 54, 11, 4, shell, 0.68, { g: 0.28 });
      line(10, 28.6, 57, 28.6, shell, 0.34, 0.4); line(10, 29.6, 57, 29.6, shell, 0.9, 0.3);
      line(12, 23, 20, 23, shell, 1, 0.5);
      screw(10.5, 25); screw(56.5, 25);
    }, { key: "lid", bev: 4 });
    for (const lx of [13, 49]) part(() => {
      rbox(lx, 26.5, 6, 10, 1.4, M.steel, 0.66, { g: 0.3 });
      rbox(lx + 1.4, 30, 3.2, 5, 0.6, M.steel, 0.3);
      line(lx + 1.5, 28, lx + 3.8, 28, M.steel, 0.98, 0.35);
    }, { key: "latch" + lx });
    part(() => {
      poly([[21.5, 35.5], [30.5, 35.5], [30.5, 40.5], [35.5, 40.5], [35.5, 49.5], [30.5, 49.5], [30.5, 54.5], [21.5, 54.5], [21.5, 49.5], [16.5, 49.5], [16.5, 40.5], [21.5, 40.5]], M.green, 0.56, { g: 0.34 });
      curve([[23, 38], [23, 42], [19, 42], [19, 46]], M.green, 0.88, 0.45);
    }, { key: "cross", bev: 4, hl: 0.22, sh: 0.22 });
    const on = (f % 16) < 9;
    part(() => {
      rbox(41, 37, 14, 17, 2.4, M.steel, 0.5, { g: 0.34 });
      rbox(43, 39, 10, 6.5, 1, screen, 0.4);
      // 温度の表示棒
      for (let i = 0; i < 4; i++) box(44.2 + i * 2.1, 43 - i * 0.8, 1.4, 1.2 + i * 0.8, M.water, i < 2 || on ? 0.78 : 0.3);
      line(44, 40.4, 46.5, 40.4, M.water, on ? 0.95 : 0.55, 0.35);
      ell(48, 49.2, 3.4, 3.4, M.steel, { v: -0.25 });
      ell(48, 49.2, 2.6, 2.6, on ? M.water : M.blue, { gl: 0.4, v: on ? 0.1 : -0.2 });
      screw(43, 52); screw(53, 52);
    });
    if (on) for (const q of [[48, 44.7], [43, 49.2], [53.3, 49.2], [48, 54.2]]) glint(q[0], q[1], 0.55, M.water, 0.7);
    for (let k = 0; k < 10; k++) {
      const q = (t * 2 + k / 10) % 1, side = k % 2 ? 1 : -1;
      const x = 34 + side * (24 + q * 6 + (k % 3)), y = 33 + q * 20 + Math.sin(q * TAU + k) * 2 - (k % 4);
      const r = q < 0.2 ? 0.9 : q < 0.7 ? 1.7 : 1;
      glint(x - r * 0.8, y + 0.3, r * 0.75, mist, 0.45);
      glint(x + r * 0.9, y + 0.4, r * 0.7, mist, 0.4);
      glint(x, y - r * 0.25, r, mist, 0.72);
      glint(x - r * 0.3, y - r * 0.55, r * 0.4, mist, 0.98);
    }
    if (f % 24 < 8) spark(14, 24, f % 24 < 4 ? 2 : 1, M.water);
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
return organ_cooler_hi;
},
function(){
const pill_packer_hi = (() => {
  // 薬の自動分包機　12fps・48コマ
  const S = 68, PAD = 0, N = 48;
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
  const glass = mat(["#5a86b8", "#8ab4d8", "#b4d8f0", "#d4eefc", "#f4fdff"], "soft");
  const film = mat(["#7a92c0", "#a8c2e4", "#cfe2f8", "#e8f4ff", "#ffffff"], "paper");
  const PILLS = [M.red, M.gold, M.water, M.green, M.pink, M.orange, M.purple, M.white];
  function pill(x, y, m, a, kind) {
    if (kind % 2) {
      const dx = Math.cos(a) * 0.9, dy = Math.sin(a) * 0.9;
      tube(x - dx, y - dy, x, y, 1.25, 1.25, m);
      tube(x, y, x + dx, y + dy, 1.25, 1.25, M.white);
    } else { ell(x, y, 1.6, 1.5, m, { gl: 0.35 }); line(x - 0.7, y + 0.2, x + 0.7, y - 0.2, m, 0.34, 0.22); }
  }

  function scene(f) {
    const k = f % 24;
    part(() => {
      rbox(9, 5, 50, 38, 4, shell, 0.66, { g: 0.3 });
      line(12, 8, 55, 8, shell, 0.98, 0.45); line(12, 39.5, 55, 39.5, shell, 0.36, 0.45);
      line(10.6, 12, 10.6, 36, shell, 0.95, 0.4);
    }, { key: "body", bev: 4 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = 13 + c * 11, y = 10 + r * 11, n = r * 4 + c;
      part(() => {
        rbox(x, y, 9, 9, 1.4, shell, 0.4);
        rbox(x + 1, y + 1, 7, 7, 0.8, glass, 0.6, { g: 0.4 });
        const q = [[2.6, 6.2], [6, 6.6], [4.6, 4.4], [2.6, 3.6]];
        for (let i = 0; i < 4; i++) pill(x + q[i][0], y + q[i][1] - (i === 3 && c % 2 ? 0 : 0), PILLS[n], rnd(n * 5 + i) * 3.1, n + (i > 2 ? 1 : 0));
        line(x + 1.6, y + 3.4, x + 3.6, y + 1.4, glass, 1, 0.35);
        line(x + 6, y + 7, x + 7.2, y + 5.8, glass, 0.95, 0.25);
      }, { key: "win" + n, bev: 2 });
    }
    part(() => {
      rbox(14, 33, 8, 3.4, 0.8, M.steel, 0.3);
      box(15, 34, 3, 1.4, M.green, f % 12 < 6 ? 0.8 : 0.36); box(19, 34, 2, 1.4, M.gold, 0.66);
      rbox(46, 33, 8, 3.4, 0.8, M.steel, 0.3);
      for (let i = 0; i < 6; i++) box(47 + i, 34, 0.7, 1.4, M.water, (i + Math.floor(f / 4)) % 6 < 4 ? 0.8 : 0.35);
    });
    part(() => {
      poly([[26, 32], [42, 32], [37, 43], [31, 43]], shell, (lx) => 0.78 - (lx - 26) / 16 * 0.55);
      line(27, 33.6, 41, 33.6, shell, 0.95, 0.35);
      line(31.5, 41.6, 36.5, 41.6, shell, 0.3, 0.4);
    }, { key: "funnel" });
    const move = ease(k / 8) * 14;
    part(() => {
      rbox(7, 46, 54, 16, 0.8, film, 0.66, { g: 0.3 });
      for (let s = -1; s < 5; s++) {
        const x = 3 + s * 14 + move;
        const put1 = (dx, y, w, h, v) => { const a = Math.max(8, x + dx), b = Math.min(60, x + dx + w); if (b > a) box(a, y, b - a, h, film, v); };
        put1(0, 46, 1, 15.6, 0.38); put1(1.1, 46, 0.8, 15.6, 0.98);
        put1(3, 49, 10, 9.6, 0.82);
        put1(3, 49, 10, 0.8, 1); put1(3, 58, 10, 0.8, 0.5);
        const filled = x + 6 > 34 || (x + 6 > 22 && k >= 15);
        if (filled) [[M.red, 5, 54.4, 1], [M.gold, 9.4, 55.6, 0], [M.water, 8.2, 52, 1]].forEach(q => { const px = x + q[1]; if (px > 9 && px < 58) pill(px, q[2], q[0], q[1] * 0.7, q[3]); });
        put1(4, 50.4, 0.8, 5, 1);
      }
      for (let x = 9; x < 60; x += 2.4) { box(x, 46.4, 1, 1, film, 0.4); box(x, 60, 1, 1, film, 0.4); }
    }, { bev: 2 });
    if (k >= 9 && k < 16) {
      const q = (k - 9) / 7;
      [[M.red, 32, 0, 1], [M.gold, 36, 0.25, 0], [M.water, 34, 0.45, 1]].forEach(p => {
        const v = q - p[2];
        if (v >= 0) part(() => pill(p[1], 43.4 + v * 16, p[0], v * 6 + p[1], p[3]));
      });
    }
    const press = k >= 17 && k < 21;
    for (const y of [press ? 45 : 43, press ? 59 : 62]) {
      part(() => { rbox(27, y, 15, 2.2, 0.6, M.steel, 0.6, { g: 0.3 }); line(28, y + 0.3, 40, y + 0.3, M.steel, 0.95, 0.25); }, { bev: 1 });
    }
    if (press) { spark(24, 47, 2, M.gold); spark(45, 47, 2, M.gold); }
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
return pill_packer_hi;
},
function(){
const lumbar_corset_hi = (() => {
  // 腰痛用コルセット　12fps・48コマ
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

  const belt = mat(["#0c1138", "#1b2a64", "#27489a", "#3470c8", "#59a0e6", "#9ad2f8"], "cloth");
  const mesh = mat(["#1d1c2e", "#3a3a4e", "#57586e", "#7c7f96", "#a9adc0", "#d8dbea"], "cloth");
  const strap = mat(["#4a4868", "#6b6a86", "#9b9cb8", "#c8cbe0", "#e9ecf7", "#ffffff"], "cloth");

  function scene(f) {
    let c;
    if (f < 10) c = 1;
    else if (f < 18) c = 1 - ease((f - 10) / 8);
    else if (f < 24) c = 0;
    else if (f < 36) c = ease((f - 24) / 12);
    else c = 1;
    const snap = f >= 36 && f < 40 ? 1 : 0;
    const hw = lerp(29, 23, c) - snap;
    const arc = u => Math.sqrt(Math.max(0, 1 - u * u)) * 6 * c;
    const X = 33.5;
    const cyl = u => 0.22 * c * (Math.sqrt(Math.max(0, 1 - u * u * 0.95)) - 0.65) - u * 0.12 * c;
    const rest = c === 0 || c === 1 ? c + "/" + hw : null;
    if (c > 0.05) part(() => {
      shape(X - hw, 16, X + hw, 46, belt, (lx, ly) => {
        const u = (lx - X) / hw, a = arc(u);
        if (ly < 26 - a || ly > 26 + a + 2) return null;
        if (ly < 27.4 - a) return 0.86 - Math.abs(u) * 0.2;
        const s = Math.asin(clamp(u, -1, 1)) / (Math.PI / 2);
        return 0.14 + Math.abs(u) * 0.22 + (((s * 6 + 12) % 1) < 0.1 ? 0.12 : 0);
      });
    }, { bev: 2, key: rest && "back" + rest });
    part(() => {
      shape(X - hw, 22, X + hw, 56, belt, (lx, ly) => {
        const u = (lx - X) / hw, top = 26 + arc(u), h = 22;
        if (ly < top || ly > top + h) return null;
        const d = ly - top;
        const s = Math.asin(clamp(u, -1, 1)) / (Math.PI / 2);
        const stay = ((s * 3.5 + 10.5) % 1);
        let v = 0.58 + cyl(u);
        if (d < 2.4) v += d < 1.1 ? 0.34 : 0.16;
        else if (d > h - 2.4) v += d > h - 1.1 ? -0.3 : -0.12;
        else if (d < 3.4 || d > h - 3.4) v += (Math.floor(lx * 1.1) % 2 ? 0.3 : -0.08);
        else if (stay < 0.05) v += 0.3;
        else if (stay < 0.13) v += 0.12;
        else if (stay < 0.2) v -= 0.26;
        return v;
      });
    }, { bev: 3, key: rest && "front" + rest });
    const fx = lerp(X + 16, X - 9, c);
    part(() => {
      shape(fx, 29, fx + 19, 56, mesh, (lx, ly) => {
        const u = (lx - X) / hw, top = 28 + arc(u), d = ly - top;
        if (d < 0 || d > 20 || lx > X + hw + 4) return null;
        if (d < 2) return 0.85;
        if (d > 18) return 0.24;
        if (d < 3 || d > 17 || lx < fx + 1.4 || lx > fx + 17.6) return Math.floor((lx + ly) * 1.2) % 2 ? 0.9 : 0.4;
        const dot1 = (Math.floor(lx * 1.05) % 3 === 0 && Math.floor(ly * 1.05) % 3 === 0);
        return (dot1 ? 0.3 : 0.64) - (lx - fx) / 19 * 0.2;
      });
    }, { bev: 3, key: rest && "flap" + rest });
    const pull = f >= 30 && f < 44 ? (f < 36 ? ease((f - 30) / 6) : 1 - ease((f - 38) / 6)) : 0;
    for (const s of [-1, 1]) {
      const x0 = X + s * (hw - 3), x1 = X + s * (hw + 1 + pull * 2), y1 = 52 - pull * 7;
      part(() => {
        for (const y of [34, 46]) {
          line(x0, y + 0.5, x1, y1 + 0.5, M.gold, 0.62, 0.75);
          line(x0, y + 0.2, x1, y1 + 0.2, M.gold, 0.9, 0.25);
          ell(x0, y + 0.5, 1.4, 1.4, M.steel, { gl: 0.3 });
        }
        rbox(x1 - 2, y1, 5, 7.4, 1.6, M.red, 0.56, { g: 0.4 });
        for (let i = 2; i < 6; i += 1.6) line(x1 - 1, y1 + i, x1 + 1.6, y1 + i, M.red, 0.82, 0.3);
      });
    }
    if (f >= 36 && f < 46) {
      const r = f < 40 ? 3 : 2;
      spark(12, 20, r, M.gold); spark(55, 17, r - 1, M.gold); spark(34, 59, r - 1, M.gold);
    }
    if (f < 10 && f % 10 < 5) spark(22, 36, 2, M.water);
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
return lumbar_corset_hi;
},
function(){
const urinary_bladder_hi = (() => {
  // 膀胱　12fps・48コマ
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

  const duct = mat(["#5a2a2c", "#8c4438", "#b8684c", "#dc9270", "#f4b890", "#ffe0c0"], "skin");
  const wall = mat(["#7a3a34", "#b4624c", "#dc9268", "#f4bc8c", "#ffdcae", "#fff0d4", "#fffbf0"], "skin");
  const inner = mat(["#8c4438", "#c06c52", "#e59a74", "#f4b488", "#ffd2a8"], "skin");
  const urine = mat(["#8a5412", "#c28418", "#eaac28", "#ffcb3d", "#ffe57a", "#fff6c0"], "soft");

  function scene(f, t) {
    const b = 0.5 - 0.5 * Math.cos(t * TAU);
    const rx = lerp(17, 22, b), ry = lerp(15, 19, b), cy = 39;
    const paths = [[[13, 7], [18, 16], [15, 27], [22, 36]], [[54, 7], [49, 16], [52, 27], [45, 36]]];
    paths.forEach((p, s) => part(() => {
      for (let k = 0; k < 3; k++) { tube(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], 3, 3, duct); ell(p[k + 1][0], p[k + 1][1], 3, 3, duct); }
      ell(p[0][0], p[0][1], 3.3, 2.4, duct, { v: 0.06 });
      ell(p[0][0], p[0][1], 1.6, 1.1, duct, { k: 0, v: -0.42 });
      curve([p[0], p[1], p[2], p[3]].map(q => [q[0] - 0.9, q[1]]), duct, 0.92, 0.3);
    }, { key: "duct" + s }));
    part(() => {
      tube(34, cy + ry - 3, 34, 62, 4.5, 3, duct);
      ell(34, 62, 3, 1.6, duct, { v: -0.1 });
      line(32.3, cy + ry + 1, 32.8, 60, duct, 0.9, 0.3);
    });
    part(() => {
      ell(34, cy, rx, ry, wall, { gl: 0.2, v: 0.03 });
      const lv = cy + ry - lerp(9, 2 * ry - 9, b);
      ell(34, cy + 1, rx - 3.6, ry - 3.6, inner, { k: -0.45, v: 0.05 });
      shape(34 - rx + 4, cy - ry + 5, 34 + rx - 4, cy + ry - 3, urine, (lx, ly) => {
        const nx = (lx - 34) / (rx - 4), ny = (ly - cy - 1) / (ry - 4);
        const d = nx * nx + ny * ny;
        if (d > 1) return null;
        const w = lv + Math.sin(lx * 0.45 + t * TAU * 3) * 1.2;
        if (ly < w) return null;
        if (ly < w + 0.9) return 0.98;
        if (ly < w + 2) return 0.82;
        return 0.7 - (nx + ny) * 0.13 - d * 0.14 + (Math.sin(lx * 0.5 + ly * 0.8 - t * TAU * 2) > 0.86 ? 0.12 : 0);
      });
      // 表面の血管と艶
      curve([[34 + rx * 0.55, cy - ry * 0.6], [34 + rx * 0.66, cy - ry * 0.34], [34 + rx * 0.86, cy - ry * 0.24]], duct, 0.62, 0.35);
      curve([[34 + rx * 0.66, cy - ry * 0.34], [34 + rx * 0.66, cy - ry * 0.08]], duct, 0.62, 0.25);
      curve([[34 - rx * 0.9, cy + ry * 0.2], [34 - rx * 0.76, cy + ry * 0.34], [34 - rx * 0.74, cy + ry * 0.55]], duct, 0.66, 0.3);
      curve([[34 - rx * 0.72, cy - ry * 0.22], [34 - rx * 0.6, cy - ry * 0.48], [34 - rx * 0.38, cy - ry * 0.66]], wall, 1, 0.7);
      ell(34 - rx * 0.76, cy - ry * 0.04, 0.9, 0.9, wall, { k: 0, v: 0.42 });
      curve([[34 - rx * 0.3, cy + ry - 1.8], [34, cy + ry - 1.2], [34 + rx * 0.3, cy + ry - 1.8]], duct, 0.4, 0.45);
    }, { bev: 3, hl: 0.08 });
    paths.forEach((p, s) => {
      for (let k = 0; k < 2; k++) {
        const q = ((t * 3 + k / 2 + s * 0.25) % 1) * 3, i = Math.min(2, Math.floor(q)), v = q - i;
        const x = lerp(p[i][0], p[i + 1][0], v), y = lerp(p[i][1], p[i + 1][1], v);
        if (Math.hypot((x - 34) / rx, (y - cy) / ry) < 1.05) continue;
        glint(x, y - 1.9, 0.45, urine, 0.7); glint(x, y - 1, 0.75, urine, 0.74); glint(x, y + 0.2, 1.2, urine, 0.72); glint(x - 0.4, y - 0.1, 0.4, urine, 1);
      }
    });
    const d = (t * 4) % 1;
    if (d > 0.3) { glint(34, 55.6 + d * 7, 0.5, urine, 0.7); glint(34, 56.6 + d * 7, 1, urine, 0.72); glint(33.6, 56.3 + d * 7, 0.35, urine, 1); }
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
return urinary_bladder_hi;
},
function(){
const shoulder_joint_hi = (() => {
  // 肩の球関節　12fps・48コマ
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

  const bone = mat(["#4a2c2a", "#8a5c44", "#bc9064", "#e0c08c", "#f6e0b4", "#fff2d8", "#fffcf2"], "stone");
  const cart = mat(["#1b3f86", "#2f6fc8", "#4f9fe8", "#86cdf6", "#c8efff", "#f4fdff"], "soft");
  const marrow = mat(["#7a3a2a", "#a85a3a", "#d08a54", "#ecb878", "#ffd8a0"], "stone", { bv: 0 });
  const pore = (x, y) => part(() => { ell(x, y, 0.7, 0.55, bone, { k: 0, v: -0.22 }); }, { ink: false, bev: 1 });

  function scene(f, t) {
    const th = lerp(0.1, 1.55, 0.5 - 0.5 * Math.cos(t * TAU));
    const hx = 31, hy = 31, ex = hx + Math.sin(th) * 26, ey = hy + Math.cos(th) * 26;
    part(() => {
      poly([[5, 14], [15, 17], [21, 23], [21, 40], [15, 50], [11, 60], [6, 46]], bone, (lx, ly) => (lx < 9 ? 0.74 : lx > 16 ? 0.4 : ly < 24 ? 0.84 : 0.66) - (ly - 14) / 46 * 0.14);
      curve([[9, 25], [10, 36], [12, 44], [11.6, 52]], bone, 0.34, 0.8);
      curve([[10, 25], [11, 36], [13, 44]], bone, 0.92, 0.35);
      curve([[7, 20], [11, 24], [15, 25]], bone, 0.42, 0.35);
      for (let i = 0; i < 6; i++) ell(9 + rnd(i) * 8, 27 + i * 4 - rnd(i + 9) * 3, 0.6, 0.5, bone, { k: 0, v: -0.26 });
    }, { key: "scap", bev: 4 });
    part(() => {
      tube(10, 17, 22, 9, 4, 4, bone); ell(22, 9, 4, 4, bone);
      tube(22, 9, 36, 12, 4, 3, bone); ell(36, 12, 3.2, 3.2, bone, { v: 0.04 });
      curve([[11, 15.4], [22, 7], [34, 10]], bone, 0.96, 0.5);
      line(30, 9.5, 31.5, 13.8, bone, 0.4, 0.3);
    }, { key: "clav" });
    part(() => {
      shape(12, 15, 31, 47, cart, (lx, ly) => {
        const d = Math.hypot(lx - 31, ly - 31);
        if (d < 11 || d > 17.5 || lx > 27 || Math.abs(ly - 31) > 14) return null;
        if (d < 12.2) return 0.94;
        if (d < 13.4) return 0.62;
        return null;
      });
      shape(12, 15, 31, 47, bone, (lx, ly) => {
        const d = Math.hypot(lx - 31, ly - 31);
        if (d < 13.4 || d > 17.5 || lx > 27 || Math.abs(ly - 31) > 14) return null;
        return (d < 14.6 ? 0.82 : d < 16.2 ? 0.62 : 0.42) - (ly - 17) / 28 * 0.2;
      });
    }, { key: "socket" });
    part(() => {
      tube(hx + Math.sin(th) * 6, hy + Math.cos(th) * 6, ex, ey, 6, 4.2, bone);
      ell(ex, ey, 6, 6, bone);
      ell(ex + Math.cos(th) * 2, ey - Math.sin(th) * 2, 2, 2, bone, { k: -0.5, v: -0.04 });
      // 断面の中身と骨の筋
      const sx = Math.sin(th), sy = Math.cos(th);
      tube(hx + sx * 13, hy + sy * 13, hx + sx * 19, hy + sy * 19, 1.8, 1.4, marrow);
      line(hx + sx * 11 + sy * 3.4, hy + sy * 11 - sx * 3.4, ex - sx * 5 + sy * 2.4, ey - sy * 5 - sx * 2.4, bone, 0.95, 0.5);
      line(hx + sx * 12 - sy * 3.6, hy + sy * 12 + sx * 3.6, ex - sx * 6 - sy * 2.6, ey - sy * 6 + sx * 2.6, bone, 0.36, 0.4);
      ell(hx, hy, 11, 11, bone, { gl: 0.25, v: 0.03 });
      shape(hx - 11, hy - 11, hx + 11, hy + 11, cart, (lx, ly) => {
        const dx = lx - hx, dy = ly - hy, d = Math.hypot(dx, dy);
        return d > 8.6 && d <= 11 && dx < 1 ? (d > 10 ? 0.55 : dy > 4 ? 0.62 : dy < -5 ? 0.92 : 0.8) : null;
      });
      curve([[hx - 6.8, hy - 2], [hx - 5.4, hy - 5.4], [hx - 2, hy - 7.2]], cart, 1, 0.5);
      ell(hx + 4, hy + 4, 0.9, 0.7, bone, { k: 0, v: -0.2 }); ell(hx + 1.5, hy + 6.5, 0.7, 0.6, bone, { k: 0, v: -0.2 });
    });
    const g2 = f % 12;
    spark(20, 31, g2 < 4 ? 2 : g2 < 8 ? 4 : 3, M.gold);
    for (let k = 0; k < 5; k++) {
      const a = th - 0.15 - k * 0.14;
      if (a > 0.1) glint(hx + Math.sin(a) * 31, hy + Math.cos(a) * 31, 1.1 - k * 0.14, cart, 0.66 - k * 0.04);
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
return shoulder_joint_hi;
},
function(){
const bob_haircut_hi = (() => {
  // 内巻きボブの髪　12fps・48コマ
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

  const hairD = mat(["#120708", "#241010", "#3a1c14", "#55291a", "#7a3f22", "#a8622f", "#dc9a52"], "hair");
  const hairL = mat(["#1a0a0a", "#3e2019", "#6b3720", "#8c4a26", "#b4702f", "#e0a555", "#ffe0a4"], "hair");
  const face = mat(["#8c4438", "#c06c52", "#e59a74", "#f8bd92", "#ffd6b2", "#ffe8d0", "#fff6ea"], "skin");
  const lip = mat(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64"], "none", { bv: 0 });
  const iris = mat(["#120a14", "#2a1620", "#55302a", "#8a5030", "#c5833f"], "none", { bv: 0 });
  const blush = mat(["#f8a892", "#ff9aa0", "#ffb8bc", "#ffd0cc"], "none", { bv: 0, d: 0.3 });

  function scene(f, t) {
    const sw = Math.sin(t * TAU * 2);
    const tilt = sw * 1.6;
    const bend = (y) => sw * 4.5 * Math.pow(clamp((y - 26) / 30, 0, 1), 1.6);
    const sway = y => Math.round((tilt + bend(y)) * Z), lean = Math.round(tilt * Z);
    part(() => {
      const shade = (x, y, v) => v - (y > 40 ? 0.12 : 0) + (Math.sin(x * 1.5) > 0.8 ? 0.07 : 0);
      ell(34, 33, 26, 27, hairD, { v: -0.08, f: shade });
      shape(8, 33, 60, 54, hairD, (x, y) => 0.36 - Math.abs(x - 34) / 160 + (Math.sin(x * 1.5 + y * 0.12) > 0.75 ? 0.1 : 0));
      ell(17, 51, 10, 8, hairD, { f: shade }); ell(51, 51, 10, 8, hairD, { v: -0.08, f: shade });
    }, { key: "back", row: sway });
    part(() => { box(29, 52, 11, 10, face, (x, y) => (y < 55.5 ? 0.3 : 0.58 - (x - 29) / 40)); }, { key: "neck", dx: lean });
    part(() => { ell(34, 40, 18, 18, face, { k: 0.55, v: 0.12 }); }, { bev: 3, hl: 0.06, key: "face", dx: lean });
    const blink = f % 48 > 20 && f % 48 < 23;
    part(() => {
      for (const ex of [26, 42]) {
        if (blink) { curve([[ex - 3.2, 42.4], [ex, 43.6], [ex + 3.2, 42.4]], hairD, 0.12, 0.55); }
        else {
          ell(ex, 42.4, 3, 4, iris, { k: 0, v: -0.36 });
          ell(ex, 43.6, 2.3, 2.5, iris, { k: 0, f: (x, y) => 0.18 + (y - 42) * 0.2 });
          ell(ex, 42.6, 1.3, 1.7, iris, { k: 0, v: -0.58 });
          ell(ex - 1, 40.6, 1.2, 1.2, M.white, { k: 0, v: 0.45 });
          ell(ex + 1.2, 44.4, 0.55, 0.55, M.white, { k: 0, v: 0.45 });
          curve([[ex - 3.5, 40], [ex - 1.6, 38.2], [ex + 1.6, 38.2], [ex + 3.5, 40]], hairD, 0.08, 0.6);
          curve([[ex - 3, 35.8], [ex, 35], [ex + 3, 35.8]], hairD, 0.34, 0.45);
        }
      }
      ell(22.5, 48.2, 3.2, 1.7, blush, { k: 0, v: -0.1 }); ell(45.5, 48.2, 3.2, 1.7, blush, { k: 0, v: -0.1 });
      for (const x of [21.5, 44.5]) for (let i = 0; i < 3; i++) line(x + i * 1.2, 49, x + i * 1.2 + 0.7, 47.6, lip, 0.8, 0.18);
      line(33.6, 46.6, 34.4, 47.4, face, 0.36, 0.4);
      poly([[31, 50.6], [37, 50.6], [35.4, 53.4], [32.6, 53.4]], lip, (x, y) => (y > 52 ? 0.82 : 0.3));
      curve([[31, 50.8], [32.5, 51.6], [34, 51], [35.5, 51.6], [37, 50.8]], lip, 0.15, 0.3);
    }, { ink: false, bev: 1, hl: 0, sh: 0, key: "eyes" + blink, dx: lean });
    for (const s of [-1, 1]) part(() => {
      const X = 34 + s * 20;
      poly([[X - 5, 24], [X + 5, 24], [X + 6, 46], [X + 4, 54], [X - s * 3, 57], [X - s * 7, 54], [X - s * 2, 50], [X - 4 * s, 40]], hairL, (lx, ly) => {
        const u = (X - lx) + (ly > 44 ? (ly - 44) * 0.25 * s : 0);
        let v = 0.34 + u * 0.035 + (Math.sin(u * 2.1) > 0.7 ? 0.12 : 0);
        v += 0.3 * Math.exp(-Math.pow((ly - 36 - u * 0.4) / 2.6, 2));
        return v - (ly > 52 ? 0.1 : 0);
      });
      curve([[X - 1, 30], [X - s * 0.5, 42], [X - s * 2.5, 51], [X - s * 5, 53.5]], hairL, 0.66, 0.4);
      curve([[X + s * 2.5, 30], [X + s * 2.5, 44], [X + s * 1, 52]], hairL, 0.22, 0.35);
    }, { key: "lock" + s, row: sway });
    part(() => {
      shape(10, 6, 58, 36, hairL, (lx, ly) => {
        const d = ((lx - 34) / 24) ** 2 + ((ly - 29) / 23) ** 2;
        if (d > 1) return null;
        const edge = 34 - ((lx - 34) / 22) ** 4 * 3;
        if (ly > edge) return null;
        const flow = (lx - 34) * (1 + (30 - ly) * 0.012);
        let v = 0.56 - (lx - 10) / 48 * 0.24 - d * 0.1 + (Math.sin(flow * 2.3) > 0.7 ? 0.09 : 0) - (Math.sin(flow * 1.1 + 2) > 0.92 ? 0.14 : 0);
        const ring = Math.abs(d - 0.45 - Math.sin(flow * 2.3) * 0.05);
        if (ring < 0.12 && lx < 47) v += 0.36 * (1 - ring / 0.12);
        if (ly > edge - 2.5) v -= (Math.sin(flow * 2.8) > 0.2 ? 0.2 : 0.06);
        return v;
      });
      curve([[30, 22], [28, 27], [27, 33.6]], hairL, 0.16, 0.35);
      curve([[42, 24], [43, 29], [43, 33.6]], hairL, 0.16, 0.35);
      curve([[20, 24], [17, 29], [16, 33]], hairL, 0.62, 0.3);
    }, { key: "fringe", dx: lean });
    part(() => {
      tube(44, 22, 55, 28, 2.2, 2.2, M.red);
      ell(55, 28, 2.2, 2.2, M.red);
      ell(44, 22, 2.8, 2.8, M.red, { gl: 0.5 });
      line(45.5, 21.6, 54, 26.2, M.red, 0.96, 0.4);
    }, { bev: 1, key: "pin", dx: lean });
    if (f % 16 < 8) spark(23 + tilt, 16, f % 16 < 4 ? 2 : 1, M.gold);
    if (f % 24 >= 12 && f % 24 < 18) spark(47 + tilt, 15, 1, M.gold);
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
return bob_haircut_hi;
},
function(){
const six_pack_hi = (() => {
  // 割れた腹筋　12fps・48コマ
  const S = 74, PAD = 3, N = 48;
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

  const body = mat(["#5a2a2c", "#8c4438", "#b8644a", "#dc8c66", "#f4ae84", "#ffd2a8", "#ffeed8"], "skin");
  const pants = mat(["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff"], "cloth");

  function scene(f) {
    const act = Math.floor(f / 6) % 8;
    for (const s of [-1, 1]) {
      const X = x => 34 + s * x;
      part(() => {
        tube(X(22), 13, X(27), 30, 6, 4.5, body, -0.02); ell(X(27), 30, 4.5, 4.5, body, { k: 0.8 });
        tube(X(27), 30, X(26), 48, 4.5, 3, body, -0.02);
        ell(X(26), 52, 3.5, 4, body, { v: -0.04 });
        for (let i = -1; i <= 1; i++) line(X(26) + i * 1.5, 52.6, X(26) + i * 1.5, 55.2, body, 0.34, 0.22);
        ell(X(23.6), 20, 3, 5.4, body, { k: 0.5, v: 0.14 });
        curve([[X(23), 27], [X(27), 29]], body, 0.36, 0.3);
        ell(X(27.4), 37, 1.8, 4.5, body, { k: 0.4, v: 0.12 });
      }, { key: "arm" + s });
    }
    part(() => {
      poly([[27, 4], [41, 4], [42, 9], [55, 12], [55, 22], [49, 30], [47, 42], [49, 54], [19, 54], [21, 42], [19, 30], [13, 22], [13, 12], [26, 9]], body,
        (lx, ly) => 0.62 - (lx - 34) * 0.009 - Math.pow(Math.abs(lx - 34) / 21, 4) * 0.22 - (ly < 11 && Math.abs(lx - 34) < 8 ? 0.14 : 0));
      curve([[30, 5], [31, 8], [32.5, 10.4]], body, 0.34, 0.4); curve([[38, 5], [37, 8], [35.5, 10.4]], body, 0.34, 0.4);
      curve([[20, 11.4], [26, 10.2], [32, 11.6]], body, 0.82, 0.45); curve([[48, 11.4], [42, 10.2], [36, 11.6]], body, 0.74, 0.45);
    }, { key: "torso", bev: 5 });
    for (const s of [-1, 1]) part(() => {
      const flex = act >= 6 ? 1 : 0;
      ell(34 + s * 9.5, 16, 10 + flex * 0.5, 7 + flex, body, { k: 0.75, v: 0.06, gl: flex ? 0.3 : 0.12 });
      curve([[34 + s * 3, 18], [34 + s * 8, 21.6 + flex], [34 + s * 14, 20]], body, 0.42, 0.3);
      ell(34 + s * 13, 18, 0.9, 0.7, body, { k: 0, v: -0.14 });
    });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const on = act === r * 2 + c || act === 7;
      const cx = c ? 39 : 29, cy = 28 + r * 7;
      part(() => {
        const g = on ? 1 : 0;
        const x = cx - 4 - g, y = cy - 2.4 - g, w = 9 + g * 2, h = 6.2 + g;
        rbox(x, y, w, h, 2.4, body, (lx, ly) => {
          const nx = (lx - (x + w / 2 - 0.5)) / (w / 2), ny = (ly - (y + h / 2 - 0.5)) / (h / 2);
          return (on ? 0.72 : 0.58) - nx * 0.1 - ny * 0.14 - (nx * nx + ny * ny) * 0.07;
        });
        if (on) ell(cx - 1.4, cy - 1, 2, 1.2, body, { k: 0, v: 0.36 });
      }, { bev: 3, hl: 0.18, sh: 0.2 });
      if (on && act !== 7) spark(c ? 46 : 22, cy, f % 6 < 3 ? 2 : 1, M.gold);
    }
    part(() => {
      curve([[34, 23], [33.7, 34], [34, 48]], body, 0.34, 0.45);
      curve([[21, 30], [22.4, 38], [24, 45]], body, 0.82, 0.4); curve([[47, 30], [45.6, 38], [44, 45]], body, 0.3, 0.4);
      for (const y of [31, 36, 41]) { line(22.6, y, 24.6, y + 1.8, body, 0.32, 0.35); line(45.4, y, 43.4, y + 1.8, body, 0.28, 0.35); }
      curve([[24, 46], [27, 49.5], [29, 51]], body, 0.36, 0.3); curve([[44, 46], [41, 49.5], [39, 51]], body, 0.32, 0.3);
      ell(34, 48.6, 0.9, 1.3, body, { k: 0, v: -0.34 });
    }, { key: "lines", ink: false, bev: 1, hl: 0, sh: 0 });
    part(() => {
      poly([[20, 51], [48, 51], [52, 64], [38, 64], [34, 58], [30, 64], [16, 64]], pants, (lx, ly) => 0.56 - (lx - 34) * 0.009 + (Math.sin(lx * 0.55 + (ly - 51) * 0.3) > 0.8 ? 0.1 : 0));
      curve([[34, 56], [33.4, 58]], pants, 0.2, 0.4); line(20, 56, 27, 60, pants, 0.3, 0.3); line(48, 56, 41, 60, pants, 0.22, 0.3);
      rbox(20, 51, 29, 4, 0.5, M.steel, 0.42);
      line(20, 51, 48, 51, M.steel, 0.74, 0.35);
      for (let x = 22; x < 47; x += 4) rbox(x, 52.4, 2, 1.6, 0.3, M.white, 0.78);
    }, { key: "pants" });
    if (act === 7) { spark(10, 8, 3, M.gold); spark(58, 8, 3, M.gold); spark(34, 37, 2, M.gold); }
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
return six_pack_hi;
},
function(){
const tornado_bottle_hi = (() => {
  // 瓶の中の渦巻き実験　12fps・60コマ
  const S = 76, PAD = 4, N = 60;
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

  const glass = mat(["#2a4a86", "#5a8ac4", "#8cbce4", "#bce2f6", "#def4ff", "#ffffff"], "none", { d: 0.03 });
  const liq = mat(["#0a1448", "#16328a", "#2356b8", "#337fd8", "#58aaec", "#9cd8fa", "#e8fbff"], "soft");

  function scene(f, t) {
    const rot = f < 46 ? 0 : ease((f - 46) / 14) * Math.PI;
    const q = f < 46 ? ease(f / 46) : 1;
    const cx = 33.5, cy = 33;
    const co = Math.cos(rot), si = Math.sin(rot);
    xf(rot, cx, cy, 0, 0);
    const half = (ly) => {
      const d = Math.abs(ly - cy);
      if (d < 3) return 4;
      if (d > 31) return 0;
      if (d < 6) return 5;
      if (d < 14) return 5 + (d - 6) * 1.1;
      return d > 29 ? 13 - (d - 29) * 1.5 : 14;
    };
    const uy = cy - 17 * co, ly2 = cy + 17 * co;
    const topHigh = uy <= ly2;
    const levUp = lerp(-6, 9, q), levDn = lerp(12, -4, q);
    let FU = 0, FE = 0, FW = 0, FY = 0;
    part(() => {
      const fill = (lx, ly) => {
        const h = half(ly), u = lx - cx;
        if (Math.abs(u) > h) return false;
        const upper = ly < cy;
        const wx = cx + u * co - (ly - cy) * si, wy = cy + u * si + (ly - cy) * co;
        const bc = upper ? uy : ly2;
        const lev = bc + ((upper ? topHigh : !topHigh) ? levUp : levDn) + Math.sin(wx * 0.5 + t * TAU * 6) * 0.8;
        FU = u / (h || 1); FE = h - Math.abs(u); FW = wy - lev; FY = wy;
        return true;
      };
      shape(cx - 15, cy - 31, cx + 15, cy + 31, liq, (lx, ly) => {
        if (!fill(lx, ly)) return null;
        const u = FU;
        if (FW < 0) {
          SM = glass;
          if (FE < 0.8) return 0.36;
          if (u > -0.74 && u < -0.56) return 1;
          return 0.72 - u * 0.14 - u * u * u * u * 0.2 + (u > 0.66 && u < 0.74 ? 0.16 : 0);
        }
        if (FE < 0.8) return 0.16;
        if (FW < 0.8) return 1;
        if (FW < 1.8) return 0.82;
        const sw = Math.sin(FY * 0.75 + (lx - cx) * 0.45 - t * TAU * 8);
        let v = 0.52 - u * 0.2 - Math.pow(Math.abs(u), 6) * 0.2 - Math.min(FW, 14) * 0.009;
        if (sw > 0.66) v += 0.2; else if (sw < -0.7) v -= 0.1;
        if (u < -0.66 && u > -0.78) v += 0.24;
        return v;
      });
    }, { bev: 1, hl: 0.1, sh: 0.1 });
    if (f < 46 && q < 0.96) {
      const top = uy + levUp;
      part(() => {
        shape(cx - 10, top, cx + 10, cy + 3, liq, (lx, ly) => {
          const k = (ly - top) / (cy + 3 - top);
          const r = lerp(6.4, 1.1, Math.sqrt(clamp(k, 0, 1))) * Math.min(1, (1 - q) * 4);
          const x = lx - cx - Math.sin(ly * 0.6 - t * TAU * 8) * 1.4 * (1 - k * 0.3);
          if (Math.abs(x) > r) return null;
          const sp = Math.sin(x / (r || 1) * 2.6 + ly * 0.9 - t * TAU * 12);
          return sp > 0.5 ? 0.98 : sp > -0.2 ? 0.82 : x < 0 ? 0.62 : 0.72;
        });
        const bot = ly2 + levDn;
        shape(cx - 3, cy + 2.6, cx + 3, bot, liq, (lx, ly) => {
          const x = lx - cx - Math.sin(ly * 0.8 - t * TAU * 10) * 0.8;
          return Math.abs(x - 0.4) > 1 ? null : x < 0.4 ? 0.94 : 0.56;
        });
      }, { ink: false, bev: 1, hl: 0, sh: 0 });
      const bot = ly2 + levDn;
      for (let k = 0; k < 9; k++) {
        const v = (t * 8 + k / 9) % 1;
        const y = bot + 1 + (1 - v) * Math.max(0, 61 - bot - 3);
        const x = cx + Math.sin(k * 2.3 + v * 7) * (2 + k % 3);
        glint(x, y, 0.5 + (k % 3) * 0.22, glass, 0.8);
        glint(x - 0.2, y - 0.2, 0.25, glass, 1);
      }
    }
    part(() => {
      rbox(27, 29, 14, 9, 1.2, M.red, 0.56, { g: 0.2 });
      for (let x = 29; x < 40; x += 2) { line(x, 29.6, x, 36.6, M.red, 0.3, 0.28); line(x + 0.7, 29.6, x + 0.7, 36.6, M.red, 0.84, 0.2); }
      line(27, 28.8, 40, 28.8, M.red, 0.8, 0.4);
    });
    part(() => {
      for (const y of [2, 63]) { rbox(24, y, 20, 2.4, 0.8, liq, 0.82); for (let x = 26; x < 43; x += 2.4) line(x, y - 0.2, x, y + 1.6, liq, 0.54, 0.22); }
      curve([[cx - 11, 18], [cx - 11.4, 11], [cx - 9.4, 6.4]], glass, 1, 0.75);
      curve([[cx - 11, 47], [cx - 11.2, 56]], glass, 1, 0.75);
      ell(cx - 10.8, 59.4, 0.8, 0.8, glass, { k: 0, v: 0.4 });
      curve([[cx + 11.4, 22], [cx + 11.8, 13]], glass, 0.96, 0.3);
      curve([[cx + 11.6, 45], [cx + 11.8, 53]], glass, 0.96, 0.3);
    }, { ink: false, bev: 1, hl: 0, sh: 0 });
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
return tornado_bottle_hi;
},
function(){
const red_cabbage_dye_hi = (() => {
  // 紫キャベツの指示薬　12fps・72コマ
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

  const glass = mat(["#3a4a7a", "#7a90bc", "#a8bedc", "#cfe2f4", "#eaf6ff", "#ffffff"], "none", { d: 0.03 });
  const liqs = {
    purple: mat(["#22103e", "#43207a", "#6a35aa", "#8e4cd0", "#b478ee", "#e0c0ff"]),
    red: mat(["#4a0818", "#8c1426", "#c42434", "#ec3d3c", "#ff7a70", "#ffc8c4"]),
    blue: mat(["#0e1c5a", "#1f3c92", "#2a62c0", "#3d8be0", "#70bcf6", "#c8efff"]),
    green: mat(["#0a2a22", "#1a5236", "#27804a", "#3faa4a", "#76d258", "#d0f8a0"])
  };

  function scene(f) {
    const T = (f + 46) % 72;
    const cups = [13, 34, 55], tone = [liqs.red, liqs.blue, liqs.green];
    const hit = [10, 26, 42];
    cups.forEach((x, i) => {
      let col = liqs.purple, mix = -1;
      const d = T - hit[i];
      if (d >= 0 && T < 60) { if (d < 6) mix = d / 6; else col = tone[i]; }
      else if (T >= 60 && T < 66) { mix = 1 - (T - 60) / 6; }
      const top = 40;
      const half = ly => (ly > 57 ? 9 - (ly - 57) * 0.55 : ly < 35 ? 9.2 : 8.2);
      const cup = () => {
        const body = (m, test, val) => shape(x - 10, 32.6, x + 10, 61.6, m, (lx, ly) => {
          const u = lx - x, h = half(ly);
          return Math.abs(u) > h || !test(u, ly, h) ? null : val(u, ly, h);
        });
        part(() => body(glass, () => true, (u, ly, h) => {
          if (ly < 35) return ly < 33.8 ? 1 : u > 4 ? 0.52 : 0.82;
          if (h - Math.abs(u) < 0.8) return 0.36;
          if (ly > 60) return 0.5;
          return u < -5.4 ? 0.96 : u > 5 ? 0.56 : 0.76 - u * 0.012;
        }), { bev: 1, hl: 0.08, sh: 0.1, key: "cup" + i });
        part(() => {
        const val = (u, ly, h) => {
          const nu = u / h;
          if (ly < top + 1) return 0.96;
          if (ly < top + 2.2) return 0.8;
          return 0.56 - nu * 0.2 - Math.pow(Math.abs(nu), 5) * 0.18 - (ly - top) * 0.006 + (nu < -0.6 && nu > -0.76 ? 0.24 : 0);
        };
        const inside = (u, ly, h) => ly >= top && ly < 60 && Math.abs(u) < h - 0.9;
        body(col, inside, val);
        if (mix >= 0) body(tone[i], (u, ly, h) => inside(u, ly, h) && (ly - top) < mix * 21 + Math.sin(u * 0.9 + f) * 2, val);
        curve([[x - 6, 43], [x - 6, 53]], glass, 1, 0.55); ell(x - 6, 56.2, 0.65, 0.65, glass, { k: 0, v: 0.4 });
        for (let k = 0; k < 5; k++) line(x + (k % 2 ? 3.6 : 2.2), 44 + k * 2.8, x + 5.8, 44 + k * 2.8, glass, 0.92, 0.22);
        ell(x, 33.2, 9.4, 1.3, glass, { k: 0, f: (lx, ly, v, nx, ny) => (nx * nx + ny * ny > 0.5 ? 0.98 : 0.6) });
        line(x - 8.6, 32.6, x - 10.4, 31.6, glass, 0.96, 0.6);
        for (let k = 0; k < 3; k++) {
          const v = ((f / 36 + k / 3 + i * 0.21) % 1);
          ell(x - 3 + k * 3, 58 - v * 14, 0.55, 0.55, col, { k: 0, v: 0.36 });
        }
        }, { bev: 1, hl: 0, sh: 0, ink: false });
      };
      cup();
      if (d >= 0 && d < 10 && T < 60) {
        const m = i === 0 ? M.red : i === 1 ? M.water : M.green;
        spark(x - 8 - (d > 4 ? 1 : 0), 30 - d * 0.25, 1.2, m);
        spark(x + 8 + (d > 4 ? 1 : 0), 29 - d * 0.25, 1.2, m);
      }
    });
    const keys = [[0, 13], [12, 13], [18, 34], [28, 34], [34, 55], [44, 55], [56, 34], [68, 13], [72, 13]];
    let px = 13;
    for (let k = 0; k < keys.length - 1; k++) {
      const a = keys[k], b = keys[k + 1];
      if (T >= a[0] && T <= b[0]) px = lerp(a[1], b[1], ease((T - a[0]) / (b[0] - a[0])));
    }
    const sq = hit.some(h => T >= h - 7 && T < h);
    part(() => {
      ell(px, 8, sq ? 6 : 5, sq ? 5 : 6, M.red, { gl: 0.42 });
      rbox(px - 4, 13, 9, 3.2, 0.8, M.steel, 0.5, { g: 0.4 });
      for (let i = -3; i <= 3; i += 2) line(px + i, 13.2, px + i, 15.4, M.steel, 0.26, 0.2);
      poly([[px - 2.6, 16], [px + 2.6, 16], [px + 1.1, 27.4], [px - 1.1, 27.4]], glass, (lx) => (lx < px - 1.2 ? 1 : 0.7));
      poly([[px - 1.6, 19], [px + 1.6, 19], [px + 0.6, 26.6], [px - 0.6, 26.6]], liqs.purple, (lx) => (lx < px ? 0.82 : 0.55));
    });
    hit.forEach(h => {
      const d = T - (h - 5);
      if (d >= 0 && d < 5) {
        const y = 29 + d * 2.6;
        glint(px, y - 1.5, 0.45, liqs.purple, 0.7); glint(px, y - 0.6, 0.75, liqs.purple, 0.72); glint(px, y + 0.5, 1.15, liqs.purple, 0.68); glint(px - 0.35, y + 0.2, 0.4, liqs.purple, 1);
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
return red_cabbage_dye_hi;
}
]);
