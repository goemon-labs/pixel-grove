window.pixelBatch("4041-16bit",[
function(){
const baby_incubator_16bit = (() => {
  const S = 76, OX = 1, OY = 1;
  const PAL = {
    K: "#251728", a: "#5878a8", b: "#8cb4dc", c: "#c4e4f8", d: "#e4f6ff", W: "#ffffff",
    g: "#7c8098", h: "#a8acc4", i: "#d4d8e8", j: "#f0f2fa",
    s: "#d8906c", t: "#f4bc94", u: "#ffdcc0", p: "#ff8c94", n: "#6a3c28",
    w: "#c8ccdc", x: "#e8eaf4", m: "#207848", q: "#48e070", z: "#c0ffc8", r: "#f8a8c0", v: "#d87898"
  };
  function scene(f, T) {
    const br = Math.sin(T * 2) > 0 ? 1 : 0;
    // 台の脚
    part(() => { rect(17, 55, 5, 8, "h"); rect(50, 55, 5, 8, "g"); rect(17, 59, 38, 3, "h"); });
    for (const x of [19, 53]) part(() => { ell(x, 63.5, 2.6, 2.4, "ggh"); });
    // ドーム
    part(() => {
      poly([[7, 46], [7, 24], [10, 17], [17, 13], [55, 13], [62, 17], [65, 24], [65, 46]], "c");
      rect(10, 16, 53, 28, "d", "c");
      rect(62, 22, 3, 24, "b", "cd");
      rect(7, 42, 59, 4, "c", "cd");
    });
    // ふとん
    part(() => { rect(10, 41, 53, 5, "x"); rect(10, 44, 53, 2, "w"); });
    // 赤ちゃん
    part(() => {
      ell(41, 36 - br * 0.5, 15, 6.5 + br * 0.8, "wxWW");
      ell(55, 38, 5, 4, "wxW");
    });
    line(34, 32 - br, 43, 42, "w"); line(46, 32, 38, 39, "w"); line(52, 34, 55, 41, "w");
    line(37, 33 - br, 45, 41, "r"); line(38, 33 - br, 46, 41, "r");
    part(() => { ell(21, 34, 8.5, 8, "stuu"); });
    part(() => {
      fill(11, 24, 31, 35, (x, y) => ((x - 20) / 9) ** 2 + ((y - 33) / 8.5) ** 2 <= 1 && y < 31 - (x - 20) * 0.2, (x, y) => y < 28 ? "r" : "v");
      ell(15, 26, 2.6, 2.6, "vrW");
    });
    line(18, 35, 20, 36, "n"); line(20, 36, 21, 35, "n");
    line(25, 35, 26, 36, "n"); line(26, 36, 28, 35, "n");
    put(17, 38, "p"); put(18, 38, "p"); put(27, 38, "p"); put(28, 38, "p");
    put(23, 38, "s"); put(22, 40, "n"); put(23, 40, "n");
    // ガラスの反射
    line(11, 22, 14, 18, "W"); line(11, 29, 11, 24, "W"); line(17, 16, 30, 16, "W");
    line(57, 18, 61, 22, "W"); line(34, 16, 37, 16, "W");
    // 手入れ窓
    for (const x of [30, 50]) {
      fill(x - 6, 37, x + 6, 49, (px, py) => { const d = Math.hypot(px - x, py - 43); return d <= 5.6 && d >= 4; }, (px, py) => py < 42 ? "b" : "a");
      put(x - 2, 40, "W"); put(x - 3, 41, "W");
    }
    // ドームの縁
    part(() => { rect(17, 10, 39, 4, "i"); rect(17, 10, 39, 1, "j"); rect(30, 7, 13, 3, "h"); });
    // 台と操作盤
    part(() => {
      rect(5, 47, 63, 9, "i");
      rect(5, 47, 63, 2, "j"); rect(5, 54, 63, 2, "h");
    });
    rect(9, 50, 20, 4, "K");
    const scan = (f * 20 / 48) | 0;
    const wave = [0, 0, 0, 0, -1, 1, -2, 0, 0, 0];
    for (let x = 0; x < 18; x++) {
      const v = wave[(x - scan + 40) % 10];
      put(10 + x, 52 + Math.max(-2, Math.min(1, v)), "q");
    }
    const pulse = f % 16 < 8;
    part(() => { ell(36, 51.5, 2.6, 2.6, pulse ? "qqzW" : "mmq"); });
    if (pulse) { glint(36, 47, "z"); glint(32, 51, "q"); glint(40, 51, "q"); }
    for (const x of [46, 52, 58]) { ell(x, 51.5, 2, 2, x === 46 ? "ab" : x === 52 ? "vr" : "gh"); put(x, 50, "W"); }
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
return baby_incubator_16bit;
},
function(){
const glucose_meter_16bit = (() => {
  const S = 76, OX = 0, OY = 2;
  const PAL = {
    K: "#251728", a: "#8c94b4", b: "#b8c0d8", c: "#dce2f0", d: "#f2f5fc", W: "#ffffff",
    h: "#34303c", l: "#8cac84", m: "#bcd8a8", n: "#d8ecc0", i: "#283c2c",
    r: "#a81430", s: "#e02c40", t: "#ff7880", q: "#40d868", z: "#c8ffd0", g: "#587060",
    u: "#3878c8", v: "#78b8f0", y: "#e0a830", o: "#fff0c8", x: "#d8c498"
  };
  function scene(f, T) {
    // 試験紙
    part(() => {
      rect(27, 52, 9, 14, "o");
      rect(34, 52, 2, 14, "x");
      rect(29, 58, 1, 7, "y"); rect(32, 58, 1, 7, "y");
      rect(27, 62, 9, 3, "s", "oxy"); rect(28, 62, 2, 3, "t", "s");
    });
    // 本体
    part(() => {
      ell(19, 14, 9, 9, "c"); ell(44, 14, 9, 9, "c"); ell(19, 48, 9, 9, "c"); ell(44, 48, 9, 9, "c");
      rect(19, 5, 26, 53, "c"); rect(10, 14, 44, 35, "c");
      rect(10, 10, 6, 45, "d", "c");
      rect(48, 10, 7, 46, "b", "c");
      rect(12, 52, 40, 7, "b", "c");
      line(19, 6, 42, 6, "W"); line(11, 17, 11, 44, "W");
    });
    // 液晶
    part(() => { rect(15, 11, 33, 26, "h"); });
    rect(17, 13, 29, 22, "m");
    rect(17, 13, 29, 2, "l"); rect(17, 13, 2, 22, "l");
    line(40, 16, 43, 19, "n"); line(36, 16, 44, 24, "n");
    const p = f % 48;
    const n = p < 6 ? 0 : Math.min(5, 1 + Math.floor((p - 6) / 5));
    for (let k = 0; k < 5; k++) {
      const x = 20 + k * 5, hh = 4 + k * 3;
      if (k < n) rect(x, 31 - hh, 4, hh, "i");
      else { rect(x, 31 - hh, 4, 1, "l"); rect(x, 30, 4, 1, "l"); }
    }
    rect(20, 32, 24, 1, "g");
    // しずくの印
    poly([[21, 15], [24, 19], [18, 19]], "i"); ell(21, 20, 2.6, 2.4, "i");
    // 緑の灯
    const on = n === 5 && f % 8 < 5;
    part(() => { ell(20, 43, 3.2, 3.2, on ? "qqzW" : "ggq"); });
    if (on) { glint(20, 38, "q"); glint(15, 43, "q"); glint(20, 48, "q"); }
    // ボタン
    part(() => { ell(33, 45, 5.5, 4.5, "uuvW"); });
    part(() => { ell(45, 43, 3, 3, "abcd"); });
    part(() => { ell(43, 50, 2.4, 2.4, "abcd"); });
    rect(27, 54, 9, 2, "h");
    if (p === 4 || p === 5) { spark(24, 55, 1, "y"); spark(39, 55, 1, "y"); }
    // 血のしずく
    const b = Math.round(Math.sin(T * 2) * 1.3);
    part(() => {
      poly([[59, 40 + b], [65, 53 + b], [53, 53 + b]], "s");
      ell(59, 55 + b, 6.8, 6.8, "rssst");
    });
    line(55, 53 + b, 57, 49 + b, "t");
    put(56, 55 + b, "W"); put(56, 54 + b, "W"); put(57, 53 + b, "W");
    if (p >= 30 && p < 40) spark(62, 37, p < 33 || p > 36 ? 1 : 2, "t", "s");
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
return glucose_meter_16bit;
},
function(){
const intestine_organ_16bit = (() => {
  const S = 76, OX = 1, OY = 2;
  const PAL = {
    K: "#251728", a: "#a03c5c", b: "#cc5c74", c: "#ee8088", d: "#ffa4a0", e: "#ffd0c4",
    f: "#b8486c", g: "#dc6c88", h: "#f894a8", i: "#ffbcc8", j: "#ffe4e4", W: "#ffffff", p: "#ff5c80", y: "#fff0a0"
  };
  function scene(f, T) {
    const wave = s => Math.sin(s * 0.22 - T * 2);
    // 大腸
    const pts = [[13, 56], [12, 44], [12, 30], [13, 17], [22, 11], [36, 13], [50, 11], [59, 17], [61, 30], [60, 44], [56, 54], [46, 57], [39, 58], [37, 65]];
    const big = [];
    let len = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 1.5);
      for (let j = 0; j < n; j++) big.push([x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n, len + d * j / n]);
      len += d;
    }
    big.push([37, 63, len]);
    part(() => {
      for (const [x, y, s] of big) {
        const r = s > 132 ? 3.2 : 5.6 + 0.9 * Math.abs(Math.sin(s * 0.42)) + 0.9 * Math.max(0, wave(s));
        ell(x, y, r, r, "a");
      }
      for (const [x, y, s] of big) {
        const r = (s > 132 ? 2.4 : 4.4 + 0.9 * Math.abs(Math.sin(s * 0.42)) + 0.8 * Math.max(0, wave(s)));
        ell(x - 0.6, y - 0.6, r, r, wave(s) > 0.6 ? "d" : "c");
      }
      for (const [x, y, s] of big) ell(x - 2, y - 2, 1.4, 1.4, wave(s) > 0.6 ? "e" : "d", "cd");
      for (let k = 4; k < big.length - 8; k += 5) {
        const [x, y] = big[k], [x2, y2] = big[k + 2];
        const d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d;
        line(x - nx * 5, y - ny * 5, x - nx * 2, y - ny * 2, "b", "cde");
        line(x + nx * 5, y + ny * 5, x + nx * 2, y + ny * 2, "b", "cde");
      }
    });
    // 盲腸
    part(() => { ell(13, 58, 6, 5.5, "abccd"); seg(14, 62, 19, 65, 1.6, 1.2, "c"); });
    // 小腸
    const rows = [23, 31.5, 40, 48.5];
    rows.forEach((y, k) => {
      const dir = k % 2 ? -1 : 1;
      part(() => {
        for (let u = 0; u <= 22; u++) {
          const t = u / 22;
          const x = dir > 0 ? 24 + 24 * t : 48 - 24 * t;
          const s = k * 40 + u * 1.3;
          const yy = y + Math.sin(t * Math.PI * 3 + k) * 1.2;
          const r = 3.6 + 1.1 * wave(s);
          ell(x, yy, r, r, "g");
        }
        if (k < 3) {
          const ex = dir > 0 ? 48 : 24;
          for (let u = 0; u <= 8; u++) {
            const a = -Math.PI / 2 + Math.PI * u / 8;
            ell(ex + dir * Math.cos(a) * 3.5, y + 4.2 + Math.sin(a) * 4.2, 3.4, 3.4, "g");
          }
        }
        for (let u = 1; u <= 21; u++) {
          const t = u / 22;
          const x = dir > 0 ? 24 + 24 * t : 48 - 24 * t;
          const s = k * 40 + u * 1.3;
          const yy = y + Math.sin(t * Math.PI * 3 + k) * 1.2;
          const r = 3.6 + 1.1 * wave(s);
          put(x, yy - r + 1.4, wave(s) > 0.3 ? "j" : "i", "gh");
          put(x, yy - r + 2.4, "h", "g");
          put(x, yy + r - 0.8, "f", "g");
        }
      });
    });
    // かわいい顔
    const blink = f === 34 || f === 35;
    for (const x of [31, 42]) {
      if (blink) line(x - 1, 32, x + 1, 32, "K");
      else { rect(x - 1, 30, 3, 4, "K"); put(x - 1, 30, "W"); }
    }
    line(35, 34, 36, 35, "K"); line(36, 35, 38, 34, "K");
    rect(26, 34, 3, 2, "p"); rect(45, 34, 3, 2, "p");
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 66 : 6, f < 24 ? 8 : 24, k < 2 || k > 5 ? 1 : 2, "y");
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
return intestine_organ_16bit;
},
function(){
const nose_bubble_16bit = (() => {
  const S = 76, OX = 5, OY = 3;
  const PAL = {
    K: "#251728", a: "#c8785c", b: "#eca47c", c: "#fcc8a0", d: "#ffe0c0", p: "#ff9090",
    h: "#3c2438", i: "#64384c", j: "#985868",
    u: "#3c88d0", v: "#80ccf4", w: "#c0ecff", x: "#eafcff", W: "#ffffff",
    m: "#8494c8", n: "#b4c4ec", o: "#e0e8ff"
  };
  function scene(f, T) {
    const br = f % 48 < 36 ? (f % 48) / 36 : 0;
    const dy = Math.round(br * 1.2);
    // 枕
    part(() => {
      ell(32, 56, 28, 9.5, "mnnoo");
      poly([[4, 51], [12, 54], [6, 60]], "n"); poly([[61, 51], [52, 54], [59, 60]], "m");
    });
    // 後ろ髪と耳
    part(() => { ell(30, 29 + dy, 25, 23, "hhij"); });
    part(() => { ell(9, 37 + dy, 4.5, 5, "abcd"); });
    put(9, 37 + dy, "a"); put(10, 38 + dy, "a");
    // 顔
    part(() => { ell(32, 35 + dy, 21, 19, "bccddd"); });
    // 前髪
    part(() => {
      poly([[9, 31], [10, 18], [19, 10], [32, 7], [45, 11], [53, 22], [54, 33], [49, 25], [46, 29], [41, 21], [37, 27], [32, 20], [26, 28], [23, 21], [16, 29], [14, 25]].map(q => [q[0], q[1] + dy]), "i");
      line(18, 15 + dy, 30, 11 + dy, "j"); line(17, 17 + dy, 24, 13 + dy, "j");
      line(36, 12 + dy, 46, 17 + dy, "h"); line(32, 12 + dy, 32, 19 + dy, "h"); line(45, 18 + dy, 50, 28 + dy, "h");
    });
    part(() => { seg(32, 8 + dy, 39, 4 + dy + (f % 24 < 12 ? 0 : 1), 2.2, 0.8, "i"); });
    // 閉じた目
    for (const x of [22, 42]) {
      line(x - 4, 35 + dy, x - 2, 37 + dy, "h"); line(x - 2, 37 + dy, x + 2, 37 + dy, "h"); line(x + 2, 37 + dy, x + 4, 35 + dy, "h");
      line(x - 2, 38 + dy, x + 2, 38 + dy, "h");
      put(x - 4, 37 + dy, "h"); put(x + 4, 37 + dy, "h");
      line(x - 3, 30 + dy, x + 3, 30 + dy, "a");
    }
    for (const x of [17, 46]) {
      ell(x, 43 + dy, 4, 2.4, "p");
      line(x - 2, 44 + dy, x - 1, 42 + dy, "d"); line(x + 1, 44 + dy, x + 2, 42 + dy, "d");
    }
    // 鼻と口
    line(33, 40 + dy, 34, 42 + dy, "a"); put(33, 43 + dy, "a"); put(32, 43 + dy, "a");
    ell(30, 49 + dy, 2.6, 1.8 + (br > 0.5 ? 0.6 : 0), "h"); put(30, 50 + dy, "p");
    // 鼻ちょうちん
    const t = f % 48;
    const nx = 34, ny = 43 + dy;
    if (t < 40) {
      const g0 = Math.min(1, t / 37);
      const r = 2.4 + 12.6 * (g0 * g0 * (3 - 2 * g0)) + (t > 36 ? (t % 2) * 0.6 : 0);
      const cx = nx + r * 0.72 + 0.5, cy = ny + r * 0.42;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d > r) continue;
          const s = (x - cx) + (y - cy);
          if (d > r - 1.1) glint(x, y, "u");
          else if (d > r - 2.3) glint(x, y, s > 0 ? "v" : "w");
          else if (d > r * 0.62 && s > 0 && (x + y) % 2 === 0) glint(x, y, "w");
        }
      }
      for (let q = 0; q < 8; q++) {
        const a = 3.5 + q * 0.13;
        glint(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, "W");
      }
      glint(cx - r * 0.3, cy - r * 0.45, "W"); glint(cx + r * 0.45, cy + r * 0.35, "x");
      seg(nx - 1, ny, nx + 2, ny + 1, 1, 1, "v");
    } else {
      const d = t - 40;
      const cx = 45, cy = 50 + dy;
      for (let q = 0; q < 10; q++) {
        const a = q * Math.PI / 5;
        for (let k = 0; k < 3; k++) {
          const r = 8 + d * 1.2 + k;
          if (d < 5) glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, q % 2 ? "u" : "v");
        }
      }
      if (d >= 4) { ell(35, 44 + dy, 2, 2, "vwx"); }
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
return nose_bubble_16bit;
},
function(){
const blush_cheeks_16bit = (() => {
  const S = 76, OX = 2, OY = 4;
  const PAL = {
    K: "#251728", a: "#cc7c62", b: "#eea684", c: "#fcc6a4", d: "#ffdcc0", e: "#fff0dc",
    p: "#ffa0a4", q: "#ff7888", r: "#e84c6c", s: "#b82c50", W: "#ffffff",
    h: "#3c2438", i: "#6c3c4c", j: "#a06068", y: "#ffe070"
  };
  function scene(f, T) {
    const lv = (1 - Math.cos(T)) / 2;
    const squeeze = lv > 0.55 ? 1 : 0;
    // 首
    part(() => { rect(27, 54, 19, 11, "b"); rect(29, 56, 9, 9, "c"); });
    // 顔の下半分
    part(() => {
      fill(5, 14, 67, 62, (x, y) => {
        const main = ((x - 36) / 27) ** 2 + ((y - 24) / 36) ** 2 <= 1;
        const l = ((x - 19) / (13 + lv * 0.4)) ** 2 + ((y - 39) / 15) ** 2 <= 1;
        const r = ((x - 53) / (13 + lv * 0.4)) ** 2 + ((y - 39) / 15) ** 2 <= 1;
        return main || l || r;
      }, (x, y) => {
        const v = -(x - 36) / 70 - (y - 34) / 45;
        return v > 0.28 ? "e" : v > -0.22 ? "d" : v > -0.45 ? "c" : "b";
      });
    });
    // 上端の前髪
    part(() => {
      poly([[9, 8], [20, 4], [36, 3], [52, 4], [63, 8], [66, 26], [62, 20], [59, 24], [56, 16], [49, 21], [45, 15], [38, 22], [33, 15], [25, 21], [21, 15], [15, 24], [12, 19], [6, 27]], "i");
      line(17, 8, 33, 6, "j"); line(15, 11, 24, 9, "j");
      line(40, 6, 54, 8, "h"); line(33, 8, 33, 14, "h"); line(46, 9, 45, 14, "h"); line(57, 11, 57, 16, "h");
    });
    // 頬の赤み
    for (const x of [18, 54]) {
      const rx = 7.5 + lv * 2.5, ry = 5 + lv * 2;
      fill(x - rx, 41 - ry, x + rx, 41 + ry, (px, py) => ((px - x) / rx) ** 2 + ((py - 41) / ry) ** 2 <= 1, (px, py) => {
        const d = ((px - x) / rx) ** 2 + ((py - 41) / ry) ** 2;
        if (d > 0.62) return (px + py) % 2 ? "p" : null;
        return lv > 0.6 && d < 0.3 ? "q" : "p";
      });
      const sh = Math.round(Math.sin(T * 4 + x) * lv);
      for (let k = -1; k <= 1; k++) {
        const bx = x + k * 5 + sh;
        line(bx - 1, 44, bx + 2, 38, lv > 0.4 ? "s" : "r");
        if (lv > 0.4) line(bx, 44, bx + 3, 38, "r");
      }
      ell(x - 5, 35, 2.4, 1.4, "e"); put(x - 6, 34, "W");
    }
    // 伏し目の先
    for (const x of [23, 49]) {
      line(x - 4, 28, x - 2, 30, "h"); line(x - 2, 30, x + 2, 30, "h"); line(x + 2, 30, x + 4, 28, "h");
      put(x - 3, 31, "h"); put(x + 3, 31, "h");
    }
    put(36, 37, "a"); put(37, 38, "a"); put(36, 38, "b");
    // きゅっと結んだ口
    if (squeeze) {
      line(33, 47, 35, 45, "s"); line(35, 45, 37, 47, "s"); line(37, 47, 39, 45, "s");
      put(31, 46, "a"); put(41, 46, "a"); line(34, 49, 38, 49, "b");
    } else {
      line(33, 46, 35, 47, "s"); line(35, 47, 37, 47, "s"); line(37, 47, 39, 46, "s");
      line(35, 49, 37, 49, "b");
    }
    ell(36, 55, 5, 2, "e");
    // 照れのきらめき
    if (lv > 0.7) {
      const k = f % 6;
      spark(5, 24, k < 3 ? 1 : 2, "q");
      spark(66, 30, k < 3 ? 2 : 1, "q");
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
return blush_cheeks_16bit;
},
function(){
const superconductor_levitation_16bit = (() => {
  const S = 76, OX = 1, OY = 1;
  const PAL = {
    K: "#251728", h: "#141020", i: "#2a2640", j: "#484468", k: "#706c98",
    a: "#585c7c", b: "#848cac", c: "#b0bcd4", d: "#d8e2f2", e: "#f4f8ff", W: "#ffffff",
    u: "#4890d8", v: "#98d0f4", w: "#cceeff"
  };
  function scene(f, T) {
    // 超伝導円盤
    part(() => {
      ell(36, 57, 27, 8, "h");
      rect(9, 49, 55, 9, cyl(9, 63, "hijkjih"));
      ell(36, 49, 27, 8, "i");
    });
    fill(9, 41, 63, 57, (x, y) => ((x - 36) / 27) ** 2 + ((y - 49) / 8) ** 2 <= 1, (x, y) => {
      const d = ((x - 36) / 27) ** 2 + ((y - 49) / 8) ** 2;
      if (d > 0.72) return y < 49 ? "a" : "k";
      return (x - 36) / 27 + (y - 49) / 8 < -0.35 ? "k" : "j";
    });
    const bob = Math.round(3 * Math.sin(T));
    // 影
    ell(36, 50, 10 - bob * 0.7, 2.8 - bob * 0.2, "i");
    // 冷気の上面
    const mist = (x, y, r) => {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r * 1.5); dx <= Math.ceil(r * 1.5); dx++) {
          const d = (dx / (r * 1.5)) ** 2 + (dy / r) ** 2;
          const px = Math.round(x) + dx, py = Math.round(y) + dy;
          if (d > 1 || (d > 0.5 && (px + py) % 2)) continue;
          glint(px, py, d < 0.2 ? "W" : dy > 0 ? "v" : "w");
        }
      }
    };
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      const x = 36 - 10 - p * 15, y = 49 + Math.sin(p * 6) * 2;
      mist(x, y, 2 + Math.sin(p * Math.PI) * 2);
      mist(72 - x, y + 1, 2 + Math.sin(p * Math.PI) * 2);
    }
    // 流れ落ちる冷気
    [[11, 0], [19, 20], [31, 8], [44, 30], [54, 14], [61, 38]].forEach(([x0, o]) => {
      const p = ((f + o) % 48) / 48;
      const x = x0 + (x0 - 36) * p * 0.14 + Math.sin(p * 9) * 1.5;
      const y = 53 + p * 10;
      mist(x, y, 1.4 + Math.sin(p * Math.PI) * 2.4);
    });
    // 回転する立方体磁石
    const cx = 36, ty = 17 + bob, R = 15, H = 15;
    const rot = f * Math.PI / 96 + 0.3;
    const corner = k => {
      const a = rot + k * Math.PI / 2;
      return [cx + Math.cos(a) * R, ty + Math.sin(a) * R * 0.45, Math.sin(a + Math.PI / 4), Math.cos(a + Math.PI / 4)];
    };
    part(() => {
      for (let k = 0; k < 4; k++) {
        const p = corner(k), q = corner((k + 1) % 4);
        if (p[2] <= 0) continue;
        const lit = p[3] < -0.35 ? "d" : p[3] < 0.35 ? "c" : "b";
        poly([[p[0], p[1]], [q[0], q[1]], [q[0], q[1] + H], [p[0], p[1] + H]], lit);
        line(p[0], p[1] + H, q[0], q[1] + H, "a");
        line(p[0], p[1] + 1, p[0], p[1] + H, "e", "abcd");
      }
      poly([0, 1, 2, 3].map(k => [corner(k)[0], corner(k)[1]]), "d");
      for (let k = 0; k < 4; k++) {
        const p = corner(k), q = corner((k + 1) % 4);
        line(p[0], p[1], q[0], q[1], p[2] > 0 ? "W" : "e");
      }
    });
    ell(cx - 3, ty - 1, 4, 1.6, "e", "d");
    const k = f % 24;
    if (k < 10) spark(f < 24 ? 26 : 46, ty + (f < 24 ? 8 : -1), k < 3 || k > 6 ? 1 : 3, "W", "v");
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 6) % 24;
      const x = 23 + i * 9, y = 43 - p / 4;
      if (p < 14) glint(x, y, p % 4 < 2 ? "u" : "v");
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
return superconductor_levitation_16bit;
},
function(){
const ferrofluid_spikes_16bit = (() => {
  const S = 76, OX = 1, OY = -1;
  const PAL = {
    K: "#251728", h: "#0e0a18", i: "#221c38", j: "#3c3460", k: "#685c94", l: "#a89cd4", W: "#ffffff",
    a: "#6c94bc", b: "#a0c8e4", c: "#cce8f8", d: "#eaf8ff",
    r: "#d82c3c", s: "#ff7868", u: "#2c64c8", v: "#70a8f4"
  };
  function scene(f, T) {
    const mx = Math.sin(T) * 4;
    // 磁石
    part(() => {
      rect(25 + mx, 62, 11, 4, "r"); rect(36 + mx, 62, 11, 4, "u");
      rect(25 + mx, 62, 11, 1, "s"); rect(36 + mx, 62, 11, 1, "v");
    });
    // 皿
    part(() => {
      ell(36, 52, 31, 9, "b");
    });
    ell(36, 50.5, 29, 7.5, "c");
    ell(36, 51, 26, 6, "d");
    line(8, 55, 20, 59, "a"); line(52, 59, 64, 55, "a"); line(22, 60, 50, 60, "a");
    // 液体
    part(() => { ell(36, 50, 23, 6.5, "hiij"); });
    const spikes = [
      [23, 47, 11, 4], [49, 47, 11, 4], [30, 46, 21, 4.6], [43, 46, 20, 4.6],
      [36, 48, 32, 6.5], [18, 50, 9, 3.6], [54, 50, 9, 3.6],
      [27, 52, 17, 4.8], [46, 52, 16, 4.8], [37, 55, 11, 4.4]
    ];
    spikes.forEach(([x, y, h, w], i) => {
      const near = 1 - Math.min(1, Math.abs(x - 36 - mx * 2.5) / 30);
      const hh = Math.round(h * (0.55 + 0.5 * near + 0.12 * Math.sin(T * 3 + i * 1.3)));
      const tip = x + (mx + 36 - x) * -0.08 + (x - 36) * 0.18;
      part(() => {
        const L = [], R = [];
        for (let k = 0; k <= 8; k++) {
          const t = k / 8;
          const ww = w * Math.pow(1 - t, 1.8) + 0.45;
          const px = x + (tip - x) * t;
          L.push([px - ww, y - hh * t]);
          R.unshift([px + ww, y - hh * t]);
        }
        poly(L.concat(R), "i");
        ell(x, y, w + 0.8, 2.6, "hij");
        for (let k = 1; k <= hh; k++) {
          const t = k / hh;
          const ww = w * Math.pow(1 - t, 1.8) + 0.45;
          const px = x + (tip - x) * t;
          put(px - ww + 1, y - k, t > 0.5 ? "l" : "k", "ij");
          if (ww > 2) put(px - ww + 2, y - k, "j", "i");
          put(px + ww - 0.8, y - k, "h", "ij");
          const sweep = (f * 2 + i * 7) % 48;
          if (Math.abs(k - sweep * 0.8) < 2) put(px - ww + 1, y - k, "W", "ijkl");
        }
      });
      const p = (f + i * 5) % 24;
      if (p < 7) spark(Math.round(tip), y - hh, p < 2 || p > 4 ? 1 : 2, "W", "l");
    });
    line(26, 53, 31, 55, "k"); line(17, 50, 20, 52, "l"); put(50, 53, "k");
    line(10, 49, 16, 46, "W"); line(55, 57, 61, 55, "W");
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
return ferrofluid_spikes_16bit;
},
function(){
const armillary_sphere_16bit = (() => {
  const S = 76, OX = 1, OY = 4;
  const PAL = {
    K: "#251728", m: "#7a4c10", n: "#b87c1c", o: "#e8ac30", p: "#ffd860", q: "#fff6b8",
    a: "#4c2416", b: "#7c4024", c: "#ac6434", d: "#d89050",
    u: "#1c3c9c", v: "#2c6cd0", w: "#4ca4f0", x: "#a8e0ff", g: "#48a860", h: "#8cd470", W: "#ffffff"
  };
  function scene(f, T) {
    const cx = 36, cy = 30;
    const ringPts = (R, ax, ay, az) => {
      const out = [];
      for (let k = 0; k < 120; k++) {
        const t = k / 120 * Math.PI * 2;
        let x = Math.cos(t) * R, y = Math.sin(t) * R, z = 0;
        let y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax);
        let x2 = x * Math.cos(ay) + z1 * Math.sin(ay), z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
        let x3 = x2 * Math.cos(az) - y1 * Math.sin(az), y3 = x2 * Math.sin(az) + y1 * Math.cos(az);
        out.push([cx + x3, cy + y3, z2]);
      }
      return out;
    };
    const rings = [
      ringPts(24, 1.25, 0, -0.42),
      ringPts(20.5, T / 2 + 0.5, 0.25, 0),
      ringPts(16.5, 0.3, T / 2 + 1.9, 0.5)
    ];
    const draw = front => {
      rings.forEach(pts => {
        part(() => {
          for (const [x, y, z] of pts) {
            if ((z >= 0) !== front) continue;
            const s = (x - cx) + (y - cy);
            rect(x - 0.5, y - 0.5, 2, 2, !front ? "n" : s < -8 ? "p" : s > 14 ? "n" : "o");
          }
          for (let k = 0; k < 120; k += 10) {
            const [x, y, z] = pts[k];
            if ((z >= 0) === front && front) put(x - 0.5, y - 0.5, "q");
          }
        });
      });
    };
    // 台座
    part(() => {
      poly([[30, 56], [43, 56], [46, 61], [27, 61]], "b");
      ell(36.5, 62, 16, 3.6, "abcd");
      rect(21, 62, 32, 3, "b"); rect(21, 62, 32, 1, "d"); rect(25, 64, 24, 1, "a");
    });
    part(() => { rect(34, 53, 5, 6, cyl(34, 38, "nopqon")); });
    // 子午環（固定）
    part(() => {
      fill(8, 2, 64, 58, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= 27.4 && d >= 24.6; },
        (x, y) => { const s = (x - cx) + (y - cy); return s < -20 ? "p" : s > 18 ? "m" : "n"; });
      for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12;
        put(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, "q");
      }
    });
    draw(false);
    // 軸と青い球
    part(() => { seg(27, 8, 45, 52, 0.9, 0.9, "n"); });
    part(() => {
      ell(cx, cy, 8.5, 8.5, "uvvwwx");
      const off = f * 24 / 48;
      for (const [lx, ly, rx, ry] of [[2, -3, 3.5, 2.5], [8, 2, 2.5, 3.5], [15, -1, 4, 2.5], [20, 4, 2.5, 2]]) {
        const x = cx - 12 + ((lx + off) % 24);
        ell(x, cy + ly, rx, ry, "g", "uvwx");
        ell(x - 1, cy + ly - 1, rx * 0.5, ry * 0.5, "h", "g");
      }
      put(33, 26, "W"); put(34, 25, "W"); put(33, 25, "x");
    });
    draw(true);
    part(() => { ell(36, 3.5, 2, 2, "opq"); });
    part(() => { ell(36, 55, 4, 2.6, "nopq"); });
    const k = f % 16;
    if (k < 8) spark([18, 56, 47][Math.floor(f / 16)], [13, 40, 8][Math.floor(f / 16)], k < 2 || k > 5 ? 1 : 2, "W", "q");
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
return armillary_sphere_16bit;
},
function(){
const crystal_growing_16bit = (() => {
  const S = 76, OX = 1, OY = 2;
  const PAL = {
    K: "#251728", a: "#5c84b0", b: "#98c0e0", c: "#c8e8fa", d: "#e8f8ff", W: "#ffffff",
    l: "#8cd0f0", m: "#b4e4f8", n: "#64b0e0",
    u: "#142c8c", v: "#2050c8", w: "#3884f4", x: "#68c0ff", y: "#b8f0ff",
    o: "#8c5428", p: "#c88844", q: "#f0bc74", s: "#f4ecdc"
  };
  function scene(f, T) {
    // ガラス容器
    part(() => {
      poly([[13, 15], [60, 15], [60, 60], [56, 65], [17, 65], [13, 60]], "c");
      rect(16, 15, 41, 47, "d", "c");
    });
    // 液体
    poly([[16, 23], [58, 23], [58, 60], [55, 63], [18, 63], [16, 60]], "m");
    rect(16, 23, 43, 2, "d", "m");
    rect(52, 25, 7, 39, "l", "m");
    rect(16, 56, 43, 8, "l", "m");
    line(17, 25, 57, 25, "n");
    // 口の縁
    part(() => { rect(10, 13, 53, 3, "c"); rect(10, 13, 53, 1, "d"); });
    // 棒と糸
    part(() => {
      rect(6, 8, 61, 4, "p"); rect(6, 8, 61, 1, "q"); rect(6, 11, 61, 1, "o");
    });
    part(() => { rect(33, 7, 7, 6, "s"); line(34, 9, 38, 9, "b"); });
    line(36, 13, 36, 30, "s"); line(37, 13, 37, 30, "a");
    // 結晶
    const gems = [
      [36, 42, 36, 24, 5.5], [34, 43, 22, 33, 4.5], [39, 43, 51, 33, 4.5],
      [34, 46, 23, 53, 4.5], [39, 46, 50, 52, 4.2], [36, 46, 35, 59, 5]
    ];
    const lit = Math.floor(f / 8);
    gems.forEach(([bx, by, tx, ty, w], i) => {
      const d = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / d, uy = (ty - by) / d, nx = -uy, ny = ux;
      const sx = tx - ux * w * 1.1, sy = ty - uy * w * 1.1;
      const on = lit % 6 === i;
      part(() => {
        poly([[bx + nx * w, by + ny * w], [sx + nx * w, sy + ny * w], [tx, ty], [bx, by]], on ? "x" : "w");
        poly([[bx - nx * w, by - ny * w], [sx - nx * w, sy - ny * w], [tx, ty], [bx, by]], on ? "w" : "v");
        line(bx, by, tx, ty, on ? "y" : "x");
        line(bx + nx * (w - 1), by + ny * (w - 1), sx + nx * (w - 1), sy + ny * (w - 1), on ? "y" : "x");
        line(bx - nx * (w - 1), by - ny * (w - 1), sx - nx * (w - 1), sy - ny * (w - 1), "u");
      });
    });
    part(() => { poly([[36, 36], [44, 43], [36, 51], [29, 43]], "w"); poly([[36, 36], [36, 44], [29, 43]], "x"); poly([[36, 44], [44, 43], [36, 51]], "v"); line(36, 36, 36, 50, "y"); });
    const g0 = gems[lit % 6], k = f % 8;
    spark(Math.round(g0[0] + (g0[2] - g0[0]) * 0.7), Math.round(g0[1] + (g0[3] - g0[1]) * 0.7), k < 2 || k > 5 ? 1 : 3, "W", "y");
    // 気泡
    [[20, 0, 1.8], [54, 16, 1.5], [24, 30, 1.2], [50, 40, 2]].forEach(([x, o, r]) => {
      const p = ((f + o) % 48) / 48;
      const y = 60 - p * 33, xx = x + Math.sin(p * 12) * 1.3;
      for (let q = 0; q < 8; q++) glint(xx + Math.cos(q * Math.PI / 4) * r, y + Math.sin(q * Math.PI / 4) * r, "a");
      glint(xx - r * 0.3, y - r * 0.3, "W");
    });
    // ガラスの反射と目盛り
    line(19, 28, 19, 52, "W"); line(20, 28, 20, 40, "W"); line(19, 56, 19, 58, "W");
    for (let y = 30; y <= 54; y += 6) line(54, y, 57, y, "a");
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
return crystal_growing_16bit;
},
function(){
const cheongsam_dress_16bit = (() => {
  const S = 76, OX = 1, OY = 3;
  const PAL = {
    K: "#251728", a: "#700c28", b: "#a4122c", c: "#d01e30", d: "#ee3c3c", e: "#ff705c",
    m: "#96600c", y: "#e0a41c", z: "#ffd444", q: "#fff6b0", W: "#ffffff", g: "#c88a14"
  };
  function scene(f, T) {
    const sway = y => y > 40 ? Math.sin(T - (y - 40) * 0.07) * 2.6 * (y - 40) / 25 : 0;
    const prof = [[10, 9], [14, 14], [19, 11.5], [24, 10.5], [30, 8], [33, 8.2], [40, 12], [44, 12.6], [54, 11.6], [63, 10.8], [65, 11]];
    const half = y => {
      for (let k = 1; k < prof.length; k++) {
        if (y <= prof[k][0]) {
          const [y0, w0] = prof[k - 1], [y1, w1] = prof[k];
          return w0 + (w1 - w0) * (y - y0) / (y1 - y0);
        }
      }
      return 11;
    };
    // 袖
    part(() => { poly([[27, 11], [19, 14], [17, 22], [24, 23], [28, 16]], "c"); line(18, 21, 24, 22, "z"); line(20, 14, 26, 12, "e"); });
    part(() => { poly([[45, 11], [53, 14], [55, 22], [48, 23], [44, 16]], "b"); line(48, 22, 54, 21, "y"); });
    // 身頃
    part(() => {
      for (let y = 10; y <= 65; y++) {
        const w = half(y), o = sway(y);
        const x0 = Math.round(36 - w + o), x1 = Math.round(36 + w + o);
        for (let x = x0; x <= x1; x++) {
          if (y < 13 && (x - x0 < 13 - y || x1 - x < 13 - y)) continue;
          if (y > 47 && x > 40 + o + (65 - y) * 0.05 && x < 40 + o + (y - 47) * 0.28) continue;
          const u = (x - x0) / (x1 - x0);
          let c = u < 0.1 ? "c" : u < 0.34 ? "d" : u < 0.7 ? "c" : u < 0.9 ? "b" : "a";
          if (y > 44) {
            const fold = Math.sin((x - o) * 0.75 + 1);
            if (fold > 0.75) c = "d";
            else if (fold < -0.8) c = "b";
          }
          put(x, y, c);
        }
      }
    });
    // 裾と切れ込みの金の縁取り
    for (let x = 20; x <= 54; x++) { put(x, 64 + 0, "z", "abcde"); put(x, 62, "y", "abcde"); }
    for (let y = 48; y <= 65; y++) {
      const o = sway(y);
      put(40 + o + (y - 47) * 0.28, y, "z", "abcde");
      put(39 + o, y, "y", "abcde");
    }
    // 立ち襟
    part(() => {
      poly([[30, 4], [42, 4], [43, 11], [29, 11]], "c");
      line(30, 4, 41, 4, "z"); line(29, 10, 42, 10, "z");
      line(31, 6, 31, 9, "e");
      line(36, 4, 36, 10, "a");
    });
    put(35, 7, "q"); put(37, 7, "q");
    // 斜めの合わせと飾り紐
    for (let k = 0; k <= 14; k++) {
      const x = 36 + k * 0.72, y = 11 + k * 0.75 + Math.sin(k / 14 * Math.PI) * 2.5;
      put(x, y, "z", "abcde"); put(x, y + 1, "a", "abcde");
    }
    for (const [x, y] of [[37, 13], [42, 19], [46, 23]]) {
      line(x - 2, y + 2, x + 2, y - 2, "q"); put(x, y, "m"); put(x - 2, y + 2, "z"); put(x + 2, y - 2, "z");
    }
    // 牡丹の刺繍
    const peony = (x, y, r) => {
      x = Math.round(x + sway(y));
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - 0.5;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, r * 0.62, r * 0.62, k >= 2 && k <= 4 ? "z" : "y", "abcde");
      }
      ell(x, y, r * 0.55, r * 0.55, "m");
      put(x, y, "q"); put(x - 1, y - 1, "z"); put(x + 1, y, "z");
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3;
        put(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r, "q", "yz");
      }
    };
    const leaf = (x, y, dx, dy) => {
      const o = sway(y);
      seg(x + o, y, x + dx + o, y + dy, 1.3, 0.4, "g", "abcde");
      put(x + o + dx * 0.4, y + dy * 0.4, "z", "g");
    };
    leaf(29, 49, -4, -6); leaf(34, 56, 4, 3); leaf(27, 55, -1, 6); leaf(31, 25, -5, 4); leaf(34, 22, 3, -4);
    peony(31, 51, 4.6);
    peony(30, 22, 3);
    peony(35, 40, 2.2);
    line(33, 46, 35, 43, "y", "abcde"); line(30, 56, 32, 60, "y", "abcde");
    // 刺繍を走る光
    const sweep = (f % 24) * 4 + 20;
    for (let y = 4; y <= 65; y++) {
      for (let x = 16; x <= 56; x++) {
        if (Math.abs(x + y - sweep) <= 2) {
          put(x, y, "q", "yzg");
          put(x, y, "W", "q");
          put(x, y, "e", "cd");
        }
      }
    }
    const k = f % 24;
    if (k >= 6 && k < 14) spark(Math.round(31 + sway(51)), 51, k < 8 || k > 11 ? 1 : 3, "W", "q");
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
return cheongsam_dress_16bit;
}
]);
