window.pixelBatch("5901-mono",[
function(){
const egg_spoon_race_mono = (() => {
  // スプーン卵運び競走 1bit 12fps 48コマ
  const S16 = 76, PX0 = 1, PY0 = 3, K = 2;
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
    const run = f * Math.PI / 6 + 1.25;
    const bob = Math.round(Math.abs(Math.sin(run)) * 2) - 1;
    const tip = ease(f, 14, 22) - ease(f, 27, 34);
    const save = ease(f, 19, 25) - ease(f, 30, 38);
    const hx = 50 + Math.round(save * 4), hy = 37 + bob + Math.round(save * 3);
    const limb = (x, y, a, skin, sock) => {
      const kx = x + Math.sin(a) * 7, ky = y + Math.cos(a) * 6;
      const b = a - 0.7 - 0.5 * Math.max(0, Math.cos(a));
      const ax = kx + Math.sin(b) * 7, ay = ky + Math.cos(b) * 7;
      part(() => {
        seg(x, y, kx, ky, 2.8, 2.2, skin);
        seg(kx, ky, ax, ay, 2, 1.8, sock);
        ell(ax + 1.5, ay + 1, 3.8, 2.5, 0.05, 0.4);
        line(ax, ay + 0.2, ax + 3, ay + 0.2, 1);
      });
    };
    const s = Math.sin(run) * 0.8;
    limb(22, 47 + bob, -s, 0.55, 0.45);
    part(() => seg(24, 37 + bob, 15 - s * 4, 43 + bob, 2.2, 1.8, 0.6));
    part(() => {
      poly([[18, 34 + bob], [30, 34 + bob], [32, 47 + bob], [16, 47 + bob]], x => x < 20 ? 0.72 : x > 28 ? 0.82 : 1);
      rect(17, 45 + bob, 14, 5, (x, y) => y < 46 + bob ? 0 : 0.2);
      line(17, 49 + bob, 30, 49 + bob, 1, 1);
      rect(20.5, 37.5 + bob, 8, 6.5, 0);
      line(23, 39 + bob, 24.5, 38.5 + bob, 1); line(24.5, 38.5 + bob, 24.5, 42 + bob, 1);
    });
    limb(25, 48 + bob, s, 0.95, 0.8);
    part(() => {
      ell(24, 21 + bob, 13, 12.5, 0.08, 0.5);
      ell(27, 24 + bob, 10.2, 9.2, 0.75, 1.15);
      poly([[14, 20 + bob], [19, 11 + bob], [34, 12 + bob], [37.5, 20 + bob], [31, 17 + bob], [28, 20.5 + bob], [24, 16 + bob], [19, 22 + bob]], 0.14);
      path([[18, 14 + bob], [23, 12 + bob], [28, 12.5 + bob]], 1);
      path([[22, 13.5 + bob], [21, 18 + bob]], 1, 1);
      // 鉢巻き
      seg(13, 17 + bob, 36, 15 + bob, 1.8, 1.8, 1);
      line(14, 18.5 + bob, 36, 16.5 + bob, 0, 1);
      line(13, 15.2 + bob, 36, 13.2 + bob, 0, 1);
      seg(13, 17 + bob, 6, 16 + bob + Math.round(Math.sin(run) * 2), 1.6, 1, 1);
      seg(13, 18 + bob, 7, 22 + bob - Math.round(Math.sin(run) * 2), 1.5, 0.8, 0.7);
      ell(17, 25 + bob, 2.6, 2.8, 0.85);
      ring(17, 25 + bob, 1.6, 1.8, 0.5, 0);
    });
    for (const x of [28.5, 34.5]) {
      seg(x, 23 + bob, x, 24.5 + bob, 1.2, 1.2, 0);
      dot(x - 0.5, 22.5 + bob, 1);
      line(x - 1.5, 20.6 + bob - (tip > 0.3 ? 1 : 0), x + 1.5, 20.6 + bob + (tip > 0.3 ? 0.6 : 0), 0);
    }
    for (let i = 0; i < 3; i++) line(25 + i * 1.3, 28.5 + bob, 26 + i * 1.3, 27 + bob, 0, 1);
    if (tip > 0.3) ell(32, 29.5 + bob, 1.8, 2, 0);
    else path([[30, 29 + bob], [31.5, 29.8 + bob], [33, 29 + bob]], 0);
    part(() => {
      seg(27, 37 + bob, 35, 42 + bob, 2.5, 2.3, 1);
      seg(35, 42 + bob, hx - 12, hy + 4, 2.1, 1.8, 0.95);
      // 長い匙
      seg(hx - 14, hy + 5, hx - 3, hy + 1, 1.3, 1.3, 0.75);
      line(hx - 10, hy + 2.8, hx - 3, hy + 0.4, 1);
      ell(hx + 2, hy, 7.4, 3.6, 0.2, 1.1);
      ring(hx + 2, hy - 0.5, 5.8, 2.2, 0.6, 0);
      ell(hx - 12, hy + 4, 2.7, 2.7, 0.95);
      line(hx - 13.5, hy + 3, hx - 11, hy + 3, 0, 1); line(hx - 13.5, hy + 4.8, hx - 11, hy + 4.8, 0, 1);
    });
    const ex = hx + 2 + tip * 5 + (f > 12 && f < 36 ? Math.sin(f * 1.9) * 0.8 : 0);
    const ey = hy - 7 + tip;
    part(() => {
      xf(tip * 0.9, ex, ey);
      ell(ex, ey - 0.5, 5.2, 6.7, 0.55, 1.35);
      line(ex - 2.5, ey - 4, ex - 1.5, ey - 5, 1);
      xf();
    });
    if (tip > 0.25) {
      over(() => {
        line(ex + 6, ey - 7, ex + 8.5, ey - 9.5, 1); line(ex - 1, ey - 9.5, ex - 1, ey - 12, 1);
      });
      part(() => { ell(40, 12 + bob, 2.4, 3, 0.6, 1.2); poly([[38, 11 + bob], [40, 6.5 + bob], [42, 11 + bob]], 0.85); }, 1);
    }
    over(() => {
      const d = (f * 2) % 8;
      line(10 - d, 34, 14 - d, 34, 1);
      line(11 - (d + 4) % 8, 52, 15 - (d + 4) % 8, 52, 1);
      if (f % 12 < 6) { ell(10, 61, 3.2, 2, 1); ell(6, 62, 2, 1.4, 0.8); }
    });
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
return egg_spoon_race_mono;
},
function(){
const recliner_sofa_mono = (() => {
  // 足乗せ付きリクライニング椅子 1bit 12fps 48コマ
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
    const o = ease(f, 8, 18) - ease(f, 32, 43);
    const weave = (x, y, X, Y) => (X + Y) % 5 === 0 && (X - Y) % 5 === 0;
    const cloth = v => (x, y, X, Y) => weave(x, y, X, Y) ? v - 0.3 : v;
    const a = o * 1.45;
    const px = 45 + o * 3, py = 43;
    const fx = px + Math.sin(a) * 9, fy = py + Math.cos(a) * 9;
    if (o > 0.2) part(() => {
      seg(42, 48, fx - 1, fy + 1, 1.2, 1.2, 0.75);
      seg(44, 52, (px + fx) / 2, (py + fy) / 2, 1, 1, 0.9);
      dot(42, 48, 0, 3); dot(44, 52, 0, 3);
    }, 1);
    part(() => {
      seg(px, py, fx, fy, 3.8, 3.8, 0.32);
      seg(px - 1, py - 1, fx - 1, fy - 1, 2.3, 2.3, 0.58);
      line(px - 1, py - 3, fx - 2, fy - 3, 1);
    });
    part(() => {
      xf(-0.55 * o, 23, 42);
      poly([[11, 14], [14, 9], [27, 8], [31, 12], [33, 43], [15, 44]], (x, y, X, Y) => (x < 15 ? 0.34 : x > 27 ? 0.3 : 0.56) - (weave(x, y, X, Y) ? 0.26 : 0));
      // 枕の縫い目と下側の影
      path([[13, 18.5], [30, 17.5]], 0, 2);
      seg(16, 13.5, 26, 13, 3.4, 3.4, (x, y) => y < 12.5 ? 0.95 : y < 15 ? 0.76 : 0.45);
      for (const y of [23, 33]) {
        path([[13.5, y], [30.8, y - 1]], 0, 2);
        path([[13.5, y + 1.2], [30.8, y + 0.2]], 1, 1);
      }
      line(15, 19, 15.5, 36, 0.9, 1);
      xf();
    });
    part(() => {
      poly([[16, 44], [48, 44], [47, 57], [17, 57]], (x, y) => y > 53 ? 0.14 : 0.3);
      rect(19, 57, 5, 4, x => x < 21 ? 0.5 : 0.08); rect(41, 57, 5, 4, x => x < 43 ? 0.5 : 0.08);
    });
    part(() => {
      seg(24, 42, 44, 42, 5, 5, cloth(0.6));
      seg(24, 40, 44, 40, 3, 3, 0.8);
      line(26, 37.5, 40, 37.5, 1);
    });
    part(() => {
      seg(18, 36, 40, 36, 4.6, 4.6, cloth(0.55));
      seg(18, 34.4, 40, 34.4, 2.4, 2.4, 0.85);
      line(19, 32.6, 36, 32.6, 1);
      poly([[15, 37], [41, 37], [43, 55], [17, 55]], (x, y, X, Y) => (x < 20 ? 0.8 : y > 50 ? 0.28 : 0.52) - (weave(x, y, X, Y) ? 0.28 : 0));
      ell(41, 37, 4.6, 4.9, 0.3, 0.95);
    });
    ring(41, 37, 2.9, 3.1, 0.8, 0);
    ring(41, 37, 1.4, 1.6, 0.6, 1);
    for (const y of [42, 50]) { line(21, y, 38, y, 0); line(21, y + 1, 38, y + 1, 1, 1); }
    for (let x = 21; x < 40; x += 4) { dot(x, 44, 1); dot(x + 1, 52, 0); }
    const la = -0.5 + o * 1.3;
    const lx = 33 + Math.sin(la) * 8, ly = 47 - Math.cos(la) * 8;
    part(() => {
      seg(33, 47, lx, ly, 1.3, 1.1, 0.95);
      ell(lx, ly, 2.8, 2.8, 0, 0.55);
      dot(lx - 1, ly - 1, 1);
      ell(33, 47, 2.2, 2.2, 0.6, 1.1);
      dot(33, 47, 0);
    });
    if (f > 8 && f < 15) spark(33, 33, 2.5);
    if (f > 19 && f < 32) {
      const z = (f - 19) % 6;
      over(() => { path([[52, 24 - z], [57, 24 - z], [52, 29 - z], [57, 29 - z]], 1); });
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
return recliner_sofa_mono;
},
function(){
const cheese_foam_tea_mono = (() => {
  // 塩チーズ泡のお茶 1bit 12fps 48コマ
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
    const sink = Math.round(1.5 * Math.sin(ph) * 2) / 2;
    const w = y => 17 - (y - 14) * 0.09;
    part(() => { seg(42, 24, 50, 6, 2.3, 2.3, (x, y) => ((y + x * 0.4) % 6 < 3 ? 0.15 : 1)); });
    part(() => {
      poly([[34 - w(12) - 1, 12], [34 + w(12) + 1, 12], [34 + w(60) + 1, 60], [34 - w(60) - 1, 60]], 1);
      ell(34, 59, 13.8, 4.2, 0.9);
    });
    poly([[34 - w(26) + 1, 24], [34 + w(26) - 1, 24], [34 + w(56), 56], [34 - w(56), 56]], (x, y) => {
      const u = (x - 34) / w(y);
      let v = u < -0.7 ? 0.72 : u > 0.65 ? 0.14 : 0.48 - u * 0.2;
      if (y > 46) v -= (y - 46) * 0.025;
      return v;
    });
    ell(34, 55.5, 12, 3, 0.14);
    const ice = (x, y, a) => {
      xf(a, x, y);
      rect(x - 5, y - 5, 11, 11, 0);
      rect(x - 4, y - 4, 9, 9, (px, py) => (px - x) + (py - y) < -1 ? 0.92 : 0.66);
      path([[x - 3.5, y + 2], [x - 3.5, y - 3.5], [x + 2, y - 3.5]], 1);
      line(x - 1, y + 3, x + 3, y - 1, 1, 1);
      xf();
    };
    ice(28, 39 + Math.round(Math.sin(ph + 1)), 0.3);
    ice(40, 45 + Math.round(Math.sin(ph + 3)), -0.4);
    const foamB = 28 + sink;
    part(() => {
      poly([[34 - w(14) + 1, 14], [34 + w(14) - 1, 14], [34 + w(foamB) - 1, foamB], [34 - w(foamB) + 1, foamB]],
        (x, y, X, Y) => x > 43 ? 0.8 : rnd(X >> 1, Y >> 1) > 0.9 ? 0.65 : 1);
      for (const [x, off, len] of [[23, 0, 8], [30, 16, 11], [39, 30, 9], [45, 8, 6]]) {
        const k = (f + off) % 48;
        const l = len * (k < 36 ? k / 36 : (48 - k) / 12);
        seg(x, foamB - 1, x, foamB + l * 0.55, 2.6, 0.8, 0.96);
        seg(x, foamB + l * 0.45, x, foamB + l, 0.7, 1.5, 0.96);
      }
    }, 1);
    part(() => {
      const fy = Math.round(sink / 2);
      ell(34, 14 + fy, 15.8, 5.2, 0.7, 1.05);
      ell(27, 12 + fy, 6.2, 3.4, 0.85, 1.3);
      ell(38, 12 + fy, 7.2, 3.8, 0.75, 1.25);
      path([[21, 15 + fy], [27, 16.5 + fy], [33, 15 + fy]], 0, 1);
    });
    const salt = [[25, 13], [31, 15], [37, 11], [42, 15], [33, 10], [46, 13], [22, 15]];
    salt.forEach(([x, y], n) => {
      const k = (f + n * 7) % 24;
      const yy = y + Math.round(sink / 2);
      poly([[x - 0.2, yy], [x + 0.9, yy - 1.1], [x + 2, yy], [x + 0.9, yy + 1.1]], 0);
      if (k < 8) spark(x + 1, yy, k < 3 || k > 5 ? 1.2 : 3.2);
    });
    // ガラスの反射と底
    line(20, 29, 21, 50, 1, 3); line(20.6, 52, 21, 54, 1, 3);
    line(47, 30, 46, 50, 1, 1);
    line(23, 58, 45, 58, 0); line(24, 60, 44, 60, 0.6);
    const d = (f % 48) / 48;
    part(() => {
      ell(19, 30 + d * 24, 1.6, 2.1, 0.95);
      poly([[17.6, 29.4 + d * 24], [19, 26.5 + d * 24], [20.4, 29.4 + d * 24]], 0.95);
    }, 1);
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
return cheese_foam_tea_mono;
},
function(){
const whirligig_mono = (() => {
  // 風で働く木の風車人形 1bit 12fps 48コマ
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
    const t = f / 48;
    const sway = Math.sin(t * Math.PI * 4);
    const grain = base => (x, y) => Math.floor(x * 1.4 + Math.sin(y / 3) * 1.5) % 4 === 0 ? base - 0.35 : base;
    part(() => {
      rect(27, 40, 7, 20, (x, y) => x < 29 ? 0.85 : Math.floor(y + x * 3) % 9 === 0 ? 0.12 : x > 31 ? 0.25 : 0.55);
      poly([[18, 58], [43, 58], [47, 63], [14, 63]], (x, y) => y < 60 ? 0.85 : 0.35);
      line(16, 60.2, 45, 60.2, 0, 1);
    });
    const tw = 8 + sway * 4;
    part(() => {
      seg(22, 41, 14, 45 + sway, 1.1, 1.1, 0.4);
      poly([[16, 44 + sway], [15 - tw, 39 + sway * 3], [17 - tw, 46 + sway * 2], [15 - tw, 54 + sway], [16, 48 + sway]], (x, y) => y < 45 + sway * 2 ? 0.55 : 0.18);
      line(15, 46 + sway, 18 - tw, 46 + sway * 2, 1);
    });
    part(() => {
      rect(12, 38, 50, 5, (x, y) => y < 40 ? 0.95 : y > 41 ? 0.3 : (Math.floor(x + y * 4) % 11 < 4 ? 0.3 : 0.7));
      for (let x = 16; x < 60; x += 9) { ell(x, 40, 1, 1, 0); dot(x - 0.3, 39.7, 1, 1); }
    });
    part(() => { seg(19, 38, 19, 22, 2.1, 1.7, 0.55); line(18.3, 37, 18.3, 25, 1, 1); });
    const rot = t * Math.PI * 4;
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2 + 0.4;
      part(() => {
        xf(a, 19, 21);
        rect(19, 20, 8, 2, 0.35);
        poly([[23, 20], [35, 13.5], [35, 20.5], [25, 22.5]], k % 2 ? (x, y) => y < 18 ? 0.72 : 0.4 : (x, y) => y < 18 ? 1 : 0.8);
        line(25, 20.5, 34, 16, 0, 1);
        xf();
      });
    }
    part(() => ell(19, 21, 3.7, 3.7, 0.2, 1.1));
    dot(19, 21, 0, 3);
    const c = f % 12;
    const sw = c < 6 ? -1.05 - 0.15 * Math.sin(c / 6 * Math.PI) : c < 8 ? -0.5 + (c - 6) * 0.9 : c < 10 ? 0.55 : 0.55 - (c - 9) * 0.55;
    const lean = sw > 0 ? 2 : 0;
    part(() => {
      seg(41, 31, 39, 37, 2, 1.8, 0.2);
      seg(44, 31, 46, 37, 2, 1.8, 0.35);
      rect(36, 36, 5, 2, 0); rect(45, 36, 5, 2, 0);
      line(36, 36, 39, 36, 1, 1); line(45, 36, 48, 36, 1, 1);
    });
    part(() => {
      seg(42 + lean, 23, 42, 31, 4.7, 4.1, (x, y) => (Math.floor(x / 2) % 2 && Math.floor(y / 2) % 2) ? 0.05 : (Math.floor(x / 2) % 2 || Math.floor(y / 2) % 2) ? 0.45 : 0.9);
      rect(39, 29, 7, 2, 0.05);
      dot(42.5, 29.8, 1);
    });
    part(() => {
      ell(43 + lean, 15, 5.6, 5.6, 0.7, 1.15);
      poly([[36 + lean, 13], [43 + lean, 4.5], [50 + lean, 11], [50 + lean, 13]], (x, y) => x < 43 + lean ? 0.45 : 0.2);
      line(36.5 + lean, 12.8, 50.5 + lean, 12.8, 1);
      poly([[41 + lean, 17], [49.5 + lean, 17], [46.5 + lean, 23.5], [42 + lean, 21]], (x, y, X, Y) => (X + Y * 2) % 5 < 2 ? 0.8 : 0.15);
    });
    seg(46 + lean, 14.6, 46 + lean, 15.6, 0.8, 0.8, 0);
    const sx = 44 + lean, sy = 24;
    const hx = sx + Math.cos(sw) * 9, hy = sy + Math.sin(sw) * 9;
    const tx = sx + Math.cos(sw) * 15, ty = sy + Math.sin(sw) * 15;
    part(() => {
      rect(52, 31, 10, 7, (x, y) => Math.floor(x * 1.3 + Math.sin(y)) % 3 === 0 ? 0.1 : x < 54 ? 0.8 : x > 59 ? 0.25 : 0.55);
      ell(56.5, 31, 5.2, 2.3, 0.95);
      ring(56.5, 31, 3.4, 1.5, 0.5, 0);
      dot(56.5, 31, 0);
    });
    part(() => {
      seg(sx - 2, sy + 1, tx, ty, 1, 1, 0.95);
      xf(sw, tx, ty);
      poly([[tx - 3, ty - 1], [tx + 2, ty - 1], [tx + 4, ty + 7], [tx - 4, ty + 6]], (x, y) => y > ty + 4 ? 1 : 0.55);
      xf();
    });
    part(() => { seg(sx - 2, sy, hx, hy, 2.3, 1.9, 0.4); ell(hx, hy, 2.1, 2.1, 0.95); });
    if (c >= 8 && c < 11) {
      const d = c - 7;
      over(() => {
        rect(52 - d * 2, 27 - d * 2, 2, 2, 0.9); rect(60 + d, 28 - d * 3, 2, 1, 1); rect(56 + d, 25 - d * 2, 1, 2, 0.8);
      });
      spark(56, 29, 4.2 - d);
    }
    over(() => {
      const d = (f * 2) % 12;
      line(40 + d, 48, 46 + d, 48, 1); line(36 + (d + 6) % 12, 53, 40 + (d + 6) % 12, 53, 1);
    });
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
return whirligig_mono;
},
function(){
const uneven_bars_mono = (() => {
  // 段違い平行棒の回転 1bit 12fps 48コマ
  const S16 = 76, PX0 = 3, PY0 = 4, K = 2;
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
    const HX = 28, HY = 31, LX = 47, LY = 44, A0 = -1.75;
    const pole = (ax, ay, bx, by) => part(() => {
      seg(ax, ay, bx, by, 1.3, 1.5, 0.85);
      line(ax + 0.6, ay, bx + 0.8, by, 0.2, 1);
    }, 1);
    pole(HX, HY, HX - 10, 61); pole(HX, HY, HX + 7, 61);
    pole(LX, LY, LX - 6, 61); pole(LX, LY, LX + 9, 61);
    part(() => {
      rect(8, 61, 56, 4, (x, y) => y < 62.2 ? 0.95 : (Math.floor(x / 7) % 2 ? 0.45 : 0.22));
    });
    for (const [x, y] of [[HX, HY], [LX, LY]]) part(() => { ell(x, y, 2.8, 2.8, 0.2, 1.1); dot(x, y, 0); });
    let gx, gy, a, bend = 0;
    if (f < 24) {
      gx = HX; gy = HY;
      a = A0 + Math.PI * 2 * ease(f, 0, 26);
      bend = 0.25 * Math.sin(a);
    } else if (f < 34) {
      const t = (f - 24) / 10;
      const a0 = A0 + Math.PI * 2 * ease(24, 0, 26);
      gx = HX + (LX - HX) * t; gy = HY + (LY - HY) * t - 14 * Math.sin(t * Math.PI);
      a = a0 + (Math.PI * 2 + 2.35 - a0) * t;
      bend = 1.8 * Math.sin(t * Math.PI);
    } else if (f < 38) {
      gx = LX; gy = LY;
      a = 2.35 + 0.45 * ease(f, 34, 38);
    } else {
      const t = (f - 38) / 10;
      gx = LX + (HX - LX) * t; gy = LY + (HY - LY) * t - 12 * Math.sin(t * Math.PI);
      a = 2.8 + (A0 + Math.PI * 2 - 2.8) * t;
      bend = -0.6 * Math.sin(t * Math.PI);
    }
    const dir = (r, q) => [r * Math.sin(q), r * Math.cos(q)];
    const sh = dir(6, a), hp = dir(15, a), kn = dir(6, a + bend), ft = dir(11.5, a + bend * 1.2);
    const Sx = gx + sh[0], Sy = gy + sh[1], Px = gx + hp[0], Py = gy + hp[1];
    const Kx = Px + kn[0], Ky = Py + kn[1], Ex = Px + ft[0], Ey = Py + ft[1];
    part(() => {
      seg(Px, Py, Kx, Ky, 3, 2.3, 0.92);
      seg(Kx, Ky, Ex, Ey, 2.2, 1.7, 0.92);
      line(Px, Py, Kx, Ky, 0.45, 1);
      ell(Ex, Ey, 1.9, 1.9, 1);
    });
    part(() => {
      seg(Sx, Sy, Px, Py, 4.5, 3.5, (x, y, t) => (t > 0.38 && t < 0.54) ? 1 : (t > 0.6 && t < 0.66) ? 1 : 0.18);
      seg(Sx - 1, Sy - 1, (Sx + Px) / 2 - 1, (Sy + Py) / 2 - 1, 0.6, 0.6, 0.8);
    });
    const up = dir(1, a + Math.PI / 2);
    const hx = Sx + up[0] * 6, hy = Sy + up[1] * 6;
    part(() => {
      ell(hx, hy, 4.7, 4.7, 0.8, 1.2);
      ell(hx - 0.4, hy - 2.2, 4.7, 3, 0.05, 0.45);
      ell(hx - 4.4, hy - 1.6, 2.3, 2.3, 0.05, 0.5);
      line(hx - 2.6, hy - 2.7, hx - 0.4, hy - 4, 1, 1);
    });
    seg(hx + 1, hy + 0.6, hx + 1, hy + 1.4, 0.7, 0.7, 0);
    seg(hx + 3.5, hy + 0.6, hx + 3.5, hy + 1.4, 0.7, 0.7, 0);
    line(hx + 1.6, hy + 3.4, hx + 3, hy + 3.4, 0, 1);
    part(() => { seg(gx, gy, Sx, Sy, 1.5, 1.8, 0.92); ell(gx, gy, 1.9, 1.9, 1); });
    const puff = (x, y, k) => {
      if (k < 0 || k > 8) return;
      over(() => {
        for (let n = 0; n < 9; n++) {
          const q = n * 0.7, r = 3 + k * (0.8 + (n % 3) * 0.35);
          const s = k < 3 ? 1.3 : 0.8;
          ell(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.7 + k * 0.4, s, s, n % 2 ? 1 : 0.85);
        }
      });
    };
    puff(HX, HY, f - 24); puff(LX, LY, f - 34); puff(HX, HY, f < 8 ? f : -1);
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
return uneven_bars_mono;
},
function(){
const princess_cake_mono = (() => {
  // 緑の丸いプリンセスケーキ 1bit 12fps 48コマ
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
    const o = ease(f, 8, 18) - ease(f, 34, 44);
    const cx = 30, base = 50, R = 23, H = 27;
    const top_ = x => base - H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x - cx) / R, 2.4)));
    part(() => { ell(34, 54, 30, 9, 0.75, 1.1); });
    ring(34, 53.5, 25, 6.5, 0.8, 0.1);
    // マジパンは中間の濃さ、断面はクリームと層
    const marzipan = (x, y) => {
      const nx = (x - cx) / R, ny = (y - base) / H;
      return clamp(0.66 - 0.28 * nx - 0.42 * ny - (nx * nx + ny * ny > 0.8 ? 0.34 : 0)) * 0.9 + 0.05;
    };
    const inside = (x, y, X, Y) => {
      const d = y - top_(x);
      if (d < 1.2) return 0.55;
      if (d < 2) return 0;
      if (y < 34) return 1;
      if (y < 37) return 0.12;
      if (y < 40) return rnd(X >> 1, Y >> 1) > 0.8 ? 0.45 : 0.85;
      if (y < 43) return 1;
      if (y < 45) return 0.2;
      return rnd(X >> 1, Y >> 1) > 0.8 ? 0.45 : 0.85;
    };
    const dome = (x0, x1, fill, dx, dy) => {
      const pts = [];
      const bot = x => base + 3 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / R, 2)));
      const n = Math.max(2, Math.ceil(x1 - x0));
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; pts.push([x + dx, top_(x) + dy]); }
      for (let i = n; i >= 0; i--) { const x = x0 + (x1 - x0) * i / n; pts.push([x + dx, bot(x) + dy]); }
      poly(pts, (x, y, X, Y) => fill(x - dx, y - dy, X, Y));
    };
    const cut = 38;
    part(() => {
      dome(7, cut - 0.5, marzipan, 0, 0);
      if (o > 0.02) dome(cut - 6, cut - 0.5, inside, 0, 0);
      else dome(cut - 1, 53, marzipan, 0, 0);
    });
    if (o > 0.02) {
      const dx = Math.round(o * 11 * 2) / 2, dy = Math.round(o * 4 * 2) / 2;
      part(() => {
        dome(cut - 0.5, cut + 5.5, inside, dx, dy);
        dome(cut + 5.5, 53, marzipan, dx, dy);
      });
      line(cut + 5.5 + dx, top_(cut + 5.5) + 1 + dy, cut + 5.5 + dx, 51 + dy, 0);
    } else {
      line(cut, top_(cut) + 1, cut, 52, 0);
      line(cut + 1, top_(cut) + 2, cut + 1, 51, 1, 1);
    }
    for (const [x, y] of [[16, 34], [22, 29], [13, 43], [26, 44], [19, 47], [33, 30], [10, 47], [31, 38]]) dot(x, y, 1);
    part(() => {
      poly([[16, 28], [24, 20.5], [28, 26], [22, 30]], 0.3);
      poly([[33, 24], [42, 19.5], [44, 26], [37, 29]], 0.45);
      line(18, 27.5, 25, 24, 1, 1); line(35, 25.5, 41, 22, 1, 1);
    });
    part(() => { ell(29, 21, 8.3, 6.8, 0.75, 1.2); });
    ring(29, 20.5, 5.8, 4.5, 0.9, 0);
    ring(30, 20, 3.2, 2.6, 0.9, 0);
    ell(30.3, 19.8, 1, 0.8, 0);
    path([[22, 23], [25.5, 26.2], [30, 26.6]], 0);
    path([[33, 25], [36, 22]], 0);
    for (let x = 12; x <= 34; x += 7) {
      const y = base + 3 * Math.sqrt(1 - Math.pow((x - cx) / R, 2));
      part(() => {
        ell(x, y, 3.4, 2.8, 0.7, 1.3);
        poly([[x - 1.8, y - 1.6], [x, y - 4.2], [x + 1.6, y - 1.6]], 1);
      });
      line(x - 1.5, y + 1.2, x + 0.5, y - 1, 0, 1);
    }
    const k = f % 24;
    if (k < 8) spark(16, 24, k < 4 ? 2.4 : 1.2);
    if (o > 0.9) spark(56, 24, f % 4 < 2 ? 3.4 : 2.2);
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
return princess_cake_mono;
},
function(){
const detection_eye_mono = (() => {
  // 発見される度合いの目 1bit 12fps 48コマ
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
    const p = ease(f, 4, 30) - ease(f, 43, 47);
    const full = f >= 30 && f < 43;
    const sx = full ? (f % 2 ? 0.5 : -0.5) : 0;
    const cx = 34 + sx, cy = 34;
    part(() => {
      ring(cx, cy, 28.5, 28.5, 6.5, (x, y, q) => {
        let a = (q + Math.PI / 2) / (Math.PI * 2);
        if (a < 0) a += 1;
        const d = Math.hypot(x - cx, y - cy);
        if (a <= p + 0.001 && p > 0.02) {
          // 満ちるほど模様が濃い黄から白熱へ
          if (full) return f % 4 < 2 ? 1 : (d > 25.5 ? 0.2 : 0.75);
          if (d > 26.8) return 1;
          return a < 0.4 ? 0.82 : a < 0.7 ? 0.95 : 1;
        }
        return d > 26.5 ? 0.3 : 0.12;
      });
    });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + Math.PI / 8;
      line(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, cx + Math.cos(a) * 28.5, cy + Math.sin(a) * 28.5, 0, 3);
    }
    const open = ease(f, 6, 30) - ease(f, 42, 47);
    part(() => {
      ell(cx, cy, 19.5, 19.5, 0.02, 0.3);
      ring(cx, cy, 18, 18, 0.6, 1);
    });
    const h = 11 * open;
    if (h < 1.5) {
      const pts = [];
      for (let x = -14; x <= 14; x += 2) pts.push([cx + x, cy + 4 * (1 - x * x / 196)]);
      path(pts, 1, 5);
      for (const x of [-10, -4, 4, 10]) seg(cx + x, cy + 4.6, cx + x * 1.3, cy + 10, 0.9, 0.6, 1);
    } else {
      const lid = x => h * Math.max(0, 1 - Math.pow((x - cx) / 16, 2));
      const up = [], lo = [];
      for (let x = -16; x <= 16; x += 2) {
        up.push([cx + x, cy - lid(cx + x)]);
        lo.push([cx + x, cy + lid(cx + x) * 0.85]);
      }
      part(() => {
        poly(up.concat(lo.slice().reverse()), (x, y) => {
          const r = Math.hypot(x - cx, y - cy);
          if (r < 8) {
            if (full) return r < 3 ? 1 : r < 4 ? 0 : r < 6 ? 0.85 : 0.25;
            if (r > 7) return 0;
            if (r < 3 + p) return 0;
            const q = Math.atan2(y - cy, x - cx);
            return Math.floor(q * 4) % 2 ? 0.6 - p * 0.25 : 0.4 - p * 0.2;
          }
          return y < cy - lid(x) + 2.2 ? 0.55 : 1;
        });
      });
      path(up.map(q => [q[0], q[1] - 2]), 1, 3);
      path(lo.map(q => [q[0], q[1] + 1.8]), 0.8, 1);
      if (!full && h > 5) { rect(cx - 3, cy - 4, 2, 2, 1); dot(cx + 3, cy + 3, 1); }
    }
    if (full) {
      spark(cx - 3, cy - 3, f % 4 < 2 ? 5.5 : 3.5);
      over(() => {
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI / 2 + Math.PI / 4;
          const r = 29.5 + (f % 2);
          seg(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, 34 + Math.cos(a) * (r + 6), 34 + Math.sin(a) * (r + 6), 1.3, 0.7, f % 4 < 2 ? 1 : 0.6);
        }
      });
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
return detection_eye_mono;
},
function(){
const monk_spade_mono = (() => {
  // 武僧の月牙鏟 1bit 12fps 48コマ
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
    const spin = Math.PI * 2 * ease(f, 14, 38);
    const a = -0.9 + spin;
    const jing = f < 14 || f >= 38 ? Math.sin(f * Math.PI / 3) * 2 : 0;
    const c = Math.cos(a), s = Math.sin(a);
    xf(a, 34, 34);
    part(() => {
      rect(13, 33, 42, 3, (x, y) => y < 33.6 ? 0.95 : y > 34.6 ? 0.2 : 0.55);
      for (const x of [15, 24, 42, 51]) {
        rect(x, 31.5, 3, 6, (px, py) => py < 33.5 ? 1 : py > 35.5 ? 0.3 : 0.75);
        line(x + 1, 32, x + 1, 36.5, 0, 1);
      }
      rect(29, 32.5, 10, 4, (x, y) => ((x + y) % 2.4 < 1.2) ? 0.85 : 0.1);
    });
    part(() => {
      poly([[53, 31], [56, 32], [62, 23.5], [65.5, 29], [66.5, 34], [65.5, 39], [62, 44.5], [56, 36], [53, 37]],
        (x, y) => x > 63 ? 1 : y < 31 ? 0.9 : y > 37 ? 0.42 : 0.7);
      path([[57, 33], [62, 26.5]], 1); path([[57, 35], [62, 41.5]], 0, 1);
      line(55, 34, 61, 34, 0, 1);
      ell(60, 34, 2.1, 2.1, 0.1, 0.6);
    });
    part(() => {
      rect(0, 22, 24, 25, (x, y) => {
        const d1 = Math.hypot(x - 12, y - 34), d2 = Math.hypot(x - 3, y - 34);
        if (d1 > 10.8 || d2 < 9.8) return null;
        return d2 < 11.6 ? 1 : y < 30 ? 0.88 : y > 39 ? 0.42 : 0.68;
      });
      rect(10, 31.5, 5, 6, 0.8);
      line(12, 32, 12, 36.5, 0, 1);
      dot(11, 33, 1);
    });
    xf();
    const hang = (lx, side) => {
      const bx = 34 + (lx - 34) * c - side * 4 * s, by = 34 + (lx - 34) * s + side * 4 * c;
      const x = bx + side * jing * 0.5, y = by + 3;
      part(() => ring(x, y, 3.7, 3.9, 1.5, (px, py) => py < y ? 1 : 0.55));
    };
    hang(51, 1); hang(47, -1); hang(17, 1); hang(22, -1);
    if (spin > 0.3 && spin < 6) {
      over(() => {
        for (let k = 0; k < 14; k++) {
          const q = a - 0.35 - k * 0.07;
          if (k % 4 !== 3) {
            const sz = k < 5 ? 0.9 : 0.55;
            ell(34 + Math.cos(q) * 30, 34 + Math.sin(q) * 30, sz, sz, 1);
            ell(34 - Math.cos(q) * 30, 34 - Math.sin(q) * 30, sz, sz, 1);
          }
        }
      });
    } else {
      const k = f % 12;
      if (k < 5) {
        const x = 34 + c * 16, y = 34 + s * 16;
        spark(x + 10, y + 6, k < 3 ? 2.4 : 1.2);
        over(() => { line(52, 50, 55, 53, 1); line(56, 47, 60, 48, 1); });
      }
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
return monk_spade_mono;
},
function(){
const chloroplast_mono = (() => {
  // 光合成する葉緑体 1bit 12fps 48コマ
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

  const bg = mk();
  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const b = Math.round(Math.sin(ph) * 2) / 2;
    // 膜は一度だけ描き、上下の揺れは行をずらして写す
    if (bg.x1 < 0) {
      cur = bg;
      part(() => ell(33, 39, 29.5, 21.5, 0.15, 0.75));
      ring(33, 39, 27, 19, 0.7, 0);
      ell(33, 39, 26.2, 18.2, 0.1);
      ell(34, 40, 25, 17, (x, y, X, Y) => rnd(X >> 1, Y >> 1) > 0.93 ? 0.9 : 0.68);
      path([[14, 40], [27, 37], [40, 37], [54, 36]], 0);
      path([[16, 46], [33, 47], [50, 46]], 0);
      cur = main;
    }
    const dy = Math.round(b * K);
    for (let y = bg.y0; y <= bg.y1; y++) {
      for (let x = bg.x0; x <= bg.x1; x++) {
        const v = bg.t[y * S + x];
        if (v >= 0) main.t[(y + dy) * S + x] = v;
      }
    }
    grow(main, bg.x0, bg.y0 + dy, bg.x1, bg.y1 + dy);
    const stacks = [[15, 5], [27, 7], [40, 6], [51, 4]];
    stacks.forEach(([x, n], s) => {
      const lit = (f + 48 - s * 12) % 48 < 12;
      const bottom = 45 + b + (s === 1 ? 7 : s === 2 ? 5 : 1);
      for (let k = 0; k < n; k++) {
        const y = bottom - k * 3;
        part(() => {
          ell(x, y, 5.8, 2.3, lit ? 0.75 : 0.22);
          ell(x, y - 0.8, 4.8, 1.3, lit ? 1 : 0.62);
        });
        line(x - 3.5, y - 0.9, x + 1.5, y - 0.9, 1, lit ? 2 : 1);
      }
      if (lit) spark(x + 4, bottom - n * 3 + 2, (f + 48 - s * 12) % 48 < 6 ? 3.4 : 1.4);
    });
    stacks.forEach(([x, n], s) => {
      const k = (f + 48 - s * 12 + 10) % 48;
      if (k < 12) {
        const t = k / 11;
        const ty = 44 - n * 3 + (s === 1 ? 7 : s === 2 ? 5 : 1);
        const px = x - 12 * (1 - t), py = 7 + (ty - 7) * t;
        over(() => { line(px - 4.5, py - 6.5, px - 2, py - 3, 1); ell(px, py, 3, 3, 0.55, 1.3); dot(px - 1, py - 1, 1); });
      }
    });
    for (let n = 0; n < 5; n++) {
      const k = (f + n * 10) % 48;
      const x = 48 + (n % 3) * 5 + Math.sin(k / 5 + n) * 2;
      const y = 30 - k * 0.5;
      const r = 1.6 + k / 24;
      over(() => { ring(x, y, r + 0.6, r + 0.6, 1, 1); dot(x - 1, y - 1, 1, 1); });
    }
    part(() => ell(10, 10, 5.8, 5.8, 0.75, 1.35));
    over(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + (f % 12) / 12 * Math.PI / 4;
        line(10 + Math.cos(a) * 7.5, 10 + Math.sin(a) * 7.5, 10 + Math.cos(a) * 9, 10 + Math.sin(a) * 9, 1);
      }
    });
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
return chloroplast_mono;
},
function(){
const chef_toque_mono = (() => {
  // 背高のコック帽 1bit 12fps 48コマ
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
    const s = Math.sin(ph * 2) * 1.8, q = Math.round(Math.sin(ph * 2 + 1) * 2) / 2;
    part(() => {
      ell(21 + s, 22 + q, 11.2, 11.2, 0.58, 1.3);
      ell(47 + s, 22 - q, 11.2, 11.2, 0.58, 1.3);
    });
    part(() => ell(34 + s * 1.4, 17 - q, 13.3, 12.2, 0.68, 1.35));
    path([[27 + s * 1.4, 22 - q], [29 + s, 26]], 0, 1);
    path([[42 + s * 1.4, 21 - q], [40 + s, 26]], 0, 1);
    part(() => {
      poly([[18, 46], [13 + s * 0.6, 27], [23 + s, 24], [34 + s, 28], [45 + s, 24], [55 + s * 0.6, 27], [50, 46]], (x, y) => {
        const u = (x - 34 - s * (46 - y) / 30) / (16 + (46 - y) * 0.25);
        const k = Math.floor((u + 1) * 5);
        const frac = (u + 1) * 5 - k;
        if (frac < 0.14 && y > 29.5) return 0.1;
        const shade = u > 0.55 ? 0.25 : 0;
        return (frac > 0.65 ? 0.72 : frac > 0.4 ? 1 : 0.96) - shade;
      });
    });
    line(24 + s, 25, 27 + s, 30, 0, 1); line(45 + s, 25, 42 + s, 30, 0, 1);
    part(() => {
      rect(17, 46, 34, 13, (x) => x < 21 ? 0.95 : x > 45 ? 0.55 : x > 39 ? 0.82 : 1);
      ell(34, 59, 17, 3, 0.55, 1.05);
    });
    line(17, 47, 50, 47, 0, 3); line(18, 54.5, 49, 54.5, 0);
    for (let x = 22; x < 48; x += 6) { line(x, 49, x, 53, 0, 1); line(x + 1, 49.5, x + 1, 53, 0.7, 1); }
    // 湯気
    for (const [x0, off] of [[6, 0], [62, 24]]) {
      const k = (f + off) % 48;
      const y = 46 - k * 0.55;
      const pts = [];
      for (let n = 0; n < 12; n += 1) pts.push([x0 + Math.sin((n + k) / 2.6) * 2.4, y - n]);
      over(() => path(pts, 1, 3));
    }
    for (const [x, y, off] of [[8, 12, 0], [58, 8, 12], [61, 34, 24], [6, 38, 36]]) {
      const k = (f + off) % 48;
      spark(x, y, k < 20 ? (k < 4 || k > 15 ? 1.4 : k < 8 || k > 11 ? 3.2 : 4.4) : 1);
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
return chef_toque_mono;
}
]);
