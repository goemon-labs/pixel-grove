window.pixelBatch("5501-mono",[
function(){
const numbat_mono = (() => {
  // しま模様のフクロアリクイ　1bit 12fps 48コマ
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
    const sway = Math.round(2 * Math.sin(t * TAU / 48));
    const u = (t % 16) / 16;
    const lick = u < 0.7 ? Math.sin(u / 0.7 * Math.PI) : 0;
    const fur = (x, y, v) => (hash(x * 2.2, y * 1.1) % 7 === 0 ? v - 0.45 : null);
    // ふさふさの尾
    part(() => {
      const pts = [[19, 40], [12, 34], [10 + sway, 25], [13 + sway, 16], [20 + sway * 2, 11]];
      const rad = [4, 6, 7, 7, 4];
      for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], rad[i - 1], rad[i], 0.2, 0.75);
      tint(fur);
      for (let i = 0; i < 9; i++) {
        const x = 5 + (i % 3) * 3 + sway, y = 14 + i * 3;
        line(x + 4, y, x, y - 2, B);
        line(x + 5, y + 1, x + 2, y - 0.5, W, 1);
      }
    });
    // 丸太
    part(() => {
      shape(6, 51, 58, 62, (x, y) => {
        const k = (y - 51) / 11;
        const grain = Math.sin(y * 2.2 + Math.sin(x * 0.45) * 1.4) > 0.75 ? -0.4 : 0;
        return 0.72 - k * 0.6 + grain;
      });
      for (let x = 9; x < 52; x += 7) { line(x, 54, x + 3, 54, B); line(x + 3, 58, x + 6, 58, B); }
    });
    part(() => {
      ell(58, 56.5, 4.5, 6, 0.95);
      tint((x, y) => {
        const d = Math.hypot((x - 58) / 4.5, (y - 56.5) / 6);
        return (d > 0.45 && d < 0.64) || d < 0.18 ? B : null;
      });
    });
    part(() => { seg(22, 44, 20, 50, 3, 2.2, 0.2); seg(38, 44, 41, 50, 3, 2.2, 0.2); });
    // 胴と白い横しま
    part(() => {
      ell(29, 40, 15, 9.5, 0.15, 0.62);
      tint((x, y, v) => {
        const s = x + (y - 40) * (y - 40) / 30;
        const k = ((s % 6) + 6) % 6;
        if (x < 34 && y < 46) {
          if (k >= 0.6 && k < 2.6) return W;
          if (k < 0.6 || (k >= 2.6 && k < 3.3)) return B;
        }
        return y > 46 ? 0.85 : fur(x, y, v);
      });
    });
    part(() => {
      seg(27, 45, 26, 51, 3.2, 2.4, 0.3, 0.75); seg(42, 43, 46, 50, 3.2, 2.4, 0.3, 0.75);
      for (const x of [25, 27, 29]) line(x, 52, x, 52.6, W);
      for (const x of [45, 47, 49]) line(x, 51, x, 51.6, W);
    });
    // 頭
    part(() => {
      poly([[38, 29], [37, 19], [43, 27]], 0.4);
      poly([[45, 27], [51, 18], [50, 29]], 0.62);
      line(39, 23, 40, 27, W); line(49, 22, 48, 26, W);
      ell(44, 34, 9, 8, 0.3, 0.8);
      poly([[46, 29], [52, 32], [60, 38], [59, 41], [50, 42], [44, 40]], 0.62);
      poly([[44, 38], [59, 40], [52, 43], [44, 42]], W);
      line(38, 32, 56, 38, B, 4);
      line(40, 30, 50, 33, W, 2); line(39, 35.5, 50, 39, W, 2);
      ell(48, 33.5, 2.4, 2.4, B);
      glint(47.3, 32.8, W, 2);
      ell(59.5, 39, 1.8, 1.6, B);
    });
    // 長い舌
    if (lick > 0.05) {
      const x = 57 + 3 * lick, y = 41 + 9 * lick;
      part(() => seg(57, 41, x, y, 1.1, 1.3, 0.75));
    }
    // アリ
    for (const [ax, ay, i] of [[10, 53, 0], [17, 57, 1], [34, 56, 2], [46, 55, 3], [51, 59, 4]]) {
      const x = ax + (((t >> 2) + i) % 4 < 2 ? 0 : 1), y = ay, f = ((t >> 1) + i) % 2;
      part(() => {
        ell(x, y, 1.3, 1.1, B); ell(x + 2, y, 0.9, 0.8, B); ell(x + 3.6, y - 0.2, 1.1, 1, B);
        line(x + f, y + 1, x + f, y + 2, B, 1); line(x + 3 - f, y + 1, x + 3 - f, y + 2, B, 1);
      }, false);
      glint(x - 1.6, y - 1.6, W, 1); glint(x, y - 0.7, W, 1);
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
return numbat_mono;
},
function(){
const hyperbaric_chamber_mono = (() => {
  // 高気圧酸素カプセル　1bit 12fps 48コマ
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
    const p = (1 - Math.cos(t * TAU / 48)) / 2;
    part(() => {
      rect(13, 48, 6, 11, 0.45); rect(49, 48, 6, 11, 0.45);
      rect(13, 48, 2, 11, 0.85); rect(49, 48, 2, 11, 0.85);
      rect(9, 57, 14, 4, 0.2); rect(45, 57, 14, 4, 0.2);
      rect(19, 51, 30, 3, 0.45);
    });
    // 筒型カプセル
    part(() => {
      shape(5, 20, 62, 50, (x, y) => {
        const ex = x < 17 ? (17 - x) / 12 : x > 50 ? (x - 50) / 12 : 0;
        const v = (y - 35) / 15;
        if (ex * ex + v * v > 1) return null;
        if (v > -0.72 && v < -0.56) return W;
        return 0.78 - v * 0.42 - (x > 50 ? ex * 0.4 : ex * 0.05) - (v > 0.7 ? 0.15 : 0);
      });
    });
    for (const x of [13, 52]) {
      line(x, 22, x, 48, B); line(x + 1.2, 22, x + 1.2, 48, W);
      for (let y = 25; y < 47; y += 5) line(x + 3, y, x + 3, y, B);
    }
    part(() => { ell(33, 35, 17, 11, 0.55, W); });
    // 青い丸窓（明るさが増減）
    part(() => {
      ell(33, 35, 15, 9, 0.22 + 0.34 * p);
      tint((x, y, v) => {
        const d = Math.hypot((x - 33) / 12, (y - 33) / 5.5);
        return d < 1 ? v + 0.22 : null;
      });
      rect(21, 40, 25, 2, 0.15);
    });
    // 横たわる人影
    part(() => {
      ell(24, 37.5, 4.2, 3.2, W);
      ell(24, 35, 3.8, 3.8, 0.9);
      poly([[20.5, 33], [24, 30], [28.5, 32], [25, 33], [22, 36]], B);
      line(24.3, 35, 25.8, 35, B, 1);
      poly([[28, 35], [35, 33.5], [43, 36.5], [46.5, 36.5], [46.5, 40.5], [28, 40.5]], (x, y) => (y < 36 ? W : y < 39 ? 0.55 : 0.3));
      line(31, 37, 38, 36.5, B, 1);
    });
    for (let i = 0; i < 6; i++) glint(22 + i, 31 - (i >> 1), W, 1);
    for (let i = 0; i < 3; i++) glint(29 + i, 28, W, 2);
    // 圧力計
    part(() => {
      rect(44, 17, 4, 6, 0.6);
      ell(46, 13, 8, 8, 0.3, W);
    });
    part(() => { ell(46, 13, 5.8, 5.8, W); });
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.8 + k * 0.233);
      line(46 + Math.cos(a) * 4, 13 + Math.sin(a) * 4, 46 + Math.cos(a) * 5, 13 + Math.sin(a) * 5, B, k > 4 ? 2 : 1);
    }
    const a = Math.PI * (0.85 + 1.2 * p);
    line(46, 13, 46 + Math.cos(a) * 4.4, 13 + Math.sin(a) * 4.4, B, 2);
    ell(46, 13, 1.2, 1.2, B);
    // 給気管とランプ
    part(() => {
      seg(16, 21, 16, 14, 1.6, 1.6, 0.25, 0.8);
      seg(16, 14, 28, 14, 1.6, 1.6, 0.25, 0.8);
      seg(28, 14, 28, 20, 1.6, 1.6, 0.25, 0.8);
    });
    part(() => { ell(22, 14, 3.4, 3.4, t % 12 < 6 ? 0.75 : 0.15, t % 12 < 6 ? W : 0.6); });
    if (t % 12 < 6) { glint(22, 9, W); glint(18.5, 10.5, W); glint(25.5, 10.5, W); }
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
return hyperbaric_chamber_mono;
},
function(){
const foucault_pendulum_mono = (() => {
  // フーコーの大振り子　1bit 12fps 48コマ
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
    const a = t / 48 * Math.PI;
    const u = Math.cos(t * TAU / 12);
    const bx = 34 + Math.cos(a) * 17 * u, by = 46 + Math.sin(a) * 6 * u - u * u * 3;
    // 円形の台
    part(() => {
      ell(34, 55, 29, 8.5, 0.3);
      rect(5, 51, 59, 4, 0.3);
      tint((x, y) => (((x % 8) + 8) % 8 < 0.8 ? B : x < 20 ? 0.5 : x > 48 ? 0.15 : null));
    });
    part(() => {
      ell(34, 50, 29, 10, 0.9);
    });
    part(() => { ell(34, 50, 26, 8.5, 0.5); });
    part(() => {
      ell(34, 50, 23, 7, 0.88);
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8;
        line(34, 50, 34 + Math.cos(q) * 18, 50 + Math.sin(q) * 5.5, B, 1);
      }
      ell(34, 50, 4, 1.8, 0.4);
    });
    const peg = (k) => {
      const q = k * TAU / 14 + 0.11;
      const x = 34 + Math.cos(q) * 24, y = 50 + Math.sin(q) * 7.5;
      const since = ((a - q) % Math.PI + Math.PI * 2) % Math.PI;
      part(() => {
        if (since < 1.5) {
          const d = Math.cos(q) < 0 ? -1 : 1;
          seg(x, y, x + d * 4, y + 1, 1, 1, W);
          ell(x + d * 4, y + 1, 1.3, 1.2, B);
        } else {
          rect(x - 1, y - 4, 2, 5, W);
          rect(x - 1, y - 5.5, 2, 2, B);
        }
      });
    };
    // 支柱
    part(() => {
      rect(15, 6, 3.4, 40, (x, y) => (x < 16 ? 0.85 : 0.3));
      rect(50, 6, 3.4, 40, (x, y) => (x < 51 ? 0.85 : 0.3));
    });
    part(() => {
      rect(13, 4, 42, 4.4, (x, y) => (y < 5 ? W : Math.sin(x * 1.3 + y * 3) > 0.6 ? 0.1 : 0.45));
    });
    part(() => { ell(34, 7.5, 4, 3, 0.3, W); });
    for (let k = 0; k < 14; k++) if (Math.sin(k * TAU / 14 + 0.11) < 0) peg(k);
    for (let k = 3; k >= 1; k--) {
      const uu = Math.cos((t - k) * TAU / 12);
      glint(34 + Math.cos(a) * 17 * uu, 46 + Math.sin(a) * 6 * uu - uu * uu * 3 + 5, W, k === 1 ? 3 : 2);
    }
    part(() => line(34, 9, bx, by - 5, W, 2));
    for (let k = 0; k < 14; k++) if (Math.sin(k * TAU / 14 + 0.11) >= 0) peg(k);
    // 金の球
    part(() => {
      ell(bx, by, 6, 6, 0.1, W);
      rect(bx - 1, by - 7.5, 3, 2, 0.6);
      poly([[bx - 2.2, by + 4.5], [bx + 2.2, by + 4.5], [bx, by + 9.5]], 0.55);
    });
    glint(bx - 2, by - 2.5, W, 3);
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
return foucault_pendulum_mono;
},
function(){
const flamenco_dress_mono = (() => {
  // フラメンコの水玉ドレス　1bit 12fps 48コマ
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
    const w = t * TAU / 24;
    const sw = Math.sin(t * TAU / 48);
    // 白い水玉（赤地は濃い網点）
    const dots = () => tint((x, y) => {
      const row = Math.floor(y / 5), xx = x + (((row % 2) + 2) % 2) * 3.5;
      const dx = ((xx % 7) + 7) % 7 - 3, dy = ((y % 5) + 5) % 5 - 2.5;
      const d = dx * dx + dy * dy;
      return d < 1.7 ? W : d < 3 ? B : null;
    });
    // ひだ飾り
    const tier = (top, bot, tw, bw, ph) => part(() => {
      const off = sw * (bot - 36) * 0.14;
      const hemAt = (x, cx) => bot + 2.4 * Math.sin((x - cx) * 0.55 - w + ph);
      shape(34 - bw - 6, top - 3, 34 + bw + 6, bot + 4, (x, y) => {
        const k = Math.min(1, (y - top) / (bot - top));
        const cx = 34 + off * k;
        const half = tw + (bw - tw) * Math.max(0, k);
        const hem = hemAt(x, cx);
        if (y < top || y > hem || Math.abs(x - cx) > half) return null;
        const fold = Math.sin((x - cx) / half * 9 + ph - w * 0.5);
        if (y >= hem - 1.8) return fold > -0.3 ? W : 0.6;
        if (y >= hem - 2.8) return B;
        return 0.3 + fold * 0.3 - (x - cx) / half * 0.14 - (y < top + 2 ? 0.25 : 0);
      });
      tint((x, y, v) => {
        const k = Math.min(1, (y - top) / (bot - top)), cx = 34 + off * k;
        if (y >= hemAt(x, cx) - 3) return null;
        const row = Math.floor(y / 5), xx = x - cx + (((row % 2) + 2) % 2) * 3.5;
        const dx = ((xx % 7) + 7) % 7 - 3, dy = ((y % 5) + 5) % 5 - 2.5;
        return dx * dx + dy * dy < 1.6 ? W : null;
      });
    });
    tier(47, 58, 14, 27, 0);
    tier(41, 49, 11, 21, 2.1);
    tier(36, 42, 9, 15, 4.2);
    // 身頃
    part(() => {
      const prof = [[13, 9], [18, 10], [23, 6], [26, 5.5], [32, 10], [38, 9]];
      const left = [], right = [];
      for (const [y, hw] of prof) {
        const o = y > 26 ? sw * (y - 26) * 0.08 : 0;
        left.push([34 - hw + o, y]); right.unshift([34 + hw + o, y]);
      }
      poly(left.concat(right), (x, y) => 0.45 - (x - 30) / 24 - (y > 23 && y < 27 ? 0.2 : 0));
      dots();
    });
    part(() => { rect(29, 24, 11, 2.4, B); line(30, 24.4, 33, 24.4, W, 1); });
    // 袖のひだ
    for (const s of [-1, 1]) {
      part(() => {
        const cx = 34 + s * 12, dy = Math.sin(w + s);
        ell(cx, 16 + dy, 5.5, 4.5, 0.1, 0.65);
        ell(cx + s, 19.5 + dy, 5.4, 2.7, W);
        for (let i = -3; i <= 3; i += 2) line(cx + s + i, 19 + dy, cx + s + i, 22 + dy, B, 1);
      });
    }
    part(() => {
      for (let x = 24; x <= 44; x++) {
        const y = 12 + 3 * (1 - Math.pow((x - 34) / 10, 2));
        rect(x, y, 1, 4, x % 4 < 2 ? W : 0.6);
      }
    });
    part(() => { seg(29, 7, 27, 12, 1, 1, 0.8); seg(39, 7, 41, 12, 1, 1, 0.8); });
    // 花飾り
    part(() => { ell(45.5, 17.5, 2.4, 1.7, 0.45); });
    part(() => {
      ell(42, 14, 4, 4, 0.55, W);
      tint((x, y) => {
        const d = Math.hypot(x - 42, y - 14), q = Math.atan2(y - 14, x - 42);
        return Math.abs(d - 2 - Math.sin(q * 3) * 0.4) < 0.45 ? B : null;
      });
    });
    sparkle(12, 30, t % 24 < 12 ? 3 : 1);
    sparkle(56, 10, t % 24 < 12 ? 1 : 3);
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
return flamenco_dress_mono;
},
function(){
const diaphragm_muscle_mono = (() => {
  // 呼吸を支える横隔膜　1bit 12fps 48コマ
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
    const br = (1 - Math.cos(t * TAU / 48)) / 2;
    const drop = br * 7;
    // 肋骨
    for (let i = 0; i < 4; i++) {
      const y = 22 + i * 8, e = br * 2;
      part(() => {
        seg(11 - e, y + 5, 14 - e, y, 1.5, 1.5, W); seg(14 - e, y, 20, y - 3, 1.5, 1.3, W);
        seg(57 + e, y + 5, 54 + e, y, 1.5, 1.5, W); seg(54 + e, y, 48, y - 3, 1.5, 1.3, W);
      });
    }
    // 気管
    part(() => {
      rect(31, 11, 7, 17, (x) => (x < 33 ? W : x < 36 ? 0.75 : 0.45));
      for (let y = 13; y < 27; y += 3) line(31, y, 37, y, B, 1);
      seg(33, 27, 28, 31, 2, 1.6, 0.75); seg(35, 27, 40, 31, 2, 1.6, 0.75);
    });
    // 肺
    for (const s of [-1, 1]) {
      part(() => {
        const sx = (x) => 34 + s * x;
        const h = 41 + drop * 0.85, wd = br * 2.5;
        poly([[sx(4), 21], [sx(9), 18], [sx(14), 21], [sx(19 + wd), 30], [sx(20 + wd), h], [sx(14), h - 4], [sx(8), h - 5], [sx(3), h - 2], [sx(3), 30]],
          (x, y) => {
            const nx = (x - sx(11)) / (10 + wd), ny = (y - (20 + h) / 2) / ((h - 16) / 2);
            return 0.86 - nx * 0.22 - ny * 0.2 - (nx * nx + ny * ny) * 0.14;
          });
        path([[sx(5), 30], [sx(9), 32], [sx(12), 30 + drop * 0.3]], B, 1);
        path([[sx(9), 32], [sx(11), 36 + drop * 0.5], [sx(15), 37 + drop * 0.6]], B, 1);
        path([[sx(9), 32], [sx(6), 36 + drop * 0.5]], B, 1);
      });
    }
    // 横隔膜（筋の放射線）
    part(() => {
      const apex = 40 + drop, base = 56 + br;
      shape(8, apex - 2, 60, base + 6, (x, y) => {
        const n = (x - 34) / (25 + br);
        if (Math.abs(n) > 1) return null;
        const top = apex + (base - apex) * n * n;
        const th = 8 - Math.abs(n) * 2.5;
        if (y < top || y > top + th) return null;
        const k = (y - top) / th;
        if (k < 0.3) return k < 0.18 ? W : 0.75;
        if (Math.sin(Math.atan2(y - base - 6, x - 34) * 30) > 0.5) return B;
        return 0.62 - k * 0.4 - Math.max(0, n) * 0.15;
      });
    });
    // 吐く息の輪
    if (t >= 24) {
      const q = (t - 24) / 24;
      for (let i = 0; i < 2; i++) {
        const k = q * 1.6 - i * 0.5;
        if (k < 0 || k > 1) continue;
        const y = 9 - k * 5, rx = 2.5 + k * 6, ry = 1 + k * 1.5;
        for (let j = 0; j < 36; j++) {
          const a = j * TAU / 36;
          glint(34 + Math.cos(a) * rx, y + Math.sin(a) * ry, W, 2);
        }
      }
    } else {
      const k = t / 24;
      for (const s of [-1, 1]) sparkle(34 + s * (13 - k * 9), 5 + k * 4, 2);
    }
    // 上下の矢印
    const dir = t < 24 ? 1 : -1;
    for (const x of [8, 60]) {
      const y = 60 + (t % 8 < 4 ? 0 : dir);
      part(() => {
        poly([[x - 3.5, y - dir], [x + 3.5, y - dir], [x, y + dir * 2.5]], W);
        rect(x - 1, dir > 0 ? y - 5 : y + 1, 2.4, 4, W);
      });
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
return diaphragm_muscle_mono;
},
function(){
const yut_sticks_mono = (() => {
  // 棒投げ遊びのユンノリ　1bit 12fps 48コマ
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
    const P = (u, v) => [34 + (u - 0.5) * (44 + v * 12), 38 + v * 20];
    // 盤
    part(() => {
      poly([[11, 37], [57, 37], [63, 59], [5, 59]], 0.62);
      rect(5, 59, 59, 4, (x, y) => (Math.sin(x * 1.1 + y * 2) > 0.5 ? 0.1 : 0.3));
    });
    part(() => { poly([[13, 39], [55, 39], [59, 57], [9, 57]], 0.92); });
    const dot = (u, v, big) => {
      const [x, y] = P(u, v);
      part(() => ell(x, y, big ? 2.6 : 1.6, big ? 1.9 : 1.1, big ? B : 0.25));
      if (big) glint(x - 0.8, y - 0.5, W, 2);
    };
    for (let i = 0; i <= 5; i++) {
      const k = 0.08 + i * 0.168;
      dot(k, 0.1, i % 5 === 0); dot(k, 0.92, i % 5 === 0);
      if (i > 0 && i < 5) { dot(0.08, 0.1 + i * 0.164, false); dot(0.92, 0.1 + i * 0.164, false); }
    }
    for (const i of [1, 2, 3, 4]) { dot(0.08 + i * 0.168, 0.1 + i * 0.164, false); dot(0.92 - i * 0.168, 0.1 + i * 0.164, false); }
    dot(0.5, 0.51, true);
    // 駒
    const hop = t >= 30 && t < 42 ? (t - 30) / 12 : t >= 42 ? 1 : 0;
    const k = t < 6 ? 1 - t / 6 : hop;
    const [ax, ay] = P(0.248, 0.92), [bx, by] = P(0.752, 0.92);
    const qx = ax + (bx - ax) * k, qy = ay + (by - ay) * k - Math.sin(k * Math.PI) * 11;
    part(() => { ell(qx, qy - 1, 4.5, 2.5, 0.1, 0.6); });
    part(() => {
      poly([[qx - 3, qy - 2], [qx - 1, qy - 5], [qx + 1, qy - 5], [qx + 3, qy - 2]], 0.3);
      ell(qx, qy - 6.5, 3.2, 3.2, 0.15, W);
    });
    glint(qx - 1, qy - 7.5, W, 2);
    // 宙を舞う四本の棒
    const u = t < 30 ? t / 30 : 1;
    const land = [[18, 32, 1.35, 1], [30, 27, -1.15, 0], [42, 33, 0.95, 1], [51, 25, -1.45, 1]];
    land.forEach(([lx, ly, la, face], i) => {
      const h = 4 * u * (1 - u);
      const x = lx + Math.sin(u * Math.PI) * (i - 1.5) * 2;
      const y = ly - h * (17 - (i % 2) * 4);
      const a = la + (u < 1 ? u * TAU * (i % 2 ? -1 : 1) * (1 + (i > 1)) : 0);
      const flat = u < 1 && u > 0 ? (Math.floor(u * 10 + i) % 2 === 0) : face === 1;
      const dx = Math.cos(a) * 9, dy = Math.sin(a) * 9;
      part(() => {
        if (flat) {
          seg(x - dx, y - dy, x + dx, y + dy, 3, 3, 0.72, W);
          for (const s of [-0.5, 0, 0.5]) {
            const cx = x + dx * s, cy = y + dy * s;
            line(cx - 1, cy - 1, cx + 1, cy + 1, B); line(cx - 1, cy + 1, cx + 1, cy - 1, B);
          }
        } else {
          seg(x - dx, y - dy, x + dx, y + dy, 3, 3, 0.05, 0.5);
          line(x - dx * 0.6 - 1, y - dy * 0.6 - 1, x + dx * 0.6 - 1, y + dy * 0.6 - 1, W, 2);
        }
      });
    });
    if (t >= 30 && t < 36) {
      sparkle(10, 38, t < 33 ? 4 : 2);
      sparkle(60, 34, t < 33 ? 4 : 2);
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
return yut_sticks_mono;
},
function(){
const booth_seat_mono = (() => {
  // 喫茶店のボックス席　1bit 12fps 48コマ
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
    const sink = Math.round(1.6 * (1 - Math.cos(t * TAU / 24)));
    const lit = t % 48 >= 4;
    for (const s of [-1, 1]) {
      const X = (x) => (s < 0 ? x : 67 - x);
      const R = (x, y, w, h, c) => rect(s < 0 ? x : 68 - x - w, y, w, h, c);
      // 革の背もたれ
      part(() => {
        seg(X(10), 17, X(10), 48, 6, 6, 0.06, 0.6);
        for (let y = 24; y <= 40; y += 8) {
          line(X(6), y, X(10), y + 1.5, B); line(X(10), y + 1.5, X(14), y, B);
          ell(X(10), y + 1, 1.2, 1.2, W);
        }
        line(X(6.5), 17, X(6.5), 45, W);
      });
      part(() => {
        R(3, 47, 22, 14, (x, y) => (Math.sin(y * 2.4 + Math.sin(x * 0.5)) > 0.7 ? 0.2 : 0.55));
        R(3, 47, 22, 2, 0.85); R(6, 52, 16, 6, 0.3); R(3, 59, 22, 2, 0.12);
        line(X(7), 53, X(20), 53, B, 1); line(X(7), 57, X(20), 57, W, 1);
      });
      // 座面
      part(() => {
        for (let x = 11; x <= 24; x += 0.5) {
          const dip = s < 0 ? sink * 0.6 * Math.sin((x - 11) / 13 * Math.PI) : 0;
          const y0 = 40 + dip;
          rect(X(x), y0, 1, 48 - y0, (u, y) => (y < y0 + 1.5 ? W : y < y0 + 4 ? 0.55 : y < 46 ? 0.3 : 0.12));
        }
      });
    }
    // 小卓
    part(() => {
      rect(32, 40, 4.4, 19, (x) => (x < 33.5 ? 0.85 : 0.3));
      ell(34, 59, 7, 2.5, 0.2, 0.8);
    });
    part(() => { rect(25, 39, 18, 3.4, (x, y) => (y < 40 ? W : 0.45)); });
    // ランプ
    part(() => {
      rect(33, 27, 2.4, 10, 0.55);
      ell(34, 37.5, 4, 1.8, 0.4, W);
    });
    part(() => {
      poly([[30, 19], [38, 19], [42, 29], [26, 29]], (x, y) => (lit ? 1.15 : 0.55) - (x - 28) / 40 + (y - 19) / 60);
      line(26.5, 28, 41.5, 28, B, 1);
    });
    part(() => { rect(33, 16.5, 2.4, 3, 0.4); });
    // カップと湯気
    part(() => { rect(27, 35.5, 4.4, 3.5, W); ell(31.5, 37, 1.3, 1.3, 0.8); rect(27.5, 35.5, 3.5, 1, B); });
    for (let k = 0; k < 4; k++) glint(29 + Math.sin((k + t / 4) * 1.5708), 33 - k * 1.3, W, 2);
    if (lit) {
      for (let y = 31; y < 38; y += 2) { glint(26 - (y - 31) / 2, y, W, 2); glint(42 + (y - 31) / 2, y, W, 2); }
      sparkle(34, 11, t % 16 < 8 ? 4 : 2);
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
return booth_seat_mono;
},
function(){
const egg_cream_soda_mono = (() => {
  // 泡立つエッグクリーム　1bit 12fps 48コマ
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
    const a = t * TAU / 24;
    const rise = (1 - Math.cos(t * TAU / 48)) / 2;
    const sx = Math.sin(a) * 4;
    // 筋入りグラス
    part(() => { ell(34, 61, 13, 2.8, 0.3, W); });
    part(() => {
      poly([[19, 18], [49, 18], [45, 59], [23, 59]], (x, y) => {
        const hw = 15 - (y - 18) * 0.098, u = (x - 34) / hw;
        const rib = ((x - 34 + 40) % 5 < 0.9) ? 0.32 : 0;
        if (Math.abs(u) > 0.88) return u < 0 ? W : 0.6;
        if (y < 25) return 0.92 - u * 0.2;
        const mix = 34 + 2 * Math.sin(x * 0.35 - a);
        if (y < mix) return 0.68 - u * 0.3 + rib;
        return 0.2 - u * 0.2 + rib - (y - 33) / 160;
      });
    });
    for (let y = 26; y < 54; y += 0.5) glint(23 + (y - 18) / 11, y, (y % 13 < 9) ? W : 0, 2);
    for (let i = 0; i < 7; i++) {
      const y = 55 - ((t * 0.5 + i * 7) % 24);
      glint(29 + (i * 11) % 14 + Math.sin(a + i), y, W, i % 2 ? 2 : 3);
    }
    // 長いさじ
    part(() => {
      seg(34 - sx * 0.6, 48, 47 + sx, 5, 1.3, 1.5, 0.5, W);
      ell(47 + sx, 5.5, 2.7, 2.7, 0.35, W);
    });
    part(() => { ell(34 - sx * 0.6, 49, 3, 4, 0.35, W); });
    // 白い厚泡
    part(() => {
      const h = rise * 4;
      rect(19, 18, 31, 6, 0.93);
      ell(25, 18 - h * 0.4, 7, 5.5, 0.6, W);
      ell(43, 18 - h * 0.5, 7, 5.5, 0.6, W);
      ell(34, 15 - h, 9, 7, 0.6, W);
      ell(29 + sx * 0.5, 20 - h * 0.3, 5, 3.5, 0.7, W);
      ell(40 - sx * 0.5, 21, 5, 3, 0.7, W);
      for (let x = 20; x <= 48; x += 0.5) rect(x, 22, 1, 2.5 + Math.abs(Math.sin(x * 0.7)) * 2.2, x < 40 ? 0.95 : 0.75);
    });
    part(() => { line(43 + sx * 0.75, 17, 47 + sx, 5, W, 3); });
    for (const [bx, by] of [[27, 17], [37, 12], [41, 19], [32, 21]]) {
      const y = by - rise * 2;
      line(bx - 1, y, bx, y + 1, B, 1); line(bx, y + 1, bx + 1, y, B, 1);
    }
    if (t % 24 < 12) sparkle(13, 14, t % 24 < 6 ? 4 : 2);
    else sparkle(56, 36, t % 24 < 18 ? 4 : 2);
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
return egg_cream_soda_mono;
},
function(){
const jumping_jack_puppet_mono = (() => {
  // 紐引き手足人形　1bit 12fps 48コマ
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
    const u = (t % 24) / 24;
    const o = u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : u < 0.85 ? 1 - (u - 0.55) / 0.3 : 0;
    const e = o * o * (3 - 2 * o);
    part(() => { line(34, 2, 34, 8, W); line(34, 42, 34, 55 + e * 5, W); });
    part(() => ell(34, 57 + e * 5, 2.2, 2.2, 0.2, W));
    const DK = [0.08, 0.45], LT = [0.6, 1];
    const limb = (sx, sy, ang, l1, l2, r, c1, c2, tip) => {
      const mx = sx + Math.cos(ang) * l1, my = sy + Math.sin(ang) * l1;
      const ex = mx + Math.cos(ang) * l2, ey = my + Math.sin(ang) * l2;
      part(() => seg(sx, sy, mx, my, r, r, c1[0], c1[1]));
      part(() => seg(mx, my, ex, ey, r, r - 0.3, c2[0], c2[1]));
      part(() => ell(ex, ey, r + 0.8, r + 0.8, tip[0], tip[1]));
      part(() => { ell(sx, sy, 1.6, 1.6, W); ell(mx, my, 1, 1, B); });
    };
    for (const s of [-1, 1]) {
      const la = Math.PI / 2 - s * (0.08 + 0.82 * e);
      limb(34 + s * 4, 40, la, 8, 8, 2.8, s < 0 ? DK : LT, s < 0 ? LT : DK, [0.05, 0.4]);
    }
    // 左右で色分けした胴
    part(() => {
      poly([[27, 24], [41, 24], [43, 42], [25, 42]], (x, y) => (x < 34 ? 0.22 : 0.75) - (x - 30) / 60 - (y - 24) / 90);
      for (let y = 29; y <= 37; y += 4) ell(34, y + 0.5, 1.6, 1.6, W);
      rect(25, 40, 19, 2.4, B); rect(32, 39.5, 4, 3.4, W);
    });
    for (const s of [-1, 1]) {
      const aa = Math.PI / 2 - s * (0.3 + 1.75 * e);
      limb(34 + s * 8, 27, aa, 8, 7, 2.5, s < 0 ? LT : DK, s < 0 ? DK : LT, [0.7, 1]);
    }
    // 襟
    part(() => {
      for (let i = -2; i <= 2; i++) part(() => poly([[34 + i * 4 - 3, 22], [34 + i * 4 + 3, 22], [34 + i * 4, 28]], i % 2 ? 0.5 : W));
    });
    // 顔
    part(() => {
      ell(34, 17, 8.5, 7.5, 0.82, W);
      for (const x of [31, 37]) { line(x, 15.8, x, 17, B, 3); path([[x - 1.2, 15], [x, 13.8], [x + 1.2, 15]], B, 1); }
      ell(34, 18.8, 1.7, 1.7, B);
      ell(28.5, 20, 1.8, 1.2, 0.45); ell(39.5, 20, 1.8, 1.2, 0.45);
      path([[30.5, 21], [33, 23], [35, 23], [37.5, 21]], B, 2);
    });
    glint(33.5, 18.3, W, 2);
    // 鈴つき帽子
    const bob = e * 2 * Math.sin(t * TAU / 8);
    for (const s of [-1, 1]) {
      part(() => {
        const c = s < 0 ? DK : LT;
        seg(34 + s * 4, 10, 34 + s * 11, 7, 4, 2.5, c[0], c[1]);
        seg(34 + s * 11, 7, 34 + s * 14, 13 + bob, 2.5, 1.2, c[0], c[1]);
      });
      part(() => { ell(34 + s * 14, 15.5 + bob, 2.8, 2.8, 0.45, W); line(34 + s * 14 - 1.5, 16 + bob, 34 + s * 14 + 1.5, 16 + bob, B); });
    }
    part(() => { ell(34, 9.5, 7, 4, 0.45, W); rect(27, 10.8, 15, 2.2, (x) => (((x % 3) + 3) % 3 < 1.2 ? B : W)); });
    if (e > 0.9) { sparkle(8, 48, 4); sparkle(60, 48, 4); }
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
return jumping_jack_puppet_mono;
},
function(){
const kabaddi_raid_mono = (() => {
  // カバディの攻め込み　1bit 12fps 48コマ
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
    const step = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const reach = step(0, 16) * (1 - step(24, 30));
    const jump = t >= 24 && t < 38 ? Math.sin((t - 24) / 14 * Math.PI) : 0;
    const back = step(24, 33) * (1 - step(38, 48));
    const grab = step(10, 26) * (1 - step(32, 46));
    // コート
    part(() => {
      poly([[11, 46], [57, 46], [64, 62], [4, 62]], (x, y) => 0.42 + (y - 46) / 60);
      rect(4, 62, 61, 1.4, 0.15);
    });
    poly([[33, 46], [36, 46], [38, 62], [34, 62]], W);
    line(33, 46, 34, 62, B, 1); line(36, 46, 38, 62, B, 1);
    const fighter = (X, y, f, shirt, skin, lean, hand, dark) => {
      const hx = X + f * (4 + lean * 3), hy = y - 25 + lean * 4;
      part(() => {
        seg(X - f, y - 11, X - f * 8, y - 6, 3, 2.6, skin - 0.2, skin);
        seg(X - f * 8, y - 6, X - f * 10, y - 1, 2.6, 2, skin - 0.2, skin);
        seg(X + f * 2, y - 17, X - f * 4, y - 14, 2.2, 1.8, skin - 0.2, skin);
      });
      part(() => {
        seg(X + f, y - 11, X + f * 7, y - 8, 3.2, 2.8, skin - 0.1, W);
        seg(X + f * 7, y - 8, X + f * 7, y - 1, 2.8, 2, skin - 0.1, W);
        line(X + f * 6, y, X + f * 10, y, skin, 3);
      });
      part(() => {
        seg(X, y - 11, X + f * (2 + lean * 2), y - 18 + lean * 2, 4.5, 5, shirt[0], shirt[1]);
        ell(X - f, y - 11, 5, 3.2, 0, 0.3);
        line(X + f * 1.5, y - 17, X + f * 1.5, y - 14, dark ? W : B); line(X + f * 1.5, y - 17, X + f * 3, y - 17, dark ? W : B);
      });
      part(() => {
        ell(hx, hy, 6, 6, skin - 0.05, W);
        ell(hx - f * 1.5, hy - 3, 6, 4, 0, 0.3);
        rect(hx - 4, hy - 3, 9, 1.6, dark ? 0.35 : W);
        line(hx + f * 3, hy - 0.2, hx + f * 3, hy + 1, B, 3);
        line(hx + f, hy - 1.4, hx + f * 4.5, hy - 1, B, 2);
        line(hx + f * 2.5, hy + 3.2, hx + f * 4.5, hy + 3, B, 1);
      });
      part(() => {
        const ex = X + f * (10 + hand * 3), ey = y - 17 + hand;
        seg(X + f * 2, y - 17, ex, ey, 2.4, 2, skin - 0.1, W);
        seg(ex, ey, ex + f * (3 + hand * 3), ey - 1, 2, 1.6, skin - 0.1, W);
        ell(ex + f * (4 + hand * 3), ey - 1, 2.2, 2.4, skin, W);
      });
    };
    const ry = 59 - jump * 8;
    fighter(18 - back * 3 + reach * 2, ry, 1, [0.62, W], 0.72, reach, reach, false);
    fighter(52 - grab * 2, 55, -1, [0.05, 0.42], 0.5, grab * 0.6, grab, true);
    if (jump > 0.2) for (let i = 0; i < 3; i++) part(() => line(21 + i * 2, ry - 2 - i * 5, 26 + i * 2, ry - 2 - i * 5, W));
    if (t >= 16 && t < 28) sparkle(34, 30, t % 4 < 2 ? 5 : 3);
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
return kabaddi_raid_mono;
}
]);
