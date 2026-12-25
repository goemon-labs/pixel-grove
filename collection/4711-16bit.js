window.pixelBatch("4711-16bit",[
function(){
const turkish_coffee_16bit = (() => {
  // トルココーヒー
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
  const COPPER = ["#5c1c0c", "#94381c", "#c8582c", "#ec8448", "#ffc090"];
  const WHITE = ["#8c9ab8", "#c8d2e4", "#eaf0fa", "#ffffff"];
  const COF = ["#1c0804", "#38140a", "#582410", "#804020"];
  const FOAM = ["#8c4c20", "#bc783c", "#dca060", "#f4cc90"];
  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph));
    // 受け皿
    layer(() => {
      ell(24, 57, 20, 5.5, WHITE);
      ell(24, 56, 14, 3, ["#1c4ca0", "#2c70c8", "#58a0e8"]);
    });
    // 取っ手
    layer(() => {
      ell(39, 46, 6, 6, (lx, ly) => Math.hypot(lx - 39, ly - 46) < 3 ? null : lx < 39 ? "#c8d2e4" : "#8c9ab8");
    });
    layer(() => {
      poly([[10, 40], [38, 40], [35, 52], [31, 56], [17, 56], [13, 52]], (lx, ly) => {
        const s = (lx - 10) / 28;
        if (ly > 44.5 && ly < 46) return "#c88610";
        if (ly >= 46 && ly < 51) {
          const z = Math.abs(((lx - 10) % 8) - 4);
          if (Math.abs(ly - 48.5) + z < 2.6) return "#d0342c";
          return Math.abs(ly - 48.5) + z < 4 ? "#ffd954" : "#2c70c8";
        }
        if (ly >= 51 && ly < 52.5) return "#c88610";
        return s < 0.15 ? "#eaf0fa" : s < 0.3 ? "#ffffff" : s < 0.75 ? "#eaf0fa" : "#c8d2e4";
      });
    });
    layer(() => {
      ell(24, 40, 14.5, 4.5, WHITE);
      ell(24, 40.5, 12, 3.2, FOAM);
    });
    for (let i = 0; i < 9; i++) {
      const a = ph + i * 0.75, r = 3 + (i % 3) * 3.4;
      const x = 24 + Math.cos(a) * r, y = 40.5 + Math.sin(a) * r * 0.26;
      dot(x, y, i % 2 ? "#fff0d0" : "#8c4c20");
      if (i % 3 === 0) dot(x + 1, y, "#f4cc90");
    }
    // 注ぐ流れ
    layer(() => {
      let px = 31, py = 22 + bob;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10, x = 31 - 7 * u + Math.sin(u * 9 - ph * 4) * 0.4, y = 22 + bob + (18 - bob) * u * u;
        seg(px, py, x, y, 1.8, 1.8, (Math.round(u * 12 - f / 2) % 3 === 0) ? "#bc783c" : "#582410");
        px = x; py = y;
      }
    });
    xf(-0.42, 43, 21, 0, bob);
    layer(() => seg(48, 18, 65, 17, 2.2, 1.8, COPPER));
    layer(() => {
      poly([[33, 13], [51, 13], [49, 18], [52, 27], [50, 30], [34, 30], [32, 27], [35, 18]], (lx) => tone(COPPER, 1 - (lx - 32) / 24 + (lx > 36 && lx < 39 ? 0.3 : 0)));
      poly([[33, 13], [28, 14], [34, 18]], COPPER);
      ell(42, 13, 9, 2.6, ["#94381c", "#c8582c", "#ec8448"]);
      ell(42, 13.4, 7, 1.6, COF);
    });
    for (let i = 0; i < 6; i++) dot(36 + i * 2.6, 24 + (i % 2), "#5c1c0c");
    seg(34, 21, 50, 21, 0.5, 0.5, "#ffc090");
    dot(65, 17, "#ffd954");
    xf();
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 10 + i * 4 + Math.sin(u * TAU * 1.5 + i) * 2.5, y = 36 - u * 24;
      const n = u < 0.7 ? 4 : 2;
      for (let k = 0; k < n; k++) {
        glint(x + Math.sin(k * 1.3 + ph * 2) * 1.2, y - k, "#c8d2e4");
        glint(x + 1 + Math.sin(k * 1.3 + ph * 2) * 1.2, y - k, "#eaf0fa");
      }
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
return turkish_coffee_16bit;
},
function(){
const monkey_bars_16bit = (() => {
  // 雲梯
  const S = 72, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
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
  const RED = ["#70101c", "#a81c28", "#e03438", "#ff6c5c", "#ffb0a0"];
  const YEL = ["#8a5a00", "#c89000", "#f8c414", "#ffe458", "#fff8b4"];
  function scene(f, ph) {
    const n = 5, act = Math.floor(f / 48 * n);
    // 地面の砂場
    layer(() => ell(34, 58, 29, 6, ["#b48850", "#d4a868", "#ecc884", "#fce4a8"]));
    for (let i = 0; i < 16; i++) dot(10 + (i * 17) % 49, 56 + (i * 7) % 6, "#b48850");
    // 奥の支柱と梁
    for (const x of [15, 61]) layer(() => seg(x, 12, x, 52, 2.2, 2.2, RED));
    layer(() => seg(15, 13, 61, 13, 2, 2, RED));
    // 横棒
    for (let i = 0; i < n; i++) {
      const x = 13 + i * 9.6;
      const lit = i === act;
      layer(() => seg(x + 7, 13, x, 27, 1.5, 1.5, lit ? ["#f8c414", "#ffe458", "#fff8b4", "#ffffff"] : YEL));
      if (lit) sparkle(x + 4, 20, 2 + (f % 3 === 0 ? 1 : 0), "#ffe458", "#ffffff");
    }
    // 手の跡
    for (let k = 0; k < 3; k++) {
      const i = act - k;
      if (i < 0) continue;
      const x = Math.round(13 + i * 9.6 + (i % 2 ? 2 : 5)), y = i % 2 ? 24 : 17;
      const c = k === 0 ? "#2c70c8" : k === 1 ? "#48a0e8" : "#98dcff";
      for (const [a, b] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2], [-1, 1], [0, -2], [2, -2], [1, -1], [3, -1]]) glint(x + a - 1, y + b, c);
    }
    layer(() => seg(8, 27, 54, 27, 2.6, 2.6, RED));
    for (const x of [8, 54]) {
      layer(() => seg(x, 25, x, 60, 2.8, 2.8, RED));
      layer(() => ell(x, 25, 3.6, 3.2, YEL));
      layer(() => box(x - 4, 58, 9, 4, ["#484e60", "#6c7488", "#949cb0", "#c0c8d8"]));
    }
    // はしご
    layer(() => {
      for (let y = 35; y <= 51; y += 8) seg(9, y, 18, y, 1.3, 1.3, YEL);
      seg(18, 28, 18, 58, 1.8, 1.8, RED);
    });
    for (const x of [15, 61]) layer(() => ell(x, 11, 3, 2.6, YEL));
    line(22, 26, 40, 26, "#ffb0a0");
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
return monkey_bars_16bit;
},
function(){
const medal_rosette_16bit = (() => {
  // 勲章のロゼット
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
  const RED = ["#70081c", "#a8102c", "#e02440", "#ff5c6c", "#ffa0a8"];
  const BLUE = ["#101c60", "#1c3498", "#2c58d0", "#5890f0", "#a0c8ff"];
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  function scene(f, ph) {
    const sw = Math.sin(ph) * 2;
    for (const s of [-1, 1]) {
      const bx = 34 + s * 13 + sw;
      layer(() => {
        poly([[34 + s * 2, 34], [34 + s * 12, 34], [bx + s * 7, 61], [bx + s * 2, 57], [bx - s * 4, 62]], (lx, ly) => {
          const t = (ly - 34) / 27, m = 34 + s * 7 + (bx - 34 - s * 6) * t;
          const d = (lx - m) * s;
          const r = s < 0 ? RED : BLUE;
          return Math.abs(d) < 1.5 ? "#f4f0e8" : r[d < -3 ? 1 : d > 3.5 ? 1 : d * s < 0 ? 3 : 2];
        });
      });
    }
    const pleats = (R, n, off, c) => layer(() => {
      ell(34, 27, R + 2, R + 2, (lx, ly) => {
        const a = Math.atan2(ly - 27, lx - 34), d = Math.hypot(lx - 34, ly - 27);
        const u = (((a + off) * n / TAU) % 1 + 1) % 1;
        if (d > R + 1.6 - Math.abs(u - 0.5) * 3.6) return null;
        const light = -Math.cos(a) * 0.12 - Math.sin(a) * 0.18;
        return tone(c, (u < 0.2 ? 0.12 : u < 0.5 ? 0.72 : u < 0.8 ? 0.52 : 0.32) + light);
      });
    });
    pleats(21, 20, 0, RED);
    pleats(15.5, 16, 0.2, BLUE);
    layer(() => ell(34, 27, 11.5, 11.5, GOLD));
    layer(() => ell(34, 27, 9.2, 9.2, ["#c8c0b0", "#e8e4d8", "#f8f4ec", "#ffffff"]));
    layer(() => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const t = ph - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4 : 9;
        p.push([34 + Math.cos(t) * q, 27 + Math.sin(t) * q]);
      }
      poly(p, GOLD);
      ell(34, 27, 2.4, 2.4, GOLD);
    });
    dot(33, 26, W);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph / 2;
      if ((i + Math.floor(f / 6)) % 2) continue;
      for (let r = 23.5; r < 26; r++) glint(34 + Math.cos(a) * r, 27 + Math.sin(a) * r, "#ffd954");
    }
    const sp = [[24, 19], [46, 33], [44, 17], [23, 37]][Math.floor(f / 12)];
    sparkle(sp[0], sp[1], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f % 12], "#ffd954", "#fff4ac");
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
return medal_rosette_16bit;
},
function(){
const baren_print_16bit = (() => {
  // 版画のばれんと版木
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
  const WOOD = ["#5c2c10", "#88481c", "#b06c30", "#d4944c", "#f0bc78"];
  const PAPER = ["#d4c4a0", "#eee4c8", "#fcf6e4", "#ffffff"];
  const BAMBOO = ["#6c5010", "#9c7c20", "#c8a838", "#e8d060", "#fcf0a0"];
  function picture(px, py) {
    // 刷り上がる絵：朝日と山と波
    const sun = Math.hypot(px - 43, py - 28);
    if (sun < 6) return "#e0342c";
    const m = Math.abs(px - 25);
    if (py > 26 + m * 0.9 && py < 47) return py < 31 + Math.abs((px % 4) - 2) ? "#e8f4ff" : "#24508c";
    if (py >= 47) return Math.round(py + Math.sin(px * 0.8) * 1.6) % 4 < 2 ? "#2c70c8" : "#98dcff";
    return null;
  }
  function scene(f, ph) {
    const u = (f + 36) % 48;
    const open = u < 24 ? 0 : u < 32 ? (u - 24) / 8 : u < 42 ? 1 : 1 - (u - 42) / 6;
    layer(() => {
      box(6, 27, 56, 35, WOOD);
      for (let y = 31; y < 60; y += 5) for (let x = 8; x < 60; x++) if ((x + y * 3) % 17 < 9) dot(x, y + Math.round(Math.sin(x * 0.2 + y) * 1.2), "#88481c");
    });
    // 彫った版（左右反転の絵）
    layer(() => {
      box(12, 31, 44, 27, ["#5c2c10", "#b06c30", "#d4944c", "#f0bc78"]);
      for (let y = 33; y < 56; y++) for (let x = 14; x < 54; x++) if (picture(68 - x, y - 7)) dot(x, y, "#3c1c10");
    });
    // 刷り紙（持ち上がると絵が現れる）
    const top = Math.round(lerp(31, 4, open));
    layer(() => {
      box(12, top, 44, 29, PAPER);
      if (open > 0.15) {
        for (let y = 2; y < 27; y++) for (let x = 2; x < 42; x++) {
          const c = picture(12 + x, 22 + y);
          if (c) dot(12 + x, top + y, c);
        }
      } else {
        for (let y = 2; y < 27; y++) for (let x = 2; x < 42; x++) if (u > 8 && (x + y) % 3 === 0 && picture(12 + x, 22 + y)) dot(12 + x, top + y, "#d4c4a0");
      }
    });
    const a = ph * 4;
    const rest = open > 0;
    const bx = rest ? 52 : 34 + Math.cos(a) * 11;
    const by = rest ? 52 : 43 + Math.sin(a) * 7;
    layer(() => ell(bx, by + 2, 10, 8.5, ["#4c2c08", "#6c5010", "#9c7c20"]));
    layer(() => {
      ell(bx, by, 10, 8, BAMBOO);
      for (let k = -8; k <= 8; k += 3) for (let j = -5; j <= 5; j++) if (k * k / 82 + j * j / 46 < 0.85) dot(bx + k + j * j * 0.05 * Math.sign(k), by + j, "#9c7c20");
      seg(bx - 8, by, bx + 8, by, 2.2, 2.2, BAMBOO);
      seg(bx - 4, by - 1, bx + 4, by - 1, 0.8, 0.8, "#6c5010");
    });
    if (!rest) for (let i = 4; i < 9; i++) glint(34 + Math.cos(a - i * 0.2) * 22, 43 + Math.sin(a - i * 0.2) * 15, "#c8a838");
    if (open > 0.9) sparkle(55, 7, f % 4 < 2 ? 2 : 3, "#ffd954", "#fff4ac");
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
return baren_print_16bit;
},
function(){
const dragon_treasure_lair_16bit = (() => {
  // 竜の財宝の間
  const S = 70, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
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
  const ROCK = ["#140c24", "#221638", "#32244c", "#483664", "#644c80"];
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  const DRG = ["#380818", "#601020", "#8c1c28", "#b43430", "#d85c3c"];
  function scene(f, ph) {
    box(4, 7, 60, 55, "#221638");
    for (let y = 8; y < 61; y++) {
      for (let x = 5; x < 63; x++) {
        const d = Math.hypot((x - 34) / 1.2, y - 34);
        const n = (Math.floor(x / 7 + Math.sin(y * 0.3)) * 5 + Math.floor(y / 6 + Math.sin(x * 0.25)) * 3) % 4;
        dot(x, y, ROCK[Math.max(0, Math.min(4, (d < 18 ? 2 : d < 26 ? 1 : 0) + (n === 0 ? 1 : n === 1 ? -1 : 0)))]);
      }
    }
    // 鍾乳石
    for (const [x, w, h] of [[9, 4, 12], [17, 3, 7], [49, 3, 8], [58, 5, 13], [31, 2, 4]]) {
      layer(() => poly([[x - w, 8], [x + w, 8], [x, 8 + h]], ROCK));
    }
    // 竜の頭
    const br = Math.round(Math.sin(ph));
    layer(() => {
      for (const s of [-1, 1]) {
        seg(34 + s * 9, 22 + br, 34 + s * 17, 15 + br, 2.8, 2, ["#8c7454", "#bca47c", "#e8d4a8"]);
        seg(34 + s * 17, 15 + br, 34 + s * 19, 10 + br, 2, 0.6, ["#8c7454", "#bca47c", "#e8d4a8"]);
      }
      ell(34, 27 + br, 14, 10, DRG);
      poly([[27, 30 + br], [41, 30 + br], [44, 41 + br], [24, 41 + br]], DRG);
      ell(34, 39 + br, 11, 6, DRG);
    });
    for (const s of [-1, 1]) {
      dot(34 + s * 4, 38 + br, "#1c040c"); dot(34 + s * 5, 38 + br, "#1c040c");
      seg(34 + s * 2, 31 + br, 34 + s * 3, 34 + br, 1, 1, "#d85c3c");
      const ex = 34 + s * 8, ey = 27 + br;
      seg(ex - s * 4, ey - 1, ex + s * 4, ey - 4, 1.4, 1.4, "#380818");
      const k = (f + 30) % 48;
      const open = s > 0 ? (k < 16 ? 0 : k < 20 ? (k - 16) / 4 : k < 40 ? 1 : k < 44 ? (44 - k) / 4 : 0) : 0;
      if (open > 0.2) {
        ell(ex, ey + 0.5, 4, 0.8 + open * 2.2, "#ffd020");
        seg(ex, ey - open + 0.5, ex, ey + open + 0.5, 0.8, 0.8, "#1c040c");
        glint(ex - 2, ey, W);
      } else {
        seg(ex - 3, ey + 1, ex, ey + 2, 0.7, 0.7, "#1c040c");
        seg(ex, ey + 2, ex + 3, ey + 0.5, 0.7, 0.7, "#1c040c");
      }
    }
    if (f % 16 < 8) { const r = f % 8; glint(29 - r, 40 - r * 0.6, "#9a94bc"); glint(39 + r, 40 - r * 0.6, "#9a94bc"); }
    // 金貨の山
    const pile = (cx, top, w) => layer(() => {
      poly([[cx - w, 61], [cx - w * 0.55, lerp(61, top, 0.7)], [cx, top], [cx + w * 0.6, lerp(61, top, 0.65)], [cx + w, 61]], "#c88610");
      for (let j = 0; j * 3 + top + 2 < 61; j++) {
        const y = top + 2 + j * 3, hw = w * clamp((y - top) / (61 - top) * 1.15);
        for (let x = cx - hw + (j % 2) * 2; x <= cx + hw; x += 4) {
          const v = 0.75 - (x - cx) / w * 0.3 - (y - top) / 50;
          ell(x, y, 2.4, 1.6, tone(GOLD, v));
          dot(x - 1, y - 1, "#fff4ac"); dot(x, y + 2, "#8a4e0a"); dot(x + 1, y + 2, "#8a4e0a");
        }
      }
    });
    pile(16, 37, 9);
    pile(52, 34, 9);
    pile(34, 48, 26);
    const gem = (x, y, c) => layer(() => {
      poly([[x - 3, y - 2], [x + 3, y - 2], [x + 4, y], [x, y + 4], [x - 4, y]], c[1]);
      poly([[x - 3, y - 2], [x, y - 2], [x, y + 3], [x - 3, y]], c[2]);
      dot(x - 2, y - 1, W);
    });
    gem(16, 52, ["#70081c", "#d01c3c", "#ff6c7c"]);
    gem(48, 55, ["#101c60", "#2c58d0", "#70a8ff"]);
    gem(31, 56, ["#08402c", "#168654", "#62d48c"]);
    gem(53, 45, ["#380860", "#8c2cc0", "#d080f4"]);
    layer(() => {
      box(22, 49, 8, 4, GOLD.slice(1));
      seg(26, 49, 26, 45, 1, 1, GOLD);
      ell(26, 44, 3, 2, GOLD);
    });
    const tw = [[13, 40], [55, 36], [34, 49], [22, 56], [44, 51], [8, 55], [59, 52], [26, 44]];
    tw.forEach((p, i) => {
      const k = (f + i * 7) % 16;
      if (k < 6) sparkle(p[0], p[1], [0, 1, 2, 2, 1, 0][k], "#ffd954", "#fff4ac");
    });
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
return dragon_treasure_lair_16bit;
},
function(){
const molkky_pins_16bit = (() => {
  // モルック
  const S = 76, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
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
  const WOOD = ["#8c5424", "#b47838", "#d89c54", "#f0c07c", "#fcdca4"];
  function pin(x, y, h, color, a) {
    xf(a, x + (a < 0 ? -4 : 4), y);
    layer(() => {
      poly([[x - 4.5, y - h], [x + 4.5, y - h + 5], [x + 4.5, y], [x - 4.5, y]], (lx) => tone(WOOD, 0.95 - (lx - x + 4.5) / 11));
      ell(x, y, 4.5, 1.8, WOOD.slice(0, 3));
    });
    layer(() => {
      poly([[x - 4.5, y - h], [x - 2, y - h - 1], [x + 4.5, y - h + 4], [x + 4.5, y - h + 6], [x + 2, y - h + 6], [x - 4.5, y - h + 1]], "#fcdca4");
      poly([[x - 3, y - h + 0.5], [x - 1, y - h], [x + 3, y - h + 4], [x + 1, y - h + 4.5]], "#fff0c8");
    });
    seg(x - 4, y - h + 8, x + 4, y - h + 10, 1.3, 1.3, color);
    dot(x - 2, y - 5, "#8c5424"); dot(x - 2, y - 4, "#8c5424"); dot(x + 1, y - 8, "#b47838");
    xf();
  }
  function scene(f, ph) {
    const u = (f + 6) % 48;
    const fall = u < 14 ? 0 : u < 24 ? Math.pow((u - 14) / 10, 1.6) : u < 36 ? 1 : u < 46 ? 1 - (u - 36) / 10 : 0;
    layer(() => ell(36, 55, 27, 7, ["#3c7c28", "#58a034", "#7cc048", "#a0dc60"]));
    for (let i = 0; i < 18; i++) dot(12 + (i * 19) % 49, 52 + (i * 5) % 8, i % 2 ? "#3c7c28" : "#c4f080");
    const red = "#e0343c", blue = "#2c70c8", grn = "#168654", yel = "#f4b41e", pur = "#8c2cc0";
    pin(27, 46, 24, red, -fall * 0.55);
    pin(38, 45, 25, blue, fall * 0.12);
    pin(46, 47, 23, grn, fall * 0.95);
    pin(22, 55, 23, yel, -fall * 0.15);
    pin(33, 56, 22, pur, fall * 0.35);
    pin(43, 57, 22, red, fall * 1.05);
    // 投げ棒
    let sx, sy, sa;
    if (u < 14) { const t = u / 14; sx = lerp(11, 24, t); sy = lerp(20, 40, t) - Math.sin(t * Math.PI) * 8; sa = t * 5; }
    else if (u < 36) { const t = clamp((u - 14) / 10); sx = lerp(24, 13, t); sy = lerp(40, 57, t) - Math.sin(t * Math.PI) * 8; sa = 5 - t * 5 + 0.1; }
    else { const t = (u - 36) / 12; sx = lerp(13, 11, t); sy = lerp(57, 20, t); sa = 0.1 - t * 0.1; }
    xf(sa, sx, sy);
    layer(() => {
      seg(sx - 6, sy, sx + 6, sy, 3.2, 3.2, WOOD);
      ell(sx - 7, sy, 2, 3, "#fcdca4");
      dot(sx - 7, sy, "#b47838");
    });
    xf();
    if (u < 13 && u > 2) for (let i = 0; i < 3; i++) line(sx - 8 - i, sy - 8 + i * 4, sx - 5, sy - 6 + i * 4, "#c8d2e4");
    if (u >= 13 && u < 20) {
      const r = u - 12;
      sparkle(25, 36, Math.max(1, 5 - Math.floor(r / 2)), "#ffd954", "#fff4ac");
      for (let i = 0; i < 7; i++) glint(30 + Math.cos(i * 0.9 + 3) * r * 2.4, 34 + Math.sin(i * 0.9 + 3) * r * 2, "#ffd954");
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
return molkky_pins_16bit;
},
function(){
const flame_jet_floor_16bit = (() => {
  // 火柱の噴き出し床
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
  const STONE = ["#100c14", "#1e1a26", "#302a3a", "#463e52", "#625870"];
  const FIRE = ["#b01804", "#e83c04", "#ff7c0c", "#ffbc24", "#fff088"];
  function flame(x, y, h, f, s) {
    if (h < 2) return;
    const tongue = (w, hh, col, off) => {
      const p = [[x - w, y]];
      for (let i = 1; i <= 6; i++) p.push([x - w * (1 - i / 7) - (i % 2 ? 1.5 : -0.5) + Math.sin(f * 1.3 + i + off) * 1.2, y - hh * i / 7]);
      p.push([x + Math.sin(f * 0.9 + off) * 1.5, y - hh]);
      for (let i = 6; i >= 1; i--) p.push([x + w * (1 - i / 7) + (i % 2 ? -0.5 : 1.5) + Math.sin(f * 1.1 + i * 2 + off) * 1.2, y - hh * i / 7]);
      p.push([x + w, y]);
      poly(p, col);
      ell(x, y, w, w * 0.45, col);
    };
    layer(() => {
      tongue(7.5, h, "#e83c04", s);
      tongue(5.5, h * 0.8, "#ff7c0c", s + 2);
      tongue(3.5, h * 0.55, "#ffbc24", s + 4);
      tongue(1.8, h * 0.3, "#fff088", s + 1);
    });
  }
  function scene(f, ph) {
    layer(() => {
      poly([[10, 39], [58, 39], [65, 55], [3, 55]], STONE.slice(1));
      poly([[3, 55], [65, 55], [65, 61], [3, 61]], (lx, ly) => (ly > 59 || Math.round(lx) % 15 === 0) ? "#100c14" : "#1e1a26");
      seg(4, 55, 64, 55, 0.6, 0.6, "#625870");
      for (let x = 6; x < 64; x++) { dot(x, 47 + (x % 23 === 0 ? 1 : 0), "#1e1a26"); }
      seg(24, 40, 21, 54, 0.6, 0.6, "#1e1a26");
      seg(45, 40, 49, 54, 0.6, 0.6, "#1e1a26");
    });
    const holes = [[15, 48], [34, 48], [53, 48]];
    holes.forEach(([x, y], i) => {
      const u = (f - i * 16 + 60) % 48;
      const k = u < 6 ? u / 6 : u < 22 ? 1 : u < 30 ? 1 - (u - 22) / 8 : 0;
      layer(() => {
        ell(x, y, 9, 4.5, k > 0 ? ["#8c2408", "#c04008", "#f07010"] : STONE.slice(2));
        ell(x, y, 7, 3.2, k > 0.3 ? "#ffbc24" : u > 28 && u < 40 ? "#8c1c04" : "#060408");
      });
      flame(x, y, k * (36 + Math.sin(f * 2 + i) * 2), f, i * 3);
      if (k > 0.3) for (let j = 0; j < 4; j++) {
        const t = ((f * 3 + j * 11 + i * 5) % 24) / 24;
        glint(x + Math.sin(j * 2.3 + t * 6) * 8, y - 8 - t * 34 * k, t < 0.5 ? "#ffbc24" : "#ff7c0c");
      }
      if (u >= 26 && u < 44) {
        const t = (u - 26) / 18;
        for (let j = 0; j < 3; j++) {
          const sx = x + Math.sin(t * 7 + j * 2) * 3 + (j - 1) * 4, sy = y - 6 - t * 24 - j * 4;
          glint(sx, sy, "#625870"); glint(sx + 1, sy, "#8a8098"); glint(sx, sy - 1, "#8a8098");
        }
      }
      for (let j = -8; j <= 8; j += 4) dot(x + j, y + (Math.abs(j) > 5 ? 2 : 5), "#100c14");
    });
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
return flame_jet_floor_16bit;
},
function(){
const musical_saw_16bit = (() => {
  // ミュージックソー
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
  const WOOD = ["#4c1c08", "#7c3410", "#ac541c", "#d47c30", "#f4ac5c"];
  function scene(f, ph) {
    const bend = Math.cos(ph) * 2.5 + 2.5, vib = Math.sin(f * Math.PI / 1.5) * 0.7;
    const cx = y => 33 + Math.sin((47 - y) / 41 * TAU) * bend + vib * Math.sin((47 - y) / 41 * Math.PI);
    const wd = y => 4.5 + (y - 6) / 41 * 6.5;
    layer(() => {
      for (let y = 6; y <= 47; y++) {
        const m = cx(y), w = wd(y), slope = cx(y - 2) - cx(y + 2);
        for (let x = Math.round(m - w); x <= Math.round(m + w); x++) {
          const s = (x - m + w) / (2 * w);
          const v = 0.55 - slope * 0.09 + (s < 0.2 ? 0.2 : s > 0.8 ? -0.2 : 0) + (Math.abs(s - 0.42) < 0.07 ? 0.3 : 0);
          dot(x, y, tone(STEEL, v));
        }
        const t = y % 3;
        for (let k = 1; k <= t; k++) dot(Math.round(m + w) + k, y, "#a4b4c8");
      }
    });
    layer(() => {
      poly([[24, 45], [44, 45], [46, 49], [51, 52], [51, 59], [46, 62], [31, 62], [27, 56], [23, 52]], WOOD);
    });
    layer(() => ell(39, 55.5, 6.5, 3.2, "#2c1004"));
    for (const x of [28, 34, 40]) layer(() => ell(x, 48, 1.6, 1.6, ["#8a4e0a", "#f4b41e", "#fff4ac"]));
    // 弓
    const bx = Math.sin(ph * 2) * 6;
    layer(() => seg(13 + bx, 38, 55 + bx, 30, 0.7, 0.7, "#fff8e0"));
    layer(() => {
      let px = 13 + bx, py = 37;
      for (let i = 1; i <= 14; i++) {
        const u = i / 14, x = 13 + bx + 42 * u, y = lerp(37, 29, u) - Math.sin(u * Math.PI) * 5;
        seg(px, py, x, y, 1, 1, "#ac541c");
        px = x; py = y;
      }
      box(Math.round(10 + bx), 35, 5, 6, ["#14161e", "#242834", "#3a4050", "#8894b0"]);
    });
    // 波打つ音
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const r = ((f + i * 16) % 48) / 48;
        const ox = 34 + s * (16 + r * 12);
        const c = r < 0.4 ? "#2c70c8" : r < 0.75 ? "#48a0e8" : "#98dcff";
        for (let k = -5; k <= 5; k++) {
          const x = ox + Math.sin(k * 0.9 + ph * 4) * 1.6, y = 15 + k + i * 1;
          glint(x, y, c);
        }
      }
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
return musical_saw_16bit;
},
function(){
const windup_submarine_16bit = (() => {
  // ぜんまい潜水艦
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
  const YEL = ["#8a5200", "#c88400", "#f4b810", "#ffdc44", "#fff6a8"];
  const RED = ["#70081c", "#b41830", "#e83c44", "#ff7c70"];
  const STEEL = ["#485468", "#74849c", "#a4b4c8", "#d0dcec", "#ffffff"];
  function scene(f, ph) {
    const b = Math.round(Math.sin(ph) * 2);
    // 後ろの羽根
    const sp = f * Math.PI / 6;
    layer(() => {
      for (const s of [0, Math.PI]) {
        const c = Math.cos(sp + s);
        ell(55, 38 + b + c * 7, 3.2, Math.max(1.6, Math.abs(c) * 7), RED);
      }
    });
    layer(() => seg(48, 38 + b, 55, 38 + b, 2.2, 2.2, STEEL));
    layer(() => ell(55, 38 + b, 2.4, 2.4, STEEL));
    // 巻き鍵
    const kw = Math.cos(ph * 3);
    layer(() => seg(41, 25 + b, 41, 15 + b, 1.8, 1.8, STEEL));
    layer(() => seg(41 - kw * 6, 14 + b, 41 + kw * 6, 14 + b, 1.6, 1.6, STEEL));
    layer(() => {
      for (const s of [-1, 1]) {
        const x = 41 + s * kw * 7, rx = 1.5 + Math.abs(kw) * 4.5;
        ell(x, 11 + b, rx, 5, (lx, ly) => {
          const d = Math.hypot((lx - x) / rx, (ly - 11 - b) / 5);
          return rx > 3 && d < 0.4 ? null : tone(STEEL, 0.8 - (lx - x) / rx * 0.3 - (ly - 11 - b) / 12);
        });
      }
    });
    // 司令塔と潜望鏡
    layer(() => {
      seg(20, 25 + b, 20, 14 + b, 1.8, 1.8, STEEL);
      seg(20, 14 + b, 15, 14 + b, 2.2, 2.2, STEEL);
      dot(13, 14 + b, "#48a0e8"); dot(13, 13 + b, "#98dcff");
    });
    layer(() => {
      box(17, 19 + b, 17, 11, YEL.slice(1));
      box(15, 17 + b, 21, 4, RED);
    });
    layer(() => ell(30, 39 + b, 24, 15, YEL));
    layer(() => {
      ell(30, 39 + b, 24, 15, (lx, ly) => {
        if (ly < 45 + b) return null;
        const v = 0.75 - (lx - 6) / 70 - (ly - 45 - b) / 14;
        return ly < 46.5 + b ? "#fff6a8" : tone(RED, v);
      });
    });
    for (let x = 12; x <= 48; x += 6) dot(x, 30 + b + Math.pow((x - 30) / 14, 2) * 2, "#8a5200");
    layer(() => {
      ell(20, 37 + b, 9, 9, STEEL);
      for (let i = 0; i < 6; i++) dot(20 + Math.cos(i * TAU / 6) * 7.5, 37 + b + Math.sin(i * TAU / 6) * 7.5, "#485468");
    });
    layer(() => ell(20, 37 + b, 5.8, 5.8, ["#104c8c", "#1c78c0", "#38a8e4", "#88dcf8", "#e0fcff"]));
    seg(17, 36 + b, 19, 34 + b, 0.8, 0.8, W);
    layer(() => ell(38, 38 + b, 4.5, 4.5, STEEL));
    layer(() => ell(38, 38 + b, 2.6, 2.6, ["#104c8c", "#38a8e4", "#e0fcff"]));
    // 泡
    for (let i = 0; i < 7; i++) {
      const u = ((f * 2 + i * 14) % 48) / 48;
      const x = 55 + u * 6 + Math.sin(u * 9 + i) * 2, y = 30 + b - u * 24 + (i % 3) * 2;
      const r = i % 3 === 0 ? 2.5 : 1.5;
      for (let a = 0; a < 8; a++) glint(x + Math.cos(a * TAU / 8) * r, y + Math.sin(a * TAU / 8) * r, a > 3 && a < 7 ? "#e0fcff" : "#38a8e4");
    }
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 18 + Math.round(Math.sin(ph + i) * 2);
      for (let k = 0; k < 9; k++) glint(x + k, 59 + Math.round(Math.sin(k * 0.8 + ph * 2) * 1), "#38a8e4");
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
return windup_submarine_16bit;
},
function(){
const racing_wheel_controller_16bit = (() => {
  // ハンドル型コントローラー
  const S = 72, P = (S - 68) >> 1, N = 48, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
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
  const BLK = ["#14101a", "#241e2c", "#383244", "#565064", "#847c94"];
  const GRAY = ["#484e60", "#6c7488", "#949cb0", "#c0c8d8", "#e4eaf4"];
  const RED = ["#70081c", "#b41830", "#e83c44", "#ff8c80"];
  function scene(f, ph) {
    const a = Math.sin(ph) * 0.95;
    // 台座
    layer(() => {
      poly([[14, 40], [40, 40], [47, 52], [7, 52]], BLK.slice(1));
      box(7, 50, 41, 7, BLK.slice(1));
    });
    // ペダル
    for (let i = 0; i < 3; i++) {
      const press = Math.sin(ph * 2 + i * 2) > 0.6 ? 1 : 0;
      layer(() => {
        box(12 + i * 11, 57 + press, 8, 6 - press, GRAY);
        dot(14 + i * 11, 59 + press, "#484e60"); dot(17 + i * 11, 59 + press, "#484e60");
      });
    }
    // 変速棒
    const gx = 57 + Math.round(Math.sin(ph * 2) * 2);
    layer(() => box(49, 46, 15, 12, BLK.slice(1)));
    layer(() => {
      seg(56, 49, gx, 34, 1.8, 1.8, GRAY);
      ell(56, 49, 4, 2.5, BLK);
    });
    layer(() => ell(gx, 32, 4.5, 4.5, RED));
    dot(gx - 2, 30, W);
    // ハンドル
    const cx = 28, cy = 27;
    xf(a, cx, cy);
    layer(() => {
      ell(cx, cy, 23, 23, (lx, ly) => {
        const d = Math.hypot(lx - cx, ly - cy);
        if (d < 16) return null;
        const v = -(lx - cx) / 60 - (ly - cy) / 55 + 0.45 - Math.abs(d - 19.5) / 14;
        return tone(BLK, v);
      });
      for (let i = 0; i < 30; i++) {
        const t = i * TAU / 30;
        dot(cx + Math.cos(t) * 17.5, cy + Math.sin(t) * 17.5, "#e83c44");
      }
      seg(cx, cy - 22, cx, cy - 17, 2.6, 2.6, "#e83c44");
    });
    layer(() => {
      seg(cx - 17, cy - 1, cx - 6, cy + 1, 3, 3.6, GRAY);
      seg(cx + 17, cy - 1, cx + 6, cy + 1, 3, 3.6, GRAY);
      seg(cx, cy + 17, cx, cy + 6, 3, 3.6, GRAY);
    });
    layer(() => ell(cx, cy, 9, 8, BLK));
    layer(() => ell(cx, cy, 4, 3.5, RED));
    ell(cx - 12, cy + 1, 1.8, 1.8, "#48a0e8");
    ell(cx + 12, cy + 1, 1.8, 1.8, "#f4b41e");
    xf();
    const k = Math.floor(f / 4) % 4;
    const lamps = ["#2cf064", "#ffe058", "#ff8c1c", "#ff2c3c"];
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 8;
      const on = i <= k;
      dot(x, 53, on ? lamps[i] : "#383244"); dot(x + 1, 53, on ? lamps[i] : "#383244");
      dot(x, 54, on ? lamps[i] : "#383244"); dot(x + 1, 54, on ? lamps[i] : "#383244");
      if (i === k) glint(x, 53, W);
    }
    if (Math.abs(a) > 0.7) {
      const s = a > 0 ? 1 : -1;
      for (let i = -3; i <= 3; i++) glint(cx + s * (25.5 - i * i * 0.2), cy - 8 + i * 2 + 0, "#98dcff");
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
return racing_wheel_controller_16bit;
}
]);
