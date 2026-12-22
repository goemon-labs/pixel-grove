window.pixelBatch("3421-16bit",[
function(){
const quantum_core_unit_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 34],      // 1: dark outline
    [138, 86, 16],     // 2: gold brass deep
    [198, 138, 28],    // 3: gold brass mid
    [246, 198, 62],    // 4: gold brass bright
    [255, 240, 152],   // 5: gold specular glint
    [34, 38, 54],      // 6: black control cylinder deep
    [68, 76, 100],     // 7: dark steel mid
    [122, 136, 164],   // 8: steel highlight
    [192, 206, 228],   // 9: top cap rim glint
    [26, 146, 214],    // 10: quantum cyan deep
    [98, 228, 255],    // 11: quantum cyan bright
    [228, 252, 255],   // 12: quantum core white-cyan
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;

    main.fill(0);
    part.fill(0);

    // Top wide steel ceiling mount flange plate (3/4 oblique)
    for (let dy = -3; dy <= 5; dy++) {
      const hw = dy < 0 ? 22 + dy : 22;
      for (let dx = -hw; dx <= hw; dx++) {
        const c = dy < -1 ? 9 : dy < 2 ? 8 : dx < -8 ? 7 : 6;
        pset(37 + dx, 12 + dy, c);
      }
    }
    // Small hanging dark side clamps
    for (const sx of [18, 56]) {
      pset(sx, 17, 7); pset(sx, 18, 6);
    }
    commit(true);

    // Curved delicate gold cryogenic coaxial cooling loops flanking chandelier
    for (const [y0, y1, spread] of [[18, 30, 17], [30, 41, 13], [41, 51, 9]]) {
      const ym = (y0 + y1) / 2;
      for (let y = y0; y <= y1; y++) {
        const u = (y - ym) / ((y1 - y0) / 2);
        const arc = Math.round(spread + Math.sqrt(Math.max(0, 1 - u * u)) * 3);
        pset(37 - arc, y, 4); pset(37 - arc + 1, y, 3);
        pset(37 + arc, y, 2); pset(37 + arc - 1, y, 3);
      }
    }
    // Vertical brass suspension rods piercing down between tiers
    for (const rx of [25, 31, 43, 49]) {
      const maxY = Math.abs(rx - 37) > 8 ? 39 : 50;
      for (let y = 17; y <= maxY; y++) {
        pset(rx, y, rx < 37 ? 5 : 3);
      }
    }
    commit(true);

    // Central dark black vertical quantum control cylinder inside gold cage
    for (let y = 17; y <= 52; y++) {
      const hw = y > 46 ? 4 : 5;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 6;
        if (dx <= -3) c = 8;
        else if (dx === -2) c = 7;
        // Faint glowing cyan core rings along control tube
        if ((y === 25 || y === 36 || y === 46) && Math.abs(dx) <= 3) c = 11;
        pset(37 + dx, y, c);
      }
    }
    commit(true);

    // Multi-tiered golden chandelier cooling flange discs (4 stepped wide discs!)
    const tiers = [
      { y: 20, hw: 18 },
      { y: 30, hw: 16 },
      { y: 40, hw: 13 },
      { y: 49, hw: 10 }
    ];
    for (const tr of tiers) {
      for (let dy = -1; dy <= 2; dy++) {
        const w = tr.hw - (dy === 2 ? 1 : 0);
        for (let dx = -w; dx <= w; dx++) {
          let c = 3;
          if (dy === -1) c = dx < 4 ? 5 : 4;
          else if (dy === 0) c = dx < -4 ? 4 : dx > w - 4 ? 2 : 3;
          else if (dy === 1) c = dx < -6 ? 3 : 2;
          else c = 2;
          // Brass edge rivet glints
          if (dy === 0 && Math.abs(dx) % 6 === 0) c = 5;
          pset(37 + dx, tr.y + dy, c);
        }
      }
      commit(true);
    }

    // Bottom glowing quantum processor emitter tip & pulsing cyan ring
    for (let y = 52; y <= 58; y++) {
      const hw = y < 56 ? 4 : 2;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, y, dyTone(dx, y));
      }
    }
    function dyTone(dx, y) {
      return y >= 56 ? (pulse > 0.4 ? 12 : 11) : dx < 0 ? 4 : 2;
    }
    commit(true);

    // Pulsing cyan ring halo at bottom core tip
    const ringR = 5 + Math.round(pulse * 5);
    for (let dx = -ringR; dx <= ringR; dx++) {
      if (Math.abs(dx) >= ringR - 2) {
        gset(37 + dx, 58, pulse > 0.5 ? 12 : 11);
        gset(37 + dx, 59, 10);
      } else if ((dx + t) & 1) {
        gset(37 + dx, 59, 10);
      }
    }
    gset(37, 61, 12);
    if (pulse > 0.45) { gset(36, 60, 11); gset(38, 60, 11); }

    // Cyan quantum light particles zipping up and down between golden tiers!
    const particles = [
      { x: 26, dir: 1, off: 0 },
      { x: 48, dir: -1, off: 6 },
      { x: 32, dir: 1, off: 12 },
      { x: 42, dir: -1, off: 18 },
      { x: 22, dir: 1, off: 9 },
      { x: 52, dir: -1, off: 15 },
    ];
    for (const p of particles) {
      const span = 29;
      const u = ((t * 2 + p.off) % span) / span;
      const py = p.dir > 0 ? Math.round(21 + u * span) : Math.round(50 - u * span);
      gset(p.x, py, 12);
      gset(p.x, py - p.dir, 11);
      gset(p.x, py - p.dir * 2, 10);
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quantum_core_unit_16bit;
},
function(){
const factory_robot_arm_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 34],      // 1: dark outline
    [142, 52, 14],     // 2: industrial orange deep
    [214, 96, 22],     // 3: industrial orange mid
    [252, 152, 42],    // 4: industrial orange bright
    [255, 222, 122],   // 5: orange highlight
    [58, 66, 82],      // 6: gray base deep
    [104, 116, 138],   // 7: gray base mid
    [164, 178, 202],   // 8: gray base bright
    [224, 232, 244],   // 9: chrome highlight
    [28, 32, 44],      // 10: hazard black
    [32, 138, 228],    // 11: welding torch blue mid
    [118, 224, 255],   // 12: welding spark cyan bright
    [238, 254, 255],   // 13: spark white core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function capsule(x0, y0, x1, y1, r, cDark, cMid, cLit) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const cx = x0 + (x1 - x0) * k / steps;
      const cy = y0 + (y1 - y0) * k / steps;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.5) continue;
          const c = (dx < -r * 0.25 && dy < -r * 0.25) ? cLit : (dx > r * 0.35 || dy > r * 0.35) ? cDark : cMid;
          pset(Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function jointDisk(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        if (d <= 1.6) pset(cx + dx, cy + dy, 9);
        else if (d <= r - 1.3) pset(cx + dx, cy + dy, dy < 0 ? 8 : 6);
        else pset(cx + dx, cy + dy, dy < 0 && dx < 0 ? 8 : 10);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    // Smooth flexion bending forward/down to weld then lifting back up
    const bend = Math.sin(phase) * 0.5 + 0.5;

    const sx = 24, sy = 46; // shoulder pivot on pedestal
    const ex = Math.round(17 - bend * 3); // elbow leans back slightly when reaching down
    const ey = Math.round(24 - bend * 4);
    const wx = Math.round(42 + bend * 6); // wrist reaches forward right
    const wy = Math.round(20 + bend * 12);
    const tx = wx + 9;
    const ty = wy + 6;

    main.fill(0);
    part.fill(0);

    // Sturdy gray rotating pedestal base (NO floor!)
    for (let y = 51; y <= 60; y++) {
      const hw = y < 54 ? 11 : y < 58 ? 14 : 16;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = y < 53 ? 8 : y >= 58 ? 6 : 7;
        if (dx < -hw + 3 && y < 58) c = 8;
        if (dx > hw - 3) c = 6;
        // Hazard stripe band around middle collar
        if (y === 55 || y === 56) c = (((dx + y + 20) >> 1) & 1) ? 4 : 10;
        pset(24 + dx, y, c);
      }
    }
    // Rotating turret yoke above pedestal
    for (let y = 43; y <= 51; y++) {
      for (let dx = -7; dx <= 7; dx++) {
        pset(24 + dx, y, dx < -2 ? 4 : dx > 3 ? 2 : 3);
      }
    }
    commit(true);

    // Curved flexible hydraulic cable draped behind elbow
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const cx = Math.round(sx - 6 + (ex - sx + 4) * u - Math.sin(u * Math.PI) * 5);
      const cy = Math.round(sy - 4 + (ey - sy + 4) * u);
      pset(cx, cy, 10); pset(cx + 1, cy, 6);
    }
    commit(false);

    // Upper heavy orange arm link (shoulder -> elbow)
    capsule(sx, sy, ex, ey, 4, 2, 3, 4);
    // Highlight stripe
    capsule(sx - 1, sy - 1, ex - 1, ey - 1, 1, 4, 4, 5);
    commit(true);

    // Lower orange forearm link (elbow -> wrist)
    capsule(ex, ey, wx, wy, 3.3, 2, 3, 4);
    capsule(ex, ey - 1, wx, wy - 1, 1, 4, 5, 5);
    commit(true);

    // Chrome wrist head & blue welding torch nozzle
    capsule(wx, wy, tx, ty, 2.2, 6, 8, 9);
    // Blue plasma torch emitter collar
    pset(tx, ty, 11); pset(tx + 1, ty, 12);
    pset(tx, ty + 1, 11); pset(tx + 1, ty + 1, 13);
    commit(true);

    // Articulated round dark steel joint caps covering seams cleanly
    jointDisk(sx, sy, 4);
    jointDisk(ex, ey, 3.5);
    jointDisk(wx, wy, 2.8);
    commit(true);

    // Blue-white welding spark burst once per loop (around peak lower reach!)
    if (t >= 4 && t <= 13) {
      const age = t - 4;
      const ox = tx + 2, oy = ty + 2;
      if (age < 7) {
        gset(ox, oy, 13);
        gset(ox + 1, oy, 12); gset(ox, oy + 1, 12);
      }
      // Flying radial blue-white sparks fanning out and fading
      const rays = [
        [1, -1], [2, 0], [1, 1], [-1, 1], [0.5, -1.6], [1.6, 1.3], [-0.4, 1.8]
      ];
      for (let i = 0; i < rays.length; i++) {
        const dist = age * 1.1 + (i % 2);
        if (dist > 8) continue;
        const px = Math.round(ox + rays[i][0] * dist);
        const py = Math.round(oy + rays[i][1] * dist + age * age * 0.06);
        const sc = age < 3 ? 13 : age < 6 ? 12 : 11;
        gset(px, py, sc);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return factory_robot_arm_16bit;
},
function(){
const ai_mainframe_core_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 12, 24],      // 1: dark outline
    [28, 30, 46],      // 2: obsidian pillar deep
    [48, 52, 74],      // 3: obsidian pillar mid
    [82, 90, 122],     // 4: bevel armor highlight
    [138, 150, 186],   // 5: sharp metallic specular
    [22, 118, 188],    // 6: cyan circuit dim
    [88, 224, 255],    // 7: cyan circuit / ring bright
    [224, 252, 255],   // 8: cyan hot white pulse
    [146, 22, 38],     // 9: red core lens deep
    [234, 48, 62],     // 10: red core lens mid
    [255, 134, 128],   // 11: red lens bright
    [255, 242, 238],   // 12: white optical lens glint
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const pulseIdx = Math.floor(t / 2) % 12;

    main.fill(0);
    part.fill(0);

    // Tall obsidian hexagonal monolith prism chassis (faceted 3-plane 3/4 view)
    for (let y = 7; y <= 65; y++) {
      let hw = 20;
      if (y <= 15) hw = 4 + Math.round((y - 7) * 2.0);
      else if (y >= 57) hw = 4 + Math.round((65 - y) * 2.0);

      for (let dx = -hw; dx <= hw; dx++) {
        // Hexagonal prism beveled side shading (left bright, center mid, right deep)
        let c = 3;
        if (y <= 14) c = dx < 0 ? 5 : dx < 8 ? 4 : 3;
        else if (y >= 58) c = dx < -6 ? 3 : 2;
        else if (dx <= -hw + 5) c = dx <= -hw + 1 ? 5 : 4;
        else if (dx >= hw - 5) c = 2;

        // Vertical beveled hex edge seams
        if (y > 14 && y < 58 && (dx === -hw + 6 || dx === hw - 6)) c = 1;
        if (y === 15 || y === 57) c = dx < 0 ? 4 : 2;
        // Subtle armored cooling ribs near top & bottom
        if ((y === 18 || y === 54) && Math.abs(dx) < hw - 7) c = 1;
        pset(37 + dx, y, c);
      }
    }

    // Thin cyan circuit traces running symmetrically up/down sides & lighting in wave!
    for (let i = 0; i < 6; i++) {
      const ly = 21 + i * 6;
      const litL = ((pulseIdx === i) || (pulseIdx === (i + 1) % 12));
      const litR = ((pulseIdx === (11 - i)) || (pulseIdx === (10 - i)));
      const cL = litL ? 8 : 6;
      const cR = litR ? 8 : 6;
      // Left circuit trace arm
      for (let x = 22; x <= 26; x++) pset(x, ly, x === 24 && litL ? 7 : cL);
      pset(22, ly + 1, cL); pset(22, ly + 2, cL);
      // Right circuit trace arm
      for (let x = 48; x <= 52; x++) pset(x, ly, x === 50 && litR ? 7 : cR);
      pset(52, ly + 1, cR); pset(52, ly + 2, cR);
    }
    // Top & bottom vertical bus traces linking into center core
    for (let y = 13; y <= 23; y++) {
      const c = (pulseIdx % 6 === ((y - 13) >> 1)) ? 8 : 7;
      pset(37, y, c);
    }
    for (let y = 49; y <= 59; y++) {
      const c = (pulseIdx % 6 === ((59 - y) >> 1)) ? 8 : 7;
      pset(37, y, c);
    }

    // Concentric red & cyan optical AI lens eye embedded in center!
    const cx = 37, cy = 36;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2) continue;
        if (d >= 10.6) {
          // Outer dark chrome bezel ring
          pset(cx + dx, cy + dy, dy < -3 && dx < 3 ? 5 : dy > 4 ? 2 : 4);
        } else if (d >= 8.4) {
          // Glowing cyan outer concentric ring
          pset(cx + dx, cy + dy, breathe > 0.55 ? 8 : 7);
        } else if (d >= 6.8) {
          pset(cx + dx, cy + dy, 1);
        } else if (d >= 4.2) {
          // Deep crimson iris band breathing with brightness
          const glow = breathe > 0.6 ? 11 : breathe > 0.25 ? 10 : 9;
          pset(cx + dx, cy + dy, (dx < 0 && dy < 0 && breathe > 0.3) ? 11 : glow);
        } else if (d >= 2.2) {
          // Inner cyan pupil ring
          pset(cx + dx, cy + dy, breathe > 0.35 ? 8 : 7);
        } else {
          // Piercing red-white core heart
          pset(cx + dx, cy + dy, breathe > 0.45 ? 12 : 11);
        }
      }
    }
    // Crisp top-left optical lens specular dot
    pset(cx - 2, cy - 2, 12);
    pset(cx - 3, cy - 1, 12);
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ai_mainframe_core_16bit;
},
function(){
const cyber_deck_terminal_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 12, 28],      // 1: dark outline
    [30, 26, 48],      // 2: black casing deep
    [54, 46, 84],      // 3: dark purple casing mid
    [104, 62, 152],    // 4: vivid purple trim mid
    [158, 98, 214],    // 5: purple edge highlight
    [22, 118, 182],    // 6: holo cyan deep
    [72, 218, 255],    // 7: holo cyan bright
    [214, 252, 255],   // 8: holo wave hot white-cyan
    [206, 46, 134],    // 9: pink LED dim
    [255, 118, 204],   // 10: pink LED bright
    [255, 224, 246],   // 11: pink LED core glint
    [98, 112, 146],    // 12: keycap slate
    [146, 162, 196],   // 13: antenna / dial metal
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ledStep = Math.floor(t / 2) % 8;

    main.fill(0);
    part.fill(0);

    // Tiny folding stub antenna rising off rear-left corner
    for (let y = 13; y <= 36; y++) {
      pset(14, y, y < 18 ? 13 : 3);
      pset(15, y, 2);
    }
    pset(14, 12, (t % 12 < 6) ? 11 : 9);
    commit(true);

    // Hinged metallic side bracket holding open holo screen frame
    for (let y = 34; y <= 40; y++) {
      for (let x = 16; x <= 57; x++) {
        pset(x, y, y < 36 ? 5 : 4);
      }
    }
    commit(true);

    // Angular black & purple portable cyber-deck keyboard console (3/4 oblique perspective)
    for (let y = 39; y <= 59; y++) {
      const v = (y - 39) / 20;
      const xL = Math.round(16 - v * 6);
      const xR = Math.round(58 + v * 6);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 41) c = 5;
        else if (y >= 55) c = 2; // thick front deck lip
        else if (x <= xL + 3 || x >= xR - 3) c = 4; // bold purple side armor grips
        else if (y === 54) c = 5;
        // Side rotary dial / port detail
        if (y >= 56 && y <= 57 && (x === 18 || x === 19 || x === 54 || x === 55)) c = 7;
        pset(x, y, c);
      }
    }

    // Tactile cyber-deck key matrix + glowing sequential pink LED key row! (no text)
    for (let row = 0; row < 3; row++) {
      const ky = 43 + row * 4;
      const cols = 8;
      for (let col = 0; col < cols; col++) {
        const kx = 19 + col * 4 + (row === 1 ? -1 : row === 2 ? -2 : 0);
        const isLedRow = row === 0;
        const lit = isLedRow && (col === ledStep || col === ((ledStep + 7) % 8));
        for (let dy = 0; dy < 3; dy++) {
          for (let dx = 0; dx < 3; dx++) {
            if (isLedRow) {
              pset(kx + dx, ky + dy, lit ? (dx === 1 && dy === 1 ? 11 : 10) : 9);
            } else {
              pset(kx + dx, ky + dy, dy === 0 ? 12 : dy === 2 ? 2 : 3);
            }
          }
        }
      }
    }
    // Wide purple space bar / trackpad glow accent
    for (let x = 28; x <= 46; x++) {
      pset(x, 51, 2);
      pset(x, 52, (x % 6 === 0) ? 7 : 6);
    }
    commit(true);

    // Translucent (checkerboard-dithered!) cyan holographic screen floating open above hinge!
    for (let y = 13; y <= 36; y++) {
      const v = (36 - y) / 23;
      const xL = Math.round(18 + v * 2);
      const xR = Math.round(56 - v * 2);
      for (let x = xL; x <= xR; x++) {
        const onFrame = (y === 13 || y === 36 || x === xL || x === xR);
        const isCorner = (y <= 16 || y >= 33) && (x <= xL + 2 || x >= xR - 2);
        // Scrolling dual waveform graph across holo display (NO text!)
        const wave1 = 22 + Math.round(Math.sin((x - xL) * 0.32 - phase * 2) * 4.2);
        const wave2 = 28 + Math.round(Math.cos((x - xL) * 0.24 + phase * 1.0) * 2.8);
        const onWave1 = Math.abs(y - wave1) <= 1 && y >= 15 && y <= 34;
        const onWave2 = Math.abs(y - wave2) === 0 && y >= 15 && y <= 34;
        const onGrid = (y === 24 || x === 37);

        if (onFrame) {
          gset(x, y, isCorner ? 8 : 7);
        } else if (onWave1) {
          gset(x, y, y === wave1 ? 8 : 7);
        } else if (onWave2) {
          gset(x, y, 10); // contrasting pink secondary signal trace
        } else if (onGrid) {
          if ((x + y) & 1) gset(x, y, 6);
        } else if ((x % 2 === 0) && (y % 2 === 0)) {
          gset(x, y, 2); // subtle dark cyber holo backdrop so bright waveforms pop cleanly!
        } else if (((x + y) % 4 === 0)) {
          gset(x, y, 6);
        }
      }
    }
    // Floating cyan emitter beam dots from hinge to bottom edge of holo screen
    for (let x = 22; x <= 52; x += 6) {
      gset(x, 37, 7);
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_deck_terminal_16bit;
},
function(){
const deep_space_probe_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 38],      // 1: dark outline
    [138, 86, 16],     // 2: gold foil deep
    [198, 138, 24],    // 3: gold foil mid
    [244, 194, 52],    // 4: gold foil bright
    [255, 240, 146],   // 5: gold specular glint
    [152, 164, 188],   // 6: white dish shade
    [206, 216, 232],   // 7: white dish mid
    [242, 246, 255],   // 8: white dish bright
    [255, 255, 255],   // 9: pure white highlight
    [68, 76, 98],      // 10: boom dark metal
    [118, 130, 156],   // 11: boom silver mid
    [32, 148, 232],    // 12: blue beacon dim
    [118, 224, 255],   // 13: blue beacon bright
    [228, 252, 255],   // 14: beacon hot white-cyan
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(phase) * 2.0);
    const bob = Math.round(Math.cos(phase) * 1.1);
    const blink = (t % 12) < 4;

    const cx = 36, cy = 32 + bob;
    main.fill(0);
    part.fill(0);

    // 3 slender extended instrument booms fanning outward (NO stars!)
    // Boom 1: long magnetometer boom down-left
    const b1x = 9, b1y = 58 + bob - sway;
    line(cx - 5, cy + 5, b1x, b1y, 11, 2);
    line(cx - 5, cy + 5, b1x, b1y, 10, 1);
    // Tip sensor cube + blinking blue observation lamp!
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) pset(b1x + dx, b1y + dy, dy < 0 ? 11 : 10);
    }
    pset(b1x, b1y, blink ? 14 : 12);

    // Boom 2: RTG power boom lower-right
    const b2x = 61, b2y = 50 + bob + sway;
    line(cx + 6, cy + 6, b2x, b2y, 10, 3);
    line(cx + 6, cy + 6, b2x, b2y, 11, 1);
    // Finned cylindrical RTG core at tip
    for (let i = -3; i <= 3; i++) {
      const fx = b2x - 4 + i, fy = b2y - 3 + Math.round(i * 0.5);
      pset(fx, fy - 2, 11); pset(fx, fy - 1, 10); pset(fx, fy, 10);
    }

    // Boom 3: plasma wave antenna boom upper-right
    const b3x = 64, b3y = 20 + bob - sway;
    line(cx + 6, cy - 2, b3x, b3y, 11, 1);
    pset(b3x, b3y, blink ? 14 : 13);
    commit(true);

    // Gold-foil octagonal central spacecraft bus body
    for (let y = cy + 3; y <= cy + 16; y++) {
      const hw = (y <= cy + 5 || y >= cy + 14) ? 7 : 9;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (y <= cy + 5) c = dx < 2 ? 5 : 4;
        else if (y >= cy + 13) c = 2;
        else if (dx <= -4) c = ((dx + y) & 1) ? 5 : 4;
        else if (dx >= 4) c = ((dx * 2 + y) % 3 === 0) ? 3 : 2;
        else c = ((dx + y) % 5 === 0) ? 4 : 3;
        if (dx === -4 || dx === 4) c = 2;
        pset(cx + dx, y, c);
      }
    }
    // Small round gold camera eye port facing forward
    pset(cx - 1, cy + 9, 10); pset(cx, cy + 9, 12); pset(cx + 1, cy + 9, 10);
    commit(true);

    // Large white parabolic high-gain dish perched prominently on top (tilted 3/4 view!)
    const dxC = cx + Math.round(Math.sin(phase) * 1.4);
    const dyC = cy - 8;
    for (let dy = -13; dy <= 10; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        // Slightly tilted dish oval silhouette
        const d = Math.hypot((dx - dy * 0.2) / 18.5, dy / 11.2);
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.88) c = dy < 0 ? 9 : 6; // crisp beveled rim
        else if (dx < -4 && dy < 2) c = 8;
        else if (dx > 5 && dy > 0) c = 6;
        // Subtle radial dish panel rib lines
        if (Math.abs(dx - dy * 0.2) < 1 || (Math.abs(dy + 1) < 1 && Math.abs(dx) < 16)) c = 6;
        pset(dxC + dx, dyC + dy, c);
      }
    }
    // 3 thin feedhorn tripod struts converging on center receiver cone
    const rx = dxC - 2, ry = dyC - 5;
    line(dxC - 14, dyC + 2, rx, ry, 10, 1);
    line(dxC + 14, dyC + 1, rx, ry, 10, 1);
    line(dxC, dyC + 9, rx, ry, 11, 1);
    pset(rx, ry, 10); pset(rx + 1, ry, 11); pset(rx, ry - 1, 9);
    commit(true);

    // Crisp blink glow flare around tip observation beacon!
    if (blink) {
      gset(b1x - 1, b1y, 13); gset(b1x + 1, b1y, 13);
      gset(b1x, b1y - 1, 13); gset(b1x, b1y + 1, 13);
      gset(b3x - 1, b3y, 13); gset(b3x + 1, b3y, 13);
      gset(b3x, b3y - 1, 13); gset(b3x, b3y + 1, 13);
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_space_probe_16bit;
},
function(){
const space_telescope_sat_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [88, 100, 124],    // 2: silver cylinder deep
    [146, 160, 184],   // 3: silver cylinder mid
    [206, 218, 236],   // 4: silver cylinder bright
    [250, 252, 255],   // 5: pure specular glint
    [22, 34, 72],      // 6: navy solar wing deep
    [38, 62, 124],     // 7: navy solar wing mid
    [68, 108, 184],    // 8: navy solar wing cell sheen
    [148, 206, 255],   // 9: solar panel specular sweep
    [24, 32, 48],      // 10: dark optical hood interior
    [72, 164, 232],    // 11: faint aperture blue glow
    [164, 232, 255],   // 12: bright aperture cyan
    [232, 252, 255],   // 13: soft white-blue sheen
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function drawSolarWing(x0, y0, x1, y1, h, sheenPos) {
    const dir = x1 > x0 ? 1 : -1;
    const len = Math.abs(x1 - x0);
    for (let i = 0; i <= len; i++) {
      const x = x0 + dir * i;
      const midY = y0 + (y1 - y0) * (i / len);
      for (let dy = -h; dy <= h; dy++) {
        const y = Math.round(midY + dy);
        // Solar cell dark grid lines
        const grid = (i % 5 === 0) || (Math.abs(dy) === 2);
        const dist = Math.abs((x + y * 0.6) - sheenPos);
        let c = 7;
        if (dy === -h || dy === h) c = 4; // silver wing trim rail
        else if (grid) c = 6;
        else if (dist < 2.1) c = 9;
        else if (dist < 5.0) c = 8;
        pset(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.1);
    const sheenPos = 10 + (t / N) * 82; // slow bright reflection gliding across BOTH solar wings!
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Wide deep-navy solar array wings stretching both sides (slightly angled 3/4 view)
    drawSolarWing(32, 36 + oy, 7, 29 + oy, 7, sheenPos);
    drawSolarWing(42, 38 + oy, 67, 45 + oy, 7, sheenPos);
    // Wing mounting axles
    for (let x = 29; x <= 34; x++) pset(x, 37 + oy, 4);
    for (let x = 40; x <= 45; x++) pset(x, 38 + oy, 4);
    commit(true);

    // Cylindrical silver optical telescope tube tilted diagonally up-right (iconic space telescope silhouette!)
    const steps = 34;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const cx = 27 + u * 20;
      const cy = 53 + oy - u * 31;
      const r = k < 10 ? 9.5 : 8; // wider aft instrument bay module
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          // Angled sunshade hood cutout at upper tip!
          if (k > steps - 3 && dx + dy < -2) continue;
          let c = 3;
          if (dx < -3) c = dx < -5 ? 5 : 4;
          else if (dx > 3) c = 2;
          // Ribbed foil/thermal collar rings
          if (k === 10 || k === 20 || k === 28) c = dx < 0 ? 5 : 2;
          pset(Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }

    // Slanted dark optical aperture interior + faint pale blue glow shining outward!
    const ax = 47, ay = 22 + oy;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.5, dy / 5.2);
        if (d > 1.0) continue;
        let c = 10;
        if (d < 0.72) c = (Math.sin(phase * 2) > 0 && d < 0.45) ? 13 : 11;
        if (d < 0.38) c = 12;
        pset(ax + dx, ay + dy, c);
      }
    }
    // Silver lip rim framing angled sunshade hood
    for (let dx = -7; dx <= 7; dx++) {
      const y = ay - Math.round(Math.sqrt(Math.max(0, 1 - (dx / 7.2) ** 2)) * 5.2);
      if (dx > -4) pset(ax + dx, y, dx < 2 ? 5 : 4);
    }

    // Tiny hinged circular white aperture door lid flipped open!
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 3) > 1.0) continue;
        pset(41 + dx, 14 + oy + dy, dy < 0 ? 5 : 4);
      }
    }
    // Aft dark collar base cap
    for (let dx = -6; dx <= 6; dx++) pset(27 + dx, 61 + oy, 2);
    commit(true);

    // Subtle soft pale-blue light glow drifting out of telescope aperture (NO stars!)
    const gOn = Math.sin(phase * 2) * 0.5 + 0.5;
    for (let i = 1; i <= 5; i++) {
      const bx = ax + Math.round(i * 1.4);
      const by = ay - Math.round(i * 1.6);
      if (gOn > 0.35 || i <= 3) gset(bx, by, i < 3 ? 13 : 12);
      if (i >= 2 && i <= 4 && ((i + t) & 1)) gset(bx - 2, by - 1, 11);
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return space_telescope_sat_16bit;
},
function(){
const terraforming_unit_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: dark outline
    [146, 158, 182],   // 2: white chassis shade
    [212, 222, 236],   // 3: white chassis mid
    [248, 250, 255],   // 4: pure white highlight
    [26, 98, 52],      // 5: emerald green frame deep
    [48, 168, 86],     // 6: green mid / liquid deep
    [98, 236, 132],    // 7: bubbling green liquid bright
    [198, 255, 206],   // 8: green foam bubble core
    [48, 86, 118],     // 9: glass dark backing
    [82, 198, 244],    // 10: vapor ring cyan outer
    [176, 242, 255],   // 11: vapor ring bright
    [234, 254, 255],   // 12: glass glint / mist white
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 3) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    main.fill(0);
    part.fill(0);

    // Floating soft pale-cyan atmosphere vapor rings rising from top nozzle! (NO ground/bg)
    for (let r = 0; r < 2; r++) {
      const u = ((t + r * 18) % N) / N;
      const ry = Math.round(18 - u * 12);
      const rxW = Math.round(4 + u * 8);
      const rxH = Math.round(2 + u * 1.5);
      for (let dy = -rxH; dy <= rxH; dy++) {
        for (let dx = -rxW; dx <= rxW; dx++) {
          const d = Math.hypot(dx / rxW, dy / rxH);
          if (d >= 0.65 && d <= 1.05) {
            if (u > 0.65 && ((dx + dy + t) & 1)) continue;
            gset(37 + dx, ry + dy, u < 0.35 ? 12 : u < 0.7 ? 11 : 10);
          }
        }
      }
    }

    // Center rear tripod leg (gives true 3-leg tripod depth)
    line(36, 48, 36, 62, 5, 3);
    for (let x = 33; x <= 41; x++) pset(x, 62, 2);
    commit(true);

    // Left & right splayed white & green sturdy tripod legs
    line(27, 45, 16, 60, 3, 4);
    line(27, 45, 16, 60, 4, 2);
    for (let x = 12; x <= 22; x++) { pset(x, 60, 6); pset(x, 61, 5); pset(x, 62, 2); }
    line(45, 45, 56, 60, 2, 4);
    line(45, 45, 56, 60, 3, 2);
    for (let x = 52; x <= 62; x++) { pset(x, 60, 6); pset(x, 61, 5); pset(x, 62, 2); }
    commit(true);

    // Upward exhaust nozzle chimney cap on top of converter tank
    for (let y = 18; y <= 27; y++) {
      const hw = y < 21 ? 6 : y < 24 ? 5 : 7;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, y, y === 18 ? 11 : dx < -2 ? 4 : dx > 3 ? 2 : 3);
      }
    }
    commit(true);

    // Spherical glass atmosphere converter tank with bubbling vivid green liquid!
    const cx = 37, cy = 38, R = 14;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R + 0.1) continue;
        // Metal retaining ribs wrapping sphere vertically left/right
        if (d >= R - 1.8) {
          pset(cx + dx, cy + dy, (dx < 0 && dy < 0) ? 4 : dy > 6 ? 2 : 3);
        } else {
          // Animated wave meniscus of green liquid inside tank
          const surface = 1 + Math.sin(dx * 0.25 + phase * 2) * 1.3;
          let c = 9;
          if (dy >= surface) {
            c = dy > 6 ? 5 : dy < surface + 2 ? 8 : 6;
            if (dy >= surface + 1 && dy <= surface + 6 && ((dx + dy) & 1) === 0) c = 7;
          } else {
            // Cool glass dome interior + crisp specular arc highlight
            if (dx >= -9 && dx <= -4 && dy >= -9 && dy <= -3 && d > 6.5) c = 12;
            else if (d > 10.5) c = 10;
          }
          pset(cx + dx, cy + dy, c);
        }
      }
    }
    // Rising green gas bubbles inside the tank!
    const bubbles = [
      { x: -6, sp: 0 },
      { x: -1, sp: 11 },
      { x: 5, sp: 22 },
      { x: 2, sp: 6 },
    ];
    for (const b of bubbles) {
      const u = ((t + b.sp) % 24) / 24;
      const by = Math.round(48 - u * 18);
      if (Math.hypot(b.x, by - cy) < R - 2.5) {
        pset(cx + b.x, by, 8);
        if (u < 0.7) pset(cx + b.x + 1, by, 7);
      }
    }
    // Horizontal green armored collar ring clamping equator of tank
    for (let dx = -15; dx <= 15; dx++) {
      pset(cx + dx, cy + 12, dx < 0 ? 7 : 5);
      pset(cx + dx, cy + 13, 6);
    }
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terraforming_unit_16bit;
},
function(){
const hydroponic_pod_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 38],      // 1: dark outline
    [152, 166, 192],   // 2: white cap shade
    [214, 224, 238],   // 3: white cap mid
    [248, 250, 255],   // 4: pure white specular
    [26, 38, 66],      // 5: dark glass interior
    [136, 48, 212],    // 6: purple grow light deep
    [206, 112, 255],   // 7: purple grow light bright
    [246, 214, 255],   // 8: purple grow light core
    [28, 108, 48],     // 9: leafy green deep
    [54, 178, 72],     // 10: leafy green mid
    [122, 238, 104],   // 11: leafy green bright
    [42, 152, 228],    // 12: blue nutrient tube water
    [146, 228, 255],   // 13: glass specular / blue bubble
    [228, 252, 255],   // 14: bubble hot glint
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glow = Math.sin(phase) * 0.5 + 0.5;

    main.fill(0);
    part.fill(0);

    // Tall cylindrical white-framed hydroponic chamber (x: 20..54, y: 12..62)
    // Interior glass background tinted by pulsing purple grow-light!
    for (let y = 18; y <= 55; y++) {
      for (let x = 22; x <= 52; x++) {
        let c = 5;
        if (y < 23) c = glow > 0.45 ? 7 : 6;
        else if (y < 28 && ((x + y) & 1)) c = 6;
        // Edge cylinder depth shadow
        if (x <= 24 || x >= 50) c = 12; // subtle aqua side glint / water line
        pset(x, y, c);
      }
    }

    // THREE stacked trays of lush vivid green leafy vegetables!
    for (const ty of [30, 41, 52]) {
      // Metallic white grow tray shelf
      for (let x = 23; x <= 51; x++) {
        pset(x, ty, x < 38 ? 4 : 3);
        pset(x, ty + 1, 2);
      }
      // Subtle under-shelf purple grow lamp strip illuminating tier below
      if (ty < 52) {
        for (let x = 26; x <= 48; x++) {
          pset(x, ty + 2, glow > 0.5 ? 8 : 7);
        }
      }
      // Plump scalloped leafy greens sprouting across tray
      for (const px of [27, 33, 39, 45]) {
        const sway = (Math.sin(phase + px) > 0.4) ? 1 : 0;
        for (let dy = -5; dy <= -1; dy++) {
          const span = dy === -5 ? 1 : dy <= -3 ? 2 : 3;
          for (let dx = -span; dx <= span; dx++) {
            let c = 10;
            if (dy <= -4 && dx <= 0) c = 11;
            else if (dy === -1 || dx >= 2) c = 9;
            if (((dx + dy) & 1) && dy === -2) c = 9;
            pset(px + dx + (dy < -3 ? sway : 0), ty + dy, c);
          }
        }
      }
    }

    // Crisp vertical specular glass streaks on cylinder exterior
    for (let y = 19; y <= 54; y++) {
      if ((y % 4) !== 0) pset(25, y, 13);
      if (y < 42 && (y % 3) === 0) pset(26, y, 4);
      pset(49, y, 13);
    }

    // Heavy white top lid dome containing purple grow light bank
    for (let y = 9; y <= 18; y++) {
      const hw = y === 9 ? 10 : y === 10 ? 14 : y <= 12 ? 16 : 18;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (y <= 11) c = dx < 4 ? 4 : 3;
        else if (y >= 17) c = 2;
        else if (dx > hw - 4) c = 2;
        pset(37 + dx, y, c);
      }
    }
    // Glowing purple ceiling lamp bar underside
    for (let x = 25; x <= 49; x++) {
      pset(x, 18, glow > 0.55 ? 8 : 7);
    }

    // Sturdy white cylinder base tank holding blue nutrient reservoir
    for (let y = 55; y <= 63; y++) {
      const hw = y >= 62 ? 17 : 18;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (y === 55) c = 4;
        else if (y >= 61) c = 2;
        else if (dx > 8) c = 2;
        // Front reservoir status bar pane showing blue nutrient fluid
        if (y >= 58 && y <= 60 && dx >= -10 && dx <= 10) {
          c = dx % 5 === 0 ? 13 : 12;
        }
        pset(37 + dx, y, c);
      }
    }
    commit(true);

    // Side external transparent blue nutrient pipe with rising animated bubbles!
    for (let y = 16; y <= 58; y++) {
      pset(56, y, 13);
      pset(57, y, 12);
      pset(58, y, 12);
      pset(59, y, 13);
    }
    // Connecting elbow collars into top & bottom
    for (let x = 52; x <= 57; x++) {
      pset(x, 16, 3); pset(x, 17, 2);
      pset(x, 58, 3); pset(x, 59, 2);
    }
    // Rising crisp white-cyan nutrient bubbles traveling bottom -> top!
    for (let i = 0; i < 4; i++) {
      const u = ((t * 2 + i * 6) % 24) / 24;
      const by = Math.round(56 - u * 38);
      pset(57 + (i & 1), by, 14);
    }
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydroponic_pod_16bit;
},
function(){
const laser_turret_module_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 18, 32],      // 1: dark outline
    [42, 46, 62],      // 2: dark gray base deep
    [76, 84, 106],     // 3: dark gray base mid
    [122, 134, 160],   // 4: slate bevel highlight
    [164, 178, 202],   // 5: silver barrel mid
    [224, 232, 246],   // 6: silver barrel bright
    [255, 255, 255],   // 7: pure white glint
    [142, 18, 34],     // 8: red sensor / charge dim
    [232, 42, 56],     // 9: red glow bright
    [255, 134, 128],   // 10: red flash hot
    [255, 232, 212],   // 11: muzzle white-red core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pan = Math.round(Math.sin(phase) * 3.0); // slight turret panning left/right
    const recoil = (t === 15 || t === 16) ? -2 : 0;
    const charge = t >= 10 && t <= 14 ? (t - 9) : 0;
    const firing = t === 15 || t === 16;

    main.fill(0);
    part.fill(0);

    // Round dark-gray armored rotating pedestal base (NO floor!)
    for (let dy = -7; dy <= 10; dy++) {
      const rx = dy < -2 ? 19 + dy : dy > 5 ? 21 - (dy - 5) : 21;
      for (let dx = -rx; dx <= rx; dx++) {
        let c = 3;
        if (dy < -2) c = dx < 0 ? 4 : 3;
        else if (dy >= 5) c = 2;
        else if (dx <= -12) c = 4;
        else if (dx >= 12) c = 2;
        // Base mounting bolts
        if (dy === 1 && (dx === -14 || dx === -7 || dx === 7 || dx === 14)) c = 5;
        pset(33 + dx, 50 + dy, c);
      }
    }
    commit(true);

    // Twin parallel silver laser cannon barrels protruding right with muzzle emitters!
    const bx0 = 33 + pan + recoil;
    const bx1 = 59 + pan + recoil;
    for (const by of [28, 37]) {
      for (let x = bx0; x <= bx1; x++) {
        for (let dy = -2; dy <= 2; dy++) {
          let c = dy === -2 ? 6 : dy === -1 ? 5 : dy === 2 ? 2 : 4;
          if (x >= bx1 - 4 && dy === -2) c = 7;
          // Cooling rings along barrel
          if ((x === bx0 + 10 || x === bx0 + 16 || x === bx1 - 4) && Math.abs(dy) <= 2) c = 2;
          // Red muzzle emitter aperture glow when charging/firing
          if (x === bx1 && Math.abs(dy) <= 1) {
            c = firing ? 11 : charge >= 3 ? 10 : charge > 0 ? 9 : 8;
          }
          pset(x, by + dy, c);
        }
      }
    }
    commit(true);

    // Dark-gray domed rotating armored turret housing (slightly right-facing 3/4 view)
    const tx = 31 + pan, ty = 34;
    for (let dy = -13; dy <= 11; dy++) {
      for (let dx = -16; dx <= 15; dx++) {
        const d = Math.hypot(dx / 15.5, dy / 12.2);
        if (d > 1.0) continue;
        let c = 3;
        if (dy <= -7 && dx < 4) c = 4;
        else if (dy >= 6 || dx >= 10) c = 2;
        else if (d > 0.85 && dy > 2) c = 2;
        // Side armor seam lines
        if (dy === 1 && Math.abs(dx) < 14) c = 2;
        if (dx === -6 && dy > -10 && dy < 9) c = 4;
        pset(tx + dx, ty + dy, c);
      }
    }

    // Glowing red targeting optical sensor eye mounted high on turret dome
    const ex = tx + 6, ey = ty - 6;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) > 3.2) continue;
        let c = 8;
        if (Math.hypot(dx, dy) > 2.2) c = 4;
        else if (dx <= 0 && dy <= 0) c = firing || charge > 2 ? 11 : 10;
        else c = 9;
        pset(ex + dx, ey + dy, c);
      }
    }
    // Small roof comms antenna stub
    pset(tx - 6, ty - 14, 4); pset(tx - 6, ty - 15, 5);
    pset(tx - 6, ty - 16, firing ? 11 : 9);
    commit(true);

    // Red laser charge-up ring orbs & brief crisp muzzle flash burst!
    const fx = bx1 + 2;
    if (charge > 0) {
      const r = charge >= 4 ? 3 : charge >= 2 ? 2 : 1;
      for (const fy of [28, 37]) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) gset(fx + dx, fy + dy, d < 1 ? 11 : d < 2 ? 10 : 9);
          }
        }
      }
    }
    if (firing) {
      for (const fy of [28, 37]) {
        for (let j = 0; j < 9; j++) {
          gset(fx + j, fy, j < 4 ? 11 : 10);
          if (j < 6) {
            gset(fx + j, fy - 1, 9);
            gset(fx + j, fy + 1, 9);
          }
        }
        gset(fx + 1, fy - 3, 10); gset(fx + 1, fy + 3, 10);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laser_turret_module_16bit;
},
function(){
const fusion_generator_pod_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 20, 36],      // 1: dark outline
    [54, 68, 92],      // 2: blue-gray armor deep
    [94, 114, 146],    // 3: blue-gray armor mid
    [148, 170, 202],   // 4: blue-gray highlight
    [212, 224, 242],   // 5: top metal glint
    [22, 48, 86],      // 6: deep plasma shadow
    [32, 134, 226],    // 7: cyan plasma outer
    [104, 224, 255],   // 8: cyan plasma bright
    [224, 252, 255],   // 9: white-cyan hot plasma core
    [146, 36, 48],     // 10: radiator fin red dim
    [242, 82, 72],     // 11: radiator fin red warm glow
    [255, 168, 128],   // 12: fin glow peak
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 37, cy = 37;

    main.fill(0);
    part.fill(0);

    // Side armored radiator heat-sink fins glowing faint red on left & right flanks!
    for (let i = 0; i < 4; i++) {
      const fy = 26 + i * 7;
      const finLit = Math.sin(phase * 2 - i * 0.6) > 0.1;
      const fc = finLit ? (i === 1 || i === 2 ? 12 : 11) : 10;
      // Left fins
      for (let x = 9; x <= 18; x++) {
        pset(x, fy, 4);
        pset(x, fy + 1, x < 14 ? fc : 10);
        pset(x, fy + 2, 2);
      }
      // Right fins
      for (let x = 56; x <= 65; x++) {
        pset(x, fy, 3);
        pset(x, fy + 1, x > 60 ? fc : 10);
        pset(x, fy + 2, 2);
      }
    }
    commit(true);

    // Heavy blue-gray containment armor cage (top & bottom chunky collars + 4 curved ribs)
    for (let y = 13; y <= 21; y++) {
      const hw = y === 13 ? 13 : y < 16 ? 17 : 20;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = y < 15 ? 5 : y < 18 ? 4 : dx > 6 ? 2 : 3;
        if (dx === -10 || dx === 10) c = 2;
        pset(cx + dx, y, c);
      }
    }
    for (let y = 53; y <= 61; y++) {
      const hw = y === 61 ? 15 : y > 58 ? 19 : 21;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = y === 53 ? 4 : y >= 59 ? 2 : dx < -6 ? 4 : 3;
        if (dx === -11 || dx === 11) c = 2;
        pset(cx + dx, y, c);
      }
    }
    // Thick left & right curved structural containment struts hugging plasma sphere
    for (let y = 20; y <= 54; y++) {
      const u = (y - 37) / 17;
      const arc = Math.round(15 + Math.sqrt(Math.max(0, 1 - u * u)) * 5);
      for (let w = 0; w < 4; w++) {
        pset(cx - arc - w, y, w === 0 ? 4 : w === 3 ? 2 : 3);
        pset(cx + arc + w, y, w === 0 ? 3 : 2);
      }
    }
    commit(true);

    // Spherical glass containment core with bright swirling cyan fusion plasma energy!
    const R = 15;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R + 0.1) continue;
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin(ang * 3 + d * 0.45 - phase * 2);
        const coreR = 5.5 + pulse * 3.0;
        let c = 6;
        if (d <= coreR) c = d < coreR * 0.55 ? 9 : 8;
        else if (swirl > 0.35 && d < R - 1.5) c = 8;
        else if (swirl > -0.15 && d < R - 1.0) c = 7;
        // Curved specular glass dome highlight arc
        if (dx >= -10 && dx <= -5 && dy >= -10 && dy <= -4 && d > 8.5 && d < 12.5) c = 9;
        // Dark glass rim bezel
        if (d > R - 1.4) c = dy < 0 ? 4 : 2;
        pset(cx + dx, cy + dy, c);
      }
    }
    // Subtle magnetic containment equator cross-band dots
    for (const dx of [-13, 13]) { pset(cx + dx, cy, 5); pset(cx + dx, cy + 1, 2); }
    commit(true);

    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fusion_generator_pod_16bit;
}
]);
