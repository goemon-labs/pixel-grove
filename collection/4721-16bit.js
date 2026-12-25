window.pixelBatch("4721-16bit",[
function(){
const raden_shell_16bit = (() => {
  // 螺鈿の貝片
  const S = 68, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 明るさ v(0..1) を色の段(暗→明)に変換
  function tone(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さの変わる線（色の段を渡すと円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * dx / r - 0.55 * dy / r + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色の段を渡すと左上が明るいグラデーション）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1));
    });
  }
  // 面取りした角丸の箱（c = [影, 地, 明, つや]）
  function box(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const i = Math.round(lx - x), j = Math.round(ly - y);
      if ((i <= 0 || i >= w - 1) && (j <= 0 || j >= h - 1)) return null;
      if (typeof c === "string") return c;
      if (j >= h - 2 || i >= w - 2) return c[0];
      if (j <= 0 || i <= 0) return c[3];
      if (j <= 2 || i <= 1) return c[2];
      return c[1];
    });
  }
  // 重なる部品：下の絵との境目に濃い輪郭を入れて載せる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([P + Math.round(x), P + Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const LAC = ["#0a060c", "#160e18", "#261a28", "#46344c", "#80688c"];
  const SHELL = ["#2cb890", "#54dcb0", "#a0f8d0", "#e8fff4", "#a8e8ff", "#90b4f8", "#c8a0f4", "#f498d8", "#ffb8d0", "#ffe8ec", "#d0f8c0", "#70e0a0"];
  function shimmer(f, ox, oy, k) {
    return (lx, ly) => {
      const facet = Math.floor((lx - ox) / 4 + Math.sin(ly * 0.6)) + Math.floor((ly - oy) / 4 + Math.sin(lx * 0.5));
      const i = Math.floor((lx + ly) * 0.22 + facet * 1.6 + k - f / 4);
      return SHELL[((i % 12) + 12) % 12];
    };
  }
  function scene(f, ph) {
    // 黒漆の小盆
    layer(() => {
      ell(34, 39, 30, 23, LAC);
      ell(34, 36, 30, 23, LAC.slice(1));
    });
    layer(() => {
      ell(34, 36, 26.5, 19.5, (lx, ly) => {
        const v = (lx - 34) * 0.7 + (ly - 36);
        return v < -18 ? "#0a060c" : v > 20 ? "#261a28" : "#160e18";
      });
    });
    for (let i = -8; i <= 8; i++) {
      const t = -2.2 + i * 0.06;
      glint(34 + Math.cos(t) * 28, 36 + Math.sin(t) * 21, "#80688c");
      glint(34 + Math.cos(t + Math.PI) * 28, 36 + Math.sin(t + Math.PI) * 21, "#46344c");
    }
    // 花形の貝片
    for (let i = 0; i < 6; i++) {
      const t = -Math.PI / 2 + i * TAU / 6;
      const c = Math.cos(t), s = Math.sin(t);
      const P = (r, q) => [34 + (c * r - s * q) * 1.2, 36 + (s * r + c * q) * 0.9];
      layer(() => poly([P(5, -1.5), P(10, -6), P(16, -6), P(20, -1), P(17, 5), P(10, 6), P(5, 1.5)], shimmer(f, 34, 36, i * 2)));
      const a = P(8, 0), b = P(16, -1);
      seg(a[0], a[1], b[0], b[1], 0.5, 0.5, "#e8fff4");
    }
    layer(() => ell(34, 36, 5.5, 4.5, shimmer(f * 2, 3, 5, 6)));
    dot(32, 34, W); dot(33, 34, W);
    // 散らした小片
    for (const [x, y, k] of [[13, 33, 0], [55, 40, 4], [17, 47, 7], [50, 24, 9], [19, 25, 2], [52, 49, 5]]) {
      layer(() => poly([[x - 2, y], [x, y - 2], [x + 3, y], [x, y + 2]], SHELL[(k + Math.floor(f / 4)) % 12]));
    }
    const sp = [[34, 21], [51, 29], [45, 46], [22, 44], [17, 28], [34, 36]];
    const i = Math.floor(f / 8);
    sparkle(sp[i][0], sp[i][1], [0, 1, 2, 3, 3, 2, 1, 0][f % 8], "#a8e8ff", "#e8fff4");
  }

  function put(d, i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(d, i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(d, i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(d, q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raden_shell_16bit;
},
function(){
const dish_rack_16bit = (() => {
  // 水切りかご
  const S = 74, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 明るさ v(0..1) を色の段(暗→明)に変換
  function tone(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さの変わる線（色の段を渡すと円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * dx / r - 0.55 * dy / r + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色の段を渡すと左上が明るいグラデーション）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1));
    });
  }
  // 面取りした角丸の箱（c = [影, 地, 明, つや]）
  function box(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const i = Math.round(lx - x), j = Math.round(ly - y);
      if ((i <= 0 || i >= w - 1) && (j <= 0 || j >= h - 1)) return null;
      if (typeof c === "string") return c;
      if (j >= h - 2 || i >= w - 2) return c[0];
      if (j <= 0 || i <= 0) return c[3];
      if (j <= 2 || i <= 1) return c[2];
      return c[1];
    });
  }
  // 重なる部品：下の絵との境目に濃い輪郭を入れて載せる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([P + Math.round(x), P + Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const STEEL = ["#485468", "#74849c", "#a4b4c8", "#d0dcec", "#ffffff"];
  const WHITE = ["#8c9ab8", "#bcc8e0", "#e4ecf8", "#ffffff"];
  const BLUE = ["#102c70", "#1c4ca8", "#2c74d8", "#68acf4", "#c0e4ff"];
  function scene(f, ph) {
    // 受け皿
    layer(() => {
      ell(33, 57, 29, 6, STEEL);
      ell(33, 56.5, 25, 3.8, ["#3c8cc0", "#60b0dc", "#8cd0f0"]);
    });
    // 奥の針金
    layer(() => {
      seg(7, 30, 59, 30, 1, 1, STEEL);
      for (let x = 7; x <= 59; x += 13) seg(x, 30, x, 46, 0.9, 0.9, STEEL);
    });
    // 立てた皿
    [[18, 27, BLUE], [27, 28, WHITE], [36, 29, ["#8a2040", "#c03c60", "#ec6c84", "#ffa8b0", "#ffe0e0"]]].forEach(([x, y, c]) => {
      layer(() => {
        ell(x, y, 8, 14, c);
        ell(x + 0.5, y, 5, 10, c.slice(1));
        ell(x + 1, y + 0.5, 3, 7, c.slice(0, -1));
      });
    });
    // 伏せた碗
    layer(() => {
      ell(47, 43, 9, 11, (lx, ly) => ly > 44 ? null : tone(["#5c1c0c", "#94381c", "#c8582c", "#ec8448", "#ffc090"], 0.7 - (lx - 47) / 18 - (ly - 38) / 24));
      seg(39, 44, 55, 44, 1.4, 1.4, "#5c1c0c");
      seg(43, 32, 51, 32, 1.4, 1.4, "#94381c");
    });
    // 箸と箸立て
    layer(() => {
      seg(54, 36, 50, 10, 1.1, 1.1, ["#7c3410", "#ac541c", "#f4ac5c"]);
      seg(57, 36, 56, 9, 1.1, 1.1, ["#7c3410", "#ac541c", "#f4ac5c"]);
      seg(60, 36, 62, 13, 1.1, 1.1, ["#3c1c10", "#70081c", "#e83c44"]);
    });
    layer(() => {
      box(51, 27, 13, 22, ["#2c7468", "#48a894", "#84d8c0", "#d0fff0"]);
      for (let y = 32; y < 46; y += 4) for (let x = 54; x < 62; x += 3) dot(x, y, "#1c5048");
    });
    // 手前の針金
    layer(() => {
      seg(5, 41, 50, 41, 1.3, 1.3, STEEL);
      for (let x = 10; x <= 46; x += 9) seg(x, 41, x, 50, 0.9, 0.9, STEEL);
      seg(5, 50, 63, 50, 1.5, 1.5, STEEL);
      seg(5, 30, 5, 54, 1.4, 1.4, STEEL);
      seg(63, 49, 63, 54, 1.4, 1.4, STEEL);
    });
    // 水滴と波紋
    [[14, 0], [31, 16], [45, 32]].forEach(([x, off]) => {
      const u = (f + off) % 24;
      if (u < 12) {
        const y = 49 + Math.pow(u / 12, 2) * 8;
        glint(x, y, "#48a0e8"); glint(x, y + 1, "#c0e4ff"); glint(x, y - 1, "#2c74d8");
      } else {
        const r = 1 + (u - 12) * 0.6;
        for (let k = 0; k < 20; k++) glint(x + Math.cos(k * TAU / 20) * r, 57 + Math.sin(k * TAU / 20) * r * 0.35, u < 18 ? "#ffffff" : "#c0e4ff");
      }
    });
    const sp = [[16, 24], [33, 27], [46, 36], [24, 26]][Math.floor(f / 12)];
    sparkle(sp[0], sp[1], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f % 12], "#98dcff", "#ffffff");
  }

  function put(d, i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(d, i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(d, i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(d, q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dish_rack_16bit;
},
function(){
const ice_flower_bloom_16bit = (() => {
  // 氷の花の開花
  const S = 68, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 明るさ v(0..1) を色の段(暗→明)に変換
  function tone(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さの変わる線（色の段を渡すと円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * dx / r - 0.55 * dy / r + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色の段を渡すと左上が明るいグラデーション）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1));
    });
  }
  // 面取りした角丸の箱（c = [影, 地, 明, つや]）
  function box(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const i = Math.round(lx - x), j = Math.round(ly - y);
      if ((i <= 0 || i >= w - 1) && (j <= 0 || j >= h - 1)) return null;
      if (typeof c === "string") return c;
      if (j >= h - 2 || i >= w - 2) return c[0];
      if (j <= 0 || i <= 0) return c[3];
      if (j <= 2 || i <= 1) return c[2];
      return c[1];
    });
  }
  // 重なる部品：下の絵との境目に濃い輪郭を入れて載せる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([P + Math.round(x), P + Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ICE = ["#1c58a8", "#2c8cd8", "#54c0f4", "#98e4ff", "#e4fcff"];
  const FROST = ["#6c8cc0", "#9cbce4", "#cce4fc", "#ffffff"];
  function petal(a, len, wd, grow, cy) {
    if (grow <= 0.05) return;
    const L = len * grow, w = wd * grow;
    const c = Math.cos(a), s = Math.sin(a);
    const P = (r, q) => [34 + c * r - s * q, cy + (s * r + c * q) * 0.78];
    layer(() => {
      poly([P(0, 0), P(L * 0.55, -w), P(L, 0), P(L * 0.55, 0)], ICE[3]);
      poly([P(0, 0), P(L * 0.55, 0), P(L, 0), P(L * 0.55, w)], ICE[2]);
      const a0 = P(2, 0), a1 = P(L - 3, 0);
      seg(a0[0], a0[1], a1[0], a1[1], 0.5, 0.5, ICE[4]);
      const b0 = P(L * 0.55, w * 0.8), b1 = P(L * 0.9, w * 0.18);
      seg(b0[0], b0[1], b1[0], b1[1], 0.6, 0.6, ICE[1]);
    });
  }
  function scene(f, ph) {
    const u = (f + 28) % 48;
    const burst = u >= 38;
    const g1 = u < 14 ? u / 14 : 1, g2 = clamp((u - 8) / 14), g3 = clamp((u - 16) / 12);
    // 霜の地面
    layer(() => {
      ell(34, 54, 29, 7.5, FROST);
      for (let i = 0; i < 9; i++) {
        const x = 9 + i * 6.3, y = 53 + (i % 3) * 2.5;
        poly([[x - 2.5, y + 2], [x, y - 3 - (i % 2) * 2], [x + 2.5, y + 2]], FROST.slice(1));
      }
    });
    layer(() => seg(34, 55, 34, 38, 3, 2.2, ICE));
    for (const s of [-1, 1]) layer(() => poly([[34, 50], [34 + s * 12, 43], [34 + s * 19, 48], [34 + s * 10, 52]], s < 0 ? ICE[2] : ICE[1]));
    const cy = 30;
    if (!burst) {
      const br = 1 + Math.sin(ph * 4) * 0.02;
      for (let i = 0; i < 8; i++) petal(i * TAU / 8 + Math.PI / 8, 27 * br, 7, g1, cy);
      for (let i = 0; i < 8; i++) petal(i * TAU / 8, 20 * br, 6, g2, cy);
      for (let i = 0; i < 6; i++) petal(i * TAU / 6 - Math.PI / 2, 12, 4.5, g3, cy);
      layer(() => ell(34, cy, 3 + g3 * 2, 2.5 + g3 * 1.5, FROST));
    } else {
      const t = (u - 38) / 10;
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996, r = 5 + (i % 5) * 4 + t * 9;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.75 + t * t * 9;
        const q = 4 * (1 - t) + 1;
        layer(() => poly([[x - q * 0.6, y], [x, y - q], [x + q * 0.6, y], [x, y + q]], ICE[2 + i % 3]));
      }
      layer(() => ell(34, lerp(cy, 38, t), 4, 3, FROST));
    }
    for (let i = 0; i < 9; i++) {
      const k = (f + i * 11) % 24;
      if (k > 7) continue;
      sparkle(10 + (i * 23) % 49, 10 + (i * 17) % 40, [0, 1, 1, 2, 2, 1, 1, 0][k], "#54c0f4", "#e4fcff");
    }
  }

  function put(d, i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(d, i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(d, i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(d, q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_flower_bloom_16bit;
},
function(){
const elephant_howdah_16bit = (() => {
  // 象の輿
  const S = 74, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 明るさ v(0..1) を色の段(暗→明)に変換
  function tone(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さの変わる線（色の段を渡すと円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * dx / r - 0.55 * dy / r + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色の段を渡すと左上が明るいグラデーション）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1));
    });
  }
  // 面取りした角丸の箱（c = [影, 地, 明, つや]）
  function box(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const i = Math.round(lx - x), j = Math.round(ly - y);
      if ((i <= 0 || i >= w - 1) && (j <= 0 || j >= h - 1)) return null;
      if (typeof c === "string") return c;
      if (j >= h - 2 || i >= w - 2) return c[0];
      if (j <= 0 || i <= 0) return c[3];
      if (j <= 2 || i <= 1) return c[2];
      return c[1];
    });
  }
  // 重なる部品：下の絵との境目に濃い輪郭を入れて載せる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([P + Math.round(x), P + Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ELE = ["#3c3850", "#57536c", "#76728c", "#9894ac", "#bcb8cc"];
  const RED = ["#70081c", "#a8102c", "#dc2440", "#ff5c6c"];
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  function scene(f, ph) {
    const w = ph * 2, b = Math.round(Math.abs(Math.sin(w)));
    const leg = (x, phase, c) => {
      const sw = Math.sin(w + phase) * 3, up = Math.max(0, Math.cos(w + phase)) * 2.5;
      layer(() => {
        seg(x, 42 + b, x + sw, 57 - up, 4.6, 3.8, c);
        seg(x + sw - 1.5, 59 - up, x + sw + 1.5, 59 - up, 3, 3, c);
      });
      for (let i = -1; i <= 1; i++) dot(x + sw - 1 + i * 2.5, 61 - up, "#f0e4d0");
      seg(x + sw - 3.5, 55 - up, x + sw + 3.5, 55 - up, 0.8, 0.8, "#f4b41e");
    };
    leg(29, Math.PI, ELE.slice(0, 3));
    leg(50, 0, ELE.slice(0, 3));
    // しっぽ
    layer(() => {
      seg(55, 34 + b, 62, 46 + Math.sin(ph * 2) * 2, 1.6, 1, ELE);
      ell(62, 48 + Math.sin(ph * 2) * 2, 1.8, 2.6, ELE.slice(0, 3));
    });
    layer(() => ell(40, 37 + b, 18, 13, ELE));
    leg(23, 0, ELE);
    leg(45, Math.PI, ELE);
    // 鼻
    const t = Math.sin(ph) * 3;
    layer(() => {
      let px = 13, py = 34 + b;
      for (let i = 1; i <= 12; i++) {
        const u = i / 12;
        const x = 13 - Math.sin(u * Math.PI * 0.75) * 7 + u * u * (t + 1), y = 34 + b + u * 21 - Math.pow(u, 4) * 5;
        seg(px, py, x, y, 4.6 - u * 2.6, 4.4 - u * 2.6, ELE);
        if (i % 2 === 0 && i < 11) dot(x, y, "#57536c");
        px = x; py = y;
      }
    });
    layer(() => ell(18, 30 + b, 11, 12, ELE));
    layer(() => { seg(13, 39 + b, 8, 45 + b, 2, 1.4, ["#c8b898", "#eee0c4", "#fffaea"]); seg(8, 45 + b, 5, 44 + b, 1.4, 0.6, "#fffaea"); });
    dot(12, 28 + b, K); dot(13, 28 + b, K); dot(12, 29 + b, K); dot(13, 29 + b, K); dot(12, 28 + b, W);
    seg(10, 25 + b, 15, 25 + b, 0.6, 0.6, "#3c3850");
    layer(() => {
      poly([[14, 19 + b], [22, 20 + b], [18, 29 + b]], RED);
      ell(17, 22 + b, 2, 2, GOLD);
    });
    const ear = Math.sin(ph * 2 + 1) * 2.5;
    layer(() => {
      poly([[21, 22 + b], [29 + ear, 21 + b], [33 + ear, 28 + b], [31 + ear, 39 + b], [25 + ear * 0.5, 42 + b], [21, 34 + b]], ELE);
      poly([[23, 25 + b], [28 + ear, 25 + b], [30 + ear, 30 + b], [28 + ear * 0.8, 37 + b], [24, 35 + b]], "#b87c94");
    });
    // 飾り布
    layer(() => {
      poly([[33, 26 + b], [54, 26 + b], [57, 45 + b], [34, 45 + b]], (lx, ly) => {
        if (ly > 42 + b || ly < 28.5 + b) return (Math.round(lx) % 4 < 2) ? "#ffd954" : "#c88610";
        const d = Math.abs(lx - 45) + Math.abs(ly - 36 - b);
        return d < 2 ? "#168654" : d < 4 ? "#ffd954" : d < 5.5 ? "#8a4e0a" : lx < 38 ? "#ff5c6c" : lx > 52 ? "#a8102c" : "#dc2440";
      });
    });
    for (let i = 0; i < 6; i++) {
      const x = 36 + i * 4, s = Math.sin(w + i) * 1.2;
      seg(x, 46 + b, x + s, 48 + b, 0.6, 0.6, "#c88610");
      ell(x + s, 49 + b, 1.4, 1.8, GOLD);
    }
    // 輿
    layer(() => box(32, 21 + b, 24, 7, GOLD.slice(1)));
    for (let x = 35; x <= 53; x += 4) dot(x, 24 + b, "#dc2440");
    for (const x of [34, 53]) layer(() => seg(x, 12 + b, x, 21 + b, 1.2, 1.2, GOLD));
    layer(() => box(38, 17 + b, 12, 5, RED));
    layer(() => {
      poly([[29, 14 + b], [33, 10 + b], [40, 7 + b], [44, 5 + b], [48, 7 + b], [55, 10 + b], [59, 14 + b]], RED);
      seg(30, 14 + b, 58, 14 + b, 1.4, 1.4, GOLD);
    });
    layer(() => { ell(44, 5 + b, 2.2, 2.2, GOLD); });
    seg(37, 12 + b, 42, 8 + b, 0.5, 0.5, "#ffd954");
    seg(51, 12 + b, 46, 8 + b, 0.5, 0.5, "#ffd954");
    for (let i = 0; i < 7; i++) {
      const x = 31 + i * 4.4, s = Math.sin(w + i * 0.8) * 0.8;
      dot(x + s, 16 + b, "#ffd954"); dot(x + s, 17 + b, i % 2 ? "#dc2440" : "#f4b41e");
    }
    const k = f % 12;
    if (k < 6) {
      const p = [[44, 5], [33, 23], [45, 36], [55, 14]][Math.floor(f / 12)];
      sparkle(p[0], p[1] + b, [0, 1, 2, 3, 2, 1][k], "#ffd954", "#fff4ac");
    }
  }

  function put(d, i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(d, i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(d, i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(d, q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elephant_howdah_16bit;
},
function(){
const daily_mission_board_16bit = (() => {
  // 日替わり任務の掲示札
  const S = 74, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 明るさ v(0..1) を色の段(暗→明)に変換
  function tone(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さの変わる線（色の段を渡すと円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (typeof c === "string") return c;
      return tone(c, -0.42 * dx / r - 0.55 * dy / r + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色の段を渡すと左上が明るいグラデーション）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(lx, ly, x, y);
      if (typeof c === "string") return c;
      return tone(c, 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1));
    });
  }
  // 面取りした角丸の箱（c = [影, 地, 明, つや]）
  function box(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const i = Math.round(lx - x), j = Math.round(ly - y);
      if ((i <= 0 || i >= w - 1) && (j <= 0 || j >= h - 1)) return null;
      if (typeof c === "string") return c;
      if (j >= h - 2 || i >= w - 2) return c[0];
      if (j <= 0 || i <= 0) return c[3];
      if (j <= 2 || i <= 1) return c[2];
      return c[1];
    });
  }
  // 重なる部品：下の絵との境目に濃い輪郭を入れて載せる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([P + Math.round(x), P + Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const WOOD = ["#4c1c08", "#7c3410", "#ac541c", "#d47c30", "#f4ac5c"];
  const PAR = ["#b48c50", "#e8cc90", "#f8e8bc", "#fffaea"];
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  const GRN = ["#08402c", "#168654", "#2cc064", "#78e898"];
  function scene(f, ph) {
    const u = (f + 30) % 48;
    layer(() => {
      box(6, 8, 56, 57, WOOD.slice(1));
      box(10, 12, 48, 49, ["#7c3410", "#4c1c08", "#4c1c08", "#2c1004"]);
    });
    for (let x = 13; x < 56; x++) { if ((x * 7) % 11 < 5) { dot(x, 9, "#ac541c"); dot(x, 63, "#7c3410"); } }
    for (const [x, y] of [[9, 11], [58, 11], [9, 61], [58, 61]]) layer(() => ell(x, y, 2, 2, GOLD));
    layer(() => {
      box(21, 5, 26, 9, ["#70081c", "#c01c38", "#e83c50", "#ff8c90"]);
      for (let i = -1; i <= 1; i++) poly([[34 + i * 7 - 2, 9], [34 + i * 7, 7], [34 + i * 7 + 2, 9], [34 + i * 7, 11]], "#ffd954");
    });
    const times = [4, 14, 24];
    times.forEach((t, i) => {
      const y = 15 + i * 11;
      const done = u >= t && u < 46;
      const age = u - t;
      const shake = done && age < 2 ? 1 : 0;
      layer(() => {
        box(12, y + shake, 44, 9, PAR);
        seg(17, y + 3 + shake, 34 - i * 3, y + 3 + shake, 0.8, 0.8, "#8c5c2c");
        seg(17, y + 6 + shake, 39 - (i % 2) * 8, y + 6 + shake, 0.8, 0.8, "#b48c50");
        dot(14, y + 2 + shake, "#e0343c");
      });
      layer(() => ell(49, y + 4.5 + shake, 4.6, 4.6, ["#b48c50", "#fffaea", "#ffffff"]));
      ell(49, y + 4.5 + shake, 3, 3, "#e8cc90");
      if (done) {
        layer(() => {
          seg(46, y + 4 + shake, 48.5, y + 7 + shake, 1.5, 1.7, GRN.slice(1));
          seg(48.5, y + 7 + shake, 54, y + 1 + shake, 1.7, 1.2, GRN.slice(1));
        });
        if (age < 6) {
          for (let k = 0; k < 8; k++) {
            const a = k * TAU / 8, r = 5 + age * 1.2;
            glint(49 + Math.cos(a) * r, y + 4.5 + Math.sin(a) * r, age < 3 ? "#78e898" : "#2cc064");
          }
        }
      }
    });
    // 宝箱の印
    const glow = u >= 26 && u < 46;
    const hop = glow && u < 34 ? Math.round(Math.abs(Math.sin((u - 26) / 8 * TAU)) * 2) : 0;
    xf(0, 0, 0, 0, 3);
    layer(() => {
      box(24, 50 - hop, 20, 13, ["#70081c", "#b41830", "#e83c44", "#ff8c80"]);
      box(24, 49 - hop, 20, 6, ["#8c0c24", "#d02434", "#ff5c5c", "#ffb0a0"]);
      seg(24, 55 - hop, 43, 55 - hop, 1, 1, GOLD[2]);
      for (const x of [27, 40]) seg(x, 50 - hop, x, 61 - hop, 1, 1, GOLD);
      ell(34, 56 - hop, 3, 3.2, GOLD);
      dot(34, 56 - hop, "#4c1c08"); dot(34, 57 - hop, "#4c1c08");
    });
    xf();
    if (glow) {
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + k * Math.PI / 6, r = 13 + (f % 6) * 0.5;
        for (let j = 0; j < 3; j++) glint(34 + Math.cos(a) * (r + j), 54 + Math.sin(a) * (r + j) * 0.7, j ? "#ffd954" : "#fff4ac");
      }
      sparkle(26, 50, 1 + (f % 4 < 2 ? 1 : 2), "#ffd954", "#fff4ac");
      sparkle(44, 59, 1 + (f % 4 < 2 ? 2 : 1), "#ffd954", "#fff4ac");
    }
  }

  function put(d, i, c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(d, i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(d, i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(d, q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_mission_board_16bit;
},
function(){
const windcatcher_tower_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const S2 = C.sand;
  // 屋敷
  group(() => {
    rect(7, 43, 46, 19, S2);
    poly([[53, 43], [60, 39], [60, 58], [53, 62]], S2.slice(0, 3));
    poly([[7, 43], [15, 39], [60, 39], [53, 43]], S2[4]);
  });
  group(() => { rect(6, 42, 48, 3, C.sand.slice(2)); });
  // 塔
  group(() => {
    rect(21, 9, 18, 34, (x, y) => (x < 24 ? S2[4] : (y % 7 === 0 && (x + y) % 5 < 2) ? S2[2] : S2[3]));
    poly([[39, 9], [47, 6], [47, 39], [39, 43]], S2[1]);
  });
  group(() => {
    poly([[19, 7], [28, 4], [50, 4], [41, 9], [19, 9]], S2[4]);
    rect(19, 8, 22, 3, S2.slice(2));
    poly([[41, 8], [49, 4], [49, 6], [41, 11]], S2[1]);
  });
  for (let i = 0; i < 3; i++) {
    const x = 23 + i * 5;
    rect(x, 13, 4, 14, K);
    rect(x + 1, 15, 2, 12, C.wood[0]);
    px(x, 13, S2[3]); px(x + 3, 13, S2[3]);
  }
  poly([[41, 14], [45, 12], [45, 26], [41, 28]], C.wood[0]);
  line(43, 14, 43, 26, K);
  for (let i = 0; i < 4; i++) { rect(23 + i * 4, 31, 2, 2, C.wood[1]); px(23 + i * 4, 33, S2[1]); }
  rect(21, 36, 18, 2, S2[2]);
  // 扉と小窓
  group(() => { ell(30, 51, 5, 5, C.wood[1]); rect(25, 51, 11, 11, C.wood.slice(1, 4)); });
  line(30, 48, 30, 61, C.wood[0]);
  px(28, 55, C.gold[3]); px(32, 55, C.gold[3]);
  for (const x of [11, 43]) {
    ell(x + 2.5, 51, 3, 3, K);
    rect(x, 51, 6, 6, K);
    rect(x + 1, 51, 4, 5, C.teal[1]);
    line(x + 3, 49, x + 3, 56, C.wood[2]);
    rect(x - 1, 57, 8, 2, S2[4]);
  }
  // はためく布
  const w = k => Math.round(Math.sin(ph * 2 - k * 0.7) * (k / 4));
  group(() => {
    for (let k = 0; k < 11; k++) {
      const x = 39 + k, y = 29 + w(k) + (k >> 2);
      rect(x, y, 1, 8, (i, j) => (k % 4 < 2 ? C.red[j - y < 2 ? 3 : 2] : C.cream[j - y < 2 ? 4 : 3]));
    }
  });
  line(39, 28, 39, 39, C.wood[1]);
  // 風の流れ
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 + i * 0.27) % 1;
    const x0 = i % 2 ? 4 : 63, dirx = i % 2 ? 1 : -1;
    const y = 12 + i * 4;
    for (let k = 0; k < 7; k++) {
      const x = x0 + dirx * (u * 13 + k);
      if (i % 2 ? x < 20 : x > 48) fx(x, y + Math.round(Math.sin((x + i * 3) * 0.45) * 1.2), k > 3 ? "#ffffff" : "#82bce8");
    }
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return windcatcher_tower_16bit;
},
function(){
const lenticular_cloud_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const ramp = ["#7a4a86", "#b86a98", "#e88ca6", "#ffb6b6", "#ffdcce", "#fff2e8", "#ffffff"];
  const bob = Math.round(Math.sin(ph));
  const disc = (cx, cy, rx, ry, off, shift) => {
    group(() => {
      ell(cx, cy + bob, rx, ry, (x, y, nx, ny) => {
        const flow = 0.16 * Math.sin(nx * 3.4 - ph + off) + 0.07 * Math.sin(nx * 8 - ph * 2 + off * 2);
        let v = 0.58 - 0.42 * ny - 0.14 * nx + flow + shift;
        if (ny > 0.55) v = Math.min(v, 0.36);
        return pick(ramp, v);
      });
    }, "#4a2d5e");
  };
  disc(34, 52, 17, 4.5, 4.2, -0.14);
  disc(33, 44, 29, 7, 2.8, -0.04);
  disc(35, 34, 25, 7, 1.4, 0.03);
  disc(33, 25, 19, 6, 0, 0.09);
  disc(34, 17, 10, 4, 5, 0.16);
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1;
    const x = 4 + u * 50, y = [12, 56, 60][i];
    for (let k = 0; k < 8; k++) if (k < 5 || i !== 1) fx(x + k, y + (k > 4 ? 1 : 0), k < 3 ? "#e88ca6" : "#ffdcce");
  }
  if (f % 24 < 10) spark(56, 17, f % 24 < 5 ? 2 : 1, "#ffd27a");
  if ((f + 12) % 24 < 10) spark(10, 24, 2, "#ffd27a");
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return lenticular_cloud_16bit;
},
function(){
const macuahuitl_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  // 振り: ゆっくり引いて素早く振る
  const sw = u => {
    u = ((u % 1) + 1) % 1;
    if (u < 0.55) return -0.24 * (1 - Math.cos(Math.PI * u / 0.55)) / 2;
    if (u < 0.7) return -0.24 + 0.46 * (u - 0.55) / 0.15;
    return 0.22 * (1 + Math.cos(Math.PI * (u - 0.7) / 0.3)) / 2;
  };
  const a = -Math.PI / 4 + sw(t);
  const P = (u, v, ang) => {
    const A = ang === undefined ? a : ang;
    return [33 + u * Math.cos(A) - v * Math.sin(A), 35 + u * Math.sin(A) + v * Math.cos(A)];
  };
  if (t > 0.56 && t < 0.84) {
    for (const r of [28, 23, 18]) {
      for (let k = 2; k < 22; k++) {
        const q = P(r, -10, a - k * 0.022);
        if (k < 16 || k % 2) fx(q[0], q[1], k < 8 ? "#221a30" : "#766c8c");
      }
    }
  }
  group(() => {
    for (let i = 0; i < 6; i++) {
      const u = -8 + i * 6.3;
      for (const s of [-1, 1]) {
        poly([P(u, 5 * s), P(u + 1, 11 * s), P(u + 5.6, 8.6 * s), P(u + 5.4, 5 * s)], s < 0 ? C.black[2] : C.black[1]);
        const q = P(u + 1.6, 8.6 * s), r = P(u + 4, 7.6 * s);
        line(q[0], q[1], r[0], r[1], s < 0 ? "#c8c4f0" : C.black[4]);
      }
    }
  });
  group(() => {
    poly([P(-13, -3), P(-7, -6.5), P(28, -6.5), P(32, -3), P(32, 3), P(28, 6.5), P(-7, 6.5), P(-13, 3)], C.wood[2]);
    seg(P(-8, -5)[0], P(-8, -5)[1], P(28, -5)[0], P(28, -5)[1], 0.8, 0.8, C.wood[4]);
    seg(P(-8, 5)[0], P(-8, 5)[1], P(28, 5)[0], P(28, 5)[1], 0.8, 0.8, C.wood[1]);
  });
  for (let i = 0; i < 5; i++) {
    const u = -5 + i * 7.4;
    poly([P(u - 3, 0), P(u, -3.4), P(u + 3, 0), P(u, 3.4)], i % 2 ? C.green[2] : C.red[2]);
    const q = P(u, 0);
    px(q[0], q[1], C.gold[3]);
  }
  group(() => {
    const p = P(-13, 0), q = P(-28, 0);
    seg(p[0], p[1], q[0], q[1], 2.6, 2.6, C.wood.slice(0, 4));
    for (let i = 0; i < 4; i++) {
      const m = P(-17 - i * 3, -2.6), n = P(-18.5 - i * 3, 2.6);
      seg(m[0], m[1], n[0], n[1], 1, 1, C.red.slice(1, 4));
    }
    const e = P(-29, 0);
    ell(e[0], e[1], 3.6, 3.6, C.gold);
  });
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return macuahuitl_16bit;
},
function(){
const octopus_pot_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const clay = ["#5e2418", "#8a3a20", "#b4562c", "#d4763c", "#ee9c58", "#ffc486"];
  group(() => {
    ell(33, 43, 22, 19.5, clay);
    rect(24, 20, 19, 10, (x) => pick(clay, 1 - Math.abs((x - 24) / 19 - 0.3) * 1.2));
  });
  for (let x = 14; x < 53; x++) {
    const y = 49 + Math.round(3.5 * Math.sin((x - 14) / 39 * Math.PI));
    if (x % 6 < 3) px(x, y, clay[1]); else px(x, y + 1, clay[4]);
  }
  // 口
  group(() => { ell(33.5, 19, 13, 5, clay.slice(1)); });
  ell(33.5, 19, 9, 3, "#2a0e14");
  // 太い綱
  group(() => {
    for (let x = 20; x <= 47; x++) {
      const y = 28 + 2.6 * Math.sin((x - 20) / 27 * Math.PI);
      rect(x, Math.round(y) - 2, 1, 5, (i, j) => ((i + j) % 4 === 0 ? C.sand[0] : j < y ? C.sand[3] : C.sand[2]));
    }
  });
  group(() => {
    ell(43, 32, 3, 3, C.sand.slice(1));
    seg(43, 33, 47, 41, 1.6, 1.4, C.sand.slice(1));
    seg(42, 33, 41, 40, 1.4, 1.2, C.sand.slice(1));
  });
  // 貝
  const shell = (x, y, r) => {
    group(() => {
      ell(x, y, r, r * 0.85, C.cream);
      poly([[x - 1.5, y + r - 1], [x + 1.5, y + r - 1], [x, y + r + 1]], C.cream[1]);
    });
    for (let k = -1; k <= 1; k++) line(x + k * (r - 1.5), y - r * 0.4 + Math.abs(k), x, y + r * 0.6, C.cream[1]);
  };
  shell(18, 41, 4.2);
  shell(45, 53, 3.4);
  shell(39, 57, 2.4);
  // にょろりと出る足
  const out = 0.5 - 0.5 * Math.cos(ph);
  const len = 8 + 22 * out;
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const ang = -1.75 + u * u * 3.6 * out + Math.sin(ph * 2 - u * 4) * 0.35 * u;
    const prev = i ? pts[i - 1] : [32, 20];
    pts.push(i ? [prev[0] + Math.cos(ang) * len / 10, prev[1] + Math.sin(ang) * len / 10 * 0.8] : prev);
  }
  group(() => {
    curve(pts, 3.6, 1.1, C.red);
    for (let i = 1; i < 10; i += 2) { px(pts[i][0] + 2 - (i > 6), pts[i][1] + 1, C.pink[3]); }
    ell(33, 19.5, 5.5, 2.6, C.red);
  });
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 + i * 0.25) % 1;
    const x = [9, 58, 13, 55][i] + Math.round(Math.sin(u * 7 + i) * 1.5);
    const y = 36 - u * 30;
    const r = i % 2 ? 2 : 1;
    for (let k = 0; k < 10; k++) fx(x + Math.cos(k * 0.628) * r, y + Math.sin(k * 0.628) * r, "#82bce8");
    fx(x - (r > 1), y - (r > 1), "#ffffff");
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return octopus_pot_16bit;
},
function(){
const swipe_to_delete_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  let slide = ease((t - 0.12) / 0.26);
  let gap = 1 - ease((t - 0.52) / 0.14);
  if (t > 0.78) { gap = ease((t - 0.78) / 0.08); slide = 1 - ease((t - 0.86) / 0.11); }
  group(() => {
    rect(5, 9, 58, 52, "#c3cbe0");
    rect(5, 9, 58, 7, "#5d6cae");
  });
  px(9, 12, "#ff8a6a"); px(12, 12, "#ffcb3d"); px(15, 12, "#a6e070");
  rect(24, 12, 20, 2, "#aeb8ee");
  const row = (y, h, dx, av) => {
    if (h < 3) return;
    group(() => {
      rect(8 + dx, y, 52, h, (x, j) => (x < 6 ? null : j >= y + h - 2 ? "#d8def0" : "#ffffff"));
    });
    if (h >= 11) {
      const put = (x0, y0, w, hh, c) => rect(x0, y0, w, hh, x => (x < 6 || x > 61 ? null : c));
      const cx = 15 + dx;
      if (cx - 4 >= 6) { ell(cx, y + 5.5, 4, 4, av); px(cx - 1, y + 3, "#ffffff"); }
      put(22 + dx, y + 3, 24, 2, "#7d8098");
      put(22 + dx, y + 7, 32, 2, "#d2d6e4");
      put(52 + dx, y + 3, 5, 2, av[3]);
    }
  };
  const off = -Math.round(slide * 32);
  const h = Math.round(13 * gap);
  if (h > 0) {
    group(() => { rect(8, 33, 52, h, C.red.slice(2, 4)); });
    if (h >= 11 && slide > 0.25) {
      const bx = 48, lid = slide > 0.9 && t < 0.52 ? -1 : 0;
      rect(bx - 1, 36 + lid, 11, 2, "#ffffff");
      rect(bx + 2, 35 + lid, 5, 1, "#ffffff");
      rect(bx, 38, 9, Math.min(6, h - 5), "#ffffff");
      for (let k = 0; k < 3; k++) rect(bx + 2 + k * 2, 39, 1, 4, C.red[2]);
    }
  }
  row(18, 13, 0, C.blue);
  if (slide < 1 || h > 0) row(33, h, off, C.orange);
  row(33 + Math.round(15 * gap), 11, 0, C.green);
  // 指
  if (t > 0.04 && t < 0.46) {
    const x = 50 + off;
    group(() => {
      seg(x, 43, x + 5, 53, 2.6, 3, C.skin);
      ell(x + 7, 55, 5.5, 5, C.skin);
      rect(x + 4, 58, 9, 5, C.blue.slice(1, 4));
    });
    for (let k = 0; k < 3; k++) if (t > 0.14 && t < 0.36) fxLine(x + 6 + k, 36 + k * 3, x + 10 + k, 36 + k * 3, "#ffffff");
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return swipe_to_delete_16bit;
}
]);
