window.pixelBatch("4261-mono",[
function(){
const yerba_mate_mono = (() => {
  // マテ茶 1bit 12fps 48コマ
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

const gourd = layer(() => {
    L(36, 30, 49, 9, 2.2, 2.2, 0.65, 2);
    L(49, 9, 58, 8, 2.2, 2.6, 0.65, 2);
    ink(36, 28, 48, 9.5, 1, 2); ink(49.5, 8.2, 56, 7.2, 1, 2);
    fill(10, 20, 52, 62, (x, y) => ((x - 31) / 21) ** 2 + ((y - 46) / 16) ** 2 <= 1 ||
      ((x - 31) / 14) ** 2 + ((y - 29) / 9) ** 2 <= 1 ||
      (y >= 28 && y <= 40 && Math.abs(x - 31) <= 13 + (y - 28) / 6), (x, y) => {
      const base = ball(31, 43, 23, 21, 0.02, 0.8)(x, y);
      return base;
    }, 3);
    // 革の帯と縫い目
    fill(9, 36, 53, 56, (x, y) => {
      const nx = (x - 31) / 21;
      return Math.abs(nx) <= 0.98 && Math.abs(y - 44 - 4 * Math.sqrt(1 - nx * nx)) <= 3.4;
    }, (x, y) => {
      const nx = (x - 31) / 21, d = Math.abs(y - 44 - 4 * Math.sqrt(1 - nx * nx));
      if (d > 1.7) return Math.round(x) % 4 < 2 ? 1 : 0;
      return cyl(10, 42, 0.05, 0.55)(x);
    }, 2);
    P([[31,44],[35.5,48.5],[31,53],[26.5,48.5]], (x, y) => (y < 48 ? 1 : 0.6), 2);
    for (let y = 34; y < 41; y += 3) ink(31, y, 31, y + 1.2, 1, 2);
    for (let y = 55; y < 60; y += 3) ink(31, y, 31, y + 1.2, 1, 2);
    R(21, 59, 21, 3.4, cyl(21, 20, 0.2, 1), 2);
    // 金属の口縁
    E(31, 25, 16.2, 6.2, 0.55, 2);
    E(31, 24, 15, 4.8, 0.95, 1);
    E(31, 25, 12.5, 3.8, 0.05, 1);
    // 刻んだ茶葉
    E(31, 24, 12, 4, (x, y) => ((Math.round(x * 2) * 7 + Math.round(y * 2) * 13) % 11 < 3 ? 0.9 : 0.35), 2);
    [[21,23],[25,21],[29,24],[33,20],[37,23],[41,24],[27,26],[34,26],[31,22],[23,25],[39,21]].forEach(([x, y], i) => {
      ink(x - 0.6, y, x + 1, y - 1, i % 2 ? 1 : 0, 2);
    });
    L(36, 26, 40, 18, 2.2, 2.2, 0.65, 2);
    ink(35.5, 25, 39, 18, 1, 2);
  });
  function scene(f) {
    put(gourd);
    const t = f % 24;
    if (t < 14) {
      const u = t / 13;
      spark(36 + 13 * u, Math.max(25 - 16 * u, 9), t % 4 < 2 ? 5 : 3);
    }
    steam(20, 17, 13, f);
    steam(29, 16, 12, f + 20);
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
return yerba_mate_mono;
},
function(){
const chicha_morada_mono = (() => {
  // チチャ・モラーダ 1bit 12fps 48コマ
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

const pitcher = layer(() => {
    path([[51, 17], [61, 22], [60, 40], [52, 46]], 0, 12);
    path([[51, 17], [61, 22], [60, 40], [52, 46]], 0.9, 6);
    P([[20,10],[27,13],[53,13],[52,20],[56,34],[57,50],[53,61],[31,61],[27,50],[28,34],[31,21]], cyl(27, 30, 0.78, 1.05), 3);
  });
  function scene(f, ph) {
    put(pitcher);
    const bob = Math.sin(ph * 2);
    const surf = x => 23 + Math.sin(x * 0.4 + ph * 4) * 1.1;
    const jar = [[32,21],[51,21],[54,34],[55,50],[51,58],[33,58],[29,50],[30,34]];
    P(jar.map(p => p.slice()), (x, y) => (y < surf(x) ? null : y < surf(x) + 2 ? 0.75 : cyl(29, 26, 0.02, 0.36)(x)), 1);
    const cube = (x, y, r) => {
      P([[x-4,y-2+r],[x+1,y-4],[x+5,y-r],[x+4,y+4-r],[x-2,y+5],[x-4-r,y+3]], (lx, ly) => (ly < y - 1 ? 1 : lx > x + 2 ? 0.55 : 0.85), 2);
      ink(x - 2, y + 0.5, x + 2, y - 0.5, 1, 2);
    };
    cube(37, 28 + bob, 1);
    cube(48, 29 - bob, 0);
    cube(43, 37 + bob, 2);
    for (const [x, y, t] of [[35, 45, 0.9], [49, 43, 0.5], [41, 52, 0.7], [49, 53, 0.95]]) {
      const yy = y + Math.sin(ph * 2 + x) * 0.8;
      R(x - 3.2, yy - 3.2, 6.4, 6.4, (lx, ly) => (lx + ly < x + yy - 2.5 ? 1 : lx > x + 1.5 || ly > yy + 1.5 ? t - 0.4 : t), 2);
    }
    ink(32, 27, 31.3, 44, 0.9, 1); ink(33.5, 27, 33, 36, 1, 2);
    L(20, 10, 28, 13, 1.3, 1.3, 1, 1);
    ink(28, 13, 52, 13, 0, 2);
    // 受けのグラス
    P([[6,40],[28,40],[25,62],[9,62]], cyl(6, 22, 0.8, 1.05), 3);
    const lv = 49 + Math.sin(ph * 6) * 0.6;
    fill(8, lv - 1, 27, 59.5, (x, y) => {
      const e = (y - 40) * 0.13;
      return x >= 8.5 + e && x <= 25.5 - e && y >= lv + Math.sin(x * 0.8 + ph * 8) * 0.8 && y <= 59.5;
    }, (x, y) => (y < lv + 1.6 ? 0.8 : cyl(8, 18, 0.02, 0.36)(x)), 1);
    ink(11, 43, 12.3, 56, 1, 2);
    E(17, 40.5, 11, 1.8, 0.9, 2);
    // 注がれる流れ
    let px = 21, py = 11;
    const flow = [[px, py]];
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      flow.push([22 - 7 * Math.sin(u * Math.PI / 2) + Math.sin(k * 0.9 - ph * 8) * 0.5, 11 + u * u * 20 + u * (lv - 31)]);
    }
    path(flow, 0, 11);
    path(flow, 0.25, 7);
    for (let k = 1; k < 12; k++) if ((k - f + 48) % 4 < 2) ink(flow[k][0] - 0.6, flow[k][1], flow[k + 1][0] - 0.6, flow[k + 1][1], 1, 2);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 4) % 12, s = i === 1 ? -1 : 1;
      bit(17 + s * (2 + t * 0.5) + (i === 2 ? 2 : 0), lv - 3 - Math.sin(t * Math.PI / 12) * 4, 2);
    }
    if (f % 24 < 8) spark(51, 18, 5);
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
return chicha_morada_mono;
},
function(){
const eggnog_cup_mono = (() => {
  // エッグノッグ 1bit 12fps 48コマ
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

const mug = layer(() => {
    path([[47, 33], [57, 35], [58, 46], [47, 53]], 0, 15);
    path([[47, 33], [57, 35], [58, 46], [47, 53]], 0.35, 9);
    ink(49, 32, 56.5, 33.5, 1, 2);
    P([[10,29],[50,29],[49,53],[44,60],[16,60],[11,53]], cyl(10, 40, 0.05, 0.55), 3);
    R(11, 39.5, 38.5, 11.5, cyl(10, 40, 0.3, 0.92), 2);
    ink(12, 37.5, 48.5, 37.5, 1, 3);
    ink(12, 53, 48.5, 53, 1, 3);
    for (let x = 15; x <= 45; x += 10) {
      for (const [dx, dy] of [[0, 3.6], [3, 0], [2.3, 2.3], [2.3, -2.3]]) {
        ink(x - dx, 45.2 - dy, x + dx, 45.2 + dy, 0, 5);
      }
      for (const [dx, dy] of [[0, 3.6], [3, 0], [2.3, 2.3], [2.3, -2.3]]) {
        ink(x - dx, 45.2 - dy, x + dx, 45.2 + dy, 1, 2);
      }
      dot(x, 45.2, 0, 3);
    }
    for (let x = 14; x <= 46; x += 4) dot(x, 56, 1, 2);
    E(30, 29, 21.2, 5.6, 1, 2);
    E(30, 29, 18.5, 4, 0.6, 2);
  });
  function scene(f, ph) {
    put(mug);
    const puff = Math.sin(ph * 2);
    // 肉桂の棒
    L(36, 27, 50, 8, 3, 3, 0.35, 3);
    ink(35, 24.5, 48, 7.5, 0.95, 2);
    ink(38.5, 27.5, 51, 10.5, 0, 2);
    E(50, 8, 3, 3, 0.75, 2);
    dot(50, 8, 0, 3);
    // 泡
    const foam = (x, y, rx, ry) => E(x, y, rx, ry, ball(x, y, rx, ry, 0.62, 1.15), 2);
    foam(20, 27, 7 + puff * 0.8, 4.5 + puff);
    foam(39, 27, 7 - puff * 0.8, 4.5 - puff * 0.8);
    foam(29, 24 - puff, 9 - puff * 0.6, 6.5 + puff * 0.8);
    foam(24, 29, 6, 3);
    foam(35, 29, 6, 3);
    for (const [x, y] of [[22,25],[26,22],[30,20],[33,24],[28,26],[19,28],[38,27],[31,28]]) dot(x, y - puff * 0.7, 0, x % 3 ? 2 : 3);
    const t = f % 16;
    if (t < 10) bit(15 + (f < 24 ? 0 : 29), 21 - t * 0.6, 2);
    steam(17, 18, 12, f);
    steam(29, 14, 9, f + 18);
    steam(41, 19, 9, f + 34);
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
return eggnog_cup_mono;
},
function(){
const treasure_ship_mono = (() => {
  // 七福の宝船 1bit 12fps 48コマ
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
    const bob = 1.5 * Math.sin(ph * 2);
    const billow = 2.5 + 1.8 * Math.sin(ph * 4);
    xf(0.05 * Math.sin(ph * 2 + 1.2), 34, 48, 0, bob);
    // 帆柱と帆
    R(32.8, 7, 3.4, 36, cyl(33, 3, 0.15, 0.7), 2);
    fill(15, 10, 58, 34, (x, y) => {
      const push = Math.sin((y - 10) / 24 * Math.PI) * billow;
      return y >= 10 && y <= 34 && x >= 18 + push * 0.6 && x <= 51 + push;
    }, (x, y) => {
      if (Math.round(y * 2) % 11 === 0) return 0.1;
      const push = Math.sin((y - 10) / 24 * Math.PI) * billow;
      const u = (x - 18 - push * 0.6) / (33 + push * 0.4);
      return u < 0.12 ? 0.6 : u < 0.62 ? 0.95 : u < 0.85 ? 0.78 : 0.55;
    }, 3);
    E(35 + billow * 0.8, 22, 6.4, 6.4, ball(35 + billow * 0.8, 22, 6.4, 6.4, 0, 0.6), 3);
    R(16, 8, 37, 3.2, 0.3, 2);
    P([[36,3.5],[46+billow,5],[36,8]], 0.15, 2);
    // 米俵
    for (const [x, y] of [[18, 40], [29, 41], [23, 35]]) {
      E(x, y, 6.6, 4.7, ball(x, y, 6.6, 4.7, 0.3, 1), 2);
      for (const d of [-2.5, 3]) ink(x + d, y - 3.6, x + d, y + 3.6, 0, 2);
      E(x - 6, y, 1.8, 3.6, 0.35, 2);
    }
    // 珊瑚
    for (const s of [[49,44,50,31,1.8,1.3],[50,38,57,33,1.4,1],[50,35,45,30,1.3,0.9],[54,36,54,29,1.1,0.9]]) L(s[0], s[1], s[2], s[3], s[4], s[5], 0.45, 2);
    // 小判
    for (const [x, y] of [[38, 37], [44, 41], [33, 42]]) {
      E(x, y, 4, 5.2, ball(x, y, 4, 5.2, 0.55, 1.1), 2);
      ink(x - 2, y - 1.5, x + 2, y - 1.5, 0, 2);
      ink(x - 2, y + 2, x + 2, y + 2, 0, 2);
    }
    // 船体
    P([[7,39],[12,43],[55,43],[61,37],[57,51],[50,57],[18,57],[10,50]], (x, y) => {
      if (y < 45.5) return 0.85;
      if (Math.round(y) % 4 === 0) return 0.02;
      return y > 53 ? 0.15 : 0.45;
    }, 3);
    ink(10, 46.2, 57, 46.2, 1, 3);
    for (let x = 16; x <= 52; x += 9) E(x, 51, 2, 2, 1, 2);
    xf();
    // 波
    fill(7, 49, 61, 61.5, (x, y) => y >= 54.5 + 2 * Math.sin(x * 0.35 + ph * 4) && (y <= 60 || (x >= 11 && x <= 57)), (x, y) => {
      const d = y - 54.5 - 2 * Math.sin(x * 0.35 + ph * 4);
      if (d < 1.5) return 1;
      return Math.sin(x * 0.35 + ph * 4 + 2 + y * 0.3) > 0.7 ? 0.8 : 0.3;
    }, 2);
    const spots = [[18, 33], [38, 36], [57, 32], [29, 39], [44, 40], [22, 14]];
    const k = Math.floor(f / 8), u = f % 8;
    if (u < 6) spark(spots[k][0], spots[k][1] + bob, u > 1 && u < 4 ? 6 : 3);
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
return treasure_ship_mono;
},
function(){
const ship_in_bottle_mono = (() => {
  // ボトルシップ 1bit 12fps 48コマ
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

const base = layer(() => {
    P([[10,56],[54,56],[57,62],[7,62]], (x, y) => (y < 58 ? 0.85 : y > 60 ? 0.2 : 0.5), 2);
    for (const x of [17, 43]) P([[x-4,48],[x+4,56],[x-6,56]], 0.3, 2);
    P([[13,49],[19,54],[24,55],[24,57],[13,57]], 0.55, 2);
    P([[49,49],[43,54],[38,55],[38,57],[49,57]], 0.55, 2);
    // 瓶
    fill(5, 15, 57, 54, (x, y) => ((x - 16) / 11) ** 2 + ((y - 34) / 19) ** 2 <= 1 ||
      (x >= 16 && x <= 44 && y >= 15 && y <= 53) ||
      ((x - 43) / 8) ** 2 + ((y - 34) / 19) ** 2 <= 1 ||
      (x >= 44 && x <= 52 && Math.abs(y - 34) <= 17 - (x - 44) * 1.35) ||
      (x >= 52 && x <= 57 && y >= 28 && y <= 41), (x, y) => (y < 18 || x < 8 ? 0.8 : 1), 3);
  });
  function scene(f, ph) {
    put(base);
    const rock = Math.sin(ph * 2);
    const sea = x => 42 + 1.6 * Math.sin(x * 0.45 - ph * 4) + rock * (x - 30) * 0.06;
    const inBottle = x => !(x < 16 && ((x - 16) / 9) ** 2 > 0.95);
    fill(7, 38, 49, 52, (x, y) => y >= sea(x) && y <= 52 && inBottle(x) &&
      !(x < 16 && ((x - 16) / 9) ** 2 + ((y - 34) / 17.5) ** 2 > 1) &&
      !(x > 43 && ((x - 43) / 6.5) ** 2 + ((y - 34) / 17.5) ** 2 > 1), (x, y) => {
      const d = y - sea(x);
      return d < 1.3 ? 1 : d < 3.5 ? 0.6 : y > 49 ? 0.1 : 0.32;
    }, 1);
    // 帆船
    const sy = sea(28) - 42;
    xf(0.13 * Math.sin(ph * 2 + 0.8), 28, 42, 0, sy);
    R(22, 19, 2.2, 20, 0.15, 1);
    R(34, 22, 2.2, 17, 0.15, 1);
    const sail = x0 => x => (x < x0 ? 1 : 0.65);
    P([[15,23],[29,23],[31,29],[29,30],[15,30],[17,27]], sail(25), 2);
    P([[14,32],[30,32],[32,37],[14,37],[16,35]], sail(25), 2);
    P([[30,25],[40,25],[42,31],[40,32],[30,32]], sail(37), 2);
    P([[38,33],[46,38],[37,38]], 0.9, 2);
    P([[23,16.5],[31,18],[23,21]], 0.1, 1);
    P([[13,38],[45,39],[40,45.5],[18,45.5]], (x, y) => (y < 41 ? 0.55 : 0.12), 3);
    for (let x = 20; x <= 38; x += 4.5) dot(x, 41.8, 1, 2);
    xf();
    fill(11, 43, 47, 50, (x, y) => y >= sea(x) + 2.5 && y <= 50, (x, y) => (y < sea(x) + 3.6 ? 1 : y > 49 ? 0.1 : 0.32), 0);
    // 瓶の光沢
    const gx = 3 * Math.sin(ph);
    ink(16 + gx, 17.8, 30 + gx, 17.8, 0, 1); ink(33 + gx, 17.8, 35 + gx, 17.8, 0, 1);
    ink(9, 27 + gx, 9, 37 + gx, 0, 2); ink(10.5, 24 + gx, 12.5, 21 + gx, 0, 2);
    ink(22 - gx, 50.5, 36 - gx, 50.5, 1, 2);
    ink(46, 21, 49.5, 30 + gx, 0, 1);
    // 口とコルク
    R(54.5, 26, 3.5, 17, cyl(54, 4, 0.5, 1), 2);
    R(58, 29, 5, 11, (x, y) => ((Math.round(x * 2) + Math.round(y * 3)) % 7 === 0 ? 0.1 : 0.55), 2);
    if (f % 24 < 6) spark(13 + (f < 24 ? 0 : 32), 21, f % 24 > 1 && f % 24 < 5 ? 5 : 3);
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
return ship_in_bottle_mono;
},
function(){
const shisa_statue_mono = (() => {
  // シーサー 1bit 12fps 48コマ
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

const seat = layer(() => {
    R(9, 54, 50, 8.5, (x, y) => (y < 56.5 ? 1 : x > 56 ? 0.3 : 0.68), 3);
    for (let x = 14; x < 56; x += 7) R(x, 58, 3.5, 2.4, 0.1, 0);
  });
  function scene(f, ph) {
    put(seat);
    const tw = Math.sin(ph * 2);
    L(50, 49, 57, 42, 3, 3.5, 0.35, 2);
    E(56 + tw, 38, 5.2, 6.2, ball(56 + tw, 38, 5.2, 6.2, 0.15, 0.8), 2);
    E(56 + tw, 37, 2.2, 2.4, 0.2, 2);
    E(34, 45, 17, 11, ball(34, 45, 17, 11, 0.05, 0.6), 3);
    for (const x of [21, 47]) {
      L(x, 43, x, 51, 4.6, 4.6, cyl(x - 5, 10, 0.2, 0.75), 2);
      E(x, 52, 6.6, 3.9, ball(x, 52, 6.6, 3.9, 0.2, 0.9), 3);
      for (const k of [-1, 1]) ink(x + k * 2, 52, x + k * 2, 55, 0, 2);
    }
    // 渦巻くたてがみ
    for (const [x, y, r, s] of [[16,17,6,1],[52,17,6,-1],[13,27,6,1],[55,27,6,-1],[15,37,6,1],[53,37,6,-1],[23,11,6,1],[45,11,6,-1],[34,10,6.5,1]]) {
      E(x, y, r, r, ball(x, y, r, r, 0.12, 0.72), 2);
      const p = [[x, y]];
      for (let k = 1; k <= 11; k++) {
        const an = s * k * 0.62 + 1.6, rr = k * r * 0.064;
        p.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]);
      }
      path(p, 0, 2);
    }
    for (const [x, s] of [[20, -1], [48, 1]]) {
      P([[x-4,16],[x+s*4,5.5],[x+4,16]], 0.55, 2);
      P([[x-1.5,15],[x+s*2,10],[x+1.5,15]], 0.05, 0);
    }
    // 顔と口
    const open = 3.5 + 3.5 * Math.max(-0.7, Math.sin(ph * 4));
    E(34, 26, 18, 15, ball(34, 24, 20, 17, 0.45, 1), 3);
    P([[20,32],[48,32],[46,35+open],[40,38+open],[28,38+open],[22,35+open]], 0, 2);
    E(34, 36 + open, 7, 2.6, 0.45, 0);
    for (let x = 25; x <= 43; x += 4.5) R(x - 1.5, 32.5, 3, 2.6, 1, 1);
    for (const x of [22, 45.5]) P([[x-1.6,32.5],[x+2,32.5],[x+0.3,37.5]], 1, 1);
    P([[21,35+open],[27,39+open],[41,39+open],[47,35+open],[44,43+open],[34,45.5+open],[24,43+open]], (x, y) => (y < 41 + open ? 0.65 : 0.4), 3);
    for (let x = 29; x <= 39; x += 4.5) R(x - 1.4, 36.6 + open, 2.8, 2.6, 1, 1);
    for (const x of [24, 43.5]) P([[x-1.6,39+open],[x+2,39+open],[x+0.3,33.8+open]], 1, 1);
    E(29, 30, 5.6, 3.6, ball(29, 30, 5.6, 3.6, 0.6, 1.1), 2);
    E(39, 30, 5.6, 3.6, ball(39, 30, 5.6, 3.6, 0.6, 1.1), 2);
    E(34, 26.8, 5.2, 3.8, ball(34, 26.8, 5.2, 3.8, 0.1, 0.8), 2);
    dot(31.8, 28, 0, 3); dot(36.2, 28, 0, 3); dot(32.5, 25, 1, 3);
    // 目と眉
    const glow = f % 24 >= 16 && f % 24 < 22;
    for (const [x, s] of [[25, -1], [43, 1]]) {
      E(x, 21, 5.2, 4.6, 1, 2);
      E(x, 21.5, 3, 3.1, glow ? 0.6 : 0.3, 2);
      R(x - 0.9, 19.8, 1.8, 3.8, 0, 0);
      dot(x - 1.2, 20, 1, 2);
      L(x - s * 6, 17.2, x + s * 5, 14, 2, 1.5, 0.12, 1);
      ink(x - s * 4, 16, x + s * 3, 14, 1, 1);
      if (glow) spark(x + s * 3, 19.5, f % 24 > 17 && f % 24 < 21 ? 7 : 4);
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
return shisa_statue_mono;
},
function(){
const turkish_mosaic_lamp_mono = (() => {
  // モザイクランプ 1bit 12fps 48コマ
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

const seeds = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) {
    seeds.push([12 + i * 6.4 + (j % 2) * 3.2 + Math.sin(i * 3 + j * 5) * 1.2, 11 + j * 6 + Math.cos(i * 7 + j * 2) * 1.2, (i * 3 + j * 5) % 4, (i + j * 2) % 3]);
  }
  // 硝子片の割り付けは初回に一度だけ計算する
  const tile = new Int16Array(NN).fill(-2);
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) {
    const lx = (X - O) / K, ly = (Y - O) / K, d = ((lx - 34) / 21) ** 2 + ((ly - 29) / 19) ** 2;
    if (d > 1) continue;
    const k = 0.82 + 0.3 * d, sx = 34 + (lx - 34) * k, sy = 29 + (ly - 29) * k;
    let d1 = 1e9, d2 = 1e9, s = 0;
    for (let n = 0; n < seeds.length; n++) {
      const v = Math.hypot(sx - seeds[n][0], sy - seeds[n][1]);
      if (v < d1) { d2 = d1; d1 = v; s = n; } else if (v < d2) d2 = v;
    }
    tile[Y * S + X] = d2 - d1 < 0.95 ? -1 : s;
  }
  const foot = layer(() => {
    P([[29,45],[39,45],[37,51],[42,55],[50,58],[50,62],[18,62],[18,58],[26,55],[31,51]], cyl(18, 32, 0.15, 1), 3);
    ink(19, 58.8, 49, 58.8, 0, 2);
    E(34, 51, 6.2, 2.4, cyl(28, 12, 0.3, 1), 2);
    for (let x = 22; x <= 46; x += 4) dot(x, 60.6, 0, 2);
  });
  function scene(f, ph) {
    put(foot);
    const active = Math.floor(f / 6) % 3;
    const flick = Math.sin(ph * 6) * 1.6 + Math.sin(ph * 10);
    E(34, 29, 21, 19, (x, y, X, Y) => {
      const n = tile[Y * S + X];
      if (n < 0) return n === -1 ? 0 : 0.2;
      const s = seeds[n];
      let t = [0.22, 0.55, 0.38, 0.72][s[2]];
      if (Math.hypot(x - 34, y - 32) < 9 + flick) t += 0.18;
      if (s[3] === active) t += 0.34;
      if (((x - 34) / 21) ** 2 + ((y - 29) / 19) ** 2 > 0.74) t -= 0.16;
      return t;
    }, 3);
    ink(20, 20, 24, 15, 1, 3); dot(19, 23.5, 1, 3);
    // 上下の金具
    E(34, 47, 10.2, 3, cyl(24, 20, 0.2, 1), 2);
    E(34, 11, 11.2, 3.8, cyl(23, 22, 0.2, 1), 2);
    P([[28,10],[31,5.8],[37,5.8],[40,10]], cyl(28, 12, 0.2, 1), 2);
    E(34, 5.6, 2.4, 2.2, 0.85, 2);
    for (let x = 27; x <= 41; x += 3.4) dot(x, 12, 0, 2);
    // 漏れる光
    for (let k = 0; k < 8; k++) {
      const an = k * Math.PI / 4 + 0.39;
      const on = (k + Math.floor(f / 6)) % 4;
      const r = 25.5 + (f % 6 < 3 ? 0 : 1);
      const x = 34 + Math.cos(an) * r * 1.08, y = 29 + Math.sin(an) * r * 0.92;
      if (on === 0) spark(x, y, 5);
      else if (on === 1) spark(x, y, 2);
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
return turkish_mosaic_lamp_mono;
},
function(){
const canopy_bed_mono = (() => {
  // 天蓋付きベッド 1bit 12fps 48コマ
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

const bed = layer(() => {
    R(12, 14, 44, 27, x => [0.06, 0.2, 0.3, 0.2][Math.floor((x + 40) / 3) % 4], 2);
    P([[14,40],[14,31],[22,26],[34,23],[46,26],[54,31],[54,40]], (x, y) => (y < 28 ? 0.8 : 0.55), 3);
    E(34, 31, 6.2, 4.2, ball(34, 31, 6.2, 4.2, 0.3, 1), 2);
    R(10, 37, 48, 14, 0.9, 2);
    for (const x of [24, 44]) E(x, 37, 10.2, 5.2, ball(x, 36, 11, 6, 0.6, 1.2), 3);
    fill(8, 43, 60, 55, (x, y) => y >= 44 + Math.sin(x * 0.3) * 1.2 && y <= 55, (x, y) => {
      const top = 44 + Math.sin(x * 0.3) * 1.2;
      if (y < top + 3) return 1;
      if (y > 52) return 0.15;
      const u = (Math.round(x + y) % 8 + 8) % 8, v = (Math.round(x - y) % 8 + 8) % 8;
      return u === 0 || v === 0 ? 0.95 : 0.35;
    }, 2);
    R(8, 54, 52, 5.4, (x, y) => (y < 55.6 ? 0.85 : 0.3), 2);
    // 柱
    for (const x of [10, 58]) {
      R(x - 2.2, 9, 5, 50, cyl(x - 2, 5, 0.15, 1), 2);
      for (const y of [18, 34, 46, 55]) E(x, y, 3.8, 2.1, ball(x, y, 3.8, 2.1, 0.3, 1), 2);
      E(x, 59, 3.6, 2.2, 0.3, 2);
      E(x, 7, 3.2, 3.2, ball(x, 7, 3.2, 3.2, 0.2, 1.1), 2);
    }
  });
  function scene(f, ph) {
    put(bed);
    const sw = Math.sin(ph * 2);
    // 束ねた幕と房
    for (const [x, s] of [[13, 1], [55, -1]]) {
      const hem = sw * 1.8 * s;
      P([[x-s*3,14],[x+s*11,14],[x+s*5,25],[x+s,33],[x+s*5+hem,49],[x+s+hem,47],[x-s*2+hem,50],[x-s*3,33]], (lx, ly) => {
        const k = Math.floor(lx * s + ly * 0.25 * (ly < 33 ? 1 : -1) + 90) % 5;
        return [0.45, 0.72, 0.45, 0.2, 0.2][k];
      }, 3);
      R(x - 3.2, 31.8, 7.4, 3.6, (lx, ly) => (ly < 33.6 ? 1 : 0.5), 2);
      const t = 2 * Math.sin(ph * 3 + s);
      ink(x + s * 2, 35, x + s * 2 + t, 41, 1, 3);
      P([[x+s*2+t-1.4,40],[x+s*2+t+1.4,40],[x+s*2+t+2.6,46.5],[x+s*2+t-2.6,46.5]], lx => (Math.round(lx * 2) % 3 === 0 ? 0.1 : 1), 2);
    }
    // 天蓋
    P([[8,14],[14,8],[34,4.8],[54,8],[60,14]], (x, y) => (y < 9 ? 0.6 : 0.28), 3);
    ink(20, 9, 34, 7, 1, 1);
    const bottom = x => {
      const k = (x - 7) / 9;
      return 16 + 4.5 * Math.sin((k - Math.floor(k)) * Math.PI) + 0.6 * Math.sin(ph * 2 + Math.floor(k));
    };
    fill(7, 13, 61, 23, (x, y) => y >= 13 && y <= bottom(x), (x, y) => {
      if (y > bottom(x) - 1.6) return 1;
      if (y < 14.8) return 0.9;
      const u = ((x - 7) / 9) % 1;
      return u < 0.35 ? 0.55 : u > 0.75 ? 0.1 : 0.3;
    }, 2);
    for (let k = 1; k < 6; k++) {
      const x = 7 + k * 9, t = Math.sin(ph * 3 + k);
      ink(x, 17, x + t, 20, 0, 3);
      E(x + t, 21.3, 1.8, 2.2, 0.85, 2);
    }
    E(34, 6, 2.8, 2.6, ball(34, 6, 2.8, 2.6, 0.3, 1.1), 2);
    const t = f % 48, n = Math.floor(t / 16);
    if (t % 16 < 6) spark([34, 9.5, 58.5][n], n ? 6 : 5, 5);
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
return canopy_bed_mono;
},
function(){
const apothecary_chest_mono = (() => {
  // 百味箪笥 1bit 12fps 48コマ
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

function drawer(x, y, tone) {
    R(x, y, 9.2, 8.4, (lx, ly) => (ly < y + 1.4 || lx < x + 1.2 ? 1 : (ly > y + 7 ? tone - 0.25 : tone)), 2);
    R(x + 2.7, y + 1.3, 3.8, 2.6, 1, 1);
    ink(x + 3.2, y + 5.6, x + 6, y + 5.6, 0, 3);
    dot(x + 4.6, y + 6.8, 1, 2);
  }
  const chest = layer(() => {
    for (const x of [11, 50]) P([[x,54],[x+7,54],[x+(x<34?3:6),62.5],[x+(x<34?1:4),62.5]], 0.2, 2);
    R(8, 10, 52, 47, 0.3, 3);
    R(6, 5.5, 56, 5.5, (x, y) => (y < 8 ? 0.95 : 0.45), 3);
    R(7, 55, 54, 3.4, (x, y) => (y < 56.4 ? 0.8 : 0.2), 2);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      R(9.2 + c * 10, 11.2 + r * 11, 10.8, 10, 0.08, 0);
      drawer(10 + c * 10, 12 + r * 11, 0.58);
    }
  });
  function scene(f) {
    put(chest);
    const order = [[1, 0], [3, 2], [0, 1], [4, 0], [2, 1], [1, 3], [4, 2], [2, 3]];
    const k = Math.floor(f / 6), u = f % 6, amt = [1, 3, 5, 5, 3, 1][u];
    const [c, r] = order[k], x = 10 + c * 10, y = 12 + r * 11;
    R(x, y, 9.2, 8.4, 0, 0);
    P([[x,y],[x+9,y],[x+10.2,y+amt+0.5],[x-1.2,y+amt+0.5]], 0.85, 2);
    if (amt > 2) {
      R(x + 1, y + 1, 7.2, amt - 0.6, 0.15, 0);
      for (let i = 0; i < 6; i++) dot(x + 1.5 + (i * 3) % 7, y + 1.4 + i % (amt - 1), 1, 2);
    }
    drawer(x, y + amt, 0.85);
    if (u === 2 || u === 3) spark(x + 8, y + amt, u === 2 ? 4 : 6);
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
return apothecary_chest_mono;
},
function(){
const pet_dog_bed_mono = (() => {
  // ペットベッド 1bit 12fps 48コマ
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
    const grow = 1.2 * Math.sin(ph * 2);
    // 奥のふちと底
    E(34, 36, 28 + grow * 0.6, 19 + grow, ball(34, 36, 29, 20, 0.2, 0.85), 3);
    E(34, 33, 22 + grow * 0.3, 12 + grow * 0.5, 0.06, 2);
    E(34, 35, 21, 10, 0.25, 0);
    E(34, 37, 19, 8, 0.45, 0);
    // 骨の枕
    L(26, 28, 42, 27.5, 4, 4, 0.9, 2);
    for (const [x, y] of [[24, 25], [23, 31], [44, 24.5], [45, 30.5]]) E(x, y, 4.3, 4.1, ball(x, y, 4.3, 4.1, 0.65, 1.2), 2);
    L(26.5, 27.6, 41.5, 27, 3, 3, 1, 0);
    // 毛布
    const d = Math.sin(ph * 2 - 0.7) * 1.5;
    P([[17,37-d],[25,34-d],[34,36-d*1.4],[44,33-d],[52,37-d],[55,48],[46,53],[38,51+d*0.5],[28,54],[14,47]], (x, y) => {
      const w = y + Math.sin(x * 0.25 + 1) * 2 + d * Math.sin(x * 0.2);
      if (y < 38.5 - d) return 1;
      const a = (Math.round(x) + 2) % 10 < 3, b = Math.round(w) % 8 < 3;
      return a && b ? 0.18 : a || b ? 0.55 : 0.88;
    }, 3);
    path([[19, 39 - d], [25, 36 - d], [34, 38 - d * 1.4], [44, 35 - d], [51, 39 - d]], 0, 2);
    // 手前のふち
    const outer = (x, y) => Math.hypot((x - 34) / (28 + grow * 0.6), (y - 39) / (19 + grow));
    const inner = (x, y) => Math.hypot((x - 34) / 22, (y - 37) / (11 - grow * 0.4));
    fill(4, 40, 64, 61, (x, y) => y >= 40 && outer(x, y) <= 1 && inner(x, y) >= 1, (x, y) => {
      const i = inner(x, y) - 1, t = i / (i + 1 - outer(x, y) + 0.001);
      if ((Math.round(x) + 100) % 9 === 0 && t > 0.2 && t < 0.8) return 0.15;
      if (t < 0.18) return 0.8;
      if (t < 0.5) return x < 42 ? 1 : 0.8;
      if (t < 0.72) return 0.72;
      return t < 0.87 ? 0.5 : 0.3;
    }, 3);
    // 肉球の飾り
    const y = 53 + grow * 0.5;
    E(34, y, 3.6, 2.8, 0.12, 1);
    for (const [dx, dy] of [[-4.2, -2], [-1.6, -4], [1.6, -4], [4.2, -2]]) E(34 + dx, y + dy, 1.4, 1.4, 0.12, 0);
    const t = f % 24;
    if (t < 8) spark(f < 24 ? 10 : 58, 16, t > 2 && t < 6 ? 6 : 3);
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
return pet_dog_bed_mono;
}
]);
