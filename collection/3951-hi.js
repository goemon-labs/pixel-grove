window.pixelBatch("3951-hi",[
function(){
const keyboard_shortcut_hi = (() => {
  // ショートカットキー 12fps・36コマ
  const S = 164, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#181e36"), outM = hex("#263052"), outL = hex("#45547a");
  const keyRamp = [
    hex("#3f4b6a"), hex("#546285"), hex("#6a799e"), hex("#8393b6"),
    hex("#a0aecb"), hex("#bdc8de"), hex("#d2dbee"), hex("#e2e8f5"),
    hex("#eef2fb"), hex("#f7f9ff"), hex("#ffffff")
  ];
  const sockRamp = [hex("#29324c"), hex("#3a4564"), hex("#4d5a7d")];
  const blueRamp = [
    hex("#0e3e9e"), hex("#1452c4"), hex("#1c6ce4"), hex("#2e88f8"),
    hex("#56a8ff"), hex("#84c6ff"), hex("#b6e2ff"), hex("#e4f6ff"), hex("#ffffff")
  ];
  const glowKeyRamp = [
    hex("#4f86d6"), hex("#6ca6eb"), hex("#8ec2fa"), hex("#b4daff"),
    hex("#d2ecff"), hex("#e8f7ff"), hex("#ffffff")
  ];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  function rrDist(x, y, x0, y0, w, h, r) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    const hw = w * 0.5 - r, hh = h * 0.5 - r;
    const dx = Math.max(Math.abs(x - cx) - hw, 0);
    const dy = Math.max(Math.abs(y - cy) - hh, 0);
    return Math.hypot(dx, dy) - r;
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const fx = new Uint32Array(S * S);

  function drawKey(x0, baseY, press, flashAmt, kind) {
    const w = 62, h = 66, r = 11;
    // Recessed base socket
    for (let y = baseY + 26; y <= baseY + 76; y++) {
      for (let x = x0 - 3; x <= x0 + w + 3; x++) {
        const d = rrDist(x, y, x0 - 2, baseY + 30, w + 4, 44, r + 1);
        if (d <= 0) {
          const idx = y * S + x;
          occ[idx] = 1;
          const v = (y - (baseY + 30)) / 44;
          buf[idx] = v > 0.72 ? sockRamp[0] : v > 0.38 ? sockRamp[1] : sockRamp[2];
        }
      }
    }

    const ty = baseY + press;
    const topH = 49;
    const skirtBottom = baseY + 70;
    const skirtH = Math.max(12, skirtBottom - (ty + topH - 12));

    // Front 3D sculpted skirt
    for (let y = ty + topH - 14; y <= skirtBottom + 1; y++) {
      for (let x = x0 - 1; x <= x0 + w + 1; x++) {
        const d = rrDist(x, y, x0, ty + topH - 12, w, skirtH + 12, r);
        if (d <= 0) {
          const idx = y * S + x;
          occ[idx] = 1;
          const lx = (x - x0) / w;
          const ly = (y - (ty + topH - 4)) / Math.max(1, skirtH);
          const sideCurve = Math.sin(clamp(lx, 0, 1) * Math.PI);
          let v = 0.16 + 0.32 * sideCurve - 0.16 * clamp(ly, 0, 1);
          if (d > -2.0) v -= 0.10;
          let col = shade(keyRamp, v, x, y, 0.38);
          if (flashAmt > 0 && ly < 0.35) {
            const fv = clamp(0.28 + 0.45 * sideCurve + flashAmt * 0.28, 0, 1);
            col = shade(blueRamp, fv, x, y, 0.3);
          }
          buf[idx] = col;
        }
      }
    }

    // Main top cap bevel & subtle concave dish
    for (let y = ty - 1; y <= ty + topH + 1; y++) {
      for (let x = x0 - 1; x <= x0 + w + 1; x++) {
        const d = rrDist(x, y, x0, ty, w, topH, r);
        if (d <= 0) {
          const idx = y * S + x;
          occ[idx] = 1;
          const lx = (x - x0) / w;
          const ly = (y - ty) / topH;
          const dishD = rrDist(x, y, x0 + 7, ty + 6, w - 14, topH - 14, 7);
          let v = 0.78 - 0.14 * lx - 0.14 * ly;
          // Outer chamfer bevel
          if (d > -3.2) {
            v = (lx + ly < 0.92) ? 0.96 : (ly > 0.76 ? 0.46 : 0.62);
          } else if (d > -6.0 && ly < 0.18) {
            v += 0.12;
          }
          // Inner concave dish lighting
          if (dishD < 0) {
            v = 0.72 + 0.14 * lx + 0.14 * ly;
            if (dishD > -2.2) {
              v = (lx + ly < 1.0) ? 0.56 : 0.90;
            }
          }
          // Edge separator shadow along bottom bevel
          if (y >= ty + topH - 3 && d <= -1.0) {
            v = Math.min(v, 0.28);
          }
          if (flashAmt > 0) {
            const gv = clamp(0.55 + (1 - Math.hypot(lx - 0.5, ly - 0.45) * 1.1) * 0.45 + flashAmt * 0.2, 0, 1);
            buf[idx] = (y >= ty + topH - 2) ? shade(blueRamp, 0.55, x, y, 0.2) : shade(glowKeyRamp, gv, x, y, 0.35);
          } else {
            buf[idx] = shade(keyRamp, v, x, y, 0.36);
          }
        }
      }
    }

    // Crisp blue icon centered in dish
    const cx = x0 + w * 0.5, cy = ty + topH * 0.47;
    if (kind === 0) {
      // Blue faceted diamond with white inner jewel dot
      for (let dy = -15; dy <= 15; dy++) {
        for (let dx = -15; dx <= 15; dx++) {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md > 13.8) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const idx = y * S + x;
          if (md > 12.1) {
            buf[idx] = flashAmt > 0 ? blueRamp[0] : blueRamp[1];
          } else {
            let bv = 0.50 - dx * 0.018 - dy * 0.022 + (flashAmt > 0 ? -0.10 : 0.05);
            if (md < 3.6) {
              buf[idx] = flashAmt > 0 ? glowKeyRamp[6] : keyRamp[10];
            } else if (md < 5.0) {
              buf[idx] = blueRamp[1];
            } else {
              buf[idx] = shade(blueRamp, bv, x, y, 0.32);
            }
          }
        }
      }
    } else {
      // Blue sculpted right arrow
      for (let dy = -14; dy <= 14; dy++) {
        for (let dx = -15; dx <= 16; dx++) {
          const inShaft = dx >= -13 && dx <= 4 && Math.abs(dy) <= 4.0;
          const inHead = dx >= 0 && dx <= 14 && Math.abs(dy) <= (14 - dx) * 0.92;
          if (!inShaft && !inHead) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const idx = y * S + x;
          const edgeB = (inShaft && !inHead && Math.abs(dy) > 2.8) || (inHead && Math.abs(dy) > (14 - dx) * 0.92 - 1.7) || (inShaft && dx < -11.5);
          if (edgeB && (dy > 0 || dx > 11)) {
            buf[idx] = blueRamp[1];
          } else if (edgeB && dy < 0) {
            buf[idx] = blueRamp[6];
          } else {
            const bv = 0.52 - dy * 0.032 - dx * 0.008 + (flashAmt > 0 ? -0.06 : 0.04);
            buf[idx] = shade(blueRamp, bv, x, y, 0.3);
          }
        }
      }
    }
  }

  function addSpark(cx, cy, r, colCore, colEdge) {
    for (let d = -r; d <= r; d++) {
      const a = Math.abs(d);
      const c = a <= 2 ? colCore : colEdge;
      if (cx + d >= 2 && cx + d < S - 2 && cy >= 2 && cy < S - 2) fx[cy * S + (cx + d)] = c;
      if (cy + d >= 2 && cy + d < S - 2 && cx >= 2 && cx < S - 2) fx[(cy + d) * S + cx] = c;
    }
    fx[cy * S + cx] = hex("#ffffff");
  }

  function addOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 96 ? outD : y < 52 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); occ.fill(0); fx.fill(0); data.fill(0);

    let press = 0, flash = 0, spark = 0;
    if (t >= 6 && t <= 8) press = Math.round((t - 5) * 3.3);
    else if (t >= 9 && t <= 16) {
      press = 10;
      flash = t <= 14 ? 1 : 0.4;
      spark = t >= 9 && t <= 13 ? 1 : 0;
    } else if (t >= 17 && t <= 19) press = Math.round((20 - t) * 3.3);
    else if (t === 20) press = -2;

    drawKey(17, 46, press, flash, 0);
    drawKey(85, 46, press, flash, 1);

    if (spark) {
      const lift = (t - 9) * 2;
      addSpark(82, 34 - Math.min(8, lift), 7, hex("#e8f8ff"), hex("#6ec2ff"));
      addSpark(34, 30 - (t % 2) * 2, 4, hex("#ffffff"), hex("#84caff"));
      addSpark(130, 30 - (t % 2) * 2, 4, hex("#ffffff"), hex("#84caff"));
    }

    addOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return keyboard_shortcut_hi;
},
function(){
const floating_action_hi = (() => {
  // フローティングボタン 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#101b3d"), outM = hex("#162c66"), outL = hex("#264da6");
  const shRamp = [hex("#1c2647"), hex("#28365e"), hex("#3a4b78")];
  const blueRamp = [
    hex("#102c78"), hex("#143da0"), hex("#1854c6"), hex("#1f6ee6"),
    hex("#2d8af6"), hex("#4aa4ff"), hex("#78c0ff"), hex("#aedbff"), hex("#dff3ff"), hex("#ffffff")
  ];
  const whiteRamp = [hex("#b2c4e0"), hex("#cddcf0"), hex("#e4eefb"), hex("#f4f8ff"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const shOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 16);
    const angle = Math.sin(ph) * 0.34;
    const cs = Math.cos(angle), sn = Math.sin(angle);

    buf.fill(0); occ.fill(0); shOcc.fill(0); data.fill(0);

    // Oval ground shadow (shrinks softly when button lifts)
    const srx = 48 - Math.round(lift * 0.75);
    const sry = 14 - Math.round(lift * 0.16);
    const scx = 82, scy = 132;
    for (let y = scy - sry; y <= scy + sry; y++) {
      for (let x = scx - srx; x <= scx + srx; x++) {
        const d = ((x - scx) * (x - scx)) / (srx * srx) + ((y - scy) * (y - scy)) / (sry * sry);
        if (d <= 1.0) {
          const idx = y * S + x;
          const b = bayer[y & 3][x & 3] / 16;
          if (d < 0.45) { shOcc[idx] = 1; buf[idx] = shRamp[0]; }
          else if (d < 0.78) { shOcc[idx] = 1; buf[idx] = (d - 0.45) / 0.33 > b ? shRamp[1] : shRamp[0]; }
          else if (b < (1.0 - d) * 3.8) { shOcc[idx] = 1; buf[idx] = shRamp[2]; }
        }
      }
    }

    // Thick 3D circular button body
    const cx = 82, cy = 78 - lift, r = 48, thick = 11;
    // Lower thickness rim
    for (let y = cy - 4; y <= cy + r + thick; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - (cy + thick);
        if (dx * dx + dy * dy <= r * r) {
          const idx = y * S + x;
          occ[idx] = 1;
          const nx = dx / r;
          const v = 0.08 + 0.16 * (1 - Math.abs(nx + 0.32)) + (y > cy + r + 3 ? -0.05 : 0.04);
          buf[idx] = shade(blueRamp, v, x, y, 0.35);
        }
      }
    }

    // Main top domed face
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const idx = y * S + x;
        occ[idx] = 1;
        const d = Math.sqrt(d2) / r;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        // Key light from top-left + subtle bottom bounce rim
        let v = 0.28 + 0.44 * clamp(-0.42 * nx - 0.56 * ny + 0.72 * nz, 0, 1);
        if (d > 0.87 && ny > 0.15) v -= 0.18;
        if (d > 0.89 && d <= 0.96 && ny < -0.1) v += 0.18;
        if (d > 0.92 && ny > 0.45) v = 0.08;
        // Glossy crescent specular near top-left
        const gdx = nx + 0.38, gdy = ny + 0.42;
        const gd = Math.hypot(gdx * 0.95, gdy * 1.28);
        if (gd < 0.32 && d > 0.26 && d < 0.86) {
          v += 0.34 * (1 - gd / 0.32);
        }
        // Bright small specular spot
        const sdx = nx + 0.44, sdy = ny + 0.48;
        if (sdx * sdx + sdy * sdy < 0.015) v = 0.99;

        // Soft cast shadow beneath rotating plus cross
        const crx = (dx - 1) * cs + (dy - 4) * sn;
        const cry = -(dx - 1) * sn + (dy - 4) * cs;
        const inShH = Math.abs(crx) <= 24.5 && Math.abs(cry) <= 8.2;
        const inShV = Math.abs(cry) <= 24.5 && Math.abs(crx) <= 8.2;
        if (inShH || inShV) {
          v = Math.min(v, 0.14);
        }
        buf[idx] = shade(blueRamp, v, x, y, 0.36);
      }
    }

    // Crisp dark rim separating face & lower lip
    for (let x = cx - r + 2; x <= cx + r - 2; x++) {
      const dx = x - cx;
      const ly = cy + Math.floor(Math.sqrt(r * r - dx * dx));
      buf[ly * S + x] = blueRamp[0];
    }

    // Pure white rounded-edge thick plus cross rotating gently
    const halfLen = 23.5, halfW = 7.4, capR = 2.6;
    function crossSDF(px, py) {
      const hdx = Math.max(Math.abs(px) - (halfLen - capR), 0);
      const hdy = Math.max(Math.abs(py) - (halfW - capR), 0);
      const dH = Math.hypot(hdx, hdy) - capR;
      const vdx = Math.max(Math.abs(px) - (halfW - capR), 0);
      const vdy = Math.max(Math.abs(py) - (halfLen - capR), 0);
      const dV = Math.hypot(vdx, vdy) - capR;
      return Math.min(dH, dV);
    }

    for (let dy = -30; dy <= 30; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const rx = dx * cs + dy * sn;
        const ry = -dx * sn + dy * cs;
        const sd = crossSDF(rx, ry);
        if (sd <= 0) {
          const x = cx + dx, y = cy + dy;
          const idx = y * S + x;
          let wv = 0.88 - dy * 0.008 - dx * 0.006;
          if (sd > -2.4 && (dy > 0 || dx > 0)) wv = 0.18;
          else if (sd > -1.8 && dy < 0 && dx < 0) wv = 1.0;
          else if (dy > halfW - 2.2 && Math.abs(rx) > halfW - 1.5) wv = 0.34;
          else if (ry > halfLen - 2.8 || rx > halfLen - 2.8) wv = 0.25;
          buf[idx] = shade(whiteRamp, wv, x, y, 0.25);
        }
      }
    }

    // Selective outline around button (shadow stays outline-free!)
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > cy + 28 ? outD : y < cy - 28 ? outL : outM;
        } else if (shOcc[i]) {
          data[i] = buf[i];
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_action_hi;
},
function(){
const pull_to_refresh_hi = (() => {
  // 引っ張って更新 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#18203a"), outM = hex("#263254"), outL = hex("#465880");
  const gapRamp = [hex("#9fb1cc"), hex("#b6c6de"), hex("#cbd8ec"), hex("#dde7f5")];
  const sheetRamp = [hex("#b2c0d6"), hex("#cad6e8"), hex("#dfe7f4"), hex("#eef3fb"), hex("#f8fbff"), hex("#ffffff")];
  const cardRamp = [hex("#c4d1e5"), hex("#d8e2f0"), hex("#e9eff8"), hex("#f5f8fd")];
  const blueRamp = [hex("#103c94"), hex("#1856c8"), hex("#2476ea"), hex("#469aff"), hex("#7ec0ff"), hex("#bce4ff"), hex("#edf8ff")];
  const barGray = hex("#7a8aa8"), barSoft = hex("#96a6c4");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  function drawSpinner(cx, cy, ang) {
    const rO = 18.5, rI = 10.6;
    const span = Math.PI * 1.54;
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < rI || d > rO) continue;
        let a = Math.atan2(dy, dx) - ang;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= span) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          if (y < 18 || y > 142) continue;
          const idx = y * S + x;
          const frac = a / span;
          const rad = (d - rI) / (rO - rI);
          let v = 0.22 + frac * 0.56 + (1 - Math.abs(rad - 0.5) * 1.8) * 0.16;
          if (rad < 0.15 || rad > 0.86) v -= 0.18;
          buf[idx] = shade(blueRamp, v, x, y, 0.28);
        }
      }
    }
    // Crisp triangular arrowhead aligned to end of arc
    const tipA = ang + span;
    const tx = cx + Math.cos(tipA) * ((rO + rI) * 0.5);
    const ty = cy + Math.sin(tipA) * ((rO + rI) * 0.5);
    const nx = -Math.sin(tipA), ny = Math.cos(tipA);
    const rx = Math.cos(tipA), ry = Math.sin(tipA);
    for (let sy = -13; sy <= 13; sy++) {
      for (let sx = -13; sx <= 13; sx++) {
        const along = sx * nx + sy * ny;
        const perp = sx * rx + sy * ry;
        if (along >= -2.5 && along <= 9.5 && Math.abs(perp) <= (9.5 - along) * 0.92) {
          const x = Math.round(tx + sx), y = Math.round(ty + sy);
          if (y < 18 || y > 142) continue;
          const v = 0.42 + along * 0.045 - Math.abs(perp) * 0.03;
          buf[y * S + x] = shade(blueRamp, v, x, y, 0.24);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); occ.fill(0); data.fill(0);

    let pull = 0, rot = 0.6;
    if (t < 10) {
      const k = t / 10;
      pull = Math.round(Math.sin(k * Math.PI * 0.5) * 38);
      rot = 0.6 + k * 0.65;
    } else if (t < 34) {
      pull = 38;
      rot = 1.25 + ((t - 10) / 24) * Math.PI * 2;
    } else if (t < 42) {
      const k = (t - 34) / 8;
      pull = Math.round(38 * (1 - k) - Math.sin(k * Math.PI) * 5);
      rot = 1.25;
    }

    const x0 = 36, y0 = 15, w = 92, h = 132, r = 13;
    // Outer frame housing & recessed dark top cavity
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const d = rrDist(x, y, x0, y0, w, h, r);
        if (d <= 0) {
          const idx = y * S + x;
          occ[idx] = 1;
          const ly = (y - y0) / h;
          const lx = (x - x0) / w;
          let v = 0.68 - 0.14 * lx - 0.08 * ly;
          if (ly < 0.08) v = 0.26 + ly * 4.5;
          if (d > -3.5) v = (lx + ly < 1.0) ? 0.88 : 0.22;
          if (d > -6.5 && d <= -3.5 && ly < 0.35) v -= 0.12;
          buf[idx] = shade(gapRamp, v, x, y, 0.35);
        }
      }
    }

    // Blue circular refresh spinner revealed inside upper gap
    if (pull > 10) {
      const spinY = y0 + 8 + Math.min(22, Math.round(pull * 0.56));
      drawSpinner(82, spinY + 2, rot);
    }

    // Sliding white inner sheet pulled downward
    const pClamped = Math.max(0, pull);
    const sheetY = y0 + 7 + pClamped;
    const sheetH = h - 9 - pClamped;
    if (sheetH > 16) {
      for (let y = sheetY; y < sheetY + sheetH; y++) {
        for (let x = x0 + 3; x < x0 + w - 3; x++) {
          const d = rrDist(x, y, x0 + 3, sheetY, w - 6, sheetH, 10);
          if (d <= 0) {
            const idx = y * S + x;
            const ly = (y - sheetY) / sheetH;
            const lx = (x - (x0 + 3)) / (w - 6);
            if (y <= sheetY + 1) {
              buf[idx] = outD;
            } else if (y === sheetY + 2) {
              buf[idx] = sheetRamp[5];
            } else {
              let v = 0.90 - 0.10 * lx - 0.08 * ly;
              if (d > -3.0 && (lx > 0.6 || ly > 0.85)) v -= 0.22;
              buf[idx] = shade(sheetRamp, v, x, y, 0.28);
            }
          }
        }
      }

      // Top grip pill bar
      const py = sheetY + 10;
      if (py + 5 < y0 + h - 10) {
        for (let y = py; y <= py + 4; y++) {
          for (let x = 69; x <= 95; x++) {
            if (rrDist(x, y, 69, py, 26, 5, 2.5) <= 0) {
              buf[y * S + x] = y < py + 2 ? barSoft : barGray;
            }
          }
        }
      }

      // 3 abstract content card rows (no text)
      for (let row = 0; row < 3; row++) {
        const cy = sheetY + 23 + row * 31;
        if (cy + 23 >= y0 + h - 6) continue;
        const cx0 = x0 + 11, cw = w - 22, ch = 24;
        for (let y = cy; y < cy + ch; y++) {
          for (let x = cx0; x < cx0 + cw; x++) {
            const d = rrDist(x, y, cx0, cy, cw, ch, 6);
            if (d <= 0) {
              const ly = (y - cy) / ch;
              let v = 0.82 - ly * 0.22;
              if (y >= cy + ch - 2) v = 0.12;
              else if (d > -1.5 && ly < 0.4) v = 0.98;
              buf[y * S + x] = shade(cardRamp, v, x, y, 0.22);
            }
          }
        }
        // Thumbnail square
        const tx = cx0 + 5, ty = cy + 5, tw = 14;
        for (let y = ty; y < ty + tw; y++) {
          for (let x = tx; x < tx + tw; x++) {
            if (rrDist(x, y, tx, ty, tw, tw, 4) <= 0) {
              const bv = (row === 0 ? 0.56 : 0.68) - (y - ty) * 0.025;
              buf[y * S + x] = shade(blueRamp, bv, x, y, 0.22);
            }
          }
        }
        // Two rounded abstract bars
        const bx = cx0 + 25;
        for (let y = cy + 7; y <= cy + 10; y++) {
          for (let x = bx; x <= cx0 + cw - 9; x++) {
            if (rrDist(x, y, bx, cy + 7, cw - 34, 4, 2) <= 0) {
              buf[y * S + x] = row === 0 ? blueRamp[3] : blueRamp[4];
            }
          }
        }
        for (let y = cy + 14; y <= cy + 16; y++) {
          for (let x = bx; x <= cx0 + cw - 19; x++) {
            if (rrDist(x, y, bx, cy + 14, cw - 44, 3, 1.5) <= 0) {
              buf[y * S + x] = cardRamp[0];
            }
          }
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 118 ? outD : y < 38 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pull_to_refresh_hi;
},
function(){
const infinite_scroll_hi = (() => {
  // 無限スクロール 12fps・32コマ
  const S = 164, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#18223d"), outM = hex("#2a385e"), outL = hex("#4c628c");
  const frameRamp = [hex("#9fb4d4"), hex("#bfd0e8"), hex("#d8e4f4"), hex("#ecf2fb"), hex("#f6f9ff"), hex("#ffffff")];
  const bgRamp = [hex("#b2c4de"), hex("#c7d6eb"), hex("#d7e3f4")];
  const cardRamp = [hex("#1c5ea8"), hex("#2e7ee0"), hex("#54a8f8"), hex("#82c6ff"), hex("#b2deff"), hex("#e2f4ff")];
  const railCol = hex("#b0c4de"), thumbCol = hex("#4c82c2"), thumbHi = hex("#76a8e0");
  const whiteCol = hex("#f7fbff"), softBar = hex("#cce7ff");
  const dotOff = hex("#a4b8d8"), dotOn = hex("#2272e4"), dotGlint = hex("#9ad8ff");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  // Static frame pre-rendered once
  const x0 = 33, y0 = 15, w = 98, h = 134, r = 14;
  const vx0 = x0 + 10, vy0 = y0 + 12, vw = w - 26, vh = 95;
  const baseBuf = new Uint32Array(S * S);
  for (let y = y0; y <= y0 + h; y++) {
    for (let x = x0; x <= x0 + w; x++) {
      const d = rrDist(x, y, x0, y0, w, h, r);
      if (d <= 0) {
        const idx = y * S + x;
        occ[idx] = 1;
        const lx = (x - x0) / w, ly = (y - y0) / h;
        let v = 0.78 - 0.14 * lx - 0.12 * ly;
        if (d > -3.5) v = (lx + ly < 1.0) ? 0.96 : 0.25;
        else if (d > -6.5 && lx > 0.7) v -= 0.12;
        baseBuf[idx] = shade(frameRamp, v, x, y, 0.30);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(baseBuf);
    data.fill(0);

    // Recessed viewing clip area
    for (let y = vy0; y < vy0 + vh; y++) {
      for (let x = vx0; x < vx0 + vw; x++) {
        const idx = y * S + x;
        const topSh = y - vy0 < 4 ? (4 - (y - vy0)) * 0.12 : 0;
        const leftSh = x - vx0 < 3 ? (3 - (x - vx0)) * 0.12 : 0;
        buf[idx] = shade(bgRamp, clamp(0.75 - topSh - leftSh, 0, 1), x, y, 0.22);
      }
    }

    // 3 visible cards scrolling seamlessly upward (stride = 38px -> exact 32-frame loop)
    const stride = 38;
    const ch = 28;
    const offset = Math.round((t * stride) / N);
    for (let k = -1; k < 4; k++) {
      const cy = vy0 + 4 + k * stride - offset;
      const cx0 = vx0 + 5, cw = vw - 10;
      const yMin = Math.max(vy0, cy);
      const yMax = Math.min(vy0 + vh - 1, cy + ch - 1);
      if (yMin > yMax) continue;
      for (let y = yMin; y <= yMax; y++) {
        for (let x = cx0; x < cx0 + cw; x++) {
          const d = rrDist(x, y, cx0, cy, cw, ch, 6);
          if (d <= 0) {
            const ly = (y - cy) / ch;
            const lx = (x - cx0) / cw;
            let v = 0.60 - 0.18 * ly - 0.10 * lx;
            if (y - cy <= 2) v = 0.90;
            else if (y - cy >= ch - 3) v = 0.16;
            else if (d > -1.8 && ly > 0.6) v = 0.12;
            buf[y * S + x] = shade(cardRamp, v, x, y, 0.28);
          }
        }
      }
      // Subtle top inner rim gloss
      const thumbX = cx0 + 6, thumbY = cy + 6, tSz = 16;
      for (let y = Math.max(vy0, thumbY); y <= Math.min(vy0 + vh - 1, thumbY + tSz - 1); y++) {
        for (let x = thumbX; x < thumbX + tSz; x++) {
          if (rrDist(x, y, thumbX, thumbY, tSz, tSz, 4) <= 0) {
            buf[y * S + x] = (y - thumbY > 11) ? softBar : whiteCol;
          }
        }
      }
      // Two crisp abstract rounded bars inside card (no text)
      const bx0 = cx0 + 27;
      for (let y = Math.max(vy0, cy + 8); y <= Math.min(vy0 + vh - 1, cy + 12); y++) {
        for (let x = bx0; x <= cx0 + cw - 7; x++) {
          if (rrDist(x, y, bx0, cy + 8, cw - 34, 5, 2.5) <= 0) buf[y * S + x] = whiteCol;
        }
      }
      for (let y = Math.max(vy0, cy + 16); y <= Math.min(vy0 + vh - 1, cy + 19); y++) {
        for (let x = bx0; x <= cx0 + cw - 15; x++) {
          if (rrDist(x, y, bx0, cy + 16, cw - 42, 4, 2) <= 0) buf[y * S + x] = softBar;
        }
      }
    }

    // Crisp recessed rim border
    for (let x = vx0; x < vx0 + vw; x++) {
      buf[(vy0 - 1) * S + x] = frameRamp[1];
      buf[(vy0 + vh) * S + x] = frameRamp[5];
    }

    // Right scrollbar track & smooth sliding thumb
    const rx0 = x0 + w - 11;
    for (let y = vy0; y < vy0 + vh; y++) {
      for (let x = rx0; x < rx0 + 4; x++) {
        if (rrDist(x, y, rx0, vy0, 4, vh, 2) <= 0) buf[y * S + x] = railCol;
      }
    }
    const thumbH = 22;
    const thumbY = vy0 + Math.round((t / N) * (vh - thumbH));
    for (let y = thumbY; y < thumbY + thumbH; y++) {
      for (let x = rx0; x < rx0 + 4; x++) {
        if (rrDist(x, y, rx0, thumbY, 4, thumbH, 2) <= 0) buf[y * S + x] = x === rx0 ? thumbHi : thumbCol;
      }
    }

    // Bottom twinkling pagination dots
    const active = Math.floor((t * 3) / N) % 3;
    const dotXs = [64, 82, 100];
    const dotY = y0 + h - 14;
    for (let i = 0; i < 3; i++) {
      const dx = dotXs[i];
      const on = i === active;
      const rad = on ? 5.6 : 4.0;
      for (let oy = -6; oy <= 6; oy++) {
        for (let ox = -6; ox <= 6; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= rad) {
            if (!on) buf[(dotY + oy) * S + (dx + ox)] = oy > 1 ? frameRamp[0] : dotOff;
            else buf[(dotY + oy) * S + (dx + ox)] = (ox < 0 && oy < 0 && d < 3.4) ? dotGlint : (d > 4.2 && oy > 0 ? cardRamp[0] : dotOn);
          }
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 118 ? outD : y < 38 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return infinite_scroll_hi;
},
function(){
const range_slider_hi = (() => {
  // 範囲スライダー 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#182038"), outM = hex("#263254"), outL = hex("#455880");
  const trackRamp = [hex("#7f8eab"), hex("#9aa8c2"), hex("#b5c2d9"), hex("#d1dbe9"), hex("#e7edf8")];
  const blueRamp = [hex("#103c9c"), hex("#1658cf"), hex("#2680f2"), hex("#4aa4ff"), hex("#82c8ff"), hex("#bce6ff"), hex("#e8f7ff"), hex("#ffffff")];
  const knobRamp = [hex("#8fa0be"), hex("#b2c1d9"), hex("#d1dcee"), hex("#e6edf7"), hex("#f4f8ff"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  function drawKnob(cx, cy, lit) {
    const r = 21, thick = 5;
    // Lower skirt thickness shadow
    for (let y = cy - 2; y <= cy + r + thick; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - (cy + thick);
        if (dx * dx + dy * dy <= r * r) {
          const idx = y * S + x;
          occ[idx] = 1;
          const v = 0.08 + 0.20 * (1 - Math.abs(dx / r));
          buf[idx] = shade(knobRamp, v, x, y, 0.28);
        }
      }
    }
    // Round white domed cap
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const idx = y * S + x;
        occ[idx] = 1;
        const d = Math.sqrt(d2) / r;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - d * d));
        let v = 0.44 + 0.54 * clamp(-0.40 * nx - 0.52 * ny + 0.76 * nz, 0, 1);
        if (d > 0.88 && ny > 0.25) v = 0.14;
        if (d > 0.86 && ny < -0.25) v = 0.99;
        buf[idx] = shade(knobRamp, v, x, y, 0.26);
      }
    }
    // Inner crisp blue jewel dot
    const jr = 8.4;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= jr) {
          const x = cx + dx, y = cy + dy;
          const idx = y * S + x;
          const bv = clamp(0.45 - dx * 0.045 - dy * 0.055 + (lit ? 0.22 : 0), 0, 1);
          buf[idx] = d > jr - 1.1 ? blueRamp[0] : (dx < -2 && dy < -2 && d < 5.0) ? blueRamp[7] : shade(blueRamp, bv, x, y, 0.25);
        }
      }
    }
    // Top-left specular spark on white dome
    buf[(cy - 12) * S + (cx - 9)] = knobRamp[5];
    buf[(cy - 12) * S + (cx - 10)] = knobRamp[5];
    buf[(cy - 11) * S + (cx - 10)] = knobRamp[5];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); occ.fill(0); data.fill(0);

    const ph = (t / N) * Math.PI * 2;
    const squeeze = Math.sin(ph) * 0.5 + 0.5;
    const lx = Math.round(37 + squeeze * 18);
    const rx = Math.round(127 - squeeze * 18);
    const lit = squeeze > 0.72;
    const cy = 82;

    // Horizontal grooved slider bar
    const x0 = 17, x1 = 147, hh = 13;
    const gleamX = Math.round(lx + ((t * 5) % Math.max(1, rx - lx + 1)));
    for (let y = cy - hh; y <= cy + hh; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x < x0 + hh ? x0 + hh - x : x > x1 - hh ? x - (x1 - hh) : 0;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= hh) {
          const idx = y * S + x;
          occ[idx] = 1;
          const ny = dy / hh;
          if (x >= lx && x <= rx) {
            let bv = 0.50 - Math.abs(ny) * 0.25 - ny * 0.18 + (lit ? 0.14 : 0);
            if (ny < -0.55) bv = 0.78;
            if (ny > 0.65) bv = 0.15;
            if (Math.abs(x - gleamX) <= 3 && ny < 0.35 && ny > -0.65) {
              bv += (3.5 - Math.abs(x - gleamX)) * 0.16;
            }
            buf[idx] = shade(blueRamp, bv, x, y, 0.28);
          } else {
            // Recessed gray groove
            let tv = 0.50 + ny * 0.34;
            if (d > hh - 2.0) tv = ny < 0 ? 0.08 : 0.85;
            buf[idx] = shade(trackRamp, tv, x, y, 0.26);
          }
        }
      }
    }

    // Left and right rounded 3D white knobs
    drawKnob(lx, cy, lit);
    drawKnob(rx, cy, lit);

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 96 ? outD : y < 68 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return range_slider_hi;
},
function(){
const date_range_picker_hi = (() => {
  // 期間カレンダー選択 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1f182e"), outM = hex("#38233a"), outL = hex("#6e2934");
  const paperRamp = [hex("#9eaec8"), hex("#bdcbe0"), hex("#d8e2f0"), hex("#eaf0f9"), hex("#f5f8fd"), hex("#ffffff")];
  const redRamp = [hex("#7a101e"), hex("#a8182a"), hex("#d42a3a"), hex("#ee4452"), hex("#ff7078"), hex("#ffa6a8"), hex("#ffd4d6")];
  const ringRamp = [hex("#586882"), hex("#8094b2"), hex("#aec0d8"), hex("#d7e3f2"), hex("#f4f8ff"), hex("#ffffff")];
  const blueRamp = [hex("#103c94"), hex("#1856c8"), hex("#2682f2"), hex("#52aaff"), hex("#8cd0ff"), hex("#c6ecff"), hex("#f0faff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);

  const x0 = 22, y0 = 30, w = 120, h = 110, r = 11;
  // Static calendar base + red header + chrome rings
  for (let y = y0; y <= y0 + h + 7; y++) {
    for (let x = x0; x <= x0 + w; x++) {
      // Lower stacked page lip
      const dLip = rrDist(x, y, x0, y0 + 6, w, h, r);
      const dBody = rrDist(x, y, x0, y0, w, h, r);
      if (dBody <= 0 || dLip <= 0) {
        const idx = y * S + x;
        occ[idx] = 1;
        if (dBody > 0) {
          baseBuf[idx] = shade(paperRamp, y > y0 + h + 3 ? 0.08 : 0.25, x, y, 0.25);
        } else {
          const lx = (x - x0) / w, ly = (y - y0) / h;
          if (y < y0 + 32) {
            let rv = 0.56 - 0.16 * lx - 0.18 * (y - y0) / 32;
            if (dBody > -3.0 && ly < 0.22) rv += 0.22;
            if (y - y0 <= 6 && lx < 0.72) rv += 0.14;
            if (y >= y0 + 29) rv = 0.08;
            baseBuf[idx] = shade(redRamp, rv, x, y, 0.30);
          } else if (y === y0 + 32 || y === y0 + 33) {
            baseBuf[idx] = outM;
          } else {
            let pv = 0.92 - 0.08 * lx - 0.08 * ly;
            if (y >= y0 + h - 4) pv = 0.26;
            else if (dBody > -3.0 && lx > 0.75) pv -= 0.18;
            else if (y <= y0 + 38) pv -= 0.10; // soft cast shadow below red bar
            baseBuf[idx] = shade(paperRamp, pv, x, y, 0.24);
          }
        }
      }
    }
  }
  // Two chrome binder rings at top
  for (const rx of [49, 103]) {
    const rw = 12, rh = 27, ry = y0 - 13;
    // Pin socket hole in red bar
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 18) baseBuf[(y0 + 16 + dy) * S + (rx + 6 + dx)] = redRamp[0];
      }
    }
    for (let y = ry; y <= ry + rh; y++) {
      for (let x = rx; x <= rx + rw; x++) {
        const d = rrDist(x, y, rx, ry, rw, rh, 5.5);
        if (d <= 0) {
          const idx = y * S + x;
          occ[idx] = 1;
          const lx = (x - rx) / rw;
          const ly = (y - ry) / rh;
          let mv = 0.28 + Math.sin(lx * Math.PI) * 0.65 - ly * 0.22;
          if (d > -1.4 && lx > 0.65) mv = 0.06;
          baseBuf[idx] = shade(ringRamp, mv, x, y, 0.25);
        }
      }
    }
  }

  // 4 cols x 3 rows of day tiles (no numbers)
  const cw = 20, ch = 17, gapX = 5, gapY = 7;
  const gx0 = x0 + 12, gy0 = y0 + 44;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const sx = gx0 + col * (cw + gapX);
      const sy = gy0 + row * (ch + gapY);
      for (let y = sy; y < sy + ch; y++) {
        for (let x = sx; x < sx + cw; x++) {
          const d = rrDist(x, y, sx, sy, cw, ch, 4);
          if (d <= 0) {
            const ly = (y - sy) / ch, lx = (x - sx) / cw;
            let v = 0.44 - 0.12 * ly - 0.06 * lx;
            if (y >= sy + ch - 2 || x >= sx + cw - 2) v = 0.12;
            else if (d > -1.6 && ly < 0.35) v = 0.62;
            baseBuf[y * S + x] = shade(paperRamp, v, x, y, 0.2);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(baseBuf);
    data.fill(0);

    let prog = 0;
    if (t < 18) prog = t / 18;
    else if (t < 30) prog = 1;
    else if (t < 42) prog = 1 - (t - 30) / 12;

    const maxSpan = cw * 3 + gapX * 2;
    const bx0 = gx0;
    const by0 = gy0 + ch + gapY - 2;
    const bh = ch + 4;
    const bw = Math.round(cw + prog * (maxSpan - cw));
    const endX = bx0 + bw - 1;
    const shineX = (t >= 18 && t < 30) ? bx0 + ((t - 18) * 7) % Math.max(1, bw) : -99;

    for (let y = by0; y < by0 + bh; y++) {
      for (let x = bx0; x <= endX; x++) {
        const d = rrDist(x, y, bx0, by0, bw, bh, 5.5);
        if (d <= 0) {
          const ly = (y - by0) / bh;
          let bv = 0.48 - 0.18 * ly;
          if (ly < 0.18) bv = 0.78;
          else if (ly > 0.80) bv = 0.14;
          if (d > -2.0 && (x === bx0 || x === endX)) bv = 0.08;
          // Highlighted rounded day caps underneath glossy strip
          for (let col = 0; col < 3; col++) {
            const sx = gx0 + col * (cw + gapX) + 3;
            const sy = gy0 + ch + gapY + 2;
            if (x >= sx && x < sx + cw - 6 && y >= sy && y < sy + ch - 4) {
              if (rrDist(x, y, sx, sy, cw - 6, ch - 4, 3) <= 0) {
                bv = (y - sy < 3) ? 0.86 : 0.64;
              }
            }
          }
          if (Math.abs(x - shineX) <= 3 && ly < 0.88) bv += (4 - Math.abs(x - shineX)) * 0.15;
          buf[y * S + x] = shade(blueRamp, bv, x, y, 0.28);
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 120 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return date_range_picker_hi;
},
function(){
const responsive_view_hi = (() => {
  // レスポンシブ表示 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#141a2e"), outM = hex("#232c4a"), outL = hex("#45547a");
  const metalRamp = [hex("#242e48"), hex("#3a4666"), hex("#546285"), hex("#7484a8"), hex("#96a6c8"), hex("#bac8e2"), hex("#dbe5f5")];
  const screenRamp = [hex("#b2c2db"), hex("#d0dced"), hex("#e4ecf8"), hex("#f3f7fd"), hex("#ffffff")];
  const bandOff = [hex("#1f5fb8"), hex("#3482e0"), hex("#5ca8f6"), hex("#90cbff")];
  const bandLit = [hex("#3aa6ff"), hex("#72c8ff"), hex("#ace2ff"), hex("#dcf4ff"), hex("#ffffff")];
  const uiGray = [hex("#a0b2cf"), hex("#c0cee3"), hex("#dae4f2")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);

  // 1) PC Monitor stand neck & foot
  for (let y = 104; y <= 122; y++) {
    for (let x = 56; x <= 74; x++) {
      const idx = y * S + x; occ[idx] = 1;
      const lx = (x - 56) / 18;
      baseBuf[idx] = shade(metalRamp, 0.30 + 0.45 * Math.sin(lx * Math.PI) - (y < 109 ? 0.14 : 0), x, y, 0.25);
    }
  }
  for (let y = 121; y <= 134; y++) {
    for (let x = 36; x <= 96; x++) {
      const d = rrDist(x, y, 36, 121, 60, 14, 5);
      if (d <= 0) {
        const idx = y * S + x; occ[idx] = 1;
        const ly = (y - 121) / 13;
        baseBuf[idx] = shade(metalRamp, ly < 0.35 ? 0.72 : ly > 0.75 ? 0.18 : 0.46, x, y, 0.25);
      }
    }
  }

  // 2) PC Monitor frame (rear-left)
  const mx = 17, my = 26, mw = 102, mh = 80;
  for (let y = my; y <= my + mh; y++) {
    for (let x = mx; x <= mx + mw; x++) {
      const d = rrDist(x, y, mx, my, mw, mh, 9);
      if (d <= 0) {
        const idx = y * S + x; occ[idx] = 1;
        const lx = (x - mx) / mw, ly = (y - my) / mh;
        let v = 0.48 - 0.12 * lx - 0.10 * ly;
        if (d > -2.5) v = (lx + ly < 1.0) ? 0.86 : 0.18;
        baseBuf[idx] = shade(metalRamp, v, x, y, 0.28);
      }
    }
  }
  // Monitor screen panel with subtle sheen
  for (let y = my + 7; y < my + mh - 12; y++) {
    for (let x = mx + 7; x < mx + mw - 7; x++) {
      const idx = y * S + x;
      let sv = 0.80 - 0.08 * ((x - mx) / mw) - 0.08 * ((y - my) / mh);
      if (y <= my + 9 || x <= mx + 9) sv -= 0.25;
      baseBuf[idx] = shade(screenRamp, sv, x, y, 0.22);
    }
  }

  // 3) Phone body overlapping front-right
  const px0 = 93, py0 = 52, pw = 54, ph = 88;
  // Crisp separating dark rim between monitor and phone
  for (let y = py0 - 2; y <= py0 + ph; y++) {
    for (let x = px0 - 2; x <= px0 + pw; x++) {
      if (rrDist(x, y, px0 - 2, py0 - 2, pw + 4, ph + 4, 12) <= 0) {
        if (occ[y * S + x]) baseBuf[y * S + x] = outD;
      }
    }
  }
  for (let y = py0; y <= py0 + ph; y++) {
    for (let x = px0; x <= px0 + pw; x++) {
      const d = rrDist(x, y, px0, py0, pw, ph, 10);
      if (d <= 0) {
        const idx = y * S + x; occ[idx] = 1;
        const lx = (x - px0) / pw, ly = (y - py0) / ph;
        let v = 0.30 - 0.10 * lx - 0.06 * ly;
        if (d > -2.8) v = (lx + ly < 0.95) ? 0.78 : 0.10;
        baseBuf[idx] = shade(metalRamp, v, x, y, 0.26);
      }
    }
  }
  // Phone screen + speaker slit + home indicator
  for (let y = py0 + 10; y < py0 + ph - 12; y++) {
    for (let x = px0 + 5; x < px0 + pw - 5; x++) {
      if (rrDist(x, y, px0 + 5, py0 + 10, pw - 10, ph - 22, 4) <= 0) {
        baseBuf[y * S + x] = shade(screenRamp, 0.85 - ((x - px0) / pw) * 0.12, x, y, 0.2);
      }
    }
  }
  for (let x = px0 + 21; x <= px0 + 33; x++) {
    baseBuf[(py0 + 5) * S + x] = metalRamp[0];
    baseBuf[(py0 + 6) * S + x] = metalRamp[0];
  }
  for (let x = px0 + 18; x <= px0 + 36; x++) {
    baseBuf[(py0 + ph - 6) * S + x] = metalRamp[4];
    baseBuf[(py0 + ph - 5) * S + x] = metalRamp[4];
  }

  function paintBand(x, y, w, h, r, ramp, active, peak) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        if (rrDist(px, py, x, y, w, h, r) <= 0) {
          const ly = (py - y) / h;
          let v = active ? (peak ? 0.88 - ly * 0.26 : 0.62 - ly * 0.30) : (0.68 - ly * 0.42);
          if (active && ly < 0.24) v = 0.98;
          else if (!active && ly > 0.78) v = 0.08;
          // Subtle diagonal glass highlight across band
          if (((px + py) % 36) >= 0 && ((px + py) % 36) <= 4 && !active) v += 0.14;
          buf[py * S + px] = shade(ramp, v, px, py, 0.22);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(baseBuf);
    data.fill(0);

    const step = Math.floor(t / 12);
    const active = step < 3 ? step : -1;
    const peak = (t % 12) >= 2 && (t % 12) <= 6;

    // Monitor 3 synced bands (drawn BEFORE phone overlay so overlap stays clean!)
    paintBand(mx + 12, my + 12, mw - 24, 13, 3, active === 0 ? bandLit : bandOff, active === 0, peak);
    paintBand(mx + 12, my + 30, 48, 19, 3, active === 1 ? bandLit : bandOff, active === 1, peak);
    paintBand(mx + 64, my + 30, 26, 19, 3, active === 1 ? bandLit : uiGray, active === 1, peak);
    paintBand(mx + 12, my + 54, mw - 24, 10, 3, active === 2 ? bandLit : bandOff, active === 2, peak);
    // Monitor power LED dot
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      buf[(my + mh - 6 + dy) * S + (mx + 51 + dx)] = active >= 0 ? bandLit[2] : metalRamp[3];
    }

    // Re-stamp phone body & crisp separating outline on top of monitor bands
    for (let y = py0 - 2; y <= py0 + ph; y++) {
      for (let x = px0 - 2; x <= px0 + pw; x++) {
        if (rrDist(x, y, px0 - 2, py0 - 2, pw + 4, ph + 4, 12) <= 0 && rrDist(x, y, px0, py0, pw, ph, 10) > 0) {
          if (occ[y * S + x]) buf[y * S + x] = outD;
        }
        if (rrDist(x, y, px0, py0, pw, ph, 10) <= 0) {
          buf[y * S + x] = baseBuf[y * S + x];
        }
      }
    }

    // Phone 3 matching synced bands
    paintBand(px0 + 10, py0 + 15, pw - 20, 12, 3, active === 0 ? bandLit : bandOff, active === 0, peak);
    paintBand(px0 + 10, py0 + 32, pw - 20, 20, 3, active === 1 ? bandLit : bandOff, active === 1, peak);
    paintBand(px0 + 10, py0 + 57, pw - 20, 12, 3, active === 2 ? bandLit : bandOff, active === 2, peak);

    // Subtle sync glint pixel cluster on active bands
    if (active >= 0 && peak) {
      const mYs = [my + 15, my + 33, my + 57];
      const pYs = [py0 + 18, py0 + 35, py0 + 60];
      for (const [gx, gy] of [[mx + 16, mYs[active]], [px0 + 14, pYs[active]]]) {
        buf[gy * S + gx] = hex("#ffffff");
        buf[gy * S + gx + 1] = hex("#ffffff");
        buf[(gy + 1) * S + gx] = hex("#e0f6ff");
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 118 ? outD : y < 44 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return responsive_view_hi;
},
function(){
const radar_chart_hi = (() => {
  // レーダーチャート 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1b2540"), outM = hex("#2e3c60"), outL = hex("#51648c");
  const bgRamp = [hex("#bcc9de"), hex("#d2dceb"), hex("#e4ebf6"), hex("#f2f6fc"), hex("#fbfdff")];
  const gridCol = hex("#9fb0cb"), gridRim = hex("#7688a8"), webPeek = hex("#1f64c2");
  const fillBlueA = hex("#52b2f8"), fillBlueB = hex("#8ed0ff"), fillBlueHi = hex("#d8f2ff");
  const borderBlue = hex("#1c6ce0"), borderBlueHi = hex("#4ca2ff");
  const nodeRamp = [hex("#10449c"), hex("#1b68d6"), hex("#4aa4ff"), hex("#96d4ff"), hex("#e6f7ff"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  function pentPts(cx, cy, rs) {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      pts.push([cx + Math.cos(a) * rs[i], cy + Math.sin(a) * rs[i]]);
    }
    return pts;
  }

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function distToSeg(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
  }

  const cx = 82, cy = 86, R = 64;
  const outer = pentPts(cx, cy, [R, R, R, R, R]);
  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const webMask = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);

  // Pre-render pentagon backing + concentric spiderweb grid
  const rings = [0.34, 0.67, 1.0].map(f => pentPts(cx, cy, [R * f, R * f, R * f, R * f, R * f]));
  for (let y = 16; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      if (!inPoly(x, y, outer)) continue;
      const idx = y * S + x;
      occ[idx] = 1;
      const dC = Math.hypot(x - cx, y - cy) / R;
      const lv = clamp(0.84 - (y - cy) * 0.002 - (x - cx) * 0.001 - dC * 0.14, 0, 1);
      baseBuf[idx] = shade(bgRamp, lv, x, y, 0.25);

      let minRim = 99;
      for (let i = 0; i < 5; i++) {
        const a = outer[i], b = outer[(i + 1) % 5];
        minRim = Math.min(minRim, distToSeg(x, y, a[0], a[1], b[0], b[1]));
      }
      if (minRim <= 2.6) {
        baseBuf[idx] = minRim <= 1.2 ? gridRim : shade(bgRamp, 0.25, x, y, 0.2);
        webMask[idx] = 1;
        continue;
      }
      for (let ri = 0; ri < 2; ri++) {
        const rp = rings[ri];
        for (let i = 0; i < 5; i++) {
          if (distToSeg(x, y, rp[i][0], rp[i][1], rp[(i + 1) % 5][0], rp[(i + 1) % 5][1]) <= 0.9) {
            baseBuf[idx] = gridCol;
            webMask[idx] = 1;
          }
        }
      }
      for (let i = 0; i < 5; i++) {
        if (distToSeg(x, y, cx, cy, outer[i][0], outer[i][1]) <= 0.9) {
          baseBuf[idx] = gridCol;
          webMask[idx] = 1;
        }
      }
    }
  }
  // Small metallic anchor pins on outer corners
  for (let i = 0; i < 5; i++) {
    const ox = Math.round(outer[i][0]), oy = Math.round(outer[i][1]);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          const idx = (oy + dy) * S + (ox + dx);
          occ[idx] = 1;
          baseBuf[idx] = dy < 0 && dx < 0 ? bgRamp[4] : gridRim;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swell = Math.sin(ph) * 0.5 + 0.5;
    buf.set(baseBuf);
    data.fill(0);

    const baseR = [0.58, 0.52, 0.44, 0.62, 0.48];
    const peakR = [0.89, 0.79, 0.69, 0.85, 0.75];
    const dp = pentPts(cx, cy, baseR.map((b, i) => (b + (peakR[i] - b) * swell) * R));

    // Bounding box of dynamic polygon
    let xMin = S, xMax = 0, yMin = S, yMax = 0;
    for (let i = 0; i < 5; i++) {
      xMin = Math.min(xMin, Math.floor(dp[i][0]) - 8);
      xMax = Math.max(xMax, Math.ceil(dp[i][0]) + 8);
      yMin = Math.min(yMin, Math.floor(dp[i][1]) - 8);
      yMax = Math.max(yMax, Math.ceil(dp[i][1]) + 8);
    }

    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        if (!inPoly(x, y, dp)) continue;
        const idx = y * S + x;
        const b = bayer[y & 3][x & 3] / 16;
        if (webMask[idx]) {
          buf[idx] = webPeek;
        } else {
          const dC = Math.hypot(x - cx, y - cy) / (R * 0.85);
          const lit = clamp(0.40 + (1 - dC) * 0.35 + swell * 0.16, 0, 1);
          buf[idx] = lit > 0.78 && b < 0.35 ? fillBlueHi : b < lit ? fillBlueB : fillBlueA;
        }
      }
    }

    // Crisp vivid blue polygon perimeter
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        let md = 99;
        for (let i = 0; i < 5; i++) {
          const a = dp[i], b = dp[(i + 1) % 5];
          md = Math.min(md, distToSeg(x, y, a[0], a[1], b[0], b[1]));
        }
        if (md <= 2.2) {
          buf[y * S + x] = md < 0.9 && y < cy ? borderBlueHi : borderBlue;
        }
      }
    }

    // Jewel-like vertex nodes
    for (let i = 0; i < 5; i++) {
      const vx = Math.round(dp[i][0]), vy = Math.round(dp[i][1]);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.5) {
            let nv = 0.56 - dx * 0.08 - dy * 0.08 + swell * 0.12;
            if (d > 4.2) nv = 0.12;
            else if (d < 2.1 && dx <= 0 && dy <= 0) nv = 1.0;
            buf[(vy + dy) * S + (vx + dx)] = shade(nodeRamp, nv, vx + dx, vy + dy, 0.25);
          }
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 52 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return radar_chart_hi;
},
function(){
const sparkline_trend_hi = (() => {
  // スパークライン推移 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#092b21"), outM = hex("#0f4232"), outL = hex("#18644a");
  const emRamp = [
    hex("#084c34"), hex("#0b6b49"), hex("#0f8f61"), hex("#14b378"),
    hex("#28cf92"), hex("#5ee6b2"), hex("#9cf6d4"), hex("#d8fff0"), hex("#ffffff")
  ];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  // Rising wavy nodes matching 16bit sparkline_trend orientation
  const pts = [
    [26, 122],
    [52, 91],
    [72, 106],
    [98, 67],
    [114, 78],
    [133, 46]
  ];

  const pathPts = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.round(len));
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      pathPts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
    }
  }
  pathPts.push(pts[pts.length - 1]);

  function segDistAndT(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const cx = x0 + t * dx, cy = y0 + t * dy;
    return [Math.hypot(px - cx, py - cy), py - cy];
  }

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);

  // Pre-render smooth cylindrical emerald tube
  const tubeR = 6.8;
  for (let y = 26; y <= 140; y++) {
    for (let x = 14; x <= 148; x++) {
      let minD = 99, bestDy = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [d, sdy] = segDistAndT(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
        if (d < minD) { minD = d; bestDy = sdy; }
      }
      // Round starting cap
      const dStart = Math.hypot(x - pts[0][0], y - pts[0][1]);
      if (dStart < minD) { minD = dStart; bestDy = y - pts[0][1]; }

      if (minD <= tubeR) {
        const idx = y * S + x;
        baseOcc[idx] = 1;
        const normD = minD / tubeR;
        const cylZ = Math.sqrt(Math.max(0, 1 - normD * normD));
        const ny = clamp(bestDy / tubeR, -1, 1);
        let v = 0.24 + 0.40 * cylZ - 0.24 * ny;
        if (ny < -0.35 && cylZ > 0.5) v += 0.14;
        baseBuf[idx] = shade(emRamp, v, x, y, 0.30);
      }
    }
  }

  // Subtle decorative start cap jewel highlight
  const sx0 = pts[0][0], sy0 = pts[0][1];
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 8.6) {
        const x = sx0 + dx, y = sy0 + dy;
        baseOcc[y * S + x] = 1;
        const v = 0.30 + 0.46 * Math.sqrt(Math.max(0, 1 - (d / 8.6) ** 2)) - dx * 0.03 - dy * 0.04;
        baseBuf[y * S + x] = shade(emRamp, v, x, y, 0.26);
      }
    }
  }

  function addSpark(cx, cy, reach) {
    for (let d = 12; d <= reach; d++) {
      const col = d <= 15 ? emRamp[8] : emRamp[6];
      if (cy - d >= 2) fx[(cy - d) * S + cx] = col;
      if (cy + d < S - 2) fx[(cy + d) * S + cx] = col;
      if (cx - d >= 2) fx[cy * S + (cx - d)] = col;
      if (cx + d < S - 2) fx[cy * S + (cx + d)] = col;
      if (d <= 15 && cy - d >= 2) fx[(cy - d) * S + cx - 1] = emRamp[6];
      if (d <= 15 && cy + d < S - 2) fx[(cy + d) * S + cx + 1] = emRamp[6];
    }
    for (const [ox, oy] of [[-11,-11],[11,-11],[-11,11],[11,11],[-13,-13],[13,-13]]) {
      const tx = cx + ox, ty = cy + oy;
      if (tx >= 2 && tx < S - 2 && ty >= 2 && ty < S - 2) fx[ty * S + tx] = emRamp[7];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(baseBuf);
    occ.set(baseOcc);
    fx.fill(0);
    data.fill(0);

    // Comet travelling left -> right along polyline
    if (t < 32) {
      const idx = Math.min(pathPts.length - 1, Math.floor((t / 31) * (pathPts.length - 1)));
      for (let k = 22; k >= 1; k--) {
        const ti = idx - k * 2;
        if (ti < 0) continue;
        const [tx, ty] = pathPts[ti];
        const rx = Math.round(tx), ry = Math.round(ty);
        const rTrail = k < 7 ? 3.8 : k < 14 ? 2.6 : 1.6;
        const col = k < 6 ? emRamp[7] : k < 13 ? emRamp[6] : emRamp[5];
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= rTrail * rTrail) {
              const p = (ry + dy) * S + (rx + dx);
              if (occ[p]) buf[p] = col;
            }
          }
        }
      }
      const [hx, hy] = pathPts[idx];
      const rx = Math.round(hx), ry = Math.round(hy);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.8) {
            const p = (ry + dy) * S + (rx + dx);
            buf[p] = d < 3.0 ? emRamp[8] : emRamp[6];
            occ[p] = 1;
          }
        }
      }
    }

    // Glowing round tip node (pulses on impact)
    const endX = pts[pts.length - 1][0], endY = pts[pts.length - 1][1];
    const isHit = t >= 31 && t <= 43;
    const tipR = isHit && (t % 4 < 2) ? 13.0 : 11.2;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= tipR) {
          const x = endX + dx, y = endY + dy;
          const idx = y * S + x;
          occ[idx] = 1;
          const v = 0.42 + 0.56 * Math.sqrt(Math.max(0, 1 - (d / tipR) ** 2)) - dx * 0.03 - dy * 0.04 + (isHit ? 0.16 : 0);
          buf[idx] = d < 4.5 && dx <= 1 && dy <= 1 ? emRamp[8] : shade(emRamp, v, x, y, 0.25);
        }
      }
    }

    if (isHit) {
      addSpark(endX, endY, t >= 33 && t <= 38 ? 22 : 17);
    }

    // Selective outline + fx overlay
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 96 ? outD : y < 60 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sparkline_trend_hi;
},
function(){
const changelog_spark_hi = (() => {
  // 更新履歴ノート 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#18213d"), outM = hex("#28365c"), outL = hex("#475d8a");
  const paperRamp = [hex("#9eaec8"), hex("#bdcbe0"), hex("#d8e3f2"), hex("#ebf1fa"), hex("#f6f9ff"), hex("#ffffff")];
  const blueRamp = [hex("#103c94"), hex("#1858c8"), hex("#2682f2"), hex("#54acff"), hex("#92d2ff"), hex("#ccf0ff"), hex("#f0faff"), hex("#ffffff")];
  const starRamp = [hex("#1280cf"), hex("#24a6f4"), hex("#56cbff"), hex("#9ce4ff"), hex("#d6f6ff"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const fx = new Uint32Array(S * S);

  // Stacked white rounded memo sheet
  const x0 = 24, y0 = 32, w = 96, h = 108, r = 11;
  for (let y = y0; y <= y0 + h + 8; y++) {
    for (let x = x0; x <= x0 + w + 8; x++) {
      const dBack = rrDist(x, y, x0 + 7, y0 + 7, w, h, r);
      const dFront = rrDist(x, y, x0, y0, w, h, r);
      if (dFront <= 0 || dBack <= 0) {
        const idx = y * S + x;
        baseOcc[idx] = 1;
        if (dFront > 0) {
          baseBuf[idx] = shade(paperRamp, 0.14, x, y, 0.25);
        } else {
          const lx = (x - x0) / w, ly = (y - y0) / h;
          let v = 0.92 - 0.08 * lx - 0.08 * ly;
          if (dFront > -3.0 && (lx > 0.7 || ly > 0.8)) v = 0.34;
          else if (dFront > -2.5 && (lx < 0.3 || ly < 0.2)) v = 1.0;
          baseBuf[idx] = shade(paperRamp, v, x, y, 0.22);
        }
      }
    }
  }
  // Subtle pale header strip (no text)
  for (let y = y0 + 13; y <= y0 + 19; y++) {
    for (let x = x0 + 12; x <= x0 + w - 28; x++) {
      if (rrDist(x, y, x0 + 12, y0 + 13, w - 40, 7, 3) <= 0) {
        baseBuf[y * S + x] = y < y0 + 16 ? paperRamp[2] : paperRamp[1];
      }
    }
  }

  function drawStar(cx, cy, rad, bright) {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const adx = Math.abs(dx), ady = Math.abs(dy);
        // Smooth concave 4-point sparkle star shape
        const p = Math.pow(adx / rad, 0.56) + Math.pow(ady / rad, 0.56);
        if (p <= 1.0) {
          const x = cx + dx, y = cy + dy;
          if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
          const idx = y * S + x;
          occ[idx] = 1;
          let v = (1 - p) * 0.72 + (bright ? 0.34 : 0.16) - (dx > 0 && dy > 0 ? 0.18 : 0);
          if (p < 0.38 && bright) v = 1.0;
          buf[idx] = shade(starRamp, v, x, y, 0.25);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(baseBuf);
    occ.set(baseOcc);
    fx.fill(0);
    data.fill(0);

    const starBright = t >= 2 && t <= 14;
    const starRad = starBright && (t >= 4 && t <= 10) ? 25 : 20;

    // 3 short blue horizontal bars with round leading bullet dots
    const barLens = [56, 46, 36];
    for (let i = 0; i < 3; i++) {
      const by = y0 + 34 + i * 23;
      const startLit = 10 + i * 7;
      const lit = t >= startLit && t < startLit + 10;
      const peak = t >= startLit + 1 && t <= startLit + 5;
      const bx0 = x0 + 14;

      // Bullet disc
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.2) {
            const x = bx0 + 5 + dx, y = by + 5 + dy;
            let v = lit ? (peak ? 0.90 : 0.66) : (0.52 - dx * 0.06 - dy * 0.06);
            if (d > 4.0 && dy > 0) v -= 0.22;
            buf[y * S + x] = shade(blueRamp, v, x, y, 0.22);
          }
        }
      }
      // Horizontal pill bar
      for (let y = by; y <= by + 10; y++) {
        for (let x = bx0 + 16; x <= bx0 + 16 + barLens[i]; x++) {
          const d = rrDist(x, y, bx0 + 16, by, barLens[i], 11, 5);
          if (d <= 0) {
            const ly = (y - by) / 11;
            let v = lit ? (peak ? 0.88 - ly * 0.22 : 0.66 - ly * 0.24) : (0.64 - ly * 0.42);
            if (peak && ly < 0.3) v = 1.0;
            buf[y * S + x] = shade(blueRamp, v, x, y, 0.25);
          }
        }
      }
    }

    // Dark border rim around upper-right star where it overlaps sheet
    const sx = 119, sy = 38;
    for (let dy = -starRad - 2; dy <= starRad + 2; dy++) {
      for (let dx = -starRad - 2; dx <= starRad + 2; dx++) {
        const p = Math.pow(Math.abs(dx) / (starRad + 1.8), 0.56) + Math.pow(Math.abs(dy) / (starRad + 1.8), 0.56);
        if (p <= 1.0 && baseOcc[(sy + dy) * S + (sx + dx)]) {
          buf[(sy + dy) * S + (sx + dx)] = outM;
        }
      }
    }
    drawStar(sx, sy, starRad, starBright);

    if (starBright) {
      for (const [tx, ty] of [[98, 22], [140, 22], [140, 56]]) {
        fx[ty * S + tx] = starRamp[4];
        fx[(ty - 1) * S + tx] = starRamp[5];
        fx[(ty + 1) * S + tx] = starRamp[3];
        fx[ty * S + (tx - 1)] = starRamp[3];
        fx[ty * S + (tx + 1)] = starRamp[3];
      }
    }

    // Selective outline + sparkle overlay
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return changelog_spark_hi;
}
]);
