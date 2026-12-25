window.pixelBatch("4041-mono",[
function(){
const baby_incubator_mono = (() => {
  const OX = 1, OY = 1;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const br = Math.sin(T * 2) > 0 ? 1 : 0;
    part(() => { rect(17, 55, 5, 8, 0.6); rect(50, 55, 5, 8, 0.4); rect(17, 59, 38, 3, 0.75); });
    for (const x of [19, 53]) part(() => { ell(x, 63.5, 2.6, 2.4, 0.15); ell(x, 63.5, 0.6, 0.6, 1); });
    part(() => {
      poly([[7, 46], [7, 24], [10, 17], [17, 13], [55, 13], [62, 17], [65, 24], [65, 46]], 1);
      rect(62, 22, 3, 24, 0.55, true);
      rect(7, 20, 3, 26, 0.75, true);
      for (let y = 18; y < 40; y += 2) rect(58, y, 0.5, 0.5, 0, true);
    });
    part(() => { rect(10, 41, 53, 5, 0.75); line(10, 44, 62, 44, 0.3, 1); });
    // 赤ちゃん（おくるみ）
    part(() => {
      ell(41, 36 - br * 0.5, 15, 6.5 + br * 0.8, sph(41, 36 - br * 0.5, 19, 9, 0.55, 1.4));
      ell(55, 38, 5, 4, sph(55, 38, 6, 5, 0.45, 1.3));
    });
    curve([[34, 32 - br], [38, 36], [43, 42]], 0, 1); curve([[46, 32 - br * 0.5], [43, 36], [38, 40]], 0, 1);
    curve([[52, 34], [54, 37], [55, 41]], 0, 1);
    line(37, 33 - br, 45, 41, 0.25, 2);
    part(() => { ell(21, 34, 8.5, 8, 1); });
    part(() => {
      fill(11, 24, 31, 35, (x, y) => ((x - 20) / 9.3) ** 2 + ((y - 33) / 8.8) ** 2 <= 1 && y < 31 - (x - 20) * 0.2, (x, y) => y < 28 ? 0.45 : 0.2);
      ell(15, 26, 2.6, 2.6, sph(15, 26, 3.2, 3.2, 0.4, 1.3));
    }, 1);
    curve([[17.5, 35], [19, 36.3], [21, 35]], 0, 2);
    curve([[25, 35], [26.5, 36.3], [28, 35]], 0, 2);
    line(16.5, 38.5, 18, 38, 0.5, 1); line(27, 38, 28.5, 38.5, 0.5, 1);
    ell(22.8, 39.5, 1, 0.8, 0);
    // ガラスの反射
    line(11, 22, 14, 18, 0, 1); line(11, 29, 11, 24, 0, 1); line(17, 16, 30, 16, 0, 1);
    line(57, 18, 61, 22, 0, 1); line(34, 16, 37, 16, 0, 1);
    for (const x of [30, 50]) {
      part(() => { ring(x, 43, 5.6, 5.6, 1.8, (px, py) => py < 42 ? 0.9 : 0.5); }, 1);
      arc(x, 43, 2.6, 2.6, 3.4, 4.5, 0, 1);
    }
    part(() => { rect(17, 10, 39, 4, 0.85); line(17, 10, 55, 10, 1, 2); rect(30, 7, 13, 3, 0.55); });
    part(() => { rect(5, 47, 63, 9, 0.92); rect(5, 54, 63, 2, 0.45); });
    part(() => { rect(9, 49.5, 20, 5, 0); }, 1);
    const scan = (f * 20 / 48) | 0;
    const wave = [0, 0, 0, 0, -1, 1, -2, 0, 0, 0];
    const trace = [];
    for (let x = 0; x < 18; x++) trace.push([10 + x, 52 + Math.max(-2, Math.min(1.5, wave[(x - scan + 40) % 10]))]);
    curve(trace, 1, 1);
    const pulse = f % 16 < 8;
    part(() => { ell(36, 51.5, 2.6, 2.6, pulse ? 1 : 0.25); if (pulse) ell(36, 51.5, 0.8, 0.8, 0); });
    if (pulse) {
      line(36, 48, 36, 47, 0, 2); line(32, 49.5, 31, 49, 0, 2); line(40, 49.5, 41, 49, 0, 2);
    }
    [[46, 0.2], [52, 0.5], [58, 0.8]].forEach(([x, c]) => {
      part(() => { ell(x, 51.5, 2, 2, c); ell(x - 0.6, 50.8, 0.4, 0.4, 1); }, 1);
    });
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return baby_incubator_mono;
},
function(){
const glucose_meter_mono = (() => {
  const OX = 0, OY = 2;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    part(() => {
      rect(27, 52, 9, 14, 1);
      rect(34, 52, 2, 14, 0.75);
      rect(29, 58, 1, 7, 0); rect(32, 58, 1, 7, 0);
      rect(27, 62, 9, 3, 0.15); line(28, 62.5, 29, 62.5, 1, 1);
    });
    part(() => {
      for (const [x, y] of [[19, 14], [44, 14], [19, 48], [44, 48]]) ell(x, y, 9, 9, 1);
      rect(19, 5, 26, 53, 1); rect(10, 14, 44, 35, 1);
      rect(48, 10, 7, 46, 0.7, true);
      rect(12, 52, 40, 7, 0.75, true);
      curve([[46, 7], [50, 11], [51, 18], [51, 46], [48, 54]], 0.35, 2, true);
    });
    part(() => { rect(15, 11, 33, 26, 0); line(16, 11.5, 45, 11.5, 0.3, 1); });
    part(() => {
      rect(17, 13, 29, 22, 0.94);
      rect(17, 13, 29, 2, 0.7); rect(17, 13, 2, 22, 0.7);
      line(40, 16, 43, 19, 1, 3); line(36, 16, 44, 24, 1, 2);
    }, 1);
    const p = f % 48;
    const n = p < 6 ? 0 : Math.min(5, 1 + Math.floor((p - 6) / 5));
    for (let k = 0; k < 5; k++) {
      const x = 20 + k * 5, hh = 4 + k * 3;
      if (k < n) rect(x, 31 - hh, 4, hh, 0);
      else { rect(x, 31 - hh, 4, 0.5, 0); rect(x, 30.5, 4, 0.5, 0); rect(x, 31 - hh, 0.5, hh, 0); rect(x + 3.5, 31 - hh, 0.5, hh, 0); }
    }
    rect(20, 32, 24, 1, 0);
    poly([[21, 15], [24, 19.5], [18, 19.5]], 0); ell(21, 20, 2.6, 2.4, 0); rect(20, 20, 0.5, 1, 1);
    const on = n === 5 && f % 8 < 5;
    part(() => { ell(20, 43, 3.2, 3.2, on ? 1 : 0.2); ell(19, 42, 0.6, 0.6, 1); if (on) ell(20, 43, 1, 1, 0); });
    if (on) { line(20, 38.5, 20, 37.5, 0, 2); line(15.5, 43, 14, 43, 0, 2); line(20, 47.5, 20, 49, 0, 2); }
    part(() => { ell(33, 45, 5.5, 4.5, sph(33, 45, 7, 6, 0.1, 1.2)); });
    part(() => { ell(45, 43, 3, 3, sph(45, 43, 3.8, 3.8, 0.4, 1.3)); });
    part(() => { ell(43, 50, 2.4, 2.4, sph(43, 50, 3, 3, 0.4, 1.3)); });
    rect(27, 54, 9, 2, 0);
    if (p === 4 || p === 5) { spark(24, 55, 1.2); spark(39, 55, 1.2); }
    const b = Math.sin(T * 2) * 1.3;
    part(() => {
      const c = sph(58, 54 + b, 9, 10, 0, 0.62);
      poly([[59, 40 + b], [65.2, 53 + b], [52.8, 53 + b]], c);
      ell(59, 55 + b, 6.8, 6.8, c);
    });
    curve([[55, 56 + b], [55, 53 + b], [57, 49 + b]], 1, 2);
    ell(56, 58 + b, 0.6, 0.6, 1);
    if (p >= 30 && p < 40) spark(62, 37, p < 33 || p > 36 ? 1.2 : 2.4);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return glucose_meter_mono;
},
function(){
const intestine_organ_mono = (() => {
  const OX = 1, OY = 2;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const wave = s => Math.sin(s * 0.22 - T * 2);
    const pts = [[13, 56], [12, 44], [12, 30], [13, 17], [22, 11], [36, 13], [50, 11], [59, 17], [61, 30], [60, 44], [56, 54], [46, 57], [39, 58], [37, 65]];
    const big = [];
    let len = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 2.6);
      for (let j = 0; j < n; j++) big.push([x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n, len + d * j / n]);
      len += d;
    }
    big.push([37, 63, len]);
    const rad = s => s > 132 ? 3.2 : 5.4 + 0.9 * Math.abs(Math.sin(s * 0.42)) + 0.9 * Math.max(0, wave(s));
    // 大腸（暗めの網点で小腸と分ける）
    part(() => {
      for (const [x, y, s] of big) ell(x, y, rad(s), rad(s), 0.3);
      for (const [x, y, s] of big) ell(x - 0.8, y - 0.8, rad(s) - 1.7, rad(s) - 1.7, wave(s) > 0.6 ? 0.82 : 0.55);
      for (const [x, y, s] of big) rect(x - 2.5, y - 2.5, 1.5, 1.5, wave(s) > 0.6 ? 1 : 0.8, true);
      for (let k = 4; k < big.length - 4; k += 3) {
        const [x, y, s] = big[k], [x2, y2] = big[k + 2];
        const d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d, r = rad(s);
        line(x - nx * r, y - ny * r, x - nx * 2, y - ny * 2, 0, 2, true);
        line(x + nx * r, y + ny * r, x + nx * 2, y + ny * 2, 0, 2, true);
      }
    });
    part(() => { ell(13, 58, 6, 5.5, sph(13, 58, 7.5, 7, 0.2, 0.85)); seg(14, 62, 19, 65, 1.6, 1.2, 0.6); });
    // 小腸
    [23, 31.5, 40, 48.5].forEach((y, k) => {
      const dir = k % 2 ? -1 : 1;
      const at = u => {
        const t = u / 22;
        return [dir > 0 ? 24 + 24 * t : 48 - 24 * t, y + Math.sin(t * Math.PI * 3 + k) * 1.2, k * 40 + u * 1.3];
      };
      part(() => {
        for (let u = 0; u <= 22; u++) {
          const [x, yy, s] = at(u), r = 3.6 + 1.1 * wave(s);
          ell(x, yy, r, r, 0.95);
        }
        if (k < 3) {
          const ex = dir > 0 ? 48 : 24;
          for (let u = 0; u <= 8; u++) {
            const a = -Math.PI / 2 + Math.PI * u / 8;
            ell(ex + dir * Math.cos(a) * 3.5, y + 4.2 + Math.sin(a) * 4.2, 3.4, 3.4, 0.95);
          }
        }
        for (let u = 1; u <= 21; u++) {
          const [x, yy, s] = at(u), r = 3.6 + 1.1 * wave(s);
          rect(x - 0.5, yy + r - 1.6, 1.5, 1.6, 0.55, true);
          if (wave(s) > 0.3) rect(x - 0.5, yy - r + 1.2, 1.5, 1, 1, true);
          if (u % 4 === 2) arc(x, yy, r * 0.5, r - 0.6, -1.1, 1.1, 0.25, 1, true);
        }
      });
    });
    const blink = f === 34 || f === 35;
    part(() => { ell(36.5, 33, 8.5, 4.5, 1); }, 0);
    for (const x of [31, 42]) {
      if (blink) line(x - 1.2, 32, x + 1.2, 32, 0, 2);
      else { ell(x, 31.5, 1.5, 2, 0); ell(x - 0.5, 30.6, 0.4, 0.4, 1); }
    }
    curve([[35, 34], [36.5, 35.3], [38, 34]], 0, 2);
    for (const x of [27, 46]) for (let k = -1; k <= 1; k++) line(x + k * 1.4 - 0.5, 36, x + k * 1.4 + 0.5, 34, 0, 1);
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 66 : 6, f < 24 ? 8 : 24, k < 2 || k > 5 ? 1.2 : 2.4);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return intestine_organ_mono;
},
function(){
const nose_bubble_mono = (() => {
  const OX = 5, OY = 3;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const br = f % 48 < 36 ? (f % 48) / 36 : 0;
    const dy = Math.round(br * 1.2);
    part(() => {
      ell(32, 56, 28, 9.5, sph(32, 56, 34, 14, 0.5, 1.3));
      poly([[4, 51], [12, 54], [6, 60]], 0.8); poly([[61, 51], [52, 54], [59, 60]], 0.65);
      curve([[10, 57], [18, 61], [28, 62]], 0, 1); curve([[55, 58], [46, 61]], 0, 1);
    });
    part(() => {
      ell(30, 29 + dy, 25, 23, 0);
      arc(30, 29 + dy, 22.5, 20.5, 3.2, 4.3, 0.6, 1);
    });
    part(() => { ell(9, 37 + dy, 4.5, 5, 0.9); arc(9.5, 37 + dy, 2, 2.6, 1.6, 4.6, 0, 1); });
    part(() => { ell(32, 35 + dy, 21, 19, sph(32, 33 + dy, 28, 26, 0.55, 1.6)); });
    part(() => {
      poly([[9, 31], [10, 18], [19, 10], [32, 7], [45, 11], [53, 22], [54, 33], [49, 25], [46, 29], [41, 21], [37, 27], [32, 20], [26, 28], [23, 21], [16, 29], [14, 25]].map(q => [q[0], q[1] + dy]), 0);
      curve([[15, 19 + dy], [21, 13 + dy], [30, 10 + dy]], 1, 2);
      curve([[17, 21 + dy], [21, 17 + dy], [26, 14 + dy]], 0.5, 1);
      curve([[38, 11 + dy], [45, 15 + dy], [49, 21 + dy]], 0.6, 1);
      line(32, 12 + dy, 32, 19 + dy, 0.5, 1);
    });
    part(() => { seg(32, 8 + dy, 39, 4 + dy + (f % 24 < 12 ? 0 : 1), 2.2, 0.8, 0); });
    for (const x of [22, 42]) {
      curve([[x - 4, 35 + dy], [x - 2, 37.4 + dy], [x + 2, 37.4 + dy], [x + 4, 35 + dy]], 0, 3);
      line(x - 3.5, 37 + dy, x - 5, 39 + dy, 0, 1); line(x, 38 + dy, x, 39.5 + dy, 0, 1); line(x + 3.5, 37 + dy, x + 5, 39 + dy, 0, 1);
      curve([[x - 3, 30.5 + dy], [x, 29.6 + dy], [x + 3, 30.5 + dy]], 0, 1);
    }
    for (const x of [17, 46]) {
      for (let k = -2; k <= 2; k++) line(x + k * 1.6 - 0.6, 44.5 + dy, x + k * 1.6 + 0.6, 42 + dy, 0, 1);
    }
    curve([[33, 40 + dy], [34, 42 + dy], [33, 43 + dy], [32, 43 + dy]], 0, 1);
    part(() => { ell(30, 49 + dy, 2.6, 1.8 + (br > 0.5 ? 0.6 : 0), 0); ell(30, 50 + dy, 1.2, 0.6, 0.55); }, 0);
    // 鼻ちょうちん
    const t = f % 48;
    const nx = 34, ny = 43 + dy;
    if (t < 40) {
      const g0 = Math.min(1, t / 37);
      const r = 2.4 + 12.6 * (g0 * g0 * (3 - 2 * g0)) + (t > 36 ? (t % 2) * 0.6 : 0);
      const cx = nx + r * 0.72 + 0.5, cy = ny + r * 0.42;
      part(() => {
        ell(cx, cy, r, r, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          const s = (x - cx) + (y - cy);
          return d > r * 0.66 && s > 0 ? 0.7 : 1;
        });
        ring(cx, cy, r, r, 0.7, 0);
      }, 1);
      if (r > 5) arc(cx, cy, r * 0.66, r * 0.66, 3.4, 4.5, 0.35, 2);
      if (r > 6) ring(cx + r * 0.38, cy + r * 0.34, 1.2, 1.2, 0.6, 0);
      seg(nx - 1, ny, nx + 2, ny + 1, 0.8, 0.8, 1);
    } else {
      const d = t - 40;
      const cx = 45, cy = 50 + dy;
      if (d < 5) {
        for (let q = 0; q < 10; q++) {
          const a = q * Math.PI / 5;
          const r = 8 + d * 1.2;
          part(() => { line(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, cx + Math.cos(a) * (r + 2.4), cy + Math.sin(a) * (r + 2.4) * 0.9, 1, 2); }, 1);
        }
      }
      if (d >= 4) part(() => { ell(35, 44 + dy, 2, 2, 1); }, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nose_bubble_mono;
},
function(){
const blush_cheeks_mono = (() => {
  const OX = 2, OY = 4;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const lv = (1 - Math.cos(T)) / 2;
    const squeeze = lv > 0.55 ? 1 : 0;
    part(() => { rect(27, 54, 19, 11, 0.7); rect(29, 56, 9, 9, 0.9); });
    part(() => {
      fill(5, 14, 67, 62, (x, y) => {
        const m = ((x - 36) / 27) ** 2 + ((y - 24) / 36) ** 2 <= 1;
        const l = ((x - 19) / (13 + lv * 0.4)) ** 2 + ((y - 39) / 15) ** 2 <= 1;
        const r = ((x - 53) / (13 + lv * 0.4)) ** 2 + ((y - 39) / 15) ** 2 <= 1;
        return m || l || r;
      }, (x, y) => {
        const v = -(x - 36) / 70 - (y - 34) / 45;
        return v > -0.35 ? 1 : v > -0.55 ? 0.88 : 0.72;
      });
    });
    part(() => {
      poly([[9, 8], [20, 4], [36, 3], [52, 4], [63, 8], [66, 26], [62, 20], [59, 24], [56, 16], [49, 21], [45, 15], [38, 22], [33, 15], [25, 21], [21, 15], [15, 24], [12, 19], [6, 27]], 0);
      curve([[13, 11], [22, 7], [33, 6]], 1, 2);
      curve([[15, 14], [20, 11], [26, 10]], 0.5, 1);
      curve([[40, 6], [50, 7], [57, 10]], 0.6, 1);
      line(33, 9, 33, 14, 0.5, 1); line(46, 10, 45, 14, 0.5, 1);
    });
    for (const x of [18, 54]) {
      const rx = 7.5 + lv * 2.5, ry = 5 + lv * 2;
      fill(x - rx, 41 - ry, x + rx, 41 + ry, (px, py) => ((px - x) / rx) ** 2 + ((py - 41) / ry) ** 2 <= 1, (px, py) => {
        const d = ((px - x) / rx) ** 2 + ((py - 41) / ry) ** 2;
        if (d > 0.62) return 0.9;
        return d < 0.3 && lv > 0.6 ? 0.55 : 0.75 - lv * 0.1;
      });
      const sh = Math.sin(T * 4 + x) * lv;
      for (let k = -1; k <= 1; k++) {
        const bx = x + k * 5 + sh;
        line(bx - 1.5, 44, bx + 2, 38, 0, lv > 0.4 ? 3 : 2);
      }
      ell(x - 5, 35, 2.4, 1.4, 1);
    }
    for (const x of [23, 49]) {
      curve([[x - 4, 28], [x - 2, 30.3], [x + 2, 30.3], [x + 4, 28]], 0, 3);
      line(x - 3, 30, x - 4, 32, 0, 1); line(x, 31, x, 32.8, 0, 1); line(x + 3, 30, x + 4, 32, 0, 1);
      curve([[x - 4, 23.5 - lv], [x, 22.5], [x + 4, 23.5 + lv * 0.5]], 0, 2);
    }
    curve([[36, 36.5], [37, 38], [35.8, 38.4]], 0, 1);
    if (squeeze) {
      curve([[33, 47], [35, 45], [37, 47], [39, 45]], 0, 2);
      line(31, 45, 31.5, 47, 0, 1); line(41, 45, 40.5, 47, 0, 1);
      line(34, 49.5, 38, 49.5, 0.3, 1);
    } else {
      curve([[33, 46], [35, 47], [37, 47], [39, 46]], 0, 2);
      line(35, 49.5, 37, 49.5, 0.3, 1);
    }
    curve([[29, 55], [36, 58], [43, 55]], 0.4, 1, true);
    if (lv > 0.7) {
      const k = f % 6;
      spark(5, 24, k < 3 ? 1.2 : 2.4);
      spark(66, 30, k < 3 ? 2.4 : 1.2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return blush_cheeks_mono;
},
function(){
const superconductor_levitation_mono = (() => {
  const OX = 1, OY = 1;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    part(() => {
      ell(36, 57, 27, 8, 0);
      rect(8.7, 49, 55.6, 8, 0);
      line(13, 54, 13, 58, 0.6, 3); line(17, 55.5, 17, 61, 0.35, 2); line(58, 54, 58, 59, 0.3, 2);
      arc(36, 57, 26, 7, 0.5, 2.6, 0.45, 1);
    });
    part(() => {
      ell(36, 49, 27, 8, 0.25);
      ell(36, 49, 23, 6.2, (x, y) => (x - 36) / 27 + (y - 49) / 8 < -0.35 ? 0.35 : 0.08);
      arc(36, 49, 25, 7, 3.4, 4.6, 1, 2);
    }, 1);
    const bob = Math.round(3 * Math.sin(T));
    ell(36, 50, 10 - bob * 0.7, 2.8 - bob * 0.2, 0);
    const mist = (x, y, r, side) => {
      const p = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8 - 0.5;
        p.push([x + u * r * 4.2, y + Math.sin(u * 6.5 + f * Math.PI / 12) * r * 0.45 - side * u * r * 0.8]);
      }
      part(() => { curve(p, 1, r > 2 ? 3 : 2); }, 1);
      part(() => { ell(x - side * r * 1.6, y - r * 0.9, 0.5, 0.5, 1); }, 1);
    };
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      const x = 36 - 10 - p * 15, y = 49 + Math.sin(p * 6) * 2;
      mist(x, y, 1.2 + Math.sin(p * Math.PI) * 1.5, -1);
      mist(72 - x, y + 1, 1.2 + Math.sin(p * Math.PI) * 1.5, 1);
    }
    [[11, 0], [19, 20], [31, 8], [44, 30], [54, 14], [61, 38]].forEach(([x0, o]) => {
      const p = ((f + o) % 48) / 48;
      const x = x0 + (x0 - 36) * p * 0.14 + Math.sin(p * 9) * 1.5;
      mist(x, 53 + p * 10, 0.9 + Math.sin(p * Math.PI) * 1.4, x0 < 36 ? -1 : 1);
    });
    // 回転する立方体磁石
    const cx = 36, ty = 17 + bob, R = 15, H = 15;
    const rot = f * Math.PI / 96 + 0.3;
    const corner = k => {
      const a = rot + k * Math.PI / 2;
      return [cx + Math.cos(a) * R, ty + Math.sin(a) * R * 0.45, Math.sin(a + Math.PI / 4), Math.cos(a + Math.PI / 4)];
    };
    part(() => {
      for (let k = 0; k < 4; k++) {
        const p = corner(k), q = corner((k + 1) % 4);
        if (p[2] <= 0) continue;
        const lit = p[3] < -0.35 ? 0.82 : p[3] < 0.35 ? 0.55 : 0.25;
        poly([[p[0], p[1]], [q[0], q[1]], [q[0], q[1] + H], [p[0], p[1] + H]], lit);
        line(p[0], p[1] + H, q[0], q[1] + H, 0, 2);
        line(p[0], p[1], p[0], p[1] + H, 0, 2);
        line(q[0], q[1], q[0], q[1] + H, 0, 2);
      }
      const top = [0, 1, 2, 3].map(k => [corner(k)[0], corner(k)[1]]);
      poly(top, 0.96);
      for (let k = 0; k < 4; k++) line(top[k][0], top[k][1], top[(k + 1) % 4][0], top[(k + 1) % 4][1], 0, 2);
    });
    line(cx - 6, ty, cx - 1, ty - 2.4, 0.5, 2);
    const k = f % 24;
    if (k < 10) spark(f < 24 ? 26 : 46, ty + (f < 24 ? 8 : -1), k < 3 || k > 6 ? 1.2 : 3);
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 6) % 24;
      const x = 23 + i * 9, y = 43 - p / 4;
      if (p < 14) line(x, y, x, y - 1.2, p % 4 < 2 ? 0 : 0.4, 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return superconductor_levitation_mono;
},
function(){
const ferrofluid_spikes_mono = (() => {
  const OX = 1, OY = -1;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const mx = Math.sin(T) * 4;
    part(() => {
      rect(25 + mx, 62, 11, 4, 0.25); rect(36 + mx, 62, 11, 4, 0.85);
      line(25 + mx, 62, 35 + mx, 62, 1, 1); line(36 + mx, 62, 46 + mx, 62, 1, 1);
    });
    part(() => { ell(36, 52, 31, 9, 0.75); });
    part(() => { ell(36, 50.5, 29, 7.5, 1); ell(36, 51, 26, 6, 0.94); }, 1);
    line(8, 55, 20, 59, 0, 1); line(52, 59, 64, 55, 0, 1); line(22, 60, 50, 60, 0, 1);
    part(() => { ell(36, 50, 23, 6.5, 0); arc(36, 50, 20.5, 5, 0.6, 2.4, 0.55, 1); });
    const spikes = [
      [23, 47, 11, 4], [49, 47, 11, 4], [30, 46, 21, 4.6], [43, 46, 20, 4.6],
      [36, 48, 32, 6.5], [18, 50, 9, 3.6], [54, 50, 9, 3.6],
      [27, 52, 17, 4.8], [46, 52, 16, 4.8], [37, 55, 11, 4.4]
    ];
    spikes.forEach(([x, y, h, w], i) => {
      const near = 1 - Math.min(1, Math.abs(x - 36 - mx * 2.5) / 30);
      const hh = h * (0.55 + 0.5 * near + 0.12 * Math.sin(T * 3 + i * 1.3));
      const tip = x + (mx + 36 - x) * -0.08 + (x - 36) * 0.18;
      const side = (t, s) => [x + (tip - x) * t + s * (w * Math.pow(1 - t, 1.8) + 0.45), y - hh * t];
      part(() => {
        const L = [], R = [];
        for (let k = 0; k <= 8; k++) { L.push(side(k / 8, -1)); R.unshift(side(k / 8, 1)); }
        poly(L.concat(R), 0);
        ell(x, y, w + 0.8, 2.6, 0);
      });
      // 左の光沢と右の反射
      const gl = [], gr = [];
      for (let k = 1; k <= 7; k++) {
        const t = k / 9, a = side(t, -1), b = side(t, 1);
        gl.push([a[0] + 1.3, a[1]]); gr.push([b[0] - 1, b[1]]);
      }
      curve(gl, 1, w > 4 ? 2 : 1, true);
      curve(gr.slice(0, 4), 0.45, 1, true);
      const sweep = ((f * 2 + i * 7) % 48) * 0.8 / hh;
      if (sweep < 0.8) { const a = side(sweep, -1); ell(a[0] + 1.6, a[1], 1, 1.6, 1, true); }
      const p = (f + i * 5) % 24;
      if (p < 7) spark(tip, y - hh, p < 2 || p > 4 ? 1.2 : 2.4);
    });
    line(26, 53, 31, 55, 0.6, 2); line(17, 50, 20, 52, 1, 2); ell(50, 53, 0.6, 0.6, 0.7);
    line(10, 49, 16, 46, 1, 2); line(55, 57, 61, 55, 1, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ferrofluid_spikes_mono;
},
function(){
const armillary_sphere_mono = (() => {
  const OX = 1, OY = 4;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const cx = 36, cy = 30;
    const ringPts = (R, ax, ay, az) => {
      const out = [];
      for (let k = 0; k <= 72; k++) {
        const t = k / 72 * Math.PI * 2;
        const x = Math.cos(t) * R, y = Math.sin(t) * R;
        const y1 = y * Math.cos(ax), z1 = y * Math.sin(ax);
        const x2 = x * Math.cos(ay) + z1 * Math.sin(ay), z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
        out.push([cx + x2 * Math.cos(az) - y1 * Math.sin(az), cy + x2 * Math.sin(az) + y1 * Math.cos(az), z2]);
      }
      return out;
    };
    const rings = [
      ringPts(24, 1.25, 0, -0.42),
      ringPts(20.5, T / 2 + 0.5, 0.25, 0),
      ringPts(16.5, 0.3, T / 2 + 1.9, 0.5)
    ];
    const draw = front => {
      rings.forEach(pts => {
        part(() => {
          for (let k = 1; k < pts.length; k++) {
            const a = pts[k - 1], b = pts[k];
            if ((b[2] >= 0) !== front) continue;
            line(a[0], a[1], b[0], b[1], front ? 1 : 0.5, front ? 3 : 2);
            if (front && k % 6 === 0) line(b[0], b[1], b[0], b[1], 0, 1);
          }
        }, front ? 2 : 1);
      });
    };
    part(() => {
      poly([[30, 56], [43, 56], [46, 61], [27, 61]], 0.3);
      ell(36.5, 62, 16, 3.6, sph(36.5, 62, 20, 6, 0.15, 0.95));
      rect(21, 62, 32, 3, 0.3); line(21, 62, 52, 62, 1, 2); rect(25, 64, 24, 1, 0);
      line(31, 58, 34, 60, 1, 1);
    });
    part(() => { rect(34, 53, 5, 6, cyl(34, 38, 0.25, 1.2)); });
    part(() => {
      ring(cx, cy, 27.4, 27.4, 2.8, (x, y) => { const s = (x - cx) + (y - cy); return s < -20 ? 1 : s > 18 ? 0.3 : 0.65; });
      for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12;
        line(cx + Math.cos(a) * 26.6, cy + Math.sin(a) * 26.6, cx + Math.cos(a) * 25.4, cy + Math.sin(a) * 25.4, 0, 1);
      }
    });
    draw(false);
    part(() => { seg(27, 8, 45, 52, 0.9, 0.9, 0.8); }, 1);
    part(() => {
      ell(cx, cy, 8.5, 8.5, sph(cx, cy, 10, 10, 0.05, 0.8));
      const off = f * 24 / 48;
      for (const [lx, ly, rx, ry] of [[2, -3, 3.5, 2.5], [8, 2, 2.5, 3.5], [15, -1, 4, 2.5], [20, 4, 2.5, 2]]) {
        const x = cx - 12 + ((lx + off) % 24);
        ell(x, cy + ly, rx, ry, 0, true);
        ell(x - 0.5, cy + ly - 0.5, rx - 1, ry - 1, 0.9, true);
      }
      ell(33, 26, 1.4, 1, 1);
    });
    draw(true);
    part(() => { ell(36, 3.5, 2, 2, sph(36, 3.5, 2.6, 2.6, 0.4, 1.4)); });
    part(() => { ell(36, 55, 4, 2.6, sph(36, 55, 5, 3.4, 0.3, 1.3)); });
    const k = f % 16;
    if (k < 8) spark([18, 56, 47][Math.floor(f / 16)], [13, 40, 8][Math.floor(f / 16)], k < 2 || k > 5 ? 1.2 : 2.4);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return armillary_sphere_mono;
},
function(){
const crystal_growing_mono = (() => {
  const OX = 1, OY = 2;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    part(() => {
      poly([[13, 15], [60, 15], [60, 60], [56, 65], [17, 65], [13, 60]], 1);
      rect(57, 16, 3, 44, 0.7, true);
    });
    poly([[16, 23], [58, 23], [58, 60], [55, 63], [18, 63], [16, 60]], (x, y) => y > 56 || x > 52 ? 0.75 : 0.9);
    line(16, 23, 58, 23, 0, 2);
    line(17, 25, 30, 25, 1, 2); line(44, 25, 56, 25, 1, 2);
    part(() => { rect(10, 13, 53, 3, 0.85); line(10, 13, 62, 13, 1, 2); });
    part(() => {
      rect(6, 8, 61, 4, 0.55); line(6, 8, 66, 8, 1, 2);
      line(12, 10, 22, 10, 0, 1); line(46, 10, 58, 10, 0, 1);
    });
    part(() => { rect(33, 7, 7, 6, 1); line(33, 9, 39, 9, 0, 1); line(33, 11, 39, 11, 0, 1); });
    line(36.3, 13, 36.3, 30, 0, 2);
    const gems = [
      [36, 42, 36, 24, 5.5], [34, 43, 22, 33, 4.5], [39, 43, 51, 33, 4.5],
      [34, 46, 23, 53, 4.5], [39, 46, 50, 52, 4.2], [36, 46, 35, 59, 5]
    ];
    const lit = Math.floor(f / 8);
    gems.forEach(([bx, by, tx, ty, w], i) => {
      const d = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / d, uy = (ty - by) / d, nx = -uy, ny = ux;
      const sx = tx - ux * w * 1.1, sy = ty - uy * w * 1.1;
      const on = lit % 6 === i;
      part(() => {
        poly([[bx + nx * w, by + ny * w], [sx + nx * w, sy + ny * w], [tx, ty], [bx, by]], on ? 1 : 0.5);
        poly([[bx - nx * w, by - ny * w], [sx - nx * w, sy - ny * w], [tx, ty], [bx, by]], on ? 0.72 : 0.18);
        line(bx, by, tx, ty, 1, 2);
        line(sx + nx * w, sy + ny * w, tx - ux * 2, ty - uy * 2, on ? 0 : 1, 1);
      });
    });
    part(() => {
      poly([[36, 36], [44, 43], [36, 51], [29, 43]], 0.45);
      poly([[36, 36], [36, 44], [29, 43]], 0.9);
      poly([[36, 44], [44, 43], [36, 51]], 0.18);
      line(36, 36, 36, 50, 1, 2); line(29, 43, 36, 44, 1, 1); line(36, 44, 44, 43, 1, 1);
    });
    const g0 = gems[lit % 6], k = f % 8;
    spark(g0[0] + (g0[2] - g0[0]) * 0.7, g0[1] + (g0[3] - g0[1]) * 0.7, k < 2 || k > 5 ? 1.2 : 3);
    [[20, 0, 1.8], [54, 16, 1.5], [24, 30, 1.2], [50, 40, 2]].forEach(([x, o, r]) => {
      const p = ((f + o) % 48) / 48;
      const y = 60 - p * 33, xx = x + Math.sin(p * 12) * 1.3;
      ell(xx, y, r + 0.3, r + 0.3, 0);
      ell(xx - 0.2, y - 0.2, r - 0.4, r - 0.4, 1);
    });
    line(19, 28, 19, 52, 0.35, 1); line(20.5, 28, 20.5, 40, 1, 2); line(19, 56, 19, 58, 0.35, 1);
    for (let y = 30; y <= 54; y += 6) line(53, y, 57, y, 0, 1);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return crystal_growing_mono;
},
function(){
const cheongsam_dress_mono = (() => {
  const OX = 1, OY = 3;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const sway = y => y > 40 ? Math.sin(T - (y - 40) * 0.07) * 2.6 * (y - 40) / 25 : 0;
    const prof = [[10, 9], [14, 14], [19, 11.5], [24, 10.5], [30, 8], [33, 8.2], [40, 12], [44, 12.6], [54, 11.6], [63, 10.8], [65, 11]];
    const half = y => {
      for (let k = 1; k < prof.length; k++) {
        if (y <= prof[k][0]) {
          const [y0, w0] = prof[k - 1], [y1, w1] = prof[k];
          return w0 + (w1 - w0) * (y - y0) / (y1 - y0);
        }
      }
      return 11;
    };
    const slitR = y => 40 + sway(y) + (y - 47) * 0.28;
    part(() => { poly([[27, 11], [19, 14], [17, 22], [24, 23], [28, 16]], 0.3); line(18, 21, 24, 22, 1, 2); line(20, 14.5, 26, 12, 1, 1); });
    part(() => { poly([[45, 11], [53, 14], [55, 22], [48, 23], [44, 16]], 0.15); line(48, 22, 54, 21, 1, 2); });
    part(() => {
      fill(20, 10, 54, 65.5, (x, y) => {
        if (y < 9.5 || y > 65.5) return false;
        const w = half(y), o = sway(y), x0 = 36 - w + o - 0.5, x1 = 36 + w + o + 0.5;
        if (x < x0 || x > x1) return false;
        if (y < 13 && (x - x0 < 13 - y || x1 - x < 13 - y)) return false;
        if (y > 47 && x > 40 + o + (65 - y) * 0.05 && x < slitR(y)) return false;
        return true;
      }, (x, y) => {
        const w = half(y), o = sway(y);
        const u = (x - 36 + w - o) / (2 * w);
        let v = u < 0.1 ? 0.12 : u < 0.34 ? 0.3 : u < 0.7 ? 0.16 : u < 0.9 ? 0.08 : 0;
        if (y > 44) {
          const fold = Math.sin((x - o) * 0.75 + 1);
          if (fold > 0.75) v = 0.35; else if (fold < -0.8) v = 0;
        }
        return v;
      });
    });
    // 裾と切れ込みの縁取り
    const hemL = [], hemS = [], hemS2 = [];
    for (let x = 25.5; x <= 47; x += 1.5) hemL.push([x + sway(63), 63.2]);
    curve(hemL, 1, 2, true);
    for (let y = 48; y <= 65; y += 1) { hemS.push([slitR(y) + 0.6, y]); hemS2.push([39 + sway(y), y]); }
    curve(hemS, 1, 2, true); curve(hemS2, 1, 1, true);
    part(() => {
      poly([[30, 4], [42, 4], [43, 11], [29, 11]], 0.25);
      line(30, 4.3, 42, 4.3, 1, 2); line(29, 10, 43, 10, 1, 2);
      line(36, 4, 36, 10, 0, 2); line(31.5, 6, 31.5, 8.5, 0.75, 1);
    });
    ell(34.6, 7, 0.6, 0.6, 1); ell(37.6, 7, 0.6, 0.6, 1);
    const seam = [];
    for (let k = 0; k <= 14; k++) seam.push([36 + k * 0.72, 11 + k * 0.75 + Math.sin(k / 14 * Math.PI) * 2.5]);
    curve(seam, 1, 2, true);
    for (const [x, y] of [[37, 13], [42, 19], [46, 23]]) {
      line(x - 2, y + 2, x + 2, y - 2, 1, 2);
      ell(x, y, 1, 1, 1); ell(x, y, 0.3, 0.3, 0);
      ell(x - 2, y + 2, 0.6, 0.6, 1); ell(x + 2, y - 2, 0.6, 0.6, 1);
    }
    // 牡丹の刺繍
    const peony = (x, y, r) => {
      x += sway(y);
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - 0.5;
        const px = x + Math.cos(a) * r * 0.95, py = y + Math.sin(a) * r * 0.85;
        ell(px, py, r * 0.62, r * 0.62, 0, true);
        ell(px, py, r * 0.62 - 0.6, r * 0.62 - 0.6, k >= 2 && k <= 4 ? 1 : 0.8, true);
      }
      ell(x, y, r * 0.55, r * 0.55, 0);
      ell(x, y, r * 0.3, r * 0.3, 1);
      ell(x, y, 0.3, 0.3, 0);
    };
    const leaf = (x, y, dx, dy) => {
      const o = sway(y);
      seg(x + o, y, x + dx + o, y + dy, 1.3, 0.3, 0.75, true);
      line(x + o, y, x + o + dx * 0.8, y + dy * 0.8, 0, 1, true);
    };
    leaf(29, 49, -4, -6); leaf(34, 56, 4, 3); leaf(27, 55, -1, 6); leaf(31, 25, -5, 4); leaf(34, 22, 3, -4);
    peony(31, 51, 4.6);
    peony(30, 22, 3);
    peony(35, 40, 2.2);
    curve([[33, 46], [34, 44], [35, 43]], 1, 1, true); curve([[30, 56], [31, 58], [32, 60]], 1, 1, true);
    // 刺繍を走る光
    const sweep = (f % 24) * 4 + 20;
    fill(16, 4, 56, 65, (x, y) => Math.abs(x + y - sweep) <= 1.6, (x, y) => ((Math.floor(x * 2) + Math.floor(y * 2)) % 4 === 0 ? 1 : null), true);
    const k = f % 24;
    if (k >= 6 && k < 14) spark(31 + sway(51), 51, k < 8 || k > 11 ? 1.2 : 3);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cheongsam_dress_mono;
}
]);
