window.pixelBatch("5171-mono",[
function(){
const dhow_boat_mono = (() => {
  // 三角帆のダウ船 1bit 12fps
  const N = 48, SC = 2.08, CX = 34, CY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // tone: 0 = black, 1 = white, between = ordered dither
  const main = new Uint8Array(S * S), tmp = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const X = (x) => 78 + (x - CX) * SC, Y = (y) => 78 + (y - CY) * SC;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function set(px, py, t) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = t > TH[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function fill(x0, y0, x1, y1, inside, tone) {
    const xa = Math.max(1, Math.floor(X(x0))), xb = Math.min(S - 2, Math.ceil(X(x1)));
    const ya = Math.max(1, Math.floor(Y(y0))), yb = Math.min(S - 2, Math.ceil(Y(y1)));
    const isFn = typeof tone === "function";
    for (let py = ya; py <= yb; py++) {
      const y = (py - 78) / SC + CY;
      for (let px = xa; px <= xb; px++) {
        const x = (px - 78) / SC + CX;
        if (inside && !inside(x, y)) continue;
        const t = isFn ? tone(x, y, px, py) : tone;
        if (t !== null && t !== undefined) set(px, py, t);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, tone);
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside;
    }, tone);
  }
  function rect(x, y, w, h, tone) {
    fill(x, y, x + w, y + h, (a, b) => a >= x && a <= x + w && b >= y && b <= y + h, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
      const a = x0 + dx * t - x, b = y0 + dy * t - y;
      return a * a + b * b <= r * r;
    }, tone);
  }
  // cylinder shaded bar, lit from the upper left
  function rod(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const sign = dy * 0.6 - dx * 0.8 < 0 ? -1 : 1;
    seg(x0, y0, x1, y1, r, (x, y) => {
      const s = ((y - y0) * dx - (x - x0) * dy) / len / r;
      return lo + (hi - lo) * clamp(0.5 + 0.7 * s * sign, 0, 1);
    });
  }
  // sphere shading tone for an ellipse
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, sph(cx, cy, rx, ry, lo, hi));
  // thin stroke, width in device pixels
  function line(x0, y0, x1, y1, tone, w = 1) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - o), py = Math.round(ay + dy * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, tone);
    }
  }
  function curve(p, tone, w) {
    for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], tone, w);
  }
  // black stroke with white core, readable on any background
  function glint(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, 0, 4);
    line(x0, y0, x1, y1, 1, 2);
  }
  // disc with radius in device pixels
  function dot(x, y, r, tone) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(cx + i, cy + j, tone);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { set(cx + i, cy + j, 0); set(cx + j, cy + i, 0); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) set(cx + i, cy + j, 0);
    for (let i = -r; i <= r; i++) { set(cx + i, cy, 1); set(cx, cy + i, 1); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(cx + i, cy + j, 1);
  }
  // draw a group of shapes with a black outline of w pixels around its silhouette
  function part(draw, w = 2) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = tmp;
    draw();
    g = main;
    const n = Math.ceil(w);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
        for (let j = -n; j <= n; j++) {
          for (let k = -n; k <= n; k++) {
            const a = x + k, b = y + j;
            if (k * k + j * j > w * w + 0.5 || a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
            if (!tmp[b * S + a]) main[b * S + a] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function present() {
    for (let i = 0; i < S * S; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph * 2) * 1.5);
    const puff = Math.sin(ph * 2 + 1) * 2;
    // 帆柱
    part(() => rod(36, 47 + bob, 34, 8 + bob, 1.8, 0.2, 0.85));
    // 三角帆
    const tipX = 62, tipY = 4 + bob, lowX = 7, lowY = 38 + bob;
    const pts = [tipX, tipY];
    for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push(tipX + (54 - tipX) * u + Math.sin(u * Math.PI) * (5 + puff), tipY + (41 + bob - tipY) * u); }
    for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push(54 + (lowX - 54) * u, 41 + bob + (lowY - 41 - bob) * u + Math.sin(u * Math.PI) * (3 + puff)); }
    part(() => poly(pts, (x, y) => {
      const off = ((x - lowX) * -(tipY - lowY) + (y - lowY) * (tipX - lowX)) / Math.hypot(tipX - lowX, tipY - lowY);
      return off < 4 ? 1 : off < 14 + puff ? 0.92 : off < 25 ? 0.76 : 0.52;
    }));
    for (const u of [0.28, 0.5, 0.72]) {
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const v = i / 10;
        const ax = lowX + (tipX - lowX) * u, ay = lowY + (tipY - lowY) * u;
        p.push(ax + (54 - ax) * v + Math.sin(v * Math.PI) * puff, ay + (41 + bob - ay) * v + Math.sin(v * Math.PI) * 2);
      }
      curve(p, 0);
    }
    part(() => rod(lowX - 2, lowY + 1, tipX + 1, tipY - 1, 1.3, 0.1, 0.7));
    // 旗
    const fl = Math.round(Math.sin(ph * 4));
    part(() => poly([34, 3 + bob, 24, 4 + bob + fl, 27, 6 + bob + fl, 23, 9 + bob + fl, 34, 9 + bob], 0.2));
    line(27, 6 + bob + fl, 33, 6 + bob, 1);
    part(() => seg(34, 3 + bob, 34, 10 + bob, 0.7, 0.7), 1.4);
    // 船体
    const hullU = (x, y) => y - bob - Math.sin((x - 3) / 62 * Math.PI) * 3;
    part(() => poly([3, 41 + bob, 9, 45 + bob, 18, 48 + bob, 48, 48 + bob, 57, 45 + bob, 65, 39 + bob, 62, 50 + bob, 55, 57 + bob, 43, 61 + bob, 24, 61 + bob, 13, 56 + bob, 7, 49 + bob], (x, y) => {
      const u = hullU(x, y);
      return u < 45 ? 0.9 : u < 46.6 ? 0 : u < 51 ? 0.6 : u < 52.2 ? 0 : u < 55 ? 0.38 : u < 56.2 ? 0 : 0.18;
    }));
    for (const x of [14, 24, 34, 44]) line(x, 49 + bob + (x > 20 && x < 46 ? 1 : 0), x + 1, 51.6 + bob + (x > 20 && x < 46 ? 1 : 0), 0);
    part(() => rect(52, 41 + bob, 10, 4, (x, y) => (y < 42.2 + bob ? 1 : (x - 52) % 4 > 1 && (x - 52) % 4 < 2.6 ? 1 : 0.3)), 1.5);
    for (const x of [18, 27, 36, 45]) { dot(x + 0.5, 54 + bob, 2.4, 0); dot(x + 0.5, 54 + bob, 1.2, 1); }
    // 青い波
    const top = (x) => 58 + Math.sin(x * 0.35 + ph * 4) * 1.8;
    part(() => fill(2, 52, 66, 67, (x, y) => y >= top(x) && Math.hypot((x - 34) / 32, (y - 57) / 9.5) <= 1, (x, y) => {
      const d = y - top(x);
      return d < 1.4 ? 1 : d < 2.6 ? 0 : y < 64 ? 0.35 : 0.14;
    }));
    for (let i = 0; i < 5; i++) {
      const x = 8 + ((i * 13 - f * 13 / 12 + 65) % 52);
      line(x, 62.4 + (i % 2) * 2, x + 4, 62.4 + (i % 2) * 2, 1, 2);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 3) % 12) / 12;
      for (const [x, y] of [[8 - t * 4 + i, 55 - Math.sin(t * Math.PI) * 5 + i], [60 + t * 4, 57 - Math.sin(t * Math.PI) * 3 - i]]) { dot(x, y, 2, 0); dot(x, y, 0.8, 1); }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return dhow_boat_mono;
},
function(){
const ornithopter_mono = (() => {
  // 羽ばたき飛行機械 1bit 12fps
  const N = 24, SC = 2.03, CX = 34, CY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // tone: 0 = black, 1 = white, between = ordered dither
  const main = new Uint8Array(S * S), tmp = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const X = (x) => 78 + (x - CX) * SC, Y = (y) => 78 + (y - CY) * SC;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function set(px, py, t) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = t > TH[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function fill(x0, y0, x1, y1, inside, tone) {
    const xa = Math.max(1, Math.floor(X(x0))), xb = Math.min(S - 2, Math.ceil(X(x1)));
    const ya = Math.max(1, Math.floor(Y(y0))), yb = Math.min(S - 2, Math.ceil(Y(y1)));
    const isFn = typeof tone === "function";
    for (let py = ya; py <= yb; py++) {
      const y = (py - 78) / SC + CY;
      for (let px = xa; px <= xb; px++) {
        const x = (px - 78) / SC + CX;
        if (inside && !inside(x, y)) continue;
        const t = isFn ? tone(x, y, px, py) : tone;
        if (t !== null && t !== undefined) set(px, py, t);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, tone);
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside;
    }, tone);
  }
  function rect(x, y, w, h, tone) {
    fill(x, y, x + w, y + h, (a, b) => a >= x && a <= x + w && b >= y && b <= y + h, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
      const a = x0 + dx * t - x, b = y0 + dy * t - y;
      return a * a + b * b <= r * r;
    }, tone);
  }
  // cylinder shaded bar, lit from the upper left
  function rod(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const sign = dy * 0.6 - dx * 0.8 < 0 ? -1 : 1;
    seg(x0, y0, x1, y1, r, (x, y) => {
      const s = ((y - y0) * dx - (x - x0) * dy) / len / r;
      return lo + (hi - lo) * clamp(0.5 + 0.7 * s * sign, 0, 1);
    });
  }
  // sphere shading tone for an ellipse
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, sph(cx, cy, rx, ry, lo, hi));
  // thin stroke, width in device pixels
  function line(x0, y0, x1, y1, tone, w = 1) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - o), py = Math.round(ay + dy * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, tone);
    }
  }
  function curve(p, tone, w) {
    for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], tone, w);
  }
  // black stroke with white core, readable on any background
  function glint(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, 0, 4);
    line(x0, y0, x1, y1, 1, 2);
  }
  // disc with radius in device pixels
  function dot(x, y, r, tone) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(cx + i, cy + j, tone);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { set(cx + i, cy + j, 0); set(cx + j, cy + i, 0); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) set(cx + i, cy + j, 0);
    for (let i = -r; i <= r; i++) { set(cx + i, cy, 1); set(cx, cy + i, 1); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(cx + i, cy + j, 1);
  }
  // draw a group of shapes with a black outline of w pixels around its silhouette
  function part(draw, w = 2) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = tmp;
    draw();
    g = main;
    const n = Math.ceil(w);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
        for (let j = -n; j <= n; j++) {
          for (let k = -n; k <= n; k++) {
            const a = x + k, b = y + j;
            if (k * k + j * j > w * w + 0.5 || a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
            if (!tmp[b * S + a]) main[b * S + a] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function present() {
    for (let i = 0; i < S * S; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const flap = Math.sin(ph);
    const lift = Math.round(-Math.cos(ph) * 2.5);
    const cx = 34, cy = 33 + lift;
    // 翼
    for (const d of [-1, 1]) {
      const sh = [cx + d * 5, cy - 2];
      const el = [cx + d * 18, cy - 12 - flap * 10];
      const tip = [cx + d * 31, cy - 6 - flap * 20];
      const f1 = [cx + d * 26, cy + 6 - flap * 13], f2 = [cx + d * 19, cy + 6 - flap * 8], f3 = [cx + d * 10, cy + 9 - flap * 3];
      const back = [cx + d * 4, cy + 7];
      const n1 = [(tip[0] + f1[0]) / 2 - d * 3, (tip[1] + f1[1]) / 2 - 3];
      const n2 = [(f1[0] + f2[0]) / 2, (f1[1] + f2[1]) / 2 - 4];
      const n3 = [(f2[0] + f3[0]) / 2, (f2[1] + f3[1]) / 2 - 4];
      const n4 = [(f3[0] + back[0]) / 2, (f3[1] + back[1]) / 2 - 4];
      part(() => poly([sh, el, tip, n1, f1, n2, f2, n3, f3, n4, back].flat(), (x) => {
        const r = Math.abs(x - cx);
        return r < 10 ? 0.6 : r < 19 ? 0.96 : r < 27 ? 0.84 : 0.66;
      }));
      for (const p of [f1, f2, f3]) line(el[0], el[1], p[0], p[1], 0, 2);
      part(() => { rod(sh[0], sh[1], el[0], el[1], 1.8, 0.1, 0.75); rod(el[0], el[1], tip[0], tip[1], 1.3, 0.1, 0.75); });
      part(() => ball(el[0], el[1], 2.3, 2.3, 0.2, 1), 1.5);
    }
    // 尾翼
    part(() => poly([cx - 3, cy + 12, cx + 3, cy + 12, cx + 11, cy + 27, cx + 4, cy + 24, cx, cy + 28, cx - 4, cy + 24, cx - 11, cy + 27], (x) => (x < cx - 3 ? 0.75 : x > cx + 3 ? 0.55 : 0.95)));
    line(cx, cy + 12, cx, cy + 27, 0, 2); line(cx - 1, cy + 13, cx - 9, cy + 26, 0); line(cx + 1, cy + 13, cx + 9, cy + 26, 0);
    // 木の胴枠
    part(() => poly([cx - 7, cy - 6, cx + 7, cy - 6, cx + 9, cy + 8, cx + 4, cy + 15, cx - 4, cy + 15, cx - 9, cy + 8], (x, y) => (x < cx - 4 ? 0.55 : x > cx + 4 ? 0.14 : y > cy + 8 ? 0.14 : 0.3)));
    curve([cx - 6, cy - 4, cx - 7.4, cy + 7, cx - 3, cy + 13], 1);
    part(() => rod(cx, cy - 6, cx, cy - 16, 1.3, 0.2, 0.8));
    part(() => ball(cx, cy - 17, 3.1, 3.1, 0.1, 0.75));
    dot(cx - 1, cy - 18, 1.3, 1);
    // 歯車
    const gear = (x, y, r, rot, teeth) => {
      part(() => fill(x - r - 2, y - r - 2, x + r + 2, y + r + 2, (a, b) => Math.hypot(a - x, b - y) <= r + (Math.cos((Math.atan2(b - y, a - x) + rot) * teeth) > 0 ? 1.5 : 0), (a, b) => {
        return Math.hypot(a - x, b - y) < r * 0.4 ? 0 : a + b < x + y - 2 ? 1 : a + b > x + y + 3 ? 0.55 : 0.85;
      }), 1.5);
      dot(x, y, 1.4, 1);
    };
    gear(cx - 2, cy + 1, 5.5, ph / 8, 8);
    gear(cx + 5, cy + 7, 3.2, -ph / 6, 6);
    // 足踏み
    const pd = Math.round(Math.sin(ph * 2) * 2.5);
    for (const d of [-1, 1]) {
      part(() => rod(cx + d * 4, cy + 12, cx + d * 8, cy + 20 + d * pd, 1.1, 0.3, 1), 1.5);
      part(() => rect(cx + d * 9 - 3, cy + 20 + d * pd, 7, 3, (x, y) => (y < cy + 21.2 + d * pd ? 0.85 : 0.25)), 1.5);
    }
    // 風の筋
    if (flap < 0.2 && Math.cos(ph) < 0.6) {
      for (const d of [-1, 1]) { glint(cx + d * 18, cy + 21, cx + d * 18, cy + 27); glint(cx + d * 24, cy + 17, cx + d * 24, cy + 22); }
    }
    if (f % 12 < 6) spark(cx - 4, cy - 2, 3);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return ornithopter_mono;
},
function(){
const wind_direction_hud_mono = (() => {
  // 風向きと風力の表示 1bit 12fps
  const N = 48, SC = 2.04, CX = 34, CY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // tone: 0 = black, 1 = white, between = ordered dither
  const main = new Uint8Array(S * S), tmp = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const X = (x) => 78 + (x - CX) * SC, Y = (y) => 78 + (y - CY) * SC;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function set(px, py, t) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = t > TH[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function fill(x0, y0, x1, y1, inside, tone) {
    const xa = Math.max(1, Math.floor(X(x0))), xb = Math.min(S - 2, Math.ceil(X(x1)));
    const ya = Math.max(1, Math.floor(Y(y0))), yb = Math.min(S - 2, Math.ceil(Y(y1)));
    const isFn = typeof tone === "function";
    for (let py = ya; py <= yb; py++) {
      const y = (py - 78) / SC + CY;
      for (let px = xa; px <= xb; px++) {
        const x = (px - 78) / SC + CX;
        if (inside && !inside(x, y)) continue;
        const t = isFn ? tone(x, y, px, py) : tone;
        if (t !== null && t !== undefined) set(px, py, t);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, tone);
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside;
    }, tone);
  }
  function rect(x, y, w, h, tone) {
    fill(x, y, x + w, y + h, (a, b) => a >= x && a <= x + w && b >= y && b <= y + h, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
      const a = x0 + dx * t - x, b = y0 + dy * t - y;
      return a * a + b * b <= r * r;
    }, tone);
  }
  // cylinder shaded bar, lit from the upper left
  function rod(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const sign = dy * 0.6 - dx * 0.8 < 0 ? -1 : 1;
    seg(x0, y0, x1, y1, r, (x, y) => {
      const s = ((y - y0) * dx - (x - x0) * dy) / len / r;
      return lo + (hi - lo) * clamp(0.5 + 0.7 * s * sign, 0, 1);
    });
  }
  // sphere shading tone for an ellipse
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, sph(cx, cy, rx, ry, lo, hi));
  // thin stroke, width in device pixels
  function line(x0, y0, x1, y1, tone, w = 1) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - o), py = Math.round(ay + dy * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, tone);
    }
  }
  function curve(p, tone, w) {
    for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], tone, w);
  }
  // black stroke with white core, readable on any background
  function glint(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, 0, 4);
    line(x0, y0, x1, y1, 1, 2);
  }
  // disc with radius in device pixels
  function dot(x, y, r, tone) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(cx + i, cy + j, tone);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { set(cx + i, cy + j, 0); set(cx + j, cy + i, 0); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) set(cx + i, cy + j, 0);
    for (let i = -r; i <= r; i++) { set(cx + i, cy, 1); set(cx, cy + i, 1); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(cx + i, cy + j, 1);
  }
  // draw a group of shapes with a black outline of w pixels around its silhouette
  function part(draw, w = 2) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = tmp;
    draw();
    g = main;
    const n = Math.ceil(w);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
        for (let j = -n; j <= n; j++) {
          for (let k = -n; k <= n; k++) {
            const a = x + k, b = y + j;
            if (k * k + j * j > w * w + 0.5 || a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
            if (!tmp[b * S + a]) main[b * S + a] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function present() {
    for (let i = 0; i < S * S; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(f) {
    const cx = 25, cy = 34;
    const dirs = [-0.7, 0.9, 2.7, -0.7];
    const k = (f / 16) | 0, t = f % 16;
    const e = t < 8 ? 0 : (t - 7) / 8;
    const from = dirs[k], to = dirs[k + 1];
    let diff = to - from;
    if (diff < 0) diff += Math.PI * 2;
    const a = from + diff * (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e)) + (e === 0 ? Math.sin(t * 1.7) * 0.06 : 0);
    // 円い枠
    part(() => ell(cx, cy, 23, 23, (x, y) => {
      const v = (x - cx + y - cy) / 23;
      return v < -0.6 ? 1 : v > 0.7 ? 0.25 : 0.65;
    }));
    part(() => ell(cx, cy, 18.5, 18.5, (x, y) => (((x - cx) ** 2 + (y - cy) ** 2) / (18.5 * 18.5) > 0.8 ? 0 : (x - cx + y - cy) / 18.5 > 0.4 ? 0.06 : 0.14)));
    for (let i = 0; i < 8; i++) {
      const b = i * Math.PI / 4;
      const r0 = i % 2 ? 15 : 13;
      line(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0, cx + Math.cos(b) * 16.8, cy + Math.sin(b) * 16.8, 1, i % 2 ? 1 : 2);
    }
    for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2; part(() => ball(cx + Math.cos(b) * 21, cy + Math.sin(b) * 21, 2, 2, 0.4, 1), 1.5); }
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    const Q = (list) => list.map(([u, v]) => P(u, v)).flat();
    part(() => {
      poly(Q([[16, 0], [4, -8], [4, 0]]), 1);
      poly(Q([[16, 0], [4, 8], [4, 0]]), 0.6);
      poly(Q([[5, -3], [-9, -3], [-9, 0], [5, 0]]), 1);
      poly(Q([[5, 0], [-9, 0], [-9, 3], [5, 3]]), 0.6);
      poly(Q([[-6, -2], [-12, -7], [-15, -7], [-11, 0], [-15, 7], [-12, 7], [-6, 2]]), 0.82);
    });
    part(() => ball(cx, cy, 3.5, 3.5, 0.1, 0.9), 1.5);
    dot(cx - 1, cy - 1, 1.2, 1);
    // 三段の風の帯
    const strength = [[1, 0.55, 0.25], [1, 0.9, 0.5], [0.7, 0.4, 0.15], [1, 1, 0.95]];
    const fillTone = [0.3, 0.6, 0.9];
    for (let i = 0; i < 3; i++) {
      const y = 46 - i * 13;
      const v = strength[k][i] + (strength[(k + 1) % 4][i] - strength[k][i]) * e;
      const len = Math.min(15, Math.round(4 + v * 12));
      part(() => rect(50, y, 17, 9, 0));
      curve([50.6, y + 0.6, 66.4, y + 0.6, 66.4, y + 8.4, 50.6, y + 8.4, 50.6, y + 0.6], 1);
      rect(52, y + 2, len - 1, 5, (x, yy) => (yy < y + 3.4 ? 1 : fillTone[i]));
      const o = (f + i * 5) % 16;
      const xx = 52 + o;
      if (xx + 2 < 51 + len) line(xx, y + 5, xx + 2, y + 4.4, i === 2 ? 0 : 1, 2);
    }
    // 外を舞う風
    for (let i = 0; i < 3; i += 2) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 3 + u * 44, y = 6 + i * 2.5 + Math.sin(u * 12) * 2;
      const p = [];
      for (let j = 0; j < 7; j++) p.push(x + j * 1.1, y + Math.sin((j + f) * 0.6));
      curve(p, 0, 4);
      curve(p, 1, 2);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return wind_direction_hud_mono;
},
function(){
const double_jump_mark_mono = (() => {
  // 二段跳びの足跡印 1bit 12fps
  const N = 36, SC = 2.05, CX = 34, CY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // tone: 0 = black, 1 = white, between = ordered dither
  const main = new Uint8Array(S * S), tmp = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const X = (x) => 78 + (x - CX) * SC, Y = (y) => 78 + (y - CY) * SC;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function set(px, py, t) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = t > TH[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function fill(x0, y0, x1, y1, inside, tone) {
    const xa = Math.max(1, Math.floor(X(x0))), xb = Math.min(S - 2, Math.ceil(X(x1)));
    const ya = Math.max(1, Math.floor(Y(y0))), yb = Math.min(S - 2, Math.ceil(Y(y1)));
    const isFn = typeof tone === "function";
    for (let py = ya; py <= yb; py++) {
      const y = (py - 78) / SC + CY;
      for (let px = xa; px <= xb; px++) {
        const x = (px - 78) / SC + CX;
        if (inside && !inside(x, y)) continue;
        const t = isFn ? tone(x, y, px, py) : tone;
        if (t !== null && t !== undefined) set(px, py, t);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, tone);
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside;
    }, tone);
  }
  function rect(x, y, w, h, tone) {
    fill(x, y, x + w, y + h, (a, b) => a >= x && a <= x + w && b >= y && b <= y + h, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
      const a = x0 + dx * t - x, b = y0 + dy * t - y;
      return a * a + b * b <= r * r;
    }, tone);
  }
  // cylinder shaded bar, lit from the upper left
  function rod(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const sign = dy * 0.6 - dx * 0.8 < 0 ? -1 : 1;
    seg(x0, y0, x1, y1, r, (x, y) => {
      const s = ((y - y0) * dx - (x - x0) * dy) / len / r;
      return lo + (hi - lo) * clamp(0.5 + 0.7 * s * sign, 0, 1);
    });
  }
  // sphere shading tone for an ellipse
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, sph(cx, cy, rx, ry, lo, hi));
  // thin stroke, width in device pixels
  function line(x0, y0, x1, y1, tone, w = 1) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - o), py = Math.round(ay + dy * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, tone);
    }
  }
  function curve(p, tone, w) {
    for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], tone, w);
  }
  // black stroke with white core, readable on any background
  function glint(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, 0, 4);
    line(x0, y0, x1, y1, 1, 2);
  }
  // disc with radius in device pixels
  function dot(x, y, r, tone) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(cx + i, cy + j, tone);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { set(cx + i, cy + j, 0); set(cx + j, cy + i, 0); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) set(cx + i, cy + j, 0);
    for (let i = -r; i <= r; i++) { set(cx + i, cy, 1); set(cx, cy + i, 1); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(cx + i, cy + j, 1);
  }
  // draw a group of shapes with a black outline of w pixels around its silhouette
  function part(draw, w = 2) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = tmp;
    draw();
    g = main;
    const n = Math.ceil(w);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
        for (let j = -n; j <= n; j++) {
          for (let k = -n; k <= n; k++) {
            const a = x + k, b = y + j;
            if (k * k + j * j > w * w + 0.5 || a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
            if (!tmp[b * S + a]) main[b * S + a] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function present() {
    for (let i = 0; i < S * S; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(f) {
    const ys = [20, 23, 26, 28, 26, 21, 17, 15, 14, 15, 17, 19, 20, 19, 16, 11, 7, 5, 4, 3, 3, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19];
    const y = Math.max(3, ys[f] - 2);
    const kick1 = f >= 2 && f < 12, kick2 = f >= 12 && f < 22;
    const cloudRing = (cx, cy, rx, ry, press, pop, n, r) => {
      const list = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + Math.PI / n;
        list.push([cx + Math.cos(a) * (rx + pop), cy + Math.sin(a) * (ry + pop * 0.4) + press, Math.sin(a)]);
      }
      list.sort((p, q) => p[2] - q[2]);
      for (const [x, yy, s] of list) {
        const a = r + s * 0.6, b = r * 0.82 + s * 0.4;
        part(() => ell(x, yy, a, b, (px, py) => {
          const v = -0.3 * (px - x) / a - 0.7 * (py - yy) / b;
          return v < -0.35 ? 0.45 : v < -0.05 ? 0.8 : 1;
        }), 1.7);
      }
    };
    const seq = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0];
    const pop1 = kick1 ? seq[f - 2] : 0, pop2 = kick2 ? seq[f - 12] : 0;
    cloudRing(34, 57, 23, 6.5, kick1 && f < 7 ? 1 : 0, pop1, 18, 3.6);
    cloudRing(34, 46, 16, 4.5, kick2 && f < 16 ? 1 : 0, pop2, 14, 2.9);
    // 靴
    part(() => poly([20, y + 1, 34, y + 1, 35, y + 10, 42, y + 13, 50, y + 15, 53, y + 19, 52, y + 23, 19, y + 23, 18, y + 14], (x, yy) => (x < 24 ? 0.55 : x > 45 && yy < y + 19 ? 0.7 : yy > y + 19 ? 0.1 : 0.3)));
    curve([44, y + 14, 42, y + 18, 44, y + 22.4], 0);
    curve([45.4, y + 15, 49.6, y + 16.4, 51.6, y + 18.6], 1, 2);
    part(() => rect(18, y, 19, 5, (x, yy) => (yy < y + 1.4 ? 1 : yy > y + 3.6 ? 0.5 : 0.85)), 1.6);
    for (let x = 20; x < 36; x += 3) line(x, y + 1.6, x, y + 4, 0);
    part(() => rect(18, y + 22, 36, 4, (x, yy) => (yy < y + 23.2 ? 1 : yy > y + 24.6 && (x - 18) % 5 < 2 ? 0 : 0.6)), 1.6);
    for (let i = 0; i < 3; i++) {
      line(32 + i, y + 8 + i * 3, 38 + i * 2, y + 8 + i * 3, 1, 2);
      dot(31 + i, y + 8 + i * 3, 1.7, 0); dot(31 + i, y + 8 + i * 3, 0.8, 1);
    }
    line(21, y + 7, 21, y + 17, 1, 2);
    part(() => ball(27.5, y + 14, 3.6, 3.6, 0.35, 1), 1.6);
    poly([27.5, y + 11.6, 28.3, y + 13.2, 30, y + 13.4, 28.7, y + 14.6, 29.1, y + 16.4, 27.5, y + 15.4, 25.9, y + 16.4, 26.3, y + 14.6, 25, y + 13.4, 26.7, y + 13.2], 0);
    // 小さな羽
    const wg = f % 8 < 4 ? 0 : 2;
    for (let i = 2; i >= 0; i--) {
      part(() => rod(19, y + 11 + i * 3, 9 + i * 3, y + 6 + i * 4 + wg * (i === 0 ? 1.5 : 0.7), 2.1, 0.7, 1), 1.6);
    }
    // 速度の線
    if ((f >= 4 && f < 9) || (f >= 13 && f < 19)) {
      for (const [x, l] of [[24, 7], [36, 10], [47, 6]]) glint(x, y + 28.6, x, y + 28 + l);
    }
    if (pop1 > 2) for (const d of [-1, 1]) { glint(34 + d * 28, 50, 34 + d * 32, 47); glint(34 + d * 29, 56, 34 + d * 33, 56); }
    if (pop2 > 2) for (const d of [-1, 1]) { glint(34 + d * 22, 39, 34 + d * 26, 36); glint(34 + d * 23, 43, 34 + d * 27, 43); }
    if (f >= 19 && f < 28) { spark(12, 12, f < 22 || f > 25 ? 4 : 7); spark(57, 9, f < 23 ? 7 : 4); }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return double_jump_mark_mono;
},
function(){
const nagaya_mono = (() => {
  // 下町の長屋 1bit 12fps
  const N = 48, SC = 2.03, CX = 34.5, CY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // tone: 0 = black, 1 = white, between = ordered dither
  const main = new Uint8Array(S * S), tmp = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const X = (x) => 78 + (x - CX) * SC, Y = (y) => 78 + (y - CY) * SC;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function set(px, py, t) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = t > TH[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function fill(x0, y0, x1, y1, inside, tone) {
    const xa = Math.max(1, Math.floor(X(x0))), xb = Math.min(S - 2, Math.ceil(X(x1)));
    const ya = Math.max(1, Math.floor(Y(y0))), yb = Math.min(S - 2, Math.ceil(Y(y1)));
    const isFn = typeof tone === "function";
    for (let py = ya; py <= yb; py++) {
      const y = (py - 78) / SC + CY;
      for (let px = xa; px <= xb; px++) {
        const x = (px - 78) / SC + CX;
        if (inside && !inside(x, y)) continue;
        const t = isFn ? tone(x, y, px, py) : tone;
        if (t !== null && t !== undefined) set(px, py, t);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, tone);
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside;
    }, tone);
  }
  function rect(x, y, w, h, tone) {
    fill(x, y, x + w, y + h, (a, b) => a >= x && a <= x + w && b >= y && b <= y + h, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
      const a = x0 + dx * t - x, b = y0 + dy * t - y;
      return a * a + b * b <= r * r;
    }, tone);
  }
  // cylinder shaded bar, lit from the upper left
  function rod(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const sign = dy * 0.6 - dx * 0.8 < 0 ? -1 : 1;
    seg(x0, y0, x1, y1, r, (x, y) => {
      const s = ((y - y0) * dx - (x - x0) * dy) / len / r;
      return lo + (hi - lo) * clamp(0.5 + 0.7 * s * sign, 0, 1);
    });
  }
  // sphere shading tone for an ellipse
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.5) / 1.4, 0, 1);
    };
  }
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, sph(cx, cy, rx, ry, lo, hi));
  // thin stroke, width in device pixels
  function line(x0, y0, x1, y1, tone, w = 1) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - o), py = Math.round(ay + dy * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(px + k, py + j, tone);
    }
  }
  function curve(p, tone, w) {
    for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], tone, w);
  }
  // black stroke with white core, readable on any background
  function glint(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, 0, 4);
    line(x0, y0, x1, y1, 1, 2);
  }
  // disc with radius in device pixels
  function dot(x, y, r, tone) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(cx + i, cy + j, tone);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { set(cx + i, cy + j, 0); set(cx + j, cy + i, 0); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) set(cx + i, cy + j, 0);
    for (let i = -r; i <= r; i++) { set(cx + i, cy, 1); set(cx, cy + i, 1); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(cx + i, cy + j, 1);
  }
  // draw a group of shapes with a black outline of w pixels around its silhouette
  function part(draw, w = 2) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = tmp;
    draw();
    g = main;
    const n = Math.ceil(w);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
        for (let j = -n; j <= n; j++) {
          for (let k = -n; k <= n; k++) {
            const a = x + k, b = y + j;
            if (k * k + j * j > w * w + 0.5 || a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
            if (!tmp[b * S + a]) main[b * S + a] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function present() {
    for (let i = 0; i < S * S; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xff1a1010 : 0xfffbffff;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 壁
    part(() => rect(3, 24, 51, 32, (x, y) => ((x - 3) % 5 < 1 ? 0 : y < 30 ? 0.15 : 0.35)));
    // 三つの引き戸
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 16;
      const lit = f >= 6 + i * 8 && f < 36 + i * 4;
      part(() => rect(x, 30, 13, 24, 0.78), 1.5);
      rect(x + 1.2, 31, 10.6, 16, lit ? 1 : 0.42);
      for (const dx of [3.4, 9.6]) line(x + dx, 31, x + dx, 47, 0);
      for (const yy of [35, 39, 43]) line(x + 1.2, yy, x + 11.8, yy, 0);
      line(x + 6.5, 31, x + 6.5, 47, 0, 3);
      rect(x + 1.2, 48, 10.6, 5, 0.3);
      for (let dx = 3.4; dx < 12; dx += 2.8) line(x + dx, 48, x + dx, 53, 0);
      line(x + 1, 47.4, x + 12, 47.4, 1);
      dot(x + 4.8, 41, 1.2, 0); dot(x + 8.2, 41, 1.2, 0);
    }
    // 土台
    part(() => rect(2, 56, 53, 4, (x, y) => ((x - 2 + (y > 58 ? 4 : 0)) % 9 < 0.6 ? 0 : y < 57.2 ? 1 : 0.6)));
    // 瓦屋根
    part(() => poly([10, 8, 49, 8, 56, 24, 2, 24], (x, y) => {
      const v = (x + 1) % 5;
      return v < 1 ? 0 : v < 2 ? 0.8 : y % 5 < 0.8 ? 0 : v > 4 ? 0.12 : 0.34;
    }));
    part(() => {
      rect(9, 5.6, 42, 3.4, (x, y) => (y < 6.8 ? 0.9 : y > 8 ? 0.1 : 0.45));
      ball(9, 7, 2.6, 3.1, 0.1, 0.8); ball(51, 7, 2.6, 3.1, 0.1, 0.8);
    });
    for (let x = 4; x <= 54; x += 5) { part(() => ball(x, 24.6, 2, 2.2, 0.15, 0.95), 1.4); dot(x, 24.8, 0.8, 0); }
    part(() => rect(2, 28, 53, 2, 0.9), 1.4);
    // 井戸
    part(() => { rect(52, 34, 2.2, 19, 0.6); rect(64.8, 34, 2.2, 19, 0.3); });
    part(() => poly([52, 29, 66, 29, 68, 35, 50, 35], (x, y) => (y < 31 ? 0.9 : x % 4 < 1 ? 0 : 0.5)));
    line(59.4, 36, 59.4, 43 + Math.sin(ph * 2), 0, 3);
    line(59.4, 36, 59.4, 43 + Math.sin(ph * 2), 1);
    dot(59.4, 37, 2.4, 0); dot(59.4, 37, 1, 1);
    part(() => rect(57, 43 + Math.round(Math.sin(ph * 2)), 5, 5, (x, y) => (x < 59 ? 0.9 : 0.45)), 1.5);
    line(57, 45.4 + Math.round(Math.sin(ph * 2)), 62, 45.4 + Math.round(Math.sin(ph * 2)), 0, 2);
    part(() => rect(50, 51, 19, 11, (x, y) => {
      if ((y - 51 > 5 && y - 51 < 5.9) || (x - 50 + (y > 56.5 ? 3 : 0)) % 6 < 0.6) return 0;
      return x > 63 ? 0.4 : x < 56 ? 0.82 : 0.65;
    }));
    part(() => rect(49, 49, 20, 3, (x, y) => (y < 50.4 ? 1 : 0.7)), 1.5);
    // 物干しと洗濯物
    part(() => seg(2.4, 33, 2.4, 59, 0.8, 0.8), 1.4);
    const rope = [];
    for (let x = 2; x <= 40; x += 2) rope.push(x, 33 + Math.sin(x / 40 * Math.PI) * 2);
    curve(rope, 0, 3);
    curve(rope, 1, 1);
    [[4, 9, 9], [16, 7, 11], [26, 10, 8]].forEach(([x, w, h], k) => {
      const sway = Math.sin(ph * 2 + k * 1.6) * 2.5;
      const top = 34 + Math.round(Math.sin((x + w / 2) / 40 * Math.PI) * 2);
      const tone = [1, 0.55, 0.85][k];
      part(() => poly([x, top, x + w, top, x + w + sway, top + h, x + sway, top + h], (a, b) => {
        if (k === 0 && (b - top) % 3.4 < 1) return 0.3;
        if (k === 2 && (a - x) % 3.4 < 1) return 0.25;
        return a > x + w - 2.4 + sway * (b - top) / h ? tone * 0.6 : tone;
      }), 1.6);
      dot(x + 1.4, top, 1.6, 0); dot(x + w - 1.4, top, 1.6, 0);
    });
    // 朝顔の鉢
    part(() => rect(43.6, 57, 7, 5.4, (x, y) => (y < 58.2 ? 0.85 : 0.35)), 1.5);
    part(() => ball(47, 54, 3.7, 3.2, 0.05, 0.6));
    for (const [x, y, r] of [[45.4, 53, 2.6], [48.8, 55.4, 2]]) { dot(x, y, r + 1, 0); dot(x, y, r, 1); dot(x, y, 0.8, 0); }
    // 夕の光
    if (f % 16 < 8) spark(62, 13, f % 16 < 4 ? 4 : 7);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return nagaya_mono;
},
function(){
const charcoal_kiln_mono = (() => {
  // 山の炭焼き窯　1bit 12fps 48コマ
  const K = 2.3, CX = 33, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const t = f / N;
    for (let k = 2; k >= 0; k--) {
      const p = (t + k / 3) % 1;
      const x = 29 + Math.sin(p * 5) * 4 + p * 6, y = 24 - p * 14;
      const r = 2.2 + Math.sin(p * Math.PI * 0.85) * 3.4;
      part(() => {
        ell(x, y, r, r * 0.85, [0.55, 1.35]);
        ell(x + r * 0.7, y + 1, r * 0.6, r * 0.55, [0.6, 1.3]);
      });
    }
    part(() => {
      area(5, 27, 51, 58, (x, y) => {
        const nx = (x - 28) / 23, ny = (y - 58) / 31, d = nx * nx + ny * ny;
        if (d > 1) return null;
        let v = 0.18 + (-0.45 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d)) * 0.8;
        const h = hash(x * 0.9, y * 0.9);
        if (h > 0.87) v -= 0.4; else if (h < 0.08) v += 0.35;
        return v;
      });
    });
    for (const [x, y, r] of [[13, 44, 3], [19, 35, 2.5], [41, 39, 3], [45, 50, 2.5], [35, 33, 2]]) {
      part(() => ell(x, y, r + 0.6, r, [0.5, 1.25]));
    }
    part(() => ell(28, 28, 6.4, 2.8, [0.4, 1.1]));
    ell(28, 28, 3.8, 1.4, B);
    for (let i = 0; i < 7; i++) part(() => ell(8 + i * 7, 58 + (i % 2), 4.4, 3.2, [0.3, 1.2]));
    part(() => {
      ell(28, 49, 9.6, 9.4, [0.45, 1.15]);
      rect(19, 49, 19, 10, [0.45, 1.05]);
    });
    for (let a = -3; a <= 3; a++) {
      const c = Math.sin(a * 0.46), s = -Math.cos(a * 0.46);
      line(28 + c * 6.4, 49 + s * 6.4, 28 + c * 9.4, 49 + s * 9.2, B, 0.8);
    }
    part(() => {
      ell(28, 50, 6.2, 6.2, B);
      rect(22, 50, 13, 9, B);
    });
    for (let i = -2; i <= 2; i++) {
      const h = 7 - Math.abs(i) * 1.5 + 2.2 * Math.sin(f * TAU / 12 + i * 2.1);
      const tip = 28 + i * 2 + Math.sin(f * TAU / 16 + i);
      poly([[28 + i * 2.4 - 2, 58], [tip, 57 - h], [28 + i * 2.4 + 2, 58]], (x, y) => 0.45 + (y - 50) * 0.07);
      if (h > 5) line(28 + i * 2.2, 57, 28 + i * 2, 59 - h * 0.6, W, 1.2);
    }
    rect(24, 57, 9, 2, W);
    for (const [x, y] of [[49, 56], [57, 56], [53, 50]]) {
      part(() => {
        seg(x - 2.5, y - 2.5, x + 1, y - 1, 4, 4, [0.05, 0.6]);
        ell(x, y, 3.9, 3.9, [0.7, 1.2]);
      });
      ell(x, y, 2.6, 2.6, (u, v) => { const d = Math.hypot(u - x, v - y); return d > 1.7 ? B : d > 0.8 ? W : B; });
    }
    line(50, 46.5, 56, 52, B, 1.8);
    line(50, 46.5, 56, 52, W, 0.7);
    if (f % 16 < 8) spark(33 + (f % 8) * 0.6, 40 - (f % 8), f % 16 < 4 ? 1.4 : 0.6);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return charcoal_kiln_mono;
},
function(){
const hyacinth_mono = (() => {
  // 水栽培のヒヤシンス　1bit 12fps 48コマ
  const K = 2.3, CX = 34, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N, grow = (1 - Math.cos(ph)) / 2;
    const sway = Math.sin(ph);
    part(() => {
      poly([[22, 37], [46, 37], [39, 45], [29, 45]], [0.85, 1.25]);
      poly([[29, 43], [39, 43], [47, 49], [49, 54], [48, 60], [44, 63], [24, 63], [20, 60], [19, 54], [21, 49]], [0.82, 1.3]);
    });
    area(20.5, 47, 47.5, 61.8, (x, y) => {
      const surf = 48 + Math.sin(x * 0.4 + ph * 2) * 0.7;
      if (y < surf) return null;
      const edge = 14.4 - Math.max(0, y - 57) * 0.8 - Math.max(0, 51 - y) * 1.2;
      if (Math.abs(x - 34) > edge) return null;
      if (y < surf + 0.9) return B;
      if (y < surf + 2) return W;
      return 0.62 - (x - 34) * 0.01 - (y - 52) * 0.025;
    });
    for (let k = 0; k < 6; k++) {
      const x0 = 29 + k * 2, len = 8 + grow * 7 + (k % 3) * 1.5;
      const pts = [[x0, 39]];
      for (let j = 1; j <= len; j++) {
        const ny = 39 + j * 1.05;
        if (ny > 60) break;
        pts.push([x0 + (k - 2.5) * j * 0.33 + Math.sin(j * 0.55 + k + ph) * 1.2, ny]);
      }
      path(pts, 1.05, 0.95, B);
      path(pts, 0.45, 0.4, W);
    }
    line(22.5, 51, 21.5, 57, W, 1.6);
    line(23, 59, 25, 61, W, 1.4);
    line(26, 39, 29, 42, B, 0.7);
    line(45.5, 51, 46, 57, W, 1.2);
    const leafs = [[[30, 33], [13, 28], [13 + sway, 11], 4.2], [[38, 33], [56, 29], [54 + sway, 13], 4.2], [[32, 33], [22, 30], [21, 20], 3.1]];
    for (const [a, b, c, r] of leafs) {
      const p = bez(a, b, c, 8);
      part(() => path(p, r, 0.9, [0.12, 0.85]));
      path(p.slice(1, 7), 0.45, 0.4, W);
    }
    part(() => {
      ell(34, 35, 9, 6, [0.05, 0.75]);
      poly([[29, 33], [34, 27], [39, 33]], [0.2, 0.75]);
    });
    for (const x of [29, 32, 36, 39]) path(bez([34, 29], [x, 33], [x + (x - 34) * 0.1, 39], 5), 0.35, 0.35, x < 34 ? W : B);
    part(() => seg(34, 30, 34 + sway, 12, 2.1, 1.7, [0.25, 0.9]));
    const list = [
      [27, 27], [41, 27], [34, 28], [28, 22], [40, 22], [34, 23], [29, 17], [39, 17],
      [34, 18], [30, 12], [38, 12], [34, 13], [34, 8]
    ];
    const open = 3 + grow * 11;
    list.forEach(([x, y], i) => {
      const s = clamp(open - i);
      const dx = x + (y < 20 ? sway : 0);
      part(() => {
        if (s > 0.5) {
          for (let k = 0; k < 6; k++) {
            const a = k * TAU / 6 + 0.3;
            seg(dx, y, dx + Math.cos(a) * 3.9, y + Math.sin(a) * 3.6, 1.7, 0.8, i % 2 ? [0.6, 1.3] : [0.35, 1.05]);
          }
          ell(dx, y, 1.6, 1.6, B);
          ell(dx, y, 0.8, 0.8, W);
        } else {
          ell(dx, y, 2.4 + s * 2, 3 + s, [0.1, 0.75]);
          line(dx, y - 2, dx, y + 1, W, 0.6);
        }
      });
    });
    if (f % 24 < 6) spark(47, 9, f % 24 > 2 ? 2.4 : 1.2);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return hyacinth_mono;
},
function(){
const azalea_bush_mono = (() => {
  // 満開のツツジ　1bit 12fps 48コマ
  const K = 2.3, CX = 34, CY = 37;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      seg(30, 59, 28, 50, 3, 2, [0.1, 0.8]);
      seg(36, 59, 40, 50, 3, 2, [0.05, 0.7]);
      seg(33, 59, 34, 50, 2.5, 2, [0.1, 0.75]);
    });
    part(() => {
      for (const [x, y, rx, ry] of [[34, 40, 23, 17], [17, 46, 11, 10], [51, 46, 11, 10], [22, 32, 11, 10], [46, 32, 11, 10], [34, 27, 13, 9], [27, 50, 12, 8], [43, 50, 12, 8]]) {
        ell(x, y, rx, ry, [0, 0.55]);
      }
    });
    for (let i = 0; i < 44; i++) {
      const x = 13 + (i * 29) % 43, y = 27 + (i * 17) % 28;
      line(x, y + 0.6, x + 1.8, y - 1, i % 3 ? W : B, 1.1);
    }
    const fl = [
      [33, 24, 0], [21, 29, 1], [46, 29, 2], [13, 42, 3], [29, 36, 4], [42, 39, 5],
      [54, 43, 6], [21, 48, 7], [35, 50, 8], [48, 52, 9]
    ];
    for (const [x, y, k] of fl) {
      const cx = x + Math.sin(ph * 2 + k * 1.3) * 0.9, cy = y + Math.sin(ph * 2 + k * 2.1) * 0.6;
      part(() => {
        for (let j = 0; j < 5; j++) {
          const a = -Math.PI / 2 + j * TAU / 5 + (k % 3 - 1) * 0.25;
          ell(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 2.9, 2.8, 2.6, k % 3 === 1 ? [0.45, 1.05] : [0.7, 1.4]);
        }
        ell(cx, cy, 2.4, 2.2, k % 3 === 1 ? 0.9 : 0.65);
      });
      ell(cx, cy, 1, 1, B);
      for (const [ax, ay] of [[0, -3.2], [2.2, 2], [3.2, 0]]) {
        line(cx, cy, cx + ax, cy + ay, B, 0.55);
        ell(cx + ax, cy + ay, 0.65, 0.65, B);
      }
    }
    const bx = 34 + 23 * Math.cos(ph), by = 17 + 5 * Math.sin(ph * 2);
    const dir = Math.sin(ph) > 0 ? -1 : 1;
    const flap = f % 4 < 2 ? 0 : 2;
    part(() => ell(bx - dir * 1.5, by - 4.4 + flap, 2.8, 3.2 - flap * 0.6, [0.75, 1.3]));
    part(() => ell(bx + dir * 2.2, by - 3.6 + flap, 2.2, 2.6 - flap * 0.5, [0.7, 1.2]));
    part(() => {
      ell(bx, by, 4.8, 3.4, (x, y, l) => Math.abs(x - bx + dir * 2) < 0.7 || Math.abs(x - bx - dir * 0.6) < 0.7 ? B : 0.55 + l * 0.6);
    });
    part(() => ell(bx + dir * 4.4, by, 2.3, 2.3, [0, 0.4]));
    ell(bx + dir * 4.8, by - 0.8, 0.7, 0.7, W);
    line(bx - dir * 4.5, by, bx - dir * 6, by + 0.4, B, 1);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return azalea_bush_mono;
},
function(){
const crepuscular_rays_mono = (() => {
  // 雲間の天使のはしご　1bit 12fps 48コマ
  const K = 2.18, CX = 34, CY = 34.5;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const ox = 34, oy = 14;
    const rays = [[-0.82, 0.07, 0], [-0.43, 0.085, 1.7], [-0.02, 0.1, 3.4], [0.41, 0.085, 5.1], [0.8, 0.07, 2.5]];
    const beam = rays.map(([c, w, k]) => [c + 0.025 * Math.sin(ph + k), w * (1 + 0.45 * Math.sin(ph * 2 + k)), 58 + 3 * Math.sin(ph + k * 2)]);
    back(5, 27, 63, 62, (x, y, px, py) => {
      const a = Math.atan2(x - ox, y - oy);
      for (let n = 0; n < 5; n++) {
        const [c, width, end] = beam[n];
        if ((x < 5.7 || x > 62.3) && Math.abs(a - c) < width * 1.15 && y <= end) return 1;
        const d = Math.abs(a - c) / width;
        if (d > 1.15 || y > end) continue;
        if (y > end - 5 && (px + py) % 2) return 0;
        const r = Math.sqrt((x - ox) * (x - ox) + (y - oy) * (y - oy));
        if ((1.15 - d) * width * r * K < 1.6) return 1;
        if (d < 0.35) return 2;
        return (px % 3 === 0 && py % 3 === 0) || (y > 48 && (px + py * 2) % 5 === 0) ? 1 : 2;
      }
      return 0;
    });
    for (let k = 0; k < 7; k++) {
      const p = (f / N + k / 7) % 1;
      const a = rays[1 + k % 3][0];
      const y = 56 - p * 24;
      spark(ox + Math.tan(a) * (y - oy), y, k % 2 ? 0.5 : 1);
    }
    const bob = Math.sin(ph);
    for (const s of [-1, 1]) {
      const list = s < 0 ? [[13, 24, 8], [11, 29, 5], [27, 25, 6], [21, 16, 10]] : [[53, 25, 9], [57, 30, 5], [41, 26, 6], [46, 17, 10]];
      part(() => ell(34 + s * 17 + s * bob * 0.6, 28, 13, 5, [0.1, 0.55]));
      for (const [x, y, r] of list) part(() => ell(x + s * bob * 0.6, y, r, r * 0.82, [0.12, 1.3]));
    }
    part(() => {
      ell(34, 10, 9, 5, [0.45, 1.3]);
      ell(27, 12, 6, 4, [0.35, 1.1]);
      ell(41, 12, 6, 4, [0.3, 1]);
    });
    const open = Math.sin(ph * 2);
    part(() => poly([[31, 14], [37, 13], [39 + open, 18], [46, 23], [40, 26], [41 + open, 31], [34, 29], [27 - open, 32], [28, 25], [22, 22], [29 - open, 19]],
      (x, y) => { const r = Math.sqrt((x - 34) * (x - 34) + (y - 22) * (y - 22)); return r < 6 + open * 0.6 ? W : Math.sin(Math.atan2(x - 34, y - 14) * 16) > 0.3 ? 0.55 : W; }));
    if (f % 24 < 8) spark(34, 20, f % 8 > 3 ? 3.4 : 2);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return crepuscular_rays_mono;
},
function(){
const tomahawk_mono = (() => {
  // 投げ斧トマホーク　1bit 12fps 48コマ
  const K = 2.25, CX = 33, CY = 35;
  const S = 156, N = 48, TAU = Math.PI * 2, W = 1, B = 0;
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Float32Array(S * S), layer = new Float32Array(S * S).fill(-1);
  const bk = new Uint8Array(S * S);
  const RING = [-2 * S, -S - 1, -S, 1 - S, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const tops = [];
  let g = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // c: 濃度(0黒〜1白) / [影, 光] / 関数(x, y, 光量)
  const tone = (c, l, x, y) => typeof c === "number" ? c : typeof c === "function" ? c(x, y, l) : c[0] + (c[1] - c[0]) * l;
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(OX + x0 * K)), xb = Math.min(S - 4, Math.ceil(OX + x1 * K));
    const ya = Math.max(3, Math.floor(OY + y0 * K)), yb = Math.min(S - 4, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      const y = (py - OY) / K;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px - OX) / K, y);
        if (c !== null) g[py * S + px] = c < 0 ? 0 : c;
      }
    }
    if (xa < bx0) bx0 = xa;
    if (xb > bx1) bx1 = xb;
    if (ya < by0) by0 = ya;
    if (yb > by1) by1 = yb;
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return tone(c, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7), x, y);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, clamp(1 - (x - a) / (e - a + 1) * 0.55 - (y - b) / (f - b + 1) * 0.45), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return tone(c, clamp(0.55 - (0.3 * ox + 0.42 * oy) / r + 0.2 * Math.sqrt(1 - d)), x, y);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, w = 0.9) { seg(x0, y0, x1, y1, w / 2, w / 2, c); }
  // 手前の部品：重なる境目と輪郭に太い黒線を入れる
  function part(fn) {
    bx0 = by0 = S; bx1 = by1 = -1;
    g = layer; fn(); g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0)) {
          for (const o of RING) if (layer[i + o] < 0 && main[i + o] >= 0) main[i + o] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        if (layer[i] >= 0) { main[i] = layer[i]; layer[i] = -1; }
      }
    }
  }
  // 輪郭を持たない背景の線や光
  function back(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(OX + x0 * K)), xb = Math.min(S - 3, Math.ceil(OX + x1 * K));
    const ya = Math.max(2, Math.floor(OY + y0 * K)), yb = Math.min(S - 3, Math.ceil(OY + y1 * K));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const v = fn((px - OX) / K, (py - OY) / K, px, py);
        if (v) bk[py * S + px] = v;
      }
    }
  }
  function spark(x, y, r) { tops.push([Math.round(OX + x * K), Math.round(OY + y * K), Math.round(r * K)]); }
  function dot(px, py, c) {
    if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function begin() { main.fill(-1); bk.fill(0); tops.length = 0; }
  function flush() {
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? (bk[i] === 0 ? 0 : bk[i] === 1 ? BLACK : WHITE) : v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        if (main[i] >= 0 && (main[i - 1] < 0 || main[i + 1] < 0 || main[i - S] < 0 || main[i + S] < 0)) {
          for (const o of RING) if (main[i + o] < 0) out[i + o] = BLACK;
        }
      }
    }
    for (const [cx, cy, n] of tops) {
      for (let k = -n - 1; k <= n + 1; k++) {
        dot(cx + k, cy - 1, BLACK); dot(cx + k, cy + 1, BLACK); dot(cx - 1, cy + k, BLACK); dot(cx + 1, cy + k, BLACK);
      }
      dot(cx - n - 1, cy, BLACK); dot(cx + n + 1, cy, BLACK); dot(cx, cy - n - 1, BLACK); dot(cx, cy + n + 1, BLACK);
      for (let k = -n; k <= n; k++) { dot(cx + k, cy, WHITE); dot(cx, cy + k, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    let ang = 0.62, cx = 33, cy = 34;
    if (f < 16) {
      ang += Math.sin(f * TAU / 16) * 0.09;
      cy += Math.sin(f * TAU / 16);
    } else {
      const u = (f - 16) / 32;
      const e = u * u * (3 - 2 * u);
      ang += e * TAU * 3;
      cx += Math.sin(u * TAU) * 3;
      cy -= Math.sin(u * Math.PI) * 3;
      if (u > 0.12 && u < 0.9) {
        for (let k = 0; k < 24; k++) {
          const a = ang - 0.5 - k * 0.06;
          if (k % 7 < 5) {
            for (const [r, s] of [[21, 1], [17, -1]]) {
              const x = cx + Math.sin(a) * r * s, y = cy - Math.cos(a) * r * s;
              back(x - 1, y - 1, x + 1, y + 1, (px, py) => Math.hypot(px - x, py - y) < (k < 12 ? 0.8 : 0.45) ? 1 : 0);
            }
          }
        }
      }
    }
    const co = Math.cos(ang), si = Math.sin(ang);
    const R = (x, y) => [cx + (x * co - y * si) * 0.88, cy + (x * si + y * co) * 0.88];
    const P = pts => pts.map(q => R(q[0], q[1]));
    const sg = (x0, y0, x1, y1, r0, r1, c) => {
      const a = R(x0, y0), b = R(x1, y1);
      seg(a[0], a[1], b[0], b[1], r0, r1, c);
    };
    part(() => {
      sg(0, -20, 0, 21, 2.3, 2.7, [0.15, 1]);
      sg(0, 22, 1, 23, 3, 3, [0.05, 0.6]);
    });
    for (const [a, b, c, d] of [[-0.6, -18, -0.2, -4], [0.6, -6, 0.2, 8], [-0.2, 2, -0.6, 10]]) sg(a, b, c, d, 0.35, 0.35, B);
    part(() => poly(P([[-2, -18], [-10, -15], [-2, -11]]), [0.2, 1]));
    part(() => poly(P([[1, -19], [7, -18], [12, -24], [16, -18], [16, -11], [12, -5], [7, -11], [1, -11]]), [0.15, 0.95]));
    const e0 = P([[12, -22.4], [14.8, -18], [14.8, -11], [12, -6.6]]);
    for (let i = 0; i < 3; i++) line(e0[i][0], e0[i][1], e0[i + 1][0], e0[i + 1][1], W, 2);
    const e1 = P([[10, -20], [12.4, -16], [12.4, -12], [10, -9]]);
    for (let i = 0; i < 3; i++) line(e1[i][0], e1[i][1], e1[i + 1][0], e1[i + 1][1], B, 0.7);
    part(() => sg(-1, -15, 4, -15, 3, 3, [0.3, 1.2]));
    const rv = R(1, -15);
    ell(rv[0], rv[1], 1.2, 1.2, B);
    part(() => sg(0, 11, 0, 19, 3.2, 3.2, [0, 0.4]));
    for (let k = 0; k < 4; k++) {
      const a = R(-2.6, 12.4 + k * 2), b = R(2.6, 10.8 + k * 2);
      line(a[0], a[1], b[0], b[1], W, 0.9);
    }
    part(() => sg(-2, -9, 2, -9, 1.8, 1.8, [0.1, 0.7]));
    const base = R(-2, -8);
    const sw = f < 16 ? Math.sin(f * TAU / 16) * 2 : -Math.sin((f - 16) / 32 * TAU * 2) * 4;
    for (const [off, len, dark] of [[-6, 13, false], [-1, 16, true]]) {
      const ex = base[0] + off + sw, ey = base[1] + len;
      const mx = base[0] + off * 0.5, my = base[1] + 5;
      line(base[0], base[1], mx, my, B, 1.1);
      part(() => {
        seg(mx, my, (mx + ex) / 2, (my + ey) / 2, 1, 2.8, dark ? [0.05, 0.5] : [0.75, 1.35]);
        seg((mx + ex) / 2, (my + ey) / 2, ex, ey, 2.8, 0.8, dark ? [0.05, 0.5] : [0.75, 1.35]);
      });
      line(mx, my, ex, ey, dark ? W : B, 0.7);
      for (let k = 1; k < 4; k++) {
        const x = mx + (ex - mx) * k / 4, y = my + (ey - my) * k / 4;
        line(x, y, x - 2, y + 0.6, dark ? W : B, 0.5);
      }
      ell(ex, ey, 1.1, 1.1, B);
    }
    if (f >= 3 && f < 11) {
      const q = R(14, -16);
      spark(q[0], q[1], f < 5 || f > 8 ? 1.4 : 3.4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return tomahawk_mono;
}
]);
