window.pixelBatch("2951-iso",[
function(){
const burette_iso = (() => {
  // ビュレット　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#18162e", // 1 K outline
    "#405080", // 2 glass deep
    "#728ec0", // 3 glass mid
    "#a8c8ec", // 4 glass light
    "#d8eeff", // 5 glass pale
    "#ffffff", // 6 pure white
    "#1c3c84", // 7 liq deep
    "#287ae0", // 8 liq mid
    "#52c6ff", // 9 liq bright
    "#b4f4ff", // 10 meniscus hi
    "#142e6c", // 11 cock dark
    "#2260cc", // 12 cock mid
    "#44a6f8", // 13 cock bright
    "#90dcff", // 14 cock hi
    "#262a48", // 15 tick dark
    "#6282b8"  // 16 drop rim
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const turn = pulse(t, 4, 12, 24, 34);
    const cx = 37, aspect = 0.44;
    const R = 7.4;
    const topY = 12, tubeBotY = 47;
    const surfBase = 26 + turn * 2.4;

    // 1. Slender iso glass cylinder barrel with blue liquid & curved graduation ticks
    for (let y = topY; y <= tubeBotY; y += 0.42) {
      const segs = 96;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const surfY = surfBase + 0.6 * Math.sin((t / N) * Math.PI * 4) * c;
        if (s < -0.2 && y > surfBase) continue;
        let col;
        if (y >= surfY) {
          if (c > -0.78 && c < -0.52 && s > 0.22) col = 6;
          else if (c < -0.25) col = 9;
          else if (c < 0.35) col = 8;
          else col = 7;
        } else {
          if (s < -0.15) col = c < 0 ? 4 : 3;
          else if (c > -0.78 && c < -0.52) col = 6;
          else if (c < -0.12) col = 5;
          else if (c > 0.62) col = 2;
          else col = 4;
        }
        // Dark-navy horizontal graduation ticks curving across front-right wall
        if (s > 0.45 && c > -0.05 && y >= 16 && y <= 44) {
          const idx = Math.round(y - 16);
          const tick = idx % 4 === 0;
          const major = idx % 8 === 0;
          if (tick && Math.abs(y - Math.round(y)) < 0.36 && c < (major ? 0.85 : 0.52)) {
            col = 15;
          }
        }
        dot3(cx + c * R, y + s * R * aspect, s * R, col);
      }
    }

    // 2. Oval liquid meniscus surface inside tube
    for (let rx = -R + 0.9; rx <= R - 0.9; rx += 0.45) {
      for (let ry = -R + 0.9; ry <= R - 0.9; ry += 0.45) {
        const d = Math.hypot(rx, ry);
        if (d > R - 0.9) continue;
        const localY = surfBase + 0.6 * Math.sin((t / N) * Math.PI * 4) * (rx / R);
        const col = d > R - 2.1 ? 10 : rx < -1 ? 9 : 8;
        dot3(cx + rx, localY + ry * aspect, ry + 0.6, col);
      }
    }

    // 3. Flared upper glass lip rim (clear hollow opening seen from above)
    for (let ry = -R - 2.5; ry <= R + 2.5; ry += 0.42) {
      for (let rx = -R - 2.5; rx <= R + 2.5; rx += 0.42) {
        const d = Math.hypot(rx, ry);
        if (d > R + 2.4) continue;
        if (d < R - 1.2) {
          const col = ry < 0 ? 2 : 3;
          dot3(cx + rx, topY + ry * aspect + 0.6, ry + 0.2, col);
        } else {
          const col = rx < 0.5 && ry > -1 ? 6 : ry < -2 ? 4 : 5;
          dot3(cx + rx, topY + ry * aspect - 0.2, ry + 1.8, col);
          if (ry > 0) dot3(cx + rx, topY + ry * aspect + 1.1, ry + 1.5, rx < 0 ? 4 : 2);
        }
      }
    }

    // 4. Tapered neck above stopcock
    for (let y = tubeBotY; y <= 51; y += 0.45) {
      const r = R - (y - tubeBotY) * 0.72;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.1) continue;
        dot3(cx + c * r, y + s * r * aspect, s * r, c < -0.4 ? 5 : c > 0.5 ? 2 : 8);
      }
    }

    // 5. Blue 3D cylindrical stopcock housing across iso axis
    const valveY = 53.5;
    for (let ax = -8.5; ax <= 8.5; ax += 0.45) {
      const r = Math.abs(ax) > 6.2 ? 3.0 : 4.2;
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2;
        const ny = Math.sin(a), nz = Math.cos(a);
        // Oriented gently along front-left -> back-right 2:1 axis
        const px = cx + ax * 0.89;
        const py = valveY + ax * 0.26 + ny * r;
        const pz = nz * r + ax * 0.25 + 4.0;
        let col = 12;
        if (ny < -0.45 && nz > 0) col = 14;
        else if (ny < 0.0) col = 13;
        else if (ny > 0.45 || nz < -0.2) col = 11;
        if (Math.abs(ax) > 6.2 && Math.abs(ax) < 6.8) col = 11;
        dot3(px, py, pz, col);
      }
    }
    // Plug end caps on left-front side
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dy, dz) <= 2.9) {
          const px = cx - 8.5 * 0.89 + dz * 0.3;
          const py = valveY - 8.5 * 0.26 + dy;
          dot3(px, py, dz + 5.0, dy < -0.5 ? 14 : dy > 1 ? 11 : 13);
        }
      }
    }

    // Rotating blue paddle wing handle extending right-down along iso axis
    const hAngle = -0.35 + turn * 0.85;
    const hCos = Math.cos(hAngle), hSin = Math.sin(hAngle);
    for (let s = 6.5; s <= 19.5; s += 0.45) {
      const bladeW = s > 10.5 ? 3.5 : 1.7;
      for (let w = -bladeW; w <= bladeW; w += 0.45) {
        for (let th = -1.1; th <= 1.1; th += 0.7) {
          const u = s * 0.89;
          const yOff = s * 0.22 + w * hCos + th * hSin;
          const zOff = s * 0.25 - w * hSin + th * hCos + 4.5;
          let col = 12;
          if (w < -bladeW + 1.1 && th >= 0) col = 14;
          else if (w < 0.5) col = 13;
          else if (w > bladeW - 1.1) col = 11;
          if (s > 18.6) col = 11;
          dot3(cx + u, valveY + yOff, zOff, col);
        }
      }
    }
    // Central bright blue collar bolt cap facing front
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) {
          dot3(cx + dx, valveY + dy, 9.5, dx < 0 && dy < 0 ? 6 : dy > 0 ? 11 : 13);
        }
      }
    }

    // 6. Fine tapered glass nozzle tip below stopcock
    for (let y = 57; y <= 65; y += 0.45) {
      const r = 4.0 - ((y - 57) / 8) * 2.6;
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.1) continue;
        dot3(cx + c * r, y + s * r * aspect, s * r, c < -0.4 ? 5 : c < 0.15 ? 9 : c > 0.55 ? 2 : 8);
      }
    }

    // 7. Single clear falling droplet below nozzle tip (stays well above bottom margin)
    if (t >= 0 && t <= 33) {
      let dy = 66, mode = "hang";
      if (t < 4) { dy = 66; mode = "tiny"; }
      else if (t < 15) { dy = 66 + ((t - 4) / 11) * 2.0; mode = "hang"; }
      else if (t < 27) {
        const u = (t - 15) / 12;
        dy = 67.5 + u * u * 5.0;
        mode = "fall";
      } else {
        dy = 72; mode = "pop";
      }
      if (mode === "tiny") {
        dot3(cx, 66, 2, 9); dot3(cx - 1, 66, 2, 16); dot3(cx + 1, 66, 2, 16); dot3(cx, 67, 2, 16);
      } else if (mode === "hang" || mode === "fall") {
        const dyy = Math.min(71, Math.round(dy));
        dot3(cx, dyy - 1, 2, 9);
        if (mode === "fall") dot3(cx, dyy - 2, 2, 16);
        for (let oy = 0; oy <= 3; oy++) {
          const rw = (oy === 0 || oy === 3) ? 1 : 2;
          for (let ox = -rw; ox <= rw; ox++) {
            let col = 9;
            if (ox === -1 && oy === 1) col = 6;
            else if (ox === -rw && oy === 1) col = 10;
            else if (ox === rw || oy === 3) col = 16;
            else if (oy === 2 && ox === 0) col = 5;
            dot3(cx + ox, dyy + oy, 2, col);
          }
        }
      } else {
        const p = t - 27;
        if (p < 3) {
          dot3(cx - 1 - p, 71, 2, 10);
          dot3(cx + 1 + p, 71, 2, 9);
          dot3(cx, 70, 2, 6);
        } else {
          dot3(cx - 3, 70, 2, 5);
          dot3(cx + 3, 70, 2, 5);
        }
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return burette_iso;
},
function(){
const distiller_iso = (() => {
  // 蒸留フラスコ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#17152c", // 1 K outline
    "#3c4c7a", // 2 glass deep
    "#6c8abc", // 3 glass mid
    "#a4c6ec", // 4 glass light
    "#d6eeff", // 5 glass pale
    "#ffffff", // 6 white spec / vapor core
    "#dae8f8", // 7 vapor shade
    "#14387c", // 8 liq deep
    "#2076da", // 9 liq mid
    "#4cc4ff", // 10 liq bright
    "#b0f4ff", // 11 liq foam / glint
    "#885a38", // 12 cork dark
    "#ba8456", // 13 cork mid
    "#e0b280", // 14 cork light
    "#4e6ca2"  // 15 jacket inner shade
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function sphere(cx, cy, cz, r, fn) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const dz = Math.sqrt(r * r - d2);
        const col = fn(dx, dy, dz, r);
        if (col) dot3(cx + dx, cy + dy, cz + dz, col);
      }
    }
  }

  function tube3(x0, y0, z0, x1, y1, z1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, vz = z1 - z0;
    const steps = Math.ceil(Math.hypot(vx, vy) * 2.2);
    const l2d = Math.hypot(vx, vy) || 1;
    const nx = -vy / l2d, ny = vx / l2d;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const mx = x0 + vx * k, my = y0 + vy * k, mz = z0 + vz * k;
      const segs = Math.ceil(r * 7) + 12;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = mx + nx * ca * r;
        const py = my + ny * ca * r;
        const pz = mz + sa * r;
        if (sa < -0.15) continue;
        const col = fn(k, ca, sa, r);
        if (col) dot3(px, py, pz, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const fx = 28, fy = 51, fr = 17.5;
    const aspect = 0.44;

    // 1. Back glass side-arm connecting flask neck to condenser jacket along iso diagonal
    tube3(31, 27, 0, 69, 53, 8, 2.7, (k, ca, sa) => {
      if (ca < -0.5) return 6;
      if (ca < 0.0) return 5;
      if (ca > 0.55) return 2;
      return 3;
    });

    // 2. Thick glass outer Liebig cooling jacket
    const pulseK = (t / N * 1.4) % 1;
    tube3(41, 34, 2.5, 62, 48.5, 6.8, 6.3, (k, ca, sa) => {
      // End bevel rings
      if (k < 0.06 || k > 0.94) return ca < -0.2 ? 5 : 2;
      // Inner condensed vapor / blue liquid flow visible through jacket wall
      if (Math.abs(ca) < 0.30 && sa > 0.5) {
        if (k > 0.62) return ca < 0 ? 10 : 9;
        if (Math.abs(k - pulseK) < 0.14) return 6;
        return ca < 0 ? 5 : 3;
      }
      if (ca < -0.60) return 6;
      if (ca < -0.25) return 5;
      if (ca > 0.58) return 2;
      if (ca > 0.28) return 15;
      return 4;
    });
    // Two cooling jacket nozzle stubs
    tube3(42.5, 38.5, 6, 39.5, 43.5, 8, 1.9, (k, ca) => ca < -0.2 ? 5 : 2);
    tube3(59.5, 43.5, 6, 62.5, 38.5, 8, 1.9, (k, ca) => ca < -0.2 ? 5 : 2);

    // 3. Bent condenser drip spout at right end
    tube3(68, 52.5, 8, 70.5, 57, 8, 2.0, (k, ca) => ca < -0.2 ? 5 : ca < 0.3 ? 10 : 9);

    // 4. Vertical glass neck (isometric cylinder)
    const neckR = 5.4;
    for (let y = 19; y <= 37; y += 0.42) {
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.2) continue;
        let col = 4;
        if (c > -0.78 && c < -0.45 && s > 0.2) col = 6;
        else if (c < -0.15) col = 5;
        else if (c > 0.55) col = 2;
        else if (c > 0.2) col = 3;
        dot3(fx + c * neckR, y + s * neckR * aspect, s * neckR + 1.0, col);
      }
    }

    // 5. Flared glass neck collar rim
    for (let r = neckR - 0.8; r <= neckR + 1.6; r += 0.45) {
      for (let j = 0; j < 72; j++) {
        const a = (j / 72) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        dot3(fx + c * r, 19.5 + s * r * aspect, s * r + 3.0, c < 0.2 ? 6 : 3);
      }
    }

    // 6. Tapered brown cork stopper in top of neck (oval top visible in 2:1 iso!)
    for (let y = 12; y <= 19; y += 0.42) {
      const r = 6.1 - ((y - 12) / 7) * 1.1;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const col = c < -0.35 ? 14 : c > 0.35 ? 12 : 13;
        dot3(fx + c * r, y + s * r * aspect, s * r + 2.5, col);
      }
    }
    for (let rx = -6; rx <= 6; rx += 0.45) {
      for (let ry = -6; ry <= 6; ry += 0.45) {
        if (Math.hypot(rx, ry) <= 6.1) {
          dot3(fx + rx, 12 + ry * aspect, ry + 3.0, (rx < 0 && ry < 1) ? 14 : ry > 2 ? 12 : 13);
        }
      }
    }

    // 7. Round-bottom glass bulb with sloshing blue boiling liquid & meniscus ellipse
    const surfBase = fy + 1.2;
    const waveTilt = 1.4 * Math.sin(phase * 2);
    for (let dy = -Math.ceil(fr); dy <= Math.ceil(fr); dy++) {
      for (let dx = -Math.ceil(fr); dx <= Math.ceil(fr); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > fr * fr) continue;
        const d = Math.sqrt(d2);
        const dz = Math.sqrt(fr * fr - d2);
        const nx = dx / fr, ny = dy / fr;
        const surfY = surfBase + waveTilt * nx;
        const py = fy + dy;
        let col = 4;
        if (py >= surfY) {
          // Opaque bright blue liquid inside lower bulb
          if (d > fr - 1.9) col = nx < 0 ? 3 : 2;
          else if (nx > 0.35 || ny > 0.55) col = 8;
          else if (nx < -0.35) col = 10;
          else col = 9;
          // Crisp curving glossy highlight on liquid wall
          if (nx >= -0.68 && nx <= -0.46 && ny >= 0.16 && ny <= 0.55) col = 11;
          if (nx >= -0.62 && nx <= -0.52 && ny >= 0.22 && ny <= 0.42) col = 6;
        } else {
          // Clear upper glass shell
          if (d > fr - 1.7) col = (nx + ny < 0) ? 3 : 2;
          else if (nx < -0.25 && ny < 0.1) col = 5;
          else if (nx > 0.42) col = 3;
          // Upper-left crisp curved glass specular arc
          if (d > fr - 5.2 && d < fr - 2.9 && nx < -0.25 && ny < -0.05) col = 6;
        }
        dot3(fx + dx, py, dz, col);
      }
    }

    // 8. Flat oval blue liquid meniscus seen through upper glass dome!
    const menR = Math.sqrt(Math.max(1, fr * fr - (surfBase - fy) * (surfBase - fy))) - 1.5;
    for (let rx = -menR; rx <= menR; rx += 0.45) {
      for (let ry = -menR; ry <= menR; ry += 0.45) {
        const d = Math.hypot(rx, ry);
        if (d > menR) continue;
        const col = d > menR - 1.8 ? 11 : rx < -2 ? 10 : 9;
        dot3(fx + rx, surfBase + waveTilt * (rx / menR) + ry * aspect, Math.max(2, ry + 8.5), col);
      }
    }

    // 9. Rising boiling bubbles inside liquid (drawn slightly in front of surface)
    for (let b = 0; b < 3; b++) {
      const p = (t / N + b * 0.33) % 1;
      const bx = fx - 5.5 + b * 5.2 + Math.sin(p * 6 + b) * 1.1;
      const by = fy + 11.5 - p * 9.5;
      if (by > surfBase + 1.5) {
        dot3(bx, by, fr + 1, 6);
        dot3(bx + 1, by, fr + 1, 11);
      }
    }

    // 10. White vapor puffs rising inside glass dome & entering side arm
    for (let i = 0; i < 4; i++) {
      const p = (t / N + i * 0.25) % 1;
      let vx, vy;
      if (p < 0.62) {
        const u = p / 0.62;
        vx = fx + Math.sin(u * Math.PI * 2 + i) * 2.0;
        vy = fy - 1.5 - u * 23;
      } else {
        const u = (p - 0.62) / 0.38;
        vx = fx + u * 13;
        vy = 26.5 + u * 9;
      }
      sphere(vx, vy, fr + 2, p > 0.78 ? 1.5 : 2.3, (dx, dy) => (dx < 0 && dy < 0) ? 6 : 7);
    }

    // 11. Single falling condensate droplet under bent spout tip
    if (t >= 4 && t <= 38) {
      let dy = 58.5;
      if (t < 14) dy = 58.5 + ((t - 4) / 10) * 1.2;
      else if (t < 30) {
        const u = (t - 14) / 16;
        dy = 59.5 + u * u * 10.5;
      } else dy = 70;
      const dx0 = 70.5;
      if (t < 30) {
        const dyy = Math.min(69, Math.round(dy));
        dot3(dx0, dyy - 1, 14, 10);
        dot3(dx0 - 1, dyy, 14, 11); dot3(dx0, dyy, 14, 6); dot3(dx0 + 1, dyy, 14, 9);
        dot3(dx0 - 1, dyy + 1, 14, 10); dot3(dx0, dyy + 1, 14, 9); dot3(dx0 + 1, dyy + 1, 14, 8);
        dot3(dx0, dyy + 2, 14, 8);
      } else if (t < 34) {
        const p = t - 30;
        dot3(dx0 - p, 69, 14, 11);
        dot3(dx0 + p, 69, 14, 9);
        dot3(dx0, 68, 14, 6);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return distiller_iso;
},
function(){
const magnifyinglens_iso = (() => {
  // 凸レンズ　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#141324", // 1 K outline
    "#282a3e", // 2 frame dark
    "#444a64", // 3 frame mid
    "#727e9e", // 4 frame light
    "#1860a8", // 5 lens deep
    "#369ee4", // 6 lens mid
    "#70cefa", // 7 lens bright
    "#b6eeff", // 8 lens pale
    "#ffffff", // 9 pure white
    "#92c2ec", // 10 beam blue edge
    "#fff094", // 11 focal warm glow
    "#ffc848", // 12 focal gold
    "#ffffdc"  // 13 focal hot core
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // 2:1 iso optical axis tilts gently down-right (front-right = focal side)
  const ox = 38, oy = 40;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.65, oy + u * 0.30 + v * 0.36 - z, u * 0.3 + v * 0.8 + z * 0.05];
  }

  function beam3(u0, v0, z0, u1, v1, z1, edgeC, bright, tShift) {
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, z0 + (z1 - z0) * k);
      const pulseDot = bright && ((Math.floor(s + tShift) % 8) < 2);
      const core = pulseDot ? 13 : 9;
      dot3(sx, sy - 1, sz, edgeC);
      dot3(sx, sy + 1, sz, edgeC);
      dot3(sx, sy, sz + 0.3, core);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(phase); // bright peak at f=0
    const tShift = (t / N) * 24;

    // 1. Incoming 3 parallel light rays (left side -> lens plane u = -3)
    const zs = [-14, 0, 14];
    for (const z of zs) {
      beam3(-34, 0, z, -5, 0, z, 10, pulse > 0.62, -tShift);
      // Traveling bright sparkle bead
      const bu = -34 + (((t * 1.4 + (z + 20)) % 27));
      if (bu > -32 && bu < -7) {
        const [bx, by, bz] = proj(bu, 0, z);
        dot3(bx, by - 1, bz + 0.4, 9);
        dot3(bx, by + 1, bz + 0.4, 9);
      }
    }

    // 2. Converging 3 rays exiting lens (u = +5 -> focal point u = 30, v = 0, z = 0)
    const outEdge = pulse > 0.55 ? 11 : 10;
    for (const z of zs) {
      beam3(5, 0, z, 30, 0, 0, outEdge, pulse > 0.48, -tShift);
    }

    // 3. Thick 3D biconvex aqua glass lens inside black round bezel (plane u = 0, circular in v-z!)
    const R = 21.5;
    for (let v = -R - 2.5; v <= R + 2.5; v += 0.52) {
      for (let z = -R - 2.5; z <= R + 2.5; z += 0.52) {
        const r = Math.hypot(v, z);
        if (r > R + 2.6) continue;
        if (r > R - 0.6) {
          // Black outer frame ring thickness along u (-3.2..+3.2)
          for (let u = -3.2; u <= 3.2; u += 0.8) {
            const [sx, sy, sz] = proj(u, v, z);
            let col = 2;
            if (z > 10 && u < 0) col = 4;
            else if (z > -4 && v < 0) col = 3;
            else if (u > 1.8) col = 2;
            dot3(sx, sy, sz, col);
          }
        } else {
          // Double-convex curved glass volume thickness
          const rn = r / R;
          const halfU = 5.4 * (1 - rn * rn);
          for (const side of [-1, 1]) {
            const u = side * halfU;
            const [sx, sy, sz] = proj(u, v, z);
            let col = 7;
            if (rn > 0.84) col = side > 0 ? 5 : 6;
            else if (z > 2 && v < 6) col = 8;
            else if (z < -6) col = 6;
            // Glossy diagonal glass sheen streaks
            if (v >= -10 && v <= -1 && z >= 2 && z <= 14 && Math.abs(v + z - 3) < 2.2) col = 9;
            // Light rays glowing cleanly inside thick glass lens
            for (const rz of zs) {
              if (Math.abs(z - rz) < 1.3 && Math.abs(v) < 2.5) col = Math.abs(z - rz) < 0.6 ? 9 : 8;
            }
            dot3(sx, sy, sz + side * 0.2, col);
          }
        }
      }
    }

    // 4. Focal point starburst glowing brightly at (30, 0, 0)
    const [fx0, fy0, fz0] = proj(30, 0, 0);
    const fx = Math.round(fx0), fy = Math.round(fy0);
    const rCore = pulse > 0.68 ? 3 : pulse > 0.35 ? 2 : 1;
    const rSpoke = pulse > 0.68 ? 7 : pulse > 0.38 ? 5 : 3;
    for (let d = 1; d <= rSpoke; d++) {
      const sc = d <= rCore + 1 ? 13 : d <= rSpoke - 2 ? 11 : 12;
      dot3(fx + d, fy, fz0 + 5, sc);
      dot3(fx - d, fy, fz0 + 5, sc);
      dot3(fx, fy + d, fz0 + 5, sc);
      dot3(fx, fy - d, fz0 + 5, sc);
      if (d <= Math.round(rSpoke * 0.65)) {
        const dc = d <= rCore ? 11 : 12;
        dot3(fx + d, fy + d, fz0 + 5, dc);
        dot3(fx - d, fy - d, fz0 + 5, dc);
        dot3(fx + d, fy - d, fz0 + 5, dc);
        dot3(fx - d, fy + d, fz0 + 5, dc);
      }
    }
    for (let dy = -rCore; dy <= rCore; dy++) {
      for (let dx = -rCore; dx <= rCore; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rCore + 0.2) {
          dot3(fx + dx, fy + dy, fz0 + 6, d < rCore * 0.6 ? 9 : d < rCore ? 13 : 11);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magnifyinglens_iso;
},
function(){
const pendulumwave_iso = (() => {
  // 単振り子　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#181528", // 1 K outline
    "#4c5672", // 2 silver dark
    "#8290ae", // 3 silver mid
    "#bac8e0", // 4 silver light
    "#eaf2ff", // 5 silver bright
    "#ffffff", // 6 pure white
    "#744410", // 7 gold deep
    "#b07216", // 8 gold shade
    "#e4a822", // 9 gold mid
    "#fcd648", // 10 gold bright
    "#fff2a2", // 11 gold spec
    "#343a54"  // 12 string dark
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 33;
  function proj(u, v, z) {
    return [ox + u * 0.72 - v * 0.72, oy + u * 0.36 + v * 0.36 - z, u + v + z * 0.04];
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) {
        const [sx, sy, sz] = proj(u, v, z1);
        dot3(sx, sy, sz + 0.05, cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        const [sx, sy, sz] = proj(u, v1, z);
        dot3(sx, sy, sz, cLeft);
      }
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        const [sx, sy, sz] = proj(u1, v, z);
        dot3(sx, sy, sz, cRight);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Wide symmetric arc swing at f=0 showcasing classic right-front swing
    const angle = 0.58 * Math.cos((t / N) * Math.PI * 2);
    const armLen = 31;

    // 1. Isometric overhead silver mounting beam running along u (-23..23)
    box(-22, -2.2, 12.0, 22, 2.2, 15.8, 5, 4, 2);
    // Beveled silver end caps
    box(-24.2, -3.0, 10.8, -21.5, 3.0, 17.0, 6, 4, 2);
    box(21.5, -3.0, 10.8, 24.2, 3.0, 17.0, 5, 3, 2);
    // Central vertical clamp post & pivot bolt
    box(-2.2, -2.2, 7.6, 2.2, 2.2, 12.4, 5, 4, 2);
    box(-3.2, -3.0, 6.4, 3.2, 3.0, 9.2, 6, 3, 2);

    // Pivot point in world (0, 0, 6.4)
    const [pivX, pivY, pivZ] = proj(0, 0, 6.4);
    const bobU = Math.sin(angle) * armLen;
    const bobZ = 6.4 - Math.cos(angle) * armLen;
    const [bobX, bobY, bobDepth] = proj(bobU, 0, bobZ);

    // 2. Taut thin steel string from pivot to bob eyelet
    const steps = Math.ceil(Math.hypot(bobX - pivX, bobY - pivY) * 1.5);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      dot3(pivX + (bobX - pivX) * k, pivY + (bobY - pivY) * k, pivZ + (bobDepth - pivZ) * k - 1, 12);
    }

    // 3. Small gold eyelet loop above golden sphere
    const [eyeX, eyeY, eyeZ] = proj(Math.sin(angle) * (armLen - 8.5), 0, 6.4 - Math.cos(angle) * (armLen - 8.5));
    for (let dy = -1.6; dy <= 1.6; dy += 0.6) {
      for (let dx = -1.6; dx <= 1.6; dx += 0.6) {
        const d = Math.hypot(dx, dy);
        if (d <= 1.8 && d >= 0.6) dot3(eyeX + dx, eyeY + dy, eyeZ + 1, dy < 0 ? 10 : 8);
      }
    }

    // 4. Shiny 3D round golden bob sphere (radius 10)
    const r = 8.8;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const dz = Math.sqrt(r * r - d * d);
        const lx = dx + 3.4 - Math.sin(angle) * 1.6;
        const ly = dy + 3.6;
        const ld = Math.hypot(lx, ly);
        let col = 9;
        if (d > r - 1.2) col = (dx < 0 && dy < 0) ? 8 : 7;
        else if (ld < 2.4) col = 6;
        else if (ld < 4.2) col = 11;
        else if (ld < 7.2) col = 10;
        else if (dx > 2.8 || dy > 3.6) col = 8;
        if (d > r - 2.6 && dx > 3.5 && dy > 2.2) col = 7;
        if (d > r - 2.0 && d <= r - 0.9 && dx > 4.5 && dy > 4.5) col = 9;
        dot3(bobX + dx, bobY + dy, bobDepth + dz, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pendulumwave_iso;
},
function(){
const spacestation_iso = (() => {
  // 宇宙ステーション　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#16142a", // 1 K outline
    "#122456", // 2 solar deep navy
    "#1c3e8a", // 3 solar mid navy
    "#3062c0", // 4 solar bright blue
    "#62a8f0", // 5 solar sheen
    "#c4ecff", // 6 solar glint
    "#8898b8", // 7 module deep
    "#b6c6e0", // 8 module shade
    "#e0eaf8", // 9 module white-blue
    "#ffffff", // 10 pure white
    "#7a5c36", // 11 truss gold dark
    "#cea04a", // 12 truss gold bright
    "#3c4866", // 13 joint / port
    "#e84a3e"  // 14 red beacon
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.09 * Math.sin(phase);
    const bobZ = Math.sin(phase) * 1.4;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const shinePos = -32 + ((t * 1.7) % 72);
    const ox = 41, oy = 41;

    // 2:1 iso projector with gentle orbital roll tilt around v axis
    function proj(u, v, z) {
      const tu = u * cosT - z * sinT;
      const tz = u * sinT + z * cosT + bobZ;
      return [
        ox + tu * 0.72 - v * 0.45,
        oy + tu * 0.22 + v * 0.36 - tz * 0.85,
        tu * 0.2 + v * 0.8 + tz * 0.1
      ];
    }

    // Helper: 3D cylinder along u or v axis
    function cylAlongU(u0, u1, vC, zC, r) {
      for (let u = u0; u <= u1; u += 0.48) {
        const ring = (Math.abs(u) > u1 - 0.8 || Math.abs(Math.abs(u) - 5.2) < 0.7);
        for (let j = 0; j < 40; j++) {
          const a = (j / 40) * Math.PI * 2;
          const v = vC + Math.cos(a) * r;
          const z = zC + Math.sin(a) * r;
          const [sx, sy, sz] = proj(u, v, z);
          let col = Math.sin(a) > 0.5 ? 10 : Math.sin(a) > 0.0 ? 9 : Math.cos(a) < 0 ? 8 : 7;
          if (ring) col = 13;
          dot3(sx, sy, sz, col);
        }
      }
      // Circular end caps
      for (const u of [u0, u1]) {
        for (let dv = -r; dv <= r; dv += 0.55) {
          for (let dz = -r; dz <= r; dz += 0.55) {
            if (Math.hypot(dv, dz) > r) continue;
            const [sx, sy, sz] = proj(u, vC + dv, zC + dz);
            dot3(sx, sy, sz + (u === u1 ? 0.2 : -0.2), Math.hypot(dv, dz) < r * 0.5 ? 13 : 8);
          }
        }
      }
    }

    function cylAlongV(v0, v1, uC, zC, r) {
      for (let v = v0; v <= v1; v += 0.48) {
        const ring = (Math.abs(v) > v1 - 0.8 || Math.abs(Math.abs(v) - 4.8) < 0.7);
        for (let j = 0; j < 40; j++) {
          const a = (j / 40) * Math.PI * 2;
          const u = uC + Math.cos(a) * r;
          const z = zC + Math.sin(a) * r;
          const [sx, sy, sz] = proj(u, v, z);
          let col = Math.sin(a) > 0.55 ? 10 : Math.sin(a) > 0.05 ? 9 : Math.cos(a) < 0 ? 8 : 7;
          if (ring) col = 13;
          dot3(sx, sy, sz, col);
        }
      }
      // Porthole cupola circle facing front-right/top
      for (let dv = -r; dv <= r; dv += 0.55) {
        for (let dz = -r; dz <= r; dz += 0.55) {
          if (Math.hypot(dv, dz) > r) continue;
          const [sx, sy, sz] = proj(uC + dv, v1, zC + dz);
          dot3(sx, sy, sz + 0.3, Math.hypot(dv, dz) < r * 0.45 ? 4 : 13);
        }
      }
    }

    // 1. Main gold/bronze central truss spine along u (-28..28)
    for (let u = -28; u <= 28; u += 0.5) {
      const joint = Math.floor(u + 30) % 4 === 0;
      for (let v = -1.6; v <= 1.6; v += 0.65) {
        for (let z = -1.6; z <= 1.6; z += 0.65) {
          const [sx, sy, sz] = proj(u, v, z);
          const col = joint ? 13 : z > 0.3 ? 12 : v > 0.3 ? 11 : 8;
          dot3(sx, sy, sz, col);
        }
      }
    }

    // 2. Four large navy solar wings in true iso tilted slab planes (2 left, 2 right)
    const wingBands = [
      [-28, -20.5], [-19, -11.5],
      [11.5, 19], [20.5, 28]
    ];
    for (const [u0, u1] of wingBands) {
      for (const sideV of [-1, 1]) {
        const vStart = sideV < 0 ? -24.5 : 3.2;
        const vEnd = sideV < 0 ? -3.2 : 24.5;
        for (let u = u0; u <= u1; u += 0.45) {
          for (let v = vStart; v <= vEnd; v += 0.45) {
            const border = (u < u0 + 0.8 || u > u1 - 0.8 || v < vStart + 0.8 || v > vEnd - 0.8);
            const cellX = Math.abs(((Math.abs(u) % 2.8) - 1.4)) > 1.15;
            const cellY = Math.abs(((Math.abs(v) % 3.6) - 1.8)) > 1.5;
            const sd = (u * 0.8 + v * 0.55) - shinePos;
            let col;
            if (border) col = 11;
            else if (cellX || cellY) col = (sd > -2 && sd < 3) ? 4 : 2;
            else if (sd > -1.3 && sd < 1.3) col = 6;
            else if (sd > -4.2 && sd < 4.2) col = 5;
            else col = sideV < 0 ? 4 : 3;
            const [sx, sy, sz] = proj(u, v, 0.5);
            dot3(sx, sy, sz, col);
            // Underside rim thickness
            if (v > vEnd - 0.9 || u > u1 - 0.9) {
              const [ux, uy, uz] = proj(u, v, -0.8);
              dot3(ux, uy, uz, 11);
            }
          }
        }
      }
    }

    // 3. White cylindrical central module cross (pressurized core)
    cylAlongU(-10.5, 10.5, 0, 0, 4.6);
    cylAlongV(-12.5, 12.5, 0, 0, 4.5);

    // Upper small docking cupola module + blinking red beacon
    for (let z = 3.6; z <= 8.4; z += 0.55) {
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const [sx, sy, sz] = proj(Math.cos(a) * 3.0, Math.sin(a) * 3.0, z);
        dot3(sx, sy, sz + 0.5, z > 7.5 ? 13 : Math.cos(a) < 0 ? 10 : 8);
      }
    }
    // Porthole blue glass dot on top module
    const [px, py, pz] = proj(0, 3.0, 2.0);
    dot3(px, py, pz + 3.0, 4);
    dot3(px - 1, py - 1, pz + 3.2, 6);

    if ((t % 24) < 10) {
      const [bx, by, bz] = proj(0, 0, 9.8);
      dot3(bx, by, bz + 5, 14);
      dot3(bx + 1, by, bz + 5, 14);
      dot3(bx, by - 1, bz + 5, 14);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spacestation_iso;
},
function(){
const firstaidbox_iso = (() => {
  // 救急箱　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#19162a", // 1 K outline
    "#8a98b6", // 2 box deep
    "#b8c6e0", // 3 box shade
    "#e0eaf8", // 4 box main white-cool
    "#ffffff", // 5 pure white
    "#9a162a", // 6 cross dark red
    "#e22838", // 7 cross vivid red
    "#ff7276", // 8 cross highlight
    "#586280", // 9 latch dark
    "#9caac8", // 10 latch mid
    "#dce8f8", // 11 latch light
    "#34364e", // 12 interior dark
    "#f4c4c4"  // 13 red sheen
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const ox = 40, oy = 47;
  function proj(u, v, z) {
    return [ox + u * 0.86 - v * 0.86, oy + u * 0.43 + v * 0.43 - z, u + v + z * 0.04];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const openAmt = pulse(t, 4, 14, 24, 34);
    const lidAng = openAmt * 0.34;
    const shinePos = -24 + ((t * 1.9) % 62);

    const U = 19, V = 13, baseZ0 = -13, baseZ1 = 7;

    // 1. Lower white metal box body (rounded bevels along front edges)
    for (let u = -U; u <= U; u += 0.45) {
      for (let z = baseZ0; z <= baseZ1; z += 0.45) {
        if ((u < -U + 1.5 || u > U - 1.5) && z < baseZ0 + 1.5) continue;
        // Front-left face (v = +V)
        const [sx, sy, sz] = proj(u, V, z);
        let col = 4;
        if (z < baseZ0 + 2.2) col = 3;
        else if (z > baseZ1 - 1.1) col = 5;
        else if (u < -U + 1.6) col = 5;
        else if (u > U - 1.6) col = 3;
        // Raised red cross emblem on front-left face!
        const inVert = Math.abs(u) <= 3.1 && Math.abs(z + 3.0) <= 6.8;
        const inHorz = Math.abs(u) <= 7.0 && Math.abs(z + 3.0) <= 2.9;
        if (inVert || inHorz) {
          col = 7;
          if (z > 2.8 || (u < -2.4 && inHorz)) col = 8;
          else if (z < -8.6 || u > 6.2) col = 6;
          const sd = (u + z * 0.6) - shinePos * 0.45;
          if (sd > -1.4 && sd < 1.4) col = 5;
          else if (sd >= 1.4 && sd < 3.4) col = 13;
        }
        dot3(sx, sy, sz, col);
      }
    }
    // Right shaded side face (u = +U)
    for (let v = -V; v <= V; v += 0.45) {
      for (let z = baseZ0; z <= baseZ1; z += 0.45) {
        if ((v < -V + 1.5 || v > V - 1.5) && z < baseZ0 + 1.5) continue;
        const [sx, sy, sz] = proj(U, v, z);
        const col = z < baseZ0 + 2.0 ? 2 : z > baseZ1 - 1.2 ? 4 : 3;
        dot3(sx, sy, sz, col);
      }
    }
    // Interior recessed dark cavity & glimpse of red medical kit supply when lid lifts!
    if (openAmt > 0.05) {
      for (let u = -U + 0.8; u <= U - 0.8; u += 0.55) {
        for (let v = -V + 0.8; v <= V - 0.8; v += 0.55) {
          const [sx, sy, sz] = proj(u, v, baseZ1 - 0.2);
          let col = 12;
          if (openAmt > 0.35 && u > -10 && u < -1 && v > -4 && v < 7) col = 7;
          if (openAmt > 0.35 && u > 2 && u < 12 && v > -5 && v < 6) col = 4;
          dot3(sx, sy, sz + 0.08, col);
        }
      }
    }

    // Helper: hinge rotation on back edge (v = -V, z = baseZ1) lifting front lid upward!
    function lidProj(u, v, z) {
      const dv = v - (-V);
      const dz = z - baseZ1;
      const cosL = Math.cos(lidAng), sinL = Math.sin(lidAng);
      const nv = -V + dv * cosL - dz * sinL;
      const nz = baseZ1 + dv * sinL + dz * cosL;
      return proj(u, nv, nz);
    }

    const lidU = U + 0.6, lidV = V + 0.6, lidH = 5.4;
    // Lid top surface
    for (let u = -lidU; u <= lidU; u += 0.45) {
      for (let v = -lidV; v <= lidV; v += 0.45) {
        const [sx, sy, sz] = lidProj(u, v, baseZ1 + lidH);
        let col = 5;
        if (u > lidU - 2.2 || v > lidV - 1.8) col = 4;
        // Subtle red cross emblem echoed on top center too
        if ((Math.abs(u) <= 2.4 && Math.abs(v) <= 5.2) || (Math.abs(u) <= 5.4 && Math.abs(v) <= 2.3)) {
          col = 7;
          const sd = (u + v * 0.6) - shinePos * 0.5;
          if (sd > -1.6 && sd < 1.4) col = 5;
          else if (sd >= 1.4 && sd < 3.4) col = 13;
        }
        dot3(sx, sy, sz + 0.12, col);
      }
    }
    // Lid front-left skirt rim
    for (let u = -lidU; u <= lidU; u += 0.45) {
      for (let z = baseZ1; z <= baseZ1 + lidH; z += 0.45) {
        const [sx, sy, sz] = lidProj(u, lidV, z);
        const col = z > baseZ1 + lidH - 1.1 ? 5 : z < baseZ1 + 1.2 ? 2 : 4;
        dot3(sx, sy, sz + 0.08, col);
      }
    }
    // Lid right skirt rim
    for (let v = -lidV; v <= lidV; v += 0.45) {
      for (let z = baseZ1; z <= baseZ1 + lidH; z += 0.45) {
        const [sx, sy, sz] = lidProj(lidU, v, z);
        const col = z > baseZ1 + lidH - 1.1 ? 4 : z < baseZ1 + 1.2 ? 2 : 3;
        dot3(sx, sy, sz + 0.08, col);
      }
    }

    // Two silver clamping latches on front-left rim
    for (const lu of [-10.5, 10.5]) {
      for (let u = lu - 2.6; u <= lu + 2.6; u += 0.45) {
        for (let z = baseZ1 - 2.8; z <= baseZ1 + 3.0; z += 0.45) {
          const [sx, sy, sz] = lidProj(u, lidV + 0.9, z);
          let col = 10;
          if (z > baseZ1 + 2.0 || u < lu - 1.6) col = 11;
          else if (z < baseZ1 - 1.8 || u > lu + 1.6) col = 9;
          else if (Math.abs(z - baseZ1) < 0.6) col = 1;
          dot3(sx, sy, sz + 0.4, col);
        }
      }
    }

    // Curved white carrying handle mounted on top center of lid
    for (let u = -9.5; u <= 9.5; u += 0.40) {
      const archZ = baseZ1 + lidH + (Math.abs(u) < 6.5 ? 8.2 : 8.2 - (Math.abs(u) - 6.5) * 2.5);
      const startZ = Math.abs(u) < 6.5 ? archZ - 3.4 : baseZ1 + lidH;
      for (let v = -2.0; v <= 2.0; v += 0.45) {
        for (let z = startZ; z <= archZ; z += 0.45) {
          const [sx, sy, sz] = lidProj(u, v, z);
          let col = 4;
          if (z > archZ - 1.0) col = 5;
          else if (v > 0.7 || z < startZ + 0.9) col = 2;
          // Silver mount brackets at base ends
          if (z < baseZ1 + lidH + 2.2) col = v < 0 ? 11 : 9;
          dot3(sx, sy, sz + 0.45, col);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return firstaidbox_iso;
},
function(){
const ivstand_iso = (() => {
  // 点滴スタンド　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#18162a", // 1 K outline
    "#485472", // 2 silver dark
    "#7e8eae", // 3 silver mid
    "#b6c4e0", // 4 silver light
    "#e4eeff", // 5 silver hi
    "#ffffff", // 6 pure white
    "#426298", // 7 bag edge dark
    "#88b2e0", // 8 bag clear light
    "#ceecff", // 9 bag bright tint
    "#207ee0", // 10 fluid mid blue
    "#5eccff", // 11 fluid bright cyan
    "#b4f4ff", // 12 fluid foam/top
    "#262a3e", // 13 caster wheel dark
    "#5c627c"  // 14 wheel hub
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 44, oy = 63, aspect = 0.44;
  function iso(rx, ry, z) {
    return [ox + rx, oy + ry * aspect - z, ry + z * 0.08];
  }

  function seg3(x0, y0, z0, x1, y1, z1, r, fn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, (y1 - y0) * aspect, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const rx = x0 + (x1 - x0) * k, ry = y0 + (y1 - y0) * k, z = z0 + (z1 - z0) * k;
      const [sx, sy, sz] = iso(rx, ry, z);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r) dot3(sx + dx, sy + dy, sz + 0.5, fn(dx, dy, k));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;

    // 1. Five-legged isometric radial caster base!
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.25;
      const lx = Math.cos(a) * 21, ly = Math.sin(a) * 21;
      seg3(0, 0, 2.2, lx, ly, 0.5, 1.5, (dx, dy) => dy < -0.2 ? 5 : dy > 0.6 ? 2 : 3);
      // Small caster wheel resting under leg end
      const [wx, wy, wz] = iso(lx, ly, -1.5);
      for (let dy = -2.2; dy <= 2.2; dy++) {
        for (let dx = -2.2; dx <= 2.2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.2) dot3(wx + dx, wy + dy, wz + 0.8, d < 0.9 ? 14 : (dx < -0.5 && dy < -0.5) ? 14 : 13);
        }
      }
    }
    // Center collar hub on base
    seg3(0, 0, 1.0, 0, 0, 5.2, 3.6, (dx) => dx < -1 ? 5 : dx > 1.2 ? 2 : 3);

    // 2. Tall vertical silver telescopic pole
    for (let z = 5; z <= 55; z += 0.45) {
      const r = z < 26 ? 2.1 : 1.5;
      const [sx, sy, sz] = iso(0, 0, z);
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        dot3(sx + dx, sy, sz + 1.0, dx < -0.4 ? 5 : dx > 0.5 ? 2 : 4);
      }
    }
    // Height adjustment knob clamp collar
    seg3(0, 0, 25, 0, 0, 28.5, 2.8, (dx) => dx < -0.5 ? 5 : dx > 0.8 ? 2 : 3);
    seg3(-3.8, 1.0, 26.8, 0, 0, 26.8, 1.1, () => 2);

    // 3. Curved top hook bar extending left (-16) and counter-hook right (+7)
    seg3(-15.5, 0, 54.5, 7, 0, 54.5, 1.15, (dx, dy) => dy < 0 ? 5 : 2);
    seg3(-15.5, 0, 54.5, -16, 0, 50.5, 1.0, () => 3);
    seg3(7, 0, 54.5, 7.5, 0, 52.0, 1.0, () => 4);

    // 4. Transparent plump 3D IV fluid bag hanging from left hook (rx = -15.5)
    const bagRx = -15.5;
    // Hanging loop
    seg3(bagRx, 0, 51, bagRx, 0, 48.5, 0.9, () => 8);
    for (let z = 27; z <= 48; z += 0.45) {
      const u = (z - 27) / 21; // 0 bot -> 1 top
      const edgeTaper = (u < 0.14 || u > 0.86) ? 0.65 + Math.sin(Math.min(u, 1 - u) / 0.14 * Math.PI * 0.5) * 0.35 : 1.0;
      const rw = 8.4 * edgeTaper;
      const rd = 4.2 * edgeTaper;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const liqZ = 39 + Math.sin(c * 2.2 + phase * 2) * 1.15;
        let col = 9;
        if (c < -0.78 || u > 0.94) col = 8;
        if (c > 0.78 || u < 0.06) col = 7;
        if (z <= liqZ) {
          if (z > liqZ - 1.4) col = 12;
          else if (c > 0.45 || u < 0.14) col = 10;
          else col = 11;
        }
        // Vertical crisp specular glint & subtle volume tick marks
        if (c > -0.68 && c < -0.46 && s > 0.3 && u > 0.15 && u < 0.85) col = 6;
        if (c > 0.18 && c < 0.55 && s > 0.5 && Math.round(z) % 4 === 0 && u > 0.18 && u < 0.78) col = 7;
        const [sx, sy, sz] = iso(bagRx + c * rw, s * rd, z);
        dot3(sx, sy, sz + 3.0, col);
      }
    }
    // Lower port nozzle + clear drip chamber
    seg3(bagRx, 0, 27, bagRx, 0, 23.5, 1.5, (dx) => dx < 0 ? 9 : 7);
    for (let z = 14; z <= 23.5; z += 0.45) {
      const [sx, sy, sz] = iso(bagRx, 0, z);
      for (let dx = -2.4; dx <= 2.4; dx += 0.55) {
        let col = dx < -1.2 ? 6 : dx > 1.2 ? 7 : 9;
        if (z < 17) col = dx < 0 ? 12 : 11;
        dot3(sx + dx, sy, sz + 3.5, col);
      }
    }
    // Falling droplet inside drip chamber
    const dropZ = 22.5 - ((t % 24) / 24) * 5.2;
    const [drx, dry, drz] = iso(bagRx, 0, dropZ);
    dot3(drx, dry, drz + 4.5, 10);
    dot3(drx, dry - 1, drz + 4.5, 6);

    // 5. Curved drooping IV tubing returning cleanly to pole clamp
    const pts = [
      [bagRx, 0, 14], [bagRx, 0, 10], [bagRx + 2.5, 1.5, 7],
      [bagRx + 7.5, 2.0, 6.5], [bagRx + 12.5, 1.8, 9],
      [bagRx + 14.5, 1.0, 14], [bagRx + 14.8, 0.5, 21], [-1.5, 0, 26]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      seg3(pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], 0.9, (dx) => dx < 0 ? 8 : 7);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ivstand_iso;
},
function(){
const blisterpack_iso = (() => {
  // 錠剤シート　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1a182c", // 1 K outline
    "#5e6886", // 2 foil deep
    "#929ebc", // 3 foil mid
    "#c2cee4", // 4 foil light
    "#e8f0fc", // 5 foil pale
    "#ffffff", // 6 pure white
    "#6686b2", // 7 blister rim
    "#b0d4f4", // 8 blister dome cyan
    "#cedaec", // 9 pill side shadow
    "#9cacca", // 10 pill deep
    "#78809c", // 11 cavity dark
    "#424862"  // 12 cavity deep
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const ox = 40, oy = 44;
  function proj(u, v, z) {
    return [ox + u * 0.86 - v * 0.86, oy + u * 0.43 + v * 0.43 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const shinePos = -26 + ((t * 2.2) % 86);
    const popAmt = pulse(t, 8, 16, 26, 36);
    const popZ = popAmt * 11.0;

    // 1. Thick beveled silver aluminum blister sheet lying diagonally in 2:1 iso
    const U = 24, V = 16.5;
    for (let u = -U; u <= U; u += 0.42) {
      for (let v = -V; v <= V; v += 0.42) {
        const dx = Math.max(0, Math.abs(u) - (U - 2.6));
        const dy = Math.max(0, Math.abs(v) - (V - 2.6));
        if (Math.hypot(dx, dy) > 2.6) continue;
        // Thin metallic slab bottom thickness
        const nearEdge = (u > U - 0.9 || v > V - 0.9 || Math.hypot(dx, dy) > 1.8);
        if (nearEdge) {
          for (let z = -3.0; z <= 0; z += 0.7) {
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, z < -1.8 ? 2 : 3);
          }
        }
        // Aluminum top foil face
        let col = 4;
        if (Math.hypot(dx, dy) > 1.7) col = (u + v > 4) ? 2 : 5;
        else if (u > U - 1.8 || v > V - 1.8) col = 3;
        else if (u < -U + 1.8 || v < -V + 1.8) col = 5;
        // Faint embossed dimple foil edge texture
        if (((Math.round(u + v) % 3) === 0) && (Math.abs(u) > U - 2.5 || Math.abs(v) > V - 2.5)) col = 3;
        // Center perforation score line across width
        if (Math.abs(u) < 0.45 && Math.abs(v) < V - 2 && (Math.floor(v + 30) % 3 !== 0)) col = 2;
        // Sweeping diagonal white sheen across aluminum foil
        const sd = (u + v * 0.7) - shinePos * 0.65;
        if (sd > -2.5 && sd < 2.2) col = 6;
        else if (sd >= 2.2 && sd < 5.0) col = 5;
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.05, col);
      }
    }

    // 2. Six 3D white round pills nested inside clear iso blister domes (3x2 grid)
    const uCols = [-14.2, 0, 14.2];
    const vRows = [-7.8, 7.8];
    const r = 5.6;
    for (let ci = 0; ci < 3; ci++) {
      for (let ri = 0; ri < 2; ri++) {
        const pu = uCols[ci];
        const pv = vRows[ri];
        const isPopped = (ci === 2 && ri === 0); // top-right pill pops out!
        if (isPopped && popZ > 0.6) {
          // Dark pushed-out cavity hole on sheet surface
          for (let du = -r; du <= r; du += 0.45) {
            for (let dv = -r; dv <= r; dv += 0.45) {
              const d = Math.hypot(du, dv);
              if (d <= r) {
                const [sx, sy, sz] = proj(pu + du, pv + dv, 0.1);
                dot3(sx, sy, sz + 0.2, d > r - 1.4 ? 12 : 11);
              }
            }
          }
        }
        const pzBase = isPopped ? popZ : 0;
        // Pill cylinder dome height + clear blister rim lip
        for (let du = -r - 1.2; du <= r + 1.2; du += 0.42) {
          for (let dv = -r - 1.2; dv <= r + 1.2; dv += 0.42) {
            const d = Math.hypot(du, dv);
            if (d > r + 1.1) continue;
            if (d > r - 0.1 && !isPopped) {
              const [sx, sy, sz] = proj(pu + du, pv + dv, pzBase + 0.4);
              dot3(sx, sy, sz + 0.4, (du + dv < 0) ? 8 : 7);
              continue;
            }
            if (d > r - 0.2) continue;
            const domeZ = pzBase + 1.4 + Math.sqrt(Math.max(0, 1 - (d / r) * (d / r))) * 3.8;
            // Pill side cylinder wall
            if (d > r - 1.0) {
              for (let z = pzBase + 0.3; z <= pzBase + 2.4; z += 0.7) {
                const [sx, sy, sz] = proj(pu + du, pv + dv, z);
                dot3(sx, sy, sz + 0.5, (du > 0 || dv > 0) ? 10 : 9);
              }
            }
            let col = 6;
            if (d > r - 1.4 && (du > 1 || dv > 1)) col = 10;
            else if (du > 1.8 || dv > 1.8) col = 9;
            // Bisecting pill score line
            if (Math.abs(du) < 0.42 && d < r - 1.6) col = 9;
            // Clear cyan-white dome reflection arc
            if (!isPopped && du < -1.0 && dv < -1.0 && d > 1.8 && d < 4.2) col = 8;
            if (!isPopped && Math.hypot(du + 2.2, dv + 2.2) < 1.1) col = 6;
            const [sx, sy, sz] = proj(pu + du, pv + dv, domeZ);
            dot3(sx, sy, sz + 0.65, col);
          }
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blisterpack_iso;
},
function(){
const ecgmonitor_iso = (() => {
  // 心電図モニター　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161428", // 1 K outline
    "#8292b2", // 2 body deep
    "#b6c4e0", // 3 body shade
    "#e2eaf8", // 4 white bezel
    "#ffffff", // 5 pure white
    "#0e1a38", // 6 navy screen bg
    "#183056", // 7 subtle grid
    "#128048", // 8 green dim
    "#2ad670", // 9 green bright
    "#8effae", // 10 green lead glow
    "#e4ffec", // 11 lead spark
    "#ac182c", // 12 heart dark
    "#f23042", // 13 heart bright
    "#ff8688", // 14 heart hi
    "#4c5876"  // 15 button/foot dark
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 42, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.72, oy + u * 0.34 + v * 0.38 - z, u + v * 1.1 + z * 0.05];
  }

  function ecgOffset(u) {
    if (u > 0.14 && u < 0.24) return 3.2 * Math.sin(((u - 0.14) / 0.10) * Math.PI);
    if (u >= 0.34 && u < 0.38) return -3.8 * ((u - 0.34) / 0.04);
    if (u >= 0.38 && u < 0.43) return -3.8 + 19.0 * ((u - 0.38) / 0.05);
    if (u >= 0.43 && u < 0.48) return 15.2 - 21.2 * ((u - 0.43) / 0.05);
    if (u >= 0.48 && u < 0.53) return -6.0 + 6.0 * ((u - 0.48) / 0.05);
    if (u >= 0.64 && u < 0.78) return 4.4 * Math.sin(((u - 0.64) / 0.14) * Math.PI);
    return 0;
  }

  const heartBig = [".rr.rr.", "rHRrRRr", "rRRRRRR", ".rRRRd.", "..rRd..", "...d..."];
  const heartSmall = [".r.r.", "rHRRr", ".RRd.", "..d.."];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const U = 20, V = 11.5, Z0 = -12, Z1 = 21;

    // 1. Two sturdy dark-gray base feet underneath monitor
    for (const fu of [-12, 12]) {
      for (let u = fu - 3.6; u <= fu + 3.6; u += 0.5) {
        for (let v = -V + 2; v <= V - 1; v += 0.6) {
          for (let z = Z0 - 3.6; z <= Z0; z += 0.6) {
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, v > V - 2 ? 15 : 2);
          }
        }
      }
    }

    // 2. Main chunky white 3D monitor cabinet (top, front-left bezel, right-side vented panel)
    // Top face (z = Z1)
    for (let u = -U; u <= U; u += 0.45) {
      for (let v = -V; v <= V; v += 0.45) {
        const [sx, sy, sz] = proj(u, v, Z1);
        const col = (u > U - 2 || v > V - 1.5) ? 4 : 5;
        dot3(sx, sy, sz + 0.08, col);
      }
    }
    // Right shaded side panel (u = +U) with ventilation louvre slots
    for (let v = -V; v <= V; v += 0.45) {
      for (let z = Z0; z <= Z1; z += 0.45) {
        const [sx, sy, sz] = proj(U, v, z);
        let col = z < Z0 + 2.5 ? 2 : 3;
        if (v > -6 && v < 6 && z > 0 && z < 12 && Math.round(z) % 3 === 0) col = 2;
        dot3(sx, sy, sz, col);
      }
    }
    // Front-left face (v = +V) housing recessed navy display + lower controls
    const spanU = 33.0;
    const headIdx = (Math.floor((t / N) * spanU) + 17) % spanU;
    for (let u = -U; u <= U; u += 0.45) {
      for (let z = Z0; z <= Z1; z += 0.45) {
        const [sx, sy, sz] = proj(u, V, z);
        let col = 4;
        if (z < Z0 + 2.5 || u > U - 2.0) col = 3;
        else if (u < -U + 2.0 || z > Z1 - 1.5) col = 5;

        // Recessed navy display frame (u: -16.5..16.5, z: -3.5..17)
        if (u >= -17.3 && u <= 17.3 && z >= -4.3 && z <= 17.8) {
          if (u < -16.3 || u > 16.3 || z < -3.3 || z > 16.8) {
            col = 2;
          } else {
            col = 6;
            const ui = Math.round(u + 16.3);
            const zi = Math.round(z + 3.3);
            if ((zi % 5 === 0 && (ui & 1) === 0) || (ui % 5 === 0 && (zi & 1) === 0)) col = 7;
          }
        }
        // Bottom bezel indicator & control buttons (no digits)
        if (z >= -9.8 && z <= -7.2) {
          if (u >= -15.5 && u <= -11.5) col = (u < -14.5 && z > -8.2) ? 10 : 9;
          else if ((u >= -6 && u <= -2.5) || (u >= 0.5 && u <= 4.0) || (u >= 7 && u <= 10.5)) {
            col = z > -8.0 ? 3 : 15;
          } else if (u >= 13 && u <= 16.5) {
            col = 15;
          }
        }
        dot3(sx, sy, sz, col);
      }
    }

    // 3. Sweeping green ECG trace plotted crisply onto front-left display plane
    let prevX = 0, prevY = 0, prevZ = 0;
    for (let i = 0; i < spanU; i++) {
      const uNorm = i / spanU;
      const uWorld = -16.0 + i;
      const pz = Math.max(-2.5, Math.min(15.8, Math.round(3.0 + ecgOffset(uNorm))));
      const dist = (headIdx - i + spanU) % spanU;
      let col = 8;
      if (dist <= 2) col = 11;
      else if (dist <= 9) col = 10;
      else if (dist <= 22) col = 9;
      else if (dist > 28) col = 0;
      const [sx0, sy0, sz0] = proj(uWorld, V, pz);
      const ix = Math.round(sx0), iy = Math.round(sy0);
      if (col) {
        if (i === 0 || (headIdx - i + 1 + spanU) % spanU > 28) {
          dot3(ix, iy, sz0 + 0.55, col);
        } else {
          const steps = Math.max(1, Math.abs(ix - prevX), Math.abs(iy - prevY));
          for (let s = 0; s <= steps; s++) {
            const k = s / steps;
            const px = Math.round(prevX + (ix - prevX) * k);
            const py = Math.round(prevY + (iy - prevY) * k);
            dot3(px, py, Math.max(sz0, prevZ) + 0.55, col);
            if (dist <= 10) dot3(px, py + 1, Math.max(sz0, prevZ) + 0.45, dist <= 2 ? 10 : 8);
          }
        }
      }
      prevX = ix; prevY = iy; prevZ = sz0;
    }

    // 4. Pulsing small red heart in top-right corner of screen
    const beat = (headIdx >= 10 && headIdx <= 21);
    const spr = beat ? heartBig : heartSmall;
    const hOX = 11.2, hOZ = 13.0;
    for (let r = 0; r < spr.length; r++) {
      for (let k = 0; k < spr[r].length; k++) {
        const ch = spr[r][k];
        if (ch === ".") continue;
        const col = ch === "H" ? 14 : ch === "d" ? 12 : 13;
        const [sx, sy, sz] = proj(hOX + (k - spr[0].length * 0.5) * 1.15, V, hOZ + (spr.length * 0.5 - r) * 1.25);
        dot3(sx, sy, sz + 0.6, col);
      }
    }

    // Tiny carrying handle arch along top back edge
    for (let u = -9; u <= 9; u += 0.45) {
      const zH = Z1 + (Math.abs(u) < 6.5 ? 4.4 : 4.4 - (Math.abs(u) - 6.5) * 1.6);
      const [sx, sy, sz] = proj(u, -2.0, zH);
      dot3(sx, sy, sz + 0.3, zH > Z1 + 3.0 ? 5 : 3);
      dot3(sx, sy + 1, sz + 0.25, 3);
      dot3(sx, sy + 2, sz + 0.2, 2);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ecgmonitor_iso;
},
function(){
const medicinebottle_iso = (() => {
  // 薬瓶　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c1216", // 1 K outline
    "#5e2a10", // 2 amber deep
    "#984814", // 3 amber mid-dark
    "#d4721c", // 4 amber warm mid
    "#f4a838", // 5 amber bright
    "#ffe280", // 6 amber glow hi
    "#ffffff", // 7 pure white
    "#e0e8f6", // 8 white label shade
    "#a4b2cc", // 9 white cap deep
    "#c6d2e8", // 10 white cap mid
    "#763410"  // 11 inner dark pill shadow
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.08 * Math.cos(phase);
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const specShift = Math.sin(phase) * 0.25;
    const innerShift = -Math.sin(phase) * 0.22;

    const cx = 40, cy = 43, aspect = 0.44;
    function plotTilt(lx, ly, lz, col) {
      // Gentle left-right sway tilt in screen plane around bottle center
      const rx = lx * cosT - lz * sinT;
      const rz = lx * sinT + lz * cosT;
      dot3(cx + rx, cy + ly * aspect - rz, ly + rz * 0.04, col);
    }

    // 1. Rounded amber glass prescription bottle body (z: -24..+13)
    const R = 18.2;
    for (let z = -23.5; z <= 12.5; z += 0.40) {
      let r = R;
      if (z > 4.0) {
        const u = (z - 4.0) / 8.5;
        r = 8.4 + (R - 8.4) * Math.sqrt(Math.max(0, 1 - u * u));
      } else if (z < -18.5) {
        const u = (-18.5 - z) / 5.0;
        r = R - 3.6 * u * u;
      }
      const segs = 128;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15 && z < 4) continue;
        let col = 4;
        if (c < -0.64) col = 5;
        else if (c > 0.58 || z < -20.5) col = 2;
        else if (c > 0.28 || z < -17.5) col = 3;

        // Inner swaying round pill/liquid dark shadow inside lower amber glass
        if (z >= -20 && z <= -9 && s > 0.25 && Math.hypot(c - innerShift, (z + 14.5) / 6.2) < 0.65) {
          col = 11;
        }
        // Clean blank white label band wrapping around middle curvature (no text)
        if (z >= -10.5 && z <= 2.5 && s > 0.05) {
          if (z < -9.5 || z > 1.5) col = 8;
          else if (c > 0.52) col = 9;
          else if (c > 0.20) col = 8;
          else col = 7;
        }
        // Sliding glossy white reflection highlight on amber shoulder & lower glass
        if (z >= 4.0 && z <= 11.5 && s > 0.3 && Math.abs(c + 0.42 - specShift) < 0.16) {
          col = Math.abs(c + 0.42 - specShift) < 0.08 ? 7 : 6;
        }
        if (z >= -20.0 && z <= -12.0 && s > 0.3 && Math.abs(c + 0.48 - specShift * 0.7) < 0.13) {
          col = 6;
        }
        if (z >= -9.0 && z <= 1.5 && s > 0.3 && Math.abs(c + 0.62 - specShift * 0.4) < 0.09) {
          col = 8;
        }
        plotTilt(c * r, s * r, z, col);
      }
    }

    // 2. Short amber neck cylinder (z: 12.5..18)
    for (let z = 12.5; z <= 17.5; z += 0.42) {
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.1) continue;
        const col = z > 16.0 ? 2 : c < -0.35 ? 5 : c > 0.4 ? 2 : 4;
        plotTilt(c * 8.4, s * 8.4, z, col);
      }
    }

    // 3. Ridged white child-safety screw cap (cylindrical side + flat oval top!)
    const capR = 11.6, capZ0 = 17.5, capZ1 = 26.5;
    for (let z = capZ0; z <= capZ1; z += 0.42) {
      for (let j = 0; j < 88; j++) {
        const a = (j / 88) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.2) continue;
        const ridge = Math.cos(a * 22) > 0.45;
        let col = 7;
        if (z < capZ0 + 1.2) col = 9;
        else if (c > 0.58) col = ridge ? 9 : 10;
        else if (c > 0.12) col = ridge ? 10 : 8;
        else if (c < -0.6) col = 7;
        else col = ridge ? 8 : 7;
        plotTilt(c * capR, s * capR, z, col);
      }
    }
    // Flat white oval top cap disc
    for (let rx = -capR; rx <= capR; rx += 0.45) {
      for (let ry = -capR; ry <= capR; ry += 0.45) {
        const d = Math.hypot(rx, ry);
        if (d > capR) continue;
        const col = d > capR - 1.4 && ry > 0 ? 10 : rx > 4 && ry > 3 ? 8 : 7;
        plotTilt(rx, ry, capZ1 + 0.1, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicinebottle_iso;
}
]);
