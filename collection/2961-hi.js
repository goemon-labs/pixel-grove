window.pixelBatch("2961-hi",[
function(){
const testkit_hi = (() => {
  // 検査キット　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const caseR  = makeRamp(["#6e7e9e", "#a2b2ce", "#cdd8ea", "#e9eff9", "#ffffff"], 12);
  const wellR  = makeRamp(["#2f3c5c", "#50648e", "#8fa4c7", "#cbd6e6"], 8);
  const blueR  = makeRamp(["#11449e", "#1e7ce6", "#5bc4ff", "#c4f0ff", "#ffffff"], 10);
  const stripR = makeRamp(["#b0bfd8", "#d8e3f2", "#eef3fa"], 6);
  const redR   = makeRamp(["#d93446", "#f25866", "#ff9da4"], 6);
  const outD = hex("#18162c"), outM = hex("#3e4868"), outL = hex("#7a8aa8");

  const cx = 82, cy = 87;
  const ang = -0.36;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let lineLvl = 0;
    if (t === 0 || (t >= 18 && t < 38)) lineLvl = 1.0;
    else if (t >= 12 && t < 18) lineLvl = (t - 12) / 6;
    else if (t >= 38 && t < 44) lineLvl = 1 - (t - 38) / 6;

    let soakLvl = 0;
    if (t >= 10 && t < 34) soakLvl = 1.0;
    else if (t >= 7 && t < 40) soakLvl = 0.45;
    else if (t === 0) soakLvl = 0.7;

    const soakX = -8 + ((t >= 8 && t <= 22) ? (t - 8) * 2.7 : (t > 22 && t < 38 ? 38 : t === 0 ? 32 : 0));

    occ.fill(0);
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - cy;
      const row = sy * size;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const rx = Math.max(0, Math.abs(lx) - 49);
        const ry = Math.max(0, Math.abs(ly) - 10.5);
        const rd = Math.hypot(rx, ry);
        if (rd > 14.5) continue;

        let c = 0;
        // Molded glossy white plastic cassette body
        let v = 0.78 - (ly / 25) * 0.24 - (lx / 64) * 0.08;
        if (rd > 10.6) v = (ly > 2 || lx > 34) ? 0.24 : 0.94;
        else if (ly > 11) v = 0.30;
        else if (ly < -11.5) v = 0.96;

        // Subtle side grip indent ribs on right handle end
        if (lx > 39 && lx < 53 && Math.abs(ly) < 16) {
          const rib = Math.sin(lx * 1.45);
          if (Math.abs(rib) > 0.65) v -= 0.16;
          else if (rib > 0.15) v += 0.08;
        }
        c = sampleR(caseR, v, sx, sy, 0.05);

        // Left round recessed sample drop well (lx=-35, ly=0)
        const dw = Math.hypot(lx + 35, ly);
        if (dw < 13.0) {
          if (dw > 9.4) {
            const angW = Math.atan2(ly, lx + 35);
            c = sampleR(caseR, angW < -0.2 && angW > -2.6 ? 0.26 : 0.95, sx, sy, 0.05);
          } else if (dw > 7.2) {
            c = sampleR(wellR, 0.16 + ((lx + 35 + ly) > 0 ? 0.28 : 0), sx, sy, 0.05);
          } else {
            const bBase = sampleR(stripR, 0.45, sx, sy, 0.05);
            if (soakLvl > 0) {
              const blueV = clamp(0.82 - (dw / 7.2) * 0.38, 0.25, 1.0);
              c = lerpC(bBase, sampleR(blueR, blueV, sx, sy, 0.06), soakLvl);
            } else c = bBase;
          }
        }

        // Center recessed rectangular result pane (lx:-8.5..30, ly:-11..11)
        if (lx >= -9.5 && lx <= 31.0 && Math.abs(ly) <= 11.5) {
          if (lx < -6.8 || lx > 28.3 || Math.abs(ly) > 8.8) {
            const topBevel = ly < -8.8 || lx < -6.8;
            c = sampleR(wellR, topBevel ? 0.16 : 0.88, sx, sy, 0.05);
          } else {
            let baseS = sampleR(stripR, 0.72 - (ly / 18) * 0.14, sx, sy, 0.04);
            if (soakLvl > 0 && lx < soakX) {
              const soft = clamp((soakX - lx) / 8, 0, 1) * soakLvl;
              baseS = lerpC(baseS, blueR[6], soft * 0.45);
            }
            // Crisp emerging ruby-red indicator stripe (no text!)
            if (lx >= 10.0 && lx <= 14.5 && Math.abs(ly) <= 7.2 && lineLvl > 0.02) {
              const stripeC = sampleR(redR, 0.55 - ((lx - 10) / 4.5) * 0.25, sx, sy, 0.04);
              baseS = lerpC(baseS, stripeC, lineLvl);
            }
            c = baseS;
          }
        }

        // Subtle recessed directional arrow notch between well & result pane
        if (lx >= -19.0 && lx <= -12.5 && Math.abs(ly) <= (lx + 19.0) * 0.72 && Math.abs(ly) <= 4.2) {
          c = caseR[4];
        }

        occ[row + sx] = 1;
        col[row + sx] = c;
      }
    }

    // Blue liquid droplet poised over sample well at t=0 and falling frames 1..11
    const wellX = Math.round(cx + (-35) * cosA);
    const wellY = Math.round(cy + (-35) * sinA);
    if (t === 0 || (t >= 1 && t <= 11)) {
      const dropY = t === 0 ? wellY - 33 : Math.round(wellY - 50 + ((t - 1) / 10) ** 2 * 48);
      for (let dy = -9; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const rx = dy < 0 ? 6.2 * (1 + dy * 0.085) : 6.2;
          if (rx <= 0.5 || Math.hypot(dx / rx, dy / 8.0) > 1.0) continue;
          const x = wellX + dx, y = dropY + dy;
          if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) continue;
          let v = 0.60 - (dx / 6.2) * 0.24 - (dy / 8.0) * 0.14;
          if (Math.hypot(dx / 6.2 + 0.35, dy / 8.0 + 0.15) < 0.36) v = 1.0;
          else if (dx > 3.2 || dy > 4.6) v = 0.20;
          occ[y * size + x] = 2;
          col[y * size + x] = sampleR(blueR, v, x, y, 0.07);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n) {
          data[i] = n === 2 ? outM : (y > 96 || x > 120) ? outD : y < 60 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return testkit_hi;
},
function(){
const pulseoximeter_hi = (() => {
  // パルスオキシメーター　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const caseR = makeRamp(["#6e7e9e", "#a2b2ce", "#cdd9ea", "#e9f0f9", "#ffffff"], 12);
  const aquaR = makeRamp(["#114485", "#1c78c9", "#46aef2", "#9bd9ff", "#e8f8ff", "#ffffff"], 12);
  const padR  = makeRamp(["#161b2e", "#262e48", "#3d4868"], 6);
  const pinR  = makeRamp(["#3e4663", "#7985a8", "#becae0", "#ffffff"], 8);
  const scrBg = hex("#101526"), scrGrid = hex("#1d2642");
  const redR  = makeRamp(["#7a1226", "#db263e", "#ff5c6e", "#ffc4c8"], 8);
  const outD = hex("#161529"), outM = hex("#3a4468"), outL = hex("#6c82ab");

  function pulseWave(u) {
    if (u > 0.22 && u < 0.34) return -13.5 * Math.sin(((u - 0.22) / 0.12) * Math.PI);
    if (u >= 0.34 && u < 0.40) return 4.5 * ((u - 0.34) / 0.06);
    if (u >= 0.40 && u < 0.55) return -5.5 * Math.sin(((u - 0.40) / 0.15) * Math.PI);
    if (u > 0.70 && u < 0.84) return -9.0 * Math.sin(((u - 0.70) / 0.14) * Math.PI);
    return 0;
  }

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const openAmt = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const upperTilt = -openAmt * 0.14;
    const lowerTilt = openAmt * 0.08;
    const hingeX = 39, hingeY = 91;

    occ.fill(0);

    // 1. Lower jaw rotating slightly downward
    const cosL = Math.cos(lowerTilt), sinL = Math.sin(lowerTilt);
    for (let y = 76; y <= 146; y++) {
      for (let x = 14; x <= 148; x++) {
        const dx = x - hingeX, dy = y - hingeY;
        const lx = dx * cosL + dy * sinL;
        const ly = -dx * sinL + dy * cosL;
        if (lx < -17 || lx > 105 || ly < 0 || ly > 37) continue;
        if (lx > 86 && ly > 22 && Math.hypot(lx - 86, ly - 22) > 15.5) continue;
        if (lx < -3 && ly > 21 && Math.hypot(lx + 3, ly - 21) > 15.5) continue;
        let c;
        if (ly < 8.5 && lx > 20 && lx < 98) {
          c = sampleR(padR, 0.55 - (ly / 8.5) * 0.35 + ((Math.round(lx) % 6) === 0 ? -0.15 : 0), x, y, 0.05);
        } else if (ly >= 14.5 && ly <= 25.0 && lx >= 22 && lx <= 96) {
          c = sampleR(aquaR, 0.62 - ((ly - 14.5) / 10.5) * 0.42, x, y, 0.06);
        } else {
          let v = 0.72 - (ly / 37) * 0.44 - ((lx - 40) / 80) * 0.10;
          if (ly > 30) v = 0.22;
          if (lx < 8 || lx > 97) c = sampleR(aquaR, 0.48 - (ly / 37) * 0.26, x, y, 0.05);
          else c = sampleR(caseR, v, x, y, 0.05);
        }
        occ[y * size + x] = 1;
        col[y * size + x] = c;
      }
    }

    // Internal steel spring coil shadow near hinge throat
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.hypot(dx, dy) <= 7.5) {
          const x = hingeX + dx, y = hingeY + dy - 1;
          occ[y * size + x] = 1;
          col[y * size + x] = sampleR(padR, dy < 0 ? 0.6 : 0.15, x, y, 0.04);
        }
      }
    }

    // 2. Upper jaw + OLED dark display rotating slightly upward
    const cosU = Math.cos(upperTilt), sinU = Math.sin(upperTilt);
    const sx0 = 22, sx1 = 84, sy0 = -38, sy1 = -11;
    const span = sx1 - sx0 + 1;
    const headIdx = (Math.floor((t / N) * span) + 28) % span;

    for (let y = 20; y <= 106; y++) {
      for (let x = 14; x <= 149; x++) {
        const dx = x - hingeX, dy = y - hingeY;
        const lx = dx * cosU + dy * sinU;
        const ly = -dx * sinU + dy * cosU;
        if (lx < -19 || lx > 107 || ly < -54 || ly > 3) continue;
        if (lx < -5 && ly < -35 && Math.hypot(lx + 5, ly + 35) > 15.5) continue;
        if (lx > 83 && ly < -29 && Math.hypot(lx - 83, ly + 29) > 23.5) continue;
        if (lx > 95 && ly > -12 && Math.hypot(lx - 95, ly + 12) > 12.0) continue;

        let c;
        if (ly > -2.5 && lx > 26 && lx < 94) {
          c = sampleR(padR, 0.25 + ((Math.round(lx) % 6) === 0 ? 0.15 : 0), x, y, 0.04);
        } else if (lx >= sx0 - 2 && lx <= sx1 + 2 && ly >= sy0 - 2 && ly <= sy1 + 2) {
          if (lx < sx0 || lx > sx1 || ly < sy0 || ly > sy1) {
            c = sampleR(padR, 0.18, x, y, 0.04);
          } else {
            c = scrBg;
            if (((Math.round(lx - sx0) % 12 === 0) && (Math.round(ly) & 1) === 0) ||
                ((Math.round(ly - sy0) % 9 === 0) && (Math.round(lx) & 1) === 0)) {
              c = scrGrid;
            }
            const i = clamp(Math.round(lx - sx0), 0, span - 1);
            const wy = -21 + pulseWave(i / span);
            const dw = Math.abs(ly - wy);
            if (dw < 2.2) {
              const dist = (headIdx - i + span) % span;
              if (dist <= 4) c = dw < 1.1 ? redR[7] : redR[6];
              else if (dist <= 24) c = dw < 1.0 ? redR[5] : lerpC(c, redR[4], 0.7);
              else if (dist <= 48) c = lerpC(c, redR[2], 0.85);
            }
          }
        } else if (ly <= -23) {
          let v = 0.76 - ((ly + 54) / 31) * 0.34 - (lx > 85 ? 0.22 : 0);
          if (ly < -46 && lx > 2 && lx < 58) v = 0.96;
          c = sampleR(aquaR, v, x, y, 0.06);
        } else {
          let v = 0.78 - ((ly + 23) / 26) * 0.44;
          if (ly > -6) v = 0.28;
          c = sampleR(caseR, v, x, y, 0.05);
        }

        // White recessed circular power button on upper-right shoulder
        const bd = Math.hypot(lx - 93, ly + 25);
        if (bd < 5.6) {
          c = sampleR(bd > 4.2 ? aquaR : caseR, bd < 3.0 ? 0.90 - (lx - 93) * 0.05 : 0.22, x, y, 0.05);
        }

        occ[y * size + x] = 1;
        col[y * size + x] = c;
      }
    }

    // Metallic brushed pivot hinge rivet
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.0) continue;
        const x = hingeX + dx, y = hingeY + dy;
        const v = d > 4.5 ? 0.16 : 0.74 - (dx + dy) * 0.10;
        occ[y * size + x] = 1;
        col[y * size + x] = sampleR(pinR, v, x, y, 0.05);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 110 || x > 130 ? outD : y < 56 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pulseoximeter_hi;
},
function(){
const defibrillator_hi = (() => {
  // AED装置　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const orangeR = makeRamp(["#6b2408", "#a8440e", "#df7016", "#fa9d28", "#ffcb66", "#ffe8ad"], 12);
  const padR    = makeRamp(["#7d8cab", "#b0bdd6", "#dbe4f2", "#f6f9fe", "#ffffff"], 10);
  const greenR  = makeRamp(["#0a3d22", "#147d44", "#24bf63", "#74f29e", "#e6fff0"], 10);
  const cableR  = makeRamp(["#1a1d2e", "#363c57", "#636c8c"], 6);
  const boltHot = hex("#fff6a8"), boltDim = hex("#e3ecf5");
  const outD = hex("#1d121a"), outM = hex("#593224"), outL = hex("#995833");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = 1;
    col[y * size + x] = c;
  }
  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        if (Math.hypot(x - cx, y - cy) > r) continue;
        fn(x, y);
      }
    }
  }
  function cable(pts) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const mx = x0 + (x1 - x0) * u, my = y0 + (y1 - y0) * u;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 3.1) continue;
            setP(Math.round(mx + dx), Math.round(my + dy), sampleR(cableR, 0.72 - (dx + dy) * 0.16, Math.round(mx + dx), Math.round(my + dy), 0.05));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = Math.cos(ph) > -0.05; // bright showcase at frame 0
    const sway1 = Math.sin(ph) * 4.5;
    const sway2 = Math.sin(ph + 0.75) * 4.5;

    occ.fill(0);

    // Swaying dark insulated cables connecting AED side ports to 2 white electrode pads
    cable([[98, 78], [112, 74 + sway1], [120, 62 + sway1 * 0.8], [123, 50 + sway1 * 0.5]]);
    cable([[98, 108], [113, 117 + sway2], [127, 121 + sway2 * 0.8], [134, 113 + sway2 * 0.5]]);

    // Two rounded white adhesive electrode pads
    const drawPad = (px, py) => {
      roundBox(px, py, px + 34, py + 31, 6, (x, y) => {
        const yn = (y - py) / 31, xn = (x - px) / 34;
        let v = 0.84 - yn * 0.24 - xn * 0.16;
        if (x <= px + 2 || y <= py + 2) v = 0.98;
        if (x >= px + 31 || y >= py + 28) v = 0.30;
        setP(x, y, sampleR(padR, v, x, y, 0.05));
      });
      // Conductive silver gel pad inset square & snap connector dot
      roundBox(px + 7, py + 7, px + 26, py + 23, 3, (x, y) => {
        setP(x, y, sampleR(padR, y === py + 7 || x === px + 7 ? 0.42 : 0.78 - (y - py) * 0.01, x, y, 0.04));
      });
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.1) setP(px + 17 + dx, py + 15 + dy, sampleR(cableR, 0.80 - (dx + dy) * 0.14, px + 17 + dx, py + 15 + dy, 0.04));
        }
      }
    };
    drawPad(110, Math.round(28 + sway1 * 0.45));
    drawPad(115, Math.round(89 + sway2 * 0.45));

    // Sturdy molded safety-orange carrying handle arching above unit
    roundBox(34, 21, 86, 46, 8, (x, y) => {
      if (x >= 44 && x <= 76 && y >= 31) return;
      let v = 0.76 - ((y - 21) / 25) * 0.32 - ((x - 60) / 26) * 0.12;
      if (y <= 25) v = 0.94;
      if (y >= 29 && y <= 32 && x >= 44 && x <= 76) v = 0.18;
      setP(x, y, sampleR(orangeR, v, x, y, 0.05));
    });

    // Main safety-orange AED unit housing
    roundBox(17, 43, 102, 134, 12, (x, y) => {
      const xn = (x - 59.5) / 42.5, yn = (y - 43) / 91;
      let v = 0.68 - yn * 0.24 - xn * 0.16;
      if (x <= 23 || y <= 49) v += 0.18;
      if (x >= 96 || y >= 127) v = 0.20;
      if (y === 61 || y === 62) v -= 0.20;
      if (y === 63) v += 0.12;
      setP(x, y, sampleR(orangeR, v, x, y, 0.05));
    });

    // Recessed glossy white front panel framing green heart-bolt symbol
    roundBox(28, 69, 91, 114, 7, (x, y) => {
      const isTop = y <= 71 || x <= 30;
      const v = isTop ? 0.40 : (y >= 111 || x >= 88) ? 0.74 : 0.92 - ((y - 69) / 45) * 0.14;
      setP(x, y, sampleR(padR, v, x, y, 0.04));
    });

    // Luminous pulsing emerald heart with crisp yellow-white lightning bolt
    const hcx = 59.5, hcy = 91.5, sc = 16.5;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const px = dx / sc, py = -dy / sc;
        const eq = (px * px + py * py - 0.65);
        const val = eq * eq * eq - px * px * py * py * py;
        if (val > 0) continue;
        let v = val > -0.09 ? 0.24 : ((glow ? 0.66 : 0.42) - (dx / sc) * 0.16 - (dy / sc) * 0.14);
        if (glow && val < -0.09 && dx < -4 && dy < -3) v = 0.82;
        setP(Math.round(hcx + dx), Math.round(hcy + dy), sampleR(greenR, v, Math.round(hcx + dx), Math.round(hcy + dy), 0.05));
      }
    }
    // Crisp dark-edged white/gold lightning bolt cutting cleanly through heart center
    const boltPts = [
      [62, 79, 55, 92], [55, 92, 62, 91], [62, 91, 56, 104]
    ];
    for (const [x0, y0, x1, y1] of boltPts) {
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const bx = x0 + (x1 - x0) * (i / steps), by = y0 + (y1 - y0) * (i / steps);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 2.9 && d > 1.8) setP(Math.round(bx + dx), Math.round(by + dy), greenR[1]);
          }
        }
      }
    }
    for (const [x0, y0, x1, y1] of boltPts) {
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const bx = x0 + (x1 - x0) * (i / steps), by = y0 + (y1 - y0) * (i / steps);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 1.85) setP(Math.round(bx + dx), Math.round(by + dy), glow ? boltHot : boltDim);
          }
        }
      }
    }

    // Small glowing green status indicator LED top-right shoulder
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        setP(82 + dx, 53 + dy, sampleR(greenR, glow ? 0.95 - d * 0.12 : 0.30, 82 + dx, 53 + dy, 0.04));
      }
    }
    // Dark recessed shock button bar (symbol-only, zero text)
    roundBox(39, 120, 80, 127, 3, (x, y) => {
      if (y === 120 || y === 127 || x === 39 || x === 80) setP(x, y, cableR[0]);
      else setP(x, y, sampleR(orangeR, glow ? 0.84 - (y - 120) * 0.08 : 0.42, x, y, 0.04));
    });

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 || x > 138 ? outD : y < 38 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return defibrillator_hi;
},
function(){
const medicalchart_hi = (() => {
  // カルテバインダー　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const boardR  = makeRamp(["#114485", "#1c78c9", "#46aef2", "#96d7ff", "#dcf3ff"], 12);
  const paperR  = makeRamp(["#8fa0c2", "#bcc9e0", "#dfe7f4", "#f5f8fd", "#ffffff"], 10);
  const redR    = makeRamp(["#801224", "#c92034", "#eb3a4c", "#ff7c82"], 8);
  const silverR = makeRamp(["#3c4666", "#7080a8", "#aab8d6", "#dfe8f7", "#ffffff"], 10);
  const ruleCol = hex("#99aecf"), outD = hex("#18162c"), outM = hex("#32426b"), outL = hex("#6184b8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = 1;
    col[y * size + x] = c;
  }
  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        if (Math.hypot(x - cx, y - cy) > r) continue;
        fn(x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = Math.round(13 + 7.5 * Math.cos(ph)); // gentle paper corner lift!
    const shineX = 48 + ((t * 3.0) % 72);

    occ.fill(0);

    // Light blue glossy rounded clipboard backing
    roundBox(31, 28, 133, 146, 8, (x, y) => {
      const yn = (y - 28) / 118, xn = (x - 82) / 51;
      let v = 0.66 - yn * 0.24 - xn * 0.16;
      if (y <= 32 || x <= 35) v = 0.90;
      if (y >= 140 || x >= 127) v = 0.22;
      setP(x, y, sampleR(boardR, v, x, y, 0.05));
    });

    // Subtle cast shadow under white chart sheet on blue board
    for (let y = 44; y <= 139; y++) {
      for (let x = 44; x <= 125; x++) {
        col[y * size + x] = lerpC(col[y * size + x], boardR[1], 0.55);
      }
    }

    // Crisp white clinical chart paper sheet (bottom-right corner curls gently upward)
    const pX0 = 42, pY0 = 39, pX1 = 121, pY1 = 135;
    for (let y = pY0; y <= pY1; y++) {
      for (let x = pX0; x <= pX1; x++) {
        const fromC = (pX1 - x) + (pY1 - y);
        if (fromC < curl) continue;
        let v = 0.92 - ((y - pY0) / 96) * 0.12 - ((x - pX0) / 79) * 0.06;
        if (x === pX1 || y === pY1) v = 0.34;
        else if (fromC <= curl + 5) v -= 0.28; // crisp ambient shadow under curl crease
        else if (x >= pX1 - 3 || y >= pY1 - 3) v = 0.66;
        setP(x, y, sampleR(paperR, v, x, y, 0.04));

        // Blank faint horizontal chart lines (NO text!)
        if ((y === 80 || y === 92 || y === 104 || y === 116) && x >= 54 && x <= 109 && fromC > curl + 7) {
          setP(x, y, ruleCol);
          setP(x, y + 1, lerpC(col[y * size + x], ruleCol, 0.45));
        }
      }
    }
    // Curled-up backside corner triangle
    for (let dy = 0; dy <= curl; dy++) {
      for (let dx = 0; dx <= curl; dx++) {
        if (dx + dy > curl) continue;
        const fx = pX1 - curl + dx, fy = pY1 - curl + dy;
        const dLine = dx + dy;
        let v = 0.68 + (dLine / Math.max(1, curl)) * 0.26;
        if (dLine === curl) v = 0.30;
        else if (dx <= 2 && dy <= 2) v = 0.98;
        setP(fx, fy, sampleR(paperR, v, fx, fy, 0.04));
      }
    }

    // Crisp embossed red cross emblem + blank decorative header bars (NO text!)
    const drawCross = (x, y) => {
      const topE = y === 50 || (x < 71 && y === 57) || (x > 79 && y === 57) || x === 64 || (y < 57 && x === 71);
      const botE = y === 72 || (x < 71 && y === 65) || (x > 79 && y === 65) || x === 86 || (y > 65 && x === 79);
      let v = topE ? 0.88 : botE ? 0.24 : 0.60;
      setP(x, y, sampleR(redR, v, x, y, 0.05));
    };
    for (let y = 50; y <= 72; y++) for (let x = 71; x <= 79; x++) drawCross(x, y);
    for (let y = 57; y <= 65; y++) for (let x = 64; x <= 86; x++) drawCross(x, y);
    roundBox(92, 55, 110, 58, 1, (x, y) => setP(x, y, ruleCol));
    roundBox(92, 63, 105, 66, 1, (x, y) => setP(x, y, paperR[3]));

    // Silver spring-loaded metal clip at top with sweeping gleam
    roundBox(68, 14, 96, 29, 5, (x, y) => {
      if (x >= 74 && x <= 90 && y >= 20) return;
      let v = 0.72 - ((y - 14) / 15) * 0.34 - ((x - 82) / 14) * 0.14;
      if (y <= 17) v = 0.96;
      setP(x, y, sampleR(silverR, v, x, y, 0.05));
    });
    roundBox(54, 25, 110, 42, 4, (x, y) => {
      let v = 0.72 - ((y - 25) / 17) * 0.42;
      if (y <= 28) v = 0.96;
      if (y >= 40) v = 0.22;
      const sd = (x + y * 0.45) - shineX;
      if (Math.abs(sd) < 3.5) v = 1.0;
      else if (Math.abs(sd) < 7.5) v = Math.max(v, 0.86);
      setP(x, y, sampleR(silverR, v, x, y, 0.05));
    });
    // Two chrome clip rivets
    for (const rx of [62, 102]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.3) setP(rx + dx, 34 + dy, sampleR(silverR, 0.65 - (dx + dy) * 0.18, rx + dx, 34 + dy, 0.04));
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 130 || x > 128 ? outD : y < 34 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicalchart_hi;
},
function(){
const otoscope_hi = (() => {
  // 耳鏡　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = makeRamp(["#303a56", "#5d6e96", "#95a7c9", "#ccd8ec", "#f2f7ff", "#ffffff"], 12);
  const blackR  = makeRamp(["#171a2b", "#2a3048", "#485170", "#737fa3"], 8);
  const lensR   = makeRamp(["#2f629e", "#6bb6e8", "#c8ecff", "#ffffff"], 8);
  const lightR  = makeRamp(["#d9a82e", "#ffda66", "#fff1ab", "#fffbe0", "#ffffff"], 10);
  const greenR  = makeRamp(["#136b3e", "#28bf6b", "#8cf5b0"], 6);
  const outD = hex("#161529"), outM = hex("#3a4468"), outL = hex("#7a8aa8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    occ[i] = k;
    col[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const beamAmt = 0.5 + 0.5 * Math.cos(ph); // bright showcase at frame 0
    const beamLen = Math.round(beamAmt * 42);

    occ.fill(0);

    // Luminous pale-yellow examination light cone projecting right from funnel tip (opaque + Bayer dither!)
    if (beamLen > 4) {
      const tipX = 104, tipY = 50;
      for (let dx = 1; dx <= beamLen; dx++) {
        const x = tipX + dx;
        const half = 4.5 + dx * 0.44;
        for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
          const y = tipY + dy;
          const fade = 1 - dx / beamLen;
          const nd = Math.abs(dy) / half;
          // Ordered Bayer fadeout gives soft airy cone with alpha strictly 0 or 255
          const strength = fade * (1 - nd * 0.55);
          if (strength < (bayer[y & 3][x & 3] + 0.5) / 16 * 0.72) continue;
          const v = clamp(0.95 - nd * 0.62 - (dx / beamLen) * 0.25, 0.05, 1.0);
          setP(x, y, sampleR(lightR, v, x, y, 0.12), 2);
        }
      }
    }

    // Brushed-silver knurled cylindrical grip handle (slightly leaned right)
    for (let y = 62; y <= 145; y++) {
      const lean = (145 - y) * 0.085;
      const cx = 53 + lean;
      const hw = y >= 136 ? 9.5 : 11.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const un = (x - cx) / hw;
        let v = 0.62 - un * 0.30;
        if (un > -0.68 && un < -0.34) v = 0.96;
        if (un > 0.70) v = 0.20;
        // Diamond knurled grip texture along mid barrel
        if (y >= 90 && y <= 130 && Math.abs(un) < 0.78) {
          v += (((x + y) % 5 === 0) || ((x - y) % 5 === 0)) ? -0.14 : 0.05;
        }
        if (y === 136 || y === 144) v = 0.18;
        setP(x, y, sampleR(silverR, v, x, y, 0.05));
      }
    }
    // Rounded bottom silver end cap
    for (let y = 145; y <= 149; y++) {
      const hw = 9.5 - (y - 145) * 1.4;
      for (let x = Math.floor(53 - hw); x <= Math.ceil(53 + hw); x++) {
        setP(x, y, sampleR(silverR, 0.44 - ((x - 53) / hw) * 0.26, x, y, 0.05));
      }
    }

    // Power collar & active green LED switch below head
    for (let y = 68; y <= 80; y++) {
      for (let x = 47; x <= 74; x++) {
        if (x > 68) {
          setP(x, y, beamAmt > 0.35 ? sampleR(greenR, 0.85 - (y - 68) * 0.05, x, y, 0.04) : sampleR(blackR, 0.42, x, y, 0.04));
        } else {
          setP(x, y, sampleR(silverR, 0.68 - ((x - 60) / 14) * 0.34 - (y === 80 ? 0.28 : 0), x, y, 0.05));
        }
      }
    }

    // Machined silver otoscope neck & head chassis
    for (let y = 40; y <= 67; y++) {
      for (let x = 45; x <= 73; x++) {
        const dx = Math.min(x - 45, 73 - x), dy = Math.min(y - 40, 67 - y);
        if (dx + dy < 4) continue;
        let v = 0.68 - ((y - 40) / 27) * 0.32 - ((x - 59) / 14) * 0.16;
        if (y <= 44 || x <= 49) v = 0.92;
        if (x >= 70 || y >= 64) v = 0.22;
        setP(x, y, sampleR(silverR, v, x, y, 0.05));
      }
    }
    // Rear magnifying eyepiece glass mounted on left of head
    for (let y = 38; y <= 62; y++) {
      const yn = (y - 50) / 12;
      const hw = 4.5 * Math.sqrt(Math.max(0, 1 - yn * yn));
      for (let x = Math.floor(39 - hw); x <= 44; x++) {
        const v = (x < 41 && y < 48) ? 0.96 : 0.48 - yn * 0.20;
        setP(x, y, sampleR(lensR, v, x, y, 0.05));
      }
    }

    // Matte black conical speculum funnel pointing right (x=72..104)
    for (let x = 72; x <= 104; x++) {
      const u = (x - 72) / 32;
      const half = 15.2 - u * 10.6;
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        const y = 50 + dy;
        const dn = dy / half;
        if (x <= 78) {
          // Silver locking collar base
          setP(x, y, sampleR(silverR, 0.72 - dn * 0.42 - (x === 78 ? 0.18 : 0), x, y, 0.05));
        } else {
          let v = 0.56 - dn * 0.38;
          if (dn < -0.55 && dn > -0.82) v = 0.90;
          if (dn > 0.72) v = 0.14;
          setP(x, y, sampleR(blackR, v, x, y, 0.05));
        }
      }
    }
    // Glowing bulb aperture inside funnel tip
    for (let dy = -3; dy <= 3; dy++) {
      setP(104, 50 + dy, beamAmt > 0.28 ? lightR[Math.abs(dy) < 2 ? 9 : 6] : blackR[1]);
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n) {
          if (n === 2) continue; // airy light cone stays crisp & borderless!
          data[i] = y > 120 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return otoscope_hi;
},
function(){
const reflexhammer_hi = (() => {
  // 打腱器　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = makeRamp(["#303a56", "#5e6e94", "#96a8ca", "#cdd9ed", "#f2f7ff", "#ffffff"], 12);
  const redR    = makeRamp(["#590d1b", "#99172a", "#d6293d", "#f5505e", "#ff9e9e", "#ffdede"], 12);
  const outD = hex("#1b1324"), outM = hex("#4c354c"), outL = hex("#88687a");

  function swingAngle(t) {
    const u = t / N;
    if (u < 0.22) return -0.07 * Math.sin((u / 0.22) * Math.PI);
    if (u < 0.40) return 0.28 * Math.pow((u - 0.22) / 0.18, 1.4);
    if (u < 0.65) {
      const k = (u - 0.40) / 0.25;
      return 0.28 * Math.cos(k * Math.PI) * (1 - k * 0.45);
    }
    const k = (u - 0.65) / 0.35;
    return -0.10 * Math.sin(k * Math.PI) * (1 - k);
  }

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pivX = 50, pivY = 134;
    const ang = 0.28 + swingAngle(t);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    occ.fill(0);
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - pivY;
      const row = sy * size;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = dx * sinA - dy * cosA;
        if (lx < -24 || lx > 56 || ly < -12 || ly > 125) continue;

        let c = 0;

        // Tapered brushed-silver cylindrical handle rising up-right
        if (ly >= -4 && ly <= 98) {
          const hw = ly < 22 ? 6.6 : 5.4 - (ly / 100) * 0.9;
          if (Math.abs(lx) <= hw) {
            const un = lx / hw;
            let v = 0.62 - un * 0.30;
            if (un > -0.72 && un < -0.32) v = 0.96;
            if (un > 0.70) v = 0.18;
            c = sampleR(silverR, v, sx, sy, 0.05);
          }
        }
        // Bottom spherical finial knob
        const bd = Math.hypot(lx, ly);
        if (bd <= 8.0) {
          const v = 0.70 - (lx / 8) * 0.36 + (ly / 8) * 0.24;
          c = sampleR(silverR, v, sx, sy, 0.05);
        }

        // Clamping chrome fork collar holding rubber percussion head
        if (ly >= 80 && ly <= 98) {
          const wB = 5.2 + ((ly - 80) / 18) * 7.6;
          if (Math.abs(lx) <= wB && ly <= 93.5) {
            const un = lx / wB;
            let v = 0.66 - un * 0.30;
            if (un < -0.25 && un > -0.75) v = 0.95;
            if (ly < 82) v = 0.24;
            c = sampleR(silverR, v, sx, sy, 0.05);
          }
        }

        // Sculpted crimson Taylor triangular rubber head pointing right
        if (lx >= -19 && lx <= 50) {
          const u = (lx + 19) / 69;
          const halfH = 21.5 * (1 - u * 0.86);
          const distY = Math.abs(ly - 97.5);
          const backR = Math.max(0, -14.0 - lx);
          const tipR = Math.max(0, lx - 43.0);
          if (distY <= halfH &&
              Math.hypot(backR, Math.max(0, distY - (halfH - 5.2))) <= 5.2 &&
              Math.hypot(tipR, Math.max(0, distY - 2.8)) <= 5.8) {
            let v = 0.58 + ((ly - 97.5) / Math.max(4, halfH)) * 0.28 - u * 0.14;
            // Glossy soft rubber highlight ridge along top edge
            if (ly - 97.5 > halfH * 0.44 && lx > -10 && lx < 28) v = 0.86;
            if (lx > -4 && lx < 8 && ly - 97.5 > halfH * 0.58) v = 0.98;
            if (ly - 97.5 < -halfH * 0.56 || lx > 40) v = 0.22;
            c = sampleR(redR, v, sx, sy, 0.05);
          }
        }

        // Recessed chrome mounting screw bolt on red rubber head
        const sd = Math.hypot(lx, ly - 97.5);
        if (sd <= 5.6) {
          c = sampleR(silverR, sd > 4.2 ? 0.18 : 0.72 - (lx - (ly - 97.5)) * 0.09, sx, sy, 0.04);
        }

        if (c) { occ[row + sx] = 1; col[row + sx] = c; }
      }
    }

    // Crisp motion speed arcs near right striking point at peak downward tap
    if (t >= 15 && t <= 23) {
      for (let i = 0; i < 6; i++) {
        const a = -0.5 + i * 0.22;
        const ax = Math.round(115 + Math.cos(a) * 26);
        const ay = Math.round(62 + Math.sin(a) * 26);
        if (ax > 4 && ax < size - 4 && ay > 4 && ay < size - 4) {
          for (let k = -1; k <= 1; k++) {
            const i1 = (ay + k) * size + ax;
            if (!occ[i1]) { occ[i1] = 2; col[i1] = silverR[k === 0 ? 11 : 9]; }
          }
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n && n !== 2) {
          data[i] = y > 106 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return reflexhammer_hi;
},
function(){
const surgicalgloves_hi = (() => {
  // 医療用ゴム手袋　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const gloveR = makeRamp(["#22528f", "#3d82cc", "#6cb8f0", "#a6dcff", "#d9f2ff", "#ffffff"], 12);
  const outD = hex("#181f3d"), outM = hex("#2f588a"), outL = hex("#5a97cc");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function capsule(x0, y0, x1, y1, r, shadeBias) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const proj = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const px = x0 + vx * proj, py = y0 + vy * proj;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) ** 2));
        const v = clamp(0.46 + nz * 0.42 - (dx / r) * 0.24 - (dy / r) * 0.16 - shadeBias, 0.08, 0.96);
        occ[y * size + x] = 1;
        col[y * size + x] = sampleR(gloveR, v, x, y, 0.06);
      }
    }
  }

  function drawGlove(cx, cy, s, curl, shinePos) {
    // Flared wrist cuff with rolled lip bead & gentle gather creases
    for (let y = cy + 18; y <= cy + 46; y++) {
      const u = (y - (cy + 18)) / 28;
      const hw = 20.5 + u * 3.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const un = (x - cx) / hw;
        let v = 0.64 - un * 0.26 + Math.sin(un * 10.5) * 0.07;
        if (y >= cy + 41) v = (y === cy + 43 || y === cy + 44) ? 0.88 - un * 0.16 : 0.20;
        else if (y === cy + 34 || y === cy + 35) v -= 0.18;
        occ[y * size + x] = 1;
        col[y * size + x] = sampleR(gloveR, v, x, y, 0.06);
      }
    }

    // Softly sculpted palm volume
    capsule(cx - 4.5 * s, cy - 7, cx + 2 * s, cy + 16, 20.2, 0.02);
    capsule(cx + 7 * s, cy - 5, cx + 7 * s, cy + 14, 14.5, 0.06);

    // Four slender nitrile fingers curling softly inward
    const fingers = [
      { bx: -16.5, by: -14, tx: -23.0, ty: -52, r: 6.4, mul: 1.0 },
      { bx: -5.5,  by: -16, tx: -7.5,  ty: -64, r: 7.0, mul: 1.2 },
      { bx: 6.0,   by: -16, tx: 7.0,   ty: -66, r: 7.2, mul: 1.3 },
      { bx: 17.0,  by: -12, tx: 20.5,  ty: -55, r: 6.8, mul: 1.0 },
    ];
    for (const f of fingers) {
      const cdy = curl * 12.0 * f.mul;
      const cdx = -s * curl * 3.4;
      const x0 = cx + f.bx * s, y0 = cy + f.by;
      const x1 = cx + f.tx * s + cdx, y1 = cy + f.ty + cdy;
      const mx = (x0 + x1) * 0.5 + cdx * 0.4, my = (y0 + y1) * 0.5 - curl * 2.0;
      capsule(x0, y0, mx, my, f.r, 0.04);
      capsule(mx, my, x1, y1, f.r * 0.90, 0.06);
    }

    // Thumb angled inward toward center
    const thC = curl * 8.5;
    capsule(cx + 18 * s, cy + 11, cx + 33 * s - s * thC * 0.5, cy - 12 + thC, 7.2, 0.03);

    // Sweeping soft specular sheen gliding across latex surface
    for (let y = cy - 42; y <= cy + 40; y++) {
      const row = y * size;
      for (let x = cx - 34; x <= cx + 34; x++) {
        if (!occ[row + x]) continue;
        const d = (x + y * 0.65) - shinePos;
        if (Math.abs(d) < 4.5) col[row + x] = lerpC(col[row + x], gloveR[11], 0.65);
        else if (Math.abs(d) < 10.0) col[row + x] = lerpC(col[row + x], gloveR[9], 0.35);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph);
    const shinePos = 24 + ((t * 4.4) % 196);

    occ.fill(0);
    drawGlove(50, 89, -1, curl, shinePos);
    drawGlove(114, 92, 1, curl * 0.95, shinePos - 24);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 120 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surgicalgloves_hi;
},
function(){
const antiseptic_hi = (() => {
  // 消毒液ボトル　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const bodyR = makeRamp(["#6e7e9e", "#a2b2ce", "#ced9ea", "#eaf0f9", "#ffffff"], 12);
  const bandR = makeRamp(["#114d9e", "#1e88e6", "#58c2ff", "#bde8ff", "#ffffff"], 10);
  const redR  = makeRamp(["#801224", "#cf2236", "#f24454", "#ff9094"], 8);
  const dropR = makeRamp(["#3e72b0", "#76b8f2", "#c8ecff", "#ffffff"], 8);
  const outD = hex("#18162c"), outM = hex("#3b4a70"), outL = hex("#7a8aa8");

  const cx = 71;
  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = k;
    col[y * size + x] = c;
  }
  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx0 = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy0 = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        if (Math.hypot(x - cx0, y - cy0) > r) continue;
        fn(x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const press = Math.round(pulse(t, 4, 12, 20, 30) * 11);
    const headY = 19 + press;

    occ.fill(0);

    // Pump vertical stem descending into ribbed collar
    for (let y = headY + 7; y <= 58; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const un = (x - cx) / 5;
        setP(x, y, sampleR(bodyR, 0.72 - un * 0.34 - (y > 46 ? 0.14 : 0), x, y, 0.04));
      }
    }

    // Pump dispenser head & curved right-pointing spout nozzle
    roundBox(cx - 14, headY, cx + 31, headY + 11, 4, (x, y) => {
      if (y < headY + 3 && x > cx + 19) return;
      let v = 0.80 - ((y - headY) / 11) * 0.44 - ((x - cx) / 31) * 0.14;
      if (y <= headY + 2) v = 0.96;
      setP(x, y, sampleR(bodyR, v, x, y, 0.04));
    });
    roundBox(cx + 27, headY + 6, cx + 36, headY + 15, 2, (x, y) => {
      setP(x, y, sampleR(bodyR, 0.74 - ((x - (cx + 27)) / 9) * 0.42 - ((y - headY) * 0.02), x, y, 0.04));
    });

    // Threaded neck collar fixed on top of bottle
    roundBox(cx - 14, 50, cx + 14, 63, 2, (x, y) => {
      const un = (x - cx) / 14;
      let v = 0.72 - un * 0.32;
      if (y === 55 || y === 59 || y === 63) v -= 0.24;
      setP(x, y, sampleR(bodyR, v, x, y, 0.05));
    });

    // Main rounded glossy white sanitizer bottle (y=63..146)
    for (let y = 63; y <= 146; y++) {
      let hw = 33.0;
      if (y < 76) hw = 18 + 15 * Math.sin(((y - 63) / 13) * Math.PI / 2);
      else if (y > 136) hw = 25 + 8 * Math.sin(((146 - y) / 10) * Math.PI / 2);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const un = (x - cx) / hw;
        let v = 0.78 - un * 0.26 - (y > 134 ? (y - 134) * 0.032 : 0);
        if (un > -0.78 && un < -0.54 && y > 71 && y < 137) v = 0.98;
        if (un > 0.74) v = 0.24;
        setP(x, y, sampleR(bodyR, v, x, y, 0.05));
      }
    }

    // Sky-blue horizontal label band wrapping cylinder
    for (let y = 86; y <= 125; y++) {
      for (let x = cx - 33; x <= cx + 33; x++) {
        const un = (x - cx) / 33;
        let v = 0.62 - un * 0.28;
        if (y <= 88 || y >= 123) v = 0.24;
        else if (un > -0.74 && un < -0.54) v = 0.96;
        setP(x, y, sampleR(bandR, v, x, y, 0.05));
      }
    }
    // Crisp white center badge & red medical cross
    roundBox(cx - 15, 92, cx + 15, 119, 3, (x, y) => {
      setP(x, y, sampleR(bodyR, y >= 117 || x >= cx + 13 ? 0.45 : 0.94 - (y - 92) * 0.004, x, y, 0.04));
    });
    const drawCross = (x, y) => {
      const topE = y === 97 || x === cx - 8 || (y < 102 && x === cx - 3);
      const botE = y === 114 || x === cx + 8 || (y > 109 && x === cx + 3);
      setP(x, y, sampleR(redR, topE ? 0.86 : botE ? 0.22 : 0.56, x, y, 0.04));
    };
    for (let y = 97; y <= 114; y++) for (let x = cx - 3; x <= cx + 3; x++) drawCross(x, y);
    for (let y = 102; y <= 109; y++) for (let x = cx - 8; x <= cx + 8; x++) drawCross(x, y);

    // Clear-looking sanitizer droplet exiting nozzle tip right side
    const dropX = cx + 33;
    const drawDrop = (cyD, rx, ry) => {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const tP = dy < 0 ? 1 + dy * 0.095 : 1;
          if (tP <= 0.1 || Math.hypot(dx / (rx * tP), dy / ry) > 1.0) continue;
          let v = 0.62 - (dx / rx) * 0.26 - (dy / ry) * 0.14;
          if (Math.hypot(dx / rx + 0.35, dy / ry + 0.18) < 0.35) v = 1.0;
          setP(dropX + dx, Math.round(cyD + dy), sampleR(dropR, v, dropX + dx, Math.round(cyD + dy), 0.06), 2);
        }
      }
    };
    if (t === 0) {
      drawDrop(44, 4.2, 5.2);
    } else if (t >= 7 && t <= 36) {
      if (t < 15) drawDrop(headY + 21 + ((t - 7) / 8) * 6, 4.4, 5.4);
      else if (t < 30) {
        const u = (t - 15) / 15;
        drawDrop(Math.min(130, headY + 27 + u * u * 72), 4.8, 6.2);
      } else if (t < 35) {
        const sp = Math.round((t - 30) * 2.5);
        setP(dropX - sp, 132, dropR[6], 2);
        setP(dropX + sp, 132, dropR[4], 2);
        setP(dropX, 130, dropR[7], 2);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n) {
          data[i] = n === 2 ? outL : (y > 128 || x > cx + 24) ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return antiseptic_hi;
},
function(){
const icepack_hi = (() => {
  // 氷のう　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const bagR  = makeRamp(["#103475", "#1c5eb0", "#308ce0", "#68c2f8", "#b8e6ff", "#f2fbff"], 12);
  const capR  = makeRamp(["#7a89a8", "#aab8d2", "#d4deef", "#f0f5fc", "#ffffff"], 10);
  const ringR = makeRamp(["#42608f", "#7699c4", "#b4cde8", "#eef7ff"], 8);
  const outD = hex("#161936"), outM = hex("#2a4a82"), outL = hex("#5886ba");

  const dots = [
    [-26, -2], [-7, 7], [19, -5], [32, 16],
    [-33, 21], [-12, 30], [12, 24], [0, -17],
    [-21, -24], [24, -23], [28, 35], [-24, 39]
  ];

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = k;
    col[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const squish = 0.5 - 0.5 * Math.cos(ph);
    const rx = 50.0 + squish * 6.5;
    const ry = 42.5 - squish * 5.8;
    const cx = 82;
    const cy = 100 + squish * 4.2;
    const capY = 53 + squish * 6.8;

    occ.fill(0);

    // Gathered pleated cloth polka-dot ice bag body
    for (let y = Math.floor(cy - ry - 9); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const botFlat = ny > 0.2 ? Math.pow(Math.abs(ny), 2.35) : ny * ny;
        const d = nx * nx + botFlat;
        if (d > 1.0) continue;

        // Soft linen weave micro-texture
        const weave = (((x + y) & 1) ? 0.03 : -0.03);
        const pleat = Math.sin(nx * 11.5) * clamp((0.3 - ny) * 1.4, 0, 1) * 0.14;
        let v = 0.54 - nx * 0.24 - ny * 0.18 + pleat + weave;
        if (ny > 0.65 || nx > 0.65) v -= 0.18;
        if (nx < -0.35 && ny < -0.15) v = Math.max(v, 0.78);

        let isDot = false;
        for (const [pdx, pdy] of dots) {
          const px = cx + pdx * (rx / 50.0);
          const py = cy + pdy * (ry / 42.5);
          const dd = Math.hypot(x - px, y - py);
          if (dd <= 5.2) {
            isDot = true;
            v = clamp(0.95 - (ny > 0.5 || nx > 0.55 ? 0.25 : 0) - (dd > 4.0 ? 0.16 : 0), 0.5, 1.0);
            break;
          }
        }
        setP(x, y, sampleR(bagR, v, x, y, isDot ? 0.04 : 0.07));
      }
    }

    // Gathered neck metal crimping collar below cap
    for (let y = Math.floor(capY - 5); y <= Math.ceil(capY + 5); y++) {
      const hw = 23 + Math.max(0, y - capY) * 1.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const un = (x - cx) / hw;
        let v = 0.68 - un * 0.30 - ((y - (capY - 5)) / 10) * 0.26;
        if (y <= capY - 3) v = 0.94 - Math.max(0, un) * 0.2;
        setP(x, y, sampleR(ringR, v, x, y, 0.05));
      }
    }

    // White ridged plastic screw cap on top
    for (let y = Math.floor(capY - 25); y <= Math.ceil(capY - 5); y++) {
      const hw = y < capY - 21 ? 21.5 + (y - (capY - 25)) * 1.0 : 25.5;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const un = (x - cx) / hw;
        const ridge = Math.sin(x * 1.15) * 0.12;
        let v = 0.74 - un * 0.26 + ridge;
        if (y < capY - 21) v = 0.92 - Math.max(0, un) * 0.18;
        if (y > capY - 7) v = 0.28;
        setP(x, y, sampleR(capR, v, x, y, 0.05));
      }
    }

    // Two delicate rising cool-mist frost sparkle puffs on left & right
    const drawPuff = (px, py, rad) => {
      if (rad < 1.2) return;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const ad = Math.abs(dx) + Math.abs(dy);
          if (ad > rad) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          setP(x, y, bagR[ad < rad * 0.45 ? 11 : 8], 2);
        }
      }
    };
    const p1 = t / N, p2 = (t / N + 0.5) % 1;
    const s1 = p1 < 0.2 ? 3 : p1 < 0.55 ? 7.5 : p1 < 0.8 ? 4.5 : 0;
    const s2 = p2 < 0.2 ? 3 : p2 < 0.55 ? 7.5 : p2 < 0.8 ? 4.5 : 0;
    drawPuff(25 + Math.sin(p1 * 6) * 5, 76 - p1 * 42, s1);
    drawPuff(136 + Math.cos(p2 * 6) * 5, 71 - p2 * 42, s2);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n) {
          data[i] = n === 2 ? outL : y > 120 || x > 126 ? outD : y < 56 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icepack_hi;
},
function(){
const medicinecup_hi = (() => {
  // 投薬カップ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cupR   = makeRamp(["#384c78", "#6c87b5", "#a9c5e6", "#d8ecff", "#f2f9ff", "#ffffff"], 12);
  const syrupR = makeRamp(["#9e3c0e", "#d66e1a", "#f5a432", "#ffd578", "#fff0ba"], 12);
  const outD = hex("#18162c"), outM = hex("#364872"), outL = hex("#6280b2");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.08 * Math.cos(ph);
    const waveOff = Math.sin(ph * 2.0) * 3.4;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 82, cy = 86;

    occ.fill(0);
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - cy;
      const row = sy * size;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (ly < -60 || ly > 58) continue;

        const u = (ly + 55) / 106;
        const hw = 49.5 - u * 17.0;
        const topDist = Math.hypot(lx / 50.5, (ly + 52.0) / 10.0);
        const botDist = Math.hypot(lx / 33.2, (ly - 50.5) / 8.0);

        let c = 0;
        if (ly <= -42.5 && topDist <= 1.04) {
          // Hollow translucent top elliptical rim opening
          const v = topDist > 0.85 ? (ly < -52 ? 0.98 : lx > 15 ? 0.24 : 0.82) : (0.32 + (ly + 58) * 0.024);
          c = sampleR(cupR, v, sx, sy, 0.06);
        } else if (ly > -51 && ly <= 51 && Math.abs(lx) <= hw) {
          const nx = lx / hw;
          let v = 0.62 - nx * 0.22;
          if (Math.abs(nx) > 0.88) v = nx > 0 ? 0.24 : 0.44;
          else if (nx > 0.54) v = 0.42;
          else if (nx < -0.58) v = 0.82;

          // Orange syrup liquid sloshing level with gravity
          const worldY = sy - cy;
          const surfY = -3.0 + waveOff + (sx - cx) * Math.sin(ph) * 0.14;
          const inLiq = worldY >= surfY && Math.abs(lx) < hw - 3.2 && ly < 47.5;
          if (inLiq) {
            const dyS = worldY - surfY;
            if (dyS < 4.5) {
              const mv = Math.abs(nx) < 0.72 ? 0.96 - dyS * 0.06 : 0.76;
              c = sampleR(syrupR, mv, sx, sy, 0.06);
            } else {
              let sv = 0.54 - nx * 0.26 - (ly / 95) * 0.18;
              if (ly > 40) sv = 0.24;
              c = sampleR(syrupR, sv, sx, sy, 0.07);
            }
          } else {
            c = sampleR(cupR, v, sx, sy, 0.06);
          }

          // Vertical crisp specular plastic reflection strips on left front wall
          if (lx >= -hw + 7.0 && lx <= -hw + 12.2 && ly > -38 && ly < 43) {
            c = inLiq ? lerpC(c, syrupR[11], 0.70) : cupR[11];
          } else if (lx >= -hw + 15.0 && lx <= -hw + 18.0 && ly > -34 && ly < 36) {
            c = inLiq ? lerpC(c, syrupR[10], 0.45) : cupR[9];
          }

          // Fine crisp white etched graduation ticks on right front wall (NO numbers!)
          if (ly >= -34 && ly <= 34) {
            const yi = Math.round(ly + 34);
            if (yi % 16 === 0 || yi % 16 === 1) {
              if (lx >= 2 && lx <= 22) c = cupR[11];
            } else if ((yi % 16 === 8) && lx >= 10 && lx <= 22) {
              c = cupR[11];
            }
          }

          // Thick rounded bottom rim lip
          if (ly > 44 && botDist <= 1.0) {
            c = sampleR(cupR, nx > 0.4 ? 0.28 : nx < -0.35 ? 0.84 : 0.48, sx, sy, 0.05);
          }
        } else if (ly > 50.5 && botDist <= 1.0) {
          c = sampleR(cupR, lx > 12 ? 0.22 : lx < -10 ? 0.66 : 0.42, sx, sy, 0.05);
        }

        if (c) { occ[row + sx] = 1; col[row + sx] = c; }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 122 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicinecup_hi;
}
]);
