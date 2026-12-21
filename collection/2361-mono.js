window.pixelBatch("2361-mono",[
function(){
const themetoggle_mono = (() => {
  // 明暗テーマ切替　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function capsuleD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  const x0 = 16, y0 = 44, x1 = 139, y1 = 111, rad = 33.5; // 124px = 79.5% occ
  const stars = [[39, 62, 5], [55, 90, 4], [64, 64, 3], [34, 83, 3]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mode;
    if (u < 0.14) mode = 0;
    else if (u < 0.44) mode = ease((u - 0.14) / 0.30);
    else if (u < 0.64) mode = 1;
    else if (u < 0.94) mode = 1 - ease((u - 0.64) / 0.30);
    else mode = 0;

    data.fill(0);
    const knobX = 50 + mode * 55; // 50..105
    const knobY = 77.5;
    const knobR = 25.5;
    const baseDensity = 2.6 + mode * 10.6; // day airy sky -> night deep engraving

    for (let y = y0 - 4; y <= y1 + 4; y++) {
      for (let x = x0 - 4; x <= x1 + 4; x++) {
        const d = capsuleD(x, y, x0, y0, x1, y1, rad);
        if (d > 2.8) continue;
        const idx = y * S + x;
        if (d > -0.2) {
          data[idx] = BLACK;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = bv < baseDensity ? 2 : 1;

        // Track inner rim shadow top / crisp highlight bottom
        if (d > -4.8) {
          if (y < 78) v = bv < (baseDensity + 4.5) ? 2 : 1;
          else v = 1;
        } else {
          if (y <= 59) v = bv < (baseDensity + 2.2) ? 2 : 1;
          else if (y >= 101) v = bv < Math.max(0, baseDensity - 2.6) ? 2 : 1;

          // Day puffy white cloud peeking right side
          if (mode < 0.55) {
            const dc1 = Math.hypot(x - 99, y - 87) - 10.5;
            const dc2 = Math.hypot(x - 112, y - 83) - 12.0;
            const dc3 = Math.hypot(x - 120, y - 92) - 9.0;
            const dc = Math.min(dc1, dc2, dc3);
            if (dc < 2.0 && dc >= 0) v = 2;
            else if (dc < 0) v = bv < (mode * 12) ? 2 : 1;
          }
          // Night twinkling 4-pt stars peeking left side
          if (mode > 0.45) {
            for (const [sx, sy, sr] of stars) {
              const adx = Math.abs(x - sx), ady = Math.abs(y - sy);
              if ((adx <= sr && ady === 0) || (ady <= sr && adx === 0) || (adx <= 1 && ady <= 1)) {
                v = 1;
              }
            }
          }
        }

        // Knob drop shadow inside track
        const sd = Math.hypot(x - (knobX + 2.5), y - (knobY + 4.5));
        if (sd <= knobR + 1.5 && Math.hypot(x - knobX, y - knobY) > knobR) {
          v = 2;
        }

        // Plump white sphere knob with Sun (day) or Crescent Moon (night)
        const kd = Math.hypot(x - knobX, y - knobY);
        if (kd <= knobR + 2.6) {
          if (kd > knobR - 0.2) {
            v = 2;
          } else {
            const nx = (x - knobX) / knobR;
            const ny = (y - knobY) / knobR;
            if (ny > 0.62 || nx > 0.68) v = bv < 7 ? 2 : 1;
            else v = 1;

            const ex = x - knobX;
            const ey = y - knobY;
            if (mode < 0.5) {
              // Engraved sunburst emblem inside knob
              const sdSun = Math.hypot(ex, ey);
              if (sdSun <= 9.6) {
                if (sdSun > 7.6) v = 2;
                else if (ey > 2.5) v = bv < 7 ? 2 : 1;
                else v = 1;
              } else if (sdSun >= 12.2 && sdSun <= 16.8) {
                const ang = Math.atan2(ey, ex);
                if (Math.abs(Math.sin(ang * 4)) < 0.30) v = 2;
              }
            } else {
              // Crisp bold engraved crescent moon inside knob
              const dOuter = Math.hypot(ex + 1.0, ey);
              const dCut = Math.hypot(ex - 6.0, ey + 3.0);
              if (dOuter <= 12.6 && dCut >= 9.0) {
                const rim = dOuter > 10.6 || dCut < 10.8;
                v = rim ? 2 : (ey > 3 ? (bv < 12 ? 2 : 1) : (bv < 9 ? 2 : 1));
              }
            }
          }
        }

        data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return themetoggle_mono;
},
function(){
const toastnotice_mono = (() => {
  // トースト通知　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function easeOutBack(u) {
    const c1 = 1.7, c3 = c1 + 1;
    const x = Math.max(0, Math.min(1, u));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function ease(u) {
    const x = Math.max(0, Math.min(1, u));
    return x * x * (3 - 2 * x);
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.42) % 1;
    data.fill(0);

    let rise = 1, flash = 0;
    if (u < 0.24) rise = easeOutBack(u / 0.24);
    else if (u < 0.62) {
      if (u >= 0.28 && u <= 0.56) flash = Math.sin(((u - 0.28) / 0.28) * Math.PI);
    } else if (u < 0.86) rise = 1 - ease((u - 0.62) / 0.24);
    else rise = 0;

    const offsetY = Math.round((1 - rise) * 25);
    const x0 = 16, x1 = 139; // 124px = 79.5% occ
    const y0 = Math.max(15, 44 + offsetY);
    const y1 = Math.min(S - 10, 104 + offsetY);
    const rad = 14;
    const cx = 50, cy = Math.round((y0 + y1) * 0.5) - 1;
    const cr = 17.5;

    for (let y = y0 - 4; y <= y1 + 4; y++) {
      for (let x = x0 - 4; x <= x1 + 4; x++) {
        const d = roundRectD(x, y, x0, y0, x1, y1, rad);
        if (d > 2.8) continue;
        const idx = y * S + x;
        if (d > -0.2) {
          data[idx] = BLACK;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = bv < 12 ? 2 : 1; // dark engraved card housing
        if (d > -5.0 && (y < y0 + 20 || x < x0 + 20)) v = 1; // crisp white top-left inner bevel
        else if (y >= y1 - 8) v = 2; // bottom deep lip
        else if (y >= y1 - 10 && x >= x0 + 12 && x <= x1 - 12) v = 1;
        // Left vertical accent stripe
        if (x >= x0 + 4 && x <= x0 + 9 && y >= y0 + 12 && y <= y1 - 14) {
          v = ((y & 2) === 0 || y < (y0 + y1) * 0.5) ? 1 : 2;
        }

        // Checkmark circle badge on left
        const cd = Math.hypot(x - cx, y - cy);
        if (cd <= cr + 2.8) {
          if (cd > cr) v = 2;
          else if (flash > 0.45) v = 1;
          else if (cd > cr - 2.6) v = (x < cx && y < cy) ? 1 : 2;
          else v = bv < 4 ? 2 : 1; // bright crisp badge face
          // Bold dark checkmark inside white badge
          const ck = Math.min(
            distSeg(x, y, cx - 8.5, cy + 0.5, cx - 2.5, cy + 6.5),
            distSeg(x, y, cx - 2.5, cy + 6.5, cx + 9.0, cy - 5.5)
          );
          if (ck <= 2.9 && cd <= cr - 1.5) v = 2;
        }

        // Two clean white horizontal bars on right
        if (roundRectD(x, y, 80, cy - 11, 125, cy - 3, 3.2) <= 0) {
          v = (y >= cy - 4) ? (bv < 7 ? 2 : 1) : 1;
        }
        if (roundRectD(x, y, 80, cy + 4, 110, cy + 12, 3.2) <= 0) {
          v = (y >= cy + 11) ? (bv < 8 ? 2 : 1) : 1;
        }

        data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    // Small crisp sparkle star peeking above check circle during flash
    if (flash > 0.35 && y0 >= 20) {
      const sx = cx + 14, sy = y0 - 6;
      for (let i = -7; i <= 7; i++) {
        data[(sy - 1) * S + sx + i] = BLACK;
        data[(sy + 1) * S + sx + i] = BLACK;
        data[(sy + i) * S + sx - 1] = BLACK;
        data[(sy + i) * S + sx + 1] = BLACK;
        data[sy * S + sx + i] = BLACK;
        data[(sy + i) * S + sx] = BLACK;
      }
      for (let i = -5; i <= 5; i++) {
        data[sy * S + sx + i] = WHITE;
        data[(sy + i) * S + sx] = WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toastnotice_mono;
},
function(){
const spinnerdots_mono = (() => {
  // ドット読み込み　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // NO outer frame! Three glossy spheres hopping left -> center -> right
  const xs = [34, 78, 122]; // ~17..139 (78.2% occ)
  const baseY = 96;
  const rad = 17.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let i = 0; i < 3; i++) {
      let ph = (t / N) - i * 0.20;
      ph = ((ph % 1) + 1) % 1;
      let jump = 0, squash = 0;
      if (ph < 0.46) jump = Math.sin((ph / 0.46) * Math.PI);
      else if (ph < 0.56) squash = Math.sin(((ph - 0.46) / 0.10) * Math.PI) * 0.14;

      const cx = xs[i];
      const cy = baseY - jump * 39;
      const rx = rad * (1 + squash);
      const ry = rad * (1 - squash);

      // Soft stippled ground contact shadow shrinking as dot bounces up
      const shW = rx * (0.95 - jump * 0.35);
      const shH = 5.6 * (1 - jump * 0.30);
      const shy = baseY + 19.5;
      for (let sy = Math.floor(shy - shH); sy <= Math.ceil(shy + shH); sy++) {
        for (let sx = Math.floor(cx - shW); sx <= Math.ceil(cx + shW); sx++) {
          const nd = Math.hypot((sx - cx) / shW, (sy - shy) / shH);
          if (nd <= 1.0 && bayer[sy & 3][sx & 3] < (nd < 0.55 ? 10 : 5)) {
            data[sy * S + sx] = BLACK;
          }
        }
      }

      // 3D engraved bouncing sphere (brightens at apex!)
      const bright = jump > 0.4;
      const peak = jump > 0.78;
      for (let dy = -Math.ceil(ry + 4); dy <= Math.ceil(ry + 4); dy++) {
        for (let dx = -Math.ceil(rx + 4); dx <= Math.ceil(rx + 4); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = Math.hypot(nx, ny);
          if (d > 1.0 + 2.7 / rx) continue;
          const ox = Math.round(cx + dx), oy = Math.round(cy + dy);
          const idx = oy * S + ox;
          if (d > 1.0) {
            data[idx] = BLACK;
          } else {
            const bv = bayer[oy & 3][ox & 3];
            // Light from top-left (-0.4, -0.45)
            const l = (nx * 0.55 + ny * 0.65);
            let density = (bright ? 2.5 : 6.0) + l * 8.0;
            if (peak) density -= 3.2;
            if (Math.hypot(nx + 0.36, ny + 0.36) < 0.28) {
              data[idx] = WHITE;
            } else {
              data[idx] = bv < density ? BLACK : WHITE;
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinnerdots_mono;
},
function(){
const spinnerorbit_mono = (() => {
  // 軌道スピナー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    const cx = 77.5, cy = 77.5;
    const rOut = 54.0; // diameter ~120px = 76.9% occ
    const rIn = 32.0;
    const aOut = -Math.PI * 0.35 + ph; // clockwise
    const aIn = Math.PI * 0.75 - ph;   // counter-clockwise

    for (let y = 11; y <= 144; y++) {
      for (let x = 11; x <= 144; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const bv = bayer[y & 3][x & 3];
        const idx = y * S + x;

        // Outer orbital ring (dark engraved with luminous white trail behind clockwise orb)
        const dOut = Math.abs(d - rOut);
        if (dOut <= 6.6) {
          if (dOut > 4.2) {
            data[idx] = BLACK;
          } else {
            const trail = angDiff(aOut, a);
            if (trail >= 0 && trail < 1.25) {
              data[idx] = bv < (trail * 3.5) ? BLACK : WHITE;
            } else {
              data[idx] = bv < (dy > 14 ? 13 : 10) ? BLACK : WHITE;
            }
          }
        }

        // Inner orbital ring (airy white/light halftone with bold ink contour)
        const dIn = Math.abs(d - rIn);
        if (dIn <= 6.0) {
          if (dIn > 3.6) {
            data[idx] = BLACK;
          } else {
            const trail = angDiff(a, aIn);
            if (trail >= 0 && trail < 1.3) {
              data[idx] = WHITE;
            } else {
              data[idx] = bv < 5.5 ? BLACK : WHITE;
            }
          }
        }
      }
    }

    // Center jewel dot
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.6) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        data[py * S + px] = d > 6.0 ? BLACK : (d < 3.4 ? WHITE : (bayer[py & 3][px & 3] < 7 ? BLACK : WHITE));
      }
    }

    // Two crisp luminous white orbs riding opposite orbits
    const orbs = [
      { x: cx + Math.cos(aOut) * rOut, y: cy + Math.sin(aOut) * rOut, r: 10.6 },
      { x: cx + Math.cos(aIn) * rIn, y: cy + Math.sin(aIn) * rIn, r: 9.2 }
    ];
    for (const ob of orbs) {
      const ix = Math.round(ob.x), iy = Math.round(ob.y);
      const rr = Math.ceil(ob.r + 3);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > ob.r + 2.8) continue;
          const px = ix + dx, py = iy + dy;
          data[py * S + px] = d > ob.r ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinnerorbit_mono;
},
function(){
const spinnerbars_mono = (() => {
  // バー読み込み　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // 5 vertical bars evenly spaced x=17..137 (121px = 77.6% occ), NO frame
  const barXs = [17, 43, 69, 95, 121];
  const barW = 17;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let i = 0; i < 5; i++) {
      let ph = (t / N) - i * 0.14;
      ph = ((ph % 1) + 1) % 1;
      const wave = Math.pow(0.5 + 0.5 * Math.cos(ph * Math.PI * 2), 1.7);
      const hh = Math.round(21 + wave * 38); // height 42..118px (~76% occ)
      const x0 = barXs[i], x1 = x0 + barW - 1;
      const y0 = 78 - hh, y1 = 77 + hh;
      const rad = 7.5;

      for (let y = y0 - 3; y <= y1 + 3; y++) {
        for (let x = x0 - 3; x <= x1 + 3; x++) {
          const d = roundRectD(x, y, x0, y0, x1, y1, rad);
          if (d > 2.6) continue;
          const idx = y * S + x;
          if (d > -0.3) {
            data[idx] = BLACK;
            continue;
          }
          const bv = bayer[y & 3][x & 3];
          let v = 1;
          if (x >= x1 - 3 || y >= y1 - 4) {
            v = (wave > 0.65 && bv < 8) ? 2 : 2;
          } else if (x <= x0 + 3 || y <= y0 + 4) {
            v = 1; // crisp white left/top specular rim
          } else {
            // Taller peak bars flash bright airy white; lower bars shaded halftone
            const density = wave > 0.72 ? 1.0 : (wave > 0.4 ? 4.5 : 8.5);
            v = bv < density ? 2 : 1;
          }
          // Specular gleam strip near top-left of tallest bar
          if (wave > 0.68 && x >= x0 + 4 && x <= x0 + 6 && y >= y0 + 7 && y <= y0 + 18) v = 1;
          data[idx] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinnerbars_mono;
},
function(){
const spinnerpulse_mono = (() => {
  // パルス待機　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cx = 77.5, cy = 77.5;
    data.fill(0);

    const rings = [(t / N + 0.16) % 1, (t / N + 0.66) % 1];
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 4);
    const coreR = 21.0 + pulse * 3.2;

    for (let y = 10; y <= 145; y++) {
      for (let x = 10; x <= 145; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const bv = bayer[y & 3][x & 3];
        let v = 0;

        // Two continuous expanding rings transitioning from crisp bold to delicate stippled wave
        for (let ri = 0; ri < 2; ri++) {
          const p = rings[ri];
          const r = 24.0 + p * 39.0; // max r=63 -> diameter 126px (80.8% occ)
          const halfT = 6.2 - p * 2.6;
          const ad = Math.abs(d - r);
          if (ad <= halfT + 2.0) {
            if (p < 0.72) {
              if (ad > halfT) v = 2; // crisp black ring contour
              else v = bv < (1.5 + p * 6.0) ? 2 : 1;
            } else {
              // Fading outer wave: stippled halftone ring dissolves cleanly
              const fade = 1 - (p - 0.72) / 0.28;
              if (ad > halfT - 0.5) {
                if (bv < fade * 14) v = 2;
              } else if (bv < fade * 9) {
                v = 1;
              }
            }
          }
        }

        // Solid plump pulsing center orb
        if (d <= coreR + 2.8) {
          if (d > coreR) {
            v = 2;
          } else {
            const nx = dx / coreR, ny = dy / coreR;
            if (Math.hypot(nx + 0.35, ny + 0.35) < 0.28) {
              v = 1;
            } else {
              const density = 6.5 + (nx * 0.55 + ny * 0.65) * 7.5;
              v = bv < density ? 2 : 1;
            }
          }
        }

        if (v) data[y * S + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinnerpulse_mono;
},
function(){
const skeletonui_mono = (() => {
  // 骨格プレビュー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Strictly NO text, NO image icon! Rounded square + 2 bars + diagonal white sheen ribbon
  const cx0 = 16, cy0 = 41, cx1 = 139, cy1 = 114; // 124px = 79.5% occ

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const diagPos = 10 + (((t / N) + 0.35) % 1) * 265;
    data.fill(0);

    for (let y = cy0 - 3; y <= cy1 + 3; y++) {
      for (let x = cx0 - 3; x <= cx1 + 3; x++) {
        const d = roundRectD(x, y, cx0, cy0, cx1, cy1, 13.5);
        if (d > 2.6) continue;
        const idx = y * S + x;
        if (d > -0.3) {
          data[idx] = BLACK;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = 1; // crisp white card face
        if (y >= cy1 - 5) v = bv < 7 ? 2 : 1; // subtle bottom bevel lip

        // Left rounded square placeholder
        const dSq = roundRectD(x, y, 27, 55, 67, 95, 8);
        // Right top horizontal bar
        const dB1 = roundRectD(x, y, 76, 57, 127, 72, 6);
        // Right bottom shorter bar
        const dB2 = roundRectD(x, y, 76, 79, 112, 94, 6);

        let onShape = false;
        let isBorder = false;
        if (dSq <= 0) { onShape = true; isBorder = dSq > -2.3; }
        else if (dB1 <= 0) { onShape = true; isBorder = dB1 > -2.3; }
        else if (dB2 <= 0) { onShape = true; isBorder = dB2 > -2.3; }

        if (onShape) {
          if (isBorder) v = 2; // preserve crisp ink border when shimmer passes
          else if ((dSq <= 0 && dSq > -4.2 || dB1 <= 0 && dB1 > -4.2 || dB2 <= 0 && dB2 > -4.2) && y < 78) v = 1;
          else v = bv < 6.8 ? 2 : 1; // crisp halftone placeholder fill
        }

        // Diagonal white shimmer gliding bottom-left -> top-right across interiors!
        const sDist = Math.abs((x + (S - y) * 0.72) - diagPos);
        if (onShape && !isBorder) {
          if (sDist < 10.5) {
            v = 1;
          } else if (sDist < 17.5 && bv < 3.0) {
            v = 1;
          }
        }

        data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skeletonui_mono;
},
function(){
const commandpalette_mono = (() => {
  // コマンド検索窓　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static dark engraved panel + recessed search well (x=18..137, y=20..135 -> 120px = 76.9% occ)
  const base = new Uint8Array(S * S);
  const bx0 = 18, by0 = 20, bx1 = 137, by1 = 135;

  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const d = roundRectD(x, y, bx0, by0, bx1, by1, 13);
      if (d > 0) continue;
      const bv = bayer[y & 3][x & 3];
      let v = bv < 12 ? 2 : 1; // dark engraved chassis
      if (d > -3.0) v = 2;
      else if (d > -5.0 && (y < by0 + 20 || x < bx0 + 20)) v = 1; // white inner Mac highlight
      else if (y >= by1 - 8) v = 2;
      else if (y >= by1 - 10 && x >= bx0 + 12 && x <= bx1 - 12) v = 1;
      base[y * S + x] = v;
    }
  }
  // Top recessed search input well
  for (let y = 32; y <= 60; y++) {
    for (let x = 28; x <= 127; x++) {
      if (roundRectD(x, y, 28, 32, 127, 60, 7) <= 0) {
        base[y * S + x] = (y <= 34 || x <= 30) ? 2 : (bayer[y & 3][x & 3] < 14 ? 2 : 1);
      }
    }
  }
  // Crisp separator rule
  for (let x = 22; x <= 133; x++) {
    base[65 * S + x] = 2;
    base[66 * S + x] = 2;
    if (x >= 28 && x <= 127) base[68 * S + x] = 1;
  }
  // Blank subtle search bar line inside well
  for (let y = 43; y <= 49; y++) {
    for (let x = 68; x <= 112; x++) {
      base[y * S + x] = y <= 45 ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
    }
  }

  const rowYs = [75, 94, 113];
  const rowLens = [78, 64, 50];
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);

    let glassFlash = false, activeRow = -1;
    if (t < 10) { glassFlash = t < 7; activeRow = 0; }
    else if (t < 22) activeRow = 1;
    else if (t < 34) activeRow = 2;

    // Magnifying glass inside top search box
    const gx = 45.5, gy = 45.5;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 10.2 && d >= 5.2) {
          buf[(46 + dy) * S + (46 + dx)] = (glassFlash || (dx < 0 && dy < 0)) ? 1 : (bayer[(46 + dy) & 3][(46 + dx) & 3] < 4 ? 2 : 1);
        } else if (d < 5.2 && glassFlash) {
          buf[(46 + dy) * S + (46 + dx)] = 1;
        }
      }
    }
    void gx; void gy;
    // Handle diagonal bottom-right
    for (let k = 0; k < 10; k++) {
      const hx = 53 + k, hy = 53 + k;
      if (hy <= 59) {
        buf[hy * S + hx] = 1;
        buf[hy * S + hx - 1] = 1;
        buf[hy * S + hx + 1] = 2;
      }
    }

    // Three stacked horizontal command bars
    for (let r = 0; r < 3; r++) {
      const ry0 = rowYs[r], ry1 = ry0 + 10;
      const isAct = r === activeRow;
      if (isAct) {
        // Bold bright white highlight pill for selected row
        for (let y = ry0 - 2; y <= ry1 + 2; y++) {
          for (let x = 29; x <= 125; x++) {
            if (roundRectD(x, y, 29, ry0 - 2, 125, ry1 + 2, 4.5) <= 0) {
              buf[y * S + x] = 1;
            }
          }
        }
      }
      const bxEnd = 39 + rowLens[r];
      for (let y = ry0 + 2; y <= ry1 - 2; y++) {
        for (let x = 39; x <= bxEnd; x++) {
          if (roundRectD(x, y, 39, ry0 + 2, bxEnd, ry1 - 2, 2.5) <= 0) {
            buf[y * S + x] = isAct ? 2 : (y <= ry0 + 4 ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return commandpalette_mono;
},
function(){
const breadcrumb_mono = (() => {
  // パンくず階層　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function pulse(u, c, w) {
    let d = Math.abs(u - c);
    d = Math.min(d, 1 - d);
    return d >= w ? 0 : 0.5 * (1 + Math.cos((d / w) * Math.PI));
  }

  function drawBox(x0, y0, w, h, lit) {
    const x1 = x0 + w - 1, shift = lit > 0.45 ? -5 : 0;
    const yt = y0 + shift, yb = y0 + h - 1 + shift;
    for (let y = yt - 3; y <= yb + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = roundRectD(x, y, x0, yt, x1, yb, 7.5);
        if (d > 2.6) continue;
        if (d > -0.3) { buf[y * S + x] = 2; continue; }
        const bv = bayer[y & 3][x & 3];
        if (y >= yb - 4) buf[y * S + x] = lit > 0.5 ? (bv < 10 ? 2 : 1) : 2;
        else if (y <= yt + 3 || x <= x0 + 3) buf[y * S + x] = 1;
        else buf[y * S + x] = bv < (lit > 0.55 ? 0.8 : (lit > 0.25 ? 4.0 : 8.5)) ? 2 : 1;
      }
    }
    // Crisp specular tick inside top-left
    for (let y = yt + 5; y <= yt + 8; y++) {
      for (let x = x0 + 5; x <= x0 + 9; x++) buf[y * S + x] = 1;
    }
  }

  function drawChevron(cx, cy, lit) {
    for (let dy = -12; dy <= 12; dy++) {
      const off = 11 - Math.abs(dy);
      for (let dx = -3; dx <= 3; dx++) {
        const px = cx - 4 + Math.round(off * 0.72) + dx;
        const py = cy + dy;
        const border = Math.abs(dx) === 3 || Math.abs(dy) >= 11;
        buf[py * S + px] = border ? 2 : (lit > 0.4 ? 1 : (bayer[py & 3][px & 3] < 6 ? 2 : 1));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;
    buf.fill(0);

    const allGlow = pulse(u, 0.74, 0.16);
    const l0 = Math.max(pulse(u, 0.14, 0.12), allGlow);
    const c0 = Math.max(pulse(u, 0.28, 0.10), allGlow);
    const l1 = Math.max(pulse(u, 0.42, 0.12), allGlow);
    const c1 = Math.max(pulse(u, 0.54, 0.10), allGlow);
    const l2 = Math.max(pulse(u, 0.64, 0.12), allGlow);

    // 3 boxes spanning x=16..139 (124px = 79.5% occ)
    drawBox(16, 57, 26, 42, l0);
    drawChevron(53, 78, c0);
    drawBox(65, 57, 26, 42, l1);
    drawChevron(102, 78, c1);
    drawBox(114, 57, 26, 42, l2);

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return breadcrumb_mono;
},
function(){
const tabgroup_mono = (() => {
  // タブ見出し群　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function roundTopD(x, y, x0, y0, x1, y1, r) {
    if (y > y1 + 3) return y - y1;
    const clampedY = Math.min(y, y1 - r);
    const cx = (x0 + x1) * 0.5, hw = (x1 - x0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = (y0 + r) - clampedY;
    if (qy <= 0) return qx - r;
    return Math.hypot(Math.max(qx, 0), qy) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let pos = 0;
    if (u < 0.18) pos = 0;
    else if (u < 0.34) pos = ease((u - 0.18) / 0.16);
    else if (u < 0.52) pos = 1;
    else if (u < 0.68) pos = 1 + ease((u - 0.52) / 0.16);
    else if (u < 0.84) pos = 2;
    else pos = 2 * (1 - ease((u - 0.84) / 0.16));

    // Three rounded-top tabs spanning x=18..137 (120px = 76.9% occ)
    const tabXs = [18, 59, 100];
    const tabW = 37;
    const baseBot = 92;

    for (let pass = 0; pass < 2; pass++) {
      // Draw inactive tabs first (pass=0), active lifted tab on top (pass=1)
      for (let i = 0; i < 3; i++) {
        const dist = Math.abs(pos - i);
        const act = Math.max(0, 1 - dist * 1.4);
        if ((act > 0.45) !== (pass === 1)) continue;
        const lift = Math.round(act * 14);
        const tx0 = tabXs[i], tx1 = tx0 + tabW - 1;
        const ty0 = 60 - lift, ty1 = baseBot;

        for (let y = ty0 - 3; y <= ty1; y++) {
          for (let x = tx0 - 3; x <= tx1 + 3; x++) {
            const d = roundTopD(x, y, tx0, ty0, tx1, ty1, 9);
            if (d > 2.6) continue;
            if (d > -0.3) { buf[y * S + x] = 2; continue; }
            const bv = bayer[y & 3][x & 3];
            if (act > 0.45) {
              // Crisp pure-white active tab with dark horizontal pill accent
              let v = 1;
              if (x >= tx1 - 2) v = bv < 7 ? 2 : 1;
              if (y >= ty0 + 13 && y <= ty0 + 18 && x >= tx0 + 7 && x <= tx1 - 7) v = 2;
              buf[y * S + x] = v;
            } else {
              // Engraved slate inactive tab with subtle dim pill
              let v = bv < 8 ? 2 : 1;
              if (y <= ty0 + 3) v = 1;
              else if (x >= tx1 - 2) v = 2;
              if (y >= ty0 + 12 && y <= ty0 + 16 && x >= tx0 + 7 && x <= tx1 - 7) v = 2;
              buf[y * S + x] = v;
            }
          }
        }
      }
    }

    // Bottom horizontal rail (x=16..139, y=94..103)
    for (let y = 92; y <= 106; y++) {
      for (let x = 14; x <= 141; x++) {
        const d = roundRectD(x, y, 16, 94, 139, 103, 4);
        if (d > 2.4) continue;
        if (d > -0.3) buf[y * S + x] = 2;
        else buf[y * S + x] = y <= 96 ? 1 : 2;
      }
    }

    // Smoothly sliding bold bright underline bar beneath selected tab
    const ux0 = Math.round(18 + pos * 41);
    const ux1 = ux0 + tabW - 1;
    for (let y = 89; y <= 104; y++) {
      for (let x = ux0 - 2; x <= ux1 + 2; x++) {
        const d = roundRectD(x, y, ux0, 91, ux1, 101, 4);
        if (d > 2.2) continue;
        buf[y * S + x] = d > -0.3 ? 2 : (y <= 97 ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1));
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tabgroup_mono;
}
]);
