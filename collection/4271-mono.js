window.pixelBatch("4271-mono",[
function(){
const ski_jump_hill_mono = (() => {
  // スキージャンプ台 1bit 12fps 48コマ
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

const PT = [[6, 9], [13, 14], [18, 23], [24, 31], [31, 35], [37, 36]];
  function track(dy, r, tone, w) {
    for (let i = 0; i < PT.length - 1; i++) L(PT[i][0], PT[i][1] + dy, PT[i + 1][0], PT[i + 1][1] + dy, r, r, tone, w);
  }
  const hill = layer(() => {
    // やぐら
    for (const x of [10, 18, 27]) R(x, 22, 2.2, 38, 0.35, 1);
    for (const s of [[11,36,27,56],[28,40,11,58],[11,28,19,40],[19,28,11,40]]) ink(s[0], s[1], s[2], s[3], 0, 3);
    // 助走路
    track(3.4, 2.4, 0.3, 2);
    track(0, 2.4, 0.95, 1);
    R(5, 5.5, 8, 3.5, 0.2, 2);
    for (const x of [5, 11]) R(x, 3.5, 2.2, 3.5, 0.65, 2);
    // 雪の斜面
    P([[5,62],[8,56],[20,53],[32,48],[38,43],[44,46],[52,53],[63,58],[63,62]], (x, y) => {
      const top = x < 38 ? 55 - (x - 12) * 0.45 : 43 + (x - 38) * 0.72;
      if (y < top + 4) return 1;
      if (y < top + 8) return 0.85;
      return y > 59 ? 0.5 : 0.7;
    }, 3);
    ink(40, 46, 58, 58, 0, 1);
    for (const [x, y, s] of [[24, 54, 1], [33, 55.5, 0], [57, 51, 1]]) {
      R(x, y + 3, 2.4, 3.4, 0.2, 1);
      for (let k = 0; k < 3; k++) P([[x+1,y-6+k*3],[x+5.4+k*0.6-s,y-0.6+k*2.6],[x-3.4-k*0.6+s,y-0.6+k*2.6]], lx => (lx < x + 1 ? 0.4 : 0.1), 2);
    }
  });
  function scene(f, ph) {
    put(hill);
    const along = u => {
      const s = u * (PT.length - 1), i = Math.min(PT.length - 2, Math.floor(s)), t = s - i;
      const a = PT[i], b = PT[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    let x, y, a, fly = false;
    if (f < 20) {
      [x, y, a] = along(0.18 + 0.82 * Math.pow(f / 20, 1.6));
      y -= 3;
    } else {
      fly = true;
      const u = Math.min(1, (f - 20) / 22);
      x = 37 + 12 * u;
      y = 33 - 40 * u * (1 - u) + 17 * u * u;
      a = -0.25 + 0.75 * u;
    }
    if (f < 44) {
      xf(a, x, y);
      if (fly) {
        L(x - 4, y + 1, x + 2, y - 3, 1.8, 2.2, 0.15, 2);
        L(x + 2, y - 3, x + 6, y - 5, 1.9, 1.9, 0.2, 2);
        E(x + 7.5, y - 7.5, 3, 3, ball(x + 7.5, y - 7.5, 3, 3, 0.5, 1.1), 2);
        ink(x + 3, y - 2, x - 2, y - 2, 0, 3);
        dot(x + 8.8, y - 7.5, 0, 3);
      } else {
        L(x - 2, y, x - 3, y - 4, 1.6, 1.8, 0.15, 2);
        L(x - 3, y - 4, x + 2, y - 5, 2.4, 2.4, 0.1, 2);
        E(x + 4.3, y - 7.3, 3, 3, ball(x + 4.3, y - 7.3, 3, 3, 0.5, 1.1), 2);
        dot(x + 5.6, y - 7.3, 0, 3);
      }
      path([[x - 7, y + 2], [x + 7, y + (fly ? 0 : 2)], [x + 9, y + (fly ? -1.5 : 0.5)]], 0, 4);
      xf();
      if (!fly && f > 4) for (let k = 0; k < 4; k++) if (x - 8 - k * 2 > 6) bit(x - 8 - k * 2, y - 4 - k * 2 + (f + k) % 3, 2);
    } else {
      const k = f - 44;
      E(50, 50, 4.2 - k * 0.6, 3.2 - k * 0.4, 1, 2);
      for (const d of [-1, 1]) spark(50 + d * (4 + k), 49 - k, 4);
    }
    // 旗と舞う雪
    R(45.8, 36.5, 1.6, 11.5, 0, 0);
    P([[47,37],[54+Math.sin(ph*4),39.5],[47,42.5]], 0.25, 2);
    [[30, 8], [44, 14], [58, 24], [50, 6], [36, 22], [60, 38]].forEach(([sx, sy], i) => {
      bit(sx + Math.sin(ph * 2 + i), sy + ((f + i * 7) % 24) * 0.4, 2);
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
return ski_jump_hill_mono;
},
function(){
const karate_tile_break_mono = (() => {
  // 瓦割り 1bit 12fps 48コマ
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

const blocks = layer(() => {
    for (const x of [6, 50]) R(x, 55, 12, 7.5, (lx, ly) => (ly < 57 ? 0.85 : lx > x + 9 ? 0.15 : 0.45), 3);
  });
  function scene(f, ph) {
    let fy = 26, crack = 0, gap = 0;
    if (f < 12) fy = 26 - 6 * Math.sin(f / 12 * Math.PI / 2);
    else if (f < 16) fy = 20;
    else if (f < 19) fy = 20 + (f - 15) * 4;
    else if (f < 34) { fy = 33 + Math.min(5, f - 19); crack = Math.min(5, f - 18); gap = Math.min(1, (f - 18) / 6); }
    else if (f < 42) { const u = (f - 34) / 8; fy = 38 - 12 * u; crack = Math.round(5 * (1 - u)); gap = 1 - u; }
    fy = Math.round(fy);
    put(blocks);
    // 瓦
    for (let i = 4; i >= 0; i--) {
      const y = 33 + i * 5, broken = i < crack;
      const drop = broken ? gap * (9 - i * 1.6) : 0;
      for (const s of [-1, 1]) {
        const split = broken ? 1.8 * gap : 0;
        const yy = (x, ly) => {
          const d = Math.abs(x - 34);
          return ly - drop * (1 - d / 27) - (d > 21 ? 1 : -1.5 * Math.cos(d * Math.PI / 10));
        };
        fill(s < 0 ? 7 : 34, y - 3, s < 0 ? 34 : 61, y + drop + 6, (x, ly) => {
          if (broken && Math.abs(x - 34) < split + (Math.round(ly) % 2 ? 1 : 0)) return false;
          const v = yy(x, ly);
          return v >= y && v <= y + 4.4;
        }, (x, ly) => {
          const v = yy(x, ly);
          if (v < y + 1.6) return s < 0 ? 1 : 0.8;
          if (v > y + 3) return 0.12;
          return Math.abs(x - 34) > 21 ? 0.62 : 0.42;
        }, 2);
        const ex = 34 + s * 24, ey = y + 2.2 + drop * 0.1;
        E(ex, ey, 2.8, 2.8, 0.7, 2);
        dot(ex, ey, 0, 3);
      }
    }
    // 腕と道着の袖
    P([[27,4],[43,4],[42,fy-13],[28,fy-13]], x => (x < 31 ? 1 : x > 38 ? 0.6 : 0.88), 3);
    ink(36, 5, 34, fy - 17, 0, 2);
    R(28, fy - 15.5, 15, 2.6, 0.3, 2);
    R(30, fy - 13.5, 9, 4, cyl(30, 9, 0.4, 0.95), 2);
    // 握った拳
    P([[26,fy-11],[43,fy-11],[45,fy-7],[45,fy-2],[24,fy-2],[24,fy-7]], (x, y) => (y < fy - 9 ? 1 : x > 40 ? 0.5 : 0.78), 3);
    for (let k = 0; k < 4; k++) {
      const x = 27 + k * 5;
      L(x, fy - 4, x, fy - 0.8, 2.6, 2.6, cyl(x - 2.6, 5.2, 0.45, 1), 2);
      ink(x - 1, fy + 0.2, x + 1, fy + 0.2, 0, 2);
    }
    L(25, fy - 8, 35, fy - 6, 2.6, 2.2, 0.92, 2);
    if (f >= 16 && f < 19) for (const x of [21, 48, 52]) ribbon([[x, fy - 14], [x, fy - 4]], 1);
    if (f >= 19 && f < 34) {
      const t = (f - 19) / 14;
      [[-20, -14], [-13, -20], [14, -12], [21, -18], [-24, -5], [24, -4]].forEach(([dx, dy], i) => {
        const x = 34 + dx * (0.35 + 0.75 * t), y = 40 + dy * Math.sin(t * Math.PI) + 8 * t * t;
        P([[x-2.6,y],[x,y-2.6],[x+2.6,y+(i%2)],[x,y+2.6]], i % 2 ? 0.45 : 0.8, 2);
      });
      if (f < 24) { spark(14, 28, 7); spark(54, 27, 7); }
    }
    if (f >= 2 && f < 16) {
      for (let k = 0; k < 2; k++) spark(k ? 53 : 15, k ? 24 - f % 4 : 16 + f % 4, f % 4 < 2 ? 5 : 3);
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
return karate_tile_break_mono;
},
function(){
const gateball_set_mono = (() => {
  // ゲートボール 1bit 12fps 48コマ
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

const lawn = layer(() => {
    E(34, 53, 28.5, 8.4, 0.22, 2);
    E(33, 52, 26, 6.6, (x, y) => ((Math.round(x) * 7 + Math.round(y) * 3) % 13 === 0 ? 0.15 : 0.62), 1);
    for (let x = 10; x < 60; x += 5) ink(x, 52 + (x % 3), x + 1.5, 49.5 + (x % 3), 0, 2);
    // 門の奥の脚
    L(41, 22, 41, 47, 2, 2, 0.85, 2);
    for (let y = 26; y < 44; y += 8) R(39.4, y, 3.4, 4, 0.1, 0);
  });
  function ball2(x, y, r, tone) {
    E(x, y, r, r, ball(x, y, r, r, tone - 0.3, tone + 0.25), 3);
    dot(x - r * 0.4, y - r * 0.45, 1, 3);
  }
  function scene(f) {
    put(lawn);
    let a = 0;
    if (f < 14) a = 0.32 * Math.sin(f / 14 * Math.PI / 2);
    else if (f < 18) a = 0.32 - (f - 13) * 0.11;
    else if (f < 26) a = -0.12 - 0.05 * Math.sin((f - 18) / 8 * Math.PI);
    else if (f < 40) a = -0.12 * (1 - (f - 26) / 14);
    let rx = 38, show = true;
    const ry = 49;
    if (f >= 17 && f < 34) { const u = (f - 17) / 16; rx = 38 + 17 * (1 - (1 - u) * (1 - u)); }
    else if (f >= 34 && f < 38) rx = 55;
    else if (f >= 38 && f < 42) show = false;
    ball2(13, 47, 5.2, 0.95);
    if (show) {
      const spin = rx * 0.45;
      ball2(rx, ry, 5.2, 0.3);
      ink(rx - 4 * Math.cos(spin), ry - 4 * Math.sin(spin), rx + 4 * Math.cos(spin), ry + 4 * Math.sin(spin), 0, 2);
    } else {
      for (const d of [-1, 1]) spark(38 + d * (44 - f), 49, 5);
    }
    // 門の手前
    L(57, 29, 57, 56, 2.2, 2.2, 0.95, 2);
    L(41, 21, 57, 28, 2.4, 2.4, 0.95, 2);
    for (let y = 33; y < 54; y += 8) R(54.8, y, 4.6, 4, 0.1, 0);
    for (let k = 0; k < 3; k++) L(44 + k * 5, 22.3 + k * 2.2, 46 + k * 5, 23.2 + k * 2.2, 1.8, 1.8, 0.1, 0);
    // 打棒
    xf(a, 25, 8);
    L(25, 8, 25, 41, 2, 2, cyl(23, 4, 0.3, 0.9), 2);
    L(25, 7, 25, 18, 2.8, 2.8, 0.15, 2);
    for (let y = 9; y < 18; y += 3) ink(23.4, y, 26.6, y + 1.2, 1, 1);
    E(25, 6.5, 3.2, 2.6, 0.6, 2);
    R(17, 40, 17, 10.4, (x, y) => (y < 42 ? 1 : y > 47.5 ? 0.35 : 0.68), 3);
    for (const x of [17, 30]) {
      R(x, 40, 4, 10.4, (lx, ly) => (ly < 43 ? 0.8 : 0.3), 2);
    }
    ink(22, 44, 28, 44, 0, 1); ink(23, 47, 27, 47, 0, 1);
    xf();
    if (f >= 16 && f < 20) spark(35, 44, 8);
    if (f >= 19 && f < 34) {
      for (let k = 0; k < 3; k++) {
        const x = rx - 8 - k * 3;
        if (x > 40) ribbon([[x, ry - 3 + k], [x + 2, ry - 3 + k]], 1);
      }
    }
    if (f >= 27 && f < 35) spark(55, 15, f > 28 && f < 33 ? 7 : 4);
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
return gateball_set_mono;
},
function(){
const stand_up_paddle_mono = (() => {
  // SUPボード 1bit 12fps 48コマ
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
    const bob = Math.sin(ph * 2) * 1.6;
    const tilt = 0.04 * Math.sin(ph * 2 + 1.3);
    const sea = x => 47 + 1.8 * Math.sin(x * 0.3 + ph * 4);
    // 奥の波
    const back = x => 45 + 2 * Math.sin(x * 0.28 - ph * 4 + 1.5);
    fill(6, 42, 62, 59, (x, y) => y >= back(x) && y <= 59, (x, y) => (y < back(x) + 1.6 ? 1 : 0.6), 2);
    // 板
    xf(-0.16 + tilt, 34, 44, 0, bob);
    P([[5,45],[10,41],[20,38],[46,37],[56,39],[63,43],[56,49],[44,52],[20,52],[10,50]], (x, y) => (y > 48.5 ? 0.25 : y > 47 ? 0.5 : y < 40.5 ? 1 : 0.92), 3);
    P([[10,45],[16,42],[50,41],[58,43],[50,46],[18,48]], x => (Math.round(x) % 12 < 3 ? 0.35 : 0.92), 1);
    P([[22,43],[40,42],[41,47],[23,48]], (x, y) => ((Math.round(x) + Math.round(y)) % 3 === 0 ? 0.05 : 0.5), 2);
    E(52, 43.5, 3.2, 2.2, 0.15, 2);
    xf();
    // 櫂
    const st = Math.sin(ph * 2 - 0.6);
    const top = [27 - 9 * st, 9 + Math.abs(st)];
    const tip = [39 + 9 * st, 43 + 3 * Math.cos(ph * 2 - 0.6)];
    const dx = tip[0] - top[0], dy = tip[1] - top[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    L(top[0], top[1], tip[0], tip[1], 1.9, 1.9, 0.75, 2);
    L(top[0] - uy * 4, top[1] + ux * 4, top[0] + uy * 4, top[1] - ux * 4, 2, 2, 0.1, 1);
    L(tip[0], tip[1], tip[0] + ux * 5, tip[1] + uy * 5, 2.2, 5.2, 0.28, 2);
    L(tip[0] + ux * 5, tip[1] + uy * 5, tip[0] + ux * 9, tip[1] + uy * 9, 5.2, 4.2, 0.28, 2);
    ink(tip[0] + ux * 2, tip[1] + uy * 2, tip[0] + ux * 9, tip[1] + uy * 9, 1, 2);
    // 手前の波
    fill(5, 44, 63, 62, (x, y) => y >= sea(x) + 9 && y <= 62 && Math.abs(x - 34) <= 29 - Math.max(0, y - 56) * 2, (x, y) => {
      const d = y - sea(x) - 9;
      if (d < 1.6) return 1;
      if (d < 3) return 0.8;
      const r = Math.sin(x * 0.3 + ph * 4 + 2.4 + y * 0.2);
      if (y > 59) return r > 0.6 ? 0.45 : 0.15;
      return r > 0.7 ? 0.95 : r > 0 ? 0.55 : 0.3;
    }, 2);
    // 飛沫
    const bx = tip[0] + ux * 6;
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 4) % 12, s = k % 2 ? 1 : -1;
      const x = Math.min(60, bx + s * (3 + t * 0.8 + k % 3)), y = sea(bx) + 8 - Math.sin(t / 12 * Math.PI) * (7 + k % 3 * 3);
      bit(x, y, k < 3 ? 3 : 2);
    }
    if (f % 24 < 8) spark(53, 18, f % 24 > 1 && f % 24 < 6 ? 7 : 3);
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
return stand_up_paddle_mono;
},
function(){
const semaphore_signal_mono = (() => {
  // 腕木式信号機 1bit 12fps 48コマ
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

const mast = layer(() => {
    R(12, 56, 26, 6.4, (x, y) => (y < 58 ? 0.9 : x > 35 ? 0.2 : 0.55), 3);
    P([[18,56],[22,48],[28,48],[32,56]], x => (x < 24 ? 0.35 : 0.12), 2);
    R(21.8, 8.5, 7.6, 42, cyl(22, 7, 0.02, 0.8), 2);
    R(20.5, 30, 10.4, 2.6, cyl(21, 9, 0.2, 0.9), 2);
    E(25.5, 7, 4.2, 2.6, cyl(21, 9, 0.2, 0.9), 2);
    P([[22.8,6],[25.5,1.8],[28.2,6]], 0.3, 2);
    // はしご
    for (const x of [13, 18]) ink(x, 33, x, 55, 0, 3);
    for (let y = 35; y < 55; y += 4.5) ink(13, y, 18, y, 0, 2);
    ink(18, 50, 22, 50, 0, 3);
    // 灯火の箱
    R(8.5, 13.5, 11.5, 14, (x, y) => (x < 10.5 ? 0.6 : 0.22), 3);
    P([[7.5,14],[21,14],[17.5,9.5],[11,9.5]], 0.45, 2);
    R(12, 7.5, 4.4, 2.4, 0.2, 1);
    R(17, 18, 5, 4, 0.15, 1);
  });
  function scene(f, ph) {
    let u = 0;
    if (f >= 14 && f < 22) u = (f - 13) / 8;
    else if (f >= 22 && f < 38) u = 1;
    else if (f >= 38 && f < 46) u = 1 - (f - 37) / 8;
    const bounce = f >= 22 && f < 26 ? [0.08, -0.05, 0.03, 0][f - 22] : 0;
    const a = 0.78 * (u * u * (3 - 2 * u) + bounce);
    const go = u > 0.6;
    put(mast);
    // 色硝子灯: 停止は網目の濃色、進行は明るい光
    E(14, 20.5, 4.4, 4.4, go ? ball(14, 20.5, 4.4, 4.4, 0.85, 1.2) : ball(14, 20.5, 4.4, 4.4, 0.12, 0.6), 2);
    dot(12.3, 19, 1, 3);
    const r = f % 8 < 4 ? 0 : 1;
    for (const [dx, dy] of [[-1, 0], [-0.7, -0.72], [-0.7, 0.72]]) {
      ink(14 + dx * 7, 20.5 + dy * 7, 14 + dx * ((go ? 11 : 9) + r), 20.5 + dy * ((go ? 11 : 9) + r), 0, go ? 3 : 2);
    }
    // 腕木
    xf(a, 26, 20);
    P([[24,15],[58,14],[61,16],[61,25],[58,26],[24,25]], (x, y) => {
      if (x > 46 && x < 52) return y > 23 ? 0.75 : 1;
      return y < 17 ? 0.62 : y > 22 ? 0.12 : 0.34;
    }, 3);
    for (const x of [34, 42, 57]) { dot(x, 17.5, 1, 2); dot(x, 22.5, 1, 2); }
    xf();
    E(26, 20, 4.2, 4.2, ball(26, 20, 4.2, 4.2, 0.1, 0.8), 2);
    E(26, 20, 1.7, 1.7, 1, 1);
    // 操作の鉄線とてこ
    const pull = u * 4;
    ink(31, 22 + pull, 31, 50 + pull, 0, 2);
    L(30, 50, 36, 47 + pull * 1.5, 1.2, 1.2, 0.8, 1);
    E(36, 47 + pull * 1.5, 2.8, 2.8, ball(36, 47 + pull * 1.5, 2.8, 2.8, 0.1, 0.7), 2);
    if ((f >= 22 && f < 28) || f < 6) spark(50, go ? 9 : 36, f % 4 < 2 ? 7 : 4);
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
return semaphore_signal_mono;
},
function(){
const lawn_sprinkler_mono = (() => {
  // スプリンクラー 1bit 12fps 48コマ
  const S16 = 76, P = 4, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    // 芝生
    still("lawn", () => {
      ell(34, 56, 29, 8, 0.05, 0.6);
      for (let i = 0; i < 46; i++) {
        const x = 9 + (i * 13) % 51, y = 52 + (i * 7) % 10;
        line(x, y, x + 1, y - 2, i % 3 ? 1 : 0, 1);
      }
    });
    grp(() => {
      for (let i = 0; i < 17; i++) {
        const x = 8 + i * 3.3, y = 54 + (i * 5) % 7;
        const sw = Math.round(Math.sin(f * TAU / 24 + i));
        rod(x, y, x - 1 + sw, y - 4.5, 0.9, 0.35, 0.75, 1);
      }
    });
    // 虹（縞の濃淡で色を表す）
    grp(() => {
      shape(5, 6, 63, 30, (x, y) => {
        const dx = x - 34, dy = y - 35, r = Math.hypot(dx, dy);
        let a = Math.atan2(dy, dx) * 180 / Math.PI;
        if (a < 0) a += 360;
        if (r > 28.2 || r < 22.4 || a < 201 || a > 339) return null;
        const k = Math.floor((28.2 - r) / 1.45);
        if ((a + f * 4 + k * 10) % 48 < 4) return 1;
        return [0, 1, 0.3, 0.75][Math.min(3, k)];
      });
    });
    const steps = [-1, -0.8, -0.5, -0.15, 0.3, 0.65, 1, 0.65, 0.3, -0.15, -0.5, -0.8];
    const k = Math.floor(f / 4);
    const dir = steps[k];
    // 台座と支柱
    grp(() => { ell(34, 55, 10, 4, 0.15, 0.9); });
    grp(() => {
      rect(31, 40, 7, 15, (x) => (x > 32 && x < 34 ? 1 : x < 36 ? 0.6 : 0.2));
      rect(31, 45, 7, 2, 0);
    });
    grp(() => { ell(34, 39, 7, 4, 0.4, 1); });
    // 回る首
    grp(() => {
      const tx = 34 + dir * 10, ty = 31 + Math.abs(dir);
      rod(34, 35, tx, ty, 2.6, 2, 0.2, 1);
      rod(34, 35, 34 - dir * 6, 33, 2, 2, 0.2, 0.9);
      ell(tx, ty, 2.8, 2.8, 0.3, 1);
      ell(34, 35, 4.5, 4.5, 0.15, 1);
    });
    ell(34 + (k % 2), 33, 1.1, 1.1, 1);
    // 水の粒
    for (const side of [1, -0.6]) {
      const d = side === 1 ? dir : -dir * 0.6 || 0.1;
      const sx = 34 + (side === 1 ? dir * 11 : -dir * 7);
      for (let i = 0; i < 9; i++) {
        const t = (i + (f % 6) / 6) / 9;
        const x = sx + d * 15.5 * t + (d >= 0 ? 5 : -5) * t;
        const y = 29 - (side === 1 ? 48 : 34) * t + (side === 1 ? 70 : 56) * t * t;
        bead(x, y, 1.6);
      }
    }
    if (f % 16 < 8) sp(52, 14, 4);
    else sp(15, 18, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return lawn_sprinkler_mono;
},
function(){
const coin_laundry_dryer_mono = (() => {
  // コインランドリー機 1bit 12fps 48コマ
  const S16 = 72, P = 2, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    still("body", () => {
      rect(16, 62, 6, 3, 0.2); rect(46, 62, 6, 3, 0.2);
      grp(() => {
        rect(12, 4, 44, 58, (x, y) => {
          if (y < 5.5) return 1;
          if (y > 59) return 0.25;
          if (x < 14) return 0.95;
          if (x > 52.5) return 0.35;
          return 0.72;
        });
      });
      rect(14, 33, 40, 1, 0); rect(14, 34, 40, 1, 1);
      for (const cy of [19, 48]) {
        grp(() => { ell(30, cy, 13.5, 13.5, 0.2, 1); ell(30, cy, 11, 11, 0); });
        rect(17, 5 + (cy > 30 ? 30 : 0), 1, 1, 0);
      }
    });
    const tones = [1, 0.5, 0.82, 1, 0.3, 0.65, 0.92];
    [[30, 19], [30, 48]].forEach((c, n) => {
      const cx = c[0], cy = c[1];
      ell(cx, cy, 9.8, 9.8, (x, y) => ((Math.floor(x) + Math.floor(y)) % 5 === 0 ? 0.25 : 0.06));
      const dir = n ? -1 : 1;
      for (let i = 0; i < 6; i++) {
        const a = dir * f * TAU / 24 + i * TAU / 6 + n;
        const lift = Math.sin(a) < 0 ? 1 : 0;
        const r = 5.6 - lift * 1.5 * Math.abs(Math.sin(f * TAU / 12 + i));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const t = tones[(i + n * 3) % tones.length];
        grp(() => {
          ell(x, y, 3.6, 2.9, t);
          rod(x, y, x - Math.sin(a) * 4 * dir, y + Math.cos(a) * 4 * dir, 1.5, 0.9, t);
          if (i % 2) line(x - 2, y, x + 2, y, t > 0.6 ? 0 : 1, 1);
        });
      }
      // ガラスの反射
      for (let k = 0; k < 7; k++) {
        const a = 3.5 + k * 0.15;
        line(cx + Math.cos(a) * 8.4, cy + Math.sin(a) * 8.4, cx + Math.cos(a + 0.15) * 8.4, cy + Math.sin(a + 0.15) * 8.4, 1, 2);
      }
      ell(cx + 6, cy + 6, 0.8, 0.8, 1);
      // 取っ手
      grp(() => { rect(cx + 12, cy - 4, 3, 8, 0.4); rect(cx + 12, cy - 4, 1, 8, 1); });
    });
    // 操作灯
    [8, 37].forEach((y, n) => {
      grp(() => { rect(47, y, 7, 20, 1); });
      const on = Math.floor(f / 6) % 3;
      for (let i = 0; i < 3; i++) {
        const lit = (on + n) % 3 === i;
        rect(49, y + 2 + i * 4.5, 3, 3, 0);
        if (lit) { rect(49.8, y + 2.8 + i * 4.5, 1.4, 1.4, 1); sp(50, y + 3 + i * 4.5, 5); }
      }
      rect(50, y + 15, 1, 4, 0);
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return coin_laundry_dryer_mono;
},
function(){
const cymbal_monkey_toy_mono = (() => {
  // シンバル猿の玩具 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const t = (f + 5) % 16;
    const open = [0, 0, 0.15, 0.45, 0.75, 0.95, 1, 1, 1, 1, 0.95, 0.85, 0.65, 0.4, 0.15, 0][t];
    const bob = t < 2 ? 1 : 0;
    // ぜんまいの鍵
    grp(() => {
      rod(44, 38, 60, 30, 1.5, 1.5, 0.3, 1);
      const h = Math.abs(Math.cos(f * TAU / 24)) * 4 + 1.2;
      ell(61, 30 - h, 3.6, h, 0.4, 1);
      ell(61, 30 + h, 3.6, h, 0.3, 0.9);
    });
    // 尻尾
    grp(() => { rod(46, 54, 55, 58, 2, 2, 0.2); rod(55, 58, 57, 54, 2, 1.5, 0.2); });
    // 胴の赤い服
    grp(() => {
      ell(36, 45 + bob, 13, 13, 0.0, 0.62);
      line(36, 35 + bob, 36, 56 + bob, 0, 2);
      poly([[29, 33], [36, 38], [43, 33]], 1);
    });
    for (let k = 0; k < 3; k++) grp(() => { ell(36, 40 + bob + k * 6, 1.5, 1.5, 1); });
    // 足
    for (const s of [-1, 1]) {
      grp(() => { rod(36 + s * 7, 54, 36 + s * 14, 60, 4.5, 4, 0.05, 0.6); });
      grp(() => { ell(36 + s * 16, 61, 6, 4, 0.55, 1); line(36 + s * 16, 62, 36 + s * 16, 65, 0, 1); });
    }
    // 頭
    for (const s of [-1, 1]) {
      grp(() => {
        ell(36 + s * 15, 21 + bob, 6, 6, 0.05, 0.6);
        ell(36 + s * 15.5, 21 + bob, 3.5, 3.5, 0.85);
      });
    }
    grp(() => { ell(36, 21 + bob, 14, 13, 0.0, 0.55); });
    grp(() => {
      ell(31, 19 + bob, 6, 6.5, 0.97); ell(41, 19 + bob, 6, 6.5, 0.97);
      ell(36, 27 + bob, 10, 7, 0.8, 1.1);
    });
    for (const s of [-1, 1]) {
      const ex = 36 + s * 5;
      if (t < 2) { line(ex - 2, 20 + bob, ex, 19 + bob, 0, 2); line(ex, 19 + bob, ex + 2, 20 + bob, 0, 2); }
      else { ell(ex, 19 + bob, 2.6, 3, 0); ell(ex - 0.6, 18 + bob, 1, 1, 1); }
      ell(36 + s * 9.5, 25 + bob, 2.2, 1.5, 0.5);
    }
    ell(34.5, 23.5 + bob, 0.8, 0.8, 0); ell(37.5, 23.5 + bob, 0.8, 0.8, 0);
    if (t > 3 && t < 12) { ell(36, 29 + bob, 3, 2.6, 0); rect(35, 30 + bob, 3, 1, 0.6); }
    else { line(32, 28 + bob, 34, 29 + bob, 0); line(34, 29 + bob, 38, 29 + bob, 0); line(38, 29 + bob, 40, 28 + bob, 0); }
    // 帽子
    grp(() => {
      poly([[30, 11 + bob], [32, 3 + bob], [40, 3 + bob], [42, 11 + bob]], (x) => (x < 34 ? 0.75 : x < 39 ? 0.4 : 0.12));
      rect(30, 9 + bob, 13, 2, 1);
    });
    // 腕とシンバル
    for (const s of [-1, 1]) {
      const cx = 36 + s * (3 + open * 17);
      const hx = cx + s * 4;
      grp(() => {
        rod(36 + s * 10, 37 + bob, 36 + s * 17, 47, 4, 3.5, 0.05, 0.6);
        rod(36 + s * 17, 47, hx, 45, 3.2, 2.6, 0.05, 0.6);
      });
      grp(() => {
        ell(cx, 44, 4.6, 11, 0.5, 1.05);
        ell(cx, 44, 3.3, 8.5, 0.15);
        ell(cx, 44, 2.5, 7.5, 0.8, 1.1);
        ell(cx, 44, 1.8, 3, 0);
        ell(cx, 44, 1.1, 2.1, 1);
        line(cx - 2, 37, cx - 2, 40, 1, 2);
      });
      grp(() => { ell(hx, 45, 3.3, 3.3, 0.6, 1.1); });
    }
    if (t < 3) {
      sp(36, 30 - t, 4 + t * 2);
      sp(29 - t, 57, 4); sp(43 + t, 57, 4);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return cymbal_monkey_toy_mono;
},
function(){
const jumping_frog_toy_mono = (() => {
  // ぴょんぴょんカエル玩具 1bit 12fps 48コマ
  const S16 = 76, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const hs = [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 7, 10, 12, 13, 13, 12, 10, 7, 3, 0];
    const h = f < hs.length ? hs[f] : 0;
    const sq = f >= 6 && f <= 13 ? 1 : f >= 14 && f <= 18 ? 0.5 : 0;
    const land = f >= 19 && f <= 21 ? 1 : 0;
    // ポンプ
    grp(() => {
      ell(12, 52, 8 + sq * 1.5, 7 - sq * 3, 0.0, 0.7);
      rect(11, 44 + Math.round(sq * 3), 3, 2, 0.4);
      rod(17, 54, 20, 56, 2, 2, 0.3, 0.9);
      ell(9, 50 + sq * 1.5, 2.2, 1.4, 1);
    });
    if (sq >= 1) { line(3, 43, 6, 45, 0); line(12, 40, 12, 43, 0); line(21, 43, 18, 45, 0); }
    // 後ろ脚
    for (const s of [-1, 1]) {
      grp(() => {
        const hipX = 43 + s * 9, hipY = 43 - h;
        const kneeX = 43 + s * (19 - h * 0.45), kneeY = 46 - h * 0.4;
        const footX = 43 + s * (15 + h * 0.1), footY = 57 - h * 0.15;
        rod(hipX, hipY, kneeX, kneeY, 5.5, 3.5, 0.1, 0.85);
        rod(kneeX, kneeY, footX, footY, 3, 2.4, 0.1, 0.75);
        ell(footX + s * 2, footY + 1, 5, 2.5, 0.5, 0.95);
        for (let k = -1; k <= 1; k++) ell(footX + s * 3 + k * 3, footY + 2, 1.6, 1.4, 0.9);
      });
    }
    const y = 38 - h + land;
    grp(() => {
      ell(43, y, 15 + land, 12 - land, 0.12, 0.8);
      ell(36, y - 10, 7, 7, 0.2, 0.85);
      ell(50, y - 10, 7, 7, 0.2, 0.85);
    });
    ell(43, y + 5, 10, 7, 0.9, 1.1);
    for (const ex of [36, 50]) {
      grp(() => { ell(ex, y - 10, 4.6, 4.6, 1); });
      ell(ex + (ex < 43 ? 0.6 : -0.6), y - 10 - (h > 6 ? 1 : 0), 2.6, 3, 0);
      rect(ex - 1, y - 12, 1.4, 1.4, 1);
    }
    ell(41, y - 4, 0.6, 0.6, 0); ell(45, y - 4, 0.6, 0.6, 0);
    line(36, y - 2, 39, y, 0); line(39, y, 47, y, 0); line(47, y, 50, y - 2, 0);
    if (h > 5) { ell(43.5, y + 2, 2.8, 2, 0.2); line(41, y + 0.5, 46, y + 0.5, 0); }
    ell(33, y - 1, 2.4, 1.6, 1); ell(53, y - 1, 2.4, 1.6, 1);
    // 管
    grp(() => {
      const p = [[18, 55], [25, 68], [34, 58], [39, y + 9]];
      let px = p[0][0], py = p[0][1];
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, m = 1 - t;
        const bx = m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0];
        const by = m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1];
        rod(px, py, bx, by, 1.6, 1.6, 0.75, 1.1);
        px = bx; py = by;
      }
    });
    // 前脚
    for (const s of [-1, 1]) {
      grp(() => {
        rod(43 + s * 7, y + 5, 43 + s * 6, y + 12, 3, 2.4, 0.15, 0.8);
        ell(43 + s * 7, y + 13, 3.6, 2, 0.75);
      });
    }
    if (h > 3) { line(27, 56, 27, 61, 0); line(59, 56, 59, 61, 0); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return jumping_frog_toy_mono;
},
function(){
const rubber_band_glider_mono = (() => {
  // ゴム動力飛行機 1bit 12fps 48コマ
  const S16 = 68, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const dy = Math.round(3 * Math.sin(f * TAU / 48));
    xf(-0.06 * Math.cos(f * TAU / 48), 34, 34, 0, dy);
    // 尾翼
    grp(() => {
      poly([[7, 33], [7, 18], [12, 17], [20, 33]], (x, y) => (y < 22 ? 1 : x < 11 ? 0.85 : 0.6));
    });
    // 脚と車輪
    grp(() => {
      rod(40, 36, 46, 49, 1, 1, 0.3);
      rod(50, 36, 46, 49, 1, 1, 0.3);
      rod(16, 36, 13, 45, 0.9, 0.9, 0.3);
    });
    grp(() => {
      ell(46, 50, 5, 5, 0.0, 0.4); ell(46, 50, 2.2, 2.2, 1);
      const a = f * TAU / 8;
      ell(46 + Math.cos(a) * 3.3, 50 + Math.sin(a) * 3.3, 1, 1, 1);
      ell(13, 46, 2.8, 2.8, 0.0, 0.5); ell(13, 46, 0.9, 0.9, 1);
    });
    // 胴の木
    grp(() => { rod(6, 34, 55, 34, 2.2, 2.2, 0.15, 0.85); });
    // ゴム
    for (let x = 11; x <= 52; x += 0.5) {
      const w = Math.sin((x + f * 1.5) * Math.PI / 4) * 1.3;
      rect(x, 40 + w, 0.7, 0.7, 0);
      rect(x, 40 - w, 0.7, 0.7, 0);
    }
    grp(() => { rect(10, 36, 2, 5, 0.6); }); grp(() => { rect(52, 36, 2, 5, 0.6); });
    // 水平尾翼
    grp(() => { poly([[3, 35], [15, 31], [23, 33], [11, 38]], (x, y) => (y < 34 ? 1 : 0.75)); });
    // 主翼
    grp(() => { rod(28, 34, 28, 24, 1, 1, 0.5); rod(42, 34, 43, 22, 1, 1, 0.5); });
    grp(() => {
      poly([[16, 21], [49, 13], [59, 20], [56, 23], [27, 30], [19, 28]], (x, y) => {
        const s = y + (x - 16) * 0.23;
        return s < 23 ? 1 : s < 29 ? 0.82 : 0.55;
      });
      line(25, 20, 33, 29, 0, 1); line(34, 18, 41, 27, 0, 1); line(43, 16, 50, 24, 0, 1);
      line(19, 28, 27, 30, 0, 2); line(27, 30, 56, 23, 0, 2);
    });
    // プロペラ
    const ph = Math.abs(Math.cos((f % 8) * Math.PI / 8));
    grp(() => {
      const len = 4 + ph * 11;
      ell(58, 34 - len / 2 - 1, 2 + (1 - ph) * 1.2, len / 2 + 1, 0.05, 0.7);
      ell(58, 34 + len / 2 + 1, 2 + (1 - ph) * 1.2, len / 2 + 1, 0.0, 0.5);
    });
    grp(() => { ell(57, 34, 3, 3, 0.4, 1.1); });
    xf();
    for (let i = 0; i < 3; i++) {
      const x = 16 - ((f + i * 5) % 12);
      const y = 48 + i * 5 + dy;
      line(x, y, x + 5, y, 0, 1);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return rubber_band_glider_mono;
}
]);
