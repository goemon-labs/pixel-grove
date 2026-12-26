window.pixelBatch("5571-hi",[
function(){
const speed_skate_hi = (() => {
  // スピードスケートの滑走　12fps・48コマ
  const N = 48, Z = 2.24;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const suit = ramp("5c0c10 8c1c14 cc3018 f8581c ff8a30 ffc058 ffe4a0", 24);
  const navy = ramp("080c2c 101c4c 1e3484 3458c0 6c94e8 b0ccff");
  const skin = ramp("b06c54 e8a47c ffd2a8 ffe8cc", 14);
  const steel = ramp("50587c 70789c aab4d0 e4ecfa ffffff");
  const ice = ramp("5c98cc 7cb8e8 c0e4fa e4f6ff ffffff");
  const W = hex("#ffffff"), x1 = hex("#7cb8e8"), y1 = hex("#c0e4fa"), m = hex("#70789c"), lip = hex("#8c1c14");

  function scene(fr) {
    const ph = fr * Math.PI * 2 / 24 + Math.PI / 2;
    const s = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 1.6;
    const hip = [28, 33 + bob], sho = [45, 27 + bob];
    still("ice", () => {
      ell(34, 61, 31, 4, ice, (x, y) => (vn(x * 0.25, y * 2.2) - 0.5) * 0.3 + 0.04);
      seg(14, 61.6, 30, 62.4, 0.25, 0.25, ice[6]);
      seg(38, 60, 58, 61, 0.25, 0.25, ice[6]);
    });
    for (let k = 0; k < 5; k++) {
      const x = 62 - ((fr * 3 + k * 13) % 56);
      rect(x, 60 + (k % 3), 5, 0.6, W);
    }
    const leg = (e, near) => {
      const foot = [38 - e * 29, 54 - e * 6];
      const knee = [42 - e * 20, 45 + bob - e * 1];
      const dim = near ? 0.04 : -0.16;
      grp(() => {
        seg(hip[0], hip[1] + 1, knee[0], knee[1], 6, 3.8, (x, y, X, Y, t, v) => y < 38 + bob ? pick(suit, v * 0.7 + dim + 0.06, X, Y) : pick(navy, v * 0.7 + dim, X, Y));
        seg(knee[0], knee[1], foot[0], foot[1], 3.4, 2.2, navy, () => dim);
        seg(knee[0] - 1, knee[1] + 1, foot[0] - 1, foot[1], 0.45, 0.45, navy[near ? 15 : 11]);
      });
      grp(() => {
        seg(foot[0] - 1, foot[1], foot[0] + 4, foot[1] + 1, 2.8, 2, suit, () => dim);
        for (let k = 0; k < 3; k++) seg(foot[0] + k * 1.2, foot[1] - 1.8 + k * 0.3, foot[0] + 0.6 + k * 1.2, foot[1] - 0.4 + k * 0.3, 0.25, 0.25, steel[near ? 17 : 10]);
      });
      grp(() => {
        rect(foot[0] - 5, foot[1] + 4, 14, 2, (x, y, X, Y) => pick(steel, (y < foot[1] + 4.6 ? 0.86 : 0.5) + (Math.abs(x - foot[0] - 2) < 1.4 ? 0.2 : 0), X, Y));
        rect(foot[0] - 1, foot[1] + 2, 2, 2, steel[5]);
        rect(foot[0] + 4, foot[1] + 2, 2, 2, steel[5]);
      });
    };
    const arm = (swing, near) => {
      const elbow = [sho[0] - 8 + swing * 9, sho[1] + 7 - Math.abs(swing) * 5];
      const hand = [elbow[0] - 6 + swing * 12, elbow[1] + 4 - swing * swing * 7 - (swing < 0 ? 5 * -swing : 0)];
      const dim = near ? 0.06 : -0.2;
      grp(() => {
        seg(sho[0] - 1, sho[1] + 1, elbow[0], elbow[1], 3.8, 2.6, suit, () => dim);
        seg(elbow[0], elbow[1], hand[0], hand[1], 2.6, 1.9, suit, () => dim + 0.08);
      });
      grp(() => ell(hand[0], hand[1], 2.6, 2.6, navy, () => near ? 0.06 : -0.14));
    };
    const a = 0.5 + 0.5 * s;
    arm(-s, false);
    leg(1 - a, false);
    grp(() => {
      seg(hip[0], hip[1], sho[0], sho[1], 8, 7.5, (x, y, X, Y, t, v) => {
        // 張りのある競技服の光沢
        const q = (y - hip[1]) + (x - hip[0]) * 0.35;
        const sheen = Math.abs(q + 3.6 - Math.sin(t * 6) * 0.8) < 0.8 ? 0.16 : 0;
        return pick(suit, v * 0.76 + 0.06 - q * 0.012 + sheen, X, Y);
      });
      seg(hip[0] + 2, hip[1] + 4, sho[0] - 1, sho[1] + 4, 1.7, 1.7, navy, () => 0.04);
      seg(hip[0] + 1, hip[1] - 1, sho[0] - 3, sho[1] - 2, 0.55, 0.55, W);
      seg(hip[0] + 2, hip[1] + 0.6, sho[0] - 4, sho[1] - 0.4, 0.3, 0.3, suit[19]);
      ell(hip[0], hip[1] + 1, 7, 6.5, navy, () => -0.02);
    });
    leg(a, true);
    const hx = 52, hy = 20 + bob;
    grp(() => {
      ell(hx, hy, 9, 8.5, suit, (x, y) => Math.abs(Math.hypot(x - hx + 2, y - hy + 2) - 6) < 0.5 ? 0.14 : 0.02);
      seg(hx - 8, hy - 2, hx - 3, hy - 7, 0.7, 0.7, W);
      seg(hx - 3, hy - 7, hx + 2, hy - 7.8, 0.7, 0.5, W);
      seg(hx - 7, hy + 2, hx - 3, hy - 3, 0.6, 0.4, navy[10]);
    });
    grp(() => {
      ell(hx + 3.5, hy + 2.5, 5.5, 4.8, skin, () => 0.1);
      grp(() => {
        shape(hx + 0.6, hy - 1.4, hx + 9.4, hy + 1.8, (x, y, X, Y) => {
          if (y > hy + 1.8 - Math.max(0, x - hx - 7) * 0.5) return 0;
          return pick(navy, 0.74 - (y - hy + 1) * 0.2 + (Math.abs(x - y - (hx - hy) - 6) < 0.7 ? 0.3 : 0), X, Y);
        });
        dot(hx + 7, hy - 0.8, W, 2);
      });
      seg(hx + 6, hy + 5, hx + 7.8, hy + 4.8, 0.35, 0.35, lip);
      dot(hx + 8.2, hy + 2.6, skin[4], 2);
    });
    arm(s, true);
    for (let k = 0; k < 16; k++) {
      const p = ((fr + k * 3) % 12) / 12;
      const x = 24 - p * 20 + (k % 4) * 2, y = 58 - Math.sin(p * Math.PI) * (4 + (k % 5) * 3);
      if (k % 3 === 0) puff(x, y, 1.2, ice, x1);
      else glint(x, y, k % 2 ? x1 : m);
      glint(x + 2, y + 1.6, y1, 1);
    }
    for (let k = 0; k < 3; k++) {
      const x = 16 - ((fr * 2 + k * 4) % 12);
      for (let i = 0; i < 14; i++) glint(x + i * 0.5, 16 + k * 7, i < 6 ? y1 : x1, i > 3 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return speed_skate_hi;
},
function(){
const bobotie_hi = (() => {
  // 南アフリカのボボティ　12fps・48コマ
  const N = 48, Z = 2.26;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const dish = ramp("0c2c48 17567c 2484a8 50b4cc a8e4ec");
  const china = ramp("8c92ac c8d4e4 eef4fa ffffff");
  const meat = ramp("2c100c 4a1c14 7c3418 a85424 d07c30 eca050");
  const egg = ramp("8c4c08 d8860c f4ac18 ffcc30 ffe46c fff4b0 fffce0", 24);
  const leafR = ramp("123418 245c2c 3c8438 72b04c b4dc80");
  const W = hex("#ffffff"), s1 = hex("#fff4b0"), y1 = hex("#8c92ac"), n1 = hex("#eef4fa");

  function base() {
    grp(() => ell(34, 47, 31, 16, dish, (x, y) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.08));
    grp(() => {
      ell(34, 43, 30, 14, dish, () => 0.14);
      ell(34, 43, 28, 12.8, china, () => -0.06);
      ell(34, 43, 25, 11, dish, (x, y) => (y - 43) * 0.012 - 0.3);
      for (let k = 0; k < 28; k++) {
        const a = k * Math.PI / 14;
        dot(34 + Math.cos(a) * 26.6, 43 + Math.sin(a) * 12, dish[8], 2);
      }
    });
    grp(() => {
      ell(34, 43, 23, 11, meat, (x, y, X, Y) => (vn(x * 1.2, y * 1.2) - 0.5) * 0.7);
      for (let i = 0; i < 70; i++) {
        const x = 13 + h2(i, 1) * 42, y = 42 + h2(i, 2) * 11;
        const nx = (x - 34) / 21.5, ny = (y - 43) / 10;
        if (nx * nx + ny * ny < 1) {
          ell(x, y, 1.3, 0.9, meat, () => (i % 3) * 0.12 - 0.08);
          if (i % 9 === 0) dot(x, y - 1, egg[10], 2);
        }
      }
    });
    grp(() => {
      ell(34, 39, 22.5, 10.5, egg, () => -0.3);
      ell(34, 37.5, 22, 10, egg, (x, y) => (vn(x * 0.55, y * 0.9) - 0.5) * 0.16 + (vn(x * 1.8, y * 1.8) - 0.5) * 0.08);
      // 焼き色
      for (const [x, y, rx] of [[22, 36, 4], [44, 40, 5], [38, 32, 3], [27, 43, 3], [50, 35, 2.5]]) {
        shape(x - rx - 1, y - rx, x + rx + 1, y + rx, (px, py, X, Y) => {
          const d = Math.hypot((px - x) / rx, (py - y) / (rx * 0.56)) + (vn(px * 1.3, py * 1.3) - 0.5) * 0.7;
          return d > 1 ? 0 : pick(egg, d < 0.45 ? 0.12 + d * 0.2 : d < 0.75 ? 0.24 : 0.4, X, Y);
        });
      }
    });
  }
  function leaf(x, y, a, len) {
    grp(() => {
      xf(a, x, y);
      poly([[x - len, y], [x - len * 0.7, y - 2.6], [x - len * 0.3, y - 4], [x + len * 0.3, y - 3.5], [x + len * 0.7, y - 1.8], [x + len, y], [x + len * 0.7, y + 1.8], [x + len * 0.3, y + 3.5], [x - len * 0.3, y + 4], [x - len * 0.7, y + 2.6]],
        (px, py, X, Y) => pick(leafR, (py < y ? 0.68 : 0.42) - (px - x) / len * 0.1 - Math.abs(py - y) * 0.025 + (vn(px * 1.6, py * 1.6) - 0.5) * 0.1, X, Y));
      seg(x - len - 2, y, x + len * 0.75, y, 0.4, 0.3, leafR[3]);
      for (const d of [-5, -2, 1, 4]) {
        seg(x + d, y, x + d + 2.6, y - 2.4, 0.25, 0.2, leafR[16]);
        seg(x + d, y, x + d + 2.6, y + 2.4, 0.25, 0.2, leafR[5]);
      }
      xf();
    });
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    still("base", base);
    [[30, 34, 0], [47, 36, 16], [20, 41, 32], [35, 43, 8]].forEach(([x, y, k]) => {
      const p = ((f + k) % 24) / 24;
      if (p < 0.75) {
        const r = 1.2 + p * 3;
        grp(() => {
          ell(x, y - p * 1.5, r, r * 0.75, egg, () => 0.04);
          dot(x - r * 0.35, y - p * 1.5 - r * 0.3, W, p > 0.3 ? 3 : 2);
        }, egg[5]);
      } else {
        for (const d of [-1, 1]) {
          glint(x + d * 4, y - 3, s1);
          glint(x + d * 2.4, y - 4, s1, 1);
        }
      }
    });
    still("leafA", () => leaf(30, 37, -0.5, 9), null);
    still("leafB", () => leaf(41, 37, 0.45, 8), null);
    for (let k = 0; k < 3; k++) {
      const x0 = 19 + k * 15, top = k === 1 ? 6 : 11;
      for (let y = top; y <= 26; y += 0.45) {
        const m = (y + f + k * 5) % 16;
        if (m > 11) continue;
        const x = x0 + Math.sin(y * 0.45 + ph * 4 + k * 2) * 2.4;
        const thin = m < 2 || m > 9;
        if (!thin) glint(x - 0.8, y, y1);
        glint(x, y, n1);
        if (!thin) glint(x + 0.8, y, n1);
        glint(x + (thin ? 0.8 : 1.6), y, y1);
      }
    }
    if (f % 24 < 8) sparkle(10, 40, 2.4, n1, W);
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return bobotie_hi;
},
function(){
const egg_cooker_hi = (() => {
  // 蒸気のゆで卵器　12fps・48コマ
  const N = 48, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const teal = ramp("0c4450 14606c 1f8c94 38b8b8 72dcd4 c0f8ec ecfffa", 24);
  const glass = ramp("9cc8e8 b8dcf4 d4ecfa eef9ff ffffff");
  const shellR = ramp("8c6448 b89470 dcbc94 f6e0bc fff2dc fffcf4", 22);
  const metal = ramp("3c4060 565a76 9ca2bc e0e6f4 ffffff");
  const lampOn = ramp("a81818 ff3c30 ffa040 ffe050 fff8c0");
  const lampOff = ramp("3c0c18 7c2430 a84048");
  const steam = ramp("b8d8f0 d4ecfa ffffff", 8);
  const W = hex("#ffffff"), vc = hex("#9cc8e8"), Yc = hex("#ffe050"), Rc = hex("#ff3c30");

  function egg(x, y, j) {
    ell(x, y + j, 5.6, 7, shellR, (px, py, X, Y) => (h2(X, Y - (j * 3 | 0)) > 0.93 ? -0.09 : 0) + 0.02);
    ell(x - 2.2, y - 3.2 + j, 1, 1.6, W);
  }

  function scene(f) {
    const on = f % 24 < 14;
    still("dome", () => {
      shape(9, 11, 59, 44, (x, y, X, Y) => {
        const nx = (x - 34) / 24.5, ny = (y - 41) / 28;
        const d = nx * nx + ny * ny;
        if (y > 42 || d > 1) return 0;
        if (d > 0.93) return pick(glass, 0.14 - nx * 0.1, X, Y);
        return pick(glass, 0.72 - (d > 0.8 ? 0.2 : 0) - nx * 0.14 - ny * 0.04, X, Y);
      });
    });
    const jig = x => Math.floor((f + x) / 3) % 8 === 0 ? -1 : 0;
    for (const [x, y] of [[24, 29], [34, 26], [44, 29]]) grp(() => egg(x, y, jig(x)), shellR[3]);
    still("tray", () => ell(34, 41, 23, 5, metal, (x, y) => (vn(x * 0.25, y * 3) - 0.5) * 0.14));
    for (const [x, y] of [[17, 34], [28, 36], [40, 36], [51, 34]]) grp(() => egg(x, y, jig(x)), shellR[3]);
    still("lip", () => {
      shape(10, 39, 58, 46, (x, y, X, Y) => {
        const k = (x - 34) / 24;
        if (Math.abs(k) > 1) return 0;
        const top = 39 + 3 * Math.sqrt(1 - k * k);
        return y >= top - 0.5 && y < top + 2.6 ? pick(metal, (y < top + 0.6 ? 0.9 : 0.6) - k * 0.22, X, Y) : 0;
      });
    });
    // ふたの反射
    for (let a = 3.35; a < 4.35; a += 0.02) glint(34 + Math.cos(a) * 21.5, 41 + Math.sin(a) * 25, W, a > 3.6 && a < 4.1 ? 3 : 2);
    for (let a = 3.5; a < 4.0; a += 0.02) glint(34 + Math.cos(a) * 18.5, 41 + Math.sin(a) * 22, vc);
    for (let a = 5.5; a < 6.0; a += 0.02) glint(34 + Math.cos(a) * 21.5, 41 + Math.sin(a) * 25, vc);
    still("body", () => {
      grp(() => {
        shape(9, 43, 59, 63, (x, y, X, Y) => {
          const k = (x - 34) / 25;
          if (Math.abs(k) > 1) return 0;
          const curve = Math.sqrt(1 - k * k);
          const top = 42 + 4 * curve, bot = 58 + 4 * curve;
          if (y < top || y > bot) return 0;
          if (y < top + 1.6) return pick(teal, 0.9 - k * 0.14, X, Y);
          let v = lum(k * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - k * k * 0.88))) * 0.82 + 0.1;
          if (Math.abs(k + 0.6) < 0.06) v += 0.24;
          if (y > bot - 2.4) v -= 0.22;
          if (Math.abs(y - (bot - 2.8)) < 0.35) v += 0.3;
          return pick(teal, v, X, Y);
        });
      });
      grp(() => {
        rect(24, 51, 21, 9, (x, y, X, Y) => pick(metal, 0.86 - (y - 51) * 0.04, X, Y));
        rect(25, 52, 19, 7, (x, y, X, Y) => pick(metal, 0.3 - (y - 52) * 0.02, X, Y));
      });
    });
    grp(() => {
      ell(30, 55.5, 3.2, 3.2, metal, () => 0.1);
      ell(30, 55.5, 2.4, 2.4, on ? lampOn : lampOff, () => on ? 0.16 : 0);
      dot(29, 54.4, on ? W : Rc, 2);
    });
    for (let k = 0; k < 3; k++) rect(36, 53 + k * 2, 7, 0.8, metal[11]);
    if (on) {
      for (const [dx, dy] of [[-5, 0], [0, -4.6], [0, 4.6], [4.6, -3.4]]) {
        glint(30 + dx, 55.5 + dy, Yc);
        glint(30 + dx * 0.86, 55.5 + dy * 0.86, Yc, 1);
      }
    }
    grp(() => {
      cyl(29, 9, 11, 6, teal);
      rect(32, 9.8, 5, 1.8, teal[1]);
      seg(29, 14.4, 39, 14.4, 0.4, 0.4, teal[5]);
    });
    for (let k = 0; k < 6; k++) {
      const p = ((f + k * 8) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      puff(34 + side * p * 18 + Math.sin(p * 8 + k) * 2, 8 - Math.sin(p * Math.PI) * 3 + p * 5, 1.2 + p * 2.6, steam, vc);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return egg_cooker_hi;
},
function(){
const ink_cartridge_hi = (() => {
  // 万年筆の替えインク筒　12fps・48コマ
  const N = 48, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const glass = ramp("5878a0 6c8cb4 a8c4e0 d8e8f8 f0f8ff ffffff");
  const inkR = ramp("060c3c 0c1864 1a2ea8 2a54e0 5c8cfa a4c4ff");
  const metal = ramp("3c4060 565a76 9ca2bc e0e6f4 ffffff");
  const W = hex("#ffffff"), c1 = hex("#2a54e0"), d1 = hex("#5c8cfa"), e1 = hex("#a4c4ff");

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const tube = (id, x, y, h, level, neckDown, bubbles) => {
      grp(() => {
        still("glass" + id, () => {
          ell(x, y + 3, 7.4, 4, glass, () => 0.06);
          ell(x, y + h - 3, 7.4, 4, glass, () => -0.08);
          rect(x - 7, y + 3, 14.6, h - 6, (px, py, X, Y) => {
            const u = (px - x) / 7.4;
            let v = 0.68 - u * 0.12;
            if (Math.abs(u) > 0.78) v -= 0.3;
            if (Math.abs(u - 0.6) < 0.07) v += 0.3;
            return pick(glass, v, X, Y);
          });
        }, null);
        const top = y + level;
        shape(x - 5, top - 1, x + 5, y + h - 2, (px, py, X, Y) => {
          const w = top + Math.sin(px * 0.6 + ph * 3 + x) * 0.8;
          if (py < w) return 0;
          if (py > y + h - 4 && Math.hypot((px - x) / 5.4, (py - y - h + 4) / 2.6) > 1) return 0;
          if (py < w + 1.3) return pick(inkR, 0.92 - (px - x) * 0.02, X, Y);
          const u = (px - x) / 5.2;
          let v = 0.46 - u * 0.24 - u * u * 0.12 - (py - w) / h * 0.14;
          if (Math.abs(u + 0.55) < 0.12) v += 0.22;
          if (u > 0.82) v += 0.16;
          return pick(inkR, v, X, Y);
        });
        if (bubbles) {
          for (let k = 0; k < 4; k++) {
            const p = ((f + k * 12) % 48) / 48;
            const by = y + h - 6 - p * (h - level - 8);
            const bx = x + Math.sin(p * 10 + k * 2) * 2;
            const r = k % 2 ? 1.5 : 2.2;
            ell(bx, by, r, r, inkR[19]);
            ell(bx + 0.25, by + 0.25, r * 0.62, r * 0.62, inkR[11]);
            dot(bx - r * 0.45, by - r * 0.45, W, 2);
          }
        }
        seg(x - 4.2, y + 5, x - 4.2, y + h - 8, 0.45, 0.45, W);
        seg(x - 4.2, y + h - 6, x - 4.2, y + h - 4.6, 0.45, 0.45, W);
        seg(x - 2.8, y + 6, x - 2.8, y + 11, 0.22, 0.22, glass[18]);
      });
      grp(() => {
        still("cap" + id, () => {
          const groove = (px, py) => ((px % 1.4) + 1.4) % 1.4 < 0.4 ? -0.12 : 0;
          if (neckDown) {
            grp(() => cyl(x - 5, y + h - 1, 11, 4, metal, groove));
            grp(() => cyl(x - 3, y + h + 3, 7, 4, metal));
          } else {
            grp(() => cyl(x - 5, y - 2, 11, 4, metal, groove));
            grp(() => {
              cyl(x - 3, y - 6, 7, 4, metal);
              ell(x, y - 6, 2.6, 1.5, metal, () => 0.2);
              ell(x, y - 6, 1.2, 0.7, metal, () => -0.4);
            });
          }
        }, null);
      });
    };
    tube("a", 12, 27, 34, 8, false, false);
    tube("b", 56, 27, 34, 13, false, false);
    tube("c", 34, 5, 34, 12, true, true);
    const t = f % 24;
    if (t < 8) {
      const r = 1 + t * 0.25;
      grp(() => {
        ell(34, 46 + r, r, r + 0.4, inkR, () => 0.16);
        dot(34 - r * 0.45, 46 + r * 0.6, e1, 2);
      });
    } else if (t < 16) {
      const y = 49 + (t - 8) * (t - 8) * 0.18;
      grp(() => {
        ell(34, y, 2.6, 2.8, inkR, () => 0.12);
        poly([[34, y - 5.4], [36.2, y - 1], [31.8, y - 1]], (px, py, X, Y) => pick(inkR, 0.64 - (px - 34) * 0.14, X, Y));
        dot(33, y - 1, W, 2);
      });
    }
    const splash = t >= 16 && t < 21;
    const big = splash ? 1.5 : 0;
    grp(() => {
      ell(34, 61, 8 + big, 3, inkR, (x, y) => Math.abs(Math.hypot((x - 34) / 6, (y - 61) / 2) - 0.6 - (splash ? (t - 16) * 0.08 : 0)) < 0.12 ? 0.3 : 0.02);
      dot(31, 60, e1, 3);
    });
    if (splash) {
      const s = t - 15;
      for (const d of [-1, 1]) {
        glint(34 + d * (4 + s), 59 - s + s * s * 0.15, c1, 3);
        glint(34 + d * (2 + s), 58 - s * 1.6 + s * s * 0.2, d1);
      }
    }
    if (f % 16 < 6) sparkle(20, 13, 2.2, d1, e1);
    if (f % 16 > 8) sparkle(49, 9, 2.2, d1, e1);
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return ink_cartridge_hi;
},
function(){
const road_stud_hi = (() => {
  // 夜道の自発光びょう　12fps・48コマ
  const N = 48, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const road = ramp("1a1a2a 26263a 3a3a52 50506c 6c6c8a 8a8aa6");
  const metal = ramp("30344c 4c5070 7c82a4 b0b8d4 dce4f4 ffffff", 24);
  const paintY = ramp("a87810 f8c828 fff4a8");
  const lampOn = ramp("c44c10 ff7c14 ffb030 ffe468 fff6c0");
  const lampOff = ramp("3c140c 7c2c10 c44c10 e87028");
  const lampHit = ramp("ffb030 ffe468 fff4a8 ffffff");
  const W = hex("#ffffff"), uc = hex("#ffb030"), tc = hex("#ff7c14"), yc = hex("#f8c828"), Yc = hex("#fff4a8"), vc = hex("#ffe468");

  function ground() {
    grp(() => {
      shape(3, 30, 65, 63, (x, y, X, Y) => {
        const nx = (x - 34) / 31, ny = (y - 45) / 17;
        if (Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.6) > 1) return 0;
        // アスファルトの砕石
        const n = h2(x * 1.3 | 0, y * 1.3 | 0);
        let v = 0.36 + (vn(x * 0.9, y * 0.9) - 0.5) * 0.3 - nx * 0.06 - ny * 0.08;
        if (n > 0.87) v += 0.3;
        else if (n < 0.14) v -= 0.22;
        return pick(road, v, X, Y);
      });
      for (const [x0, x1] of [[4, 9], [59, 64]]) {
        rect(x0, 43, x1 - x0 + 1, 4, (x, y, X, Y) => pick(paintY, (y < 45 ? 0.72 : 0.44) + (vn(x * 2, y * 2) - 0.5) * 0.4, X, Y));
      }
    });
    grp(() => ell(34, 47, 24, 12, metal, () => -0.26));
    grp(() => {
      ell(34, 44, 23, 11.5, metal, (x, y) => (vn(x * 0.3, y * 2.4) - 0.5) * 0.1);
      shape(11, 28, 57, 45, (x, y, X, Y) => {
        const nx = (x - 34) / 19, ny = (y - 42) / 16;
        const d = nx * nx + ny * ny;
        if (y > 42.5 || d > 1) return 0;
        let v = lum(nx, ny, Math.sqrt(1 - d));
        v += Math.sin(Math.hypot(x - 34, (y - 42) * 1.2) * 2.6) * 0.04;
        if (d > 0.88) v += nx < 0 ? 0.18 : -0.12;
        return pick(metal, v, X, Y);
      });
    });
    grp(() => poly([[20, 39], [25, 33], [43, 33], [48, 39], [46, 49], [22, 49]], (x, y, X, Y) => pick(metal, (y < 36 ? 0.34 : 0.18) - (x - 34) * 0.008, X, Y)));
    for (const [x, y] of [[15, 45], [53, 45], [34, 53], [22, 51], [46, 51]]) {
      grp(() => {
        ell(x, y, 1.7, 1.5, metal, () => 0.06);
        seg(x - 0.8, y + 0.5, x + 0.8, y - 0.5, 0.25, 0.25, metal[4]);
      }, metal[5]);
    }
  }

  function scene(f) {
    const beam = f >= 28 && f < 42;
    const full = f >= 31 && f < 39;
    const on = f % 12 < 7;
    still("ground", ground);
    grp(() => {
      poly([[23, 39], [26, 36], [42, 36], [45, 39], [43, 46], [25, 46]], (x, y, X, Y) => {
        const d = Math.hypot((x - 34) / 11, (y - 41) / 6);
        const u = (((x + 0.5) % 4) + 4) % 4;
        const lens = u < 0.6 ? -0.22 : u < 1.6 ? 0.1 : 0;
        if (full) return pick(lampHit, 1.05 - d * 0.6 + lens, X, Y);
        if (on) return pick(lampOn, 0.95 - d * 0.62 + lens, X, Y);
        return pick(lampOff, (y < 39 ? 0.6 : 0.36) - d * 0.14 + lens, X, Y);
      });
      seg(27, 38, 32, 38, 0.4, 0.4, full || on ? W : uc);
    });
    if (on && !beam) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1]]) {
        for (let k = 0; k < 8; k++) {
          const r = 20 + k * 0.5 + (f % 12 < 3 ? 0 : 1);
          glint(34 + dx * r, 35 + dy * r * (dx ? 0.7 : 0.95), k < 4 ? uc : tc, k < 5 ? 3 : 2);
        }
      }
      sparkle(28, 39, 1.2, vc, W);
    }
    if (beam) {
      const u = (f - 28) / 14;
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 15; i += 0.5) {
          const x = 4 + i + k * 5, y = 4 + i * 1.1 - k;
          if (y > 2 && (i + f * 2) % 7 < 5) {
            glint(x, y, yc);
            glint(x + 0.8, y, Yc);
          }
        }
      }
      if (full) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          const len = (i % 2 ? 13 : 21) - (f % 2) * 2;
          for (let k = 9; k <= len + 6; k += 0.45) {
            const x = 34 + Math.cos(a) * k * 1.25, y = 41 + Math.sin(a) * k;
            if (y > 3 && y < 64 && x > 2 && x < 65) {
              glint(x, y, k > len ? yc : Yc, k > len + 3 ? 1 : 2);
              if (k < len - 3) glint(x + 0.7, y, W);
            }
          }
        }
        sparkle(34, 33, 5, Yc, W);
      }
      sparkle(15 + u * 40, 35 - Math.sin(u * Math.PI) * 4, full ? 4 : 2.2, Yc, W);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return road_stud_hi;
},
function(){
const pixiu_hi = (() => {
  // 財を食べる瑞獣ひきゅう　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const scale = (x, y) => {
    const row = y >> 2, ox = (x + (row & 1) * 3) % 6;
    const dy = y & 3, edge = Math.abs(ox - 2.5);
    return dy === 3 && edge < 2 ? -0.16 : dy === 2 && edge >= 2 ? -0.14 : dy === 0 && edge < 1.5 ? 0.11 : 0;
  };
  const JADE = M(["#0d3f38", "#17664f", "#27926a", "#4cc186", "#8fe6ac", "#d6fbdc"], scale);
  const JADES = M(["#0d3f38", "#17664f", "#27926a", "#4cc186", "#8fe6ac", "#d6fbdc"], T.grain(1.2));
  const JADED = M(["#08302c", "#0d3f38", "#17664f", "#27926a"], scale);
  const GOLD = M(["#8a4f14", "#c9861c", "#f5bb32", "#ffe36b", "#fff7bd"], T.metal(30, 0.8));
  const MANE = M(["#7a4210", "#b97418", "#eeab2a", "#ffd95c", "#fff3ae"], T.fur(55, 1.1));
  const WING = M(["#0f4a48", "#1b6f66", "#35a58c", "#66d2ae", "#aef0cf", "#e8fff0"], T.grain(1));
  const RED = M(["#4a0a22", "#7a1630", "#a82840"]);
  const TONGUE = M(["#a82c48", "#e8566a", "#ff98a0"]);
  const EYE = M(["#d8b878", "#fff0c8", "#ffffff"]);
  const g1 = hex("#c9861c"), g2 = hex("#8a4f14"), gl = hex("#fff7bd"), gm = hex("#f5bb32");
  const wd = hex("#1b6f66"), wl = hex("#aef0cf");
  function coin(x, y, w) {
    layer(() => {
      ell(x, y, w, 3.6, GOLD);
      if (w > 2) { ell(x, y, w * 0.7, 2.5, M(["#a8701a", "#e0a428", "#ffd850"])); rect(x, y - 1.2, 1, 3, g2, 0, 0); line(x - 0.4, y - 1.5, x - 0.4, y + 1.2, gl, 1); }
    });
  }
  function scene(f) {
    const p = f / N, wag = Math.sin(p * TAU * 2);
    const gulp = f % 16, full = gulp >= 9 ? Math.sin((gulp - 9) / 7 * Math.PI) : 0;
    const tx = 8.5 + wag * 1.5, ty = 27 - Math.abs(wag) * 2;
    layer(() => { path([[18, 52], [12, 51], [8, 47], [7, 41], [tx - 0.3, 37], [tx + 1, 34], [tx + 2, ty]], 3.2, 2, JADE); });
    layer(() => {
      ell(tx + 3, ty - 2, 4.5, 5, MANE);
      ell(tx + 5.2, ty - 6, 2, 3.2, MANE, 0.5);
      ell(tx + 0.6, ty - 5, 1.6, 2.8, MANE, -0.4);
      for (let k = 0; k < 3; k++) path([[tx + 1 + k * 1.6, ty + 1], [tx + 2 + k * 1.8, ty - 3], [tx + 4 + k * 1.5, ty - 6 + k]], 0.25, 0.2, gl);
    });
    layer(() => { seg(34, 46, 36, 59, 3.5, 3, JADED); ell(38, 60, 4, 2.5, JADED); });
    layer(() => { ell(29, 45, 15 + full * 1.5, 11.5 + full * 1.5, JADE); });
    layer(() => { ell(34, 50, 8 + full * 2.5, 5.5 + full * 2, GOLD); });
    for (let k = 0; k < 4; k++) {
      const x = 29 + k * 3.4;
      line(x + 1.2, 46.5 - full, x, 50, g1, 1); line(x, 50, x + 0.2, 54.5 + full, g1, 1);
      line(x + 1.8, 46.5 - full, x + 0.6, 50, gl, 1);
    }
    layer(() => { ell(20, 50, 8, 8.5, JADE); });
    // ももの渦巻き模様
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * TAU * 1.6, r = 1 + i * 0.1;
      dot(19 + Math.cos(a + 2) * r, 49 + Math.sin(a + 2) * r, hex("#aef0cf"), 1);
      dot(19.4 + Math.cos(a + 2) * r, 49.5 + Math.sin(a + 2) * r, hex("#0d3f38"), 1);
    }
    layer(() => { ell(24, 59.5, 6, 3, JADES); });
    layer(() => { seg(43, 45, 45, 59, 4, 3.2, JADE); ell(47, 60, 5, 3, JADES); });
    for (const x of [46, 49, 23, 26]) { line(x, 61, x + 0.3, 62.6, K, 1); dot(x + 1.4, 62.4, gl, 2); }
    layer(() => { ell(44, 53, 3.4, 1.6, GOLD); });
    const lift = Math.sin(p * TAU * 2) * 2;
    layer(() => {
      poly([[34, 40], [28, 32], [21, 26 - lift], [14, 20 - lift], [17, 24.5 - lift], [20, 27 - lift], [13, 29 - lift], [17.5, 31], [20, 33], [15, 37], [19, 37.6], [23, 39], [22, 43], [27, 43.5], [32, 45]], WING, 1.3);
    });
    for (const q of [[32, 41, 14.6, 20.6 - lift], [30, 42, 14.4, 29.4 - lift], [29, 43, 16.4, 36.8]]) {
      line(q[0], q[1], q[2], q[3], wd, 2);
      line(q[0], q[1] - 0.7, q[2] + 1.5, q[3] - 0.2, wl, 1);
    }
    for (let k = 0; k < 3; k++) { const x = 22 + k * 3; path([[x, 34 + k * 2 - lift * 0.3], [x + 3, 37 + k * 2], [x + 4, 40 + k]], 0.2, 0.2, wd); }
    layer(() => {
      for (const q of [[38, 25], [35, 31], [37, 37], [41, 41], [46, 43]]) {
        ell(q[0], q[1], 5, 5, MANE);
        path([[q[0] + 3, q[1] - 2], [q[0] - 1, q[1] - 1], [q[0] - 3, q[1] + 2], [q[0] - 1.5, q[1] + 3]], 0.3, 0.3, g2);
      }
    });
    const nod = gulp < 8 ? 0 : 1;
    layer(() => { ell(46, 30 + nod, 11, 10.5, JADE); });
    layer(() => { path([[45, 21 + nod], [43.5, 16 + nod], [40.5, 11.6 + nod], [36, 9 + nod]], 2.8, 0.6, GOLD); });
    for (let k = 0; k < 4; k++) line(42.2 - k * 1.3, 19.4 - k * 2.6 + nod, 45.6 - k * 1.7, 18.2 - k * 2.9 + nod, g2, 1);
    layer(() => { poly([[36, 27], [33, 18], [42, 23]], JADES); });
    poly([[36.2, 24.6], [34.6, 20], [39.2, 23]], TONGUE, 0.5);
    const open = gulp < 8 ? 4 : gulp < 10 ? 1 : 0;
    layer(() => { ell(54, 36 + nod + open * 0.6, 7, 3.2, JADES); });
    if (open > 1) {
      layer(() => { poly([[47, 34], [62, 31], [59, 38], [50, 39]], RED, 0.8); ell(54, 37, 4, 1.6, TONGUE); });
      for (const q of [[58, 32], [54.6, 33], [57, 37.6]]) poly([[q[0], q[1]], [q[0] + 1.6, q[1] - 0.2], [q[0] + 0.8, q[1] + (q[1] > 35 ? -2 : 2.2)]], WHITE, 0);
    }
    layer(() => { ell(55, 31 + nod, 7.5, 3.8, JADES); });
    ell(60, 29 + nod, 1.6, 1.4, JADES);
    dot(61, 30 + nod, K, 3);
    layer(() => { ell(48, 26 + nod, 2.8, 3, EYE); });
    rect(47.6, 24.6 + nod, 2, 3.4, K, 0.8, 0); dot(48, 25.2 + nod, WHITE, 2); dot(49, 27.2 + nod, gm, 1);
    layer(() => { path([[43.5, 22.4 + nod], [47, 21.3 + nod], [52.5, 23.2 + nod]], 1.1, 0.5, MANE); });
    // ひげ
    path([[58, 33 + nod], [61, 34.5 + nod + wag * 0.6], [60.5, 38 + nod + wag]], 0.4, 0.2, gm);
    if (gulp < 8) {
      const t = gulp / 8;
      coin(59 - t * 4, 12 + t * t * 23, Math.max(1, 3.6 * Math.abs(Math.cos(t * Math.PI * 1.5))));
    }
    coin(56, 59, 4);
    if (full > 0.5) { spark(60, 44, 2, gl, gm); spark(7, 57, 1, gl); }
    if (f % 24 < 6) spark(56, 15, 2, WHITE, hex("#ffe36b"));
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pixiu_hi;
},
function(){
const hikeshi_matoi_hi = (() => {
  // 火消しの纏持ち　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const INDIGO = M(["#141c42", "#22306a", "#324a94", "#4f70bd", "#7c9edc"], T.cloth(1.2));
  const INDIGOD = M(["#0c1230", "#141c42", "#22306a", "#324a94"], T.cloth(1));
  const SKIN = M(["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"], T.grain(0.4));
  const PAPER = M(["#8f94b0", "#bcc3d8", "#e4e8f2", "#ffffff"], T.grain(0.9));
  const TILE = M(["#1a1e2e", "#262c3e", "#3b465c", "#59677f", "#8593a8"], T.stone(0.5));
  const WOODP = M(["#3a1a0c", "#5c2c14", "#9a5a2a", "#d1924a", "#f0c070"], T.wood(70, 1));
  const REDB = M(["#5c0a14", "#7a1220", "#c22030", "#f04a3a", "#ff8a6a"], T.cloth(0.8));
  const HAIR = M(["#0c080e", "#141018", "#2e2636", "#4c425a", "#6c6080"], T.fur(40, 1));
  const GOLD = M(["#8a4f14", "#f5bb32", "#fff09a"], T.metal(30, 1));
  const st = hex("#c8d4f4"), white = hex("#e4e8f2"), lip = hex("#8a2a24"), blush = hex("#f08a7a");
  const Y = hex("#fff09a"), O = hex("#ffa126"), R = hex("#e8442a"), OO = hex("#ff6a26"), sy = hex("#ffdc5a");
  function scene(f) {
    const p = f / N, sw = Math.sin(p * TAU * 2), sw2 = Math.sin(p * TAU * 2 - 1.2);
    layer(() => { poly([[4.8, 62], [16, 50], [52, 50], [63.2, 62]], TILE, 0.8); });
    // 丸瓦の列
    for (let x = 8; x <= 62; x += 6) {
      const tx = 34 + (x - 34) * 0.62;
      layer(() => { seg(tx, 51.5, x, 61.2, 1.1, 1.7, TILE); });
      for (let k = 1; k < 4; k++) { const u = k / 4; line(tx + (x - tx) * u - 1.3, 51.5 + 9.7 * u, tx + (x - tx) * u + 1.3, 51.5 + 9.7 * u, hex("#1a1e2e"), 1); }
      layer(() => { ell(x, 61.4, 1.7, 1.4, TILE); });
    }
    layer(() => { rect(15, 47.6, 39, 3.4, TILE, 1.2); });
    for (let x = 19; x < 52; x += 4) line(x, 48, x, 50.6, hex("#1a1e2e"), 1);
    layer(() => { ell(15, 49, 3, 3, TILE); ell(53, 49, 3, 3, TILE); });
    for (const x of [15, 53]) { ell(x, 49, 1.5, 1.5, M(["#59677f", "#8593a8", "#bcc6d8"])); dot(x, 49, hex("#262c3e"), 2); }
    const topx = 23 + sw * 8, topy = 14 + Math.abs(sw) * 2;
    const hx = 29 + sw * 2, hy = 38;
    layer(() => { seg(topx, topy, hx + (hx - topx) * 0.55, hy + (hy - topy) * 0.45, 1.3, 1.3, WOODP); });
    const fx0 = topx + (hx - topx) * 0.2, fy0 = topy + (hy - topy) * 0.2;
    for (let k = -4; k <= 4; k++) {
      const ex = fx0 + k * 2.9 - sw2 * (7 - Math.abs(k) * 0.6), ey = fy0 + 13 - Math.abs(k) * 1.5 - Math.abs(sw2) * Math.abs(k) * 0.5;
      const mx = fx0 + k * 2.8 - sw2 * 2, my = fy0 + 3;
      layer(() => {
        path([[fx0 + k * 0.7, fy0], [mx, my], [(mx + ex) / 2 + k * 0.4, (my + ey) / 2 - 0.8], [ex, ey]], 1.2, 1.15, PAPER);
      }, hex("#5a5f80"));
      line(mx, my, ex, ey - 1, hex("#bcc3d8"), 1);
      line(ex - 1, ey - 2, ex + 1, ey - 2, hex("#c22030"), 1);
    }
    layer(() => { ell(fx0, fy0 - 1, 5, 2.5, REDB); });
    line(fx0 - 4, fy0 - 1, fx0 + 4, fy0 - 1, hex("#ffd23a"), 1);
    layer(() => {
      ell(topx, topy, 6.5, 6, PAPER);
      rect(topx - 0.6, topy - 6, 2, 12.6, REDB, 0, 0.4);
      rect(topx - 6, topy - 0.6, 12.6, 2, REDB, 0, 0.4);
    });
    layer(() => { ell(topx, topy - 7.5, 2, 2, GOLD); });
    spark(topx - 1, topy - 8, f % 12 < 4 ? 1 : 0.4, WHITE, Y);
    // 脚
    layer(() => { seg(41, 45, 35, 52, 3, 2.3, INDIGOD); seg(35, 52, 34, 57, 2.2, 2, INDIGOD); ell(33, 58, 3.5, 1.8, TILE); });
    layer(() => { seg(46, 45, 53, 51, 3.2, 2.5, INDIGO); seg(53, 51, 53, 57, 2.3, 2, INDIGO); ell(54, 58, 3.8, 1.8, TILE); });
    for (const x of [53, 34]) { line(x - 2, 54, x + 2, 53.6, white, 1); line(x - 2, 55.5, x + 2, 55, white, 1); }
    layer(() => { poly([[37, 31], [43, 29.6], [49, 30], [51, 38], [53, 47], [46, 49], [36, 47], [37, 39]], INDIGO, 1.5); });
    // 刺し子の縫い目
    for (let y = 33; y < 47; y += 2) {
      for (let x = 38 + (y % 4 ? 1.2 : 0); x < 51; x += 2.5) { dot(x, y, st, 1); dot(x + 0.5, y, st, 1); }
    }
    line(40, 31, 45, 40, white, 2); line(41.6, 30.6, 46.6, 39.6, white, 2);
    line(46, 34, 48, 46, hex("#141c42"), 1);
    layer(() => { rect(37, 42, 15, 3.2, REDB); });
    layer(() => { ell(49.5, 43.6, 2, 1.8, REDB); path([[49.5, 44], [51, 47], [50.4 - sw, 50]], 1, 0.5, REDB); });
    for (let x = 38; x < 49; x += 2.6) line(x, 46.4, x + 1.2, 47.8, white, 2);
    layer(() => { ell(44, 23, 7, 7, SKIN); });
    layer(() => { poly([[37, 21], [38, 16], [41, 14.6], [44, 14], [47.5, 15], [50, 17], [52, 21], [52, 24], [49.6, 22], [46, 20]], HAIR, 1); });
    layer(() => { seg(38, 19, 50, 19, 1.6, 1.6, PAPER); path([[50, 19], [52.5, 19 + sw * 0.4], [55, 20 + sw], [57, 24 + sw * 2]], 1.4, 0.7, PAPER); ell(50.5, 19, 1.6, 1.8, PAPER); });
    for (let x = 39.5; x < 49; x += 2.4) dot(x, 19, hex("#324a94"), 2);
    for (const x of [39.6, 44.6]) { rect(x - 0.2, 22.8, 2, 2.4, K, 0.6, 0); dot(x + 0.2, 23.2, WHITE, 1); line(x - 1, 21.8, x + 1.8, x < 42 ? 22.3 : 21.3, hex("#141018"), 2); }
    dot(42.2, 25.6, hex("#a35a3c"), 2);
    line(40, 27.2, 43, 27, lip, 2); dot(46.4, 26, blush, 3); dot(38.6, 26, blush, 2);
    layer(() => { seg(47, 33, 43, 40, 3, 2.3, INDIGO); seg(43, 40, hx + 3, hy + 6, 2.3, 1.8, SKIN); ell(hx + 1.5, hy + 4, 2.6, 2.4, SKIN); });
    layer(() => { seg(39, 33, 34, 37, 3, 2.3, INDIGO); seg(34, 37, hx + 1, hy - 1, 2.2, 1.8, SKIN); ell(hx, hy - 1, 2.6, 2.4, SKIN); });
    for (const dy of [-1, 4]) for (let k = 0; k < 3; k++) line(hx - 2 + (dy > 0 ? 1.5 : 0), hy + dy - 1 + k * 1.1, hx + (dy > 0 ? 1.5 : 0), hy + dy - 1 + k * 1.1, hex("#a35a3c"), 1);
    for (let k = 0; k < 12; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 50.5 + (k * 7) % 12 - t * 6 + Math.sin(t * TAU + k) * 2, y = 48 - t * (26 + (k % 3) * 8);
      const col = t < 0.4 ? Y : t < 0.7 ? O : R;
      fxdot(x, y, col, t < 0.6 ? 2 : 1);
      if (k % 3 === 0 && t < 0.7) { fxdot(x + 1, y, OO, 2); fxdot(x - 0.3, y + 1.4, R, 1); }
    }
    if (f % 16 < 8) spark(10.6, 46, 1, sy); else spark(60, 13, 1, O);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hikeshi_matoi_hi;
},
function(){
const receipt_printer_hi = (() => {
  // レシート発行機　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const BOX = M(["#17151f", "#2c2a3a", "#434256", "#62637c", "#9294ae"], T.grain(0.7));
  const TOP = M(["#2c2a3a", "#434256", "#62637c", "#9294ae", "#b8bad0"], T.metal(0, 0.8));
  const BLADE = M(["#3a3f58", "#5b607a", "#9aa2bc", "#c8cee2", "#ffffff"], T.metal(0, 1.3));
  const LCD = M(["#08201a", "#0c2a24", "#124438", "#1c6650"]);
  const RUB = M(["#0b0a10", "#1c1a28", "#2c2a3a"]);
  const GRN = M(["#14482a", "#1f6b3a", "#35b85a", "#8dff9a", "#e0ffe4"]);
  const REDL = M(["#4a0c12", "#7a1c20", "#c8343a", "#ff8a80", "#ffd0c8"]);
  const PW = hex("#ffffff"), PS = hex("#c4c8dc"), PM = hex("#dfe2ee"), PF = hex("#f4f6fc"), INK = hex("#5a5870"), PE = hex("#4a4862");
  const dg = hex("#6df0a8"), cy = hex("#8fd8ff");
  function strip(bx, by, h, wob, rot) {
    layer(() => {
      const H = Math.round(h * Z), X = P(bx), Yb = P(by);
      for (let j = 0; j < H; j++) {
        const hh = j / Z, t = hh / 34;
        const off = Math.round((Math.sin(t * 4 + wob) * t * 2.2 + rot * (hh - h / 2)) * Z);
        const y = Math.round(Yb - j), curl = Math.cos(t * 4 + wob);
        for (let i = -20; i <= 20; i++) {
          let c = i < -13 ? PS : i > 13 ? PM : PW;
          if (c === PW && (curl < -0.5 ? ((i + y) & 1) === 0 : nw(i, j) > 0.46)) c = PF;
          set(Math.round(X) + i + off, y, c);
        }
        // 印字(紙と一緒に流れる文字風の線)
        const d = h - hh, row = Math.floor(d / 4), sub = d - row * 4;
        if (row > 0 && sub > 1.5 && sub < 2.6) {
          const len = [27, 17, 22, 29, 14, 24, 19, 27][row % 8];
          for (let i = 0; i < len; i++) if ((i % 9) < 7 && !((i % 4 === 3) && j % 2)) set(Math.round(X) - 15 + i + off, y, INK);
          if (row % 3 === 0) for (let i = 24; i < 30; i++) set(Math.round(X) - 15 + i + off, y, INK);
        }
      }
    }, PE);
  }
  function scene(f) {
    const t = (f + 24) % N;
    layer(() => { poly([[8, 45], [15, 38], [53, 38], [60, 45]], TOP, 1); });
    layer(() => { rect(8, 45, 53, 17, BOX, 2, 1.4); });
    rect(10, 46.4, 49, 0.8, hex("#9294ae"), 0, 0);
    rect(10, 59, 49, 2, RUB, 0, 0);
    for (let x = 32; x < 41; x += 2) line(x, 49.5, x, 57, hex("#17151f"), 2);
    for (let x = 32.6; x < 42; x += 2) line(x, 49.5, x, 57, hex("#62637c"), 1);
    layer(() => { rect(20, 39, 29, 3, hex("#0b0a10")); });
    if (t < 34) {
      const h = Math.min(32, Math.floor(t / 2) * 2 + 2);
      strip(34, 40, h, t < 30 ? f * 0.15 : 4.5, 0);
      if (t < 30 && t % 3 === 0) { spark(14, 34, 1, cy); spark(55, 32, 1, cy); }
    } else {
      const k = t - 34;
      strip(34 + k * 0.7, 37 - k * 0.45, Math.floor(Math.max(8, 30 - k * 1.2)), 4.5 + k * 0.7, Math.sin(k * 0.45) * 0.3);
    }
    layer(() => {
      rect(17, 40, 35, 3.2, BLADE);
      for (let x = 17.5; x < 50; x += 2.7) poly([[x, 40.4], [x + 1.35, 38.6], [x + 2.7, 40.4]], BLADE, 0.5);
    });
    line(18, 41, 50, 41, hex("#ffffff"), 1);
    for (const x of [18.5, 50.5]) { ell(x, 41.6, 0.9, 0.9, BLADE); line(x - 0.5, 41.6, x + 0.5, 41.6, hex("#3a3f58"), 1); }
    if (t >= 32 && t < 36) { fxline(16, 38.6, 53, 38.6, PW, 2); spark(54, 39, 3, PW, cy); }
    layer(() => { rect(12.4, 48.4, 17.2, 9.4, BLADE, 1); });
    rect(13.4, 49.4, 15.2, 7.4, LCD, 0.4, 0.8);
    for (let i = 0; i < 20; i++) { if ((i + 1) % 5) rect(15 + i * 0.6, 50.6, 0.6, 1.1, dg, 0, 0); }
    for (let i = 0; i < 8; i++) rect(15 + i * 1.4, 53.2 + (i % 2) * 0.3, 0.9, 1.9 - (i % 2) * 0.3, dg, 0, 0);
    if (f % 12 < 6) rect(26.6, 53.2, 1, 2, dg, 0, 0);
    for (let y = 50; y < 57; y += 1.7) line(13.8, y, 28, y, hex("#0c2a24"), 1);
    for (const q of [[46, GRN, t < 30 && f % 6 < 3], [54, REDL, false]]) {
      layer(() => { ell(q[0], 53, 3.3, 3.3, BLADE); });
      layer(() => { ell(q[0], 53, 2.3, 2.3, q[1]); });
      dot(q[0] - 1, 52, PW, 2);
      if (q[2]) spark(q[0], 53, 2.4, hex("#e0ffe4"), hex("#35b85a"));
    }
    layer(() => { rect(12, 62, 7, 2, RUB); rect(50, 62, 7, 2, RUB); });
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return receipt_printer_hi;
},
function(){
const stage_curtain_hi = (() => {
  // 緞帳が上がる劇場舞台　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const RED = M(["#3a0412", "#4a0816", "#700e20", "#9c1a2c", "#c62c36", "#e85448", "#ff8470"], T.cloth(0.6));
  const GLD = M(["#7a4a10", "#b97d1a", "#f0b832", "#ffe36b", "#fff8c4"], T.metal(90, 1.1));
  const WOOD = M(["#4a2714", "#6e3c1c", "#96582a", "#bd7c3c", "#dda45a", "#f4c880"], T.wood(90, 1));
  const g0 = hex("#7a4a10"), g1 = hex("#b97d1a"), g2 = hex("#f0b832"), g3 = hex("#ffe36b"), g4 = hex("#fff8c4");
  const BG = [hex("#100c2a"), hex("#151236"), hex("#201a4a"), hex("#2c2460"), hex("#3a3078")];
  const BEAM = [hex("#4a4288"), hex("#6a62a8"), hex("#8d84c4"), hex("#b8b0e4")];
  const W0 = hex("#4a2714"), W1 = hex("#6e3c1c"), lp = hex("#fff3b8"), lq = hex("#f4cc70"), lr = hex("#dda45a");
  let deco = null;
  function drawDeco() {
    layer(() => {
      for (let x = 9; x < 58; x += 12.5) {
        ell(x + 6, 11.6, 6.8, 4.8, RED);
        for (const r of [0.45, 0.72]) for (let i = 1; i < 16; i++) dot(x + 6 + (i / 16 - 0.5) * 13 * (0.4 + r * 0.6), 9 + Math.sin(i / 16 * Math.PI) * 6.6 * r, hex("#700e20"), 2);
      }
      rect(9, 7, 50, 5, RED, 0, 1);
    });
    for (let x = 9; x < 58; x += 12.5) {
      for (let i = 0; i <= 30; i++) {
        const yy = 12.2 + Math.sin(i / 30 * Math.PI) * 4.3, xx = x + i * 0.4;
        dot(xx, yy, i % 2 ? g2 : g3, 2);
        if (i % 3 === 0) line(xx, yy + 0.6, xx, yy + 1.8, g1, 1);
      }
    }
    layer(() => { rect(7, 3.6, 54, 4.4, GLD, 1.4, 1); });
    for (let x = 10; x < 59; x += 4) { ell(x, 5.8, 1.2, 1.2, GLD); dot(x - 0.3, 5.4, g4, 1); }
    for (const x of [7, 55]) {
      layer(() => { rect(x, 8, 6, 52, GLD, 0.6, 1.2); });
      for (const d of [1.6, 3.8]) line(x + d, 11, x + d, 56, g0, 1);
      line(x + 2.3, 11, x + 2.3, 56, g4, 1);
      layer(() => { rect(x - 0.6, 8, 7.2, 2.6, GLD, 1); });
      layer(() => { rect(x - 1, 58.4, 8, 3.8, GLD, 1); });
    }
  }
  function scene(f) {
    const t = (f + 24) % N / N;
    const up = ease(0.12, 0.42, t) - ease(0.68, 0.98, t);
    const bottom = 52 - up * 31;
    const spx = 34 + Math.sin(f / N * TAU * 2) * 13;
    scan(10, 11, 57, 47, (lx, ly, x, y) => {
      if (lx < 9.6 || lx > 57.5 || ly < 10.6 || ly > 47) return 0;
      const v = (ly - 11) / 36 * 3.6 + 0.2 + BAYER[((y & 3) << 2) | (x & 3)];
      let c = BG[clamp(Math.floor(v + 0.4), 0, 4)];
      const w = 2 + (ly - 12) * 0.22, d = Math.abs(lx - spx) / w;
      if (ly > 12 && d < 1) c = BEAM[clamp(Math.floor((1 - d) * 1.6 + (ly - 12) / 18 + BAYER[((y & 3) << 2) | (x & 3)]), 0, 3)];
      // 奥の書割り(丘の影)
      if (ly > 38 + Math.sin(lx * 0.22) * 2.5 + Math.sin(lx * 0.61)) c = d < 1 ? BEAM[0] : BG[1];
      return c;
    });
    for (const q of [[15, 18], [22, 29], [29, 16], [45, 22], [52, 31], [40, 34], [18, 34], [49, 15]]) dot(q[0], q[1], (f + q[0]) % 16 < 8 ? g4 : BEAM[2], (f + q[1]) % 24 < 12 ? 2 : 1);
    layer(() => { poly([[10, 47], [57, 47], [61, 60], [6, 60]], WOOD, 0.8); });
    for (let k = -5; k <= 5; k++) line(34 + k * 4.4, 47.2, 34 + k * 5.6, 59.6, W0, 1);
    for (let k = -5; k <= 4; k++) { const u = (k & 1) ? 0.35 : 0.7; line(34 + k * (4.4 + 1.2 * u), 47 + 13 * u, 34 + (k + 1) * (4.4 + 1.2 * u), 47 + 13 * u, W1, 1); }
    line(10, 47, 57, 47, W0, 2);
    // 丸い照明
    scan(spx - 11, 49, spx + 11, 59, (lx, ly, x, y) => {
      const nx = (lx - spx) / 10.5, ny = (ly - 54) / 4.2, d = nx * nx + ny * ny, b = BAYER[((y & 3) << 2) | (x & 3)];
      if (d > 1) return 0;
      if (d > 0.72) return (x + y) & 1 ? lr : 0;
      return d + b * 0.3 < 0.28 ? lp : lq;
    });
    rect(6, 60, 55.6, 2.6, M(["#2a140a", "#4a2714", "#6e3c1c", "#96582a"], T.wood(0, 1)), 0.4, 0.8);
    // 緞帳
    layer(() => {
      scan(10, 10, 56, bottom + 4, (lx, ly, x, y) => {
        if (lx < 10 || lx > 57) return 0;
        const u = (((lx - 8) % 9) + 9) % 9 / 9;
        const edge = bottom + Math.sin(u * Math.PI) * 3;
        if (ly > edge) return 0;
        if (ly > edge - 1.8) {
          const tas = (x % 4);
          return ly > edge - 0.5 && tas === 3 ? 0 : tas === 0 ? g3 : tas === 1 ? g4 : tas === 2 ? g2 : g1;
        }
        if (ly > edge - 2.6) return g0;
        if (ly > edge - 3.6 && ly < edge - 3 && x % 3 !== 0) return g2;
        const fold = Math.sin(u * Math.PI);
        const v = 0.14 + fold * 0.62 + Math.cos(u * Math.PI) * 0.12 + Math.sin(u * TAU * 2 + ly * 0.12) * 0.05 - (ly < 17 ? 0.14 : 0);
        return pick(RED, v, x, y);
      });
    });
    // 動かない飾り幕と柱は最初の1回だけ描いて重ねる
    if (!deco) {
      const keep = base.slice();
      base.fill(0);
      drawDeco();
      deco = [];
      for (let i = S; i < S * S - S; i++) {
        if (base[i]) deco.push(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) deco.push(i, 0);
      }
      base.set(keep);
    }
    for (let i = 0; i < deco.length; i += 2) {
      const at = deco[i];
      if (deco[i + 1]) base[at] = deco[i + 1];
      else if (base[at]) base[at] = K;
    }
    for (const x of [15, 52]) {
      const s = Math.sin(f / N * TAU * 2 + x);
      layer(() => {
        line(x, 14, x + s, 22, g2, 2);
        ell(x + s, 23, 2.2, 2.2, GLD);
        poly([[x + s - 1.8, 24.6], [x + s + 2, 24.6], [x + s + 3 + s, 31.4], [x + s - 3 + s, 31.4]], GLD, 0.8);
      });
      for (let k = -2; k <= 2; k++) line(x + s + k * 0.6, 26, x + s * 2 + k * 1.3, 31.4, g0, 1);
      line(x + s - 1.6, 25.4, x + s + 1.8, 25.4, g0, 2);
    }
    layer(() => { ell(34, 7, 4.5, 4, GLD); });
    layer(() => { ell(34, 7, 2.2, 2.2, M(["#7a1220", "#d8303a", "#ff8a80", "#ffd8d0"])); });
    dot(33.3, 6.3, WHITE, 2);
    if (f % 24 < 6) spark(34, 4, 2, WHITE, g3);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stage_curtain_hi;
},
function(){
const sea_blowhole_hi = (() => {
  // 潮を噴く岩穴　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), over = new Uint32Array(S * S), post = [];
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728"), WHITE = hex("#ffffff");

  // 質感用の固定ノイズ表
  const NW = new Float32Array(16384), NS = new Float32Array(16384);
  for (let i = 0; i < 16384; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NW[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const xi = x >> 2, yi = y >> 2, fx0 = (x & 3) / 4, fy0 = (y & 3) / 4;
      const at = (i, j) => NW[((j & 31) * 128 + (i & 31) * 3) & 16383];
      const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx0;
      const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx0;
      NS[y * 128 + x] = a + (b - a) * fy0;
    }
  }
  const nw = (x, y) => NW[((y & 127) << 7) | (x & 127)];
  const ns = (x, y) => NS[((y & 127) << 7) | (x & 127)];

  // 質感: 明るさへの加減値を返す
  const T = {
    wood(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = x * c + y * s, b = y * c - x * s;
        const w = Math.sin(b * 0.95 + ns(a >> 3, b >> 1) * 7);
        return (w > 0.82 ? -0.17 : w < -0.86 ? 0.09 : ns(a >> 2, b) * 0.1) * amp;
      };
    },
    cloth(amp = 1) { return (x, y) => (((x + y) & 3) === 0 ? 0.07 : ((x - y) & 3) === 0 ? -0.07 : ns(x >> 1, y >> 1) * 0.06) * amp; },
    stone(amp = 1) { return (x, y) => (ns(x, y) * 0.34 + (nw(x, y) > 0.43 ? -0.2 : nw(x, y) < -0.45 ? 0.14 : 0)) * amp; },
    metal(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s);
        return (nw(a >> 3, b) * 0.11 + nw(3, b >> 1) * 0.05) * amp;
      };
    },
    leather(amp = 1) { return (x, y) => (nw(x, y) > 0.34 ? -0.09 : nw(x + 1, y + 1) > 0.36 ? 0.07 : ns(x, y) * 0.08) * amp; },
    fur(deg, amp = 1) {
      const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return (x, y) => {
        const a = Math.floor(x * c + y * s), b = Math.floor(y * c - x * s + ns(x, y) * 4);
        return (nw((a + (b & 7) * 3) >> 2, b) * 0.26) * amp;
      };
    },
    grain(amp = 1) { return (x, y) => (nw(x, y) * 0.07 + ns(x, y) * 0.07) * amp; }
  };

  // 素材: 色の並び(暗→明)を中間色で補って多段階にする
  function M(list, tex) {
    const src = list.map(hex), n = src.length * 2 - 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const a = src[i >> 1], b = src[(i + 1) >> 1];
      r[i] = (0xff000000 | ((((a >> 16) & 255) + ((b >> 16) & 255)) >> 1 << 16) | ((((a >> 8) & 255) + ((b >> 8) & 255)) >> 1 << 8) | (((a & 255) + (b & 255)) >> 1)) >>> 0;
    }
    return { r, t: tex || null };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.75);
  function pick(m, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y);
    if (m.t) v += m.t(x - OX, y - OY);
    const n = m.r.length;
    const k = Math.floor(v * (n - 1) + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 動く部品の質感がずれないように原点を合わせる
  function origin(x, y) { OX = Math.round(x * Z); OY = Math.round(y * Z); }
  const P = x => (x + 0.5) * Z;

  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 画素単位の走査。fn(設計x, 設計y, x, y) が色を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 1) * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 1) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) {
    let v = 0.2 + 0.8 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    if (nz < 0.5 && nx * 0.5 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  // 楕円球(角度指定可)
  function ell(cx, cy, rx, ry, m, ang) {
    const X = P(cx), Y = P(cy), RX = rx * Z + 0.5, RY = ry * Z + 0.5;
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0, R = ang ? Math.max(RX, RY) : 0;
    const ex = R || RX, ey = R || RY;
    const xa = Math.max(0, Math.floor(X - ex)), xb = Math.min(S - 1, Math.ceil(X + ex));
    const ya = Math.max(0, Math.floor(Y - ey)), yb = Math.min(S - 1, Math.ceil(Y + ey));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * ca + dy * sa) / RX, w = (dy * ca - dx * sa) / RY, d = u * u + w * w;
        if (d > 1) continue;
        set(x, y, pick(m, lit(u * ca - w * sa, u * sa + w * ca, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1), R0 = r0 * Z + 0.45, R1 = r1 * Z + 0.45;
    const R = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(S - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(S - 1, Math.ceil(Math.max(Y0, Y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x + 0.5 - X0 - t * dx, oy = y + 0.5 - Y0 - t * dy, r = R0 + (R1 - R0) * t, d = (ox * ox + oy * oy) / (r * r);
        if (d > 1) continue;
        set(x, y, pick(m, lit(ox / r, oy / r, Math.sqrt(1 - d)), x, y));
      }
    }
  }
  function path(pts, r0, r1, m) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
    }
  }
  // 面取りつきの多角形(左上が明るい)
  function poly(pts, m, bev = 1.2, flat) {
    const q = pts.map(p => [P(p[0]), P(p[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n];
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
      area += p[0] * r[1] - r[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1, E = [];
    for (let i = 0; i < n; i++) {
      const p = q[i], r = q[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], L = ex * ex + ey * ey || 1, l = Math.sqrt(L);
      E.push([p[0], p[1], ex, ey, L, -0.55 * (ey / l * sg) - 0.75 * (-ex / l * sg), r[1]]);
    }
    const B = bev * Z;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(d)); y++) {
      const py = y + 0.5, hits = [];
      for (let i = 0; i < n; i++) {
        const e = E[i];
        if ((e[1] > py) !== (e[6] > py)) hits.push(e[0] + e[2] * (py - e[1]) / e[3]);
      }
      hits.sort((u, w) => u - w);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        for (let x = Math.max(0, Math.round(hits[h])); x < Math.min(S, Math.round(hits[h + 1])); x++) {
          const px0 = x + 0.5;
          let v = flat === undefined ? 0.8 - 0.22 * (px0 - a) / (c - a || 1) - 0.36 * (py - b) / (d - b || 1) : flat;
          if (B > 0) {
            let best = B * B, light = 0;
            for (let i = 0; i < n; i++) {
              const e = E[i];
              let t = ((px0 - e[0]) * e[2] + (py - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ox = px0 - e[0] - t * e[2], oy = py - e[1] - t * e[3], dd = ox * ox + oy * oy;
              if (dd < best) { best = dd; light = e[5]; }
            }
            if (best < B * B) v += light * 0.3;
          }
          set(x, y, pick(m, v, x, y));
        }
      }
    }
  }
  // 角丸の四角(設計座標の左上と幅・高さ)
  function rect(x, y, w, h, m, rad = 0.4, bev = 1) {
    const X0 = x * Z, Y0 = y * Z, X1 = (x + w) * Z, Y1 = (y + h) * Z;
    const R = Math.min(rad * Z, (X1 - X0) / 2, (Y1 - Y0) / 2), B = bev * Z;
    for (let j = Math.max(0, Math.round(Y0)); j < Math.min(S, Math.round(Y1)); j++) {
      for (let i = Math.max(0, Math.round(X0)); i < Math.min(S, Math.round(X1)); i++) {
        const px0 = i + 0.5, py = j + 0.5;
        if (R > 0) {
          const qx = px0 < X0 + R ? X0 + R - px0 : px0 > X1 - R ? px0 - (X1 - R) : 0;
          const qy = py < Y0 + R ? Y0 + R - py : py > Y1 - R ? py - (Y1 - R) : 0;
          if (qx * qx + qy * qy > R * R + 0.3) continue;
        }
        let v = 0.76 - 0.22 * (px0 - X0) / (X1 - X0) - 0.3 * (py - Y0) / (Y1 - Y0);
        if (B > 0) {
          if (py - Y0 < B) v += 0.22; else if (px0 - X0 < B) v += 0.16;
          if (Y1 - py < B) v -= 0.24; else if (X1 - px0 < B) v -= 0.18;
        }
        set(i, j, pick(m, v, i, j));
      }
    }
  }
  // 画素幅wの線
  function line(x0, y0, x1, y1, c, w = 1, put) {
    const X0 = P(x0), Y0 = P(y0), X1 = P(x1), Y1 = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), f = put || set;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(X0 + (X1 - X0) * i / n - w / 2), y = Math.round(Y0 + (Y1 - Y0) * i / n - w / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) f(x + a, y + b, c);
    }
  }
  function dot(x, y, c, s = 2, put) {
    const X = Math.round(P(x) - s / 2), Y = Math.round(P(y) - s / 2), f = put || set;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) f(X + a, Y + b, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge = K) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = over; fn(); g = base; OX = 0; OY = 0;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (over[i]) base[i] = over[i];
        else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) over.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 輪郭の後に重ねる光や粒
  function fx(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  const fxline = (x0, y0, x1, y1, c, w = 1) => line(x0, y0, x1, y1, c, w, fx);
  const fxdot = (x, y, c, s = 2) => dot(x, y, c, s, fx);
  function disc(x, y, r, c) {
    const X = P(x), Y = P(y), R = r * Z + 0.4;
    for (let j = Math.floor(Y - R); j <= Math.ceil(Y + R); j++) {
      for (let i = Math.floor(X - R); i <= Math.ceil(X + R); i++) {
        if ((i + 0.5 - X) * (i + 0.5 - X) + (j + 0.5 - Y) * (j + 0.5 - Y) <= R * R) fx(i, j, c);
      }
    }
  }
  // 中心が太く先が細い十字の光
  function spark(x, y, r, c, c2) {
    const X = Math.round(P(x)), Y = Math.round(P(y)), L = Math.round(r * Z) + 1, e = c2 || c;
    for (let k = 1; k <= L; k++) {
      const col = k > L * 0.55 ? e : c;
      fx(X - k, Y, col); fx(X + k, Y, col); fx(X, Y - k, col); fx(X, Y + k, col);
      if (k < L * 0.45) {
        fx(X - k, Y - k, e); fx(X + k, Y - k, e); fx(X - k, Y + k, e); fx(X + k, Y + k, e);
        fx(X - k, Y - 1, col); fx(X + k, Y + 1, col); fx(X + 1, Y - k, col); fx(X - 1, Y + k, col);
      }
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fx(X + a, Y + b, c);
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      for (let i = y * S + 1, end = y * S + S - 1; i < end; i++) {
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < post.length; i += 3) out[post[i + 1] * S + post[i]] = post[i + 2];
    ctx.putImageData(img, 0, 0);
  }

  const ROCK = M(["#14141f", "#242536", "#383a50", "#54586e", "#7d8398", "#a4aabc"], T.stone(1));
  const SEA = M(["#0a2a58", "#0d3a6e", "#1661a0", "#2492c8", "#58c4e0"]);
  const FOAM = M(["#2492c8", "#58c4e0", "#b8f0f4", "#e8fcff", "#ffffff"], T.grain(1.4));
  const s0 = hex("#0d3a6e"), s2 = hex("#2492c8"), s3 = hex("#58c4e0"), s4 = hex("#b8f0f4"), s5 = hex("#ffffff");
  const r0 = hex("#14141f"), r1 = hex("#383a50"), r3 = hex("#7d8398"), r4 = hex("#a4aabc"), hole = hex("#06060c"), se = hex("#1c5a92");
  function scene(f) {
    const t = (f + 28) % N;
    const power = ease(12, 20, t) - ease(32, 44, t);
    layer(() => {
      scan(6, 41, 61, 63, (lx, ly, x, y) => {
        const s = 49 + Math.sin(lx * 0.35 + f / N * TAU * 3) * 1.6 + Math.sin(lx * 0.9 - f / N * TAU * 2) * 0.4 - (lx < 22 ? ease(0, 12, t) * (1 - ease(12, 18, t)) * 6 * (1 - lx / 22) : 0);
        if (lx < 6 || lx > 61.6 || ly < s || ly > 63 - Math.max(0, Math.abs(lx - 33.5) - 25)) return 0;
        const d = ly - s;
        if (d < 0.9) return s5;
        if (d < 1.6) return (x + y) & 1 ? s4 : s3;
        const w = Math.sin(lx * 0.7 + ly * 0.25 + Math.sin(ly * 0.9 + lx * 0.2) * 1.5 + f / N * TAU * 4);
        const rip = w > 0.86 && (y % 4) < 2;
        return pick(SEA, 0.82 - d / 15 + (rip ? 0.28 : 0), x, y);
      });
    });
    layer(() => {
      poly([[9, 56], [10.6, 50], [12, 47], [20, 43], [29, 42], [40, 42], [50, 44], [57, 48], [59, 52], [61, 57], [52, 60], [42, 58], [30, 61], [18, 58]], ROCK, 2);
    });
    layer(() => { poly([[13, 47], [21, 44], [32, 43], [40, 43], [52, 45], [56, 48], [46, 49.4], [42, 50], [30, 49], [24, 50]], ROCK, 1.2, 0.72); }, r1);
    for (const c of [[[20, 51], [22, 54], [21.6, 55], [24, 58]], [[46, 51], [45, 54], [44, 57]], [[50, 50], [52, 52.6], [55, 54]], [[14, 51.6], [16, 53], [18, 53.6]], [[33, 52], [34, 55], [37, 57], [36.6, 59]]]) {
      for (let i = 0; i + 1 < c.length; i++) { line(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], r0, 2); line(c[i][0] + 0.8, c[i][1], c[i + 1][0] + 0.8, c[i + 1][1], r3, 1); }
    }
    for (const q of [[16, 56], [27, 58], [41, 55], [53, 57], [24, 53]]) { ell(q[0], q[1], 1.2, 0.9, M(["#16402c", "#2a6a3c", "#4a9050"], T.stone(1))); }
    layer(() => { ell(34, 46, 8, 3, hole); }, r4);
    ell(34, 46.8, 6, 1.8, M(["#06060c", "#0d1a30", "#0d3a6e"]));
    for (let x = 27; x <= 41; x += 0.5) dot(x, 49 - (Math.abs(x - 34) > 5 ? 1 : 0), r4, 1);
    if (power > 0.03) {
      const top = 46 - power * 33;
      layer(() => {
        scan(20, top, 48, 46, (lx, ly, x, y) => {
          if (ly < top || ly > 46.4) return 0;
          const k = (46 - ly) / (46 - top + 0.01);
          const w = 3 + k * k * 5 + Math.sin(ly * 0.7 + f * 1.7) * 1.1 + Math.sin(ly * 2.1 - f * 2.3) * 0.35;
          const d = (lx - 34) / w;
          if (Math.abs(d) > 1) return 0;
          const st = ns(x * 4, Math.floor(y + f * 9)) + (Math.sin(x * 1.5 + ns(x, y - f * 7) * 8) > 0.8 ? -0.2 : 0);
          return pick(FOAM, 0.72 - d * 0.36 - Math.abs(d) * 0.18 + st * 0.6, x, y);
        });
        ell(34, top, 8 * power + 1, 5 * power + 1, FOAM);
        ell(27, top + 3, 4.5 * power, 3.5 * power, FOAM);
        ell(41, top + 4, 4.5 * power, 3.5 * power, FOAM);
        ell(30, top - 1, 4 * power, 3 * power, FOAM);
        ell(39, top, 3.6 * power, 2.8 * power, FOAM);
      }, se);
    } else {
      layer(() => { ell(34, 45, 4, 1.5, FOAM); }, hole);
    }
    if (t > 18) {
      for (let k = 0; k < 46; k++) {
        const u = ((t - 18) / 30 + (k % 5) * 0.06);
        if (u > 1) continue;
        const side = k % 2 ? 1 : -1;
        const x = 34 + side * (5 + (k * 7) % 17) * (0.3 + u), y = 17 + (k * 5) % 9 + (k > 25 ? 5 : 0) - Math.sin(u * Math.PI) * 9 + u * u * 26;
        if (k % 5 === 0) { disc(x, y, 1.1, s4); fxdot(x - 0.3, y - 0.3, s5, 2); } else fxdot(x, y, k % 2 ? s5 : s3, k % 3 ? 2 : 1);
      }
    }
    if (t > 8 && t < 22) {
      for (let k = 0; k < 14; k++) fxdot(9 + k * 0.9 + (k % 3), 47 - Math.sin((t - 8) / 14 * Math.PI) * (3 + (k * 3) % 8), k % 2 ? s5 : s4, k % 3 ? 2 : 3);
    }
    for (let k = 0; k < 8; k++) { if ((f + k * 5) % 24 < 8) fxdot(9 + k * 7, 56 + (k * 3) % 5, s4, 2); }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_blowhole_hi;
}
]);
