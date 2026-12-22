window.pixelBatch("3761-mono",[
function(){
const facialroller_mono = (() => {
  // 電動美顔ローラー 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawTube(x0, y0, x1, y1, r0, r1, lid) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      const r = r0 + (r1 - r0) * k;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const u = (dx + dy) / Math.max(1, r * 1.41);
          // sleek chrome metallic gradient
          let dens = 4.2 + u * 5.2;
          if (u < -0.45) dens = 0;
          else if (u < -0.15) dens = 1.6;
          else if (u > 0.55) dens = 10.5;
          setPx(Math.round(cx + dx), Math.round(cy + dy), bd(Math.round(cx + dx), Math.round(cy + dy), dens), lid);
        }
      }
    }
  }

  function drawFacetBall(cx, cy, rad, spin, lid) {
    const ir = Math.ceil(rad) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + spin;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const uG = (lon / Math.PI) * 3.5;
        const vG = (lat / Math.PI) * 3.5;
        const fLon = Math.floor(uG), fLat = Math.floor(vG);
        const checker = (fLon + fLat) & 1;
        const lum = -nx * 0.55 - ny * 0.65 + nz * 0.55 + (checker ? 0.18 : -0.18);
        let dens = (1 - (lum + 0.6) / 1.55) * 11.5;
        if (lum > 0.72) dens = 0;
        else if (lum < 0.05) dens = 11.5;
        // crisp engraved diamond facet seam lines
        const uFrac = Math.abs(((uG % 1) + 1) % 1 - 0.5);
        const vFrac = Math.abs(((vG % 1) + 1) % 1 - 0.5);
        if (uFrac > 0.44 || vFrac > 0.44) dens = lum > 0.6 ? 5.5 : 16;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        setPx(px, py, bd(px, py, dens), lid);
      }
    }
    // crisp top-left glint highlight
    const gx = Math.round(cx - rad * 0.36), gy = Math.round(cy - rad * 0.38);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) setPx(gx + dx, gy + dy, 1, lid);
      }
    }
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
    const u = t / N;
    const spin = u * Math.PI * 2;
    ink.fill(0); part.fill(0);

    // angled ergonomic silver handle (part 1)
    drawTube(35, 128, 74, 82, 9.5, 11.2, 1);
    drawTube(30, 132, 35, 128, 7.0, 9.5, 1);
    // Y-fork branching arms toward twin roller balls
    drawTube(74, 82, 65, 48, 7.6, 4.8, 2);
    drawTube(74, 82, 104, 61, 7.6, 4.8, 2);

    // small black solar panel inset on handle with gliding white reflection band (part 3)
    const sheenPos = ((u * 2) % 1) * 38 - 8;
    for (let i = 0; i <= 30; i++) {
      const k = i / 30;
      const cx = 43 + k * 24;
      const cy = 117 - k * 28;
      for (let w = -5; w <= 5; w++) {
        const px = Math.round(cx + w * 0.78);
        const py = Math.round(cy + w * 0.65);
        const dist = Math.abs(i - sheenPos);
        let dens = (i % 7 === 0) ? 9.5 : 15.2;
        if (dist < 2.5) dens = 0;
        else if (dist < 5.0) dens = 6.0;
        setPx(px, py, bd(px, py, dens), 3);
      }
    }

    // twin faceted polyhedral silver roller balls (parts 4 & 5)
    drawFacetBall(61, 41, 20.0, spin, 4);
    drawFacetBall(108, 56, 20.0, -spin + 0.6, 5);

    flush();
    return canvas;
  };
})();
return facialroller_mono;
},
function(){
const massagegun_mono = (() => {
  // マッサージガン 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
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
    const strokeArr = [4, -4, 6, -2, 4, -4, 6, -4, 2, -4, 6, -2, 4, -4, 6, -4, 4, -2, 6, -4, 4, -4, 6, -2];
    const stroke = strokeArr[t];
    const recoil = stroke > 2 ? -2 : 0;
    const pulse = Math.sin((t / N) * Math.PI * 2) > -0.1;
    ink.fill(0); part.fill(0);

    // vertical ergonomic black handle grip (part 1)
    for (let y = 63; y <= 130; y++) {
      const tilt = Math.round((y - 63) * -0.16);
      const xL = 50 + tilt + recoil, xR = 74 + tilt + recoil;
      for (let x = xL; x <= xR; x++) {
        const lx = x - xL;
        let dens = 12.2;
        if (lx <= 4) dens = 6.2;
        if (lx === 2 || lx === 3) dens = 0;
        else if (lx >= 19) dens = 15.2;
        // rubber grip ridges
        if (y >= 78 && y <= 119 && (y % 6 === 0) && lx > 5 && lx < 20) dens = 16;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // handle rounded bottom cap with battery indicator ring (part 2)
    for (let y = 128; y <= 137; y++) {
      for (let x = 39 + recoil; x <= 63 + recoil; x++) {
        let dens = y >= 134 ? 15.5 : 11.5;
        if (y >= 130 && y <= 132) dens = pulse ? 0 : 4.5;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // battery bars on grip side
    for (let i = 0; i < 3; i++) {
      const by = 78 + i * 7;
      for (let dy = 0; dy <= 2; dy++) {
        for (let dx = 0; dx <= 4; dx++) {
          setPx(52 + recoil + dx, by + dy, (pulse && i < 2) || i === 2 ? 1 : bd(52 + dx, by + dy, 9), 1);
        }
      }
    }

    // upper horizontal matte-black motor barrel (T-shape top, part 3)
    for (let y = 35; y <= 67; y++) {
      for (let x = 19 + recoil; x <= 89 + recoil; x++) {
        const dx = Math.max(0, 24 + recoil - x, x - (84 + recoil));
        const dy = Math.max(0, 40 - y, y - 62);
        if (Math.hypot(dx, dy) > 5.4) continue;
        let dens = 12.2;
        if (y <= 40) dens = 6.5;
        if (y === 41 || y === 42) dens = (x > 26 + recoil && x < 80 + recoil) ? 0 : 6.0;
        else if (y >= 61) dens = 15.5;
        // silver accent collar ring near nose & rear
        if (x >= 82 + recoil && x <= 86 + recoil) dens = y < 48 ? 1.5 : 8.5;
        if (x >= 23 + recoil && x <= 26 + recoil) dens = y < 48 ? 2.0 : 12;
        // cooling vent slots
        if (x >= 35 + recoil && x <= 48 + recoil && y >= 46 && y <= 56 && (y % 4 < 2)) dens = 16;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }

    // reciprocating silver shaft rod (part 4)
    const rodEnd = 104 + stroke;
    for (let y = 45; y <= 56; y++) {
      for (let x = 89 + recoil; x <= rodEnd; x++) {
        let dens = 3.5;
        if (y <= 48) dens = 0;
        else if (y >= 54) dens = 10.5;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    // round gray cushion foam ball head vibrating rapidly (part 5)
    const hx = 117 + stroke, hy = 51;
    const hr = 18.5;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        const nx = dx / hr, ny = dy / hr;
        let dens = 4.6 + (nx + ny) * 3.8;
        if (nx < -0.25 && ny < -0.25 && d < 14) dens = 1.0;
        else if (d > 15.5 && nx + ny > 0.2) dens = 11.5;
        setPx(hx + dx, hy + dy, bd(hx + dx, hy + dy, dens), 5);
      }
    }
    // crisp foam highlight glint
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3, dy / 2) <= 1) setPx(hx - 7 + dx, hy - 8 + dy, 1, 5);
      }
    }

    // vibration motion tick arcs on peak forward stroke
    if (stroke >= 4) {
      for (const sgn of [-1, 1]) {
        setPx(137, hy + sgn * 14, 2, 210);
        setPx(139, hy + sgn * 11, 2, 210);
        setPx(140, hy + sgn * 7, 2, 210);
        setPx(142, hy + sgn * 13, 2, 210);
        setPx(143, hy + sgn * 9, 2, 210);
      }
    }

    flush();
    return canvas;
  };
})();
return massagegun_mono;
},
function(){
const footmassager_mono = (() => {
  // フットマッサージャー 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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
    const u = t / N;
    const waveL = Math.sin(u * Math.PI * 2);
    const waveR = Math.sin(u * Math.PI * 2 + Math.PI);
    const ledHi = Math.sin(u * Math.PI * 4) > 0;
    ink.fill(0); part.fill(0);

    // rubber pads underneath (part 1)
    for (const [x0, x1] of [[28,46],[110,128]]) {
      for (let y = 123; y <= 128; y++) {
        for (let x = x0; x <= x1; x++) setPx(x, y, 2, 1);
      }
    }

    // plump rounded navy-blue & gray dome body (part 2)
    for (let y = 43; y <= 124; y++) {
      for (let x = 17; x <= 139; x++) {
        const nx = (x - 78) / 61;
        if (y < 91) {
          if (Math.hypot(nx, (y - 91) / 48) > 1.0) continue;
        } else {
          if (Math.abs(nx) > 1.0 - Math.max(0, (y - 110) * 0.012)) continue;
        }
        // deep sculpted navy shell tone with crisp specular curve
        let dens = 10.6 + Math.abs(nx) * 2.8 + Math.max(0, (y - 95) / 30) * 2.4;
        if (y <= 54 && Math.abs(nx) < 0.72) dens = 6.2;
        if (y >= 47 && y <= 50 && Math.abs(nx) < 0.48) dens = 0;
        if (Math.abs(nx) > 0.85 || y >= 115) dens = 14.5;
        // gray outer base trim band
        if (y >= 106 && y <= 115) {
          dens = (y === 106 || y === 115) ? 16 : (Math.abs(nx) < 0.5 ? 1.5 : (Math.abs(nx) > 0.82 ? 7.0 : 3.6));
        }
        // center vertical gray control bridge
        if (y >= 43 && y <= 84 && Math.abs(x - 78) <= 8) {
          dens = Math.abs(x - 78) >= 7 ? 16 : (y < 57 ? 1.0 : (y > 76 ? 6.2 : 3.2));
        }
        // side seam groove
        if (y >= 74 && y <= 106 && (Math.abs(x - 22) <= 1 || Math.abs(x - 134) <= 1)) dens = 16;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // glowing blue power light & tiny buttons on center bridge
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        setPx(78 + dx, 65 + dy, d > 2.2 ? 2 : (ledHi ? 1 : bd(78 + dx, 65 + dy, 6)), 3);
      }
    }
    for (const by of [74, 80]) {
      for (let dx = -2; dx <= 2; dx++) setPx(78 + dx, by, 2, 3);
    }

    // twin foot insertion bays with kneading bulging inner cushions!
    const bays = [[48, waveL, 4], [108, waveR, 6]];
    for (const [bx, wv, lid] of bays) {
      for (let dy = -24; dy <= 24; dy++) {
        for (let dx = -22; dx <= 22; dx++) {
          const d = Math.hypot(dx / 21.4, dy / 23.2);
          if (d > 1.0) continue;
          const px = bx + dx, py = 87 + dy;
          if (d >= 0.77) {
            // light gray rounded collar bezel
            let dens = 2.8 + (dy / 23) * 3.2;
            if (d > 0.92 || d < 0.81) dens = 16;
            else if (dy < -7) dens = 0;
            setPx(px, py, bd(px, py, dens), lid);
          } else {
            // dark inner bay with bulging light-shaded kneading cushions
            let dens = 14.5;
            const swellL = 3.5 + wv * 3.1;
            const swellR = 3.5 - wv * 3.1;
            const dL = Math.hypot((dx + 11.4 - swellL * 0.6) / (7.4 + swellL * 0.5), (dy - 2) / 11.8);
            const dR = Math.hypot((dx - 11.4 + swellR * 0.6) / (7.4 + swellR * 0.5), (dy - 2) / 11.8);
            const dBot = Math.hypot(dx / 12.6, (dy - 12.6 + wv * 2.0) / (7.0 + Math.abs(wv) * 0.9));
            if (dL < 1.0) dens = dL > 0.82 ? 16 : (dL < 0.52 ? 1.5 : 5.8);
            if (dR < 1.0) dens = dR > 0.82 ? 16 : (dR < 0.52 ? 1.5 : 5.8);
            if (dBot < 1.0) dens = dBot > 0.82 ? 16 : (dBot < 0.5 ? 2.0 : 6.2);
            setPx(px, py, bd(px, py, dens), lid + 1);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return footmassager_mono;
},
function(){
const ledbeautymask_mono = (() => {
  // LED美顔マスク 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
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
    const u = t / N;
    const isSecond = u >= 0.5;
    const ph = (u * 2) % 1;
    const intensity = Math.sin(ph * Math.PI);
    ink.fill(0); part.fill(0);

    // sleek side temple strap tabs peeking behind mask edge (part 1)
    for (let y = 56; y <= 70; y++) {
      for (let x = 26; x <= 32; x++) setPx(x, y, bd(x, y, y < 63 ? 4 : 9), 1);
      for (let x = 124; x <= 130; x++) setPx(x, y, bd(x, y, y < 63 ? 4 : 9), 1);
    }

    // sculpted white futuristic face mask oval (part 2)
    for (let y = 19; y <= 137; y++) {
      const ny = (y - 74) / 61;
      if (ny < -0.92 || ny > 1.04) continue;
      const widthMod = ny < 0 ? 1.0 : 1.0 - ny * ny * 0.36;
      const halfW = 46.8 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * widthMod;
      if (halfW < 1) continue;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const nx = (x - 78) / halfW;
        // hollow sculpted eye openings
        const dEyeL = Math.hypot((x - 58.5) / 13.4, (y - 63) / 7.4);
        const dEyeR = Math.hypot((x - 97.5) / 13.4, (y - 63) / 7.4);
        if (dEyeL < 0.88 || dEyeR < 0.88) continue;
        // hollow mouth opening
        const dMouth = Math.hypot((x - 78) / 14.8, (y - 106) / 4.8);
        if (dMouth < 0.88) continue;

        let dens = 0.6 + (nx > 0 ? nx * 2.2 : 0) + (ny > 0.3 ? ny * 2.6 : 0);
        if (Math.abs(nx) < 0.25 && y > 65 && y < 95) dens = 0; // nose bridge highlight
        if (y >= 28 && y <= 46 && Math.abs(nx) < 0.55) dens = 0; // forehead gloss
        if (y >= 74 && y <= 87 && Math.abs(x - 50) <= 7) dens = 0; // cheek sheen
        if (Math.abs(nx) > 0.72 || ny > 0.76) dens = 5.5;
        // sculpted nose crease
        if ((x === 71 || x === 85) && y >= 67 && y <= 92) dens = 4.2;
        if (y === 96 && Math.abs(x - 78) <= 5) dens = 6.5;

        // glowing beauty LED inner rim along eyes, mouth, and outer perimeter
        const nearOuter = Math.abs(nx) > 0.85 || ny < -0.78 || ny > 0.88;
        const nearEye = (dEyeL >= 0.88 && dEyeL < 1.24) || (dEyeR >= 0.88 && dEyeR < 1.24);
        const nearMouth = (dMouth >= 0.88 && dMouth < 1.26);
        if (nearOuter || nearEye || nearMouth) {
          // alternates between clean solid dark rim & sparkling bright LED band
          if (isSecond) {
            dens = intensity > 0.55 ? ((x + y) & 1 ? 1.0 : 10.5) : (intensity > 0.25 ? 8.5 : 13.5);
          } else {
            dens = intensity > 0.55 ? 2.5 : (intensity > 0.25 ? 6.5 : 12.0);
          }
        }
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // subtle radiating beauty glow dashes hugging outer mask contour
    if (intensity > 0.25) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const gx = Math.round(78 + Math.cos(a) * (46 + intensity * 7.5));
        const gy = Math.round(74 + Math.sin(a) * (60 + intensity * 5.5));
        if (gx < 9 || gx > S - 10 || gy < 9 || gy > S - 10) continue;
        if (intensity > 0.55 || (i & 1) === 0) {
          setPx(gx, gy, 2, 210);
          setPx(gx + (Math.cos(a) > 0 ? 1 : -1), gy, 1, 210);
          if (isSecond && intensity > 0.65) {
            setPx(gx + (Math.cos(a) > 0 ? 2 : -2), gy, 2, 210);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return ledbeautymask_mono;
},
function(){
const heatedeyemask_mono = (() => {
  // ホットアイマスク家電 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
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
    const u = t / N;
    const pulse = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    ink.fill(0); part.fill(0);

    // soft curved elastic head strap looping gently behind (part 1)
    for (let x = 24; x <= 132; x++) {
      const k = (x - 78) / 54;
      const archY = Math.round(54 - (1 - k * k) * 19.5);
      for (let dy = 0; dy <= 5; dy++) {
        setPx(x, archY + dy, bd(x, archY + dy, dy < 2 ? 4.5 : (dy > 3 ? 11.5 : 8.0)), 1);
      }
    }

    // plump quilted lavender eye mask with nose-bridge dip (part 2)
    for (let y = 45; y <= 116; y++) {
      for (let x = 17; x <= 139; x++) {
        const nx = (x - 78) / 59.8;
        if (Math.abs(nx) > 1.0) continue;
        const top = 56 - Math.cos(nx * 1.45) * 9.8 + Math.cos(nx * Math.PI * 2) * 1.6;
        const noseDip = Math.exp(-nx * nx * 16) * 18.5;
        const bot = 106 - nx * nx * 14.0 - noseDip;
        if (y < top || y > bot) continue;

        const yn = (y - top) / Math.max(1, bot - top);
        // soft plush fabric tone
        let dens = 2.6 + yn * 3.0 + Math.abs(nx) * 2.0;
        if (yn < 0.22 || (nx < -0.35 && yn < 0.45)) dens = 0.6;
        if (yn > 0.85) dens = 7.2;

        // quilted stitched piping rim
        if (y < top + 3.4 || y > bot - 3.4 || Math.abs(nx) > 0.94) {
          dens = ((x + y) % 6 < 2) ? 14 : 5.5;
        }

        // soft pulsing warming aura from twin eye cushion zones
        const dL = Math.hypot((x - 54) / 22.8, (y - 79) / 16.2);
        const dR = Math.hypot((x - 102) / 22.8, (y - 79) / 16.2);
        const dEye = Math.min(dL, dR);
        const reach = 0.42 + pulse * 0.62;
        if (dEye < reach) {
          if (dEye < reach * 0.36 && pulse > 0.45) dens = 0;
          else if (dEye < reach * 0.65) dens = 1.0;
          else if (dEye < reach * 0.86) dens = 8.5; // delicate warm halo ring boundary
          else dens = 5.0;
        }
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // radiating gentle warmth shimmer arcs above & below mask
    if (pulse > 0.28) {
      const rOff = Math.round(pulse * 7.5);
      for (const cx of [54, 102]) {
        for (let dx = -8; dx <= 8; dx++) {
          const arc = Math.round((dx * dx) * 0.045);
          const yt = 38 - rOff + arc;
          const yb = 117 + rOff - arc;
          if (Math.abs(dx) % 2 === 0 || pulse > 0.65) {
            setPx(cx + dx, yt, 2, 210);
            setPx(cx + dx, yb, 2, 210);
            if (pulse > 0.72) {
              setPx(cx + dx, yt + 1, 1, 210);
              setPx(cx + dx, yb - 1, 1, 210);
            }
          }
        }
      }
    }

    // small round power button module on right end (part 3)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.8) {
          const dens = d > 4.6 ? 15 : (dx < 0 && dy < 0 ? 0 : 6.0);
          setPx(123 + dx, 78 + dy, bd(123 + dx, 78 + dy, dens), 3);
        }
      }
    }
    setPx(123, 78, pulse > 0.4 ? 1 : 2, 3);
    setPx(124, 78, pulse > 0.4 ? 1 : 2, 3);

    flush();
    return canvas;
  };
})();
return heatedeyemask_mono;
},
function(){
const soundconsole_mono = (() => {
  // ミキシングコンソール 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawKnob(cx, cy, shade) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        let dens = shade;
        if (d > 3.9) dens = 16;
        else if (dx < 0 && dy < 0) dens = 0;
        else if (dy > 2.2) dens = 12.5;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 2);
      }
    }
    // indicator tick
    setPx(cx, cy - 3, 2, 2);
    setPx(cx, cy - 2, 2, 2);
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // angled tabletop console body (3/4 perspective front thicker lip, part 1)
    for (let y = 30; y <= 126; y++) {
      const k = (y - 30) / 96;
      const xL = Math.round(24 - k * 6.5);
      const xR = Math.round(132 + k * 6.5);
      for (let x = xL; x <= xR; x++) {
        let dens = 11.8;
        if (y <= 34) dens = 6.2;
        if (y === 35) dens = 0;
        else if (y >= 115) dens = 15.0;
        else if (x <= xL + 2 || x >= xR - 2) dens = 7.0;
        if (y === 112 || y === 113) dens = 0; // crisp bevel seam above front lip
        if (y === 75 || y === 76) dens = 16; // divider seam separating knobs & faders
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // top row 5 channel rotary knobs with distinct tonal shades + divider lines
    const knobShades = [2.2, 5.2, 1.0, 7.5, 2.2];
    for (let ch = 0; ch < 5; ch++) {
      const kx = 34 + ch * 17.5;
      drawKnob(Math.round(kx), 46, knobShades[ch]);
      drawKnob(Math.round(kx), 63, knobShades[(ch + 2) % 5]);
      for (let y = 38; y <= 109; y++) {
        setPx(Math.round(kx + 8.5), y, 2, 1);
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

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
    const u = t / N;
    ink.set(baseInk);
    part.set(basePart);

    // right-upper stereo VU LED level meter dancing lively
    const lvL = 3 + Math.round((Math.sin(u * Math.PI * 6) * 0.5 + 0.5) * 5);
    const lvR = 2 + Math.round((Math.sin(u * Math.PI * 6 + 1.1) * 0.5 + 0.5) * 6);
    for (let i = 0; i < 8; i++) {
      const my = 69 - i * 4;
      for (let dy = 0; dy <= 2; dy++) {
        for (let dx = 0; dx <= 4; dx++) {
          setPx(117 + dx, my + dy, i < lvL ? 1 : 2, 3);
          setPx(125 + dx, my + dy, i < lvR ? 1 : 2, 3);
        }
      }
    }

    // bottom row: 6 vertical fader tracks; middle 2 glide smoothly up and down
    const faderBase = [98, 91, 93, 98, 87, 100];
    for (let i = 0; i < 6; i++) {
      const fx = 30 + i * 17.5 + (i >= 3 ? 4 : 0);
      const ifx = Math.round(fx);
      for (let y = 81; y <= 109; y++) {
        setPx(ifx, y, 2, 1); setPx(ifx + 1, y, 2, 1);
        setPx(ifx + 2, y, 2, 1);
        if (y % 4 === 0) {
          setPx(ifx - 5, y, 1, 1); setPx(ifx - 4, y, 1, 1);
          setPx(ifx + 6, y, 1, 1); setPx(ifx + 7, y, 1, 1);
        }
      }
      let fy = faderBase[i];
      if (i === 2) fy = Math.round(95 + Math.sin(u * Math.PI * 2) * 10);
      if (i === 3) fy = Math.round(95 - Math.sin(u * Math.PI * 2 + 0.6) * 10);
      // silver/white fader slider cap with crisp dark center grip line
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 7; dx++) {
          let col = dy <= -1 ? 1 : (dy >= 2 ? bd(ifx + dx, fy + dy, 9) : 1);
          if (dy === 0 && dx >= -3 && dx <= 5) col = 2;
          setPx(ifx + dx, fy + dy, col, 4);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return soundconsole_mono;
},
function(){
const micboomarm_mono = (() => {
  // マイクアームとポップガード 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawBar(x0, y0, x1, y1, r, dHi, dLo, lid) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    const ri = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPx(px, py, bd(px, py, dx + dy < 0 ? dHi : dLo), lid);
          }
        }
      }
    }
  }

  function drawJoint(cx, cy, r, lid) {
    const ri = Math.ceil(r) + 1;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const dens = d < r * 0.42 ? 0 : (dx + dy < 0 ? 7.5 : 15);
        setPx(Math.round(cx + dx), Math.round(cy + dy), bd(Math.round(cx + dx), Math.round(cy + dy), dens), lid);
      }
    }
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
    const u = t / N;
    const bounce = Math.sin(u * Math.PI * 2) * 3.5;
    const ledOn = Math.sin(u * Math.PI * 4) > -0.15;
    ink.fill(0); part.fill(0);

    // desk clamp mounting base bottom-left (part 1)
    for (let y = 110; y <= 135; y++) {
      for (let x = 22; x <= 44; x++) {
        let dens = y < 114 ? 7.5 : (y > 128 ? 15 : 12);
        if (y >= 117 && y <= 126 && x >= 22 && x <= 31) dens = 4.5;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // twin scissor lower boom struts (part 2)
    const ex = 58, ey = 30 + bounce * 0.4;
    drawBar(30, 110, ex - 4.5, ey, 3.0, 7.0, 14.5, 2);
    drawBar(39, 110, ex + 4.5, ey + 6, 3.0, 6.0, 14.5, 2);
    drawJoint(34.5, 110, 6.0, 3);
    drawJoint(ex, ey + 2, 6.5, 3);

    // upper boom arm angling right to mic mount (part 4)
    const tx = 95, ty = 45 + bounce;
    drawBar(ex, ey + 2, tx, ty, 4.2, 6.5, 14.5, 4);
    drawJoint(tx, ty, 5.6, 5);

    // suspended condenser mic stem & body (part 6)
    const mx = tx, my = Math.round(ty + 30);
    drawBar(tx, ty + 4, mx, my - 17, 2.4, 3.5, 12.0, 6);
    for (let y = my - 19; y <= my + 24; y++) {
      for (let x = mx - 9; x <= mx + 9; x++) {
        let dens = 12.0;
        if (x <= mx - 4) dens = 2.0;
        else if (x <= mx - 2) dens = 6.5;
        else if (x >= mx + 5) dens = 15.5;
        if (y >= my + 8) {
          // fine woven silver wire mesh capsule grille
          dens = ((x + y) & 1) === 0 ? (x > mx + 4 ? 10 : 1.0) : 14.5;
        }
        setPx(x, y, bd(x, y, dens), 6);
      }
    }
    // shock-mount outer silver cage ring (part 7)
    for (let dx = -15; dx <= 15; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        setPx(mx + dx, my - 6 + dy, bd(mx + dx, my - 6 + dy, dx < 0 ? 1.5 : 6.0), 7);
        setPx(mx + dx, my + 3 + dy, bd(mx + dx, my + 3 + dy, dx < 0 ? 4.5 : 13.0), 7);
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = 0; dx <= 2; dx++) {
        setPx(mx - 15 + dx, my + dy, bd(mx - 15 + dx, my + dy, 3.0), 7);
        setPx(mx + 13 + dx, my + dy, bd(mx + 13 + dx, my + dy, 10.5), 7);
      }
    }
    // pulsing recording LED on mic front
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(mx + 3 + dx, my - 10 + dy, ledOn ? 1 : 2, 6);
      }
    }

    // flexible gooseneck stem connecting arm to pop guard (part 8)
    const px = 125, py = Math.round(99 + bounce * 1.1);
    drawBar(tx - 13, ty - 2, tx - 9, py + 23, 2.0, 8.5, 15.0, 8);
    drawBar(tx - 9, py + 23, px - 11, py + 11, 2.0, 8.5, 15.0, 8);

    // round black mesh pop guard filter (part 9)
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 18.2) continue;
        const gx = px + dx, gy = py + dy;
        if (d >= 14.5) {
          setPx(gx, gy, bd(gx, gy, dx + dy < -5 ? 2.5 : 14.5), 9);
        } else {
          const mesh = ((gx + gy) & 1) === 0;
          setPx(gx, gy, mesh ? (dx + dy < -4 ? 1 : 2) : 2, 9);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return micboomarm_mono;
},
function(){
const shotgunmic_mono = (() => {
  // ショットガンマイク 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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
    const u = t / N;
    const ledOn = (t % 18) < 11;
    const sheenX = 61 + ((u * 74) % 74);
    ink.fill(0); part.fill(0);

    // cold-shoe base underneath (part 1)
    for (let y = 110; y <= 119; y++) {
      for (let x = 50; x <= 89; x++) {
        setPx(x, y, bd(x, y, y <= 112 ? 6.5 : (y >= 117 ? 15.5 : 12.2)), 1);
      }
    }
    // tension locking thumbscrew wheel
    for (let y = 101; y <= 109; y++) {
      for (let x = 61; x <= 78; x++) {
        setPx(x, y, bd(x, y, (x % 4 < 2) ? 6.0 : 14.5), 2);
      }
    }
    // lyre suspension curved arms (part 3)
    for (const ax of [52, 82]) {
      for (let y = 63; y <= 100; y++) {
        const curve = Math.round(Math.sin(((y - 63) / 37) * Math.PI) * 7.6);
        for (let dx = 0; dx <= 3; dx++) {
          setPx(ax + curve + dx, y, bd(ax + curve + dx, y, dx < 2 ? 14 : 9), 3);
          setPx(ax - curve + 6 + dx, y, bd(ax - curve + 6 + dx, y, dx < 2 ? 14 : 9), 3);
        }
      }
      for (let y = 55; y <= 78; y++) {
        for (let dx = 0; dx <= 4; dx++) setPx(ax + 2 + dx, y, bd(ax + 2 + dx, y, dx < 2 ? 9 : 15), 3);
      }
    }

    // rear dark cylindrical metal barrel (part 4)
    for (let y = 58; y <= 76; y++) {
      for (let x = 19; x <= 56; x++) {
        let dens = 11.8;
        if (y <= 61) dens = 5.5;
        if (y === 60) dens = 0;
        else if (y >= 72) dens = 15.2;
        if ((x >= 19 && x <= 21) || (x >= 26 && x <= 28)) dens = y < 65 ? 1.5 : 8.5;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // blinking green status LED on rear barrel
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(38 + dx, 67 + dy, ledOn ? 1 : 2, 4);
      }
    }

    // collar ring separating barrel & deadcat fur (part 5)
    for (let y = 54; y <= 80; y++) {
      for (let x = 52; x <= 58; x++) setPx(x, y, bd(x, y, x === 55 ? 2.5 : 14), 5);
    }

    // fluffy gray wind-muff (deadcat) stretching right with subtly swaying tufts (part 6)
    for (let x = 54; x <= 136; x++) {
      const k = (x - 54) / 82;
      const cap = k > 0.8 ? Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.8) / 0.2, 2))) : 1.0;
      const baseR = 20.6 * cap;
      const waveT = Math.sin(u * Math.PI * 2 + x * 0.32) * 1.9;
      const waveB = Math.sin(u * Math.PI * 2 + x * 0.35 + 1.5) * 1.9;
      const tuftTop = (((x * 7) % 11) < 4 ? 3.8 : (((x * 3) % 7) < 2 ? 2.0 : 0)) + waveT;
      const tuftBot = (((x * 11) % 11) < 4 ? 3.8 : (((x * 5) % 7) < 2 ? 2.0 : 0)) + waveB;
      const yTop = Math.round(67 - baseR - tuftTop);
      const yBot = Math.round(67 + baseR + tuftBot);
      for (let y = yTop; y <= yBot; y++) {
        const ny = (y - 67) / Math.max(1, baseR + 2);
        // directional feathery fur texture strokes
        const fur = Math.sin(x * 0.85 + Math.sin(y * 0.42) * 1.6) * 2.2;
        let dens = 6.2 + ny * 3.8 + fur;
        if (ny < -0.45) dens -= 2.4;
        if (ny > 0.45) dens += 2.6;
        // drifting silky fur sheen highlight band
        if (Math.abs(x - sheenX) < 7.5 && ny < 0.08 && ny > -0.78) dens = 0.8;
        setPx(x, y, bd(x, y, dens), 6);
      }
    }

    flush();
    return canvas;
  };
})();
return shotgunmic_mono;
},
function(){
const lavaliermic_mono = (() => {
  // ピンマイク 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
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
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const glint = Math.max(0, Math.sin(u * Math.PI * 4));
    ink.fill(0); part.fill(0);

    // short vertical stub antenna on transmitter (part 1)
    for (let y = 18; y <= 52; y++) {
      const w = y < 22 ? 2 : 4;
      for (let x = 39; x <= 39 + w; x++) setPx(x, y, bd(x, y, x === 39 ? 5.5 : 14), 1);
    }

    // thin curved connecting cord looping cleanly between transmitter & lapel mic (part 2)
    for (let i = 0; i <= 140; i++) {
      const k = i / 140;
      const ik = 1 - k;
      const px = ik * ik * 58 + 2 * ik * k * 91 + k * k * 117;
      const py = ik * ik * 50 + 2 * ik * k * 149 + k * k * 95;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) setPx(Math.round(px + dx), Math.round(py + dy), dy < 0 ? 1 : 2, 2);
        }
      }
    }

    // square wireless transmitter pack on left (part 3)
    for (let y = 50; y <= 119; y++) {
      for (let x = 24; x <= 71; x++) {
        const dx = Math.max(0, 31 - x, x - 64);
        const dy = Math.max(0, 57 - y, y - 112);
        if (Math.hypot(dx, dy) > 7.6) continue;
        let dens = 12.2;
        if (y <= 55 || x <= 29) dens = 6.2;
        if ((y === 53 && x >= 32 && x <= 64) || (x === 27 && y >= 58 && y <= 110)) dens = 0;
        else if (y >= 113 || x >= 66) dens = 15.2;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // metallic belt clip tab peeking on left side (part 4)
    for (let y = 67; y <= 100; y++) {
      setPx(20, y, 2, 4); setPx(21, y, 1, 4); setPx(22, y, 1, 4);
    }
    // recessed mini OLED display
    for (let y = 67; y <= 82; y++) {
      for (let x = 33; x <= 62; x++) {
        const border = x === 33 || x === 62 || y === 67 || y === 82;
        const bar = y >= 73 && y <= 76 && x >= 38 && x <= 57 && (((x + (t >> 1)) % 5) !== 0);
        setPx(x, y, border ? 2 : (bar ? 1 : bd(x, y, 14.5)), 3);
      }
    }
    // blinking wireless LED on top-right of transmitter
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) setPx(58 + dx, 58 + dy, d > 2.1 ? 2 : (ledOn ? 1 : bd(58 + dx, 58 + dy, 12)), 3);
      }
    }
    // power button lower front
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.0) setPx(48 + dx, 100 + dy, d > 2.0 ? 2 : bd(48 + dx, 100 + dy, 5.5), 3);
      }
    }

    // clip-on lavalier microphone with spring alligator clip silhouette (part 5)
    for (let y = 80; y <= 100; y++) {
      for (let dx = 0; dx <= 3; dx++) {
        setPx(104 + dx, y, bd(104 + dx, y, dx < 2 ? 1.5 : 8.5), 5);
        setPx(128 + dx, y, bd(128 + dx, y, dx < 2 ? 5.5 : 13.5), 5);
      }
    }
    for (let x = 104; x <= 131; x++) {
      for (let dy = 0; dy <= 3; dy++) setPx(x, 87 + dy, bd(x, 87 + dy, dy < 2 ? 1.0 : 8.0), 5);
    }
    for (let y = 72; y <= 85; y++) {
      for (let x = 115; x <= 120; x++) setPx(x, y, bd(x, y, x < 117 ? 5.5 : 14.5), 5);
    }
    // small round black lavalier mic capsule with crisp silver ring (part 6)
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 13.4) continue;
        let dens = 13.0;
        if (d >= 10.2) dens = dx + dy < -3 ? 0 : 7.0;
        else if (d < 8.4) dens = ((dx + dy) & 1) === 0 ? 15.5 : 7.5;
        setPx(117 + dx, 58 + dy, bd(117 + dx, 58 + dy, dens), 6);
      }
    }

    // sparkling star glint along mic head rim
    if (glint > 0.25) {
      const r = Math.round(glint * 5.5);
      const gx = 106, gy = 49;
      for (let i = -r; i <= r; i++) {
        setPx(gx + i, gy, 2, 210);
        setPx(gx, gy + i, 2, 210);
      }
      for (let i = -(r - 1); i <= r - 1; i++) {
        setPx(gx + i, gy, 1, 210);
        setPx(gx, gy + i, 1, 210);
      }
    }

    flush();
    return canvas;
  };
})();
return lavaliermic_mono;
},
function(){
const fieldrecorder_mono = (() => {
  // ハンディPCMレコーダー 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawMicCapsule(side, lid) {
    for (let i = 0; i <= 34; i++) {
      const k = i / 34;
      const cx = 78 + side * (10.8 + k * 31.4);
      const cy = 52 - k * 29.2;
      const r = k < 0.27 ? 7.0 : 9.0;
      const ri = Math.ceil(r) + 1;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let dens = 4.2;
          if (k < 0.27) {
            dens = dx + dy < 0 ? 7.5 : 15.0;
          } else {
            // crisp silver wire mesh crosshatch
            const mesh = ((px + py) & 1) === 0;
            if (d > r - 1.8) dens = (dy < -2 || dx * side < 0) ? 0 : 9.5;
            else dens = mesh ? (dy < 0 ? 0.5 : 4.5) : 11.5;
          }
          setPx(px, py, bd(px, py, dens), lid);
        }
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    drawMicCapsule(-1, 1);
    drawMicCapsule(1, 2);

    // silver base bridge between capsules (part 3)
    for (let y = 45; y <= 52; y++) {
      for (let x = 54; x <= 102; x++) {
        setPx(x, y, bd(x, y, y <= 47 ? 1.0 : (y >= 51 ? 14.5 : 6.0)), 3);
      }
    }

    // compact matte-black handheld recorder body (part 4)
    for (let y = 52; y <= 136; y++) {
      for (let x = 45; x <= 111; x++) {
        const dx = Math.max(0, 54 - x, x - 102);
        const dy = Math.max(0, 61 - y, y - 127);
        if (Math.hypot(dx, dy) > 9.2) continue;
        let dens = 12.2;
        if (x <= 51 || y <= 57) dens = 6.5;
        if ((x === 49 && y >= 62 && y <= 124) || (y === 55 && x >= 56 && x <= 100)) dens = 0;
        else if (x >= 104 || y >= 130) dens = 15.5;
        if (y >= 95 && y <= 119 && (x <= 46 || x >= 110)) dens = 16;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    // recessed LCD screen border (part 5)
    for (let y = 61; y <= 87; y++) {
      for (let x = 54; x <= 102; x++) {
        const border = x === 54 || x === 102 || y === 61 || y === 87;
        setPx(x, y, border ? 1 : bd(x, y, 14.2), 5);
      }
    }

    // round transport control wheel + center REC dot (part 6)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.8) {
          const dens = d < 2.8 ? 0 : (d > 5.4 ? 16 : (dx + dy < 0 ? 3.5 : 10.5));
          setPx(78 + dx, 113 + dy, bd(78 + dx, 113 + dy, dens), 6);
        }
      }
    }
    // side function buttons & speaker grille slots
    for (const bx of [59, 93]) {
      for (const by of [108, 117]) {
        for (let dy = 0; dy <= 2; dy++) {
          for (let dx = 0; dx <= 4; dx++) setPx(bx + dx, by + dy, dy === 0 ? 1 : bd(bx + dx, by + dy, 7), 4);
        }
      }
    }
    for (let x = 64; x <= 91; x += 6) {
      for (let y = 127; y <= 129; y++) {
        setPx(x, y, 1, 4); setPx(x + 1, y, 1, 4); setPx(x + 2, y, 1, 4);
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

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
    const u = t / N;
    const recBlink = (t % 12) < 7;
    ink.set(baseInk);
    part.set(basePart);

    // dancing stereo level bars on LCD screen
    const barL = 3 + Math.round((Math.sin(u * Math.PI * 6) * 0.5 + 0.5) * 14);
    const barR = 4 + Math.round((Math.sin(u * Math.PI * 6 + 1.4) * 0.5 + 0.5) * 13);
    for (let i = 0; i < 19; i++) {
      const bx = 59 + i * 2;
      if (i < barL) {
        for (let y = 69; y <= 72; y++) setPx(bx, y, 1, 5);
      }
      if (i < barR) {
        for (let y = 76; y <= 79; y++) setPx(bx, y, 1, 5);
      }
    }

    // blinking recording indicator lamp
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.8) setPx(78 + dx, 96 + dy, d > 1.9 ? 2 : (recBlink ? 1 : bd(78 + dx, 96 + dy, 12)), 4);
      }
    }

    flush();
    return canvas;
  };
})();
return fieldrecorder_mono;
}
]);
