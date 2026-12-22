window.pixelBatch("3411-mono",[
function(){
const orbital_repair_pod_mono = (() => {
  // 軌道作業ポッド 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawBeam(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          setPx(px, py, shadeFn(px, py, dx, dy), lid);
        }
      }
    }
  }
  function drawArm(sx, sy, ext, lower, oy, baseLid) {
    const ex = sx + 13 + ext * 2.1;
    const ey = sy + (lower ? 19 : -17) + oy;
    const wx = ex + 17 + ext * 2.1;
    const wy = sy + (lower ? 11 : -6) + oy;
    drawBeam(sx, sy + oy, ex, ey, 3.6, (x, y, dx, dy) => bd(x, y, dy < -1 ? 1.2 : dy > 1 ? 11.4 : lower ? 4.8 : 7.8), baseLid);
    drawBeam(ex, ey, wx, wy, 3.2, (x, y, dx, dy) => bd(x, y, dy < -1 ? 0.6 : dy > 1 ? 10.6 : lower ? 4.0 : 6.8), baseLid);
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25) setPx(ex + dx, ey + dy, bd(ex + dx, ey + dy, dx + dy < -1 ? 0.8 : 11.2), baseLid + 1);
    }
    const open = ext > 2 ? 4.5 : 2.2;
    drawBeam(wx, wy - 2, wx + 11, wy - open - 4, 1.8, (x, y) => bd(x, y, 1.5), baseLid + 1);
    drawBeam(wx, wy + 2, wx + 11, wy + open + 3, 1.8, (x, y) => bd(x, y, 9.8), baseLid + 1);
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 3.0);
    const extTop = Math.round(Math.sin(phase * 2) * 2.5 + 2.0);
    const extBot = Math.round(Math.sin(phase * 2 + Math.PI) * 2.5 + 2.0);
    const puffTop = t % 12 < 5;
    const puffBot = (t + 6) % 12 < 5;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Alternating rear attitude thruster puffs
    if (puffTop) {
      for (let i = 0; i < 6; i++) {
        const px = 22 - i * 1.4, py = 47 + oy - i * 2.2;
        setGlow(px, py, 1); setGlow(px - 1, py, 2); setGlow(px + 1, py, 2);
      }
    }
    if (puffBot) {
      for (let i = 0; i < 6; i++) {
        const px = 22 - i * 1.4, py = 104 + oy + i * 2.2;
        setGlow(px, py, 1); setGlow(px - 1, py, 2); setGlow(px + 1, py, 2);
      }
    }
    // Main rear hover puff plume
    for (let dy = -5; dy <= 5; dy++) {
      const len = 7 + ((t + Math.abs(dy)) % 2) * 4;
      for (let j = 0; j < len; j++) {
        if (Math.abs(dy) >= 4 && j > 3) continue;
        const dens = j < 2 ? 0.0 : j < 5 ? 5.2 : 12.2;
        setGlow(21 - j, 76 + oy + dy, bd(21 - j, 76 + oy + dy, dens));
        if (j === len - 1) setGlow(20 - j, 76 + oy + dy, 2);
      }
    }

    // Far (upper) manipulator arm extending & retracting
    drawArm(80, 62, extTop, false, oy, 1);

    // Rear thruster backpack & top/bottom attitude nozzles (part 3)
    for (let y = 55; y <= 98; y++) {
      for (let x = 23; x <= 42; x++) {
        let dens = 8.4;
        if (y < 64) dens = 2.4;
        else if (y > 90) dens = 13.0;
        if (x <= 25) dens = 15.2;
        if (y >= 74 && y <= 78) dens = 11.4; // red hazard stripe
        setPx(x, y + oy, bd(x, y + oy, dens), 3);
      }
    }
    for (const [ny, active] of [[49 + oy, puffTop], [100 + oy, puffBot]]) {
      for (let x = 25; x <= 34; x++) {
        setPx(x, ny, bd(x, ny, 4.2), 3);
        setPx(x, ny + 1, bd(x, ny + 1, 9.8), 3);
      }
      setPx(23, ny + (ny < 70 ? -2 : 2), active ? 1 : 2, 3);
      setPx(24, ny + (ny < 70 ? -2 : 2), active ? 1 : 2, 3);
    }

    // Big yellow spherical pod cabin (part 4)
    const cx = 65, cy = 76 + oy;
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 33.4) continue;
        let dens = 5.4;
        if (dx < -4 && dy < -7 && d < 25) dens = 0.0;
        else if (dy < 6 && dx < 12) dens = 2.4;
        else if (d > 27 && (dy > 4 || dx > 4)) dens = 11.4;
        else if (dy > 17 || dx > 17) dens = 9.2;
        // Bold dark red shoulder band
        if (Math.abs(dy + 19) <= 3 && Math.abs(dx) < 26) dens = 13.4;
        // Curved hull panel seam
        if (dx === -15 && dy > -22 && dy < 26) dens = 14.2;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 4);
      }
    }

    // Large domed circular front cockpit viewport
    const wx = 78, wy = 74 + oy;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx / 18.8, dy / 19.6);
        if (d > 1.0) continue;
        if (d >= 0.78) {
          setPx(wx + dx, wy + dy, bd(wx + dx, wy + dy, dy < -4 ? 1.0 : dy > 8 ? 13.0 : 6.8), 200);
        } else {
          // Deep convex curved glass with crisp white crescent reflection
          const arc = Math.hypot(dx + 5, dy + 6);
          const glare = (dx <= -2 && dy <= -2 && arc >= 2.2 && arc <= 7.8) || (dx === 4 && dy === 8);
          const band = (dx + dy < -6 && d < 0.72);
          setPx(wx + dx, wy + dy, glare ? 1 : band ? bd(wx + dx, wy + dy, 9.2) : 2, 200);
        }
      }
    }

    // Roof blinking work beacon stub
    const bOn = (t % 12) < 6;
    for (let x = 57; x <= 62; x++) setPx(x, 41 + oy, bd(x, 41 + oy, 5.2), 5);
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 5; dx++) {
      setPx(57 + dx, 37 + oy + dy, bOn ? 1 : 2, 5);
    }

    // Near (lower) manipulator arm extending opposite to upper arm
    drawArm(75, 93, extBot, true, oy, 6);

    flush();
    return canvas;
  };
})();
return orbital_repair_pod_mono;
},
function(){
const cryo_colony_ark_mono = (() => {
  // 恒星間移民船 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawRingHalf(cx, cy, rx, ry, thick, front, spinShift, lid) {
    if (!front) {
      // Three slender interior spokes rotating behind spine
      for (let s = 0; s < 3; s++) {
        const a = spinShift + (s * Math.PI * 2) / 3;
        const ex = cx + Math.cos(a) * (rx - 4);
        const ey = cy + Math.sin(a) * (ry - 4);
        if (ex > cx + 1) continue;
        const steps = Math.max(1, Math.ceil(Math.hypot(ex - cx, ey - cy)));
        for (let k = 0; k <= steps; k++) {
          const sx = cx + (ex - cx) * k / steps, sy = cy + (ey - cy) * k / steps;
          setPx(sx, sy, 1, lid); setPx(sx + 1, sy, 2, lid);
        }
      }
    }
    for (let dy = -ry - thick; dy <= ry + thick; dy++) {
      for (let dx = -rx - thick; dx <= rx + thick; dx++) {
        if (front && dx < 0) continue;
        if (!front && dx >= 0) continue;
        const dOuter = Math.hypot(dx / (rx + thick * 0.6), dy / (ry + thick));
        const dInner = Math.hypot(dx / Math.max(1, rx - thick * 0.5), dy / Math.max(1, ry - thick));
        if (dOuter > 1.0 || dInner < 1.0) continue;
        const ang = Math.atan2(dy / ry, dx / rx);
        const seg = (((ang + spinShift) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
        const isWin = Math.sin(seg * 6) > 0.25 && dInner > 1.18 && dOuter < 0.88;
        let dens = 2.0;
        if (dy < -ry * 0.45) dens = 0.0;
        else if (dy > ry * 0.45) dens = 5.4;
        else if (!front) dens = 4.6;
        if (Math.abs(Math.sin(seg * 3)) < 0.14) dens = 13.8; // structural rib
        if (isWin) dens = (Math.floor(seg * 3) % 2 === 0) ? 0.0 : 15.6;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid + (front ? 1 : 0));
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase) * 0.5 + 0.5;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Quietly pulsing main engine plume at rear left
    const fl = 13 + Math.round(pulse * 10);
    for (let j = 0; j < fl; j++) {
      const x = 31 - j;
      if (x < 7) break;
      const frac = j / Math.max(1, fl - 1);
      const hw = Math.max(1, Math.round(6.5 * (1 - frac * 0.68)));
      for (let dy = -hw - 1; dy <= hw + 1; dy++) {
        if (Math.abs(dy) === hw + 1) {
          if ((j + t) % 2 === 0 && frac < 0.85) setGlow(x, 78 + dy, 2);
          continue;
        }
        if (frac > 0.7 && ((j + dy + t) & 1)) continue;
        setGlow(x, 78 + dy, bd(x, 78 + dy, frac < 0.35 ? 0.0 : frac < 0.72 ? 3.8 : 9.4));
      }
    }

    // Back halves of BOTH huge rotating white habitat rings
    drawRingHalf(70, 78, 17, 46, 8, false, phase, 1);
    drawRingHalf(97, 78, 15, 36, 7, false, -phase + 0.7, 2);

    // Rear stabilizer fins & long silver central spine (part 4)
    for (let i = 0; i < 12; i++) {
      setPx(38 + i, 65 - Math.floor(i * 0.3), 1, 4);
      setPx(38 + i, 66 - Math.floor(i * 0.3), 2, 4);
      setPx(38 + i, 91 + Math.floor(i * 0.3), 2, 4);
      setPx(38 + i, 92 + Math.floor(i * 0.3), 2, 4);
    }
    for (let x = 31; x <= 140; x++) {
      let hw = 6;
      if (x < 41) hw = 10 - Math.floor((x - 31) * 0.4);
      else if (x >= 60 && x <= 80) hw = 8;
      else if (x >= 89 && x <= 105) hw = 8;
      else if (x > 120) hw = Math.max(0, Math.round(8 * (1 - (x - 120) / 21)));
      for (let dy = -hw; dy <= hw; dy++) {
        let dens = 5.4;
        if (dy <= -hw + 1) dens = 0.0;
        else if (dy <= -hw + 3) dens = 1.6;
        else if (dy >= hw - 2) dens = 13.0;
        if (x <= 32) dens = 0.0;
        if ((x === 49 || x === 84 || x === 114) && Math.abs(dy) < hw) dens = 14.5;
        if (x >= 120 && x <= 128 && Math.abs(dy) <= 1) dens = 0.0;
        setPx(x, 78 + dy, bd(x, 78 + dy, dens), 4);
      }
    }

    // Front halves of BOTH rotating white habitat rings wrapping spine
    drawRingHalf(70, 78, 17, 46, 8, true, phase, 5);
    drawRingHalf(97, 78, 15, 36, 7, true, -phase + 0.7, 7);

    flush();
    return canvas;
  };
})();
return cryo_colony_ark_mono;
},
function(){
const cyber_sky_tram_mono = (() => {
  // 未来空中トラム 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase * 2) * 2.5);
    const flow = (t * 4) % 24;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Flowing magnetic light streaks streaming backwards underneath tram
    for (let x = 14; x <= 134; x++) {
      const k = (x + flow * 2) % 24;
      if (k < 13) {
        setGlow(x, 108 + oy, k < 10 ? 1 : 2);
        setGlow(x, 109 + oy, 2);
      }
      if (k >= 6 && k < 13) {
        setGlow(x, 113 + oy, 2);
        setGlow(x, 112 + oy, 1);
      }
    }

    // Top magnetic guide fin clamp (part 1)
    for (let x = 47; x <= 106; x++) {
      setPx(x, 45 + oy, bd(x, 45 + oy, x < 72 ? 0.0 : 3.2), 1);
      setPx(x, 47 + oy, bd(x, 47 + oy, 8.8), 1);
      const hot = ((x + flow) % 16) < 5;
      setPx(x, 40 + oy, hot ? 1 : bd(x, 40 + oy, 5.4), 1);
      setPx(x, 42 + oy, 1, 1);
      setPx(x, 43 + oy, 2, 1);
    }
    for (const sx of [53, 99]) {
      for (let y = 48; y <= 53; y++) {
        setPx(sx, y + oy, 1, 1); setPx(sx + 1, y + oy, 1, 1);
        setPx(sx + 2, y + oy, 2, 1); setPx(sx + 3, y + oy, 2, 1);
      }
    }

    // Streamlined panoramic glass tram cabin (part 2)
    for (let y = 53; y <= 97; y++) {
      let xL = 21, xR = 135;
      if (y < 55) { xL = 31; xR = 120; }
      else if (y < 57) { xL = 26; xR = 126; }
      else if (y < 59) { xL = 23; xR = 131; }
      else if (y > 90) {
        const d = (y - 90) * 1.4;
        xL = Math.round(21 + d); xR = Math.round(135 - d);
      }
      for (let x = xL; x <= xR; x++) {
        if (y <= 59) {
          setPx(x, y + oy, bd(x, y + oy, y <= 55 ? 0.0 : x < 92 ? 2.4 : 5.4), 2);
        } else if (y >= 88) {
          setPx(x, y + oy, bd(x, y + oy, y <= 90 ? 3.2 : y <= 92 ? 9.2 : 14.2), 2);
        } else if (x <= 26 || x >= 130) {
          setPx(x, y + oy, bd(x, y + oy, x <= 26 ? 4.8 : 2.0), 2);
        } else if (x === 50 || x === 51 || x === 78 || x === 79 || x === 106 || x === 107) {
          setPx(x, y + oy, 2, 200);
        } else {
          // Warm interior cabin glow with crisp seats & diagonal glass sheen
          const warmFlick = Math.sin(phase + x * 0.08) * 0.5 + 0.5;
          let dens = 2.0;
          if (y <= 64) dens = 5.4;
          else if (y >= 82) dens = 6.2;
          else if (y >= 69 && y <= 78) dens = warmFlick > 0.35 ? 0.0 : 1.6;
          // Seat silhouettes inside bays
          if (y >= 75 && y <= 85 && ((x % 28 >= 10 && x % 28 <= 14))) dens = 14.2;
          // Crisp diagonal glass glare streak
          const diag = (x - 28 + (y - 60)) % 28;
          if (diag >= 5 && diag <= 7 && y < 80) dens = 0.0;
          setPx(x, y + oy, bd(x, y + oy, dens), 2);
        }
      }
    }

    // Bottom magnetic levitation emitter pad strip
    for (let x = 32; x <= 125; x++) {
      const hot = ((x + flow * 2) % 20) < 6;
      setPx(x, 98 + oy, hot ? 1 : bd(x, 98 + oy, 4.4), 3);
      setPx(x, 99 + oy, hot ? 1 : bd(x, 99 + oy, 7.8), 3);
      setPx(x, 100 + oy, 2, 3);
    }

    // Nose headlight slit & warm tail edge
    for (let dx = 0; dx < 5; dx++) setPx(130 + dx, 82 + oy, 1, 200), setPx(130 + dx, 83 + oy, 1, 200);
    setPx(22, 82 + oy, 1, 200); setPx(22, 83 + oy, 1, 200); setPx(22, 84 + oy, 1, 200);

    flush();
    return canvas;
  };
})();
return cyber_sky_tram_mono;
},
function(){
const heavy_loader_mech_mono = (() => {
  // 重機パワーローダー 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawBeam(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          setPx(px, py, shadeFn(px, py, dx, dy), lid);
        }
      }
    }
  }
  function drawClawArm(sx, sy, jawOpen, front, oy, lid) {
    const bx = sx + (front ? 24 : 28);
    const by = sy + (front ? 20 : 8) + oy;
    drawBeam(sx, sy + oy, bx, by, 5.2, (x, y, dx, dy) => bd(x, y, dy < -2 ? (front ? 1.2 : 5.4) : dy > 2 ? 12.2 : front ? 5.4 : 8.8), lid);
    // Hydraulic chrome piston rod above boom
    drawBeam(sx - 3, sy - 6 + oy, bx - 3, by - 6, 1.4, () => 1, lid);
    const wx = bx + 22, wy = by - 4;
    drawBeam(bx, by, wx, wy, 4.8, (x, y, dx, dy) => bd(x, y, dy < -2 ? 0.5 : dy > 2 ? 11.4 : front ? 4.2 : 7.8), lid);
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25) setPx(bx + dx, by + dy, bd(bx + dx, by + dy, dx + dy < -1 ? 1.0 : 12.2), lid + 1);
    }
    const sep = 4 + jawOpen * 2;
    drawBeam(wx + 4, wy - 2, wx + 16, wy - sep - 6, 2.4, (x, y) => bd(x, y, 2.4), lid + 1);
    drawBeam(wx + 16, wy - sep - 6, wx + 24, wy - sep, 2.2, (x, y) => bd(x, y, 1.4), lid + 1);
    drawBeam(wx + 4, wy + 4, wx + 16, wy + sep + 6, 2.4, (x, y) => bd(x, y, 10.6), lid + 1);
    drawBeam(wx + 16, wy + sep + 6, wx + 24, wy + sep, 2.2, (x, y) => bd(x, y, 8.8), lid + 1);
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jaw = Math.round((Math.sin(phase * 2) * 0.5 + 0.5) * 4);
    const oy = jaw > 2 ? 2 : 0;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Far mechanical leg (part 1)
    drawBeam(56, 86 + oy, 68, 107, 5.2, (x, y) => bd(x, y, 12.0), 1);
    drawBeam(68, 107, 60, 126, 5.2, (x, y) => bd(x, y, 12.0), 1);
    for (let y = 124; y <= 130; y++) for (let x = 51; x <= 81; x++) {
      setPx(x, y, bd(x, y, y >= 127 ? 15.6 : 11.4), 1);
    }

    // Far hydraulic pincer arm
    drawClawArm(68, 52, jaw, false, oy, 2);

    // Rear industrial counterweight powerpack & exhaust pipes (part 4)
    for (let y = 43; y <= 89; y++) {
      for (let x = 25; x <= 46; x++) {
        let dens = 5.4;
        if (y < 51) dens = 2.0;
        else if (y > 80) dens = 11.4;
        if (x <= 28) dens = 11.4;
        if (y >= 70 && y <= 76) dens = (((x + y) >> 2) & 1) ? 0.5 : 15.8;
        setPx(x, y + oy, bd(x, y + oy, dens), 4);
      }
    }
    for (let y = 28; y <= 43; y++) {
      setPx(29, y + oy, 1, 4); setPx(30, y + oy, 1, 4); setPx(31, y + oy, 2, 4);
      setPx(37, y + oy, 1, 4); setPx(38, y + oy, 2, 4); setPx(39, y + oy, 2, 4);
    }

    // Open yellow steel roll-cage mech cabin (empty inside)
    for (let x = 46; x <= 74; x++) {
      for (let y = 33; y <= 39; y++) setPx(x, y + oy, bd(x, y + oy, y <= 34 ? 0.0 : 4.2), 5);
      for (let y = 81; y <= 90; y++) setPx(x, y + oy, bd(x, y + oy, y >= 87 ? 11.4 : 5.4), 5);
    }
    for (let y = 39; y <= 81; y++) for (let x = 46; x <= 51; x++) setPx(x, y + oy, bd(x, y + oy, 5.4), 5);
    drawBeam(72, 35 + oy, 80, 59 + oy, 2.2, (x, y) => bd(x, y, 2.4), 5);
    drawBeam(80, 59 + oy, 72, 84 + oy, 2.2, (x, y) => bd(x, y, 5.4), 5);
    // Empty operator seat silhouette
    drawBeam(55, 42 + oy, 55, 79 + oy, 1.5, () => 2, 5);
    drawBeam(55, 77 + oy, 68, 77 + oy, 2.2, () => 2, 5);

    // Shoulder blinking rotating warning beacon
    const bOn = (t % 8) < 4;
    for (let x = 52; x <= 62; x++) setPx(x, 31 + oy, 2, 6);
    for (let dy = 0; dy < 6; dy++) for (let dx = 0; dx < 7; dx++) {
      setPx(54 + dx, 25 + oy + dy, bOn ? 1 : bd(54 + dx, 25 + oy + dy, 9.8), 6);
    }
    if (bOn) {
      for (const [rx, ry] of [[-7, 2], [13, 2], [3, -6], [-4, -4], [10, -4]]) {
        setGlow(54 + rx, 26 + oy + ry, 2);
      }
    }

    // Sturdy near bipedal loader leg with chrome piston & armored foot
    drawBeam(50, 86 + oy, 40, 107, 5.6, (x, y, dx, dy) => bd(x, y, dx < -2 ? 0.5 : 5.4), 7);
    drawBeam(40, 107, 52, 125, 5.6, (x, y, dx, dy) => bd(x, y, dx < -2 ? 0.5 : 4.2), 7);
    drawBeam(54, 98 + oy, 46, 113, 1.6, () => 1, 8);
    for (let y = 123; y <= 130; y++) for (let x = 33; x <= 71; x++) {
      let dens = y <= 124 ? 0.5 : y >= 128 ? 15.6 : 6.2;
      setPx(x, y, bd(x, y, dens), 8);
    }

    // Near foreground heavy hydraulic claw arm
    drawClawArm(57, 60, jaw, true, oy, 9);

    flush();
    return canvas;
  };
})();
return heavy_loader_mech_mono;
},
function(){
const recon_hover_drone_mono = (() => {
  // 偵察ホバー機 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawDuctFan(cx, cy, rx, ry, t, shift, lid) {
    // Underside pale-blue thrust shimmer
    for (let j = 0; j < 9; j++) {
      const hw = Math.max(4, Math.round(rx * (0.76 - j * 0.07)));
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        if (Math.abs(dx) === hw + 1) {
          if ((j + t + shift) % 2 === 0 && j < 8) setGlow(cx + dx, cy + ry + 3 + j, 2);
          continue;
        }
        if (j >= 5 && ((dx + j + t + shift) & 1)) continue;
        setGlow(cx + dx, cy + ry + 3 + j, bd(cx + dx, cy + ry + 3 + j, j < 2 ? 0.0 : j < 5 ? 4.4 : 10.2));
      }
    }
    // Matte-black shrouded duct ring with spinning bright blades inside
    for (let dy = -ry - 5; dy <= ry + 5; dy++) {
      for (let dx = -rx - 5; dx <= rx + 5; dx++) {
        const dOut = Math.hypot(dx / (rx + 5), dy / (ry + 5));
        const dIn = Math.hypot(dx / rx, dy / ry);
        if (dOut > 1.0) continue;
        if (dIn < 1.0) {
          const ang = Math.atan2(dy / ry, dx / rx) + (t / N) * Math.PI * 8 + shift;
          const blade = Math.sin(ang * 3);
          const dens = blade > 0.35 ? 0.0 : blade > -0.25 ? 4.8 : 11.4;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
        } else {
          let dens = 14.2;
          if (dy < -ry * 0.45) dens = 1.6;
          else if (dy < 2) dens = 8.4;
          else if (dy > ry * 0.5) dens = 15.6;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 3.0);
    const lookX = Math.round(Math.sin(phase) * 7.5);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Thin twin dorsal radio antennae in glow buffer for razor-sharp thinness
    for (let y = 33; y <= 40; y++) {
      setGlow(65, y + oy, 2); setGlow(66, y + oy, 2);
      if (y >= 35) { setGlow(91, y + oy, 2); setGlow(92, y + oy, 2); }
    }

    // Back center duct fan lobe (part 1)
    drawDuctFan(78, 46 + oy, 17, 10, t, 0, 1);

    // Matte-black tri-lobe disc connecting arms (part 2)
    for (let y = 52; y <= 82; y++) {
      for (let x = 34; x <= 122; x++) {
        if (Math.hypot((x - 78) / 46, (y - 71) / 21) > 1.04) continue;
        let dens = 13.0;
        if (y < 59) dens = 2.0;
        else if (y < 65) dens = 7.8;
        else if (y > 76) dens = 15.6;
        if (Math.abs(x - 78) === 13 && y > 56 && y < 78) dens = 15.8;
        setPx(x, y + oy, bd(x, y + oy, dens), 2);
      }
    }

    // Left and right front duct fan lobes (3 total)
    drawDuctFan(40, 73 + oy, 19, 11, t, 1, 3);
    drawDuctFan(116, 73 + oy, 19, 11, t, 2, 4);

    // Central armored dome chassis cap (part 5)
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const d = Math.hypot(dx / 25, dy / 14.5);
        if (d > 1.0) continue;
        let dens = 11.4;
        if (dy < -7 && dx < 8) dens = 0.6;
        else if (dy < -1) dens = 6.8;
        else if (dy > 8 || dx > 12) dens = 15.2;
        if (dy === 2 && ((Math.abs(dx) >= 13 && Math.abs(dx) <= 17))) dens = 0.0;
        setPx(78 + dx, 66 + oy + dy, bd(78 + dx, 66 + oy + dy, dens), 5);
      }
    }
    // Suspension yoke under dome holding optical orb
    for (let x = 66; x <= 90; x++) {
      setPx(x, 81 + oy, bd(x, 81 + oy, x < 76 ? 4.2 : 14.2), 5);
      setPx(x, 83 + oy, bd(x, 83 + oy, 11.4), 5);
    }

    // Hanging optical sensor sphere panning left/right (part 6)
    const sx = 78, sy = 100 + oy;
    for (let dy = -17; dy <= 17; dy++) for (let dx = -17; dx <= 17; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 17.2) continue;
      let dens = 14.8;
      if (dy < -4 && dx < 5 && d < 14) dens = 4.2;
      else if (d < 13 && dy < 6) dens = 10.6;
      if (Math.abs(dy) === 12 && Math.abs(dx) < 13) dens = 16.0;
      setPx(sx + dx, sy + dy, bd(sx + dx, sy + dy, dens), 6);
    }
    // Panning bright optical camera eye with piercing glare
    const ex = sx + lookX;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 9.0) continue;
      if (d >= 7.0) setPx(ex + dx, sy + dy, bd(ex + dx, sy + dy, 3.2), 200);
      else if (d >= 4.2) setPx(ex + dx, sy + dy, 2, 200);
      else setPx(ex + dx, sy + dy, (dx <= 0 && dy <= 0) ? 1 : bd(ex + dx, sy + dy, 8.8), 200);
    }
    setPx(ex - 2, sy - 2, 1, 200); setPx(ex - 1, sy - 2, 1, 200);

    flush();
    return canvas;
  };
})();
return recon_hover_drone_mono;
},
function(){
const hyperloop_capsule_mono = (() => {
  // 真空チューブ車両 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ox = (t % 3 === 0) ? 2 : 0;
    const oy = (t % 4 === 0) ? -2 : 0;
    const streak = (t * 8) % 42;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Slipstream speed lines trailing left (razor-sharp 1-bit strokes)
    for (const [sy, len, off] of [[57, 19, 0], [78, 22, 7], [97, 16, 13]]) {
      const k = (t * 6 + off * 2) % 22;
      const sx = 28 - k;
      for (let i = 0; i < Math.min(len, sx - 8); i++) {
        if (i > 9 && (i % 3 === 0)) continue;
        setGlow(sx - i, sy + oy, 2);
        if (i < 5) setGlow(sx - i, sy - 1 + oy, 1);
      }
    }

    // Streamlined bullet-shaped silver & cyan hyperloop capsule (part 1)
    for (let x = 27; x <= 138; x++) {
      let yTop = 57, yBot = 97;
      if (x < 40) {
        const u = (40 - x) / 13;
        yTop = Math.round(57 + u * u * 6.5);
        yBot = Math.round(97 - u * u * 6.5);
      } else if (x > 98) {
        const u = (x - 98) / 40;
        yTop = Math.round(57 + Math.pow(u, 1.55) * 23);
        yBot = Math.round(97 - Math.pow(u, 2.0) * 14.5);
      }
      for (let y = yTop; y <= yBot; y++) {
        let dens = 4.2;
        if (y <= yTop + 3) dens = 0.0;
        else if (y <= yTop + 9) dens = 1.6;
        else if (y >= yBot - 3) dens = 14.2;
        else if (y >= yBot - 7) dens = 9.4;
        // Aerodynamic bright accent racing stripe curving toward bullet tip
        if (y >= yBot - 11 && y <= yBot - 8 && x > 29 && x < 134) dens = y === yBot - 11 ? 0.0 : 5.4;
        // Hull door panel seams
        if ((x === 49 || x === 76 || x === 102) && y > yTop + 2 && y < yBot - 4) dens = 13.8;
        setPx(x + ox, y + oy, bd(x + ox, y + oy, dens), 1);
      }
    }

    // Narrow glowing side pane ribbon with light pulse shooting front-to-back
    for (let x = 35; x <= 122; x++) {
      const yW = x <= 102 ? 73 : 73 + Math.floor((x - 102) * 0.25);
      const dist = (x + streak) % 42;
      const lit = dist < 10;
      const rim = x === 62 || x === 63 || x === 89 || x === 90;
      for (let dy = 0; dy < 5; dy++) {
        if (rim) setPx(x + ox, yW + dy + oy, 2, 200);
        else if (dy === 0 || dy === 4) setPx(x + ox, yW + dy + oy, 2, 200);
        else setPx(x + ox, yW + dy + oy, lit ? 1 : bd(x, yW + dy, 12.2), 200);
      }
    }

    // Dark front cockpit slit wrapping bullet nose
    for (let x = 109; x <= 128; x++) {
      const yt = 63 + Math.floor((x - 109) * 0.45);
      setPx(x + ox, yt + oy, 2, 200);
      setPx(x + ox, yt + 1 + oy, x < 120 ? 1 : 2, 200);
      setPx(x + ox, yt + 2 + oy, x < 116 ? 1 : 2, 200);
      setPx(x + ox, yt + 3 + oy, 2, 200);
    }

    // Rear thruster end-cap
    for (let y = 64; y <= 90; y++) {
      setPx(27 + ox, y + oy, y < 72 ? 1 : 2, 200);
      setPx(28 + ox, y + oy, bd(28, y, y < 74 ? 3.2 : 12.2), 200);
    }

    // Underside maglev glide shimmer strip
    for (let x = 44; x <= 96; x++) {
      const hot = ((x + streak) % 16) < 6;
      setGlow(x + ox, 101 + oy, hot ? 1 : 2);
      setGlow(x + ox, 102 + oy, 2);
    }

    flush();
    return canvas;
  };
})();
return hyperloop_capsule_mono;
},
function(){
const exo_sub_explorer_mono = (() => {
  // 氷海惑星探査艇 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 2.5);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Dithered forward searchlight cone shining right
    const beamLen = 19 + Math.round(Math.sin(phase * 2) * 2.5);
    for (let j = 0; j < beamLen; j++) {
      const x = 119 + j;
      if (x >= S - 8) break;
      const hw = 2 + Math.floor(j * 0.48);
      for (let dy = -hw - 1; dy <= hw + 1; dy++) {
        if (Math.abs(dy) === hw + 1) {
          if ((j + t) % 2 === 0) setGlow(x, 80 + oy + dy, 2);
          continue;
        }
        if (j > 5 && ((x + dy + (t >> 1)) & 1)) continue;
        if (j > 13 && ((x + dy * 2) % 3 !== 0)) continue;
        setGlow(x, 80 + oy + dy, j < 7 ? 1 : 2);
      }
    }

    // Trailing wake bubbles left of tail
    const bShift = (t * 4) % 16;
    for (let i = 0; i < 3; i++) {
      const bx = 22 - ((bShift + i * 4) % 8);
      const by = 74 + i * 5 + oy + ((t + i) % 2);
      if (bx >= 10) {
        setGlow(bx, by, 1); setGlow(bx - 1, by, 2); setGlow(bx + 1, by, 2);
        setGlow(bx, by - 1, 2); setGlow(bx, by + 1, 2);
      }
    }

    // Triple rear rotating propulsion rings
    for (let r = 0; r < 3; r++) {
      const rx = 26 + r * 8;
      const hotPos = Math.round(Math.sin(phase * 2 + r * 2.1) * 10);
      for (let dy = -15; dy <= 15; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const isHot = Math.abs(dy - hotPos) <= 4;
          setPx(rx + dx, 78 + oy + dy, isHot ? 1 : bd(rx + dx, 78 + oy + dy, Math.abs(dy) > 10 ? 13.5 : 7.8), 1 + r);
        }
      }
    }

    // Dorsal and ventral sharp blue sensor fins (part 4)
    for (let y = 44; y <= 61; y++) {
      const k = (y - 44) / 17;
      const xL = Math.round(52 + (1 - k) * 8);
      const xR = Math.round(79 - (1 - k) * 13);
      for (let x = xL; x <= xR; x++) {
        setPx(x, y + oy, bd(x, y + oy, x <= xL + 4 ? 3.2 : y > 55 ? 13.0 : 8.4), 4);
      }
    }
    for (let y = 95; y <= 110; y++) {
      const k = (y - 95) / 15;
      const xL = Math.round(54 + k * 8);
      const xR = Math.round(79 - k * 11);
      for (let x = xL; x <= xR; x++) {
        setPx(x, y + oy, bd(x, y + oy, x <= xL + 4 ? 5.4 : 12.2), 4);
      }
    }

    // Sharp white & orange torpedo-shaped ice-ocean explorer hull (part 5)
    for (let x = 44; x <= 121; x++) {
      let hw;
      if (x < 60) hw = Math.round(19 - (60 - x) * 0.52);
      else if (x <= 94) hw = 19;
      else {
        const u = (x - 94) / 27;
        hw = Math.max(2, Math.round(19 * Math.sqrt(Math.max(0, 1 - u * u))));
      }
      for (let dy = -hw; dy <= hw; dy++) {
        const isOrange = (x >= 60 && x <= 81) || (x >= 48 && x <= 53);
        let dens = isOrange
          ? (dy <= -hw + 4 ? 2.4 : dy >= hw - 4 ? 12.2 : 7.8)
          : (dy <= -hw + 3 ? 0.0 : dy <= -hw + 7 ? 1.6 : dy >= hw - 4 ? 6.2 : 2.6);
        if (x === 60 || x === 81) dens = 15.2;
        setPx(x, 78 + oy + dy, bd(x, 78 + oy + dy, dens), 5);
      }
    }

    // Domed forward observation bubble canopy
    for (let dy = -10; dy <= 9; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 9.8) continue;
      const glare = (dx <= -1 && dy <= -1 && Math.hypot(dx + 3, dy + 3) < 4.5);
      setPx(100 + dx, 76 + oy + dy, glare ? 1 : (d > 8.2 ? 1 : 2), 200);
    }
    // Searchlight lens & dorsal blinking beacon
    for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
      setPx(119 + dx, 79 + oy + dy, 1, 200);
    }
    const bOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(58 + dx, 42 + oy + dy, bOn ? 1 : 2, 6);
    }
    // Side diving fin stub
    for (let x = 67; x <= 85; x++) {
      setPx(x, 80 + oy, 1, 200); setPx(x, 81 + oy, bd(x, 81, 8.4), 200);
      setPx(x, 82 + oy, 2, 200);
    }

    flush();
    return canvas;
  };
})();
return exo_sub_explorer_mono;
},
function(){
const space_elevator_car_mono = (() => {
  // 軌道昇降キャビン 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const travel = Math.round(Math.sin(phase) * 14.0);
    const cy = 78 + travel;
    const magTop = (t % 12) < 6;
    const magBot = !magTop;
    const scroll = t % 12;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Tall vertical silver guide tether column piercing through center (part 1)
    for (let y = 13; y <= 142; y++) {
      for (let x = 69; x <= 87; x++) {
        let dens = 6.4;
        if (x <= 72) dens = 2.0;
        else if (x <= 75) dens = 0.0;
        else if (x >= 84) dens = 13.0;
        if ((y + scroll) % 12 === 0 && x >= 71 && x <= 85) dens = 15.6;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // Hexagonal white pressurized elevator cabin gliding smoothly (part 2)
    for (let dy = -34; dy <= 34; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 15 ? 36 : Math.max(15, 36 - (ad - 15) * 1.12);
      const xL = Math.round(78 - hw), xR = Math.round(78 + hw);
      for (let x = xL; x <= xR; x++) {
        let dens = 1.4;
        if (dy <= -23 || (dy < -12 && x < 78)) dens = 0.0;
        else if (dy >= 21 || x >= xR - 4) dens = 6.2;
        if (Math.abs(x - 78) === 23) dens = x < 78 ? 0.0 : 9.8;
        if (Math.abs(dy) === 15) dens = 12.2;
        setPx(x, cy + dy, bd(x, cy + dy, dens), 2);
      }
    }

    // Center clamp channel where guide rail passes through cabin
    for (let dy = -34; dy <= 34; dy++) {
      for (let x = 67; x <= 89; x++) {
        if (Math.abs(dy) <= 23 && x >= 69 && x <= 87) {
          let dens = x <= 72 ? 2.0 : x <= 75 ? 0.0 : x >= 84 ? 13.0 : 6.4;
          if ((cy + dy + scroll) % 12 === 0 && x >= 71 && x <= 85) dens = 15.6;
          setPx(x, cy + dy, bd(x, cy + dy, dens), 200);
        } else if (x === 67 || x === 68 || x === 88 || x === 89) {
          setPx(x, cy + dy, 2, 200);
        }
      }
    }

    // Panoramic pressurized portholes left & right
    for (const wx0 of [49, 93]) {
      for (let dy = -10; dy <= 9; dy++) {
        for (let x = wx0; x <= wx0 + 13; x++) {
          if ((dy === -10 || dy === 9) && (x === wx0 || x === wx0 + 13)) continue;
          if (dy === -10 || dy === 9 || x === wx0 || x === wx0 + 13) { setPx(x, cy + dy, 2, 200); continue; }
          if (dy <= -4) setPx(x, cy + dy, (x <= wx0 + 5) ? 1 : bd(x, cy + dy, 6.2), 200);
          else if (dy >= 2) setPx(x, cy + dy, bd(x, cy + dy, 2.8), 200);
          else setPx(x, cy + dy, 2, 200);
        }
      }
    }

    // Upper & lower glowing magnetic clamp rings wrapping tether column
    for (const [ry, lit] of [[cy - 36, magTop], [cy + 35, magBot]]) {
      for (let dy = -3; dy <= 4; dy++) {
        for (let x = 59; x <= 97; x++) {
          if (dy <= -2 || dy >= 3) setPx(x, ry + dy, bd(x, ry + dy, x < 76 ? 1.6 : 12.2), 3);
          else setPx(x, ry + dy, lit ? 1 : bd(x, ry + dy, 9.2), 3);
        }
      }
    }

    // Subtle energy spark ticks flashing off active magnetic clamp
    const activeY = magTop ? cy - 43 : cy + 43;
    if (activeY >= 8 && activeY <= S - 9) {
      for (const dx of [-17, -10, 10, 17]) {
        setGlow(78 + dx, activeY, 2);
        setGlow(78 + dx, activeY + (magTop ? 1 : -1), 1);
      }
    }

    flush();
    return canvas;
  };
})();
return space_elevator_car_mono;
},
function(){
const holo_projector_pad_mono = (() => {
  // ホログラム投影機 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function isLand(lon, lat) {
    const l = ((lon % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (lat > 0.15 && lat < 0.85 && l > 0.4 && l < 1.9) return true;
    if (lat > -0.65 && lat < 0.25 && l > 0.8 && l < 1.55) return true;
    if (lat > 0.1 && lat < 0.78 && l > 3.5 && l < 4.7) return true;
    if (lat > -0.75 && lat < 0.05 && l > 4.2 && l < 4.9) return true;
    if (lat > -0.68 && lat < -0.22 && l > 2.3 && l < 3.0) return true;
    return false;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const scanY = 89 - Math.floor((t / N) * 78);
    const bob = Math.round(Math.sin(rot * 2) * 2.0);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Octagonal silver metallic projector base pad (part 1)
    for (let dy = -17; dy <= 23; dy++) {
      const y = 116 + dy;
      let rx = 53;
      if (dy < -8) rx = 38 + (dy + 17) * 1.65;
      else if (dy > 11) rx = 53 - (dy - 11) * 1.4;
      rx = Math.round(rx);
      for (let dx = -rx; dx <= rx; dx++) {
        let dens = 6.2;
        if (dy <= -8) {
          dens = Math.abs(dx) < rx - 6 ? 1.6 : 4.8;
          if (dy <= -15 && dx < 14) dens = 0.0;
          const ed = Math.hypot(dx / 26, (dy + 3) / 11);
          if (ed <= 1.0) dens = ed < 0.45 ? 0.0 : ed < 0.78 ? 5.2 : 15.0;
        } else if (dy <= 11) {
          dens = dx < -22 ? 2.4 : dx > 22 ? 12.2 : 7.0;
          if (dx === -25 || dx === 25) dens = 14.8;
          if (dy >= 2 && dy <= 4 && (Math.abs(dx) === 12 || Math.abs(dx) === 13 || Math.abs(dx) <= 2)) dens = 0.0;
        } else {
          dens = dy > 18 ? 15.6 : 12.6;
          if (dx < -22 && dy < 17) dens = 8.4;
        }
        setPx(78 + dx, y, bd(78 + dx, y, dens), 1);
      }
    }
    // Corner emitter fins
    for (const fx of [40, 116]) {
      for (let dy = -5; dy <= 0; dy++) {
        setPx(fx, 103 + dy, bd(fx, 103 + dy, 3.2), 2);
        setPx(fx + (fx < 78 ? 1 : -1), 103 + dy, 2, 2);
      }
      setPx(fx + (fx < 78 ? 2 : -2), 98, 1, 2);
    }

    // Projection light cone rays rising from emitter lens (stippled ink)
    for (let y = 84; y <= 106; y++) {
      const u = (106 - y) / 22;
      const hw = Math.round(21 + u * 15);
      for (let dx = -hw; dx <= hw; dx++) {
        if ((dx + y + t) % 3 === 0 && Math.abs(dx) > hw - 4) setGlow(78 + dx, y, 2);
        else if ((dx + y) % 4 === 0 && y > 96) setGlow(78 + dx, y, 1);
      }
    }

    // Rotating 3D wireframe + stippled holographic Earth globe
    const gx = 78, gy = 55 + bob, R = 34;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const dist2 = dx * dx + dy * dy;
        if (dist2 > R * R) continue;
        const z = Math.sqrt(Math.max(0, R * R - dist2));
        const lat = Math.asin(dy / R);
        const lon = Math.atan2(dx, z) + rot;
        const land = isLand(lon, lat);
        const isScan = Math.abs((gy + dy) - scanY) <= 1;
        const onGrid = (Math.abs(Math.sin(lat * 4)) < 0.08) || (Math.abs(Math.sin(lon * 4)) < 0.07);
        const onRim = dist2 > (R - 2.6) * (R - 2.6);
        if (onRim) { setGlow(gx + dx, gy + dy, 2); continue; }
        if (isScan) { setGlow(gx + dx, gy + dy, 1); continue; }
        if (onGrid) { setGlow(gx + dx, gy + dy, 2); continue; }
        if (land) {
          setGlow(gx + dx, gy + dy, bd(gx + dx, gy + dy, 10.6));
          continue;
        }
        // Subtle light halftone air fill so sphere feels solid yet translucent
        if (((dx + dy) & 3) === 0) setGlow(gx + dx, gy + dy, 1);
        else if (((dx & 3) === 2) && ((dy & 3) === 2)) setGlow(gx + dx, gy + dy, 2);
      }
    }
    // Crisp horizontal scanline bracket markers sweeping bottom->top
    if (scanY >= gy - R - 2 && scanY <= gy + R + 2) {
      const sHw = Math.round(Math.sqrt(Math.max(0, R * R - (scanY - gy) * (scanY - gy)))) + 5;
      for (let x = gx - sHw; x <= gx + sHw; x++) {
        if (Math.abs(x - gx) >= sHw - 4) setGlow(x, scanY, 2);
      }
      setGlow(gx - sHw - 1, scanY - 1, 2); setGlow(gx - sHw - 1, scanY + 1, 2);
      setGlow(gx + sHw + 1, scanY - 1, 2); setGlow(gx + sHw + 1, scanY + 1, 2);
    }

    flush();
    return canvas;
  };
})();
return holo_projector_pad_mono;
},
function(){
const cryo_sleep_pod_mono = (() => {
  // コールドスリープ装置 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = (t % 12) < 4;
    ink.fill(0); part.fill(0);

    // Resting capsule pedestal base (part 1)
    for (let y = 95; y <= 116; y++) {
      const hw = 53 - Math.max(0, y - 106) * 3.8;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        let dens = y < 101 ? 6.2 : y > 110 ? 15.2 : 11.4;
        if (x < 59 && y < 103) dens = 2.4;
        if (x === 46 || x === 110) dens = 14.5;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // Streamlined white & silver slanted cryo capsule body (part 2)
    for (let x = 21; x <= 135; x++) {
      const u = (x - 21) / 114;
      const midY = 74 + u * 17;
      const hw = u < 0.14 ? Math.round(27 * Math.sqrt(u / 0.14)) : u > 0.86 ? Math.round(25 * Math.sqrt((1 - u) / 0.14)) : 25;
      const yT = Math.round(midY - hw);
      const yB = Math.round(midY + hw * 0.85);
      for (let y = yT; y <= yB; y++) {
        let dens = 1.6;
        if (y <= yT + 4) dens = 0.0;
        else if (y >= yB - 6) dens = 11.4;
        else if (y >= yB - 12) dens = 4.6;
        if (x <= 38 || x >= 118) dens = y <= yT + 6 ? 2.4 : y >= yB - 6 ? 12.6 : 6.8;
        if (x === 40 || x === 116) dens = 15.8;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // Slanted transparent glass lid with swirling cold mist inside (empty)
    for (let x = 42; x <= 114; x++) {
      const u = (x - 21) / 114;
      const midY = 74 + u * 17;
      const yT = Math.round(midY - 21);
      const yB = Math.round(midY + 6);
      for (let y = yT; y <= yB; y++) {
        if (y <= yT + 1 || y >= yB - 1) { setPx(x, y, 2, 200); continue; }
        const w1 = Math.sin((x - 42) * 0.13 + phase) * 4.5;
        const w2 = Math.cos((x - 42) * 0.09 - phase) * 4.0;
        const dyRel = y - (midY - 6);
        let dens = 14.5;
        if (Math.abs(dyRel - w1) < 4.2) dens = 2.0;
        else if (Math.abs(dyRel + w2) < 3.6) dens = 6.2;
        else if (dyRel > 3.5) dens = 10.2;
        const diag = Math.floor(x + y * 1.15);
        if ((diag >= 118 && diag <= 121) || (diag >= 142 && diag <= 143)) dens = 0.0;
        setPx(x, y, bd(x, y, dens), 200);
      }
    }

    // Side vital monitor screen with scrolling heartbeat pulse
    for (let x = 51; x <= 84; x++) {
      const baseOff = Math.floor((x - 51) * 0.14);
      for (let y = 86; y <= 99; y++) {
        const sy = y + baseOff;
        if (y === 86 || y === 99 || x === 51 || x === 84) setPx(x, sy, 2, 200);
        else setPx(x, sy, 2, 200);
      }
    }
    const beatX = 53 + (t % 29);
    for (let x = 53; x <= 82; x++) {
      const sy = 93 + Math.floor((x - 51) * 0.14);
      const spike = (x === 65 || x === 66 ? -4 : x === 67 || x === 68 ? 2 : 0);
      const dist = Math.abs(x - beatX);
      if (dist <= 3) setPx(x, sy + spike, 1, 200), setPx(x, sy + spike - 1, 1, 200);
      else if (dist <= 6) setPx(x, sy + spike, bd(x, sy, 6.2), 200);
      else setPx(x, sy, 1, 200);
    }
    // Status bulb & thin cooling hose
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      setPx(33 + dx, 61 + dy, pulse ? 1 : 2, 200);
    }
    for (let x = 92; x <= 112; x++) {
      const hy = 99 + Math.floor((x - 92) * 0.1);
      setPx(x, hy, 1, 200); setPx(x, hy + 1, 2, 200);
    }

    flush();
    return canvas;
  };
})();
return cryo_sleep_pod_mono;
}
]);
