window.pixelBatch("3821-hi",[
function(){
const boxfish_hi = (() => {
  // ハコフグ 12fps・24コマ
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

  // Vivid golden-yellow boxy cube fish, crisp black polka dots, cute puckered lips, fluttering fins
  const INK = hex("#21161d");
  const rYel = ramp(["#6e470c", "#a36c14", "#cf931c", "#ebb82a", "#fbd448", "#ffe884", "#fff6c2"], 10);
  const rFin = ramp(["#b28426", "#d9ad44", "#f2cf72", "#fce6a8"], 6);
  const rSpot = ramp(["#151018", "#2b2028", "#483840"], 4);
  const WHITE = hex("#ffffff");

  // Exact relative polka-dot pattern matching boxfish_16bit
  const spots = [
    [-23, -12], [-5, -17], [13, -14], [-28, 5], [-10, 2], [8, 0],
    [-18, 18], [0, 15], [18, 15], [-7, -28], [8, -28], [-22, -23],
    [-46, -2], [-39, 5], [-39, -11], [23, 0], [32, -20], [16, -25]
  ];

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

  // Subtle hexagonal bony-plate texture of real yellow boxfish carapace!
  const hexTex = (x, y) => {
    const s = 0.14;
    const gy = y * s, row = Math.floor(gy);
    const fx = x * s + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = gy - row - 0.5;
    const d = Math.max(Math.abs(cx) * 1.15 + Math.abs(cy) * 0.5, Math.abs(cy));
    return d > 0.44 ? -0.09 : 0.04;
  };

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
    const bob = Math.sin(ph) * 6.5;
    const flutter = Math.sin(ph * 4) * 5.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 88, cy = 83 + bob;

    // 1. Fluttering amber-translucent fan tail on left
    for (let dy = -16; dy <= 16; dy++) {
      const v = Math.abs(dy) / 16;
      const w = 21 + Math.round(v * 5);
      const yS = flutter * v * 0.45;
      for (let dx = 0; dx < w; dx++) {
        const ray = Math.sin(dy * 0.9) * 0.12;
        put(Math.round(cx - 45 - dx), Math.round(cy + dy + yS), 14, 4,
          pick(rFin, clamp(0.55 - (dx / w) * 0.35 + ray, 0, 1), dx, dy));
      }
    }

    // 2. Tiny fluttering dorsal & anal stub fins
    for (let dx = -9; dx <= 9; dx++) {
      const h = 11 - Math.abs(dx) * 0.8;
      for (let dy = 0; dy < h; dy++) {
        const ray = Math.sin(dx * 0.9) * 0.12;
        put(Math.round(cx - 28 + dx), Math.round(cy - 34 - dy + flutter * 0.25), 15, 5,
          pick(rFin, clamp(0.62 - dy * 0.02 + ray, 0, 1), dx, dy));
        put(Math.round(cx - 28 + dx), Math.round(cy + 34 + dy - flutter * 0.25), 15, 6,
          pick(rFin, clamp(0.45 - dy * 0.02 + ray, 0, 1), dx, dy));
      }
    }

    // 3. Tapered tail peduncle connecting cube to tail fin
    for (let dy = -13; dy <= 13; dy++) for (let dx = -9; dx <= 3; dx++) {
      const v = dy / 13;
      put(Math.round(cx - 41 + dx), Math.round(cy + dy), 18 + Math.sqrt(Math.max(0, 1 - v * v)) * 6, 10,
        pick(rYel, clamp(0.56 - v * 0.42, 0, 1), dx, dy));
    }

    // 4. Sculpted beveled 3D cube/boxfish superellipse body!
    const rw = 44, rh = 34;
    for (let dy = -rh; dy <= rh; dy++) {
      for (let dx = -rw; dx <= rw; dx++) {
        const u = dx / rw, v = dy / rh;
        const d = Math.pow(Math.abs(u), 3.6) + Math.pow(Math.abs(v), 3.6);
        if (d > 1) continue;
        const nz = Math.pow(Math.max(0, 1 - d), 0.35);
        const hxT = hexTex(cx + dx, cy + dy);
        // Distinct 3D beveled box top/side/bottom planes!
        let L = 0.54 + hxT + nz * 0.16;
        if (v < -0.58) L = 0.78 + (u < 0.3 ? 0.14 : 0) + hxT;
        else if (v > 0.58) L = 0.24 - (v - 0.58) * 0.4 + hxT;
        else if (u < -0.68) L = 0.36 + hxT;
        else if (u > 0.60 && v < 0.3) L = 0.66 + hxT;
        // Crisp bevel ridge seams
        if (Math.abs(v + 0.58) < 0.045 && Math.abs(u) < 0.88) L -= 0.18;
        if (Math.abs(v - 0.58) < 0.045 && Math.abs(u) < 0.88) L -= 0.22;
        put(Math.round(cx + dx), Math.round(cy + dy), 22 + nz * 24, 20, pick(rYel, clamp(L, 0, 1), cx + dx, cy + dy));
      }
    }

    // 5. Crisp classic black polka dots across yellow cube!
    for (const [sx, sy] of spots) {
      const r = ((sx + sy) & 1) ? 3.4 : 2.9;
      ell(cx + sx, cy + sy, r, r, 48, 22, (nx, ny, nz, x, y) =>
        pick(rSpot, clamp(0.25 - ny * 0.25 + nz * 0.2, 0, 1), x, y, 0.3));
    }

    // 6. Adorable puckered yellow O-lips jutting right!
    ell(cx + 46, cy + 9, 6.2, 5.2, 42, 26, (nx, ny, nz, x, y) =>
      pick(rYel, clamp(0.56 - ny * 0.42 + nz * 0.24, 0, 1), x, y));
    ell(cx + 48.5, cy + 9, 2.2, 2.0, 49, 27, () => INK);

    // 7. Big expressive round eye with glossy catchlight!
    const ex = cx + 27, ey = cy - 9.5;
    ell(ex, ey, 8.6, 8.6, 48, 30, () => rYel[2]);
    ell(ex, ey, 7.2, 7.2, 49, 31, (nx, ny, nz, x, y) => Math.hypot(nx, ny) > 0.62 ? WHITE : INK);
    ell(ex - 2.2, ey - 2.2, 2.2, 1.9, 52, 31, () => WHITE);

    // 8. Cute fluttering translucent pectoral side fin!
    for (let dx = -16; dx <= 0; dx++) {
      const u = -dx / 16;
      const spread = 3 + u * 11;
      for (let dy = -2; dy <= spread; dy++) {
        const ray = Math.sin((dy / (spread + 2)) * 14) * 0.14;
        put(Math.round(cx + 10 + dx), Math.round(cy + 7 + dy + flutter * u * 0.9), 50, 35,
          pick(rFin, clamp(0.60 - u * 0.22 + ray, 0, 1), dx, dy));
      }
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boxfish_hi;
},
function(){
const discus_fish_hi = (() => {
  // ディスカス 12fps・24コマ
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

  // Disc-round flat body with vivid turquoise & fiery orange wavy stripes + ruby red eye
  const INK = hex("#161424");
  const rTurq = ramp(["#0f4c64", "#187a96", "#25b0cc", "#56dce8", "#a8f7ff", "#e0ffff"], 9);
  const rOrng = ramp(["#762812", "#aa3d1b", "#db6024", "#f68c3a", "#ffc066"], 8);
  const rRuby = ramp(["#6e0f1c", "#b81c2c", "#ee3642", "#ff7a7a"], 5);
  const rFin = ramp(["#789cb4", "#aac8dc", "#d4ecfa", "#f2fbff"], 6);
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
    const bob = Math.sin(ph) * 5.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 89, cy = 80 + bob;

    // 1. Translucent aqua fan tail fin waving gently behind disc!
    for (let dy = -22; dy <= 22; dy++) {
      const w = 24 - Math.abs(dy) * 0.16;
      const sx = Math.sin(ph - dy * 0.08) * 3.5;
      for (let dx = 0; dx < w; dx++) {
        const ray = Math.sin(dy * 0.85) * 0.14;
        put(Math.round(cx - 46 - dx + sx * 0.35), Math.round(cy + dy), 14, 4,
          pick(rFin, clamp(0.48 + ray + (1 - dx / w) * 0.25, 0, 1), dx, dy));
      }
    }

    // 2. Trailing turquoise & orange ventral feeler ribbons
    const vPts = [
      [cx + 18, cy + 40],
      [cx + 6 + Math.sin(ph - 1.0) * 3.8, cy + 51],
      [cx - 6 + Math.sin(ph - 2.0) * 5.2, cy + 61]
    ];
    tube(vPts, u => 3.2 - u * 1.4, 24, 6,
      (u, nx, ny, nz, x, y) => pick(nx < 0 ? rTurq : rOrng, clamp(0.55 + u * 0.25, 0, 1), x, y));

    // 3. Regal round discus disc body + lacy undulating dorsal & anal rim fins!
    const rx = 50, ry = 54;
    for (let dy = -58; dy <= 58; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const nx = dx / rx, ny = dy / ry;
        const r = Math.hypot(nx, ny);
        const snout = (dx > 38 && Math.abs(dy - 2) < 12) ? (dx - 38) * 0.019 : 0;
        if (r > 1.0 + snout) continue;
        const isRim = r > 0.77 && dx < 28 && Math.abs(dy) > 18;
        if (isRim) {
          const wave = Math.sin(ph * 2 - dx * 0.18) * 0.08;
          if (r > 0.96 + wave) continue;
          const stripe = Math.sin(dx * 0.36 + Math.sin(dy * 0.12) * 1.6);
          const L = clamp(0.50 - ny * 0.28 + (r - 0.77) * 0.9, 0, 1);
          put(Math.round(cx + dx), Math.round(cy + dy), 18 + (1 - r) * 10, 20,
            pick(stripe > 0.08 ? rTurq : rOrng, L, cx + dx, cy + dy));
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r * r)));
        const wavePat = Math.sin(dy * 0.15 + Math.sin(dx * 0.095) * 1.5);
        let L = clamp(0.48 - nx * 0.16 - ny * 0.38 + nz * 0.26, 0, 1);
        // Subtle vertical stress bars behind turquoise/orange ribbons
        if (Math.abs(dx + 14) < 3.5 || Math.abs(dx - 8) < 3.5 || Math.abs(dx - 27) < 3.5) L *= 0.80;
        // Fine shimmering iridescent scale sparkle
        if (((dx + dy) & 7) === 0 && wavePat > 0.15) L = Math.min(1, L + 0.12);
        put(Math.round(cx + dx), Math.round(cy + dy), 20 + nz * 24, 20,
          pick(wavePat > 0.12 ? rTurq : rOrng, L, cx + dx, cy + dy));
      }
    }

    // 4. Pouted lips seam
    for (let x = Math.round(cx + 42); x <= Math.round(cx + 51); x++) {
      put(x, Math.round(cy + 4), 42, 24, INK);
    }

    // 5. Vivid RUBY RED discus eye!
    const ex = cx + 29, ey = cy - 7;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 7.8) {
        let c;
        if (d > 6.8) c = INK;
        else if (d < 3.2) c = INK;
        else c = pick(rRuby, clamp(0.68 - dy * 0.05 - dx * 0.04, 0, 1), dx, dy, 0.4);
        put(Math.round(ex + dx), Math.round(ey + dy), 46, 30, c);
      }
    }
    put(Math.round(ex - 2), Math.round(ey - 2), 48, 30, WHITE);
    put(Math.round(ex - 1), Math.round(ey - 2), 48, 30, WHITE);

    // 6. Delicate fluttering translucent side pectoral fin
    for (let dx = -16; dx <= 0; dx++) {
      const u = -dx / 16;
      const spread = 4 + u * 11;
      for (let dy = 0; dy <= spread; dy++) {
        const ray = Math.sin(dy * 1.1) * 0.14;
        put(Math.round(cx + 15 + dx), Math.round(cy + 7 + dy + Math.sin(ph * 2) * 2.5 * u), 48, 35,
          pick(rFin, clamp(0.62 - u * 0.2 + ray, 0, 1), dx, dy));
      }
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return discus_fish_hi;
},
function(){
const mantis_shrimp_hi = (() => {
  // モンハナシャコ 12fps・24コマ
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

  // Vivid peacock mantis shrimp: iridescent teal-green, fiery red-orange, gold trim, cobalt tail, pink stalked eyes
  const INK = hex("#161020");
  const rTeal = ramp(["#0c3b44", "#126a70", "#1fa39e", "#46d8c0", "#a6fae6", "#e4fff8"], 9);
  const rRed = ramp(["#4e1218", "#881e1c", "#c83824", "#f0682c", "#ffaa44"], 8);
  const rGold = ramp(["#9c6610", "#e0a024", "#ffd44a", "#fff096"], 6);
  const rBlue = ramp(["#1e3682", "#325ec8", "#6294f4"], 5);
  const rPink = ramp(["#88265c", "#c84688", "#ff84c2", "#ffcce6"], 6);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 1.8) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 1.8) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 1.8) ao += 0.14;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 1.8) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.50, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const snap = (t >= 10 && t <= 13) ? Math.sin(((t - 9.5) / 4) * Math.PI) : 0;
    const eyeMove = Math.sin(ph * 2) * 3.8;
    const cy = 87;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Fan-like cobalt/orange/emerald peacock tail uropods at left!
    for (let k = -2; k <= 2; k++) {
      const ang = Math.PI + k * 0.28;
      tube([[39, cy + 2], [39 + Math.cos(ang) * 25, cy + 2 + Math.sin(ang) * 25]],
        u => 5.0 - u * 0.9, 14 + Math.abs(k), 2 + k,
        (u, nx, ny, nz, x, y) => {
          if (u > 0.72) return pick(rBlue, clamp(0.45 + nz * 0.35, 0, 1), x, y);
          if (u > 0.44) return pick(rRed, clamp(0.50 + nz * 0.30, 0, 1), x, y);
          return pick(rTeal, clamp(0.48 + nz * 0.30, 0, 1), x, y);
        });
    }

    // 2. Red-orange pleated walking legs under abdomen
    for (let k = 0; k < 5; k++) {
      const lx = 48 + k * 11.2;
      const sway = Math.sin(ph * 2 - k * 0.9) * 2.8;
      tube([[lx, cy + 14], [lx + 2 + sway, cy + 32]], r => 2.7 - r * 0.6, 12, 10 + k,
        (r, nx, ny, nz, x, y) => pick(rRed, clamp(0.48 + r * 0.25 + nz * 0.2, 0, 1), x, y));
    }

    // 3. Vivid emerald-teal & fiery orange armored carapace segments!
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const sx = 41 + u * 61;
      const h = 16.5 + Math.sin(u * Math.PI) * 5.2;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        const v = dy / h;
        const dome = Math.sqrt(Math.max(0, 1 - v * v));
        for (let dx = -4; dx <= 5; dx++) {
          const px = Math.round(sx + dx), py = Math.round(cy + dy);
          const bevel = Math.sin(((dx + 4) / 9) * Math.PI);
          const L = clamp(0.28 + dome * 0.26 + bevel * 0.20 - v * 0.36, 0, 1);
          let c;
          if (dx === -4) c = rTeal[0];
          else if (v > 0.32) c = pick(rRed, clamp(L + 0.14, 0, 1), px, py);
          else c = pick(rTeal, L, px, py);
          if (v < -0.82 && bevel > 0.4) c = pick(rGold, 0.72, px, py, 0.4);
          put(px, py, 20 + i * 0.6 + dome * 12 + bevel * 2, 20 + i, c);
        }
      }
      // Leopard peacock spots on anterior thorax plates!
      if (i >= 5) {
        ell(sx + 1, cy - 5, 3.2, 2.8, 36, 30, () => INK);
        put(Math.round(sx + 1), Math.round(cy - 8), 37, 30, rGold[3]);
      }
    }

    // 4. Sweeping sensory front orange-gold antennae!
    for (const side of [-1, 1]) {
      const w = Math.sin(ph + side * 0.5) * 5.2;
      tube([
        [110, cy - 7],
        [127, cy - 7 + side * 6 + w * 0.5],
        [142, cy - 7 + side * 12 + w]
      ], u => 1.8 - u * 0.8, 28, 34 + side,
        (u, nx, ny, nz, x, y) => pick(u > 0.5 ? rGold : rRed, 0.65, x, y, 0.4));
    }

    // 5. Snapping scarlet-gold RAPTORIAL SMASHER CLUBS!
    const reach = snap * 30;
    tube([[99, cy + 9], [111 + reach * 0.5, cy + 18], [102 + reach * 0.9, cy + 27]],
      u => 4.8 - u * 0.7, 25, 40, (u, nx, ny, nz, x, y) => pick(rRed, clamp(0.28 + nz * 0.25, 0, 1), x, y));
    tube([
      [101, cy + 7],
      [115 + reach * 0.65, cy + 16 - snap * 7],
      [107 + reach, cy + 29 - snap * 18]
    ], u => 5.0 + Math.sin(u * Math.PI) * 3.2, 34, 42,
      (u, nx, ny, nz, x, y) => u > 0.65
        ? pick(rGold, clamp(0.55 - ny * 0.35 + nz * 0.25, 0, 1), x, y)
        : pick(rRed, clamp(0.50 - ny * 0.38 + nz * 0.26, 0, 1), x, y));
    // Shock flash burst when club strikes!
    if (snap > 0.4) {
      ell(144, cy + 5, 3.5, 3.5, 48, 44, () => WHITE);
      ell(148, cy + 9, 2.2, 2.2, 48, 44, () => rGold[3]);
      ell(143, cy - 3, 2.0, 2.0, 48, 44, () => rGold[3]);
    }

    // 6. Prominent stalked PINK trinocular compound eyes swiveling around!
    for (const [ox, oy] of [[-5, -20], [9, -16]]) {
      const ex = 109 + ox + eyeMove * (ox < 0 ? 1 : -0.5);
      const ey = cy + oy + Math.abs(eyeMove) * 0.3;
      tube([[105 + ox * 0.4, cy - 7], [ex, ey]], () => 3.0, 32, 50,
        (r, nx, ny, nz, x, y) => pick(rTeal, clamp(0.45 + nz * 0.25, 0, 1), x, y));
      ell(ex, ey, 6.2, 5.2, 38, 52, (nx, ny, nz, x, y) => {
        if (Math.abs(ny) < 0.19) return INK; // signature horizontal trinocular pseudopupil band!
        return pick(rPink, clamp(0.52 - nx * 0.26 - ny * 0.32 + nz * 0.32, 0, 1), x, y, 0.4);
      });
      put(Math.round(ex - 2), Math.round(ey - 2), 45, 52, WHITE);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mantis_shrimp_hi;
},
function(){
const coelacanth_hi = (() => {
  // シーラカンス 12fps・24コマ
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

  // Thick armored overlapping coelacanth scale texture
  const scaleTex = (x, y) => {
    const gy = y * 0.14, row = Math.floor(gy);
    const fx = x * 0.12 + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = gy - row - 0.5;
    const d = Math.hypot(cx * 1.1, cy);
    return d > 0.52 ? -0.22 : (0.14 - cx * 0.12 - cy * 0.16 - d * 0.12);
  };

  // Deep ancient indigo-blue scales, scattered white chalky blotches, fleshy paddling lobed fins
  const INK = hex("#101222");
  const rIndigo = ramp(["#13203d", "#1d325c", "#2b4b84", "#3d68ab", "#5b89cc", "#86b0e4", "#bad4f4"], 10);
  const rIndigoD = ramp(["#0d172c", "#162544", "#213862", "#315084"], 6);
  const rSpot = ramp(["#9ab4d2", "#cbdcf0", "#ebf4fc", "#ffffff"], 5);
  const rEye = ramp(["#647c96", "#a8c2d8", "#d8ecfc", "#ffffff"], 5);

  const spots = [
    [50, -5], [59, 4], [66, -9], [75, 2], [84, -7], [91, 7], [79, 14],
    [64, 11], [100, -5], [102, 11], [109, 0], [70, -16], [96, -14], [52, 9], [41, -2]
  ];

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

  function drawLobedFin(bx, by, ang, len, zBase, part, dark) {
    const mx = bx + Math.cos(ang) * (len * 0.48);
    const my = by + Math.sin(ang) * (len * 0.48);
    for (let k = -2; k <= 2; k++) {
      const a = ang + k * 0.19;
      tube([[mx, my], [bx + Math.cos(a) * len * 1.1, by + Math.sin(a) * len * 1.1]],
        r => 2.8 - r * 0.6, zBase - 1 + (k === 0 ? 0.5 : 0), part,
        (r, nx, ny, nz, x, y) => pick(dark ? rIndigoD : rIndigo, clamp(0.45 + nz * 0.25 + (k === -2 ? 0.15 : 0), 0, 1), x, y));
    }
    tube([[bx, by], [mx, my]], () => 5.6, zBase + 1, part,
      (r, nx, ny, nz, x, y) => pick(dark ? rIndigoD : rIndigo, clamp(0.48 - ny * 0.35 + nz * 0.26, 0, 1), x, y));
    if (!dark) ell(mx, my, 2.2, 1.8, zBase + 8, part, () => rSpot[3]);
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
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 3.4;
    const pad1 = Math.sin(ph) * 0.34;
    const pad2 = Math.sin(ph + Math.PI) * 0.34;
    const tailW = Math.sin(ph - 0.8) * 5.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 82 + bob;

    // 1. Iconic THREE-LOBED coelacanth caudal tail fin!
    const tx = 35, ty = cy + tailW;
    for (let dy = -25; dy <= 25; dy++) {
      const v = Math.abs(dy) / 25;
      const w = 21 - v * 5;
      for (let dx = 0; dx < w; dx++) {
        const ray = Math.sin(dy * 0.9) * 0.12;
        const u = dx / w;
        put(Math.round(tx - dx), Math.round(ty + dy), 14 + (1 - u) * 3, 4,
          u > 0.85 ? rSpot[2] : pick(rIndigo, clamp(0.45 + ray - v * 0.15, 0, 1), dx, dy));
      }
    }
    // Signature extra central epicaudal tail lobe
    ell(tx - 22, ty, 7.5, 5.2, 16, 4, (nx, ny, nz, x, y) =>
      nx < -0.55 ? rSpot[3] : pick(rIndigo, clamp(0.50 - ny * 0.3 + nz * 0.2, 0, 1), x, y));

    // 2. Spiny anterior dorsal fin & rear fleshy lobed dorsal/anal fins
    for (let k = 0; k < 6; k++) {
      tube([[73 + k * 4.5, cy - 20], [63 + k * 5.2, cy - 39]], () => 2.1, 15, 6,
        (r, nx, ny, nz, x, y) => pick(rIndigo, clamp(0.48 + r * 0.2 + (k & 1 ? 0.1 : 0), 0, 1), x, y));
    }
    drawLobedFin(55, cy - 18, -2.1 + pad2 * 0.45, 23, 14, 8, true);
    drawLobedFin(53, cy + 18, 2.1 + pad1 * 0.45, 23, 14, 9, true);

    // 3. Massive thick-scaled deep indigo body
    tube([
      [35, cy + tailW * 0.7],
      [57, cy],
      [87, cy - 1],
      [114, cy + 2],
      [130, cy + 4]
    ], u => {
      if (u < 0.25) return 11.8 + u * 41;
      if (u < 0.7) return 21.8 + Math.sin(((u - 0.25) / 0.45) * Math.PI * 0.8) * 6.8;
      return 26.0 - (u - 0.7) * 38;
    }, 20, 20, (u, nx, ny, nz, x, y) => {
      const sc = scaleTex(x, y);
      return pick(rIndigo, clamp(0.46 - ny * 0.48 + nz * 0.28 + sc * 0.72, 0, 1), x, y);
    });

    // Scattered chalky white spots across heavy armored scales!
    for (const [sx, sy] of spots) {
      const r = ((sx + sy) & 1) ? 2.8 : 2.1;
      ell(sx, cy + sy, r, r * 0.82, 50, 20, (nx, ny, nz, x, y) =>
        pick(rSpot, clamp(0.55 + nz * 0.35, 0, 1), x, y, 0.3));
    }
    // Curved armored gill plate crease
    for (let dy = -16; dy <= 16; dy++) {
      put(Math.round(103 + Math.cos((dy / 16) * 1.4) * 5), Math.round(cy + dy), 51, 21, INK);
    }

    // 4. Foreground fleshy limb-like paddling pectoral & pelvic fins!
    drawLobedFin(94, cy + 11, 2.0 + pad1, 29, 44, 30, false);
    drawLobedFin(71, cy + 18, 2.1 + pad2, 25, 42, 32, false);

    // 5. Large luminous ancient pale eye & thick lower jaw
    for (let x = 118; x <= 137; x++) put(x, Math.round(cy + 11), 50, 35, INK);
    const ex = 121, ey = cy - 2;
    ell(ex, ey, 5.2, 4.6, 51, 36, () => INK);
    ell(ex, ey, 3.8, 3.4, 52, 37, (nx, ny, nz, x, y) => pick(rEye, 0.65 - ny * 0.2, x, y, 0.3));
    ell(ex + 0.8, ey, 1.8, 1.8, 53, 37, () => INK);
    put(Math.round(ex - 1.5), Math.round(ey - 1.5), 54, 37, rSpot[4]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coelacanth_hi;
},
function(){
const narwhal_hi = (() => {
  // イッカク 12fps・24コマ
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

  // Pale gray-white dappled whale + straight spiraled ivory tusk with sliding bright white gleam!
  const INK = hex("#181828");
  const rWhale = ramp(["#566478", "#7c8ca2", "#a5b4c8", "#c8d4e2", "#e2e9f2", "#f5f8fc", "#ffffff"], 10);
  const rSpot = ramp(["#3f4d62", "#596a82", "#788aa2"], 5);
  const rTusk = ramp(["#7f6f52", "#ac9870", "#d4c090", "#ece0ba", "#fff8e0"], 7);
  const WHITE = hex("#ffffff");

  const spots = [
    [42, -5], [51, -9], [60, -5], [57, -14], [69, -11], [76, -5], [84, -11],
    [66, 2], [78, 5], [89, -2], [49, 0], [64, -16], [73, -1]
  ];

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
    const bob = Math.sin(ph) * 4.5;
    const fluke = Math.sin(ph - 0.9) * 9.2;
    const gleamU = t / N;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 83 + bob;

    // 1. Horizontal sweeping whale tail flukes flapping vertically!
    const tx = 25, ty = cy + fluke;
    for (let dx = -13; dx <= 5; dx++) {
      const u = (dx + 13) / 18;
      const sp = 14 - u * 8.5 + Math.abs(fluke) * 0.25;
      for (let dy = -Math.ceil(sp); dy <= Math.ceil(sp); dy++) {
        const v = dy / Math.max(1, sp);
        put(Math.round(tx + dx), Math.round(ty + dy), 16, 4,
          pick(rWhale, clamp(0.50 - v * 0.36 + (1 - u) * 0.12, 0, 1), dx, dy));
      }
    }

    // 2. Long straight iconic spiraled ivory tusk with sliding bright white gleam!
    const tuskLen = 54;
    for (let i = 0; i <= tuskLen; i++) {
      const u = i / tuskLen;
      const sx = 97 + u * tuskLen;
      const sy = cy - 2 - u * 7.8;
      const hh = Math.max(1.0, 4.4 * (1 - u * 0.65));
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / hh;
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        const spiral = Math.sin(i * 0.85 + dy * 0.65) < -0.25;
        const onGleam = Math.abs(u - gleamU) < 0.13;
        const c = onGleam ? WHITE : pick(rTusk, clamp(0.52 - v * 0.32 + nz * 0.22 - (spiral ? 0.30 : 0), 0, 1), sx, sy + dy, 0.5);
        put(Math.round(sx), Math.round(sy + dy), 26 + nz * hh, 10, c);
      }
    }
    // Crisp sparkle orbiting the tusk gleam!
    if (gleamU > 0.08 && gleamU < 0.92) {
      const gx = Math.round(97 + gleamU * tuskLen), gy = Math.round(cy - 2 - gleamU * 7.8 - 6.5);
      put(gx, gy, 40, 12, WHITE);
      put(gx - 1, gy, 40, 12, WHITE); put(gx + 1, gy, 40, 12, WHITE);
      put(gx, gy - 1, 40, 12, WHITE); put(gx, gy + 1, 40, 12, WHITE);
    }

    // 3. Plump rounded pear-like Narwhal body!
    tube([
      [27, cy + fluke * 0.72],
      [49, cy + fluke * 0.15],
      [73, cy - 1],
      [91, cy + 1]
    ], u => {
      if (u < 0.28) return 6.2 + u * 40;
      if (u < 0.75) return 17.5 + Math.sin(((u - 0.28) / 0.47) * Math.PI * 0.85) * 8.4;
      return 23.6 - (u - 0.75) * 32;
    }, 20, 20, (u, nx, ny, nz, x, y) => {
      if (ny > 0.26) return pick(rWhale, clamp(0.84 - (ny - 0.26) * 0.45 + nz * 0.16, 0, 1), x, y);
      let L = clamp(0.56 - ny * 0.42 + nz * 0.24, 0, 1);
      if (ny < -0.58 && nz > 0.45) L += 0.16;
      return pick(rWhale, clamp(L, 0, 1), x, y);
    });

    // Dappled slate-gray narwhal spots along back!
    for (const [sx, sy] of spots) {
      const r = ((sx + sy) & 1) ? 3.8 : 3.0;
      ell(sx, cy + sy, r * 1.15, r * 0.78, 48, 20, (nx, ny, nz, x, y) =>
        pick(rSpot, clamp(0.42 - ny * 0.25 + nz * 0.25, 0, 1), x, y));
    }

    // 4. Rounded side pectoral flipper
    tube([[80, cy + 11], [69, cy + 27], [62, cy + 30]], r => 6.8 - r * 3.1, 44, 30,
      (r, nx, ny, nz, x, y) => pick(rWhale, clamp(0.46 - ny * 0.38 + nz * 0.24 - r * 0.14, 0, 1), x, y));

    // 5. Friendly dark eye & gentle curved smile
    ell(94, cy + 2.5, 3.0, 2.8, 52, 35, () => INK);
    put(93, Math.round(cy + 1.5), 55, 35, WHITE);
    for (let x = 95; x <= 102; x++) put(x, Math.round(cy + 11 - (x - 95) * 0.1), 52, 36, INK);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return narwhal_hi;
},
function(){
const sawfish_hi = (() => {
  // ノコギリエイ 12fps・24コマ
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
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  // Sandy-brown flat sawfish viewed from high oblique angle with huge toothed ivory saw-blade rostrum
  const INK = hex("#1b1318");
  const rSand = ramp(["#3f2f20", "#5d462e", "#826441", "#a88658", "#c9a874", "#e3c998", "#f3e2bc"], 10);
  const rBone = ramp(["#a8a08a", "#d2cbb4", "#eee8d4", "#ffffff"], 5);
  const WHITE = hex("#fffdf2");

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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.78);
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
    const sway = Math.sin(ph) * 6.2;
    const tailW = Math.sin(ph - 1.1) * 6.5;
    const wingWave = Math.sin(ph * 2) * 3.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 82;

    // 1. Asymmetric shark-ray caudal tail fin swinging back-left
    const tx = 20, ty = cy + tailW;
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const fx = tx - u * 6.5 + Math.abs(u - 0.5) * 9;
      const fy = ty - 20 + u * 36;
      const w = 5.4 + Math.sin(u * Math.PI) * 4.8;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const uu = dx / Math.max(1, w);
        put(Math.round(fx + dx), Math.round(fy), 14 + Math.sqrt(Math.max(0, 1 - uu * uu)) * 3, 4,
          pick(rSand, clamp(0.46 - uu * 0.28 + (u < 0.4 ? 0.12 : -0.06), 0, 1), fx + dx, fy));
      }
    }

    // 2. Rippling flat diamond pectoral & pelvic wing fins!
    for (const side of [-1, 1]) {
      for (let x = 60; x <= 97; x++) {
        const u = (x - 60) / 37;
        const spread = Math.sin(Math.pow(u, 0.72) * Math.PI) * 32 + wingWave * (1 - u);
        for (let k = 0; k <= spread; k++) {
          const v = k / Math.max(1, spread);
          const grit = hash2(Math.round(x) >> 1, Math.round(k) >> 1) > 0.85 ? -0.07 : 0;
          const L = clamp(0.46 - side * 0.16 + v * 0.18 + (v > 0.84 ? 0.14 : 0) + grit, 0, 1);
          put(Math.round(x - v * 9), Math.round(cy + side * (9 + k)), 16 + (1 - v) * 4, 10,
            pick(rSand, L, x, cy + side * k));
        }
      }
      // Small pelvic wing fins
      for (let x = 36; x <= 56; x++) {
        const u = (x - 36) / 20;
        const sp = Math.sin(u * Math.PI) * 16;
        for (let k = 0; k <= sp; k++) {
          const v = k / Math.max(1, sp);
          put(Math.round(x - k * 0.3), Math.round(cy + side * (7 + k)), 15 + (1 - v) * 3, 12,
            pick(rSand, clamp(0.42 - side * 0.14 + v * 0.12, 0, 1), x, cy + side * k));
        }
      }
    }

    // 3. Central flattened tapered trunk spine
    tube([
      [22, cy + tailW * 0.85],
      [48, cy + tailW * 0.25],
      [73, cy],
      [97, cy]
    ], u => 5.0 + Math.sin(Math.pow(u, 0.65) * Math.PI * 0.85) * 10.6, 20, 20,
      (u, nx, ny, nz, x, y) => {
        const grit = hash2(x >> 1, y >> 1) > 0.86 ? -0.08 : 0;
        return pick(rSand, clamp(0.50 - ny * 0.42 + nz * 0.26 + grit, 0, 1), x, y);
      });

    // Subtle raised dorsal ridge fins
    for (const dx0 of [43, 62]) {
      tube([[dx0, cy], [dx0 - 6, cy - 2]], r => 2.6 - r * 1.4, 31, 22,
        (r, nx, ny, nz, x, y) => pick(rSand, 0.64 - r * 0.2, x, y));
    }

    // Pair of dorsal eyes on flat head
    for (const side of [-1, 1]) {
      const ex = 90, ey = cy + side * 7.8;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) put(Math.round(ex + dx), Math.round(ey + dy), 35, 25, INK);
      }
      put(ex - 1, Math.round(ey - 1), 36, 25, WHITE);
    }

    // 4. Huge iconic toothed SAW-BLADE rostrum sweeping gently left/right!
    const len = 46;
    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const sx = 97 + u * len;
      const sy = cy + sway * u * 1.05;
      const hw = 5.6 - u * 2.0;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const v = dy / hw;
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        put(Math.round(sx), Math.round(sy + dy), 24 + nz * hw, 30,
          pick(rSand, clamp(0.52 - v * 0.36 + nz * 0.24, 0, 1), sx, sy + dy));
      }
      // Razor ivory saw teeth projecting from both edges!
      if (i >= 6 && i <= len - 3 && i % 6 === 0) {
        for (const side of [-1, 1]) {
          tube([[sx, sy + side * hw], [sx + 0.5, sy + side * (hw + 7.2)]],
            r => 1.7 * (1 - r * 0.8) + 0.3, 25, 32,
            (r, nx, ny, nz, x, y) => pick(rBone, clamp(0.45 + r * 0.45, 0, 1), x, y, 0.4));
        }
      }
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sawfish_hi;
},
function(){
const cheetah_hi = (() => {
  // チーター 12fps・20コマ
  const S = 164, N = 20, TAU = Math.PI * 2;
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

  // Golden-ochre sprinting cheetah, crisp solid black spots, iconic black tear streak, white tail tip
  const INK = hex("#1b131a");
  const rFur = ramp(["#5a3a14", "#8a5c22", "#b88232", "#dc9f42", "#f0be5e", "#fad888", "#ffebb8"], 10);
  const rFurD = ramp(["#3f280e", "#634118", "#885b22", "#ae7830"], 6);
  const rBelly = ramp(["#b49e7c", "#d6c4a0", "#efe2c6", "#fcf5e6"], 6);
  const rSpot = hex("#1d161b");
  const rEye = ramp(["#8a4e0c", "#d68c1a", "#f8c842"], 4);
  const WHITE = hex("#fffdf2");

  const spotRel = [
    [60, -1], [68, -4], [70, 5], [78, -6], [80, 3], [88, -5],
    [91, 4], [98, -2], [104, -5], [75, 0], [64, 6], [84, -1], [95, -6]
  ];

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
    const stride = Math.sin(ph);
    const arch = -stride * 7.2;
    const lift = Math.abs(stride) * -5.0;
    const by = 79 + lift;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far legs (darker, behind body)
    tube([[62, by + 5], [51 - stride * 15, by + 20], [36 - stride * 20, by + 33 + stride * 4.5]],
      u => 5.6 - u * 2.4, 8, 2, (u, nx, ny, nz, x, y) => pick(rFurD, clamp(0.45 - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    tube([[97, by + 5], [108 + stride * 15, by + 18], [121 + stride * 18, by + 33 + stride * 4.5]],
      u => 5.2 - u * 2.2, 8, 3, (u, nx, ny, nz, x, y) => pick(rFurD, clamp(0.45 - ny * 0.3 + nz * 0.2, 0, 1), x, y));

    // 2. Long balancing banded tail with white tip!
    const tw = Math.sin(ph - 0.8) * 8.0;
    tube([[56, by], [36, by - 2 + tw * 0.4], [14, by - 7 + tw]],
      u => 4.6 - u * 1.1, 18, 10,
      (u, nx, ny, nz, x, y) => {
        if (u > 0.84) return pick(rBelly, clamp(0.75 + nz * 0.2, 0, 1), x, y);
        if (u > 0.50 && ((Math.floor(u * 14) & 1) === 0)) return rSpot;
        return pick(rFur, clamp(0.50 - ny * 0.4 + nz * 0.25, 0, 1), x, y);
      });

    // 3. Sleek flexible spine & deep-chested tucked-waist runner torso
    tube([
      [56, by + 2],
      [78, by + arch * 0.65],
      [98, by + 1],
      [111, by - 5.5]
    ], u => {
      if (u < 0.35) return 10.6 + u * 4.5;
      if (u < 0.72) return 9.6 + (u - 0.35) * 9.6;
      return 12.2 - (u - 0.72) * 18;
    }, 20, 20, (u, nx, ny, nz, x, y) => {
      if (ny > 0.42 && u > 0.14 && u < 0.86) return pick(rBelly, clamp(0.80 - (ny - 0.42) * 0.6 + nz * 0.15, 0, 1), x, y);
      return pick(rFur, clamp(0.52 - ny * 0.48 + nz * 0.26, 0, 1), x, y);
    });

    // Solid classic cheetah spots across flanks & back
    for (const [sx, sy] of spotRel) {
      const yA = by + sy + (sx > 66 && sx < 94 ? arch * 0.45 : 0);
      ell(sx, yA, 2.3, 1.9, 36, 20, () => rSpot);
    }

    // 4. Foreground powerful bounding hind leg & slender reaching foreleg
    tube([[64, by + 5], [55 - stride * 17, by + 20], [42 - stride * 22, by + 35 + stride * 4.5]],
      u => 6.8 - u * 3.1, 32, 30, (u, nx, ny, nz, x, y) => {
        if (Math.abs(u - 0.25) < 0.08 || Math.abs(u - 0.55) < 0.07) return rSpot;
        return pick(rFur, clamp(0.52 - ny * 0.38 + nz * 0.26, 0, 1), x, y);
      });
    tube([[100, by + 2], [111 + stride * 17, by + 16], [123 + stride * 22, by + 33 + stride * 4.5]],
      u => 6.0 - u * 2.7, 32, 32, (u, nx, ny, nz, x, y) => {
        if (Math.abs(u - 0.3) < 0.08 || Math.abs(u - 0.6) < 0.07) return rSpot;
        return pick(rFur, clamp(0.54 - ny * 0.38 + nz * 0.26, 0, 1), x, y);
      });

    // 5. Sleek aerodynamic cheetah head + rounded ear + iconic BLACK TEAR STREAK!
    const hx = 119, hy = by - 12;
    ell(hx - 5.5, hy - 8, 4.0, 4.0, 34, 38, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.5 ? rFurD[1] : pick(rFur, clamp(0.50 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    ell(hx, hy, 10.6, 8.4, 36, 40, (nx, ny, nz, x, y) =>
      ny > 0.34 ? pick(rBelly, clamp(0.75 + nz * 0.2, 0, 1), x, y) : pick(rFur, clamp(0.54 - ny * 0.44 + nz * 0.26, 0, 1), x, y));
    ell(hx + 8.5, hy + 3, 5.8, 4.5, 37, 40, (nx, ny, nz, x, y) =>
      ny < -0.2 ? pick(rFur, clamp(0.52 + nz * 0.2, 0, 1), x, y) : pick(rBelly, clamp(0.78 + nz * 0.16, 0, 1), x, y));
    // Black nose tip & iconic black tear streak down to mouth!
    ell(hx + 13, hy + 1, 1.9, 1.5, 45, 42, () => INK);
    tube([[hx + 4, hy - 1], [hx + 7, hy + 3.5], [hx + 9.5, hy + 6]], () => 0.95, 46, 43, () => rSpot);
    // Fierce amber eye + catchlight
    ell(hx + 4, hy - 2.2, 2.4, 2.0, 46, 44, () => INK);
    put(Math.round(hx + 4), Math.round(hy - 2.2), 48, 44, rEye[2]);
    put(Math.round(hx + 3), Math.round(hy - 3), 49, 44, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheetah_hi;
},
function(){
const snow_leopard_hi = (() => {
  // ユキヒョウ 12fps・24コマ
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

  // Thick fluffy silver-gray snow leopard, dark charcoal rosettes, HUGE plush tail, icy blue-green eyes
  const INK = hex("#1b1926");
  const rFur = ramp(["#3f4452", "#5f6576", "#838a9c", "#a5acb8", "#c5cbd8", "#e2e6ef", "#f8faff"], 10);
  const rRos = hex("#3a3d4c");
  const rEye = ramp(["#3f7c8c", "#70b4c4", "#a8e0ec"], 4);
  const rPink = ramp(["#965e68", "#cc8890", "#eab0b6"], 4);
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

  function rosette(cx, cy, rx, zBase, part) {
    ell(cx, cy, rx, rx * 0.85, zBase, part, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      return d > 0.45 && d < 0.92 ? rRos : 0;
    });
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
    const wag = Math.sin(ph) * 9.5;
    const twitch = (t === 15 || t === 16) ? -3.4 : 0;
    const br = Math.sin(ph) * 1.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Astonishingly thick plush fluffy tail sweeping upward on left!
    const tailPts = [
      [70, 122],
      [49, 120],
      [33 + wag * 0.4, 101],
      [31 + wag, 73],
      [40 + wag * 1.3, 50]
    ];
    tube(tailPts, u => 9.8 + Math.sin(u * Math.PI * 0.78) * 4.4, 16, 10,
      (u, nx, ny, nz, x, y) => {
        if (u > 0.90) return rRos;
        return pick(rFur, clamp(0.52 - nx * 0.30 - ny * 0.25 + nz * 0.26, 0, 1), x, y);
      });
    rosette(33 + wag * 0.6, 92, 4.4, 34, 10);
    rosette(33 + wag * 1.0, 69, 4.6, 34, 10);
    rosette(39 + wag * 1.25, 55, 3.6, 34, 10);

    // 2. Seated plush haunches & fluffy chest column
    ell(80, 108, 27, 26, 20, 20, (nx, ny, nz, x, y) => {
      if (nx > 0.3 && ny > -0.3) return pick(rFur, clamp(0.76 - ny * 0.16 + nz * 0.16, 0, 1), x, y);
      return pick(rFur, clamp(0.50 - nx * 0.22 - ny * 0.42 + nz * 0.26, 0, 1), x, y);
    });
    tube([[84, 108], [98, 87 + br], [105, 68 + br]], u => 21.5 - u * 5.2, 22, 20,
      (u, nx, ny, nz, x, y) => {
        if (nx > 0.22) return pick(rFur, clamp(0.80 - nx * 0.14 + nz * 0.16, 0, 1), x, y);
        return pick(rFur, clamp(0.50 - nx * 0.28 + nz * 0.26, 0, 1), x, y);
      });
    rosette(68, 103, 5.2, 49, 20);
    rosette(77, 92, 4.6, 49, 20);
    rosette(70, 118, 4.4, 49, 20);
    rosette(89, 85, 4.2, 49, 20);

    // 3. Big fluffy grounded paws & thick foreground foreleg
    ell(105, 131, 11.4, 6.0, 32, 30, (nx, ny, nz, x, y) => pick(rFur, clamp(0.68 - ny * 0.42 + nz * 0.2, 0, 1), x, y));
    ell(87, 131, 10.2, 5.6, 26, 28, (nx, ny, nz, x, y) => pick(rFur, clamp(0.56 - ny * 0.36 + nz * 0.2, 0, 1), x, y));
    tube([[101, 91], [103, 126]], u => 8.2 - u * 1.0, 30, 30,
      (u, nx, ny, nz, x, y) => pick(rFur, clamp(0.56 - nx * 0.2 + nz * 0.26, 0, 1), x, y));

    // 4. Broad plush Snow Leopard head, twitching ears & icy blue-green eye!
    const hx = 110, hy = 57 + br;
    ell(hx - 10, hy - 18 + twitch * 0.6, 6.6, 6.6, 24, 38, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.45 ? rPink[1] : pick(rFur, 0.44 - ny * 0.2, x, y));
    ell(hx, hy, 19.2, 16.8, 30, 40, (nx, ny, nz, x, y) =>
      ny > 0.22 && nx > -0.15 ? pick(rFur, clamp(0.82 - ny * 0.2 + nz * 0.14, 0, 1), x, y)
        : pick(rFur, clamp(0.52 - nx * 0.2 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    ell(hx + 6, hy - 17 + twitch, 7.0, 6.5, 34, 42, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.45 ? rPink[2] : pick(rFur, clamp(0.56 - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    // Forehead charcoal spots
    ell(hx - 5, hy - 9, 2.2, 2.0, 50, 40, () => rRos);
    ell(hx + 2, hy - 11, 2.2, 2.0, 50, 40, () => rRos);
    ell(hx + 9, hy - 7, 2.0, 1.8, 50, 40, () => rRos);
    // Broad fluffy white muzzle + pink nose + smile
    ell(hx + 14, hy + 6, 8.2, 6.5, 44, 40, (nx, ny, nz, x, y) => pick(rFur, clamp(0.84 + nz * 0.14, 0, 1), x, y));
    ell(hx + 18.5, hy + 3.5, 2.5, 2.0, 52, 43, () => rPink[1]);
    put(Math.round(hx + 18), Math.round(hy + 7), 52, 43, INK);
    put(Math.round(hx + 16), Math.round(hy + 8), 52, 43, INK);
    // Piercing icy blue-green eye
    ell(hx + 8.5, hy - 2.2, 3.6, 3.0, 52, 44, () => INK);
    ell(hx + 8.5, hy - 2.2, 2.6, 2.2, 53, 45, (nx, ny, nz, x, y) => pick(rEye, 0.68 - ny * 0.2, x, y, 0.3));
    put(Math.round(hx + 9), Math.round(hy - 2.2), 54, 45, INK);
    put(Math.round(hx + 7.2), Math.round(hy - 3.2), 55, 45, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snow_leopard_hi;
},
function(){
const quokka_hi = (() => {
  // クオッカ 12fps・24コマ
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

  // Warm gray-brown smiling quokka, soft cream belly, round ears, rosy cheeks, button nose
  const INK = hex("#22161a");
  const rFur = ramp(["#3f2f25", "#5f4738", "#83634e", "#a88368", "#cba686", "#e4c5a8", "#f3dcc4"], 10);
  const rCream = ramp(["#a89278", "#cbb69a", "#e4d2b8", "#f6ebd6", "#fffaf0"], 7);
  const rRose = ramp(["#a65b62", "#d4848a", "#eba6aa"], 4);
  const rNose = ramp(["#1c1415", "#382828", "#624a48"], 4);
  const WHITE = hex("#fffaf2");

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
    const hop = Math.sin(ph * 2) * 2.8;
    const pawBob = Math.sin(ph) * 5.0;
    const cheek = Math.sin(ph * 2) * 1.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 84, cy = 91 + hop;

    // 1. Short thick tapered tail peeking back-left
    tube([[59, cy + 28], [41, cy + 33], [31, cy + 34]], u => 8.0 - u * 4.5, 14, 5,
      (u, nx, ny, nz, x, y) => pick(rFur, clamp(0.38 - ny * 0.35 + nz * 0.22, 0, 1), x, y));

    // 2. Sturdy grounded kangaroo-like feet
    ell(cx - 15, 137, 13.0, 6.2, 18, 8, (nx, ny, nz, x, y) => pick(rFur, clamp(0.42 - ny * 0.36 + nz * 0.2, 0, 1), x, y));
    ell(cx + 19, 137, 13.6, 6.2, 19, 9, (nx, ny, nz, x, y) => pick(rFur, clamp(0.48 - ny * 0.38 + nz * 0.2, 0, 1), x, y));

    // 3. Chubby upright pear body with soft cream belly
    ell(cx, cy + 12, 32.5, 31.0, 20, 20, (nx, ny, nz, x, y) => {
      if (nx > -0.35 && nx < 0.65 && ny > -0.25) {
        return pick(rCream, clamp(0.76 - ny * 0.22 + nz * 0.16, 0, 1), x, y);
      }
      return pick(rFur, clamp(0.50 - nx * 0.22 - ny * 0.42 + nz * 0.26, 0, 1), x, y);
    });

    // 4. Tiny cute rounded forepaws bouncing on chest!
    for (const [ox, dir] of [[-12, 1], [15, -1]]) {
      const py = cy + 6 + pawBob * dir;
      ell(cx + ox, py, 7.8, 9.6, 48, 25 + dir, (nx, ny, nz, x, y) =>
        pick(rFur, clamp(0.50 - ny * 0.38 + nz * 0.26, 0, 1), x, y));
      put(Math.round(cx + ox - 2.5), Math.round(py + 7), 58, 25 + dir, rCream[3]);
      put(Math.round(cx + ox + 2.5), Math.round(py + 7), 58, 25 + dir, rCream[3]);
    }

    // 5. Big adorable round plush head + teddy ears!
    const hx = cx + 4, hy = 52 + hop;
    ell(hx - 19, hy - 19, 10.2, 9.6, 28, 30, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.52 ? pick(rRose, 0.55 - ny * 0.2, x, y, 0.4) : pick(rFur, 0.44 - ny * 0.25, x, y));
    ell(hx + 17, hy - 19, 10.2, 9.6, 28, 31, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.52 ? pick(rRose, 0.65 - ny * 0.2, x, y, 0.4) : pick(rFur, 0.50 - ny * 0.25, x, y));

    ell(hx, hy, 27.0 + cheek * 0.6, 23.2, 32, 35, (nx, ny, nz, x, y) => {
      if (ny > 0.20 && Math.abs(nx - 0.1) < 0.72) return pick(rCream, clamp(0.80 - ny * 0.2 + nz * 0.16, 0, 1), x, y);
      return pick(rFur, clamp(0.52 - nx * 0.2 - ny * 0.44 + nz * 0.26, 0, 1), x, y);
    });
    // Fluffy happy bouncing side cheeks (same partId so seamless!)
    ell(hx - 18, hy + 6 + cheek, 10.2, 9.2, 33, 35, (nx, ny, nz, x, y) =>
      pick(rFur, clamp(0.52 - ny * 0.32 + nz * 0.24, 0, 1), x, y));
    ell(hx + 20, hy + 6 + cheek, 10.2, 9.2, 33, 35, (nx, ny, nz, x, y) =>
      pick(rFur, clamp(0.54 - ny * 0.32 + nz * 0.24, 0, 1), x, y));

    // Rosy cheek blush!
    ell(hx - 9, hy + 6, 4.2, 2.4, 58, 36, () => rRose[1]);
    ell(hx + 18, hy + 6, 4.2, 2.4, 58, 36, () => rRose[1]);

    // Glossy dark round button NOSE!
    ell(hx + 6, hy + 3, 5.5, 4.2, 60, 40, (nx, ny, nz, x, y) =>
      pick(rNose, clamp(0.32 - nx * 0.3 - ny * 0.3 + nz * 0.35, 0, 1), x, y, 0.3));
    put(Math.round(hx + 4), Math.round(hy + 1.5), 65, 40, rCream[4]);

    // Signature happy smiling quokka mouth!
    for (let dx = -8; dx <= 20; dx++) {
      const u = (dx - 6) / 14;
      const my = Math.round(hy + 13 - u * u * 3.8);
      put(Math.round(hx + dx), my, 60, 41, INK);
    }
    ell(hx + 6, hy + 14.5, 3.6, 1.5, 59, 41, () => rRose[1]);

    // Sparkling friendly dark eyes!
    for (const ex of [hx - 8.5, hx + 16]) {
      const ey = hy - 3.5;
      ell(ex, ey, 3.8, 3.8, 61, 45, () => INK);
      put(Math.round(ex - 1.2), Math.round(ey - 1.2), 65, 45, WHITE);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quokka_hi;
},
function(){
const caracal_hi = (() => {
  // カラカル 12fps・24コマ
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

  // Sleek crouched reddish-tawny caracal with HUGE black-backed triangular ears & long black tassel plumes
  const INK = hex("#1b1218");
  const rTawny = ramp(["#4f2516", "#7a3b20", "#a6552c", "#cc723c", "#e89456", "#f8be82", "#ffe0b6"], 10);
  const rTawnyD = ramp(["#3a1b10", "#592a17", "#7d3d20"], 5);
  const rCream = ramp(["#bca284", "#decaac", "#f4e5cc", "#fff8ea"], 6);
  const rEye = ramp(["#8c580e", "#d49824", "#f8ca4a"], 4);
  const WHITE = hex("#fffdf2");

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

  function drawEar(bx, by, tilt, zBase, part, darkBack) {
    for (let dy = 0; dy <= 25; dy++) {
      const u = dy / 25;
      const w = (1 - u) * 8.8;
      const xs = u * tilt;
      for (let dx = -w; dx <= w; dx++) {
        const px = Math.round(bx + dx + xs), py = Math.round(by - dy);
        let c;
        if (darkBack || dx < -w * 0.15) c = INK;
        else if (dx > 1.2 && dy < 16) c = rCream[3];
        else c = pick(rTawny, clamp(0.46 - u * 0.18, 0, 1), px, py);
        put(px, py, zBase + (1 - Math.abs(dx / (w || 1))) * 3, part, c);
      }
    }
    // Iconic LONG BLACK TASSEL PLUME curving off ear tip!
    const tx = bx + tilt, ty = by - 25;
    tube([[tx, ty], [tx + tilt * 0.45 - 2, ty - 9], [tx + tilt * 0.85 - 3, ty - 14]],
      u => 2.2 - u * 1.1, zBase + 2, part, () => INK);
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
    const tailTip = Math.sin(ph) * 8.5;
    const earSw = Math.sin(ph * 2) * 3.2;
    const br = Math.sin(ph) * 1.4;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far crouched foreleg
    tube([[94, 108], [105, 119], [122, 121]], u => 6.0 - u * 1.0, 10, 2,
      (u, nx, ny, nz, x, y) => pick(rTawnyD, clamp(0.45 - ny * 0.2 + nz * 0.2, 0, 1), x, y));

    // 2. Long slender twitching tail with dark tip
    tube([[47, 101], [29, 108 + tailTip * 0.3], [16, 101 + tailTip]],
      u => 5.4 - u * 1.1, 18, 8,
      (u, nx, ny, nz, x, y) => u > 0.78 ? INK : pick(rTawny, clamp(0.50 - ny * 0.4 + nz * 0.25, 0, 1), x, y));

    // 3. Sleek LOW crouched stalking feline body
    tube([[48, 99 + br], [76, 101 + br], [101, 96 + br], [112, 82 + br]],
      u => {
        if (u < 0.35) return 14.0 + u * 4.5;
        if (u < 0.75) return 15.6;
        return 14.0 - (u - 0.75) * 9.0;
      }, 20, 20,
      (u, nx, ny, nz, x, y) => ny > 0.46
        ? pick(rCream, clamp(0.75 + nz * 0.18, 0, 1), x, y)
        : pick(rTawny, clamp(0.52 - ny * 0.48 + nz * 0.26, 0, 1), x, y));

    // 4. Coiled muscular haunch & stretched crouched hind paw
    ell(55, 108, 17.5, 14.2, 24, 24, (nx, ny, nz, x, y) =>
      pick(rTawny, clamp(0.52 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    tube([[58, 117], [79, 121]], u => 6.0, 25, 24,
      (u, nx, ny, nz, x, y) => pick(rTawny, clamp(0.46 - ny * 0.36 + nz * 0.24, 0, 1), x, y));

    // 5. Outstretched foreground crouched foreleg & paw
    tube([[94, 103], [103, 119], [126, 121]], u => 6.8 - u * 1.1, 32, 30,
      (u, nx, ny, nz, x, y) => pick(rTawny, clamp(0.52 - ny * 0.38 + nz * 0.26, 0, 1), x, y));
    ell(129, 121, 7.0, 4.2, 32, 30, (nx, ny, nz, x, y) => pick(rTawny, clamp(0.52 - ny * 0.3 + nz * 0.2, 0, 1), x, y));

    // 6. Poised angular Caracal head + huge tufted black ears!
    const hx = 119, hy = 78 + br;
    drawEar(hx - 4, hy - 11, -5.8 + earSw * 0.6, 26, 36, true);
    ell(hx, hy, 15.6, 12.6, 34, 40, (nx, ny, nz, x, y) =>
      ny > 0.35 ? pick(rCream, clamp(0.80 + nz * 0.16, 0, 1), x, y)
        : pick(rTawny, clamp(0.54 - ny * 0.44 + nz * 0.26, 0, 1), x, y));
    drawEar(hx + 3, hy - 11, 2.4 + earSw, 39, 42, false);

    // Cream facial mask, dark nose & crisp black mouth markings
    ell(hx + 11.5, hy + 3.5, 7.5, 5.2, 46, 40, (nx, ny, nz, x, y) => pick(rCream, clamp(0.82 + nz * 0.14, 0, 1), x, y));
    ell(hx + 16, hy + 1.5, 2.0, 1.5, 52, 44, () => INK);
    put(Math.round(hx + 14), Math.round(hy + 6), 52, 44, INK);
    // White brow liner + piercing golden cat eye
    for (let dx = 3; dx <= 9; dx++) put(Math.round(hx + dx), Math.round(hy - 4.2), 52, 45, rCream[3]);
    ell(hx + 6.5, hy - 1.5, 3.0, 2.5, 52, 45, () => INK);
    ell(hx + 6.5, hy - 1.5, 2.0, 1.7, 53, 46, (nx, ny, nz, x, y) => pick(rEye, 0.72 - ny * 0.2, x, y, 0.3));
    put(Math.round(hx + 7), Math.round(hy - 1.5), 54, 46, INK);
    put(Math.round(hx + 5.5), Math.round(hy - 2.2), 55, 46, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caracal_hi;
}
]);
