window.pixelBatch("3711-hi",[
function(){
const mandolin_hi = (() => {
  // Mandolin 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_SUN  = [hex("#38150d"), hex("#5e2412"), hex("#8a3918"), hex("#b85422"), hex("#dc7932"), hex("#f0a24b"), hex("#facc75"), hex("#ffebae")];
  const R_TORT = [hex("#240a0a"), hex("#461412"), hex("#782616"), hex("#b44a1e"), hex("#e28636"), hex("#f5bc5e")];
  const R_EBON = [hex("#160e10"), hex("#281a1b"), hex("#402a27"), hex("#5c403a")];
  const R_IVR  = [hex("#9e835c"), hex("#c6ab7f"), hex("#e6d2a8"), hex("#f8ebd0"), hex("#fffdf2")];
  const R_GOLD = [hex("#6a4612"), hex("#a4701c"), hex("#d8a432"), hex("#f4d060"), hex("#fff4b6")];
  const R_SLV  = [hex("#58617a"), hex("#8a95b4"), hex("#bcc6de"), hex("#e4eaf6"), hex("#ffffff")];
  const OUT_D  = hex("#24111a");
  const OUT_M  = hex("#401f22");
  const OUT_L  = hex("#6a372a");
  const WHITE  = hex("#fffef6");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.08;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }

  function bodyHalfV(u) {
    if (u < -28.8 || u > 2.6) return -1;
    const k = clamp((u + 28.8) / 31.4, 0, 1);
    return 15.0 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.92 + 0.14);
  }
  function inHeadstock(u, v) {
    if (u < 22.8 || u > 32.4) return false;
    const hw = u > 30 ? 2.5 + (32.4 - u) * 0.3 : 3.6;
    return Math.abs(v) <= hw;
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);
  const sheenMask = new Uint8Array(S * S);

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx - 2, sy - 6.2);
      const rv = bodyHalfV(u);
      const rvB = bodyHalfV(uB);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      if (rv > 0 && Math.abs(v) <= rv) {
        const dr = Math.abs(v) / Math.max(1, rv);
        const dc = Math.hypot((u + 15.0) / 10.5, v / 10.8);
        if (dr > 0.90) {
          // Cream ivory binding along teardrop perimeter
          base[i] = sampleRamp(R_IVR, 0.76 - v * 0.03, sx, sy, 0.25);
        } else if (dr > 0.84) {
          base[i] = R_EBON[1];
        } else {
          // Rich sunburst spruce soundboard shading + subtle vertical grain
          const grain = (snoise(u * 0.18, v * 1.15) - 0.5) * 0.14;
          let val = 0.88 - dc * 0.58 - (v > 5 ? 0.12 : 0) + grain + noise;
          if (u < -23) val -= 0.16;
          base[i] = sampleRamp(R_SUN, val, sx, sy, 0.48);
          sheenMask[i] = 1;
        }
        occ[i] = 1;
      } else if (rvB > 0 && Math.abs(vB) <= rvB) {
        // Fluted Neapolitan bowl-back stripes!
        const rib = Math.sin(vB * 1.45) > 0 ? 0.12 : -0.06;
        base[i] = sampleRamp(R_SUN, 0.18 + rib + noise, sx, sy, 0.35);
        occ[i] = 1;
      }

      // Mottled amber tortoiseshell pickguard on lower belly
      const pgD = ((u + 12) * (u + 12)) / 86 + ((v - 6.0) * (v - 6.0)) / 20;
      if (rv > 0 && Math.abs(v) <= rv * 0.84 && pgD <= 1.0 && v >= 2.0) {
        const mottle = snoise(u * 0.72, v * 0.85) * 0.75 + hash2(sx >> 1, sy >> 1) * 0.25;
        let tv = mottle < 0.35 ? 0.16 : mottle < 0.58 ? 0.42 : mottle < 0.78 ? 0.68 : 0.88;
        if (pgD > 0.85) tv = 0.12;
        base[i] = sampleRamp(R_TORT, tv, sx, sy, 0.35);
        sheenMask[i] = 1;
      }

      // Oval dark soundhole with layered ivory/ebony rosette
      const shD = Math.hypot((u + 7.5) / 3.5, v / 4.9);
      if (shD <= 1.06 && rv > 0) {
        sheenMask[i] = 0;
        if (shD <= 0.68) base[i] = R_EBON[0];
        else if (shD <= 0.82) base[i] = sampleRamp(R_IVR, 0.78 - v * 0.04, sx, sy, 0.2);
        else if (shD <= 0.92) base[i] = R_EBON[1];
        else base[i] = sampleRamp(R_IVR, 0.62, sx, sy, 0.2);
      }

      // Narrow dark ebony neck with ivory side binding & crisp frets
      if (u >= -0.4 && u <= 23.2) {
        const hw = 3.05 - (u / 23.2) * 0.42;
        if (Math.abs(v) <= hw + 0.65) {
          if (Math.abs(v) > hw) base[i] = sampleRamp(R_IVR, v < 0 ? 0.86 : 0.36, sx, sy, 0.25);
          else {
            const fp = (u + 0.5) % 3.2;
            if (u > 1.0 && u < 22.4 && (fp < 0.32 || fp > 3.05)) base[i] = sampleRamp(R_SLV, 0.72 - v * 0.06, sx, sy, 0.2);
            else base[i] = sampleRamp(R_EBON, 0.45 - v * 0.09 + noise, sx, sy, 0.35);
            for (const du of [5.8, 12.2, 18.6]) {
              if (Math.hypot(u - du, v) <= 0.58) base[i] = R_IVR[4];
            }
          }
          occ[i] = 1;
        }
      }

      // Ornate sunburst headstock
      if (inHeadstock(u, v)) {
        base[i] = sampleRamp(R_SUN, 0.44 - Math.abs(v) * 0.08 + (v < 0 ? 0.14 : -0.06), sx, sy, 0.35);
        occ[i] = 1;
      }
    }
  }

  // Ornate engraved gold tailpiece at bottom end
  for (let u = -27.8; u <= -22.6; u += 0.28) {
    for (let v = -4.0; v <= 4.0; v += 0.28) {
      if (Math.abs(v) > 3.8 * ((u + 29) / 6.5) + 0.6) continue;
      const [x, y] = toXY(u, v);
      base[y * S + x] = sampleRamp(R_GOLD, 0.78 - v * 0.11 - (u + 25.2) * 0.04, x, y, 0.25);
      sheenMask[y * S + x] = 0;
    }
  }
  const [tgx, tgy] = toXY(-25.2, -1.2);
  base[tgy * S + tgx] = WHITE;

  // Floating ebony bridge & ivory saddle
  for (let u = -18.2; u <= -16.8; u += 0.28) for (let v = -5.8; v <= 5.8; v += 0.28) {
    const [x, y] = toXY(u, v);
    base[y * S + x] = Math.abs(v) > 5.0 || u > -17.1 ? R_EBON[0] : R_EBON[2];
    sheenMask[y * S + x] = 0;
  }
  for (let v = -4.6; v <= 4.6; v += 0.28) {
    const [x, y] = toXY(-17.5, v);
    base[y * S + x] = WHITE;
  }

  // 8 tuning pegs (4 on each side of headstock!)
  for (let p = 0; p < 4; p++) {
    const pu = 24.4 + p * 2.05;
    for (const side of [-1, 1]) {
      for (let pv = 3.2; pv <= 5.0; pv += 0.28) {
        const [x, y] = toXY(pu, side * pv);
        base[y * S + x] = R_SLV[side < 0 ? 3 : 1];
        occ[y * S + x] = 1;
      }
      for (let dv = -0.65; dv <= 0.65; dv += 0.28) for (let du = -0.65; du <= 0.65; du += 0.28) {
        const [x, y] = toXY(pu + du, side * 5.4 + dv);
        base[y * S + x] = du < 0 && dv < 0 ? WHITE : R_IVR[2];
        occ[y * S + x] = 1;
      }
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute glossy sheen body pixel list
  const sPts = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    if (sheenMask[i]) {
      const [u, v] = toUV(x, y);
      sPts.push(i, u - v * 0.55);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = -32 + (t / N) * 48;
    out.set(base);

    // 1. Diagonal white varnish gloss gliding across rounded belly
    for (let k = 0; k < sPts.length; k += 2) {
      const d = Math.abs(sPts[k + 1] - sheenPos);
      if (d < 1.1) out[sPts[k]] = WHITE;
      else if (d < 2.2) out[sPts[k]] = R_SUN[7];
    }

    // 2. Four paired double courses (8 delicate shimmering strings!)
    for (let c = 0; c < 4; c++) {
      const bv = -1.95 + c * 1.3;
      const amp = Math.sin(phase * 5 + c * 1.7) * 0.72;
      for (const pair of [-0.26, 0.26]) {
        for (let u = -24.5; u <= 23.2; u += 0.35) {
          const env = u > -18 && u < 2 ? Math.sin(((u + 18) / 20) * Math.PI) : 0;
          const [x, y] = toXY(u, bv + pair + amp * env);
          const spark = env > 0.5 && ((t + c * 3) % 6 < 2);
          out[y * S + x] = spark ? WHITE : (pair < 0 ? R_SLV[3] : R_SLV[2]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandolin_hi;
},
function(){
const sitar_hi = (() => {
  // Sitar 12fps / 30 frames
  const S = 164;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_GOURD = [hex("#3e190f"), hex("#632916"), hex("#8c3e1c"), hex("#b45724"), hex("#d47632"), hex("#eb9c4a"), hex("#f8c672"), hex("#ffe4a8")];
  const R_GOLD  = [hex("#6a4612"), hex("#a4701c"), hex("#d8a230"), hex("#f4cc56"), hex("#ffeb96"), hex("#fff8d4")];
  const R_IVR   = [hex("#9e845c"), hex("#cbb286"), hex("#e9d8b0"), hex("#f8edd2"), hex("#fffdf2")];
  const R_PEG   = [hex("#402112"), hex("#6a391e"), hex("#96552c"), hex("#c07840")];
  const R_SLV   = [hex("#58627a"), hex("#8d98b6"), hex("#c0cadf"), hex("#e5ebf7"), hex("#ffffff")];
  const OUT_D   = hex("#23111a");
  const OUT_M   = hex("#402020");
  const OUT_L   = hex("#6a3b2a");
  const WHITE   = hex("#fffef6");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.30;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);
  const inlayPts = [];

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx - 2, sy - 5.2);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      // Secondary upper gourd resonator tucked beneath neck top
      const dUp = Math.hypot((u - 25.5) / 4.5, (v - 4.8) / 4.8);
      if (dUp <= 1.0) {
        const nz = Math.sqrt(Math.max(0, 1 - dUp * dUp));
        base[i] = sampleRamp(R_GOURD, 0.25 + nz * 0.52 - v * 0.04 + noise, sx, sy, 0.4);
        occ[i] = 1;
      }

      // Main large round gourd tumba (centered u=-17, v=0)
      const dF = Math.hypot((u + 17) / 13.8, v / 13.3);
      const dB = Math.hypot((uB + 17) / 13.8, vB / 13.3);
      if (dF <= 1.0) {
        const nz = Math.sqrt(Math.max(0, 1 - dF * dF));
        const grain = (snoise(u * 0.28, v * 0.72) - 0.5) * 0.16;
        let val = 0.28 + nz * 0.50 - (u + 17) * -0.008 - v * 0.025 + grain + noise;
        if (v < -6 && u > -24 && u < -10) val += 0.20;
        base[i] = sampleRamp(R_GOURD, val, sx, sy, 0.45);
        // Intricate floral ivory & gold inlay ring around gourd face!
        if (dF >= 0.72 && dF <= 0.85) {
          const theta = Math.atan2(v, u + 17);
          const pat = Math.sin(theta * 14) > 0.15;
          base[i] = pat ? R_IVR[3] : R_GOLD[2];
          inlayPts.push(i, theta);
        } else if (dF >= 0.67 && dF < 0.72 || dF > 0.85 && dF <= 0.89) {
          base[i] = R_GOURD[0];
        }
        // Inner decorative rosette ring around bridge
        if (dF >= 0.34 && dF <= 0.43) {
          const theta = Math.atan2(v, u + 17);
          base[i] = Math.sin(theta * 10) > 0 ? R_IVR[3] : R_GOURD[1];
        }
        occ[i] = 1;
      } else if (dB <= 1.0) {
        base[i] = sampleRamp(R_GOURD, 0.16 + noise, sx, sy, 0.35);
        occ[i] = 1;
      }

      // Long slender ornate neck dandi (u from -5.5 to +31.5)
      if (u >= -5.5 && u <= 31.5) {
        const hw = 3.25 - ((u + 5.5) / 37) * 0.42;
        if (Math.abs(v) <= hw) {
          if (Math.abs(v) > hw - 0.65) {
            // Carved ivory side binding
            base[i] = sampleRamp(R_IVR, v < 0 ? 0.85 : 0.38, sx, sy, 0.25);
          } else {
            const wg = (snoise(u * 0.22, v * 1.4) - 0.5) * 0.16;
            base[i] = sampleRamp(R_GOURD, 0.48 - v * 0.10 + wg, sx, sy, 0.4);
          }
          // Raised arched brass frets (pardas)
          const fp = (u + 4.5) % 3.0;
          if (u > -3.5 && u < 29.5 && fp < 0.42) {
            base[i] = sampleRamp(R_GOLD, 0.72 - v * 0.09, sx, sy, 0.25);
          }
          occ[i] = 1;
        }
      }

      // Carved lotus ivory finial tip at headstock top
      if (u > 30.8 && u <= 35.4) {
        const t = (u - 30.8) / 4.6;
        const hw = 2.9 * (1 - t * 0.72) + Math.sin(t * Math.PI * 2) * 0.45;
        if (Math.abs(v) <= hw) {
          base[i] = sampleRamp(R_IVR, 0.82 - Math.abs(v) * 0.12 + t * 0.16, sx, sy, 0.25);
          occ[i] = 1;
        }
      }
    }
  }

  // Carved bone jawari bridge at center of gourd
  for (let u = -20.0; u <= -18.0; u += 0.3) for (let v = -4.2; v <= 4.2; v += 0.3) {
    const [x, y] = toXY(u, v);
    base[y * S + x] = Math.abs(v) > 3.7 ? R_GOURD[0] : v < -1 ? WHITE : R_IVR[2];
  }

  // Large lateral carved wooden sitar tuning pegs (khuntis)
  const bigPegs = [18, 22.5, 26.5, 29.6];
  for (let p = 0; p < bigPegs.length; p++) {
    const pu = bigPegs[p];
    const side = p % 2 === 0 ? -1 : 1;
    for (let pv = 2.8; pv <= 8.2; pv += 0.3) {
      for (let du = -0.55; du <= 0.55; du += 0.3) {
        const [x, y] = toXY(pu + du, side * pv);
        base[y * S + x] = sampleRamp(R_PEG, du < 0 ? 0.72 : 0.25, x, y, 0.25);
        occ[y * S + x] = 1;
      }
    }
    // Ornate ivory finial bead on peg tip
    for (let dv = -1.1; dv <= 1.1; dv += 0.3) for (let du = -1.1; du <= 1.1; du += 0.3) {
      if (du * du + dv * dv <= 1.15) {
        const [x, y] = toXY(pu + du, side * 8.4 + dv);
        base[y * S + x] = du < 0 && dv < 0 ? WHITE : R_IVR[2];
        occ[y * S + x] = 1;
      }
    }
  }
  // Row of small sympathetic taraf pegs along lower edge of neck
  for (let p = 0; p < 6; p++) {
    const pu = -1.0 + p * 2.8;
    for (let pv = 3.2; pv <= 4.7; pv += 0.3) {
      const [x, y] = toXY(pu, pv);
      base[y * S + x] = R_PEG[2];
      occ[y * S + x] = 1;
    }
    const [kx, ky] = toXY(pu, 5.0);
    base[ky * S + kx] = R_IVR[3];
    base[ky * S + kx + 1] = R_IVR[2];
    occ[ky * S + kx] = occ[ky * S + kx + 1] = 1;
  }

  // Specular wood highlight dot on upper gourd shoulder
  const [hx, hy] = toXY(-19.5, -8.5);
  base[hy * S + hx] = WHITE;
  base[hy * S + hx + 1] = R_GOURD[7];

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Traveling golden shimmer tracing smoothly around the ornate gourd inlay ring!
    const wavePos = phase - Math.PI;
    for (let k = 0; k < inlayPts.length; k += 2) {
      const idx = inlayPts[k];
      const theta = inlayPts[k + 1];
      const diff = Math.abs(Math.atan2(Math.sin(theta - wavePos), Math.cos(theta - wavePos)));
      if (diff < 0.28) out[idx] = WHITE;
      else if (diff < 0.62) out[idx] = R_GOLD[4];
      else if (diff < 0.96) out[idx] = R_GOLD[3];
    }

    // 2. Shimmering long silver main strings + faint sympathetic strings vibrating
    for (let s = 0; s < 4; s++) {
      const bv = -1.6 + s * 1.05;
      const amp = Math.sin(phase * 5 + s * 1.9) * 0.72;
      for (let u = -19.2; u <= 29.2; u += 0.34) {
        const env = u > -18 && u < 28 ? Math.sin(((u + 18) / 46) * Math.PI) : 0;
        const [x, y] = toXY(u, bv + amp * env);
        const lit = Math.abs(amp) > 0.45 && (s === 1 || s === 2);
        out[y * S + x] = lit ? WHITE : (s % 2 === 0 ? R_SLV[3] : R_SLV[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sitar_hi;
},
function(){
const balalaika_hi = (() => {
  // Balalaika 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WOOD = [hex("#583219"), hex("#824d24"), hex("#ae6f32"), hex("#cf9246"), hex("#e6b662"), hex("#f6d686"), hex("#ffecad")];
  const R_DARK = [hex("#241412"), hex("#3a221c"), hex("#543326"), hex("#744a34")];
  const R_RED  = [hex("#6a1a1e"), hex("#a82c2c"), hex("#d8423e"), hex("#f57c6e")];
  const R_IVR  = [hex("#c4a878"), hex("#e8d4a8"), hex("#fbf0d2")];
  const R_SLV  = [hex("#5c667e"), hex("#8f9ab8"), hex("#c2cde2"), hex("#e7edf8"), hex("#ffffff")];
  const OUT_D  = hex("#24121b");
  const OUT_M  = hex("#422322");
  const OUT_L  = hex("#6e422e");
  const WHITE  = hex("#fffef6");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 84;
  const sc = 2.08;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }

  function triHalfV(u) {
    if (u < -27.2 || u > 4.2) return -1;
    const k = (u + 27.2) / 31.4;
    let hw = Math.max(2.0, (1 - k) * 18.2);
    if (u < -25.0) hw = Math.min(hw, 16.5 + (u + 27.2) * 0.78);
    return hw;
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx - 2, sy - 6.0);
      const hw = triHalfV(u);
      const hwB = triHalfV(uB);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      if (hw > 0 && Math.abs(v) <= hw) {
        const edge = Math.abs(v) > hw - 1.35 || u < -25.6;
        if (edge) {
          base[i] = sampleRamp(R_DARK, v < 0 ? 0.68 : 0.25, sx, sy, 0.35);
        } else if (u < -19.2) {
          // Dark inlaid lower protective pickguard apron
          const g = (snoise(u * 0.3, v * 0.9) - 0.5) * 0.14;
          base[i] = sampleRamp(R_DARK, 0.35 - v * 0.015 + g, sx, sy, 0.38);
          if (Math.abs(u + 19.4) < 0.35) base[i] = R_IVR[1];
        } else {
          // Crisp straight-grained pale spruce soundboard with folk polish!
          const plank = Math.floor((v + 20) * 0.6) % 2 === 0 ? 0.04 : -0.02;
          const grain = (snoise(u * 0.10, v * 1.45) - 0.5) * 0.18 + Math.sin(v * 2.8) * 0.05;
          let val = 0.62 - v * 0.022 + plank + grain + noise;
          if (v < -7.5 && u > -20 && u < -6) val += 0.18;
          if (v > 7) val -= 0.12;
          base[i] = sampleRamp(R_WOOD, val, sx, sy, 0.42);
          // Delicate thin folk border pinstripe inside dark binding
          if (Math.abs(v) > hw - 2.15) base[i] = R_RED[2];
        }
        occ[i] = 1;
      } else if (hwB > 0 && Math.abs(vB) <= hwB) {
        base[i] = sampleRamp(R_WOOD, 0.18 + (Math.sin(vB * 1.1) > 0 ? 0.08 : -0.04), sx, sy, 0.35);
        occ[i] = 1;
      }

      // Small round soundhole with decorative red & cream folk rosette ring
      const shD = Math.hypot(u + 10.0, v);
      if (shD <= 3.7 && hw > 0) {
        if (shD <= 2.2) base[i] = R_DARK[0];
        else if (shD <= 2.7) base[i] = R_IVR[2];
        else if (shD <= 3.35) base[i] = Math.sin(Math.atan2(v, u + 10) * 12) > 0 ? R_RED[2] : R_RED[1];
        else base[i] = R_DARK[1];
      }

      // Slender dark neck & crisp silver frets
      if (u >= 2.0 && u <= 25.2) {
        const nhw = 2.05;
        if (Math.abs(v) <= nhw) {
          const fp = (u - 2.0) % 3.2;
          if (u > 3.0 && u < 24.4 && fp < 0.32) base[i] = sampleRamp(R_SLV, 0.72 - v * 0.1, sx, sy, 0.2);
          else base[i] = sampleRamp(R_DARK, 0.42 - v * 0.12 + noise, sx, sy, 0.32);
          occ[i] = 1;
        }
      }

      // Characteristic flared trapezoidal headstock
      if (u > 25.0 && u <= 32.8) {
        const hhw = 2.05 + ((u - 25.0) / 7.8) * 2.1;
        if (Math.abs(v) <= hhw) {
          const wg = (snoise(u * 0.3, v * 1.2) - 0.5) * 0.14;
          base[i] = sampleRamp(R_WOOD, 0.54 - v * 0.08 + wg, sx, sy, 0.38);
          occ[i] = 1;
        }
      }
    }
  }

  // Carved wooden floating bridge with ivory saddle
  for (let v = -4.2; v <= 4.2; v += 0.28) {
    for (let u = -18.5; u <= -17.5; u += 0.28) {
      const [x, y] = toXY(u, v);
      base[y * S + x] = u < -18.1 ? R_IVR[2] : R_DARK[2];
    }
  }
  // Bone nut
  for (let v = -2.0; v <= 2.0; v += 0.28) {
    const [x, y] = toXY(25.0, v);
    base[y * S + x] = WHITE;
  }

  // 3 silver tuning pegs on flared headstock (2 top, 1 bottom)
  for (const [pu, pv, sgn] of [[27.6, -4.6, -1], [30.7, -5.0, -1], [29.2, 4.9, 1]]) {
    for (let d = 0; d <= 1.2; d += 0.28) {
      const [x, y] = toXY(pu, pv - sgn * d);
      base[y * S + x] = R_SLV[2];
      occ[y * S + x] = 1;
    }
    for (let dv = -0.8; dv <= 0.8; dv += 0.28) for (let du = -0.8; du <= 0.8; du += 0.28) {
      const [x, y] = toXY(pu + du, pv + sgn * 0.9 + dv);
      base[y * S + x] = du < 0 && dv < 0 ? WHITE : R_SLV[3];
      occ[y * S + x] = 1;
    }
  }

  // Tiny brass strap button on lower apex edge
  for (const [bu, bv] of [[-27.5, 0], [-25.5, -16], [-25.5, 16]]) {
    const [x, y] = toXY(bu, bv);
    base[y * S + x] = R_IVR[2];
    occ[y * S + x] = 1;
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 98 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(base);

    // 3 crisply plucked vibrating strings over the small round soundhole!
    for (let s = 0; s < 3; s++) {
      const bv = -1.1 + s * 1.1;
      const local = (t - s * 8 + N) % N;
      const pluck = local < 8;
      const amp = pluck ? Math.sin(local * 2.35) * (1 - local / 8.5) * 1.65 : 0;
      for (let u = -18.2; u <= 25.0; u += 0.34) {
        const env = u > -17 && u < 24 ? Math.sin(((u + 17) / 41) * Math.PI) : 0;
        const [x, y] = toXY(u, bv + amp * env);
        out[y * S + x] = pluck && local < 4 ? WHITE : R_SLV[3];
        if (pluck && Math.abs(amp) > 0.6 && (Math.round(u) & 1) === 0) {
          const [gx, gy] = toXY(u, bv - amp * env * 0.65);
          out[gy * S + gx] = R_SLV[2];
        }
      }
      if (pluck && local < 3) {
        const [sx, sy] = toXY(-10.0, bv);
        out[sy * S + sx] = WHITE;
        out[sy * S + sx - 1] = R_IVR[2];
        out[sy * S + sx + 1] = R_IVR[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balalaika_hi;
},
function(){
const lute_hi = (() => {
  // Troubadour Lute 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_SPR  = [hex("#462312"), hex("#6f391b"), hex("#9d5627"), hex("#c77838"), hex("#e29c52"), hex("#f2be72"), hex("#fcda9c"), hex("#ffefd0")];
  const R_RIB  = [hex("#2d160e"), hex("#4d2515"), hex("#743b20"), hex("#a25a2e")];
  const R_DARK = [hex("#221210"), hex("#3c2019"), hex("#5c3224"), hex("#804b34")];
  const R_CARV = [hex("#8c652c"), hex("#be9042"), hex("#e4ba64"), hex("#fae096"), hex("#fff7d4")];
  const R_SLV  = [hex("#58627a"), hex("#8c97b6"), hex("#c0cadf"), hex("#e5ebf7"), hex("#ffffff")];
  const OUT_D  = hex("#23121b");
  const OUT_M  = hex("#402122");
  const OUT_L  = hex("#6a3d2d");
  const WHITE  = hex("#fffef6");

  const ang = -0.68;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.08;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }

  function bodyHalfV(u) {
    if (u < -28.0 || u > 4.2) return -1;
    const k = clamp((u + 28.0) / 32.2, 0, 1);
    return 15.3 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.90 + 0.16);
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const [uB, vB] = toUV(sx - 2, sy - 7.8);
      const maxV = bodyHalfV(u);
      const maxVB = bodyHalfV(uB);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      if (maxV > 0 && Math.abs(v) <= maxV) {
        const dr = Math.abs(v) / Math.max(1, maxV);
        const grain = (snoise(u * 0.12, v * 1.1) - 0.5) * 0.16;
        let val = 0.60 - v * 0.022 + grain + noise;
        if (v < -4.5 && u > -24) val += 0.14;
        if (v > 6 || u < -23) val -= 0.18;
        if (Math.hypot((u + 15) / 7, (v + 7.5) / 2.8) <= 1.0) val += 0.22;
        if (dr > 0.92) {
          base[i] = sampleRamp(R_DARK, v < 0 ? 0.65 : 0.22, sx, sy, 0.3);
        } else {
          base[i] = sampleRamp(R_SPR, val, sx, sy, 0.42);
        }
        occ[i] = 1;
      } else if (maxVB > 0 && Math.abs(vB) <= maxVB) {
        // Authentic alternating dark/light lute bowl stave ribs!
        const rib = Math.sin(vB * 1.18) > 0 ? 0.72 : 0.24;
        const seam = Math.abs(Math.sin(vB * 1.18)) < 0.14;
        base[i] = seam ? R_RIB[0] : sampleRamp(R_RIB, rib - (vB > 0 ? 0.18 : 0), sx, sy, 0.36);
        occ[i] = 1;
      }

      // Wide medieval neck with dark outer stripes & tied gut frets
      if (u >= 2.0 && u <= 22.4) {
        const hw = 3.65 - ((u - 2.0) / 20.4) * 0.42;
        if (Math.abs(v) <= hw) {
          const wg = (snoise(u * 0.25, v * 1.3) - 0.5) * 0.12;
          base[i] = Math.abs(v) > hw - 0.7 ? sampleRamp(R_DARK, v < 0 ? 0.62 : 0.24, sx, sy, 0.3) : sampleRamp(R_SPR, 0.34 - v * 0.08 + wg, sx, sy, 0.36);
          const fp = (u - 2.0) % 3.1;
          if (u > 3.0 && u < 21.6 && fp < 0.30) base[i] = R_CARV[2];
          occ[i] = 1;
        }
      }
    }
  }

  // Carved dark wooden bridge bar with mustache finials
  for (let v = -5.6; v <= 5.6; v += 0.28) {
    for (let u = -19.8; u <= -18.2; u += 0.28) {
      const [x, y] = toXY(u, v);
      base[y * S + x] = Math.abs(v) > 4.6 ? R_CARV[1] : R_DARK[1];
    }
  }

  // Iconic sharp backward-bent medieval lute pegbox!
  for (let step = 0; step <= 11.4; step += 0.26) {
    const pu = 22.0 + step * 0.75;
    const pv = step * 0.92;
    const hw = 2.65 - step * 0.08;
    for (let w = -hw; w <= hw; w += 0.26) {
      const [x, y] = toXY(pu + w * 0.7, pv - w * 0.7);
      const val = 0.48 - w * 0.14;
      base[y * S + x] = sampleRamp(R_SPR, val, x, y, 0.35);
      occ[y * S + x] = 1;
    }
  }
  // Lateral carved wooden tuning pegs protruding both sides of angled pegbox
  for (let p = 0; p < 4; p++) {
    const pu = 23.8 + p * 2.05;
    const pv = 2.2 + p * 2.45;
    for (const sgn of [-1, 1]) {
      for (let d = 1.6; d <= 3.3; d += 0.28) {
        const [x, y] = toXY(pu + sgn * d * 0.85, pv - sgn * d * 0.58);
        base[y * S + x] = R_DARK[2];
        occ[y * S + x] = 1;
      }
      for (let dv = -0.7; dv <= 0.7; dv += 0.28) for (let du = -0.7; du <= 0.7; du += 0.28) {
        const [x, y] = toXY(pu + sgn * 3.1 + du, pv - sgn * 2.1 + dv);
        base[y * S + x] = du < 0 && dv < 0 ? R_SPR[6] : R_CARV[1];
        occ[y * S + x] = 1;
      }
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute pierced carved rosette pixels for soft glowing golden rim animation
  const rosPts = [];
  for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
    const [u, v] = toUV(sx, sy);
    const d = Math.hypot(u + 8.2, v);
    if (d <= 4.7) rosPts.push(sy * S + sx, d, u + 8.2, v);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    out.set(base);

    // 1. Intricate pierced gothic rose rosette with warm breathing golden glow!
    for (let k = 0; k < rosPts.length; k += 4) {
      const idx = rosPts[k];
      const d = rosPts[k + 1];
      const du = rosPts[k + 2], dv = rosPts[k + 3];
      const angR = Math.atan2(dv, du);
      if (d > 3.6) {
        out[idx] = pulse > 0.58 ? R_CARV[3] : pulse > 0.3 ? R_CARV[2] : R_CARV[1];
      } else if (d > 3.2) {
        out[idx] = R_DARK[0];
      } else {
        // Delicate pierced geometric star lattice carving
        const petal = Math.abs(Math.sin(angR * 6)) * 1.4 + Math.abs(Math.cos(d * 3.8)) * 0.9;
        if (petal > 1.32 || d < 0.7) {
          out[idx] = pulse > 0.72 ? R_CARV[4] : pulse > 0.4 ? R_CARV[2] : R_CARV[1];
        } else {
          out[idx] = R_DARK[0];
        }
      }
    }

    // 2. Four gently waving paired lute courses
    for (let s = 0; s < 4; s++) {
      const bv = -1.9 + s * 1.25;
      const amp = Math.sin(phase - s * 0.9) * 0.8;
      for (const pair of [-0.22, 0.22]) {
        for (let u = -19.2; u <= 22.2; u += 0.34) {
          const env = u > -18 && u < 21 ? Math.sin(((u + 18) / 39) * Math.PI) : 0;
          const [x, y] = toXY(u, bv + pair + amp * env);
          out[y * S + x] = (s === 1 && Math.abs(amp) > 0.5) ? WHITE : (pair < 0 ? R_SLV[3] : R_CARV[2]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lute_hi;
},
function(){
const erhu_hi = (() => {
  // Erhu 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_EBON = [hex("#120d14"), hex("#221824"), hex("#372838"), hex("#523d50"), hex("#745a6e"), hex("#9e8296")];
  const R_SKIN = [hex("#4d3826"), hex("#7b5d3f"), hex("#aa885e"), hex("#cfaf82"), hex("#e9cfa4"), hex("#f8e6c4")];
  const R_BAMB = [hex("#5c3014"), hex("#8c4d20"), hex("#be7230"), hex("#e29d4e"), hex("#f6c97a"), hex("#ffebb2")];
  const R_SLV  = [hex("#6a738c"), hex("#a4aec8"), hex("#d8e0f0"), hex("#ffffff")];
  const R_SILK = [hex("#6a161c"), hex("#a8242c"), hex("#de3c44"), hex("#ff7a78")];
  const OUT_D  = hex("#1a101d");
  const OUT_M  = hex("#2e1e30");
  const OUT_L  = hex("#4f3b4f");
  const WHITE  = hex("#fffef9");

  // Pre-build static erhu body centered around bx=54
  const bx = 54;
  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Carved stepped ebony pedestal base beneath hexagonal soundbox (y:135..143)
  for (let y = 135; y <= 143; y++) {
    const hw = y < 138 ? 11 : y < 141 ? 14 : 16;
    for (let x = bx - hw; x <= bx + hw; x++) {
      const tx = (x - (bx - hw)) / (hw * 2);
      setB(x, y, sampleRamp(R_EBON, 0.25 + (tx < 0.35 ? 0.35 : 0.1 * (1 - tx)) - (y > 141 ? 0.15 : 0), x, y, 0.32));
    }
  }

  // Tall slender carved ebony stem (y:18..134)
  for (let y = 18; y <= 134; y++) {
    for (let x = bx - 4; x <= bx + 4; x++) {
      const tx = (x - (bx - 4)) / 8;
      let v = 0.22 + (1 - Math.abs(tx - 0.32)) * 0.48;
      if (tx < 0.15) v += 0.12;
      setB(x, y, sampleRamp(R_EBON, v, x, y, 0.35));
    }
  }
  // Ornate curved scroll finial at top of neck (y:12..21)
  for (let dy = -6; dy <= 5; dy++) for (let dx = -6; dx <= 5; dx++) {
    const d = Math.hypot(dx + 0.5, dy + 0.5);
    if (d <= 5.2 && !(dx > 2 && dy < -2)) {
      setB(bx + dx, 18 + dy, sampleRamp(R_EBON, 0.62 - (dx + dy) * 0.08, bx + dx, 18 + dy, 0.3));
    }
  }
  setB(bx - 3, 14, R_EBON[5]);

  // Two long turned ebony tuning pegs protruding left from upper neck!
  for (const py of [30, 46]) {
    for (let x = bx - 29; x <= bx - 4; x++) {
      const taper = (x - (bx - 29)) / 25;
      const hw = 3.2 - taper * 0.8;
      for (let dy = Math.ceil(-hw); dy <= Math.floor(hw); dy++) {
        const ty = (dy + hw) / (hw * 2);
        const bead = Math.abs(x - (bx - 16)) < 2 ? 0.15 : 0;
        setB(x, py + dy, sampleRamp(R_EBON, 0.65 - ty * 0.42 + bead, x, py + dy, 0.32));
      }
    }
    // Decorative round peg knob with ivory end dot
    for (let dy = -5; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (Math.hypot(dx / 3.8, dy / 4.8) <= 1.0) {
        setB(bx - 30 + dx, py + dy, sampleRamp(R_EBON, 0.62 - (dx + dy) * 0.12, bx - 30 + dx, py + dy, 0.3));
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dx * dx + dy * dy <= 2) setB(bx - 31 + dx, py + dy, R_SKIN[5]);
    }
  }

  // Crimson silk qianjin string-tie cord wrapped around mid-neck
  for (let y = 67; y <= 73; y++) {
    for (let x = bx - 6; x <= bx + 7; x++) {
      const wave = ((x + y) & 1) === 0 ? 0.12 : -0.06;
      setB(x, y, sampleRamp(R_SILK, 0.62 - (y - 67) * 0.08 + wave, x, y, 0.25));
    }
  }
  // Tiny crimson tassel tuft hanging left
  for (let y = 73; y <= 78; y++) for (let x = bx - 7; x <= bx - 5; x++) {
    setB(x, y, y === 78 ? R_SILK[0] : R_SILK[2]);
  }

  // Hexagonal python-skin resonator soundbox (centered bx, y=118)
  function hexHalfW(dy) {
    const ady = Math.abs(dy);
    if (ady > 20) return -1;
    if (ady > 10) return 22 - (ady - 10) * 1.15;
    return 22;
  }
  // Rear cylindrical ebony hexagonal body depth extending right
  for (let dy = -20; dy <= 20; dy++) {
    const hw = hexHalfW(dy);
    for (let dx = Math.round(hw - 2); dx <= Math.round(hw + 12); dx++) {
      setB(bx + dx, 118 + dy, sampleRamp(R_EBON, 0.34 - (dy + 20) * 0.008 - ((dx - hw) / 14) * 0.2, bx + dx, 118 + dy, 0.35));
    }
  }
  // Front hexagonal ebony frame + diamond-patterned python snakeskin membrane!
  for (let dy = -20; dy <= 20; dy++) {
    const hw = hexHalfW(dy);
    for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
      const border = Math.abs(dx) >= hw - 3.6 || Math.abs(dy) >= 17;
      if (border) {
        setB(bx + dx, 118 + dy, sampleRamp(R_EBON, 0.56 - (dx + dy) * 0.015, bx + dx, 118 + dy, 0.32));
      } else {
        // Authentic python-skin diamond rosette scale lattice!
        const u = (dx + dy) * 0.28;
        const v = (dx - dy) * 0.28;
        const du = Math.abs((u - Math.floor(u)) - 0.5);
        const dv = Math.abs((v - Math.floor(v)) - 0.5);
        const cell = du + dv;
        const fine = (hash2(dx, dy) - 0.5) * 0.08;
        let sv = 0.72 - dx * 0.008 - dy * 0.008 + fine;
        if (cell < 0.24) sv -= 0.42;
        else if (cell < 0.42) sv -= 0.14;
        else if (cell > 0.78) sv -= 0.26;
        setB(bx + dx, 118 + dy, sampleRamp(R_SKIN, sv, bx + dx, 118 + dy, 0.4));
      }
    }
  }

  // Carved miniature wooden bridge at center of snakeskin
  for (let y = 115; y <= 121; y++) for (let x = bx - 3; x <= bx + 4; x++) {
    setB(x, y, y === 115 ? R_BAMB[4] : R_BAMB[1]);
  }
  // Two taut silver strings running from pegs through qianjin to bridge
  for (let y = 32; y <= 118; y++) {
    setB(bx + 5, y, R_SLV[2]);
    setB(bx + 9, y, R_SLV[3]);
  }

  // Selective outline around erhu body
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 116 ? OUT_D : y < 40 ? OUT_L : OUT_M;
      }
    }
  }

  let bx0 = S, bx1 = 0, by0 = S, by1 = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (base[y * S + x]) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  }

  function setO(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    out[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bowShift = Math.round(Math.sin(phase) * 16);
    const swayX = Math.round(Math.sin(phase) * 1.8);
    out.fill(0);

    // Subtle body sway responding to bow stroke
    for (let y = by0; y <= by1; y++) {
      const src = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const c = base[src + x];
        if (c) setO(x + swayX, y, c);
      }
    }

    // Long rightward bamboo & white horsehair bow gliding left-right across strings!
    const bowL = 36 + bowShift;
    const bowR = 122 + bowShift;
    const hairY = 97;

    // White horsehair ribbon (outlined subtly for crisp readability)
    for (let x = bowL; x <= bowR; x++) {
      setO(x, hairY - 2, OUT_M);
      setO(x, hairY - 1, WHITE);
      setO(x, hairY, R_SLV[2]);
      setO(x, hairY + 1, OUT_D);
    }

    // Arched varnished bamboo bow stick above horsehair with subtle bamboo nodes!
    for (let x = bowL - 1; x <= bowR + 1; x++) {
      const k = clamp((x - bowL) / (bowR - bowL), 0, 1);
      const arch = Math.round(Math.sin(k * Math.PI) * 8.5);
      const sy = hairY - 2 - arch;
      const isNode = Math.abs(k - 0.25) < 0.015 || Math.abs(k - 0.55) < 0.015 || Math.abs(k - 0.82) < 0.015;
      setO(x, sy - 3, OUT_M);
      setO(x, sy - 2, isNode ? R_BAMB[1] : R_BAMB[4]);
      setO(x, sy - 1, isNode ? R_BAMB[2] : R_BAMB[3]);
      setO(x, sy, isNode ? R_BAMB[0] : R_BAMB[1]);
      setO(x, sy + 1, OUT_D);
    }

    // Carved ebony frog grip with red silk tie at right end of bow
    for (let dy = -6; dy <= 3; dy++) for (let dx = -5; dx <= 4; dx++) {
      const edge = dy === -6 || dy === 3 || dx === -5 || dx === 4;
      setO(bowR + dx, hairY + dy, edge ? OUT_D : dx < 0 && dy < -1 ? R_EBON[3] : R_EBON[1]);
    }
    setO(bowR - 2, hairY - 2, R_SILK[2]);
    setO(bowR - 1, hairY - 2, R_SILK[3]);
    setO(bowR - 2, hairY - 1, R_SILK[1]);
    // Bound bamboo tip on left end
    for (let dy = -4; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const edge = dy === -4 || dy === 2 || dx === -2 || dx === 2;
      setO(bowL + dx, hairY + dy, edge ? OUT_M : R_BAMB[dy < -1 ? 4 : 2]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return erhu_hi;
},
function(){
const oboe_hi = (() => {
  // Oboe 12fps / 28 frames
  const S = 164;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_GREN = [hex("#0e0e18"), hex("#191a2a"), hex("#26283e"), hex("#383c59"), hex("#50577c"), hex("#727ba6"), hex("#a2add2")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_CANE = [hex("#7a4c22"), hex("#a86e34"), hex("#d4964e"), hex("#f0c278"), hex("#ffebaf")];
  const R_CORK = [hex("#6a161d"), hex("#a62630"), hex("#dc424c")];
  const OUT_D  = hex("#141020");
  const OUT_M  = hex("#251e34");
  const OUT_L  = hex("#454064");
  const WHITE  = hex("#ffffff");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.34;

  function toUV(sx, sy) {
    const dx = (sx - cx) / sc;
    const dy = (sy - cy) / sc;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function toXY(u, v) {
    return [Math.round(cx + (u * ca - v * sa) * sc), Math.round(cy + (u * sa + v * ca) * sc)];
  }

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);
  const tubePts = [];

  for (let sy = 6; sy < S - 6; sy++) {
    for (let sx = 6; sx < S - 6; sx++) {
      const i = sy * S + sx;
      const [u, v] = toUV(sx, sy);
      const noise = (hash2(sx, sy) - 0.5) * 0.04;

      if (u >= -30.5 && u <= 27.2) {
        let hw = 3.65 - ((u + 30.5) / 57.7) * 1.15;
        if (u < -19.8) {
          const k = (-19.8 - u) / 10.7;
          hw = 3.55 + k * k * 4.35;
        }
        if (Math.abs(v) <= hw) {
          const nv = v / hw;
          // Cylindrical glossy grenadilla wood tube lighting
          let val = 0.28 + Math.sqrt(Math.max(0, 1 - nv * nv)) * 0.36 - nv * 0.28 + noise;
          if (nv < -0.55) val += 0.20;
          if (nv > 0.55) val -= 0.16;
          // Silver tenon ferrule rings at bell, lower/upper joint & neck!
          const isTenon = Math.abs(u + 20.0) < 0.85 || Math.abs(u + 1.8) < 0.85 || Math.abs(u - 24.4) < 0.85 || u < -29.2;
          if (isTenon) {
            base[i] = sampleRamp(R_SLV, 0.55 - nv * 0.42 + (nv < -0.3 ? 0.16 : 0), sx, sy, 0.3);
          } else {
            base[i] = sampleRamp(R_GREN, val, sx, sy, 0.4);
            if (nv < -0.18 && nv > -0.78) tubePts.push(i, u, nv);
          }
          occ[i] = 1;
        }
      }

      // Dark open recessed bell throat cavity at lower-left end
      if (u >= -31.2 && u <= -29.2) {
        const dBell = Math.hypot((u + 30.0) / 1.1, v / 5.4);
        if (dBell <= 1.0) {
          base[i] = dBell > 0.72 ? R_SLV[3] : R_GREN[0];
          occ[i] = 1;
        }
      }

      // Crimson thread wrapping & silver staple + split cane double reed!
      if (u > 27.0 && u <= 30.2 && Math.abs(v) <= 1.65) {
        if (u <= 28.7) {
          const wrap = (Math.floor(u * 3) & 1) === 0 ? 0.12 : -0.1;
          base[i] = sampleRamp(R_CORK, 0.65 - v * 0.15 + wrap, sx, sy, 0.25);
        } else {
          base[i] = sampleRamp(R_SLV, 0.68 - v * 0.25, sx, sy, 0.25);
        }
        occ[i] = 1;
      }
      if (u > 30.0 && u <= 35.0) {
        const hw = 1.6 + (u - 30.0) * 0.25;
        if (Math.abs(v) <= hw) {
          const centerSplit = Math.abs(v) < 0.22 && u > 31.8 ? -0.25 : 0;
          base[i] = sampleRamp(R_CANE, 0.62 - v * 0.18 + centerSplit, sx, sy, 0.3);
          occ[i] = 1;
        }
      }

      // Delicate silver axle keywork rod running along upper edge
      if (u >= -19.2 && u <= 22.8 && v >= -4.6 && v <= -3.7) {
        base[i] = sampleRamp(R_SLV, v < -4.1 ? 0.80 : 0.32, sx, sy, 0.25);
        occ[i] = 1;
      }
      // Subtle lower side thumb rest & post rod
      if (u >= -18 && u <= 6 && v >= 3.6 && v <= 4.3) {
        base[i] = sampleRamp(R_SLV, v < 3.9 ? 0.65 : 0.25, sx, sy, 0.25);
        occ[i] = 1;
      }
    }
  }

  // Tiny silver mounting pillars linking rod to body
  for (let u = -18; u <= 21; u += 6.5) {
    for (let v = -3.8; v <= -2.4; v += 0.3) {
      const [x, y] = toXY(u, v);
      base[y * S + x] = R_SLV[2];
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenU = -28 + (t / N) * 58;
    const activeKey = Math.floor((t / N) * 7);
    out.set(base);

    // 1. Traveling sharp white sheen gliding along polished black grenadilla tube
    for (let k = 0; k < tubePts.length; k += 3) {
      const d = Math.abs(tubePts[k + 1] - sheenU);
      if (d < 1.8) out[tubePts[k]] = WHITE;
      else if (d < 4.0) out[tubePts[k]] = R_GREN[6];
    }

    // 2. Seven delicate silver key cups opening & closing sequentially top-to-bottom!
    for (let i = 0; i < 7; i++) {
      const ku = 18.5 - i * 5.8;
      const open = i === activeKey || (i === (activeKey + 6) % 7 && (t % 4 < 2));
      const vShift = open ? -1.45 : 0;
      const kv = -1.5 + vShift;
      // Connecting arm from axle rod to key cup
      for (let v = -4.2; v <= kv; v += 0.3) {
        const [ax, ay] = toXY(ku, v);
        out[ay * S + ax] = R_SLV[2];
      }
      // Sculpted silver key cup oval
      for (let du = -2.1; du <= 2.1; du += 0.28) {
        for (let dv = -1.85; dv <= 1.85; dv += 0.28) {
          const d = Math.hypot(du / 2.0, dv / 1.75);
          if (d <= 1.0) {
            const [kx, ky] = toXY(ku + du, kv + dv);
            let sv = open ? 0.90 - d * 0.22 : 0.65 - (du + dv) * 0.16;
            if (d > 0.82) sv = 0.28;
            out[ky * S + kx] = sampleRamp(R_SLV, sv, kx, ky, 0.22);
          }
        }
      }
      // Key tone-hole shadow visible beneath raised open cup
      if (open) {
        for (let du = -1.1; du <= 1.1; du += 0.35) for (let dv = -0.8; dv <= 0.8; dv += 0.35) {
          const [hx, hy] = toXY(ku + du, -0.4 + dv);
          out[hy * S + hx] = R_GREN[0];
        }
      }
      // Side pinky spatula keys near lower joint
      if (i >= 4) {
        for (let du = -1.2; du <= 1.2; du += 0.35) {
          const [sx, sy] = toXY(ku + du, 4.1);
          out[sy * S + sx] = i === activeKey ? WHITE : R_SLV[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oboe_hi;
},
function(){
const bassoon_hi = (() => {
  // Bassoon 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WOOD = [hex("#380f10"), hex("#5e1c18"), hex("#8c2d20"), hex("#b84329"), hex("#d8653e"), hex("#ee9260"), hex("#fac492"), hex("#ffe4be")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_IVR  = [hex("#c4bba4"), hex("#e2dbc6"), hex("#f5f1e2"), hex("#fffef9")];
  const R_CANE = [hex("#8c5e2b"), hex("#c88e46"), hex("#ebd082")];
  const R_PUFF = [hex("#6dc8f8"), hex("#b2e6ff"), hex("#e4f7ff"), hex("#ffffff")];
  const OUT_D  = hex("#221118");
  const OUT_M  = hex("#3b1d20");
  const OUT_L  = hex("#633730");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // U-shaped silver boot cap at bottom (y:126..146)
  for (let dy = -6; dy <= 16; dy++) {
    for (let dx = -17; dx <= 17; dx++) {
      if (dy > 4 && Math.hypot(dx / 16.5, (dy - 4) / 11.5) > 1.0) continue;
      const tx = (dx + 17) / 34;
      let v = 0.72 - Math.abs(tx - 0.30) * 1.1 - (dy > 8 ? (dy - 8) * 0.04 : 0);
      if (dy === -6) v = 0.85;
      setB(73 + dx, 129 + dy, sampleRamp(R_SLV, v, 73 + dx, 129 + dy, 0.32));
    }
  }

  // Left taller bell joint tube (y:27..128) leaning subtly right-ward going down
  for (let y = 27; y <= 128; y++) {
    const lean = Math.round((y - 78) * -0.06);
    const xL = 57 + lean, xR = 73 + lean;
    const isBand = (y >= 54 && y <= 58) || (y >= 92 && y <= 96);
    for (let x = xL; x <= xR; x++) {
      const tx = (x - xL) / (xR - xL);
      if (isBand) {
        setB(x, y, sampleRamp(R_SLV, 0.82 - Math.abs(tx - 0.3) * 1.15, x, y, 0.28));
      } else {
        const g = (snoise(x * 0.55, y * 0.08) - 0.5) * 0.20;
        let v = 0.36 + Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2)) * 0.36 - (tx - 0.35) * 0.38 + g;
        if (tx < 0.20) v += 0.16;
        setB(x, y, sampleRamp(R_WOOD, v, x, y, 0.42));
      }
    }
  }

  // Iconic thick ivory bell crown ring at top of left tube (y:19..28)
  for (let y = 19; y <= 28; y++) {
    const hw = y < 22 ? 11 : y < 26 ? 10 : 9;
    for (let x = 66 - hw; x <= 66 + hw; x++) {
      const tx = (x - (66 - hw)) / (hw * 2);
      setB(x, y, y === 19 && Math.abs(x - 66) < 6 ? R_WOOD[0] : sampleRamp(R_IVR, 0.85 - tx * 0.55 - (y > 25 ? 0.22 : 0), x, y, 0.25));
    }
  }

  // Right shorter wing/long joint tube nestled tightly beside bell tube (y:47..128)
  for (let y = 47; y <= 128; y++) {
    const lean = Math.round((y - 78) * -0.06);
    const xL = 75 + lean, xR = 91 + lean;
    const isBand = (y >= 74 && y <= 78) || (y >= 106 && y <= 110);
    for (let x = xL; x <= xR; x++) {
      const tx = (x - xL) / (xR - xL);
      if (isBand) {
        setB(x, y, sampleRamp(R_SLV, 0.82 - Math.abs(tx - 0.3) * 1.15, x, y, 0.28));
      } else {
        const g = (snoise((x + 12) * 0.55, y * 0.08) - 0.5) * 0.20;
        let v = 0.34 + Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2)) * 0.34 - (tx - 0.35) * 0.38 + g;
        if (tx < 0.20) v += 0.14;
        setB(x, y, sampleRamp(R_WOOD, v, x, y, 0.42));
      }
    }
  }
  // Silver ferrule cap atop right wing tube
  for (let y = 44; y <= 48; y++) for (let x = 76; x <= 93; x++) {
    const tx = (x - 76) / 17;
    setB(x, y, sampleRamp(R_SLV, 0.80 - tx * 0.48, x, y, 0.25));
  }

  // Graceful curved S-shaped silver bocal mouthpiece pipe extending up & right!
  for (let s = 0; s <= 120; s++) {
    const p = s / 120;
    const bx = 85 + p * 38;
    const by = 45 - Math.sin(p * Math.PI * 0.88) * 19 - p * 6;
    for (let dy = -2.2; dy <= 2.2; dy += 0.5) {
      const sv = 0.82 - (dy + 2.2) * 0.16;
      setB(Math.round(bx), Math.round(by + dy), sampleRamp(R_SLV, sv, Math.round(bx), Math.round(by + dy), 0.22));
    }
  }
  // Cane double reed tip on bocal end
  for (let y = 36; y <= 42; y++) for (let x = 122; x <= 131; x++) {
    const ty = (y - 36) / 6;
    setB(x, y, x < 125 ? R_CORK_FALLBACK(y) : sampleRamp(R_CANE, 0.85 - ty * 0.55, x, y, 0.25));
  }
  function R_CORK_FALLBACK(y) { return y < 38 ? hex("#dc424c") : hex("#7a1b22"); }

  // Vertical slender silver linkage key rods
  for (let y = 56; y <= 121; y++) {
    const lean = Math.round((y - 78) * -0.06);
    setB(73 + lean, y, R_SLV[2]);
    setB(74 + lean, y, R_SLV[1]);
    setB(91 + lean, y, R_SLV[2]);
    setB(92 + lean, y, R_SLV[1]);
  }

  // Selective outline around instrument
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 120 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }
  const solidMask = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (base[i]) solidMask[i] = 1;

  function setO(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    out[y * S + x] = c;
  }

  const keyYs = [60, 71, 82, 93, 104, 115];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const active = Math.floor((t / N) * 6);
    out.set(base);

    // 1. Delicate silver keys animating cleanly in sequence along twin tubes!
    for (let i = 0; i < 6; i++) {
      const ky = keyYs[i];
      const lean = Math.round((ky - 78) * -0.06);
      const moved = i === active;
      const kx = (i % 2 === 0 ? 71 : 89) + lean + (moved ? 2 : 0);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.2) {
          setO(kx + dx, ky + dy, sampleRamp(R_SLV, moved ? 0.92 - d * 0.14 : 0.72 - (dx + dy) * 0.16, kx + dx, ky + dy, 0.2));
        }
      }
      if (moved) setO(kx - 1, ky - 1, WHITE);
    }

    // 2. Soft pale cyan-white sound particles drifting upward from top ivory bell!
    for (let p = 0; p < 4; p++) {
      const prog = ((t / N) + p * 0.25) % 1;
      const px = Math.round(66 + Math.sin(prog * Math.PI * 2 + p * 1.6) * 9);
      const py = Math.round(18 - prog * 11);
      const rad = prog < 0.35 ? 2.5 : prog < 0.7 ? 2.0 : 1.2;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const tx = px + dx, ty = py + dy;
        if (tx < 4 || tx >= S - 4 || ty < 4 || ty >= S - 4) continue;
        if (solidMask[ty * S + tx]) continue;
        const c = prog < 0.32 ? R_PUFF[3] : prog < 0.62 ? R_PUFF[2] : prog < 0.85 ? R_PUFF[1] : R_PUFF[0];
        setO(tx, ty, d < 1.1 && prog < 0.5 ? WHITE : c);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bassoon_hi;
},
function(){
const piccolo_hi = (() => {
  // Piccolo 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_EBON = [hex("#0e0e18"), hex("#181929"), hex("#25283d"), hex("#373c58"), hex("#50577c"), hex("#747fa9"), hex("#a8b4d8")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_GLNT = [hex("#88d4ff"), hex("#d2f0ff"), hex("#ffffff")];
  const OUT_D  = hex("#141020");
  const OUT_M  = hex("#251f36");
  const OUT_L  = hex("#454166");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);
  const sheenMask = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Silver headjoint end crown cap on left (x:11..23, y:70..95)
  for (let y = 70; y <= 95; y++) {
    const ty = (y - 70) / 25;
    const hw = y < 74 || y > 91 ? 0 : 1;
    for (let x = 14 - hw * 2; x <= 23; x++) {
      if (x === 12 && (y < 76 || y > 89)) continue;
      let v = 0.52 + Math.sqrt(Math.max(0, 1 - ((ty - 0.5) * 2) ** 2)) * 0.36 - (ty - 0.3) * 0.55;
      if (x === 12 || x === 13) v -= 0.16;
      setB(x, y, sampleRamp(R_SLV, v, x, y, 0.3));
    }
  }

  // Horizontal conical ebony piccolo body tube (x:23..145)
  for (let x = 23; x <= 145; x++) {
    const k = x > 78 ? (x - 78) / 67 : 0;
    const y0 = Math.round(70 + k * 4.5);
    const y1 = Math.round(95 - k * 2.5);
    const isTenon = (x >= 63 && x <= 70) || (x >= 140 && x <= 145);
    for (let y = y0; y <= y1; y++) {
      const ty = (y - y0) / (y1 - y0);
      if (isTenon) {
        let v = 0.54 + Math.sqrt(Math.max(0, 1 - ((ty - 0.5) * 2) ** 2)) * 0.38 - (ty - 0.28) * 0.62;
        if (x === 63 || x === 70 || x === 140) v -= 0.2;
        setB(x, y, sampleRamp(R_SLV, v, x, y, 0.28));
      } else {
        const noise = (hash2(x, y) - 0.5) * 0.04;
        let v = 0.28 + Math.sqrt(Math.max(0, 1 - ((ty - 0.5) * 2) ** 2)) * 0.34 - (ty - 0.32) * 0.55 + noise;
        if (ty < 0.22) { v += 0.22; sheenMask[y * S + x] = 1; }
        else if (ty > 0.78) v -= 0.16;
        setB(x, y, sampleRamp(R_EBON, v, x, y, 0.4));
      }
    }
  }
  // Open bore mouth end on right
  for (let y = 76; y <= 89; y++) {
    const ty = (y - 76) / 13;
    setB(146, y, R_SLV[2]);
    setB(147, y, Math.abs(ty - 0.5) < 0.32 ? R_EBON[0] : R_SLV[1]);
  }

  // Sculpted oval embouchure lip plate & dark tone hole on headjoint
  for (let y = 69; y <= 76; y++) for (let x = 35; x <= 53; x++) {
    const d = Math.hypot((x - 44) / 8.5, (y - 72.5) / 3.2);
    if (d <= 1.0) {
      setB(x, y, d < 0.68 ? R_EBON[0] : sampleRamp(R_EBON, 0.72 - (y - 69) * 0.12, x, y, 0.2));
    }
  }
  setB(39, 70, WHITE);
  setB(40, 70, R_EBON[6]);

  // Silver axle rod bar spanning top of right key mechanism (x:71..137)
  for (let x = 71; x <= 137; x++) {
    setB(x, 66, R_SLV[4]);
    setB(x, 67, R_SLV[3]);
    setB(x, 68, R_SLV[1]);
  }
  // Small mounting posts under rod
  for (let px = 75; px <= 133; px += 14) {
    for (let y = 68; y <= 73; y++) { setB(px, y, R_SLV[2]); setB(px + 1, y, R_SLV[1]); }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 90 ? OUT_D : y < 70 ? OUT_L : OUT_M;
      }
    }
  }
  const solidMask = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (base[i]) solidMask[i] = 1;

  function setO(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    out[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenX = 18 + Math.round((t / N) * 124);
    const active = Math.floor((t / N) * 7);
    out.set(base);

    // 1. Sharp white gleam sweeping across upper edge of short ebony tube
    for (let y = 69; y <= 79; y++) {
      const row = y * S;
      for (let x = Math.max(24, sheenX - 10); x <= Math.min(139, sheenX + 10); x++) {
        if (!sheenMask[row + x]) continue;
        const d = Math.abs(x - sheenX);
        if (d < 3.5) out[row + x] = WHITE;
        else if (d < 7.5) out[row + x] = R_GLNT[1];
      }
    }

    // 2. Seven round sculpted silver keys popping lightly up and down like twinkling sparks!
    for (let i = 0; i < 7; i++) {
      const kx = 77 + i * 9;
      const isUp = i === active || i === (active + 3) % 7;
      const ky = 80 - (isUp ? 4 : 0);
      // Thin vertical lever stem linking key to rod
      for (let y = 68; y <= ky - 2; y++) setO(kx, y, isUp ? R_SLV[4] : R_SLV[2]);
      // Tone-hole recess shadow under raised key
      if (isUp) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) setO(kx + dx, 80 + dy, R_EBON[0]);
        }
      }
      // Sculpted round silver key cup
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) {
          let sv = isUp ? 0.90 - d * 0.14 : 0.68 - (dx + dy) * 0.16;
          if (d > 2.5) sv = 0.25;
          setO(kx + dx, ky + dy, sampleRamp(R_SLV, sv, kx + dx, ky + dy, 0.2));
        }
      }
      setO(kx - 1, ky - 1, WHITE);
    }

    // 3. Sharp crisp four-point star sparkle skating just above tube rim!
    if (sheenX > 24 && sheenX < 138) {
      const sy = 62 + Math.round((sheenX > 78 ? (sheenX - 78) / 67 : 0) * 4);
      for (let r = -5; r <= 5; r++) {
        const c = Math.abs(r) <= 1 ? WHITE : Math.abs(r) <= 3 ? R_GLNT[1] : R_GLNT[0];
        if (!solidMask[sy * S + (sheenX + r)]) setO(sheenX + r, sy, c);
        if (Math.abs(r) <= 4 && !solidMask[(sy + r) * S + sheenX]) setO(sheenX, sy + r, c);
      }
      setO(sheenX, sy, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piccolo_hi;
},
function(){
const bagpipes_hi = (() => {
  // Bagpipes 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_PIPE = [hex("#10101c"), hex("#1c1d2e"), hex("#2c2f46"), hex("#404664"), hex("#5c658a"), hex("#8893ba")];
  const R_GOLD = [hex("#6a4612"), hex("#a6721c"), hex("#d8a432"), hex("#f4ce5a"), hex("#fff2a8")];
  const R_RED  = [hex("#580e1a"), hex("#8a1826"), hex("#bc2632"), hex("#de3e46"), hex("#f46c6a"), hex("#ffa69c")];
  const R_GRN  = [hex("#0c2e1f"), hex("#154b32"), hex("#226f48"), hex("#349662"), hex("#54bd80")];
  const R_CORD = [hex("#6a121c"), hex("#ac242e"), hex("#e24448")];
  const R_IVR  = [hex("#bfb398"), hex("#e2d8be"), hex("#fffdf2")];
  const OUT_D  = hex("#1a101d");
  const OUT_M  = hex("#2e1c2b");
  const OUT_L  = hex("#4f3846");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Three tall turned blackwood drone pipes rising upward (bass + two tenor)
  const drones = [
    { bx: 55, by: 82, tx: 33, ty: 19, hw: 6.2 },
    { bx: 70, by: 78, tx: 66, ty: 28, hw: 5.2 },
    { bx: 86, by: 80, tx: 103, ty: 32, hw: 5.2 },
  ];
  for (const d of drones) {
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const px = d.bx + (d.tx - d.bx) * s;
      const py = d.by + (d.ty - d.by) * s;
      const isFerrule = Math.abs(s - 0.14) < 0.032 || Math.abs(s - 0.54) < 0.032 || Math.abs(s - 0.88) < 0.035;
      const isBell = s > 0.89;
      const hw = d.hw + (isBell ? 2.4 * ((s - 0.89) / 0.11) + 0.8 : 0) + (isFerrule ? 0.8 : 0);
      for (let wx = Math.ceil(-hw); wx <= Math.floor(hw); wx++) {
        const tx = (wx + hw) / (hw * 2);
        if (s > 0.965) {
          setB(Math.round(px + wx), Math.round(py), sampleRamp(R_IVR, 0.85 - tx * 0.5, Math.round(px + wx), Math.round(py), 0.2));
        } else if (isFerrule) {
          setB(Math.round(px + wx), Math.round(py), sampleRamp(R_GOLD, 0.85 - Math.abs(tx - 0.3) * 1.2, Math.round(px + wx), Math.round(py), 0.25));
        } else {
          let v = 0.24 + Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2)) * 0.45 - (tx - 0.32) * 0.4;
          setB(Math.round(px + wx), Math.round(py), sampleRamp(R_PIPE, v, Math.round(px + wx), Math.round(py), 0.32));
        }
      }
    }
  }

  // Twisted crimson silk connecting cords linking drones with tiny dangling tassels
  for (let x = 38; x <= 99; x++) {
    const k = (x - 38) / 61;
    const cy = Math.round(48 + Math.sin(k * Math.PI) * 7.5);
    const twist = ((x >> 1) & 1);
    setB(x, cy - 1, twist ? R_CORD[2] : R_CORD[1]);
    setB(x, cy, twist ? R_CORD[1] : R_CORD[0]);
    setB(x, cy + 1, R_CORD[0]);
  }
  for (const tx of [53, 83]) {
    for (let y = 55; y <= 65; y++) for (let dx = -2; dx <= 2; dx++) {
      if (y < 59 && Math.abs(dx) > 1) continue;
      setB(tx + dx, y, y === 65 ? R_GOLD[2] : dx < 0 ? R_CORD[2] : R_CORD[0]);
    }
  }

  // Melody chanter pipe angled down-right with subtle finger holes
  for (let i = 0; i <= 80; i++) {
    const s = i / 80;
    const px = 110 + s * 30;
    const py = 104 + s * 30;
    const hw = 4.3 + s * 2.4;
    for (let w = -hw; w <= hw; w += 0.5) {
      const tw = (w + hw) / (hw * 2);
      const sx = Math.round(px + w * 0.7), sy = Math.round(py - w * 0.7);
      if (s < 0.08 || s > 0.94) {
        setB(sx, sy, sampleRamp(R_IVR, 0.8 - tw * 0.45, sx, sy, 0.2));
      } else {
        setB(sx, sy, sampleRamp(R_PIPE, 0.26 + (1 - Math.abs(tw - 0.35)) * 0.48, sx, sy, 0.3));
      }
    }
    if (s > 0.24 && s < 0.82 && Math.abs((s * 9) % 1 - 0.5) < 0.14) {
      setB(Math.round(px), Math.round(py), R_PIPE[0]);
    }
  }

  // Wooden blowpipe angling up-right
  for (let i = 0; i <= 60; i++) {
    const s = i / 60;
    const px = 112 + s * 25;
    const py = 92 - s * 22;
    for (let w = -2.6; w <= 2.6; w += 0.5) {
      const sx = Math.round(px + w * 0.6), sy = Math.round(py + w * 0.8);
      setB(sx, sy, s > 0.86 ? R_IVR[2] : sampleRamp(R_PIPE, 0.68 - (w + 2.6) * 0.12, sx, sy, 0.25));
    }
  }

  // Selective outline around static pipes
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 102 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }

  const bagCx = 82, bagCy = 104;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const puff = Math.sin((t / N) * Math.PI * 2);
    const rx = 40.5 + puff * 4.8;
    const ry = 27.5 + puff * 5.6;
    out.set(base);

    // Draw breathing plump Scottish tartan plaid air bag with cloth weave & selective outline!
    const bagMask = new Uint8Array(S * S);
    const xMin = Math.floor(bagCx - rx - 6), xMax = Math.ceil(bagCx + rx + 6);
    const yMin = Math.floor(bagCy - ry - 6), yMax = Math.ceil(bagCy + ry + 6);

    for (let sy = yMin; sy <= yMax; sy++) {
      for (let sx = xMin; sx <= xMax; sx++) {
        const dx = sx - bagCx, dy = sy - bagCy;
        // Teardrop goose-shaped bag slightly tapering rightward toward chanter stock
        const lx = dx / (rx + (dx > 0 ? 3.5 : 0));
        const ly = dy / (ry + (dx < -10 ? 2.5 : 0) - (dx > 12 ? (dx - 12) * 0.42 : 0));
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        bagMask[sy * S + sx] = 1;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        // Slight fabric bulge warp following inflation!
        const wx = dx * (1 - nz * 0.08) + 64;
        const wy = dy * (1 - nz * 0.08) + 64;
        const gx = ((Math.floor(wx) % 16) + 16) % 16;
        const gy = ((Math.floor(wy) % 16) + 16) % 16;
        // Authentic woven diagonal twill texture
        const twill = ((Math.floor(wx + wy)) & 1) === 0 ? 0.05 : -0.04;
        const light = clamp(0.28 + nz * 0.56 - lx * 0.16 - ly * 0.28 + twill, 0, 1);

        const isGold = gx === 11 || gy === 11;
        const isGreenX = gx < 6;
        const isGreenY = gy < 6;
        const isBlkX = gx === 0 || gx === 6;
        const isBlkY = gy === 0 || gy === 6;
        let col;
        if (isGold) {
          col = sampleRamp(R_GOLD, clamp(light + 0.1, 0, 1), sx, sy, 0.3);
        } else if (isBlkX && isBlkY) {
          col = R_PIPE[0];
        } else if (isGreenX && isGreenY) {
          col = sampleRamp(R_GRN, light * 0.85, sx, sy, 0.38);
        } else if (isGreenX || isGreenY) {
          col = sampleRamp(R_GRN, clamp(light * 0.96, 0, 1), sx, sy, 0.38);
        } else {
          col = sampleRamp(R_RED, light, sx, sy, 0.42);
        }
        out[sy * S + sx] = col;
      }
    }
    // Crisp dark selective outline around animated inflating bag edge
    for (let sy = yMin - 1; sy <= yMax + 1; sy++) {
      const r = sy * S;
      for (let sx = xMin - 1; sx <= xMax + 1; sx++) {
        const i = r + sx;
        if (bagMask[i]) continue;
        if (bagMask[i - 1] || bagMask[i + 1] || bagMask[i - S] || bagMask[i + S]) {
          out[i] = sy > bagCy + 10 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bagpipes_hi;
},
function(){
const sousaphone_hi = (() => {
  // Sousaphone 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_BRAS = [hex("#4e280d"), hex("#784013"), hex("#a85f1c"), hex("#d48626"), hex("#efad33"), hex("#fad054"), hex("#ffeb92"), hex("#fff8cc"), hex("#ffffff")];
  const R_SLV  = [hex("#58627a"), hex("#8c97b6"), hex("#c2cde2"), hex("#ebf0fa"), hex("#ffffff")];
  const OUT_D  = hex("#24121b");
  const OUT_M  = hex("#442420");
  const OUT_L  = hex("#6c4228");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Coiled thick circular marching brass hoop wrapping lower body (cx=82, cy=100)
  const loopCx = 82, loopCy = 100;
  for (let y = 50; y <= 148; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = Math.hypot((x - loopCx) / 46.0, (y - loopCy) / 41.0);
      const inner = 0.49;
      const outer = 1.0 + (x < 75 ? 0.09 : -0.02);
      if (d >= inner && d <= outer) {
        const mid = (inner + outer) * 0.5;
        const tn = (d - mid) / ((outer - inner) * 0.5);
        const cyl = Math.sqrt(Math.max(0, 1 - tn * tn));
        const a = Math.atan2(y - loopCy, x - loopCx);
        let v = 0.24 + cyl * 0.56 - Math.sin(a) * 0.16 - Math.cos(a) * 0.12;
        if (tn < -0.18 && tn > -0.68 && x < 72) v += 0.22;
        if (tn > 0.65 || y > 134) v -= 0.22;
        if (Math.abs(a - 2.3) < 0.06 || Math.abs(a + 0.4) < 0.06 || Math.abs(a - 0.85) < 0.05) {
          v = 0.65 - tn * 0.35;
        }
        setB(x, y, sampleRamp(R_BRAS, v, x, y, 0.38));
      }
    }
  }

  // Central three-piston valve cluster inside hoop
  for (let y = 98; y <= 126; y++) {
    for (let x = 77; x <= 105; x++) {
      const mod = (x - 77) % 10;
      if (mod >= 8) continue;
      const tx = mod / 7;
      let v = 0.30 + Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2)) * 0.48 - (tx - 0.3) * 0.25;
      if (y < 103) v += 0.14;
      else if (y > 122) v -= 0.16;
      setB(x, y, sampleRamp(R_BRAS, v, x, y, 0.3));
    }
  }
  // Three silver piston finger buttons atop valves
  for (const vx of [80, 90, 100]) {
    for (let y = 93; y <= 98; y++) for (let dx = -2; dx <= 2; dx++) {
      setB(vx + dx, y, y < 96 ? sampleRamp(R_SLV, 0.82 - (dx + 2) * 0.16, vx + dx, y, 0.2) : R_BRAS[1]);
    }
  }
  // Curved brass mouthpiece neck pipe leading out rightward
  for (let i = 0; i <= 54; i++) {
    const s = i / 54;
    const mx = 104 + s * 30;
    const my = 112 - Math.sin(s * 2.2) * 8.0;
    for (let dy = -3; dy <= 3; dy++) {
      setB(Math.round(mx), Math.round(my + dy), sampleRamp(R_BRAS, 0.72 - (dy + 3) * 0.14, Math.round(mx), Math.round(my + dy), 0.25));
    }
  }
  // Silver cupped mouthpiece at right tip
  for (let dy = -4; dy <= 4; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (Math.hypot(dx / 2.2, dy / 3.8) <= 1.0) {
      setB(135 + dx, 105 + dy, sampleRamp(R_SLV, 0.85 - (dy + 4) * 0.1, 135 + dx, 105 + dy, 0.2));
    }
  }

  // Selective outline around lower brass coil
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 114 ? OUT_D : OUT_M;
      }
    }
  }

  // Precompute integer bell pixel lookup table for fast crisp animation!
  const rx = 44, ry = 38;
  const bellPts = [];
  const bellMaskInit = new Uint8Array((rx * 2 + 3) * (ry * 2 + 3));
  const bw = rx * 2 + 3, bh = ry * 2 + 3;
  for (let dy = -ry; dy <= ry; dy++) {
    const ny = dy / ry;
    for (let dx = -rx; dx <= rx; dx++) {
      const nx = dx / rx;
      const d = Math.hypot(nx, ny);
      if (d > 1.0) continue;
      bellMaskInit[(dy + ry + 1) * bw + (dx + rx + 1)] = 1;
      const ux = d > 0 ? nx / d : 0;
      const uy = d > 0 ? ny / d : 0;
      let kind = 0;
      let baseV = 0;
      if (d > 0.86) {
        kind = 1;
        const bead = Math.sin(((d - 0.86) / 0.14) * Math.PI);
        baseV = 0.26 + bead * 0.56 - ny * 0.18 - nx * 0.14;
      } else if (d < 0.26) {
        kind = d < 0.16 ? 2 : 3;
      } else if (d < 0.44) {
        kind = 1;
        baseV = 0.08 + ((d - 0.26) / 0.18) * 0.30 - nx * 0.08;
      } else {
        kind = 4;
        baseV = 0.40 + ((d - 0.44) / 0.42) * 0.26 - nx * 0.18 - ny * 0.16;
      }
      bellPts.push(dx, dy, kind, baseV, ux, uy);
    }
  }
  const bellEdgePts = [];
  for (let dy = -ry - 1; dy <= ry + 1; dy++) {
    for (let dx = -rx - 1; dx <= rx + 1; dx++) {
      const mi = (dy + ry + 1) * bw + (dx + rx + 1);
      if (bellMaskInit[mi]) continue;
      if (bellMaskInit[mi - 1] || bellMaskInit[mi + 1] || bellMaskInit[mi - bw] || bellMaskInit[mi + bw]) {
        bellEdgePts.push(dx, dy);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(phase) * 2.5);
    const bellCx = 80 + sway, bellCy = 52;
    const cosP = Math.cos(phase), sinP = Math.sin(phase);
    out.set(base);

    // Draw bell edge outline first
    for (let k = 0; k < bellEdgePts.length; k += 2) {
      const sx = bellCx + bellEdgePts[k];
      const sy = bellCy + bellEdgePts[k + 1];
      out[sy * S + sx] = sy < 36 ? OUT_L : OUT_M;
    }

    // Draw gleaming golden concave flare with circulating glossy sheen
    for (let k = 0; k < bellPts.length; k += 6) {
      const dx = bellPts[k], dy = bellPts[k + 1];
      const kind = bellPts[k + 2];
      const sx = bellCx + dx, sy = bellCy + dy;
      const idx = sy * S + sx;
      if (kind === 2) out[idx] = OUT_D;
      else if (kind === 3) out[idx] = R_BRAS[0];
      else if (kind === 1) out[idx] = sampleRamp(R_BRAS, bellPts[k + 3], sx, sy, 0.3);
      else {
        let v = bellPts[k + 3];
        const dot = bellPts[k + 4] * cosP + bellPts[k + 5] * sinP;
        if (dot > 0.90) v += 0.46 * ((dot - 0.90) / 0.10);
        else if (dot < -0.94) v += 0.22 * ((-dot - 0.94) / 0.06);
        out[idx] = sampleRamp(R_BRAS, v, sx, sy, 0.36);
      }
    }

    // Crisp specular star glint on upper-left rim
    const gx = bellCx - 26, gy = bellCy - 26;
    out[gy * S + gx] = WHITE;
    out[gy * S + gx + 1] = R_BRAS[7];
    out[(gy + 1) * S + gx] = R_BRAS[7];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sousaphone_hi;
}
]);
