window.pixelBatch("4031-16bit",[
function(){
const aqueduct_bridge_16bit = (() => {
  const S = 76, OX = 2, OY = -2;
  const PAL = {
    K: "#251728", a: "#6e4a3c", b: "#a07450", c: "#c89c68", d: "#e4c48c", e: "#f6e2b4",
    u: "#1f5cb8", v: "#3a94e4", w: "#80d0fa", W: "#f0fcff", g: "#4c9a40", h: "#8cd058"
  };
  function scene(f, T) {
    const stone = (x, y) => {
      const row = Math.floor(y / 5);
      if (y % 5 === 0) return "b";
      if ((x + row * 4) % 9 === 0) return "b";
      if (y % 5 === 1) return "e";
      return (x * 5 + row * 11) % 13 < 3 ? "c" : "d";
    };
    const arch = (x, y, cx, r, top) => y >= top + r ? Math.abs(x - cx) <= r : (x - cx) ** 2 + (y - top - r) ** 2 <= r * r + 1;
    // 下段
    part(() => {
      fill(4, 40, 61, 64, (x, y) => ![14, 32.5, 51].some(cx => arch(x, y, cx, 7, 44)), stone);
      for (const cx of [14, 32.5, 51]) {
        for (let y = 43; y <= 64; y++) for (let x = Math.floor(cx - 9); x <= cx + 9; x++) {
          if (arch(x, y, cx, 7, 44)) continue;
          if (arch(x, y, cx, 9, 42)) put(x, y, x < cx && (x + y) % 6 ? "e" : (x + y) % 6 ? "c" : "a");
        }
      }
      rect(4, 62, 58, 3, "b", "bcde");
    });
    part(() => { rect(4, 37, 59, 4, "c"); rect(4, 37, 59, 1, "e"); rect(4, 40, 59, 1, "a"); });
    // 上段
    part(() => {
      const cs = [10.5, 21.5, 32.5, 43.5, 54.5];
      fill(6, 24, 59, 36, (x, y) => !cs.some(cx => arch(x, y, cx, 3.6, 27)), stone);
      for (const cx of cs) {
        for (let y = 25; y <= 36; y++) for (let x = Math.floor(cx - 5); x <= cx + 5; x++) {
          if (!arch(x, y, cx, 3.6, 27) && arch(x, y, cx, 5, 25.6)) put(x, y, (x + y) % 4 ? "e" : "b");
        }
      }
    });
    // 水路
    part(() => {
      rect(4, 21, 58, 4, "c"); rect(4, 21, 58, 1, "e"); rect(4, 24, 58, 1, "a");
    });
    part(() => {
      rect(5, 16, 57, 5, "v");
      rect(5, 20, 57, 1, "u");
      for (let x = 5; x < 62; x++) {
        const p = ((x - f) % 12 + 12) % 12;
        if (p < 4) put(x, 17, "w");
        if (p === 1 || p === 2) put(x, 17, "W");
        if (((x - f * 2) % 16 + 16) % 16 < 3) put(x, 19, "w");
      }
    });
    part(() => { rect(4, 14, 3, 8, "d"); rect(4, 14, 3, 2, "e"); });
    // 滝
    part(() => {
      poly([[60, 16], [64, 17], [66, 22], [66, 63], [62, 63], [62, 23], [60, 20]], (x, y) => {
        const p = ((y - f * 2 + (x % 3) * 4) % 12 + 12) % 12;
        return p < 3 ? "W" : p < 7 ? "w" : "v";
      });
    });
    part(() => {
      const r = f % 8 < 4 ? 0 : 1;
      ell(61, 63.5, 4 + r, 2.4, "vwW");
      ell(65, 63.5 - r, 2.2, 2, "wW");
    });
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 4) % 16;
      if (p < 9) glint(59 - (i % 2) * 2 + i * 2 + (i - 2) * p / 4, 60 - Math.sin(p / 9 * Math.PI) * 6, "w");
    }
    // 橋脚の台石
    for (const x of [6, 23, 42, 58]) {
      part(() => { rect(x - 2, 62, 5, 3, "c"); rect(x - 2, 62, 5, 1, "e"); });
    }
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 18 : 42, 16, k < 2 || k > 5 ? 1 : 2, "W", "w");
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
return aqueduct_bridge_16bit;
},
function(){
const food_truck_16bit = (() => {
  const S = 76, OX = 2, OY = 4;
  const PAL = {
    K: "#251728", a: "#2f7c70", b: "#48aa94", c: "#70d0b4", d: "#a2ecd0", e: "#d8fff0",
    r: "#d02c38", s: "#f8545a", W: "#fffaf0", t: "#d8ccc0",
    h: "#34283c", i: "#5a485c", g: "#8c8ca4", l: "#d8dcec",
    y: "#ffd040", o: "#e08828", n: "#8c5430", u: "#4c88d8", v: "#a8dcfa", p: "#ffd0a8"
  };
  function scene(f, T) {
    const dy = f % 12 < 6 ? 0 : 1;
    // 車体
    part(() => {
      poly([[5, 24], [9, 18], [46, 18], [52, 22], [59, 24], [63, 34], [67, 39], [67, 55], [5, 55]].map(p => [p[0], p[1] + dy]), "c");
      rect(5, 18 + dy, 45, 4, "d", "c");
      rect(5, 47 + dy, 63, 4, "W", "c");
      rect(5, 51 + dy, 63, 5, "b", "c");
      rect(5, 24 + dy, 3, 23, "d", "c");
      rect(46, 24 + dy, 2, 31, "b", "cd");
      line(12, 19 + dy, 42, 19 + dy, "e");
    });
    // 運転席の窓
    part(() => {
      poly([[50, 27 + dy], [58, 27 + dy], [62, 39 + dy], [50, 39 + dy]], "u");
      line(52, 37 + dy, 57, 29 + dy, "v"); line(55, 37 + dy, 58, 33 + dy, "v");
    });
    rect(49, 42 + dy, 4, 1, "a"); ell(65, 44 + dy, 2, 2.4, "oyW");
    rect(64, 51 + dy, 4, 3, "l");
    // 調理窓
    part(() => { rect(11, 29 + dy, 31, 15, "h"); rect(12, 30 + dy, 29, 4, "i"); });
    // 店員
    ell(32, 36 + dy, 4, 4, "opp");
    rect(29, 30 + dy, 7, 3, "W"); ell(32.5, 30 + dy, 3.5, 2.2, "tWW");
    put(30, 36 + dy, "K"); put(33, 36 + dy, "K"); put(31, 38 + dy, "r");
    rect(28, 40 + dy, 9, 4, "W"); put(32, 41 + dy, "r");
    // 寸胴鍋と瓶
    part(() => { rect(14, 38 + dy, 9, 6, "g"); rect(15, 38 + dy, 2, 6, "l"); rect(13, 37 + dy, 11, 2, "l"); });
    rect(37, 38 + dy, 3, 6, "r"); rect(37, 36 + dy, 3, 2, "y");
    // カウンター
    part(() => { rect(9, 44 + dy, 35, 3, "n"); rect(9, 44 + dy, 35, 1, "o"); });
    // 日よけ
    const sw = Math.round(Math.sin(T * 2) * 1.4);
    part(() => {
      for (let y = 22; y <= 31; y++) {
        const t = (y - 22) / 9;
        for (let x = Math.round(11 - 3 * t); x <= Math.round(42 + 3 * t); x++) {
          const col = Math.floor((x - 8 - sw * t) / 5);
          const off = ((x - 8 - sw * t) % 5 + 5) % 5;
          if (y === 31 && (off < 1 || off > 3.6)) continue;
          const red = (col & 1) === 0;
          put(x, y + dy, red ? (y < 25 ? "s" : y > 29 ? "r" : "s") : (y > 29 ? "t" : "W"));
        }
      }
      rect(11, 22 + dy, 32, 1, "l");
    });
    // 屋根の看板（絵のみ）
    part(() => {
      rect(17, 11 + dy, 20, 8, "y");
      rect(18, 12 + dy, 18, 1, "W");
      ell(23, 15 + dy, 3, 2.4, "noo"); rect(20, 15 + dy, 7, 1, "h");
      ell(31, 15 + dy, 2.6, 2.6, "rsW");
      put(31, 12 + dy, "a");
    });
    // 煙突
    part(() => { rect(41, 13 + dy, 4, 6, "g"); rect(40, 12 + dy, 6, 2, "l"); });
    // 車輪
    for (const cx of [17, 54]) {
      part(() => { ell(cx, 57, 8, 8, "h"); ell(cx, 57, 5, 5, "gll"); });
      const a = T * 2 + cx;
      for (let k = 0; k < 4; k++) {
        const q = a + k * Math.PI / 2;
        put(cx + Math.cos(q) * 3, 57 + Math.sin(q) * 3, "i");
      }
      ell(cx, 57, 1.4, 1.4, "h");
    }
    // 湯気
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const y = 36 - p * 5, x = 18 + Math.sin(p * 9 + i) * 2;
      glint(x, y + dy, "W"); glint(x, y - 1 + dy, "l"); glint(x + 1, y - 2 + dy, "W");
      const y2 = 10 - p * 7, x2 = 43 + Math.sin(p * 6) * 3 + p * 6, r = 1 + p * 2.4;
      if (p < 0.9) part(() => { ell(x2, y2 + 0.5, r, r, "lWW"); });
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
return food_truck_16bit;
},
function(){
const penny_farthing_16bit = (() => {
  const S = 76, OX = 3, OY = 2;
  const PAL = {
    K: "#251728", a: "#2e2a40", b: "#4c4866", c: "#7c7896", d: "#b4b4cc", e: "#e6eaf8", W: "#ffffff",
    m: "#6a3420", n: "#9c5430", o: "#cc8448"
  };
  function scene(f, T) {
    const dy = f % 12 < 6 ? 0 : -1;
    const wheel = (cx, cy, R, spokes, turn) => {
      part(() => {
        fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          return d <= R && d >= R - 3.4;
        }, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d < R - 2.2) return "d";
          return (x - cx) + (y - cy) < -R * 0.6 ? "c" : (x - cx) + (y - cy) > R * 0.7 ? "a" : "b";
        });
      });
      for (let k = 0; k < spokes; k++) {
        const q = turn + k * Math.PI * 2 / spokes;
        line(cx, cy, cx + Math.cos(q) * (R - 4), cy + Math.sin(q) * (R - 4), k % 3 === 0 ? "e" : "d");
      }
    };
    wheel(27, 40, 24, 12, f * Math.PI / 48);
    wheel(58, 56, 8.6, 8, f * Math.PI / 16);
    // 後ろへ伸びる背骨
    part(() => {
      let q = [30, 17 + dy];
      for (let k = 1; k <= 14; k++) {
        const p = bez([30, 17 + dy], [50, 14 + dy], [57, 36 + dy], [58, 56], k / 14);
        seg(q[0], q[1], p[0], p[1], 1.7, 1.7, "b");
        q = p;
      }
      for (let k = 1; k <= 12; k++) {
        const p = bez([30, 17 + dy], [50, 14 + dy], [57, 36 + dy], [58, 56], k / 14);
        put(p[0], p[1] - 1, "c");
      }
    });
    // 前フォーク
    part(() => {
      seg(27, 40, 31, 11 + dy, 2, 1.6, "b");
      line(26, 39, 30, 12 + dy, "d");
    });
    // ハンドル
    part(() => {
      seg(31, 11 + dy, 26, 8 + dy, 1.2, 1.2, "c");
      seg(31, 11 + dy, 38, 9 + dy, 1.2, 1.2, "c");
      seg(26, 8 + dy, 22, 11 + dy, 1.2, 1.2, "c");
    });
    part(() => { ell(21.5, 12 + dy, 2.6, 2, "mno"); });
    part(() => { ell(39, 9 + dy, 2.6, 2, "mno"); });
    // サドル
    part(() => {
      poly([[34, 12 + dy], [40, 14 + dy], [49, 15 + dy], [50, 18 + dy], [42, 19 + dy], [35, 16 + dy]], "n");
      line(36, 14 + dy, 46, 16 + dy, "o");
      line(39, 18 + dy, 48, 18 + dy, "m");
    });
    seg(43, 19 + dy, 44, 22 + dy, 0.8, 0.8, "c");
    // ハブとペダル
    const q = f * Math.PI / 12;
    for (const s of [1, -1]) {
      const px = 27 + Math.cos(q) * 8 * s, py = 40 + Math.sin(q) * 8 * s;
      part(() => { seg(27, 40, px, py, 1, 1, "d"); });
      part(() => { rect(px - 3, py - 1, 7, 3, "n"); rect(px - 3, py - 1, 7, 1, "o"); });
    }
    part(() => { ell(27, 40, 3.6, 3.6, "bcdeW"); });
    part(() => { ell(58, 56, 2, 2, "cde"); });
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 13 : 41, f < 24 ? 24 : 55, k < 2 || k > 5 ? 1 : 2, "W", "e");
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
return penny_farthing_16bit;
},
function(){
const ink_line_pot_16bit = (() => {
  const S = 76, OX = 2, OY = -7;
  const PAL = {
    K: "#251728", a: "#6a2e14", b: "#98481c", c: "#c46e28", d: "#e89840", e: "#ffc870",
    h: "#171020", i: "#342a48", j: "#6c6490", g: "#4c7c44", t: "#8cbc64",
    W: "#fffaf0", s: "#e8d0a8", u: "#c8a478", v: "#a07c58", r: "#d03838"
  };
  function scene(f, T) {
    const p = f;
    // 下の板
    part(() => {
      rect(4, 56, 64, 7, "s");
      rect(4, 63, 64, 2, "v");
      line(6, 59, 22, 59, "u"); line(30, 61, 58, 61, "u"); line(44, 58, 52, 58, "u");
    });
    if (p >= 19) {
      for (let x = 42; x <= 62; x++) {
        if (p > 40 && (x * 3 + p) % 5 === 0) continue;
        put(x, 57, "h"); if (x % 7 === 3) put(x, 58, "i");
      }
    }
    // 胴
    part(() => {
      poly([[4, 29], [9, 24], [31, 24], [37, 31], [46, 33], [46, 42], [40, 48], [30, 53], [11, 53], [4, 44]], "c");
      rect(4, 24, 33, 7, "d", "c");
      rect(4, 46, 44, 8, "b", "c");
      line(9, 25, 30, 25, "e"); line(31, 31, 44, 34, "e");
      line(5, 31, 5, 43, "d");
      line(12, 52, 29, 52, "a");
    });
    // 墨池
    part(() => {
      ell(33.5, 36, 9, 5, "abccd");
      ell(33.5, 36, 6.5, 3.2, "h");
      line(29, 35, 33, 34, "j"); put(35, 37, "i");
    });
    // 糸車の窪みと車
    part(() => { ell(15.5, 34, 9, 9, "a"); });
    const turn = p >= 12 && p < 36 ? (p - 12) * Math.PI / 6 : 0;
    part(() => {
      fill(8, 27, 23, 41, (x, y) => { const d = Math.hypot(x - 15.5, y - 34); return d <= 7.4 && d >= 5; }, (x, y) => (x - 15) + (y - 34) < -4 ? "e" : "d");
      for (let k = 0; k < 6; k++) {
        const q = turn + k * Math.PI / 3 + 0.26;
        seg(15.5, 34, 15.5 + Math.cos(q) * 5.5, 34 + Math.sin(q) * 5.5, 0.8, 0.8, "d");
      }
      ell(15.5, 34, 2, 2, "cde");
    });
    // 鶴と亀の彫り
    part(() => { ell(14, 48, 4.4, 3.2, "bde"); ell(19, 48, 1.6, 1.4, "e"); put(11, 51, "e"); put(16, 51, "e"); });
    line(12, 47, 16, 47, "a"); line(14, 46, 14, 50, "a");
    part(() => {
      poly([[29, 47], [22, 43], [25, 48]], "W"); poly([[30, 47], [37, 42], [34, 48]], "W");
      ell(30, 48, 3.4, 2, "sWW"); line(32, 47, 35, 45, "W"); put(36, 44, "r");
    });
    line(29, 50, 28, 52, "e"); line(31, 50, 32, 52, "e");
    // 軽子（針）
    part(() => {
      rect(62, 45, 4, 11, "c"); rect(62, 45, 1, 11, "e");
      ell(64, 43, 3, 3, "abcde");
    });
    // 墨糸
    let mid = 46;
    if (p >= 8 && p < 18) mid = 46 - Math.min(12, (p - 7) * 2);
    else if (p >= 18 && p < 21) mid = 57;
    else if (p >= 21 && p < 33) mid = 46 + Math.round((p % 2 ? -1 : 1) * (33 - p) / 2);
    for (let x = 42; x <= 62; x++) {
      const y = x <= 52 ? 43 + (mid - 43) * (x - 42) / 10 : mid + (47 - mid) * (x - 52) / 10;
      const y2 = x + 1 <= 52 ? 43 + (mid - 43) * (x - 41) / 10 : mid + (47 - mid) * (x - 51) / 10;
      for (let k = Math.round(Math.min(y, y2)); k <= Math.max(Math.round(y), Math.round(y2) - 1); k++) glint(x, k, "h");
      glint(x, y, "h");
    }
    if (p >= 8 && p < 18) {
      part(() => { ell(52, mid - 2, 2.4, 2.4, "opp".length ? "suW" : "s"); });
    }
    // 飛び散る墨
    if (p >= 19 && p <= 28) {
      const d = p - 18;
      [[-6, -5], [-2, -8], [3, -7], [7, -4], [9, -1], [-9, -2]].forEach(([vx, vy], k) => {
        const x = 52 + vx * d / 7, y = 55 + vy * d / 6 + d * d / 16;
        glint(x, y, "h");
        if (k % 2 === 0 && d < 7) { glint(x + 1, y, "h"); glint(x, y + 1, "i"); }
      });
    }
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 10 : 38, 27, k < 2 || k > 5 ? 1 : 2, "W", "e");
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
return ink_line_pot_16bit;
},
function(){
const hand_loom_16bit = (() => {
  const S = 76, OX = 1, OY = 2;
  const PAL = {
    K: "#251728", a: "#5c2c1c", b: "#8a4a28", c: "#b87038", d: "#dc9c54", e: "#f8c880",
    W: "#fffcf4", s: "#d8d0c8", i: "#1f2c70", j: "#3450a8", k: "#6888d8",
    r: "#b82c24", o: "#e8542c", p: "#ff9060", y: "#ffd860"
  };
  function scene(f, T) {
    const h = f % 24, leftward = f >= 24;
    // 経糸
    for (let x = 14; x <= 58; x += 3) {
      rect(x, 13, 2, 46, "W");
      rect(x + 1, 13, 1, 46, "s");
    }
    // 織り上がった布
    part(() => {
      rect(13, 41, 47, 17, (x, y) => {
        const row = y - 41;
        if (row < 3) return row === 0 ? "p" : "o";
        if (row < 5) return "W";
        if (row < 11) {
          const u = (x + 2) % 8, v = row - 5;
          const dd = Math.abs(u - 3.5) + Math.abs(v - 2.5);
          return dd < 2 ? "y" : dd < 3.5 ? "k" : "j";
        }
        if (row < 12) return "W";
        if (row < 15) return (x + row) % 4 < 2 ? "o" : "r";
        return "i";
      });
      for (let x = 14; x < 60; x += 3) for (let y = 41; y < 58; y += 2) put(x + 1, y, "i", "j");
    });
    // 枠
    part(() => {
      rect(6, 6, 7, 58, cyl(6, 12, "bcdecba"));
    });
    part(() => {
      rect(60, 6, 7, 58, cyl(60, 66, "bcdcbaa"));
    });
    part(() => {
      rect(6, 8, 61, 7, "c"); rect(6, 8, 61, 2, "e"); rect(6, 13, 61, 2, "b");
      for (let x = 16; x < 58; x += 9) line(x, 11, x + 4, 11, "d");
    });
    part(() => {
      rect(6, 56, 61, 6, "c"); rect(6, 56, 61, 2, "d"); rect(6, 60, 61, 2, "a");
    });
    for (const x of [9, 63]) { ell(x, 11, 2, 2, "ae"); ell(x, 59, 2, 2, "ae"); }
    part(() => { rect(5, 63, 11, 3, "b"); });
    part(() => { rect(57, 63, 11, 3, "b"); });
    // 筬
    let reed = 24;
    if (h >= 11 && h < 13) reed = 30;
    else if (h >= 13 && h < 17) reed = 34;
    else if (h >= 17 && h < 19) reed = 29;
    part(() => {
      rect(9, reed, 55, 3, "b"); rect(9, reed, 55, 1, "d");
      for (let x = 15; x <= 57; x += 3) rect(x, reed + 3, 1, 3, "a");
      rect(9, reed + 6, 55, 2, "c"); rect(9, reed + 6, 55, 1, "e");
    });
    // 杼
    const t = Math.min(1, h / 10);
    const ease = t * t * (3 - 2 * t);
    const sx = leftward ? 49 - 26 * ease : 23 + 26 * ease;
    const sy = 37;
    if (h < 15) line(leftward ? 58 : 14, 40, sx, 39, f >= 24 ? "j" : "o");
    part(() => {
      poly([[sx - 11, sy + 0.5], [sx - 5, sy - 2.5], [sx + 5, sy - 2.5], [sx + 11, sy + 0.5], [sx + 5, sy + 3], [sx - 5, sy + 3]], "d");
      line(sx - 6, sy - 2, sx + 6, sy - 2, "e");
      line(sx - 6, sy + 2, sx + 6, sy + 2, "b");
      rect(sx - 4, sy - 1, 9, 3, f >= 24 ? "j" : "o");
      line(sx - 3, sy - 1, sx + 3, sy - 1, f >= 24 ? "k" : "p");
    });
    if (h === 13 || h === 14) { spark(11, 40, 1, "y"); spark(61, 40, 1, "y"); }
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
return hand_loom_16bit;
},
function(){
const nutcracker_doll_16bit = (() => {
  const S = 76, OX = 1, OY = 3;
  const PAL = {
    K: "#251728", a: "#7c1428", b: "#b41e30", c: "#e03438", d: "#ff6258",
    h: "#1c1830", i: "#38305a", j: "#645c90",
    m: "#8a5410", y: "#e8a81c", z: "#ffd848", q: "#fff4a8",
    s: "#d89870", t: "#f4c49c", u: "#ffe0c0", W: "#fffcf4", w: "#c8ccdc",
    n: "#6a3a20", o: "#a86830", p: "#d89c54", g: "#2c7c50"
  };
  function scene(f, T) {
    let open = 0, crack = -1;
    if (f >= 6 && f < 10) open = (f - 5) * 1.5;
    else if (f >= 10 && f < 24) open = 6;
    else if (f >= 24) crack = f - 24;
    if (f === 24) open = 2;
    open = Math.round(open);
    // 台座
    part(() => { rect(17, 62, 39, 4, "g"); rect(17, 62, 39, 1, "z"); });
    // 脚と長靴
    part(() => { rect(27, 50, 8, 9, "W"); rect(38, 50, 8, 9, "w"); });
    part(() => { rect(26, 55, 10, 7, "i"); rect(27, 55, 2, 7, "j"); rect(24, 59, 12, 3, "h"); });
    part(() => { rect(37, 55, 10, 7, "h"); rect(38, 55, 2, 7, "i"); rect(37, 59, 12, 3, "h"); });
    // 上着
    part(() => {
      poly([[24, 34], [49, 34], [47, 46], [50, 53], [23, 53], [26, 46]], "c");
      rect(24, 34, 7, 20, "d", "c"); rect(43, 34, 8, 20, "b", "c");
      rect(36, 34, 2, 19, "a", "bcd");
    });
    for (let y = 38; y <= 44; y += 4) {
      line(30, y, 43, y, "z");
      put(30, y, "q"); put(33, y, "q"); put(40, y, "y"); put(43, y, "y");
    }
    part(() => { rect(25, 46, 23, 4, "h"); });
    part(() => { rect(33, 45, 7, 6, "z"); rect(35, 47, 3, 2, "m"); line(33, 45, 38, 45, "q"); });
    // 腕
    for (const [x, r] of [[20, "d"], [53, "b"]]) {
      part(() => { seg(x + (x < 30 ? 2 : -2), 37, x, 48, 3.4, 3, r); rect(x - 3, 45, 7, 3, "z"); });
      part(() => { ell(x, 51, 3, 3, "wWW"); });
    }
    // 肩章
    for (const x of [23, 50]) {
      part(() => {
        ell(x, 35, 5.5, 2.6, "myzq");
        for (let k = -4; k <= 4; k += 2) put(x + k, 38, "y");
      });
    }
    // 髪
    part(() => { ell(25, 25, 4.5, 8, "wwW"); ell(48, 25, 4.5, 8, "wwW"); });
    // 顔
    part(() => {
      rect(27, 17, 20, 15, "t");
      rect(27, 17, 3, 15, "u"); rect(44, 17, 3, 15, "s");
    });
    const blink = f === 40 || f === 41;
    for (const x of [31, 41]) {
      line(x - 1, 19, x + 2, 19, "h");
      if (blink) line(x - 1, 23, x + 2, 23, "h");
      else { rect(x - 1, 21, 4, 4, "W"); rect(x, 22, 2, 3, "h"); put(x, 22, "j"); }
    }
    rect(29, 26, 3, 2, "d"); rect(43, 26, 3, 2, "d");
    part(() => { rect(35, 22, 4, 6, "s"); rect(35, 22, 2, 5, "u"); });
    // 口
    rect(29, 30, 16, 2 + open, "a");
    rect(30, 30, 14, 1, "W");
    if (open >= 4) {
      part(() => { ell(36.5, 34, 4, 3, "noop"); line(36, 31, 37, 37, "n"); });
    }
    // 下あごと白ひげ
    part(() => {
      const y = 33 + open;
      poly([[27, y - 1], [47, y - 1], [46, y + 4], [42, y + 3], [40, y + 7], [37, y + 5], [34, y + 7], [32, y + 3], [28, y + 4]], "W");
      line(30, y + 2, 32, y + 1, "w"); line(36, y + 1, 37, y + 4, "w"); line(43, y + 1, 41, y + 3, "w");
    });
    rect(31, 33 + open, 12, 1, "W");
    part(() => {
      seg(36, 29, 29, 30, 1.8, 1, "W"); seg(38, 29, 45, 30, 1.8, 1, "w");
    });
    // 高帽子
    part(() => {
      rect(27, 4, 20, 13, cyl(27, 46, "hijiihh"));
      rect(27, 4, 20, 2, "j");
    });
    part(() => { rect(26, 13, 22, 3, "z"); rect(26, 13, 22, 1, "q"); });
    part(() => { rect(25, 16, 24, 2, "h"); });
    part(() => { ell(37, 9, 3, 3, "myzq"); });
    part(() => { ell(49, 8, 2.4, 5, "bcd"); ell(50, 5, 2, 2.4, "cd"); });
    // 割れた胡桃
    if (crack >= 0 && crack < 14) {
      const d = Math.min(crack, 10);
      for (const s of [-1, 1]) {
        const x = 36.5 + s * (7 + d * 1.6), y = 33 - 4 * Math.sin(Math.min(1, d / 6) * Math.PI) + d * d * 0.22;
        part(() => { ell(x, y, 3, 3, "noop"); ell(x - s * 1.2, y, 1.4, 1.8, "u"); });
      }
      if (crack < 5) { spark(16, 30, crack < 2 ? 1 : 2, "z", "q"); spark(57, 30, crack < 2 ? 1 : 2, "z", "q"); }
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
return nutcracker_doll_16bit;
},
function(){
const higanbana_flower_16bit = (() => {
  const S = 76, OX = 0, OY = 3;
  const PAL = {
    K: "#251728", a: "#8c0c2c", b: "#c4142c", c: "#ee2c30", d: "#ff5c48", e: "#ff9878",
    g: "#2c6c34", h: "#48a03c", i: "#88d058", y: "#ffd850", z: "#fff6b0"
  };
  function scene(f, T) {
    const sw = y => Math.sin(T) * 2.2 * Math.max(0, (64 - y)) / 36;
    const cx = 36, cy = 31;
    // 茎
    part(() => {
      let q = [36, 65];
      for (let k = 1; k <= 8; k++) {
        const y = 65 - k * 4, p = [36 + sw(y), y];
        seg(q[0], q[1], p[0], p[1], 1.6, 1.6, "h");
        q = p;
      }
      for (let y = 36; y < 65; y++) put(35 + sw(y), y, "i", "h");
      for (let y = 36; y < 65; y++) put(37 + sw(y), y, "g", "h");
    });
    const ox = cx + sw(cy), oy = cy;
    // 雄しべ
    const stamens = [[-28, 1, -10, -9], [-24, -16, -9, -15], [-14, -25, -4, -18], [-2, -28, 3, -18], [11, -26, 6, -18], [22, -19, 10, -17], [28, -5, 12, -13], [27, 12, 14, -3], [-27, 14, -14, -2]];
    stamens.forEach(([ex, ey, mx, my], i) => {
      const w = Math.sin(T * 2 + i) * 0.8;
      let q = [ox, oy];
      for (let k = 1; k <= 14; k++) {
        const p = bez([ox, oy], [ox + mx * 0.7, oy + my * 0.7], [ox + mx * 2, oy + my * 1.4], [ox + ex + w, oy + ey + w], k / 14);
        line(q[0], q[1], p[0], p[1], k < 7 ? "b" : "c");
        q = p;
      }
    });
    // 反り返る花弁
    const petals = [
      [[-17, -14], [-22, -2]], [[17, -14], [22, -2]], [[-8, -19], [-19, -13]], [[9, -19], [19, -12]],
      [[-21, -5], [-19, 9]], [[21, -5], [19, 9]], [[-1, -19], [8, -14]],
      [[-15, 4], [-9, 14]], [[15, 4], [9, 14]], [[-11, -10], [-18, -5]], [[11, -10], [18, -4]], [[-2, 9], [4, 15]]
    ];
    petals.forEach(([m, e], i) => {
      const w = Math.sin(T * 2 + i * 0.8) * 0.7;
      const p0 = [ox, oy], p1 = [ox + m[0] * 0.7, oy + m[1] * 0.7], p2 = [ox + m[0] * 1.3, oy + m[1] * 1.1], p3 = [ox + e[0] + w, oy + e[1] + w];
      part(() => {
        let q = p0;
        for (let k = 1; k <= 12; k++) {
          const t = k / 12, p = bez(p0, p1, p2, p3, t);
          const r = 0.7 + 1.5 * Math.sin(Math.PI * t * 0.9);
          seg(q[0], q[1], p[0], p[1], r, r, i % 3 === 2 ? "b" : "c");
          q = p;
        }
        for (let k = 3; k <= 10; k++) {
          const p = bez(p0, p1, p2, p3, k / 12);
          put(p[0], p[1] - 1, k > 7 ? "e" : "d", "bc");
          put(p[0], p[1] + 1, "a", "bc");
        }
      });
    });
    part(() => { ell(ox, oy + 1, 4, 3.5, "abcd"); });
    // 雄しべの手前と葯
    stamens.forEach(([ex, ey], i) => {
      const w = Math.sin(T * 2 + i) * 0.8;
      const x = Math.round(ox + ex + w), y = Math.round(oy + ey + w);
      part(() => { rect(x, y, 2, 2, "y"); });
      const p = (f + i * 5) % 48;
      if (p < 10) spark(x, y, p < 3 || p > 6 ? 1 : 2, "z", "y");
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
return higanbana_flower_16bit;
},
function(){
const diamond_dust_16bit = (() => {
  const S = 76, OX = 3, OY = 1;
  const PAL = {
    K: "#251728", a: "#2c5c9c", b: "#4c90cc", c: "#80c4ee", d: "#b8e6fc", e: "#e4f8ff", W: "#ffffff",
    y: "#fff4b8", v: "#9ca8ec"
  };
  function scene(f, T) {
    // 光の柱（間引いた点描）
    for (let y = 3; y < 68; y++) {
      const half = 9 + y * 0.18;
      for (let x = Math.round(36 - half); x <= Math.round(36 + half); x++) {
        const edge = Math.abs(x - 36) > half - 2;
        if (edge) { if ((y + x) % 2 === 0 && (y + Math.floor(f / 2)) % 8 < 3) glint(x, y, "c"); }
        else if ((x * 2 + y - Math.floor(f / 2)) % 6 === 0 && (y + x) % 2 === 0) glint(x, y, "d");
        else if (Math.abs(x - 33) < 3 && (x + y) % 3 === 0) glint(x, y, "d");
      }
    }
    const hex = (cx, cy, r, rot, tone) => {
      cx = Math.round(cx); cy = Math.round(cy);
      const pts = [];
      for (let k = 0; k < 6; k++) pts.push([cx + Math.cos(rot + k * Math.PI / 3) * r, cy + Math.sin(rot + k * Math.PI / 3) * r]);
      const inside = (x, y) => pts.every((p, k) => {
        const q = pts[(k + 1) % 6];
        return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) >= -0.6;
      });
      for (let y = cy - Math.ceil(r); y <= cy + Math.ceil(r); y++) {
        for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
          if (!inside(x, y)) continue;
          const rim = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
          const s = (x - cx) + (y - cy);
          let col = rim ? (s > r * 0.4 ? "a" : "b") : s < -r * 0.3 ? "e" : s > r * 0.3 ? "c" : "d";
          if (tone) col = rim ? "b" : s < 0 ? "W" : "e";
          glint(x, y, col);
        }
      }
      if (r >= 4) {
        for (let k = 0; k < 3; k++) {
          const a = rot + k * Math.PI / 3;
          for (let d = -r + 2; d <= r - 2; d++) glint(cx + Math.cos(a) * d, cy + Math.sin(a) * d, tone ? "c" : "W");
        }
        glint(cx, cy, "W");
      }
    };
    const flakes = [
      [23, 4, 6.5, 1], [49, 26, 6, 1], [30, 44, 5.5, 1], [57, 52, 4.5, 1], [13, 30, 4.5, 1],
      [44, 6, 3.5, 2], [17, 56, 3.5, 1], [61, 14, 3, 1], [38, 24, 3, 2], [8, 8, 2.5, 1], [47, 46, 2.5, 2], [63, 36, 2.5, 1]
    ];
    flakes.forEach(([x, y0, r, spd], i) => {
      const y = 8 + ((y0 + f * spd * 60 / 48) % 56);
      const xx = x + Math.sin(T + i * 1.7) * 2;
      const p = (f + i * 9) % 48;
      const rot = (f * (i % 2 ? 1 : -1) * Math.PI / 72) + i;
      hex(xx, y, r, rot, p < 8);
      if (p < 10) spark(Math.round(xx - r * 0.5), Math.round(y - r * 0.5), p < 3 || p > 6 ? 2 : 3, "W", "c");
    });
    for (let i = 0; i < 22; i++) {
      const x = 6 + (i * 23) % 61, y = 4 + ((i * 17 + f * 60 / 48) % 61);
      const p = (f + i * 5) % 16;
      if (p < 4) { spark(x, y, 1, "b"); glint(x, y, "W"); }
      else { glint(x, y, i % 3 ? "b" : "v"); if (p < 10) glint(x + 1, y, "c"); }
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
return diamond_dust_16bit;
},
function(){
const head_mirror_16bit = (() => {
  const S = 76, OX = 1, OY = 4;
  const PAL = {
    K: "#251728", h: "#1a1424", i: "#342a40", j: "#5a4c68", k: "#8c7c9c",
    a: "#5c6484", b: "#8890b0", c: "#b4c0dc", d: "#dce6f8", e: "#f4f8ff", W: "#ffffff",
    m: "#8a7040", y: "#e0b860", z: "#fff0b0", u: "#a8dcff"
  };
  function scene(f, T) {
    const tilt = Math.sin(T);
    const cx = 36 + Math.round(tilt * 1.4), cy = 40;
    const rx = 21 - Math.abs(tilt) * 2.2, ry = 21;
    // 革バンド
    part(() => {
      fill(4, 4, 68, 46, (x, y) => {
        const o = ((x - 36) / 30) ** 2 + ((y - 24) / 19) ** 2;
        const n = ((x - 36) / 24) ** 2 + ((y - 24) / 12) ** 2;
        return o <= 1 && n >= 1;
      }, (x, y) => {
        const v = (36 - x) / 30 * 0.6 + (24 - y) / 19;
        return v > 0.75 ? "k" : v > 0.2 ? "j" : v > -0.5 ? "i" : "h";
      });
      for (let q = 0; q < 56; q++) {
        const a = q / 56 * Math.PI * 2;
        if (q % 2) put(36 + Math.cos(a) * 27, 24 + Math.sin(a) * 15.5, "k");
      }
    });
    part(() => { rect(61, 19, 7, 10, "y"); rect(63, 21, 3, 6, "i"); rect(61, 19, 7, 1, "z"); });
    // 支柱
    part(() => { seg(36, 11, cx, cy - ry + 3, 2.6, 2.6, "c"); line(35, 12, cx - 1, cy - ry + 2, "e"); });
    part(() => { ell(36, 10, 4.5, 4, "abcde"); });
    put(36, 10, "a");
    // 反射鏡
    part(() => { ell(cx, cy, rx + 1, ry + 1, "abbccd"); });
    ell(cx, cy, rx - 2, ry - 2, "a");
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx - 3)) ** 2 + ((y - cy) / (ry - 3)) ** 2 <= 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      const s = u + v;
      if (d > 0.52) return s < -0.3 ? "b" : s > 0.5 ? "e" : "c";
      return s < -0.5 ? "c" : s > 0.45 ? "b" : "d";
    });
    // 流れる反射光
    const sweep = ((f % 24) / 24) * 76 - 38;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx - 3)) ** 2 + ((y - cy) / (ry - 3)) ** 2 <= 1, (x, y) => {
      const s = (x - cx) + (y - cy) * 0.7 - sweep;
      return Math.abs(s) < 2.5 ? "W" : Math.abs(s - 6) < 1 ? "e" : null;
    });
    // 中央の穴
    part(() => { ell(cx + tilt, cy, 5.2 - Math.abs(tilt) * 0.5, 5.2, "abc"); });
    ell(cx + tilt, cy, 3.2 - Math.abs(tilt) * 0.3, 3.2, "h");
    put(cx + tilt + 1, cy + 1, "j");
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4;
      put(cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1), "W");
    }
    const k = f % 24;
    if (k >= 4 && k < 14) spark(cx - 10, cy - 10, k < 7 || k > 10 ? 2 : 4, "W", "u");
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
return head_mirror_16bit;
},
function(){
const doctor_bag_16bit = (() => {
  const S = 76, OX = 2, OY = 6;
  const PAL = {
    K: "#251728", a: "#5a2410", b: "#88401a", c: "#b45c22", d: "#d8822e", e: "#f6b054",
    h: "#2a1420", m: "#8a5c14", y: "#e0ac30", z: "#ffe478", W: "#fffcf4", w: "#d0d4e0",
    g: "#8890a8", i: "#484860", r: "#d82c38", s: "#ff7868", u: "#3884d8", v: "#88ccf8", t: "#2c8c58", q: "#78d890"
  };
  function scene(f, T) {
    let o = 0;
    if (f >= 8 && f < 14) o = (f - 7) / 6;
    else if (f >= 14 && f < 34) o = 1;
    else if (f >= 34 && f < 40) o = (39 - f) / 6;
    const lift = Math.round(o * 15);
    // 開いた奥側の口と持ち手
    part(() => {
      seg(27, 24 - lift, 29, 17 - lift, 2.4, 2.4, "b");
      seg(29, 17 - lift, 43, 17 - lift, 2.4, 2.4, "c");
      seg(43, 17 - lift, 45, 24 - lift, 2.4, 2.4, "b");
      line(30, 16 - lift, 42, 16 - lift, "e");
    });
    part(() => {
      poly([[11, 33], [15, 28 - lift], [23, 23 - lift], [49, 23 - lift], [57, 28 - lift], [61, 33]], "b");
      line(17, 27 - lift, 24, 24 - lift, "z"); line(24, 23 - lift, 48, 23 - lift, "z"); line(48, 24 - lift, 55, 27 - lift, "y");
    });
    if (lift > 1) {
      poly([[14, 34], [18, 30 - lift], [25, 26 - lift], [47, 26 - lift], [54, 30 - lift], [58, 34]], "h");
      const up = Math.round(o * 12);
      // 薬瓶
      part(() => {
        rect(41, 33 - up, 10, 12, "u"); rect(42, 33 - up, 2, 12, "v");
        rect(43, 29 - up, 6, 4, "v");
        rect(43, 27 - up, 6, 3, "r");
        rect(43, 36 - up, 7, 5, "W"); rect(46, 37 - up, 1, 3, "r"); rect(45, 38 - up, 3, 1, "r");
      });
      // 聴診器
      part(() => {
        const base = 36 - up;
        for (let k = 0; k <= 16; k++) {
          const a = Math.PI * (1 + k / 16);
          put(26 + Math.cos(a) * 8, base - 1 + Math.sin(a) * 8, "i");
          put(26 + Math.cos(a) * 7, base - 1 + Math.sin(a) * 7, "g");
        }
        rect(18, base - 1, 2, 9, "i"); rect(33, base - 1, 2, 9, "g");
        rect(17, base - 3, 4, 2, "w"); rect(32, base - 3, 4, 2, "w");
      });
      part(() => { ell(33, 36 - up + 2, 4, 4, "igwW"); });
    }
    // かばん本体
    part(() => {
      poly([[11, 33], [61, 33], [65, 42], [67, 58], [63, 64], [9, 64], [5, 58], [7, 42]], "c");
      rect(5, 33, 63, 8, "d", "c");
      rect(5, 56, 63, 9, "b", "c");
      line(9, 42, 7, 56, "e"); line(10, 41, 9, 48, "e");
      line(64, 44, 65, 57, "b");
      for (let x = 12; x < 62; x += 3) put(x, 61, "e");
      line(13, 41, 17, 55, "b"); line(59, 41, 55, 55, "a");
    });
    // 口金
    part(() => {
      rect(10, 32, 53, 4, "y"); rect(10, 32, 53, 1, "z"); rect(10, 35, 53, 1, "m");
    });
    part(() => { ell(36.5, 34, 3.5, 3.5, "myzW"); });
    for (const x of [17, 55]) part(() => { rect(x - 2, 36, 5, 6, "y"); rect(x - 2, 36, 1, 6, "z"); put(x, 39, "m"); });
    // 赤十字の札
    part(() => { rect(27, 43, 19, 16, "W"); rect(27, 57, 19, 2, "w"); });
    rect(34, 45, 5, 12, "r"); rect(30, 49, 13, 4, "r");
    line(34, 45, 34, 48, "s"); line(30, 49, 33, 49, "s");
    if (o === 1) {
      const k = (f - 14) % 10;
      if (k < 7) spark(f < 24 ? 12 : 60, 12, k < 2 || k > 4 ? 1 : 2, "z", "y");
    }
    const s = f % 48;
    if (s >= 40) spark(14 + (s - 40) * 1, 37, s < 42 || s > 45 ? 1 : 2, "W", "z");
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
return doctor_bag_16bit;
}
]);
