window.pixelBatch("4001-16bit",[
function(){
const unaju_box_16bit = (() => {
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
  const LAC = ["#140b14", "#22121f", "#3a2233", "#5b3b52"];
  const RED = ["#7a1020", "#a81a28", "#d0302f", "#ef5a44"];
  const EEL = ["#5c230c", "#8a3a0e", "#b85a12", "#de861f", "#f7b443"];
  const RICE = ["#d8cdb8", "#efe7d6", "#fffaf0"];
  function fillet(x, y, sh) {
    part(() => {
      poly([[x + 3, y], [x + 14, y - 1], [x + 17, y + 2], [x + 16, y + 13], [x + 13, y + 16], [x + 2, y + 15], [x, y + 12], [x + 1, y + 3]], EEL);
      for (let k = 0; k < 3; k++) {
        seg(x + 3, y + 6 + k * 4, x + 14, y + 2 + k * 4, "#6a2a0c");
        seg(x + 4, y + 7 + k * 4, x + 14, y + 3 + k * 4, "#a04810");
      }
      seg(x + 8, y + 1, x + 8, y + 14, "#7a320d");
      seg(x + 3, y + 1, x + 13, y, "#ffd36a");
      for (let j = 0; j < 16; j++) {
        const i = sh - j * 0.5;
        if (i >= 1 && i <= 15) { px(x + i, y + j, "#fff0b0"); px(x + i + 1, y + j, "#ffd36a"); }
      }
    }, "#3d1608");
  }
  function scene(f) {
    part(() => poly([[11, 23], [57, 23], [62, 49], [6, 49]], LAC));
    part(() => poly([[13, 25], [55, 25], [59, 47], [9, 47]], RED));
    part(() => {
      poly([[15, 27], [53, 27], [56, 45], [12, 45]], RICE);
      for (let i = 0; i < 40; i++) px(14 + (i * 17) % 40, 28 + (i * 7) % 16, i % 2 ? "#ffffff" : "#c9bda6");
    });
    const sh = (f % 24) * 2 - 8;
    fillet(16, 29, sh);
    fillet(36, 28, sh - 4);
    part(() => poly([[6, 49], [62, 49], [60, 61], [8, 61]], LAC));
    rect(8, 51, 53, 2, "#c0282c");
    rect(9, 58, 51, 1, "#c0282c");
    for (const x of [18, 34, 50]) {
      ell(x, 55, 2.2, 1.4, "#e8b84a"); px(x - 3, 55, "#b8872a"); px(x + 3, 55, "#b8872a"); px(x, 55, "#fff0a0");
    }
    seg(7, 50, 9, 59, "#6b4a62");
    steam(19, 22, 14, f, 0);
    steam(33, 21, 17, f, 1);
    steam(47, 22, 14, f, 2);
    twinkle(f, 8, 22, 30);
    twinkle(f, 30, 49, 38);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return unaju_box_16bit;
},
function(){
const tendon_bowl_16bit = (() => {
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
  const IND = ["#141c48", "#1f2e6e", "#2e469c", "#4668c4", "#7896e4"];
  const BAT = ["#9a5410", "#c87a18", "#e9a62c", "#fbcc52", "#ffe892"];
  const TAIL = ["#8a1418", "#c4261e", "#ee4a2c", "#ff8a54"];
  function ebi(x0, y0, x1, y1, tx, ty) {
    part(() => {
      poly([[x1 - 2, y1 + 1], [x1 + tx - 4, y1 + ty], [x1 + tx - 1, y1 + ty + 3], [x1 + tx + 1, y1 + ty - 2], [x1 + 2, y1 + 3]], TAIL);
      poly([[x1, y1], [x1 + tx + 2, y1 + ty + 1], [x1 + tx + 5, y1 + ty + 5], [x1 + 3, y1 + 4]], TAIL);
    });
    part(() => {
      cap(x0, y0, x1, y1, 6, 4.2, BAT);
      for (let k = 0; k <= 5; k++) {
        const t = k / 5.4, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        ell(x - 3 + (k % 2), y - 2, 2.4, 2.2, BAT);
        ell(x + 3, y + 2 + (k % 2), 2.2, 2, ["#9a5410", "#c87a18", "#e9a62c"]);
        px(x + (k % 3) - 1, y + 1, "#fff0b0"); px(x + 2, y - 1, "#c87a18");
      }
    }, "#5a2a08");
  }
  function scene(f) {
    part(() => { ell(34, 40, 27, 9, IND); ell(34, 40, 24, 6.8, "#101638"); });
    part(() => {
      ell(34, 41, 23, 6, ["#cfc6b4", "#efe8da", "#fffaf0"]);
      for (let i = 0; i < 26; i++) px(14 + (i * 13) % 40, 39 + (i * 3) % 7, "#ffffff");
    });
    part(() => {
      cap(12, 37, 17, 26, 3.2, 2.6, ["#1f5a22", "#2f8a2c", "#58b83a", "#a0e060"]);
      cap(17, 26, 19, 22, 1.2, 1, "#3c7a24");
      seg(12, 36, 16, 27, "#c4f27c");
    });
    part(() => {
      poly([[45, 41], [46, 31], [52, 25], [59, 27], [58, 35], [53, 41]], ["#a8400c", "#e06a10", "#ff9420", "#ffbc44"]);
      path([[47, 31], [52, 26], [58, 27], [57, 35]], "#246a2c");
      path([[48, 30], [53, 25], [59, 27], [58, 35], [54, 40]], "#3c9a3a");
      path([[50, 39], [53, 32]], "#ffd060");
    });
    ebi(24, 40, 21, 19, -2, -10);
    ebi(34, 41, 45, 20, 6, -9);
    part(() => {
      area(6, 41, 62, 62, (x, y) => {
        const u = (x - 34) / 27.5, v = (y - 40) / 21, lip = 40 + 8.5 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 27) ** 2));
        if (u * u + v * v > 1 || y < lip) return null;
        return tone(IND, Math.floor((0.75 - u * 0.6 - v * 0.25) * 4.2));
      });
      rect(24, 58, 21, 4, "#1f2e6e"); rect(24, 58, 8, 2, "#4668c4");
    });
    for (let x = 12; x <= 56; x += 7) {
      const y = 40 + Math.round(8.5 * Math.sqrt(1 - ((x - 34) / 27) ** 2)) + 3;
      seg(x - 2, y + 1, x, y - 1, "#e8efff"); seg(x, y - 1, x + 2, y + 1, "#e8efff");
    }
    steam(29, 25, 17, f, 0);
    steam(58, 22, 11, f, 2);
    twinkle(f, 4, 22, 28);
    twinkle(f, 20, 40, 29);
    twinkle(f, 34, 52, 31);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tendon_bowl_16bit;
},
function(){
const chirashi_sushi_16bit = (() => {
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
  const SHU = ["#6e0c18", "#9c1422", "#cc2628", "#ee4c38", "#ff8260"];
  const GOLD = ["#8a5a10", "#c89022", "#f4c440", "#ffee9a"];
  function shrimp(x, y, fl) {
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = 3.4 - k * 0.62, cx = x + Math.cos(a) * 4 * fl, cy = y - Math.sin(a) * 3;
        ell(cx, cy, 2.8 - k * 0.2, 2.6 - k * 0.2, ["#e0604c", "#ff8c78", "#ffb4a4", "#ffe0d6"]);
        px(cx, cy, k % 2 ? "#ffffff" : "#f0705c");
      }
      poly([[x + 3 * fl, y + 1], [x + 8 * fl, y + 1], [x + 6 * fl, y + 5]], ["#c4261e", "#ee4a2c"]);
    }, "#7a2420");
  }
  function pod(x, y, dx, dy) {
    part(() => {
      cap(x, y, x + dx, y + dy, 2.2, 1.4, ["#1e6a2c", "#35983a", "#60c04c", "#a8e870"]);
      seg(x + 1, y, x + dx - 1, y + dy, "#c8f48c");
    }, "#12421c");
  }
  function renkon(x, y) {
    part(() => {
      for (let k = 0; k < 6; k++) ell(x + Math.cos(k * Math.PI / 3) * 3.2, y + Math.sin(k * Math.PI / 3) * 2.4, 2.4, 2, ["#d8c4a0", "#f0e2c4", "#fff8e6"]);
      ell(x, y, 3.4, 2.6, "#fff8e6");
      for (let k = 0; k < 5; k++) px(x + Math.round(Math.cos(k * 1.26) * 2.6), y + Math.round(Math.sin(k * 1.26) * 1.8), "#a88a68");
      px(x, y, "#a88a68");
    }, "#7a6248");
  }
  function scene(f) {
    part(() => {
      area(5, 34, 63, 62, (x, y) => {
        const u = (x - 34) / 28;
        if (Math.abs(u) > 1) return null;
        const s = Math.sqrt(1 - u * u);
        if (y < 34 || y > 46 + 14 * s) return null;
        return tone(SHU, Math.floor((0.72 - u * 0.55) * 4.4));
      });
    });
    for (const [dy, c] of [[50, GOLD], [57, GOLD]]) {
      for (let x = 7; x <= 61; x++) {
        const s = Math.sqrt(Math.max(0, 1 - ((x - 34) / 28) ** 2));
        const y = Math.round(dy - 12 + 13 * s), k = Math.floor((0.75 - (x - 34) / 28 * 0.6) * 3.4);
        px(x, y, tone(c, k)); px(x, y + 1, tone(c, k - 1)); px(x, y + 2, "#4a0810");
      }
    }
    part(() => { ell(34, 34, 28, 15, SHU); ell(34, 34, 25, 12.5, "#4a0810"); });
    part(() => {
      ell(34, 35, 24, 11.5, ["#cabfa8", "#e8e0cc", "#fbf6e8", "#fffdf6"]);
      for (let i = 0; i < 40; i++) px(13 + (i * 19) % 43, 27 + (i * 7) % 16, i % 3 ? "#ffffff" : "#d8ccb0");
    });
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 46);
      const x = Math.round(34 + Math.cos(a) * r * 21), y = Math.round(34 + Math.sin(a) * r * 9.5);
      const d = [[3, 0], [3, 2], [3, -2], [1, 2], [2, -2]][i % 5];
      seg(x - 1, y + 1, x - 1 + d[0], y + 1 + d[1], "#c8860c");
      seg(x - 1, y, x - 1 + d[0], y + d[1], i % 3 ? "#ffd92e" : "#fff080");
    }
    renkon(34, 26);
    shrimp(21, 31, 1);
    shrimp(47, 33, -1);
    renkon(34, 41);
    pod(16, 40, 9, -4);
    pod(41, 27, 10, 2);
    pod(42, 42, 9, -3);
    for (const [x, y] of [[27, 33], [40, 36], [52, 39], [28, 44]]) {
      part(() => ell(x, y, 1.5, 1.3, ["#c8320c", "#ff6a1c", "#ffb04c"]), "#7a2408");
    }
    [[21, 29], [34, 24], [49, 30], [47, 41], [34, 40], [19, 39]].forEach((p, i) => twinkle(f, i * 8, p[0], p[1]));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return chirashi_sushi_16bit;
},
function(){
const hiyashi_chuka_16bit = (() => {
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
  const BLUE = ["#123a84", "#1f5cc0", "#3a86e8", "#80bcff"];
  const NOOD = ["#b87c10", "#e0a820", "#ffd23c", "#ffe878", "#fff6b4"];
  function strips(a, cols, dark) {
    part(() => {
      for (let k = -1; k <= 1; k++) {
        const b = a + k * 0.23;
        cap(34 + Math.cos(b) * 6, 36 + Math.sin(b) * 3.6, 34 + Math.cos(b) * 21, 36 + Math.sin(b) * 12, 1.4, 1.7, cols);
        seg(34 + Math.cos(b) * 8, 36 + Math.sin(b) * 4.6, 34 + Math.cos(b) * 19, 36 + Math.sin(b) * 11, k ? cols[2] : cols[3]);
      }
    }, dark);
  }
  function scene(f) {
    part(() => { ell(34, 43, 29, 17, BLUE); rect(22, 57, 25, 4, "#1f5cc0"); });
    part(() => ell(34, 42, 25, 14, ["#b8c4dc", "#dce4f4", "#f4f8ff", "#ffffff"]));
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      px(34 + Math.cos(a) * 27, 43 + Math.sin(a) * 15.4, "#e4f0ff");
    }
    part(() => {
      ell(34, 40, 22, 12.5, NOOD);
      for (let i = 0; i < 17; i++) {
        const y = 30 + (i * 7) % 20, x = 15 + (i * 11) % 30;
        path([[x, y], [x + 3, y - 1], [x + 6, y + 1], [x + 9, y]], i % 2 ? "#fff3a0" : "#d09414");
      }
    }, "#7a5008");
    strips(-2.45, ["#1c6a24", "#3c9c30", "#7ccc48", "#d4f49c"], "#0e3c14");
    strips(-0.7, ["#c87c08", "#f0ac10", "#ffd428", "#fff298"], "#8a5008");
    strips(0.35, ["#c4485c", "#e8707c", "#ff9ea0", "#ffd4d0"], "#8a2c3c");
    strips(1.55, ["#1c6a24", "#3c9c30", "#7ccc48", "#d4f49c"], "#0e3c14");
    strips(2.75, ["#c87c08", "#f0ac10", "#ffd428", "#fff298"], "#8a5008");
    strips(-1.55, ["#c4485c", "#e8707c", "#ff9ea0", "#ffd4d0"], "#8a2c3c");
    part(() => {
      ell(34, 29, 8, 7.5, ["#8a0c14", "#c41c1c", "#ea3424", "#ff6844", "#ff9c74"]);
      rect(30, 25, 3, 2, "#ffd8c8"); px(30, 27, "#ffd8c8");
    }, "#4c060c");
    part(() => {
      poly([[34, 23], [29, 19], [33, 21], [34, 18], [36, 21], [40, 20], [36, 23]], ["#2c7a24", "#54ac34"]);
    }, "#0e3c14");
    const slide = (x, y, at, len) => {
      const t = (f - at + 48) % 48;
      if (t >= 20) return;
      const d = Math.floor(t * len / 20);
      glint(x, y + d, "#ffffff"); glint(x, y + d + 1, "#bfe6ff"); glint(x - 1, y + d + 1, "#7cc4f4");
    };
    slide(39, 26, 0, 8);
    slide(20, 30, 16, 7);
    slide(49, 33, 30, 8);
    twinkle(f, 8, 31, 26);
    twinkle(f, 34, 54, 44, "#aee0ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hiyashi_chuka_16bit;
},
function(){
const tantanmen_bowl_16bit = (() => {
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
  const BK = ["#120a14", "#241826", "#3c2c40", "#64506a"];
  const SOUP = ["#8c1c08", "#b83008", "#da4a0c", "#f06c14", "#ff9428"];
  function choy(x, y, a) {
    part(() => {
      const ex = x + Math.cos(a) * 11, ey = y + Math.sin(a) * 11;
      cap(x, y, (x + ex) / 2, (y + ey) / 2, 2.6, 2.2, ["#8cc478", "#c8ecb0", "#f0ffe4"]);
      ell(ex, ey, 7, 4.8, ["#0f5424", "#1c7c30", "#34a83c", "#64cc4c", "#a4ec6c"], a);
      seg((x + ex) / 2, (y + ey) / 2, ex + Math.cos(a) * 4, ey + Math.sin(a) * 4, "#c4f29c");
    }, "#0a3416");
  }
  function scene(f) {
    part(() => {
      area(5, 33, 63, 62, (x, y) => {
        const u = (x - 34) / 28.5, v = (y - 33) / 25;
        if (y < 33 || u * u + v * v > 1) return null;
        return tone(BK, Math.floor((0.62 - u * 0.7 - v * 0.2) * 4));
      });
      rect(23, 56, 23, 6, "#241826"); rect(23, 56, 8, 3, "#3c2c40");
    });
    seg(12, 48, 17, 53, "#8c7498"); px(19, 54, "#8c7498");
    for (let x = 9; x <= 59; x += 1) {
      const s = Math.sqrt(1 - ((x - 34) / 28) ** 2), y = Math.round(33 + 18 * s);
      px(x, y, "#c42c24"); if ((x + 1) % 6 < 3) px(x, y + 1, "#c42c24");
    }
    part(() => { ell(34, 33, 28.5, 13, BK); ell(34, 33, 26, 10.8, ["#6e0c14", "#a41c20", "#d03428"]); });
    part(() => ell(34, 34, 23.5, 9, SOUP), "#5c0c08");
    for (let i = 0; i < 4; i++) {
      path([[13 + i, 34 + i * 2], [18 + i * 2, 36 + i * 2], [23 + i * 2, 35 + i * 2], [28 + i * 3, 38 + i]], i % 2 ? "#ffcc38" : "#ffe678");
      path([[40 + i, 40 - i], [46 + i, 39 - i], [51 + i, 36 - i]], i % 2 ? "#ffcc38" : "#ffe678");
    }
    choy(22, 32, -2.55);
    choy(25, 31, -1.9);
    part(() => {
      const MEAT = ["#4a1e0c", "#6e3012", "#96481c", "#bc6a28", "#e09448"];
      ell(37, 33, 10, 6, MEAT);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 16);
        ell(37 + Math.cos(a) * r * 10, 32 + Math.sin(a) * r * 5, 2.2, 1.9, MEAT);
      }
    }, "#32120a");
    for (const [x, y] of [[35, 28], [41, 31], [33, 34], [44, 34]]) rect(x, y, 2, 1, "#58b83c");
    [[18, 36], [27, 40], [47, 39], [53, 32], [39, 41], [50, 27]].forEach((p, i) => {
      const on = (f + i * 8) % 24;
      ell(p[0], p[1], 1.4, 1.2, "#ff5010"); px(p[0], p[1], "#ffc040");
      if (on < 6) star(p[0], p[1] - 1, on < 2 || on > 3 ? 0 : 1);
    });
    steam(18, 24, 14, f, 0);
    steam(37, 24, 19, f, 1);
    steam(51, 25, 15, f, 3);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tantanmen_bowl_16bit;
},
function(){
const ebi_fry_plate_16bit = (() => {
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
  const FRY = ["#8c4a0c", "#bc7012", "#e49a1e", "#fcc23c", "#ffe47c"];
  function fry(x0, y0, x1, y1) {
    part(() => {
      poly([[x1, y1 + 2], [x1 - 2, y1 - 10], [x1 + 2, y1 - 6], [x1 + 3, y1 - 2]], ["#981818", "#d42c1c", "#ff5c34"]);
      poly([[x1 + 1, y1 + 2], [x1 + 9, y1 - 7], [x1 + 8, y1 - 1], [x1 + 4, y1 + 3]], ["#981818", "#d42c1c", "#ff5c34"]);
      seg(x1, y1 - 7, x1 + 1, y1 - 2, "#ffa074"); seg(x1 + 7, y1 - 5, x1 + 4, y1, "#ffa074");
    }, "#5c0c0c");
    part(() => {
      cap(x0, y0, x1, y1, 6.2, 4.4, FRY);
      for (let k = 0; k <= 7; k++) {
        const t = k / 7.5, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        ell(x - 3 + (k % 2), y - 3, 1.8, 1.6, FRY);
        ell(x + 3 - (k % 2), y + 3, 1.9, 1.7, ["#8c4a0c", "#bc7012", "#e49a1e"]);
        px(x, y, "#fff0a8"); px(x + 2, y, "#a85c10"); px(x - 1, y + 2, "#c87814"); px(x - 2, y - 1, "#ffe47c");
      }
    }, "#5c2a06");
  }
  function scene(f) {
    part(() => ell(34, 46, 29.5, 16, ["#8c98b8", "#b4c0dc", "#dce6f8", "#f8fbff"]));
    part(() => ell(34, 45, 25, 12.5, ["#c4d0e8", "#e4ecfa", "#f6f9ff", "#ffffff"]), "#a0acc8");
    part(() => {
      ell(20, 36, 12, 9, ["#5c9c34", "#88c44c", "#b8e470", "#e4fcac"]);
      for (let i = 0; i < 30; i++) {
        const x = 10 + (i * 7) % 21, y = 29 + (i * 5) % 15;
        path([[x, y + 2], [x + 1, y], [x + 3, y - 1]], ["#f4ffd0", "#4c8c2c", "#a4d864"][i % 3]);
      }
    }, "#2c5c1c");
    fry(20, 49, 40, 30);
    fry(32, 55, 52, 37);
    part(() => {
      ell(17, 50, 8, 5, ["#c8b880", "#ecdcaa", "#fff6d8", "#fffff4"]);
      ell(18, 46, 5, 3.6, ["#ecdcaa", "#fff6d8", "#fffff4"]);
      for (const [x, y] of [[14, 49], [19, 47], [21, 51], [16, 53], [18, 44]]) px(x, y, "#5ca434");
      px(13, 51, "#e8a828"); px(22, 49, "#e8a828");
    }, "#8c6c34");
    const t = (f % 24) / 24;
    if (t < 0.75) {
      const u = t / 0.75;
      star(19 + u * 21, 46 - u * 19, u > 0.15 && u < 0.85 ? 2 : 1);
      star(31 + u * 21, 52 - u * 18, u > 0.3 && u < 0.7 ? 1 : 0);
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
return ebi_fry_plate_16bit;
},
function(){
const roll_cabbage_16bit = (() => {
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
  const PLATE = ["#9ca4c4", "#c4ccE4", "#e8eefc", "#ffffff"];
  const TOM = ["#780c10", "#a81814", "#d02c1c", "#ec4c28", "#ff7844"];
  const CAB = ["#4c7c2c", "#70a43c", "#9cca58", "#c8e880", "#ecfcb4"];
  function roll(x, y, a) {
    const dx = Math.cos(a) * 6, dy = Math.sin(a) * 6;
    part(() => {
      cap(x - dx, y - dy, x + dx, y + dy, 7.4, 7.4, CAB);
      path([[x - dx - 4, y - dy], [x - 3, y - 2], [x + 2, y - 3], [x + dx + 3, y + dy - 2]], "#e8fcb0");
      path([[x - 3, y - 2], [x - 1, y - 6]], "#e8fcb0");
      path([[x + 2, y - 3], [x + 5, y + 1], [x + 5, y + 4]], "#e8fcb0");
      path([[x - 3, y - 2], [x - 5, y + 3]], "#8cbc4c");
      path([[x - dx - 2, y - dy + 5], [x - 1, y + 3], [x + 2, y + 7]], "#5c8c30");
    }, "#24421a");
    part(() => {
      cap(x, y - 5, x + 3, y - 15, 0.8, 0.8, "#e8c078");
      ell(x + 3, y - 15, 1.4, 1.4, "#fff0b4");
    }, "#6c4418");
  }
  function scene(f) {
    part(() => {
      area(5, 36, 63, 61, (x, y) => {
        const u = (x - 34) / 29, v = (y - 37) / 23;
        if (y < 37 || u * u + v * v > 1) return null;
        return tone(PLATE, Math.floor((0.75 - u * 0.6 - v * 0.3) * 4));
      });
      rect(22, 58, 25, 4, "#c4cce4");
    });
    for (let x = 10; x <= 58; x++) px(x, Math.round(37 + 17.5 * Math.sqrt(1 - ((x - 34) / 28) ** 2)), "#3c68c4");
    part(() => ell(34, 37, 29, 14, PLATE));
    part(() => ell(34, 38, 24.5, 10.5, TOM), "#5c0808");
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 0.7);
    off(0, bob, () => roll(24, 34, -0.3));
    off(0, -bob, () => roll(43, 36, 0.28));
    part(() => {
      area(10, 41, 58, 49, (x, y) => {
        const u = (x - 34) / 24.5, v = (y - 38) / 10.5;
        return u * u + v * v <= 1 && y >= 42 + Math.round(Math.sin(x * 0.45 + f * Math.PI / 12)) ? tone(TOM, y < 44 ? 3 : 2) : null;
      });
    }, "#ff9c6c");
    [[13, 39, 0], [34, 44, 7], [55, 38, 13], [22, 45, 18], [47, 45, 3], [33, 30, 10]].forEach(([x, y, p]) => {
      const t = (f + p) % 24;
      if (t < 6) { ell(x, y, 1.6, 1.4, "#ff8450"); px(x - 1, y - 1, "#ffd0a8"); }
      else if (t < 10) { ell(x, y - 1, 2.4, 2.2, "#ff8450"); ell(x, y - 1, 1.2, 1, "#e43c20"); px(x - 1, y - 2, "#ffe8cc"); }
      else if (t < 12) { glint(x - 3, y - 2, "#ff9c6c"); glint(x + 3, y - 2, "#ff9c6c"); glint(x, y - 4, "#ff9c6c"); }
    });
    for (const [x, y] of [[15, 42], [50, 43], [33, 40], [53, 34]]) rect(x, y, 2, 1, "#3c8c2c");
    steam(15, 26, 13, f, 0);
    steam(35, 22, 16, f, 2);
    steam(55, 27, 13, f, 1);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return roll_cabbage_16bit;
},
function(){
const zunda_mochi_16bit = (() => {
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
  const DISH = ["#140c18", "#281c2c", "#44324a", "#6c5474"];
  const ZUN = ["#4c8c14", "#74b01c", "#9cd028", "#c4ea44", "#e8fc7c"];
  function mochi(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const sq = t < 12 ? [2, 3, 0, -4, -6, -6, -4, 0, 2, 1, -1, 0][t] : 0;
    const w = 11 + (sq > 0 ? sq : sq < -3 ? -1 : 0), h = 10 - Math.max(0, sq) + (sq < 0 ? 1 : 0);
    const lift = sq < 0 ? -sq : 0, cy = y - h + 1 - lift;
    part(() => ell(x, cy, w, h, ["#c4bcd0", "#e4deea", "#f8f4fa", "#ffffff"]), "#6c5c80");
    part(() => {
      area(x - w, cy - h - 2, x + w, cy + 6, (i, j) => {
        const u = (i - x) / (w + 0.5), v = (j - cy + 1) / (h + 0.5);
        const drip = Math.sin((i - x) * 0.75) * 2.2 + (Math.abs(i - x - 4) < 2 ? 3 : 0) + (Math.abs(i - x + 6) < 1.5 ? 2 : 0);
        if (u * u + v * v > 1 || j > cy - 2 + drip) return null;
        return tone(ZUN, Math.floor((0.62 - u * 0.4 - v * 0.48) * 4.2));
      });
    }, "#2c5408");
    for (const [a, b] of [[-5, -6], [1, -8], [5, -4], [-1, -3], [-7, -2], [3, -5]]) {
      rect(x + a, cy + b, 2, 1, "#e8fc7c"); px(x + a + 1, cy + b + 1, "#5c981c");
    }
    if (t >= 12 && t < 20) star(x - 4, cy - 6, [0, 1, 2, 2, 2, 1, 1, 0][t - 12]);
  }
  function scene(f) {
    part(() => ell(34, 48, 29.5, 13.5, DISH));
    part(() => ell(34, 47, 25, 10, ["#1a101e", "#281c2c", "#3a2a40"]), "#7c6484");
    seg(10, 46, 16, 41, "#9c84a4"); px(18, 40, "#9c84a4");
    mochi(34, 41, f, 8);
    mochi(20, 53, f, 0);
    mochi(47, 53, f, 16);
    for (const [x, y] of [[34, 52], [32, 55], [12, 50], [57, 47]]) { rect(x, y, 2, 1, "#9cd028"); px(x, y - 1, "#e8fc7c"); }
    twinkle(f, 26, 36, 25);
    twinkle(f, 38, 24, 36);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return zunda_mochi_16bit;
},
function(){
const ningyoyaki_16bit = (() => {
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
  const BAKE = ["#6c300c", "#9c4c10", "#c87018", "#e89828", "#fcc050"];
  const LINE = "#5c2808", HI = "#ffdc80";
  function scene(f) {
    part(() => { poly([[10, 49], [58, 49], [62, 58], [6, 58]], ["#8c5c30", "#b88448", "#d8a864"]); rect(6, 59, 57, 3, "#7c4c28"); });
    seg(12, 52, 56, 52, "#a87438"); seg(10, 56, 58, 56, "#a87438");
    const hop = at => { const t = (f - at + 48) % 48; return t < 10 ? [1, -2, -5, -7, -7, -6, -4, -1, 1, 0][t] : 0; };
    const shadow = (x, w) => { ell(x, 53, w, 1.6, "#94642e"); };
    shadow(15, 9); shadow(34, 8); shadow(53, 9);
    off(0, hop(0), () => {
      part(() => {
        poly([[7, 40], [12, 43], [11, 50], [8, 46]], BAKE);
        ell(15, 45, 9, 7.5, BAKE);
        ell(19, 36, 5.5, 5.5, BAKE);
        poly([[23, 34], [27, 37], [23, 39]], ["#c87018", "#e89828"]);
      }, LINE);
      path([[9, 43], [12, 47], [17, 49], [21, 46], [18, 42], [12, 42], [9, 43]], LINE);
      path([[11, 45], [16, 46], [19, 44]], HI);
      rect(19, 34, 2, 2, LINE); px(19, 34, HI);
      path([[15, 36], [17, 32], [20, 31]], HI);
      path([[14, 41], [16, 40]], LINE);
    });
    off(0, hop(8), () => {
      part(() => {
        ell(34, 41, 8.5, 10, BAKE);
        rect(29, 27, 11, 4, "#9c4c10"); rect(29, 27, 11, 1, "#e89828");
        rect(29, 50, 11, 3, "#9c4c10"); rect(29, 50, 11, 1, "#c87018");
        path([[32, 26], [34, 23], [36, 26]], "#c87018");
      }, LINE);
      for (const y of [34, 38, 42, 46]) {
        const w = Math.round(8 * Math.sqrt(1 - ((y - 41) / 10.5) ** 2));
        seg(34 - w, y, 34 + w, y, "#8c400c");
        seg(34 - w + 1, y + 1, 31, y + 1, HI);
      }
    });
    off(0, hop(16), () => {
      part(() => {
        rect(46, 45, 15, 8, "#c87018"); rect(46, 45, 4, 8, "#e89828"); rect(58, 45, 3, 8, "#9c4c10");
        for (let k = 0; k < 4; k++) {
          const y = 42 - k * 5, w = 9 - k;
          rect(53 - w + 4, y, (w - 4) * 2 + 1, 5, "#c87018");
          poly([[53 - w, y + 3], [53 - w + 3, y], [53 + w - 3, y], [53 + w + 1, y + 3]], ["#9c4c10", "#c87018", "#e89828", "#fcc050"]);
          seg(53 - w, y + 3, 53 + w, y + 3, "#7c380c");
        }
        rect(52, 21, 3, 7, "#c87018"); rect(52, 21, 1, 7, "#fcc050"); rect(50, 24, 7, 1, "#e89828");
      }, LINE);
      rect(51, 48, 4, 5, LINE); rect(52, 47, 2, 1, LINE);
      rect(47, 47, 2, 3, "#8c400c"); rect(58, 47, 2, 3, "#8c400c");
    });
    steam(17, 26, 14, f, 0);
    steam(34, 18, 12, f, 1);
    steam(60, 24, 12, f, 2);
    steam(43, 27, 12, f, 3);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ningyoyaki_16bit;
},
function(){
const kohakuto_candy_16bit = (() => {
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
  const GEMS = {
    b: ["#1c4ca8", "#3c84e0", "#70bcfc", "#b8e8ff", "#eafaff"],
    v: ["#4c2490", "#7c48c8", "#ac7cec", "#d8b8ff", "#f4e8ff"],
    p: ["#b4386c", "#e86c98", "#ff9cbc", "#ffd0e0", "#fff0f6"],
    m: ["#14848c", "#30b4b0", "#6cdccc", "#b4f8e4", "#e8fff8"]
  };
  function gem(x, y, w, h, r, skew) {
    const A = [x - w * 0.45 + skew, y - h], B = [x + w * 0.5 + skew, y - h * 0.85], C = [x + w, y - h * 0.15];
    const D = [x + w * 0.55, y + h * 0.75], E = [x - w * 0.6, y + h * 0.7], F = [x - w, y - h * 0.2];
    const a = [x - w * 0.35, y - h * 0.45], b = [x + w * 0.35, y - h * 0.4], c = [x + w * 0.3, y + h * 0.2], d = [x - w * 0.4, y + h * 0.2];
    part(() => {
      poly([A, B, C, D, E, F], r[2]);
      poly([A, B, b, a], r[3]);
      poly([F, A, a, d], r[3]);
      poly([B, C, c, b], r[1]);
      poly([C, D, c], r[1]);
      poly([E, d, c, D], r[0]);
      poly([F, d, E], r[1]);
      poly([a, b, c, d], r[2]);
      seg(a[0], a[1], b[0], b[1], r[4]); seg(a[0], a[1], d[0], d[1], r[4]);
      seg(c[0], c[1], D[0], D[1] - 1, r[3]);
      rect(x - w * 0.3, y - h * 0.3, 2, 2, r[4]);
    }, r[0]);
  }
  function scene(f) {
    part(() => ell(34, 49, 29.5, 12, ["#7c6890", "#a890b4", "#d4c4dc", "#f4ecf8"]));
    part(() => ell(34, 48, 25, 9, ["#c4b0d0", "#dcd0e4", "#ece4f2", "#fcf8ff"]), "#9c84ac");
    gem(21, 37, 10, 9, GEMS.v, 1);
    gem(46, 36, 10, 10, GEMS.m, -1);
    gem(34, 24, 9, 10, GEMS.b, 1);
    gem(15, 49, 8, 7, GEMS.p, 0);
    gem(52, 48, 9, 8, GEMS.b, -1);
    gem(33, 43, 11, 9, GEMS.p, 1);
    gem(25, 53, 7, 5, GEMS.m, 0);
    gem(43, 53, 7, 6, GEMS.v, 1);
    [[30, 15], [14, 30], [23, 41], [40, 34], [53, 27], [58, 43], [41, 49], [12, 45]].forEach((p, i) => twinkle(f, i * 6, p[0], p[1], i % 2 ? "#ffe66d" : "#aef0ff"));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kohakuto_candy_16bit;
}
]);
