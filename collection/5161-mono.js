window.pixelBatch("5161-mono",[
function(){
const curling_broom_mono = (() => {
  // 氷を掃くブラシ 1bit 12fps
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
    const ph = f * Math.PI * 2 / N;
    const s = Math.sin(ph * 4);
    const hx = 30 + Math.round(s * 7);
    const dir = Math.cos(ph * 4) > 0 ? 1 : -1;
    // 氷面
    part(() => ell(34, 55, 31, 10, (x, y) => {
      const nx = (x - 34) / 31, ny = (y - 55) / 10;
      return ny > 0.55 ? 0.45 : nx + ny * 2 < -0.6 ? 1 : 0.86;
    }));
    for (const [x, y, l] of [[9, 55, 7], [46, 60, 9], [22, 61, 6], [52, 50, 7], [14, 50, 5]]) { line(x, y, x + l, y, 1, 2); line(x + 1, y + 1.2, x + l + 1, y + 1.2, 0); }
    line(hx - 14, 57, hx + 14, 57, 0); line(hx - 10, 59.4, hx + 10, 59.4, 0);
    // ブラシ頭
    part(() => {
      poly([hx - 13, 45, hx + 11, 45, hx + 14, 49, hx - 16, 49], 0.75);
      rect(hx - 16, 49.4, 31, 3.6, (x) => (x < hx - 13 ? 0.55 : x > hx + 10 ? 0.06 : 0.25));
    });
    line(hx - 15, 49.4, hx + 14, 49.4, 1);
    part(() => {
      for (let i = 0; i < 30; i++) {
        const x = hx - 15 + i, bend = -dir * (i % 2 ? 1 : 2);
        line(x, 53.6, x + bend, 55.4 + (i % 3 === 0 ? 0 : 0.8), i % 3 === 0 ? 0 : 1, 2);
      }
    }, 1.5);
    // 長い柄
    const tx = 56 + Math.round(s * 3), ty = 6;
    part(() => rod(hx + 1, 44, tx, ty, 2.2, 0.15, 1));
    part(() => ball(hx + 1, 45, 4.2, 3, 0.2, 1));
    const at = (u) => [hx + 1 + (tx - hx - 1) * u, 44 + (ty - 44) * u];
    for (const u of [0.6, 0.94]) {
      const a = at(u - 0.07), b = at(u + 0.07);
      part(() => rod(a[0], a[1], b[0], b[1], 2.9, 0, 0.3), 1.5);
      for (let k = -1; k <= 1; k++) { const p = at(u + k * 0.04); line(p[0] - 1.6, p[1] - 0.8, p[0] + 1.6, p[1] + 1, 1); }
    }
    // 霜の粉
    for (let i = 0; i < 22; i++) {
      const t = ((f * 3 + i * 7) % 27) / 27;
      const side = i % 2 ? 1 : -1;
      const x = hx + side * (12 + t * (6 + i % 5));
      const y = 53 - Math.sin(t * Math.PI) * (4 + (i % 7) * 1.4);
      if (t < 0.5) { dot(x, y, 2.6, 0); dot(x, y, 1.4, 1); }
      else { dot(x, y, 1.6, 0); dot(x, y, 0.5, 1); }
    }
    const t = f % 18;
    if (t < 9) spark(12, 42, t < 3 || t > 5 ? 4 : 7);
    else spark(58, 39, t < 12 || t > 14 ? 4 : 7);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return curling_broom_mono;
},
function(){
const rose_quartz_mono = (() => {
  // 紅水晶の原石 1bit 12fps
  const N = 48, SC = 2.12, CX = 34, CY = 34;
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
    const glow = (Math.sin(ph * 2) + 1) / 2;
    const crystal = (bx, by, tx, ty, w) => {
      const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const P = (u, v) => [bx + ux * u + nx * v, by + uy * u + ny * v];
      const sh = len - w * 0.9;
      const face = (list, tone) => poly(list.flat(), tone);
      const ln = (a, b, tone, wd) => line(a[0], a[1], b[0], b[1], tone, wd);
      part(() => {
        face([P(0, -w), P(sh, -w), P(sh + 2, -w * 0.3), P(0, -w * 0.3)], 0.92);
        face([P(0, -w * 0.3), P(sh + 2, -w * 0.3), P(sh + 1, w * 0.45), P(0, w * 0.45)], 0.74);
        face([P(0, w * 0.45), P(sh + 1, w * 0.45), P(sh - 1, w), P(0, w)], 0.36);
        face([P(sh, -w), P(len, 0), P(sh + 2, -w * 0.3)], 1);
        face([P(sh + 2, -w * 0.3), P(len, 0), P(sh + 1, w * 0.45)], 0.86);
        face([P(sh + 1, w * 0.45), P(len, 0), P(sh - 1, w)], 0.55);
      });
      ln(P(1, -w * 0.3), P(sh + 2, -w * 0.3), 0);
      ln(P(1, w * 0.45), P(sh + 1, w * 0.45), 0);
      ln(P(sh, -w), P(sh + 2, -w * 0.3), 0);
      ln(P(sh + 2, -w * 0.3), P(sh + 1, w * 0.45), 0);
      ln(P(sh + 1, w * 0.45), P(sh - 1, w), 0);
      ln(P(sh + 2, -w * 0.3), P(len - 0.6, 0), 0);
      ln(P(2, -w * 0.12), P(sh, -w * 0.12), 1);
      ln(P(sh * 0.2, 0), P(sh * (0.45 + 0.35 * glow), w * 0.12), 1, 2);
    };
    crystal(27, 50, 10, 21, 6);
    crystal(42, 50, 58, 17, 6.5);
    crystal(34, 50, 33, 4, 10);
    crystal(46, 54, 62, 39, 5);
    crystal(24, 54, 6, 41, 5);
    crystal(30, 56, 22, 34, 5.5);
    crystal(40, 56, 46, 30, 5);
    // 母岩
    part(() => poly([9, 55, 17, 50, 26, 55, 34, 51, 43, 56, 52, 50, 61, 55, 58, 62, 40, 65, 20, 64, 12, 61], (x, y) => (y < 56 ? 0.6 : x < 30 ? 0.36 : 0.18)));
    curve([11, 56, 20, 57, 26, 55, 30, 59, 39, 57, 43, 56, 49, 59, 59, 55], 0);
    curve([20, 57, 22, 63], 0); curve([39, 57, 38, 64], 0); curve([49, 59, 50, 63], 0);
    curve([13, 55, 17, 51.6, 23, 55], 1); curve([46, 55, 52, 52, 57, 55], 1);
    for (const [x, y] of [[17, 55], [33, 59], [50, 56], [43, 61], [25, 61]]) { dot(x, y, 2.2, 0); dot(x, y, 1.2, 1); }
    // 移り動くきらめき
    const spots = [[31, 15], [53, 28], [14, 29], [44, 40], [25, 43], [58, 43]];
    const k = (f / 8) | 0, t = f % 8;
    const r = [3, 5, 7, 9, 9, 7, 5, 3][t];
    spark(spots[k][0], spots[k][1], r);
    if (r > 4) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) glint(spots[k][0] + a * 1.2, spots[k][1] + b * 1.2, spots[k][0] + a * 2.2, spots[k][1] + b * 2.2);
    const o = spots[(k + 3) % 6];
    if (t < 4) spark(o[0] + 3, o[1] - 2, 3);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return rose_quartz_mono;
},
function(){
const rebar_bundle_mono = (() => {
  // 鉄筋の束 1bit 12fps
  const N = 48, SC = 2.04, CX = 34, CY = 33;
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
    const ends = [[13, 49], [24, 51], [35, 53], [18.5, 40], [29.5, 42], [24, 31]];
    const DX = 30, DY = -15;
    const order = [3, 5, 4, 0, 1, 2];
    const lit = f >= 12 && f < 36 ? ((f - 12) / 4) | 0 : -1;
    const push = f === 9 ? 2 : f === 10 ? 3 : f === 11 ? 1 : 0;
    const draw = (i) => {
      const [ex, ey] = ends[i];
      const x0 = ex + (i === 5 ? push : 0), y0 = ey - (i === 5 ? push * 0.5 : 0);
      part(() => rod(x0, y0, x0 + DX, y0 + DY, 5, 0, 0.85));
      for (let u = 0.2; u < 0.95; u += 0.12) {
        const x = x0 + DX * u, y = y0 + DY * u;
        line(x - 1.6, y - 4, x + 1.6, y + 2.4, 0, 2);
        line(x - 0.4, y - 4, x + 2.8, y + 2.4, 1);
      }
      part(() => ball(x0, y0, 5, 5.2, 0.15, 0.95));
      const on = lit === order.indexOf(i);
      ell(x0, y0, 3.7, 3.9, 0);
      ell(x0, y0, 3, 3.2, on ? 1 : 0.45);
      if (!on) { ell(x0 - 0.6, y0 - 0.6, 1.6, 1.8, 0.8); dot(x0 + 1, y0 + 1, 1, 0); }
      else spark(x0 - 2, y0 - 3, 6);
    };
    [2, 1, 0, 4, 3, 5].forEach(draw);
    // 針金の結束
    for (const u of [0.34, 0.74]) {
      const at = (i) => [ends[i][0] + DX * u, ends[i][1] + DY * u];
      const a = at(0), t = at(5), c = at(2);
      const p = [a[0] - 1, a[1] + 5, a[0] - 3, a[1] - 5, t[0] - 1.5, t[1] - 6, t[0] + 3, t[1] - 5, c[0] + 4, c[1] - 3];
      curve(p, 0, 4);
      curve(p, 1, 2);
      const q = [t[0] - 2, t[1] - 10.4, t[0] + 0.4, t[1] - 6.6, t[0] + 4.2, t[1] - 9.4];
      curve(q, 0, 4);
      curve(q, 1, 2);
    }
    // こんと当てる棒の先
    let gap = 10;
    if (f < 6) gap = 12;
    else if (f < 9) gap = [9, 5, 1][f - 6];
    else if (f < 16) gap = [2, 3, 4, 6, 8, 9, 10][f - 9];
    else if (f > 40) gap = 10 + Math.min(2, f - 40);
    const hx = ends[5][0] - 3 - gap * 0.7, hy = ends[5][1] - 1 - gap * 0.3;
    part(() => rod(hx - 7, hy - 14, hx - 1, hy - 2, 2.2, 0.35, 1));
    part(() => rod(hx - 4, hy + 2, hx + 2, hy - 4, 3, 0.1, 0.95));
    if (f >= 9 && f < 13) {
      const [x, y] = ends[5];
      for (const [a, b, c, d] of [[-8, -3, -12, -4], [-3, -9, -4, -13], [3, -9, 6, -13]]) glint(x + a, y + b, x + c, y + d);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return rebar_bundle_mono;
},
function(){
const lace_fabric_mono = (() => {
  // 花模様のレース生地 1bit 12fps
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
    const wave = (y) => Math.sin(y * 0.22 - ph) * Math.min(1, (y - 18) / 20) * 3.5;
    const edgeL = (y) => 17 - (y - 18) * 0.24 + wave(y);
    const edgeR = (y) => 51 + (y - 18) * 0.22 + wave(y + 5);
    const bottom = (x) => 58 + Math.sin(x * 0.12 - ph) * 2.5 + Math.abs(Math.sin((x + 1) * Math.PI / 8)) * 3.5;
    // 流れ出る布
    part(() => fill(2, 18, 66, 66, (x, y) => x >= edgeL(y) && x <= edgeR(y) && y <= bottom(x), (x, y) => {
      const u = (x - edgeL(y)) / (edgeR(y) - edgeL(y));
      const fold = Math.sin(u * 11 + (y - 18) * 0.06 - ph);
      return fold > 0.4 ? 1 : fold < -0.55 ? 0.7 : 0.9;
    }));
    // 花と葉の透かし
    for (const [bx, by] of [[24, 29], [44, 33], [31, 44], [53, 49], [15, 49]]) {
      const x = bx + wave(by + 2) * 0.9, y = by + Math.sin(bx * 0.2 - ph);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.5;
        const cx = x + Math.cos(a) * 3.9, cy = y + Math.sin(a) * 3.9;
        ell(cx, cy, 1.55, 1.55, 0);
        dot(cx + 0.5, cy + 0.6, 0.6, 1);
      }
      ell(x, y, 1.5, 1.5, 0); dot(x, y, 1.2, 1);
    }
    for (const [bx, by, d] of [[32, 34, 1], [44, 46, -1], [20, 41, -1], [38, 53, 1], [52, 38, 1], [25, 55, -1]]) {
      const x = bx + wave(by) * 0.9, y = by + Math.sin(bx * 0.2 - ph);
      poly([x, y, x + 2 * d, y - 3, x + 6 * d, y - 4, x + 4 * d, y - 0.6], 0);
      line(x, y, x + 4.4 * d, y - 2.8, 1);
    }
    // 縁の飾り穴
    for (let x = 6; x <= 62; x += 4) {
      const y = bottom(x) - 3;
      if (x > edgeL(y) + 1.5 && x < edgeR(y) - 1.5) dot(x, y, 1.6, 0);
    }
    for (let x = 6; x <= 62; x += 1.5) {
      const y = bottom(x) - 6;
      if (x > edgeL(y) + 1 && x < edgeR(y) - 1) dot(x, y, 0.5, 0);
    }
    // 巻き芯
    part(() => rod(6, 12, 62, 12, 3, 0.15, 0.7));
    part(() => rect(12, 4, 44, 17, (x, y) => {
      const u = (y - 4) / 17;
      return u < 0.12 ? 0.8 : u < 0.36 ? 1 : u < 0.66 ? 0.85 : u < 0.85 ? 0.6 : 0.35;
    }));
    for (let x = 16; x < 54; x += 6) {
      line(x, 8.4, x + 2.4, 6, 0); line(x + 3, 15.4, x + 5.4, 13, 0);
      dot(x + 1, 11, 1.4, 0); dot(x + 4, 10.2, 1, 0);
    }
    line(13, 20, 55, 20, 0);
    part(() => ell(12, 12, 3.6, 8.6, (x, y) => (((x - 12) / 3.6) ** 2 + ((y - 12) / 8.6) ** 2 < 0.25 ? 0.3 : y < 11 ? 1 : 0.75)));
    curve([11, 7, 9.6, 11, 10.4, 16, 12.4, 17.4, 14, 14, 13.4, 9.4, 12, 9], 0);
    part(() => ball(56, 12, 3.6, 8.6, 0.2, 0.9));
    part(() => { ball(6, 12, 3, 5, 0, 0.6); ball(62, 12, 3, 5, 0, 0.6); });
    // 縁の光
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % N) / N;
      const y = 23 + t * 35;
      spark(k ? edgeR(y) - 1 : edgeL(y) + 1, y, f % 8 < 4 ? 4 : 6);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return lace_fabric_mono;
},
function(){
const chopstick_rest_mono = (() => {
  // 動物の箸置き 1bit 12fps
  const N = 48, SC = 2.05, CX = 34.5, CY = 35;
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
    const t = f % 24;
    const tw = t < 12 ? 0 : [0, 2, 4, 2, -1, 1, 0, 0, 0, 0, 0, 0][t - 12];
    const bob = t < 14 ? 0 : [-2, -4, -3, -1, 0, -1, 0, 0, 0, 0][t - 14];
    const fur = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (x, y) => {
      const v = -0.45 * (x - cx) / rx - 0.55 * (y - cy) / ry;
      return v < -0.5 ? 0.55 : v < -0.2 ? 0.8 : 1;
    });
    // 陶の台
    part(() => ball(34, 55, 30, 8, 0, 0.5));
    ell(34, 53, 25, 4.6, (x, y) => ((y - 53) / 4.6 < -0.2 ? 0 : 0.3));
    curve([8, 57, 16, 61, 28, 62.4], 1);
    for (const [x, y] of [[13, 58.6], [23, 60.6], [34, 61.4], [45, 60.6], [55, 58.6]]) { dot(x, y, 2.4, 0); dot(x, y, 1.6, 1); dot(x, y, 0.4, 0); }
    // 尾と体
    part(() => fur(58, 39, 6, 6));
    part(() => fur(39, 42, 21, 12));
    part(() => fur(49, 45, 10, 8.5));
    part(() => { fur(46, 52, 8, 3); fur(27, 51.5, 6, 3); fur(16, 52, 6, 3); });
    for (const x of [14, 18, 25, 29, 44, 48]) line(x, 52.4, x, 54, 0);
    // 耳
    part(() => rod(25, 30, 36 + tw * 0.5, 14 - tw, 3.6, 0.6, 1));
    part(() => seg(19, 29, 22 + tw, 9 + Math.abs(tw) * 0.5, 4.2, 1));
    seg(20, 25, 22 + tw * 0.9, 12 + Math.abs(tw) * 0.5, 1.7, 0.5);
    seg(28, 27, 35 + tw * 0.5, 17 - tw, 1.2, 0.3);
    // 頭
    part(() => fur(20, 39, 13, 11.5));
    for (const ex of [15, 25]) {
      if (t >= 6 && t < 9) line(ex - 1.8, 39, ex + 1.8, 39, 0, 2);
      else { ell(ex, 38.8, 1.5, 2.3, 0); dot(ex - 0.5, 37.8, 1, 1); }
    }
    ell(11.4, 43, 2, 1.2, 0.55); ell(28.4, 43, 2, 1.2, 0.55);
    poly([18.2, 42.4, 21.8, 42.4, 20, 44.4], 0);
    curve([17, 46.4, 18.6, 46.8, 20, 44.6, 21.4, 46.8, 23, 46.4], 0);
    for (const s of [-1, 1]) { line(20 + s * 8, 44, 20 + s * 13, 43.2, 0); line(20 + s * 8, 45.6, 20 + s * 12.6, 46.4, 0); }
    // 一膳の箸
    const chop = (ox, oy) => {
      part(() => seg(30 + ox, 40 + oy + bob, 63 + ox, 22 + oy + bob * 1.6, 1.5, 0.12));
      line(32 + ox, 38.4 + oy + bob, 52 + ox, 27.4 + oy + bob * 1.4, 1);
      for (const u of [0.76, 0.85]) {
        const x = 30 + ox + 33 * u, y = 40 + oy + bob * (1 + 0.6 * u) - 18 * u;
        line(x - 0.8, y - 1.4, x + 0.8, y + 1.4, 1, 2);
      }
    };
    chop(-1, -6);
    chop(2, 0);
    if (t >= 14 && t < 18) { glint(62, 31, 66, 33); glint(56, 36, 59, 40); }
    if (t >= 13 && t < 17) { glint(8, 15, 11.6, 18.6); glint(12.4, 8, 13.6, 13); }
    if (t < 3) spark(33, 34, 4);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return chopstick_rest_mono;
},
function(){
const shampoo_hat_mono = (() => {
  // シャンプーハット 1bit 12fps
  const N = 36, SC = 2.14, CX = 34, CY = 34;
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
    const cx = 34, cy = 40;
    const bump = Math.round(Math.sin(ph * 2));
    // 花形のつば
    part(() => fill(2, 22, 66, 62, (x, y) => {
      const dx = (x - cx) / 29, dy = (y - cy) / 16, yy = (y - 3 - cy) / 16;
      const e = (b) => 0.9 + 0.1 * Math.abs(Math.sin(Math.atan2(b, dx) * 4));
      return Math.hypot(dx, dy) <= e(dy) || Math.hypot(dx, yy) <= e(yy);
    }, (x, y) => {
      const dx = (x - cx) / 29, dy = (y - cy) / 16, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
      const edge = 0.9 + 0.1 * Math.abs(Math.sin(a * 4));
      if (d > edge) return dx > 0.4 ? 0.1 : 0.28;
      if (d > edge - 0.12) return dy < -0.3 ? 1 : dx < 0 ? 0.9 : 0.7;
      if (d > edge - 0.17) return 0;
      return dx + dy < -0.5 ? 0.88 : dx + dy > 0.6 ? 0.5 : 0.68;
    }));
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(cx + Math.cos(a) * 16, cy + Math.sin(a) * 9, cx + Math.cos(a) * 23, cy + Math.sin(a) * 12.8, 0);
    }
    // 中央の穴
    part(() => ell(cx, cy - 1, 13.5, 7.5, (x, y) => ((y - cy + 1) / 7.5 > 0.4 ? 1 : (x - cx) / 13.5 < -0.4 ? 0.85 : 0.5)), 1.5);
    part(() => ell(cx, cy - 1, 10, 5, (x, y) => ((y - cy + 1) / 5 < -0.15 ? 0 : 0.18)), 1.5);
    // つばを伝う水
    const drop = (x, y, r) => {
      part(() => { ell(x, y, r, r * 1.15, 1); poly([x - r * 0.8, y - r * 0.4, x, y - r * 2.4, x + r * 0.8, y - r * 0.4], 1); }, 1.6);
    };
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 9) % 18) / 18;
      const a = 0.25 + (i % 8) * 0.38;
      const s = i < 8 ? 1 : -1;
      const x = cx + Math.cos(a) * (16 + t * 12), y = cy + Math.sin(a) * s * (9 + t * 6);
      if (s > 0 || Math.abs(Math.cos(a)) > 0.6) { line(x, y - 0.6, x, y + 1.2, 0, 4); line(x, y - 0.4, x, y + 1, 1, 2); }
    }
    for (const [x, y, o] of [[9, 45, 0], [19, 54, 12], [34, 58, 24], [49, 54, 6], [59, 45, 18]]) {
      drop(x, y + Math.round(((f + o) % 18) / 18 * 8), 1.6);
    }
    // 泡の山
    const puffs = [[21, 33, 6.5], [46, 33, 6], [28, 29, 8], [39, 28, 8.5], [34, 21, 7.5], [33, 34, 6.5], [42, 35, 4.5], [25, 36, 4]];
    puffs.forEach(([x, y, r], i) => {
      const yy = y + (i % 2 ? bump : -bump) * 0.6;
      part(() => ell(x, yy, r, r * 0.85, (a, b) => {
        const v = -0.45 * (a - x) / r - 0.55 * (b - yy) / r;
        return v < -0.45 ? 0.6 : v < -0.2 ? 0.85 : 1;
      }), 1.6);
      curve([x - r * 0.55, yy - r * 0.1, x - r * 0.35, yy - r * 0.45, x, yy - r * 0.55], 0);
    });
    // 降ってくる泡
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 9) % 36) / 36;
      const x = [17, 49, 25, 43][i] + Math.sin(t * 9 + i) * 2, y = 8 + t * (i < 2 ? 21 : 11);
      const r = 2.2 + (i % 2);
      part(() => ell(x, y, r, r, 0.95));
      ell(x + 0.3, y + 0.3, r * 0.55, r * 0.55, 0.7);
      dot(x - 1, y - 1, 1.1, 1);
    }
    if (f % 12 < 6) spark(57, 28, f % 12 < 3 ? 4 : 7);
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return shampoo_hat_mono;
},
function(){
const food_cover_net_mono = (() => {
  // 折りたたみ蠅帳 1bit 12fps
  const N = 48, SC = 2.12, CX = 34, CY = 34;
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
    let o = 1;
    if (f >= 8 && f < 16) o = 1 - (f - 7) / 8;
    else if (f >= 16 && f < 22) o = 0;
    else if (f >= 22 && f < 30) o = (f - 21) / 8;
    else if (f >= 30 && f < 34) o = [1.08, 1.05, 0.97, 1][f - 30];
    const cx = 33, base = 53 - (1 - o) * 2;
    const rx = 12 + o * 17, ry = 33 - o * 8;
    // 皿
    part(() => ball(cx, 56, 27, 7.5, 0.35, 1));
    ell(cx, 55, 20, 4.5, (x, y) => ((y - 55) / 4.5 < -0.1 ? 0.6 : 0.9));
    curve([cx - 21, 59.6, cx - 10, 61.6, cx, 62, cx + 10, 61.6, cx + 21, 59.6], 0, 2);
    // おにぎり
    const onigiri = (x, y) => {
      part(() => poly([x - 2, y - 12, x + 2, y - 12, x + 9, y, x + 8, y + 3, x - 8, y + 3, x - 9, y], (xx, yy) => clamp(1.15 - Math.max(0, (xx - x) / 14 + (yy - y) / 26), 0.6, 1)));
      part(() => rect(x - 3, y - 3, 7, 6, (i) => (i < x - 1 ? 0.3 : 0.06)), 1.5);
      for (const [a, b] of [[-3, -7], [3, -5.4], [-6, -1], [0, -9]]) line(x + a, y + b, x + a + 0.8, y + b + 0.4, 0);
    };
    onigiri(25, 51); onigiri(42, 51);
    // 網の傘
    const top = base - ry;
    fill(cx - rx - 1, top - 1, cx + rx + 1, base, null, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - base) / ry, d = nx * nx + ny * ny;
      if (d > 1 || y > base) return null;
      if (d > 0.9) return 0;
      const lat = Math.asin(clamp(nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)), -1, 1));
      const rib = Math.abs(lat / 0.52 - Math.round(lat / 0.52)) * 0.52 * rx * Math.cos(lat) * Math.sqrt(Math.max(0, 1 - ny * ny));
      if (rib < 0.55) return 0;
      if (rib < 1.1 && nx < 0.1) return 1;
      if (o < 0.5) return (px + py) % 4 < 2 ? ((px - py + 160) % 4 < 2 ? 0 : 1) : null;
      return (px + py) % 6 === 0 || (px - py + 156) % 6 === 0 ? 0 : null;
    });
    part(() => rect(cx - rx - 1, base - 1, rx * 2 + 3, 3, (x, y) => (y < base ? 0.9 : y > base + 1 ? 0.1 : 0.35)), 1.5);
    // てっぺんの紐
    const pull = f >= 6 && f < 24 ? 3 : 0;
    part(() => ball(cx, top, 3.5, 2.5, 0, 0.6));
    part(() => seg(cx, top - 2, cx + 1, top - 5 - pull, 0.6, 1), 1.4);
    part(() => ball(cx + 1, top - 7 - pull, 2.7, 2.7, 0.1, 0.8));
    dot(cx + 0.2, top - 8 - pull, 1.1, 1);
    // 蠅
    let fx0, fy0;
    if (f < 30) { const t = f / 30; fx0 = 56 - Math.sin(t * Math.PI) * 4 + Math.sin(t * 31) * 2.5; fy0 = 14 + t * 10 + Math.sin(t * 23) * 3; }
    else if (f < 34) { const t = (f - 30) / 4; fx0 = 56 - t * 5; fy0 = 24 + t * 8; }
    else { const t = (f - 34) / 14; fx0 = 51 + t * 5 + Math.sin(t * Math.PI) * 4; fy0 = 32 - t * 18 - Math.sin(t * Math.PI) * 8; }
    const flap = f % 2;
    part(() => { ell(fx0 - 2.4, fy0 - 3 + flap, 2.7, 2.1, 1); ell(fx0 + 3.2, fy0 - 3 + flap, 2.7, 2.1, 1); }, 1.6);
    part(() => ball(fx0, fy0, 3.1, 2.6, 0, 0.35));
    dot(fx0 - 1.8, fy0 - 0.8, 1.2, 1);
    if (f >= 33 && f < 38) { glint(fx0 - 6, fy0 - 2, fx0 - 9, fy0 - 4); glint(fx0 - 5, fy0 + 3, fx0 - 9, fy0 + 4); glint(fx0 - 1, fy0 - 7, fx0 - 2, fy0 - 10); }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return food_cover_net_mono;
},
function(){
const sword_rain_mono = (() => {
  // 降る光の剣陣 1bit 12fps
  const N = 50, SC = 1.98, CX = 34, CY = 34;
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
    const cx = 34, ry = 7, rx = 23;
    const ring = (x, y, r, w) => {
      fill(x - r - 1, y - r * 0.4 - 1, x + r + 1, y + r * 0.4 + 1, (a, b) => {
        const d = Math.hypot((a - x) / r, (b - y) / (r * 0.4));
        return d <= 1 + 1.2 / r && d > 1 - (w + 1.2) / r;
      }, (a, b) => {
        const d = Math.hypot((a - x) / r, (b - y) / (r * 0.4));
        return d <= 1 && d > 1 - w / r ? 1 : 0;
      });
    };
    ring(cx, 54, 27, 1.8);
    ring(cx, 54, 19, 1);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + f * Math.PI * 2 / 6 / N;
      const x = cx + Math.cos(a) * 23, y = 54 + Math.sin(a) * 9;
      dot(x, y, 3.2, 0); dot(x, y, 1.8, 1);
    }
    const sword = (x, y, clipY, glow) => {
      part(() => {
        poly([x - 3, y - 14, x + 4, y - 14, x + 4, y + 3, x + 0.5, y + 9, x - 3, y + 3], (a, b) => (b > clipY ? null : a < x + 0.5 ? 1 : 0.6));
        poly([x - 7, y - 18.4, x - 4, y - 16.4, x + 5, y - 16.4, x + 8, y - 18.4, x + 6, y - 13, x - 5, y - 13], (a, b) => (b > clipY ? null : b < y - 15 ? 0.85 : 0.3));
        rect(x - 1, y - 20, 3, 4, 0.2);
        ball(x + 0.5, y - 21, 2.5, 2.5, 0.2, 1);
      });
      if (y - 14 < clipY) {
        line(x + 0.5, y - 12, x + 0.5, Math.min(y + 5, clipY), 0);
        dot(x + 0.5, y - 14.8, 1.8, 0); dot(x + 0.5, y - 14.8, 0.7, 1);
      }
      line(x - 0.4, y - 19, x + 2, y - 18, 1);
      if (glow) spark(x + 0.5, y - 21, 4);
    };
    const list = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      list.push({ i, x: Math.round(cx + Math.cos(a) * rx * 0.95), gy: Math.round(54 + Math.sin(a) * ry), hy: Math.round(33 + Math.sin(a) * ry) });
    }
    list.sort((a, b) => a.gy - b.gy);
    for (const s of list) {
      const t = (f - s.i * 10 + N) % N;
      const bob = Math.round(Math.sin(f * Math.PI * 4 / 25 + s.i));
      if (t < 4) {
        const y = s.hy + (s.gy - 4 - s.hy) * [0.15, 0.4, 0.7, 1][t];
        for (const d of [-3, 4]) glint(s.x + d, Math.max(3, y - 29), s.x + d, Math.max(8, y - 22));
        sword(s.x, y, s.gy, false);
      } else if (t < 18) {
        sword(s.x, s.gy - 4, s.gy, false);
        const k = t - 4;
        if (k < 8) {
          ring(s.x, s.gy, 4 + k * 1.2, k < 4 ? 1.8 : 1);
          if (k < 4) {
            spark(s.x, s.gy, (4 - k) * 2 + 1);
            for (const d of [-1, 1]) {
              dot(s.x + d * (5 + k * 2), s.gy - 3 - k * 2, 2.4, 0); dot(s.x + d * (5 + k * 2), s.gy - 3 - k * 2, 1.2, 1);
              dot(s.x + d * (3 + k), s.gy - 6 - k * 2, 1.8, 0); dot(s.x + d * (3 + k), s.gy - 6 - k * 2, 0.6, 1);
            }
          }
        }
      } else if (t < 22) {
        if (t % 2 === 0) sword(s.x, s.gy - 4, s.gy, false);
        for (let k = 0; k < 4; k++) {
          const x = s.x - 3 + k * 2, y = s.gy - 8 - (t - 18) * 4 - (k % 2) * 5;
          dot(x, y, 2, 0); dot(x, y, 0.8, 1);
        }
      } else if (t < 28) {
        if (t % 2 === 1 || t > 25) sword(s.x, s.hy + bob, 72, t > 25);
      } else {
        sword(s.x, s.hy + bob, 72, t > 40);
      }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return sword_rain_mono;
},
function(){
const butterfly_light_mono = (() => {
  // 光の蝶の群舞 1bit 12fps
  const N = 48, SC = 2.1, CX = 34, CY = 34;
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
    const bf = (x, y, s, open, dir) => {
      const w = s * (0.35 + 0.65 * open);
      part(() => {
        for (const d of [-1, 1]) {
          const ux = x + d * w * 0.64, uy = y - s * 0.3;
          ell(ux, uy, w * 0.68, s * 0.62, (a, b) => {
            const r = ((a - ux) / (w * 0.68)) ** 2 + ((b - uy) / (s * 0.62)) ** 2;
            return r > 0.66 ? (d * dir > 0 ? 0.2 : 0.45) : r > 0.3 ? 0.8 : 1;
          });
          const lx = x + d * w * 0.46, ly = y + s * 0.42;
          ell(lx, ly, w * 0.45, s * 0.42, (a, b) => (((a - lx) / (w * 0.45)) ** 2 + ((b - ly) / (s * 0.42)) ** 2 > 0.55 ? 0.5 : 1));
        }
      }, 2);
      if (s > 7) {
        for (const d of [-1, 1]) {
          dot(x + d * w * 0.95, y - s * 0.5, 0.9, 1); dot(x + d * w * 0.6, y + s * 0.5, 0.9, 1);
          line(x + d, y - 0.6, x + d * w * 0.8, y - s * 0.42, 0);
        }
      }
      seg(x, y - s * 0.45, x, y + s * 0.6, 0.6, 0);
      dot(x, y - s * 0.55, 2.2, 0); dot(x, y - s * 0.55, 0.8, 1);
      for (const d of [-1, 1]) {
        line(x + d, y - s * 0.65, x + d * 3, y - s * 0.95, 0, 2);
        dot(x + d * 3, y - s * 0.95, 1.4, 0);
      }
    };
    const pos = (u) => {
      const a = u * Math.PI * 4;
      return [34 + Math.sin(a) * (20 - u * 6), 56 - u * 45 + Math.cos(a) * 3, Math.cos(a)];
    };
    const list = [];
    for (let i = 0; i < 6; i++) {
      const u = (f / N + i / 6) % 1;
      const [x, y, depth] = pos(u);
      const fade = Math.min(1, u / 0.12, (1 - u) / 0.12);
      list.push({ i, u, x, y, depth, s: (7.5 + depth * 3) * (0.45 + 0.55 * fade) });
    }
    list.sort((a, b) => a.depth - b.depth);
    for (const b of list) {
      for (let k = 1; k <= 7; k++) {
        const u = b.u - k * 0.022;
        if (u < 0) continue;
        const [x, y] = pos(u);
        const j = ((k * 7 + b.i * 3 + (f >> 1)) % 5) - 2;
        const yy = y + 5 + ((k + f) % 3);
        if (k < 3) { dot(x + j, yy, 2.6, 0); dot(x + j, yy, 1.5, 1); }
        else if (k < 5) { dot(x + j, yy, 2, 0); dot(x + j, yy, 0.8, 1); }
        else dot(x + j, yy, 1, 0);
      }
      bf(b.x, b.y, b.s, Math.abs(Math.cos((f + b.i * 3) * Math.PI / 4)), b.x > 34 ? 1 : -1);
    }
    const spots = [[11, 14], [57, 22], [14, 48], [55, 52], [33, 8], [60, 38]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      if (t < 8) spark(spots[k][0], spots[k][1], t < 2 || t > 5 ? 3 : 5);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return butterfly_light_mono;
},
function(){
const fireboat_mono = (() => {
  // 放水する消防艇 1bit 12fps
  const N = 48, SC = 2.1, CX = 34, CY = 34;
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
    // 放水の弧
    const jet = (x0, y0, x1, y1, h, w) => {
      const at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - h * 4 * u * (1 - u)];
      part(() => {
        let p = [x0, y0];
        for (let i = 1; i <= 20; i++) {
          const q = at(i / 20);
          seg(p[0], p[1], q[0], q[1], w * 0.85, 0.9);
          p = q;
        }
      }, 1.8);
      for (let i = 0; i < 11; i++) {
        const u = ((i * 4 + (f % 8) / 2) % 44) / 44;
        const [a, b] = at(u), [c, d] = at(Math.min(1, u + 0.035));
        line(a, b, c, d, 1, 3);
      }
      for (let i = 0; i < 6; i++) {
        const t = ((f + i * 4) % 12) / 12;
        const x = x1 + (i - 2.5) * 1.2 * (0.4 + t), y = y1 + t * 6 - Math.sin(t * Math.PI) * 3;
        dot(x, y, 2.2, 0); dot(x, y, 1, 1);
      }
    };
    jet(16, 27 + bob, 7, 40, 17, 1.5);
    jet(30, 14 + bob, 8, 22, 8, 1.7);
    jet(32, 14 + bob, 57, 20, 9, 1.7);
    jet(52, 33 + bob, 62, 43, 14, 1.4);
    // 放水塔
    part(() => {
      rod(27.6, 40 + bob, 30.6, 17 + bob, 1, 0.2, 0.7);
      rod(36.4, 40 + bob, 33.4, 17 + bob, 1, 0.2, 0.7);
      for (let y = 20; y < 40; y += 5) { line(29, y + bob, 35, y + 4 + bob, 0.3, 2); line(35, y + bob, 29, y + 4 + bob, 0.3, 2); }
    }, 1.6);
    part(() => rect(27, 16 + bob, 11, 3, (x, y) => (y < 17.2 + bob ? 1 : 0.55)));
    part(() => { rod(32, 16 + bob, 28, 13 + bob, 1.8, 0.2, 0.95); rod(32, 16 + bob, 36, 13 + bob, 1.8, 0.2, 0.95); });
    // 操舵室
    part(() => {
      rect(38, 33 + bob, 17, 10, (x) => (x < 40 ? 1 : x > 52 ? 0.6 : 0.9));
      rect(36, 31 + bob, 21, 3, (x, y) => (y < 32.2 + bob ? 0.45 : 0.15));
    });
    for (const x of [40, 45, 50]) { rect(x, 36 + bob, 3.8, 4, 0.05); line(x + 0.6, 37 + bob, x + 1.8, 36.6 + bob, 1, 2); }
    part(() => rect(44, 26 + bob, 4, 5, (x, y) => (y > 27.2 + bob && y < 28.6 + bob ? 1 : 0.2)));
    part(() => { rod(14, 41 + bob, 16, 30 + bob, 1.5, 0.4, 1); rod(14, 30 + bob, 19, 28 + bob, 2, 0.2, 0.9); rod(52, 33 + bob, 54, 31 + bob, 1.5, 0.2, 0.9); });
    // 船体
    part(() => poly([4, 40 + bob, 16, 43 + bob, 58, 43 + bob, 66, 39 + bob, 62, 54 + bob, 57, 60, 16, 60, 10, 53 + bob], (x, y) => {
      const u = y - bob;
      return u < 45 ? 0.8 : u < 49 ? 0.4 : u < 51.4 ? 1 : u < 55 ? 0.3 : u < 58 ? 0.16 : 0;
    }));
    line(9, 45 + bob, 63, 45 + bob, 0);
    for (const x of [20, 30, 40, 50]) { part(() => ell(x, 46.8 + bob, 1.8, 1.8, 0), 1.6); dot(x - 0.6, 46.2 + bob, 1, 1); }
    part(() => rect(5, 38 + bob, 6, 2, 0.3), 1.5);
    // 波
    const top = (x) => 57 + Math.sin(x * 0.45 - ph * 4) * 1.6;
    part(() => fill(2, 54, 66, 66, (x, y) => y >= top(x) && Math.hypot((x - 34) / 32, (y - 56) / 9.5) <= 1, (x, y) => {
      const d = y - top(x);
      return d < 1.5 ? 1 : d < 2.6 ? 0 : y < 63 ? 0.35 : 0.15;
    }));
    for (const [x, y] of [[12, 62], [28, 63], [46, 61.6], [54, 62]]) { const o = Math.round(Math.sin(ph * 2 + x) * 2); line(x + o, y, x + o + 4, y, 1, 2); }
  }
  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return fireboat_mono;
}
]);
