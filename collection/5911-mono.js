window.pixelBatch("5911-mono",[
function(){
const candle_snuffer_mono = (() => {
  // ろうそくの火消し鐘 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const down = ease(f, 8, 18) - ease(f, 24, 32);
    const gone = f >= 18 && f < 42;
    const brass = x0 => (x) => x < x0 - 3 ? 1 : x < x0 ? 0.72 : x < x0 + 4 ? 0.45 : 0.18;
    part(() => {
      ring(43, 55, 7.2, 6.2, 2.2, (x, y) => y < 54 ? 0.85 : 0.35);
      ell(25, 56, 18.3, 6.2, 0.1, 0.85);
      ell(25, 54.5, 13, 3.5, 0.4, 0.95);
      rect(19, 50, 12, 5, brass(25));
    });
    line(9, 57.5, 18, 59.5, 1, 1);
    part(() => {
      rect(19, 33, 12, 18, (x) => x < 21.5 ? 1 : x > 27 ? 0.55 : 0.88);
      ell(25, 33, 6.2, 2.5, 1);
      seg(21, 33, 21, 40, 1.4, 1.7, 1);
      seg(28, 34, 28, 37, 1.2, 1.5, 0.9);
    });
    ring(25, 33, 3.8, 1.4, 0.5, 0.2);
    line(25, 32.5, 25, 29.8, 0, 3);
    dot(25, 29, gone ? (f < 30 ? 0.6 : 0) : 1);
    if (!gone) {
      const grow_ = f >= 42 ? (f - 41) / 6 : 1;
      const w = Math.sin(f * Math.PI / 4) * 1.2;
      part(() => {
        const h = 11 * grow_;
        ell(25, 26, 4.2 * grow_, 4.6 * grow_, 0.55);
        poly([[21.3 + (1 - grow_) * 3, 26], [25 + w, 27 - h - 3], [28.7 - (1 - grow_) * 3, 26]], 0.55);
        ell(25, 27, 2.8 * grow_, 4.1 * grow_, 0.85);
        ell(25, 28, 1.5 * grow_, 2.5 * grow_, 1);
      });
      if (grow_ === 1) {
        const k = f % 12;
        over(() => {
          if (k < 6) { dot(15, 24, 1); dot(35, 22, 1); dot(25, 9, 1); } else { dot(16, 19, 1); dot(34, 27, 1); }
        });
      }
    }
    if (f >= 25 && f < 43) {
      const k = f - 25;
      const len = Math.min(24, 4 + k * 2.2);
      over(() => {
        for (let n = 0; n < len; n++) {
          const y = 27 - n - k * 0.3;
          const x = 25 - Math.sin(n / 3.4 - k / 4) * (n / 4.5) - n * 0.15;
          if (k > 12 && n % 4 < (k - 12) / 2) continue;
          const r = n > 6 ? 0.9 : 0.6;
          ell(x, y, r, r, n < 8 ? 0.7 : 1);
        }
      });
    }
    const bx = 47 - down * 22, by = 16 + down * 12;
    part(() => {
      seg(bx + 2, by - 6, bx + 17, by - 13, 1.5, 1.5, 0.45);
      line(bx + 3, by - 7.6, bx + 16, by - 13.6, 1);
      ell(bx + 18, by - 13.5, 3.1, 3.1, 0.1, 0.8);
    });
    part(() => {
      poly([[bx - 2, by - 8], [bx + 2, by - 8], [bx + 5, by - 4], [bx + 6, by + 2], [bx + 8, by + 5], [bx - 8, by + 5], [bx - 6, by + 2], [bx - 5, by - 4]], brass(bx));
      rect(bx - 8, by + 3.8, 17, 2, 0.6);
      line(bx - 8, by + 3.4, bx + 8, by + 3.4, 0, 1);
      line(bx - 4, by - 3, bx - 5, by + 1.5, 1);
      ell(bx, by - 8.5, 2.5, 2.1, 0.4, 1.1);
    });
    if (f >= 18 && f < 22) over(() => { const d = f - 17; dot(14 - d, 32, 1); dot(37 + d, 31, 1); dot(13, 27 - d, 1); });
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return candle_snuffer_mono;
},
function(){
const tractor_beam_mono = (() => {
  // 吸い上げる光線 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let cone = null; // the light cone never moves: draw once, then reuse
  function scene(f) {
    const half = y => 8 + (y - 15) * 0.47;
    if (cone) back.t.set(cone);
    else {
      under(() => {
        poly([[26, 15], [42, 15], [34 + half(60), 60], [34 - half(60), 60]], (x, y, X, Y) => {
          const u = Math.abs(x - 34) / half(y);
          if (u > 0.94) return 1;
          if (u > 0.86) return 0;
          const g = u < 0.35 ? 8 : 4;
          if (X % g === 0 && (Y + (X / g) * (g / 2)) % g === 0) return 1;
          if (X % g === 1 && (Y + ((X - 1) / g) * (g / 2)) % g === 0) return 0;
          return null;
        });
        ring(34, 59, 24.5, 5, 1.6, 0);
        ring(34, 59, 23.5, 4.3, 0.8, 1);
        ring(34, 59, 17, 2.8, 0.8, 0.8);
      });
      cone = back.t.slice();
    }
    const ringAt = front => {
      for (let n = 0; n < 3; n++) {
        const y = 57 - ((f * 1.0 + n * 16) % 48) * 0.82;
        const rx = half(y) - 1;
        part(() => ring(34, y, rx, 4.2, 1.7, (x, yy) => (yy >= y) === front ? (front ? 1 : 0.6) : null), 1);
      }
    };
    ringAt(false);
    const t = ((f + 20) % 48) / 48;
    const cy = 52 - t * 29, size = t > 0.85 ? 7 * (1 - (t - 0.85) * 3) : t < 0.1 ? 4 + t * 30 : 7;
    const cx = 34 + Math.sin(t * Math.PI * 4) * 2;
    part(() => {
      const a = t * Math.PI * 4;
      xf(Math.sin(a) * 0.3, cx, cy);
      const k = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      const l = Math.cos(k) * size, r = Math.sin(k) * size;
      const x0 = cx - (l + r), mid = x0 + 2 * l, x1 = cx + (l + r);
      poly([[x0, cy - size * 0.8], [mid, cy - size * 0.55], [mid, cy + size], [x0, cy + size * 0.75]], 0.68);
      poly([[mid, cy - size * 0.55], [x1, cy - size * 0.8], [x1, cy + size * 0.75], [mid, cy + size]], 0.34);
      poly([[x0, cy - size * 0.8], [cx, cy - size * 1.15], [x1, cy - size * 0.8], [mid, cy - size * 0.55]], 0.95);
      path([[x0, cy], [mid, cy + size * 0.2], [x1, cy]], 0, 3);
      line(mid, cy - size * 0.5, mid, cy + size, 0);
      path([[x0, cy - size * 0.8], [mid, cy - size * 0.55], [x1, cy - size * 0.8]], 0);
      xf();
    });
    ringAt(true);
    part(() => {
      ell(34, 9, 9.2, 6.2, 0.5, 1.25);
      ell(34, 13, 20.3, 5.2, 0.12, 0.9);
    });
    line(30, 6, 32, 4.5, 1);
    part(() => ell(34, 16.3, 9.2, 2.5, 0.9, 1.2));
    for (let k = 0; k < 5; k++) {
      const x = 19.8 + k * 7;
      ell(x, 12.6, 1.6, 1.6, 0);
      if ((Math.floor(f / 4) + k) % 3 === 0) ell(x, 12.6, 1, 1, 1);
    }
    for (let n = 0; n < 7; n++) {
      const y = 56 - ((f * 1.0 + n * 7) % 48) * 0.8;
      const x = 34 + Math.sin(n * 2.4) * (half(y) - 4);
      over(() => { line(x, y, x, y + 2.5, 1); });
    }
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tractor_beam_mono;
},
function(){
const fulgurite_mono = (() => {
  // 稲妻の化石フルグライト 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = (f % 24) / 18;
    const branches = [
      [[33, 56, 0], [30, 47, 0.14], [35, 39, 0.28], [31, 29, 0.45], [35, 20, 0.62], [32, 12, 0.8], [36, 6, 0.95]],
      [[35, 39, 0.28], [44, 34, 0.45], [47, 25, 0.62], [56, 20, 0.8], [58, 12, 0.95]],
      [[31, 29, 0.45], [22, 26, 0.62], [17, 17, 0.8], [9, 14, 0.95]],
      [[30, 47, 0.14], [19, 41, 0.35], [11, 34, 0.55]],
      [[47, 25, 0.62], [57, 30, 0.8]],
      [[22, 26, 0.62], [23, 15, 0.85]]
    ];
    const glow = d => {
      const q = p - d;
      return q > -0.04 && q < 0.09 ? 2 : q >= 0.09 && q < 0.22 ? 1 : 0;
    };
    part(() => {
      branches.forEach((pts, b) => {
        for (let k = 0; k < pts.length - 1; k++) {
          const a = pts[k], c = pts[k + 1];
          const r0 = b === 0 ? 5.2 - k * 0.45 : 3.4 - k * 0.3;
          seg(a[0], a[1], c[0], c[1], r0, r0 - 0.5, (x, y, t) => {
            const gl = glow(a[2] + (c[2] - a[2]) * t);
            const lx = x - (a[0] + (c[0] - a[0]) * t), ly = y - (a[1] + (c[1] - a[1]) * t);
            const side = lx + ly * 0.5;
            if (gl === 2) return side < 0.8 ? 1 : 0.85;
            if (gl === 1) return side < -1 ? 1 : side > 1.5 ? 0.45 : 0.8;
            const n = rnd(Math.floor(x * 1.3), Math.floor(y * 1.3));
            if (n > 0.9) return 1;
            if (n < 0.14) return 0.05;
            return side < -1.8 ? 0.85 : side < 0 ? 0.58 : side < 1.8 ? 0.34 : 0.16;
          });
          const mx = (a[0] + c[0]) / 2 + (k % 2 ? r0 - 0.5 : 0.5 - r0), my = (a[1] + c[1]) / 2;
          const lit = glow((a[2] + c[2]) / 2);
          ell(mx, my, 2.2, 1.9, lit ? 0.8 : 0.15, lit ? 1.2 : 0.85);
        }
      });
    });
    const tips = [[36, 6], [58, 12], [9, 14], [11, 34], [57, 30], [23, 15]];
    const depth = [0.95, 0.95, 0.95, 0.55, 0.8, 0.85];
    tips.forEach(([x, y], n) => {
      ell(x, y, 2.3, 1.9, 0.9);
      ell(x, y, 1.3, 1.1, glow(depth[n]) ? 1 : 0);
      if (glow(depth[n]) === 2) spark(x, y, 3.4);
      else if (glow(depth[n]) === 1) spark(x, y, 2);
    });
    part(() => {
      poly([[4, 62], [12, 57], [22, 55], [30, 52], [36, 54], [46, 53], [56, 58], [64, 62], [60, 64], [8, 64]], (x, y, X, Y) => {
        const n = rnd(X >> 1, Y >> 1);
        if (n > 0.9) return 0.25;
        return y > 61 ? 0.45 : y < 56 || x < 24 ? 0.92 : 0.7;
      });
    });
    part(() => { ell(50, 58, 4.2, 2.5, 0.2, 0.9); ell(17, 59, 3.2, 2.1, 0.2, 0.9); }, 1);
    if (p < 0.2) over(() => { line(26, 54, 23, 50, 1); line(41, 52, 44, 48, 1); });
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fulgurite_mono;
},
function(){
const vein_viewer_mono = (() => {
  // 血管を映す光の装置 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const lx = Math.round((34 + 13 * Math.sin(f * Math.PI * 2 / 48)) * 2) / 2;
    part(() => {
      poly([[3, 44], [18, 42], [34, 45], [47, 48], [53, 45], [58, 44], [62, 46], [60, 49], [65, 49], [65, 53], [64, 56], [56, 59], [46, 58], [32, 60], [16, 62], [3, 62]], (x, y) => {
        const lit = Math.abs(x - lx) < 13;
        if (lit) return y > 57 ? 0.8 : 1;
        return y < 47 ? 0.82 : y > 57 ? 0.32 : 0.6;
      });
    });
    line(56, 52, 64, 52, 0, 1); line(57, 55, 62, 55, 0, 1);
    const veins = [
      [3, 53, 14, 52, 1.5], [14, 52, 24, 55, 1.4], [24, 55, 36, 53, 1.2], [36, 53, 47, 54, 1], [47, 54, 56, 49, 0.8],
      [14, 52, 21, 47, 0.9], [21, 47, 31, 48, 0.8], [24, 55, 30, 59, 0.8], [36, 53, 42, 49, 0.8], [47, 54, 55, 56, 0.7], [31, 48, 37, 46, 0.6], [10, 53, 16, 59, 0.8]
    ];
    for (const [x0, y0, x1, y1, r] of veins) {
      let px = x0, py = y0;
      for (let k = 1; k <= 8; k++) {
        const x = x0 + (x1 - x0) * k / 8, y = y0 + (y1 - y0) * k / 8 + Math.sin(k / 1.3) * 0.7 * (k < 8 ? 1 : 0);
        const d = Math.abs((x + px) / 2 - lx);
        if (d < 13) seg(px, py, x, y, d < 9 ? r : r * 0.6, d < 9 ? r : r * 0.6, 0.02);
        px = x; py = y;
      }
    }
    under(() => {
      poly([[lx - 7, 23], [lx + 7, 23], [lx + 13, 44], [lx - 13, 44]], (x, y, X, Y) => {
        const u = Math.abs(x - lx) / (7 + (y - 23) * 0.29);
        if (u > 0.9) return 1;
        if (u > 0.8) return 0;
        if ((X + Y * 2) % 6 === 0 && Y % 2 === 0) return 1;
        if ((X + Y * 2) % 6 === 1 && Y % 2 === 0) return 0;
        return null;
      });
    });
    part(() => {
      seg(62, 10, 62, 36, 1.5, 1.5, 0.6);
      seg(lx + 10, 11, 62, 10, 1.7, 1.7, 0.85);
      ell(61, 37, 3.5, 2.5, 0.3, 0.95);
    });
    part(() => {
      poly([[lx - 10, 8], [lx - 6, 5], [lx + 8, 5], [lx + 12, 8], [lx + 12, 18], [lx + 8, 21], [lx - 8, 21], [lx - 10, 18]], (x, y) => y < 9 ? 1 : x < lx - 6 ? 0.96 : x > lx + 7 || y > 17 ? 0.55 : 0.85);
    });
    part(() => { rect(lx - 7, 21, 15, 3, 0.3); rect(lx - 5, 23, 11, 1, 1); });
    rect(lx - 6, 9, 9, 6, 0);
    path([[lx - 4, 13], [lx - 2, 11], [lx + 1, 12]], 1);
    line(lx - 4, 11, lx - 1, 9.5, 0.6, 1);
    rect(lx + 5.5, 10, 3, 3, 0);
    ell(lx + 6.5, 11, 1, 1, f % 12 < 6 ? 1 : 0.4);
    for (const x of [-6, -1, 4]) line(lx + x, 17, lx + x + 2, 17, 0);
    over(() => line(lx - 11, 43, lx + 11, 43, 1, 3));
    spark(lx + Math.round(Math.sin(f / 3) * 5), 44, 1.8);
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vein_viewer_mono;
},
function(){
const rosin_lump_mono = (() => {
  // 琥珀色の松やに塊 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const fall = f >= 20 && f < 44;
    const k = f - 20;
    part(() => {
      poly([[9, 40], [15, 21], [28, 10], [43, 13], [54, 25], [58, 44], [50, 56], [22, 57]], 0.3);
      poly([[15, 21], [28, 10], [31, 25], [18, 33]], 0.75);
      poly([[28, 10], [43, 13], [41, 27], [31, 25]], 0.95);
      poly([[43, 13], [54, 25], [41, 27]], 0.55);
      poly([[9, 40], [15, 21], [18, 33], [20, 45]], 0.5);
      poly([[18, 33], [31, 25], [41, 27], [39, 45], [20, 45]], (x, y) => 0.74 - (y - 25) * 0.014);
      poly([[21, 33], [31, 28], [36, 30], [28, 42], [22, 42]], 0.86);
      poly([[41, 27], [54, 25], [58, 44], [39, 45]], 0.32);
      poly([[44, 30], [52, 30], [52, 40]], 0.55);
      poly([[9, 40], [20, 45], [22, 57]], 0.4);
      poly([[20, 45], [39, 45], [34, 57], [22, 57]], (x, y) => 0.55 - (y - 45) * 0.025);
      poly([[39, 45], [58, 44], [50, 56], [34, 57]], 0.2);
      poly([[40, 48], [52, 47], [47, 53], [39, 54]], 0.07);
    });
    for (const [x0, y0, x1, y1] of [[15, 21, 31, 25], [31, 25, 41, 27], [31, 25, 28, 10], [41, 27, 43, 13], [41, 27, 39, 45], [20, 45, 39, 45], [18, 33, 31, 25]]) {
      line(x0, y0, x1, y1, 0, 1); line(x0, y0 + 0.6, x1, y1 + 0.6, 1, 1);
    }
    line(39, 45, 34, 56, 0.8, 1); line(24, 49, 30, 53, 1, 1); line(46, 34, 49, 41, 0.9, 1);
    for (const [x, y, r] of [[27, 37, 1.3], [34, 40, 1.6], [46, 37, 1], [25, 19, 1], [33.5, 33.5, 1.2]]) {
      ring(x, y, r + 0.3, r + 0.3, 0.6, 0.1); dot(x - 0.3, y - 0.3, 1);
    }
    const s = (f % 24) * 5 - 20;
    for (let y = 13; y < 54; y += 0.5) {
      const x = s + 40 - y * 0.6;
      if (x > 14 + Math.max(0, 26 - y) * 0.9 && x < 52 - Math.max(0, 22 - y) * 1.2) line(x, y, x + 1.2, y, 1);
    }
    const cx = fall ? 52 + Math.min(6, k * 0.6) : 51;
    const cy = fall ? 17 + Math.min(38, k * k * 0.45) : 17;
    const a = fall ? Math.min(3.6, k * 0.4) : 0;
    const z = f >= 44 ? (f - 43) / 5 : 1;
    part(() => {
      xf(a, cx, cy);
      poly([[cx - 5 * z, cy - 4 * z], [cx + 2 * z, cy - 5 * z], [cx + 6 * z, cy + 2 * z], [cx - 1, cy + 4 * z]], (x, y) => y < cy - 1 ? 0.85 : x > cx + 1 ? 0.25 : 0.55);
      line(cx - 4 * z, cy - 3 * z, cx + 1, cy - 4 * z, 1);
      xf();
    });
    if (f >= 19 && f < 23) spark(48, 20, 23 - f);
    part(() => {
      poly([[4, 62], [9, 56], [15, 52], [21, 55], [27, 61], [27, 63], [4, 63]], (x, y, X, Y) => x < 15 && y < 60 ? 1 : rnd(X >> 1, Y >> 1) > 0.85 ? 0.6 : y > 60 ? 0.75 : 0.95);
      ell(33, 61, 5.2, 2.5, 0.65, 1.3);
    });
    for (const [x, y] of [[29, 56], [8, 52], [42, 61], [46, 63], [20, 50]]) part(() => ell(x + 0.5, y, 1.2, 0.8, 1), 1);
    if (f % 16 < 6) spark(13, 17, f % 16 < 3 ? 3.4 : 2.2);
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rosin_lump_mono;
},
function(){
const glass_bottom_boat_mono = (() => {
  // 海中をのぞく遊覧船 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const b = Math.round(Math.sin(ph) * 1.5 * 2) / 2;
    part(() => { for (const x of [14, 28, 43, 54]) rect(x, 14 + b, 2, 16, x => x % 1 < 0.5 ? 0.9 : 0.5); }, 1);
    part(() => {
      poly([[9, 16 + b], [15, 8 + b], [52, 8 + b], [60, 16 + b]], (x) => Math.floor((x + 2) / 6) % 2 ? 0.25 : 1);
      for (let x = 9; x < 60; x += 6) ell(x + 3, 16 + b, 3.4, 2.8, Math.floor((x + 5) / 6) % 2 ? 0.4 : 0.92);
    });
    const who = (x, hair, shirt) => {
      part(() => {
        rect(x - 4, 26 + b, 9, 6, shirt);
        ell(x, 23 + b, 4.1, 4.1, 0.8, 1.2);
        ell(x, 21 + b, 4.5, 2.7, hair);
      });
      seg(x - 1, 23.6 + b, x - 1, 24.4 + b, 0.6, 0.6, 0);
      seg(x + 2, 23.6 + b, x + 2, 24.4 + b, 0.6, 0.6, 0);
    };
    who(21, 0.4, 0.82); who(36, 0.08, 0.35); who(49, 0.25, 0.6);
    part(() => {
      poly([[3, 29 + b], [65, 29 + b], [59, 56 + b], [50, 62 + b], [18, 62 + b], [9, 55 + b]], (x, y) => y < 31 + b ? 1 : y < 35 + b ? 0.92 : y < 38 + b ? 0.35 : 0.2);
    });
    line(5, 33.5 + b, 63, 33.5 + b, 0);
    part(() => {
      poly([[10, 39 + b], [58, 39 + b], [55, 54 + b], [48, 59 + b], [20, 59 + b], [13, 53 + b]], 1);
      poly([[11.5, 40.5 + b], [56.5, 40.5 + b], [54, 53 + b], [47.5, 57.8 + b], [20.5, 57.8 + b], [14.5, 52 + b]], (x, y) => y < 43 + b ? 0.55 : y > 53 + b ? 0.2 : 0.34);
    });
    for (let x = 17; x < 52; x += 1) rect(x, 56.5 + b - (x % 7 < 3 ? 1 : 0), 1, 2, x % 5 ? 0.9 : 0.6);
    const coral = (x, c) => {
      line(x + 0.5, 57 + b, x + 0.5, 49 + b, c, 3);
      path([[x, 54 + b], [x - 3, 51 + b], [x - 3, 48.5 + b]], c, 3);
      path([[x + 1, 53 + b], [x + 4, 50 + b], [x + 4, 49 + b]], c, 3);
      for (const [dx, dy] of [[0.5, 49], [-3, 48.5], [4, 49]]) ell(x + dx, dy + b, 1.2, 1.2, c);
    };
    coral(19, 1); coral(46, 0.82);
    ell(33, 57 + b, 5, 3, (x, y, X, Y) => (X >> 1) % 2 && (Y >> 1) % 2 ? 1 : 0.2);
    for (const x of [27, 38, 52]) {
      const pts = [];
      for (let y = 0; y < 8; y++) pts.push([x + Math.sin(y / 1.6 + ph * 2 + x), 57 + b - y]);
      path(pts, 0.72, 2);
    }
    const fish = (off, y, dir, body, stripe) => {
      const x = dir > 0 ? 8 + ((f * 52 / 48 + off) % 52) : 60 - ((f * 52 / 48 + off) % 52);
      if (x < 16 || x > 52) return;
      part(() => {
        poly([[x - 3.5 * dir, y + b], [x - 7.5 * dir, y - 3.4 + b], [x - 6.5 * dir, y + b], [x - 7.5 * dir, y + 3.4 + b]], body);
        ell(x, y + b, 5.4, 3.3, (px) => Math.abs((px - x) * dir + 0.8) < 0.9 ? stripe : body);
      });
      dot(x + 3 * dir, y - 0.8 + b, 0, 2);
    };
    fish(18, 45, 1, 1, 0);
    fish(40, 51, -1, 0.8, 1);
    fish(2, 47, -1, 0.95, 0.3);
    path([[14, 46 + b], [14, 42 + b], [22, 42 + b]], 1, 2);
    ring(52, 46 - (f % 12) / 2 + b, 1.4, 1.4, 0.6, 1);
    over(() => {
      for (const [x0, x1] of [[2, 10], [58, 65]]) {
        const pts = [];
        for (let x = x0; x <= x1; x += 1) pts.push([x, 38.5 + Math.sin(x / 4 - ph * 3) * 1.4]);
        path(pts, 1, 3);
        path(pts.map(q => [q[0], q[1] + 2.4]), 0.55, 3);
      }
      for (let x = 11; x < 58; x++) {
        const y = 38 + Math.sin(x / 4 - ph * 3) * 1.4;
        if ((x + Math.floor(f / 3)) % 9 < 4) dot(x, y, 1);
      }
    });
    if (f % 24 < 8) spark(60, 25 + b, 2.4);
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glass_bottom_boat_mono;
},
function(){
const bowling_hall_mono = (() => {
  // 巨大ピンのボウリング場 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    part(() => {
      rect(6, 40, 56, 21, (x, y) => {
        const row = Math.floor(y / 3);
        if (y % 3 < 0.5 || (x + row * 3) % 6 < 0.5) return 0.55;
        return x < 10 ? 1 : x > 55 ? 0.65 : 0.92;
      });
    });
    part(() => { rect(4, 34, 60, 8, (x, y) => y < 36 ? 0.75 : y > 39 ? 0.2 : 0.45); });
    part(() => rect(3, 61, 62, 3, (x, y) => y < 62 ? 0.95 : 0.4));
    part(() => {
      rect(26, 46, 16, 15, 0.25);
      rect(28, 48, 5, 13, 0.7); rect(35, 48, 5, 13, 0.7);
      line(28, 53, 32, 48, 1); line(35, 53, 39, 48, 1); line(29, 57, 31, 54.5, 1, 1);
      dot(32, 55, 0, 3); dot(35, 55, 0, 3);
    });
    for (const x of [10, 45]) {
      part(() => {
        rect(x, 47, 13, 9, 1);
        rect(x, 52, 13, 4, 0.75);
        line(x + 6, 46.8, x + 6, 55.2, 0, 2);
        line(x, 51.5, x + 12, 51.5, 0, 1);
        line(x + 1, 50, x + 4, 47, 0.4, 1);
      });
      part(() => rect(x - 1, 56, 15, 2, 0.95), 1);
    }
    for (let x = 6; x < 62; x++) if (x % 8 < 4) rect(x, 42.5, 1, 2.5, 0.05);
    line(6, 41.8, 61, 41.8, 1, 1);
    part(() => { rect(24, 30, 20, 4, (x) => x < 34 ? 0.85 : 0.55); });
    part(() => {
      const v = (x) => x > 40 ? 0.55 : x > 37 ? 0.82 : 1;
      ell(34, 23, 9.7, 11.2, v);
      poly([[30, 16], [31, 10], [37, 10], [38, 16]], v);
      ell(34, 8, 5.6, 5.6, (x) => x > 37 ? 0.7 : 1);
      rect(28, 29, 13, 3, (x) => x > 37 ? 0.6 : 0.9);
    });
    for (const y of [13, 15.5]) line(30.5, y, 37.5, y, 0.05, 3);
    path([[28.5, 19], [27, 22], [27, 25]], 0.4, 1);
    const head = Math.floor(f / 4) % 12;
    for (let n = 0; n < 8; n++) {
      const x = 8 + n * 7.4;
      const d = (head - n + 12) % 12;
      const on = d < 3;
      part(() => {
        ell(x, 34, 3.5, 3.5, on ? (d === 0 ? 0.95 : 0.75) : 0.02, on ? 1.3 : 0.4);
        dot(x - 1, 33, on ? 0 : 1); dot(x + 1, 33, on ? 0 : 1); dot(x, 35, on ? 0 : 1);
      });
      if (d === 0) spark(x, 28.5, 1.6);
    }
    for (const [x, lo, hi, off] of [[9, 0.2, 0.9, 0], [59, 0.05, 0.6, 24]]) {
      part(() => {
        ell(x, 27, 5.7, 5.7, lo, hi);
        const a = (f + off) * Math.PI / 12;
        for (let k = 0; k < 3; k++) ell(x + Math.cos(a + k * 2.1) * 2, 27 + Math.sin(a + k * 2.1) * 2, 0.9, 0.9, 0);
        dot(x - 3, 24.5, 1);
      });
    }
    const k = f % 24;
    if (k < 8) spark(50, 9, k < 4 ? 3.4 : 2.2);
    else if (k > 11 && k < 20) spark(17, 14, k < 16 ? 2.2 : 3.4);
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bowling_hall_mono;
},
function(){
const tuatara_mono = (() => {
  // 第三の目をもつムカシトカゲ 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const lift = ease(f, 8, 22) - ease(f, 32, 46);
    const br = Math.round(Math.sin(f * Math.PI / 12) * 0.6 * 2) / 2;
    const scale = v => (x, y, X, Y) => ((X + (Y >> 2) * 2) % 4 === 0 && Y % 4 < 2) ? v - 0.34 : v;
    part(() => {
      poly([[4, 62], [8, 55], [20, 52], [44, 53], [58, 55], [64, 62], [58, 64], [10, 64]], (x, y, X, Y) => rnd(X >> 1, Y >> 1) > 0.93 ? 0.1 : y < 56 ? 0.95 : y > 60 ? 0.35 : 0.68);
      path([[20, 57], [24, 58], [27, 60]], 0); path([[45, 56], [47, 59], [50, 61]], 0);
    });
    part(() => { seg(24, 44, 17, 50, 3, 2, 0.2); seg(40, 44, 45, 51, 2.6, 2, 0.2); });
    part(() => {
      const wag = Math.sin(f * Math.PI / 24) * 2;
      seg(23, 43 + br, 12, 50, 7, 4.5, scale(0.45));
      seg(12, 50, 4, 46 + wag, 4.5, 2.2, scale(0.45));
      seg(4, 46 + wag, 6, 38 + wag * 1.5, 2.2, 0.8, 0.55);
      seg(21, 40 + br, 11, 47, 2.4, 1.4, 0.7);
    });
    part(() => {
      ell(31, 41 + br, 16.2, 10.7, 0.18, 0.8);
      ell(31, 41 + br, 15, 9.5, (x, y, X, Y) => ((X + (Y >> 2) * 2) % 4 === 0 && Y % 4 < 2) ? 0.15 : null);
      ell(32, 46 + br, 11, 4, (x, y) => Math.floor(x) % 3 === 0 ? 0.55 : 0.95);
    });
    const hx = 48 + lift, hy = 37 - lift * 15;
    part(() => {
      seg(40, 41 + br, hx - 3, hy + 2, 8, 6, scale(0.55));
      seg(43, 45 + br, hx - 1, hy + 5, 3, 3, (x, y) => Math.floor(y) % 3 === 0 ? 0.55 : 0.95);
    });
    [[8, 45], [13, 44], [18, 38], [23, 33], [28, 31], [33, 31], [38, 32]].forEach(([x, y], n) => {
      const yy = y + (n > 1 ? br : 0);
      part(() => poly([[x - 2.5, yy + 2], [x - 1, yy - 4.5], [x + 2.5, yy + 1]], (px, py) => py < yy - 1 ? 1 : 0.75), 1);
    });
    for (let k = 1; k < 3; k++) {
      const t = k / 3;
      const x = 39 + (hx - 8 - 39) * t, y = 32 + br + (hy - 4 - 32) * t;
      part(() => poly([[x - 2.5, y + 2], [x - 2, y - 4.5], [x + 2, y]], 0.9), 1);
    }
    part(() => {
      ell(hx, hy, 10.2, 8.2, 0.25, 0.9);
      ell(hx + 7, hy + 2, 7.6, 5.1, 0.35, 0.9);
    });
    path([[hx + 1, hy + 4], [hx + 7, hy + 4], [hx + 13.5, hy + 3]], 0);
    for (let x = 3; x < 13; x += 3) poly([[hx + x - 0.8, hy + 4.2], [hx + x + 0.8, hy + 4.2], [hx + x, hy + 6]], 1);
    ell(hx + 12, hy, 0.8, 0.8, 0);
    ell(hx + 3, hy - 1, 3.6, 3.6, 0);
    ell(hx + 3, hy - 1, 2.6, 2.6, 0.9);
    if (f % 48 === 40 || f % 48 === 41) { rect(hx + 0.5, hy - 2.5, 5, 3, 0.45); line(hx + 1, hy, hx + 5.5, hy, 0); }
    else { line(hx + 3, hy - 3, hx + 3, hy + 1, 0, 3); dot(hx + 2, hy - 2, 1); }
    path([[hx - 1, hy - 4.5], [hx + 3, hy - 5.6], [hx + 7, hy - 3.5]], 0);
    const gl = f % 24 < 12;
    part(() => {
      ell(hx - 3, hy - 6, 2.5, 2.3, gl ? 1 : 0.55);
      ell(hx - 3, hy - 6, 0.9, 0.9, 0);
    });
    if (gl) spark(hx - 3, hy - 6, f % 24 < 3 || f % 24 > 8 ? 3.4 : 5.4);
    const leg = (x, y, x2, fx) => {
      part(() => {
        seg(x, y + br, x2, y + 6, 4.5, 3, scale(0.62));
        seg(x2, y + 6, fx, 55, 2.8, 2.4, 0.55);
        ell(fx + 1.5, 55.5, 4.5, 2.1, 0.3, 0.85);
      });
      for (const [dx, dy] of [[6, 56], [3.5, 57], [0.5, 57]]) seg(fx + dx - 1, dy - 0.6, fx + dx + 0.5, dy + 0.4, 0.6, 0.3, 1);
    };
    leg(23, 45, 29, 24);
    leg(40, 45, 45, 44);
    for (const [x, y] of [[20, 39], [25, 37], [31, 35], [37, 38], [28, 42], [17, 43], [10, 50], [34, 41], [23, 42]]) {
      line(x, y + br, x + 1.2, y + br, 1, 3);
      line(x + 0.6, y + 1.2 + br, x + 1.8, y + 1.2 + br, 0, 2);
    }
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tuatara_mono;
},
function(){
const underwater_drone_mono = (() => {
  // 水中探査ドローン 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const b = Math.round(Math.sin(ph) * 2.5 * 2) / 2;
    part(() => {
      const pts = [];
      for (let y = 6; y <= 24 + b; y += 2) pts.push([27 + Math.sin(y / 4 - ph * 2) * 2.5 * clamp((24 - y) / 12) - (24 - y) * 0.3, y]);
      pts.push([27, 24 + b]);
      path(pts, 0.55, 3);
    }, 1);
    part(() => { rect(12, 25 + b, 14, 9, (x, y) => y < 28 + b ? 0.6 : 0.18); ell(12, 29 + b, 3.1, 4.7, 0.15, 0.75); });
    part(() => {
      poly([[17, 27 + b], [22, 23 + b], [48, 23 + b], [57, 30 + b], [57, 45 + b], [52, 49 + b], [20, 49 + b], [16, 45 + b]], (x, y) => y < 26 + b ? 1 : y < 40 + b ? 0.82 : y < 45 + b ? 0.55 : 0.32);
    });
    line(21, 31 + b, 44, 31 + b, 0); line(21, 29.8 + b, 44, 29.8 + b, 1);
    line(21, 25.5 + b, 24, 25.5 + b, 0, 1);
    for (const x of [20, 43]) for (const y of [34, 44]) { ell(x, y + b, 0.9, 0.9, 0); }
    for (let x = 33; x < 44; x += 3) line(x, 34 + b, x - 2, 39 + b, 0, 3);
    part(() => {
      seg(22, 49 + b, 20, 54 + b, 1.3, 1.3, 0.6); seg(49, 49 + b, 51, 54 + b, 1.3, 1.3, 0.6);
      seg(15, 55 + b, 56, 55 + b, 1.7, 1.7, 0.35);
    });
    line(17, 54.4 + b, 53, 54.4 + b, 1, 1);
    part(() => {
      rect(14, 37 + b, 16, 11, (x, y) => y < 40 + b ? 0.9 : y > 44 + b ? 0.35 : 0.65);
      ell(30, 42 + b, 3.1, 6.1, 0.35, 0.95);
    });
    part(() => ell(14, 42.5 + b, 3.7, 6.1, 0.08));
    const s = f % 4;
    line(14, 38 + b + s, 14, 47 + b - s, 1, 2); line(12 + s, 42.5 + b, 16 - s, 42.5 + b, 1, 2);
    part(() => rect(19, 41 + b, 8, 2.5, 1), 1);
    part(() => ell(55, 36 + b, 7.2, 8.2, 0.15, 0.95));
    part(() => ell(56, 36 + b, 4.7, 5.5, 0.02, 0.35));
    ell(54.5, 33.8 + b, 1.5, 1.7, 1); dot(58, 39 + b, 1);
    part(() => ell(52, 25 + b, 4.1, 3.5, 0.8, 1.35));
    part(() => ell(52, 48 + b, 3.1, 2.7, 0.8, 1.35));
    if (f % 16 < 6) spark(55, 34 + b, f % 16 < 3 ? 4.4 : 2.4);
    under(() => {
      const beam = (x, y, X, Y) => X % 4 === 0 && (Y + X / 2) % 4 === 0 ? 1 : X % 4 === 1 && (Y + (X - 1) / 2) % 4 === 0 ? 0 : null;
      poly([[55, 22 + b], [65, 14 + b], [65, 27 + b], [56, 27 + b]], beam);
      poly([[54, 49 + b], [65, 50 + b], [63, 60 + b], [53, 51 + b]], beam);
      line(55, 22 + b, 65, 14 + b, 0, 1); line(63, 60 + b, 53, 51 + b, 0, 1);
    });
    for (let n = 0; n < 9; n++) {
      const k = (f * 1.0 + n * 16 / 3) % 24;
      const x = 11 - k * 0.3 + Math.sin(n * 3 + k / 3) * 1.5;
      const y = (n % 2 ? 42 : 30) + b - k * 0.7 + (n % 3) * 2;
      const r = 1.4 + (n % 3) * 0.6;
      over(() => { ring(x, y, r + 0.5, r + 0.5, 1, 1); dot(x - 0.6, y - 0.6, 1, 1); });
    }
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return underwater_drone_mono;
},
function(){
const lantern_alley_mono = (() => {
  // 赤ちょうちんの横丁 1bit 12fps 48コマ
  const S16 = 74, PX0 = 3, PY0 = 3, K = 2;
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const X0 = (S - S16 * K) / 2 + (PX0 + 0.5) * K, Y0 = (S - S16 * K) / 2 + (PY0 + 0.5) * K;
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
    .forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  // tone buffers: -1 = clear, 0 = black, 1 = white, between = ordered dither
  const mk = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), lay = mk(), top = mk(), back = mk();
  let cur = main;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, a, b, c, d) {
    if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d;
  }
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const dvx = (x, y) => X0 + K * (RX + TX + (x - RX) * CA - (y - RY) * SA);
  const dvy = (x, y) => Y0 + K * (RY + TY + (x - RX) * SA + (y - RY) * CA);
  let LX = 0, LY = 0;
  function local(px, py) {
    const dx = (px + 0.5 - X0) / K - RX - TX, dy = (py + 0.5 - Y0) / K - RY - TY;
    LX = RX + dx * CA + dy * SA; LY = RY - dx * SA + dy * CA;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function span(y, xa, xb, c) {
    const L = cur, t = L.t;
    if (y < 1 || y > S - 2) return;
    if (xa < 1) xa = 1; if (xb > S - 2) xb = S - 2;
    if (xb < xa) return;
    if (typeof c === "number") t.fill(c, y * S + xa, y * S + xb + 1);
    else {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, y, xb, y);
  }
  const xs = [];
  function poly(p, c) {
    const n = p.length, vx = [], vy = [];
    let lo = S, hi = 0;
    for (let i = 0; i < n; i++) {
      vx.push(dvx(p[i][0], p[i][1])); vy.push(dvy(p[i][0], p[i][1]));
      if (vy[i] < lo) lo = vy[i]; if (vy[i] > hi) hi = vy[i];
    }
    for (let y = Math.max(1, Math.floor(lo)); y <= Math.min(S - 2, Math.ceil(hi)); y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((vy[i] > yc) !== (vy[j] > yc)) xs.push((vx[j] - vx[i]) * (yc - vy[i]) / (vy[j] - vy[i]) + vx[i]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), c);
    }
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  }
  // ellipse; with lo and hi it is shaded like a ball lit from the upper left
  function ell(cx, cy, rx, ry, c, hi) {
    const X = dvx(cx, cy), Y = dvy(cx, cy), R = Math.max(rx, ry) * K + 1;
    const L = cur, t = L.t;
    const xa = Math.max(1, Math.floor(X - R)), xb = Math.min(S - 2, Math.ceil(X + R));
    const ya = Math.max(1, Math.floor(Y - R)), yb = Math.min(S - 2, Math.ceil(Y + R));
    const fn = typeof c === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        local(x, y);
        const nx = (LX - cx) / rx, ny = (LY - cy) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        let v = c;
        if (hi !== undefined) v = c + (hi - c) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.35);
        else if (fn) v = c(LX, LY, x, y);
        if (v !== null) t[y * S + x] = v;
      }
    }
    if (xb >= xa && yb >= ya) grow(L, xa, ya, xb, yb);
  }
  function ring(cx, cy, rx, ry, th, c) {
    ell(cx, cy, rx, ry, (x, y) => {
      const mx = (x - cx) / Math.max(0.1, rx - th), my = (y - cy) / Math.max(0.1, ry - th);
      if (mx * mx + my * my < 1) return null;
      return typeof c === "function" ? c(x, y, Math.atan2((y - cy) / ry, (x - cx) / rx)) : c;
    });
  }
  function cap(ax, ay, bx, by, ra, rb, c) {
    const L = cur, t = L.t, R = Math.max(ra, rb);
    const xa = Math.max(1, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(1, Math.floor(Math.min(ay, by) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(ay, by) + R));
    if (xb < xa || yb < ya) return;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let u = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = ax + dx * u - x - 0.5, ey = ay + dy * u - y - 0.5, r = ra + (rb - ra) * u;
        if (ex * ex + ey * ey > r * r) continue;
        let v = c;
        if (typeof c === "function") { local(x, y); v = c(LX, LY, u); }
        if (v !== null) t[y * S + x] = v;
      }
    }
    grow(L, xa, ya, xb, yb);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r0 * K, r1 * K, c);
  }
  // thin stroke, w is in real pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 2) / 2 + 0.05;
    cap(dvx(x0, y0), dvy(x0, y0), dvx(x1, y1), dvy(x1, y1), r, r, c);
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function dot(x, y, c, s) {
    s = s || 2;
    const X = Math.round(dvx(x, y) - s / 2), Y = Math.round(dvy(x, y) - s / 2);
    for (let j = 0; j < s; j++) span(Y + j, X, X + s - 1, c);
  }
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]];
  // copy layer L onto B with a black keyline; halo also draws the line over clear pixels
  function merge(L, B, w, halo) {
    if (L.x1 < 0) return;
    const a = L.t, b = B.t, d = DISC[w];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] < 0 || (a[i - 1] >= 0 && a[i + 1] >= 0 && a[i - S] >= 0 && a[i + S] >= 0)) continue;
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k], jx = j % S;
          if (j >= S && j < S * S - S && jx > 0 && jx < S - 1 && a[j] < 0 && (halo || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (a[i] >= 0) b[i] = a[i];
      }
    }
    grow(B, Math.max(1, L.x0 - w), Math.max(1, L.y0 - w), Math.min(S - 2, L.x1 + w), Math.min(S - 2, L.y1 + w));
  }
  function part(fn, w) {
    const prev = cur;
    wipe(lay); cur = lay; fn(); cur = prev;
    merge(lay, prev, w === undefined ? 2 : w, false);
  }
  function over(fn) { const prev = cur; cur = top; fn(); cur = prev; }
  function under(fn) { const prev = cur; cur = back; fn(); cur = prev; }
  // four point glint; r in design units
  function spark(x, y, r) {
    over(() => {
      const X = dvx(x, y), Y = dvy(x, y), a = r * K;
      cap(X - a, Y, X + a, Y, 0.8, 0.8, 1);
      cap(X, Y - a, X, Y + a, 0.8, 0.8, 1);
      cap(X, Y, X, Y, 1.8, 1.8, 1);
    });
  }
  const edge = mk();
  function flush() {
    // outer keyline around the whole figure
    const m = main.t, e = edge.t, d = DISC[2];
    wipe(edge);
    if (main.x1 >= 0) {
      for (let y = main.y0; y <= main.y1; y++) {
        for (let x = main.x0; x <= main.x1; x++) {
          const i = y * S + x;
          if (m[i] < 0 || (m[i - 1] >= 0 && m[i + 1] >= 0 && m[i - S] >= 0 && m[i + S] >= 0)) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], jx = j % S, jy = (j / S) | 0;
            if (jx > 0 && jx < S - 1 && jy > 0 && jy < S - 1 && m[j] < 0) { e[j] = 0; grow(edge, jx, jy, jx, jy); }
          }
        }
      }
      for (let y = edge.y0; y <= edge.y1; y++) {
        for (let x = edge.x0; x <= edge.x1; x++) {
          const i = y * S + x;
          if (e[i] === 0) { m[i] = 0; grow(main, x, y, x, y); }
        }
      }
    }
    merge(top, main, 1, true);
    const b = back.t;
    for (let y = 0; y < S; y++) {
      const row = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = m[i] >= 0 ? m[i] : b[i];
        out[i] = v < 0 ? 0 : v > THR[ty + (x & 7)] ? PAPER : INK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    part(() => {
      poly([[20, 6], [48, 6], [43, 42], [25, 42]], (x, y) => y < 14 ? 0.3 : y < 22 ? 0.55 : y < 30 ? 0.8 : 1);
    });
    for (const [x, y, w] of [[29, 11, 7], [33, 18, 6]]) line(x, y, x + w, y, 1, 3);
    dot(34, 10, 1); dot(27, 11, 1);
    poly([[24, 42], [24, 34], [29, 34], [29, 37], [33, 37], [33, 32], [38, 32], [38, 36], [44, 35], [44, 42]], 0);
    dot(26, 37, 1); dot(35, 35, 1); dot(41, 39, 1);
    part(() => {
      poly([[25, 42], [43, 42], [62, 63], [6, 63]], (x, y) => {
        const row = Math.floor((y - 42) / 4);
        if ((y - 42) % 4 < 0.7) return 0.15;
        const u = (x - 34) / (9 + (y - 42) * 0.9);
        if (Math.abs((u * 4 + row * 0.5) % 1) < 0.08) return 0.15;
        return y > 54 ? 0.55 : 0.4;
      });
    });
    const wall = m => {
      const X = x => m ? 68 - x : x;
      part(() => {
        poly([[X(4), 8], [X(25), 20], [X(25), 43], [X(4), 62]], (x, y) => Math.floor(x / 2.5) % 2 ? 0.22 : 0.34);
        poly([[X(4), 30], [X(20), 34], [X(20), 47], [X(4), 59]], 0.9);
        for (const x of [8, 13, 18]) line(X(x), 33, X(x), 58 - x * 0.6, 0, 2);
        line(X(4), 45, X(20), 41, 0, 2);
        poly([[X(3), 5], [X(27), 19], [X(27), 23], [X(3), 13]], 0.08);
        line(X(3), 5, X(27), 19, 1);
        for (const x of [8, 13, 18, 23]) line(X(x), 8 + x * 0.55, X(x), 11 + x * 0.55, 0.7, 1);
        line(X(23), 24, X(23), 44, 0.6, 1);
      });
      const sw = x => Math.sin(f * Math.PI / 12 + x / 5);
      part(() => {
        poly([[X(4), 26], [X(21), 31], [X(21), 40 + sw(21)], [X(15), 39 + sw(15)], [X(9), 39 + sw(9)], [X(4), 39 + sw(4)]], m ? 0.55 : 0.18);
        for (const x of [9, 15]) line(X(x), 30 + x * 0.2, X(x), 41, 0, 2);
        ell(X(12), 34, 2.3, 2.3, 1);
        ell(X(12), 34, 0.9, 0.9, 0);
        line(X(4), 26.3, X(21), 31.3, 1, 2);
      });
    };
    wall(false); wall(true);
    const lamp = (x, y, r, off) => {
      const fl = [2, 2, 1, 2, 0, 1, 2, 2][Math.floor((f + off) / 3) % 8];
      const dx = Math.round(Math.sin(f * Math.PI / 24 + off) * 0.8 * 2) / 2;
      line(x, y - r - 3.5, x + dx, y - r, 1, 1);
      part(() => {
        const cxp = x + dx;
        ell(cxp, y, r, r * 1.2, (px, py) => {
          const d = Math.hypot((px - cxp) / r, (py - y) / (r * 1.2));
          return clamp((fl === 2 ? 1.75 : fl ? 1.55 : 1.3) - d * 0.8);
        });
        for (const k of r > 3 ? [-0.55, 0, 0.55] : [-0.35, 0.45]) line(cxp - r * 0.85, y + k * r, cxp + r * 0.85, y + k * r, 0, 1);
        rect(x + dx - r * 0.55, y - r * 1.3, r * 1.1 + 1, 2, 0);
        rect(x + dx - r * 0.55, y + r * 1.05, r * 1.1 + 1, 2, 0);
        line(x + dx - r * 0.4, y - r * 1.3, x + dx + r * 0.4, y - r * 1.3, 1, 1);
      });
    };
    lamp(28, 27, 2.4, 5); lamp(40, 27, 2.4, 11);
    lamp(21, 24, 3.4, 9); lamp(47, 24, 3.4, 2);
    lamp(11, 22, 5.6, 0); lamp(57, 22, 5.6, 13);
    part(() => {
      rect(46, 52, 16, 9, (x, y) => y < 54 ? 0.85 : 0.12);
      for (let x = 48; x < 60; x += 4) { line(x, 48, x + 1, 52, 1); ell(x, 49, 1.9, 1.7, 0.2, 0.8); ell(x + 1, 52, 1.9, 1.5, 0.2, 0.8); }
    });
    for (let x = 48; x < 61; x += 2) dot(x, 55.5, (x + f) % 6 < 3 ? 1 : 0.6);
    for (let n = 0; n < 6; n++) {
      const k = (f + n * 8) % 48;
      const y = 46 - k * 0.55, x = 52 - k * 0.3 + Math.sin(k / 5 + n) * 3;
      const r = 1 + k / 16;
      over(() => path([[x - r, y + r * 0.6], [x, y], [x + r * 0.5, y - r * 0.8]], k < 32 ? 1 : 0.6, k < 20 ? 4 : 3));
    }
  }

  return function(frame = 0) {
    wipe(main); wipe(top); wipe(back);
    cur = main;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lantern_alley_mono;
}
]);
