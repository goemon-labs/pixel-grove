window.pixelBatch("5241-16bit",[
function(){
const castle_town_view_16bit = (() => {
  // 城下町の夕景遠望
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const inPanel = (x, y) => {
    if (x < 5 || x > 62 || y < 6 || y > 61) return false;
    const dx = Math.max(0, 9 - x, x - 58), dy = Math.max(0, 10 - y, y - 57);
    return dx * dx + dy * dy <= 18;
  };
  function scene(f) {
    const ph = f / N * TAU;
    const bands = ["G", "H", "L", "e", "s", "o", "p"];
    area(5, 6, 62, 61, (x, y) => {
      if (!inPanel(x, y)) return "";
      const v = (y - 6) / 5.6;
      const k = Math.min(6, Math.floor(v + ((x + y) % 2 ? 0.25 : -0.05)));
      return bands[Math.max(0, k)];
    });
    // 夕日と雲
    ell(51, 33, 5, 5, "ooppW");
    for (const [cx, cy, w] of [[14, 14, 8], [48, 18, 9], [56, 11, 5]]) {
      const x = cx + Math.round(2 * Math.sin(ph + cy));
      area(x - w, cy - 1, x + w, cy + 1, (tx, y) => (inPanel(tx, y) && Math.abs(tx - x) < w - Math.abs(y - cy) * 3 ? (y > cy ? "L" : "M") : ""));
    }
    // 丘
    part(() => {
      area(5, 28, 62, 61, (x, y) => {
        if (!inPanel(x, y)) return "";
        const top = 30 + Math.pow(Math.abs(x - 31) / 31, 1.6) * 20;
        if (y < top) return "";
        return (x * 5 + y * 3) % 11 < 2 ? "g" : y < top + 2 ? "g" : "f";
      });
    });
    // 石垣と天守
    part(() => {
      poly([[19, 33], [43, 33], [46, 39], [16, 39]], (x, y) => ((x + (y % 4 < 2 ? 0 : 3)) % 6 === 0 || y % 3 === 0 ? "2" : "3"));
    });
    const tier = (cx, y, w, h) => {
      part(() => {
        rect(cx - w, y, w * 2 + 1, h, (x) => (x > cx + w - 3 ? "5" : "W"));
      });
      part(() => {
        poly([[cx - w - 4, y + 1], [cx - w + 1, y - 3], [cx + w - 1, y - 3], [cx + w + 4, y + 1]], (x, ty) => (ty < y - 1 ? "2" : "1"));
        px(cx - w - 4, y - 1, "1"); px(cx + w + 4, y - 1, "1");
        line(cx - w - 2, y, cx + w + 2, y, "3");
      });
    };
    tier(31, 28, 9, 6);
    tier(31, 21, 6, 5);
    tier(31, 15, 4, 4);
    part(() => poly([[27, 12], [31, 8], [35, 12]], "1"));
    px(27, 10, "o"); px(35, 10, "o");
    // 旗
    line(46, 20, 46, 34, "t"); px(46, 19, "o");
    part(() => {
      for (let i = 0; i < 9; i++) {
        const dy = Math.round(Math.sin(i * 0.8 - ph * 3) * (i / 5));
        rect(47 + i, 21 + dy, 1, 5, i % 4 < 2 ? "d" : "c");
        px(47 + i, 23 + dy, "w");
      }
    });
    // 天守の灯
    const lights = [];
    for (const [x, y] of [[26, 30], [31, 30], [36, 30], [28, 23], [34, 23], [31, 17]]) {
      rect(x, y, 2, 3, "1"); lights.push([x, y, 2, 2]);
    }
    // 赤屋根の町並み
    const house = (x, y, w, shade) => {
      part(() => {
        area(x, y, x + w - 1, y + 7, (tx, ty) => (inPanel(tx, ty) ? (tx > x + w - 3 ? "y" : "z") : ""));
      });
      part(() => {
        area(x - 2, y - 5, x + w + 1, y, (tx, ty) => {
          const inset = Math.max(0, y - 2 - ty);
          if (!inPanel(tx, ty) || tx < x - 2 + inset || tx > x + w + 1 - inset) return "";
          return ty === y ? "a" : (tx + ty) % 3 === 0 ? shade[0] : shade[1];
        });
      });
      const lx = x + Math.floor(w / 2) - 1;
      rect(lx, y + 2, 3, 3, "u"); lights.push([lx, y + 2, 3, 3]);
    };
    house(13, 43, 8, "bc");
    house(27, 42, 9, "cd");
    house(43, 43, 8, "bc");
    house(6, 52, 10, "cd");
    house(21, 52, 8, "bc");
    house(34, 51, 10, "cd");
    house(50, 52, 9, "bc");
    // 順にともる灯り
    const order = [6, 9, 0, 12, 7, 3, 10, 1, 8, 4, 11, 2, 5];
    order.forEach((idx, n) => {
      if (f < 2 + n * 3 && !(n < 3)) return;
      const [x, y, w, h] = lights[idx];
      rect(x, y, w, h, (tx, ty) => (inPanel(tx, ty) ? (ty === y ? "p" : "o") : ""));
    });
    // 帰る鳥
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 5 + Math.round(3 * Math.sin(ph)), y = 22 + k * 2 + (k % 2);
      const up = Math.floor(f / 4 + k) % 2 ? -1 : 0;
      dust(x, y, "1"); dust(x - 1, y + up, "1"); dust(x + 1, y + up, "1");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return castle_town_view_16bit;
},
function(){
const cone_hills_16bit = (() => {
  // 円錐丘の群れる大地
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 大地（厚みのある地面）
    part(() => {
      ell(34, 47, 27, 13, "u");
      ell(34, 51, 23, 11, "t");
      for (const [x, y] of [[12, 52], [22, 58], [39, 60], [50, 56], [30, 55]]) { rect(x, y, 3, 1, "v"); px(x + 1, y + 1, "x"); }
    });
    part(() => {
      ell(34, 42, 27, 14, "g");
      area(5, 28, 63, 56, (x, y) => {
        if (at(x, y) !== "g") return "";
        const h = (x * 7 + y * 13) % 29;
        return h < 3 ? "i" : h < 11 ? "h" : "";
      });
    });
    // 丸い円錐丘（奥から順に）
    const hills = [
      [23, 35, 9, 17], [44, 34, 10, 19], [33, 40, 11, 26], [15, 45, 8, 15], [53, 45, 8, 16],
      [24, 51, 10, 18], [45, 51, 11, 20]
    ];
    const lit = Math.floor(f * 7 / N);
    const rank = [1, 4, 3, 0, 6, 2, 5];
    hills.forEach(([cx, base, w, h], i) => {
      const on = rank[i] === lit;
      part(() => {
        area(cx - w, base - h, cx + w, base + 3, (x, y) => {
          const t = (y - (base - h)) / h;
          const half = t <= 1 ? w * Math.pow(Math.max(0, t), 0.68) + 0.8 : 0;
          const u = x - cx;
          if (t <= 1 && Math.abs(u) > half) return "";
          if (t > 1) {
            const nx = u / (w + 0.8), ny = (y - base) / 3;
            if (nx * nx + ny * ny > 1) return "";
          }
          const v = u / (half || w) + ((x * 3 + y * 5) % 7 === 0 ? 0.25 : 0);
          const ramp = on ? "nsoop" : "uvxxy";
          const k = v < -0.55 ? 3 : v < -0.1 ? (t < 0.3 ? 4 : 2) : v < 0.45 ? 2 : v < 0.75 ? 1 : 0;
          return ramp[k];
        });
        // 麓の草
        for (let x = cx - w; x <= cx + w; x++) {
          const y = base + Math.round(2.4 * Math.sqrt(Math.max(0, 1 - (x - cx) * (x - cx) / ((w + 1) * (w + 1)))));
          px(x, y, x % 3 === 0 ? "i" : "h");
          if (x % 4 === 1) px(x, y - 1, "h");
          px(x, y + 1, "g");
        }
      });
    });
    for (const [x, y] of [[11, 39], [35, 52], [56, 37], [16, 53], [38, 54]]) {
      part(() => ell(x, y, 2, 1.8, "fghi"));
    }
    // 渡る雲影
    const dark = { x: "v", v: "u", u: "t", y: "x", h: "g", i: "h", g: "f", p: "o", o: "n", s: "q", n: "m" };
    for (const off of [0, 40]) {
      const cx = ((f * 80 / N + off) % 80) - 6;
      area(cx - 11, 10, cx + 11, 62, (x, y) => {
        const nx = (x - cx + (y - 40) * 0.25) / 8, ny = (y - 42) / 24;
        const d = nx * nx + ny * ny;
        if (d > 1 || (d > 0.7 && (x + y) % 2)) return "";
        return dark[at(x, y)] || "";
      });
    }
    // 空の小雲
    for (const [cx, cy, k] of [[15, 13, 1], [52, 10, -1]]) {
      const x = cx + Math.round(3 * Math.sin(f / N * TAU) * k);
      part(() => {
        ell(x, cy, 6, 2.6, "45WW"); ell(x - 1, cy - 2, 3.4, 3, "5WW"); ell(x + 3, cy - 1, 2.6, 2.2, "5WW");
      });
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cone_hills_16bit;
},
function(){
const wave_sandstone_16bit = (() => {
  // 波打つ縞の砂岩谷
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const beam = f / N * 72 - 2;
    const gapL = (y) => 27 + 5 * Math.sin(y * 0.13 - 0.6) - Math.max(0, 20 - y) * 0.06 + Math.max(0, y - 44) * 0.55;
    const gapR = (y) => 41 + 5 * Math.sin(y * 0.11 - 0.2) + Math.max(0, 20 - y) * 0.06 - Math.max(0, y - 46) * 0.4;
    const bandAt = (x, y, side) => y + 4.5 * Math.sin((x + side * 9) * 0.19) + (x - 34) * side * 0.28 + 2 * Math.sin(x * 0.07 + y * 0.09);
    const cols = ["w", "s", "r", "y", "q", "s", "z", "r", "u", "s"];
    const lighter = { w: "W", s: "o", r: "s", y: "p", q: "r", z: "W", u: "v" };
    // 奥の岩壁
    area(14, 14, 54, 56, (x, y) => {
      const v = y + 3 * Math.sin(x * 0.28) - x * 0.1;
      const k = Math.floor(v / 4 + 20) % 4;
      return ["u", "q", "a", "t"][k];
    });
    area(24, 6, 46, 24, (x, y) => {
      const lim = 19 + 3 * Math.sin(x * 0.7);
      return y >= 9 && y < lim ? (y < lim - 4 ? "E" : "D") : "";
    });
    // 左右の岩肌
    for (const side of [1, -1]) {
      part(() => {
        area(4, 6, 64, 58, (x, y) => {
          const lo = side > 0 ? 6 + Math.max(0, 14 - y) * 0.7 + Math.max(0, y - 52) * 0.3 : gapR(y);
          const hi = side > 0 ? gapL(y) : 62 - Math.max(0, 16 - y) * 0.6 - Math.max(0, y - 52) * 0.3;
          const top = side > 0 ? 9 + Math.round(2 * Math.sin(x * 0.3)) : 7 + Math.round(2.4 * Math.sin(x * 0.25 + 2));
          if (x < lo || x > hi || y < top) return "";
          const v = bandAt(x, y, side);
          let c = cols[((Math.floor(v / 3.2) % cols.length) + cols.length) % cols.length];
          const edge = side > 0 ? hi - x : x - lo;
          if (edge < 2.2) c = side > 0 ? "y" : "q";
          else if (side < 0 && x > 57) c = c === "w" || c === "z" ? "y" : c === "s" ? "r" : c === "r" ? "q" : c;
          if (y <= top + 1) c = "y";
          // 縞に沿って走る光
          const d = Math.abs(x + (y - 30) * 0.3 - beam);
          if (d < 5 && (d < 3 || (x + y) % 2 === 0)) c = lighter[c] || c;
          return c;
        });
      });
    }
    // 砂の床
    part(() => {
      poly([[9, 57], [22, 53], [34, 55], [46, 52], [59, 56], [56, 61], [12, 61]], (x, y) => ((x * 5 + y * 7) % 13 === 0 ? "x" : y > 58 ? "x" : "y"));
      ell(34, 55, 9, 3.5, "xyyz");
    });
    // さらさら落ちる砂
    for (let y = 24; y < 54; y++) {
      const x = 34 + Math.round(Math.sin(y * 0.18));
      const v = (y - f * 2 + 96) % 8;
      dust(x, y, v < 2 ? "w" : v < 5 ? "y" : "o");
      if (v > 3) dust(x + 1, y, "x");
    }
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 4) % 12, dir = i % 2 ? 1 : -1;
      dust(34 + dir * (1 + k * 0.7), 53 - Math.round(k * (12 - k) / 10), k % 3 ? "z" : "n");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wave_sandstone_16bit;
},
function(){
const sinking_platform_16bit = (() => {
  // 乗ると沈む石の足場
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 沈み量: 沈む → とどまる → ゆっくり浮き戻る
    let d = 0;
    if (f >= 8 && f < 16) d = Math.round((1 - Math.pow(1 - (f - 7) / 8, 2)) * 8);
    else if (f >= 16 && f < 24) d = 8 + (f === 17 || f === 18 ? -1 : 0);
    else if (f >= 24 && f < 44) d = Math.round(8 * (1 + Math.cos((f - 23) / 21 * Math.PI)) / 2);
    const bob = f < 8 ? Math.round(0.7 * Math.sin(f / 8 * Math.PI)) : 0;
    const dy = d + bob;
    // 水面
    part(() => {
      ell(34, 46, 29, 15, "B");
      ell(34, 45, 27, 13, "C");
      area(6, 32, 62, 60, (x, y) => {
        if (at(x, y) !== "C") return "";
        const v = (x + Math.round(3 * Math.sin(y * 0.8 + f / N * TAU)) + y * 5) % 17;
        return v < 3 && y % 3 === 0 ? "D" : "";
      });
    });
    const ring = (rx, ry, c, gap) => {
      for (let i = 0; i < 160; i++) {
        const a = i / 160 * TAU;
        const x = Math.round(34 + rx * Math.cos(a)), y = Math.round(44 + ry * Math.sin(a));
        const w = at(x, y);
        if ((w === "C" || w === "D" || w === "B") && (!gap || i % 10 < 7)) px(x, y, c);
      }
    };
    // 広がる波紋
    for (let k = 0; k < 3; k++) {
      const t = f - 10 - k * 7;
      if (t >= 0 && t < 24) {
        const r = 21 + t * 0.4;
        ring(r, r * 0.46, t < 9 ? "E" : "D", t > 14);
      }
    }
    ring(22, 10.5, f % 16 < 8 ? "D" : "E", true);
    // 苔むした丸い石板
    const top = 27 + dy;
    const water = (x) => 42 + 8.5 * Math.sqrt(Math.max(0, 1 - (x - 34) * (x - 34) / 441));
    part(() => {
      area(13, top, 55, 62, (x, y) => {
        const u = (x - 34) / 20.5;
        if (Math.abs(u) > 1 || y > water(x)) return "";
        const lower = top + 15 + 9 * Math.sqrt(1 - u * u);
        if (y < top + 9 || y > lower) return "";
        if ((x + (y - dy > 48 ? 4 : 0)) % 13 === 0) return "1";
        return tone((u + 1) / 2, "12344");
      });
      area(13, top - 1, 55, top + 19, (x, y) => {
        const nx = (x - 34) / 20.5, ny = (y - top - 9) / 9.5, q = nx * nx + ny * ny;
        if (q > 1 || y > water(x)) return "";
        if (q > 0.8) return ny > 0 ? "4" : "5";
        return nx + ny * 1.4 < -0.5 ? "5" : nx + ny * 1.4 > 0.7 ? "3" : "4";
      });
    });
    // 苔
    const moss = [[22, 7, 6, 3], [30, 3, 7, 3], [44, 5, 5, 2.6], [47, 11, 6, 3], [27, 14, 6, 2.6], [38, 16, 5, 2], [17, 11, 3, 2]];
    moss.forEach(([x, y, rx, ry], i) => {
      area(x - rx - 1, top + y - ry - 1, x + rx + 1, top + y + ry + 1, (tx, ty) => {
        const nx = (tx - x) / rx, ny = (ty - top - y) / ry;
        const c = at(tx, ty);
        if (nx * nx + ny * ny > 1 + ((tx * 7 + ty * 3) % 5) * 0.08 - 0.16 || !c || !"345".includes(c)) return "";
        return ny < -0.3 ? "i" : ny > 0.4 ? "g" : (tx + ty + i) % 5 === 0 ? "j" : "h";
      });
    });
    line(33, top + 8, 37, top + 11, "2"); line(37, top + 11, 41, top + 10, "2");
    for (const [x, off] of [[15, 4], [24, 8], [46, 6], [52, 2]]) {
      const u = (x - 34) / 20.5, y = Math.round(top + 9 + 9.5 * Math.sqrt(1 - u * u));
      for (let k = 0; k < off; k++) if (y - 4 + k < water(x)) px(x + (k > 3 ? 1 : 0), y - 4 + k, k < 2 ? "h" : "g");
    }
    // 水際の泡
    for (let x = 14; x <= 54; x++) {
      const w = Math.floor(water(x));
      const u = (x - 34) / 20.5;
      if (Math.abs(u) <= 1 && top + 15 + 9 * Math.sqrt(1 - u * u) >= w && top + 9 - 9 * Math.sqrt(1 - u * u) <= w) {
        px(x, w + ((x + f) % 6 < 3 ? 0 : 1), (x + Math.floor(f / 2)) % 5 < 2 ? "W" : "E");
      }
    }
    // 沈み込みのしぶき
    if (f >= 11 && f < 22) {
      const t = f - 11;
      for (const [x0, dir] of [[14, -1], [54, 1], [20, -1], [48, 1]]) {
        const x = x0 + dir * Math.round(t * 0.6), y = 49 - Math.round(t * (11 - t) * (x0 < 18 || x0 > 50 ? 0.45 : 0.3));
        dust(x, y, "W"); dust(x, y + 1, "E"); dust(x + dir, y, "D");
      }
    }
    // 泡
    if (f >= 22 && f < 42) {
      for (const [x, o] of [[12, 0], [56, 7], [20, 12]]) {
        const k = (f + o) % 10;
        if (k < 6) { dust(x, 52 - (k >> 1), "E"); if (k > 2) dust(x + 1, 52 - (k >> 1), "W"); }
      }
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sinking_platform_16bit;
},
function(){
const thunder_cloud_floor_16bit = (() => {
  // 帯電した雷雲の床
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const puff = Math.sin(ph * 2);
    const burst = f % 16;
    const hot = burst >= 9 && burst < 14;
    const lumps = [[22, 31, 9, 8], [35, 28, 11, 9], [48, 31, 9, 8], [14, 37, 7, 7], [54, 37, 7, 7],
      [19, 42, 9, 8], [49, 42, 9, 8], [30, 43, 10, 9], [41, 44, 8, 8]];
    part(() => {
      lumps.forEach(([x, y, rx, ry], i) => {
        const g = puff * (i % 2 ? 1 : -0.6);
        ell(x, y, rx + g + 1, ry + g * 0.8 + 1, "1");
        ell(x, y, rx + g, ry + g * 0.8, hot ? "23344" : "12233");
      });
      // 平たい足場の上面
      ell(34, 30, 24 + puff, 7, "1");
      ell(34, 29, 24 + puff, 6, hot ? "4455" : "2334");
      ell(34, 28, 19 + puff, 3.5, hot ? "5" : "3");
      for (const [x, y] of [[20, 29], [31, 26], [40, 29], [47, 27]]) line(x, y, x + 5, y, hot ? "W" : "4");
    });
    // 内部を走る稲妻
    const zig = (x0, y0, x1, y1, seed, c, glow) => {
      let px0 = x0, py0 = y0;
      for (let i = 1; i <= 6; i++) {
        const t = i / 6;
        const j = i === 6 ? 0 : (((seed * 7 + i * 5) % 7) - 3);
        const nx = x0 + (x1 - x0) * t + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? j : 0);
        const ny = y0 + (y1 - y0) * t + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : j);
        if (glow) { line(px0, py0 + 1, nx, ny + 1, glow); line(px0, py0 - 1, nx, ny - 1, glow); }
        line(px0, py0, nx, ny, c);
        px0 = nx; py0 = ny;
      }
    };
    const s = Math.floor(f / 4);
    zig(11, 39, 33, 41, s, "o", hot ? "n" : "");
    zig(33, 41, 57, 37, s + 3, "o", hot ? "n" : "");
    if (s % 2 === 0) zig(22, 34, 30, 49, s + 1, "n", "");
    else zig(46, 34, 39, 49, s + 2, "n", "");
    const head = (f * 3) % 48;
    for (let x = 11 + head; x < 11 + head + 5; x++) {
      for (let y = 33; y < 47; y++) if (at(x, y) === "o") px(x, y, "p");
    }
    // 表面への放電
    if (hot) {
      const n = Math.floor(f / 16);
      const bases = [[[18, 27], [44, 25]], [[30, 25], [52, 29]], [[14, 31], [37, 24]]][n];
      bases.forEach(([x, y], i) => {
        const len = burst < 11 ? 10 : 13;
        let ax = x, ay = y + 3;
        for (let k = 1; k <= 4; k++) {
          const nx = x + ((k + i + burst) % 2 ? 3 : -3) * (k < 4 ? 1 : 0.4), ny = y + 3 - len * k / 4;
          line(ax + 1, ay, nx + 1, ny, "o");
          line(ax - 1, ay, nx - 1, ny, "o");
          line(ax, ay, nx, ny, "W");
          ax = nx; ay = ny;
        }
        spark(x, y + 3, 2, "p");
        dust(ax - 4, ay + 2, "o"); dust(ax + 4, ay + 1, "p"); dust(ax + 2, ay - 3, "o");
      });
      // 下へ落ちる稲光
      const bx = [26, 42, 33][n];
      const pts = [[bx, 50], [bx - 4, 55], [bx + 1, 55], [bx - 2, 62]];
      for (let i = 0; i < 3; i++) {
        line(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], "o");
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "p");
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const x = 12 + (i * 13 + f * 2) % 46, y = 20 + (i * 7) % 9;
        if ((f + i) % 4 < 2) { dust(x, y, "o"); dust(x + 1, y - 1, "p"); }
      }
    }
    // 小さな浮き雲
    for (const [x, y, k] of [[14, 55, 1], [52, 57, -1]]) {
      part(() => {
        const cx = x + Math.round(2 * Math.sin(ph) * k);
        ell(cx, y, 7, 1.8, "233");
        ell(cx - 2, y - 1, 3, 2.4, "234");
        ell(cx + 2, y - 1, 2.6, 2, "233");
      });
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return thunder_cloud_floor_16bit;
},
function(){
const cipher_machine_16bit = (() => {
  // 歯車式の暗号機
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const step = Math.floor(f / 8), k = f % 8;
    const down = k >= 1 && k < 5;
    // 開いた蓋
    part(() => {
      poly([[13, 6], [55, 6], [57, 25], [11, 25]], (x, y) => (y < 8 || x < 14 + (25 - y) * 0 ? "v" : (y * 3 + Math.floor(Math.sin(x * 0.2) * 2)) % 7 === 0 ? "t" : "u"));
      rect(16, 9, 37, 9, "t");
      rect(17, 10, 35, 7, "1");
    });
    // 灯る丸窓
    const seq = [2, 6, 0, 4, 7, 1];
    const glow = down ? seq[step % 6] : -1;
    const lamp = (x, y, on) => {
      part(() => area(x - 3, y - 3, x + 3, y + 3, (tx, ty) => {
        const d = (tx - x) * (tx - x) + (ty - y) * (ty - y);
        if (d > 11) return "";
        if (d > 5) return tx + ty < x + y ? "o" : "n";
        if (on) return d > 2 ? "o" : "p";
        return "1";
      }));
      if (on) { px(x, y, "W"); px(x - 1, y - 1, "W"); }
      else px(x - 1, y - 1, "3");
    };
    for (let i = 0; i < 4; i++) lamp(20 + i * 9 + (i > 1 ? 1 : 0), 11, glow === i);
    for (let i = 4; i < 8; i++) lamp(20 + (i - 4) * 9 + (i > 5 ? 1 : 0), 17, glow === i);
    // 木箱の本体
    part(() => {
      poly([[11, 25], [57, 25], [62, 52], [6, 52]], (x, y) => ((y * 5 + Math.round(Math.sin(x * 0.17) * 3)) % 9 === 0 ? "u" : "v"));
      rect(6, 52, 57, 9, (x, y) => (y === 52 ? "x" : (y * 3 + x) % 23 === 0 ? "t" : "u"));
    });
    // 三つの刻み歯車
    part(() => rect(14, 27, 41, 12, "1"));
    const turn = f / N * TAU / 8;
    for (let i = 0; i < 3; i++) {
      const x = 20 + i * 14, y = 33;
      const rot = turn * [6, -3, 2][i];
      part(() => {
        area(x - 7, y - 7, x + 7, y + 7, (tx, ty) => {
          const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
          const tooth = Math.cos((Math.atan2(dy, dx) - rot) * 8) > 0.1;
          if (d > (tooth ? 6.9 : 5.3)) return "";
          if (d < 1.2) return "t";
          if (d < 2.6) return "p";
          const lit = -dx - dy;
          return lit > 4 ? "p" : lit > 0 ? "o" : lit > -5 ? "n" : "m";
        });
        for (let n = 0; n < 4; n++) {
          const q = rot + n * TAU / 4;
          px(x + 3.8 * Math.cos(q), y + 3.8 * Math.sin(q), "t");
        }
      });
    }
    // 丸い鍵盤
    const pressed = [3, 11, 7, 1, 14, 9][step % 6];
    let id = 0;
    for (const [y, n, x0] of [[43, 6, 15], [49, 7, 12], [55, 6, 15]]) {
      for (let i = 0; i < n; i++, id++) {
        const x = x0 + i * 7.4, on = down && id === pressed;
        const yy = y + (on ? 1 : 0);
        if (!on) { px(x, yy + 3, "2"); }
        part(() => ell(Math.round(x), yy, 2.8, 2.5, on ? "nop" : "345"));
        ell(Math.round(x), yy, 1.5, 1.2, on ? "p" : "1");
        px(Math.round(x), yy, on ? "W" : "5");
      }
    }
    // 角の金具
    for (const [x, y] of [[8, 53], [58, 53], [8, 58], [58, 58]]) { rect(x, y, 3, 2, "n"); px(x, y, "p"); }
    if (glow >= 0 && k < 4) {
      const gx = 20 + (glow % 4) * 9 + (glow % 4 > 1 ? 1 : 0), gy = glow < 4 ? 11 : 17;
      for (const [ox, oy] of [[-5, 0], [5, 0], [0, -5], [-4, -3], [4, -3]]) dust(gx + ox, gy + oy, "p");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cipher_machine_16bit;
},
function(){
const pen_plotter_16bit = (() => {
  // ペンプロッター
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const N2 = 48;
    const prog = ((f + 20) % N2) / N2;
    // 本体と紙
    part(() => {
      poly([[9, 10], [59, 10], [62, 54], [6, 54]], "4");
      rect(6, 54, 57, 6, (x, y) => (y === 54 ? "5" : y > 57 ? "2" : "3"));
    });
    part(() => {
      poly([[15, 13], [53, 13], [55, 51], [13, 51]], (x, y) => (x < 16 || y < 15 ? "W" : "w"));
    });
    for (const x of [10, 57]) {
      part(() => {
        rect(x - 1, 9, 4, 44, (tx) => (tx === x - 1 ? "W" : tx === x + 2 ? "2" : "4"));
        rect(x - 2, 8, 6, 3, "2"); rect(x - 2, 51, 6, 3, "2");
      });
    }
    // 花模様
    const curve = (t) => {
      const a = t * TAU;
      const r = 6 + 9.5 * Math.abs(Math.cos(a * 3));
      return [34 + r * Math.cos(a), 32 + r * Math.sin(a)];
    };
    const inner = (t) => {
      const a = t * TAU;
      const r = 3.5 + 2 * Math.cos(a * 6);
      return [34 + r * Math.cos(a), 32 + r * Math.sin(a)];
    };
    const path = (t) => (t < 0.75 ? curve(t / 0.75) : inner((t - 0.75) / 0.25));
    const STEPS = 360;
    const draw = (to, c1, c2) => {
      for (let i = 1; i <= to * STEPS; i++) {
        const t = i / STEPS;
        if (Math.abs(t - 0.75) < 1 / STEPS) continue;
        const [ax, ay] = path(Math.max(0, t - 1 / STEPS)), [bx, by] = path(t);
        if (Math.hypot(bx - ax, by - ay) < 4) line(ax, ay, bx, by, t < 0.75 ? c1 : c2);
      }
    };
    draw(1, "R", "E");
    draw(prog, "J", "C");
    for (const [x, y] of [[18, 17], [50, 17], [18, 47], [50, 47]]) {
      px(x, y, "P"); px(x - 1, y, "Q"); px(x + 1, y, "Q"); px(x, y - 1, "Q"); px(x, y + 1, "Q");
    }
    // 操作部
    for (let i = 0; i < 4; i++) { rect(12 + i * 5, 56, 3, 2, i === Math.floor(f / 6) % 4 ? "j" : "1"); }
    part(() => ell(52, 57, 2.6, 2, "bcde"));
    // レールの上を走るペン台
    const [hx, hy] = path(prog);
    const x = Math.round(hx), y = Math.round(hy);
    part(() => {
      rect(8, y - 9, 53, 3, (tx, ty) => (ty === y - 9 ? "W" : ty === y - 7 ? "2" : "4"));
      rect(8, y - 11, 5, 7, "1"); rect(56, y - 11, 5, 7, "1");
    });
    part(() => {
      rect(x - 4, y - 12, 9, 8, (tx) => tone((tx - x + 4) / 8, "ABCD"));
      rect(x - 2, y - 14, 5, 2, "3");
      px(x - 2, y - 10, f % 8 < 4 ? "j" : "h");
    });
    part(() => {
      rect(x - 1, y - 6, 3, 4, (tx) => (tx === x - 1 ? "e" : tx === x + 1 ? "b" : "d"));
      px(x, y - 2, "3"); px(x, y - 1, "1");
    });
    dust(x, y, "K");
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pen_plotter_16bit;
},
function(){
const ham_radio_16bit = (() => {
  // アマチュア無線機
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // アンテナ
    part(() => {
      seg(52, 22, 56, 7, 1.1, 0.8, "4");
      ell(56, 7, 1.8, 1.8, "bde");
    });
    for (let k = 0; k < 3; k++) {
      const r = 3 + ((f / 4 + k * 3) % 9);
      for (let a = -0.7; a <= 0.71; a += 1 / r) {
        for (const s of [-1, 1]) {
          const x = 56 + s * r * Math.cos(a), y = 8 + r * Math.sin(a);
          if (y > 3 && y < 20 && x < 64 && !at(Math.round(x), Math.round(y))) dust(x, y, r > 8 ? "i" : "h");
        }
      }
    }
    // 筐体
    part(() => {
      rect(8, 21, 52, 4, "3");
      rect(6, 24, 55, 29, (x, y) => (y === 24 ? "W" : x > 57 ? "3" : (y % 2 ? "5" : "4")));
      rect(6, 53, 55, 3, "2");
    });
    for (const x of [9, 53]) part(() => rect(x, 57, 6, 2, "1"));
    for (const [x, y] of [[8, 26], [58, 26], [8, 50], [58, 50]]) { px(x, y, "2"); px(x, y - 1, "W"); }
    // 針式メーター
    part(() => rect(10, 27, 21, 13, "1"));
    rect(11, 28, 19, 11, (x, y) => (y < 30 ? "w" : "z"));
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.24;
      px(20 + 10 * Math.sin(a), 40 - 10 * Math.cos(a), i > 1 ? "c" : "t");
    }
    const na = 0.62 * Math.sin(ph * 2) + 0.24 * Math.sin(ph * 6 + 1);
    line(20, 38, 20 + 9 * Math.sin(na), 38 - 9 * Math.cos(na), "c");
    rect(18, 37, 5, 2, "1");
    // 緑の波形
    part(() => rect(10, 42, 21, 8, "1"));
    rect(11, 43, 19, 6, "f");
    for (let x = 11; x < 30; x++) {
      const wave = (i) => 46 + Math.round(2.4 * Math.sin((i - 11) * 0.8 - ph * 4) * (0.45 + 0.55 * Math.sin((i - 11) / 19 * Math.PI)));
      line(x, wave(x), Math.min(29, x + 1), wave(Math.min(29, x + 1)), "i");
      px(x, wave(x), "j");
    }
    // 選局つまみ
    part(() => ell(45, 37, 11, 11, "1223"));
    part(() => ell(45, 37, 8, 8, "23455"));
    const ka = ph + Math.sin(ph) * 0.6;
    for (let i = 0; i < 12; i++) {
      const a = ka + i * TAU / 12;
      px(45 + 9.6 * Math.cos(a), 37 + 9.6 * Math.sin(a), "4");
    }
    part(() => ell(Math.round(45 + 4.5 * Math.cos(ka - 1.8)), Math.round(37 + 4.5 * Math.sin(ka - 1.8)), 2, 2, "123"));
    // 小つまみ
    for (const [x, c] of [[36, "d"], [55, "o"]]) {
      part(() => ell(x, 50, 2.4, 2.4, "123"));
      px(x + Math.round(Math.sin(ph)), 48, c);
    }
    rect(41, 50, 3, 2, f % 12 < 7 ? "i" : "g"); rect(46, 50, 3, 2, "a");
    // 手持ちマイクと巻きコード
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const x = 29 - t * 10 + Math.sin(i * 1.5) * 1.6 * (1 - t * 0.2) + t * t * -1;
      const y = 55 + Math.sin(t * Math.PI) * 5 + t * 2;
      px(x, y, "1"); px(x + 1, y, "2");
    }
    part(() => {
      poly([[9, 50], [19, 50], [22, 54], [20, 62], [9, 62], [6, 54]], (x) => (x < 10 ? "3" : x > 18 ? "K" : "2"));
      ell(14, 55, 5, 3.6, "1");
      for (let y = 53; y <= 57; y += 2) for (let x = 11; x <= 17; x += 2) px(x, y, "4");
      rect(11, 60, 7, 2, "d"); px(11, 60, "e");
    });
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ham_radio_16bit;
},
function(){
const diya_lamp_16bit = (() => {
  // 素焼きの灯明皿
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 光の輪
    const R = 18 + Math.round(1.6 * Math.sin(ph * 2));
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * TAU;
      const x = 34 + R * Math.cos(a), y = 28 + R * Math.sin(a);
      if (i % 3 !== 2) dust(x, y, i % 6 < 3 ? "o" : "s");
      if ((i + Math.floor(f / 3)) % 5 === 0) dust(34 + (R - 4) * Math.cos(a), 28 + (R - 4) * Math.sin(a), "p");
      if (i % 9 === 0) dust(34 + (R + 2) * Math.cos(a + ph / 9), 28 + (R + 2) * Math.sin(a + ph / 9), "o");
    }
    // 皿の下の花びら
    const petal = (x, y, a, c1, c2) => {
      const dx = Math.cos(a), dy = Math.sin(a) * 0.6;
      part(() => {
        seg(x, y, x + dx * 5, y + dy * 5, 3, 1.2, c1);
        line(x, y, x + dx * 4, y + dy * 4, c2);
      });
    };
    petal(14, 50, Math.PI + 0.4, "r", "o");
    petal(54, 50, -0.4, "r", "o");
    petal(16, 55, Math.PI - 0.5, "L", "M");
    petal(52, 55, 0.5, "L", "M");
    // 素焼きの皿
    part(() => {
      area(10, 45, 58, 61, (x, y) => {
        const u = (x - 34) / 23;
        if (Math.abs(u) > 1 || y > 45 + 15 * Math.sqrt(1 - u * u)) return "";
        return tone((u + 1) / 2, "uqqrs");
      });
      poly([[52, 42], [62, 40], [55, 50]], "r");
    });
    for (let x = 14; x <= 54; x++) {
      const u = (x - 34) / 23, c = Math.sqrt(1 - u * u);
      px(x, 45 + Math.round(7.5 * c) + 1, "w");
      px(x, 45 + Math.round(12 * c), "P");
      if (x % 6 === 4) {
        const y = 45 + Math.round(10 * c);
        px(x, y - 1, "o"); px(x - 1, y, "o"); px(x + 1, y, "o"); px(x, y + 1, "o"); px(x, y, "c");
      }
    }
    part(() => {
      ell(34, 45, 23, 7, "rss");
      ell(34, 45, 18.5, 4.6, "u");
      ell(34, 46, 17, 3.4, "n");
      ell(30, 46, 8, 1.6, "o");
      line(21, 46, 25, 47, "p");
    });
    for (let x = 14; x <= 54; x += 4) {
      const u = (x - 34) / 21;
      px(x, 45 + Math.round(5.8 * Math.sqrt(Math.max(0, 1 - u * u))), "w");
    }
    // 綿芯
    part(() => {
      seg(34, 46, 34, 39, 1.8, 1.2, "w");
      seg(34, 46, 40, 46, 1.6, 1.4, "z");
    });
    px(34, 39, "t"); px(34, 38, "1");
    // 炎
    const sway = Math.sin(ph * 3) * 1.6 + Math.sin(ph * 5 + 1) * 0.7;
    const h = 24 + Math.round(2 * Math.sin(ph * 4));
    const flame = (scale, rise, c) => {
      const hh = h * scale;
      area(20, 8, 48, 40, (x, y) => {
        const t = (39 - rise - y) / hh;
        if (t < 0 || t > 1) return "";
        const cx = 34 + sway * t * t * 2;
        const w = 7.6 * scale * (t < 0.3 ? Math.sqrt(1 - Math.pow((0.3 - t) / 0.3, 2) * 0.8) : Math.pow((1 - t) / 0.7, 0.9));
        return Math.abs(x - cx) <= w ? c : "";
      });
    };
    part(() => {
      flame(1, 0, "q");
      flame(0.86, 0.5, "r");
      flame(0.66, 1, "s");
      flame(0.48, 1, "o");
      flame(0.3, 1.5, "p");
    });
    ell(34, 36, 1.5, 2, "W");
    px(34, 40, "C"); px(33, 40, "B"); px(35, 40, "B");
    // 花びらと火の粉
    petal(12, 60, -0.2, "r", "s");
    petal(56, 60, Math.PI + 0.2, "r", "s");
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 24;
      if (k < 18) dust(34 + (i % 2 ? 1 : -1) * (5 + (i >> 1) * 3) + Math.round(Math.sin(k * 0.5)), 24 - k * 0.8, k < 8 ? "o" : "s");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return diya_lamp_16bit;
},
function(){
const chinese_knot_16bit = (() => {
  // 赤い吉祥結び
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const sx = 0.52 + 0.48 * Math.abs(Math.cos(ph / 2));
    const sway = Math.sin(ph);
    const X = (u, y) => 34 + u * sx + sway * (y - 4) / 30;
    // 吊り紐と輪
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const a = i / 40 * TAU;
        const y = 8 + 3.4 * Math.sin(a);
        ell(X(4.2 * Math.cos(a), y), y, 1, 1, "c");
      }
      seg(X(0, 10), 10, X(0, 15), 15, 1.4, 1.4, "c");
    });
    part(() => { ell(X(0, 12), 12, 2.8 * sx + 0.6, 2.2, "abde"); });
    // まわりの小さな輪
    const loop = (u, v, r) => {
      part(() => {
        for (let i = 0; i < 30; i++) {
          const a = i / 30 * TAU;
          const y = v + r * Math.sin(a);
          ell(X(u + r * Math.cos(a), y), y, 1.1, 1.1, Math.sin(a) < 0 ? "d" : "c");
        }
      });
    };
    for (const [u, v] of [[-15, 27], [15, 27]]) loop(u, v, 4);
    for (const s of [-1, 1]) { loop(s * 9.5, 19, 3.2); loop(s * 9.5, 35, 3.2); }
    // 菱形の結び目（編み込み）
    part(() => {
      area(14, 11, 54, 43, (x, y) => {
        const u = (x - X(0, y)) / sx, v = y - 27;
        if (Math.abs(u) + Math.abs(v) > 15.4) return "";
        const p = Math.floor((u + v + 40) / 4), q = Math.floor((u - v + 40) / 4);
        const a = ((u + v + 40) % 4 + 4) % 4, b = ((u - v + 40) % 4 + 4) % 4;
        const over = (p + q) % 2 === 0;
        const t = over ? a : b;
        if (t < 0.8) return "a";
        if (Math.abs(u) + Math.abs(v) > 13.6) return u < 0 ? "d" : "c";
        if (t < 2 && v < 3) return u < 4 ? "e" : "d";
        return t < 3 ? (u + v < 4 ? "d" : "c") : "b";
      });
    });
    // 中央の金の飾り
    part(() => ell(X(0, 27), 27, 3 * sx + 0.5, 3, "mnop"));
    px(X(0, 26), 26, "W");
    // 翡翠の玉
    part(() => { seg(X(0, 42), 42, X(0, 45), 45, 1.3, 1.3, "c"); });
    part(() => ell(X(0, 46), 46, 4.6, 4.2, "fOPQQ"));
    px(X(-1.5, 44), 44, "W"); px(X(-1.5, 44) + 1, 44, "W");
    // 房
    const tail = Math.sin(ph - 1.1) * 3.2;
    part(() => {
      area(18, 51, 52, 62, (x, y) => {
        const t = (y - 51) / 11;
        const cx = X(0, y) + tail * t * t;
        const w = (3.5 + 4.2 * t) * (0.7 + 0.3 * sx);
        const o = x - cx;
        if (Math.abs(o) > w) return "";
        if (y > 60 && Math.round(o + 20) % 2) return "";
        const k = Math.round(o / (0.6 + t) + 30) % 3;
        return k === 0 ? "b" : o < -w * 0.35 ? "e" : o > w * 0.45 ? "b" : k === 1 ? "d" : "c";
      });
      rect(Math.round(X(0, 51)) - 4, 50, 9, 3, (x, y) => (y === 51 ? "o" : "n"));
      px(X(-2, 50), 50, "p");
    });
    const gl = [[-6, 21], [0, 27], [7, 30], [-2, 45], [-9, 28], [3, 17]];
    const i = Math.floor(f / 8);
    spark(Math.round(X(gl[i][0], gl[i][1])), gl[i][1], [0, 1, 2, 2, 1, 1, 0, 0][f % 8], "p");
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chinese_knot_16bit;
}
]);
