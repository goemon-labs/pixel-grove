window.pixelBatch("5161-16bit",[
function(){
const curling_broom_16bit = (() => {
  const S = 76, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const POLE = ["#8a1c2c", "#c8303c", "#f05a4c", "#ff9c80"];
  const HEAD = ["#1c3a70", "#2c5cac", "#4a88dc", "#8cc0f8"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const s = Math.sin(ph * 4);
    const hx = 30 + Math.round(s * 7);
    const dir = Math.cos(ph * 4) > 0 ? 1 : -1;
    // 氷面
    part(() => {
      ell(34, 55, 31, 10, (x, y, nx, ny) => ny > 0.55 ? "#7aaede" : nx + ny * 2 < -0.6 ? "#e8fbff" : "#bfe6fa");
    });
    for (const [x, y, l] of [[9, 55, 7], [46, 60, 9], [22, 61, 6], [52, 50, 7], [14, 50, 5]]) line(x, y, x + l, y, "#ffffff");
    line(hx - 14, 57, hx + 14, 57, "#8cc4ea"); line(hx - 10, 59, hx + 10, 59, "#8cc4ea");
    // ブラシ頭
    part(() => {
      poly([hx - 13, 45, hx + 11, 45, hx + 14, 49, hx - 16, 49], HEAD[3]);
      rect(hx - 16, 50, 31, 3, (i) => i < 3 ? HEAD[2] : i > 26 ? HEAD[0] : HEAD[1]);
    });
    part(() => {
      for (let i = 0; i < 30; i++) {
        const x = hx - 15 + i, bend = -dir * (i % 2 ? 1 : 2);
        line(x, 53, x + bend, 55 + (i % 3 === 0 ? 0 : 1), i % 3 === 0 ? "#c89440" : i % 3 === 1 ? "#f0c46c" : "#ffe4a4");
      }
    });
    // 長い柄
    const tx = 56 + Math.round(s * 3), ty = 6;
    part(() => seg(hx + 1, 44, tx, ty, 2.2, POLE));
    part(() => ell(hx + 1, 45, 4, 2.8, ["#4a5270", "#8a94b4", "#d0d8ec"]));
    const at = (u) => [hx + 1 + (tx - hx - 1) * u, 44 + (ty - 44) * u];
    for (const u of [0.6, 0.94]) {
      const a = at(u - 0.07), b = at(u + 0.07);
      part(() => seg(a[0], a[1], b[0], b[1], 2.8, ["#1c1830", "#3a3454", "#6a6488"]));
    }
    // 霜の粉
    for (let i = 0; i < 22; i++) {
      const t = ((f * 3 + i * 7) % 27) / 27;
      const side = i % 2 ? 1 : -1;
      const x = hx + side * (11 + t * (6 + i % 5));
      const y = 54 - Math.sin(t * Math.PI) * (4 + i % 7 * 1.4);
      const c = i % 3 ? "#ffffff" : "#9cd4f8";
      fx(x, y, c);
      if (t < 0.5) { fx(x + 1, y, c); fx(x, y + 1, "#7ab8ec"); fx(x + 1, y + 1, c); }
    }
    const t = f % 18;
    if (t < 9) spark(12, 44, t < 3 || t > 5 ? 2 : 3, "#8cd0ff");
    else spark(58, 40, t < 12 || t > 14 ? 2 : 3, "#8cd0ff");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curling_broom_16bit;
},
function(){
const rose_quartz_16bit = (() => {
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 2; y += 2;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const Q = ["#9c4c74", "#c46c94", "#e58cae", "#f7afc6", "#ffd0dc", "#fff0f4"];
  const ROCK = ["#3c3048", "#594a66", "#7c6c88", "#a294a8"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const glow = (Math.sin(ph * 2) + 1) / 2;
    // 結晶1本: 根元から先端へ向かう角柱
    const crystal = (bx, by, tx, ty, w) => {
      part(() => {
        const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        const P = (u, v) => [bx + ux * u + nx * v, by + uy * u + ny * v];
        const sh = len - w * 0.9;
        const face = (a, b, c, d, col) => poly([...a, ...b, ...c, ...d], col);
        face(P(0, -w), P(sh, -w), P(sh + 2, -w * 0.3), P(0, -w * 0.3), Q[4]);
        face(P(0, -w * 0.3), P(sh + 2, -w * 0.3), P(sh + 1, w * 0.45), P(0, w * 0.45), Q[3]);
        face(P(0, w * 0.45), P(sh + 1, w * 0.45), P(sh - 1, w), P(0, w), Q[1]);
        poly([...P(sh, -w), ...P(len, 0), ...P(sh + 2, -w * 0.3)], Q[5]);
        poly([...P(sh + 2, -w * 0.3), ...P(len, 0), ...P(sh + 1, w * 0.45)], Q[4]);
        poly([...P(sh + 1, w * 0.45), ...P(len, 0), ...P(sh - 1, w)], Q[2]);
        const a = P(2, -w * 0.3), b = P(sh, -w * 0.3), c = P(3, w * 0.45), d = P(sh - 1, w * 0.45);
        line(a[0], a[1], b[0], b[1], Q[5]);
        line(c[0], c[1], d[0], d[1], Q[2]);
        const e = P(sh * 0.2, 0), h = P(sh * (0.45 + 0.35 * glow), w * 0.1);
        line(e[0], e[1], h[0], h[1], glow > 0.5 ? "#ffffff" : Q[5]);
        const i = P(sh * 0.15, w * 0.7), j = P(sh * 0.6, w * 0.7);
        line(i[0], i[1], j[0], j[1], Q[2]);
      });
    };
    crystal(27, 50, 10, 21, 6);
    crystal(42, 50, 58, 17, 6.5);
    crystal(34, 50, 33, 4, 10);
    crystal(46, 54, 62, 39, 5);
    crystal(24, 54, 6, 41, 5);
    crystal(30, 56, 22, 34, 5.5);
    crystal(40, 56, 46, 30, 5);
    // 母岩
    part(() => {
      poly([9, 55, 17, 50, 26, 55, 34, 51, 43, 56, 52, 50, 61, 55, 58, 62, 40, 65, 20, 64, 12, 61], (x, y) => y < 56 ? ROCK[3] : (x + y * 2) % 13 < 3 ? ROCK[0] : x < 30 ? ROCK[2] : ROCK[1]);
    });
    for (const [x, y] of [[17, 54], [33, 58], [50, 55], [43, 61], [24, 60]]) { px(x, y, Q[2]); px(x + 1, y, Q[3]); px(x, y + 1, Q[1]); }
    // 移り動くきらめき
    const spots = [[31, 15], [53, 28], [14, 29], [44, 40], [25, 43], [58, 43]];
    const k = (f / 8) | 0, t = f % 8;
    const r = [1, 2, 3, 4, 4, 3, 2, 1][t];
    spark(spots[k][0], spots[k][1], r, "#ffe6a0");
    if (r > 2) { const [x, y] = spots[k]; fx(x - 1, y - 1, "#ffffff"); fx(x + 1, y - 1, "#ffffff"); fx(x - 1, y + 1, "#ffffff"); fx(x + 1, y + 1, "#ffffff"); }
    const o = spots[(k + 3) % 6];
    spark(o[0] + 3, o[1] - 2, t < 4 ? 1 : 0, "#ffffff");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rose_quartz_16bit;
},
function(){
const rebar_bundle_16bit = (() => {
  const S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const BAR = ["#4a1c16", "#763020", "#a04a2a", "#c66c3c", "#eaa06a"];
  const WIRE = ["#4a5068", "#8c96b0", "#dce4f4"];
  function scene(f) {
    // 左手前の断面から右奥へ伸びる棒
    const ends = [[13, 49], [24, 51], [35, 53], [18.5, 40], [29.5, 42], [24, 31]];
    const DX = 30, DY = -15;
    const order = [3, 5, 4, 0, 1, 2];
    const lit = (f >= 12 && f < 36) ? ((f - 12) / 4) | 0 : -1;
    const push = f === 9 ? 2 : f === 10 ? 3 : f === 11 ? 1 : 0;
    const draw = (i) => {
      const [ex, ey] = ends[i];
      const sx = i === 5 ? push : 0, sy = i === 5 ? -push * 0.5 : 0;
      const x0 = ex + sx, y0 = ey + sy;
      part(() => seg(x0, y0, x0 + DX, y0 + DY, 5, BAR));
      for (let u = 0.2; u < 0.95; u += 0.12) {
        const x = x0 + DX * u, y = y0 + DY * u;
        line(x - 1, y - 4, x + 2, y + 2, BAR[0]);
        line(x, y - 4, x + 3, y + 2, BAR[3]);
      }
      part(() => ell(x0, y0, 5, 5.2, BAR.slice(1)));
      const on = lit === order.indexOf(i);
      ell(x0, y0, 3.4, 3.6, on ? "#ffe27a" : "#8c96ac");
      ell(x0 - 0.5, y0 - 0.5, 2, 2.2, on ? "#ffffff" : "#c8d0e2");
      px(x0 + 1, y0 + 1, on ? "#ffb02e" : "#59627c");
      if (on) spark(x0 - 2, y0 - 3, 3, "#ffd54a");
    };
    [2, 1, 0, 4, 3, 5].forEach(draw);
    // 針金の結束
    for (const u of [0.34, 0.74]) {
      const at = (i) => [ends[i][0] + DX * u, ends[i][1] + DY * u];
      const a = at(0), t = at(5), c = at(2);
      part(() => {
        line(a[0] - 3, a[1] - 5, t[0] - 2, t[1] - 6, WIRE[2]);
        line(a[0] - 2, a[1] - 5, t[0] - 1, t[1] - 6, WIRE[1]);
        line(t[0] - 1, t[1] - 6, t[0] + 3, t[1] - 5, WIRE[2]);
        line(t[0] + 3, t[1] - 5, c[0] + 4, c[1] - 3, WIRE[1]);
        line(t[0] + 2, t[1] - 5, c[0] + 3, c[1] - 3, WIRE[2]);
        line(a[0] - 3, a[1] - 5, a[0] - 1, a[1] + 5, WIRE[1]);
      });
      part(() => { line(t[0], t[1] - 7, t[0] - 2, t[1] - 10, WIRE[2]); line(t[0] + 1, t[1] - 7, t[0] + 4, t[1] - 9, WIRE[1]); });
    }
    // こんと当てる棒の先
    let gap = 10;
    if (f < 6) gap = 12;
    else if (f < 9) gap = [9, 5, 1][f - 6];
    else if (f < 16) gap = [2, 3, 4, 6, 8, 9, 10][f - 9];
    else if (f > 40) gap = 10 + Math.min(2, f - 40);
    const hx = ends[5][0] - 3 - gap * 0.7, hy = ends[5][1] - 1 - gap * 0.3;
    part(() => seg(hx - 7, hy - 14, hx - 1, hy - 2, 2.2, ["#5a3418", "#a86e32", "#e8b468"]));
    part(() => seg(hx - 4, hy + 2, hx + 2, hy - 4, 3, WIRE));
    if (f >= 9 && f < 13) {
      const [x, y] = ends[5];
      for (const [a, b, c, d] of [[-8, -3, -12, -4], [-3, -9, -4, -13], [3, -9, 6, -13]]) { line(x + a, y + b, x + c, y + d, "#ffb428"); }
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rebar_bundle_16bit;
},
function(){
const lace_fabric_16bit = (() => {
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 2; y += 2;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const L = ["#8c90b4", "#bcc0da", "#e2e4f2", "#ffffff"];
  const WD = ["#7a4a20", "#a86e32", "#d29a50", "#f0c478"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wave = (y) => Math.sin(y * 0.22 - ph) * Math.min(1, (y - 18) / 20) * 3.5;
    // 流れ出る布
    const edgeL = (y) => 17 - (y - 18) * 0.24 + wave(y);
    const edgeR = (y) => 51 + (y - 18) * 0.22 + wave(y + 5);
    const bottom = (x) => 58 + Math.sin(x * 0.12 - ph) * 2.5 + Math.abs(Math.sin((x + 1) * Math.PI / 8)) * 3.5;
    part(() => {
      shape(2, 18, 66, 66, (x, y) => {
        const a = edgeL(y), b = edgeR(y);
        if (x < a || x > b || y > bottom(x)) return null;
        const u = (x - a) / (b - a);
        const fold = Math.sin(u * 11 + (y - 18) * 0.06 - ph);
        return fold > 0.4 ? L[3] : fold < -0.55 ? L[1] : L[2];
      });
    });
    // 花と葉の透かし
    const HOLE = "#4a3c68", THREAD = "#9498bc";
    const flower = (x, y) => {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.5;
        const cx = x + Math.cos(a) * 3.6, cy = y + Math.sin(a) * 3.6;
        ell(cx, cy, 1.3, 1.3, HOLE);
        px(Math.round(cx) + 1, Math.round(cy) + 1, L[3]);
      }
      ell(x, y, 1, 1, "#e8b84a");
    };
    const leaf = (x, y, d) => {
      for (let i = 0; i < 6; i++) {
        const w = i === 0 || i === 5 ? 1 : 2;
        rect(x + i * d, y - i * 0.7, 1, w, HOLE);
      }
    };
    for (const [bx, by] of [[24, 29], [44, 33], [31, 44], [53, 49], [15, 49]]) {
      const x = Math.round(bx + wave(by + 2) * 0.9), y = Math.round(by + Math.sin(bx * 0.2 - ph));
      flower(x, y);
    }
    for (const [bx, by, d] of [[32, 34, 1], [44, 46, -1], [20, 41, -1], [38, 53, 1], [52, 38, 1], [25, 55, -1]]) {
      leaf(Math.round(bx + wave(by) * 0.9), Math.round(by + Math.sin(bx * 0.2 - ph)), d);
    }
    // 縁の飾り穴
    for (let x = 7; x <= 62; x += 4) {
      const y = 54 + Math.sin(x * 0.12 - ph) * 2.5 + 2;
      const i = Math.round(y) * S + x;
      if (main[i] && main[i] !== K) { px(x, y, HOLE); px(x + 1, y, THREAD); px(x, y - 3, THREAD); px(x + 2, y - 2, THREAD); }
    }
    for (let x = 6; x <= 62; x += 2) { const y = bottom(x) - 2; if (x > edgeL(y) + 1 && x < edgeR(y) - 1) px(x, y, THREAD); }
    // 巻き芯
    part(() => seg(6, 12, 62, 12, 3, WD));
    part(() => {
      shape(12, 4, 56, 21, (x, y) => {
        const u = (y - 4) / 17;
        return u < 0.12 ? L[2] : u < 0.36 ? L[3] : u < 0.66 ? L[2] : u < 0.85 ? L[1] : L[0];
      });
    });
    for (let x = 16; x < 54; x += 6) { line(x, 8, x + 2, 6, THREAD); line(x + 3, 15, x + 5, 13, THREAD); px(x + 1, 11, HOLE); px(x + 4, 10, HOLE); }
    part(() => { ell(12, 12, 3.5, 8.5, (x, y, nx, ny) => nx * nx + ny * ny < 0.25 ? "#a86e32" : ny < -0.2 ? L[3] : L[2]); });
    part(() => ell(56, 12, 3.5, 8.5, L.slice(0, 3)));
    part(() => { ell(6, 12, 3, 5, WD); ell(62, 12, 3, 5, WD); });
    // 縁の光
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % N) / N;
      const y = 22 + t * 36;
      const x = k ? edgeR(y) - 1 : edgeL(y) + 1;
      const s = (f % 8);
      spark(x, y, s < 4 ? 2 : 3, "#ffd86a");
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lace_fabric_16bit;
},
function(){
const chopstick_rest_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const RAB = ["#a8a4c4", "#ccc8e0", "#eeecf8", "#ffffff"];
  const RED = ["#7a1020", "#b81c2c", "#e83c38", "#ff8070"];
  const TRAY = ["#1e3458", "#2c4c7c", "#4470a8", "#76a4d4"];
  function scene(f) {
    const t = f % 24;
    const tw = t < 12 ? 0 : [0, 2, 4, 2, -1, 1, 0, 0, 0, 0, 0, 0][t - 12];
    const bob = t < 14 ? 0 : [-2, -4, -3, -1, 0, -1, 0, 0, 0, 0][t - 14];
    // 陶の台
    part(() => {
      ell(34, 55, 30, 8, TRAY);
    });
    ell(34, 53, 25, 4.5, (x, y, nx, ny) => ny < -0.2 ? TRAY[0] : TRAY[2]);
    for (const [x, y] of [[13, 58], [23, 60], [34, 61], [45, 60], [55, 58]]) { px(x, y, "#dceaff"); px(x - 1, y, TRAY[3]); px(x + 1, y, TRAY[3]); px(x, y - 1, TRAY[3]); }
    // 尾
    part(() => ell(58, 39, 6, 6, RAB));
    // 寝そべる体
    part(() => ell(39, 42, 21, 12, RAB));
    part(() => ell(49, 45, 10, 8.5, RAB));
    part(() => { ell(46, 52, 8, 3, RAB); ell(27, 51.5, 6, 3, RAB); ell(16, 52, 6, 3, RAB); });
    // 耳(奥と手前)
    part(() => { seg(25, 30, 36 + tw * 0.5, 14 - tw, 3.6, RAB.slice(0, 3)); });
    part(() => { seg(19, 29, 22 + tw, 9 + Math.abs(tw) * 0.5, 4.2, RAB); });
    seg(20, 25, 22 + tw * 0.9, 12 + Math.abs(tw) * 0.5, 1.6, "#ffa8b8");
    seg(28, 27, 35 + tw * 0.5, 17 - tw, 1.2, "#ffa8b8");
    // 頭
    part(() => ell(20, 39, 13, 11.5, RAB));
    for (const ex of [14, 24]) {
      if (t >= 6 && t < 9) line(ex - 1, 39, ex + 2, 39, "#8a1c30");
      else { rect(ex, 37, 2, 4, "#a01c34"); px(ex, 37, "#ffffff"); }
    }
    rect(10, 42, 3, 2, "#ff9cae"); rect(27, 42, 3, 2, "#ff9cae");
    px(18, 43, "#e0607c"); px(19, 43, "#e0607c"); px(20, 43, "#e0607c"); px(19, 44, "#e0607c");
    px(19, 45, "#8a6c8c"); px(18, 46, "#8a6c8c"); px(17, 46, "#8a6c8c"); px(20, 46, "#8a6c8c"); px(21, 46, "#8a6c8c");
    // 一膳の箸(背にのせる)
    const chop = (ox, oy) => {
      part(() => {
        seg(30 + ox, 40 + oy + bob, 63 + ox, 22 + oy + bob * 1.6, 1.5, RED);
      });
      line(58 + ox, 24.5 + oy + bob * 1.5, 61 + ox, 22.8 + oy + bob * 1.6, "#ffd54a");
      px(55 + ox, 26 + oy + bob * 1.4, "#ffd54a"); px(56 + ox, 25 + oy + bob * 1.4, "#ffd54a");
    };
    chop(-1, -6);
    chop(2, 0);
    if (t >= 14 && t < 18) { line(62, 30, 65, 32, "#ffb428"); line(56, 36, 58, 39, "#ffb428"); }
    if (t >= 13 && t < 17) { line(8, 15, 11, 18, "#ffb428"); line(12, 9, 13, 13, "#ffb428"); }
    spark(31, 34, t < 3 ? 2 : 0, "#bcd8ff");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chopstick_rest_16bit;
},
function(){
const shampoo_hat_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const YEL = ["#a86a0c", "#d8940c", "#fcc018", "#ffdc44", "#fff49c"];
  const FOAM = ["#a8c4e8", "#d4e6fa", "#ffffff"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const cx = 34, cy = 40;
    const bump = Math.round(Math.sin(ph * 2));
    // 花形のつば
    part(() => {
      shape(2, 22, 66, 62, (x, y) => {
        const dx = (x - cx) / 29, dy = (y - cy) / 16, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
        const edge = 0.9 + 0.1 * Math.abs(Math.sin(a * 4));
        const yy = (y - 3 - cy) / 16;
        if (d <= edge) {
          if (d > edge - 0.14) return dy < -0.3 ? YEL[4] : dx < 0 ? YEL[3] : YEL[2];
          if (Math.abs(Math.sin(a * 4)) < 0.14 && d > 0.55) return YEL[2];
          return dx + dy < -0.5 ? YEL[4] : dx + dy > 0.6 ? YEL[2] : YEL[3];
        }
        return Math.hypot(dx, yy) <= 0.9 + 0.1 * Math.abs(Math.sin(Math.atan2(yy, dx) * 4)) ? (dx > 0.4 ? YEL[0] : YEL[1]) : null;
      });
    });
    // 中央の穴と立ち上がり
    part(() => ell(cx, cy - 1, 13.5, 7.5, (x, y, nx, ny) => ny > 0.4 ? YEL[4] : nx < -0.4 ? YEL[3] : YEL[1]));
    part(() => ell(cx, cy - 1, 10, 5, (x, y, nx, ny) => ny < -0.15 ? "#3a2440" : "#5c3a58"));
    // つばを伝う水
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 9) % 18) / 18;
      const a = 0.25 + (i % 8) * 0.38;
      const s = i < 8 ? 1 : -1;
      const x = cx + Math.cos(a) * (16 + t * 12), y = cy + Math.sin(a) * s * (9 + t * 6);
      if (s > 0 || Math.abs(Math.cos(a)) > 0.6) { px(x, y, "#e8faff"); px(x, y + 1, "#58b4f0"); }
    }
    for (const [x, y, o] of [[9, 45, 0], [19, 54, 12], [34, 58, 24], [49, 54, 6], [59, 45, 18]]) {
      const t = ((f + o) % 18) / 18;
      const yy = y + Math.round(t * 8);
      part(() => { ell(x, yy, 1.8, 2.2, ["#2c78c8", "#58b4f0", "#b8e8ff"]); px(x, yy - 3, "#58b4f0"); });
    }
    // 泡の山
    const puffs = [[21, 33, 6.5], [46, 33, 6], [28, 29, 8], [39, 28, 8.5], [34, 21, 7.5], [33, 34, 6.5], [42, 35, 4.5], [25, 36, 4]];
    puffs.forEach(([x, y, r], i) => {
      part(() => ell(x, y + (i % 2 ? bump : -bump) * 0.6, r, r * 0.85, FOAM));
    });
    for (const [x, y] of [[26, 27], [37, 24], [44, 31], [20, 31], [32, 18]]) { px(x, y, "#ffffff"); px(x + 1, y + 2, "#b8d4f4"); px(x + 2, y + 1, "#b8d4f4"); }
    // 降ってくる泡
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 9) % 36) / 36;
      const x = [17, 49, 25, 43][i] + Math.sin(t * 9 + i) * 2, y = 6 + t * (i < 2 ? 22 : 12);
      const r = 2 + (i % 2);
      part(() => ell(x, y, r, r, FOAM));
      px(x - 1, y - 1, "#ffffff");
    }
    if (f % 12 < 6) spark(56, 29, f % 12 < 3 ? 2 : 3, "#ffd84a");
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shampoo_hat_16bit;
},
function(){
const food_cover_net_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const NET = ["#1c4890", "#2c6cc0", "#4c98e4", "#90ccff"];
  const RICE = ["#b8b4c8", "#dcdae8", "#f8f8ff", "#ffffff"];
  function scene(f) {
    // 開き具合 0(すぼむ)〜1(全開)
    let o = 1;
    if (f >= 8 && f < 16) o = 1 - (f - 7) / 8;
    else if (f >= 16 && f < 22) o = 0;
    else if (f >= 22 && f < 30) o = (f - 21) / 8;
    else if (f >= 30 && f < 34) o = [1.08, 1.05, 0.97, 1][f - 30];
    const cx = 33, base = 53 - (1 - o) * 2;
    const rx = 12 + o * 17, ry = 33 - o * 8;
    // 皿
    part(() => { ell(cx, 56, 27, 7.5, ["#8a90b0", "#b8bed8", "#e4e8f6", "#ffffff"]); });
    ell(cx, 55, 20, 4.5, (x, y, nx, ny) => ny < -0.1 ? "#b8bed8" : "#e4e8f6");
    line(cx - 20, 61, cx + 20, 61, "#2c6cc0");
    // おにぎり
    const onigiri = (x, y) => {
      part(() => {
        poly([x - 2, y - 12, x + 2, y - 12, x + 9, y, x + 8, y + 3, x - 8, y + 3, x - 9, y], (xx, yy) => tone(RICE, 0.75 - (xx - x) / 24 - (yy - y) / 30));
      });
      part(() => rect(x - 3, y - 3, 7, 6, (i, j) => i < 2 ? "#2c5040" : "#1c3428"));
      px(x - 3, y - 7, "#c8c4d8"); px(x + 3, y - 5, "#c8c4d8"); px(x - 6, y - 1, "#c8c4d8");
    };
    onigiri(25, 51); onigiri(42, 51);
    // 網の傘
    const top = base - ry;
    shape(cx - rx - 1, top - 1, cx + rx + 1, base, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - base) / ry, d = nx * nx + ny * ny;
      if (d > 1 || y > base) return null;
      const lat = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)))));
      const rib = Math.abs(lat / 0.52 - Math.round(lat / 0.52)) * 0.52 * rx * Math.cos(lat) * Math.sqrt(Math.max(0, 1 - ny * ny)) < 0.6;
      if (rib) return nx < -0.2 ? NET[3] : nx > 0.45 ? NET[0] : NET[2];
      if (d > 0.86) return nx + ny < -0.6 ? NET[3] : NET[1];
      if (o < 0.5) return (x + y) % 2 ? null : NET[2];
      return (x + y) % 4 === 0 || (x - y + 72) % 4 === 0 ? (nx + ny < -0.7 ? NET[3] : NET[2]) : null;
    });
    part(() => rect(cx - rx - 1, base - 1, rx * 2 + 3, 3, (i, j) => j === 0 ? NET[3] : j === 2 ? NET[0] : NET[1]));
    // てっぺんの紐
    const pull = f >= 6 && f < 24 ? 3 : 0;
    part(() => ell(cx, top, 3.5, 2.5, NET));
    part(() => { line(cx, top - 2, cx + 1, top - 5 - pull, "#f4d488"); });
    part(() => ell(cx + 1, top - 7 - pull, 2.6, 2.6, ["#a81c2c", "#e83c40", "#ff8c78"]));
    // 蠅
    let fx0, fy0;
    if (f < 30) { const t = f / 30; fx0 = 56 - Math.sin(t * Math.PI) * 4 + Math.sin(t * 31) * 2.5; fy0 = 14 + t * 10 + Math.sin(t * 23) * 3; }
    else if (f < 34) { const t = (f - 30) / 4; fx0 = 56 - t * 5; fy0 = 24 + t * 8; }
    else { const t = (f - 34) / 14; fx0 = 51 + t * 5 + Math.sin(t * Math.PI) * 4; fy0 = 32 - t * 18 - Math.sin(t * Math.PI) * 8; }
    const flap = f % 2;
    part(() => { ell(fx0 - 2, fy0 - 3 + flap, 2.5, 2, "#dcecff"); ell(fx0 + 3, fy0 - 3 + flap, 2.5, 2, "#dcecff"); });
    part(() => ell(fx0, fy0, 3, 2.5, ["#1c1828", "#342c48", "#5c5478"]));
    px(fx0 - 2, fy0 - 1, "#e83c40");
    if (f >= 33 && f < 38) { line(fx0 - 7, fy0 - 2, fx0 - 9, fy0 - 4, "#ffb428"); line(fx0 - 6, fy0 + 3, fx0 - 9, fy0 + 4, "#ffb428"); line(fx0 - 1, fy0 - 7, fx0 - 2, fy0 - 9, "#ffb428"); }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cover_net_16bit;
},
function(){
const sword_rain_16bit = (() => {
  const S = 76, N = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 4; y += 4;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const GOLD = ["#a86408", "#d89410", "#fcc42c", "#ffe468", "#fffbd0"];
  function scene(f) {
    const cx = 34, ry = 7, rx = 23;
    // 地面の光の輪
    const ring = (x, y, r, c, c2) => {
      shape(x - r, y - r * 0.4 - 1, x + r, y + r * 0.4 + 1, (xx, yy) => {
        const d = Math.hypot((xx - x) / r, (yy - y) / (r * 0.4));
        return d <= 1 && d > 1 - 2.2 / r ? (yy < y ? c : c2) : null;
      });
    };
    ring(cx, 54, 26, "#d89410", "#ffe468");
    ring(cx, 54, 19, "#a86408", "#d89410");
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + f * Math.PI * 2 / 6 / N; px(cx + Math.cos(a) * 23, 54 + Math.sin(a) * 9, "#fff6b0"); px(cx + Math.cos(a) * 23 + 1, 54 + Math.sin(a) * 9, "#fcc42c"); }
    const sword = (x, y, clipY, glow) => {
      part(() => {
        const cut = (c) => (xx, yy) => yy <= clipY ? c : null;
        poly([x - 3, y - 14, x + 4, y - 14, x + 4, y + 3, x + 0.5, y + 9, x - 3, y + 3], (xx, yy) => yy > clipY ? null : xx < x ? GOLD[4] : xx > x + 1.5 ? GOLD[2] : GOLD[3]);
        poly([x - 7, y - 18, x - 4, y - 16, x + 5, y - 16, x + 8, y - 18, x + 6, y - 13, x - 5, y - 13], cut(GOLD[2]));
        rect(x - 1, y - 20, 3, 5, (i, j) => j % 2 ? GOLD[0] : GOLD[1]);
        ell(x, y - 21, 2.4, 2.4, GOLD);
      });
      if (y - 14 < clipY) { line(x, y - 12, x, Math.min(y + 3, clipY), "#ffffff"); px(x, y - 15, "#40c8f0"); }
      if (glow) spark(x, y - 21, 2, "#ffe468");
    };
    // 6本が順に落ちる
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
        for (let k = 1; k <= 3; k++) { fx(s.x - 2, Math.max(4, y - 22 - k * 2), "#ffe468"); fx(s.x + 2, Math.max(3, y - 23 - k * 2), "#fcc42c"); }
        sword(s.x, y, s.gy, false);
      } else if (t < 18) {
        sword(s.x, s.gy - 4, s.gy, false);
        const k = t - 4;
        if (k < 8) {
          ring(s.x, s.gy, 4 + k * 1.2, "#fff6b0", "#ffffff");
          if (k < 4) { spark(s.x, s.gy, 4 - k, "#ffe468"); for (const d of [-1, 1]) { fx(s.x + d * (5 + k * 2), s.gy - 3 - k * 2, "#fff6b0"); fx(s.x + d * (3 + k), s.gy - 6 - k * 2, "#fcc42c"); } }
        }
      } else if (t < 22) {
        if (t % 2 === 0) sword(s.x, s.gy - 4, s.gy, false);
        for (let k = 0; k < 4; k++) fx(s.x - 3 + k * 2, s.gy - 8 - (t - 18) * 4 - k % 2 * 5, "#ffe468");
      } else if (t < 28) {
        if (t % 2 === 1 || t > 25) sword(s.x, s.hy + bob, 72, t > 25);
      } else {
        sword(s.x, s.hy + bob, 72, t > 40);
      }
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sword_rain_16bit;
},
function(){
const butterfly_light_16bit = (() => {
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 2; y += 2;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const WING = ["#2c6cd0", "#48a4f4", "#84d4ff", "#c8f2ff", "#ffffff"];
  function scene(f) {
    const bf = (x, y, s, open, dir) => {
      const w = s * (0.35 + 0.65 * open);
      part(() => {
        for (const d of [-1, 1]) {
          ell(x + d * w * 0.62, y - s * 0.3, w * 0.68, s * 0.62, (xx, yy, nx, ny) => {
            const r = nx * nx + ny * ny;
            return r > 0.68 ? (d * dir > 0 ? WING[0] : WING[1]) : r > 0.3 ? WING[2] : WING[3];
          });
          ell(x + d * w * 0.45, y + s * 0.42, w * 0.45, s * 0.42, (xx, yy, nx, ny) => nx * nx + ny * ny > 0.55 ? WING[1] : WING[3]);
        }
      });
      if (s > 7) for (const d of [-1, 1]) { px(x + d * w * 0.85, y - s * 0.55, WING[4]); px(x + d * w * 0.55, y + s * 0.45, WING[4]); line(x + d, y - 1, x + d * w * 0.8, y - s * 0.4, WING[4]); }
      line(x, y - s * 0.45, x, y + s * 0.6, "#2a3c80");
      px(x, y - s * 0.55, "#e8faff");
      line(x - 1, y - s * 0.65, x - 3, y - s * 0.95, "#3c58b0");
      line(x + 1, y - s * 0.65, x + 3, y - s * 0.95, "#3c58b0");
    };
    const pos = (u) => {
      const a = u * Math.PI * 4;
      return [34 + Math.sin(a) * (20 - u * 6), 56 - u * 45 + Math.cos(a) * 3, Math.cos(a)];
    };
    const list = [];
    for (let i = 0; i < 6; i++) {
      const u = ((f / N) + i / 6) % 1;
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
        const c = k < 3 ? "#d8f8ff" : k < 5 ? "#78ccff" : "#4894ec";
        fx(x + j, y + 5 + ((k + f) % 3), c);
        if (k < 4) { fx(x + j + 1, y + 5 + ((k + f) % 3), c); }
      }
      const open = Math.abs(Math.cos((f + b.i * 3) * Math.PI / 4));
      bf(b.x, b.y, b.s, open, b.x > 34 ? 1 : -1);
    }
    const spots = [[11, 14], [57, 22], [14, 48], [55, 52], [33, 8], [60, 38]];
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      if (t < 8) spark(spots[k][0], spots[k][1], t < 2 || t > 5 ? 1 : 2, "#78ccff");
    }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butterfly_light_16bit;
},
function(){
const fireboat_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;
  const near = (a, i) => (i % S > 0 && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push(Math.round(x), Math.round(y), c); }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, 0.18 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.68 * Math.sqrt(1 - d)));
    });
  }
  function poly(p, col) {
    let a = S, b = S, e = 0, f = 0;
    for (let i = 0; i < p.length; i += 2) {
      a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof col === "function" ? col(i, j) : col);
    }
  }
  function seg(x0, y0, x1, y1, r, col) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const lit = (dy * 0.6 - dx * 0.8) / len;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) > r) return null;
      if (typeof col === "string") return col;
      const s = ((y - y0) * dx - (x - x0) * dy) / len / (r || 1);
      return tone(col, 0.5 + 0.6 * s * (lit < 0 ? -1 : 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    g = tmp;
    draw();
    g = main;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
      else if (main[i] && near(tmp, i)) main[i] = K;
    }
  }
  function put(x, y, c) {
    x += 3; y += 3;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let v = rgb[c];
    if (v === undefined) v = rgb[c] = parseInt(c.slice(1), 16);
    const o = (y * S + x) * 4;
    img.data[o] = v >> 16; img.data[o + 1] = (v >> 8) & 255; img.data[o + 2] = v & 255; img.data[o + 3] = 255;
  }

  const RED = ["#70101c", "#a41c28", "#d8303a", "#f46050", "#ff9c84"];
  const WHITE = ["#8c94b4", "#bcc6de", "#e8eef8", "#ffffff"];
  const WATER = ["#2c78d0", "#58b4f0", "#a8e4ff", "#ffffff"];
  const SEA = ["#163c78", "#2058a0", "#3480c8", "#70bcec"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph * 2) * 1.5);
    // 放水の弧
    const jet = (x0, y0, x1, y1, h, w) => {
      part(() => {
        let p = [x0, y0];
        for (let i = 1; i <= 20; i++) {
          const u = i / 20;
          const q = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - h * 4 * u * (1 - u)];
          seg(p[0], p[1], q[0], q[1], w, WATER[1]);
          p = q;
        }
      });
      for (let i = 0; i < 22; i++) {
        const u = ((i * 2 + (f % 8) / 4 * 2) % 44) / 44;
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - h * 4 * u * (1 - u);
        px(x, y, i % 2 ? WATER[3] : WATER[2]);
        if (i % 3 === 0) px(x + 1, y, WATER[2]);
      }
      for (let i = 0; i < 6; i++) {
        const t = ((f + i * 4) % 12) / 12;
        const x = x1 + (i - 2.5) * 1.2 * (0.4 + t), y = y1 + t * 6 - Math.sin(t * Math.PI) * 3;
        fx(x, y, i % 2 ? WATER[2] : WATER[1]); fx(x, y + 1, WATER[1]);
      }
    };
    jet(16, 27 + bob, 7, 40, 17, 1.5);
    jet(30, 14 + bob, 8, 22, 8, 1.7);
    jet(32, 14 + bob, 57, 20, 9, 1.7);
    jet(52, 33 + bob, 62, 43, 14, 1.4);
    // 放水塔
    part(() => {
      line(27, 40 + bob, 30, 17 + bob, RED[2]); line(28, 40 + bob, 31, 17 + bob, RED[1]);
      line(36, 40 + bob, 33, 17 + bob, RED[2]); line(37, 40 + bob, 34, 17 + bob, RED[1]);
      for (let y = 20; y < 40; y += 5) { line(29, y + bob, 35, y + 4 + bob, RED[3]); line(35, y + bob, 29, y + 4 + bob, RED[1]); }
    });
    part(() => { rect(27, 16 + bob, 11, 3, (i, j) => j === 0 ? WHITE[3] : WHITE[1]); });
    part(() => { seg(32, 16 + bob, 28, 13 + bob, 1.8, ["#8a5a0c", "#d89c1c", "#ffdc64"]); seg(32, 16 + bob, 36, 13 + bob, 1.8, ["#8a5a0c", "#d89c1c", "#ffdc64"]); });
    // 操舵室
    part(() => {
      rect(38, 33 + bob, 17, 10, (i, j) => i < 2 ? WHITE[3] : i > 13 ? WHITE[1] : WHITE[2]);
      rect(36, 31 + bob, 21, 3, (i, j) => j === 0 ? RED[3] : RED[1]);
    });
    for (const x of [40, 45, 50]) { rect(x, 36 + bob, 4, 4, "#2c5ca8"); px(x, 36 + bob, "#b8e8ff"); px(x + 1, 36 + bob, "#70bcec"); }
    part(() => { rect(44, 26 + bob, 4, 5, (i, j) => j === 1 ? "#2a2438" : RED[2]); });
    part(() => { seg(14, 41 + bob, 16, 30 + bob, 1.5, WHITE); seg(14, 30 + bob, 19, 28 + bob, 2, ["#8a5a0c", "#d89c1c", "#ffdc64"]); seg(52, 33 + bob, 54, 31 + bob, 1.5, ["#8a5a0c", "#d89c1c", "#ffdc64"]); });
    // 船体
    part(() => {
      poly([4, 40 + bob, 16, 43 + bob, 58, 43 + bob, 66, 39 + bob, 62, 54 + bob, 57, 60, 16, 60, 10, 53 + bob], (x, y) => {
        const u = y - bob;
        return u < 45 ? RED[4] : u < 49 ? RED[3] : u < 51 ? WHITE[3] : u < 55 ? RED[2] : u < 58 ? RED[1] : RED[0];
      });
    });
    for (const x of [20, 30, 40, 50]) { part(() => ell(x, 46.5 + bob, 1.8, 1.8, "#2c5ca8")); px(x - 1, 46 + bob, "#b8e8ff"); }
    part(() => rect(5, 38 + bob, 6, 2, RED[2]));
    // 波
    part(() => {
      shape(2, 54, 66, 66, (x, y) => {
        const top = 57 + Math.sin(x * 0.45 - ph * 4) * 1.6;
        if (y < top || Math.hypot((x - 34) / 32, (y - 56) / 9.5) > 1) return null;
        return y < top + 1.5 ? WATER[2] : y < top + 3 ? SEA[3] : y < 63 ? SEA[2] : SEA[1];
      });
    });
    for (const [x, y] of [[12, 62], [28, 63], [46, 61], [56, 62]]) { const o = Math.round(Math.sin(ph * 2 + x) * 2); line(x + o, y, x + o + 4, y, SEA[3]); }
  }

  return function(frame = 0) {
    main.fill("");
    post.length = 0;
    g = main;
    scene(((Math.floor(frame) % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = main[i] || (near(main, i) ? K : "");
      if (c) put(i % S, (i / S) | 0, c);
    }
    for (let i = 0; i < post.length; i += 3) put(post[i], post[i + 1], post[i + 2]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fireboat_16bit;
}
]);
