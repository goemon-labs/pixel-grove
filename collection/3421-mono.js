window.pixelBatch("3421-mono",[
function(){
const quantum_core_unit_mono = (() => {
  // 量子コンピュータ炉 1-bit木版調　12fps・24コマ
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
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Top wide steel ceiling mount flange plate (part 1)
    for (let dy = -6; dy <= 11; dy++) {
      const hw = dy < 0 ? 46 + dy * 2 : 46;
      for (let dx = -hw; dx <= hw; dx++) {
        const dens = dy < -2 ? 0.6 : dy < 4 ? 5.2 : dx < -16 ? 8.8 : 13.0;
        setPx(cx + dx, 25 + dy, bd(cx + dx, 25 + dy, dens), 1);
      }
    }
    for (const sx of [38, 118]) {
      for (let y = 36; y <= 40; y++) setPx(sx, y, 2, 1), setPx(sx + 1, y, 2, 1);
    }

    // Curved delicate gold cryogenic coaxial cooling loops flanking chandelier (glow layer keeps them razor-sharp)
    for (const [y0, y1, spread] of [[38, 63, 36], [63, 86, 28], [86, 108, 19]]) {
      const ym = (y0 + y1) / 2;
      for (let y = y0; y <= y1; y++) {
        const u = (y - ym) / ((y1 - y0) / 2);
        const arc = Math.round(spread + Math.sqrt(Math.max(0, 1 - u * u)) * 6.5);
        setGlow(cx - arc - 1, y, 2); setGlow(cx - arc, y, 1); setGlow(cx - arc + 1, y, 2);
        setGlow(cx + arc - 1, y, 2); setGlow(cx + arc, y, bd(cx + arc, y, 8.0)); setGlow(cx + arc + 1, y, 2);
      }
    }

    // Vertical brass suspension rods between tiers (part 2)
    for (const rx of [52, 65, 91, 104]) {
      const maxY = Math.abs(rx - cx) > 16 ? 82 : 106;
      for (let y = 36; y <= maxY; y++) {
        setPx(rx, y, rx < cx ? 1 : bd(rx, y, 8.4), 2);
        setPx(rx + 1, y, 2, 2);
      }
    }

    // Central dark black vertical quantum control cylinder inside cage (part 3)
    for (let y = 36; y <= 110; y++) {
      const hw = y > 97 ? 9 : 11;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 14.5;
        if (dx <= -6) dens = 3.2;
        else if (dx <= -3) dens = 8.4;
        if ((y >= 52 && y <= 54 || y >= 75 && y <= 77 || y >= 96 && y <= 98) && Math.abs(dx) <= 7) dens = 0.0;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // Four stepped golden chandelier cooling flange discs (parts 4..7)
    const tiers = [
      { y: 42, hw: 38, lid: 4 },
      { y: 63, hw: 34, lid: 5 },
      { y: 84, hw: 28, lid: 6 },
      { y: 103, hw: 21, lid: 7 }
    ];
    for (const tr of tiers) {
      for (let dy = -3; dy <= 5; dy++) {
        const w = tr.hw - (dy >= 4 ? 2 : 0);
        for (let dx = -w; dx <= w; dx++) {
          let dens = 6.2;
          if (dy <= -2) dens = dx < 8 ? 0.0 : 2.6;
          else if (dy <= 1) dens = dx < -8 ? 3.2 : dx > w - 8 ? 11.4 : 6.4;
          else dens = dx < -12 ? 7.8 : 12.2;
          if (dy === 0 && Math.abs(dx) % 12 === 0) dens = 0.0; // brass rivet glint
          setPx(cx + dx, tr.y + dy, bd(cx + dx, tr.y + dy, dens), tr.lid);
        }
      }
    }

    // Bottom quantum processor emitter tip (part 8)
    for (let y = 110; y <= 123; y++) {
      const hw = y < 118 ? 9 : 5;
      for (let dx = -hw; dx <= hw; dx++) {
        const dens = y >= 118 ? (pulse > 0.4 ? 0.0 : 4.2) : dx < 0 ? 3.0 : 11.4;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 8);
      }
    }

    // Pulsing glowing ring halo at bottom core tip
    const ringR = 11 + Math.round(pulse * 10);
    for (let dx = -ringR; dx <= ringR; dx++) {
      if (Math.abs(dx) >= ringR - 4) {
        setGlow(cx + dx, 123, 2);
        setGlow(cx + dx, 124, pulse > 0.45 ? 1 : 2);
        setGlow(cx + dx, 125, 2);
      } else if ((dx + t) & 1) {
        setGlow(cx + dx, 125, 2);
      }
    }
    setGlow(cx, 129, 2);
    if (pulse > 0.45) {
      setGlow(cx - 3, 127, 2); setGlow(cx + 3, 127, 2);
      setGlow(cx - 2, 127, 1); setGlow(cx + 2, 127, 1);
    }

    // Quantum light particles zipping up & down between gold tiers
    const particles = [
      { x: 55, dir: 1, off: 0 },
      { x: 101, dir: -1, off: 6 },
      { x: 67, dir: 1, off: 12 },
      { x: 89, dir: -1, off: 18 },
      { x: 47, dir: 1, off: 9 },
      { x: 109, dir: -1, off: 15 },
    ];
    for (const p of particles) {
      const span = 62;
      const u = ((t * 4 + p.off * 2) % span) / span;
      const py = p.dir > 0 ? Math.round(44 + u * span) : Math.round(106 - u * span);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
        setPx(p.x + dx, py + dy, (Math.abs(dy) === 2 || Math.abs(dx) === 1) ? 2 : 1, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return quantum_core_unit_mono;
},
function(){
const factory_robot_arm_mono = (() => {
  // 産業用ロボットアーム 1-bit木版調　12fps・24コマ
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
  function capsule(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          setPx(px, py, shadeFn(px, py, dx, dy, r), lid);
        }
      }
    }
  }
  function jointDisk(cx, cy, r, lid) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r + 0.2) continue;
      let dens = 13.8;
      if (d <= 3.2) dens = 0.0;
      else if (d <= r - 2.6) dens = dy < 0 ? 4.2 : 12.2;
      else dens = (dy < 0 && dx < 0) ? 2.4 : 15.6;
      setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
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
    const bend = Math.sin(phase) * 0.5 + 0.5;
    const sx = 51, sy = 97;
    const ex = Math.round(36 - bend * 6);
    const ey = Math.round(51 - bend * 8);
    const wx = Math.round(88 + bend * 12);
    const wy = Math.round(42 + bend * 25);
    const tx = wx + 19, ty = wy + 13;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Sturdy gray rotating pedestal base (part 1)
    for (let y = 108; y <= 127; y++) {
      const hw = y < 114 ? 23 : y < 122 ? 29 : 34;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 8.4;
        if (y < 112) dens = 2.0;
        else if (y >= 122) dens = 13.0;
        if (dx < -hw + 6 && y < 122) dens = 3.2;
        if (dx > hw - 6) dens = 13.8;
        if (y >= 116 && y <= 119) dens = (((dx + y + 40) >> 2) & 1) ? 1.0 : 15.8;
        setPx(51 + dx, y, bd(51 + dx, y, dens), 1);
      }
    }
    // Rotating turret yoke above pedestal
    for (let y = 90; y <= 108; y++) {
      for (let dx = -15; dx <= 15; dx++) {
        setPx(51 + dx, y, bd(51 + dx, y, dx < -4 ? 2.4 : dx > 6 ? 12.2 : 7.4), 1);
      }
    }

    // Draped flexible hydraulic cable behind elbow (crisp glow curve)
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const cx = sx - 13 + (ex - sx + 8) * u - Math.sin(u * Math.PI) * 11;
      const cy = sy - 8 + (ey - sy + 8) * u;
      setGlow(cx, cy, 2); setGlow(cx + 1, cy, 2); setGlow(cx, cy + 1, 2);
      setGlow(cx - 1, cy, 2); setGlow(cx + 2, cy, 2);
    }

    // Upper heavy orange arm link (part 2)
    capsule(sx, sy, ex, ey, 8.2, (x, y, dx, dy, r) => {
      if (dx < -r * 0.25 && dy < -r * 0.25) return bd(x, y, 0.4);
      if (dx > r * 0.35 || dy > r * 0.35) return bd(x, y, 12.2);
      return bd(x, y, 6.8);
    }, 2);

    // Lower orange forearm link (part 3)
    capsule(ex, ey, wx, wy, 7.0, (x, y, dx, dy, r) => {
      if (dy < -r * 0.3) return bd(x, y, 0.4);
      if (dy > r * 0.35) return bd(x, y, 11.4);
      return bd(x, y, 6.2);
    }, 3);

    // Chrome wrist head & blue welding torch nozzle (part 4)
    capsule(wx, wy, tx, ty, 4.5, (x, y, dx, dy, r) => bd(x, y, dy < -1 ? 0.0 : dy > 1.5 ? 11.8 : 4.2), 4);
    for (let dy = -1; dy <= 3; dy++) for (let dx = -1; dx <= 3; dx++) {
      setPx(tx + dx, ty + dy, (dx + dy < 2) ? 1 : 2, 200);
    }

    // Articulated steel joint caps covering seams cleanly (part 5)
    jointDisk(sx, sy, 8.5, 5);
    jointDisk(ex, ey, 7.5, 5);
    jointDisk(wx, wy, 6.0, 5);

    // Crisp radial welding spark burst once per loop
    if (t >= 4 && t <= 13) {
      const age = t - 4;
      const ox = tx + 5, oy = ty + 5;
      if (age < 7) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 3) setGlow(ox + dx, oy + dy, (Math.abs(dx) + Math.abs(dy) <= 1) ? 1 : 2);
        }
      }
      const rays = [[1, -1], [2, 0], [1, 1], [-1, 1], [0.5, -1.6], [1.6, 1.3], [-0.4, 1.8]];
      for (let i = 0; i < rays.length; i++) {
        const dist = age * 2.2 + (i % 2) * 2;
        if (dist > 17) continue;
        const px = Math.round(ox + rays[i][0] * dist);
        const py = Math.round(oy + rays[i][1] * dist + age * age * 0.12);
        if (px >= 8 && px <= S - 9 && py >= 8 && py <= S - 9) {
          setGlow(px, py, 2); setGlow(px + 1, py, 2);
          if (age < 5) { setGlow(px, py - 1, 1); setGlow(px, py + 1, 2); }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return factory_robot_arm_mono;
},
function(){
const ai_mainframe_core_mono = (() => {
  // AIコアユニット 1-bit木版調　12fps・24コマ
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
    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const pulseIdx = Math.floor(t / 2) % 12;
    const cx = 78, cy = 76;
    ink.fill(0); part.fill(0);

    // Tall obsidian hexagonal monolith prism chassis (part 1)
    for (let y = 16; y <= 138; y++) {
      let hw = 42;
      if (y <= 32) hw = 9 + Math.round((y - 16) * 2.06);
      else if (y >= 122) hw = 9 + Math.round((138 - y) * 2.06);
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 13.0;
        if (y <= 30) dens = dx < 0 ? 3.2 : dx < 16 ? 7.8 : 11.4;
        else if (y >= 124) dens = dx < -12 ? 12.2 : 15.6;
        else if (dx <= -hw + 11) dens = dx <= -hw + 3 ? 2.4 : 8.4;
        else if (dx >= hw - 11) dens = 15.2;
        if (y > 30 && y < 124 && (dx === -hw + 12 || dx === hw - 12 || dx === -hw + 13 || dx === hw - 13)) dens = 16.0;
        if (y === 32 || y === 33) dens = dx < 0 ? 2.0 : 12.0;
        if (y === 121 || y === 122) dens = 16.0;
        if ((y === 39 || y === 114) && Math.abs(dx) < hw - 15) dens = 16.0;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 1);
      }
    }

    // Symmetrical glowing circuit traces lighting in a smooth wave
    for (let i = 0; i < 6; i++) {
      const ly = 44 + i * 13;
      const litL = (pulseIdx === i) || (pulseIdx === (i + 1) % 12);
      const litR = (pulseIdx === (11 - i)) || (pulseIdx === (10 - i));
      const cL = litL ? 1 : bd(0, ly, 10.2);
      const cR = litR ? 1 : bd(0, ly, 10.2);
      for (let x = 46; x <= 55; x++) { setPx(x, ly, cL, 200); setPx(x, ly + 1, cL, 200); }
      for (let y = ly; y <= ly + 5; y++) { setPx(46, y, cL, 200); setPx(47, y, cL, 200); }
      for (let x = 101; x <= 110; x++) { setPx(x, ly, cR, 200); setPx(x, ly + 1, cR, 200); }
      for (let y = ly; y <= ly + 5; y++) { setPx(109, y, cR, 200); setPx(110, y, cR, 200); }
    }
    // Top & bottom vertical bus traces
    for (let y = 27; y <= 48; y++) {
      const hot = pulseIdx % 6 === Math.floor((y - 27) / 4);
      setPx(cx, y, hot ? 1 : bd(cx, y, 8.8), 200);
      setPx(cx - 1, y, hot ? 1 : bd(cx - 1, y, 8.8), 200);
    }
    for (let y = 104; y <= 125; y++) {
      const hot = pulseIdx % 6 === Math.floor((125 - y) / 4);
      setPx(cx, y, hot ? 1 : bd(cx, y, 8.8), 200);
      setPx(cx - 1, y, hot ? 1 : bd(cx - 1, y, 8.8), 200);
    }

    // Concentric optical AI eye lens embedded in center
    for (let dy = -26; dy <= 26; dy++) for (let dx = -26; dx <= 26; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 25.6) continue;
      if (d >= 22.0) {
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dy < -6 && dx < 6 ? 1.6 : dy > 8 ? 14.5 : 6.4), 200);
      } else if (d >= 17.5) {
        // Outer luminous ring breathing
        setPx(cx + dx, cy + dy, breathe > 0.55 ? 1 : bd(cx + dx, cy + dy, 4.2), 200);
      } else if (d >= 14.0) {
        setPx(cx + dx, cy + dy, 2, 200);
      } else if (d >= 9.0) {
        // Crimson iris halftone breathing darker/brighter
        const irisD = breathe > 0.6 ? 5.2 : breathe > 0.25 ? 8.8 : 12.2;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, irisD), 200);
      } else if (d >= 5.0) {
        setPx(cx + dx, cy + dy, breathe > 0.35 ? 1 : bd(cx + dx, cy + dy, 5.4), 200);
      } else {
        setPx(cx + dx, cy + dy, breathe > 0.45 ? 1 : bd(cx + dx, cy + dy, 6.2), 200);
      }
    }
    // Crisp top-left optical glare dot
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      setPx(cx - 5 + dx, cy - 4 + dy, 1, 200);
    }

    flush();
    return canvas;
  };
})();
return ai_mainframe_core_mono;
},
function(){
const cyber_deck_terminal_mono = (() => {
  // 電脳デッキ端末 1-bit木版調　12fps・24コマ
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
    const ledStep = Math.floor(t / 2) % 8;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Folding stub antenna rising off rear-left corner (part 1)
    for (let y = 27; y <= 76; y++) {
      setPx(29, y, y < 38 ? 1 : 2, 1);
      setPx(30, y, 2, 1);
      setPx(31, y, 2, 1);
    }
    const antOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(30 + dx, 25 + dy, antOn ? 1 : 2, 1);
    }

    // Hinged metallic bracket bar holding open holo screen (part 2)
    for (let y = 72; y <= 84; y++) {
      for (let x = 34; x <= 120; x++) {
        setPx(x, y, bd(x, y, y < 76 ? 3.2 : 10.6), 2);
      }
    }

    // Angular black & purple portable cyber-deck keyboard console (part 3)
    for (let y = 82; y <= 125; y++) {
      const v = (y - 82) / 43;
      const xL = Math.round(34 - v * 12);
      const xR = Math.round(122 + v * 12);
      for (let x = xL; x <= xR; x++) {
        let dens = 12.2;
        if (y <= 87) dens = 4.2;
        else if (y >= 117) dens = 15.6;
        else if (x <= xL + 6 || x >= xR - 6) dens = 8.4; // purple armor side grips
        else if (y === 115 || y === 116) dens = 4.2;
        if (y >= 119 && y <= 121 && ((x >= 38 && x <= 41) || (x >= 114 && x <= 117))) dens = 0.0;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }

    // Key matrix + sequential glowing LED key row (no text)
    for (let row = 0; row < 3; row++) {
      const ky = 91 + row * 8;
      for (let col = 0; col < 8; col++) {
        const kx = 40 + col * 9 + (row === 1 ? -2 : row === 2 ? -4 : 0);
        const isLed = row === 0;
        const lit = isLed && (col === ledStep || col === ((ledStep + 7) % 8));
        for (let dy = 0; dy < 6; dy++) for (let dx = 0; dx < 7; dx++) {
          if (dx === 6 || dy === 5) { setPx(kx + dx, ky + dy, 2, 200); continue; }
          if (isLed) setPx(kx + dx, ky + dy, lit ? 1 : bd(kx + dx, ky + dy, 9.8), 200);
          else setPx(kx + dx, ky + dy, bd(kx + dx, ky + dy, dy < 2 ? 4.8 : dy >= 4 ? 14.5 : 10.6), 200);
        }
      }
    }
    // Wide space bar trackpad glow strip
    for (let x = 59; x <= 97; x++) {
      setPx(x, 108, 2, 200); setPx(x, 109, 2, 200);
      setPx(x, 110, (x % 12 < 3) ? 1 : bd(x, 110, 6.2), 200);
      setPx(x, 111, (x % 12 < 3) ? 1 : bd(x, 111, 6.2), 200);
    }

    // Translucent holographic screen floating open above hinge (crisp ink border + dark backdrop + white waveforms!)
    for (let y = 27; y <= 76; y++) {
      const v = (76 - y) / 49;
      const xL = Math.round(38 + v * 4);
      const xR = Math.round(118 - v * 4);
      for (let x = xL; x <= xR; x++) {
        const onFrame = (y <= 28 || y >= 75 || x <= xL + 1 || x >= xR - 1);
        const isCorner = (y <= 34 || y >= 69) && (x <= xL + 5 || x >= xR - 5);
        const w1 = 46 + Math.round(Math.sin((x - xL) * 0.15 - phase * 2) * 9.0);
        const w2 = 59 + Math.round(Math.cos((x - xL) * 0.11 + phase) * 5.8);
        const onW1 = Math.abs(y - w1) <= 1 && y >= 31 && y <= 72;
        const onW2 = Math.abs(y - w2) <= 1 && y >= 31 && y <= 72;
        const onGrid = (y === 51 || x === 78);
        if (onFrame) setGlow(x, y, isCorner ? 2 : bd(x, y, 10.6));
        else if (onW1) setGlow(x, y, 1);
        else if (onW2) setGlow(x, y, ((x + y) & 1) ? 1 : 2);
        else if (onGrid && ((x + y) & 1)) setGlow(x, y, 1);
        else setGlow(x, y, bd(x, y, 12.6));
      }
    }
    // Crisp dark rim tick on very outer edge of holo screen
    for (let y = 26; y <= 77; y++) {
      const v = Math.max(0, Math.min(1, (76 - y) / 49));
      const xL = Math.round(38 + v * 4), xR = Math.round(118 - v * 4);
      setGlow(xL - 1, y, 2); setGlow(xR + 1, y, 2);
      if (y === 26 || y === 77) for (let x = xL; x <= xR; x++) setGlow(x, y, 2);
    }

    flush();
    return canvas;
  };
})();
return cyber_deck_terminal_mono;
},
function(){
const deep_space_probe_mono = (() => {
  // 深宇宙探査機 1-bit木版調　12fps・36コマ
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
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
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
  function drawLine(x0, y0, x1, y1, r, colFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) setPx(cx + dx, cy + dy, colFn(cx + dx, cy + dy), lid);
      }
    }
  }
  function drawThin(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      setGlow(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, col);
      setGlow(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + 1, col);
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
    const sway = Math.round(Math.sin(phase) * 4.2);
    const bob = Math.round(Math.cos(phase) * 2.2);
    const blink = (t % 12) < 4;
    const cx = 76, cy = 68 + bob;
    ink.fill(0); part.fill(0); glow.fill(0);

    // 3 slender extended instrument booms
    const b1x = 19, b1y = 122 + bob - sway;
    drawThin(cx - 10, cy + 10, b1x, b1y, 2);
    drawThin(cx - 10, cy + 11, b1x + 1, b1y, 2);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      setPx(b1x + dx, b1y + dy, bd(b1x + dx, b1y + dy, dy < 0 ? 4.0 : 12.2), 1);
    }
    setPx(b1x, b1y, blink ? 1 : 2, 200); setPx(b1x + 1, b1y, blink ? 1 : 2, 200);

    // RTG power boom lower-right
    const b2x = 129, b2y = 105 + bob + sway;
    drawLine(cx + 12, cy + 12, b2x, b2y, 2.2, (x, y) => bd(x, y, 8.8), 1);
    for (let i = -7; i <= 7; i++) {
      const fx = b2x - 8 + i, fy = b2y - 6 + Math.round(i * 0.5);
      for (let d = -4; d <= 0; d++) setPx(fx, fy + d, bd(fx, fy + d, d < -2 ? 2.4 : 12.2), 2);
    }

    // Plasma wave antenna boom upper-right (delicate thin line)
    const b3x = 135, b3y = 42 + bob - sway;
    drawThin(cx + 12, cy - 4, b3x, b3y, 2);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(b3x + dx, b3y + dy, blink ? 1 : 2, 2);
    }

    // Gold-foil octagonal central bus body (part 3)
    for (let y = cy + 6; y <= cy + 34; y++) {
      const hw = (y <= cy + 11 || y >= cy + 29) ? 15 : 19;
      for (let dx = -hw; dx <= hw; dx++) {
        const crinkle = (hash((cx + dx) >> 2, y >> 2) - 0.5) * 4.2;
        let dens = 6.4 + crinkle;
        if (y <= cy + 11) dens = dx < 4 ? 1.6 : 4.2;
        else if (y >= cy + 28) dens = 12.2;
        else if (dx <= -8) dens = 3.2 + crinkle;
        else if (dx >= 8) dens = 11.4 + crinkle;
        if (dx === -9 || dx === 9) dens = 15.6;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }
    // Small round gold camera eye port facing forward
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      setPx(cx + dx, cy + 19 + dy, (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? 1 : 2, 200);
    }

    // Large white parabolic high-gain dish perched prominently on top (part 4)
    const dxC = cx + Math.round(Math.sin(phase) * 3.0), dyC = cy - 17;
    for (let dy = -27; dy <= 21; dy++) {
      for (let dx = -40; dx <= 40; dx++) {
        const d = Math.hypot((dx - dy * 0.2) / 39, dy / 23.6);
        if (d > 1.0) continue;
        let dens = 2.0;
        if (d > 0.89) dens = dy < 0 ? 0.0 : 9.8;
        else if (dx < -8 && dy < 4) dens = 0.0;
        else if (dx > 10 && dy > 0) dens = 6.2;
        if (Math.abs(dx - dy * 0.2) < 1.2 || (Math.abs(dy + 2) < 1.2 && Math.abs(dx) < 34)) dens = 11.4;
        setPx(dxC + dx, dyC + dy, bd(dxC + dx, dyC + dy, dens), 4);
      }
    }
    // 3 thin feedhorn tripod struts converging on center receiver cone
    const rx = dxC - 4, ry = dyC - 11;
    drawThin(dxC - 29, dyC + 4, rx, ry, 2);
    drawThin(dxC + 29, dyC + 2, rx, ry, 2);
    drawThin(dxC, dyC + 19, rx, ry, 2);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) setPx(rx + dx, ry + dy, (dx < 0 && dy < 0) ? 1 : 2, 5);
    }

    // Blink flare ticks around observation beacons
    if (blink) {
      for (const [bx, by] of [[b1x, b1y], [b3x, b3y]]) {
        for (const [ox, oy] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) {
          setGlow(bx + ox, by + oy, 2);
          setGlow(bx + Math.round(ox * 0.7), by + Math.round(oy * 0.7), 1);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return deep_space_probe_mono;
},
function(){
const space_telescope_sat_mono = (() => {
  // 宇宙望遠鏡衛星 1-bit木版調　12fps・36コマ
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
  function drawSolarWing(x0, y0, x1, y1, h, sheenPos, lid) {
    const dir = x1 > x0 ? 1 : -1;
    const len = Math.abs(x1 - x0);
    for (let i = 0; i <= len; i++) {
      const x = x0 + dir * i;
      const midY = y0 + (y1 - y0) * (i / len);
      for (let dy = -h; dy <= h; dy++) {
        const y = Math.round(midY + dy);
        if (Math.abs(dy) >= h - 1) { setPx(x, y, bd(x, y, 2.0), lid); continue; }
        const grid = (i % 10 === 0) || (Math.abs(dy) === 4 || Math.abs(dy) === 5);
        const dist = Math.abs((x + y * 0.6) - sheenPos);
        let dens = 12.6;
        if (grid) dens = 1.6; // crisp white solar cell grid lines!
        else if (dist < 4.8) dens = 0.0;
        else if (dist < 11.0) dens = 5.4;
        setPx(x, y, bd(x, y, dens), lid);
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
    const oy = Math.round(Math.sin(phase) * 2.4);
    const sheenPos = 22 + (t / N) * 172;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Wide deep-navy solar wings with white cell grids and gliding sheen (part 1)
    drawSolarWing(68, 76 + oy, 16, 61 + oy, 15, sheenPos, 1);
    drawSolarWing(88, 80 + oy, 140, 95 + oy, 15, sheenPos, 2);
    for (let x = 62; x <= 95; x++) {
      setPx(x, 78 + oy, 1, 2); setPx(x, 79 + oy, 2, 2);
    }

    // Cylindrical silver optical telescope tube tilted diagonally up-right (part 3)
    const steps = 68;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const cx = 57 + u * 42;
      const cy = 112 + oy - u * 65;
      const r = k < 20 ? 20 : 17;
      for (let dy = -21; dy <= 21; dy++) for (let dx = -21; dx <= 21; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (k > steps - 6 && dx + dy < -4) continue;
        let dens = 5.4;
        if (dx < -10) dens = 0.0;
        else if (dx < -5) dens = 2.0;
        else if (dx > 6) dens = 12.2;
        if (k === 20 || k === 21 || k === 41 || k === 42 || k === 56 || k === 57) dens = dx < 0 ? 11.2 : 15.6;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 3);
      }
    }

    // Slanted dark optical aperture interior + faint glowing core
    const ax = 99, ay = 47 + oy;
    const gOn = Math.sin(phase * 2) * 0.5 + 0.5;
    for (let dy = -13; dy <= 13; dy++) for (let dx = -15; dx <= 15; dx++) {
      const d = Math.hypot(dx / 13.8, dy / 11.0);
      if (d > 1.0) continue;
      let dens = 15.6;
      if (d < 0.72) dens = (gOn > 0.5 && d < 0.46) ? 0.0 : 8.4;
      if (d < 0.36) dens = 0.0;
      setPx(ax + dx, ay + dy, bd(ax + dx, ay + dy, dens), 200);
    }
    // Silver lip framing sunshade hood
    for (let dx = -15; dx <= 15; dx++) {
      const y = ay - Math.round(Math.sqrt(Math.max(0, 1 - (dx / 15.2) ** 2)) * 11.0);
      if (dx > -8) setPx(ax + dx, y, dx < 4 ? 1 : 2, 200);
    }

    // Open hinged circular aperture door lid (part 4)
    for (let dy = -6; dy <= 6; dy++) for (let dx = -11; dx <= 11; dx++) {
      if (Math.hypot(dx / 10.6, dy / 6.2) > 1.0) continue;
      setPx(86 + dx, 30 + oy + dy, bd(86 + dx, 30 + oy + dy, dy < 0 ? 0.0 : 4.2), 4);
    }
    // Aft dark base cap
    for (let dx = -12; dx <= 12; dx++) setPx(57 + dx, 128 + oy, 2, 3);

    // Subtle light glow drifting out of telescope aperture
    for (let i = 1; i <= 5; i++) {
      const bx = ax + Math.round(i * 3.0), by = ay - Math.round(i * 3.4);
      if (gOn > 0.35 || i <= 3) {
        setGlow(bx, by, 1); setGlow(bx + 1, by, 2); setGlow(bx - 1, by, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return space_telescope_sat_mono;
},
function(){
const terraforming_unit_mono = (() => {
  // テラフォーミング装置 1-bit木版調　12fps・36コマ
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
  function drawBeam(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          setPx(px, py, shadeFn(px, py, dx, dy), lid);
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
    const cx = 78, cy = 80, R = 29.5;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Floating vapor rings rising from top nozzle (crisp white fill with stippled ink halo)
    for (let r = 0; r < 2; r++) {
      const u = ((t + r * 18) % N) / N;
      const ry = Math.round(37 - u * 25);
      const rxW = Math.round(9 + u * 17);
      const rxH = Math.round(4.5 + u * 3);
      for (let dy = -rxH - 1; dy <= rxH + 1; dy++) for (let dx = -rxW - 1; dx <= rxW + 1; dx++) {
        const d = Math.hypot(dx / rxW, dy / rxH);
        if (d >= 0.58 && d <= 1.15) {
          if (u > 0.72 && ((dx + dy + t) & 1)) continue;
          if (d >= 0.96 || d <= 0.68) setGlow(cx + dx, ry + dy, 2);
          else setGlow(cx + dx, ry + dy, 1);
        }
      }
    }

    // Center rear tripod leg (part 1)
    drawBeam(cx, 101, cx, 130, 3.2, (x, y, dx) => bd(x, y, dx < 0 ? 6.2 : 13.0), 1);
    for (let x = 69; x <= 87; x++) for (let y = 128; y <= 132; y++) setPx(x, y, bd(x, y, 10.6), 1);

    // Left & right splayed sturdy tripod legs (part 2)
    drawBeam(57, 95, 34, 126, 4.2, (x, y, dx) => bd(x, y, dx < -1 ? 0.4 : 4.2), 2);
    for (let x = 25; x <= 47; x++) for (let y = 125; y <= 132; y++) setPx(x, y, bd(x, y, y < 128 ? 6.2 : 13.0), 2);
    drawBeam(99, 95, 122, 126, 4.2, (x, y, dx) => bd(x, y, dx < 0 ? 4.2 : 12.2), 2);
    for (let x = 109; x <= 131; x++) for (let y = 125; y <= 132; y++) setPx(x, y, bd(x, y, y < 128 ? 6.2 : 13.0), 2);

    // Upward exhaust nozzle chimney cap on top (part 3)
    for (let y = 38; y <= 57; y++) {
      const hw = y < 44 ? 13 : y < 51 ? 10.5 : 15;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = dx < -4 ? 0.6 : dx > 6 ? 9.8 : 4.2;
        if (y <= 40) dens = 0.0;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // Spherical glass atmosphere converter tank with bubbling green liquid (part 4)
    for (let dy = -30; dy <= 30; dy++) for (let dx = -30; dx <= 30; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      if (d >= R - 3.8) {
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, (dx < 0 && dy < 0) ? 0.0 : dy > 12 ? 9.8 : 3.2), 4);
      } else {
        const surf = 2 + Math.sin(dx * 0.13 + phase * 2) * 2.8;
        if (dy >= surf) {
          let dens = dy > 14 ? 13.8 : dy < surf + 3.5 ? 0.8 : 8.4;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 4);
        } else {
          // Clear airy glass dome with bold curved specular arc
          const arc = (dx <= -7 && dy <= -5 && d > 15 && d < 23);
          const edgeShade = d > R - 6.8 ? 10.2 : 1.0;
          setPx(cx + dx, cy + dy, arc ? 1 : bd(cx + dx, cy + dy, edgeShade), 4);
        }
      }
    }
    // Rising gas bubbles inside the tank
    const bubbles = [{ x: -13, sp: 0 }, { x: -2, sp: 11 }, { x: 11, sp: 22 }, { x: 4, sp: 6 }];
    for (const b of bubbles) {
      const u = ((t + b.sp) % 24) / 24;
      const by = Math.round(101 - u * 38);
      if (Math.hypot(b.x, by - cy) < R - 6) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.3) setPx(cx + b.x + dx, by + dy, dd > 1.5 ? 2 : 1, 200);
        }
      }
    }
    // Equator clamp collar ring
    for (let dx = -31; dx <= 31; dx++) {
      for (let dy = 25; dy <= 29; dy++) {
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dx < 0 ? 4.2 : 12.2), 200);
      }
    }

    flush();
    return canvas;
  };
})();
return terraforming_unit_mono;
},
function(){
const hydroponic_pod_mono = (() => {
  // 宇宙水耕栽培ユニット 1-bit木版調　12fps・24コマ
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
    const glow = Math.sin(phase) * 0.5 + 0.5;
    const cx = 74;
    ink.fill(0); part.fill(0);

    // Tall cylindrical chamber interior (part 1)
    for (let y = 37; y <= 116; y++) {
      for (let x = 42; x <= 106; x++) {
        let dens = 14.5;
        if (y < 47) dens = glow > 0.45 ? 4.8 : 9.4;
        else if (y < 56) dens = 11.4;
        if (x <= 47 || x >= 101) dens = 6.2; // aqua glass rim
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // THREE stacked trays of lush scalloped leafy greens
    for (const ty of [63, 86, 109]) {
      for (let x = 44; x <= 104; x++) {
        setPx(x, ty, bd(x, ty, x < 74 ? 0.0 : 2.6), 200);
        setPx(x, ty + 1, bd(x, ty + 1, 2.0), 200);
        setPx(x, ty + 2, 2, 200);
      }
      if (ty < 109) {
        for (let x = 50; x <= 98; x++) {
          setPx(x, ty + 4, glow > 0.5 ? 1 : bd(x, ty + 4, 6.2), 200);
          setPx(x, ty + 5, glow > 0.5 ? 1 : bd(x, ty + 5, 8.8), 200);
        }
      }
      for (const px of [52, 65, 78, 91]) {
        const sway = (Math.sin(phase + px * 0.5) > 0.4) ? 2 : 0;
        for (let dy = -11; dy <= -1; dy++) {
          const span = dy <= -9 ? 2.5 : dy <= -5 ? 4.5 : 6;
          for (let dx = -Math.ceil(span); dx <= Math.ceil(span); dx++) {
            if (Math.abs(dx) > span) continue;
            let dens = 6.4;
            if (dy <= -8 && dx <= 0) dens = 0.0;
            else if (dy >= -3 || dx >= 3) dens = 12.6;
            if (Math.abs(dx) === Math.floor(span) || dy === -11) dens = 15.8;
            setPx(px + dx + (dy < -6 ? sway : 0), ty + dy, bd(px + dx, ty + dy, dens), 200);
          }
        }
      }
    }
    // Crisp vertical specular glass streaks on cylinder exterior
    for (let y = 40; y <= 114; y++) {
      if (y % 8 !== 0) { setPx(49, y, 1, 200); setPx(50, y, 1, 200); }
      setPx(99, y, 1, 200);
    }

    // White top lid dome (part 2)
    for (let y = 19; y <= 38; y++) {
      const hw = y < 22 ? 21 + (y - 19) * 3 : y < 26 ? 32 : 36;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 2.0;
        if (y <= 24) dens = dx < 8 ? 0.0 : 2.6;
        else if (y >= 35) dens = 7.4;
        else if (dx > hw - 8) dens = 6.2;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 2);
      }
    }
    for (let x = 49; x <= 99; x++) setPx(x, 38, glow > 0.5 ? 1 : bd(x, 38, 6.2), 200);

    // White base tank with nutrient level bar pane (part 3)
    for (let y = 116; y <= 133; y++) {
      const hw = y >= 130 ? 34 : 36;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 2.0;
        if (y <= 118) dens = 0.0;
        else if (y >= 129) dens = 7.8;
        else if (dx > 16) dens = 6.8;
        if (y >= 122 && y <= 126 && dx >= -21 && dx <= 21) {
          dens = (dx % 10 === 0) ? 0.0 : 9.8;
        }
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // External transparent nutrient pipe with rising bubbles (part 4)
    for (let x = 106; x <= 119; x++) {
      for (let y = 34; y <= 37; y++) setPx(x, y, bd(x, y, 4.2), 4);
      for (let y = 122; y <= 125; y++) setPx(x, y, bd(x, y, 4.2), 4);
    }
    for (let y = 34; y <= 125; y++) {
      setPx(114, y, 1, 4); setPx(115, y, bd(115, y, 8.8), 4);
      setPx(116, y, bd(116, y, 8.8), 4); setPx(117, y, bd(117, y, 10.6), 4);
      setPx(118, y, 1, 4); setPx(119, y, 2, 4);
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t * 2 + i * 6) % 24) / 24;
      const by = Math.round(118 - u * 80);
      const bx = 116 + (i & 1);
      setPx(bx, by, 1, 200); setPx(bx, by - 1, 1, 200);
      setPx(bx + 1, by, 1, 200); setPx(bx + 1, by - 1, 1, 200);
    }

    flush();
    return canvas;
  };
})();
return hydroponic_pod_mono;
},
function(){
const laser_turret_module_mono = (() => {
  // 自動防衛レーザー砲 1-bit木版調　12fps・24コマ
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
    const pan = Math.round(Math.sin(phase) * 5.0);
    const recoil = (t === 15 || t === 16) ? -4 : 0;
    const charge = t >= 10 && t <= 14 ? (t - 9) : 0;
    const firing = t === 15 || t === 16;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Round dark-gray armored rotating pedestal base (part 1)
    for (let dy = -15; dy <= 21; dy++) {
      const rx = dy < -4 ? 40 + dy * 2 : dy > 11 ? 44 - (dy - 11) * 2 : 44;
      for (let dx = -rx; dx <= rx; dx++) {
        let dens = 10.6;
        if (dy < -4) dens = dx < 0 ? 5.2 : 9.4;
        else if (dy >= 11) dens = 14.5;
        else if (dx <= -25) dens = 6.2;
        else if (dx >= 25) dens = 13.8;
        if (dy >= 1 && dy <= 3 && (dx === -29 || dx === -15 || dx === 15 || dx === 29)) dens = 0.0;
        setPx(68 + dx, 105 + dy, bd(68 + dx, 105 + dy, dens), 1);
      }
    }

    // Twin parallel silver laser cannon barrels protruding right (part 2)
    const bx0 = 66 + pan + recoil, bx1 = 120 + pan + recoil;
    for (const by of [59, 78]) {
      for (let x = bx0; x <= bx1; x++) {
        for (let dy = -5; dy <= 5; dy++) {
          let dens = dy <= -3 ? 0.0 : dy <= -1 ? 2.6 : dy >= 3 ? 13.8 : 6.4;
          if (x === bx0 + 21 || x === bx0 + 22 || x === bx0 + 34 || x === bx0 + 35 || x === bx1 - 8) dens = 15.6;
          if (x >= bx1 - 2 && Math.abs(dy) <= 3) dens = firing || charge >= 3 ? 0.0 : 12.0;
          setPx(x, by + dy, bd(x, by + dy, dens), 2);
        }
      }
    }

    // Dark-gray domed rotating armored turret housing (part 3)
    const tx = 64 + pan, ty = 72;
    for (let dy = -27; dy <= 23; dy++) for (let dx = -34; dx <= 32; dx++) {
      const d = Math.hypot(dx / 32.5, dy / 25.6);
      if (d > 1.0) continue;
      let dens = 10.6;
      if (dy <= -15 && dx < 8) dens = 3.2;
      else if (dy >= 13 || dx >= 21) dens = 14.5;
      else if (d > 0.85 && dy > 4) dens = 15.2;
      if (Math.abs(dy - 2) <= 1 && Math.abs(dx) < 28) dens = 16.0;
      if (dx === -12 && dy > -20 && dy < 19) dens = 2.0;
      setPx(tx + dx, ty + dy, bd(tx + dx, ty + dy, dens), 3);
    }

    // Optical targeting sensor eye mounted on turret dome
    const ex = tx + 13, ey = ty - 13;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.8) continue;
      if (d > 4.6) setPx(ex + dx, ey + dy, bd(ex + dx, ey + dy, 3.2), 200);
      else setPx(ex + dx, ey + dy, (dx <= 0 && dy <= 0) ? 1 : (firing ? 1 : 2), 200);
    }
    // Thin roof comms antenna stub (glow layer)
    for (let y = ty - 34; y <= ty - 27; y++) setGlow(tx - 12, y, 2), setGlow(tx - 11, y, 2);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(tx - 12 + dx, ty - 35 + dy, firing ? 1 : 2, 4);
    }

    // Charge-up orb & brief crisp muzzle flash burst
    const fx = bx1 + 4;
    if (charge > 0) {
      const r = charge >= 4 ? 7 : charge >= 2 ? 5 : 3;
      for (const fy of [59, 78]) {
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setGlow(fx + dx, fy + dy, d > r - 1.5 ? 2 : 1);
        }
      }
    }
    if (firing) {
      for (const fy of [59, 78]) {
        for (let j = 0; j < 19; j++) {
          if (fx + j >= S - 7) break;
          setGlow(fx + j, fy, 1); setGlow(fx + j, fy - 1, 1); setGlow(fx + j, fy + 1, 1);
          setGlow(fx + j, fy - 2, 2); setGlow(fx + j, fy + 2, 2);
          if (j < 11) { setGlow(fx + j, fy - 3, 2); setGlow(fx + j, fy + 3, 2); }
        }
        setGlow(fx + 2, fy - 6, 2); setGlow(fx + 2, fy + 6, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return laser_turret_module_mono;
},
function(){
const fusion_generator_pod_mono = (() => {
  // 小型核融合発電機 1-bit木版調　12fps・24コマ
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
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 78, cy = 78;
    ink.fill(0); part.fill(0);

    // Side armored radiator heat-sink fins glowing rhythmically (part 1)
    for (let i = 0; i < 4; i++) {
      const fy = 55 + i * 15;
      const finLit = Math.sin(phase * 2 - i * 0.6) > 0.1;
      for (let x = 19; x <= 38; x++) {
        setPx(x, fy, bd(x, fy, 3.2), 1); setPx(x, fy + 1, bd(x, fy + 1, 3.2), 1);
        setPx(x, fy + 2, finLit && x < 30 ? 1 : bd(x, fy + 2, 11.4), 1);
        setPx(x, fy + 3, finLit && x < 30 ? 1 : bd(x, fy + 3, 11.4), 1);
        setPx(x, fy + 4, 2, 1);
      }
      for (let x = 118; x <= 137; x++) {
        setPx(x, fy, bd(x, fy, 5.4), 1); setPx(x, fy + 1, bd(x, fy + 1, 5.4), 1);
        setPx(x, fy + 2, finLit && x > 126 ? 1 : bd(x, fy + 2, 11.4), 1);
        setPx(x, fy + 3, finLit && x > 126 ? 1 : bd(x, fy + 3, 11.4), 1);
        setPx(x, fy + 4, 2, 1);
      }
    }

    // Heavy blue-gray containment armor collars top & bottom (part 2)
    for (let y = 27; y <= 44; y++) {
      const hw = y < 29 ? 27 : y < 34 ? 36 : 42;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = y < 31 ? 0.6 : y < 38 ? 4.2 : dx > 12 ? 12.2 : 8.4;
        if (Math.abs(dx) === 21) dens = 15.2;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 2);
      }
    }
    for (let y = 112; y <= 129; y++) {
      const hw = y > 127 ? 31 : y > 122 ? 40 : 44;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = y < 115 ? 3.2 : y >= 124 ? 13.0 : dx < -12 ? 4.2 : 8.8;
        if (Math.abs(dx) === 23) dens = 15.2;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 2);
      }
    }
    // Curved structural containment struts hugging plasma sphere (part 3)
    for (let y = 42; y <= 114; y++) {
      const u = (y - cy) / 36;
      const arc = Math.round(31 + Math.sqrt(Math.max(0, 1 - u * u)) * 10.5);
      for (let w = 0; w < 8; w++) {
        setPx(cx - arc - w, y, bd(cx - arc - w, y, w <= 1 ? 2.4 : w >= 6 ? 13.8 : 7.8), 3);
        setPx(cx + arc + w, y, bd(cx + arc + w, y, w <= 1 ? 6.2 : 13.0), 3);
      }
    }

    // Spherical glass containment core with bright swirling plasma vortex (part 4)
    const R = 31.5;
    const coreR = 11.5 + pulse * 6.5;
    for (let dy = -32; dy <= 32; dy++) for (let dx = -32; dx <= 32; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      if (d > R - 3.0) {
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dy < 0 ? 1.4 : 13.8), 4);
        continue;
      }
      const ang = Math.atan2(dy, dx);
      const swirl = Math.sin(ang * 3 + d * 0.22 - phase * 2);
      let dens = 15.2;
      if (d <= coreR) dens = d < coreR * 0.58 ? 0.0 : 2.6;
      else if (swirl > 0.35 && d < R - 3.5) dens = 1.6;
      else if (swirl > -0.15 && d < R - 3.0) dens = 8.4;
      if (dx >= -21 && dx <= -10 && dy >= -21 && dy <= -8 && d > 18 && d < 26) dens = 0.0;
      setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 4);
    }
    // Magnetic containment equator brackets
    for (const dx of [-27, 27]) {
      for (let w = -2; w <= 2; w++) setPx(cx + dx + w, cy, 1, 200), setPx(cx + dx + w, cy + 2, 2, 200);
    }

    flush();
    return canvas;
  };
})();
return fusion_generator_pod_mono;
}
]);
