window.pixelBatch("3441-hi",[
function(){
const cyber_capsule_tower_hi = (() => {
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

  const TOWER = ["#1c2336","#303c58","#4c5e82","#7286ac","#9cb0d0","#cad7ea"].map(hex);
  const BLUE = ["#0d4682","#1a8ede","#5cd8ff","#caf6ff","#ffffff"].map(hex);
  const ORG = ["#7c3410","#cc681c","#ffac3c","#ffea88","#fff9cf"].map(hex);
  const DARK = ["#0f1524","#1c273f"].map(hex);
  const OUT_D = hex("#121324");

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
    // Rooftop antenna spires (NO text/sky!)
    for (let y = 18; y <= 40; y++) {
      pset(cx - 1, y, TOWER[5]);
      pset(cx, y, TOWER[4]);
      pset(cx + 1, y, TOWER[2]);
    }
    for (let y = 30; y <= 38; y++) {
      pset(cx - 9, y, TOWER[4]);
      pset(cx + 9, y, TOWER[3]);
    }
    // Stepped rooftop mechanical cap
    for (let y = 36; y <= 46; y++) {
      const hw = y < 39 ? 25 : y < 42 ? 32 : 36;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(cx + dx, y, rampC(TOWER, clamp(0.86 - (dx / hw) * 0.34 - (y - 36) * 0.04, 0, 1), cx + dx, y));
      }
    }
    commit();

    // Tall blue-gray capsule hotel tower shaft
    for (let y = 45; y <= 147; y++) {
      const hw = y >= 137 ? 41 : 36;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.62 - (dx / hw) * 0.34 - ((y - 45) / 102) * 0.14;
        if (dx <= -hw + 5) v += 0.24;
        if (y >= 137) v = y === 137 ? 0.84 : 0.28 - (dx / hw) * 0.12;
        if (y < 133 && (dx === -36 || dx === 36)) v = 0.18;
        pset(cx + dx, y, rampC(TOWER, clamp(v, 0, 1), cx + dx, y));
      }
    }
    // Ground floor glowing lobby entrance portal
    for (let y = 132; y <= 147; y++) {
      for (let x = 70; x <= 94; x++) {
        if (y <= 134) pset(x, y, BLUE[2]);
        else if (x <= 72 || x >= 92) pset(x, y, TOWER[4]);
        else pset(x, y, Math.abs(x - cx) <= 1 ? DARK[0] : BLUE[1]);
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const roofBlink = (t % 12) < 6;
    const flip = (t % 16) < 8;
    const cx = 82;

    data.set(baseCol);

    // Rooftop antenna beacon glow
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (roofBlink) {
          if (d <= 2.3) data[(16 + dy) * S + cx + dx] = d < 1.1 ? BLUE[4] : BLUE[2];
          else if (d <= 4.1 && bayer(cx + dx, 16 + dy) < 0.45) data[(16 + dy) * S + cx + dx] = BLUE[2];
        } else if (d <= 2.1) {
          data[(16 + dy) * S + cx + dx] = BLUE[1];
        }
      }
    }

    // Honeycomb-staggered round sleeping capsule openings alternating blue & orange!
    for (let row = 0; row < 7; row++) {
      const wy = 54 + row * 11.5;
      const cols = (row & 1) ? 4 : 5;
      const startX = cx - ((cols - 1) * 13.5) / 2;
      for (let col = 0; col < cols; col++) {
        const wx = Math.round(startX + col * 13.5);
        const seed = row * 5 + col * 3;
        const isBlue = ((seed + (flip ? 0 : 1)) & 1) === 0;
        const bright = ((t + seed * 3) % 12) < 7;
        const pal = isBlue ? BLUE : ORG;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 5.3) continue;
            if (d >= 3.8) data[(Math.round(wy) + dy) * S + wx + dx] = DARK[0];
            else {
              const v = bright ? clamp(0.95 - (d / 4) * 0.45, 0, 1) : clamp(0.35 - (d / 4) * 0.25, 0, 1);
              data[(Math.round(wy) + dy) * S + wx + dx] = rampC(pal, v, wx + dx, Math.round(wy) + dy);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_capsule_tower_hi;
},
function(){
const neon_arcade_tower_hi = (() => {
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

  const WALL = ["#130e24","#20173a","#332258","#4d3180","#724ab2","#a674de"].map(hex);
  const CYAN = ["#0d5494","#1ea4ec","#66e0ff","#cbf6ff","#ffffff"].map(hex);
  const YEL = ["#8a540e","#df9a1e","#ffdf50","#fff7b8"].map(hex);
  const PINK = ["#6e1244","#bd2274","#f74ca8","#ffa6dc","#ffebf7"].map(hex);
  const OUT_D = hex("#0f0a1e");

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
    // Tier 3 (crown)
    for (let y = 18; y <= 42; y++) {
      const hw = y < 26 ? 16 : 25;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(cx + dx, y, rampC(WALL, clamp(y === 18 ? 0.94 : 0.62 - (dx / hw) * 0.34, 0, 1), cx + dx, y));
      }
    }
    // Tier 2 (mid setback)
    for (let y = 42; y <= 74; y++) {
      const hw = 36;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(cx + dx, y, rampC(WALL, clamp(y === 42 ? 0.94 : 0.60 - (dx / hw) * 0.34, 0, 1), cx + dx, y));
      }
    }
    // Tier 1 (wide arcade main tower)
    for (let y = 74; y <= 146; y++) {
      const hw = 48;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.58 - (dx / hw) * 0.34 - (y > 130 ? 0.22 : 0);
        if (y === 74) v = 0.94;
        if (Math.abs(dx) === 39) v = 0.14;
        pset(cx + dx, y, rampC(WALL, clamp(v, 0, 1), cx + dx, y));
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = (t * 4.5) % 108;
    const archFlip = (t % 8) < 4;
    const cx = 82;

    data.set(baseCol);

    // Horizontal cyan, yellow & pink geometric neon bands chasing UPWARD!
    const bands = [
      [30, 22, CYAN], [49, 34, PINK], [60, 34, YEL], [69, 34, CYAN],
      [83, 45, PINK], [94, 45, YEL], [105, 45, CYAN]
    ];
    bands.forEach(([by, hw, pal], i) => {
      const waveY = 136 - sweep;
      const hit = Math.abs(by - waveY) < 16;
      for (let dx = -hw; dx <= hw; dx++) {
        const dash = (i % 2 === 0) || (Math.abs(dx) % 11 !== 5);
        if (!dash) continue;
        data[by * S + cx + dx] = hit ? pal[pal.length - 1] : pal[pal.length - 2];
        data[(by + 1) * S + cx + dx] = hit ? pal[pal.length - 2] : pal[pal.length - 3];
        data[(by + 2) * S + cx + dx] = hit ? pal[pal.length - 3] : pal[1];
        data[(by + 3) * S + cx + dx] = pal[0];
      }
    });

    // Vertical neon corner racing strips climbing up sides
    for (let y = 76; y <= 143; y++) {
      const up = ((143 - y) + t * 5) % 21;
      const cL = up < 7 ? CYAN[3] : up < 14 ? YEL[2] : PINK[3];
      const cR = up < 7 ? PINK[3] : up < 14 ? CYAN[3] : YEL[2];
      for (let w = 0; w < 3; w++) {
        data[y * S + 38 + w] = w === 1 ? cL : WALL[0];
        data[y * S + 123 + w] = w === 1 ? cR : WALL[0];
      }
    }

    // Geometric diamond crown emblem (no text!)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m === 7 || m === 6) data[(30 + dy) * S + cx + dx] = archFlip ? YEL[3] : YEL[2];
        else if (m < 4) data[(30 + dy) * S + cx + dx] = PINK[archFlip ? 4 : 2];
      }
    }

    // Glowing triple-stepped alternating neon entrance archway!
    for (let y = 117; y <= 146; y++) {
      for (let dx = -23; dx <= 23; dx++) {
        const d = Math.hypot(dx / 23, (Math.min(y, 130) - 130) / 14.5);
        if (d > 1.0 && y < 130) continue;
        if (d > 0.80 || (y >= 130 && Math.abs(dx) >= 19)) {
          data[y * S + cx + dx] = archFlip ? PINK[4] : PINK[2];
        } else if (d > 0.60 || (y >= 130 && Math.abs(dx) >= 14)) {
          data[y * S + cx + dx] = archFlip ? CYAN[3] : YEL[3];
        } else {
          data[y * S + cx + dx] = y > 139 ? WALL[0] : WALL[1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_arcade_tower_hi;
},
function(){
const android_repair_lab_hi = (() => {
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
  const METAL = ["#202636","#3c4760","#647494","#94a4be","#c4d0e2"].map(hex);
  const CYAN = ["#0d5494","#1ea4ec","#66e0ff","#cbf6ff","#ffffff"].map(hex);
  const BAY = ["#131e34","#1e3150","#314f7c"].map(hex);
  const OUT_D = hex("#161528");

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
    // Rooftop cooling exhaust fan vent tower housing
    for (let y = 26; y <= 52; y++) {
      for (let x = 98; x <= 136; x++) {
        pset(x, y, rampC(METAL, clamp(y < 30 ? 0.90 : 0.72 - (x - 98) * 0.015, 0, 1), x, y));
      }
    }
    // Roof left compact cooling box & antenna mast
    for (let y = 35; y <= 52; y++) {
      for (let x = 35; x <= 65; x++) {
        if (y >= 40 && y <= 48 && x >= 41 && x <= 57 && (y % 3 === 0)) pset(x, y, METAL[0]);
        else pset(x, y, rampC(WHITE, clamp(y === 35 ? 0.96 : 0.72 - (x - 35) * 0.012, 0, 1), x, y));
      }
    }
    for (let y = 27; y <= 35; y++) { pset(44, y, METAL[3]); pset(45, y, METAL[2]); }
    commit();

    // Clean sleek white & cyan boxy android repair lab building
    for (let y = 51; y <= 137; y++) {
      for (let x = 23; x <= 141; x++) {
        if (y >= 58 && y <= 62) {
          pset(x, y, y <= 59 ? CYAN[2] : CYAN[1]);
          continue;
        }
        if (y === 127 || y === 128) {
          pset(x, y, CYAN[1]);
          continue;
        }
        let v = 0.84 - ((x - 23) / 118) * 0.34 - ((y - 51) / 86) * 0.14;
        if (y <= 55) v = 0.96;
        if (x <= 29) v += 0.10;
        if (x === 106 && y > 62 && y < 127) v = 0.22;
        if (x === 107 && y > 62 && y < 127) v += 0.08;
        pset(x, y, rampC(WHITE, clamp(v, 0, 1), x, y, 0.34));
      }
    }
    // Large front showroom bay steel frame bevel
    for (let y = 67; y <= 120; y++) {
      for (let x = 33; x <= 99; x++) {
        if (y <= 69 || y >= 118 || x <= 35 || x >= 97) pset(x, y, METAL[y <= 69 || x <= 35 ? 2 : 3]);
        else pset(x, y, BAY[0]);
      }
    }
    // Automated workshop sliding door on right wing
    for (let y = 92; y <= 130; y++) {
      for (let x = 113; x <= 131; x++) {
        if (y <= 94 || x <= 114 || x >= 130) pset(x, y, METAL[2]);
        else pset(x, y, x === 122 ? METAL[3] : BAY[0]);
      }
    }
    // Upper side lab slit panes
    for (let x = 113; x <= 131; x++) {
      pset(x, 72, CYAN[2]); pset(x, 73, CYAN[1]); pset(x, 74, CYAN[0]);
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const scanY = Math.round(93 + Math.sin(phase) * 21);
    const fanRot = (t / N) * Math.PI * 4;
    const blink = (t % 12) < 6;

    data.set(baseCol);

    // Spinning rooftop exhaust turbine blades inside circular vent
    const fcx = 117, fcy = 39;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        if (d >= 7.8) data[(fcy + dy) * S + fcx + dx] = METAL[1];
        else if (d < 2.4) data[(fcy + dy) * S + fcx + dx] = CYAN[2];
        else {
          const ang = Math.atan2(dy, dx) + fanRot;
          const blade = Math.sin(ang * 3) > 0.12;
          data[(fcy + dy) * S + fcx + dx] = blade ? METAL[4] : BAY[0];
        }
      }
    }
    // Antenna tip & door indicator beacon
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.1) data[(25 + dy) * S + 44 + dx] = blink ? CYAN[4] : CYAN[2];
    }
    for (let dx = -2; dx <= 2; dx++) data[88 * S + 122 + dx] = blink ? CYAN[4] : CYAN[1];

    // Inside large glass showroom bay: calibration gantry silhouette + sweeping cyan scan bar!
    for (let y = 70; y <= 117; y++) {
      for (let x = 36; x <= 96; x++) {
        const distY = Math.abs(y - scanY);
        const gantry = (Math.abs(x - 66) <= 2 && y >= 81 && y <= 113) ||
          (Math.abs(x - 66) <= 13 && Math.abs(y - 96) <= 2) ||
          (Math.abs(x - 66) <= 11 && (y === 83 || y === 112));
        const diag = Math.abs((x - 38) + (y - 71) - 24) < 3.5;

        if (distY <= 1) {
          data[y * S + x] = CYAN[4];
        } else if (distY <= 3) {
          data[y * S + x] = CYAN[3];
        } else if (distY <= 6 && bayer(x, y) < 0.65 - (distY - 3) * 0.16) {
          data[y * S + x] = CYAN[1];
        } else if (gantry) {
          data[y * S + x] = METAL[3];
        } else if (diag && y < 105) {
          data[y * S + x] = bayer(x, y) < 0.55 ? CYAN[2] : BAY[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return android_repair_lab_hi;
},
function(){
const cyber_data_fortress_hi = (() => {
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

  const OBS = ["#0d0d1a","#191c2c","#292e44","#3f4666","#5e6992","#8fa0c9"].map(hex);
  const BLUE = ["#0d3f7c","#1b82cf","#5ed0ff","#cbf6ff","#ffffff"].map(hex);
  const RED = ["#6a101d","#be2230","#ff5c62","#ffe0dc"].map(hex);
  const OUT_D = hex("#0b0a14");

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
    // Flanking heavy industrial cooling stacks (NO sky!)
    for (const sx of [34, 114]) {
      for (let y = 30; y <= 76; y++) {
        for (let x = sx; x <= sx + 15; x++) {
          let v = y <= 32 ? 0.92 : 0.72 - ((x - sx) / 15) * 0.52;
          if (y % 9 === 0 && x > sx + 1 && x < sx + 14) v = 0.08;
          pset(x, y, rampC(OBS, clamp(v, 0, 1), x, y));
        }
      }
    }
    commit();

    // Summit spire mast
    for (let y = 18; y <= 38; y++) { pset(cx - 1, y, OBS[4]); pset(cx, y, OBS[3]); pset(cx + 1, y, OBS[1]); }
    commit();

    // Massive brutalist obsidian trapezoidal monolith data fortress (NO panes!)
    for (let y = 36; y <= 147; y++) {
      const u = (y - 36) / 111;
      const hw = Math.round(29 + u * 30);
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.42 - (dx / hw) * 0.24 - u * 0.14;
        if (y <= 40) v = 0.88 - (dx / hw) * 0.16;
        else if (dx <= -hw + 7) v = 0.78 - (dx + hw) * 0.03;
        else if (dx >= hw - 8) v = 0.16;
        else if (Math.abs(dx) === hw - 16 && y > 48) v = 0.04;
        if (y === 68 || y === 103 || y === 131) v = dx < 0 ? 0.72 : 0.18;
        if (y === 69 || y === 104 || y === 132) v = 0.06;
        pset(cx + dx, y, rampC(OBS, clamp(v, 0, 1), cx + dx, y, 0.34));
      }
    }
    // Armored sealed vault bunker door slot at base center
    for (let y = 134; y <= 147; y++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (y <= 136 || Math.abs(dx) >= 10) pset(cx + dx, y, OBS[4]);
        else pset(cx + dx, y, OBS[1]);
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const redOn = (t % 12) < 6;
    const pulseWave = (t * 4) % 84;
    const cx = 82;

    data.set(baseCol);

    // Summit blinking red warning beacon with soft dithered halo
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (redOn) {
          if (d <= 2.4) data[(16 + dy) * S + cx + dx] = d < 1.1 ? RED[3] : RED[2];
          else if (d <= 5.0 && bayer(cx + dx, 16 + dy) < 0.55 - d * 0.08) data[(16 + dy) * S + cx + dx] = RED[1];
        } else if (d <= 2.2) {
          data[(16 + dy) * S + cx + dx] = RED[0];
        }
      }
    }

    // Vertical columns of glowing blue data slits pulsing downward top -> bottom!
    const cols = [-21, -7, 7, 21];
    cols.forEach((off, ci) => {
      const sx = cx + off;
      const w = (ci === 1 || ci === 2) ? 3 : 2;
      for (let y = 50; y <= 128; y++) {
        if (Math.abs(y - 68) <= 2 || Math.abs(y - 103) <= 2) continue;
        const dist = (((y - 50) + ci * 12 - pulseWave) % 84 + 84) % 84;
        let col = BLUE[0];
        if (dist < 6) col = BLUE[4];
        else if (dist < 16) col = BLUE[3];
        else if (dist < 28) col = BLUE[2];
        else if (dist < 42) col = BLUE[1];
        for (let k = 0; k < w; k++) {
          data[y * S + sx + k] = k === 1 && dist < 16 ? BLUE[4] : col;
        }
      }
    });

    // Vault status lock indicator
    for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
      data[(141 + dy) * S + cx + dx] = redOn ? RED[2] : BLUE[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_data_fortress_hi;
},
function(){
const space_warp_gate_hi = (() => {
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

  const SIL = ["#20273c","#3d4866","#667696","#95a6c2","#c2cfe2","#eaf0f8","#ffffff"].map(hex);
  const NAVY = ["#101836","#1b2b5c","#2b4588","#4468ba"].map(hex);
  const VORTEX = ["#1a0e42","#301a7e","#5630c8","#4078f0","#78ccff","#d8f8ff","#ffffff"].map(hex);
  const NODE = ["#143866","#288ee2","#76e0ff","#ffffff"].map(hex);
  const OUT_D = hex("#121124");

  const ringCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);
  const cx = 82, cy = 82;
  const R_in = 44, R_out = 61;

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
        if (partCol[i]) ringCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) ringCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function buildRing() {
    // Massive silver & navy circular warp gate frame ring!
    for (let dy = -64; dy <= 64; dy++) {
      for (let dx = -64; dx <= 64; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R_out || d < R_in - 1) continue;
        const ang = Math.atan2(dy, dx);
        const seg = Math.abs(Math.sin(ang * 6));
        if (d >= R_out - 5.2 || d <= R_in + 4.2) {
          const v = 0.72 - (dx / R_out) * 0.25 - (dy / R_out) * 0.34;
          pset(cx + dx, cy + dy, rampC(SIL, clamp(v, 0, 1), cx + dx, cy + dy));
        } else if (seg < 0.11) {
          pset(cx + dx, cy + dy, NAVY[0]);
        } else {
          const v = 0.56 - (dy / R_out) * 0.32 - (dx / R_out) * 0.18 + (d > 51 ? 0.18 : 0);
          pset(cx + dx, cy + dy, rampC(NAVY, clamp(v, 0, 1), cx + dx, cy + dy));
        }
      }
    }
    // 4 heavy bolted silver stabilization brackets around cardinal points
    for (const [bx, by] of [[cx, 19], [cx, 145], [19, cy], [145, cy]]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.abs(dx) === 6 && Math.abs(dy) === 6) continue;
          const v = 0.80 - (dx / 6) * 0.22 - (dy / 6) * 0.32;
          pset(bx + dx, by + dy, rampC(SIL, clamp(v, 0, 1), bx + dx, by + dy));
        }
      }
    }
    commit();
  }

  buildRing();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const activeNode = Math.floor(t / 6) % 6;
    data.fill(0);

    // Swirling blue-purple subspace warp vortex membrane inside ring (NO stars!)
    for (let dy = -R_in; dy <= R_in; dy++) {
      for (let dx = -R_in; dx <= R_in; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R_in) continue;
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin(ang * 4 + d * 0.19 - rot * 2);
        const swirl2 = Math.cos(ang * 2 - d * 0.11 + rot * 2);
        let v = 0.22 + Math.max(0, 1 - d / 16) * 0.78 + swirl * 0.28 + swirl2 * 0.12;
        if (d > R_in - 5) v += 0.22;
        data[(cy + dy) * S + cx + dx] = rampC(VORTEX, clamp(v, 0, 1), cx + dx, cy + dy, 0.44);
      }
    }

    // Blit pre-rendered metallic gate ring frame over vortex edge
    for (let i = 0; i < S * S; i++) {
      if (ringCol[i]) data[i] = ringCol[i];
    }

    // EXACTLY 6 glowing energy nodes around inner ring lighting up sequentially!
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const nx = Math.round(cx + Math.cos(a) * 46.5);
      const ny = Math.round(cy + Math.sin(a) * 46.5);
      const lit = i === activeNode || i === ((activeNode + 5) % 6);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.2) continue;
          if (d > 3.6) data[(ny + dy) * S + nx + dx] = SIL[0];
          else data[(ny + dy) * S + nx + dx] = lit ? rampC(NODE, clamp(1.0 - d * 0.2, 0, 1), nx + dx, ny + dy) : NODE[0];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return space_warp_gate_hi;
},
function(){
const sky_landing_pad_hi = (() => {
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

  const DECK = ["#1e2334","#363f57","#556280","#7b8aa8","#a8b7d0","#dbe4f2"].map(hex);
  const JET = ["#0d58ac","#229eec","#6edeff","#ccf6ff","#ffffff"].map(hex);
  const ORG = ["#7d3410","#df741c","#ffc44c","#fff3b8"].map(hex);
  const GLASS = ["#121f38","#264470","#5eaee6"].map(hex);
  const OUT_D = hex("#141626");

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
    // Thick gray octagonal hovering landing pad hull thickness
    for (let y = 83; y <= 104; y++) {
      const u = (y - 83) / 21;
      const hw = Math.round(62 - u * 9);
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.62 - (dx / hw) * 0.34 - u * 0.38;
        if (Math.abs(dx) === 34) v = 0.14;
        if (y === 94 && Math.abs(dx) % 16 === 0) v = 0.12;
        pset(cx + dx, y, rampC(DECK, clamp(v, 0, 1), cx + dx, y));
      }
    }
    // Flat octagonal upper landing deck with crisp landing ring (no letters!)
    for (let dy = -25; dy <= 23; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 9 ? 62 : Math.max(33, 62 - (ad - 9) * 2.1);
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const d = Math.hypot(dx / 35, dy / 14);
        if (d > 0.85 && d <= 1.0) pset(cx + dx, 80 + dy, DECK[5]);
        else if (d < 0.23) pset(cx + dx, 80 + dy, ORG[2]);
        else {
          let v = 0.64 - (dx / hw) * 0.20 - (dy / 25) * 0.16;
          if (ad >= 21 || Math.abs(dx) >= hw - 3) v = 0.84;
          pset(cx + dx, 80 + dy, rampC(DECK, clamp(v, 0, 1), cx + dx, 80 + dy));
        }
      }
    }
    // Underside propulsion cowling pods
    for (const [jx, jy] of [[48, 102], [82, 108], [116, 102]]) {
      for (let x = jx - 11; x <= jx + 11; x++) {
        const inner = Math.abs(x - jx) < 8;
        pset(x, jy, DECK[1]);
        pset(x, jy + 1, inner ? JET[2] : DECK[0]);
        pset(x, jy + 2, inner ? JET[3] : DECK[0]);
      }
    }
    commit();

    // Compact sleek air-traffic control booth on back-left deck edge
    for (let y = 35; y <= 65; y++) {
      for (let x = 31; x <= 57; x++) {
        let v = 0.88 - ((x - 31) / 26) * 0.44 - ((y - 35) / 30) * 0.18;
        if (y === 35) v = 0.98;
        pset(x, y, rampC(DECK, clamp(v, 0, 1), x, y));
      }
    }
    for (let y = 41; y <= 46; y++) {
      for (let x = 35; x <= 53; x++) {
        if (x === 44) continue;
        pset(x, y, y < 43 ? GLASS[2] : GLASS[0]);
      }
    }
    for (let y = 24; y <= 35; y++) pset(44, y, DECK[4]);
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 3.0);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const seq = Math.floor(t / 3) % 8;
    data.fill(0);

    // Pulsing blue hover propulsion jets underneath platform (NO sky!)
    const fl = 14 + Math.round(pulse * 10);
    for (const [jx, jy] of [[48, 105], [82, 111], [116, 105]]) {
      for (let j = 0; j < fl; j++) {
        const y = jy + bob + j;
        if (y >= S - 3) break;
        const frac = j / Math.max(1, fl - 1);
        const hw = Math.max(2, 9.5 * (1 - frac * 0.72));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const ad = Math.abs(dx) / hw;
          if (ad > 1) continue;
          const heat = (1 - frac * 0.82) * (1 - ad * ad * 0.72);
          if (heat < 0.3 && bayer(jx + dx, y) > heat * 2.5) continue;
          data[y * S + jx + dx] = rampC(JET, clamp(heat * 1.15, 0, 1), jx + dx, y, 0.48);
        }
      }
    }

    // Copy bobbed platform & booth
    for (let y = 0; y < S; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const c = baseCol[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }

    // Rooftop antenna beacon
    const bOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.1) data[(22 + bob + dy) * S + 44 + dx] = bOn ? ORG[Math.hypot(dx, dy) < 1 ? 3 : 2] : ORG[0];
    }

    // 8 sequential orange perimeter guide lamps racing around octagon rim!
    const lamps = [
      [30, 76], [46, 60], [82, 57], [118, 60],
      [134, 76], [120, 94], [82, 98], [44, 94]
    ];
    lamps.forEach(([lx, ly], i) => {
      const lit = i === seq || i === ((seq + 7) % 8);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx / 3, dy / 2);
          if (d > 1.05) continue;
          data[(ly + bob + dy) * S + lx + dx] = d > 0.72 ? DECK[0] : lit ? (d < 0.35 ? ORG[3] : ORG[2]) : ORG[0];
        }
      }
    });

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sky_landing_pad_hi;
},
function(){
const terra_weather_tower_hi = (() => {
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

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const TRIM = ["#252e44","#4c5978","#7f8fae"].map(hex);
  const CYAN = ["#0e5aa6","#20a6ec","#66e0ff","#cbf6ff","#ffffff"].map(hex);
  const CLOUD = ["#64ccf4","#a6ebff","#dcf9ff","#ffffff"].map(hex);
  const OUT_D = hex("#161628");

  const spireCol = new Uint32Array(S * S);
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

  function buildSpire() {
    const cx = 82;
    for (let y = 57; y <= 146; y++) {
      const u = (y - 57) / 89;
      let hw = Math.round(7 + Math.pow(u, 1.8) * 28);
      if (y >= 143) hw = 37;
      for (let dx = -hw; dx <= hw; dx++) {
        const f = (dx + hw) / (hw * 2);
        if (y === 89 || y === 114 || y === 134) {
          pset(cx + dx, y, TRIM[f < 0.5 ? 2 : 0]);
          pset(cx + dx, y + 1, TRIM[0]);
        } else if (y <= 76 && Math.abs(dx) <= 1) {
          pset(cx + dx, y, CYAN[2]);
        } else if (y >= 119 && y <= 141 && Math.abs(dx) >= hw - 7) {
          pset(cx + dx, y, rampC(TRIM, clamp(0.82 - f * 0.56, 0, 1), cx + dx, y));
        } else {
          pset(cx + dx, y, rampC(WHITE, clamp(0.98 - Math.pow(f, 1.25) * 0.66, 0, 1), cx + dx, y, 0.34));
        }
      }
    }
    commit(spireCol);
  }

  buildSpire();

  function drawCloudPuff(cx, cy, r, fade) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.hypot(dx / (r + 2.2), dy / Math.max(1, r));
        if (d > 1.0) continue;
        if (fade && bayer(cx + dx, cy + dy) > (1 - d * 0.6) * 0.68) continue;
        gset(cx + dx, cy + dy, dy < 0 && !fade ? CLOUD[3] : d < 0.6 ? CLOUD[2] : CLOUD[1]);
      }
    }
  }

  function drawTiltedRing(cx, cy, rx, ry, tiltSign, front, spin) {
    for (let dy = -ry - 12; dy <= ry + 12; dy++) {
      for (let dx = -rx - 5; dx <= rx + 5; dx++) {
        const lx = dx;
        const ly = dy - dx * 0.22 * tiltSign;
        if (front && ly < 0) continue;
        if (!front && ly >= 0) continue;
        const dOut = Math.hypot(lx / (rx + 3.5), ly / (ry + 3.5));
        const dIn = Math.hypot(lx / Math.max(1, rx - 3.8), ly / Math.max(1, ry - 3.8));
        if (dOut > 1.0 || dIn < 1.0) continue;
        const ang = Math.atan2(ly / ry, lx / rx) + spin;
        const dot = Math.sin(ang * 3) > 0.65;
        if (dot) pset(cx + dx, cy + dy, CYAN[3]);
        else pset(cx + dx, cy + dy, rampC(WHITE, clamp(0.84 - (ly / (ry + 4)) * 0.34 - (dx / (rx + 4)) * 0.22, 0, 1), cx + dx, cy + dy));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 82;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Expanding soft pale-cyan vapor cloud wisps drifting off weather core apex
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 6) % N) / N;
      const side = (i % 2 === 0) ? -1 : 1;
      const px = Math.round(cx + side * (10 + u * 36));
      const py = Math.round(39 - u * 23 + Math.sin(u * 4 + i) * 3.0);
      drawCloudPuff(px, py, u < 0.3 ? 4 : u < 0.7 ? 7 : 5, u > 0.52);
    }

    // Back halves of 3 rotating tilted rings encircling upper cyan core
    drawTiltedRing(cx, 48, 37, 10, 1, false, phase);
    drawTiltedRing(cx, 48, 30, 8.5, -1, false, -phase + 0.8);
    drawTiltedRing(cx, 48, 22, 14, 0.4, false, phase * 1.5);
    commit(bufCol);

    // Blit pre-rendered sleek white spire tower
    for (let i = 0; i < S * S; i++) if (spireCol[i]) bufCol[i] = spireCol[i];

    // Glowing cyan atmospheric control core orb atop spire
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 13.8) continue;
        const glow = clamp(1.0 - Math.pow(d / 13.8, 1.35) * 0.78 + pulse * 0.14, 0, 1);
        pset(cx + dx, 48 + dy, rampC(CYAN, glow, cx + dx, 48 + dy));
      }
    }
    commit(bufCol);

    // Front halves of all 3 rotating rings wrapping cleanly over glowing core
    drawTiltedRing(cx, 48, 37, 10, 1, true, phase);
    drawTiltedRing(cx, 48, 30, 8.5, -1, true, -phase + 0.8);
    drawTiltedRing(cx, 48, 22, 14, 0.4, true, phase * 1.5);
    commit(bufCol);

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terra_weather_tower_hi;
},
function(){
const asteroid_mining_rig_hi = (() => {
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

  const ROCK = ["#1e202b","#333645","#4f5368","#6d728a","#8d92aa","#aeb4ca"].map(hex);
  const YEL = ["#5a330a","#8e530e","#c07916","#e6a522","#fad042","#ffeb88"].map(hex);
  const BLUE = ["#122e5c","#1f569c","#388ee0","#7cc8ff","#d8f4ff"].map(hex);
  const SIL = ["#282e3f","#545e78","#8a96b2","#c6d2e4","#eef3fa"].map(hex);
  const LAMP = ["#80320e","#e06c1c","#ffb638","#fff2a8"].map(hex);
  const OUT_D = hex("#181320");
  const OUT_Y = hex("#361f0a");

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
  function commit(dst = baseCol) {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) dst[i] = partCol[i];
        else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) dst[i] = n === 2 ? OUT_Y : OUT_D;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, tag = 1, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          pset(x, y, rampC(ramp, clamp(0.62 - (x - px) / r * 0.25 - (y - py) / r * 0.28 + boost, 0, 1), x, y), tag);
        }
      }
    }
  }

  function buildBase() {
    // Craggy lumpy gray floating asteroid boulder mass at bottom (NO stars/bg!)
    const cx = 82, cy = 120;
    for (let dy = -27; dy <= 26; dy++) {
      for (let dx = -57; dx <= 57; dx++) {
        const ang = Math.atan2(dy, dx);
        const lumpy = 1.0 + 0.13 * Math.sin(ang * 5 + 0.6) + 0.08 * Math.cos(ang * 7 - 0.3);
        const d = Math.hypot(dx / 53, dy / 23.5) / lumpy;
        if (d > 1.0) continue;
        const n = snoise((cx + dx) * 0.16, (cy + dy) * 0.16);
        let v = 0.54 - (dy / 25) * 0.34 - (dx / 55) * 0.22 + (n - 0.5) * 0.38;
        // Crisp craters with lit lower rim
        for (const [crx, cry, crr] of [[-26, 4, 9], [24, -2, 7.5], [-4, 12, 6]]) {
          const cd = Math.hypot(dx - crx, dy - cry);
          if (cd < crr) v = cd < crr * 0.72 ? v - 0.34 : (dx - crx + dy - cry > 0 ? v + 0.28 : v - 0.22);
        }
        pset(cx + dx, cy + dy, rampC(ROCK, clamp(v, 0, 1), cx + dx, cy + dy, 0.45), 1);
      }
    }
    commit();

    // Twin blue cylindrical fuel storage tanks bolted onto right side of asteroid
    for (const tx of [107, 125]) {
      for (let y = 70; y <= 104; y++) {
        for (let dx = -7; dx <= 7; dx++) {
          const f = (dx + 7) / 14;
          if (y === 70 || y === 86 || y === 104) {
            pset(tx + dx, y, rampC(SIL, clamp(0.88 - f * 0.64, 0, 1), tx + dx, y), 1);
          } else {
            pset(tx + dx, y, rampC(BLUE, clamp(0.94 - Math.pow(f, 1.2) * 0.74, 0, 1), tx + dx, y), 1);
          }
        }
      }
    }
    commit();

    // Yellow steel lattice derrick truss tower anchored atop asteroid!
    capsule(48, 102, 66, 25, 3.2, YEL, 2, 0.08);
    capsule(98, 102, 80, 25, 3.2, YEL, 2, -0.10);
    for (const [y0, y1, x0L, x0R, x1L, x1R] of [
      [84, 102, 53, 93, 48, 98],
      [59, 84, 59, 87, 53, 93],
      [34, 59, 64, 82, 59, 87],
    ]) {
      capsule(x0L, y0, x0R, y0, 2.0, YEL, 2, 0.06);
      capsule(x0L, y0, x1R, y1, 1.3, YEL, 2, -0.06);
      capsule(x0R, y0, x1L, y1, 1.3, YEL, 2, 0.04);
    }
    // Top crane pulley cap
    for (let y = 21; y <= 27; y++) {
      for (let x = 62; x <= 84; x++) pset(x, y, rampC(YEL, 0.85 - (y - 21) * 0.1, x, y), 2);
    }
    commit();
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pump = Math.round(Math.sin((t / N) * Math.PI * 4) * 6.5);
    const lampOn = (t % 8) < 4;

    data.set(baseCol);
    partCol.fill(0); partTag.fill(0);

    // Top blinking orange warning lamp & halo
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (lampOn) {
          if (d <= 2.6) data[(18 + dy) * S + 73 + dx] = d < 1.2 ? LAMP[3] : LAMP[2];
          else if (d <= 5.0 && bayer(73 + dx, 18 + dy) < 0.52 - d * 0.08) data[(18 + dy) * S + 73 + dx] = LAMP[2];
        } else if (d <= 2.4) {
          data[(18 + dy) * S + 73 + dx] = LAMP[1];
        }
      }
    }

    // Heavy vertical drilling shaft plunging & pumping into asteroid rock!
    for (let y = 28 + pump; y <= 104; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        const f = (dx + 4) / 8;
        const groove = ((y - pump) % 8 < 2) ? -0.34 : 0;
        pset(73 + dx, y, rampC(SIL, clamp(0.88 - f * 0.62 + groove, 0, 1), 73 + dx, y), 1);
      }
    }
    // Yellow drill motor carriage sliding up/down shaft
    for (let y = 46 + pump; y <= 63 + pump; y++) {
      for (let x = 62; x <= 84; x++) {
        pset(x, y, rampC(YEL, clamp(0.90 - ((y - (46 + pump)) / 17) * 0.62 - (x > 76 ? 0.14 : 0), 0, 1), x, y), 2);
      }
    }
    commit(data);

    // Tiny excavation dust sparks popping around bore hole!
    if (pump > 2) {
      for (const [gx, gy, c] of [[63, 102, ROCK[4]], [83, 102, ROCK[4]], [66, 98, LAMP[3]], [80, 99, LAMP[2]]]) {
        if (!data[gy * S + gx]) data[gy * S + gx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return asteroid_mining_rig_hi;
},
function(){
const neon_cyber_diner_hi = (() => {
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

  const NAVY = ["#101222","#1e2340","#323b66","#4c598c"].map(hex);
  const SIL = ["#46526e","#7888a6","#aab8ce","#d4deee","#eef3fa","#ffffff"].map(hex);
  const PINK = ["#6e1244","#bd2274","#f74ca8","#ffa6dc","#ffebf7"].map(hex);
  const CYAN = ["#0d4e8c","#1e9ae2","#62dcff","#ccf6ff","#ffffff"].map(hex);
  const WARM = ["#7c3e12","#cc7a22","#ffb848","#ffe892","#fffbd4"].map(hex);
  const OUT_D = hex("#100f1f");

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
    // Rooftop exhaust hood vent pipe
    for (let y = 51; y <= 68; y++) {
      for (let x = 110; x <= 124; x++) {
        pset(x, y, rampC(SIL, clamp(y === 51 ? 0.98 : 0.88 - ((x - 110) / 14) * 0.62, 0, 1), x, y));
      }
    }
    // Roof AC unit on left
    for (let y = 57; y <= 68; y++) {
      for (let x = 38; x <= 62; x++) {
        if (y >= 61 && y <= 65 && x >= 42 && x <= 55 && (y % 2 === 0)) pset(x, y, NAVY[0]);
        else pset(x, y, rampC(SIL, clamp(y === 57 ? 0.96 : 0.68 - ((x - 38) / 24) * 0.44, 0, 1), x, y));
      }
    }
    commit();

    // Streamlined retro-futuristic silver & dark-navy metal diner building (NO text/people!)
    for (let y = 66; y <= 130; y++) {
      let xL = 18, xR = 146;
      if (y < 73) { const d = 73 - y; xL = 18 + d * 1.4; xR = 146 - d * 1.4; }
      else if (y > 124) { xL = 20; xR = 144; }
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y >= 115) {
          pset(x, y, rampC(NAVY, clamp(0.68 - ((y - 115) / 15) * 0.56 - (x > 110 ? 0.16 : 0), 0, 1), x, y));
        } else {
          let v = 0.92 - ((y - 66) / 49) * 0.44 - (x <= 25 || x >= 139 ? 0.24 : 0);
          if (y === 75 || y === 106) v = 0.98;
          if ((y === 76 || y === 107) && (x % 14 === 0)) v = 0.22;
          pset(x, y, rampC(SIL, clamp(v, 0, 1), x, y, 0.34));
        }
      }
    }

    // Wide horizontal warm-lit diner front glass bay (NO text/people!)
    for (let y = 92; y <= 112; y++) {
      for (let x = 29; x <= 110; x++) {
        if (y === 92 || y === 112 || x === 29 || x === 110 || Math.abs(x - 56) <= 1 || Math.abs(x - 83) <= 1) {
          pset(x, y, SIL[3]);
        } else if (y >= 106) {
          pset(x, y, NAVY[0]); // empty interior counter silhouette
        } else {
          let wv = 0.92 - ((y - 92) / 14) * 0.48;
          const diag = Math.abs((x - 31) + (y - 93) - 22);
          if (diag < 3.5 && y < 105) pset(x, y, SIL[5]);
          else pset(x, y, rampC(WARM, clamp(wv, 0, 1), x, y));
        }
      }
    }

    // Sleek chrome sliding diner entrance door at right end
    for (let y = 91; y <= 127; y++) {
      for (let x = 117; x <= 136; x++) {
        if (y <= 92 || x <= 118 || x >= 135) pset(x, y, SIL[4]);
        else if (y < 108) pset(x, y, rampC(WARM, clamp(0.75 - (y - 92) * 0.03, 0, 1), x, y));
        else pset(x, y, NAVY[0]);
      }
    }
    pset(126, 105, PINK[3]);
    pset(127, 105, PINK[3]);
    for (let x = 114; x <= 139; x++) { pset(x, 89, SIL[5]); pset(x, 90, SIL[3]); }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bandShift = Math.floor(t / 3) % 8;
    data.set(baseCol);

    // Rising white steam wisps curling gently out of rooftop exhaust vent!
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 4.8) % N) / N;
      const sx = 117 + Math.sin(u * Math.PI * 2 + i) * 5.5;
      const sy = 49 - u * 33;
      const r = u < 0.35 ? 4.5 : u < 0.7 ? 7.0 : 5.0;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy) / r;
          if (d > 1.0) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (py < 8 || px < 8 || px >= S - 8) continue;
          if (u > 0.56 && bayer(px, py) > (1 - u) * 2.1) continue;
          if (!data[py * S + px]) data[py * S + px] = dy < 0 && d < 0.7 ? SIL[5] : SIL[4];
        }
      }
    }

    // Double sequential pink & cyan neon tube bands wrapping roofline!
    for (let x = 20; x <= 144; x++) {
      const seg = Math.floor((x - 20) / 16);
      const pinkHot = (seg % 2 === 0) ? (bandShift < 4) : (bandShift >= 4);
      const cyanHot = !pinkHot;
      data[78 * S + x] = pinkHot ? PINK[4] : PINK[2];
      data[79 * S + x] = pinkHot ? PINK[3] : PINK[2];
      data[80 * S + x] = PINK[1];
      data[81 * S + x] = PINK[0];

      data[84 * S + x] = cyanHot ? CYAN[4] : CYAN[2];
      data[85 * S + x] = cyanHot ? CYAN[3] : CYAN[2];
      data[86 * S + x] = CYAN[1];
      data[87 * S + x] = CYAN[0];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_cyber_diner_hi;
},
function(){
const hydro_dome_tower_hi = (() => {
  const S = 164;
  const N = 30;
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

  const SIL = ["#262f44","#4c5978","#7b8aa8","#aebcd4","#dfe7f4","#ffffff"].map(hex);
  const GLASS = ["#121f38","#1f375e","#3c7bb4","#9ad8ff"].map(hex);
  const LEAF = ["#124624","#207a3c","#3eba50","#80ec70","#d2ffb0"].map(hex);
  const PURP = ["#561e92","#983ce0","#dc8eff","#fcebff"].map(hex);
  const ELEV = ["#b87818","#ffd868","#ffffff"].map(hex);
  const OUT_D = hex("#141426");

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
    // Rooftop silver glass dome crown cap (NO sky!)
    for (let dy = -14; dy <= 0; dy++) {
      const hw = Math.round(37 * Math.sqrt(Math.max(0, 1 - (dy / 14.5) * (dy / 14.5))));
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.88 - (dx / (hw || 1)) * 0.34 - (dy / -14) * -0.1;
        pset(cx + dx, 30 + dy, rampC(SIL, clamp(v, 0, 1), cx + dx, 30 + dy));
      }
    }
    // Tall cylindrical all-glass vertical hydroponic skyscraper shell
    for (let y = 30; y <= 135; y++) {
      for (let x = 45; x <= 119; x++) {
        if (x <= 47 || x >= 117) pset(x, y, SIL[x <= 47 ? 4 : 1]);
        else if (x <= 49 || x >= 115) pset(x, y, GLASS[2]);
        else pset(x, y, GLASS[0]);
      }
    }
    // Silver cylindrical base foundation plinth
    for (let y = 135; y <= 147; y++) {
      const hw = y >= 142 ? 41 : 39;
      for (let dx = -hw; dx <= hw; dx++) {
        const f = (dx + hw) / (hw * 2);
        let v = 0.88 - Math.pow(f, 1.2) * 0.62;
        if (y === 135) v = 0.96;
        if (y >= 142) v -= 0.14;
        pset(cx + dx, y, rampC(SIL, clamp(v, 0, 1), cx + dx, y));
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const litFloor = Math.floor(t / 6) % 5;
    const elevY = Math.round(82 + Math.sin(phase) * 42);
    const cx = 82;

    data.set(baseCol);

    // EXACTLY 5 stacked circular green hydroponic farm discs inside glass tower!
    for (let f = 0; f < 5; f++) {
      const fy = 124 - f * 20;
      const isLit = f === litFloor;
      const isWhiteGlow = (f % 2 === 1);
      // Circular silver-white disc slab
      for (let dx = -34; dx <= 34; dx++) {
        data[fy * S + cx + dx] = dx < 4 ? SIL[5] : SIL[3];
        data[(fy + 1) * S + cx + dx] = dx < 4 ? SIL[3] : SIL[2];
        data[(fy + 2) * S + cx + dx] = SIL[1];
      }
      // Lush leafy green circular farm crops on disc
      for (let dx = -30; dx <= 30; dx++) {
        if (Math.abs(dx) <= 6) continue;
        const mound = 4 + Math.round(Math.abs(Math.sin(dx * 0.34 + f * 0.9)) * 4.5);
        for (let dy = 1; dy <= mound; dy++) {
          let lv = clamp((dy / mound) * 0.85 + (isLit ? 0.18 : -0.14) - (dx / 35) * 0.18, 0, 1);
          data[(fy - dy) * S + cx + dx] = rampC(LEAF, lv, cx + dx, fy - dy);
        }
      }
      // Overhead grow-light strip alternating purple & white per floor!
      for (let dx = -28; dx <= 28; dx++) {
        if (Math.abs(dx) <= 6) continue;
        const col = isWhiteGlow ? (isLit ? SIL[5] : GLASS[3]) : (isLit ? PURP[3] : PURP[1]);
        data[(fy - 14) * S + cx + dx] = col;
        data[(fy - 13) * S + cx + dx] = isWhiteGlow ? (isLit ? GLASS[3] : GLASS[2]) : (isLit ? PURP[2] : PURP[0]);
      }
    }

    // Central transparent elevator shaft & smooth glowing vertical elevator car
    for (let y = 32; y <= 133; y++) {
      data[y * S + 77] = SIL[1];
      data[y * S + 87] = SIL[1];
      if (Math.abs(y - elevY) <= 5) {
        for (let x = 78; x <= 86; x++) {
          const inner = Math.abs(y - elevY) <= 3 && x >= 79 && x <= 85;
          data[y * S + x] = inner ? (Math.abs(y - elevY) <= 1 ? ELEV[2] : ELEV[1]) : ELEV[0];
        }
      } else {
        for (let x = 78; x <= 86; x++) data[y * S + x] = x === 82 ? GLASS[2] : GLASS[0];
      }
    }

    // Crisp vertical glass facade sheen streaks
    for (let y = 32; y <= 133; y++) {
      if ((y % 11) > 1) data[y * S + 52] = GLASS[3];
      if ((y % 11) > 2 && (y % 11) < 8) data[y * S + 53] = SIL[5];
      if ((y % 13) > 3) data[y * S + 111] = GLASS[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydro_dome_tower_hi;
}
]);
