window.pixelBatch("4511-16bit",[
function(){
const zaisu_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const NAVY = R("141a44 1f2a62 2e3e86 4458ac 6478cc 90a4e8");
  const MAT = R("5c6e24 86963a aab450 ccd270 e6e89a");
  const HERI = R("3a2a1c 5e4428 86643a ac8a54");
  function scene(f, t, ph) {
    fit(0.95);
    // 畳の台
    layer(() => {
      poly([[6, 50], [42, 66], [42, 70], [6, 54]], HERI.slice(1, 3));
      poly([[42, 66], [68, 49], [68, 53], [42, 70]], HERI.slice(0, 2));
      poly([[6, 50], [33, 36], [68, 49], [42, 66]], MAT.slice(1));
      for (let k = 1; k < 9; k++) {
        seg(6 + k * 3, 50 - k * 1.55, 42 + k * 2.9, 66 - k * 1.9, 0.5, 0.5, MAT[1]);
      }
      seg(7, 50, 42, 65, 1.3, 1.3, HERI[2]);
      seg(33, 37, 67, 49, 1.3, 1.3, HERI[2]);
    });
    // 背もたれ(かたんと倒れて起きる)
    const c = (f + 8) % 48;
    let r = 0;
    if (c >= 16 && c < 22) r = (c - 16) / 6;
    else if (c >= 22 && c < 34) r = 1;
    else if (c >= 34 && c < 42) r = 1 - (c - 34) / 8;
    if (c === 22 || c === 23) r = 0.9;
    const bx = 11 * r, by = 16 * r;
    layer(() => {
      poly([[29, 41], [53, 49], [59 + bx, 18 + by], [56 + bx, 12 + by], [39 + bx, 7 + by], [34 + bx, 10 + by]], NAVY.slice(1));
      seg(36 + bx * 0.9, 14 + by * 0.9, 55 + bx * 0.9, 20 + by * 0.9, 0.7, 0.7, NAVY[5]);
      seg(34 + bx * 0.6, 23 + by * 0.6, 54 + bx * 0.6, 30 + by * 0.6, 0.6, 0.6, NAVY[0]);
      seg(32 + bx * 0.3, 32 + by * 0.3, 53 + bx * 0.3, 39 + by * 0.3, 0.6, 0.6, NAVY[0]);
    });
    // 座面
    layer(() => {
      poly([[14, 46], [39, 57], [39, 62], [15, 52]], NAVY.slice(1, 3));
      poly([[39, 57], [57, 46], [57, 51], [39, 62]], NAVY.slice(0, 2));
      poly([[14, 46], [30, 36], [57, 46], [39, 57]], NAVY.slice(2));
      seg(18, 46, 38, 55, 0.5, 0.5, NAVY[5]);
      seg(38, 55, 53, 46, 0.5, 0.5, NAVY[2]);
      for (const [x, y] of [[29, 44], [40, 48], [34, 50]]) { ell(x, y, 1.3, 1, NAVY[0]); px(x, y - 2, NAVY[5]); }
    });
    ell(54, 46, 3, 3, R("4a4e62 767c92 aab0c4 dce0ee"));
    // かたんの効果線
    if (c >= 22 && c < 28) {
      for (let k = 0; k < 4; k++) {
        fx(64 + (c - 22) / 2 + k, 34 - k, "#ffb02a");
        fx(65 + (c - 22) / 2 + k / 2, 40, "#ffb02a");
      }
    }
    if (c < 12) spark(14, 24, c % 6 < 3 ? 2 : 1, "#ffe27a");
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return zaisu_16bit;
},
function(){
const thai_tea_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const TEA = R("a43c08 cc5610 ee741a ff932c ffb254 ffd08a");
  const MILK = R("f0d4b0 fbead0 fff8ea ffffff");
  const STRAW = R("147a4a 22a866 48d488 a0f4c4");
  function scene(f, t, ph) {
    fit(0.92);
    const half = y => 17 - (y - 14) * 0.1;
    // 受け皿
    ell(36, 63, 21, 4.5, R("5a3a26 86592e b48040 dcab5c f6d288"));
    // ストロー
    layer(() => {
      seg(42, 34, 49, 6, 2.2, 2.2, STRAW);
      seg(49, 6, 57, 5, 2.2, 2.2, STRAW);
    });
    // グラス
    layer(() => {
      shape(18, 13, 54, 64, (x, y) => {
        const h = half(y), u = (x - 36) / h;
        const bot = 60 + 4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (Math.abs(u) > 1 || y > bot || y < 14) return null;
        if (y < 17) return "#cfeaf8";
        if (y > bot - 3) return Math.abs(u) > 0.6 ? "#8ab8d8" : "#c4e4f4";
        if (Math.abs(x - 36) > h - 1.6) return u < 0 ? "#e8f8ff" : "#9cc4e0";
        const milkEdge = 26 + sin(u * 4 + ph * 2) * 4 + sin(u * 9 - ph) * 2;
        const drip = 26 + 14 * Math.max(0, sin(u * 7 + 1.3)) ** 6 + 3 * sin(ph * 2 + u * 3);
        if (y < Math.max(milkEdge, drip)) return pick(MILK, 0.95 - Math.abs(u + 0.35) * 0.6);
        if (y < Math.max(milkEdge, drip) + 2.5) return TEA[5];
        return pick(TEA, 0.95 - Math.abs(u + 0.35) * 0.65 - (y - 30) / 120);
      });
    });
    // 白い渦
    for (let k = 0; k < 40; k++) {
      const q = k / 40, a = q * TAU * 2.2 + ph * 2, rad = 12 * (1 - q * 0.75);
      const x = 36 + cos(a) * rad, y = 38 + q * 8 + sin(a) * rad * 0.34;
      if (k % 9 < 7) ell(x, y, 1.6 - q, 1.4 - q * 0.7, q < 0.5 ? MILK[1] : "#ffdcae");
    }
    // 氷
    const ice = [[28, 22, 0], [42, 24, 2], [31, 50, 4], [43, 45, 1]];
    for (const [x, y, p] of ice) {
      const yy = y + round(sin(ph * 2 + p) * 1.6);
      layer(() => {
        xf(sin(ph + p) * 0.25 + p * 0.2, x, yy);
        box(x - 4, yy - 4, 9, 9, y < 30 ? R("b8d8ee d8eefa f0faff ffffff") : R("e08a34 f8a84c ffc878 ffe4b4"), 2);
      });
      xf();
      px(x - 2, yy - 2, "#ffffff");
    }
    // 上の泡立ちミルク
    layer(() => {
      ell(36, 14, 17, 4.5, MILK);
      for (let k = 0; k < 22; k++) {
        const q = k / 22, a = q * TAU * 2 + ph * 2;
        px(36 + cos(a) * 13 * (1 - q * 0.8), 14 + sin(a) * 3 * (1 - q * 0.8), "#f0a250");
      }
    });
    layer(() => { seg(44, 14, 49, 6, 2, 2, STRAW); });
    // ガラスの反射と水滴
    for (let y = 21; y < 54; y++) if (y % 17 > 2) { fx(23 + round((y - 14) * 0.09), y, "#ffffff"); if (y < 40) fx(24 + round((y - 14) * 0.09), y, "#fff0d8"); }
    for (let i = 0; i < 3; i++) {
      const q = (t + i / 3) % 1;
      const x = [47, 27, 50][i], y = round(28 + i * 7 + q * 14);
      fx(x, y - 1, "#ffffff"); fx(x, y, "#c8ecff"); fx(x + 1, y, "#8accf0");
    }
    if (f % 24 < 8) spark(14, 20, f % 8 < 4 ? 2 : 1, "#ffc060");
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return thai_tea_16bit;
},
function(){
const tsunami_tower_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const STEEL = R("2a5688 4480b4 70aed8 aad6f0 e4f6ff");
  const DECK = R("5a6a8a 8c9ab8 c2cce0 eef2fa");
  const RED = R("8a1020 c41c2c f03c3c ff7a66 ffc0a8");
  function scene(f, t, ph) {
    fit(0.88, 0, 1);
    // 地面
    layer(() => { box(7, 63, 56, 5, R("56545e 77747e 9c98a0 c0bcc0"), 1); });
    // 後ろの脚と筋交い
    for (const x of [23, 41]) seg(x, 28, x, 60, 1, 1, STEEL[1]);
    for (let y = 30; y < 58; y += 13) {
      seg(16, y, 48, y + 12, 0.6, 0.6, STEEL[2]);
      seg(48, y, 16, y + 12, 0.6, 0.6, STEEL[2]);
    }
    for (const [a, b] of [[17, 13], [47, 51]]) layer(() => { seg(a, 28, b, 63, 2, 2.3, STEEL.slice(1)); });
    for (const y of [42, 55]) layer(() => { box(14, y, 37, 3, STEEL.slice(1), 0); });
    // 外階段
    layer(() => {
      for (let i = 0; i < 12; i++) box(47 + i * 1.7, 29 + i * 3, 6, 3, DECK, 0);
    });
    layer(() => { seg(52, 22, 70, 55, 0.8, 0.8, RED[2]); });
    for (const [x, y] of [[53, 24], [61, 39], [69, 54]]) seg(x, y, x, y + 7, 0.6, 0.6, RED[1]);
    // 避難台
    layer(() => { box(9, 26, 47, 6, DECK, 1); });
    for (let x = 12; x < 54; x += 6) px(x, 29, RED[2]);
    // 手すり
    layer(() => {
      box(9, 17, 47, 2, STEEL.slice(2), 0);
      for (let x = 10; x < 56; x += 5) box(x, 18, 2, 8, STEEL.slice(1, 4), 0);
    });
    // 避難者の目印
    for (const [x, c] of [[19, "#ff9c32"], [27, "#48c870"]]) {
      layer(() => {
        ell(x, 19, 3, 3, R("c07850 f0b080 ffd8b0"));
        box(x - 3, 22, 7, 4, c, 1);
      });
      px(x - 1, 19, K); px(x + 1, 19, K);
    }
    // 回転灯
    const on = f % 12 < 6;
    layer(() => {
      box(37, 15, 11, 3, DECK, 0);
      ell(42, 13, 5, 6, on ? RED.slice(1) : RED.slice(0, 3));
      box(36, 15, 13, 3, DECK, 0);
    });
    const beam = Math.floor(f / 3) % 4;
    px(39 + beam * 2, 11, "#ffffff"); px(39 + beam * 2, 12, "#ffe0d0");
    if (on) {
      for (const [dx, dy] of [[-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0]]) {
        for (let k = 8; k < 12; k++) fx(round(42 + dx * k), round(13 + dy * k), k < 10 ? "#ffdc60" : "#ff5a40");
      }
    }
    // 旗
    layer(() => { seg(13, 2, 13, 25, 0.8, 0.8, DECK[2]); });
    layer(() => {
      shape(14, 0, 31, 16, (x, y) => {
        const u = x - 14, w = round(sin(u / 3 - ph * 3) * 1.6 * Math.min(1, u / 6));
        if (u > 15 || y < 3 + w || y > 13 + w) return null;
        const red = (u < 8) === (y < 8 + w);
        return red ? (sin(u / 3 - ph * 3) > 0 ? RED[2] : RED[1]) : (sin(u / 3 - ph * 3) > 0 ? "#ffffff" : "#ccd6ea");
      });
    });
    // 波
    for (let x = 4; x < 68; x++) {
      const y = round(66 + sin(x / 4 - ph * 2) * 1.4);
      if (x < 15 || x > 56) { fx(x, y, "#ffffff"); fx(x, y + 1, "#48b4ec"); fx(x, y + 2, "#2478c8"); }
    }
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return tsunami_tower_16bit;
},
function(){
const flower_bouquet_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const PINK = R("a82860 d84a80 ff74a4 ffa4c4 ffd4e4");
  const WHITE = R("b4b4d4 dcdcf0 f6f6ff ffffff");
  const YEL = R("c4820a eeaa14 ffd02c ffe868 fff8b4");
  const LEAF = R("175a30 24803c 38a84a 64cc5c a8ec7c");
  const PAPER = R("c4a888 e0c8a8 f4e4c8 fff6e4");
  const RIB = R("8a0c24 bc1830 e83044 ff6a6c ffb0a8");
  function flower(x, y, r, col, core, open, a0) {
    const s = r * (0.72 + 0.28 * open);
    layer(() => {
      for (let k = 0; k < 5; k++) {
        const a = a0 + k * TAU / 5;
        ell(x + cos(a) * s * 0.6, y + sin(a) * s * 0.6, s * 0.55, s * 0.55, col);
      }
      ell(x, y, s * 0.36, s * 0.36, core);
    });
    px(x - 1, y - 1, "#ffffff");
  }
  function leaf(x, y, a, l) {
    layer(() => {
      const X = x + cos(a) * l, Y = y + sin(a) * l;
      const mx = (x + X) / 2, my = (y + Y) / 2, nx = -sin(a) * l * 0.28, ny = cos(a) * l * 0.28;
      poly([[x, y], [mx + nx, my + ny], [X, Y], [mx - nx, my - ny]], LEAF.slice(1));
      seg(x, y, X, Y, 0.4, 0.4, LEAF[0]);
    });
  }
  function scene(f, t, ph) {
    fit(0.92);
    for (const [x, y, a, l] of [[20, 30, PI + 0.2, 15], [52, 30, -0.2, 15], [22, 20, PI + 0.9, 14], [50, 20, -0.9, 14], [36, 18, -PI / 2, 13], [20, 38, PI - 0.35, 13], [52, 38, 0.35, 13]]) leaf(x, y, a + sin(ph * 2 + x) * 0.05, l);
    const op = i => Math.max(0, Math.min(1, 0.5 + sin(ph - i * TAU / 7) * 1.2));
    flower(26, 19, 9, WHITE, YEL.slice(1, 4), op(0), 0.3);
    flower(46, 19, 9.5, PINK, YEL, op(1), 1);
    flower(18, 30, 8.5, YEL, R("a85a10 d88418 f4aa30"), op(2), 0);
    flower(54, 30, 8.5, WHITE, YEL.slice(1, 4), op(3), 0.7);
    flower(36, 14, 8, YEL, R("a85a10 d88418 f4aa30"), op(4), -PI / 2);
    flower(29, 32, 10, PINK, YEL, op(5), 0.5);
    flower(45, 32, 9.5, YEL, R("a85a10 d88418 f4aa30"), op(6), 1.2);
    flower(37, 25, 8, WHITE, PINK.slice(1, 4), op(2), 0);
    // 薄紙
    layer(() => {
      poly([[13, 35], [22, 40], [30, 36], [37, 43], [36, 66], [30, 63]], PAPER.slice(1));
    });
    layer(() => {
      poly([[59, 35], [50, 40], [44, 36], [34, 43], [34, 64], [43, 66]], PAPER);
    });
    layer(() => {
      poly([[20, 40], [36, 46], [52, 40], [42, 60], [31, 60]], PAPER.slice(1));
      seg(27, 45, 33, 57, 0.5, 0.5, PAPER[0]);
      seg(46, 45, 40, 56, 0.5, 0.5, PAPER[0]);
    });
    // リボン
    const w = sin(ph * 2);
    layer(() => {
      path([[36, 55], [29 + w, 61], [27 + w * 1.6, 67]], 1.7, RIB.slice(1));
      path([[36, 55], [44 - w, 60], [47 - w * 1.6, 66]], 1.7, RIB.slice(1));
    });
    layer(() => {
      ell(29, 52, 7, 4.5, RIB);
      ell(43, 52, 7, 4.5, RIB);
      ell(29, 52, 3, 1.6, RIB[1]);
      ell(43, 52, 3, 1.6, RIB[1]);
    });
    layer(() => { box(32, 50, 8, 8, RIB.slice(1), 3); });
    // 舞う花びら
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      const x = round([9, 62, 12, 60, 66][i] + sin(q * TAU * 2 + i) * 3), y = round(6 + q * 55);
      const c = [PINK[2], PINK[3], YEL[3], "#ffffff", PINK[2]][i];
      fx(x, y, c); fx(x + 1, y, c); fx(x, y + 1, c); fx(x + 1, y + 1, PINK[1]);
      fx(x + (sin(q * 20) > 0 ? 2 : -1), y + 1, c);
    }
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return flower_bouquet_16bit;
},
function(){
const numbering_stamp_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const SIL = R("4c546c 737c96 a0a9c0 ccd4e4 eef2fa ffffff");
  const BLK = R("17131f 2a2638 47425c 6e688a a8a2c4");
  const PAPER = R("cfc4a4 e8dfc4 faf4e0 fffdf2");
  function scene(f, t, ph) {
    fit(0.89);
    const c = (f + 40) % 48;
    let d = 0;
    if (c < 6) d = c * 2;
    else if (c < 16) d = 12;
    else if (c < 22) d = 12 - (c - 16) * 2;
    const step = Math.floor(((f + 40) % 48 >= 8 ? f + 40 : f - 8) / 8) % 6;
    const turn = c >= 8 && c < 14 ? (c - 8) : 0;
    // 紙と印影
    layer(() => {
      poly([[7, 58], [20, 52], [66, 56], [55, 68], [8, 66]], PAPER.slice(1));
    });
    if (c >= 6) {
      for (const [x, y] of [[44, 60], [50, 60], [56, 60]]) {
        box(x, y - 2, 5, 7, "#d42038", 1);
        box(x + 1, y, 3, 3, PAPER[2], 0);
        px(x + 1 + ((x / 2) & 2), y + 1, "#d42038");
      }
    }
    const y = d - 4;
    // 握り
    layer(() => {
      ell(29, 12 + y, 11, 8, BLK);
      cyl(25, 17 + y, 9, 9, BLK);
      box(22, 24 + y, 15, 4, SIL, 1);
    });
    ell(25, 8 + y, 3, 1.6, "#cbc6e4");
    // 金属枠
    layer(() => {
      cyl(27, 27 + y, 5, 8, SIL);
      box(12, 31 + y, 36, 6, SIL, 2);
      box(12, 35 + y, 5, 20, SIL, 1);
      box(43, 35 + y, 5, 20, SIL, 1);
    });
    // 数字輪
    layer(() => {
      cyl(17, 39 + y, 26, 13, SIL.slice(0, 5), true);
    });
    for (let w = 0; w < 4; w++) {
      const x = 18 + w * 6;
      box(x, 39 + y, 1, 13, SIL[0], 0);
      const off = (step * 3 + w * 2 + (w === 3 ? turn : 0)) % 6;
      for (let k = -1; k < 3; k++) {
        const yy = 40 + y + k * 6 + off;
        if (yy >= 40 + y && yy <= 49 + y) {
          box(x + 2, yy, 3, 2, BLK[1], 0);
          px(x + 2 + (k + w & 1) * 2, yy + 1, SIL[4]);
        }
      }
    }
    for (const x of [14, 45]) { ell(x, 45 + y, 2.6, 2.6, BLK.slice(1)); px(x - 1, 44 + y, "#ffffff"); }
    // 印字ゴム
    layer(() => { box(17, 54 + y, 26, 4, R("6a0c1c a8182c d8344a"), 0); });
    seg(14, 33 + y, 40, 33 + y, 0.5, 0.5, "#ffffff");
    // 回転の矢印
    if (turn > 0 || (c >= 14 && c < 20)) {
      for (let k = 0; k < 9; k++) {
        const a = -1 + k * 0.25;
        fx(round(50 + cos(a) * 8), round(45 + y + sin(a) * 8), "#ff9a20");
      }
      fx(53, 52 + y, "#ff9a20"); fx(55, 53 + y, "#ff9a20"); fx(56, 50 + y, "#ff9a20");
    }
    if (c >= 6 && c < 12) {
      for (const [x, dx] of [[11, -1], [49, 1]]) {
        for (let k = 0; k < 4; k++) fx(x + dx * (k + (c - 6)), 56 - k, "#ffc030");
      }
    }
    if (c >= 22 && c < 36) spark(56, 20, c % 6 < 3 ? 3 : 2, "#ffe890");
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return numbering_stamp_16bit;
},
function(){
const desert_bazaar_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const SKY = R("f8c878 fcd894 ffe8b4");
  const WALL = R("7a4428 a4603a c88450 e2a868 f4ca88");
  const SPICE = [R("8a1a10 c4321a ee5428 ff8a48"), R("a86a04 d89808 ffc418 ffe468"), R("4a2a14 74441e a0662c c89048"), R("3a5a1c 5a8428 86b43c b8dc64")];
  function awning(x, y, w, a, b, ph, p) {
    layer(() => {
      shape(x, y - 2, x + w - 1, y + 10, (lx, ly) => {
        const u = lx - x, sag = round(sin(u / 4 - ph * 2 + p) * 1.2 * (u / w));
        const top = y + sag, i = Math.floor(u / 4);
        const bot = top + 6 + (u % 4 > 0.5 && u % 4 < 2.5 ? 2 : 0);
        if (ly < top || ly > bot) return null;
        const col = i % 2 ? b : a;
        return ly < top + 1.5 ? col[2] : ly > top + 4.5 ? col[0] : col[1];
      });
    });
  }
  function lamp(x, y, f, p, ph) {
    const s = round(sin(ph * 2 + p)), on = (Math.floor(f / 4) + p) % 3;
    seg(x, y - 7, x + s, y, 0.4, 0.4, K);
    layer(() => {
      box(x + s - 2, y, 5, 2, R("6a4410 b07c1c eab83c"), 0);
      ell(x + s, y + 5, 3.6, 4, on ? R("e07010 ffa820 ffd848 fff8b0") : R("b04c10 d87018 f89c2c ffc860"));
      box(x + s - 1, y + 9, 3, 2, "#8a5a18", 0);
    });
    px(x + s - 1, y + 3, "#ffffff");
    if (on) for (const [dx, dy] of [[-5, 5], [5, 5], [-4, 1], [4, 9]]) fx(x + s + dx, y + dy, "#fff2a0");
  }
  function scene(f, t, ph) {
    fit(0.96);
    // 空と遠景
    layer(() => {
      shape(8, 5, 64, 66, (x, y) => {
        const dx = (x - 36) / 28;
        if (y < 30 && dx * dx + ((y - 30) / 25) ** 2 > 1) return null;
        return SKY[y < 18 ? 0 : y < 27 ? 1 : 2];
      });
    });
    ell(43, 15, 4, 4, "#fff8d8");
    layer(() => {
      box(27, 27, 19, 24, WALL.slice(2), 1);
      ell(36, 27, 7, 6, R("2a7a8a 3ca8b0 78d8d4"));
      seg(36, 17, 36, 21, 0.5, 0.5, "#ffd850");
      box(34, 38, 5, 11, "#5a2c20", 2);
      box(29, 32, 3, 4, "#5a2c20", 1);
      box(41, 32, 3, 4, "#5a2c20", 1);
    });
    // 路面
    layer(() => {
      poly([[27, 48], [45, 48], [64, 66], [8, 66]], R("a86a40 c48a58 dcaa74"));
      for (let i = 0; i < 26; i++) box(14 + (i * 13) % 43, 52 + (i * 7) % 14, 3, 1, i % 2 ? "#a86a40" : "#ecc48c", 0);
    });
    // 左右の日干し壁
    layer(() => {
      poly([[4, 13], [20, 17], [23, 54], [4, 66]], WALL);
      box(8, 25, 6, 9, "#4a2420", 2);
      box(7, 34, 8, 2, WALL[4], 0);
    });
    layer(() => {
      poly([[67, 11], [52, 16], [49, 54], [67, 66]], WALL.slice(0, 4));
      box(57, 24, 6, 9, "#3c1c1c", 2);
      box(56, 33, 8, 2, WALL[3], 0);
    });
    for (let i = 0; i < 12; i++) {
      box(5 + (i * 7) % 11, 17 + (i * 11) % 40, 4, 1, WALL[1], 0);
      box(54 + (i * 5) % 10, 17 + (i * 13) % 40, 4, 1, WALL[0], 0);
    }
    // 日除け
    awning(5, 36, 22, R("8a1428 cc2840 f45c64"), R("c89c60 f4d898 fff4d0"), ph, 0);
    awning(45, 34, 22, R("14547a 1c86b4 44bce0"), R("c89c60 f4d898 fff4d0"), ph, 2);
    awning(20, 17, 33, R("6a2a7a 9c44ac cc74d8"), R("c4640c f49018 ffc04c"), ph, 4);
    // 香辛料の山
    const sacks = [[12, 59, 0], [23, 61, 1], [50, 61, 3], [61, 59, 2]];
    for (const [x, y, k] of sacks) {
      layer(() => {
        poly([[x - 6, y], [x, y - 10], [x + 6, y]], SPICE[k]);
        ell(x, y, 6.5, 2.4, SPICE[k].slice(1));
      });
      layer(() => {
        poly([[x - 7, y], [x + 7, y], [x + 5, y + 7], [x - 5, y + 7]], R("7a5430 a47c48 ccaa70"));
        seg(x - 5, y + 3, x + 5, y + 3, 0.5, 0.5, "#7a5430");
      });
      px(x - 1, y - 6, "#fff0c0");
    }
    lamp(26, 30, f, 0, ph);
    lamp(47, 28, f, 1, ph);
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      fx(round(20 + q * 30 + i * 3), round(46 + sin(q * TAU + i) * 5), "#fff0b8");
    }
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return desert_bazaar_16bit;
},
function(){
const sumo_dohyo_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const CLAY = R("7a4420 a46430 c4863c dca85c f0cc88");
  const STRAW = R("8a5c14 bc8c24 e4ba44 fcdc74 fff0ac");
  const ROOF = R("1c3a34 2a5a4a 3e8064 62a884 94cca4");
  const WOOD = R("6a3418 98542a c47c40 e8a860");
  function scene(f, t, ph) {
    fit(0.91);
    // 土台
    layer(() => {
      poly([[11, 48], [61, 48], [68, 64], [4, 64]], CLAY.slice(2));
      box(4, 62, 65, 6, CLAY.slice(0, 3), 1);
      for (let i = 0; i < 40; i++) px(10 + (i * 17) % 52, 50 + (i * 7) % 11, i % 2 ? CLAY[2] : CLAY[4]);
    });
    // 俵の円
    layer(() => {
      shape(12, 45, 60, 64, (x, y) => {
        const dx = (x - 36) / 23, dy = (y - 54.5) / 8, d = Math.hypot(dx, dy);
        if (d > 1.04 || d < 0.76) return null;
        const a = Math.atan2(dy, dx) * 14 / PI;
        const m = a - Math.floor(a);
        if (m < 0.14) return STRAW[0];
        return d > 0.94 ? STRAW[1] : d > 0.84 ? STRAW[3] : STRAW[4];
      });
    });
    for (const x of [30, 41]) box(x, 53, 2, 5, "#ffffff", 0);
    // 吊り紐
    for (const x of [19, 53]) seg(x, 3, x, 10, 0.5, 0.5, "#8890a8");
    // 吊り屋根
    layer(() => {
      poly([[8, 22], [24, 8], [48, 8], [64, 22]], ROOF);
      for (let x = 14; x < 62; x += 6) seg(x, 21, 36 + (x - 36) * 0.5, 10, 0.4, 0.4, ROOF[1]);
    });
    layer(() => {
      box(21, 5, 31, 4, WOOD, 1);
      for (const x of [22, 50]) { seg(x, 6, x < 36 ? 16 : 56, 2, 1.2, 1.2, STRAW.slice(2)); }
      for (const x of [29, 36, 43]) cyl(x - 2, 2, 5, 3, WOOD.slice(1), true);
    });
    layer(() => {
      box(8, 21, 57, 4, WOOD, 0);
      box(11, 25, 51, 6, R("4a1870 6c28a0 9048c8 b474e4"), 0);
      for (let x = 17; x < 60; x += 9) { ell(x, 27.5, 2, 2, "#ffffff"); px(x, 27, "#9048c8"); px(x, 28, "#9048c8"); }
    });
    // 四色の房
    const COL = [R("0e6434 18a050 50d878"), R("9a1020 e02434 ff6a60"), R("a8aec4 e4e8f4 ffffff"), R("141018 2c2838 5a546c")];
    for (let i = 0; i < 4; i++) {
      const x = [11, 22, 50, 61][i], len = i === 1 || i === 2 ? 30 : 35;
      const s = sin(ph * 2 + i * 1.3) * 2.2;
      layer(() => {
        seg(x, 24, x + s * 0.5, len, 0.8, 0.8, COL[i][1]);
        ell(x + s * 0.5, len + 2, 3, 3, COL[i]);
        poly([[x + s * 0.5 - 2, len + 3], [x + s * 0.5 + 2, len + 3], [x + s + 4, len + 13], [x + s - 4, len + 13]], COL[i]);
      });
      for (let k = -2; k <= 2; k += 2) seg(x + s * 0.5 + k * 0.4, len + 6, x + s + k, len + 13, 0.3, 0.3, COL[i][0]);
      box(x + s * 0.5 - 2, len + 3, 5, 1, "#ffd040", 0);
    }
    // 舞う塩
    for (let i = 0; i < 34; i++) {
      const q = (t * 2 + i * 0.029) % 1;
      const x = round(36 + (i - 17) * (0.5 + q * 0.75) + sin(i * 5) * 3);
      const y = round(50 - sin(q * PI) * (10 + (i * 7) % 11) + q * 7);
      fx(x, y, "#ffffff");
      if (i % 3 === 0) { fx(x + 1, y, "#ffffff"); fx(x, y + 1, "#c8d0e8"); }
    }
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sumo_dohyo_16bit;
},
function(){
const rainbow_bridge_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const BANDS = [["#d8283c", "#ff4a54", "#ff9a94"], ["#e06c10", "#ff9424", "#ffc470"], ["#dca808", "#ffd61c", "#fff27c"], ["#1e9a48", "#38cc58", "#90f08c"], ["#1488c8", "#28b8f0", "#88e4ff"], ["#2c48b8", "#4470e8", "#8cacff"], ["#6c30a8", "#9a4cd8", "#c890f4"]];
  const CLOUD = R("9cb0dc c4d4f4 e4eeff ffffff");
  function scene(f, t, ph) {
    fit(0.89);
    const bob = round(sin(ph));
    layer(() => {
      shape(5, 12, 67, 54, (x, y) => {
        const dx = x - 36, dy = (y - 52) * 1.05, d = Math.hypot(dx, dy);
        if (y > 53 || d > 33 || d <= 12) return null;
        const i = Math.floor((33 - d) / 3);
        if (i > 6) return null;
        const a = Math.atan2(dy, dx) / PI;
        const m = (((a * 9 - f / 8 + i * 0.12) % 3) + 3) % 3;
        const e = (33 - d) - i * 3;
        return BANDS[i][m < 0.6 ? 2 : e > 2.1 ? 0 : 1];
      });
    });
    for (const [cx, s] of [[15, 1], [57, -1]]) {
      const y = 53 + bob * s;
      layer(() => {
        ell(cx - 6, y + 2, 6.5, 6, CLOUD);
        ell(cx + 6, y + 2, 6.5, 6, CLOUD);
        ell(cx, y - 2, 8.5, 8, CLOUD);
        ell(cx, y + 5, 11, 5.5, CLOUD);
      });
      px(cx - 4, y - 6, "#ffffff"); px(cx - 3, y - 6, "#ffffff");
      // 眠る顔
      seg(cx - 4, y + 1, cx - 2, y + 1, 0.4, 0.4, "#5a6498");
      seg(cx + 2, y + 1, cx + 4, y + 1, 0.4, 0.4, "#5a6498");
      px(cx - 5, y + 3, "#ffa0b8"); px(cx + 5, y + 3, "#ffa0b8");
      px(cx, y + 3, "#5a6498");
    }
    // 光の粒
    const pts = [[9, 26, 0], [22, 13, 5], [36, 10, 9], [52, 14, 2], [63, 28, 7], [36, 47, 11], [28, 57, 3], [46, 58, 13]];
    for (const [x, y, p] of pts) {
      const c = (f + p) % 16;
      const yy = y - Math.floor(c / 4);
      if (c < 3) spark(x, yy, 1, "#ffe060");
      else if (c < 7) spark(x, yy, 2, "#ffc830");
      else if (c < 9) fx(x, yy, "#ffc830");
    }
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rainbow_bridge_16bit;
},
function(){
const gamelan_gong_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const RED = R("5a0c18 8a1422 bc2430 e0443c ff7a60");
  const GOLD = R("7a4a0a b47a14 e4ac28 ffd64c fff4a0");
  const BRZ = R("50280c 7c4414 ac6a20 d49434 f0c060 ffe8a0");
  function gong(x, y, r, hit) {
    layer(() => {
      ell(x, y, r, r, BRZ);
      ell(x, y, r * 0.68, r * 0.68, BRZ.slice(0, 4));
      ell(x, y, r * 0.56, r * 0.56, BRZ.slice(1, 5));
      ell(x, y, r * 0.3, r * 0.3, hit ? R("e4ac28 ffd64c fff4a0 ffffff") : BRZ.slice(1));
    });
    px(x - 2, y - 2, "#ffffff");
  }
  function ring(x, y, r, col) {
    for (let k = 0; k < 40; k++) {
      if (k % 5 === 4) continue;
      const a = k / 40 * TAU;
      fx(round(x + cos(a) * r), round(y + sin(a) * r * 0.9), col);
    }
  }
  function scene(f, t, ph) {
    fit(0.96);
    fit(0.93);
    const beat = Math.floor(f / 8) % 3, c = f % 8;
    const big = f % 48 < 8;
    // 上の彫刻枠と大ゴング
    for (const x of [12, 56]) layer(() => { cyl(x, 9, 5, 45, RED); box(x - 1, 20, 7, 3, GOLD, 0); });
    layer(() => {
      poly([[6, 9], [14, 10], [24, 6], [36, 3], [48, 6], [58, 10], [67, 9], [62, 16], [11, 16]], RED.slice(1));
      seg(14, 13, 59, 13, 1, 1, GOLD[2]);
      ell(36, 8, 4, 4, GOLD);
      ell(8, 10, 3, 3, GOLD);
      ell(65, 10, 3, 3, GOLD);
      for (const x of [21, 27, 45, 51]) ell(x, 10, 1.6, 1.6, GOLD[3]);
    });
    px(36, 8, RED[2]);
    seg(30, 14, 30, 21, 0.5, 0.5, GOLD[1]);
    seg(42, 14, 42, 21, 0.5, 0.5, GOLD[1]);
    gong(36, 28, 13, big);
    // 下の台
    layer(() => {
      box(4, 52, 65, 9, RED, 2);
      box(6, 60, 7, 8, RED.slice(0, 3), 1);
      box(60, 60, 7, 8, RED.slice(0, 3), 1);
      seg(7, 55, 65, 55, 0.6, 0.6, GOLD[3]);
      for (let x = 16; x < 60; x += 8) { poly([[x, 57], [x + 3, 59], [x, 62], [x - 3, 59]], GOLD.slice(1)); }
    });
    for (let i = 0; i < 3; i++) {
      const x = 16 + i * 20, hit = beat === i && c < 4;
      const y = 48 + (hit && c < 2 ? 1 : 0);
      layer(() => {
        cyl(x - 9, y, 19, 6, BRZ.slice(0, 5));
        ell(x, y, 9, 4.6, BRZ.slice(1));
        ell(x, y - 0.5, 5.6, 2.6, BRZ.slice(0, 4));
        ell(x, y - 2, 2.8, 2.6, hit ? R("ffd64c fff4a0 ffffff") : BRZ.slice(2));
      });
      px(x - 1, y - 3, "#ffffff");
    }
    // 撥
    for (let i = 0; i < 3; i++) {
      const x = 16 + i * 20;
      const up = beat === i ? [0, 0, 2, 5, 7, 8, 9, 9][c] : (beat + 1) % 3 === i ? [9, 9, 9, 9, 9, 8, 6, 3][c] : 9;
      layer(() => {
        seg(x + 2, 44 - up, x + 8, 36 - up, 0.8, 0.8, GOLD.slice(1, 4));
        ell(x + 1, 44 - up, 2.6, 2.4, R("9a9aac d4d4e4 ffffff"));
      });
      if (beat === i && c < 6) ring(x, 46, 6 + c * 1.5, c < 3 ? "#ffe860" : "#ffb828");
    }
    if (big) ring(36, 28, 14 + (f % 8) * 1.4, "#ffd64c");
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gamelan_gong_16bit;
},
function(){
const beach_ball_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  const R = s => s.split(" ").map(v => "#" + v);
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI;

  // 回転(中心 ox,oy)と平行移動
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  // 全体の縮尺と位置合わせ
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const scr = (X, Y) => [36 + (X - 36) * Z + DX, 36 + (Y - 36) * Z + DY];
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const [X, Y] = scr(OX + TX + cx * CA - cy * SA, OY + TY + cx * SA + cy * CA);
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(c) + 1); x++) {
        const dx = 36 + (x - DX - 36) / Z - OX - TX, dy = 36 + (y - DY - 36) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return scr(OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA).map(Math.round);
  }
  function px(x, y, c) {
    const [X, Y] = world(x, y);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 楕円。配列色なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  // 多角形。配列色なら左上が明るい勾配
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  // 角丸の板。配列色なら縁にベベル陰影
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const dx = Math.max(x + r - lx, lx - x1 + r, 0), dy = Math.max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "string") return c;
      const n = c.length;
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return c[ly > y1 - 0.5 || lx > x1 - 0.5 ? 0 : 1];
      if (ly < y + 1.5 || lx < x + 1.5) return c[n - 1];
      return c[(lx - x) / w + (ly - y) / h < 0.75 ? n - 2 : Math.max(1, n - 3)];
    });
  }
  // 円柱陰影。flat=true で横向き円柱
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return pick(c, 1.02 - Math.abs(u - 0.3) * 1.45);
    });
  }
  // 太さが変化する線(手足・尾など)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.15) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  const path = (p, r, c) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c); };
  // 部品を重ねるとき、下の絵との境目に輪郭線を入れる
  function layer(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭を付けない効果用ピクセル
  function fx(x, y, c) {
    const [X, Y] = world(x, y);
    post.push([X, Y, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k < r ? core : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function puff(x, y, r, c, c2) {
    for (let j = -Math.ceil(r); j <= r; j++) {
      for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) fx(round(x) + i, round(y) + j, c2 && i + j > 0 ? c2 : c);
      }
    }
  }

  const COL = [R("8a1020 cc1c30 f43c44 ff8478"), R("a8b0cc d8deee f8faff ffffff"), R("14389c 1c5cd4 3488f4 7cc0ff"), R("b87808 e8a810 ffd424 fff084")];
  function scene(f, t, ph) {
    fit(0.9);
    const u = (f % 24) / 24;
    const h = 4 * u * (1 - u);
    const near = u < 0.09 || u > 0.91;
    const rx = near ? 24 : h > 0.5 ? 21.5 : 22, ry = near ? 19.5 : h > 0.5 ? 22.5 : 22;
    const cy = 63 - ry - h * 17 + (near ? 0 : -1);
    const spin = f / 48 * TAU;
    // 影
    const sw = round(20 - h * 10);
    ell(36, 65, sw, 2.6, h > 0.5 ? "#8c96b4" : "#5c6688");
    ell(36, 64.5, sw * 0.6, 1.3, h > 0.5 ? "#707a9c" : "#444c6c");
    layer(() => {
      shape(36 - rx, cy - ry, 36 + rx, cy + ry, (x, y) => {
        let nx = (x - 36) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) return null;
        const nz = Math.sqrt(1 - d);
        const tilt = 0.38;
        const a = nx * cos(tilt) + ny * sin(tilt), b = -nx * sin(tilt) + ny * cos(tilt);
        const yy = b * cos(0.55) - nz * sin(0.55), zz = b * sin(0.55) + nz * cos(0.55);
        const lon = Math.atan2(a, zz) + spin;
        let k = Math.floor((((lon % TAU) + TAU) % TAU) / TAU * 8) % 4;
        let col = COL[k];
        if (yy < -0.93) col = COL[1];
        const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.75 + 0.24;
        return pick(col, v);
      });
    });
    // つや
    ell(36 - rx * 0.42, cy - ry * 0.45, 3.6, 2.6, "#ffffff");
    px(36 - rx * 0.6, cy - ry * 0.18, "#ffffff");
    // 弾みの効果
    if (near) {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          fx(36 + s * (26 + k), 61 - k, "#ffb020");
          fx(36 + s * (26 + k), 64, "#ffb020");
        }
      }
    } else if (u < 0.35) {
      for (const x of [22, 36, 50]) for (let k = 0; k < 4; k++) fx(x, round(cy + ry + 4 + k), "#8ab0e8");
    }
  }

  function flush() {
    let a = g;
    for (let ring = 0; ring < 2; ring++) {
      const b = a.slice();
      for (let i = 0; i < S * S; i++) {
        if (!a[i] && ((i % S && a[i - 1]) || (i % S < S - 1 && a[i + 1]) || a[i - S] || a[i + S])) b[i] = K;
      }
      a = b;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) a[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = a[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      const p = rgb[c] || (rgb[c] = parseInt(c.slice(1), 16));
      d[o] = p >> 16; d[o + 1] = (p >> 8) & 255; d[o + 2] = p & 255; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    fit(1);
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return beach_ball_16bit;
}
]);
