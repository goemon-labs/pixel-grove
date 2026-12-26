window.pixelBatch("5921-mono",[
function(){
const bubble_platform_mono = (() => {
  // ぷかぷか浮かぶ泡の足場 1bit 12fps 48コマ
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
    const bubble = (x, y, rx, ry) => {
      under(() => {
        ell(x, y, rx, ry, (px, py, X, Y) => {
          const d = Math.hypot((px - x) / rx, (py - y) / ry);
          if (d < 0.55) return null;
          const g = d > 0.78 ? 2 : 4;
          return (X % g === 0 && Y % g === 0) ? (d > 0.78 ? 0 : 0.35) : (d > 0.78 ? 1 : null);
        });
      });
      over(() => {
        // 虹色の膜は回る濃淡の帯で表す
        ring(x, y, rx + 0.4, ry + 0.4, 2.1, (px, py, q) => {
          const k = Math.floor((q / (Math.PI * 2) + 1 + f / 48) * 8) % 4;
          return [1, 0.55, 1, 0.2][k];
        });
        ring(x, y, rx - 3.5, ry - 3, 0.9, (px, py, q) => q > 0.3 && q < 2 ? 1 : q > -2.9 && q < -2 ? 0.55 : null);
        seg(x - rx * 0.55, y - ry * 0.25, x - rx * 0.25, y - ry * 0.58, 1.3, 1.3, 1);
        ell(x - rx * 0.62, y + 1, 0.9, 0.9, 1);
        ell(x + rx * 0.45, y + ry * 0.45, 0.9, 0.9, 1);
      });
    };
    const j = (f % 24) / 24;
    const air = j < 0.25 ? 0 : Math.sin((j - 0.25) / 0.75 * Math.PI);
    const press = j < 0.25 ? Math.sin(j / 0.25 * Math.PI) : 0;
    const by = 48 + press * 4;
    bubble(18, by + Math.sin(ph), 15 + press * 1.5, 12 - press * 2.5);
    bubble(51, 39 + Math.sin(ph + 2) * 2, 13, 12);
    const cx = 33, cy = 14 + Math.sin(ph + 4) * 1.5;
    if (f < 26) bubble(cx, cy, 11, 10);
    else if (f < 32) {
      const d = f - 26;
      over(() => {
        for (let n = 0; n < 10; n++) {
          const a = n * Math.PI / 5;
          const r = 10 + d * 1.4, l = 2.5 - d * 0.3;
          seg(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, cx + Math.cos(a) * (r + l), cy + Math.sin(a) * (r + l) * 0.85, 0.9, 0.9, n % 2 ? 1 : 0.6);
        }
      });
      if (d < 3) spark(cx, cy, 5.4 - d);
    } else if (f >= 36) {
      const s = ease(f, 36, 47);
      bubble(cx, cy, 4 + 7 * s, 3.5 + 6.5 * s);
    } else {
      spark(cx, cy, 2.4);
    }
    const top_ = by - (12 - press * 2.5) - 5;
    const y = top_ - air * 9;
    const x = 18;
    part(() => {
      line(x - 2, y + 5 - press, x - 2, y + 7.4 - press, 0.3, 3); line(x + 2, y + 5 - press, x + 2, y + 7.4 - press, 0.3, 3);
      ell(x, y, 6.6, 6.1 - press, 0.55, 1.25);
      seg(x - 4.5, y, x - 9, y - 1 - air * 3, 2.2, 1, 0.7);
      poly([[x + 5, y - 1.5], [x + 10.5, y + 1], [x + 5, y + 3.2]], 0.4);
      line(x - 1, y - 8 + press, x + 1, y - 5.5 + press, 0.8, 3);
    });
    path([[x - 4, y + 1], [x - 2, y + 2.8], [x + 1, y + 2]], 0, 1);
    ell(x + 2, y - 2, 1.5, 1.9, 0); dot(x + 1.6, y - 2.6, 1);
    for (let n = 0; n < 3; n++) {
      const k = (f + n * 16) % 48;
      const px = [39, 62, 34][n] + Math.sin(k / 6) * 2, py = 62 - k * 0.45;
      over(() => { ring(px, py, 2.7, 2.7, 1.1, 1); dot(px - 0.8, py - 0.8, 1, 1); });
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
return bubble_platform_mono;
},
function(){
const ship_figurehead_mono = (() => {
  // 船首の女神像 1bit 12fps 48コマ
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
    const wind = Math.sin(ph * 2);
    part(() => {
      poly([[3, 27], [14, 29], [24, 34], [36, 38], [44, 37], [38, 46], [30, 56], [22, 62], [3, 62]], (x, y) => {
        const v = y - x * 0.18;
        if (v % 7 < 0.7) return 0;
        if (Math.floor(v * 2 + Math.sin(x / 2.5) * 1.6) % 6 === 0) return 0.2;
        return v < 33 ? 0.72 : v < 46 ? 0.5 : 0.32;
      });
      for (const [x, y] of [[5, 34], [20, 40], [9, 52], [27, 49]]) { ell(x, y, 0.9, 0.9, 0); dot(x - 0.3, y - 0.3, 1, 1); }
    });
    part(() => { seg(3, 27, 15, 29, 1.9, 1.9, 0.85); seg(15, 29, 36, 39, 1.9, 1.9, 0.85); });
    line(3, 26, 15, 28, 1); line(15, 28, 35, 38, 1);
    for (const [x, y] of [[8, 40], [17, 45]]) part(() => { ell(x, y, 3.7, 3.7, 0.4, 1.2); ell(x, y, 2.1, 2.1, 0.05); dot(x - 0.6, y - 0.6, 1); });
    part(() => { seg(30, 36, 62, 27, 2.1, 1.1, 0.4); line(34, 34.4, 60, 27, 1, 1); });
    part(() => {
      ring(35, 44, 6.1, 6.1, 2.4, 0.9); ell(35, 44, 2, 2, 0.5, 1.2);
      seg(29, 45, 24, 56, 1.5, 0.8, 0.65);
    });
    part(() => {
      seg(43, 15, 32, 17 + wind * 1.5, 5.6, 4.1, 0.66);
      seg(32, 17 + wind * 1.5, 22, 15 - wind * 2, 4.1, 1, 0.66);
      seg(41, 18, 31, 24 + wind, 4.1, 2.6, 0.85);
      seg(31, 24 + wind, 23, 23 + wind * 2.5, 2.6, 0.8, 0.85);
      path([[40, 13], [33, 14.5 + wind], [25, 15 - wind]], 1);
      path([[40, 16], [32, 18.5 + wind * 1.5], [25, 17 - wind]], 0, 1);
      path([[39, 20.5], [31, 23 + wind], [25, 23 + wind * 2]], 0, 1);
      path([[38, 19], [31, 22 + wind]], 1);
    });
    part(() => {
      poly([[42, 22], [52, 24], [50, 32], [44, 42], [39, 46], [30, 40], [34, 32]], (x, y) => x - y * 0.4 > 34 ? 0.55 : x - y * 0.4 > 27 ? 0.3 : 0.14);
      path([[40, 32], [35, 40]], 0); path([[45, 33], [40, 44]], 0); path([[47, 30], [45, 38]], 1, 1);
    });
    path([[30, 40], [39, 46], [44, 42]], 1, 3); path([[31, 38.6], [39, 44]], 0.7, 1);
    line(43, 32, 49, 31, 1, 3);
    part(() => { seg(47, 22, 48, 27, 3.7, 3.5, 0.4); });
    path([[44, 23], [48, 26.5], [51, 23]], 1, 2);
    part(() => { seg(45, 25, 39, 31, 2.3, 1.9, 0.96); seg(39, 31, 33, 33, 1.9, 1.5, 0.96); });
    ring(39, 31, 2.5, 2.5, 0.8, 0);
    part(() => {
      ell(49, 16, 6.6, 7.1, 0.82, 1.25);
      poly([[41, 15], [43, 8], [50, 6.5], [56, 11], [56, 15], [51, 11], [46, 13], [44, 20]], (x, y) => y < 10 ? 0.92 : 0.68);
    });
    path([[50.5, 15.6], [52, 16.2], [53.5, 15.8]], 0);
    dot(53, 17.4, 0);
    for (const x of [50.5, 51.5]) dot(x, 19, 0.5, 1);
    line(52.5, 21, 54, 21, 0, 2);
    path([[44, 11], [49, 8.8], [53.5, 9.5]], 0.1, 1);
    ell(50, 8, 1.7, 1.7, 0); dot(49.6, 7.6, 1);
    part(() => {
      const top_ = x => 58 + Math.sin(x / 4.5 - ph * 3) * 2 - (x > 24 && x < 38 ? 3 : 0);
      const pts = [];
      for (let x = 3; x <= 62; x += 1) pts.push([x, top_(x)]);
      pts.push([62, 63.5], [3, 63.5]);
      poly(pts, (x, y) => {
        const d = y - top_(x);
        return d < 1.3 ? 1 : d < 2.4 ? 0.7 : y > 61 ? 0.18 : 0.42;
      });
    });
    for (let n = 0; n < 11; n++) {
      const k = (f + n * 7) % 16;
      const dir = n % 2 ? 1 : -0.6;
      const x = 32 + dir * (k * (0.9 + (n % 3) * 0.45)) + (n % 4);
      const y = 57 - k * (2 - (n % 3) * 0.3) + k * k * 0.11;
      over(() => { const r = k < 9 ? 1.1 : 0.6; ell(x, y, r, r, 1); });
    }
    if (f % 24 < 8) spark(36, 41, f % 24 < 4 ? 3.4 : 1.4);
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
return ship_figurehead_mono;
},
function(){
const darbuka_mono = (() => {
  // 杯形太鼓ダラブッカ 1bit 12fps 48コマ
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
    const lit = Math.floor(f / 4) % 3;
    const beat = f % 6;
    part(() => {
      const prof = y => y < 34 ? 19 - Math.pow((y - 24) / 10, 2) * 2 : y < 44 ? 17 - (y - 34) * 0.95 : y < 52 ? 7.5 : 7.5 + (y - 52) * 0.85;
      const l = [], r = [];
      for (let y = 26; y <= 61; y++) { l.push([31 - prof(y), y]); r.push([31 + prof(y), y]); }
      poly(l.concat(r.reverse()), (x, y) => {
        const u = (x - 31) / prof(y);
        return u < -0.75 ? 0.55 : u < -0.45 ? 0.92 : u < 0.25 ? 0.66 : u < 0.7 ? 0.38 : 0.2;
      });
      ell(31, 60.5, 15.2, 3.6, 0.25, 0.85);
    });
    const band = (y, h, r) => {
      rect(31 - r, y, r * 2 + 1, h, (x) => x > 31 + r * 0.6 ? 0.45 : x < 31 - r * 0.6 ? 1 : 0.9);
      line(31 - r, y - 0.6, 31 + r, y - 0.6, 0); line(31 - r, y + h - 0.4, 31 + r, y + h - 0.4, 0);
    };
    band(28, 2, 18); band(41, 2, 9.5); band(50, 2, 7.5); band(57, 2, 11.5);
    [16, 24, 31, 38, 46].forEach((x, n) => {
      const on = n % 3 === lit;
      poly([[x - 3.5, 35.5], [x, 30.8], [x + 3.5, 35.5], [x, 40]], 0);
      poly([[x - 2.2, 35.5], [x, 32.5], [x + 2.2, 35.5], [x, 38.4]], on ? 1 : 0.45);
      ell(x, 35.5, 0.9, 0.9, on ? 0 : 1);
    });
    for (let n = 0; n < 5; n++) line(25 + n * 3 + (n > 2 ? 1 : 0), 45, 25 + n * 3 + (n > 2 ? 1 : 0), 48, n % 3 === lit ? 1 : 0, 3);
    for (let n = 0; n < 4; n++) {
      const on = n % 3 === lit;
      poly([[21.5 + n * 5, 56], [24 + n * 5, 52.5], [26.5 + n * 5, 56]], on ? 1 : 0.05);
    }
    for (let x = 15; x < 48; x += 4) ell(x + 0.5, 30.5, 0.8, 0.8, (x >> 2) % 3 === lit ? 1 : 0);
    part(() => { ell(31, 24, 20.2, 8.2, 0.2, 0.8); });
    part(() => { ell(31, 23, 18, 6.6, 0.9, 1.1); });
    ring(31, 23, 10.5, 3.8, 0.6, 0.55);
    for (let x = 14; x <= 48; x += 6) { const y = 24 + 7 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 31) / 20, 2))); ell(x, y - 0.5, 0.9, 0.9, 0); }
    part(() => {
      seg(63, 6, 52, 9, 4.6, 3.7, (x, y) => Math.floor(x + y) % 3 === 0 ? 0.55 : 0.2);
      ell(49, 11, 6.1, 5.1, 0.75, 1.15);
    });
    const hit = Math.floor(f / 6) % 4;
    for (let n = 3; n >= 0; n--) {
      const k = (f - n * 2 + 48) % 8;
      const d = k < 2 ? 1 : k === 2 || k === 7 ? 0.5 : 0;
      const bx = 45 + n * 2.6, by = 10 + n * 1.4;
      const tx = 25 + n * 5.5, ty = 14 + d * 7 + n * 0.8;
      part(() => {
        const mx = (bx + tx) / 2, my = (by + ty) / 2 - 4;
        seg(bx, by, mx, my, 2.5, 2.1, 0.92);
        seg(mx, my, tx, ty, 2.1, 1.8, 1);
        ell(tx - 0.6, ty + 0.2, 0.9, 0.9, 0.55);
      });
      if (k < 2) over(() => { ring(tx, 23 + n * 0.3, 4 + k * 2, 2 + k, 0.9, 0.1); });
    }
    part(() => seg(50, 14, 43, 17 + (hit % 2), 2.5, 1.8, 0.9));
    const note = (x, y) => { over(() => { ell(x, y, 2.2, 1.7, 1); line(x + 1.8, y, x + 1.8, y - 6.5, 1); path([[x + 1.8, y - 6.5], [x + 4.4, y - 4]], 1, 3); }); };
    note(7, 18 - (f % 24) / 3);
    note(59, 40 - ((f + 12) % 24) / 3);
    if (beat < 3) over(() => { line(8, 27, 5, 25, 1); line(10, 33, 6, 34, 1); });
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
return darbuka_mono;
},
function(){
const sushi_rice_robot_mono = (() => {
  // シャリ玉の成形ロボ 1bit 12fps 48コマ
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
    const c = f % 16;
    const PX = 45, PY = 55, RX_ = 16, RY_ = 5.5;
    part(() => {
      poly([[7, 24], [10, 21], [34, 21], [37, 24], [37, 60], [7, 60]], (x, y) => x < 11 ? 1 : x > 31 ? 0.66 : y < 25 ? 1 : 0.9);
      rect(9, 60, 6, 3, 0.2); rect(29, 60, 6, 3, 0.2);
    });
    part(() => {
      poly([[10, 6], [32, 6], [30, 20], [12, 20]], 1);
      poly([[12, 11], [18, 9], [25, 12], [31, 10], [30, 20], [12, 20]], (x, y, X, Y) => (((X + (Y >> 2) * 3) % 6 < 2) && Y % 4 < 2) ? 0.2 : 0.86);
    });
    line(13, 8, 14, 17, 1, 3); dot(16, 8, 1);
    part(() => { rect(8, 3, 26, 4, (x, y) => y < 4.6 ? 0.5 : 0.15); });
    line(10, 3.6, 30, 3.6, 1, 1);
    part(() => { rect(11, 20, 20, 3, 0.55); });
    part(() => { rect(11, 28, 20, 10, 0.08); });
    for (let n = 0; n < 3; n++) rect(13 + n * 6, 30, 4, 3, Math.floor(f / 8) % 3 === n ? 1 : 0.35);
    line(13, 35.5, 28, 35.5, 0.45); line(13, 35.5, 13 + (c / 15) * 15, 35.5, 1, 3);
    part(() => { ell(15, 45, 3.5, 3.5, 0.15, 0.8); dot(14, 44, 1); });
    part(() => { ell(25, 45, 3.5, 3.5, 0.35, 1.1); });
    line(9, 52, 34, 52, 0, 1);
    for (let x = 12; x < 34; x += 4) line(x, 55, x, 57.5, 0, 2);
    part(() => {
      poly([[35, 30], [51, 30], [53, 36], [53, 39], [39, 39], [35, 38]], (x, y) => y < 33 ? 0.92 : 0.6);
      rect(42, 39, 9, 2, 0.1);
    });
    part(() => {
      ell(PX, PY + 2, RX_ + 3, RY_ + 2.5, 0.35, 0.7);
      ell(PX, PY, RX_ + 3, RY_ + 2, 0.6, 0.95);
    });
    ring(PX, PY, RX_ - 3, RY_ - 1, 0.7, 0.1);
    for (let n = 0; n < 6; n++) {
      const a = n * Math.PI / 3 + f * Math.PI / 24;
      ell(PX + Math.cos(a) * (RX_ + 0.8), PY + Math.sin(a) * (RY_ + 0.5), 1.2, 0.9, 0);
    }
    const rice = (x, y, sq) => {
      part(() => { ell(x, y, 5.7 + sq, 4.1 - sq, 0.85, 1.25); });
      for (const [dx, dy] of [[-2.5, 0.5], [0.5, 1.5], [2.5, -0.5], [-0.5, -1]]) line(x + dx, y + dy, x + dx + 0.8, y + dy - 0.3, 0.35, 1);
    };
    const step = ease(f % 16, 9, 16);
    const balls = [];
    for (let k = 1; k <= 3; k++) {
      const a = -Math.PI / 2 + (k + step) * Math.PI / 2;
      balls.push([PX + Math.cos(a) * 11, PY + Math.sin(a) * 4.5 - 2, 0]);
    }
    if (c >= 7) {
      const ang = -Math.PI / 2 + step * Math.PI / 2;
      balls.push([PX + Math.cos(ang) * 11, PY + Math.sin(ang) * 4.5 - 2, c < 9 ? 1.2 : 0]);
    }
    balls.sort((a, b) => a[1] - b[1]);
    for (const [x, y, sq] of balls) rice(x, y, sq);
    if (c < 7) {
      const y = 41 + Math.max(0, c - 2) * Math.max(0, c - 2) * 0.36;
      rice(46, Math.min(48, y), c < 3 ? -0.3 : 0);
    }
    for (const [x0, off] of [[58, 0], [62, 16], [55, 30]]) {
      const k = (f + off) % 24;
      const y = 46 - k * 0.8;
      const pts = [];
      for (let n = 0; n < 7; n++) pts.push([x0 + Math.sin((n + k) / 2) * 1.6, y - n]);
      over(() => { if (k > 18) { line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], 1); line(pts[4][0], pts[4][1], pts[5][0], pts[5][1], 1); } else path(pts, 1); });
    }
    if (c >= 7 && c < 11) spark(54, 46, 11 - c);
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
return sushi_rice_robot_mono;
},
function(){
const light_box_mono = (() => {
  // 絵を写すトレース台 1bit 12fps 48コマ
  const S16 = 76, PX0 = 1, PY0 = 8, K = 2;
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
    const prog = ease(f, 2, 38);
    const fade = f >= 44 ? (f - 43) / 5 : 0;
    const pulse = f % 24 < 12;
    over(() => {
      for (let k = 0; k < 9; k++) {
        const x = 14 + k * 5;
        if ((k + Math.floor(f / 4)) % 2) line(x, 8, x, 11, 1);
      }
      for (let k = 0; k < 6; k++) {
        const t = k / 6 + 0.05;
        if ((k + Math.floor(f / 4)) % 2) {
          line(9 - t * 6, 18 + t * 34, 11 - t * 6, 18 + t * 34, 1);
          line(59 + t * 6, 18 + t * 34, 57 + t * 6, 18 + t * 34, 1);
        }
      }
    });
    part(() => {
      poly([[4, 53], [64, 53], [62, 58], [6, 58]], (x) => x < 10 ? 0.65 : x > 56 ? 0.15 : 0.35);
      poly([[13, 14], [55, 14], [64, 53], [4, 53]], 0.55);
    });
    poly([[15, 16], [53, 16], [60, 50], [8, 50]], (x, y, X, Y) => (pulse ? X % 4 === 0 && Y % 4 === 0 : (X + Y) % 4 === 0 && X % 2 === 0) ? 0 : 1);
    line(8, 50.5, 60, 50.5, 0); line(15, 16, 8, 50, 0, 1);
    rect(32, 55, 5, 2, 0.8); dot(33, 55, 1);
    part(() => { poly([[20, 19], [50, 19], [55, 47], [14, 47]], 1); });
    path([[46, 19], [46.5, 23], [50.5, 23]], 0.5, 1);
    path([[15.5, 46], [53.5, 46]], 0.75, 2);
    const strokes = [
      [[26, 37], [25, 31], [26, 23], [31, 27], [36, 26], [40, 27], [45, 23], [45, 31], [44, 37], [40, 42], [30, 42], [26, 37]],
      [[30, 33], [31, 31], [32, 33]], [[38, 33], [39, 31], [40, 33]], [[34, 35], [36, 35], [35, 37], [34, 35]],
      [[35, 37], [33, 39], [31, 38]], [[35, 37], [37, 39], [39, 38]], [[29, 36], [20, 35]], [[41, 36], [50, 35]]
    ];
    let total = 0;
    for (const s of strokes) for (let i = 1; i < s.length; i++) total += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    let done = 0, tip = [26, 37];
    for (const s of strokes) {
      for (let i = 1; i < s.length; i++) {
        const a = s[i - 1], b = s[i];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        // 下絵は細い点線
        const n = Math.ceil(len);
        for (let k = 0; k <= n; k += 2) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 0, 1);
        const t = clamp((prog * total - done) / len);
        if (prog * total > done) {
          const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
          line(a[0], a[1], x, y, fade > 0.5 ? 0.5 : 0, fade > 0.5 ? 2 : 3);
          tip = [x, y];
        }
        done += len;
      }
    }
    const back_ = ease(f, 38, 47);
    const px = tip[0] + (26 - tip[0]) * back_ + Math.sin(back_ * Math.PI) * 6;
    const py = tip[1] + (37 - tip[1]) * back_ - Math.sin(back_ * Math.PI) * 6;
    part(() => {
      seg(px + 4, py - 5, px + 14, py - 18, 2.9, 2.9, (x, y) => ((x - px) * 13 + (y - py) * 10) < 0 ? 0.92 : 0.55);
      line(px + 5, py - 5, px + 14, py - 17, 0, 1);
      poly([[px, py], [px + 2, py - 7], [px + 7, py - 3]], 0.85);
      poly([[px, py], [px + 1, py - 3.4], [px + 3.4, py - 2]], 0);
      seg(px + 14, py - 18, px + 15, py - 19.5, 2.9, 2.9, 0.3);
      seg(px + 16, py - 20.5, px + 16.5, py - 21, 2.7, 2.7, 0.7);
    });
    if (f >= 36 && f < 44) spark(19, 22, f < 40 ? 3.4 : 2.2);
    if (f % 12 < 6) spark(57, 41, 2.2);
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
return light_box_mono;
},
function(){
const hydrogen_station_mono = (() => {
  // 水素の充てんスタンド 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  B(6, 56, 57, 6, (x) => (Math.floor(x / 4) % 2 ? 0.3 : 0.55), 1);
  // 丸い貯蔵筒
  part(() => {
    E(50, 20, 10, 8, [0.45, 1]);
    R(40, 20, 21, 33, [0.3, 1]);
    E(50, 52, 10.5, 4, 0.4);
  });
  R(40, 26, 21, 3, (x) => (x < 52 ? 0.35 : 0.1));
  R(40, 45, 21, 3, (x) => (x < 52 ? 0.35 : 0.1));
  E(50, 36, 4.8, 4.8, [0.15, 0.95]);
  D(48.5, 34, 1, 3);
  for (let y = 16; y <= 50; y += 3) D(58, y, 0, 2);
  R(47, 9, 7, 3, 0.4); R(45, 7, 11, 2, 0.8);
  // 給気機
  part(() => {
    B(8, 17, 23, 40, 0.62, 3);
    B(6, 12, 27, 7, 0.42, 3);
  });
  B(11, 21, 17, 25, 0.14, 2);
  const level = Math.min(4, Math.floor(t * 6));
  const spots = [[19, 41.5, 3.6], [15.5, 35.5, 2.8], [22.5, 31.5, 3.2], [17.5, 25.5, 2.9]];
  spots.forEach((s, k) => {
    if (k < level) { E(s[0], s[1], s[2], s[2], [0.7, 1]); D(s[0] - 1, s[1] - 1, 1, 3); D(s[0] + 1, s[1] + 1, 0, 2); }
    else { E(s[0], s[1], s[2], s[2], 0.5, 1); E(s[0], s[1], s[2] - 1, s[2] - 1, 0.1, 0); }
  });
  R(11, 49, 17, 2, 0.15, 0);
  R(13, 52, 4, 3, level >= 4 ? 1 : 0.2); R(19, 52, 4, 3, 0.7);
  R(9, 15, 20, 1, 1, 0);
  // 太いホース（脈打つ）
  const bez = (u) => {
    const v = 1 - u;
    return [v * v * v * 30 + 3 * v * v * u * 43 + 3 * v * u * u * 33 + u * u * u * 40,
      v * v * v * 40 + 3 * v * v * u * 44 + 3 * v * u * u * 66 + u * u * u * 37];
  };
  const pos = (t * 2) % 1;
  const rad = (u) => 2.1 + 1.7 * Math.max(0, 1 - Math.abs(u - pos) / 0.14);
  part(() => {
    for (let k = 0; k <= 40; k++) {
      const u = k / 40, p = bez(u);
      E(p[0], p[1], rad(u), rad(u), rad(u) > 3 ? 0.9 : 0.3);
    }
  });
  for (let k = 2; k < 40; k += 3) { const p = bez(k / 40); D(p[0] - 0.5, p[1] - 0.8, 1, 2); }
  B(37, 31, 7, 9, 0.55, 2); R(39, 27, 3, 4, 0.85);
  if (level >= 4) { spark(58, 9, 5); spark(36, 9, 3); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return hydrogen_station_mono;
},
function(){
const ammit_mono = (() => {
  // 魂を量る冥界獣アメミット 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const breathe = Math.sin(ph * 2) * 0.6;
  const snap = f % 24;
  const open = snap < 10 ? ease(snap / 8) : snap < 12 ? 1 : snap < 13 ? 0.3 : 0;
  // 尾
  part(() => { S(12, 52, 7, 46, 3, 2, 0.35); S(7, 46, 8, 39, 2, 1.2, 0.35); });
  E(8, 37, 2.6, 3.4, 0.15); L(8, 34, 8, 39, 0.8, 1);
  // 河馬の尻（暗いなめし肌）
  part(() => {
    E(18, 47, 12, 12, [0.1, 0.7]);
    E(14, 55, 4, 5, 0.25);
    E(23, 57, 6.5, 4, 0.45);
  });
  for (const x of [20, 23, 26]) D(x, 59.5, 1, 3);
  for (const q of [[11, 45], [15, 41], [13, 50], [19, 50]]) L(q[0], q[1], q[0] + 2, q[1] + 1, 0, 2);
  // 獅子の胸と前脚
  part(() => {
    E(31, 43, 10, 12, [0.4, 1]);
    S(29, 46, 29, 57, 3.3, 3.3, 0.7);
    S(37, 45, 38, 57, 3.5, 3.5, 0.82);
    E(30, 58, 4.5, 3, 0.9); E(40, 58, 4.8, 3, 0.9);
  });
  L(33.3, 47, 33.3, 57, 0, 2);
  for (const x of [28.5, 31.5, 38.5, 41.5]) L(x, 58.5, x, 60.5, 0, 2);
  // たてがみ
  part(() => {
    for (let k = 0; k < 13; k++) {
      const a = k / 13 * TAU;
      E(30 + Math.cos(a) * 9, 29 + Math.sin(a) * 10 + breathe, 4.2, 4.2, 0.3);
    }
    E(30, 29 + breathe, 9.5, 10.5, 0.3);
  });
  for (let k = 0; k < 13; k++) {
    const a = k / 13 * TAU + 0.12;
    for (const r of [0.75, 1.02]) {
      const x = 30 + Math.cos(a) * 9 * r, y = 29 + Math.sin(a) * 10 * r + breathe;
      L(x, y, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6 + 0.6, r > 1 ? 1 : 0, 1);
    }
  }
  // 鰐の頭（下あご）
  rot(open * 0.42, 33, 30, () => {
    P([[31, 28], [52, 30], [52, 33], [45, 35.5], [31, 35.5]], (x, y) => (y > 32.5 ? 0.92 : 0.45));
    for (let x = 37; x <= 49; x += 4) P([[x - 1, 30.5], [x, 27.5], [x + 1, 30.5]], 1, 1);
    for (let x = 36; x <= 48; x += 3) L(x, 33, x, 35, 0, 1);
  }, 0, breathe);
  if (open > 0.3) P([[34, 29 + breathe], [48, 30 + breathe], [46, 30 + breathe + open * 6], [34, 31 + breathe]], 0.08);
  // 上あごと目
  rot(-open * 0.12, 33, 28, () => {
    const scale = (x, y) => ((Math.floor(x / 2.4 + (Math.floor(y / 2) % 2) * 0.5) + Math.floor(y / 2)) % 2 ? 0.55 : 0.82);
    part(() => {
      E(34, 22, 8.5, 8, scale);
      P([[35, 19], [51, 22], [55, 24], [55, 29], [34, 30.5]], (x, y) => (y > 27.5 ? 0.35 : scale(x, y)));
      E(52, 24, 3.5, 3, 0.75);
      E(34, 16, 3.8, 3.5, 0.8);
    });
    D(53, 22.5, 0, 3); D(50.5, 22.5, 0, 2);
    for (let x = 38; x <= 52; x += 4) P([[x - 1.2, 29.5], [x + 1.2, 29.5], [x, 32.2]], 1, 1);
    L(38, 27.5, 54, 27.8, 0, 2);
    E(34, 16, 2.6, 2.4, 1, 1); R(34, 14.5, 1.4, 4, 0, 0); D(33, 15, 1, 1);
    L(30, 13, 38, 14, 0, 2);
  }, 0, breathe);
  // 天秤
  const tilt = 2 * Math.sin(ph);
  part(() => {
    E(55, 59, 7, 2.6, [0.3, 1]);
    R(54, 37, 3, 22, [0.3, 1]);
    E(55.3, 35, 2.4, 2.4, [0.3, 1]);
  });
  S(48, 39 + tilt, 62, 39 - tilt, 1.1, 1.1, 0.75);
  for (const side of [[49, tilt, 0], [60, -tilt, 1]]) {
    const x = side[0], y = 39 + side[1];
    L(x, y + 1, x - 3, y + 10, 0, 1); L(x, y + 1, x + 3, y + 10, 0, 1);
    P([[x - 4, y + 10], [x + 4, y + 10], [x + 2, y + 13], [x - 2, y + 13]], (a, b) => (b < y + 11.2 ? 1 : 0.4));
    if (side[2]) { S(x - 2, y + 8, x + 2, y + 5, 1.5, 1, 1); L(x - 1.5, y + 8, x + 1.5, y + 5.5, 0, 1); }
    else part(() => { E(x - 1, y + 7, 1.8, 1.8, 0.3); E(x + 1.3, y + 7, 1.8, 1.8, 0.3); P([[x - 2.8, y + 7.5], [x + 3, y + 7.5], [x, y + 10]], 0.3); });
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ammit_mono;
},
function(){
const bellhop_mono = (() => {
  // ホテルのベルボーイ 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const bow = ease(Math.sin(ph) * 1.3);
  const roll = Math.sin(ph) * 1.5;
  // 真鍮の台車
  part(() => {
    S(38 + roll, 53, 38 + roll, 17, 1.3, 1.3, 0.85);
    S(59 + roll, 53, 59 + roll, 17, 1.3, 1.3, 0.6);
    S(38 + roll, 17, 43 + roll, 11, 1.3, 1.3, 0.85);
    S(43 + roll, 11, 54 + roll, 11, 1.3, 1.3, 0.95);
    S(54 + roll, 11, 59 + roll, 17, 1.3, 1.3, 0.6);
    E(48.5 + roll, 10, 2.2, 2.2, 0.8);
  });
  // 鞄
  B(40 + roll, 37, 19, 16, 0.3, 2);
  R(43.5 + roll, 37, 2.5, 16, 0.85); R(52.5 + roll, 37, 2.5, 16, 0.85);
  R(48 + roll, 43, 3, 3, 1);
  B(42 + roll, 25, 15, 11, (x, y) => ((Math.floor(x) + Math.floor(y)) % 3 === 0 ? 0.4 : 0.8), 2);
  R(47 + roll, 22, 5, 3, 0.2); R(42 + roll, 30, 15, 2, 0.15);
  B(36 + roll, 52, 27, 5, 0.6, 1);
  for (const wx of [40, 59]) { E(wx + roll, 59, 3.2, 3.2, 0.2); D(wx + roll, 59, 1, 4); }
  // 脚
  part(() => {
    S(16, 45, 15, 56, 3, 3, 0.25);
    S(24, 45, 25, 56, 3, 3, 0.35);
    E(16, 59, 4.5, 2.6, 0.08); E(27, 59, 4.5, 2.6, 0.12);
  });
  L(20.2, 47, 20.2, 58, 0, 2); D(14, 58, 1); D(25, 58, 1);
  // 上体（お辞儀）
  rot(bow * 0.36, 20, 46, () => {
    B(11, 30, 19, 18, 0.28, 4);
    L(20.5, 31, 20.5, 45, 0, 2);
    for (let y = 33.5; y <= 43.5; y += 5) { E(24, y, 1.4, 1.4, 1, 1); E(17, y, 1.4, 1.4, 1, 1); }
    R(12, 44, 17, 2.4, 0.95);
    part(() => {
      E(21, 21, 10, 10, [0.75, 1]);
      E(14, 20, 5, 8, 0.2);
      E(20, 14, 9, 4, 0.2);
    });
    E(16, 23, 2, 2.6, 0.92, 1);
    for (let y = 16; y < 27; y += 3) L(10.5, y, 12.5, y + 2, 0.9, 1);
    if (bow > 0.8) { L(23, 21.5, 26, 21.5, 0, 2); L(29, 21.5, 31, 21.5, 0, 2); }
    else { R(23.3, 20, 2, 3.4, 0, 0); R(28.3, 20, 2, 3.4, 0, 0); D(23.5, 20.3, 1, 2); D(28.5, 20.3, 1, 2); }
    for (const x of [22, 30.5]) { D(x, 25.5, 0.3, 2); D(x + 1.2, 25, 0.3, 2); }
    L(26, 26.5, 28, 26.5, 0, 2);
    // 丸い赤帽
    B(14, 6, 15, 8, 0.3, 2);
    R(14, 11, 15, 2.4, 0.95);
    E(21, 5.8, 2, 1.7, 1, 1);
  });
  const hx = 37 + roll, hy = 35;
  const sx = 20 + Math.cos(bow * 0.36) * 4 + Math.sin(bow * 0.36) * 11;
  const sy = 46 + Math.sin(bow * 0.36) * 4 - Math.cos(bow * 0.36) * 11;
  part(() => { S(sx, sy, (sx + hx) / 2, hy + 4, 3, 2.6, 0.42); S((sx + hx) / 2, hy + 4, hx - 2, hy, 2.6, 2.2, 0.42); });
  S(hx - 5, hy + 1.8, hx - 3, hy + 0.8, 2.4, 2.4, 0.95);
  E(hx, hy, 2.9, 2.9, 1);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bellhop_mono;
},
function(){
const finger_frame_mono = (() => {
  // 指で作る四角いフレーム 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const b1 = Math.max(0, Math.sin(ph * 2)) * 2;
  const b2 = Math.max(0, Math.sin(ph * 2 - 1.2)) * 2;
  // 腕と袖
  S(17, 51, 10, 58, 6, 5.5, 0.86);
  P([[5, 55], [13, 63], [19, 58], [10, 49]], 0.25); P([[9, 50], [18, 59], [21, 56], [12, 47]], 0.95);
  S(51, 17, 58, 10, 6, 5.5, 0.86);
  P([[55, 5], [63, 13], [58, 19], [49, 10]], 0.25); P([[50, 9], [59, 18], [56, 21], [47, 12]], 0.95);
  for (const k of [0, 3]) { L(8 + k, 54 + k * 0.3, 11 + k, 58 + k * 0.3, 0.9, 1); L(56 + k, 9 + k, 59 + k, 12 + k, 0.9, 1); }
  // 左手
  S(17, 47, 17, 19 - b1, 5.2, 3.6, [0.55, 1]);
  S(20, 52, 42 + b1, 52, 5.4, 3.7, [0.55, 1]);
  P([[11, 42], [22, 40], [27, 46], [27, 53], [21, 58], [12, 55], [9, 48]], (x, y) => (x * 0.4 + y * 0.6 > 38 ? 0.7 : 0.92));
  for (const k of [[23, 41.5], [26, 45.5], [27.5, 50]]) S(k[0] - 4, k[1] - 1, k[0], k[1], 2.5, 2.7, [0.6, 1]);
  B(15.6, 16 - b1, 3.6, 5, 0.75, 1.5, 1);
  B(39 + b1, 49.8, 4.6, 3, 0.75, 1.2, 1);
  L(14, 30, 20, 30, 0, 1); L(33, 49, 33, 55, 0, 1); L(12, 47, 17, 50, 0.3, 1);
  // 右手
  S(51, 21, 51, 49 + b2, 5.2, 3.6, [0.5, 0.95]);
  S(48, 16, 26 - b2, 16, 5.4, 3.7, [0.55, 1]);
  P([[57, 26], [46, 28], [41, 22], [41, 15], [47, 10], [56, 13], [59, 20]], (x, y) => (x * 0.4 + y * 0.6 > 34 ? 0.7 : 0.92));
  for (const k of [[45, 26.5], [42, 22.5], [40.5, 18]]) S(k[0] + 4, k[1] + 1, k[0], k[1], 2.5, 2.7, [0.6, 1]);
  B(49.4, 47 + b2, 3.6, 5, 0.75, 1.5, 1);
  B(25 - b2, 13.8, 4.6, 3, 0.75, 1.2, 1);
  L(48, 38, 54, 38, 0, 1); L(35, 13, 35, 19, 0, 1); L(51, 18, 56, 21, 0.3, 1);
  // 枠の中の白い光
  const sweep = 40 + ease(t * 1.6) * 56;
  if (t < 0.65) {
    for (let y = 26; y <= 42; y += 0.5) {
      for (const off of [0, 1, -4]) {
        const x = sweep + off - y;
        if (x >= 25 && x <= 43) D(x, y, 1, 2);
      }
    }
  }
  const r = Math.round(Math.max(0, Math.sin(ph * 2 + 0.5)) * 12);
  spark(34, 34, r);
  if (r > 4) { spark(28, 28, 3); spark(41, 40, 5); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return finger_frame_mono;
},
function(){
const apple_bobbing_mono = (() => {
  // りんごくわえ遊び 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const dip = ease(Math.sin(ph) * 1.2);
  const slide = ease((dip - 0.35) / 0.5);
  const bob = (k) => Math.sin(ph * 2 + k) * 1.2;
  // 桶の内側と水
  E(34, 43, 28.5, 9.5, 0.55);
  E(34, 43, 25, 7, (x, y) => (Math.abs(Math.sin(x * 0.5 + Math.sin(y) * 2 + ph * 2)) < 0.16 && y > 39 ? 1 : 0.38), 1);
  for (let k = 0; k < 3; k++) {
    const x = 14 + k * 17 + bob(k * 2);
    L(x, 46.5 + (k % 2), x + 5, 46.5 + (k % 2), 1, 2);
  }
  const apple = (x, y) => {
    part(() => { E(x - 2, y, 4.8, 5.2, [0.05, 0.7]); E(x + 2, y, 4.8, 5.2, [0.05, 0.6]); });
    L(x, y - 5, x + 1, y - 8, 0, 3);
    E(x + 4, y - 7, 2.8, 1.7, 0.85, 1);
    E(x - 3, y - 2, 1.2, 1.6, 1, 0);
  };
  apple(16, 42 + bob(1));
  apple(52, 41 + bob(3));
  apple(32 + slide * 11, 45 + bob(0) - Math.sin(slide * Math.PI) * 2);
  // 顔
  const fy = dip * 14;
  E(29, 16 + fy, 12, 11, [0.75, 1]);
  part(() => { E(29, 9 + fy, 12.5, 6.5, 0.22); E(19, 14 + fy, 4, 7, 0.22); E(39, 13 + fy, 3.5, 6, 0.22); });
  for (let k = 0; k < 6; k++) L(20 + k * 3.4, 6.5 + fy + Math.abs(k - 2.5) * 0.6, 18.5 + k * 3.6, 10.5 + fy, 0.85, 1);
  E(18, 19.5 + fy, 2, 2.5, 0.9, 1);
  if (slide > 0.5) { R(23, 16 + fy, 3, 4, 0, 0); R(33, 16 + fy, 3, 4, 0, 0); D(23.4, 16.4 + fy, 1); D(33.4, 16.4 + fy, 1); }
  else { L(22, 18 + fy, 24, 16 + fy, 0); L(24, 16 + fy, 26, 18 + fy, 0); L(32, 18 + fy, 34, 16 + fy, 0); L(34, 16 + fy, 36, 18 + fy, 0); }
  for (const x of [21.5, 36.5]) for (let k = 0; k < 3; k++) L(x + k * 1.2, 20.5 + fy, x + k * 1.2 - 0.6, 22 + fy, 0, 1);
  E(29.5, 23.5 + fy, 3, 2.5, 0.05);
  E(29.5, 24.6 + fy, 1.6, 1, 0.8, 0);
  // 桶の胴（手前）
  P([[6, 44], [10, 61], [58, 61], [62, 44], [58, 47], [48, 50], [34, 52], [20, 50], [10, 47]], (x, y) => {
    if (((x - 6) % 8 + 8) % 8 < 0.8) return 0;
    const v = x < 16 ? 0.6 : x < 34 ? 0.85 : x < 50 ? 0.62 : 0.4;
    return Math.abs(Math.sin(x * 1.9 + Math.sin(y * 0.25) * 2)) < 0.15 ? v - 0.45 : v;
  });
  for (const y of [51.5, 57.5]) {
    for (let x = 9; x < 59; x += 0.5) {
      const c = y + 2 * (1 - Math.pow((x - 34) / 28, 2));
      D(x, c - 0.6, 0, 1); D(x, c, x < 34 ? 0.3 : 0.1, 3); D(x, c + 1, 0, 1);
    }
  }
  // 水はね
  if (slide > 0.05 && dip > 0.35) {
    for (const d of [[22, -1, 14], [26, -0.3, 10], [44, 0.6, 12], [48, 1, 9], [18, -1.3, 8]]) {
      const x = d[0] + d[1] * slide * 6, y = 40 - Math.sin(slide * 2.4) * d[2];
      E(x, y, 1.6, 2.2, 1, 1);
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return apple_bobbing_mono;
}
]);
