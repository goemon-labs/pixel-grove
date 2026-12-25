window.pixelBatch("4011-16bit",[
function(){
const polar_bear_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const FUR = ["#8c9cc8", "#b8c6e6", "#dbe5f6", "#f4f8ff", "#ffffff"];
  const ICE = ["#3c78b0", "#5ca4d4", "#8cd0ec", "#c4ecfc", "#f0fcff"];
  function scene(f, ph) {
    const tilt = Math.round(Math.sin(ph) * 2), breathe = f % 24 < 12 ? 0 : 1;
    part(() => {
      poly([[9, 52], [18, 48], [52, 48], [62, 52], [58, 60], [12, 60]], ICE[1]);
      poly([[9, 52], [18, 48], [52, 48], [62, 52], [50, 55], [22, 55]], ICE[3]);
      poly([[22, 55], [50, 55], [46, 62], [26, 62]], ICE[2]);
      poly([[9, 52], [22, 55], [26, 62], [12, 60]], ICE[1]);
      poly([[62, 52], [50, 55], [46, 62], [58, 60]], ICE[0]);
      seg(17, 50, 30, 49, ICE[4]); seg(24, 57, 29, 60, ICE[4]); seg(52, 56, 55, 58, ICE[2]);
    }, "#1c3c68");
    part(() => ell(34, 41, 16, 14 + breathe * 0.4, FUR));
    part(() => { ell(20, 49, 7.5, 5, FUR); for (const x of [15, 18, 21]) px(x, 51, "#5c6894"); }, "#4c5884");
    part(() => { ell(47, 49, 7.5, 5, FUR); for (const x of [46, 49, 52]) px(x, 51, "#5c6894"); }, "#4c5884");
    part(() => cap(25, 36, 30, 47, 4.6, 3.6, FUR), "#4c5884");
    const a = -0.55 + Math.sin(f * Math.PI / 6) * 0.35;
    part(() => {
      const hx = 46 + Math.cos(a) * 11, hy = 39 + Math.sin(a) * 11;
      cap(44, 39, hx, hy, 5, 4.4, FUR);
      ell(hx + 1, hy, 2, 1.8, "#c4a8bc");
      px(hx + 1, hy - 3, "#8c9cc8"); px(hx + 3, hy - 2, "#8c9cc8");
    }, "#4c5884");
    off(tilt, Math.abs(tilt) > 1 ? 1 : 0, () => {
      for (const x of [22, 44]) part(() => { ell(x, 12, 4.6, 4.6, FUR); ell(x, 13, 2.2, 2.2, "#c4a0b8"); }, "#3c4470");
      part(() => ell(33, 22, 14, 12, FUR), "#3c4470");
      part(() => ell(33, 27, 7, 5, ["#b8c6e6", "#e8eefc", "#ffffff"]), "#8c9cc8");
      rect(31, 24, 5, 2, K); rect(32, 26, 3, 1, K); px(32, 24, "#7c6c94");
      seg(33, 27, 33, 29, K); path([[30, 29], [31, 30], [33, 29], [35, 30], [36, 29]], K);
      const blink = f === 30 || f === 31;
      eye(25, 19, blink); eye(40, 19, blink);
      rect(23, 26, 3, 2, "#ffb4bc"); rect(41, 26, 3, 2, "#ffb4bc");
    });
    const t = (f + 40) % 24;
    if (t < 16) {
      const x = 50 + Math.floor(t / 2), y = 29 - Math.floor(t / 4), r = t < 4 ? 1.4 : t < 11 ? 2.6 : 1.8;
      const add = (a2, b) => area(a2 - r, b - r, a2 + r, b + r, (i, j) => { if ((i - a2) ** 2 + (j - b) ** 2 <= r * r) mist.push([i, j]); });
      add(x, y); if (t > 4) add(x + 4, y - 3);
    }
    twinkle(f, 10, 16, 53, "#aee8ff");
    twinkle(f, 34, 53, 57, "#aee8ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return polar_bear_16bit;
},
function(){
const reindeer_animal_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const BR = ["#4c2410", "#6e3816", "#94501e", "#b86c2c", "#d89048"];
  const CR = ["#c4a884", "#e8d4b0", "#fff4dc", "#ffffff"];
  const ANT = ["#8c6030", "#bc8c4c", "#e4bc78", "#fce0a8"];
  function leg(x, y, kx, ky, fx, fy, shade) {
    part(() => {
      cap(x, y, kx, ky, 3.2, 2.1, shade);
      cap(kx, ky, fx, fy, 2, 1.8, shade);
      rect(fx - 2, fy, 5, 3, "#2c1c1c"); rect(fx - 2, fy, 2, 1, "#6c5048");
    });
  }
  function antler(dx, dy, cols) {
    part(() => off(dx, dy, () => {
      cap(48, 22, 43, 14, 1.7, 1.5, cols);
      cap(43, 14, 42, 6, 1.5, 1, cols);
      cap(43, 14, 36, 10, 1.3, 0.9, cols);
      cap(36, 10, 34, 5, 1, 0.8, cols);
      cap(42, 9, 47, 5, 1.1, 0.8, cols);
      cap(46, 18, 53, 14, 1.3, 0.9, cols);
      cap(39, 12, 35, 14, 1, 0.8, cols);
    }), "#3c2410");
  }
  function scene(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    const paw = f % 24;
    const lift = paw < 6 ? [1, 3, 5, 6, 4, 2][paw] : 0;
    const drag = paw >= 6 && paw < 12 ? [3, 1, -1, -3, -2, -1][paw - 6] : 0;
    antler(8, 0, ["#6c4420", "#8c6030", "#bc8c4c"]);
    leg(22, 44, 20, 54, 21, 62, ["#3c1c0c", "#4c2410", "#6e3816"]);
    leg(43, 45, 43, 54, 43, 62, ["#3c1c0c", "#4c2410", "#6e3816"]);
    part(() => { ell(11, 35, 4, 5.5, CR, 0.6); }, "#4c2410");
    part(() => {
      ell(30, 41, 20, 11.5, BR);
      ell(16, 40, 5, 7, CR);
      for (const [x, y] of [[24, 36], [30, 34], [27, 41], [35, 37]]) rect(x, y, 2, 1, "#d89048");
    });
    leg(17, 45, 13, 54, 15, 62, BR);
    leg(46, 44, 47 + drag, 54 - lift, 47 + drag * 2, 62 - lift, BR);
    off(0, bob, () => {
      part(() => cap(43, 40, 52, 27, 8.5, 6, BR));
      part(() => {
        ell(49, 39, 6.5, 10, CR, 0.5);
        for (const [x, y] of [[45, 46], [48, 49], [51, 45]]) poly([[x - 2, y - 3], [x + 3, y - 3], [x, y + 2]], "#fff4dc");
      }, "#8c6c4c");
      part(() => {
        ell(52, 27, 8.5, 7.5, BR);
        cap(54, 29, 62, 32, 5.5, 3.8, BR);
      });
      part(() => { ell(62, 32.5, 4, 3.6, CR); }, "#6e3816");
      ell(64, 31, 2.2, 1.8, K); px(63, 30, "#8c6c7c");
      seg(60, 35, 63, 35, "#4c2410");
      eye(53, 24, f === 20 || f === 21);
      seg(52, 22, 56, 22, "#4c2410");
      const tw = f % 48 >= 36 && f % 48 < 44 ? (f % 4 < 2 ? 3 : 1) : 0;
      part(() => {
        cap(46, 24, 38, 21 + tw, 3.2, 1.2, BR);
        seg(44, 24, 40, 22 + tw, "#e0a0a0");
      });
    });
    antler(0, bob, ANT);
    if (paw >= 7 && paw < 14) {
      for (const [x, y, s] of [[55, 63, 1], [58, 61, 2], [61, 64, 3]]) {
        const d = paw - 7;
        if (d < 4 + s) rect(x + Math.floor(d / 2), y - Math.floor(d / 2), 2, 2, s % 2 ? "#a4805c" : "#c8a87c");
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return reindeer_animal_16bit;
},
function(){
const ermine_stoat_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const SN = ["#a4a8c8", "#ccd0e4", "#eceef8", "#ffffff"];
  function scene(f, ph) {
    const look = [0, 0, -1, -2, -3, -3, -3, -2, -1, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0][Math.floor(f / 2)];
    const sw = Math.round(Math.sin(f * Math.PI / 12) * 2.4);
    part(() => {
      cap(38, 54, 50, 56, 5, 4.4, SN);
      cap(50, 56, 56 + sw * 0.5, 47, 4.4, 3.8, SN);
      cap(56 + sw * 0.5, 47, 55 + sw, 37, 4, 3, ["#140c18", "#2c2030", "#4c3c54"]);
      ell(55 + sw, 36, 3, 4, ["#140c18", "#2c2030", "#4c3c54"]);
    }, "#4c4c74");
    part(() => { ell(20, 59, 6, 3, SN); ell(39, 59, 6, 3, SN); }, "#4c4c74");
    part(() => {
      cap(30, 30, 29, 50, 8.5, 11, SN);
      ell(30, 52, 12, 9, SN);
      ell(28, 42, 5, 12, "#ffffff");
    });
    part(() => ell(22, 55, 6, 7, SN), "#8488ac");
    part(() => ell(39, 55, 6, 7, SN), "#8488ac");
    part(() => { ell(20, 61, 5.5, 2.4, SN); ell(40, 61, 5.5, 2.4, SN); for (const x of [17, 20, 39, 42]) px(x, 62, "#6c6c94"); }, "#4c4c74");
    part(() => { cap(22, 37, 27, 43, 3.4, 2.4, SN); }, "#6c6c94");
    part(() => { cap(38, 37, 32, 43, 3.4, 2.4, SN); }, "#6c6c94");
    for (const x of [26, 28, 31, 33]) px(x, 45, "#e88c9c");
    off(look, 0, () => {
      for (const x of [19 - Math.sign(look), 41 - Math.sign(look)]) {
        part(() => { ell(x, 12, 5, 5.5, SN); ell(x, 13, 2.6, 3, "#f0a8b8"); }, "#4c4c74");
      }
      part(() => {
        ell(30, 21, 13.5, 11, SN);
        poly([[18, 23], [42, 23], [34, 33], [26, 33]], "#eceef8");
      }, "#4c4c74");
      off(Math.round(look * 0.7), 0, () => {
        const blink = f === 12 || f === 13;
        eye(23, 18, blink); eye(35, 18, blink);
        ell(30, 28, 5, 3.6, ["#eceef8", "#ffffff"]);
        rect(28, 25, 5, 2, "#e4687c"); rect(29, 27, 3, 1, "#b4405c"); px(29, 25, "#ffc4cc");
        path([[27, 29], [28, 30], [30, 29], [32, 30], [33, 29]], "#4c3c54");
        rect(20, 24, 3, 2, "#ffc0cc"); rect(38, 24, 3, 2, "#ffc0cc");
      });
    });
    for (const s of [-1, 1]) {
      seg(30 + look + s * 9, 27, 30 + look + s * 17, 26, "#8488ac");
      seg(30 + look + s * 9, 29, 30 + look + s * 16, 31, "#8488ac");
    }
    twinkle(f, 30, 12, 46, "#c4d4ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ermine_stoat_16bit;
},
function(){
const dormouse_sleep_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const DM = ["#7c4a20", "#a86c30", "#cc9048", "#e8b468", "#f8d490"];
  const BEL = ["#d8b888", "#f4dcb0", "#fff0d4"];
  const STR = ["#2c140c", "#4c2814", "#6c3c1c"];
  function scene(f, ph) {
    const b = Math.max(0, Math.sin(ph * 2)), br = Math.round(b * 2);
    const tw = f >= 32 && f < 38 ? [2, 3, 0, 2, 3, 1][f - 32] : 0;
    part(() => ell(33, 40 - br / 2, 26, 19 + br / 2, DM));
    part(() => {
      for (let k = 0; k <= 16; k++) {
        const a = 0.14 + k / 16 * 1.5, x = 33 + Math.cos(a) * 19, y = 40 - br / 2 - Math.sin(a) * (15 + br / 2);
        ell(x, y, 2.4, 2.4, STR);
      }
    }, "#a86c30");
    for (const [x, y] of [[30, 25], [38, 30], [47, 34], [55, 42], [52, 30], [22, 25]]) seg(x, y - br / 2, x + 3, y + 1 - br / 2, "#f8d490");
    part(() => ell(22, 41, 14.5, 12.5, DM), "#4c2810");
    part(() => ell(19, 47, 8, 5.5, BEL), "#a87c4c");
    path([[13, 39], [15, 41], [18, 41], [20, 39]], K); seg(12, 39, 11, 38, K);
    path([[26, 40], [28, 42], [31, 42], [33, 40]], K); seg(34, 39, 35, 38, K);
    ell(20, 46, 2.4, 1.6, "#e4707c"); px(19, 45, "#ffc4c4");
    path([[17, 49], [20, 50], [23, 49]], "#7c4a20");
    ell(12, 45, 2.2, 1.4, "#ff9c94"); ell(29, 47, 2.4, 1.4, "#ff9c94");
    for (const [y, d] of [[47, -1], [50, 1]]) { seg(13, y, 5, y + d, "#6c4428"); seg(27, y, 34, y + d, "#6c4428"); }
    part(() => { ell(11, 27, 5.5, 6, DM, -0.5); ell(11, 28, 2.8, 3.4, "#e89890", -0.5); }, "#3c1c0c");
    part(() => { ell(31, 27 + (tw > 1 ? 2 : 0), 5.5, 6 - tw / 2, DM, 0.5); ell(31, 28 + (tw > 1 ? 2 : 0), 2.8, 3.4 - tw / 2, "#e89890", 0.5); }, "#3c1c0c");
    const TL = ["#6c3c18", "#94581e", "#bc7c34", "#dca054", "#f4c480"];
    part(() => {
      const pts = [[53, 41], [53, 48], [49, 53], [43, 56], [36, 57], [30, 57], [23, 55]];
      pts.forEach((p, i) => ell(p[0], p[1], 7.6 - i * 0.35, 6.4 - i * 0.25, TL));
      pts.forEach((p, i) => {
        seg(p[0] - 2, p[1] - 3, p[0] + 1, p[1] - 4, "#f8d490");
        seg(p[0] - 1, p[1] + 2, p[0] + 2, p[1] + 1, "#7c4a20");
        px(p[0] + 3, p[1] - 1, "#f4c480");
      });
      ell(21, 55, 4, 3.6, BEL);
    }, "#3c1c0c");
    part(() => { ell(28, 51, 2.4, 2, "#fcd0bc"); ell(34, 52, 2.4, 2, "#fcd0bc"); }, "#8c4c3c");
    [0, 1].forEach(i => {
      const t = (f + i * 24) % 48;
      if (t < 30) {
        const r = t < 8 ? 1 : t < 22 ? 2 : 1, x = 44 + Math.floor(t / 4), y = 17 - Math.floor(t / 4);
        area(x - r, y - r, x + r, y + r, (a, c) => { if (Math.abs(a - x) + Math.abs(c - y) <= r) mist.push([a, c]); });
      }
    });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dormouse_sleep_16bit;
},
function(){
const manul_cat_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const MG = ["#4c4858", "#6c6878", "#908c98", "#b4b0b8", "#d4d0d4"];
  const MC = ["#b4aca8", "#d8d0c8", "#f4eee4"];
  function tufts(list, c) { for (const [x, y, dx, dy] of list) poly([[x, y - 2.5], [x + dx, y + dy], [x, y + 2.5]], c); }
  function scene(f, ph) { off(1, 4, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const sw = Math.sin(ph);
    part(() => {
      ell(34, 43, 20, 16.5, MG);
      tufts([[16, 36, -5, 2], [15, 44, -6, 2], [18, 52, -5, 3], [52, 36, 5, 2], [53, 44, 6, 2], [50, 52, 5, 3]], MG[2]);
      ell(34, 46, 10, 11, MC);
      for (const [x, y] of [[25, 41], [30, 45], [37, 43], [42, 47], [28, 51]]) seg(x, y, x + 2, y + 2, "#b4b0b8");
      for (const s of [-1, 1]) for (const y of [36, 42]) seg(34 + s * 18, y, 34 + s * 12, y + 2, "#4c4858");
    });
    for (const x of [26, 41]) part(() => { ell(x, 56, 6, 4.5, MG); for (const d of [-2, 1]) seg(x + d, 57, x + d, 60, "#4c4858"); });
    part(() => {
      const p = [[47, 56], [57, 58], [63, 52 - sw * 0.5], [63 + sw * 0.5, 43], [61 + sw * 1.5, 36]];
      for (let i = 0; i < 4; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 4.4, 4.4, ["#6c6878", "#908c98", "#b4b0b8", "#d4d0d4", "#ece8e8"]);
      for (const i of [1, 2, 3]) {
        const a = p[i - 1], b = p[i + 1], x = p[i][0], y = p[i][1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        cap(x + dy / L * 4.2, y - dx / L * 4.2, x - dy / L * 4.2, y + dx / L * 4.2, 1.7, 1.7, "#2c2434");
      }
      ell(p[4][0], p[4][1], 4.2, 4.6, ["#140c18", "#2c2434", "#4c4054"]);
    }, "#1c1424");
    for (const [x, s] of [[13, -1], [55, 1]]) {
      part(() => { ell(x, 17, 6.5, 6, MG); ell(x + s, 17, 3, 2.8, "#c898a0"); seg(x - 3, 12, x + 3, 12, "#2c2434"); });
    }
    part(() => {
      ell(34, 25, 22, 14.5, MG);
      tufts([[15, 26, -8, 3], [17, 32, -7, 5], [53, 26, 8, 3], [51, 32, 7, 5]], MG[3]);
    });
    for (const [x, y] of [[29, 13], [34, 12], [39, 13], [31, 16], [37, 16]]) rect(x, y, 2, 2, "#4c4858");
    for (const s of [-1, 1]) {
      path([[34 + s * 14, 28], [34 + s * 21, 30]], "#3c3448");
      path([[34 + s * 13, 31], [34 + s * 19, 34]], "#3c3448");
      part(() => ell(34 + s * 9, 23, 6, 4.5, MC), "#6c6878");
    }
    part(() => ell(34, 32, 9, 6, MC), "#6c6878");
    const squint = f >= 24 && f < 36, blink = f === 8 || f === 9;
    for (const x of [25, 43]) {
      const s = x < 34 ? 1 : -1;
      if (blink) rect(x - 4, 24, 9, 1, K);
      else {
        ell(x, 23.5, 4.6, squint ? 2 : 3.2, "#f4c434");
        rect(x - 1, squint ? 23 : 22, 3, squint ? 3 : 5, K); px(x - 1, 23, W);
        for (let i = -5; i <= 5; i++) {
          const top = (squint ? 23 : 21) + Math.round(i * s * 0.22);
          for (let j = 18; j < top; j++) if (j >= top - 1) px(x + i, j, K); else if (j >= top - 3) px(x + i, j, "#6c6878");
        }
        seg(x - 4, 27, x + 4, 27, "#4c4858");
      }
    }
    poly([[31, 28], [38, 28], [34.5, 32]], "#a4546c"); px(33, 29, "#e8a0b0");
    path([[30, 36], [32, 34], [34, 33], [36, 34], [38, 36]], "#3c3448");
    seg(34, 31, 34, 33, "#3c3448");
    for (const s of [-1, 1]) { seg(34 + s * 7, 32, 34 + s * 20, 36, "#f4eee4"); seg(34 + s * 7, 34, 34 + s * 17, 40, "#f4eee4"); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return manul_cat_16bit;
},
function(){
const leopard_gecko_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const GY = ["#a86808", "#d89410", "#f8c020", "#ffe048", "#fff490"];
  const SPOT = "#3c2018";
  function spots(list) {
    for (const [x, y, r] of list) { if (r > 1) { rect(x, y, 3, 2, SPOT); px(x + 1, y - 1, SPOT); } else rect(x, y, 2, 1 + r, SPOT); }
  }
  function glimb(x, y, kx, ky, fx, fy) {
    part(() => {
      cap(x, y, kx, ky, 4, 3, GY);
      cap(kx, ky, fx, fy, 2.8, 2.2, GY);
      for (const [a, b] of [[-5, 1], [-2, 3], [2, 3], [5, 1]]) { cap(fx, fy, fx + a, fy + b, 1.2, 1, ["#f4c498", "#ffe4c4"]); }
    }, "#5c3404");
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const sw = Math.sin(ph);
    part(() => {
      cap(46, 46, 54, 43, 6, 7.4, GY);
      cap(54, 43, 57, 32 + sw, 7.4, 6, GY);
      cap(57, 32 + sw, 52 + sw * 2, 22 + sw * 2, 6, 3, GY);
      cap(52 + sw * 2, 22 + sw * 2, 46 + sw * 3, 20 + sw * 3, 2.8, 1.2, GY);
    }, "#5c3404");
    spots([[49, 42, 2], [55, 45, 1], [54, 36, 2], [60, 30, 0], [52, 29, 1], [50 + Math.round(sw * 2), 23 + Math.round(sw * 2), 1]]);
    glimb(44, 44, 49, 50, 50, 56);
    part(() => ell(37, 43, 15, 10.5, GY, -0.12), "#5c3404");
    part(() => ell(34, 49, 12, 4, ["#e8d4b8", "#fff0dc", "#ffffff"]), "#d89410");
    spots([[36, 35, 2], [43, 38, 2], [30, 41, 1], [39, 43, 1], [47, 43, 0], [33, 35, 0], [46, 35, 1]]);
    glimb(31, 46, 36, 53, 37, 58);
    glimb(19, 43, 13, 50, 13, 56);
    part(() => {
      ell(22, 29, 17, 13.5, GY);
      ell(16, 36, 12, 7.5, GY);
    }, "#5c3404");
    ell(17, 39.5, 10, 3.6, "#fff0dc");
    spots([[20, 17, 2], [28, 19, 1], [14, 19, 1], [33, 25, 2], [34, 33, 0], [25, 16, 0]]);
    path([[5, 36], [9, 38], [14, 39], [20, 38], [27, 34]], "#6c3810");
    px(7, 32, "#6c3810");
    part(() => ell(22, 27, 7.6, 7.6, "#f8c020"), "#5c3404");
    const blink = f === 40 || f === 41;
    if (blink) { ell(22, 27, 7, 7, ["#d89410", "#f8c020", "#ffe048"]); path([[16, 28], [19, 30], [25, 30], [28, 28]], K); }
    else {
      ell(22, 27, 6.6, 6.6, "#2c1420");
      ell(22.5, 28, 4.6, 4.4, "#4c2c44");
      ell(22, 27, 2.2, 5, "#140810");
      rect(18, 23, 3, 3, W); rect(25, 30, 2, 2, "#c4d4ff");
    }
    path([[14, 21], [18, 18], [25, 18], [30, 22]], "#d89410");
    const t = f - 12;
    if (t >= 0 && t < 18) {
      const k = t < 6 ? t / 6 : t < 12 ? 1 : (18 - t) / 6;
      part(() => {
        const mx = 10, my = 38, ex = t < 6 ? 8 : 8 + (t >= 6 && t < 12 ? (t - 6) * 1.4 : 0), ey = 38 - 10 * k;
        cap(mx, my, mx - 4 * k, my - 6 * k, 2, 2, ["#d4547c", "#f884a4", "#ffb4c8"]);
        cap(mx - 4 * k, my - 6 * k, ex + 7 * k, ey - 1 * k, 2, 2.4, ["#d4547c", "#f884a4", "#ffb4c8"]);
      }, "#8c2448");
    }
    twinkle(f, 34, 40, 33);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return leopard_gecko_16bit;
},
function(){
const poison_dart_frog_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const BL = ["#0c1c7c", "#1434b8", "#1c5ce8", "#3c90ff", "#90d0ff"];
  const LEAF = ["#14501c", "#1c7428", "#2c9c34", "#54c444", "#98e464"];
  const DOT = "#100c2c";
  function toes(x, y, s) {
    for (const [a, b] of [[-5, 1], [0, 3], [5, 1]]) {
      part(() => { cap(x, y, x + a, y + b, 1.6, 1.2, BL.slice(1)); ell(x + a, y + b, 1.8, 1.5, BL.slice(2)); }, "#0c1448");
    }
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const puff = [0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    part(() => {
      poly([[3, 52], [14, 46], [30, 44], [48, 45], [58, 47], [65, 43], [61, 52], [50, 60], [32, 62], [15, 59]], LEAF[2]);
      poly([[3, 52], [30, 53], [58, 47], [50, 60], [32, 62], [15, 59]], LEAF[1]);
      path([[5, 52], [20, 55], [36, 55], [52, 51], [63, 45]], LEAF[4]);
      for (const x of [16, 28, 40, 50]) { seg(x, 54, x + 6, 59, LEAF[3]); seg(x - 2, 53, x + 3, 49, LEAF[3]); }
    }, "#08300c");
    for (const s of [-1, 1]) {
      part(() => {
        ell(34 + s * 17, 43, 8.5, 9.5, BL, -s * 0.5);
        ell(34 + s * 19, 40, 2.4, 2, DOT); ell(34 + s * 17, 47, 2, 1.8, DOT);
      }, "#0c1448");
      toes(34 + s * 22, 51, s);
    }
    part(() => ell(34, 37, 17, 14.5, BL), "#0c1448");
    for (const [x, y, r] of [[21, 34, 2.2], [47, 33, 2.4], [23, 43, 1.8], [45, 43, 1.8], [34, 20, 2.6]]) ell(x, y, r, r * 0.8, DOT);
    for (const s of [-1, 1]) {
      part(() => cap(34 + s * 11, 40, 34 + s * 12, 51, 4.2, 3, BL), "#0c1448");
      toes(34 + s * 12, 52, s);
    }
    part(() => ell(34, 38 + puff, 10 + puff * 1.6, 6 + puff * 1.3, ["#2c74e8", "#58a8ff", "#90d0ff", "#d0f0ff"]), "#0c2484");
    if (puff > 1) { rect(29, 37 + puff, 3, 2, "#eafaff"); px(32, 39 + puff, "#eafaff"); }
    for (const x of [21, 47]) part(() => ell(x, 20, 8, 8, BL), "#0c1448");
    part(() => ell(34, 27, 18, 9, BL), "");
    const blink = f === 26 || f === 27 || f === 44;
    for (const x of [21, 47]) {
      if (blink) { path([[x - 5, 19], [x - 2, 22], [x + 2, 22], [x + 5, 19]], DOT); }
      else {
        ell(x, 20, 5.4, 5.4, "#100818");
        ell(x, 21, 3.6, 3.4, "#34243c");
        rect(x - 3, 17, 3, 3, W); px(x + 2, 23, "#c4d4ff");
      }
    }
    for (const [x, y] of [[30, 23], [37, 24], [34, 17]]) rect(x, y, 2, 2, DOT);
    px(31, 27, DOT); px(37, 27, DOT);
    path([[22, 29], [26, 32], [34, 33], [42, 32], [46, 29]], "#08104c");
    rect(15, 16, 2, 2, "#b8e4ff"); rect(41, 16, 2, 2, "#b8e4ff");
    twinkle(f, 6, 10, 53, "#c4ff9c");
    twinkle(f, 30, 57, 50, "#c4ff9c");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return poison_dart_frog_16bit;
},
function(){
const japanese_white_eye_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const OL = ["#506410", "#748c18", "#98b422", "#bcd438", "#e0ec6c"];
  const PET = ["#8c0c28", "#bc1430", "#e4283c", "#ff5860", "#ff9490"];
  const WOOD = ["#3c1c14", "#5c3020", "#7c482c", "#a06c40"];
  function tsubaki(x, y, s) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5 - 1.2;
        part(() => ell(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 5 * s, 5 * s, PET), "#7c0820");
      }
    }, "#4c0418");
    part(() => {
      ell(x, y, 3.6 * s, 3.6 * s, ["#c88c0c", "#f4c020", "#ffe458", "#fff8a8"]);
      for (const [a, b] of [[-1, -1], [1, 0], [0, 2], [2, -2], [-2, 1]]) px(x + a, y + b, "#c87c08");
    }, "#8c3c08");
  }
  function leaf(x, y, a, r) {
    part(() => {
      ell(x, y, r, r * 0.52, ["#0c3c1c", "#145824", "#1c782c", "#38a038", "#74c850"], a);
      seg(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, "#8cd060");
    }, "#04200c");
  }
  function scene(f, ph) {
    const peck = f % 24;
    const dip = peck < 10 ? [0, 1, 3, 5, 6, 4, 6, 4, 2, 0][peck] : 0;
    const tail = f % 16 < 8 ? Math.round(Math.sin((f % 8) * Math.PI / 4) * 3) : 0;
    leaf(17, 60, -0.5, 8);
    leaf(61, 47, 1.1, 7);
    leaf(44, 62, 0.35, 9);
    part(() => {
      cap(10, 63, 24, 55, 3.4, 3, WOOD);
      cap(24, 55, 46, 54, 3, 2.6, WOOD);
      cap(46, 54, 58, 46, 2.6, 2, WOOD);
      cap(30, 55, 38, 64, 1.8, 1.2, WOOD);
      for (const [x, y] of [[12, 61], [28, 55], [41, 54]]) seg(x, y, x + 4, y - 1, "#c48c58");
    }, "#1c0c08");
    part(() => {
      poly([[23, 36 - tail], [8, 33 - tail * 2], [6, 37 - tail * 2], [10, 39 - tail * 2], [8, 43 - tail * 2], [25, 45]], OL[1]);
      seg(10, 36 - tail * 2, 24, 40 - tail / 2, OL[3]); seg(11, 40 - tail * 2, 24, 43, OL[0]);
    }, "#283408");
    for (const x of [30, 37]) { seg(x, 49, x, 53, "#6c4c44"); seg(x - 2, 54, x + 2, 54, "#8c6458"); seg(x - 2, 55, x - 2, 55, "#3c2420"); seg(x + 2, 55, x + 2, 55, "#3c2420"); }
    part(() => ell(32, 39, 14, 11, OL, -0.2), "#283408");
    part(() => ell(36, 45, 9, 5, ["#c4bca0", "#e4dcc0", "#f8f4dc"], -0.2), "#98b422");
    part(() => {
      ell(27, 39, 10, 5.5, OL.slice(0, 4), 0.25);
      seg(20, 38, 30, 41, OL[4]); seg(20, 41, 28, 43, OL[0]);
    }, "#384808");
    off(Math.round(dip * 0.6), dip, () => {
      part(() => {
        ell(40, 27, 11, 10.5, OL);
        ell(43, 33, 6, 4, ["#d4a808", "#f4cc20", "#ffe858"]);
      }, "#283408");
      part(() => { poly([[49, 25], [59, 29], [49, 31]], "#4c3c44"); seg(50, 26, 57, 29, "#8c7c84"); }, "#1c1018");
      ell(44, 25, 5.2, 5.2, "#ffffff");
      if (f === 18 || f === 19) rect(42, 25, 5, 1, K);
      else { ell(44, 25, 3, 3, "#1c0c14"); px(43, 24, W); }
      seg(48, 27, 50, 27, "#384808");
    });
    tsubaki(58, 36, 0.9);
    tsubaki(20, 56, 0.75);
    if (dip >= 6) { star(61, 32, 1); glint(64, 28, "#ffe458"); glint(56, 27, "#ffe458"); }
    twinkle(f, 14, 63, 41);
    twinkle(f, 38, 17, 53);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return japanese_white_eye_16bit;
},
function(){
const crested_ibis_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const TK = ["#d88494", "#f4a8ac", "#ffc8c0", "#ffe0d8", "#fff4f0"];
  const FACE = ["#a40c20", "#d8202c", "#f84c3c"];
  const LEG = ["#a42c2c", "#d84838", "#f87858"];
  function wing(a, cols, line) {
    part(() => {
      const sx = 31, sy = 37;
      for (let k = 4; k >= 0; k--) {
        const b = a - k * 0.19, L = 25 - k * 2.4;
        part(() => cap(sx - k, sy + k, sx + Math.cos(b) * L, sy + Math.sin(b) * L, 4, 1.8, cols), "#c46c84");
      }
      ell(sx, sy + 1, 7, 5.5, cols);
    }, line);
  }
  function scene(f, ph) {
    const open = (1 - Math.cos(ph)) / 2, bob = f % 24 < 12 ? 0 : 1;
    const flut = Math.round(Math.sin(f * Math.PI / 6) * 1.5);
    wing(-2.2 - open * 0.25 + 0.35, ["#c46c84", "#e8909c", "#f4a8ac"], "#6c2c44");
    part(() => { cap(35, 51, 35, 66, 1.4, 1.3, LEG); seg(35, 67, 41, 68, LEG[1]); seg(35, 67, 30, 68, LEG[1]); seg(35, 67, 37, 69, LEG[0]); }, "#5c1414");
    part(() => { cap(30, 50, 25, 56, 1.8, 1.4, LEG); cap(25, 56, 31, 58, 1.2, 1.1, LEG); }, "#5c1414");
    part(() => {
      poly([[20, 40], [5, 50], [7, 53], [11, 52], [12, 55], [26, 50]], TK[1]);
      seg(8, 51, 21, 44, TK[3]); seg(12, 53, 24, 47, TK[0]);
    }, "#6c2c44");
    part(() => ell(32, 43, 15, 10, TK, -0.28), "#6c2c44");
    off(0, bob, () => {
      part(() => {
        cap(41, 40, 47, 31, 6, 3.8, TK);
        cap(47, 31, 45, 22, 3.8, 4, TK);
      }, "#6c2c44");
      part(() => {
        for (let k = 0; k < 4; k++) cap(43, 17 + k, 31 + k * 2, 11 + k * 5 + (k % 2 ? flut : -flut), 2, 0.8, TK.slice(1));
      }, "#8c3c54");
      part(() => ell(47, 19, 7.5, 6.5, TK), "#6c2c44");
      part(() => {
        for (let k = 0; k <= 12; k++) {
          const t = k / 12, x = 54 + t * 11, y = 20 + t * t * 15;
          ell(x, y, 2.1 - t * 1.2, 2.1 - t * 1.2, k > 10 ? "#e0382c" : "#3c3040");
        }
        seg(54, 19, 60, 22, "#8c7c94");
      }, "#140c18");
      part(() => ell(51, 20, 5.2, 4.6, FACE), "#7c0818");
      ell(51, 19, 2.6, 2.6, "#ffd428");
      if (f === 14 || f === 15) rect(49, 19, 5, 1, K);
      else { rect(50, 18, 3, 3, K); px(50, 18, W); }
    });
    wing(2.85 + open * 1.15, TK, "#6c2c44");
    twinkle(f, 24, 14, 62, "#ffc8d4");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return crested_ibis_16bit;
},
function(){
const silkworm_cocoon_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const MUL = ["#165820", "#22802c", "#34a834", "#60c844", "#a0e868"];
  const SILK = ["#b4b4cc", "#d8d8e8", "#f4f4fc", "#ffffff"];
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const chew = f % 12 < 6;
    const bite = Math.floor((f % 48) / 12);
    part(() => {
      poly([[3, 40], [9, 29], [18, 27], [23, 19], [34, 17], [45, 19], [50, 26], [60, 27], [65, 38], [61, 50], [50, 58], [34, 62], [18, 58], [7, 51]], MUL);
      path([[33, 62], [34, 45], [35, 20]], MUL[4]);
      for (const [x, y, x2, y2] of [[34, 52, 12, 42], [34, 40, 18, 29], [34, 52, 58, 42], [34, 40, 49, 27], [34, 30, 27, 22]]) seg(x, y, x2, y2, MUL[3]);
      for (let y = 0; y < 68; y++) for (let x = 0; x < 68; x++) if ((x - 7) ** 2 + (y - 33) ** 2 < 20 + bite * 4) g[(y + oy) * S + x + ox] = undefined;
    }, "#08300c");
    part(() => cap(33, 61, 37, 66, 1.6, 1.2, MUL), "#08300c");
    part(() => {
      ell(48, 40, 10, 15, SILK, 0.45);
      for (let k = -2; k <= 2; k++) path([[41 + k, 36 + k * 5], [47 + k, 34 + k * 5], [54 + k * 0.5, 37 + k * 5]], "#d8d8e8");
      path([[43, 48], [50, 47], [54, 42]], "#b4b4cc");
    }, "#54547c");
    seg(55, 27, 61, 23, "#f4f4fc"); seg(40, 54, 33, 57, "#f4f4fc");
    const seg_ = [[37, 52], [32, 51], [27, 49], [22, 47], [18, 43]];
    seg_.forEach((p, i) => {
      const w = Math.round(Math.max(0, Math.sin(ph * 4 - i * 1.1)) * 3);
      part(() => {
        ell(p[0], p[1] - w, 5.6, 6.2 + w * 0.2, SILK);
        px(p[0] + 1, p[1] + 2 - w, "#8c8cb4");
        if (i < 4) { rect(p[0] - 1, p[1] + 6 - w, 3, 2, "#c4a47c"); }
      }, "#54547c");
    });
    part(() => ell(40, 51, 3, 3, SILK), "#54547c");
    px(41, 47, "#54547c"); seg(40, 46, 42, 44, "#8c8cb4");
    const hx = chew ? 12 : 13, hy = chew ? 36 : 38;
    part(() => ell(hx + 2, hy + 1, 7.6, 7, SILK), "#54547c");
    part(() => ell(hx - 2, hy - 1, 4, 4.4, ["#c4b8b0", "#e4dcd4", "#f8f4ec"]), "#8c8cb4");
    rect(hx + 2, hy - 3, 2, 3, K); px(hx + 2, hy - 3, W); rect(hx - 3, hy - 3, 2, 2, K);
    if (chew) { rect(hx - 4, hy + 1, 3, 1, "#6c4c40"); }
    else rect(hx - 4, hy + 1, 3, 2, "#6c4c40");
    rect(hx + 4, hy + 2, 3, 2, "#ffb4bc");
    if (!chew) { glint(5, 34 + bite, "#60c844"); glint(8, 43, "#a0e868"); }
    twinkle(f, 4, 52, 31, "#c4d4ff");
    twinkle(f, 20, 44, 45, "#c4d4ff");
    twinkle(f, 36, 57, 40, "#c4d4ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return silkworm_cocoon_16bit;
}
]);
