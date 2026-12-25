window.pixelBatch("4031-mono",[
function(){
const aqueduct_bridge_mono = (() => {
  const OX = 2, OY = -2;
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
    const arch = (x, y, cx, r, top) => y >= top + r ? Math.abs(x - cx) <= r : (x - cx) ** 2 + (y - top - r) ** 2 <= r * r + 1;
    const blocks = (x0, y0, x1, y1) => {
      for (let y = y0, row = 0; y < y1; y += 5, row++) {
        line(x0, y, x1, y, 0, 1, true);
        for (let x = x0 + (row % 2) * 4; x < x1; x += 8) line(x, y, x, y + 5, 0, 1, true);
        for (let x = x0 + 2; x < x1; x += 11) line(x + row % 3, y + 3, x + row % 3 + 2, y + 3, 0, 1, true);
      }
    };
    part(() => {
      fill(4, 40, 61, 64.5, (x, y) => ![14, 32.5, 51].some(cx => arch(x, y, cx, 7, 44)), x => x % 18.5 > 13 ? 0.7 : 0.88);
      blocks(4, 45, 62, 65);
      for (const cx of [14, 32.5, 51]) {
        fill(cx - 10, 41, cx + 10, 65, (x, y) => !arch(x, y, cx, 7, 44) && arch(x, y, cx, 9.4, 41.6), 1);
        arc(cx, 51, 9.4, 9.4, Math.PI, Math.PI * 2, 0, 1);
        for (let k = 1; k < 6; k++) {
          const a = Math.PI + k * Math.PI / 6;
          line(cx + Math.cos(a) * 7.4, 51 + Math.sin(a) * 7.4, cx + Math.cos(a) * 9.4, 51 + Math.sin(a) * 9.4, 0, 1);
        }
        arc(cx, 51, 7.4, 7.4, Math.PI, Math.PI * 2, 0, 2, true);
        line(cx + 7.4, 51, cx + 7.4, 62, 0, 2, true);
      }
      rect(4, 62, 58, 3, 0.35, true);
    });
    part(() => { rect(4, 37, 59, 4, 0.85); line(4, 37, 62, 37, 1, 2); line(4, 40, 62, 40, 0.25, 2); });
    part(() => {
      const cs = [10.5, 21.5, 32.5, 43.5, 54.5];
      fill(6, 24, 59, 36.5, (x, y) => !cs.some(cx => arch(x, y, cx, 3.6, 27)), 0.8);
      blocks(6, 25, 60, 36);
      for (const cx of cs) {
        fill(cx - 5.5, 25, cx + 5.5, 36.5, (x, y) => !arch(x, y, cx, 3.6, 27) && arch(x, y, cx, 5.2, 25.4), 1);
        arc(cx, 30.6, 5.2, 5.2, Math.PI, Math.PI * 2, 0, 1);
        arc(cx, 30.6, 3.8, 3.8, Math.PI, Math.PI * 2, 0, 2, true);
      }
    });
    part(() => { rect(4, 21, 58, 4, 0.85); line(4, 21, 61, 21, 1, 2); line(4, 24, 61, 24, 0.25, 2); });
    part(() => {
      rect(5, 16, 57, 5, 0.3);
      for (let x = 5; x < 62; x += 0.5) {
        if (((x - f) % 12 + 12) % 12 < 4) rect(x, 16.5, 0.5, 1, 1);
        if (((x - f * 2) % 16 + 16) % 16 < 3) rect(x, 19, 0.5, 0.5, 1);
      }
    });
    part(() => { rect(4, 14, 3, 8, 0.8); rect(4, 14, 3, 2, 1); });
    part(() => {
      poly([[60, 16], [64, 17], [66, 22], [66, 63], [62, 63], [62, 23], [60, 20]], (x, y) => {
        const p = ((y - f * 2 + (Math.floor(x) % 3) * 4) % 12 + 12) % 12;
        return p < 4 ? 1 : p < 7 ? 0.75 : 0.35;
      });
    });
    part(() => {
      const r = f % 8 < 4 ? 0 : 1;
      ell(61, 63.5, 4 + r, 2.4, 1); ell(65, 63.5 - r, 2.2, 2, 1);
      ell(61, 64.5, 3, 0.8, 0.75, true);
    });
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 4) % 16;
      if (p < 9) part(() => { ell(59 - (i % 2) * 2 + i * 2 + (i - 2) * p / 4, 60 - Math.sin(p / 9 * Math.PI) * 6, 0.6, 0.6, 1); }, 1);
    }
    for (const x of [6, 23, 42, 58]) part(() => { rect(x - 2, 62, 5, 3, 0.7); line(x - 2, 62, x + 2, 62, 1, 2); });
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 18 : 42, 16, k < 2 || k > 5 ? 1.2 : 2.4);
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
return aqueduct_bridge_mono;
},
function(){
const food_truck_mono = (() => {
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
    const dy = f % 12 < 6 ? 0 : 1;
    part(() => {
      poly([[5, 24], [9, 18], [46, 18], [52, 22], [59, 24], [63, 34], [67, 39], [67, 55], [5, 55]].map(p => [p[0], p[1] + dy]), 0.82);
      rect(5, 18 + dy, 45, 4, 1, true);
      rect(5, 47 + dy, 63, 4, 1, true);
      rect(5, 51 + dy, 63, 5, 0.4, true);
      rect(5, 24 + dy, 3, 23, 1, true);
      rect(46, 24 + dy, 2, 31, 0.45, true);
      line(5, 47 + dy, 67, 47 + dy, 0, 1, true); line(5, 51 + dy, 67, 51 + dy, 0, 1, true);
    });
    part(() => {
      poly([[50, 27 + dy], [58, 27 + dy], [62, 39 + dy], [50, 39 + dy]], 0.2);
      line(52, 37 + dy, 57, 29 + dy, 1, 2); line(55, 37 + dy, 58, 33 + dy, 1, 1);
    });
    line(49, 42.5 + dy, 52.5, 42.5 + dy, 0, 2);
    part(() => { ell(65, 44 + dy, 2, 2.4, sph(65, 44 + dy, 2.5, 3, 0.4, 1.4)); }, 1);
    part(() => { rect(64, 51 + dy, 4, 3, 0.9); });
    part(() => { rect(11, 29 + dy, 31, 15, 0); rect(13, 30 + dy, 27, 4, 0.2); });
    // 店員
    part(() => {
      ell(32, 36 + dy, 4, 4, 1);
      ell(32.5, 30 + dy, 3.5, 2.2, 1); rect(29, 30.5 + dy, 7, 2.5, 1);
      line(29, 32.5 + dy, 35.5, 32.5 + dy, 0, 1);
      ell(30, 36 + dy, 0.5, 0.7, 0); ell(33.3, 36 + dy, 0.5, 0.7, 0);
      curve([[30.6, 38 + dy], [31.7, 38.8 + dy], [32.8, 38 + dy]], 0, 1);
      rect(28, 40 + dy, 9, 4, 1); poly([[30.5, 40 + dy], [32.5, 42 + dy], [34.5, 40 + dy]], 0.25);
    }, 1);
    part(() => {
      rect(14, 38 + dy, 9, 6, cyl(14, 23, 0.25, 1.1));
      rect(13, 37 + dy, 11, 1.6, 0.9);
    }, 1);
    part(() => { rect(37, 38 + dy, 3, 6, 0.35); line(37.3, 38.5 + dy, 37.3, 43 + dy, 1, 1); rect(37, 36 + dy, 3, 2, 1); }, 1);
    part(() => { rect(9, 44 + dy, 35, 3, 0.3); line(9, 44 + dy, 43, 44 + dy, 1, 2); });
    // 日よけ（縞）
    const sw = Math.sin(T * 2) * 1.4;
    part(() => {
      fill(8, 21.5, 46, 31.5, (x, y) => {
        const t = (y - 22) / 9;
        if (y < 21.5 || y > 31.5 || x < 11 - 3 * t - 0.5 || x > 42 + 3 * t + 0.5) return false;
        const off = ((x - 8 - sw * t) % 5 + 5) % 5;
        return y < 29.5 || (off - 2.5) ** 2 / 6.3 + (y - 29.5) ** 2 / 4 <= 1;
      }, (x, y) => {
        const t = (y - 22) / 9;
        const col = Math.floor((x - 8 - sw * t) / 5);
        return (col & 1) === 0 ? (y > 29 ? 0 : 0.18) : 1;
      });
      line(11, 22 + dy, 42, 22 + dy, 0, 1, true);
    });
    // 屋根の看板（絵のみ）
    part(() => {
      rect(17, 11 + dy, 20, 8, 1);
      rect(18, 17 + dy, 18, 1, 0.5);
      ell(23, 14.5 + dy, 3, 2, 0.4); line(20, 15 + dy, 26, 15 + dy, 0, 2);
      ell(23, 16.5 + dy, 3, 0.8, 0.2);
      ell(31, 15 + dy, 2.6, 2.6, 0.2); ell(30, 14 + dy, 0.6, 0.6, 1);
      line(31, 12.5 + dy, 32.5, 11.5 + dy, 0, 1);
    });
    part(() => { rect(41, 13 + dy, 4, 6, cyl(41, 45, 0.25, 0.9)); rect(40, 12 + dy, 6, 2, 1); });
    for (const cx of [17, 54]) {
      part(() => {
        ell(cx, 57, 8, 8, 0);
        arc(cx, 57, 6.6, 6.6, 3.3, 4.6, 1, 1);
        ell(cx, 57, 5, 5, sph(cx, 57, 6, 6, 0.45, 1.3));
        const a = T * 2 + cx;
        for (let k = 0; k < 4; k++) {
          const q = a + k * Math.PI / 2;
          line(cx, 57, cx + Math.cos(q) * 4, 57 + Math.sin(q) * 4, 0, 1);
        }
        ell(cx, 57, 1.4, 1.4, 0);
      });
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const y = 36 - p * 5, x = 18 + Math.sin(p * 9 + i) * 2;
      curve([[x, y + dy], [x - 0.5, y - 1.5 + dy], [x + 1, y - 3 + dy]], 1, 2);
      const y2 = 10 - p * 7, x2 = 43 + Math.sin(p * 6) * 3 + p * 6, r = 1 + p * 2.4;
      if (p < 0.9) part(() => { ell(x2, y2 + 0.5, r, r, sph(x2, y2, r * 1.3, r * 1.3, 0.6, 1.4)); }, 1);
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
return food_truck_mono;
},
function(){
const penny_farthing_mono = (() => {
  const OX = 3, OY = 2;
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
    const dy = f % 12 < 6 ? 0 : -1;
    const wheel = (cx, cy, R, spokes, turn) => {
      part(() => {
        ring(cx, cy, R, R, 3.4, 0);
        ring(cx, cy, R - 2.2, R - 2.2, 1.4, 1);
        arc(cx, cy, R - 0.8, R - 0.8, 3.4, 4.5, 1, 1);
      }, 1);
      for (let k = 0; k < spokes; k++) {
        const q = turn + k * Math.PI * 2 / spokes;
        const x = cx + Math.cos(q) * (R - 3.4), y = cy + Math.sin(q) * (R - 3.4);
        line(cx, cy, x, y, 0, k % 3 === 0 ? 3 : 1);
        if (k % 3 === 0) line(cx, cy, x, y, 1, 1);
      }
    };
    wheel(27, 40, 24, 12, f * Math.PI / 48);
    wheel(58, 56, 8.6, 8, f * Math.PI / 16);
    const spine = k => bez([30, 17 + dy], [50, 14 + dy], [57, 36 + dy], [58, 56], k / 14);
    part(() => {
      let q = [30, 17 + dy];
      for (let k = 1; k <= 14; k++) {
        const p = spine(k);
        seg(q[0], q[1], p[0], p[1], 1.7, 1.7, 0);
        q = p;
      }
      const hi = [];
      for (let k = 1; k <= 11; k++) { const p = spine(k); hi.push([p[0], p[1] - 0.8]); }
      curve(hi, 1, 1);
    });
    part(() => {
      seg(27, 40, 31, 11 + dy, 2, 1.6, 0);
      line(26.4, 39, 30.4, 12 + dy, 1, 1);
    });
    part(() => {
      seg(31, 11 + dy, 26, 8 + dy, 1.1, 1.1, 0);
      seg(31, 11 + dy, 38, 9 + dy, 1.1, 1.1, 0);
      seg(26, 8 + dy, 22, 11 + dy, 1.1, 1.1, 0);
    });
    for (const x of [21.5, 39]) {
      const y = (x < 30 ? 12 : 9) + dy;
      part(() => { ell(x, y, 2.6, 2, sph(x, y, 3, 2.5, 0.15, 0.95)); });
    }
    part(() => {
      poly([[34, 12 + dy], [40, 14 + dy], [49, 15 + dy], [50, 18 + dy], [42, 19 + dy], [35, 16 + dy]], 0.3);
      line(36, 13.5 + dy, 46, 16 + dy, 1, 2);
      line(39, 18 + dy, 48, 18 + dy, 0, 1);
      for (let x = 38; x < 48; x += 2) rect(x, 17 + dy, 0.5, 0.5, 1);
    });
    seg(43, 19 + dy, 44, 22 + dy, 0.8, 0.8, 0);
    const q = f * Math.PI / 12;
    for (const s of [1, -1]) {
      const x = 27 + Math.cos(q) * 8 * s, y = 40 + Math.sin(q) * 8 * s;
      part(() => { seg(27, 40, x, y, 1, 1, 1); }, 1);
      part(() => { rect(x - 3, y - 1, 7, 3, 0.35); line(x - 3, y - 1, x + 3, y - 1, 1, 1); });
    }
    part(() => { ell(27, 40, 3.6, 3.6, sph(27, 40, 4.5, 4.5, 0.2, 1.4)); ell(27, 40, 1, 1, 0); });
    part(() => { ell(58, 56, 2, 2, 1); ell(58, 56, 0.6, 0.6, 0); });
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 13 : 41, f < 24 ? 24 : 55, k < 2 || k > 5 ? 1.2 : 2.4);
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
return penny_farthing_mono;
},
function(){
const ink_line_pot_mono = (() => {
  const OX = 2, OY = -7;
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
      rect(4, 56, 64, 7, 0.9);
      rect(4, 63, 64, 2, 0.4);
      line(6, 59, 22, 59, 0, 1); line(30, 61, 58, 61, 0, 1); line(44, 58, 52, 58, 0, 1);
      line(8, 61, 16, 61, 0, 1); line(24, 57, 38, 57, 0, 1);
    });
    if (f >= 19) {
      for (let x = 42; x <= 62; x += 0.5) {
        if (f > 40 && (x * 6 + f) % 5 < 1.5) continue;
        rect(x, 57, 0.5, (x * 2) % 7 < 2 ? 1.5 : 1, 0);
      }
    }
    part(() => {
      poly([[4, 29], [9, 24], [31, 24], [37, 31], [46, 33], [46, 42], [40, 48], [30, 53], [11, 53], [4, 44]], 0.55);
      rect(4, 24, 44, 7, 0.82, true);
      rect(4, 46, 44, 8, 0.32, true);
      line(9, 25, 30, 25, 1, 2); line(31, 31, 44, 34, 1, 2);
      line(5.5, 31, 5.5, 43, 1, 2);
      // 木目
      curve([[7, 40], [8, 45], [12, 49]], 0, 1, true);
      curve([[24, 41], [32, 42], [40, 40], [45, 37]], 0, 1, true);
      curve([[25, 45], [33, 45], [39, 43]], 0, 1, true);
      line(4, 31, 30, 31, 0, 1, true);
    });
    part(() => {
      ell(33.5, 36, 9, 5, sph(33.5, 36, 11, 7, 0.3, 1));
      ell(33.5, 36, 6.5, 3.2, 0);
      line(29, 35, 33, 34, 1, 1); rect(35, 37, 1.5, 0.5, 1);
    }, 1);
    part(() => { ell(15.5, 34, 9, 9, 0.15); });
    const turn = f >= 12 && f < 36 ? (f - 12) * Math.PI / 6 : 0;
    part(() => {
      ring(15.5, 34, 7.4, 7.4, 2.4, (x, y) => (x - 15) + (y - 34) < -4 ? 1 : 0.8);
      for (let k = 0; k < 6; k++) {
        const q = turn + k * Math.PI / 3 + 0.26;
        seg(15.5, 34, 15.5 + Math.cos(q) * 5.5, 34 + Math.sin(q) * 5.5, 0.7, 0.7, 1);
      }
      ell(15.5, 34, 2, 2, 1); ell(15.5, 34, 0.6, 0.6, 0);
    }, 1);
    // 亀と鶴の彫り
    part(() => {
      ell(14, 48, 4.4, 3.2, 1); ell(19, 48, 1.6, 1.4, 1); ell(11.5, 51, 0.8, 0.8, 1); ell(16.5, 51, 0.8, 0.8, 1);
      curve([[11.5, 47], [14, 45.8], [16.5, 47], [16, 49.5], [14, 50.4], [12, 49.5], [11.5, 47]], 0, 1);
      line(14, 46, 14, 50, 0, 1); line(12, 48, 16, 48, 0, 1);
      rect(19.5, 47.5, 0.5, 0.5, 0);
    }, 1);
    part(() => {
      poly([[29, 47], [22, 43], [25, 48]], 1); poly([[30, 47], [37, 42], [34, 48]], 1);
      ell(30, 48, 3.4, 2, 1); line(32, 47, 35.5, 44.5, 1, 2);
      line(23, 44, 27, 47, 0, 1); line(36, 43, 33, 47, 0, 1);
      rect(35.8, 43.8, 1, 1, 0);
      line(29, 50, 28, 52, 1, 1); line(31, 50, 32, 52, 1, 1);
    }, 1);
    part(() => {
      rect(62, 45, 4, 11, 0.6); line(62, 45, 62, 55, 1, 2);
      ell(64, 43, 3, 3, sph(64, 43, 3.8, 3.8, 0.2, 1.2));
    });
    let mid = 46;
    if (f >= 8 && f < 18) mid = 46 - Math.min(12, (f - 7) * 2);
    else if (f >= 18 && f < 21) mid = 57;
    else if (f >= 21 && f < 33) mid = 46 + Math.round((f % 2 ? -1 : 1) * (33 - f) / 2);
    curve([[42, 43], [52, mid], [62, 47]], 0, 2);
    if (f >= 8 && f < 18) {
      part(() => { ell(52, mid - 2, 2.4, 2.4, sph(52, mid - 2, 3, 3, 0.5, 1.4)); line(51, mid - 3, 53, mid - 2.5, 0, 1); });
    }
    if (f >= 19 && f <= 28) {
      const d = f - 18;
      [[-6, -5], [-2, -8], [3, -7], [7, -4], [9, -1], [-9, -2]].forEach(([vx, vy], k) => {
        const x = 52 + vx * d / 7, y = 55 + vy * d / 6 + d * d / 16;
        const r = k % 2 === 0 && d < 7 ? 1.1 : 0.6;
        ell(x, y, r, r, 0);
      });
    }
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 10 : 38, 27, k < 2 || k > 5 ? 1.2 : 2.4);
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
return ink_line_pot_mono;
},
function(){
const hand_loom_mono = (() => {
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
    const h = f % 24, leftward = f >= 24;
    for (let x = 14; x <= 58; x += 3) {
      part(() => { rect(x + 0.5, 13, 1, 46, 1); }, 1);
    }
    // 織り上がった布
    part(() => {
      rect(13, 41, 47, 17, 1);
      rect(13, 41, 47, 3, 0.2); line(13, 41, 59, 41, 0.75, 2);
      for (let x = 13; x < 60; x += 8) {
        const cx = x + 2, cy = 48;
        poly([[cx - 4, cy], [cx, cy - 3.4], [cx + 4, cy], [cx, cy + 3.4]], 0.15, true);
        poly([[cx - 2, cy], [cx, cy - 1.7], [cx + 2, cy], [cx, cy + 1.7]], 1, true);
      }
      line(13, 45, 59, 45, 0, 1); line(13, 52, 59, 52, 0, 1);
      for (let x = 13; x < 60; x += 4) rect(x, 53, 2, 3, 0.25, true);
      rect(13, 55.5, 47, 2.5, 0);
      for (let x = 14; x < 60; x += 3) line(x, 41.5, x, 57, 0.5, 1, true);
    });
    for (const [x, c] of [[6, cyl(6, 13, 0.2, 1)], [60, cyl(60, 67, 0.1, 0.8)]]) {
      part(() => {
        rect(x, 6, 7, 58, c);
        line(x + 2, 17, x + 2, 36, 0, 1); line(x + 4, 24, x + 4, 52, 0, 1); line(x + 3, 44, x + 3, 54, 0, 1);
      });
    }
    part(() => {
      rect(6, 8, 61, 7, 0.75); line(6, 8, 66, 8, 1, 3); line(6, 14, 66, 14, 0.25, 2);
      for (let x = 16; x < 58; x += 9) line(x, 11, x + 4, 11, 0, 1);
    });
    part(() => {
      rect(6, 56, 61, 6, 0.65); line(6, 56, 66, 56, 1, 3); line(6, 61, 66, 61, 0.2, 2);
      for (let x = 14; x < 60; x += 11) line(x, 59, x + 5, 59, 0, 1);
    });
    for (const x of [9, 63]) for (const y of [11, 59]) part(() => { ell(x, y, 1.8, 1.8, sph(x, y, 2.4, 2.4, 0, 1.3)); }, 1);
    part(() => { rect(5, 63, 11, 3, 0.3); });
    part(() => { rect(57, 63, 11, 3, 0.3); });
    let reed = 24;
    if (h >= 11 && h < 13) reed = 30;
    else if (h >= 13 && h < 17) reed = 34;
    else if (h >= 17 && h < 19) reed = 29;
    part(() => {
      rect(9, reed, 55, 3, 0.35); line(9, reed, 63, reed, 1, 2);
      for (let x = 15; x <= 57; x += 3) rect(x, reed + 3, 1, 3, 0);
      rect(9, reed + 6, 55, 2, 0.8);
    });
    const t = Math.min(1, h / 10);
    const ease = t * t * (3 - 2 * t);
    const sx = leftward ? 49 - 26 * ease : 23 + 26 * ease;
    const sy = 37;
    const yarn = f >= 24 ? 0 : 0.3;
    if (h < 15) {
      part(() => { line(leftward ? 58 : 14, 40, sx, 39, yarn, 2); }, 1);
    }
    part(() => {
      poly([[sx - 11.5, sy + 0.5], [sx - 5, sy - 3], [sx + 5, sy - 3], [sx + 11.5, sy + 0.5], [sx + 5, sy + 3.5], [sx - 5, sy + 3.5]], 0.85);
      line(sx - 6, sy - 2.2, sx + 6, sy - 2.2, 1, 2);
      line(sx - 6, sy + 3, sx + 6, sy + 3, 0.3, 2);
      rect(sx - 4, sy - 1, 9, 3, yarn);
      for (let x = sx - 3; x <= sx + 3; x += 2) line(x, sy - 1, x + 1, sy + 1.5, 1, 1);
    });
    if (h === 13 || h === 14) { spark(11, 40, 1.6); spark(61, 40, 1.6); }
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
return hand_loom_mono;
},
function(){
const nutcracker_doll_mono = (() => {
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
    let open = 0, crack = -1;
    if (f >= 6 && f < 10) open = (f - 5) * 1.5;
    else if (f >= 10 && f < 24) open = 6;
    else if (f >= 24) crack = f - 24;
    if (f === 24) open = 2;
    open = Math.round(open);
    part(() => { rect(17, 62, 39, 4, 0.35); line(17, 62, 55, 62, 1, 2); });
    part(() => { rect(27, 50, 8, 9, 1); rect(38, 50, 8, 9, 0.85); });
    for (const [x, fx] of [[26, 24], [37, 37]]) {
      part(() => { rect(x, 55, 10, 7, 0); rect(fx, 59, 12, 3, 0); line(x + 1.5, 56, x + 1.5, 59, 1, 2); line(fx + 1, 59.5, fx + 3, 59.5, 1, 1); });
    }
    // 上着
    part(() => {
      poly([[24, 34], [49, 34], [47, 46], [50, 53], [23, 53], [26, 46]], 0.25);
      rect(23, 34, 8, 20, 0.4, true); rect(43, 34, 8, 20, 0.12, true);
      rect(36, 34, 2, 19, 0, true);
    });
    for (let y = 38; y <= 44; y += 4) {
      line(30, y, 43, y, 1, 2);
      for (const x of [30, 33, 40, 43]) part(() => { ell(x, y, 0.8, 0.8, 1); }, 1);
    }
    part(() => { rect(25, 46, 23, 4, 0); });
    part(() => { rect(33, 45, 7, 6, 1); rect(35, 47, 3, 2, 0); });
    for (const [x, c] of [[20, 0.4], [53, 0.12]]) {
      part(() => {
        seg(x + (x < 30 ? 2 : -2), 37, x, 48, 3.4, 3, c);
        rect(x - 3, 45, 7, 3, 1); line(x - 2, 46.5, x + 2, 46.5, 0.5, 1);
      });
      part(() => { ell(x, 51, 3, 3, sph(x, 51, 4, 4, 0.6, 1.4)); });
    }
    for (const x of [23, 50]) {
      part(() => {
        ell(x, 35, 5.5, 2.6, sph(x, 35, 7, 3.5, 0.5, 1.4));
        for (let k = -4; k <= 4; k += 2) line(x + k, 37, x + k, 39.5, 1, 2);
      });
    }
    part(() => { ell(25, 25, 4.5, 8, 0.85); ell(48, 25, 4.5, 8, 0.7); });
    for (const x of [23, 47]) { curve([[x + 1, 19], [x, 25], [x + 1, 31]], 0, 1, true); curve([[x + 3, 22], [x + 2.5, 28]], 0, 1, true); }
    part(() => { rect(27, 17, 20, 15, 1); rect(44, 17, 3, 15, 0.7); });
    const blink = f === 40 || f === 41;
    for (const x of [31, 41]) {
      line(x - 1, 19, x + 2, 19, 0, 2);
      if (blink) line(x - 1, 23, x + 2, 23, 0, 2);
      else {
        ring(x + 0.5, 22.5, 2.2, 2.2, 0.6, 0);
        ell(x + 0.5, 23, 0.8, 1.2, 0); ell(x + 0.2, 22.3, 0.2, 0.2, 1);
      }
    }
    ell(30, 26.5, 1.6, 1.2, 0.6); ell(44, 26.5, 1.6, 1.2, 0.6);
    part(() => { rect(35, 22, 4, 6, 1); line(38, 23, 38, 27, 0.5, 2); }, 1);
    part(() => {
      rect(29, 30, 16, 2 + open, 0);
      rect(30, 30, 14, 1, 1);
      for (let x = 32; x < 44; x += 3) line(x, 29.5, x, 30.5, 0, 1);
    }, 1);
    if (open >= 4) {
      part(() => {
        ell(36.5, 34, 4, 3, sph(36.5, 34, 5, 4, 0.2, 0.9));
        curve([[36.5, 31], [35.8, 33], [37, 35], [36.5, 37]], 0, 1);
      });
    }
    part(() => {
      const y = 33 + open;
      poly([[27, y - 1], [47, y - 1], [46, y + 4], [42, y + 3], [40, y + 7], [37, y + 5], [34, y + 7], [32, y + 3], [28, y + 4]], 1);
      line(30, y + 2, 32, y + 1, 0, 1); line(36, y + 1, 37, y + 4, 0, 1); line(43, y + 1, 41, y + 3, 0, 1);
      line(32, y + 2, 34, y + 5, 0, 1); line(42, y + 1, 40, y + 5, 0, 1);
    });
    rect(31, 33 + open, 12, 1, 1);
    part(() => { seg(36, 29, 29, 30, 1.8, 1, 1); seg(38, 29, 45, 30, 1.8, 1, 1); line(37, 28, 37, 30, 0, 1); });
    // 高帽子
    part(() => {
      rect(27, 4, 20, 13, 0);
      line(30, 6, 30, 13, 1, 2); line(33, 6, 33, 13, 0.5, 1);
      line(27, 4, 46, 4, 0.5, 1);
    });
    part(() => { rect(26, 13, 22, 3, 1); for (let x = 28; x < 47; x += 3) rect(x, 14, 1, 1, 0); }, 1);
    part(() => { rect(25, 16, 24, 2, 0); });
    part(() => { ell(37, 9, 3, 3, sph(37, 9, 3.8, 3.8, 0.4, 1.4)); ell(37, 9, 0.8, 0.8, 0); });
    part(() => {
      ell(49, 8, 2.4, 5, 0.35); ell(50, 5, 2, 2.4, 0.35);
      line(49, 3.5, 49, 12, 1, 1); line(49, 7, 51, 5, 1, 1); line(49, 10, 51, 8, 1, 1);
    });
    if (crack >= 0 && crack < 14) {
      const d = Math.min(crack, 10);
      for (const s of [-1, 1]) {
        const x = 36.5 + s * (7 + d * 1.6), y = 33 - 4 * Math.sin(Math.min(1, d / 6) * Math.PI) + d * d * 0.22;
        part(() => { ell(x, y, 3, 3, 0.45); ell(x - s * 1.2, y, 1.4, 1.8, 1); });
      }
      if (crack < 5) { spark(16, 30, crack < 2 ? 1.2 : 2.4); spark(57, 30, crack < 2 ? 1.2 : 2.4); }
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
return nutcracker_doll_mono;
},
function(){
const higanbana_flower_mono = (() => {
  const OX = 0, OY = 3;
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
    const sw = y => Math.sin(T) * 2.2 * Math.max(0, (64 - y)) / 36;
    const cx = 36, cy = 31;
    part(() => {
      let q = [36, 65];
      for (let k = 1; k <= 8; k++) {
        const y = 65 - k * 4, p = [36 + sw(y), y];
        seg(q[0], q[1], p[0], p[1], 1.7, 1.7, 0.35);
        q = p;
      }
      for (let y = 36; y < 65; y += 1) line(35 + sw(y), y, 35 + sw(y + 1), y + 1, 1, 1);
    });
    const ox = cx + sw(cy), oy = cy;
    const stamens = [[-28, 1, -10, -9], [-24, -16, -9, -15], [-14, -25, -4, -18], [-2, -28, 3, -18], [11, -26, 6, -18], [22, -19, 10, -17], [28, -5, 12, -13], [27, 12, 14, -3], [-27, 14, -14, -2]];
    stamens.forEach(([ex, ey, mx, my], i) => {
      const w = Math.sin(T * 2 + i) * 0.8;
      const p = [];
      for (let k = 0; k <= 14; k++) p.push(bez([ox, oy], [ox + mx * 0.7, oy + my * 0.7], [ox + mx * 2, oy + my * 1.4], [ox + ex + w, oy + ey + w], k / 14));
      curve(p, 0, 2);
    });
    const petals = [
      [[-17, -14], [-22, -2]], [[17, -14], [22, -2]], [[-8, -19], [-19, -13]], [[9, -19], [19, -12]],
      [[-21, -5], [-19, 9]], [[21, -5], [19, 9]], [[-1, -19], [8, -14]],
      [[-15, 4], [-9, 14]], [[15, 4], [9, 14]], [[-11, -10], [-18, -5]], [[11, -10], [18, -4]], [[-2, 9], [4, 15]]
    ];
    petals.forEach(([m, e], i) => {
      const w = Math.sin(T * 2 + i * 0.8) * 0.7;
      const p0 = [ox, oy], p1 = [ox + m[0] * 0.7, oy + m[1] * 0.7], p2 = [ox + m[0] * 1.3, oy + m[1] * 1.1], p3 = [ox + e[0] + w, oy + e[1] + w];
      part(() => {
        let q = p0;
        for (let k = 1; k <= 12; k++) {
          const t = k / 12, p = bez(p0, p1, p2, p3, t);
          const r = 0.45 + 1.2 * Math.sin(Math.PI * t * 0.9);
          seg(q[0], q[1], p[0], p[1], r, r, i % 3 === 2 ? 0.25 : 0.55);
          q = p;
        }
        const hi = [];
        for (let k = 3; k <= 10; k++) { const p = bez(p0, p1, p2, p3, k / 12); hi.push([p[0], p[1] - 0.6]); }
        curve(hi, 1, i % 3 === 2 ? 1 : 2, true);
      }, 1);
    });
    part(() => { ell(ox, oy + 1, 4, 3.5, sph(ox, oy + 1, 5, 4.5, 0, 0.9)); });
    stamens.forEach(([ex, ey], i) => {
      const w = Math.sin(T * 2 + i) * 0.8;
      const x = ox + ex + w, y = oy + ey + w;
      part(() => { ell(x + 0.5, y + 0.5, 1.3, 1.3, 1); }, 2);
      const p = (f + i * 5) % 48;
      if (p < 10) spark(x + 0.5, y + 0.5, p < 3 || p > 6 ? 1.4 : 2.6);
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
return higanbana_flower_mono;
},
function(){
const diamond_dust_mono = (() => {
  const OX = 3, OY = 1;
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
    // 光の柱（間引いた点の帯）
    for (let y = 3; y < 68; y++) {
      const half = 9 + y * 0.18;
      for (const s of [-1, 1]) {
        if ((y + Math.floor(f / 2)) % 8 < 4) rect(36 + s * half, y, 0.5, 1, 0);
      }
      for (let x = Math.round(36 - half) + 2; x <= Math.round(36 + half) - 2; x++) {
        if (((x * 3 + y - Math.floor(f / 2)) % 12 + 12) % 12 === 0 && (y + x) % 2 === 0) rect(x, y, 0.5, 0.5, 0);
      }
    }
    const hex = (cx, cy, r, rot, flash) => {
      const pts = [];
      for (let k = 0; k < 6; k++) pts.push([cx + Math.cos(rot + k * Math.PI / 3) * r, cy + Math.sin(rot + k * Math.PI / 3) * r]);
      part(() => {
        poly(pts, flash ? 1 : (x, y) => {
          const s = (x - cx) + (y - cy);
          return s < -r * 0.3 ? 1 : s > r * 0.45 ? 0.45 : 0.8;
        });
        if (r >= 4) {
          for (let k = 0; k < 3; k++) {
            const a = rot + k * Math.PI / 3, d = r - 1.4;
            line(cx - Math.cos(a) * d, cy - Math.sin(a) * d, cx + Math.cos(a) * d, cy + Math.sin(a) * d, flash ? 0.5 : 0, 1);
          }
          ell(cx, cy, 1.1, 1.1, 1);
        } else ell(cx, cy, 0.5, 0.5, 0);
      }, r >= 4 ? 2 : 1);
    };
    const flakes = [
      [23, 4, 6.5, 1], [49, 26, 6, 1], [30, 44, 5.5, 1], [57, 52, 4.5, 1], [13, 30, 4.5, 1],
      [44, 6, 3.5, 2], [17, 56, 3.5, 1], [61, 14, 3, 1], [38, 24, 3, 2], [8, 8, 2.5, 1], [47, 46, 2.5, 2], [63, 36, 2.5, 1]
    ];
    flakes.forEach(([x, y0, r, spd], i) => {
      const y = 8 + ((y0 + f * spd * 60 / 48) % 56);
      const xx = x + Math.sin(T + i * 1.7) * 2;
      const p = (f + i * 9) % 48;
      const rot = (f * (i % 2 ? 1 : -1) * Math.PI / 72) + i;
      hex(xx, y, r, rot, p < 8);
      if (p < 10) spark(xx - r * 0.5, y - r * 0.5, p < 3 || p > 6 ? 2 : 3);
    });
    for (let i = 0; i < 22; i++) {
      const x = 6 + (i * 23) % 61, y = 4 + ((i * 17 + f * 60 / 48) % 61);
      const p = (f + i * 5) % 16;
      if (p < 4) spark(x, y, 1);
      else part(() => { ell(x, y, 0.5, 0.5, p < 10 ? 1 : 0); }, 1);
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
return diamond_dust_mono;
},
function(){
const head_mirror_mono = (() => {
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
    const tilt = Math.sin(T);
    const cx = 36 + tilt * 1.4, cy = 40;
    const rx = 21 - Math.abs(tilt) * 2.2, ry = 21;
    // 革バンド
    part(() => {
      fill(4, 4, 68, 46, (x, y) => {
        const o = ((x - 36) / 30) ** 2 + ((y - 24) / 19) ** 2;
        const n = ((x - 36) / 24) ** 2 + ((y - 24) / 12) ** 2;
        return o <= 1 && n >= 1;
      }, 0);
      arc(36, 24, 28.6, 17.6, 3.3, 4.5, 1, 1);
      for (let q = 0; q < 56; q += 2) {
        const a = q / 56 * Math.PI * 2;
        line(36 + Math.cos(a) * 27, 24 + Math.sin(a) * 15.5, 36 + Math.cos(a + 0.05) * 27, 24 + Math.sin(a + 0.05) * 15.5, 1, 1);
      }
    });
    part(() => { rect(61, 19, 7, 10, 1); rect(63, 21, 3, 6, 0); line(64, 22, 64, 27, 1, 1); });
    part(() => { seg(36, 11, cx, cy - ry + 3, 2.6, 2.6, cyl(33, 40, 0.3, 1.2)); });
    part(() => { ell(36, 10, 4.5, 4, sph(36, 10, 5.5, 5, 0.3, 1.4)); ell(36, 10, 1.4, 1.4, 0); line(35, 9.5, 37, 10.5, 1, 1); });
    part(() => {
      ell(cx, cy, rx + 1, ry + 1, sph(cx, cy, rx * 1.2, ry * 1.2, 0.15, 1));
      ell(cx, cy, rx - 2, ry - 2, 0);
      const ix = rx - 3, iy = ry - 3;
      ell(cx, cy, ix, iy, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v, s = u + v;
        if (d > 0.52) return s < -0.3 ? 0.5 : s > 0.5 ? 1 : 0.8;
        return s < -0.5 ? 0.65 : s > 0.45 ? 0.55 : 0.93;
      });
      const sweep = ((f % 24) / 24) * 76 - 38;
      fill(cx - ix, cy - iy, cx + ix, cy + iy, (x, y) => ((x - cx) / ix) ** 2 + ((y - cy) / iy) ** 2 <= 1, (x, y) => {
        const s = (x - cx) + (y - cy) * 0.7 - sweep;
        if (Math.abs(s) < 2.6) return 1;
        if (Math.abs(Math.abs(s) - 3.4) < 0.8) return 0.25;
        return Math.abs(s - 6) < 1 ? 1 : null;
      });
    });
    part(() => { ell(cx + tilt, cy, 5.2 - Math.abs(tilt) * 0.5, 5.2, sph(cx, cy, 6.5, 6.5, 0.2, 1.2)); }, 1);
    part(() => { ell(cx + tilt, cy, 3.2 - Math.abs(tilt) * 0.3, 3.2, 0); arc(cx + tilt, cy, 1.8, 1.8, 0.2, 1.4, 1, 1); }, 1);
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4;
      part(() => { ell(cx + Math.cos(a) * (rx - 0.8), cy + Math.sin(a) * (ry - 0.8), 0.6, 0.6, 1); }, 1);
    }
    const k = f % 24;
    if (k >= 4 && k < 14) spark(cx - 10, cy - 10, k < 7 || k > 10 ? 2 : 4);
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
return head_mirror_mono;
},
function(){
const doctor_bag_mono = (() => {
  const OX = 2, OY = 6;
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
    let o = 0;
    if (f >= 8 && f < 14) o = (f - 7) / 6;
    else if (f >= 14 && f < 34) o = 1;
    else if (f >= 34 && f < 40) o = (39 - f) / 6;
    const lift = Math.round(o * 15);
    part(() => {
      seg(27, 24 - lift, 29, 17 - lift, 2.4, 2.4, 0.2);
      seg(29, 17 - lift, 43, 17 - lift, 2.4, 2.4, 0.2);
      seg(43, 17 - lift, 45, 24 - lift, 2.4, 2.4, 0.2);
      line(30, 16 - lift, 42, 16 - lift, 1, 2);
    });
    part(() => {
      poly([[11, 33], [15, 28 - lift], [23, 23 - lift], [49, 23 - lift], [57, 28 - lift], [61, 33]], 0.3);
      curve([[17, 27 - lift], [24, 24 - lift], [48, 24 - lift], [55, 27 - lift]], 1, 2);
    });
    if (lift > 1) {
      poly([[14, 34], [18, 30 - lift], [25, 26 - lift], [47, 26 - lift], [54, 30 - lift], [58, 34]], 0);
      const up = Math.round(o * 12);
      part(() => {
        rect(41, 33 - up, 10, 12, cyl(41, 51, 0.3, 1.1));
        rect(43, 29 - up, 6, 4, 0.85);
        rect(43, 27 - up, 6, 3, 0);
        rect(43, 36 - up, 7, 5, 1); rect(46, 37 - up, 1, 3, 0); rect(45, 38 - up, 3, 1, 0);
      });
      part(() => {
        const base = 36 - up;
        arc(26, base - 1, 7.5, 7.5, Math.PI, Math.PI * 2, 1, 3);
        rect(18, base - 1, 2, 9, 1); rect(33, base - 1, 2, 9, 1);
        rect(17, base - 3, 4, 2, 1); rect(32, base - 3, 4, 2, 1);
      });
      part(() => { ell(33, 38 - up, 4, 4, sph(33, 38 - up, 5, 5, 0.3, 1.3)); ring(33, 38 - up, 2.2, 2.2, 0.6, 0); });
    }
    part(() => {
      poly([[11, 33], [61, 33], [65, 42], [67, 58], [63, 64], [9, 64], [5, 58], [7, 42]], 0.38);
      rect(5, 33, 63, 8, 0.55, true);
      rect(5, 56, 63, 9, 0.2, true);
      curve([[10, 41], [8, 48], [7, 56]], 1, 2);
      line(64, 44, 65, 56, 0, 2);
      for (let x = 12; x < 62; x += 3) rect(x, 61, 1.5, 0.5, 1);
      line(13, 41, 17, 55, 0, 2); line(59, 41, 55, 55, 0, 2);
      line(14.5, 41, 18.5, 55, 1, 1); line(57.5, 41, 53.5, 55, 1, 1);
    });
    part(() => { rect(10, 32, 53, 4, 0.85); line(10, 32, 62, 32, 1, 2); line(10, 35, 62, 35, 0, 1); });
    part(() => { ell(36.5, 34, 3.5, 3.5, sph(36.5, 34, 4.4, 4.4, 0.3, 1.4)); rect(36, 33, 1.5, 2.5, 0); });
    for (const x of [17, 55]) part(() => { rect(x - 2, 36, 5, 6, 0.9); line(x - 1, 39, x + 1, 39, 0, 2); });
    part(() => { rect(27, 43, 19, 16, 1); rect(27, 57, 19, 2, 0.75); });
    part(() => { rect(34, 45, 5, 12, 0); rect(30, 49, 13, 4, 0); line(35, 46, 35, 49, 1, 1); line(31, 50, 34, 50, 1, 1); }, 0);
    if (o === 1) {
      const k = (f - 14) % 10;
      if (k < 7) spark(f < 24 ? 12 : 60, 12, k < 2 || k > 4 ? 1.2 : 2.4);
    }
    const s = f % 48;
    if (s >= 40) spark(14 + (s - 40), 37, s < 42 || s > 45 ? 1.2 : 2.4);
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
return doctor_bag_mono;
}
]);
