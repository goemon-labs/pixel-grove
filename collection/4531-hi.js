window.pixelBatch("4531-hi",[
function(){
const esign_pad_hi = (() => {
  // 電子署名パッド　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const pad = R("565b78 858ca6 b9bfd2 d8dcea e6e9f2 f4f6fc ffffff", 18);
  const inkA = C("#2653a8"), inkB = C("#2f88d8"), inkC = C("#63bdf0");
  function rr(x, y, w, h, r, p) {
    scan(x - 0.5, y - 0.5, x + w, y + h, (lx, ly, X, Y) => {
      const qx = Math.abs(lx - (x - 0.5 + w / 2)) - (w / 2 - r), qy = Math.abs(ly - (y - 0.5 + h / 2)) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      return p.r || p.length ? paintAt(p, 0.66 - (lx - x) / w * 0.2 - (ly - y) / h * 0.28 + (p.r ? p.k : 0) * 0, X, Y, lx, ly) : p;
    });
  }
  const base = bake(() => {
    part(() => { rr(6, 15.4, 56, 42, 6, R("333650 565b78 858ca6 b9bfd2")); });
    part(() => { rr(6, 13, 56, 41.4, 6, pad); });
    part(() => { rr(9, 16, 50, 35, 4, R("858ca6 b9bfd2 d8dcea")); });
    rr(10, 17, 48, 33, 3.4, R("e6e9f2 f4f6fc ffffff ffffff"));
    rect(11, 45.6, 46, 3, pad[13]);
    for (let x = 13.6; x <= 54; x += 3) rect(x, 40, 1.6, 0.8, pad[5]);
    line(13, 33, 17, 37, pad[3], 2); line(13, 37, 17, 33, pad[3], 2);
    for (let x = 40; x < 54; x += 2) rect(x, 46.6, 1.2, 0.8, pad[6]);
    rect(31, 52.2, 6, 1, pad[5]);
    glint(12, 52, GRN[9]);
  });
  const pts = [[18, 36], [23, 25], [27, 23], [25, 30], [22, 37], [27, 33], [31, 28], [32, 34], [36, 33], [37, 27], [38, 35], [41, 34], [43, 30], [46, 31]];
  const trail = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const s = k / 8;
      const cr = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s * s + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * s * s * s);
      trail.push([cr(0), cr(1)]);
    }
  }
  function scene(f) {
    const t = (f + 33) % 48;
    use(base);
    const n = Math.max(1, Math.floor(Math.min(1, t / 28) * (trail.length - 1)));
    const done = trail.slice(0, n + 1);
    path(done.map((q) => [q[0] + 0.25, q[1] + 0.7]), inkC, 2);
    path(done, inkB, 3);
    path(done.map((q) => [q[0] - 0.15, q[1] - 0.2]), inkA, 2);
    const tip = trail[n], lift = t > 28 ? Math.min(4, t - 28) : 0;
    const px = tip[0] + lift * 0.5, py = tip[1] - lift;
    part(() => {
      poly([[px, py], [px + 4.4, py - 2], [px + 2, py - 5.4]], MET);
      seg(px + 4, py - 5, px + 9, py - 13, 2.7, 2.7, M(BLU, "soft"));
      for (const k of [0.1, 0.24]) line(px + 4 + 5 * k - 1.8, py - 5 - 8 * k - 1.2, px + 4 + 5 * k + 1.8, py - 5 - 8 * k + 1.2, MET[9], 1);
      seg(px + 8, py - 11.5, px + 9.2, py - 13.2, 3, 3, M(MET, "metal"));
      line(px + 4, py - 7, px + 7, py - 12, BLU[13], 1);
      line(px, py, px + 1.2, py - 0.8, INK, 2);
    });
    if (t >= 31 && t < 46) {
      const k = t - 31, r = k < 2 ? 6 : k < 4 ? 11 : 9;
      part(() => {
        ell(51, 46, r, r, M(GRN, "soft"));
        ell(51, 46, r * 0.82, r * 0.82, (x, y, X, Y) => pick(GRN, 0.66 - (x - 51) * 0.022 - (y - 46) * 0.028, X, Y));
        if (k >= 2) path([[46, 46], [50, 50], [56, 42]], GRN[2], 7);
        if (k >= 2) path([[46, 45.4], [50, 49.4], [56, 41.4]], WHITE, 5);
      });
      if (k < 9) {
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU, d = r + 1.2 + k * 0.15;
          if (Math.sin(a) < 0.5) {
            line(51 + Math.cos(a) * d, 46 + Math.sin(a) * d, 51 + Math.cos(a) * (d + 0.9), 46 + Math.sin(a) * (d + 0.9), GRN[10], 2);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return esign_pad_hi;
},
function(){
const gingerbread_man_hi = (() => {
  // ジンジャーブレッドマン　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const dough = R("5a2a18 7c3c1e 9c5428 c07434 d89048 eeb06a f8cc8c", 18);
  const icingW = C("#ffffff"), icingS = C("#d8c4b8");
  function icing(x, y, dx, dy) {
    const pts = [];
    for (let k = -10; k <= 10; k++) {
      const u = k * 0.42, z = Math.sin(k * 0.95) * 0.75;
      pts.push([x + dy * u + dx * z, y - dx * u + dy * z]);
    }
    path(pts.map((q) => [q[0] + 0.3, q[1] + 0.5]), dough[3], 3, true);
    path(pts, icingS, 3, true);
    path(pts.map((q) => [q[0] - 0.15, q[1] - 0.2]), icingW, 2, true);
  }
  function scene(f) {
    const ph = f / 48 * TAU, hop = Math.abs(Math.sin(ph * 2)), y = -hop * 4, wave = Math.sin(ph * 4) * 4;
    const skin = (lx, ly, X, Y, l) => {
      const h = HS[Y * S + X];
      return pick(dough, l + NZ[Y * S + X] * 0.24 + (h > 0.945 ? -0.2 : h < 0.04 ? 0.14 : 0), X, Y);
    };
    const lit = (x0, y0) => (lx, ly, X, Y) => skin(lx, ly, X, Y, 0.62 - (lx - x0) * 0.018 - (ly - y0) * 0.022);
    part(() => {
      seg(30, 44 + y, 22, 56 + y * 0.6, 5.5, 5, lit(26, 50 + y));
      seg(38, 44 + y, 46, 56 + y * 0.6, 5.5, 5, lit(42, 50 + y));
      seg(28, 34 + y, 13, 33 + y - wave, 5, 4.6, lit(20, 33 + y));
      seg(40, 34 + y, 55, 33 + y + wave, 5, 4.6, lit(48, 33 + y));
      ell(34, 38 + y, 11, 12, M(dough, "food", 0.02));
      ell(34, 19 + y, 13, 12.5, M(dough, "food", 0.06));
      ell(22, 55 + y * 0.6, 4, 3.5, lit(24, 53 + y));
      ell(46, 55 + y * 0.6, 4, 3.5, lit(44, 53 + y));
    }, 1.1);
    icing(24, 52 + y * 0.6, -0.55, 0.83);
    icing(44, 52 + y * 0.6, 0.55, 0.83);
    icing(16, 33 + y - wave * 0.8, -1, 0);
    icing(52, 33 + y + wave * 0.8, 1, 0);
    for (const ex of [29, 39]) {
      ell(ex, 17 + y, 2, 2.5, INK);
      ell(ex, 18 + y, 1.2, 1.1, C("#5a2a3a"));
      glint(ex - 0.8, 16 + y, WHITE);
      glint(ex + 0.6, 18.4 + y, WHITE, 1);
    }
    for (const ex of [25, 43]) ell(ex, 22 + y, 2.4, 1.6, (lx, ly, X, Y) => ((X + Y) & 1 ? RED[9] : RED[11]));
    const mouth = [], brow = [];
    for (let x = -5; x <= 5; x += 0.5) mouth.push([34 + x, 26.2 + y - x * x * 0.13]);
    for (let x = -5; x <= 5; x += 1) brow.push([34 + x, 9.6 + y - (((x + 5) % 4 < 2) ? 1 : -0.2)]);
    path(mouth, icingS, 4);
    path(mouth, icingW, 2);
    path(brow, icingS, 3);
    path(brow, icingW, 2);
    part(() => {
      poly([[34, 31 + y], [26.8, 26.6 + y], [27.4, 31 + y], [26.8, 35.4 + y]], M(GRN, "cloth"));
      poly([[34, 31 + y], [42.2, 26.6 + y], [41.6, 31 + y], [42.2, 35.4 + y]], M(GRN, "cloth", -0.05));
      line(28, 29 + y, 32, 30.6 + y, GRN[11], 1); line(28, 33.4 + y, 32, 31.6 + y, GRN[2], 1);
      line(40.8, 29 + y, 36.4, 30.6 + y, GRN[11], 1); line(40.8, 33.4 + y, 36.4, 31.6 + y, GRN[2], 1);
      ell(34, 31 + y, 2.5, 2.5, GRN);
    });
    for (const [by, r] of [[39, RED], [46, GRN]]) {
      part(() => { ell(34, by + y, 2.7, 2.7, r); });
      glint(33.2, by - 1 + y, WHITE);
      for (const d of [-0.7, 0.7]) glint(34 + d, by + 0.3 + y, r[1], 1);
    }
    if (hop < 0.35) {
      for (let k = 0; k < 9; k++) {
        glint(13 + k * 0.6, 61.4 - (k % 3) * 0.3, dough[13], 1);
        glint(50 + k * 0.6, 61.4 - (k % 2) * 0.4, dough[13], 1);
      }
    }
    sparkle(10, 13, f % 24 < 10 ? 2 : 0, GOLD[11]);
    sparkle(57, 17, (f + 12) % 24 < 10 ? 2 : 0, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return gingerbread_man_hi;
},
function(){
const sperm_whale_hi = (() => {
  // マッコウクジラ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const hide = R("141226 221f38 333650 484d6c 626886 828aa8 a8b0c8 d0d6e8", 20);
  const skinAt = (l, X, Y) => pick(hide, l + NZ[Y * S + X] * 0.13 + (HS[Y * S + X] > 0.96 ? 0.09 : 0), X, Y);
  function scene(f) {
    const ph = f / 48 * TAU, b = Math.sin(ph), tail = Math.sin(ph * 2) * 5;
    part(() => {
      const tx = 54, ty = 37 + b + tail * 0.8;
      seg(40, 36 + b, tx, ty, 8, 2.5, (x, y, X, Y) => skinAt(0.56 - (y - (33 + b + tail * (x - 40) / 18)) * 0.035, X, Y));
      poly([[tx - 2, ty], [tx + 4, ty - 6], [tx + 8, ty - 11], [tx + 7, ty - 3], [tx + 4, ty + 1], [tx + 7, ty + 6], [tx + 6, ty + 10], [tx + 1, ty + 5]], (x, y, X, Y) => skinAt(0.6 - (y - ty) * 0.022, X, Y));
      line(tx + 2, ty - 4, tx + 7, ty - 9.6, hide[15], 2, true);
      line(tx + 2, ty + 3, tx + 6, ty + 8, hide[5], 1, true);
    });
    const open = (Math.sin(ph * 2 - 1) + 1) * 1.6;
    part(() => {
      seg(31, 46 + b, 10, 47 + b + open, 3, 1.4, R("858ca6 b9bfd2 e6e9f2"));
      for (let x = 11.6; x < 28; x += 2.2) {
        const ty = 45.2 + b + open * (30 - x) / 20;
        poly([[x - 0.6, ty], [x, ty - 1.8], [x + 0.6, ty]], WHITE);
      }
    });
    part(() => {
      const body = [[6, 25], [7.2, 22], [9, 21], [15, 19.6], [24, 20], [30, 21], [40, 25], [46, 29], [50, 33], [49.4, 38], [48, 42], [44, 45], [40, 47], [30, 48], [26, 44], [10, 43], [6.6, 41], [5.6, 33]];
      poly(body.map((q) => [q[0], q[1] + b]), (x, y, X, Y) => {
        const v = (y - 20 - b) / 27;
        let l = 0.82 - v * 0.7 - Math.max(0, x - 34) * 0.007;
        if (v < 0.08) l += 0.14;
        if (y - b > 43) l = 0.3 - (y - b - 43) * 0.02;
        return skinAt(l, X, Y);
      });
      path([[10, 22 + b], [17, 21.6 + b], [28, 23 + b]], hide[18], 2);
      line(7.6, 25 + b, 7.4, 31 + b, hide[15], 2);
      path([[10, 43 + b], [19, 43.4 + b], [28, 43 + b]], hide[2], 2);
      // 傷跡と皮のしわ
      for (const q of [[13, 28], [20, 26], [17, 34], [39, 30], [43, 36], [24, 31], [36, 40]]) {
        line(q[0], q[1] + b, q[0] + 3, q[1] + 1 + b, hide[13], 1);
        line(q[0] + 0.4, q[1] + 0.7 + b, q[0] + 2.6, q[1] + 1.5 + b, hide[4], 1);
      }
      for (let k = 0; k < 4; k++) path([[33 + k * 3.2, 29 + b + k], [34.4 + k * 3, 34 + b + k * 0.6], [33.8 + k * 2.8, 39 + b + k * 0.6]], hide[5], 1);
    });
    ell(29, 39 + b, 2.6, 2.6, hide[11]);
    ell(29, 39 + b, 1.9, 1.9, INK);
    glint(28.4, 38.3 + b, WHITE);
    ell(23, 39 + b, 2.2, 1.1, (lx, ly, X, Y) => ((X + Y) & 1 ? RED[9] : hide[10]));
    part(() => {
      seg(36, 44 + b, 44, 52 + b + tail * 0.3, 3.5, 1.6, M(hide.slice(3, 16), "soft"));
      line(37, 44 + b, 42, 49 + b + tail * 0.2, hide[14], 1);
    });
    ell(12, 21 + b, 1.7, 0.8, INK);
    const t = ((f + 9) % 24) / 24, len = Math.min(1, t * 2.2);
    if (t < 0.85) {
      for (let k = 0; k < 40; k++) {
        const u = k / 40 * len, x = 12 - u * 7, y = 19 + b - u * 13, w = u * 3.5;
        glint(x, y, WHITE);
        glint(x - w, y + w * 0.3, BLU[12], k % 3 ? 1 : 2);
        glint(x + w, y - w * 0.3, BLU[12], k % 3 ? 1 : 2);
        if (k % 4 === 0) { glint(x, y - 1, BLU[9], 1); glint(x - w * 0.5, y + 0.5, BLU[9], 1); }
      }
      if (len >= 1) for (const q of [[-4, -1], [-2, 4], [4, -4], [7, -1], [1, -5], [-4, 3], [3, -2]]) {
        glint(7 + q[0], 7 + b + q[1] + (t - 0.45) * 8, BLU[9]);
      }
    }
    for (let k = 0; k < 5; k++) {
      const u = (f / 48 + k / 5) % 1, x = 14 + k * 9, y = 60 - u * 6;
      glint(x, y, BLU[12]); glint(x + 1, y, BLU[9]); glint(x - 0.8, y + 0.6, BLU[9], 1); glint(x + 0.4, y - 0.8, WHITE, 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return sperm_whale_hi;
},
function(){
const byakko_hi = (() => {
  // 白虎の神獣　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const fur = R("565b78 858ca6 aab0c8 c8cede e6e9f2 f8f9ff ffffff", 18);
  const stripe = R("1c1a30 333650 4a5474 6a7898", 8);
  const cloudR = R("127a80 63bdf0 b9e0f4 e6e9f2 ffffff ffffff", 14);
  const eyeR = R("cf8d1e ffcb3d ffe878 fffbd0", 6);
  const F = M(fur, "fur");
  const shadeFur = M(fur, "fur", -0.18);
  const cloudBase = (r) => bake(() => {
    part(() => {
      ell(34 - r, 35, r * 0.8, r * 0.65, cloudR);
      ell(34 + r, 35, r * 0.8, r * 0.65, cloudR);
      ell(34, 33, r, r * 0.85, cloudR);
    }, 0.6);
    for (const [ox, oy, rr] of [[-r, 1, r * 0.45], [0, -1, r * 0.55], [r, 1, r * 0.45]]) {
      const pts = [];
      for (let k = 0; k <= 14; k++) { const a = k * 0.34; pts.push([34 + ox + Math.cos(a) * rr * (1 - k * 0.05), 34 + oy + Math.sin(a) * rr * 0.7 * (1 - k * 0.05)]); }
      path(pts, cloudR[4], 1, true);
    }
  });
  const c5 = cloudBase(5), c45 = cloudBase(4.5);
  function stripeSeg(x0, y0, x1, y1, r0, r1) { seg(x0, y0, x1, y1, r0 * 0.9, r1 * 0.9, stripe, true); }
  function scene(f) {
    const ph = f / 48 * TAU, br = Math.sin(ph), roar = (Math.sin(ph * 2) + 1) / 2, step = Math.max(0, Math.sin(ph * 2)) * 4;
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 70; i++) {
        const a = ph * 2 + k * TAU / 3 + i * 0.028, rx = 25 - k * 3;
        const x = 34 + Math.cos(a) * rx, y = 20 + k * 13 + Math.sin(a) * 7;
        glint(x, y, i > 50 ? BLU[12] : i > 25 ? C("#b4fbe8") : C("#2fc0b4"), i > 30 ? 2 : 1);
      }
    }
    part(() => {
      const sw = Math.sin(ph) * 2;
      seg(50, 41, 57, 33, 3.6, 3, F);
      seg(57, 33, 56 + sw, 22, 3, 2.8, F);
      seg(56 + sw, 22, 50 + sw, 18, 2.8, 2, F);
      for (const q of [[54, 38], [57, 31], [56 + sw, 25], [54 + sw, 20]]) stripeSeg(q[0] - 3, q[1] - 1, q[0] + 3, q[1] + 1, 1.3, 1.3);
    });
    part(() => {
      seg(34, 46, 34, 54, 3.6, 3.4, shadeFur);
      seg(50, 46, 52, 55, 3.8, 3.4, shadeFur);
      stripeSeg(31, 50, 34, 51, 0.9, 0.4); stripeSeg(55, 50, 52, 49, 0.9, 0.4);
    });
    part(() => {
      ell(40, 42 + br, 15, 10, F);
      for (const x of [35, 42, 49]) {
        poly([[x - 2, 31 + br], [x + 3, 31 + br], [x + 0.6, 38 + br], [x + 1, 42.5 + br], [x - 0.6, 38 + br]], (lx, ly, X, Y) => (cur[Y * S + X] ? pick(stripe, 0.7 - (ly - 33) * 0.06, X, Y) : 0));
      }
    });
    part(() => {
      seg(46, 46, 45, 55, 5, 3.6, F);
      ell(44, 56, 4.5, 3, F);
      stripeSeg(44, 46, 49.4, 48, 1.4, 0.4);
      stripeSeg(43, 51, 47.4, 52, 1.2, 0.3);
      for (const x of [42, 44, 46]) line(x, 56.6, x - 0.2, 58.4, fur[3], 1);
    });
    part(() => {
      seg(28, 44 + br, 17, 54 - step, 5.5, 3.8, F);
      ell(15, 55 - step, 5, 3.4, F);
      for (const x of [11.8, 14.4, 17]) { line(x, 55.6 - step, x - 0.4, 58 - step, fur[2], 1); glint(x - 1, 58.2 - step, BLU[12], 1); }
      stripeSeg(20, 49 - step * 0.5, 25, 52 - step * 0.5, 1.2, 0.3);
      stripeSeg(23, 45 + br, 28.4, 49 + br, 1.3, 0.3);
    });
    const hx = 24, hy = 25 + br;
    part(() => {
      for (const s of [-1, 1]) {
        poly([[hx + s * 14, hy - 5], [hx + s * 13.4, hy - 17], [hx + s * 10, hy - 15.4], [hx + s * 4, hy - 11]], M(fur, "fur", 0.04));
        poly([[hx + s * 11.8, hy - 8], [hx + s * 11.8, hy - 14.4], [hx + s * 7, hy - 11]], M(R("a3162a ec3d3c ff7a62 ffb4a0 ffd8d0"), "soft"));
        for (let k = 0; k < 3; k++) line(hx + s * (7.4 + k), hy - 10.4, hx + s * (9 + k), hy - 12.6, WHITE, 1);
      }
      ell(hx, hy, 15, 13, M(fur, "fur", 0.14));
      for (const s of [-1, 1]) {
        poly([[hx + s * 12, hy + 3], [hx + s * 18, hy + 7], [hx + s * 13.4, hy + 7], [hx + s * 14.6, hy + 11], [hx + s * 7, hy + 10]], M(fur, "fur", 0.08));
        stripeSeg(hx + s * 15.4, hy - 2, hx + s * 9, hy - 1, 0.3, 1.4);
        stripeSeg(hx + s * 16, hy + 3, hx + s * 10.6, hy + 3, 0.3, 1.2);
        stripeSeg(hx + s * 15, hy + 6.8, hx + s * 11.6, hy + 6, 0.2, 0.8);
      }
      // 額の王の模様
      stripeSeg(hx, hy - 13, hx, hy - 6.4, 1.4, 0.4);
      stripeSeg(hx - 5, hy - 11, hx - 1.6, hy - 9.6, 1.2, 0.4);
      stripeSeg(hx + 5, hy - 11, hx + 1.6, hy - 9.6, 1.2, 0.4);
      stripeSeg(hx - 2.6, hy - 7.4, hx + 2.6, hy - 7.4, 0.6, 0.6);
    });
    for (const s of [-1, 1]) {
      seg(hx + s * 10.4, hy - 6, hx + s * 3, hy - 3, 0.6, 1.2, INK);
      ell(hx + s * 6.5, hy - 1, 3.3, 2.7, INK);
      ell(hx + s * 6.5, hy - 0.9, 2.6, 1.9, eyeR);
      ell(hx + s * 6, hy - 0.9, 0.55, 1.6, INK);
      glint(hx + s * 6 - 1.1, hy - 1.8, WHITE);
      line(hx + s * 3.4, hy + 0.6, hx + s * 2.6, hy + 3, fur[5], 1);
    }
    part(() => { ell(hx, hy + 6, 7, 4.5, M(fur, "soft", 0.2)); }, 0.7);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) glint(hx + s * (3.2 + k * 1.3), hy + 4.6 + (k % 2) * 0.8, fur[3], 1);
      line(hx + s * 5, hy + 5, hx + s * 16, hy + 1.6, WHITE, 1);
      line(hx + s * 5, hy + 6.4, hx + s * 17, hy + 5.4, fur[9], 1);
    }
    const mh = 1.8 + roar * 2.4;
    ell(hx, hy + 8, 4.5, mh, RED[0]);
    ell(hx, hy + 8 + mh * 0.45, 2.8, mh * 0.45, M(RED.slice(5), "soft"));
    for (const s of [-1, 1]) {
      poly([[hx + s * 3.8, hy + 8 - mh * 0.75], [hx + s * 1.8, hy + 8 - mh * 0.9], [hx + s * 2.8, hy + 8.6]], WHITE);
      poly([[hx + s * 3.2, hy + 8 + mh * 0.75], [hx + s * 1.8, hy + 8 + mh * 0.9], [hx + s * 2.6, hy + 7.6 + mh * 0.2]], WHITE);
    }
    poly([[hx - 2.6, hy + 2.8], [hx + 2.6, hy + 2.8], [hx, hy + 6]], INK);
    line(hx - 1.6, hy + 3.4, hx - 0.2, hy + 3.4, RED[10], 2);
    use(c5, 14 + br - 34, 57 - 34);
    use(c5, 35 - br - 34, 58 - 34);
    use(c45, 52 + br - 34, 55 - 34);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return byakko_hi;
},
function(){
const aloha_shirt_hi = (() => {
  // アロハシャツ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const sky = R("1c4a8c 2653a8 2f88d8 4aa8e8 63bdf0 8ed4f8 b8ecff", 18);
  const petal = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0", 14);
  const leafR = R("0e3428 14453a 1f7040 3aa04a 74c850 c2ee78", 12);
  const onShirt = (X, Y) => cur[Y * S + X] !== 0;
  function flower(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.2, px = x + Math.cos(a) * r * 0.6, py = y + Math.sin(a) * r * 0.6;
      ell(px, py, r * 0.55, r * 0.55, (lx, ly, X, Y) => {
        const d = Math.hypot(lx - x, ly - y) / r;
        return pick(petal, 0.12 + d * 0.62 - ((lx - x) + (ly - y)) / r * 0.14, X, Y);
      }, true);
      line(x, y, px + Math.cos(a) * r * 0.25, py + Math.sin(a) * r * 0.25, petal[3], 1, true);
    }
    ell(x, y, r * 0.3, r * 0.3, petal[1], true);
    line(x, y, x + r * 0.62, y - r * 0.62, GOLD[11], 2, true);
    for (const d of [[0.62, -0.62], [0.72, -0.38], [0.42, -0.7]]) glint(x + r * d[0], y + r * d[1], GOLD[8]);
  }
  function leaf(x, y, dx, dy) {
    const mx = x + dx * 0.5, my = y + dy * 0.5;
    seg(x, y, mx, my, 0.5, 2.8, leafR, true);
    seg(mx, my, x + dx, y + dy, 2.8, 0.3, leafR, true);
    line(x, y, x + dx * 0.85, y + dy * 0.85, leafR[10], 1, true);
    const L = Math.hypot(dx, dy);
    for (const t of [0.3, 0.5, 0.68]) {
      for (const s of [-1, 1]) line(x + dx * t, y + dy * t, x + dx * (t + 0.16) - s * dy / L * 2, y + dy * (t + 0.16) + s * dx / L * 2, leafR[8], 1, true);
    }
  }
  const memo = [];
  function scene(f) {
    const key = f % 24;
    if (memo[key]) { fb.set(memo[key].fb); for (const v of memo[key].post) post.push(v); return; }
    paint(key);
    memo[key] = { fb: fb.slice(), post: post.slice() };
  }
  function paint(f) {
    const ph = f / 48 * TAU, flap = (x) => Math.sin(ph * 2 + x * 0.17) * 2.4, sl = Math.sin(ph * 2) * 1.5;
    const shirt = [[23, 9], [45, 9], [62, 20 + sl * 0.5], [56, 32 + sl], [49, 28]];
    for (let x = 50; x >= 18; x -= 2) shirt.push([x + (x - 34) * 0.06 + flap(x) * 0.5, 56 + flap(x)]);
    shirt.push([19, 28], [12, 32 - sl], [6, 20 - sl * 0.5]);
    part(() => {
      poly(shirt, (x, y, X, Y) => {
        const fold = Math.sin((x + flap(y) * 1.5) * 0.33 + y * 0.05);
        return pick(sky, 0.62 + fold * 0.17 - (y - 30) * 0.0036 + ((X + Y) & 1 ? 0.02 : -0.02), X, Y);
      });
      leaf(17, 24, -9, -3); leaf(26, 29, -5, 11); leaf(45, 24, 12, 0);
      leaf(40, 40, -11, 7); leaf(42, 46, 9, 8); leaf(24, 48, 8, 7);
      flower(24, 20, 6.5); flower(43, 34, 7.5); flower(24, 41, 7); flower(48, 53, 5.5);
      flower(54, 22 + sl * 0.5, 4); flower(13, 25 - sl * 0.5, 3.5);
      path([[19, 28], [20, 23], [21, 19]], sky[2], 2, true);
      path([[49, 28], [48, 23], [47, 19]], sky[2], 2, true);
      line(12, 31 - sl, 7, 21 - sl * 0.5, sky[16], 2, true);
      line(56, 31 + sl, 61, 21 + sl * 0.5, sky[16], 2, true);
      const hem = [];
      for (let x = 19; x <= 49; x += 2) hem.push([x + (x - 34) * 0.06 + flap(x) * 0.5, 54 + flap(x)]);
      for (let i = 0; i < hem.length; i++) line(hem[i][0], hem[i][1], hem[i][0] + 1, hem[i][1], sky[14], 1, true);
    });
    line(34, 23, 34, 57, sky[2], 2, true);
    line(35, 23, 35, 57, sky[15], 1, true);
    part(() => {
      poly([[27, 9], [41, 9], [34, 24]], M(SKIN, "soft", -0.18));
      poly([[28, 9], [40, 9], [34, 20]], M(SKIN, "soft", 0.04));
    }, 0.5);
    part(() => {
      poly([[23, 8], [28, 8], [35, 24], [29, 22], [26, 18], [23, 19]], M(sky, "cloth", 0.24));
      line(25, 10, 33, 22, WHITE, 1);
    });
    part(() => {
      poly([[45, 8], [40, 8], [33, 24], [39, 22], [42, 18], [45, 19]], M(sky, "cloth", 0.08));
      line(43, 10, 35, 22, sky[16], 1);
    });
    for (const y of [28, 36, 44, 52]) {
      part(() => { ell(36, y, 1.7, 1.7, CREAM); });
      glint(35.6, y, CREAM[2], 1); glint(36.6, y, CREAM[2], 1);
    }
    for (let k = 0; k < 3; k++) {
      const u = (f / 48 * 2 + k / 3) % 1, x = 4 + u * 12, y = 44 + k * 7;
      for (let i = 0; i < 14; i++) glint(x + i * 0.45, y - Math.sin(i * 0.36), i > 9 ? WHITE : C("#b4fbe8"), i > 3 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return aloha_shirt_hi;
},
function(){
const kaisendon_hi = (() => {
  // 海鮮丼　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const bowl = R("0e1440 1c2a6e 2653a8 2f88d8 63bdf0 b8ecff", 18);
  const salmon = R("8a2c10 c24a12 ee6a1f ff8a2e ffac60 ffd8b0", 14);
  const tuna = R("4a0614 6e0f1e a3162a d02432 ec3d3c ff8a80", 14);
  const roeR = R("8a2008 d0400c ff6a14 ff9a2e ffd070", 10);
  const dish = bake(() => {
    part(() => {
      scan(7, 36, 61, 60, (x, y, X, Y) => {
        const nx = (x - 34) / 27.3, ny = (y - 36) / 22.4;
        if (nx * nx + ny * ny > 1 || y < 36) return 0;
        let l = 0.56 - nx * 0.34 - ny * 0.24 + NZ[Y * S + X] * 0.06;
        if (nx > -0.7 && nx < -0.56 && ny < 0.66) l += 0.3;
        return pick(bowl, l, X, Y);
      });
      rect(23, 57, 23, 4.4, M(bowl, "metal", -0.08));
      line(23, 58, 45, 58, bowl[14], 1);
      // 白い波模様
      for (let x = 8.4; x <= 60; x += 0.3) {
        const e = Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2)));
        const y = 44.6 + 5 * e + Math.sin(x * 1.25) * 1.2;
        glint(x, y, 0, 1);
        line(x, y, x, y + 0.4, WHITE, 2, true);
        line(x, y + 5, x, y + 5, bowl[15], 2, true);
      }
      post.length = 0;
      for (let x = 12; x <= 56; x += 5.5) {
        const y = 47.2 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2)));
        ell(x, y, 0.8, 0.8, WHITE, true);
      }
    });
    part(() => { ell(34, 36, 27.2, 10.2, R("858ca6 b9bfd2 e6e9f2 ffffff")); });
    part(() => { ell(34, 35, 23.5, 8, M(CREAM, "food", 0.14)); });
    for (let k = 0; k < 150; k++) {
      const a = h2(k, 3) * TAU, d = Math.sqrt(h2(k, 9));
      const x = 34 + Math.cos(a) * d * 22, y = 35 + Math.sin(a) * d * 7.2;
      line(x, y, x + 0.5, y + 0.2, k % 3 ? WHITE : CREAM[6], 2, true);
    }
    for (let k = 0; k < 3; k++) part(() => {
      const x = 36 + k * 6, y = 27 + k * 2.5;
      seg(x, y, x + 5, y + 9, 3.6, 3.6, M(salmon, "soft"));
      for (const o of [1, 4, 7.4]) path([[x - 2.6 + o * 0.5, y + o + 1.2], [x + o * 0.5, y + o - 0.2], [x + 3 + o * 0.5, y + o - 0.4]], salmon[12], 1, true);
      line(x - 1, y - 2, x + 2, y + 2, salmon[13], 2, true);
    });
    for (let k = 0; k < 3; k++) part(() => {
      const x = 14 + k * 5.5, y = 34 - k * 3.5;
      seg(x, y, x + 6, y + 6, 4, 4, M(tuna, "soft"));
      line(x - 2, y - 1, x + 3, y - 3, tuna[13], 2, true);
      for (const o of [1.5, 4.5]) line(x + o - 2, y + o + 2, x + o + 3, y + o - 1.4, tuna[10], 1, true);
    });
    part(() => {
      seg(17, 38, 27, 42, 3.6, 3.6, M(WHT, "soft"));
      for (let o = 1; o < 10; o += 2.2) line(17 + o, 36 + o * 0.4, 16 + o, 40.6 + o * 0.4, WHT[5], 1, true);
    });
    part(() => {
      poly([[29, 39], [33, 29.6], [36, 39], [33, 43]], M(GRN, "cloth"));
      line(33, 31, 32.8, 42, GRN[12], 1);
      for (const y of [34, 37, 40]) { line(33, y, 30.6, y - 1.6, GRN[11], 1, true); line(33, y, 35, y - 1.8, GRN[2], 1, true); }
    });
  });
  const roe = [[36, 40], [41, 39], [46, 40], [39, 36], [44, 36], [38, 43], [43, 43], [49, 37], [41, 33]];
  const garnish = bake(() => {
    roe.forEach((q) => {
      part(() => { ell(q[0], q[1], 3, 2.8, roeR); ell(q[0] + 0.6, q[1] + 0.6, 1.2, 1.1, roeR[1], true); });
    });
    part(() => { ell(31, 26, 3.5, 3, M(GRN, "food")); });
  });
  function scene(f) {
    const t = f / 48;
    const lift = t < 0.2 ? 0 : t < 0.45 ? (t - 0.2) / 0.25 : t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    use(dish);
    use(garnish);
    roe.forEach((q, k) => {
      const on = (Math.floor(f / 4) + k) % 4 === 0;
      glint(q[0] - 1, q[1] - 1, on ? WHITE : roeR[9]);
      if (on) sparkle(q[0] - 1, q[1] - 1, 1.2, GOLD[11]);
    });
    const sx = 25, sy = 26 - lift * 10;
    part(() => {
      seg(sx - 5, sy + 2, sx + 4, sy - 1, 3.6, 3.6, M(tuna, "soft"));
      line(sx - 6, sy, sx + 3, sy - 3, tuna[13], 2, true);
      for (const o of [-3.6, -0.6, 2.4]) line(sx + o - 1.4, sy + 4, sx + o + 1.4, sy - 2.4, tuna[11], 1, true);
    });
    part(() => { seg(sx + 1, sy - 2, 57, sy - 12, 1.1, 1.8, M(WOOD, "wood", 0.04)); line(sx + 4, sy - 2.8, 55, sy - 12, WOOD[11], 1, true); });
    part(() => { seg(sx + 2, sy + 2, 60, sy - 7, 1.1, 1.8, M(WOOD, "wood", -0.08)); line(sx + 5, sy + 1.2, 58, sy - 7, WOOD[9], 1, true); });
    const u = (f % 16) / 16;
    line(sx - 4 + u * 7, sy - u * 2, sx - 3 + u * 7, sy - u * 2.3, WHITE, 2, true);
    if (lift > 0.8) sparkle(12, sy - 4, f % 8 < 4 ? 2 : 1, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return kaisendon_hi;
},
function(){
const barista_latte_hi = (() => {
  // バリスタ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const hair = R("2e1418 4a2620 733828 a55a30 d0884a", 12);
  const shirtR = R("565b78 858ca6 b9bfd2 e6e9f2 ffffff", 14);
  const apron = R("120c1a 1c1830 333650 4a5070", 10);
  const coffee = R("3c1c10 5a2c18 8a4a22 a86430 c88448", 10);
  const cupR = R("4a0614 6e0f1e a3162a d02432 ec3d3c ff8a80", 14);
  const foam = C("#fff4dc"), foam2 = C("#ecd6b8");
  function hairFill(l) {
    return (x, y, X, Y) => pick(hair, l - (x - 34) * 0.008 - (y - 16) * 0.012 + (Math.sin(x * 2.1 + NZ[Y * S + X] * 7 + y * 0.4) > 0.75 ? 0.17 : 0), X, Y);
  }
  function scene(f) {
    const ph = f / 48 * TAU, br = Math.sin(ph) * 0.8, tilt = Math.sin(ph * 2) * 0.9;
    part(() => {
      ell(47, 9 + br, 6, 5.5, hairFill(0.52));
      path([[43, 9 + br], [46, 6 + br], [50, 7 + br], [51, 10 + br], [48, 12 + br]], hair[2], 1);
      ell(46, 13 + br, 3, 2, M(RED, "cloth"));
    });
    part(() => { ell(34, 20 + br, 15, 13, hairFill(0.44)); });
    part(() => { poly([[20, 36], [27, 31], [41, 31], [49, 36], [51, 56], [18, 56]], (x, y, X, Y) => pick(shirtR, 0.86 - (x - 20) / 62 + Math.sin(x * 0.7 + y * 0.18) * 0.07, X, Y)); });
    part(() => {
      poly([[27, 37], [41, 37], [46, 56], [22, 56]], M(apron, "cloth"));
      line(27, 37, 30, 31 + br, apron[3], 3); line(41, 37, 38, 31 + br, apron[3], 3);
      line(26, 45, 42, 45, apron[7], 2);
      rect(29, 47, 11, 5, apron[2]);
      line(29.5, 47, 39, 47, apron[9], 1);
      for (let x = 28; x < 41; x += 1.4) glint(x, 38.4, apron[8], 1);
      line(28, 39, 24, 54, apron[6], 1);
    });
    part(() => {
      ell(33, 22 + br, 11.5, 11, M(SKIN, "soft", 0.12));
    }, 0.6);
    part(() => {
      poly([[20, 21 + br], [21, 12 + br], [24.6, 9.4 + br], [28, 8 + br], [34, 7.6 + br], [40, 9 + br], [45, 12 + br], [47, 15 + br], [46, 23 + br], [44, 19 + br], [42, 16 + br], [38, 15.4 + br], [35, 14 + br], [30, 19 + br], [29, 16.6 + br], [28, 15 + br], [23, 18 + br]], hairFill(0.56));
      path([[24, 13 + br], [27, 10.6 + br], [33, 9.6 + br]], hair[9], 2);
      path([[37, 10.6 + br], [41, 12 + br], [43.4, 14.4 + br]], hair[8], 1);
    }, 0.7);
    const blink = f > 40 && f < 44;
    for (const ex of [28, 38]) {
      line(ex - 1.6, 20 + br, ex + 1.4, 19.6 + br, hair[3], 1);
      if (blink) line(ex - 1.4, 24 + br, ex + 1.4, 24 + br, INK, 2);
      else {
        ell(ex, 23.5 + br, 1.6, 2.4, INK);
        ell(ex, 24.6 + br, 1.0, 1.0, C("#7a3a30"));
        glint(ex - 0.6, 22.2 + br, WHITE);
        line(ex - 1.8, 21.4 + br, ex + 1.2, 21 + br, INK, 1);
      }
    }
    for (const ex of [24, 42]) ell(ex, 27 + br, 2.1, 1.2, (lx, ly, X, Y) => ((X + Y) & 1 ? RED[9] : SKIN[10]));
    glint(33, 26.4 + br, SKIN[4], 1);
    path([[31, 29 + br], [33, 30.2 + br], [35, 29 + br]], RED[1], 2);
    part(() => { seg(48, 37, 50, 45, 4, 3.6, M(shirtR, "cloth")); });
    part(() => {
      poly([[37, 34 + tilt], [50, 36 + tilt], [46, 47 + tilt], [37, 44 + tilt]], (x, y, X, Y) => pick(MET, 0.62 + Math.sin((x - 36) * 0.75) * 0.28 - (y - 34) * 0.012, X, Y));
      poly([[37, 34 + tilt], [31, 38 + tilt], [38, 39 + tilt]], M(MET, "soft", 0.1));
      line(37.6, 36 + tilt, 49, 37.4 + tilt, MET[2], 1);
      line(39, 35 + tilt, 48, 36 + tilt, WHITE, 1);
      path([[49, 37 + tilt], [53, 39 + tilt], [52, 44 + tilt], [48, 45 + tilt]], MET[5], 3);
    });
    part(() => { ell(49, 43 + tilt, 3.2, 3, SKIN); line(47, 42 + tilt, 50.6, 42.4 + tilt, SKIN[4], 1); });
    for (let y = 39 + tilt; y < 49; y += 0.4) {
      const x = 31 - (y - 38 - tilt) * 0.35;
      glint(x, y, WHITE, 2);
      glint(x + 0.7, y, Math.floor(y * 2 + f) % 4 < 2 ? foam : shirtR[10], 1);
    }
    part(() => {
      ell(47, 57, 4.5, 4, M(WHT, "soft")); ell(47, 57, 2, 1.8, 0 + apron[3]);
      scan(12, 50, 46, 62, (x, y, X, Y) => {
        const nx = (x - 29) / 16.2, ny = (y - 50) / 11.4;
        if (nx * nx + ny * ny > 1 || y < 50) return 0;
        return pick(cupR, 0.6 - nx * 0.34 - ny * 0.24 + (nx > -0.68 && nx < -0.52 ? 0.24 : 0), X, Y);
      });
    });
    part(() => { ell(29, 51, 16, 6.5, R("858ca6 b9bfd2 e6e9f2 ffffff")); });
    ell(29, 51, 13.8, 5, coffee[2]);
    ell(29, 51.3, 13, 4.4, (x, y, X, Y) => pick(coffee, 0.55 - (x - 29) * 0.012 + NZ[Y * S + X] * 0.34, X, Y));
    const grow = Math.min(1, ((f + 30) % 48) / 32);
    line(19, 51, 19 + 19 * grow, 51, foam, 2);
    for (let k = 0; k < 5; k++) {
      if (k / 5 > grow) break;
      const x = 21 + k * 3.6, w = 3.5 - k * 0.45;
      for (const s of [-1, 1]) {
        path([[x, 51 + s * w], [x + 1.6, 51 + s * w * 0.72], [x + 2.6, 51]], foam, 2);
        path([[x + 1, 51 + s * w * 0.9], [x + 2.6, 51 + s * w * 0.45], [x + 3.2, 51]], foam2, 1);
      }
    }
    part(() => {
      ell(14, 56, 3.2, 3, SKIN);
      for (const y of [55, 56.6]) line(13, y, 16.8, y, SKIN[4], 1);
    });
    steam(12, 46, 16, f, 0.1);
    steam(55, 52, 16, f, 0.6);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return barista_latte_hi;
},
function(){
const cloud_chamber_hi = (() => {
  // 霧箱　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const glass = R("10183c 1c2a6e 2653a8 2f88d8 63bdf0 b8ecff e8fbff", 18);
  const metalM = M(MET, "metal", -0.05);
  const inside = R("0a0814 171120 1c1c40 1c2a6e 2c3a80", 10);
  const chamber = bake(() => {
    part(() => {
      rect(7, 47, 55, 12, metalM);
      rect(7, 47, 55, 2.2, M(MET, "soft", 0.22));
      rect(10, 59, 6, 3.4, M(MET, "metal", -0.3)); rect(53, 59, 6, 3.4, M(MET, "metal", -0.3));
      for (let x = 14; x <= 30; x += 3) { rect(x, 52, 1.2, 5, MET[1]); line(x + 1.2, 52, x + 1.2, 56.6, MET[12], 1); }
      for (const [x, y] of [[9, 50.4], [59, 50.4], [9, 57], [59, 57]]) { ell(x, y, 0.8, 0.8, MET[2]); glint(x - 0.3, y - 0.3, MET[13], 1); }
      for (const x of [42, 50]) ell(x, 54, 3.3, 3.3, MET[2]);
    });
    part(() => { poly([[10, 18], [18, 9], [61, 9], [61, 39], [53, 47], [10, 47]], glass[9]); }, 0.6);
    poly([[12, 18], [19, 11], [59, 11], [52, 18]], (x, y, X, Y) => pick(glass, 0.82 - (y - 11) * 0.02 + (Math.sin(x * 0.4 - y * 0.4) > 0.8 ? 0.16 : 0), X, Y));
    poly([[54, 19], [59, 13], [59, 38], [54, 44]], (x, y, X, Y) => pick(glass, 0.5 - (y - 20) * 0.008, X, Y));
    rect(12, 20, 40, 26, (x, y, X, Y) => pick(inside, 0.92 - (y - 20) * 0.026 + NZ[Y * S + X] * 0.08, X, Y));
    poly([[13, 39], [20, 33], [51, 33], [51, 39], [45, 45], [13, 45]], (x, y, X, Y) => pick(inside, 0.04 + NZ[Y * S + X] * 0.1, X, Y));
    line(20, 33, 20, 20, inside[9], 1);
    line(20, 33, 51, 33, inside[9], 1);
  });
  const fog = [C("#565b78"), C("#858ca6"), C("#aab4cc")];
  function scene(f) {
    const ph = f / 48 * TAU;
    use(chamber);
    part(() => {
      ell(42, 54, 2.5, 2.5, f % 16 < 8 ? GRN : M(GRN, "soft", -0.35));
      ell(50, 54, 2.5, 2.5, BLU);
    });
    glint(41.2, 53.2, WHITE); glint(49.2, 53.2, WHITE);
    for (let Y = Math.round(30.5 * Z); Y <= Math.round(45 * Z); Y++) {
      const y = Y / Z;
      for (let X = Math.round(13.5 * Z); X <= Math.round(51 * Z); X++) {
        const x = X / Z;
        const v = Math.sin(x * 0.28 + ph + y * 0.2) + Math.sin(x * 0.13 - ph * 2 + y * 0.55) + NZ[Y * S + X] * 0.9;
        const d = B4[(Y & 3) * 4 + (X & 3)] / 16;
        if (v - d * 1.1 > 0.55) put(X, Y, fog[v > 1.65 ? 2 : y > 39 ? 1 : 0]);
      }
    }
    const tracks = [
      [15, 24, 45, 42, 0.0, 1], [48, 22, 28, 43, 0.17, 0], [16, 41, 49, 30, 0.34, 1],
      [22, 22, 26, 44, 0.5, 0], [49, 43, 18, 33, 0.66, 1], [38, 23, 47, 36, 0.82, 0]
    ];
    for (const q of tracks) {
      const t = (f / 48 * 2 + q[4]) % 1;
      if (t > 0.6) continue;
      const head = Math.min(1, t / 0.2), n = Math.floor(head * 80);
      for (let i = 0; i <= n; i++) {
        const u = i / 80, x = q[0] + (q[2] - q[0]) * u, y = q[1] + (q[3] - q[1]) * u + Math.sin(u * 3) * 1.5 * q[5];
        if (t > 0.42 && (i % 7 < 3)) continue;
        glint(x, y, t > 0.4 ? fog[2] : WHITE, q[5] && t < 0.32 ? 2 : 1);
        if (q[5] && t < 0.32) glint(x, y + 0.9, BLU[10], 1);
        if (h2(i, q[0]) > 0.82) glint(x + (h2(q[1], i) - 0.5) * 2.4, y + (h2(i, q[2]) - 0.5) * 2.4, BLU[12], 1);
      }
      if (t < 0.2) sparkle(q[0] + (q[2] - q[0]) * head, q[1] + (q[3] - q[1]) * head + Math.sin(head * 3) * 1.5 * q[5], 1.3, BLU[12]);
    }
    line(10, 18, 53, 18, WHITE, 2); line(53, 18, 61, 10, glass[15], 2); line(53, 19, 53, 46, glass[15], 2);
    line(11, 19, 11, 45, glass[14], 2); line(19, 9.6, 60, 9.6, glass[17], 1);
    line(15, 26, 22, 21, glass[14], 2); line(15, 30, 19, 27, glass[9], 2); line(15.4, 33, 17, 31.6, glass[8], 1);
    line(55, 24, 58, 20, glass[16], 2); line(55, 28, 57, 25.6, glass[13], 1);
    for (let k = 0; k < 8; k++) {
      const u = (f / 48 + k / 8) % 1, side = k % 2 ? 1 : -1;
      const x = 34 + side * (26 + u * 2.6), y = 48 + u * 10 + Math.sin(k) * 2;
      glint(x, y, BLU[12]); glint(x + side, y, MET[11], 1); glint(x, y + 1, WHITE);
      if (u < 0.6) { glint(x - side, y, WHITE, 1); glint(x, y - 1, MET[11], 1); }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return cloud_chamber_hi;
},
function(){
const walking_cane_t_hi = (() => {
  // T字杖　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const navy = R("0e1438 1c2a6e 2653a8 2f88d8 63bdf0 b8ecff", 14);
  const rubber = R("0c0810 171120 2c2240 3d2f4a 565b78", 10);
  const gripW = R("3c1c14 6a3220 8e4a26 b86e36 d8964e f0bc76 ffdca8", 18);
  const body = bake(() => {
    part(() => {
      seg(31, 13, 31, 36, 3.2, 3.2, M(navy, "soft", -0.04));
      seg(31, 34, 31, 53, 2.4, 2.4, M(navy, "soft", -0.04));
      line(29.6, 16, 29.6, 30, navy[11], 2, true);
      line(29.9, 37, 29.9, 51, navy[10], 1, true);
      seg(31, 32, 31, 36, 3.8, 3.8, M(MET, "metal"));
      line(27.6, 33, 34.4, 33, MET[2], 1, true); line(27.6, 35, 34.4, 35, MET[3], 1, true);
      for (const y of [41, 45, 49]) { ell(31, y, 0.8, 0.8, MET[11]); glint(31 - 0.2, y - 0.2, WHITE, 1); }
    });
    part(() => {
      seg(31, 52, 31, 55, 3, 3, rubber);
      ell(31, 57, 5, 2.8, rubber);
      for (const y of [53, 54.6]) line(28, y, 34, y, rubber[2], 1, true);
      line(27.6, 56, 31, 55.2, rubber[8], 1, true);
    });
    part(() => {
      seg(31, 11, 31, 15, 4, 3.4, M(gripW, "woodv", -0.08));
      seg(17, 10, 45, 10, 4.6, 4.6, M(gripW, "wood", 0.03));
      path([[19, 9], [23, 8.4], [27, 8]], gripW[15], 1, true);
      path([[30, 11], [35, 11.4], [41, 10]], gripW[4], 1, true);
      path([[20, 12], [25, 13]], gripW[2], 1, true);
      path([[34, 8], [40, 8]], gripW[16], 2, true);
      for (let k = 0; k < 3; k++) path([[21 + k, 10 - k * 0.6], [25 + k * 2, 9 - k * 0.3], [29 + k, 10 - k * 0.6], [25 + k, 11 - k * 0.5], [21 + k, 10 - k * 0.6]], gripW[k ? 6 : 3], 1, true);
      for (const x of [18.4, 43.6]) line(x, 7, x, 13, gripW[4], 1, true);
    });
    part(() => { seg(29, 14, 33, 14, 2, 2, M(GOLD, "metal")); });
  });
  function scene(f) {
    const t = (f % 24) / 24, lift = t < 0.6 ? 3 * Math.sin(t / 0.6 * Math.PI) : 0;
    const y = 2 - lift, sw = Math.sin(f / 48 * TAU * 2) * 3;
    part(() => {
      const a = [[36, 14 + y], [41, 18 + y], [45 + sw * 0.5, 24 + y], [46 + sw * 0.8, 30 + y], [46 + sw, 36 + y], [44 + sw, 38.6 + y], [41 + sw, 39 + y], [39.6 + sw * 0.8, 35 + y], [39 + sw * 0.6, 30 + y], [36, 22 + y], [33, 16 + y]];
      path(a, RED[5], 4);
      path(a.map((q) => [q[0] - 0.2, q[1] - 0.2]), RED[8], 2);
      for (let i = 0; i < a.length - 1; i++) line(a[i][0] - 0.4, a[i][1], a[i][0] + 0.4, a[i][1] + 0.6, RED[11], 1, true);
      ell(43 + sw, 38 + y, 2.7, 2.5, GOLD);
      line(41.6 + sw, 38 + y, 44.4 + sw, 38 + y, GOLD[3], 1);
    }, 0.6);
    use(body, 0, y);
    if (t >= 0.58 && t < 0.86) {
      const r = (t - 0.58) * 36;
      for (const s of [-1, 1]) {
        line(31 + s * (7 + r * 0.5), 61, 31 + s * (11 + r), 61, GOLD[9], 3);
        line(31 + s * (7 + r * 0.5), 56 - r * 0.3, 31 + s * (10 + r), 53 - r * 0.6, GOLD[11], 2);
        line(31 + s * (6 + r * 0.4), 59 - r * 0.1, 31 + s * (8 + r * 0.7), 58 - r * 0.2, GOLD[7], 2);
      }
    }
    sparkle(19, 8 + y, f % 24 < 8 ? 2 : 0, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return walking_cane_t_hi;
},
function(){
const thumbs_up_hand_hi = (() => {
  // サムズアップ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let fb = new Uint32Array(S * S);
  const top = new Uint32Array(S * S);
  const post = [];
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const C = (h) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (l + (((b >> 16) & 255) - l) * t) | 0);
  }
  // 暗い色から明るい色への多段階の色の並び
  function R(list, steps) {
    const src = list.split(" ").map((h) => C("#" + h)), n = steps || 14, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const RED = R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb4a0"), GOLD = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0");
  const WOOD = R("4a2620 733828 a55a30 d0884a efb878 ffd9a0"), GRN = R("14453a 1f7040 3aa04a 74c850 c2ee78");
  const BLU = R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff"), MET = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff");
  const WHT = R("858ca6 b9bfd2 e6e9f2 f8f9ff ffffff"), DRK = R("120c1a 251728 3d2f4a 565b78 858ca6");
  const SKIN = R("8e4434 b8674c e5956e ffc49c ffe4c6 fff2e2"), CREAM = R("a98468 c9a98f ecd6b8 fff4dc ffffff");
  const INK = C("#1c1020"), WHITE = C("#ffffff"), LIGHT = C("#fffbe4"), SHADE = C("#1e1038");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const NZ = new Float32Array(S * S), HS = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      NZ[y * S + x] = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.29 + 7, y * 0.29 + 3) * 0.35 - 0.5;
      HS[y * S + x] = h2(x, y);
    }
  }
  const pick = (r, v, X, Y) => {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  // 質感（明るさの増減）
  const TEX = {
    wood: (X, Y, lx, ly) => Math.sin(ly * 4.6 + NZ[Y * S + X] * 9 + Math.sin(lx * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    woodv: (X, Y, lx, ly) => Math.sin(lx * 4.6 + NZ[Y * S + X] * 9 + Math.sin(ly * 0.35) * 1.6) > 0.72 ? -0.17 : NZ[Y * S + X] * 0.16,
    stone: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.34 + (h > 0.92 ? -0.17 : h < 0.06 ? 0.14 : 0); },
    cloth: (X, Y) => ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.09,
    metal: (X, Y, lx) => Math.sin(lx * 0.82 + 0.6) * 0.13 + (h2(X >> 3, Y) - 0.5) * 0.09,
    fur: (X, Y) => (h2(X, (Y + X) >> 2) - 0.5) * 0.17 + NZ[Y * S + X] * 0.1,
    food: (X, Y) => { const h = HS[Y * S + X]; return NZ[Y * S + X] * 0.26 + (h > 0.93 ? 0.14 : h < 0.07 ? -0.14 : 0); },
    soft: (X, Y) => NZ[Y * S + X] * 0.1
  };
  const M = (r, t, k) => ({ r, t: TEX[t], k: k || 0 });

  function paintAt(p, v, X, Y, lx, ly) {
    if (p.r) return pick(p.r, v + p.k + (p.t ? p.t(X, Y, lx, ly) : 0), X, Y);
    return pick(p, v, X, Y);
  }
  function put(X, Y, c) {
    cur[Y * S + X] = c;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // 設計座標(68マス)の範囲を走査して塗る。over は下地がある所だけ塗る指定
  function scan(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(2, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 3, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(2, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 3, Math.ceil((y1 + 0.5) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / Z - 0.5;
      for (let X = xa; X <= xb; X++) {
        if (over && !cur[Y * S + X] && !(cur !== fb && fb[Y * S + X])) continue;
        const c = fn((X + 0.5) / Z - 0.5, ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, p, over) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (typeof p === "number") return p;
      const nz = Math.sqrt(1 - d);
      if (typeof p === "function") return p(lx, ly, X, Y, nx, ny, nz);
      return paintAt(p, cl(0.2 + 0.78 * (-0.42 * nx - 0.52 * ny + 0.72 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, p, over) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (lx, ly, X, Y) => {
      if (!inPoly(pts, lx, ly)) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y);
      return paintAt(p, 0.6 - 0.42 * ((lx - a) / (c - a || 1) - 0.5) - 0.42 * ((ly - b) / (d - b || 1) - 0.5), X, Y, lx, ly);
    }, over);
  }
  function rect(x, y, w, h, p, over) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, over);
  }
  // 太さが変化する丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, over) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L2, 0, 1);
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof p === "number") return p;
      if (typeof p === "function") return p(lx, ly, X, Y, t, (px * -uy + py * ux) / (len * r));
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      return paintAt(p, cl(0.2 + 0.78 * (-0.45 * px / r - 0.55 * py / r + 0.7 * nz), 0, 1), X, Y, lx, ly);
    }, over);
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w, over) {
    const ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z, ex = (x1 + 0.5) * Z, ey = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))) || 1, t = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (ex - ax) * k / n - t / 2), Y = Math.round(ay + (ey - ay) * k / n - t / 2);
      for (let j = 0; j < t; j++) {
        for (let i = 0; i < t; i++) {
          const px = X + i, py = Y + j;
          if (px < 2 || py < 2 || px > S - 3 || py > S - 3) continue;
          if (over && !cur[py * S + px] && !(cur !== fb && fb[py * S + px])) continue;
          put(px, py, c);
        }
      }
    }
  }
  function path(pts, c, w, over) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w, over);
  }

  // まとまりごとに縁の光と影を付け、下の絵との境目を締めて重ねる
  function part(fn, bevel, edge) {
    const sv = [bx0, by0, bx1, by1];
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = top;
    fn();
    cur = fb;
    const k = bevel === undefined ? 1 : bevel;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          if (k) {
            if (!top[i + S + 1] || !top[i + S]) c = mix(c, SHADE, 0.36 * k);
            else if (!top[i + 2 * S + 2]) c = mix(c, SHADE, 0.2 * k);
            else if (!top[i - S - 1] || !top[i - S]) c = mix(c, LIGHT, 0.36 * k);
            else if (!top[i - 2 * S - 2]) c = mix(c, LIGHT, 0.14 * k);
          }
          fb[i] = c;
        } else if (edge !== 0 && fb[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) {
          fb[i] = mix(fb[i], INK, 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * S + x0, y * S + x1 + 1);
    bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    const keep = fb;
    fb = new Uint32Array(S * S);
    cur = fb;
    fn();
    const b = fb;
    fb = keep;
    cur = fb;
    const p = [], e = [];
    for (let i = S; i < S * S - S; i++) {
      if (b[i]) p.push(i);
      else if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) e.push(i);
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(p, (i) => b[i]), e: Int32Array.from(e) };
  }
  function use(L, dx, dy, edge) {
    const ox = Math.round((dx || 0) * Z), o = Math.round((dy || 0) * Z) * S + ox;
    if (edge !== 0) for (let k = 0; k < L.e.length; k++) { const i = L.e[k] + o; if (fb[i]) fb[i] = mix(fb[i], INK, 0.72); }
    for (let k = 0; k < L.p.length; k++) fb[L.p[k] + o] = L.c[k];
  }

  // 輪郭線の付かない光や粒
  function dotPx(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) post.push(Y * S + X, c); }
  function glint(x, y, c, s) {
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = s || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dotPx(X + i - (n >> 1), Y + j - (n >> 1), c);
  }
  function sparkle(x, y, r, c) {
    if (r <= 0) return;
    const X = Math.round((x + 0.5) * Z), Y = Math.round((y + 0.5) * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const col = k < n * 0.45 ? WHITE : c;
      dotPx(X + k, Y, col); dotPx(X - k, Y, col); dotPx(X, Y + k, col); dotPx(X, Y - k, col);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { dotPx(X + a, Y + b, WHITE); if (n > 4) dotPx(X + a * 2, Y + b * 2, c); }
  }
  const STEAM1 = C("#ffffff"), STEAM2 = C("#d9deee"), STEAM3 = C("#aab4cc");
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / 48 + off) % 1;
    for (let k = 0; k < 20; k++) {
      const u = t * h + k * 0.4;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u, fade = u / h;
      glint(X, Y, fade < 0.55 ? STEAM1 : STEAM2, k < 5 || k > 15 ? 1 : 2);
      if (fade < 0.7 && k % 2) glint(X + 0.9, Y + 0.3, STEAM3, 1);
    }
  }

  function begin() { fb.fill(0); cur = fb; post.length = 0; }
  function finish() {
    out.fill(0);
    for (let i = S; i < S * S - S; i++) {
      const c = fb[i];
      if (c) { out[i] = c; continue; }
      const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
      if (n) out[i] = mix(n, INK, 0.82);
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const flesh = R("7c3a2c a85a44 d0805e e8a67e ffc49c ffd8b8 ffead4 fff6ea", 20);
  const F = M(flesh, "soft");
  const hand = bake(() => {
    part(() => {
      poly([[6, 37], [17, 34], [19, 59], [6, 60]], (x, y, X, Y) => pick(BLU, 0.8 - (y - 34) / 46 - (x - 6) * 0.008 + ((X + Y) & 2 ? 0.04 : -0.03), X, Y));
      line(9, 40, 11, 55, BLU[3], 2, true);
      line(8.6, 40, 10.6, 55, BLU[9], 1, true);
      for (let y = 40; y < 58; y += 1.6) glint(14.6 + (y - 40) * 0.08, y, BLU[11], 1);
      post.length = 0;
    });
    part(() => {
      poly([[15, 33], [22, 32], [24, 59], [17, 60]], M(WHT, "cloth", 0.1));
      line(20, 34, 22, 57, WHT[5], 1, true);
      ell(19, 53, 1.7, 1.7, GOLD);
      ell(19, 53, 0.6, 0.6, GOLD[3]);
    });
    part(() => {
      poly([[22, 33], [25, 30], [28, 28], [36, 27], [44, 28], [46, 44], [47, 58], [40, 59.4], [32, 60], [26, 58], [23, 56]], (x, y, X, Y) => pick(flesh, 0.74 - (x - 22) * 0.006 - (y - 28) * 0.009 + NZ[Y * S + X] * 0.06 - (y > 50 + (x - 23) * 0.45 && y > 50 ? 0.22 : 0), X, Y));
      path([[24, 48], [28, 52], [33, 55]], flesh[5], 1, true);
    });
    part(() => {
      seg(30, 37, 33, 24, 8, 6.4, F);
      seg(33, 24, 37, 12, 6.4, 5, F);
      seg(26, 36, 31, 18, 1.4, 0.8, M(flesh, "soft", 0.16), true);
      seg(40, 16, 38.6, 30, 1.2, 0.9, M(flesh, "soft", -0.14), true);
    }, 0.8);
    // 爪と関節のしわ
    ell(37.6, 12.4, 3.3, 4.4, flesh[7]);
    ell(37.4, 12.1, 2.7, 3.8, (x, y, X, Y) => pick(R("e58a88 ffb0a8 ffd0c8 fff0ec"), 0.66 - (x - 37) * 0.12 - (y - 12) * 0.07, X, Y));
    line(36.2, 10.4, 36.4, 12.6, WHITE, 2);
    path([[30, 24.6], [32, 26], [35, 26.8]], flesh[5], 2);
    path([[30.6, 27], [33, 28.4], [35.6, 29]], flesh[7], 1);
    path([[30.4, 39], [34, 36], [35.4, 32]], flesh[6], 1);
    for (let k = 0; k < 4; k++) {
      const fy = 33 + k * 7, len = [58, 59, 57, 53][k];
      part(() => {
        seg(39, fy, len - 4, fy, 4.2, 3.8, F);
        line(40, fy - 2.2, len - 6, fy - 2.2, flesh[17], 2, true);
        line(39, fy + 3, len - 5, fy + 3, flesh[5], 1, true);
        path([[len - 9, fy - 2], [len - 8, fy], [len - 9, fy + 2]], flesh[6], 1, true);
        ell(len - 3, fy, 1.4, 2, flesh[15], true);
      });
    }
  });
  function scene(f) {
    const ph = f / 48 * TAU, up = Math.max(0, Math.sin(ph * 2)), y = 3 - up * 5;
    use(hand, 0, y);
    const r = 2 + up * 3;
    sparkle(49.4, 10 + y, r, GOLD[9]);
    if (r > 3) for (const q of [[47, 8], [51.8, 8], [47, 12.4], [51.8, 12.4]]) glint(q[0], q[1] + y, GOLD[11]);
    sparkle(57, 21, f % 16 < 8 ? 2 : 1, GOLD[11]);
    sparkle(17, 16, (f + 8) % 16 < 8 ? 2 : 0, GOLD[11]);
    if (up > 0.4) {
      for (const x of [12, 19]) { line(x, 22 - up * 3, x, 29, BLU[9], 2); line(x, 30.4, x, 31, BLU[11], 2); }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return thumbs_up_hand_hi;
}
]);
