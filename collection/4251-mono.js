window.pixelBatch("4251-mono",[
function(){
const cowboy_hat_mono = (() => {
  // カウボーイハット 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, ph) {
    const th = 0.13 * Math.sin(ph);
    const sw = 4 * Math.sin(ph * 2 - 0.9);
    // あご紐と留め玉
    for (const s of [-1, 1]) {
      const x0 = 34 + s * 13, mx = x0 + s * 3 + sw * 0.5;
      path([[x0, 45], [mx, 53], [34 + sw, 57]], 0, 4);
      path([[x0, 45], [mx, 53], [34 + sw, 57]], 0.75, 1);
    }
    L(33 + sw, 59, 31 + sw * 1.4, 63, 1.2, 1, 0.45);
    L(35 + sw, 59, 37 + sw * 1.4, 63, 1.2, 1, 0.8);
    E(34 + sw, 57.5, 3, 3, ball(34 + sw, 57.5, 3, 3, 0.2, 1));
    xf(th, 34, 36);
    // 奥のつば
    P([[7,25],[12,23],[17,30],[24,32],[44,32],[51,30],[56,23],[61,25],[58,36],[46,40],[22,40],[10,36]], (x, y) => (y < 31 ? 0.55 : 0.2), 3);
    // 山
    P([[19,40],[20,24],[22,15],[26,11],[30,12],[34,16],[38,12],[42,11],[46,15],[48,24],[49,40],[34,43]], cyl(19, 30, 0.12, 0.85), 3);
    L(34, 16, 34, 27, 1.9, 0.6, 0.15, 0);
    ink(36.5, 17, 36.5, 24, 1, 1);
    path([[25, 15], [23, 20], [22.5, 28]], 1, 2);
    // 帯と革の縫い目
    P([[19,30.5],[34,33.5],[49,30.5],[49,37],[34,40.5],[19,37]], 0.06, 2);
    for (let x = 21; x <= 47; x += 3.2) dot(x, 35.5 + 3 * (1 - Math.abs(x - 34) / 15), 1, 2);
    const bx = 34 + 12 * Math.sin(ph);
    if (Math.cos(ph) > -0.2) {
      R(bx - 3.5, 32.5, 7.5, 7.5, ball(bx, 36, 5, 5, 0.45, 1), 2);
      R(bx - 1.5, 34.5, 3.5, 3.5, 0, 0);
      ink(bx + 0.3, 34.5, bx + 0.3, 38, 1, 2);
    }
    // 手前の反り上がったつば
    P([[6,27],[11,25],[15,33],[22,39],[34,41],[46,39],[53,33],[57,25],[62,27],[60,36],[54,44],[45,49],[34,50.5],[23,49],[14,44],[8,36]], (x, y) => {
      if (y > 46.5 - Math.abs(x - 34) * 0.37) return 0.18;
      const top = y < 34 + 8 * (1 - Math.pow((x - 34) / 29, 2));
      return top ? 0.95 - (x - 6) / 130 : 0.55 - (x - 34) / 120;
    }, 3);
    for (let x = 12; x <= 56; x += 3.6) ink(x, 44.6 - Math.pow((x - 34) / 25, 2) * 9, x + 1.4, 44.6 - Math.pow((x + 1.4 - 34) / 25, 2) * 9, 0, 2);
    path([[9, 29], [13, 37], [22, 42.5]], 1, 1);
    if (f % 24 < 6) spark(bx + 4, 30, f % 24 > 1 && f % 24 < 5 ? 6 : 3);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cowboy_hat_mono;
},
function(){
const mexican_poncho_mono = (() => {
  // ポンチョ 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, ph) {
    const wind = y => 2.6 * Math.sin(ph * 2 - y * 0.13) * Math.max(0, (y - 14) / 34);
    const hem = x => 45 + 7 * (1 - Math.abs(x - 34) / 27);
    // 房
    let k = 0;
    for (let x = 9; x <= 59; x += 4.2, k++) {
      const y = hem(x) - 1, bx = x + wind(y);
      const sx = 1.8 * Math.sin(ph * 3 + k * 1.7), len = 8 + 1.4 * Math.sin(ph * 4 + k * 2.3);
      L(bx, y, bx + sx, y + len, 1.3, 1.1, [1, 0.25, 0.7, 0.05][k % 4]);
      ink(bx - 1, y + 3, bx + 1.2, y + 3, 0, 2);
    }
    // 横縞の布
    fill(3, 10, 65, 53, (lx, y) => {
      const x = lx - wind(y);
      return y >= 10 && y <= hem(x) && Math.abs(x - 34) <= Math.min(27, 11 + (y - 10) * 0.62);
    }, (lx, y) => {
      const x = lx - wind(y), m = y - 10 + Math.abs(x - 34) * 0.12;
      const band = Math.floor(m / 4.5) % 4, u = m % 4.5;
      const fold = Math.sin((x - 34) * 0.42 * (1 - (y - 10) / 110) + Math.sin(ph * 2 - y * 0.1) * 0.8);
      const sh = fold * 0.12;
      if (u < 0.55) return 0;
      if (band === 0) return 0.3 + sh;
      if (band === 1) return 0.92 + sh * 0.6;
      if (band === 2) {
        const z = Math.abs(((x + 100) % 5) - 2.5);
        return Math.abs(z - (u - 0.8) * 0.75) < 0.55 ? 0 : 1;
      }
      return 0.62 + sh;
    }, 3);
    // 頭の穴と紐
    E(34, 13, 9.5, 5.2, 0.9, 2);
    E(34, 13, 6.6, 3.4, 0.3, 2);
    E(34, 14, 4.2, 1.8, 0, 0);
    for (const s of [-1, 1]) {
      path([[34, 17.5], [34 + s * 4 + wind(26), 27]], 0, 4);
      path([[34, 17.5], [34 + s * 4 + wind(26), 27]], 1, 1);
      E(34 + s * 4 + wind(27), 28.5, 1.8, 1.8, ball(34 + s * 4 + wind(27), 28.5, 1.8, 1.8, 0.3, 1));
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mexican_poncho_mono;
},
function(){
const ballet_tutu_shoes_mono = (() => {
  // バレエの衣装 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, ph) {
    const sway = Math.sin(ph * 2);
    // トウシューズとリボン
    for (const [cx, s, o] of [[23, -1, 0], [45, 1, 2.4]]) {
      const lift = Math.sin(ph * 2 + o);
      P([[cx-5,41+lift],[cx+5,41+lift],[cx+4.5,52+lift],[cx+3,61+lift],[cx-3,61+lift],[cx-4.5,52+lift]], cyl(cx - 5, 10, 0.3, 1), 3);
      E(cx, 45 + lift, 2.6, 5, 0.15, 1);
      E(cx, 46 + lift, 1.5, 3.6, 0.55, 0);
      ink(cx - 2.5, 59 + lift, cx + 2.5, 59 + lift, 0, 2);
      path([[cx - 4, 52 + lift], [cx + 4, 47 + lift]], 0, 4);
      path([[cx - 4, 52 + lift], [cx + 4, 47 + lift]], 1, 2);
      path([[cx + 4, 52 + lift], [cx - 4, 47 + lift]], 0, 4);
      path([[cx + 4, 52 + lift], [cx - 4, 47 + lift]], 0.65, 2);
      const tail = [[cx + s * 4, 48 + lift]];
      for (let k = 1; k <= 8; k++) {
        tail.push([cx + s * (4 + k * 1.3 + 2 * Math.sin(ph * 2 - k * 0.8 + o)), 48 + lift + k * 1.1 + 2.5 * Math.sin(ph * 2 - k * 0.6 + o)]);
      }
      path(tail, 0, 6);
      path(tail, 0.7, 3);
    }
    // 三層のチュチュ
    [[36, 28, 7.5, 0.6], [32, 27, 7, 0.8], [28, 24, 6.5, 0.97]].forEach(([cy, rx, ry, tone], i) => {
      let a = 0, d = 0, ny = 0;
      fill(34 - rx - 3, cy - ry - 4, 34 + rx + 3, cy + ry + 4, (x, y) => {
        const nx = (x - 34) / rx;
        ny = (y - cy + Math.sin(ph * 2 - i * 0.9) * 1.6 * nx * nx - sway * nx * 1.2) / ry;
        d = Math.sqrt(nx * nx + ny * ny);
        if (d > 1.07) return false;
        a = Math.atan2(ny, nx);
        return d <= 1 + 0.07 * Math.sin(a * 16 + ph * 4 + i * 2);
      }, () => {
        const pleat = Math.sin(a * 16 + ph * 4 + i * 2 + 1.4);
        if (d > 0.5 && pleat > 0.86) return 0.05;
        if (d > 0.45 && pleat < -0.4) return 1;
        return ny > 0.55 ? tone - 0.25 : tone;
      }, 2);
    });
    // 身ごろと肩紐
    P([[26,8],[30,6],[34,10],[38,6],[42,8],[39,17],[40,27],[34,30],[28,27],[29,17]], cyl(26, 16, 0.55, 1), 3);
    for (const [a, b] of [[29, 27], [39, 41]]) ink(a, 8, b, 4, 0, 3);
    ink(32, 13, 36, 22, 0, 1); ink(36, 13, 32, 22, 0, 1);
    // 腰のリボン
    path([[33, 27], [30 + sway * 2, 35]], 0, 5); path([[33, 27], [30 + sway * 2, 35]], 0.6, 2);
    path([[35, 27], [38 + sway * 2, 35]], 0, 5); path([[35, 27], [38 + sway * 2, 35]], 0.75, 2);
    R(28, 23.5, 12, 3.5, 0.25, 2);
    E(30.5, 25, 3.2, 2.2, 0.55, 2);
    E(37.5, 25, 3.2, 2.2, 0.55, 2);
    E(34, 25, 1.7, 1.7, 1, 2);
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 8) spark([11, 56, 52][k], [16, 12, 40][k], t > 2 && t < 6 ? 5 : 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ballet_tutu_shoes_mono;
},
function(){
const cup_and_dice_chohan_mono = (() => {
  // 壺振りのサイコロ 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const cushion = layer(() => {
    P([[6,44],[16,39],[34,40],[52,39],[62,44],[60,52],[62,60],[52,62],[34,60],[16,62],[6,60],[8,52]], (x, y) => {
      if (y > 55) return 0.08;
      if ((Math.round(x) + Math.round(y)) % 4 === 0 && Math.round(x) % 2 === 0) return 0.75;
      return x < 22 && y < 49 ? 0.45 : 0.3;
    }, 3);
    path([[10, 45], [17, 42], [34, 43], [50, 42]], 1, 1);
    ink(9, 55, 59, 55, 0.75, 1);
    for (const [x, y] of [[9, 45], [59, 45], [9, 59], [59, 59]]) E(x, y, 2.4, 2.4, ball(x, y, 2.4, 2.4, 0.2, 1));
  });
  function die(cx, cy, pips) {
    P([[cx-6,cy-4],[cx-3,cy-7],[cx+8,cy-7],[cx+5,cy-4]], 1);
    P([[cx+5,cy-4],[cx+8,cy-7],[cx+8,cy+4],[cx+5,cy+7]], 0.55);
    R(cx - 6, cy - 4, 11, 11, 0.95, 2);
    for (const [dx, dy, r] of pips) E(cx + dx, cy + dy, r, r, 0, 0);
  }
  function scene(f) {
    put(cushion);
    let x = 34, y = 24, a = 0;
    if (f < 16) {
      x = 34 + 8 * Math.sin(f * Math.PI / 4);
      y = 22 + 3 * Math.cos(f * Math.PI / 4);
      a = 0.35 * Math.sin(f * Math.PI / 4);
    } else if (f < 20) y = 22 + (f - 15) * 6;
    else if (f < 28) y = 46;
    else if (f < 34) { const u = (f - 27) / 6; y = 46 - 29 * u; x = 34 + 8 * u; a = 0.5 * u; }
    else if (f < 43) { y = 17; x = 42; a = 0.5; }
    else { const u = (f - 42) / 6; y = 17 + 5 * u; x = 42 - 8 * u; a = 0.5 * (1 - u); }
    if (f >= 27 && f < 45) {
      die(20, 49, [[-3,-2,1.1],[2,-2,1.1],[-3,1.3,1.1],[2,1.3,1.1],[-3,4.6,1.1],[2,4.6,1.1]]);
      die(42, 50, [[-0.5, 1.5, 2.4]]);
      dot(41, 50.5, 1, 2);
    }
    // 竹編みの壺
    xf(a, x, y);
    P([[x-10,y-12],[x-7,y-14],[x+7,y-14],[x+10,y-12],[x+15,y+9],[x-15,y+9]], (lx, ly) => {
      const u = (lx - x + 15) / 30, i = lx - x + 40, j = ly - y + 40;
      const h = (Math.floor(i / 3) + Math.floor(j / 3)) & 1;
      if (h ? j % 3 < 0.6 : i % 3 < 0.6) return 0.05;
      return (h ? 0.95 : 0.68) - Math.abs(u - 0.32) * 0.55;
    }, 3);
    E(x, y - 13, 7.5, 2.2, 0.4, 2);
    R(x - 15, y + 6.5, 30, 4, cyl(x - 15, 30, 0.1, 0.8), 2);
    R(x - 12.5, y - 6, 25, 2.5, cyl(x - 13, 26, 0.1, 0.75), 2);
    xf();
    if (f < 16) {
      for (const s of [-1, 1]) {
        const ex = x + s * 18;
        ribbon([[ex, 13 + (f % 4)], [ex + s * 1.5, 20 + (f % 4)]]);
        ribbon([[ex, 29 - (f % 4)], [ex - s * 1.5, 34 - (f % 4)]]);
      }
    }
    if (f >= 20 && f < 24) for (const s of [-1, 1]) spark(34 + s * (20 + f - 20), 49, 4);
    if (f >= 34 && f < 42) { spark(12, 32, f % 4 < 2 ? 4 : 6); spark(56, 37, 4); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cup_and_dice_chohan_mono;
},
function(){
const shadow_puppet_theater_mono = (() => {
  // 影絵芝居の舞台 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const frameBack = layer(() => {
    for (const x of [11, 50]) R(x, 53, 7, 9, cyl(x, 7, 0.15, 0.7), 3);
    R(7, 8, 54, 48, (x, y) => (Math.sin(y * 1.9 + Math.sin(x * 0.5) * 2) > 0.8 ? 0.15 : 0.38), 3);
  });
  function scene(f, ph) {
    put(frameBack);
    // 灯に照らされた布
    const fl = 1.5 * Math.sin(ph * 6) + Math.sin(ph * 10);
    R(12, 13, 44, 38, (x, y) => {
      const z = Math.hypot(x - 34, (y - 36) * 1.2) + fl + (Math.round(x) % 11 === 3 ? 4 : 0);
      return 1.04 - clamp((z - 12) / 34, 0, 0.5);
    }, 3);
    // 切り絵の竜
    const dx = 5 * Math.sin(ph);
    const body = k => [25 + dx + k * 3, 23 + 3.2 * Math.sin(ph * 2 - k * 0.95)];
    for (let k = 0; k < 8; k++) {
      const a = body(k), b = body(k + 1);
      L(a[0], a[1], b[0], b[1], 3.3 - k * 0.3, 3.1 - k * 0.3, 0, 0);
      ink(a[0] + 1, a[1] - 3.6 + k * 0.3, a[0] + 2.2, a[1] - 5.4 + k * 0.35, 0, 2);
    }
    const [hx, hy] = body(0), jaw = 1.5 + 1.5 * Math.sin(ph * 4);
    E(hx - 1, hy - 1, 4, 3.4, 0, 0);
    L(hx - 2, hy - 2, hx - 9, hy - 2, 2, 1.1, 0, 0);
    L(hx - 1, hy + 1, hx - 8, hy + 1 + jaw, 1.2, 0.7, 0, 0);
    L(hx, hy - 3, hx + 4, hy - 8, 1, 0.5, 0, 0);
    L(hx - 2, hy - 3, hx, hy - 8, 0.8, 0.5, 0, 0);
    ink(hx - 8, hy - 3, hx - 9, hy - 7, 0, 1);
    dot(hx - 2, hy - 2, 1, 3);
    for (const k of [2, 6]) {
      const [lx, ly] = body(k), m = 2.5 * Math.sin(ph * 4 + k);
      L(lx, ly + 1, lx - 2 + m, ly + 6, 1.1, 0.7, 0, 0);
      ink(lx - 2 + m, ly + 6, lx - 4 + m, ly + 7, 0, 2);
    }
    // 操り人形
    const px = 34 - 9 * Math.sin(ph), sw = Math.sin(ph * 3);
    ink(px, 45, px, 51, 0, 1);
    P([[px-2,36],[px+2,36],[px+5,45],[px-5,45]], 0, 0);
    E(px, 33.5, 2.8, 2.8, 0, 0);
    E(px, 30.5, 1.4, 1.4, 0, 0);
    for (const s of [-1, 1]) {
      const hy2 = 37 + s * 4 * sw;
      L(px + s, 37, px + s * 7, hy2, 1, 0.8, 0, 0);
      ink(px + s * 7, hy2, px + s * 9, 48, 0, 1);
      L(px + s * 2, 45, px + s * 3 - 2 * sw, 49.5, 0.9, 0.9, 0, 0);
    }
    // 上の梁と金具
    R(5, 5, 58, 7, (x, y) => (y < 7.5 ? 0.9 : 0.45), 3);
    for (const x of [11, 34, 57]) E(x, 8.5, 2.2, 2.2, ball(x, 8.5, 2.2, 2.2, 0.2, 1));
    for (let x = 12; x <= 56; x += 8) dot(x, 53.5, 1, 2);
    // 灯
    E(34, 56, 7, 3.6, ball(34, 56, 7, 3.6, 0.1, 0.8), 3);
    const h = f % 8 < 4 ? 2.2 : 3.2;
    E(34, 55, 3, h, 1, 2);
    if (f % 8 < 4) for (const s of [-1, 1]) ink(34 + s * 9, 56, 34 + s * 12, 55, 0, 2);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shadow_puppet_theater_mono;
},
function(){
const crocodile_teeth_game_mono = (() => {
  // ワニの歯押しゲーム 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

// 鱗の濃淡
  const scale = base => (x, y) => {
    const row = Math.floor(y / 3), u = ((x + (row & 1) * 2) % 4 + 4) % 4, v = ((y % 3) + 3) % 3;
    return v > 2.2 && u > 0.6 && u < 3.4 ? 0.05 : base;
  };
  function scene(f, ph) {
    const shut = f >= 34 && f < 42;
    let a = 0.5 + 0.03 * Math.sin(ph * 4);
    if (f === 34 || f === 41) a = 0.25; else if (shut) a = 0;
    const pressed = k => !shut && f < 42 && f >= 5 * k + 3;
    // しっぽと胴
    const wag = Math.sin(ph * 2);
    L(51, 46, 57, 40, 5, 3, 0.4, 3);
    L(57, 40, 56 + wag, 31, 3, 1, 0.4, 3);
    for (const [x, y] of [[55, 39], [57, 34]]) P([[x-1,y-3],[x+4,y-1],[x,y+2]], 0.85);
    E(49, 46, 10.5, 10.5, ball(49, 46, 10.5, 10.5, 0.05, 0.7), 3);
    // 口の中
    if (!shut) P([[48,45],[48-40*Math.cos(a),45-40*Math.sin(a)],[8,46],[20,49]], x => (x > 36 ? 0 : 0.14), 2);
    // 下あご
    const jawTone = scale(0.55);
    P([[6,45],[9,43],[48,43],[52,47],[48,55],[30,57],[13,55],[7,51]], (x, y) => (y < 45.5 ? 0.9 : y > 52 ? 1 : jawTone(x, y)), 3);
    ink(9, 51.5, 50, 51.5, 0, 2);
    for (let x = 14; x < 46; x += 6) ink(x + 1, 52, x + 1, 56, 0, 1);
    if (!shut) { L(20, 43, 40, 43, 1.8, 2.4, 0.6, 2); ink(24, 42.3, 38, 42.3, 1, 1); }
    for (let k = 0; k < 6; k++) {
      const x = 9 + k * 6, h = shut ? 0 : pressed(k) ? 2.5 : 6.5;
      if (h) P([[x-0.6,44.5],[x+0.8,44-h],[x+3.2,44-h],[x+4.6,44.5]], lx => (lx < x + 2.6 ? 1 : 0.6), 2);
    }
    // 足
    for (const x of [18, 44]) {
      E(x, 57, 6.2, 4, ball(x, 57, 6.2, 4, 0.1, 0.8), 3);
      for (const k of [-1, 1]) ink(x + k * 2, 58.5, x + k * 2, 61, 0, 2);
    }
    // 上あご
    xf(a, 49, 42);
    const top = scale(0.6);
    P([[5,41],[6,34],[10,32],[16,33],[22,35],[32,33],[44,32],[52,36],[52,43],[8,43]], (x, y) => (y > 40.5 ? 1 : y < 35.5 ? 0.88 : top(x, y)), 3);
    ink(8, 40.3, 51, 40.3, 0, 2);
    E(10, 33.5, 3.2, 2.7, ball(10, 33.5, 3.2, 2.7, 0.3, 1));
    dot(9.3, 33, 0, 3);
    for (let k = 0; k < 6; k++) {
      const x = 9 + k * 6;
      P([[x-0.4,42.5],[x+1.3,48],[x+2.7,48],[x+4.4,42.5]], 1, 2);
    }
    // 目
    E(42, 31, 7.2, 7.2, ball(42, 31, 7.2, 7.2, 0.15, 0.8), 3);
    E(41, 30, 4.8, 4.8, 1, 2);
    if (shut) {
      R(36.5, 28, 10, 5, 0.55, 1);
      ink(37, 31, 45, 31, 0, 3);
    } else {
      E(39.5, 30.5, 2.5, 2.9, 0, 0);
      dot(38.8, 29.2, 1, 3);
    }
    L(36, 24, 47, 26.5, 1.4, 1.4, 0.15, 1);
    xf();
    if (f >= 35 && f < 39) {
      const d = (f - 35) * 0.5;
      for (const [x, y, dx, dy] of [[10, 31, -1, -1], [9, 39, -1, 0], [15, 28, 0, -1]]) {
        ribbon([[x + dx * d, y + dy * d], [x + dx * (d + 4), y + dy * (d + 4)]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return crocodile_teeth_game_mono;
},
function(){
const food_dehydrator_mono = (() => {
  // 食品乾燥機 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const stand = layer(() => {
    R(14, 58, 7, 4, 0.15); R(47, 58, 7, 4, 0.15);
    R(10, 47, 48, 12, cyl(10, 48, 0.2, 0.92), 3);
    E(34, 47, 24, 4, 0.75);
  });
  function fruit(cx, cy, kind) {
    E(cx, cy, 6.2, 3.6, [0.3, 0.55, 0.12, 0.8][kind], 2);
    E(cx, cy, 4.4, 2.4, [1, 0.9, 0.55, 1][kind], 0);
    if (kind === 1) {
      for (const d of [-2, 2]) { dot(cx + d, cy, 0, 2); dot(cx, cy + d / 2, 0, 2); }
    } else if (kind === 3) {
      E(cx, cy, 1.6, 1, 0, 0);
    } else {
      for (let k = 0; k < 6; k++) {
        const an = k * Math.PI / 3 + kind;
        ink(cx, cy, cx + 3.8 * Math.cos(an), cy + 2 * Math.sin(an), 0, 1);
      }
    }
  }
  function scene(f, ph) {
    put(stand);
    const hot = f % 12 < 8;
    R(24, 50, 20, 7, 0, 0);
    R(26, 51.2, 16, 4.6, hot ? 0.9 : 0.3, 1);
    if (hot) R(31, 52.5, 6, 2, 1, 0);
    E(16, 53, 2.2, 2.2, hot ? 1 : 0.2);
    E(52, 53, 2.6, 2.6, ball(52, 53, 2.6, 2.6, 0.2, 1));
    ink(52, 51, 52, 53, 0, 2);
    for (let i = 0; i < 3; i++) {
      const y = 40 - i * 10;
      R(11, y - 2, 46, 8, (x) => (Math.round(x) % 15 === 2 ? 1 : 0.82), 2);
      E(34, y - 2, 23, 3.6, 0.95, 1);
      fruit(21, y + 1.5, i % 4);
      fruit(34, y + 2.5, (i + 1) % 4);
      fruit(47, y + 1.5, (i + 2) % 4);
      R(11, y + 5, 46, 2.6, cyl(11, 46, 0.15, 0.85), 1);
    }
    // ふた
    E(34, 17, 23, 5, ball(34, 17, 23, 6, 0.5, 1), 3);
    R(11.5, 17.5, 45, 2.6, cyl(12, 44, 0.15, 0.85), 1);
    ink(20, 15, 28, 13.3, 1, 2);
    R(29, 10, 11, 4.5, cyl(29, 11, 0.15, 0.9), 2);
    R(31, 8.6, 7, 1.8, 0.7, 1);
    // 温風
    for (let i = 0; i < 3; i++) {
      const x = [20, 34, 48][i], y0 = i === 1 ? 7 : 12;
      let run = [];
      for (let k = 0; k <= (i === 1 ? 5 : 8); k++) {
        const on = (k + 24 - (f % 24) / 2 + i * 2) % 6 < 4;
        if (on) run.push([x + 1.8 * Math.sin(k * 0.9 - ph * 4 + i), y0 - k]);
        else { if (run.length > 1) ribbon(run); run = []; }
      }
      if (run.length > 1) ribbon(run);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_dehydrator_mono;
},
function(){
const ultrasonic_cleaner_mono = (() => {
  // 超音波洗浄機 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const lid = layer(() => {
    P([[12,24],[16,7],[52,7],[56,24]], (x, y) => (Math.round(x + y) % 17 < 3 ? 1 : 0.72), 3);
    P([[16,22],[19,10.5],[49,10.5],[52,22]], (x, y) => ((x + y + 200) % 19 < 4 ? 0.7 : 1), 2);
  });
  const case0 = layer(() => {
    R(12, 58, 7, 4, 0.1); R(49, 58, 7, 4, 0.1);
    P([[8,24],[11,21],[57,21],[60,24],[60,54],[56,58],[12,58],[8,54]], cyl(8, 52, 0.25, 0.95), 3);
    ink(10, 24.5, 58, 24.5, 1, 2);
    ink(9, 47.5, 59, 47.5, 0, 2);
  });
  function scene(f, ph) {
    put(lid);
    put(case0);
    const surf = x => 29 + Math.sin(x * 0.7 + ph * 8) * 0.9 + Math.sin(x * 0.31 - ph * 4) * 0.7;
    R(12, 25, 45, 20, (x, y) => {
      const s = surf(x);
      if (y < s) return 0.05;
      if (y < s + 1.4) return 1;
      return y < 35 ? 0.86 : y < 41 ? 0.66 : 0.45;
    }, 2);
    // めがね
    for (const s of [[15, 36, 13, 32], [41, 36, 43, 32]]) ink(s[0], s[1], s[2], s[3], 0, 3);
    ink(26, 36, 30, 36, 0, 3);
    for (const cx of [21, 35]) {
      E(cx, 38, 6.4, 5.4, 0, 0);
      E(cx, 38, 4.4, 3.6, 0.95, 0);
      ink(cx - 3, 39.5, cx - 0.5, 36, 0, 1);
      ink(cx - 4.6, 35, cx - 2.5, 33.6, 1, 1);
    }
    // 指輪
    E(49, 40, 5.2, 4.2, ball(49, 40, 5.2, 4.2, 0.25, 1), 2);
    E(49, 40, 2.8, 2.1, 0.45, 2);
    P([[45.5,35],[48,32],[51,32],[53.5,35],[49.5,38.5]], (x, y) => (y < 34.3 ? 1 : x < 49.5 ? 0.8 : 0.4), 2);
    // 泡
    [[15, 0], [28, 9], [43, 18], [53, 5], [24, 27], [39, 33], [47, 41], [18, 37]].forEach(([x, o], i) => {
      const t = (f * 2 + o) % 16, y = 44 - t;
      if (y < surf(x) + 2) return;
      const bx = x + Math.sin(t * 0.8 + i);
      if (i % 3 === 0) bit(bx, y, 3); else bit(bx, y, 1);
    });
    // 操作部
    const on = f % 12 < 7;
    E(18, 53, 2.8, 2.8, on ? 1 : 0.2);
    if (on) spark(18, 53, 3);
    R(25.5, 50.5, 17, 5.5, 0, 0);
    for (let k = 0; k < 4; k++) R(28 + k * 3.3, 52, 2, 2.6, k <= Math.floor(f / 6) % 4 ? 1 : 0.25, 0);
    E(51, 53, 2.8, 2.8, ball(51, 53, 2.8, 2.8, 0.15, 0.95));
    // 振動の線
    const d = f % 6 < 3 ? 0 : 1;
    for (const [x, s] of [[5 - d, 1], [63 + d, -1]]) {
      for (let k = 0; k < 3; k++) {
        const y = 29 + k * 7;
        ribbon([[x + s, y - 1], [x, y + 0.5], [x + s, y + 2]], 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ultrasonic_cleaner_mono;
},
function(){
const kerosene_fan_heater_mono = (() => {
  // 石油ファンヒーター 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const body = layer(() => {
    R(11, 49, 7, 4.5, 0.1); R(50, 49, 7, 4.5, 0.1);
    P([[8,12],[11,9],[57,9],[60,12],[60,50],[8,50]], (x, y) => {
      if (y < 12 || x < 11) return 1;
      if (x > 55) return 0.55;
      return y > 47 ? 0.45 : 0.82;
    }, 3);
    ink(10, 22.5, 58, 22.5, 0, 2);
    R(13, 12.5, 42, 8, 0, 0);
    R(15.5, 14.5, 15, 4, 0.3, 1);
    for (let k = 0; k < 4; k++) ink(14, 26 + k * 2, 54, 26 + k * 2, 0, 1);
    R(12, 33.5, 44, 14, 0, 0);
  });
  function scene(f, ph) {
    put(body);
    for (let k = 0; k < 5; k++) dot(17.5 + k * 3, 16.5, 1, 2);
    for (const [x, on] of [[37, f % 16 < 10], [43, true], [49, true]]) {
      E(x, 16.5, 2.1, 2.1, on ? 1 : 0.3, 1);
      if (x === 43) dot(x, 16.5, 0, 2);
    }
    // 吹出口の炎
    for (let k = 0; k < 7; k++) {
      const c = 15 + k * 6 + (k === 0 ? 0.6 : k === 6 ? -0.6 : 0);
      const h = 7.2 + 1.8 * Math.sin(ph * 6 + k * 2.1) + Math.sin(ph * 10 + k);
      const lean = Math.sin(ph * 6 + k * 1.3);
      P([[c - 2.8, 46], [c - 2.4, 43], [c + lean, 45.5 - h], [c + 2.4, 43], [c + 2.8, 46]], 0.62, 0);
      P([[c - 1.6, 46], [c - 1.2, 43.5], [c + lean * 0.5, 46.5 - h * 0.62], [c + 1.2, 43.5], [c + 1.6, 46]], 1, 0);
    }
    for (let x = 18; x < 52; x += 6) ink(x, 35, x, 46, 0, 2);
    ink(13, 46.5, 55, 46.5, 0.7, 2);
    // 温風の流れ
    [[18, -5], [28, -2], [40, 2], [50, 5]].forEach(([x, dx], i) => {
      let run = [];
      for (let k = 0; k <= 10; k++) {
        const on = (k - f + 48 + i * 3) % 8 <= 4;
        if (on) run.push([x + dx * k / 10 + 1.4 * Math.sin(k * 0.7 - ph * 6 + i), 53 + k]);
        if (!on || k === 10) { if (run.length > 1) ribbon(run, 2); run = []; }
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kerosene_fan_heater_mono;
},
function(){
const sakura_tea_mono = (() => {
  // 桜湯 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) v |= (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1)) << (4 - 2 * b);
    TH[y * 8 + x] = (v + 0.5) / 64;
  }
  let g = new Float32Array(NN).fill(-1);
  const mk = new Uint8Array(NN), list = new Int32Array(NN);
  const DISC = [[], [], [0, -1, 1, -S, S], [0, -1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // rotate by a around (ox, oy), then shift by (tx, ty) - design units
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function dev(x, y) {
    const dx = x - RX, dy = y - RY;
    return [O + (RX + TX + dx * CA - dy * SA) * K, O + (RY + TY + dx * SA + dy * CA) * K];
  }
  // fill the region where test() holds; tone 0 (black) .. 1 (white); w = inner outline px
  function fill(x0, y0, x1, y1, test, tone, w, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof tone === "function";
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y - O) / K - RY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - RX - TX;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (!test(lx, ly)) continue;
        const i = Y * S + X;
        if (clip && g[i] < 0) continue;
        const v = fn ? tone(lx, ly, X, Y) : tone;
        if (v === null) continue;
        g[i] = v < 0 ? 0 : v > 1 ? 1 : v;
        mk[i] = 1; list[n++] = i;
      }
    }
    if (w) {
      const d = DISC[w] || DISC[2], edge = [];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (!mk[i - 1] || !mk[i + 1] || !mk[i - S] || !mk[i + S]) edge.push(i);
      }
      if (w === 1) for (const i of edge) g[i] = 0;
      else for (const i of edge) for (const o of d) if (mk[i + o]) g[i + o] = 0;
    }
    for (let k = 0; k < n; k++) mk[list[k]] = 0;
  }
  function P(p, tone, w = 2, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    fill(a, b, e, f, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, w, clip);
  }
  function E(cx, cy, rx, ry, tone, w = 2, clip) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone, w, clip);
  }
  function R(x, y, w, h, tone, o = 2, clip) {
    fill(x, y, x + w, y + h, (lx, ly) => lx >= x && lx <= x + w && ly >= y && ly <= y + h, tone, o, clip);
  }
  function L(x0, y0, x1, y1, r0, r1, tone, w = 2) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, q = ux * ux + uy * uy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ux + (y - y0) * uy) / q, 0, 1), r = r0 + (r1 - r0) * t;
      return (x - x0 - t * ux) ** 2 + (y - y0 - t * uy) ** 2 <= r * r;
    }, tone, w);
  }
  function stamp(X, Y, c, px) {
    const h = px >> 1;
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      if (px > 3 && (i === 0 || i === px - 1) && (j === 0 || j === px - 1)) continue;
      const x = X - h + i, y = Y - h + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    }
  }
  function ink(x0, y0, x1, y1, c, px = 2) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) stamp(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c, px);
  }
  function path(p, c, px) {
    for (let i = 1; i < p.length; i++) ink(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, px);
  }
  function dot(x, y, c, px = 2) {
    const a = dev(x, y);
    stamp(Math.round(a[0]), Math.round(a[1]), c, px);
  }
  // shading helpers
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  function cyl(x, w, lo, hi) {
    return lx => hi - (hi - lo) * clamp(Math.abs((lx - x) / w - 0.32) / 0.66, 0, 1);
  }
  // twinkle star, arm length r px
  function spark(x, y, r) {
    if (r < 1) return;
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(X + i, Y, 0, 3); stamp(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { stamp(X + i, Y, 1, 1); stamp(X, Y + i, 1, 1); }
    stamp(X, Y, 1, 3);
  }
  // white ribbon with black edge (steam, air flow, motion)
  function ribbon(p, core = 2) {
    path(p, 0, core + 3);
    path(p, 1, core);
  }
  function steam(x, y, len, f) {
    let run = [];
    for (let k = 0; k <= len; k++) {
      const on = (k + len * 9 + f * 0.75) % 9 < 6;
      if (on) run.push([x + 2 * Math.sin(k * 0.45 - f * Math.PI / 12), y - k]);
      if (!on || k === len) { if (run.length > 1) ribbon(run, 2); run = []; }
    }
  }
  // small flying particle
  function bit(x, y, r = 3) {
    const a = dev(x, y), X = Math.round(a[0]), Y = Math.round(a[1]);
    stamp(X, Y, 0, r + 3);
    stamp(X, Y, 1, r);
  }
  // cache a static drawing once
  function layer(draw) {
    const keep = g;
    g = new Float32Array(NN).fill(-1);
    xf(); draw(); xf();
    const idx = [];
    for (let i = 0; i < NN; i++) if (g[i] >= 0) idx.push(i);
    const res = { i: Int32Array.from(idx), v: Float32Array.from(idx, i => g[i]) };
    g = keep;
    return res;
  }
  function put(s, dx = 0, dy = 0) {
    const o = Math.round(dy * K) * S + Math.round(dx * K);
    for (let k = 0; k < s.i.length; k++) {
      const j = s.i[k] + o;
      if (j >= 0 && j < NN) g[j] = s.v[k];
    }
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        if (v < 0) { out[i] = 0; continue; }
        const rim = g[i - 1] < 0 || g[i + 1] < 0 || g[i - S] < 0 || g[i + S] < 0;
        out[i] = !rim && v > TH[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const cup = layer(() => {
    E(34, 55, 28.5, 7.2, 0.1, 2);
    E(34, 53, 28.5, 6.6, ball(34, 53, 28.5, 6.6, 0.15, 0.65), 2);
    E(34, 53, 21, 4, 0.12, 2);
    P([[26,50],[42,50],[43,56],[25,56]], cyl(25, 18, 0.35, 1), 3);
    fill(8, 33, 60, 52, (x, y) => y >= 33 && ((x - 34) / 26) ** 2 + ((y - 33) / 19) ** 2 <= 1, cyl(8, 52, 0.45, 1.05), 3);
    for (let k = 0; k < 3; k++) {
      const x = [18, 26, 20][k], y = [43, 47, 49][k];
      for (let j = 0; j < 5; j++) dot(x + 1.3 * Math.cos(j * 1.256), y + 1.3 * Math.sin(j * 1.256), 0, 2);
    }
    path([[27, 45], [30, 46.5], [34, 45.5]], 0, 2);
    E(34, 33, 26.5, 11.2, 1, 2);
    E(34, 33.5, 23, 8.8, 0.45, 2);
    E(34, 34.5, 22.6, 7.8, (x, y) => (y > 39 ? 0.95 : 0.86), 1);
  });
  function scene(f, ph) {
    put(cup);
    const rot = 0.5 * Math.sin(ph);
    const cx = 34 + 2 * Math.sin(ph), cy = 34 + Math.sin(ph * 2) * 0.6;
    for (let k = 0; k < 5; k++) {
      const an = rot - Math.PI / 2 + k * Math.PI * 2 / 5;
      const x = cx + 9 * Math.cos(an), y = cy + 4.4 * Math.sin(an);
      E(x, y, 5.6, 3.5, ball(x, y, 5.6, 3.5, 0.45, 1), 2);
      ink(cx + 5 * Math.cos(an), cy + 2.5 * Math.sin(an), cx + 11 * Math.cos(an), cy + 5.4 * Math.sin(an), 0, 1);
    }
    for (let k = 0; k < 5; k++) {
      const an = rot + Math.PI / 2 + k * Math.PI * 2 / 5;
      E(cx + 4.4 * Math.cos(an), cy + 2.2 * Math.sin(an) - 1, 3.6, 2.2, 0.4, 2);
      dot(cx + 4 * Math.cos(an), cy + 2 * Math.sin(an) - 1.8, 1, 2);
    }
    E(cx, cy - 1, 2.6, 1.8, 0, 0);
    for (const [x, y] of [[-1, -1.6], [1, -1], [-1.2, -0.2], [1.4, -1.8]]) dot(cx + x, cy + y, 1, 2);
    // 浮かぶ花びら
    E(49 + Math.sin(ph + 2), 33, 2.8, 1.6, 0.5, 2);
    E(19, 36 + Math.sin(ph), 3.2, 1.7, 0.2, 2);
    steam(24, 19, 13, f);
    steam(36, 19, 14, f + 16);
    steam(47, 19, 12, f + 32);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.fill(-1);
    xf();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sakura_tea_mono;
}
]);
