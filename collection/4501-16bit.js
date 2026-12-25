window.pixelBatch("4501-16bit",[
function(){
const tandoori_chicken_16bit = (() => {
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

  const MEAT = R("7c1a14 a82a16 d0451a e96a1f ff9430 ffbc55");
  const BONE = R("b59a80 d8c2a2 f3e3c6 fffaf0");
  const LEM = R("d99a12 f4c31c ffe34a fff59a");
  const ONI = R("5e2163 8c3590 b85cb8 e59be0");
  function leg(x, y, a, s) {
    layer(() => {
      xf(a, x, y);
      seg(x - 8 * s, y, x - 21 * s, y, 3 * s, 2.4 * s, BONE);
      ell(x - 22 * s, y - 2.6 * s, 3.2 * s, 3 * s, BONE);
      ell(x - 22 * s, y + 2.6 * s, 3.2 * s, 3 * s, BONE);
    });
    layer(() => {
      xf(a, x, y);
      seg(x - 11 * s, y, x, y, 4 * s, 10 * s, MEAT);
      ell(x + 2 * s, y, 13 * s, 11 * s, MEAT);
      for (const [dx, dy] of [[-4, -5], [3, -3], [9, 0]]) {
        seg(x + dx * s - 2, y + dy * s + 4, x + dx * s + 2, y + dy * s - 2, 1.1, 1.1, "#5a1410");
        px(x + dx * s - 1, y + dy * s + 1, "#2e0c0c");
      }
      ell(x - 2 * s, y - 7 * s, 3 * s, 1.3, "#ffd27a");
    });
    xf();
  }
  function scene(f, t, ph) {
    leg(43, 25, -0.62, 0.9);
    leg(37, 41, -0.42, 1.08);
    // レモン
    layer(() => {
      ell(52, 50, 11, 10, LEM);
      ell(52, 50, 8.5, 7.6, "#fff6c4");
      ell(52, 50, 7, 6.2, "#ffd93a");
      for (let k = 0; k < 6; k++) {
        const a = k * PI / 3 + 0.3;
        seg(52, 50, 52 + 7 * cos(a), 50 + 6.2 * sin(a), 0.5, 0.5, "#fff6c4");
      }
      px(52, 50, "#f4a91c");
    });
    // 紫玉ねぎの輪
    for (const [x, y, rx] of [[19, 55, 8], [29, 58, 7]]) {
      layer(() => {
        shape(x - rx, y - 5, x + rx, y + 5, (lx, ly) => {
          const d = ((lx - x) / rx) ** 2 + ((ly - y) / 4.6) ** 2;
          if (d > 1 || d < 0.22) return null;
          if (d > 0.72) return ly < y ? ONI[2] : ONI[1];
          return d > 0.55 ? "#f6dcf4" : ONI[3];
        });
      });
    }
    // 焼き目のきらめきと湯気
    const k = Math.floor(f / 8) % 3;
    const sp = [[33, 36], [46, 20], [43, 44]][k];
    if (f % 8 < 6) spark(sp[0], sp[1], f % 8 < 3 ? 2 : 1, "#ffe08a");
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 16 + i * 8 + sin(q * TAU + i) * 2, y = 24 - q * 17;
      puff(x, y, q < 0.7 ? 1.6 : 1, "#ffffff", "#cfd6ea");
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
return tandoori_chicken_16bit;
},
function(){
const maned_wolf_16bit = (() => {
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

  const FUR = R("8a2e14 b4461a d8621f f08530 ffab52");
  const LEG = R("170f1c 2a1c2c 46303f 6b4a55");
  const WHT = R("c8b6b0 eadfd6 fffaf2");
  function scene(f, t, ph) {
    fit(0.97);
    const bob = round(sin(ph * 4) * 0.8);
    function leg(x, phase, far) {
      const s = sin(ph * 2 + phase), lift = Math.max(0, cos(ph * 2 + phase)) * 4;
      const kx = x + s * 3, fy = 64 - lift;
      layer(() => {
        seg(x, 38 + bob, kx + 0.5, 50 - lift * 0.5, 3.2, 1.8, far ? LEG : FUR);
        seg(kx + 0.5, 50 - lift * 0.5, x + s * 6, fy - 2, 1.8, 1.4, LEG);
        seg(x + s * 6, fy - 1, x + s * 6 + 2.5, fy - 1, 1.5, 1.5, LEG);
      });
    }
    leg(27, PI, true);
    leg(47, 0, true);
    // 尾
    layer(() => {
      const w = sin(ph * 2) * 2;
      seg(19, 31 + bob, 10, 38 + w, 3.5, 4, FUR);
      seg(10, 38 + w, 8, 46 + w, 4, 1.5, WHT);
    });
    layer(() => {
      ell(32, 32 + bob, 17, 10, FUR);
      ell(43, 31 + bob, 9, 10, FUR);
    });
    leg(22, 0, false);
    leg(42, PI, false);
    // 首とたてがみ
    layer(() => {
      seg(44, 30 + bob, 52, 20 + bob, 7, 5, FUR);
      poly([[36, 25 + bob], [40, 21 + bob], [41, 23 + bob], [44, 16 + bob], [46, 19 + bob], [50, 13 + bob], [50, 21 + bob], [42, 29 + bob]], LEG.slice(0, 3));
      seg(52, 22 + bob, 49, 33 + bob, 2.5, 2, WHT);
    });
    const tw = (f % 24 > 17 && f % 24 < 21) ? 0.3 : 0;
    layer(() => {
      xf(-0.25 - tw, 50, 15, 0, bob);
      poly([[45, 17], [45, 3], [53, 14]], FUR.slice(1));
      poly([[47, 14], [47, 7], [50, 13]], "#f6d0b0");
    });
    xf();
    layer(() => {
      ell(54, 19 + bob, 7, 6.5, FUR);
      poly([[56, 17 + bob], [66, 22 + bob], [65, 25 + bob], [55, 25 + bob]], FUR.slice(1));
      poly([[58, 22 + bob], [66, 23 + bob], [63, 26 + bob], [55, 25 + bob]], LEG.slice(0, 3));
      ell(65.5, 22.5 + bob, 1.6, 1.5, "#170f1c");
      ell(56, 24 + bob, 2.5, 1.6, "#fffaf2");
    });
    layer(() => {
      xf(0.3 + tw, 57, 15, 0, bob);
      poly([[52, 15], [59, 3], [61, 16]], FUR);
      poly([[55, 13], [58, 7], [59, 14]], "#f6d0b0");
      poly([[57, 7], [59, 3], [60, 8]], "#46303f");
    });
    xf();
    const blink = f % 32 > 28;
    if (blink) seg(55, 18 + bob, 57, 18 + bob, 0.5, 0.5, K);
    else { box(55, 16 + bob, 3, 4, K, 1); px(55, 17 + bob, "#ffffff"); }
    px(58, 17 + bob, "#ffc070");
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
return maned_wolf_16bit;
},
function(){
const nurikabe_16bit = (() => {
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

  const W = R("56566e 74758c 9495a8 b2b4c4 ced0dc");
  function scene(f, t, ph) {
    const c = f % 24;
    const lift = c < 10 ? round(sin(c / 10 * PI) * 4) : 0;
    const side = Math.floor(f / 24) ? 1 : -1;
    const y = 2 - lift;
    fit(0.91);
    // 足
    for (const [x, s] of [[24, -1], [47, 1]]) {
      const l = s === side ? lift : 0;
      layer(() => {
        seg(x, 52, x, 60 - l, 5, 4.5, W);
        ell(x + s, 61.5 - l, 7, 3.2, W);
      });
    }
    // 腕
    const sw = sin(ph * 2) * 2;
    for (const [x, s] of [[13, -1], [58, 1]]) {
      layer(() => {
        seg(x, 33 + y, x + s * 6, 41 + y + sw * s, 3.6, 3, W);
        ell(x + s * 6.5, 42 + y + sw * s, 3.8, 3.6, W);
      });
    }
    // 壁本体
    layer(() => {
      box(13, 7 + y, 46, 48, W, 4);
      // 石の質感
      for (let i = 0; i < 70; i++) {
        const X = 17 + (i * 29) % 38, Y = 11 + (i * 17 + (i >> 2) * 5) % 40 + y;
        px(X, Y, i % 3 ? W[1] : W[4]);
      }
      path([[18, 7 + y], [21, 13 + y], [19, 16 + y], [23, 21 + y]], 0.6, W[0]);
      path([[53, 54 + y], [50, 48 + y], [52, 45 + y], [49, 42 + y]], 0.6, W[0]);
      path([[58, 16 + y], [52, 17 + y], [49, 15 + y]], 0.6, W[0]);
      ell(17, 11 + y, 3, 2, "#e6e8f0");
    });
    // 苔
    for (const [x, yy, r] of [[50, 8, 5], [55, 10, 4], [16, 52, 4], [20, 54, 3]]) ell(x, yy + y, r, 2.2, R("3f6b3a 5c9248 8fc255"));
    // 眠そうな目
    const open = f % 48 > 36 && f % 48 < 44 ? 0 : 1;
    for (const x of [26, 46]) {
      ell(x, 29 + y, 5.5, 4.5, "#fffaf2");
      if (open) { box(x - 2, 29 + y, 4, 4, K, 1); px(x - 1, 30 + y, "#ffffff"); }
      box(x - 6, 24 + y, 13, open ? 5 : 8, W[2], 2);
      seg(x - 5, 29 + y + (open ? 0 : 3), x + 5, 29 + y + (open ? 0 : 3), 0.8, 0.8, K);
      seg(x - 4, 36 + y, x + 3, 36 + y, 0.5, 0.5, W[1]);
    }
    ell(36, 40 + y, 4, 2.4, "#4a2a40");
    ell(36, 41 + y, 2.4, 1.2, "#d0687a");
    ell(20, 37 + y, 3, 1.6, "#d79aa4");
    ell(52, 37 + y, 3, 1.6, "#d79aa4");
    // 土ぼこり
    if (c >= 10 && c < 20) {
      const d = (c - 10) / 10, r = 2.8 * (1 - d) + 0.8;
      for (const s of [-1, 1]) {
        const x = 36 + side * 11.5 + s * (6 + d * 9);
        puff(x, 63 - d * 3, r, "#e2c9a0", "#b7936a");
        puff(x + s * 4, 65 - d * 6, r * 0.6, "#f0dcb8", "#c4a478");
      }
    }
    if (f % 48 > 36) {
      const q = (f % 48 - 36) / 12;
      const zx = round(60 + q * 3), zy = round(14 - q * 7);
      for (const [i, j] of [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 3]]) fx(zx + i, zy + j, "#6f8fe0");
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
return nurikabe_16bit;
},
function(){
const toji_brewer_16bit = (() => {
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

  const SKIN = R("b96a48 e09368 f9ba8c ffd8ae");
  const INDIGO = R("1a2250 26347a 34499e 4c6cc4 6f94dc");
  const WHITE = R("a9b4cc cfd8e8 f2f5fa ffffff");
  const WOOD = R("5a2e16 82461f ab662c cf8b3e ebb25e");
  function scene(f, t, ph) {
    fit(0.91, 0, 0);
    const s = sin(ph * 2), c = cos(ph * 2);
    const lean = round(s * 1.5);
    // 踏み台と足
    box(6, 58, 22, 7, WOOD, 1);
    for (const x of [13, 22]) {
      layer(() => {
        seg(x, 45, x, 55, 3.6, 3, INDIGO);
        ell(x + 1.5, 56.5, 4.6, 2.4, WHITE);
      });
    }
    // 胴(白い上着と藍の前掛け)
    layer(() => {
      poly([[10 + lean, 27], [24 + lean, 27], [27, 46], [8, 46]], WHITE);
    });
    layer(() => {
      poly([[11 + lean, 35], [25 + lean, 35], [28, 52], [9, 52]], INDIGO.slice(1));
      seg(10 + lean, 36, 26 + lean, 36, 1.2, 1.2, "#e8c060");
      path([[12 + lean, 28], [17 + lean, 35]], 0.8, INDIGO[2]);
    });
    // 頭
    layer(() => {
      ell(18 + lean, 18, 9, 9, SKIN);
      ell(11 + lean, 20, 3, 4, "#5c4a55");
      ell(17 + lean, 12, 8.5, 4, R("2c1e28 46303c 6a4a52"));
    });
    layer(() => {
      box(9 + lean, 12, 19, 4, WHITE, 1);
      seg(9 + lean, 14, 5 + lean, 11 + s, 1.6, 1, WHITE);
      seg(9 + lean, 15, 4 + lean, 18 + c, 1.6, 1, WHITE);
    });
    box(21 + lean, 18, 2, 3, K, 0);
    px(21 + lean, 18, "#ffffff");
    seg(20 + lean, 17, 24 + lean, 17, 0.5, 0.5, "#5c3830");
    ell(23 + lean, 22, 2, 1.2, "#f08878");
    px(27 + lean, 21, SKIN[1]);
    seg(23 + lean, 25, 25 + lean, 24, 0.5, 0.5, "#8a3a30");
    // 大桶
    layer(() => {
      ell(47, 38, 19, 6, WOOD);
      ell(47, 38, 16, 4.4, R("d8cbb0 efe6d0 fbf6e6"));
    });
    // 櫂棒
    const tipx = 47 + c * 8, tipy = 39 + s * 2;
    const hx = 28 + c * 3, hy = 22 + s * 2;
    layer(() => {
      seg(hx - 3, hy - 5, tipx, tipy, 1.4, 1.4, WOOD.slice(1));
    });
    ell(tipx, tipy, 4, 2.2, "#fffef6");
    // 泡
    for (let i = 0; i < 9; i++) {
      const q = (t * 3 + i * 0.37) % 1;
      const x = 34 + (i * 11) % 27, y = 37 + (i % 3);
      const r = 0.6 + q * 1.9;
      ell(x, y, r, r * 0.8, R("e4d9bc fffcf0 ffffff"));
    }
    // 腕
    layer(() => {
      seg(14 + lean, 30, hx - 4, hy + 7, 3.4, 2.6, WHITE);
      seg(hx - 4, hy + 7, hx + 1, hy + 2, 2, 1.8, SKIN);
    });
    layer(() => {
      seg(22 + lean, 31, hx - 2, hy + 1, 3.4, 2.6, WHITE);
      ell(hx - 1, hy - 1, 2.8, 2.6, SKIN);
    });
    // 桶の前面
    layer(() => {
      shape(28, 38, 66, 64, (x, y) => {
        const u = (x - 47) / 19;
        if (Math.abs(x - 47) > 19 - (y - 38) * 0.1) return null;
        const top = 38 + 6 * Math.sqrt(Math.max(0, 1 - u * u));
        const bot = 59 + 5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < top || y > bot) return null;
        const hoop = y - top;
        const shade = 0.95 - Math.abs(u + 0.35) * 0.7;
        if ((hoop > 4 && hoop < 7) || (hoop > 15 && hoop < 18)) return pick(R("4a3424 7a5a34 a8844a d8b46a"), shade);
        if ((round(x) - 28) % 6 === 0) return WOOD[0];
        return pick(WOOD, shade);
      });
    });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      puff(42 + i * 9 + sin(q * TAU + i * 2) * 2, 31 - q * 21, q < 0.6 ? 2 : 1.2, "#ffffff", "#c8d4ea");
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
return toji_brewer_16bit;
},
function(){
const samue_16bit = (() => {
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

  const AI = R("17204a 22306c 2f438e 4360b0 6688cc 92b4e4");
  function scene(f, t, ph) {
    fit(0.91);
    const w = sin(ph * 2), w2 = sin(ph * 2 - 1.2);
    // 下衣
    layer(() => {
      poly([[23, 38], [49, 38], [52 + w2, 64], [39 + w2, 65], [36, 48], [33 - w2, 65], [20 - w2, 64]], AI.slice(0, 4));
      seg(27, 45, 25 - w2, 61, 0.6, 0.6, AI[0]);
      seg(45, 45, 47 + w2, 61, 0.6, 0.6, AI[0]);
      seg(21 - w2, 61, 32 - w2, 62, 0.7, 0.7, AI[5]);
      seg(40 + w2, 62, 51 + w2, 61, 0.7, 0.7, AI[5]);
    });
    // 袖
    layer(() => {
      poly([[24, 9], [16, 12], [5 - w, 28 + w], [8 - w, 33 + w2], [15 - w, 35 + w2], [25, 25]], AI);
      seg(6 - w, 28 + w, 15 - w, 33 + w2, 1, 1, AI[5]);
    });
    layer(() => {
      poly([[48, 9], [56, 12], [67 + w2, 28 - w2], [64 + w2, 33 - w], [57 + w2, 35 - w], [47, 25]], AI.slice(0, 5));
      seg(66 + w2, 28 - w2, 57 + w2, 33 - w, 1, 1, AI[4]);
    });
    // 上衣
    layer(() => {
      poly([[23, 9], [31, 7], [41, 7], [49, 9], [50, 42], [36, 44], [22, 42]], AI.slice(1));
      // 布目
      for (let y = 14; y < 42; y += 4) for (let x = 25 + (y % 8 ? 2 : 0); x < 49; x += 5) px(x, y, AI[4]);
    });
    // えりの打ち合わせ
    layer(() => {
      poly([[29, 7], [36, 22], [43, 7], [40, 7], [36, 16], [32, 7]], "#e8d8b8");
    });
    layer(() => {
      poly([[41, 7], [45, 9], [30, 34], [27, 31]], AI.slice(0, 3));
      seg(45, 9, 30, 34, 0.6, 0.6, AI[5]);
    });
    layer(() => {
      poly([[27, 8], [31, 7], [38, 21], [35, 24]], AI.slice(0, 3));
      seg(31, 7, 38, 21, 0.6, 0.6, AI[5]);
    });
    // 結び紐
    layer(() => {
      ell(30, 34, 2.8, 2.4, R("9a7a50 cfae78 f4dca8"));
      path([[30, 35], [27 + w, 42], [27 + w2 * 2.5, 50]], 1.1, R("9a7a50 cfae78 f4dca8"));
      path([[31, 35], [33 + w2, 42], [32 + w * 2.5, 48]], 1.1, R("9a7a50 cfae78 f4dca8"));
    });
    // ポケットとすそ
    box(39, 29, 8, 8, AI.slice(1, 5), 1);
    seg(40, 31, 45, 31, 0.5, 0.5, "#e8d8b8");
    seg(22, 41, 36, 43, 0.6, 0.6, AI[5]);
    seg(36, 43, 50, 41, 0.6, 0.6, AI[5]);
    // 風の線
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 4 + q * 9, y = 40 + i * 7;
      if (q < 0.8) for (let k = 0; k < 6 - i; k++) fx(round(x) + k, round(y + sin(k / 2 + ph * 2)), "#9fd0f0");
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
return samue_16bit;
},
function(){
const spectroscope_16bit = (() => {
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

  const BLK = R("17131f 2a2638 45405a 6a6686 9a96b8");
  const BRASS = R("7a4a10 b4761a e0a42c ffd25a fff0a8");
  const BAND = ["#ff4a4a", "#ff9a2a", "#ffe23a", "#48d860", "#30c8f0", "#4a68f0", "#a050e0"];
  function scene(f, t, ph) {
    fit(0.95);
    // 支柱と台
    layer(() => {
      cyl(36, 27, 6, 16, BRASS);
      box(27, 41, 24, 4, BRASS, 1);
    });
    // 筒
    layer(() => {
      xf(0.16, 37, 20);
      cyl(16, 13, 44, 15, BLK, true);
      for (const x of [20, 36, 54]) cyl(x, 12, 4, 17, BRASS, true);
      cyl(60, 15, 5, 11, BLK, true);
      cyl(64, 13, 3, 15, BRASS, true);
      ell(16, 20, 2.6, 7.4, BRASS);
      box(15, 17, 2, 7, "#fffef0", 0);
      seg(25, 16, 33, 16, 0.6, 0.6, "#c8c4e8");
      seg(41, 16, 49, 16, 0.6, 0.6, "#c8c4e8");
    });
    xf();
    ell(39, 27, 4, 3.5, BRASS);
    // 白い入射光
    const fl = f % 8 < 4 ? 0 : 1;
    for (let x = 4; x < 14; x++) {
      const y = round(9 + (x - 4) * 0.7);
      fx(x, y - 1, "#fff6a8"); fx(x, y, "#ffffff"); fx(x, y + 1, "#ffffff"); fx(x, y + 2, "#fff6a8");
    }
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      spark(round(4 + q * 9), round(9 + q * 7), 1, "#fff6a8");
    }
    // 虹色の帯
    layer(() => {
      box(8, 48, 56, 18, BLK, 3);
      const on = Math.floor(f / 4) % 12;
      for (let i = 0; i < 7; i++) {
        const lit = on === i || on > 7;
        const x = 11 + i * 7 + 1;
        box(x, 51, 6, 12, BAND[i], 1);
        box(x + 1, 52, 1, lit ? 9 : 3, lit ? "#ffffff" : "#ffe8f0", 0);
        if (on === i) {
          box(x - 1, 50, 8, 1, "#ffffff", 0);
          box(x - 1, 63, 8, 1, "#ffffff", 0);
        }
      }
    });
    // 分かれる光
    for (let i = 0; i < 7; i++) {
      for (let k = 1; k < 4; k++) {
        if ((k + i - Math.floor(f / 2)) % 2) fx(round(44 + (i - 3) * k * 1.9), 40 + k * 2, BAND[i]);
      }
    }
    if (fl) spark(14, 16, 2, "#fff6a8");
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
return spectroscope_16bit;
},
function(){
const ointment_tube_16bit = (() => {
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

  const MET = R("7c8298 a7aec4 d0d6e4 eef1f8 ffffff");
  const GRN = R("0e5a44 17805a 24a66e 4cc88a 8ce6b0");
  const CREAM = R("d8cfa8 efe8c8 fffbe8 ffffff");
  function scene(f, t, ph) {
    const c = (f + 26) % 48;
    const out = c < 32 ? c / 32 : 1;
    const sq = c < 32 ? round(sin(c / 32 * PI) * 2) : 0;
    // 本体(斜め)
    layer(() => {
      xf(0.55, 32, 28);
      poly([[13, 21], [25, 20 + sq], [45, 19], [49, 22], [49, 35], [45, 38], [25, 37 - sq], [13, 36]], MET);
      shape(24, 19, 40, 38, (x, y) => {
        if (y < 20 + sq + (x < 25 ? 1 : 0) || y > 37 - sq) return null;
        return pick(GRN, 1.02 - Math.abs((y - 19) / 19 - 0.28) * 1.45);
      });
      box(29, 24, 4, 10, "#ffffff", 0);
      box(26, 27, 10, 4, "#ffffff", 0);
      seg(42, 22, 42, 35, 0.6, 0.6, GRN[2]);
      cyl(49, 24, 5, 10, MET, true);
      cyl(54, 26, 3, 6, MET, true);
      for (let y = 20; y < 38; y += 2) px(50, Math.min(33, Math.max(24, y)), MET[0]);
    });
    // 巻かれた後端
    layer(() => {
      xf(0.55, 32, 28);
      ell(12, 28.5, 5, 9.5, MET);
      shape(7, 19, 17, 38, (x, y) => {
        const d = Math.hypot((x - 12) / 5, (y - 28.5) / 9.5);
        if (d > 0.9) return null;
        return Math.floor(d * 4.2 + f / 4) % 2 ? MET[1] : null;
      });
    });
    xf();
    // クリーム
    const nx = 53.5, ny = 41.5;
    const pts = [[nx, ny], [56.5, 45], [57, 50], [53, 53], [49, 54], [48, 58], [53, 61], [59, 59]];
    const n = out * (pts.length - 1);
    if (n > 0.2) {
      layer(() => {
        for (let i = 1; i <= Math.ceil(n); i++) {
          const u = Math.min(1, n - i + 1), a = pts[i - 1], b = pts[i];
          seg(a[0], a[1], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3, 3, CREAM);
        }
      });
    }
    // 蓋
    layer(() => {
      poly([[11, 51], [27, 51], [28, 63], [10, 63]], GRN.slice(1));
      cyl(10, 52, 19, 12, GRN);
      ell(19, 51.5, 8.5, 3, GRN.slice(2));
      ell(19, 51.5, 4, 1.4, GRN[0]);
      for (let x = 12; x < 28; x += 3) box(x, 55, 1, 8, GRN[0], 0);
    });
    if (c >= 30 && c < 44) spark(57, 49, c % 6 < 3 ? 2 : 1, "#bff0d8");
    if (f % 24 < 8) spark(34, 14, f % 8 < 4 ? 2 : 1, "#d8f4ff");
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
return ointment_tube_16bit;
},
function(){
const pancreas_organ_16bit = (() => {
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

  const PAN = R("a4520e d27a16 f2a224 ffc440 ffe278 fff4b0");
  const DUCT = R("2e7a50 48a866 7cd08a b8f0b0");
  function scene(f, t, ph) {
    const beat = f % 24;
    const p = beat < 3 ? 1.05 : beat < 6 ? 1.02 : 1;
    fit(0.96 * p, 0, 0);
    const lobes = [
      [17, 41, 11, 11], [20, 52, 8, 8], [26, 37, 10, 10], [33, 39, 10, 10], [40, 35, 10, 9.5],
      [47, 32, 9, 9], [54, 27, 8.5, 8], [60, 23, 6.5, 6], [13, 35, 7, 7], [28, 49, 7, 7]
    ];
    layer(() => {
      for (const [x, y, rx, ry] of lobes) ell(x, y, rx, ry, PAN);
    });
    // 粒立つ表面
    for (let i = 0; i < 34; i++) {
      const b = lobes[i % lobes.length];
      const a = i * 2.4, d = 0.25 + (i % 5) * 0.13;
      const x = b[0] + cos(a) * b[2] * d, y = b[1] + sin(a) * b[3] * d;
      ell(x, y, 2, 1.7, PAN.slice(1));
      px(x + 1, y + 2, PAN[1]);
    }
    // 中を通る管
    const duct = [[16, 49], [19, 43], [26, 42], [34, 40], [41, 36], [49, 33], [55, 27], [61, 23]];
    layer(() => {
      path(duct, 1.9, DUCT.slice(0, 3));
      seg(26, 42, 24, 36, 1, 0.8, DUCT[1]);
      seg(34, 40, 37, 46, 1, 0.8, DUCT[1]);
      seg(41, 36, 39, 29, 1, 0.8, DUCT[1]);
      seg(49, 33, 52, 38, 1, 0.8, DUCT[1]);
      seg(55, 27, 52, 22, 1, 0.8, DUCT[1]);
    });
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const u = (1 - q) * (duct.length - 1), i = Math.min(duct.length - 2, Math.floor(u)), v = u - i;
      ell(duct[i][0] + (duct[i + 1][0] - duct[i][0]) * v, duct[i][1] + (duct[i + 1][1] - duct[i][1]) * v, 1.4, 1.4, "#f0ffd8");
    }
    // 流れ出る滴
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      const x = round(16 - q * 5), y = round(52 + q * q * 13);
      puff(x, y, q < 0.3 ? 1 : 2, "#8fe89a", "#48a866");
      fx(x, y - (q < 0.3 ? 2 : 3), "#8fe89a");
      fx(x - 1, y - 1, "#ffffff");
    }
    ell(16, 36, 2.5, 1.6, "#fffbe0");
    ell(39, 29, 2, 1.2, "#fffbe0");
    if (beat < 8) spark(59, 13, beat < 4 ? 2 : 1, "#ffe278");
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
return pancreas_organ_16bit;
},
function(){
const water_slide_16bit = (() => {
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

  const YEL = R("c27a08 eaa612 ffd022 ffe85a fff8b0");
  const BLU = R("14389a 1e58c8 2c80ea 52aaff a0d8ff");
  const WAT = R("1c88c8 2cb4e4 66d8f4 b4f2ff ffffff");
  const course = [[14, 13], [24, 11], [36, 14], [50, 17], [57, 23], [52, 30], [38, 31], [24, 33], [16, 39], [20, 46], [30, 49], [42, 50], [50, 56]];
  const at = q => {
    const u = q * (course.length - 1), i = Math.min(course.length - 2, Math.floor(u)), v = u - i;
    const a = course[i], b = course[i + 1];
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
  };
  function scene(f, t, ph) {
    fit(0.89, 0, 1);
    // 支柱
    for (const [x, y] of [[12, 14], [55, 26], [18, 40]]) {
      layer(() => {
        cyl(x, y, 4, 61 - y, R("6a7490 98a4c0 ccd6ea f0f4ff"));
      });
    }
    // プール
    layer(() => {
      ell(38, 58, 28, 8, BLU);
      ell(38, 56.5, 25, 5.6, WAT.slice(1, 4));
      for (let i = 0; i < 5; i++) {
        const x = 17 + i * 9 + sin(ph * 2 + i) * 2;
        seg(x, 56 + (i % 2) * 3, x + 4, 56 + (i % 2) * 3, 0.5, 0.5, WAT[3]);
      }
    });
    // 滑り台
    for (let i = 0; i < course.length - 1; i++) {
      const a = course[i], b = course[i + 1];
      layer(() => {
        seg(a[0], a[1], b[0], b[1], 5, 5, i % 2 ? BLU.slice(1) : YEL);
      });
    }
    // 流れる水
    for (let k = 0; k < 60; k++) {
      const q = k / 60;
      const [x, y] = at(q);
      const m = ((k - f) % 6 + 6) % 6;
      ell(x, y - 1.5, 1.8, 1.4, m < 2 ? "#ffffff" : m < 4 ? WAT[2] : WAT[1]);
    }
    // 浮き輪と子ども
    const q = ((f + 14) % 48) / 36;
    if (q <= 1) {
      const [x, y] = at(q);
      layer(() => {
        ell(x, y - 8, 4.2, 4, R("c07448 e8a070 ffcca0 ffe4c4"));
        ell(x, y - 10.5, 4.4, 2.2, "#6a3420");
        ell(x, y - 2, 7.5, 4, R("a01830 d82c44 ff5468 ff98a0"));
        seg(x - 5, y - 3, x - 3, y - 3, 1.2, 1.2, "#ffffff");
        seg(x + 3, y - 3, x + 5, y - 3, 1.2, 1.2, "#ffffff");
      });
      px(x - 2, y - 8, K); px(x + 2, y - 8, K);
      px(x, y - 6, "#8a3028");
    }
    // 水しぶき
    const s = (f + 14) % 48;
    const big = s >= 34 ? (s - 34) / 14 : -1;
    for (let k = 0; k < 9; k++) {
      const a = PI + (k + 0.5) / 9 * PI;
      const q2 = big >= 0 ? big : (t * 4 + k / 9) % 1;
      const d = big >= 0 ? 5 + q2 * 13 : 3 + q2 * 6;
      const x = 51 + cos(a) * d, y = 57 + sin(a) * d * 0.9 + q2 * q2 * (big >= 0 ? 8 : 4);
      puff(x, y, big >= 0 ? 2.2 * (1 - q2) + 0.5 : 0.8, "#ffffff", "#8ee4fa");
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
return water_slide_16bit;
},
function(){
const massage_chair_16bit = (() => {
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

  const LTH = R("120e1a 221d30 38324c 565070 827ca0");
  const WHT = R("9aa2ba c4ccde e6eaf4 fafbff ffffff");
  function scene(f, t, ph) {
    fit(0.95);
    const sq = round((sin(ph * 2) + 1) * 1.2);
    // 外殻(白)
    layer(() => {
      poly([[20, 6], [46, 6], [54, 14], [53, 46], [14, 46], [13, 14]], WHT);
    });
    // 背もたれの黒革
    layer(() => {
      box(21, 9, 25, 34, LTH, 6);
      box(25, 6, 17, 11, LTH.slice(1), 4);
      seg(33.5, 20, 33.5, 40, 0.6, 0.6, LTH[0]);
    });
    seg(28, 9, 38, 9, 0.6, 0.6, LTH[4]);
    // もみ玉の波
    for (let i = 0; i < 4; i++) {
      const y = 21 + i * 6;
      const w = sin(ph * 3 - i * 1.3);
      const r = 2 + (w + 1) * 0.9;
      for (const x of [28, 39]) {
        ell(x, y, r, r * 0.85, w > 0.3 ? R("2a5ac8 3c8cf0 70c0ff c8f0ff") : LTH.slice(2));
      }
    }
    // 座面
    layer(() => {
      box(18, 40, 31, 10, LTH, 3);
    });
    // 脚部
    layer(() => {
      box(19, 49, 29, 17, WHT, 4);
      box(22 + sq, 50, 11 - sq, 14, LTH, 3);
      box(34, 50, 11 - sq, 14, LTH, 3);
      seg(23 + sq, 55, 30, 55, 0.6, 0.6, LTH[0]);
      seg(36, 55, 43 - sq, 55, 0.6, 0.6, LTH[0]);
    });
    // 肘掛け
    for (const [x, s] of [[7, 1], [48, -1]]) {
      layer(() => {
        box(x, 31, 13, 26, WHT, 5);
        box(x + 2, 30, 9, 9, LTH.slice(1), 4);
        seg(x + 6 + s * 2, 42, x + 6 + s * 2, 52, 0.7, 0.7, WHT[1]);
      });
    }
    box(52, 41, 5, 7, "#2a3a60", 1);
    px(53, 43, f % 16 < 8 ? "#50ff90" : "#287050");
    px(55, 43, "#ffcc40");
    // 効きを示す波線
    for (let k = 0; k < 2; k++) {
      const q = (t * 3 + k / 2) % 1;
      if (q > 0.8) continue;
      for (const s of [-1, 1]) {
        const x = round(33.5 + s * (25 + q * 5)), y = 16 + k * 3;
        for (let j = 0; j < 7; j++) fx(x + (j % 4 < 2 ? 0 : s), y + j, "#ffb84a");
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
return massage_chair_16bit;
}
]);
