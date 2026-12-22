window.pixelBatch("3721-hi",[
function(){
const bugle_hi = (() => {
  // Signal Bugle 12fps / 32 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_BRAS = [hex("#4d270c"), hex("#784014"), hex("#a85e1c"), hex("#d48626"), hex("#efae34"), hex("#fad256"), hex("#ffec96"), hex("#fff8d0"), hex("#ffffff")];
  const R_RED  = [hex("#580e18"), hex("#8c1824"), hex("#bc2632"), hex("#e23e46"), hex("#f8726a"), hex("#ffb4aa")];
  const OUT_D  = hex("#24121a");
  const OUT_M  = hex("#442420");
  const OUT_L  = hex("#6c4228");
  const WHITE  = hex("#ffffff");

  const ox = 82, oy = 76;
  const sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const lift = Math.sin(phase);
    const ang = -0.10 - Math.max(0, lift) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    function toUV(sx, sy) {
      const dx = (sx - ox) / sc;
      const dy = (sy - oy) / sc;
      return [dx * ca + dy * sa, -dx * sa + dy * ca];
    }
    function toXY(u, v) {
      return [Math.round(ox + (u * ca - v * sa) * sc), Math.round(oy + (u * sa + v * ca) * sc)];
    }

    // 1. Render main bugle body & coiled brass hoop via inverse mapping (zero gaps!)
    for (let sy = 14; sy < S - 22; sy++) {
      for (let sx = 10; sx < S - 10; sx++) {
        const [u, v] = toUV(sx, sy);
        const i = sy * S + sx;

        // Back coiled brass loop (u:-16..8, v:-1..12)
        const dLoop = Math.hypot((u + 4) / 11.6, (v - 5.2) / 6.3);
        if (dLoop >= 0.50 && dLoop <= 1.02) {
          const tn = (dLoop - 0.76) / 0.26;
          const cyl = Math.sqrt(Math.max(0, 1 - tn * tn));
          let bv = 0.24 + cyl * 0.58 - (v - 4) * 0.045;
          if (v > 7.8 || dLoop > 0.90) bv -= 0.22;
          if (Math.abs(v - 0.5) < 1.1 && u > -10 && u < 2) bv += 0.24;
          buf[i] = sampleRamp(R_BRAS, bv, sx, sy, 0.36);
          occ[i] = 1;
        }

        // Small cupped brass mouthpiece at left end (u:-29.5..-23.5)
        const vm = v + 2.0;
        if (u >= -29.8 && u <= -23.5) {
          const hw = u < -27.2 ? 3.55 - (u + 29.8) * 0.12 : 2.1 + (u + 27.2) * 0.08;
          if (Math.abs(vm) <= hw) {
            const nv = vm / hw;
            const cyl = Math.sqrt(Math.max(0, 1 - nv * nv));
            buf[i] = sampleRamp(R_BRAS, 0.28 + cyl * 0.55 - nv * 0.34, sx, sy, 0.3);
            occ[i] = 1;
          }
        }

        // Main conical leadpipe flaring rightward into sweeping golden bell (u:-24..28)
        if (u >= -24.0 && u <= 28.0) {
          let hw = 2.65 + ((u + 24) / 52) * 2.25;
          if (u > 7.5) {
            const k = (u - 7.5) / 20.5;
            hw = 4.2 + k * k * 10.6;
          }
          if (Math.abs(vm) <= hw) {
            const nv = vm / hw;
            const cyl = Math.sqrt(Math.max(0, 1 - nv * nv));
            let bv = 0.26 + cyl * 0.54 - nv * 0.36;
            if (nv < -0.45 && nv > -0.78 && u > -16 && u < 23) bv += 0.24;
            if (u > 26.2) bv = 0.72 - nv * 0.26; // rolled outer bell lip
            buf[i] = sampleRamp(R_BRAS, bv, sx, sy, 0.38);
            occ[i] = 1;
          }
        }

        // Deep recessed right-facing bell opening cavity ellipse (u:24..29)
        const dOpen = Math.hypot((u - 26.8) / 2.2, vm / 13.0);
        if (dOpen <= 0.86) {
          const innerShade = dOpen > 0.64 ? 0.22 - (vm / 13) * 0.08 : 0.05 + dOpen * 0.14;
          buf[i] = dOpen < 0.42 ? OUT_D : sampleRamp(R_BRAS, innerShade, sx, sy, 0.3);
          occ[i] = 1;
        }

        // Ornamental red braided silk cord coiled around bottom & top of loop
        if (u >= -8.5 && u <= 4.5 && ((Math.abs(v - 0.6) < 1.15) || (Math.abs(v - 10.8) < 1.15))) {
          const twist = Math.sin(u * 2.1 + v * 1.4);
          let rv = 0.50 + twist * 0.24 - (v > 6 ? 0.12 : 0);
          buf[i] = sampleRamp(R_RED, rv, sx, sy, 0.3);
          occ[i] = 1;
        }
      }
    }

    // 2. Vertical braided hanging crimson cords + swinging plush tassels!
    const [tx, ty] = toXY(-2, 11.4);
    const swing = Math.sin(phase - 0.8) * 7.2;
    for (let k = 0; k < 2; k++) {
      const rx0 = tx + (k === 0 ? -10 : 10);
      const len = k === 0 ? 22 : 29;
      for (let s = 0; s <= len; s++) {
        const px = Math.round(rx0 + swing * (s / len));
        const py = ty + s;
        if (py >= S - 4) continue;
        const tw = ((s >> 1) & 1) === 0;
        buf[py * S + px] = tw ? R_RED[4] : R_RED[2];
        buf[py * S + px + 1] = tw ? R_RED[2] : R_RED[1];
        occ[py * S + px] = occ[py * S + px + 1] = 1;
      }
      // Sculpted braided knot cap + flared crimson tassel fringe
      const bx = Math.round(rx0 + swing);
      const by = ty + len;
      for (let dy = -2; dy <= 11; dy++) {
        const hw = dy < 2 ? 3.2 : dy < 4 ? 2.4 : 2.6 + (dy - 4) * 0.42;
        for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
          const px = bx + dx, py = by + dy;
          if (px < 3 || px >= S - 3 || py < 3 || py >= S - 3) continue;
          if (dy < 2) {
            buf[py * S + px] = sampleRamp(R_BRAS, 0.72 - (dx + dy) * 0.14, px, py, 0.25);
          } else {
            const strand = (dx & 1) === 0 ? 0.12 : -0.10;
            buf[py * S + px] = sampleRamp(R_RED, 0.54 - dy * 0.035 - dx * 0.05 + strand, px, py, 0.3);
          }
          occ[py * S + px] = 1;
        }
      }
    }

    // 3. Apply selective colored outline across whole frame
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    // 4. Crisp rim star sparkle gleaming twice per loop on raised golden bell lip!
    const gPhase = t % 16;
    if (gPhase < 6) {
      const [gx, gy] = toXY(26.5, -13.2);
      const sz = gPhase >= 1 && gPhase <= 4 ? 5 : 2;
      for (let r = -sz; r <= sz; r++) {
        const c = Math.abs(r) <= 1 ? WHITE : R_BRAS[6];
        if (gx + r >= 2 && gx + r < S - 2) out[gy * S + gx + r] = c;
        if (gy + r >= 2 && gy + r < S - 2) out[(gy + r) * S + gx] = c;
      }
      out[gy * S + gx] = WHITE;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bugle_hi;
},
function(){
const didgeridoo_hi = (() => {
  // Didgeridoo 12fps / 32 frames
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

  const R_BARK = [hex("#24110b"), hex("#3b1e12"), hex("#582f1b"), hex("#784325"), hex("#9a5c32"), hex("#bc7a44"), hex("#d89c60"), hex("#efc48c")];
  const R_WAX  = [hex("#6a4e26"), hex("#a47e3e"), hex("#d6b262"), hex("#f2dca0")];
  const R_WHT  = [hex("#bab29e"), hex("#e2dbd0"), hex("#f8f5ec"), hex("#ffffff")];
  const R_RED  = [hex("#7a1b16"), hex("#c03628"), hex("#ea5c46"), hex("#ffaa94")];
  const R_YEL  = [hex("#886012"), hex("#cc9a22"), hex("#f4d044"), hex("#fff4a4")];
  const OUT_D  = hex("#1e1017");
  const OUT_M  = hex("#361e1c");
  const OUT_L  = hex("#5b392c");
  const WHITE  = hex("#fffef6");

  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 82, cy = 83;
  const sc = 2.30;

  // Precompute static dot art palette map along cylindrical (u, v) surface
  function getDotType(u, nv, baseHW) {
    if (u > 27.2 || u < -27.2) return 0;
    const band = ((u + 34) % 10.5 + 10.5) % 10.5;
    // White dot chevron band
    if (band < 1.35 && Math.abs(Math.sin(nv * 7.2)) > 0.45) return 1;
    // Solid ochre red accent stripe bordered by tiny dots
    if (band >= 2.8 && band < 4.15) return Math.abs(nv) < 0.85 ? 2 : 0;
    // Golden ochre ring of dots
    if (band >= 5.5 && band < 6.85 && Math.abs(nv) < 0.82 && Math.cos(nv * 8.4) > 0.42) return 3;
    // Fine white dot cluster band
    if (band >= 8.1 && band < 9.35 && Math.abs(nv) < 0.86 && Math.sin(nv * 10.5 + 1.1) > 0.48) return 1;
    return 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pulseU = 27 - (t / N) * 58;
    const lowVib = (t % 2 === 0 ? 1 : -1) * 1.15;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    for (let sy = 8; sy < S - 8; sy++) {
      for (let sx = 8; sx < S - 8; sx++) {
        const dx = (sx - cx) / sc;
        const dy = (sy - cy) / sc;
        const u = dx * ca + dy * sa;
        const rawV = -dx * sa + dy * ca;
        if (u < -30.5 || u > 30.8) continue;

        const k = (u + 30.5) / 61.3; // 0 = wide bottom bell, 1 = narrow mouthpiece
        const vibV = k < 0.36 ? lowVib * (1 - k / 0.36) : 0;
        const v = rawV - vibV;
        const baseHW = 8.6 - k * 3.8 + Math.sin(u * 0.14) * 0.55;
        if (Math.abs(v) > baseHW) continue;

        const i = sy * S + sx;
        const nv = v / baseHW;
        const cyl = Math.sqrt(Math.max(0, 1 - nv * nv));

        if (u > 27.4) {
          // Molded warm beeswax mouthpiece collar
          buf[i] = sampleRamp(R_WAX, 0.35 + cyl * 0.52 - nv * 0.25, sx, sy, 0.32);
        } else if (u < -27.4) {
          // Deep dark hollow bore opening rim
          buf[i] = Math.abs(nv) < 0.68 ? OUT_D : sampleRamp(R_BARK, 0.45 - nv * 0.25, sx, sy, 0.3);
        } else {
          // Rich weathered eucalyptus bark texture + organic wood ridges
          const bark = (snoise(u * 0.14, v * 0.95 + snoise(u * 0.08, v * 0.3) * 1.4) - 0.5) * 0.26;
          const fine = (hash2(Math.round(u * 2), Math.round(v * 2)) - 0.5) * 0.08;
          let shade = 0.28 + cyl * 0.52 - nv * 0.28 + bark + fine;
          if (nv < -0.58) shade += 0.14;
          const dt = getDotType(u, nv, baseHW);
          const nearPulse = Math.abs(u - pulseU) < 4.8;
          if (dt === 1) {
            buf[i] = nearPulse ? WHITE : sampleRamp(R_WHT, 0.45 + cyl * 0.48 - nv * 0.22, sx, sy, 0.2);
          } else if (dt === 2) {
            buf[i] = nearPulse ? R_RED[3] : sampleRamp(R_RED, 0.36 + cyl * 0.48 - nv * 0.22, sx, sy, 0.25);
          } else if (dt === 3) {
            buf[i] = nearPulse ? WHITE : sampleRamp(R_YEL, 0.40 + cyl * 0.50 - nv * 0.22, sx, sy, 0.25);
          } else {
            if (nearPulse && Math.abs(u - pulseU) < 2.2) shade += 0.16;
            buf[i] = sampleRamp(R_BARK, shade, sx, sy, 0.42);
          }
        }
        occ[i] = 1;
      }
    }

    // Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return didgeridoo_hi;
},
function(){
const bandoneon_hi = (() => {
  // Bandoneon 12fps / 32 frames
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

  const R_BOX  = [hex("#10111c"), hex("#1b1d2e"), hex("#282c42"), hex("#383e5c"), hex("#4d557a"), hex("#6a749e"), hex("#96a2ca")];
  const R_GOLD = [hex("#58350e"), hex("#8c5818"), hex("#bc8024"), hex("#e2ae38"), hex("#f6d260"), hex("#ffeb9e"), hex("#fff8d6")];
  const R_BEL  = [hex("#450b14"), hex("#6e1420"), hex("#9c1f2c"), hex("#c6303c"), hex("#e84e50"), hex("#fa7c76"), hex("#ffc0b6")];
  const R_PRL  = [hex("#7a829e"), hex("#aeb6cc"), hex("#d8deec"), hex("#f0f2f8"), hex("#ffffff")];
  const OUT_D  = hex("#181120");
  const OUT_M  = hex("#2e1e32");
  const OUT_L  = hex("#523f58");
  const WHITE  = hex("#ffffff");

  const cx = 82, cy = 82;
  const folds = 6;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const stretch = Math.round(Math.sin(phase) * 8.0);
    const bHalfW = 24 + stretch; // 16..32 => total bellows width 32..64
    const bxL = cx - bHalfW;
    const bxR = cx + bHalfW;
    const activeBtn = Math.floor((t / N) * 8);

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Pleated crimson leather bellows with embossed gold corner protectors!
    for (let x = bxL; x <= bxR; x++) {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = Math.sin(u * folds * Math.PI * 2);
      const edgeAmp = Math.round(Math.abs(wave) * 3.0);
      const y0 = 46 - edgeAmp;
      const y1 = 118 + edgeAmp;
      for (let y = y0; y <= y1; y++) {
        const ty = (y - y0) / (y1 - y0);
        const i = y * S + x;
        if (y <= y0 + 5 || y >= y1 - 5) {
          // Brass corner gusset protectors on each fold edge
          const gv = 0.45 + wave * 0.34 - (ty > 0.5 ? 0.16 : -0.10);
          buf[i] = sampleRamp(R_GOLD, gv, x, y, 0.32);
        } else {
          // Deep shaded accordion leather pleat ridges
          const leather = (hash2(x, y) - 0.5) * 0.05;
          let bv = 0.42 + wave * 0.38 - (ty - 0.35) * 0.28 + leather;
          if (wave > 0.65 && ty < 0.38) bv += 0.14;
          if (wave < -0.65) bv -= 0.14;
          // Crisp light highlight right on fold crease
          if (Math.abs(ty - 0.09) < 0.02 || Math.abs(ty - 0.91) < 0.02) bv -= 0.12;
          buf[i] = sampleRamp(R_BEL, bv, x, y, 0.42);
        }
        occ[i] = 1;
      }
    }

    // 2. Left & right lacquered black wooden end-boxes inlaid with double gold filigree!
    const boxW = 38;
    for (const side of [-1, 1]) {
      const x0 = side === -1 ? bxL - boxW : bxR + 1;
      const x1 = x0 + boxW - 1;
      for (let y = 39; y <= 125; y++) {
        const ty = (y - 39) / 86;
        for (let x = x0; x <= x1; x++) {
          const dx = x - x0;
          if ((y === 39 || y === 125) && (dx < 2 || dx > boxW - 3)) continue;
          if ((y === 40 || y === 124) && (dx === 0 || dx === boxW - 1)) continue;
          const i = y * S + x;
          const outerGold = y <= 44 || y >= 120 || dx <= 4 || dx >= boxW - 5;
          const innerGold = (y === 50 || y === 114 || dx === 8 || dx === boxW - 9) && y >= 50 && y <= 114 && dx >= 8 && dx <= boxW - 9;
          if (outerGold) {
            const topLit = y <= 44 || (side === -1 ? dx <= 4 : dx >= boxW - 5);
            const gv = (topLit ? 0.72 : 0.42) - (ty - 0.3) * 0.24;
            const bevel = y === 39 || y === 44 || y === 120 || y === 125 || dx === 0 || dx === 4 || dx === boxW - 5 || dx === boxW - 1;
            buf[i] = sampleRamp(R_GOLD, bevel ? gv - 0.14 : gv, x, y, 0.32);
          } else if (innerGold) {
            buf[i] = sampleRamp(R_GOLD, 0.62 - ty * 0.22, x, y, 0.25);
          } else {
            // Glossy lacquered black rosewood side panel
            const sheen = Math.abs((dx - (y - 39) * 0.28) - 10) < 4.5 ? 0.18 : 0;
            const noise = (hash2(x, y) - 0.5) * 0.04;
            buf[i] = sampleRamp(R_BOX, 0.46 - ty * 0.28 + sheen + noise, x, y, 0.38);
          }
          occ[i] = 1;
        }
      }
      // Corner specular highlights on gold frames
      buf[41 * S + (x0 + 2)] = WHITE;
      buf[41 * S + (x0 + 3)] = R_GOLD[6];

      // Twelve mother-of-pearl round buttons (3 cols x 4 rows) sinking sequentially!
      const btnCols = side === -1 ? [x0 + 13, x0 + 21, x0 + 29] : [x0 + 9, x0 + 17, x0 + 25];
      let idx = 0;
      for (let r = 0; r < 4; r++) {
        const by = 58 + r * 16;
        for (const colX of btnCols) {
          const isDown = (side === -1 && idx % 8 === activeBtn) || (side === 1 && (idx + 4) % 8 === activeBtn);
          for (let dy = -3; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 3.6) continue;
            if (dy > 1.5 && d > 2.4 && !isDown) {
              buf[(by + dy) * S + (colX + dx)] = R_BOX[0];
            } else if (d <= 2.9) {
              const sv = isDown ? 0.36 - (dx + dy) * 0.08 : 0.78 - (dx + dy) * 0.14;
              buf[(by + dy + (isDown ? 1 : 0)) * S + (colX + dx)] = sampleRamp(R_PRL, sv, colX + dx, by + dy, 0.25);
            }
          }
          if (!isDown) buf[(by - 1) * S + (colX - 1)] = WHITE;
          idx++;
        }
      }
    }

    // 3. Apply selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 110 ? OUT_D : y < 48 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bandoneon_hi;
},
function(){
const concertina_hi = (() => {
  // Concertina 12fps / 32 frames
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

  const R_WAL  = [hex("#2a140c"), hex("#442213"), hex("#63331c"), hex("#854726"), hex("#a86032"), hex("#c87d44"), hex("#e2a264"), hex("#f4ca92")];
  const R_BEL  = [hex("#0e0e18"), hex("#1a1c2c"), hex("#292e44"), hex("#3c4360"), hex("#566084"), hex("#7c88b2"), hex("#b0bce0")];
  const R_GOLD = [hex("#6a4612"), hex("#a6721c"), hex("#d8a432"), hex("#f4ce5a"), hex("#fff2a8")];
  const R_IVR  = [hex("#a8a296"), hex("#d4cfc2"), hex("#f0ece2"), hex("#fffef9")];
  const OUT_D  = hex("#1d111a");
  const OUT_M  = hex("#362122");
  const OUT_L  = hex("#5c3d34");
  const WHITE  = hex("#ffffff");

  const cx = 82, cy = 82;
  const folds = 5;

  function drawHexPlate(buf, occ, px, py, rx, ry, isLeft) {
    for (let dy = -ry; dy <= ry; dy++) {
      const u = Math.abs(dy) / ry;
      const hw = u < 0.48 ? rx : rx * (1 - (u - 0.48) * 1.12);
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const sx = px + dx, sy = py + dy;
        const i = sy * S + sx;
        const edge = Math.abs(dx) > hw - 3.8 || Math.abs(dy) > ry - 3.8;
        const grain = (snoise(sx * 0.25, sy * 0.14) - 0.5) * 0.24;
        const dist = Math.hypot(dx / (rx * 0.68), dy / (ry * 0.68));
        if (edge) {
          let bv = 0.52 - dy * 0.008 + (isLeft ? -dx * 0.012 : dx * 0.012);
          buf[i] = sampleRamp(R_WAL, bv, sx, sy, 0.35);
        } else if (dist >= 0.72 && dist <= 0.85) {
          buf[i] = sampleRamp(R_GOLD, 0.68 - dy * 0.012 - dx * 0.008, sx, sy, 0.25);
        } else if (dist < 0.46) {
          // Pierced wooden scrollwork star lattice grille
          const a = Math.atan2(dy, dx);
          const spoke = Math.abs(Math.sin(a * 4)) < 0.32 || dist < 0.14;
          buf[i] = spoke ? sampleRamp(R_WAL, 0.58 - dy * 0.01 + grain * 0.5, sx, sy, 0.3) : R_WAL[0];
        } else {
          let v = 0.52 - dy * 0.009 + grain;
          if (dy < -10) v += 0.12;
          if (dy > 14) v -= 0.16;
          buf[i] = sampleRamp(R_WAL, v, sx, sy, 0.4);
        }
        occ[i] = 1;
      }
    }
    // Small sculpted ivory concertina buttons arrayed neatly around hexagonal face
    const btns = [[-13, -11], [-13, 0], [-13, 11], [11, -11], [11, 0], [11, 11], [-1, -21], [-1, 20]];
    for (const [bx, by] of btns) {
      for (let dy = -2; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.6) {
          const sx = px + bx + dx, sy = py + by + dy;
          buf[sy * S + sx] = dy > 1.4 && d > 1.7 ? R_WAL[0] : sampleRamp(R_IVR, 0.78 - (dx + dy) * 0.16, sx, sy, 0.2);
        }
      }
      buf[(py + by - 1) * S + (px + bx - 1)] = WHITE;
    }
    // Corner top highlight dot
    buf[(py - ry + 5) * S + (px + (isLeft ? -11 : 10))] = WHITE;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const stretch = Math.sin((t / N) * Math.PI * 2) * 7.8;
    const halfSpan = 19 + Math.round(stretch); // 11..27
    const bxL = cx - halfSpan;
    const bxR = cx + halfSpan;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Dark pleated hexagonal leather bellows with gold trim edges
    for (let x = bxL; x <= bxR; x++) {
      const u = (x - bxL) / Math.max(1, bxR - bxL);
      const wave = Math.sin(u * folds * Math.PI * 2);
      const ry = 37 + Math.round(wave * 3.0);
      for (let dy = -ry; dy <= ry; dy++) {
        const sy = cy + dy;
        const i = sy * S + x;
        if (Math.abs(dy) >= ry - 2) {
          buf[i] = sampleRamp(R_GOLD, 0.62 + wave * 0.25 - (dy > 0 ? 0.2 : 0), x, sy, 0.25);
        } else {
          // Hexagonal horizontal facet fold shading
          const facet = Math.abs(dy) < 17 ? 0.12 : -0.14;
          const isCrease = Math.abs(Math.abs(dy) - 18) <= 1 || dy === 0;
          let v = 0.44 + wave * 0.32 + facet - (dy / ry) * 0.18;
          if (isCrease) v += wave > 0.1 ? 0.32 : -0.22;
          buf[i] = sampleRamp(R_BEL, v, x, sy, 0.38);
        }
        occ[i] = 1;
      }
    }

    // 2. Twin carved hexagonal walnut endplates
    drawHexPlate(buf, occ, bxL - 12, cy, 24, 40, true);
    drawHexPlate(buf, occ, bxR + 12, cy, 24, 40, false);

    // 3. Apply selective colored outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 106 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return concertina_hi;
},
function(){
const timpani_hi = (() => {
  // Timpani 12fps / 24 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_COP  = [hex("#38110f"), hex("#5e1e16"), hex("#8c301c"), hex("#bc4b26"), hex("#e07036"), hex("#f4a05c"), hex("#fbd094"), hex("#ffefd2"), hex("#ffffff")];
  const R_HEAD = [hex("#888ea8"), hex("#b4bacf"), hex("#d8dbe6"), hex("#edeae2"), hex("#f8f5ec"), hex("#ffffff")];
  const R_IRON = [hex("#11121d"), hex("#1c1f30"), hex("#2c3148"), hex("#424a68"), hex("#626e94"), hex("#8e9bc2")];
  const R_BRAS = [hex("#684412"), hex("#a4701c"), hex("#d8a432"), hex("#f4d060"), hex("#fff4b6")];
  const OUT_D  = hex("#22111a");
  const OUT_M  = hex("#3d1f24");
  const OUT_L  = hex("#633834");
  const WHITE  = hex("#ffffff");

  const cx = 82;
  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Three sturdy black steel tripod struts + base ring + tuning foot pedal!
  for (const [lx, y0, y1] of [[44, 102, 134], [111, 102, 134], [78, 114, 134]]) {
    for (let y = y0; y <= y1; y++) for (let x = lx; x < lx + 9; x++) {
      const tx = (x - lx) / 8;
      setB(x, y, sampleRamp(R_IRON, 0.25 + (1 - Math.abs(tx - 0.3)) * 0.45, x, y, 0.3));
    }
  }
  // Curved lower pedal base stabilizer bar + foot pedal lever protruding bottom-right
  for (let y = 128; y <= 136; y++) for (let x = 39; x <= 124; x++) {
    const ty = (y - 128) / 8;
    setB(x, y, sampleRamp(R_IRON, 0.72 - ty * 0.56, x, y, 0.3));
  }
  for (let y = 135; y <= 142; y++) for (let x = 74; x <= 104; x++) {
    const ty = (y - 135) / 7;
    if (y === 142 && (x < 76 || x > 102)) continue;
    setB(x, y, sampleRamp(R_IRON, y === 135 ? 0.85 : 0.42 - ty * 0.25, x, y, 0.3));
  }
  // Rubber caster wheels under tripod ring
  for (const wx of [44, 114]) for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if (Math.hypot(dx / 4, dy / 3) <= 1.0) setB(wx + dx, 137 + dy, R_IRON[dy < 0 ? 2 : 0]);
  }

  // Selective outline for stand (bowl + dynamic head outlined after per frame)
  const standEnd = 104;

  const bowlMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ringRadius = (t % 12) * 3.35;
    const bounce = (t < 3 || (t >= 12 && t < 15)) ? 2 : 0;
    const gleamShift = Math.sin(phase) * 5.8;

    const buf = new Uint32Array(base);
    const frameOcc = new Uint8Array(occ);

    // 1. Gleaming hammered red-copper hemispherical kettle bowl (y:52..120)
    for (let y = 52; y <= 120; y++) {
      const k = (y - 52) / 68;
      const rx = 56.5 * Math.sqrt(Math.max(0, 1 - k * k * 0.92));
      for (let dx = Math.round(-rx); dx <= Math.round(rx); dx++) {
        const u = dx / Math.max(1, rx);
        const sx = cx + dx;
        const hammer = (hash2(sx >> 1, y >> 1) - 0.5) * 0.08;
        let v = 0.40 - u * 0.28 - k * 0.22 + hammer;
        if (u > 0.42 || k > 0.78) v -= 0.16;
        if (u < -0.25 && k < 0.72) v += 0.14;
        // Soft curved vertical specular reflection band shimmering on copper bowl!
        const specX = -20 + gleamShift + k * 6;
        const sd = Math.abs(dx - specX);
        if (sd < 7.5 && k < 0.76 && k > 0.06) v += 0.42 * (1 - sd / 7.5);
        // Subtle warm bounce glow at lower left
        if (u < -0.5 && k > 0.65) v += 0.10;
        buf[y * S + sx] = sampleRamp(R_COP, v, sx, y, 0.42);
        frameOcc[y * S + sx] = 1;
      }
    }

    // 2. Black counterhoop steel rim collar + 6 brass T-handle tuning lugs!
    for (let dy = -19; dy <= 24; dy++) {
      for (let dx = -58; dx <= 58; dx++) {
        const d = Math.hypot(dx / 57.5, dy / 20.5);
        if (d <= 1.0 && dy >= -4) {
          const sx = cx + dx, sy = 51 + dy + bounce;
          const u = dx / 57.5;
          buf[sy * S + sx] = sampleRamp(R_IRON, 0.56 - u * 0.25 - (dy > 12 ? 0.28 : 0), sx, sy, 0.3);
          frameOcc[sy * S + sx] = 1;
        }
      }
    }
    const lugs = [-49, -27, 0, 27, 49];
    for (const lx of lugs) {
      const ly = 51 + Math.round(Math.sqrt(Math.max(0, 1 - (lx / 57.5) ** 2)) * 18) + bounce;
      for (let dy = -2; dy <= 14; dy++) for (let dx = -3; dx <= 3; dx++) {
        buf[(ly + dy) * S + (cx + lx + dx)] = sampleRamp(R_BRAS, 0.72 - (dx + 3) * 0.10 - (dy > 8 ? 0.22 : 0), cx + lx + dx, ly + dy, 0.28);
        frameOcc[(ly + dy) * S + (cx + lx + dx)] = 1;
      }
      // Brass T-bar handle
      for (let dx = -6; dx <= 6; dx++) {
        buf[(ly - 3) * S + (cx + lx + dx)] = sampleRamp(R_BRAS, 0.85 - Math.abs(dx) * 0.06, cx + lx + dx, ly - 3, 0.2);
        buf[(ly - 2) * S + (cx + lx + dx)] = R_BRAS[2];
        frameOcc[(ly - 3) * S + (cx + lx + dx)] = frameOcc[(ly - 2) * S + (cx + lx + dx)] = 1;
      }
    }

    // 3. Wide oval white calfskin drumhead rippling dynamically from center strike!
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const d = Math.hypot(dx / 53.5, dy / 17.5);
        if (d > 1.0) continue;
        const sx = cx + dx, sy = 47 + dy + bounce;
        let v = 0.86 - d * 0.20 - (dx > 18 ? 0.08 : 0);
        if (d > 0.88) v = 0.45 - (dy / 18) * 0.14;
        if (bounce && d < 0.28) v -= 0.42;
        else {
          const distPx = Math.hypot(dx, dy * 2.8);
          if (Math.abs(distPx - ringRadius) < 3.5 && distPx < 44) v -= 0.34;
          else if (Math.abs(distPx - (ringRadius - 6.0)) < 2.2 && distPx < 44) v -= 0.16;
        }
        if (dx < -14 && dy < -4 && v > 0.72) v = 0.98;
        buf[sy * S + sx] = sampleRamp(R_HEAD, v, sx, sy, 0.36);
        frameOcc[sy * S + sx] = 1;
      }
    }
    // Crisp specular glint on top-left rim
    buf[(36 + bounce) * S + (cx - 38)] = WHITE;
    buf[(36 + bounce) * S + (cx - 37)] = WHITE;

    // 4. Selective outline around whole instrument
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (frameOcc[i]) continue;
        if (frameOcc[i - 1] || frameOcc[i + 1] || frameOcc[i - S] || frameOcc[i + S]) {
          out[i] = y > 112 ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timpani_hi;
},
function(){
const marimba_hi = (() => {
  // Marimba 12fps / 32 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_ROSE = [hex("#2a120d"), hex("#471f14"), hex("#6e331e"), hex("#984b29"), hex("#c06839"), hex("#df8c52"), hex("#f2b67c"), hex("#ffe0b6")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_FRAM = [hex("#11121d"), hex("#1c1f30"), hex("#2c324a"), hex("#434b6b"), hex("#657096")];
  const OUT_D  = hex("#1d111a");
  const OUT_M  = hex("#361f24");
  const OUT_L  = hex("#5a3732");
  const WHITE  = hex("#fffef9");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Left & right sturdy dark steel frame uprights + lower crossbar + caster wheels
  for (const lx of [19, 137]) {
    for (let y = 52; y <= 130; y++) for (let x = lx; x < lx + 7; x++) {
      const tx = (x - lx) / 6;
      setB(x, y, sampleRamp(R_FRAM, 0.25 + (1 - Math.abs(tx - 0.3)) * 0.45, x, y, 0.28));
    }
    // Caster fork & wheel
    for (let y = 128; y <= 134; y++) for (let x = lx - 2; x < lx + 9; x++) {
      if ((y === 128 || y === 134) && (x === lx - 2 || x === lx + 8)) continue;
      setB(x, y, sampleRamp(R_FRAM, y < 130 ? 0.55 : 0.14, x, y, 0.25));
    }
  }
  for (let y = 108; y <= 113; y++) for (let x = 22; x <= 141; x++) {
    setB(x, y, sampleRamp(R_FRAM, 0.72 - (y - 108) * 0.12, x, y, 0.25));
  }
  // Rear dark wooden rail housing behind tone bars
  for (let y = 52; y <= 66; y++) for (let x = 22; x <= 141; x++) {
    setB(x, y, sampleRamp(R_ROSE, 0.22 - (y - 52) * 0.008, x, y, 0.3));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBar = Math.floor((t / N) * 10);
    const buf = new Uint32Array(base);
    const fOcc = new Uint8Array(occ);

    // 1. Curved rank of 10 hanging brushed-silver aluminum resonator tubes (longer left -> shorter right!)
    for (let i = 0; i < 10; i++) {
      const px = 28 + i * 11;
      const pipeLen = Math.round(69 - i * 4.8 + Math.sin(i * 0.5) * 2.5);
      const isLit = i === activeBar;
      const isPrev = i === (activeBar + 9) % 10;
      for (let y = 64; y <= 64 + pipeLen; y++) {
        const bottom = y >= 64 + pipeLen - 2;
        for (let dx = 0; dx < 8; dx++) {
          const tx = dx / 7;
          const cyl = Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2));
          let v = 0.28 + cyl * 0.44 - (tx - 0.32) * 0.35;
          if (isLit) v += 0.32 * (1 - Math.abs(y - (78 + (i % 3) * 6)) / 24);
          else if (isPrev) v += 0.12;
          if (bottom) v -= 0.24;
          buf[y * S + px + dx] = sampleRamp(R_SLV, v, px + dx, y, 0.32);
          fOcc[y * S + px + dx] = 1;
        }
      }
      // Travelling bright reflection streak down active resonator
      if (isLit) {
        for (let y = 68; y <= 68 + Math.min(28, pipeLen - 8); y++) {
          buf[y * S + px + 2] = WHITE;
          buf[y * S + px + 3] = R_SLV[4];
        }
      }
    }

    // 2. Front dark rosewood horizontal frame apron rail
    for (let y = 62; y <= 68; y++) for (let x = 20; x <= 143; x++) {
      const ty = (y - 62) / 6;
      buf[y * S + x] = sampleRamp(R_ROSE, 0.56 - ty * 0.32, x, y, 0.3);
      fOcc[y * S + x] = 1;
    }

    // 3. Upper raised tier of rosewood accidental bars (skip gaps at 2 and 6)
    for (let i = 0; i < 9; i++) {
      if (i === 2 || i === 6) continue;
      const bx = 31 + i * 11;
      const len = Math.round(16 - i * 0.65);
      const y0 = 33 + Math.round(i * 0.45);
      const lit = i === activeBar && (t % 2 === 0);
      const dy = lit ? 2 : 0;
      for (let py = 0; py < len; py++) for (let px = 0; px < 8; px++) {
        const g = (snoise((bx + px) * 0.5, (y0 + py) * 0.14) - 0.5) * 0.18;
        let v = (lit ? 0.72 : 0.44) - (py / len) * 0.18 + g;
        if (py === 0) v += 0.24;
        if (px === 7 || py === len - 1) v -= 0.20;
        buf[(y0 + py + dy) * S + (bx + px)] = sampleRamp(R_ROSE, v, bx + px, y0 + py, 0.34);
        fOcc[(y0 + py + dy) * S + (bx + px)] = 1;
      }
    }

    // 4. Front lower tier of 10 warm rosewood natural tone bars vibrating left-to-right!
    for (let i = 0; i < 10; i++) {
      const bx = 26 + i * 11;
      const barH = 26 - Math.round(i * 0.75);
      const isHit = i === activeBar;
      const vibY = isHit ? (t % 2 === 0 ? 2 : -2) : 0;
      const y0 = 49 + vibY;
      for (let py = 0; py < barH; py++) {
        const ty = py / barH;
        for (let px = 0; px < 9; px++) {
          const tx = px / 8;
          const g = (snoise((bx + px) * 0.42, (49 + py) * 0.16) - 0.5) * 0.22;
          let v = (isHit ? 0.78 : 0.52) - ty * 0.16 + g;
          if (py <= 1) v = isHit ? 0.96 : 0.76;
          else if (py >= barH - 3) v -= 0.24;
          if (tx > 0.8) v -= 0.18;
          if (tx < 0.15) v += 0.08;
          buf[(y0 + py) * S + (bx + px)] = sampleRamp(R_ROSE, v, bx + px, y0 + py, 0.38);
          fOcc[(y0 + py) * S + (bx + px)] = 1;
        }
      }
      // Small ivory suspension cord pin dots near both ends of each bar
      buf[(y0 + 4) * S + (bx + 4)] = isHit ? WHITE : R_SLV[4];
      buf[(y0 + barH - 6) * S + (bx + 4)] = R_SLV[3];
    }

    // 5. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (fOcc[i]) continue;
        if (fOcc[i - 1] || fOcc[i + 1] || fOcc[i - S] || fOcc[i + S]) {
          out[i] = y > 110 ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marimba_hi;
},
function(){
const tubularbells_hi = (() => {
  // Tubular Bells 12fps / 32 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_FRAM = [hex("#11121d"), hex("#1c1f30"), hex("#2d334c"), hex("#444c6c"), hex("#68749c"), hex("#98a6cc")];
  const R_GOLD = [hex("#4d2a0d"), hex("#7c4614"), hex("#ae6b1e"), hex("#d8962c"), hex("#f2be44"), hex("#fcde72"), hex("#fff2ae"), hex("#ffffff")];
  const R_SLV  = [hex("#6a738c"), hex("#a2aecb"), hex("#dce4f4"), hex("#ffffff")];
  const OUT_D  = hex("#1c111b");
  const OUT_M  = hex("#362024");
  const OUT_L  = hex("#5b3e30");
  const WHITE  = hex("#fffef6");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Tall sturdy orchestral steel frame stand (x:31..132, y:18..143)
  // Heavy T-shaped feet + rubber caster wheels
  for (const fx of [26, 117]) {
    for (let y = 134; y <= 141; y++) for (let x = fx; x < fx + 21; x++) {
      if ((y === 134 || y === 141) && (x === fx || x === fx + 20)) continue;
      setB(x, y, sampleRamp(R_FRAM, y === 134 ? 0.78 : 0.42 - (y - 134) * 0.04, x, y, 0.25));
    }
    for (const wx of [fx + 3, fx + 16]) {
      for (let dy = -2; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 7) setB(wx + dx, 142 + dy, dy < 0 ? R_FRAM[2] : R_FRAM[0]);
      }
    }
  }
  // Vertical heavy upright posts with bolted flange plates
  for (const px of [31, 124]) {
    for (let y = 21; y <= 135; y++) for (let x = px; x < px + 9; x++) {
      const tx = (x - px) / 8;
      setB(x, y, sampleRamp(R_FRAM, 0.25 + (1 - Math.abs(tx - 0.3)) * 0.48, x, y, 0.28));
    }
  }
  // Top hanging suspension beam with small brass mounting rings
  for (let y = 18; y <= 27; y++) for (let x = 28; x <= 135; x++) {
    const ty = (y - 18) / 9;
    setB(x, y, sampleRamp(R_FRAM, y === 18 ? 0.88 : 0.56 - ty * 0.36, x, y, 0.28));
  }
  // Corner reinforcement gussets
  for (let k = 0; k < 8; k++) {
    for (let x = 40; x < 48 - k; x++) setB(x, 27 + k, R_FRAM[2]);
    for (let x = 116 + k; x < 124; x++) setB(x, 27 + k, R_FRAM[2]);
  }
  // Lower horizontal dampener stabilizer crossbar
  for (let y = 123; y <= 129; y++) for (let x = 40; x <= 123; x++) {
    setB(x, y, sampleRamp(R_FRAM, 0.62 - (y - 123) * 0.08, x, y, 0.25));
  }

  // Selective outline around stand frame (pipes drawn dynamically on top!)
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 120 ? OUT_D : y < 28 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const wavePos = (t / N) * 8;
    const buf = new Uint32Array(base);
    const pOcc = new Uint8Array(S * S);

    // 8 descending-length gleaming brass tubular bell pipes swaying & sparkling wave-like left-to-right!
    for (let i = 0; i < 8; i++) {
      const dist = Math.abs(i - wavePos);
      const wrapDist = Math.min(dist, 8 - dist);
      const isLit = wrapDist < 1.25;
      const swayX = wrapDist < 1.5 ? Math.round(Math.sin(t * 2.2 - i * 0.9) * 2.0) : 0;
      const bx = 44 + i * 9 + swayX;
      const pipeLen = 92 - i * 6.5;
      const topY = 34;

      // Suspension cable wire loop from top beam
      for (let y = 27; y < topY; y++) {
        buf[y * S + bx + 3] = R_SLV[2];
        pOcc[y * S + bx + 3] = 1;
      }
      // Sculpted gleaming cylindrical brass chime tube (7px wide!)
      for (let y = topY; y <= Math.round(topY + pipeLen); y++) {
        const ty = (y - topY) / pipeLen;
        for (let dx = 0; dx < 7; dx++) {
          const tx = dx / 6;
          const cyl = Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2));
          let v = 0.24 + cyl * 0.52 - (tx - 0.30) * 0.32;
          if (isLit) {
            const band = Math.max(0, 1 - Math.abs(ty - 0.24) * 3.8);
            v += 0.28 + band * 0.25;
          }
          if (y === topY || y === topY + 1) v += 0.22;
          if (y >= Math.round(topY + pipeLen) - 2) v -= 0.18;
          buf[y * S + bx + dx] = sampleRamp(R_GOLD, v, bx + dx, y, 0.32);
          pOcc[y * S + bx + dx] = 1;
        }
      }
      // Bright horizontal strike-cap rim ring at top
      for (let dx = 1; dx < 6; dx++) buf[topY * S + bx + dx] = WHITE;
      // Thin shadow seam between neighbor tubes
      if (isLit) {
        const sy = topY + 14 + (i % 3) * 6;
        for (let r = -3; r <= 3; r++) {
          buf[(sy + r) * S + bx + 2] = Math.abs(r) <= 1 ? WHITE : R_GOLD[6];
        }
      }
    }

    // Crisp outline around swaying chime pipes + final composite
    out.set(buf);
    for (let y = 26; y < 134; y++) {
      const r = y * S;
      for (let x = 38; x < 126; x++) {
        const i = r + x;
        if (pOcc[i]) continue;
        if (pOcc[i - 1] || pOcc[i + 1] || pOcc[i - S] || pOcc[i + S]) {
          out[i] = OUT_D;
        }
      }
    }

    // Sharp sparkling star glint floating above struck chime!
    for (let i = 0; i < 8; i++) {
      const dist = Math.min(Math.abs(i - wavePos), 8 - Math.abs(i - wavePos));
      if (dist < 0.65) {
        const bx = 47 + i * 9;
        const sy = 44 + (i % 3) * 8;
        for (let r = -5; r <= 5; r++) {
          const c = Math.abs(r) <= 1 ? WHITE : R_GOLD[6];
          out[sy * S + bx + r] = c;
          if (Math.abs(r) <= 4) out[(sy + r) * S + bx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tubularbells_hi;
},
function(){
const djembe_hi = (() => {
  // Djembe 12fps / 24 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WOOD = [hex("#2a130c"), hex("#472213"), hex("#69351d"), hex("#8c4a26"), hex("#b06433"), hex("#d08446"), hex("#e8aa66"), hex("#f6cfa0")];
  const R_SKIN = [hex("#887e70"), hex("#b2a696"), hex("#d0c6b6"), hex("#e6dfd0"), hex("#f5efe2"), hex("#fffdf6")];
  const R_ROPE = [hex("#6e685e"), hex("#9e9688"), hex("#c8c0b2"), hex("#e6dfd2"), hex("#faf6ee")];
  const OUT_D  = hex("#221118");
  const OUT_M  = hex("#3b2020");
  const OUT_L  = hex("#633b2e");
  const WHITE  = hex("#fffef9");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sway = (t >= 1 && t <= 3) ? -2 : (t >= 13 && t <= 15) ? 2 : 0;
    const hitCenter = t < 5;
    const hitRim = t >= 12 && t < 17;
    const cx = 82 + sway;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Goblet-shaped hand-carved West African wooden djembe body (y:36..142)
    for (let y = 36; y <= 142; y++) {
      let halfW;
      if (y <= 86) {
        const k = (y - 36) / 50;
        halfW = 46.5 - k * k * 25.5;
      } else {
        const k = (y - 86) / 56;
        halfW = 21.0 + k * 10.8;
      }
      for (let dx = Math.ceil(-halfW); dx <= Math.floor(halfW); dx++) {
        const u = dx / Math.max(1, halfW);
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        const sx = cx + dx;
        const g = (snoise(u * 6.5, y * 0.08) - 0.5) * 0.20;
        let v = 0.26 + cyl * 0.44 - (u + 0.18) * 0.28 + g;
        if (u > 0.48) v -= 0.16;
        if (u < -0.58) v += 0.14;

        // Carved geometric tribal zigzag relief band around goblet stem & foot!
        if (y >= 98 && y <= 113) {
          const zPhase = Math.abs((((u + 1.0) * 8) % 2) - 1);
          const bandY = (y - 98) / 15;
          if (Math.abs(bandY - zPhase) < 0.18) v += 0.26;
          else if (Math.abs(bandY - 0.08) < 0.08 || Math.abs(bandY - 0.92) < 0.08) v -= 0.22;
          else v -= 0.14;
        }
        if (y >= 124 && y <= 133) {
          const notch = Math.sin(u * Math.PI * 10) > 0.35;
          v += notch ? 0.12 : -0.18;
        }
        if (y >= 140) v -= 0.22;
        buf[y * S + sx] = sampleRamp(R_WOOD, v, sx, y, 0.42);

        // Crisscross braided white tuning ropes wrapping tightly around upper cup bowl!
        if (y >= 38 && y <= 87) {
          const ang = Math.asin(clamp(u, -1, 1));
          const kBowl = (y - 38) / 49;
          const p1 = ((ang * 3.8 + kBowl * 5.2 + 20) % 1);
          const p2 = ((ang * 3.8 - kBowl * 5.2 + 20) % 1);
          const ropeHit = p1 < 0.14 || p2 < 0.14;
          const isBelt = y >= 82 && y <= 86;
          if (isBelt) {
            const braid = ((dx + y) & 2) === 0 ? 0.16 : -0.12;
            buf[y * S + sx] = sampleRamp(R_ROPE, 0.42 + cyl * 0.42 - u * 0.2 + braid, sx, y, 0.32);
          } else if (ropeHit) {
            const twist = Math.sin(y * 1.4 + dx * 0.8) * 0.12;
            buf[y * S + sx] = sampleRamp(R_ROPE, 0.44 + cyl * 0.44 - u * 0.22 + twist, sx, y, 0.28);
          }
        }
        occ[y * S + sx] = 1;
      }
    }

    // 2. Tightly stretched natural goatskin drumhead oval with alternating center/rim dimple hits!
    const bounceY = hitCenter && t < 2 ? 2 : 0;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -47; dx <= 47; dx++) {
        const d = Math.hypot(dx / 46.5, dy / 15.2);
        if (d > 1.0) continue;
        const sx = cx + dx, sy = 34 + dy + bounceY;
        const hideGrain = (snoise(dx * 0.16, dy * 0.32) - 0.5) * 0.12 + (hash2(dx, dy) - 0.5) * 0.04;
        let v = 0.82 - d * 0.16 - (dx > 14 ? 0.08 : 0) + hideGrain;
        if (d > 0.87) {
          // Braided rope rim collar & wrapped hide edge
          const knot = Math.sin(Math.atan2(dy / 15, dx / 46) * 28) > 0 ? 0.14 : -0.14;
          buf[sy * S + sx] = sampleRamp(R_ROPE, 0.62 - (dy / 16) * 0.18 + knot, sx, sy, 0.28);
        } else {
          if (hitCenter) {
            const dc = Math.hypot(dx / 18, dy / 6.5);
            if (dc < 0.85 && t < 3) v -= 0.42 * (1 - dc / 0.85);
            else if (Math.abs(dc - (0.6 + t * 0.22)) < 0.25 && t >= 2) v -= 0.26;
          }
          if (hitRim) {
            const dr = Math.hypot((dx - 24) / 12, dy / 5.5);
            if (dr < 0.9 && t < 15) v -= 0.40 * (1 - dr / 0.9);
            else if (Math.abs(dr - (0.6 + (t - 12) * 0.24)) < 0.28 && t >= 14) v -= 0.24;
          }
          if (dx < -16 && dy < -3 && v > 0.72) v = 0.96;
          buf[sy * S + sx] = sampleRamp(R_SKIN, v, sx, sy, 0.38);
        }
        occ[sy * S + sx] = 1;
      }
    }
    buf[(25 + bounceY) * S + (cx - 26)] = WHITE;
    buf[(25 + bounceY) * S + (cx - 25)] = WHITE;

    // 3. Apply selective colored outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 102 ? OUT_D : y < 34 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return djembe_hi;
},
function(){
const bongo_hi = (() => {
  // Bongo Drums 12fps / 24 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WOOD = [hex("#38180e"), hex("#5e2b16"), hex("#8c4420"), hex("#ba642d"), hex("#dc8842"), hex("#f2b468"), hex("#fde0a4")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_SKIN = [hex("#887e70"), hex("#b4a998"), hex("#d4cabe"), hex("#e9e2d4"), hex("#f7f2e6"), hex("#fffef9")];
  const OUT_D  = hex("#221118");
  const OUT_M  = hex("#3b2020");
  const OUT_L  = hex("#633b2e");
  const WHITE  = hex("#ffffff");

  function drawBongo(buf, occ, cx, cy, rx, h, bounce, ringAge) {
    const ryTop = Math.round(rx * 0.42);
    // 1. Tapered stave-built wooden barrel shell
    for (let dy = 0; dy <= h; dy++) {
      const k = dy / h;
      const hw = rx * (1 - k * 0.14);
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        const sx = cx + dx, sy = cy + dy + bounce;
        if (dy >= h - 7 && dy <= h - 1) {
          // Bottom brushed chrome reinforcement band
          let sv = 0.28 + cyl * 0.44 - u * 0.28;
          if (dy === h - 7) sv += 0.16;
          if (dy === h - 1) sv -= 0.22;
          buf[sy * S + sx] = sampleRamp(R_SLV, sv, sx, sy, 0.3);
        } else {
          // Varnished curved vertical wood stave planks!
          const ang = Math.asin(clamp(u, -1, 1));
          const staveSeam = Math.abs(((ang + 2) * 3.8) % 1 - 0.5) > 0.46 ? -0.18 : 0;
          const g = (snoise(ang * 4.5, dy * 0.12) - 0.5) * 0.18;
          let v = 0.30 + cyl * 0.46 - u * 0.24 + staveSeam + g;
          if (u < -0.58) v += 0.14;
          if (dy > h - 12) v -= 0.12;
          buf[sy * S + sx] = sampleRamp(R_WOOD, v, sx, sy, 0.4);
        }
        occ[sy * S + sx] = 1;
      }
    }

    // 2. Gleaming thick chrome counterhoop collar around upper drum mouth
    for (let dy = -ryTop + 2; dy <= ryTop + 7; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const d = Math.hypot(dx / (rx + 2), dy / ryTop);
        if (d <= 1.0 && dy >= 0) {
          const sx = cx + dx, sy = cy + dy + bounce;
          const u = dx / (rx + 2);
          let sv = 0.58 - u * 0.34 - (dy > ryTop * 0.7 ? 0.26 : 0);
          if (dy <= 3) sv += 0.16;
          buf[sy * S + sx] = sampleRamp(R_SLV, sv, sx, sy, 0.3);
          occ[sy * S + sx] = 1;
        }
      }
    }

    // 3. Four vertical chrome tension tuning lugs & hex nuts around shell
    const lugFrac = [-0.78, -0.26, 0.26, 0.78];
    for (const lf of lugFrac) {
      const lx = cx + Math.round(lf * rx * 0.94);
      const yTop = cy + Math.round(Math.sqrt(Math.max(0, 1 - lf * lf)) * ryTop * 0.85) + 3 + bounce;
      const yBot = cy + h - 8 + bounce;
      for (let y = yTop; y <= yBot; y++) {
        buf[y * S + lx - 1] = R_SLV[4];
        buf[y * S + lx] = R_SLV[2];
        buf[y * S + lx + 1] = R_SLV[0];
      }
      // Small lug anchor bracket near bottom band
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        buf[(yBot - 2 + dy) * S + lx + dx] = dy < 0 && dx < 0 ? WHITE : R_SLV[1];
      }
    }

    // 4. Natural rawhide oval drumhead with crisp hit ripple rings!
    for (let dy = -ryTop; dy <= ryTop; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ryTop);
        if (d > 1.0) continue;
        const sx = cx + dx, sy = cy - 2 + dy + bounce;
        const hide = (snoise(dx * 0.18, dy * 0.36) - 0.5) * 0.10 + (hash2(dx, dy) - 0.5) * 0.04;
        let v = 0.84 - d * 0.16 - (dx > rx * 0.3 ? 0.08 : 0) + hide;
        if (d > 0.87) v = 0.48 - (dy / ryTop) * 0.18;
        if (ringAge >= 0) {
          const rad = 0.22 + ringAge * 0.16;
          if (ringAge <= 1 && d < 0.34) v -= 0.42 * (1 - d / 0.34);
          else if (Math.abs(d - rad) < 0.14 && d < 0.86) v -= 0.28;
        }
        if (dx < -rx * 0.32 && dy < -2 && v > 0.72) v = 0.96;
        buf[sy * S + sx] = sampleRamp(R_SKIN, v, sx, sy, 0.36);
        occ[sy * S + sx] = 1;
      }
    }
    buf[(cy - 8 + bounce) * S + (cx - Math.round(rx * 0.48))] = WHITE;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const lAge = t < 5 ? t : (t >= 12 && t < 17 ? t - 12 : -1);
    const rAge = (t >= 6 && t < 11) ? t - 6 : (t >= 18 && t < 23 ? t - 18 : -1);
    const bounceL = (lAge === 0 || lAge === 1) ? 2 : 0;
    const bounceR = (rAge === 0 || rAge === 1) ? 2 : 0;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // Solid hardwood center bridge block connecting left hembra & right macho
    for (let y = 78; y <= 98; y++) for (let x = 76; x <= 96; x++) {
      buf[y * S + x] = sampleRamp(R_WOOD, 0.34 - (y - 78) * 0.012, x, y, 0.32);
      occ[y * S + x] = 1;
    }

    // Left larger bongo (hembra) & right smaller bongo (macho)
    drawBongo(buf, occ, 52, 57, 36, 58, bounceL, lAge);
    drawBongo(buf, occ, 118, 63, 27, 52, bounceR, rAge);

    // Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bongo_hi;
},
function(){
const cajon_hi = (() => {
  // Cajon 12fps / 24 frames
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
  function sampleRamp(ramp, v, x, y, amt = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_TAPA = [hex("#583219"), hex("#855027"), hex("#b2733a"), hex("#d49956"), hex("#eabc78"), hex("#f6d69e"), hex("#ffecd0")];
  const R_SIDE = [hex("#2d160c"), hex("#4d2914"), hex("#703e20"), hex("#96572e"), hex("#bc7440")];
  const R_PORT = [hex("#120d10"), hex("#261a18"), hex("#5c3a22"), hex("#c28e48"), hex("#ffeaa6")];
  const R_SLV  = [hex("#6a738c"), hex("#a2aecb"), hex("#dce4f4"), hex("#ffffff")];
  const R_FOOT = [hex("#141520"), hex("#26293c"), hex("#444a66")];
  const OUT_D  = hex("#221218");
  const OUT_M  = hex("#3d2220");
  const OUT_L  = hex("#6a422e");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const thump = (t < 3 || (t >= 12 && t < 14)) ? 2 : 0;
    const vib = t < 5 ? (t % 2 === 0 ? 1 : -1) : 0;
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Thick rubber feet supporting box
    for (const [fx, fy] of [[36, 138], [84, 138], [114, 127]]) {
      for (let y = fy; y <= fy + 6; y++) for (let x = fx; x < fx + 11; x++) {
        if (y === fy + 6 && (x === fx || x === fx + 10)) continue;
        buf[y * S + x] = sampleRamp(R_FOOT, y === fy ? 0.72 : 0.25, x, y, 0.25);
        occ[y * S + x] = 1;
      }
    }

    // 2. Top horizontal hardwood seating panel (3/4 oblique perspective)
    for (let y = 23; y <= 41; y++) {
      const k = (y - 23) / 18;
      const xL = Math.round(57 - k * 23);
      const xR = Math.round(130 - k * 34);
      for (let x = xL; x <= xR; x++) {
        const sy = y + thump;
        const g = (snoise(x * 0.14 + y * 0.2, y * 0.45) - 0.5) * 0.24;
        let v = 0.76 - k * 0.10 + g;
        if (y === 23) v = 0.94;
        if (x === xL || x === xL + 1) v += 0.14;
        buf[sy * S + x] = sampleRamp(R_TAPA, v, x, sy, 0.4);
        occ[sy * S + x] = 1;
      }
    }

    // 3. Right darker mahogany side panel showing the large circular bass reflex sound port!
    for (let x = 96; x <= 130; x++) {
      const k = (x - 96) / 34;
      const yTop = Math.round(41 - k * 18);
      const yBot = Math.round(138 - k * 13);
      for (let y = yTop; y <= yBot; y++) {
        const sy = y + thump;
        const g = (snoise(x * 0.42, y * 0.12) - 0.5) * 0.24;
        let v = 0.62 - k * 0.22 + g;
        if (y >= yBot - 4 || x >= 127) v -= 0.22;
        if (x <= 98) v -= 0.18;
        buf[sy * S + x] = sampleRamp(R_SIDE, v, x, sy, 0.42);
        occ[sy * S + x] = 1;
      }
    }
    // Round carved acoustic sound port with warm inner ambient glow!
    const hcx = 114, hcy = 77 + thump;
    for (let dy = -20; dy <= 20; dy++) for (let dx = -13; dx <= 13; dx++) {
      const d = Math.hypot(dx / 11.8, dy / 18.2);
      if (d > 1.0) continue;
      const sx = hcx + dx, sy = hcy + dy;
      if (d > 0.80) {
        buf[sy * S + sx] = sampleRamp(R_PORT, dx < 0 ? 0.52 : 0.22, sx, sy, 0.28);
      } else {
        const warmGlow = pulse * Math.max(0, 1 - Math.hypot((dx + 3.5) / 6.5, dy / 9.5));
        if (warmGlow > 0.52) buf[sy * S + sx] = R_PORT[4];
        else if (warmGlow > 0.28) buf[sy * S + sx] = R_PORT[3];
        else if (warmGlow > 0.12) buf[sy * S + sx] = R_PORT[2];
        else buf[sy * S + sx] = R_PORT[0];
      }
    }

    // 4. Bright birchwood front striking face (tapa panel, x:34..96, y:41..138)
    for (let y = 41; y <= 138; y++) {
      const sy = y + thump;
      for (let x = 34; x <= 96; x++) {
        // Organic cathedral wood-grain arches running vertically across tapa!
        const warp = Math.sin(y * 0.08 + snoise(x * 0.06, y * 0.05) * 3.0) * 6.0;
        const cathedral = Math.sin((Math.abs(x - 65) + warp) * 0.42);
        const fine = (snoise(x * 0.65, y * 0.10) - 0.5) * 0.16;
        let v = 0.60 + cathedral * 0.14 + fine - (y - 41) * 0.0014;
        if (y === 41 || x === 34) v = 0.90;
        else if (y === 42 || x === 35) v += 0.14;
        else if (x >= 94 || y >= 134) v -= 0.20;
        // Subtle crisp vibration ripple brightening edges & center strike zone when thumped!
        if (vib !== 0) {
          const dc = Math.hypot(x - 65, y - 78);
          if (Math.abs(dc - (t * 6 + 6)) < 3.5) v += 0.22;
          if (x === 36 || x === 93 || y === 43) v = 0.96;
        }
        buf[sy * S + x] = sampleRamp(R_TAPA, v, x, sy, 0.42);
        occ[sy * S + x] = 1;
      }
    }
    // Delicate silver mounting screws around tapa border
    const screws = [[39, 46], [65, 46], [91, 46], [39, 74], [91, 74], [39, 104], [91, 104], [39, 132], [65, 132], [91, 132]];
    for (const [sx, sy0] of screws) {
      const sy = sy0 + thump;
      buf[sy * S + sx] = R_SLV[3];
      buf[sy * S + sx + 1] = R_SLV[1];
      buf[(sy + 1) * S + sx] = R_SLV[1];
      buf[(sy + 1) * S + sx + 1] = R_SLV[0];
    }

    // 5. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 120 ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cajon_hi;
}
]);
