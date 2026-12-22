window.pixelBatch("3311-hi",[
function(){
const firecircle_hi = (() => {
  // 業火の魔法陣　12fps・48コマ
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
  const FIRE = makeRamp(["#380f10", "#7c1812", "#c42b14", "#f06816", "#fdb024", "#ffe458", "#fff7b4", "#fffff4"], 14);
  const OUT_D = hex("#2a0c0e"), OUT_L = hex("#6c1c14");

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
  function ellipseRing(cx, cy, rx, ry, thick, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const invRx = 1 / rx, invRy = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * invRy, ny2 = ny * ny, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * invRx;
        const dist = Math.abs(Math.sqrt(nx * nx + ny2) - 1.0) * ry;
        if (dist <= thick) {
          const h = heat * (0.32 + 0.68 * (1 - dist / thick));
          const i = ro + x;
          if (h > val[i]) val[i] = h;
        }
      }
    }
  }
  function drawFlame(bx, by, h, wBase, sway, ph, bias) {
    const st = Math.ceil(h * 0.55);
    for (let j = 0; j <= st; j++) {
      const v = j / Math.max(1, st);
      const y = by - v * h;
      const x = bx + Math.sin(v * 5.2 - ph * 2) * sway * v;
      const hw = wBase * (1 - v * 0.80);
      if (hw < 0.7) continue;
      splat(x, y, hw, (0.95 - v * 0.58) + bias);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 99;
    const rx = 61, ry = 35;

    // Outer molten crimson & gold double rings
    ellipseRing(cx, cy, rx, ry, 4.5, 0.88);
    ellipseRing(cx, cy, 46.5, 26.8, 3.0, 0.82);

    // 8 glowing flame crest diamonds around rim
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      const gx = cx + Math.cos(a) * 53.8, gy = cy + Math.sin(a) * 31.0;
      splat(gx, gy, 3.6, pulse > 0.45 ? 1.04 : 0.86);
      splat(gx, gy - 3.0, 1.8, 0.72);
    }

    // Back-half swirling flame tongues
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      if (Math.sin(a) >= 0) continue;
      drawFlame(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 25 + 12 * Math.sin(phase * 3 + k * 1.4), 6.8, 4.6 * Math.cos(a), phase + k * 0.8, 0.04);
    }

    // Central pulsing 8-pointed flaming sun crest
    for (let k = 0; k < 8; k++) {
      const a = k * (TAU / 8) + phase * 0.5;
      const len = (k % 2 === 0 ? 31 : 20.5) * (0.9 + 0.14 * pulse);
      for (let j = 0; j <= 16; j++) {
        const p = j / 16;
        splat(cx + Math.cos(a) * p * len, cy + Math.sin(a) * p * len * 0.58, Math.max(0.9, (1 - p * 0.85) * 5.6), 1.02 - p * 0.48);
      }
    }
    splat(cx, cy, 10 + pulse * 3.5, 1.18);

    // Front-half flame tongues
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      if (Math.sin(a) < 0) continue;
      drawFlame(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 27 + 11 * Math.sin(phase * 3 + k * 1.7), 7.2, -4.0 * Math.cos(a), phase + k * 0.6, 0.08);
    }

    // Rising embers
    for (let i = 0; i < 12; i++) {
      const ep = (u * 2 + i * 0.17) % 1;
      const a = i * 1.1 + ep * 0.6;
      splat(cx + Math.cos(a) * (27 + (i % 3) * 14), cy - 14 - ep * 56, 2.2 - ep * 0.9, 1.04 - ep * 0.42);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.19 && b > (v - 0.10) * 10.0) continue;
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
return firecircle_hi;
},
function(){
const holybarrier_hi = (() => {
  // 聖光のドーム結界　12fps・48コマ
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
  const GOLD = makeRamp(["#5c3c18", "#a87924", "#e0b346", "#f8da7c", "#fff0b4", "#fffbe4", "#ffffff"], 12);
  const OUT_D = hex("#452d14"), OUT_L = hex("#8a6428");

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    buf.fill(0);

    const cx = 82, baseY = 123, rx = 61, domeH = 77, baseRy = 17.5;

    // Translucent semi-circular golden dome with Bayer dithered fresnel + gliding meridian light bands
    for (let y = Math.floor(baseY - domeH); y <= Math.ceil(baseY + baseRy); y++) {
      const ny = (baseY - y) / domeH;
      const ro = y * S;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (y < baseY) {
          const dDome = Math.hypot(nx, ny);
          if (dDome > 1.0) continue;
          const chord = Math.sqrt(Math.max(0.01, 1 - ny * ny));
          const lon = Math.asin(clamp(nx / chord, -1, 1));
          const band1 = Math.sin(lon * 2.5 - phase * 2);
          const band2 = Math.sin(lon * 2.5 + phase * 2);
          const latLine = Math.abs(ny - 0.34) < 0.02 || Math.abs(ny - 0.66) < 0.02;
          if (dDome > 0.93) {
            buf[ro + x] = ny > 0.52 || nx < -0.35 ? GOLD[10] : GOLD[3];
          } else if (dDome > 0.85) {
            buf[ro + x] = GOLD[clamp(Math.floor((0.68 + 0.25 * (ny - nx * 0.3)) * 11), 2, 11)];
          } else if (band1 > 0.72) {
            buf[ro + x] = band1 > 0.86 ? GOLD[11] : GOLD[9];
          } else if (band2 > 0.82 && b < 0.72) {
            buf[ro + x] = GOLD[8];
          } else if (latLine && b < 0.48) {
            buf[ro + x] = GOLD[7];
          } else if (dDome > 0.70) {
            const dens = (dDome - 0.65) * 2.0;
            if (b < dens * 0.55) buf[ro + x] = GOLD[5 + (ny > 0.5 ? 2 : 0)];
          } else if (ny > 0.72 && b < (ny - 0.66) * 1.4) {
            buf[ro + x] = GOLD[8];
          } else if (nx < -0.15 && nx > -0.52 && ny > 0.28 && ny < 0.76 && Math.abs(dDome - 0.62) < 0.08 && b < 0.55) {
            buf[ro + x] = GOLD[10];
          }
        } else {
          const dBase = Math.hypot(nx, (y - baseY) / baseRy);
          if (dBase > 1.0) continue;
          if (dBase > 0.84) buf[ro + x] = dBase > 0.94 ? GOLD[2] : GOLD[7];
          else if (dBase > 0.55 && b < 0.35) buf[ro + x] = GOLD[5];
        }
      }
    }

    // Back-half inner seal rim for depth
    for (let i = 0; i <= 140; i++) {
      const a = Math.PI + (i / 140) * Math.PI;
      const ex = cx + Math.cos(a) * rx, ey = baseY + Math.sin(a) * baseRy;
      if ((i & 1) === 0) disc(ex, ey, 1.0, GOLD[5]);
    }

    // Crisp outer golden dome arch frame
    for (let i = 0; i <= 180; i++) {
      const a = Math.PI + (i / 180) * Math.PI;
      const ax = cx + Math.cos(a) * rx, ay = baseY + Math.sin(a) * domeH;
      disc(ax, ay, 2.7, GOLD[1]);
      disc(ax, ay, 1.5, Math.sin(a) < -0.45 ? GOLD[11] : GOLD[7]);
    }
    // Front bottom elliptical seal rim
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI;
      const ex = cx + Math.cos(a) * rx, ey = baseY + Math.sin(a) * baseRy;
      disc(ex, ey, 3.0, GOLD[1]);
      disc(ex, ey, 1.7, Math.abs(Math.cos(a)) < 0.52 ? GOLD[11] : GOLD[7]);
    }

    // Twinkling apex holy cross-star
    const sx = cx, sy = baseY - domeH - 7;
    const starLen = 12 + Math.round(pulse * 8);
    disc(sx, sy, 4.8, GOLD[7]);
    disc(sx, sy, 2.9, GOLD[11]);
    for (let k = -starLen; k <= starLen; k++) {
      const p = Math.abs(k) / starLen;
      const col = p < 0.42 ? GOLD[11] : p < 0.72 ? GOLD[8] : GOLD[5];
      disc(sx + k, sy, Math.max(0.6, 1.3 * (1 - p * 0.65)), col);
      disc(sx, sy + k, Math.max(0.6, 1.3 * (1 - p * 0.65)), col);
    }
    const dl = Math.round(starLen * 0.44);
    for (let k = -dl; k <= dl; k++) {
      disc(sx + k, sy + k, 0.85, GOLD[9]);
      disc(sx + k, sy - k, 0.85, GOLD[9]);
    }

    // Rising holy sparkles inside the dome
    for (let i = 0; i < 12; i++) {
      const sp = (u + i * 0.17) % 1;
      const px = cx + Math.sin(i * 1.9 + phase) * 34;
      const py = baseY - 5 - sp * 54;
      disc(px, py, sp < 0.4 ? 1.5 : 1.0, sp < 0.45 ? GOLD[11] : GOLD[8]);
    }

    // Outer silhouette outline only (never outline interior dome translucency dots!)
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      const ny = (baseY - y) / domeH;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const nx = (x - cx) / rx;
        // Skip pixels strictly inside the translucent dome or front base bowl
        if (y < baseY && Math.hypot(nx, ny) < 0.96) continue;
        if (y >= baseY && Math.hypot(nx, (y - baseY) / baseRy) < 0.96) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return holybarrier_hi;
},
function(){
const flamecloak_hi = (() => {
  // 火炎の守護輪　12fps・48コマ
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
  const FIRE = makeRamp(["#3c0f0e", "#841614", "#cc2a16", "#f46c18", "#feb426", "#ffe458", "#fffac4"], 13);
  const OUT_D = hex("#2c0e0e"), OUT_L = hex("#6c1b16");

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
  function drawOrb(cx, cy, scale, ph, tangX) {
    // Sweeping comet flame tail behind orb opposite motion
    for (let i = 0; i <= 18; i++) {
      const v = i / 18;
      const fx = cx - tangX * v * 23;
      const fy = cy - v * 12 + Math.sin(v * 6 - ph * 3) * 3.4;
      const r = 8.0 * scale * (1 - v * 0.72);
      splat(fx, fy, Math.max(1.0, r), 0.90 - v * 0.56);
    }
    // Blazing flame sphere with incandescent core
    const r = 14.5 * scale;
    splat(cx, cy, r, 0.88);
    splat(cx - 1.2, cy - 1.2, r * 0.58, 1.15);
    // Pointed flickering crown flame lick
    const tipH = 10 + Math.sin(ph * 4) * 3.2;
    for (let j = 1; j <= 10; j++) {
      const v = j / 10;
      const tx = cx + Math.sin(v * 4 + ph * 3) * 3.0;
      const ty = cy - r * 0.68 - v * tipH;
      splat(tx, ty, Math.max(0.9, (1 - v * 0.76) * 4.8 * scale), 0.85 - v * 0.45);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 86;
    const rx = 52.5, ry = 29;

    // Continuous waving orange horizontal flame ribbon linking the 3 orbiting fireballs
    const segs = 160;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const sn = Math.sin(a), cs = Math.cos(a);
      const wave = Math.sin(a * 6 - phase * 3) * 3.2;
      const x = cx + cs * rx, y = cy + sn * ry + wave;
      const front = sn > 0;
      splat(x, y, front ? 4.4 : 3.1, front ? 0.88 : 0.64);
    }

    // Three orbiting fireballs sorted back-to-front by Y
    const orbs = [];
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const depth = (Math.sin(a) + 1) * 0.5;
      orbs.push({ ox: cx + Math.cos(a) * rx, oy: cy + Math.sin(a) * ry, scale: 0.78 + depth * 0.36, tangX: -Math.sin(a), ph: phase + k * 2.1 });
    }
    orbs.sort((p, q) => p.oy - q.oy);
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      drawOrb(o.ox, o.oy, o.scale, o.ph, o.tangX);
    }

    // Trailing ember sparks peeling continuously off orbit ring
    for (let i = 0; i < 20; i++) {
      const sp = (u * 2 + i * 0.11) % 1;
      const a = phase - sp * 1.45 + (i % 3) * (TAU / 3);
      const ex = cx + Math.cos(a) * (rx + (i % 2 ? 6.5 : -6.5) * sp);
      const ey = cy + Math.sin(a) * (ry + 3.5 * sp) - sp * 15;
      splat(ex, ey, 2.3 - sp * 1.0, 0.96 - sp * 0.45);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.19 && b > (v - 0.10) * 10.0) continue;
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
return flamecloak_hi;
},
function(){
const reflectmirror_hi = (() => {
  // 魔法反射の鏡面　12fps・36コマ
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
  const GLASS = makeRamp(["#22406c", "#4b7fb8", "#8ac8f0", "#c9ecff", "#edf8ff", "#ffffff"], 10);
  const ROSE = hex("#ff88b6"), GOLD = hex("#ffe47c"), MINT = hex("#78f2c8"), VIO = hex("#a48aff");
  const OUT_D = hex("#141c34"), OUT_L = hex("#3a5a8c");

  const cx = 82, cy = 82, rx = 56, ry = 63;
  const verts = [], normals = [], apothems = [];
  for (let k = 0; k < 6; k++) {
    const a = k * (TAU / 6) - Math.PI * 0.5 + 0.14;
    verts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    const na = a + Math.PI / 6;
    const nx = Math.cos(na), ny = Math.sin(na);
    normals.push([nx, ny]);
    apothems.push((rx * 0.866 * Math.abs(nx) + ry * 0.866 * Math.abs(ny)) / (Math.abs(nx) + Math.abs(ny)));
  }
  function hexDist(x, y) {
    const dx = x - cx, dy = y - cy;
    let m = 0;
    for (let k = 0; k < 6; k++) {
      const p = (dx * normals[k][0] + dy * normals[k][1]) / apothems[k];
      if (p > m) m = p;
    }
    return m;
  }
  function disc(px, py, r, col) {
    const x0 = Math.max(MIN, Math.floor(px - r)), x1 = Math.min(MAX, Math.ceil(px + r));
    const y0 = Math.max(MIN, Math.floor(py - r)), y1 = Math.min(MAX, Math.ceil(py + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - py, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        if (dx * dx + dy2 <= r2) buf[ro + x] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const bob = Math.sin(u * TAU) * 3.2;
    const rip = u;
    const sweep = -1.1 + u * 2.2;

    for (let y = Math.floor(cy - ry + bob - 2); y <= Math.ceil(cy + ry + bob + 2); y++) {
      const ro = y * S;
      const ly = y - bob;
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const hd = hexDist(x, ly);
        if (hd > 1.0) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const diag = ((x - cx) + (ly - cy)) / 92;
        const onSweep = Math.abs(diag - sweep) < 0.16;
        const onThin = Math.abs(diag - sweep - 0.22) < 0.055;

        // Beveled metallic silver-cyan polygonal frame
        if (hd > 0.83) {
          const topLeft = (x - cx) * 0.72 + (ly - cy) < 0;
          const rim = hd > 0.94 ? (topLeft ? 7 : 1) : (hd > 0.87 ? (topLeft ? 9 : 4) : (topLeft ? 6 : 2));
          buf[ro + x] = GLASS[rim];
          continue;
        }
        if (hd > 0.77) { buf[ro + x] = GLASS[0]; continue; }

        const dr = Math.abs(hd - rip * 0.80);
        const dr2 = Math.abs(hd - ((rip + 0.5) % 1) * 0.80);
        if (onSweep) buf[ro + x] = GLASS[9];
        else if (onThin && b < 0.72) buf[ro + x] = GLASS[8];
        else if (dr < 0.05) buf[ro + x] = GLASS[9];
        else if (dr < 0.095) buf[ro + x] = mixC(ROSE, GLASS[9], b * 0.25);
        else if (dr < 0.14) buf[ro + x] = mixC(GOLD, GLASS[8], b * 0.2);
        else if (dr < 0.185) buf[ro + x] = mixC(MINT, GLASS[7], b * 0.2);
        else if (dr < 0.225) buf[ro + x] = mixC(VIO, GLASS[5], b * 0.25);
        else if (dr2 < 0.05 && b < 0.6) buf[ro + x] = GLASS[8];
        else {
          // Crisp faceted crystal interior with radial bevel shading
          const ang = Math.atan2(ly - cy, x - cx);
          const facet = Math.sin(ang * 3 + 0.2) * 0.08;
          const lv = 0.74 - hd * 0.30 + facet + (diag < 0 ? 0.10 : -0.06);
          buf[ro + x] = GLASS[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 9.99), 1, 9)];
        }
      }
    }

    // Faceted beveled studs on the 6 polygon vertices
    for (let k = 0; k < 6; k++) {
      const vx = verts[k][0], vy = verts[k][1] + bob;
      disc(vx, vy, 5.4, GLASS[1]);
      disc(vx - 0.7, vy - 0.7, 3.8, GLASS[5]);
      disc(vx - 1.2, vy - 1.2, 2.0, GLASS[9]);
    }

    // Sharp diamond flash spark when ripple erupts
    if (u < 0.35 || u > 0.85) {
      const len = u < 0.35 ? Math.round((1 - u / 0.35) * 18) : Math.round(((u - 0.85) / 0.15) * 12);
      disc(cx, cy + bob, 3.5, GLASS[9]);
      for (let k = -len; k <= len; k++) {
        disc(cx + k, cy + bob, 0.9, GLASS[9]);
        disc(cx, cy + bob + k, 0.9, GLASS[9]);
      }
    }

    // Floating glint shards at edge
    for (let i = 0; i < 6; i++) {
      const sp = (u + i * 0.17) % 1;
      const a = i * (TAU / 6) + 0.4;
      const sx = cx + Math.cos(a) * (rx + 5 + sp * 5);
      const sy = cy + bob + Math.sin(a) * (ry * 0.84 + sp * 4);
      disc(sx, sy, 2.1 - sp * 0.8, sp < 0.5 ? GLASS[9] : GLASS[5]);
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
return reflectmirror_hi;
},
function(){
const sealchains_hi = (() => {
  // 封印の光鎖　12fps・36コマ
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
  const GOLD = makeRamp(["#4e2e0d", "#9a5d14", "#d69422", "#facb42", "#fff08e", "#fffef0"], 11);
  const OUT_D = hex("#301b0b"), OUT_L = hex("#7a4e17");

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
  function drawLink(cx, cy, ang, flat) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const len = 9.0, wid = flat ? 3.4 : 6.6;
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * len, ly = Math.sin(a) * wid;
      const x = cx + ca * lx + nx * ly;
      const y = cy + sa * lx + ny * ly;
      const sn = Math.sin(a);
      const col = sn > 0.45 ? GOLD[2] : (sn < -0.55 ? GOLD[9] : (sn < 0 ? GOLD[7] : GOLD[5]));
      disc(x, y, flat ? 2.2 : 2.6, GOLD[1]);
      disc(x, y, flat ? 1.4 : 1.7, col);
      if (sn < -0.65) disc(x, y, 0.85, GOLD[10]);
    }
  }
  function drawChain(x0, y0, x1, y1, count, shift) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i < count; i++) {
      const p = (i / (count - 1)) * 0.96 + 0.02;
      drawLink(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, ang + (shift && i % 2 ? 0.02 : 0), i % 2 === 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tighten = u < 0.40
      ? Math.pow(Math.sin((u / 0.40) * Math.PI * 0.5), 1.4)
      : u < 0.62 ? 1.0 : 1.0 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5);
    const flash = (u >= 0.36 && u <= 0.68) ? Math.sin(((u - 0.36) / 0.32) * Math.PI) : 0;
    buf.fill(0);

    const cx = 82, cy = 82;
    const span = 62.5 - tighten * 8.5;

    // Crossed diagonal golden metallic chains
    drawChain(cx - span, cy - span, cx + span, cy + span, 11, true);
    drawChain(cx + span, cy - span, cx - span, cy + span, 11, false);

    // Ornate beveled central diamond sealing crest
    const dr = 26 - tighten * 4.8 + flash * 3.2;
    const ri = Math.ceil(dr + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = cy + dy, ro = y * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md > dr) continue;
        const x = cx + dx;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (md > dr - 5.2) buf[ro + x] = flash > 0.35 ? GOLD[10] : (dx + dy < 0 ? GOLD[8] : GOLD[5]);
        else if (md > dr - 8.2) buf[ro + x] = GOLD[1];
        else if (md > dr - 11.8) buf[ro + x] = dx + dy < 0 ? GOLD[6] : GOLD[3];
        else if (md < 8 + flash * 5) buf[ro + x] = GOLD[10];
        else buf[ro + x] = GOLD[clamp(Math.floor(((flash > 0.4 ? 0.85 : 0.65) - md * 0.01 + (b - 0.5) * 0.09) * 10), 2, 10)];
      }
    }

    // Blinding seal cross-flare bursting out during lock flash
    if (flash > 0.05) {
      const len = Math.round(14 + flash * 26);
      for (let k = -len; k <= len; k++) {
        const p = Math.abs(k) / len;
        const col = p < 0.42 ? GOLD[10] : p < 0.72 ? GOLD[8] : GOLD[6];
        disc(cx + k, cy, Math.max(0.7, 2.2 * (1 - p * 0.7)), col);
        disc(cx, cy + k, Math.max(0.7, 2.2 * (1 - p * 0.7)), col);
      }
    }

    // Corner floating golden rune diamonds
    for (let i = 0; i < 4; i++) {
      const a = i * (TAU / 4);
      const d = 42 + (1 - tighten) * 5.8;
      const rx = cx + Math.cos(a) * d, ry = cy + Math.sin(a) * d;
      disc(rx, ry, 3.6, GOLD[3]);
      disc(rx, ry, 2.0, flash > 0.25 ? GOLD[10] : GOLD[8]);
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
return sealchains_hi;
},
function(){
const teleportcircle_hi = (() => {
  // 転移のルーン陣　12fps・48コマ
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
  const RAMP = makeRamp(["#112242", "#1c5694", "#34a4e4", "#76defc", "#c6f4ff", "#ffffff"], 12);
  const OUT_D = hex("#101c34"), OUT_L = hex("#2c5a94");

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
  function lineR(x0, y0, x1, y1, r, heat) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      splat(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, heat);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 110;
    const rx = 60, ry = 31;

    // Oblique octagonal magic rune circle + star chords
    const oct = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase * 0.5;
      oct.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    for (let k = 0; k < 8; k++) {
      const p0 = oct[k], p1 = oct[(k + 1) % 8], p2 = oct[(k + 3) % 8];
      lineR(p0[0], p0[1], p1[0], p1[1], 3.8, pulse > 0.5 ? 1.0 : 0.84);
      lineR(p0[0], p0[1], p2[0], p2[1], 2.0, 0.72);
    }

    // Inner pulsing core ring
    const rSc = 0.45 + pulse * 0.14;
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * TAU;
      splat(cx + Math.cos(a) * rx * rSc, cy + Math.sin(a) * ry * rSc, 1.8, 1.02);
    }
    splat(cx, cy, 8.2 + pulse * 3.2, 1.15);

    // Glowing rune nodes at 8 vertices
    for (let k = 0; k < 8; k++) splat(oct[k][0], oct[k][1], 3.4, 1.08);

    // 3 thin cyan-white light ribbons spiraling straight upward
    for (let s = 0; s < 3; s++) {
      const baseOff = s * (TAU / 3);
      for (let j = 0; j < 48; j++) {
        const v = j / 48;
        const a = baseOff + phase * 2 + v * TAU * 0.9;
        const r = (1 - v * 0.42) * 37.5;
        const x = cx + Math.cos(a) * r;
        const y = cy - v * 80 + Math.sin(a) * r * 0.22;
        if (v > 0.84 && (j & 1) === 0) continue;
        splat(x, y, Math.max(0.9, 2.2 - v * 0.9), 1.06 - v * 0.42);
      }
    }

    // 10 sharp vertical rising light needles inside teleport column
    const needles = [
      [-28, 64, 0.05], [-14, 78, 0.32], [-2, 86, 0.62], [14, 75, 0.18], [28, 62, 0.50],
      [-41, 50, 0.78], [41, 52, 0.88], [7, 68, 0.42], [-21, 56, 0.12], [21, 60, 0.68]
    ];
    for (let i = 0; i < needles.length; i++) {
      const [ox, h, off] = needles[i];
      const np = (u * 2 + off) % 1;
      const ny0 = cy + 4 - np * h;
      const len = 11 + (i % 3) * 5;
      for (let k = 0; k < len; k += 2) {
        const y = ny0 - k;
        if (y < 14) continue;
        splat(cx + ox, y, 1.15, 0.52 + (k / len) * 0.55);
      }
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.19 && b > (v - 0.10) * 10.0) continue;
        const dv = clamp((v - 0.11) / 0.89 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = RAMP[clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1)];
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
return teleportcircle_hi;
},
function(){
const lightningorb_hi = (() => {
  // 放電する雷球　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const isYel = new Uint8Array(S * S);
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
  const BLU = makeRamp(["#121d48", "#224ca8", "#4c9bf4", "#a6dfff", "#ffffff"], 12);
  const YEL = makeRamp(["#4f2d0a", "#c88616", "#fed02c", "#fff596", "#ffffff"], 10);
  const OUT_D = hex("#121632"), OUT_L = hex("#2e488a");

  function splat(cx, cy, r, heat, yelFlag) {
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
        if (h > val[i] || (yelFlag && h > val[i] * 0.78 && !isYel[i])) {
          val[i] = h;
          isYel[i] = yelFlag ? 1 : 0;
        }
      }
    }
  }
  function bolt(pts, r, heat, yelFlag) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        splat(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r * (0.8 + 0.35 * Math.sin(p * Math.PI)), heat, yelFlag);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU, step = (t / 2) | 0;
    val.fill(0);
    buf.fill(0);
    isYel.fill(0);

    const cx = 82, cy = 82;
    const pulse = 1.0 + 0.08 * Math.sin(phase * 3) + 0.06 * Math.cos(phase * 5);
    const r = 24.5 * pulse;

    // 6 sharp branching electric bolts snapping outward
    for (let b = 0; b < 6; b++) {
      const baseA = b * (TAU / 6) + Math.sin(step * 1.7 + b * 2.1) * 0.25;
      if (b >= 4 && ((step + b * 2) % 4) === 3) continue;
      const len = 26 + (b % 2 === 0 ? 22 : 16) + ((step + b) % 3) * 2.4;
      const pts = [];
      for (let s = 0; s <= 4; s++) {
        const p = s / 4;
        const d = r * 0.72 + p * (len - r * 0.14);
        const jit = s === 0 ? 0 : Math.sin(step * 3.1 + b * 2.7 + s * 2.2) * (8.2 + p * 5.0);
        pts.push([cx + Math.cos(baseA) * d - Math.sin(baseA) * jit, cy + Math.sin(baseA) * d + Math.cos(baseA) * jit]);
      }
      const yel = b % 2 === 0;
      bolt(pts, 2.2, 1.08, yel);
      const mid = pts[2], fa = baseA + (b % 2 ? 0.65 : -0.65);
      bolt([mid, [mid[0] + Math.cos(fa) * 14, mid[1] + Math.sin(fa) * 14]], 1.4, 0.96, yel);
    }

    // Incandescent electric sphere body
    splat(cx, cy, r * 1.12, 0.85, 0);
    splat(cx - 2.0, cy - 2.0, r * 0.72, 1.02, 0);
    splat(cx - 2.5, cy - 2.5, r * 0.44, 1.24, 1);

    // Crackling surface arcs wrapping across plasma orb
    for (let k = 0; k < 3; k++) {
      const a0 = step * 1.1 + k * (TAU / 3);
      const pts = [];
      for (let s = 0; s <= 5; s++) {
        const a = a0 + s * 0.48;
        const rad = r * (0.72 + 0.34 * Math.sin(step * 2.4 + s * 1.9 + k));
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
      }
      bolt(pts, 1.85, 1.1, k === 0);
    }

    // Spark grains popping around perimeter
    for (let i = 0; i < 14; i++) {
      const sp = (u * 3 + i * 0.14) % 1;
      const a = i * (TAU / 14) + step * 0.3;
      const d = r + 6 + sp * 15;
      splat(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.1 - sp * 0.7, 1.06 - sp * 0.35, i % 2 === 0);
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
        const rp = isYel[i] ? YEL : BLU;
        buf[i] = rp[clamp(Math.floor(dv * (rp.length - 0.001)), 0, rp.length - 1)];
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
return lightningorb_hi;
},
function(){
const icecrystaltrap_hi = (() => {
  // 凍結の氷檻　12fps・48コマ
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
  const ICE = makeRamp(["#112448", "#20589c", "#3e9ce2", "#7cd4fa", "#caf3ff", "#ffffff"], 12);
  const OUT_D = hex("#10203c"), OUT_L = hex("#2e62a0");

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
  function drawPillar(bx, by, h, hw, lean, spark) {
    const hi = Math.ceil(h);
    const tipH = h * 0.28;
    for (let j = 0; j <= hi; j++) {
      const y = Math.round(by - j);
      if (y < MIN || y > MAX) continue;
      const v = j / Math.max(1, h);
      const fromTop = hi - j;
      const taper = fromTop < tipH ? fromTop / Math.max(1, tipH) : 1.0 - (1 - v) * 0.14;
      const half = Math.max(1.0, hw * taper);
      const cx = bx + lean * v;
      const x0 = Math.max(MIN, Math.round(cx - half));
      const x1 = Math.min(MAX, Math.round(cx + half));
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(1.0, half);
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        // Sharp 3-facet hexagonal crystal shading + internal glint planes
        let lv;
        if (x === x0 || fromTop < 3) lv = spark ? 1.0 : 0.88;
        else if (x === x1) lv = 0.20;
        else if (u < -0.34) lv = (spark ? 0.90 : 0.76) + v * 0.14;
        else if (u < 0.26) lv = 0.44 + v * 0.22 + (Math.sin(v * 9 - u * 4) > 0.45 ? 0.12 : 0);
        else lv = 0.26 + v * 0.12 - (u - 0.26) * 0.22;
        if (Math.abs(u + 0.34) < 0.11 && fromTop > 3) lv = 0.98;
        if (Math.abs(u - 0.28) < 0.10 && fromTop > 3) lv = 0.16;
        if (fromTop < tipH && u < 0.0) lv += 0.12;
        buf[ro + x] = ICE[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 11.99), 1, 11)];
      }
    }
    if (spark) {
      const tx = bx + lean, ty = by - h;
      disc(tx, ty, 2.8, ICE[11]);
      for (let k = -8; k <= 8; k++) {
        const col = Math.abs(k) < 4 ? ICE[11] : ICE[8];
        disc(tx + k, ty, 0.75, col);
        disc(tx, ty + k, 0.75, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.44) % 1;
    const rise = u < 0.28
      ? Math.sin((u / 0.28) * Math.PI * 0.5)
      : u < 0.72 ? 1.0 : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.38;
    const glintOn = u >= 0.28 && u <= 0.76;
    buf.fill(0);

    const cx = 82, baseY = 123;

    // Oblique frost aura ring base
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      disc(cx + Math.cos(a) * 56, cyBase(a), 2.1, Math.sin(a) < 0 ? ICE[6] : ICE[4]);
      if ((i & 1) === 0) disc(cx + Math.cos(a) * 56, cyBase(a) - 2, 1.2, ICE[9]);
    }
    function cyBase(a) { return baseY + Math.sin(a) * 18.5; }

    // 7 hexagonal pointed ice pillars sorted back-to-front
    const pillars = [
      [-23, -9, 71, 10.5, -5.0], [23, -9, 73, 10.5, 5.0], [0, -14, 84, 11.6, 0.0],
      [-43, 2, 66, 10.0, -8.0], [43, 2, 64, 10.0, 8.0],
      [-25, 11, 57, 9.6, -4.2], [25, 11, 55, 9.6, 4.2]
    ];
    for (let i = 0; i < pillars.length; i++) {
      const [ox, oy, h, hw, lean] = pillars[i];
      const st = clamp(rise * (1.12 - (i % 3) * 0.08), 0.18, 1.0);
      const sp = glintOn && ((t + i * 5) % 14) < 5;
      drawPillar(cx + ox, baseY + oy, h * st, hw, lean * st, sp);
    }

    // Rising cold mist sparkles
    for (let i = 0; i < 14; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      disc(cx + Math.sin(i * 2.1 + u * TAU) * 46, baseY - 14 - sp * 74, sp < 0.45 ? 1.8 : 1.1, sp < 0.45 ? ICE[11] : ICE[8]);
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
return icecrystaltrap_hi;
},
function(){
const frostbreath_hi = (() => {
  // 冷気の吹雪ブレス　12fps・36コマ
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
  const ICE = makeRamp(["#15284c", "#2d66a8", "#58a8e4", "#9ad9fa", "#d0f0ff", "#ffffff"], 12);
  const OUT_D = hex("#142440"), OUT_L = hex("#36649e");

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
  function snowStar(cx, cy, big) {
    const ix = Math.round(cx), iy = Math.round(cy);
    splat(ix, iy, big ? 2.2 : 1.5, 1.15);
    const len = big ? 6 : 3;
    for (let k = -len; k <= len; k++) {
      splat(ix + k, iy, 0.75, 1.0 - Math.abs(k) * 0.08);
      splat(ix, iy + k, 0.75, 1.0 - Math.abs(k) * 0.08);
    }
    if (big) {
      for (let k = -4; k <= 4; k++) {
        splat(ix + k, iy + k, 0.65, 0.85);
        splat(ix + k, iy - k, 0.65, 0.85);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    // 5 fanning icy blizzard wind streams left -> right
    const streams = [-1, -0.5, 0, 0.5, 1];
    for (let k = 0; k < streams.length; k++) {
      const sy = streams[k], absS = Math.abs(sy);
      for (let i = 0; i <= 54; i++) {
        const p = i / 54;
        const x = 22 + p * 116;
        const spread = 4.6 + Math.pow(p, 0.85) * 45.5;
        const wave = Math.sin(p * 7.5 - phase * 2 + k * 1.1) * (3.4 + p * 5.6);
        const y = 82 + sy * spread + wave;
        const r = (4.8 + Math.pow(p, 0.8) * 9.0) * (p > 0.84 ? (1 - p) / 0.16 * 0.65 + 0.35 : 1.0);
        const heat = (absS > 0.7 ? 0.56 : absS > 0.2 ? 0.78 : 0.96) * (1 - p * 0.26);
        splat(x, y, r, heat);
      }
    }

    // Rushing crisp white wind ribbons slicing horizontally through blizzard
    for (let r = 0; r < 4; r++) {
      const rp = (u * 2 + r * 0.25) % 1;
      const x0 = 26 + rp * 82, len = 26;
      for (let j = 0; j < len; j += 2) {
        const p = (x0 + j - 22) / 116;
        const y = 82 + (r - 1.5) * (6 + p * 22) + Math.sin(p * 8 - phase * 2) * 3.5;
        splat(x0 + j, y, 1.3, 1.08);
      }
    }

    // Snowflakes racing through blizzard
    const flakes = [
      [-0.75, 0.08, 1], [0.68, 0.25, 1], [-0.25, 0.45, 0], [0.22, 0.62, 1],
      [-0.52, 0.78, 0], [0.82, 0.88, 0], [-0.05, 0.16, 0], [0.48, 0.36, 0],
      [-0.65, 0.55, 1], [0.35, 0.74, 0]
    ];
    for (let i = 0; i < flakes.length; i++) {
      const [sy, off, big] = flakes[i];
      const fp = (u + off) % 1;
      const fx = 26 + fp * 114;
      const fy = 82 + sy * (5.5 + fp * 47) + Math.sin(fp * TAU + i) * 4.0;
      snowStar(fx, fy, big && fp > 0.22 && fp < 0.88);
    }

    // Left cold origin glint core
    splat(24, 82, 7.6, 1.15);

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        // Soft mist dissolution toward right edge
        const fade = x > 118 ? (x - 118) / 28 * 0.24 : 0;
        if (v - fade < 0.20 && b > (v - fade - 0.08) * 6.5) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.085, 0, 1);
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
return frostbreath_hi;
},
function(){
const flamebreath_hi = (() => {
  // 紅蓮の火炎ブレス　12fps・36コマ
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
  const FIRE = makeRamp(["#380c10", "#821416", "#c92616", "#f06016", "#fea822", "#ffde4a", "#fff7ae", "#fffef2"], 14);
  const OUT_D = hex("#2e0c10"), OUT_L = hex("#6c1616");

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
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    // 5 roaring jagged dragon fire ribbons fanning left -> right
    const streams = [-1, -0.5, 0, 0.5, 1];
    for (let k = 0; k < streams.length; k++) {
      const sy = streams[k], absS = Math.abs(sy);
      const tipCut = 0.88 + 0.12 * Math.sin(phase * 3 + k * 2.1);
      for (let i = 0; i <= 54; i++) {
        const p = i / 54;
        if (p > tipCut) continue;
        const x = 22 + p * 116;
        const spread = 4.6 + Math.pow(p, 0.85) * 44;
        const wave = Math.sin(p * 8.0 - phase * 2 + k * 1.4) * (2.8 + p * 7.2);
        const y = 82 + sy * spread + wave;
        const r = (5.4 + Math.pow(p, 0.72) * 12.2) * (1 - Math.pow(p / tipCut, 3.0) * 0.74);
        const heat = (1 - p * 0.52) * (absS === 0 ? 1.08 : absS <= 0.5 ? 0.90 : 0.74);
        splat(x, y, r, heat);
      }
    }

    // Incandescent white-hot throat nozzle on left origin
    splat(25, 82, 12.2, 1.0);
    splat(23.5, 82, 6.8, 1.24);

    // Swirling embers peeled off edges
    for (let i = 0; i < 18; i++) {
      const ep = (u * 2 + i * 0.12) % 1;
      const side = (i & 1) ? 1 : -1;
      const ex = 50 + ep * 88;
      const ey = 82 + side * (25 + ep * 27) + Math.sin(phase * 2 + i) * 4.5;
      splat(ex, ey, 2.6 - ep * 1.2, 0.98 - ep * 0.45);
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
return flamebreath_hi;
}
]);
