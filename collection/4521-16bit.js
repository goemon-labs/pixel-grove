window.pixelBatch("4521-16bit",[
function(){
const smart_watch_16bit = (() => {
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

  const BAND = R("101838 1a2756 283a7c 3c54a4 5c78c8");
  const CASE = R("17131f 2e2a3e 4a465e 76728e b4b0cc");
  function scene(f, t, ph) {
    fit(0.93);
    // バンド
    layer(() => {
      poly([[25, 4], [47, 4], [50, 20], [22, 20]], BAND.slice(1));
      poly([[22, 52], [50, 52], [47, 68], [25, 68]], BAND);
      seg(28, 6, 26, 17, 0.5, 0.5, BAND[4]);
      seg(44, 6, 46, 17, 0.5, 0.5, BAND[0]);
      for (const y of [56, 60, 64]) ell(36, y, 1.6, 1.2, BAND[0]);
      seg(25, 9, 47, 9, 0.5, 0.5, BAND[1]);
    });
    // 側面ボタン
    layer(() => { box(57, 25, 5, 9, R("5a6078 8a92ac c4ccde f4f6ff"), 1); box(58, 40, 3, 8, CASE.slice(2), 1); });
    // 本体
    layer(() => { box(14, 14, 45, 44, CASE, 11); });
    box(17, 17, 39, 38, "#07060c", 8);
    seg(22, 18, 34, 18, 0.5, 0.5, "#3a3850");
    // 三重の輪
    const rings = [[16, "#ff3c6c", "#4a1428", 0], [12, "#8cf028", "#243c14", 1.7], [8, "#28d8f8", "#0c3448", 3.4]];
    for (const [r, on, off, p] of rings) {
      const amount = 0.55 + 0.4 * sin(ph - p);
      shape(36 - r - 2, 36 - r - 2, 36 + r + 2, 36 + r + 2, (x, y) => {
        const d = Math.hypot(x - 36, y - 36);
        if (d > r + 1.2 || d < r - 1.7) return null;
        const a = ((Math.atan2(x - 36, 36 - y) / TAU) + 1) % 1;
        return a <= amount ? on : off;
      });
      const a = amount * TAU;
      ell(36 + sin(a) * (r - 0.3), 36 - cos(a) * (r - 0.3), 1.5, 1.5, on);
      px(36 + sin(a) * (r - 0.3), 36 - cos(a) * (r - 0.3), "#ffffff");
    }
    // 中央の心拍
    const beat = f % 12 < 3;
    const hx = 36, hy = 36;
    for (const [dx, dy] of [[-2, -2], [-1, -2], [1, -2], [2, -2], [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
      px(hx + dx, hy + dy, beat ? "#ffffff" : "#ff6a8a");
    }
    // 通知の点
    const q = (f % 24) / 24;
    const bounce = round(Math.abs(sin(q * PI * 2)) * 5 * (1 - q));
    layer(() => { ell(55, 17 - bounce, 5.5, 5.5, R("b85008 f07c10 ffa828 ffd060 fff2b0")); });
    px(53, 15 - bounce, "#ffffff");
    if (f % 24 < 8) {
      const k = f % 24;
      for (const [dx, dy] of [[1, -1], [1, 0], [0, -1]]) {
        for (let j = 0; j < 3; j++) fx(55 + dx * (8 + j + k / 3), 16 - bounce + dy * (8 + j + k / 3), "#ffc040");
      }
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
return smart_watch_16bit;
},
function(){
const agate_slice_16bit = (() => {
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

  const ORG = R("8a3408 c45410 ee7c18 ffa63c ffcc78");
  const WHT = R("c4bcc8 e4dee6 f8f4f4 ffffff");
  const BLG = R("3c4c68 586c8c 7c94b0 a8bed4 d0e2ee");
  function scene(f, t, ph) {
    fit(0.95);
    const edge = a => 1 + 0.06 * sin(a * 3 + 1) + 0.04 * sin(a * 5 + 2) + 0.02 * sin(a * 11);
    const info = (x, y, cx, cy) => {
      const nx = (x - cx) / 31, ny = (y - cy) / 27;
      const a = Math.atan2(ny, nx);
      return [a, Math.hypot(nx, ny) / edge(a)];
    };
    // 厚み(石の側面)
    layer(() => {
      shape(2, 4, 70, 70, (x, y) => info(x, y, 36, 39)[1] <= 1 ? (x < 30 ? "#7a5a4c" : "#553c38") : null);
    });
    // 切断面
    layer(() => {
      shape(2, 2, 70, 68, (x, y) => {
        const [a, d] = info(x, y, 36, 34);
        if (d > 1) return null;
        const w = d + 0.028 * sin(a * 7 + d * 9) + 0.015 * sin(a * 13);
        const light = 0.62 - (x - 36) / 90 - (y - 34) / 80;
        const glow = (((w * 2.2 - f / 24) % 1) + 1) % 1 < 0.13 ? 0.3 : 0;
        const v = light + glow;
        if (w > 0.93) return pick(R("4a3430 6c4e44 90705c b49478"), v);
        if (w > 0.84) return pick(ORG, v);
        if (w > 0.79) return pick(WHT, v);
        if (w > 0.69) return pick(BLG, v);
        if (w > 0.64) return pick(WHT, v);
        if (w > 0.54) return pick(ORG, v + 0.12);
        if (w > 0.49) return pick(ORG, v - 0.25);
        if (w > 0.40) return pick(WHT, v - 0.1);
        if (w > 0.31) return pick(BLG, v + 0.1);
        return pick(WHT, v - 0.35);
      });
    });
    // 中央の水晶粒
    const gems = [[31, 33, 5], [39, 31, 5.5], [36, 38, 5], [43, 36, 4], [33, 39, 3.5]];
    gems.forEach(([x, y, r], i) => {
      layer(() => {
        poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], R("9ab0d0 c4d8ee e6f2ff"));
        poly([[x, y - r], [x, y], [x - r, y]], "#ffffff");
        poly([[x, y], [x + r, y], [x, y + r]], i % 2 ? "#a8a0d8" : "#8cb4dc");
      });
    });
    // 巡る光
    const a = ph;
    for (let k = 0; k < 7; k++) {
      const b = a - k * 0.11;
      const x = round(36 + cos(b) * 24.5 * edge(b)), y = round(34 + sin(b) * 21 * edge(b));
      fx(x, y, k < 3 ? "#ffffff" : "#ffe8b8");
      if (k < 2) { fx(x + 1, y, "#ffffff"); fx(x, y + 1, "#ffffff"); }
    }
    spark(round(36 + cos(a) * 24.5 * edge(a)), round(34 + sin(a) * 21 * edge(a)), 3, "#ffe8b8");
    const tw = [[30, 31], [41, 29], [37, 41]][Math.floor(f / 16) % 3];
    if (f % 16 < 8) spark(tw[0], tw[1], f % 16 < 4 ? 2 : 1, "#d8f0ff");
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
return agate_slice_16bit;
},
function(){
const hand_mirror_16bit = (() => {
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

  const GOLD = R("6e3c08 a86a10 da9c20 ffc93c ffe678 fff9c8");
  const GLASS = R("5a80b8 7ca8d8 a4ccee c8e6fa e8f8ff");
  function scene(f, t, ph) {
    fit(0.94);
    const tilt = 0.7;
    xf(tilt, 36, 36);
    // 握り
    layer(() => {
      seg(36, 47, 36, 65, 3.6, 3, GOLD);
      ell(36, 66, 5.2, 4.4, GOLD);
      ell(36, 56, 4.8, 2.4, GOLD.slice(1));
    });
    layer(() => {
      ell(36, 47.5, 8, 4, GOLD);
      ell(31, 47, 3, 3, GOLD.slice(1));
      ell(41, 47, 3, 3, GOLD.slice(1));
    });
    // 枠
    layer(() => {
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU;
        ell(36 + cos(a) * 19, 25 + sin(a) * 21, 3.2, 3.2, GOLD);
      }
      ell(36, 25, 19.5, 21.5, GOLD.slice(1));
    });
    // 花の彫り
    for (const [x, y] of [[36, 5], [18.5, 25], [53.5, 25], [36, 45]]) {
      layer(() => {
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * TAU - PI / 2;
          ell(x + cos(a) * 2.6, y + sin(a) * 2.6, 2.1, 2.1, GOLD.slice(2));
        }
        ell(x, y, 1.8, 1.8, R("b82444 ff5a78 ffb0bc"));
      });
    }
    // 鏡面
    layer(() => {
      ell(36, 25, 14.5, 16.5, GOLD[1]);
      ell(36, 25, 13, 15, GOLD[0]);
    });
    const sweep = ((f + 6) % 48) * 2 - 24;
    shape(23, 10, 49, 40, (x, y) => {
      const nx = (x - 36) / 12, ny = (y - 25) / 14;
      if (nx * nx + ny * ny > 1) return null;
      const d = (x - 36) + (y - 25) * 0.9;
      if (Math.abs(d - sweep) < 2.6) return "#ffffff";
      if (Math.abs(d - sweep + 6) < 1.1) return "#ffffff";
      return pick(GLASS, 0.62 - nx * 0.28 - ny * 0.35);
    });
    seg(27, 21, 32, 14, 0.8, 0.8, "#ffffff");
    seg(27, 26, 28, 24, 0.5, 0.5, "#ffffff");
    xf();
    // 星のきらめき
    const c = f % 48;
    if (c >= 14 && c < 30) spark(46, 18, c < 18 || c > 25 ? 2 : c % 4 < 2 ? 4 : 3, "#ffe45a");
    const stars = [[13, 17, 0], [18, 8, 9], [61, 50, 18], [55, 60, 30], [12, 34, 38]];
    for (const [x, y, p] of stars) {
      const s = (f + p) % 24;
      if (s < 9) spark(x, y, s < 3 || s > 5 ? 1 : 2, "#ffc830", "#fff4a0");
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
return hand_mirror_16bit;
},
function(){
const shadow_clone_16bit = (() => {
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

  const CLOTH = R("151030 251c4c 37306c 4c4890 6c6cb4");
  const SKIN = R("c07450 f0ac7c ffd4ac");
  const RED = R("8a1024 d02438 ff5a54");
  function ninja(x, y, sway) {
    // 足
    for (const s of [-1, 1]) {
      layer(() => {
        seg(x + s * 4, y + 12, x + s * 10, y + 19, 4, 3, CLOTH);
        seg(x + s * 10, y + 19, x + s * 11, y + 25, 3, 2.6, CLOTH);
        ell(x + s * 12.5, y + 27, 4.2, 2.2, CLOTH.slice(0, 4));
        seg(x + s * 9, y + 21, x + s * 12, y + 20, 0.8, 0.8, "#c8c0e0");
      });
    }
    // マフラー
    layer(() => {
      path([[x - 4, y - 7], [x - 14, y - 6 + sway], [x - 21, y - 10 - sway]], 2.6, RED);
      path([[x - 6, y - 6], [x - 13, y - 1 - sway], [x - 19, y + 1 + sway]], 1.8, RED);
    });
    layer(() => { poly([[x - 9, y - 6], [x + 9, y - 6], [x + 7, y + 14], [x - 7, y + 14]], CLOTH); });
    box(x - 7, y + 8, 15, 3, RED, 0);
    seg(x - 5, y - 4, x + 3, y + 7, 0.7, 0.7, "#8c8cd0");
    // 頭
    layer(() => {
      ell(x, y - 15, 11, 10.5, CLOTH);
    });
    box(x - 7, y - 17, 15, 7, SKIN, 2);
    for (const s of [-3, 4]) {
      box(x + s - 1, y - 15, 2, 3, K, 0);
      px(x + s - 1, y - 15, "#ffffff");
      seg(x + s - 2 * Math.sign(s), y - 17, x + s + Math.sign(s), y - 16, 0.4, 0.4, "#4a2420");
    }
    box(x - 9, y - 22, 19, 4, R("6a7290 a4acc8 dce2f4 ffffff"), 1);
    px(x, y - 21, CLOTH[1]); px(x + 1, y - 20, CLOTH[1]);
    // 印を結ぶ手
    layer(() => {
      seg(x - 8, y - 3, x - 11, y + 4, 3, 2.6, CLOTH.slice(1));
      seg(x - 11, y + 4, x - 1, y + 3, 2.6, 2.4, CLOTH.slice(1));
      seg(x + 8, y - 3, x + 11, y + 4, 3, 2.6, CLOTH.slice(1));
      seg(x + 11, y + 4, x + 1, y + 3, 2.6, 2.4, CLOTH.slice(1));
    });
    layer(() => {
      ell(x, y + 3, 3.4, 3, SKIN);
      seg(x, y - 3, x, y + 1, 1.2, 1.2, SKIN[1]);
    });
  }
  function scene(f, t, ph) {
    const sway = round(sin(ph * 4) * 2);
    const shake = f % 4 < 2 ? 0 : (Math.floor(f / 4) % 2 ? 1 : -1);
    // 分身の広がり(重なって消え、また現れる)
    const open = f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : f < 42 ? 0 : (f - 42) / 6;
    // 分身は市松模様の青い影で表現
    const clone = (dx, dy, odd) => {
      if (open < 0.15) return;
      const save = g;
      g = new Array(S * S).fill("");
      ninja(36 + dx, 36 + dy, -sway);
      const made = g;
      g = save;
      for (let i = 0; i < S * S; i++) {
        if (!made[i]) continue;
        const x = i % S, y = (i / S) | 0;
        const rim = !made[i - 1] || !made[i + 1] || !made[i - S] || !made[i + S];
        if (rim) post.push([x, y, "#2c6ce0"]);
        else if ((x + y) % 2 === odd) post.push([x, y, made[i] === K || made[i].startsWith("#1") || made[i].startsWith("#2") ? "#48a0f8" : "#a8e4ff"]);
      }
    };
    fit(0.8);
    clone(round(-17 * open), 1, 0);
    clone(round(18 * open), 1, 1);
    clone(round(sin(ph * 3) * 6 * open), round(-10 * open), 0);
    // 本体(分身より手前)
    fit(0.89);
    const main = g;
    g = new Array(S * S).fill("");
    ninja(36 + shake, 37, sway);
    const body = g;
    g = main;
    for (let j = post.length - 1; j >= 0; j--) if (body[post[j][1] * S + post[j][0]]) post.splice(j, 1);
    for (let i = 0; i < S * S; i++) {
      if (body[i]) g[i] = body[i];
    }
    fit(1);
    // 地面の影と煙
    for (let x = 18; x < 55; x++) { fx(x, 66, "#6870a0"); if (x > 23 && x < 49) fx(x, 67, "#4a5078"); }
    if (f >= 32 && f < 46) {
      const q = (f - 32) / 14;
      for (let i = 0; i < 9; i++) {
        const s = i - 4;
        puff(36 + s * (4 + q * 4), 61 - (i % 3) * 4 - q * 12, 4.2 * (1 - q) + 0.6, "#e6e8f8", "#a8accc");
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const q = (t * 3 + i / 4) % 1;
        puff((i < 2 ? 14 : 58) + (i % 2) * 4 + sin(q * TAU) * 2, 64 - q * 6, 2 * (1 - q) + 0.4, "#e6e8f8", "#a8accc");
      }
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
return shadow_clone_16bit;
},
function(){
const dog_sled_16bit = (() => {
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

  const WOOD = R("5a2a10 884418 b4652a da8c3c f6b45c");
  const SNOW = R("98b4e0 c0d6f4 e4f0ff ffffff");
  const COATS = [
    R("34344a 505068 72728e 9a9ab4"),
    R("7a4418 aa6828 d49040 f2b864"),
    R("586078 808aa4 aab4cc d4dcec")
  ];
  const WHITE = R("b8c0d8 dce2f0 f8faff ffffff");
  function dog(x, y, coat, p, ph) {
    const run = ph * 3 + p;
    const b = round(sin(run * 2) * 0.6);
    const leg = (hx, phase, far) => {
      const s = sin(run + phase), up = Math.max(0, cos(run + phase)) * 3;
      layer(() => {
        seg(hx, y + 3, hx - s * 4, y + 10 - up, 2.2, 1.6, far ? coat.slice(0, 2) : coat);
        ell(hx - s * 4 - 1, y + 10.5 - up, 2.2, 1.5, WHITE.slice(far ? 0 : 1));
      });
    };
    leg(x - 3, PI, true);
    leg(x + 9, 0, true);
    // ふさふさの尾
    const w = sin(run) * 2;
    layer(() => {
      seg(x + 10, y - 2 + b, x + 15 + w * 0.5, y - 8 + b, 2.6, 3.2, coat);
      ell(x + 14 + w, y - 10 + b, 3, 3, WHITE);
    });
    layer(() => {
      ell(x + 3, y + b, 10, 6.5, coat);
      ell(x - 2, y + 2 + b, 5.5, 4.5, WHITE);
    });
    leg(x - 5, 0, false);
    leg(x + 8, PI, false);
    // 引き具
    seg(x - 1, y - 5 + b, x + 1, y + 5 + b, 1, 1, "#e83848");
    // 頭
    const e = sin(run) > 0.6 ? 1 : 0;
    layer(() => {
      poly([[x - 6, y - 10 + b], [x - 3 + e, y - 18 + b], [x, y - 8 + b]], coat.slice(1));
      ell(x - 7, y - 6 + b, 6.5, 6, coat);
    });
    layer(() => {
      poly([[x - 12, y - 9 + b], [x - 12 + e, y - 17 + b], [x - 6, y - 10 + b]], coat);
      px(x - 10 + e, y - 12 + b, "#ffa8b0"); px(x - 10, y - 11 + b, "#ffa8b0");
    });
    layer(() => {
      ell(x - 9, y - 3.5 + b, 5, 3.4, WHITE);
      seg(x - 9, y - 4 + b, x - 14, y - 4 + b, 2.6, 2.2, WHITE);
    });
    box(x - 16, y - 6 + b, 3, 2, K, 0);
    box(x - 9, y - 9 + b, 2, 3, K, 0);
    px(x - 9, y - 9 + b, "#ffffff");
    px(x - 9, y - 11 + b, "#ffffff");
    seg(x - 13, y - 1 + b, x - 10, y - 1 + b, 0.5, 0.5, "#c02840");
    if (cos(run) > 0) { px(x - 12, y + b, "#ff6878"); px(x - 12, y + 1 + b, "#ff6878"); }
  }
  function scene(f, t, ph) {
    fit(0.9, 0, 0);
    const bob = round(sin(ph * 6) * 0.6);
    // 引き綱
    path([[22, 25], [36, 32], [56, 42 + bob]], 0.5, "#6a3418");
    // そり
    layer(() => {
      path([[42, 59 + bob], [46, 63], [64, 63], [68, 60]], 1.3, R("5a6480 8c98b4 ccd6ea ffffff"));
      seg(50, 52 + bob, 50, 62, 1, 1, WOOD[2]);
      seg(62, 52 + bob, 62, 62, 1, 1, WOOD[2]);
    });
    layer(() => {
      poly([[44, 47 + bob], [50, 52 + bob], [66, 52 + bob], [65, 57 + bob], [48, 57 + bob], [43, 51 + bob]], WOOD.slice(1));
      seg(65, 52 + bob, 68, 36 + bob, 1.5, 1.5, WOOD.slice(2));
      seg(63, 37 + bob, 69, 36 + bob, 1.2, 1.2, WOOD.slice(2));
    });
    layer(() => {
      box(51, 43 + bob, 13, 9, R("8a1428 c42a3c ee5058 ff8a80"), 3);
      seg(55, 43 + bob, 55, 51 + bob, 0.6, 0.6, "#ffd050");
      seg(60, 43 + bob, 60, 51 + bob, 0.6, 0.6, "#ffd050");
    });
    // 三頭の犬(奥から手前)
    layer(() => dog(23, 24, COATS[0], 4.2, ph));
    layer(() => dog(28, 37, COATS[2], 2.1, ph));
    layer(() => dog(20, 50, COATS[1], 0, ph));
    // 雪面と雪煙
    for (let x = 6; x < 68; x++) {
      const y = 65 + round(sin(x / 5) * 0.7);
      if ((x + f * 2) % 13 < 9) { fx(x, y, SNOW[1]); fx(x, y + 1, SNOW[0]); }
    }
    for (let i = 0; i < 8; i++) {
      const q = (t * 4 + i / 8) % 1;
      const x = [34, 62, 40, 64][i % 4] + q * 7, y = 63 - q * (4 + (i % 3) * 5);
      puff(x, y, 2.4 * (1 - q) + 0.3, "#ffffff", "#b4ccf0");
    }
    for (let i = 0; i < 6; i++) {
      const q = (t * 2 + i / 6) % 1;
      fx(round(66 - q * 60), round(7 + ((i * 17) % 31) + q * 9), "#9cc4f4");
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
return dog_sled_16bit;
},
function(){
const save_crystal_16bit = (() => {
  // セーブポイントの結晶
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function ring(cy, rx, front) {
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * TAU, s = Math.sin(a);
      if ((s >= 0) !== front) continue;
      const x = 34 + Math.cos(a) * rx, y = cy + s * 5;
      glint(x, y, front ? "T" : "R");
      if (front) glint(x, y + 1, "R");
    }
  }
  function scene(f) {
    const bob = Math.round(2 * Math.sin(f / N * TAU));
    // 台座
    part(() => {
      ell(34, 56, 20, 6, "mnnop");
      rect(14, 52, 41, 5, (x) => pick("mnopqonm", (x - 14) / 41));
      ell(34, 52, 20, 5, "nopq");
    });
    part(() => {
      rect(21, 48, 27, 4, (x) => pick("mnopqonm", (x - 21) / 27));
      ell(34, 48, 13, 3.5, "nopq");
      ell(34, 48, 8, 2, "R");
      ell(34, 48, 4, 1, "T");
    });
    for (const x of [19, 34, 49]) { dot(x, 57, "d"); dot(x, 58, "b"); dot(x - 1, 58, "c"); dot(x + 1, 58, "c"); }
    // 回転する菱形結晶
    const top = [34, 6 + bob], bot = [34, 44 + bob];
    const th = f / N * Math.PI / 2 + 0.3;
    const v = [];
    for (let k = 0; k < 4; k++) v.push([34 + 16 * Math.cos(th + k * Math.PI / 2), 24 + bob + 4 * Math.sin(th + k * Math.PI / 2)]);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const mid = th + k * Math.PI / 2 + Math.PI / 4;
        if (Math.sin(mid) < 0) continue;
        const p = v[k], q = v[(k + 1) % 4], lit = (1 - Math.cos(mid)) / 2;
        const iu = Math.min(4, Math.floor(lit * 3) + 2), il = Math.max(0, iu - 2);
        poly([top, p, q], BLU[iu]);
        poly([p, q, bot], BLU[il + 0]);
      }
      // 後ろの稜線が透けて見える
      for (const p of v) if (p[1] < 24 + bob) {
        for (let k = 0; k <= 20; k += 2) {
          glint(top[0] + (p[0] - top[0]) * k / 20, top[1] + (p[1] - top[1]) * k / 20, "E");
          glint(bot[0] + (p[0] - bot[0]) * k / 20, bot[1] + (p[1] - bot[1]) * k / 20, "D");
        }
      }
      for (let k = 0; k < 4; k++) {
        const p = v[k];
        if (p[1] >= 24 + bob) {
          line(top[0], top[1] + 1, p[0], p[1], "E");
          line(p[0], p[1], bot[0], bot[1] - 1, "D");
        }
        const q = v[(k + 1) % 4];
        if (p[1] + q[1] >= 48 + 2 * bob) line(p[0], p[1], q[0], q[1], "T");
      }
      seg(28, 20 + bob, 31, 14 + bob, 0.8, 0.8, "W");
      dot(27, 23 + bob, "W");
    }, "A");
    // 昇る光の輪
    for (let k = 0; k < 2; k++) {
      const t = (f / N + k / 2) % 1;
      const cy = 46 - t * 30, rx = 21 - t * 5;
      ring(cy, rx, true);
      ring(cy, rx, false);
    }
    sparkle(14, 14, f % 24 < 12 ? 2 : 1, "D");
    sparkle(55, 28, (f + 12) % 24 < 12 ? 3 : 1, "D");
    sparkle(52, 9, (f + 6) % 24 < 12 ? 1 : 0, "E");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return save_crystal_16bit;
},
function(){
const tulou_fortress_16bit = (() => {
  // 客家の円形土楼
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function lantern(x, y, sw) {
    line(x, y - 4, x + sw, y, "K");
    part(() => {
      ell(x + sw, y + 4, 3.6, 4, RED);
      rect(x + sw - 2, y, 5, 1, "o");
      rect(x + sw - 2, y + 8, 5, 1, "o");
    });
    dot(x + sw - 1, y + 3, "e");
    dot(x + sw, y + 4, "p");
    dot(x + sw, y + 10, "o"); dot(x + sw, y + 11, "n");
  }
  function scene(f) {
    const cx = 34, rx = 28, ry = 14;
    // 外壁
    part(() => {
      shape(cx - rx, 24, cx + rx, 60, (x, y) => {
        const nx = (x - cx) / (rx - 1);
        if (Math.abs(nx) > 1) return null;
        const e = Math.sqrt(1 - nx * nx) * (ry - 1);
        if (y > 46 + e || y < 24) return null;
        if (y > 43 + e) return "G";
        let c = pick("ghiijjih", (x - cx + rx) / (2 * rx));
        if ((x * 7 + y * 13) % 31 === 0) c = "h";
        return c;
      });
      // 小窓二段
      for (let row = 0; row < 2; row++) {
        for (let k = -4; k <= 4; k++) {
          const a = k * 0.29;
          const x = Math.round(cx + Math.sin(a) * 25);
          const y = Math.round(27 + row * 8 + Math.cos(a) * 13);
          if (row === 1 && Math.abs(k) < 2) continue;
          const lit = (k + row * 3 + 9 + Math.floor(f / 8)) % 4 !== 0;
          rect(x - 1, y, 3, 4, "f");
          rect(x, y + 1, Math.abs(k) > 3 ? 1 : 2, 2, lit ? "o" : "g");
          if (lit) dot(x, y + 1, "q");
        }
      }
      // 正門
      ell(34, 51, 6, 5, "H");
      rect(28, 51, 13, 9, "H");
      ell(34, 52, 4, 4, "g");
      rect(30, 52, 9, 8, "g");
      rect(34, 49, 1, 11, "f");
      dot(32, 55, "o"); dot(36, 55, "o");
    });
    // 瓦の輪屋根
    part(() => {
      shape(cx - rx, 8, cx + rx, 40, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - 23) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 1) return null;
        const ang = Math.atan2(ny, nx);
        const tile = Math.floor((ang + Math.PI) / TAU * 44) % 2;
        if (d > 0.93) return "F";
        if (d > 0.8) return tile ? "G" : "H";
        if (d > 0.74) return "I";
        if (d > 0.56) return tile ? "F" : "G";
        if (d > 0.52) return "F";
        return null;
      });
    });
    // 中庭
    shape(17, 14, 51, 31, (x, y) => {
      const nx = (x - cx) / (rx * 0.52), ny = (y - 23) / (ry * 0.52);
      if (nx * nx + ny * ny > 1) return null;
      const fx = (x - cx) / 14, fy = (y - 27) / 6;
      if (fx * fx + fy * fy > 1) return (x % 4 === 0) ? "g" : "h";
      return fx * fx + fy * fy < 0.25 + 0.08 * Math.sin(f / N * TAU * 3) ? "p" : "j";
    });
    part(() => {
      poly([[29, 25], [34, 21], [39, 25]], "c");
      rect(31, 25, 7, 4, "w");
      rect(33, 26, 3, 3, f % 16 < 8 ? "o" : "p");
    });
    const sw = Math.round(1.4 * Math.sin(f / N * TAU));
    lantern(23, 46, sw);
    lantern(45, 46, sw);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tulou_fortress_16bit;
},
function(){
const mimosa_branch_16bit = (() => {
  // ミモザの枝
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function frond(x0, y0, x1, y1, sway) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy);
    const dx = ux / L, dy = uy / L;
    part(() => {
      for (let k = 2; k < L; k += 3) {
        const t = k / L, x = x0 + ux * t + sway * t, y = y0 + uy * t, l = 6 * (1 - t * 0.5);
        seg(x, y, x + (dx - dy) * l * 0.75, y + (dy + dx) * l * 0.75, 1.3, 0.5, t < 0.5 ? "R" : "t");
        seg(x, y, x + (dx + dy) * l * 0.75, y + (dy - dx) * l * 0.75, 1.3, 0.5, t < 0.5 ? "u" : "T");
      }
      line(x0, y0, x1 + sway, y1, "s");
    }, "r");
  }
  function puff(x, y, r) {
    part(() => {
      ell(x, y, r, r, "nooppq");
      dot(x - 1, y - 1, "q");
      dot(x + 1, y + 1, "n");
      dot(x + r - 1, y - 1, "p");
      dot(x - r + 1, y + 1, "o");
    }, "m");
  }
  function scene(f) {
    const ph = f / N * TAU;
    const s = Math.sin(ph) * 1.6;
    frond(46, 13, 18, 11, s);
    frond(40, 20, 13, 31, s);
    frond(48, 18, 57, 39, s);
    frond(36, 32, 19, 53, s);
    part(() => {
      seg(58, 9, 46, 13, 2.2, 1.8, "h");
      seg(46, 13, 36, 32, 1.8, 1.2, "g");
      seg(36, 32, 30, 46, 1.2, 0.7, "g");
      line(57, 8, 46, 12, "i");
    });
    const list = [
      [32, 14, 3.6], [38, 12, 3], [26, 18, 3], [33, 21, 3.4],
      [50, 26, 3.6], [46, 31, 3.2], [53, 33, 3], [48, 38, 3.4], [52, 45, 2.8],
      [34, 36, 3.8], [28, 40, 3.4], [37, 43, 3], [31, 47, 3.6], [26, 51, 3],
      [33, 54, 3.2], [29, 57, 2.6], [17, 33, 3], [16, 37, 2.6], [50, 51, 2.4]
    ];
    list.forEach((q, k) => {
      const w = Math.sin(ph + k * 1.3);
      puff(q[0] + Math.round(s * q[1] / 50), q[1] + Math.round(w * 0.9), q[2]);
    });
    for (let k = 0; k < 9; k++) {
      const t = (f / N + k * 0.37) % 1;
      const x = 8 + (k * 23) % 50 + Math.sin(t * TAU + k) * 2;
      const y = 22 + (k * 17) % 26 + t * 14;
      glint(x, y, t < 0.5 ? "p" : "o");
      if (k % 3 === 0 && t > 0.2 && t < 0.8) { glint(x + 1, y, "n"); glint(x, y + 1, "n"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mimosa_branch_16bit;
},
function(){
const blowgun_tube_16bit = (() => {
  // 吹き矢の筒
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function dart(x, y, dx, dy, col) {
    seg(x - dx * 11, y - dy * 11, x, y, 0.8, 0.8, "j");
    line(x - dx * 2, y - dy * 2, x + dx * 2, y + dy * 2, "J");
    const bx = x - dx * 11, by = y - dy * 11;
    poly([[bx + dx * 4, by + dy * 4], [bx - dy * 3.5, by + dx * 3.5], [bx - dx * 3, by - dy * 3]], col);
    poly([[bx + dx * 4, by + dy * 4], [bx + dy * 3.5, by - dx * 3.5], [bx - dx * 3, by - dy * 3]], col === "d" ? "b" : "s");
  }
  function scene(f) {
    const ph = f / N * TAU;
    const ux = 0.8, uy = -0.6;
    part(() => {
      rod(10, 46, 43, 21, 4.5, "sttuvu");
      for (const t of [0.04, 0.5, 0.96]) {
        const x = 10 + 33 * t, y = 46 - 25 * t;
        rod(x - ux * 2, y - uy * 2, x + ux * 2, y + uy * 2, 5.2, t === 0.5 ? RED : "mnopq");
      }
      ell(43.5, 19.5, 2.4, 3, "K");
      line(17, 37, 25, 31, "v");
    });
    const sw = Math.sin(ph) * 2;
    part(() => {
      line(25, 34, 25 + sw, 45, "c");
      line(26, 34, 26 + sw, 45, "d");
      ell(25 + sw, 46, 2.4, 2.2, GOLD);
      poly([[23 + sw, 47], [28 + sw, 47], [30 + sw * 1.5, 57], [21 + sw * 1.5, 57]], (x) => x % 2 ? "c" : "d");
    });
    // 腰筒と矢
    part(() => { dart(42, 33, -0.25, 0.97, "d"); });
    part(() => { dart(49, 32, 0, 1, "t"); });
    for (const x of [42, 49, 55]) line(x, 34, x, 45, "j");
    part(() => {
      for (const q of [[42, 35], [49, 33], [55, 37]]) {
        poly([[q[0], q[1]], [q[0] + 4, q[1] + 4], [q[0], q[1] + 9], [q[0] - 4, q[1] + 4]], q[0] === 49 ? "t" : "d");
        line(q[0], q[1] + 1, q[0], q[1] + 9, "w");
      }
    });
    part(() => {
      rod(48.5, 48, 48.5, 57, 9, "ffghhijh");
      rect(39, 44, 20, 4, (x) => pick("fghijih", (x - 39) / 20));
      rect(40, 50, 18, 2, "c"); rect(40, 56, 18, 2, "c");
      rect(40, 52, 18, 1, "o");
      ell(48, 54, 2.5, 2.5, GOLD);
    });
    // 発射
    const t = ((f + 5) % 24) / 24;
    if (t < 0.6) {
      const x = 52 + t * 8, y = 14 - t * 6;
      part(() => {
        seg(x - 6, y + 4.5, x + 3, y - 2, 0.8, 0.8, "j");
        line(x + 3, y - 2, x + 5, y - 3.5, "J");
        poly([[x - 4, y + 3], [x - 10, y + 3], [x - 7, y + 7]], "d");
      });
      for (let k = 0; k < 6; k++) {
        glint(x - 10 - k, y + 2 + k * 0.5, "E");
        glint(x - 2 - k, y + 9 - k * 0.2, "C");
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const r = 3 + (t - 0.6) * 12;
        glint(45 + r * (0.5 + k * 0.3), 18 - r * (0.9 - k * 0.3), "E");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return blowgun_tube_16bit;
},
function(){
const yatate_brush_16bit = (() => {
  // 矢立
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    const out = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.55 ? 0 : t < 0.7 ? (t - 0.55) / 0.15 : 1;
    const ux = 0.8, uy = -0.6;
    // 筆
    const ex = 38 + ux * 13 * out, ey = 33 + uy * 13 * out;
    if (out > 0.05) {
      part(() => {
        rod(34, 36, ex, ey, 2, "ghijw");
        rod(ex - ux, ey - uy, ex + ux * 2, ey + uy * 2, 2.8, RED);
        poly([[ex + ux * 2 - 2, ey + uy * 2 - 3], [ex + 7.5, ey - 6], [ex + ux * 2 + 3, ey + uy * 2 + 2]], "X");
        ell(ex + ux * 4, ey + uy * 4, 2.6, 2.6, "X");
        dot(ex + ux * 3, ey + uy * 3 - 1, "G");
      });
    }
    // 筆筒
    part(() => {
      rod(20, 46, 41, 30, 4.8, "mnnopqo");
      for (const s of [0.45, 0.55, 0.96]) {
        const x = 20 + 21 * s, y = 46 - 16 * s;
        rod(x - ux, y - uy, x + ux, y + uy, 5.4, "mnopq");
      }
      ell(41.5, 29.5, 2.2, 3.2, "f");
      for (let k = 0; k < 4; k++) dot(25 + k * 2, 42 - k * 1.5, "m");
    });
    // 墨壺と開く蓋
    const open = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.5 ? 0 : t < 0.6 ? (t - 0.5) / 0.1 : 1;
    part(() => {
      ell(19, 49, 11, 10, "mnnoopq");
      rect(8, 50, 21, 2, "m", "mnopq");
      rect(9, 49, 19, 1, "q", "mnopq");
      ell(18, 55, 3, 2, "nopq");
    });
    part(() => {
      ell(18, 41.5, 9, 3.6, "mnop");
      ell(18, 41.5, 6.5, 2.2, "X");
      dot(15, 41, "G"); dot(16, 41, "H");
    });
    const a = open * 1.9;
    const lx = 9 + Math.cos(a) * 9, ly = 40 - Math.sin(a) * 9;
    part(() => {
      seg(9, 40, lx + Math.cos(a) * 8, ly - Math.sin(a) * 8, 2.2, 2.2, "o");
      seg(10, 39, lx + Math.cos(a) * 7, ly - Math.sin(a) * 7 - 1, 0.8, 0.8, "q");
      ell(lx + Math.cos(a) * 9, ly - Math.sin(a) * 9, 2, 2, GOLD);
    });
    part(() => { ell(9, 41, 2, 2, "mnop"); });
    // 墨の点
    if (t > 0.7 || t < 0.3) {
      const u = ((t + 0.3) % 1) / 0.6;
      const tx = 38 + ux * 13 + 6, ty = 33 + uy * 13 - 5;
      if (u < 0.65) {
        const y = ty + 4 + u * u * 85;
        if (y < 54) {
          part(() => { ell(tx, y, 2, 2.4, "X"); dot(tx, y - 3, "X"); });
          glint(tx - 1, y - 1, "H");
        }
      }
      if (u > 0.5) {
        part(() => {
          ell(tx - 1, 57, Math.min(6, 2 + (u - 0.5) * 14), 2.2, "X");
          dot(tx + 4, 55, "X"); dot(tx - 8, 56, "X");
        });
        glint(tx - 3, 56, "H");
      }
    }
    sparkle(30, 53, f % 24 < 8 ? 2 : -1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yatate_brush_16bit;
}
]);
