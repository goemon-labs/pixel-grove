window.pixelBatch("5151-mono",[
function(){
const carved_bear_mono = (() => {
  // 鮭をくわえた木彫り熊 1bit 12fps
  const N = 48, SC = 2.12, CX = 34, CY = 37;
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
    const flap = Math.round(2 * Math.sin(ph * 4));
    const wood = (cx, cy, rx, ry) => ball(cx, cy, rx, ry, 0, 0.56);
    // 台座
    part(() => { poly([9, 55, 60, 55, 63, 58, 6, 58], 0.94); rect(6, 58, 58, 4, 0.5); });
    line(6, 58, 64, 58, 0);
    for (const [x, y, l] of [[9, 60, 10], [24, 59.2, 13], [42, 60.8, 9], [53, 59.4, 9], [14, 61, 6]]) line(x, y, x + l, y, 0);
    for (const [x, y, l] of [[12, 56.6, 8], [40, 56.2, 6], [52, 56.8, 7]]) line(x, y, x + l, y, 0);
    part(() => { rod(27, 40, 25, 54, 4, 0, 0.25); rod(48, 40, 46, 54, 4, 0, 0.25); });
    part(() => { wood(40, 34, 22, 15); wood(31, 30, 13, 13); });
    part(() => { rod(33, 40, 34, 52, 5, 0, 0.55); wood(32, 53, 6.5, 3); });
    part(() => { wood(52, 39, 9, 9); rod(55, 42, 55, 52, 4.5, 0, 0.55); wood(53, 53, 6.5, 3); });
    for (const x of [28, 31, 34, 50, 53, 56]) { line(x, 53, x, 55, 1, 2); line(x + 1, 53.4, x + 1, 55, 0); }
    part(() => wood(61, 31, 2.5, 3));
    part(() => wood(26, 17, 4, 4.5));
    part(() => { wood(20, 27, 11, 10); rod(17, 30, 9, 34, 4.5, 0.05, 0.65); });
    part(() => wood(19, 18, 3.5, 4));
    ell(19.2, 18.6, 1.4, 2, 0); curve([17.4, 18, 18, 16, 20, 15.8], 1);
    ell(16, 26, 2, 1.8, 1); ell(15.8, 26.2, 1.1, 1.2, 0); dot(15.4, 25.8, 1, 1);
    curve([13, 23.6, 16, 22.8, 19, 24], 0, 2);
    // 鑿跡と木目
    for (const [x, y, l] of [[36, 27, 4], [44, 25, 4], [52, 28, 3], [40, 34, 5], [48, 34, 3], [30, 34, 3], [56, 35, 3], [35, 41, 4], [44, 42, 4], [23, 23, 3], [26, 29, 3], [31, 45, 2], [55, 46, 2], [50, 42, 3], [33, 24, 3]]) {
      line(x, y, x + l, y - 2, 1);
      line(x + 0.6, y + 0.8, x + l + 0.4, y - 1.2, 0, 2);
    }
    curve([37, 46, 42, 45, 47, 46], 0); curve([29, 20, 36, 21, 41, 20.5], 1);
    // 鮭
    part(() => {
      poly([23, 37, 29, 33 + flap, 27, 39, 30, 45 + flap, 22, 41], 0.92);
      poly([4, 37, 8, 34, 16, 34, 24, 37, 24, 41, 16, 44, 9, 43, 4, 40], (x, y) => (y < 36.4 ? 0.62 : y < 38.4 ? 0.86 : 1));
      poly([14, 43, 20, 43, 18, 47], 0.92);
    });
    for (const y of [-1.5, 1.5]) line(24, 39 + y * 0.6, 28.5, 39 + y * 3 + flap, 0);
    curve([9.5, 35, 11, 38.5, 9.5, 42], 0);
    ell(6.8, 37.2, 1.4, 1.4, 1); dot(6.6, 37.2, 1.5, 0);
    line(4, 40, 8.5, 40.2, 0);
    for (const x of [13, 16, 19, 22]) { curve([x, 36, x + 1.2, 37.4, x, 38.8], 0); dot(x - 0.5, 41, 0.6, 0); }
    part(() => rod(17, 31, 9.5, 32.6, 2, 0.1, 0.65));
    ell(6.4, 31.6, 2.2, 1.7, 0); dot(5.6, 31, 1, 1);
    line(12, 34.6, 12.6, 36, 1, 2); line(16, 33.8, 16.4, 35.2, 1, 2);
    // 背を流れる艶
    const s = 24 + f * 32 / N;
    for (let x = s; x < s + 9; x += 0.5) {
      if (x < 33 || x > 58) continue;
      const y = 34 - 15 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 22) ** 2));
      dot(x, y + 2.2, x > s + 2 && x < s + 7 ? 1.9 : 1, 1);
    }
    if (f < 12) spark(48, 13, f < 4 || f > 7 ? 3 : 6);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return carved_bear_mono;
},
function(){
const balafon_mono = (() => {
  // 木の音板バラフォン 1bit 12fps
  const N = 48, SC = 2.0, CX = 34, CY = 32;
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
    const beat = (f / 6) | 0, step = f % 6;
    const hits = [0, 4, 2, 5, 1, 6, 3, 5];
    const hit = hits[beat % 8];
    const barX = (i) => 7 + i * 8, barY = (i) => 25 + i;
    part(() => { rod(6, 32, 8, 60, 2.1, 0.25, 1); rod(62, 36, 60, 60, 2.1, 0.25, 1); });
    part(() => rod(8, 56, 60, 56, 1.5, 0.25, 1));
    for (const [x, y] of [[7, 41], [7.6, 52], [61.4, 44], [60.6, 53]]) line(x - 2, y, x + 2, y + 0.3, 0, 2);
    for (let i = 0; i < 7; i++) {
      const rang = hit === i && step < 5;
      const sh = rang ? [1, -1, 1, -1, 0][step] : 0;
      const r = 5.6 - i * 0.35;
      const x = barX(i) + 2 + sh, y = 41 + i * 0.7;
      part(() => { rect(x - 1.4, y - 6, 3, 6, 0.4); ball(x, y + r - 2, r, r + 1.2, 0, 0.82); });
      line(x - 1.6, y - 1, x + 1.8, y - 1, 1);
      curve([x - r + 1.6, y + r - 1, x - r + 2.2, y + r - 3.6, x - 1, y + r - 5], 1, 2);
      dot(x - r * 0.4, y + r - 3.4, 1.2, 1);
      if (rang) {
        glint(x - 3, y + 2 * r + 2, x - 4, y + 2 * r + 4);
        glint(x, y + 2 * r + 2.6, x, y + 2 * r + 5);
        glint(x + 3, y + 2 * r + 2, x + 4, y + 2 * r + 4);
      }
    }
    part(() => rod(4, 28, 64, 34, 2, 0.3, 1));
    for (let i = 0; i < 7; i++) {
      const down = hit === i && step < 2 ? 1 : 0;
      const x = barX(i), y = barY(i) + down, h = 17 - i;
      const flash = hit === i && step < 3;
      part(() => rect(x, y, 6, h, (a, b) => (b > y + h - 2.4 ? 0.25 : a < x + 1.4 ? 1 : a > x + 4.6 ? 0.3 : flash ? 0.96 : 0.72)));
      curve([x + 2.4, y + 4, x + 3.4, y + h * 0.45, x + 2.6, y + h - 4], 0);
      dot(x + 3, y + 2.2, 1.5, 0); dot(x + 3, y + h - 3.8, 1.5, 0);
    }
    const lift = [0, 3, 8, 11, 9, 4][step];
    const cur = beat % 2;
    const leftHit = hits[(cur ? beat + 1 : beat) % 8], rightHit = hits[(cur ? beat : beat + 1) % 8];
    const mallet = (tx, ty, side) => {
      part(() => rod(tx + side * 8, ty - 12, tx, ty, 1, 0.4, 1));
      part(() => ball(tx, ty, 3.3, 3.3, 0, 0.6));
      dot(tx - 1, ty - 1.2, 1.4, 1);
      curve([tx - 3, ty + 0.6, tx, ty + 1.4, tx + 3, ty + 0.6], 1);
    };
    mallet(barX(leftHit) + 2, barY(leftHit) - 2 - (cur ? 11 - lift * 0.7 : lift), -1);
    mallet(barX(rightHit) + 3, barY(rightHit) - 2 - (cur ? lift : 11 - lift * 0.7), 1);
    if (step < 3) {
      const x = barX(hit) + 2, y = barY(hit) - 5 - step;
      glint(x - 4, y + 1, x - 7, y - 1);
      glint(x + 6, y + 1, x + 9, y - 1);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return balafon_mono;
},
function(){
const nyckelharpa_mono = (() => {
  // 鍵盤擦弦ニッケルハルパ 1bit 12fps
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
    const at = (t, o) => [10 + t * 0.86 - o * 0.51, 55 - t * 0.51 - o * 0.86];
    const pts = (list) => { const r = []; for (const [t, o] of list) r.push(...at(t, o)); return r; };
    const bar = (t0, o0, t1, o1, r, lo, hi) => { const a = at(t0, o0), b = at(t1, o1); rod(a[0], a[1], b[0], b[1], r, lo, hi); };
    const ln = (t0, o0, t1, o1, tone, w) => { const a = at(t0, o0), b = at(t1, o1); line(a[0], a[1], b[0], b[1], tone, w); };
    // 肩掛けの帯
    const strap = [];
    const a0 = at(3, 2), b0 = at(56, 2);
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, s = Math.sin(u * Math.PI);
      strap.push([a0[0] + (b0[0] - a0[0]) * u - s * 13, a0[1] + (b0[1] - a0[1]) * u - s * 16]);
    }
    part(() => { for (let i = 1; i <= 16; i++) seg(strap[i - 1][0], strap[i - 1][1], strap[i][0], strap[i][1], 1.6, 0.18); });
    for (let i = 1; i < 16; i++) dot(strap[i][0], strap[i][1], 0.8, 1);
    // 木の鍵
    for (let i = 0; i < 6; i++) {
      const down = ((f / 4) | 0) % 6 === (i * 5) % 6;
      const t = 27 + i * 4.4, end = down ? -8 : -10.5;
      part(() => bar(t, -4, t, end, 1.3, down ? 0.85 : 0.2, down ? 1 : 0.9));
      const c = at(t, end);
      part(() => ell(c[0], c[1], 1.7, 1.7, down ? 1 : 0.6), 1.5);
    }
    // 胴
    part(() => {
      poly(pts([[0, 4], [3, 10], [11, 11], [16, 6], [20, 6], [25, 9], [30, 7], [31, -6], [24, -10], [18, -6], [14, -6], [9, -11], [2, -10], [-1, -4]]), (x, y) => {
        const o = -(x - 10) * 0.51 - (y - 55) * 0.86;
        return o > 6 ? 0.96 : o > 1 ? 0.8 : o > -5 ? 0.58 : 0.3;
      });
    });
    for (const o of [8, 5, -8]) curve([...at(3, o), ...at(10, o + 0.8), ...at(18, o - 1), ...at(28, o * 0.7)], 0);
    // 棹と鍵箱
    part(() => bar(27, 0, 54, 0, 4, 0, 0.45));
    part(() => bar(27, -2.5, 50, -2.5, 1.8, 0.3, 1));
    for (let t = 30; t < 49; t += 4.4) dot(...at(t, -2.5), 1.3, 0);
    // 糸倉の渦巻き
    const c = at(60, 1);
    part(() => { ball(c[0], c[1], 4.8, 4.8, 0.2, 1); bar(53, 0, 58, 0, 2.6, 0.2, 0.9); });
    curve([c[0] + 3, c[1], c[0] + 1, c[1] + 2.6, c[0] - 2.4, c[1] + 0.6, c[0] - 0.6, c[1] - 2, c[0] + 1.4, c[1] - 0.4, c[0], c[1] + 0.6], 0, 2);
    part(() => { bar(54, 4, 54, 8, 1.4, 0, 0.5); bar(50, -4, 50, -8, 1.4, 0, 0.5); });
    // 弦
    for (const o of [3, 0.8, -1.2]) { ln(5, o - 0.55, 54, o - 0.55, 0); ln(5, o, 54, o, 1); }
    part(() => bar(6, -5, 6, 6, 1.4, 0, 0.4));
    for (const o of [6.5, -7]) {
      ln(12, o, 17, o - 0.5, 0, 3);
      dot(...at(12, o), 2, 0); dot(...at(17, o - 0.5), 2, 0);
    }
    part(() => bar(14, -3, 14, 5, 0.9, 0.9, 1), 1.5);
    // 短い弓
    const slide = Math.round(7 * Math.sin(ph * 4));
    const x0 = 12 + slide * 0.55, y0 = 30 + slide * 0.75, x1 = 28 + slide * 0.55, y1 = 55 + slide * 0.75;
    part(() => seg(x0 - 3, y0 + 2, x1 - 3, y1 + 2, 0.7, 1), 1.5);
    part(() => {
      const mx = (x0 + x1) / 2 + 2, my = (y0 + y1) / 2 - 1;
      rod(x0, y0, mx, my, 1.1, 0, 0.6);
      rod(mx, my, x1, y1, 1.1, 0, 0.6);
      rod(x0, y0, x0 - 3, y0 + 2, 1, 0.3, 0.8);
    });
    part(() => rect(x1 - 4, y1 - 1, 4, 4, 0.75));
    line(x1 - 4, y1 + 1, x1, y1 + 1, 0, 2);
    // 流れる音符
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % N) / N;
      const x = 23 - u * 17 + Math.sin(u * 7) * 2, y = 27 - u * 21;
      if (u < 0.85) {
        part(() => {
          ell(x + 1, y + 5, 2.1, 1.7, 1);
          seg(x + 2.6, y + 5, x + 2.6, y - 0.5, 0.7, 1);
          seg(x + 2.6, y - 0.5, x + 5, y + 2, 0.8, 1);
        });
      }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return nyckelharpa_mono;
},
function(){
const kagura_suzu_mono = (() => {
  // 神楽鈴 1bit 12fps
  const N = 36, SC = 2.18, CX = 34, CY = 33.5;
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
    const shake = Math.round(3 * Math.sin(ph * 3) * (f < 24 ? 1 : 0.35));
    const base = [0.4, 0.82, 0.14, 1, 0.62];
    // 五色の布
    for (const i of [0, 4, 1, 3, 2]) {
      const left = [], right = [], mid = [];
      for (let y = 38; y <= 62; y += 2) {
        const u = (y - 38) / 24;
        const x = 34 + (i - 2) * (2.5 + u * 10) + Math.sin(ph * 3 - u * 4 + i) * 3 * u + shake * (0.6 - u);
        const w = 2.5 + u * 2.3;
        left.push(x - w / 2, y);
        right.unshift(x + w / 2 + 0.6, y);
        mid.push(x, y);
      }
      part(() => poly(left.concat(right), (x, y) => {
        const fold = Math.sin((y - 38) / 24 * 8 - ph * 3 + i * 2);
        return clamp(base[i] + (fold > 0.45 ? 0.3 : fold < -0.45 ? -0.28 : 0), 0, 1);
      }), 1.8);
      curve(mid.slice(4, 22), i === 2 || i === 0 ? 1 : 0);
    }
    // 柄
    part(() => rod(34 + shake * 0.4, 40, 34 + shake, 8, 2.3, 0, 0.75));
    for (let y = 12; y < 34; y += 5) line(32 + shake * (1 - (y - 8) / 50), y + 1, 36 + shake * (1 - (y - 8) / 50), y - 1, 1);
    part(() => rect(29.5 + shake * 0.4, 36, 10, 4, (x, y) => (y < 37.4 ? 1 : y > 39 ? 0.25 : 0.75)));
    part(() => ball(34 + shake, 7, 3.2, 3.2, 0.2, 1));
    // 三段の輪と鈴
    [[14, 8, 4], [23, 12, 5], [32, 16, 7]].forEach(([y, rx, n], t) => {
      const ox = shake * (1 - t * 0.2);
      part(() => fill(34 + ox - rx, y - 4, 34 + ox + rx, y + 4, (x, yy) => {
        const nx = (x - 34 - ox) / rx, ny = (yy - y) / 3.5, d = nx * nx + ny * ny;
        return d <= 1 && d > 0.55;
      }, (x, yy) => (yy < y ? 0.9 : 0.55)), 1.5);
      for (let k = 0; k < n; k++) {
        const bx = 34 + ox - rx + k * (2 * rx / (n - 1));
        const jig = f < 24 ? ((f + k + t) % 4 < 2 ? 0 : 1) : 0;
        const by = y + 2.5 + Math.sin(k / (n - 1) * Math.PI) * 2.5 + jig;
        part(() => ball(bx, by, 3.2, 3.4, 0.2, 1));
        dot(bx - 1, by - 1.2, 1.5, 1);
        line(bx - 2, by + 1.4, bx + 2, by + 1.4, 0, 2);
        dot(bx, by + 2.2, 1.5, 0);
      }
    });
    const spots = [[17, 36], [51, 20], [21, 13], [53, 35], [45, 8], [14, 24]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 6) % 36;
      if (t < 9) spark(spots[k][0] + shake, spots[k][1], t < 3 || t > 5 ? 3 : 6);
    }
    if (f < 24 && f % 8 < 4) {
      for (const s of [-1, 1]) { glint(34 + s * 21, 21, 34 + s * 25, 19); glint(34 + s * 23, 28, 34 + s * 28, 28); }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return kagura_suzu_mono;
},
function(){
const cuica_mono = (() => {
  // 鳴き太鼓クイーカ 1bit 12fps
  const N = 36, SC = 2.1, CX = 35, CY = 33;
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
    const rub = Math.round(4 * Math.sin(ph * 3));
    const shk = Math.abs(rub) < 3 ? (f % 2 ? 1 : -1) : 0;
    const bands = (x, y) => {
      const u = (y - 15) / 38;
      return u < 0.1 ? 0.7 : u < 0.22 ? 1 : u < 0.34 ? 0.88 : u < 0.62 ? 0.62 : u < 0.76 ? 0.3 : u < 0.88 ? 0.85 : 0.18;
    };
    // 脚
    part(() => { rod(30, 51, 28, 60, 1.6, 0.2, 0.9); rod(46, 50, 49, 60, 1.6, 0.2, 0.9); });
    // 胴
    part(() => {
      ell(47 + shk, 34, 10, 19, (x, y) => (y < 24 ? 0.95 : y < 42 ? 0.78 : 0.5));
      poly([25, 15, 47 + shk, 15, 47 + shk, 53, 25, 53], bands);
      ell(25, 34, 12, 19, bands);
    });
    line(30, 19, 45, 19, 1, 3);
    part(() => fill(36, 13, 60, 55, (x, y) => {
      const nx = (x - 47 - shk) / 10.5, ny = (y - 34) / 19.5, d = nx * nx + ny * ny;
      return d <= 1 && d > 0.62 && x >= 45 + shk;
    }, (x, y) => (y < 28 ? 1 : y < 42 ? 0.6 : 0.35)), 1.5);
    for (const [x, y] of [[44, 18], [43, 34], [44, 50]]) {
      part(() => { rect(x - 8, y - 1, 9, 2.6, 0.8); rect(x, y - 2, 3, 5, 0.45); });
    }
    // 開いた面と内側の皮
    part(() => ell(25, 34, 10, 17, (x, y) => {
      const nx = (x - 25) / 10, ny = (y - 34) / 17;
      return nx * nx + ny * ny > 0.74 ? (ny < 0 ? 1 : 0.6) : 0;
    }));
    ell(27, 34, 6.5, 12.5, (x, y) => ((y - 34) / 12.5 + (x - 27) / 6.5 < -0.4 ? 0.4 : 0.72));
    const wave = (f % 6) / 6;
    const wrx = 2 + wave * 4, wry = 3 + wave * 8;
    ell(27, 34, wrx, wry, (x, y) => (((x - 27) / wrx) ** 2 + ((y - 34) / wry) ** 2 > 0.62 ? 1 : null));
    ell(27, 34, 1.8, 2.5, 0);
    // 細い棒とこする手
    part(() => rod(27, 34, 7, 45 + shk, 1.2, 0.5, 1));
    const hx = 14 - rub, hy = 41 + rub * 0.55;
    part(() => { ball(hx, hy, 4.6, 4.1, 0.65, 1); rod(hx - 1, hy + 3, hx - 4, hy + 8, 2.3, 0.6, 1); });
    curve([hx - 3, hy - 1, hx + 1, hy + 1, hx + 4, hy], 0);
    part(() => ball(hx - 3.5, hy + 8.5, 3.5, 3.3, 0.4, 0.95));
    line(hx - 5.6, hy + 8, hx - 2, hy + 9.4, 0); line(hx - 5, hy + 10, hx - 2.6, hy + 11, 0);
    part(() => rod(hx - 4, hy + 11.5, hx - 5, hy + 14.5, 3.4, 0, 0.45));
    // 曲線の音
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 12) % 36) / 36;
      const bx = 33 + i * 9 + u * 5, by = 11 - u * 5 - (i === 1 ? 1 : 0);
      if (u >= 0.8) continue;
      part(() => {
        for (let k = 0; k < 9; k++) {
          seg(bx + k * 0.9, by + Math.sin(k * 0.8 + ph * 3) * 2.4, bx + (k + 1) * 0.9, by + Math.sin((k + 1) * 0.8 + ph * 3) * 2.4, 0.9, 1);
        }
        ell(bx - 0.6, by + Math.sin(ph * 3) * 2.4 + 0.6, 1.9, 1.9, 1);
      });
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return cuica_mono;
},
function(){
const climbing_monkey_mono = (() => {
  // 紐のぼり猿のおもちゃ 1bit 12fps
  const N = 48, SC = 2.1, CX = 34, CY = 34.5;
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
    const up = f < 36;
    const step = (f / 6) | 0;
    const cyc = up ? step % 2 : 0;
    const my = up ? 45 - step * 4 - (f % 6 > 2 ? 2 : 0) : 21 + Math.round(24 * Math.pow((f - 36 + 1) / 12, 1.6));
    const ring = f >= 30 && f < 42;
    const swing = ring ? [2, -2][((f / 2) | 0) % 2] : 0;
    // 上の棒
    part(() => rod(13, 8, 55, 8, 3, 0.25, 1));
    curve([17, 8.4, 25, 7.8, 33, 8.6], 0); curve([39, 8, 46, 8.8, 52, 8], 0);
    part(() => { ball(12, 8, 3.6, 4.1, 0, 0.8); ball(56, 8, 3.6, 4.1, 0, 0.8); });
    // 紐
    const lx = (y) => 30 - (y - 10) * 0.16, rx = (y) => 38 + (y - 10) * 0.16;
    for (const sx of [lx, rx]) {
      part(() => seg(sx(11), 11, sx(62), 62, 0.8, 1), 1.5);
      for (let y = 13; y <= 60; y += 3) line(sx(y) - 0.6, y, sx(y + 1) + 0.6, y + 1.2, 0);
    }
    for (const [x, lo, hi] of [[lx(62), 0, 0.55], [rx(62), 0.3, 1]]) {
      part(() => ball(x + 0.5, 61, 3.7, 3.7, lo, hi));
      dot(x - 0.6, 59.8, 1.4, 1);
    }
    // 鈴
    part(() => { ball(49 + swing, 15, 4.6, 4.6, 0.2, 1); rect(44 + swing, 17, 11, 2, 0.7); });
    dot(47.4 + swing, 13.4, 1.8, 1); line(49 + swing, 19, 49 + swing, 22, 0, 2); dot(49 + swing, 21.5, 2, 0);
    if (ring) { glint(56, 13, 60, 11); glint(56, 19, 61, 20); glint(43, 13, 40, 11); }
    // 尾
    const y = my;
    part(() => {
      let ax = 37, ay = y + 14;
      for (let i = 1; i <= 14; i++) {
        const a = i * 0.34;
        const bx = 42 + Math.sin(a - 0.9) * (9 - i * 0.3), by = y + 18 - Math.cos(a - 0.9) * (6 - i * 0.2);
        seg(ax, ay, bx, by, 1.5, 0.3);
        ax = bx; ay = by;
      }
    });
    // 手足
    const limb = (x0, y0, x1, y1) => {
      const mx = (x0 + x1) / 2 + (x1 < 34 ? -4 : 4), mv = (y0 + y1) / 2 + 2;
      part(() => { rod(x0, y0, mx, mv, 2.6, 0, 0.55); rod(mx, mv, x1, y1, 2.4, 0, 0.55); });
      part(() => ball(x1, y1, 3, 2.8, 0.6, 1));
      line(x1 - 1.4, y1 + 0.3, x1 + 1.4, y1 + 0.3, 0);
    };
    const a = cyc ? 0 : 5;
    limb(30, y + 4, lx(y - 8 + a), y - 8 + a);
    limb(38, y + 4, rx(y - 3 - a), y - 3 - a);
    limb(31, y + 12, lx(y + 16 - a), y + 16 - a);
    limb(37, y + 12, rx(y + 11 + a), y + 11 + a);
    // 胴と頭
    part(() => ball(34, y + 8, 7, 8.5, 0, 0.55));
    ball(34, y + 10, 3.9, 4.9, 0.65, 1);
    part(() => { ball(26, y - 3, 3.5, 3.8, 0.1, 0.55); ball(42, y - 3, 3.5, 3.8, 0.1, 0.55); });
    ell(26, y - 2.6, 1.7, 2, 0.9); ell(42, y - 2.6, 1.7, 2, 0.9);
    part(() => ball(34, y - 3, 8, 7.5, 0, 0.55));
    ell(31.3, y - 3.2, 3.5, 3.5, 1); ell(36.7, y - 3.2, 3.5, 3.5, 1); ell(34, y + 0.6, 5, 3.3, 1);
    for (const ex of [31.6, 36.6]) {
      if (up) { ell(ex, y - 3.4, 1.3, 1.6, 0); dot(ex - 0.4, y - 4, 0.8, 1); }
      else curve([ex - 1.6, y - 2.4, ex, y - 4, ex + 1.6, y - 2.4], 0, 2);
    }
    dot(33.3, y - 0.8, 1, 0); dot(34.9, y - 0.8, 1, 0);
    curve([31.6, y + 0.8, 34, y + 2.2, 36.6, y + 0.8], 0);
    if (!up && f < 45) for (const x of [24, 44]) glint(x, y - 15, x, y - 10);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return climbing_monkey_mono;
},
function(){
const play_vegetables_mono = (() => {
  // 切れるままごと野菜 1bit 12fps
  const N = 48, SC = 2.08, CX = 34, CY = 32.5;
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
    let ky, gap;
    if (f < 10) { ky = 0; gap = 0; }
    else if (f < 14) { ky = [6, 14, 22, 26][f - 10]; gap = f === 13 ? 1 : 0; }
    else if (f < 20) { ky = 26; gap = [3, 5, 6, 5, 5, 5][f - 14]; }
    else if (f < 28) { ky = 26 - (f - 19) * 3; gap = 5; }
    else if (f < 36) { ky = 0; gap = 5; }
    else if (f < 41) { ky = 0; gap = [4, 3, 1, 0, 0][f - 36]; }
    else { ky = 0; gap = 0; }
    // まな板
    part(() => { poly([8, 47, 60, 47, 65, 55, 3, 55], 0.9); rect(3, 55, 63, 6, (x, y) => (y < 56.2 ? 1 : y > 59 ? 0.15 : 0.45)); });
    line(3, 55.4, 66, 55.4, 0);
    for (const [x, y, l] of [[10, 50, 9], [27, 53, 14], [48, 50, 9], [52, 53, 8], [20, 48.6, 6]]) line(x, y, x + l, y, 0.3);
    for (const [x, l] of [[8, 12], [30, 10], [50, 12]]) line(x, 58, x + l, 58, 0);
    // 大根
    const radish = (side) => {
      const off = side * gap;
      part(() => fill(3, 30, 66, 52, (x, y) => {
        if (side < 0 ? x - off > 29 : x - off <= 29) return false;
        const lx = x - off, nx = (lx - 27) / 19, ny = (y - 43) / 8.5;
        return nx * nx + ny * ny <= 1 || ((lx - 10) / 10) ** 2 + ((y - 45) / 3) ** 2 <= 1;
      }, (x, y) => clamp(1.05 - Math.max(0, (y - 43) / 8.5) * 0.65, 0, 1)));
      const marks = side > 0 ? [[36, 40], [33, 46], [41, 45]] : [[15, 43], [20, 47], [22, 39]];
      for (const [x, y] of marks) line(x + off, y, x + 3 + off, y, 0);
      if (gap > 1) {
        const x = side < 0 ? 28 + off : 31 + off;
        part(() => ell(x, 43, 2.8, 8, 0.95), 1.5);
        rect(x - 1.2, 39, 2.4, 8, 0.25);
        rect(x - 1.2, 41, 2.4, 4, 0.95);
        dot(x, 40.2, 0.8, 1); dot(x, 46, 0.8, 1);
      }
    };
    radish(-1); radish(1);
    // 葉
    const bx = 45 + gap;
    for (const [x, y, rx, ry] of [[bx + 6, 36, 4, 6], [bx + 10, 41, 6, 4], [bx + 8, 47, 5, 3.5]]) {
      part(() => { seg(bx, 43, x, y, 1.3, 0.6); ball(x, y, rx, ry, 0.12, 0.75); });
      line(bx + 1, 43, x + (x - bx) * 0.25, y + (y - 43) * 0.25, 1);
      line(x, y, x + 2.4, y + (y < 41 ? 0.6 : -1.4), 0);
    }
    // 苺
    part(() => fill(5, 45, 23, 61, (x, y) => {
      const u = (y - 47) / 13;
      if (u < 0 || u > 1) return false;
      const w = u < 0.3 ? 6 + u * 8 : 8.4 * (1 - (u - 0.3) * 1.15);
      return Math.abs(x - 14) <= Math.max(1, w);
    }, (x, y) => clamp(0.3 - (x - 14) / 26 - (y - 53) / 30, 0.06, 0.75)));
    for (const [x, y] of [[11, 50], [16, 51], [13.6, 54], [18.6, 49], [15, 57], [9, 52.4]]) { dot(x, y, 1.6, 0); dot(x, y - 0.2, 0.9, 1); }
    part(() => { poly([8, 46, 14, 43, 20, 46, 17, 49, 14, 47, 11, 49], 0.7); seg(14, 45, 15, 41, 1, 0.4); }, 1.6);
    // 包丁
    const kx = 29, y0 = 9 + ky;
    part(() => poly([kx - 4, y0, kx + 7, y0, kx + 7, y0 + 15, kx + 3, y0 + 19, kx - 4, y0 + 20], (x, y) => (x < kx - 2 || y > y0 + 16.4 ? 1 : x > kx + 4 ? 0.45 : 0.78)));
    part(() => { rod(kx + 1, y0 - 1, kx + 1, y0 - 6, 2, 0, 0.45); rect(kx - 2, y0 - 1.4, 7, 2.2, 0.15); });
    curve([kx - 2, y0 + 17, kx + 2, y0 + 16.4, kx + 5, y0 + 14], 0);
    curve([kx + 1, y0 + 3, kx + 1.6, y0 + 8, kx + 1, y0 + 12], 0);
    curve([kx + 3.4, y0 + 6, kx + 3, y0 + 13], 0);
    if (f >= 13 && f < 17) {
      for (const s of [-1, 1]) { glint(29 + s * 9, 31, 29 + s * 13, 26); glint(29 + s * 11, 36, 29 + s * 17, 34); }
    }
    if (f >= 39 && f < 45) spark(29, 33, f < 41 || f > 43 ? 4 : 8);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return play_vegetables_mono;
},
function(){
const paper_dollset_mono = (() => {
  // 紙の着せ替え人形 1bit 12fps
  const N = 60, SC = 2.06, CX = 36.5, CY = 34;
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
    const k = (f / 20) | 0, t = f % 20;
    const cx = 27;
    const cloth = (kind, ox, cy, sq) => {
      const w = (v) => ox + v * sq;
      part(() => {
        for (const s of [-1, 1]) {
          rect(ox + s * 8 * sq - 2, cy - 2, 5, 4, 1);
          rect(ox + s * 11 * sq - 2, cy + 14, 5, 4, 1);
        }
      }, 1.5);
      part(() => {
        if (kind === 0) {
          poly([w(-6), cy - 3, w(-2), cy - 1, w(2), cy - 1, w(6), cy - 3, w(9), cy + 3, w(5), cy + 5, w(5), cy + 8, w(12), cy + 20, w(-12), cy + 20, w(-5), cy + 8, w(-5), cy + 5, w(-9), cy + 3], (x) => (x < ox - 5 * sq ? 0.6 : x > ox + 5 * sq ? 0.2 : 0.4));
        } else if (kind === 1) {
          poly([w(-6), cy - 3, w(6), cy - 3, w(11), cy + 8, w(7), cy + 10, w(6), cy + 6, w(6), cy + 10, w(-6), cy + 10, w(-6), cy + 6, w(-7), cy + 10, w(-11), cy + 8], (x, y) => (((y - cy + 40) % 4) < 1.6 ? 1 : 0.3));
          poly([w(-7), cy + 10, w(7), cy + 10, w(8), cy + 21, w(2), cy + 21, w(0), cy + 14, w(-2), cy + 21, w(-8), cy + 21], 0.08);
        } else {
          poly([w(-7), cy - 3, w(-2), cy, w(2), cy, w(7), cy - 3, w(8), cy + 8, w(11), cy + 20, w(-11), cy + 20, w(-8), cy + 8], (x, y) => (x < ox - 4 * sq ? 0.95 : 0.78));
        }
      });
      if (kind === 0) {
        rect(ox - 5 * sq, cy + 7.6, 11 * sq, 2, 1);
        for (let i = -9; i <= 9; i += 3.6) dot(ox + i * sq, cy + 17.4, 1.4 * sq, 1);
        curve([w(-2), cy + 10, w(-5), cy + 19], 0); curve([w(2), cy + 10, w(5), cy + 19], 0);
      } else if (kind === 1) {
        line(ox, cy - 2, ox, cy + 10, 0, 2);
        dot(ox + 1.6 * sq, cy + 1, 1.4, 1); dot(ox + 1.6 * sq, cy + 5.4, 1.4, 1);
        line(w(-5), cy + 12, w(5), cy + 12, 1);
      } else {
        for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) dot(ox + i * (5 + j) * sq + (j % 2) * 2 * sq, cy + 11 + j * 3, 1.5 * sq, 0);
        rect(ox - 7.6 * sq, cy + 7.4, 15.4 * sq, 2.2, 0.25);
        ell(ox, cy + 3, 1.8, 1.8, 0); dot(ox, cy + 3, 1.2, 1);
      }
    };
    // 台紙の型
    part(() => {
      ell(cx, 18, 14, 13, 0.94);
      poly([cx - 7, 28, cx + 7, 28, cx + 15, 45, cx + 11, 47, cx + 7, 39, cx + 8, 60, cx - 8, 60, cx - 7, 39, cx - 11, 47, cx - 15, 45], 0.94);
      rect(cx - 13, 58, 27, 6, 0.7);
    });
    line(cx - 10, 62, cx + 10, 62, 0);
    // 髪
    part(() => { ball(cx, 17, 11.5, 11, 0, 0.5); ball(cx - 10, 24, 3, 5, 0, 0.4); ball(cx + 10, 24, 3, 5, 0, 0.4); });
    // 体
    part(() => {
      for (const s of [-1, 1]) {
        seg(cx + s * 5, 31, cx + s * 11, 44, 2, 1);
        seg(cx + s * 3, 42, cx + s * 4, 57, 2.2, 1);
      }
      rect(cx - 5, 30, 11, 15, 1);
    }, 1.6);
    part(() => { ball(cx - 4.5, 59, 3.5, 2.5, 0, 0.5); ball(cx + 4.5, 59, 3.5, 2.5, 0, 0.5); });
    part(() => ell(cx, 21, 8.5, 8, 1), 1.6);
    part(() => poly([cx - 10, 18, cx - 8, 11, cx, 8, cx + 8, 11, cx + 10, 18, cx + 3, 15, cx - 1, 18, cx - 4, 15], 0.22), 1.5);
    curve([cx - 6, 13, cx - 3, 11, cx + 2, 10.4], 1, 2);
    for (const ex of [cx - 3.2, cx + 3.4]) {
      if (f % 30 > 27) line(ex - 1.4, 22, ex + 1.4, 22, 0, 2);
      else { ell(ex, 22, 1.3, 1.8, 0); dot(ex - 0.4, 21.3, 0.8, 1); }
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(cx + s * 4.8 + i * 1.1 - 1, 25.8, cx + s * 4.8 + i * 1.1 - 1.6, 26.8, 0);
    curve([cx - 1.6, 25.6, cx, 26.8, cx + 1.6, 25.6], 0);
    // 着ている服
    cloth(t < 9 ? (k + 2) % 3 : k, cx, 33, 1);
    // 次の服の台紙
    part(() => rect(48, 37, 18, 26, 0.55));
    cloth((k + 1) % 3, 56.5, 41, 0.6);
    // 飛んでくる服
    if (t < 9) {
      const u = t / 9;
      cloth(k, 57 + (cx - 57) * u, 33 - Math.sin(u * Math.PI) * 15, 0.55 + 0.45 * Math.abs(Math.cos(u * Math.PI * 2)));
    }
    if (t >= 9 && t < 15) { spark(cx - 15, 34, t < 11 ? 6 : 4); spark(cx + 15, 50, t < 11 ? 4 : 6); }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return paper_dollset_mono;
},
function(){
const button_spinner_mono = (() => {
  // ぶんぶんゴマ 1bit 12fps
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
    const ph = f * Math.PI * 2 / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const speed = Math.abs(Math.sin(ph * 2));
    const cx = 34, cy = 34;
    const ang = -Math.cos(ph * 2) * 9;
    // 紐
    for (const s of [-1, 1]) {
      const end = cx + s * (30 - (1 - pull) * 3);
      const twist = 1 - pull;
      for (const o of [-1, 1]) {
        const p = [];
        for (let i = 0; i <= 20; i++) {
          const u = i / 20;
          p.push(cx + s * 13 + (end - cx - s * 13) * u, cy + o * (1.5 + 8 * (1 - u)) + o * Math.sin(u * 16 + ph * 4) * 3 * twist * Math.sin(u * Math.PI));
        }
        curve(p, 0, 4);
        curve(p, o < 0 ? 1 : 0.6, 2);
      }
    }
    // 取っ手
    for (const s of [-1, 1]) {
      const x = cx + s * (30 - (1 - pull) * 3);
      part(() => rod(x, cy - 9, x, cy + 9, 2.8, 0.15, 1));
      part(() => { ball(x, cy - 10, 3.1, 2.6, 0, 0.8); ball(x, cy + 10, 3.1, 2.6, 0, 0.8); });
      for (let j = -4; j <= 4; j += 4) line(x - 2.4, cy + j, x + 2.4, cy + j + 0.8, 0);
    }
    // 円盤
    const hue = [0.1, 0.92, 0.5, 0.72];
    part(() => ell(cx, cy, 14.5, 14.5, (x, y) => {
      const nx = (x - cx) / 14.5, ny = (y - cy) / 14.5;
      const d = Math.sqrt(nx * nx + ny * ny);
      const lit = -0.5 * nx - 0.6 * ny;
      if (d > 0.82) return clamp(0.55 + lit * 0.8, 0, 1);
      let a = Math.atan2(ny, nx) + ang;
      if (speed > 0.75) {
        if (Math.floor((a + d * 3) * 3) % 5 === 0) return 1;
        return hue[Math.floor(d * 9 + f) % 4];
      }
      a = ((a % 6.2832) + 6.2832) % 6.2832;
      return clamp(hue[Math.floor(a / 1.5708) % 4] + lit * 0.15, 0, 1);
    }), 2.4);
    fill(cx - 13, cy - 13, cx + 13, cy + 13, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      return d > 11.2 && d <= 11.9;
    }, 0);
    fill(cx - 12, cy - 12, cx + 12, cy + 12, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      return d > 7.2 && d <= 8.2;
    }, (x, y) => (x + y < cx + cy ? 0 : 1));
    const turn = speed > 0.75 ? 0.785 : -ang;
    const c = Math.cos(turn), s = Math.sin(turn);
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      const x = cx + dx * c - dy * s, y = cy + dx * s + dy * c;
      part(() => ell(x, y, 2.3, 2.3, 0), 1.5);
      dot(x + 0.8, y + 0.8, 1, 1);
    }
    curve([cx - 12, cy - 4.5, cx - 9.5, cy - 9.5, cx - 4.5, cy - 12], 1, 2);
    if (speed > 0.6) {
      for (const a0 of [2.2, 5.3, 0.6, 3.9]) {
        const p = [];
        for (let i = 0; i < 9; i++) {
          const a = a0 + i * 0.07 + ph * 3;
          p.push(cx + Math.cos(a) * 19, cy + Math.sin(a) * 20);
        }
        curve(p, 0, 4);
        curve(p, 1, 2);
      }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return button_spinner_mono;
},
function(){
const catcher_gear_mono = (() => {
  // 捕手のマスクとミット 1bit 12fps
  const N = 36, SC = 1.98, CX = 37, CY = 33;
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
    let bx = null, by = 0, close = 0;
    if (f < 12) { bx = 60 - f * 1.2; by = 8 + f * f * 0.16; }
    else if (f < 24) { close = f < 14 ? 1 : f < 22 ? 2 : 1; }
    const hit = f >= 12 && f < 17;
    const kx = hit ? [2, -1, 1, 0, 0][f - 12] : 0;
    // 胸当て
    part(() => poly([6, 34, 14, 31, 18, 36, 24, 36, 28, 31, 35, 34, 32, 46, 33, 60, 21, 63, 9, 60, 10, 46], (x) => (x > 26 ? 0.1 : x < 13 ? 0.45 : 0.25)));
    for (const y of [42, 49, 56]) { line(11, y, 31, y, 0, 2); line(11, y + 1.4, 31, y + 1.4, 1); }
    line(21, 38, 21, 61, 0, 2);
    part(() => { rod(7, 34, 4, 44, 1.5, 0, 0.3); rod(34, 34, 38, 44, 1.5, 0, 0.3); });
    // マスク
    part(() => ell(21, 18, 15, 16, (x, y) => {
      const nx = (x - 21) / 15, ny = (y - 18) / 16;
      return nx * nx + ny * ny > 0.56 ? (nx + ny < -0.5 ? 0.8 : nx + ny > 0.6 ? 0.12 : 0.4) : 0;
    }));
    part(() => { ball(21, 6, 8, 3, 0.15, 0.75); ball(21, 30, 7, 3.2, 0.15, 0.75); });
    for (const y of [12, 18, 24]) part(() => rod(10, y, 32, y, 1, 0.6, 1), 1.4);
    for (const x of [16, 26]) part(() => rod(x, 10, x, 27, 0.8, 0.5, 1), 1.4);
    // ミット
    const mx = 46 + kx, my = 44;
    part(() => rod(mx + 8, my + 10, mx + 11, my + 15, 5, 0.05, 0.6));
    part(() => ball(mx, my, 17.5 - close, 17, 0.08, 0.72));
    fill(mx - 18, my - 18, mx + 18, my + 18, (x, y) => {
      const d = Math.hypot((x - mx) / (14 - close), (y - my) / 14);
      return d > 0.9 && d <= 1 && Math.floor((Math.atan2(y - my, x - mx) + 4) * 9) % 3 !== 0;
    }, 1);
    if (close < 2) {
      part(() => ell(mx - 1, my + 1, 8.5 - close * 3, 8.5 - close, (x, y) => (y - my + x - mx < -3 ? 0 : 0.2)), 1.5);
      part(() => ball(mx - 11 + close * 4, my - 8 + close, 5.5, 8, 0.12, 0.8));
      part(() => { seg(mx - 8 + close * 3, my - 13, mx - 1, my - 15, 1.2, 0.6); seg(mx - 7 + close * 3, my - 8, mx - 1, my - 14, 1, 0.9); });
    } else {
      part(() => ball(mx - 6, my - 1, 9, 13, 0.1, 0.75));
      part(() => ball(mx + 4, my - 4, 7, 11, 0.1, 0.75));
      line(mx - 1, my - 14, mx - 2, my + 12, 0, 3);
      for (let y = -10; y < 8; y += 4) glint(mx - 3.4, my + y, mx + 1.4, my + y + 1);
    }
    const ball2 = (x, y) => {
      part(() => ball(x, y, 5.3, 5.3, 0.65, 1));
      curve([x - 2.6, y - 3.6, x - 1.6, y, x - 2.6, y + 3.6], 0, 2);
      curve([x + 2.6, y - 3.6, x + 1.6, y, x + 2.6, y + 3.6], 0, 2);
    };
    if (bx !== null) {
      glint(bx + 4, by - 4, bx + 10, by - 7.4);
      glint(bx + 6.4, by - 0.6, bx + 11, by - 2.4);
      ball2(bx, by);
    } else if (close === 1) ball2(mx, my - 1);
    else if (f >= 24) ball2(mx - 1, my + 1 - Math.sin((f - 24) / 12 * Math.PI) * 5);
    if (hit) {
      for (const [a, b, c, d] of [[-16, -16, -21, -21], [0, -21, 0, -27], [15, -15, 20, -20], [19, -2, 23, -3]]) glint(mx + a, my + b, mx + c, my + d);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return catcher_gear_mono;
}
]);
