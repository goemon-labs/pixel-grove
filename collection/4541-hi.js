window.pixelBatch("4541-hi",[
function(){
const bei_goma_hi = (() => {
  // ベーゴマの対戦桶　12fps・48コマ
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

  const tubW = R("2e1410 4a2620 733828 a55a30 c47c40 e0a060 f4c488", 18);
  const cloth = R("a98468 c9a98f ddc4a0 ecd6b8 f8e8cc fff4dc ffffff", 14);
  const iron = R("1c1a30 333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff", 16);
  const brass = R("4a2a08 8a5412 cf8d1e ffcb3d ffe878 fffbd0", 14);
  const tub = bake(() => {
    part(() => {
      scan(5.5, 34, 62.5, 62, (x, y, X, Y) => {
        const nx = (x - 34) / 28.4;
        if (Math.abs(nx) > 1) return 0;
        const e = Math.sqrt(1 - nx * nx) * 13;
        if (y < 34 || y > 47.4 + e) return 0;
        const band = y - e, light = 0.66 - Math.pow(nx + 0.3, 2) * 0.34;
        if ((band > 38 && band < 41) || (band > 44 && band < 47)) {
          const twist = Math.sin((x + band * 2.2) * 2.4) * 0.16;
          return pick(MET, light + 0.02 + twist + (band % 6 < 0.8 ? 0.2 : 0), X, Y);
        }
        const stave = Math.asin(cl(nx, -1, 1)) * 11;
        if (stave - Math.floor(stave) < 0.14) return pick(tubW, light - 0.34, X, Y);
        return pick(tubW, light + NZ[Y * S + X] * 0.22 + (Math.sin(x * 3.1 + NZ[Y * S + X] * 8) > 0.82 ? -0.14 : 0) + h2(Math.floor(stave), 4) * 0.14 - 0.06, X, Y);
      });
    });
    part(() => { ell(34, 34, 28.3, 14.2, M(tubW, "wood", 0.14)); });
    part(() => { ell(34, 34, 24.8, 11.8, tubW[3]); ell(34, 34.6, 24, 11, M(cloth, "cloth", 0.2)); }, 0.5);
    scan(10, 23, 58, 46, (x, y, X, Y) => {
      const nx = (x - 34) / 23, ny = (y - 35) / 10, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const fold = Math.sin(Math.atan2(ny, nx) * 14) * (d > 0.5 ? 0.07 : 0);
      return pick(cloth, 0.34 + (1 - d) * 0.3 + ny * 0.26 + fold + ((X + Y) & 1 ? 0.035 : -0.035) + NZ[Y * S + X] * 0.1, X, Y);
    });
    for (let k = 0; k < 120; k++) {
      const a = k / 120 * TAU;
      if (k % 2) glint(34 + Math.cos(a) * 26.6, 34 + Math.sin(a) * 13, tubW[15], 1);
    }
  });
  const staticGlints = [];
  function top2(x, y, ramp, spin) {
    part(() => {
      poly([[x - 7, y - 2], [x + 7, y - 2], [x + 2, y + 7], [x, y + 9.4], [x - 2, y + 7]], (lx, ly, X, Y) => pick(ramp, 0.72 - (lx - x) / 15 + Math.sin((lx - x) * 1.6) * 0.08 - (ly - y) * 0.02, X, Y));
      line(x - 4.6, y + 2.4, x + 4.6, y + 2.4, ramp[2], 1, true);
      line(x - 3.2, y + 4.8, x + 3.2, y + 4.8, ramp[ramp.length - 4], 1, true);
    });
    part(() => {
      ell(x, y - 2, 7.6, 4.3, M(ramp, "soft"));
      ell(x, y - 2.3, 5.8, 3.2, ramp[3]);
      ell(x, y - 2.5, 4.8, 2.6, M(ramp, "soft", 0.1));
      for (let k = 0; k < 3; k++) {
        const a = spin + k * TAU / 3;
        line(x, y - 2.6, x + Math.cos(a) * 6.4, y - 2.5 + Math.sin(a) * 3.4, ramp[ramp.length - 2], 2, true);
        line(x, y - 2.2, x + Math.cos(a + 0.35) * 5.4, y - 2.1 + Math.sin(a + 0.35) * 2.9, ramp[4], 1, true);
      }
      ell(x, y - 3, 1.7, 1.1, brass);
      glint(x - 0.5, y - 3.4, WHITE, 1);
    });
  }
  function scene(f) {
    const ph = f / 48 * TAU;
    post.length = 0;
    use(tub);
    const t = (f % 24) / 24, d = 8 + 9 * Math.sin(t * Math.PI), a = Math.sin(ph) * 0.45;
    const x1 = 34 - Math.cos(a) * d, y1 = 31 - Math.sin(a) * d * 0.6, x2 = 34 + Math.cos(a) * d, y2 = 31 + Math.sin(a) * d * 0.6;
    for (const q of [[x1, y1], [x2, y2]]) ell(q[0] + 1, q[1] + 8, 6, 2.4, (lx, ly, X, Y) => pick(cloth, 0.14 + ((X + Y) & 1 ? 0.08 : 0), X, Y), true);
    top2(x1, y1, iron, ph * 6);
    top2(x2, y2, brass, -ph * 6 + 1);
    for (let i = 0; i < 44; i++) {
      const u = i / 44 * TAU;
      glint(x1 + Math.cos(u + ph * 4) * 10, y1 - 1 + Math.sin(u + ph * 4) * 5, i % 22 < 8 ? MET[9] : cloth[1], 1);
    }
    if (t < 0.3 || t > 0.95) {
      const k = t > 0.95 ? 0 : t / 0.3;
      sparkle(34, 27, 5 - k * 4, GOLD[9]);
      for (let i = 0; i < 9; i++) {
        const u = -0.15 - i * 0.36, r = 5 + k * 14 + (i % 3) * 2;
        const X = 34 + Math.cos(u) * r, Y = 27 + Math.sin(u) * r + k * k * 8;
        glint(X, Y, GOLD[11]);
        glint(X - Math.cos(u) * 0.8, Y - Math.sin(u) * 0.8, C("#ff7a1e"));
        glint(X - Math.cos(u) * 1.6, Y - Math.sin(u) * 1.6, C("#d0400c"), 1);
      }
    }
    sparkle(13, 13, (f + 6) % 24 < 8 ? 2 : 0, GOLD[11]);
    sparkle(55, 11, (f + 18) % 24 < 8 ? 2 : 0, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return bei_goma_hi;
},
function(){
const auto_cat_litter_hi = (() => {
  // 自動ねこトイレ　12fps・48コマ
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

  const shell = R("565b78 858ca6 aab0c8 c8cede e6e9f2 f8f9ff ffffff", 20);
  const dark = R("0a0610 171120 251728 3d2f4a 565b78", 10);
  const teal = R("127a80 2fc0b4 6adcd0 b4fbe8", 8);
  const sand = R("a98468 c9a98f ecd6b8 fff4dc", 8);
  const body = bake(() => {
    part(() => {
      poly([[10, 46], [58, 46], [62, 62], [6, 62]], (x, y, X, Y) => pick(MET, 0.72 - Math.pow((x - 28) / 36, 2) * 0.5 - (y - 46) * 0.012 + NZ[Y * S + X] * 0.05, X, Y));
      rect(8, 58, 53, 3.2, M(MET, "soft", -0.16));
      line(9, 57.6, 59, 57.6, MET[11], 1);
      rect(17, 51.6, 34, 7.2, MET[3]);
      rect(19, 53, 30, 5, M(MET, "metal", -0.3));
      line(22, 55, 45, 55, MET[9], 2);
      line(19, 57.6, 48, 57.6, MET[12], 1);
      for (let x = 11; x <= 14; x += 1.4) line(x, 50, x - 0.6, 55, MET[4], 1);
      for (let x = 54; x <= 57; x += 1.4) line(x, 50, x + 0.6, 55, MET[4], 1);
    });
    part(() => { ell(34, 29, 25.2, 24.2, M(shell, "soft", 0.06)); });
    ell(34, 29, 22.6, 21.6, (x, y, X, Y, nx, ny, nz) => {
      const d = Math.hypot(nx, ny);
      return d > 0.93 ? pick(shell, 0.3 + (ny > 0 ? 0.3 : 0), X, Y) : 0;
    });
  });
  const mouth = bake(() => {
    part(() => {
      ell(34, 31, 15.6, 15.6, M(MET, "metal", -0.06));
      ell(34, 31, 13.4, 13.4, MET[2]);
      ell(34, 32, 12.2, 11.7, dark[3]);
      ell(34, 33, 10.6, 10.4, dark[2]);
      ell(34, 33, 8.6, 8.8, dark[1]);
      ell(33, 30, 5, 4.6, dark[0]);
    });
    path([[22, 24], [26, 19.6], [31, 17.4]], WHITE, 2);
    part(() => { rect(27, 48, 15, 4.2, MET[2]); }, 0.5);
    for (const x of [36, 39]) { ell(x, 50, 0.9, 0.9, BLU[10]); glint(x - 0.3, 49.7, WHITE, 1); }
    part(() => {
      rect(23, 4, 23, 4.4, M(MET, "metal", 0.14));
      for (let x = 26; x < 45; x += 4) line(x, 5, x, 7, MET[4], 1);
    });
    path([[16, 19], [18.4, 15.6], [21, 13]], WHITE, 4);
    path([[14, 25], [14, 23]], WHITE, 3);
  });
  function scene(f) {
    const ph = f / 48 * TAU, rot = f / 48;
    use(body);
    for (let k = 0; k < 4; k++) {
      const a = (k + rot) / 4 * TAU;
      for (let i = 0; i <= 90; i++) {
        const u = a + i / 90 * 0.55, cu = Math.cos(u), su = Math.sin(u);
        const lead = i > 70;
        glint(34 + cu * 21, 29 + su * 20, k % 2 ? teal[1] : MET[7]);
        glint(34 + cu * 20, 29 + su * 19.1, k % 2 ? teal[lead ? 7 : 5] : MET[5]);
        if (k % 2 && i % 9 === 0) glint(34 + cu * 18.6, 29 + su * 17.8, shell[12], 1);
      }
    }
    for (let k = 0; k < post.length; k += 2) fb[post[k]] = post[k + 1];
    post.length = 0;
    use(mouth);
    scan(20, 36, 48, 45, (x, y, X, Y) => {
      const nx = (x - 34) / 12, ny = (y - 32) / 11.5;
      if (nx * nx + ny * ny > 1 || y < 39 + Math.sin(x * 0.4 + ph) * 1.2) return 0;
      const g = h2(X >> 1, (Y >> 1) + Math.floor(f / 4));
      return pick(sand, 0.62 - (y - 39) * 0.05 + (g > 0.8 ? 0.34 : g < 0.2 ? -0.3 : 0), X, Y);
    });
    const on = f % 16 < 11;
    ell(31, 49.8, 1.7, 1.7, on ? GRN[12] : GRN[3]);
    glint(30.6, 49.4, on ? WHITE : GRN[7], 1);
    if (on) sparkle(31, 49.4, f % 16 < 6 ? 2 : 1, GRN[10]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return auto_cat_litter_hi;
},
function(){
const coffee_float_hi = (() => {
  // コーヒーフロート　12fps・48コマ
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

  const cof = R("0a0406 171120 2e1410 4a2620 733828 a55a30", 14);
  const glassR = R("63bdf0 8ed4f8 b8ecff e8fbff ffffff", 8);
  const cream = R("a98468 ddc4a0 ecd6b8 fff0d4 fff8e8 ffffff", 14);
  const behind = bake(() => {
    part(() => { ell(34, 59, 13.2, 3.7, glassR); line(24, 59.6, 44, 59.6, glassR[1], 1); });
    part(() => { poly([[16, 24], [52, 24], [47, 58], [43, 61], [25, 61], [21, 58]], glassR[4]); }, 0.4);
    scan(16, 27, 52, 58.4, (x, y, X, Y) => {
      const u = (x - 34) / (16.5 - (y - 24) * 0.14);
      if (Math.abs(u) > 0.95) return 0;
      if (y < 31) return pick(cof, 0.82 - u * 0.14 + NZ[Y * S + X] * 0.4, X, Y);
      return pick(cof, 0.14 + Math.pow(Math.abs(u), 3) * 0.42 + (u < -0.6 && u > -0.76 ? 0.3 : 0) + (y - 31) * 0.003, X, Y);
    });
  });
  const lumps = [[20, 26, 4], [26, 28, 4.5], [33, 27, 4], [40, 28, 4.5], [45, 25, 3.5]];
  const scoop = bake(() => {
    part(() => {
      seg(45, 25, 57, 7, 1.6, 1.6, M(MET, "metal", 0.08));
      line(46, 22.6, 55, 9, WHITE, 1, true);
      ell(57.4, 7.6, 3, 3.6, MET);
      ell(57.8, 7.8, 1.6, 2.2, MET[5]);
      glint(56.4, 6.2, WHITE);
    });
    part(() => {
      const c = M(cream, "food", 0.14);
      ell(32, 20, 13, 11.5, c);
      for (const q of lumps) ell(q[0], q[1], q[2], q[2] * 0.75, c);
      path([[24, 18], [26, 15], [29, 13.6]], WHITE, 3, true);
      path([[37, 24], [39, 22.6], [42, 21]], cream[5], 2, true);
      path([[22, 24], [27, 22.6], [31, 24], [36, 22]], cream[6], 1, true);
      for (let k = 0; k < 40; k++) {
        const x = 22 + h2(k, 1) * 21, y = 13 + h2(k, 2) * 15;
        line(x, y, x + 0.2, y, k % 5 ? cream[7] : C("#8a5a3a"), 1, true);
      }
    });
    part(() => {
      ell(31, 10.5, 5, 4.8, M(RED, "soft"));
      ell(33, 12, 2.4, 2, RED[3], true);
      ell(31.6, 6.6, 1.4, 0.8, RED[1]);
    });
    glint(29, 8, WHITE); glint(29.8, 7.4, WHITE); glint(28.6, 9.4, RED[12]);
    path([[32, 6], [33, 4.6], [35, 3.8], [37, 4], [39, 5]], GRN[3], 3);
    path([[32.4, 5.6], [33.4, 4.4], [35, 3.6], [37, 3.8]], GRN[9], 1);
  });
  function scene(f) {
    const t = f / 48;
    use(behind);
    for (const q of [[23, 36, 0], [35, 42, 2], [27, 49, 4]]) {
      const by = Math.sin(t * TAU + q[2]);
      poly([[q[0], q[1] + by], [q[0] + 9, q[1] - 2 + by], [q[0] + 11, q[1] + 6 + by], [q[0] + 2, q[1] + 8 + by]], (x, y, X, Y) => pick(cof, 0.5 - (x - q[0]) * 0.014 - (y - q[1] - by) * 0.026 + NZ[Y * S + X] * 0.16, X, Y));
      line(q[0], q[1] + by, q[0] + 9, q[1] - 2 + by, cof[11], 2);
      line(q[0], q[1] + by, q[0] + 2, q[1] + 8 + by, cof[8], 1);
      line(q[0] + 9, q[1] - 2 + by, q[0] + 11, q[1] + 6 + by, cof[5], 1);
      glint(q[0] + 1, q[1] + 1 + by, C("#efb878"), 1);
    }
    line(19, 28, 23, 54, WHITE, 3); line(21, 28, 23.6, 46, glassR[2], 1);
    line(48, 28, 45, 52, glassR[0], 2); line(49.4, 26, 48.8, 30, WHITE, 2);
    path([[21, 58], [25, 60.4], [43, 60.4], [47, 58]], glassR[1], 2);
    for (let k = 0; k < 14; k++) {
      const x = 22 + h2(k, 7) * 24, y = 33 + h2(k, 8) * 22;
      glint(x, y, glassR[k % 3 ? 2 : 5], 1); glint(x, y + 0.4, glassR[0], 1);
    }
    use(scoop);
    [[24, 30, 0], [40, 31, 0.5]].forEach((q) => {
      const u = (t + q[2]) % 1, len = Math.min(1, u * 1.5) * 13;
      part(() => {
        seg(q[0], q[1], q[0], q[1] + len, 1.3, 1, M(cream, "soft", 0.1));
        ell(q[0], q[1] + len + 1, 1.8, 2, cream);
        if (u > 0.67) ell(q[0], q[1] + len + 4 + (u - 0.67) * 40, 1.1, 1.6, cream);
      }, 0.6);
      glint(q[0] - 0.6, q[1] + len + 0.4, WHITE);
    });
    line(16.4, 24, 18, 24, WHITE, 3); line(50, 24, 51.6, 24, WHITE, 3);
    sparkle(13, 16, f % 24 < 10 ? 2 : 0, BLU[11]);
    sparkle(54, 41, (f + 12) % 24 < 10 ? 2 : 0, BLU[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return coffee_float_hi;
},
function(){
const senbazuru_hi = (() => {
  // 千羽鶴　12fps・48コマ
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

  const sets = [
    R("6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0b0", 10), R("8a3808 d0600c ff7a1e ffa83e ffd070 fff0c0", 10),
    R("8a5412 cf8d1e ffcb3d ffe878 fffbd0", 10), R("14453a 1f7040 3aa04a 74c850 c2ee78", 10),
    R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff", 10), R("281860 4a30a0 8b5ad0 c070d8 ffb0e0", 10)
  ];
  function makeCrane(c, d) {
    return bake(() => {
      const x = 34, y = 34;
      part(() => {
        poly([[x - 1, y], [x - 5.4 * d, y - 4.6], [x - 2.4 * d, y - 3], [x + 1 * d, y - 1.6]], (lx, ly, X, Y) => pick(c, 0.86 + (ly - y) * 0.05, X, Y));
        line(x - 5.2 * d, y - 4.4, x, y - 0.6, c[9], 1, true);
        poly([[x + 1 * d, y - 1], [x + 3.2 * d, y - 4.4], [x + 3.4 * d, y + 1]], (lx, ly, X, Y) => pick(c, 0.55 - (ly - y) * 0.05, X, Y));
        poly([[x - 3.2, y - 1], [x + 3.2, y - 1], [x, y + 3.4]], (lx, ly, X, Y) => pick(c, lx < x ? 0.66 : 0.34, X, Y));
        line(x - 2.8 * d, y - 0.4, x - 5.2 * d, y + 1, c[3], 2);
        line(x - 4.4 * d, y + 0.6, x - 5.6 * d, y + 2.2, c[2], 1);
        line(x - 2, y - 0.6, x + 2, y - 0.6, c[8], 1, true);
        line(x, y - 0.6, x, y + 3, c[1], 1, true);
      }, 0.5);
    });
  }
  const cranes = sets.map((c) => [makeCrane(c, -1), makeCrane(c, 1)]);
  const tassel = bake(() => {
    path([[30, 6], [32, 3.6], [34, 3], [36, 3.6], [38, 6]], RED[5], 2);
    path([[31, 6], [34, 4], [37, 6]], RED[9], 2);
    part(() => {
      poly([[29, 8], [39, 8], [43, 16], [25, 16]], (x, y, X, Y) => {
        const u = (x - 34) / (5 + (y - 8) * 0.5);
        return pick(RED, 0.56 + Math.sin(u * 14) * 0.24 - u * 0.14 - (y - 8) * 0.012, X, Y);
      });
      line(26, 15, 42, 15, GOLD[8], 1, true);
    });
    part(() => { ell(34, 8, 6.2, 3.9, M(GOLD, "metal")); line(29, 9, 39, 9, GOLD[3], 2, true); line(30, 7, 36, 6, GOLD[12], 1, true); });
  });
  function scene(f) {
    const ph = f / 48 * TAU, xs = [12, 23, 34, 45, 56];
    const sway = (i, y) => Math.sin(ph + i * 0.9) * 1.8 * (y - 12) / 48;
    for (let i = 0; i < 5; i++) {
      const bx = xs[i];
      line(34 + (i - 2) * 2, 11, bx, 19, GOLD[3], 1);
      const pts = [];
      for (let y = 19; y <= 57; y += 2) pts.push([bx + sway(i, y), y]);
      path(pts, GOLD[4], 1);
      for (let y = 20; y < 57; y += 3) glint(bx + sway(i, y), y, GOLD[9], 1);
    }
    const hot = Math.floor(f / 4) % 12;
    for (let i = 0; i < 5; i++) {
      for (let k = 0; k < 4; k++) {
        const y = 23 + k * 10 + (i % 2) * 3, x = xs[i] + sway(i, y), lit = (k * 2 + i) % 12 === hot;
        const d = (i + k) % 2 ? 1 : -1;
        use(cranes[(k + i) % 6][d > 0 ? 1 : 0], x - 34, y - 34);
        if (lit) {
          glint(x, y, WHITE); glint(x - 3 * d, y - 2, WHITE); glint(x + 2.4 * d, y - 2.6, WHITE);
          sparkle(x + 4, y - 4, 1.3, GOLD[11]);
        }
      }
      const bx = xs[i] + sway(i, 62), by = 58 + (i % 2) * 2;
      part(() => { ell(bx, by, 1.8, 1.8, GOLD); });
      glint(bx - 0.5, by - 0.5, WHITE, 1);
    }
    use(tassel);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return senbazuru_hi;
},
function(){
const olympic_torch_hi = (() => {
  // 聖火トーチ　12fps・48コマ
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

  const fire = [R("6e0f1e a3162a d02432 ec3d3c", 8), R("c04410 ff6a14 ff7a1e ff9a2e", 8), R("f0a020 ffcb3d ffdc50", 6), R("ffd850 ffe878 fff4a0", 5), C("#fffbd0")];
  const silver = R("333650 565b78 858ca6 b9bfd2 e6e9f2 ffffff", 18);
  const gold = R("4a2a08 8a5412 cf8d1e ffcb3d ffe878 fffbd0", 16);
  function flame(f) {
    const ph = f / 48 * TAU;
    const layer = (w, h, c, off) => {
      const by = 31;
      scan(34 - w * 1.25 - 4, by - h - 1, 34 + w * 1.25 + 10, by + 6, (x, y, X, Y) => {
        const u = (by - y) / h;
        if (u > 1) return 0;
        const sway = Math.sin(ph * 3 - u * 4 + off) * 3.2 * Math.max(0, u) + u * u * 6;
        const lick = 1 + 0.16 * Math.sin(y * 0.55 + ph * 4 + off) + 0.07 * Math.sin(y * 1.7 + ph * 8);
        const hw = u < 0.25 ? w * (0.72 + u * 1.12) : w * Math.pow(Math.max(0, 1 - (u - 0.25) / 0.75), 0.8) * lick;
        if (u < 0 && Math.abs(x - 34) > w * 0.72 * (1 + u * 3)) return 0;
        const d = Math.abs(x - 34 - sway) / (hw || 1);
        if (d > 1) return 0;
        if (typeof c === "number") return c;
        return pick(c, 0.95 - d * 0.62 - Math.max(0, u - 0.4) * 0.3 + NZ[((Y + f * 6) % S) * S + X] * 0.5, X, Y);
      });
    };
    part(() => {
      for (const s of [-1, 1]) {
        const x = 34 + s * 11, k = Math.sin(ph * 4 + s) * 2;
        poly([[x - 3, 28], [x + s * 1 + k * 0.5, 20], [x + s * 3 + k, 13 + s * 2], [x + s * 2.4, 21], [x + 3, 28]], fire[0][6]);
        poly([[x - 2, 29], [x + s * 2 + k, 19 + s * 2], [x + 2, 29]], fire[1][5]);
      }
      layer(13, 26, fire[0], 0);
      layer(10.5, 22, fire[1], 0.5);
      layer(7.5, 16, fire[2], 1.1);
      layer(4.5, 11, fire[3], 1.6);
      layer(2, 6, fire[4], 2);
    }, 0);
  }
  const handle = bake(() => {
    part(() => {
      poly([[24, 34], [44, 34], [37, 60], [31, 60]], (x, y, X, Y) => {
        const u = (x - 34) / (10.4 - (y - 34) * 0.26);
        return pick(silver, 0.58 - u * 0.24 + Math.exp(-Math.pow((u + 0.35) * 4, 2)) * 0.36 + Math.exp(-Math.pow((u - 0.82) * 6, 2)) * 0.22, X, Y);
      });
      // 流線の金帯
      for (const o of [0, Math.PI * 0.8]) {
        const pts = [];
        for (let y = 37; y <= 60; y += 0.6) pts.push([34 + Math.sin((y - 38) * 0.2 + o) * (8.4 - (y - 34) * 0.23), y]);
        path(pts, gold[o ? 4 : 8], o ? 2 : 4, true);
        if (!o) path(pts.map((q) => [q[0] - 0.3, q[1]]), gold[13], 1, true);
      }
    });
    part(() => {
      rect(31, 53, 7, 7, (x, y, X, Y) => pick(gold, 0.66 - (x - 34) * 0.08 + Math.sin((x - 31) * 2) * 0.12, X, Y));
      for (const y of [55, 58]) { line(31, y, 37.4, y, gold[2], 1); line(31, y + 0.45, 37.4, y + 0.45, gold[13], 1); }
    });
    part(() => { ell(34, 60.5, 4.6, 2.1, M(gold, "metal")); });
    part(() => {
      poly([[20, 29], [48, 29], [44, 36], [24, 36]], (x, y, X, Y) => {
        const u = (x - 34) / 14;
        return pick(gold, 0.56 - u * 0.26 + Math.exp(-Math.pow((u + 0.4) * 5, 2)) * 0.34 - (y - 29) * 0.012, X, Y);
      });
      line(20.6, 29.4, 47.2, 29.4, gold[15], 2);
      line(21.6, 30.8, 46.4, 30.8, gold[4], 1);
      line(23, 33.6, 45, 33.6, gold[3], 1);
      for (let x = 26; x <= 42; x += 4) {
        poly([[x - 1, 32.2], [x, 31.2], [x + 1, 32.2], [x, 33.2]], gold[2]);
        glint(x - 0.2, 31.9, gold[13], 1);
      }
      for (let x = 26; x <= 42; x += 2) glint(x, 35, gold[12], 1);
    });
  });
  function scene(f) {
    flame(f);
    use(handle);
    for (let k = 0; k < 9; k++) {
      const u = (f / 48 * 2 + k * 0.29) % 1;
      const x = 34 + Math.sin(k * 2.4) * (10 + u * 9) + u * 4, y = 24 - u * 20 + (k % 3) * 2;
      glint(x, y, u < 0.5 ? GOLD[11] : C("#ff7a1e"));
      if (u < 0.35) { glint(x, y + 0.9, GOLD[8], 1); glint(x, y + 1.5, C("#ff7a1e"), 1); }
    }
    sparkle(13, 18, f % 24 < 10 ? 2 : 0, GOLD[9]);
    sparkle(55, 39, (f + 12) % 24 < 10 ? 2 : 0, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return olympic_torch_hi;
},
function(){
const crowned_crane_hi = (() => {
  // カンムリヅル　12fps・48コマ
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

  const black = R("0a0610 171120 251728 3d2f4a 565b78 7a80a0", 14);
  const grayR = R("251728 333650 4a5070 565b78 767c9a 9aa0ba", 14);
  const neckR = R("333650 565b78 858ca6 b9bfd2 d0d4e4", 14);
  const rust = R("2e1410 4a2620 733828 a55a30 d0884a", 12);
  const gold = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0", 12);
  const vane = (ramp, l) => (x, y, X, Y) => pick(ramp, l + NZ[Y * S + X] * 0.14 + (((X + Y * 2) % 7 === 0) ? -0.14 : 0), X, Y);
  function feather(x0, y0, x1, y1, r, ramp, l) {
    seg(x0, y0, x1, y1, r, 0.3, (x, y, X, Y, t, s) => pick(ramp, l - s * 0.14 + (Math.sin((t * 9 + Math.abs(s)) * 4) > 0.7 ? -0.1 : 0), X, Y));
    line(x0, y0, x1, y1, ramp[Math.max(0, Math.round((l - 0.3) * (ramp.length - 1)))], 1, true);
  }
  function scene(f) {
    const ph = f / 48 * TAU, br = Math.sin(ph * 2), flap = Math.sin(ph * 2);
    const hx = 21 + Math.sin(ph) * 1.5, hy = 19 + br;
    ell(33, 59, 15, 2.2, M(GRN, "food", -0.04));
    for (let k = 0; k < 13; k++) line(20 + k * 2.2, 59, 19.4 + k * 2.2 + (k % 3) * 0.6, 57.2 - (k % 2), GRN[k % 2 ? 7 : 11], 1);
    part(() => {
      for (let k = 0; k < 5; k++) feather(44, 36 + br + k, 58 - k * 0.5, 42 + br + k * 2, 2.6, rust, 0.66 - k * 0.11);
    });
    const wa = flap * 5 - 1;
    part(() => {
      poly([[36, 34 + br], [46, 20 + br - wa], [56, 10 + br - wa], [55, 17 + br - wa], [59, 18 + br - wa * 0.8], [54, 24 + br - wa * 0.6], [57, 27 + br - wa * 0.5], [46, 36 + br]], (x, y, X, Y) => (x > 50 ? vane(gold, 0.42 - (x - 50) * 0.01)(x, y, X, Y) : vane(MET, 0.62 - (y - 14) * 0.008)(x, y, X, Y)));
      line(44, 30 + br - wa * 0.5, 55, 13 + br - wa, MET[13], 2, true);
      for (let k = 0; k < 4; k++) line(42 + k * 3, 32 + br - k * 2 - wa * 0.2, 50 + k * 1.4, 26 + br - k * 4 - wa * 0.7, MET[5], 1, true);
    });
    part(() => {
      line(33, 46, 32, 58, black[8], 3); line(34.4, 46, 33.4, 58, black[4], 2);
      path([[28, 58.2], [32, 57.6], [37, 58.4]], black[7], 3);
      for (let y = 49; y < 57; y += 1.6) glint(32.6, y, black[11], 1);
    });
    part(() => {
      path([[38, 45], [44, 51], [38, 55], [36, 57]], black[8], 3);
      path([[39.4, 45], [45.4, 51], [39.4, 55], [39, 58]], black[5], 2);
      ell(44, 51, 1.1, 1.1, black[9]);
    });
    part(() => {
      ell(36, 39 + br, 13, 9.5, M(black.slice(1), "fur"));
      for (let k = 0; k < 6; k++) path([[28 + k * 2.6, 42 + br + (k % 2)], [31 + k * 2.6, 45 + br], [33 + k * 2.6, 44 + br]], black[9], 1, true);
    });
    part(() => {
      seg(28, 37 + br, 26, 31 + br, 4.5, 3.4, M(grayR.slice(0, 10), "fur"));
      seg(26, 31 + br, 29, 26 + br, 3.4, 3, M(grayR.slice(3), "fur"));
      seg(29, 26 + br, hx + 2, hy + 3, 3, 3.2, M(neckR, "fur"));
      for (let k = 0; k < 4; k++) line(24.6 + k * 1.6, 36 + br, 23.8 + k * 1.6, 41 + br - (k % 2), grayR[9], 1);
    });
    part(() => {
      const d = flap * 3;
      poly([[31, 35 + br], [42, 33 + br], [53, 38 + br - d], [58, 45 + br - d * 1.6], [50, 45 + br - d], [51, 49 + br - d], [44, 46 + br], [36, 45 + br]], vane(WHT, 0.82));
      for (let k = 0; k < 4; k++) feather(38 + k * 2.4, 37 + br + k, 52 + k * 1.6, 41 + br + k * 1.6 - d * (0.6 + k * 0.2), 1.3, WHT, 0.7);
      poly([[40, 41 + br], [52, 41 + br - d], [58, 45 + br - d * 1.6], [50, 45 + br - d], [51, 49 + br - d], [44, 46 + br]], vane(rust, 0.56));
      feather(41, 42 + br, 55, 45 + br - d * 1.4, 1.6, rust, 0.72);
      feather(41, 44 + br, 50, 48 + br - d, 1.3, rust, 0.46);
      poly([[34, 36 + br], [45, 36 + br], [42, 40 + br], [35, 41 + br]], vane(MET, 0.72));
      path([[35, 38 + br], [39, 37.4 + br], [43, 37.6 + br]], MET[4], 1, true);
      line(42, 38 + br, 51, 40 + br - d, gold[9], 2, true);
      line(41, 40 + br, 50, 43 + br - d, gold[3], 2, true);
    });
    for (let k = 0; k < 17; k++) {
      const a = -Math.PI * 0.98 + k * Math.PI * 0.068 + Math.sin(ph * 2 + k) * 0.04;
      const len = k % 2 ? 1 : 0.84;
      const x = hx + 3 + Math.cos(a) * 13 * len, y = hy - 2 + Math.sin(a) * 12 * len;
      line(hx + 2, hy - 4, x, y, k % 2 ? gold[7] : gold[3], k % 2 ? 2 : 1);
      glint(x, y, gold[10]); glint(x + 0.7, y, gold[5], 1);
    }
    part(() => { ell(hx, hy, 8, 7.5, M(black.slice(1, 10), "soft")); });
    part(() => { ell(hx - 1, hy - 5, 4.5, 3.5, M(black.slice(0, 7), "fur")); });
    part(() => {
      ell(hx + 1, hy + 1, 4.8, 4, M(WHT.slice(5), "soft"));
      ell(hx + 2, hy - 2, 2.6, 1.6, RED[9], true);
    }, 0.6);
    part(() => {
      poly([[hx - 6, hy - 1], [hx - 11, hy + 1], [hx - 15, hy + 3], [hx - 6, hy + 4]], M(neckR.slice(0, 11), "soft"));
      line(hx - 13, hy + 3, hx - 6.6, hy + 2, neckR[2], 1);
      line(hx - 11.6, hy + 1.4, hx - 7, hy, neckR[13], 1);
      glint(hx - 9, hy + 0.8, black[3], 1);
    });
    ell(hx - 2, hy - 0.5, 2.1, 2.1, INK);
    ell(hx - 2, hy - 0.2, 1.2, 1.2, C("#5a3a48"));
    glint(hx - 2.8, hy - 1.2, WHITE);
    part(() => { ell(hx - 1, hy + 9, 2.8, 4.2, M(RED, "soft")); });
    glint(hx - 2, hy + 7.4, RED[13]);
    sparkle(9, 45, f % 24 < 10 ? 2 : 0, GOLD[11]);
    sparkle(52, 56, (f + 12) % 24 < 10 ? 2 : 0, GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return crowned_crane_hi;
},
function(){
const wood_stove_hi = (() => {
  // 薪ストーブ　12fps・48コマ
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

  const iron = R("120c1a 251728 333650 444862 565b78 737994 9aa0ba", 20);
  const fireR = R("6e0f1e a3162a d0400c ff7a1e ff9a2e", 8), gold = R("ff9a2e ffcb3d ffe878 fffbd0", 6);
  const logR = R("2e1410 4a2620 733828 a55a30 c47c40", 12);
  const pot = R("101c50 1c2a6e 2653a8 2f88d8 63bdf0 b8ecff", 16);
  const sheen = (l, x, x0, w, X, Y) => {
    const u = (x - x0) / w;
    return pick(iron, l - u * 0.3 + Math.exp(-Math.pow((u - 0.18) * 7, 2)) * 0.24 + NZ[Y * S + X] * 0.13 + (HS[Y * S + X] > 0.94 ? 0.1 : 0), X, Y);
  };
  const stove = bake(() => {
    part(() => {
      rect(39, 4, 10, 22, (x, y, X, Y) => sheen(0.62, x, 39, 10, X, Y));
      rect(38, 9, 12, 3, (x, y, X, Y) => sheen(0.82, x, 38, 12, X, Y));
      rect(38, 19, 12, 3, (x, y, X, Y) => sheen(0.82, x, 38, 12, X, Y));
      rect(38.6, 3.6, 11, 1.6, iron[13]);
    });
    for (const s of [-1, 1]) {
      part(() => {
        const x = 34 + s * 19;
        seg(x, 52, x + s * 4, 57, 3.8, 2.6, M(iron.slice(2, 15), "soft"));
        seg(x + s * 4, 57, x + s * 2, 61, 2.6, 1.6, M(iron.slice(2, 15), "soft"));
        ell(x + s * 3.5, 61, 3, 1.8, iron.slice(4));
        path([[x - 1, 52], [x + s * 1.6, 54], [x + s * 3, 56.6], [x + s * 2, 58.6]], iron[15], 1, true);
        for (const d of [-1.4, 0, 1.4]) glint(x + s * 3.5 + d, 61.6, iron[2], 1);
      });
    }
    part(() => {
      rect(12, 26, 45, 28, (x, y, X, Y) => sheen(0.54, x, 12, 45, X, Y));
      rect(12, 51, 45, 3, iron[2]);
      line(13, 29.6, 55, 29.6, iron[2], 1); line(13, 30.2, 55, 30.2, iron[12], 1);
      for (const x of [14, 54]) for (const y of [33, 41, 49]) { ell(x, y, 0.8, 0.8, iron[13]); glint(x - 0.3, y - 0.3, iron[19], 1); }
    });
    part(() => {
      rect(8, 22, 53, 5, (x, y, X, Y) => sheen(0.76, x, 8, 53, X, Y));
      line(8.4, 22, 59.6, 22, iron[19], 2);
      line(9, 25.4, 60, 25.4, iron[3], 1);
    });
    part(() => {
      rect(18, 31, 33, 19, (x, y, X, Y) => sheen(0.82, x, 18, 33, X, Y));
      ell(34.5, 33, 16.5, 4, (x, y, X, Y) => sheen(0.82, x, 18, 33, X, Y));
      line(19, 31, 49, 30.6, iron[18], 2, true);
    });
    part(() => { rect(21, 33, 27, 15, (x, y, X, Y) => pick(fireR, 0.06 + Math.max(0, (y - 36) / 24) + NZ[Y * S + X] * 0.14, X, Y)); }, 0);
    for (let x = 16; x <= 52; x += 6) { ell(x, 28, 0.9, 0.9, iron[14]); glint(x - 0.3, 27.7, iron[19], 1); }
    part(() => { rect(52, 37, 3, 7, M(MET, "metal")); ell(53, 44.6, 1.6, 1.6, MET); });
  });
  const kettle = bake(() => {
    part(() => {
      path([[16, 13], [17.4, 10.4], [19, 9], [22.5, 8.4], [26, 9], [27.6, 10.4], [29, 13]], iron[13], 3);
      line(20, 8.6, 25, 8.6, WOOD[6], 4);
      seg(15, 18, 9, 13, 2.2, 1.2, pot);
    });
    part(() => {
      ell(22.5, 18, 9, 6.5, M(pot, "soft"));
      rect(16, 22, 14, 1.2, pot[1]);
      path([[14.6, 17], [18, 19], [23, 19.6], [28, 19], [30.4, 17]], pot[4], 1, true);
      ell(22.5, 12.4, 3.4, 1.7, pot);
      ell(22.5, 10.8, 1.4, 1.2, iron.slice(4));
      line(17, 15.4, 19, 13.8, WHITE, 2, true);
      for (let k = 0; k < 16; k++) glint(17 + h2(k, 5) * 11, 14 + h2(k, 6) * 7, pot[12], 1);
    });
  });
  function scene(f) {
    const ph = f / 48 * TAU;
    use(stove);
    const inGlass = (x, y) => x >= 20.6 && x <= 47.4 && y >= 32.8 && y <= 47.4;
    for (const q of [[27, 11, 0], [35, 14, 2], [42, 10, 4]]) {
      const h = q[1] + Math.sin(ph * 4 + q[2]) * 2, sw = Math.sin(ph * 3 + q[2]) * 2;
      const flameShape = (w, hh, s, ramp, l) => {
        poly([[q[0] - w, 46], [q[0] - w * 0.66, 46 - hh * 0.42], [q[0] - w * 0.1 + s * 0.4, 46 - hh * 0.66], [q[0] + s, 46 - hh], [q[0] + w * 0.34 + s * 0.3, 46 - hh * 0.6], [q[0] + w * 0.72, 46 - hh * 0.4], [q[0] + w, 46]], (x, y, X, Y) => (inGlass(x, y) ? pick(ramp, l - Math.abs(x - q[0]) * 0.07 + NZ[((Y + f * 5) % S) * S + X] * 0.55, X, Y) : 0));
      };
      flameShape(6, h, sw, fireR, 0.8);
      flameShape(4, h * 0.72, sw * 0.6, gold, 0.3);
      flameShape(2, h * 0.42, sw * 0.3, gold, 0.9);
    }
    part(() => {
      seg(24, 47, 41, 43, 2.3, 2.3, M(logR, "wood"));
      line(26, 45.6, 38, 42.8, logR[10], 1, true);
      ell(24, 47, 1.9, 2.1, WOOD[9]); ell(24, 47, 1, 1.1, WOOD[5]); glint(24, 47, WOOD[11], 1);
    });
    part(() => {
      seg(29, 43, 45, 47, 2.3, 2.3, M(logR, "wood", 0.1));
      line(32, 42.4, 43, 45, logR[11], 1, true);
      ell(45, 47, 1.9, 2.1, WOOD[9]); ell(45, 47, 1, 1.1, WOOD[5]); glint(45, 47, WOOD[11], 1);
    });
    for (let k = 0; k < 18; k++) {
      const lit = Math.sin(ph * 4 + k * 2.1) > 0;
      glint(23 + k * 1.3, 47.4 - (k % 3) * 0.5, lit ? gold[2] : fireR[4], 1);
    }
    line(34.4, 33, 34.4, 47, iron[5], 3);
    line(22, 39, 26, 34, C("#ff9a8a"), 2); line(22.6, 42, 23.6, 40.6, C("#ff9a8a"), 1);
    use(kettle);
    steam(8, 12, 9, f, 0.2);
    steam(31, 15, 12, f, 0.7);
    for (let k = 0; k < 8; k++) {
      const u = (f / 48 * 2 + k / 8) % 1;
      const x = 23 + (k * 13) % 23 + Math.sin(u * 7 + k) * 1.5, y = 41 - u * 8;
      glint(x, y, u < 0.5 ? gold[5] : gold[1], u < 0.5 ? 2 : 1);
    }
    sparkle(57, 15, f % 24 < 8 ? 2 : 0, C("#ff7a1e"));
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return wood_stove_hi;
},
function(){
const footbath_station_hi = (() => {
  // 街角の足湯　12fps・48コマ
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

  const wood = R("3a1a14 4a2620 733828 a55a30 d0884a efb878 ffd9a0", 18);
  const roof = R("1d1c30 333650 565b78 727894 9aa0ba c8cede", 16);
  const stoneR = R("333650 565b78 858ca6 a0a6bc b9bfd2 e6e9f2", 16);
  const water = R("104c60 127a80 1c9a9c 2fc0b4 6adcd0 b4fbe8", 14);
  const plank = (l, step, x, y, X, Y) => {
    const k = Math.floor(x / step), f = x / step - k;
    if (f < 0.09) return pick(wood, l - 0.36, X, Y);
    return pick(wood, l + h2(k, 3) * 0.14 - 0.07 + (Math.sin(x * 4.4 + NZ[Y * S + X] * 9) > 0.75 ? -0.13 : 0) + NZ[Y * S + X] * 0.12 + (f < 0.2 ? 0.14 : 0), X, Y);
  };
  const house = bake(() => {
    part(() => {
      rect(13, 25, 43, 18, (x, y, X, Y) => plank(0.7 - (y < 32 ? (32 - y) * 0.055 : 0), 3.6, x, y, X, Y));
      line(13, 34, 55, 34, wood[5], 2); line(13, 33.4, 55, 33.4, wood[13], 1);
    });
    for (const x of [9, 55]) {
      part(() => {
        rect(x, 22, 5, 33, (px, y, X, Y) => pick(wood, 0.74 - (px - x) * 0.11 + (Math.sin(px * 4 + NZ[Y * S + X] * 8 + y * 0.12) > 0.7 ? -0.14 : 0), X, Y));
      });
    }
    part(() => {
      poly([[4, 25], [15, 9], [53, 9], [64, 25]], (x, y, X, Y) => {
        const row = Math.floor((y - 9) / 4), fr = (y - 9) / 4 - row;
        const spread = 19 + (y - 9) * 0.69, u = (x - 34) / spread;
        const col = u * 14 + (row & 1) * 0.5, fc = col - Math.floor(col);
        let l = 0.6 - u * 0.18 + Math.sin(fc * Math.PI) * 0.24 - 0.12 + h2(Math.floor(col), row) * 0.1;
        if (fr > 0.78) l -= 0.34;
        else if (fr < 0.2) l += 0.1;
        if (fc < 0.12) l -= 0.18;
        return pick(roof, l, X, Y);
      });
    });
    part(() => {
      rect(14, 6, 41, 4, M(roof, "stone", -0.02));
      line(14, 6.2, 54.4, 6.2, roof[14], 2);
      for (let x = 17; x < 53; x += 4.4) line(x, 6.6, x, 9.4, roof[3], 1);
      ell(14, 8, 2.6, 3.1, roof); ell(54, 8, 2.6, 3.1, roof.slice(0, 13));
      ell(14, 8, 1, 1.2, roof[3]); ell(54, 8, 1, 1.2, roof[2]);
    });
    part(() => {
      rect(5, 25, 59, 3, M(wood, "wood", 0.04));
      for (let x = 7; x < 63; x += 6) { rect(x, 25.6, 1.6, 2.4, wood[3]); glint(x + 0.3, 25.9, wood[14], 1); }
    });
    part(() => {
      rect(10, 42, 49, 5, (x, y, X, Y) => pick(wood, (y < 43.6 ? 0.86 : 0.52) + (Math.sin(y * 5 + NZ[Y * S + X] * 8 + x * 0.2) > 0.75 ? -0.14 : 0) + NZ[Y * S + X] * 0.1, X, Y));
      for (let x = 14; x < 58; x += 9) line(x, 42, x, 46.4, wood[3], 1);
    });
    part(() => {
      poly([[10, 48], [58, 48], [63, 57], [5, 57]], M(stoneR, "stone", 0.18));
      rect(5, 57, 59, 6, (x, y, X, Y) => {
        const off = y > 59.6 ? 5.5 : 0, fr = (x + off) % 11;
        return pick(stoneR, 0.54 - (x - 34) * 0.004 + NZ[Y * S + X] * 0.3 - (fr < 0.6 || Math.abs(y - 59.6) < 0.25 ? 0.3 : 0) + (y < 57.6 ? 0.28 : 0), X, Y);
      });
    });
    part(() => { poly([[13, 49], [55, 49], [58, 55], [10, 55]], water[5]); }, 0.7);
  });
  const spout = bake(() => {
    part(() => {
      rect(47, 37, 10, 8, M(stoneR, "stone"));
      rect(46.4, 36.4, 11, 1.8, stoneR[12]);
      rect(40, 39, 9, 4.2, M(wood, "wood", 0.04));
      line(40, 39, 49, 39, wood[15], 2);
      ell(40.4, 41, 0.9, 1.8, wood[2]);
    });
  });
  function scene(f) {
    const ph = f / 48 * TAU;
    use(house);
    scan(10, 49, 58, 55.4, (x, y, X, Y) => {
      const t = (y - 49) / 6;
      if (x < 13 - t * 3 + 0.4 || x > 55 + t * 3 - 0.4) return 0;
      const row = Math.floor(y * 1.5), w = Math.sin(x * 0.42 + (row % 2 ? ph * 2 : -ph * 2) + row * 2.3) + Math.sin(x * 0.17 + row * 4.1);
      return pick(water, 0.3 + t * 0.28 + (y * 1.5 - row < 0.5 ? (w > 1.1 ? 0.5 : w > 0.6 ? 0.2 : 0) : 0) + NZ[Y * S + X] * 0.1, X, Y);
    });
    line(13, 49.2, 55, 49.2, water[0], 2);
    const sway = Math.sin(ph) * 0.6;
    line(19, 27, 19 + sway, 29, INK, 1);
    part(() => {
      ell(19 + sway, 32.4, 3.7, 4.3, M(RED, "soft", 0.04));
      rect(17 + sway, 27.8, 5, 1.4, GOLD[4]); rect(17 + sway, 35.8, 5, 1.4, GOLD[4]);
    });
    for (const d of [-2, 0, 2]) path([[19 + sway + d * 0.5, 29.4], [19 + sway + d, 32.4], [19 + sway + d * 0.5, 35.4]], d ? RED[3] : GOLD[7], 1);
    glint(17.6 + sway, 31, RED[13]); line(19 + sway, 37, 19 + sway, 39, GOLD[6], 1);
    use(spout);
    for (let y = 42; y <= 51.4; y += 0.35) {
      const x = 40 - (y - 42) * 0.2 - Math.sin((y - 42) / 10 * Math.PI) * 0.6;
      const k = ((Math.floor(y * 1.6) - f) % 4 + 4) % 4;
      glint(x, y, k === 0 ? WHITE : BLU[12]);
      glint(x + 0.8, y, k === 1 ? WHITE : BLU[9]);
    }
    const sp = f % 8;
    glint(36 - sp * 0.4, 51 - (sp < 4 ? 1 : 0), WHITE); glint(41 + sp * 0.4, 51 - (sp < 4 ? 0 : 1), WHITE);
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * TAU, r = 2 + sp * 0.5;
      if (k % 5) glint(38.5 + Math.cos(a) * r, 52 + Math.sin(a) * r * 0.36, water[13], 1);
    }
    steam(17, 50, 14, f, 0.0);
    steam(28, 52, 16, f, 0.45);
    steam(49, 52, 12, f, 0.75);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return footbath_station_hi;
},
function(){
const grand_library_hall_hi = (() => {
  // 大図書館の吹き抜け　12fps・48コマ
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

  const wall = R("2e1410 4a2620 733828 8a4a2c a55a30", 10);
  const shelf = R("2e1410 4a2620 733828 a55a30 d0884a efb878", 14);
  const covers = [
    R("4a0614 a3162a d02432 ec3d3c ff9a8a", 8), R("14453a 1f7040 3aa04a 74c850 c2ee78", 8),
    R("1c2a6e 2653a8 2f88d8 63bdf0 b8ecff", 8), R("8a5412 cf8d1e ffcb3d ffe878 fffbd0", 8),
    R("281860 4a30a0 8b5ad0 c070d8 ffb0e0", 8), R("0c3c44 127a80 2fc0b4 6adcd0 b4fbe8", 8),
    R("4a2620 733828 a55a30 d0884a efb878", 8)
  ];
  const brass = R("8a5412 cf8d1e ffcb3d ffe878 fffbd0", 12);
  const arch = (x, y) => y >= 24 || (x - 34) * (x - 34) + (y - 24) * (y - 24) * 1.5 <= 27.5 * 27.5;
  const hall = bake(() => {
    part(() => {
      scan(6.5, 4, 61.5, 58, (x, y, X, Y) => {
        if (!arch(x, y)) return 0;
        const row = Math.floor(y / 3.4), joint = y / 3.4 - row < 0.14 || (x / 6 + (row & 1) * 0.5) % 1 < 0.07;
        return pick(wall, (joint ? 0.22 : 0.68) + NZ[Y * S + X] * 0.3, X, Y);
      });
    });
    // 本棚（背表紙は一冊ずつ幅と高さを変える）
    scan(8.5, 7.5, 59.5, 56.5, (x, y, X, Y) => {
      if (!arch(x, y) || !arch(x, y - 2) || !arch(x - 2, y) || !arch(x + 2, y)) return 0;
      const side = x < 25 || x > 43;
      if (!side && y < 27) return 0;
      const tier = Math.floor((y - 7.5) / 8), r = y - 7.5 - tier * 8;
      if (r > 6.8) return pick(shelf, r < 7.3 ? 0.9 : 0.5, X, Y);
      if (Math.abs(x - 25) < 0.6 || Math.abs(x - 43) < 0.6) return pick(shelf, x < 25 || (x > 42.4 && x < 43) ? 0.66 : 0.36, X, Y);
      const slot = Math.floor(x / 1.5), fr = x / 1.5 - slot;
      const hgt = 4.6 + h2(slot, tier) * 1.8;
      if (r < 6.8 - hgt) return pick(shelf, 0.08, X, Y);
      const c = covers[(h2(slot, tier + 9) * covers.length) | 0];
      let l = 0.55 - (fr > 0.7 ? 0.26 : fr < 0.28 ? -0.18 : 0) - (side ? 0 : 0.2);
      if (Math.abs(r - (6.8 - hgt) - 1.4) < 0.25 || Math.abs(r - 5.4) < 0.25) return brass[side ? 7 : 3];
      if (fr < 0.1) return pick(shelf, 0.04, X, Y);
      return pick(c, l, X, Y);
    });
    part(() => {
      ell(34, 17, 10.2, 10.2, M(brass, "metal"));
      for (let k = 0; k < 16; k++) glint(34 + Math.cos(k / 16 * TAU) * 8.8, 17 + Math.sin(k / 16 * TAU) * 8.8, brass[2], 1);
    });
    part(() => {
      ell(34, 17, 7.6, 7.6, (x, y, X, Y) => pick(R("63bdf0 b8ecff e8fbff ffffff fffbd0", 12), 0.62 - (x - 34) * 0.03 - (y - 17) * 0.05, X, Y));
      line(30, 15, 33, 11.6, WHITE, 3, true);
    }, 0.5);
    line(34, 9.4, 34, 24.6, brass[3], 3); line(26.4, 17, 41.6, 17, brass[3], 3);
    line(33.7, 10, 33.7, 24, brass[9], 1); line(27, 16.7, 41, 16.7, brass[9], 1);
    part(() => {
      const d = (x, y, X, Y) => pick(wall, 0.02 + (y - 28) * 0.008 + NZ[Y * S + X] * 0.1, X, Y);
      rect(22, 28, 25, 29, d);
      ell(34, 29, 12, 4, d);
    }, 0.4);
  });
  const floor = bake(() => {
    part(() => {
      rect(5, 57, 59, 6, (x, y, X, Y) => {
        const t = (y - 57) / 6, u = (x - 34) / (1 + t * 0.35);
        const odd = (Math.floor(u / 5 + 20) + Math.floor((y - 57) / 2)) & 1;
        return pick(shelf, (odd ? 0.66 : 0.45) + NZ[Y * S + X] * 0.18 - Math.abs(u) * 0.004, X, Y);
      });
      line(5, 57, 63.6, 57, shelf[13], 2);
    });
  });
  function book(x, y, a, col) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x, y], [x - 6 * c, y - 2 + 3 * s], [x - 5 * c, y + 2 + 3 * s], [x, y + 3]], col[4]);
      poly([[x, y], [x + 6 * c, y - 2 - 3 * s], [x + 5 * c, y + 2 - 3 * s], [x, y + 3]], col[2]);
      poly([[x, y - 0.6], [x - 5.2 * c, y - 2.6 + 3 * s], [x - 4.6 * c, y + 0.8 + 3 * s], [x, y + 2]], CREAM[13]);
      poly([[x, y - 0.6], [x + 5.2 * c, y - 2.6 - 3 * s], [x + 4.6 * c, y + 0.8 - 3 * s], [x, y + 2]], CREAM[10]);
      for (const o of [-0.4, 0.8]) {
        line(x - 4 * c, y + o - 1 + 2.4 * s, x - 0.8, y + o + 0.2, CREAM[3], 1, true);
        line(x + 0.8, y + o + 0.2, x + 4 * c, y + o - 1 - 2.4 * s, CREAM[2], 1, true);
      }
      line(x, y - 0.4, x, y + 2.4, col[1], 1);
    }, 0.5);
  }
  function stair(f, front) {
    for (let i = 0; i < 44; i++) {
      const t = i / 44, a = t * TAU * 2 + 0.2;
      if ((Math.sin(a) >= 0) !== front) continue;
      const x = 34 + Math.cos(a) * 11, y = 54 - t * 25 + Math.sin(a) * 2.5;
      poly([[x - 1.6, y], [x + 1.6, y], [x + 1.6, y + 1], [x - 1.6, y + 1]], front ? shelf[12] : shelf[6]);
      line(x - 1.6, y + 1.2, x + 1.6, y + 1.2, shelf[front ? 4 : 2], 2);
      line(34, y + 1, x, y + 1.6, shelf[2], 1, true);
      if (i % 3 === 0) line(x, y - 4, x, y, brass[front ? 6 : 2], 1);
    }
    const rail = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, a = t * TAU * 2 + 0.2;
      if ((Math.sin(a) >= 0) !== front) continue;
      glint(34 + Math.cos(a) * 11, 50 - t * 25 + Math.sin(a) * 2.5, brass[front ? 9 : 4], front ? 2 : 1);
    }
    for (let k = 0; k < post.length; k += 2) fb[post[k]] = post[k + 1];
    post.length = 0;
  }
  const column = bake(() => {
    part(() => {
      rect(32, 27, 4, 30, (x, y, X, Y) => pick(MET, 0.76 - (x - 32) * 0.15, X, Y));
      for (let y = 30; y < 56; y += 6) rect(31.4, y, 5.2, 1.2, brass[6]);
    });
  });
  function scene(f) {
    const ph = f / 48 * TAU;
    use(hall);
    // 差し込む光の筋
    scan(16, 24, 52, 56, (x, y, X, Y) => {
      const u = x - 34 + (y - 25) * 0.25, w = 6 + (y - 25) * 0.3;
      if (y < 25 || Math.abs(u) > w) return 0;
      const beam = Math.sin(u * 0.9 + 1) + Math.sin(u * 0.33 - ph);
      return beam > 1.1 && ((X + Y) & 3) === 0 ? C("#ffe878") : 0;
    }, true);
    stair(f, false);
    use(column);
    stair(f, true);
    use(floor);
    const bk = [[16, 34, 0, covers[0]], [52, 29, 2, covers[2]], [52, 49, 4, covers[1]], [18, 17, 1, covers[4]]];
    bk.forEach((q) => book(q[0], q[1] + Math.sin(ph + q[2]) * 2.5, Math.sin(ph * 2 + q[2]) * 0.55, q[3]));
    for (let k = 0; k < 22; k++) {
      const u = (f / 48 + k * 0.173) % 1;
      const x = 24 + (k * 13) % 22 + Math.sin(u * TAU + k) * 2, y = 52 - u * 24 - (k % 4) * 2;
      glint(x, y, u < 0.5 ? WHITE : GOLD[11], k % 3 ? 1 : 2);
    }
    sparkle(30, 13, f % 24 < 10 ? 2 : 1, GOLD[12]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return grand_library_hall_hi;
},
function(){
const sea_cave_hi = (() => {
  // 海食洞　12fps・48コマ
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

  const rock = R("1d1c30 333650 4a5070 626886 858ca6 a0a6bc c8cede", 18);
  const deep = R("080510 120c1a 1c1430 251728 3d2f4a", 10);
  const sea = R("101c50 1c2a6e 2653a8 127a80 2fc0b4 6adcd0 b4fbe8", 16);
  const cliff = bake(() => {
    part(() => {
      poly([[6, 54], [7, 26], [11, 22], [12, 13], [20, 11], [24, 6], [36, 8], [43, 5], [53, 10], [55, 18], [60, 22], [62, 54]], (x, y, X, Y) => {
        const v = (x * 0.9 + Math.sin(y * 0.3) * 3 + NZ[Y * S + X] * 3) / 8;
        const col = Math.floor(v), fr = v - col;
        let l = 0.62 + h2(col, 1) * 0.2 - 0.1 - fr * 0.2 + NZ[Y * S + X] * 0.32 - (x - 34) * 0.005;
        if (fr < 0.1) l -= 0.3; else if (fr < 0.24) l += 0.16;
        const band = (y + Math.sin(x * 0.25) * 2 + h2(col, 2) * 7) % 11;
        if (band < 0.7) l -= 0.26; else if (band < 1.5) l += 0.14;
        if (HS[Y * S + X] > 0.955) l -= 0.2;
        return pick(rock, l, X, Y);
      });
      path([[13, 14], [16, 12.6], [19, 13]], rock[16], 2); path([[25, 8], [29, 8.4], [33, 9]], rock[16], 2);
      path([[44, 7], [48, 8.6], [51, 11]], rock[15], 2); path([[7, 27], [8.4, 25], [10, 24]], rock[15], 2);
      for (const c of [[[10, 30], [13, 35], [12, 39]], [[52, 24], [49, 29], [51, 33]], [[44, 14], [46, 19], [44, 23]], [[20, 16], [18, 21]]]) path(c, rock[2], 1, true);
    });
    part(() => {
      for (const q of [[15, 12, 5], [22, 9, 4], [29, 8, 6], [40, 7, 5], [48, 8, 5], [55, 18, 4]]) {
        ell(q[0], q[1], q[2], 2.6, M(GRN, "food"));
        for (let k = -q[2] + 1; k < q[2]; k += 1.3) line(q[0] + k, q[1], q[0] + k + 0.5, q[1] - 2.6 - h2(k * 7, q[0]) * 1.4, GRN[h2(k * 3, q[1]) > 0.5 ? 10 : 6], 1);
        line(q[0] - 1, q[1] + 2, q[0] - 1.4, q[1] + 4.6, GRN[5], 1);
      }
    }, 0.7);
    part(() => {
      ell(32, 39, 18, 18, M(rock, "stone", -0.08));
      ell(32, 40, 15.5, 16, M(rock.slice(0, 11), "stone", -0.04));
      ell(33, 41, 13, 14, (x, y, X, Y) => pick(deep, 0.62 - (x - 22) * 0.02 + NZ[Y * S + X] * 0.34, X, Y));
      ell(34, 43, 9, 10, (x, y, X, Y) => pick(deep, 0.04 + NZ[Y * S + X] * 0.12, X, Y));
      for (let k = 0; k < 14; k++) {
        const a = Math.PI * (0.86 + k * 0.096);
        line(32 + Math.cos(a) * 15.6, 39.6 + Math.sin(a) * 15.8, 32 + Math.cos(a) * 18, 39 + Math.sin(a) * 18, rock[2], 1, true);
      }
      for (const [x, h] of [[27, 4], [32, 2.6], [38, 3.4], [42, 2]]) poly([[x - 1.2, 27.6], [x + 1.4, 27.6], [x, 27.6 + h]], rock[4]);
    });
    path([[19, 34], [21, 29.6], [24, 26]], rock[14], 2); path([[25, 25], [28, 23.4], [31, 23]], rock[13], 2);
    ell(34, 48, 6, 3, (x, y, X, Y) => pick(sea, 0.34 + Math.max(0, 0.4 - Math.abs(y - 48) * 0.14) + NZ[Y * S + X] * 0.4, X, Y), true);
  });
  function scene(f) {
    const ph = f / 48 * TAU, swell = Math.sin(ph);
    const surf = (x) => 48 + Math.sin(x * 0.3 - ph * 2) * 1.5 - swell * 2;
    use(cliff);
    part(() => {
      scan(5, 42, 63, 63, (x, y, X, Y) => {
        const s = surf(x);
        if (y < s) return 0;
        const nx = (x - 34) / 28.8, ny = (y - 48) / 14.5;
        if (y > 48 && nx * nx + ny * ny > 1) return 0;
        const v = y - s;
        const w = Math.sin(x * 0.45 + y * 0.9 - ph) + Math.sin(x * 0.21 - y * 1.6 + ph * 2);
        let l = v < 1.4 ? 0.95 : v < 4.4 ? 0.72 - (v - 1.4) * 0.05 : v < 9 ? 0.52 - (v - 4.4) * 0.04 : 0.2;
        if (w > 1.15 && v > 2) l += 0.24; else if (w < -1.3) l -= 0.1;
        return pick(sea, l - nx * 0.06, X, Y);
      });
    });
    for (let x = 7; x <= 61; x += 0.4) {
      const y = surf(x);
      if (Math.sin(x * 0.55 + ph * 2) > 0.2) {
        glint(x, y, WHITE);
        if (Math.sin(x * 1.7 + ph * 3) > 0.4) glint(x, y + 0.9, WHITE);
        if (Math.sin(x * 2.9 - ph * 2) > 0.7) glint(x, y + 2, sea[14], 1);
      }
    }
    const burst = Math.max(0, swell);
    for (const s of [[14, 0], [52, 1.3]]) {
      part(() => {
        for (let k = 0; k < 5; k++) ell(s[0] - 6 + k * 3, surf(s[0] - 6 + k * 3) + 1, 2.2 + burst, 1.4 + burst * (k % 2 ? 2 : 1), WHT.slice(4));
      }, 0.5);
      for (let i = 0; i < 13; i++) {
        const u = (f / 48 * 2 + i / 13) % 1;
        const x = s[0] + (i - 6) * 1.2 * (0.5 + u), y = 46 - Math.sin(u * Math.PI) * 9 - (i % 2) * 2;
        glint(x, y, i % 2 ? WHITE : BLU[12], i % 3 ? 2 : 1);
      }
    }
    for (let k = 0; k < 4; k++) {
      const x = 18 + k * 11 + Math.sin(ph + k) * 2, y = 55 + (k % 2) * 3;
      line(x, y, x + 4, y, sea[14], 2, true);
      line(x + 1, y + 1, x + 3, y + 1, sea[10], 1, true);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    return finish();
  };
})();
return sea_cave_hi;
}
]);
