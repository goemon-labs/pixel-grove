window.pixelBatch("2981-hi",[
function(){
const goldmedal_hi = (() => {
  // 金メダル　12fps・48コマ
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

  const redR    = makeRamp(["#690e22", "#a81930", "#d92b40", "#fc6870", "#ffb0b0"], 10);
  const whiteR  = makeRamp(["#9eabc7", "#ccd8ea", "#ecf1fa", "#ffffff"], 8);
  const goldR   = makeRamp(["#4d270a", "#8f4e10", "#cc821a", "#f2ba2c", "#ffe064", "#fff4b0", "#ffffff"], 14);
  const silverR = makeRamp(["#4b5675", "#8a99bd", "#c6d3e8", "#eef4ff", "#ffffff"], 10);
  const outD = hex("#1f121c"), outM = hex("#59322c"), outL = hex("#995c48");

  function inStar(dx, dy, rOuter, rInner) {
    const r = Math.hypot(dx, dy);
    if (r > rOuter) return false;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const sector = (Math.PI * 2) / 5;
    let a = ((ang % sector) + sector) % sector;
    if (a > sector / 2) a = sector - a;
    const lim = rOuter + (rInner - rOuter) * Math.pow(a / (sector / 2), 0.92);
    return r <= lim;
  }

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = 0.095 * Math.sin(ph);
    const cosA = Math.cos(sway), sinA = Math.sin(sway);
    const pivX = 82, pivY = 14;
    const shinePos = -56 + ((t * 4.8) % 148);

    occ.fill(0);
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - pivY;
      const row = sy * size;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > 52 || ly < 1 || ly > 142) continue;

        let c = 0;

        // V-shaped red-and-white striped woven silk ribbon (ly: 2..59)
        if (ly >= 2 && ly <= 59) {
          const u = ly / 57;
          const lc = -35 * (1 - u) - 5.2 * u;
          const rc = 35 * (1 - u) + 5.2 * u;
          const rw = 12.6;
          const dl = lx - lc, dr = lx - rc;
          const weave = ((Math.round(lx + ly) & 1) ? 0.025 : -0.025);
          if (Math.abs(dl) <= rw) {
            const stripe = Math.abs(dl) < 4.2;
            c = stripe
              ? sampleR(whiteR, 0.88 - u * 0.28 + weave, sx, sy, 0.05)
              : sampleR(redR, 0.62 - (dl / rw) * 0.34 - u * 0.12 + weave, sx, sy, 0.06);
          }
          if (Math.abs(dr) <= rw && (!c || ly > 24 || Math.abs(dr) < rw - 0.6)) {
            const stripe = Math.abs(dr) < 4.2;
            c = stripe
              ? sampleR(whiteR, 0.90 - u * 0.26 + weave, sx, sy, 0.05)
              : sampleR(redR, 0.58 - (dr / rw) * 0.34 - u * 0.10 + weave, sx, sy, 0.06);
          }
        }

        // Silver clasp bar & gold suspension jump ring
        if (ly >= 53 && ly <= 63 && Math.abs(lx) <= 14.5) {
          let v = 0.72 - ((ly - 53) / 10) * 0.44 - (lx / 14.5) * 0.18;
          if (ly <= 55) v = 0.96;
          c = sampleR(silverR, v, sx, sy, 0.05);
        }
        const jd = Math.hypot(lx, ly - 64.5);
        if (jd <= 8.5 && jd >= 3.8) {
          c = sampleR(goldR, 0.72 - (lx / 8.5) * 0.32, sx, sy, 0.05);
        }

        // Large shiny scalloped-rim metallic gold medallion (cx=0, cy=100, r=38.5)
        const mx = lx, my = ly - 100.0;
        const r = Math.hypot(mx, my);
        if (r <= 38.5) {
          const rimA = Math.atan2(my, mx);
          const scallop = Math.cos(rimA * 24) > 0.2;
          let v;
          if (r > 31.8) {
            v = 0.56 - (mx + my) * 0.011 + (scallop ? 0.14 : -0.06);
            if (r > 36.4 && mx + my > 12) v = 0.18;
          } else if (r > 28.4) {
            v = 0.28 + (mx + my) * 0.008; // recessed inner bevel ring
          } else {
            // Satin recessed disc face
            v = 0.58 - (mx + my) * 0.006;
            if (inStar(mx, my, 23.0, 10.0)) {
              const topLit = mx * 0.4 + my < 0;
              v = topLit ? 0.80 : 0.46;
              if (my > 5 || mx > 9) v -= 0.14;
              if (inStar(mx, my, 10.0, 4.6) && my < 1) v = 0.94;
            } else if (inStar(mx - 1.5, my - 1.7, 23.8, 10.6)) {
              v = 0.22; // crisp cast shadow beneath raised star relief
            }
          }
          // Swift pure-white diagonal specular gleam cutting across medallion
          const sd = (mx + my * 0.85) - shinePos;
          if (Math.abs(sd) < 4.8) v = 1.0;
          else if (Math.abs(sd) < 10.5) v = Math.max(v, 0.86);

          c = sampleR(goldR, v, sx, sy, 0.06);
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
          data[i] = y > 106 ? outD : y < 38 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldmedal_hi;
},
function(){
const podium_hi = (() => {
  // 表彰台　12fps・48コマ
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

  const blueR  = makeRamp(["#102f70", "#1b58b3", "#3286e0", "#76c4fa", "#ccf0ff"], 12);
  const whiteR = makeRamp(["#7a8aa8", "#adbcd6", "#d8e2f2", "#f5f8fd", "#ffffff"], 10);
  const goldR  = makeRamp(["#c98a18", "#f0ba30", "#ffe078", "#fff6c2", "#ffffff"], 10);
  const outD = hex("#16162e"), outM = hex("#2e487a"), outL = hex("#6692c4");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = k;
    col[y * size + x] = c;
  }

  function drawBlock(x0, x1, yTop, yBot, rimLit, centerGold) {
    const depth = 13;
    // Oblique receding top plane
    for (let dy = 0; dy < depth; dy++) {
      const sh = Math.round((depth - dy) * 0.52);
      const y = yTop - depth + dy;
      for (let x = x0 + sh; x <= x1 + sh - 1; x++) {
        if (centerGold > 0.12) {
          const dist = Math.abs(x - (x0 + x1) * 0.5 - 2) / ((x1 - x0) * 0.5);
          const v = clamp(0.88 - dist * 0.45 * (1 - centerGold * 0.4) - (dy === 0 ? 0.25 : 0), 0.2, 1.0);
          setP(x, y, lerpC(sampleR(whiteR, 0.85, x, y, 0.04), sampleR(goldR, v, x, y, 0.06), centerGold));
        } else {
          setP(x, y, sampleR(whiteR, rimLit ? 0.98 : dy === depth - 1 ? 0.95 : dy === 0 ? 0.58 : 0.84, x, y, 0.04));
        }
      }
    }
    // Small right oblique blue side face
    for (let y = yTop; y <= yBot; y++) {
      for (let dx = 1; dx <= 7; dx++) {
        const yOff = y - dx * 2;
        if (yOff < yTop - depth + dx) continue;
        setP(x1 + dx, yOff, sampleR(blueR, dx > 5 ? 0.18 : 0.34 - (y - yTop) * 0.002, x1 + dx, yOff, 0.05));
      }
    }
    // Crisp vertical front face with white trim border & royal blue inset panel
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        const eT = y <= yTop + 7, eB = y >= yBot - 5, eS = x <= x0 + 3 || x >= x1 - 3;
        if (eT) {
          let v = rimLit ? 1.0 : (y <= yTop + 2 ? 0.98 : 0.82);
          setP(x, y, (centerGold > 0.4 && y <= yTop + 2) ? goldR[7] : sampleR(whiteR, v, x, y, 0.04));
        } else if (eB) {
          setP(x, y, sampleR(whiteR, y >= yBot - 1 ? 0.48 : 0.68, x, y, 0.04));
        } else if (eS) {
          setP(x, y, sampleR(whiteR, x <= x0 + 3 ? 0.84 : 0.48, x, y, 0.04));
        } else {
          let v = 0.54 - ((y - yTop) / (yBot - yTop)) * 0.28 - ((x - x0) / (x1 - x0)) * 0.14;
          if (y <= yTop + 10) v = rimLit ? 0.94 : 0.72;
          if (x <= x0 + 6) v = rimLit ? 0.86 : 0.68;
          setP(x, y, sampleR(blueR, v, x, y, 0.05));
        }
      }
    }
    for (let x = x0; x <= x1; x++) setP(x, yTop + 7, rimLit ? blueR[10] : blueR[1]);
  }

  function inStar(dx, dy, rO, rI) {
    const r = Math.hypot(dx, dy);
    if (r > rO) return false;
    const a0 = Math.atan2(dy, dx) + Math.PI / 2;
    const sec = (Math.PI * 2) / 5;
    let a = ((a0 % sec) + sec) % sec;
    if (a > sec / 2) a = sec - a;
    return r <= rO + (rI - rO) * Math.pow(a / (sec / 2), 0.92);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const goldAmt = 0.5 + 0.5 * Math.cos(ph); // peaks at frame 0

    occ.fill(0);

    // Soft opaque golden spotlight rays descending onto 1st-place top deck
    if (goldAmt > 0.18) {
      const bH = Math.round(goldAmt * 32);
      for (let dy = 1; dy <= bH; dy++) {
        const y = 51 - dy;
        const hw = 15 + dy * 0.55;
        const fade = (1 - dy / bH) * goldAmt;
        for (let x = Math.floor(81 - hw); x <= Math.ceil(81 + hw); x++) {
          const nd = Math.abs(x - 81) / hw;
          if (fade * (1 - nd * 0.5) < (bayer[y & 3][x & 3] + 0.5) / 16 * 0.72) continue;
          setP(x, y, sampleR(goldR, 0.92 - nd * 0.55 - (dy / bH) * 0.25, x, y, 0.10), 2);
        }
      }
    }

    const seq = Math.floor((t / N) * 4);
    drawBlock(15, 58, 86, 131, seq === 0 || seq === 3, 0);
    drawBlock(102, 145, 99, 131, seq === 2 || seq === 3, 0);
    drawBlock(58, 102, 64, 131, seq === 0 || seq === 1, goldAmt);

    // Embossed gold star emblem on center 1st-place front face (NO numbers!)
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        if (!inStar(dx, dy, 10.5, 4.6)) continue;
        setP(80 + dx, 96 + dy, sampleR(goldR, 0.78 - (dx * 0.4 + dy) * 0.04, 80 + dx, 96 + dy, 0.05));
      }
    }

    // Sparkle glints hovering above 1st place at peak gold
    if (goldAmt > 0.70) {
      for (const [sx, sy] of [[66, 39], [95, 34]]) {
        for (let d = -4; d <= 4; d++) {
          setP(sx + d, sy, goldR[Math.abs(d) < 2 ? 9 : 6], 2);
          setP(sx, sy + d, goldR[Math.abs(d) < 2 ? 9 : 6], 2);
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
          data[i] = y > 122 ? outD : y < 60 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return podium_hi;
},
function(){
const scoreboard_hi = (() => {
  // 得点板　12fps・48コマ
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

  const navyR   = makeRamp(["#0f1833", "#1b2b59", "#2a4382", "#476ab0"], 10);
  const cardR   = makeRamp(["#8a9ab8", "#bcc9e0", "#e2e9f5", "#f8faff", "#ffffff"], 10);
  const ringR   = makeRamp(["#3e4a66", "#7d8eb0", "#c4d2e8", "#ffffff"], 8);
  const redTab  = hex("#e04048"), blueTab = hex("#2e92e6");
  const outD = hex("#131326"), outM = hex("#2b365c"), outL = hex("#586894");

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

  function drawCard(x0, y0, x1, y1, accent) {
    roundBox(x0, y0, x1, y1, 2, (x, y) => {
      if (y >= y0 + 5 && y <= y0 + 10 && x >= x0 + 4 && x <= x1 - 4) {
        setP(x, y, accent);
      } else if (y >= y0 + 2 && y <= y0 + 4 && (Math.abs(x - (x0 + 6)) < 2 || Math.abs(x - (x1 - 6)) < 2)) {
        setP(x, y, navyR[1]);
      } else {
        let v = 0.90 - ((y - y0) / (y1 - y0)) * 0.16 - ((x - x0) / (x1 - x0)) * 0.08;
        if (y >= y1 - 2) v = 0.34;
        if (y === y0) v = 1.0;
        setP(x, y, sampleR(cardR, v, x, y, 0.04));
      }
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let flipAngle = 0;
    if (t >= 4 && t < 24) flipAngle = Math.sin(((t - 4) / 20) * Math.PI * 0.5) * Math.PI;
    else if (t >= 24 && t < 40) flipAngle = Math.cos(((t - 24) / 16) * Math.PI * 0.5) * Math.PI;
    else if (t === 0) flipAngle = 0.72;

    occ.fill(0);

    // Rear A-frame easel legs & side strut peeking cleanly
    roundBox(19, 123, 35, 134, 2, (x, y) => setP(x, y, navyR[1]));
    roundBox(128, 123, 144, 134, 2, (x, y) => setP(x, y, navyR[1]));
    for (let y = 60; y <= 130; y++) {
      const rx = 135 + Math.round((y - 60) * 0.14);
      setP(rx, y, navyR[1]); setP(rx + 1, y, navyR[2]); setP(rx + 2, y, navyR[3]); setP(rx + 3, y, navyR[1]);
    }

    // Main navy folding scoreboard panel
    roundBox(16, 46, 139, 128, 5, (x, y) => {
      let v = 0.54 - ((y - 46) / 82) * 0.30 - ((x - 77) / 62) * 0.14;
      if (y <= 51 || x <= 21) v = 0.84;
      if (y >= 122 || x >= 134) v = 0.22;
      setP(x, y, sampleR(navyR, v, x, y, 0.05));
    });
    // Bottom hinge tray lip
    roundBox(14, 121, 141, 131, 3, (x, y) => setP(x, y, sampleR(navyR, y <= 123 ? 0.86 : 0.24, x, y, 0.05)));

    // Recessed backing bays & central divider spine
    roundBox(23, 60, 73, 114, 2, (x, y) => setP(x, y, navyR[0]));
    roundBox(82, 60, 132, 114, 2, (x, y) => setP(x, y, navyR[0]));
    roundBox(75, 49, 80, 119, 1, (x, y) => setP(x, y, sampleR(navyR, x < 78 ? 0.78 : 0.26, x, y, 0.04)));

    // Blank white cards (left 2 red-tabbed, right 2 blue-tabbed — ZERO numbers!)
    drawCard(25, 62, 47, 112, redTab);
    drawCard(49, 62, 71, 112, redTab);
    drawCard(84, 62, 106, 112, blueTab);
    drawCard(108, 62, 130, 112, blueTab);

    // Animated flipping right-most white card pivoting around top rings (y=60)
    const hingeY = 60, cardH = 51;
    const cosF = Math.cos(flipAngle), sinF = Math.sin(flipAngle);
    const projH = Math.round(cardH * cosF);
    const spread = sinF * 7.5;
    if (Math.abs(projH) < 3) {
      roundBox(Math.round(107 - spread), hingeY - 2, Math.round(131 + spread), hingeY + 2, 1, (x, y) => setP(x, y, cardR[9]));
    } else if (projH > 0) {
      for (let y = hingeY + 1; y <= hingeY + projH; y++) {
        const u = (y - hingeY) / Math.max(1, projH);
        const xl = Math.round(108 - spread * u), xr = Math.round(130 + spread * u);
        for (let x = xl; x <= xr; x++) {
          if (u > 0.08 && u < 0.22 && x > xl + 3 && x < xr - 3) setP(x, y, blueTab);
          else setP(x, y, sampleR(cardR, (sinF > 0.35 ? 0.96 : 0.84) - u * 0.16 - (y === hingeY + projH ? 0.3 : 0), x, y, 0.04));
        }
      }
    } else {
      const yTop = Math.max(10, hingeY + projH);
      for (let y = yTop; y < hingeY; y++) {
        const u = (hingeY - y) / Math.max(1, Math.abs(projH));
        const xl = Math.round(108 - spread * u), xr = Math.round(130 + spread * u);
        for (let x = xl; x <= xr; x++) {
          setP(x, y, sampleR(cardR, 0.56 + u * 0.26 - (y === yTop ? 0.2 : 0), x, y, 0.04));
        }
      }
    }

    // Glossy silver spiral binding rings along top edge
    for (const rx of [32, 41, 56, 65, 91, 100, 115, 124]) {
      roundBox(rx, 52, rx + 3, 62, 1, (x, y) => {
        setP(x, y, sampleR(ringR, (x === rx && y < 58) ? 0.98 : x >= rx + 2 ? 0.32 : 0.70, x, y, 0.04));
      });
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scoreboard_hi;
},
function(){
const fencingfoil_hi = (() => {
  // フェンシングの剣　12fps・48コマ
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

  const silverR = makeRamp(["#2f3954", "#5c6d94", "#94a6c9", "#ccd8ec", "#f2f7ff", "#ffffff"], 12);
  const gripR   = makeRamp(["#1a1d2e", "#343b54", "#5c6687"], 6);
  const padR    = makeRamp(["#6e1420", "#b82a38", "#e85c62"], 6);
  const outD = hex("#161529"), outM = hex("#3a4468"), outL = hex("#7a8aa8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = k;
    col[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let lunge = 0, flex = 0;
    if (u < 0.25) lunge = Math.sin((u / 0.25) * Math.PI * 0.5) * 14.5;
    else if (u < 0.55) {
      const k = (u - 0.25) / 0.30;
      lunge = 14.5 * (1 - k);
      flex = Math.sin(k * Math.PI * 2.5) * 7.2 * (1 - k * 0.5);
    } else lunge = -2.8 * Math.sin(((u - 0.55) / 0.45) * Math.PI);
    if (t === 0) { lunge = 9.0; flex = 3.6; }

    const dirX = -0.7071, dirY = -0.7071;
    const perpX = 0.7071, perpY = -0.7071;
    const baseGx = 116 + dirX * lunge;
    const baseGy = 116 + dirY * lunge;
    const bladeLen = 104;
    const shineS = ((t * 5.0) % (bladeLen + 32)) - 16;

    occ.fill(0);

    // Tapered flexing steel foil blade
    for (let s = 0; s <= bladeLen * 2; s++) {
      const dist = s * 0.5, k = dist / bladeLen;
      const bend = flex * Math.sin(k * Math.PI) * (0.4 + k * 0.8);
      const bx = baseGx + dirX * dist + perpX * bend;
      const by = baseGy + dirY * dist + perpY * bend;
      const r = dist < 27 ? 3.5 : dist < 64 ? 2.6 : 1.9;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          const dP = (px - bx) * perpX + (py - by) * perpY;
          if (Math.abs(dP) > r) continue;
          let v = 0.62 - (dP / r) * 0.38;
          if (Math.abs(dist - shineS) < 9.5) v = 1.0;
          setP(px, py, sampleR(silverR, v, px, py, 0.04));
        }
      }
    }

    // Rounded safety button tip
    const tx = Math.round(baseGx + dirX * bladeLen);
    const ty = Math.round(baseGy + dirY * bladeLen);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.1) setP(tx + dx, ty + dy, sampleR(silverR, 0.72 - (dx + dy) * 0.14, tx + dx, ty + dy, 0.04));
      }
    }

    // Curved textured rubber grip & weighted chrome pommel
    for (let d = 2; d <= 36; d += 0.5) {
      const gx = baseGx - dirX * d, gy = baseGy - dirY * d;
      const hw = d > 27 ? 5.6 : 4.2;
      for (let w = -6; w <= 6; w++) {
        const px = Math.round(gx + perpX * w), py = Math.round(gy + perpY * w);
        if (Math.abs(w) > hw) continue;
        if (d > 29) setP(px, py, sampleR(silverR, 0.68 - (w / hw) * 0.36, px, py, 0.05));
        else setP(px, py, sampleR(gripR, 0.52 - (w / hw) * 0.32 + (((Math.round(d) % 5) === 0) ? -0.18 : 0.05), px, py, 0.04));
      }
    }

    // Brushed chrome dome bell guard with crimson cushion pad inside
    const gX = baseGx - dirX * 3.5, gY = baseGy - dirY * 3.5;
    for (let sy = 56; sy < size - 6; sy++) {
      for (let sx = 56; sx < size - 6; sx++) {
        const dx = sx - gX, dy = sy - gY;
        const along = dx * dirX + dy * dirY;
        const across = dx * perpX + dy * perpY;
        if (Math.abs(across) > 24 || along < -11 || along > 12) continue;
        const bowl = Math.hypot(across / 23.2, (along + 5.6) / 16.5);
        if (bowl > 1.0) continue;
        if (along < -5.0) {
          setP(sx, sy, sampleR(padR, 0.62 - (across / 23) * 0.34, sx, sy, 0.05));
        } else {
          let v = 0.66 - (across / 23.2) * 0.32 - (bowl > 0.78 && across > 4 ? 0.24 : 0);
          if (Math.hypot(across + 8, along - 4.5) < 6.4) v = 0.99;
          setP(sx, sy, sampleR(silverR, v, sx, sy, 0.05));
        }
      }
    }

    // Tip sparkle flash at lunge thrust peak
    if (lunge > 8.5) {
      for (let d = -6; d <= 6; d++) {
        setP(tx - 4 + d, ty - 4, silverR[Math.abs(d) < 3 ? 11 : 9], 2);
        setP(tx - 4, ty - 4 + d, silverR[Math.abs(d) < 3 ? 11 : 9], 2);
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
          data[i] = y > 110 || x > 114 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fencingfoil_hi;
},
function(){
const javelin_hi = (() => {
  // やり投げのやり　12fps・48コマ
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
  const redR    = makeRamp(["#690e22", "#a81930", "#dc2c42", "#ff7276"], 8);
  const outD = hex("#181529"), outM = hex("#3a466b"), outL = hex("#7a8aa8");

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
    const slide = Math.cos(ph) * 9.5;
    const ang = -0.7854;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const cx = 82 + cosA * slide, cy = 82 + sinA * slide;
    const glint = 0.5 + 0.5 * Math.cos(ph);

    occ.fill(0);
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - cy;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -76 || lx > 76) continue;

        let hw = 4.9, kind = 0; // 0=shaft, 1=grip, 2=tip
        if (lx > 41) {
          kind = 2;
          const u = (lx - 41) / 35;
          hw = lx < 46 ? 6.4 : 5.9 * (1 - u * 0.92);
        } else if (lx >= -18 && lx <= 18) {
          kind = 1;
          hw = 6.2;
        } else if (lx < -41) {
          hw = 4.6 * (1 - ((-lx - 41) / 35) * 0.52);
        }

        if (Math.abs(ly) > hw) continue;
        const un = ly / hw;
        if (kind === 1) {
          if (Math.abs(lx) > 16.0) setP(sx, sy, sampleR(silverR, 0.34 - un * 0.25, sx, sy, 0.04));
          else {
            const cord = Math.sin(lx * 1.45) * 0.14;
            setP(sx, sy, sampleR(redR, 0.62 - un * 0.36 + cord, sx, sy, 0.05));
          }
        } else if (kind === 2) {
          let v = 0.72 - un * 0.42;
          if (un < -0.15) v = 0.98;
          if (lx < 46 && un > 0.25) v = 0.22;
          setP(sx, sy, sampleR(silverR, v, sx, sy, 0.05));
        } else {
          let v = 0.64 - un * 0.36;
          if (un < -0.32 && un > -0.78) v = 0.96;
          setP(sx, sy, sampleR(silverR, v, sx, sy, 0.05));
        }
      }
    }

    // Crisp 4-point star sparkle gleaming at silver javelin spearhead
    const tipX = Math.round(cx + cosA * 72), tipY = Math.round(cy + sinA * 72);
    if (glint > 0.40) {
      const r = glint > 0.75 ? 9 : 5;
      for (let d = -r; d <= r; d++) {
        setP(tipX + d, tipY, silverR[Math.abs(d) < 3 ? 11 : 9], 2);
        setP(tipX, tipY + d, silverR[Math.abs(d) < 3 ? 11 : 9], 2);
      }
      for (let d = -4; d <= 4; d++) {
        setP(tipX + d, tipY + d, silverR[10], 2);
        setP(tipX + d, tipY - d, silverR[10], 2);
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
          data[i] = y > 96 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return javelin_hi;
},
function(){
const handgrip_hi = (() => {
  // ハンドグリップ　12fps・48コマ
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

  const gripR   = makeRamp(["#171828", "#2d3048", "#4f5675", "#838eb0", "#c2cce0"], 10);
  const silverR = makeRamp(["#303a56", "#5e6e94", "#96a8ca", "#cdd9ed", "#f2f7ff", "#ffffff"], 12);
  const outD = hex("#111221"), outM = hex("#323854"), outL = hex("#687496");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function capsule(x0, y0, x1, y1, r, fn) {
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
        const d = Math.hypot(x - px, y - py);
        if (d <= r) { occ[y * size + x] = 1; col[y * size + x] = fn(x, y, x - px, y - py, r); }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sq = 0;
    if (u < 0.35) sq = Math.pow(u / 0.35, 1.2);
    else if (u < 0.50) sq = 1.0;
    else sq = 1.0 - Math.sin(((u - 0.50) / 0.50) * Math.PI * 0.5);
    if (t === 0) sq = 0.2;

    const cx = 82, topY = 42;
    const spreadAng = 0.38 - sq * 0.22;

    occ.fill(0);

    const drawLeg = (side) => {
      const a = side * spreadAng;
      const sx = cx + side * 15 * Math.cos(sq * 0.3), sy = topY + 5;
      const mx = sx + Math.sin(a) * 32, my = sy + Math.cos(a) * 32;
      const ex = sx + Math.sin(a) * 92, ey = sy + Math.cos(a) * 92;

      // Shiny steel spring arm connecting coil to grip
      capsule(sx, sy, mx, my, 4.6, (x, y, dx, dy, r) => sampleR(silverR, 0.64 - (dx / r) * 0.38, x, y, 0.05));

      // Contoured ergonomic matte black foam grip handles
      const len = Math.hypot(ex - mx, ey - my);
      const ux = (ex - mx) / len, uy = (ey - my) / len;
      const pxN = -uy, pyN = ux;
      for (let s = 0; s <= 40; s++) {
        const k = s / 40;
        const bx = mx + ux * (k * len), by = my + uy * (k * len);
        const groove = Math.sin(k * Math.PI * 6) * 1.65;
        const r = 10.6 + groove;
        capsule(bx, by, bx, by, r, (x, y, dx, dy) => {
          const across = (dx * pxN + dy * pyN) / r;
          let v = side < 0 ? (0.52 - across * 0.34) : (0.52 + across * 0.34);
          if (groove > 0.7 && Math.abs(across) > 0.15) v += 0.18;
          return sampleR(gripR, v, x, y, 0.05);
        });
      }
      // Subtle bottom collar cap
      capsule(ex - ux * 2, ey - uy * 2, ex + ux * 2, ey + uy * 2, 8.8, (x, y, dx, dy, r) => sampleR(gripR, 0.68 - (dy / r) * 0.34, x, y, 0.04));
    };
    drawLeg(-1);
    drawLeg(1);

    // 3-ring layered chrome torsion spring coil visually tightening during squeeze!
    const coilR = 19.6 - sq * 2.6;
    for (let ring = 0; ring < 3; ring++) {
      const off = (ring - 1) * 3.2;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const cxR = cx + Math.cos(a) * (coilR - ring * 1.4) + off * 0.25;
        const cyR = topY + Math.sin(a) * (coilR - ring * 1.4) - off * 0.5;
        capsule(cxR, cyR, cxR, cyR, 3.8, (x, y, dx, dy) => {
          let v = 0.62 - Math.sin(a) * 0.34 - Math.cos(a) * 0.14;
          if (Math.sin(a) < -0.4 && Math.cos(a) < -0.2) v = 0.98;
          return sampleR(silverR, v, x, y, 0.05);
        });
      }
    }
    // Hollow dark center aperture
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dy) < 6.0) occ[(topY + dy) * size + (cx + dx)] = 0;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 110 ? outD : y < 38 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handgrip_hi;
},
function(){
const abroller_hi = (() => {
  // 腹筋ローラー　12fps・48コマ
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

  const tireR   = makeRamp(["#151726", "#272a3d", "#434963", "#6d7796"], 8);
  const blueR   = makeRamp(["#103780", "#1b67c4", "#3ea8f5", "#9ad9ff", "#e8f8ff"], 10);
  const silverR = makeRamp(["#424d6b", "#8091b3", "#c4d2e8", "#eef4ff"], 8);
  const outD = hex("#101221"), outM = hex("#2d3a5c"), outL = hex("#5874a3");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function capsule(x0, y0, x1, y1, r, fn) {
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
        const d = Math.hypot(x - px, y - py);
        if (d <= r) { occ[y * size + x] = 1; col[y * size + x] = fn(proj, x, y, x - px, y - py, r); }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rollShift = -Math.sin(ph) * 6.8;
    const spinAng = -Math.sin(ph) * Math.PI * 2;
    const cx = 82 + rollShift, cy = 82 - Math.sin(ph) * 3.2;
    const axX = 0.84, axY = 0.54;
    const shadS = Math.sin(ph) * 0.40;

    occ.fill(0);

    // Rear-left blue foam grip handle behind wheel
    capsule(cx - axX * 18, cy - axY * 18, cx - axX * 50, cy - axY * 50, 10.6, (k, x, y, dx, dy, r) => {
      const ny = (dy * axX - dx * axY) / r;
      const ring = Math.sin(k * Math.PI * 10) > 0.72 ? -0.10 : 0;
      return sampleR(blueR, 0.58 - ny * 0.36 - shadS * 0.14 + ring, x, y, 0.05);
    });
    capsule(cx - axX * 50, cy - axY * 50, cx - axX * 54, cy - axY * 54, 9.2, (k, x, y, dx, dy, r) => sampleR(tireR, 0.44 - (dy / r) * 0.25, x, y, 0.04));

    // Sturdy oblique black rubber roller tire wheel with spinning tread & blue rim
    const offX = -8.6, offY = 6.0;
    for (let y = Math.floor(cy - 48); y <= Math.ceil(cy + 52); y++) {
      for (let x = Math.floor(cx - 46); x <= Math.ceil(cx + 46); x++) {
        const dFront = Math.hypot((x - cx) / 30.8, (y - cy) / 44.5);
        const dBack = Math.hypot((x - (cx + offX)) / 30.8, (y - (cy + offY)) / 44.5);
        if (dBack <= 1.0 && dFront > 0.90) {
          const a = Math.atan2((y - cy) / 44.5, (x - cx) / 30.8) + spinAng;
          const tread = Math.cos(a * 12.0) > 0.22;
          occ[y * size + x] = 1;
          col[y * size + x] = sampleR(tireR, (y < cy - 22 ? 0.62 : 0.30) + (tread ? 0.20 : -0.12), x, y, 0.05);
        } else if (dFront <= 1.0) {
          const ex = (x - cx) / 30.8, ey = (y - cy) / 44.5;
          const a = Math.atan2(ey, ex) + spinAng;
          let c;
          if (dFront > 0.78) {
            const tread = Math.cos(a * 12.0) > 0.28;
            c = sampleR(tireR, (ey < -0.3 ? 0.56 : 0.28) + (tread ? 0.22 : -0.10), x, y, 0.05);
          } else if (dFront > 0.65) {
            c = sampleR(blueR, 0.56 - ey * 0.34, x, y, 0.05);
          } else if (dFront > 0.26) {
            const spoke = Math.cos(a * 5.0) > 0.42;
            c = spoke ? sampleR(silverR, 0.66 - ey * 0.30, x, y, 0.05) : sampleR(tireR, 0.36, x, y, 0.04);
          } else {
            c = sampleR(silverR, 0.72 - ey * 0.30, x, y, 0.05);
          }
          occ[y * size + x] = 1;
          col[y * size + x] = c;
        }
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dy) < 5.0) col[(Math.round(cy) + dy) * size + (Math.round(cx) + dx)] = outD;
      }
    }

    // Front-right blue sponge foam grip handle
    capsule(cx + axX * 3.5, cy + axY * 3.5, cx + axX * 50, cy + axY * 50, 11.2, (k, x, y, dx, dy, r) => {
      const ny = (dy * axX - dx * axY) / r;
      const ring = Math.sin(k * Math.PI * 10) > 0.74 ? -0.12 : 0;
      return sampleR(blueR, 0.62 - ny * 0.38 - shadS * 0.14 + ring, x, y, 0.05);
    });
    capsule(cx + axX * 49, cy + axY * 49, cx + axX * 53.5, cy + axY * 53.5, 9.6, (k, x, y, dx, dy, r) => sampleR(tireR, 0.48 - (dy / r) * 0.26, x, y, 0.04));

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return abroller_hi;
},
function(){
const cleats_hi = (() => {
  // サッカースパイク　12fps・48コマ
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

  const shoeR = makeRamp(["#6e7e9e", "#a2b2ce", "#cdd9ea", "#ecf1fa", "#ffffff"], 12);
  const blueR = makeRamp(["#113f8f", "#1e78d4", "#54b8f5", "#bae6ff", "#ffffff"], 10);
  const soleR = makeRamp(["#181a2c", "#323752", "#5c658a", "#9aa5c4"], 8);
  const outD = hex("#161529"), outM = hex("#3a4468"), outL = hex("#7a8aa8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const studXs = [34, 50, 89, 107, 123];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const liftAng = 0.14 * (0.5 + 0.5 * Math.cos(ph));
    const cosA = Math.cos(liftAng), sinA = Math.sin(liftAng);
    const pivX = 128, pivY = 109;
    const shinePos = 22 + ((t * 4.4) % 132);

    occ.fill(0);
    for (let sy = 10; sy < size - 8; sy++) {
      const dy = sy - pivY;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - pivX;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        let c = 0;

        // 5 conical dark studs under soleplate
        for (const stX of studXs) {
          if (x >= stX - 5.2 && x <= stX + 5.2 && y >= 105 && y <= 118) {
            const tap = (y - 105) / 13;
            if (Math.abs(x - stX) <= 5.2 - tap * 1.6) {
              c = sampleR(soleR, 0.52 - ((x - stX) / 5.2) * 0.34 - tap * 0.22, sx, sy, 0.04);
            }
          }
        }

        if (x >= 22 && x <= 142) {
          let topY, botY = 103.5;
          if (x < 32) { topY = 59 + (32 - x) * 3.6; botY = 102.5 - (32 - x) * 1.1; }
          else if (x < 50) { topY = 59 + Math.sin(((x - 32) / 18) * Math.PI) * 11.8; }
          else if (x < 75) { const u = (x - 50) / 25; topY = 60.2 - Math.sin(u * Math.PI * 0.85) * 10.2 + u * 11.4; }
          else if (x < 128) { topY = 66 + ((x - 75) / 53) * 21.6; }
          else { const u = (x - 128) / 14; topY = 87.6 + u * u * 10.2; botY = 103.5 - u * u * 3.4; }

          if (y >= topY && y <= botY) {
            if (y >= botY - 6.0) {
              c = sampleR(soleR, (y < botY - 3.2 && x > 40 && x < 114) ? 0.58 : 0.20, sx, sy, 0.04);
            } else {
              let v = 0.80 - ((y - topY) / (botY - topY)) * 0.30;
              if (y <= topY + 5.0) v = 0.96;
              else if (x < 32 || x > 128) v -= 0.16;
              c = sampleR(shoeR, v, sx, sy, 0.05);

              // Ankle collar hollow shadow
              if (x >= 36 && x <= 59 && y >= topY && y <= topY + 6.0) c = blueR[1];

              // Flowing cobalt-blue streamline graphics sweeping heel-to-toe
              const w1 = 83 - Math.sin((x - 22) * 0.037) * 12.6 + (x - 54) * 0.14;
              const w2 = 92 - Math.sin((x - 27) * 0.039) * 8.6 + (x - 54) * 0.10;
              if (x >= 27 && x <= 121 && Math.abs(y - w1) < 5.0) {
                c = sampleR(blueR, 0.66 - ((y - w1) / 5.0) * 0.34, sx, sy, 0.05);
              } else if (x >= 36 && x <= 105 && Math.abs(y - w2) < 3.0) {
                c = blueR[4];
              }
              if (x <= 41 && y >= 75 && y <= botY - 6.8) {
                c = sampleR(blueR, x < 31 ? 0.30 : 0.58, sx, sy, 0.05);
              }
              // Crisp angled instep lace straps
              if (x >= 72 && x <= 100 && y >= topY && y <= topY + 6.8 && (Math.round(x) % 7) < 3) {
                c = shoeR[2];
              }
              // Gliding diagonal glossy sheen across leather flank
              const sd = (x + y * 0.45) - shinePos;
              if (Math.abs(sd) < 3.6) c = lerpC(c, shoeR[11], 0.72);
            }
          }
        }
        if (c) { occ[sy * size + sx] = 1; col[sy * size + sx] = c; }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 106 ? outD : y < 60 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cleats_hi;
},
function(){
const catcherhelmet_hi = (() => {
  // 野球ヘルメット　12fps・48コマ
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

  const navyR = makeRamp(["#0f1938", "#1a306e", "#2d59b8", "#5992e8", "#a8d2ff", "#eef7ff", "#ffffff"], 14);
  const padR  = makeRamp(["#151829", "#2a3048", "#4f5c7d"], 6);
  const outD = hex("#0e1021"), outM = hex("#263869"), outL = hex("#5478ba");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.065 * Math.cos(ph);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 74, cy = 82;
    const shineX = -62 + ((t * 4.5) % 156);

    occ.fill(0);
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - cy;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - cx;
        const x = dx * cosA + dy * sinA;
        const y = -dx * sinA + dy * cosA;
        let c = 0;

        const dDome = Math.hypot(x / 51.0, (y + 4.6) / 48.5);
        const inDome = dDome <= 1.0 && (y <= 26.5 || x < 4.5);
        const inRear = x >= -52 && x <= -2 && y >= 11 && y <= 39 && Math.hypot((x + 26.5) / 25.8, (y - 11.5) / 28.0) <= 1.0;
        const inEar = x >= -30 && x <= 16 && y >= 18 && y <= 54 &&
          Math.hypot((x + 7.0) / 23.6, (y - 23.0) / 31.2) <= 1.0 &&
          !(x > 5.8 && y > 41.5 && Math.hypot(x - 5.8, y - 41.5) > 11.5);
        const inBrim = x >= 25.5 && x <= 75.5 && y >= 9.0 && y <= 29.0 &&
          y >= 8.8 + (x - 25.5) * 0.20 &&
          y <= 23.2 + (x - 25.5) * 0.10 - (x > 67 ? (x - 67) * 0.5 : 0);

        if (inDome || inRear || inEar || inBrim) {
          let v = 0.42;
          if (inBrim) {
            v = y < 15.6 + (x - 25.5) * 0.15 ? 0.62 : 0.20;
            if (x > 60 && y < 19.6) v = 0.80;
          } else {
            const nx = x / 51, ny = (y + 4.6) / 48.5;
            const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
            v = clamp(0.18 + nz * 0.36 - nx * 0.18 - ny * 0.20, 0.08, 0.72);
            if (inEar && y > 22) {
              const eD = Math.hypot(x + 7.0, y - 37.0);
              if (eD < 7.0) c = sampleR(padR, eD < 4.2 ? 0.18 : 0.72, sx, sy, 0.04);
              else if (Math.hypot((x + 7.0) / 23.6, (y - 23.0) / 31.2) > 0.86) v = 0.14;
              else v = x < -9 ? 0.52 : 0.34;
            }
            if (Math.abs(x - 26.5) < 2.2 && y >= 7 && y <= 23) v = 0.16;
            if (Math.hypot(x + 2.5, y + 39) < 3.2 || Math.hypot(x + 21, y + 34.5) < 3.0) v = 0.10;
          }
          if (!c) {
            const sd = (x + y * 0.48) - shineX;
            if (Math.abs(sd) < 4.6) v = 1.0;
            else if (Math.abs(sd) < 10.6) v = Math.max(v, 0.82);
            else if (Math.abs(sd) < 16.5) v = Math.max(v, 0.62);
            c = sampleR(navyR, v, sx, sy, 0.06);
          }
        } else if (x >= 25.5 && x <= 44 && y >= 24 && y <= 30 && y <= 26 + (44 - x) * 0.16) {
          c = padR[0];
        }

        if (c) { occ[sy * size + sx] = 1; col[sy * size + sx] = c; }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 110 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return catcherhelmet_hi;
},
function(){
const cricketbat_hi = (() => {
  // クリケットバット　12fps・48コマ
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

  const woodR = makeRamp(["#593218", "#8f5829", "#c2864a", "#e0b274", "#f5d7a6", "#fff2d1", "#ffffff"], 14);
  const gripR = makeRamp(["#103780", "#1e6ec9", "#52b6f5", "#b8e6ff", "#ecf8ff"], 10);
  const outD = hex("#211614"), outM = hex("#523626"), outL = hex("#8a6242");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let swing = 0;
    if (u < 0.30) swing = -0.22 * Math.sin((u / 0.30) * Math.PI * 0.5);
    else if (u < 0.62) swing = -0.22 + 0.52 * Math.sin(((u - 0.30) / 0.32) * Math.PI * 0.5);
    else swing = 0.30 * (1 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5));
    if (t === 0) swing = 0.16;

    const pivX = 36, pivY = 36;
    const ang = 0.72 + swing;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    occ.fill(0);
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - pivY;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -7 || lx > 130) continue;

        let c = 0;
        if (lx <= 44.5) {
          const rG = lx < 1.5 ? 7.4 : 6.6;
          if (Math.abs(ly) <= rG) {
            if (lx > 40.0) c = woodR[1];
            else {
              const ring = Math.sin(lx * 1.1) * 0.12;
              c = sampleR(gripR, 0.62 - (ly / rG) * 0.40 + ring, sx, sy, 0.05);
            }
          }
        } else if (lx < 57.0) {
          const u2 = (lx - 44.5) / 12.5;
          const hw = 6.8 + u2 * 13.8;
          if (Math.abs(ly) <= hw) {
            let v = 0.68 - (ly / hw) * 0.34;
            if (Math.abs(ly) < (1 - u2) * 6.8 + 1.4) v = 0.18;
            c = sampleR(woodR, v, sx, sy, 0.05);
          }
        } else {
          let hw = 20.6;
          if (lx > 116) {
            const u2 = (lx - 116) / 14;
            hw = 20.6 * Math.sqrt(Math.max(0, 1 - u2 * u2 * 0.82));
          }
          if (Math.abs(ly) <= hw) {
            let v = ly < 0 ? 0.72 : 0.44;
            if (ly > hw - 4.4 || lx > 125.5) v = 0.16;
            else if (ly < -hw + 4.0) v = 0.90;
            else if (Math.abs(ly) < 2.8) v = 0.92; // raised spine ridge
            const grain = Math.sin(ly * 0.72 + Math.sin(lx * 0.11) * 0.8) * 0.08;
            v += grain;
            const sd = (lx - 60) - (swing * 80 + 36);
            if (Math.abs(sd) < 4.8 && ly < hw - 5.0) v = 0.99;
            c = sampleR(woodR, v, sx, sy, 0.06);
          }
        }
        if (c) { occ[sy * size + sx] = 1; col[sy * size + sx] = c; }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 112 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cricketbat_hi;
}
]);
