window.pixelBatch("3811-hi",[
function(){
const ichthyosaurus_hi = (() => {
  // イクチオサウルス 12fps・24コマ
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

  // Silver-blue streamlined marine reptile, big expressive warm-ringed eye
  const INK = hex("#12182b");
  const rBack = ramp(["#1f3454", "#32527a", "#4a74a4", "#6b99c4", "#92bce0", "#bddcf2", "#e2f3ff"], 10);
  const rBackD = ramp(["#182840", "#253e60", "#355880", "#4b74a0"], 6);
  const rBelly = ramp(["#96aec6", "#b8cce0", "#d6e4f2", "#eef6fc", "#ffffff"], 7);
  const rGold = ramp(["#9a6a1a", "#d49a2a", "#f6cb52", "#ffea98"], 5);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 6.5;
    const wag = Math.sin(ph - 0.8) * 9.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 83 + bob;

    // 1. Far pectoral flipper peeking below belly
    tube([[94, cy + 12], [85, cy + 31], [77, cy + 38]], r => 6.0 - r * 3.4, 8, 2,
      (r, nx, ny, nz, x, y) => pick(rBackD, clamp(0.42 - ny * 0.25 + nz * 0.25, 0, 1), x, y));

    // 2. Tall sleek curved dorsal fin
    for (let dy = 0; dy <= 25; dy++) {
      const v = dy / 25;
      const w = Math.max(2, Math.round(Math.pow(v, 0.82) * 16));
      const x0 = 72 - Math.round(Math.pow(1 - v, 1.25) * 10);
      for (let dx = 0; dx < w; dx++) {
        const u = dx / Math.max(1, w);
        const L = clamp(0.68 - u * 0.44 + (1 - v) * 0.16, 0, 1);
        put(x0 + dx, Math.round(cy - 37 + dy), 16 + Math.sin(u * Math.PI) * 3, 5, pick(rBack, L, x0 + dx, cy - 37 + dy));
      }
    }

    // 3. Crescent vertical tail fluke fin wagging briskly
    const tx = 25, ty = cy + wag * 0.85;
    for (let dy = -29; dy <= 29; dy++) {
      const v = Math.abs(dy) / 29;
      const w = Math.max(2, 9.2 * (1 - v * 0.72));
      const shiftX = -Math.pow(v, 1.35) * 11 + Math.abs(wag) * 0.22 * v;
      for (let dx = 0; dx <= Math.ceil(w); dx++) {
        const u = dx / Math.max(1, w);
        const L = clamp(0.50 - (dy / 29) * 0.22 + u * 0.25 - (u < 0.25 ? 0.20 : 0), 0, 1);
        put(Math.round(tx + shiftX + dx), Math.round(ty + dy), 17 + Math.sin(u * Math.PI) * 3, 8, pick(rBack, L, tx + dx, ty + dy));
      }
    }

    // 4. Sleek dolphin-like streamlined torso
    tube([
      [29, cy + wag * 0.7],
      [51, cy + wag * 0.24],
      [79, cy - 1.5],
      [106, cy - 0.5],
      [123, cy + 2.5]
    ], u => {
      if (u < 0.22) return 5.2 + u * 34;
      if (u < 0.65) return 12.6 + Math.sin(((u - 0.22) / 0.43) * Math.PI * 0.85) * 10.6;
      return 19.6 - (u - 0.65) * 27;
    }, 20, 20, (u, nx, ny, nz, x, y) => {
      if (ny > 0.22) {
        const blend = (ny - 0.22) / 0.18;
        if (blend < 1 && BY[(y & 3) * 4 + (x & 3)] / 16 > blend) {
          return pick(rBack, clamp(0.45 - ny * 0.28 + nz * 0.24, 0, 1), x, y);
        }
        return pick(rBelly, clamp(0.92 - (ny - 0.22) * 0.88 + nz * 0.12, 0, 1), x, y);
      }
      let L = clamp(0.50 - ny * 0.54 + nz * 0.28, 0, 1);
      if (ny < -0.58 && nz > 0.46) L += 0.20; // wet specular highlight
      return pick(rBack, clamp(L, 0, 1), x, y);
    });

    // 5. Long slender pointed beak snout
    tube([[120, cy + 2.5], [148, cy + 7.0]], u => 7.6 - u * 4.8, 22, 20,
      (u, nx, ny, nz, x, y) => {
        if (ny > 0.26) return pick(rBelly, clamp(0.84 - ny * 0.45 + nz * 0.16, 0, 1), x, y);
        return pick(rBack, clamp(0.52 - ny * 0.52 + nz * 0.28, 0, 1), x, y);
      });
    // Smile crease & nostril
    for (let x = 123; x <= 148; x++) {
      put(x, Math.round(cy + 6.8 + (x - 123) * 0.08), 32, 21, INK);
    }
    put(141, Math.round(cy + 4), 32, 21, INK);

    // 6. Big iconic glossy marine-reptile eye with warm golden sclerotic ring!
    const ex = 111, ey = cy - 3.5;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.8) {
        if (d > 4.4) put(Math.round(ex + dx), Math.round(ey + dy), 36, 25, pick(rGold, clamp(0.65 - dy * 0.08 - dx * 0.05, 0, 1), dx, dy, 0.4));
        else put(Math.round(ex + dx), Math.round(ey + dy), 37, 25, INK);
      }
    }
    put(Math.round(ex - 2), Math.round(ey - 2), 38, 25, WHITE);
    put(Math.round(ex - 1), Math.round(ey - 2), 38, 25, WHITE);
    put(Math.round(ex - 2), Math.round(ey - 1), 38, 25, WHITE);

    // 7. Foreground sweeping hydrofoil pectoral flipper & small pelvic fin
    tube([[90, cy + 10], [75, cy + 31], [65, cy + 41]], r => 7.6 - r * 4.6, 36, 30,
      (r, nx, ny, nz, x, y) => {
        const ray = Math.sin(nx * 5) * 0.05;
        return pick(rBack, clamp(0.50 - ny * 0.35 + nz * 0.28 + ray - r * 0.14, 0, 1), x, y);
      });
    tube([[56, cy + 12], [48, cy + 25]], r => 4.8 - r * 2.8, 34, 32,
      (r, nx, ny, nz, x, y) => pick(rBack, clamp(0.45 - ny * 0.3 + nz * 0.25, 0, 1), x, y));

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ichthyosaurus_hi;
},
function(){
const dunkleosteus_hi = (() => {
  // ダンクルオステウス 12fps・24コマ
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

  // Heavy dark-brown armored placoderm plates, sharp bony shear blades, slate rear tail
  const INK = hex("#181119");
  const rArmor = ramp(["#221614", "#36221c", "#523528", "#744c36", "#9a6a4a", "#bf8c64", "#dfb286", "#f4d4ae"], 10);
  const rSlate = ramp(["#262e38", "#3a4452", "#556172", "#748296", "#99a8bc", "#c4d0de"], 8);
  const rBone = ramp(["#8f856e", "#bdb294", "#dfd5b8", "#f3ecda", "#ffffff"], 7);
  const rMouth = ramp(["#42121a", "#6e1f2b", "#9b2e3c", "#c64852"], 5);
  const rEye = ramp(["#803e08", "#c87414", "#f4b430", "#ffe880"], 5);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.56, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bite = Math.max(0, Math.sin(ph)) * 12.6;
    const tailW = Math.sin(ph - 0.8) * 7.2;
    const bob = Math.sin(ph) * 2.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 82 + bob;

    // 1. Asymmetric shark-like caudal fin
    const tx = 24, ty = cy + tailW;
    for (let dy = -26; dy <= 17; dy++) {
      const v = dy < 0 ? -dy / 26 : dy / 17;
      const w = Math.max(2, 10.2 * (1 - v * 0.72));
      const sx = -Math.pow(v, 1.3) * 10;
      for (let dx = 0; dx <= Math.ceil(w); dx++) {
        const u = dx / Math.max(1, w);
        put(Math.round(tx + sx + dx), Math.round(ty + dy), 16 + Math.sin(u * Math.PI) * 2, 5,
          pick(rSlate, clamp(0.45 - (dy / 26) * 0.25 + u * 0.25 - (u < 0.2 ? 0.18 : 0), 0, 1), tx + dx, ty + dy));
      }
    }

    // 2. Small dorsal fin on rear unarmored body
    for (let dy = 0; dy <= 15; dy++) {
      const v = dy / 15;
      const w = Math.max(2, Math.round(v * 14));
      const x0 = 56 - Math.round((1 - v) * 8);
      for (let dx = 0; dx < w; dx++) {
        put(x0 + dx, Math.round(cy - 29 + dy), 17, 6,
          pick(rSlate, clamp(0.62 - (dx / Math.max(1, w)) * 0.42, 0, 1), x0 + dx, cy - 29 + dy));
      }
    }

    // 3. Unarmored slate-gray rear torso tapering to tail
    tube([[26, cy + tailW * 0.85], [51, cy + tailW * 0.3], [82, cy]],
      u => 5.4 + u * 17.4, 20, 10,
      (u, nx, ny, nz, x, y) => {
        const L = clamp(0.48 - ny * 0.48 + nz * 0.26, 0, 1);
        return pick(rSlate, L, x, y);
      });

    // 4. Heavy armored pectoral fin under chest
    tube([[89, cy + 19], [77, cy + 38], [67, cy + 44]], r => 7.6 - r * 3.8, 32, 15,
      (r, nx, ny, nz, x, y) => pick(rArmor, clamp(0.42 - ny * 0.36 + nz * 0.24 - r * 0.15, 0, 1), x, y));

    // 5. Gaping dark crimson mouth cavity when jaw swings open!
    if (bite > 1.2) {
      for (let y = Math.round(cy + 2); y <= Math.round(cy + 10 + bite); y++) {
        for (let x = 104; x <= 138; x++) {
          const u = (x - 104) / 34;
          const v = (y - (cy + 2)) / (8 + bite);
          if (v > u * 1.15 + 0.35) continue;
          put(x, y, 22, 20, pick(rMouth, clamp(0.25 + (1 - Math.abs(v - 0.5)) * 0.35 - u * 0.1, 0, 1), x, y));
        }
      }
    }

    // 6. Heavy lower armored jaw swinging open & shut with razor bony shear fang!
    const jy1 = cy + 12 + bite * 1.15;
    tube([[99, cy + 14], [123, cy + 15.5 + bite * 0.55], [142, jy1]],
      r => 10.2 - r * 2.8, 28, 25,
      (r, nx, ny, nz, x, y) => {
        if (ny < -0.52 && r > 0.3) return pick(rBone, clamp(0.65 + r * 0.25 - ny * 0.2, 0, 1), x, y);
        const pit = hash2(x >> 1, y >> 1) > 0.86 ? -0.1 : 0;
        return pick(rArmor, clamp(0.40 - ny * 0.44 + nz * 0.25 + pit, 0, 1), x, y);
      });
    // Jagged razor lower fang peak
    tube([[135, jy1 - 8], [138, jy1 - 14], [141, jy1 - 7]], r => 2.2, 29, 26,
      (r, nx, ny, nz, x, y) => pick(rBone, clamp(0.75 + nz * 0.2, 0, 1), x, y, 0.4));

    // 7. Massive interlocking armored cranial & thoracic shield plates!
    for (let x = 74; x <= 146; x++) {
      const u = (x - 74) / 72;
      const topH = u < 0.72 ? 29.5 : 29.5 - (u - 0.72) * 63;
      const botH = u < 0.42 ? 22.8 : 8.4 - (u - 0.42) * 4.5;
      for (let dy = -Math.ceil(topH); dy <= Math.ceil(botH); dy++) {
        const y = Math.round(cy + dy);
        const v = (dy + topH) / (topH + botH);
        const dome = Math.sin(v * Math.PI);
        const pit = hash2(x >> 1, y >> 1) > 0.85 ? -0.09 : 0;
        // Distinct interlocking bony plate suture grooves
        const seam1 = Math.abs(x - 98 - Math.sin(v * 2.5) * 4) < 1.2;
        const seam2 = Math.abs(x - 116) < 1.1 && dy < -1;
        const seam3 = Math.abs(dy + 8 - (x - 98) * 0.08) < 1.0 && x > 98 && x < 130;
        const isSeam = seam1 || seam2 || seam3;
        let L = isSeam ? 0.08 : (0.36 + dome * 0.26 - (v - 0.3) * 0.56 + pit);
        if (!isSeam && dy < -topH + 4.5) L += 0.22; // shiny beveled crest edge
        if (Math.abs(x - 75) < 2) L = v < 0.5 ? 0.72 : 0.14;
        const z = 34 + dome * 14 - (isSeam ? 3.5 : 0);
        put(x, y, z, 30, pick(rArmor, clamp(L, 0, 1), x, y));
      }
    }
    // Beveled bony plates' overhang razor upper shear fangs!
    for (let x = 122; x <= 145; x++) {
      const fang = x >= 140 && x <= 143 ? 9.5 - Math.abs(x - 141.5) * 1.5 : (Math.abs(x - 131) < 2 ? 5.5 : 2.5);
      for (let k = 0; k <= fang; k++) {
        const u = k / Math.max(1, fang);
        put(x, Math.round(cy + 3.5 + k), 39 + u * 2, 32,
          pick(rBone, clamp(0.55 + u * 0.40, 0, 1), x, cy + 3 + k, 0.4));
      }
    }
    // Armored eye socket + fierce amber eye
    const ex = 124, ey = cy - 9.5;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.8) put(Math.round(ex + dx), Math.round(ey + dy), 49, 35, d > 3.2 ? INK : pick(rEye, 0.72 - dy * 0.12, dx, dy, 0.4));
    }
    put(Math.round(ex + 1), Math.round(ey), 51, 35, INK);
    put(Math.round(ex - 1), Math.round(ey - 1), 52, 35, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dunkleosteus_hi;
},
function(){
const oarfish_hi = (() => {
  // リュウグウノツカイ 12fps・24コマ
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

  // Glossy metallic silver ribbon body + blazing crimson dorsal fin crest & royal crown plumes
  const INK = hex("#181626");
  const rSilver = ramp(["#3f4e6c", "#627596", "#8ea1be", "#b8c7dc", "#dae5f2", "#f2f7fc", "#ffffff"], 10);
  const rBar = ramp(["#32425e", "#4b6080", "#6a82a4", "#8ea6c4"], 6);
  const rRed = ramp(["#5a0e18", "#881520", "#b81e28", "#e23236", "#f85c4a", "#ff966c", "#ffd0a4"], 10);
  const rGold = ramp(["#8a5a12", "#ca8e24", "#f5c444", "#ffea90"], 5);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.56 : 0.78);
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

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Build graceful undulating S-curve ribbon spine
    const spine = [];
    for (let i = 0; i <= 126; i++) {
      const u = i / 126;
      const x = 15 + u * 124;
      const env = 0.36 + 0.64 * (1 - u * 0.55);
      const y = 89 + Math.sin(u * Math.PI * 2.3 - ph) * 23 * env;
      spine.push([x, y, u]);
    }

    // 2. Blazing crimson dorsal fin ridge waving along the entire ribbon!
    for (let i = 0; i < spine.length - 1; i++) {
      const [sx, sy, u] = spine[i];
      const h = Math.round(9 + Math.sin(u * Math.PI * 0.92) * 8.5);
      const ray = (i % 5 === 0 || i % 5 === 1);
      for (let k = 1; k <= h; k++) {
        const v = k / h;
        const L = clamp(0.18 + v * 0.66 + (ray ? 0.14 : -0.06), 0, 1);
        put(Math.round(sx), Math.round(sy - 5 - k), 14 + v * 2, 5, pick(rRed, L, sx, sy - 5 - k));
      }
    }

    // 3. Long wispy crimson oar-shaped pelvic filaments streaming beneath chin
    const [hx, hy] = spine[spine.length - 1];
    for (const [dxO, pO] of [[0, 0], [-6, 0.5]]) {
      const pts = [];
      for (let k = 0; k <= 4; k++) {
        const u = k / 4;
        pts.push([hx - 6 + dxO - u * 23 + Math.sin(ph - u * 3.0 + pO) * 6 * u, hy + 11 + u * 26]);
      }
      tube(pts, u => u > 0.78 ? 3.2 - (u - 0.78) * 6 : 1.3, 18, 8,
        (u, nx, ny, nz, x, y) => pick(rRed, clamp(0.45 + u * 0.42, 0, 1), x, y));
    }

    // 4. Glossy metallic silver ribbon body with iridescent blue-silver bars!
    for (let i = 0; i < spine.length; i++) {
      const [sx, sy, u] = spine[i];
      const hh = Math.max(2.6, 3.2 + Math.pow(u, 0.56) * 9.8);
      const bar = Math.sin(u * 42) > 0.58 && u > 0.12 && u < 0.90;
      const specWave = Math.sin(u * 14 - ph * 1.5) * 0.10;
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / hh;
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        let L = clamp(0.54 - v * 0.50 + nz * 0.24 + specWave, 0, 1);
        if (v < -0.45) L = Math.min(1, L + 0.18);
        const col = bar && Math.abs(v) < 0.56 && ((Math.round(sx) + Math.round(sy + dy)) % 3 !== 0)
          ? pick(rBar, clamp(L * 0.86, 0, 1), sx, sy + dy)
          : pick(rSilver, L, sx, sy + dy);
        put(Math.round(sx), Math.round(sy + dy), 22 + nz * hh, 20, col);
      }
    }

    // 5. Dramatic blazing fiery royal crown plumes arching upward from head!
    for (let k = 0; k < 6; k++) {
      const spread = (k - 2.5) * 0.26;
      const sway = Math.sin(ph - k * 0.35) * 6.5;
      const len = 34 + (k === 2 || k === 3 ? 14 : (k === 1 || k === 4 ? 7 : 0));
      const pts = [];
      for (let s = 0; s <= 4; s++) {
        const u = s / 4;
        pts.push([hx - 3 + u * (spread * 32 - 14) + sway * u * u, hy - 9 - u * len * 0.92]);
      }
      tube(pts, u => u > 0.8 ? 3.4 - (u - 0.8) * 8 : 1.9 + (1 - u) * 0.7, 36 + k * 0.3, 25 + k,
        (u, nx, ny, nz, x, y) => pick(rRed, clamp(0.42 + u * 0.56 + nz * 0.12, 0, 1), x, y));
    }

    // 6. Regal silvery head, upturned jaw & gleaming golden eye!
    const rx = 11.4, ry = 12.2;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const nx = dx / rx, ny = dy / ry, d2 = nx * nx + ny * ny;
      if (d2 >= 1) continue;
      const nz = Math.sqrt(1 - d2);
      const L = clamp(0.55 - ny * 0.48 - nx * 0.16 + nz * 0.24, 0, 1);
      put(Math.round(hx + dx), Math.round(hy + dy), 26 + nz * 12, 20, pick(rSilver, L, hx + dx, hy + dy));
    }
    // Upturned regal mouth seam
    for (let k = 0; k < 7; k++) {
      put(Math.round(hx + 4 + k), Math.round(hy + 6 - k * 0.45), 39, 32, INK);
    }
    // Large golden eye
    const ex = hx + 3, ey = hy - 2.5;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.8) put(Math.round(ex + dx), Math.round(ey + dy), 41, 33, d > 2.1 ? pick(rGold, 0.72 - dy * 0.12, dx, dy, 0.4) : INK);
    }
    put(Math.round(ex - 1), Math.round(ey - 1), 43, 33, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oarfish_hi;
},
function(){
const vampiresquid_hi = (() => {
  // コウモリダコ 12fps・24コマ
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

  // Deep velvet crimson-purple umbrella web, glowing bright-BLUE eyes & blinking bioluminescent photophores
  const INK = hex("#160c1c");
  const rVelvet = ramp(["#2c0e24", "#481632", "#682042", "#8e2d54", "#b44268", "#d46484", "#ea92aa"], 10);
  const rInner = ramp(["#1e0a18", "#341126", "#4d1a35", "#692446"], 6);
  const rGlow = ramp(["#163880", "#2264c8", "#3ea2fa", "#88d4ff", "#d4f2ff", "#ffffff"], 8);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.80);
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
    const flap = Math.sin(ph * 2);
    const pulse = Math.sin(ph) * 4.5;
    const bob = Math.sin(ph) * 3.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 82, cy = 69 + bob;

    // 1. Flapping cute ear-like paddle fins on mantle head
    for (const side of [-1, 1]) {
      const ex = cx + side * 44;
      const ey = cy - 22 - flap * 9.5;
      tube([[cx + side * 18, cy - 19], [cx + side * 32, cy - 21 - flap * 5], [ex, ey]],
        u => 5.2 + Math.sin(u * Math.PI) * 6.5, 16, 4 + side,
        (u, nx, ny, nz, x, y) => pick(rVelvet, clamp(0.45 - ny * 0.36 + nz * 0.25 + (u > 0.72 ? 0.16 : 0), 0, 1), x, y));
    }

    // 2. Flaring scalloped velvet umbrella web connecting 8 arms!
    for (let y = Math.round(cy + 7); y <= Math.round(cy + 65); y++) {
      const v = (y - (cy + 7)) / 58;
      const halfW = 24 + v * 37 + pulse * v;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        const scallop = 58 + Math.sin((u + 1) * Math.PI * 3.5) * 6.5;
        if (y - (cy + 7) > scallop) continue;
        const rib = Math.cos((u + 1) * Math.PI * 3.5);
        const fold = Math.abs(Math.sin((u + 1) * Math.PI * 3.5));
        const z = 14 + fold * 4.5 + (1 - v) * 3;
        if (v > 0.70 && fold < 0.78) {
          put(x, y, z - 2, 10, pick(rInner, clamp(0.28 + fold * 0.38 - u * 0.15, 0, 1), x, y));
        } else {
          const L = clamp(0.42 - u * 0.28 + (1 - v) * 0.20 + fold * 0.22 - (rib > 0.8 ? 0.1 : 0), 0, 1);
          put(x, y, z, 10, pick(rVelvet, L, x, y));
        }
      }
    }

    // 3. Eight fleshy ribbed arms + softly blinking blue photophore dots!
    for (let k = 0; k < 8; k++) {
      const u = (k / 7) * 2 - 1;
      const ax0 = cx + u * 21;
      const ax1 = cx + u * (57 + pulse);
      const ay1 = cy + 62 + (1 - Math.abs(u)) * 6.5;
      tube([[ax0, cy + 9], [cx + u * 41, cy + 37], [ax1, ay1]],
        r => 4.8 - r * 2.4, 22 + (1 - Math.abs(u)) * 3, 20 + k,
        (r, nx, ny, nz, x, y) => pick(rVelvet, clamp(0.44 - u * 0.24 - ny * 0.24 + nz * 0.28 - r * 0.14, 0, 1), x, y));
      // Blinking bioluminescent photophore dot near arm tip
      const glow = 0.5 + 0.5 * Math.sin(ph * 2 + k * 0.9);
      const gr = 2.0 + glow * 2.0;
      ell(ax1, ay1 - 3, gr, gr, 29, 30 + k, (nx, ny, nz, x, y) =>
        pick(rGlow, clamp(0.32 + glow * 0.52 + nz * 0.25, 0, 1), x, y, 0.3));
    }

    // 4. Round plump velvet crimson-purple mantle dome head!
    ell(cx, cy - 12, 27.5, 29.5, 28, 40, (nx, ny, nz, x, y) => {
      const sheen = (nx < -0.1 && ny < -0.25 && nz > 0.55) ? 0.18 : 0;
      const L = clamp(0.44 - nx * 0.30 - ny * 0.44 + nz * 0.30 + sheen, 0, 1);
      return pick(rVelvet, L, x, y);
    });

    // Twin softly pulsing blue photophores atop mantle
    const topGlow = 0.5 + 0.5 * Math.sin(ph * 2 + 1.2);
    for (const side of [-1, 1]) {
      ell(cx + side * 12, cy - 30, 2.2 + topGlow * 1.4, 2.2 + topGlow * 1.4, 52, 42,
        (nx, ny, nz, x, y) => pick(rGlow, clamp(0.45 + topGlow * 0.45 + nz * 0.2, 0, 1), x, y, 0.3));
    }

    // 5. Huge mesmerizing bioluminescent BLUE eyes!
    for (const side of [-1, 1]) {
      const ex = cx + side * 12.2, ey = cy - 4;
      ell(ex, ey, 9.2, 8.6, 54, 45 + side, (nx, ny, nz, x, y) => {
        const d = Math.hypot(nx, ny);
        if (d > 0.86) return INK;
        if (d > 0.52) return pick(rGlow, clamp(0.28 + nz * 0.42, 0, 1), x, y, 0.4);
        return pick(rGlow, clamp(0.62 - ny * 0.28 + nz * 0.25, 0, 1), x, y, 0.3);
      });
      ell(ex - 2.5, ey - 2.5, 2.2, 1.8, 63, 45 + side, () => WHITE);
      put(Math.round(ex + 2), Math.round(ey + 2), 63, 45 + side, rGlow[4]);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vampiresquid_hi;
},
function(){
const giant_isopod_hi = (() => {
  // ダイオウグソクムシ 12fps・24コマ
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

  // Pale gray-white interlocking chitin armor plates, huge glossy black compound eyes, swaying antennae
  const INK = hex("#181622");
  const rArmor = ramp(["#3f4250", "#5f6374", "#83889a", "#a7acb8", "#c8ccd8", "#e2e5ee", "#f5f7fb", "#ffffff"], 10);
  const rLeg = ramp(["#564a46", "#7a6c66", "#a2928a", "#c8b8ae"], 6);
  const rEye = ramp(["#0e0c14", "#1d1c28", "#3a4052", "#728098"], 6);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 1.5) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 1.5) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 1.5) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 1.5) ao += 0.16;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.55, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const cy = 85;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Two long swaying curved antennae + short lower feelers
    for (const [yo, len, pOff] of [[-5, 42, 0], [6, 35, 0.8]]) {
      const w = Math.sin(ph + pOff) * 6.5;
      const pts = [];
      for (let s = 0; s <= 4; s++) {
        const u = s / 4;
        pts.push([110 + u * len, cy + 4 + yo + Math.sin(u * 2.3) * 8 + w * u]);
      }
      tube(pts, u => 2.2 - u * 1.1, 18, 2,
        (u, nx, ny, nz, x, y) => pick(rArmor, clamp(0.45 + u * 0.35 - ny * 0.2 - (Math.sin(u * 38) > 0.72 ? 0.16 : 0), 0, 1), x, y));
    }
    tube([[111, cy + 16], [122, cy + 22 + Math.sin(ph - 0.5) * 3], [131, cy + 28 + Math.sin(ph - 0.5) * 3]],
      u => 1.8 - u * 0.8, 17, 3, (u, nx, ny, nz, x, y) => pick(rLeg, clamp(0.45 + u * 0.3, 0, 1), x, y));

    // 2. Seven armored underside walking legs moving gently!
    for (let k = 0; k < 7; k++) {
      const lx = 33 + k * 11.2;
      const step = Math.sin(ph * 2 - k * 1.0) * 3.5;
      const ly = cy + 20;
      tube([[lx, ly], [lx + 2 + step * 0.4, ly + 9], [lx + 7 + step, ly + 17]],
        r => 2.8 - r * 1.0, 12 + k * 0.2, 10 + k,
        (r, nx, ny, nz, x, y) => pick(rLeg, clamp(0.42 - nx * 0.22 + nz * 0.24 + r * 0.18, 0, 1), x, y));
    }

    // 3. Rounded pleotelson tail shield with tiny serrated spines
    ell(31, cy + 2, 17.5, 22, 18, 20, (nx, ny, nz, x, y) =>
      pick(rArmor, clamp(0.48 - ny * 0.46 + nz * 0.26, 0, 1), x, y));
    for (let k = 0; k < 3; k++) {
      tube([[18 + k * 2, cy + 6 + k * 5], [13 + k * 2, cy + 9 + k * 5.5]], r => 1.9 - r * 1.1, 17, 20, () => rArmor[4]);
    }

    // 4. Seven overlapping domed gray-white chitin armor segments!
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const px0 = 40 + u * 54;
      const h = 27 + Math.sin(u * Math.PI) * 9.0;
      const yMid = cy + 2 - Math.sin(u * Math.PI) * 4.2;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h * 0.72); dy++) {
        const v = dy / h;
        const backCurve = -Math.abs(v) * 5.2;
        const dome = Math.sqrt(Math.max(0, 1 - v * v));
        for (let dx = -4; dx <= 7; dx++) {
          const px = Math.round(px0 + dx + backCurve), py = Math.round(yMid + dy);
          const plateU = (dx + 4) / 11;
          const bevel = Math.sin(plateU * Math.PI);
          let L = 0.28 + dome * 0.28 + bevel * 0.20 - v * 0.46;
          if (dx === -4) L = 0.08;
          else if (dx === -3) L *= 0.46;
          else if (dx >= 5 && v < -0.18 && v > -0.82) L = Math.min(1, L + 0.22);
          put(px, py, 22 + i * 0.9 + dome * 12 + bevel * 2.5, 30 + i, pick(rArmor, clamp(L, 0, 1), px, py));
        }
      }
      // Flared skirt side lip
      ell(px0 - 2, yMid + h * 0.70, 5.2, 2.8, 22 + i * 0.9, 30 + i,
        (nx, ny, nz, x, y) => pick(rArmor, clamp(0.50 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    }

    // 5. Rounded armored cephalon (head shield) facing oblique right-front
    ell(100, cy + 5, 16.5, 20.5, 34, 45, (nx, ny, nz, x, y) => {
      const sheen = (nx < 0.05 && ny < -0.25 && nz > 0.55) ? 0.16 : 0;
      return pick(rArmor, clamp(0.46 - ny * 0.48 + nz * 0.28 + sheen, 0, 1), x, y);
    });
    // Glossy triangular-ish BLACK compound eye + specular gleam
    ell(107, cy + 5, 7.2, 5.8, 52, 48, (nx, ny, nz, x, y) => {
      const facet = ((x ^ y) & 1) ? 0.05 : -0.04;
      return pick(rEye, clamp(0.24 - nx * 0.30 - ny * 0.34 + nz * 0.40 + facet, 0, 1), x, y, 0.4);
    });
    ell(104.5, cy + 3, 2.0, 1.4, 59, 48, () => WHITE);
    // Subtle visor seam line at front edge of head
    for (let dy = -6; dy <= 6; dy++) put(114, Math.round(cy + 10 + dy * 0.35), 48, 49, rArmor[2]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giant_isopod_hi;
},
function(){
const goblin_shark_hi = (() => {
  // ミツクリザメ 12fps・24コマ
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

  // Pale rose-pink body, cool blue-gray fin tips, long flat rostrum, extending jaw with needle teeth
  const INK = hex("#1f121e");
  const rPink = ramp(["#643840", "#8e515c", "#b8717c", "#da949c", "#eeb4b8", "#fad2d4", "#ffebeb"], 10);
  const rBelly = ramp(["#c8a8ac", "#e4ccd0", "#f4e6e8", "#fffafa"], 6);
  const rFinTip = ramp(["#767d8e", "#9fa6b8", "#c8cedc"], 5);
  const rMouth = ramp(["#561824", "#882436", "#b63448", "#d85668"], 6);
  const WHITE = hex("#fffdf9");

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
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.52, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const wag = Math.sin(ph) * 6.5;
    const thrust = Math.pow(Math.max(0, Math.sin(ph - 0.5)), 1.6) * 11.2;
    const bob = Math.sin(ph) * 2.5;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 83 + bob;

    // 1. Long asymmetric upper-lobe caudal tail fin
    const tx = 31, ty = cy + wag;
    tube([[tx, ty], [tx - 11, ty - 9], [tx - 20, ty - 19]], r => 7.2 * (1 - r * 0.65) + 1.0, 16, 4,
      (r, nx, ny, nz, x, y) => r > 0.72
        ? pick(rFinTip, clamp(0.45 - ny * 0.3 + nz * 0.2, 0, 1), x, y)
        : pick(rPink, clamp(0.48 - ny * 0.4 + nz * 0.26, 0, 1), x, y));
    tube([[tx - 2, ty + 4], [tx - 10, ty + 14]], r => 3.6 - r * 2.0, 15, 5,
      (r, nx, ny, nz, x, y) => pick(rFinTip, clamp(0.35 + nz * 0.25, 0, 1), x, y));

    // 2. Two low rounded dorsal fins
    for (const [dx0, w0, h0] of [[68, 13, 10], [45, 10, 7.5]]) {
      for (let dy = 0; dy <= h0; dy++) {
        const v = dy / h0;
        const w = Math.max(2, Math.round(v * w0));
        const x0 = dx0 - Math.round((1 - v) * w0 * 0.5);
        for (let dx = 0; dx < w; dx++) {
          put(x0 + dx, Math.round(cy - 17 - h0 + dy), 17, 6,
            v < 0.28 ? pick(rFinTip, 0.55 - (dx / w) * 0.3, x0 + dx, cy) : pick(rPink, clamp(0.58 - (dx / w) * 0.38, 0, 1), x0 + dx, cy));
        }
      }
    }

    // 3. Soft fleshy pale-pink shark body
    tube([
      [31, cy + wag * 0.75],
      [55, cy + wag * 0.2],
      [82, cy - 1],
      [106, cy - 1]
    ], u => {
      if (u < 0.25) return 5.0 + u * 24;
      if (u < 0.7) return 11.0 + Math.sin(((u - 0.25) / 0.45) * Math.PI * 0.85) * 6.8;
      return 16.4 - (u - 0.7) * 11.4;
    }, 20, 20, (u, nx, ny, nz, x, y) => {
      if (ny > 0.36) return pick(rBelly, clamp(0.84 - (ny - 0.36) * 0.72 + nz * 0.14, 0, 1), x, y);
      let L = clamp(0.48 - ny * 0.48 + nz * 0.28, 0, 1);
      if (ny < -0.58 && nz > 0.45) L += 0.18;
      return pick(rPink, clamp(L, 0, 1), x, y);
    });
    // 5 subtle curved gill slits
    for (let g = 0; g < 5; g++) {
      const gx = 91 - g * 3.8;
      for (let dy = -5; dy <= 5; dy++) put(Math.round(gx - Math.abs(dy) * 0.2), Math.round(cy + 2 + dy), 36, 20, rPink[1]);
    }

    // 4. Broad low pectoral & pelvic fins
    tube([[86, cy + 11], [74, cy + 27], [65, cy + 32]], r => 6.4 - r * 3.4, 30, 24,
      (r, nx, ny, nz, x, y) => r > 0.72 ? pick(rFinTip, 0.45 - ny * 0.2, x, y) : pick(rPink, clamp(0.46 - ny * 0.32 + nz * 0.25, 0, 1), x, y));
    tube([[58, cy + 12], [50, cy + 24]], r => 4.6 - r * 2.4, 29, 25,
      (r, nx, ny, nz, x, y) => pick(rPink, clamp(0.44 - ny * 0.28 + nz * 0.24, 0, 1), x, y));

    // 5. Long flat blade-like pointed rostrum (snout) jutting right!
    tube([[103, cy - 8], [128, cy - 8], [148, cy - 5]], u => 7.0 - u * 4.6, 22, 20,
      (u, nx, ny, nz, x, y) => pick(rPink, clamp(0.54 - ny * 0.48 + nz * 0.26, 0, 1), x, y));

    // 6. Extending menacing crimson-lined goblin jaw with needle teeth!
    const jx = 107 + thrust, jy = cy + 7.5;
    if (thrust > 1.0) {
      for (let y = Math.round(cy - 3); y <= Math.round(jy + 4); y++) {
        for (let x = 103; x <= Math.round(jx + 4); x++) {
          put(x, y, 25, 30, pick(rMouth, clamp(0.42 - ((y - cy) / 14) * 0.25, 0, 1), x, y));
        }
      }
    }
    // Upper protruding jaw & sharp needle teeth
    tube([[103 + thrust * 0.7, cy + 1.5], [jx + 16, cy + 3.2]], r => 4.2 - r * 1.6, 29, 32,
      (r, nx, ny, nz, x, y) => ny > 0.25 ? pick(rMouth, 0.52, x, y) : pick(rPink, clamp(0.50 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    for (let k = 0; k < 5; k++) {
      const tx2 = jx + 2 + k * 3.2;
      tube([[tx2, cy + 4.5], [tx2 + 0.3, cy + 8.6]], r => 1.0 - r * 0.65, 31, 33, () => WHITE);
    }
    // Lower protruding jaw & sharp needle teeth
    tube([[103 + thrust * 0.6, jy + 3.2], [jx + 15, jy + 5.2]], r => 3.8 - r * 1.5, 29, 34,
      (r, nx, ny, nz, x, y) => pick(rPink, clamp(0.46 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    for (let k = 0; k < 5; k++) {
      const tx2 = jx + 2 + k * 3.0;
      tube([[tx2, jy + 2.5], [tx2 + 0.2, jy - 1.8]], r => 0.95 - r * 0.6, 31, 35, () => WHITE);
    }

    // 7. Tiny eerie dark bead eye
    const ex = 109, ey = cy - 5.5;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) put(Math.round(ex + dx), Math.round(ey + dy), 38, 38, INK);
    }
    put(Math.round(ex - 1), Math.round(ey - 1), 39, 38, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goblin_shark_hi;
},
function(){
const barreleye_fish_hi = (() => {
  // デメニギス 12fps・24コマ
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
  const scaleTex = (u, v) => {
    const row = Math.floor(v);
    const fx = u + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = v - row - 0.5;
    const d = Math.hypot(cx * 1.15, cy);
    return d > 0.52 ? -0.15 : 0.10 - cy * 0.18 - d * 0.1;
  };

  // Dark chocolate-brown deep-sea body, transparent glass dome head, glowing emerald-green upward eyes
  const INK = hex("#140e18");
  const rBody = ramp(["#1e1618", "#302325", "#473534", "#624b45", "#82665b", "#a68879"], 8);
  const rFin = ramp(["#3f3a46", "#645f6f", "#8f8b9e", "#bdbbd0", "#dfe0ee"], 7);
  const rGlass = ramp(["#163544", "#24546a", "#3d869f", "#74c2d8", "#c2effa", "#f2fcff"], 8);
  const rGreen = ramp(["#144e2a", "#208440", "#38c65c", "#7df284", "#c6ffb8", "#f2fff0"], 8);
  const WHITE = hex("#f6ffff");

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
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.2) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.2) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.2) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.2) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.48, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 4.5;
    const eyeTilt = Math.sin(ph) * 3.2;
    const finWave = Math.sin(ph * 2) * 5.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 86 + bob;

    // 1. Translucent broad deep-sea caudal tail fin
    for (let dy = -26; dy <= 26; dy++) {
      const v = Math.abs(dy) / 26;
      const w = 10 + v * 7;
      const sx = finWave * 0.4 * v;
      for (let dx = -Math.ceil(w); dx <= 0; dx++) {
        const u = -dx / w;
        const ray = Math.sin(dy * 0.85) * 0.14;
        put(Math.round(33 + dx + sx), Math.round(cy + dy), 14 + (1 - u) * 2, 4,
          pick(rFin, clamp(0.38 + ray + (1 - u) * 0.25, 0, 1), dx, dy));
      }
    }
    // Translucent dorsal & anal rear fins
    for (let dx = 0; dx <= 20; dx++) {
      const h = Math.round(13 - dx * 0.45);
      const ray = Math.sin(dx * 0.9) * 0.12;
      for (let dy = 0; dy < h; dy++) {
        put(39 + dx, Math.round(cy - 24 - dy), 14, 5, pick(rFin, clamp(0.42 + ray + dy / h * 0.2, 0, 1), dx, dy));
        put(39 + dx, Math.round(cy + 24 + dy), 14, 6, pick(rFin, clamp(0.36 + ray + dy / h * 0.2, 0, 1), dx, dy));
      }
    }

    // 2. Dark chocolate-brown cylindrical scaled body (cut open at top-front for dome!)
    ell(80, cy + 2, 51.5, 26.5, 18, 20, (nx, ny, nz, x, y) => {
      if (nx > 0.12 && ny < 0.26) return 0;
      const sc = scaleTex(x * 0.14, y * 0.16);
      return pick(rBody, clamp(0.46 - nx * 0.18 - ny * 0.46 + nz * 0.28 + sc * 0.65, 0, 1), x, y);
    });

    // 3. Glass dome background cavity (dark deep teal fluid inside!)
    const dxC = 109, dyC = cy - 9;
    ell(dxC, dyC, 29.0, 25.0, 16, 25, (nx, ny, nz, x, y) => {
      const d = Math.hypot(nx, ny);
      return pick(rGlass, clamp(0.06 + (1 - d) * 0.16 + nz * 0.08, 0, 1), x, y);
    });

    // 4. Twin glowing emerald-GREEN upward-facing tubular barrel eyes inside the dome!
    for (const [exO, eyO, sc] of [[-9.2, 2.5, 0.94], [8.8, 3.5, 0.86]]) {
      const ex = dxC + exO + eyeTilt * 0.72;
      const ey = dyC + eyO;
      // Cylindrical emerald barrel body
      for (let k = 0; k <= 14; k++) {
        const hw = (7.4 - k * 0.2) * sc;
        for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
          const u = ox / hw;
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          put(Math.round(ex + ox), Math.round(ey + 10 - k), 74 + nz * 5, 30,
            pick(rGreen, clamp(0.28 + nz * 0.34 + (k / 14) * 0.28 - u * 0.10, 0, 1), ex + ox, ey + 10 - k));
        }
      }
      // Bright glowing neon-green convex upward lens!
      ell(ex, ey - 3.5, 7.8 * sc, 5.0 * sc, 80, 31, (nx, ny, nz, x, y) =>
        pick(rGreen, clamp(0.64 - ny * 0.36 + nz * 0.32, 0, 1), x, y, 0.3));
    }

    // 5. Composite TRANSLUCENT blue-tinted glass dome overlay (RGB blend keeps alpha strictly 255!)
    for (let y = Math.max(3, Math.floor(dyC - 26)); y <= Math.min(S - 4, Math.ceil(dyC + 26)); y++) {
      for (let x = Math.max(3, Math.floor(dxC - 30)); x <= Math.min(S - 4, Math.ceil(dxC + 30)); x++) {
        const nx = (x + 0.5 - dxC) / 29.5, ny = (y + 0.5 - dyC) / 25.5;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const d = Math.sqrt(d2), nz = Math.sqrt(1 - d2);
        const i = y * S + x;
        const under = cBuf[i];
        const rimAlpha = Math.pow(d, 3.2) * 0.66 + 0.08;
        let glassCol = pick(rGlass, clamp(0.30 + d * 0.44 - ny * 0.20 - nx * 0.12, 0, 1), x, y, 0.5);
        // Sharp curved glass specular crescent highlights
        const spec1 = Math.hypot((nx + 0.44) * 1.4, (ny + 0.44) * 0.9);
        const spec2 = Math.hypot((nx - 0.56) * 1.8, (ny + 0.22) * 1.1);
        let blended = under ? mix(under, glassCol, pBuf[i] === 30 || pBuf[i] === 31 ? 0.22 : rimAlpha * 0.85) : glassCol;
        if (spec1 < 0.24) blended = mix(blended, WHITE, 0.88);
        else if (spec1 < 0.34) blended = mix(blended, rGlass[4], 0.55);
        if (spec2 < 0.16) blended = mix(blended, WHITE, 0.72);
        if (d > 0.88) blended = mix(blended, rGlass[5], 0.55);
        cBuf[i] = blended;
        zBuf[i] = 92 + nz * 12;
        pBuf[i] = 35;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }

    // 6. Snout nostrils (fake "eyes" on face!) & tiny downturned mouth
    ell(133, cy + 7.5, 2.2, 1.6, 108, 40, () => INK);
    for (let x = 124; x <= 137; x++) put(x, Math.round(cy + 14.8 + (x - 130) ** 2 * 0.03), 108, 41, INK);

    // 7. Delicate broad flapping translucent pectoral fin!
    for (let dx = -29; dx <= 0; dx++) {
      const u = -dx / 29;
      const spread = 7 + u * 16;
      const yShift = finWave * u;
      const ray = Math.sin(u * 2.5);
      for (let dy = -2; dy <= spread; dy++) {
        const v = (dy + 2) / (spread + 2);
        const isRay = Math.abs(Math.sin(v * 18)) > 0.78;
        put(80 + dx, Math.round(cy + 14 + dy + yShift), 108, 45,
          pick(rFin, clamp(0.32 + (isRay ? 0.25 : 0) + (v > 0.86 || u > 0.9 ? 0.28 : 0) + ray * 0.05, 0, 1), dx, dy));
      }
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barreleye_fish_hi;
},
function(){
const blobfish_hi = (() => {
  // ブロブフィッシュ 12fps・24コマ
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

  // Squishy wet gelatinous pale-pink body, huge droopy bulbous nose, grumpy frown mouth
  const INK = hex("#261522");
  const rJelly = ramp(["#764452", "#9e616e", "#c48490", "#dfa2aa", "#f0bec4", "#fad8da", "#fff0f0", "#ffffff"], 10);
  const rCrease = ramp(["#562f3e", "#764452", "#965d6a"], 5);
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
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.56 : 0.74);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.14;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.14;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.12;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.46, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const jx = Math.sin(ph) * 3.4;
    const jy = -Math.sin(ph) * 2.8;
    const flap = Math.sin(ph * 2) * 5.6;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 85, cy = 85 + jy * 0.6;

    // 1. Small translucent tadpole-like tail peeking back-left
    for (let x = 14; x <= 52; x++) {
      const u = (x - 14) / 38;
      const h = 11 + u * 16;
      const yShift = Math.sin(ph - u * 1.5) * 3.4;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        const v = dy / h;
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        put(x, Math.round(cy + 10 + dy + yShift), 14 + nz * 6, 10,
          pick(rJelly, clamp(0.44 - v * 0.36 + nz * 0.24, 0, 1), x, cy + 10 + dy));
      }
    }

    // 2. Tiny jiggly side pectoral fins
    ell(cx - 41, cy + 20 - flap * 0.5, 12.2, 7.6, 18, 12,
      (nx, ny, nz, x, y) => pick(rJelly, clamp(0.48 - ny * 0.36 + nz * 0.26, 0, 1), x, y));
    ell(cx + 37, cy + 18 + flap * 0.5, 10.6, 6.8, 18, 13,
      (nx, ny, nz, x, y) => pick(rJelly, clamp(0.42 - ny * 0.34 + nz * 0.24, 0, 1), x, y));

    // 3. Soft squishy dome head + melting floppy cheeks (same partId so jelly blends seamlessly!)
    ell(cx, cy - 6, 43 + jx, 38 + jy, 20, 20, (nx, ny, nz, x, y) => {
      const sheen = (nx < -0.1 && ny < -0.35 && nz > 0.58) ? 0.20 : 0;
      return pick(rJelly, clamp(0.48 - nx * 0.22 - ny * 0.44 + nz * 0.28 + sheen, 0, 1), x, y);
    });
    ell(cx - 25, cy + 20 + jy * 0.4, 24.5 + jx * 0.5, 20.5 - jy * 0.3, 21, 20, (nx, ny, nz, x, y) =>
      pick(rJelly, clamp(0.46 - nx * 0.24 - ny * 0.38 + nz * 0.28, 0, 1), x, y));
    ell(cx + 22, cy + 20 + jy * 0.4, 24.0 + jx * 0.5, 20.0 - jy * 0.3, 20.5, 20, (nx, ny, nz, x, y) =>
      pick(rJelly, clamp(0.42 - nx * 0.2 - ny * 0.38 + nz * 0.26, 0, 1), x, y));
    ell(cx, cy + 20, 30, 19.5, 22, 20, (nx, ny, nz, x, y) =>
      pick(rJelly, clamp(0.46 - ny * 0.42 + nz * 0.26, 0, 1), x, y));

    // 4. Wide downturned grumpy frown mouth crease
    for (let dx = -34; dx <= 30; dx++) {
      const u = dx / 32;
      const my = Math.round(cy + 15 + u * u * 12.5 + jy * 0.4);
      const px = Math.round(cx + dx);
      put(px, my, 64, 25, INK);
      put(px, my + 1, 64, 25, rCrease[1]);
      put(px, my + 2, 63, 25, rCrease[2]);
    }

    // 5. Huge soft droopy bulbous jelly nose resting over center of frown!
    ell(cx + 4, cy + 8 + jy * 0.8, 15.0, 13.0, 62, 30, (nx, ny, nz, x, y) => {
      const sheen = (nx < -0.15 && ny < -0.25 && nz > 0.55) ? 0.24 : 0;
      return pick(rJelly, clamp(0.52 - nx * 0.24 - ny * 0.44 + nz * 0.28 + sheen, 0, 1), x, y);
    });

    // 6. Tiny blank adorable glossy dark bead eyes flanking the giant nose
    for (const ex of [cx - 17, cx + 23]) {
      const ey = cy - 6 + jy * 0.4;
      ell(ex, ey, 3.6, 3.6, 68, 35, () => INK);
      put(Math.round(ex - 1), Math.round(ey - 1), 72, 35, WHITE);
    }

    // Wet shiny gelatin specular spots on forehead
    ell(cx - 19, cy - 26, 6.2, 3.0, 68, 36, () => WHITE);
    ell(cx - 9, cy - 29, 2.5, 1.5, 68, 36, () => rJelly[7]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blobfish_hi;
},
function(){
const leafy_seadragon_hi = (() => {
  // リーフィーシードラゴン 12fps・24コマ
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
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Yellow-green chartreuse & golden-brown seadragon with swaying kelp-like leafy fronds
  const INK = hex("#18161a");
  const rGreen = ramp(["#2f3e16", "#4b6220", "#6f8d2c", "#98b83d", "#c2da5c", "#e4f08e", "#f7faba"], 9);
  const rGold = ramp(["#4e3214", "#744b1e", "#9e6b2a", "#c8903b", "#e6b65a", "#f8da8c"], 8);
  const WHITE = hex("#fffbe6");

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

  function drawLeaf(bx, by, ang, len, sway, warm, zBase, part) {
    const mx = bx + Math.cos(ang) * len * 0.45 + sway * 0.45;
    const my = by + Math.sin(ang) * len * 0.45;
    const ex = bx + Math.cos(ang) * len + sway;
    const ey = by + Math.sin(ang) * len;
    // Slender twig stalk
    tube([[bx, by], [mx, my]], () => 1.5, zBase, part, () => rGreen[1]);
    // Ruffled kelp-leaf blade with central vein
    const dx = ex - bx, dy = ey - by, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const nxv = -dy / L, nyv = dx / L;
    const x0 = Math.max(3, Math.floor(Math.min(bx, ex) - 10)), x1 = Math.min(S - 4, Math.ceil(Math.max(bx, ex) + 10));
    const y0 = Math.max(3, Math.floor(Math.min(by, ey) - 10)), y1 = Math.min(S - 4, Math.ceil(Math.max(by, ey) + 10));
    const ux = dx / L2, uy = dy / L2;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5 - by;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - bx;
        const t = px * ux + py * uy;
        if (t < 0.25 || t > 1) continue;
        const u = (t - 0.25) / 0.75;
        const w = Math.sin(u * Math.PI) * 7.2 * (0.78 + 0.30 * Math.sin(u * 13));
        const perp = px * nxv + py * nyv;
        if (perp > w || perp < -w) continue;
        const s = perp / (w || 1);
        const nz = Math.sqrt(Math.max(0, 1 - s * s));
        const vein = Math.abs(s) < 0.14 ? -0.14 : 0;
        const Lval = clamp(0.46 + u * 0.28 - s * 0.18 + nz * 0.2 + vein, 0, 1);
        put(x, y, zBase + nz * 3 + u * 0.5, part, pick(warm ? rGold : rGreen, Lval, x, y));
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
    const bob = Math.sin(ph) * 3.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 84 + bob;

    // 1. Lush drifting kelp-like leafy fronds blooming from back, belly & tail!
    const leafDefs = [
      [36, cy - 7, -2.1, 31, 0.2, false],
      [48, cy - 9, -1.7, 38, 0.8, true],
      [64, cy - 11, -1.45, 42, 1.4, false],
      [81, cy - 9, -1.2, 36, 2.0, false],
      [100, cy - 14, -1.35, 29, 2.5, true],
      [46, cy + 9, 2.0, 31, 0.5, false],
      [62, cy + 12, 1.7, 39, 1.2, true],
      [81, cy + 11, 1.5, 41, 1.8, false],
      [96, cy + 9, 1.2, 31, 2.4, false],
      [112, cy + 3, 0.9, 20, 2.9, true],
      [27, cy - 2, -2.65, 22, -0.3, false],
    ];
    for (let k = 0; k < leafDefs.length; k++) {
      const [lx, ly, ang, len, pOff, warm] = leafDefs[k];
      drawLeaf(lx, ly, ang, len, Math.sin(ph + pOff) * 7.2, warm, 12 + (k % 3) * 2, 10 + k);
    }

    // 2. Slender S-arched armored golden-brown & chartreuse spine body!
    tube([
      [23, cy + 7],
      [44, cy - 2],
      [67, cy - 7],
      [89, cy + 2],
      [107, cy - 9],
      [120, cy - 19]
    ], u => {
      if (u < 0.35) return 3.2 + u * 10.4;
      if (u < 0.65) return 8.6 + Math.sin(((u - 0.35) / 0.3) * Math.PI) * 3.2;
      return 8.4 - (u - 0.65) * 7.4;
    }, 22, 30, (u, nx, ny, nz, x, y) => {
      const ring = (Math.floor(u * 15) & 1) === 0;
      const rib = Math.sin(u * Math.PI * 30) * 0.08;
      return pick(ring ? rGold : rGreen, clamp(0.48 - ny * 0.44 + nz * 0.26 + rib, 0, 1), x, y);
    });

    // 3. Long tubular seahorse-dragon snout + flared tip + leafy brow crests
    const hx = 121, hy = cy - 21;
    tube([[hx, hy], [hx + 18, hy + 2.8]], u => 4.8 - u * 2.1, 24, 30,
      (u, nx, ny, nz, x, y) => pick(rGold, clamp(0.52 - ny * 0.42 + nz * 0.24, 0, 1), x, y));
    tube([[hx + 17, hy + 1.2], [hx + 18, hy + 5.0]], () => 2.1, 25, 30,
      (u, nx, ny, nz, x, y) => pick(rGold, 0.56 - ny * 0.2, x, y));
    // Cute leafy eyebrow crests
    drawLeaf(hx - 2, hy - 5, -1.75, 13, Math.sin(ph + 1.5) * 2.0, false, 26, 32);
    // Crisp dark eye with gold ring & catchlight
    const ex = hx + 3, ey = hy - 2;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.1) put(Math.round(ex + dx), Math.round(ey + dy), 36, 35, d > 1.8 ? rGold[4] : INK);
    }
    put(Math.round(ex - 1), Math.round(ey - 1), 37, 35, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leafy_seadragon_hi;
},
function(){
const lionfish_hi = (() => {
  // ミノカサゴ 12fps・24コマ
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

  // Bold crimson-brown & crisp ivory-white zebra vertical stripes + radiating venomous spine plumes
  const INK = hex("#1b1019");
  const rRed = ramp(["#3a0e14", "#641a1c", "#962824", "#c63e30", "#e6644c", "#f89a7a"], 9);
  const rWhite = ramp(["#9c9692", "#c8c2bc", "#e6e2dc", "#f7f5f0", "#ffffff"], 7);
  const rGold = ramp(["#906210", "#d09828", "#f6cb4c", "#fff098"], 5);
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

  function drawSpine(x0, y0, ang, len, thick, zBase, part) {
    const steps = 42;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = x0 + ca * len * u;
      const sy = y0 + sa * len * u;
      const r = thick * (1 - u * 0.72) + 0.4;
      const isWhite = (Math.floor(u * 7.5) & 1) === 1;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
        const L = clamp(0.46 + nz * 0.34 + u * 0.14 - (dy / (r || 1)) * 0.2, 0, 1);
        put(Math.round(sx + dx), Math.round(sy + dy), zBase + nz * 2 + u * 0.4, part,
          pick(isWhite ? rWhite : rRed, L, sx + dx, sy + dy, 0.6));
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
    const bloom = Math.sin(ph) * 0.14;
    const bob = Math.sin(ph) * 3.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 82, cy = 83 + bob;

    // 1. Tall radiating venomous dorsal spines arching over back
    for (let k = 0; k < 9; k++) {
      const u = k / 8;
      const ang = -2.42 + u * 1.4 - bloom * (u - 0.5);
      const len = 48 + Math.sin(u * Math.PI) * 11;
      drawSpine(cx - 9 + u * 31, cy - 12, ang, len, 2.8, 12 + k * 0.3, 10 + k);
    }

    // 2. Delicate speckled rounded translucent caudal tail fin
    for (let dy = -21; dy <= 21; dy++) {
      const v = Math.abs(dy) / 21;
      const w = Math.round(22 - v * 6);
      for (let dx = 0; dx <= w; dx++) {
        const u = dx / w;
        const spot = (Math.sin(dx * 0.8) > 0.72 && Math.sin(dy * 0.75 + dx * 0.25) > 0.65);
        put(Math.round(cx - 27 - dx), Math.round(cy + dy), 16 + (1 - u) * 2, 20,
          spot ? pick(rRed, 0.42, dx, dy) : pick(rWhite, clamp(0.72 - u * 0.2 - v * 0.12, 0, 1), dx, dy));
      }
    }

    // 3. Lower ventral radiating venomous spines
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const ang = 1.9 - u * 0.85 + bloom * 0.5;
      drawSpine(cx - 9 + u * 22, cy + 16, ang, 36 + Math.sin(u * Math.PI) * 7, 2.6, 14 + k * 0.3, 25 + k);
    }

    // 4. Bold zebra-striped oval lionfish body!
    ell(cx + 4, cy + 2, 36.5, 22.0, 20, 35, (nx, ny, nz, x, y) => {
      const waveX = x + Math.sin(y * 0.08) * 3.0;
      const band = Math.floor((waveX - 36) / 6.8) % 2 === 0;
      const L = clamp(0.48 - ny * 0.46 + nz * 0.28, 0, 1);
      return pick(band ? rRed : rWhite, L, x, y);
    });

    // 5. Dramatic foreground fanning peacock-like striped pectoral wing-fins!
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const ang = 2.65 - u * 1.65 - bloom * (1 - u * 0.5);
      const len = 41 + Math.sin(u * Math.PI) * 16;
      drawSpine(cx + 11, cy + 7, ang, len, 3.2, 42 + k * 0.6, 40 + k);
    }

    // 6. Proud face, eyebrow tentacle plume, pouted jaw & sharp golden eye
    const hx = cx + 31, hy = cy + 2;
    drawSpine(hx + 2, hy - 9, -1.35, 16, 1.5, 44, 50);
    for (let x = Math.round(hx + 3); x <= Math.round(hx + 11); x++) put(x, Math.round(hy + 9), 48, 51, INK);
    ell(hx - 2, hy - 4, 5.2, 5.2, 50, 52, () => INK);
    ell(hx - 2, hy - 4, 3.8, 3.8, 51, 53, (nx, ny, nz, x, y) => pick(rGold, 0.72 - ny * 0.2, x, y, 0.4));
    ell(hx - 1.2, hy - 4, 2.0, 2.0, 52, 53, () => INK);
    put(Math.round(hx - 3), Math.round(hy - 5.5), 53, 53, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lionfish_hi;
}
]);
