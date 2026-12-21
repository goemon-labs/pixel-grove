window.pixelBatch("2641-hi",[
function(){
const spaceport_base_hi = (() => {
  // 宇宙基地　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_WHITE = makeRamp(["#5c6782", "#8896b0", "#b8c4d9", "#dfe6f2", "#f7faff", "#ffffff"], 10);
  const R_SILVER = makeRamp(["#2f374d", "#4f5c78", "#7a8bab", "#aebcd4", "#dfe8f7"], 8);
  const R_DARK = makeRamp(["#14192b", "#29334d", "#4a5878"], 5);
  const R_CYAN = makeRamp(["#1d4d75", "#2d9ee0", "#6ef5ff", "#dcffff"], 6);
  const R_RED = makeRamp(["#6e1828", "#e63c40", "#ff9c8a"], 5);
  const OUT_D = hex("#14192b"), OUT_M = hex("#3a4159"), OUT_L = hex("#6d7b99");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Tall silver lattice launch gantry tower on right (x=110..136, y=28..136)
  for (let y = 28; y <= 136; y++) {
    const isFloor = ((y - 28) % 18 <= 2);
    for (let x = 110; x <= 136; x++) {
      const isLeg = x <= 113 || x >= 133;
      const diag = Math.abs(((x - 110) % 26) - ((y - 28) % 18) * 1.44) < 1.5 ||
                   Math.abs((26 - (x - 110)) - ((y - 28) % 18) * 1.44) < 1.5;
      if (isLeg || isFloor || diag) {
        setPx(x, y, shade(R_SILVER, isFloor ? 0.85 : x < 116 ? 0.72 : 0.34, BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Launch tower antenna mast tip & side access arms
  for (let y = 14; y <= 28; y++) { setPx(122, y, R_SILVER[4]); setPx(123, y, R_SILVER[2]); }
  for (const ay of [48, 76, 102]) {
    for (let x = 94; x <= 111; x++) { setPx(x, ay, R_SILVER[3]); setPx(x, ay + 1, R_SILVER[1]); }
  }

  // White futuristic geodesic hexagonal space dome on left-center (cx=62, cy=132, r=42)
  const dCx = 62, dCy = 132, dR = 42;
  for (let y = 80; y <= 134; y++) {
    for (let x = dCx - dR; x <= dCx + dR; x++) {
      const dx = (x - dCx) / dR, dy = (y - dCy) / 48;
      const dist = Math.hypot(dx, dy);
      if (dist > 1) continue;
      // Clean hexagonal geodesic panel grid overlay
      const hexLine = Math.abs((x + Math.round(y * 0.5)) % 14) < 1 || Math.abs((x - Math.round(y * 0.5)) % 14) < 1 || (y % 13 === 0);
      const z = Math.sqrt(Math.max(0.02, 1 - dx * dx - dy * dy * 0.85));
      let v = clamp(0.62 - dx * 0.28 + z * 0.28 - (y - 80) * 0.002, 0.14, 0.99);
      if (hexLine) v -= 0.18;
      setPx(x, y, shade(R_WHITE, v, BAYER[y & 3][x & 3] / 16));
    }
  }
  // Futuristic glowing blue airlock bay door on dome front center
  for (let y = 112; y <= 134; y++) {
    for (let x = 52; x <= 72; x++) {
      if (x <= 54 || x >= 70 || y <= 114) setPx(x, y, R_SILVER[1]);
      else setPx(x, y, shade(R_CYAN, 0.45 - Math.abs(x - 62) * 0.02 + ((y % 4 === 0) ? 0.14 : 0), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Radar pedestal mount atop dome left (x=48..52, y=72..86)
  for (let y = 74; y <= 87; y++) {
    for (let x = 49; x <= 53; x++) setPx(x, y, R_SILVER[x < 51 ? 3 : 1]);
  }

  // Heavy hexagonal concrete launch base pad foundation (x=14..150, y=132..145)
  for (let y = 132; y <= 145; y++) {
    const pad = y > 140 ? (y - 140) * 3 : 0;
    for (let x = 14 + pad; x <= 150 - pad; x++) {
      const seam = ((x - 14) % 18 === 0) ? -0.18 : 0;
      let v = (y <= 134 ? 0.88 : y >= 143 ? 0.20 : 0.56) + seam;
      setPx(x, y, shade(R_DARK, clamp(v * 0.9, 0.12, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 120 || x > 146 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Slowly sweeping parabolic radar dish antenna atop dome left (pivots at (51, 72))
    const ang = -0.35 + Math.sin(t * (Math.PI * 2 / 48)) * 0.65;
    const co = Math.cos(ang), si = Math.sin(ang);
    const px = 51, py = 72;
    for (let u = -12; u <= 12; u++) {
      const curve = (u * u) / 28 - 2;
      for (let w = 0; w <= 2; w++) {
        const tx = Math.round(px + co * u - si * (curve + w));
        const ty = Math.round(py + si * u + co * (curve + w));
        data[ty * S + tx] = w === 0 ? R_WHITE[5] : R_SILVER[2];
      }
    }
    // Receiver feed horn dot
    const hx = Math.round(px - si * (-10)), hy = Math.round(py + co * (-10));
    data[hy * S + hx] = R_CYAN[3];
    data[Math.round((py + hy) / 2) * S + Math.round((px + hx) / 2)] = R_SILVER[3];

    // Alternate red & cyan blinking guidance beacons on launch tower mast & deck!
    const phase = (t % 24) < 12;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        data[(14 + dy) * S + 122 + dx] = phase ? R_RED[dx === 0 && dy === 0 ? 2 : 1] : R_RED[0];
        data[(48 + dy) * S + 135 + dx] = !phase ? R_CYAN[dx === 0 && dy === 0 ? 3 : 2] : R_CYAN[0];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spaceport_base_hi;
},
function(){
const cyber_skyscraper_hi = (() => {
  // サイバー高層ビル　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_NAVY = makeRamp(["#0e1324", "#181d36", "#253159", "#3c5082", "#667ea8"], 8);
  const R_STEEL = makeRamp(["#2f394f", "#546380", "#8191b0", "#b8c7de"], 6);
  const R_CYAN = makeRamp(["#124f69", "#1fc2db", "#6ef5ff", "#dcffff", "#ffffff"], 8);
  const R_PINK = makeRamp(["#69144a", "#9e1f6e", "#e63c94", "#ff7cc2", "#ffd9ef"], 8);
  const R_RED = makeRamp(["#5e1226", "#c92a38", "#f25750", "#ff9c8a"], 5);
  const OUT_D = hex("#0c0f1d"), OUT_M = hex("#212945"), OUT_L = hex("#3e5078");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Tall antenna spire mast & secondary spike (y=12..34)
  for (let y = 14; y <= 36; y++) { setPx(cx, y, R_STEEL[3]); setPx(cx - 1, y, R_STEEL[1]); }
  for (let y = 24; y <= 40; y++) setPx(cx - 11, y, R_STEEL[2]);

  // Stepped cyberpunk glass skyscraper silhouette (3 receding tiers!)
  const neonStrips = [];
  for (let y = 34; y <= 146; y++) {
    let hw = y < 46 ? 18 : y < 80 ? 28 : y < 128 ? 36 : 44;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = Math.abs(x - cx);
      const nx = (x - cx) / hw;
      const isEdgeNeon = (dx === hw - 1 || dx === hw - 2);
      const isHorizBand = (y === 46 || y === 47 || y === 80 || y === 81 || y === 128 || y === 129);
      const isGlassGrid = ((x - cx) % 8 === 0) || ((y - 34) % 9 === 0);
      if (isEdgeNeon) {
        occ[y * S + x] = 1; base[y * S + x] = R_CYAN[1];
        neonStrips.push([x, y, 0]);
      } else if (isHorizBand) {
        occ[y * S + x] = 1; base[y * S + x] = R_PINK[2];
        neonStrips.push([x, y, 1]);
      } else {
        let v = 0.34 - nx * 0.16 + (isGlassGrid ? -0.14 : 0);
        // Scattered bright interior office lights
        const officeHash = Math.abs(Math.imul(Math.floor(x / 8), 374761) + Math.imul(Math.floor(y / 9), 668265)) % 17;
        if (!isGlassGrid && y > 40 && y < 128 && officeHash < 3) {
          setPx(x, y, officeHash === 0 ? R_CYAN[2] : R_PINK[2]);
        } else {
          setPx(x, y, shade(R_NAVY, clamp(v, 0.08, 0.85), BAYER[y & 3][x & 3] / 16));
        }
      }
    }
  }
  // Glowing cyber ground lobby entrance arch
  for (let y = 132; y <= 146; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      const border = x <= cx - 12 || x >= cx + 12 || y <= 134;
      setPx(x, y, border ? R_CYAN[2] : R_NAVY[0]);
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 120 || x > 126 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Animated neon cyan & magenta pulses flowing upward bottom-to-top!
    const pulseY = 148 - (t / 48) * 124;
    for (const [x, y, kind] of neonStrips) {
      const dPulse = Math.abs(y - pulseY);
      const glow = dPulse < 16 ? 1 - dPulse / 16 : 0;
      const ramp = kind === 0 ? R_CYAN : R_PINK;
      const v = clamp(0.45 + glow * 0.54, 0.25, 0.99);
      data[y * S + x] = shade(ramp, v, BAYER[y & 3][x & 3] / 16);
    }

    // Blinking red aviation beacon lamp at antenna tip!
    const beacon = (t % 16) < 8;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        data[(13 + dy) * S + cx + dx] = beacon ? (dx === 0 && dy === 0 ? R_RED[3] : R_RED[2]) : R_RED[0];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_skyscraper_hi;
},
function(){
const orbital_elevator_base_hi = (() => {
  // 軌道エレベーター基地　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_STEEL = makeRamp(["#26293a", "#3d4359", "#5c6680", "#8996b0", "#c2cfe3", "#edf4ff"], 10);
  const R_CYAN = makeRamp(["#124f69", "#1fc2db", "#6ef5ff", "#dcffff", "#ffffff"], 8);
  const OUT_D = hex("#14192b"), OUT_M = hex("#363d54"), OUT_L = hex("#6d7b99");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Straight soaring silver orbital elevator pylon column (x=72..92, y=14..120)
  for (let y = 14; y <= 120; y++) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      const dx = (x - cx) / 9;
      const ring = (y % 14 === 0);
      if (ring) setPx(x, y, R_STEEL[1]);
      else setPx(x, y, shade(R_STEEL, clamp(0.68 - dx * 0.34, 0.14, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Glowing vertical cyan elevator guide track channel down center
  for (let y = 14; y <= 120; y++) {
    setPx(cx - 2, y, R_CYAN[1]);
    setPx(cx - 1, y, R_CYAN[2]);
    setPx(cx, y, R_CYAN[2]);
    setPx(cx + 1, y, R_CYAN[1]);
  }
  // Slanted stabilizer buttress struts anchoring column to hexagonal base
  for (let i = 0; i <= 30; i++) {
    const sy = 96 + i;
    const off = Math.round(9 + i * 0.72);
    for (let dx = 0; dx < 5; dx++) {
      setPx(cx - off - dx, sy, R_STEEL[3]);
      setPx(cx + off + dx, sy, R_STEEL[1]);
    }
  }

  // Heavy grey hexagonal orbital anchor base platform (x=20..144, y=118..146)
  for (let y = 118; y <= 146; y++) {
    const f = (y - 118) / 28;
    const hw = y < 130 ? Math.round(32 + (y - 118) * 2.5) : Math.round(62 - (y - 130) * 1.1);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const seam = ((x - cx) % 18 === 0) ? -0.14 : 0;
      let v = (y <= 122 ? 0.88 : y >= 142 ? 0.22 : 0.56 - (x - cx) * 0.003) + seam;
      setPx(x, y, shade(R_STEEL, clamp(v, 0.10, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 120 || x > 144 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Pulsing cyan power ring embedded around hexagonal base pedestal (y=130..136)!
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48));
    for (let y = 130; y <= 134; y++) {
      const hw = 48 + (y === 132 ? 2 : 0);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const v = clamp(0.45 + pulse * 0.52 - Math.abs(x - cx) / 70, 0.2, 0.99);
        data[y * S + x] = shade(R_CYAN, v, BAYER[y & 3][x & 3] / 16);
      }
    }

    // Glowing blue orbital elevator capsule gliding smoothly up and down pylon column!
    const capY = Math.round(68 + Math.sin(t * (Math.PI * 2 / 48) - Math.PI / 2) * 38);
    // Subtle trailing light streak
    for (let dy = -10; dy <= 10; dy++) {
      if (Math.abs(dy) < 5) continue;
      const a = 1 - Math.abs(dy) / 10;
      if (a * 0.6 > (BAYER[(capY + dy) & 3][cx & 3] / 16)) {
        data[(capY + dy) * S + cx - 1] = R_CYAN[3];
        data[(capY + dy) * S + cx] = R_CYAN[3];
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      const hw = Math.abs(dy) >= 5 ? 6 : 11;
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.abs(dx) > hw - 2 || Math.abs(dy) >= 5) data[(capY + dy) * S + cx + dx] = R_STEEL[4];
        else data[(capY + dy) * S + cx + dx] = Math.abs(dy) <= 1 ? R_CYAN[4] : R_CYAN[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orbital_elevator_base_hi;
},
function(){
const fusion_reactor_hi = (() => {
  // 核融合炉施設　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_SHELL = makeRamp(["#3e465e", "#667491", "#929db8", "#bcc6dc", "#dfe6f2", "#f7faff", "#ffffff"], 10);
  const R_PLASMA = makeRamp(["#162a66", "#2852b8", "#3d8cf0", "#78ccff", "#dcffff", "#ffffff"], 10);
  const R_COOL = makeRamp(["#1a366b", "#3d9ef0", "#a8e6ff", "#ffffff"], 6);
  const OUT_D = hex("#14192b"), OUT_M = hex("#3a4159"), OUT_L = hex("#6d7b99");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82, cy = 80;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Heavy steel support pedestal cradle holding toroidal fusion shell (y=118..146)
  for (let y = 118; y <= 146; y++) {
    const hw = Math.round(32 + (y - 118) * 0.9);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const seam = ((x - cx) % 16 === 0) ? -0.16 : 0;
      setPx(x, y, shade(R_SHELL, clamp((y >= 142 ? 0.22 : 0.48) - (x - cx) * 0.004 + seam, 0.08, 0.92), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Sculpted white toroidal donut containment vessel (outer r=58, inner core hole r=27)!
  const coolingLamps = [];
  for (let y = cy - 58; y <= cy + 58; y++) {
    for (let x = cx - 58; x <= cx + 58; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 58 || dist < 26) {
        if (dist < 26) setPx(x, y, R_PLASMA[0]);
        continue;
      }
      // Smooth 3D torus tube shading
      const tubeT = (dist - 26) / 32; // 0 inside .. 1 outside
      const tubeZ = Math.sin(tubeT * Math.PI);
      const ang = Math.atan2(dy, dx);
      const rib = Math.abs(Math.sin(ang * 6)) < 0.06 ? -0.22 : 0;
      let v = clamp(0.32 + tubeZ * 0.56 - (dx + dy) * 0.004 + rib, 0.08, 0.99);
      if (dist < 29 || dist > 55.5) v -= 0.16;
      setPx(x, y, shade(R_SHELL, v, BAYER[y & 3][x & 3] / 16));
    }
  }
  // 8 outer perimeter cooling vent indicator lamps around torus ring
  for (let k = 0; k < 8; k++) {
    const a = k * (Math.PI / 4);
    coolingLamps.push([Math.round(cx + Math.cos(a) * 43), Math.round(cy + Math.sin(a) * 43)]);
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 136 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Pulsing electric blue-white fusion plasma sphere expanding & contracting in core!
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 24));
    const coreR = 13 + pulse * 6.5;
    for (let y = cy - 26; y <= cy + 26; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 25.5) continue;
        const d = BAYER[y & 3][x & 3] / 16;
        const v = clamp(1.0 - (dist / (coreR + 6)) * 0.92 + pulse * 0.14, 0.05, 0.99);
        data[y * S + x] = shade(R_PLASMA, v, d);
      }
    }

    // Sequentially blinking perimeter cooling indicator lamps around torus ring!
    const active = Math.floor((t / 48) * 8);
    for (let k = 0; k < 8; k++) {
      const [lx, ly] = coolingLamps[k];
      const on = (k === active || k === (active + 4) % 8);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) {
          data[(ly + dy) * S + lx + dx] = on ? (Math.hypot(dx, dy) < 1.8 ? R_COOL[3] : R_COOL[1]) : R_COOL[0];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fusion_reactor_hi;
},
function(){
const bio_dome_hi = (() => {
  // バイオドーム　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_FRAME = makeRamp(["#596680", "#8d9bb8", "#c2cfe3", "#e6eef8", "#ffffff"], 8);
  const R_GLASS = makeRamp(["#1a4d5c", "#2d8a96", "#63c4c7", "#ccfaff", "#ffffff"], 8);
  const R_LEAF = makeRamp(["#122e22", "#1e5938", "#3a874d", "#66ba63", "#a6e084"], 8);
  const R_TRUNK = makeRamp(["#381e1a", "#5c2f2a", "#824632"], 4);
  const R_BASE = makeRamp(["#49526b", "#6a738d", "#929db8", "#c2cfe3", "#dfe6f2"], 8);
  const OUT_D = hex("#162426"), OUT_M = hex("#3d4d5c"), OUT_L = hex("#7d94a8");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82, cy = 122, R = 64;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Translucent hemisphere dome interior (lush green trees & glass backdrop)
  const domeMask = [];
  for (let y = cy - R; y <= cy; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / (R * 1.05);
      const dist = Math.hypot(dx, dy);
      if (dist > 1) continue;
      occ[y * S + x] = 1;
      base[y * S + x] = R_GLASS[1];

      // Lush tree canopies inside bio-dome!
      const inTreeL = Math.hypot(x - 56, y - 102) <= 17 || Math.hypot(x - 45, y - 110) <= 13;
      const inTreeC = Math.hypot(x - 82, y - 92) <= 22 || Math.hypot(x - 94, y - 102) <= 16;
      const inTreeR = Math.hypot(x - 112, y - 107) <= 15;
      const inTrunk = (Math.abs(x - 82) <= 3 && y >= 106 && y <= 122) ||
                      (Math.abs(x - 56) <= 2 && y >= 112 && y <= 122);

      // White geodesic polygonal steel dome frame ribs
      const frame = dist > 0.96 || Math.abs(Math.sin(Math.atan2(dy, dx) * 5)) < 0.055 || Math.abs(dist - 0.62) < 0.025 || Math.abs(dist - 0.34) < 0.02;
      domeMask.push([x, y, frame ? 1 : 0, inTreeL || inTreeC || inTreeR, inTrunk, dist, dx, dy]);
    }
  }

  // Sturdy concrete circular base ring terrace (x=14..150, y=120..142)
  for (let y = 120; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const seam = ((x - 14) % 18 === 0) ? -0.14 : 0;
      if (Math.abs(x - cx) <= 14 && y >= 122) {
        // Airlock arched glass door centered in base
        setPx(x, y, (x === cx - 14 || x === cx + 14 || x === cx || y === 122) ? R_FRAME[1] : R_GLASS[2]);
      } else {
        setPx(x, y, shade(R_BASE, clamp((y <= 122 ? 0.92 : y >= 140 ? 0.24 : 0.62) + seam, 0.14, 0.99), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 120 || x > 146 ? OUT_D : y < 68 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const sweepPos = -30 + (t / 48) * 185;

    for (const [x, y, isFrame, isLeaf, isTrunk, dist, dx, dy] of domeMask) {
      const d = BAYER[y & 3][x & 3] / 16;
      if (isFrame) {
        data[y * S + x] = shade(R_FRAME, clamp(0.88 - dx * 0.18, 0.35, 0.99), d);
        continue;
      }
      let col;
      if (isLeaf) {
        col = shade(R_LEAF, clamp(0.72 - (y - 78) * 0.012 - dx * 0.14, 0.14, 0.96), d);
      } else if (isTrunk) {
        col = R_TRUNK[x < cx ? 2 : 0];
      } else {
        col = shade(R_GLASS, clamp(0.56 - dx * 0.18 + (1 - dist) * 0.2, 0.16, 0.90), d);
      }
      // Subtle diagonal glossy glass reflection band sliding across hemisphere!
      const diag = (x - 18) + (y - 58) * 0.8 - sweepPos;
      if (Math.abs(diag) < 10) {
        const g = (1 - Math.abs(diag) / 10) * 0.65;
        col = mix(col, R_FRAME[4], g > d * 0.9 ? 0.55 : 0.22);
      }
      data[y * S + x] = col;
    }

    // Soft white opaque fine mist billowing gently up inside botanical dome!
    for (let m = 0; m < 4; m++) {
      const prog = ((t + m * 12) % 48) / 48;
      const mx = Math.round(48 + m * 22 + Math.sin(prog * 6 + m) * 6);
      const my = Math.round(118 - prog * 30);
      const rad = 6 + prog * 6;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.floor(my - rad); y <= Math.min(120, Math.ceil(my + rad)); y++) {
        for (let x = Math.floor(mx - rad); x <= Math.ceil(mx + rad); x++) {
          if (Math.hypot((x - cx) / R, (y - cy) / (R * 1.05)) >= 0.95) continue;
          const dist = Math.hypot(x - mx, y - my) / rad;
          if (dist < 1 && (1 - dist) * fade * 0.72 > (BAYER[y & 3][x & 3] / 16)) {
            data[y * S + x] = R_FRAME[4];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bio_dome_hi;
},
function(){
const desert_oasis_house_hi = (() => {
  // 日干しれんがの家　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ADOBE = makeRamp(["#4d2e26", "#784c35", "#a66f4b", "#cc9766", "#e6bc85", "#f7ddb0"], 10);
  const R_WOOD = makeRamp(["#2e1817", "#5c2f2a", "#824632", "#a86240"], 6);
  const R_RED = makeRamp(["#6e1828", "#a82433", "#e04646", "#ff9482"], 6);
  const R_BLUE = makeRamp(["#1b3d80", "#306bc4", "#55a0eb", "#9cd4ff"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#593a2e"), OUT_L = hex("#9c724d");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Rooftop wooden awning support poles (left x=32, right x=96, y=24..54)
  for (const px of [32, 96]) {
    for (let y = 26; y <= 56; y++) { setPx(px, y, R_WOOD[2]); setPx(px + 1, y, R_WOOD[1]); }
  }

  // Main flat-roofed adobe sun-baked clay house block (x=24..116, y=54..142)
  for (let y = 54; y <= 142; y++) {
    for (let x = 24; x <= 116; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.14;
      let v = (y <= 59 ? 0.90 : y >= 139 ? 0.34 : 0.72 - (x - 24) * 0.002) + mott;
      if (y === 60 || y === 61) v -= 0.18;
      // Protruding round wooden ceiling beam ends (vigas) along upper parapet
      if (y >= 64 && y <= 68 && ((x - 28) % 14 < 5) && x > 26 && x < 112) {
        setPx(x, y, R_WOOD[y === 64 ? 3 : 1]);
      } else {
        setPx(x, y, shade(R_ADOBE, clamp(v, 0.12, 0.99), d));
      }
    }
  }

  // Exterior stepped adobe clay staircase climbing up right wall! (x=116..144, y=72..142)
  for (let s = 0; s < 6; s++) {
    const sy0 = 78 + s * 11;
    const x1 = 122 + s * 4.5;
    for (let y = sy0; y <= 142; y++) {
      for (let x = 116; x <= Math.round(x1); x++) {
        const mott = (snoise(x * 0.16, y * 0.16) - 0.5) * 0.10;
        let v = (y <= sy0 + 2 ? 0.88 : 0.56 - (x - 116) * 0.008) + mott;
        setPx(x, y, shade(R_ADOBE, clamp(v, 0.12, 0.98), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Dark arched doorway cavity at bottom center-left (x=46..72, y=104..142)
  for (let y = 104; y <= 142; y++) {
    for (let x = 46; x <= 72; x++) {
      const dx = x - 59;
      if (Math.abs(dx) <= 11 && (y >= 115 || Math.hypot(dx, y - 115) <= 11)) {
        setPx(x, y, hex("#261b24"));
      }
    }
  }

  // Small arched upper alcove (x=76..98, y=74..98)
  for (let y = 74; y <= 98; y++) {
    for (let x = 76; x <= 98; x++) {
      const dx = x - 87;
      if (Math.abs(dx) <= 9 && (y >= 83 || Math.hypot(dx, y - 83) <= 9)) {
        setPx(x, y, hex("#261b24"));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 140 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * (Math.PI * 2 / 48));

    // Gently billowing red rooftop cloth sunshade canopy! (x=30..98, y=26..36)
    for (let x = 30; x <= 98; x++) {
      const f = (x - 30) / 68;
      const sag = Math.sin(f * Math.PI) * (5.5 + sway * 1.6);
      const yTop = Math.round(28 + sag);
      for (let y = yTop; y <= yTop + 6; y++) {
        const stripe = ((x - 30) % 14 < 7);
        data[y * S + x] = shade(R_RED, clamp((stripe ? 0.72 : 0.45) - (y - yTop) * 0.08, 0.14, 0.96), BAYER[y & 3][x & 3] / 16);
      }
    }

    // Swaying bright blue fabric curtain inside arched upper opening!
    for (let y = 78; y <= 98; y++) {
      const f = (y - 78) / 20;
      const shift = Math.round(f * f * sway * 3.0);
      for (let x = 79; x <= 95; x++) {
        const dx = x - 87;
        if (y < 83 && Math.hypot(dx, y - 83) > 9) continue;
        if (x > 87 && y > 85 + (1 - f) * 4) continue; // parted diagonally
        const tx = x + shift;
        data[y * S + tx] = shade(R_BLUE, clamp(0.62 + Math.sin(x * 0.7) * 0.16, 0.16, 0.96), BAYER[y & 3][tx & 3] / 16);
      }
    }
    // Matching blue curtain draping inside lower arched doorway edge
    for (let y = 108; y <= 140; y++) {
      const f = (y - 108) / 32;
      const shift = Math.round(f * f * sway * 3.4);
      for (let x = 48; x <= 57; x++) {
        if (y < 115 && Math.hypot(x - 59, y - 115) > 11) continue;
        const tx = x + shift;
        data[y * S + tx] = shade(R_BLUE, clamp(0.58 + Math.sin(x * 0.6) * 0.16, 0.16, 0.94), BAYER[y & 3][tx & 3] / 16);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_oasis_house_hi;
},
function(){
const nomad_yurt_hi = (() => {
  // 遊牧民のゲル　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.42), 0, r.length - 1)];
  }

  const R_FELT = makeRamp(["#6e7894", "#929db8", "#adb7cc", "#bcc6dc", "#d4dce8", "#dfe6f2", "#f2f6fc", "#f7faff"], 10);
  const R_RED = makeRamp(["#5c1226", "#8d1930", "#c92a38", "#f25750", "#ff9c8a"], 8);
  const R_GOLD = makeRamp(["#9c5e18", "#d98f22", "#ffc844", "#fff099"], 6);
  const R_WOOD = makeRamp(["#2b1e1b", "#5c3324", "#8a472c", "#a35432", "#c97448"], 6);
  const R_SMOKE = makeRamp(["#6c7794", "#8e9ab5", "#b8c3d9", "#e0e7f2", "#f7faff"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#4f465e"), OUT_L = hex("#7d86a1");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  const cx = 82;

  // Skylight ring (toono) base rim at apex
  for (let y = 39; y <= 52; y++) {
    for (let x = cx - 20; x <= cx + 20; x++) {
      const dx = (x - cx) / 19;
      const dy = (y - 46) / 6.2;
      const r2 = dx * dx + dy * dy;
      if (r2 > 1.05) continue;
      const d = BAYER[y & 3][x & 3] / 16;
      if (r2 < 0.56 && y >= 42) {
        // Dark interior opening with wooden ribs
        let c = hex("#2b1e1b");
        if (Math.abs(x - cx) <= 1 || Math.abs(x - cx + 7) <= 1 || Math.abs(x - cx - 7) <= 1) {
          c = y <= 45 ? R_WOOD[3] : R_WOOD[2];
        } else if (Math.abs(y - 46) === 0 && r2 < 0.45) {
          c = R_WOOD[3];
        }
        setPx(x, y, c);
      } else {
        const v = 0.72 - dx * 0.22 - dy * 0.26;
        setPx(x, y, shade(y < 43 ? R_RED : R_WOOD, clamp(v, 0.15, 0.96), d));
      }
    }
  }

  // Wide conical felt roof (y=48..88)
  for (let y = 48; y <= 88; y++) {
    const t = (y - 48) / 40;
    const hw = Math.round(18 + t * 50 - Math.pow(1 - t, 2) * 2);
    const curveY = Math.round(y + Math.sqrt(Math.max(0, 1)) * 0);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / hw;
      const arcSag = (1 - nx * nx) * (2.5 + t * 5.2);
      const yy = Math.round(curveY + arcSag * 0.35);
      const d = BAYER[yy & 3][x & 3] / 16;
      // Radial seam ribs across felt cone
      const angle = nx * 6.5;
      const seam = Math.abs(angle - Math.round(angle)) < 0.055 ? -0.10 : 0;
      const weave = (snoise(x * 0.24, y * 0.28) - 0.5) * 0.08;
      // Cylindrical lighting from upper-left
      let v = 0.84 - Math.pow(nx + 0.16, 2) * 0.52 - nx * 0.14 - t * 0.10 + seam + weave;
      // Crisp light lip on upper roof crest
      if (t < 0.08) v += 0.08;
      // Outer rim bevel shadow
      if (y >= 85) v -= 0.14;
      setPx(x, y, shade(R_FELT, clamp(v, 0.18, 0.99), d));
      if (yy !== y && yy <= 91) {
        setPx(x, yy, shade(R_FELT, clamp(v - 0.04, 0.15, 0.99), d));
      }
    }
  }

  // Slight arched droop along bottom roof eave for true cylindrical perspective
  for (let x = cx - 68; x <= cx + 68; x++) {
    const nx = (x - cx) / 68;
    if (Math.abs(nx) > 1) continue;
    const eaveY = Math.round(86 + (1 - nx * nx) * 5.2);
    for (let dy = 0; dy < 5; dy++) {
      const py = eaveY + dy;
      const d = BAYER[py & 3][x & 3] / 16;
      let c;
      if (dy === 0 || dy === 4) {
        c = shade(R_WOOD, 0.35 - nx * 0.15, d);
      } else if (dy === 2) {
        c = shade(R_RED, 0.72 - nx * 0.24, d);
      } else {
        c = shade(R_FELT, 0.82 - nx * 0.26, d);
      }
      setPx(x, py, c);
    }
  }

  // Cylindrical felt wall body (y=90..141)
  for (let y = 90; y <= 141; y++) {
    const nxLimit = 63;
    for (let x = cx - nxLimit; x <= cx + nxLimit; x++) {
      const nx = (x - cx) / nxLimit;
      const botCurve = Math.round(138 + (1 - nx * nx) * 5.5);
      if (y > botCurve) continue;
      const topCurve = Math.round(89 + (1 - nx * nx) * 4.5);
      if (y < topCurve) continue;
      const d = BAYER[y & 3][x & 3] / 16;

      // Decorative red geometric frieze band near upper wall
      const bandDist = y - topCurve;
      if (bandDist >= 2 && bandDist <= 10) {
        if (bandDist === 2 || bandDist === 10) {
          setPx(x, y, shade(R_RED, 0.58 - nx * 0.22, d));
        } else if (bandDist === 3 || bandDist === 9) {
          setPx(x, y, shade(R_GOLD, 0.76 - nx * 0.22, d));
        } else {
          // Repeating diamond/stepped nomad motif
          const pxMod = ((x + 200) % 12);
          const dy = Math.abs(bandDist - 6);
          const dx = Math.abs(pxMod - 6);
          if (dx + dy <= 2) {
            setPx(x, y, shade(R_GOLD, 0.86 - nx * 0.20, d));
          } else if (dx + dy === 3) {
            setPx(x, y, shade(R_FELT, 0.90 - nx * 0.22, d));
          } else {
            setPx(x, y, shade(R_RED, 0.62 - nx * 0.24, d));
          }
        }
        continue;
      }

      // Lower felt canvas binding rope (horizontal tension band at mid-wall)
      const ropeY = Math.round(115 + (1 - nx * nx) * 4.8);
      if (y === ropeY || y === ropeY + 1) {
        const ropeSeg = ((x + 40) % 5 < 3) ? 0.65 : 0.42;
        setPx(x, y, shade(R_WOOD, ropeSeg - nx * 0.16, d));
        continue;
      }

      // Felt canvas vertical overlap panel & cross lattice bump hints
      const weave = (snoise(x * 0.22, y * 0.22) - 0.5) * 0.08;
      const lat = (Math.sin((x + y) * 0.35) + Math.sin((x - y) * 0.35)) * 0.025;
      let v = 0.78 - Math.pow(nx + 0.18, 2) * 0.54 - nx * 0.15 + weave + lat;
      if (bandDist < 15) v -= (15 - bandDist) * 0.018;
      if (y > botCurve - 4) v -= 0.16;
      setPx(x, y, shade(R_FELT, clamp(v, 0.16, 0.98), d));
    }
  }

  // Painted red double door framed in warm carved wood (x=cx-18..cx+18, y=99..142)
  for (let y = 99; y <= 143; y++) {
    for (let x = cx - 19; x <= cx + 19; x++) {
      const dx = Math.abs(x - cx);
      const d = BAYER[y & 3][x & 3] / 16;
      // Outer wooden frame and lintel
      if (dx >= 15 || y <= 104 || y >= 141) {
        const v = (dx === 18 || y === 104) ? 0.36 : 0.66 - (x - cx) * 0.008;
        setPx(x, y, shade(R_WOOD, clamp(v, 0.15, 0.95), d));
        continue;
      }
      // Subtle top painted gold ornament on lintel edge
      if (y === 105 || y === 106) {
        setPx(x, y, shade(R_GOLD, 0.78 - dx * 0.015, d));
        continue;
      }
      // Center seam between double doors
      if (dx === 0) {
        setPx(x, y, hex("#2b1e1b"));
        continue;
      }
      // Recessed door panel geometry
      const leafX = (x < cx) ? (cx - 8) : (cx + 8);
      const inPanel = Math.abs(x - leafX) <= 4 && ((y >= 110 && y <= 122) || (y >= 127 && y <= 137));
      const border = Math.abs(x - leafX) === 5 && ((y >= 109 && y <= 123) || (y >= 126 && y <= 138))
        || (Math.abs(x - leafX) <= 5 && (y === 109 || y === 123 || y === 126 || y === 138));
      if (border) {
        setPx(x, y, shade(R_GOLD, 0.66 - (x - cx) * 0.008, d));
      } else if (inPanel) {
        const pv = 0.56 + (y <= 114 || y <= 131 ? 0.08 : -0.06) - (x - cx) * 0.008;
        setPx(x, y, shade(R_RED, clamp(pv, 0.18, 0.95), d));
        // Diamond gold medallion inside upper panel
        if (Math.abs(x - leafX) + Math.abs(y - 116) <= 2) {
          setPx(x, y, shade(R_GOLD, 0.85, d));
        }
      } else {
        const rv = 0.70 - (x - cx) * 0.01 + (snoise(x * 0.25, y * 0.16) - 0.5) * 0.06;
        setPx(x, y, shade(R_RED, clamp(rv, 0.2, 0.95), d));
      }
    }
  }
  // Brass round door pull handles
  for (const hx of [cx - 4, cx + 4]) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          setPx(hx + dx, 124 + dy, dx + dy < 0 ? R_GOLD[5] : R_GOLD[2]);
        }
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      const n = occ[i - S] || occ[i + S] || occ[i - 1] || occ[i + 1];
      if (!n) continue;
      if (y < 60) sprite[i] = OUT_L;
      else if (y > 125 || occ[i - 1] || occ[i - S]) sprite[i] = OUT_D;
      else sprite[i] = OUT_M;
    }
  }

  function putDot(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    data[y * S + x] = c;
  }

  // Subtle base contact rim so bottom reads clean
  function drawTassel(ax, ay, sway) {
    const len = 18;
    for (let k = 0; k <= len; k++) {
      const t = k / len;
      const px = Math.round(ax + sway * t * t * 3.8);
      const py = ay + k;
      putDot(px - 1, py, OUT_D);
      putDot(px, py, k > len - 5 ? R_GOLD[3 + (k & 1)] : R_RED[k % 2 ? 3 : 2]);
      putDot(px + 1, py, k > len - 5 ? R_RED[2] : R_RED[1]);
      if (k === len) {
        putDot(px - 2, py + 1, R_RED[1]);
        putDot(px - 1, py + 1, R_RED[3]);
        putDot(px, py + 1, R_GOLD[4]);
        putDot(px + 1, py + 1, R_RED[2]);
        putDot(px + 2, py + 1, OUT_D);
      }
    }
  }

  function drawSmokePuff(px, py, rad, density) {
    const r = Math.ceil(rad);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const dist = Math.hypot(dx, dy) / rad;
        if (dist > 1) continue;
        const x = Math.round(px + dx), y = Math.round(py + dy);
        if (x < 6 || x >= S - 6 || y < 10 || y >= S - 4) continue;
        const edge = 1 - dist;
        const b = BAYER[y & 3][x & 3] / 16;
        if (edge * density > b * 0.74 + 0.14) {
          const lit = clamp(0.54 - dx * 0.06 - dy * 0.08 + edge * 0.32, 0.06, 0.99);
          putDot(x, y, shade(R_SMOKE, lit, b));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    data.set(sprite);

    // Decorative red cords & tassels hanging from left and right roof eave corners swaying gently
    const swayL = Math.sin(ph) * 0.95 + Math.sin(ph * 2 + 0.6) * 0.25;
    const swayR = Math.sin(ph + 0.35) * 0.95 + Math.sin(ph * 2 + 1.0) * 0.25;
    drawTassel(cx - 56, 89, swayL);
    drawTassel(cx + 56, 89, swayR);

    // Thin white hearth smoke drifting gently up from the skylight (staying safely inside y >= 10)
    for (let k = 0; k < 5; k++) {
      const life = ((t / 48) + k / 5) % 1;
      const py = 42 - life * 26;
      const px = cx - 1 + Math.sin(life * 5.2 + k * 0.8 + ph) * (2.5 + life * 4.2) + life * 3;
      const rad = 2.6 + life * 4.8;
      const density = life < 0.18 ? life / 0.18 : 1 - (life - 0.18) / 0.82 * 0.78;
      drawSmokePuff(px, py, rad, density * 0.92);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nomad_yurt_hi;
},
function(){
const stilt_house_hi = (() => {
  // 高床式住居　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_THATCH = makeRamp(["#472c18", "#5e3c25", "#8a5d32", "#b88644", "#deb45e", "#f5da8c"], 10);
  const R_WOOD = makeRamp(["#24171a", "#3b1f23", "#4d2424", "#5c2f2a", "#753828", "#a35432", "#cc7a44", "#e6b46e"], 10);
  const R_WALL = makeRamp(["#38211f", "#5e342b", "#8a523c", "#c4864b", "#e6b46e"], 8);
  const R_WATER = makeRamp(["#16385e", "#1e5b8f", "#2d8ac4", "#2d8f9c", "#58c4cc", "#63c0eb", "#c4f0ff"], 10);
  const R_CLOTH = makeRamp(["#4d1814", "#7d2c20", "#a35432", "#f28c28", "#ffca4d"], 6);
  const R_GLOW = makeRamp(["#8c3e18", "#f28c28", "#ffca4d", "#fff7ba"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#4d2a22"), OUT_W = hex("#122640");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  const cx = 82;

  // Narrow elliptical shallow water pool surrounding stilt bases (y=121..147)
  const poolCY = 134, poolRX = 64, poolRY = 13;
  for (let y = poolCY - poolRY; y <= poolCY + poolRY; y++) {
    for (let x = cx - poolRX; x <= cx + poolRX; x++) {
      const dx = (x - cx) / poolRX;
      const dy = (y - poolCY) / poolRY;
      const r2 = dx * dx + dy * dy;
      if (r2 > 1.0) continue;
      const d = BAYER[y & 3][x & 3] / 16;
      const rip = Math.sin(r2 * 10 - dy * 3) * 0.08 + (snoise(x * 0.16, y * 0.32) - 0.5) * 0.09;
      let v = 0.68 - Math.pow(r2, 0.8) * 0.44 - dy * 0.16 + rip;
      if (r2 > 0.82) v -= 0.16;
      setPx(x, y, shade(R_WATER, clamp(v, 0.08, 0.94), d));
    }
  }

  // Four sturdy timber stilts resting deep in the water pool (y=86..136)
  const stiltXs = [36, 56, 108, 128];
  for (let si = 0; si < stiltXs.length; si++) {
    const sx = stiltXs[si];
    const footY = (si === 1 || si === 2) ? 139 : 135;
    for (let y = 86; y <= footY; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = BAYER[y & 3][(sx + dx) & 3] / 16;
        const bark = (snoise((sx + dx) * 0.4, y * 0.12) - 0.5) * 0.14;
        let v = 0.54 - (dx / 3) * 0.24 - (y < 94 ? (94 - y) * 0.025 : 0) + bark;
        if (y >= footY - 4) v -= 0.22; // wet darkened bases
        setPx(sx + dx, y, shade(R_WOOD, clamp(v, 0.1, 0.92), d));
      }
    }
    // Cross-bracing diagonal struts between outer & inner stilts
    const peer = si === 0 ? 1 : si === 3 ? 2 : -1;
    if (peer >= 0) {
      const x1 = sx, x2 = stiltXs[peer];
      for (let k = 0; k <= 24; k++) {
        const t = k / 24;
        const bx = Math.round(x1 + (x2 - x1) * t);
        const by = Math.round(92 + t * 22);
        for (let w = -1; w <= 1; w++) {
          setPx(bx, by + w, w < 0 ? R_WOOD[4] : R_WOOD[1]);
        }
      }
    }
  }

  // Timber deck cross-beams & center ladder descending into the pool (y=86..137)
  for (let y = 89; y <= 137; y++) {
    const xL = cx - 9, xR = cx + 9;
    const d = BAYER[y & 3][xL & 3] / 16;
    for (const rx of [xL, xR]) {
      for (let dx = -2; dx <= 1; dx++) {
        const v = dx <= -1 ? 0.62 : 0.34;
        setPx(rx + dx, y, shade(R_WOOD, v - (y > 130 ? 0.18 : 0), d));
      }
    }
    // Horizontal rungs
    if ((y - 93) % 8 >= 0 && (y - 93) % 8 <= 2 && y >= 93 && y <= 132) {
      for (let x = xL + 1; x <= xR - 1; x++) {
        const ry = (y - 93) % 8;
        setPx(x, y, ry === 0 ? R_WOOD[6] : ry === 1 ? R_WOOD[4] : R_WOOD[1]);
      }
    }
  }

  // Raised wooden veranda platform & front railing (y=77..89, x=24..140)
  for (let y = 83; y <= 88; y++) {
    for (let x = 24; x <= 140; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const plank = ((x - 24) % 10 === 0) ? -0.18 : 0;
      let v = (y === 83 ? 0.78 : y <= 85 ? 0.62 : 0.34) - (x - cx) * 0.001 + plank;
      setPx(x, y, shade(R_WOOD, clamp(v, 0.12, 0.94), d));
    }
  }
  // Balustrade posts & top rail with gap for ladder
  for (let x = 25; x <= 139; x++) {
    if (x > cx - 10 && x < cx + 10) continue;
    setPx(x, 75, R_WOOD[6]);
    setPx(x, 76, R_WOOD[4]);
    setPx(x, 77, R_WOOD[2]);
    if ((x - 25) % 9 <= 1 || x === 25 || x === 138 || x === cx - 10 || x === cx + 10) {
      for (let y = 74; y <= 83; y++) {
        setPx(x, y, x % 2 === 0 ? R_WOOD[5] : R_WOOD[2]);
      }
    }
  }

  // Wooden plank house walls (x=38..126, y=54..82)
  for (let y = 54; y <= 82; y++) {
    for (let x = 38; x <= 126; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const seam = ((y - 54) % 6 === 0) ? -0.18 : 0;
      const grain = (snoise(x * 0.14, y * 0.5) - 0.5) * 0.10;
      let v = 0.66 - Math.abs(x - cx) * 0.002 - (y < 60 ? (60 - y) * 0.045 : 0) + seam + grain;
      // Corner timber posts
      if (x <= 41 || x >= 123) {
        setPx(x, y, shade(R_WOOD, 0.52 - (x > cx ? 0.12 : 0), d));
        continue;
      }
      setPx(x, y, shade(R_WALL, clamp(v, 0.12, 0.94), d));
    }
  }

  // Warm glowing doorway centered above ladder (x=cx-9..cx+9, y=60..82)
  for (let y = 60; y <= 82; y++) {
    for (let x = cx - 10; x <= cx + 10; x++) {
      if (x <= cx - 9 || x >= cx + 9 || y <= 61) {
        setPx(x, y, R_WOOD[2]);
      } else {
        const d = BAYER[y & 3][x & 3] / 16;
        const glow = 0.35 + (1 - Math.hypot((x - cx) / 10, (y - 72) / 14)) * 0.55;
        setPx(x, y, shade(R_GLOW, clamp(glow, 0.12, 0.95), d));
      }
    }
  }

  // Steep layered thatched roof (apex y=16, wide eaves y=57, x=18..146)
  for (let y = 16; y <= 57; y++) {
    const t = (y - 16) / 41;
    const hw = Math.round(5 + Math.pow(t, 0.94) * 59);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const d = BAYER[y & 3][x & 3] / 16;
      // Layered horizontal thatch tiers
      const tier = Math.floor((y - 18) / 8);
      const tierFrac = ((y - 18) % 8) / 8;
      const straw = (snoise(x * 0.55, y * 0.18 + tier * 3.1) - 0.5) * 0.24;
      const bundleGap = Math.sin(x * 0.9 + tier * 1.7) > 0.72 ? -0.14 : 0;
      let v = 0.72 - nx * 0.18 - Math.abs(nx) * 0.08 + straw + bundleGap;
      if (tierFrac > 0.78) v -= 0.18;
      if (tierFrac < 0.18 && tier > 0) v += 0.08;
      if (y === 56 || y === 57) v -= 0.22;
      // Slight wavy bristle bottom edge
      if (y === 57 && ((x * 7 + tier) & 3) === 0) continue;
      setPx(x, y, shade(R_THATCH, clamp(v, 0.10, 0.98), d));
    }
  }

  // Thatch roof wooden ridge cap & crossed finial beams
  for (let x = cx - 8; x <= cx + 8; x++) {
    setPx(x, 16, R_WOOD[5]);
    setPx(x, 17, R_WOOD[3]);
    setPx(x, 18, R_WOOD[1]);
  }
  for (let k = -4; k <= 4; k++) {
    setPx(cx + k, 15 - Math.abs(k), R_WOOD[5]);
    setPx(cx + k, 16 - Math.abs(k), R_WOOD[3]);
  }

  // Side veranda eave posts supporting thatch overhang
  for (const px of [27, 137]) {
    for (let y = 57; y <= 83; y++) {
      setPx(px, y, R_WOOD[4]);
      setPx(px + 1, y, R_WOOD[2]);
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      const n = occ[i - S] || occ[i + S] || occ[i - 1] || occ[i + 1];
      if (!n) continue;
      if (y >= 121) sprite[i] = OUT_W;
      else if (y > 90 || occ[i - 1] || occ[i - S]) sprite[i] = OUT_D;
      else sprite[i] = OUT_M;
    }
  }

  function putDot(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    data[y * S + x] = c;
  }

  function drawBanner(bx, by, wave) {
    const w = 11, h = 15;
    for (let dy = 0; dy < h; dy++) {
      const t = dy / h;
      const sx = Math.round(Math.sin(t * 2.8 + wave) * (1.2 + t * 1.9));
      for (let dx = 0; dx < w; dx++) {
        const px = bx + dx + sx;
        const py = by + dy;
        const edge = dx === 0 || dx === w - 1 || dy === h - 1;
        const stripe = dy >= 10 && dy <= 11;
        const c = edge ? OUT_D : stripe ? R_CLOTH[4] : R_CLOTH[dx < 4 ? 3 : dx < 8 ? 2 : 1];
        putDot(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    data.set(sprite);

    // Subtle warm lantern shimmer inside the central doorway
    const flicker = 0.88 + 0.12 * Math.sin(ph * 3) + 0.05 * Math.cos(ph * 5);
    for (let y = 62; y <= 81; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const b = BAYER[y & 3][x & 3] / 16;
        const g = clamp((0.36 + (1 - Math.hypot((x - cx) / 9, (y - 72) / 13)) * 0.56) * flicker, 0.12, 0.99);
        putDot(x, y, shade(R_GLOW, g, b));
      }
    }

    // Swaying decorative cloths hanging beneath left and right roof eaves
    drawBanner(30, 58, ph);
    drawBanner(123, 58, ph + 1.1);

    // Animated water ripples expanding smoothly around stilt bases
    for (const rx of [36, 56, 82, 108, 128]) {
      const cyR = (rx === 56 || rx === 108) ? 139 : rx === 82 ? 137 : 135;
      for (let ring = 0; ring < 2; ring++) {
        const life = ((t / 48) + ring * 0.5 + (rx * 0.013)) % 1;
        const radX = 5 + life * 11;
        const radY = 1.6 + life * 2.8;
        const bright = life < 0.55 ? 6 : 5;
        for (let a = 0; a < 24; a++) {
          const ang = (a / 24) * Math.PI * 2;
          const px = Math.round(rx + Math.cos(ang) * radX);
          const py = Math.round(cyR + Math.sin(ang) * radY);
          if (px >= cx - poolRX + 3 && px <= cx + poolRX - 3 && py >= poolCY - poolRY + 2 && py <= poolCY + poolRY - 2) {
            if (((px + py + t) & 3) !== 0 || life < 0.45) {
              const ndx = (px - cx) / poolRX, ndy = (py - poolCY) / poolRY;
              if (ndx * ndx + ndy * ndy < 0.90) {
                putDot(px, py, R_WATER[Math.min(9, bright + 3)]);
              }
            }
          }
        }
      }
    }

    // Gentle glinting water highlights across pool surface
    for (let k = 0; k < 6; k++) {
      const gx = Math.round(cx - 48 + k * 19 + Math.sin(ph + k * 1.4) * 5);
      const gy = Math.round(129 + ((k * 7) % 10));
      if (Math.sin(ph * 2 + k * 2.1) > 0.25) {
        putDot(gx, gy, R_WATER[9]);
        putDot(gx + 1, gy, R_WATER[8]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stilt_house_hi;
},
function(){
const alpine_chalet_hi = (() => {
  // アルプスの山小屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROOF = makeRamp(["#2e1c1a", "#4d2424", "#5c2f2a", "#753828", "#a86240", "#cf895a"], 10);
  const R_LOG = makeRamp(["#3b1f23", "#5c2f2a", "#824632", "#a86240", "#cc7a44", "#eba869"], 10);
  const R_STONE = makeRamp(["#433e54", "#5c5872", "#6a7896", "#7b7892", "#9ea0b6", "#c5cad9"], 10);
  const R_CHIM = makeRamp(["#3d3540", "#4a3f4a", "#796c70", "#928284", "#b9a8a4", "#ddd0c6"], 8);
  const R_FLOWER = makeRamp(["#8d1930", "#c92a38", "#f25750", "#ff7a6b", "#ffb0a0"], 6);
  const R_LEAF = makeRamp(["#1b4728", "#2d6e3e", "#3a874d", "#6cc26e"], 4);
  const R_SMOKE = makeRamp(["#6e7894", "#8f9ab5", "#b8c2d6", "#e1e7f2", "#f7faff"], 6);
  const R_GLOW = makeRamp(["#9e481e", "#f28c28", "#ffca4d", "#fff7ba"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#47353d");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  const cx = 82;

  // Tall stone chimney behind left roof slope (x=34..54, y=28..76)
  for (let y = 28; y <= 76; y++) {
    for (let x = 35; x <= 53; x++) {
      const cap = y <= 33;
      if (cap && (x === 35 || x === 53)) { setPx(x, y, R_CHIM[y === 28 ? 6 : 3]); continue; }
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor(y / 6);
      const off = (row & 1) * 5;
      const joint = (y % 6 === 0) || ((x + off) % 10 === 0);
      let v = (joint ? 0.24 : 0.62 + (snoise(x * 0.22, row * 1.9) - 0.5) * 0.22) - (x - 35) * 0.015;
      if (cap) v = y <= 30 ? 0.84 - (x - 35) * 0.018 : 0.44;
      setPx(x, y, shade(R_CHIM, clamp(v, 0.12, 0.96), d));
    }
  }
  // Wider cap lip overhang
  for (let x = 33; x <= 55; x++) {
    setPx(x, 28, R_CHIM[6]);
    setPx(x, 29, R_CHIM[5]);
    setPx(x, 30, R_CHIM[3]);
    setPx(x, 31, R_CHIM[1]);
  }

  // Timber cabin upper & middle stories (x=32..132, y=72..120)
  for (let y = 72; y <= 120; y++) {
    for (let x = 32; x <= 132; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const logRow = (y - 72) % 7;
      const grain = (snoise(x * 0.14, y * 0.42) - 0.5) * 0.10;
      let v = 0.68 - (x - cx) * 0.002 + (logRow === 0 ? -0.26 : logRow === 1 ? 0.10 : logRow === 6 ? -0.18 : 0) + grain;
      if (y < 82) v -= (82 - y) * 0.028; // deep roof eave shadow
      // Log ends sticking out at left and right cabin corners
      if (x <= 35 || x >= 129) v -= 0.12;
      setPx(x, y, shade(R_LOG, clamp(v, 0.12, 0.94), d));
    }
  }

  // Protruding log corner notches
  for (let ry = 76; ry <= 116; ry += 7) {
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 29 : 133;
      for (let dy = 0; dy < 5; dy++) {
        setPx(bx, ry + dy, dy < 2 ? R_LOG[6] : R_LOG[2]);
        setPx(bx + 1, ry + dy, dy < 2 ? R_LOG[5] : R_LOG[1]);
      }
    }
  }

  // Heavy cobblestone foundation base (x=30..134, y=120..146)
  for (let y = 120; y <= 146; y++) {
    for (let x = 30; x <= 134; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 120) / 7);
      const off = (row & 1) * 7;
      const bx = (x + off) % 14;
      const by = (y - 120) % 7;
      const mortar = bx === 0 || by === 0;
      const stNoise = (snoise(Math.floor((x + off) / 14) * 3.1, row * 2.7) - 0.5) * 0.24;
      let v = mortar ? 0.16 : 0.56 - (x - cx) * 0.002 + stNoise + (by === 1 ? 0.12 : by === 6 ? -0.14 : 0);
      if (y === 120) v = 0.72;
      if (y >= 143) v -= 0.18;
      setPx(x, y, shade(R_STONE, clamp(v, 0.08, 0.95), d));
    }
  }

  // Steep pitched alpine wooden shingle roof (apex y=22, wide overhanging eaves y=77, x=18..146)
  for (let y = 22; y <= 77; y++) {
    const t = (y - 22) / 55;
    const hw = Math.round(4 + Math.pow(t, 0.96) * 61);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const edgeDist = hw - Math.abs(x - cx);
      // Heavy overhanging gable timber bargeboard
      if (edgeDist <= 4) {
        const v = (x < cx ? 0.80 : 0.48) - edgeDist * 0.05;
        setPx(x, y, shade(R_LOG, clamp(v, 0.15, 0.96), d));
        continue;
      }
      // Interior gable triangular log wall peeking slightly under the steep front peak
      if (y >= 46 && Math.abs(x - cx) < (y - 46) * 1.15 && y <= 76) {
        const logRow = (y - 46) % 7;
        const gv = 0.56 - (x - cx) * 0.003 + (logRow === 0 ? -0.22 : logRow === 1 ? 0.08 : 0) - (y < 54 ? 0.18 : 0);
        setPx(x, y, shade(R_LOG, clamp(gv, 0.12, 0.92), d));
        continue;
      }
      const shRow = Math.floor(y / 6);
      const shOff = (shRow & 1) * 4;
      const shEdge = (y % 6 === 0) || ((x + shOff) % 8 === 0);
      const shJitter = (snoise(Math.floor((x + shOff) / 8) * 1.7, shRow * 2.3) - 0.5) * 0.18;
      let v = (shEdge ? 0.22 : 0.62 - (x - cx) * 0.003 + shJitter);
      if (y % 6 === 1) v += 0.12;
      setPx(x, y, shade(R_ROOF, clamp(v, 0.08, 0.95), d));
    }
  }
  // Tiny ridge cap on roof apex
  for (let dy = 0; dy < 4; dy++) {
    setPx(cx - 2 + dy, 21 + Math.abs(dy - 1), R_LOG[7]);
    setPx(cx - 1 + dy, 22, R_LOG[4]);
  }

  // Front wooden arched-top alpine door in stone base (x=cx-9..cx+9, y=122..146)
  for (let y = 122; y <= 146; y++) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      if (x <= cx - 8 || x >= cx + 8 || y <= 123) {
        setPx(x, y, R_LOG[1]);
      } else {
        const plank = (x % 4 === 0) ? 1 : 3;
        setPx(x, y, R_LOG[plank + (y < 126 ? 1 : 0)]);
      }
    }
  }
  // Brass doorknob & timber door brace
  setPx(cx + 4, 135, hex("#ffca4d"));
  setPx(cx + 5, 135, hex("#cf895a"));

  // Upper wooden balcony deck + balustrade + flower boxes (y=86..101, x=42..122)
  for (let y = 96; y <= 101; y++) {
    for (let x = 42; x <= 122; x++) {
      setPx(x, y, y === 96 ? R_LOG[7] : y <= 98 ? R_LOG[4] : R_LOG[1]);
    }
  }
  for (let x = 43; x <= 121; x++) {
    setPx(x, 86, R_LOG[7]);
    setPx(x, 87, R_LOG[4]);
    setPx(x, 88, R_LOG[2]);
    if ((x - 43) % 6 <= 1 || x === 121) {
      for (let y = 88; y <= 96; y++) {
        setPx(x, y, x % 2 === 0 ? R_LOG[6] : R_LOG[2]);
      }
    }
  }
  // Flower boxes mounted along balcony railing (left & right)
  for (const fx0 of [46, 94]) {
    for (let y = 89; y <= 95; y++) {
      for (let x = fx0; x <= fx0 + 22; x++) {
        setPx(x, y, y === 89 ? R_LOG[5] : y === 95 ? R_LOG[1] : R_LOG[3]);
      }
    }
    // Lush green leaves & bright red alpine geranium blossoms spilling over front rim
    for (let x = fx0 + 1; x <= fx0 + 21; x++) {
      const h = Math.round(3 + snoise(x * 0.42, fx0) * 3.5);
      for (let dy = -1; dy <= h; dy++) {
        setPx(x, 89 - dy, R_LEAF[(x + dy + 4) & 3]);
      }
      if ((x - fx0) % 4 === 1) {
        const fy = 86 - (x % 2);
        for (let dy = -2; dy <= 1; dy++) {
          for (let dx = -1; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 2) {
              setPx(x + dx, fy + dy, R_FLOWER[dy < 0 ? 5 : dx > 0 ? 2 : 3]);
            }
          }
        }
      }
    }
  }

  // Ground-floor lattice pane frame boxes (x=42..60, x=104..122, y=104..116)
  // and attic gable pane frame (x=cx-7..cx+7, y=58..72)
  const panes = [
    [cx - 7, 58, cx + 7, 72],
    [42, 104, 60, 117],
    [104, 104, 122, 117]
  ];
  for (const [x0, y0, x1, y1] of panes) {
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (x < x0 || x > x1 || y < y0 || y > y1) {
          setPx(x, y, y < y0 || x < x0 ? R_LOG[6] : R_LOG[1]);
        }
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      const n = occ[i - S] || occ[i + S] || occ[i - 1] || occ[i + 1];
      if (!n) continue;
      if (y > 125 || occ[i - 1] || occ[i - S]) sprite[i] = OUT_D;
      else sprite[i] = OUT_M;
    }
  }

  function putDot(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    data[y * S + x] = c;
  }

  function drawSmoke(px, py, rad, density) {
    const r = Math.ceil(rad);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const dist = Math.hypot(dx, dy) / rad;
        if (dist > 1) continue;
        const x = Math.round(px + dx), y = Math.round(py + dy);
        if (x < 8 || x >= S - 8 || y < 10 || y >= S - 4) continue;
        const b = BAYER[y & 3][x & 3] / 16;
        if ((1 - dist) * density > b * 0.72 + 0.14) {
          const lit = clamp(0.54 - dx * 0.05 - dy * 0.07 + (1 - dist) * 0.34, 0.06, 0.99);
          putDot(x, y, shade(R_SMOKE, lit, b));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    data.set(sprite);

    // Warm orange fireplace glow flickering inside lattice glass panes
    for (let pi = 0; pi < panes.length; pi++) {
      const [x0, y0, x1, y1] = panes[pi];
      const mx = Math.floor((x0 + x1) / 2), my = Math.floor((y0 + y1) / 2);
      const flick = 0.84 + 0.16 * Math.sin(ph * 3 + pi * 1.4) + 0.06 * Math.cos(ph * 5 + pi);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          // Wooden lattice muntin bars
          if (Math.abs(x - mx) <= 0 || Math.abs(y - my) <= 0) {
            putDot(x, y, R_LOG[1]);
          } else {
            const d = BAYER[y & 3][x & 3] / 16;
            const g = clamp((0.46 + (1 - Math.hypot((x - mx) / 10, (y - my) / 9)) * 0.45) * flick, 0.12, 0.98);
            putDot(x, y, shade(R_GLOW, g, d));
          }
        }
      }
    }

    // Puffing white chimney smoke drifting up-right (clamped strictly inside y >= 10)
    for (let k = 0; k < 5; k++) {
      const life = ((t / 48) + k / 5) % 1;
      const py = 26 - life * 16;
      const px = 44 + life * 18 + Math.sin(life * 5.0 + ph + k) * 2.5;
      const rad = 3.2 + life * 5.5;
      const density = life < 0.2 ? 0.65 + life * 1.6 : 1 - (life - 0.2) * 0.72;
      drawSmoke(px, py, rad, density * 0.94);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alpine_chalet_hi;
},
function(){
const lighthouse_outpost_hi = (() => {
  // 浮遊灯台基地　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.42), 0, r.length - 1)];
  }

  const R_WHITE = makeRamp(["#6d7a99", "#929db8", "#bcc6dc", "#edf4ff", "#f7faff", "#ffffff"], 10);
  const R_DARK = makeRamp(["#1b2136", "#302c40", "#3a4159", "#586480", "#797791"], 8);
  const R_RED = makeRamp(["#691728", "#a82433", "#c92a38", "#ff6b6b", "#ff9c8a"], 6);
  const R_ROCK = makeRamp(["#292438", "#302c40", "#444056", "#48435e", "#5c5870", "#797791", "#8d87a6"], 10);
  const R_METAL = makeRamp(["#2a3047", "#3a4159", "#586480", "#91a1bd", "#bcc6dc", "#edf4ff"], 8);
  const R_BEAM = makeRamp(["#f09c1a", "#ffb82e", "#ffd147", "#fff099", "#fff9cc", "#ffffff"], 8);
  const R_THRUST = makeRamp(["#2a78c4", "#5aaeff", "#78ccff", "#c4f4ff", "#dcffff"], 8);
  const OUT_D = hex("#14192b"), OUT_M = hex("#313a54");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  const cx = 82;

  // Inverted rocky floating island cone (y=94..136)
  for (let y = 94; y <= 136; y++) {
    const t = (y - 94) / 42;
    const jitter = (snoise(y * 0.25, 1.7) - 0.5) * 4.5 * (1 - t * 0.6);
    const hw = Math.round(Math.max(4, (1 - Math.pow(t, 0.88)) * 38 + jitter));
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const d = BAYER[y & 3][x & 3] / 16;
      // Sharp craggy vertical stone facets
      const facet = Math.sin(nx * 5.2 + snoise(x * 0.14, y * 0.08) * 1.4) * 0.16;
      const crag = (snoise(x * 0.18, y * 0.18) - 0.5) * 0.18;
      let v = 0.58 - nx * 0.20 - t * 0.28 + facet + crag;
      if (y <= 99) v += 0.14;
      setPx(x, y, shade(R_ROCK, clamp(v, 0.06, 0.94), d));
    }
  }

  // Silver metallic stabilizer ring hugging the floating rock island (back arch drawn first, front drawn over)
  const ringCY = 104, ringRX = 49, ringRY = 9;
  for (let y = ringCY - ringRY; y <= ringCY + ringRY; y++) {
    for (let x = cx - ringRX; x <= cx + ringRX; x++) {
      const dx = (x - cx) / ringRX;
      const dy = (y - ringCY) / ringRY;
      const r2 = dx * dx + dy * dy;
      if (r2 > 1.0 || r2 < 0.58) continue;
      // Front half wraps in front of rock; back half only visible outside rock width
      const inFront = dy >= -0.05;
      if (!inFront && Math.abs(x - cx) < 35) continue;
      const d = BAYER[y & 3][x & 3] / 16;
      const rim = Math.abs(r2 - 0.82) < 0.09 ? 0.18 : 0;
      let v = 0.62 - dx * 0.22 - (dy > 0 ? 0.06 : -0.14) + rim;
      // Panel seams & tiny rivets
      if (((x + 20) % 12 === 0) && inFront) v -= 0.20;
      setPx(x, y, shade(R_METAL, clamp(v, 0.10, 0.98), d));
    }
  }

  // Small blue emitter studs on front of stabilizer ring
  for (const sx of [-32, -16, 0, 16, 32]) {
    const sy = Math.round(ringCY + Math.sqrt(Math.max(0, 1 - (sx / ringRX) ** 2)) * ringRY * 0.86);
    setPx(cx + sx, sy, R_THRUST[5]);
    setPx(cx + sx + 1, sy, R_THRUST[6]);
  }

  // Lower flat stone deck platform at top of rock (y=88..95, x=48..116)
  for (let y = 88; y <= 95; y++) {
    for (let x = 48; x <= 116; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const nx = (x - cx) / 34;
      setPx(x, y, shade(R_METAL, clamp((y <= 90 ? 0.80 : 0.44) - nx * 0.18, 0.12, 0.96), d));
    }
  }

  // Tapered cylindrical striped lighthouse tower (black-navy & crisp white bands, y=38..89)
  for (let y = 38; y <= 89; y++) {
    const t = (y - 38) / 51;
    const hw = Math.round(13 + t * 9);
    const band = Math.floor((y - 38) / 13) & 1; // 0: white, 1: dark navy
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / hw;
      const d = BAYER[y & 3][x & 3] / 16;
      const cyl = 0.82 - Math.pow(nx + 0.22, 2) * 0.56 - nx * 0.14;
      if (band === 0) {
        setPx(x, y, shade(R_WHITE, clamp(cyl, 0.12, 0.99), d));
      } else {
        setPx(x, y, shade(R_DARK, clamp(cyl, 0.10, 0.95), d));
      }
    }
  }
  // Small glowing porthole pane + tiny steel entry door
  for (let y = 55; y <= 61; y++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      if (Math.hypot(x - cx, y - 58) <= 3.1) {
        setPx(x, y, Math.hypot(x - cx, y - 58) <= 2.1 ? R_BEAM[4] : R_METAL[2]);
      }
    }
  }
  for (let y = 78; y <= 88; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      setPx(x, y, (Math.abs(x - cx) === 4 || y === 78) ? R_METAL[3] : R_DARK[1]);
    }
  }

  // Balcony gallery collar & railing around lantern room (y=36..41)
  for (let x = cx - 18; x <= cx + 18; x++) {
    setPx(x, 38, R_METAL[5]);
    setPx(x, 39, R_METAL[3]);
    setPx(x, 40, R_METAL[1]);
    if (x % 4 === 0) {
      for (let y = 34; y <= 38; y++) setPx(x, y, R_METAL[4]);
    }
    setPx(x, 34, R_METAL[5]);
  }

  // Glass lantern room housing (x=cx-11..cx+11, y=24..37)
  for (let y = 24; y <= 37; y++) {
    for (let x = cx - 11; x <= cx + 11; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      if (Math.abs(x - cx) === 11 || Math.abs(x - cx) === 5) {
        setPx(x, y, R_DARK[2]);
      } else {
        const g = 0.72 - Math.hypot((x - cx) / 11, (y - 30) / 8) * 0.35;
        setPx(x, y, shade(R_BEAM, clamp(g, 0.25, 0.99), d));
      }
    }
  }

  // Red dome cap & lightning finial spire (y=13..24)
  for (let y = 16; y <= 24; y++) {
    const t = (y - 16) / 8;
    const hw = Math.round(2 + Math.sqrt(t) * 12);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const d = BAYER[y & 3][x & 3] / 16;
      setPx(x, y, shade(R_RED, clamp(0.76 - nx * 0.30 - Math.abs(nx) * 0.14, 0.14, 0.98), d));
    }
  }
  // White finial ball + lightning rod tip
  for (let y = 11; y <= 16; y++) setPx(cx, y, R_METAL[6]);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) setPx(cx + dx, 14 + dy, R_RED[4]);
    }
  }

  // Selective outline baked into sprite buffer
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      const n = occ[i - S] || occ[i + S] || occ[i - 1] || occ[i + 1];
      if (!n) continue;
      sprite[i] = (y > 95 || occ[i - 1] || occ[i - S]) ? OUT_D : OUT_M;
    }
  }

  // Also capture bounding row span for fast blitting with vertical hover shift
  let sy0 = S, sy1 = 0;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (sprite[y * S + x]) {
        if (y < sy0) sy0 = y;
        if (y > sy1) sy1 = y;
      }
    }
  }

  function putDot(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    data.fill(0);

    // Whole floating assembly hovers smoothly up and down (±3px)
    const bob = Math.round(Math.sin(ph) * 3);

    // Pulsing icy-blue thruster cone beneath bottom rock tip (drawn behind/beneath rock)
    const thrustLen = 10 + Math.round(Math.sin(ph * 4) * 3.5 + 3.5);
    const thrustBaseY = 134 + bob;
    for (let k = 0; k < thrustLen; k++) {
      const kt = k / Math.max(1, thrustLen);
      const hw = Math.round((1 - kt) * 9 + 1);
      const py = thrustBaseY + k;
      if (py >= S - 5) continue;
      for (let dx = -hw; dx <= hw; dx++) {
        const px = cx + dx;
        const b = BAYER[py & 3][px & 3] / 16;
        const edge = 1 - Math.abs(dx) / Math.max(1, hw);
        const core = (1 - kt * 0.72) * (0.45 + edge * 0.55);
        if (core > b * 0.58 + 0.14) {
          putDot(px, py, shade(R_THRUST, clamp(core, 0.1, 0.99), b));
        }
      }
    }

    // Blit pre-rendered floating lighthouse assembly with vertical hover offset
    for (let y = sy0; y <= sy1; y++) {
      const dy = y + bob;
      if (dy < 4 || dy >= S - 4) continue;
      const srcRow = y * S;
      const dstRow = dy * S;
      for (let x = 24; x <= 140; x++) {
        const c = sprite[srcRow + x];
        if (c) data[dstRow + x] = c;
      }
    }

    // Rotating yellow beacon light beam sweeping left/right from lantern room
    // sin(ph) sweeps beam direction smoothly across -1 (left) .. 0 (front/hidden) .. +1 (right)
    const dir = Math.cos(ph);
    const beamLen = Math.abs(dir) * 52;
    const lanternY = 30 + bob;
    const side = dir >= 0 ? 1 : -1;

    if (beamLen > 4) {
      const maxX = Math.round(beamLen);
      for (let step = 8; step <= maxX; step++) {
        const st = (step - 8) / Math.max(1, 52 - 8);
        const spread = 3 + st * 12;
        const px = cx + side * step;
        if (px < 6 || px >= S - 6) continue;
        const fade = (1 - st * 0.78) * Math.min(1, Math.abs(dir) * 1.4);
        for (let oy = -Math.ceil(spread); oy <= Math.ceil(spread); oy++) {
          const py = lanternY + oy;
          if (py < 6 || py >= S - 6) continue;
          const b = BAYER[py & 3][px & 3] / 16;
          const fall = 1 - Math.abs(oy) / Math.max(1, spread);
          const energy = fade * fall;
          if (energy > b * 0.72 + 0.16) {
            putDot(px, py, shade(R_BEAM, clamp(0.45 + energy * 0.55, 0.25, 0.99), b));
          }
        }
      }
    }

    // Bright beacon core pulse inside lantern glass
    const coreR = 3 + Math.round(Math.abs(Math.sin(ph)) * 1.6);
    for (let dy = -coreR; dy <= coreR; dy++) {
      for (let dx = -coreR; dx <= coreR; dx++) {
        if (dx * dx + dy * dy <= coreR * coreR) {
          putDot(cx + Math.round(dir * 4) + dx, lanternY + dy, R_BEAM[7]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lighthouse_outpost_hi;
}
]);
