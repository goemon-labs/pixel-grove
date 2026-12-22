window.pixelBatch("3831-hi",[
function(){
const aye_aye_hi = (() => {
  // アイアイ 12fps・24コマ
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

  // Dark shaggy aye-aye, huge bat-like ears, glowing amber eyes, ultra-long bony tapping middle finger!
  const INK = hex("#120e16");
  const rFur = ramp(["#1c1619", "#2f2627", "#483b39", "#66534e", "#8e7870", "#bcaba0"], 9);
  const rFace = ramp(["#78645d", "#a48e84", "#cab7ab", "#e6d8cc"], 6);
  const rEarIn = ramp(["#634342", "#926460", "#ba8882"], 4);
  const rAmber = ramp(["#8a4c0e", "#d4861e", "#f6ba36", "#ffea86"], 5);
  const WHITE = hex("#fffcf0");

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
    const tap = Math.sin(ph * 3) * 6.5;
    const earWig = Math.sin(ph) * 3.4;
    const tailSway = Math.sin(ph) * 4.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Huge fluffy bushy tail arcing dramatically up-left!
    tube([
      [66, 106],
      [42, 95],
      [29 + tailSway, 70],
      [35 + tailSway * 1.2, 47]
    ], u => 9.8 + Math.sin(u * Math.PI * 0.85) * 6.4, 14, 10,
      (u, nx, ny, nz, x, y) => {
        const silver = (((x * 3 + y * 5) & 15) === 0) && nx < 0.2 ? 0.22 : 0;
        return pick(rFur, clamp(0.42 - nx * 0.30 + nz * 0.24 + silver, 0, 1), x, y);
      });

    // 2. Dark rear foot & leaning shaggy dark body
    ell(73, 132, 9.8, 5.2, 16, 14, (nx, ny, nz, x, y) => pick(rFur, clamp(0.24 + nz * 0.2, 0, 1), x, y));
    tube([[68, 103], [84, 92], [100, 77]], u => 19.2 - u * 4.2, 20, 20,
      (u, nx, ny, nz, x, y) => {
        const silver = (((x * 5 + y * 3) & 15) === 0) && ny < 0 ? 0.20 : 0;
        return pick(rFur, clamp(0.42 - ny * 0.44 + nz * 0.26 + silver, 0, 1), x, y);
      });
    // Foreground grounded hind leg
    tube([[73, 108], [85, 131]], u => 8.2 - u * 1.9, 28, 24,
      (u, nx, ny, nz, x, y) => pick(rFur, clamp(0.44 - nx * 0.24 + nz * 0.24, 0, 1), x, y));
    ell(90, 132, 9.2, 4.8, 28, 24, (nx, ny, nz, x, y) => pick(rFur, clamp(0.42 - ny * 0.3 + nz * 0.22, 0, 1), x, y));

    // 3. Huge bat-like round dark EARS & shaggy head!
    const hx = 105, hy = 64;
    ell(hx - 9, hy - 23 + earWig * 0.6, 10.6, 14.5, 22, 30, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.56 ? pick(rEarIn, 0.52 - ny * 0.25, x, y, 0.4) : pick(rFur, 0.34 - ny * 0.2, x, y));
    ell(hx, hy, 18.0, 16.5, 28, 35, (nx, ny, nz, x, y) => {
      if (nx > 0.22 && ny > -0.18) return pick(rFace, clamp(0.54 - ny * 0.28 + nz * 0.24, 0, 1), x, y);
      return pick(rFur, clamp(0.44 - ny * 0.42 + nz * 0.24, 0, 1), x, y);
    });
    ell(hx - 17, hy - 14 + earWig, 10.6, 14.0, 32, 38, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.56 ? pick(rEarIn, 0.62 - ny * 0.25, x, y, 0.4) : pick(rFur, 0.42 - ny * 0.24, x, y));

    // Snout & pinkish-brown nose
    ell(hx + 12, hy + 6, 8.6, 6.5, 36, 35, (nx, ny, nz, x, y) =>
      pick(rFace, clamp(0.62 - ny * 0.34 + nz * 0.22, 0, 1), x, y));
    ell(hx + 18.5, hy + 3.5, 2.2, 1.8, 45, 39, () => rEarIn[2]);
    put(Math.round(hx + 16), Math.round(hy + 7.5), 45, 39, INK);

    // HUGE glowing bright AMBER aye-aye eye!
    ell(hx + 6, hy - 2.2, 7.6, 7.6, 52, 42, () => INK);
    ell(hx + 6, hy - 2.2, 6.2, 6.2, 54, 43, (nx, ny, nz, x, y) => {
      const d = Math.hypot(nx, ny);
      if (d < 0.36) return INK;
      return pick(rAmber, clamp(0.68 - ny * 0.28 + nz * 0.22, 0, 1), x, y, 0.35);
    });
    ell(hx + 4, hy - 5, 1.8, 1.5, 62, 43, () => WHITE);

    // 4. Extended slender forelimb & iconic ULTRA-LONG SKINNY BONY TAPPING MIDDLE FINGER!
    tube([[96, 85], [115, 97], [122, 102]], u => 5.8 - u * 1.9, 38, 48,
      (u, nx, ny, nz, x, y) => pick(rFur, clamp(0.45 - ny * 0.3 + nz * 0.24, 0, 1), x, y));
    // Normal short fingers curled
    tube([[122, 103], [126, 109]], r => 1.5 - r * 0.5, 39, 49, () => rFace[2]);
    tube([[123, 101], [128, 105]], r => 1.5 - r * 0.5, 39, 49, () => rFace[2]);
    // Signature witchy elongated skeletal middle finger tapping!
    tube([[122, 100], [136, 97 + tap * 0.5], [148, 104 + tap]], u => 2.1 - u * 0.7, 42, 50,
      (u, nx, ny, nz, x, y) => pick(rFace, clamp(0.66 - ny * 0.28 + nz * 0.22, 0, 1), x, y));
    if (tap > 4.2) {
      ell(150, 108 + tap * 0.6, 2.0, 2.0, 46, 52, () => WHITE);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aye_aye_hi;
},
function(){
const tarsier_hi = (() => {
  // メガネザル 12fps・24コマ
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

  // Tiny front-facing tarsier with COMICALLY HUGE glowing amber blinking eyes!
  const INK = hex("#1a141a");
  const rFur = ramp(["#3a2f28", "#58483c", "#7c6756", "#a08772", "#c2aa92", "#e2d0b8"], 9);
  const rCream = ramp(["#b8a28c", "#d8c4ac", "#f2e4ce", "#fffaf0"], 6);
  const rPink = ramp(["#8f5d58", "#ba827b", "#dba69e"], 5);
  const rAmber = ramp(["#6e3b0c", "#aa6216", "#de9422", "#f8c648", "#ffea92"], 8);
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
    const br = Math.sin(ph) * 2.0;
    const earBob = Math.sin(ph * 2) * 2.8;
    const blink = (t === 11 || t === 13) ? 0.42 : (t === 12 ? 0.10 : 1.0);

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 82, cy = 94 + br;

    // 1. Long slender curling naked tail with fluffy tuft tip!
    const tailPts = [];
    for (let s = 0; s <= 6; s++) {
      const u = s / 6;
      tailPts.push([cx + 16 + Math.sin(u * 3.1) * 40, cy + 40 - Math.pow(u, 1.3) * 38]);
    }
    tube(tailPts, u => u > 0.78 ? 3.2 : 2.0, 12, 5,
      (u, nx, ny, nz, x, y) => u > 0.78 ? pick(rFur, 0.35 + nz * 0.2, x, y) : pick(rPink, 0.55 + nz * 0.2, x, y));

    // 2. Small crouching furry torso & tucked knees
    ell(cx, cy + 18, 27.5, 24.5, 16, 20, (nx, ny, nz, x, y) => {
      if (Math.abs(nx) < 0.56 && ny > -0.22) return pick(rCream, clamp(0.76 - ny * 0.2 + nz * 0.16, 0, 1), x, y);
      return pick(rFur, clamp(0.50 - nx * 0.2 - ny * 0.4 + nz * 0.26, 0, 1), x, y);
    });
    ell(cx - 24, cy + 28, 12.0, 13.5, 18, 20, (nx, ny, nz, x, y) => pick(rFur, clamp(0.46 - ny * 0.32 + nz * 0.24, 0, 1), x, y));
    ell(cx + 24, cy + 28, 12.0, 13.5, 18, 20, (nx, ny, nz, x, y) => pick(rFur, clamp(0.46 - ny * 0.32 + nz * 0.24, 0, 1), x, y));

    // Long clinging padded fingers & toes!
    for (const side of [-1, 1]) {
      for (const fx of [-5, 0, 5]) {
        tube([[cx + side * 20 + fx, cy + 40], [cx + side * 20 + fx, 143]], r => 2.1, 34, 24, () => rCream[3]);
        ell(cx + side * 20 + fx, 143, 2.4, 2.0, 36, 24, () => rPink[3]);
        tube([[cx + side * 11 + fx * 0.7, cy + 25], [cx + side * 11 + fx * 0.7, cy + 31]], r => 1.8, 44, 25, () => rCream[3]);
      }
    }

    // 3. Delicate bat-like ridged ears twitching gently!
    for (const side of [-1, 1]) {
      const ex = cx + side * 37, ey = cy - 45 + earBob * (side < 0 ? 1 : -0.7);
      ell(ex, ey, 16.5, 19.5, 18, 30 + side, (nx, ny, nz, x, y) => {
        if (Math.hypot(nx, ny) < 0.65) {
          const ridge = Math.sin(ny * 10) < -0.5 ? -0.18 : 0;
          return pick(rPink, clamp(0.58 - ny * 0.2 + ridge, 0, 1), x, y);
        }
        return pick(rFur, clamp(0.46 - ny * 0.3 + nz * 0.22, 0, 1), x, y);
      });
    }

    // 4. Wide fluffy rounded head
    ell(cx, cy - 26, 40.0, 33.0, 22, 35, (nx, ny, nz, x, y) =>
      pick(rFur, clamp(0.50 - nx * 0.16 - ny * 0.42 + nz * 0.26, 0, 1), x, y));

    // 5. GIGANTIC iconic amber blinking ROUND TARSIER EYES (raised well above head z!)
    for (const side of [-1, 1]) {
      const ex = cx + side * 17.0, ey = cy - 27.5;
      if (blink < 0.25) {
        ell(ex, ey, 18.0, 16.0, 72, 40 + side, (nx, ny, nz, x, y) =>
          pick(rFur, clamp(0.44 - ny * 0.36 + nz * 0.25, 0, 1), x, y));
        for (let dx = -13; dx <= 13; dx++) put(Math.round(ex + dx), Math.round(ey + 2 + dx * dx * 0.015), 95, 42, INK);
      } else {
        ell(ex, ey, 19.0, 18.0, 68, 40 + side, () => INK);
        ell(ex, ey, 16.8, 16.2 * blink, 89, 42 + side, (nx, ny, nz, x, y) => {
          const d = Math.hypot(nx, ny);
          if (d < 0.42) return INK;
          const rad = Math.sin(Math.atan2(ny, nx) * 20) * 0.05;
          return pick(rAmber, clamp(0.68 - ny * 0.28 + nz * 0.22 - (d > 0.80 ? 0.24 : 0) + rad, 0, 1), x, y, 0.35);
        });
        ell(ex - 5.6, ey - 6.0 * blink, 3.8, 3.2, 110, 42 + side, () => WHITE);
        ell(ex + 5.6, ey + 5.0 * blink, 2.2, 1.8, 110, 42 + side, () => rAmber[6]);
      }
    }

    // 6. Tiny pink button nose & calm sweet smile
    ell(cx, cy - 9.0, 3.4, 2.2, 112, 45, () => rPink[3]);
    for (let dx = -6; dx <= 6; dx++) put(cx + dx, Math.round(cy - 3 + Math.abs(dx) * 0.15), 112, 46, INK);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tarsier_hi;
},
function(){
const honey_badger_hi = (() => {
  // ラーテル 12fps・24コマ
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

  // Bold fearless honey badger: crisp stark WHITE dorsal cape + jet-BLACK face/belly/legs + fierce bone digging claws!
  const INK = hex("#0f0f16");
  const rBlack = ramp(["#151720", "#222530", "#333846", "#4b5164", "#687086"], 8);
  const rWhite = ramp(["#8a92a2", "#b8c0ce", "#dce2ec", "#f2f5fa", "#ffffff"], 7);
  const rClaw = ramp(["#969080", "#cac3b0", "#eee8d6"], 4);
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

  function drawLeg(sx, sy, step, lift, zBase, part, dark) {
    const fx = sx + step, fy = 123 - lift;
    tube([[sx, sy], [fx, fy]], u => 9.0 - u * 1.4, zBase, part,
      (u, nx, ny, nz, x, y) => pick(rBlack, clamp((dark ? 0.25 : 0.48) - nx * 0.26 + nz * 0.24, 0, 1), x, y));
    ell(fx + 5, fy + 2, 8.6, 4.2, zBase + 0.5, part,
      (nx, ny, nz, x, y) => pick(rBlack, clamp((dark ? 0.25 : 0.46) - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    // Heavy bone digging claws!
    for (let k = 0; k < 3; k++) {
      tube([[fx + 10 - k * 1.8, fy + 1 + k], [fx + 17 - k * 1.8, fy + 3 + k]],
        r => 1.7 - r * 0.8, zBase + 1, part + 1, () => rClaw[dark ? 0 : 2]);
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
    const w = Math.sin(ph);
    const headBob = Math.sin(ph * 2) * 3.8;
    const by = 92 - Math.abs(w) * 2.4;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far legs marching
    drawLeg(54, by + 10, -w * 8.8, Math.max(0, -w) * 5.6, 8, 2, true);
    drawLeg(99, by + 10, w * 8.8, Math.max(0, w) * 5.6, 8, 4, true);

    // 2. Short proud upright tufted tail
    tube([[41, by - 2], [27, by - 14 + w * 2], [18, by - 21 + w * 3.2]], u => 6.8 - u * 1.4, 16, 10,
      (u, nx, ny, nz, x, y) => ny < -0.1 ? pick(rWhite, clamp(0.76 + nz * 0.16, 0, 1), x, y) : pick(rBlack, clamp(0.38 + nz * 0.2, 0, 1), x, y));

    // 3. Heavy muscular two-tone HONEY BADGER body!
    tube([
      [42, by],
      [69, by - 2],
      [96, by + 1],
      [114, by + 2 + headBob * 0.5]
    ], u => {
      if (u < 0.25) return 17.0 + u * 18;
      if (u < 0.72) return 21.8;
      return 21.0 - (u - 0.72) * 16;
    }, 20, 20, (u, nx, ny, nz, x, y) => {
      if (ny < -0.18) return pick(rWhite, clamp(0.74 - ny * 0.28 + nz * 0.16, 0, 1), x, y);
      if (ny < -0.02) return INK;
      return pick(rBlack, clamp(0.46 - ny * 0.36 + nz * 0.26, 0, 1), x, y);
    });

    // 4. Foreground sturdy swaggering legs!
    drawLeg(49, by + 10, w * 9.6, Math.max(0, w) * 6.0, 34, 30, false);
    drawLeg(95, by + 10, -w * 9.6, Math.max(0, -w) * 6.0, 35, 34, false);

    // 5. Low broad fearless head with crisp WHITE forehead cap & fierce black mask
    const hx = 119, hy = by + 2 + headBob;
    ell(hx, hy, 18.8, 14.5, 34, 40, (nx, ny, nz, x, y) => {
      if (ny < -0.32 && nx < 0.65) return pick(rWhite, clamp(0.78 - ny * 0.2 + nz * 0.14, 0, 1), x, y);
      return pick(rBlack, clamp(0.44 - ny * 0.32 + nz * 0.24, 0, 1), x, y);
    });
    ell(hx + 17, hy + 3.5, 9.0, 6.6, 36, 40, (nx, ny, nz, x, y) =>
      pick(rBlack, clamp(0.40 - ny * 0.3 + nz * 0.22, 0, 1), x, y));
    ell(hx + 24, hy + 2.2, 2.5, 1.8, 46, 42, () => INK);
    put(Math.round(hx + 20), Math.round(hy + 7), 46, 42, WHITE); // fierce fang glint
    ell(hx - 9, hy - 8, 4.6, 4.4, 46, 44, () => rBlack[2]);
    // Determined fearless bright-glinting eye
    ell(hx + 5.5, hy - 2.2, 3.0, 2.6, 48, 45, () => INK);
    put(Math.round(hx + 4.5), Math.round(hy - 3), 51, 45, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return honey_badger_hi;
},
function(){
const komodo_dragon_hi = (() => {
  // コモドドラゴン 12fps・24コマ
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

  // Bumpy osteoderm scale texture
  const scaleTex = (x, y) => {
    const gx = x * 0.28, gy = y * 0.30, row = Math.floor(gy);
    const fx = gx + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = gy - row - 0.5;
    const d = Math.hypot(cx, cy);
    return d > 0.46 ? -0.18 : 0.14 - cy * 0.22 - d * 0.1;
  };

  // Heavy dark gray-brown scaly Komodo dragon + flicking bright YELLOW forked tongue
  const INK = hex("#161218");
  const rScale = ramp(["#25211e", "#38322c", "#524a42", "#70665a", "#928776", "#b6aa95", "#d8cdb4"], 10);
  const rScaleD = ramp(["#1c1816", "#2b2622", "#3e3731", "#544c43"], 6);
  const rTongue = ramp(["#a8700a", "#e6b81c", "#ffd83a", "#fff48c"], 5);
  const rClaw = ramp(["#8e8676", "#c4bca8", "#eee8d6"], 4);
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

  function drawLeg(sx, sy, step, lift, zBase, part, dark) {
    const fx = sx + step, fy = 109 - lift;
    tube([[sx, sy], [sx + 4 + step * 0.5, sy + 9], [fx, fy]], u => 7.8 - u * 1.8, zBase, part,
      (u, nx, ny, nz, x, y) => pick(dark ? rScaleD : rScale, clamp(0.45 - ny * 0.4 + nz * 0.25 + scaleTex(x, y) * 0.5, 0, 1), x, y));
    ell(fx + 4, fy + 2, 7.6, 3.6, zBase + 0.5, part,
      (nx, ny, nz, x, y) => pick(dark ? rScaleD : rScale, clamp(0.42 - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    for (let k = 0; k < 3; k++) {
      tube([[fx + 8 - k * 1.8, fy + 1.5 + k], [fx + 14 - k * 1.8, fy + 3.5 + k]],
        r => 1.5 - r * 0.8, zBase + 1, part + 1, () => rClaw[dark ? 0 : 2]);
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
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const walk = Math.sin(ph);
    const tailW = Math.sin(ph - 0.9) * 6.0;
    const tongue = Math.max(0, Math.sin(ph * 2 + 0.55)) * 14.5;
    const by = 85 + Math.sin(ph * 2) * 1.4;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far legs
    drawLeg(61, by + 5, -walk * 5.6, Math.max(0, -walk) * 3.4, 8, 2, true);
    drawLeg(95, by + 5, walk * 5.6, Math.max(0, walk) * 3.4, 8, 4, true);

    // 2. Heavy muscular tail sweeping left
    tube([[54, by + 2], [35, by + 5 + tailW * 0.45], [16, by + 9 + tailW]],
      u => 11.2 * Math.pow(1 - u * 0.72, 1.0) + 1.4, 18, 15,
      (u, nx, ny, nz, x, y) => pick(rScale, clamp(0.46 - ny * 0.44 + nz * 0.26 + scaleTex(x, y) * 0.58, 0, 1), x, y));

    // 3. Heavy armored bumpy lizard torso & thick folded throat
    tube([[52, by], [75, by - 1], [96, by - 1], [112, by - 4]], u => {
      if (u < 0.35) return 12.8 + u * 8.6;
      if (u < 0.72) return 15.6;
      return 14.6 - (u - 0.72) * 13;
    }, 20, 20, (u, nx, ny, nz, x, y) =>
      pick(rScale, clamp(0.48 - ny * 0.46 + nz * 0.26 + scaleTex(x, y) * 0.65, 0, 1), x, y));

    // 4. Near sprawling muscular clawed legs
    drawLeg(55, by + 7, walk * 6.4, Math.max(0, walk) * 3.8, 34, 30, false);
    drawLeg(91, by + 5, -walk * 6.4, Math.max(0, -walk) * 3.8, 35, 34, false);

    // 5. Flicking bright YELLOW forked tongue!
    if (tongue > 2.2) {
      const tx0 = 131, ty0 = by + 1, wig = Math.sin(ph * 6) * 2.5;
      tube([[tx0, ty0], [tx0 + tongue * 0.5, ty0 + wig * 0.5], [tx0 + tongue, ty0 + wig]],
        () => 1.2, 40, 38, (u, nx, ny, nz, x, y) => pick(rTongue, 0.55 + u * 0.3, x, y, 0.3));
      tube([[tx0 + tongue, ty0 + wig], [tx0 + tongue + 5.5, ty0 + wig - 4.2]], () => 0.9, 40, 38, () => rTongue[3]);
      tube([[tx0 + tongue, ty0 + wig], [tx0 + tongue + 5.5, ty0 + wig + 4.2]], () => 0.9, 40, 38, () => rTongue[3]);
    }

    // 6. Broad heavy rectangular Komodo head!
    const hx = 114, hy = by - 4;
    tube([[hx - 2, hy], [hx + 19, hy + 2.8]], u => 9.6 - u * 3.0, 36, 40,
      (u, nx, ny, nz, x, y) => pick(rScale, clamp(0.48 - ny * 0.44 + nz * 0.28 + scaleTex(x, y) * 0.5, 0, 1), x, y));
    for (let x = Math.round(hx + 5); x <= Math.round(hx + 22); x++) put(x, Math.round(hy + 6.5), 48, 42, INK);
    ell(hx + 18, hy + 1.5, 1.7, 1.0, 48, 42, () => INK);
    ell(hx + 7.5, hy - 1.5, 2.5, 2.0, 48, 43, () => INK);
    put(Math.round(hx + 6.5), Math.round(hy - 2.2), 51, 43, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return komodo_dragon_hi;
},
function(){
const frilled_lizard_hi = (() => {
  // エリマキトカゲ 12fps・24コマ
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

  // Reddish-brown frilled lizard with HUGE flaring scalloped orange & crimson-spotted neck frill!
  const INK = hex("#1b1018");
  const rBody = ramp(["#4e2115", "#76331f", "#a34a2b", "#cb6638", "#e88f54", "#f8bf84"], 9);
  const rCream = ramp(["#ad8e6a", "#d6b88e", "#f4deba", "#fff5de"], 6);
  const rFrill = ramp(["#681716", "#a4261c", "#d84c20", "#f4882b", "#ffc24a", "#ffe992"], 10);
  const rMouth = ramp(["#661722", "#a22634", "#d44650"], 5);
  const WHITE = hex("#fffdf0");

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
    const flare = Math.sin(ph) * 0.14;
    const mouth = Math.max(0, Math.sin(ph - 0.3)) * 6.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 84, cy = 62;

    // 1. Long whip tail curving behind left
    tube([[73, 111], [48, 118], [24, 104], [15, 88]], u => 5.6 - u * 3.2, 12, 5,
      (u, nx, ny, nz, x, y) => pick(rBody, clamp(0.45 - ny * 0.35 + nz * 0.24, 0, 1), x, y));

    // 2. Upright slender hind legs & claws
    for (const [ox, dark] of [[-12, true], [16, false]]) {
      tube([[cx - 4 + ox, 104], [cx - 2 + ox + (ox > 0 ? 7 : -7), 121], [cx + ox, 134]],
        u => 5.0 - u * 1.2, dark ? 14 : 20, dark ? 8 : 9,
        (u, nx, ny, nz, x, y) => pick(rBody, clamp((dark ? 0.28 : 0.52) - ny * 0.3 + nz * 0.24, 0, 1), x, y));
      for (let k = -1; k <= 1; k++) {
        tube([[cx + ox, 134], [cx + ox + k * 6 + 2, 138]], r => 1.5 - r * 0.7, 19, dark ? 8 : 9, () => rCream[2]);
      }
    }

    // 3. Slender upright torso & outstretched threatening arms
    ell(cx, 97, 16.0, 22.0, 22, 20, (nx, ny, nz, x, y) =>
      nx > -0.22 && nx < 0.65 && ny > -0.4
        ? pick(rCream, clamp(0.70 - ny * 0.25 + nz * 0.2, 0, 1), x, y)
        : pick(rBody, clamp(0.50 - nx * 0.22 - ny * 0.38 + nz * 0.26, 0, 1), x, y));
    for (const side of [-1, 1]) {
      tube([[cx + side * 12, 86], [cx + side * 26, 97], [cx + side * 33, 104]],
        u => 3.6 - u * 0.8, 25, 22 + side,
        (u, nx, ny, nz, x, y) => pick(rBody, clamp((side < 0 ? 0.36 : 0.52) - ny * 0.3 + nz * 0.2, 0, 1), x, y));
      put(Math.round(cx + side * 35), 107, 26, 22 + side, rCream[2]);
      put(Math.round(cx + side * 37), 102, 26, 22 + side, rCream[2]);
    }

    // 4. HUGE ICONIC SCALLOPED ORANGE & CRIMSON-SPOTTED NECK FRILL!
    const rx = 47 + flare * 34;
    const ry = 40 + flare * 25;
    for (let dy = -Math.ceil(ry + 4); dy <= Math.ceil(ry + 4); dy++) {
      for (let dx = -Math.ceil(rx + 4); dx <= Math.ceil(rx + 4); dx++) {
        const ang = Math.atan2(dy, dx);
        const scallop = 1.0 + 0.088 * Math.cos(ang * 9);
        const r = Math.hypot(dx / rx, dy / ry);
        if (r > scallop) continue;
        const rib = Math.sin(ang * 9);
        const spot = (r > 0.44 && r < 0.85 && Math.abs(Math.sin(ang * 4.5 + r * 3.0)) > 0.82);
        let L = 0.56 + rib * 0.24 - (r > 0.82 ? 0.28 : 0) - (r < 0.42 ? 0.22 : 0);
        if (spot) L = 0.14;
        const z = 30 + rib * 4.5 + (1 - r) * 8;
        put(Math.round(cx + dx), Math.round(cy + dy), z, 30, pick(rFrill, clamp(L, 0, 1), cx + dx, cy + dy));
      }
    }

    // 5. Fierce lizard head framed in center of giant flaring frill!
    const hx = cx + 4, hy = cy + 1;
    if (mouth > 0.9) {
      ell(hx + 4.5, hy + 6 + mouth * 0.4, 10.5, 5.2 + mouth * 0.45, 42, 38,
        (nx, ny, nz, x, y) => pick(rMouth, clamp(0.45 + nz * 0.35, 0, 1), x, y));
      put(Math.round(hx), Math.round(hy + 10 + mouth * 0.5), 48, 39, rCream[3]);
      put(Math.round(hx + 9), Math.round(hy + 10 + mouth * 0.5), 48, 39, rCream[3]);
    }
    ell(hx + 1, hy - 2.5, 15.6, 11.4, 44, 40, (nx, ny, nz, x, y) =>
      pick(rBody, clamp(0.54 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    ell(hx + 7, hy + 1.2, 9.8, 6.2, 46, 40, (nx, ny, nz, x, y) =>
      pick(rBody, clamp(0.56 - ny * 0.36 + nz * 0.24, 0, 1), x, y));
    if (mouth <= 0.9) {
      for (let x = Math.round(hx); x <= Math.round(hx + 15); x++) put(x, Math.round(hy + 5), 55, 41, INK);
    }
    // Bright alert lizard eyes
    for (const ex of [hx - 6, hx + 9.5]) {
      ell(ex, hy - 6, 3.0, 2.6, 56, 42, () => INK);
      put(Math.round(ex - 1), Math.round(hy - 7), 59, 42, WHITE);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frilled_lizard_hi;
},
function(){
const green_iguana_hi = (() => {
  // イグアナ 12fps・24コマ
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

  const scaleTex = (x, y) => {
    const gx = x * 0.30, gy = y * 0.32, row = Math.floor(gy);
    const fx = gx + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = gy - row - 0.5;
    const d = Math.hypot(cx, cy);
    return d > 0.48 ? -0.16 : 0.12 - cy * 0.2 - d * 0.1;
  };

  // Vivid emerald-green iguana with tall comb dorsal spines, puffing dewlap & black-ringed tail
  const INK = hex("#141a18");
  const rGreen = ramp(["#154328", "#1d6a3b", "#28994f", "#45c465", "#7ee482", "#bbf8a8", "#e6ffcf"], 10);
  const rGreenD = ramp(["#10331e", "#17522e", "#21743f", "#349650"], 6);
  const rDew = ramp(["#9ab882", "#c6deac", "#e6f2cc", "#f8fde8"], 6);
  const rBand = ramp(["#142420", "#223832", "#345248"], 4);
  const rGold = ramp(["#b48a1c", "#ecc242", "#ffea88"], 4);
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

  function drawLeg(sx, sy, step, lift, zBase, part, dark) {
    const fx = sx + step, fy = 110 - lift;
    tube([[sx, sy], [sx + 4 + step * 0.5, sy + 11], [fx, fy]], u => 6.4 - u * 1.8, zBase, part,
      (u, nx, ny, nz, x, y) => pick(dark ? rGreenD : rGreen, clamp(0.48 - ny * 0.4 + nz * 0.25 + scaleTex(x, y) * 0.5, 0, 1), x, y));
    for (let k = -1; k <= 1; k++) {
      tube([[fx, fy], [fx + 7 + k * 2, fy + 2 + k]], r => 1.5 - r * 0.7, zBase + 1, part + 1, () => rDew[2]);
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
    const walk = Math.sin(ph);
    const wave = Math.sin(ph - 0.8) * 6.5;
    const dewlap = Math.max(0, Math.sin(ph)) * 8.2;
    const by = 82 + Math.sin(ph * 2) * 1.2;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far walking legs
    drawLeg(64, by + 7, -walk * 5.6, Math.max(0, -walk) * 3.2, 8, 2, true);
    drawLeg(102, by + 7, walk * 5.6, Math.max(0, walk) * 3.2, 8, 4, true);

    // 2. Tall comb-like dorsal crest spines from neck onto tail!
    for (let i = 0; i < 16; i++) {
      const u = i / 15;
      const sx = 35 + u * 78;
      const baseY = by - 10 - Math.sin(u * Math.PI * 0.85) * 4.2 + (u < 0.35 ? (0.35 - u) * 15 : 0);
      const h = 7.5 + Math.sin(u * Math.PI) * 7.8;
      tube([[sx, baseY + 2], [sx - h * 0.28, baseY - h]], r => 1.9 - r * 1.2, 18, 12,
        (r, nx, ny, nz, x, y) => pick(rGreen, clamp(0.58 + r * 0.34, 0, 1), x, y));
    }

    // 3. Long banded emerald tail rippling gracefully!
    tube([[60, by + 2], [36, by + 5 + wave * 0.5], [14, by + 10 + wave]],
      u => 9.6 * (1 - u * 0.78) + 1.2, 20, 15,
      (u, nx, ny, nz, x, y) => {
        if (Math.sin(x * 0.42) > 0.45 && u > 0.22) return pick(rBand, clamp(0.35 + nz * 0.35, 0, 1), x, y);
        return pick(rGreen, clamp(0.50 - ny * 0.44 + nz * 0.26 + scaleTex(x, y) * 0.45, 0, 1), x, y);
      });

    // 4. Emerald scaly torso & neck
    tube([[58, by], [82, by - 1], [104, by - 2], [119, by - 9]], u => {
      if (u < 0.35) return 11.4 + u * 8.6;
      if (u < 0.75) return 13.8;
      return 12.2 - (u - 0.75) * 9.0;
    }, 22, 20, (u, nx, ny, nz, x, y) => {
      if (ny > 0.52) return pick(rDew, clamp(0.72 + nz * 0.2, 0, 1), x, y);
      return pick(rGreen, clamp(0.52 - ny * 0.46 + nz * 0.26 + scaleTex(x, y) * 0.56, 0, 1), x, y);
    });

    // 5. Signature puffing throat DEWLAP fan under chin!
    const dx0 = 120, dy0 = by + 2, dRad = 10 + dewlap;
    for (let y = 0; y <= dRad; y++) {
      const v = y / dRad;
      const w = Math.sin(Math.pow(v, 0.7) * Math.PI) * (8.0 + dewlap * 0.42);
      for (let x = -w; x <= w; x++) {
        put(Math.round(dx0 + x), Math.round(dy0 + y), 24 + (1 - Math.abs(x / (w || 1))) * 5, 25,
          pick(rDew, clamp(0.76 - v * 0.24 + (x > 0 ? 0.12 : -0.06), 0, 1), dx0 + x, dy0 + y));
      }
    }

    // 6. Foreground emerald walking legs
    drawLeg(60, by + 7, walk * 6.2, Math.max(0, walk) * 3.6, 36, 30, false);
    drawLeg(97, by + 5, -walk * 6.2, Math.max(0, -walk) * 3.6, 37, 34, false);

    // 7. Proud Iguana head + iconic round golden subtympanic cheek shield!
    const hx = 123, hy = by - 11;
    tube([[hx - 2, hy], [hx + 16, hy + 2.8]], u => 9.2 - u * 4.0, 34, 40,
      (u, nx, ny, nz, x, y) => ny > 0.42
        ? pick(rDew, clamp(0.72 + nz * 0.2, 0, 1), x, y)
        : pick(rGreen, clamp(0.54 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    ell(hx + 3, hy + 5.5, 4.0, 3.8, 45, 42, (nx, ny, nz, x, y) => pick(rGold, 0.55 - ny * 0.2 + nz * 0.2, x, y, 0.4));
    for (let x = Math.round(hx + 5); x <= Math.round(hx + 19); x++) put(x, Math.round(hy + 5), 46, 43, INK);
    put(Math.round(hx + 16), Math.round(hy + 1.5), 46, 43, INK);
    ell(hx + 7, hy - 2.2, 2.5, 2.2, 46, 44, () => INK);
    put(Math.round(hx + 7), Math.round(hy - 2.2), 48, 44, rGold[1]);
    put(Math.round(hx + 6), Math.round(hy - 3.2), 49, 44, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return green_iguana_hi;
},
function(){
const jerboa_hi = (() => {
  // トビネズミ 12fps・20コマ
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

  // Tiny sandy-tan leaping jerboa: long bunny ears, giant hind legs, long black-and-white flag-tufted tail!
  const INK = hex("#1d141a");
  const rSand = ramp(["#634628", "#8e663b", "#b98a52", "#dcb070", "#f2d092", "#fce6bc"], 9);
  const rWhite = ramp(["#c8c4bc", "#e6e2da", "#f7f5f0", "#ffffff"], 6);
  const rPink = ramp(["#a86866", "#d4908c", "#ebb4b0"], 4);
  const rBlack = ramp(["#121018", "#26222c", "#423c48"], 4);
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
    const hop = 0.5 - 0.5 * Math.cos(ph);
    const lift = hop * 21.0;
    const cy = 90 - lift;
    const kick = hop * 14.5;
    const tailDrop = hop * 10 + Math.sin(ph * 2) * 3.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Long slender waving tail with dramatic BLACK & WHITE flag tuft!
    tube([
      [83, cy + 9],
      [60, cy + 14 + tailDrop * 0.4],
      [37, cy + 5 + tailDrop * 0.8],
      [27, cy - 7 + tailDrop]
    ], () => 2.2, 16, 10, (u, nx, ny, nz, x, y) => pick(rSand, 0.52 + nz * 0.2, x, y));
    ell(25, cy - 9 + tailDrop, 7.2, 5.2, 18, 12, (nx, ny, nz, x, y) => pick(rBlack, clamp(0.32 + nz * 0.3, 0, 1), x, y));
    ell(18, cy - 11 + tailDrop, 6.8, 5.0, 19, 13, (nx, ny, nz, x, y) => pick(rWhite, clamp(0.75 + nz * 0.2, 0, 1), x, y));

    // 2. Far giant jumping hind leg
    tube([[96, cy + 12], [83, cy + 28 + kick * 0.5], [108 + kick * 0.3, cy + 41 + kick * 0.55]],
      u => 4.0 - u * 1.0, 12, 6, (u, nx, ny, nz, x, y) => pick(rSand, clamp(0.32 + nz * 0.2, 0, 1), x, y));

    // 3. Tiny fluffy round cotton-ball torso!
    ell(101, cy, 20.5, 17.6, 20, 20, (nx, ny, nz, x, y) => {
      if (ny > 0.28 && nx > -0.22) return pick(rWhite, clamp(0.78 - ny * 0.16 + nz * 0.16, 0, 1), x, y);
      return pick(rSand, clamp(0.54 - nx * 0.2 - ny * 0.42 + nz * 0.26, 0, 1), x, y);
    });

    // 4. Foreground giant springy hind leg + long foot
    tube([[96, cy + 9], [85, cy + 28 + kick * 0.55], [112 + kick * 0.4, cy + 41 + kick * 0.55]],
      u => 4.8 - u * 1.3, 34, 26, (u, nx, ny, nz, x, y) => pick(rSand, clamp(0.54 - ny * 0.34 + nz * 0.26, 0, 1), x, y));
    tube([[110 + kick * 0.4, cy + 41 + kick * 0.55], [126 + kick * 0.4, cy + 41 + kick * 0.55]],
      () => 3.1, 35, 26, (u, nx, ny, nz, x, y) => pick(rWhite, clamp(0.76 - ny * 0.2 + nz * 0.2, 0, 1), x, y));

    // 5. Tiny tucked front paws
    ell(120, cy + 7, 3.6, 3.0, 38, 28, () => rWhite[4]);

    // 6. Huge bunny-like long EARS bouncing back on leap!
    const hx = 115, hy = cy - 10;
    const earTilt = hop * 6.0;
    for (const [ox, dark, z, p] of [[-8, true, 24, 30], [4, false, 36, 32]]) {
      tube([[hx + ox, hy - 7], [hx + ox - 6 - earTilt, hy - 32]], u => 6.0 - u * 0.9, z, p,
        (u, nx, ny, nz, x, y) => Math.abs(nx) < 0.46 && u > 0.18 && u < 0.86
          ? pick(rPink, 0.56 - u * 0.12, x, y, 0.4)
          : pick(rSand, clamp((dark ? 0.38 : 0.56) - ny * 0.2 + nz * 0.2, 0, 1), x, y));
    }

    // 7. Round cute head + pink button nose + huge glossy dark eye!
    ell(hx, hy, 14.5, 12.6, 38, 35, (nx, ny, nz, x, y) =>
      ny > 0.28 ? pick(rWhite, clamp(0.80 + nz * 0.16, 0, 1), x, y)
        : pick(rSand, clamp(0.56 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    ell(hx + 13.5, hy + 1.2, 2.2, 1.8, 52, 38, () => rPink[2]);
    ell(hx + 5.5, hy - 2.2, 3.6, 3.6, 52, 40, () => INK);
    put(Math.round(hx + 4.2), Math.round(hy - 3.5), 56, 40, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jerboa_hi;
},
function(){
const tasmanian_devil_hi = (() => {
  // タスマニアデビル 12fps・24コマ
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

  // Stocky jet-black Tasmanian devil with stark WHITE chest stripe, glowing rosy-red ears & snarling jaw!
  const INK = hex("#0f0d15");
  const rBlack = ramp(["#14141c", "#21222d", "#333645", "#4c5064", "#686e86"], 8);
  const rWhite = ramp(["#b8becb", "#dde2ea", "#f4f7fc", "#ffffff"], 6);
  const rRed = ramp(["#6b1d26", "#a83640", "#dc565e", "#f68e90", "#ffbaba"], 8);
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
    const bark = (0.5 + 0.5 * Math.sin(ph)) * 8.6;
    const earTwitch = (t >= 10 && t <= 14) ? -3.2 : 0;
    const tailWag = Math.sin(ph) * 5.0;
    const by = 92 - (bark > 3.5 ? 1.8 : 0);

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Thick short tail
    tube([[43, by + 5], [26, by + 9 + tailWag * 0.4], [14, by + 14 + tailWag]],
      u => 7.0 - u * 3.1, 14, 5, (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.32 - ny * 0.3 + nz * 0.2, 0, 1), x, y));

    // 2. Far sturdy legs
    tube([[56, by + 9], [56, 122]], () => 6.8, 12, 8, () => rBlack[1]);
    tube([[97, by + 9], [97, 122]], () => 6.8, 12, 9, () => rBlack[1]);

    // 3. Stocky muscular barrel-shaped jet-black body
    tube([[44, by + 2], [68, by - 2], [95, by - 2], [111, by]], u => {
      if (u < 0.3) return 15.8 + u * 18;
      if (u < 0.72) return 21.0;
      return 20.0 - (u - 0.72) * 18;
    }, 20, 20, (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.42 - ny * 0.48 + nz * 0.26, 0, 1), x, y));

    // Stark iconic WHITE chest chevron & tiny rump patch!
    ell(105, by + 11, 7.6, 8.2, 41, 22, (nx, ny, nz, x, y) => pick(rWhite, clamp(0.76 - ny * 0.2 + nz * 0.14, 0, 1), x, y));
    ell(51, by - 14, 4.2, 2.6, 40, 23, () => rWhite[4]);

    // 4. Foreground sturdy legs
    tube([[50, by + 9], [50, 123]], u => 7.2 - u * 0.8, 34, 26, (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.44 - nx * 0.25 + nz * 0.24, 0, 1), x, y));
    ell(55, 123, 7.4, 3.6, 34, 26, (nx, ny, nz, x, y) => pick(rBlack, 0.42 - ny * 0.2, x, y));
    tube([[92, by + 9], [91, 123]], u => 7.2 - u * 0.8, 35, 28, (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.46 - nx * 0.25 + nz * 0.24, 0, 1), x, y));
    ell(96, 123, 7.4, 3.6, 35, 28, (nx, ny, nz, x, y) => pick(rBlack, 0.42 - ny * 0.2, x, y));

    // 5. Stout head, glowing rosy-red ears & fierce snarling jaw!
    const hx = 117, hy = by - 2;
    ell(hx - 9, hy - 17 + earTwitch * 0.5, 8.2, 8.2, 26, 34, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.6 ? pick(rRed, 0.50 - ny * 0.2, x, y, 0.4) : pick(rBlack, 0.36, x, y));
    if (bark > 1.4) {
      ell(hx + 16, hy + 6 + bark * 0.35, 11.8, 5.2 + bark * 0.42, 30, 36, (nx, ny, nz, x, y) =>
        pick(rRed, clamp(0.32 + nz * 0.35, 0, 1), x, y));
    }
    // Lower jaw hinging open
    tube([[hx + 2, hy + 8], [hx + 25, hy + 9 + bark]], u => 6.4 - u * 1.8, 32, 38,
      (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.35 - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    if (bark > 1.8) {
      tube([[hx + 18, hy + 4 + bark * 0.8], [hx + 18, hy + 0.5 + bark * 0.8]], r => 1.3 - r * 0.7, 36, 39, () => WHITE);
      tube([[hx + 23, hy + 3.5 + bark * 0.8], [hx + 23, hy + 0.2 + bark * 0.8]], r => 1.3 - r * 0.7, 36, 39, () => WHITE);
    }
    // Upper skull & stubby snout
    ell(hx, hy - 1, 17.5, 14.2, 34, 40, (nx, ny, nz, x, y) => pick(rBlack, clamp(0.46 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    tube([[hx + 7, hy - 2], [hx + 26, hy + 1]], u => 8.6 - u * 3.0, 36, 40,
      (u, nx, ny, nz, x, y) => pick(rBlack, clamp(0.46 - ny * 0.4 + nz * 0.24, 0, 1), x, y));
    if (bark > 1.8) {
      tube([[hx + 16, hy + 4.5], [hx + 16, hy + 8]], r => 1.3 - r * 0.7, 45, 42, () => WHITE);
      tube([[hx + 22, hy + 4.5], [hx + 22, hy + 8]], r => 1.3 - r * 0.7, 45, 42, () => WHITE);
    } else {
      for (let x = Math.round(hx + 9); x <= Math.round(hx + 25); x++) put(x, Math.round(hy + 6.5), 45, 42, INK);
    }
    // Flushed rosy-red nose & iconic glowing near ear!
    ell(hx + 27, hy + 1.2, 2.8, 2.2, 46, 44, () => rRed[3]);
    ell(hx - 14, hy - 12 + earTwitch, 8.8, 8.2, 46, 46, (nx, ny, nz, x, y) =>
      Math.hypot(nx, ny) < 0.62 ? pick(rRed, bark > 2.8 ? 0.80 : 0.60 - ny * 0.2, x, y, 0.35) : pick(rBlack, 0.42, x, y));
    // Fierce gleaming dark eye
    ell(hx + 7, hy - 4.8, 2.8, 2.4, 50, 48, () => INK);
    put(Math.round(hx + 6), Math.round(hy - 5.5), 53, 48, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tasmanian_devil_hi;
},
function(){
const secretary_bird_hi = (() => {
  // ヘビクイワシ 12fps・24コマ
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

  // Regal secretary bird: crisp white & jet-black plumage, ultra-long stomping legs, red face, black quill crest!
  const INK = hex("#16121d");
  const rWhite = ramp(["#96a2b4", "#c0cbd8", "#dde4ed", "#f2f5fa", "#ffffff"], 8);
  const rBlack = ramp(["#151722", "#232634", "#383d50", "#545b72"], 6);
  const rRed = ramp(["#9c2f18", "#dc5426", "#f88a3e", "#ffb86c"], 6);
  const rLeg = ramp(["#7f604b", "#ae886c", "#d6b090", "#ebd0b4"], 6);
  const rBeak = ramp(["#9c9480", "#d0c8b0", "#eee8d6"], 4);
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
    const sway = Math.sin(ph) * 6.5;
    const stomp = Math.max(0, Math.sin(ph - 0.3)) * 12.8;
    const bob = Math.sin(ph * 2) * 1.4;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Long slender pinkish-tan legs (standing + high-step stomping!)
    tube([[74, 86 + bob], [71, 112], [71, 138]], () => 2.6, 14, 4, (r, nx, ny, nz, x, y) => pick(rLeg, 0.36 + nz * 0.2, x, y));
    tube([[71, 138], [80, 139]], () => 2.0, 14, 4, () => rLeg[2]);

    const kx = 87 + stomp * 0.6, ky = 109 - stomp * 0.3;
    const fx = 84 + stomp * 0.8, fy = 138 - stomp;
    tube([[84, 86 + bob], [kx, ky], [fx, fy]], () => 2.8, 22, 6, (r, nx, ny, nz, x, y) => pick(rLeg, 0.56 + nz * 0.22, x, y));
    tube([[fx, fy], [fx + 9, fy + 1]], () => 2.0, 22, 6, () => rLeg[4]);

    // 2. Iconic black feathered "cycling shorts" thighs!
    ell(74, 86 + bob, 8.2, 11.4, 18, 10, (nx, ny, nz, x, y) => pick(rBlack, clamp(0.32 + nz * 0.2, 0, 1), x, y));
    ell(84, 86 + bob, 8.2, 11.0, 26, 12, (nx, ny, nz, x, y) => pick(rBlack, clamp(0.45 - ny * 0.2 + nz * 0.22, 0, 1), x, y));

    // 3. Long black & white tail feathers sweeping back-left
    tube([[65, 76 + bob], [38, 86 + bob], [20, 97 + bob]], u => 6.2 - u * 3.0, 18, 16,
      (u, nx, ny, nz, x, y) => u > 0.68 ? pick(rBlack, 0.38, x, y) : pick(rWhite, clamp(0.66 - ny * 0.25 + nz * 0.2, 0, 1), x, y));
    tube([[65, 78 + bob], [29, 100 + bob]], () => 3.0, 20, 17,
      (u, nx, ny, nz, x, y) => pick(rWhite, clamp(0.76 + nz * 0.2, 0, 1), x, y));

    // 4. Noble crisp white body & folded silver-black wing!
    ell(78, 69 + bob, 21.5, 13.8, 22, 20, (nx, ny, nz, x, y) =>
      ny > 0.35 && nx < 0.2 ? pick(rBlack, 0.32, x, y) : pick(rWhite, clamp(0.72 - ny * 0.34 + nz * 0.16, 0, 1), x, y));
    ell(71, 69 + bob, 18.2, 9.6, 30, 24, (nx, ny, nz, x, y) =>
      nx < -0.25 || ny > 0.45 ? pick(rBlack, clamp(0.38 - ny * 0.2 + nz * 0.2, 0, 1), x, y)
        : pick(rWhite, clamp(0.62 - ny * 0.32 + nz * 0.2, 0, 1), x, y));

    // 5. Long proud slender white neck
    const hx = 96, hy = 33 + bob;
    tube([[91, 62 + bob], [94, 46 + bob], [hx, hy + 4]], u => 7.8 - u * 1.8, 28, 20,
      (u, nx, ny, nz, x, y) => pick(rWhite, clamp(0.72 + nx * 0.14 + nz * 0.16, 0, 1), x, y));

    // 6. Iconic radiating fan of 7 black quill feathers ("secretary pens")!
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const ang = -2.75 + u * 0.96;
      const len = 31 + (k & 1) * 7.5;
      const ex = hx - 6 + Math.cos(ang) * len - sway * (0.4 + u * 0.6);
      const ey = hy - 4 + Math.sin(ang) * len * 0.78 + Math.abs(sway) * 0.4;
      tube([[hx - 6, hy - 2], [ex, ey]], r => 1.5 + (r > 0.72 ? 1.4 : 0), 32 + k * 0.3, 30 + k,
        (r, nx, ny, nz, x, y) => pick(rBlack, clamp(0.34 + r * 0.15 + nz * 0.2, 0, 1), x, y));
    }

    // 7. Noble white head, vivid red-orange bare face mask & hooked eagle beak!
    ell(hx + 2, hy, 10.2, 8.6, 36, 40, (nx, ny, nz, x, y) => pick(rWhite, clamp(0.74 - ny * 0.28 + nz * 0.18, 0, 1), x, y));
    ell(hx + 7, hy + 0.5, 5.6, 4.4, 44, 41, (nx, ny, nz, x, y) => pick(rRed, clamp(0.58 - ny * 0.3 + nz * 0.22, 0, 1), x, y));
    tube([[hx + 11, hy], [hx + 20, hy + 3.2], [hx + 21, hy + 7.2]], u => 3.5 - u * 1.9, 43, 42,
      (u, nx, ny, nz, x, y) => pick(rBeak, clamp(0.60 - ny * 0.28 + nz * 0.2, 0, 1), x, y));
    ell(hx + 7, hy - 1.2, 2.2, 2.0, 49, 44, () => INK);
    put(Math.round(hx + 6.2), Math.round(hy - 2.0), 52, 44, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return secretary_bird_hi;
},
function(){
const hoopoe_hi = (() => {
  // ヤツガシラ 12fps・24コマ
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

  // Salmon-peach hoopoe bird, crisp black-and-white zebra wings, slender curved beak, fanning black-tipped crown crest!
  const INK = hex("#1b121a");
  const rPeach = ramp(["#6e3422", "#a85636", "#d67f52", "#efa97a", "#fad0a6", "#ffebcf"], 9);
  const rCrest = ramp(["#8b3c14", "#cb6222", "#ee8632", "#ffad52"], 6);
  const rBlack = ramp(["#15141c", "#26232e", "#3d3848"], 4);
  const rWhite = ramp(["#c8c4be", "#eae6df", "#ffffff"], 4);
  const rBill = ramp(["#423630", "#68564e", "#8f7a70"], 4);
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
    const open = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.sin(ph * 2) * 1.5;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 77, cy = 94 + bob;

    // 1. Slender gray legs & perched toes
    for (const [lx, z] of [[72, 16], [83, 18]]) {
      tube([[lx, 114], [lx + 2, 134]], () => 2.2, z, 5, () => rBill[1]);
      tube([[lx + 2, 134], [lx + 10, 135]], () => 1.5, z, 5, () => rBill[1]);
      tube([[lx + 2, 134], [lx - 3, 135]], () => 1.4, z, 5, () => rBill[1]);
    }

    // 2. Crisp black-and-white banded tail sweeping back-left
    tube([[59, cy + 5], [28, cy + 23]], u => 8.0 - u * 2.0, 18, 10,
      (u, nx, ny, nz, x, y) => u > 0.35 && u < 0.65
        ? pick(rWhite, clamp(0.75 + nz * 0.2, 0, 1), x, y)
        : pick(rBlack, clamp(0.32 + nz * 0.25, 0, 1), x, y));

    // 3. Plump salmon-peach body & neck
    ell(cx, cy, 25.5, 20.0, 20, 20, (nx, ny, nz, x, y) =>
      pick(rPeach, clamp(0.54 - ny * 0.44 + nz * 0.26, 0, 1), x, y));
    const hx = 97, hy = 60 + bob;
    tube([[90, 81 + bob], [hx, hy + 4]], u => 12.2 - u * 1.8, 22, 20,
      (u, nx, ny, nz, x, y) => pick(rPeach, clamp(0.54 - nx * 0.26 + nz * 0.24, 0, 1), x, y));

    // 4. Iconic bold black-and-white ZEBRA-STRIPED folded wing!
    ell(cx - 4, cy - 1, 24.0, 13.0, 34, 26, (nx, ny, nz, x, y) => {
      const band = (Math.floor((x - 42) / 5.8) & 1) === 0;
      const L = clamp(0.56 - ny * 0.36 + nz * 0.24, 0, 1);
      return band ? pick(rBlack, L * 0.72, x, y, 0.5) : pick(rWhite, L + 0.14, x, y, 0.4);
    });

    // 5. Iconic fanning BLACK-TIPPED ORANGE CROWN CREST!
    const numPlumes = 8;
    for (let k = 0; k < numPlumes; k++) {
      const u = k / (numPlumes - 1);
      const closedAng = -2.95 + u * 0.42;
      const openAng = -2.75 + u * 1.98;
      const ang = closedAng + (openAng - closedAng) * open;
      const len = 27 + Math.sin(u * Math.PI) * 12.5;
      const ex = hx + Math.cos(ang) * len;
      const ey = hy - 5 + Math.sin(ang) * len;
      tube([[hx + (u - 0.5) * 7, hy - 5], [ex, ey]], r => 3.8 - r * 0.8, 28 + k * 0.3, 30 + k,
        (r, nx, ny, nz, x, y) => {
          if (r > 0.78) return INK;
          if (r > 0.62) return WHITE;
          return pick(rCrest, clamp(0.56 + nz * 0.28 - ny * 0.2, 0, 1), x, y, 0.5);
        });
    }

    // 6. Head, slender downward-curved bill & bright eye!
    ell(hx, hy, 13.2, 11.4, 34, 40, (nx, ny, nz, x, y) =>
      pick(rPeach, clamp(0.56 - ny * 0.42 + nz * 0.26, 0, 1), x, y));
    tube([[hx + 9, hy], [hx + 31, hy + 4.5], [hx + 46, hy + 14]], u => 4.0 * (1 - u * 0.72) + 0.5, 36, 42,
      (u, nx, ny, nz, x, y) => pick(rBill, clamp(0.54 - ny * 0.35 + nz * 0.22, 0, 1), x, y));
    ell(hx + 5.5, hy - 2.2, 3.0, 2.8, 46, 45, () => INK);
    put(Math.round(hx + 4.5), Math.round(hy - 3.2), 49, 45, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hoopoe_hi;
}
]);
