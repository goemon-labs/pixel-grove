window.pixelBatch("4681-16bit",[
function(){
const magnet_tiles_16bit = (() => {
  // 磁石タイルの城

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
  const R = ["#8c1430", "#d42c3c", "#ff5a50", "#ff948a", "#ffd0c8"];
  const B = ["#14308c", "#2458cc", "#3c8cf4", "#80c0ff", "#d0ecff"];
  const Yc = ["#a06408", "#dc9c10", "#ffcc20", "#ffe470", "#fff8c4"];
  const sq = (x, y, c) => part(() => {
    rect(x, y, 14, 14, c[1]);
    rect(x + 2, y + 2, 10, 10, c[2]);
    poly([[x + 2, y + 2], [x + 10, y + 2], [x + 2, y + 10]], c[3]);
    line(x + 3, y + 7, x + 7, y + 3, c[4]);
    rect(x, y, 14, 1, c[3]);
    rect(x + 13, y, 1, 14, c[0]);
    rect(x, y + 13, 14, 1, c[0]);
    for (const [u, v] of [[6, 0], [6, 12], [0, 6], [12, 6]]) rect(x + u, y + v, 2, 2, "#e8ecf8");
  });
  const tri = (x, y, h, c) => part(() => {
    poly([[x - 0.5, y + h], [x + 6.5, y - 0.5], [x + 14, y + h]], c[1]);
    poly([[x + 2.5, y + h - 1.5], [x + 6.5, y + 3], [x + 11, y + h - 1.5]], c[2]);
    line(x + 4, y + h - 3, x + 6, y + 5, c[4]);
    rect(x, y + h - 1, 14, 1, c[0]);
    rect(x + 6, y + h - 2, 2, 2, "#e8ecf8");
  });
  // 土台の3枚は常設、上の部品は順にくっつく
  sq(13, 46, B); sq(27, 46, Yc); sq(41, 46, B);
  rect(31, 52, 6, 8, "#5a3008");
  rect(32, 51, 4, 1, "#5a3008");
  const pieces = [
    [13, 32, "s", R], [41, 32, "s", R], [27, 32, "s", B],
    [13, 19, "t", Yc], [41, 19, "t", Yc], [27, 18, "s", R], [27, 5, "t", B]
  ];
  pieces.forEach(([x, y, k, c], i) => {
    let oy = 0, ox = 0, show = true, snap = false;
    if (f >= 20) {
      const off = 20 + (6 - i), on = 29 + i * 2.5;
      if (f >= off && f < on - 3) show = false;
      else if (f >= on - 3 && f < on) { oy = -Math.round((on - f) * 1.6); ox = x < 27 ? -1 : x > 27 ? 1 : 0; }
      else if (f >= on && f < on + 2) snap = true;
    }
    if (!show) return;
    const yy = Math.max(4, y + oy);
    if (k === "s") sq(x + ox, yy, c); else tri(x + ox, yy, 13, c);
    if (snap) spark(x + (i % 2 ? 13 : 1), Math.max(7, y + 11), 2, "#fff09a");
  });
  if (f < 20) {
    if (f % 10 < 6) spark(12, 14 + (f >= 10 ? 8 : 0), 2, "#ffe466");
    if ((f + 5) % 10 < 6) spark(55, 12 + (f >= 10 ? 4 : 0), 2, "#80c0ff");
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
return magnet_tiles_16bit;
},
function(){
const tarai_bune_16bit = (() => {
  // たらい舟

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
  const WOOD = ["#4a2414", "#7c441e", "#ac6c2c", "#d49640", "#f4c06a"];
  const rock = Math.round(1.6 * Math.sin(a)), bob = Math.round(Math.sin(a * 2));
  // 水面
  ell(34, 51, 29, 11, ["#1a5c9c", "#2478bc", "#3096d4", "#46b4e4"]);
  for (let k = 0; k < 2; k++) {
    const p = (f / 24 + k * 0.5) % 1, rx = 22 + p * 6, ry = 8 + p * 2.5;
    for (let t = 0; t < TAU; t += 0.045)
      if (Math.sin(t * 5 + k) > -0.2) put(34 + rx * Math.cos(t), 50 + ry * Math.sin(t), p < 0.5 ? "#e0f8ff" : "#8cd8f4");
  }
  const cx = 34 + rock, cy = 37 + bob;
  // 桶の内側
  part(() => {
    ell(cx, cy, 22, 9, WOOD.slice(1));
    ell(cx, cy + 1, 19, 7, "#5c3018");
    ell(cx, cy + 2, 17, 5, "#7c441e");
  });
  // 漕ぎ手
  const hx = cx - 3 + Math.round(1.5 * Math.sin(a * 2 - 0.5));
  part(() => {
    poly([[cx - 12, cy + 4], [hx - 5, cy - 11], [hx + 5, cy - 11], [cx + 6, cy + 4]], ["#1c2a60", "#2c448c", "#4466b4", "#6890d8"]);
    line(hx - 4, cy - 10, hx + 1, cy - 4, "#fff0de");
    line(hx + 4, cy - 10, hx - 1, cy - 4, "#fff0de");
    rect(hx - 8, cy - 2, 13, 3, "#d02432");
  });
  part(() => ell(hx, cy - 18, 8, 7.5, ["#c89070", "#eab894", "#ffdcbc", "#fff0de"]));
  part(() => {
    poly([[hx - 9, cy - 18], [hx - 7, cy - 24], [hx, cy - 27], [hx + 7, cy - 24], [hx + 9, cy - 18], [hx + 5, cy - 21], [hx - 5, cy - 21]], ["#b8c4dc", "#dce4f4", "#ffffff"]);
    rect(hx - 6, cy - 23, 13, 1, "#2c448c");
  });
  for (const s of [-3, 3]) { rect(hx + s, cy - 19, 2, 3, K); put(hx + s, cy - 19, "#ffffff"); put(hx + s * 2, cy - 15, "#ff9a8a"); put(hx + s * 2 + 1, cy - 15, "#ff9a8a"); }
  line(hx, cy - 14, hx + 1, cy - 14, "#a3162a");
  // 桶の胴
  part(() => {
    area(cx - 22, cy, cx + 22, cy + 21, (x, y) => {
      const n = (x - cx) / 22;
      if (Math.abs(n) > 1) return null;
      const s = Math.sqrt(1 - n * n), top = cy + 8.6 * s;
      const n2 = (x - cx) / (22 - Math.max(0, y - cy - 6) * 0.35);
      if (y < top || Math.abs(n2) > 1 || y > cy + 12 + 9 * Math.sqrt(1 - n2 * n2)) return null;
      const ang = Math.asin(n2) + 0.35 * Math.sin(a);
      const seam = Math.abs((ang * 4.6 + 20) % 1) < 0.13;
      const v = s * 0.72 - n * 0.28 + 0.08;
      return pick(WOOD, seam ? v - 0.28 : v);
    });
    for (let x = cx - 22; x <= cx + 22; x++) {
      const n = (x - cx) / 22, s = Math.sqrt(Math.max(0, 1 - n * n));
      for (const o of [11, 17]) {
        const y = cy + Math.round(o + (o > 12 ? 2.5 : 0) * s - (o > 12 ? 2 : 0) + (o < 12 ? 1 : 0) * s);
        if (Math.abs(n) < 0.92 || o < 12) { put(x, y, n < -0.3 ? "#f8d868" : "#bc8a24"); put(x, y + 1, "#6a4210"); }
      }
      put(x, cy + Math.round(9 * s), "#f4c06a");
    }
  });
  // 櫂
  const sx = Math.sin(a * 2), ox = cx + 15 + Math.round(5 * sx), oy = cy + 16 + Math.round(2 * Math.cos(a * 2));
  part(() => {
    seg(hx + 2, cy - 9, ox, oy, 1.4, 1.4, WOOD.slice(2));
    seg(ox - (ox - hx - 2) * 0.2, oy - (oy - cy + 9) * 0.2, ox + 2, oy + 2, 2.2, 3.2, WOOD.slice(2));
  });
  part(() => { ell(hx + 6, cy - 6, 2.8, 2.6, ["#eab894", "#ffdcbc"]); seg(hx + 2, cy - 9, hx + 5, cy - 7, 2.2, 1.8, ["#2c448c", "#4466b4"]); });
  for (let i = 0; i < 5; i++) dot(ox - 4 + i * 2, oy + 2 - Math.round(Math.abs(Math.sin(a * 2 + i)) * 3), "#ffffff");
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
return tarai_bune_16bit;
},
function(){
const cave_dwelling_rock_16bit = (() => {
  // 奇岩の洞窟住居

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
  const ROCK = ["#8c6c64", "#b89c8c", "#dcc4a8", "#f2e2c4", "#fff6e0"];
  const CAP = ["#4a3034", "#6c4844", "#946858", "#b88c70"];
  const cone = (cx, top, base, w, tw) => part(() => {
    area(cx - w, top, cx + w, base, (x, y) => {
      const t = (y - top) / (base - top);
      const hw = tw + (w - tw) * Math.pow(t, 1.3) + 0.6 * Math.sin(y * 0.8);
      const n = (x - cx) / hw;
      if (Math.abs(n) > 1) return null;
      let v = Math.sqrt(1 - n * n * 0.8) * 0.7 - n * 0.38 + 0.12;
      if ((y + Math.round(2 * Math.sin(x * 0.35))) % 9 === 0) v -= 0.2;
      return pick(ROCK, v);
    });
  });
  const cap = (cx, y, rx, ry) => part(() => {
    poly([[cx - rx, y], [cx - rx * 0.3, y - ry], [cx + 1, y - ry - 1], [cx + rx, y - 1], [cx + rx - 2, y + 2], [cx - rx + 2, y + 2]], CAP);
  });
  cone(50, 24, 58, 12, 3); cap(50, 24, 6, 7);
  cone(15, 34, 58, 10, 3); cap(15, 34, 6, 6);
  cone(31, 15, 59, 17, 5); cap(31, 16, 9, 9);
  // 窓と扉
  const win = (x, y, w, h, i) => {
    const l = (f + i * 11) % 48;
    const c = l < 30 ? "#ffd04a" : l < 36 ? "#ff9c32" : "#ffe890";
    part(() => {
      rect(x, y + 1, w, h - 1, "#5a3840");
      rect(x + 1, y, w - 2, 1, "#5a3840");
      rect(x + 1, y + 1, w - 2, h - 2, c);
      rect(x + 1, y + h - 2, w - 2, 1, "#e07a18");
      line(x + Math.floor(w / 2), y + 1, x + Math.floor(w / 2), y + h - 2, "#7a4028");
    }, "#7c5c54");
  };
  win(28, 22, 7, 8, 0);
  win(21, 34, 6, 7, 1);
  win(36, 35, 6, 7, 2);
  win(48, 34, 5, 6, 3);
  win(13, 43, 5, 6, 4);
  part(() => {
    rect(27, 48, 10, 11, "#6a3420");
    ell(31.5, 48, 4.8, 4, "#6a3420");
    for (let x = 29; x < 36; x += 3) line(x, 46, x, 58, "#9c5830");
    rect(34, 52, 2, 2, "#ffcb3d");
  }, "#7c5c54");
  part(() => {
    ell(34, 58, 27, 3.5, ["#8c6c4c", "#b89468", "#dcbc88"]);
  });
  for (const [x, y] of [[8, 57], [44, 58], [58, 57]]) { put(x, y, "#5c8c3c"); put(x, y - 1, "#8cb850"); put(x + 1, y, "#8cb850"); }
  // 鳩
  const bird = (x, y, up) => {
    part(() => {
      ell(x, y, 3.2, 2.2, ["#8c94b0", "#c4cce0", "#ffffff"]);
      ell(x + 3, y - 1.5, 1.6, 1.6, ["#c4cce0", "#ffffff"]);
      poly([[x - 2, y], [x - 1, y + (up ? -6 : 5)], [x + 2, y]], ["#9ca4c4", "#dce4f4"]);
      line(x - 5, y, x - 3, y, "#8c94b0");
    });
    put(x + 3, y - 2, K); put(x + 5, y - 1, "#ff9c32");
  };
  bird(Math.round(14 + 3 * Math.sin(a)), Math.round(14 + 3 * Math.cos(a)), f % 12 < 6);
  bird(Math.round(52 - 3 * Math.sin(a)), Math.round(12 + 2 * Math.sin(a * 2)), (f + 6) % 12 < 6);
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
return cave_dwelling_rock_16bit;
},
function(){
const dragon_blood_tree_16bit = (() => {
  // 竜血樹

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
  const BARK = ["#4c3434", "#745850", "#9c8070", "#c0a890", "#e0ccb0"];
  BARK[1] = "#745850";
  const LEAF = ["#0f3a2c", "#1a5838", "#2c7c40", "#4ca448", "#84cc58"];
  const sw = Math.round(Math.sin(a));
  // 地面
  ell(34, 59, 20, 3.5, ["#8c6434", "#b4884c", "#d8ac68"]);
  part(() => {
    poly([[25, 60], [29, 52], [28, 40], [40, 40], [39, 52], [44, 60]], BARK);
  });
  // 枝分かれ
  const branch = (x0, y0, x1, y1, r) => part(() => seg(x0, y0, x1, y1, r, r * 0.65, BARK));
  for (const [mx, my, ex] of [[24, 34, 14], [30, 32, 26], [38, 32, 42], [44, 34, 54]]) {
    branch(34 + (mx - 34) * 0.3, 43, mx, my, 3.6);
    branch(mx, my, ex - 5 + sw, 24, 2.4);
    branch(mx, my, ex + 4 + sw, 23, 2.4);
    branch(mx, my, ex + sw, 22, 2);
  }
  // 傘状の樹冠
  part(() => {
    area(5, 5, 62, 30, (x, y) => {
      const nx = (x - 33.5 - sw) / 28;
      if (Math.abs(nx) > 1) return null;
      const top = 24 - 17 * Math.pow(1 - nx * nx, 0.55) + ((x + 1) % 4 < 2 ? 0 : 1);
      const bot = 25 - 3 * (1 - nx * nx) + ((x - sw) % 6 < 3 ? 2 : 0);
      if (y < top || y > bot) return null;
      const d = (y - top) / (bot - top + 1);
      return pick(LEAF, 0.9 - d * 0.75 - nx * 0.22);
    });
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 12; i++) {
        const x = 11 + i * 4 + (row % 2) * 2 + sw, y = 12 + row * 3;
        const nx = (x - 33.5) / 28;
        if (y < 25 - 17 * Math.pow(Math.max(0, 1 - nx * nx), 0.55) + 2) continue;
        const c = row < 2 ? "#a8e468" : "#4ca448";
        put(x, y, c); put(x - 1, y + 1, c); put(x + 1, y + 1, "#0f3a2c"); put(x, y + 1, c);
      }
  });
  // 傷と樹液
  part(() => {
    poly([[32, 45], [35, 44], [36, 49], [33, 50]], ["#8c0c20", "#c81c30", "#f04040"]);
  }, "#4c1420");
  put(33, 46, "#ff9a8a");
  const p = f % 24;
  if (p < 8) { rect(34, 50, 2, 1 + p / 3, "#c81c30"); }
  else if (p < 20) {
    const y = 51 + Math.round((p - 8) * (p - 8) / 18);
    dot(34, y, "#f04040"); dot(34, y + 1, "#c81c30"); dot(35, y + 1, "#c81c30"); dot(34, y - 1, "#ff9a8a");
  }
  rect(30, 59, p >= 18 ? 10 : 7, 1, "#c81c30");
  if (p >= 19 && p < 23) { dot(29, 57, "#f04040"); dot(41, 57, "#f04040"); }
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
return dragon_blood_tree_16bit;
},
function(){
const electric_eel_16bit = (() => {
  // デンキウナギ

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
  const BODY = ["#1c2c28", "#2e443a", "#466050", "#66846a", "#94ac88"];
  const OR = ["#a04810", "#d8701c", "#ff9c32", "#ffcc70"];
  const at = u => [13 + 45 * u, 30 + (5 + 11 * u) * Math.sin(u * TAU * 1.15 - a + 0.5)];
  const rad = u => u < 0.55 ? 7.6 - u * 2 : Math.max(1.4, 6.5 - (u - 0.55) * 12);
  // ひれ
  part(() => {
    for (let i = 44; i >= 6; i--) {
      const u = i / 44, p = at(u);
      ell(p[0], p[1] + rad(u) * 0.75, 2, rad(u) * 0.55 + 0.6 + Math.sin(i * 0.9 - a * 3) * 0.6, ["#24383c", "#3c5c5c", "#5c8480"]);
    }
  });
  part(() => {
    for (let i = 44; i >= 0; i--) {
      const u = i / 44, p = at(u);
      ell(p[0], p[1], rad(u), rad(u), BODY);
    }
    for (let i = 0; i < 11; i++) {
      const u = i / 44, p = at(u), r = rad(u);
      ell(p[0], p[1] + r * 0.55, 2.2, r * 0.35 * (1 - u), OR);
    }
    for (let i = 10; i < 40; i += 4) {
      const u = i / 44, p = at(u);
      put(p[0], p[1] - 1, "#94ac88"); put(p[0] + 1, p[1], "#1c2c28");
    }
  });
  // 頭
  const h = at(0);
  part(() => {
    ell(h[0], h[1], 8.5, 7, BODY);
    ell(h[0] - 1, h[1] + 3.5, 6.5, 3, OR);
    ell(h[0] + 7, h[1] + 5, 3, 1.6, ["#2e443a", "#466050"]);
  });
  const ex = Math.round(h[0]) - 3, ey = Math.round(h[1]) - 3;
  rect(ex, ey, 4, 4, "#ffffff"); rect(ex, ey + 1, 3, 3, K); put(ex, ey + 1, "#ffffff");
  line(h[0] - 8, h[1] + 1, h[0] - 2, h[1] + 2, K);
  put(h[0] - 1, h[1] + 1, "#ff8d69");
  // 電気の火花
  const step = Math.floor(f / 3);
  for (let k = 0; k < 5; k++) {
    const u = ((k * 0.21 + step * 0.13) % 1) * 0.9 + 0.08, p = at(u);
    const s = (k + step) % 2 ? -1 : 1;
    let x = p[0], y = p[1] + s * (rad(u) + 2);
    const pts = [[x, y], [x + 3, y + s * 2], [x, y + s * 4], [x + 3, y + s * 7]];
    for (let i = 1; i < 4; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      for (let j = 0; j <= 3; j++) {
        const px = Math.round(x0 + (x1 - x0) * j / 3), py = Math.round(y0 + (y1 - y0) * j / 3);
        if (px > 4 && px < 63 && py > 5 && py < 62) { dot(px, py, "#ffe440"); dot(px + 1, py, i === 1 ? "#ffffff" : "#ffb020"); }
      }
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
return electric_eel_16bit;
},
function(){
const wiener_schnitzel_16bit = (() => {
  // ウィーン風カツレツ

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
  const GOLD = ["#8c4410", "#bc6c18", "#e09428", "#f8bc48", "#ffe084"];
  const LEM = ["#c89008", "#f0c010", "#ffe030", "#fff684"];
  // 皿
  part(() => {
    ell(34, 44, 25, 18, ["#8c98bc", "#bcc8e0", "#e4ecf8", "#ffffff"]);
    ell(34, 44, 20, 14, ["#dce4f4", "#eef2fc", "#ffffff"]);
  });
  // 衣
  const w = Math.floor(f / 6) % 2;
  part(() => {
    area(4, 22, 64, 62, (x, y) => {
      const nx = (x - 33.5) / 26.8, ny = (y - 39) / 14.5, t = Math.atan2(ny, nx);
      const rim = 1 + 0.06 * Math.sin(t * 9 + a * 2) + 0.035 * Math.sin(t * 17 - a);
      const d = Math.sqrt(nx * nx + ny * ny) / rim;
      if (d > 0.985) return null;
      let v = 0.66 - nx * 0.2 - ny * 0.28 + 0.16 * Math.sin(x * 0.42 + y * 0.2) * Math.sin(y * 0.55 - x * 0.12 + w * 0.6);
      if (d > 0.84) v -= 0.22;
      return pick(GOLD, v);
    });
    for (let i = 0; i < 34; i++) {
      const x = 12 + (i * 17) % 45, y = 29 + (i * 11) % 23;
      put(x, y, i % 2 ? "#ffe084" : "#bc6c18");
      put(x + 1, y + 1, "#bc6c18");
    }
  });
  // 輪切りレモン
  const lemon = (cx, cy) => part(() => {
    ell(cx, cy + 1.5, 9, 6.5, "#d8a008");
    ell(cx, cy, 9, 6.5, LEM);
    ell(cx, cy, 7, 5, "#fffbd0");
    ell(cx, cy, 5.8, 4, "#ffe440");
    for (let k = 0; k < 6; k++) line(cx, cy, cx + 5.5 * Math.cos(k * TAU / 6 + 0.3), cy + 3.8 * Math.sin(k * TAU / 6 + 0.3), "#fffbd0");
    put(cx - 3, cy - 2, "#ffffff");
  });
  lemon(23, 40);
  for (const [x, y] of [[36, 47], [41, 45], [33, 34]]) { put(x, y, "#4ca448"); put(x + 1, y, "#2c7c40"); put(x + 1, y - 1, "#84cc58"); }
  // しぼる半切りレモン
  const sq = f % 24 < 8 ? 1 : 0;
  part(() => {
    area(34, 4, 60, 24, (x, y) => {
      const u = (x - 47) * 0.94 + (y - 15) * 0.34, v = -(x - 47) * 0.34 + (y - 15) * 0.94;
      const nx = u / (11 + sq * 0.5), ny = v / (10 - sq), d = nx * nx + ny * ny;
      if (v <= 0) return d <= 1 ? pick(LEM, lit(nx, ny, d)) : (Math.abs(u) > 10 && Math.abs(u) < 13 && v > -2 ? "#f0c010" : null);
      const e = nx * nx + (v / 5.5) * (v / 5.5);
      if (v < 1) return d <= 1 ? "#a86c08" : null;
      if (e > 1) return null;
      if (e > 0.76) return "#dc9c10";
      if (e > 0.5) return "#ffffff";
      return (Math.abs(u) + 2) % 4 < 1 ? "#fffbd0" : "#ffc81a";
    });
  });
  for (let k = 0; k < 3; k++) {
    const p = (f / 24 + k / 3) % 1;
    const x = 42 - Math.round(p * 4), y = 22 + Math.round(p * p * 14);
    dot(x, y, "#fff684"); dot(x, y + 1, "#ffe030"); dot(x + 1, y + 1, "#f0c010"); dot(x, y - 1, "#ffffff");
  }
  if (f % 16 < 7) spark(54, 30, 2, "#ffe084");
  if ((f + 8) % 16 < 7) spark(11, 29, 2, "#ffe084");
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
return wiener_schnitzel_16bit;
},
function(){
const juggler_street_16bit = (() => {
  // 大道芸のジャグラー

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
  const SKIN = ["#c87c5c", "#eca880", "#ffd0a8", "#ffe8cc"];
  const bob = Math.round(Math.sin(a * 3));
  const cols = [["#8c1430", "#d42c3c", "#ff6a58", "#ffb0a0"], ["#14308c", "#2458cc", "#3c8cf4", "#a0d4ff"], ["#1f6c38", "#30a048", "#60d060", "#c0f4a0"]];
  const clubs = back => cols.forEach((c, i) => {
    const t = (f / 48 + i / 3 + 0.08) % 1;
    if ((t >= 0.75) !== back) return;
    const u = back ? (t - 0.75) * 4 : t / 0.75;
    const x = back ? 54 - 40 * u : 14 + 40 * u;
    const y = back ? 37 + 8 * Math.sin(u * Math.PI) : 37 - 25 * Math.sin(u * Math.PI);
    const r = t * TAU * 3 - 0.8, ux = Math.cos(r), uy = Math.sin(r);
    part(() => {
      seg(x - ux * 6, y - uy * 6, x, y, 1.1, 1.4, ["#b8c4dc", "#ffffff"]);
      seg(x - ux, y - uy, x + ux * 5, y + uy * 5, 2.2, 3.2, c);
      ell(x + ux * 2, y + uy * 2, 1.3, 1.3, "#ffffff");
      ell(x - ux * 6, y - uy * 6, 1.6, 1.6, c);
    });
  });
  ell(34, 60, 18, 2.5, "#8890b0");
  clubs(true);
  // 脚
  part(() => {
    for (const s of [-1, 1]) seg(34 + s * 4, 48, 34 + s * 7, 57, 3.6, 3, ["#1c2450", "#2c387c", "#4454a8"]);
  });
  part(() => {
    for (const s of [-1, 1]) ell(34 + s * 9, 58, 5, 2.8, ["#3a1810", "#6c3020", "#a05030"]);
  });
  // 胴と縞ベスト
  part(() => poly([[25, 37 + bob], [43, 37 + bob], [42, 50], [26, 50]], ["#c8d0e4", "#eef2fc", "#ffffff"]));
  part(() => {
    for (const s of [-1, 1]) {
      area(25, 37 + bob, 43, 50, (x, y) => {
        const d = (x - 34) * s;
        if (d < 1 + Math.max(0, 43 + bob - y) * 0.45 || d > 9) return null;
        return x % 4 < 2 ? (s < 0 ? "#f04040" : "#c81c30") : (s < 0 ? "#ffcb3d" : "#cf8d1e");
      });
    }
  });
  rect(27, 48, 15, 2, "#6c3020"); rect(33, 48, 3, 2, "#ffcb3d");
  // 頭
  part(() => ell(34, 29 + bob, 8.5, 8, SKIN));
  part(() => {
    ell(34, 23 + bob, 10, 2.5, ["#14402c", "#1f6c48", "#30986c"]);
    poly([[28, 23 + bob], [29, 17 + bob], [39, 17 + bob], [40, 23 + bob]], ["#14402c", "#1f6c48", "#30986c", "#50c090"]);
    rect(29, 21 + bob, 11, 2, "#ffcb3d");
  });
  for (const s of [-3, 2]) { rect(34 + s, 27 + bob, 2, 3, K); put(34 + s, 27 + bob, "#ffffff"); }
  rect(27, 31 + bob, 2, 1, "#ff8d8a"); rect(39, 31 + bob, 2, 1, "#ff8d8a");
  line(32, 33 + bob, 36, 33 + bob, "#8c2030"); line(33, 34 + bob, 35, 34 + bob, "#ff6a58");
  rect(33, 31 + bob, 3, 2, "#e86860");
  // 腕
  for (const s of [-1, 1]) {
    const hy = 42 + Math.round(2.5 * Math.sin(a * 3 + (s > 0 ? Math.PI : 0)));
    part(() => { seg(34 + s * 8, 39 + bob, 34 + s * 13, 45, 2.8, 2.4, ["#c8d0e4", "#eef2fc", "#ffffff"]); seg(34 + s * 13, 45, 34 + s * 18, hy, 2.4, 2, ["#c8d0e4", "#eef2fc", "#ffffff"]); });
    part(() => ell(34 + s * 19, hy, 3, 3, SKIN));
  }
  clubs(false);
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
return juggler_street_16bit;
},
function(){
const moon_phase_model_16bit = (() => {
  // 月の満ち欠け模型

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
  const BRASS = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  // 台
  ell(34, 57, 19, 5.5, WOOD.slice(0, 3));
  part(() => ell(34, 55, 19, 5, WOOD.slice(1)));
  part(() => cyl(32, 33, 5, 23, BRASS));
  // 円盤
  part(() => {
    ell(34, 36, 24, 14, ["#1c2450", "#2c387c", "#3c4c98"]);
  });
  for (let t = 0; t < TAU; t += 0.11) put(34 + 21 * Math.cos(t), 35 + 12 * Math.sin(t), "#8c9cd8");
  const balls = [];
  for (let i = 0; i < 8; i++) {
    const t = a + i * TAU / 8 + Math.PI / 2;
    balls.push({ t, x: 34 + 24 * Math.cos(t), y: 29 + 18 * Math.sin(t), i });
  }
  balls.sort((p, q) => p.y - q.y);
  const ball = b => {
    const front = Math.sin(b.t);
    line(34, 36, b.x, b.y + 7, "#cf8d1e");
    part(() => seg(b.x, b.y + 4, b.x, b.y + 8, 1.2, 1.6, BRASS));
    part(() => {
      const r = 4.6 + front * 0.4;
      area(b.x - r, b.y - r, b.x + r, b.y + r, (x, y) => {
        const nx = (x - b.x) / r, ny = (y - b.y) / r, d = nx * nx + ny * ny;
        if (d > 1) return null;
        const nz = Math.sqrt(1 - d);
        const l = -nx * Math.cos(b.t) - nz * Math.sin(b.t);
        if (l > 0.02) return pick(["#c0b484", "#e8dcac", "#fff4cc", "#ffffff"], l * 0.5 + 0.5 - ny * 0.3);
        return pick(["#1c1830", "#34304c", "#4c4868"], 0.55 - nx * 0.3 - ny * 0.4);
      });
    });
  };
  balls.filter(b => b.y < 30).forEach(ball);
  // 中央の灯り
  const glow = Math.floor(f / 4) % 2;
  for (let k = 0; k < 8; k++) {
    const t = k * TAU / 8 + 0.39;
    for (let r = 9; r < 11 + glow; r++) put(34 + r * Math.cos(t), 29 + r * Math.sin(t), "#ffcb3d");
  }
  part(() => {
    ell(34, 29, 6.5, 6.5, ["#ff9c32", "#ffcb3d", "#ffe466", "#fff8c0", "#ffffff"]);
    rect(31, 35, 7, 3, "#cf8d1e");
    rect(31, 35, 7, 1, "#fff09a");
  }, "#a85a10");
  balls.filter(b => b.y >= 30).forEach(ball);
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
return moon_phase_model_16bit;
},
function(){
const blood_collection_tubes_16bit = (() => {
  // 採血管スタンド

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
  const WHITE = ["#8c98bc", "#bcc8e0", "#e4ecf8", "#ffffff"];
  const caps = [["#6c0c58", "#a81c84", "#e040ac", "#ff94d8"], ["#0c5c38", "#189854", "#34cc74", "#98f4b4"], ["#14308c", "#2458cc", "#3c8cf4", "#a0d4ff"], ["#6c0c58", "#a81c84", "#e040ac", "#ff94d8"]];
  const tube = (cx, cy, ang, c, slosh) => part(() => {
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    const P = s => [cx + ux * s, cy + uy * s];
    const t = P(12), b = P(-15);
    seg(b[0], b[1], t[0], t[1], 3.6, 3.6, ["#8cb0d0", "#bcdcf0", "#e0f4ff", "#ffffff"]);
    const l = P(-1 + slosh);
    seg(b[0], b[1], l[0], l[1], 2.7, 2.7, ["#5c0818", "#8c0c24", "#b81830", "#e03c48"]);
    const m0 = P(3), m1 = P(8);
    seg(m0[0], m0[1], m1[0], m1[1], 2.7, 2.7, "#f4f8ff");
    for (const s of [4, 7]) { const q = P(s); line(q[0] - 2 * Math.cos(ang), q[1] - 2 * Math.sin(ang), q[0] + Math.cos(ang), q[1] + Math.sin(ang), "#4c5878"); }
    const h0 = P(13), h1 = P(18);
    seg(h0[0], h0[1], h1[0], h1[1], 4.3, 4.3, c);
    const e = P(13);
    line(e[0] - 3 * Math.cos(ang), e[1] - 3 * Math.sin(ang), e[0] + 3 * Math.cos(ang), e[1] + 3 * Math.sin(ang), c[0]);
    put(cx - 2, cy - 8, "#ffffff");
  });
  // 台の奥
  part(() => {
    box(7, 36, 54, 6, WHITE);
    for (const x of [8, 57]) box(x, 38, 4, 20, WHITE);
  });
  // 抜けて混ぜる一本
  let lift = 0, ang = 0;
  if (f >= 6 && f < 14) lift = (f - 6) / 8;
  else if (f >= 14 && f < 38) { lift = 1; ang = 0.7 * Math.sin((f - 14) / 24 * TAU * 2); }
  else if (f >= 38 && f < 46) lift = 1 - (f - 38) / 8;
  const xs = [16, 28, 40, 52];
  [0, 2, 3].forEach(i => tube(xs[i], 36, 0, caps[i], 0));
  tube(xs[1] + Math.round(ang * 2), 36 - Math.round(lift * 12), ang, caps[1], Math.sin(a * 6) * lift);
  // 台の前面
  part(() => {
    box(6, 45, 56, 8, WHITE);
    for (let i = 0; i < 4; i++) { rect(xs[i] - 4, 46, 9, 2, "#8c98bc"); }
    rect(9, 50, 50, 1, "#3c8cf4");
  });
  part(() => box(6, 56, 56, 5, WHITE));
  if (f >= 16 && f < 36 && f % 8 < 5) { spark(10, 14, 2, "#98f4b4"); spark(47, 10, 1, "#98f4b4"); }
  else if (f % 24 < 8) spark(58, 28, 2, "#a0d4ff");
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
return blood_collection_tubes_16bit;
},
function(){
const cochlea_inner_ear_16bit = (() => {
  // 内耳のうずまき管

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
  const PINK = ["#8c3454", "#bc5474", "#e47c94", "#ffa8b4", "#ffd4d4"];
  // 三半規管
  const ring = (cx, cy, rx, ry, rot) => part(() => {
    for (let t = 0; t < TAU; t += 0.12) {
      const u = rx * Math.cos(t), v = ry * Math.sin(t);
      ell(cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot), 2.4, 2.4, PINK);
    }
  });
  ring(19, 17, 7, 10, -0.2);
  ring(14, 29, 8.5, 6, 0.1);
  ring(29, 20, 9, 6, 0.6);
  part(() => { ell(24, 32, 8, 8, PINK); seg(24, 34, 36, 42, 5.5, 5.5, PINK); });
  // うずまき管
  const C = [41, 40];
  const sp = u => {
    const r = 17 - 15 * u, t = Math.PI * 0.95 + u * TAU * 2.35;
    return [C[0] + r * Math.cos(t) + u * 0.5, C[1] + r * Math.sin(t) * 0.93];
  };
  part(() => ell(C[0] + 1, C[1] + 1, 20, 19, PINK));
  for (let i = 0; i <= 110; i++) {
    const u = i / 110, p = sp(u);
    const w = 4.6 * (1 - u * 0.65);
    ell(p[0], p[1], w, w, PINK.slice(1));
  }
  // 渦の溝
  for (let i = 0; i <= 420; i++) {
    const u = i / 420, r = 17 - 15 * u - 3.8 * (1 - u * 0.6), t = Math.PI * 0.95 + u * TAU * 2.35;
    if (r > 0.5) put(C[0] + r * Math.cos(t), C[1] + r * Math.sin(t) * 0.93, "#8c3454");
  }
  // 奥へ伝わる音の粒
  for (let k = 0; k < 3; k++) {
    const u = (f / 48 + k / 3) % 1;
    for (let j = 3; j >= 0; j--) {
      const q = u - j * 0.022;
      if (q < 0) continue;
      const p = sp(q);
      if (j) ell(p[0], p[1], 1.4, 1.4, j === 1 ? "#ffe466" : "#ffb45c");
      else { ell(p[0], p[1], 2.5, 2.5, ["#ffcb3d", "#fff09a", "#ffffff"]); spark(p[0], p[1], 3, "#fff09a"); }
    }
  }
  // 入ってくる音
  for (let k = 0; k < 3; k++) {
    const on = Math.floor(f / 4) % 3 === k, x = 7 + k * 4;
    path([[x, 45 - k], [x + 2, 49 - k], [x + 2, 53 - k], [x, 57 - k]].map(p => p), on ? "#3fa8ff" : "#90a8d0");
    for (const [u, v] of [[x, 45 - k], [x + 2, 49 - k], [x + 2, 53 - k], [x, 57 - k]]) dot(u + 1, v, on ? "#a0e0ff" : "#90a8d0");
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
return cochlea_inner_ear_16bit;
}
]);
