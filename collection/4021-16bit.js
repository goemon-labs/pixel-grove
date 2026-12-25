window.pixelBatch("4021-16bit",[
function(){
const sushi_chef_16bit = (() => {
  const S = 76;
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
  const SKIN = ["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"];
  const SL = "#6c3020";
  function hand(x, y, r) { part(() => ell(x, y, r || 3.2, r || 3, SKIN), SL); }
  function face(x, y, rx, ry, f, mouth) {
    part(() => ell(x, y, rx, ry, SKIN.slice(1)), SL);
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    rect(x - 10, y + 3, 3, 2, "#ff8c84"); rect(x + 7, y + 3, 3, 2, "#ff8c84");
    if (mouth === "smile") { rect(x - 1, y + 5, 3, 1, SL); px(x - 2, y + 4, SL); px(x + 2, y + 4, SL); }
    else if (mouth === "open") { rect(x - 1, y + 4, 3, 3, "#8c2430"); rect(x - 1, y + 6, 3, 1, "#ff7c78"); }
    else rect(x - 1, y + 5, 3, 1, "#d42c48");
  }
  const WH = ["#a8b0cc", "#d0d8ec", "#eef2fc", "#ffffff"];
  const NV = ["#10163c", "#1c2860", "#2c3c88", "#4860b4"];
  const HAIR = ["#1c1018", "#34202c", "#54384c"];
  function nigiri(x, y) {
    part(() => { ell(x, y + 2, 7, 3.6, ["#cfc6b4", "#f0eadc", "#fffcf4"]); for (const d of [-4, -1, 2, 4]) px(x + d, y + 3, "#cfc6b4"); }, "#6c5444");
    part(() => {
      poly([[x - 8, y], [x - 5, y - 3], [x + 5, y - 3], [x + 9, y - 1], [x + 8, y + 2], [x + 4, y], [x - 5, y], [x - 8, y + 2]], ["#b41c28", "#e4383c", "#ff6c58", "#ff9c80"]);
      seg(x - 4, y - 2, x - 1, y - 2, "#ffd0bc"); seg(x + 2, y - 1, x + 4, y - 2, "#ffb4a0");
    }, "#6c0c18");
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const t = f % 24;
    const press = t < 12 ? (t % 6 < 3 ? 2 : 0) : 0;
    const bob = press ? 1 : 0;
    part(() => { rect(25, 58, 9, 8, NV[1]); rect(38, 58, 9, 8, NV[1]); rect(25, 58, 3, 8, NV[2]); rect(38, 58, 3, 8, NV[2]); });
    part(() => { ell(28, 66, 6, 2.6, HAIR); ell(44, 66, 6, 2.6, HAIR); });
    off(0, bob, () => {
      part(() => poly([[26, 35], [46, 35], [54, 44], [50, 60], [22, 60], [18, 44]], WH));
      part(() => {
        poly([[25, 48], [47, 48], [50, 63], [22, 63]], NV[1]);
        poly([[25, 48], [33, 48], [31, 63], [22, 63]], NV[2]);
        rect(24, 47, 25, 3, NV[3]);
        seg(40, 50, 42, 62, NV[0]);
        rect(32, 53, 8, 1, "#e4e8ff"); rect(34, 55, 4, 1, "#e4e8ff");
      }, "#080c24");
      path([[29, 35], [36, 45], [43, 35]], "#7c84a8");
      part(() => ell(36, 34, 5, 3, SKIN.slice(0, 3)), "#a8b0cc");
      off(0, 0, () => {
        for (const s of [-1, 1]) part(() => ell(36 + s * 16, 22, 3, 4, SKIN), SL);
        face(36, 21, 15, 13, f, "smile");
        part(() => {
          poly([[21, 21], [20, 12], [26, 6], [36, 4], [47, 6], [52, 12], [51, 21], [48, 14], [24, 14]], HAIR);
        }, "#140810");
        seg(27, 16, 31, 16, "#34202c"); seg(41, 16, 45, 16, "#34202c");
        part(() => {
          cap(21, 13, 51, 13, 2.4, 2.4, WH);
          for (let x = 22; x < 50; x += 5) { seg(x, 15, x + 3, 11, "#d0303c"); seg(x + 1, 15, x + 4, 11, "#d0303c"); }
        }, "#4c4c74");
        part(() => { ell(52, 12, 3, 3, WH); poly([[53, 11], [60, 7], [58, 13]], WH); poly([[53, 13], [59, 18], [53, 17]], WH); seg(54, 12, 57, 10, "#d0303c"); }, "#4c4c74");
      });
      for (const s of [-1, 1]) {
        part(() => cap(36 + s * 15, 40, 36 + s * (16 - press), 49, 5, 4.4, WH), "#606890");
        part(() => cap(36 + s * (16 - press), 49, 36 + s * (9 - press), 47, 4.2, 3.4, WH), "#606890");
      }
      const pop = t >= 12 ? [3, 7, 9, 10, 10, 9, 9, 9, 7, 5, 3, 1][t - 12] : 0;
      if (pop) {
        hand(29, 49, 4); hand(43, 49, 4);
        off(0, -pop, () => nigiri(36, 49));
        if (t >= 14 && t < 21) { star(24, 40, t < 17 ? 2 : 1); star(49, 36, t < 16 ? 1 : 2); }
      } else {
        nigiri(36, 46 + (press ? 1 : 0));
        part(() => { ell(29 + press, 49, 4.6, 3.6, SKIN); for (const d of [0, 2]) seg(31 + press, 48 + d, 33 + press, 48 + d, "#c87c54"); }, SL);
        part(() => { ell(43 - press, 49, 4.6, 3.6, SKIN); for (const d of [0, 2]) seg(39 - press, 48 + d, 41 - press, 48 + d, "#c87c54"); }, SL);
        if (press) { glint(21, 47, "#8c84ac"); glint(20, 46, "#8c84ac"); glint(51, 47, "#8c84ac"); glint(52, 46, "#8c84ac"); }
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
return sushi_chef_16bit;
},
function(){
const carpenter_daiku_16bit = (() => {
  const S = 76;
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
  const SKIN = ["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"];
  const SL = "#6c3020";
  function hand(x, y, r) { part(() => ell(x, y, r || 3.2, r || 3, SKIN), SL); }
  function face(x, y, rx, ry, f, mouth) {
    part(() => ell(x, y, rx, ry, SKIN.slice(1)), SL);
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    rect(x - 10, y + 3, 3, 2, "#ff8c84"); rect(x + 7, y + 3, 3, 2, "#ff8c84");
    if (mouth === "smile") { rect(x - 1, y + 5, 3, 1, SL); px(x - 2, y + 4, SL); px(x + 2, y + 4, SL); }
    else if (mouth === "open") { rect(x - 1, y + 4, 3, 3, "#8c2430"); rect(x - 1, y + 6, 3, 1, "#ff7c78"); }
    else rect(x - 1, y + 5, 3, 1, "#d42c48");
  }
  const NAVY = ["#10163c", "#1c2860", "#2c3c88", "#4860b4"];
  const TIM = ["#8c5420", "#b87830", "#dca050", "#f4c878", "#ffe4a4"];
  const IRON = ["#38384c", "#606078", "#9494ac", "#d0d0e0"];
  function scene(f, ph) { off(1, 3, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const t = f % 16;
    const sw = [0, -0.25, -0.5, -0.6, -0.6, -0.4, 0.3, 1, 1.05, 1.05, 0.9, 0.7, 0.5, 0.35, 0.2, 0.1][t];
    const bob = t >= 7 && t < 10 ? 1 : 0;
    part(() => {
      cap(29, 55, 26, 64, 4.6, 3.8, NAVY); cap(41, 55, 45, 64, 4.6, 3.8, NAVY);
    });
    part(() => { ell(25, 66, 6, 2.8, ["#1c1018", "#38283c", "#5c445c"]); ell(46, 66, 6, 2.8, ["#1c1018", "#38283c", "#5c445c"]); });
    off(0, bob, () => {
      part(() => poly([[27, 36], [44, 36], [49, 43], [46, 57], [25, 57], [22, 43]], SKIN.slice(0, 3)), SL);
      part(() => {
        poly([[28, 41], [43, 41], [47, 58], [24, 58]], NAVY[1]);
        poly([[28, 41], [34, 41], [31, 58], [24, 58]], NAVY[2]);
        seg(28, 41, 26, 36, NAVY[2]); seg(43, 41, 45, 36, NAVY[2]); seg(29, 41, 27, 36, NAVY[2]); seg(42, 41, 44, 36, NAVY[2]);
        rect(29, 48, 14, 6, NAVY[2]); seg(29, 48, 42, 48, NAVY[3]); seg(35, 48, 35, 54, NAVY[0]);
        rect(32, 43, 7, 1, "#e4e8ff"); rect(35, 43, 1, 4, "#e4e8ff");
      }, "#080c24");
      part(() => { rect(24, 55, 24, 4, "#c4343c"); rect(24, 55, 24, 1, "#f46450"); rect(33, 56, 6, 3, "#8c1c28"); }, "#4c0c18");
      face(35, 27, 13, 12, f, t >= 6 && t < 11 ? "open" : "smile");
      seg(27, 22, 31, 23, "#34202c"); seg(39, 23, 43, 22, "#34202c");
      part(() => {
        poly([[21, 27], [20, 18], [26, 12], [35, 10], [45, 13], [50, 20], [48, 27], [46, 20], [24, 20]], ["#1c1018", "#34202c", "#54384c"]);
      }, "#140810");
      part(() => {
        cap(22, 19, 48, 19, 2.2, 2.2, ["#a8b0cc", "#d0d8ec", "#ffffff"]);
        for (let x = 25; x < 47; x += 4) rect(x, 18, 2, 3, "#2c3c88");
      }, "#4c4c74");
      part(() => {
        off(0, 6, () => {
          poly([[6, 36], [32, 33], [32, 42], [6, 45]], TIM);
          poly([[6, 36], [10, 33], [36, 30], [32, 33]], TIM[4]);
          poly([[32, 33], [36, 30], [36, 39], [32, 42]], TIM[1]);
          ell(34, 36, 1.4, 2.6, TIM[0]);
          seg(9, 39, 22, 38, TIM[1]); seg(14, 42, 29, 40, TIM[1]); seg(23, 36, 29, 36, TIM[4]);
        });
      }, "#4c2408");
      part(() => cap(24, 49, 17, 52, 4.4, 3.8, SKIN), SL);
      part(() => cap(25, 43, 24, 49, 4.4, 4.4, NAVY), "#080c24");
      hand(15, 49, 4);
      for (const x of [13, 15, 17]) seg(x, 46, x, 48, "#c87c54");
      const a = -1.25 + sw * 1.25, hx = 53 + (sw > 0.5 ? 0 : 2), hy = 46;
      part(() => cap(47, 41, hx, hy, 5, 3.6, SKIN), SL);
      part(() => cap(46, 40, 49, 43, 5, 4.6, NAVY), "#080c24");
      const tx = hx + Math.cos(a) * 12, ty = hy + Math.sin(a) * 12;
      part(() => cap(hx - Math.cos(a) * 3, hy - Math.sin(a) * 3, tx, ty, 1.5, 1.5, TIM), "#4c2408");
      part(() => {
        const nx = -Math.sin(a), ny = Math.cos(a);
        cap(tx - nx * 5, ty - ny * 5, tx + nx * 5, ty + ny * 5, 3.2, 3.2, IRON);
      }, "#141424");
      hand(hx, hy, 3.8);
    });
    if (t >= 7 && t < 14) {
      const d = t - 7;
      if (d < 3) { star(60, 58, 3 - d, "#ffb020"); }
      [[-1.3, -1.6, "#f4c878"], [1, -1.8, "#ffe4a4"], [1.4, -0.4, "#dca050"], [-0.4, -2.4, "#f4c878"], [0.6, 0.5, "#ffb020"]].forEach(([vx, vy, c], i) => {
        const x = 60 + vx * d * 1.3, y = 58 + vy * d * 1.3 + d * d * 0.25;
        glint(x, y, c); glint(x + 1, y, c); if (i % 2) glint(x, y + 1, "#b87830");
      });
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
return carpenter_daiku_16bit;
},
function(){
const ama_diver_16bit = (() => {
  const S = 76;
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
  const SKIN = ["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"];
  const SL = "#6c3020";
  function hand(x, y, r) { part(() => ell(x, y, r || 3.2, r || 3, SKIN), SL); }
  function face(x, y, rx, ry, f, mouth) {
    part(() => ell(x, y, rx, ry, SKIN.slice(1)), SL);
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    rect(x - 10, y + 3, 3, 2, "#ff8c84"); rect(x + 7, y + 3, 3, 2, "#ff8c84");
    if (mouth === "smile") { rect(x - 1, y + 5, 3, 1, SL); px(x - 2, y + 4, SL); px(x + 2, y + 4, SL); }
    else if (mouth === "open") { rect(x - 1, y + 4, 3, 3, "#8c2430"); rect(x - 1, y + 6, 3, 1, "#ff7c78"); }
    else rect(x - 1, y + 5, 3, 1, "#d42c48");
  }
  const ISO = ["#a4acc8", "#ced6ea", "#eef2fc", "#ffffff"];
  const WOODT = ["#5c3010", "#8c501c", "#b87430", "#dc9c4c", "#f4c474"];
  const BLK = ["#140c18", "#2c1c28", "#4c3440"];
  const SEA = ["#1c6cc0", "#3c9cec", "#8cd4ff", "#e8faff"];
  function scene(f, ph) { off(2, 3, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const lift = Math.round(Math.sin(ph * 2) * 1.5), bob = f % 24 < 12 ? 0 : 1;
    part(() => { ell(36, 19, 17, 15, BLK); poly([[19, 19], [53, 19], [55, 35], [46, 33], [26, 33], [17, 35]], BLK[1]); }, "#08040c");
    part(() => { cap(30, 55, 30, 65, 3.8, 3, SKIN); cap(42, 55, 42, 65, 3.8, 3, SKIN); }, SL);
    part(() => { ell(29, 66, 4.8, 2.4, SKIN); ell(43, 66, 4.8, 2.4, SKIN); }, SL);
    off(0, bob, () => {
      part(() => poly([[29, 34], [43, 34], [50, 42], [50, 60], [22, 60], [22, 42]], ISO), "#4c5480");
      path([[29, 34], [36, 43], [43, 34]], "#6c749c");
      path([[30, 34], [36, 41], [42, 34]], "#d42c3c");
      for (const x of [27, 45]) seg(x, 50, x - 1, 59, "#a4acc8");
      face(36, 23, 13, 12, f, "smile");
      part(() => {
        poly([[22, 24], [21, 13], [28, 8], [37, 7], [46, 9], [51, 15], [50, 24], [46, 16], [40, 17], [34, 14], [27, 18], [25, 17]], BLK);
      }, "#140810");
      part(() => { cap(24, 12, 48, 12, 1.4, 1.4, ["#3c2c3c", "#5c485c"]); }, "#140810");
      for (const x of [30, 42]) {
        part(() => { ell(x, 12, 5.4, 4.6, ["#5c6078", "#8c94ac", "#d4dcec"]); ell(x, 12, 3.4, 2.8, ["#2c7cc4", "#5cb4f0", "#b4e8ff"]); rect(x - 2, 10, 2, 1, W); }, "#241c34");
      }
      seg(35, 12, 37, 12, "#8c94ac");
      part(() => cap(25, 39, 16, 47, 4.6, 3.6, ISO), "#4c5480");
      part(() => {
        poly([[10, 46], [38, 46], [36, 61], [12, 61]], WOODT);
        for (const x of [17, 22, 27, 32]) seg(x, 47, x, 60, "#8c501c");
        for (const y of [49, 57]) { rect(11, y, 27, 2, "#d0a030"); rect(11, y, 9, 1, "#ffe478"); }
      }, "#341808");
      part(() => { ell(24, 46, 14, 4, WOODT); ell(24, 46, 11.5, 2.6, SEA); seg(17, 45, 21, 45, SEA[3]); }, "#341808");
      hand(13, 53, 3.6); hand(35, 55, 3.6);
      part(() => cap(47, 39, 56, 40 + lift, 4.6, 3.8, ISO), "#4c5480");
      off(0, lift, () => {
        part(() => cap(55, 40, 58, 34, 2.8, 2.4, SKIN), SL);
        part(() => {
          ell(57, 27, 8, 6.4, ["#4c2c18", "#74482c", "#a46c40", "#cc9860"], -0.35);
          ell(56, 28, 5, 3.6, ["#5c9cb4", "#8cd4cc", "#d4f4e0", "#fff4fc"], -0.35);
          for (const [x, y] of [[53, 23], [57, 22], [61, 23]]) rect(x, y, 2, 1, "#341808");
          seg(55, 29, 58, 27, "#f4b4e4");
        }, "#241008");
        hand(57, 33, 3.2);
        twinkle(f, 4, 56, 27); twinkle(f, 22, 62, 24, "#aef0ff"); twinkle(f, 38, 53, 30, "#ffc4f0");
      });
    });
    const drop = (x, y, vx, vy, at) => {
      const t = (f - at + 48) % 24;
      if (t >= 12) return;
      const a = x + vx * t, b = y + vy * t + t * t * 0.16;
      part(() => { ell(a, b, 1.3, 1.6, SEA[2]); px(a, b - 2, SEA[1]); px(a, b, SEA[3]); }, "#14447c");
    };
    drop(12, 43, -0.45, -1.7, 0);
    drop(22, 42, -0.1, -1.2, 8);
    drop(34, 43, 0.5, -1.5, 15);
    drop(52, 59, 0.5, -1.4, 4);
    drop(17, 58, -0.6, -1.2, 18);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ama_diver_16bit;
},
function(){
const maiko_dancer_16bit = (() => {
  const S = 76;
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
  const SKIN = ["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"];
  const SL = "#6c3020";
  function hand(x, y, r) { part(() => ell(x, y, r || 3.2, r || 3, SKIN), SL); }
  function face(x, y, rx, ry, f, mouth) {
    part(() => ell(x, y, rx, ry, SKIN.slice(1)), SL);
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    rect(x - 10, y + 3, 3, 2, "#ff8c84"); rect(x + 7, y + 3, 3, 2, "#ff8c84");
    if (mouth === "smile") { rect(x - 1, y + 5, 3, 1, SL); px(x - 2, y + 4, SL); px(x + 2, y + 4, SL); }
    else if (mouth === "open") { rect(x - 1, y + 4, 3, 3, "#8c2430"); rect(x - 1, y + 6, 3, 1, "#ff7c78"); }
    else rect(x - 1, y + 5, 3, 1, "#d42c48");
  }
  const PINK = ["#a82c60", "#dc4c84", "#ff7ca8", "#ffa8c4", "#ffd4e0"];
  const GOLD = ["#8c5c0c", "#c4901c", "#f0c43c", "#ffec94"];
  const INK = ["#100810", "#241820", "#44303c"];
  function flower(x, y, c) {
    part(() => {
      for (let k = 0; k < 5; k++) ell(x + Math.cos(k * 1.257 - 1.57) * 2.2, y + Math.sin(k * 1.257 - 1.57) * 2.2, 1.8, 1.8, c);
      px(x, y, "#ffe458");
    }, "#5c1434");
  }
  function scene(f, ph) { off(0, 4, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const tilt = Math.round(Math.sin(ph) * 2), dy = Math.round(Math.sin(ph * 2) * 0.8);
    const fan = Math.round(Math.sin(ph + 0.8) * 2);
    part(() => {
      poly([[27, 36], [44, 36], [49, 50], [54, 66], [18, 66], [23, 50]], PINK.slice(0, 4));
      for (let x = 22; x < 52; x += 7) seg(x, 61, x + 2, 66, PINK[0]);
    }, "#4c0c2c");
    for (const [x, y] of [[27, 58], [44, 55], [37, 63], [24, 64], [49, 62]]) { rect(x - 1, y, 3, 1, W); rect(x, y - 1, 1, 3, W); px(x, y, "#ffd428"); }
    part(() => {
      poly([[30, 45], [42, 45], [41, 59], [43, 66], [34, 63], [31, 66], [31, 56]], GOLD);
      for (let y = 49; y < 64; y += 5) { seg(32, y, 36, y + 2, "#fff8c4"); seg(36, y + 2, 40, y, "#c43c3c"); }
    }, "#5c3404");
    part(() => { rect(26, 43, 20, 6, GOLD[2]); rect(26, 43, 20, 1, GOLD[3]); rect(26, 46, 20, 1, "#d43c48"); rect(26, 48, 20, 1, GOLD[1]); }, "#5c3404");
    part(() => {
      poly([[28, 36], [18, 38], [7, 44], [8, 59], [18, 56], [23, 46], [30, 43]], PINK);
      for (const [x, y] of [[11, 53], [14, 48]]) { rect(x - 1, y, 3, 1, W); rect(x, y - 1, 1, 3, W); px(x, y, "#ffd428"); }
      seg(9, 58, 17, 55, "#d42c48");
    }, "#5c1038");
    path([[30, 36], [36, 43], [42, 36]], "#d42c48"); path([[31, 36], [36, 41], [41, 36]], "#ffffff");
    hand(12, 57 + dy, 2.8);
    part(() => {
      poly([[43, 36], [52, 37], [56, 30], [62, 36], [58, 47], [53, 56], [47, 52], [44, 44]], PINK);
      rect(53, 45, 3, 1, W); rect(54, 44, 1, 3, W);
      seg(48, 51, 53, 54, "#d42c48");
    }, "#5c1038");
    off(0, fan, () => {
      part(() => {
        area(42, 8, 70, 32, (x, y) => {
          const a = x - 56, b = y - 30, r = Math.hypot(a, b), t = Math.atan2(b, a);
          if (r > 15 || r < 5 || t > -0.4 || t < -2.75) return null;
          if (r > 13) return "#d42c48";
          const k = Math.floor((t + 3) * 4.2);
          return k % 2 ? "#ffec94" : "#f0c43c";
        });
        ell(57, 21, 2.8, 2.8, "#e4384c");
        for (const t of [-2.6, -2.1, -1.57, -1.05, -0.55]) seg(56, 30, 56 + Math.cos(t) * 6, 30 + Math.sin(t) * 6, "#5c2c10");
      }, "#4c2008");
      hand(56, 31, 3);
    });
    off(tilt, dy, () => {
      part(() => { ell(35, 18, 17, 14, INK); }, "#08040c");
      part(() => ell(35, 34, 4, 4, ["#e8c4b4", "#fff0e4"]), SL);
      part(() => ell(35, 24, 12.5, 11.5, ["#f0ccbc", "#ffe4d4", "#fff4ec"]), SL);
      const blink = f === 30 || f === 31;
      eye(28, 22, blink); eye(40, 22, blink);
      rect(27, 20, 4, 1, "#e4485c"); rect(40, 20, 4, 1, "#e4485c");
      rect(25, 27, 3, 2, "#ff9ca4"); rect(43, 27, 3, 2, "#ff9ca4");
      rect(34, 30, 3, 1, "#d41c38"); px(35, 31, "#d41c38");
      part(() => {
        poly([[22, 24], [21, 14], [28, 9], [36, 8], [44, 10], [50, 16], [48, 25], [46, 18], [40, 15], [35, 14], [30, 16], [24, 19]], INK);
        path([[26, 13], [31, 11], [36, 11]], "#6c5464");
      }, "#08040c");
      part(() => { ell(36, 6, 9, 4.5, INK); rect(31, 8, 11, 2, "#d42c48"); seg(32, 5, 36, 3, "#6c5464"); }, "#08040c");
      part(() => { cap(16, 10, 28, 9, 0.8, 0.8, GOLD); ell(16, 10, 1.6, 1.6, "#ffec94"); }, "#5c3404");
      flower(48, 12, "#ff7ca8");
      flower(44, 7, "#ffffff");
      flower(23, 13, "#ff5c6c");
      const sway = Math.round(Math.sin(f * Math.PI / 8) * 1.6);
      for (const [x, y, n] of [[50, 15, 10], [47, 16, 7], [20, 15, 8]]) {
        for (let k = 0; k < n; k++) {
          const sx = x + Math.round(sway * k / n);
          px(sx, y + k, k % 3 === 2 ? "#ffec94" : "#e86c94");
          if (k % 3 === 2) px(sx + 1, y + k, "#c4901c");
        }
      }
    });
    twinkle(f, 6, 30, 45);
    twinkle(f, 22, 61, 17 + fan);
    twinkle(f, 40, 16, 10);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return maiko_dancer_16bit;
},
function(){
const kappa_yokai_16bit = (() => {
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
  const SKIN = ["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"];
  const SL = "#6c3020";
  function hand(x, y, r) { part(() => ell(x, y, r || 3.2, r || 3, SKIN), SL); }
  function face(x, y, rx, ry, f, mouth) {
    part(() => ell(x, y, rx, ry, SKIN.slice(1)), SL);
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    rect(x - 10, y + 3, 3, 2, "#ff8c84"); rect(x + 7, y + 3, 3, 2, "#ff8c84");
    if (mouth === "smile") { rect(x - 1, y + 5, 3, 1, SL); px(x - 2, y + 4, SL); px(x + 2, y + 4, SL); }
    else if (mouth === "open") { rect(x - 1, y + 4, 3, 3, "#8c2430"); rect(x - 1, y + 6, 3, 1, "#ff7c78"); }
    else rect(x - 1, y + 5, 3, 1, "#d42c48");
  }
  const GRN = ["#1c5c2c", "#2c8438", "#4cac44", "#7cd05c", "#b4ec84"];
  const SHELL = ["#3c2c10", "#645018", "#8c7424", "#b89c3c"];
  const BEAK = ["#c47c0c", "#f0b01c", "#ffd83c", "#fff090"];
  const CUKE = ["#0c4418", "#1c6c24", "#349430", "#68bc44"];
  function scene(f, ph) {
    const t = f % 24;
    const lift = t < 12 ? [0, 2, 4, 6, 7, 7, 7, 7, 6, 4, 2, 0][t] : 0;
    const chomp = t >= 5 && t < 9 ? (t % 2) * 2 : (t >= 12 && t < 20 ? (t % 4 < 2 ? 1 : 0) : 0);
    const bitten = f >= 7 && f < 40;
    part(() => {
      ell(36, 47, 22, 17, SHELL);
      ell(36, 47, 19, 14, ["#2c5424", "#447434", "#649444", "#8cb45c"]);
      for (const [x, y] of [[20, 43], [52, 43], [22, 54], [50, 54]]) { seg(x - 3, y, x + 3, y, "#2c4018"); seg(x, y - 3, x, y + 3, "#2c4018"); }
    }, "#1c1404");
    part(() => { cap(29, 56, 25, 64, 4.6, 3.6, GRN); cap(43, 56, 47, 64, 4.6, 3.6, GRN); }, "#0c2c14");
    for (const x of [23, 49]) {
      part(() => { ell(x, 66, 6.5, 2.6, BEAK.slice(0, 3)); }, "#6c3c04");
      for (const d of [-3, 1]) seg(x + d, 66, x + d, 68, "#c47c0c");
    }
    part(() => ell(36, 48, 13, 13, GRN), "#0c2c14");
    part(() => {
      ell(36, 50, 8.5, 9.5, ["#c4b444", "#e8dc68", "#fcf49c", "#fffcd0"]);
      for (const y of [47, 52, 56]) seg(30, y, 42, y, "#c4b444");
    }, "#4c6420");
    part(() => ell(36, 27, 17, 14.5, GRN), "#0c2c14");
    const blink = f === 22 || f === 23;
    for (const x of [28, 44]) {
      if (blink) path([[x - 4, 25], [x - 1, 23], [x + 1, 23], [x + 4, 25]], K);
      else { part(() => ell(x, 24, 4.6, 4.8, "#ffffff"), "#14481c"); ell(x + (x < 36 ? 1 : -1), 25, 2.6, 3, "#180c14"); rect(x + (x < 36 ? 0 : -2), 23, 2, 2, W); }
    }
    rect(21, 31, 4, 2, "#ff9c74"); rect(48, 31, 4, 2, "#ff9c74");
    part(() => {
      poly([[20, 19], [15, 25], [19, 24], [18, 29], [23, 21], [26, 18]], ["#142c34", "#24444c", "#3c6468"]);
      poly([[52, 19], [57, 25], [53, 24], [54, 29], [49, 21], [46, 18]], ["#142c34", "#24444c", "#3c6468"]);
      for (let k = 0; k < 9; k++) {
        const x = 20 + k * 4, y = 14 + Math.round(Math.abs(k - 4) * 1.1);
        poly([[x - 3, y], [x + 3, y], [x + (k - 4) * 0.5, y + 7]], ["#142c34", "#24444c", "#3c6468"]);
      }
    }, "#08181c");
    part(() => ell(36, 13, 13, 5.5, ["#8c94b4", "#c4cce4", "#eef2fc", "#ffffff"]), "#34304c");
    part(() => ell(36, 12.5, 10, 3.6, ["#1c74c4", "#40a4ec", "#8cd8ff"]), "#4c648c");
    const wv = Math.floor(f / 4) % 6;
    seg(29 + wv, 12, 33 + wv, 12, "#e8faff"); seg(42 - wv, 14, 44 - wv, 14, "#c4ecff");
    twinkle(f, 2, 29, 11); twinkle(f, 26, 44, 12);
    if (f % 16 < 8) glint(36, 9 - (f % 8 < 4 ? 1 : 0), "#8cd8ff");
    part(() => { poly([[29, 34], [33, 30], [39, 30], [43, 34], [39, 34], [33, 34]], BEAK); px(34, 32, "#8c5404"); px(38, 32, "#8c5404"); }, "#6c3c04");
    if (chomp) { rect(31, 35, 11, chomp + 1, "#8c2430"); }
    part(() => poly([[30, 35 + chomp], [42, 35 + chomp], [39, 38 + chomp], [33, 38 + chomp]], BEAK.slice(0, 3)), "#6c3c04");
    off(0, -lift, () => {
      const CU = ["#062c1c", "#0c4824", "#146428", "#2c8430"];
      for (const n of [-1, 1]) part(() => cap(36 + n * 13, 43 + lift / 2, 36 + n * 11, 51, 3.8, 3, GRN), "#0c2c14");
      part(() => {
        const ex = bitten ? 40 : 52, ey = bitten ? 43 : 37;
        cap(23, 52, ex, ey, 4.2, 4, CU);
        seg(24, 50, ex - 2, ey - 2, "#68bc44");
        for (let k = 0; k < 7; k++) {
          const x = 25 + k * 4, y = Math.round(52 - (x - 23) * 0.52) + (k % 2 ? 1 : -1);
          if (x < ex - 1) { px(x, y, "#d4f47c"); px(x, y + 1, "#062c1c"); }
        }
      }, "#f0ffc8");
      if (bitten) {
        part(() => { ell(41, 42, 2.8, 4, ["#a4d464", "#d4f49c", "#f8ffd8"], -0.5); px(41, 41, "#68bc44"); px(42, 43, "#68bc44"); }, "#062c1c");
        rect(43, 39, 2, 2, "#8cd05c");
      } else part(() => { ell(53, 36, 2.4, 2.4, ["#f0b01c", "#ffd83c", "#fff090"]); }, "#6c3c04");
      for (const [x, y] of [[27, 52], [37, 47]]) {
        part(() => ell(x, y, 3.6, 3.4, GRN), "#062c14");
        for (const d of [-1, 1]) seg(x + d, y - 2, x + d, y, "#1c5c2c");
      }
    });
    if (t >= 7 && t < 13) {
      const d = t - 7;
      for (const [vx, vy] of [[1.3, -0.8], [1.6, 0.5], [0.7, 1.2]]) rect(45 + Math.round(vx * d), 37 + Math.round(vy * d + d * d * 0.15), 2, 2, d % 2 ? "#d4f49c" : "#68bc44");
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
return kappa_yokai_16bit;
},
function(){
const kyubi_fox_16bit = (() => {
  const S = 76, OX = 1, OY = 0;
  const PAL = {
    K: "#251728", a: "#a9713c", b: "#dba85c", c: "#f3d794", d: "#fff0c4", e: "#fffbee",
    r: "#d8323a", s: "#8e1f34", y: "#ffd23c", p: "#ff9d9a",
    i: "#2b4fd0", j: "#3f9cff", k: "#8fe3ff", l: "#eaffff"
  };
  function scene(f, T) {
    // 九本の尾（外側から内側へ）
    const angs = [2, 178, 23, 157, 45, 135, 68, 112, 90];
    const bx = 36, by = 49;
    angs.forEach(deg => {
      const idx = Math.round(deg / 22);
      const a = (deg + 4.5 * Math.sin(T * 2 - idx * 0.75)) * Math.PI / 180;
      const len = 28.3 + 9.7 * Math.sin(deg * Math.PI / 180);
      const side = deg > 90 ? -1 : 1;
      const ex = bx + Math.cos(a) * len, ey = by - Math.sin(a) * len;
      const px = Math.sin(a) * side, py = Math.cos(a) * side;
      const p0 = [bx, by];
      const p1 = [bx + (ex - bx) * 0.35 + px * 5, by + (ey - by) * 0.35 + py * 5];
      const p2 = [bx + (ex - bx) * 0.75 + px * 3, by + (ey - by) * 0.75 + py * 3];
      part(() => {
        let q = p0;
        for (let k = 1; k <= 14; k++) {
          const t = k / 14, p = bez(p0, p1, p2, [ex, ey], t);
          const r0 = 1.6 + 2.9 * Math.sin(Math.PI * Math.min(1, (t - 1 / 14) * 0.84 + 0.06));
          const r1 = 0.8 + 3.6 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.04));
          seg(q[0], q[1], p[0], p[1], r0, r1, t < 0.3 ? "b" : t < 0.78 ? "c" : "e");
          q = p;
        }
        for (let k = 3; k <= 12; k++) {
          const t = k / 14, p = bez(p0, p1, p2, [ex, ey], t);
          put(p[0] + 1, p[1] + 1, k < 8 ? "a" : "b", "bce");
          put(p[0] - 1, p[1] - 1, "d", "bc");
        }
      });
    });
    const br = f % 24 < 12 ? 0 : 1;
    // 胴と足
    part(() => {
      ell(36, 52, 11.5, 11, "abccd");
      ell(27, 58, 5.5, 6, "abccd");
      ell(45, 58, 5.5, 6, "abbcc");
    });
    part(() => {
      seg(32, 51, 31, 62, 2.6, 2.4, "d");
      ell(30.5, 62.5, 3.4, 2.4, "bcde");
    });
    part(() => {
      seg(40, 51, 41, 62, 2.6, 2.4, "c");
      ell(41.5, 62.5, 3.4, 2.4, "bcde");
    });
    part(() => {
      poly([[28, 43], [44, 43], [42, 50], [39, 48], [36, 55], [33, 48], [30, 50]], "e");
    });
    put(29, 63, "a"); put(31, 63, "a"); put(41, 63, "a"); put(43, 63, "a");
    // 頭
    const hy = 34 - br;
    part(() => {
      poly([[24, hy - 2], [23, hy - 18], [34, hy - 8]], "c");
      poly([[48, hy - 2], [49, hy - 18], [38, hy - 8]], "b");
      poly([[25, hy - 5], [25, hy - 14], [31, hy - 8]], "r");
      poly([[47, hy - 5], [47, hy - 14], [41, hy - 8]], "s");
    });
    part(() => {
      ell(36, hy, 12, 10, "bccdde");
      poly([[24, hy], [19, hy + 6], [28, hy + 7]], "c");
      poly([[48, hy], [53, hy + 6], [44, hy + 7]], "b");
      poly([[28, hy + 4], [44, hy + 4], [36, hy + 12]], "e");
      ell(36, hy + 5, 7, 4.5, "e");
      // 隈取り
      poly([[35, hy - 9], [38, hy - 9], [36.5, hy - 3]], "r");
      put(33, hy - 7, "r"); put(40, hy - 7, "r"); put(33, hy - 8, "r"); put(40, hy - 8, "r");
      line(26, hy + 3, 30, hy + 5, "r"); line(46, hy + 3, 42, hy + 5, "r");
      line(26, hy + 5, 28, hy + 6, "r"); line(46, hy + 5, 44, hy + 6, "r");
    });
    const blink = f === 30 || f === 31;
    for (const [ex, dir] of [[30, -1], [42, 1]]) {
      if (blink) {
        line(ex - 2, hy, ex + 2, hy, "K");
      } else {
        rect(ex - 2, hy - 1, 5, 3, "y");
        line(ex - 2, hy - 2, ex + 2, hy - 2, "K");
        rect(ex, hy - 1, 1, 3, "K");
        put(ex - 1, hy - 1, "e");
      }
      line(ex - 2 * dir, hy + 1, ex + 3 * dir, hy - 3, "r");
      line(ex + 3 * dir, hy - 3, ex + 5 * dir, hy - 5, "r");
    }
    rect(35, hy + 4, 3, 2, "K"); put(35, hy + 4, "s");
    line(36, hy + 6, 36, hy + 7, "a");
    put(34, hy + 8, "s"); put(35, hy + 8, "s"); put(37, hy + 8, "s"); put(38, hy + 8, "s");
    // 狐火
    [[10, 58, 0], [62, 58, Math.PI]].forEach(([x, y, ph]) => {
      const yy = y + Math.round(1.6 * Math.sin(T * 2 + ph));
      const w = Math.round(1.5 * Math.sin(T * 6 + ph));
      part(() => {
        ell(x, yy, 4.2, 4.2, "j");
        poly([[x - 4, yy - 1], [x + w, yy - 10], [x + 4, yy - 1]], "j");
        ell(x, yy + 1, 2.8, 2.8, "k");
        poly([[x - 2, yy], [x + w / 2, yy - 5], [x + 2, yy]], "k");
        ell(x, yy + 1.5, 1.4, 1.6, "l");
        put(x + 3, yy + 2, "i"); put(x + 2, yy + 3, "i"); put(x - 3, yy + 2, "i");
      });
    });
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = main;

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function fill(x0, y0, x1, y1, test, c, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        const v = typeof c === "function" ? c(x, y) : c;
        if (v) put(x, y, v, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, () => true, c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    fill(cx - rx, cy - ry, cx + rx, cy + ry,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
      n === 1 ? ramp : (x, y) => {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
        const k = Math.floor((v + 0.12) * n);
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, over);
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const u = (x - x0) / (x1 - x0 || 1);
      const k = Math.floor((1 - Math.abs(u - 0.3) * 1.4) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.01, py = y + 0.013;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r;
    }, c, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 単独の輪郭を持つ部品
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = "K";
      }
    }
  }
  // 輪郭処理の後に重ねる画素（光・湯気・粒）
  function glint(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r && c2 ? c2 : c;
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || (y > 0 && main[i - S]) || (y < S - 1 && main[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kyubi_fox_16bit;
},
function(){
const akaoni_club_16bit = (() => {
  const S = 76, OX = -1, OY = 3;
  const PAL = {
    K: "#251728", a: "#7a1626", b: "#ad2430", c: "#da3a34", d: "#f25c44", e: "#ff9070",
    y: "#ffd030", o: "#e08a1c", z: "#fff3a0", h: "#2c2340", i: "#4a3c66",
    g: "#343244", j: "#565470", k: "#9a98b8", W: "#fffaf0", s: "#b9c8e0", p: "#ff8a9a", t: "#c9a070"
  };
  function scene(f, T) {
    // 金棒の姿勢
    const A = [51, 45, 68, 31], M = [45, 41, 4, 19], B = [53, 36, -83, 23];
    let q = A, hit = 0;
    if (f === 22 || f === 37) q = M;
    else if (f >= 23 && f <= 36) { q = B; hit = f - 22; }
    const dy = hit >= 1 && hit <= 3 ? 1 : (f % 16 < 8 ? 0 : -1) * (q === A ? 1 : 0);
    const hx = q[0], hy = q[1] + dy;
    const ang = q[2] * Math.PI / 180;
    const tx = hx + Math.cos(ang) * q[3], ty = hy - Math.sin(ang) * q[3];
    const club = () => part(() => {
      const bx = hx - Math.cos(ang) * 6, by = hy + Math.sin(ang) * 6;
      seg(bx, by, hx, hy, 1.6, 1.6, "j");
      seg(hx, hy, tx, ty, 2.2, 5.4, "g");
      seg(hx - 1, hy - 1, tx - 2, ty - 1, 0.6, 1.6, "j");
      for (let k = 3; k <= 7; k++) {
        const u = k / 7, x = hx + (tx - hx) * u, y = hy + (ty - hy) * u;
        const nx = Math.sin(ang), ny = Math.cos(ang);
        const w = 1.6 + 2 * u, s = k % 2 ? 1 : -1;
        put(x + nx * w * s, y + ny * w * s, "k");
        put(x - nx * s, y - ny * s, "k");
        put(x - nx * s + 1, y - ny * s + 1, "h");
      }
      ell(bx, by, 2.4, 2.4, "gjk");
    });
    if (q === A) club();
    // 脚
    for (const [x, r] of [[22, "abcd"], [39, "abcc"]]) {
      part(() => {
        seg(x, 52, x, 61, 4.6, 3.8, r[2]);
        ell(x + (x < 30 ? -1 : 1), 62, 5.5, 3, r);
      });
      put(x - 3, 63, "W"); put(x, 64, "W"); put(x + 3, 63, "W");
    }
    // 胴
    part(() => { ell(30.5, 44 + dy, 14.5, 11.5, "abccde"); });
    line(24, 39 + dy, 29, 41 + dy, "a"); line(37, 39 + dy, 32, 41 + dy, "a");
    put(31, 46 + dy, "a");
    // 虎柄の腰布
    part(() => {
      poly([[17, 48 + dy], [45, 48 + dy], [47, 58], [41, 56], [36, 59], [31, 55], [26, 59], [20, 56], [14, 58]], "y");
      for (let x = 18; x < 48; x += 7) poly([[x, 48 + dy], [x + 3, 48 + dy], [x - 1, 58]], "h", "y");
      rect(16, 48 + dy, 30, 2, "o", "yh");
    });
    // 左腕（腰に手）
    part(() => {
      seg(19, 39 + dy, 11, 45 + dy, 4.4, 3.6, "c");
      seg(11, 45 + dy, 17, 50 + dy, 3.4, 3, "c");
      ell(17, 50 + dy, 3.8, 3.6, "bcde");
    });
    // 角と髪
    const yy = dy;
    part(() => {
      poly([[20, 16 + yy], [17, 4 + yy], [27, 13 + yy]], "y");
      poly([[34, 13 + yy], [44, 4 + yy], [41, 16 + yy]], "o");
      line(19, 7 + yy, 22, 13 + yy, "z");
      line(21, 12 + yy, 24, 10 + yy, "o"); line(38, 10 + yy, 40, 13 + yy, "y");
    });
    part(() => {
      for (const [x, y, r] of [[18, 20, 6], [23, 15, 6], [31, 14, 6.5], [39, 15, 6], [44, 21, 5.5], [15, 27, 4.5], [46, 28, 4]]) ell(x, y + yy, r, r, "hhi");
    });
    // 顔
    part(() => {
      ell(31, 27 + yy, 13.5, 12, "bccdde");
      ell(17, 29 + yy, 2.6, 3.4, "bcd");
      poly([[25, 15 + yy], [28, 20 + yy], [31, 16 + yy], [35, 21 + yy], [37, 15 + yy]], "h");
    });
    for (const x of [25, 38]) {
      rect(x - 2, 25 + yy, 5, 4, "W");
      rect(x - (x > 30 ? 1 : 0), 26 + yy, 2, 3, "K");
      put(x - (x > 30 ? 1 : 0), 26 + yy, "s");
    }
    seg(21, 21 + yy, 29, 24 + yy, 1.2, 1.2, "h"); seg(42, 21 + yy, 34, 24 + yy, 1.2, 1.2, "h");
    ell(31.5, 30 + yy, 3.4, 2.4, "bcde");
    put(30, 31 + yy, "a"); put(33, 31 + yy, "a");
    rect(24, 34 + yy, 15, 3, "a");
    rect(26, 34 + yy, 11, 1, "W");
    poly([[25, 37 + yy], [26.5, 32 + yy], [29, 37 + yy]], "W");
    poly([[34, 37 + yy], [36.5, 32 + yy], [38, 37 + yy]], "W");
    rect(20, 31 + yy, 3, 2, "p"); rect(41, 31 + yy, 3, 2, "p");
    // 金棒と持ち手
    if (q !== A) club();
    part(() => {
      const sx = 42, sy = 39 + dy;
      seg(sx, sy, (sx + hx) / 2 + 1, (sy + hy) / 2 + 4, 4.4, 3.6, "c");
      seg((sx + hx) / 2 + 1, (sy + hy) / 2 + 4, hx, hy, 3.4, 3, "c");
    });
    part(() => { ell(hx, hy, 3.8, 3.8, "bcde"); });
    line(hx - 1, hy, hx + 2, hy, "a");
    // 鼻息と着地の土煙
    if (hit >= 2 && hit <= 11) {
      const d = hit - 2, r = d < 6 ? 2 + d / 3 : 4 - (d - 5) / 2;
      for (const s of [-1, 1]) {
        const x = 31.5 + s * (6 + d), y = 33 + yy + d * 0.6;
        for (let a = 0; a < 10; a++) glint(x + Math.cos(a * 0.63) * r, y + Math.sin(a * 0.63) * r, "s");
        glint(x, y, "W"); glint(x - 1, y - 1, "W"); glint(x + 1, y, "W");
      }
    }
    if (hit >= 1 && hit <= 6) {
      for (let k = 0; k < 3; k++) {
        const x = tx + (k - 1) * (4 + hit), y = 65 - hit * (k === 1 ? 0 : 1);
        spark(Math.min(68, x), y, hit < 4 ? 1 : 0, "t");
      }
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = main;

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function fill(x0, y0, x1, y1, test, c, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        const v = typeof c === "function" ? c(x, y) : c;
        if (v) put(x, y, v, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, () => true, c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    fill(cx - rx, cy - ry, cx + rx, cy + ry,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
      n === 1 ? ramp : (x, y) => {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
        const k = Math.floor((v + 0.12) * n);
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, over);
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const u = (x - x0) / (x1 - x0 || 1);
      const k = Math.floor((1 - Math.abs(u - 0.3) * 1.4) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.01, py = y + 0.013;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r;
    }, c, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 単独の輪郭を持つ部品
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = "K";
      }
    }
  }
  // 輪郭処理の後に重ねる画素（光・湯気・粒）
  function glint(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r && c2 ? c2 : c;
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || (y > 0 && main[i - S]) || (y < S - 1 && main[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return akaoni_club_16bit;
},
function(){
const lamp_djinn_16bit = (() => {
  const S = 76, OX = 2, OY = 4;
  const PAL = {
    K: "#251728", m: "#8a4a14", n: "#c57c1c", o: "#f0ac2c", p: "#ffd95c", q: "#fff6b8",
    a: "#1f3f9c", b: "#2f6cd0", c: "#48a0ee", d: "#7cd0fc", e: "#c8f2ff",
    W: "#ffffff", h: "#2a1c4c", r: "#e0405c", s: "#ff9ab0"
  };
  function scene(f, T) {
    const b = Math.round(1.4 * Math.sin(T * 2));
    // 煙の尾
    part(() => {
      const p0 = [58, 49], p1 = [68, 32], p2 = [33, 50], p3 = [35, 36 + b];
      let prev = p0;
      for (let k = 1; k <= 18; k++) {
        const t = k / 18, p = bez(p0, p1, p2, p3, t);
        const w = Math.sin(t * 8 - T * 3) * 2.2 * Math.sin(t * Math.PI);
        const x = p[0] + w, y = p[1] + w * 0.4;
        seg(prev[0], prev[1], x, y, 0.8 + 6.4 * (t - 1 / 18), 0.8 + 6.4 * t, t < 0.35 ? "d" : "c");
        prev = [x, y];
      }
      for (let k = 4; k <= 16; k++) {
        const t = k / 18, p = bez(p0, p1, p2, p3, t);
        const w = Math.sin(t * 8 - T * 3) * 2.2 * Math.sin(t * Math.PI);
        put(p[0] + w - 2 * t, p[1] + w * 0.4 - 2 * t, "d", "c");
        put(p[0] + w + 3 * t, p[1] + w * 0.4 + 3 * t, "b", "cd");
      }
    });
    // 胴
    part(() => {
      poly([[22, 23 + b], [46, 23 + b], [42, 33 + b], [40, 39 + b], [30, 39 + b], [26, 33 + b]], "c");
      ell(29, 27 + b, 7, 6, "bccde");
      ell(39, 27 + b, 7, 6, "abccd");
    });
    rect(28, 37 + b, 13, 3, "o", "bcd"); rect(33, 37 + b, 3, 3, "r");
    // 腕組み
    part(() => {
      seg(22, 26 + b, 21, 33 + b, 3.8, 3.2, "c");
      seg(46, 26 + b, 47, 33 + b, 3.8, 3.2, "b");
    });
    part(() => {
      seg(46, 33 + b, 30, 30 + b, 3, 2.8, "c");
      ell(29, 30 + b, 3, 3, "cde");
      rect(39, 29 + b, 3, 7, "p", "abcde");
    });
    part(() => {
      seg(21, 33 + b, 37, 34 + b, 3.2, 2.8, "d");
      ell(39, 34 + b, 3, 3, "cde");
      rect(24, 29 + b, 3, 8, "p", "abcde");
    });
    // 頭
    part(() => {
      seg(34, 7 + b, 39, 4 + b, 2.4, 1.2, "h");
      ell(34, 8 + b, 3, 3, "h");
      rect(31, 9 + b, 6, 2, "p");
      poly([[25, 14 + b], [19, 11 + b], [26, 20 + b]], "c");
      poly([[43, 14 + b], [49, 11 + b], [42, 20 + b]], "b");
    });
    part(() => { ell(34, 16.5 + b, 9, 8, "bccdde"); });
    const wink = f >= 30 && f <= 35;
    line(28, 12 + b, 31, 13 + b, "h"); line(40, 12 + b, 37, 13 + b, "h");
    rect(29, 15 + b, 2, 3, "h"); put(29, 15 + b, "W");
    if (wink) { line(37, 17 + b, 38, 16 + b, "h"); line(38, 16 + b, 40, 17 + b, "h"); }
    else { rect(38, 15 + b, 2, 3, "h"); put(38, 15 + b, "W"); }
    poly([[30, 20 + b], [39, 20 + b], [37, 23 + b], [32, 23 + b]], "h");
    line(31, 20 + b, 38, 20 + b, "W"); line(33, 22 + b, 35, 22 + b, "r");
    put(27, 19 + b, "s"); put(28, 19 + b, "s"); put(40, 19 + b, "s"); put(41, 19 + b, "s");
    poly([[32, 23 + b], [37, 23 + b], [34.5, 26 + b]], "h");
    put(23, 20 + b, "p"); put(23, 21 + b, "q"); put(45, 20 + b, "p"); put(45, 21 + b, "o");
    // 取っ手
    part(() => {
      for (let a = 0; a <= 20; a++) {
        const t = Math.PI * 0.35 + a / 20 * Math.PI * 1.35;
        ell(17 + Math.cos(t) * 8, 56 + Math.sin(t) * 6, 2, 2, a < 7 ? "n" : "o");
      }
    });
    // ランプ
    part(() => {
      poly([[44, 53], [53, 51], [56, 47], [62, 47], [59, 52], [52, 60], [42, 61]], "o");
      line(46, 55, 54, 52, "q"); line(54, 52, 57, 48, "q");
      line(47, 59, 54, 55, "n");
      rect(56, 47, 7, 2, "p");
    });
    part(() => {
      poly([[26, 62], [42, 62], [46, 66], [22, 66]], "n");
      line(24, 65, 44, 65, "p");
    });
    part(() => {
      ell(34, 56, 17, 7.5, "mnoppq");
      rect(19, 56, 31, 1, "m", "mnop"); rect(19, 57, 31, 1, "p", "mnop");
    });
    put(34, 59, "r"); put(33, 60, "r"); put(35, 60, "r"); put(34, 61, "r"); put(34, 60, "s");
    part(() => {
      ell(34, 49, 9, 3, "nopq");
      ell(34, 45.5, 2.4, 2.4, "opq");
    });
    const k = f % 16;
    if (k < 8) spark(25 + (f % 48 < 24 ? 0 : 18), 53, k < 2 || k > 5 ? 1 : 2, "W", "q");
    spark(11 + 0, 18 + b, f % 24 < 12 ? 1 : 2, "p", "q");
    spark(58, 17 - b, f % 24 < 12 ? 2 : 1, "p", "q");
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = main;

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function fill(x0, y0, x1, y1, test, c, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        const v = typeof c === "function" ? c(x, y) : c;
        if (v) put(x, y, v, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, () => true, c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    fill(cx - rx, cy - ry, cx + rx, cy + ry,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
      n === 1 ? ramp : (x, y) => {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
        const k = Math.floor((v + 0.12) * n);
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, over);
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const u = (x - x0) / (x1 - x0 || 1);
      const k = Math.floor((1 - Math.abs(u - 0.3) * 1.4) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.01, py = y + 0.013;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r;
    }, c, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 単独の輪郭を持つ部品
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = "K";
      }
    }
  }
  // 輪郭処理の後に重ねる画素（光・湯気・粒）
  function glint(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r && c2 ? c2 : c;
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || (y > 0 && main[i - S]) || (y < S - 1 && main[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return lamp_djinn_16bit;
},
function(){
const gassho_house_16bit = (() => {
  const S = 76, OX = 1, OY = 3;
  const PAL = {
    K: "#251728", a: "#4a2a24", b: "#70442c", c: "#966034", d: "#bc8444", e: "#dcae66",
    m: "#3c2430", n: "#6a3e30", o: "#8c5838",
    w: "#f4e6c8", y: "#ffc23c", z: "#fff29a", r: "#e8761c",
    s: "#a9c4e8", t: "#d8e8fa", W: "#ffffff", g: "#8c8a9c", h: "#b8b6c4"
  };
  function scene(f, T) {
    // 石積みと雪の地面
    part(() => {
      rect(10, 62, 53, 3, "g");
      for (let x = 11; x < 62; x += 7) { rect(x, 62, 4, 1, "h"); put(x + 5, 63, "a"); put(x + 5, 64, "a"); }
    });
    // 一階の木壁
    part(() => {
      rect(14, 51, 45, 11, "n");
      for (let x = 17; x < 58; x += 5) line(x, 51, x, 61, "m");
      rect(14, 51, 45, 2, "m");
      rect(14, 60, 45, 2, "o");
    });
    // 茅葺き屋根
    part(() => {
      poly([[31, 6], [42, 6], [67, 50], [65, 55], [56, 53], [36, 18], [17, 53], [7, 55], [5, 50]], (x, y) => {
        const u = x < 36 ? 0 : 1;
        const h = (x * 7 + y * 13) % 11;
        let k = u ? 2 : 3;
        if (h < 2) k--;
        if (h > 8) k++;
        if ((y + (x >> 1)) % 7 === 0) k--;
        return "abcde"[k];
      });
    });
    // 軒の厚み
    part(() => {
      poly([[5, 50], [17, 52], [16, 56], [7, 56]], "b");
      poly([[67, 50], [55, 52], [56, 56], [65, 56]], "a");
      for (let x = 6; x < 17; x += 2) put(x, 54, "d");
      for (let x = 57; x < 67; x += 2) put(x, 54, "c");
    });
    // 妻面
    part(() => {
      poly([[36, 15], [57, 53], [15, 53]], "o");
      rect(28, 29, 17, 2, "m"); rect(22, 40, 29, 2, "m"); rect(15, 51, 43, 2, "m");
      line(36, 16, 36, 22, "m");
      for (let k = -1; k <= 1; k += 2) line(36, 16, 36 + k * 20, 52, "a");
    });
    const shoji = (x, y, w, h, i) => {
      const fl = (f + i * 7) % 24;
      rect(x - 1, y - 1, w + 2, h + 2, "m");
      rect(x, y, w, h, fl < 3 ? "r" : "y");
      rect(x + 1, y + 1, w - 2, h - 3, fl > 12 ? "z" : "y");
      line(x + (w >> 1), y, x + (w >> 1), y + h - 1, "n");
      line(x, y + (h >> 1), x + w - 1, y + (h >> 1), "n");
      rect(x - 1, y + h + 1, w + 2, 1, "d");
    };
    shoji(33, 22, 7, 5, 0);
    shoji(27, 33, 5, 5, 1); shoji(34, 33, 5, 5, 2); shoji(41, 33, 5, 5, 3);
    shoji(21, 44, 6, 5, 4); shoji(29, 44, 6, 5, 5); shoji(38, 44, 6, 5, 6); shoji(46, 44, 6, 5, 7);
    shoji(19, 55, 8, 5, 8); shoji(46, 55, 8, 5, 9);
    // 入口
    part(() => { rect(32, 54, 9, 8, "a"); line(36, 54, 36, 61, "m"); put(34, 58, "y"); put(38, 58, "y"); });
    // 雪
    part(() => {
      poly([[31, 3], [42, 3], [49, 15], [55, 26], [52, 26], [50, 23], [47, 24], [43, 16], [39, 12], [36, 16], [34, 12], [29, 18], [26, 25], [23, 23], [20, 27], [18, 26], [24, 15]], "W");
      poly([[42, 3], [49, 15], [55, 26], [52, 26], [42, 8]], "t");
      line(44, 17, 50, 23, "s"); line(20, 26, 25, 23, "s"); line(30, 15, 33, 12, "s");
      rect(32, 3, 9, 1, "t");
    });
    part(() => {
      ell(10, 50, 5.5, 2.4, "stW");
      ell(62, 50, 5.5, 2.4, "stW");
    });
    part(() => { ell(10, 64, 6, 2, "tW"); ell(61, 64, 7, 2, "tW"); });
    const tw = [[34, 7], [46, 17], [24, 19], [10, 49], [62, 49], [39, 5]];
    tw.forEach(([x, y], i) => {
      const p = (f + i * 8) % 48;
      if (p < 9) spark(x, y, p < 3 || p > 5 ? 1 : 2, "W", "s");
    });
    // 舞う雪
    [[9, 6, 0], [59, 9, 20], [15, 26, 30], [63, 30, 8], [5, 36, 40]].forEach(([x, y, o]) => {
      const p = (f + o) % 48;
      const yy = y + p / 4, xx = x + Math.round(Math.sin(p * Math.PI / 12));
      spark(xx, yy, 1, "s"); glint(xx, yy, "W");
    });
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = main;

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function fill(x0, y0, x1, y1, test, c, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        const v = typeof c === "function" ? c(x, y) : c;
        if (v) put(x, y, v, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, () => true, c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    fill(cx - rx, cy - ry, cx + rx, cy + ry,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
      n === 1 ? ramp : (x, y) => {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
        const k = Math.floor((v + 0.12) * n);
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, over);
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const u = (x - x0) / (x1 - x0 || 1);
      const k = Math.floor((1 - Math.abs(u - 0.3) * 1.4) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.01, py = y + 0.013;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r;
    }, c, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 単独の輪郭を持つ部品
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = "K";
      }
    }
  }
  // 輪郭処理の後に重ねる画素（光・湯気・粒）
  function glint(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r && c2 ? c2 : c;
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || (y > 0 && main[i - S]) || (y < S - 1 && main[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gassho_house_16bit;
},
function(){
const mushroom_cottage_16bit = (() => {
  const S = 76, OX = 1, OY = 3;
  const PAL = {
    K: "#251728", a: "#7c1430", b: "#b31e34", c: "#de3238", d: "#f7554a", e: "#ff8c78",
    s: "#b8a48c", t: "#dccbb0", u: "#f6ead2", W: "#fffcf2",
    m: "#5a3020", n: "#8c5030", o: "#b97840", y: "#ffcf3c", z: "#fff6a8",
    g: "#2f7c38", h: "#5cb842", j: "#a6e060", k: "#9a96a8", l: "#d8d6e4", r: "#b06050", q: "#d88870"
  };
  function scene(f, T) {
    // 煙突
    part(() => {
      rect(49, 14, 7, 14, "r");
      rect(49, 14, 2, 14, "q");
      rect(48, 13, 9, 3, "q");
      line(49, 19, 55, 19, "a"); line(49, 23, 55, 23, "a");
      put(52, 17, "a"); put(53, 21, "a");
    });
    // 壁
    part(() => {
      poly([[20, 36], [52, 36], [55, 52], [54, 63], [18, 63], [17, 52]], cyl(17, 55, "stuWuts"));
    });
    rect(18, 37, 37, 4, "s", "stuW");
    // 傘の裏のひだ
    part(() => {
      ell(36, 36, 27, 5, "s");
      for (let x = 12; x <= 60; x += 4) line(x, 36, 36 + (x - 36) * 0.6, 40, "m", "s");
    });
    // 傘
    part(() => {
      fill(5, 10, 67, 36, (x, y) => ((x - 36) / 30) ** 2 + ((y - 34) / 24) ** 2 <= 1, (x, y) => {
        const a = (x - 36) / 30, b = (y - 34) / 24;
        const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
        return "abccde"[Math.max(0, Math.min(5, Math.floor((v + 0.12) * 6)))];
      });
      rect(7, 34, 59, 3, "a", "abcde");
      const spot = (x, y, rx, ry) => { ell(x + 1, y + 1, rx, ry, "a", "abcde"); ell(x, y, rx, ry, "tuWW", "abcde"); };
      spot(24, 18, 5.5, 4); spot(43, 15, 3.5, 2.5); spot(36, 27, 6, 4.5); spot(56, 27, 4.5, 4);
      spot(13, 29, 4, 3.5); spot(49, 22, 2, 1.8); spot(17, 22, 1.5, 1.5);
    });
    // 扉
    part(() => {
      ell(30, 49, 6.5, 6.5, "n");
      rect(24, 49, 13, 14, "n");
      line(27, 45, 27, 62, "m"); line(33, 45, 33, 62, "m");
      line(25, 47, 25, 62, "o"); line(30, 43, 30, 62, "o");
      put(34, 54, "y"); put(34, 55, "y");
    });
    // 丸窓
    const lit = f % 24;
    part(() => { ell(45.5, 49, 6, 6, "n"); });
    ell(45.5, 49, 4.2, 4.2, "y");
    ell(45, 48, lit < 12 ? 2.6 : 3.2, lit < 12 ? 2.6 : 3.2, "z");
    line(45, 45, 45, 53, "m"); line(41, 49, 50, 49, "m");
    if (lit >= 8 && lit < 20) { glint(53, 45, "y"); glint(54, 49, "y"); glint(53, 53, "y"); }
    // 踏み石と草
    part(() => { rect(25, 63, 11, 2, "k"); rect(25, 63, 11, 1, "l"); });
    const sw = Math.round(Math.sin(T * 2));
    [[14, 1], [20, 0.6], [53, 0.8], [59, 1]].forEach(([x, s]) => {
      part(() => {
        poly([[x - 4, 65], [x - 4 + sw, 58], [x - 1, 62], [x + sw, 65 - 10 * s], [x + 2, 62], [x + 5 + sw, 59], [x + 4, 65]], "h");
        line(x, 63, x + sw, 58, "j");
        rect(x - 4, 64, 9, 1, "g", "hj");
      });
    });
    // 煙
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 52 + p * 10 + Math.sin(p * 7) * 1.5, y = 10 - p * 4, r = 1.6 + 2 * Math.sin(p * 2.6);
      if (p < 0.92) part(() => { ell(x, y, r, r, "klWW"); });
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = main;

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function fill(x0, y0, x1, y1, test, c, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        const v = typeof c === "function" ? c(x, y) : c;
        if (v) put(x, y, v, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, () => true, c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    fill(cx - rx, cy - ry, cx + rx, cy + ry,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
      n === 1 ? ramp : (x, y) => {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
        const k = Math.floor((v + 0.12) * n);
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      }, over);
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return x => {
      const u = (x - x0) / (x1 - x0 || 1);
      const k = Math.floor((1 - Math.abs(u - 0.3) * 1.4) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.01, py = y + 0.013;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r;
    }, c, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 単独の輪郭を持つ部品
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) main[i] = "K";
      }
    }
  }
  // 輪郭処理の後に重ねる画素（光・湯気・粒）
  function glint(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r && c2 ? c2 : c;
      glint(x - k, y, v); glint(x + k, y, v); glint(x, y - k, v); glint(x, y + k, v);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = main[i];
        if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || (y > 0 && main[i - S]) || (y < S - 1 && main[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mushroom_cottage_16bit;
}
]);
