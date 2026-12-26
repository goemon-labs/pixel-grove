window.pixelBatch("5521-mono",[
function(){
const charumera_mono = (() => {
  // 屋台のチャルメラ　1bit 12fps 48コマ
  const S = 156, K = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = 0, W = 1;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NN = S * S;
  const mk = () => ({ t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), top = mk();
  let L = main;
  const post = [];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const dev = (v) => Math.round((v + 2.5) * K - 0.5);
  const des = (p) => (p + 0.5) / K - 2.5;
  function plot(X, Y, v) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    L.t[Y * S + X] = v;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  // fn(x, y) は設計座標。戻り値は明るさ 0(黒)〜1(白)、null は描かない
  function shape(x0, y0, x1, y1, fn) {
    const a = Math.max(2, dev(x0) - 1), b = Math.min(S - 3, dev(x1) + 1);
    const c = Math.max(2, dev(y0) - 1), d = Math.min(S - 3, dev(y1) + 1);
    const f = typeof fn === "function";
    for (let Y = c; Y <= d; Y++) {
      const y = des(Y);
      for (let X = a; X <= b; X++) {
        const v = f ? fn(des(X), y) : fn;
        if (v !== null) plot(X, Y, clamp(v));
      }
    }
  }
  // 球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    if (hi === undefined) hi = lo;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (lo === hi) return lo;
      return lo + (hi - lo) * clamp(0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? (typeof c === "function" ? c(u, v) : c) : null);
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変わる丸端の線。hi を指定すると左上から光が当たる
  function seg(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof lo === "function") return lo(x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp(0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.85);
    });
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(X + k - (w >> 1), Y + j - (w >> 1), c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 別の層に描き、黒い主線で縁取って重ねる
  function part(fn, rim = true) {
    L = top;
    fn();
    L = main;
    const t = top.t, m = main.t;
    if (top.x1 < 0) return;
    if (rim) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (t[i] < 0) continue;
          const n = [i - 1, i + 1, i - S, i + S];
          for (const j of n) if (t[j] < 0 && m[j] >= 0) m[j] = 0;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        const edge = rim && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0);
        m[i] = edge ? 0 : t[i];
      }
    }
    main.x0 = Math.min(main.x0, top.x0); main.x1 = Math.max(main.x1, top.x1);
    main.y0 = Math.min(main.y0, top.y0); main.y1 = Math.max(main.y1, top.y1);
    for (let y = top.y0; y <= top.y1; y++) t.fill(-1, y * S + top.x0, y * S + top.x1 + 1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // 描画済みの画素だけに模様を付ける。fn(x, y, 明るさ)
  function tint(fn) {
    for (let Y = L.y0; Y <= L.y1; Y++) {
      for (let X = L.x0; X <= L.x1; X++) {
        const i = Y * S + X, v = L.t[i];
        if (v < 0) continue;
        const n = fn(des(X), des(Y), v);
        if (n !== null) L.t[i] = clamp(n);
      }
    }
  }
  // 最後に重ねる粒。白い粒には黒い縁が付く
  function glint(x, y, c = W, s = 2) { post.push([dev(x) - (s >> 1), dev(y) - (s >> 1), c, s]); }
  function sparkle(x, y, r) {
    if (r < 1) return;
    post.push([dev(x), dev(y), W, -(r * 2 + 1)]);
  }
  function put1(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function flush() {
    const m = main.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = m[i];
        if (v >= 0) px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        else if ((x > 0 && m[i - 1] >= 0) || (x < S - 1 && m[i + 1] >= 0) || (y > 0 && m[i - S] >= 0) || (y < S - 1 && m[i + S] >= 0)) px[i] = BLACK;
        else px[i] = 0;
      }
    }
    for (const [X, Y, c, s] of post) {
      if (s > 0) {
        if (c === W) for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
          if ((i < 0 || i === s) && (j < 0 || j === s)) continue;
          const k = (Y + j) * S + X + i;
          if (i < 0 || j < 0 || i === s || j === s) { if (px[k] !== WHITE) put1(X + i, Y + j, BLACK); }
        }
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put1(X + i, Y + j, c === W ? WHITE : BLACK);
      } else {
        const r = -s;
        for (let i = -r - 1; i <= r + 1; i++) {
          put1(X + i, Y - 1, BLACK); put1(X + i, Y + 1, BLACK);
          put1(X - 1, Y + i, BLACK); put1(X + 1, Y + i, BLACK);
        }
        put1(X - r - 1, Y, BLACK); put1(X + r + 1, Y, BLACK); put1(X, Y - r - 1, BLACK); put1(X, Y + r + 1, BLACK);
        for (let i = -r; i <= r; i++) { put1(X + i, Y, WHITE); put1(X, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const bob = t % 12 < 6 ? 0 : 1;
    const P = (d, o = 0) => [8 + d * 0.67 - o * 0.63, 58 - d * 0.54 - o * 0.78 + bob];
    const band = (d, r, col, wd) => {
      const [ax, ay] = P(d, r), [bx, by] = P(d, -r);
      line(ax, ay, bx, by, col, wd);
    };
    part(() => {
      const [ax, ay] = P(0), [bx, by] = P(9);
      seg(ax, ay, bx, by, 1.3, 1.6, 0.4, W);
      ell(P(4)[0], P(4)[1], 3, 3, 0.25, W);
    });
    // 木の胴
    part(() => {
      const [ax, ay] = P(9), [bx, by] = P(37);
      seg(ax, ay, bx, by, 3, 4.6, 0.04, 0.6);
      tint((x, y, v) => {
        const o = -(x - 8) * 0.63 - (y - 58 - bob) * 0.78;
        return Math.abs(o - 1.8) < 0.45 ? W : Math.abs(o + 1.6) < 0.35 ? B : null;
      });
    });
    for (const d of [12, 34]) part(() => { band(d, 4, W, 3); band(d + 1.4, 4, 0.55, 3); });
    for (let d = 16; d <= 30; d += 4.5) {
      const [x, y] = P(d);
      ell(x + 0.3, y - 0.3, 1.2, 1.2, B);
      glint(x - 0.6, y + 1.2, W, 1);
    }
    // 朝顔形の真鍮
    part(() => {
      const q = [[37, 4.5], [43, 6], [48, 9], [53, 14]];
      const up = q.map(([d, r]) => P(d, r)), dn = q.map(([d, r]) => P(d, -r)).reverse();
      poly(up.concat(dn), (x, y) => {
        const o = -(x - 8) * 0.63 - (y - 58 - bob) * 0.78;
        const d = ((x - 8) * 0.78 - (y - 58 - bob) * 0.63) / 0.86;
        const r = 4.5 + Math.pow(Math.max(0, d - 37) / 16, 1.7) * 9.5;
        const u = o / r;
        if (u > 0.25 && u < 0.55) return W;
        if (u < -0.3 && u > -0.45) return 0.85;
        return 0.5 + u * 0.45;
      });
    });
    part(() => {
      const [mx, my] = P(53);
      for (let k = -14; k <= 14; k += 1) {
        const [x, y] = P(53, k);
        seg(mx, my, x, y, 1.6, 1.6, W);
      }
      shape(mx - 13, my - 13, mx + 13, my + 13, (x, y) => {
        const o = -(x - mx) * 0.63 - (y - my) * 0.78, d = (x - mx) * 0.78 - (y - my) * 0.63;
        const e = Math.pow(o / 13, 2) + Math.pow(d / 4.2, 2);
        return e <= 1 ? (e > 0.66 ? W : e > 0.45 ? B : d > 0 ? 0.35 : 0.08) : null;
      });
    });
    // 房
    const [hx, hy] = P(21, -4);
    const sw = 3 * Math.sin(t * TAU / 24);
    part(() => {
      const tx = hx + sw * 0.6 + 2, ty = hy + 6;
      line(hx, hy, tx, ty, 0.4, 3);
      ell(tx, ty, 2.8, 2.8, 0.15, 0.85);
      poly([[tx - 2, ty + 2], [tx + 2, ty + 2], [tx + 5 + sw, ty + 9], [tx - 4 + sw, ty + 9]],
        (x, y) => ((((x - tx - sw * (y - ty - 2) / 7) % 1.8) + 1.8) % 1.8 < 0.8 ? B : 0.75));
      line(tx - 2, ty + 2.2, tx + 2, ty + 2.2, W, 3);
    });
    // 音符
    const note = (i) => {
      const k = ((t + i * 16) % 48) / 48;
      const x = [44, 58, 30][i] - k * [6, 2, 12][i];
      const y = [13, 26, 22][i] - k * [6, 12, 10][i] + Math.sin(k * TAU * 2) * 1.5;
      part(() => {
        ell(x, y + 5, 2.7, 2.2, [B, 0.55, W][i]);
        rect(x + 1, y - 2, 2, 7, B);
        rect(x + 2.5, y - 2, 2.5, 2.2, B); rect(x + 4, y, 2, 2.2, B);
      });
      glint(x - 1, y + 4, W, 2);
    };
    note(0); note(1); note(2);
  }

  return function(frame = 0) {
    main.t.fill(-1);
    main.x0 = S; main.y0 = S; main.x1 = -1; main.y1 = -1;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return charumera_mono;
},
function(){
const cork_bark_mono = (() => {
  // はがしたコルク樹皮　1bit 12fps 48コマ
  const S = 156, K = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = 0, W = 1;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NN = S * S;
  const mk = () => ({ t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), top = mk();
  let L = main;
  const post = [];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const dev = (v) => Math.round((v + 2.5) * K - 0.5);
  const des = (p) => (p + 0.5) / K - 2.5;
  function plot(X, Y, v) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    L.t[Y * S + X] = v;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  // fn(x, y) は設計座標。戻り値は明るさ 0(黒)〜1(白)、null は描かない
  function shape(x0, y0, x1, y1, fn) {
    const a = Math.max(2, dev(x0) - 1), b = Math.min(S - 3, dev(x1) + 1);
    const c = Math.max(2, dev(y0) - 1), d = Math.min(S - 3, dev(y1) + 1);
    const f = typeof fn === "function";
    for (let Y = c; Y <= d; Y++) {
      const y = des(Y);
      for (let X = a; X <= b; X++) {
        const v = f ? fn(des(X), y) : fn;
        if (v !== null) plot(X, Y, clamp(v));
      }
    }
  }
  // 球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    if (hi === undefined) hi = lo;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (lo === hi) return lo;
      return lo + (hi - lo) * clamp(0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? (typeof c === "function" ? c(u, v) : c) : null);
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変わる丸端の線。hi を指定すると左上から光が当たる
  function seg(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof lo === "function") return lo(x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp(0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.85);
    });
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(X + k - (w >> 1), Y + j - (w >> 1), c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 別の層に描き、黒い主線で縁取って重ねる
  function part(fn, rim = true) {
    L = top;
    fn();
    L = main;
    const t = top.t, m = main.t;
    if (top.x1 < 0) return;
    if (rim) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (t[i] < 0) continue;
          const n = [i - 1, i + 1, i - S, i + S];
          for (const j of n) if (t[j] < 0 && m[j] >= 0) m[j] = 0;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        const edge = rim && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0);
        m[i] = edge ? 0 : t[i];
      }
    }
    main.x0 = Math.min(main.x0, top.x0); main.x1 = Math.max(main.x1, top.x1);
    main.y0 = Math.min(main.y0, top.y0); main.y1 = Math.max(main.y1, top.y1);
    for (let y = top.y0; y <= top.y1; y++) t.fill(-1, y * S + top.x0, y * S + top.x1 + 1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // 描画済みの画素だけに模様を付ける。fn(x, y, 明るさ)
  function tint(fn) {
    for (let Y = L.y0; Y <= L.y1; Y++) {
      for (let X = L.x0; X <= L.x1; X++) {
        const i = Y * S + X, v = L.t[i];
        if (v < 0) continue;
        const n = fn(des(X), des(Y), v);
        if (n !== null) L.t[i] = clamp(n);
      }
    }
  }
  // 最後に重ねる粒。白い粒には黒い縁が付く
  function glint(x, y, c = W, s = 2) { post.push([dev(x) - (s >> 1), dev(y) - (s >> 1), c, s]); }
  function sparkle(x, y, r) {
    if (r < 1) return;
    post.push([dev(x), dev(y), W, -(r * 2 + 1)]);
  }
  function put1(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function flush() {
    const m = main.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = m[i];
        if (v >= 0) px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        else if ((x > 0 && m[i - 1] >= 0) || (x < S - 1 && m[i + 1] >= 0) || (y > 0 && m[i - S] >= 0) || (y < S - 1 && m[i + S] >= 0)) px[i] = BLACK;
        else px[i] = 0;
      }
    }
    for (const [X, Y, c, s] of post) {
      if (s > 0) {
        if (c === W) for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
          if ((i < 0 || i === s) && (j < 0 || j === s)) continue;
          const k = (Y + j) * S + X + i;
          if (i < 0 || j < 0 || i === s || j === s) { if (px[k] !== WHITE) put1(X + i, Y + j, BLACK); }
        }
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put1(X + i, Y + j, c === W ? WHITE : BLACK);
      } else {
        const r = -s;
        for (let i = -r - 1; i <= r + 1; i++) {
          put1(X + i, Y - 1, BLACK); put1(X + i, Y + 1, BLACK);
          put1(X - 1, Y + i, BLACK); put1(X + 1, Y + i, BLACK);
        }
        put1(X - r - 1, Y, BLACK); put1(X + r + 1, Y, BLACK); put1(X, Y - r - 1, BLACK); put1(X, Y + r + 1, BLACK);
        for (let i = -r; i <= r; i++) { put1(X + i, Y, WHITE); put1(X, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const peel = (1 - Math.cos(t * TAU / 48)) / 2;
    const rough = () => tint((x, y, v) => {
      const h = hash(Math.floor(x * 0.9), Math.floor(y * 0.9)) % 7;
      return h === 0 ? v - 0.4 : h === 1 ? v + 0.25 : h === 2 ? v - 0.15 : null;
    });
    // でこぼこの外皮
    part(() => {
      poly([[14, 17], [19, 14], [26, 16], [34, 13], [42, 15], [50, 12], [55, 16], [59, 24], [60, 34], [57, 43], [51, 47], [44, 45], [36, 49], [28, 47], [20, 51], [14, 50]],
        (x, y) => 0.8 - (y - 13) / 52 - Math.max(0, x - 50) / 34);
      rough();
      for (const [x0, y0, n] of [[25, 20, 14], [36, 25, 18], [28, 33, 12], [45, 19, 16], [33, 39, 8], [50, 27, 12]]) {
        for (let k = 0; k < n; k++) {
          const x = x0 + Math.floor(k / 3) + (hash(k, x0) % 2), y = y0 + k;
          if (y < 45) { line(x, y, x, y + 1, B, 2); line(x - 1, y, x - 1, y + 1, W, 1); }
        }
      }
    });
    // 切り口
    part(() => { ell(14, 33.5, 10, 18, 0.35); rough(); });
    part(() => {
      ell(14.5, 33.5, 8, 15.5, 0.92);
      tint((x, y) => (hash(Math.floor(x * 1.5), Math.floor(y * 1.5)) % 8 === 0 ? 0.3 : null));
    });
    part(() => {
      ell(16, 33.5, 4.8, 11, 0.55);
      ell(17.5, 34.5, 3.2, 9, 0.1);
    });
    // めくれる端（淡い内側）
    const lx = 50 + peel * 8, ly = 6 - peel * 2;
    part(() => {
      poly([[38, 16], [44, 9 - peel * 3], [lx, ly], [lx + 5, ly + 3], [lx + 3, ly + 9], [51, 17], [46, 22]],
        (x, y) => 1.15 - (x - 40) / 70 - (y - 6) / 45);
      path([[43, 16], [47, 11], [lx + 1, ly + 3]], B, 1);
    });
    part(() => { path([[38, 15.5], [44, 8.5 - peel * 3], [lx, ly - 0.5], [lx + 5, ly + 2.5], [lx + 4, ly + 8]], 0.3, 4); });
    // 苔
    for (const [x, y] of [[29, 17], [30, 18], [31, 17], [52, 41], [53, 40], [54, 41], [40, 44], [41, 45]]) line(x, y, x, y, (x + y) % 2 ? W : B, 2);
    // こぼれる粉
    for (let i = 0; i < 12; i++) {
      const k = ((t * 2 + i * 8) % 48) / 48;
      const x = 24 + (i * 13) % 32 + Math.sin(i + k * 5);
      const y = 50 + k * 11;
      glint(x, y, W, i % 3 === 0 ? 3 : 2);
    }
    part(() => {
      poly([[25, 63], [30, 59.5], [33, 61], [37, 63]], 0.85);
      poly([[44, 63], [47, 60], [52, 63]], 0.65);
    });
  }

  return function(frame = 0) {
    main.t.fill(-1);
    main.x0 = S; main.y0 = S; main.x1 = -1; main.y1 = -1;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cork_bark_mono;
},
function(){
const war_chariot_mono = (() => {
  // 古代の二頭立て戦車　1bit 12fps 48コマ
  const S = 156, K = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = 0, W = 1;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NN = S * S;
  const mk = () => ({ t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), top = mk();
  let L = main;
  const post = [];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const dev = (v) => Math.round((v + 2.5) * K - 0.5);
  const des = (p) => (p + 0.5) / K - 2.5;
  function plot(X, Y, v) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    L.t[Y * S + X] = v;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  // fn(x, y) は設計座標。戻り値は明るさ 0(黒)〜1(白)、null は描かない
  function shape(x0, y0, x1, y1, fn) {
    const a = Math.max(2, dev(x0) - 1), b = Math.min(S - 3, dev(x1) + 1);
    const c = Math.max(2, dev(y0) - 1), d = Math.min(S - 3, dev(y1) + 1);
    const f = typeof fn === "function";
    for (let Y = c; Y <= d; Y++) {
      const y = des(Y);
      for (let X = a; X <= b; X++) {
        const v = f ? fn(des(X), y) : fn;
        if (v !== null) plot(X, Y, clamp(v));
      }
    }
  }
  // 球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    if (hi === undefined) hi = lo;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (lo === hi) return lo;
      return lo + (hi - lo) * clamp(0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? (typeof c === "function" ? c(u, v) : c) : null);
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変わる丸端の線。hi を指定すると左上から光が当たる
  function seg(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof lo === "function") return lo(x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp(0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.85);
    });
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(X + k - (w >> 1), Y + j - (w >> 1), c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 別の層に描き、黒い主線で縁取って重ねる
  function part(fn, rim = true) {
    L = top;
    fn();
    L = main;
    const t = top.t, m = main.t;
    if (top.x1 < 0) return;
    if (rim) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (t[i] < 0) continue;
          const n = [i - 1, i + 1, i - S, i + S];
          for (const j of n) if (t[j] < 0 && m[j] >= 0) m[j] = 0;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        const edge = rim && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0);
        m[i] = edge ? 0 : t[i];
      }
    }
    main.x0 = Math.min(main.x0, top.x0); main.x1 = Math.max(main.x1, top.x1);
    main.y0 = Math.min(main.y0, top.y0); main.y1 = Math.max(main.y1, top.y1);
    for (let y = top.y0; y <= top.y1; y++) t.fill(-1, y * S + top.x0, y * S + top.x1 + 1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // 描画済みの画素だけに模様を付ける。fn(x, y, 明るさ)
  function tint(fn) {
    for (let Y = L.y0; Y <= L.y1; Y++) {
      for (let X = L.x0; X <= L.x1; X++) {
        const i = Y * S + X, v = L.t[i];
        if (v < 0) continue;
        const n = fn(des(X), des(Y), v);
        if (n !== null) L.t[i] = clamp(n);
      }
    }
  }
  // 最後に重ねる粒。白い粒には黒い縁が付く
  function glint(x, y, c = W, s = 2) { post.push([dev(x) - (s >> 1), dev(y) - (s >> 1), c, s]); }
  function sparkle(x, y, r) {
    if (r < 1) return;
    post.push([dev(x), dev(y), W, -(r * 2 + 1)]);
  }
  function put1(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function flush() {
    const m = main.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = m[i];
        if (v >= 0) px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        else if ((x > 0 && m[i - 1] >= 0) || (x < S - 1 && m[i + 1] >= 0) || (y > 0 && m[i - S] >= 0) || (y < S - 1 && m[i + S] >= 0)) px[i] = BLACK;
        else px[i] = 0;
      }
    }
    for (const [X, Y, c, s] of post) {
      if (s > 0) {
        if (c === W) for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
          if ((i < 0 || i === s) && (j < 0 || j === s)) continue;
          const k = (Y + j) * S + X + i;
          if (i < 0 || j < 0 || i === s || j === s) { if (px[k] !== WHITE) put1(X + i, Y + j, BLACK); }
        }
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put1(X + i, Y + j, c === W ? WHITE : BLACK);
      } else {
        const r = -s;
        for (let i = -r - 1; i <= r + 1; i++) {
          put1(X + i, Y - 1, BLACK); put1(X + i, Y + 1, BLACK);
          put1(X - 1, Y + i, BLACK); put1(X + 1, Y + i, BLACK);
        }
        put1(X - r - 1, Y, BLACK); put1(X + r + 1, Y, BLACK); put1(X, Y - r - 1, BLACK); put1(X, Y + r + 1, BLACK);
        for (let i = -r; i <= r; i++) { put1(X + i, Y, WHITE); put1(X, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const w = t * TAU / 12;
    const bob = Math.sin(w);
    const horse = (ox, oy, lo, hi, mane, ph) => {
      const leg = (hx, hy, p, front, a, b) => {
        const sw = Math.sin(w + p);
        const lift = Math.max(0, Math.cos(w + p));
        const kx = hx + sw * 4 + (front ? 1 : -1), ky = hy + 7 - lift * 2;
        const fx = kx + sw * 2.5 - (front ? lift * 3 : lift), fy = ky + 7 - lift * 3;
        seg(hx, hy, kx, ky, 2.6, 1.6, a, b);
        seg(kx, ky, fx, fy, 1.5, 1.3, a, b);
        rect(fx - 1, fy, 4, 2.2, B);
      };
      part(() => { leg(ox + 2, oy + 3, ph + 1.3, false, lo * 0.6, hi * 0.6); });
      part(() => { leg(ox + 16, oy + 3, ph + 4.2, true, lo * 0.6, hi * 0.6); });
      part(() => {
        const j = Math.sin(w + ph) * 2;
        seg(ox, oy - 2, ox - 6, oy + j, 2, 3, mane);
        seg(ox - 6, oy + j, ox - 9, oy + 7 + j, 3, 1, mane);
        line(ox - 1, oy - 2, ox - 7, oy + 2 + j, mane > 0.5 ? B : W, 1);
      });
      part(() => {
        ell(ox + 9, oy, 11, 7, lo, hi);
        seg(ox + 15, oy - 2, ox + 20, oy - 13, 5, 3.2, lo, hi);
      });
      part(() => leg(ox + 4, oy + 3, ph + 0.4, false, lo, hi));
      part(() => leg(ox + 17, oy + 3, ph + 3.3, true, lo, hi));
      part(() => {
        ell(ox + 21, oy - 15, 4.5, 4.5, lo, hi);
        seg(ox + 22, oy - 14, ox + 27, oy - 9, 3.6, 2.2, lo, hi);
        poly([[ox + 18, oy - 17], [ox + 19, oy - 23], [ox + 22, oy - 18]], hi);
        ell(ox + 22.8, oy - 15.3, 1.3, 1.3, B);
        line(ox + 27, oy - 9, ox + 27, oy - 9, B, 2);
        line(ox + 23, oy - 12, ox + 26.5, oy - 14, W, 2); line(ox + 20, oy - 19, ox + 23, oy - 12, W, 2);
      });
      glint(ox + 22.2, oy - 16, W, 1);
      part(() => {
        for (let i = 0; i < 5; i++) {
          const x = ox + 19 - i * 1.9, y = oy - 18 + i * 3;
          const j = Math.sin(w + i + ph) * 1.5;
          seg(x, y, x - 3, y - 1 + j, 1.5, 0.8, mane);
        }
      });
      part(() => line(ox + 17, oy - 3, ox + 20, oy - 12, W, 3));
    };
    horse(31, 29 - bob, 0.1, 0.55, B, 2);
    horse(32, 44 + bob, 0.55, W, 0.25, 0);
    part(() => seg(22, 46, 46, 42 + bob, 1.4, 1.4, 0.5, W));
    // 車体と金飾り
    part(() => {
      poly([[4, 27], [8, 26], [12, 31], [17, 29], [21, 24], [24, 27], [23, 46], [6, 46], [3, 36]], (x, y) => 0.55 - (x - 4) / 34 - (y - 26) / 90);
      path([[4, 27.5], [8, 26.5], [12, 31.5], [17, 29.5], [21, 24.5]], W, 4);
      line(22, 26, 22, 45, W, 3);
      rect(6, 42.5, 18, 3.5, (x, y) => (y < 43.5 ? W : (((x % 2.6) + 2.6) % 2.6 < 1 ? B : 0.85)));
    });
    part(() => { ell(15, 36, 3.8, 3.8, 0.35, W); });
    ell(15, 36, 1.3, 1.3, B);
    // 輻の車輪
    const cx = 15, cy = 49, rot = t * TAU / 48;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = rot + k * TAU / 8;
        seg(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 1.1, 1.1, W);
      }
    });
    part(() => {
      shape(cx - 13, cy - 13, cx + 13, cy + 13, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 12.4 || d < 9) return null;
        if (d > 11) return 0.08;
        return (x - cx) + (y - cy) < 0 ? W : 0.5;
      });
    });
    part(() => { ell(cx, cy, 3.6, 3.6, 0.3, W); });
    ell(cx, cy, 1.2, 1.2, B);
    // 砂煙
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24;
      const x = 8 - k * 3, y = 59 - k * 6, r = 2 + Math.sin(k * Math.PI) * 2;
      part(() => ell(x, y, r, r * 0.8, 0.6, W));
    }
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 4) % 24;
      glint(56 - k * 2, 61 - (i % 3), W, 2);
    }
  }

  return function(frame = 0) {
    main.t.fill(-1);
    main.x0 = S; main.y0 = S; main.x1 = -1; main.y1 = -1;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return war_chariot_mono;
},
function(){
const ziggurat_mono = (() => {
  // 階段状の聖塔ジッグラト　1bit 12fps 48コマ
  const S = 156, K = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = 0, W = 1;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NN = S * S;
  const mk = () => ({ t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), top = mk();
  let L = main;
  const post = [];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const dev = (v) => Math.round((v + 2.5) * K - 0.5);
  const des = (p) => (p + 0.5) / K - 2.5;
  function plot(X, Y, v) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    L.t[Y * S + X] = v;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  // fn(x, y) は設計座標。戻り値は明るさ 0(黒)〜1(白)、null は描かない
  function shape(x0, y0, x1, y1, fn) {
    const a = Math.max(2, dev(x0) - 1), b = Math.min(S - 3, dev(x1) + 1);
    const c = Math.max(2, dev(y0) - 1), d = Math.min(S - 3, dev(y1) + 1);
    const f = typeof fn === "function";
    for (let Y = c; Y <= d; Y++) {
      const y = des(Y);
      for (let X = a; X <= b; X++) {
        const v = f ? fn(des(X), y) : fn;
        if (v !== null) plot(X, Y, clamp(v));
      }
    }
  }
  // 球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    if (hi === undefined) hi = lo;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (lo === hi) return lo;
      return lo + (hi - lo) * clamp(0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? (typeof c === "function" ? c(u, v) : c) : null);
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変わる丸端の線。hi を指定すると左上から光が当たる
  function seg(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof lo === "function") return lo(x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp(0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.85);
    });
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(X + k - (w >> 1), Y + j - (w >> 1), c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 別の層に描き、黒い主線で縁取って重ねる
  function part(fn, rim = true) {
    L = top;
    fn();
    L = main;
    const t = top.t, m = main.t;
    if (top.x1 < 0) return;
    if (rim) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (t[i] < 0) continue;
          const n = [i - 1, i + 1, i - S, i + S];
          for (const j of n) if (t[j] < 0 && m[j] >= 0) m[j] = 0;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        const edge = rim && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0);
        m[i] = edge ? 0 : t[i];
      }
    }
    main.x0 = Math.min(main.x0, top.x0); main.x1 = Math.max(main.x1, top.x1);
    main.y0 = Math.min(main.y0, top.y0); main.y1 = Math.max(main.y1, top.y1);
    for (let y = top.y0; y <= top.y1; y++) t.fill(-1, y * S + top.x0, y * S + top.x1 + 1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // 描画済みの画素だけに模様を付ける。fn(x, y, 明るさ)
  function tint(fn) {
    for (let Y = L.y0; Y <= L.y1; Y++) {
      for (let X = L.x0; X <= L.x1; X++) {
        const i = Y * S + X, v = L.t[i];
        if (v < 0) continue;
        const n = fn(des(X), des(Y), v);
        if (n !== null) L.t[i] = clamp(n);
      }
    }
  }
  // 最後に重ねる粒。白い粒には黒い縁が付く
  function glint(x, y, c = W, s = 2) { post.push([dev(x) - (s >> 1), dev(y) - (s >> 1), c, s]); }
  function sparkle(x, y, r) {
    if (r < 1) return;
    post.push([dev(x), dev(y), W, -(r * 2 + 1)]);
  }
  function put1(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function flush() {
    const m = main.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = m[i];
        if (v >= 0) px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        else if ((x > 0 && m[i - 1] >= 0) || (x < S - 1 && m[i + 1] >= 0) || (y > 0 && m[i - S] >= 0) || (y < S - 1 && m[i + S] >= 0)) px[i] = BLACK;
        else px[i] = 0;
      }
    }
    for (const [X, Y, c, s] of post) {
      if (s > 0) {
        if (c === W) for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
          if ((i < 0 || i === s) && (j < 0 || j === s)) continue;
          const k = (Y + j) * S + X + i;
          if (i < 0 || j < 0 || i === s || j === s) { if (px[k] !== WHITE) put1(X + i, Y + j, BLACK); }
        }
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put1(X + i, Y + j, c === W ? WHITE : BLACK);
      } else {
        const r = -s;
        for (let i = -r - 1; i <= r + 1; i++) {
          put1(X + i, Y - 1, BLACK); put1(X + i, Y + 1, BLACK);
          put1(X - 1, Y + i, BLACK); put1(X + 1, Y + i, BLACK);
        }
        put1(X - r - 1, Y, BLACK); put1(X + r + 1, Y, BLACK); put1(X, Y - r - 1, BLACK); put1(X, Y + r + 1, BLACK);
        for (let i = -r; i <= r; i++) { put1(X + i, Y, WHITE); put1(X, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let still = null;
  // 煉瓦の段と社は動かないので一度だけ描いて使い回す
  function building() {
    const tier = (x0, x1, top, bot) => part(() => {
      shape(x0 - 0.5, top - 0.5, x1 + 0.5, bot + 0.5, (x, y) => {
        const in_ = (bot - y) * 0.18;
        if (x < x0 + in_ - 0.5 || x > x1 - in_ + 0.5 || y < top - 0.5 || y > bot + 0.5) return null;
        const side = x > x1 - 10;
        if (y < top + 1) return W;
        if (y < top + 2.6) return side ? 0.6 : 0.88;
        if (y < top + 3.6) return B;
        const row = Math.floor((y - top) / 3);
        const joint = (y - top) % 3 > 2.2 || (((x + row * 3) % 7) + 7) % 7 < 0.55;
        if (joint) return side ? 0.04 : 0.18;
        return (side ? 0.3 : 0.66) + (hash(Math.floor((x + row * 3) / 7), row) % 3) * 0.08;
      });
      for (let x = x0 + 5; x < x1 - 4; x += 7) {
        if (x > 26 && x < 42) continue;
        rect(x, top + 6, 2.2, bot - top - 6, 0.08);
        rect(x + 2.2, top + 6, 1, bot - top - 6, W);
      }
    });
    tier(5, 62, 45, 61);
    tier(11, 56, 34, 45);
    tier(18, 49, 24, 34);
    // 中央の階段
    part(() => {
      shape(22, 23.5, 46, 62.5, (x, y) => {
        const hw = 4 + (y - 24) * 0.14, d = Math.abs(x - 34);
        if (y < 23.5 || d > hw + 0.5) return null;
        if (d > hw - 1) return x < 34 ? 0.9 : 0.3;
        if (d > hw - 1.7) return B;
        const k = ((y % 3) + 3) % 3;
        return k < 1.1 ? W : k < 2.1 ? 0.7 : 0.12;
      });
    });
    // 青い社
    part(() => {
      rect(25, 13, 19, 12, (x, y) => {
        if (((y - 15.5) % 3 + 3) % 3 < 0.6) return B;
        return x < 29 ? 0.7 : x > 39 ? 0.18 : 0.42;
      });
      poly([[31, 25], [31, 19], [34, 17], [37, 19], [38, 25]], B);
      rect(33, 22, 3, 3, W);
    });
    part(() => {
      rect(23, 10, 23, 3.4, (x, y) => (y < 11 ? W : y > 12.2 ? 0.9 : 0.25));
      for (let x = 24; x < 45; x += 4) rect(x, 8, 2.2, 2.2, 0.6);
    });
    part(() => ell(34, 7, 3, 3, 0.3, W));
  }
  function scene(t) {
    part(() => {
      if (!still) {
        L = main; building();
        still = { t: main.t.slice(), x0: main.x0, y0: main.y0, x1: main.x1, y1: main.y1 };
      }
    }, false);
    main.t.set(still.t); main.x0 = still.x0; main.y0 = still.y0; main.x1 = still.x1; main.y1 = still.y1;
    // 松明
    for (const [x, ph] of [[20, 0], [48, 2]]) {
      part(() => { rect(x - 1, 19, 2.2, 8, 0.3); rect(x - 2.2, 17.5, 4.6, 2.4, W); });
      const f = (Math.floor(t / 3) + ph) % 4;
      const h = [8, 10, 7, 9][f], lean = [0, 1, 0, -1][f];
      part(() => {
        poly([[x - 3, 15], [x + lean, 17 - h], [x + 3, 15], [x + 1, 17.4], [x - 1, 17.4]], 0.45);
        poly([[x - 2, 15.5], [x + lean * 0.5, 19 - h], [x + 2, 15.5], [x, 17]], W);
        rect(x - 0.8, 14, 1.8, 2.6, 0.5);
      });
      glint(x + ((t + ph * 3) % 7) - 3, 9 - (t % 6) / 2, W, 2);
    }
    sparkle(34, 60 - (t % 24) * 1.4, 3);
  }

  return function(frame = 0) {
    main.t.fill(-1);
    main.x0 = S; main.y0 = S; main.x1 = -1; main.y1 = -1;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ziggurat_mono;
},
function(){
const suction_hook_mono = (() => {
  // 貼りつく吸盤フック　1bit 12fps 48コマ
  const S = 156, K = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = 0, W = 1;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NN = S * S;
  const mk = () => ({ t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const main = mk(), top = mk();
  let L = main;
  const post = [];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const dev = (v) => Math.round((v + 2.5) * K - 0.5);
  const des = (p) => (p + 0.5) / K - 2.5;
  function plot(X, Y, v) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    L.t[Y * S + X] = v;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  // fn(x, y) は設計座標。戻り値は明るさ 0(黒)〜1(白)、null は描かない
  function shape(x0, y0, x1, y1, fn) {
    const a = Math.max(2, dev(x0) - 1), b = Math.min(S - 3, dev(x1) + 1);
    const c = Math.max(2, dev(y0) - 1), d = Math.min(S - 3, dev(y1) + 1);
    const f = typeof fn === "function";
    for (let Y = c; Y <= d; Y++) {
      const y = des(Y);
      for (let X = a; X <= b; X++) {
        const v = f ? fn(des(X), y) : fn;
        if (v !== null) plot(X, Y, clamp(v));
      }
    }
  }
  // 球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    if (hi === undefined) hi = lo;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (lo === hi) return lo;
      return lo + (hi - lo) * clamp(0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? (typeof c === "function" ? c(u, v) : c) : null);
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変わる丸端の線。hi を指定すると左上から光が当たる
  function seg(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof lo === "function") return lo(x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp(0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.85);
    });
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n), Y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(X + k - (w >> 1), Y + j - (w >> 1), c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 別の層に描き、黒い主線で縁取って重ねる
  function part(fn, rim = true) {
    L = top;
    fn();
    L = main;
    const t = top.t, m = main.t;
    if (top.x1 < 0) return;
    if (rim) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (t[i] < 0) continue;
          const n = [i - 1, i + 1, i - S, i + S];
          for (const j of n) if (t[j] < 0 && m[j] >= 0) m[j] = 0;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0) continue;
        const edge = rim && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0);
        m[i] = edge ? 0 : t[i];
      }
    }
    main.x0 = Math.min(main.x0, top.x0); main.x1 = Math.max(main.x1, top.x1);
    main.y0 = Math.min(main.y0, top.y0); main.y1 = Math.max(main.y1, top.y1);
    for (let y = top.y0; y <= top.y1; y++) t.fill(-1, y * S + top.x0, y * S + top.x1 + 1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // 描画済みの画素だけに模様を付ける。fn(x, y, 明るさ)
  function tint(fn) {
    for (let Y = L.y0; Y <= L.y1; Y++) {
      for (let X = L.x0; X <= L.x1; X++) {
        const i = Y * S + X, v = L.t[i];
        if (v < 0) continue;
        const n = fn(des(X), des(Y), v);
        if (n !== null) L.t[i] = clamp(n);
      }
    }
  }
  // 最後に重ねる粒。白い粒には黒い縁が付く
  function glint(x, y, c = W, s = 2) { post.push([dev(x) - (s >> 1), dev(y) - (s >> 1), c, s]); }
  function sparkle(x, y, r) {
    if (r < 1) return;
    post.push([dev(x), dev(y), W, -(r * 2 + 1)]);
  }
  function put1(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function flush() {
    const m = main.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = m[i];
        if (v >= 0) px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        else if ((x > 0 && m[i - 1] >= 0) || (x < S - 1 && m[i + 1] >= 0) || (y > 0 && m[i - S] >= 0) || (y < S - 1 && m[i + S] >= 0)) px[i] = BLACK;
        else px[i] = 0;
      }
    }
    for (const [X, Y, c, s] of post) {
      if (s > 0) {
        if (c === W) for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
          if ((i < 0 || i === s) && (j < 0 || j === s)) continue;
          const k = (Y + j) * S + X + i;
          if (i < 0 || j < 0 || i === s || j === s) { if (px[k] !== WHITE) put1(X + i, Y + j, BLACK); }
        }
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put1(X + i, Y + j, c === W ? WHITE : BLACK);
      } else {
        const r = -s;
        for (let i = -r - 1; i <= r + 1; i++) {
          put1(X + i, Y - 1, BLACK); put1(X + i, Y + 1, BLACK);
          put1(X - 1, Y + i, BLACK); put1(X + 1, Y + i, BLACK);
        }
        put1(X - r - 1, Y, BLACK); put1(X + r + 1, Y, BLACK); put1(X, Y - r - 1, BLACK); put1(X, Y + r + 1, BLACK);
        for (let i = -r; i <= r; i++) { put1(X + i, Y, WHITE); put1(X, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
    const press = t < 4 ? t / 4 : t < 10 ? 1 : t < 14 ? (14 - t) / 4 : 0;
    const sw = t < 8 ? 0 : Math.sin((t - 8) * TAU / 20) * 0.22 * (1 - (t - 8) / 40);
    const rx = 15 + press * 2, ry = 15 + press * 2;
    const cy = 21;
    // 透明な吸盤
    part(() => {
      shape(34 - rx, cy - ry, 34 + rx, cy + ry, (x, y) => {
        const d = Math.hypot((x - 34) / rx, (y - cy) / ry);
        if (d > 1) return null;
        const lit = (x - 34) + (y - cy) < 0;
        if (d > 0.86) return lit ? W : 0.4;
        if (d > 0.74) return lit ? 0.45 : 0.95;
        return 0.82 - ((x - 34) + (y - cy)) / 55;
      });
    });
    part(() => { ell(34, cy, 7, 7, 0.45, W); });
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * (1.05 + k * 0.025);
      glint(34 + Math.cos(a) * (rx - 4), cy + Math.sin(a) * (ry - 4), W, 2);
    }
    glint(43, 29, W, 3); glint(44.5, 27.5, W, 2); glint(29, 12, W, 2);
    // 銀のかぎ
    part(() => {
      ell(34, cy, 3.8, 3.8, 0.15, W);
      seg(34, cy + 1, 34, 33, 2, 2, 0.15, W);
      seg(34, 33, 37, 37, 2, 2, 0.15, W);
      seg(37, 37, 42, 37, 2, 2, 0.15, W);
      seg(42, 37, 45, 33, 2, 2, 0.15, W);
      seg(45, 33, 44, 29, 2, 1.4, 0.15, W);
    });
    // 赤い巾着
    const hx = 37, hy = 38;
    const R = (dx, dy) => [hx + dx * Math.cos(sw) - dy * Math.sin(sw), hy + dx * Math.sin(sw) + dy * Math.cos(sw)];
    part(() => {
      const a = R(0, 0), b = R(-6, 10), c = R(6, 10);
      line(a[0], a[1], b[0], b[1], W, 3); line(a[0], a[1], c[0], c[1], W, 3);
    });
    const m = R(0, 20);
    part(() => {
      const c = R(0, 18);
      poly([R(-7, 6), R(-3, 8), R(0, 6), R(3, 8), R(7, 6), R(5, 12), R(-5, 12)], (x) => (x < c[0] ? 0.65 : 0.3));
      ell(c[0], c[1], 12, 8.5, 0.05, 0.7);
    });
    part(() => {
      const a = R(-6, 11), b = R(6, 11);
      seg(a[0], a[1], b[0], b[1], 1.4, 1.4, W);
      const k = R(1, 12);
      ell(k[0], k[1], 2, 2, 0.5, W);
      line(k[0], k[1], k[0] - 2, k[1] + 5, W, 2); line(k[0] + 1, k[1], k[0] + 3, k[1] + 4, W, 2);
    });
    part(() => {
      poly([[m[0], m[1] - 3.4], [m[0] + 1, m[1] - 1], [m[0] + 3.4, m[1]], [m[0] + 1, m[1] + 1], [m[0], m[1] + 3.4], [m[0] - 1, m[1] + 1], [m[0] - 3.4, m[1]], [m[0] - 1, m[1] - 1]], W);
    });
    // 波紋
    if (t >= 4 && t < 20) {
      const k = (t - 4) / 16;
      const r = 18 + k * 9;
      for (let i = 0; i < 80; i++) {
        const a = i * TAU / 80;
        if (Math.abs(Math.sin(a * 4)) < 0.35) continue;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (x >= 3 && x <= 64 && y >= 3 && y <= 62) glint(x, y, W, k < 0.5 ? 2 : 1);
      }
    }
    if (t >= 24) sparkle(13, 12, t % 12 < 6 ? 4 : 2);
    if (t >= 24) sparkle(54, 36, t % 12 < 6 ? 2 : 4);
  }

  return function(frame = 0) {
    main.t.fill(-1);
    main.x0 = S; main.y0 = S; main.x1 = -1; main.y1 = -1;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suction_hook_mono;
},
function(){
const angel_halo_mono = (() => {
  // 降りそそぐ天使の輪　1bit 12fps 48コマ
  const CX = 34, CY = 35, K = 2.17;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function halo(cx, cy, rx, ry, tilt, th, glow) {
    const co = Math.cos(tilt), si = Math.sin(tilt), ix = rx - th, iy = Math.max(1, ry - th * 0.8);
    part(() => area(cx - rx - 1, cy - rx - 1, cx + rx + 1, cy + rx + 1, (x, y) => {
      const u = (x - cx) * co + (y - cy) * si, v = (y - cy) * co - (x - cx) * si;
      const o = (u / rx) ** 2 + (v / ry) ** 2, n = (u / ix) ** 2 + (v / iy) ** 2;
      if (o > 1 || n < 1) return null;
      const a = Math.atan2(v / ry, u / rx), hi = Math.cos(a - glow);
      if (hi > 0.8) return 1;
      const mid = (Math.sqrt(o) - 1 / Math.sqrt(n / o || 1)) ;
      if (v < 0) return u > rx * 0.45 ? 0.22 : 0.45 + Math.max(0, hi) * 0.4;
      if ((u / rx) ** 2 + ((v - 1.3) / ry) ** 2 > 1) return 0.38;
      return mid > -0.07 ? 0.72 : 0.94;
    }));
  }
  function feather(x, y, a) {
    const co = Math.cos(a), si = Math.sin(a);
    const at = (u, v) => [x + u * co - v * si, y + u * si + v * co];
    part(() => {
      poly([at(-4.6, 0), at(-2.6, -1.9), at(0.6, -2.7), at(4, -2.3), at(7.4, -0.8), at(5.2, 0.6), at(3.2, 0.4), at(3.6, 1.9), at(1, 1.6), at(0.4, 0.8), at(0, 2.2), at(-2.6, 1.6)], lin(...at(0, -3), ...at(0, 3), 1, 0.82));
      path([at(-6.4, 0.8), at(-1, 0.1), at(3.5, -0.5), at(5.6, -0.6)], 0);
      for (let i = -2; i <= 2; i += 2) {
        path([at(i, 0), at(i + 1.8, -2.2)], 0.2);
        path([at(i, 0), at(i + 1.4, 1.8)], 0.2);
      }
    });
  }
  function scene(f) {
    const ph = f * TAU / N, bob = Math.sin(ph) * 3;
    halo(34, 13 + Math.sin(ph + 2) * 2, 12.4, 4.9, -0.3 * Math.cos(ph), 3, -ph * 2);
    halo(34, 34 + bob, 25.4, 11 + Math.cos(ph) * 2.5, 0.22 * Math.sin(ph), 5.6, ph * 2);
    halo(33, 53 - Math.sin(ph + 1) * 2, 15.4, 6, 0.3 * Math.sin(ph + 1.5), 3.4, ph * 2 + 2);
    for (const [x0, off, a0] of [[13, 0, 0.3], [53, 24, 2.6], [49, 38, 0.9]]) {
      const t = ((f + off) % N) / N;
      feather(x0 + Math.sin(t * TAU * 2) * 3, 9 + t * 48, a0 + Math.sin(t * TAU * 2) * 0.6);
    }
  }
  function fx(f) {
    for (const [x, y, off] of [[10, 30, 0], [57, 16, 9], [20, 7, 18], [57, 50, 27], [11, 52, 36], [48, 7, 42], [34, 34, 5], [23, 62, 30]]) {
      const k = (f + off) % 16, py = y + k / 4;
      if (k < 4) spark(x, py, 3);
      else if (k < 8) spark(x, py, 6);
      else if (k < 11) dot(x, py, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angel_halo_mono;
},
function(){
const earthstar_mono = (() => {
  // 星形に開くツチグリ　1bit 12fps 48コマ
  const CX = 34, CY = 33.5, K = 2.18;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function arm(ang, lift, back) {
    const cx = 34, cy = 48, ca = Math.cos(ang), sa = Math.sin(ang), up = sa < -0.3 ? 7 : 0;
    const mx = cx + ca * 19, my = cy + sa * 9 - 5 - lift - up;
    const tx = cx + ca * 28, ty = cy + sa * 14 + 1 - lift - up;
    const nx = -sa * 7, ny = ca * 5;
    part(() => {
      poly([[cx + nx, cy + ny], [mx + nx * 0.7, my + ny * 0.7], [tx, ty], [mx - nx * 0.7, my - ny * 0.7], [cx - nx, cy - ny]], (x, y, X, Y) => (back ? 0.3 : 0.5) + (hash(X >> 1, Y >> 1) > 0.82 ? -0.3 : 0));
      seg(cx, cy - 1, mx, my, 2.9, 2.3, back ? 0.55 : 0.85);
      seg(mx, my, tx - ca * 3, ty - 2, 2.1, 0.7, back ? 0.55 : 0.85);
      path([[cx + ca * 9, cy + sa * 4 - 3], [mx, my - 1.4], [tx - ca * 4, ty - 2.6]], 1, 2);
      path([[cx + ca * 8, cy + sa * 4 + 1], [mx + nx * 0.2, my + 1.2], [mx + ca * 5, my + 3]], 0);
      path([[mx - ca * 3, my + 0.5], [mx - ca * 1, my - 1.5]], 0);
      path([[mx + ca * 3, my + 3], [tx - ca * 1, ty - 0.4]], 0.1, 2);
    });
  }
  function scene(f) {
    const t = (f + 13) % 24;
    const sq = t >= 18 ? (t - 17) / 6 : t < 4 ? -(4 - t) / 4 : 0;
    const lift = sq > 0 ? sq : 0;
    for (const a of [-2.55, -0.59]) arm(a, lift, true);
    const rx = 15 + sq * 1.6, ry = 14.5 - sq * 1.6, cy = 50 - ry, top = cy - ry;
    part(() => {
      ball(34, cy, rx, ry, 0.34, 1.08);
      for (const [x, y] of [[26, 2], [29, 8], [41, -3], [44, 5], [36, 9], [25, -4], [33, -1], [39, 6], [30, -7], [42, -8]]) {
        ell(x, cy + y, 0.8, 0.7, 0.2);
        stroke(x - 0.4, cy + y + 1.1, x + 1, cy + y + 1.1, 1);
      }
    });
    part(() => {
      poly([[29, top + 3], [31, top - 1], [33, top], [34, top - 2], [36, top], [38, top - 1], [39, top + 3], [34, top + 5]], lin(29, 0, 39, 0, 1, 0.55));
      for (const x of [31.5, 34, 36.5]) stroke(x, top + 1.5, x + (x - 34) * 0.5, top + 4.4, 0.1);
      ell(34, top + 1.4, 2.8, 1.7, 0);
    }, 1);
    for (const a of [3.12, 0.02, 2.2, 0.94]) arm(a, lift * 0.5, false);
    part(() => { seg(7, 60, 9, 55, 1.2, 0.5, 0.6); seg(8, 60, 12.5, 57, 1.2, 0.5, 0.9); seg(7, 60, 5.5, 57, 1, 0.5, 0.8); });
    part(() => { seg(61, 60, 59, 55, 1.2, 0.5, 0.9); seg(60, 60, 55.5, 58, 1.2, 0.5, 0.6); seg(61, 60, 62.5, 57, 1, 0.5, 0.8); });
    const q = ((f + 13) % 24) / 24;
    [[-1, 0], [-0.5, -0.6], [0, -1], [0.55, -0.7], [1, -0.1], [-0.2, -0.45], [0.3, -0.4]].forEach(([dx, dy], i) => {
      const r = 3 + q * 15;
      const x = 34 + dx * r + Math.sin(q * 7 + i) * 1.5, y = top - 2 + dy * r * 0.8 + q * q * 8;
      if (q < 0.45) part(() => ball(x, y, 3 - q * 3 + (i % 2), 2.6 - q * 2.5 + (i % 2), 0.15, 0.75), 1);
      else if (q < 0.85 || i % 2) part(() => ell(x, y, q < 0.65 ? 1.4 : 0.9, q < 0.65 ? 1.2 : 0.9, 0.35), 1);
    });
  }
  function fx(f) {
    if ((f + 13) % 24 >= 20) spark(34, 50 - 29 - 5 + 3, 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earthstar_mono;
},
function(){
const dialog_choices_mono = (() => {
  // 会話の分かれ道選択肢　1bit 12fps 48コマ
  const CX = 34.5, CY = 33, K = 2.3;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  function scene(f) {
    const sel = [0, 1, 2, 1][Math.floor(f / 12) % 4], k = f % 12;
    part(() => {
      const shade = (x, y) => (y > 21.5 ? 0.72 : y > 20 ? 0.9 : 1);
      rect(11, 6, 46, 18, shade);
      rect(9, 8, 50, 14, shade);
      poly([[16, 23], [27, 23], [17, 30.5]], 0.8);
      path([[13, 9], [55, 9]], 0.6);
      path([[11.5, 11], [11.5, 19]], 0.6);
      rect(14, 11, 6, 2.2, 0);
      rect(22, 11, 12, 2.2, 0.15); rect(36, 11, 8, 2.2, 0.15);
      rect(14, 16, 10, 2.2, 0.15); rect(26, 16, 5, 2.2, 0.15);
      for (let i = 0; i < 3; i++) {
        const up = (Math.floor(f / 4) % 4) === i ? 1.4 : 0;
        ell(42 + i * 5, 18 - up, 1.5, 1.5, up ? 0 : 0.35);
      }
    });
    for (let i = 0; i < 3; i++) {
      const on = i === sel;
      const x = on ? 17 : 19, y = 29 + i * 11, w = on ? 45 : 41;
      part(() => {
        rect(x + 1, y, w - 2, 9.4, on ? 1 : 0.55);
        rect(x, y + 1, w, 7.4, on ? 1 : 0.55);
        const gx = x + 4 + k * 4;
        rect(x + 1.4, y + 1.4, w - 2.8, 6.6, on ? (a, b) => {
          const d = a + (b - y) * 0.8 - gx;
          return d > 0 && d < 4 ? 1 : 0.7;
        } : 0.16);
        if (on) {
          rect(x + 3, y + 2.3, w - 6, 4.8, (a, b) => {
            const d = a + (b - y) * 0.8 - gx;
            return d > 0 && d < 4 ? 1 : 0.88;
          });
        } else {
          stroke(x + 2, y + 2, x + w - 2, y + 2, 0);
        }
        const ic = on ? 0 : 1;
        if (i === 0) ell(x + 7.5, y + 4.7, 2.4, 2.4, ic);
        if (i === 1) poly([[x + 7.5, y + 2], [x + 10.4, y + 4.7], [x + 7.5, y + 7.4], [x + 4.6, y + 4.7]], ic);
        if (i === 2) { rect(x + 6.4, y + 2.2, 2.4, 5, ic); rect(x + 5, y + 3.5, 5.2, 2.4, ic); }
        const c = on ? 0 : 0.95;
        rect(x + 13, y + 3.6, [15, 20, 11][i], 2.2, c);
        rect(x + 13 + [17, 22, 13][i], y + 3.6, [8, 5, 10][i], 2.2, c);
      });
    }
    const py = 33.7 + sel * 11, pxx = 6 + [0, 1, 2, 2, 1, 0][Math.floor(f / 2) % 6];
    part(() => {
      poly([[pxx, py - 5.4], [pxx + 9.6, py], [pxx, py + 5.4]], (x, y) => (y < py ? 0.92 : 0.45));
      path([[pxx + 1.2, py - 3.6], [pxx + 6, py - 0.9]], 1, 2);
    });
  }
  function fx(f) {
    const sel = [0, 1, 2, 1][Math.floor(f / 12) % 4], k = f % 12;
    if (k < 6) spark(61, 29 + sel * 11, k < 3 ? 3 : 6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dialog_choices_mono;
},
function(){
const khopesh_mono = (() => {
  // 鎌形の古代剣ケペシュ　1bit 12fps 48コマ
  const CX = 37.5, CY = 34, K = 2.3;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const P = [[27, 41], [23.5, 34], [23, 26], [25.5, 19], [31, 14], [38, 11], [46, 12], [52, 16], [56.6, 23]];
  const WD = [3.1, 3.7, 4.6, 5.2, 5.6, 5.2, 4.3, 2.8, 0.5];
  function at(s) {
    const i = clamp(Math.floor(s), 0, P.length - 2), k = s - i;
    return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k, WD[i] + (WD[i + 1] - WD[i]) * k];
  }
  function scene(f) {
    const bob = Math.sin(f * TAU / N);
    part(() => {
      for (let i = 0; i < 8; i++) seg(P[i][0], P[i][1] + bob, P[i + 1][0], P[i + 1][1] + bob, WD[i], WD[i + 1], 0.92);
      for (let i = 0; i < 8; i++) seg(P[i][0] + 1.1, P[i][1] + 1.1 + bob, P[i + 1][0] + 1.1, P[i + 1][1] + 1.1 + bob, WD[i] * 0.68, WD[i + 1] * 0.68, 0.48);
      const groove = [], lip = [];
      for (let s = 0.3; s <= 6.7; s += 0.4) {
        const [x, y, w] = at(s);
        groove.push([x + 0.6, y + 0.6 + bob]);
        lip.push([x + 1.7, y + 1.7 + bob]);
      }
      path(groove, 0, 2);
      path(lip, 1);
    });
    part(() => {
      seg(21, 49 + bob, 27, 40 + bob, 2.8, 2.8, 0.55);
      stroke(20, 48 + bob, 26, 39 + bob, 1, 2);
      stroke(22.4, 50.4 + bob, 28.4, 41.4 + bob, 0.15, 2);
    });
    part(() => {
      seg(14, 56 + bob, 20, 50 + bob, 3.5, 3.5, 0.22);
      for (let i = 0; i < 4; i++) stroke(11.8 + i * 2.1, 53.4 - i * 2.2 + bob, 16.8 + i * 2.1, 58.2 - i * 2.2 + bob, 0.95, 2);
    });
    part(() => {
      seg(16.6, 46.6 + bob, 25.4, 53.4 + bob, 2.1, 2.1, lin(17, 45, 25, 54, 1, 0.55));
      ball(21, 50 + bob, 2.3, 2.3, 0, 0.9);
    });
    part(() => { ball(13, 57 + bob, 4.4, 3.9, 0.2, 1.05); ell(13, 57 + bob, 1.6, 1.4, 0.15); });
  }
  function fx(f) {
    const bob = Math.sin(f * TAU / N), t = f % 24;
    if (t < 18) {
      const s = t / 17 * 7.8;
      for (let k = 5; k >= 1; k--) {
        const sk = s - k * 0.28;
        if (sk < 0) continue;
        const [x, y, w] = at(sk);
        dot(x - w * 0.55, y - w * 0.55 + bob, k < 3 ? 2 : 1);
      }
      const [x, y, w] = at(s);
      spark(x - w * 0.55, y - w * 0.55 + bob, 7);
    } else {
      const r = t - 17;
      if (r < 5) spark(56, 23 + bob, 3 + r * 2 - (r > 3 ? 4 : 0));
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.3;
        dot(Math.min(65, 56 + Math.cos(a) * (r + 1.5)), 23 + Math.sin(a) * (r + 1.5), r < 5 ? 2 : 1);
      }
    }
    if (f % 16 < 6) spark(46, 33, f % 16 < 3 ? 3 : 5);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return khopesh_mono;
},
function(){
const apple_peeler_mono = (() => {
  // 手回しりんご皮むき器　1bit 12fps 48コマ
  const CX = 34, CY = 37.5, K = 2.22;
  const S = 156, N = 48, TAU = Math.PI * 2, H = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const g = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  let lay = g, tx0 = S, ty0 = S, tx1 = 0, ty1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = (x) => Math.round(H + (x - CX) * K), DY = (y) => Math.round(H + (y - CY) * K);
  const tv = (t, x, y, X, Y) => (typeof t === "function" ? t(x, y, X, Y) : t);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    lay[Y * S + X] = v < 0 ? 0 : v;
    if (lay === tmp) {
      if (X < tx0) tx0 = X; if (X > tx1) tx1 = X;
      if (Y < ty0) ty0 = Y; if (Y > ty1) ty1 = Y;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    const ax = Math.max(3, Math.floor(H + (x0 - CX) * K)), bx = Math.min(S - 4, Math.ceil(H + (x1 - CX) * K));
    const ay = Math.max(3, Math.floor(H + (y0 - CY) * K)), by = Math.min(S - 4, Math.ceil(H + (y1 - CY) * K));
    for (let Y = ay; Y <= by; Y++) {
      const y = CY + (Y - H) / K;
      for (let X = ax; X <= bx; X++) {
        const v = fn(CX + (X - H) / K, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, t, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    const bx = rot ? Math.max(rx, ry) : rx, by = rot ? Math.max(rx, ry) : ry;
    area(cx - bx, cy - by, cx + bx, cy + by, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? tv(t, x, y, X, Y) : null;
    });
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.25) / 1.05, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    area(x, y, x + w, y + h, (a, b, X, Y) => (a >= x && a <= x + w && b >= y && b <= y + h ? tv(t, a, b, X, Y) : null));
  }
  function poly(p, t) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tv(t, x, y, X, Y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1);
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? tv(t, x, y, X, Y) : null;
    });
  }
  function trace(x0, y0, x1, y1, fn) {
    const a = DX(x0), b = DY(y0), c = DX(x1), d = DY(y1);
    const n = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) fn(Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n));
  }
  function stroke(x0, y0, x1, y1, t, w) {
    const s = w || 1, o = s >> 1;
    trace(x0, y0, x1, y1, (X, Y) => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i - o, Y + j - o, t);
    });
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) stroke(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  const lin = (x0, y0, x1, y1, a, b) => (x, y) => a + (b - a) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
  const cyl = (x0, w, lo, hi) => (x) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / w - 0.32) * 1.5, 0, 1);
  const discs = [];
  function disc(r) {
    if (!discs[r]) {
      const a = [];
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i || j) && i * i + j * j <= r * r + 0.5) a.push(j * S + i);
      discs[r] = a;
    }
    return discs[r];
  }
  function part(fn, r) {
    tx0 = S; ty0 = S; tx1 = 0; ty1 = 0;
    lay = tmp;
    fn();
    lay = g;
    const d = disc(r === undefined ? 2 : r);
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0) continue;
        g[i] = tmp[i];
        if (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0) {
          for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (tmp[j] < 0 && g[j] >= 0) g[j] = 0; }
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(-1, y * S + tx0, y * S + tx1 + 1);
  }
  function bake(fn) {
    g.fill(-1);
    fn();
    return g.slice();
  }
  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        px[i] = v < 0 ? 0 : v > THR[row + (x & 7)] ? WHITE : BLACK;
      }
    }
    const d = disc(2);
    for (let i = S; i < S * S - S; i++) {
      if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
      for (let k = 0; k < d.length; k++) { const j = i + d[k]; if (g[j] < 0) px[j] = BLACK; }
    }
  }
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) px[Y * S + X] = c;
  }
  function dab(X, Y, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) mark(X + i, Y + j, c);
  }
  function dot(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, BLACK); dab(X, Y, r, WHITE);
  }
  function ink(x, y, r) {
    const X = DX(x), Y = DY(y);
    dab(X, Y, r + 1, WHITE); dab(X, Y, r, BLACK);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    if (r > 3) dab(X, Y, 1, WHITE);
  }
  function wline(p, w) {
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w + 1, BLACK));
    for (let i = 0; i < p.length - 1; i++) trace(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (X, Y) => dab(X, Y, w, WHITE));
  }

  const AX = 44, AY = 26;
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rect(5, 57, 58, 6.4, (x, y) => (y < 58.4 ? 0.95 : y > 61.8 ? 0.2 : 0.55));
      path([[11, 60], [20, 59.6], [27, 60.4]], 0.1); path([[39, 59.4], [46, 60], [53, 59.6]], 0.1);
      path([[29, 61], [36, 61.2]], 0.1); path([[56, 60.8], [60, 60.6]], 0.1);
    });
    part(() => {
      poly([[13, 57.6], [17, 48], [31, 48], [36, 57.6]], lin(13, 0, 36, 0, 0.75, 0.2));
      stroke(17, 49.2, 30, 49.2, 1, 2);
      rect(14, 54.6, 21, 1.6, 0.1);
      ell(18, 52, 1.1, 1.1, 1); ell(31, 52, 1.1, 1.1, 1);
    });
    part(() => { rect(20, 30, 7, 19, cyl(20, 7, 0.15, 1)); });
    part(() => { rect(24, 24, 14, 4, (x, y) => (y < 25.2 ? 1 : y > 26.8 ? 0.1 : 0.55)); });
    part(() => {
      const a0 = ph * 2;
      area(11.5, 15.5, 34.5, 38.5, (x, y) => {
        const dx = x - 23, dy = y - 27, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - a0;
        if (d > (Math.cos(a * 8) > 0 ? 11.2 : 8.8)) return null;
        if (d < 2.4) return 0;
        if (d > 4 && d < 6.8 && Math.cos(a * 4) > 0.25) return 0;
        if (d > 7.4 && d < 8.1) return 0.15;
        return clamp(0.66 - (dx + dy) * 0.032, 0.3, 0.98);
      });
    });
    const hx = 23 + Math.cos(ph * 2) * 10, hy = 27 + Math.sin(ph * 2) * 10;
    part(() => { seg(23, 27, hx, hy, 1.7, 1.7, 0.92); ball(23, 27, 2.5, 2.5, 0.2, 1); });
    part(() => {
      seg(hx - 6, hy, hx - 1, hy, 2.7, 2.7, (x, y) => (y < hy - 0.8 ? 0.9 : 0.42));
      stroke(hx - 4.6, hy - 2, hx - 4.6, hy + 2, 0.1); stroke(hx - 2.6, hy - 2, hx - 2.6, hy + 2, 0.1);
      ball(hx, hy, 1.7, 1.7, 0.3, 1);
    });
    const off = (f * 2) % 12;
    part(() => {
      area(AX - 14, AY - 14, AX + 14, AY + 14, (x, y) => {
        const nx = (x - AX) / 14, ny = (y - AY) / 13.6, d = nx * nx + ny * ny;
        if (d > 1) return null;
        const lon = Math.asin(clamp(ny, -1, 1)) * 9;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const edge = AX - 1 + Math.sin((y + off) * TAU / 12) * 2;
        if (x < edge) return x > edge - 0.9 ? 0 : clamp(0.1 + v * 0.45, 0.06, 0.65);
        if (x < edge + 0.9) return 1;
        const s = (((x + lon - off) % 12) + 12) % 12;
        if (s < 0.8) return 0.25;
        if (s < 1.7) return 1;
        return clamp(0.7 + v * 0.38, 0.62, 1);
      });
      seg(AX - 8, AY - 5, AX - 5.6, AY - 8, 1, 1, 1);
      ell(AX - 8.6, AY - 2, 0.7, 0.7, 1);
      path([[AX, AY - 13], [AX + 0.6, AY - 10.6]], 0, 2);
    });
    part(() => { seg(AX + 13, AY, AX + 17, AY, 1.3, 1.3, 0.7); });
    part(() => { seg(30, 52, 40, 47, 1.9, 1.9, 0.6); seg(40, 47, 46, 41, 1.7, 1.7, 0.85); ell(40, 47, 1, 1, 0); });
    part(() => { poly([[41, 39], [53, 36.6], [52, 41], [43, 43]], 0.72); stroke(42, 39, 52, 37.2, 1, 2); });
    const coil = (i) => {
      const k = i / 36, a = k * TAU * 2.6 - ph * 4;
      return [51 + Math.sin(a) * 6.4 * Math.min(1, k * 2.5) - k * 2, 39 + k * 17 + Math.cos(a) * 2.8 * Math.min(1, k * 3), Math.cos(a) > -0.15];
    };
    for (const front of [false, true]) {
      part(() => {
        for (let i = 1; i <= 36; i++) {
          const p = coil(i - 1), q = coil(i);
          if (q[2] !== front) continue;
          seg(p[0], p[1], q[0], q[1], front ? 1.4 : 0.9, front ? 1.4 : 0.9, front ? 0.34 : 0.08);
          if (front) stroke(p[0], p[1] - 0.5, q[0], q[1] - 0.5, 0.97);
        }
      }, 2);
    }
  }
  function fx(f) {
    if (f % 12 < 5) spark(49, 35, f % 12 < 2 ? 3 : 6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(-1);
    scene(f);
    flush();
    fx(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apple_peeler_mono;
}
]);
