window.pixelBatch("4701-16bit",[
function(){
const tarantula_16bit = (() => {
  // タランチュラ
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
  const FUR = ["#2a140f", "#462218", "#66331f", "#8a4a2a", "#b06b3a"];
  const BAND = ["#8a3208", "#c2520c", "#ec7a16", "#ffa63a"];
  function leg(h, k, t, ph) {
    layer(() => {
      seg(h[0], h[1], k[0], k[1], 3.2, 2.7, FUR);
      seg(k[0], k[1], t[0], t[1], 2.6, 1.5, FUR);
      seg(lerp(k[0], h[0], 0.22), lerp(k[1], h[1], 0.22), lerp(k[0], t[0], 0.2), lerp(k[1], t[1], 0.2), 2.8, 2.8, BAND);
      for (let i = 1; i < 4; i++) {
        const a = i / 4, x = lerp(h[0], k[0], a), y = lerp(h[1], k[1], a);
        const j = Math.round(Math.sin(ph * 6 + i * 2 + h[1]) * 0.6);
        dot(x + j, y - 4, "#8a4a2a");
        dot(lerp(k[0], t[0], a) + (t[0] > 34 ? 3 : -3), lerp(k[1], t[1], a) + j, "#b06b3a");
      }
    });
  }
  function scene(f, ph) {
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const w = i => Math.sin(ph * 2 + i * 2.4 + (s > 0 ? Math.PI : 0));
      leg([X(5), 30], [X(15), 13 + w(0)], [X(24), 22 + w(0) * 2], ph);
      leg([X(7), 34], [X(19), 25 + w(1)], [X(27), 38 + w(1) * 2], ph);
      leg([X(7), 39], [X(19), 40 + w(2)], [X(24), 55 + w(2) * 1.6], ph);
    }
    const breathe = Math.round(Math.sin(ph * 2));
    layer(() => {
      ell(34, 23 + breathe, 13, 13, FUR);
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 46);
        const x = 34 + Math.cos(a) * r * 12, y = 23 + breathe + Math.sin(a) * r * 12;
        dot(x, y, i % 3 ? "#8a4a2a" : "#d08a48");
        if (i > 36) dot(34 + Math.cos(a) * 13.8, 23 + breathe + Math.sin(a) * 13.8 + Math.round(Math.sin(ph * 5 + i) * 0.5), "#8a4a2a");
      }
      seg(34, 14 + breathe, 34, 28 + breathe, 1.5, 2.5, BAND);
    });
    layer(() => ell(34, 40, 10.5, 9.5, FUR));
    for (const s of [-1, 1]) {
      const lift = Math.max(0, Math.sin(ph) * s);
      leg([34 + s * 7, 44], [34 + s * lerp(13, 17, lift), lerp(50, 42, lift)], [34 + s * lerp(11, 22, lift), lerp(61, 47, lift)], ph);
      layer(() => {
        seg(34 + s * 4, 47, 34 + s * 4, 52, 3, 2.4, FUR);
        seg(34 + s * 4, 53, 34 + s * 2, 56, 1.4, 0.6, ["#1a0c10", "#3a2030", "#6a4050"]);
      });
    }
    for (const s of [-1, 1]) {
      ell(34 + s * 3, 42, 2.2, 2.2, "#0e0810");
      dot(34 + s * 3 - 1, 41, W);
      dot(34 + s * 6.5, 39.5, "#0e0810");
      dot(34 + s * 1.5, 37.5, "#ffa63a");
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
return tarantula_16bit;
},
function(){
const thunderbird_16bit = (() => {
  // サンダーバード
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
  const NAVY = ["#111a4a", "#1c2c72", "#28449c", "#3a66c4", "#5c92e4"];
  const GOLD = ["#9a5a08", "#d08c10", "#f8bc1c", "#ffe060", "#fff6b0"];
  function scene(f, ph) {
    const flap = Math.sin(ph * 2), bob = Math.round(-flap * 1.5);
    const dy = flap * 7;
    // 雷雲
    for (const [x, y, r] of [[13, 54, 6], [21, 57, 5], [55, 54, 6], [47, 57, 5]]) {
      const q = r + Math.sin(ph * 2 + x) * 0.8;
      layer(() => ell(x, y, q + 1.5, q * 0.75, ["#3a3458", "#514a74", "#6f6894", "#9a94bc"]));
    }
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      layer(() => {
        poly([[X(5), 28 + bob], [X(16), 17 + bob + dy * 0.4], [X(30), 9 + dy], [X(29), 19 + dy], [X(31), 22 + dy],
          [X(25), 25 + dy * 0.8], [X(27), 31 + dy * 0.8], [X(20), 31 + dy * 0.6], [X(21), 39 + dy * 0.6], [X(14), 37 + dy * 0.3],
          [X(13), 45 + dy * 0.2], [X(5), 40 + bob]], (lx, ly) => {
          const u = Math.abs(lx - 34), wy = ly - dy * clamp((u - 5) / 24) - bob * clamp(1 - u / 20);
          const edge = 24 - u * 0.5;
          const z = Math.abs((u % 6) - 3);
          if (wy > edge + 4 + z && wy < edge + 8 + z) return u % 12 < 6 ? "#f8bc1c" : "#ffe060";
          if (wy > edge + 10 + z && wy < edge + 12 + z) return "#2fc8c0";
          if (wy < edge - 2) return wy < edge - 5 ? "#5c92e4" : "#3a66c4";
          return u % 5 < 1 ? "#111a4a" : "#28449c";
        });
      });
    }
    // 尾羽
    layer(() => {
      for (const k of [-1, 0, 1]) {
        seg(34 + k * 2, 45 + bob, 34 + k * 9, 58 + bob - Math.abs(k) * 2, 3, 3.4, NAVY);
        ell(34 + k * 9, 57 + bob - Math.abs(k) * 2, 2.4, 2.4, GOLD);
      }
    });
    layer(() => {
      ell(34, 36 + bob, 9, 12, NAVY);
      poly([[27, 31 + bob], [41, 31 + bob], [34, 43 + bob]], GOLD);
      poly([[30, 33 + bob], [38, 33 + bob], [34, 39 + bob]], "#d0342c");
      dot(34, 35 + bob, "#ffe060");
    });
    for (const s of [-1, 1]) {
      seg(34 + s * 4, 46 + bob, 34 + s * 5, 51 + bob, 2, 1.6, GOLD);
      dot(34 + s * 4, 53 + bob, "#fff6b0"); dot(34 + s * 6, 53 + bob, "#fff6b0");
    }
    layer(() => {
      poly([[29, 14 + bob], [34, 5 + bob], [39, 14 + bob]], GOLD);
      poly([[26, 18 + bob], [25, 10 + bob], [33, 14 + bob]], NAVY);
      poly([[42, 18 + bob], [43, 10 + bob], [35, 14 + bob]], NAVY);
      ell(34, 20 + bob, 8.5, 8, NAVY);
    });
    for (const s of [-1, 1]) {
      ell(34 + s * 4, 19 + bob, 2.5, 2, "#ffe060");
      dot(34 + s * 3.5, 19 + bob, K);
      seg(34 + s * 2, 15 + bob, 34 + s * 7, 16.5 + bob, 0.8, 0.8, "#f8bc1c");
    }
    layer(() => poly([[30, 22 + bob], [38, 22 + bob], [36, 27 + bob], [34, 30 + bob], [32, 27 + bob]], GOLD));
    dot(34, 27 + bob, "#9a5a08");
    // 稲妻
    const k = f % 12;
    if (k < 6) {
      const side = Math.floor(f / 12) % 2 ? 1 : -1;
      for (const s of k < 3 ? [side] : [-side]) {
        const X = v => 34 + s * v;
        const pts = [[X(20), 39], [X(25), 44], [X(21), 45], [X(28), 52]];
        for (let i = 0; i < 3; i++) {
          line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "#ffe060");
          line(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], k % 3 === 0 ? W : "#fff6b0");
        }
      }
      sparkle(34 - side * 23, 6, 2, "#ffe060");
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
return thunderbird_16bit;
},
function(){
const thai_dancer_16bit = (() => {
  // タイ古典舞踊家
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
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  const GRN = ["#08402c", "#0e6040", "#168654", "#2cae6a", "#62d48c"];
  const SKIN = ["#a85c3c", "#cc8056", "#eaa878", "#f8c496", "#ffdcb4"];
  function hand(x, y, s, flip) {
    // 反らせた指
    layer(() => {
      ell(x, y, 2.6, 2.6, SKIN);
      for (let i = 0; i < 3; i++) {
        const mx = x + s * (2 + i * 0.4), my = y - 4 + i * 2.2 + flip * 1.5;
        seg(x, y - 1 + i, mx, my, 1.2, 1, SKIN);
        seg(mx, my, mx + s * (2.5 - flip), my - 3 - flip * 1.5, 1, 0.7, SKIN);
        dot(mx + s * (2.5 - flip), my - 3 - flip * 1.5, "#ffd954");
      }
      seg(x, y, x - s * 1, y - 4, 1, 0.8, SKIN);
    });
  }
  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph) * 1.5), w = Math.sin(ph * 2);
    // 腰布
    layer(() => {
      poly([[27, 42], [41, 42], [47, 58], [50, 61], [18, 61], [21, 58]], (lx, ly) => {
        if (ly > 57.5) return (lx + ly) % 4 < 2 ? "#ffd954" : "#c88610";
        if (Math.abs(lx - 34) < 2.5) return ly % 4 < 1 ? "#fff4ac" : "#f4b41e";
        if ((Math.round(lx) + Math.round(ly)) % 7 === 0 && (Math.round(lx) - Math.round(ly) + 70) % 7 === 0) return "#ffd954";
        return tone(GRN, 0.85 - (lx - 20) / 36);
      });
    });
    for (const s of [-1, 1]) layer(() => ell(34 + s * 5, 61, 4, 2, SKIN));
    layer(() => {
      poly([[27 + sw, 29], [41 + sw, 29], [39, 43], [29, 43]], GRN);
      seg(28 + sw, 30, 39, 42, 2, 2, GOLD);
      box(28, 41, 13, 4, GOLD);
      ell(34, 43, 2, 2, "#d0342c");
    });
    layer(() => {
      ell(34 + sw, 31, 8.5, 3.6, GOLD);
      for (let i = -3; i <= 3; i++) dot(34 + sw + i * 2, 33 - Math.abs(i) * 0.4, i % 2 ? "#d0342c" : "#fff4ac");
    });
    // 腕：左右で高さが入れ替わる
    for (const s of [-1, 1]) {
      const m = w * s;
      const sx = 34 + sw + s * 7, ex = 34 + s * 17, ey = 39 + m * 2;
      const hx = 34 + s * 21, hy = 29 + m * 6;
      layer(() => {
        seg(sx, 31, ex, ey, 2.6, 2.1, SKIN);
        seg(ex, ey, hx, hy + 2, 2.1, 1.6, SKIN);
        seg(lerp(sx, ex, 0.55), lerp(31, ey, 0.55), lerp(sx, ex, 0.7), lerp(31, ey, 0.7), 2.8, 2.8, GOLD);
        seg(lerp(ex, hx, 0.75), lerp(ey, hy + 2, 0.75), lerp(ex, hx, 0.85), lerp(ey, hy + 2, 0.85), 2.4, 2.4, GOLD);
      });
      layer(() => poly([[sx - s * 1, 27], [sx + s * 6, 26], [sx + s * 2, 33]], GOLD));
      hand(hx, hy, s, m * 0.8);
    }
    const hx = 34 + sw;
    seg(hx, 27, hx, 29, 2.4, 2.4, SKIN);
    layer(() => {
      ell(hx, 21, 7, 7.2, SKIN);
      for (const s of [-1, 1]) {
        seg(hx + s * 1.5, 20, hx + s * 4.5, 19.5, 0.6, 0.6, "#2a1418");
        dot(hx + s * 2.5, 21, "#2a1418"); dot(hx + s * 3.5, 21, "#2a1418");
        dot(hx + s * 2.5, 18, "#6a3018"); dot(hx + s * 3.5, 18, "#6a3018");
        dot(hx + s * 4.5, 23, "#f07868");
      }
      dot(hx, 23, "#cc8056"); seg(hx - 1, 25, hx + 1, 25, 0.5, 0.5, "#c8283c");
    });
    // 尖塔冠
    layer(() => {
      for (const s of [-1, 1]) {
        poly([[hx + s * 6, 17], [hx + s * 10, 13], [hx + s * 8, 23]], GOLD);
        ell(hx + s * 8, 24 + Math.sin(ph * 3) * 0.6, 1.4, 2, GOLD);
      }
      ell(hx, 15, 8.5, 3, GOLD);
    });
    layer(() => ell(hx, 12.5, 6, 2.8, GOLD));
    layer(() => ell(hx, 10, 4, 2.4, GOLD));
    layer(() => { seg(hx, 9, hx, 4, 2.2, 0.6, GOLD); });
    dot(hx, 15, "#d0342c"); dot(hx - 4, 15, "#2cae6a"); dot(hx + 4, 15, "#2cae6a");
    const sp = [[hx, 4], [13, 22], [55, 20], [34, 57], [hx + 8, 12]];
    const i = Math.floor(f / 8) % sp.length;
    sparkle(sp[i][0], sp[i][1] + 1, [0, 1, 2, 3, 2, 1, 0, 0][f % 8], "#ffd954", "#fff4ac");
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
return thai_dancer_16bit;
},
function(){
const turban_jewel_16bit = (() => {
  // 宝石飾りのターバン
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
  const PUR = ["#220c3c", "#361464", "#4e208c", "#6a32b2", "#8c52d4", "#b07cee"];
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  function scene(f, ph) {
    const sway = Math.sin(ph) * 4;
    // 白い羽
    layer(() => {
      const at = u => [33 + sway * u * u + u * u * 11, 30 - 25 * u - Math.sin(u * Math.PI) * 1];
      for (let i = 2; i <= 13; i++) {
        const u = i / 13, [x, y] = at(u);
        const wd = Math.sin(u * Math.PI * 0.86) * 8 + 1.5;
        if (i !== 6) seg(x, y + 1, x - wd, y - wd * 0.15 + 2, 1.5, 0.6, i % 2 ? "#ffffff" : "#dcdcf4");
        if (i !== 9) seg(x, y + 1, x + wd * 0.65, y + wd * 0.55 + 1, 1.5, 0.6, i % 2 ? "#c8c8e8" : "#b0b0d8");
      }
      let [px, py] = at(0);
      for (let i = 1; i <= 12; i++) {
        const [x, y] = at(i / 12);
        seg(px, py, x, y, 1, 0.7, "#c88610");
        px = x; py = y;
      }
    });
    // 布の土台
    const cloth = (cx, cy, rx, ry, a, off) => layer(() => ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const s = (((ly - cy) + a * (lx - cx) + off) % 6 + 6) % 6;
      return tone(PUR, v * 0.85 + 0.12 + (s < 1 ? -0.3 : s < 2.4 ? 0.16 : 0));
    }));
    cloth(34, 40, 26, 19, 0.45, 0);
    cloth(23, 43, 16, 11, -0.6, 2);
    cloth(45, 43, 16, 11, 0.6, 4);
    layer(() => {
      poly([[9, 47], [20, 50], [34, 52], [48, 50], [59, 47], [57, 56], [46, 60], [34, 61], [22, 60], [11, 56]], (lx, ly) => {
        const s = ((ly - Math.abs(lx - 34) * -0.2) % 5 + 5) % 5;
        return tone(PUR, 0.75 - (lx - 9) / 100 - (ly - 47) / 40 + (s < 1 ? -0.3 : s < 2 ? 0.14 : 0));
      });
    });
    // 前面の宝石
    layer(() => {
      ell(34, 37, 9, 11, GOLD);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        dot(34 + Math.cos(a) * 7.6, 37 + Math.sin(a) * 9.6, i % 2 ? "#fffaf0" : "#8a4e0a");
      }
    });
    layer(() => {
      ell(34, 37, 5.5, 7.5, ["#60041c", "#9a0828", "#d41838", "#ff4a5c", "#ff98a0"]);
      poly([[34, 31], [37, 35], [34, 37], [31, 35]], "#ff6a78");
      dot(32, 33, W); dot(33, 33, W); dot(32, 34, W);
    });
    for (const s of [-1, 1]) {
      layer(() => ell(34 + s * 12, 45, 2.4, 2.4, GOLD));
      for (let i = 0; i < 4; i++) dot(34 + s * (15 + i * 3), 46 - i * 0.7, "#fff4ac");
    }
    const gl = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f % 12];
    const sp = [[32, 33], [46, 45], [37, 41], [22, 45]][Math.floor(f / 12)];
    sparkle(sp[0], sp[1], gl, "#ffd954", "#fff4ac");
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
return turban_jewel_16bit;
},
function(){
const volvox_16bit = (() => {
  // ボルボックス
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
  const BALL = ["#3c9c78", "#62c094", "#8cdcae", "#b4f0c8", "#e0fce4"];
  const DARK = ["#084420", "#106830", "#1c9040", "#48bc50", "#98e870"];
  function rot(p, ph) {
    const c = Math.cos(ph), s = Math.sin(ph);
    const x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
    const t = 0.45;
    return [x * Math.cos(t) - p[1] * Math.sin(t), x * Math.sin(t) + p[1] * Math.cos(t), z];
  }
  function scene(f, ph) {
    const cy = 34 + Math.round(Math.sin(ph) * 2), R = 26;
    ell(34, cy, R, R, (lx, ly) => {
      const d = Math.hypot(lx - 34, ly - cy) / R;
      const v = -(lx - 34) / R * 0.4 - (ly - cy) / R * 0.5;
      if (d > 0.9) return v > 0.15 ? "#8cdcae" : v < -0.3 ? "#3c9c78" : "#62c094";
      return tone(["#9cd8b8", "#b4e8c8", "#c8f2d6", "#dcfae4", "#eefff0"], 0.45 + v);
    });
    const cells = [];
    for (let i = 0; i < 90; i++) {
      const y = 1 - 2 * (i + 0.5) / 90, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      cells.push(rot([Math.cos(a) * r, y, Math.sin(a) * r], ph));
    }
    const draw = front => {
      for (const p of cells) {
        if ((p[2] >= 0) !== front) continue;
        const x = Math.round(34 + p[0] * 23), y = Math.round(cy + p[1] * 23);
        if (front) {
          dot(x, y, "#1c9040"); dot(x + 1, y, "#106830"); dot(x, y + 1, "#106830");
          dot(x - 1, y, "#48bc50"); dot(x, y - 1, "#98e870");
        } else dot(x, y, "#62c094");
      }
    };
    draw(false);
    const kids = [[0.5, -0.2, 0.3, 8], [-0.5, 0.1, -0.3, 7], [0.05, 0.55, -0.15, 6.5], [-0.15, -0.55, 0.25, 6], [0.1, 0.05, -0.55, 5.5], [-0.25, 0.2, 0.55, 5]]
      .map(k => { const p = rot(k, ph); p.push(k[3]); return p; }).sort((a, b) => a[2] - b[2]);
    for (const k of kids) {
      const x = 34 + k[0] * 23, y = cy + k[1] * 23, r = k[3] * (1 + k[2] * 0.18);
      layer(() => {
        ell(x, y, r, r, DARK);
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4 + ph, q = Math.sqrt((i + 0.5) / 7) * r * 0.7;
          dot(x + Math.cos(a) * q, y + Math.sin(a) * q, i % 2 ? "#98e870" : "#084420");
        }
      });
    }
    draw(true);
    for (let i = -5; i <= 5; i++) {
      const a = -2.25 + i * 0.07;
      glint(34 + Math.cos(a) * 21, cy + Math.sin(a) * 21, W);
      if (Math.abs(i) < 3) glint(34 + Math.cos(a) * 20, cy + Math.sin(a) * 20, W);
    }
    glint(48, cy + 17, W); glint(49, cy + 16, W);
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
return volvox_16bit;
},
function(){
const breath_trainer_16bit = (() => {
  // 呼吸訓練ボール器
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
  const WHITE = ["#8c9ab8", "#c4d0e4", "#e8eefa", "#ffffff"];
  const BLUE = ["#183c80", "#2864bc", "#48a0e8", "#98dcff"];
  function scene(f, ph) {
    const cols = [8, 21, 34];
    const balls = [["#7c0c20", "#c01c30", "#f04048", "#ff8c80", "#ffd0c4"], ["#8a5200", "#d08800", "#fcbc18", "#ffe058", "#fff8b8"], ["#0c5430", "#148c48", "#2cc064", "#78e898", "#d0ffd8"]];
    cols.forEach((x, i) => {
      layer(() => {
        poly([[x, 9], [x + 11, 9], [x + 11, 49], [x, 49]], (lx) => {
          const u = lx - x;
          return u < 1.5 ? "#8cc4e4" : u < 3.5 ? "#f0fcff" : u > 9.5 ? "#78acd4" : "#c8e8f8";
        });
        box(x - 1, 6, 14, 5, WHITE);
      });
      const u = (f - i * 6 + 36) % 48;
      const h = u < 12 ? Math.sin(u / 12 * Math.PI / 2) : u < 26 ? 1 : u < 38 ? 1 - Math.pow((u - 26) / 12, 2) : 0;
      const by = 43 - h * 26 + (h === 1 ? Math.round(Math.sin(f * 1.3 + i)) * 0.6 : 0);
      layer(() => ell(x + 5.5, by, 5, 5, balls[i]));
      dot(x + 4, by - 2, W);
      for (let y = 16; y <= 40; y += 8) { dot(x + 9, y, "#4884b4"); dot(x + 10, y, "#4884b4"); }
      line(x + 2, 13, x + 2, 24, W);
    });
    layer(() => {
      box(5, 47, 43, 14, WHITE);
      box(9, 51, 35, 5, BLUE);
    });
    layer(() => {
      let px = 46, py = 55;
      for (let i = 1; i <= 20; i++) {
        const u = i / 20, v = 1 - u;
        const x = v * v * v * 46 + 3 * v * v * u * 66 + 3 * v * u * u * 48 + u * u * u * 55;
        const y = v * v * v * 55 + 3 * v * v * u * 57 + 3 * v * u * u * 28 + u * u * u * 18;
        seg(px, py, x, y, 2.3, 2.3, BLUE);
        if (i % 3 === 0) dot(x, y, "#183c80");
        px = x; py = y;
      }
    });
    layer(() => {
      seg(55, 18, 55, 14, 3.5, 3.5, WHITE);
      seg(55, 12, 61, 9, 3, 2.4, BLUE);
    });
    // 息の粒
    const b = f % 16;
    if (b < 10) {
      glint(61 - b * 0.4, 4 + (b % 3), "#98dcff");
      glint(56 - b, 5, "#48a0e8");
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
return breath_trainer_16bit;
},
function(){
const blowing_kiss_16bit = (() => {
  // 投げキッス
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
  const LIP = ["#6c0428", "#a80c38", "#e01c48", "#ff4468", "#ff8c98"];
  const SKIN = ["#b86448", "#dc8c68", "#f4b08c", "#ffcca8", "#ffe4c8"];
  const PINK = ["#a81858", "#e83478", "#ff6c9c", "#ffb0c8"];
  function heart(x, y, r) {
    layer(() => {
      const c = (lx, ly) => tone(PINK, 0.62 - (lx - x) / r * 0.25 - (ly - y) / r * 0.3);
      ell(x - r * 0.48, y - r * 0.25, r * 0.62, r * 0.6, c);
      ell(x + r * 0.48, y - r * 0.25, r * 0.62, r * 0.6, c);
      poly([[x - r * 1.08, y - r * 0.1], [x + r * 1.08, y - r * 0.1], [x, y + r]], c);
    });
    dot(x - r * 0.55, y - r * 0.4, W);
  }
  function scene(f, ph) {
    const m = f % 16, p = m < 8 ? Math.sin(m / 8 * Math.PI) : 0;
    const hw = 20 - p * 4, th = 1 + p * 0.22, cx = 28, cy = 42;
    layer(() => {
      poly([[cx - hw, cy], [cx - hw * 0.6, cy - 8 * th], [cx - hw * 0.25, cy - 11 * th], [cx, cy - 8 * th],
        [cx + hw * 0.25, cy - 11 * th], [cx + hw * 0.6, cy - 8 * th], [cx + hw, cy], [cx, cy + 1]], (lx, ly) => {
        const v = (cy - ly) / (11 * th);
        return v > 0.8 ? "#ff4468" : v > 0.3 ? "#e01c48" : "#a80c38";
      });
      ell(cx, cy + 3, hw * 0.88, 11 * th, (lx, ly) => {
        if (ly < cy) return null;
        return tone(LIP, 0.82 - (ly - cy) / (16 * th) - Math.abs(lx - cx + 3) / 60);
      });
    });
    seg(cx - hw + 3, cy, cx, cy + 1.5 + p, 0.8, 0.8, "#4c0020");
    seg(cx, cy + 1.5 + p, cx + hw - 3, cy, 0.8, 0.8, "#4c0020");
    if (p > 0.5) ell(cx, cy + 1.5, 3, 2, "#4c0020");
    seg(cx - 7, cy + 6, cx - 2, cy + 7, 1, 1, "#ffb8c0");
    dot(cx + 1, cy + 7, W);
    seg(cx - hw * 0.45, cy - 7 * th, cx - hw * 0.25, cy - 8 * th, 0.8, 0.8, "#ffb8c0");
    // 添えた指先
    const tap = p * 2;
    layer(() => {
      ell(13, 62, 10, 5.5, SKIN);
      seg(8, 61, 16 + tap, 53 - tap, 3.8, 3, SKIN);
    });
    layer(() => seg(17, 63, 27 + tap, 54 - tap, 4, 3, SKIN));
    for (const [x, y] of [[16 + tap, 52 - tap], [27 + tap, 53 - tap]]) {
      layer(() => seg(x - 1, y + 2, x + 1, y - 1, 2.2, 1.9, LIP));
      dot(x, y - 1, "#ffd0d8");
    }
    // 飛び出すハート
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16 + 8) % 48) / 48;
      const x = 36 + u * 18 + Math.sin(u * TAU * 1.5) * 4;
      const y = 36 - u * 27;
      heart(x, y, 3 + Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.6) * 5);
    }
    if (p > 0.6) { sparkle(10, 27, 2, "#ff6c9c", "#ffb0c8"); sparkle(58, 44, 2, "#ff6c9c", "#ffb0c8"); }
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
return blowing_kiss_16bit;
},
function(){
const scratch_lottery_16bit = (() => {
  // スクラッチくじ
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
  const CARD = ["#0c5868", "#148898", "#24b4b8", "#7ce4d8"];
  const SILVER = ["#6c7488", "#9ca4b8", "#c4ccdc", "#f0f4fc"];
  const GOLD = ["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"];
  function star(x, y, r, a) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const t = a - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r;
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    poly(p, GOLD);
  }
  function scene(f, ph) {
    const u = (f + 30) % 48;
    const prog = u < 28 ? u / 28 : u < 44 ? 1 : 0;
    layer(() => {
      box(6, 9, 48, 50, CARD);
      box(10, 13, 40, 6, ["#c8305c", "#f04c78", "#ff84a0", "#ffc0cc"]);
      for (let i = 0; i < 5; i++) ell(15 + i * 7.5, 15.5, 1.5, 1.5, "#fff4ac");
      box(10, 22, 40, 32, ["#c8a860", "#fff0c4", "#fffaea", "#ffffff"]);
    });
    layer(() => star(29, 38, 13, 0));
    dot(26, 33, W); dot(27, 33, W);
    // 銀の隠し面
    const edge = 22 + prog * 36;
    for (let y = 23; y <= 52; y++) {
      for (let x = 11; x <= 47; x++) {
        const cut = edge + Math.abs(((x * 2) % 10) - 5) * 1.2 - 5;
        if (u < 44 && y < cut) continue;
        dot(x, y, (x + y) % 13 < 3 ? "#f0f4fc" : (x * 7 + y * 3) % 11 === 0 ? "#6c7488" : x + y > 80 ? "#9ca4b8" : "#c4ccdc");
      }
    }
    // 削りかす
    if (u < 28) for (let i = 0; i < 6; i++) glint(14 + i * 7 + (f % 3), Math.min(56, edge + 3 + ((f * 2 + i * 5) % 7)), i % 2 ? "#6c7488" : "#9ca4b8");
    const cx = u < 28 ? 30 + Math.sin(u * 1.15) * 14 : 51;
    const cy = u < 28 ? Math.min(50, edge + 1) : u < 44 ? 51 : lerp(51, 22, (u - 44) / 4);
    layer(() => {
      ell(cx, cy, 9, 9, GOLD);
      ell(cx, cy, 6.5, 6.5, ["#c88610", "#f4b41e", "#ffd954"]);
      star(cx, cy, 4, 0);
      dot(cx - 4, cy - 5, W); dot(cx - 5, cy - 4, W);
    });
    if (prog === 1) {
      const cols = ["#ff4468", "#ffd954", "#48a0e8", "#2cc064", "#c470f0"];
      const k = u - 28;
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4, r = 6 + k * 0.85 + (i % 4) * 1.6;
        const x = 29 + Math.cos(a) * r * 1.3, y = 36 + Math.sin(a) * r + k * k * 0.02;
        glint(x, y, cols[i % 5]); glint(x + 1, y, cols[i % 5]);
        if (i % 2) glint(x, y + 1, cols[i % 5]);
      }
      sparkle(17 + (k % 8 < 4 ? 0 : 24), k % 8 < 4 ? 28 : 46, 1 + (k % 4), "#ffd954", "#fff4ac");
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
return scratch_lottery_16bit;
},
function(){
const vacuum_sealer_16bit = (() => {
  // 真空パック機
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
  const WHITE = ["#8c9ab8", "#c8d2e4", "#eaf0fa", "#ffffff"];
  const BAG = ["#88b8d8", "#b4dcf0", "#d8f0fc", "#ffffff"];
  function scene(f, ph) {
    const u = (f + 30) % 48;
    const v = u < 6 ? 0 : u < 26 ? (u - 6) / 20 : u < 42 ? 1 : 1 - (u - 42) / 6;
    const jit = u >= 6 && u < 26 ? f % 2 : 0;
    const hw = lerp(25, 21, v), bot = lerp(61, 59, v);
    layer(() => {
      poly([[34 - 23, 24], [34 + 23, 24], [34 + hw, 40], [34 + hw - 1 + jit, bot], [34 - hw + 1 - jit, bot], [34 - hw, 40]], (lx, ly) => {
        const d = lx - 34;
        return d < -hw + 4 ? "#f0fcff" : d > hw - 4 ? "#88b8d8" : "#c4e4f4";
      });
    });
    // 中の野菜
    const pull = v * 1.5;
    layer(() => {
      seg(22 + pull, 47, 22 + pull, 54, 3, 2.6, ["#5c9428", "#88c040", "#b4e068"]);
      for (const [x, y, r] of [[17, 43, 5], [23, 39, 6], [28, 44, 5]]) ell(x + pull, y, r, r, ["#0c4c24", "#147030", "#28983c", "#58c448", "#a0e870"]);
    });
    layer(() => {
      seg(35, 36, 34 - pull, 55, 4.6, 1.2, ["#a83c04", "#e06008", "#ff8c1c", "#ffc058"]);
      seg(35, 34, 31, 30, 1.5, 1, ["#147030", "#58c448"]);
      seg(35, 34, 38, 30, 1.5, 1, ["#147030", "#58c448"]);
      for (let i = 0; i < 3; i++) { dot(34 + i % 2, 40 + i * 5, "#a83c04"); dot(35 + i % 2, 40 + i * 5, "#a83c04"); }
    });
    for (const [x, y] of [[47, 39], [46, 51]]) {
      layer(() => ell(x - pull, y, 7, 6.5, ["#7c0c20", "#c01c30", "#f04048", "#ff8c80", "#ffd0c4"]));
      seg(x - pull, y - 6, x + 2 - pull, y - 4, 1.2, 0.8, "#28983c");
      dot(x - 3 - pull, y - 2, W);
    }
    // 袋のしわと光
    line(34 - hw + 2, 42, 34 - hw + 3, bot - 4, W);
    if (v > 0.5) {
      for (const [a, b, c, d] of [[14, 33, 19, 37], [54, 33, 49, 36], [13, 55, 18, 52], [55, 57, 50, 54], [30, 57, 32, 53], [40, 45, 42, 41]]) {
        line(a, b, c, d, W); line(a + 1, b, c + 1, d, "#88b8d8");
      }
    }
    if (jit) for (let i = 0; i < 3; i++) glint(28 + i * 6, 31 - (f % 4), "#48a0e8");
    layer(() => {
      box(5, 7, 58, 13, WHITE);
      box(4, 19, 60, 9, WHITE);
      box(10, 10, 26, 6, ["#1c2030", "#384058", "#58627c", "#8894b0"]);
      seg(9, 26, 59, 26, 0.8, 0.8, "#384058");
    });
    const on = u >= 6 && u < 42 && (u >= 26 || f % 6 < 3);
    layer(() => ell(44, 13, 2.6, 2.6, on ? "#ff2c3c" : "#8c2434"));
    if (on) { glint(43, 12, "#ffd0c4"); sparkle(44, 13, 1, "#ff8c80"); }
    layer(() => ell(54, 13, 4, 3, ["#183c80", "#2864bc", "#48a0e8", "#98dcff"]));
    for (let i = 0; i < 5; i++) dot(13 + i * 5, 12, i / 5 < v ? "#58f088" : "#58627c");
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
return vacuum_sealer_16bit;
},
function(){
const office_chair_16bit = (() => {
  // キャスター付き事務椅子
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
  const MESH = ["#14161e", "#242834", "#3a4050", "#596278"];
  const GRAY = ["#484e60", "#6c7488", "#949cb0", "#c0c8d8", "#e4eaf4"];
  function scene(f, ph) {
    const a = ph + 0.45, lift = Math.round(Math.sin(ph) * 3);
    const feet = [];
    for (let i = 0; i < 5; i++) {
      const t = a + i * TAU / 5;
      feet.push([34 + Math.sin(t) * 20, 54 + Math.cos(t) * 5.5]);
    }
    feet.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of feet) {
      layer(() => seg(34, 52, x, y, 2.6, 1.8, GRAY));
      layer(() => ell(x, y + 4, 3.4, 3.4, MESH));
      dot(x, y + 4, "#949cb0");
    }
    layer(() => {
      seg(34, 40 + lift, 34, 52, 2.4, 2.4, GRAY);
      seg(34, 48, 34, 53, 3.8, 3.8, MESH);
    });
    const c = Math.cos(a), s = Math.sin(a);
    const back = () => {
      const x = 34 + s * 13, hw = 6 + Math.abs(c) * 10, y = 7 + lift + Math.round((1 - c) * 1.5);
      layer(() => seg(34 + s * 8, 39 + lift, x, y + 20, 2.4, 2.4, MESH));
      layer(() => {
        box(Math.round(x - hw), y, Math.round(hw * 2) + 1, 24, MESH);
        for (let py = y + 3; py < y + 20; py++) {
          for (let px = Math.round(x - hw) + 3; px < x + hw - 2; px++) {
            dot(px, py, (px + py) % 3 === 0 || (px - py + 99) % 3 === 0 ? "#596278" : "#181c26");
          }
        }
        seg(x - hw + 3, y + 15, x + hw - 3, y + 15, 1.2, 1.2, "#596278");
      });
    };
    const arm = side => {
      const t = a + side * Math.PI / 2;
      const x = 34 + Math.sin(t) * 19, z = Math.cos(t) * 4;
      layer(() => {
        seg(34 + Math.sin(t) * 14, 41 + lift + z, x, 33 + lift + z, 1.6, 1.6, GRAY);
        seg(x - c * side * 1 - 3, 32 + lift + z, x + 3, 32 + lift + z, 2.4, 2.4, MESH);
      });
    };
    const arms = [-1, 1].sort((p, q) => Math.cos(a + p * Math.PI / 2) - Math.cos(a + q * Math.PI / 2));
    if (c > -0.2) back();
    arm(arms[0]);
    layer(() => {
      ell(34, 40 + lift, 18, 6.5, MESH);
      ell(34, 37.5 + lift, 18, 6, GRAY);
      ell(34 - s * 2, 37 + lift, 12, 3.5, ["#6c7488", "#949cb0", "#c0c8d8"]);
    });
    arm(arms[1]);
    if (c <= -0.2) back();
    if (f % 12 < 6) { glint(10, 30 + lift, "#98dcff"); glint(9, 32 + lift, "#98dcff"); glint(58, 24 - lift, "#98dcff"); glint(59, 26 - lift, "#98dcff"); }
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
return office_chair_16bit;
}
]);
