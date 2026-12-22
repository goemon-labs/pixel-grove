window.pixelBatch("3441-mono",[
function(){
const cyber_capsule_tower_mono = (() => {
  // 電脳カプセルホテル 1-bit木版調　12fps・24コマ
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
    const roofBlink = (t % 12) < 6;
    const flip = (t % 16) < 8;
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Rooftop antenna spire & side masts (razor-thin glow layer)
    for (let y = 17; y <= 38; y++) { setGlow(cx, y, 2); setGlow(cx - 1, y, 2); }
    for (let y = 29; y <= 36; y++) { setGlow(70, y, 2); setGlow(86, y, 2); }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) setPx(cx + dx, 15 + dy, roofBlink ? 1 : 2, 1);
    }
    if (roofBlink) {
      setGlow(cx - 6, 15, 2); setGlow(cx + 6, 15, 2); setGlow(cx, 10, 2);
    }

    // Stepped rooftop mechanical cap (part 2)
    for (let y = 34; y <= 43; y++) {
      const hw = y < 36 ? 23 : y < 38 ? 29 : 34;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, y, bd(cx + dx, y, y <= 35 ? 1.6 : dx < -8 ? 5.2 : dx > 12 ? 13.8 : 9.4), 2);
      }
    }

    // Slender tall blue-gray capsule hotel tower shaft (part 3)
    for (let y = 42; y <= 137; y++) {
      const hw = y >= 129 ? 38 : 34;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 9.4;
        if (dx <= -hw + 5) dens = 5.4;
        else if (dx <= -hw + 7) dens = 1.6;
        else if (dx >= hw - 7) dens = 13.8;
        if (y >= 129) dens = y <= 130 ? 4.2 : 14.5;
        if (y < 125 && Math.abs(dx) === 34) dens = 15.2;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // Honeycomb-staggered round sleeping capsule pods alternating bright/amber halftone
    for (let row = 0; row < 7; row++) {
      const wy = 51 + row * 11;
      const cols = (row & 1) ? 4 : 5;
      const startX = cx - ((cols - 1) * 13) / 2;
      for (let col = 0; col < cols; col++) {
        const wx = Math.round(startX + col * 13);
        const seed = row * 5 + col * 3;
        const isBrightSet = ((seed + (flip ? 0 : 1)) & 1) === 0;
        const lit = ((t + seed * 3) % 12) < 7;
        for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.0) continue;
          if (d > 3.5) setPx(wx + dx, wy + dy, 2, 200);
          else if (isBrightSet) setPx(wx + dx, wy + dy, lit ? 1 : bd(wx + dx, wy + dy, 8.8), 200);
          else setPx(wx + dx, wy + dy, lit ? bd(wx + dx, wy + dy, 4.2) : bd(wx + dx, wy + dy, 12.6), 200);
        }
      }
    }

    // Ground floor glowing lobby entrance portal
    for (let y = 124; y <= 137; y++) for (let x = 67; x <= 89; x++) {
      if (y === 124) setPx(x, y, 1, 200);
      else if (x === 67 || x === 89) setPx(x, y, 1, 200);
      else setPx(x, y, (x === 78) ? 2 : bd(x, y, 6.2), 200);
    }

    flush();
    return canvas;
  };
})();
return cyber_capsule_tower_mono;
},
function(){
const neon_arcade_tower_mono = (() => {
  // ネオン遊戯ビル 1-bit木版調　12fps・24コマ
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
    const sweep = (t * 4) % 100;
    const archFlip = (t % 8) < 4;
    const cx = 78;
    ink.fill(0); part.fill(0);

    // Tier 3 crown (part 1)
    for (let y = 19; y <= 40; y++) {
      const hw = y < 25 ? 15 : 23;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, y, bd(cx + dx, y, y <= 20 ? 3.2 : dx < -8 ? 8.8 : dx > 12 ? 15.2 : 12.6), 1);
      }
    }
    // Tier 2 mid setback (part 2)
    for (let y = 40; y <= 70; y++) {
      const hw = 34;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, y, bd(cx + dx, y, y <= 41 ? 3.2 : dx < -16 ? 8.8 : dx > 19 ? 15.2 : 12.6), 2);
      }
    }
    // Tier 1 main wide arcade tower (part 3)
    for (let y = 70; y <= 137; y++) {
      const hw = 44;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 12.6;
        if (y <= 71) dens = 3.2;
        else if (dx <= -hw + 6) dens = 8.4;
        else if (dx >= hw - 6) dens = 15.2;
        else if (y > 122) dens = 14.8;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // Geometric chasing neon bands rushing upward across facade (no text)
    const bands = [
      { y: 30, hw: 21 }, { y: 46, hw: 32 }, { y: 57, hw: 32 }, { y: 65, hw: 32 },
      { y: 78, hw: 42 }, { y: 89, hw: 42 }, { y: 99, hw: 42 },
    ];
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      const waveY = 126 - sweep;
      const hit = Math.abs(b.y - waveY) < 15;
      for (let dx = -b.hw; dx <= b.hw; dx++) {
        const on = (i % 2 === 0) || (Math.abs(dx) % 10 >= 4);
        if (!on) continue;
        setPx(cx + dx, b.y, hit ? 1 : bd(cx + dx, b.y, 6.2), 200);
        setPx(cx + dx, b.y + 1, hit ? 1 : bd(cx + dx, b.y + 1, 6.2), 200);
        setPx(cx + dx, b.y + 2, hit ? bd(cx + dx, b.y + 2, 4.2) : bd(cx + dx, b.y + 2, 11.4), 200);
        setPx(cx + dx, b.y + 3, 2, 200);
      }
    }

    // Flashing vertical neon corner racing strips
    for (let y = 72; y <= 133; y++) {
      const up = ((133 - y) + t * 4) % 18;
      const cL = up < 6 ? 1 : bd(0, y, up < 12 ? 7.8 : 13.5);
      const cR = up < 6 ? bd(0, y, 7.8) : up < 12 ? 1 : bd(0, y, 13.5);
      setPx(38, y, cL, 200); setPx(39, y, cL, 200);
      setPx(117, y, cR, 200); setPx(118, y, cR, 200);
    }

    // Crown diamond geometric spire emblem
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const ad = Math.abs(dx) + Math.abs(dy);
      if (ad === 6 || ad === 5) setPx(cx + dx, 30 + dy, archFlip ? 1 : bd(cx + dx, 30 + dy, 6.2), 200);
      else if (ad <= 2) setPx(cx + dx, 30 + dy, 1, 200);
    }

    // Glowing triple-stepped flashing arcade entrance archway
    for (let y = 110; y <= 137; y++) for (let dx = -21; dx <= 21; dx++) {
      const d = Math.hypot(dx / 21, (Math.min(y, 122) - 122) / 13.5);
      if (d > 1.0 && y < 122) continue;
      if (d > 0.82 || (y >= 122 && Math.abs(dx) >= 18)) {
        setPx(cx + dx, y, archFlip ? 1 : bd(cx + dx, y, 7.8), 200);
      } else if (d > 0.62 || (y >= 122 && Math.abs(dx) >= 14)) {
        setPx(cx + dx, y, archFlip ? bd(cx + dx, y, 7.8) : 1, 200);
      } else {
        setPx(cx + dx, y, 2, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return neon_arcade_tower_mono;
},
function(){
const android_repair_lab_mono = (() => {
  // アンドロイド工房 1-bit木版調　12fps・24コマ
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
    const scanY = Math.round(86 + Math.sin(phase) * 21);
    const fanRot = (t / N) * Math.PI * 4;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Rooftop cooling exhaust fan vent tower housing (part 1)
    for (let y = 25; y <= 49; y++) for (let x = 93; x <= 126; x++) {
      setPx(x, y, bd(x, y, y < 29 ? 4.2 : x > 118 ? 11.4 : 6.8), 1);
    }
    // Spinning exhaust fan circular opening
    const fcx = 109, fcy = 38;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 9.0) continue;
      if (d >= 7.0) setPx(fcx + dx, fcy + dy, 2, 200);
      else {
        const ang = Math.atan2(dy, dx) + fanRot;
        const blade = Math.sin(ang * 3) > 0.15;
        setPx(fcx + dx, fcy + dy, d < 2.3 ? 1 : blade ? bd(fcx + dx, fcy + dy, 6.2) : 2, 200);
      }
    }
    // Left roof cooling box & thin antenna stub
    for (let y = 34; y <= 49; y++) for (let x = 34; x <= 61; x++) {
      setPx(x, y, bd(x, y, y <= 35 ? 0.0 : x > 55 ? 6.2 : 2.4), 2);
    }
    for (let y = 25; y <= 34; y++) setGlow(42, y, 2), setGlow(43, y, 2);
    setPx(42, 24, (t % 12 < 6) ? 1 : 2, 2);

    // Clean sleek white & cyan boxy lab building (part 3)
    for (let y = 49; y <= 126; y++) for (let x = 23; x <= 133; x++) {
      let dens = 1.6;
      if (y <= 53) dens = x < 88 ? 0.0 : 2.0;
      else if (x <= 29) dens = 0.0;
      else if (x >= 124) dens = 6.2;
      else if (y >= 120) dens = 6.8;
      if (y >= 55 && y <= 58) dens = y <= 56 ? 4.8 : 10.6;
      if (y >= 117 && y <= 118) dens = 10.6;
      if (x === 99 && y > 58 && y < 118) dens = 11.4;
      setPx(x, y, bd(x, y, dens), 3);
    }

    // Large glass showroom diagnostic bay with gantry silhouette & sweeping scan beam
    for (let y = 63; y <= 111; y++) for (let x = 32; x <= 93; x++) {
      if (y <= 64 || y >= 110 || x <= 33 || x >= 92) { setPx(x, y, 2, 200); continue; }
      let col = 2;
      // Calibration gantry frame silhouette inside bay
      if (y >= 75 && y <= 106 && Math.abs(x - 62) <= 2) col = bd(x, y, 8.8);
      if (y >= 78 && y <= 97 && Math.abs(x - 62) <= 10 && ((x + y) % 6 < 2)) col = bd(x, y, 9.4);
      // Glowing horizontal scan bar sweeping up and down
      const distY = Math.abs(y - scanY);
      if (distY <= 1) col = 1;
      else if (distY <= 3 && ((x + t) & 1)) col = bd(x, y, 5.2);
      // Diagonal glass glare streak
      if (Math.abs((x - 34) + (y - 65) - 21) < 3 && distY > 2) col = 1;
      setPx(x, y, col, 200);
    }

    // Side automated workshop entry door & upper slit panes
    for (let y = 86; y <= 120; y++) for (let x = 105; x <= 122; x++) {
      if (y === 86 || x === 105 || x === 122) setPx(x, y, 2, 200);
      else setPx(x, y, (x === 113 || x === 114) ? 1 : 2, 200);
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
      setPx(113 + dx, 82 + dy, (t % 12 < 6) ? 1 : 2, 200);
    }
    for (let y = 67; y <= 71; y++) for (let x = 105; x <= 122; x++) {
      setPx(x, y, (y === 67 || y === 71 || x === 105 || x === 122) ? 2 : 1, 200);
    }

    flush();
    return canvas;
  };
})();
return android_repair_lab_mono;
},
function(){
const cyber_data_fortress_mono = (() => {
  // データセンター要塞 1-bit木版調　12fps・24コマ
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
    const redOn = (t % 12) < 6;
    const pulseWave = (t * 4) % 76;
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Flanking heavy industrial cooling stacks (part 1)
    for (const sx of [34, 110]) {
      for (let y = 29; y <= 72; y++) for (let x = sx; x <= sx + 12; x++) {
        let dens = 11.4;
        if (y <= 30) dens = 2.0;
        else if (x < sx + 4) dens = 6.2;
        else if (x > sx + 8) dens = 14.5;
        if (y % 8 === 0 && x > sx && x < sx + 12) dens = 15.8;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // Summit spire mast & blinking aviation warning lamp
    for (let y = 19; y <= 36; y++) { setGlow(cx, y, 2); setGlow(cx + 1, y, 2); }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) setPx(cx + dx, 17 + dy, redOn ? 1 : 2, 2);
    }
    if (redOn) {
      setGlow(cx - 6, 17, 2); setGlow(cx + 6, 17, 2); setGlow(cx, 12, 2);
    }

    // Huge brutalist windowless obsidian trapezoidal monolith fortress (part 3)
    for (let y = 36; y <= 137; y++) {
      const u = (y - 36) / 101;
      const hw = Math.round(27 + u * 27);
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 13.0;
        if (y <= 40) dens = dx < 8 ? 2.4 : 6.2;
        else if (dx <= -hw + 6) dens = dx <= -hw + 1 ? 0.0 : 5.4;
        else if (dx >= hw - 8) dens = 15.2;
        else if (Math.abs(dx) === hw - 15 && y > 46) dens = 16.0;
        if (y === 65 || y === 66 || y === 97 || y === 98 || y === 122 || y === 123) dens = dx < 0 ? 6.2 : 15.6;
        if (y >= 131) dens = 15.2;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // Vertical glowing data slits pulsing downward top -> bottom
    const slitCols = [-19, -6, 6, 19];
    for (let ci = 0; ci < slitCols.length; ci++) {
      const sx = cx + slitCols[ci];
      for (let y = 48; y <= 120; y++) {
        if ((y >= 65 && y <= 66) || (y >= 97 && y <= 98)) continue;
        const dist = Math.abs(((y - 48) + ci * 10 - pulseWave + 152) % 76);
        const col = dist <= 4 ? 1 : dist <= 12 ? bd(sx, y, 5.2) : bd(sx, y, 11.4);
        setPx(sx, y, col, 200);
        setPx(sx + 1, y, col, 200);
        if (ci === 1 || ci === 2) setPx(sx + 2, y, dist <= 5 ? 1 : 2, 200);
      }
    }

    // Armored sealed bunker vault door at base center
    for (let y = 124; y <= 137; y++) for (let dx = -11; dx <= 11; dx++) {
      if (y === 124 || y === 125 || Math.abs(dx) >= 10) setPx(cx + dx, y, bd(cx + dx, y, 4.2), 200);
      else setPx(cx + dx, y, 2, 200);
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      setPx(cx + dx, 130 + dy, redOn ? 1 : 2, 200);
    }

    flush();
    return canvas;
  };
})();
return cyber_data_fortress_mono;
},
function(){
const space_warp_gate_mono = (() => {
  // 宙域ワープゲート 1-bit木版調　12fps・36コマ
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
    const rot = (t / N) * Math.PI * 2;
    const cx = 78, cy = 78;
    const activeNode = Math.floor(t / 6) % 6;
    const R_in = 41.0, R_out = 55.8;
    ink.fill(0); part.fill(0);

    // Swirling subspace vortex membrane inside portal ring (part 1)
    for (let dy = -42; dy <= 42; dy++) for (let dx = -42; dx <= 42; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R_in) continue;
      const ang = Math.atan2(dy, dx);
      const swirl = Math.sin(ang * 4 + d * 0.2 - rot * 2);
      let dens = 14.5;
      if (d < 9.5 + Math.sin(rot * 2) * 1.6) dens = 0.0;
      else if (d < 18) dens = swirl > 0 ? 1.6 : 6.2;
      else if (swirl > 0.45) dens = 1.0;
      else if (swirl > -0.1) dens = 6.2;
      else if (swirl > -0.6) dens = 11.4;
      if (d > 36) dens = Math.min(dens, 4.2);
      setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 1);
    }

    // Massive silver & navy circular warp gate ring framing portal (part 2)
    for (let dy = -58; dy <= 58; dy++) for (let dx = -58; dx <= 58; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R_out || d < R_in - 1.0) continue;
      const ang = Math.atan2(dy, dx);
      const seg = Math.abs(Math.sin(ang * 6));
      let dens = 10.6;
      if (d >= R_out - 4.8) dens = (dx < 4 && dy < 4) ? 0.0 : dy > 21 ? 14.2 : 3.2;
      else if (d <= R_in + 3.8) dens = 0.6;
      else if (seg < 0.14) dens = 15.6;
      else if (d > 46.8) dens = (dx < 0 && dy < 0) ? 2.4 : 6.2;
      else dens = dy < 0 ? 10.6 : 13.8;
      setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 2);
    }

    // 4 heavy bolted stabilization brackets at cardinal points (part 3)
    for (const [bx, by] of [[cx, 19], [cx, 137], [19, cy], [137, cy]]) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) === 5 && Math.abs(dy) === 5) continue;
        setPx(bx + dx, by + dy, bd(bx + dx, by + dy, (dx < 0 || dy < 0) ? 0.6 : 7.8), 3);
      }
    }

    // EXACTLY 6 glowing energy nodes around inner ring lighting sequentially
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const nx = Math.round(cx + Math.cos(a) * 43.2);
      const ny = Math.round(cy + Math.sin(a) * 43.2);
      const lit = (i === activeNode || i === ((activeNode + 5) % 6));
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd > 5.0) continue;
        if (dd > 3.5) setPx(nx + dx, ny + dy, 2, 200);
        else setPx(nx + dx, ny + dy, lit ? 1 : 2, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return space_warp_gate_mono;
},
function(){
const sky_landing_pad_mono = (() => {
  // 空中発着ポート 1-bit木版調　12fps・24コマ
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
    const oy = Math.round(Math.sin(phase) * 3.0);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const seq = Math.floor(t / 3) % 8;
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Pulsing hover propulsion jets underneath platform
    const fl = 13 + Math.round(pulse * 10);
    for (const [jx, jy] of [[46, 99], [78, 105], [110, 99]]) {
      for (let j = 0; j < fl; j++) {
        const y = jy + oy + j;
        if (y >= S - 8) break;
        const frac = j / Math.max(1, fl - 1);
        const hw = Math.max(2, Math.round(8.5 - frac * 6.5));
        for (let dx = -hw - 1; dx <= hw + 1; dx++) {
          if (Math.abs(dx) === hw + 1) {
            if ((j + t) % 2 === 0 && frac < 0.88) setGlow(jx + dx, y, 2);
            continue;
          }
          if (frac > 0.65 && ((dx + j + t) & 1)) continue;
          setGlow(jx + dx, y, bd(jx + dx, y, frac < 0.35 && Math.abs(dx) < hw - 2 ? 0.0 : frac < 0.72 ? 4.4 : 10.6));
        }
      }
    }

    // Side hull thickness of octagonal hovering landing pad (part 1)
    for (let y = 78; y <= 97; y++) {
      const u = (y - 78) / 19;
      const hw = Math.round(57 - u * 8.5);
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 8.4;
        if (y >= 91) dens = 13.8;
        else if (dx < -25) dens = 4.2;
        else if (dx > 25) dens = 12.2;
        if (Math.abs(dx) === 32) dens = 15.6;
        setPx(cx + dx, y + oy, bd(cx + dx, y + oy, dens), 1);
      }
    }
    // Flat octagonal upper landing deck (part 2)
    for (let dy = -23; dy <= 21; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 8 ? 57 : Math.max(31, 57 - (ad - 8) * 2.0);
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 4.2;
        if (ad >= 20 || Math.abs(dx) >= hw - 4) dens = 1.6;
        else if (dx < -8 && dy < 0) dens = 2.4;
        const d = Math.hypot(dx / 32.5, dy / 13.0);
        if (d > 0.85 && d <= 1.0) dens = 0.0;
        else if (d < 0.25) dens = 0.0;
        setPx(cx + dx, 76 + oy + dy, bd(cx + dx, 76 + oy + dy, dens), 2);
      }
    }
    // Underside engine cowling housings
    for (const [jx, jy] of [[46, 95], [78, 101], [110, 95]]) {
      for (let x = jx - 10; x <= jx + 10; x++) {
        setPx(x, jy + oy, 2, 1);
        setPx(x, jy + 2 + oy, Math.abs(x - jx) < 7 ? 1 : 2, 1);
      }
    }

    // Compact air-traffic control booth on back-left edge (part 3)
    for (let y = 34; y <= 61; y++) for (let x = 29; x <= 55; x++) {
      setPx(x, y + oy, bd(x, y + oy, y <= 35 ? 0.0 : x > 46 ? 11.4 : y > 49 ? 5.2 : 2.0), 3);
    }
    for (let x = 34; x <= 50; x++) {
      if (Math.abs(x - 42) <= 1) continue;
      setPx(x, 40 + oy, 1, 200); setPx(x, 41 + oy, 1, 200);
      setPx(x, 42 + oy, 2, 200); setPx(x, 43 + oy, 2, 200);
    }
    // Thin rooftop radar antenna
    for (let y = 23; y <= 34; y++) setGlow(42, y + oy, 2), setGlow(43, y + oy, 2);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(42 + dx, 21 + oy + dy, (t % 12 < 6) ? 1 : 2, 3);
    }

    // 8 sequential perimeter guide lamps around octagon rim
    const lamps = [
      [29, 72], [44, 57], [78, 55], [112, 57],
      [127, 72], [114, 88], [78, 93], [42, 88],
    ];
    for (let i = 0; i < lamps.length; i++) {
      const [lx, ly] = lamps[i];
      const lit = (i === seq || i === ((seq + 7) % 8));
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        setPx(lx + dx, ly + oy + dy, (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? 2 : lit ? 1 : bd(lx, ly, 12.2), 200);
      }
    }

    flush();
    return canvas;
  };
})();
return sky_landing_pad_mono;
},
function(){
const terra_weather_tower_mono = (() => {
  // 気象制御タワー 1-bit木版調　12fps・36コマ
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
  function drawCloudPuff(cx, cy, r, fade) {
    for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 3; dx <= r + 3; dx++) {
      const d = Math.hypot(dx / (r + 2.5), dy / Math.max(1, r));
      if (d > 1.15) continue;
      if (fade && ((dx + dy) & 1)) continue;
      setGlow(cx + dx, cy + dy, d > 0.88 ? 2 : 1);
    }
  }
  function drawTiltedRing(cx, cy, rx, ry, tiltSign, front, spin, lid) {
    for (let dy = -ry - 11; dy <= ry + 11; dy++) for (let dx = -rx - 4; dx <= rx + 4; dx++) {
      const lx = dx, ly = dy - dx * 0.22 * tiltSign;
      if (front && ly < 0) continue;
      if (!front && ly >= 0) continue;
      const dOut = Math.hypot(lx / (rx + 3.2), ly / (ry + 3.2));
      const dIn = Math.hypot(lx / Math.max(1, rx - 3.6), ly / Math.max(1, ry - 3.6));
      if (dOut > 1.0 || dIn < 1.0) continue;
      const ang = Math.atan2(ly / ry, lx / rx) + spin;
      const dot = Math.sin(ang * 3) > 0.65;
      setPx(cx + dx, cy + dy, dot ? 1 : bd(cx + dx, cy + dy, dy < 0 ? 1.6 : 6.2), lid);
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
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Expanding soft vapor cloud wisps drifting off weather apex
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 9) % N) / N;
      const side = (i % 2 === 0) ? -1 : 1;
      const px = Math.round(cx + side * (9 + u * 33));
      const py = Math.round(38 - u * 23 + Math.sin(u * 4 + i) * 3.0);
      drawCloudPuff(px, py, u < 0.3 ? 4 : u < 0.7 ? 6 : 4, u > 0.55);
    }

    // Back halves of 3 rotating tilted rings (parts 1..3)
    drawTiltedRing(cx, 46, 34, 9.5, 1, false, phase, 1);
    drawTiltedRing(cx, 46, 27, 8.0, -1, false, -phase + 0.8, 2);
    drawTiltedRing(cx, 46, 21, 13.0, 0.4, false, phase * 1.5, 3);

    // Slender streamlined white futuristic spire tower (part 4)
    for (let y = 55; y <= 137; y++) {
      const u = (y - 55) / 82;
      let hw = Math.round(6.5 + Math.pow(u, 1.8) * 25.5);
      if (y >= 136) hw = 34;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 2.0;
        if (dx <= -hw + 5) dens = 0.0;
        else if (dx >= hw - 5) dens = 7.4;
        else if (y <= 72 && Math.abs(dx) <= 1) dens = 0.0;
        if ((y >= 84 && y <= 85) || (y >= 107 && y <= 108) || (y >= 126 && y <= 127)) dens = 12.2;
        if (y >= 111 && y <= 133 && Math.abs(dx) >= hw - 6) dens = dx < 0 ? 0.6 : 11.4;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 4);
      }
    }

    // Luminous atmospheric control core orb atop spire (part 5)
    for (let dy = -13; dy <= 13; dy++) for (let dx = -13; dx <= 13; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 12.8) continue;
      let dens = 8.4;
      if (d < 5.5 + pulse * 1.8) dens = 0.0;
      else if (d < 9.5) dens = 2.6;
      else if (dx < 0 && dy < 0) dens = 4.2;
      setPx(cx + dx, 46 + dy, bd(cx + dx, 46 + dy, dens), 5);
    }

    // Front halves of all 3 rotating weather-control rings (parts 6..8)
    drawTiltedRing(cx, 46, 34, 9.5, 1, true, phase, 6);
    drawTiltedRing(cx, 46, 27, 8.0, -1, true, -phase + 0.8, 7);
    drawTiltedRing(cx, 46, 21, 13.0, 0.4, true, phase * 1.5, 8);

    flush();
    return canvas;
  };
})();
return terra_weather_tower_mono;
},
function(){
const asteroid_mining_rig_mono = (() => {
  // 小惑星採掘プラント 1-bit木版調　12fps・24コマ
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
  function drawBeam(x0, y0, x1, y1, r, colFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) setPx(cx + dx, cy + dy, colFn(cx + dx, cy + dy), lid);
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
    const pump = Math.round(Math.sin((t / N) * Math.PI * 4) * 6.0);
    const lampOn = (t % 8) < 4;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Craggy lumpy gray asteroid boulder mass at bottom (part 1)
    const cx = 78, cy = 112;
    for (let dy = -25; dy <= 24; dy++) for (let dx = -53; dx <= 53; dx++) {
      const ang = Math.atan2(dy, dx);
      const lumpy = 1.0 + 0.14 * Math.sin(ang * 5 + 0.6) + 0.08 * Math.cos(ang * 7);
      const d = Math.hypot(dx / 49.5, dy / 21.5) / lumpy;
      if (d > 1.0) continue;
      let dens = 10.6;
      if (dy < -8 && dx < 17) dens = 6.2;
      else if (dy > 8 || dx > 25) dens = 14.5;
      if (Math.hypot(dx + 25, dy - 4) < 8.0 || Math.hypot(dx - 23, dy + 2) < 6.8) dens = 15.2;
      if (Math.hypot(dx + 27, dy - 2) < 3.2) dens = 4.2;
      setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 1);
    }

    // Twin cylindrical fuel storage tanks bolted onto right side (parts 2, 3)
    for (let ti = 0; ti < 2; ti++) {
      const tx = ti === 0 ? 101 : 118;
      for (let y = 67; y <= 97; y++) for (let dx = -6; dx <= 6; dx++) {
        let dens = 6.8;
        if (dx <= -2) dens = 1.6;
        else if (dx >= 4) dens = 13.0;
        if (y <= 69 || (y >= 81 && y <= 83) || y >= 95) dens = dx < 0 ? 2.0 : 14.5;
        setPx(tx + dx, y, bd(tx + dx, y, dens), 2 + ti);
      }
    }

    // Yellow steel lattice derrick truss tower anchored atop asteroid (part 4)
    drawBeam(46, 97, 63, 25, 3.0, (x, y) => bd(x, y, 4.2), 4);
    drawBeam(93, 97, 76, 25, 3.0, (x, y) => bd(x, y, 8.8), 4);
    for (const [y0, y1, x0L, x0R, x1L, x1R] of [
      [80, 97, 50, 88, 46, 93],
      [57, 80, 57, 82, 50, 88],
      [34, 57, 61, 78, 57, 82],
    ]) {
      drawBeam(x0L, y0, x0R, y0, 2.0, (x, y) => bd(x, y, 3.2), 4);
      drawBeam(x0L, y0, x1R, y1, 1.1, () => 2, 4);
      drawBeam(x0R, y0, x1L, y1, 1.1, () => 2, 4);
    }
    // Top pulley cap & blinking work lamp
    for (let y = 23; y <= 26; y++) for (let x = 59; x <= 80; x++) setPx(x, y, bd(x, y, y <= 24 ? 1.6 : 8.4), 5);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) setPx(70 + dx, 19 + dy, lampOn ? 1 : 2, 5);
    }
    if (lampOn) { setGlow(64, 19, 2); setGlow(76, 19, 2); setGlow(70, 14, 2); }

    // Vertical pumping drilling shaft plunging into asteroid rock (part 6)
    const dyS = pump;
    for (let y = 27 + dyS; y <= 97; y++) for (let dx = -4; dx <= 4; dx++) {
      let dens = dx < 0 ? 1.4 : dx >= 3 ? 13.8 : 7.8;
      if ((y - dyS) % 8 <= 1) dens = 15.6;
      setPx(70 + dx, y, bd(70 + dx, y, dens), 6);
    }
    // Sliding drill motor housing carriage block (part 7)
    for (let y = 44 + dyS; y <= 59 + dyS; y++) for (let x = 59; x <= 81; x++) {
      setPx(x, y, bd(x, y, y < 48 + dyS ? 1.2 : y > 55 + dyS ? 10.6 : 5.4), 7);
    }
    // Excavation dust sparks around base hole
    if (pump > 2) {
      setGlow(58, 96, 2); setGlow(82, 96, 2); setGlow(63, 91, 2);
      setGlow(59, 96, 1); setGlow(81, 96, 1);
    }

    flush();
    return canvas;
  };
})();
return asteroid_mining_rig_mono;
},
function(){
const neon_cyber_diner_mono = (() => {
  // ネオン深夜ダイナー 1-bit木版調　12fps・24コマ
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
    const bandShift = Math.floor(t / 3) % 8;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Rising white steam puffs curling out of rooftop exhaust vent (crisp dark rim so readable on light cards!)
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % N) / N;
      const sx = Math.round(110 + Math.sin(u * Math.PI * 2 + i) * 5.2);
      const sy = Math.round(52 - u * 34);
      const rad = u < 0.35 ? 4.5 : u < 0.7 ? 6.5 : 4.5;
      for (let dy = -Math.ceil(rad) - 1; dy <= Math.ceil(rad) + 1; dy++) {
        for (let dx = -Math.ceil(rad) - 1; dx <= Math.ceil(rad) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 1.0) continue;
          if (u > 0.65 && ((dx + dy + t) & 1)) continue;
          setGlow(sx + dx, sy + dy, d > rad - 0.5 ? 2 : 1);
        }
      }
    }

    // Rooftop kitchen exhaust hood pipe vent & AC box (parts 1, 2)
    for (let y = 51; y <= 65; y++) for (let x = 103; x <= 116; x++) {
      setPx(x, y, bd(x, y, y <= 52 ? 0.0 : x < 107 ? 2.4 : 6.2), 1);
    }
    for (let y = 55; y <= 64; y++) for (let x = 38; x <= 59; x++) {
      setPx(x, y, bd(x, y, y <= 56 ? 1.6 : x > 53 ? 13.0 : 8.4), 2);
    }

    // Streamlined retro-futuristic silver & dark-navy metal diner building (part 3)
    for (let y = 63; y <= 120; y++) {
      let xL = 19, xR = 137;
      if (y < 65) { xL = 29; xR = 126; }
      else if (y < 67) { xL = 23; xR = 132; }
      else if (y < 69) { xL = 21; xR = 135; }
      else if (y >= 116) { xL = 21; xR = 135; }
      for (let x = xL; x <= xR; x++) {
        let dens = 4.2;
        if (y <= 67) dens = x < 88 ? 0.0 : 2.0;
        else if (y >= 109) dens = 14.5;
        else if (y >= 103) dens = 10.6;
        else if (x <= 25 || x >= 131) dens = 9.4;
        if (y === 72 || y === 99) dens = 1.6;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }

    // Double sequential neon tube bands wrapping roofline
    for (let x = 21; x <= 135; x++) {
      const seg = Math.floor((x - 21) / 14);
      const hotA = (seg % 2 === 0) ? (bandShift < 4) : (bandShift >= 4);
      const hotB = !hotA;
      setPx(x, 74, hotA ? 1 : bd(x, 74, 7.8), 200);
      setPx(x, 75, hotA ? 1 : bd(x, 75, 9.8), 200);
      setPx(x, 76, 2, 200);
      setPx(x, 80, hotB ? 1 : bd(x, 80, 6.2), 200);
      setPx(x, 81, hotB ? 1 : bd(x, 81, 8.8), 200);
      setPx(x, 82, 2, 200);
    }

    // Wide horizontal warm-lit diner front glass bay (no text/people)
    for (let y = 86; y <= 103; y++) for (let x = 29; x <= 103; x++) {
      if (x === 54 || x === 55 || x === 79 || x === 80) { setPx(x, y, 1, 200); continue; }
      let dens = 4.2;
      if (y <= 91) dens = 0.0;
      else if (y >= 98) dens = 14.8;
      if (Math.abs((x - 31) + (y - 86) - 21) < 3.5 && y < 98) dens = 0.0;
      if (y === 86 || y === 103 || x === 29 || x === 103) dens = 15.8;
      setPx(x, y, bd(x, y, dens), 200);
    }

    // Sliding entrance door at right end with chrome overhang
    for (let y = 86; y <= 116; y++) for (let x = 110; x <= 126; x++) {
      if (y === 86 || x === 110 || x === 126) setPx(x, y, 1, 200);
      else setPx(x, y, y < 101 ? bd(x, y, 4.2) : 2, 200);
    }
    setPx(118, 97, 1, 200); setPx(118, 98, 1, 200);
    for (let x = 107; x <= 129; x++) setPx(x, 84, 1, 200), setPx(x, 85, 2, 200);

    flush();
    return canvas;
  };
})();
return neon_cyber_diner_mono;
},
function(){
const hydro_dome_tower_mono = (() => {
  // 水耕高層ファーム 1-bit木版調　12fps・30コマ
  const S = 156;
  const N = 30;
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
    const litFloor = Math.floor(t / 6) % 5;
    const elevY = Math.round(78 + Math.sin(phase) * 40);
    const cx = 78;
    ink.fill(0); part.fill(0);

    // Rooftop silver dome crown cap (part 1)
    for (let dy = -13; dy <= 0; dy++) {
      const hw = Math.round(34 * Math.sqrt(Math.max(0, 1 - (dy / 13.8) ** 2)));
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, 30 + dy, bd(cx + dx, 30 + dy, dy <= -8 ? 0.0 : dx > 13 ? 8.4 : 3.2), 1);
      }
    }

    // Glass tower interior shell (part 2)
    for (let y = 30; y <= 126; y++) for (let x = 44; x <= 112; x++) {
      if (x <= 45 || x >= 111) setPx(x, y, bd(x, y, 4.2), 2);
      else if (x <= 48 || x >= 108) setPx(x, y, bd(x, y, 8.8), 2);
      else setPx(x, y, bd(x, y, 14.5), 2);
    }

    // EXACTLY 5 stacked circular green hydroponic farm discs inside glass tower
    for (let f = 0; f < 5; f++) {
      const fy = 116 - f * 19;
      const isLit = (f === litFloor);
      // White floor disc slab
      for (let dx = -32; dx <= 32; dx++) {
        setPx(cx + dx, fy, bd(cx + dx, fy, dx < 4 ? 0.0 : 3.2), 200);
        setPx(cx + dx, fy + 1, bd(cx + dx, fy + 1, 2.4), 200);
        setPx(cx + dx, fy + 2, 2, 200);
      }
      // Lush leafy crop mounds flanking central elevator shaft
      for (let dx = -27; dx <= 27; dx++) {
        if (Math.abs(dx) <= 5) continue;
        const mound = (Math.abs(dx) % 10 < 6) ? 7 : 5;
        for (let dy = 1; dy <= mound; dy++) {
          let dens = dy >= mound - 1 ? 2.4 : dy >= mound - 3 ? 6.8 : 11.4;
          if (!isLit && dy >= mound - 1) dens += 3.5;
          setPx(cx + dx, fy - dy, bd(cx + dx, fy - dy, dens), 200);
        }
      }
      // Ceiling grow-light strip under slab above
      for (let dx = -25; dx <= 25; dx++) {
        if (Math.abs(dx) <= 5) continue;
        setPx(cx + dx, fy - 12, isLit ? 1 : bd(cx + dx, fy - 12, 8.4), 200);
        setPx(cx + dx, fy - 13, isLit ? 1 : bd(cx + dx, fy - 13, 10.6), 200);
      }
    }

    // Central transparent elevator shaft & glowing vertical elevator car
    for (let y = 31; y <= 125; y++) {
      setPx(73, y, 2, 200); setPx(83, y, 2, 200);
      if (Math.abs(y - elevY) <= 5) {
        for (let x = 74; x <= 82; x++) {
          setPx(x, y, (Math.abs(y - elevY) === 5 || x === 74 || x === 82) ? 2 : 1, 200);
        }
      } else {
        for (let x = 74; x <= 82; x++) setPx(x, y, bd(x, y, x === 78 ? 8.8 : 14.2), 200);
      }
    }

    // Crisp vertical glass sheen streaks
    for (let y = 32; y <= 124; y++) {
      if (y % 8 !== 0) { setPx(51, y, 1, 200); setPx(52, y, 1, 200); }
      if (y < 101 && y % 6 === 0) setPx(105, y, 1, 200);
    }

    // Sturdy silver cylindrical base foundation plinth (part 3)
    for (let y = 126; y <= 137; y++) {
      const hw = y >= 132 ? 38 : 36;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, y, bd(cx + dx, y, y <= 128 ? 0.6 : dx < -16 ? 3.2 : dx > 19 ? 11.4 : 6.2), 3);
      }
    }

    flush();
    return canvas;
  };
})();
return hydro_dome_tower_mono;
}
]);
