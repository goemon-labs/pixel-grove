window.pixelBatch("3841-hi",[
function(){
const lyrebird_hi = (() => {
  // コトドリ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Warm brown lyrebird with HUGE majestic lacy white lyre-shaped tail fan & golden-chestnut scrolled lyre feathers!
  const INK = hex("#1c141a");
  const rBrown = ramp(["#3c271b", "#5c3e2b", "#825a3d", "#a87650", "#c9966a", "#e4bc92"], 9);
  const rCream = ramp(["#b29e88", "#d2c0a8", "#ebe0cf", "#fffaf0"], 5);
  const rLace = ramp(["#b4bccb", "#d6dde8", "#edf2f8", "#ffffff"], 6);
  const rRufous = ramp(["#6e431c", "#a46a2c", "#d09242"], 5);
  const WHITE = hex("#ffffff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.14;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.48, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 5.2;
    const shim = Math.sin(ph * 3) * 2.4;
    const cx = 82;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Lacy white filamentous inner tail fan arching high overhead!
    for (let k = -7; k <= 7; k++) {
      const u = k / 7;
      const fxTop = cx + u * 35 + sway * 0.9 + Math.sin(ph * 2 + k) * 2.2;
      const fyTop = 24 + Math.abs(u) * 14;
      for (let s = 0; s <= 56; s++) {
        const v = s / 56;
        const px = Math.round(cx + (fxTop - cx) * v);
        const py = Math.round(101 - v * (101 - fyTop));
        put(px, py, 14 + v * 2, 4, pick(rLace, 0.78 - v * 0.1, px, py, 0.3));
        if (v > 0.22 && (s & 1) === 0) {
          const lx = Math.round(px + (u >= 0 ? 1 : -1) * (2.6 + shim * 0.6));
          put(lx, py, 13, 4, rLace[1 + (s & 2)]);
        }
      }
    }

    // 2. Two iconic curved S-scroll LYRE frame feathers with warm chestnut bars!
    for (const side of [-1, 1]) {
      const pts = [
        [cx + side * 9, 99],
        [cx + side * 32 + sway * 0.5, 74],
        [cx + side * 39 + sway * 0.9, 46],
        [cx + side * 30 + sway * 1.1, 29],
        [cx + side * 46 + sway * 1.2, 20]
      ];
      tube(pts, u => 5.0 - u * 0.7, 18, 8 + side, (u, nx, ny, nz, x, y) => {
        if (u > 0.85) return INK;
        if ((Math.floor(u * 13) & 1) === 0) return pick(rRufous, clamp(0.54 + nz * 0.25, 0, 1), x, y, 0.4);
        return pick(rLace, clamp(0.75 + nz * 0.2, 0, 1), x, y, 0.3);
      });
    }

    // 3. Slender dark standing bird legs & clawed toes
    for (const [lx, dx] of [[75, -2.5], [91, 4.5]]) {
      tube([[lx, 113], [lx, 139]], () => 2.2, 20, 14, () => rBrown[1]);
      tube([[lx, 139], [lx + dx * 2, 140]], () => 1.6, 20, 14, () => rBrown[1]);
      tube([[lx, 139], [lx + 5, 140]], () => 1.6, 20, 14, () => rBrown[1]);
    }

    // 4. Warm brown standing lyrebird body + folded chestnut wings
    ell(cx, 100, 20.0, 21.0, 22, 20, (nx, ny, nz, x, y) =>
      nx > -0.2 && nx < 0.65 && ny > -0.2
        ? pick(rCream, clamp(0.76 - ny * 0.2 + nz * 0.16, 0, 1), x, y)
        : pick(rBrown, clamp(0.50 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    ell(cx - 16, 102, 8.2, 14.0, 34, 22, (nx, ny, nz, x, y) => pick(rBrown, clamp(0.38 - ny * 0.3 + nz * 0.24, 0, 1), x, y));
    ell(cx + 18, 102, 7.6, 13.0, 34, 24, (nx, ny, nz, x, y) => pick(rBrown, clamp(0.46 - ny * 0.3 + nz * 0.24, 0, 1), x, y));

    // 5. Graceful neck, small alert head, pointed bill & bright eye!
    const hx = cx + 4.5, hy = 71;
    tube([[cx + 2, 86], [hx, hy + 5]], u => 9.6 - u * 1.8, 30, 20,
      (u, nx, ny, nz, x, y) => nx > 0.25 ? pick(rCream, 0.72 + nz * 0.16, x, y) : pick(rBrown, 0.52 + nz * 0.24, x, y));
    ell(hx, hy, 11.4, 10.0, 32, 30, (nx, ny, nz, x, y) => pick(rBrown, clamp(0.54 - ny * 0.4 + nz * 0.26, 0, 1), x, y));
    tube([[hx + 9, hy + 1], [hx + 21, hy + 4.2]], u => 3.2 - u * 1.9, 44, 32, () => rBrown[1]);
    ell(hx + 4.8, hy - 2.0, 2.8, 2.6, 48, 35, () => INK);
    put(Math.round(hx + 4.0), Math.round(hy - 2.8), 51, 35, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lyrebird_hi;
},
function(){
const kakapo_hi = (() => {
  // カカポ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Plump moss-green owl-parrot kakapo with dark mottled feather bars, pale facial disc & big curved beak!
  const INK = hex("#181818");
  const rMoss = ramp(["#253414", "#3b521f", "#58782b", "#7ea239", "#a6c656", "#cfe284", "#e8f2b4"], 10);
  const rBar = hex("#2f3e19");
  const rFace = ramp(["#b2aa86", "#d4cda4", "#ebe6c6", "#f8f4e0"], 6);
  const rGray = ramp(["#5a544e", "#827a72", "#a89f96"], 5);
  const WHITE = hex("#ffffff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.50, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.sin(ph * 2) * 5.0;
    const flap = Math.sin(ph * 2) * 9.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 84, cy = 88 + bounce;

    // 1. Sturdy gray parrot feet
    for (const lx of [74, 93]) {
      tube([[lx, 120], [lx + 2, 136]], () => 4.2, 16, 4, (u, nx, ny, nz, x, y) => pick(rGray, 0.52 + nz * 0.2, x, y));
      ell(lx + 4, 136, 9.8, 3.6, 16, 4, (nx, ny, nz, x, y) => pick(rGray, 0.50 - ny * 0.25, x, y));
    }

    // 2. Thick mossy barred tail resting back-left
    tube([[58, cy + 16], [28, cy + 37]], u => 9.8 - u * 3.0, 14, 10, (u, nx, ny, nz, x, y) =>
      ((Math.floor(u * 6) & 1) === 0) ? rBar : pick(rMoss, clamp(0.46 - ny * 0.35 + nz * 0.24, 0, 1), x, y));

    // 3. Very plump pear-shaped moss-green fluffy body with mottled bars!
    ell(cx, cy + 7, 38.0, 36.5, 18, 20, (nx, ny, nz, x, y) => {
      if (nx > 0.12 && ny > -0.18) {
        return pick(rMoss, clamp(0.76 - ny * 0.2 + nz * 0.16, 0, 1), x, y);
      }
      const mottle = Math.sin(y * 0.52 + Math.sin(x * 0.16) * 1.4) > 0.62 && Math.sin(x * 0.28) > -0.1;
      if (mottle) return rBar;
      return pick(rMoss, clamp(0.50 - nx * 0.22 - ny * 0.42 + nz * 0.26, 0, 1), x, y);
    });

    // 4. Round owl-like head with pale facial disc!
    const hx = cx + 14, hy = 51 + bounce;
    ell(hx, hy, 25.5, 22.8, 24, 24, (nx, ny, nz, x, y) => {
      if (nx > 0.14 && ny > -0.45 && ny < 0.58) {
        return pick(rFace, clamp(0.68 - ny * 0.24 + nz * 0.2, 0, 1), x, y);
      }
      const mottle = Math.sin(y * 0.6 + x * 0.25) > 0.72;
      return mottle ? rBar : pick(rMoss, clamp(0.52 - nx * 0.18 - ny * 0.42 + nz * 0.26, 0, 1), x, y);
    });

    // 5. Big chunky curved pale-ivory parrot BEAK!
    tube([[hx + 18, hy - 2], [hx + 34, hy + 2], [hx + 36, hy + 12]], u =>
      u < 0.55 ? 8.6 : 8.2 - (u - 0.55) * 10.6, 52, 30,
      (u, nx, ny, nz, x, y) => pick(rFace, clamp(0.66 - ny * 0.44 + nz * 0.22, 0, 1), x, y));
    for (let x = Math.round(hx + 24); x <= Math.round(hx + 33); x++) put(x, Math.round(hy + 5), 62, 31, INK);

    // 6. Gentle sleepy owl-parrot eye with brow arc!
    for (let dx = -3; dx <= 3; dx++) put(Math.round(hx + 10 + dx), Math.round(hy - 7), 62, 32, rBar);
    ell(hx + 10, hy - 2, 3.8, 3.6, 62, 33, () => INK);
    put(Math.round(hx + 9), Math.round(hy - 3), 66, 33, WHITE);

    // 7. Cute stubby flightless flapping wing with dark mottling!
    const wy = cy + 4 - flap * 0.88;
    ell(cx - 12, wy, 19.6, 12.6, 58, 40, (nx, ny, nz, x, y) => {
      const mottle = Math.sin(x * 0.36 + y * 0.1) > 0.65;
      return mottle ? rBar : pick(rMoss, clamp(0.46 - ny * 0.44 + nz * 0.26, 0, 1), x, y);
    });

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kakapo_hi;
},
function(){
const bird_of_paradise_hi = (() => {
  // ゴクラクチョウ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Deep emerald & black bird of paradise bursting with golden-yellow & pure-white silky plume cascades!
  const INK = hex("#14121c");
  const rEmer = ramp(["#0d3b2c", "#15684d", "#249b6c", "#42cc8f", "#88f0b8"], 8);
  const rBlack = ramp(["#18151e", "#2b2430", "#453b4a"], 5);
  const rGold = ramp(["#966014", "#cb8e1e", "#f4be32", "#ffe26a", "#fff6b2"], 8);
  const rWhite = ramp(["#aebcd0", "#d4dfeb", "#eff5fa", "#ffffff"], 6);
  const rBill = ramp(["#85a4b8", "#b8d6e6", "#e2f2fa"], 4);
  const WHITE = hex("#ffffff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.12;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.12;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.12;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.45, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bloom = Math.sin(ph) * 10.0;
    const danceY = Math.sin(ph * 2) * 4.5;
    const cx = 96, cy = 83 + danceY;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Two long graceful looping black wire tail streamers!
    for (const off of [0, 6.5]) {
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const u = s / 10, m = 1 - u;
        const wx = m ** 3 * (cx - 14) + 3 * m * m * u * (cx - 46) + 3 * m * u * u * (cx - 66) + u ** 3 * (cx - 50);
        const wy = m ** 3 * (cy + 11) + 3 * m * m * u * (cy + 36 + bloom * 0.4 + off) + 3 * m * u * u * (cy + 18 + bloom * 0.7 + off) + u ** 3 * (cy - 5 + off);
        pts.push([wx, wy]);
      }
      tube(pts, () => 1.35, 10, 4, () => INK);
    }

    // 2. Overflowing silky fountain cascade of GOLDEN-YELLOW & PURE WHITE flank plumes!
    for (let k = 0; k < 15; k++) {
      const u = k / 14;
      const spreadY = -41 + u * 78;
      const wave = Math.sin(ph - u * 3.2) * 6.5;
      const len = 54 + Math.sin(u * Math.PI) * 16;
      const isWhite = u > 0.62 || (k % 4 === 0);
      const pts = [];
      for (let s = 0; s <= 5; s++) {
        const v = s / 5;
        pts.push([cx - 8 - v * len, cy - 4 + spreadY * v + v * v * (18 - bloom * 0.6) + wave * v]);
      }
      tube(pts, v => v < 0.7 ? 2.8 - v * 0.8 : 1.6 - (v - 0.7) * 2.5, 14 + (k % 4) * 0.5, 10 + k,
        (v, nx, ny, nz, x, y) => pick(isWhite ? rWhite : rGold, clamp(0.50 + v * 0.34 - ny * 0.24 + nz * 0.14, 0, 1), x, y, 0.4));
    }

    // 3. Dramatic dark velvety black & iridescent emerald body + raised gold tuft rim!
    ell(cx, cy + 4, 22.0, 16.5, 22, 20, (nx, ny, nz, x, y) =>
      ny < -0.25 ? pick(rEmer, clamp(0.52 - ny * 0.35 + nz * 0.26, 0, 1), x, y)
        : pick(rBlack, clamp(0.38 - ny * 0.2 + nz * 0.2, 0, 1), x, y));
    ell(cx - 10, cy, 10.6, 12.0, 44, 24, (nx, ny, nz, x, y) =>
      pick(rGold, clamp(0.62 - ny * 0.34 + nz * 0.24, 0, 1), x, y));

    // 4. Sleek iridescent emerald arched neck, royal head & golden sunlit crown!
    const hx = cx + 22, hy = cy - 28;
    tube([[cx + 11, cy - 5], [cx + 18, cy - 16], [hx, hy + 5]], u => 9.8 - u * 2.1, 30, 20,
      (u, nx, ny, nz, x, y) => pick(rEmer, clamp(0.56 + nx * 0.18 + nz * 0.24, 0, 1), x, y));
    ell(hx + 2, hy, 12.0, 9.8, 36, 30, (nx, ny, nz, x, y) =>
      ny < -0.45 ? pick(rGold, clamp(0.72 + nz * 0.2, 0, 1), x, y)
        : pick(rEmer, clamp(0.54 - ny * 0.36 + nz * 0.26, 0, 1), x, y));
    tube([[hx + 11, hy], [hx + 25, hy + 5]], u => 3.5 - u * 2.0, 48, 32,
      (u, nx, ny, nz, x, y) => pick(rBill, clamp(0.60 - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    ell(hx + 5.5, hy - 1.5, 2.8, 2.4, 52, 34, () => INK);
    put(Math.round(hx + 4.5), Math.round(hy - 2.3), 55, 34, WHITE);

    // 5. Dainty perched legs beneath body
    tube([[cx - 2, cy + 18], [cx - 4, cy + 36]], () => 2.2, 19, 36, () => rBlack[2]);
    tube([[cx + 9, cy + 18], [cx + 11, cy + 36]], () => 2.2, 19, 37, () => rBlack[2]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bird_of_paradise_hi;
},
function(){
const hornbill_hi = (() => {
  // サイチョウ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Glossy black hornbill, crisp white neck & banded tail, MASSIVE golden-yellow & crimson helmeted casque beak!
  const INK = hex("#131119");
  const rBlack = ramp(["#161720", "#242733", "#3a3f52", "#5a627a", "#828ba6"], 8);
  const rWhite = ramp(["#b4bccb", "#d8dfe9", "#f2f5fa", "#ffffff"], 6);
  const rYel = ramp(["#8a5a12", "#ca8e1e", "#f4c032", "#ffe26c", "#fff4ac"], 8);
  const rRed = ramp(["#761816", "#b82820", "#e4462c", "#ff8450"], 7);
  const WHITE = hex("#ffffff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.52, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const beakOpen = Math.max(0, Math.sin(ph)) * 8.5;
    const tailWag = Math.sin(ph) * 5.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Long stark white tail with signature bold BLACK central band!
    tube([[52, 92], [35, 115 + tailWag * 0.5], [24, 134 + tailWag]], u => 9.8 - u * 1.4, 16, 8,
      (u, nx, ny, nz, x, y) => u > 0.38 && u < 0.65
        ? pick(rBlack, clamp(0.32 + nz * 0.2, 0, 1), x, y)
        : pick(rWhite, clamp(0.76 - ny * 0.18 + nz * 0.16, 0, 1), x, y));

    // 2. Gripping perched toes
    tube([[66, 106], [70, 118]], () => 4.2, 20, 12, () => rBlack[2]);
    ell(74, 119, 6.0, 2.8, 20, 12, () => rBlack[2]);

    // 3. Glossy jet-black body & folded wing with crisp white wing-bar!
    ell(65, 83, 25.5, 24.0, 20, 20, (nx, ny, nz, x, y) => pick(rBlack, clamp(0.42 - ny * 0.4 + nz * 0.24, 0, 1), x, y));
    ell(59, 83, 20.0, 14.0, 44, 24, (nx, ny, nz, x, y) =>
      ny > 0.60 ? pick(rWhite, clamp(0.76 + nz * 0.16, 0, 1), x, y)
        : pick(rBlack, clamp(0.48 - ny * 0.38 + nz * 0.24, 0, 1), x, y));

    // 4. Crisp stark WHITE neck & black face mask hood!
    tube([[70, 66], [77, 48]], u => 14.6 - u * 1.8, 26, 26,
      (u, nx, ny, nz, x, y) => pick(rWhite, clamp(0.78 + nx * 0.14 + nz * 0.14, 0, 1), x, y));
    const hx = 82, hy = 46;
    ell(hx, hy, 13.2, 11.8, 34, 30, (nx, ny, nz, x, y) => pick(rBlack, clamp(0.42 - ny * 0.38 + nz * 0.24, 0, 1), x, y));

    // 5. Piercing glossy eye with bright crimson iris ring!
    ell(hx + 6, hy - 2.2, 3.8, 3.6, 48, 32, () => INK);
    ell(hx + 6, hy - 2.2, 2.7, 2.5, 50, 33, () => rRed[2]);
    ell(hx + 6.4, hy - 2.2, 1.5, 1.5, 51, 33, () => INK);
    put(Math.round(hx + 5.2), Math.round(hy - 3.2), 52, 33, WHITE);

    // 6. MASSIVE iconic yellow & red curved helmeted CASQUE beak!
    // Lower mandible (hinges open!)
    tube([[hx + 7, hy + 5], [hx + 34, hy + 10 + beakOpen * 0.6], [hx + 59, hy + 9 + beakOpen * 1.1]],
      u => 7.2 * (1 - u * 0.68) + 1.0, 38, 36,
      (u, nx, ny, nz, x, y) => u < 0.14 ? INK : pick(rYel, clamp(0.56 - ny * 0.42 + nz * 0.22, 0, 1), x, y));
    // Sweeping upper mandible!
    tube([[hx + 7, hy - 2], [hx + 34, hy - 6], [hx + 55, hy - 1], [hx + 66, hy + 9]],
      u => 8.8 * (1 - u * 0.62) + 1.0, 42, 40,
      (u, nx, ny, nz, x, y) => u < 0.12 ? INK
        : u > 0.72 ? pick(rRed, clamp(0.56 - ny * 0.36 + nz * 0.24, 0, 1), x, y)
          : pick(rYel, clamp(0.60 - ny * 0.44 + nz * 0.22, 0, 1), x, y));
    // Huge sculpted crimson & golden upturned helmet CASQUE!
    tube([[hx + 2, hy - 10], [hx + 20, hy - 19], [hx + 37, hy - 15]],
      u => 7.8 - u * 1.8, 45, 44,
      (u, nx, ny, nz, x, y) => u > 0.56
        ? pick(rRed, clamp(0.62 - ny * 0.38 + nz * 0.24, 0, 1), x, y)
        : pick(rYel, clamp(0.62 - ny * 0.44 + nz * 0.22, 0, 1), x, y));

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hornbill_hi;
},
function(){
const hercules_beetle_hi = (() => {
  // ヘラクレスオオカブト 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Glossy golden-yellow spotted wing covers + shiny black lacquer thorax + TWO gigantic clamping pincer horns!
  const INK = hex("#100e16");
  const rGold = ramp(["#644812", "#9a711c", "#cca028", "#ecc840", "#fae068", "#fff3a8"], 9);
  const rBlack = ramp(["#14151e", "#222531", "#3a4052", "#626b84", "#98a4be", "#dce4f4"], 9);
  const WHITE = hex("#f0f5ff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.52, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pinch = (0.5 - 0.5 * Math.cos(ph)) * 8.4;
    const brace = Math.sin(ph) * 1.8;
    const by = 92 + brace;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Three rugged spiky glossy-black legs bracing firmly!
    const legs = [
      [[38, by + 13], [22, by + 24], [14, 127]],
      [[57, by + 15], [53, by + 26], [49, 129]],
      [[78, by + 13], [88, by + 26], [96, 127]]
    ];
    for (let k = 0; k < 3; k++) {
      tube(legs[k], u => 3.6 - u * 1.2, 18 + k, 4 + k,
        (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.32 - ny * 0.25 + nz * 0.24, 0, 1), x, y));
      // Spiny tibial barbs
      put(Math.round(legs[k][1][0] - 2), Math.round(legs[k][1][1] - 2), 24, 4 + k, rBlack[4]);
    }

    // 2. Huge glossy GOLDEN-YELLOW spotted elytra (wing covers)!
    ell(46, by - 2, 32.0, 21.5, 18, 20, (nx, ny, nz, x, y) => {
      const sheen = (nx > -0.25 && nx < 0.35 && ny < -0.35 && nz > 0.52) ? 0.24 : 0;
      return pick(rGold, clamp(0.50 - ny * 0.44 + nz * 0.26 + sheen, 0, 1), x, y);
    });
    // Crisp dark polka blotches on golden wing shell!
    for (const [sx, sy] of [[26, -7], [38, -13], [51, -9], [64, -4], [33, 5], [49, 7], [60, 9], [24, 4]]) {
      ell(sx, by + sy, 2.8, 2.3, 49, 20, () => INK);
    }
    // Glossy white lacquer streak along upper wing cover
    tube([[35, by - 13], [57, by - 13]], r => 1.5 - Math.abs(r - 0.5) * 1.2, 52, 20, () => WHITE);

    // 3. Shiny jet-black armored dome THORAX (pronotum)
    ell(79, by - 2, 18.2, 19.0, 26, 26, (nx, ny, nz, x, y) => {
      const sheen = (nx < 0.15 && ny < -0.32 && nz > 0.52) ? 0.28 : 0;
      return pick(rBlack, clamp(0.36 - ny * 0.42 + nz * 0.26 + sheen, 0, 1), x, y);
    });
    ell(76, by - 13, 4.5, 2.2, 48, 26, () => WHITE);

    // 4. GIGANTIC upper THORACIC HORN sweeping way out right!
    tube([[86, by - 15], [117, by - 26 + pinch * 0.4], [146, by - 15 + pinch]],
      u => 6.2 * (1 - u * 0.72) + 1.0, 32, 30,
      (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.42 - ny * 0.48 + nz * 0.26 + (u > 0.25 && u < 0.7 ? 0.16 : 0), 0, 1), x, y));
    // Inner clamping tooth nub
    tube([[119, by - 21 + pinch * 0.4], [122, by - 15 + pinch * 0.4]], r => 2.2 - r * 1.0, 33, 30, () => rBlack[2]);

    // 5. GIGANTIC lower CEPHALIC HORN rising upward to pinch!
    tube([[92, by + 5], [117, by + 5 - pinch * 0.6], [137, by - 6 - pinch * 1.1]],
      u => 5.0 * (1 - u * 0.68) + 0.9, 32, 34,
      (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.38 - ny * 0.42 + nz * 0.24, 0, 1), x, y));
    tube([[115, by + 1 - pinch * 0.6], [114, by - 4 - pinch * 0.6]], r => 2.0 - r * 1.0, 33, 34, () => rBlack[3]);

    // 6. Tiny gleaming eye & short antenna stub
    put(93, Math.round(by - 2), 50, 36, WHITE);
    tube([[94, by + 6], [99, by + 10]], () => 1.3, 46, 37, () => rBlack[3]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hercules_beetle_hi;
},
function(){
const morpho_butterfly_hi = (() => {
  // モルフォチョウ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Blazing metallic iridescent COBALT-BLUE wings shifting with flap, bold black scalloped margins with white jewels
  const INK = hex("#10101a");
  const rBlue = ramp(["#0b2270", "#103ea8", "#1866e0", "#2f9eff", "#72dcff", "#d4f6ff", "#ffffff"], 10);
  const rFrame = ramp(["#12131c", "#202230", "#333648"], 4);
  const WHITE = hex("#edfaff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.14;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.48, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const spread = 0.60 + 0.40 * (0.5 + 0.5 * Math.cos(ph));
    const sheenWave = Math.sin(ph) * 0.5 + 0.5;
    const lift = -Math.sin(ph) * 5.0;
    const cx = 82, cy = 84 + lift;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Four grand scalloped iridescent cobalt wings!
    for (const side of [-1, 1]) {
      // Forewing
      for (let dy = -49; dy <= 12; dy++) {
        const v = (dy + 49) / 61;
        const maxW = 68 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.92 + 0.12) * spread;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy - v * 4.5 + (side < 0 ? 1 : -1));
          if (u > 0.79 || v < 0.085) {
            const dot = u > 0.85 && u < 0.94 && (Math.abs((dy + 28) % 11) < 2.2);
            put(x, y, 22 + u * 2, 10 + side, dot ? WHITE : pick(rFrame, 0.35 - u * 0.2, x, y, 0.4));
            continue;
          }
          const vein = Math.abs(Math.sin((dy + 50) * 0.16 + u * 2.1)) < 0.065 && u > 0.22;
          const shine = Math.exp(-Math.pow((u - (0.34 + sheenWave * 0.32)) * 3.0, 2));
          let L = 0.38 + shine * 0.46 + (side < 0 ? 0.10 : 0) - (u < 0.18 || u > 0.72 ? 0.18 : 0);
          if (vein) L -= 0.26;
          put(x, y, 20 + u * 3, 10 + side, pick(rBlue, clamp(L, 0, 1), x, y, 0.6));
        }
      }
      // Hindwing
      for (let dy = 4; dy <= 48; dy++) {
        const v = (dy - 4) / 44;
        const maxW = 53 * Math.sin(Math.pow(v, 0.65) * Math.PI * 0.92 + 0.15) * spread;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy + Math.sin(v * Math.PI * 4) * (u > 0.8 ? 2.2 : 0));
          if (u > 0.80 || v > 0.86) {
            const dot = u > 0.86 && u < 0.94 && (Math.abs(dy % 9) < 2.0);
            put(x, y, 18 + u * 2, 14 + side, dot ? WHITE : pick(rFrame, 0.32 - u * 0.18, x, y, 0.4));
            continue;
          }
          const vein = Math.abs(Math.sin(dy * 0.18 + u * 1.8)) < 0.065 && u > 0.22;
          const shine = Math.exp(-Math.pow((u - (0.30 + sheenWave * 0.28)) * 2.9, 2));
          let L = 0.36 + shine * 0.42 - (u > 0.70 ? 0.16 : 0);
          if (vein) L -= 0.24;
          put(x, y, 17 + u * 2.5, 14 + side, pick(rBlue, clamp(L, 0, 1), x, y, 0.6));
        }
      }
    }

    // 2. Slender velvety dark thorax, abdomen & delicate clubbed antennae
    tube([[cx, cy - 20], [cx, cy + 25]], u => u < 0.4 ? 4.8 : 3.4 - (u - 0.4) * 1.8, 30, 20,
      (u, nx, ny, nz, x, y) => pick(rFrame, clamp(0.42 - nx * 0.25 + nz * 0.25, 0, 1), x, y, 0.4));
    for (const side of [-1, 1]) {
      tube([[cx + side * 2, cy - 20], [cx + side * 9, cy - 30], [cx + side * 15, cy - 39]],
        u => u > 0.88 ? 2.1 : 1.1, 31, 22 + side,
        (u) => u > 0.88 ? WHITE : INK);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morpho_butterfly_hi;
},
function(){
const luna_moth_hi = (() => {
  // オオミズアオ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Translucent pale jade-green wings, plum-maroon leading edge, golden eyespots, fluffy snow-white body, long twisted tails!
  const INK = hex("#1b211c");
  const rJade = ramp(["#4e855c", "#74b680", "#9ed99c", "#c8f2bf", "#e8ffde", "#f9fff5"], 9);
  const rWhite = ramp(["#bac4ba", "#dde6db", "#f2f8ef", "#ffffff"], 5);
  const rPlum = ramp(["#5a2244", "#8f3a6c", "#b85c90"], 5);
  const rGold = ramp(["#9c7018", "#dfb038", "#f8da68"], 5);
  const WHITE = hex("#fafff6");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.44 : 0.62);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.12;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.12;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.12;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.42, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const flap = 0.66 + 0.34 * (0.5 + 0.5 * Math.cos(ph));
    const tailSway = Math.sin(ph - 0.8) * 7.8;
    const lift = -Math.sin(ph) * 4.5;
    const cx = 82, cy = 62 + lift;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    for (const side of [-1, 1]) {
      // Swept elegant curved upper forewings!
      for (let dy = -30; dy <= 16; dy++) {
        const v = (dy + 30) / 46;
        const maxW = 70 * Math.pow(1 - v * 0.65, 0.55) * Math.sin(Math.min(1, v * 1.45) * Math.PI * 0.5 + 0.25) * flap;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy - u * 10);
          if (dy < -25 + u * 3.5) {
            put(x, y, 22, 10 + side, pick(rPlum, clamp(0.48 + (1 - u) * 0.2, 0, 1), x, y, 0.4));
            continue;
          }
          const vein = Math.abs(Math.sin(v * 9)) < 0.08 && u > 0.24;
          let L = 0.54 + (u < 0.24 || dy < -18 ? 0.16 : 0) - (u > 0.88 ? 0.20 : 0) - (vein ? 0.18 : 0);
          put(x, y, 20 + (1 - u) * 2, 10 + side, pick(rJade, clamp(L, 0, 1), x, y));
        }
      }
      // Rounded delicate hindwings!
      for (let dy = 7; dy <= 43; dy++) {
        const v = (dy - 7) / 36;
        const maxW = 47 * Math.sin(Math.pow(v, 0.68) * Math.PI * 0.92 + 0.12) * flap;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = Math.round(cx + side * k);
          const y = Math.round(cy + dy);
          let L = 0.52 + (v < 0.3 ? 0.16 : 0) - (u > 0.85 ? 0.18 : 0);
          put(x, y, 17 + (1 - u) * 2, 14 + side, pick(rJade, clamp(L, 0, 1), x, y));
        }
      }
      // Long graceful twisted trailing TAILS hanging down!
      const pts = [];
      for (let s = 0; s <= 6; s++) {
        const u = s / 6;
        pts.push([cx + side * (17 + u * 12) * flap + tailSway * u * side * -0.6 + Math.sin(u * 4.5) * 3.8, cy + 36 + u * 43]);
      }
      tube(pts, u => 4.2 - u * 1.4, 16, 18 + side,
        (u, nx, ny, nz, x, y) => pick(rJade, clamp(0.46 + u * 0.26 + nz * 0.2, 0, 1), x, y));

      // Signature plum-gold-white EYESPOTS on fore & hind wings!
      for (const [exO, eyO] of [[27, -7], [21, 23]]) {
        const ex = cx + side * exO * flap, ey = cy + eyO;
        ell(ex, ey, 6.2, 5.6, 26, 22, (nx, ny) => {
          const d = Math.hypot(nx, ny);
          if (d > 0.72) return rPlum[1];
          if (d < 0.36) return WHITE;
          return pick(rGold, clamp(0.62 - ny * 0.2, 0, 1), nx * 4, ny * 4, 0.3);
        });
      }
    }

    // Plump fluffy SNOW-WHITE silk moth body & feathery golden antennae!
    ell(cx, cy + 5, 8.2, 26, 28, 30, (nx, ny, nz, x, y) =>
      pick(rWhite, clamp(0.66 - nx * 0.22 + nz * 0.24, 0, 1), x, y));
    for (const side of [-1, 1]) {
      tube([[cx + side * 3, cy - 20], [cx + side * 11, cy - 29], [cx + side * 17, cy - 36]],
        u => 1.5 - u * 0.5, 32, 32, () => rGold[2]);
      for (let s = 1; s < 5; s++) {
        const u = s / 5;
        const ax = cx + side * (3 + u * 14), ay = cy - 20 - u * 16;
        put(Math.round(ax + side * 3), Math.round(ay - 2), 32, 32, rGold[3]);
      }
    }
    put(cx - 4, Math.round(cy - 18), 38, 35, INK);
    put(cx + 4, Math.round(cy - 18), 38, 35, INK);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return luna_moth_hi;
},
function(){
const jewel_beetle_hi = (() => {
  // タマムシ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Dazzling metallic emerald Tamamushi jewel beetle + twin blazing crimson vertical bands!
  const INK = hex("#101218");
  const rEmer = ramp(["#093829", "#0f6a46", "#18a866", "#3ae08e", "#94ffbd", "#e2fff0"], 10);
  const rCrim = ramp(["#4e0a1b", "#8a142d", "#cc2040", "#f44662", "#ff96a4", "#ffe4e8"], 9);
  const rGold = ramp(["#887418", "#c8b236", "#f2dc66"], 5);
  const WHITE = hex("#f0fff8");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.14;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.48, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const shineX = 128 - (t / N) * 102;
    const antW = Math.sin(ph * 2) * 3.8;
    const cy = 82;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Six sleek metallic emerald-gold legs splayed symmetrically!
    for (const side of [-1, 1]) {
      const legs = [
        [[101, cy + side * 14], [112, cy + side * 28], [124, cy + side * 37]],
        [[78, cy + side * 16], [71, cy + side * 33], [59, cy + side * 44]],
        [[55, cy + side * 14], [41, cy + side * 30], [27, cy + side * 39]]
      ];
      for (const pts of legs) {
        tube(pts, u => 2.9 - u * 0.8, 16, 4 + side,
          (u, nx, ny, nz, x, y) => pick(side < 0 ? rEmer : rGold, clamp(0.48 + nz * 0.28 - (u > 0.7 ? 0.1 : 0), 0, 1), x, y));
      }
    }

    // 2. Short slender swaying serrated antennae
    for (const side of [-1, 1]) {
      tube([[126, cy + side * 6], [137, cy + side * 12 + antW * 0.5 * side], [146, cy + side * 18 + antW * side]],
        u => 1.7 - u * 0.5, 22, 8 + side, (u, nx, ny, nz, x, y) => pick((Math.floor(u * 10) & 1) ? rGold : rEmer, 0.55, x, y, 0.4));
    }

    // 3. Sleek streamlined torpedo-shaped metallic jewel beetle body!
    for (let x = 19; x <= 129; x++) {
      const u = (x - 19) / 110;
      let hh;
      if (u < 0.72) hh = 3.5 + Math.pow(u / 0.72, 0.52) * 20.0;
      else if (u < 0.90) hh = 21.8 - (u - 0.72) * 32;
      else hh = 15.2 - (u - 0.90) * 74;
      const shine = Math.exp(-Math.pow((x - shineX) / 13, 2));
      const isSeamP = Math.abs(x - 99) <= 0.6;
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / Math.max(1, hh);
        const av = Math.abs(v);
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        const stria = Math.sin(av * 28) * 0.04;
        let c;
        if (Math.abs(dy) <= 0.6 && x < 99) c = rEmer[0];
        else if (isSeamP) c = INK;
        else if (x < 112 && av > 0.25 && av < 0.62) {
          c = pick(rCrim, clamp(0.42 + shine * 0.50 - v * 0.22 + nz * 0.16 + stria, 0, 1), x, cy + dy, 0.5);
        } else if (av > 0.85) {
          c = pick(rGold, clamp(0.55 + shine * 0.35 - v * 0.2, 0, 1), x, cy + dy, 0.4);
        } else {
          c = pick(rEmer, clamp(0.42 + shine * 0.48 - v * 0.28 + nz * 0.18 + stria, 0, 1), x, cy + dy, 0.5);
        }
        put(x, Math.round(cy + dy), 22 + nz * hh, 20, c);
      }
    }

    // Glossy twin dark eyes at head corners
    for (const side of [-1, 1]) {
      const ex = 122, ey = cy + side * 9;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) put(ex + dx, ey + dy, 40, 26, INK);
      }
      put(ex - 1, ey - 1, 41, 26, WHITE);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jewel_beetle_hi;
},
function(){
const leaf_insect_hi = (() => {
  // コノハムシ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Lush walking leaf insect: veined diamond leaf abdomen, leaf-lobed legs, dried brown edge spots!
  const INK = hex("#181c14");
  const rLeaf = ramp(["#25481b", "#3d7226", "#5ea434", "#89ca48", "#b9e66d", "#e0f7a2"], 9);
  const rSpot = ramp(["#4f2d18", "#7c4928", "#ad6c3a", "#cf9154"], 5);

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function drawLeafLeg(x0, y0, x1, y1, x2, y2, lobe, zBase, part) {
    ell((x0 + x1) * 0.5, (y0 + y1) * 0.5, lobe, lobe * 0.72, zBase, part, (nx, ny, nz, x, y) =>
      Math.abs(ny) > 0.72 && nx > 0.18
        ? pick(rSpot, clamp(0.45 + nz * 0.25, 0, 1), x, y, 0.4)
        : pick(rLeaf, clamp(0.52 - ny * 0.34 + nz * 0.22, 0, 1), x, y));
    ell((x1 + x2) * 0.5, (y1 + y2) * 0.5, lobe * 0.80, lobe * 0.56, zBase + 0.2, part, (nx, ny, nz, x, y) =>
      pick(rLeaf, clamp(0.46 - ny * 0.34 + nz * 0.22, 0, 1), x, y));
    ell(x2, y2, 2.2, 1.8, zBase + 0.4, part, () => rLeaf[1]);
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.56 : 0.76);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.14;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.46, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swayY = Math.sin(ph) * 6.5;
    const swayX = Math.sin(ph * 2) * 1.8;
    const cx = 73 + swayX, cy = 82 + swayY;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Six flat scalloped leaf-camouflaged legs!
    drawLeafLeg(cx + 28, cy - 7, cx + 42, cy - 26, cx + 58, cy - 28, 10.4, 14, 2);
    drawLeafLeg(cx + 28, cy + 7, cx + 42, cy + 26, cx + 58, cy + 28, 10.4, 14, 3);
    drawLeafLeg(cx + 5, cy - 28, cx - 5, cy - 44, cx - 21, cy - 47, 9.4, 13, 4);
    drawLeafLeg(cx + 5, cy + 28, cx - 5, cy + 44, cx - 21, cy + 47, 9.4, 13, 5);
    drawLeafLeg(cx - 28, cy - 23, cx - 42, cy - 35, cx - 52, cy - 28, 8.4, 12, 6);
    drawLeafLeg(cx - 28, cy + 23, cx - 42, cy + 35, cx - 52, cy + 28, 8.4, 12, 7);

    // 2. Broad diamond-oval LEAF abdomen with realistic midrib, lateral veins & brown rot spots!
    for (let dx = -52; dx <= 38; dx++) {
      const u = (dx + 52) / 90;
      const hh = Math.sin(Math.pow(u, 0.72) * Math.PI) * 39 + (u > 0.15 && u < 0.8 ? Math.sin(u * 18) * 2.5 : 0);
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / Math.max(1, hh);
        const av = Math.abs(v);
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        const midrib = Math.abs(dy) <= 1.4;
        const sideVein = Math.abs(((dx + av * hh * 1.35 + 120) % 14)) < 1.8 && av < 0.88;
        const brown =
          Math.hypot(dx + 19, dy - 29) < 5.0 ||
          Math.hypot(dx - 12, dy + 31) < 4.8 ||
          Math.hypot(dx + 43, dy) < 4.8;
        let c;
        if (brown) c = pick(rSpot, clamp(0.45 + nz * 0.25 - (av > 0.8 ? 0.2 : 0), 0, 1), cx + dx, cy + dy, 0.4);
        else if (midrib || sideVein) c = rLeaf[5];
        else c = pick(rLeaf, clamp(0.50 - v * 0.36 + nz * 0.2, 0, 1), cx + dx, cy + dy);
        put(Math.round(cx + dx), Math.round(cy + dy), 20 + nz * 10 + (midrib ? 2 : 0), 20, c);
      }
    }

    // 3. Narrow leaf-twig thorax & tiny triangular head + antennae!
    for (let dx = 33; dx <= 56; dx++) {
      const h = dx < 47 ? 8.2 : 7.0 - (dx - 47) * 0.9;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        const v = dy / h;
        put(Math.round(cx + dx), Math.round(cy + dy), 26, 22,
          pick(rLeaf, clamp(0.54 - v * 0.36, 0, 1), cx + dx, cy + dy));
      }
    }
    put(Math.round(cx + 54), Math.round(cy - 4), 30, 24, INK);
    put(Math.round(cx + 54), Math.round(cy + 4), 30, 24, INK);
    for (const side of [-1, 1]) {
      put(Math.round(cx + 59), Math.round(cy + side * 6), 28, 25, rLeaf[4]);
      put(Math.round(cx + 63), Math.round(cy + side * 9), 28, 25, rLeaf[3]);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leaf_insect_hi;
},
function(){
const dung_beetle_hi = (() => {
  // フンコロガシ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Glossy blue-black metallic dung beetle pushing a BIG rotating earthy-brown sphere backward!
  const INK = hex("#111018");
  const rMetal = ramp(["#151822", "#262d3c", "#3e4a64", "#66789c", "#a4b8dc", "#e2ecff"], 9);
  const rEarth = ramp(["#2c1a10", "#492c1b", "#6b4326", "#915f38", "#b47f4d", "#d4a46a", "#ecc890"], 10);
  const WHITE = hex("#e8f1ff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pushBob = Math.sin(ph * 2) * 2.5;
    const kick = Math.sin(ph * 2) * 5.2;
    const walk = Math.sin(ph * 2) * 5.6;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. BIG rotating textured earthy brown sphere on the RIGHT!
    ell(105, 88, 38.0, 38.0, 14, 10, (nx, ny, nz, x, y) => {
      const ang = Math.atan2(ny, nx) - ph;
      const rad = Math.hypot(nx, ny);
      const sx = Math.cos(ang) * rad, sy = Math.sin(ang) * rad;
      const bump = Math.sin(sx * 9.5) * Math.cos(sy * 9.5) * 0.12;
      const speck =
        Math.hypot(sx - 0.35, sy + 0.35) < 0.12 ||
        Math.hypot(sx + 0.45, sy - 0.25) < 0.13 ||
        Math.hypot(sx - 0.10, sy - 0.55) < 0.11;
      let L = clamp(0.46 - nx * 0.28 - ny * 0.44 + nz * 0.26 + bump, 0, 1);
      if (speck) L = L > 0.45 ? 0.90 : 0.18;
      return pick(rEarth, L, x, y);
    });

    // 2. Glossy black-metallic scarab dung beetle pushing backward with hind legs!
    tube([[35, 102 + pushBob], [26 + walk, 116], [19 + walk, 127]], u => 4.2 - u * 1.2, 24, 14,
      (u, nx, ny, nz, x, y) => pick(rMetal, clamp(0.32 + nz * 0.22, 0, 1), x, y));
    tube([[49, 104 + pushBob], [44 - walk, 116], [39 - walk, 127]], u => 4.2 - u * 1.2, 26, 15,
      (u, nx, ny, nz, x, y) => pick(rMetal, clamp(0.42 + nz * 0.24, 0, 1), x, y));
    // Raised hind legs braced against rotating sphere!
    tube([[57, 81 + pushBob], [71, 70 - kick * 0.5], [81, 67 - kick * 0.7]], u => 4.2 - u * 1.0, 28, 16,
      (u, nx, ny, nz, x, y) => pick(rMetal, clamp(0.36 + nz * 0.24, 0, 1), x, y));
    tube([[59, 91 + pushBob], [73, 83 + kick * 0.5], [82, 81 + kick * 0.7]], u => 4.6 - u * 1.1, 34, 17,
      (u, nx, ny, nz, x, y) => pick(rMetal, clamp(0.48 - ny * 0.3 + nz * 0.24, 0, 1), x, y));

    // Compact rounded glossy blue-black metallic abdomen & thorax
    tube([[35, 99 + pushBob], [51, 90 + pushBob], [65, 83 + pushBob]],
      u => u < 0.55 ? 15.6 + u * 4.6 : 18.0 - (u - 0.55) * 9.0, 32, 20,
      (u, nx, ny, nz, x, y) => {
        const sheen = (ny < -0.45 && nz > 0.45) ? 0.28 : 0;
        return pick(rMetal, clamp(0.36 - ny * 0.46 + nz * 0.26 + sheen, 0, 1), x, y);
      });
    // Crisp specular lacquer glints on beetle back
    ell(45, 79 + pushBob, 5.2, 2.2, 52, 20, () => WHITE);
    ell(56, 76 + pushBob, 2.8, 1.5, 52, 20, () => rMetal[7]);

    // Shovel-like flat head shield angled toward lower-left ground
    ell(26, 106 + pushBob, 9.6, 6.8, 36, 24, (nx, ny, nz, x, y) =>
      pick(rMetal, clamp(0.40 - ny * 0.42 + nz * 0.24, 0, 1), x, y));
    put(23, Math.round(103 + pushBob), 44, 24, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dung_beetle_hi;
}
]);
