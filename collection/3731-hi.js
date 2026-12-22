window.pixelBatch("3731-hi",[
function(){
const steelpan_hi = (() => {
  // Steelpan 12fps / 32 frames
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

  const R_STL  = [hex("#2d3448"), hex("#4a5470"), hex("#6e7b9a"), hex("#96a4c2"), hex("#bcc7de"), hex("#dce4f2"), hex("#eef3fb"), hex("#ffffff")];
  const R_IRON = [hex("#121420"), hex("#1f2336"), hex("#323852"), hex("#4c5578"), hex("#707ca4")];
  const OUT_D  = hex("#171324");
  const OUT_M  = hex("#2a263e");
  const OUT_L  = hex("#4b4a6c");
  const WHITE  = hex("#ffffff");

  const cx = 82, cy = 62;
  const rx = 56, ry = 36;
  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }
  function drawLeg(x0, y0, x1, y1, hw) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const px = x0 + (x1 - x0) * k;
      const py = y0 + (y1 - y0) * k;
      for (let dx = -hw; dx <= hw; dx++) {
        const tx = (dx + hw) / (hw * 2);
        setB(Math.round(px + dx), Math.round(py), sampleRamp(R_IRON, 0.25 + (1 - Math.abs(tx - 0.3)) * 0.45, Math.round(px + dx), Math.round(py), 0.28));
      }
    }
    // Rubber foot cap
    for (let dy = -2; dy <= 3; dy++) for (let dx = -hw - 2; dx <= hw + 2; dx++) {
      if (dy === 3 && Math.abs(dx) === hw + 2) continue;
      setB(x1 + dx, y1 + dy, dy < 0 ? R_IRON[2] : R_IRON[0]);
    }
  }

  // Three sturdy tubular steel tripod stand legs + center collar hub
  drawLeg(50, 88, 28, 138, 3);
  drawLeg(114, 88, 136, 138, 3);
  drawLeg(82, 92, 82, 136, 3);
  for (let y = 102; y <= 108; y++) for (let x = 55; x <= 109; x++) {
    setB(x, y, sampleRamp(R_IRON, y === 102 ? 0.78 : 0.36 - (y - 102) * 0.04, x, y, 0.25));
  }

  // Shallow brushed-silver cylindrical outer pan skirt below rim
  for (let dy = 0; dy <= 41; dy++) {
    const hw = rx + 2 - Math.max(0, dy - 16) * 0.26;
    for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
      const d = Math.hypot(dx / (rx + 2), dy / 41.5);
      if (d <= 1.0 && dy >= 0) {
        const u = dx / Math.max(1, hw);
        const brush = (hash2(dx, dy >> 1) - 0.5) * 0.05;
        let v = 0.40 - u * 0.24 - (dy / 41) * 0.20 + brush;
        if (u < -0.25 && u > -0.68 && dy < 28) v += 0.22;
        if (dy > 31) v -= 0.16;
        setB(cx + dx, cy + dy + 4, sampleRamp(R_STL, v, cx + dx, cy + dy + 4, 0.36));
      }
    }
  }

  // Selective outline around static legs & pan skirt
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 110 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rimAng = (t / N) * Math.PI * 2;
    const activePetal = Math.floor((t / N) * 8);
    const prevPetal = (activePetal + 7) % 8;
    out.set(base);

    // 1. Concave mirror-polished steelpan playing dish with 8 sculpted petal note pads!
    const dishMask = new Uint8Array(S * S);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const nx = dx / rx, ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const sx = cx + dx, sy = cy + dy;
        dishMask[sy * S + sx] = 1;
        const a = Math.atan2(ny, nx);

        if (d >= 0.87) {
          // Rolled outer steel rim with circulating crisp metallic sheen!
          const rimT = (d - 0.87) / 0.13;
          const bead = Math.sin(rimT * Math.PI);
          const diff = Math.abs(Math.atan2(Math.sin(a - rimAng), Math.cos(a - rimAng)));
          let v = 0.28 + bead * 0.44 - ny * 0.18 - nx * 0.14;
          if (diff < 0.42) v += 0.46 * (1 - diff / 0.42);
          else if (diff < 0.88) v += 0.18 * (1 - diff / 0.88);
          out[sy * S + sx] = sampleRamp(R_STL, v, sx, sy, 0.32);
        } else {
          // Concave hammered metallic chrome dish shading
          const fine = (hash2(sx, sy) - 0.5) * 0.04;
          let v = 0.52 + (d - 0.35) * 0.26 - nx * 0.16 - ny * 0.18 + fine;
          const sectorAngle = ((a + Math.PI) / (Math.PI * 2)) * 8;
          const secIdx = Math.floor(sectorAngle) % 8;
          const frac = sectorAngle - Math.floor(sectorAngle);
          const pDist = Math.abs(frac - 0.5) * 2; // 0 center of petal -> 1 border seam

          if (d > 0.30 && d < 0.85) {
            // Rounded petal contour edge
            const petalRim = pDist > 0.88 || Math.abs(d - 0.32) < 0.045 || Math.abs(d - 0.82) < 0.04;
            if (petalRim) {
              v = 0.16;
            } else {
              const dome = Math.sin((1 - pDist) * Math.PI * 0.5) * Math.sin(((d - 0.32) / 0.50) * Math.PI);
              v = 0.48 + dome * 0.24 - nx * 0.14 - ny * 0.14;
              if (secIdx === activePetal) {
                v += 0.34 + dome * 0.18;
              } else if (secIdx === prevPetal) {
                v += 0.16;
              }
            }
          } else if (d <= 0.30 && d > 0.23) {
            v = 0.18;
          }
          out[sy * S + sx] = sampleRamp(R_STL, v, sx, sy, 0.36);
        }
      }
    }

    // 2. Center raised oval dimple note circle pulsing softly on beat!
    for (let dy = -8; dy <= 8; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx / 9.8, dy / 7.2);
      if (d > 1.0) continue;
      const sx = cx + dx, sy = cy + dy;
      if (d > 0.80) out[sy * S + sx] = R_STL[1];
      else {
        const beat = (t % 8) < 3;
        let v = (beat ? 0.88 : 0.62) - d * 0.22 - (dx + dy) * 0.025;
        out[sy * S + sx] = sampleRamp(R_STL, v, sx, sy, 0.3);
      }
    }

    // Crisp rim outline around top playing dish
    for (let dy = -ry - 1; dy <= ry + 1; dy++) {
      const sy = cy + dy;
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const sx = cx + dx;
        const i = sy * S + sx;
        if (dishMask[i] || base[i]) continue;
        if (dishMask[i - 1] || dishMask[i + 1] || dishMask[i - S] || dishMask[i + S]) {
          out[i] = sy < 52 ? OUT_L : OUT_M;
        }
      }
    }
    out[(cy - 18) * S + (cx - 38)] = WHITE;
    out[(cy - 18) * S + (cx - 37)] = WHITE;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steelpan_hi;
},
function(){
const symphonicgong_hi = (() => {
  // Symphonic Gong 12fps / 32 frames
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

  const R_FRAM = [hex("#11121d"), hex("#1c1f30"), hex("#2c324a"), hex("#434b6b"), hex("#68749c"), hex("#96a4cb")];
  const R_BRNZ = [hex("#381f0a"), hex("#5c3511"), hex("#875219"), hex("#b27224"), hex("#d49630"), hex("#ecc048"), hex("#fae07e"), hex("#fff4be"), hex("#ffffff")];
  const R_CORD = [hex("#5e141c"), hex("#a4242e"), hex("#de4246"), hex("#ff8882")];
  const OUT_D  = hex("#1d111a");
  const OUT_M  = hex("#362024");
  const OUT_L  = hex("#5e3e30");
  const WHITE  = hex("#fffef6");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Sturdy heavy orchestral metal stand frame (x:19..144, y:19..141)
  for (const fx of [18, 120]) {
    for (let y = 132; y <= 141; y++) for (let x = fx; x < fx + 27; x++) {
      if ((y === 132 || y === 141) && (x === fx || x === fx + 26)) continue;
      setB(x, y, sampleRamp(R_FRAM, y === 132 ? 0.85 : 0.42 - (y - 132) * 0.04, x, y, 0.25));
    }
  }
  for (const px of [24, 129]) {
    for (let y = 24; y <= 133; y++) for (let x = px; x < px + 11; x++) {
      const tx = (x - px) / 10;
      setB(x, y, sampleRamp(R_FRAM, 0.24 + (1 - Math.abs(tx - 0.3)) * 0.46, x, y, 0.28));
    }
  }
  // Top crossbar beam + bolted steel corner gussets
  for (let y = 19; y <= 31; y++) for (let x = 20; x <= 143; x++) {
    const ty = (y - 19) / 12;
    if ((y === 19 || y === 31) && (x === 20 || x === 143)) continue;
    setB(x, y, sampleRamp(R_FRAM, y === 19 ? 0.90 : 0.56 - ty * 0.36, x, y, 0.28));
  }
  for (let k = 0; k < 8; k++) {
    for (let x = 35; x < 43 - k; x++) setB(x, 31 + k, R_FRAM[2]);
    for (let x = 121 + k; x < 129; x++) setB(x, 31 + k, R_FRAM[2]);
  }
  // Chrome hanger eye bolts beneath crossbar
  for (const hx of [58, 106]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      setB(hx + dx, 31 + dy, dx < 0 && dy < 0 ? WHITE : R_FRAM[4]);
    }
  }

  // Selective outline around stand
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 118 ? OUT_D : y < 32 ? OUT_L : OUT_M;
      }
    }
  }

  const R = 44.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const swingX = Math.round(Math.sin(phase * 2) * 3.0);
    const waveR = ((t % 16) / 16) * 44;
    const gx = 82 + swingX, gy = 86;

    const buf = new Uint32Array(base);
    const gOcc = new Uint8Array(S * S);

    // 1. Twin braided crimson hanging cords suspending the tam-tam gong!
    for (const dx0 of [-24, 24]) {
      for (let y = 31; y <= 53; y++) {
        const k = (y - 31) / 22;
        const cxC = Math.round((82 + dx0) + swingX * k);
        const tw = ((y >> 1) & 1) === 0;
        buf[y * S + cxC - 1] = tw ? R_CORD[2] : R_CORD[1];
        buf[y * S + cxC] = tw ? R_CORD[1] : R_CORD[0];
        buf[y * S + cxC + 1] = R_CORD[0];
        gOcc[y * S + cxC - 1] = gOcc[y * S + cxC] = gOcc[y * S + cxC + 1] = 1;
      }
    }

    // 2. Massive hand-hammered orchestral bronze tam-tam gong disc!
    for (let dy = -45; dy <= 45; dy++) {
      for (let dx = -45; dx <= 45; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const sx = gx + dx, sy = gy + dy;
        const ang = Math.atan2(dy, dx);
        // Subtle radial lathe brushing + authentic dimpled hammer marks
        const hammer = (hash2(sx >> 1, sy >> 1) - 0.5) * 0.08;
        const lathe = Math.sin(d * 1.45) * 0.05;
        let v = 0.44 + Math.cos(ang + 0.78) * 0.24 + lathe + hammer;

        if (d >= 40.0) {
          // Dark hammered rim flange band
          v = 0.22 + Math.cos(ang + 0.8) * 0.16 + hammer * 0.5;
        } else if (d >= 35.0) {
          // Polished concentric tonal ring lip catching specular light
          v += 0.18;
        } else if (d <= 12.8) {
          // Raised central dark-warm hammered boss dome!
          const nz = Math.sqrt(Math.max(0, 1 - (d / 12.8) * (d / 12.8)));
          v = 0.22 + nz * 0.36 - (dx + dy) * 0.018 + hammer * 0.5;
          if (d < 4.5 && dx < 1 && dy < 1) v += 0.18;
        }

        // Expanding resonant golden acoustic ripple ring sweeping outward across bronze face!
        const distW = Math.abs(d - waveR);
        if (distW < 4.2 && waveR > 5.0 && waveR < 40.0) {
          const wStrength = (1 - distW / 4.2) * (1 - waveR / 44);
          v += 0.65 * wStrength;
        }
        if (Math.abs(d - (waveR - 7.5)) < 2.2 && waveR > 10 && waveR < 42) {
          v += 0.28 * (1 - waveR / 44);
        }

        buf[sy * S + sx] = sampleRamp(R_BRNZ, v, sx, sy, 0.4);
        gOcc[sy * S + sx] = 1;
      }
    }
    // Crisp specular star glint on upper-left rim
    buf[(gy - 25) * S + (gx - 26)] = WHITE;
    buf[(gy - 25) * S + (gx - 25)] = R_BRNZ[7];
    buf[(gy - 24) * S + (gx - 26)] = R_BRNZ[7];

    // 3. Selective outline around swinging gong + cords
    out.set(buf);
    for (let y = 30; y < 136; y++) {
      const r = y * S;
      for (let x = 32; x < 132; x++) {
        const i = r + x;
        if (gOcc[i]) continue;
        if (gOcc[i - 1] || gOcc[i + 1] || gOcc[i - S] || gOcc[i + S]) {
          out[i] = y > 108 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return symphonicgong_hi;
},
function(){
const marchingbass_hi = (() => {
  // Marching Bass Drum 12fps / 24 frames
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

  const R_RED  = [hex("#4d0d1a"), hex("#7c1624"), hex("#aa1e2f"), hex("#d02c3c"), hex("#ea494e"), hex("#f8726e"), hex("#ffa69e"), hex("#ffd4cc")];
  const R_WHT  = [hex("#7a829c"), hex("#aeb6cc"), hex("#d4dae8"), hex("#eceae4"), hex("#f7f5f0"), hex("#ffffff")];
  const R_HARN = [hex("#11131e"), hex("#1e2234"), hex("#2e344e"), hex("#454e70"), hex("#657198")];
  const R_SLV  = [hex("#4d556e"), hex("#7d88a8"), hex("#b2bdd8"), hex("#dce4f4"), hex("#ffffff")];
  const OUT_D  = hex("#20101a");
  const OUT_M  = hex("#3a1b26");
  const OUT_L  = hex("#5f3540");
  const WHITE  = hex("#ffffff");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const boomAge = t % 12;
    const bounceY = boomAge < 2 ? 4 : boomAge === 2 ? 2 : 0;
    const ringR = boomAge * 4.4;
    const dcx = 68, dcy = 88 + bounceY;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Padded black shoulder marching carrier harness arching above drum!
    // Twin vertical aluminum back-support tubes
    for (const sx of [57, 76]) {
      for (let y = 44 + bounceY; y <= 66 + bounceY; y++) for (let x = sx; x < sx + 9; x++) {
        const tx = (x - sx) / 8;
        buf[y * S + x] = sampleRamp(R_HARN, 0.25 + (1 - Math.abs(tx - 0.3)) * 0.45, x, y, 0.28);
        occ[y * S + x] = 1;
      }
    }
    // Horizontal yoke crossbar
    for (let y = 37 + bounceY; y <= 47 + bounceY; y++) for (let x = 44; x <= 98; x++) {
      const ty = (y - (37 + bounceY)) / 10;
      buf[y * S + x] = sampleRamp(R_HARN, y === 37 + bounceY ? 0.85 : 0.48 - ty * 0.30, x, y, 0.28);
      occ[y * S + x] = 1;
    }
    // Curved padded shoulder loops rising smoothly above yoke
    for (const sx0 of [46, 91]) {
      for (let i = 0; i <= 40; i++) {
        const p = i / 40;
        const hx = Math.round(sx0 + (sx0 < 70 ? -5 : 5) * Math.sin(p * Math.PI));
        const hy = Math.round(37 - Math.sin(p * Math.PI * 0.9) * 18) + bounceY;
        for (let dy = -2; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          buf[(hy + dy) * S + (hx + dx)] = sampleRamp(R_HARN, 0.56 - (dy + 2) * 0.10 - Math.abs(dx) * 0.04, hx + dx, hy + dy, 0.25);
          occ[(hy + dy) * S + (hx + dx)] = 1;
        }
      }
    }

    // 2. Deep glossy crimson-red cylindrical drum shell extending rightward!
    const rx = 41.0, ry = 43.0;
    for (let dy = -ry; dy <= ry; dy++) {
      const sideCap = Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * 12.0;
      const xEnd = Math.round(dcx + 39 + sideCap);
      for (let x = dcx; x <= xEnd; x++) {
        const sy = dcy + dy;
        const u = dy / ry;
        const isFrontRim = Math.abs(dy) >= ry - 4.5;
        const isBackHoop = x >= xEnd - 7;
        if (isFrontRim || isBackHoop) {
          let wv = 0.72 - u * 0.22 - (x >= xEnd - 3 ? 0.24 : 0);
          buf[sy * S + x] = sampleRamp(R_WHT, wv, x, sy, 0.3);
        } else {
          const cyl = Math.sqrt(Math.max(0, 1 - u * u));
          const noise = (hash2(x, sy) - 0.5) * 0.04;
          let rv = 0.26 + cyl * 0.44 - u * 0.30 + noise;
          if (u < -0.45 && u > -0.78 && x > dcx + 6 && x < xEnd - 10) rv += 0.24;
          buf[sy * S + x] = sampleRamp(R_RED, rv, x, sy, 0.4);
        }
        occ[sy * S + x] = 1;
      }
    }

    // Chrome tension lugs + horizontal tension rods across red shell!
    for (const dyLug of [-26, -9, 9, 26]) {
      const sideCap = Math.sqrt(Math.max(0, 1 - (dyLug / ry) ** 2)) * 12.0;
      const xEnd = Math.round(dcx + 39 + sideCap);
      for (let x = dcx + 28; x <= xEnd - 7; x++) {
        buf[(dcy + dyLug - 1) * S + x] = R_SLV[4];
        buf[(dcy + dyLug) * S + x] = R_SLV[2];
        buf[(dcy + dyLug + 1) * S + x] = R_SLV[0];
      }
      // Chunky cast chrome lug claw bracket near back & mid
      for (const lx of [dcx + 36, xEnd - 12]) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          buf[(dcy + dyLug + dy) * S + (lx + dx)] = sampleRamp(R_SLV, 0.78 - (dx + dy) * 0.14, lx + dx, dcy + dyLug + dy, 0.22);
        }
      }
    }

    // 3. Giant forward-facing white drumhead rippling dynamically on every boom strike!
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const sx = dcx + dx, sy = dcy + dy;
        let v;
        if (d > 0.87) {
          // Thick white maple outer counterhoop collar
          const nx = dx / rx, ny = dy / ry;
          v = 0.76 - (nx + ny) * 0.20;
          if (d > 0.94 && (nx + ny) > 0.3) v -= 0.24;
        } else if (d > 0.81) {
          // Subtle inner chrome-shadow collar seam
          v = 0.34;
        } else {
          // Matte smooth mylar drumhead rippling outward from dead center!
          const distPx = Math.hypot(dx, dy);
          v = 0.80 - d * 0.22 - (dx + dy) * 0.0025;
          if (boomAge <= 2 && distPx < 13) v -= 0.50 * (1 - distPx / 13);
          else if (Math.abs(distPx - ringR) < 4.8 && ringR < 34) v -= 0.42 * (1 - Math.abs(distPx - ringR) / 4.8);
          else if (Math.abs(distPx - (ringR - 8.0)) < 3.0 && ringR < 36) v -= 0.24;
          if (dx < -10 && dy < -10 && v > 0.72) v = 0.96;
        }
        buf[sy * S + sx] = sampleRamp(R_WHT, v, sx, sy, 0.34);
        occ[sy * S + sx] = 1;
      }
    }
    buf[(dcy - 26) * S + (dcx - 27)] = WHITE;
    buf[(dcy - 26) * S + (dcx - 26)] = WHITE;

    // 4. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 112 ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marchingbass_hi;
},
function(){
const cowbell_hi = (() => {
  // Cowbell 12fps / 28 frames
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

  const R_IRON = [hex("#0e0f18"), hex("#181b2a"), hex("#25293e"), hex("#353b56"), hex("#4a5274"), hex("#667098"), hex("#8e9ac2"), hex("#c2cde6"), hex("#ffffff")];
  const R_SLV  = [hex("#58627a"), hex("#8d98b6"), hex("#c2cde2"), hex("#ebf0fa"), hex("#ffffff")];
  const OUT_D  = hex("#120f1c");
  const OUT_M  = hex("#221e32");
  const OUT_L  = hex("#423f5e");
  const WHITE  = hex("#ffffff");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Double rapid metallic clank tremor bursts (0..7 and 12..19), resting after!
    let vibX = 0;
    if (t < 8) vibX = (t % 2 === 0 ? 1 : -1) * (t < 4 ? 4 : 2);
    else if (t >= 12 && t < 20) vibX = (t % 2 === 0 ? 1 : -1) * (t < 16 ? 4 : 2);
    const glint1 = t >= 1 && t <= 4;
    const glint2 = t >= 13 && t <= 16;

    const cx = 82 + vibX;
    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Top welded steel mounting clamp bracket + silver wingnut bolt!
    for (let y = 21; y <= 38; y++) for (let x = cx - 12; x <= cx + 11; x++) {
      const tx = (x - (cx - 12)) / 23;
      const hole = y >= 27 && y <= 34 && Math.abs(x - cx) <= 4;
      buf[y * S + x] = hole ? R_IRON[0] : sampleRamp(R_IRON, 0.50 - tx * 0.25 + (y < 24 ? 0.16 : 0), x, y, 0.3);
      occ[y * S + x] = 1;
    }
    // Silver wingnut head & threaded screw shaft
    for (let y = 14; y <= 21; y++) for (let x = cx - 2; x <= cx + 2; x++) {
      buf[y * S + x] = sampleRamp(R_SLV, 0.72 - (x - cx) * 0.12, x, y, 0.2);
      occ[y * S + x] = 1;
    }
    for (let y = 13; y <= 18; y++) for (let x = cx - 9; x <= cx + 9; x++) {
      if (Math.abs(x - cx) < 3 && y > 16) continue;
      buf[y * S + x] = sampleRamp(R_SLV, 0.85 - (y - 13) * 0.12 - (x > cx ? 0.14 : 0), x, y, 0.22);
      occ[y * S + x] = 1;
    }
    buf[14 * S + (cx - 6)] = WHITE;

    // 2. Forged dark iron flat trapezoidal cowbell body (3/4 oblique view!)
    for (let y = 37; y <= 133; y++) {
      const k = (y - 37) / 96;
      const hw = 23 + k * 27.5;
      const sideDepth = 9 + Math.round(k * 7);
      // Front flat hammered steel trapezoidal face
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const sx = cx + dx;
        const forge = (snoise(sx * 0.16, y * 0.16) - 0.5) * 0.10 + (hash2(sx, y) - 0.5) * 0.04;
        let v = 0.38 - u * 0.18 + forge;
        if (y <= 40) v = 0.62 - u * 0.14;
        else if (u < -0.68) v += 0.14;
        else if (u > 0.65) v -= 0.14;
        // Welded double seam crease band near upper neck
        if (y >= 42 && y <= 45) v += (y === 42 ? 0.18 : -0.14);
        // Vertical brushed metallic sheen band running down left-center!
        const sheen = Math.abs(u + 0.34);
        if (sheen < 0.18 && y > 46 && y < 126) v += 0.30 * (1 - sheen / 0.18);
        // Beveled bright bottom striking lip
        if (y >= 126 && y <= 131) v = 0.62 - u * 0.22 + (y === 128 ? 0.18 : 0);
        buf[y * S + sx] = sampleRamp(R_IRON, v, sx, y, 0.38);
        occ[y * S + sx] = 1;
      }
      // Angled 3D darker side flange wall
      for (let d = 1; d <= sideDepth; d++) {
        const sy = Math.max(37, y - Math.round(d * 0.35));
        const sx = Math.round(cx + hw) + d;
        const sv = 0.18 - (d / sideDepth) * 0.08 + (hash2(sx, sy) - 0.5) * 0.03;
        buf[sy * S + sx] = sampleRamp(R_IRON, sv, sx, sy, 0.32);
        occ[sy * S + sx] = 1;
      }
    }

    // 3. Dark hollow bottom trapezoid opening cavity
    for (let y = 131; y <= 141; y++) {
      const hw = 48.5 - (y - 131) * 1.1;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const sx = cx + dx;
        const lip = y === 131 || Math.abs(dx) > hw - 3.5;
        buf[y * S + sx] = lip ? sampleRamp(R_IRON, y === 131 ? 0.72 : 0.36, sx, y, 0.28) : R_IRON[0];
        occ[y * S + sx] = 1;
      }
    }
    // Bright crisp gleaming striking lip highlight
    for (let dx = -44; dx <= 24; dx++) {
      buf[130 * S + (cx + dx)] = (dx > -32 && dx < -10) ? WHITE : R_IRON[6];
    }

    // 4. Selective colored outline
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

    // 5. Two crisp sharp white metallic sparkles flashing along bottom rim edge!
    if (glint1 || glint2) {
      const sx = glint1 ? cx - 22 : cx + 18;
      const sy = 130;
      const sz = (glint1 && (t === 2 || t === 3)) || (glint2 && (t === 14 || t === 15)) ? 8 : 5;
      for (let r = -sz; r <= sz; r++) {
        const c = Math.abs(r) <= 2 ? WHITE : R_IRON[7];
        if (sx + r >= 2 && sx + r < S - 2) out[sy * S + sx + r] = c;
        if (sy + r >= 2 && sy + r < S - 2) out[(sy + r) * S + sx] = c;
      }
      out[(sy - 2) * S + sx - 2] = R_IRON[7];
      out[(sy - 2) * S + sx + 2] = R_IRON[7];
      out[(sy + 2) * S + sx - 2] = R_IRON[7];
      out[(sy + 2) * S + sx + 2] = R_IRON[7];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cowbell_hi;
},
function(){
const vibraslap_hi = (() => {
  // Vibraslap 12fps / 28 frames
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

  const R_WIRE = [hex("#11131e"), hex("#1f2336"), hex("#323852"), hex("#4c5578"), hex("#7480a8")];
  const R_WOOD = [hex("#38180c"), hex("#5e2c15"), hex("#8c4620"), hex("#ba6630"), hex("#dc8d46"), hex("#f2b86a"), hex("#fde2a8")];
  const R_SLV  = [hex("#58627a"), hex("#8d98b6"), hex("#c2cde2"), hex("#ebf0fa"), hex("#ffffff")];
  const OUT_D  = hex("#1e1018");
  const OUT_M  = hex("#361f22");
  const OUT_L  = hex("#5c3d32");
  const WHITE  = hex("#ffffff");

  function drawTubeSeg(buf, occ, x0, y0, x1, y1, r) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const px = x0 + (x1 - x0) * k;
      const py = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const sx = Math.round(px + dx), sy = Math.round(py + dy);
          if (sx < 3 || sx >= S - 3 || sy < 3 || sy >= S - 3) continue;
          const v = 0.65 - (dx + dy) * (0.28 / r);
          buf[sy * S + sx] = sampleRamp(R_WIRE, v, sx, sy, 0.28);
          occ[sy * S + sx] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ballTap = t < 4 ? Math.sin((t / 4) * Math.PI) * 5.8 : 0;
    const buzzAmp = t >= 2 && t < 24 ? Math.exp(-(t - 2) * 0.14) * 6.2 : 0;
    const buzzY = Math.round(Math.sin(t * 2.6) * buzzAmp);
    const rattleTeeth = Math.sin(t * 3.1) * buzzAmp * 0.85;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Thick bent black L-shaped spring steel wire connecting slap ball to rattle box!
    drawTubeSeg(buf, occ, 48, 114, 122, 114, 3.8);
    // Rounded lower-right steel elbow
    for (let a = 0; a <= 24; a++) {
      const ang = (a / 24) * (Math.PI / 2);
      const bx = Math.round(122 + Math.sin(ang) * 16);
      const by = Math.round(98 + Math.cos(ang) * 16);
      drawTubeSeg(buf, occ, bx, by, bx, by, 3.8);
    }
    // Vertical spine rising up right side
    drawTubeSeg(buf, occ, 138, 98, 138, 56, 3.8);
    // Curved upper spring steel arm dipping into apex of triangular wood chamber!
    for (let i = 0; i < 40; i++) {
      const k0 = i / 40, k1 = (i + 1) / 40;
      const x0 = 138 - k0 * 38, y0 = 56 - Math.sin(k0 * Math.PI * 0.72) * 11 + buzzY * k0 * 0.6;
      const x1 = 138 - k1 * 38, y1 = 56 - Math.sin(k1 * Math.PI * 0.72) * 11 + buzzY * k1 * 0.6;
      drawTubeSeg(buf, occ, x0, y0, x1, y1, 3.5);
    }

    // 2. Round polished hardwood slap ball mounted at lower-left tip (cx=40, cy=114+ballTap)
    const bx = 40, by = Math.round(114 + ballTap);
    const bR = 19.5;
    for (let dy = -20; dy <= 20; dy++) for (let dx = -20; dx <= 20; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > bR) continue;
      const nz = Math.sqrt(Math.max(0, 1 - (d / bR) * (d / bR)));
      const g = (snoise((dx + 20) * 0.14, (dy + 20) * 0.42 + nz * 2.0) - 0.5) * 0.22;
      let v = 0.24 + nz * 0.52 - (dx + dy) * 0.018 + g;
      if (dx < -4 && dy < -4 && d < 12) v += 0.16;
      buf[(by + dy) * S + (bx + dx)] = sampleRamp(R_WOOD, v, bx + dx, by + dy, 0.4);
      occ[(by + dy) * S + (bx + dx)] = 1;
    }
    buf[(by - 9) * S + (bx - 9)] = WHITE;
    buf[(by - 9) * S + (bx - 8)] = WHITE;
    buf[(by - 8) * S + (bx - 9)] = R_WOOD[6];

    // 3. Iconic triangular hollow hardwood jawbone rattle box hovering upper-center!
    const rx0 = 26, rx1 = 109;
    const baseCY = 50 + buzzY;
    for (let x = rx0; x <= rx1; x++) {
      const k = (x - rx0) / (rx1 - rx0);
      const halfH = Math.round(28.5 * (1 - k * 0.72));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const sy = baseCY + dy;
        const isWall = Math.abs(dy) >= halfH - 7 || x >= rx1 - 9;
        if (isWall) {
          const g = (snoise(x * 0.12, sy * 0.5) - 0.5) * 0.20;
          let v = 0.54 - (dy / Math.max(1, halfH)) * 0.26 + g;
          if (dy < -halfH + 2) v = 0.88;
          else if (dy > halfH - 3 || x >= rx1 - 4) v -= 0.22;
          buf[sy * S + x] = sampleRamp(R_WOOD, v, x, sy, 0.4);
        } else {
          // Deep shadowed acoustic chamber cavity
          buf[sy * S + x] = OUT_D;
        }
        occ[sy * S + x] = 1;
      }
    }
    // Small brass ferrule rivet securing spring steel rod at right apex
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) buf[(baseCY + dy) * S + (rx1 - 5 + dx)] = dy < 0 ? R_WOOD[6] : R_SLV[2];
    }

    // 4. Rattling silver metallic pins/teeth buzzing rapidly inside open wooden jaw!
    for (let i = 0; i < 6; i++) {
      const tx = Math.round(35 + i * 10.2);
      const toothShift = Math.round(rattleTeeth * (i % 2 === 0 ? 1 : -1));
      const h = 11 - i;
      for (let dy = -h; dy <= h; dy++) {
        const sy = baseCY + dy + toothShift;
        if (Math.abs(sy - baseCY) > Math.round(28.5 * (1 - ((tx - rx0) / (rx1 - rx0)) * 0.72)) - 6) continue;
        const bright = Math.abs(rattleTeeth) > 1.4;
        buf[sy * S + tx] = bright ? WHITE : R_SLV[3];
        buf[sy * S + tx + 1] = bright ? R_SLV[3] : R_SLV[2];
        buf[sy * S + tx + 2] = R_SLV[1];
      }
    }
    // Crisp specular edge glint on upper jaw edge
    buf[(baseCY - 26) * S + 34] = WHITE;
    buf[(baseCY - 26) * S + 35] = WHITE;

    // 5. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 106 ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vibraslap_hi;
},
function(){
const airfryer_hi = (() => {
  // Air Fryer 12fps / 32 frames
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

  const R_BODY = [hex("#0e101a"), hex("#171a29"), hex("#23273d"), hex("#323854"), hex("#454d70"), hex("#5e6892"), hex("#828eb8"), hex("#b2bee0"), hex("#e2e8f8")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_BLUE = [hex("#0d3478"), hex("#1c60c8"), hex("#38a8ff"), hex("#88dcff"), hex("#d8f6ff"), hex("#ffffff")];
  const R_AMB  = [hex("#7a3a10"), hex("#df7c24"), hex("#ffc678")];
  const OUT_D  = hex("#141020");
  const OUT_M  = hex("#262138");
  const OUT_L  = hex("#454166");
  const WHITE  = hex("#ffffff");

  const cx = 82;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pull = Math.round(Math.max(0, Math.sin(phase - 0.5)) * 11);
    const ledGlow = 0.5 + 0.5 * Math.sin(phase * 2);

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Short rubber feet under glossy rounded egg-shaped air fryer
    for (const fx of [47, 102]) for (let y = 132; y <= 138; y++) for (let x = fx; x < fx + 15; x++) {
      if (y === 138 && (x === fx || x === fx + 14)) continue;
      buf[y * S + x] = sampleRamp(R_BODY, x < fx + 5 ? 0.34 : 0.14, x, y, 0.25);
      occ[y * S + x] = 1;
    }

    // 2. Sculpted glossy black rounded vertical body (y:24..134)
    for (let y = 24; y <= 134; y++) {
      const k = (y - 24) / 110;
      let hw = 46.5;
      if (k < 0.22) hw = 37.5 + Math.sin((k / 0.22) * Math.PI * 0.5) * 9.0;
      else if (k > 0.85) hw = 40.5 + Math.cos(((k - 0.85) / 0.15) * Math.PI * 0.5) * 6.0;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        const noise = (hash2(cx + dx, y) - 0.5) * 0.03;
        let v = 0.18 + cyl * 0.34 - u * 0.22 + noise;
        if (u < -0.35 && u > -0.78 && y > 32 && y < 120) v += 0.24 * (1 - Math.abs(u + 0.56) / 0.22);
        if (y <= 29 && u < 0.4) v += 0.24 * (1 - (y - 24) / 6);
        if (y >= 126) v -= 0.14;
        buf[y * S + cx + dx] = sampleRamp(R_BODY, v, cx + dx, y, 0.38);
        occ[y * S + cx + dx] = 1;
      }
    }

    // 3. Tilted glossy top touch control bezel with glowing blue ring indicator!
    for (let dy = -13; dy <= 12; dy++) for (let dx = -28; dx <= 28; dx++) {
      const d = Math.hypot(dx / 27.5, dy / 12.2);
      if (d <= 1.0) {
        const sx = cx + dx, sy = 43 + dy;
        buf[sy * S + sx] = d > 0.90 ? sampleRamp(R_BODY, 0.62 - dy * 0.03, sx, sy, 0.25) : sampleRamp(R_BODY, 0.08 + (dy < -4 ? 0.08 : 0), sx, sy, 0.2);
      }
    }
    // Glowing blue indicator lamp pulsing warmly
    for (let dy = -6; dy <= 6; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 11.2, dy / 5.2);
      const sx = cx + dx, sy = 43 + dy;
      if (d <= 1.0) {
        let bv = 0.25 + ledGlow * 0.55 + (d < 0.6 ? 0.22 : 0);
        buf[sy * S + sx] = sampleRamp(R_BLUE, bv, sx, sy, 0.3);
      } else if (d <= 1.25 && ledGlow > 0.45 && (BAYER[((sy & 3) << 2) | (sx & 3)] / 16) < ledGlow * 0.65) {
        buf[sy * S + sx] = R_BLUE[1];
      }
    }
    // Side mini touch dots
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        buf[(43 + dy) * S + (64 + dx)] = ledGlow > 0.35 ? R_BLUE[3] : R_BLUE[0];
        buf[(43 + dy) * S + (100 + dx)] = ledGlow > 0.55 ? R_AMB[2] : R_AMB[0];
      }
    }

    // 4. Recessed cavity & chrome rim visible behind pull-out basket drawer
    if (pull > 0) {
      for (let y = 76; y <= 124; y++) for (let x = 40; x <= 124; x++) {
        buf[y * S + x] = y < 82 ? sampleRamp(R_SLV, 0.52 - (y - 76) * 0.08, x, y, 0.25) : R_BODY[0];
      }
    }

    // 5. Lower pull-out basket front drawer sliding forward!
    const dyB = pull;
    const hwB = 43 + (pull > 5 ? 2 : 0);
    for (let y = 78 + dyB; y <= 128 + dyB; y++) {
      const k = (y - (78 + dyB)) / 50;
      const wNow = hwB - (k > 0.78 ? (k - 0.78) * 28 : 0);
      for (let dx = Math.ceil(-wNow); dx <= Math.floor(wNow); dx++) {
        const u = dx / Math.max(1, wNow);
        const sx = cx + dx;
        if (y >= 78 + dyB && y <= 82 + dyB) {
          // Sleek brushed chrome divider trim strip!
          const sv = 0.78 - Math.abs(u + 0.25) * 0.45 - (y === 82 + dyB ? 0.28 : 0);
          buf[y * S + sx] = sampleRamp(R_SLV, sv, sx, y, 0.3);
        } else {
          const cyl = Math.sqrt(Math.max(0, 1 - u * u));
          let v = 0.20 + cyl * 0.32 - u * 0.22;
          if (u < -0.35 && u > -0.78 && y < 120 + dyB) v += 0.24 * (1 - Math.abs(u + 0.56) / 0.22);
          if (y > 122 + dyB) v -= 0.16;
          buf[y * S + sx] = sampleRamp(R_BODY, v, sx, y, 0.38);
        }
        occ[y * S + sx] = 1;
      }
    }

    // 6. Prominent sculpted vertical silver grab handle on basket front!
    for (let y = 87 + dyB; y <= 121 + dyB; y++) {
      const k = (y - (87 + dyB)) / 34;
      for (let dx = -9; dx <= 9; dx++) {
        if ((y === 87 + dyB || y === 121 + dyB) && Math.abs(dx) > 7) continue;
        const sx = cx + dx;
        const tx = (dx + 9) / 18;
        if (y >= 92 + dyB && y <= 98 + dyB && Math.abs(dx) <= 4) {
          buf[y * S + sx] = R_BODY[0]; // thumb release latch slot
        } else {
          let sv = 0.35 + (1 - Math.abs(tx - 0.32)) * 0.58 - k * 0.08;
          if (tx > 0.85) sv -= 0.22;
          buf[y * S + sx] = sampleRamp(R_SLV, sv, sx, y, 0.3);
        }
      }
    }
    buf[(89 + dyB) * S + (cx - 5)] = WHITE;
    buf[33 * S + 54] = WHITE;
    buf[33 * S + 55] = WHITE;
    buf[34 * S + 54] = WHITE;

    // 7. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 116 ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airfryer_hi;
},
function(){
const breadmaker_hi = (() => {
  // Bread Maker 12fps / 36 frames
  const S = 164;
  const N = 36;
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

  const R_WHT  = [hex("#6d7590"), hex("#969fb8"), hex("#bdc5d9"), hex("#d8deec"), hex("#eaedf5"), hex("#f5f7fb"), hex("#ffffff")];
  const R_GLAS = [hex("#1c2233"), hex("#323d58"), hex("#54688c"), hex("#8aa4c8"), hex("#cbe0f5"), hex("#ffffff")];
  const R_CRST = [hex("#582811"), hex("#844019"), hex("#b25d24"), hex("#d67e32"), hex("#efa548"), hex("#fbcd74"), hex("#ffe9ab")];
  const R_DARK = [hex("#161926"), hex("#262b40"), hex("#3c435e")];
  const R_BLUE = [hex("#2488e8"), hex("#6ecaff")];
  const R_RED  = [hex("#6a1b24"), hex("#e8424c"), hex("#ff9e96")];
  const OUT_D  = hex("#1d1626");
  const OUT_M  = hex("#3a324a");
  const OUT_L  = hex("#6a6482");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Short sturdy rubber feet
  for (const fx of [43, 107]) for (let y = 136; y <= 142; y++) for (let x = fx; x < fx + 14; x++) {
    if (y === 142 && (x === fx || x === fx + 13)) continue;
    setB(x, y, sampleRamp(R_WHT, x < fx + 5 ? 0.35 : 0.14, x, y, 0.25));
  }

  // White rounded vertical body housing (y:66..137, x:36..126)
  for (let y = 66; y <= 137; y++) {
    const ty = (y - 66) / 71;
    for (let x = 36; x <= 126; x++) {
      if (y >= 133 && (x < 36 + (y - 132) * 1.4 || x > 126 - (y - 132) * 1.4)) continue;
      const tx = (x - 36) / 90;
      const noise = (hash2(x, y) - 0.5) * 0.025;
      let v = 0.84 - tx * 0.28 - ty * 0.16 + noise;
      if (tx < 0.06) v = 0.98;
      else if (tx > 0.78) v -= 0.18;
      if (y >= 130) v -= 0.14;
      setB(x, y, sampleRamp(R_WHT, v, x, y, 0.36));
      // Subtle molded ventilation louvers on right side flank
      if (x >= 111 && x <= 121 && y >= 90 && y <= 118 && ((y - 90) % 7) <= 2) {
        setB(x, y, ((y - 90) % 7) === 0 ? R_WHT[0] : R_WHT[1]);
      }
    }
  }

  // Sloped rounded white upper lid assembly (y:36..70)
  for (let y = 36; y <= 70; y++) {
    const k = (y - 36) / 34;
    const xL = Math.round(45 - k * 9);
    const xR = Math.round(117 + k * 9);
    for (let x = xL; x <= xR; x++) {
      if (y === 36 && (x < xL + 4 || x > xR - 4)) continue;
      if (y === 37 && (x < xL + 2 || x > xR - 2)) continue;
      const tx = (x - xL) / (xR - xL);
      let v = 0.90 - tx * 0.28 - k * 0.12;
      if (y === 36 || y === 37) v = 1.0;
      else if (y >= 67) v = 0.26; // crisp recessed lid seam
      else if (tx > 0.82) v -= 0.16;
      setB(x, y, sampleRamp(R_WHT, v, x, y, 0.36));
    }
  }
  // Crisp horizontal lid lip seam
  for (let x = 36; x <= 126; x++) { setB(x, 70, R_WHT[0]); setB(x, 71, R_WHT[2]); }

  // Recessed dark bezel around top glass viewing pane (x:52..109, y:41..65)
  for (let y = 41; y <= 65; y++) for (let x = 52; x <= 109; x++) {
    if ((y === 41 || y === 65) && (x < 54 || x > 107)) continue;
    setB(x, y, (y < 43 || x < 54 || x > 107 || y > 63) ? R_DARK[1] : R_GLAS[0]);
  }

  // Front clean minimalist control panel (no text/digits!)
  for (let y = 79; y <= 104; y++) for (let x = 47; x <= 98; x++) {
    if ((y === 79 || y === 104) && (x === 47 || x === 98)) continue;
    setB(x, y, (y === 79 || x === 47) ? R_WHT[0] : (y === 104 || x === 98) ? R_WHT[5] : R_DARK[1]);
  }
  // Mini blank horizontal progress bar + 3 tactile soft buttons
  for (let y = 85; y <= 93; y++) for (let x = 53; x <= 74; x++) {
    setB(x, y, y === 85 ? R_DARK[0] : R_GLAS[2]);
  }
  for (let i = 0; i < 3; i++) {
    const bx = 53 + i * 14;
    for (let y = 96; y <= 100; y++) for (let x = bx; x < bx + 10; x++) {
      setB(x, y, y === 96 ? R_WHT[4] : R_WHT[2]);
    }
  }
  // Subtle brand groove lines below panel
  for (let x = 54; x <= 88; x++) setB(x, 114, R_WHT[3]);

  // Selective outline around appliance
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 122 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }
  const solidMask = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (base[i]) solidMask[i] = 1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const rise = Math.round(Math.sin(phase) * 4.2);
    out.set(base);

    // 1. Plump freshly baked golden-brown loaf swelling gently behind top clear glass pane!
    for (let y = 43; y <= 63; y++) {
      for (let x = 54; x <= 107; x++) {
        const u = (x - 54) / 53;
        const arch = Math.sin(u * Math.PI) * 7.2;
        const loafTop = 55 - arch - rise;
        let col;
        if (y >= loafTop) {
          const depth = (y - loafTop) / 14;
          const crustTex = (snoise(x * 0.25, y * 0.28) - 0.5) * 0.16;
          let cv = 0.86 - depth * 0.62 - Math.abs(u - 0.42) * 0.26 + crustTex;
          if (y - loafTop < 2.2) cv += 0.18;
          col = sampleRamp(R_CRST, cv, x, y, 0.38);
        } else {
          // Warm dark oven interior glow peeking above loaf
          col = y > loafTop - 4 ? R_CRST[0] : R_GLAS[0];
        }
        // Subtle diagonal glossy glass sheen across viewing pane
        const streak = (x - 54) - (y - 43) * 1.1;
        if (streak > 14 && streak < 19) col = R_GLAS[4];
        else if (streak >= 22 && streak < 24) col = R_GLAS[3];
        out[y * S + x] = col;
      }
    }
    out[44 * S + 56] = WHITE;
    out[44 * S + 57] = WHITE;

    // 2. Blinking red bake indicator dot & cool blue ready dot on control panel
    const bakeLit = (t % 18) < 9;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        out[(89 + dy) * S + (82 + dx)] = bakeLit ? R_RED[1] : R_RED[0];
        out[(89 + dy) * S + (91 + dx)] = dy < 0 ? R_BLUE[1] : R_BLUE[0];
      }
    }
    if (bakeLit) out[88 * S + 81] = R_RED[2];

    // 3. Soft gentle white baking steam wisps curling subtly from rear lid seam!
    for (let w = 0; w < 3; w++) {
      const p = ((t / N) + w / 3) % 1;
      const baseSx = w === 0 ? 64 : w === 1 ? 84 : 98;
      const sy = Math.round(33 - p * 18);
      const sx = Math.round(baseSx + Math.sin(p * Math.PI * 2 + w * 1.4) * 5.2);
      const rad = p < 0.35 ? 3.0 : p < 0.72 ? 2.4 : 1.4;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const tx = sx + dx, ty = sy + dy;
        if (tx < 4 || tx >= S - 4 || ty < 4 || ty >= S - 4) continue;
        if (solidMask[ty * S + tx]) continue;
        const bayerOn = (BAYER[((ty & 3) << 2) | (tx & 3)] / 16) < (1 - p * 0.75);
        if (bayerOn) out[ty * S + tx] = p < 0.45 ? WHITE : R_WHT[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return breadmaker_hi;
},
function(){
const inductionhob_hi = (() => {
  // Tabletop Induction Hob 12fps / 32 frames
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
  function mixCol(c1, c2, t) {
    t = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) * (1 - t) + (c2 & 255) * t);
    const g = Math.round(((c1 >> 8) & 255) * (1 - t) + ((c2 >> 8) & 255) * t);
    const b = Math.round(((c1 >> 16) & 255) * (1 - t) + ((c2 >> 16) & 255) * t);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const R_GLAS = [hex("#0e101a"), hex("#161928"), hex("#21263c"), hex("#2f3654"), hex("#444e74"), hex("#65729e"), hex("#96a4cc"), hex("#d2dcf2")];
  const R_HEAT = [hex("#4d0c16"), hex("#8c1622"), hex("#ca2a2c"), hex("#ef5628"), hex("#ff8c2c"), hex("#ffc44a"), hex("#ffec92"), hex("#fffbe0")];
  const R_SLV  = [hex("#6a738c"), hex("#a2aecb"), hex("#dce4f4"), hex("#ffffff")];
  const R_BLUE = [hex("#1c60c8"), hex("#68c8ff")];
  const OUT_D  = hex("#120f1e");
  const OUT_M  = hex("#231f36");
  const OUT_L  = hex("#454266");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Sleek slim tabletop glass induction cooktop angled in 3/4 oblique view!
  // Glass surface y:44..110, widening 30..133 -> 13..150
  for (let y = 44; y <= 110; y++) {
    const k = (y - 44) / 66;
    const xL = Math.round(30 - k * 17);
    const xR = Math.round(133 + k * 17);
    for (let x = xL; x <= xR; x++) {
      if (y === 44 && (x < xL + 3 || x > xR - 3)) continue;
      let v = 0.22 - k * 0.08 + (hash2(x, y) - 0.5) * 0.02;
      // Sleek beveled edge highlights
      if (y === 44) v = 0.92;
      else if (y === 45) v = 0.68;
      else if (y === 110) v = 0.72;
      else if (x === xL || x === xR) v = 0.68;
      // Diagonal mirror reflection across black ceramic glass!
      const ref1 = Math.abs((x - y * 1.15) - 8);
      const ref2 = Math.abs((x - y * 1.15) - 24);
      if (y > 46 && ref1 < 11) v += 0.24 * (1 - ref1 / 11);
      if (y > 46 && ref2 < 4.5) v += 0.14 * (1 - ref2 / 4.5);
      setB(x, y, sampleRamp(R_GLAS, v, x, y, 0.34));
    }
  }
  // Thin front brushed-dark housing lip (y:111..123)
  for (let y = 111; y <= 123; y++) {
    const t = (y - 111) / 12;
    for (let x = 13; x <= 150; x++) {
      if (y >= 120 && (x < 13 + (y - 119) * 1.6 || x > 150 - (y - 119) * 1.6)) continue;
      let v = 0.34 - t * 0.22;
      if (y === 111) v = 0.70;
      else if (x < 18 || x > 145) v -= 0.12;
      setB(x, y, sampleRamp(R_GLAS, v, x, y, 0.3));
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 110 ? OUT_D : y < 48 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const heat = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2); // 0..1..0
    out.set(base);

    // 1. Glowing central circular induction heating guide pulsing red -> blazing orange -> warm amber!
    const cx = 82, cy = 73;
    const rx = 35, ry = 21.5;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -40; dx <= 40; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.16) continue;
        const sx = cx + dx, sy = cy + dy;
        const idx = sy * S + sx;
        const ang = Math.atan2(dy / ry, dx / rx);

        // Soft warm ambient ceramic glow bleeding slightly across glass surface
        if (heat > 0.15) {
          const glowRing = Math.max(0, 1 - Math.abs(d - 0.78) * 2.8) * heat * 0.42;
          if (glowRing > 0.05) out[idx] = mixCol(out[idx], R_HEAT[3], glowRing);
        }

        const outerRing = d >= 0.89 && d <= 1.02;
        const innerRing = d >= 0.48 && d <= 0.62;
        if (outerRing || innerRing) {
          const dashOff = outerRing && heat < 0.25 && (Math.sin(ang * 12) > 0.35);
          if (!dashOff) {
            let hv = (innerRing ? 0.36 : 0.20) + heat * 0.62;
            out[idx] = sampleRamp(R_HEAT, hv, sx, sy, 0.32);
          }
        }
        // Subtle dashed concentric ticks at cool phase
        if (d >= 0.72 && d <= 0.78 && Math.sin(ang * 16) > 0.65) {
          out[idx] = heat > 0.5 ? R_HEAT[5] : R_HEAT[1];
        }
      }
    }
    // Center precision cross indicator dot
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if ((dx === 0 && Math.abs(dy) <= 2) || (dy === 0 && Math.abs(dx) <= 3)) {
        out[(cy + dy) * S + (cx + dx)] = heat > 0.55 ? R_HEAT[6] : R_HEAT[2];
      }
    }

    // 2. Front capacitive touch control row (y:99..106)
    for (const bx of [39, 55, 102, 118]) {
      for (let y = 99; y <= 105; y++) for (let x = bx; x < bx + 10; x++) {
        out[y * S + x] = (y === 99 || y === 105 || x === bx || x === bx + 9) ? R_GLAS[3] : R_GLAS[1];
      }
      for (let x = bx + 3; x <= bx + 6; x++) out[102 * S + x] = R_SLV[2];
    }
    // Central glowing power ring touch button + cool blue timer LED dot
    for (let y = 99; y <= 105; y++) for (let x = 77; x < 87; x++) {
      out[y * S + x] = sampleRamp(R_HEAT, 0.28 + heat * 0.56, x, y, 0.25);
    }
    out[102 * S + 81] = WHITE;
    out[102 * S + 82] = WHITE;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      out[(102 + dy) * S + (71 + dx)] = (dx === 0 && dy === 0) ? R_BLUE[1] : R_BLUE[0];
    }

    // Crisp rim highlight glints on back glass edge
    out[44 * S + 36] = WHITE;
    out[44 * S + 37] = WHITE;
    out[44 * S + 127] = WHITE;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inductionhob_hi;
},
function(){
const standmixer_hi = (() => {
  // Stand Mixer 12fps / 24 frames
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

  const R_RED  = [hex("#4b0b18"), hex("#781322"), hex("#a61d2e"), hex("#cf2a3c"), hex("#ea464c"), hex("#f86f6a"), hex("#ffa49c"), hex("#ffd4cc"), hex("#fff2f0")];
  const R_SLV  = [hex("#383f54"), hex("#5d6884"), hex("#8793b2"), hex("#b2bed8"), hex("#d6dfef"), hex("#eef3fb"), hex("#ffffff")];
  const R_DARK = [hex("#161824"), hex("#262a3e"), hex("#3e4460")];
  const OUT_D  = hex("#22101a");
  const OUT_M  = hex("#3d1c26");
  const OUT_L  = hex("#683238");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // 1. Enameled glossy red weighted base platform (y:120..141, x:24..131)
  for (let y = 120; y <= 141; y++) {
    const ty = (y - 120) / 21;
    for (let x = 24; x <= 131; x++) {
      if ((y === 120 || y === 141) && (x < 29 || x > 126)) continue;
      if ((y === 121 || y === 140) && (x < 26 || x > 129)) continue;
      let v = 0.50 - ty * 0.28 - (x > 110 ? (x - 110) * 0.012 : 0);
      if (y === 120) v = 0.90;
      else if (y === 121) v = 0.72;
      else if (y >= 137) v -= 0.16;
      setB(x, y, sampleRamp(R_RED, v, x, y, 0.36));
    }
  }
  // Recessed dark bowl lock ring dish on left half of base
  for (let x = 36; x <= 90; x++) {
    setB(x, 121, R_DARK[1]);
    setB(x, 122, R_DARK[0]);
  }

  // 2. Sculpted curved rear red pedestal column (y:40..121, x:96..132)
  for (let y = 40; y <= 121; y++) {
    const k = (y - 40) / 81;
    const bulge = Math.sin(k * Math.PI) * 5.8;
    const xL = Math.round(97 - bulge * 0.4);
    const xR = Math.round(127 + bulge);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / (xR - xL);
      const cyl = Math.sqrt(Math.max(0, 1 - ((u - 0.5) * 2) ** 2));
      let v = 0.24 + cyl * 0.44 - u * 0.26;
      if (u < 0.28 && y > 54 && y < 108) v += 0.24;
      setB(x, y, sampleRamp(R_RED, v, x, y, 0.38));
    }
  }

  // 3. Classic retro streamlined rounded red motor head arching left over bowl!
  for (let y = 24; y <= 63; y++) {
    for (let x = 27; x <= 134; x++) {
      const dFront = Math.hypot((x - 54) / 28.0, (y - 44.5) / 20.0);
      const dBack = Math.hypot((x - 109) / 25.0, (y - 43.5) / 18.8);
      const inBridge = x >= 50 && x <= 112 && y >= 24 && y <= 63;
      if (!(dFront <= 1.0 || dBack <= 1.0 || inBridge)) continue;
      const ty = (y - 24) / 39;
      const noise = (hash2(x, y) - 0.5) * 0.02;
      let v = 0.72 - ty * 0.50 + noise;
      if (x > 116 && y > 40) v -= 0.18;
      // Bright enamel curved reflection band sweeping across crown!
      if (y >= 27 && y <= 33 && x > 38 && x < 112) {
        v += 0.26 * Math.sin(((x - 38) / 74) * Math.PI);
      }
      // Iconic brushed stainless racing trim band wrapped around mid-head!
      if (y >= 47 && y <= 51) {
        let sv = 0.80 - (y - 47) * 0.09 - (x > 106 ? (x - 106) * 0.015 : 0);
        if (x < 50 && y === 48) sv = 0.98;
        setB(x, y, sampleRamp(R_SLV, sv, x, y, 0.28));
      } else {
        setB(x, y, sampleRamp(R_RED, v, x, y, 0.38));
      }
    }
  }
  // Chrome attachment hub cap on nose & speed lever on side
  for (let y = 40; y <= 55; y++) for (let x = 24; x <= 31; x++) {
    if ((y === 40 || y === 55) && x === 24) continue;
    setB(x, y, sampleRamp(R_SLV, 0.82 - (y - 40) * 0.036 - (x > 29 ? 0.25 : 0), x, y, 0.25));
  }
  for (let y = 51; y <= 57; y++) for (let x = 104; x <= 116; x++) {
    setB(x, y, y === 51 ? WHITE : sampleRamp(R_SLV, 0.56 - (y - 51) * 0.08, x, y, 0.25));
  }
  setB(48, 29, WHITE);
  setB(49, 29, WHITE);
  setB(50, 29, WHITE);

  // Chrome planetary drop shaft exiting bottom of red mixer head
  for (let y = 63; y <= 73; y++) for (let x = 57; x <= 70; x++) {
    const tx = (x - 57) / 13;
    setB(x, y, sampleRamp(R_SLV, 0.28 + (1 - Math.abs(tx - 0.3)) * 0.55, x, y, 0.28));
  }
  for (let y = 73; y <= 88; y++) for (let x = 61; x <= 66; x++) {
    setB(x, y, sampleRamp(R_SLV, 0.78 - (x - 61) * 0.10, x, y, 0.25));
  }

  // Dark inner back wall of stainless steel mixing bowl (open top ellipse!)
  for (let dy = -13; dy <= 36; dy++) {
    const hw = dy < 0 ? 35.0 : 35.0 - (dy / 36) * 10.0;
    for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
      if (dy < 0 && Math.hypot(dx / 35.0, dy / 12.2) > 1.0) continue;
      const sx = 63 + dx, sy = 90 + dy;
      const u = dx / Math.max(1, hw);
      setB(sx, sy, dy < 4 ? sampleRamp(R_DARK, 0.22 + (u + 1) * 0.18, sx, sy, 0.25) : sampleRamp(R_SLV, 0.20, sx, sy, 0.25));
    }
  }

  // Side sculpted chrome mixing bowl handle on left
  for (let y = 95; y <= 116; y++) for (let x = 22; x <= 29; x++) {
    if (y >= 99 && y <= 112 && x >= 26) continue;
    setB(x, y, sampleRamp(R_SLV, 0.78 - (y - 95) * 0.02 - (x > 27 ? 0.2 : 0), x, y, 0.25));
  }

  // Selective outline around static chassis + bowl back (whisk + front bowl lip animated cleanly)
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 122 ? OUT_D : y < 38 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute front stainless mixing bowl surface to layer cleanly in front of spinning balloon whisk!
  const frontBowl = new Uint32Array(S * S);
  const fbOcc = new Uint8Array(S * S);
  for (let dy = 0; dy <= 36; dy++) {
    const k = dy / 36;
    const hw = 36.2 * Math.sqrt(Math.max(0.28, 1 - k * k * 0.65));
    for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
      const u = dx / Math.max(1, hw);
      const sx = 63 + dx, sy = 88 + dy;
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      let sv = 0.22 + cyl * 0.44 - u * 0.22;
      // Sharp mirror chrome glare reflections curving around steel bowl!
      if (u > -0.66 && u < -0.26 && dy > 4 && dy < 31) sv += 0.36 * (1 - Math.abs(u + 0.46) / 0.20);
      if (u > 0.42 && u < 0.64 && dy > 5 && dy < 28) sv += 0.14;
      // Subtle red bounce reflection of base/body on right curve of chrome bowl!
      if (dy <= 3) sv = 0.88 - u * 0.22; // flared stainless rim lip
      else if (dy > 31) sv -= 0.16;
      frontBowl[sy * S + sx] = sampleRamp(R_SLV, sv, sx, sy, 0.36);
      fbOcc[sy * S + sx] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const spinAng = (t / N) * Math.PI * 2;
    out.set(base);

    // 1. Spinning gleaming silver wire balloon whisk inside open stainless bowl!
    // Central shaft
    for (let y = 76; y <= 92; y++) { out[y * S + 62] = R_SLV[5]; out[y * S + 63] = R_SLV[3]; out[y * S + 64] = R_SLV[1]; }
    // Four orbiting balloon wire hoops
    for (let w = 0; w < 4; w++) {
      const a = spinAng + (w * Math.PI * 2) / 4;
      const spread = Math.sin(a) * 14.5;
      const front = Math.cos(a) > 0;
      const col = front ? WHITE : R_SLV[3];
      for (let s = 0; s <= 32; s++) {
        const k = s / 32;
        const wy = Math.round(77 + k * 21);
        const wx = Math.round(63 + spread * Math.sin(k * Math.PI));
        if (wy < 92) {
          out[wy * S + wx] = col;
          if (front && wx + 1 < S) out[wy * S + wx + 1] = R_SLV[4];
        }
      }
    }

    // 2. Front gleaming stainless mixing bowl occluding bottom half of whisk!
    for (let y = 88; y <= 125; y++) {
      const r = y * S;
      for (let x = 25; x <= 102; x++) {
        const i = r + x;
        if (fbOcc[i]) out[i] = frontBowl[i];
      }
    }
    // Crisp specular edge glint dot on steel bowl rim
    out[89 * S + 36] = WHITE;
    out[89 * S + 37] = WHITE;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return standmixer_hi;
},
function(){
const foodprocessor_hi = (() => {
  // Food Processor 12fps / 24 frames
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

  const R_WHT  = [hex("#6d7590"), hex("#969fb8"), hex("#bdc5d9"), hex("#d8deec"), hex("#eaedf5"), hex("#f5f7fb"), hex("#ffffff")];
  const R_GLAS = [hex("#4d8bb8"), hex("#7bb8df"), hex("#a8d6f0"), hex("#cdeafb"), hex("#e8f6ff"), hex("#ffffff")];
  const R_STL  = [hex("#383f54"), hex("#65708f"), hex("#9aa7c6"), hex("#cbd6ea"), hex("#eef3fb"), hex("#ffffff")];
  const R_DARK = [hex("#161926"), hex("#262b40"), hex("#3e4460")];
  const R_BLUE = [hex("#1e6fd8"), hex("#66ccff"), hex("#d2f2ff")];
  const OUT_D  = hex("#1c1526");
  const OUT_M  = hex("#3a324a");
  const OUT_L  = hex("#6a6484");
  const WHITE  = hex("#ffffff");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const vibX = (t % 2 === 0 ? 1 : -1) * (t % 4 < 2 ? 2 : 0);
    const spin = (t / N) * Math.PI * 8; // 4 fast rotations per loop
    const cx = 79 + vibX;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Clear vertical feed chute rising atop lid (y:18..46)
    for (let y = 18; y <= 46; y++) for (let x = cx - 20; x <= cx - 2; x++) {
      const tx = (x - (cx - 20)) / 18;
      let v = 0.56 - tx * 0.42;
      if (tx > 0.10 && tx < 0.30) v = 0.94;
      if (y <= 20) v = 0.90;
      buf[y * S + x] = sampleRamp(R_GLAS, v, x, y, 0.3);
      occ[y * S + x] = 1;
    }

    // 2. Clear rounded lid flange collar locking atop work bowl (y:43..55)
    for (let y = 43; y <= 55; y++) for (let x = cx - 39; x <= cx + 39; x++) {
      if (y <= 45 && (x < cx - 32 || x > cx + 32)) continue;
      const tx = (x - (cx - 39)) / 78;
      let v = 0.68 - tx * 0.36 - (y > 51 ? 0.24 : 0);
      if (y === 43 || y === 44) v = 0.92;
      if (tx > 0.08 && tx < 0.22) v = 0.94;
      buf[y * S + x] = sampleRamp(R_GLAS, v, x, y, 0.3);
      occ[y * S + x] = 1;
    }

    // 3. Ergonomic clear molded container handle projecting rightward!
    for (let y = 59; y <= 94; y++) for (let x = cx + 36; x <= cx + 52; x++) {
      const hole = y >= 66 && y <= 87 && x <= cx + 45;
      if (hole) continue;
      if ((y === 59 || y === 94) && x >= cx + 49) continue;
      const v = y < 65 ? 0.86 : x > cx + 48 ? 0.28 : 0.54;
      buf[y * S + x] = sampleRamp(R_GLAS, v, x, y, 0.28);
      occ[y * S + x] = 1;
    }

    // 4. Transparent cylindrical glass/polycarbonate work bowl (y:55..101)
    for (let y = 55; y <= 101; y++) {
      const k = (y - 55) / 46;
      const hw = 37.5 - k * 3.0;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const sx = cx + dx;
        let v = 0.44 - u * 0.24;
        // Faint horizontal measurement graduation tick lines on side!
        if (u > 0.32 && u < 0.52 && (y === 65 || y === 75 || y === 85)) v = 0.88;
        // Strong vertical specular glass refraction streaks
        if (u > -0.78 && u < -0.50 && y > 58 && y < 98) v = 0.92;
        else if (u > 0.62 && u < 0.78 && y > 60 && y < 96) v = 0.16;
        // Central white drive spindle hub column
        if (Math.abs(dx) <= 5 && y > 58 && y < 99) {
          buf[y * S + sx] = sampleRamp(R_WHT, 0.82 - (dx + 5) * 0.08, sx, y, 0.25);
        } else {
          buf[y * S + sx] = sampleRamp(R_GLAS, v, sx, y, 0.32);
        }
        occ[y * S + sx] = 1;
      }
    }

    // 5. High-speed spinning silver S-blade & crisp white circular motion blur ring!
    const bladeY = 86;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -30; dx <= 30; dx++) {
      const d = Math.hypot(dx / 29.5, dy / 3.0);
      if (d <= 1.0 && d > 0.26) {
        const sweep = ((dx + t * 5) % 6 + 6) % 6;
        if (sweep < 3 && Math.abs(dy) <= 1) buf[(bladeY + dy) * S + (cx + dx)] = WHITE;
        else if (Math.abs(dy) === 2 && sweep < 2) buf[(bladeY + dy) * S + (cx + dx)] = R_GLAS[4];
      }
    }
    const span = Math.round(Math.cos(spin) * 25);
    for (let s = 0; s <= Math.abs(span); s++) {
      const lx = cx + Math.sign(span) * s;
      const rx = cx - Math.sign(span) * s;
      const curve = Math.round(Math.sin((s / 26) * Math.PI) * 2);
      buf[(bladeY - curve) * S + lx] = s > 14 ? WHITE : R_STL[4];
      buf[(bladeY - curve + 1) * S + lx] = R_STL[2];
      buf[(bladeY + curve) * S + rx] = s > 14 ? WHITE : R_STL[4];
      buf[(bladeY + curve - 1) * S + rx] = R_STL[2];
    }

    // 6. Sturdy wide sculpted white motor base supporting bowl (y:101..141)
    for (const fx of [cx - 38, cx + 22]) for (let y = 136; y <= 142; y++) for (let x = fx; x < fx + 16; x++) {
      if (y === 142 && (x === fx || x === fx + 15)) continue;
      buf[y * S + x] = R_DARK[y < 139 ? 1 : 0];
      occ[y * S + x] = 1;
    }
    for (let y = 101; y <= 137; y++) {
      const k = (y - 101) / 36;
      const hw = 36.5 + k * 9.8;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const sx = cx + dx;
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.68 + cyl * 0.24 - u * 0.22;
        if (y <= 103) v = 0.96;
        else if (u < -0.68 && y < 130) v = 0.98;
        else if (u > 0.48 || y > 131) v -= 0.26;
        buf[y * S + sx] = sampleRamp(R_WHT, v, sx, y, 0.34);
        occ[y * S + sx] = 1;
      }
    }

    // 7. Recessed front dark button panel + glowing blue power indicator!
    for (let y = 113; y <= 127; y++) for (let x = cx - 22; x <= cx + 22; x++) {
      buf[y * S + x] = (y === 113 || x === cx - 22) ? R_DARK[0] : R_DARK[1];
    }
    const pulse = (t % 12) < 6;
    for (let y = 117; y <= 123; y++) {
      for (let x = cx - 18; x < cx - 8; x++) buf[y * S + x] = y === 117 ? R_BLUE[2] : pulse ? R_BLUE[1] : R_BLUE[0];
      for (let x = cx - 5; x < cx + 5; x++) buf[y * S + x] = y === 117 ? WHITE : R_WHT[4];
      for (let x = cx + 8; x < cx + 18; x++) buf[y * S + x] = y === 117 ? R_WHT[4] : R_WHT[2];
    }

    // 8. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 122 ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foodprocessor_hi;
}
]);
