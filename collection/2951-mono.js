window.pixelBatch("2951-mono",[
function(){
const burette_mono = (() => {
  // ビュレット　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function rect(x0, y0, x1, y1, v) {
    for (let y = y0 | 0; y <= (y1 | 0); y++) {
      for (let x = x0 | 0; x <= (x1 | 0); x++) px(x, y, v);
    }
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }
  function applyOutline(thick) {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            (thick >= 2 && (grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
             grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]))) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 78;
    const turn = pulse(t, 4, 12, 24, 34);
    const liqTop = 48 + Math.round(turn * 4.5);

    // Flared glass top rim (y: 14..21)
    for (let y = 14; y <= 21; y++) {
      const rim = Math.hypot((y - 16.5) / 4.2, 0);
      const hw = y < 17 ? 20 : y === 17 ? 19 : 17 - (y - 17);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        const innerOval = Math.hypot(dx / 13.5, (y - 15.5) / 2.2);
        if (innerOval <= 1.0 && y <= 17) {
          bPx(x, y, y === 14 ? 11 : (dx > 3 ? 8 : 5));
        } else if (y === 14 || y === 21 || Math.abs(dx) >= hw - 1) {
          px(x, y, 2);
        } else if (dx < -4 && dx > -12) {
          px(x, y, 1);
        } else {
          bPx(x, y, dx > 6 ? 7.5 : 1.5);
        }
      }
    }

    // Main vertical graduated glass cylinder (x: cx-13..cx+13, y: 20..88)
    for (let y = 20; y <= 88; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const dx = x - cx;
        const nx = dx / 13;
        if (Math.abs(dx) >= 12) {
          px(x, y, 2);
          continue;
        }
        if (y >= liqTop) {
          // Blue titration liquid inside glass column (rich engraved Bayer shade)
          if (y === liqTop || y === liqTop + 1) {
            px(x, y, Math.abs(dx) < 8 ? 1 : 2);
          } else if (y === liqTop + 2) {
            px(x, y, dx > 5 ? 2 : 1);
          } else {
            let dens = 7.4 + nx * 4.2;
            if (nx > -0.74 && nx < -0.36) dens = 0.0; // crisp white vertical glass reflection
            else if (nx >= -0.36 && nx < -0.18) dens = 2.5;
            else if (nx > 0.65) dens = 12.5;
            if (y === liqTop + 4 && dx >= -6 && dx <= -3) dens = 0.0;
            bPx(x, y, clamp(dens, 0, 15));
          }
        } else {
          // Clear airy upper glass barrel with bright reflection strip
          let dens = nx > 0.62 ? 5.5 : nx > 0.35 ? 1.8 : 0.0;
          if (nx >= -0.74 && nx <= -0.38) dens = 0.0;
          if (dx === -11) dens = 3.0;
          bPx(x, y, dens);
        }
      }
    }
    // Delicate inner meniscus arc right at liquid top
    for (let x = cx - 10; x <= cx + 10; x++) {
      const dx = x - cx;
      const my = liqTop + (Math.abs(dx) > 7 ? -1 : 0);
      px(x, my, Math.abs(dx) > 8 ? 2 : 2);
      px(x, my + 1, 1);
    }

    // Crisp horizontal graduation ticks along right-center glass face (no numbers)
    for (let y = 26; y <= 84; y += 5) {
      const idx = ((y - 26) / 5) | 0;
      const xStart = (idx % 2 === 0) ? cx - 2 : cx + 2;
      for (let x = xStart; x <= cx + 10; x++) {
        px(x, y, 2);
      }
    }

    // Tapered glass neck above stopcock (y: 89..95)
    for (let y = 89; y <= 95; y++) {
      const hw = Math.round(13 - (y - 88) * 0.9);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        if (Math.abs(dx) >= hw - 1) px(x, y, 2);
        else bPx(x, y, dx < -2 ? 1.2 : dx > 2 ? 10.5 : 6.5);
      }
    }

    // Blue stopcock housing (y: 96..109) with dark engraved bevel shading
    for (let y = 96; y <= 109; y++) {
      const hw = (y === 96 || y === 109) ? 11 : 13;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        if (y === 96 || y === 109 || Math.abs(dx) === hw) {
          px(x, y, 2);
        } else {
          let dens = 8.0 + (dx / hw) * 3.8 + (y > 104 ? 2.5 : 0);
          if (y <= 99 && dx < 4) dens = 1.8; // top specular ridge
          bPx(x, y, clamp(dens, 0, 15));
        }
      }
    }

    // Left stub collar on valve
    for (let y = 99; y <= 106; y++) {
      for (let x = cx - 19; x <= cx - 14; x++) {
        if (y === 99 || y === 106 || x === cx - 19) px(x, y, 2);
        else bPx(x, y, y <= 101 ? 1.5 : y >= 104 ? 11 : 6.5);
      }
    }

    // Right paddle handle rotating smoothly downward as valve opens
    const tilt = Math.round(turn * 7);
    const hLen = 22;
    for (let i = 1; i <= hLen; i++) {
      const hx = cx + 13 + i;
      const hy = 102 + Math.round((i / hLen) * tilt);
      const halfT = i > 10 ? 5 : 3;
      for (let dy = -halfT; dy <= halfT; dy++) {
        const y = hy + dy;
        if (dy === -halfT || dy === halfT || i === hLen) {
          px(hx, y, 2);
        } else {
          const dens = dy < -1 && i > 11 ? 1.0 : dy > 1 ? 11.5 : 6.5;
          bPx(hx, y, dens);
        }
      }
    }

    // Center valve plug pin rotating notch
    for (let y = 98; y <= 107; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const d = Math.hypot(x - cx, y - 102.5);
        if (d > 5.0) continue;
        if (d > 3.6) px(x, y, 2);
        else bPx(x, y, x < cx && y < 102 ? 0.5 : 9.0);
      }
    }
    if (turn > 0.35) {
      rect(cx - 1, 99, cx + 1, 105, 1);
      px(cx, 102, 2);
    } else {
      rect(cx - 3, 102, cx + 3, 103, 1);
      px(cx, 102, 2);
    }

    // Slender glass nozzle tip below stopcock (y: 110..126)
    for (let y = 110; y <= 126; y++) {
      const hw = Math.max(2, Math.round(9 - (y - 109) * 0.42));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        if (Math.abs(dx) === hw) px(x, y, 2);
        else bPx(x, y, dx < 0 ? 1.0 : dx > 1 ? 9.5 : 5.0);
      }
    }
    px(cx - 1, 126, 1);
    px(cx, 126, 2);
    px(cx + 1, 126, 2);

    // Droplet forming, falling, and popping cleanly inside bottom margin
    if (t <= 32) {
      let dy = 128;
      let mode = "hang";
      if (t < 4) mode = "tiny";
      else if (t < 15) {
        dy = 128 + Math.round(Math.max(0, t - 7) * 0.55);
        mode = "hang";
      } else if (t < 26) {
        const u = (t - 15) / 11;
        dy = 132 + Math.round(u * u * 10);
        mode = "fall";
      } else {
        mode = "pop";
      }

      if (mode === "tiny") {
        for (let y = 127; y <= 130; y++) {
          for (let x = cx - 2; x <= cx + 2; x++) {
            if (Math.hypot(x - cx, y - 128.2) <= 2.1) {
              px(x, y, (x === cx - 1 && y === 128) ? 1 : 2);
            }
          }
        }
      } else if (mode === "hang" || mode === "fall") {
        const cy = Math.min(138, dy + 2);
        // Teardrop crown
        for (let y = cy - 6; y <= cy + 4; y++) {
          const u = (y - (cy - 6)) / 10;
          const r = u < 0.65 ? u * 7.2 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.65) / 0.35, 2))) * 4.7;
          for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const dx = x - cx;
            if (Math.abs(dx) >= r - 0.6) px(x, y, 2);
            else if (dx >= -2 && dx <= -1 && y >= cy - 1 && y <= cy + 1) px(x, y, 1);
            else bPx(x, y, dx > 1 ? 8.5 : 2.0);
          }
        }
        px(cx - 1, cy - 1, 1);
        px(cx - 1, cy, 1);
      } else {
        const p = t - 26;
        if (p < 5) {
          px(cx - 4 - p * 2, 139, 2); px(cx - 3 - p * 2, 139, 1);
          px(cx + 4 + p * 2, 139, 2); px(cx + 3 + p * 2, 139, 1);
          px(cx - 1, 136 - p, 2); px(cx, 136 - p, 1); px(cx + 1, 136 - p, 2);
        }
      }
    }

    applyOutline(2);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return burette_mono;
},
function(){
const distiller_mono = (() => {
  // 蒸留フラスコ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function disc(cx, cy, r, fn) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) fn(x, y, Math.sqrt(dx * dx + dy * dy), dx, dy);
      }
    }
  }
  function segTube(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    const len = Math.sqrt(len2);
    const nx = -vy / len, ny = vx / len;
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const k = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (k < -0.02 || k > 1.02) continue;
        const d = (x - x0) * nx + (y - y0) * ny;
        if (Math.abs(d) <= r) fn(x, y, clamp(k, 0, 1), d, r);
      }
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const fx = 50, fy = 95, fr = 32;
    const wavePhase = (t / N) * Math.PI * 2;
    const pulseK = ((t / N) * 1.4) % 1;

    // 1. Diagonal glass side arm tube from flask neck to condenser tip
    segTube(56, 44, 134, 99, 4.8, (x, y, k, d, r) => {
      if (Math.abs(d) > r - 1.2) px(x, y, 2);
      else if (d < -1.0) px(x, y, 1);
      else bPx(x, y, d > 1.8 ? 8.5 : 2.5);
    });

    // 2. Outer glass cooling jacket along condenser diagonal
    segTube(75, 58, 121, 90, 11.2, (x, y, k, d, r) => {
      if (Math.abs(d) > r - 1.3) px(x, y, 2);
      else if (d < -5.8) px(x, y, 1); // crisp top glass sheen
      else if (d > 5.5) bPx(x, y, 8.8);
      else if (d > 3.2) bPx(x, y, 4.5);
      else bPx(x, y, 1.5);
    });
    // Inner vapor/condensate conduit running through cooling jacket
    segTube(72, 56, 124, 92, 3.8, (x, y, k, d, r) => {
      if (Math.abs(d) > r - 0.9) px(x, y, 2);
      else if (k > 0.65) bPx(x, y, d < 0 ? 3.5 : 9.0);
      else if (Math.abs(k - pulseK) < 0.14) px(x, y, 1);
      else bPx(x, y, d < 0 ? 0.5 : 5.0);
    });
    // End ring collars on jacket
    segTube(70, 66, 82, 50, 1.3, (x, y) => px(x, y, 2));
    segTube(115, 98, 127, 82, 1.3, (x, y) => px(x, y, 2));
    // Lower & upper water inlet/outlet stubs
    segTube(78, 69, 86, 77, 2.6, (x, y, k, d, r) => px(x, y, Math.abs(d) > r - 0.8 ? 2 : (d < 0 ? 1 : 2)));
    segTube(117, 78, 111, 70, 2.6, (x, y, k, d, r) => px(x, y, Math.abs(d) > r - 0.8 ? 2 : (d < 0 ? 1 : 2)));

    // Bent downward glass spout at condenser end
    segTube(132, 97, 137, 102, 3.4, (x, y, k, d, r) => px(x, y, Math.abs(d) > r - 1 ? 2 : (d < 0 ? 1 : 2)));
    for (let y = 100; y <= 111; y++) {
      for (let x = 134; x <= 140; x++) {
        if (x === 134 || x === 140) px(x, y, 2);
        else bPx(x, y, x < 137 ? 1.5 : 8.5);
      }
    }

    // 3. Vertical glass flask neck (y: 31..68)
    for (let y = 31; y <= 68; y++) {
      for (let x = fx - 9; x <= fx + 9; x++) {
        const dx = x - fx;
        if (Math.abs(dx) >= 8) px(x, y, 2);
        else if (dx >= -6 && dx <= -3) px(x, y, 1);
        else bPx(x, y, dx > 4 ? 7.0 : 1.4);
      }
    }
    // Cork stopper with engraved woodcut vertical hatching
    for (let y = 17; y <= 31; y++) {
      const hw = y < 22 ? 11 : y < 27 ? 10 : 9;
      for (let x = fx - hw; x <= fx + hw; x++) {
        const dx = x - fx;
        if (y === 17 || y === 31 || Math.abs(dx) === hw) px(x, y, 2);
        else {
          let dens = 4.2 + (dx / hw) * 4.5 + (y > 26 ? 2.5 : 0);
          if (((x * 3 + y) % 7) === 0 && dx > -4) dens += 3.5;
          if (y <= 21 && dx < 0) dens = 1.0;
          bPx(x, y, clamp(dens, 0, 15));
        }
      }
    }
    // Flared glass rim lip around stopper
    for (let x = fx - 12; x <= fx + 12; x++) {
      px(x, 31, 2); px(x, 32, Math.abs(x - fx) > 9 ? 2 : 1); px(x, 33, 2);
    }

    // 4. Round-bottom glass flask bulb
    for (let y = fy - fr; y <= fy + fr; y++) {
      for (let x = fx - fr; x <= fx + fr; x++) {
        const dx = x - fx, dy = y - fy;
        const dist = Math.hypot(dx, dy);
        if (dist > fr) continue;
        if (dist > fr - 1.5 && !(dy < -fr + 4 && Math.abs(dx) < 8)) {
          px(x, y, 2);
          continue;
        }
        const wave = Math.sin(dx * 0.14 + wavePhase * 2) * 3.0;
        const liqY = fy + 2 + wave;
        if (y >= liqY && dist < fr - 1.5) {
          // Animated blue boiling liquid in bottom half (engraved Bayer shading)
          if (Math.abs(y - liqY) < 2.2) {
            px(x, y, y < liqY ? 2 : 1);
          } else {
            let dens = 8.4 + (dx / fr) * 3.6 + (dy / fr) * 2.4;
            if (dist > fr - 5.5 && dy > 4) dens += 3.2;
            // Bright curved liquid reflection band on left
            if (dx >= -23 && dx <= -14 && dy >= 7 && dy <= 21 && dist < fr - 4.5) dens = 0.0;
            if (dx >= -14 && dx <= -10 && dy >= 9 && dy <= 16) dens = 2.0;
            bPx(x, y, clamp(dens, 0, 15));
          }
        } else {
          // Clear glass upper dome
          let dens = dx > 12 ? 5.2 : dx > 5 ? 1.8 : 0.0;
          if (dist > fr - 4.0 && dx > 4) dens = 8.0;
          bPx(x, y, dens);
        }
      }
    }

    // Crisp white specular curved highlight arc on upper-left flask bulb
    for (let a = 3.28; a <= 4.18; a += 0.05) {
      for (let r = fr - 9; r <= fr - 5.5; r += 0.8) {
        px(Math.round(fx + Math.cos(a) * r), Math.round(fy + Math.sin(a) * r), 1);
      }
    }
    // Delicate black inner framing tick next to highlight
    for (let a = 3.4; a <= 4.0; a += 0.08) {
      px(Math.round(fx + Math.cos(a) * (fr - 11)), Math.round(fy + Math.sin(a) * (fr - 11)), 2);
    }

    // Rising boiling bubbles inside liquid
    for (let b = 0; b < 3; b++) {
      const p = ((t / N) + b * 0.33) % 1;
      const bx = fx - 11 + b * 11 + Math.sin(p * 6 + b) * 2.5;
      const by = fy + 24 - p * 20;
      if (by > fy + 5) {
        disc(bx, by, 3.0, (x, y, d) => px(x, y, d > 1.8 ? 2 : 1));
      }
    }

    // Rising white vapor puffs inside flask neck & side-arm mouth
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i * 0.25) % 1;
      let vx, vy;
      if (p < 0.65) {
        const u = p / 0.65;
        vx = fx + Math.sin(u * Math.PI * 2 + i) * 3.5;
        vy = fy - 5 - u * 45;
      } else {
        const u = (p - 0.65) / 0.35;
        vx = fx + u * 23;
        vy = 45 + u * 15;
      }
      const r = p > 0.78 ? 3.2 : 4.6;
      disc(vx, vy, r, (x, y, d) => {
        if (d > r - 1.0) bPx(x, y, 8.5);
        else px(x, y, 1);
      });
    }

    // Single falling condensate droplet from spout (x=137, y: 112..135)
    if (t >= 4 && t <= 38) {
      if (t < 30) {
        let dy = 113;
        if (t < 14) dy = 113 + Math.round(((t - 4) / 10) * 3);
        else {
          const u = (t - 14) / 16;
          dy = 116 + Math.round(u * u * 19);
        }
        const cy = Math.min(134, dy);
        for (let y = cy - 5; y <= cy + 4; y++) {
          const u = (y - (cy - 5)) / 9;
          const r = u < 0.65 ? u * 6.5 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.65) / 0.35, 2))) * 4.2;
          for (let x = Math.floor(137 - r); x <= Math.ceil(137 + r); x++) {
            const dx = x - 137;
            if (Math.abs(dx) >= r - 0.6) px(x, y, 2);
            else if (dx <= 0 && y >= cy - 1 && y <= cy + 1) px(x, y, 1);
            else bPx(x, y, dx > 1 ? 8.5 : 2.0);
          }
        }
      } else if (t < 35) {
        const p = t - 30;
        px(137 - p * 2, 134, 2); px(138 - p * 2, 134, 1);
        px(137 + p * 2, 134, 2); px(136 + p * 2, 134, 1);
        px(137, 131 - p, 1); px(137, 130 - p, 2);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return distiller_mono;
},
function(){
const magnifyinglens_mono = (() => {
  // 凸レンズ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function drawBeam(x0, y0, x1, y1, halfW, bright) {
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len, ny = vx / len;
    const steps = Math.ceil(len * 1.4);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const mx = x0 + vx * k;
      const my = y0 + vy * k;
      for (let d = -halfW; d <= halfW; d += 0.5) {
        const bx = Math.round(mx + nx * d);
        const by = Math.round(my + ny * d);
        const ad = Math.abs(d);
        if (ad >= halfW - 1.0) px(bx, by, 2);
        else if (bright && ((s % 16) < 4)) px(bx, by, 1);
        else px(bx, by, ad < halfW - 1.9 ? 1 : (bright ? 1 : 2));
      }
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 69, cy = 78;
    const focusX = 128, focusY = 78;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(phase); // peaks at frame 0

    const ys = [43, 78, 113];
    // 1. Incoming 3 parallel white rays with crisp black borders
    for (const y of ys) {
      drawBeam(14, y, cx - 9, y, 3.2, pulse > 0.6);
      // Sliding bright pulse glint along each incoming ray
      const bx = 18 + ((t * 4 + y) % (cx - 32));
      for (let dx = -3; dx <= 3; dx++) {
        px(bx + dx, y - 4, 2); px(bx + dx, y + 4, 2);
        px(bx + dx, y - 3, 1); px(bx + dx, y + 3, 1);
      }
    }

    // 2. Converging rays leaving lens toward right focal point
    for (const y of ys) {
      drawBeam(cx + 8, y, focusX, focusY, pulse > 0.5 ? 3.2 : 2.6, pulse > 0.45);
    }

    // 3. Thick double-convex glass lens (vertical almond silhouette)
    const halfH = 56;
    for (let y = cy - halfH; y <= cy + halfH; y++) {
      const dy = (y - cy) / halfH;
      const halfW = Math.max(0, Math.round(20.5 * (1 - dy * dy)));
      for (let x = cx - halfW; x <= cx + halfW; x++) {
        const dx = halfW > 0 ? (x - cx) / halfW : 0;
        if (Math.abs(x - cx) >= halfW - 1.5 || Math.abs(dy) > 0.96) {
          px(x, y, 2);
          continue;
        }
        let dens = 2.0 + (dx + 0.25) * 4.5;
        if (dx < -0.25 && dy < 0.35) dens = 0.5;
        if (dx > 0.45) dens += 3.0;
        // Bold crisp diagonal engraving glass sheen streaks
        if (dx >= -0.64 && dx <= -0.22 && dy >= -0.66 && dy <= -0.04) dens = 0.0;
        if (dx >= -0.58 && dx <= -0.34 && dy >= 0.16 && dy <= 0.46) dens = 0.0;
        if (dx > 0.72 && Math.abs(dy) < 0.7) dens = 9.0;
        // Subtle inner white beams passing horizontally through glass
        for (const ry of ys) {
          const dBeam = Math.abs(y - ry);
          if (dBeam <= 3.0 && Math.abs(x - cx) < halfW - 2) {
            dens = dBeam < 2.0 ? 0.0 : 4.5;
          }
        }
        bPx(x, y, clamp(dens, 0, 15));
      }
    }

    // 4. Heavy black frame bezel caps holding top & bottom of convex lens
    for (const side of [-1, 1]) {
      const yBase = cy + side * 51;
      for (let dy = 0; dy <= 9; dy++) {
        const y = yBase + side * dy;
        const hw = dy > 6 ? 7 : dy > 4 ? 9 : 12;
        for (let x = cx - hw; x <= cx + hw; x++) {
          if (dy === 0 || dy === 9 || Math.abs(x - cx) >= hw - 1) px(x, y, 2);
          else {
            const dens = x < cx - 3 ? 6.5 : x < cx + 3 ? 11.0 : 14.5;
            bPx(x, y, dens);
          }
        }
      }
    }
    // Thin side rim collars curving down into black mounts
    for (let y = cy - 50; y <= cy + 50; y++) {
      const dy = (y - cy) / halfH;
      if (Math.abs(dy) <= 0.68) continue;
      const halfW = Math.round(20.5 * (1 - dy * dy));
      px(cx - halfW - 2, y, 2); px(cx - halfW - 1, y, 2);
      px(cx + halfW + 1, y, 2); px(cx + halfW + 2, y, 2);
    }

    // 5. Starburst glowing focal point at (focusX, focusY)
    const rCore = Math.round(4 + pulse * 4);
    const rSpoke = Math.round(8 + pulse * 10);
    // Crisp black halo rays framing pure white spikes
    for (let d = 1; d <= rSpoke; d++) {
      const w = d < rSpoke * 0.45 ? 2 : 1;
      for (let k = -w; k <= w; k++) {
        px(focusX + d, focusY + k, Math.abs(k) === w ? 2 : 1);
        px(focusX - d, focusY + k, Math.abs(k) === w ? 2 : 1);
        px(focusX + k, focusY + d, Math.abs(k) === w ? 2 : 1);
        px(focusX + k, focusY - d, Math.abs(k) === w ? 2 : 1);
      }
      if (d <= Math.round(rSpoke * 0.68)) {
        px(focusX + d, focusY + d, 1); px(focusX - d, focusY - d, 1);
        px(focusX + d, focusY - d, 1); px(focusX - d, focusY + d, 1);
        if (d < rSpoke * 0.42) {
          px(focusX + d + 1, focusY + d, 2); px(focusX - d - 1, focusY - d, 2);
          px(focusX + d + 1, focusY - d, 2); px(focusX - d - 1, focusY + d, 2);
        }
      }
    }
    for (let dy = -rCore - 2; dy <= rCore + 2; dy++) {
      for (let dx = -rCore - 2; dx <= rCore + 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rCore + 1.5 && d >= rCore - 0.2) px(focusX + dx, focusY + dy, 2);
        else if (d < rCore - 0.2) px(focusX + dx, focusY + dy, 1);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magnifyinglens_mono;
},
function(){
const pendulumwave_mono = (() => {
  // 単振り子　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const pivX = 78, pivY = 34;
    const armLen = 79;
    const angle = 0.62 * Math.cos((t / N) * Math.PI * 2);
    const bobX = Math.round(pivX + Math.sin(angle) * armLen);
    const bobY = Math.round(pivY + Math.cos(angle) * armLen);

    // Subtle faint dashed reference arc showing full swing path
    for (let a = -0.58; a <= 0.58; a += 0.08) {
      const ax = Math.round(pivX + Math.sin(a) * armLen);
      const ay = Math.round(pivY + Math.cos(a) * armLen);
      if (Math.hypot(ax - bobX, ay - bobY) > 22) {
        if ((Math.round(a * 25) & 1) === 0) px(ax, ay, 2);
      }
    }

    // Fine taut steel pendulum string
    const steps = Math.max(Math.abs(bobX - pivX), Math.abs(bobY - pivY), 1);
    for (let s = 0; s <= steps; s++) {
      const sx = Math.round(pivX + (bobX - pivX) * (s / steps));
      const sy = Math.round(pivY + (bobY - pivY) * (s / steps));
      px(sx, sy, 2);
      px(sx + 1, sy, 2);
    }

    // Overhead silver support beam (floating lab rig, no floor)
    for (let y = 17; y <= 25; y++) {
      for (let x = 28; x <= 128; x++) {
        if (y === 17 || y === 25) px(x, y, 2);
        else if (y <= 19) px(x, y, 1);
        else if (y === 20) bPx(x, y, x < 64 ? 0.5 : 3.2);
        else if (y === 21 || y === 22) bPx(x, y, 5.5);
        else bPx(x, y, 10.5);
      }
    }
    // Chunky silver end caps
    for (const ex of [24, 127]) {
      for (let y = 14; y <= 28; y++) {
        for (let x = ex; x <= ex + 5; x++) {
          if (y === 14 || y === 28 || x === ex || x === ex + 5) px(x, y, 2);
          else bPx(x, y, y < 18 ? 0.5 : (x > ex + 2 ? 9.5 : 3.5));
        }
      }
    }

    // Vertical hanger stem & bolted pivot collar
    for (let y = 25; y <= 36; y++) {
      for (let x = pivX - 5; x <= pivX + 5; x++) {
        if (Math.abs(x - pivX) === 5) px(x, y, 2);
        else bPx(x, y, x < pivX - 1 ? 0.8 : x > pivX + 2 ? 9.5 : 4.2);
      }
    }
    for (let y = 30; y <= 38; y++) {
      for (let x = pivX - 8; x <= pivX + 8; x++) {
        if (y === 30 || y === 38 || Math.abs(x - pivX) === 8) px(x, y, 2);
        else bPx(x, y, y < 33 && x < pivX + 2 ? 1.0 : y > 35 ? 11.0 : 5.5);
      }
    }
    // Pivot bolt circle
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.6) px(pivX + dx, 34 + dy, d > 1.5 ? 2 : 1);
      }
    }

    // Brass eyelet loop attaching string to golden bob
    const eyeX = Math.round(pivX + Math.sin(angle) * (armLen - 22));
    const eyeY = Math.round(pivY + Math.cos(angle) * (armLen - 22));
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.0 && d >= 1.6) px(eyeX + dx, eyeY + dy, dx < 0 && dy < 0 ? 1 : 2);
      }
    }

    // Polished spherical golden bob with engraved woodcut Bayer shading
    const r = 19.0;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 2.2) {
          px(bobX + dx, bobY + dy, 2);
          continue;
        }
        const lx = dx + 6.8 - Math.sin(angle) * 2.5;
        const ly = dy + 7.2;
        const ld = Math.hypot(lx, ly);
        let dens = (ld / (r * 1.45)) * 12.2;
        // Reflected bright bounce crescent on lower-right edge
        if (d > r - 4.4 && d < r - 2.3 && dx > 6 && dy > 6) dens = 3.2;
        // Pure white crisp specular glint disc + secondary crescent
        if (ld < 4.5) dens = 0.0;
        else if (ld < 7.2 && dx < 0 && dy < 0) dens = 1.2;
        bPx(bobX + dx, bobY + dy, clamp(dens, 0, 14.5));
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pendulumwave_mono;
},
function(){
const spacestation_mono = (() => {
  // 宇宙ステーション　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const angle = -0.14 + 0.09 * Math.sin(phase);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const bobY = Math.round(Math.sin(phase) * 3.0);
    const shinePos = -78 + ((t * 3.8) % 172);
    const cx = 78, cy = 78 + bobY;
    const beaconOn = (t % 24) < 10;

    for (let sy = 4; sy < S - 4; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 4; sx < S - 4; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const ax = Math.abs(lx);
        const ay = Math.abs(ly);
        const bx = bRow[sx & 3];
        let v = 0;

        // 1. Main horizontal central truss bar
        if (ax <= 55 && ay <= 4.8) {
          if (ay > 3.6) v = 2;
          else if ((Math.floor(lx + 60) % 9) === 0 || (Math.floor(lx + ly + 80) % 9) === 0) v = 2;
          else v = bx < (ly < 0 ? 2.5 : 8.5) ? 2 : 1;
        }

        // 2. Four large navy solar wings (2 left, 2 right)
        const isOuter = ax >= 40.5 && ax <= 55.0;
        const isInner = ax >= 23.5 && ax <= 37.5;
        if ((isOuter || isInner) && ay >= 8.5 && ay <= 48.0) {
          const border = (isOuter && (ax < 42.0 || ax > 53.5)) ||
                         (isInner && (ax < 25.0 || ax > 36.0)) ||
                         ay < 10.2 || ay > 46.3;
          if (border) {
            v = 2;
          } else {
            const cellX = Math.abs(((ax % 6.8) - 3.4)) > 2.8;
            const cellY = Math.abs(((ay % 8.4) - 4.2)) > 3.5;
            const sheenD = (lx * 0.85 + ly * 0.65) - shinePos;
            if (cellX || cellY) {
              v = (sheenD > -4 && sheenD < 4) ? 1 : 2;
            } else if (sheenD > -3.2 && sheenD < 3.2) {
              v = 1; // bright crisp moving specular band
            } else if (sheenD > -8.0 && sheenD < 8.0) {
              v = bx < 3.5 ? 2 : 1;
            } else {
              // Dark solar cell engraved tone (slightly lighter on upper panels)
              v = bx < (ly < 0 ? 9.5 : 12.2) ? 2 : 1;
            }
          }
        }

        // 3. White cylindrical vertical spine module
        if (ax <= 10.5 && ay <= 31.0) {
          if (ax > 9.0 || Math.abs(ay - 10.5) < 1.2 || ay > 29.0) {
            v = 2;
          } else {
            const nx = lx / 10.5;
            const dens = nx < -0.35 ? 0.0 : nx < 0.2 ? 1.5 : nx < 0.58 ? 4.8 : 9.2;
            v = bx < dens ? 2 : 1;
          }
        }

        // 4. White cylindrical horizontal pressurized core tube
        if (ay <= 9.8 && ax <= 24.0) {
          if (ay > 8.4 || Math.abs(ax - 10.2) < 1.2 || ax > 22.4) {
            v = 2;
          } else {
            const ny = ly / 9.8;
            const dens = ny < -0.35 ? 0.0 : ny < 0.2 ? 1.5 : ny < 0.6 ? 5.0 : 9.5;
            v = bx < dens ? 2 : 1;
            // Central dark porthole cupola with crisp glint
            const wd = Math.hypot(lx, ly + 0.5);
            if (wd < 4.2) {
              if (wd > 2.8) v = 2;
              else v = (lx < 0.5 && ly < 0) ? 1 : 2;
            }
          }
        }

        // 5. Top and bottom docking adapter caps
        if (ax <= 6.8 && ay > 30.0 && ay <= 37.5) {
          if (ax > 5.4 || ay > 36.0) v = 2;
          else v = bx < (lx < 0 ? 1.5 : 8.5) ? 2 : 1;
        }

        // 6. Blinking beacon dome at top adapter
        const bd = Math.hypot(lx, ly + 39.5);
        if (bd < 3.6) {
          if (beaconOn) v = bd > 2.1 ? 2 : 1;
          else v = 2;
        }

        if (v) grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spacestation_mono;
},
function(){
const firstaidbox_mono = (() => {
  // 救急箱　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const openAmt = Math.round(pulse(t, 4, 14, 24, 34) * 11);
    const shineX = -14 + ((t * 4.2) % 150);

    // 1. Lower white metal box body (x: 20..135, y: 65..131)
    for (let y = 65; y <= 131; y++) {
      for (let x = 20; x <= 135; x++) {
        const dxEdge = Math.min(x - 20, 135 - x);
        const dyBot = 131 - y;
        if (dyBot < 7 && dxEdge + dyBot < 8) continue;
        if (y === 131 || dxEdge === 0) { px(x, y, 2); continue; }
        let dens = 0.0;
        if (y >= 122) dens = 5.2 + (y - 122) * 0.45;
        else if (y >= 114) dens = 2.0;
        else if (x >= 126) dens = 5.8;
        else if (x >= 118) dens = 2.2;
        // Subtle recessed lower seam line
        if (y === 113 && x >= 24 && x <= 131) dens = 9.0;
        bPx(x, y, dens);
      }
    }
    // Corner rivets
    for (const [rx, ry] of [[27, 74], [128, 74], [27, 121], [128, 121]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.2) px(rx + dx, ry + dy, d > 1.2 ? 2 : 1);
        }
      }
    }

    // 2. Central raised red cross (rich dark woodcut Bayer with traveling white sheen)
    const drawCrossPx = (x, y) => {
      const sd = (x + y * 0.7) - (shineX + 58);
      if (sd >= -3.0 && sd <= 3.0) {
        px(x, y, 1);
        return;
      }
      if (sd > 3.0 && sd <= 6.5) {
        bPx(x, y, 3.0);
        return;
      }
      let dens = 10.6;
      if (x === 69 || x === 86 || y === 76 || y === 110 || y === 85 || y === 101 || x === 60 || x === 95) {
        dens = 15.5;
      } else if (x > 82 || y > 103) {
        dens = 12.6;
      }
      bPx(x, y, dens);
    };
    for (let y = 76; y <= 110; y++) {
      for (let x = 69; x <= 86; x++) drawCrossPx(x, y);
    }
    for (let y = 85; y <= 101; y++) {
      for (let x = 60; x <= 95; x++) drawCrossPx(x, y);
    }
    // Crisp shadow lip beneath cross arms
    for (let x = 69; x <= 86; x++) { px(x, 111, 2); px(x, 112, 2); }
    for (let x = 60; x <= 68; x++) px(x, 102, 2);
    for (let x = 87; x <= 95; x++) px(x, 102, 2);

    // 3. Dark open gap + glimpses of rolled bandage & bottle when lid lifts
    if (openAmt > 0) {
      for (let y = 65 - openAmt; y <= 67; y++) {
        for (let x = 22; x <= 133; x++) {
          bPx(x, y, 13.5);
        }
      }
      if (openAmt >= 5) {
        for (let y = 65 - openAmt + 3; y <= 66; y++) {
          for (let x = 38; x <= 62; x++) {
            bPx(x, y, x === 38 || x === 62 ? 15 : 8.5);
          }
          for (let x = 76; x <= 108; x++) {
            bPx(x, y, x === 76 || x === 108 ? 15 : 0.0);
          }
        }
      }
      // Crisp bright front lip edge of lower container
      for (let x = 21; x <= 134; x++) {
        px(x, 66, 2); px(x, 67, 1); px(x, 68, 2);
      }
    }

    // 4. Upper white lid shifted upward by openAmt
    const lidY = 47 - openAmt;
    // Top white carrying handle
    for (let y = lidY - 21; y <= lidY - 1; y++) {
      for (let x = 51; x <= 104; x++) {
        const inner = x >= 60 && x <= 95 && y >= lidY - 11;
        if (inner) continue;
        const dxEdge = Math.min(x - 51, 104 - x);
        const dyTop = y - (lidY - 21);
        if (dyTop < 5 && dxEdge + dyTop < 5) continue;
        if (dyTop === 0 || dxEdge === 0 || (x >= 59 && x <= 96 && y === lidY - 12) ||
            ((x === 59 || x === 96) && y >= lidY - 12)) {
          px(x, y, 2);
        } else {
          bPx(x, y, x > 98 || y === lidY - 13 ? 4.2 : 0.0);
        }
      }
    }
    // Silver handle mount brackets
    for (const bx of [48, 93]) {
      for (let y = lidY - 5; y <= lidY + 1; y++) {
        for (let x = bx; x <= bx + 14; x++) {
          if (y === lidY - 5 || y === lidY + 1 || x === bx || x === bx + 14) px(x, y, 2);
          else bPx(x, y, y < lidY - 2 ? 0.5 : 5.5);
        }
      }
    }

    // Main lid cap
    for (let y = lidY; y <= lidY + 18; y++) {
      for (let x = 18; x <= 137; x++) {
        const dxEdge = Math.min(x - 18, 137 - x);
        const dyTop = y - lidY;
        if (dyTop < 6 && dxEdge + dyTop < 6) continue;
        if (dyTop === 0 || y === lidY + 18 || dxEdge === 0) {
          px(x, y, 2);
        } else {
          let dens = 0.0;
          if (y >= lidY + 14) dens = 5.5;
          else if (x >= 127) dens = 5.0;
          else if (y === lidY + 7 && x >= 22 && x <= 133) dens = 2.0;
          bPx(x, y, dens);
        }
      }
    }

    // Two silver clamping latches straddling lid seam
    for (const lx of [35, 107]) {
      for (let y = lidY + 10; y <= lidY + 27; y++) {
        for (let x = lx; x <= lx + 13; x++) {
          if (y === lidY + 10 || y === lidY + 27 || x === lx || x === lx + 13 || y === lidY + 18) {
            px(x, y, 2);
          } else {
            bPx(x, y, y < lidY + 14 && x < lx + 6 ? 0.0 : (x > lx + 9 || y > lidY + 23 ? 8.5 : 3.2));
          }
        }
      }
      px(lx + 3, lidY + 13, 1); px(lx + 4, lidY + 13, 1);
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return firstaidbox_mono;
},
function(){
const ivstand_mono = (() => {
  // 点滴スタンド　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    const len = Math.sqrt(len2);
    const nx = -vy / len, ny = vx / len;
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const k = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (k < 0 || k > 1) continue;
        const d = (x - x0) * nx + (y - y0) * ny;
        if (Math.abs(d) <= r) fn(x, y, d, r);
      }
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const poleX = 85;
    const hubY = 126;
    const wavePhase = (t / N) * Math.PI * 2;

    // 1. Five-legged caster base with rubber wheels
    const legs = [
      [poleX - 38, 128],
      [poleX - 25, 138],
      [poleX + 2, 140],
      [poleX + 29, 136],
      [poleX + 38, 126]
    ];
    for (const [lx, ly] of legs) {
      seg(poleX, hubY - 2, lx, ly - 3, 2.8, (x, y, d, r) => {
        if (Math.abs(d) > r - 0.8) px(x, y, 2);
        else bPx(x, y, d < 0 ? 1.2 : 8.0);
      });
      // Rubber wheel disc
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.8) px(lx + dx, ly + dy, d < 1.5 ? 1 : 2);
        }
      }
    }
    // Central hub collar
    for (let y = hubY - 7; y <= hubY + 2; y++) {
      for (let x = poleX - 8; x <= poleX + 8; x++) {
        if (y === hubY - 7 || y === hubY + 2 || Math.abs(x - poleX) === 8) px(x, y, 2);
        else bPx(x, y, x < poleX - 1 && y < hubY - 2 ? 0.5 : (x > poleX + 3 ? 9.5 : 4.5));
      }
    }

    // 2. Tall telescopic vertical metal pole
    for (let y = 16; y <= hubY - 6; y++) {
      const hw = y > 78 ? 4 : 3;
      for (let x = poleX - hw; x <= poleX + hw; x++) {
        if (Math.abs(x - poleX) === hw) px(x, y, 2);
        else bPx(x, y, x < poleX ? 0.5 : 7.5);
      }
    }
    // Height adjustment knob clamp
    for (let y = 76; y <= 84; y++) {
      for (let x = poleX - 6; x <= poleX + 6; x++) {
        if (y === 76 || y === 84 || Math.abs(x - poleX) === 6) px(x, y, 2);
        else bPx(x, y, y < 79 ? 1.5 : 9.0);
      }
    }

    // 3. Curved overhead hook bar
    const bx = 56;
    for (let y = 16; y <= 20; y++) {
      for (let x = bx - 1; x <= poleX + 12; x++) {
        px(x, y, (y === 16 || y === 20) ? 2 : (y === 17 ? 1 : 2));
      }
    }
    // Left hook tip curving down
    seg(bx - 1, 18, bx - 2, 24, 1.8, (x, y) => px(x, y, 2));
    seg(bx - 2, 24, bx + 1, 25, 1.4, (x, y) => px(x, y, 2));
    // Right counter-hook
    seg(poleX + 12, 18, poleX + 14, 21, 1.5, (x, y) => px(x, y, 2));

    // 4. Transparent IV saline bag hanging from hook (cx = 56, y: 26..69)
    for (let dy = -3; dy <= 1; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 || dy === -3) px(bx + dx, 27 + dy, 2);
      }
    }
    for (let y = 29; y <= 68; y++) {
      const hw = (y === 29 || y === 68) ? 9 : (y <= 32 || y >= 65) ? 13 : 16;
      for (let x = bx - hw; x <= bx + hw; x++) {
        const dx = x - bx;
        if (Math.abs(dx) >= hw - 1 || y === 29 || y === 68) {
          px(x, y, 2);
          continue;
        }
        const liqY = 42 + Math.sin(dx * 0.16 + wavePhase * 2) * 2.4;
        if (y >= liqY) {
          if (Math.abs(y - liqY) < 1.8) px(x, y, y < liqY ? 2 : 1);
          else {
            let dens = 5.2 + (dx / hw) * 3.8;
            if (dx >= -11 && dx <= -7) dens = 0.0; // crisp white vertical reflection
            bPx(x, y, clamp(dens, 0, 14));
          }
        } else {
          bPx(x, y, dx > 9 ? 4.5 : 0.0);
        }
        // Subtle horizontal graduation ticks inside bag
        if (y >= 40 && y <= 61 && ((y - 40) % 7 === 0) && dx >= 4 && dx <= 10) px(x, y, 2);
      }
    }
    // Lower port nozzle under IV bag
    for (let y = 69; y <= 75; y++) {
      for (let x = bx - 3; x <= bx + 3; x++) {
        px(x, y, Math.abs(x - bx) === 3 ? 2 : (x < bx ? 1 : 2));
      }
    }

    // 5. Clear drip chamber (y: 76..94) + falling droplet inside
    for (let y = 76; y <= 94; y++) {
      for (let x = bx - 5; x <= bx + 5; x++) {
        const dx = x - bx;
        if (Math.abs(dx) === 5 || y === 76 || y === 94) px(x, y, 2);
        else if (y >= 89) bPx(x, y, dx < -1 ? 0.5 : 7.0);
        else if (dx === -2) px(x, y, 1);
        else bPx(x, y, dx > 2 ? 4.2 : 0.0);
      }
    }
    const dropY = 79 + Math.floor(((t % 24) / 24) * 9);
    px(bx, dropY, 2); px(bx, dropY + 1, 2); px(bx - 1, dropY + 1, 2); px(bx + 1, dropY + 1, 2);
    px(bx, dropY + 1, 1);

    // 6. Draped flexible IV tubing leading smoothly back to pole clamp
    const pts = [
      [bx, 95], [bx, 100], [bx + 3, 106], [bx + 9, 110],
      [bx + 16, 110], [bx + 22, 106], [bx + 26, 98],
      [bx + 27, 86], [poleX - 3, 81]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.0, (x, y, d) => {
        px(x, y, Math.abs(d) > 0.9 ? 2 : 1);
      });
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ivstand_mono;
},
function(){
const blisterpack_mono = (() => {
  // 錠剤シート　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const shinePos = -50 + ((t * 4.9) % 214);
    const popAmt = pulse(t, 8, 16, 26, 36);
    const popPx = Math.round(popAmt * 13);

    // 1. Silver aluminum foil backing sheet with rounded corners & diagonal sheen
    const x0 = 31, x1 = 124, y0 = 16, y1 = 138;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dxEdge = Math.min(x - x0, x1 - x);
        const dyEdge = Math.min(y - y0, y1 - y);
        if (dxEdge + dyEdge < 7) continue;
        if (dxEdge === 0 || dyEdge === 0) {
          px(x, y, 2);
          continue;
        }
        let dens = 4.0;
        if (x >= x1 - 4 || y >= y1 - 4) dens = 9.0;
        else if (x <= x0 + 5 || y <= y0 + 5) dens = 1.2;
        // Subtle embossed dimple border dots
        if ((dxEdge === 4 || dyEdge === 4) && (((x + y) % 6) === 0)) dens = 9.5;
        // Perforated horizontal score line dividing sheet
        if (y === 77 && x > x0 + 6 && x < x1 - 6 && ((x % 7) > 2)) dens = 15.0;
        // Traveling diagonal white sheen band across aluminum surface
        const sd = (x + y * 0.7) - shinePos;
        if (sd >= -5 && sd <= 5) dens = 0.0;
        else if (sd > 5 && sd <= 11) dens = Math.max(0, dens - 2.6);
        bPx(x, y, clamp(dens, 0, 15));
      }
    }

    // 2. Six white round tablets in clear blister domes (2 cols x 3 rows)
    const cols = [56, 98];
    const rows = [38, 77, 116];
    const pr = 14.5;

    const drawPill = (cx, cy, lift) => {
      const py0 = cy - lift;
      for (let dy = -19; dy <= 19; dy++) {
        for (let dx = -19; dx <= 19; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > pr + 3.4) continue;
          if (d > pr + 1.8) {
            // Outer blister dome ring
            bPx(cx + dx, py0 + dy, (dx + dy) < 0 ? 3.5 : 13.0);
          } else if (d > pr + 0.1) {
            // Crisp outline around white tablet
            px(cx + dx, py0 + dy, 2);
          } else {
            // Rounded matte white tablet with diagonal subtle shade + bisect line
            let dens = (dx + dy > 5) ? 4.2 : 0.0;
            if (d > pr - 3.0 && dx > 2 && dy > 2) dens = 8.0;
            if (Math.abs(dy) === 0 && Math.abs(dx) < pr - 4.5) dens = 9.5;
            // Clear plastic blister specular glint arc
            if (dx >= -10 && dx <= -5 && dy >= -10 && dy <= -3 && Math.abs(d - 9.5) < 2.1) dens = 0.0;
            bPx(cx + dx, py0 + dy, dens);
          }
        }
      }
    };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const cx = cols[c];
        const cy = rows[r];
        if (r === 0 && c === 1 && popPx > 0) {
          // Dark pushed-open cavity revealed beneath lifted top-right tablet
          for (let dy = -16; dy <= 16; dy++) {
            for (let dx = -16; dx <= 16; dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= pr + 1.2) {
                bPx(cx + dx, cy + dy, d > pr - 2.0 ? 15.0 : 12.2);
              }
            }
          }
          drawPill(cx, cy, popPx);
        } else {
          drawPill(cx, cy, 0);
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blisterpack_mono;
},
function(){
const ecgmonitor_mono = (() => {
  // 心電図モニター　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function ecgY(u) {
    if (u > 0.14 && u < 0.24) return -7 * Math.sin(((u - 0.14) / 0.10) * Math.PI);
    if (u >= 0.34 && u < 0.38) return 9 * ((u - 0.34) / 0.04);
    if (u >= 0.38 && u < 0.43) return 9 - 49 * ((u - 0.38) / 0.05);
    if (u >= 0.43 && u < 0.48) return -40 + 55 * ((u - 0.43) / 0.05);
    if (u >= 0.48 && u < 0.53) return 15 - 15 * ((u - 0.48) / 0.05);
    if (u >= 0.64 && u < 0.78) return -11 * Math.sin(((u - 0.64) / 0.14) * Math.PI);
    return 0;
  }

  const heartBig = [
    "...####...####...",
    "..######.######..",
    ".###############.",
    "##WWWW###########",
    "##WW#############",
    "#################",
    ".###############.",
    "..#############..",
    "...###########...",
    "....#########....",
    ".....#######.....",
    "......#####......",
    ".......###.......",
    "........#........"
  ];
  const heartSmall = [
    "..###..###..",
    ".####.####..",
    "##WW#######.",
    "###########.",
    ".#########..",
    "..#######...",
    "...#####....",
    "....###.....",
    ".....#......"
  ];

  function drawHeart(cx, cy, big) {
    const spr = big ? heartBig : heartSmall;
    const ox = cx - (spr[0].length >> 1);
    const oy = cy - (spr.length >> 1);
    for (let y = 0; y < spr.length; y++) {
      for (let x = 0; x < spr[y].length; x++) {
        const ch = spr[y][x];
        if (ch === ".") continue;
        // White-rimmed heart standing out vividly against dark screen
        px(ox + x, oy + y, ch === "W" ? 2 : 1);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. White medical monitor casing (x: 13..142, y: 25..124)
    for (let y = 25; y <= 124; y++) {
      for (let x = 13; x <= 142; x++) {
        const dx = Math.min(x - 13, 142 - x);
        const dy = Math.min(y - 25, 124 - y);
        if (dx + dy < 7) continue;
        if (dx === 0 || dy === 0) { px(x, y, 2); continue; }
        let dens = 0.0;
        if (y >= 117 || x >= 135) dens = 5.5;
        else if (y >= 110 || x >= 129) dens = 2.0;
        bPx(x, y, dens);
      }
    }
    // Sturdy base feet underneath casing
    for (const fx of [29, 108]) {
      for (let y = 125; y <= 131; y++) {
        for (let x = fx; x <= fx + 18; x++) {
          if (y === 131 || x === fx || x === fx + 18) px(x, y, 2);
          else bPx(x, y, y > 128 ? 11.5 : 5.8);
        }
      }
    }

    // 2. Dark deep-engraved monitor display pane (x: 24..131, y: 36..99)
    const sx0 = 24, sy0 = 36, sx1 = 131, sy1 = 99;
    for (let y = sy0 - 2; y <= sy1 + 2; y++) {
      for (let x = sx0 - 2; x <= sx1 + 2; x++) {
        if (x < sx0 || x > sx1 || y < sy0 || y > sy1) {
          px(x, y, 2);
        } else {
          // Crisp dark display with faint dotted telemetry grid lines
          const isGrid = ((y - sy0) % 12 === 6 && (x & 3) === 0) ||
                         ((x - sx0) % 14 === 7 && (y & 3) === 0);
          px(x, y, isGrid ? 1 : 2);
        }
      }
    }

    // 3. Sweeping luminous white ECG waveform with R-spike peak (no digits)
    const span = sx1 - sx0 + 1;
    const headIdx = (Math.floor((t / N) * span) + 46) % span;
    const baseY = 76;
    let prevY = baseY;
    for (let i = 0; i < span; i++) {
      const u = i / span;
      const py = Math.max(sy0 + 4, Math.min(sy1 - 4, Math.round(baseY + ecgY(u))));
      const dist = (headIdx - i + span) % span;
      if (dist <= 80) {
        const x = sx0 + i;
        const yMin = i === 0 ? py : Math.min(py, prevY);
        const yMax = i === 0 ? py : Math.max(py, prevY);
        for (let y = yMin; y <= yMax; y++) {
          if (dist <= 24) {
            px(x, y, 1);
            if (y < sy1 - 1) px(x, y + 1, 1);
            if (x > sx0 && dist <= 8) px(x - 1, y, 1);
          } else if (dist <= 56) {
            px(x, y, 1);
          } else if ((i & 1) === 0) {
            px(x, y, 1);
          }
        }
      }
      prevY = py;
    }

    // 4. Pulsing white heart icon in upper-right display corner
    const beat = (headIdx >= 36 && headIdx <= 60);
    drawHeart(114, 50, beat);

    // 5. Minimal decorative control buttons & indicator on bottom bezel
    for (let y = 107; y <= 114; y++) {
      for (let x = 29; x <= 40; x++) {
        if (y === 107 || y === 114 || x === 29 || x === 40) px(x, y, 2);
        else px(x, y, beat ? 1 : ((x + y) & 1 ? 1 : 2));
      }
    }
    for (const bx of [58, 74, 90]) {
      for (let y = 108; y <= 114; y++) {
        for (let x = bx; x <= bx + 9; x++) {
          if (y === 108 || y === 114 || x === bx || x === bx + 9) px(x, y, 2);
          else bPx(x, y, y < 111 ? 3.0 : 9.5);
        }
      }
    }
    // Right dial knob
    for (let y = 106; y <= 115; y++) {
      for (let x = 113; x <= 127; x++) {
        if (y === 106 || y === 115 || x === 113 || x === 127) px(x, y, 2);
        else bPx(x, y, x < 120 ? 6.5 : 12.0);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ecgmonitor_mono;
},
function(){
const medicinebottle_mono = (() => {
  // 薬瓶　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.085 * Math.cos(phase);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 78, cy = 83;
    const specShift = Math.sin(phase) * 7.0;
    const innerShift = -Math.sin(phase) * 5.8;

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const bx = bRow[sx & 3];
        let v = 0;

        // 1. White ridged child-safety cap (ly: -64..-42)
        if (ly >= -64 && ly <= -42 && Math.abs(lx) <= 24) {
          if (ly < -61.8 || ly > -44.2 || Math.abs(lx) > 22.0) {
            v = 2;
          } else {
            const ridge = (Math.abs((lx * 0.45) % 1.4) < 0.35);
            let dens = lx < -10 ? 0.0 : lx < 4 ? 1.5 : lx < 14 ? 4.2 : 7.5;
            if (ridge && ly > -59.5 && ly < -46.5) dens += 4.5;
            v = bx < clamp(dens, 0, 15) ? 2 : 1;
          }
        }
        // 2. Short amber glass neck (ly: -42..-28)
        else if (ly > -42 && ly <= -28 && Math.abs(lx) <= 18) {
          if (Math.abs(lx) > 16.0 || ly < -39.5) v = 2;
          else v = bx < (lx < -5 ? 5.0 : lx > 7 ? 12.5 : 9.2) ? 2 : 1;
        }
        // 3. Rounded amber prescription bottle body (ly: -28..58)
        else if (ly > -28 && ly <= 58) {
          let hw = 41.0;
          if (ly < -2.0) {
            const u = (ly + 28.0) / 26.0;
            hw = 18.0 + 23.0 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
          } else if (ly > 44.0) {
            const u = (ly - 44.0) / 14.0;
            hw = 41.0 - 9.0 * u * u;
          }
          if (Math.abs(lx) <= hw) {
            const nx = lx / hw;
            if (Math.abs(lx) > hw - 2.0 || ly > 56.0) {
              v = 2;
            } else {
              // Engraved mid-dark amber glass tone
              let dens = 8.4 + nx * 3.8 + (ly > 45 ? 2.5 : 0);
              if (nx < -0.58) dens = 5.5;
              // Swaying inner round dark shadow at bottom
              if (Math.hypot(lx - innerShift, ly - 34.0) < 20.0 && ly > 24.0) {
                dens += 3.8;
              }
              v = bx < clamp(dens, 0, 14.5) ? 2 : 1;

              // Crisp blank white label wrapping belly (no text)
              if (ly >= -3.5 && ly <= 30.0 && Math.abs(lx) <= hw - 3.0) {
                if (ly < -1.5 || ly > 28.0 || Math.abs(lx) > hw - 4.8) {
                  v = 2;
                } else {
                  const lDens = nx < 0.25 ? 0.0 : nx < 0.58 ? 2.4 : 6.2;
                  v = bx < lDens ? 2 : 1;
                }
              }

              // Bright sliding specular glass reflection band
              if (ly >= -25.0 && ly <= -4.5 && Math.abs(lx + 17.0 - specShift) < 4.5) {
                v = 1;
              }
              if (ly >= 32.0 && ly <= 48.0 && Math.abs(lx + 19.0 - specShift * 0.6) < 3.8) {
                v = 1;
              }
              if (ly >= 0 && ly <= 24.0 && Math.abs(lx + 26.0 - specShift * 0.3) < 2.2) {
                v = 1;
              }
            }
          }
        }

        if (v) grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicinebottle_mono;
}
]);
