window.pixelBatch("3421-hi",[
function(){
const quantum_core_unit_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const GOLD = ["#4a280a","#7a4612","#ad6a1c","#d49228","#f0bb3e","#ffde72","#fff6c4"].map(hex);
  const BLK = ["#121420","#222638","#3a425c","#5b6688","#8a98b8","#c0cde2"].map(hex);
  const CYAN = ["#0d60ad","#20a4ec","#6ae0ff","#cbf6ff","#ffffff"].map(hex);
  const OUT_D = hex("#161326");
  const OUT_G = hex("#361f0a");

  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) baseCol[i] = partCol[i];
        else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) baseCol[i] = n === 2 ? OUT_G : OUT_D;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    const cx = 82;
    // Top wide steel ceiling mount flange plate (3/4 oblique)
    for (let y = 18; y <= 38; y++) {
      const hw = y < 25 ? 46 + (y - 18) * 1.4 : 55;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const nx = dx / hw;
        let v = 0.88 - ((y - 18) / 20) * 0.56 - nx * 0.16;
        if (y <= 22) v += 0.12;
        if (y === 28) v -= 0.22;
        if (y === 31 && Math.abs(dx) % 14 === 0) v = 0.12;
        pset(cx + dx, y, rampC(BLK, clamp(v, 0, 1), cx + dx, y), 1);
      }
    }
    // Hanging side clamp brackets
    for (const sgn of [-1, 1]) {
      for (let y = 38; y <= 44; y++) {
        for (let dx = -3; dx <= 3; dx++) pset(cx + sgn * 45 + dx, y, BLK[dx < 0 ? 3 : 1], 1);
      }
    }
    commit();

    // Curved delicate gold cryogenic coaxial cooling loops flanking chandelier
    for (const [y0, y1, spread] of [[40, 68, 39], [68, 93, 30], [93, 117, 21]]) {
      const ym = (y0 + y1) / 2;
      for (let y = y0; y <= y1; y++) {
        const u = (y - ym) / ((y1 - y0) / 2);
        const arc = spread + Math.sqrt(Math.max(0, 1 - u * u)) * 7.5;
        for (let w = -2; w <= 2; w++) {
          const lv = 0.82 - (w + 2) * 0.14;
          pset(cx - arc + w, y, rampC(GOLD, clamp(lv, 0, 1), cx - arc + w, y), 2);
          pset(cx + arc + w, y, rampC(GOLD, clamp(lv - 0.28, 0, 1), cx + arc + w, y), 2);
        }
      }
    }
    // Vertical brass suspension rods piercing down between tiers
    for (const rx of [-28, -14, 14, 28]) {
      const maxY = Math.abs(rx) > 18 ? 92 : 116;
      for (let y = 38; y <= maxY; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          pset(cx + rx + dx, y, rampC(GOLD, rx < 0 ? 0.82 - dx * 0.15 : 0.45 - dx * 0.12, cx + rx + dx, y), 2);
        }
      }
    }
    commit();

    // Central dark black vertical quantum control cylinder inside gold cage
    for (let y = 38; y <= 120; y++) {
      const hw = y > 106 ? 9 : 12;
      for (let dx = -hw; dx <= hw; dx++) {
        const f = (dx + hw) / (hw * 2);
        let v = 0.82 - Math.pow(f, 1.15) * 0.68;
        if (dx === -5) v = 0.96;
        if ((y === 56 || y === 81 || y === 104) && Math.abs(dx) <= 8) {
          pset(cx + dx, y, CYAN[2], 1);
          pset(cx + dx, y + 1, CYAN[1], 1);
        } else {
          pset(cx + dx, y, rampC(BLK, clamp(v, 0, 1), cx + dx, y), 1);
        }
      }
    }
    commit();

    // Four stepped golden chandelier cooling flange discs with specular bevels & rivets
    for (const [ty, hw] of [[44, 42], [68, 37], [91, 30], [113, 22]]) {
      for (let dy = -3; dy <= 5; dy++) {
        const w = hw - (dy >= 4 ? 2 : dy === -3 ? 1 : 0);
        for (let dx = -w; dx <= w; dx++) {
          const nx = dx / w;
          let v = 0.72 - ((dy + 3) / 8) * 0.52 - nx * 0.18;
          if (dy <= -2) v += 0.22;
          if (dy === 1 && Math.abs(dx) % 10 === 0) v = 0.98;
          if (dy === 2 && Math.abs(dx) % 10 === 0) v = 0.18;
          pset(cx + dx, ty + dy, rampC(GOLD, clamp(v, 0, 1), cx + dx, ty + dy), 2);
        }
      }
      commit();
    }

    // Bottom quantum emitter cone nozzle housing
    for (let y = 119; y <= 134; y++) {
      const hw = y < 128 ? 9 : Math.max(4, 9 - (y - 128) * 0.8);
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        pset(cx + dx, y, rampC(GOLD, clamp(0.68 - (dx / hw) * 0.28 - (y - 119) * 0.02, 0, 1), cx + dx, y), 2);
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    data.set(baseCol);

    // Bottom pulsing cyan quantum ring halo & core glow
    const cx = 82;
    const ringR = 13 + Math.round(pulse * 12);
    for (let dy = -3; dy <= 5; dy++) {
      const y = 135 + dy;
      for (let dx = -ringR; dx <= ringR; dx++) {
        const d = Math.hypot(dx / ringR, dy / 4.2);
        if (d > 1.0) continue;
        if (d > 0.72) {
          data[y * S + cx + dx] = pulse > 0.45 && Math.abs(dy) <= 1 ? CYAN[4] : CYAN[3];
        } else if (d < 0.35 && dy < 3) {
          data[y * S + cx + dx] = CYAN[4];
        } else if (bayer(cx + dx, y) < 0.45) {
          data[y * S + cx + dx] = CYAN[2];
        }
      }
    }
    // Bright bottom processor emitter core tip
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.1) {
          data[(134 + dy) * S + cx + dx] = Math.hypot(dx, dy) < 1.8 ? CYAN[4] : CYAN[3];
        }
      }
    }

    // Cyan quantum light particles traveling smoothly up & down between golden tiers!
    const parts = [
      { x: -24, dir: 1, off: 0 }, { x: 24, dir: -1, off: 6 },
      { x: -11, dir: 1, off: 12 }, { x: 11, dir: -1, off: 18 },
      { x: -33, dir: 1, off: 9 }, { x: 33, dir: -1, off: 15 },
      { x: -18, dir: -1, off: 3 }, { x: 18, dir: 1, off: 21 }
    ];
    for (const p of parts) {
      const u = ((t * 2 + p.off) % 24) / 24;
      const py = p.dir > 0 ? Math.round(48 + u * 64) : Math.round(112 - u * 64);
      const px = cx + p.x;
      for (let k = 0; k < 5; k++) {
        const y = py - p.dir * k;
        if (y < 42 || y > 118) continue;
        const c = k === 0 ? CYAN[4] : k < 3 ? CYAN[3] : CYAN[1];
        data[y * S + px] = c;
        if (k < 2) {
          data[y * S + px - 1] = CYAN[2];
          data[y * S + px + 1] = CYAN[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quantum_core_unit_hi;
},
function(){
const factory_robot_arm_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const ORG = ["#5a1f0a","#8f3612","#c25418","#e67b24","#f9a53c","#ffcf74","#fff1c2"].map(hex);
  const GRAY = ["#1d2230","#333b4e","#4e5a74","#72809c","#9aa9c4","#c6d2e4","#ecf1f9"].map(hex);
  const SPARK = ["#1270c6","#34b2f5","#94ecff","#e6fcff","#ffffff"].map(hex);
  const OUT_D = hex("#181424");
  const OUT_O = hex("#381a0c");

  const bufCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) bufCol[i] = partCol[i];
        else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) bufCol[i] = n === 2 ? OUT_O : OUT_D;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, tag = 1, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          const v = clamp(0.62 - (y - py) / r * 0.36 - (x - px) / r * 0.16 + boost, 0, 1);
          pset(x, y, rampC(ramp, v, x, y), tag);
        }
      }
    }
  }
  function jointDisk(cx, cy, r) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d <= r * 0.36) pset(cx + dx, cy + dy, rampC(GRAY, 0.85 - dy * 0.08, cx + dx, cy + dy), 1);
        else if (d <= r * 0.72) pset(cx + dx, cy + dy, rampC(GRAY, 0.56 - (dy / r) * 0.35 - (dx / r) * 0.15, cx + dx, cy + dy), 1);
        else pset(cx + dx, cy + dy, rampC(GRAY, 0.28 - (dy / r) * 0.22, cx + dx, cy + dy), 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bend = Math.sin(phase) * 0.5 + 0.5;

    const sx = 54, sy = 104;
    const ex = Math.round(37 - bend * 7);
    const ey = Math.round(52 - bend * 9);
    const wx = Math.round(95 + bend * 14);
    const wy = Math.round(43 + bend * 28);
    const tx = wx + 20;
    const ty = wy + 13;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Sturdy gray rotating pedestal base (NO floor)
    for (let y = 114; y <= 137; y++) {
      const hw = y < 121 ? 26 : y < 130 ? 32 : 37;
      for (let dx = -hw; dx <= hw; dx++) {
        if (y >= 123 && y <= 128) {
          pset(sx + dx, y, ((dx + y + 100) % 10) < 5 ? ORG[4] : GRAY[0], 1);
          continue;
        }
        const v = 0.72 - ((y - 114) / 23) * 0.42 - (dx / hw) * 0.22;
        pset(sx + dx, y, rampC(GRAY, clamp(v, 0, 1), sx + dx, y), 1);
      }
    }
    // Rotating orange turret yoke
    for (let y = 96; y <= 114; y++) {
      for (let dx = -16; dx <= 16; dx++) {
        pset(sx + dx, y, rampC(ORG, clamp(0.76 - (dx / 16) * 0.34 - (y - 96) * 0.015, 0, 1), sx + dx, y), 2);
      }
    }
    commit();

    // Draped flexible black hydraulic cable behind shoulder-elbow
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const cx = sx - 14 + (ex - sx + 9) * u - Math.sin(u * Math.PI) * 12;
      const cy = sy - 8 + (ey - sy + 9) * u;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.2) pset(cx + dx, cy + dy, dy < 0 ? GRAY[2] : GRAY[0], 1);
        }
      }
    }
    commit();

    // Upper heavy industrial orange arm link (shoulder -> elbow)
    capsule(sx, sy, ex, ey, 9.5, ORG, 2, 0.05);
    capsule(sx + 6, sy - 6, ex + 6, ey + 2, 2.0, GRAY, 1, 0.26);
    commit();

    // Lower orange forearm link (elbow -> wrist)
    capsule(ex, ey, wx, wy, 7.6, ORG, 2, 0.08);
    capsule(ex + 2, ey + 6, wx - 4, wy + 4, 1.8, GRAY, 1, 0.22);
    commit();

    // Chrome wrist head & blue plasma welding torch nozzle
    capsule(wx, wy, tx, ty, 5.2, GRAY, 1, 0.14);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.2) pset(tx + dx, ty + dy, d < 1.3 ? SPARK[4] : d < 2.3 ? SPARK[2] : SPARK[1], 1);
      }
    }
    commit();

    // Articulated round steel joint caps covering seams cleanly
    jointDisk(sx, sy, 9.5);
    jointDisk(ex, ey, 8.2);
    jointDisk(wx, wy, 6.4);
    commit();

    // Crisp blue-white welding spark burst once per loop!
    if (t >= 4 && t <= 14) {
      const age = t - 4;
      const ox = tx + 4, oy = ty + 4;
      if (age < 8) {
        const rCore = age < 3 ? 6 : 4;
        for (let dy = -rCore; dy <= rCore; dy++) {
          for (let dx = -rCore; dx <= rCore; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= rCore) gset(ox + dx, oy + dy, d < rCore * 0.45 ? SPARK[4] : d < rCore * 0.8 ? SPARK[2] : SPARK[1]);
          }
        }
      }
      const rays = [
        [1.1, -1.0], [2.1, -0.1], [1.6, 1.1], [-0.9, 1.2],
        [0.4, -1.9], [1.9, 1.6], [-0.5, 2.0], [1.2, -1.6], [-1.3, 0.4]
      ];
      for (let i = 0; i < rays.length; i++) {
        const dist = age * 2.5 + (i % 3) * 1.4;
        if (dist > 22) continue;
        const px = ox + rays[i][0] * dist;
        const py = oy + rays[i][1] * dist + age * age * 0.14;
        const sc = age < 3 ? SPARK[4] : age < 7 ? SPARK[2] : SPARK[1];
        gset(px, py, sc);
        gset(px - rays[i][0] * 0.9, py - rays[i][1] * 0.9, SPARK[1]);
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return factory_robot_arm_hi;
},
function(){
const ai_mainframe_core_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const OBS = ["#0d0d1a","#191c2e","#282d46","#3e466a","#606c98","#90a0cb","#d2ddf2"].map(hex);
  const CYAN = ["#0f487c","#1c8ed4","#5cd8ff","#cbf6ff","#ffffff"].map(hex);
  const RED = ["#5c0c1b","#9c182a","#df2e42","#ff7a7c","#ffe0de","#ffffff"].map(hex);
  const OUT_D = hex("#0c0a16");

  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    const cx = 82;
    // Tall obsidian hexagonal monolith prism chassis (faceted 3-plane 3/4 view)
    for (let y = 14; y <= 149; y++) {
      let hw = 47;
      if (y <= 33) hw = 10 + Math.round((y - 14) * 1.95);
      else if (y >= 130) hw = 10 + Math.round((149 - y) * 1.95);
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.34 - (y - 14) * 0.0014;
        if (y <= 32) v = 0.66 - (dx / hw) * 0.25 - (y - 14) * 0.008;
        else if (y >= 131) v = 0.24 - (dx / hw) * 0.14;
        else if (dx <= -hw + 13) v = 0.68 - (dx + hw) * 0.015;
        else if (dx >= hw - 13) v = 0.18 - (dx - (hw - 13)) * 0.008;
        if (y > 32 && y < 131 && (dx === -hw + 14 || dx === hw - 14)) v = 0.04;
        if (y === 33 || y === 130) v = dx < 0 ? 0.56 : 0.18;
        // Cooling slat grooves near top & bottom
        if (((y >= 39 && y <= 41) || (y >= 122 && y <= 124)) && Math.abs(dx) < hw - 16) v = 0.05;
        // Subtle metallic corner bolts
        if ((y === 37 || y === 126) && (Math.abs(dx) === 25 || Math.abs(dx) === 12)) v = 0.92;
        pset(cx + dx, y, rampC(OBS, clamp(v, 0, 1), cx + dx, y, 0.34));
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const pulseIdx = Math.floor(t / 2) % 12;
    const cx = 82, cy = 81;

    data.set(baseCol);

    // Symmetrical fine cyan circuit traces racing sequentially around core
    for (let i = 0; i < 6; i++) {
      const ly = 47 + i * 13;
      const litL = pulseIdx === i || pulseIdx === ((i + 1) % 12);
      const litR = pulseIdx === (11 - i) || pulseIdx === (10 - i);
      const cL = litL ? CYAN[4] : CYAN[1];
      const cR = litR ? CYAN[4] : CYAN[1];
      for (let x = 49; x <= 60; x++) {
        data[ly * S + x] = litL && x > 55 ? CYAN[3] : cL;
        data[(ly + 1) * S + x] = litL ? CYAN[2] : CYAN[0];
      }
      for (let d = 0; d < 6; d++) {
        data[(ly + d) * S + 49] = cL;
        data[(ly + d) * S + 50] = litL ? CYAN[2] : CYAN[0];
      }
      for (let x = 104; x <= 115; x++) {
        data[ly * S + x] = litR && x < 109 ? CYAN[3] : cR;
        data[(ly + 1) * S + x] = litR ? CYAN[2] : CYAN[0];
      }
      for (let d = 0; d < 6; d++) {
        data[(ly + d) * S + 114] = cR;
        data[(ly + d) * S + 113] = litR ? CYAN[2] : CYAN[0];
      }
    }
    // Top & bottom vertical bus traces linking into center optical core
    for (let y = 26; y <= 50; y++) {
      const hot = (pulseIdx % 6) === Math.floor((y - 26) / 4);
      data[y * S + cx - 1] = hot ? CYAN[4] : CYAN[1];
      data[y * S + cx] = hot ? CYAN[4] : CYAN[2];
      data[y * S + cx + 1] = hot ? CYAN[3] : CYAN[1];
    }
    for (let y = 112; y <= 136; y++) {
      const hot = (pulseIdx % 6) === Math.floor((136 - y) / 4);
      data[y * S + cx - 1] = hot ? CYAN[4] : CYAN[1];
      data[y * S + cx] = hot ? CYAN[4] : CYAN[2];
      data[y * S + cx + 1] = hot ? CYAN[3] : CYAN[1];
    }

    // Concentric red & cyan optical AI lens eye embedded in center
    const R = 28;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const px = cx + dx, py = cy + dy;
        if (d >= 24.0) {
          const v = 0.68 - (dx / R) * 0.25 - (dy / R) * 0.35;
          data[py * S + px] = rampC(OBS, clamp(v, 0, 1), px, py);
        } else if (d >= 19.2) {
          const v = 0.50 + breathe * 0.45 - Math.abs(d - 21.6) * 0.12;
          data[py * S + px] = rampC(CYAN, clamp(v, 0, 1), px, py);
        } else if (d >= 15.6) {
          data[py * S + px] = OBS[0];
        } else if (d >= 9.6) {
          const v = 0.34 + breathe * 0.48 - (dx + dy) * 0.012;
          data[py * S + px] = rampC(RED, clamp(v, 0, 1), px, py);
        } else if (d >= 5.2) {
          const v = 0.55 + breathe * 0.42;
          data[py * S + px] = rampC(CYAN, clamp(v, 0, 1), px, py);
        } else {
          const v = 0.72 + breathe * 0.28 - d * 0.05;
          data[py * S + px] = rampC(RED, clamp(v, 0, 1), px, py);
        }
      }
    }
    // Crisp glass optical specular glint dots
    for (const [gx, gy] of [[-5,-5],[-4,-5],[-6,-4],[-5,-4],[-4,-4],[3,4]]) {
      data[(cy + gy) * S + cx + gx] = RED[5];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ai_mainframe_core_hi;
},
function(){
const cyber_deck_terminal_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const CASE = ["#130f22","#221b38","#372d58","#544382","#795cb2","#ab82df"].map(hex);
  const KEY = ["#262a3d","#444d6c","#6c7aa0","#9aa8ca"].map(hex);
  const CYAN = ["#0d467c","#1b8ed0","#5cd8ff","#caf6ff","#ffffff"].map(hex);
  const PINK = ["#6a1442","#bd2678","#f856ad","#ffb4e0","#fff0f8"].map(hex);
  const SIL = ["#48526e","#8a98b8","#cad6e8"].map(hex);
  const OUT_D = hex("#100b1e");

  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Folding rear-left antenna stub
    for (let y = 28; y <= 82; y++) {
      pset(30, y, y < 38 ? SIL[2] : CASE[2]);
      pset(31, y, y < 38 ? SIL[1] : CASE[1]);
      pset(32, y, CASE[0]);
    }
    commit();

    // Hinged metallic bracket linking holo screen to deck
    for (let y = 76; y <= 90; y++) {
      for (let x = 35; x <= 129; x++) {
        pset(x, y, rampC(CASE, 0.85 - ((y - 76) / 14) * 0.4, x, y));
      }
    }
    commit();

    // Angular black & purple portable cyber-deck console (3/4 perspective, NO text, NO hands)
    for (let y = 88; y <= 134; y++) {
      const v = (y - 88) / 46;
      const xL = Math.round(35 - v * 14);
      const xR = Math.round(129 + v * 14);
      for (let x = xL; x <= xR; x++) {
        if (y <= 92) pset(x, y, rampC(CASE, 0.90 - (y - 88) * 0.06, x, y));
        else if (y >= 124) pset(x, y, rampC(CASE, 0.34 - (y - 124) * 0.025, x, y));
        else if (x <= xL + 8 || x >= xR - 8) pset(x, y, rampC(CASE, 0.72 - (y - 88) * 0.01, x, y));
        else if (y === 123) pset(x, y, CASE[5]);
        else pset(x, y, rampC(CASE, 0.44 - (y - 92) * 0.006, x, y));
      }
    }
    // Side status port LEDs on front lip
    for (const px of [38, 42, 121, 125]) {
      for (let dy = 0; dy < 3; dy++) pset(px, 127 + dy, dy === 0 ? CYAN[3] : CYAN[1]);
    }
    // Trackpad & secondary key rows (rows 1 & 2)
    for (let row = 1; row <= 2; row++) {
      const ky = 97 + row * 9;
      for (let col = 0; col < 8; col++) {
        const kx = 41 + col * 10 - row * 2;
        for (let dy = 0; dy < 7; dy++) {
          for (let dx = 0; dx < 8; dx++) {
            pset(kx + dx, ky + dy, dy === 0 ? KEY[3] : dy < 4 ? KEY[2] : dy === 6 ? KEY[0] : KEY[1]);
          }
        }
      }
    }
    // Wide purple trackpad / spacebar accent
    for (let x = 60; x <= 104; x++) {
      for (let dy = 0; dy < 4; dy++) {
        pset(x, 117 + dy, dy === 0 ? CASE[0] : (x % 12 === 0) ? CYAN[2] : CYAN[0]);
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ledStep = Math.floor(t / 2) % 8;
    const blink = (t % 12) < 6;

    data.set(baseCol);

    // Antenna tip beacon
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) {
          data[(26 + dy) * S + 31 + dx] = blink ? PINK[Math.hypot(dx, dy) < 1 ? 4 : 2] : PINK[1];
        }
      }
    }

    // Sequential glowing pink LED key row!
    for (let col = 0; col < 8; col++) {
      const kx = 41 + col * 10;
      const ky = 97;
      const lit = col === ledStep || col === ((ledStep + 7) % 8);
      for (let dy = 0; dy < 6; dy++) {
        for (let dx = 0; dx < 8; dx++) {
          const edge = dy === 0 || dy === 5 || dx === 0 || dx === 7;
          data[(ky + dy) * S + kx + dx] = edge ? PINK[0] : lit ? (dx >= 2 && dx <= 5 && dy >= 2 && dy <= 3 ? PINK[4] : PINK[3]) : PINK[1];
        }
      }
    }

    // Translucent cyan holographic folding screen floating above hinge (NO text!)
    for (let y = 28; y <= 81; y++) {
      const v = (81 - y) / 53;
      const xL = Math.round(39 + v * 5);
      const xR = Math.round(125 - v * 5);
      for (let x = xL; x <= xR; x++) {
        const onFrame = y <= 30 || y >= 79 || x <= xL + 2 || x >= xR - 2;
        const isCorner = (y <= 35 || y >= 74) && (x <= xL + 6 || x >= xR - 6);
        const w1 = 48 + Math.sin((x - xL) * 0.14 - phase * 2) * 10.5;
        const w2 = 63 + Math.cos((x - xL) * 0.11 + phase) * 6.5;
        const onW1 = Math.abs(y - w1) <= 2.2 && y >= 33 && y <= 76;
        const onW2 = Math.abs(y - w2) <= 1.2 && y >= 33 && y <= 76;
        const onGrid = (y === 54 || x === 82 || ((x - xL) % 16 === 0 && (y & 1) === 0));

        if (onFrame) {
          data[y * S + x] = isCorner ? CYAN[4] : CYAN[2];
        } else if (onW1) {
          data[y * S + x] = Math.abs(y - w1) < 1.0 ? CYAN[4] : CYAN[2];
        } else if (onW2) {
          data[y * S + x] = PINK[3];
        } else if (onGrid) {
          if ((x + y) & 1) data[y * S + x] = CYAN[1];
        } else if (bayer(x, y) < 0.34) {
          data[y * S + x] = bayer(x + 2, y) < 0.14 ? CYAN[1] : CASE[0];
        }
      }
    }
    // Floating cyan emitter beam dots from hinge to bottom edge of holo screen
    for (let x = 48; x <= 116; x += 11) {
      data[82 * S + x] = CYAN[3];
      data[83 * S + x] = CYAN[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_deck_terminal_hi;
},
function(){
const deep_space_probe_hi = (() => {
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const GOLD = ["#4f2b0d","#7e4710","#ab6914","#d48e20","#f0be38","#ffdf72","#fff6c4"].map(hex);
  const WHITE = ["#7986a2","#a3b2ca","#c6d2e4","#e1e8f3","#f3f6fb","#ffffff"].map(hex);
  const BOOM = ["#202636","#3b455e","#61708f","#8d9eb8","#b9c7db"].map(hex);
  const BLUE = ["#0d5eb0","#24a2ec","#76dcff","#d6f8ff","#ffffff"].map(hex);
  const OUT_D = hex("#161428");
  const OUT_G = hex("#341c0a");

  const bufCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) bufCol[i] = partCol[i];
        else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) bufCol[i] = n === 2 ? OUT_G : OUT_D;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, tag = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          pset(x, y, rampC(ramp, clamp(0.64 - (y - py) / (r || 1) * 0.34, 0, 1), x, y), tag);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(phase) * 5.0);
    const bob = Math.round(Math.cos(phase) * 2.4);
    const blink = (t % 12) < 4;

    const cx = 80, cy = 70 + bob;
    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // 3 slender instrument booms fanning outward (NO stars!)
    const b1x = 20, b1y = 132 + bob - sway;
    capsule(cx - 12, cy + 12, b1x, b1y, 2.2, BOOM);
    // Magnetometer tip cube + blinking blue observation lamp
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        pset(b1x + dx, b1y + dy, rampC(BOOM, 0.72 - dy * 0.06 - dx * 0.04, b1x + dx, b1y + dy));
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) pset(b1x + dx, b1y + dy, blink ? BLUE[4] : BLUE[1]);
      }
    }

    // Boom 2: RTG power boom lower-right with cooling fins
    const b2x = 136, b2y = 114 + bob + sway;
    capsule(cx + 14, cy + 14, b2x, b2y, 3.0, BOOM);
    for (let i = -9; i <= 9; i += 3) {
      const fx = b2x - 10 + i, fy = b2y - 7 + Math.round(i * 0.5);
      capsule(fx - 2, fy + 4, fx + 2, fy - 4, 1.3, BOOM);
    }

    // Boom 3: slender plasma wave antenna boom upper-right
    const b3x = 144, b3y = 43 + bob - sway;
    capsule(cx + 14, cy - 4, b3x, b3y, 1.2, BOOM);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) pset(b3x + dx, b3y + dy, blink ? BLUE[4] : BLUE[2]);
      }
    }
    commit();

    // Gold-foil octagonal central spacecraft bus body
    for (let y = cy + 6; y <= cy + 37; y++) {
      const hw = (y <= cy + 11 || y >= cy + 32) ? 16 : 21;
      for (let dx = -hw; dx <= hw; dx++) {
        const cr = snoise((cx + dx) * 0.25, y * 0.25);
        let v = dx < -8 ? 0.72 : dx > 8 ? 0.34 : 0.54;
        v += (cr - 0.5) * 0.26;
        if (y <= cy + 10) v += 0.14;
        if (y >= cy + 32) v -= 0.18;
        if (dx === -9 || dx === 9) { pset(cx + dx, y, OUT_G, 2); continue; }
        pset(cx + dx, y, rampC(GOLD, clamp(v, 0, 1), cx + dx, y), 2);
      }
    }
    // Small optical camera port lens on front bus face
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 4, dy / 3);
        if (d <= 1) pset(cx + dx, cy + 21 + dy, d > 0.72 ? BOOM[0] : d < 0.45 ? BLUE[3] : BLUE[1], 2);
      }
    }
    commit();

    // Large white parabolic high-gain dish perched prominently on top (tilted 3/4 view)
    const dxC = cx + Math.round(Math.sin(phase) * 3.5);
    const dyC = cy - 17;
    for (let dy = -29; dy <= 23; dy++) {
      for (let dx = -42; dx <= 42; dx++) {
        const d = Math.hypot((dx - dy * 0.18) / 41.5, dy / 25.2);
        if (d > 1.0) continue;
        let v = 0.72 - (dx / 42) * 0.26 - (dy / 25) * 0.28 + d * 0.16;
        if (d > 0.90) v = dy < 0 ? 0.96 : 0.34;
        // Subtle radial dish panel seam lines
        const ang = Math.atan2(dy, dx - dy * 0.18);
        if (Math.abs(Math.sin(ang * 6)) < 0.04 && d < 0.9) v -= 0.22;
        if (Math.abs(d - 0.52) < 0.025) v -= 0.16;
        pset(dxC + dx, dyC + dy, rampC(WHITE, clamp(v, 0, 1), dxC + dx, dyC + dy, 0.36), 1);
      }
    }
    // 3 thin feedhorn tripod struts converging on center receiver cone
    const rx = dxC - 4, ry = dyC - 11;
    capsule(dxC - 31, dyC + 5, rx, ry, 1.3, BOOM);
    capsule(dxC + 31, dyC + 2, rx, ry, 1.3, BOOM);
    capsule(dxC, dyC + 20, rx, ry, 1.3, BOOM);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) <= 4.1) pset(rx + dx, ry + dy, rampC(BOOM, 0.78 - dy * 0.08 - dx * 0.06, rx + dx, ry + dy));
      }
    }
    commit();

    // Blink glow flare on observation beacons
    if (blink) {
      for (const [bx, by] of [[b1x, b1y], [b3x, b3y]]) {
        for (let k = -4; k <= 4; k++) {
          if (Math.abs(k) > 2) {
            if (!bufCol[by * S + bx + k]) bufCol[by * S + bx + k] = BLUE[2];
            if (!bufCol[(by + k) * S + bx]) bufCol[(by + k) * S + bx] = BLUE[2];
          }
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_space_probe_hi;
},
function(){
const space_telescope_sat_hi = (() => {
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const SIL = ["#22293d","#3e4a66","#667696","#93a4be","#bfd0e4","#e5edf7","#ffffff"].map(hex);
  const NAVY = ["#0d193a","#162b5e","#22438a","#3565bd","#5a94e6","#a6d6ff","#edf7ff"].map(hex);
  const OPT = ["#0d1422","#1a3b64","#2e7ec6","#78d0ff","#daf6ff"].map(hex);
  const OUT_D = hex("#141628");

  const tubeCol = new Uint32Array(S * S);
  const wingMask = new Uint8Array(S * S);
  const wingInfo = new Uint8Array(S * S); // 0=none, 1=frame, 2=grid, 3=cell
  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit(dst) {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) dst[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) dst[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function recordWing(x0, y0, x1, y1, h) {
    const dir = x1 > x0 ? 1 : -1;
    const len = Math.abs(x1 - x0);
    for (let i = 0; i <= len; i++) {
      const x = x0 + dir * i;
      const midY = y0 + (y1 - y0) * (i / len);
      for (let dy = -h; dy <= h; dy++) {
        const y = Math.round(midY + dy);
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const idx = y * S + x;
        if (Math.abs(dy) >= h - 1 || i <= 1 || i >= len - 1) {
          wingInfo[idx] = 1;
          pset(x, y, rampC(SIL, dy < 0 ? 0.85 : 0.42, x, y));
        } else {
          const grid = (i % 11 === 0) || (Math.abs(dy) === 4);
          wingInfo[idx] = grid ? 2 : 3;
          wingMask[idx] = 1;
          pset(x, y, grid ? NAVY[0] : NAVY[2]);
        }
      }
    }
  }

  function build() {
    recordWing(71, 80, 15, 64, 16);
    recordWing(93, 84, 149, 100, 16);
    for (let y = 78; y <= 84; y++) {
      for (let x = 64; x <= 75; x++) pset(x, y, rampC(SIL, 0.72 - (y - 78) * 0.08, x, y));
      for (let x = 89; x <= 100; x++) pset(x, y + 2, rampC(SIL, 0.65 - (y - 78) * 0.08, x, y));
    }
    commit(baseCol);

    // Pre-render diagonal silver telescope tube & hood ONCE using inverse capsule projection!
    const x0 = 60, y0 = 119, x1 = 106, y1 = 49;
    const dxS = x1 - x0, dyS = y1 - y0, len2 = dxS * dxS + dyS * dyS;
    for (let y = 26; y <= 142; y++) {
      for (let x = 35; x <= 128; x++) {
        const u = clamp(((x - x0) * dxS + (y - y0) * dyS) / len2, 0, 1);
        const cx = x0 + dxS * u, cy = y0 + dyS * u;
        const dx = x - cx, dy = y - cy;
        const r = u < 0.29 ? 21.5 : 17.8;
        if (Math.hypot(dx, dy) > r) continue;
        if (u > 0.90 && dx + dy < -5) continue;
        const nx = dx / r, ny = dy / r;
        let v = 0.66 - nx * 0.44 - ny * 0.18;
        if (Math.abs(u - 0.29) < 0.015 || Math.abs(u - 0.59) < 0.015 || Math.abs(u - 0.82) < 0.015) v = nx < 0 ? 0.92 : 0.24;
        if (u < 0.29 && Math.abs(nx + 0.1) < 0.08) v -= 0.15;
        pset(x, y, rampC(SIL, clamp(v, 0, 1), x, y, 0.35));
      }
    }
    // Dark optical aperture interior lip
    const ax = 106, ay = 49;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx / 14.5, dy / 11.8);
        if (d > 1.0) continue;
        if (d > 0.84 && dy < 2) pset(ax + dx, ay + dy, rampC(SIL, 0.92 - dx * 0.025, ax + dx, ay + dy));
        else pset(ax + dx, ay + dy, OPT[0]);
      }
    }
    // Hinged aperture cover flipped open
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 11.5, dy / 6.8);
        if (d > 1.0) continue;
        let v = 0.86 - (dy / 7) * 0.36 - (dx / 12) * 0.14;
        if (d > 0.82) v -= 0.18;
        pset(92 + dx, 31 + dy, rampC(SIL, clamp(v, 0, 1), 92 + dx, 31 + dy));
      }
    }
    for (let dx = -14; dx <= 14; dx++) {
      pset(60 + dx, 137, SIL[1]);
      pset(60 + dx, 138, SIL[0]);
    }
    commit(tubeCol);
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 2.5);
    const sheenPos = 22 + (t / N) * 188;
    const gAmt = Math.sin(phase * 2) * 0.5 + 0.5;
    data.fill(0);

    // Blit wing base with live gliding specular sheen
    for (let y = 44; y < 120; y++) {
      const dy = y + oy;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 10; x < 154; x++) {
        const si = sRow + x;
        const c = baseCol[si];
        if (!c) continue;
        if (wingInfo[si] === 3) {
          const dist = Math.abs((x + y * 0.6) - sheenPos);
          let v = 0.34;
          if (dist < 4.5) v += 0.56 * (1 - dist / 4.5);
          else if (dist < 13) v += 0.24 * (1 - (dist - 4.5) / 8.5);
          data[dRow + x] = rampC(NAVY, clamp(v, 0, 1), x, y);
        } else {
          data[dRow + x] = c;
        }
      }
    }

    // Blit pre-rendered telescope tube & hood
    for (let y = 20; y < 145; y++) {
      const dy = y + oy;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 32; x < 132; x++) {
        const c = tubeCol[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }

    // Faint blue glow inside optical aperture & subtle drifting rays outward (NO stars!)
    const ax = 106, ay = 49 + oy;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx / 11.2, dy / 9.2);
        if (d > 0.96) continue;
        const glow = (1 - d) * (0.65 + gAmt * 0.25);
        data[(ay + dy) * S + ax + dx] = rampC(OPT, clamp(glow, 0, 1), ax + dx, ay + dy);
      }
    }
    for (let i = 1; i <= 14; i++) {
      const bx = ax + Math.round(i * 1.6);
      const by = ay - Math.round(i * 1.8);
      if (bx >= S - 5 || by < 6) break;
      const hw = Math.round(2 + i * 0.3);
      for (let d = -hw; d <= hw; d++) {
        const lum = (1 - i / 15) * (0.55 + gAmt * 0.45);
        if (bayer(bx + d, by + d) < lum * 0.65) {
          data[(by + d) * S + bx + d] = i < 5 ? OPT[4] : i < 10 ? OPT[3] : OPT[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return space_telescope_sat_hi;
},
function(){
const terraforming_unit_hi = (() => {
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a88a4","#a5b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const GREEN = ["#124a28","#1e7c42","#36b864","#6ee892","#c2ffd2","#eefff2"].map(hex);
  const GLASS = ["#142e48","#225072","#3d8ab2","#94dcf7","#e8fbff"].map(hex);
  const VAPOR = ["#2eaee8","#80e0ff","#d4f8ff","#ffffff"].map(hex);
  const OUT_D = hex("#141926");
  const OUT_G = hex("#13301d");

  const bufCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) bufCol[i] = partCol[i];
        else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) bufCol[i] = n === 2 ? OUT_G : OUT_D;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, tag = 1, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          pset(x, y, rampC(ramp, clamp(0.66 - (x - px) / r * 0.28 - (y - py) / r * 0.24 + boost, 0, 1), x, y), tag);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 82, cy = 84;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Floating soft cyan vapor rings drifting upward from exhaust nozzle (NO ground!)
    for (let r = 0; r < 2; r++) {
      const u = ((t + r * 18) % N) / N;
      const ry = Math.round(38 - u * 26);
      const rxW = 9 + u * 20;
      const rxH = 3.5 + u * 3.8;
      for (let dy = -Math.ceil(rxH); dy <= Math.ceil(rxH); dy++) {
        for (let dx = -Math.ceil(rxW); dx <= Math.ceil(rxW); dx++) {
          const d = Math.hypot(dx / rxW, dy / rxH);
          if (d >= 0.62 && d <= 1.05) {
            const dens = (1 - u * 0.72);
            if (bayer(cx + dx, ry + dy) > dens) continue;
            gset(cx + dx, ry + dy, u < 0.35 ? VAPOR[3] : u < 0.7 ? VAPOR[2] : VAPOR[1]);
          }
        }
      }
    }

    // Center rear tripod leg for true 3-leg depth
    capsule(cx, 106, cx, 137, 4.4, GREEN, 2, -0.18);
    for (let y = 135; y <= 141; y++) {
      for (let dx = -9; dx <= 9; dx++) pset(cx + dx, y, rampC(WHITE, 0.56 - dx * 0.03 - (y - 135) * 0.08, cx + dx, y), 1);
    }
    commit();

    // Left & right splayed white & green sturdy tripod legs
    capsule(cx - 21, 98, 35, 134, 5.8, WHITE, 1, 0.08);
    capsule(cx - 19, 102, 37, 134, 2.2, GREEN, 2, 0.05);
    for (let y = 132; y <= 140; y++) {
      for (let dx = -12; dx <= 12; dx++) pset(35 + dx, y, rampC(GREEN, 0.72 - (y - 132) * 0.08 - dx * 0.02, 35 + dx, y), 2);
    }
    capsule(cx + 21, 98, 129, 134, 5.8, WHITE, 1, -0.14);
    capsule(cx + 19, 102, 127, 134, 2.2, GREEN, 2, -0.12);
    for (let y = 132; y <= 140; y++) {
      for (let dx = -12; dx <= 12; dx++) pset(129 + dx, y, rampC(GREEN, 0.52 - (y - 132) * 0.08 - dx * 0.02, 129 + dx, y), 2);
    }
    commit();

    // Upward exhaust nozzle chimney cap on top of converter tank
    for (let y = 39; y <= 57; y++) {
      const hw = y < 46 ? 14 : y < 52 ? 11.5 : 16;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        if (y === 39 || y === 40) {
          pset(cx + dx, y, Math.abs(dx) < hw - 2 ? VAPOR[2] : WHITE[4], 1);
        } else {
          const v = 0.80 - (dx / hw) * 0.42 - (y === 51 ? 0.16 : 0);
          pset(cx + dx, y, rampC(WHITE, clamp(v, 0, 1), cx + dx, y), 1);
        }
      }
    }
    commit();

    // Spherical glass atmosphere converter tank with bubbling green liquid!
    const R = 32;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d >= R - 4.2) {
          const v = 0.78 - (dx / R) * 0.34 - (dy / R) * 0.32;
          pset(cx + dx, cy + dy, rampC(WHITE, clamp(v, 0, 1), cx + dx, cy + dy), 1);
        } else {
          const surface = 2 + Math.sin(dx * 0.11 + phase * 2) * 3.0;
          if (dy >= surface) {
            let lv = 0.72 - ((dy - surface) / 30) * 0.65 - (dx / R) * 0.16;
            if (dy < surface + 3.5) lv = 0.94;
            pset(cx + dx, cy + dy, rampC(GREEN, clamp(lv, 0, 1), cx + dx, cy + dy, 0.45), 2);
          } else {
            let gv = 0.14 + (d / R) * 0.42;
            const hl = Math.hypot((dx + 14) / 8, (dy + 13) / 11);
            if (hl < 1.0 && d > 14) gv += 0.68 * (1 - hl * 0.4);
            if (hl < 0.45) gv = 1.0;
            pset(cx + dx, cy + dy, rampC(GLASS, clamp(gv, 0, 1), cx + dx, cy + dy), 1);
          }
        }
      }
    }
    // Rising crisp green gas bubbles inside tank
    const bubbles = [
      { x: -14, sp: 0, r: 2.6 }, { x: -2, sp: 11, r: 3.1 },
      { x: 11, sp: 22, r: 2.4 }, { x: 4, sp: 6, r: 2.0 },
      { x: -8, sp: 17, r: 2.2 }
    ];
    for (const b of bubbles) {
      const u = ((t + b.sp) % 24) / 24;
      const by = cy + 23 - u * 42;
      if (Math.hypot(b.x, by - cy) < R - 6) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const bd = Math.hypot(dx, dy);
            if (bd <= b.r) pset(cx + b.x + dx, by + dy, bd < 1.1 ? GREEN[5] : dx < 0 && dy < 0 ? GREEN[4] : GREEN[3], 2);
          }
        }
      }
    }
    // Horizontal green armored collar ring clamping tank base
    for (let y = cy + 24; y <= cy + 29; y++) {
      const hw = 35 - (y === cy + 29 ? 2 : 0);
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.80 - (dx / hw) * 0.34 - (y - (cy + 24)) * 0.1;
        pset(cx + dx, y, rampC(GREEN, clamp(v, 0, 1), cx + dx, y), 2);
      }
    }
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terraforming_unit_hi;
},
function(){
const hydroponic_pod_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const GLASS = ["#121c36","#1d3054","#2e5586","#5ba2cc","#b8ecff","#ffffff"].map(hex);
  const PURP = ["#4a1682","#7c28c8","#bd58ff","#e8a6ff","#fcebff"].map(hex);
  const LEAF = ["#104422","#1e7438","#38b24c","#6ee26a","#c2ff9c"].map(hex);
  const WATER = ["#145aa8","#2492dc","#66d4ff","#d6f8ff","#ffffff"].map(hex);
  const OUT_D = hex("#161328");

  const bufCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glow = Math.sin(phase) * 0.5 + 0.5;
    const cx = 82;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Tall cylindrical white-framed hydroponic glass chamber interior tinted by purple grow-light
    for (let y = 39; y <= 125; y++) {
      for (let x = 47; x <= 117; x++) {
        const nx = (x - cx) / 35;
        if (Math.abs(nx) > 0.88) {
          pset(x, y, rampC(WATER, 0.35 + (1 - Math.abs(nx)) * 2.5, x, y));
        } else {
          const fromTop = (y - 39) % 27;
          const pGlow = fromTop < 10 ? (1 - fromTop / 10) * (0.45 + glow * 0.45) : 0;
          if (pGlow > 0.15) pset(x, y, rampC(PURP, clamp(pGlow * 0.85, 0, 1), x, y, 0.5));
          else pset(x, y, GLASS[0]);
        }
      }
    }

    // THREE stacked trays of lush leafy green vegetables!
    for (const ty of [66, 91, 117]) {
      for (let x = 49; x <= 115; x++) {
        pset(x, ty, x < 86 ? WHITE[4] : WHITE[3]);
        pset(x, ty + 1, WHITE[2]);
        pset(x, ty + 2, WHITE[1]);
        pset(x, ty + 3, WHITE[0]);
      }
      if (ty < 117) {
        for (let x = 55; x <= 109; x++) {
          pset(x, ty + 4, glow > 0.45 ? PURP[4] : PURP[3]);
          pset(x, ty + 5, glow > 0.45 ? PURP[3] : PURP[2]);
        }
      }
      // Scalloped lush hydroponic leafy heads
      for (let i = 0; i < 4; i++) {
        const px = 59 + i * 15;
        const sway = Math.sin(phase + i * 1.1) > 0.35 ? 1 : 0;
        for (let dy = -12; dy <= -1; dy++) {
          const rowU = (dy + 12) / 11;
          const hw = Math.max(2, Math.round(3 + Math.sin(rowU * Math.PI * 0.78) * 5.2));
          for (let dx = -hw; dx <= hw; dx++) {
            const lobe = Math.sin(dx * 0.9 + i) * 0.12 + Math.cos(dy * 0.7) * 0.08;
            const lv = clamp(0.84 - rowU * 0.58 - (dx / hw) * 0.24 + lobe, 0, 1);
            pset(px + dx + (dy < -7 ? sway : 0), ty + dy, rampC(LEAF, lv, px + dx, ty + dy));
          }
        }
      }
    }

    // Crisp vertical specular glass streaks across cylinder exterior
    for (let y = 41; y <= 122; y++) {
      if ((y % 11) > 1) pset(54, y, GLASS[4]);
      if ((y % 11) > 2 && (y % 11) < 9) pset(55, y, GLASS[5]);
      if ((y % 14) > 2) pset(110, y, GLASS[3]);
    }

    // White rounded top dome cap containing purple grow-light bank
    for (let y = 18; y <= 40; y++) {
      const u = (40 - y) / 22;
      const hw = Math.round(41 - Math.pow(u, 2.3) * 18);
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.88 - (dx / hw) * 0.34 - (y - 18) * 0.015;
        pset(cx + dx, y, rampC(WHITE, clamp(v, 0, 1), cx + dx, y));
      }
    }
    for (let x = 52; x <= 112; x++) {
      pset(x, 39, glow > 0.5 ? PURP[4] : PURP[3]);
      pset(x, 40, glow > 0.5 ? PURP[3] : PURP[2]);
    }

    // Heavy white cylinder base reservoir tank showing blue nutrient water level
    for (let y = 124; y <= 145; y++) {
      const hw = y >= 142 ? 39 : 41;
      for (let dx = -hw; dx <= hw; dx++) {
        if (y >= 131 && y <= 137 && Math.abs(dx) <= 24) {
          const wv = 0.72 - ((y - 131) / 6) * 0.48 + (Math.abs(dx) % 12 === 0 ? 0.25 : 0);
          pset(cx + dx, y, rampC(WATER, clamp(wv, 0, 1), cx + dx, y));
        } else {
          const v = 0.82 - (dx / hw) * 0.36 - (y - 124) * 0.02;
          pset(cx + dx, y, rampC(WHITE, clamp(v, 0, 1), cx + dx, y));
        }
      }
    }
    commit();

    // Side external transparent blue nutrient pipe with rising animated bubbles!
    for (let x = 117; x <= 129; x++) {
      for (let dy = 0; dy < 4; dy++) {
        pset(x, 33 + dy, rampC(WHITE, 0.72 - dy * 0.14, x, 33 + dy));
        pset(x, 132 + dy, rampC(WHITE, 0.72 - dy * 0.14, x, 132 + dy));
      }
    }
    for (let y = 33; y <= 135; y++) {
      for (let dx = 0; dx < 9; dx++) {
        const v = dx === 0 || dx === 8 ? 0.86 : 0.36 + (1 - Math.abs(dx - 4) / 4) * 0.22;
        pset(125 + dx, y, rampC(WATER, clamp(v, 0, 1), 125 + dx, y));
      }
    }
    // Rising crisp white-cyan nutrient bubbles traveling upward!
    for (let i = 0; i < 6; i++) {
      const u = ((t * 2 + i * 4) % 24) / 24;
      const by = Math.round(130 - u * 90);
      const bx = 128 + (i % 3);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.hypot(dx, dy) <= 1.4) pset(bx + dx, by + dy, dx === 0 && dy === 0 ? WATER[4] : WATER[3]);
        }
      }
    }
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydroponic_pod_hi;
},
function(){
const laser_turret_module_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const GRAY = ["#161824","#2a2f42","#454e66","#687390","#909cb8","#bcc7db","#e4ecf7"].map(hex);
  const SIL = ["#3c455c","#6d7b99","#a2b1cb","#d3dced","#f4f7fc","#ffffff"].map(hex);
  const RED = ["#5e0d1a","#a8182b","#ee3042","#ff8082","#ffe0da","#ffffff"].map(hex);
  const OUT_D = hex("#11101d");

  const bufCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pan = Math.round(Math.sin(phase) * 6.0);
    const recoil = (t === 15 || t === 16) ? -4 : 0;
    const charge = t >= 10 && t <= 14 ? (t - 9) : 0;
    const firing = t === 15 || t === 16;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Round dark-gray armored rotating pedestal base (NO floor!)
    for (let dy = -16; dy <= 22; dy++) {
      const rx = dy < -4 ? 42 + dy * 1.1 : dy > 10 ? 48 - (dy - 10) * 1.2 : 48;
      for (let dx = -Math.round(rx); dx <= Math.round(rx); dx++) {
        let v = 0.56 - (dx / rx) * 0.34 - (dy / 22) * 0.24;
        if (dy < -4) v += 0.16;
        if (dy === 1 && (Math.abs(dx) === 32 || Math.abs(dx) === 16)) v = 0.94;
        if (dy === 2 && (Math.abs(dx) === 32 || Math.abs(dx) === 16)) v = 0.12;
        if (dy === -4) v = 0.14;
        pset(73 + dx, 113 + dy, rampC(GRAY, clamp(v, 0, 1), 73 + dx, 113 + dy));
      }
    }
    commit();

    // Twin parallel silver laser cannon barrels with ribbed cooling collars
    const bx0 = 73 + pan + recoil;
    const bx1 = 132 + pan + recoil;
    for (const by of [62, 83]) {
      for (let x = bx0; x <= bx1; x++) {
        for (let dy = -5; dy <= 5; dy++) {
          const f = (dy + 5) / 10;
          let v = 0.94 - Math.pow(f, 1.25) * 0.72;
          if (x === bx0 + 22 || x === bx0 + 36 || x === bx1 - 10) v = 0.16;
          else if (x === bx0 + 23 || x === bx0 + 37 || x === bx1 - 9) v += 0.14;
          if (x >= bx1 - 2 && Math.abs(dy) <= 3) {
            pset(x, by + dy, firing ? RED[5] : charge >= 3 ? RED[3] : charge > 0 ? RED[2] : RED[0]);
          } else {
            pset(x, by + dy, rampC(SIL, clamp(v, 0, 1), x, by + dy));
          }
        }
      }
    }
    commit();

    // Dark-gray domed rotating turret housing (3/4 view facing right)
    const tx = 68 + pan, ty = 76;
    for (let dy = -29; dy <= 25; dy++) {
      for (let dx = -36; dx <= 34; dx++) {
        const d = Math.hypot(dx / 35.5, dy / 27.5);
        if (d > 1.0) continue;
        const nx = dx / 35.5, ny = dy / 27.5;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.16 + clamp(nx * -0.45 + ny * -0.52 + nz * 0.72, 0, 1) * 0.68;
        if (dy === 3 && Math.abs(dx) < 31) v = 0.08;
        if (dx === -14 && dy > -22 && dy < 20) v = 0.68;
        if (dx === -13 && dy > -22 && dy < 20) v = 0.10;
        pset(tx + dx, ty + dy, rampC(GRAY, clamp(v, 0, 1), tx + dx, ty + dy, 0.35));
      }
    }
    // Glowing red targeting optical sensor eye mounted high on turret dome
    const ex = tx + 13, ey = ty - 13;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.2) continue;
        if (d >= 5.2) pset(ex + dx, ey + dy, rampC(SIL, 0.72 - dx * 0.05 - dy * 0.06, ex + dx, ey + dy));
        else pset(ex + dx, ey + dy, rampC(RED, clamp(0.95 - (d / 5.2) * 0.68 + (firing ? 0.25 : 0), 0, 1), ex + dx, ey + dy));
      }
    }
    pset(ex - 2, ey - 2, RED[5]);
    // Slender rear comms antenna mast
    for (let y = ty - 38; y <= ty - 26; y++) pset(tx - 14, y, SIL[3]);
    pset(tx - 14, ty - 39, firing ? RED[5] : RED[2]);
    commit();

    // Red charge orb gathering & brief sharp muzzle flash burst
    const fx = bx1 + 4;
    if (charge > 0) {
      const r = charge * 1.6;
      for (const fy of [62, 83]) {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) gset(fx + dx, fy + dy, d < r * 0.38 ? RED[5] : d < r * 0.7 ? RED[3] : RED[2]);
          }
        }
      }
    }
    if (firing) {
      for (const fy of [62, 83]) {
        for (let j = 0; j < 20; j++) {
          const hw = Math.max(0.8, 5.2 * (1 - j / 21));
          for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
            if (fx + j >= S - 4) break;
            const heat = (1 - j / 21) * (1 - Math.abs(dy) / hw * 0.6);
            gset(fx + j, fy + dy, rampC(RED, clamp(heat * 1.25, 0, 1), fx + j, fy + dy));
          }
        }
        for (let d = -8; d <= 8; d++) {
          gset(fx + 2, fy + d, Math.abs(d) < 3 ? RED[5] : RED[3]);
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laser_turret_module_hi;
},
function(){
const fusion_generator_pod_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const ARMOR = ["#1b2234","#2e3b54","#485a7d","#6d82ab","#98aecf","#cad7e8","#eef3fa"].map(hex);
  const PLASMA = ["#0a1d3d","#144a8e","#2292dc","#62d4ff","#c2f4ff","#ffffff"].map(hex);
  const HEAT = ["#581822","#a8282f","#e8584a","#ffa886"].map(hex);
  const OUT_D = hex("#131424");

  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function buildFrame() {
    const cx = 82;
    // Heavy blue-gray containment armor cage (top/bottom collars + curved side ribs)
    for (let y = 28; y <= 46; y++) {
      const hw = y < 32 ? 32 + (y - 28) * 3.5 : 46;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        let v = 0.88 - ((y - 28) / 18) * 0.48 - (dx / hw) * 0.16;
        if (Math.abs(dx) === 23) v = 0.18;
        pset(cx + dx, y, rampC(ARMOR, clamp(v, 0, 1), cx + dx, y));
      }
    }
    for (let y = 118; y <= 136; y++) {
      const hw = y > 132 ? 46 - (y - 132) * 3.0 : 47;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        let v = 0.68 - ((y - 118) / 18) * 0.48 - (dx / hw) * 0.16;
        if (Math.abs(dx) === 24) v = 0.18;
        pset(cx + dx, y, rampC(ARMOR, clamp(v, 0, 1), cx + dx, y));
      }
    }
    // Thick curved structural side ribs framing plasma sphere
    for (let y = 44; y <= 120; y++) {
      const u = (y - 82) / 38;
      const arc = 34 + Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      for (let w = 0; w < 9; w++) {
        pset(cx - arc - w, y, rampC(ARMOR, 0.78 - w * 0.08, cx - arc - w, y));
        pset(cx + arc + w, y, rampC(ARMOR, 0.48 - w * 0.06, cx + arc + w, y));
      }
    }
    commit();
  }

  buildFrame();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 82, cy = 82;

    data.set(baseCol);

    // Side armored radiator heat-sink fins glowing faint red on left & right flanks!
    for (let i = 0; i < 4; i++) {
      const fy = 57 + i * 16;
      const hot = Math.sin(phase * 2 - i * 0.65) * 0.5 + 0.5;
      for (let x = 20; x <= 40; x++) {
        data[(fy) * S + x] = ARMOR[4];
        data[(fy + 1) * S + x] = ARMOR[3];
        data[(fy + 2) * S + x] = x < 31 ? rampC(HEAT, clamp(hot * 0.85, 0, 1), x, fy + 2) : HEAT[0];
        data[(fy + 3) * S + x] = x < 31 ? rampC(HEAT, clamp(hot * 0.75, 0, 1), x, fy + 3) : HEAT[0];
        data[(fy + 4) * S + x] = ARMOR[1];
        data[(fy + 5) * S + x] = OUT_D;
      }
      for (let x = 124; x <= 144; x++) {
        data[(fy) * S + x] = ARMOR[3];
        data[(fy + 1) * S + x] = ARMOR[2];
        data[(fy + 2) * S + x] = x > 133 ? rampC(HEAT, clamp(hot * 0.85, 0, 1), x, fy + 2) : HEAT[0];
        data[(fy + 3) * S + x] = x > 133 ? rampC(HEAT, clamp(hot * 0.75, 0, 1), x, fy + 3) : HEAT[0];
        data[(fy + 4) * S + x] = ARMOR[0];
        data[(fy + 5) * S + x] = OUT_D;
      }
    }

    // Spherical glass containment core with swirling cyan fusion plasma energy!
    const R = 34;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const px = cx + dx, py = cy + dy;
        if (d > R - 3.2) {
          data[py * S + px] = dy < 0 ? ARMOR[4] : ARMOR[1];
        } else {
          const ang = Math.atan2(dy, dx);
          const swirl = Math.sin(ang * 3 + d * 0.21 - phase * 2);
          const swirl2 = Math.cos(ang * 2 - d * 0.14 + phase * 2);
          const core = Math.max(0, 1 - d / (15 + pulse * 6));
          let v = 0.08 + core * 0.92 + (swirl > 0.2 ? swirl * 0.45 : 0) + (swirl2 > 0.45 ? 0.22 : 0);
          // Specular curved glass highlight crescent
          const hl = Math.hypot((dx + 14) / 8, (dy + 13) / 11);
          if (hl < 0.85 && d > 19) v = 0.96;
          data[py * S + px] = rampC(PLASMA, clamp(v, 0, 1), px, py, 0.46);
        }
      }
    }
    // Magnetic containment equator pins
    for (const dx of [-31, -30, 30, 31]) {
      for (let dy = -2; dy <= 2; dy++) {
        data[(cy + dy) * S + cx + dx] = dy < 0 ? ARMOR[5] : ARMOR[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fusion_generator_pod_hi;
}
]);
