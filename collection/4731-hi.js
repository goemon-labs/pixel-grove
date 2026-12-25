window.pixelBatch("4731-hi",[
function(){
const stroopwafel_hi = (() => {
  // ストロープワッフル　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  const GLAZE = "#0a2c36 #11454d #1b6b6c #2b968a #55c2a8 #a2e8cc #dcfff0";
  const SYRUP = "#5c2410 #8c3a14 #bd5a18 #e87d1e #ffa030 #ffc860 #ffe6a0";
  const handle = make(() => {
    for (let a = -1.5; a <= 1.5; a += 0.08) ell(49 + Math.cos(a) * 9, 46 + Math.sin(a) * 9, 2.4, 2.4, GLAZE);
  });
  const cup = make(() => {
    poly([[13, 32], [51, 32], [48, 54], [42, 61], [22, 61], [16, 54]], GLAZE, {
      m: (lx, ly, v, x, y, i) => pick(R(GLAZE), 0.98 - Math.abs((lx - 13) / 38 - 0.28) * 1.25 + (NA[i] > 0.47 ? -0.2 : NB[i] * 0.05) - (ly > 57 ? 0.14 : 0), x, y)
    });
    ell(32, 32, 19, 5, GLAZE, { v: 0.72 });
    rect(15.6, 45.6, 33, 3, CREAM, {
      m: (lx, ly, v, x, y) => pick(R(CREAM), 0.95 - Math.abs((lx - 13) / 38 - 0.3) * 0.9 - (((lx - 15.6) % 4) < 2 && ly > 46.6 && ly < 47.8 ? 0.4 : 0), x, y)
    });
    line(17.4, 36, 18.6, 44, "#dcfff0", 3);
    line(19, 50, 20.6, 55, "#a2e8cc", 2);
  });
  const coffee = make(() => {
    ell(32, 33, 16.4, 3.6, "#2e140e #5a2a14 #8c4a20 #bd7438", {
      m: (lx, ly, v, x, y) => {
        const r = Math.hypot((lx - 29) / 16, (ly - 33) / 3.6);
        return pick(R("#2e140e #5a2a14 #8c4a20 #bd7438"), 0.3 + Math.sin(r * 11 + Math.atan2(ly - 33, lx - 29) * 2) * 0.2 + (ly > 34 ? 0.15 : 0), x, y);
      }
    });
  }, "#1c0c08", false);
  const makeWaffle = cy => make(() => {
    ell(31, cy + 3, 22, 7, "#3c1808 #5c2410 #8c3a14 #bd5a18", { t: stone });
    ell(31, cy, 22, 7, "#8c3a14 #a5602a #c8782c #e8a448 #ffd27a #fff0ae", {
      m: (lx, ly, v, x, y, i) => {
        const r = R("#8c3a14 #a5602a #c8782c #e8a448 #ffd27a #fff0ae");
        const nx = (lx - 31) / 22, ny = (ly - cy) / 7;
        if (nx * nx + ny * ny > 0.77) return pick(r, (ny < 0 ? 0.88 : 0.6) - nx * 0.12 + stone(i), x, y);
        const a = (lx + (ly - cy) * 2.2 + 200) % 6, b = (lx - (ly - cy) * 2.2 + 200) % 6;
        if (a < 1 || b < 1) return pick(r, 0.14 + grain(i), x, y);
        return pick(r, 0.66 - (nx + ny) * 0.2 + (a < 2 || b < 2 ? 0.2 : a > 5 || b > 5 ? -0.14 : 0) + stone(i) * 0.6, x, y);
      }
    });
  }, "#3c1808");
  const bottom = makeWaffle(28), top = makeWaffle(22);

  function draw(f, t, ph) {
    put(handle);
    put(cup);
    put(coffee);
    put(bottom);
    const stretch = 0.5 - 0.5 * Math.cos(ph);
    g(() => {
      ell(31, 27.5, 21.2, 6, SYRUP, { t: (i, x, y) => (Math.sin(x * 0.17 + y * 0.4) > 0.9 ? 0.2 : 0) });
      for (const [x, base, amp] of [[15, 30, 7], [42, 32, 13], [28, 33, 4]]) {
        const l = base + amp * stretch;
        seg(x, 29, x, l, 1.5, 0.9, SYRUP);
        ell(x, l + 1, 1.9, 2.3, SYRUP);
        dot(x - 0.7, l + 0.4, "#fffbdc", 2);
        line(x - 0.7, 31, x - 0.5, l - 1, "#ffc860", 1);
      }
    }, "#5c2410");
    dot(16, 30, "#fff09a", 3);
    dot(41, 33, "#fff09a", 3);
    put(top);
    line(16.6, 20.6, 19.6, 17.8, "#ffffff", 2);
    dot(21, 17.2, "#fff0ae", 2);
    // ざらめの粒
    for (const [x, y] of [[24, 19], [33, 24], [44, 21], [38, 18], [27, 25]]) { dot(x, y, "#fffbdc", 2); dot(x + 0.6, y + 0.6, "#bd5a18", 1); }
  }

  function over(f, t, ph) {
    // 湯気
    for (let i = 0; i < 3; i++) {
      const x = 21 + i * 12;
      for (let k = 0; k < 40; k++) {
        const u = (k / 40 + t * 2 + i * 0.33) % 1;
        const y = 21 - u * 17;
        const sx = x + Math.sin(u * 7 - ph + i) * 2;
        dot(sx, y, u > 0.65 ? "#b6bcd6" : "#d8def0", u > 0.8 || u < 0.1 ? 2 : 3);
        if (u > 0.1 && u < 0.55) dot(sx + 0.5, y, "#ffffff", 2);
      }
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stroopwafel_hi;
},
function(){
const naked_mole_rat_hi = (() => {
  // ハダカデバネズミ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  function curve(p, r0, r1, c, o) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o);
  }
  function bez(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const SAND = "#5e3a2c #8a5c3c #b07e50 #d2a46a #eac68a #fae4b0 #fff6da";

  const HIDE = "#5e2440 #8a3e54 #b8606e #dc868c #f4a8a4 #ffc8be #ffe2d8";
  const LIMB = "#8a3e54 #b8606e #dc868c #f4a8a4 #ffc8be #ffe2d8";
  const DIRT = "#2e140e #4a2418 #6a3822 #8c5230 #a5602a #cf8840";
  const pores = (i, x, y) => NB[i] * 0.16 + (NA[i] > 0.45 ? -0.14 : NA[i] * 0.05);
  // しわ（暗い溝と明るい盛り上がりの対）
  const wrinkle = (x, y, len, bow) => {
    for (let k = 0; k <= len; k += 0.4) {
      const xx = x + Math.sin(k / len * Math.PI) * bow;
      dot(xx, y + k, "#b8606e", k > 1 && k < len - 1 ? 2 : 1);
      dot(xx + 0.8, y + k, "#ffc8be", 1);
    }
  };
  const hind = make(() => { seg(19, 46, 16, 54, 4, 2.6, LIMB, { t: pores }); });
  const torso = make(() => {
    ell(27, 39, 18, 13, HIDE, { t: pores });
    ell(38, 38, 12, 12, HIDE, { t: pores });
  });
  const folds = make(() => {
    for (const [x, y, l, b] of [[18, 31, 10, 2.4], [23.5, 28.4, 13, 2.6], [30.5, 27.4, 11, 2.2], [14.5, 36, 8, 2], [27.6, 31, 7, 1.6], [36, 42, 6, 1.4]]) wrinkle(x, y, l, b);
  }, "#dc868c", false);
  const head = make(() => {
    ell(46, 34, 12, 11, HIDE, { t: pores });
    ell(55, 37, 7, 6, HIDE, { t: pores });
    line(41, 42, 46, 43.5, "#b8606e", 2);
    line(43, 27, 48, 25.6, "#dc868c", 1);
    line(46, 28.6, 50, 27.4, "#b8606e", 1);
  });
  const ear = make(() => {
    ell(41, 24, 3, 3, LIMB, { t: grain });
    ell(41.3, 24.3, 1.4, 1.4, "#5e2440 #8a3e54 #b8606e");
  });
  const teeth = make(() => {
    const tooth = "#b6bcd6 #d8def0 #f2f4fc #ffffff";
    for (const [x, w, h] of [[52, 3.8, 9], [56.6, 3.2, 8]]) {
      rect(x, 41, w, h, tooth, { m: (lx, ly, v, px, py) => pick(R(tooth), 0.95 - (lx - x) / w * 0.6 - (ly > 39 + h ? 0.3 : 0) - (ly < 42 ? 0.35 : 0), px, py) });
      line(x + w * 0.55, 42.4, x + w * 0.55, 39.4 + h, "#d8def0", 1);
    }
    line(48, 41, 58.6, 40.2, "#8a3e54", 2);
  }, "#5e2440");
  const soil = make(() => {
    const dirt = (lx, ly, v, x, y, i) => pick(R(DIRT), 0.46 - (ly - 56) / 24 + NB[i] * 0.5 + (NA[i] > 0.42 ? 0.24 : NA[i] < -0.42 ? -0.24 : 0), x, y);
    ell(33, 61, 27, 7, DIRT, { m: (lx, ly, v, x, y, i) => (ly > 62.4 ? 0 : dirt(lx, ly, v, x, y, i)) });
    ell(12, 55, 8, 5, DIRT, { m: dirt });
    for (const [x, y, r] of [[20, 58.4, 1.6], [47, 59, 1.4], [10, 53, 1.8], [29, 60.6, 1], [55, 60, 1]]) ell(x, y, r, r * 0.8, SAND, { t: stone });
  }, "#1c0c08");

  function draw(f, t, ph) {
    const dig = Math.sin(ph * 4);
    const tw = f % 12 < 6 ? 0 : 1;
    g(() => { curve(bez([14, 42], [6, 40], [4, 32], [9, 27 + Math.sin(ph * 2)], 10), 2.2, 0.9, LIMB, { t: grain }); });
    put(hind);
    put(torso);
    put(folds);
    put(head);
    put(ear);
    if (f % 48 > 44) line(46.8, 31, 50.4, 31, K, 3);
    else {
      ell(48.5, 31, 1.9, 1.9, "#120c1c #251728");
      dot(48, 30.4, "#ffffff", 3);
    }
    line(46, 28.4, 49.6, 27, "#b8606e", 1);
    // ひくつく鼻
    g(() => {
      ell(59, 34 - tw, 3, 2.5, "#8a3e54 #b8606e #dc868c #f4a8a4 #ffc8be", { t: grain });
      ell(57.8, 34 - tw, 0.7, 0.9, "#5e2440");
      ell(60.4, 34 - tw, 0.7, 0.9, "#5e2440");
    }, "#8a3e54");
    put(teeth);
    // 前足
    const hx = 40 + dig * 4, hy = 53 - Math.max(0, Math.cos(ph * 4)) * 3;
    g(() => {
      seg(37, 44, hx, hy, 4, 2.8, LIMB, { t: pores });
      for (let k = 0; k < 3; k++) {
        seg(hx, hy, hx + 3 + k, hy + 1 + k, 1.1, 0.7, LIMB);
        dot(hx + 3.4 + k, hy + 1.3 + k, "#fff0e8", 2);
      }
    });
    put(soil);
  }

  function over(f, t, ph) {
    const tw = f % 12 < 6 ? 0 : 1;
    // ひげ
    for (let k = 0; k < 3; k++) line(56, 37 + k, 63, 33 + k * 4 + tw * (k - 1), "#fff0e8", 1);
    // かき出す土
    for (let i = 0; i < 6; i++) {
      const u = (t * 4 + i / 6) % 1;
      const x = 36 - u * (16 + i * 2), y = 54 - Math.sin(u * Math.PI) * (6 + (i % 3) * 3);
      dot(x, y, "#a5602a", 4);
      dot(x + 1, y + 0.3, "#4a2418", 3);
      dot(x - 0.2, y - 0.3, "#cf8840", 2);
      if (i % 2) dot(x, y + 1.4, "#6a3822", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return naked_mole_rat_hi;
},
function(){
const rokurokubi_hi = (() => {
  // ろくろ首　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const weave = (i, x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : NA[i] * 0.04);
  const metal = (i, x, y) => { const s = Math.sin((x - y) * 0.17 + 1.3); return s > 0.88 ? 0.22 : s < -0.82 ? -0.1 : NA[i] * 0.04; };

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  function curve(p, r0, r1, c, o) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o);
  }
  function bez(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const INDIGO = "#0c0d24 #121437 #1d2257 #2b347c #3f4ea3 #6877c8 #9ca8e8";
  const PINK = "#6e2c44 #99465e #c86478 #ec8b98 #ffb2b8 #ffd8d6 #fff0ee";
  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  const HAIR = "#0a0610 #120c1c #221a30 #362c48 #504664 #766c8c";
  const FACE = "#a85a48 #d08064 #eea882 #ffc9a0 #ffe4c6 #fff4e6";
  const silk = (i, x, y) => weave(i, x, y) * 0.7 + NB[i] * 0.08;
  const flower = (x, y, c, s) => {
    for (let k = 0; k < 5; k++) ell(x + Math.cos(k * TAU / 5 - 1.57) * s, y + Math.sin(k * TAU / 5 - 1.57) * s, s * 0.75, s * 0.75, c);
    dot(x, y, "#ffcb3d", 3);
  };
  const robe = make(() => {
    poly([[17, 46], [27, 43], [37, 43], [47, 46], [52, 62], [12, 62]], PINK, { t: (i, x, y) => silk(i, x, y) + (Math.sin(x * 0.23 + y * 0.05) > 0.86 ? -0.14 : 0) });
  });
  const sleeves = make(() => {
    poly([[17, 46], [10, 57], [15, 61], [22, 53]], PINK, { t: silk });
    poly([[47, 46], [55, 57], [50, 61], [42, 53]], PINK, { t: silk });
    line(10.6, 57.2, 15, 60.4, "#d4323a", 2);
    line(54.4, 57.2, 50, 60.4, "#d4323a", 2);
  });
  const pattern = make(() => {
    for (const [x, y] of [[17, 57], [23, 49], [44.5, 58.5], [40, 48.6], [47.5, 51]]) flower(x, y, "#ffd8d6 #fff0ee #ffffff", 1.2);
    for (const [x, y] of [[20, 60.8], [32, 61], [48, 60.6], [14, 55]]) flower(x, y, "#c86478 #ec8b98", 0.8);
  }, "#c86478", false);
  const obi = make(() => {
    rect(21, 54, 22, 7, INDIGO, { t: (i, x, y) => (((x + y) % 9 === 0 || (x - y + 180) % 9 === 0) ? 0.2 : grain(i)) });
    rect(21, 56.8, 22, 1.4, GOLD, { t: (i, x) => (x % 4 === 0 ? -0.3 : 0) });
    ell(32, 57.5, 2, 1.8, RED);
  });
  const collar = make(() => {
    poly([[26, 43], [29, 43], [36, 53], [33, 53]], CREAM, { v: 0.9, t: grain });
    poly([[38, 43], [35, 43], [28, 53], [31, 53]], RED, { v: 0.55, t: grain });
  });
  // 頭は (34,23) を基準に作り、首の先へ移動して使う
  const makeHead = happy => make(() => {
    const hx = 34, hy = 23;
    const strand = { t: (i, x, y) => (Math.sin(x * 0.9 + NB[i] * 5 + y * 0.12) > 0.82 ? 0.2 : grain(i)) };
    ell(hx, hy - 1, 14, 12.5, HAIR, strand);
    ell(hx - 3, hy - 13, 6.5, 4.5, HAIR, strand);
    seg(hx - 11, hy, hx - 12, hy + 9, 3, 2, HAIR, strand);
    seg(hx + 11, hy, hx + 12, hy + 9, 3, 2, HAIR, strand);
    ell(hx, hy + 2, 10.5, 9.5, FACE, { m: (lx, ly, v, x, y) => pick(R(FACE), 0.72 + (v - 0.6) * 0.4 - (ly < hy - 3 ? 0.18 : 0), x, y) });
    poly([[hx - 11, hy - 3], [hx - 8, hy - 8], [hx, hy - 10], [hx + 8, hy - 8], [hx + 11, hy - 3], [hx + 7, hy - 3], [hx + 3, hy - 5.4], [hx - 1, hy - 3], [hx - 6, hy - 4]], HAIR, strand);
    for (let a = -2.5; a < -1.2; a += 0.06) dot(hx + Math.cos(a) * 11, hy + Math.sin(a) * 10, "#a49abc", 2);
    for (const ex of [-5, 5]) {
      const x = hx + ex;
      ell(x + (ex < 0 ? -1.4 : 1.4), hy + 6, 2.2, 1.4, "#ec8b98 #ffb2b8", { v: 0.4 });
      line(x - 1.4, hy - 1.4, x + 1.4, hy - 1.8, "#362c48", 1);
      if (happy) {
        for (let k = -1.6; k <= 1.6; k += 0.3) dot(x + k, hy + 1 + k * k * 0.45, K, 2);
      } else {
        ell(x, hy + 2, 1.7, 2.2, "#251728 #362c48");
        dot(x - 0.6, hy + 0.8, "#ffffff", 3);
        dot(x + 0.4, hy + 3.2, "#c86478", 2);
        line(x - 1.6, hy - 0.2, x + 1.6, hy - 0.2, K, 2);
      }
    }
    dot(hx, hy + 3.8, "#d08064", 2);
    for (let k = -2.2; k <= 2.2; k += 0.35) dot(hx + k, hy + 7.6 - k * k * 0.22, "#a81e2e", 2);
    dot(hx, hy + 8, "#ee5146", 2);
  });
  const open = makeHead(false), smile = makeHead(true);

  function draw(f, t, ph) {
    const s = Math.sin(ph), ext = 0.5 - 0.5 * Math.cos(ph);
    const hx = 38 + s * 8, hy = 24 - ext * 4.5;
    put(robe);
    put(sleeves);
    put(pattern);
    put(obi);
    put(collar);
    // うねる首
    const neck = bez([32, 45], [50 - s * 6, 38], [12 + s * 6, 30 - ext * 3], [hx - 2, hy + 9], 18);
    g(() => { curve(neck, 3.4, 3.2, FACE, { t: grain }); }, "#7c3c38");
    put(f % 24 > 17 ? smile : open, Math.round((hx - 34) * Z), Math.round((hy - 23) * Z));
    // かんざし
    g(() => {
      seg(hx + 3, hy - 9, hx + 14, hy - 14, 0.8, 0.8, GOLD, { t: metal });
      flower(hx + 7, hy - 10, RED, 1.8);
      seg(hx + 14, hy - 13.6, hx + 14 + s, hy - 8, 0.4, 0.4, GOLD);
      ell(hx + 14 + s, hy - 7.6, 1.3, 1.5, GOLD);
      dot(hx + 13.6 + s, hy - 8, "#ffffff", 2);
    });
  }

  function over(f, t, ph) {}

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rokurokubi_hi;
},
function(){
const mongolian_deel_hi = (() => {
  // モンゴルのデール　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const weave = (i, x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : NA[i] * 0.04);
  const metal = (i, x, y) => { const s = Math.sin((x - y) * 0.17 + 1.3); return s > 0.88 ? 0.22 : s < -0.82 ? -0.1 : NA[i] * 0.04; };

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  function curve(p, r0, r1, c, o) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o);
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const ORANGE = "#5c2410 #8c3a14 #bd5a18 #e87d1e #ffa030 #ffc860 #ffe6a0";
  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";

  const COAT = "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6 #92c8ff";
  // 緞子の丸紋
  const motif = (lx, ly) => {
    const row = Math.floor(ly / 7);
    const a = ((lx + (row & 1) * 3.5) % 7) - 3.5, b = (ly % 7) - 3.5, d = a * a + b * b;
    return (d > 3 && d < 5.4) || d < 0.6 ? 0.13 : 0;
  };
  const collarPart = make(() => {
    poly([[27, 6], [39, 6], [41, 14], [33, 17], [25, 14]], COAT, { t: weave });
    poly([[29, 7], [37, 7], [35, 11], [31, 11]], COAT, { v: 0.06 });
    line(27, 6, 39, 6, "#ffcb3d", 3);
    line(26, 13.4, 33, 16.4, "#ffcb3d", 3);
    line(33, 16.4, 40, 13.4, "#e2a526", 3);
    line(27, 7.6, 25.6, 12.6, "#e2a526", 2);
    line(39, 7.6, 40.4, 12.6, "#b87a18", 2);
  });
  const lapel = make(() => {
    curve([[34, 13], [38, 18], [42, 22], [43, 28], [43, 33]], 1.7, 1.7, GOLD, { t: (i, x, y) => (y % 4 === 0 ? -0.25 : metal(i, x, y)) });
  });
  const trim = make(() => {
    line(35, 16.4, 40.4, 22.4, "#d4323a", 2);
    for (const [x, y] of [[37, 17], [42, 23], [43, 29]]) {
      ell(x, y, 1.7, 1.7, RED);
      dot(x - 0.6, y - 0.6, "#ffffff", 2);
    }
  }, "#5a3208");
  const sash = make(() => {
    poly([[21, 33], [45, 33], [46, 40], [20, 40]], ORANGE, {
      m: (lx, ly, v, x, y, i) => pick(R(ORANGE), 0.66 + Math.sin(ly * 2.6 + Math.sin(lx * 0.3)) * 0.18 - (lx - 33) * 0.012 + weave(i, x, y), x, y)
    });
  });
  const buckle = make(() => {
    ell(28, 37, 3.2, 3.2, GOLD, { t: metal });
    ell(28, 37, 1.4, 1.4, "#1b6b6c #2b968a #55c2a8 #a2e8cc");
    dot(26.8, 35.8, "#ffffff", 2);
  });

  function draw(f, t, ph) {
    const wv = x => Math.sin(ph * 2 - x * 0.22) * 2.2 * Math.max(0, (x - 14) / 40);
    const a = wv(8), b = wv(56);
    // 袖
    const cloth = { t: (i, x, y) => weave(i, x, y) + motif(L(x), L(y)) };
    g(() => { poly([[24, 13], [13, 20], [5, 40 + a], [13, 44 + a], [24, 27]], COAT, cloth); });
    g(() => { poly([[42, 13], [53, 20], [62, 39 + b], [54, 44 + b], [42, 27]], "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6", cloth); });
    g(() => {
      poly([[5, 40 + a], [13, 44 + a], [12, 48 + a], [4, 44 + a]], GOLD, { t: metal });
      poly([[54, 44 + b], [62, 39 + b], [63, 43 + b], [55, 48 + b]], GOLD, { t: metal });
    });
    line(5, 42 + a, 12.4, 46 + a, "#d4323a", 2);
    line(55, 46 + b, 62.4, 41 + b, "#d4323a", 2);
    // 身頃（裾がなびく）
    const robe = R(COAT), gold = R(GOLD);
    g(() => {
      area(13, 10, 57, 64, (lx, ly, x, y, i) => {
        const bottom = 60 + wv(lx) - ((lx % 11) > 7.5 ? 0.8 : 0);
        if (ly > bottom || lx < 14.5 || lx > 55.5) return 0;
        let top = 11;
        if (lx < 24) top = 13 + (24 - lx) * 0.4;
        if (lx > 43) top = 13 + (lx - 43) * 0.8;
        const k = Math.max(0, ly - 30);
        if (ly < top || lx < 22.6 - k * 0.3 || lx > 43.4 + k * 0.42) return 0;
        const d = bottom - ly;
        if (d < 0.8) return pick(gold, 0.3, x, y);
        if (d < 3) return pick(gold, (lx > 40 ? 0.45 : 0.65) + (((x + y) % 6) < 2 ? 0.25 : 0) - (d > 2.4 ? 0.2 : 0), x, y);
        if (d < 3.8) return pick(R(RED), 0.55, x, y);
        let v = lx < 27 ? 0.66 : lx > 40 ? 0.34 : 0.5;
        if (ly > 36) v += Math.sin((lx - ly * 0.25) * 0.55 + Math.sin(ph)) * 0.19 * Math.min(1, (ly - 36) / 8);
        else v += (24 - ly) * 0.004;
        return pick(robe, v + motif(lx, ly) + weave(i, x, y), x, y);
      });
    });
    put(lapel);
    put(trim);
    put(collarPart);
    put(sash);
    line(21, 36, 45, 36, "#8c3a14", 2);
    line(21, 36.8, 45, 36.8, "#ffc860", 1);
    const s1 = Math.sin(ph * 2) * 2, s2 = Math.sin(ph * 2 - 1) * 2;
    g(() => {
      seg(28, 40, 25 + s1, 50, 1.8, 2.2, ORANGE, { t: weave });
      seg(30, 40, 32 + s2, 48, 1.6, 2, ORANGE, { t: weave });
      for (let k = -1; k <= 1; k++) {
        line(25 + s1 + k * 1.2, 51, 25 + s1 * 1.2 + k * 1.5, 53.4, "#ffa030", 2);
        line(32 + s2 + k * 1.1, 49, 32 + s2 * 1.2 + k * 1.4, 51.2, "#e87d1e", 2);
      }
    });
    put(buckle);
  }

  function over(f, t, ph) {
    // 草原の風
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = 3 + u * 12, y = [10, 55, 62][i];
      for (let k = 0; k < 7; k += 0.4) dot(x + k, y + Math.sin((k + u * 12) * 0.6), k > 3.4 ? "#a6e070" : "#62b84e", k > 1 && k < 6 ? 2 : 1);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mongolian_deel_hi;
},
function(){
const jambalaya_hi = (() => {
  // ジャンバラヤ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);
  const metal = (i, x, y) => { const s = Math.sin((x - y) * 0.17 + 1.3); return s > 0.88 ? 0.22 : s < -0.82 ? -0.1 : NA[i] * 0.04; };

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  function curve(p, r0, r1, c, o) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o);
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const GREEN = "#0e2a22 #163f2c #23653a #3a8f45 #62b84e #a6e070 #dcf8a8";
  const PINK = "#6e2c44 #99465e #c86478 #ec8b98 #ffb2b8 #ffd8d6 #fff0ee";

  const IRON = "#0a0610 #120c1c #221a30 #362c48 #504664 #766c8c";
  const RICE = "#5c1c10 #8c2c14 #bd4a18 #e26c1e #f8922c #ffba50 #ffe08c";
  const PRAWN = "#8c2418 #c8402c #f0683c #ff925c #ffba8a #ffe0c4";
  const pan = make(() => {
    seg(50, 42, 59.8, 32, 3.4, 3, IRON, { t: (i, x, y) => (((x + y) % 5) === 0 ? -0.14 : grain(i)) });
    ell(59.2, 32.6, 1.4, 1.4, "#0a0610");
  });
  const body = make(() => { ell(31, 46, 28, 15, IRON, { t: metal }); });
  const lip = make(() => {
    ell(31, 41, 28, 14, IRON, { m: (lx, ly, v, x, y, i) => pick(R(IRON), 0.6 - ((lx - 31) / 28 + (ly - 41) / 14) * 0.3 + grain(i), x, y) });
    ell(31, 42, 24, 11.5, IRON, { v: 0.06 });
  });
  // 米粒を一つずつ置いた飯の山
  const rice = make(() => {
    const r = R(RICE);
    ell(31, 40, 23, 11, RICE, { m: (lx, ly, v, x, y, i) => pick(r, 0.34 - (ly - 40) / 60 + NB[i] * 0.3, x, y) });
    for (let n = 0; n < 620; n++) {
      const a = h2(n, 1) * TAU, q = Math.sqrt(h2(n, 2));
      const high = n > 430;
      const x = high ? 30 + Math.cos(a) * q * 13 : 31 + Math.cos(a) * q * 22;
      const y = high ? 35 + Math.sin(a) * q * 7 : 40 + Math.sin(a) * q * 10.2;
      const v = 0.64 - 0.25 * (x - 31) / 23 - 0.28 * (y - 40) / 11 + (h2(n, 3) - 0.5) * 0.42 + (high ? 0.06 : 0);
      const c = r[Math.max(1, Math.min(r.length - 1, Math.round(v * (r.length - 1))))];
      const X = Math.round(P(x)), Y = Math.round(P(y)), d = h2(n, 4) > 0.5 ? 1 : -1;
      for (let k = -1; k <= 1; k++) {
        const j = (Y + (k > 0 ? d : 0)) * S + X + k;
        T[j] = c;
        T[j + S] = mix(c, hex("#5c1c10"), 0.4);
      }
      bb(X - 2, Y - 2, X + 2, Y + 3);
    }
  }, "#5c1c10", false);
  const saus = (x, y) => make(() => {
    ell(x, y + 1, 5, 3.6, RED, { v: 0.14 });
    ell(x, y, 5, 3.2, RED, { t: grain });
    ell(x, y, 3.3, 2, PINK, { t: stone });
    for (const [dx, dy] of [[-1.4, -0.4], [1.2, 0], [-0.2, 0.9], [0.8, -0.8]]) dot(x + dx, y + dy, "#fffaec", 2);
    dot(x - 0.2, y + 0.1, "#a81e2e", 2);
    line(x - 4, y - 1, x - 2, y - 2.4, "#ff8a6a", 1);
  }, "#560c1e");
  const shrimp = (x, y, dir) => make(() => {
    const p = [];
    for (let i = 0; i <= 10; i++) {
      const a = -0.2 - i * 0.35;
      p.push([x + dir * Math.cos(a) * 6, y + Math.sin(a) * 5]);
    }
    curve(p, 3.3, 1.5, PRAWN, { t: grain });
    poly([[p[10][0], p[10][1]], [p[10][0] + dir * 5, p[10][1] - 1.4], [p[10][0] + dir * 2.6, p[10][1] + 1]], RED, { t: grain });
    poly([[p[10][0], p[10][1]], [p[10][0] + dir * 3.4, p[10][1] + 4.2], [p[10][0] + dir * 0.6, p[10][1] + 1.6]], RED, { v: 0.45 });
    for (let i = 1; i < 10; i += 2) {
      const a = -0.2 - i * 0.35;
      for (let k = 3.4; k <= 8.4; k += 0.4) {
        const rx = x + dir * Math.cos(a) * k, ry = y + Math.sin(a) * k * 0.86;
        const X = Math.round(P(rx)), Y = Math.round(P(ry));
        if (T[Y * S + X]) { T[Y * S + X] = hex("#d8482c"); T[Y * S + X + 1] = hex("#ffc8a8"); }
      }
    }
    dot(x + dir * 5, y - 2, "#251728", 3);
  }, "#6a1810");
  const toppings = [saus(14, 40), shrimp(26, 34, 1), saus(43, 36), shrimp(39, 46, -1), saus(24, 46)];
  const peppers = make(() => {
    for (const [x, y] of [[15, 34], [34, 29], [33, 40], [48, 43], [32, 50], [19, 49]]) {
      poly([[x - 2.6, y], [x, y - 2.6], [x + 3.2, y - 1], [x + 1, y + 2.6]], GREEN, { t: grain });
      line(x - 1.4, y - 0.4, x + 0.2, y - 1.8, "#dcf8a8", 2);
    }
    for (const [x, y] of [[21, 39], [37, 34], [29, 43], [46, 47], [12, 45], [38, 52]]) { dot(x, y, "#62b84e", 2); dot(x + 0.8, y + 0.5, "#23653a", 2); }
  }, "#0e2a22");

  function draw(f, t, ph) {
    put(pan);
    put(body);
    put(lip);
    for (let a = 3.5; a < 4.6; a += 0.04) dot(31 + Math.cos(a) * 26, 41 + Math.sin(a) * 12.6, "#a49abc", 2);
    put(rice);
    for (const s of toppings) put(s);
    put(peppers);
  }

  function over(f, t, ph) {
    // ふつふつ
    for (let i = 0; i < 6; i++) {
      const u = (f + i * 8) % 16;
      const [x, y] = [[11, 44], [21, 30], [35, 36], [50, 39], [42, 51], [30, 43]][i];
      if (u < 4) { dot(x, y, "#ffba50", 4); dot(x + 0.4, y - 0.3, "#fff09a", 2); }
      else if (u < 8) {
        for (let a = 0; a < TAU; a += 0.5) dot(x + Math.cos(a) * 1.4, y - 0.4 + Math.sin(a) * 1.1, a > 3.2 ? "#fff09a" : "#ffba50", 2);
        dot(x + 1, y - 2.4, "#ffcb3d", 2);
      }
    }
    // 湯気
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 40; k++) {
        const u = (k / 40 + t * 2 + i * 0.33) % 1;
        const x = 16 + i * 14 + Math.sin(u * 7 - ph + i * 2) * 2, y = 25 - u * 20;
        dot(x, y, u > 0.6 ? "#b6bcd6" : "#d8def0", u > 0.8 || u < 0.1 ? 2 : 3);
        if (u > 0.1 && u < 0.5) dot(x + 0.5, y, "#ffffff", 2);
      }
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jambalaya_hi;
},
function(){
const dyer_indigo_hi = (() => {
  // 藍染め職人　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);
  const wood = (i, x, y) => (Math.sin(y * 1.3 + NB[i] * 9 + x * 0.05) > 0.74 ? -0.16 : NA[i] * 0.07);
  const weave = (i, x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : NA[i] * 0.04);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const INDIGO = "#0c0d24 #121437 #1d2257 #2b347c #3f4ea3 #6877c8 #9ca8e8";
  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";
  const SKIN = "#7c3c38 #a85a48 #d08064 #eea882 #ffc9a0 #ffe4c6 #fff4e6";
  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  // 布の色: 緑から藍へ
  const TONES = ["#10382c #1d5a3c #2f8450 #4fae64 #80d07c", "#0e343c #16545a #1f7a76 #34a090 #66c4aa", "#0e2444 #163c68 #1f5890 #3078b4 #58a0d4",
    "#101848 #1a2868 #263c94 #3454b8 #5478d8", "#0a0e2c #121a48 #1c286c #283a90 #3c54b0"];
  const DYED = "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6 #92c8ff";
  const POT = "#1c0c08 #2c1410 #4a2418 #6e3820 #96512a #bd7438 #e0a060";
  const linen = (i, x, y) => weave(i, x, y) + (NB[i] < -0.3 ? -0.08 : 0);
  const shirt = make(() => {
    poly([[20, 24], [44, 24], [50, 48], [14, 48]], CREAM, { t: (i, x, y) => linen(i, x, y) + (Math.sin(x * 0.2 - y * 0.07) > 0.9 ? -0.14 : 0) });
    poly([[27, 24], [37, 24], [32, 33]], SKIN, { v: 0.55 });
    line(26, 24, 32, 34, "#2b347c", 3);
    line(38, 24, 32, 34, "#2b347c", 3);
    for (const [x, y, r] of [[23, 38, 1.6], [42, 33, 1.1], [39, 40, 0.8]]) ell(x, y, r, r, "#3f4ea3 #6877c8", { m: (lx, ly, v, px, py, i) => (NA[i] > 0.1 ? 0 : undefined) });
  });
  const head = make(() => {
    ell(32, 15, 9.5, 9, SKIN, { m: (lx, ly, v, x, y) => pick(R(SKIN), 0.3 + v * 0.55, x, y) });
  });
  const scarf = make(() => {
    ell(32, 9.5, 10.5, 5.5, INDIGO, { t: weave });
    poly([[22, 10], [42, 10], [42, 13], [22, 13]], INDIGO, { v: 0.45, t: weave });
    seg(41, 11, 46, 14, 2, 1, INDIGO, { t: weave });
    seg(41, 12, 44, 17, 1.4, 0.7, INDIGO);
    for (const x of [26, 32, 38]) for (let a = 0; a < TAU; a += 0.8) dot(x + Math.cos(a) * 1.5, 8.4 + Math.sin(a) * 1.3, "#d0eaff", 2);
  });
  const face = make(() => {
    for (const ex of [28.5, 35.5]) {
      ell(ex, 17.5, 1.2, 1.7, "#251728 #362c48");
      dot(ex - 0.4, 16.7, "#ffffff", 2);
      line(ex - 1.6, 14.8, ex + 1.4, 14.6, "#4a2418", 2);
      ell(ex < 32 ? 25.6 : 38.4, 20, 1.9, 1.1, "#ec8b98 #ffb2b8", { v: 0.4 });
    }
    dot(32, 19, "#d08064", 2);
    for (let k = -2; k <= 2; k += 0.4) dot(32 + k, 21.6 - k * k * 0.16, "#a81e2e", 2);
  }, "#d08064", false);
  const vat = make(() => {
    ell(32, 54, 21, 11, POT, { t: (i, x, y) => stone(i) * 0.5 + (Math.sin(x * 0.11 + NB[i] * 4) > 0.93 ? 0.12 : 0) });
    for (let a = 0.35; a < 2.8; a += 0.025) {
      dot(32 + Math.cos(a) * 20, 49 + Math.sin(a) * 9, "#1c0c08", 2);
      dot(32 + Math.cos(a) * 20, 49.9 + Math.sin(a) * 9, "#bd7438", 1);
    }
  });
  const rim = make(() => {
    ell(32, 45, 19, 5.5, WOOD, { t: wood });
    ell(32, 45.5, 15.5, 3.6, INDIGO, { m: (lx, ly, v, x, y) => pick(R(INDIGO), 0.3 + (ly - 45.5) * 0.06 + (Math.sin(Math.hypot((lx - 32) / 2.2, ly - 45.5) * 2.4) > 0.7 ? 0.2 : 0), x, y) });
  });

  function draw(f, t, ph) {
    let lift, tone;
    if (t < 0.25) { lift = t / 0.25; tone = 0; }
    else if (t < 0.85) { lift = 1; tone = Math.min(4, Math.floor((t - 0.25) / 0.11)); }
    else { lift = 1 - (t - 0.85) / 0.15; tone = 4; }
    const c = R(TONES[tone]);
    const hy = 42 - lift * 14;
    const tw = lift > 0.99 ? Math.sin(ph * 4) : 0;
    put(shirt);
    put(head);
    put(face);
    put(scarf);
    put(vat);
    put(rim);
    for (let i = 0; i < 3; i++) {
      const u = (t * 3 + i / 3) % 1;
      for (let k = -1; k <= 1; k += 2) line(22 + i * 10 + k * (0.6 + u * 2.4), 45.2 + (i % 2), 22 + i * 10 + k * (1.6 + u * 3), 45.2 + (i % 2), "#6877c8", 2);
    }
    line(17, 55, 21.6, 59.6, "#e0a060", 3);
    // 引き上げる布
    g(() => {
      area(21, hy, 43, 46, (lx, ly, x, y, i) => {
        if (ly < hy || ly > 45.4) return 0;
        const u = (ly - hy) / (46 - hy);
        const half = 9 - 4 * Math.sin(u * Math.PI) + u, d = lx - 32;
        if (Math.abs(d) > half) return 0;
        const v = 0.52 + Math.sin(d * 1.1 + u * 5 + tw) * 0.34 - d * 0.012 + weave(i, x, y);
        return pick(c, v, x, y);
      });
    });
    // 青く染まった腕と手
    g(() => {
      seg(19, 28, 14, 36, 3.6, 3, CREAM, { t: linen });
      seg(45, 28, 50, 36, 3.6, 3, CREAM, { t: linen });
    });
    g(() => {
      seg(14, 36, 23 + tw, hy + 1, 2.6, 2.4, DYED, { t: grain });
      seg(50, 36, 41 - tw, hy + 1, 2.6, 2.4, DYED, { t: grain });
    });
    for (const [hx, s] of [[23 + tw, 1], [41 - tw, -1]]) {
      g(() => {
        ell(hx, hy, 3.6, 3.4, DYED, { t: grain });
        for (let k = 0; k < 3; k++) seg(hx + s * 0.6, hy - 1.6 + k * 1.7, hx + s * 3.6, hy - 1.4 + k * 1.7, 0.85, 0.75, DYED);
      });
    }
    line(12.6, 34.6, 16.6, 37.2, "#b08c70", 3);
    line(47.4, 37.2, 51.4, 34.6, "#b08c70", 3);
  }

  function over(f, t, ph) {
    const lift = t < 0.25 ? t / 0.25 : t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    if (lift <= 0.3) return;
    const tone = t < 0.25 ? 0 : t < 0.85 ? Math.min(4, Math.floor((t - 0.25) / 0.11)) : 4;
    const c = TONES[tone].split(" ");
    const hy = 42 - lift * 14;
    // 滴
    for (let i = 0; i < 4; i++) {
      const u = (t * 6 + i * 0.27) % 1;
      const x = [24, 39, 28, 43][i], y = hy + 4 + u * u * (43 - hy - 4);
      dot(x, y, c[3], 3);
      dot(x, y - 0.9, c[4], 2);
      dot(x, y - 1.7, c[4], 1);
      dot(x + 0.5, y + 0.3, c[2], 2);
      dot(x - 0.2, y - 0.2, "#e4f6ff", 1);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dyer_indigo_hi;
},
function(){
const elephant_toothpaste_hi = (() => {
  // 泡が噴き出す実験　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const SKY = "#2c5080 #3d6ea8 #5b95cc #82bce8 #aedcf8 #e4f6ff #ffffff";

  const HUES = ["#8c1c38 #c8324a #f4607a #ffb0b8 #ffe4e8", "#94480e #d0701c #ffa030 #ffd890 #fff2d8", "#8c6c0c #c8a018 #ffd83c #fff6a0 #fffde0",
    "#186434 #2c944a #5cd068 #b8f4a8 #e8ffe0", "#164878 #2470b8 #48acec #b0e4ff #e4f8ff", "#502880 #7844b0 #b074e4 #e4c0ff #f8ecff"];
  // 細かい気泡の粒
  const foam = (i) => NB[i] * 0.3 + (NA[i] > 0.4 ? 0.22 : NA[i] < -0.43 ? -0.18 : 0);
  const puff = (x, y, r, k) => {
    const c = HUES[((k % 6) + 6) % 6];
    g(() => {
      ell(x, y, r, r * 0.9, c, { t: foam });
      ell(x + r * 0.55, y - r * 0.25, r * 0.5, r * 0.46, c, { t: foam });
      ell(x - r * 0.5, y + r * 0.3, r * 0.44, r * 0.4, c, { t: foam });
    }, "#6a3a6e");
    dot(x - r * 0.4, y - r * 0.45, "#ffffff", 3);
    dot(x - r * 0.1, y - r * 0.62, "#ffffff", 2);
    dot(x + r * 0.55, y - r * 0.4, "#ffffff", 2);
  };
  const GLASS = "#3d6ea8 #5b95cc #70a8d8 #98ccf0 #aedcf8 #d0f0ff #e4f6ff";
  const flask = make(() => {
    poly([[27, 33], [38, 33], [38, 42], [52, 61], [13, 61], [27, 42]], GLASS, {
      m: (lx, ly, v, x, y) => pick(R(GLASS), (lx < 25 ? 0.88 : lx > 42 ? 0.36 : 0.66) - (ly > 58 ? 0.22 : 0), x, y)
    });
  });
  const neck = make(() => {
    rect(24.6, 30.6, 16.8, 3.4, SKY, { m: (lx, ly, v, x, y) => pick(R(SKY), ly < 31.6 ? 0.95 : 0.85 - (lx - 24.6) / 26, x, y) });
  }, "#3d6ea8");

  function draw(f, t, ph) {
    // 泡の柱（下から上へ流れる）
    const flow = t * 6;
    const step = Math.floor(flow), frac = flow - step;
    for (let i = 6; i >= 0; i--) {
      const h = i + frac;
      const y = 33 - h * 3.6;
      const sw = Math.sin(h * 1.9) * (1 + h * 0.4);
      puff(32 + sw, y, 6.5 + Math.min(h, 3) * 0.5 - Math.max(0, h - 5) * 1.6, i - step);
    }
    puff(21 - frac, 17 + frac * 4, 3.8, 1 - step);
    puff(44 + frac, 14 + frac * 5, 3.4, 4 - step);
    put(flask);
    // 中の虹色の泡
    const hues = HUES.map(R);
    area(16, 36, 49, 59.6, (lx, ly, x, y, i) => {
      if (ly < 36 || ly > 59.4) return 0;
      const half = ly < 42 ? 4 : 4 + (ly - 42) * 0.68, d = lx - 32.5;
      if (Math.abs(d) > half) return 0;
      const band = (ly + flow * 4 + Math.sin(lx * 0.5) * 1.5) / 4;
      const b = hues[Math.floor(band) % 6];
      const v = 0.56 - d / half * 0.22 + foam(i) * 0.6 + (band % 1 < 0.14 ? 0.18 : 0) - (Math.abs(d) > half - 1 ? 0.2 : 0);
      return pick(b, v, x, y);
    });
    line(28.2, 34.4, 28.2, 43, "#ffffff", 3);
    line(27.4, 44, 17.6, 57.4, "#ffffff", 3);
    dot(16.4, 59, "#ffffff", 3);
    line(44.6, 51.4, 48.6, 57, "#d0f0ff", 2);
    for (const y of [47, 52, 56]) { line(38, y, 42.4, y, "#ffffff", 2); line(39.6, y + 2.4, 42.4, y + 2.4, "#ffffff", 1); }
    put(neck);
    // あふれて垂れる泡
    const d = 0.5 - 0.5 * Math.cos(ph);
    g(() => {
      seg(27, 33, 24, 41 + d * 6, 3, 2, HUES[0], { t: foam });
      ell(24, 41.6 + d * 6, 2.4, 2.4, HUES[0], { t: foam });
      seg(39, 33, 43, 39 + (1 - d) * 7, 3, 2, HUES[4], { t: foam });
      ell(43, 39.6 + (1 - d) * 7, 2.4, 2.4, HUES[4], { t: foam });
    }, "#6a3a6e");
    // 台にたまる泡
    const pool = [[10, 58, 4.5], [56, 58, 4.5], [16, 56.8, 5.5], [50, 56.8, 5.5], [23, 59, 4], [43, 59, 4]];
    pool.forEach(([x, y, r], i) => puff(x, y - Math.sin(ph * 2 + i), r, i + 2));
  }

  function over(f, t, ph) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i / 4) % 1;
      const x = 32 + (i % 2 ? 1 : -1) * (10 + u * 16), y = 18 - Math.sin(u * Math.PI) * 10 + u * 16;
      const c = HUES[i].split(" ");
      for (let a = 0; a < TAU; a += 0.45) dot(x + Math.cos(a) * 1.2, y + Math.sin(a) * 1.2, c[a < 3 ? 1 : 2], 2);
      dot(x, y, c[3], 3);
      dot(x - 0.4, y - 0.4, "#ffffff", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elephant_toothpaste_hi;
},
function(){
const powder_medicine_paper_hi = (() => {
  // 薬包紙の粉薬　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function spark(x, y, r, c) {
    const u = 1 / Z, n = Math.round(r * Z);
    dot(x, y, "#ffffff", 3);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.6 ? c : "#ffffff";
      dot(x - k * u, y, col, 1); dot(x + k * u, y, col, 1); dot(x, y - k * u, col, 1); dot(x, y + k * u, col, 1);
    }
    for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a * u, y + b * u, c, 1);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const SHEET = "#7a7ca4 #9a9cc0 #c4c8e0 #e2e6f4 #f6f7fe #ffffff";
  const DUST = "#8a6418 #c89c30 #e8c450 #fbe176 #fff2a8 #fffbd8";
  const fiber = (i, x, y) => NA[y * S + (x >> 2)] * 0.07 + NB[i] * 0.05;
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  // 折り目（影の線と光の線）
  const crease = (x0, y0, x1, y1) => {
    line(x0, y0, x1, y1, "#c4c8e0", 1);
    line(x0, y0 + 0.45, x1, y1 + 0.45, "#ffffff", 1);
  };
  const base = make(() => {
    poly([[34, 17], [62, 37], [51, 61], [17, 61], [6, 37]], SHEET, { m: (lx, ly, v, x, y, i) => pick(R(SHEET), 0.76 - (lx - 34) * 0.004 - (ly - 38) * 0.005 + fiber(i, x, y), x, y) });
    crease(34, 20, 34, 40);
    crease(10, 38, 30, 46);
    crease(58, 38, 38, 46);
    crease(19, 58, 30, 48);
    crease(49, 58, 38, 48);
  });

  function draw(f, t, ph) {
    const u = (t + 0.45) % 1;
    const open = ease(u / 0.25) * (1 - ease((u - 0.82) / 0.16));
    put(base);
    // 粉の小山
    const slump = open * (0.5 - 0.5 * Math.cos(ph * 3));
    const grit = (i) => (NA[i] > 0.34 ? 0.22 : NA[i] < -0.36 ? -0.18 : NA[i] * 0.1);
    g(() => {
      ell(34, 49, 17 + slump * 1.5, 7, DUST, { t: grit });
      poly([[19, 48], [28, 39 + slump * 2], [32, 33.4 + slump * 2], [36, 33.4 + slump * 2], [41, 40 + slump], [49, 48]], DUST, {
        m: (lx, ly, v, x, y, i) => pick(R(DUST), 0.9 - (lx - 22) / 38 + grit(i) + NB[i] * 0.14, x, y)
      });
      for (const [x, y] of [[26, 49], [33, 53], [42, 50], [38, 44], [29, 44], [23, 52], [46, 52]]) { ell(x, y, 1.1, 0.8, DUST, { v: 0.4 }); dot(x - 0.3, y - 0.5, "#fffbd8", 2); }
    }, "#8a6418");
    for (const [x, y] of [[29, 40], [33, 37], [25, 50], [32, 46], [20, 49]]) dot(x, y, "#fffbd8", 2);
    // 開く折り返し（上・左右）
    const tip = 40 - open * 33;
    g(() => {
      const shade = { t: fiber };
      if (tip > 17) {
        poly([[34, 17], [62, 37], [34, tip + 10], [6, 37]], SHEET, { m: (lx, ly, v, x, y, i) => pick(R(SHEET), 0.62 + (lx < 34 ? 0.14 : -0.02) - (ly - 30) * 0.004 + fiber(i, x, y), x, y) });
        crease(34, 18, 34, tip + 9);
      } else {
        poly([[34, 17], [23, 25], [34, tip], [45, 25]], SHEET, shade);
        crease(34, tip + 2, 34, 17);
      }
    });
    if (tip <= 17) line(24, 25, 44, 25, "#c4c8e0", 2);
    const side = 1 - open;
    g(() => {
      poly([[6, 37], [17, 61], [10 + side * 27, 60 - side * 10], [4 + side * 29, 45 - side * 5]], SHEET, { t: fiber });
      poly([[62, 37], [51, 61], [58 - side * 27, 60 - side * 10], [64 - side * 29, 45 - side * 5]], SHEET, { m: (lx, ly, v, x, y, i) => pick(R(SHEET), 0.5 - (ly - 45) * 0.008 + fiber(i, x, y), x, y) });
    });
  }

  function over(f, t, ph) {
    const u = (t + 0.45) % 1;
    const open = ease(u / 0.25) * (1 - ease((u - 0.82) / 0.16));
    if (open > 0.8) {
      // さらりと崩れる粒
      for (let i = 0; i < 7; i++) {
        const w = (u * 4 + i / 7) % 1;
        const s = i % 2 ? 1 : -1;
        const x = 34 + s * (3 + w * (10 + i)), y = 37 + w * w * (15 + (i % 3) * 2);
        dot(x, y, "#c89c30", 3);
        dot(x - 0.2, y - 0.5, "#fbe176", 2);
        dot(x - s * 0.9, y - 1.3, "#e8c450", 1);
      }
    }
    if (open > 0.9 && f % 16 < 8) spark(52, 24, f % 16 < 4 ? 2.4 : 1.4, "#ffcb3d");
    if (open > 0.9 && (f + 8) % 16 < 8) spark(13, 18, 2.2, "#ffcb3d");
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return powder_medicine_paper_hi;
},
function(){
const fang_smile_hi = (() => {
  // 八重歯の笑顔の口　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function spark(x, y, r, c) {
    const u = 1 / Z, n = Math.round(r * Z);
    dot(x, y, "#ffffff", 3);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.6 ? c : "#ffffff";
      dot(x - k * u, y, col, 1); dot(x + k * u, y, col, 1); dot(x, y - k * u, col, 1); dot(x, y + k * u, col, 1);
    }
    for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a * u, y + b * u, c, 1);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }

  const LIP = "#7a2438 #99465e #b84860 #c85470 #e4707e #ff9aa0 #ffd0d0";
  const DEEP = "#1c0410 #3a0c20 #54102a #6e1830 #8a2a40";
  const TOOTH = "#9a9cc0 #b6bcd6 #d8def0 #f2f4fc #ffffff";
  const TONGUE = "#99465e #c86478 #ec8b98 #ffb2b8 #ffd8d6";
  const pores = (i) => NA[i] * 0.05;

  function draw(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph * 2);
    const h = 15 + o * 7;
    const top = 24 - o * 2;
    const up = x => top - Math.pow(Math.abs(x - 34) / 27, 2) * 8;
    const low = x => top - 8 + (h + 12) * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2)));
    const lip = R(LIP), deep = R(DEEP), tooth = R(TOOTH), tongue = R(TONGUE);
    // 唇
    g(() => {
      area(7, 8, 61, 54, (lx, ly, x, y, i) => {
        if (lx < 7 || lx > 61) return 0;
        const d = Math.abs(lx - 34);
        const a = up(lx) - 3 - (d < 12 ? 2 * Math.sin((d / 12) * Math.PI) : 0);
        const b = low(lx) + 4;
        if (ly < a || ly > b) return 0;
        const upper = ly < up(lx);
        let v;
        if (upper) v = 0.74 - (ly - a) * 0.09 - (lx - 34) * 0.006;
        else {
          const k = (ly - low(lx)) / 4;
          v = 0.5 + Math.sin(Math.max(0, Math.min(1, k)) * Math.PI) * 0.26 - k * 0.14 - (lx - 34) * 0.006;
          if (k > 0.3 && k < 0.55 && lx > 22 && lx < 34) v += 0.24;
        }
        if (ly < a + 0.9) v += 0.16;
        if (Math.sin(lx * 2.3 + NB[i] * 4) > 0.93) v -= 0.08;
        return pick(lip, v, x, y);
      });
    }, "#4a1428");
    g(() => {
      area(10, 14, 58, 48, (lx, ly, x, y) => {
        if (lx < 10 || lx > 58 || ly < up(lx) || ly > low(lx)) return 0;
        return pick(deep, 0.12 + (ly - up(lx)) / (h + 6) * 0.7 - (ly < up(lx) + 2 ? 0.1 : 0), x, y);
      });
    }, "#1c0410");
    // 舌
    const cy = top + h - 1, ry = 8 + o * 2;
    area(18, cy - ry, 50, cy + ry, (lx, ly, x, y, i) => {
      const nx = (lx - 34) / 16, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1 || ly > low(lx) - 0.5 || ly < up(lx)) return 0;
      let v = 0.56 - 0.2 * nx - 0.22 * ny + (ny < -0.66 ? 0.22 : 0) + (NA[i] > 0.36 ? 0.14 : NA[i] * 0.06);
      if (Math.abs(lx - 34) < 0.6 && ly > cy - ry + 3.4) v -= 0.22;
      return pick(tongue, v, x, y);
    });
    // 上の歯と歯ぐき
    area(11, 14, 57, 34, (lx, ly, x, y, i) => {
      if (lx < 11 || lx > 57) return 0;
      const a = up(lx), d = ly - a;
      const cell = (lx - 34 + 70.3) % 7;
      const len = (Math.abs(lx - 34) > 20 ? 4 : 7) - (cell < 1 ? (1 - cell) * 0.9 : cell > 6 ? (cell - 6) * 0.9 : 0);
      if (d < 0 || d > len || ly > low(lx)) return 0;
      if (d < 1.1 - Math.sin(cell / 7 * Math.PI) * 0.7) return pick(tongue, 0.3, x, y);
      if (cell < 0.45) return pick(tooth, 0.22, x, y);
      return pick(tooth, 0.96 - (cell > 5.6 ? 0.3 : 0) - (d > len - 1 ? 0.24 : 0) - (Math.abs(lx - 34) > 19 ? 0.22 : 0) + pores(i), x, y);
    });
    line(11.6, up(11) + 4.4, 18, up(18) + 4.6, "#9a9cc0", 1);
    // 八重歯
    const fy = up(45) + 5;
    g(() => {
      poly([[41, fy - 1], [49, fy - 2], [47, fy + 4.6], [45.4, fy + 8], [44, fy + 6.4]], TOOTH, {
        m: (lx, ly, v, x, y) => pick(tooth, lx > 46.6 ? 0.5 : lx < 43.6 ? 0.82 : 1, x, y)
      });
    }, "#6a5a86");
    dot(43.6, fy + 0.6, "#ffffff", 3);
    // 下の歯
    area(19, 30, 49, 48, (lx, ly, x, y) => {
      if (lx < 19 || lx > 49) return 0;
      const b = low(lx), d = b - ly;
      const cell = (lx + 60) % 5;
      if (d < 0 || d > 2.3 - (cell < 0.8 ? 0.8 - cell : cell > 4.2 ? cell - 4.2 : 0)) return 0;
      return pick(tooth, cell < 0.4 ? 0.25 : 0.78 - (d < 0.8 ? 0.22 : 0), x, y);
    });
    // 口角
    for (const s of [-1, 1]) {
      line(34 + s * 27, up(61) - 1, 34 + s * 29, up(61) - 5, "#99465e", 3);
      line(34 + s * 29, up(61) - 5, 34 + s * 29.6, up(61) - 3.4, "#99465e", 2);
    }
  }

  function over(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph * 2);
    const h = 15 + o * 7, top = 24 - o * 2;
    // ほおの照れ線
    for (const s of [-1, 1]) {
      const bx = 34 + s * 22, by = top + h + 7;
      for (let k = -1; k <= 1; k++) line(bx + k * 4, by - 2, bx + k * 4 - 2, by + 2, "#ff8a9a", 3);
    }
    const fy = top - Math.pow(11 / 27, 2) * 8 + 5;
    if (f % 24 < 12) spark(49, fy + 2, f % 24 < 3 || f % 24 > 8 ? 2.2 : 4.2, "#ffd83c");
    if ((f + 12) % 24 < 8) spark(17, top - 1, 2.4, "#ffd83c");
    line(13.6, top - 8.6, 16, top - 9.6, "#ffffff", 2);
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fang_smile_hi;
},
function(){
const rubber_band_gun_hi = (() => {
  // 輪ゴム鉄砲　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const wood = (i, x, y) => (Math.sin(y * 1.3 + NB[i] * 9 + x * 0.05) > 0.74 ? -0.16 : NA[i] * 0.07);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function spark(x, y, r, c) {
    const u = 1 / Z, n = Math.round(r * Z);
    dot(x, y, "#ffffff", 3);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.6 ? c : "#ffffff";
      dot(x - k * u, y, col, 1); dot(x + k * u, y, col, 1); dot(x, y - k * u, col, 1); dot(x, y + k * u, col, 1);
    }
    for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a * u, y + b * u, c, 1);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const GREEN = "#0e2a22 #163f2c #23653a #3a8f45 #62b84e #a6e070 #dcf8a8";
  const BLUE = "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6 #92c8ff #d0eaff";
  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";

  const TIMBER = "#5e3a2c #8a5c3c #b07e50 #d2a46a #eac68a #fae4b0 #fff6da";
  const RING_Y = "#8a5412 #b87a18 #e2a526 #ffcb3d #fff09a";
  const grip = make(() => {
    poly([[11, 31], [27, 31], [19, 58], [5, 56]], TIMBER, { m: (lx, ly, v, x, y, i) => pick(R(TIMBER), 0.72 - (lx + ly * 0.35 - 26) * 0.03 + wood(i, y, x), x, y) });
    line(19, 33, 12, 56.4, "#5e3a2c", 3);
    line(19.8, 33, 12.8, 56.4, "#fae4b0", 1);
    line(14, 35, 9, 53, "#fff6da", 2);
  });
  const bar = (x1, y) => make(() => {
    seg(9, y, x1, y, 2.6, 2.6, TIMBER, { t: (i, x, py) => wood(i, x, py) * 0.9 });
    line(10, y - 1.2, x1 - 1, y - 1.2, "#fff6da", 1);
    ell(x1 + 0.6, y, 1.2, 2, TIMBER, { v: 0.4 });
  });
  const upper = bar(56, 27), lower = bar(48, 33);
  const bands = make(() => {
    for (const [x, h, c] of [[14, 13, RED], [40, 12, BLUE]]) {
      for (let k = 0; k < 3; k++) seg(x + k * 2, 24, x + k * 2 + 1, 24 + h, 0.85, 0.85, c);
    }
  });
  const wraps = make(() => {
    for (const y of [46, 49]) seg(8, y, 20.6, y + 3, 1.2, 1.2, GREEN, { t: grain });
  });
  const loop = (cx, cy, rx, ry, c) => {
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * TAU;
      ell(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1.15, 1.15, c);
    }
  };
  const spare1 = make(() => { loop(39, 52, 9, 4.5, RED); }, "#560c1e");
  const spare2 = make(() => { loop(52, 49, 8, 4.5, BLUE); }, "#141844");

  function draw(f, t, ph) {
    const fire = t >= 0.35 && t < 0.75;
    const kick = t >= 0.35 && t < 0.45 ? 2 : 0;
    const dx = Math.round(-kick * Z);
    put(grip, dx);
    const pull = t >= 0.28 && t < 0.5 ? 3 : 0;
    g(() => {
      seg(30 - kick - pull, 34, 27 - kick - pull, 44, 1.8, 1.8, WOOD, { t: wood });
      ell(27 - kick - pull, 44.4, 1.9, 1.9, WOOD);
    });
    put(upper, dx);
    put(lower, dx);
    put(bands, dx);
    put(wraps, dx);
    if (!fire) {
      const load = t >= 0.75 ? (t - 0.75) / 0.25 : 1;
      const dy = (1 - load) * -10;
      g(() => {
        seg(10 - kick, 20 + dy, 57 - kick, 23 + dy, 1.1, 1.1, RING_Y);
        seg(57 - kick, 23 + dy, 58 - kick, 30 + dy, 1.1, 1.1, RING_Y);
      }, "#5a3208");
      g(() => {
        rect(8 - kick, 19 + dy, 4, 6, WOOD, { t: wood });
        line(8.6 - kick, 22 + dy, 11.6 - kick, 22 + dy, "#a7abc0", 2);
      });
    } else {
      const u = (t - 0.35) / 0.4;
      g(() => { loop(54 + u * 2, 24 - u * 9, 3 + u * 1.5, 9 - u * 2, RING_Y); }, "#5a3208");
    }
    put(spare1);
    put(spare2);
  }

  function over(f, t, ph) {
    if (t < 0.35 || t >= 0.75) return;
    const u = (t - 0.35) / 0.4;
    for (let k = 0; k < 3; k++) {
      for (let x = 0; x <= 8; x += 0.5) dot(40 + u * 8 + x, 11 + k * 4 - u * 8, x > 5 ? "#92c8ff" : x > 2 ? "#4f93e6" : "#3465c4", x > 2 ? 2 : 1);
    }
    if (u < 0.3) spark(60, 33, 3.2, "#ffa030");
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rubber_band_gun_hi;
}
]);
