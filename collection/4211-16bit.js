window.pixelBatch("4211-16bit",[
function(){
const nightjar_bird_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function noise(x, y) { return (((x * 374761 + y * 668265) ^ (x * y * 2246)) >>> 3) % 100; }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const feather = ["#33241f", "#574034", "#7d604a", "#a5876a", "#cfb490", "#eddcb8"];
    const bark = (shift = 0) => (x, y, nx, ny) => {
      const v = noise(x >> 1, y);
      let k = Math.floor((-0.45 * (nx || 0) - 0.55 * (ny || 0) + 0.7 * Math.sqrt(Math.max(0, 1 - (nx || 0) ** 2 - (ny || 0) ** 2))) * 5) + shift;
      k += v < 24 ? -2 : v > 76 ? 2 : 0;
      return feather[Math.max(0, Math.min(5, k))];
    };
    const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
    part(() => {
      seg(8, 62, 64, 53, 4.5, 3.8, wood);
      seg(19, 61, 13, 68, 2.5, 1.5, wood);
      for (let x = 8; x < 64; x += 7) line(x, 62 - (x - 5) * 0.15, x + 3, 62 - (x - 5) * 0.15, "#3a2418");
    });
    part(() => { ell(10, 67, 4, 2.2, ["#2f5a22", "#4e8a32", "#88bc52"]); });
    part(() => {
      poly([[5, 59], [20, 41], [29, 52], [11, 62]], (x, y) => ((x + y * 2) % 9 < 3 ? "#33241f" : (x + y) % 5 === 0 ? "#cfb490" : "#7d604a"));
    });
    const br = Math.round(Math.sin(ph * 2) * 0.6 + 0.4);
    part(() => ell(33, 46 - br, 23, 12 + br, bark(0)));
    part(() => {
      poly([[20, 41 - br], [36, 37 - br], [47, 46], [38, 55], [13, 57], [4, 60]], bark(-1));
      for (let k = 0; k < 4; k++) line(14 + k * 7, 55 - k * 2, 27 + k * 6, 45 + k, k % 2 ? "#eddcb8" : "#33241f");
    });
    part(() => ell(49, 36, 16, 14, bark(1)));
    for (let x = 37; x < 56; x += 2) put(x, 25 + (x % 6 === 1 ? 1 : 0), "#33241f");
    part(() => poly([[35, 27], [33, 19], [41, 24]], feather.slice(1, 4)));
    line(39, 45, 59, 47, "#eddcb8"); line(40, 46, 56, 48, "#eddcb8");
    const open = Math.max(0, Math.min(1, (f - 6) / 3, (42 - f) / 3));
    const m = Math.max(0, Math.min(1, (f - 16) / 5, (36 - f) / 5));
    // 目
    if (open < 0.3) {
      line(46, 33, 49, 35, K); line(49, 35, 53, 35, K); line(53, 35, 55, 33, K);
      line(47, 31, 53, 30, "#eddcb8");
    } else {
      const ry = 6 * open;
      ell(50, 32, 6.5, ry + 0.8, K);
      ell(50, 32, 5.2, ry - 0.3, "#ffb21e");
      ell(50.5, 32, 3.2, Math.max(1, ry - 2), K);
      if (open > 0.7) { ell(48.5, 30, 1.2, 1.2, "#ffffff"); put(52, 34, "#ffffff"); }
    }
    // 大きな口
    const up = m * 6, dn = m * 8;
    if (m > 0) {
      part(() => {
        poly([[45, 41], [67, 39 - up], [64, 41 + dn], [52, 44 + dn * 0.5]], "#7a1c30");
        poly([[50, 42], [62, 40 - up * 0.4], [62, 40 + dn * 0.7], [54, 43 + dn * 0.4]], "#ff7a8a");
      });
    }
    part(() => poly([[53, 37], [62, 35 - up], [69, 38 - up], [68, 41 - up], [62, 40 - up * 0.8], [46, 42]], ["#3a2a24", "#6a5040", "#a08468"]));
    if (m > 0) part(() => poly([[45, 41], [52, 44 + dn * 0.6], [66, 40 + dn], [58, 45 + dn], [48, 45 + dn * 0.4]], ["#574034", "#a5876a", "#cfb490"]));
    else line(46, 42, 66, 40, K);
    put(64, 37 - up, K);
    line(55, 36, 64, 29, "#33241f"); line(58, 37, 66, 33, "#33241f");
    part(() => { seg(30, 56, 30, 60, 1.2, 1.2, "#d99a7a"); seg(42, 56, 43, 58, 1.2, 1.2, "#d99a7a"); }, "#5c2a20");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nightjar_bird_16bit;
},
function(){
const serval_cat_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const fur = ["#8a4c14", "#bd7822", "#e6a438", "#f9c65a", "#ffe192"];
    const cream = ["#c9a67c", "#e8cfa6", "#fdeccb", "#fff8e8"];
    const spot = "#2e1a14";
    const spots = (list, rx = 1.6, ry = 1.3) => list.forEach(p => ell(p[0], p[1], rx, ry, spot));
    const tw = Math.max(0, Math.sin(ph * 3)) * (f % 48 < 32 ? 1 : 0);
    const tip = [63 + Math.round(tw * 2), 40 - Math.round(tw * 4)];
    part(() => {
      chain([[47, 62], [58, 64], [64, 57]], 3.8, 3.2, fur);
      chain([[64, 57], [66, 48], tip], 3.2, 2.6, fur);
    });
    spots([[55, 63], [63, 59], [65, 51]], 1.3, 2);
    ell(tip[0], tip[1], 2.4, 3, spot);
    part(() => ell(45, 54, 14, 12, fur));
    spots([[46, 46], [52, 50], [55, 56], [48, 54], [42, 50], [50, 60]]);
    part(() => ell(51, 65, 7, 3, cream));
    part(() => ell(33, 46, 13, 15, fur));
    ell(31, 45, 6, 10, "#fdeccb"); ell(31, 41, 4, 5, "#fff8e8");
    spots([[23, 44], [25, 51], [40, 42], [42, 49], [38, 55], [22, 37], [39, 36]]);
    for (const x of [26, 39]) {
      part(() => { seg(x, 48, x - 1, 65, 4.6, 3.6, fur); ell(x - 1, 66, 4.6, 3, cream); });
      spots([[x - 1, 52], [x + 1, 57], [x - 2, 61]], 1.2, 1);
      line(x - 2, 66, x - 2, 68, "#8a4c14"); line(x + 1, 66, x + 1, 68, "#8a4c14");
    }
    // 大きな耳
    const rot = Math.max(-1, Math.min(1, Math.sin(ph) * 1.8));
    function ear(base1, base2, apex, inner) {
      part(() => {
        const mid1 = [(base1[0] + apex[0]) / 2 - 3, (base1[1] + apex[1]) / 2 - 1];
        const mid2 = [(base2[0] + apex[0]) / 2 + 3, (base2[1] + apex[1]) / 2 - 1];
        poly([base1, mid1, [apex[0] - 2, apex[1]], [apex[0] + 2, apex[1]], mid2, base2], fur);
        poly([[base1[0] + 3, base1[1] - 1], [apex[0] - 2 + inner, apex[1] + 6], [apex[0] + 2 + inner, apex[1] + 6], [base2[0] - 3, base2[1] - 1]], "#f09a92");
        poly([[apex[0] - 3, apex[1] + 4], [apex[0], apex[1]], [apex[0] + 3, apex[1] + 4]], spot);
        line(base1[0] + 4, base1[1] - 2, apex[0] - 1 + inner, apex[1] + 8, "#fff8e8");
      });
    }
    ear([16, 24], [30, 17], [14, 4], 1);
    ear([36, 17], [50, 24], [52 + Math.round(rot * 5), 4 + Math.round(Math.abs(rot) * 2)], Math.round(-rot * 3));
    part(() => ell(33, 27, 14.5, 12, fur));
    ell(28.5, 32.5, 6, 4.5, "#fff8e8"); ell(37.5, 32.5, 6, 4.5, "#fff8e8");
    ell(33, 36, 5, 3, "#fdeccb");
    const blink = f % 48 > 44;
    for (const x of [26, 40]) {
      if (blink) { line(x - 3, 25, x + 3, 25, spot); continue; }
      ell(x, 25, 3.8, 3.2, spot);
      ell(x, 25, 2.8, 2.3, "#c8e040");
      line(x, 23, x, 27, spot);
      put(x - 1, 24, "#ffffff");
    }
    poly([[30, 30], [36, 30], [33, 33]], "#d85a6a");
    line(33, 33, 33, 35, spot); line(33, 35, 30, 36, spot); line(33, 35, 36, 36, spot);
    line(29, 27, 30, 31, spot); line(37, 27, 36, 31, spot);
    line(30, 17, 31, 22, spot); line(36, 17, 35, 22, spot); line(33, 16, 33, 19, spot);
    spots([[22, 29], [44, 29], [24, 33], [42, 33]], 1, 1);
    for (const p of [[25, 33, 16, 32], [25, 35, 17, 37], [41, 33, 50, 32], [41, 35, 49, 37]]) line(p[0], p[1], p[2], p[3], "#ffffff");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return serval_cat_16bit;
},
function(){
const fossa_animal_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const fur = ["#5a2414", "#83381a", "#ab5222", "#cf7032", "#ee9a54"];
    const dark = ["#461c12", "#652a16", "#86391c"];
    const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
    const bob = Math.round(Math.sin(ph * 4) * 0.8);
    const sway = Math.sin(ph * 2);
    part(() => chain(bez([22, 37 + bob], [4 + sway * 2, 38], [13 + sway * 5, 10 - sway * 2], 14), 5.5, 3, fur));
    function leg(x, y, off, col) {
      const s = Math.sin(ph * 4 + off), lift = Math.max(0, Math.cos(ph * 4 + off)) * 3;
      const fx = x + s * 4, fy = 57 - (fx - 36) * 0.1 - lift;
      part(() => {
        chain([[x, y + bob], [x + s * 1.5 - 1, (y + fy) / 2 + 2], [fx, fy]], 4.6, 2.6, col);
        ell(fx + 2, fy, 4, 2.4, col);
      });
    }
    leg(27, 40, Math.PI, dark);
    leg(48, 40, 0, dark);
    part(() => {
      seg(7, 62, 63, 56, 4, 4, wood);
      seg(54, 58, 62, 66, 2.6, 1.6, wood);
      for (let x = 7; x < 66; x += 8) line(x, 62 - x * 0.1, x + 3, 62 - x * 0.1, "#3a2418");
    });
    part(() => ell(62, 66, 4.5, 2.5, ["#2f5a22", "#4e8a32", "#88bc52"]));
    part(() => {
      seg(25, 37 + bob, 46, 37 + bob, 10, 9.5, fur);
      seg(44, 36 + bob, 54, 29 + bob, 8.5, 6.5, fur);
    });
    line(28, 45 + bob, 44, 45 + bob, "#ee9a54"); line(31, 46 + bob, 41, 46 + bob, "#f9bc7c");
    leg(23, 40, 0, fur);
    leg(45, 41, Math.PI, fur);
    const hy = bob;
    for (const e of [[50, 18], [61, 18]]) {
      part(() => { ell(e[0], e[1] + hy, 4.8, 5, fur); ell(e[0], e[1] + 0.5 + hy, 2.6, 3, "#f2a48a"); });
    }
    part(() => { ell(56, 27 + hy, 10, 9, fur); ell(63, 31 + hy, 6.5, 4.8, fur); });
    ell(62, 33 + hy, 5, 2.6, "#f6c896");
    part(() => ell(66, 29.5 + hy, 2.2, 2, ["#2a1418", "#4a2a30", "#7a5058"]));
    ell(58, 25 + hy, 2.8, 2.8, K); ell(58, 25 + hy, 1.9, 1.9, "#ffc22e"); put(58, 25 + hy, K); put(58, 26 + hy, K); put(57, 24 + hy, "#ffffff");
    line(61, 34 + hy, 66, 33 + hy, "#5a2414");
    line(61, 32 + hy, 66, 36 + hy, "#ffe6cc"); line(61, 33 + hy, 64, 39 + hy, "#ffe6cc");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return fossa_animal_16bit;
},
function(){
const emperor_tamarin_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const grey = ["#34323e", "#4e4c5c", "#6c6a7c", "#908ea2", "#bab8c8"];
    const rust = ["#6a200e", "#983416", "#c4501e", "#e8762c", "#ffa152"];
    const white = ["#a9aecb", "#cfd4ea", "#eef1fb", "#ffffff"];
    const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
    const sw = Math.sin(ph);
    const tilt = 0.24 * Math.max(-1, Math.min(1, Math.sin(ph) * 1.7));
    const R = (x, y) => {
      const dx = x - 34, dy = y - 34;
      return [34 + dx * Math.cos(tilt) - dy * Math.sin(tilt), 34 + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
    };
        part(() => {
      seg(8, 58, 62, 55, 3.6, 3.6, wood);
      for (let x = 9; x < 62; x += 9) line(x, 58, x + 3, 58, "#3a2418");
    });
    part(() => { ell(11, 52, 5, 3, ["#2f5a22", "#4e8a32", "#88bc52"]); ell(12, 63, 4, 2.6, ["#2f5a22", "#4e8a32", "#88bc52"]); });
    part(() => ell(36, 44, 13, 13, grey));
    ell(35, 46, 6, 8, "#a8a4b6");
    part(() => {
      chain(bez([43, 50], [66, 40], [59 + sw * 2, 58], 10), 4.4, 3.8, rust);
      chain(bez([59 + sw * 2, 58], [55 + sw * 4, 70], [46 + sw * 6, 66], 8), 3.8, 2.6, rust);
    });
    for (const x of [23, 49]) part(() => { ell(x, 50, 7, 7, grey); ell(x + (x < 36 ? 1 : -1), 56, 5, 2.8, rust.slice(0, 3)); });
    for (const x of [29, 43]) part(() => { seg(x, 40, x + (x < 36 ? 1 : -1), 54, 3.6, 2.6, grey); ell(x + (x < 36 ? 1 : -1), 55.5, 3.4, 2.4, ["#24222c", "#3a3844", "#5a5868"]); });
    const at = (x, y, rx, ry, col) => { const p = R(x, y); ell(p[0], p[1], rx, ry, col); };
    for (const x of [21, 47]) part(() => { at(x, 16, 5, 5, grey); at(x, 16, 2.4, 2.8, "#d8a0a0"); });
    part(() => at(34, 23, 14, 12.5, grey));
    at(34, 15, 6, 3, "#4e4c5c");
    part(() => at(34, 27, 9, 7.5, ["#3a2a34", "#584450", "#7a6270"]), "#2a2030");
    for (const x of [29, 39]) {
      const p = R(x, 23);
      ell(p[0], p[1], 2.8, 2.8, K); ell(p[0], p[1], 1.6, 1.8, "#4a2410");
      put(p[0] - 1, p[1] - 1, "#ffffff");
    }
    const n = R(34, 27);
    ell(n[0], n[1], 2.4, 1.5, "#1c141c");
    const lag = Math.sin(ph - 0.8) * 4;
    for (const d of [-1, 1]) {
      const a = R(34 + d * 2, 30), b = R(34 + d * 17, 27);
      const c = [34 + d * 18 + lag * 0.8, 50 - d * lag * 0.5];
      part(() => {
        chain(bez(a, b, c, 12), 3.2, 1, white);
        chain(bez(R(34 + d * 2, 31), R(34 + d * 11, 34), [34 + d * 12 + lag * 0.6, 45], 8), 2, 0.6, white);
      }, "#55587a");
    }
    const m = R(34, 33.5);
    line(m[0] - 2, m[1], m[0] + 2, m[1], "#2a1620");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return emperor_tamarin_16bit;
},
function(){
const thorny_devil_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sand = ["#8a5222", "#bd8034", "#e2ac54", "#f5d07e", "#ffeab0"];
    const red = ["#6a2416", "#98381e", "#c0562a", "#e27c3e"];
    const rock = [0, 1, 2, 2, 1, 0, -1, -1][(f >> 1) % 8];
    const step = Math.max(0, Math.sin(ph)) * 4, x0 = Math.round(Math.sin(ph / 1) * 1);
    const dx = rock + x0;
    part(() => ell(36, 63, 30, 5, ["#a8783c", "#d4a75c", "#ecc97e", "#f8dfa0"]));
    for (let i = 0; i < 22; i++) put(8 + (i * 13) % 57, 61 + (i * 5) % 6, i % 2 ? "#a8783c" : "#fff0c0");
    function cone(x, y, ax, ay, w, col = sand) {
      part(() => {
        const vx = ax - x, vy = ay - y, l = Math.hypot(vx, vy) || 1;
        const px = -vy / l * w, py = vx / l * w;
        poly([[x + px, y + py], [ax, ay], [x - px, y - py]], col.slice(1, 4));
        put(ax, ay, "#fff6d8");
      });
    }
    function leg(x, y, fx, lift, col) {
      part(() => {
        chain([[x + dx, y], [(x + fx) / 2 + dx + (fx > x ? 3 : -3), y + 3 - lift], [fx, 61 - lift]], 4, 2.6, col);
        for (let k = -3; k <= 3; k += 3) line(fx, 61 - lift, fx + k + 1, 64 - lift, "#6a3416");
      });
    }
    leg(24, 47, 25, 4 - step, red);
    leg(45, 46, 51, step, red);
    part(() => chain(bez([22 + dx, 45], [11 + dx, 50], [8, 32 - Math.abs(rock)], 10), 7, 1.6, sand));
    cone(10 + dx / 2, 45, 6, 44, 2.5); cone(13 + dx / 2, 42, 9, 35, 2.8);
    for (const s of [[20, 36, 15, 24], [28, 32, 25, 19], [37, 31, 38, 18], [45, 34, 49, 23]]) cone(s[0] + dx, s[1], s[2] + dx, s[3], 4.5, red);
    part(() => ell(33 + dx, 43, 20, 13.5, (x, y, nx, ny) => {
      const v = Math.sin((x - dx) * 0.42) + Math.sin(y * 0.55 + (x - dx) * 0.14);
      return tone(v > 0.45 ? red : sand, nx, ny);
    }));
    for (const s of [[21, 40, 17, 33], [30, 37, 28, 28], [40, 38, 41, 29], [25, 47, 20, 43], [35, 46, 33, 38], [45, 47, 46, 40], [30, 54, 27, 49], [40, 53, 40, 47], [16, 45, 12, 40]]) cone(s[0] + dx, s[1], s[2] + dx, s[3], 3, s[0] % 2 ? red : sand);
    cone(56 + dx, 31, 57 + dx, 19, 3.5, red);
    part(() => { ell(53 + dx, 39, 10, 8.5, sand); ell(61 + dx, 42, 6.5, 5, sand); });
    cone(50 + dx, 33, 45 + dx, 25, 3);
    cone(60 + dx, 36, 66 + dx, 28, 2.5);
    ell(56 + dx, 37, 3, 3, K); ell(56 + dx, 37, 2, 2, "#ffcc30"); put(56 + dx, 37, K); put(55 + dx, 36, "#ffffff");
    line(59 + dx, 45, 66 + dx, 43, "#6a2416"); put(65 + dx, 40, "#6a2416");
    line(46 + dx, 42, 52 + dx, 45, "#c0562a");
    leg(21, 49, 16, step, sand);
    leg(43, 50, 46, 4 - step, sand);
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thorny_devil_16bit;
},
function(){
const soft_shell_turtle_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const shell = ["#2f3a18", "#4a5a24", "#677a32", "#88993f", "#b4be62"];
    const skin = ["#3c4a1c", "#5e702c", "#859a3e", "#aebc58", "#d8da88"];
    const belly = ["#b09850", "#d8c272", "#f2e2a0"];
    const e = Math.max(0, Math.min(1, 0.5 - 0.8 * Math.cos(ph)));
    function flipper(x, y, a, b, col) {
      part(() => {
        chain([[x, y], [a, b]], 4.5, 3.2, col);
        poly([[a - 3, b - 3], [a + 6, b - 2], [a + 9, b + 4], [a + 4, b + 3], [a + 3, b + 6], [a - 1, b + 3], [a - 5, b + 5], [a - 4, b]], col.slice(1, 4));
        for (const k of [-3, 2, 6]) put(a + k, b + 5 - (k > 3 ? 1 : 0), "#fdf4c8");
      });
    }
    flipper(17, 52, 11, 59, skin.slice(0, 4));
    flipper(40, 52, 45, 59, skin.slice(0, 4));
    part(() => chain([[8, 50], [5, 54]], 3, 1, skin));
    const hx = 51 + Math.round(e * 6), hy = 37 - Math.round(e * 14);
    part(() => chain(bez([42, 47], [52, 45 - e * 4], [hx - 1, hy + 2], 10), 7, 5, skin));
    line(45, 50, hx - 1, hy + 7, "#f2e2a0");
    part(() => { ell(hx, hy, 7, 6, skin); seg(hx + 4, hy + 0.5, hx + 10, hy + 1.5, 3, 1.8, skin); });
    ell(hx + 1, hy - 2, 2.4, 2.4, "#ffd84a"); ell(hx + 1.5, hy - 2, 1.3, 1.6, K); put(hx + 1, hy - 3, "#ffffff");
    put(hx + 10, hy + 1, K);
    line(hx + 1, hy + 3, hx + 8, hy + 3, "#2f3a18");
    line(hx - 6, hy, hx - 2, hy - 3, "#2f3a18");
    part(() => ell(28, 51, 24, 9, belly));
    part(() => ell(28, 45, 23, 13.5, shell));
    for (let i = 0; i < 34; i++) {
      const x = 9 + (i * 17) % 39, y = 36 + (i * 7) % 16;
      if (((x - 28) / 20) ** 2 + ((y - 45) / 11) ** 2 < 1) put(x, y, i % 3 ? "#4a5a24" : "#b4be62");
    }
    line(16, 37, 27, 34, "#d8da88"); line(29, 34, 33, 34, "#d8da88"); line(13, 40, 15, 38, "#d8da88");
    for (let x = 8; x <= 48; x++) put(x, 45 + 10 * Math.sqrt(1 - ((x - 28) / 21) ** 2), "#b4be62");
    flipper(14, 53, 9, 61, skin);
    flipper(36, 54, 40, 62, skin);
    // 水しぶき
    for (const d of [[57, 58, 9, 0], [60, 60, 13, 0.3], [54, 63, 6, 0.6], [23, 65, 5, 0.15], [63, 52, 8, 0.75]]) {
      const t = (f / 24 + d[3]) % 1, x = d[0] + (t - 0.5) * 7, y = d[1] + 6 - Math.sin(t * Math.PI) * d[2];
      post(() => { ell(x, y, 1.5, 1.8, "#7fd0ff"); put(x, y - 3, "#bfe8ff"); put(x - 1, y - 1, "#ffffff"); }, "#2a5a9a");
    }
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return soft_shell_turtle_16bit;
},
function(){
const frogfish_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const yel = ["#a85c06", "#d68a08", "#f6b812", "#ffd832", "#fff086"];
    const fin = ["#b8600a", "#e08a10", "#fcae22", "#ffcc50"];
    const bob = Math.round(Math.sin(ph * 4) * 1);
    const s = Math.sin(ph * 2);
    part(() => ell(36, 65, 31, 4.5, ["#a88850", "#d2b274", "#ead092", "#f8e4b0"]));
    part(() => { seg(63, 64, 65, 52, 2.4, 1.6, ["#a8284a", "#e0506a", "#ff8c92"]); seg(64, 59, 68, 55, 1.6, 1.2, ["#a8284a", "#e0506a", "#ff8c92"]); });
    part(() => { ell(9, 64, 4, 3, ["#6a5a8a", "#9484b0", "#beb0d4"]); });
    for (let i = 0; i < 16; i++) put(12 + (i * 11) % 50, 63 + (i * 3) % 5, i % 2 ? "#a88850" : "#fff4cc");
    function hand(x, y, off) {
      const c = Math.sin(ph * 2 + off) * 3.5, lift = Math.max(0, Math.cos(ph * 2 + off)) * 3;
      const fx = x + c, fy = 62 - lift;
      part(() => {
        seg(x, y + bob, fx, fy - 2, 4.5, 3, fin);
        for (const k of [-4, 0, 4, 7]) seg(fx, fy - 2, fx + k, fy + 1, 2, 1.3, fin);
      });
    }
    hand(45, 49, Math.PI);
    part(() => {
      poly([[16, 36 + bob], [4, 25 + bob + s * 2], [7, 37 + bob], [3, 49 + bob - s * 2], [17, 45 + bob]], fin);
      line(14, 38 + bob, 6, 29 + bob + s * 2, "#a85c06"); line(14, 41 + bob, 5, 46 + bob - s * 2, "#a85c06");
    });
    part(() => poly([[18, 27 + bob], [22, 17 + bob], [25, 22 + bob], [30, 15 + bob], [34, 24 + bob]], fin));
    part(() => ell(34, 39 + bob, 22, 19, yel));
    for (const d of [[20, 32, 3], [27, 26, 2], [18, 43, 2], [29, 50, 2.6], [38, 27, 1.5]]) {
      ell(d[0], d[1] + bob, d[2], d[2] * 0.85, "#e08a10");
      ell(d[0] - 0.5, d[1] - 0.5 + bob, d[2] - 1.2, d[2] - 1.4, "#ffcc30");
    }
    for (let i = 0; i < 18; i++) put(16 + (i * 13) % 33, 27 + (i * 7) % 27 + bob, "#fff6b0");
    // 口と目
    part(() => poly([[39, 45 + bob], [48, 39 + bob], [57, 38 + bob], [56, 45 + bob], [50, 50 + bob], [43, 50 + bob]], "#8a2a1a"));
    ell(50, 47 + bob, 4, 2.2, "#e8606a");
    line(40, 44 + bob, 48, 38 + bob, "#fff086"); line(48, 38 + bob, 56, 37 + bob, "#fff086");
    for (const t of [[46, 40], [50, 39], [54, 39]]) { put(t[0], t[1] + 1 + bob, "#ffffff"); put(t[0], t[1] + 2 + bob, "#ffffff"); }
    part(() => ell(47, 30 + bob, 6, 6, ["#c8a860", "#f2deb0", "#ffffff"]));
    ell(48, 30 + bob, 3.6, 3.8, K); ell(46.5, 28 + bob, 1.3, 1.3, "#ffffff");
    hand(27, 51, 0);
    part(() => { ell(31, 45 + bob, 6, 4.5, fin); line(28, 45 + bob, 35, 47 + bob, "#b8600a"); });
    // 疑似餌
    const sw = Math.sin(ph * 2) * 6;
    const end = [57 + sw, 15 - Math.abs(sw) * 0.3];
    part(() => chain(bez([43, 22 + bob], [47 + sw * 0.4, 4], end, 12), 1.2, 0.8, "#d68a08"));
    part(() => {
      for (const k of [[-3, 3], [3, 3], [0, 5]]) seg(end[0], end[1], end[0] + k[0] + sw * 0.15, end[1] + k[1], 1.4, 1, ["#c03060", "#ff6a9a", "#ffb0cc"]);
      ell(end[0], end[1], 3.4, 3.2, ["#c03060", "#ee4c80", "#ff86ac", "#ffd0e0"]);
    });
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 62 + Math.sin(t * 12 + k) * 2, y = 34 - t * 26;
      post(() => { ell(x, y, 1.6, 1.6, "#bfeaff"); put(x - 1, y - 1, "#ffffff"); }, "#3a70b0");
    }
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return frogfish_16bit;
},
function(){
const chambered_nautilus_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const white = ["#b09a94", "#d8c6b8", "#f4e8da", "#fffaf0"];
    const orange = ["#8a2a0c", "#b84212", "#dc621c", "#f68a32"];
    const flesh = ["#a85a48", "#d08066", "#eea88a", "#ffd0b0"];
    const dy = Math.round(Math.sin(ph) * 3);
    const cx = 27, cy = 34 + dy;
    function tent(i, back) {
      const y0 = 40 + i * 2.2 + dy, w = Math.sin(ph * 2 + i * 1.3) * 3.5;
      const x1 = 64 - Math.abs(i - 3) * 1.6 + Math.sin(ph * 2 + i) * 1.5;
      const y1 = y0 + (i - 2.5) * 4 + w;
      part(() => {
        const p = bez([44, y0], [55, y0 - w], [x1, y1], 9);
        chain(p, 2.1, 1, back ? flesh.slice(0, 3) : flesh);
        for (let k = 3; k < p.length - 1; k += 2) put(p[k][0], p[k][1], "#b84212");
      }, "#5a2420");
    }
    for (const i of [0, 2, 4, 6]) tent(i, true);
    part(() => ell(cx, cy, 24, 23, (x, y, nx, ny) => {
      const dx = x - cx - 3, ey = y - cy - 4;
      const a = Math.atan2(ey, dx), d = Math.hypot(dx, ey);
      const band = Math.sin(a * 9 + d * 0.2);
      return tone(band > 0.25 && a < 0.9 && d > 8 && !(nx > 0.3 && ny > 0.3) ? orange : white, nx, ny);
    }));
    const sp = [];
    for (let a = 0; a < 13; a += 0.35) {
      const r = 1 + a * 1.02;
      sp.push([cx + 4 + Math.cos(a + 1.5) * r, cy + 5 + Math.sin(a + 1.5) * r]);
    }
    for (let i = 0; i < sp.length - 1; i++) line(sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], "#8a5a50");
    ell(cx + 4, cy + 5, 2.5, 2.5, "#b84212");
    line(12, 24 + dy, 17, 18 + dy, "#ffffff"); line(19, 16 + dy, 23, 15 + dy, "#ffffff");
    part(() => ell(44, 43 + dy, 11, 13, flesh));
    for (const i of [1, 3, 5]) tent(i, false);
    part(() => {
      poly([[34, 31 + dy], [44, 25 + dy], [54, 30 + dy], [59, 38 + dy], [52, 38 + dy], [42, 37 + dy], [36, 40 + dy]], ["#5a1e0e", "#8a3414", "#b85420", "#e8823a"]);
      for (const d of [[42, 30], [48, 31], [52, 35], [45, 34], [39, 34]]) ell(d[0], d[1] + dy, 1.4, 1.2, "#f4e8da");
    });
    part(() => ell(46, 43 + dy, 6, 6, ["#a88a30", "#dcc050", "#fff09a"]));
    ell(47, 43 + dy, 3, 3.4, K); ell(45.5, 41.5 + dy, 1.2, 1.2, "#ffffff");
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 61 + Math.sin(t * 10 + k * 2) * 2.5, y = 30 - t * 23, r = 1.2 + k * 0.5;
      post(() => { ell(x, y, r, r, "#bfeaff"); put(x - 1, y - 1, "#ffffff"); }, "#3a70b0");
    }
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return chambered_nautilus_16bit;
},
function(){
const stick_insect_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  function poly(p, col) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    paint(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return col[Math.max(0, Math.min(col.length - 1, Math.floor((1.05 - t * 1.1) * col.length)))];
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const body = ["#3a4a14", "#5a7020", "#809a2e", "#aac244", "#d6e476"];
    const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
    const leaf = ["#1f5a2a", "#318838", "#54b046", "#96d860"];
    const sx = Math.round(Math.sin(ph) * 3), sy = Math.round(Math.sin(ph * 2) * 1);
    part(() => {
      seg(6, 66, 65, 50, 3.8, 2.6, wood);
      seg(22, 61, 14, 52, 2, 1.2, wood);
      seg(50, 54, 62, 62, 2, 1.2, wood);
      for (let x = 8; x < 62; x += 9) line(x, 66 - (x - 4) * 0.27, x + 3, 65 - (x - 4) * 0.27, "#3a2418");
    });
    function leafAt(a, b) {
      part(() => {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, px = -(b[1] - a[1]) * 0.28, py = (b[0] - a[0]) * 0.28;
        poly([a, [mx + px, my + py], b, [mx - px, my - py]], leaf);
        line(a[0], a[1], b[0], b[1], "#c8f08a");
      });
    }
    leafAt([14, 53], [5, 42]);
    leafAt([60, 61], [67, 68]);
    leafAt([62, 49], [66, 38]);
    const P = (x, y, k = 1) => [x + sx * k, y + sy * k];
    function leg(root, knee, foot, col) {
      part(() => {
        chain([root, knee], 1.7, 1.3, col);
        chain([knee, foot], 1.3, 0.9, col);
        ell(knee[0], knee[1], 1.6, 1.6, col);
        line(foot[0], foot[1], foot[0] + 3, foot[1] + 1, "#3a4a14");
      });
    }
    const back = body.slice(0, 3);
    leg(P(22, 40), P(20, 31, 0.6), [30, 58], back);
    leg(P(34, 34), P(37, 24, 0.6), [45, 54], back);
    const up = Math.max(0, Math.sin(ph * 2)) * 9;
    leg(P(48, 24), P(55, 17 - up * 0.5, 0.8), [60, 49], back);
    part(() => {
      chain([P(9, 46, 0.3), P(20, 41)], 1.6, 3.2, body);
      chain([P(20, 41), P(34, 33)], 3.4, 2.8, body);
      chain([P(34, 33), P(50, 23)], 2.6, 2.4, body);
    });
    for (const s of [[14, 43], [18, 42], [24, 39], [34, 33], [45, 26]]) {
      const p = P(s[0], s[1]);
      line(p[0] - 1, p[1] - 3, p[0] + 2, p[1] + 2, "#5c3a22");
    }
    part(() => ell(54 + sx, 20 + sy, 5.5, 4.2, body));
    ell(56 + sx, 19 + sy, 2, 2, K); put(55 + sx, 18 + sy, "#ffffff");
    const aw = Math.sin(ph * 2) * 2;
    line(56 + sx, 16 + sy, 59 + sx + aw, 4, "#5a7020"); line(59 + sx + aw, 4, 63 + sx + aw, 3, "#5a7020");
    line(58 + sx, 18 + sy, 65, 11 - aw, "#809a2e");
    leg(P(20, 42), P(9, 40, 0.6), [11, 65], body);
    leg(P(33, 35), P(27, 50, 0.6), [33, 59], body);
    leg(P(46, 27), P(47, 41, 0.6), [53, 52], body);
    sparkle(30, 14, f, 5, "#d6f09a");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return stick_insect_16bit;
},
function(){
const longhorn_beetle_16bit = (() => {
  const S = 72, W = 76, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  let g = new Array(S * S);
  const layer = new Array(S * S);
  const later = [];
  let free = false;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(x0, y0, x1, y1, fn) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 部品ごとに重ねて、下の絵との境目に輪郭を引く
  function part(fn, ol = K) {
    const base = g;
    g = layer; g.fill(null); fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (ol && (g[i] || free) && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = ol;
    }
  }
  // 左上からの光で球・円柱の陰影を選ぶ（ramp は暗い色から順）
  function tone(ramp, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return tone(col, nx, ny);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.25) return null;
      if (typeof col === "string") return col;
      if (typeof col === "function") return col(x, y, t);
      return tone(col, ox / (r + 0.5), oy / (r + 0.5));
    });
  }
  // 折れ線を根元から先へ太さを変えながら描く
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
    }
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t];
    post(() => {
      for (let k = 1; k <= r; k++) {
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      put(x, y, "#ffffff");
    }, false);
  }
  const rgb = {};
  function flush() {
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) edge.push(i);
    }
    for (const i of edge) g[i] = K;
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? K : ol);
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c) continue;
      let v = rgb[c];
      if (!v) { const n = parseInt(c.slice(1), 16); v = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = ((((i / S) | 0) + 2) * W + (i % S) + 2) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const blue = ["#14327a", "#1f58b0", "#2f86d8", "#62bcf0", "#c4ecff"];
    const black = ["#14101c", "#262036", "#40385a", "#6a6290"];
    const sw = Math.sin(ph * 2);
    const gap = f % 8 < 4 ? 3 : 0.6;
    function leg(d, a, b, c) {
      part(() => {
        const m = p => [36 + d * p[0], p[1]];
        chain([m(a), m(b)], 3, 2.2, black);
        chain([m(b), m(c)], 1.9, 1.3, blue);
        const e = m(c);
        line(e[0], e[1], e[0] + d * 3, e[1] + 2, "#14101c");
      });
    }
    for (const d of [-1, 1]) {
      leg(d, [8, 32], [20, 27], [23, 36]);
      leg(d, [9, 42], [21, 45], [24, 56]);
      leg(d, [8, 52], [17, 58], [18, 67]);
    }
    for (const d of [-1, 1]) {
      const w = sw * d * 5 + sw * 3;
      const p = bez([36 + d * 5, 17], [36 + d * 25 + w, -5], [36 + d * 29 + w * 0.5, 30 - w * d], 18);
      part(() => {
        for (let i = 0; i < p.length - 1; i++) {
          seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1.5, 1.5, i % 4 < 2 ? black : blue);
        }
        for (let i = 4; i < p.length; i += 4) ell(p[i][0], p[i][1], 2, 2, black);
      });
    }
    part(() => ell(36, 48, 14, 20, blue));
    line(36, 31, 36, 67, "#14101c");
    line(37, 32, 37, 66, "#62bcf0");
    for (const s of [[29, 39, 3.4, 3], [43, 39, 3.4, 3], [27.5, 51, 3, 4], [44.5, 51, 3, 4], [31, 61, 2.4, 2.4], [41, 61, 2.4, 2.4]]) {
      ell(s[0], s[1], s[2], s[3], "#14101c");
      put(s[0] - 1, s[1] - 1, "#40385a");
    }
    line(26, 41, 24, 47, "#c4ecff"); line(29, 33, 32, 32, "#c4ecff"); put(25, 50, "#c4ecff");
    part(() => ell(36, 28, 10, 7, blue));
    ell(31.5, 29, 2.4, 2, "#14101c"); ell(40.5, 29, 2.4, 2, "#14101c");
    part(() => {
      chain(bez([33, 15], [28 - gap, 9], [35.5 - gap, 7]), 2.2, 1, black);
      chain(bez([39, 15], [44 + gap, 9], [36.5 + gap, 7]), 2.2, 1, black);
    });
    part(() => ell(36, 19, 7.5, 6, black));
    for (const x of [30.5, 41.5]) { ell(x, 18, 2.6, 2.8, "#62bcf0"); ell(x, 18, 1.6, 1.8, K); put(x - 1, 17, "#ffffff"); }
    line(34, 15, 38, 15, "#6a6290");
    sparkle(30, 37, f, 3, "#c4ecff");
    sparkle(44, 56, f, 15, "#c4ecff");
  }

  return function(frame = 0) {
    g.fill(null);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return longhorn_beetle_16bit;
}
]);
