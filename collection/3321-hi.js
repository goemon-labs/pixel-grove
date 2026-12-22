window.pixelBatch("3321-hi",[
function(){
const acidpool_hi = (() => {
  // 沸き立つ酸だまり　12fps・48コマ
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
  const ACID = makeRamp(["#1a3812", "#316e18", "#50b018", "#88e624", "#c8fc50", "#ecffa8", "#fffff0"], 12);
  const OUT_D = hex("#12240e"), OUT_L = hex("#2e661c");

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
  function bubble(cx, cy, r) {
    discFn(cx, cy, r, (idx, x, y, nx, ny, d) => {
      const b = B4[((y & 3) << 2) | (x & 3)] / 16;
      const spec = Math.hypot(nx + 0.36, ny + 0.38);
      if (spec < 0.25 && r > 4.5) { buf[idx] = ACID[11]; return; }
      const lv = d > 0.85 ? 0.16 : clamp(0.62 - nx * 0.22 - ny * 0.28 + (1 - d) * 0.22 + (b - 0.5) * 0.09, 0.18, 0.96);
      buf[idx] = ACID[Math.floor(lv * 11.99)];
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    buf.fill(0);

    const cx = 82, cy = 102, rx = 60, ry = 31;

    // Oblique organic bubbling neon acid pool
    for (let y = Math.floor(cy - ry - 8); y <= Math.ceil(cy + ry + 8); y++) {
      const ro = y * S;
      for (let x = Math.floor(cx - rx - 8); x <= Math.ceil(cx + rx + 8); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const a = Math.atan2(ny, nx);
        const lobe = 1.0 + 0.08 * Math.sin(a * 5 + phase) + 0.05 * Math.cos(a * 3 - phase * 2);
        const d = Math.hypot(nx / lobe, ny / lobe);
        if (d > 1.0) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const swirl = Math.sin(d * 8.5 - phase * 2 + a * 2);
        let lv = 0.52 + swirl * 0.16 - ny * 0.12;
        if (d > 0.88) lv = ny < -0.15 ? 0.72 : 0.20;
        else if (d > 0.76) lv = 0.34;
        else if (d < 0.30 && swirl > 0.1) lv = 0.84;
        buf[ro + x] = ACID[clamp(Math.floor((lv + (b - 0.5) * 0.09) * 11.99), 1, 11)];
      }
    }

    // Rising & popping viscous green bubbles
    const bubs = [
      [-34, 2, 10.5, 0.00], [-14, -9, 12.0, 0.22], [9, 9, 9.6, 0.45],
      [32, -4, 11.0, 0.66], [0, -2, 8.6, 0.84], [-25, 11, 7.8, 0.56]
    ];
    for (let i = 0; i < bubs.length; i++) {
      const [ox, oy, rMax, off] = bubs[i];
      const bp = (u * 2 + off) % 1;
      const bx = cx + ox, by = cy + oy;
      if (bp < 0.78) {
        const r = 2.8 + Math.sin((bp / 0.78) * Math.PI * 0.5) * rMax;
        bubble(bx, by - r * 0.35, r);
      } else {
        const pp = (bp - 0.78) / 0.22;
        const sr = rMax * (0.85 + pp * 0.45);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          discFn(bx + Math.cos(a) * sr, by - 7 - pp * 9 + Math.sin(a) * sr * 0.5, 2.0 - pp * 0.7, (idx) => {
            buf[idx] = pp < 0.5 ? ACID[9] : ACID[7];
          });
        }
      }
    }

    // Curling pale-green toxic smoke wisps rising upward
    const wisps = [[-32, 56, 0.12], [-7, 65, 0.48], [21, 60, 0.74], [41, 46, 0.30]];
    for (let i = 0; i < wisps.length; i++) {
      const [ox, h, off] = wisps[i];
      const wp = (u + off) % 1;
      for (let k = 0; k < 9; k++) {
        const p = k / 9;
        const wy = cy - 14 - wp * h + k * 3.4;
        if (wy < 14) continue;
        const wx = cx + ox + Math.sin(wy * 0.12 + phase * 2 + i) * 5.8;
        const r = (3.4 - p * 1.4) * (wp < 0.75 ? 1.0 : 0.65);
        discFn(wx, wy, r, (idx, x, y, nx, ny, d) => {
          const b = B4[((y & 3) << 2) | (x & 3)] / 16;
          if (d > 0.65 && b > (1 - d) * 2.5) return;
          buf[idx] = ACID[p < 0.4 ? 9 : 7];
        });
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
return acidpool_hi;
},
function(){
const solarflare_hi = (() => {
  // 太陽の閃炎爆　12fps・36コマ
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
  const SUN = makeRamp(["#3e0e12", "#8e1616", "#d22e16", "#f46c16", "#feb626", "#ffe658", "#fff8bc", "#fffef6"], 14);
  const OUT_D = hex("#300c10"), OUT_L = hex("#7a1b16");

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
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 82;

    // 8 radial curving solar corona flame arcs erupting outward
    for (let k = 0; k < 8; k++) {
      const baseA = (k / 8) * TAU + phase * 0.5;
      const long = (k & 1) === 0;
      const reach = (long ? 48 : 37) + pulse * (long ? 15 : 11);
      const curve = (k & 1 ? 1 : -1) * 0.42;
      for (let i = 0; i <= 24; i++) {
        const p = i / 24;
        const r = 14 + p * (reach - 14);
        const a = baseA + Math.sin(p * Math.PI) * curve + Math.sin(phase * 2 + k) * 0.08 * p;
        const w = (1 - p * 0.80) * (long ? 10.2 : 7.8);
        splat(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(0.9, w), 0.94 - p * 0.48);
      }
    }

    // Blazing solar sphere
    const baseR = 26.5 + pulse * 8.5;
    splat(cx, cy, baseR * 1.12, 0.88);
    splat(cx, cy, baseR * 0.72, 1.06);
    splat(cx, cy, baseR * 0.44, 1.24);

    // Sharp cross flash needles at peak
    const fl = Math.round(16 + pulse * 15);
    for (let k = -fl; k <= fl; k++) {
      const p = Math.abs(k) / fl;
      splat(cx + k, cy, Math.max(0.75, 2.2 * (1 - p * 0.78)), 1.15 - p * 0.45);
      splat(cx, cy + k, Math.max(0.75, 2.2 * (1 - p * 0.78)), 1.15 - p * 0.45);
    }

    // Orbiting solar sparks ejected from corona tips
    for (let i = 0; i < 14; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 14) + phase * 0.5 + 0.35;
      const d = 39 + sp * 20;
      splat(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.4 - sp * 1.0, 1.04 - sp * 0.42);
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
        buf[i] = SUN[clamp(Math.floor(dv * (SUN.length - 0.001)), 0, SUN.length - 1)];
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
return solarflare_hi;
},
function(){
const holycrossbeam_hi = (() => {
  // 聖十字の裁き光　12fps・36コマ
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
  const GOLD = makeRamp(["#4a2f12", "#9e6b1b", "#e0a830", "#fcd65c", "#fff0a6", "#fffff8"], 12);
  const OUT_D = hex("#382410"), OUT_L = hex("#7e5820");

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
    const u = t / N;
    const pulse = 0.5 + 0.5 * Math.cos(u * TAU);
    const beam = 0.72 + 0.28 * pulse;
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 82;

    // 4 sharp radiant light beams shooting up/down/left/right
    const len = 50 + Math.round(beam * 17);
    const hw = 4.6 + pulse * 3.2;
    for (let k = -len; k <= len; k += 2) {
      const p = Math.abs(k) / len;
      const w = Math.max(1.2, hw * (1 - p * 0.70));
      splat(cx, cy + k, w + 1.8, 0.96 - p * 0.36);
      splat(cx + k, cy, w + 1.8, 0.96 - p * 0.36);
    }

    // Ornate floating golden halo ring behind cross core
    const hr = 26.5 + pulse * 2.4;
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * TAU;
      splat(cx + Math.cos(a) * hr, cy + Math.sin(a) * hr, 2.2, 0.80);
    }

    // Diagonal golden star rays
    const dLen = Math.round(21 + pulse * 9);
    for (let k = -dLen; k <= dLen; k += 2) {
      const p = Math.abs(k) / dLen;
      splat(cx + k, cy + k, Math.max(0.8, 1.8 * (1 - p * 0.6)), 0.98 - p * 0.42);
      splat(cx + k, cy - k, Math.max(0.8, 1.8 * (1 - p * 0.6)), 0.98 - p * 0.42);
    }

    // Paint halo & beams first
    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.21 && b > (v - 0.11) * 10.0) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = GOLD[clamp(Math.floor(dv * (GOLD.length - 0.001)), 0, GOLD.length - 1)];
      }
    }

    // Crisp beveled ornate golden cross emblem with flared serif ends
    for (let dy = -37; dy <= 37; dy++) {
      const flare = Math.abs(dy) > 27 ? (Math.abs(dy) - 27) * 0.42 : 0;
      const bw = 6.2 + flare;
      const ro = (cy + dy) * S;
      for (let dx = -Math.ceil(bw); dx <= Math.ceil(bw); dx++) {
        const u2 = dx / bw;
        const edge = Math.abs(u2) > 0.82 || Math.abs(dy) >= 35;
        let lv = edge ? (dx < 0 || dy < 0 ? 0.72 : 0.22) : (0.96 - Math.abs(u2) * 0.48 + (dx < 0 ? 0.08 : -0.06));
        if (Math.abs(dx) <= 2) lv = pulse > 0.35 ? 1.0 : 0.88;
        buf[ro + cx + dx] = GOLD[clamp(Math.floor(lv * 11.99), 1, 11)];
      }
    }
    for (let dx = -32; dx <= 32; dx++) {
      const flare = Math.abs(dx) > 23 ? (Math.abs(dx) - 23) * 0.42 : 0;
      const bh = 6.2 + flare;
      for (let dy = -Math.ceil(bh); dy <= Math.ceil(bh); dy++) {
        const v2 = dy / bh;
        const edge = Math.abs(v2) > 0.82 || Math.abs(dx) >= 30;
        let lv = edge ? (dy < 0 || dx < 0 ? 0.72 : 0.22) : (0.96 - Math.abs(v2) * 0.48 + (dy < 0 ? 0.08 : -0.06));
        if (Math.abs(dy) <= 2) lv = pulse > 0.35 ? 1.0 : 0.88;
        buf[(cy + dy) * S + cx + dx] = GOLD[clamp(Math.floor(lv * 11.99), 1, 11)];
      }
    }

    // Blinding central white judgment nucleus
    const nr = 9.5 + pulse * 3.4;
    for (let dy = -Math.ceil(nr); dy <= Math.ceil(nr); dy++) {
      const ro = (cy + dy) * S;
      for (let dx = -Math.ceil(nr); dx <= Math.ceil(nr); dx++) {
        const d = Math.hypot(dx, dy) / nr;
        if (d <= 1.0) buf[ro + cx + dx] = d < 0.56 ? GOLD[11] : GOLD[9];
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
return holycrossbeam_hi;
},
function(){
const shadowtendrils_hi = (() => {
  // 這い上がる闇の触手　12fps・48コマ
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
  const VIO = makeRamp(["#0f081a", "#1e1034", "#3d1c68", "#7032ae", "#b062ea", "#e4bcff"], 10);
  const OUT_D = hex("#0b0612"), OUT_L = hex("#321a50");

  function drawTendril(bx, h, baseW, amp, freq, phaseOff, phase) {
    const baseY = 136;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const y = Math.round(baseY - p * h);
      if (y < MIN || y > MAX) continue;
      const x = bx + Math.sin(p * freq + phase + phaseOff) * amp * Math.pow(p, 0.72);
      const w = Math.max(1.1, baseW * Math.pow(1 - p, 0.76) * (0.9 + 0.14 * Math.sin(p * 12)));
      const side = Math.cos(p * freq + phase + phaseOff) > 0 ? 1 : -1;
      const x0 = Math.max(MIN, Math.round(x - w)), x1 = Math.min(MAX, Math.round(x + w));
      const ro = y * S;
      for (let px = x0; px <= x1; px++) {
        const u = (px - x) / w;
        const b = B4[((y & 3) << 2) | (px & 3)] / 16;
        const rim = u * side;
        let lv = rim > 0.65 ? (0.64 + p * 0.25) : (rim > 0.28 ? 0.40 : (0.14 + (1 - Math.abs(u)) * 0.08));
        if (p > 0.85 && rim > 0.2) lv += 0.18;
        buf[ro + px] = VIO[clamp(Math.floor((lv + (b - 0.5) * 0.09) * 9.99), 0, 9)];
      }
      // Round cap thickness vertically
      if (y > MIN + 1) buf[(y - 1) * S + Math.round(x)] = buf[ro + Math.round(x)];
    }
  }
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
    const rise = 0.78 + 0.22 * Math.sin(phase);
    buf.fill(0);

    // Shadow puddle wreath linking base of tendrils
    for (let y = 124; y <= 146; y++) {
      const ro = y * S;
      for (let x = 32; x <= 132; x++) {
        const d = Math.hypot((x - 82) / 47, (y - 135) / 9.8);
        if (d > 1.0) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const lv = d > 0.78 ? 0.56 : d > 0.50 ? 0.34 : 0.12;
        buf[ro + x] = VIO[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 9.99), 0, 9)];
      }
    }

    // 3 writhing dark-violet & abyss-black tendrils
    drawTendril(52, 88 * rise, 12.0, 17, 4.8, 0.2, phase);
    drawTendril(111, 84 * rise, 11.4, -16.5, 5.2, 2.3, phase);
    drawTendril(82, 108 * rise, 14.2, 20, 5.6, 1.1, phase);

    // Rising purple shadow motes
    const motes = [[-36, 0.10, 94], [-12, 0.35, 108], [18, 0.62, 100], [39, 0.85, 86], [-23, 0.50, 104], [5, 0.20, 112], [29, 0.74, 92]];
    for (let i = 0; i < motes.length; i++) {
      const [ox, off, h] = motes[i];
      const mp = (u * 2 + off) % 1;
      const mx = 82 + ox + Math.sin(mp * TAU + i) * 5.8;
      const my = 128 - mp * h;
      disc(mx, my, 2.1 - mp * 0.7, mp < 0.35 ? VIO[9] : mp < 0.7 ? VIO[7] : VIO[5]);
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
return shadowtendrils_hi;
},
function(){
const soulharvest_hi = (() => {
  // 魂の吸収流　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const isSoul = new Uint8Array(S * S);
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
  const VIO = makeRamp(["#170d26", "#2c174d", "#5c2799", "#a456e8", "#e2b8ff"], 10);
  const AQUA = makeRamp(["#216096", "#44a8e0", "#98e8ff", "#f2feff"], 10);
  const OUT_D = hex("#120a1e"), OUT_L = hex("#3b2360");

  function splat(cx, cy, r, heat, soulFlag) {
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
        if (h > val[i]) { val[i] = h; isSoul[i] = soulFlag ? 1 : 0; }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 3), 2.2);
    val.fill(0);
    buf.fill(0);
    isSoul.fill(0);

    const cx = 82, cy = 82;

    // 3 pale-aqua soul wisps spiraling inward with sweeping comet tails
    for (let k = 0; k < 3; k++) {
      const baseA = k * (TAU / 3);
      const wp = (u + k / 3) % 1;
      for (let j = 0; j < 32; j++) {
        const lag = j / 32;
        const tp = Math.max(0.0, wp - lag * 0.42);
        const r = 58 * (1 - tp * 0.72);
        const a = baseA + tp * TAU * 0.85;
        splat(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(0.9, (1 - lag) * 5.8), 1.0 - lag * 0.62, 1);
      }
      const hr = 58 * (1 - wp * 0.72), ha = baseA + wp * TAU * 0.85;
      const sz = 9.5 * (wp > 0.85 ? (1 - wp) / 0.15 * 0.5 + 0.5 : 1.0);
      splat(cx + Math.cos(ha) * hr, cy + Math.sin(ha) * hr, sz, 1.15, 1);
    }

    // Rim spark flecks spiraling in
    for (let i = 0; i < 12; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const r = 55 - sp * 30, a = i * (TAU / 12) + sp * 1.4;
      splat(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.0 - sp * 0.6, 0.95 - sp * 0.35, i % 2 === 0);
    }

    // Render heat field
    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.21 && b > (v - 0.11) * 10.0) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.085, 0, 1);
        const rp = isSoul[i] ? AQUA : VIO;
        buf[i] = rp[clamp(Math.floor(dv * (rp.length - 0.001)), 0, rp.length - 1)];
      }
    }

    // Central dark black-violet vortex absorption core (overlaid crisp!)
    const cr = 18.8 + pulse * 6.8;
    const ri = Math.ceil(cr + 4);
    for (let dy = -ri; dy <= ri; dy++) {
      const ro = (cy + dy) * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy) / cr;
        if (d > 1.18) continue;
        const x = cx + dx, y = cy + dy;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (d > 1.0) {
          if (b < (1.18 - d) * 4.5) buf[ro + x] = VIO[8];
        } else {
          const lv = d > 0.72 ? 0.66 - (1 - d) * 0.4 : d > 0.42 ? 0.28 : 0.06;
          buf[ro + x] = VIO[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 9.99), 0, 9)];
        }
      }
    }
    // Glowing inner swirl crescents inside dark core
    for (let k = 0; k < 2; k++) {
      const a0 = -phase * 2 + k * Math.PI;
      for (let j = 0; j < 14; j++) {
        const a = a0 + j * 0.20, r = cr * 0.52 * (1 - j / 20);
        const sx = Math.round(cx + Math.cos(a) * r), sy = Math.round(cy + Math.sin(a) * r);
        buf[sy * S + sx] = pulse > 0.35 ? AQUA[9] : AQUA[7];
        buf[sy * S + sx + 1] = AQUA[6];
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
return soulharvest_hi;
},
function(){
const meteorrain_hi = (() => {
  // 小隕石の連撃　12fps・48コマ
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
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const FIRE = makeRamp(["#3e1212", "#8e1c14", "#dc4e16", "#fea828", "#fff092", "#fffef4"], 12);
  const ROCK = makeRamp(["#321f1c", "#623d35", "#986b5c", "#c89c86"], 8);
  const OUT_D = hex("#2a1010"), OUT_L = hex("#6b2618");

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
  function drawRock(hx, hy, r, seed) {
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(hy + dy);
      if (y < MIN || y > MAX) continue;
      const ro = y * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const x = Math.round(hx + dx);
        if (x < MIN || x > MAX) continue;
        const nx = dx / r, ny = dy / r;
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + 0.09 * Math.sin(Math.atan2(ny, nx) * 4 + seed)) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        // Scorched rocky surface lit strongly by incandescent leading nose (bottom-left)
        const nose = Math.hypot(nx + 0.45, ny - 0.45);
        if (nose < 0.36) { buf[ro + x] = FIRE[11]; continue; }
        if (nose < 0.56) { buf[ro + x] = FIRE[8]; continue; }
        const crater = Math.hypot(nx - 0.25, ny + 0.15) < 0.26 || Math.hypot(nx + 0.05, ny + 0.4) < 0.18;
        const lv = clamp(0.55 - nx * 0.26 - ny * 0.30 + (crater ? -0.28 : 0) + (hash2(x + seed, y) - 0.5) * 0.12, 0.05, 0.96);
        buf[ro + x] = ROCK[clamp(Math.floor((lv + (b - 0.5) * 0.09) * 7.99), 0, 7)];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    const meteors = [
      { sx: 108, sy: 34, dx: -62, dy: 78, r: 9.8, tail: 40, off: 0.00 },
      { sx: 126, sy: 54, dx: -56, dy: 68, r: 8.8, tail: 36, off: 0.34 },
      { sx: 86, sy: 30, dx: -48, dy: 68, r: 7.8, tail: 34, off: 0.67 },
    ];
    const activeRocks = [];

    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i];
      const mp = (u * 2 + m.off) % 1;
      if (mp < 0.80) {
        const k = mp / 0.80;
        const hx = m.sx + m.dx * k, hy = m.sy + m.dy * k;
        const tailLen = m.tail * (0.76 + k * 0.24);
        const st = Math.ceil(tailLen * 0.55);
        for (let j = st; j >= 1; j--) {
          const p = j / st;
          const tx = hx + p * tailLen * 0.72 + Math.sin(p * 7 - phase * 4 + i) * 2.6;
          const ty = hy - p * tailLen * 0.72 + Math.cos(p * 7 - phase * 4 + i) * 1.8;
          splat(tx, ty, Math.max(1.0, m.r * 1.18 * (1 - p * 0.84)), 1.0 - p * 0.64);
        }
        splat(hx, hy, m.r + 2.6, 0.96);
        activeRocks.push([hx, hy, m.r, i * 17]);
      } else {
        const sp = (mp - 0.80) / 0.20;
        const ix = m.sx + m.dx, iy = m.sy + m.dy;
        splat(ix, iy, 7.2 * (1 - sp * 0.45), 1.12 - sp * 0.35);
        for (let s = 0; s < 7; s++) {
          const a = -Math.PI + s * 0.54 + i;
          const d = 8 + sp * 18;
          splat(ix + Math.cos(a) * d, iy + Math.sin(a) * d, 2.5 - sp * 0.9, 1.0 - sp * 0.42);
        }
      }
    }

    // Scattered trailing embers
    for (let i = 0; i < 10; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      splat(118 - i * 9.5 - sp * 5, 42 + i * 10.5 + sp * 3, 1.8 - sp * 0.6, 0.96 - sp * 0.35);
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

    // Overlay scorched rocky meteor heads cleanly
    for (let i = 0; i < activeRocks.length; i++) {
      const [hx, hy, r, seed] = activeRocks[i];
      drawRock(hx, hy, r, seed);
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
return meteorrain_hi;
},
function(){
const crystalspike_hi = (() => {
  // 水晶棘の噴出　12fps・48コマ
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
  const AMY = makeRamp(["#210f3a", "#4e1e84", "#8a3ece", "#c47cf4", "#eac6ff", "#ffffff"], 12);
  const OUT_D = hex("#1b0d30"), OUT_L = hex("#58288a");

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
  function drawSpike(bx, by, h, hw, lean, flash) {
    const hi = Math.ceil(h), tipH = h * 0.42;
    for (let j = 0; j <= hi; j++) {
      const y = Math.round(by - j);
      if (y < MIN || y > MAX) continue;
      const v = j / Math.max(1, h);
      const fromTop = hi - j;
      const taper = fromTop < tipH ? fromTop / Math.max(1, tipH) : 1.0 - (1 - v) * 0.12;
      const half = Math.max(1.0, hw * taper);
      const cx = bx + lean * v;
      const x0 = Math.max(MIN, Math.round(cx - half));
      const x1 = Math.min(MAX, Math.round(cx + half));
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(1.0, half);
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        let lv;
        if (fromTop < 4 || x === x0) lv = flash ? 1.0 : 0.88;
        else if (x === x1) lv = 0.22;
        else if (u < -0.22) lv = (flash ? 0.90 : 0.74) + v * 0.14;
        else if (u < 0.28) lv = 0.44 + v * 0.22 + (Math.sin(v * 8 + u * 4) > 0.42 ? 0.12 : 0);
        else lv = 0.24 + v * 0.12;
        if (Math.abs(u + 0.18) < 0.12 && fromTop > 4) lv = 0.98;
        if (Math.abs(u - 0.34) < 0.11 && fromTop > 4) lv = 0.14;
        buf[ro + x] = AMY[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 11.99), 1, 11)];
      }
    }
    if (flash) {
      const tx = bx + lean, ty = by - h;
      disc(tx, ty, 3.0, AMY[11]);
      for (let k = -10; k <= 10; k++) {
        const col = Math.abs(k) < 4 ? AMY[11] : AMY[8];
        disc(tx + k, ty, 0.85, col);
        disc(tx, ty + k, 0.85, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.40) % 1;
    const surge = u < 0.26
      ? Math.sin((u / 0.26) * Math.PI * 0.5)
      : u < 0.72 ? 1.0 : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.38;
    const flashPeak = u >= 0.26 && u <= 0.62;
    buf.fill(0);

    const cx = 82, baseY = 135;
    const spikes = [
      [-41, -5, 62, 10.4, -17.0, 0.14], [41, -5, 60, 10.2, 17.0, 0.14],
      [-21, -2, 80, 12.0, -9.5, 0.06], [21, -2, 78, 11.8, 9.5, 0.06],
      [0, 0, 108, 14.8, 0.0, 0.00],
      [-30, 4, 43, 9.2, -12.5, 0.18], [30, 4, 41, 9.0, 11.8, 0.18]
    ];
    for (let i = 0; i < spikes.length; i++) {
      const [ox, oy, h, hw, lean, delay] = spikes[i];
      const st = clamp(surge * (1.06 - delay), 0.24, 1.0);
      drawSpike(cx + ox, baseY + oy, h * st, hw, lean * st, i === 4 && flashPeak);
    }

    // Floating crystalline purple sparkles
    for (let i = 0; i < 14; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      disc(cx + Math.sin(i * 2.0 + u * TAU) * 46, baseY - 26 - sp * 78, sp < 0.4 ? 1.9 : 1.2, sp < 0.45 ? AMY[11] : sp < 0.75 ? AMY[9] : AMY[6]);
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
return crystalspike_hi;
},
function(){
const whirlpoolwave_hi = (() => {
  // 渦巻く水魔法　12fps・48コマ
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
  const WATER = makeRamp(["#0f2448", "#164496", "#2278d2", "#44b4f0", "#96e2ff", "#ffffff"], 12);
  const OUT_D = hex("#0c1a36"), OUT_L = hex("#1f5394");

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
    buf.fill(0);

    const cx = 82, cy = 88, rx = 62, ry = 40;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);

    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, ny2 = ny * ny, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const r2 = nx * nx + ny2;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const a = Math.atan2(ny, nx);
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const sp = Math.sin(a * 3 + r * 9.5 - phase * 2);
        const sp2 = Math.cos(a * 3 + r * 9.5 - phase * 2);
        let lv = 0.44 + sp * 0.28 + r * 0.14;
        if (r < 0.22) lv = 0.08 + r * 0.5;
        else if (r > 0.90) lv = sp > 0.05 ? 0.80 : 0.56;
        else if (sp > 0.60) lv = 0.96;
        else if (sp < -0.58) lv = 0.18;
        if (r < 0.30 && r > 0.18 && sp2 > 0.2) lv = 0.98;
        buf[ro + x] = WATER[clamp(Math.floor((lv + (b - 0.5) * 0.085) * 11.99), 0, 11)];
      }
    }

    // Raised crest splashes hopping off outer spinning water rim
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      const sx = cx + Math.cos(a) * (rx * 0.92);
      const sy = cy + Math.sin(a) * (ry * 0.92) - 5.5 - Math.abs(Math.sin(phase * 2 + k)) * 8.0;
      disc(sx, sy, 3.8, WATER[6]);
      disc(sx, sy - 1.5, 2.2, WATER[11]);
      disc(sx + 2, sy - 3.5, 1.3, WATER[9]);
    }

    // Tiny leaping droplets arching upward
    for (let i = 0; i < 10; i++) {
      const dp = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 10) + phase * 0.5;
      const r = 40 + dp * 21;
      const dx = cx + Math.cos(a) * r;
      const dy = cy + Math.sin(a) * r * 0.55 - Math.sin(dp * Math.PI) * 32;
      disc(dx, dy, 1.9 - dp * 0.5, dp < 0.5 ? WATER[11] : WATER[8]);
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
return whirlpoolwave_hi;
},
function(){
const darkaura_hi = (() => {
  // 暗黒の瘴気オーラ　12fps・36コマ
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
  const VIO = makeRamp(["#11091c", "#201036", "#421a6c", "#7430b2", "#b662f6", "#f4d6ff"], 12);
  const OUT_D = hex("#0c0714"), OUT_L = hex("#381a5c");

  function drawPlume(bx, by, h, baseW, sway, ph, bias) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const y = Math.round(by - j);
      if (y < MIN || y > MAX) continue;
      const v = j / Math.max(1, h);
      const x = bx + Math.sin(v * 5.2 - ph * 2) * sway * Math.pow(v, 0.85);
      const hw = baseW * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.9) continue;
      const x0 = Math.max(MIN, Math.round(x - hw)), x1 = Math.min(MAX, Math.round(x + hw));
      const ro = y * S;
      for (let px = x0; px <= x1; px++) {
        const d = Math.abs(px - x) / hw;
        const b = B4[((y & 3) << 2) | (px & 3)] / 16;
        // Heavy jet-black heart surrounded by glowing bright violet edge rim
        const depth = (1 - d * 0.88) * (1 - v * 0.44) + bias;
        let lv;
        if (d > 0.76 && v < 0.86) lv = 0.72 + (d - 0.76) * 0.55;
        else if (depth > 0.58) lv = 0.12;
        else if (depth > 0.34) lv = 0.34;
        else lv = 0.58;
        const idx = ro + px;
        if (!buf[idx] || d < 0.72 || lv > 0.7) {
          buf[idx] = VIO[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 11.99), 0, 11)];
        }
      }
    }
  }
  function bolt(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = Math.round(x0 + (x1 - x0) * p), y = Math.round(y0 + (y1 - y0) * p);
        if (x < MIN || x > MAX || y < MIN || y > MAX) continue;
        buf[y * S + x] = VIO[11];
        if (x > MIN) buf[y * S + x - 1] = VIO[9];
        if (x < MAX) buf[y * S + x + 1] = VIO[9];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU, step = (t / 3) | 0;
    buf.fill(0);

    const cx = 82, baseY = 132;
    drawPlume(cx - 39, baseY - 4, 52 + Math.sin(phase * 2 + 0.5) * 9, 14.2, -13.2, phase + 0.6, -0.06);
    drawPlume(cx + 39, baseY - 4, 55 + Math.cos(phase * 2 + 0.2) * 9, 14.2, 13.2, phase + 1.5, -0.06);
    drawPlume(cx - 21, baseY, 80 + Math.sin(phase * 2 + 1.1) * 11, 18.8, -10.2, phase + 0.9, 0.04);
    drawPlume(cx + 21, baseY, 84 + Math.cos(phase * 2 + 0.9) * 11, 18.4, 10.2, phase + 2.0, 0.04);
    drawPlume(cx, baseY + 2, 114 + Math.sin(phase * 2) * 9, 24.0, 9.6, phase, 0.14);

    // Base pooling dark surge wave
    for (let dy = -10; dy <= 11; dy++) {
      const ro = (baseY + dy) * S;
      for (let dx = -50; dx <= 50; dx++) {
        const d = Math.hypot(dx / 49, dy / 11);
        if (d > 1.0) continue;
        const b = B4[(((baseY + dy) & 3) << 2) | ((cx + dx) & 3)] / 16;
        const lv = d < 0.55 ? 0.12 : d < 0.84 ? 0.34 : 0.62;
        buf[ro + cx + dx] = VIO[clamp(Math.floor((lv + (b - 0.5) * 0.08) * 11.99), 0, 11)];
      }
    }

    // Two sharp small purple electric sparks crackling inside the dark aura
    if ((step % 2) === 0 || (step % 3) === 0) {
      const lx = cx - 20 + (step % 3) * 4.5, ly = 82 + (step % 2) * 9;
      bolt([[lx - 9, ly - 11], [lx + 4.5, ly - 2], [lx - 4.5, ly + 9], [lx + 9, ly + 18]]);
    }
    if ((step % 2) === 1 || (step % 4) === 0) {
      const rx = cx + 20 - (step % 3) * 4.5, ry = 64 + (step % 2) * 13;
      bolt([[rx + 9, ry - 9], [rx - 4.5, ry], [rx + 6.8, ry + 11], [rx - 4.5, ry + 20]]);
    }

    // Drifting purple wisps peeling away above
    for (let i = 0; i < 10; i++) {
      const wp = (u * 2 + i * 0.17) % 1;
      const wx = Math.round(cx + Math.sin(i * 2.2 + phase) * 32);
      const wy = Math.round(96 - wp * 68);
      if (wx >= MIN && wx <= MAX && wy >= MIN && wy <= MAX) {
        buf[wy * S + wx] = wp < 0.45 ? VIO[11] : VIO[9];
        if (wy + 1 <= MAX) buf[(wy + 1) * S + wx] = VIO[7];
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
return darkaura_hi;
},
function(){
const holyaura_hi = (() => {
  // 祝福の黄金オーラ　12fps・48コマ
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
  const GOLD = makeRamp(["#4e3414", "#a87822", "#e4b238", "#fcda66", "#fff4b2", "#fffff8"], 12);
  const OUT_D = hex("#402a12"), OUT_L = hex("#8a6424");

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
  function crossStar(cx, cy, len, heat) {
    splat(cx, cy, 2.4, heat);
    for (let k = -len; k <= len; k++) {
      const p = Math.abs(k) / Math.max(1, len);
      splat(cx + k, cy, Math.max(0.65, 1.35 * (1 - p * 0.7)), heat * (1 - p * 0.45));
      splat(cx, cy + k, Math.max(0.65, 1.35 * (1 - p * 0.7)), heat * (1 - p * 0.45));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    const cx = 82, baseY = 132;

    // Glowing golden base ellipse ring
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      splat(cx + Math.cos(a) * 52, baseY + Math.sin(a) * 14.8, 3.2, Math.sin(a) > 0 ? 1.02 : 0.72);
    }

    // 5 undulating tapered golden light ribbons ascending smoothly
    const bands = [[-36, 6.8, 74, 0.05], [-20, 8.2, 96, 0.32], [-2, 10.2, 110, 0.60], [18, 8.2, 94, 0.18], [36, 6.6, 76, 0.78]];
    for (let b = 0; b < bands.length; b++) {
      const [ox, w, h, off] = bands[b];
      const st = Math.ceil(h * 0.52);
      for (let j = 0; j <= st; j++) {
        const v = j / st;
        const px = cx + ox + Math.sin(v * 4.5 - phase * 2 + b * 1.1) * 3.8;
        const py = baseY - v * h;
        const env = Math.sin(Math.pow(1 - v, 0.7) * Math.PI * 0.5);
        const pls = 0.78 + 0.22 * Math.sin(v * 5.0 - phase * 2 + b);
        const hw = w * env * pls;
        if (hw < 0.85) continue;
        splat(px, py, hw, 0.98 - v * 0.34);
      }
    }

    // Twinkling large & small golden cross stars ascending upward
    const stars = [[-43, 86, 7, 0.12], [-16, 105, 9, 0.44], [9, 112, 9, 0.70], [36, 91, 7, 0.25], [25, 100, 5, 0.88], [-27, 98, 5, 0.58], [0, 82, 6, 0.36], [42, 74, 5, 0.62]];
    for (let i = 0; i < stars.length; i++) {
      const [ox, h, len, off] = stars[i];
      const sp = (u + off) % 1;
      const sx = cx + ox + Math.sin(sp * TAU + i) * 3.6;
      const sy = baseY - 5 - sp * h;
      crossStar(sx, sy, Math.max(2, Math.round(len * Math.sin(sp * Math.PI))), 1.12 - sp * 0.3);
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
        buf[i] = GOLD[clamp(Math.floor(dv * (GOLD.length - 0.001)), 0, GOLD.length - 1)];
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
return holyaura_hi;
}
]);
