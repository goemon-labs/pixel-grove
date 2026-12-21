window.pixelBatch("2391-16bit",[
function(){
const dotpattern_16bit = (() => {
  // ドットパターンパネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const BG_TOP = [18, 26, 56];
  const BG_BOT = [12, 18, 40];
  const DOT_DIM = [36, 108, 178];
  const DOT_MID = [74, 182, 242];
  const DOT_HI = [164, 232, 255];
  const DOT_PEAK = [248, 254, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Deep navy frameless square panel (x=7..60, y=7..60 -> 54x54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    const x0 = 7, y0 = 7, x1 = 60, y1 = 60;
    const count = 6;
    const pitch = 8.2;
    const startX = 13.5;
    const startY = 13.5;

    for (let y = y0; y <= y1; y++) {
      const vg = (y - y0) / (y1 - y0);
      const bg = mix(BG_TOP, BG_BOT, Math.floor(vg * 5) / 4);
      for (let x = x0; x <= x1; x++) {
        const o = (y * S + x) * 4;
        data[o] = bg[0]; data[o + 1] = bg[1]; data[o + 2] = bg[2]; data[o + 3] = 255;
      }
    }

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        const cx = startX + c * pitch;
        const cy = startY + r * pitch;
        // Diagonal wave sweeping top-left -> bottom-right
        const wave = 0.5 + 0.5 * Math.cos(ph - (r + c) * 0.62);
        const w = Math.pow(wave, 1.5);
        const rad = 1.45 + w * 1.45;
        const rr = Math.ceil(rad);
        const col = w > 0.72 ? mix(DOT_HI, DOT_PEAK, (w - 0.72) / 0.28)
                  : (w > 0.35 ? mix(DOT_MID, DOT_HI, (w - 0.35) / 0.37)
                  : mix(DOT_DIM, DOT_MID, w / 0.35));

        const ix = Math.round(cx), iy = Math.round(cy);
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > rad) continue;
            const px = ix + dx, py = iy + dy;
            if (px < x0 || px > x1 || py < y0 || py > y1) continue;
            let rgb = col;
            if (dx <= -0.5 && dy <= -0.5 && w > 0.45) rgb = DOT_PEAK;
            const o = (py * S + px) * 4;
            data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dotpattern_16bit;
},
function(){
const gridspace_16bit = (() => {
  // グリッド空間パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const SKY_TOP = [10, 14, 36];
  const SKY_MID = [18, 28, 72];
  const SKY_GLOW = [38, 86, 168];
  const FLOOR_FAR = [16, 30, 74];
  const FLOOR_NEAR = [8, 14, 34];
  const GRID_FAR = [62, 162, 232];
  const GRID_NEAR = [118, 224, 255];
  const HORIZON = [214, 248, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Deep indigo perspective grid square panel, frameless (x=7..60, y=7..60 -> 54x54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const scroll = (t / N) * 2; // 2 cycles per 48 frames
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    data.fill(0);

    const x0 = 7, y0 = 7, x1 = 60, y1 = 60;
    const hzY = 27;
    const vpX = 33.5;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let rgb;
        if (y < hzY) {
          const v = (y - y0) / (hzY - y0);
          const q = Math.floor(v * 5) / 4;
          rgb = v < 0.65 ? mix(SKY_TOP, SKY_MID, q) : mix(SKY_MID, SKY_GLOW, (v - 0.65) / 0.35 * (0.65 + 0.35 * pulse));
          // Subtle horizon light bloom pulsing near vanishing point
          const distVp = Math.hypot((x - vpX) * 0.65, (y - hzY) * 1.4);
          if (distVp < 16) {
            const g = (1 - distVp / 16) * (0.35 + 0.35 * pulse);
            rgb = mix(rgb, HORIZON, g);
          }
          // Subtle tiny stars in deep sky
          if (((x * 17 + y * 31) % 97 === 0) && y < hzY - 6) {
            rgb = [194, 218, 255];
          }
        } else if (y === hzY) {
          rgb = mix(GRID_NEAR, HORIZON, 0.5 + 0.5 * pulse);
        } else {
          // Perspective floor grid flowing continuously toward foreground
          const dy = y - hzY; // 1..33
          const depth = 33 / dy; // inf..1
          const vFloor = dy / 33;
          rgb = mix(FLOOR_FAR, FLOOR_NEAR, vFloor);

          // Perspective horizontal lines moving forward (smaller depth = nearer)
          const hzPhase = (depth * 1.25 - scroll) % 1;
          const hzDist = Math.min((hzPhase + 1) % 1, 1 - ((hzPhase + 1) % 1));
          const hzThick = 0.095 + vFloor * 0.06;

          // Radial converging vertical grid lines
          const worldX = (x - vpX) * (depth * 0.14);
          const vxPhase = ((worldX % 1) + 1) % 1;
          const vxDist = Math.min(vxPhase, 1 - vxPhase);
          const vxThick = 0.08 + (1 - vFloor) * 0.04;

          if (hzDist < hzThick || vxDist < vxThick) {
            const gCol = mix(GRID_FAR, GRID_NEAR, vFloor);
            rgb = gCol;
          }
          // Crisp bright horizon haze line right at top of floor
          if (dy <= 2) {
            rgb = mix(rgb, HORIZON, (3 - dy) * 0.16 * (0.7 + 0.3 * pulse));
          }
        }

        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gridspace_16bit;
},
function(){
const cybercircuit_16bit = (() => {
  // サイバー回路パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 18, 42],      // 1: deep navy PCB base
    [18, 28, 58],      // 2: subtle micro-grid trace texture
    // Teal-cyan orthogonal circuit traces
    [18, 86, 114],     // 3: trace dark edge
    [32, 168, 188],    // 4: trace mid cyan-teal
    [98, 232, 240],    // 5: trace bright highlight
    [238, 255, 255],   // 6: pure white signal pulse
    // Terminal circular pad rings
    [22, 118, 138],    // 7: pad rim dim
    [76, 224, 232],    // 8: pad rim lit
  ];

  const grid = new Uint8Array(S * S);

  // Build exact integer polyline paths for 3 orthogonal cyber circuit traces
  function expandPath(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i];
      const [tx, ty] = pts[i + 1];
      const dx = Math.sign(tx - x);
      const dy = Math.sign(ty - y);
      while (x !== tx || y !== ty) {
        out.push([x, y]);
        if (x !== tx) x += dx;
        else if (y !== ty) y += dy;
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  const paths = [
    expandPath([[7, 17], [24, 17], [24, 27], [39, 27], [39, 17], [51, 17]]),
    expandPath([[7, 36], [19, 36], [19, 44], [34, 44], [34, 34], [48, 34]]),
    expandPath([[19, 60], [19, 53], [44, 53], [44, 48], [52, 48]]),
  ];
  const terms = [
    [51, 17],
    [48, 34],
    [52, 48],
  ];

  // Background decorative dim traces
  const deco = [
    expandPath([[7, 25], [14, 25], [14, 12], [32, 12], [32, 7]]),
    expandPath([[60, 26], [53, 26], [53, 40], [60, 40]]),
    expandPath([[7, 50], [13, 50], [13, 56], [7, 56]]),
  ];

  function drawTracePx(x, y, c) {
    if (x < 7 || x > 60 || y < 7 || y > 60) return;
    grid[y * S + x] = c;
  }

  // Deep navy frameless square cyber circuit panel (x=7..60, y=7..60 -> 54x54px = 79.4% occ, no text!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Deep navy background with subtle tech micro-grid
    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        grid[y * S + x] = (x % 9 === 0 || y % 9 === 0) ? 2 : 1;
      }
    }

    // 2. Decorative dimmer edge traces
    for (const dp of deco) {
      for (const [x, y] of dp) drawTracePx(x, y, 3);
    }

    // 3. Three main teal-cyan circuit traces (2px wide for bold 16bit legibility!)
    for (let p = 0; p < 3; p++) {
      const path = paths[p];
      for (const [x, y] of path) {
        drawTracePx(x, y, 4);
        drawTracePx(x, y + 1, 3);
        drawTracePx(x + 1, y, 3);
      }
      // Subtle top highlight along main path
      for (const [x, y] of path) drawTracePx(x, y, 4);
    }

    // 4. White glowing signal pulses racing sequentially across the 3 traces!
    const segLen = 16; // each trace active for 16 frames
    const activeIdx = Math.floor(t / segLen) % 3;
    const localU = (t % segLen) / segLen;

    for (let p = 0; p < 3; p++) {
      const path = paths[p];
      const len = path.length;
      let padLit = 0;

      if (p === activeIdx) {
        const head = Math.floor(localU * (len + 10));
        for (let k = 12; k >= 0; k--) {
          const i = head - k;
          if (i < 0 || i >= len) continue;
          const [px, py] = path[i];
          const col = k <= 2 ? 6 : (k <= 6 ? 5 : 4);
          drawTracePx(px, py, col);
          if (k <= 4) {
            drawTracePx(px + 1, py, col === 6 ? 6 : 5);
            drawTracePx(px, py + 1, col === 6 ? 6 : 5);
          }
        }
        if (head >= len - 2) padLit = 1;
      } else if (p === (activeIdx + 2) % 3 && localU < 0.35) {
        // Brief afterglow on just-reached terminal!
        padLit = 1 - localU / 0.35;
      }

      // 5. Circular via terminal pad at end of trace
      const [tx, ty] = terms[p];
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.3) {
            let c;
            if (d <= 1.3) c = padLit > 0.3 ? 6 : 1;
            else if (padLit > 0.5) c = d <= 2.3 ? 6 : 8;
            else if (padLit > 0.15) c = 8;
            else c = d <= 2.2 ? 4 : 7;
            drawTracePx(tx + dx, ty + dy, c);
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cybercircuit_16bit;
},
function(){
const starrypanel_16bit = (() => {
  // 星空パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const SKY_BANDS = [
    [10, 14, 34],
    [14, 20, 48],
    [18, 28, 64],
    [24, 38, 82],
    [32, 50, 102],
  ];
  const WHITE = [255, 255, 255];
  const ICE = [184, 224, 255];
  const GOLD = [255, 218, 92];
  const GOLD_DIM = [194, 152, 62];
  const STAR_DIM = [118, 142, 188];

  // Curated mix of large/small white & golden stars inside x=7..60, y=7..60
  const STARS = [
    { x: 16, y: 15, big: 2, gold: true, p: 0.0 },
    { x: 42, y: 13, big: 1, gold: false, p: 0.25 },
    { x: 28, y: 24, big: 1, gold: false, p: 0.55 },
    { x: 52, y: 28, big: 2, gold: false, p: 0.15 },
    { x: 14, y: 38, big: 1, gold: true, p: 0.72 },
    { x: 36, y: 40, big: 2, gold: true, p: 0.42 },
    { x: 48, y: 49, big: 1, gold: false, p: 0.85 },
    { x: 22, y: 52, big: 1, gold: false, p: 0.12 },
    // Small crisp dust stars
    { x: 11, y: 26, big: 0, gold: false, p: 0.3 },
    { x: 23, y: 12, big: 0, gold: false, p: 0.6 },
    { x: 33, y: 16, big: 0, gold: true, p: 0.1 },
    { x: 47, y: 21, big: 0, gold: false, p: 0.48 },
    { x: 56, y: 17, big: 0, gold: false, p: 0.8 },
    { x: 20, y: 31, big: 0, gold: false, p: 0.9 },
    { x: 41, y: 31, big: 0, gold: false, p: 0.22 },
    { x: 56, y: 40, big: 0, gold: true, p: 0.5 },
    { x: 12, y: 50, big: 0, gold: false, p: 0.35 },
    { x: 31, y: 56, big: 0, gold: false, p: 0.65 },
    { x: 54, y: 55, big: 0, gold: false, p: 0.05 },
  ];

  function putPx(x, y, rgb) {
    if (x < 7 || x > 60 || y < 7 || y > 60) return;
    const o = (y * S + x) * 4;
    data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
  }

  // Deep midnight-navy frameless square starry sky panel (x=7..60, y=7..60 -> 54x54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.fill(0);

    // Banded 16bit night sky gradient with subtle dithering
    for (let y = 7; y <= 60; y++) {
      const f = (y - 7) / 53 * (SKY_BANDS.length - 1);
      const bi = Math.min(SKY_BANDS.length - 2, Math.floor(f));
      const frac = f - bi;
      for (let x = 7; x <= 60; x++) {
        const useNext = frac > 0.7 || (frac > 0.3 && ((x + y) & 1) === 0);
        putPx(x, y, SKY_BANDS[useNext ? bi + 1 : bi]);
      }
    }

    // Alternating gently twinkling white & golden stars
    for (const st of STARS) {
      const tw = 0.5 + 0.5 * Math.cos((u + st.p) * Math.PI * 2);
      const bright = tw > 0.55;
      const peak = tw > 0.85;
      const core = st.gold ? (peak ? WHITE : (bright ? GOLD : GOLD_DIM)) : (bright ? WHITE : ICE);
      const arm = st.gold ? GOLD_DIM : STAR_DIM;

      if (st.big === 0) {
        putPx(st.x, st.y, bright ? core : STAR_DIM);
      } else if (st.big === 1) {
        putPx(st.x, st.y, core);
        if (bright) {
          putPx(st.x - 1, st.y, arm); putPx(st.x + 1, st.y, arm);
          putPx(st.x, st.y - 1, arm); putPx(st.x, st.y + 1, arm);
        }
      } else {
        putPx(st.x, st.y, peak ? WHITE : core);
        putPx(st.x - 1, st.y, core); putPx(st.x + 1, st.y, core);
        putPx(st.x, st.y - 1, core); putPx(st.x, st.y + 1, core);
        if (bright) {
          putPx(st.x - 2, st.y, arm); putPx(st.x + 2, st.y, arm);
          putPx(st.x, st.y - 2, arm); putPx(st.x, st.y + 2, arm);
        }
      }
    }

    // Small white shooting star streaking briskly top-right -> bottom-left!
    // Offset so frame=0 shows the shooting star gracefully mid-flight!
    const su = (u + 0.16) % 1;
    if (su < 0.42) {
      const p = su / 0.42;
      const hx = Math.round(57 - p * 44);
      const hy = Math.round(12 + p * 38);
      for (let k = 12; k >= 0; k--) {
        const tx = Math.round(hx + k * 0.92);
        const ty = Math.round(hy - k * 0.80);
        const col = k <= 2 ? WHITE : (k <= 6 ? ICE : STAR_DIM);
        putPx(tx, ty, col);
        if (k <= 1) {
          putPx(tx + 1, ty, WHITE);
          putPx(tx, ty + 1, ICE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starrypanel_16bit;
},
function(){
const hexmesh_16bit = (() => {
  // 六角格子パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const CELL_BASE = [18, 34, 68];
  const CELL_LIT = [62, 134, 206];
  const WALL_BASE = [44, 118, 178];
  const WALL_LIT = [174, 232, 255];
  const PEAK = [242, 252, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Exact pointy-top honeycomb distance to nearest hex border + hex center distance
  const R = 7.4;
  const wHex = Math.sqrt(3) * R;
  const hHex = 1.5 * R;

  function nearestHex(px, py) {
    const cx = px - 33.5;
    const cy = py - 33.5;
    let bestD = Infinity;
    let bestCx = 0, bestCy = 0;
    const row0 = Math.round(cy / hHex);
    for (let r = row0 - 1; r <= row0 + 1; r++) {
      const hy = r * hHex;
      const off = (r & 1) ? wHex * 0.5 : 0;
      const col0 = Math.round((cx - off) / wHex);
      for (let c = col0 - 1; c <= col0 + 1; c++) {
        const hx = c * wHex + off;
        const d = Math.hypot(cx - hx, cy - hy);
        if (d < bestD) {
          bestD = d;
          bestCx = hx;
          bestCy = hy;
        }
      }
    }
    // Distance to flat hex edge (approximated via max dot onto 3 hex normals)
    const lx = Math.abs(cx - bestCx);
    const ly = Math.abs(cy - bestCy);
    const apothem = R * 0.866;
    const edgeDist = apothem - Math.max(lx, lx * 0.5 + ly * 0.866);
    const centerDist = Math.hypot(bestCx, bestCy);
    return { edgeDist, centerDist };
  }

  // Frameless dark-blue square honeycomb panel with outward ripple (x=7..60, y=7..60 -> 54x54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Continuous radial ripple expanding outward from center!
    const rippleR = ((t / N) * 44);
    data.fill(0);

    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        const info = nearestHex(x, y);
        const isWall = info.edgeDist < 1.05;

        // Smooth repeating ring wave outward from center
        let dr = Math.abs(info.centerDist - rippleR);
        dr = Math.min(dr, Math.abs(info.centerDist - (rippleR - 44)));
        dr = Math.min(dr, Math.abs(info.centerDist - (rippleR + 44)));
        const glow = dr < 9.5 ? Math.cos((dr / 9.5) * Math.PI * 0.5) : 0;

        let rgb;
        if (isWall) {
          rgb = glow > 0.65 ? PEAK : mix(WALL_BASE, WALL_LIT, glow);
        } else {
          rgb = mix(CELL_BASE, CELL_LIT, glow * 0.72);
        }

        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hexmesh_16bit;
},
function(){
const datarain_16bit = (() => {
  // データ光流パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const BG = [8, 12, 24];
  const BG_STRIPE = [12, 18, 32];
  const WHITE = [242, 255, 248];
  const G_STEPS = [
    [16, 72, 48],
    [28, 138, 82],
    [62, 218, 126],
    [148, 255, 184],
  ];
  const C_STEPS = [
    [16, 68, 108],
    [28, 138, 188],
    [72, 212, 242],
    [172, 244, 255],
  ];

  // 9 columns spanning x=9..57 (each droplet 3x3px, pitch 5.5px), varied exact-integer speeds for seamless 48f loop!
  const COLS = [
    { x: 9,  speed: 2, offset: 3,  cyan: false, tail: 6 },
    { x: 15, speed: 1, offset: 14, cyan: true,  tail: 7 },
    { x: 21, speed: 3, offset: 8,  cyan: false, tail: 5 },
    { x: 27, speed: 2, offset: 22, cyan: true,  tail: 6 },
    { x: 33, speed: 1, offset: 5,  cyan: false, tail: 7 },
    { x: 39, speed: 3, offset: 17, cyan: false, tail: 5 },
    { x: 45, speed: 2, offset: 11, cyan: true,  tail: 6 },
    { x: 51, speed: 1, offset: 20, cyan: true,  tail: 6 },
    { x: 56, speed: 2, offset: 0,  cyan: false, tail: 5 },
  ];

  function putBlock(bx, by, rgb) {
    for (let dy = 0; dy < 3; dy++) {
      const y = by + dy;
      if (y < 7 || y > 60) continue;
      for (let dx = 0; dx < 3; dx++) {
        const x = bx + dx;
        if (x < 7 || x > 60) continue;
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
  }

  // Obsidian-navy frameless square data rain panel (x=7..60, y=7..60 -> 54x54px = 79.4% occ, NO text!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        const bg = (x % 6 === 0) ? BG_STRIPE : BG;
        const o = (y * S + x) * 4;
        data[o] = bg[0]; data[o + 1] = bg[1]; data[o + 2] = bg[2]; data[o + 3] = 255;
      }
    }

    // Falling square light droplets (12 vertical rows x 4.5px? Exact 12 slots -> 12*4 = 48 matches N=48!)
    const slots = 16; // wraps seamlessly because speed is integer (1, 2, 3) and 48 % 16 === 0!
    for (const col of COLS) {
      const steps = col.cyan ? C_STEPS : G_STEPS;
      const headSlot = ((col.offset + (t * col.speed) / 3) % slots + slots) % slots;
      const headIdx = Math.floor(headSlot);

      for (let k = col.tail; k >= 0; k--) {
        const s = (headIdx - k + slots) % slots;
        const py = 7 + s * 4 - 4;
        let rgb;
        if (k === 0) {
          rgb = WHITE;
        } else {
          const idx = Math.max(0, Math.min(3, Math.floor((1 - k / col.tail) * 4)));
          rgb = steps[idx];
        }
        putBlock(col.x, py, rgb);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return datarain_16bit;
},
function(){
const neonhorizon_16bit = (() => {
  // ネオン地平線パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const SKY_TOP = [20, 14, 48];
  const SKY_MID = [56, 22, 86];
  const SKY_HZ = [148, 44, 118];
  const FLOOR_FAR = [24, 12, 52];
  const FLOOR_NEAR = [10, 10, 28];
  const GRID_CYAN = [72, 224, 248];
  const GRID_BRIGHT = [184, 248, 255];
  const SUN_TOP = [255, 228, 124];
  const SUN_MID = [255, 134, 96];
  const SUN_BOT = [228, 62, 118];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Frameless square synthwave neon horizon panel (x=7..60, y=7..60 -> 54x54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const scroll = (t / N) * 2;
    data.fill(0);

    const x0 = 7, y0 = 7, x1 = 60, y1 = 60;
    const hzY = 35;
    const sunCx = 33.5, sunCy = 27.5, sunR = 13.8;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let rgb;
        if (y < hzY) {
          // Purple-navy night sky banded toward magenta horizon
          const v = (y - y0) / (hzY - y0);
          rgb = v < 0.55 ? mix(SKY_TOP, SKY_MID, v / 0.55) : mix(SKY_MID, SKY_HZ, (v - 0.55) / 0.45);
          // Crisp tiny stars high in violet sky
          if (((x * 19 + y * 29) % 73 === 0) && y < hzY - 12) {
            rgb = [236, 224, 255];
          }

          // Striped peach-orange retro sun disc!
          const d = Math.hypot(x - sunCx, y - sunCy);
          if (d <= sunR) {
            const sv = (y - (sunCy - sunR)) / (sunR * 2); // 0 top .. 1 bottom
            // Horizontal cutout stripes shimmering subtly near bottom half of sun!
            const waveOffset = Math.sin(ph) * 0.7;
            const stripeMod = ((y + waveOffset) % 3.6 + 3.6) % 3.6;
            const cutWidth = sv > 0.48 ? (sv - 0.48) * 3.1 : 0;
            if (stripeMod >= cutWidth) {
              rgb = sv < 0.5 ? mix(SUN_TOP, SUN_MID, sv / 0.5) : mix(SUN_MID, SUN_BOT, (sv - 0.5) / 0.5);
            }
          }
        } else if (y === hzY) {
          rgb = GRID_BRIGHT;
        } else {
          // Perspective cyan grid floor rushing continuously toward viewer!
          const dy = y - hzY; // 1..25
          const depth = 25 / dy;
          const vf = dy / 25;
          rgb = mix(FLOOR_FAR, FLOOR_NEAR, vf);

          const hPhase = ((depth * 1.15 - scroll) % 1 + 1) % 1;
          const hDist = Math.min(hPhase, 1 - hPhase);
          const vWorld = (x - sunCx) * (depth * 0.14);
          const vPhase = ((vWorld % 1) + 1) % 1;
          const vDist = Math.min(vPhase, 1 - vPhase);

          if (hDist < 0.11 + vf * 0.06 || vDist < 0.09) {
            rgb = dy < 5 ? GRID_BRIGHT : GRID_CYAN;
          }
        }

        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neonhorizon_16bit;
},
function(){
const radargrid_16bit = (() => {
  // レーダー網パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [8, 28, 18];
  const BG_DK = [10, 36, 22];
  const BG_MID = [16, 56, 34];
  const GRID_LN = [36, 134, 72];
  const BEAM = [118, 255, 152];
  const BEAM_HEAD = [226, 255, 234];
  const BLIP_HOT = [255, 255, 255];
  const BLIP_GLOW = [96, 255, 146];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Two small target blips inside the circular green radar disc
  const BLIPS = [
    { x: 44, y: 23, ang: Math.atan2(23 - 33.5, 44 - 33.5) },
    { x: 22, y: 42, ang: Math.atan2(42 - 33.5, 22 - 33.5) },
  ];

  // Circular deep-green radar scope panel (diameter 55px -> 80.9% occ, NO text!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAng = -Math.PI * 0.4 + (t / N) * Math.PI * 2; // rotates smoothly clockwise
    data.fill(0);

    const cx = 33.5, cy = 33.5;
    const R = 26.8;

    for (let y = 5; y <= 62; y++) {
      for (let x = 5; x <= 62; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 0.8) continue;

        let rgb;
        if (d > R - 0.5) {
          rgb = K_OUT;
        } else {
          rgb = d < R * 0.65 ? BG_MID : BG_DK;

          // Trailing phosphor green sweep sector wedge behind clockwise beam!
          const a = Math.atan2(dy, dx);
          let delta = sweepAng - a;
          while (delta < 0) delta += Math.PI * 2;
          while (delta >= Math.PI * 2) delta -= Math.PI * 2;
          if (delta < 1.25) {
            const fade = Math.pow(1 - delta / 1.25, 1.8);
            rgb = mix(rgb, BEAM, fade * 0.55);
          }

          // Concentric crisp radar rings + crosshairs
          if (Math.abs(d - 9) < 0.7 || Math.abs(d - 18) < 0.7 || Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6) {
            rgb = mix(rgb, GRID_LN, 0.9);
          }

          // Crisp bright green leading sweep line!
          if (delta < 0.065) {
            rgb = delta < 0.025 ? BEAM_HEAD : BEAM;
          }

          // Center anchor dot
          if (d < 2.0) rgb = BEAM;
        }

        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    // Two small blip dots lighting bright white-lime right after sweep beam passes & fading gently!
    for (const bp of BLIPS) {
      let delta = sweepAng - bp.ang;
      while (delta < 0) delta += Math.PI * 2;
      while (delta >= Math.PI * 2) delta -= Math.PI * 2;
      const life = Math.max(0, 1 - delta / (Math.PI * 1.45));
      if (life <= 0.05) continue;

      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.6 + life) continue;
          const px = bp.x + dx, py = bp.y + dy;
          if (Math.hypot(px - cx, py - cy) >= R - 1) continue;
          const o = (py * S + px) * 4;
          const bg = [data[o], data[o + 1], data[o + 2]];
          const col = d <= 1.2 ? mix(bg, BLIP_HOT, Math.min(1, life * 1.4))
                               : mix(bg, BLIP_GLOW, life * 0.75);
          data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return radargrid_16bit;
},
function(){
const pixelclouds_16bit = (() => {
  // 青空雲パネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const SKY_BANDS = [
    [62, 152, 232],
    [88, 178, 246],
    [122, 202, 255],
    [164, 224, 255],
  ];
  const CL_HI = [255, 255, 255];
  const CL_MID = [234, 244, 255];
  const CL_SHAD = [184, 208, 238];

  const W_TILE = 54; // panel spans x=7..60 (54px), y=7..60 (54px) -> 79.4% occ

  // 3 stepped pixel clouds of distinct sizes with clean parallax speeds wrapping mod 48 frames!
  // Wrap period span = 72px so clouds enter/exit cleanly off-edge without popping!
  const WRAP = 72;
  function drawSteppedCloud(baseX, baseY, scale, mask) {
    // 16bit stepped cumulus cloud made of crisp integer puffs
    const puffs = mask === 0
      ? [[0, 2, 14, 5], [3, 0, 8, 5]]                                     // small distant
      : mask === 1
      ? [[0, 3, 20, 6], [4, 0, 12, 6], [10, 2, 7, 5]]                     // medium mid
      : [[0, 5, 26, 7], [4, 1, 16, 7], [11, -1, 10, 6], [18, 3, 7, 5]];   // large foreground

    for (const [px, py, w, h] of puffs) {
      const rw = Math.round(w * scale);
      const rh = Math.round(h * scale);
      for (let dy = 0; dy < rh; dy++) {
        const y = baseY + py + dy;
        if (y < 7 || y > 60) continue;
        for (let dx = 0; dx < rw; dx++) {
          // Soft stepped 1px rounded corner trim
          if ((dy === 0 || dy === rh - 1) && (dx === 0 || dx === rw - 1)) continue;
          const x = baseX + px + dx;
          if (x < 7 || x > 60) continue;
          let rgb = CL_MID;
          if (dy <= 1) rgb = CL_HI;
          else if (dy >= rh - 2) rgb = CL_SHAD;
          const o = (y * S + x) * 4;
          data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
        }
      }
    }
  }

  // Clear frameless square sky panel with 3 parallax stepped clouds drifting left -> right!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Clear sky-blue banded gradient (16bit crisp!)
    for (let y = 7; y <= 60; y++) {
      const f = (y - 7) / 53 * (SKY_BANDS.length - 1);
      const bi = Math.min(SKY_BANDS.length - 2, Math.floor(f));
      const frac = f - bi;
      for (let x = 7; x <= 60; x++) {
        const useNext = frac > 0.72 || (frac > 0.32 && ((x + y) & 1) === 0);
        const rgb = SKY_BANDS[useNext ? bi + 1 : bi];
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    // Parallax exact integer wraps (1x, 2x, 3x revolutions across N=48!)
    const s1 = (t / N) * WRAP;             // slow distant small cloud
    const s2 = ((t * 2) / N) * WRAP;       // medium mid cloud
    const s3 = ((t * 3) / N) * WRAP;       // faster large foreground cloud

    // Draw back -> front, tiled twice for seamless left<->right edge crossing
    const drawWrap = (startOff, y, scale, kind) => {
      const raw = (startOff % WRAP);
      for (const shift of [-WRAP, 0, WRAP]) {
        const x = Math.round(raw + shift);
        if (x + 32 >= 7 && x <= 60) {
          drawSteppedCloud(x, y, scale, kind);
        }
      }
    };

    drawWrap(18 + s1, 15, 1.0, 0);
    drawWrap(44 + s2, 29, 1.0, 1);
    drawWrap(10 + s3, 42, 1.0, 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pixelclouds_16bit;
},
function(){
const prismwave_16bit = (() => {
  // 光波グラデパネル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Four layered aurora / prism wave bands: deep indigo-violet -> blue-purple -> aqua -> pastel pink!
  const TOP_BG = [34, 24, 82];
  const LAYERS = [
    { base: [86, 56, 178],  hi: [152, 128, 244], baseY: 18, amp: 4.5, freq: 0.14, speed: 1, ph0: 0.4 },
    { base: [42, 128, 224], hi: [122, 208, 255], baseY: 29, amp: 5.0, freq: 0.12, speed: 2, ph0: 1.6 },
    { base: [46, 202, 226], hi: [176, 248, 255], baseY: 40, amp: 4.8, freq: 0.15, speed: 1, ph0: 2.9 },
    { base: [242, 138, 188], hi: [255, 220, 238], baseY: 51, amp: 4.2, freq: 0.13, speed: 2, ph0: 4.1 },
  ];
  const WHITE = [255, 255, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Frameless square prism light-wave gradient panel (x=7..60, y=7..60 -> 54x54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    // Precompute crest y for all 4 layers moving gently rightward (-ph * speed)
    const ys = LAYERS.map(l => {
      const arr = new Float32Array(S);
      for (let x = 7; x <= 60; x++) {
        arr[x] = l.baseY + Math.sin(x * l.freq - ph * l.speed + l.ph0) * l.amp
                         + Math.cos(x * 0.08 + ph) * 1.4;
      }
      return arr;
    });

    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        let rgb = TOP_BG;
        // Subtle shimmering vertical light streak sweeping rightward
        const streak = 0.5 + 0.5 * Math.cos(x * 0.16 - ph * 2 + y * 0.05);

        for (let i = 0; i < LAYERS.length; i++) {
          const ly = ys[i][x];
          if (y >= ly) {
            const dist = y - ly;
            const lay = LAYERS[i];
            if (dist < 1.35) {
              // Glowing bright crest ribbon along each wave surface!
              rgb = streak > 0.72 ? WHITE : lay.hi;
            } else if (dist < 3.6) {
              rgb = mix(lay.hi, lay.base, (dist - 1.35) / 2.25);
            } else {
              const deep = Math.min(1, (dist - 3.6) / 14);
              rgb = mix(lay.base, [Math.max(12, lay.base[0] - 32), Math.max(14, lay.base[1] - 28), Math.max(24, lay.base[2] - 24)], deep * 0.55);
              if (streak > 0.85) rgb = mix(rgb, lay.hi, 0.28);
            }
          }
        }

        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prismwave_16bit;
}
]);
