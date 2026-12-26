window.pixelBatch("5511-mono",[
function(){
const dolma_mono = (() => {
  // ぶどう葉の包み煮ドルマ　1bit 12fps 48コマ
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
    part(() => { ell(34, 45, 29.5, 17, 0.6, W); });
    part(() => { ell(34, 43.5, 25.5, 13.2, 0.95); });
    tint((x, y) => {
      const d = Math.pow((x - 34) / 27.4, 2) + Math.pow((y - 44) / 15, 2);
      return d > 0.93 && d < 1.07 && (((x + y) % 3) + 3) % 3 < 1.9 ? B : null;
    });
    // 葉で巻いた俵形
    const roll = (cx, cy, n) => {
      part(() => {
        seg(cx + 3, cy - 5, cx - 2, cy + 3, 4.2, 4.2, 0.02, 0.42);
        line(cx + 1, cy - 7, cx - 4, cy + 1, W, 2);
        path([[cx + 6, cy - 4], [cx + 1, cy - 1], [cx + 1, cy + 4]], B, 1);
        line(cx + 2, cy - 2, cx - 1, cy - 4, W, 1); line(cx + 2, cy - 1, cx + 4, cy - 2, W, 1);
      });
      part(() => {
        ell(cx - 2, cy + 3, 3.6, 3, 0.2);
        ell(cx - 2, cy + 3, 2.5, 2.1, W);
        line(cx - 3, cy + 3, cx - 3, cy + 3.3, B, 1); line(cx - 1, cy + 2, cx - 1, cy + 2.3, B, 1); line(cx - 2, cy + 4, cx - 2, cy + 4.3, B, 1);
      });
      const k = (t + n * 7) % 24;
      if (k < 8) glint(cx + 3 - k * 0.5, cy - 6 + k * 0.8, W, 3);
    };
    roll(17, 37, 0); roll(29, 34, 1); roll(41, 34, 2); roll(53, 37, 3);
    roll(24, 45, 4); roll(37, 43, 5);
    // ソース小鉢
    part(() => { ell(49, 45, 10, 7, 0.08, 0.7); });
    part(() => {
      ell(49, 43, 8, 4.2, W);
      line(45, 43, 50, 41.8, 0.4, 2); line(51, 43.5, 52, 43, B); line(47, 44.5, 48, 44.3, B);
    });
    // レモン輪
    const lemon = (cx, cy) => part(() => {
      ell(cx, cy, 8, 5.5, 0.55, W);
      ell(cx, cy, 6.2, 4, W);
      ell(cx, cy, 5, 3.1, 0.42);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; line(cx, cy, cx + Math.cos(a) * 5, cy + Math.sin(a) * 3, W, 2); }
      for (let k = 0; k < 6; k++) { const a = (k + 0.5) * TAU / 6; line(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 1.5, cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 2.1, B, 1); }
      ell(cx, cy, 1, 0.8, W);
    });
    lemon(17, 50);
    lemon(29, 53);
    const dy = p * 5;
    part(() => ell(40, 46.5 + dy, 1.2, 1.8, W));
    sparkle(12, 27, t % 24 < 12 ? 4 : 0);
    sparkle(54, 25, t % 24 < 12 ? 0 : 4);
    for (let k = 0; k < 8; k++) {
      glint(20 + Math.sin(k * 0.9 + t * TAU / 24) * 1.5, 25 - k - (t % 4) / 2, W, 2);
      glint(40 + Math.sin(k * 0.9 + 2 + t * TAU / 24) * 1.5, 23 - k, W, 2);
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
return dolma_mono;
},
function(){
const soymilk_maker_mono = (() => {
  // 家庭用の豆乳メーカー　1bit 12fps 48コマ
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
    const a = t * TAU / 16;
    const milk = t < 28 ? t / 28 : t < 40 ? 1 : 1 - (t - 40) / 8;
    // 取っ手
    part(() => {
      seg(48, 27, 56, 29, 2.5, 2.5, 0.5, W); seg(56, 29, 56, 43, 2.5, 2.5, 0.5, W); seg(56, 43, 47, 47, 2.5, 2.5, 0.5, W);
    });
    // 台座
    part(() => {
      ell(34, 58, 17, 3.5, 0.55);
      rect(17, 50, 34, 9, (x) => 1.1 - Math.abs((x - 26) / 30));
      rect(17, 50, 34, 2, 0.35);
      rect(27, 53, 14, 5, B);
    });
    glint(30, 55, t % 8 < 4 ? W : 0, 3); glint(31.5, 55, t % 8 < 4 ? W : 0, 3);
    glint(36.5, 55, W, 2);
    // 透明な容器（大豆の渦と豆乳）
    part(() => {
      poly([[18, 25], [50, 25], [48, 50], [20, 50]], (x, y) => {
        const u = (x - 34) / 16;
        const swirl = 30 + Math.sin(x * 0.32 - a) * 1.5 + u * u * 3 - 2;
        if (y < swirl) return 0.9 - u * 0.2;
        const th = (hash(Math.floor(x * 2), Math.floor(y * 2)) % 16) / 16;
        const sp = Math.sin(Math.hypot(x - 34, (y - 40) * 1.5) * 0.75 - a * 2 + Math.atan2(y - 40, x - 34) * 2);
        if (th < milk) return 0.9 - u * 0.15 + sp * 0.18;
        return 0.36 - u * 0.2 + sp * 0.34;
      });
    });
    const count = Math.round(14 * (1 - milk));
    for (let i = 0; i < count; i++) {
      const q = a * 1.5 + i * 2.4, r = 3 + (i * 5) % 11;
      const x = 34 + Math.cos(q) * r, y = 40 + Math.sin(q) * r * 0.5 + (i % 3) - 1;
      part(() => ell(x, y, 2, 1.7, 0.55, W));
    }
    // 刃
    part(() => {
      rect(33, 25, 2.4, 20, 0.25);
      const w = Math.abs(Math.cos(t * TAU / 8)) * 6 + 2;
      seg(34 - w, 45, 34 + w, 45, 1.2, 1.2, 0.15);
    });
    for (let y = 28; y < 47; y += 0.5) if (y % 11 < 8) glint(22 + (y - 25) / 16, y, W, 2);
    for (let y = 31; y < 45; y += 5) line(45, y, 47, y, B);
    // ふた
    part(() => {
      ell(34, 18, 17, 5, 0.75, W);
      rect(17, 18, 34, 8, (x) => 1.1 - Math.abs((x - 26) / 30));
      rect(20, 21.5, 28, 1.6, B);
    });
    part(() => { ell(34, 15, 7, 3, 0.1, 0.55); });
    part(() => { ell(43, 17, 2.5, 1.6, 0.4); });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      const x = 34 + (i - 1) * 7 + Math.sin(k * TAU + i) * 3, y = 12 - k * 8;
      const r = 2.6 - k * 1.6;
      part(() => ell(x, y, r, r, 0.75, W));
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
return soymilk_maker_mono;
},
function(){
const pencil_cap_mono = (() => {
  // 金属の鉛筆キャップ　1bit 12fps 48コマ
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
    const ease = (k) => k * k * (3 - 2 * k);
    let off;
    if (t < 8) off = -19;
    else if (t < 16) off = -19 * (1 - ease((t - 8) / 8));
    else if (t < 36) off = 0;
    else off = -19 * ease((t - 36) / 12);
    off = Math.round(off);
    // 鉛筆の削り先と芯
    part(() => {
      poly([[26, 39], [33, 26], [35, 26], [42, 39]], (x, y) => 1.15 - (x - 27) / 26);
      poly([[31, 30], [33, 26], [35, 26], [37, 30]], (x) => (x < 34 ? 0.45 : 0.05));
    });
    // 六角の軸
    part(() => {
      rect(26, 39, 17, 22, (x) => (x < 31 ? 0.62 : x < 37 ? 0.38 : 0.14));
      for (let x = 26; x < 43; x++) {
        const s = (x - 26) % 6;
        rect(x, 39, 1, (s < 3 ? s : 5 - s) + 1, W);
      }
      line(31, 41, 31, 61, W, 1); line(37, 41, 37, 61, B, 2);
      rect(26, 56.5, 17, 2.6, (x) => (x < 37 ? W : 0.6));
      line(26, 56, 42, 56, B, 1); line(26, 59.4, 42, 59.4, B, 1);
    });
    part(() => { ell(34, 61, 8.5, 2, 0.15); ell(34, 61, 2.2, 1, 0.75); });
    // 銀のキャップ
    const flex = t >= 14 && t < 24 ? (t < 19 ? 1 : 0) : 0;
    const top = 22 + off, w = 11 + flex;
    const metal = (x) => {
      const u = (x - 34) / w;
      return u < -0.8 ? 0.55 : u < -0.45 ? W : u < 0.15 ? 0.78 : u < 0.55 ? 0.45 : u < 0.8 ? 0.2 : 0.65;
    };
    part(() => {
      ell(34, top + 5, w + 0.4, 5, 0.6, W);
      rect(34 - w, top + 5, w * 2 + 1, 20, metal);
    });
    part(() => { rect(34 - w - 1, top + 23, w * 2 + 3, 3.4, (x, y) => (y < top + 24 ? W : metal(x) - 0.1)); });
    for (const y of [9, 12]) { line(34 - w + 1, top + y, 34 + w - 1, top + y, B, 1); line(34 - w + 1, top + y + 1, 34 + w - 1, top + y + 1, W, 1); }
    const g2 = t >= 14 && t < 24 ? 2.2 : 1.2;
    rect(34, top + 16, g2, 10, B);
    line(33.3, top + 16, 33.3, top + 23, W, 1);
    // 走る光
    if (t >= 18 && t < 34) {
      const x = 24 + (t - 18) * 1.4;
      for (let y = 4; y < 22; y += 0.5) {
        const xx = x - (y - 4) * 0.35;
        if (xx >= 24 && xx <= 44) glint(xx, 23 + off + y, W, 3);
      }
    }
    if (t >= 15 && t < 22) {
      const d = (t - 15) >> 1;
      for (const s of [-1, 1]) {
        part(() => {
          line(34 + s * (16 + d), 47, 34 + s * (20 + d), 47, W, 3);
          line(34 + s * (15 + d), 42, 34 + s * (18 + d), 39, W, 3);
          line(34 + s * (15 + d), 52, 34 + s * (18 + d), 55, W, 3);
        });
      }
    }
    sparkle(13, 16, t % 24 < 12 ? 4 : 2);
    sparkle(55, 30, t % 24 < 12 ? 2 : 4);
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
return pencil_cap_mono;
},
function(){
const bike_share_dock_mono = (() => {
  // 共有自転車の貸出ポート　1bit 12fps 48コマ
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
    const ease = (k) => k * k * (3 - 2 * k);
    let dx = 0;
    if (t >= 12 && t < 26) dx = 10 * ease((t - 12) / 14);
    else if (t >= 26 && t < 34) dx = 10;
    else if (t >= 34 && t < 46) dx = 10 * (1 - ease((t - 34) / 12));
    const open = t >= 8 && t < 46;
    const wheel = (cx, cy, rot) => {
      part(() => {
        shape(cx - 7.4, cy - 7.4, cx + 7.4, cy + 7.4, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 7.3 || d < 4.3) return null;
          return d > 5.6 ? B : W;
        });
      });
      for (let k = 0; k < 4; k++) {
        const a = rot + k * Math.PI / 2;
        line(cx, cy, cx + Math.cos(a) * 4.6, cy + Math.sin(a) * 4.6, B, 1);
      }
      part(() => ell(cx, cy, 1.3, 1.3, W));
    };
    const bike = (x, y, rot) => {
      wheel(x, y, rot); wheel(x + 21, y, rot);
      part(() => {
        const c = 0.4;
        seg(x, y, x + 8, y - 8, 1, 1, c);
        seg(x, y, x + 10, y, 1, 1, c);
        seg(x + 10, y, x + 8, y - 8, 1.2, 1.2, c);
        seg(x + 10, y, x + 18, y - 8, 1.6, 1.6, c);
        seg(x + 8, y - 7, x + 17, y - 8, 1.2, 1.2, c);
        seg(x + 17, y - 10, x + 21, y, 1.2, 1.2, c);
        seg(x + 8, y - 8, x + 7, y - 10, 1, 1, c);
      });
      part(() => {
        rect(x + 4.5, y - 11.6, 6, 1.8, B);
        line(x + 17, y - 11, x + 17, y - 13, B); line(x + 14, y - 13, x + 18, y - 13, B, 3);
        rect(x + 19, y - 11, 6, 4.4, (u, v) => (v < y - 10 ? W : (((u * 1.5 + v) % 3) + 3) % 3 < 1 ? B : 0.85));
        ell(x + 10, y, 2.2, 2.2, W);
        line(x + 10, y, x + 10 + Math.cos(rot) * 3, y + Math.sin(rot) * 3, B);
      });
    };
    const dock = (x, y, lit) => {
      part(() => {
        rect(x, y - 13, 4, 19, (u) => (u < x + 1 ? W : 0.35));
        rect(x, y - 15, 4, 3, 0.8);
        rect(x - 1, y + 5, 6, 2.2, 0.2);
        rect(x + 4, y - 3, 3, 3, 0.55);
      });
      part(() => rect(x + 0.6, y - 11.4, 2.8, 3.8, lit ? W : B));
      if (lit) { glint(x + 1.5, y - 14.6, W, 2); glint(x - 2, y - 10, W, 2); glint(x + 6, y - 10, W, 2); }
    };
    part(() => seg(20, 27, 7, 60, 1.6, 1.6, 0.55));
    dock(17, 21, false);
    bike(31, 20, 0.4);
    dock(11, 37, false);
    bike(24, 37, 0.4);
    dock(5, 54, open);
    bike(17 + dx, 54, 0.4 + dx * 0.55);
    if (t >= 8 && t < 16) sparkle(7, 39, t < 12 ? 5 : 3);
    if (t >= 14 && t < 26) for (let i = 0; i < 3; i++) part(() => line(dx - 1, 46 + i * 5, 3 + dx + (i % 2), 46 + i * 5, W));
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
return bike_share_dock_mono;
},
function(){
const catoblepas_mono = (() => {
  // うつむく重頭獣カトブレパス　1bit 12fps 48コマ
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
    const step = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
    const lift = step(6, 20) * (1 - step(36, 47));
    const br = Math.sin(t * TAU / 24);
    const hx = 47, hy = 48 - lift * 17;
    const sw = 2 * Math.sin(t * TAU / 24);
    const hair = (x, y, v) => (hash(x * 2.2 + Math.floor(y * 0.9), y * 0.7) % 6 === 0 ? v - 0.4 : null);
    // 尾
    part(() => {
      seg(10, 27, 6, 37, 2, 1.4, 0.35); seg(6, 37, 7 + sw, 46, 1.4, 1, 0.35);
      ell(7 + sw, 49, 3, 4.5, 0.05, 0.35);
    });
    part(() => {
      for (const x of [15, 33]) { seg(x, 39, x + 1, 56, 3.5, 2.6, 0.15); rect(x - 2, 55, 6, 4, B); }
    });
    part(() => {
      ell(23, 33 + br * 0.5, 16, 13 + br * 0.3, 0.12, 0.72);
      ell(33, 30, 11, 13, 0.15, 0.72);
      tint(hair);
    });
    part(() => {
      for (const x of [20, 38]) {
        seg(x, 39, x, 57, 4.5, 3, 0.2, 0.7);
        rect(x - 4, 57, 8, 4, 0.35); rect(x - 4, 57, 8, 1.4, W); line(x, 59, x, 61, B, 1);
      }
    });
    // 背の毛
    part(() => {
      for (let i = 0; i < 8; i++) {
        const x = 17 + i * 3.4, y = 22 - Math.sin(i / 7 * Math.PI) * 3 + br * 0.5;
        poly([[x - 3, y + 5], [x + ((i + (t >> 3)) % 2), y - 3], [x + 3, y + 4]], i % 3 === 0 ? 0.25 : B);
        line(x, y, x + 1, y + 3, W, 1);
      }
    });
    // 首
    part(() => { seg(36, 27, hx - 3, hy - 4, 9, 6.5, 0.2, 0.68); tint(hair); });
    // 角
    part(() => {
      seg(hx - 5, hy - 7, hx - 12, hy - 11, 2.6, 1.8, 0.6, W); seg(hx - 12, hy - 11, hx - 10, hy - 17, 1.8, 0.7, 0.6, W);
      seg(hx + 3, hy - 7, hx + 9, hy - 12, 2.6, 1.8, 0.6, W); seg(hx + 9, hy - 12, hx + 6, hy - 17, 1.8, 0.7, 0.6, W);
      for (const k of [0.3, 0.6]) {
        line(hx - 5 - 7 * k - 1, hy - 7 - 4 * k + 1.5, hx - 5 - 7 * k + 1, hy - 7 - 4 * k - 2, B, 1);
        line(hx + 3 + 6 * k + 1, hy - 7 - 5 * k + 1.5, hx + 3 + 6 * k - 1, hy - 7 - 5 * k - 2, B, 1);
      }
    });
    // 頭
    part(() => { ell(hx, hy, 10, 9, 0.2, 0.75); poly([[hx - 9, hy - 3], [hx - 14, hy - 2], [hx - 9, hy + 2]], 0.3); });
    part(() => {
      ell(hx + 5, hy + 5, 8, 6, 0.6, W);
      ell(hx + 3.8, hy + 4.6, 1.2, 1.4, B); ell(hx + 9.5, hy + 4.6, 1.2, 1.4, B);
      line(hx + 2, hy + 8, hx + 9, hy + 8, B);
    });
    part(() => { rect(hx - 2, hy - 1.5, 4, 3, W); rect(hx + 6.5, hy - 1.5, 3, 3, W); });
    rect(hx, hy - 1.2, 1.5, 2.4, B); rect(hx + 7, hy - 1.2, 1.4, 2.4, B);
    // ぼさぼさの前髪
    part(() => {
      ell(hx - 1, hy - 7, 8, 3.5, 0.05, 0.4);
      for (let i = 0; i < 6; i++) {
        const x = hx - 7 + i * 3, j = Math.sin(t * TAU / 16 + i);
        const len = [4, 6, 3, 7, 4, 5][i];
        part(() => poly([[x - 2, hy - 7], [x + 2, hy - 7], [x + j + (i < 3 ? -1 : 1), hy - 7 + len]], i % 3 === 1 ? 0.4 : 0.1));
        line(x, hy - 8, x + j * 0.6, hy - 7 + len - 2, W, 1);
      }
    });
    // 紫の息（白抜きの渦）
    if (t >= 18 && t < 40) {
      for (let i = 0; i < 3; i++) {
        const k = (t - 18 - i * 4) / 14;
        if (k < 0 || k > 1) continue;
        const x = hx + 8 + k * 6 - i, y = hy + 8 + k * 9, r = 1.5 + k * 2;
        part(() => ell(x, y, r, r, 0.4, W));
        glint(x - 3, y + 3, W, 2);
      }
    }
    if (lift < 0.2 && t % 8 < 4) part(() => { ell(56.5, 39.5, 1, 1.8, W); });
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
return catoblepas_mono;
},
function(){
const water_seller_mono = (() => {
  // 鈴を鳴らす水売り　1bit 12fps 48コマ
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
    const shake = [0, 2, 0, -2][(t >> 1) % 4];
    const bob = t % 24 < 12 ? 0 : 1;
    // 革袋
    part(() => {
      ell(16, 37 + bob, 10, 12, 0.08, 0.6);
      seg(14, 26 + bob, 11, 22 + bob, 3, 2, 0.35);
      path([[9, 32], [13, 35], [13, 43], [16, 47]], W, 1);
      rect(9, 21 + bob, 5, 2.4, W);
    });
    part(() => {
      rect(27, 54, 6, 5, 0.7); rect(39, 54, 6, 5, 0.7);
      ell(29, 60, 5.5, 2.5, 0.2, 0.5); ell(43, 60, 5.5, 2.5, 0.2, 0.5);
    });
    // 衣
    part(() => {
      poly([[28, 27], [44, 27], [50, 55], [22, 55]], (x, y) => 0.36 - (x - 34) / 70 + Math.sin((x - 36) * 0.8) * (y - 30) / 90);
      rect(23, 52, 27, 2.6, (x) => (((x % 3) + 3) % 3 < 1.2 ? W : B));
    });
    part(() => { line(29, 28, 43, 45, W, 3); rect(26, 41, 21, 3, W); line(26, 43, 46, 43, B, 1); });
    for (let x = 29; x < 45; x += 5) part(() => ell(x, 46, 2, 2.4, 0.4, W));
    // 顔
    part(() => {
      ell(36, 21, 8, 8, 0.55, 0.95);
      line(34, 20, 34, 21.2, B, 3); line(40, 20, 40, 21.2, B, 3);
      line(32, 18.2, 35, 18, B, 2); line(39, 18, 42, 18.2, B, 2);
      ell(37, 23, 1.5, 1.3, 0.5);
    });
    part(() => {
      poly([[29, 23], [33, 25], [37, 24], [41, 25], [45, 23], [42, 30], [37, 33], [32, 30]], W);
      line(36, 27, 39, 27, B);
      for (const x of [32, 42]) line(x, 27, x + 0.5, 30, B, 1);
    });
    // 房つきの広い帽子
    part(() => {
      ell(36, 14, 19, 4.5, 0.25, 0.85);
      tint((x, y) => (Math.abs(Math.hypot((x - 36) / 19, (y - 14) / 4.5) - 0.7) < 0.08 ? B : null));
    });
    part(() => {
      ell(36, 10, 8, 6.5, 0.05, 0.55);
      rect(28, 12, 17, 2.4, W);
    });
    part(() => ell(36, 4.8, 2.2, 2.2, 0.4, W));
    for (let i = 0; i < 9; i++) {
      if (i > 2 && i < 6) continue;
      const x = 18 + i * 4.5;
      const len = i === 0 || i === 8 ? 5 : 2.5;
      const j = Math.sin(t * TAU / 24 + i);
      const y = 16 + 2 * (1 - Math.pow((x - 36) / 19, 2));
      part(() => { line(x, y, x + j, y + len, W, 2); rect(x + j - 0.5, y + len, 1.6, 2, i % 2 ? B : 0.5); });
    }
    // 注ぎ口と水と杯
    part(() => { seg(20, 30 + bob, 25, 34, 2.2, 1.6, 0.5); seg(25, 34, 29, 36, 1.6, 1.2, W); });
    part(() => { seg(44, 31, 46, 40, 3.5, 2.8, 0.1, 0.55); seg(46, 40, 37, 49, 2.8, 2.2, 0.1, 0.55); });
    part(() => {
      for (let y = 37; y <= 46; y += 0.5) {
        const x = 29 + Math.sin((y - 37) / 9 * 1.5) * 3;
        rect(x, y, 2, 1, (((Math.floor(y) - t) % 3) + 3) % 3 === 0 ? 0.4 : W);
      }
    });
    part(() => {
      poly([[27, 47], [38, 47], [36, 52], [29, 52]], (x) => (x < 31 ? W : x < 35 ? 0.6 : 0.25));
      rect(31, 53, 3, 1, 0.3); rect(29, 54, 7, 1.4, W);
      line(28, 47, 37, 47, B, 1);
    });
    part(() => ell(36, 50, 2.4, 2.4, 0.8));
    glint(29 + (t % 4), 44 - (t % 3), W, 2); glint(35 - (t % 4), 45 - ((t + 1) % 3), W, 2);
    // 鈴を持つ手
    part(() => seg(29, 30, 25, 34, 3, 2.6, 0.1, 0.55));
    part(() => { seg(43, 29, 52, 36, 3.6, 3, 0.1, 0.55); seg(52, 36, 56, 30, 3, 2.4, 0.1, 0.55); });
    part(() => ell(56, 28, 2.8, 2.8, 0.65, W));
    part(() => {
      const x = 56 + shake;
      seg(56, 28, x, 33, 1, 1, 0.3);
      poly([[x - 2, 33], [x + 2, 33], [x + 5, 41], [x - 5, 41]], (px) => 1.1 - (px - x + 3) / 9);
      rect(x - 5, 41, 11, 2.4, W);
      ell(x - shake * 0.6, 45, 1.6, 1.6, 0.3, W);
    });
    if ((t >> 1) % 2 === 1) {
      const s = shake > 0 ? 1 : -1;
      part(() => { line(56 + s * 8, 34, 56 + s * 9, 37, W); line(56 + s * 7, 46, 56 + s * 9, 48, W); });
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
return water_seller_mono;
},
function(){
const smart_ring_mono = (() => {
  // 健康を測るスマートリング　1bit 12fps 48コマ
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
    const beat = t % 24;
    const big = beat < 3 ? 1 : beat >= 5 && beat < 8 ? 0.6 : 0;
    // つやのある黒い指輪
    part(() => {
      shape(8, 28, 60, 63, (x, y) => {
        const u = (x - 34) / 25, v = (y - 46) / 16;
        const outer = u * u + v * v <= 1 || (u * u + Math.pow((y - 42) / 16, 2) <= 1) || (Math.abs(u) <= 1 && y >= 42 && y <= 46);
        if (!outer) return null;
        const iu = (x - 34) / 18, iv = (y - 41) / 9.5;
        if (iu * iu + iv * iv <= 1) return null;
        const d = u * u + Math.pow((y - 42) / 16, 2);
        if (y < 42) return d > 0.74 && d < 0.84 ? 0.75 : 0.12;
        if (Math.abs(u + 0.55) < 0.09) return W;
        if (Math.abs(u + 0.34) < 0.04 || Math.abs(u - 0.74) < 0.06) return 0.6;
        return v > 0.55 ? B : 0.1;
      });
      for (let x = 14; x <= 54; x += 0.5) {
        const u = (x - 34) / 25;
        glint(x, 42 + 13 * Math.sqrt(Math.max(0, 1 - u * u)), x < 30 ? W : 0, x < 30 ? 1 : 1);
      }
    });
    part(() => {
      shape(14, 30, 54, 52, (x, y) => {
        const iu = (x - 34) / 18, iv = (y - 41) / 9.5;
        const ju = (x - 34) / 17, jv = (y - 45.5) / 9;
        if (iu * iu + iv * iv > 1 || ju * ju + jv * jv <= 1) return null;
        return 0.5 - iu * 0.25 + (y - 32) / 50;
      });
    });
    // 内側の光点
    [[23, 35, 0], [34, 33.5, 1], [45, 35, 2]].forEach(([x, y, i]) => {
      const on = (Math.floor(t / 6) + i) % 2 === 0;
      part(() => ell(x, y, 2.8, 2.2, on ? W : 0.15));
      if (on) { glint(x, y + 4, W, 2); glint(x, y + 6, W, 1); glint(x - 3.6, y + 2.6, W, 1); glint(x + 3.6, y + 2.6, W, 1); }
    });
    // 心拍の波
    const tbl = [0, 0, 0, 0, 0, -1, -2, -1, 0, 0, 2, -8, 4, 1, 0, 0, 0, -2, -3, -2, 0, 0, 0, 0];
    const wave = (x) => tbl[((x - t) % 24 + 24) % 24];
    part(() => { for (let x = 6; x <= 61; x++) line(x, 23 + wave(x), x + 1, 23 + wave(x + 1), W, 3); });
    // ハート
    part(() => {
      const s = 1 + big * 0.18;
      shape(22, 1, 46, 20, (x, y) => {
        const u = (x - 34) / (8.2 * s), v = -(y - 10) / (7.4 * s);
        const h = Math.pow(u * u + v * v - 0.8, 3) - u * u * v * v * v;
        if (h > 0) return null;
        return 0.55 - u * 0.35 + v * 0.3;
      });
    });
    glint(30, 7, W, 3); glint(31.5, 6.5, W, 2);
    if (big > 0) { sparkle(19, 8, 4); sparkle(49, 8, 4); }
    else { sparkle(19, 8, 1); sparkle(49, 8, 1); glint(15, 13, W, 2); glint(53, 13, W, 2); }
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
return smart_ring_mono;
},
function(){
const attic_skylight_mono = (() => {
  // 天窓の屋根裏部屋　1bit 12fps 48コマ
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
    const w = t * TAU / 48;
    const beam = (x, y) => y >= 32 && x >= 25 - (y - 32) * 0.45 && x <= 43 - (y - 32) * 0.1;
    // 板壁と床
    part(() => {
      rect(5, 5, 58, 58, (x, y) => (((x - 9) % 7 + 7) % 7 < 0.6 && y < 48 ? B : beam(x, y) ? 0.55 : 0.2));
      poly([[5, 5], [34, 5], [5, 27]], 0.06);
      poly([[34, 5], [63, 5], [63, 27]], 0.06);
      rect(5, 46, 58, 17, (x, y) => {
        if (y < 48) return B;
        if (((y % 4) + 4) % 4 < 0.6) return B;
        return beam(x, y) ? 0.92 : 0.45;
      });
      for (let i = 0; i < 12; i++) line(8 + i * 11 % 54, 50 + (i % 3) * 4, 8 + i * 11 % 54, 52 + (i % 3) * 4, B, 1);
    });
    // 天窓と月と星
    part(() => { rect(22, 10, 24, 22, (x, y) => (y < 11.5 ? W : y > 29.5 ? 0.3 : 0.65)); });
    part(() => { rect(25, 13, 18, 16, (x, y) => 0.02 + Math.max(0, y - 19) / 60); });
    ell(36, 18, 4.5, 4.5, W);
    ell(38.2, 16.4, 3.6, 3.6, B);
    [[27, 15], [30, 23], [40, 25], [28, 27], [41, 15], [34, 26]].forEach(([x, y], i) => {
      const k = Math.sin(w * 2 + i * 2.1);
      line(x, y, x, y, k > 0.3 ? W : 0.4, k > 0.3 ? 2 : 1);
      if (k > 0.85) { line(x - 1.4, y, x + 1.4, y, W, 1); line(x, y - 1.4, x, y + 1.4, W, 1); }
    });
    part(() => { rect(33, 13, 2, 16, 0.75); rect(25, 21, 18, 1.4, 0.75); });
    // 敷物
    part(() => {
      ell(29, 55, 18, 6, 0.35);
      ell(29, 55, 14, 4.5, W);
      ell(29, 55, 10, 3, 0.25);
      ell(29, 55, 5, 1.6, 0.8);
    });
    // 木箱
    const crate = (x, y, s, h) => part(() => {
      rect(x, y, s, h, 0.55);
      rect(x, y, s, 2, W);
      rect(x, y + h - 2, s, 2, 0.25);
      rect(x, y, 2, h, 0.8); rect(x + s - 2, y, 2, h, 0.2);
      line(x + 2, y + h - 3, x + s - 3, y + 2, W, 2);
      line(x + 2.5, y + h - 2.5, x + s - 2.5, y + 2.5, B, 2);
      for (const nx of [x + 1, x + s - 2]) { line(nx, y + 1, nx, y + 1, B, 2); line(nx, y + h - 2, nx, y + h - 2, B, 2); }
    });
    crate(47, 43, 14, 13);
    crate(50, 33, 10, 10);
    crate(7, 41, 11, 10);
    part(() => { rect(8, 37, 9, 2.4, 0.3); part(() => rect(9, 39, 9, 2, W)); });
    // 梁
    part(() => {
      seg(6, 27, 32, 7, 2.2, 2.2, 0.35, 0.95);
      seg(62, 27, 36, 7, 2.2, 2.2, 0.35, 0.95);
    });
    part(() => {
      rect(5, 5, 58, 3.4, (x, y) => (y < 6 ? W : Math.sin(x * 1.1 + y * 2.5) > 0.6 ? 0.15 : 0.55));
      rect(5, 26, 3, 37, (x) => (x < 6 ? 0.85 : 0.5));
      rect(60, 26, 3, 37, (x) => (x < 61 ? 0.6 : 0.3));
    });
    // 舞う埃
    for (let i = 0; i < 14; i++) {
      const y = 33 + ((i * 7 + t * (i % 2 ? 0.5 : -0.5)) % 24 + 24) % 24;
      const x = 24 - (y - 32) * 0.35 + (i * 13) % 17 + Math.sin(w * 2 + i) * 1.5;
      glint(x, y, W, i % 3 === 0 ? 3 : 2);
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
return attic_skylight_mono;
},
function(){
const river_delta_mono = (() => {
  // 枝分かれする三角州　1bit 12fps 48コマ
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

  let land = null;
  // 陸地は形が変わらないので一度だけ描いて使い回す
  function cached(fn) {
    if (!land) { fn(); land = { t: L.t.slice(), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 }; return; }
    L.t.set(land.t); L.x0 = land.x0; L.y0 = land.y0; L.x1 = land.x1; L.y1 = land.y1;
  }
  function scene(t) {
    const w = t * TAU / 24;
    // 海（波線模様）
    part(() => {
      ell(34, 46, 30, 17, 0.3);
      tint((x, y, v) => {
        const s = y + Math.sin(x * 0.55 - w) * 0.8;
        return ((s % 3.6) + 3.6) % 3.6 < 0.6 && y > 40 ? 0.7 : y > 55 ? 0.15 : null;
      });
    });
    const coast = [[28, 5], [40, 5], [45, 18], [52, 27], [61, 40], [56, 46], [50, 44], [46, 51], [40, 49], [34, 54], [28, 49], [21, 52], [17, 45], [11, 46], [7, 40], [17, 27], [24, 18]];
    part(() => cached(() => {
      poly(coast.map(([x, y]) => [x, y + 3]), 0.45);
      poly(coast.map(([x, y]) => [x, y]), W);
      const inner = coast.map(([x, y]) => [34 + (x - 34) * 0.91, y > 30 ? y - 2 : y + 0.5]);
      poly(inner, (x, y) => {
        const n = Math.sin(x * 0.7 + y * 0.3) + Math.sin(y * 0.8 - x * 0.25);
        return n > 1 ? W : n < -0.9 ? 0.74 : 0.9;
      });
    }));
    // 木立
    for (const [x, y] of [[29, 13], [40, 17], [23, 27], [45, 30], [19, 38], [52, 39], [28, 40], [40, 41], [33, 27]]) {
      part(() => ell(x, y, 2, 1.9, 0.1, 0.75));
    }
    const rivers = [
      [[34, 4], [33, 10], [36, 16], [34, 22]],
      [[34, 22], [28, 29], [20, 32], [15, 38], [9, 43]],
      [[34, 22], [32, 31], [26, 37], [25, 43], [20, 52]],
      [[34, 22], [36, 31], [33, 38], [35, 46], [34, 57]],
      [[34, 22], [40, 28], [42, 35], [47, 41], [46, 52]],
      [[34, 22], [43, 26], [49, 33], [58, 43]],
      [[40, 28], [39, 33]]
    ];
    part(() => {
      rivers.forEach((r, i) => {
        const th = i === 0 ? 2.6 : 1.45;
        for (let j = 1; j < r.length; j++) seg(r[j - 1][0], r[j - 1][1], r[j][0], r[j][1], th, th, 0.28);
      });
    });
    // 流れの光
    rivers.forEach((r, i) => {
      let d = i === 0 ? 0 : i === 6 ? 24 : 20;
      for (let j = 1; j < r.length; j++) {
        const ax = r[j - 1][0], ay = r[j - 1][1], bx = r[j][0], by = r[j][1];
        const len = Math.hypot(bx - ax, by - ay);
        for (let s = 0; s < len; s += 0.5) {
          const k = (((d + s - t) % 8) + 8) % 8;
          if (k < 3) line(ax + (bx - ax) * s / len, ay + (by - ay) * s / len, ax + (bx - ax) * s / len, ay + (by - ay) * s / len, W, 2);
        }
        d += len;
      }
    });
    // 寄せる波
    const wave = (cx, cy, n) => part(() => {
      for (let k = 1; k < n; k++) line(cx + k - 1, cy - (k > 1 ? 1 : 0), cx + k, cy - (k < n - 1 ? 1 : 0), W, 2);
    });
    const off = 2 * Math.sin(w);
    wave(8, 53 - off, 6); wave(27, 60 - off, 7); wave(48, 55 - off, 6);
    wave(17, 57 + off, 5); wave(41, 59 + off, 5); wave(55, 49 + off, 5);
    for (let i = 0; i < 2; i++) {
      const x = 10 + i * 45 + Math.sin(t * TAU / 48 + i * 2) * 2, y = 12 + i * 3;
      const f = (t >> 2) % 2;
      part(() => { path([[x - 3, y - f * 1.5], [x - 1, y - f], [x, y], [x + 1, y - f], [x + 3, y - f * 1.5]], W, 3); });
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
return river_delta_mono;
},
function(){
const ojo_de_dios_mono = (() => {
  // 神の目の毛糸飾り　1bit 12fps 48コマ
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
    const th = t / 48 * Math.PI / 2;
    const cx = 34, cy = 32, c = Math.cos(th), s = Math.sin(th);
    const ends = [0, 1, 2, 3].map((i) => [cx + Math.cos(th + i * Math.PI / 2 - Math.PI / 2) * 24, cy + Math.sin(th + i * Math.PI / 2 - Math.PI / 2) * 24]);
    part(() => { for (const [x, y] of ends) seg(cx, cy, x, y, 1.6, 1.6, 0.15, 0.8); });
    const lit = Math.floor(t / 4) % 7;
    const tones = [0.95, 0.12, 0.62, 0.3, 0.88, 0.04, 0.55];
    part(() => {
      shape(cx - 22, cy - 22, cx + 22, cy + 22, (x, y) => {
        const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
        const d = Math.abs(u) + Math.abs(v);
        if (d > 21) return null;
        const i = Math.min(6, Math.floor(d / 3));
        const f = d - i * 3;
        if (f < 0.55) return B;
        if (i === lit) return f < 1.8 ? W : 0.9;
        const across = (u * v >= 0 ? u - v : u + v);
        const strand = (((across % 2.4) + 2.4) % 2.4) < 0.7;
        return tones[i] + (strand ? (tones[i] > 0.5 ? -0.45 : 0.3) : 0) + (f < 1.4 ? 0.1 : 0);
      });
    });
    part(() => {
      for (const [x, y] of ends) seg(cx + (x - cx) * 0.02, cy + (y - cy) * 0.02, cx + (x - cx) * 0.12, cy + (y - cy) * 0.12, 1.2, 1.2, 0.5);
    });
    for (const [x, y] of ends) {
      const sw = Math.sin(t * TAU / 24 + (x + y) * 0.1);
      part(() => poly([[x - 1.2, y + 2], [x + 1.2, y + 2], [x + 3.8 + sw, y + 8.4], [x - 3.8 + sw, y + 8.4]],
        (u) => ((((u - x) % 1.8) + 1.8) % 1.8 < 0.7 ? 0.2 : 0.9)));
      part(() => ell(x, y, 2.8, 2.8, 0.2, W));
      part(() => line(x - 2, y + 3.4, x + 2, y + 3.4, W, 3));
    }
    const k = Math.floor(t / 8) % 3;
    sparkle([11, 56, 57][k], [13, 14, 52][k], t % 8 < 4 ? 4 : 2);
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
return ojo_de_dios_mono;
}
]);
