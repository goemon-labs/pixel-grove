window.pixelBatch("3841-mono",[
function(){
const lyrebird_mono = (() => {
  // コトドリ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.0;
    const shim = Math.sin(ph * 3) * 2.2;
    reset();

    const K = 2.12, OY = 4;
    const cx = 78;

    // 1: HUGE majestic lacy white filamentous inner tail fan!
    for (let k = -6; k <= 6; k++) {
      const u = k / 6;
      const fxTop = cx + u * 32 + sway * 0.9 + Math.sin(ph * 2 + k) * 1.8;
      const fyTop = OY + (10 + Math.abs(u) * 6) * K;
      let px0 = cx, py0 = OY + 44 * K;
      for (let s = 1; s <= 18; s++) {
        const v = s / 18;
        const x = cx + (fxTop - cx) * v;
        const y = OY + 44 * K - v * (OY + 44 * K - fyTop);
        line(px0, py0, x, y, 0.95, 1, 1);
        if (v > 0.2 && s % 2 === 0) {
          line(x, y, x + (u >= 0 ? 1 : -1) * (3.5 + shim * 0.6), y - 2, 0.7, 1, 1);
        }
        px0 = x; py0 = y;
      }
    }

    // 2: Signature twin curved S-scroll banded LYRE outer frame feathers!
    for (const side of [-1, 1]) {
      const pts = [
        [cx + side * 8.5, OY + 43 * K],
        [cx + side * 29.5 + sway * 0.5, OY + 32 * K],
        [cx + side * 36.0 + sway * 0.9, OY + 20 * K],
        [cx + side * 27.5 + sway * 1.1, OY + 12 * K],
        [cx + side * 42.0 + sway * 1.2, OY + 8 * K]
      ];
      tube(pts, (u) => 4.6 - u * 0.7, (u, nx, ny, x, y) => {
        if (u > 0.85) return 2; // curled black scroll tip!
        if (Math.floor(u * 12) % 2 === 0) return bayer(x, y, 10.5); // crisp banded bars
        return 1;
      }, 2 + (side > 0 ? 1 : 0));
    }

    // 3: Slender dark legs & clawed toes
    for (const [lx, dx] of [[cx - 6.5, -2.2], [cx + 8.5, 4.4]]) {
      line(lx, OY + 50 * K, lx, OY + 61 * K, 1.8, 2, 5);
      line(lx, OY + 61 * K, lx + dx * 2.1, OY + 61 * K, 1.2, 2, 5);
      line(lx, OY + 61 * K, lx + 4.5, OY + 61 * K, 1.2, 2, 5);
    }

    // 4: Warm brown standing body with pale chest
    ell(cx, OY + 44 * K, 18.6, 19.5, (nx, ny, x, y) => {
      if (nx > -0.2 && nx < 0.65 && ny > -0.2) return bayer(x, y, 0.8);
      if (ny < -0.45) return 1;
      return bayer(x, y, nx < -0.35 ? 10.5 : 6.2);
    }, 6);
    ell(cx - 14.8, OY + 45 * K, 7.6, 13.0, (nx, ny, x, y) => bayer(x, y, ny > 0.4 ? 12.5 : 9.2), 7);
    ell(cx + 17.0, OY + 45 * K, 6.8, 12.2, (nx, ny, x, y) => bayer(x, y, ny > 0.4 ? 12.5 : 7.8), 7);

    // 5: Graceful neck & small alert head
    const hx = cx + 4.2, hy = OY + 31 * K;
    tube([[cx + 2, OY + 38 * K], [hx, hy + 4]], (u) => 8.8 - u * 1.6, (u, nx, ny, x, y) => bayer(x, y, nx > 0.25 ? 0.8 : 6.2), 8);
    ell(hx, hy, 10.6, 9.4, (nx, ny, x, y) => ny < -0.35 ? 1 : bayer(x, y, ny > 0.4 ? 9.5 : 6.2), 9);
    tube([[hx + 8.5, hy + 1], [hx + 19.2, hy + 3.8]], (u) => 2.9 - u * 1.6, (u, nx, ny, x, y) => bayer(x, y, 12.5), 10);
    ell(hx + 4.6, hy - 1.8, 2.8, 2.8, () => 2, 201);
    setPx(hx + 3.8, hy - 2.6, 1, 202);

    flush();
    return canvas;
  };
})();
return lyrebird_mono;
},
function(){
const kakapo_mono = (() => {
  // カカポ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 4.8;
    const flap = Math.sin(ph * 2) * 8.6;
    reset();

    const K = 2.24, OX = 3, OY = 1;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const cx = X(34), cy = Y(37) + bounce;

    // 1: Sturdy parrot feet
    for (const lx of [X(30), X(38)]) {
      tube([[lx, Y(50)], [lx + 2, Y(57)]], () => 4.0, (u, nx, ny, x, y) => bayer(x, y, 7.5), 1);
      ell(lx + 4.5, Y(57), 9.4, 3.4, (nx, ny, x, y) => bayer(x, y, ny > 0.25 ? 10.5 : 5.5), 1);
    }

    // 2: Thick mossy barred parrot tail
    tube([[X(23), cy + 15.5], [X(11), cy + 35.8]], (u) => 9.4 - u * 3.1, (u, nx, ny, x, y) => {
      if (Math.floor(u * 6) % 2 === 0) return bayer(x, y, 12.5);
      return bayer(x, y, ny < 0 ? 4.2 : 8.2);
    }, 2);

    // 3: Very plump pear-shaped mottled moss-green body!
    ell(cx, cy + 6.8, 35.4, 34.0, (nx, ny, x, y) => {
      if (nx > 0.1 && ny > -0.15) return bayer(x, y, ny > 0.55 ? 2.5 : 0);
      const bar = ((y % 8 < 2) && (((x + y) % 10) < 4));
      if (bar) return bayer(x, y, 13.0);
      if (ny < -0.5) return 1;
      return bayer(x, y, nx < -0.45 ? 7.8 : 4.5);
    }, 3);

    // 4: Round owl-like plush head with pale facial disc!
    const hx = cx + 13.4, hy = Y(21) + bounce;
    ell(hx, hy, 23.8, 21.5, (nx, ny, x, y) => {
      if (nx > 0.15 && ny > -0.45 && ny < 0.58) return 1;
      if (ny < -0.52) return 1;
      const sp = ((x % 8 < 2) && (y % 6 < 2));
      return bayer(x, y, sp ? 12.5 : (nx < -0.4 ? 7.5 : 4.2));
    }, 4);
    // Fluffy whisker feathers framing beak disc
    line(hx + 14, hy + 8, hx + 19, hy + 12, 1.3, 1, 4);

    // 5: Big chunky curved pale-ivory parrot beak!
    tube([[hx + 18, hy - 2.2], [hx + 32.5, hy + 2.2], [hx + 34.8, hy + 11.2]], (u) => {
      if (u < 0.55) return 8.0;
      return 7.6 - (u - 0.55) * 10.0;
    }, (u, nx, ny, x, y) => bayer(x, y, ny < -0.1 ? 0.5 : 4.5), 5);
    line(hx + 22, hy + 4.5, hx + 31, hy + 5.0, 1.0, 2, 201);

    // Gentle round owl-parrot eye & dark sleepy brow arc
    line(hx + 6.5, hy - 6.8, hx + 12.5, hy - 6.5, 1.2, 2, 201);
    ell(hx + 9.5, hy - 1.5, 3.2, 3.2, () => 2, 202);
    ell(hx + 8.5, hy - 2.5, 1.1, 1.1, () => 1, 203);

    // 6: Stubby flapping wing with barred feather scallops
    const wy = cy + 4.5 - flap * 0.9;
    ell(cx - 11.2, wy, 18.4, 11.6, (nx, ny, x, y) => {
      if (ny > 0.62) return bayer(x, y, 12.5);
      const bar = ((x - (cx - 30)) % 9 < 2);
      return bar ? bayer(x, y, 13.0) : bayer(x, y, ny < -0.35 ? 1.5 : 5.2);
    }, 6);

    flush();
    return canvas;
  };
})();
return kakapo_mono;
},
function(){
const bird_of_paradise_mono = (() => {
  // ゴクラクチョウ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bloom = Math.sin(ph) * 9.5;
    const danceY = Math.sin(ph * 2) * 4.2;
    reset();

    const K = 2.08, OX = 5;
    const cx = OX + 41 * K, cy = 78 + danceY;

    // 1: Two long curved black wire tail-streamers looping down-left!
    for (const off of [0, 6.2]) {
      const p0 = [cx - 12.5, cy + 10.5], p1 = [cx - 41.5, cy + 33 + bloom * 0.4 + off];
      const p2 = [cx - 60, cy + 16.5 + bloom * 0.7 + off], p3 = [cx - 45.5, cy - 4 + off];
      let lx = p0[0], ly = p0[1];
      for (let i = 1; i <= 24; i++) {
        const u = i / 24, m = 1 - u;
        const wx = m*m*m*p0[0] + 3*m*m*u*p1[0] + 3*m*u*u*p2[0] + u*u*u*p3[0];
        const wy = m*m*m*p0[1] + 3*m*m*u*p1[1] + 3*m*u*u*p2[1] + u*u*u*p3[1];
        line(lx, ly, wx, wy, 1.1, 2, 1);
        lx = wx; ly = wy;
      }
    }

    // 2: Overflowing cascade of gleaming silky pure-WHITE & delicate stippled flank plumes!
    for (let k = 0; k < 14; k++) {
      const u = k / 13;
      const spY = (-18 + u * 34) * K;
      const wave = Math.sin(ph - u * 3.2) * 6.2;
      const len = (24 + Math.sin(u * Math.PI) * 8) * K;
      const pureWhite = u > 0.58 || (k % 3 === 0);
      let px0 = cx - 8, py0 = cy - 4;
      for (let s = 1; s <= 18; s++) {
        const v = s / 18;
        const x = cx - 8 - v * len;
        const y = cy - 4 + spY * v + v * v * (16.5 - bloom * 0.6) + wave * v;
        line(px0, py0, x, y, v < 0.7 ? 2.6 : 1.2, pureWhite ? 1 : bayer(x, y, 2.5), 2 + (k % 3));
        px0 = x; py0 = y;
      }
    }

    // 3: Dramatic dark velvety black & shimmering emerald bird body!
    ell(cx, cy + 4.2, 20.4, 15.0, (nx, ny, x, y) => {
      if (ny < -0.58) return 1;
      if (ny < -0.22) return bayer(x, y, 7.5);
      return bayer(x, y, 14.5);
    }, 6);
    // Gleaming raised flank tuft rim
    ell(cx - 8.5, cy, 9.6, 10.8, () => 1, 7);

    // 4: Sleek iridescent arched neck & royal head with gleaming crown!
    const hx = cx + 21, hy = cy - 25;
    tube([[cx + 10.5, cy - 4], [cx + 16.5, cy - 14.5], [hx, hy + 4]], (u) => 8.8 - u * 1.9, (u, nx, ny, x, y) => {
      return nx > 0.15 ? 1 : bayer(x, y, 9.5);
    }, 8);
    ell(hx + 2, hy, 10.8, 8.8, (nx, ny, x, y) => ny < -0.25 ? 1 : bayer(x, y, ny > 0.35 ? 13.5 : 8.5), 9);
    tube([[hx + 10.5, hy], [hx + 23, hy + 4.6]], (u) => 3.1 - u * 1.8, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 1.0 : 5.0), 10);
    ell(hx + 5.2, hy - 1.2, 2.4, 2.2, () => 2, 201);
    setPx(hx + 4.4, hy - 1.8, 1, 202);

    // 5: Dainty perched legs
    line(cx - 2, cy + 16.5, cx - 4, cy + 33.5, 1.8, 2, 5);
    line(cx + 8.5, cy + 16.5, cx + 10.5, cy + 33.5, 1.8, 2, 5);
    line(cx - 4, cy + 33.5, cx + 2, cy + 34, 1.2, 2, 5);
    line(cx + 10.5, cy + 33.5, cx + 16, cy + 34, 1.2, 2, 5);

    flush();
    return canvas;
  };
})();
return bird_of_paradise_mono;
},
function(){
const hornbill_mono = (() => {
  // サイチョウ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const beakOpen = Math.max(0, Math.sin(ph)) * 8.0;
    const tailWag = Math.sin(ph) * 4.6;
    reset();

    const K = 2.12, OX = 5, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Long stark pure-WHITE tail with iconic central BLACK band!
    tube([[X(23), Y(40)], [X(15), Y(50) + tailWag * 0.5], [X(10), Y(58) + tailWag]], (u) => 8.8 - u * 1.2, (u) => {
      return (u > 0.38 && u < 0.65) ? 2 : 1;
    }, 1);

    // 2: Perched toes
    line(X(29), Y(46), X(31), Y(52), 3.0, 2, 2);
    line(X(28), Y(52), X(35), Y(52), 1.8, 1, 2);

    // 3: Glossy jet-black plump body & folded wing with crisp white sheen & wing-bar!
    ell(X(29), Y(36), 23.8, 22.5, (nx, ny, x, y) => {
      if (ny < -0.65) return 1;
      return bayer(x, y, 14.5);
    }, 3);
    ell(X(26), Y(36), 18.6, 13.2, (nx, ny, x, y) => {
      if (ny > 0.58) return 1; // crisp white wing-bar!
      if (ny < -0.52) return 1;
      return bayer(x, y, 13.0);
    }, 4);

    // 4: Crisp stark WHITE neck collar
    tube([[X(31), Y(29)], [X(34), Y(21)]], (u) => 13.6 - u * 1.7, (u, nx, ny, x, y) => bayer(x, y, nx < -0.45 ? 2.5 : 0), 5);

    // 5: Black face mask hood & bright ringed eye
    const hx = X(36), hy = Y(20);
    ell(hx, hy, 12.2, 11.0, (nx, ny, x, y) => ny < -0.55 ? 1 : bayer(x, y, 14.2), 6);
    ell(hx + 5.2, hy - 1.5, 3.6, 3.4, () => 1, 201);
    ell(hx + 5.5, hy - 1.3, 1.8, 1.8, () => 2, 202);

    // 6: MASSIVE iconic curved yellow-and-red HELMETED CASQUE BEAK!
    // Lower mandible (hinges open!)
    tube([
      [hx + 6.4, hy + 4.2],
      [hx + 31.8, hy + 9.5 + beakOpen * 0.6],
      [hx + 55.2, hy + 8.5 + beakOpen * 1.1]
    ], (u) => 6.6 * (1 - u * 0.68) + 0.8, (u, nx, ny, x, y) => {
      if (u < 0.14) return 2; // black collar
      return ny > 0.35 ? bayer(x, y, 5.5) : 1;
    }, 7);
    // Sweeping upper mandible
    tube([
      [hx + 6.4, hy - 2.1],
      [hx + 31.8, hy - 5.3],
      [hx + 51.0, hy - 1.1],
      [hx + 61.5, hy + 8.5]
    ], (u) => 8.0 * (1 - u * 0.62) + 0.8, (u, nx, ny, x, y) => {
      if (u < 0.12) return 2;
      if (u > 0.72) return bayer(x, y, ny < -0.25 ? 4.5 : 10.5); // fiery red tip shade
      if (ny < -0.4) return 1;
      return bayer(x, y, ny > 0.35 ? 5.0 : 1.0);
    }, 8);
    // Huge sculpted upturned horn CASQUE sitting atop upper bill!
    tube([
      [hx + 2.1, hy - 9.5],
      [hx + 19.0, hy - 18.0],
      [hx + 35.0, hy - 14.4]
    ], (u) => 7.2 - u * 1.7, (u, nx, ny, x, y) => {
      if (u > 0.56) return ny < -0.28 ? 1 : bayer(x, y, 10.8); // bold dark crimson horn front
      if (ny < -0.35) return 1;
      return bayer(x, y, ny > 0.3 ? 5.5 : 1.2);
    }, 9);

    flush();
    return canvas;
  };
})();
return hornbill_mono;
},
function(){
const hercules_beetle_mono = (() => {
  // ヘラクレスオオカブト 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const clampAng = (0.5 - 0.5 * Math.cos(ph)) * 8.0;
    const brace = Math.sin(ph) * 1.7;
    reset();

    const K = 2.04, OX = 5, OY = 4;
    const X = (v) => OX + v * K;
    const by = OY + 41 * K + brace;

    // 1: 3 rugged spiky glossy-black beetle legs bracing firmly
    const legs = [
      [[17, 6], [10, 11], [6, 15]],
      [[26, 7], [24, 12], [22, 16]],
      [[35, 6], [39, 12], [43, 15]]
    ];
    for (const pts of legs) {
      const mapped = pts.map(([lx, ly]) => [X(lx), by + ly * K]);
      tube(mapped, (u) => 3.2 - u * 1.0, (u, nx, ny, x, y) => ny < -0.35 ? 1 : bayer(x, y, 13.5), 1);
      line(mapped[2][0], mapped[2][1], mapped[2][0] + 4.5, mapped[2][1] + 1.0, 1.0, 1, 1);
    }

    // 2: Iconic HUGE glossy golden-yellow spotted elytra (luminous paper-white with crisp blotches!)
    ell(X(21), by - 2, 29.6, 19.6, (nx, ny, x, y) => {
      if (ny < -0.52) return 1;
      if (ny > 0.52) return bayer(x, y, 7.5);
      return bayer(x, y, 1.8 + ny * 3.5);
    }, 2);
    // Bold dark blotches across shell!
    for (const [sx, sy] of [[12,-3],[17,-6],[23,-4],[29,-2],[15,2],[22,3],[27,4],[11,2]]) {
      ell(X(sx), by + sy * K, 2.5, 2.0, () => 2, 201);
    }
    // Mirror lacquer shine streak!
    line(X(16), by - 12.2, X(26), by - 12.2, 1.8, 1, 202);

    // 3: Shiny jet-black armored dome THORAX (pronotum) with gleaming steel streak!
    ell(X(36), by - 2, 16.8, 17.5, (nx, ny, x, y) => {
      if (ny < -0.62) return 1;
      if (ny < -0.3) return bayer(x, y, 8.5);
      return bayer(x, y, 14.5);
    }, 3);
    line(X(34), by - 12.2, X(37), by - 10.5, 1.8, 1, 202);

    // 4: GIGANTIC clamping upper THORACIC HORN & inner tooth!
    tube([
      [X(39), by - 14.3],
      [X(53), by - 24.5 + clampAng * 0.4],
      [X(66), by - 14.3 + clampAng]
    ], (u) => 5.7 * (1 - u * 0.72) + 1.0, (u, nx, ny, x, y) => {
      if (ny < -0.45) return 1;
      return bayer(x, y, 13.8);
    }, 4);
    ell(X(54.5), by - 17.8 + clampAng * 0.4, 2.4, 2.2, () => 2, 4);

    // 5: GIGANTIC curved lower CEPHALIC HORN rising to clamp!
    tube([
      [X(42), by + 4],
      [X(53), by + 4 - clampAng * 0.6],
      [X(62), by - 6.2 - clampAng * 1.1]
    ], (u) => 4.7 * (1 - u * 0.68) + 0.8, (u, nx, ny, x, y) => {
      return ny < -0.35 ? 1 : bayer(x, y, 13.8);
    }, 5);
    ell(X(52), by - 2.0 - clampAng * 0.6, 2.2, 2.0, () => 1, 5);

    // Gleaming eye glint & tiny antenna stub
    ell(X(42), by - 2, 1.5, 1.5, () => 1, 203);
    line(X(43), by + 6.2, X(46), by + 9.2, 1.0, 1, 3);

    flush();
    return canvas;
  };
})();
return hercules_beetle_mono;
},
function(){
const morpho_butterfly_mono = (() => {
  // モルフォチョウ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const spread = 0.58 + 0.42 * (0.5 + 0.5 * Math.cos(ph));
    const sheenWave = Math.sin(ph) * 0.5 + 0.5;
    const lift = -Math.sin(ph) * 4.6;
    reset();

    const K = 2.15;
    const cx = 78, cy = 80 + lift;

    for (const side of [-1, 1]) {
      // Forewing
      for (let dy = -45; dy <= 11; dy++) {
        const v = (dy + 45) / 56;
        const maxW = (30 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.92 + 0.12)) * K * spread;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy - v * 4 + (side < 0 ? 1 : -1));
          if (u > 0.79 || v < 0.08) {
            const dot = u > 0.85 && u < 0.94 && (Math.abs(dy + 26) % 10 < 3);
            setPx(x, y, dot ? 1 : 2, 1);
            continue;
          }
          const vein = Math.abs(Math.sin((dy + 47) * 0.16 + u * 2)) < 0.075 && u > 0.25;
          if (vein) { setPx(x, y, 2, 1); continue; }
          const shine = Math.exp(-Math.pow((u - (0.35 + sheenWave * 0.32)) * 3.1, 2));
          setPx(x, y, shine > 0.62 ? 1 : bayer(x, y, clamp(7.5 - shine * 7.5 + (u > 0.7 ? 2.5 : 0), 0, 11)), 1);
        }
      }
      // Hindwing
      for (let dy = 4; dy <= 45; dy++) {
        const v = (dy - 4) / 41;
        const maxW = (23 * Math.sin(Math.pow(v, 0.65) * Math.PI * 0.92 + 0.15)) * K * spread;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy + Math.sin(v * Math.PI * 4) * (u > 0.8 ? 2.0 : 0));
          if (u > 0.8 || v > 0.86) {
            const dot = u > 0.86 && (dy % 9 < 3);
            setPx(x, y, dot ? 1 : 2, 2);
            continue;
          }
          const vein = Math.abs(Math.sin(v * 10.5 + u * 1.4)) < 0.065 && u > 0.25;
          if (vein) { setPx(x, y, 2, 2); continue; }
          const shine = Math.exp(-Math.pow((u - (0.3 + sheenWave * 0.28)) * 3.0, 2));
          setPx(x, y, shine > 0.62 ? 1 : bayer(x, y, clamp(8.2 - shine * 7.8, 0, 11)), 2);
        }
      }
    }

    // Slender velvet thorax & abdomen + delicate clubbed antennae!
    ell(cx, cy - 8, 4.8, 12.0, (nx, ny, x, y) => nx < -0.25 ? 1 : bayer(x, y, 13.5), 3);
    ell(cx, cy + 12, 3.2, 13.5, (nx, ny, x, y) => nx < -0.3 ? 1 : bayer(x, y, 14.0), 3);
    for (const side of [-1, 1]) {
      line(cx + side * 2, cy - 19, cx + side * 15, cy - 36.5, 1.0, 2, 3);
      ell(cx + side * 15.5, cy - 37.5, 2.0, 2.0, () => 1, 201);
    }

    flush();
    return canvas;
  };
})();
return morpho_butterfly_mono;
},
function(){
const luna_moth_mono = (() => {
  // オオミズアオ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = 0.65 + 0.35 * (0.5 + 0.5 * Math.cos(ph));
    const tailSway = Math.sin(ph - 0.8) * 7.2;
    const lift = -Math.sin(ph) * 4.2;
    reset();

    const K = 2.08;
    const cx = 78, cy = 62 + lift;

    for (const side of [-1, 1]) {
      // Elegant swept upper forewings (luminous airy pale jade white!)
      for (let dy = -27; dy <= 15; dy++) {
        const v = (dy + 27) / 42;
        const maxW = (31 * Math.pow(1 - v * 0.65, 0.55) * Math.sin(Math.min(1, v * 1.45) * Math.PI * 0.5 + 0.25)) * K * flap;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy - u * 9.4);
          if (dy < -22.5 + u * 3.0) { setPx(x, y, bayer(x, y, 12.5), 1); continue; } // plum-maroon leading edge!
          const vein = (Math.abs(Math.sin(v * 8.5)) < 0.075) && u > 0.25;
          setPx(x, y, vein ? bayer(x, y, 6.2) : bayer(x, y, u > 0.86 ? 4.2 : 1.0), 1);
        }
      }
      // Rounded delicate hindwings
      for (let dy = 6; dy <= 40; dy++) {
        const v = (dy - 6) / 34;
        const maxW = (21 * Math.sin(Math.pow(v, 0.68) * Math.PI * 0.92 + 0.12)) * K * flap;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k), y = Math.round(cy + dy);
          setPx(x, y, bayer(x, y, u > 0.85 ? 4.8 : (v < 0.25 ? 0 : 1.2)), 2);
        }
      }
      // Twin long sweeping twisted trailing TAILS!
      let px0 = cx + side * 15.6 * flap, py0 = cy + 33;
      for (let s = 1; s <= 24; s++) {
        const u = s / 24;
        const tx = cx + side * (7.5 + u * 5.2) * K * flap + tailSway * u * side * -0.6 + Math.sin(u * 4.5) * 3.3;
        const ty = cy + 33 + u * 39.5;
        line(px0, py0, tx, ty, 3.6 - u * 1.2, 1, 2);
        px0 = tx; py0 = ty;
      }
      // Signature round concentric eyespots!
      for (const [exO, eyO] of [[12, -3], [9.5, 10]]) {
        const ex = cx + side * exO * K * flap, ey = cy + eyO * K;
        ell(ex, ey, 5.8, 5.2, () => 2, 201);
        ell(ex, ey, 4.0, 3.6, (nx, ny, x, y) => bayer(x, y, 4.5), 202);
        ell(ex, ey, 2.1, 1.9, () => 1, 203);
      }
    }

    // Plump fluffy SNOW-WHITE silk body!
    ell(cx, cy + 4.2, 7.6, 24.0, (nx, ny, x, y) => nx > 0.45 ? bayer(x, y, 4.0) : 1, 3);
    // Feathery twin antennae!
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const ax = cx + side * (3.1 + u * 13.5);
        const ay = cy - 18.8 - u * 14.5;
        setPx(ax, ay, 2, 204);
        line(ax, ay, ax + side * 3.2, ay - 2.2, 0.7, 2, 204);
      }
    }
    ell(cx - 4.0, cy - 16.5, 1.5, 1.5, () => 2, 205);
    ell(cx + 4.0, cy - 16.5, 1.5, 1.5, () => 2, 205);

    flush();
    return canvas;
  };
})();
return luna_moth_mono;
},
function(){
const jewel_beetle_mono = (() => {
  // タマムシ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shineX = 54 - (t / N) * 44;
    const antW = Math.sin(ph * 2) * 3.4;
    reset();

    const K = 2.15, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 78;

    // 1: 6 sleek symmetrically splayed legs
    for (const side of [-1, 1]) {
      const legs = [
        [[43, 6], [48, 12], [53, 16]],
        [[33, 7], [30, 14], [25, 19]],
        [[23, 6], [17, 13], [11, 17]]
      ];
      for (const pts of legs) {
        const m = pts.map(([lx, ly]) => [X(lx), cy + side * ly * K]);
        tube(m, (u) => 2.8 - u * 0.7, (u, nx, ny, x, y) => bayer(x, y, side < 0 ? 5.5 : 10.5), 1);
      }
    }

    // 2: Short slender swaying serrated antennae
    for (const side of [-1, 1]) {
      let px0 = X(54), py0 = cy + side * 5.4;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10;
        const ax = X(54 + u * 9), ay = cy + side * (2.5 + u * 5.2) * K + antW * u * side;
        line(px0, py0, ax, ay, 1.1, i % 2 ? 1 : 2, 2);
        px0 = ax; py0 = ay;
      }
    }

    // 3: Sleek torpedo-shaped Tamamushi body with twin bold iridescent stripes & sliding gleam!
    const x0 = Math.round(X(8)), x1 = Math.round(X(55));
    for (let x = x0; x <= x1; x++) {
      const lx = (x - OX) / K;
      const u = (lx - 8) / 47;
      let hh;
      if (u < 0.72) hh = 1.5 + Math.pow(u / 0.72, 0.52) * 8.6;
      else if (u < 0.9) hh = 9.4 - (u - 0.72) * 14;
      else hh = 6.5 - (u - 0.9) * 32;
      hh *= K;
      const shine = Math.exp(-Math.pow((lx - shineX) / 5.5, 2));
      const isSeam = Math.abs(lx - 42) < 0.6;
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / Math.max(1, hh), av = Math.abs(v);
        const y = Math.round(cy + dy);
        let col;
        if (Math.abs(dy) <= 1 && lx < 42) col = 2; // center wing-cover suture
        else if (isSeam) col = 2;
        else if (lx < 48 && av > 0.25 && av < 0.62) {
          // Twin blazing crimson longitudinal bands (bold dark with shimmering white glint!)
          col = shine > 0.58 && v < 0.15 ? 1 : bayer(x, y, shine > 0.3 ? 8.5 : 13.5);
        } else {
          // Dazzling metallic emerald shell with gleaming rim & sweeping highlight
          if (av > 0.86) col = 1;
          else if (shine > 0.55 && v < 0.25) col = 1;
          else col = bayer(x, y, v < -0.35 ? 2.5 : (v > 0.5 ? 9.2 : 5.2));
        }
        setPx(x, y, col, 3);
      }
    }

    // Twin dark eyes at head corners
    ell(X(52), cy - 8.6, 2.4, 2.0, () => 2, 201);
    ell(X(52), cy + 8.6, 2.4, 2.0, () => 2, 201);
    setPx(X(51), cy - 9.2, 1, 202);

    flush();
    return canvas;
  };
})();
return jewel_beetle_mono;
},
function(){
const leaf_insect_mono = (() => {
  // コノハムシ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function drawLeafLeg(x0, y0, x1, y1, x2, y2, lobe, lid) {
    ell((x0 + x1) * 0.5, (y0 + y1) * 0.5, lobe, lobe * 0.72, (nx, ny, x, y) => {
      if (Math.abs(ny) > 0.72 && nx > 0.2) return bayer(x, y, 12.5);
      return bayer(x, y, ny < -0.2 ? 1.5 : 5.5);
    }, lid);
    ell((x1 + x2) * 0.5, (y1 + y2) * 0.5, lobe * 0.8, lobe * 0.55, (nx, ny, x, y) => bayer(x, y, ny < 0 ? 1.5 : 6.8), lid);
    ell(x2, y2, 1.8, 1.8, () => 2, lid);
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swayY = Math.sin(ph) * 6.0;
    const swayX = Math.sin(ph * 2) * 1.8;
    reset();

    const K = 2.15;
    const cx = 69 + swayX, cy = 78 + swayY;

    // 1: 6 flattened leaf-camouflaged lobed legs
    drawLeafLeg(cx + 12*K, cy - 3*K, cx + 18*K, cy - 11*K, cx + 25*K, cy - 12*K, 9.5, 1);
    drawLeafLeg(cx + 12*K, cy + 3*K, cx + 18*K, cy + 11*K, cx + 25*K, cy + 12*K, 9.5, 1);
    drawLeafLeg(cx + 2*K, cy - 12*K, cx - 2*K, cy - 19*K, cx - 9*K, cy - 20*K, 8.6, 1);
    drawLeafLeg(cx + 2*K, cy + 12*K, cx - 2*K, cy + 19*K, cx - 9*K, cy + 20*K, 8.6, 1);
    drawLeafLeg(cx - 12*K, cy - 10*K, cx - 18*K, cy - 15*K, cx - 22*K, cy - 12*K, 7.8, 1);
    drawLeafLeg(cx - 12*K, cy + 10*K, cx - 18*K, cy + 15*K, cx - 22*K, cy + 12*K, 7.8, 1);

    // 2: Wide scalloped flat diamond-oval LEAF abdomen with crisp midrib, lateral veins & dried spots!
    for (let dx = -47; dx <= 34; dx++) {
      const u = (dx + 47) / 81;
      const hh = Math.sin(Math.pow(u, 0.72) * Math.PI) * 35.5 + (u > 0.15 && u < 0.8 ? Math.sin(u * 18) * 2.4 : 0);
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / Math.max(1, hh), av = Math.abs(v);
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const midrib = Math.abs(dy) <= 1.2;
        const vein = Math.abs(((dx + Math.abs(dy) * 1.35) % 13) + 13) % 13 < 1.8 && av < 0.88;
        const rot =
          ((Math.abs(dx + 17) < 4.5 && Math.abs(dy - 26) < 4.5) ||
           (Math.abs(dx - 11) < 4.5 && Math.abs(dy + 28) < 4.5) ||
           (Math.abs(dx + 38) < 4.5 && Math.abs(dy) < 4.5));
        let col;
        if (rot) col = bayer(px, py, av > 0.8 ? 13.5 : 10.5);
        else if (midrib || vein) col = 2; // razor-crisp botanical woodcut leaf veins!
        else col = bayer(px, py, v < -0.4 ? 1.5 : (v > 0.55 ? 7.2 : 3.6));
        setPx(px, py, col, 2);
      }
    }

    // 3: Narrow leaf-twig thorax & tiny head facing right!
    for (let dx = 30; dx <= 52; dx++) {
      const h = dx < 43 ? 7.5 : 6.4 - (dx - 43) * 0.8;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        setPx(cx + dx, cy + dy, bayer(cx + dx, cy + dy, dy < 0 ? 1.8 : 6.2), 3);
      }
    }
    ell(cx + 49.5, cy - 4.2, 2.0, 1.8, () => 2, 201);
    ell(cx + 49.5, cy + 4.2, 2.0, 1.8, () => 2, 201);
    line(cx + 52, cy - 5, cx + 58, cy - 8.5, 0.9, 1, 3);
    line(cx + 52, cy + 5, cx + 58, cy + 8.5, 0.9, 1, 3);

    flush();
    return canvas;
  };
})();
return leaf_insect_mono;
},
function(){
const dung_beetle_mono = (() => {
  // フンコロガシ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pushBob = Math.sin(ph * 2) * 2.3;
    const kick = Math.sin(ph * 2) * 4.6;
    const walk = Math.sin(ph * 2) * 5.0;
    reset();

    const K = 2.12, OX = 4, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: BIG rolling textured sphere rotating smoothly clockwise!
    const bx = X(46), by = Y(40), R = 35.0;
    ell(bx, by, R, R, (nx, ny, x, y) => {
      const light = -nx * 0.35 - ny * 0.65;
      const ang = Math.atan2(ny, nx) - ph;
      const rad = Math.hypot(nx, ny);
      const sx = Math.cos(ang) * rad, sy = Math.sin(ang) * rad;
      const bump = Math.sin(sx * 9) * Math.cos(sy * 9);
      const speck =
        (Math.abs(sx - 0.35) < 0.14 && Math.abs(sy + 0.35) < 0.14) ||
        (Math.abs(sx + 0.45) < 0.15 && Math.abs(sy - 0.25) < 0.15) ||
        (Math.abs(sx - 0.1) < 0.12 && Math.abs(sy - 0.55) < 0.12);
      if (speck) return light > 0.1 ? 1 : 2;
      let d = 7.0 - light * 6.2;
      if (bump > 0.55) d -= 3.2;
      if (bump < -0.55) d += 3.5;
      return bayer(x, y, clamp(d, 0, 15));
    }, 1);

    // 2: Front walking legs & raised hind legs braced against rolling sphere!
    tube([[X(15), Y(45) + pushBob], [X(11) + walk, Y(51)], [X(8) + walk, Y(56)]], (u) => 3.8 - u * 1.0, (u, nx, ny, x, y) => bayer(x, y, 13.8), 2);
    tube([[X(21), Y(46) + pushBob], [X(19) - walk, Y(51)], [X(17) - walk, Y(56)]], (u) => 3.8 - u * 1.0, (u, nx, ny, x, y) => ny < -0.3 ? 1 : bayer(x, y, 13.2), 2);
    tube([[X(25), Y(36) + pushBob], [X(31), Y(31) - kick * 0.5], [X(35), Y(30) - kick * 0.7]], (u) => 3.8 - u * 0.8, (u, nx, ny, x, y) => bayer(x, y, 13.8), 3);
    tube([[X(26), Y(40) + pushBob], [X(32), Y(37) + kick * 0.5], [X(36), Y(36) + kick * 0.7]], (u) => 4.2 - u * 1.0, (u, nx, ny, x, y) => ny < -0.3 ? 1 : bayer(x, y, 13.2), 4);

    // 3: Compact glossy black-metallic scarab body with bright lacquer shine!
    tube([[X(15), Y(44) + pushBob], [X(22), Y(40) + pushBob], [X(28), Y(37) + pushBob]], (u) => {
      return u < 0.55 ? 14.4 + u * 4.2 : 16.5 - (u - 0.55) * 8.5;
    }, (u, nx, ny, x, y) => {
      if (ny < -0.68) return 1;
      if (ny < -0.38) return bayer(x, y, 8.5);
      return bayer(x, y, 14.5);
    }, 5);
    line(X(19), Y(35.8) + pushBob, X(23), Y(34.2) + pushBob, 1.8, 1, 201);

    // 4: Flat shovel-like head shield angled toward lower-left ground
    ell(X(11), Y(47) + pushBob, 9.0, 6.4, (nx, ny, x, y) => ny < -0.42 ? 1 : bayer(x, y, 13.5), 6);
    setPx(X(9.8), Y(46) + pushBob, 1, 202);

    flush();
    return canvas;
  };
})();
return dung_beetle_mono;
}
]);
