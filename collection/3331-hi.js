window.pixelBatch("3331-hi",[
function(){
const frostnova_hi = (() => {
  // 極寒の氷結波紋　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const ICE = makeRamp(["#112142", "#22589c", "#449ee2", "#86d8fc", "#caf4ff", "#ffffff"], 12);
  const OUT_D = hex("#101e38"), OUT_L = hex("#2e62a0");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const exp = 0.65 + 0.35 * Math.sin(u * Math.PI);
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 86;
    const rx = 62 * exp, ry = 36 * exp;

    // 6-pointed sharp oblique radial ice crystal nova ring
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      const starMod = Math.pow(Math.abs(Math.cos(a * 3)), 3.0);
      const rM = 0.72 + starMod * 0.28;
      splat(cx + Math.cos(a) * rx * rM, cy + Math.sin(a) * ry * rM, 4.4, 0.78 + starMod * 0.30);
    }

    // 6 sharp crystal spike rays with chevron barbs
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j <= 30; j++) {
        const p = j / 30;
        const x = cx + ca * (9 + p * rx * 0.96);
        const y = cy + sa * (5.5 + p * ry * 0.96);
        splat(x, y, Math.max(0.9, (1 - p * 0.65) * 5.6), 1.04 - p * 0.24);
        if (j === 15 || j === 22) {
          const b1 = a + 0.52, b2 = a - 0.52;
          for (let b = 1; b <= 11; b += 2) {
            splat(x + Math.cos(b1) * b, y + Math.sin(b1) * b * 0.6, 1.35, 0.92 - b * 0.04);
            splat(x + Math.cos(b2) * b, y + Math.sin(b2) * b * 0.6, 1.35, 0.92 - b * 0.04);
          }
        }
      }
    }

    // Expanding thin white inner frost echo ring
    const ir = ((u + 0.25) % 1) * 0.85;
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      splat(cx + Math.cos(a) * rx * ir, cy + Math.sin(a) * ry * ir, 1.4, ir < 0.5 ? 1.06 : 0.86);
    }

    // Central frozen jewel star
    splat(cx, cy, 9.2, 1.15);

    // Floating white cold-mist specks peeling upward
    for (let i = 0; i < 14; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 14) + 0.2;
      const mx = cx + Math.cos(a) * (32 + sp * 22);
      const my = cy + Math.sin(a) * (18 + sp * 14) - sp * 27;
      splat(mx, my, 1.9 - sp * 0.6, 1.02 - sp * 0.35);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.20 && b > (v - 0.10) * 10.0) continue;
        const dv = clamp((v - 0.11) / 0.89 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = ICE[clamp(Math.floor(dv * (ICE.length - 0.001)), 0, ICE.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frostnova_hi;
},
function(){
const sleepbubbles_hi = (() => {
  // 眠りの夢泡エフェクト　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const PERI = hex("#626cba"), SKY = hex("#92b4f2"), LAV = hex("#c2acf8");
  const GLINT = hex("#e2f0ff"), WHITE = hex("#ffffff"), GOLD = hex("#fff0ae");
  const OUT_D = hex("#2f2654"), OUT_L = hex("#585a98");

  function disc(cx, cy, r, col) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy2 <= r2) buf[ro + x] = col;
      }
    }
  }
  function bubble(cx, cy, r, tint) {
    const ri = Math.ceil(r + 1);
    const rimCol = tint ? LAV : SKY;
    const bounceCol = tint ? SKY : LAV;
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      if (y < MIN || y > MAX) continue;
      const ro = y * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx);
        if (x < MIN || x > MAX) continue;
        const n = d / r;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        // Soft glossy translucent iridescent bubble (skip middle fill cleanly!)
        if (n > 0.87) {
          buf[ro + x] = (dx > 0.2 * r && dy > 0.2 * r) ? PERI : ((dx < -0.2 * r && dy < -0.2 * r) ? GLINT : rimCol);
        } else if (n > 0.72) {
          if (b < (n - 0.65) * 3.0) buf[ro + x] = (dx < 0 && dy < 0) ? GLINT : rimCol;
        } else if (dx < -r * 0.22 && dy < -r * 0.22 && n > 0.36 && n < 0.76) {
          const arc = Math.hypot(dx + r * 0.42, dy + r * 0.42) / (r * 0.32);
          if (arc < 0.88) buf[ro + x] = arc < 0.56 ? WHITE : GLINT;
        } else if (dx > r * 0.22 && dy > r * 0.28 && n > 0.46 && n < 0.76) {
          if (b < 0.68) buf[ro + x] = bounceCol;
        }
      }
    }
    // Crisp dark thin outer bubble contour (clean silhouette without messy interior outline!)
    for (let dy = -ri - 1; dy <= ri + 1; dy++) {
      const y = Math.round(cy + dy);
      if (y < MIN || y > MAX) continue;
      const ro = y * S;
      for (let dx = -ri - 1; dx <= ri + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r && d <= r + 1.05) {
          const x = Math.round(cx + dx);
          if (x < MIN || x > MAX) continue;
          if (!buf[ro + x]) buf[ro + x] = (dx < 0 || dy < 0) ? OUT_L : OUT_D;
        }
      }
    }
  }
  function star(cx, cy, big) {
    const ix = Math.round(cx), iy = Math.round(cy);
    disc(ix, iy, big ? 2.2 : 1.5, big ? WHITE : GOLD);
    if (big) {
      for (let k = -6; k <= 6; k++) {
        const col = Math.abs(k) < 3 ? GOLD : mixC(GLINT, SKY, 0.3);
        disc(ix + k, iy, 0.65, col);
        disc(ix, iy + k, 0.65, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    buf.fill(0);

    const bubs = [
      [54, 123, 46, -82, 21.0, 0, 0.22],
      [82, 128, 32, -86, 14.6, 1, 0.56],
      [41, 105, 36, -73, 12.6, 1, 0.80],
      [68, 114, 50, -78, 17.0, 0, 0.04],
      [50, 132, 27, -60, 10.4, 0, 0.40],
    ];
    for (let i = 0; i < bubs.length; i++) {
      const [bx, by, dx, dy, r, tint, off] = bubs[i];
      const bp = (u + off) % 1;
      const sway = Math.sin(bp * TAU + i * 1.4) * 7.2;
      const x = bx + dx * bp + sway, y = by + dy * bp;
      if (bp < 0.86) {
        const sc = bp < 0.12 ? 0.65 + (bp / 0.12) * 0.35 : 1.0;
        bubble(x, y, r * sc, tint);
      } else {
        const pp = (bp - 0.86) / 0.14;
        const sr = r * (0.85 + pp * 0.35);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          disc(x + Math.cos(a) * sr, y + Math.sin(a) * sr, 1.8 - pp * 0.6, pp < 0.5 ? WHITE : LAV);
        }
      }
    }

    const stars = [
      [36, 54, 1, 0.1], [118, 46, 1, 0.4], [105, 110, 0, 0.7],
      [32, 91, 0, 0.25], [78, 34, 1, 0.85], [128, 86, 0, 0.55], [92, 68, 0, 0.33]
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy0, big, off] = stars[i];
      const sp = (u * 2 + off) % 1;
      star(sx, sy0 + Math.sin(phase * 2 + i) * 4.5, big && sp < 0.68);
    }

    ctx.putImageData(frameData, 0, 0);
    // Copy buf directly into out (alpha 0 or 255)
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sleepbubbles_hi;
},
function(){
const confuseorbit_hi = (() => {
  // 混乱のくるくる星　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const GOLD = makeRamp(["#4f3012", "#a86e18", "#e8aa24", "#fed43a", "#fff288", "#fffff6"], 11);
  const OUT_D = hex("#362210"), OUT_L = hex("#7e561a");

  function disc(cx, cy, r, col) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy2 <= r2) buf[ro + x] = col;
      }
    }
  }
  function drawStar5(cx, cy, rOut, rIn, rot, frontGlow) {
    const ri = Math.ceil(rOut + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      if (y < MIN || y > MAX) continue;
      const ro = y * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut + 0.5) continue;
        const x = Math.round(cx + dx);
        if (x < MIN || x > MAX) continue;
        const a = Math.atan2(dy, dx) - rot;
        const sector = (((a % (TAU / 5)) + TAU / 5) % (TAU / 5)) / (TAU / 5);
        const tri = Math.abs(sector - 0.5) * 2;
        const maxR = rIn + (rOut - rIn) * Math.pow(1 - tri, 1.35);
        if (d > maxR) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const inner = d / maxR;
        let lv = frontGlow
          ? (inner < 0.55 ? 1.0 : 0.85 - inner * 0.14)
          : (0.74 - inner * 0.25 + (dx < 0 && dy < 0 ? 0.22 : (dx > 0 && dy > 0 ? -0.18 : 0)));
        if (inner > 0.86) lv -= 0.22;
        buf[ro + x] = GOLD[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 10.99), 1, 10)];
      }
    }
    if (frontGlow) {
      const fl = Math.round(rOut + 6);
      for (let k = -fl; k <= fl; k++) {
        const col = Math.abs(k) < rOut * 0.58 ? GOLD[10] : GOLD[8];
        disc(cx + k, cy, 0.85, col);
        disc(cx, cy + k, 0.85, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    buf.fill(0);

    const cx = 82, cy = 83, rx = 57, ry = 31;
    const tilt = -0.14, ct = Math.cos(tilt), st = Math.sin(tilt);
    function orbitPos(a) {
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
    }

    // Orbit ribbon
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * TAU;
      const [px, py] = orbitPos(a);
      const front = Math.sin(a) > 0;
      disc(px, py, front ? 2.5 : 1.7, front ? GOLD[3] : GOLD[2]);
      if (front || (i & 1) === 0) disc(px, py, front ? 1.2 : 0.85, front ? GOLD[8] : GOLD[6]);
    }

    // Trailing speed arcs behind each chasing star
    for (let k = 0; k < 3; k++) {
      const headA = phase + k * (TAU / 3);
      for (let j = 1; j <= 20; j++) {
        const lag = j / 20;
        const [tx, ty] = orbitPos(headA - lag * 0.72);
        disc(tx, ty, Math.max(0.9, (1 - lag) * 3.2), lag < 0.35 ? GOLD[10] : lag < 0.65 ? GOLD[8] : GOLD[5]);
      }
    }

    // 3 chasing 5-pointed stars sorted back-to-front
    const stars = [];
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const [sx, sy] = orbitPos(a);
      const depth = (Math.sin(a) + 1) * 0.5;
      stars.push({ sx, sy, depth, frontGlow: depth > 0.78, rot: a * 0.5 - Math.PI * 0.5 });
    }
    stars.sort((p, q) => p.sy - q.sy);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const rO = 12.2 + s.depth * 6.8;
      drawStar5(s.sx, s.sy, rO, rO * 0.44, s.rot, s.frontGlow);
    }

    // Dizzy sparkles
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const [sx, sy] = orbitPos(phase - i * 0.8);
      disc(sx, sy + (i % 2 ? -13 : 13) * (0.5 + sp * 0.5), 1.7 - sp * 0.5, sp < 0.5 ? GOLD[10] : GOLD[8]);
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return confuseorbit_hi;
},
function(){
const poisondrips_hi = (() => {
  // 滴る毒液エフェクト　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const PURP = makeRamp(["#220e34", "#4d1870", "#8a2eba", "#c462e8", "#f0c4ff"], 10);
  const LIME = makeRamp(["#1a4018", "#3ea42a", "#8ae834", "#e0ffa8"], 10);
  const SPEC = hex("#f4ffe4");
  const OUT_D = hex("#160c20"), OUT_L = hex("#45205c");

  function discFn(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 <= r2) fn(ro + x, x, y, dx / Math.max(1, r), dy / Math.max(1, r), Math.sqrt(d2) / Math.max(1, r));
      }
    }
  }
  function drop(cx, cy, r, tailH, greenMix) {
    const rp = greenMix ? LIME : PURP;
    const ti = Math.ceil(tailH);
    for (let j = 1; j <= ti; j += 2) {
      const v = j / Math.max(1, tailH);
      const w = r * (1 - v) * 0.72;
      if (w < 0.8) continue;
      discFn(cx, cy - j, w, (idx, x, y, nx) => {
        buf[idx] = rp[clamp(Math.floor((0.46 - nx * 0.25 + (1 - v) * 0.2) * 9.99), 1, 9)];
      });
    }
    discFn(cx, cy, r, (idx, x, y, nx, ny, d) => {
      const b = B4[((y & 3) << 2) | (x & 3)] / 16;
      if (Math.hypot(nx + 0.35, ny + 0.35) < 0.24) { buf[idx] = SPEC; return; }
      const lv = d > 0.86 ? 0.16 : clamp(0.62 - nx * 0.24 - ny * 0.28 + (1 - d) * 0.20 + (b - 0.5) * 0.09, 0.18, 0.96);
      buf[idx] = rp[Math.floor(lv * 9.99)];
    });
  }
  function bubble(cx, cy, r) {
    discFn(cx, cy, r, (idx, x, y, nx, ny, d) => {
      const b = B4[((y & 3) << 2) | (x & 3)] / 16;
      if (Math.hypot(nx + 0.36, ny + 0.36) < 0.24) { buf[idx] = SPEC; return; }
      const lv = d > 0.84 ? 0.16 : clamp(0.62 - nx * 0.24 - ny * 0.28 + (1 - d) * 0.22 + (b - 0.5) * 0.09, 0.18, 0.96);
      buf[idx] = PURP[Math.floor(lv * 9.99)];
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    buf.fill(0);

    const cx = 82;
    const swell = Math.sin(u * TAU) * 0.5 + 0.5;

    // Upper viscous swelling hanging poison blob
    for (let y = 21; y <= 55; y++) {
      const ro = y * S;
      for (let x = 40; x <= 124; x++) {
        const nx = (x - cx) / 38, ny = (y - 32) / 14.8;
        const dripSag = Math.exp(-nx * nx * 5.0) * (0.4 + swell * 0.75);
        const d = Math.hypot(nx, ny - dripSag * 0.55);
        if (d > 1.0) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const mix = (x - cx) > 12 && y > 30;
        const rp = mix ? LIME : PURP;
        const lv = d > 0.84 ? 0.22 : (y < 29 && Math.abs(x - 66) < 7 ? 0.98 : 0.62 - ny * 0.22 + (1 - d) * 0.18);
        buf[ro + x] = rp[clamp(Math.floor((lv + (b - 0.5) * 0.09) * 9.99), 1, 9)];
      }
    }

    // 3 staggered falling poison teardrops
    const drops = [[0, 0.00, 11.4, 19.5, 1], [-23, 0.38, 8.2, 13.8, 0], [25, 0.68, 8.6, 15.0, 1]];
    for (let i = 0; i < drops.length; i++) {
      const [ox, off, r, tail, green] = drops[i];
      const dp = (u + off) % 1;
      if (dp < 0.78) {
        const k = dp / 0.78;
        drop(cx + ox, 48 + k * k * 82, r * (0.9 + 0.15 * Math.sin(k * Math.PI)), tail * (0.8 + k * 0.6), green);
      }
    }

    // Bottom splashing toxic puddle cluster
    const pY = 132;
    for (let y = 120; y <= 143; y++) {
      const ro = y * S;
      for (let x = 36; x <= 128; x++) {
        const d = Math.hypot((x - cx) / 42, (y - pY) / 9.6);
        if (d > 1.0) continue;
        const green = Math.sin((x - cx) * 0.11 - phase) > 0.1;
        const rp = green ? LIME : PURP;
        buf[ro + x] = d > 0.78 ? rp[2] : rp[green ? 7 : 6];
      }
    }

    // 2 popping purple bubbles at bottom
    const b1p = (u * 2 + 0.1) % 1;
    if (b1p < 0.75) bubble(cx - 23, pY - 4 - b1p * 9, 5.0 + Math.sin(b1p * Math.PI) * 6.4);
    else {
      const pp = (b1p - 0.75) / 0.25;
      discFn(cx - 27 - pp * 5, pY - 14, 1.8, (i) => { buf[i] = PURP[8]; });
      discFn(cx - 18 + pp * 5, pY - 14, 1.8, (i) => { buf[i] = SPEC; });
    }
    const b2p = (u * 2 + 0.6) % 1;
    if (b2p < 0.75) bubble(cx + 25, pY - 4 - b2p * 9, 4.6 + Math.sin(b2p * Math.PI) * 6.0);
    else {
      const pp = (b2p - 0.75) / 0.25;
      discFn(cx + 20 - pp * 5, pY - 12, 1.8, (i) => { buf[i] = LIME[8]; });
      discFn(cx + 30 + pp * 5, pY - 12, 1.8, (i) => { buf[i] = SPEC; });
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poisondrips_hi;
},
function(){
const burnsparks_hi = (() => {
  // 燃え移る火傷炎　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const FIRE = makeRamp(["#3e0f10", "#8e1816", "#d22e16", "#f46e18", "#feb426", "#ffe45c", "#fffacc"], 13);
  const OUT_D = hex("#2e0e10"), OUT_L = hex("#6e1a16");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function drawFlamelet(bx, by, h, baseW, sway, ph) {
    splat(bx, by - baseW * 0.45, baseW, 0.96);
    splat(bx - 1.0, by - baseW * 0.35, baseW * 0.50, 1.15);
    const st = Math.ceil(h * 0.55);
    for (let j = 0; j <= st; j++) {
      const v = j / Math.max(1, st);
      const y = by - baseW * 0.5 - v * h;
      const x = bx + Math.sin(v * 5.2 - ph * 2) * sway * v;
      const hw = baseW * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.85) continue;
      splat(x, y, hw, 0.98 - v * 0.58);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    drawFlamelet(43, 130, 58 + Math.sin(phase * 2 + 0.2) * 16, 17.5, -9.2, phase + 0.3);
    drawFlamelet(121, 126, 51 + Math.cos(phase * 2 + 1.0) * 14, 16.5, 9.6, phase + 2.1);
    drawFlamelet(82, 137, 78 + Math.sin(phase * 2 + 2.2) * 18, 22.5, 8.2, phase + 1.2);

    const embers = [[-37, 78, 46, 0.08], [-14, 64, 44, 0.42], [14, 59, 41, 0.74], [39, 73, 44, 0.26], [0, 50, 32, 0.58], [-50, 96, 41, 0.88], [46, 92, 36, 0.16], [-24, 52, 30, 0.66]];
    for (let i = 0; i < embers.length; i++) {
      const [ox, y0, h, off] = embers[i];
      const ep = (u * 2 + off) % 1;
      splat(82 + ox + Math.sin(ep * TAU + i) * 5.8, y0 - ep * h, 2.3 - ep * 1.0, 1.02 - ep * 0.48);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.20 && b > (v - 0.10) * 10.0) continue;
        const dv = clamp((v - 0.11) / 0.89 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = FIRE[clamp(Math.floor(dv * (FIRE.length - 0.001)), 0, FIRE.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return burnsparks_hi;
},
function(){
const stunbolts_hi = (() => {
  // 痺れの電撃スパーク　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const YEL = makeRamp(["#422a0d", "#9a5e12", "#e8a81c", "#feda34", "#fff696", "#ffffff"], 12);
  const OUT_D = hex("#241a10"), OUT_L = hex("#6c4b14");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.36 + 0.64 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function bolt(pts, rBase, active) {
    const sc = pts.length - 1;
    for (let i = 0; i < sc; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
      for (let j = 0; j <= d; j++) {
        const p = j / d, u = (i + p) / sc;
        const taper = 0.52 + 0.68 * Math.sin(u * Math.PI);
        splat(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, Math.max(0.85, rBase * taper), active ? 1.15 : 0.68);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = (t / 3) | 0;
    val.fill(0);
    buf.fill(0);

    // 3 sharp jagged mini lightning bolts snapping alternately
    const a1 = (step % 3) !== 2, j1 = Math.sin(step * 2.1) * 5.6;
    bolt([[30, 35], [52 + j1, 47], [38 - j1, 66], [64, 80]], a1 ? 4.4 : 2.6, a1);

    const a2 = ((step + 1) % 3) !== 2, j2 = Math.cos(step * 2.5) * 5.6;
    bolt([[134, 34], [112 + j2, 52], [126 - j2, 68], [103, 84]], a2 ? 4.4 : 2.6, a2);

    const a3 = ((step + 2) % 3) !== 2, j3 = Math.sin(step * 3.1 + 1) * 6.0;
    bolt([[40, 112], [66, 100 + j3], [89, 126 - j3], [119, 105]], a3 ? 4.6 : 2.8, a3);

    // Subtle connecting crackling arc
    bolt([[64, 80], [82 + Math.sin(step * 2.7) * 5.8, 70], [103, 84]], 2.0, (step & 1) === 0);

    // Twinkling white spark cross specks
    const sparks = [[27, 71], [80, 27], [137, 75], [57, 132], [110, 130], [80, 96], [50, 27], [119, 25]];
    for (let i = 0; i < sparks.length; i++) {
      if (((step + i) % 3) >= 2) continue;
      const [sx, sy] = sparks[i];
      splat(sx, sy, 2.2, 1.18);
      if (((step + i) & 1) === 0) {
        for (let k = -5; k <= 5; k++) {
          splat(sx + k, sy, 0.75, 1.0 - Math.abs(k) * 0.08);
          splat(sx, sy + k, 0.75, 1.0 - Math.abs(k) * 0.08);
        }
      }
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.21 && b > (v - 0.11) * 10.0) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = YEL[clamp(Math.floor(dv * (YEL.length - 0.001)), 0, YEL.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stunbolts_hi;
},
function(){
const speedafterimage_hi = (() => {
  // 加速の疾風リング　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const WIND = makeRamp(["#112442", "#2466a8", "#4eb2ec", "#a4e4ff", "#ffffff"], 11);
  const OUT_D = hex("#10223a"), OUT_L = hex("#2e66a2");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function windRing(cx, cy, rx, ry, thick) {
    const segs = 120;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const cs = Math.cos(a), sn = Math.sin(a);
      splat(cx + cs * rx, cy + sn * ry, thick, cs > 0 ? 1.06 : 0.72);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    val.fill(0);
    buf.fill(0);

    const cy = 82;

    // Sharp horizontal white & cyan speed lines racing right -> left
    const lines = [
      [34, 46, 0.05], [52, 60, 0.42], [70, 50, 0.78], [87, 64, 0.18],
      [105, 55, 0.60], [126, 44, 0.88], [42, 38, 0.30], [116, 42, 0.70]
    ];
    for (let i = 0; i < lines.length; i++) {
      const [y, len, off] = lines[i];
      const lp = (u * 2 + off) % 1;
      const xR = 144 - lp * 96, xL = xR - len;
      const xa = Math.max(16, Math.round(xL)), xb = Math.min(148, Math.round(xR));
      for (let x = xa; x <= xb; x += 2) {
        const p = (x - xL) / len;
        splat(x, y, p > 0.7 ? 1.3 : 0.9, 0.46 + p * 0.64);
      }
    }

    // 3 perspective vertical oval wind rings rushing backward right -> left
    const rings = [];
    for (let k = 0; k < 3; k++) {
      const rp = (u + k / 3) % 1;
      rings.push({ cx: 114 - rp * 76, rx: 24 - rp * 9.2, ry: 52.5 - rp * 19.5, thick: 4.8 - rp * 1.9 });
    }
    rings.sort((a, b) => a.cx - b.cx);
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      windRing(r.cx, cy, r.rx, r.ry, r.thick);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.21 && b > (v - 0.11) * 10.0) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = WIND[clamp(Math.floor(dv * (WIND.length - 0.001)), 0, WIND.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return speedafterimage_hi;
},
function(){
const drainlink_hi = (() => {
  // 生命吸収の光線　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const CRIM = makeRamp(["#380a16", "#7a1226", "#c6203a", "#f4586c", "#ffb2bc", "#fffff8"], 12);
  const OUT_D = hex("#2a0a14"), OUT_L = hex("#6e1a2e");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function beamY(p, ph) {
    return 82 + Math.sin(p * 8.5 + ph * 2) * 12.0 * Math.sin(p * Math.PI);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    // Wavy crimson energy tether linking right node -> left drain node
    for (let i = 0; i <= 115; i++) {
      const p = i / 115;
      const x = 32 + p * 105;
      const y = beamY(p, phase);
      const w = 4.2 + Math.sin(p * Math.PI) * 2.0 + Math.sin(p * 12 + phase * 3) * 1.0;
      splat(x, y, w, 0.72);
    }

    // Secondary spiraling strand
    for (let i = 0; i <= 90; i++) {
      const p = i / 90;
      const x = 32 + p * 105;
      const y = beamY(p, phase) + Math.cos(p * 10 + phase * 3) * 14.8 * Math.sin(p * Math.PI);
      splat(x, y, 1.8, p < 0.4 ? 0.94 : 0.76);
    }

    // 5 bright red life orbs flowing right -> left
    for (let k = 0; k < 5; k++) {
      const op = (u + k / 5) % 1;
      const p = 1 - op;
      const x = 32 + p * 105, y = beamY(p, phase);
      const r = 6.2 + (op > 0.65 ? (op - 0.65) * 5.8 : 0);
      splat(x, y, r, 1.12);
    }

    // Right source node
    splat(134, 82, 9.6, 0.92);
    splat(133, 82, 4.4, 1.18);

    // Left pulsing absorption core node + flare cross
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 5), 1.6);
    const lr = 17.8 + pulse * 6.8;
    splat(36, 82, lr, 0.96);
    splat(35, 82, lr * 0.52, 1.24);
    const fl = Math.round(12 + pulse * 10);
    for (let k = -fl; k <= fl; k++) {
      const p = Math.abs(k) / fl;
      splat(36 + k, 82, Math.max(0.75, 1.9 * (1 - p * 0.7)), 1.12 - p * 0.4);
      splat(36, 82 + k, Math.max(0.75, 1.9 * (1 - p * 0.7)), 1.12 - p * 0.4);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.21 && b > (v - 0.11) * 10.0) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = CRIM[clamp(Math.floor(dv * (CRIM.length - 0.001)), 0, CRIM.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drainlink_hi;
},
function(){
const charmhearts_hi = (() => {
  // 魅了の桃色ハート波　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const PINK = makeRamp(["#6e1c3e", "#bc3060", "#ee5c90", "#ffa2c6", "#ffdaec", "#ffffff"], 12);
  const OUT_D = hex("#4c142c"), OUT_L = hex("#962c56");

  function disc(cx, cy, r, col) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy2 <= r2) buf[ro + x] = col;
      }
    }
  }
  function drawHeart(cx, cy, scale) {
    const ri = Math.ceil(scale * 1.4 + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      if (y < MIN || y > MAX) continue;
      const ny = -dy / scale + 0.16, ny2 = ny * ny, ro = y * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const x = Math.round(cx + dx);
        if (x < MIN || x > MAX) continue;
        const nx = dx / scale, nx2 = nx * nx;
        const p = nx2 + ny2 - 1;
        const v = p * p * p - nx2 * ny2 * ny;
        if (v > 0) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        // Glossy pillowy 3D heart shading
        let lv = 0.56 - nx * 0.24 + ny * 0.20 + Math.min(0.24, -v * 0.22);
        if (v > -0.26) lv += nx < 0 && ny > 0.1 ? 0.24 : -0.26;
        buf[ro + x] = PINK[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 11.99), 1, 11)];
      }
    }
    // Glossy specular twin shine on upper-left lobe
    const hx = cx - scale * 0.44, hy = cy - scale * 0.36;
    disc(hx, hy, Math.max(1.2, scale * 0.14), PINK[11]);
    if (scale >= 12) {
      disc(hx + scale * 0.16, hy - scale * 0.12, scale * 0.09, PINK[11]);
      disc(hx - scale * 0.06, hy + scale * 0.20, scale * 0.06, PINK[10]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    buf.fill(0);

    const hearts = [
      [80, 128, 82, 21.0, 10.5, 0.28],
      [46, 132, 86, 14.8, -8.0, 0.62],
      [114, 123, 78, 13.4, 8.0, 0.02],
    ];
    for (let i = 0; i < hearts.length; i++) {
      const [bx, by, h, sc, sway, off] = hearts[i];
      const hp = (u + off) % 1;
      const hx = bx + Math.sin(hp * TAU + i * 1.4) * sway;
      const hy = by - hp * h;
      const pop = hp < 0.12 ? 0.65 + (hp / 0.12) * 0.35 : hp > 0.86 ? 1.0 - (hp - 0.86) / 0.14 * 0.55 : 1.0;
      drawHeart(hx, hy, sc * pop);
    }

    // Sweet floating light motes & cross sparkles
    const motes = [[32, 105, 64, 0.12], [128, 110, 66, 0.44], [64, 114, 82, 0.72], [98, 118, 80, 0.32], [41, 73, 41, 0.84], [119, 78, 46, 0.56]];
    for (let i = 0; i < motes.length; i++) {
      const [x, y0, h, off] = motes[i];
      const mp = (u + off) % 1;
      const mx = x + Math.sin(phase * 2 + i) * 3.6, my = y0 - mp * h;
      disc(mx, my, 1.9 - mp * 0.5, mp < 0.5 ? PINK[11] : PINK[9]);
      if (i < 3 && mp < 0.58) {
        for (let k = -4; k <= 4; k++) {
          disc(mx + k, my, 0.65, PINK[8]);
          disc(mx, my + k, 0.65, PINK[8]);
        }
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return charmhearts_hi;
},
function(){
const fearwave_hi = (() => {
  // 威圧の暗黒波　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const DREAD = makeRamp(["#0f060d", "#240c16", "#761222", "#c61c2e", "#f43a44", "#ffa49e"], 11);
  const OUT_D = hex("#0e050b"), OUT_L = hex("#58101c");

  function disc(cx, cy, r, col) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy2 <= r2) buf[ro + x] = col;
      }
    }
  }
  function jaggedRing(cx, cy, baseR, amp, teeth, thick, rot, cDark, cMid, cHi) {
    const segs = 260;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const saw = Math.abs(Math.sin((a + rot) * teeth * 0.5)) * 2 - 1;
      const r = baseR + saw * amp;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      disc(x, y, thick, cDark);
      disc(x, y, Math.max(0.85, thick * 0.62), cMid);
      if (saw > 0.35) disc(x, y, Math.max(0.65, thick * 0.28), cHi);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const trem = Math.sin(phase * 6) * 1.6;
    buf.fill(0);

    const cx = 82 + trem, cy = 82;

    // 3 menacing jagged crimson & black concentric waves pulsing outward
    const rings = [0, 0.33, 0.66];
    for (let k = 0; k < rings.length; k++) {
      const rp = (u + rings[k]) % 1;
      const r = 15 + rp * 40;
      const thick = 5.4 * (1 - rp * 0.42);
      const amp = 4.6 + rp * 2.5;
      jaggedRing(cx, cy, r, amp, 12, thick, k * 0.25 + (k % 2 ? 0.1 : -0.1) * Math.sin(phase * 2), DREAD[1], rp < 0.55 ? DREAD[6] : DREAD[4], rp < 0.45 ? DREAD[10] : DREAD[8]);
    }

    // Outer static jagged dark silhouette anchor spikes
    jaggedRing(cx, cy, 50, 5.8, 12, 2.7, phase * 0.125, DREAD[1], DREAD[6], DREAD[8]);

    // Central dark oppressive pulsing heart core
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    const cr = 14.2 + pulse * 3.2;
    for (let dy = -Math.ceil(cr); dy <= Math.ceil(cr); dy++) {
      const ro = Math.round(cy + dy) * S;
      for (let dx = -Math.ceil(cr); dx <= Math.ceil(cr); dx++) {
        const d = Math.hypot(dx, dy) / cr;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const lv = d > 0.72 ? 0.62 : 0.12 + (1 - d) * 0.08;
        buf[ro + x] = DREAD[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 10.99), 0, 10)];
      }
    }
    // Sinister crimson glare eye slit across center
    for (let k = -6; k <= 6; k++) disc(cx + k, cy, Math.abs(k) < 2 ? 1.4 : 0.85, Math.abs(k) < 2 ? DREAD[10] : DREAD[8]);

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fearwave_hi;
}
]);
