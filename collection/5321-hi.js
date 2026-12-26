window.pixelBatch("5321-hi",[
function(){
const chigaidana_hi = (() => {
  // 床の間の違い棚　12fps・48コマ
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

  const washi = mat(["#8d7258", "#b89464", "#dcbc88", "#f0d8a8", "#fcecc8", "#fffaea"], "paper");
  const lacq = mat(["#140806", "#2c120a", "#4a2012", "#6b341c", "#985428", "#cc8844", "#f4c888"], "wood");
  const jar = mat(["#0e1440", "#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5", "#c8efff", "#ffffff"], "soft");

  function scene(f, t) {
    part(() => {
      rbox(8, 6, 52, 58, 0, washi, (lx, ly) => (ly < 10 ? 0.42 : 0.74 - Math.abs(lx - 34) * 0.004 - (lx % 9 < 0.6 ? 0.18 : 0)));
      rbox(8, 40, 52, 2.4, 0, M.wood, 0.5);
    }, { key: "wall" });
    for (const x of [4, 59]) part(() => { rbox(x, 3, 5, 62, 0.6, lacq, (lx) => (lx < x + 0.8 ? 0.82 : lx > x + 2.8 ? 0.34 : 0.58)); line(x + 2, 8, x + 2, 30, lacq, 0.36, 0.25); }, { key: "post" + x, bev: 1 });
    part(() => { rbox(3, 2, 62, 6, 1.2, lacq, 0.62, { g: 0.3 }); line(5, 3.2, 62, 3.2, lacq, 0.9, 0.3); line(8, 5.4, 30, 5.4, lacq, 0.3, 0.25); }, { key: "top" });
    part(() => {
      rbox(8, 49, 52, 14, 1, lacq, 0.56, { g: 0.2 });
      for (const x of [11, 35]) {
        rbox(x, 52, 22, 9, 0.4, washi, x < 30 ? 0.72 : 0.84);
        line(x, 52.2, x + 21, 52.2, washi, 0.36, 0.3);
      }
      ell(30, 57, 1.6, 1.6, M.black, { gl: 0.4, v: 0.1 }); ell(38, 57, 1.6, 1.6, M.black, { gl: 0.4, v: 0.1 });
      for (const q of [[17, 58], [20, 55], [23, 59], [48, 55], [51, 58]]) {
        curve([[q[0] - 0.4, q[1] + 2], [q[0], q[1] - 0.4]], M.green, 0.34, 0.22);
        line(q[0], q[1], q[0] + 1.6, q[1] - 1.4, M.green, 0.62, 0.5); line(q[0] - 0.2, q[1] + 1, q[0] - 1.6, q[1] - 0.2, M.green, 0.5, 0.45);
      }
      rbox(8, 46, 52, 4, 1, lacq, 0.7, { g: 0.3 });
    }, { key: "cabinet", bev: 3 });
    const board = (x, y, w) => part(() => {
      rbox(x, y, w, 5, 1, lacq, 0.62, { g: 0.34 });
      line(x + 1, y + 0.4, x + w - 2, y + 0.4, lacq, 0.94, 0.3);
      curve([[x + 3, y + 2.4], [x + w * 0.4, y + 1.6], [x + w * 0.7, y + 2.6], [x + w - 6, y + 2]], lacq, 0.82, 0.25);
    }, { key: "shelf" + y });
    part(() => { rbox(32, 28, 5, 11, 0, lacq, (lx) => (lx < 33 ? 0.82 : lx > 35 ? 0.24 : 0.5)); }, { key: "stud" });
    board(9, 24, 29);
    board(31, 38, 28);
    part(() => { rbox(8, 21, 3, 4, 0.5, lacq, 0.5); rbox(56, 35, 3, 4, 0.5, lacq, 0.5); }, { key: "ends" });
    part(() => {
      ell(20, 18, 7.5, 6.5, jar, { gl: 0.45, v: -0.04 });
      rbox(18, 10, 5, 3, 0.4, jar, (x) => 0.62 - (x - 20) * 0.08);
      rbox(16, 9, 9, 2.2, 0.8, jar, (x) => 0.74 - (x - 20) * 0.05);
      rbox(17, 23, 7, 1.6, 0.4, jar, 0.3);
      for (let x = 13.6; x < 26; x += 4) curve([[x, 18], [x + 2, 20.6], [x + 4, 18]], M.white, 0.82, 0.35);
      curve([[13.4, 16], [20, 16.8], [26.6, 16]], M.gold, 0.66, 0.3);
      curve([[15.4, 15], [16, 13.8], [17.6, 12.8]], jar, 1, 0.5);
      curve([[21, 8.6], [21.6, 6.6], [24, 5]], M.wood, 0.4, 0.35);
      for (const [x, y] of [[25.2, 5.4], [21.6, 5.8]]) { for (let i = 0; i < 5; i++) ell(x + Math.cos(i * TAU / 5) * 0.9, y + Math.sin(i * TAU / 5) * 0.9, 0.75, 0.75, M.pink, { k: 0.4, v: 0.14 }); ell(x, y, 0.5, 0.5, M.gold, { k: 0, v: 0.2 }); }
    }, { key: "vase" });
    part(() => {
      tube(37, 34, 53, 34, 3.6, 3.6, washi, 0.05);
      for (const x of [36, 54]) { ell(x, 34, 2.1, 4.7, lacq, { gl: 0.3 }); ell(x, 34, 0.9, 2, M.gold, { k: 0.6 }); }
      rbox(43, 30.6, 4.4, 7, 0.3, M.redCloth, (x) => 0.6 - (x - 45) * 0.08);
      line(43.6, 31.4, 48, 37.4, M.gold, 0.7, 0.3); line(40, 31.4, 40, 36.6, washi, 0.5, 0.22); line(50.4, 31.4, 50.4, 36.6, washi, 0.5, 0.22);
    }, { key: "scroll" });
    const gx = f < 24 ? 20 : 45, gy = f < 24 ? 18 : 34;
    const k = (f % 24) / 24;
    if (k > 0.15) {
      spark(gx - 4 + k * 7, gy - 2, k < 0.4 || k > 0.8 ? 1 : 3, M.gold);
      spark(gx + 6, gy - 6, k > 0.4 && k < 0.7 ? 2 : 1, M.gold);
    }
    if (f >= 20 && f < 28) { const u = (f - 20) / 8; spark(lerp(26, 40, u), lerp(20, 31, u), 2, M.gold); }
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
return chigaidana_hi;
},
function(){
const key_hook_rack_hi = (() => {
  // 壁掛けの鍵フック　12fps・48コマ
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

  const plank = mat(["#3e2019", "#6b3720", "#9a5a2c", "#c07c3a", "#d89a54", "#ecba78", "#fcdca4"], "wood");

  function key(x, y, a, m, base, kind) {
    xf(a, x, y, 0, 0);
    part(() => {
      shape(x - 4.6, y + 0.4, x + 4.6, y + 9.6, m, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y - 5);
        if (d > 4.6 || d < 1.9) return null;
        const q = (d - 3.25) / 1.35;
        return base + 0.04 - ((lx - x) + (ly - y - 5)) / (d || 1) * q * 0.16 - (lx - x + ly - y - 5) * 0.02;
      });
      rbox(x - 1, y + 9, 3, 12.4, 0.5, m, (lx) => (lx < x - 0.4 ? base + 0.3 : lx < x + 0.8 ? base + 0.02 : base - 0.24));
      rbox(x - 1.8, y + 9, 4.6, 1.8, 0.6, m, base + 0.1);
      rbox(x + 1.6, y + 15, 2.6, 2, 0.3, m, base - 0.08); rbox(x + 1.6, y + 19, 3.4, 2, 0.3, m, base - 0.08);
      curve([[x - 3.2, y + 3.6], [x - 1.6, y + 1.8], [x + 0.4, y + 1.4]], m, 0.98, 0.35);
    }, { bev: 1 });
    if (kind) {
      part(() => { curve([[x - 1, y + 8], [x - 3.6, y + 10], [x - 5, y + 13]], M.steel, 0.66, 0.35); }, { bev: 1 });
      part(() => {
        rbox(x - 8, y + 12, 6, 9.4, 2, kind, 0.56, { g: 0.4 });
        ell(x - 5, y + 14, 0.8, 0.8, M.black, { k: 0 });
        line(x - 6.6, y + 15.4, x - 6.6, y + 18.6, kind, 0.94, 0.3);
        line(x - 5.6, y + 18, x - 3.8, y + 18, kind, 0.3, 0.25);
      }, { bev: 1 });
    }
    xf(0, 0, 0, 0, 0);
  }
  function scene(f, t) {
    let fly = 0, shake = 0;
    if (f < 12) { fly = 1 - ease(f / 12); }
    else if (f < 36) { const k = (f - 12) / 24; shake = Math.sin(k * TAU * 2.5) * (1 - k); }
    else if (f >= 40) fly = ease((f - 40) / 8);
    const jolt = f >= 12 && f < 18 ? (f % 2 ? 1 : -1) : 0;
    const dx = Math.round(jolt * Z);
    part(() => {
      poly([[34, 3], [63, 24], [63, 30], [5, 30], [5, 24]], plank, (x, y) => 0.6 - (x - 34) * 0.002);
      rbox(7, 24, 55, 17, 0.6, plank, 0.6, { g: 0.22 });
      rbox(7, 39, 55, 2.4, 0.4, plank, 0.38);
      for (const y of [20, 28, 35]) { const a = y < 24 ? 18 : 8, b = y < 24 ? 50 : 60; line(a, y, b, y, plank, 0.26, 0.3); line(a, y + 0.9, b, y + 0.9, plank, 0.82, 0.25); }
      for (const x of [15, 33, 52]) { ell(x, 32, 1.3, 0.9, plank, { k: 0, v: -0.26 }); ell(x, 32, 0.6, 0.4, plank, { k: 0, v: -0.46 }); }
      for (const x of [10, 58.6]) ell(x, 37, 0.9, 0.9, M.steel, { gl: 0.4 });
    }, { key: "board", bev: 3, dx });
    part(() => {
      tube(5, 25, 34, 4, 3, 3, M.red); tube(34, 4, 63, 25, 3, 3, M.red);
      ell(34, 4.2, 3, 3, M.red); ell(5, 25, 3, 3, M.red); ell(63, 25, 3, 3, M.red);
      for (let i = 1; i < 7; i++) for (const s of [-1, 1]) {
        const x = 34 + s * i * 4.2, y = 4 + i * 3.04;
        line(x - s * 1.6, y + 2.2, x + s * 1.6, y - 2.2, M.red, 0.26, 0.28);
      }
    }, { key: "roof", bev: 2, dx });
    part(() => {
      ell(34, 17, 5.6, 5.6, M.wood, { v: -0.06 });
      ell(34, 17, 4.4, 4.4, M.water, { gl: 0.4 });
      line(34, 12.8, 34, 21.2, M.white, 0.9, 0.35); line(29.8, 17, 38.2, 17, M.white, 0.9, 0.35);
    }, { key: "pane", bev: 1, dx });
    for (const x of [16, 34, 52]) part(() => {
      rbox(x - 3, 29, 7, 5, 1.2, M.gold, 0.6, { g: 0.4 });
      ell(x - 1.4, 31.4, 0.7, 0.7, M.gold, { k: 0, v: -0.3 }); ell(x + 2.4, 31.4, 0.7, 0.7, M.gold, { k: 0, v: -0.3 });
      rbox(x - 1, 34, 3, 3, 0.5, M.gold, 0.66); rbox(x, 36.6, 4, 2.2, 0.8, M.gold, 0.44);
    }, { key: "hook" + x, bev: 1, dx });
    const sw = shake * 0.28 + Math.sin(t * TAU) * 0.05;
    key(16 + jolt, 35, sw, M.steel, 0.62, M.water);
    key(34 + jolt, 35, -sw * 0.8, M.gold, 0.58, null);
    if (fly < 0.98) key(52 + jolt - fly * 4, 35 + fly * 7, -shake * 0.5 - fly * 0.7, M.gold, 0.56, M.red);
    if (f >= 12 && f < 24) {
      const k = f % 4 < 2 ? 2 : 1;
      spark(61, 37, k, M.gold); spark(43, 49, 3 - k, M.gold); spark(7, 45, k, M.gold);
      part(() => { line(62, 45, 64, 43, M.gold, 0.7, 0.45); line(62, 50, 65, 50, M.gold, 0.7, 0.45); line(4, 55, 6, 53, M.gold, 0.7, 0.45); }, { bev: 1 });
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
return key_hook_rack_hi;
},
function(){
const iko_rack_hi = (() => {
  // 着物を掛ける衣桁　12fps・48コマ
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

  const lacq = mat(["#05030a", "#0e0916", "#1c1328", "#2e2240", "#4a3a62", "#8a78a8", "#d8ccf0"], "soft");
  const silk = mat(["#3a0616", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64", "#ffc9b4"], "soft");
  const navy = mat(["#0a0e34", "#141e58", "#22348a", "#3454b8", "#5a86dc", "#a8ccf8"], "soft");

  function crane(x, y, d) {
    const W = (a, b, v, w) => line(x + a[0] * d, y + a[1], x + b[0] * d, y + b[1], M.white, v, w || 0.42);
    for (const s of [-1, 1]) {
      poly([[x + s * 0.4, y - 0.4], [x + s * 4.8, y - 3.8], [x + s * 3.8, y - 1.4], [x + s * 2.4, y + 0.6], [x + s * 0.4, y + 1]], M.white, 0.9 - (s > 0 ? 0.12 : 0));
      line(x + s * 2.6, y - 1.2, x + s * 4.6, y - 3.4, M.white, 1, 0.25);
      line(x + s * 1.6, y - 0.2, x + s * 3.4, y - 1.6, M.white, 0.45, 0.18);
    }
    W([-1, 1], [2, 0.8], 0.96, 0.8); W([1.6, 0.2], [3.2, -1.2], 0.96, 0.35); W([-1, 1.4], [-3.4, 3.2], 0.55, 0.3);
    line(x - d * 0.6, y + 1.6, x - d * 2.2, y + 3.6, M.black, 0.4, 0.25);
    ell(x + d * 3.6, y - 1.4, 0.55, 0.55, M.red, { k: 0, v: 0.2 });
  }
  function flower(x, y) {
    for (let i = 0; i < 5; i++) ell(x + Math.cos(i * TAU / 5 - 1.57) * 1.35, y + Math.sin(i * TAU / 5 - 1.57) * 1.35, 1.05, 1.05, M.pink, { k: 0.4, v: 0.14 });
    ell(x, y, 0.75, 0.75, M.gold, { k: 0.4, v: 0.1 });
  }
  function scene(f) {
    for (const x of [13, 55]) part(() => {
      rbox(x - 2, 6, 5, 56, 0.6, lacq, (lx) => (lx < x - 0.6 ? 0.72 : lx < x + 1.2 ? 0.34 : 0.14));
      rbox(x - 7, 60, 15, 5, 1.4, lacq, 0.4, { g: 0.3 });
      line(x - 5.4, 61, x + 6, 61, lacq, 0.78, 0.3);
      rbox(x - 2, 56, 5, 4, 0.4, M.gold, 0.6, { g: 0.4 });
      line(x - 1.6, 58, x + 2.6, 58, M.gold, 0.32, 0.25);
    }, { key: "post" + x, bev: 1 });
    part(() => {
      rbox(2, 5, 65, 6, 2, lacq, 0.34, { g: 0.3 });
      line(9, 6.4, 60, 6.4, lacq, 0.82, 0.35);
      for (const x of [2, 61]) { rbox(x, 5, 6, 6, 1.2, M.gold, 0.62, { g: 0.5 }); ell(x + 2.5, 7.6, 1.2, 1.2, M.gold, { gl: 0.4, v: -0.1 }); }
      for (const x of [12, 33, 54]) { rbox(x, 5.6, 3, 4.8, 0.4, M.gold, 0.6, { g: 0.4 }); ell(x + 1, 7.4, 0.55, 0.55, M.gold, { k: 0, v: 0.4 }); }
    }, { key: "bar", bev: 1 });
    part(() => {
      poly([[24, 8], [44, 8], [46, 30], [51, 52], [57, 60], [11, 60], [17, 52], [22, 30]], silk, (lx, ly) => (lx < 27 - (ly - 8) * 0.1 ? 0.7 : lx > 43 + (ly - 8) * 0.14 ? 0.38 : 0.56) + Math.sin((lx - 34) * 90 / (ly + 40)) * 0.07);
      curve([[27, 30], [25, 40], [21, 54]], silk, 0.32, 0.45); curve([[41, 30], [43, 40], [47, 54]], silk, 0.24, 0.45); curve([[31, 40], [30, 54]], silk, 0.34, 0.4);
    }, { key: "robe", bev: 3 });
    for (const s of [-1, 1]) part(() => {
      const X = v => 34 + s * v;
      poly([[X(9), 8], [X(30), 10], [X(30), 36], [X(25), 39], [X(14), 37], [X(10), 26]], silk, (lx, ly) => (s < 0 ? 0.66 : 0.52) - (ly - 8) * 0.004 + Math.sin(lx * 0.7 + ly * 0.12) * 0.07);
      curve([[X(29), 12], [X(29), 35]], M.gold, 0.66, 0.45); curve([[X(15), 36], [X(25), 38]], M.gold, 0.66, 0.45);
      curve([[X(11), 11], [X(28), 12]], silk, 0.84, 0.3);
      for (const q of [[18, 18], [24, 28], [15, 28]]) flower(X(q[0]), q[1]);
      for (const q of [[25, 17], [20, 33], [13, 18], [27, 22]]) { ell(X(q[0]), q[1], 0.6, 0.6, M.gold, { k: 0, v: 0.1 }); ell(X(q[0]) + 1.2, q[1] + 0.8, 0.4, 0.4, M.gold, { k: 0, v: -0.1 }); }
    }, { key: "sleeve" + s, bev: 3 });
    part(() => {
      poly([[28, 8], [31.4, 8], [36, 20], [34, 22]], M.gold, 0.66);
      poly([[40, 8], [36.6, 8], [32, 18], [34, 22]], M.white, 0.9);
      line(34, 21, 34, 57, M.gold, 0.66, 0.5); line(33, 22, 33, 56, M.gold, 0.36, 0.35);
    }, { key: "collar", bev: 1 });
    part(() => {
      poly([[17, 52], [33.4, 52], [33.4, 61], [10, 61], [11, 58]], navy, (x, y) => 0.6 - (y - 52) * 0.016);
      poly([[34.6, 52], [51, 52], [57, 58], [58, 61], [34.6, 61]], navy, (x, y) => 0.5 - (y - 52) * 0.016);
      line(11, 60, 32.6, 60, silk, 0.66, 0.4); line(35.4, 60, 57, 60, silk, 0.6, 0.4);
      line(11, 61, 32.6, 61, M.gold, 0.66, 0.4); line(35.4, 61, 57.4, 61, M.gold, 0.6, 0.4);
      for (let x = 14; x < 56; x += 7) curve([[x - 0.6, 57.6], [x + 0.6, 55.8], [x + 2.4, 55.8], [x + 3.4, 57.6]], M.water, 0.76, 0.3);
    }, { key: "hem", bev: 2 });
    part(() => { crane(21, 49, 1); crane(46, 45, -1); crane(27, 37, 1); crane(42, 29, -1); }, { key: "cranes", bev: 1 });
    const at = [[21, 49], [46, 45], [27, 37], [42, 29]];
    const k = Math.floor(f / 12), j = f % 12;
    const q = at[k % 4];
    spark(q[0] + 3, q[1] - 3, j < 3 ? 1 : j < 8 ? 3 : 2, M.gold);
    if (j > 4) spark(q[0] - 4, q[1] + 2, 1, M.gold);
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
return iko_rack_hi;
},
function(){
const choba_lattice_hi = (() => {
  // 帳場格子と銭箱　12fps・48コマ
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

  const slat = mat(["#2a120a", "#4a2414", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fbe0ac"], "woodv");
  const page = mat(["#8d7258", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee", "#ffffff"], "paper");
  const box1 = mat(["#160804", "#2e140c", "#4a2416", "#6b3720", "#9a5a2c", "#d09450"], "wood");

  function scene(f) {
    const bar = (x, y, h) => rbox(x, y, 3, h, 0.4, slat, (lx) => (lx < x + 0.4 ? 0.82 : lx > x + 1.6 ? 0.34 : 0.6));
    part(() => { for (let x = 17; x <= 50; x += 6) bar(x, 13, 27); }, { key: "back", bev: 1 });
    part(() => { rbox(13, 10, 43, 5, 1, M.wood, 0.66, { g: 0.3 }); line(14, 11, 55, 11, M.wood, 0.92, 0.3); }, { key: "rail1" });
    part(() => { rbox(13, 30, 43, 3, 0.3, M.wood, 0.56, { g: 0.3 }); }, { key: "rail2", bev: 1 });
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      part(() => { for (const v of [25, 29]) { const y = 13 + (v - 21) * 0.9; tube(X(v), y, X(v), y + 34, 1.5, 1.5, slat, -0.04); } }, { key: "sideslat" + s, bev: 1 });
      part(() => {
        tube(X(21), 11, X(31), 21, 2.4, 2.4, M.wood); tube(X(21), 33, X(31), 44, 1.8, 1.8, M.wood);
        tube(X(31), 19, X(31), 58, 2.4, 2.4, slat); ell(X(31), 19, 2.7, 2.2, slat, { v: 0.06 });
        tube(X(21), 9, X(21), 40, 2.4, 2.4, slat); ell(X(21), 9.4, 2.7, 2.2, slat, { v: 0.06 });
        for (const y of [24, 52]) line(X(31) - 2, y, X(31) + 2, y, M.gold, 0.56, 0.45);
      }, { key: "frame" + s, bev: 1 });
    }
    part(() => {
      poly([[14, 40], [54, 40], [58, 49], [10, 49]], M.wood, (x, y) => 0.66 - (x - 34) * 0.003 + (y - 44) * 0.006);
      line(15, 41, 53, 41, M.wood, 0.92, 0.35);
    }, { key: "desktop", bev: 2 });
    part(() => {
      rbox(13, 53, 4, 10.4, 0.6, M.woodv, 0.42); rbox(52, 53, 4, 10.4, 0.6, M.woodv, 0.36);
      rbox(17, 53, 35, 5.4, 0.5, M.wood, 0.46);
      rbox(10, 49, 49, 4.4, 0.8, M.wood, 0.58, { g: 0.2 }); line(10, 49.4, 58, 49.4, M.wood, 0.92, 0.35);
      rbox(30.6, 54.6, 8, 2, 0.8, M.gold, 0.56); line(21, 57, 30, 57, M.wood, 0.3, 0.2);
    }, { key: "desk", bev: 2 });
    part(() => {
      poly([[14, 40], [26, 38], [26, 47.4], [13, 48]], page, 0.78);
      poly([[26, 38], [38, 40], [39, 48], [26, 47.4]], page, 0.9);
      for (let k = 0; k < 4; k++) {
        const a = 16 + k * 3, b = 29 + k * 3;
        for (let j = 0; j < 3; j++) { line(a - j * 0.28, 41 + j * 1.8, a - j * 0.28 + 0.2, 42 + j * 1.8 - (k % 2) * 0.4, M.black, 0.24, 0.45); line(b + j * 0.1, 42 + j * 1.7, b + j * 0.1 + 0.2, 43 + j * 1.7 - (j % 2) * 0.3, M.black, 0.24, 0.45); }
      }
      line(26, 38.4, 26, 47, page, 0.3, 0.35);
      line(13.4, 48.6, 26, 48, M.red, 0.4, 0.45); line(26, 48, 39, 48.6, M.red, 0.34, 0.45);
    }, { key: "book", bev: 1 });
    const flip = (f % 24) / 12;
    if (flip < 1) {
      const a = Math.PI * ease(flip);
      part(() => {
        const ex = 26 + Math.cos(a) * 12, ey = 40 - Math.sin(a) * 9;
        poly([[26, 38], [ex, ey], [ex, ey + 7.4 - Math.sin(a) * 2], [26, 47.4]], page, Math.cos(a) > 0 ? 0.98 : 0.72);
        curve([[26, 39], [(26 + ex) / 2, (38 + ey) / 2 + 0.4], [ex, ey + 0.6]], page, 0.46, 0.25);
      }, { bev: 1 });
    }
    part(() => {
      rbox(42, 36, 15, 12, 1, box1, 0.56, { g: 0.3 });
      rbox(44, 38, 11, 3, 0.6, box1, 0.16);
      line(46, 39.6, 52, 39.6, M.black, 0.1, 0.5);
      for (const x of [42.6, 55.4]) for (const y of [36.6, 46.2]) rbox(x - 0.6, y - 0.4, 2, 1.8, 0.4, M.steel, 0.3);
      ell(49.2, 44, 2, 2, M.gold, { gl: 0.4 }); line(49.2, 43.4, 49.2, 45.2, box1, 0.14, 0.3);
    }, { key: "coinbox", bev: 2 });
    const c = f % 16;
    if (c < 11) {
      const y = lerp(13, 36, Math.pow(c / 10, 1.6));
      const w = [3.2, 2.2, 0.9, 2.2][Math.floor(f / 2) % 4];
      part(() => {
        ell(49, y, w, 3.2, M.gold, { gl: 0.35 });
        if (w > 2.5) { shape(46, y - 3, 52, y + 3, M.gold, (lx, ly) => { const d = Math.hypot(lx - 49, ly - y); return d > 1.9 && d < 2.45 ? 0.34 : null; }); rbox(48.2, y - 0.8, 2.1, 2.1, 0, box1, 0.3); }
      }, { bev: 1 });
    } else {
      spark(45, 35, c < 13 ? 2 : 1, M.gold); spark(55, 34, c < 13 ? 1 : 2, M.gold);
      part(() => { line(49, 29.6, 49, 32.6, M.gold, 0.7, 0.5); line(45.6, 31, 46.8, 33, M.gold, 0.7, 0.4); line(52.6, 31, 51.4, 33, M.gold, 0.7, 0.4); }, { bev: 1 });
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
return choba_lattice_hi;
},
function(){
const drafting_brush_hi = (() => {
  // 製図用の羽根ぼうき　12fps・48コマ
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

  const sheet = mat(["#6a78a0", "#98a8cc", "#c4d4ee", "#e2eefc", "#f6faff", "#ffffff"], "paper");
  const pen = mat(["#1b2f6e", "#2a56b0", "#3d8be0", "#74c4f5"], "none", { bv: 0 });
  const crumbM = [M.pink, M.steel, M.steel];
  const fA = mat(["#6a4a30", "#9a7448", "#c9a878", "#e8d2a4", "#fff0cc", "#fffbee"], "woodv");
  const fB = mat(["#3e2019", "#6b3720", "#9a5a2c", "#c5833f", "#e6b473", "#fff0cc"], "woodv");

  function crumb(x, y, k) {
    // 消しゴムのくずは向きと長さがばらばらの細いより玉
    const m = crumbM[k % 3], a = rnd(k + 20) * TAU, len = 0.6 + rnd(k + 60) * 1.5, v = k % 3 === 2 ? -0.2 : 0;
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len * 0.6;
    tube(x - dx, y - dy, x + 0.2, y - 0.3, 0.5, 0.85, m, v);
    tube(x + 0.2, y - 0.3, x + dx, y + dy * 0.3 + 0.5, 0.85, 0.45, m, v);
  }
  function scene(f) {
    part(() => {
      poly([[9, 37], [62, 37], [66, 64], [3, 64]], sheet, (x, y) => 0.88 - (y - 37) * 0.003 - (x - 34) * 0.0015);
      line(9, 38, 61, 38, sheet, 0.7, 0.3);
      for (let y = 44; y < 63; y += 6) line(9 - (y - 38) / 6, y, 60 + (y - 38) / 8, y, sheet, 0.6, 0.22);
      for (let x = 14; x < 60; x += 8) line(x, 39, 34 + (x - 34) * 1.14, 62, sheet, 0.6, 0.22);
      for (const [a, b] of [[[13, 58], [28, 45]], [[28, 45], [44, 58]], [[13, 58], [56, 58]], [[44, 45], [56, 45]], [[56, 45], [56, 58]], [[44, 45], [44, 58]]]) line(a[0], a[1], b[0], b[1], pen, 0.6, 0.38);
      for (let a = 0; a < 24; a++) line(28 + Math.cos(a * TAU / 24) * 5, 53 + Math.sin(a * TAU / 24) * 4, 28 + Math.cos((a + 1) * TAU / 24) * 5, 53 + Math.sin((a + 1) * TAU / 24) * 4, pen, 0.34, 0.32);
      for (let x = 13; x <= 56; x += 4.3) line(x, 60.6, x, 61.8, pen, 0.34, 0.2);
      line(13, 61.2, 56, 61.2, pen, 0.34, 0.2);
    }, { key: "paper", bev: 2 });
    let bx, lift;
    if (f < 6) { bx = 18; lift = 1 - ease(f / 6); }
    else if (f < 28) { bx = lerp(18, 47, ease((f - 6) / 22)); lift = 0; }
    else { bx = lerp(47, 18, ease((f - 28) / 18)); lift = ease((f - 28) / 6); }
    const flying = [];
    for (let k = 0; k < 22; k++) {
      const x = 11 + (k * 17) % 47 + (rnd(k) - 0.5) * 3, y = clamp(46 + (k * 7) % 14 + (rnd(k + 9) - 0.5) * 5, 44, 61);
      const hit = 6 + Math.max(0, (x - 16) / 40) * 19;
      const rest = () => part(() => crumb(x, y, k), { key: "c" + k, bev: 1 });
      if (f < hit) rest();
      else if (f < hit + 10) {
        const v = (f - hit) / 10;
        flying.push([Math.min(63, x + v * (8 + k % 7)), y - Math.sin(v * Math.PI * 0.8) * (10 + k % 9), k]);
      } else if (f >= 38 && (f - 38) / 10 * 22 > k) rest();
    }
    const hop = Math.round(lift * 5);
    const ang = f >= 6 && f < 28 ? -0.18 + Math.sin((f - 6) / 22 * Math.PI) * 0.36 : -0.18 * (lift < 1 ? 1 - lift : 0);
    // ほうきは傾きごとに一度だけ描き、位置は画素単位でずらして使い回す
    const tilt = Math.round(ang / 0.036), cx = 20;
    const at = name => ({ key: name + tilt, dx: Math.round((bx - 18) * Z), dy: Math.round(-hop * Z) });
    xf(tilt * 0.036, cx, 26, 0, 0);
    part(() => {
      for (let k = -4; k <= 4; k++) {
        const tipX = cx + k * 3.1 - 3, tipY = 51 - Math.abs(k) * 1.6 - (k % 2 ? 2 : 0);
        const x0 = cx + k * 1.6, odd = k & 1;
        tube(x0, 25, tipX, tipY - 7, 2.6, 3, fA, odd ? -0.06 : 0.08);
        tube(tipX + 1, tipY - 8, tipX, tipY, 3, 0.8, fB, odd ? -0.04 : 0.1);
        line(x0, 29, tipX + 0.3, tipY - 5, fA, odd ? 0.9 : 1, 0.22);
        line(x0 + 1.4, 30, tipX + 1.8, tipY - 7, fA, 0.34, 0.2);
        line(tipX + 0.8, tipY - 6, tipX + 0.1, tipY - 0.6, fB, 0.82, 0.22);
      }
    }, { ...at("feather"), bev: 1 });
    part(() => {
      rbox(cx - 9, 20, 19, 8, 2, M.wood, 0.58, { g: 0.34 });
      line(cx - 7, 23.6, cx + 7, 23.6, M.gold, 0.8, 0.42); line(cx - 7, 25, cx + 7, 25, M.gold, 0.4, 0.42);
      line(cx - 7, 21.4, cx + 6, 21.4, M.wood, 0.92, 0.3);
    }, { ...at("band"), bev: 2 });
    part(() => {
      tube(cx, 20, cx + 3, 10, 3.5, 4, M.woodv);
      ell(cx + 3, 10, 4.5, 4.5, M.woodv, { gl: 0.3 });
      ell(cx + 3, 9.8, 1.6, 1.6, M.wood, { k: 0, v: -0.36 });
      ell(cx + 3, 10.2, 1, 1, M.black, { k: 0 });
    }, { ...at("grip"), bev: 1 });
    xf(0, 0, 0, 0, 0);
    if (flying.length) part(() => { for (const q of flying) crumb(q[0], q[1], q[2]); }, { bev: 1 });
    if (f >= 30 && f < 40) { spark(12, 50, f % 4 < 2 ? 3 : 2, M.water); spark(50, 46, f % 4 < 2 ? 2 : 3, M.water); }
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
return drafting_brush_hi;
},
function(){
const suiteki_hi = (() => {
  // 硯の水滴　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const copper = ramp("2e120c 5c2a1a 8a4324 b86230 d98a47 f2b56c ffe0ad");
  const slate = ramp("14121f 22203a 33314a 474662 666c85 8a90ab");
  const sumi = ramp("07060d 14121f 25243a 3a3952");
  const water = ramp("2f6ea8 4f9bd8 6fbcea bfe6ff ffffff");
  // 硯（石肌）
  const stone = cache(() => {
    const grainy = base => (u, v, lx, ly, x, y) => pk(slate, base - 0.2 * u - 0.12 * v + (nz(x * 3, y * 3) - 0.5) * 0.3 + (hash(x, y) > 0.97 ? 0.18 : 0), x, y);
    P([[10, 38], [58.5, 38], [63.5, 55], [5, 55]], grainy(0.68));
    P([[5, 55], [63.5, 55], [63, 61.6], [5.5, 61.6]], grainy(0.42));
    L(5.3, 55, 63, 55, h("#8a90ab"), 2);
    L(11, 39, 57, 39, h("#959cb5"));
    P([[13, 41.6], [55.6, 41.6], [59, 52.6], [9.6, 52.6]], grainy(0.3));
    L(13, 41.6, 55.6, 41.6, h("#14121f"), 2);
    L(9.8, 52.6, 58.8, 52.6, h("#8a90ab"));
    E(42, 48.3, 14, 4.6, sumi[1]);
    E(42, 49.1, 12.4, 3.2, (u, v, lx, ly, x, y) => pk(sumi, 0.5 + 0.3 * v - 0.25 * u + (nz(x, y * 4) - 0.5) * 0.3, x, y));
    L(33, 46.6, 41, 46.2, h("#959cb5"));
    L(35, 47.4, 38, 47.2, h("#666c85"));
    L(46, 51.6, 52, 51, h("#666c85"));
  });
  // 鋳物の銅
  const bronze = (u, v, lx, ly, x, y) => {
    let k = lit(u, v) + (nz(x * 2, y * 2) - 0.5) * 0.22;
    const gl = (u + 0.42) * (u + 0.42) + (v + 0.48) * (v + 0.48);
    if (gl < 0.05) k += 0.35;
    if (v > 0.55 && u > 0) k += 0.12;
    return pk(copper, k, x, y);
  };

  function scene(t, ph) {
    paste(stone);
    if (t >= 20 && t < 44) {
      const k = t - 20;
      for (const d of [0, 8]) {
        const r = (k - d) * 0.8 + 2;
        if (k < d || r > 12.5) continue;
        for (let i = 0; i < 180; i++) {
          const a = i * Math.PI / 90;
          D(42.5 + Math.cos(a) * r, 48.6 + Math.sin(a) * r * 0.34, h(r < 8 ? (Math.sin(a) < 0 ? "#bfe6ff" : "#959cb5") : "#666c85"), 1);
        }
      }
    }
    const br = 0.5 - 0.5 * Math.cos(ph * 2);
    layer(() => { E(12, 39, 6, 4, bronze); E(29, 41, 4, 2.5, bronze); });
    layer(() => {
      for (const x of [27, 29.3, 31.6]) E(x, 42.6, 1, 0.9, copper[3]);
      for (const x of [7.5, 9.8]) E(x, 41.8, 1, 0.9, copper[3]);
    });
    layer(() => {
      E(19, 30 + br, 13, 11 - br * 0.5, bronze);
      for (const [x, y, r] of [[13, 31, 1.6], [18, 26.5, 1.1], [12, 26, 0.8], [15, 36, 1], [10.5, 32.5, 0.7], [20, 37.5, 0.7]]) {
        E(x, y + br, r, r * 0.85, (u, v, lx, ly, px, py) => pk(copper, 0.28 + 0.45 * (u + v > 0.2 ? 1 : 0), px, py));
      }
    });
    layer(() => {
      E(26, 20 + br, 10, 8, bronze);
      E(21, 13 + br, 4.5, 4.5, bronze);
      E(31, 13 + br, 4.5, 4.5, bronze);
    });
    layer(() => {
      P([[32, 22 + br], [40.5, 24 + br], [40.5, 29.4 + br], [32, 28.4 + br]], (u, v, lx, ly, x, y) => pk(copper, 0.9 - v * 0.65, x, y));
      E(40, 26.5 + br, 2, 3, bronze);
      E(40.5, 26.6 + br, 0.7, 1.5, copper[0]);
    });
    L(19.5, 22.5 + br, 24.5, 25.4 + br, copper[0], 2);
    L(24.5, 25.4 + br, 33, 25.6 + br, copper[0], 2);
    L(24.5, 26.4 + br, 32, 26.6 + br, copper[5]);
    const blink = t > 40 && t < 43;
    for (const ex of [21, 31]) {
      if (blink) L(ex - 2, 13.6 + br, ex + 3, 13.6 + br, KC, 2);
      else {
        E(ex, 13 + br, 2.4, 2.4, copper[1]);
        E(ex, 13 + br, 1.8, 1.8, KC);
        D(ex - 0.6, 12.1 + br, WHITE, 2);
        D(ex + 1.1, 14.1 + br, copper[5], 1);
      }
    }
    D(25, 19.5 + br, copper[0], 2);
    D(28, 19.5 + br, copper[0], 2);
    E(26, 34 + br, 3, 2, bronze);
    layer(() => E(27, 39, 3.5, 2, bronze));
    // 雫
    const drop = (x, y, rx, ry) => {
      layer(() => E(x, y, rx, ry, water));
      D(x - 0.3, y - 0.3, WHITE, 2);
    };
    if (t < 12) {
      const g2 = Math.min(1, t / 9);
      drop(41, 29 + br + g2, 0.6 + g2 * 0.9, 0.7 + g2 * 1.4);
    } else if (t < 20) {
      const y = 30 + (t - 12) * (t - 12) * 0.36;
      drop(41.8, y, 1.3, 2.2);
      L(42.3, y - 5, 42.3, y - 3, water[3]);
    } else if (t < 25) {
      const k = t - 20;
      F(40.5 - k, 47.2 - k, water[3], 2);
      F(44 + k, 47.2 - k, water[3], 2);
      F(42.3, 45 - k, water[2], 3);
      F(41 - k * 0.5, 46 - k * 1.3, water[4], 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return suiteki_hi;
},
function(){
const mimeograph_hi = (() => {
  // 謄写版の印刷器　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const wood = ramp("2e140e 52261a 7c3c22 a4552f cf7f42 efb066 ffdc9e");
  const paper = ramp("c9a98f ecd2b8 fff0de fffaf2");
  const rubber = ramp("0d0c14 1c1b2a 33334a 55576f 8a90a8 c4cbdc");
  const chrome = ramp("474662 666c85 959cb5 c4cbdc eef2fa ffffff");
  const ink = ramp("14121f 2b2a3e 474662 6a6d88");
  function timber(base) {
    return (u, v, lx, ly, x, y) => pk(wood, base - v * 0.18 - u * 0.1 + Math.sin(ly * 5.2 + nz(x, y * 6) * 6) * 0.07 + (nz(x, y * 5) - 0.5) * 0.18, x, y);
  }
  const flower = (cx, cy, c, c2, sq) => {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4 - Math.PI / 2;
      E(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2 * sq, 1.3, 1.3 * sq, (u, v) => (u * u + v * v > 0.3 ? c : c2));
    }
    E(cx, cy, 0.8, 0.7, h("#ffcb3d"));
    D(cx + 0.2, cy + 0.2, h("#fff09a"), 1);
  };
  const base = cache(() => {
    P([[12, 33], [57, 33], [63.5, 56.5], [5, 56.5]], timber(0.6));
    P([[5, 56.5], [63.5, 56.5], [63.5, 62.6], [5, 62.6]], timber(0.34));
    L(5.2, 56.4, 63.2, 56.4, wood[5], 2);
    L(13, 34, 56, 34, wood[5]);
    for (const x of [7, 61]) { E(x, 59, 0.6, 0.6, chrome[3]); }
    P([[16, 35], [53, 35], [58, 53.4], [11, 53.4]], (u, v, lx, ly, x, y) => pk(paper, 0.82 - u * 0.2 - v * 0.05 + (hash(x, y) - 0.5) * 0.2, x, y));
    L(11.2, 53.4, 57.8, 53.4, paper[0], 2);
    const red = h("#d02432"), rose = h("#c4527f");
    const stem = h("#3a9c47"), dk = h("#23703f");
    for (const [x, y] of [[28, 41], [39, 45], [26, 47], [40, 50], [34, 38], [17, 44], [50, 44]]) {
      E(x, y, 1.6, 0.8, (u, v) => (u + v > 0 ? dk : stem));
      L(x - 1, y + 1.4, x + 2.4, y - 0.4, dk);
    }
    flower(23, 40, red, h("#ff8a6a"), 0.8);
    flower(44, 40, rose, h("#f0a0c0"), 0.8);
    flower(33, 46, red, h("#ff8a6a"), 0.9);
    flower(20, 49, rose, h("#f0a0c0"), 0.8);
    flower(47, 49, red, h("#ff8a6a"), 0.8);
  });

  function scene(t, ph) {
    let lift = 0;
    if (t >= 24 && t < 30) lift = (t - 23) / 6;
    else if (t >= 30 && t < 42) lift = 1;
    else if (t >= 42) lift = (48 - t) / 7;
    paste(base);
    const fy = 55 - 47 * lift, lx = 7 + 6 * lift, rx = 68 - lx;
    const top = Math.min(fy, 32), bot = Math.max(fy, 32);
    if (bot - top < 3) R(10, 30, 48, 4, timber(0.65));
    else {
      layer(() => {
        const quad = fy > 32 ? [[15, 31], [53, 31], [rx, fy], [lx, fy]] : [[lx, fy], [rx, fy], [53, 32], [15, 32]];
        P(quad, timber(0.66));
        const inner = fy > 32 ? [[18, 34], [50, 34], [rx - 5, fy - 3], [lx + 5, fy - 3]] : [[lx + 4, fy + 3], [rx - 4, fy + 3], [50, 29], [18, 29]];
        // 絹の網目
        P(inner, (u, v, a, b, x, y) => ((x % 3 === 0 || y % 3 === 0) ? h("#8a90a8") : pk(chrome, 0.62 - u * 0.15 + (nz(x, y) - 0.5) * 0.15, x, y)));
        if (bot - top > 14) {
          const sten = fy > 32 ? [[22, 37], [46, 37], [rx - 11, fy - 6], [lx + 11, fy - 6]] : [[lx + 11, fy + 6], [rx - 11, fy + 6], [45, 26], [23, 26]];
          P(sten, (u, v, a, b, x, y) => ((x % 3 === 0 && y % 3 === 0) ? h("#7fd0ba") : h("#a6ecd8")));
          const mid = (fy + 32) / 2;
          for (const [dx, dy] of [[-7, -0.2], [7, -0.2], [0, 0.05], [-9, 0.22], [9, 0.22]]) {
            const cy = mid + dy * (bot - top);
            for (let i = 0; i < 5; i++) {
              const a = i * Math.PI * 0.4 - Math.PI / 2;
              E(34 + dx + Math.cos(a) * 1.4, cy + Math.sin(a) * 1.2, 0.6, 0.6, h("#3c3f55"));
            }
          }
        }
        L(quad[0][0] + 0.5, quad[0][1] + 0.6, quad[1][0] - 0.5, quad[1][1] + 0.6, wood[5], 2);
      });
    }
    for (const x of [16, 48]) {
      R(x, 29, 4, 4, chrome);
      D(x + 1.4, 30.2, KC, 2);
      D(x + 0.4, 29.4, WHITE, 2);
    }
    if (lift === 0) {
      const ry = 42 + 5 * Math.cos(ph * 2);
      layer(() => {
        R(19, ry, 30, 9, (u, v, a, b, x, y) => {
          let k = 0.2 + 0.55 * Math.max(0, 1 - Math.abs(v - 0.3) * 2.2);
          if (((a * 1.3 + ry * 2) % 4) < 0.5) k -= 0.12;
          return pk(rubber, k + (nz(x, y) - 0.5) * 0.12, x, y);
        });
        L(21, ry + 2.3, 46, ry + 2.3, rubber[4]);
        R(16.6, ry + 2, 2.4, 5, chrome);
        R(49, ry + 2, 2.4, 5, chrome);
      });
      layer(() => {
        C(17, ry + 4, 17, ry - 5, 1.6, 1.6, chrome);
        C(50, ry + 4, 50, ry - 5, 1.6, 1.6, chrome);
        C(17, ry - 5, 50, ry - 5, 1.8, 1.8, chrome);
        C(34, ry - 6, 41, ry - 14, 2.6, 2.6, chrome);
      });
      layer(() => {
        C(41, ry - 15, 49, ry - 23, 5, 5.4, (a, s, px, py, x, y) => pk(wood, 0.62 - s * 0.32 + (Math.abs(s - 0.4) < 0.15 ? 0.25 : 0) + (nz(x * 3, y) - 0.5) * 0.2, x, y));
        C(40.5, ry - 14.5, 42, ry - 16, 3.6, 3.6, chrome);
      });
    } else {
      layer(() => {
        CY(52, 14, 8, 12, rubber);
        L(54, 15, 54, 25, rubber[4]);
        C(55.5, 14, 55.5, 9, 1.8, 1.8, chrome);
        E(55.5, 9, 1.6, 1.2, chrome);
      });
      if (t >= 30 && t < 40) {
        spark(17, 39, t % 4 < 2 ? 2.4 : 1.4, WHITE, h("#fff09a"));
        spark(51, 45, t % 4 < 2 ? 1.4 : 2.4, WHITE, h("#fff09a"));
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mimeograph_hi;
},
function(){
const pointer_stick_hi = (() => {
  // 伸縮する指示棒　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const silver = ramp("33324a 4f5270 767c9a 9aa2bb c4cbdc eef2fa ffffff");
  const red = ramp("3c0812 6e0f1e a3162a d02432 f0513f ff8a6a ffd0bd");
  const grip = ramp("0f0e18 1d1c2e 2b2a3e 474662 666c85 959cb5");
  const gold = ramp("5a3508 8a5412 cf8d1e ffcb3d fff09a ffffff");
  // 金属の筒：鋭い反射の帯を入れる
  const metal = (a, s, lx, ly, x, y) => {
    let k = 0.46 - s * 0.26;
    if (s < -0.25 && s > -0.65) k = 0.94;
    if (s > 0.62) k = 0.16;
    if (s > 0.8) k = 0.5;
    return pk(silver, k + (nz((x + y) * 5, x - y) - 0.5) * 0.1, x, y);
  };
  const ball = (u, v, lx, ly, x, y) => {
    let k = lit(u, v) * 0.82 + 0.04;
    const a = u + 0.38, b = v + 0.42;
    if (a * a + b * b < 0.045) k = 1;
    else if (a * a + b * b < 0.11) k += 0.2;
    if (u + v > 0.8 && u * u + v * v > 0.68) k += 0.28;
    return pk(red, k, x, y);
  };

  function scene(t, ph) {
    let e;
    if (t < 4) e = 0;
    else if (t < 12) e = (t - 3) / 8;
    else if (t < 38) e = 1;
    else if (t < 43) e = 1 - (t - 37) / 5;
    else e = 0;
    const circ = t >= 14 && t < 36 ? (t - 14) / 22 * Math.PI * 2 : null;
    let ox = 0, oy = 0;
    if (circ !== null) {
      ox = Math.cos(circ - 2.36) * 5 + 3.5;
      oy = Math.sin(circ - 2.36) * 5 + 3.5;
    }
    const bx = 9, by = 58, gx = 20, gy = 47;
    const tx = 34 + 17 * e + ox, ty = 33 - 17 * e + oy;
    const seg = (k0, k1, w) => {
      const ax = gx + (tx - gx) * k0, ay = gy + (ty - gy) * k0;
      const cx = gx + (tx - gx) * k1, cy = gy + (ty - gy) * k1;
      layer(() => C(ax, ay, cx, cy, w, w, metal));
      layer(() => {
        const dx = (cx - ax), dy = (cy - ay), n = Math.hypot(dx, dy) || 1;
        C(cx - dx / n * 0.9, cy - dy / n * 0.9, cx, cy, w + 0.9, w + 0.9, metal);
      });
    };
    seg(0.55, 1, 1.7);
    seg(0.3, 0.6, 2.7);
    seg(0, 0.35, 4.3);
    // 握り（溝つきゴム）
    layer(() => C(bx, by, gx, gy, 7.4, 7.4, (a, s, lx, ly, x, y) => {
      let k = 0.45 - s * 0.34;
      if (a > 0.12 && a < 0.8 && (a * 22) % 2 < 0.8) k -= 0.2;
      if (s < -0.35 && s > -0.6) k += 0.2;
      return pk(grip, k + (hash(x, y) - 0.5) * 0.1, x, y);
    }));
    layer(() => C(gx - 0.8, gy + 0.8, gx + 1.4, gy - 1.4, 7, 6, metal));
    layer(() => C(bx - 1.4, by + 1.4, bx, by, 6, 7.6, metal));
    L(bx + 2.5, by - 4.5, gx - 2.5, gy + 0.5, grip[4]);
    D(bx - 1.5, by + 0.6, WHITE, 2);
    layer(() => E(tx, ty, 5, 5, ball));
    D(tx - 1.7, ty - 1.9, WHITE, 3);
    // 円を描く軌跡
    if (circ !== null) {
      for (let k = 3; k < 16; k += 1) {
        const a = circ - k * 0.22;
        if (a < 0) break;
        const dx = Math.cos(a - 2.36), dy = Math.sin(a - 2.36);
        const x = tx - ox + dx * 5 + 3.5, y = ty - oy + dy * 5 + 3.5;
        F(x + dx * 5.4 + 0.3, y + dy * 5.4 + 0.3, gold[k < 6 ? 4 : k < 10 ? 3 : 2], k < 6 ? 3 : k < 11 ? 2 : 1);
      }
    }
    if (t >= 43 && t < 47) {
      for (const [dx, dy] of [[-9, -2], [-2, -9], [8, 5], [6, -7]]) {
        L(tx + dx * 0.85, ty + dy * 0.85, tx + dx * 1.25, ty + dy * 1.25, gold[3], 2);
      }
    }
    if (t >= 12 && t < 16) spark(tx + 8, ty - 6, 2.4, WHITE, gold[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pointer_stick_hi;
},
function(){
const water_level_post_hi = (() => {
  // 川の水位観測柱　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const steel = ramp("2b2a3e 474662 666c85 959cb5 c4cbdc eef2fa");
  const red = ramp("4a0912 6e0f1e a3162a d02432 f0513f ff8a6a");
  const blue = ramp("111c3e 1d2f5e 2a5298 3d84cc 6fbcea a8d8f8");
  const amber = ramp("5a3508 8a5412 cf8d1e ffcb3d fff09a ffffff");
  const mud = ramp("2e160e 4a2418 733828 9a5030 bb7546 d29a6c ecd2b8");
  const rust = (base) => (u, v, lx, ly, x, y) => (nz(x * 3, y) > 0.73 ? -0.14 : 0) + (hash(x, y) - 0.5) * 0.08 + base;
  const post0 = cache(() => {
    CY(27, 17, 14, 44, steel);
    for (let k = 0; k < 5; k++) {
      const y = 19 + k * 8;
      CY(27, y, 14, 7, k < 3 ? red : blue, rust(0));
      L(27.2, y, 40.8, y, KC);
      L(34.5, y + 1.4, 40.4, y + 1.4, steel[5], 2);
      L(36.8, y + 3.2, 40.4, y + 3.2, steel[4]);
      L(36.8, y + 4.8, 40.4, y + 4.8, steel[5], 2);
      D(29, y + 3, steel[3], 2);
    }
  });

  function scene(t, ph) {
    const rise = (1 - Math.cos(ph)) / 2;
    const level = 49 - 21 * rise;
    const danger = level <= 35.5;
    paste(post0);
    layer(() => {
      CY(24, 14, 20, 4, steel);
      CY(29, 12, 10, 3, steel);
      for (const x of [26, 33.6, 41]) { D(x, 15.6, KC, 2); D(x - 0.2, 15.4, steel[5], 1); }
    });
    const rot = (t % 12) / 12 * Math.PI * 2;
    const dome = danger ? red : amber;
    const off = Math.cos(rot) * 4;
    layer(() => {
      E(34, 11, 7, 6.4, (u, v, lx, ly, x, y) => {
        if (ly > 13.6) return 0;
        let k = lit(u, v) * 0.75 + 0.12;
        if (danger && Math.abs(lx - 34.5 - off) < 1.6) k += 0.35;
        if ((lx % 2.6) < 0.45) k -= 0.12;
        return pk(dome, k, x, y);
      });
      CY(26.6, 13, 15.8, 2, steel);
    });
    if (danger) {
      R(34 + off - 0.6, 7.6, 1.8, 4.6, amber[4]);
      D(34 + off, 8.6, WHITE, 3);
      const dir = Math.sin(rot) >= 0 ? 1 : -1;
      const len = 6 + 10 * Math.abs(Math.sin(rot));
      for (let k = 9; k < 9 + len; k += 0.45) {
        const x = 34.5 + dir * k;
        if (x < 4 || x > 63) break;
        const s = (k - 9) / 4;
        if ((k % 3) < 2.2) {
          F(x, 9.4 - s, red[4], 2);
          F(x, 10.5, amber[3], 2);
          F(x, 11.6 + s, red[4], 2);
        }
      }
    } else {
      L(30.6, 8.2, 32.2, 6.6, WHITE, 2);
      D(30, 10, amber[5], 2);
    }
    // 濁流
    const wave = x => level + 1.4 * Math.sin(x * 0.4 - ph * 4) + 0.4 * Math.sin(x * 1.1 + ph * 6);
    scan(6, level - 3, 62, 62.4, (lx, ly, x, y) => {
      const top = wave(lx);
      if (ly < top || ly > 62.4) return 0;
      if (ly > 60 && (lx < 8 || lx > 60) && (ly - 60) > Math.min(lx - 6, 62 - lx)) return 0;
      const d = ly - top;
      if (d < 0.55) return ((lx + t) % 11) < 4 ? WHITE : h("#fff0de");
      let k = d < 3.6 ? 0.82 - d * 0.04 : d < 9 ? 0.58 - (d - 3.6) * 0.022 : 0.36;
      if (ly > 56) k = 0.3 - (ly - 56) * 0.045;
      const flow = Math.sin((lx + t * 1) * Math.PI / 6 + ly * 1.9 + nz(x + t * 2, y * 4) * 3);
      if (flow > 0.82) k += 0.17;
      else if (flow < -0.9) k -= 0.1;
      return pk(mud, k + (nz((x + t * 3) % 128, y * 3) - 0.5) * 0.2, x, y);
    });
    // 根元の水しぶき
    for (let k = 0; k < 7; k++) {
      const q = k * 0.6;
      D(26.6 - q, wave(27) - 0.2 + (k % 2) * 0.5, mud[6], 2);
      D(41 + q, wave(41) - 0.2 + (k % 2) * 0.5, mud[k < 3 ? 6 : 5], 2);
    }
    const b = (t >> 1) % 4;
    F(25 - b, wave(27) - 3 + (b % 2), mud[6], 2);
    F(43 + b, wave(41) - 4 + (b % 2), mud[6], 2);
    // 流れる小枝
    const sx = 9 + (t % 48);
    if (sx < 56) {
      layer(() => {
        C(sx, wave(sx) + 3.6, sx + 5.4, wave(sx) + 2.6, 1.2, 0.8, mud);
        C(sx + 2.6, wave(sx) + 3, sx + 3.6, wave(sx) + 1.4, 0.8, 0.5, mud);
        E(sx + 3.8, wave(sx) + 1, 0.9, 0.5, h("#3a9c47"));
      });
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return water_level_post_hi;
},
function(){
const portable_toilet_hi = (() => {
  // 工事現場の仮設トイレ　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const sky = ramp("1d2f5e 2a5298 3d84cc 58a0dc 6fbcea 98d2f4 bfe6ff eefaff");
  const steel = ramp("2b2a3e 474662 666c85 959cb5 c4cbdc eef2fa ffffff");
  const dark = ramp("0d0c14 14121f 22203a 2b2a3e 3c3f55");
  const panel = base => (u, v, lx, ly, x, y) => pk(sky, base - u * 0.1 - v * 0.08 + (nz(x, y >> 1) - 0.5) * 0.1, x, y);
  const shell = cache(() => {
    layer(() => CY(43, 6, 6, 10, steel));
    layer(() => {
      E(46, 7, 5, 2.5, steel);
      L(42.6, 8.6, 50.4, 8.6, steel[1], 2);
    });
    layer(() => {
      R(17, 15, 32, 43, (u, v, lx, ly, x, y) => {
        let k = 0.64 - u * 0.1 - v * 0.08 + (nz(x, y >> 1) - 0.5) * 0.1;
        if (u < 0.09) k += 0.18;
        return pk(sky, k, x, y);
      });
      P([[49, 15], [56.4, 18], [56.4, 57], [49, 59]], panel(0.38));
      for (let y = 22; y < 52; y += 4) {
        L(51, y, 55, y + 1.4, sky[1], 2);
        L(51, y + 0.9, 55, y + 2.3, sky[5]);
      }
      L(49, 15.4, 49, 58.6, sky[5]);
    });
    layer(() => {
      P([[14, 12], [50, 12], [59.4, 16], [59.4, 19.4], [49, 17.4], [14, 17.4]], (u, v, lx, ly, x, y) => pk(sky, ly < 13.4 ? 0.97 : ly < 15.4 ? 0.72 - u * 0.1 : 0.5 - u * 0.15, x, y));
      L(14.2, 15.2, 49, 15.2, sky[2]);
      L(49, 15.2, 59, 18.2, sky[1]);
      for (const x of [17, 46]) D(x, 16, steel[5], 2);
    });
    layer(() => {
      R(15, 58, 35, 3.4, steel);
      P([[50, 58], [57.4, 56], [57.4, 59], [50, 61.4]], steel[1]);
      L(16, 58.3, 49, 58.3, steel[5]);
      for (let x = 18; x < 48; x += 3) L(x, 59.4, x + 1, 60.6, steel[2], 2);
    });
  });
  const inside = cache(() => {
    R(21, 20, 25, 38, (u, v, lx, ly, x, y) => pk(dark, 0.2 + v * 0.55 + u * 0.15 + (nz(x, y) - 0.5) * 0.15, x, y));
    E(37, 45, 7, 3.5, steel);
    E(37, 45, 4.4, 1.9, dark[1]);
    CY(33, 47, 9, 8, steel);
    CY(32, 33, 11, 9, steel);
    L(32.5, 35, 42.5, 35, steel[1]);
    E(27, 30, 2.5, 3.5, steel);
    E(27, 30, 0.8, 1.2, steel[2]);
    for (let y = 26; y < 56; y += 7) L(21.3, y, 24, y, dark[4]);
  });
  const lamp = ramp("23703f 3a9c47 72c64f bfe877 eaffc0");
  const lampRed = ramp("6e0f1e a3162a d02432 ff8a6a ffd0bd");

  function scene(t, ph) {
    let open = 0;
    if (t >= 10 && t < 15) open = (t - 9) / 5;
    else if (t >= 15 && t < 24) open = 1;
    else if (t >= 24 && t < 29) open = 1 - (t - 23) / 5;
    const busy = t >= 29;
    paste(shell);
    if (open > 0) paste(inside);
    L(21, 20, 46, 20, sky[1], 2);
    const w = 25 - 33 * open, x1 = 21 + w, o = 3 * open;
    layer(() => {
      if (open === 0) {
        R(21, 20, 25, 38, panel(0.66));
        L(21.3, 20.3, 45.6, 20.3, sky[6], 2);
        L(21.3, 20.3, 21.3, 57.4, sky[6], 2);
        L(45, 21, 45, 57.4, sky[2], 2);
        R(25, 26, 15, 2, sky[2]);
        for (let y = 30; y < 36; y += 2) { R(27, y, 12, 0.9, sky[1]); L(27, y + 1.1, 38.6, y + 1.1, sky[5]); }
        R(25, 50, 16, 3, sky[2]);
        L(25.4, 50.2, 40.6, 50.2, sky[6]);
        for (const y of [23, 39, 55]) R(22, y, 1.4, 2.4, steel);
      } else if (w >= 0) {
        P([[21, 20], [x1 + 1, 20 - o], [x1 + 1, 59 + o * 0.5], [21, 58]], panel(0.38));
        L(x1 + 0.6, 20 - o, x1 + 0.6, 59 + o * 0.5, sky[5], 2);
      } else {
        P([[x1, 20 - o], [22, 20], [22, 58], [x1, 59 + o * 0.5]], panel(0.82));
        L(x1 + 2, 27, 19.5, 29, sky[3], 3);
        L(x1 + 2, 49, 19.5, 48, sky[3], 3);
        L(x1 + 0.3, 20 - o, x1 + 0.3, 59 + o * 0.5, sky[2], 2);
      }
    });
    if (open === 0) {
      const ramp2 = busy ? lampRed : lamp;
      layer(() => {
        R(36, 39, 7, 5, steel);
        R(37, 40, 5, 3, (u, v, lx, ly, x, y) => pk(ramp2, 0.66 - v * 0.3 - u * 0.2, x, y));
        D(37.4, 40.4, WHITE, 2);
      });
      layer(() => {
        R(40, 46, 3, 5, steel);
        E(41, 47.6, 0.7, 0.7, steel[1]);
      });
      if (busy && t < 34) spark(44, 38, 2.2, WHITE, lampRed[3]);
      if (!busy && t < 6) spark(44, 38, 1.4, WHITE, lamp[3]);
    } else {
      layer(() => R(x1 - 1, 40, 3, 4, lamp));
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return portable_toilet_hi;
}
]);
