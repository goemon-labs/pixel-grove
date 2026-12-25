window.pixelBatch("4741-hi",[
function(){
const neck_fan_hi = (() => {
  // 首かけ扇風機　12fps・48コマ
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

  const WHITE = "#6e7298 #8f93b4 #b6bcd6 #d8def0 #f2f4fc #ffffff";

  const SHELL = "#2a4c78 #4a7ca8 #6ea8cc #98cce4 #c4e8f4 #ecfbff #ffffff";
  const path = bez([14, 30], [5, 65], [63, 65], [54, 30], 36);
  const gloss = (i) => NA[i] * 0.04;
  const band = make(() => { curve(path, 6.6, 6.6, SHELL, { t: gloss }); });
  const trim = make(() => {
    for (let i = 2; i <= 34; i++) {
      const p = path[i];
      const nx = 34 - p[0], ny = 34 - p[1], l = Math.hypot(nx, ny) || 1;
      dot(p[0] + nx / l * 3, p[1] + ny / l * 3, "#4a7ca8", 2);
      dot(p[0] + nx / l * 3.6, p[1] + ny / l * 3.6, "#c4e8f4", 1);
      if (i % 3 === 0) dot(p[0] - nx / l * 2.6, p[1] - ny / l * 2.6, "#ecfbff", 3);
    }
  }, "#6ea8cc", false);
  const pods = make(() => {
    for (const x of [14, 54]) {
      ell(x, 29, 9, 9.5, SHELL, { t: gloss });
      ell(x, 27.5, 6.8, 5.8, SHELL, { v: 0.14 });
      ell(x, 27.5, 5.8, 4.8, "#141c38 #243a5c #34507c", { m: (lx, ly, v, px, py) => pick(R("#141c38 #243a5c #34507c"), (ly - 22) / 11, px, py) });
      for (let a = 3.3; a < 4.5; a += 0.08) dot(x + Math.cos(a) * 7.6, 29 + Math.sin(a) * 8, "#ffffff", 2);
    }
  }, "#1c2c4c");
  const button = make(() => {
    ell(34, 55.6, 4.2, 2.8, WHITE, { t: gloss });
    dot(34, 55.6, "#3465c4", 4);
    dot(33.6, 55.2, "#92c8ff", 2);
  }, "#3d6ea8");

  function draw(f, t, ph) {
    const by = Math.round(Math.sin(ph) * Z), bob = by / Z;
    put(band, 0, by);
    put(trim, 0, by);
    put(pods, 0, by);
    // 回る羽根と格子
    for (const [x, s] of [[14, -1], [54, 1]]) {
      const cy = 27.5 + bob;
      for (let k = 0; k < 3; k++) {
        const a = t * TAU * 4 + k * TAU / 3;
        poly([[x, cy], [x + Math.cos(a - 0.25) * 5, cy + Math.sin(a - 0.25) * 4], [x + Math.cos(a + 0.45) * 5, cy + Math.sin(a + 0.45) * 4]], "#6ea8cc #98cce4 #c4e8f4 #ecfbff");
      }
      for (let a = 0; a < TAU; a += 0.12) dot(x + Math.cos(a) * 3.9, cy + Math.sin(a) * 3.2, "#4a7ca8", 1);
      ell(x, cy, 1.8, 1.6, SHELL, { v: 0.9 });
      dot(x - 0.4, cy - 0.4, "#ffffff", 2);
      line(x - 5.6, cy + 0.4, x + 5.6, cy + 0.4, "#6ea8cc", 2);
      // 灯
      const on = (f + (s > 0 ? 6 : 0)) % 12 < 7;
      ell(x + s * 2.4, 36.4 + bob, 1.6, 1, on ? "#62b84e #a6ff70 #e8ffc8" : "#1c4428 #2c6a3a");
      if (on) dot(x + s * 2, 36 + bob, "#ffffff", 2);
    }
    put(button, 0, by);
  }

  function over(f, t, ph) {
    // 吹き上げる風
    for (const [x, s] of [[14, -1], [54, 1]]) {
      for (let j = 0; j < 3; j++) {
        const u = (t * 3 + j / 3 + (s > 0 ? 0.15 : 0)) % 1;
        const y0 = 20 - u * 10;
        for (let k = 0; k < 6.5; k += 0.35) {
          const xx = x + (j - 1) * 5 + Math.sin(k * 0.8 + j + (s > 0 ? 2 : 0)) * 1.3 + s * u * 2;
          dot(xx, y0 - k * (j === 1 ? 1 : 0.7), k > 3.6 ? "#aedcf8" : "#5b95cc", k > 1 && k < 5.4 ? 2 : 1);
        }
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
return neck_fan_hi;
},
function(){
const fruit_punch_bowl_hi = (() => {
  // フルーツポンチ　12fps・48コマ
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

  const CRYSTAL = "#3d6ea8 #5b95cc #82bce8 #aedcf8 #e4f6ff #ffffff";
  const JUICE = "#6a0c24 #8a1030 #a81634 #d8283e #f4485a #ff6a70 #ffa0a0";
  const LADLE = "#585874 #7d8098 #a7abc0 #d2d6e4 #f4f6ff";
  const bowlHalf = y => 27 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 30) / 27, 2)));
  const stem = make(() => {
    ell(33, 61, 13, 3, CRYSTAL, { m: (lx, ly, v, x, y) => pick(R(CRYSTAL), 0.82 - (lx - 20) / 40, x, y) });
    rect(29, 53, 9, 8, CRYSTAL, { m: (lx, ly, v, x, y) => pick(R(CRYSTAL), lx < 31 ? 0.9 : lx > 35.4 ? 0.26 : 0.55, x, y) });
    ell(33.5, 55.6, 5.6, 1.6, CRYSTAL, { v: 0.72 });
  });
  const bowl = make(() => {
    area(5, 27, 61, 55.6, (lx, ly, x, y) => {
      if (ly < 27 || ly > 55.4) return 0;
      const w = bowlHalf(ly), d = lx - 33;
      if (Math.abs(d) > w) return 0;
      return pick(R(CRYSTAL), d < -w + 3 ? 0.84 : d > w - 3 ? 0.36 : 0.62 - (ly - 27) * 0.004, x, y);
    });
  });
  const juice = make(() => {
    area(8, 31, 58, 52.6, (lx, ly, x, y, i) => {
      if (ly < 31 || ly > 52.4) return 0;
      const w = bowlHalf(ly) - 3, d = lx - 33;
      if (Math.abs(d) > w) return 0;
      const q = d / w;
      return pick(R(JUICE), 0.6 - q * 0.24 - (ly - 31) * 0.011 + NB[i] * 0.14 + (q < -0.72 ? 0.12 : 0), x, y);
    });
    ell(33, 31, bowlHalf(31) - 3, 4, JUICE, { m: (lx, ly, v, x, y) => pick(R(JUICE), (ly < 31 ? 0.62 : 0.78) + Math.sin(lx * 0.7 + ly * 1.8) * 0.08, x, y) });
  }, "#6a0c24", false);
  const ladle = make(() => {
    seg(40, 36, 55, 9, 1.6, 1.6, LADLE, { t: metal });
    seg(55, 9, 61, 11, 1.6, 1.4, LADLE, { t: metal });
  });
  // 果物の角切り（上・左・右の3面）
  const KINDS = ["#d8a018 #ffcb3d #fff09a #fffbd8", "#3a8f45 #8cd050 #d4f490 #f0ffc8", "#d0701c #ffa030 #ffd890 #fff0d0", "#c4b490 #f4ecd0 #ffffff #ffffff"];
  const FRUIT = [[16, 31, 0], [26, 34, 1], [42, 32, 2], [20, 43, 3], [35, 45, 0], [46, 41, 1], [30, 27, 3]];
  const cubes = FRUIT.map(([x, y, k], i) => make(() => {
    const c = KINDS[k];
    poly([[x - 4, y - 1], [x, y - 4], [x + 4, y - 2], [x, y + 1]], c, { v: 0.78, t: grain });
    poly([[x - 4, y - 1], [x, y + 1], [x, y + 5], [x - 4, y + 3]], c, { v: 0.45, t: grain });
    poly([[x, y + 1], [x + 4, y - 2], [x + 4, y + 2], [x, y + 5]], c, { v: 0.14, t: grain });
    line(x - 3.6, y - 0.9, x, y + 0.8, R(c)[R(c).length - 1] && c.split(" ")[3], 1);
    dot(x - 1.4, y - 2.2, "#ffffff", 2);
    if (k === 1) for (const [a, b] of [[-2, 1.6], [2, 1], [0, -1.6]]) { dot(x + a, y + b, "#251728", 2); }
    if (k === 2 || k === 0) for (const a of [-2.6, -1.2]) line(x + a, y + 0.6, x + a + 0.4, y + 2.6, c.split(" ")[2], 1);
  }, "#6a0c24"));
  const rim = make(() => {
    for (let x = 5; x <= 61; x += 0.4) {
      const nx = (x - 33) / 28.5;
      const y = 30 + 4.5 * Math.sqrt(Math.max(0, 1 - nx * nx));
      dot(x, y - 0.5, x < 30 ? "#ffffff" : "#e4f6ff", 2);
      dot(x, y + 0.4, x < 30 ? "#e4f6ff" : "#82bce8", 2);
    }
  }, "#3d6ea8", false);
  const knob = make(() => {
    ell(61, 13, 2.4, 3.4, LADLE, { t: metal });
    dot(60.2, 12, "#ffffff", 3);
  });

  function draw(f, t, ph) {
    put(stem);
    put(bowl);
    put(juice);
    put(ladle);
    FRUIT.forEach((q, i) => put(cubes[i], 0, Math.round(Math.sin(ph * 2 + i * 1.7) * 1.6 * Z)));
    put(rim);
    curve([[10, 39], [13, 45], [18, 50]], 0.9, 0.5, "#d8def0 #ffffff");
    dot(21, 52, "#ffffff", 3);
    line(52, 46, 56, 40, "#e4f6ff", 2);
    put(knob);
  }

  function over(f, t, ph) {
    // 昇る泡
    for (let i = 0; i < 6; i++) {
      const u = (t * 2 + i / 6) % 1;
      const x = 14 + i * 7 + Math.sin(u * 8 + i), y = 49 - u * 17;
      if (i % 2) {
        for (let a = 0; a < TAU; a += 0.7) dot(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1, "#ffc0c8", 1);
        dot(x - 0.4, y - 0.4, "#ffffff", 2);
      } else dot(x, y, "#ffc0c8", 3);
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
return fruit_punch_bowl_hi;
},
function(){
const moss_terrarium_hi = (() => {
  // ガラスのテラリウム　12fps・48コマ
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
  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";
  const WHITE = "#6e7298 #8f93b4 #b6bcd6 #d8def0 #f2f4fc #ffffff";
  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  const GLASS = "#7ab0d0 #a0d0e8 #c4e8f4 #d8f4fc #f0fcff";
  const MOSS = "#0e2a22 #163f2c #23653a #3a8f45 #62b84e #a6e070 #dcf8a8";
  const FRAME = "#0a0610 #221a30 #362c48 #504664 #766c8c #a49abc";
  const A = [34, 5], LT = [8, 24], RT = [60, 24], BL = [13, 52], BR = [55, 52], M = [24, 30], Q = [44, 30];
  const pane = make(() => {
    poly([A, RT, BR, BL, LT], GLASS, {
      m: (lx, ly, v, x, y) => {
        const d = (lx + ly) % 31;
        return pick(R(GLASS), d < 3 ? 0.95 : d > 5 && d < 6.2 ? 0.8 : lx > 46 ? 0.28 : 0.54 - (ly - 30) * 0.004, x, y);
      }
    });
    poly([A, M, Q], GLASS, { v: 0.76 });
  });
  const hill = make(() => {
    poly([[14, 46], [54, 46], [53, 51], [15, 51]], WOOD, { m: (lx, ly, v, x, y, i) => pick(R(WOOD), 0.3 + NB[i] * 0.4 + (NA[i] > 0.36 ? 0.24 : NA[i] < -0.38 ? -0.2 : 0), x, y) });
    const crest = x => 47 - Math.max(0, 1 - Math.pow((x - 28) / 18, 2)) * 13 - Math.max(0, 1 - Math.pow((x - 46) / 11, 2)) * 7;
    area(13, 33, 55, 47.4, (lx, ly, x, y, i) => {
      if (lx < 13 || lx > 55 || ly > 47.3) return 0;
      const top = crest(lx);
      if (ly < top) return 0;
      const d = ly - top;
      return pick(R(MOSS), 0.76 - d * 0.045 - (lx - 34) * 0.004 + NB[i] * 0.34 + (NA[i] > 0.34 ? 0.14 : NA[i] < -0.36 ? -0.16 : 0), x, y);
    });
    for (let n = 0; n < 90; n++) {
      const x = 14 + h2(n, 5) * 40, y = crest(x) + h2(n, 6) * h2(n, 7) * 6;
      if (y > 46) continue;
      dot(x, y - 0.3, h2(n, 8) > 0.5 ? "#a6e070" : "#62b84e", 2);
      dot(x + 0.4, y + 0.4, "#23653a", 1);
    }
  }, "#0e2a22");
  const stones = make(() => {
    ell(39, 45, 5, 3.6, WHITE, { t: stone });
    ell(46, 47, 3, 2.4, WHITE, { t: stone });
    ell(19, 46, 3.4, 2.6, CREAM, { t: stone });
  });
  const shroom = make(() => {
    rect(33.8, 36, 2.8, 6, CREAM, { m: (lx, ly, v, x, y) => pick(R(CREAM), 0.95 - (lx - 33.8) * 0.2, x, y) });
    ell(35.2, 36, 4.2, 2.8, RED, { m: (lx, ly) => (ly > 37.4 ? 0 : undefined) });
    dot(34, 34.6, "#ffffff", 3);
    dot(37, 35.8, "#ffffff", 2);
    dot(32.6, 36.2, "#ffffff", 2);
  });
  const cage = make(() => {
    const E = [[A, LT], [A, RT], [LT, BL], [RT, BR], [BL, BR], [A, M], [A, Q]];
    for (const [p, q] of E) seg(p[0], p[1], q[0], q[1], 1.2, 1.2, FRAME, { t: metal });
    line(LT[0], LT[1], M[0], M[1], "#362c48", 3);
    line(RT[0], RT[1], Q[0], Q[1], "#362c48", 3);
    seg(M[0], M[1], BL[0], BL[1], 0.6, 0.6, FRAME);
    seg(Q[0], Q[1], BR[0], BR[1], 0.6, 0.6, FRAME);
    line(M[0], M[1], Q[0], Q[1], "#362c48", 3);
  });
  const foot = make(() => {
    poly([[11, 51], [57, 51], [54, 59], [14, 59]], FRAME, { m: (lx, ly, v, x, y, i) => pick(R(FRAME), (ly < 52.4 ? 0.7 : ly > 57.4 ? 0.1 : 0.3) - (lx - 34) * 0.004 + metal(i, x, y), x, y) });
    rect(29, 54.4, 10, 3, GOLD, { t: metal });
    line(31, 55.8, 37, 55.8, "#8a5412", 1);
    ell(34, 5, 2.5, 2.5, GOLD, { t: metal });
    dot(33.2, 4.2, "#ffffff", 2);
  });

  function draw(f, t, ph) {
    put(pane);
    put(hill);
    for (const [x, y, l, k] of [[22, 37, 13, 0], [26, 35, 17, 1], [30, 36, 11, 2], [45, 41, 12, 3], [49, 42, 8, 4]]) {
      const s = Math.sin(ph + k * 0.9) * 3;
      const tip = x + s + (k % 2 ? 3 : -3);
      g(() => {
        curve([[x, y], [x + s * 0.15, y - l * 0.35], [x + s * 0.4, y - l * 0.65], [(x + s + tip) / 2, y - l * 0.86], [tip, y - l]], 1.25, 0.5, MOSS);
        curve([[x, y], [x - 1.4 + s * 0.2, y - l * 0.3], [x - 3 + s * 0.6, y - l * 0.5]], 0.8, 0.4, MOSS);
      }, "#163f2c");
    }
    put(stones);
    put(shroom);
    put(cage);
    put(foot);
  }

  function over(f, t, ph) {
    // つたう水滴
    for (const [x0, y0, x1, y1, o] of [[14, 24, 17, 46, 0], [52, 22, 49, 40, 0.5]]) {
      const u = (t + o) % 1;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u * u;
      dot(x, y + 0.2, "#4f93e6", 5);
      dot(x, y - 0.9, "#aedcf8", 3);
      dot(x, y - 1.7, "#ffffff", 2);
      dot(x + 0.3, y + 0.8, "#2a3f98", 3);
      dot(x - 0.3, y - 0.1, "#ffffff", 2);
      for (let k = 3; k < 7; k += 0.8) if (u > 0.2) dot(x, y - k, "#ffffff", 1);
    }
    line(12, 27, 18, 27, "#ffffff", 2);
    line(29, 11, 20, 18, "#ffffff", 2);
    if (f % 24 < 8) spark(52, 19, 2.4, "#aedcf8");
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
return moss_terrarium_hi;
},
function(){
const fencing_mask_hi = (() => {
  // フェンシングのマスク　12fps・48コマ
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

  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const BLUE = "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6 #92c8ff #d0eaff";
  const WHITE = "#6e7298 #8f93b4 #b6bcd6 #d8def0 #f2f4fc #ffffff";
  const BLACK = "#0a0610 #120c1c #221a30 #362c48 #504664 #766c8c #a49abc";

  const WIRE = "#504664 #585874 #7d8098 #a7abc0 #d2d6e4 #ffffff";
  const HOLE = "#0a0610 #120c1c #221a30 #362c48 #504664";
  const STEEL = "#3a3850 #585874 #7d8098 #a7abc0 #d2d6e4 #f4f6ff";
  const CX = 28;
  const bib = make(() => {
    poly([[CX - 15, 40], [CX + 15, 40], [CX + 19, 54], [CX + 8, 62], [CX - 8, 62], [CX - 19, 54]], WHITE, { t: (i, x, y) => weave(i, x, y) + (Math.sin((x - y * 0.2) * 0.34) > 0.88 ? -0.14 : 0) });
    line(CX - 14, 52, CX, 58, "#8f93b4", 2);
    line(CX + 14, 52, CX, 58, "#8f93b4", 2);
    line(CX, 46, CX, 61, "#b6bcd6", 2);
    for (let x = -12; x <= 12; x += 2) dot(CX + x, 60.4 - Math.max(0, Math.abs(x) - 8) * 0.6, "#8f93b4", 1);
  });
  const rim = make(() => { ell(CX, 28, 21, 23, STEEL, { t: metal }); });
  const mesh = make(() => {
    const X = P(CX);
    ell(CX, 29, 16.8, 19.8, WIRE, {
      m: (lx, ly, v, x, y) => {
        const nx = (lx - CX) / 16.8, ny = (ly - 29) / 19.8;
        const light = -0.48 * nx - 0.52 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = (x - X) * (1 + ny * ny * 0.2) + 200, w = y + nx * nx * 9;
        const a = u % 4, b = w % 4;
        if (a < 1 || b < 1) return pick(R(WIRE), light + 0.06 + (a < 1 && b < 1 ? 0.18 : 0), x, y);
        return pick(R(HOLE), light * 0.8 + (a > 3 || b > 3 ? -0.2 : 0), x, y);
      }
    });
  }, "#221a30", false);
  const fittings = make(() => {
    seg(CX, 7.6, CX, 16, 2.2, 2, STEEL, { t: metal });
    ell(CX - 19, 31, 3.4, 4.5, STEEL, { t: metal });
    ell(CX + 19, 31, 3.4, 4.5, "#262438 #3a3850 #585874 #7d8098 #a7abc0", { t: metal });
    for (const s of [-19, 19]) { ell(CX + s, 31, 1.3, 1.6, STEEL, { v: 0.2 }); dot(CX + s - 0.3, 30.4, "#f4f6ff", 2); }
    dot(CX, 9, "#3a3850", 3);
    dot(CX, 14, "#3a3850", 3);
    for (let a = 3.4; a < 4.5; a += 0.05) dot(CX + Math.cos(a) * 19.2, 28 + Math.sin(a) * 21.4, "#ffffff", 2);
    for (let a = 0.3; a < 1.3; a += 0.25) dot(CX + Math.cos(a) * 19, 28 + Math.sin(a) * 21.2, "#3a3850", 3);
  });
  const strap = make(() => {
    rect(CX - 14, 46, 29, 4.2, BLUE, { t: weave });
    rect(CX - 3, 46.6, 7, 3, "#d8def0 #ffffff");
    rect(CX - 0.2, 46.6, 1.4, 3, "#d4323a");
    for (let x = -13; x <= 13; x += 1.6) if (Math.abs(x) > 4) dot(CX + x, 49.2, "#92c8ff", 1);
  });
  const lampBox = make(() => {
    rect(47, 8, 15, 10, BLACK, { t: grain });
    rect(52, 18, 5, 4, BLACK, { v: 0.2 });
    for (const x of [48.4, 60.4]) for (const y of [9.4, 16.4]) dot(x, y, "#a49abc", 2);
  });

  function draw(f, t, ph) {
    const hit = t >= 0.4 && t < 0.72;
    const shake = t >= 0.4 && t < 0.5 ? (f % 2 ? 1 : 0) : 0;
    const dx = Math.round(-shake * Z);
    put(bib, dx);
    put(rim, dx);
    put(mesh, dx);
    put(fittings, dx);
    put(strap, dx);
    put(lampBox);
    // 判定灯
    ell(54.5, 13, 4.8, 3.4, hit ? "#2c9a44 #54e05c #a8ff8c #e8ffd8" : "#0e2a1a #1c4428 #2c5c36 #4a7a52", { t: (i, x, y) => ((x % 3) === 0 || (y % 3) === 0 ? -0.12 : 0.06) });
    dot(52.6, 11.6, hit ? "#ffffff" : "#8cae90", 3);
    // 剣
    let u;
    if (t < 0.4) u = Math.pow(t / 0.4, 2);
    else if (t < 0.55) u = 1;
    else u = Math.max(0, 1 - (t - 0.55) / 0.3);
    const tx = 52 - u * 13, ty = 39 - u * 6;
    g(() => {
      seg(tx, ty, tx + 9, ty + 9, 0.8, 1.2, STEEL, { t: metal });
      line(tx + 1, ty + 0.6, tx + 8, ty + 7.6, "#ffffff", 1);
      ell(tx, ty, 1.6, 1.6, GOLD);
      ell(tx + 9.5, ty + 9.5, 3.1, 3.1, GOLD, { t: metal });
      ell(tx + 9.5, ty + 9.5, 1.3, 1.3, "#8a5412 #b87a18 #e2a526");
      seg(tx + 10.4, ty + 10.4, tx + 12, ty + 14, 1.6, 1.6, BLACK, { t: (i, x, y) => ((x + y) % 4 === 0 ? 0.3 : 0) });
    });
  }

  function over(f, t, ph) {
    const hit = t >= 0.4 && t < 0.72;
    if (hit) {
      const r = f % 4 < 2 ? 0 : 0.8;
      for (const [a, b] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) {
        line(54.5 + a * (8.4 + r), 13 + b * 7, 54.5 + a * (9.8 + r), 13 + b * 8.6, "#54e05c", 3);
        dot(54.5 + a * (9.8 + r), 13 + b * 8.6, "#e8ffd8", 2);
      }
    }
    if (hit && t < 0.58) {
      const tx = 39, ty = 33;
      spark(tx - 1, ty - 1, f % 4 < 2 ? 4.4 : 3, "#ffd83c");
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
return fencing_mask_hi;
},
function(){
const saiga_hi = (() => {
  // サイガ　12fps・48コマ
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
  const fur = (i, x, y) => NA[(y >> 2) * S + x] * 0.16 + NB[i] * 0.1;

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
  const BLACK = "#0a0610 #120c1c #221a30 #362c48 #504664 #766c8c #a49abc";

  const COAT = "#4a2c20 #7a4a30 #a46c42 #c89058 #e4b474 #f6d49c #fff0c8";
  const FAR = "#4a2c20 #7a4a30 #a46c42 #c89058";
  const AMBER = "#5c2c06 #8a4a0c #c87814 #f0a828 #ffd060 #fff0a8";
  const FUR = { t: fur };
  const torso = make(() => {
    ell(8.5, 31, 3.6, 4.4, CREAM, { t: fur });
    ell(25, 36, 17, 11, COAT, FUR);
    seg(35, 34, 42, 24, 8, 6, COAT, FUR);
  });
  const belly = make(() => {
    ell(26, 42, 11, 4.5, CREAM, { m: (lx, ly, v, x, y, i) => (ly < 41.2 + NA[i] * 2.4 ? pick(R(COAT), 0.72 + fur(i, x, y), x, y) : pick(R(CREAM), 0.66 + fur(i, x, y), x, y)) });
    ell(11, 34, 3.5, 5, CREAM, { v: 0.62, t: fur });
  }, "#c89058", false);
  const hornFar = make(() => {
    curve([[49, 17], [48, 12.5], [46, 9], [47, 5.5]], 2.3, 0.9, "#5c2c06 #8a4a0c #c87814 #f0a828");
  });
  const hornNear = make(() => {
    curve([[42, 17], [41, 12.5], [39, 9], [40, 5.5]], 2.3, 0.9, AMBER);
    for (const [x, y, w] of [[39.4, 8.8, 1.5], [39.8, 11, 1.8], [40.4, 13.2, 2], [40.9, 15.4, 2.1]]) {
      line(x - w, y + 0.6, x + w, y, "#8a4a0c", 2);
      line(x - w, y + 1.4, x + w * 0.4, y + 1, "#ffd060", 1);
    }
    dot(38.8, 7.4, "#fff0a8", 2);
  }, "#3a1c04");
  const skull = make(() => { ell(45, 23, 9.5, 8.5, COAT, FUR); });
  const face = make(() => {
    ell(47, 21, 2.8, 2.5, "#ecd6b4 #fff0cc #fffaec");
    ell(47.3, 21.3, 1.7, 1.8, "#120c1c #251728");
    dot(46.7, 20.6, "#ffffff", 3);
    line(44.4, 18.6, 49.4, 18.2, "#4a2c20", 2);
  }, "#a46c42", false);
  const ear = make(() => {
    seg(39, 19, 32, 15, 2.6, 1, COAT, FUR);
    line(38, 18.2, 34, 16.2, "#ec8b98", 3);
    line(37.6, 18.6, 34.6, 17.2, "#ffd8d6", 1);
  });

  function draw(f, t, ph) {
    const p = ph * 2;
    const by = Math.round(Math.sin(p) * 1.4 * Z), bob = by / Z;
    const leg = (hx, hy, off, far) => {
      const a = p + off;
      const fx = hx + Math.sin(a) * 8, fy = 59 - Math.max(0, Math.cos(a)) * 7;
      const kx = (hx + fx) / 2 + (hx < 30 ? -2 : 2), ky = (hy + fy) / 2;
      const c = far ? FAR : COAT;
      g(() => {
        seg(hx, hy, kx, ky, 3, 1.8, c, FUR);
        seg(kx, ky, fx, fy, 1.7, 1.2, c, FUR);
        ell(kx, ky, 1.9, 1.9, c, FUR);
        poly([[fx - 1.2, fy], [fx + 2, fy], [fx + 3, fy + 3], [fx - 1.4, fy + 3]], BLACK, { v: far ? 0.2 : 0.38 });
        line(fx + 0.6, fy + 1.4, fx + 0.8, fy + 2.8, "#0a0610", 1);
      });
    };
    leg(18, 41 + bob, 1.2, true);
    leg(36, 42 + bob, 3.9, true);
    put(torso, 0, by);
    put(belly, 0, by);
    leg(15, 41 + bob, 0, false);
    leg(33, 42 + bob, 2.7, false);
    put(hornFar, 0, by);
    put(hornNear, 0, by);
    put(skull, 0, by);
    // 垂れてふくらむ大きな鼻
    const puff = 0.5 - 0.5 * Math.cos(ph * 4);
    g(() => {
      seg(48, 23 + bob, 55, 29 + bob, 5.5, 5 + puff, COAT, FUR);
      ell(55.5, 33 + bob, 5.6 + puff * 1.2, 6 + puff * 0.8, COAT, FUR);
    });
    for (const k of [0, 2.8, 5.6]) {
      line(50 + k * 0.6, 23 + k + bob, 55 + k * 0.5, 22 + k + bob, "#a46c42", 2);
      line(50 + k * 0.6, 24 + k + bob, 55 + k * 0.5, 23 + k + bob, "#f6d49c", 1);
    }
    ell(54, 36.6 + bob, 1.6, 1.8 + puff * 0.6, "#2a1008 #4a2418");
    ell(58.4, 35.6 + bob, 1.1, 1.6, "#2a1008 #4a2418");
    line(48, 33 + bob, 50.4, 35.4 + bob, "#7a4a30", 2);
    put(ear, 0, by);
    put(face, 0, by);
  }

  function over(f, t, ph) {
    // 土煙
    for (let i = 0; i < 5; i++) {
      const u = (t * 3 + i / 5) % 1;
      const x = 18 - u * 14, y = 61 - u * 4 - (i % 2) * 2;
      dot(x, y, "#8a5c3c", 4);
      dot(x + 1, y - 0.2, "#d2a46a", 4);
      if (u < 0.5) { dot(x + 0.4, y - 1, "#eac68a", 3); dot(x + 1.6, y - 1.2, "#fae4b0", 2); }
    }
    for (let i = 0; i < 2; i++) {
      const u = (t * 2 + i / 2) % 1;
      for (let x = 0; x <= 6; x += 0.4) dot(3 + (1 - u) * 6 + x, 22 + i * 7, x < 2 ? "#e4f6ff" : "#aedcf8", x > 4 ? 1 : 2);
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
return saiga_hi;
},
function(){
const kicho_screen_hi = (() => {
  // 几帳　12fps・48コマ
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

  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const TEAL = "#0a2c36 #11454d #1b6b6c #2b968a #55c2a8 #a2e8cc #dcfff0";

  const LACQUER = "#0a0610 #120c1c #221a30 #362c48 #504664 #766c8c #a49abc";
  const SILKS = ["#7a4068 #a8688c #d494ac #f4bcc8 #ffe0e2 #fff4f4", "#8a7050 #b89a70 #e0c894 #fae8b8 #fffbe4 #ffffff"];
  const CORD = "#7a1426 #a81e2e #d4323a #ee5146 #ff8a6a";
  const post0 = make(() => {
    rect(31, 8, 6, 50, LACQUER, { m: (lx, ly, v, x, y) => pick(R(LACQUER), 1 - Math.abs((lx - 31) / 6 - 0.3) * 1.3, x, y) });
  });
  const base = make(() => {
    poly([[14, 56], [54, 56], [58, 62], [10, 62]], LACQUER, { m: (lx, ly, v, x, y) => pick(R(LACQUER), (ly < 57.4 ? 0.66 : 0.3) - (lx - 34) * 0.005, x, y) });
    line(11.4, 60.6, 56.6, 60.6, "#e2a526", 2);
    for (let x = 16; x < 54; x += 6) { dot(x, 59, "#ffcb3d", 3); dot(x + 1, 59, "#b87a18", 2); }
  });
  const beam = make(() => {
    rect(5, 9, 58, 5, LACQUER, { m: (lx, ly, v, x, y) => pick(R(LACQUER), ly < 10 ? 0.7 : ly > 12.8 ? 0.08 : 0.34 - (lx - 34) * 0.003, x, y) });
    line(7, 10.4, 60, 10.4, "#766c8c", 1);
  });
  const gilt = make(() => {
    for (const x of [5, 58]) {
      rect(x, 8, 5, 7, GOLD, { t: metal });
      rect(x + 1.4, 9.6, 2.2, 3.8, "#8a5412 #b87a18");
    }
    ell(34, 7, 3.6, 3, GOLD, { t: metal });
    dot(32.6, 5.8, "#ffffff", 3);
    for (let x = 14.5; x < 56; x += 10) { ell(x, 11.6, 1.5, 1.3, GOLD); dot(x - 0.4, 11.2, "#fffbdc", 2); }
  });

  function draw(f, t, ph) {
    put(post0);
    put(base);
    for (let p = 0; p < 5; p++) {
      const c = R(SILKS[p % 2]);
      const hem = 55 + Math.sin(ph - p * 1.1) * 2;
      const sway = u => Math.sin(ph - u * 2.4 - p * 0.55) * 3.4 * u * u;
      let rowY = -1, x0 = 0, x1 = 0;
      g(() => {
        area(4 + p * 10, 13, 23.6 + p * 10, hem, (lx, ly, x, y) => {
          if (ly < 13 || ly > hem) return 0;
          const u = (ly - 13) / 43;
          if (y !== rowY) {
            const belly = 1.2 * Math.sin(u * Math.PI) * Math.max(0, Math.sin(ph - p * 0.55));
            const s = sway(u);
            rowY = y; x0 = 9 + p * 10 + s - belly; x1 = 9 + p * 10 + 9.6 + s + belly;
          }
          if (lx < x0 || lx > x1) return 0;
          const q = (lx - x0) / (x1 - x0);
          let v = 0.56 + Math.sin(q * TAU + u * 2 + ph) * 0.24 + (x % 3 === 0 ? -0.05 : 0) + (y % 4 === 0 ? 0.03 : 0);
          if (ly > hem - 2) return pick(R(TEAL), ly > hem - 0.8 ? 0.2 : 0.6 + (x % 4 < 2 ? 0.14 : 0), x, y);
          if (ly > hem - 9 && ly < hem - 3) {
            const a = (q * 8 + ly * 0.9) % 3, b = (q * 8 - ly * 0.9 + 90) % 3;
            if (a < 0.45 || b < 0.45) v -= 0.22;
          }
          return pick(c, v, x, y);
        });
      }, "#5a2a48");
      // 赤い飾り紐
      const cx = u => 13.5 + p * 10 + sway(u) + Math.sin(ph * 2 - u * 6 + p) * u * 2;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10 * 27 / 43;
        pts.push([cx(u), 13 + u * 43]);
      }
      g(() => {
        curve(pts, 0.9, 0.9, CORD, { t: (i, x, y) => ((x + y) % 4 === 0 ? -0.28 : 0) });
        const e = pts[10];
        ell(e[0], e[1] + 0.6, 1.4, 1.2, GOLD);
        for (let k = -1; k <= 1; k++) seg(e[0], e[1] + 1, e[0] + k * 1.4, e[1] + 3.8, 0.6, 0.5, CORD);
        ell(pts[5][0], pts[5][1], 1.4, 1.1, GOLD);
      }, "#560c1e");
      // 花の刺繍
      for (const [dx, y] of [[2.4, 34], [6.6, 45], [3.4, 22]]) {
        const yy = y + (p % 2) * 3, u = (yy - 13) / 43, x = 9 + p * 10 + dx + sway(u);
        const col = p % 2 ? "#3a8f45" : "#ffffff";
        for (let k = 0; k < 5; k++) dot(x + Math.cos(k * TAU / 5 - 1.57), yy + Math.sin(k * TAU / 5 - 1.57), col, 2);
        dot(x, yy, "#ffcb3d", 2);
      }
    }
    put(beam);
    put(gilt);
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
return kicho_screen_hi;
},
function(){
const mist_cooler_hi = (() => {
  // 街角のミスト冷却塔　12fps・48コマ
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

  const BLUE = "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6 #92c8ff #d0eaff";

  const STEEL = "#262438 #3a3850 #585874 #7d8098 #a7abc0 #d2d6e4 #f4f6ff #ffffff";
  const pedestal = make(() => {
    ell(33.5, 59, 14, 4, STEEL, { t: metal });
    for (let a = 0.2; a < 3; a += 0.35) dot(33.5 + Math.cos(a) * 11.6, 59.4 + Math.sin(a) * 3, "#3a3850", 3);
  });
  const collar = make(() => {
    rect(28, 53, 11, 6, STEEL, { m: (lx, ly, v, x, y) => pick(R(STEEL), 0.95 - Math.abs((lx - 28) / 11 - 0.3) * 1.1 - (ly > 57.6 ? 0.2 : 0), x, y) });
  });
  const pole = make(() => {
    rect(30, 17, 7, 38, STEEL, {
      m: (lx, ly, v, x, y) => {
        const q = (lx - 30) / 7;
        return pick(R(STEEL), (q > 0.2 && q < 0.36 ? 1 : 0.88 - Math.abs(q - 0.32) * 1.2) - (((ly + 4) % 12) < 0.7 ? 0.24 : 0), x, y);
      }
    });
    rect(30, 45, 7, 2.2, BLUE);
    rect(30, 49, 7, 1.2, BLUE, { v: 0.4 });
    rect(31.6, 39.6, 3.8, 3.2, "#221a30 #362c48");
  });
  const halo = make(() => {
    for (let i = 0; i < 80; i++) {
      const a = i / 80 * TAU;
      ell(33.5 + Math.cos(a) * 15, 17 + Math.sin(a) * 5, 2.2, 2.2, STEEL, { t: metal });
    }
  });
  const hub = make(() => {
    seg(19, 17, 48, 17, 1, 1, STEEL);
    ell(33.5, 16, 5, 4, STEEL, { t: metal });
    dot(31.6, 14.4, "#ffffff", 3);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.3;
      dot(33.5 + Math.cos(a) * 15, 18.4 + Math.sin(a) * 5, "#1c2466", 4);
      dot(33.5 + Math.cos(a) * 15, 19 + Math.sin(a) * 5, "#4f93e6", 2);
    }
  });
  const RAIN = ["#ff6a70", "#ffa030", "#ffe03c", "#62d06a", "#48acec", "#9a6ce0"];

  function draw(f, t, ph) {
    put(pedestal);
    put(collar);
    put(pole);
    dot(33.5, 41.2, f % 16 < 8 ? "#a6ff70" : "#2c6a3a", 5);
    if (f % 16 < 8) dot(33.1, 40.8, "#ffffff", 2);
    put(halo);
    put(hub);
  }

  function over(f, t, ph) {
    // 小さな虹
    const grow = 0.75 + 0.25 * Math.sin(ph);
    RAIN.forEach((c, k) => {
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        if (u > grow) break;
        const a = Math.PI * (1 + u);
        dot(47 + Math.cos(a) * (15 - k * 0.95), 49 + Math.sin(a) * (15 - k * 0.95), c, 3);
      }
    });
    // 広がる霧
    for (let i = 0; i < 28; i++) {
      const u = (t * 2 + i * 0.137) % 1;
      const s = i % 2 ? 1 : -1;
      const x = 33.5 + s * (13 + u * (7 + (i % 5) * 1.7));
      const y = 19 + u * (6 + (i % 7) * 4) - Math.sin(u * Math.PI) * 5;
      const r = (0.5 + u * 2.3) * Z, X = Math.round(P(x)), Y = Math.round(P(y)), n = Math.floor(r);
      const soft = hex(i % 3 ? "#e4f6ff" : "#aedcf8"), white = hex("#ffffff");
      for (let dy = -n; dy <= n; dy++) {
        for (let dx = -n; dx <= n; dx++) {
          const d = (dx * dx + dy * dy) / (r * r), px = X + dx, py = Y + dy;
          if (d > 1 || px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
          if (d > 0.55 && ((px + py) & 1)) continue;
          if (u > 0.55 && ((px >> 1) + (py >> 1)) % 2) continue;
          T[py * S + px] = dy < 0 && dx <= 0 ? white : soft;
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const u = (t * 3 + i / 6) % 1;
      const x = 33.5 + (i - 2.5) * (3 + u * 3), y = 13 - u * 8 + u * u * 4;
      dot(x, y, "#82bce8", 3);
      dot(x, y - 0.7, "#ffffff", 2);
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
return mist_cooler_hi;
},
function(){
const ginkgo_avenue_hi = (() => {
  // 黄金の銀杏並木　12fps・48コマ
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

  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";
  const WHITE = "#6e7298 #8f93b4 #b6bcd6 #d8def0 #f2f4fc #ffffff";

  const YELLOW = "#6a3c08 #8a5a0c #c48a10 #eab81c #ffda38 #fff184 #fffcc8";
  const AZURE = "#3d6ea8 #5b95cc #82bce8 #aedcf8 #e4f6ff";
  const PAVE = "#6a6680 #8f8a9c #aaa2b2 #c8c0c8 #e0d8d8";
  // 扇形の葉
  const fan = (X, Y, c, dark, flip) => {
    const q = flip ? [[-2, -1], [-1, -2], [0, -2], [1, -1], [-1, -1], [0, -1], [2, -1], [-1, 0], [0, 0], [1, 0], [1, -2], [0, 1]]
      : [[-2, -1], [-2, 0], [-1, -1], [-1, 0], [-1, 1], [-2, 1], [0, 0], [0, 1], [-1, -2], [0, -1], [1, 1], [2, 2]];
    for (let k = 0; k < q.length; k++) {
      const x = X + q[k][0], y = Y + q[k][1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) T[y * S + x] = k >= q.length - 2 ? dark : c;
    }
    bb(Math.max(1, X - 3), Math.max(1, Y - 3), Math.min(S - 2, X + 3), Math.min(S - 2, Y + 3));
  };
  const land = make(() => {
    rect(5, 5, 58, 30, AZURE, { m: (lx, ly, v, x, y) => pick(R(AZURE), 0.2 + (ly - 5) / 34, x, y) });
    for (const [x, y, rx, ry] of [[34, 13, 7, 3], [39, 12, 4.4, 3.4], [29, 14, 4, 2], [13, 20, 4, 1.6], [53, 19, 5, 1.6]]) ell(x, y, rx, ry, WHITE, { m: (lx, ly, v, px, py) => pick(R(WHITE), ly < y ? 1 : 0.62, px, py) });
    for (let x = 14; x < 55; x += 2.4) ell(x, 32 - h2(x | 0, 3) * 2, 2.4, 2.6, YELLOW, { m: (lx, ly, v, px, py, i) => pick(R(YELLOW), 0.3 + NA[i] * 0.2 + (32 - ly) * 0.05, px, py) });
    rect(5, 33, 58, 30, YELLOW, { m: (lx, ly, v, x, y, i) => pick(R(YELLOW), 0.34 + (ly - 33) / 130 + NB[i] * 0.28 + (NA[i] > 0.3 ? 0.18 : NA[i] < -0.34 ? -0.16 : 0), x, y) });
    poly([[32, 32], [36, 32], [56, 62.9], [12, 62.9]], PAVE, {
      m: (lx, ly, v, x, y, i) => {
        const d = (ly - 30) / 4;
        const row = Math.floor(d * 2.6), col = ((lx - 34) / d + 40) * 1.3 + (row & 1) * 0.5;
        const seam = (d * 2.6) % 1 < 0.16 || col % 1 < 0.1;
        return pick(R(PAVE), 0.3 + (ly - 32) / 90 + (seam && ly > 37 ? -0.2 : 0) + NA[i] * 0.14, x, y);
      }
    });
    line(31.6, 32, 11.4, 62.6, "#e8dcc4", 3);
    line(36.4, 32, 56.6, 62.6, "#e8dcc4", 3);
    for (const [y, h, w] of [[36, 2, 0.6], [41, 3, 0.9], [48, 4, 1.2], [56, 5, 1.6]]) rect(34 - w / 2, y, w, h, "#fffaec");
    const gold = [hex("#ffda38"), hex("#eab81c"), hex("#fff184")], shade = hex("#8a5a0c");
    for (let n = 0; n < 150; n++) {
      const y = 36 + Math.sqrt(h2(n, 11)) * 26, x = 8 + h2(n, 12) * 52;
      if (Math.abs(x - 34) < (y - 32) * 0.5 && n % 4) continue;
      fan(Math.round(P(x)), Math.round(P(y)), gold[n % 3], shade, n % 2);
    }
  }, "#6a3c10", false);
  const trees = [];
  for (const side of [-1, 1]) {
    [[28, 33, 3.4], [23, 36, 5], [17, 43, 7.5], [8, 53, 11]].forEach(([x, y, r], k) => {
      const cx = side < 0 ? x : 68 - x, cy = y - r * 2.1;
      const inside = (lx, ly) => lx >= 5 && lx <= 63 && ly >= 5;
      const sprite = make(() => {
        rect(cx - r * 0.18, y - r * 0.9, Math.max(1, r * 0.36), r * 1.1 + 1, WOOD, { m: (lx, ly, v, px, py, i) => (!inside(lx, ly) ? 0 : pick(R(WOOD), (lx < cx ? 0.55 : 0.28) + wood(i, py, px), px, py)) });
        [[0, -0.7, 0.8], [-0.45, 0.2, 0.75], [0.45, 0.25, 0.75], [0, 0.45, 0.85]].forEach(([dx, dy, s]) => {
          const ex = cx + dx * r, ey = cy + dy * r;
          ell(ex, ey, r * s, r * s * 1.05, YELLOW, {
            m: (lx, ly, v, px, py, i) => (!inside(lx, ly) || Math.hypot((lx - ex) / (r * s), (ly - ey) / (r * s * 1.05)) > 0.94 + NA[i] * 0.3 ? 0 : pick(R(YELLOW), 0.1 + v * 0.66 + NB[i] * 0.24 + (NA[i] > 0.34 ? 0.16 : NA[i] < -0.36 ? -0.2 : 0), px, py))
          });
        });
        const pale = hex("#fff184"), mid = hex("#ffda38"), dark = hex("#8a5a0c");
        const count = Math.round(r * r * 1.4);
        for (let n = 0; n < count; n++) {
          const a = h2(n, k + 20) * TAU, q = Math.sqrt(h2(n, k + 40)) * 1.12;
          const lx = cx + Math.cos(a) * q * r, ly = cy + Math.sin(a) * q * r * 1.15;
          if (lx < 6.5 || lx > 61.5 || ly < 6.5) continue;
          fan(Math.round(P(lx)), Math.round(P(ly)), Math.cos(a) + Math.sin(a) < -0.2 ? pale : mid, dark, n % 2);
        }
      }, "#6a3c10");
      trees.push({ sprite, side, k });
    });
  }

  function draw(f, t, ph) {
    put(land);
    for (const tree of trees) put(tree.sprite, tree.k > 1 ? Math.round(Math.sin(ph + tree.k + tree.side) * 0.8 * Z) * (tree.k === 3 ? 0 : 1) + (tree.k === 3 ? Math.round(Math.sin(ph + tree.side)) : 0) : 0);
  }

  function over(f, t, ph) {
    // 舞い落ちる扇形の葉
    const c3 = hex("#ffda38"), c4 = hex("#fff184"), edge = hex("#6a3c08");
    for (let i = 0; i < 14; i++) {
      const u = (t + i * 0.618) % 1;
      const x = 9 + (i * 37) % 48 + Math.sin(ph * 2 + i * 2) * 3;
      const y = 8 + u * 51;
      const flip = Math.floor(t * 8 + i) % 2;
      const c = i % 3 ? c3 : c4;
      const X = Math.round(P(x)), Y = Math.round(P(y));
      fan(X + 1, Y + 1, edge, edge, flip);
      fan(X, Y, c, edge, flip);
      fan(X - 1, Y, c, c, flip);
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
return ginkgo_avenue_hi;
},
function(){
const oxbow_lake_hi = (() => {
  // 三日月湖　12fps・48コマ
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
  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";
  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  const MEADOW = "#1c4c30 #2c6a34 #439040 #66b448 #8ccc58 #b8e474 #e0f8a0";
  const LOAM = "#2e140e #4a2418 #75401f #a5602a #cf8840";
  const WATER = "#163c78 #2866b8 #3888d8 #58a8ec #92c8ff";
  const BANK = "#8a5c3c #b07e50 #d2a46a #eac68a #fae4b0";
  const block = make(() => {
    poly([[6, 42], [18, 53], [50, 53], [62, 42], [62, 50], [50, 61], [18, 61], [6, 50]], LOAM, {
      m: (lx, ly, v, x, y, i) => {
        const edge = lx < 18 ? 42 + (lx - 6) * 11 / 12 : lx > 50 ? 53 - (lx - 50) * 11 / 12 : 53;
        const strata = Math.sin((ly - edge) * 1.5 + NB[i] * 3) * 0.12;
        return pick(R(LOAM), (lx > 50 ? 0.22 : lx < 18 ? 0.62 : 0.46) - (ly - edge) * 0.02 + strata + (NA[i] > 0.4 ? 0.24 : NA[i] < -0.42 ? -0.22 : 0), x, y);
      }
    });
  });
  const field = make(() => {
    poly([[18, 9], [50, 9], [62, 20], [62, 42], [50, 53], [18, 53], [6, 42], [6, 20]], MEADOW, {
      m: (lx, ly, v, x, y, i) => pick(R(MEADOW), 0.66 - (lx - 6) / 190 - (ly - 9) / 180 + NB[i] * 0.3 + (NA[i] > 0.4 ? 0.14 : NA[i] < -0.42 ? -0.16 : 0), x, y)
    });
    for (let n = 0; n < 110; n++) {
      const x = 9 + h2(n, 1) * 50, y = 12 + h2(n, 2) * 38;
      dot(x, y, "#2c6a34", 1);
      dot(x - 0.4, y - 0.4, "#b8e474", 1);
      dot(x + 0.4, y - 0.4, "#8ccc58", 1);
    }
    for (const [x, y] of [[13, 24], [52, 33], [57, 46], [21, 13], [45, 12]]) { dot(x, y, "#ffffff", 2); dot(x + 1.4, y + 0.6, "#fff09a", 2); }
  });
  const river = bez([9, 44], [17, 33], [27, 59], [37, 46], 20).concat(bez([37, 46], [46, 34], [48, 52], [59.4, 37.6], 20).slice(1));
  const lake = [];
  for (let i = 0; i <= 30; i++) {
    const a = Math.PI * (0.86 + 1.28 * i / 30);
    lake.push([33 + Math.cos(a) * 18, 34 + Math.sin(a) * 18]);
  }
  const crescent = (c, ex, o) => {
    for (let i = 0; i < 30; i++) {
      const r0 = 1.2 + 3.6 * Math.sin(Math.PI * i / 30), r1 = 1.2 + 3.6 * Math.sin(Math.PI * (i + 1) / 30);
      seg(lake[i][0], lake[i][1], lake[i + 1][0], lake[i + 1][1], r0 + ex, r1 + ex, c, o);
    }
  };
  const flat = base => ({ m: (lx, ly, v, x, y, i) => pick(R(WATER), base - (ly - 34) / 120 + (Math.sin(ly * 3.2 + NB[i] * 6) > 0.86 ? 0.14 : 0), x, y) });
  const water = make(() => {
    curve(river, 4.4, 4.4, BANK, { t: stone });
    curve(river, 2.9, 2.9, WATER, flat(0.5));
    crescent(BANK, 1.5, { t: stone });
    crescent(WATER, 0, { v: 0.18 });
    crescent(WATER, -1.1, flat(0.56));
  }, "#2c6a34", false);
  const grove = make(() => {
    for (const [x, y] of [[30, 30], [35.4, 33], [40, 29], [13, 49], [55, 27], [11, 17], [54, 15], [46, 48]]) {
      ell(x + 1.2, y + 3.4, 3, 1.1, "#1c4c30");
      rect(x - 0.2, y + 0.6, 1.4, 3.2, WOOD);
      ell(x + 0.4, y - 1, 3, 3.2, GREEN, { t: (i) => NB[i] * 0.3 + (NA[i] > 0.34 ? 0.16 : NA[i] < -0.36 ? -0.18 : 0) });
      ell(x - 0.8, y - 2, 1.5, 1.4, GREEN, { v: 0.76, t: grain });
    }
  }, "#163f2c");
  const cottage = make(() => {
    rect(22, 36, 6.4, 4.4, CREAM, { t: grain });
    poly([[20, 36.4], [25.2, 30.8], [30.4, 36.4]], RED, { t: (i, x, y) => (y % 3 === 0 ? -0.18 : (x + (y / 3 | 0) * 2) % 5 === 0 ? -0.1 : 0) });
    rect(23.4, 37.4, 1.8, 3, WOOD);
    rect(26, 37.2, 1.6, 1.6, "#2b968a #55c2a8 #a2e8cc");
    rect(27, 31.4, 1.4, 2.6, "#585874 #7d8098");
  });

  function draw(f, t, ph) {
    put(block);
    put(field);
    put(water);
    // 水面に映る雲
    const cx = 33 + Math.sin(ph) * 6;
    const ring = { m: (lx, ly, v, x, y) => {
      const d = Math.hypot(lx - 33, ly - 34);
      return d > 15.2 && d < 20.6 ? undefined : 0;
    } };
    for (const [dx, dy, r] of [[0, 0, 3], [4, 0, 2.2], [-4, 1, 2]]) ell(cx + dx, 17 + dy, r + 0.6, r * 0.7, "#92c8ff #aedcf8 #e4f6ff #ffffff #ffffff", ring);
    put(grove);
    put(cottage);
  }

  function over(f, t, ph) {
    // 川の流れの光
    for (let i = 0; i < 6; i++) {
      const u = (t + i / 6) % 1;
      const k = u * (river.length - 1), j = Math.floor(k), m = k - j;
      const a = river[j], b = river[Math.min(river.length - 1, j + 1)];
      const x = a[0] + (b[0] - a[0]) * m, y = a[1] + (b[1] - a[1]) * m;
      if (x > 8 && x < 60) {
        dot(x, y, "#ffffff", 3);
        dot(x - 0.9, y + 0.1, "#aedcf8", 2);
        dot(x - 1.7, y + 0.2, "#92c8ff", 1);
      }
    }
    if (f % 24 < 10) spark(20, 24, f % 24 < 5 ? 2.2 : 1.4, "#aedcf8");
    if ((f + 12) % 24 < 10) spark(48.6, 24.4, 1.6, "#aedcf8");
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
return oxbow_lake_hi;
},
function(){
const kazoo_hi = (() => {
  // カズー　12fps・48コマ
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

  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  const BODY = "#3c0410 #6a0c20 #9c1a2c #cc2c36 #ec4a42 #ff7a62 #ffc0ac";
  const BRASS = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const TIN = "#262438 #3a3850 #585874 #7d8098 #a7abc0 #d2d6e4 #ffffff";
  const tube = x => {
    const u = (x - 6) / 52;
    return [45 - u * 7, 4.5 + 5 * Math.sin(Math.min(1, u * 1.05) * Math.PI)];
  };
  const shell = (ramp, lift) => (lx, ly, v, x, y, i) => {
    const [cy, h] = tube(lx);
    const q = (ly - (cy - h * 0.8)) / (h * 1.8);
    const s = q < 0.1 ? 0.56 : q < 0.24 ? 0.98 : q < 0.36 ? 0.8 : q < 0.62 ? 0.58 : q < 0.8 ? 0.4 : q < 0.92 ? 0.22 : 0.36;
    return pick(R(ramp), s + lift + grain(i) * 0.6, x, y);
  };
  const boat = (x0, x1, c, lift) => area(x0, 30, x1, 56, (lx, ly, x, y, i) => {
    if (lx < x0 || lx > x1) return 0;
    const [cy, h] = tube(lx);
    return ly >= cy - h * 0.8 && ly <= cy + h ? shell(c, lift)(lx, ly, 0, x, y, i) : 0;
  });
  const pipe = make(() => { boat(6, 58, BODY, 0); });
  const bands = make(() => {
    boat(16.6, 19, BRASS, 0.04);
    boat(48.6, 51, BRASS, 0.04);
    line(22, 47.6, 45, 45, "#9c1a2c", 2);
    for (let x = 24; x <= 44; x += 4) { const [cy, h] = tube(x); dot(x, cy + h * 0.46, "#ffcb3d", 3); dot(x + 0.5, cy + h * 0.46 + 0.5, "#8a5412", 2); }
  }, "#5a3208");
  const ends = make(() => {
    ell(8, 45, 3.6, 5.6, BODY, { t: grain });
    ell(7.5, 45, 1.9, 3.7, "#14020a #2a0610 #4a0c18");
    ell(58, 38, 3, 5.4, BRASS, { t: metal });
    ell(58.5, 38, 1.3, 3.3, "#14020a #2a0610 #4a0c18");
    dot(57, 34.4, "#fffbdc", 3);
  });
  const turret = make(() => {
    rect(26, 27, 17, 9, TIN, { m: (lx, ly, v, x, y) => pick(R(TIN), 0.98 - Math.abs((lx - 26) / 17 - 0.28) * 1.2 - (ly > 34 ? 0.14 : 0), x, y) });
    ell(34.5, 35.4, 8.5, 3, TIN, { m: (lx, ly, v, x, y) => pick(R(TIN), 0.7 - (lx - 26) / 30, x, y) });
    line(26.4, 32, 42.6, 32, "#585874", 1);
  });
  const cap = make(() => {
    ell(34.5, 27, 10, 4.6, BRASS, { t: metal });
    ell(34.5, 27, 7.2, 3.1, BRASS, { v: 0.14 });
  });
  const NOTES = ["#4a2070 #8244b4 #b074e4", "#11454d #2b968a #55c2a8", "#7a1426 #d4323a #ff8a6a"];
  const notes = NOTES.map((c, i) => make(() => {
    const x = 34, y = 30;
    ell(x, y, 2.7, 2.2, c);
    rect(x + 1.7, y - 8, 1.2, 8.4, c, { v: 0.5 });
    if (i === 1) {
      ell(x + 7, y - 1, 2.7, 2.2, c);
      rect(x + 8.7, y - 9, 1.2, 8.4, c, { v: 0.5 });
      seg(x + 2.3, y - 7.6, x + 9.3, y - 8.6, 1.1, 1.1, c);
    } else curve([[x + 2.4, y - 8], [x + 5, y - 6.4], [x + 6, y - 4]], 1.1, 0.6, c);
    dot(x - 1, y - 0.9, "#ffffff", 2);
  }));

  function draw(f, t, ph) {
    const by = Math.round(Math.sin(ph * 2) * Z), bob = by / Z;
    put(pipe, 0, by);
    put(bands, 0, by);
    put(ends, 0, by);
    put(turret, 0, by);
    put(cap, 0, by);
    // ぶるぶる震える響き膜
    const buzz = f % 2;
    ell(34.5, 27 + bob - buzz * 0.8, 6.2, 2.5, CREAM, { t: (i, x, y) => ((x + y + f) % 6 === 0 ? -0.16 : grain(i)) });
    line(30.5, 27 + bob - buzz, 33.4, 26 + bob - buzz, "#ffffff", 2);
    dot(37.6, 27.6 + bob + buzz * 0.4, "#b08c70", 2);
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = i === 2 ? 11 - u * 4 + Math.sin(u * 6 + i) * 1.4 : 49 - i * 2 + u * 4 + Math.sin(u * 6 + i) * 1.6;
      const y = 29 - Math.sin(u * Math.PI * 0.6) * 18.4;
      put(notes[i], Math.round((x - 34) * Z), Math.round((y - 30) * Z));
    }
  }

  function over(f, t, ph) {
    const rays = f % 4 < 2
      ? [[20, 23.6, 22.6, 27], [48.6, 23.6, 46, 27], [34.5, 16.6, 34.5, 20.4]]
      : [[18.6, 29, 22.6, 30.4], [50, 29, 46, 30.4], [27, 18.6, 29.6, 21.6], [42, 18.6, 39.4, 21.6]];
    for (const [a, b, c, d] of rays) {
      line(a, b, c, d, f % 4 < 2 ? "#ffa030" : "#ffcb3d", 3);
      dot(a, b, "#fff09a", 2);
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
return kazoo_hi;
}
]);
