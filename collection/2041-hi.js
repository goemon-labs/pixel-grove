window.pixelBatch("2041-hi",[
function(){
const shredder_hi = (() => {
  // シュレッダー　12fps・72コマ
  const S = 160;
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
  const R_NAVY = makeRamp(["#171625", "#24243b", "#3a3e5e", "#5b6484", "#8a99b8"], 10);
  const R_SILVER = makeRamp(["#494f68", "#7d8ba3", "#b8c7dc", "#e6f0fc", "#fffdf6"], 10);
  const R_BIN = makeRamp(["#121d2e", "#1e304c", "#325178", "#5982ab"], 8);
  const OUT_D = hex("#161524"), OUT_M = hex("#30314c"), OUT_L = hex("#65728e");
  const SLOT = hex("#10101b"), LED_OFF = hex("#144c34"), LED_ON = hex("#a6ff58"), PAPER = hex("#fffdf6"), PAPER_S = hex("#cbd8eb");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Tall dark-navy shredder cabinet body (x=34..126, y=58..144)
  fillRR(36, 58, 124, 144, 8, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const edge = x < 44 ? 0.16 : x > 114 ? -0.18 : 0;
    const foot = y > 136 ? -0.14 : 0;
    // Recessed vertical viewing slot cavity for shredded paper strips
    if (x >= 60 && x <= 100 && y >= 76 && y <= 130) {
      const border = x < 63 || x > 97 || y < 79 || y > 127;
      if (border) return R_NAVY[0];
      const gl = Math.abs((x - 63) + (y - 79) - 24) < 5 ? 0.25 : 0;
      return shade(R_BIN, clamp(0.32 + gl + (y - 79) / 140, 0.08, 0.90), dit);
    }
    return shade(R_NAVY, clamp(0.42 + edge + foot, 0.08, 0.88), dit);
  });
  // Sleek brushed-silver curved top shredder head unit with recessed paper feed slot!
  fillRR(32, 42, 128, 66, 9, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const isSlot = x >= 44 && x <= 116 && y >= 47 && y <= 55;
    if (isSlot) return SLOT;
    const isLed = x >= 106 && x <= 116 && y >= 58 && y <= 62;
    if (isLed) return LED_OFF;
    return shade(R_SILVER, clamp(0.74 - (y - 42) / 48 - (x > 112 ? 0.16 : 0), 0.15, 0.98), dit);
  });

  const macSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { macSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      macSp[i] = occ[i - S] && !occ[i + S] || y > 134 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(macSp);
    const t = frame % 72;
    // Feeding blank white document sheet sliding downward into top silver feed slot!
    const cut = pulse(t, 4, 40, 48, 49);
    const drop = Math.round(42 * cut);
    if (t < 41 || t >= 50) {
      const topY = t < 41 ? 14 + drop : 14 - Math.round((72 - t) * 2.0);
      for (let y = Math.max(12, topY); y <= 52; y++) {
        for (let x = 50; x <= 110; x++) {
          const border = x === 50 || x === 110 || y === Math.max(12, topY);
          const gl = Math.abs((x - 50) + (y - topY) - 24) < 8;
          plot(x, y, border ? OUT_M : (gl || x > 106) ? PAPER_S : PAPER);
        }
      }
    }
    // Crisp silver lower lip overlapping front edge of paper slot
    for (let y = 52; y <= 55; y++) for (let x = 44; x <= 116; x++) {
      plot(x, y, y === 55 ? R_SILVER[8] : SLOT);
    }
    // Green power/shredding indicator LED
    if (t >= 5 && t < 48) {
      for (let y = 58; y <= 62; y++) for (let x = 106; x <= 116; x++) plot(x, y, LED_ON);
    }
    // Fine shredded white/cool-grey paper strips tumbling inside viewing slot!
    if (t > 10 && t < 57) {
      for (let i = 0; i < 6; i++) {
        const n = (t - 11 + 3 * i) % 34;
        const px = 65 + i * 5;
        const py = 80 + n;
        for (let j = 0; j < 11; j++) {
          const yy = py - j;
          if (yy >= 80 && yy <= 126) {
            const wx = px + Math.round(Math.sin((n - j) * 0.45) * 1.4);
            plot(wx, yy, (i & 1) ? PAPER : PAPER_S);
            plot(wx + 1, yy, (i & 1) ? PAPER : PAPER_S);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shredder_hi;
},
function(){
const cashregister_hi = (() => {
  // レジスター　12fps・60コマ
  const S = 160;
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
  const R_WHITE = makeRamp(["#59617a", "#8e9bb5", "#c2d0e3", "#e5edf5", "#fffdf6"], 10);
  const R_DARK = makeRamp(["#1a1728", "#2d2a42", "#4b4b68", "#737a96"], 8);
  const R_LCD = makeRamp(["#0f3b32", "#1e6e46", "#42b574", "#a2f87c"], 8);
  const OUT_D = hex("#1d192b"), OUT_M = hex("#4c4c68"), OUT_L = hex("#8a9ab5");
  const KEY_R = hex("#ee3d4c"), KEY_G = hex("#47c46a"), KEY_Y = hex("#ffbd32"), KEY_W = hex("#f4f8ff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Raised black-framed green display pedestal top-right (no digits!)
  fillRR(78, 18, 134, 48, 4, (x, y) => {
    const scr = x >= 84 && x <= 128 && y >= 24 && y <= 40;
    if (scr) return shade(R_LCD, clamp(0.28 + (40 - y) / 36, 0.08, 0.72), BAYER[y & 3][x & 3] / 16);
    return shade(R_WHITE, y < 22 ? 0.86 : 0.44, 0.5);
  });
  fillRR(98, 48, 114, 58, 1, () => R_DARK[2]);
  // Receipt paper roll slot housing top-left
  fillRR(28, 36, 68, 60, 5, (x, y) => {
    const roll = x >= 34 && x <= 62 && y >= 40 && y <= 50;
    if (roll) return shade(R_WHITE, 0.92 - (y - 40) * 0.03, 0.5);
    return shade(R_WHITE, 0.65 - (y - 36) / 60, 0.5);
  });
  // Main sloped white register keypad chassis (x=20..140, y=56..106)
  for (let y = 56; y <= 104; y++) {
    const f = (y - 56) / 48;
    const lx = Math.round(30 - f * 12), rx = Math.round(130 + f * 10);
    for (let x = lx; x <= rx; x++) {
      const bevel = x < lx + 4 || y < 59 ? 0.16 : x > rx - 4 ? -0.18 : 0;
      put(x, y, shade(R_WHITE, clamp(0.76 - f * 0.22 + bevel, 0.25, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }
  // 3 rows × 6 cols colorful blank sculpted keys on sloped face!
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const ky = 64 + r * 12;
    const kx = 32 + c * 16 - r * 2;
    const col = c === 5 ? KEY_R : c === 4 ? KEY_G : c === 3 ? KEY_Y : KEY_W;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) {
      const b = i === 0 || i === 11 || j === 0 || j === 7;
      put(kx + i, ky + j, b ? R_DARK[2] : (j > 5 ? mix(col, R_DARK[0], 0.28) : col));
    }
  }
  // Lower heavy register base body shell (x=18..140, y=104..130)
  fillRR(18, 104, 140, 128, 3, (x, y) => {
    const slot = x >= 26 && x <= 132 && y >= 110 && y <= 122;
    if (slot) return R_DARK[0];
    return shade(R_WHITE, clamp(0.68 - (y - 104) / 56, 0.22, 0.94), BAYER[y & 3][x & 3] / 16);
  });

  const regSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { regSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      regSp[i] = occ[i - S] && !occ[i + S] || y > 120 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(regSp);
    const t = frame % 60;
    const press = pulse(t, 4, 7, 10, 13);
    const slide = pulse(t, 11, 25, 39, 52);
    // Red register key depressed when rung up!
    if (press > 0.5) {
      for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) plot(108 + i, 88 + j + 2, j < 2 ? OUT_D : mix(KEY_R, R_WHITE[9], 0.35));
    }
    // Luminous green bar glow on top display screen (no numbers!)
    if (t > 8 && t < 50) {
      for (let y = 27; y <= 37; y++) for (let x = 88; x <= 124; x++) {
        if ((x - 88) % 8 < 5 && (y > 28 && y < 36)) plot(x, y, y < 32 ? R_LCD[7] : R_LCD[5]);
      }
    }
    // Sliding compartmentalized empty cash drawer popping forward!
    const out = Math.round(slide * 24);
    const dyTop = 108;
    const dyBot = 122 + out;
    // Compartment interior tray visible when pulled out
    if (out > 2) {
      for (let y = dyTop; y <= dyBot - 10; y++) for (let x = 28; x <= 130; x++) {
        const div = (x === 28 || x === 130 || ((x - 28) % 25 === 0) || y === dyTop);
        plot(x, y, div ? R_DARK[4] : R_DARK[1]);
      }
    }
    // Drawer front white face with silver recessed pull handle
    for (let y = dyBot - 10; y <= dyBot; y++) for (let x = 24; x <= 134; x++) {
      const border = x === 24 || x === 134 || y === dyBot - 10 || y === dyBot;
      const handle = x >= 62 && x <= 96 && y >= dyBot - 6 && y <= dyBot - 3;
      plot(x, y, border ? OUT_D : handle ? R_DARK[2] : shade(R_WHITE, clamp(0.76 - (y - (dyBot - 10)) * 0.04, 0.25, 0.96), 0.5));
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cashregister_hi;
},
function(){
const tripod_hi = (() => {
  // 三脚　12fps・72コマ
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
  const R_SILVER = makeRamp(["#383850", "#6c7690", "#a6b4cc", "#dce8f6", "#fffef8"], 10);
  const R_DARK = makeRamp(["#1a1728", "#2d2a42", "#4b4b68", "#747d99"], 8);
  const R_ACC = makeRamp(["#8c242b", "#d93d46", "#ff8478"], 6);
  const OUT_D = hex("#181524"), OUT_M = hex("#3a3852"), OUT_L = hex("#6c7894");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderPart(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 8, 0, 1), 0.72), 0.2, 1);
      const diff = clamp((-0.45 * (gx / gl) - 0.45 * (gy / gl) + 0.75 * nz), 0, 1);
      buf[idx] = shadeFn(x, y, d, diff, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] || y > 130 ? OUT_D : y < 50 ? OUT_L : OUT_M;
    }
    return out;
  }

  // Three telescoping brushed-silver tripod legs with dark locking collars & rubber feet
  const legsSp = renderPart(
    (x, y) => {
      const hub = Math.hypot((x - 76) / 16, (y - 68) / 8) * 8 - 8;
      const lL = cap(x, y, 66, 70, 34, 140, 4.6, 3.0);
      const lM = cap(x, y, 76, 74, 76, 128, 4.2, 2.8);
      const lR = cap(x, y, 86, 70, 118, 140, 4.6, 3.0);
      const fL = Math.hypot(x - 32, y - 142) - 4.8;
      const fM = Math.hypot(x - 76, y - 129) - 4.4;
      const fR = Math.hypot(x - 120, y - 142) - 4.8;
      return Math.min(hub, lL, lM, lR, fL, fM, fR);
    },
    (x, y, d, diff, dit) => {
      // Dark spider collar hub with red lock button accents
      if (y >= 60 && y <= 76 && Math.abs(x - 76) <= 17) {
        if (Math.hypot(x - 76, y - 68) < 4.0) return R_ACC[2];
        return shade(R_DARK, clamp(0.28 + diff * 0.62, 0.08, 0.9), dit);
      }
      // Leg joint lock clamps at 2 tiers + rubber feet
      const clamp1 = Math.abs(y - 94) < 3.5;
      const clamp2 = Math.abs(y - 118) < 3.5;
      const foot = y > 136 || (Math.abs(x - 76) < 6 && y > 124);
      if (clamp1 || clamp2 || foot) return shade(R_DARK, clamp(0.24 + diff * 0.56, 0.08, 0.85), dit);
      return shade(R_SILVER, clamp(0.32 + diff * 0.66, 0.12, 0.99), dit);
    }
  );

  // Camera pan-tilt head + quick-release plate + angled black control handle
  const headSp = renderPart(
    (x, y) => {
      const plate = Math.max(Math.abs(x - 76) - 18, Math.abs(y - 36) - 4.2);
      const body = cap(x, y, 76, 40, 76, 54, 11.0, 9.2);
      const bar = cap(x, y, 86, 48, 134, 62, 3.0, 3.4);
      const grip = cap(x, y, 120, 58, 138, 63, 4.6, 4.6);
      return Math.min(plate, body, bar, grip);
    },
    (x, y, d, diff, dit) => {
      if (y < 40) return shade(R_SILVER, 0.34 + diff * 0.65, dit);
      if (x > 116) return shade(R_DARK, 0.22 + diff * 0.55, dit);
      return shade(R_DARK, clamp(0.26 + diff * 0.58, 0.08, 0.9), dit);
    }
  );

  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const up = pulse(t, 7, 25, 46, 60);
    const lift = Math.round(up * 16);
    // Telescoping central silver column sliding cleanly upward out of spider hub!
    for (let y = 52 - lift; y <= 68; y++) for (let x = 70; x <= 82; x++) {
      const border = x === 70 || x === 82;
      const u = (x - 76) / 6;
      data[y * S + x] = border ? OUT_D : shade(R_SILVER, clamp(0.76 - Math.abs(u + 0.35) * 0.65, 0.15, 0.99), 0.5);
    }
    // Draw rotating pan-tilt head on top of column
    const tilt = -0.25 * pulse(t, 18, 33, 42, 55);
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const pivX = 76, pivY = 50;
    for (let ty = 12; ty <= 92; ty++) for (let tx = 48; tx <= 152; tx++) {
      const dxp = tx - pivX, dyp = ty - (pivY - lift);
      const sx = Math.round(co * dxp + si * dyp + pivX);
      const sy = Math.round(-si * dxp + co * dyp + pivY);
      if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
        const c = headSp[sy * S + sx];
        if (c) data[ty * S + tx] = c;
      }
    }
    // Static foreground spider collar & 3 splayed legs
    for (let i = 0; i < S * S; i++) if (legsSp[i]) data[i] = legsSp[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tripod_hi;
},
function(){
const cameralens_hi = (() => {
  // カメラレンズ　12fps・60コマ
  const S = 160;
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
  const R_BODY = makeRamp(["#171526", "#2a273d", "#484c66", "#78849e", "#b5c5dc"], 12);
  const R_RED = makeRamp(["#7a1829", "#d6293d", "#ff6b6b"], 6);
  const R_GLASS = makeRamp(["#0f183d", "#15387c", "#0f7a8f", "#24d0c2", "#b8ffff", "#ffffff"], 12);
  const OUT_D = hex("#141222"), OUT_M = hex("#2e2c42"), OUT_L = hex("#5b6380");
  const WHITE = hex("#ffffff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Rear cylindrical black lens barrel with knurled zoom grip & red signature ring!
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cy = 80;
  for (let y = 32; y <= 128; y++) for (let x = 22; x <= 104; x++) {
    const ry = x < 34 ? 40 : 44;
    const u = (y - cy) / ry;
    if (Math.abs(u) > 1.0) continue;
    // Slight curved cylinder rear edge
    const minX = 24 + Math.pow(u, 2) * 10;
    if (x < minX) continue;
    const idx = y * S + x; occ[idx] = 1;
    const dit = BAYER[y & 3][x & 3] / 16;
    const cyl = Math.sqrt(Math.max(0, 1 - u * u));
    const lit = clamp(0.18 + cyl * 0.56 + (u < -0.25 ? 0.22 : 0), 0.05, 0.96);
    // Iconic signature red accent ring band
    if (x >= 72 && x <= 77) { base[idx] = shade(R_RED, clamp(cyl * 0.85 + (u < -0.2 ? 0.2 : 0), 0.1, 0.99), dit); continue; }
    // Fine ribbed rubber grip focus ring
    if (x >= 44 && x <= 68) {
      const rib = ((y & 3) === 0) ? -0.24 : 0.08;
      base[idx] = shade(R_BODY, clamp(lit * 0.85 + rib, 0.04, 0.88), dit);
      continue;
    }
    base[idx] = shade(R_BODY, lit, dit);
  }
  const barrelSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { barrelSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      barrelSp[i] = occ[i - S] && !occ[i + S] || y > 118 ? OUT_D : y < 48 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const zoom = pulse(t, 6, 23, 36, 53);
    const iris = pulse(t, 15, 25, 30, 42);
    const dx = Math.round(zoom * 11);
    for (let i = 0; i < S * S; i++) if (barrelSp[i]) data[i] = barrelSp[i];

    // Extending inner telescoping barrel & glossy front glass ring facing right-front!
    const fx = 102 + dx;
    // Cylinder extension sleeve
    for (let y = 37; y <= 123; y++) {
      const u = (y - cy) / 43;
      if (Math.abs(u) > 1.0) continue;
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      for (let x = 86; x <= fx; x++) {
        const b = y === 37 || y === 123;
        plot(x, y, b ? OUT_D : shade(R_BODY, clamp(0.18 + cyl * 0.50 + (u < -0.25 ? 0.18 : 0), 0.05, 0.9), BAYER[y & 3][x & 3] / 16));
      }
    }
    // Front elliptical glass bezel housing facing right-front (centered (fx, 80))
    const rx = 31, ry = 44;
    for (let j = -ry - 2; j <= ry + 2; j++) for (let i = -rx - 2; i <= rx + 2; i++) {
      const d = Math.hypot(i / rx, j / ry);
      if (d > 1.05) continue;
      const tx = fx + i, ty = cy + j;
      if (d > 0.98) { plot(tx, ty, OUT_D); continue; }
      if (d > 0.78) {
        const lit = clamp(0.32 - (i / rx) * 0.16 - (j / ry) * 0.25, 0.06, 0.85);
        plot(tx, ty, shade(R_BODY, lit, BAYER[ty & 3][tx & 3] / 16));
        continue;
      }
      // Glossy cyan-indigo multi-coated convex lens element!
      const u = i / (rx * 0.78), v = j / (ry * 0.78);
      const gd = Math.hypot(u, v);
      const coat = 0.22 + (v + u * 0.4) * 0.28 + Math.pow(gd, 2) * 0.22;
      plot(tx, ty, shade(R_GLASS, clamp(coat, 0.06, 0.86), BAYER[ty & 3][tx & 3] / 16));
    }
    // Animated closing/opening inner aperture iris diaphragm!
    const irisR = 19 * (1 - iris * 0.58);
    for (let j = -24; j <= 24; j++) for (let i = -17; i <= 17; i++) {
      const d = Math.hypot(i / 0.72, j);
      if (d < 20 && d > irisR) {
        // Mechanical iris blade seam lines
        const ang = Math.atan2(j, i / 0.72);
        const blade = Math.sin(ang * 6) > 0.88 ? -0.15 : 0;
        plot(fx + i, cy + j, shade(R_BODY, clamp(0.22 + blade, 0.05, 0.55), 0.5));
      } else if (d <= irisR) {
        plot(fx + i, cy + j, d < irisR * 0.65 ? OUT_D : R_GLASS[1]);
      }
    }
    // Crisp curved cyan & pure white glass reflection highlights!
    for (let j = -24; j <= -6; j++) for (let i = -16; i <= -4; i++) {
      const d = Math.hypot((i + 10) / 5.5, (j + 14) / 8.5);
      if (d < 1.0) plot(fx + i, cy + j, d < 0.58 ? WHITE : R_GLASS[9]);
    }
    for (let j = 10; j <= 20; j++) for (let i = 6; i <= 14; i++) {
      if (Math.hypot(i - 10, j - 15) < 3.6) plot(fx + i, cy + j, R_GLASS[7]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cameralens_hi;
},
function(){
const pentablet_hi = (() => {
  // ペンタブレット　12fps・60コマ
  const S = 160;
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
  const R_BODY = makeRamp(["#181728", "#27273f", "#3e425c", "#5f6885", "#93a3c4"], 10);
  const R_PAD = makeRamp(["#3e435e", "#5b6480", "#78839e", "#9aa8c4"], 8);
  const OUT_D = hex("#141322"), OUT_M = hex("#2e2d46"), OUT_L = hex("#58617d");
  const MARK = hex("#eef6ff"), CYAN = hex("#24ccb8"), CYAN_HI = hex("#c2ffff"), BLUE = hex("#1a92e5"), LED_OFF = hex("#104060");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Sleek rounded matte-navy drawing tablet slab straight-on (x=18..142, y=30..130)
  fillRR(18, 30, 142, 130, 9, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const edge = x < 24 || y < 36 ? 0.16 : x > 136 || y > 124 ? -0.18 : 0;
    return shade(R_BODY, clamp(0.32 + edge + (130 - y) / 360, 0.04, 0.85), dit);
  });
  // Recessed wide matte-grey active drawing surface (x=48..132, y=42..118)
  fillRR(48, 42, 132, 118, 3, (x, y) => {
    const b = x === 48 || x === 132 || y === 42 || y === 118;
    if (b) return R_BODY[0];
    const sheen = Math.max(0, 1 - Math.abs((x - 68) + (y - 52) * 1.4) / 48) * 0.24;
    return shade(R_PAD, clamp(0.45 + sheen + (118 - y) / 280, 0.15, 0.92), BAYER[y & 3][x & 3] / 16);
  });
  // 4 crisp white L-shaped corner registration marks inside active surface
  for (const [cx, cy, sx, sy] of [[55, 49, 1, 1], [125, 49, -1, 1], [55, 111, 1, -1], [125, 111, -1, -1]]) {
    for (let k = 0; k <= 7; k++) {
      put(cx + sx * k, cy, MARK);
      put(cx, cy + sy * k, MARK);
    }
  }
  // 4 sculpted express keys on left bezel
  const keyYs = [44, 56, 94, 106];
  for (const ky of keyYs) {
    fillRR(25, ky, 40, ky + 8, 2, (x, y) => y === ky ? R_BODY[6] : y === ky + 8 ? R_BODY[0] : R_BODY[3]);
  }
  // Recessed circular scroll dial wheel centered left (32.5, 79)
  for (let y = 66; y <= 92; y++) for (let x = 20; x <= 45; x++) {
    const d = Math.hypot(x - 32.5, y - 79);
    if (d <= 11.2) put(x, y, d > 9.8 ? OUT_D : d < 5.2 ? shade(R_BODY, 0.22 + (79 - y) * 0.03, 0.5) : shade(R_BODY, 0.62 - (y - 66) * 0.02, 0.5));
  }
  // Bottom status LED slot
  fillRR(74, 122, 88, 126, 1, () => LED_OFF);

  const tabSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { tabSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      tabSp[i] = occ[i - S] && !occ[i + S] || y > 122 ? OUT_D : y < 40 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(tabSp);
    const t = frame % 60;
    // Rotating cyan dot around dial wheel
    const dial = pulse(t, 3, 26, 39, 56) * 4.0 - 1.8;
    const dx = Math.round(32.5 + Math.sin(dial) * 7.8);
    const dy = Math.round(79 - Math.cos(dial) * 7.8);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(dx + i, dy + j, i === 0 && j === 0 ? CYAN_HI : CYAN);
    // Sequential glowing depressed express keys + bottom LED bar!
    if (t > 10 && t < 51) {
      const ky = keyYs[Math.floor((t - 11) / 10) % 4];
      for (let y = ky + 1; y <= ky + 7; y++) for (let x = 26; x <= 39; x++)
        plot(x, y, y < ky + 4 ? BLUE : CYAN);
      for (let y = 122; y <= 126; y++) for (let x = 74; x <= 88; x++)
        plot(x, y, x < 81 ? CYAN_HI : CYAN);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pentablet_hi;
},
function(){
const robotvacuum_hi = (() => {
  // ロボット掃除機　12fps・48コマ
  const S = 160;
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
  const R_WHITE = makeRamp(["#6e7894", "#a3b4cf", "#d1e0f2", "#eff5fc", "#fffef8"], 10);
  const R_DARK = makeRamp(["#151424", "#25233a", "#3d3f5a", "#666e8a", "#9aa8c4"], 10);
  const R_RED = makeRamp(["#8c1a2e", "#e83c4c", "#ff928e"], 6);
  const OUT_D = hex("#161528"), OUT_M = hex("#363854"), OUT_L = hex("#6c7999");
  const CYAN = hex("#24ccb8"), CYAN_D = hex("#107a8f");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Sleek circular white robot vacuum body (oblique disc, centered (76, 80))
  const cx = 76, cy = 78, rx = 56, ry = 40, thick = 18;
  const vBuf = new Uint32Array(S * S), vOcc = new Uint8Array(S * S);
  for (let y = 34; y <= 140; y++) for (let x = 16; x <= 136; x++) {
    const dit = BAYER[y & 3][x & 3] / 16;
    const dTop = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (dTop <= 1.0) {
      vOcc[y * S + x] = 1;
      const seam = (x > cx + 8 && Math.abs(dTop - 0.72) < 0.03) || Math.abs(x - (cx + 12) - Math.pow((y - cy) / 36, 2) * 14) < 1.1;
      const sheen = Math.max(0, 1 - Math.hypot((x - 56) / 34, (y - 62) / 22)) * 0.25;
      const baseV = 0.72 + sheen - dTop * 0.20 - (seam ? 0.35 : 0);
      vBuf[y * S + x] = shade(R_WHITE, clamp(baseV, 0.14, 1.0), dit);
      continue;
    }
    const dBot = Math.hypot((x - cx) / rx, (y - (cy + thick)) / ry);
    if ((Math.abs(x - cx) <= rx && y > cy && y <= cy + thick) || (y > cy + thick && dBot <= 1.0)) {
      vOcc[y * S + x] = 1;
      const u = (x - cx) / rx;
      // Front curved black bumper skirt wrapping smoothly around front rim
      const isBumper = x > cx - 26;
      const sens = x > 102 && x < 118 && y > cy + 28 && y < cy + 38;
      if (sens) { vBuf[y * S + x] = CYAN_D; continue; }
      const cyl = clamp(0.62 - Math.abs(u + 0.25) * 0.65, 0.06, 0.90);
      vBuf[y * S + x] = shade(isBumper ? R_DARK : R_WHITE, cyl, dit);
    }
  }
  const vacSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (vOcc[i]) { vacSp[i] = vBuf[i]; continue; }
    if (vOcc[i - 1] || vOcc[i + 1] || vOcc[i - S] || vOcc[i + S])
      vacSp[i] = vOcc[i - S] && !vOcc[i + S] || y > 116 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  // Raised circular LiDAR sensor turret perched slightly back-left on deck
  const tBuf = new Uint32Array(S * S), tOcc = new Uint8Array(S * S);
  const tx0 = 68, ty0 = 56;
  for (let y = 34; y <= 78; y++) for (let x = 44; x <= 92; x++) {
    const dTop = Math.hypot((x - tx0) / 22, (y - ty0) / 14);
    const dBot = Math.hypot((x - tx0) / 22, (y - (ty0 + 10)) / 14);
    if (dTop <= 1.0) {
      tOcc[y * S + x] = 1;
      tBuf[y * S + x] = shade(R_WHITE, clamp(0.84 - dTop * 0.22, 0.35, 1.0), BAYER[y & 3][x & 3] / 16);
    } else if ((Math.abs(x - tx0) <= 22 && y > ty0 && y <= ty0 + 10) || (y > ty0 + 10 && dBot <= 1.0)) {
      tOcc[y * S + x] = 1;
      const slit = Math.abs(x - tx0 - 4) < 10 && y > ty0 + 14 && y < ty0 + 21;
      tBuf[y * S + x] = slit ? R_RED[3] : shade(R_DARK, 0.38 - Math.abs(x - tx0) / 48, 0.5);
    }
  }
  const turSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (tOcc[i]) { turSp[i] = tBuf[i]; continue; }
    if (tOcc[i - 1] || tOcc[i + 1] || tOcc[i - S] || tOcc[i + S]) turSp[i] = OUT_D;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function blit(src, dx) {
    for (let y = 26; y <= 146; y++) for (let x = 12; x <= 142; x++) {
      const c = src[y * S + x];
      if (c) plot(x + dx, y, c);
    }
  }
  function drawBrush(bx, by, ang) {
    // 3 radiating curved whisking brush arms spinning beneath right edge!
    for (let k = 0; k < 3; k++) {
      const sa = ang + (k * Math.PI * 2) / 3;
      const dx = Math.cos(sa), dy = Math.sin(sa) * 0.72;
      for (let d = 0; d <= 26; d++) {
        const px = Math.round(bx + dx * d), py = Math.round(by + dy * d);
        plot(px, py + 1, OUT_D); plot(px, py, d > 16 ? R_DARK[7] : R_DARK[3]);
      }
    }
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      if (Math.hypot(i, j) <= 4.6) plot(bx + i, by + j, Math.hypot(i, j) > 3.5 ? OUT_D : R_DARK[2]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const go = Math.round(5.0 * Math.sin(a));
    const turn = Math.round(3.5 * Math.sin(a + 0.46));
    drawBrush(106 + go, 118 + Math.round(turn * 0.5), a * 2);
    blit(vacSp, go);
    blit(turSp, go - turn);
    // Cyan front power status dot pulsing on top deck
    if (t % 12 < 8) {
      for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) {
        if (Math.hypot(i / 3, j / 2) <= 1.0) plot(100 + go + i, 88 + j, CYAN);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return robotvacuum_hi;
},
function(){
const airpurifier_hi = (() => {
  // 空気清浄機　12fps・84コマ
  const S = 160;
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
  const R_WHITE = makeRamp(["#59627d", "#8d9db8", "#c2d1e4", "#e3ecf6", "#fdfcf7"], 10);
  const R_DARK = makeRamp(["#171626", "#25243b", "#434966", "#74819e"], 8);
  const OUT_D = hex("#1b1a2d"), OUT_M = hex("#454d69"), OUT_L = hex("#8a9ab5");
  const ORA = hex("#f09238"), ORA_D = hex("#b85c22"), GRN = hex("#45c452"), GRN_HI = hex("#b8ff72"), WHITE = hex("#fffdf6");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Tall minimalist sleek white tower air purifier (x=36..124, y=22..142)
  fillRR(38, 128, 122, 142, 4, (x, y) => shade(R_DARK, y < 134 ? 0.35 : 0.14, 0.5));
  fillRR(34, 22, 126, 134, 14, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    const rightSide = x > 110;
    const leftGloss = x < 48;
    let v = rightSide ? 0.42 - (x - 110) * 0.012 : leftGloss ? 0.92 : 0.78 - (x - 48) * 0.004;
    if (y > 122) v -= 0.14;
    // Fine dark air-intake mesh matrix covering lower front face!
    if (x >= 46 && x <= 102 && y >= 78 && y <= 122) {
      const cellX = (x - 46) % 6;
      const cellY = (y - 78) % 6;
      const dot = cellX >= 1 && cellX <= 3 && cellY >= 1 && cellY <= 3;
      if (dot) return shade(R_DARK, 0.25 + (122 - y) / 160, dit);
      return shade(R_WHITE, clamp(v - 0.12, 0.2, 0.92), dit);
    }
    return shade(R_WHITE, clamp(v, 0.14, 0.99), dit);
  });
  // Recessed dark rectangular air-quality indicator bar housing upper center
  fillRR(54, 54, 96, 68, 5, (x, y) => {
    const inner = x >= 60 && x <= 90 && y >= 58 && y <= 64;
    if (inner) return y < 61 ? ORA : ORA_D;
    return R_DARK[1];
  });
  // Dark recessed top air-exhaust cavity
  fillRR(44, 28, 112, 46, 5, (x, y) => {
    const slat = (y === 34 || y === 40);
    return slat ? R_DARK[4] : R_DARK[0];
  });

  const unitSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { unitSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      unitSp[i] = occ[i - S] && !occ[i + S] || y > 132 ? OUT_D : y < 44 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(unitSp);
    const t = frame % 84;
    const run = pulse(t, 7, 21, 61, 75);
    // Hinged top exhaust louver flap tilting upward open!
    const h = Math.max(5, Math.round(16 * (0.95 - 0.60 * run)));
    const y0 = 28 - Math.round(run * 5);
    for (let j = 0; j < h; j++) for (let x = 46; x <= 110; x++) {
      const b = x === 46 || x === 110 || j === 0 || j === h - 1;
      plot(x, y0 + j, b ? OUT_M : (j < h * 0.45 ? WHITE : R_WHITE[7]));
    }
    // Air-quality status bar smoothly shifting from amber-orange to glowing clean green!
    if (run > 0.55) {
      const w = Math.min(31, Math.max(0, Math.floor((t - 18) * 1.1)));
      for (let y = 58; y <= 64; y++) for (let x = 60; x < 60 + w; x++) {
        plot(x, y, y < 61 ? GRN_HI : GRN);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airpurifier_hi;
},
function(){
const pressurecooker_hi = (() => {
  // 圧力鍋　12fps・48コマ (STRICTLY OPAQUE alpha 0 or 255!)
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_STEEL = makeRamp(["#282438", "#4e516e", "#8191b0", "#b8cde4", "#e5f2ff", "#ffffff"], 12);
  const R_BLK = makeRamp(["#171522", "#28263b", "#454461", "#6c6f8c"], 8);
  const R_RED = makeRamp(["#7a1932", "#e83c4c", "#ff908c"], 6);
  const R_STEAM = makeRamp(["#9ab4cf", "#cde4f8", "#e8f6ff", "#ffffff"], 8);
  const OUT_D = hex("#1d1829"), OUT_M = hex("#3e3f5b"), OUT_L = hex("#7686a3");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRR(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Secondary short stub handle on left side
  fillRR(16, 76, 30, 92, 5, (x, y) => shade(R_BLK, clamp(0.45 - (y - 76) / 36, 0.08, 0.85), 0.5));
  // Heavy thick brushed stainless-steel cylindrical pot body (cx=66, y=72..136)
  for (let y = 72; y <= 136; y++) {
    const botCurve = y > 122 ? Math.pow((y - 122) / 14, 2) * 14 : 0;
    const lx = Math.round(28 + botCurve), rx = Math.round(104 - botCurve);
    for (let x = lx; x <= rx; x++) {
      const u = (x - 66) / 38;
      // Rich metallic mirror band reflections across curved cylinder!
      const band1 = Math.max(0, 1 - Math.abs(u + 0.42) * 4.5) * 0.46;
      const band2 = Math.max(0, 1 - Math.abs(u - 0.36) * 5.2) * 0.25;
      const lit = clamp(0.32 + (1 - Math.abs(u)) * 0.24 + band1 + band2 - (y < 80 ? 0.16 : 0) - (y > 126 ? 0.16 : 0), 0.08, 0.99);
      put(x, y, shade(R_STEEL, lit, BAYER[y & 3][x & 3] / 16));
    }
  }
  // Thick sealed stainless pressure lid dome (y=50..78) with clamp collar rim!
  for (let y = 50; y <= 78; y++) for (let x = 24; x <= 108; x++) {
    const d = Math.hypot((x - 66) / 42, (y - 68) / 18);
    if (y < 68 && d > 1.0) continue;
    if (y >= 68 && (x < 24 || x > 108)) continue;
    const u = (x - 66) / 42;
    const isRim = y >= 68;
    const lit = clamp((isRim ? 0.50 : 0.60) + (1 - Math.abs(u + 0.30)) * 0.30 - (y === 74 ? 0.28 : 0), 0.12, 0.99);
    put(x, y, shade(R_STEEL, lit, BAYER[y & 3][x & 3] / 16));
  }
  // Long black ergonomic locking handle extending right + bright red safety lock slider!
  fillRR(100, 62, 144, 80, 6, (x, y) => {
    const redBtn = x >= 112 && x <= 128 && y >= 58 && y <= 65;
    if (redBtn) return shade(R_RED, y < 62 ? 0.85 : 0.45, 0.5);
    return shade(R_BLK, clamp(0.42 - (y - 62) / 36, 0.08, 0.88), 0.5);
  });
  fillRR(100, 82, 140, 96, 5, (x, y) => shade(R_BLK, clamp(0.32 - (y - 82) / 32, 0.05, 0.72), 0.5));
  // Red lock slider tab sitting proudly on top handle
  fillRR(112, 57, 128, 63, 2, (x, y) => shade(R_RED, y < 60 ? 0.88 : 0.48, 0.5));

  const potSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { potSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      potSp[i] = occ[i - S] && !occ[i + S] || y > 128 ? OUT_D : y < 64 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // Strictly opaque Bayer-dithered steam puff!
  function drawSteam(cx, cy, r, life) {
    if (r < 2) return;
    const ri = Math.ceil(r * 1.4);
    const fade = Math.sin(Math.PI * clamp(life, 0, 1));
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const tx = Math.round(cx + i), ty = Math.round(cy + j);
      if (tx < 2 || tx >= S - 2 || ty < 2 || ty >= S - 2) continue;
      const d = Math.hypot(i, j) / r;
      const d2 = Math.hypot(i + r * 0.45, j - r * 0.15) / (r * 0.72);
      const den = Math.max(0, 1 - Math.min(d, d2));
      const dit = BAYER[ty & 3][tx & 3] / 16;
      const thresh = 0.22 + (1 - fade) * 0.56;
      if (den < thresh || (den < thresh + 0.22 && dit > (den - thresh) / 0.22)) continue;
      plot(tx, ty, shade(R_STEAM, clamp(0.45 + (-j / r) * 0.35 + den * 0.2, 0.1, 1.0), dit));
    }
  }

  return function(frame = 0) {
    data.set(potSp);
    const t = frame % 48;
    const p = pulse(t, 5, 13, 29, 40);
    // Jiggling stainless pressure regulator weight perched on lid center (64, 48)!
    const wob = Math.round(Math.sin(t * Math.PI / 3) * p * 2.4);
    const vy = 42 - Math.round(p * 4);
    for (let y = vy; y <= vy + 12; y++) for (let x = 57 + wob; x <= 71 + wob; x++) {
      const b = x === 57 + wob || x === 71 + wob || y === vy || y === vy + 12;
      const u = (x - (64 + wob)) / 7;
      plot(x, y, b ? OUT_D : shade(R_STEEL, clamp(0.75 - Math.abs(u + 0.3) * 0.55, 0.15, 0.99), 0.5));
    }
    // 3 short spurting opaque puffs of white steam whistling up-left!
    for (const start of [8, 17, 25]) {
      const k = t - start;
      if (k < 0 || k > 15) continue;
      const life = k / 15;
      const s = pulse(k, -1, 6, 8, 15);
      if (s > 0.05) drawSteam(58 - k * 1.4, 38 - k * 1.45, 5 + 10 * s, life);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pressurecooker_hi;
},
function(){
const ceilingfan_hi = (() => {
  // シーリングファン　12fps・72コマ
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_BRASS = makeRamp(["#49211c", "#7c3b20", "#b66828", "#e59f35", "#ffd15c", "#fff5b8"], 12);
  const R_WOOD = makeRamp(["#3e1b1d", "#6a2e1f", "#964622", "#be652b", "#e38f44", "#f8be76"], 12);
  const OUT_D = hex("#24141d"), OUT_M = hex("#4c241d"), OUT_L = hex("#844a24");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const cx = 82, cy = 94;
  // Upper brass ceiling canopy bell + downrod stem
  const stemBuf = new Uint32Array(S * S), stemOcc = new Uint8Array(S * S);
  function putS(x, y, c) { stemBuf[y * S + x] = c; stemOcc[y * S + x] = 1; }
  for (let y = 30; y <= 94; y++) {
    let hw = 6;
    if (y < 46) hw = Math.round(14 + Math.sin(((y - 30) / 16) * Math.PI) * 8);
    else if (y > 72) hw = Math.round(6 + Math.pow((y - 72) / 22, 0.72) * 18);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const u = (x - cx) / hw;
      const cyl = clamp(0.76 - Math.abs(u + 0.30) * 0.65, 0.1, 1);
      putS(x, y, shade(R_BRASS, cyl, BAYER[y & 3][x & 3] / 16));
    }
  }
  const stemSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (stemOcc[i]) { stemSp[i] = stemBuf[i]; continue; }
    if (stemOcc[i - 1] || stemOcc[i + 1] || stemOcc[i - S] || stemOcc[i + S])
      stemSp[i] = y < 50 ? OUT_L : OUT_M;
  }

  // Lower gleaming brass motor hub drum
  const motorBuf = new Uint32Array(S * S), motorOcc = new Uint8Array(S * S);
  for (let y = 78; y <= 122; y++) for (let x = cx - 26; x <= cx + 26; x++) {
    const d = Math.hypot((x - cx) / 24, (y - 98) / 20);
    if (d > 1.0) continue;
    motorOcc[y * S + x] = 1;
    const u = (x - cx) / 24, v = (y - 98) / 20;
    const spec = Math.max(0, 1 - Math.abs(u + 0.35) * 2.5) * 0.35;
    const vent = y > 96 && y < 103 && ((x & 3) === 0) ? -0.25 : 0;
    motorBuf[y * S + x] = shade(R_BRASS, clamp(0.46 + spec - Math.abs(v) * 0.25 + vent, 0.08, 0.99), BAYER[y & 3][x & 3] / 16);
  }
  const motorSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (motorOcc[i]) { motorSp[i] = motorBuf[i]; continue; }
    if (motorOcc[i - 1] || motorOcc[i + 1] || motorOcc[i - S] || motorOcc[i + S])
      motorSp[i] = y > 102 ? OUT_D : OUT_M;
  }

  // Helper: draw one foreshortened wooden paddle blade + brass mounting bracket!
  function drawBlade(ang, isFront) {
    const co = Math.cos(ang), si = Math.sin(ang);
    const minL = 18, maxL = 68;
    // Project bounding box of blade onto screen (oblique Y-squash = 0.42!)
    const sx = co, sy = si * 0.42;
    const px = -si, py = co * 0.42;
    const boxR = 72;
    const y0 = Math.max(60, cy - 34), y1 = Math.min(136, cy + 36);
    const x0 = Math.max(10, cx - boxR), x1 = Math.min(S - 10, cx + boxR);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / 0.42;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        // Inverse-rotate into horizontal blade coordinates (u along length, v across width)
        const u = dx * co + dy * si;
        const v = -dx * si + dy * co;
        if (u < minL || u > maxL) continue;
        const f = (u - minL) / (maxL - minL);
        const hw = 6.5 + Math.sin(f * Math.PI * 0.72) * 8.0 + (f > 0.85 ? -(f - 0.85) * 32 : 0);
        if (Math.abs(v) > hw + 1.8) continue;
        // Thickness outline edge below blade
        const dit = BAYER[y & 3][x & 3] / 16;
        if (Math.abs(v) > hw) {
          data[y * S + x] = OUT_D;
          if (y + 1 < S) data[(y + 1) * S + x] = OUT_D;
          continue;
        }
        // Brass mounting bracket near motor hub
        if (u < 29) {
          data[y * S + x] = shade(R_BRASS, clamp(0.68 - Math.abs(v) / 14 + (isFront ? 0.14 : -0.10), 0.12, 0.98), dit);
        } else {
          // Warm grained walnut wood blade with specular light angle catch!
          const grain = Math.sin(v * 0.9 + Math.sin(u * 0.14) * 0.8) * 0.10;
          const sheen = Math.max(0, 1 - Math.abs(u - 46) / 18) * (si < 0 ? 0.24 : 0.08);
          const lit = clamp((isFront ? 0.56 : 0.40) + grain + sheen - Math.abs(v) / (hw * 2.2), 0.08, 0.98);
          data[y * S + x] = shade(R_WOOD, lit, dit);
        }
        if (y + 2 < S && Math.abs(v) > hw - 1.5) data[(y + 1) * S + x] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36 + 0.52 - 0.32 * Math.sin(t * Math.PI / 36);
    // Depth-sort 4 rotating wooden blades behind/in front of brass downrod!
    const blades = [0, 1, 2, 3].map(k => {
      const ang = a + (k * Math.PI) / 2;
      return { ang, z: Math.sin(ang) };
    }).sort((p, q) => p.z - q.z);
    for (const b of blades) if (b.z < 0) drawBlade(b.ang, false);
    for (let i = 0; i < S * S; i++) if (stemSp[i]) data[i] = stemSp[i];
    for (const b of blades) if (b.z >= 0) drawBlade(b.ang, true);
    for (let i = 0; i < S * S; i++) if (motorSp[i]) data[i] = motorSp[i];
    // Shifting bright specular brass reflection traveling across motor hub
    const gx = Math.round(cx + Math.sin(a) * 10);
    for (let y = 89; y <= 95; y++) for (let x = gx - 3; x <= gx + 3; x++) {
      data[y * S + x] = R_BRASS[11];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceilingfan_hi;
},
function(){
const hairclipper_hi = (() => {
  // バリカン　12fps・36コマ
  const S = 160;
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
  const R_BLUE = makeRamp(["#11214a", "#1f499c", "#3489e3", "#7ec8ff", "#dcf4ff"], 10);
  const R_BLK = makeRamp(["#161422", "#262538", "#42415c", "#6b6e8c", "#a6b6d2"], 10);
  const R_STEEL = makeRamp(["#3e465e", "#7684a2", "#b2c4de", "#e4f0ff", "#ffffff"], 10);
  const OUT_D = hex("#161422"), OUT_M = hex("#2e2d46"), OUT_L = hex("#5b6b94");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Diagonal ergonomic electric hair clipper oriented bottom-left -> top-right!
  const ang = -0.82;
  const co = Math.cos(-ang), si = Math.sin(-ang);
  const cx = 78, cy = 84;
  function toLocal(x, y) {
    const dx = (x - cx) * 0.84, dy = (y - cy) * 0.84;
    return [dx * co - dy * si, dx * si + dy * co]; // u along length (+ = toward blade!), v across width
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 16; y <= 146; y++) for (let x = 16; x <= 146; x++) {
    const [u, v] = toLocal(x, y);
    const dit = BAYER[y & 3][x & 3] / 16;
    // Wide flared silver cutting head housing base (u: 24..46)
    if (u >= 24 && u <= 46) {
      const hw = 21 + (u - 24) * 0.25;
      if (Math.abs(v) <= hw) {
        occ[y * S + x] = 1;
        // Static lower comb base bar (behind moving fine teeth)
        const cyl = clamp(0.75 - Math.abs(v / hw + 0.25) * 0.55, 0.15, 0.99);
        base[y * S + x] = shade(R_STEEL, cyl, dit);
      }
      continue;
    }
    // Contoured royal-blue & matte-black ergonomic body handle (u: -52..24)
    if (u >= -52 && u < 24) {
      const f = (u + 52) / 76; // 0 tail -> 1 head
      const hw = 14.5 + Math.sin(f * Math.PI * 0.85) * 6.5 - (f < 0.12 ? (0.12 - f) * 45 : 0);
      if (Math.abs(v) > hw) continue;
      occ[y * S + x] = 1;
      const sideGrip = Math.abs(v) > hw - 5.5;
      const spec = clamp(0.78 - Math.abs(v / hw + 0.30) * 0.65, 0.1, 0.99);
      if (sideGrip) {
        const rib = ((Math.round(u) % 5) === 0) ? -0.18 : 0.08;
        base[y * S + x] = shade(R_BLK, clamp(spec * 0.72 + rib, 0.05, 0.85), dit);
      } else {
        // Recessed front switch track channel
        if (u > -16 && u < 16 && Math.abs(v) < 7.2) {
          base[y * S + x] = R_BLK[1];
        } else {
          base[y * S + x] = shade(R_BLUE, clamp(spec, 0.12, 0.99), dit);
        }
      }
    }
  }
  const bodySp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { bodySp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      bodySp[i] = occ[i - S] && !occ[i + S] || y > 122 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(bodySp);
    const t = frame % 36;
    const active = pulse(t, 3, 8, 24, 29);
    const vib = active > 0.75 ? ((t & 1) ? 2.0 : -2.0) : 0;
    const swShift = active * 10.0;
    // Animated front thumb power switch + vibrating steel comb blade teeth!
    for (let y = 10; y <= 140; y++) for (let x = 24; x <= 150; x++) {
      const [u, v] = toLocal(x, y);
      // Sliding thumb power switch knob
      if (u >= -12 + swShift && u <= 0 + swShift && Math.abs(v) <= 6.2) {
        const b = u < -10.5 + swShift || u > -1.5 + swShift || Math.abs(v) > 4.8;
        data[y * S + x] = b ? OUT_D : shade(R_STEEL, clamp(0.76 - v * 0.04, 0.25, 0.99), 0.5);
        continue;
      }
      // Fine interlocking oscillating steel comb-blade teeth across top-right with crisp dark tooth outline!
      if (u >= 44 && u <= 60 && Math.abs(v - vib) <= 27) {
        const pitch = ((v - vib + 30) % 5);
        const tooth = pitch < 2.8;
        if (!tooth && u > 48) continue;
        const edge = u > 58.6 || pitch < 0.7 || (pitch > 2.2 && pitch < 2.8 && u > 49);
        data[y * S + x] = edge ? OUT_M : shade(R_STEEL, clamp(0.84 - Math.abs(v) / 60, 0.25, 0.99), 0.5);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hairclipper_hi;
}
]);
