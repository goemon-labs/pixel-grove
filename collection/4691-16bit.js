window.pixelBatch("4691-16bit",[
function(){
const go_kart_ride_16bit = (() => {
  // 遊園地ゴーカート

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const RED = ["#7c0c20", "#b81830", "#e83438", "#ff6a58", "#ffb09c"];
  const sh = f % 4 < 2 ? 0 : 1;
  ell(34, 58, 27, 3, "#8890b0");
  // 旗
  part(() => seg(14, 44 + sh, 11, 9 + sh, 1, 1, ["#8c98bc", "#e4ecf8"]));
  part(() => {
    for (let x = 0; x < 18; x++) {
      const o = Math.round(1.8 * Math.sin(x * 0.55 - a * 4) * Math.min(1, x / 6));
      for (let y = 0; y < 12; y++) {
        const c = y < 4 ? "#2458cc" : y < 8 ? "#ffffff" : "#e83438";
        const d = y < 4 ? "#14308c" : y < 8 ? "#bcc8e0" : "#b81830";
        put(12 + x, 9 + sh + y + o, Math.cos(x * 0.55 - a * 4) > 0.3 ? d : c);
      }
    }
  });
  // 座席と運転手
  part(() => poly([[20, 28 + sh], [27, 27 + sh], [30, 45 + sh], [20, 45 + sh]], ["#1c1830", "#34304c", "#54507c"]));
  part(() => poly([[25, 33 + sh], [35, 33 + sh], [39, 44 + sh], [25, 44 + sh]], ["#14308c", "#2458cc", "#3c8cf4"]));
  part(() => ell(31, 26 + sh, 8.5, 8, ["#a06408", "#dc9c10", "#ffcc20", "#ffe470", "#fff8c4"]));
  part(() => { ell(35, 27 + sh, 4.5, 4, ["#eca880", "#ffd0a8", "#ffe8cc"]); });
  rect(36, 25 + sh, 2, 3, K); put(36, 25 + sh, "#ffffff"); rect(35, 30 + sh, 2, 1, "#ff8d8a");
  line(23, 22 + sh, 37, 20 + sh, "#e83438");
  // ハンドル
  part(() => seg(47, 43 + sh, 43, 35 + sh, 1.4, 1.4, ["#4c5878", "#8c98bc"]));
  part(() => seg(40, 33 + sh, 45, 38 + sh, 2, 2, ["#1c1830", "#34304c", "#54507c"]));
  part(() => { seg(31, 36 + sh, 37, 39 + sh, 2.4, 2, ["#2458cc", "#3c8cf4"]); ell(41, 37 + sh, 2.6, 2.6, ["#dc9c10", "#ffcc20"]); });
  // 車体
  part(() => {
    poly([[13, 40 + sh], [22, 40 + sh], [25, 46 + sh], [38, 46 + sh], [44, 41 + sh], [55, 42 + sh], [63, 49 + sh], [60, 53 + sh], [14, 53 + sh]], RED.slice(0, 4));
    line(45, 42 + sh, 54, 43 + sh, "#ffb09c");
    line(14, 41 + sh, 21, 41 + sh, "#ffb09c");
    rect(30, 49 + sh, 15, 2, "#ffffff");
    ell(52, 47 + sh, 2.5, 2.5, "#ffffff");
    rect(60, 47 + sh, 2, 3, "#ffe466");
  });
  part(() => { rect(8, 47 + sh, 7, 4, "#8c98bc"); rect(8, 47 + sh, 7, 1, "#ffffff"); rect(8, 48 + sh, 2, 2, "#34304c"); });
  // タイヤ
  const wheel = (x, y, r) => {
    part(() => ell(x, y, r, r, ["#100c1c", "#1c1830", "#34304c", "#54507c"]));
    part(() => ell(x, y, r * 0.48, r * 0.48, ["#8c98bc", "#bcc8e0", "#ffffff"]));
    for (let k = 0; k < 3; k++) {
      const t = f / 48 * TAU * 8 + k * TAU / 3;
      line(x, y, x + r * 0.45 * Math.cos(t), y + r * 0.45 * Math.sin(t), "#4c5878");
      put(x + (r - 1.2) * Math.cos(t + 0.5), y + (r - 1.2) * Math.sin(t + 0.5), "#8884ac");
    }
    put(x, y, "#e83438");
  };
  wheel(20, 50, 9);
  wheel(51, 51, 7.5);
  // 排気
  for (let k = 0; k < 3; k++) {
    const p = (f / 16 + k / 3) % 1;
    const x = 8 - p * 1.5, y = 46 - p * 16, r = 1.5 + p * 2;
    for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++)
      if (u * u + v * v <= r * r && x + u > 3 && (p < 0.6 || (u + v) % 2 === 0)) dot(x + u, y + v, u + v < 0 ? "#ffffff" : "#bcc8e0");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return go_kart_ride_16bit;
},
function(){
const bidet_toilet_seat_16bit = (() => {
  // 温水洗浄便座

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const W = ["#8c98bc", "#bcc8e0", "#e4ecf8", "#f8faff", "#ffffff"];
  let o = 1;
  if (f >= 30 && f < 36) o = 1 - (f - 30) / 6;
  else if (f >= 36 && f < 40) o = 0;
  else if (f >= 40) o = (f - 40) / 8;
  ell(34, 60, 21, 2.5, "#8890b0");
  // タンク部
  part(() => { box(7, 28, 13, 28, W); rect(9, 31, 9, 1, "#bcc8e0"); });
  // 台座と便器
  part(() => poly([[24, 46], [44, 46], [39, 54], [42, 60], [20, 60], [22, 52]], W.slice(0, 4)));
  part(() => {
    poly([[16, 37], [57, 37], [55, 44], [47, 50], [30, 52], [18, 46]], W);
    line(20, 40, 24, 45, "#ffffff");
  });
  part(() => { seg(19, 36, 55, 36, 2.8, 2.8, W); });
  if (o > 0.6) {
    // あたたかな光
    for (let x = 24; x <= 51; x++) {
      put(x, 34, "#ffb45c"); if ((x + Math.floor(f / 3)) % 4 < 2) put(x, 33, "#ffe4a0");
    }
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1;
      dot(29 + k * 7, 30 - Math.round(p * 9), p < 0.5 ? "#ffb45c" : "#ffd890");
      dot(29 + k * 7, 29 - Math.round(p * 9), p < 0.5 ? "#ffd890" : "#ffe4a0");
    }
  }
  // 蓋
  const t = -o * 1.72, hx = 20, hy = 33;
  part(() => {
    seg(hx, hy, hx + 24 * Math.cos(t), hy + 24 * Math.sin(t), 2.6, 4.2, W);
    line(hx + 4 * Math.cos(t), hy + 4 * Math.sin(t), hx + 21 * Math.cos(t), hy + 21 * Math.sin(t), "#bcc8e0");
  });
  // 水の弧
  if (o >= 1) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = 26 + 26 * u, y = 34 - 56 * u * (1 - u) * 0.95;
      const b = (i + 96 - f * 2) % 8;
      if (u > 0.96) continue;
      dot(x, y, b < 3 ? "#ffffff" : "#62c4ff");
      dot(x, y + 1, "#2c90e0");
    }
    for (let k = 0; k < 4; k++) dot(49 + k * 2, 31 - ((f + k * 3) % 6), "#a0e0ff");
  }
  // 操作盤
  part(() => {
    box(41, 39, 22, 9, W);
    rect(43, 41, 6, 4, "#34304c"); rect(44, 42, 4, 2, f % 12 < 6 ? "#98f4b4" : "#34cc74");
    rect(51, 41, 3, 3, "#3c8cf4"); rect(55, 41, 3, 3, "#ff9c32"); rect(59, 41, 2, 3, "#e83438");
    rect(51, 45, 10, 1, "#bcc8e0");
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bidet_toilet_seat_16bit;
},
function(){
const soy_milk_16bit = (() => {
  // できたて豆乳

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const MILK = ["#c8ac78", "#e4cc98", "#f6e6bc", "#fff4d8", "#fffcf0"];
  const GLASS = ["#8cb0d0", "#bcdcf0", "#e0f4ff", "#ffffff"];
  const POD = ["#1c5c2c", "#348c38", "#60b844", "#a0dc5c", "#d8f490"];
  // 瓶
  part(() => {
    cyl(11, 24, 21, 33, GLASS);
    ell(21, 25, 10, 6, GLASS);
    cyl(16, 12, 11, 10, GLASS);
    cyl(13, 27, 17, 28, MILK);
    cyl(18, 17, 7, 11, MILK);
    rect(14, 30, 2, 22, "#ffffff");
    rect(29, 32, 1, 18, "#e0f4ff");
  });
  part(() => { cyl(15, 7, 13, 5, ["#14308c", "#2458cc", "#3c8cf4", "#a0d4ff"]); for (let x = 17; x < 27; x += 3) line(x, 8, x, 11, "#14308c"); });
  part(() => {
    cyl(13, 37, 17, 11, ["#2c7c40", "#3c9c4c", "#5cbc60", "#90dc80"]);
    ell(21, 42, 4, 3.5, ["#e4cc98", "#fff4d8"]);
    put(20, 41, "#c8ac78"); put(22, 43, "#c8ac78");
  });
  // 椀
  part(() => {
    poly([[30, 40], [63, 40], [60, 49], [53, 55], [40, 55], [33, 49]], ["#8c98bc", "#bcc8e0", "#e4ecf8", "#ffffff"]);
    cyl(40, 54, 14, 4, ["#8c98bc", "#bcc8e0", "#e4ecf8"]);
    line(34, 46, 58, 46, "#3c8cf4");
    for (let x = 37; x < 58; x += 5) { put(x, 49, "#3c8cf4"); put(x + 1, 50, "#3c8cf4"); }
  });
  part(() => {
    ell(46.5, 40, 16.5, 6, ["#e4ecf8", "#ffffff"]);
    ell(46.5, 40.5, 14, 4.4, MILK.slice(1));
  }, "#8c98bc");
  // 表面の膜
  for (let k = 0; k < 3; k++) {
    for (let x = 0; x < 11 - k * 2; x++) {
      const y = 38 + k * 2 + Math.round(Math.sin(x * 0.8 + a * 2 + k * 2) * 0.8);
      put(40 + k * 3 + x, y, "#fffcf0"); put(40 + k * 3 + x, y + 1, "#d8bc88");
    }
  }
  // 湯気
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < 14; j++) {
      const y = 31 - j - k % 2 * 2;
      const x = 39 + k * 8 + Math.round(2 * Math.sin(j * 0.5 - a * 2 + k * 2));
      if ((j + 48 - f + k * 5) % 16 < 10) { dot(x, y, "#ffffff"); dot(x + 1, y, "#c4d0e8"); }
    }
  }
  // さや豆と丸い豆
  part(() => {
    seg(8, 55, 23, 60, 2.6, 2.6, POD);
    for (let i = 0; i < 3; i++) ell(10 + i * 6, 55.5 + i * 2, 3.6, 3.4, POD);
  });
  part(() => {
    seg(20, 52, 33, 54, 2.4, 2.4, POD);
    for (let i = 0; i < 3; i++) ell(22 + i * 5, 52 + i * 0.8, 3.2, 3, POD);
  });
  for (const [x, y] of [[33, 59], [39, 60], [57, 58]]) {
    part(() => ell(x, y, 3.2, 2.8, ["#b8842c", "#dcac48", "#f8d470", "#fff0a8"]));
    put(x - 1, y - 1, "#ffffff");
  }
  if (f % 24 < 9) spark(30, 12, 2, "#fff09a");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return soy_milk_16bit;
},
function(){
const tapestry_wall_16bit = (() => {
  // 織りのタペストリー

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const WOOD = ["#4a1f16", "#7a3820", "#a9562a", "#d07f3c", "#f0ad5c"];
  path([[13, 11], [34, 6], [55, 11]], "#8a5412");
  ell(34, 7, 1.8, 1.8, ["#cf8d1e", "#fff09a"]);
  const deer = [
    "c.c........", "c.c.c......", ".ccc.......", "..cc.......", ".cccc......",
    "cKcc.......", ".cccc......", "...ccc.....", "...cccccccc", "...ccccccccc",
    "...cccccccc.", "....cc...cc.", "....c.c..c.c", "....c.c..c.c", "...cc....cc."
  ];
  const col = (u, v) => {
    if (u < 3 || u > 40 || v < 3 || v > 35) return (u + v) % 4 < 2 ? "#2c387c" : "#1c2450";
    if (u === 3 || u === 40 || v === 3 || v === 35) return "#ffcb3d";
    if (u < 7 || u > 36 || v < 7 || v > 31) return (u + v) % 6 < 3 && (u - v + 60) % 6 < 3 ? "#fff0cc" : "#2c448c";
    const tu = u - 29, tv = v - 17;
    if (tu * tu / 46 + tv * tv / 80 <= 1) return (u * 3 + v * 5) % 7 < 2 ? "#a0dc5c" : (tu + tv > 2 ? "#1c5c2c" : "#348c38");
    if (tu >= -1 && tu <= 1 && v > 23 && v < 31) return "#ffcb3d";
    if (v >= 30) return (u % 4 < 2) ? "#ffcb3d" : "#cf8d1e";
    const r = deer[v - 14];
    if (r && u >= 9 && r[u - 9] === "c") return "#fff0cc";
    if (r && u >= 9 && r[u - 9] === "K") return K;
    return (u + v) % 2 && (v % 6 === 0) ? "#e8483c" : "#b81830";
  };
  const wave = v => Math.sin(v * 0.2 - a) * (v / 39) * 2.6;
  // 布
  part(() => {
    for (let v = 0; v < 39; v++) {
      const dx = Math.round(wave(v));
      const slope = Math.cos(v * 0.2 - a) * (v / 39);
      for (let u = 0; u < 44; u++) {
        let c = col(u, v);
        if (slope > 0.55 && c === "#b81830") c = "#d8303c";
        if (slope < -0.45 && c === "#b81830") c = "#8c0c28";
        put(12 + u + dx, 14 + v, c);
      }
    }
  });
  // 房
  for (let i = 0; i < 8; i++) {
    const x = 13 + i * 6 + Math.round(wave(39)), sw = Math.round(1.6 * Math.sin(a * 2 - i * 0.7));
    part(() => {
      line(x + 1, 53, x + 1 + sw, 56, "#cf8d1e");
      ell(x + 1 + sw, 56, 1.6, 1.4, ["#cf8d1e", "#ffcb3d", "#fff09a"]);
      poly([[x + sw, 57], [x + 2.5 + sw, 57], [x + 3.5 + sw * 1.5, 61], [x - 1.5 + sw * 1.5, 61]], ["#a3162a", "#d02432", "#ff6a58"]);
    });
  }
  // 棒
  part(() => cyl(9, 11, 50, 4, [WOOD[1], WOOD[2], WOOD[3], WOOD[4]]));
  part(() => { rect(9, 11, 50, 4, WOOD[2]); rect(9, 11, 50, 1, WOOD[4]); rect(9, 14, 50, 1, WOOD[0]); });
  part(() => { for (const x of [8, 59]) ell(x, 12.5, 3.2, 3.6, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]); });
  for (const x of [18, 30, 38, 50]) part(() => box(x, 10, 3, 7, ["#8c0c28", "#b81830", "#e8483c"]));
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tapestry_wall_16bit;
},
function(){
const hockey_goalie_mask_16bit = (() => {
  // アイスホッケー守護者の面

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const W = ["#7c88ac", "#aab8d4", "#d8e0f0", "#f4f7ff", "#ffffff"];
  const BL = ["#14308c", "#2458cc", "#3c8cf4", "#a0d4ff"];
  const hit = f >= 16 && f < 22;
  const k = hit ? -1 : 0;
  const cx = 30 + k, cy = 35;
  // 面
  part(() => {
    poly([[cx - 22, cy - 6], [cx - 19, cy - 19], [cx - 9, cy - 26], [cx + 9, cy - 26], [cx + 19, cy - 19], [cx + 22, cy - 6], [cx + 19, cy + 12], [cx + 9, cy + 24], [cx, cy + 28], [cx - 9, cy + 24], [cx - 19, cy + 12]], W.slice(1));
    ell(cx - 5, cy - 14, 13, 9, W.slice(2));
  });
  // 青い稲妻
  for (const s of [-1, 1]) {
    part(() => {
      poly([[cx + s * 3, cy - 25], [cx + s * 12, cy - 23], [cx + s * 9, cy - 17], [cx + s * 16, cy - 17], [cx + s * 5, cy - 7], [cx + s * 8, cy - 14], [cx + s * 2, cy - 14]], BL);
      poly([[cx + s * 20, cy - 4], [cx + s * 16, cy + 5], [cx + s * 19, cy + 6], [cx + s * 9, cy + 18], [cx + s * 12, cy + 9], [cx + s * 9, cy + 8], [cx + s * 16, cy - 3]], BL);
    }, "#14206c");
  }
  for (const [x, y] of [[-17, -12], [17, -12], [-6, 22], [6, 22]]) { ell(cx + x, cy + y, 1.3, 1.3, "#7c88ac"); }
  // 開口部と目
  part(() => ell(cx, cy + 3, 13, 12.5, "#1c1830"));
  const blink = f % 48 >= 40 && f % 48 < 42;
  for (const s of [-6, 5]) {
    if (blink) line(cx + s - 1, cy, cx + s + 2, cy, "#ffd0a8");
    else { rect(cx + s - 1, cy - 2, 4, 4, "#ffffff"); rect(cx + s, cy - 1, 2, 3, "#2c90e0"); put(cx + s, cy, K); }
    line(cx + s - 2, cy - 4, cx + s + 2, cy - 4 + (s < 0 ? 1 : -1), "#8c5c4c");
  }
  // 金属の格子
  const M = ["#4c5878", "#8c98bc", "#d8e0f0", "#ffffff"];
  part(() => {
    for (const x of [-9, 0, 9]) seg(cx + x, cy - 8, cx + x * 0.85, cy + 15, 1, 1, M);
    for (const [y, w] of [[-8, 11], [3, 13], [10, 11]]) seg(cx - w, cy + y, cx + w, cy + y, 1, 1, M);
  });
  part(() => {
    for (let t = 0; t < TAU; t += 0.08) ell(cx + 13.5 * Math.cos(t), cy + 3 + 13 * Math.sin(t), 1.3, 1.3, M.slice(1));
  });
  // 円盤
  let px, py;
  if (f < 16) { px = 56 - (f - 0) * 0.45; py = 10 + f * 1.45; }
  else { const u = (f - 16) / 32; px = 49 + 8 * Math.sin(u * Math.PI); py = 33 + 21 * Math.sin(u * Math.PI) - 23 * u; }
  part(() => {
    ell(px, py + 2, 6, 3.6, ["#0c0818", "#1c1830"]);
    ell(px, py, 6, 3.6, ["#1c1830", "#34304c", "#54507c", "#8884ac"]);
  });
  if (f < 16) for (let j = 0; j < 6; j++) {
    const x = px + 2 + j, y = py - 5 - j * 2;
    if (y > 4 && x < 63) dot(x, y, j % 2 ? "#a0d4ff" : "#3c8cf4");
  }
  if (hit) {
    const r = 3 + (f - 16);
    spark(48, 32, 4, "#ffe466");
    for (let j = 0; j < 8; j++) {
      const t = j * TAU / 8 + 0.4;
      dot(48 + r * Math.cos(t), 32 + r * Math.sin(t), "#ffcb3d");
      dot(48 + (r + 1) * Math.cos(t), 32 + (r + 1) * Math.sin(t), "#ff9c32");
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hockey_goalie_mask_16bit;
},
function(){
const gashadokuro_16bit = (() => {
  // がしゃどくろ

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const BONE = ["#6c6488", "#a098ac", "#d0c8c4", "#f0ead8", "#fffcf0"];
  const lean = Math.round(1.5 * Math.sin(a));
  const chat = f % 24 < 12 ? (f % 4 < 2 ? 4 : 1) : 2;
  // 背骨と肋骨
  part(() => { for (let y = 40; y < 61; y += 4) ell(34, y, 3.4, 2.4, BONE); });
  for (let i = 0; i < 3; i++) {
    const y = 44 + i * 6, w = 14 - i * 2.5;
    for (const s of [-1, 1]) part(() => {
      seg(34 + s * 2, y, 34 + s * w * 0.75, y - 1, 1.7, 1.7, BONE);
      seg(34 + s * w * 0.75, y - 1, 34 + s * w, y + 3, 1.7, 1.2, BONE);
    });
  }
  // 腕と指
  const reach = Math.round(1.5 + 1.5 * Math.sin(a * 2));
  for (const s of [-1, 1]) {
    const hx = 34 + s * 20.5, hy = 45 + lean;
    part(() => seg(34 + s * 8, 42, 34 + s * 22, 33 + lean, 2.6, 2.2, BONE));
    part(() => { ell(34 + s * 22, 33 + lean, 3, 3, BONE); seg(34 + s * 22, 33 + lean, hx, hy, 2.2, 2, BONE); });
    part(() => ell(hx, hy + 1, 4.2, 3.6, BONE));
    for (let k = 0; k < 4; k++) {
      const x0 = hx + (k - 1.5) * 2.6, y0 = hy + 3;
      const x1 = x0 + (k - 1.5) * 1.6, y1 = y0 + 4 + reach * 0.6;
      part(() => {
        seg(x0, y0, x1, y1, 1.3, 1.2, BONE);
        seg(x1, y1, x1 - s * 1.5, y1 + 3 + reach * 0.6, 1.2, 0.6, BONE);
      });
    }
  }
  // 下あご
  const jy = 35 + lean + chat;
  part(() => {
    poly([[23, jy - 3], [26, jy - 1], [42, jy - 1], [45, jy - 3], [42, jy + 6], [37, jy + 8], [31, jy + 8], [26, jy + 6]], BONE);
    for (let x = 27; x <= 41; x += 3) { rect(x, jy - 1, 2, 3, "#fffcf0"); line(x + 2, jy - 1, x + 2, jy + 1, "#6c6488"); }
  });
  rect(27, 34 + lean, 15, Math.max(0, chat - 1), "#1c1030");
  // 頭蓋
  const y = 20 + lean;
  part(() => {
    ell(34, y, 17, 14, BONE);
    poly([[20, y + 5], [48, y + 5], [43, y + 14], [25, y + 14]], BONE.slice(1, 4));
    for (let x = 27; x <= 41; x += 3) { rect(x, y + 11, 2, 3, "#fffcf0"); line(x + 2, y + 11, x + 2, y + 13, "#6c6488"); }
    line(34, y - 13, 36, y - 9, "#6c6488"); line(36, y - 9, 34, y - 6, "#6c6488");
  });
  const fl = Math.floor(f / 3) % 2;
  for (const s of [-1, 1]) {
    part(() => ell(34 + s * 7, y + 2, 5.5, 5, "#1c1030"), "#6c6488");
    ell(34 + s * 6.5, y + 3, 2.4 + fl * 0.4, 2.4, ["#2458cc", "#3cc8f4", "#a0f4ff"]);
    put(34 + s * 6.5 - 1, y + 2, "#ffffff");
  }
  poly([[34, y + 5], [31, y + 10], [37, y + 10]], "#1c1030");
  // 鬼火
  for (let i = 0; i < 4; i++) {
    const x = [10, 57, 9, 58][i], yy = [18, 16, 31, 29][i] + Math.round(2 * Math.sin(a * 2 + i * 1.6));
    const w = Math.round(Math.sin(a * 4 + i));
    part(() => {
      poly([[x - 3, yy], [x + w, yy - 8], [x + 3.5, yy]], ["#2458cc", "#3c8cf4", "#62d4ff"]);
      ell(x, yy + 1, 3.4, 3.2, ["#2458cc", "#3c8cf4", "#62d4ff", "#c0f8ff"]);
    }, "#14206c");
    dot(x, yy + 1, "#ffffff"); dot(x, yy, "#c0f8ff"); dot(x - 1, yy + 1, "#c0f8ff");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gashadokuro_16bit;
},
function(){
const monpe_16bit = (() => {
  // もんぺ

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const IN = ["#141838", "#1f285c", "#2c3a7c", "#3e5098", "#5870b8"];
  const puff = Math.sin(a * 2), sw = Math.round(1.4 * Math.sin(a));
  const half = y => y < 17 ? 16 : 16 + 8 * Math.sin((y - 17) / 37 * Math.PI * 0.78);
  // ズボン本体
  part(() => {
    for (const s of [-1, 1]) {
      area(5, 14, 63, 55, (x, y) => {
        const t = Math.max(0, (y - 30) / 24);
        const bend = Math.round(sw * t);
        const d = (x - 34 - bend) * s;
        const outer = y < 40 ? half(y) + puff * t * 2 : (half(40) + puff * 1.5) - Math.pow((y - 40) / 15, 2) * 12;
        const inner = y < 31 ? -0.5 : Math.min(7, (y - 31) * 0.55);
        if (d < inner || d > outer) return null;
        const n = (d - inner) / (outer - inner + 0.1);
        let v = 0.45 + 0.35 * Math.sin(n * Math.PI) - (s > 0 ? 0.14 : 0) - (s < 0 ? 0 : n * 0.1);
        if (y > 45 && (x - bend + 40) % 5 === 0) v -= 0.22;
        if (y < 22 && (x + 40) % 6 === 0) v -= 0.22;
        return pick(IN, v);
      });
    }
    line(34, 18, 34, 31, "#141838");
  });
  // 絣の模様
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 8; c++) {
      const x = 12 + c * 7 + (r % 2) * 3, y = 21 + r * 5 + (c % 2);
      const t = Math.max(0, (y - 30) / 24);
      const xx = x + Math.round(sw * t);
      const ok = [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]].every(([u, v]) => { const q = g[(y + v) * S + xx + u]; return q && IN.includes(q); });
      if (!ok) continue;
      put(xx - 1, y, "#e8eefc"); put(xx + 1, y, "#e8eefc"); put(xx, y - 1, "#e8eefc"); put(xx, y + 1, "#e8eefc");
      if ((r + c) % 2) put(xx, y, "#a0b0e0");
    }
  }
  // 裾口
  for (const s of [-1, 1]) {
    const cx = 34 + sw + s * 13;
    part(() => { box(cx - 6, 53, 13, 7, IN.slice(1)); for (let x = cx - 4; x < cx + 6; x += 3) line(x, 55, x, 58, "#141838"); });
  }
  // 腰と紐
  part(() => { box(17, 9, 35, 8, IN.slice(1)); line(18, 13, 50, 13, "#e8eefc"); for (let x = 20; x < 50; x += 3) put(x, 13, "#3e5098"); });
  const t = Math.round(1.6 * Math.sin(a * 2 - 1));
  const RED = ["#7c0c20", "#b81830", "#e83438", "#ff8070"];
  part(() => { seg(33, 14, 29 + t, 30, 1.4, 1.8, RED); seg(36, 14, 40 + t, 28, 1.4, 1.8, RED); });
  part(() => { ell(29, 12, 5, 3.2, RED); ell(40, 12, 5, 3.2, RED); });
  part(() => ell(34.5, 13, 2.8, 2.8, RED));
  put(28, 12, "#7c0c20"); put(29, 12, "#7c0c20"); put(40, 12, "#7c0c20"); put(41, 12, "#7c0c20");
  if (f % 24 < 9) spark(9, 20, 2, "#a0b0e0");
  if ((f + 12) % 24 < 9) spark(59, 14, 2, "#a0b0e0");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return monpe_16bit;
},
function(){
const harpy_eagle_16bit = (() => {
  // オウギワシ

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const DARK = ["#14101c", "#262234", "#3c3850", "#58546c", "#7c7894"];
  const PALE = ["#8c8ca4", "#b4b4c4", "#d8d8e0", "#f4f4f8", "#ffffff"];
  const YEL = ["#a86c08", "#dc9c10", "#ffcc20", "#ffe878"];
  const flap = Math.sin(a * 2);
  // 翼
  for (const s of [-1, 1]) {
    const X = v => 34 + s * v;
    const ty = 27 - flap * 15;
    part(() => {
      const tipx = 28 - Math.abs(flap) * 2;
      poly([[X(7), 31], [X(17), 26 - flap * 8], [X(tipx), ty], [X(tipx - 1), ty + 9], [X(tipx - 5), ty + 8], [X(tipx - 5), ty + 16], [X(tipx - 10), ty + 14], [X(tipx - 12), ty + 21 + flap * 4], [X(9), 45]], DARK.slice(1));
      line(X(10), 34, X(tipx - 3), ty + 4, "#7c7894");
      line(X(11), 39, X(tipx - 7), ty + 10 + flap * 2, "#58546c");
    });
  }
  // 尾
  part(() => {
    poly([[27, 45], [41, 45], [43, 61], [25, 61]], DARK.slice(1));
    line(27, 53, 41, 53, "#b4b4c4"); line(26, 57, 42, 57, "#b4b4c4");
  });
  // 胴
  part(() => ell(34, 39, 12, 13, PALE));
  part(() => {
    area(22, 28, 46, 39, (x, y) => {
      const nx = (x - 34) / 12, ny = (y - 39) / 13;
      if (nx * nx + ny * ny > 1 || y > 37 + Math.round(2 * nx * nx)) return null;
      return pick(DARK, 0.55 - nx * 0.4);
    });
  });
  for (const [x, y] of [[29, 43], [34, 45], [39, 43], [31, 48], [37, 48]]) { put(x, y, "#8c8ca4"); put(x - 1, y - 1, "#b4b4c4"); put(x + 1, y - 1, "#b4b4c4"); }
  // 枝と爪
  part(() => { seg(11, 55, 58, 53, 2.8, 2.8, ["#4a2418", "#7a4022", "#a8602c", "#d08c48"]); });
  for (const s of [-1, 1]) {
    const x = 34 + s * 7;
    part(() => {
      seg(x, 47, x, 53, 3, 2.8, YEL);
      for (const d of [-3, 0, 3]) seg(x, 52, x + d, 56, 1.6, 1.3, YEL);
    });
    for (const d of [-3, 0, 3]) { put(x + d, 58, "#262234"); put(x + d, 57, "#3c3850"); }
  }
  // 冠羽
  const open = 0.75 + 0.25 * Math.sin(a * 2 + 1);
  for (let i = 0; i < 7; i++) {
    const t = -Math.PI / 2 + (i - 3) * 0.36 * open;
    const len = 15 - Math.abs(i - 3) * 0.3 + (Math.abs(i - 3) === 2 ? 2 : 0);
    part(() => seg(34 + 6 * Math.cos(t), 21 + 5 * Math.sin(t), 34 + len * Math.cos(t), 22 + len * Math.sin(t), 2.4, 1.2, i % 2 ? DARK.slice(1) : ["#58546c", "#7c7894", "#a09cb4", "#c4c0d4"]));
  }
  // 顔
  part(() => ell(34, 23, 11, 10, PALE.slice(0, 4)));
  ell(34, 24, 8, 7, PALE.slice(2));
  const blink = f >= 36 && f < 39;
  for (const s of [-1, 1]) {
    const x = s < 0 ? 28 : 37;
    if (blink) line(x, 22, x + 3, 22, K);
    else { rect(x, 20, 4, 4, "#8c4410"); rect(x + 1, 21, 2, 3, K); put(x + 1, 21, "#ffffff"); }
    line(34 + s * 8, 18, 34 + s * 3, 20, "#3c3850");
  }
  part(() => {
    poly([[30, 24], [38, 24], [37, 29], [34, 34], [33, 30], [31, 28]], ["#14101c", "#34304c", "#58546c", "#8884ac"]);
    rect(32, 24, 4, 2, "#8c8ca4");
  });
  put(32, 27, "#c4c0d4");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return harpy_eagle_16bit;
},
function(){
const samgyetang_16bit = (() => {
  // サムゲタン

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const POT = ["#100c1c", "#201c2c", "#383448", "#58546c", "#8884a0"];
  const SOUP = ["#d8c090", "#ecdcb4", "#fbf0d4", "#fffaec"];
  const CH = ["#b47c34", "#dca858", "#f4d084", "#ffe8ac", "#fff6d4"];
  // 敷板
  part(() => { ell(34, 57, 28, 6, ["#4a1f16", "#7a3820", "#a9562a", "#d07f3c"]); });
  // 鍋
  part(() => {
    poly([[7, 37], [61, 37], [58, 49], [50, 57], [40, 59], [28, 59], [18, 57], [10, 49]], POT.slice(0, 4));
    line(12, 43, 16, 52, "#8884a0"); line(13, 43, 17, 52, "#58546c");
  });
  part(() => { for (const x of [9, 59]) ell(x, 39, 3.6, 3, POT); });
  part(() => ell(34, 36, 28, 12, POT.slice(1)));
  part(() => ell(34, 37, 24, 9, SOUP));
  // 若鶏
  const bob = f % 12 < 6 ? 0 : 1;
  part(() => {
    ell(33, 33 + bob, 15, 9, CH);
    ell(24, 33 + bob, 7, 6, CH);
  });
  part(() => { seg(40, 36 + bob, 50, 30 + bob, 4.5, 2, CH); });
  part(() => { seg(41, 30 + bob, 49, 37 + bob, 4, 2, CH); });
  part(() => { ell(51, 29 + bob, 2, 2, ["#d0c8c4", "#fffcf0"]); ell(50, 38 + bob, 2, 2, ["#d0c8c4", "#fffcf0"]); });
  part(() => seg(22, 37 + bob, 33, 40 + bob, 2.8, 2.2, CH));
  line(28, 29 + bob, 35, 28 + bob, "#fff6d4");
  // 汁の手前
  for (let x = 13; x <= 55; x++) {
    const n = (x - 34) / 24, y = 42 + Math.round(Math.sin(x * 0.7 + a * 3));
    for (let j = y; j <= 37 + 9 * Math.sqrt(1 - n * n) - 1; j++) put(x, j, j === y ? "#fffaec" : SOUP[1]);
  }
  // なつめ・根菜・ねぎ
  const date = (x, y) => { part(() => ell(x, y, 3.2, 2.6, ["#5c0c14", "#8c1420", "#c42430", "#f05850"]), "#4c1420"); put(x - 1, y - 1, "#ffb09c"); };
  date(16, 37); date(44, 43 - bob); date(28, 43);
  part(() => { seg(48, 40, 56, 36, 2, 1.2, ["#c8a468", "#e8cc90", "#fff0c0"]); line(52, 39, 55, 40, "#c8a468"); line(54, 36, 57, 33, "#c8a468"); }, "#8c6434");
  for (const [x, y] of [[19, 42], [37, 41], [38, 44], [20, 31]]) { rect(x, y, 3, 2, "#60b844"); put(x + 1, y, "#d8f490"); }
  // 泡
  for (let i = 0; i < 6; i++) {
    const p = (f / 12 + i * 0.31) % 1;
    const x = [14, 22, 36, 52, 46, 33][i], y = [40, 43, 45, 41, 45, 43][i];
    if (p < 0.65) { const r = 1 + p * 2; ell(x, y, r, r * 0.8, ["#ecdcb4", "#fffaec", "#ffffff"]); put(x, y + Math.ceil(r), "#d8c090"); }
    else { dot(x - 2, y - 1, "#ffffff"); dot(x + 2, y - 1, "#ffffff"); dot(x, y - 3, "#ffffff"); }
  }
  // 湯気
  for (let k = 0; k < 4; k++) {
    for (let j = 0; j < 17; j++) {
      const y = 24 - j;
      const x = 17 + k * 11 + Math.round(2.4 * Math.sin(j * 0.45 - a * 2 + k * 2.2));
      if (y > 5 && (j + 48 - f + k * 7) % 24 < 14) { dot(x, y, "#ffffff"); dot(x + 1, y, "#c4d0e8"); }
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return samgyetang_16bit;
},
function(){
const beignet_16bit = (() => {
  // 粉砂糖のベニエ

  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], cache = {};
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lit(nx, ny, d) {
    return (-0.42 * nx - 0.56 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d)) + 0.22) / 1.2;
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d <= 1 ? pick(r, lit(nx, ny, d)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, r) {
    const n = r.length - 1;
    rect(x, y, w, h, r[n - 1]);
    rect(x, y, w, 1, r[n]);
    rect(x, y, 1, h, r[n]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const n = (i + 0.5) / w * 2 - 1;
      const c = pick(r, Math.sqrt(1 - n * n * 0.85) * 0.75 - n * 0.3 + 0.08);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, q = r0 + (r1 - r0) * t;
      const d = (px * px + py * py) / (q * q);
      return d <= 1 ? pick(r, lit(px / q, py / q, d)) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function poly(p, r) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit ? pick(r, 1 - 0.5 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, oc) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = oc || K;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 1; y < S - 1; y++)
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    for (const q of post)
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const n = cache[c] || (cache[c] = parseInt(c.slice(1), 16));
      d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, a) {
  const G = ["#8c4410", "#bc6c18", "#e09428", "#f8b848", "#ffd880"];
  // 皿
  part(() => {
    ell(34, 52, 29, 10, ["#8c98bc", "#bcc8e0", "#e4ecf8", "#ffffff"]);
    ell(34, 51, 23, 7, ["#dce4f4", "#eef2fc", "#ffffff"]);
  });
  const puff = (cx, cy, w, h, tilt) => part(() => {
    area(cx - w - 2, cy - h - 4, cx + w + 2, cy + h + 4, (x, y) => {
      const nx = (x - cx) / w, ny = (y - cy - (x - cx) * tilt) / h;
      const d = Math.pow(Math.abs(nx), 3.4) + Math.pow(Math.abs(ny), 2.8);
      if (d > 1) return null;
      let v = 0.66 - nx * 0.22 - ny * 0.34 + Math.max(0, 1 - d * 1.3) * 0.12;
      if (d > 0.72 && ny > 0) v -= 0.18;
      return pick(G, v);
    });
    // 粉砂糖
    area(cx - w, cy - h - 4, cx + w, cy + 2, (x, y) => {
      const nx = (x - cx) / w, ny = (y - cy - (x - cx) * tilt) / h;
      const d = Math.pow(Math.abs(nx), 3.4) + Math.pow(Math.abs(ny), 2.8);
      const lim = -0.12 + 0.24 * Math.sin(x * 0.9) + 0.14 * Math.sin(x * 2.1);
      if (d > 0.93 || ny > lim) return null;
      if (ny > lim - 0.22) return "#e0d8ec";
      return (x * 7 + y * 13) % 17 === 0 ? "#ffd880" : (x * 3 + y * 5) % 11 === 0 ? "#e8e8f8" : "#ffffff";
    });
    for (let i = 0; i < 14; i++) {
      const x = cx - w + 3 + (i * 7) % (2 * w - 5), y = cy + 1 + (i * 3) % (h - 2);
      put(x, y, "#fff4e4");
    }
  });
  puff(21, 45, 15, 9, 0.08);
  puff(47, 45, 15, 9, -0.1);
  puff(34, 33, 16, 10, 0.04);
  // 茶こし
  const sh = Math.round(2 * Math.sin(a * 4));
  part(() => seg(45 + sh, 10, 59 + sh, 7, 1.6, 2, ["#4a1f16", "#a9562a", "#f0ad5c"]));
  part(() => {
    ell(34 + sh, 11, 11, 6.5, ["#4c5878", "#8c98bc", "#bcc8e0", "#ffffff"]);
    for (let y = 9; y < 17; y += 2) for (let x = 26; x < 43; x += 2) {
      if (Math.pow((x - 34) / 9, 2) + Math.pow((y - 11) / 5, 2) < 1) put(x + sh, y, "#4c5878");
    }
  });
  part(() => { ell(34 + sh, 9, 10, 2.6, ["#bcc8e0", "#e4ecf8", "#ffffff"]); }, "#4c5878");
  // 降る砂糖
  for (let i = 0; i < 26; i++) {
    const p = (f / 24 + (i * 0.618) % 1) % 1;
    const x = 34 + Math.round(((i * 37) % 23 - 11) * (0.7 + p * 0.8) + Math.sin(p * 9 + i));
    const y = 19 + Math.round(p * p * 8 + p * 12);
    dot(x, y, "#ffffff");
    if (i % 3 === 0) dot(x, y - 1, "#c4d0e8");
  }
  for (const [x, y] of [[9, 53], [13, 56], [55, 56], [59, 52], [34, 57]]) { put(x, y, "#ffffff"); put(x + 1, y, "#e8e8f8"); put(x, y - 1, "#ffffff"); }
  if (f % 16 < 7) spark(12, 33, 2, "#fff09a");
  if ((f + 8) % 16 < 7) spark(57, 29, 2, "#fff09a");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return beignet_16bit;
}
]);
