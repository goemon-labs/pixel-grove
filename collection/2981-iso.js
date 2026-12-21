window.pixelBatch("2981-iso",[
function(){
const goldmedal_iso = (() => {
  // 金メダル　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c121c", // 1 K outline
    "#88142a", // 2 ribbon red deep
    "#ce2436", // 3 ribbon red mid
    "#f84e56", // 4 ribbon red bright
    "#bac8e0", // 5 ribbon white shade
    "#ffffff", // 6 pure white
    "#76420e", // 7 gold deep
    "#b07014", // 8 gold shade
    "#e8ac22", // 9 gold mid
    "#feda4c", // 10 gold bright
    "#fff4a2", // 11 gold hi
    "#929ebc", // 12 clasp silver shade
    "#d6e2f6"  // 13 clasp silver bright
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

  function inStar(dx, dy, rOuter, rInner) {
    const r = Math.hypot(dx, dy);
    if (r > rOuter) return false;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const sector = (Math.PI * 2) / 5;
    let a = ((ang % sector) + sector) % sector;
    if (a > sector / 2) a = sector - a;
    const lim = rOuter + (rInner - rOuter) * Math.pow(a / (sector / 2), 0.92);
    return r <= lim;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const sway = 0.095 * Math.sin(phase);
    const cosS = Math.cos(sway), sinS = Math.sin(sway);
    const shinePos = -24 + ((t * 2.1) % 64);
    const pivX = 40, pivY = 10;

    // Slight angled 3/4 iso perspective facing front-left with gleaming thick gold rim!
    function proj(lx, ly, lz) {
      const rx = lx * cosS - ly * sinS;
      const ry = lx * sinS + ly * cosS;
      return [pivX + rx * 0.94 + lz * 0.50, pivY + ry * 0.98 + lz * 0.24, lz + rx * 0.14];
    }

    // 1. V-shaped red-and-white striped ribbon meeting at clasp
    for (let ly = 0; ly <= 25; ly += 0.44) {
      const u = ly / 25;
      for (const side of [-1, 1]) {
        const cx = side * (16 * (1 - u) + 2.4 * u);
        for (let dl = -5.4; dl <= 5.4; dl += 0.44) {
          const stripe = Math.abs(dl) < 1.9;
          let col = stripe ? (ly < 13 ? 6 : 5) : (dl > 2.6 ? 2 : dl < -2.8 ? 4 : 3);
          const [sx, sy, sz] = proj(cx + dl, ly, side > 0 ? 0.5 : 0.0);
          dot3(sx, sy, sz + (side > 0 ? 0.2 : 0.0), col);
          // Thin cloth edge depth
          if (Math.abs(dl) > 4.6) {
            const [bx, by, bz] = proj(cx + dl, ly, -1.6);
            dot3(bx, by, bz, 2);
          }
        }
      }
    }

    // 2. Silver suspension bar clasp & gold connecting jump ring
    for (let lx = -6.6; lx <= 6.6; lx += 0.45) {
      for (let ly = 24; ly <= 28.5; ly += 0.45) {
        for (let lz = -1.5; lz <= 1.5; lz += 0.8) {
          const [sx, sy, sz] = proj(lx, ly, lz);
          const col = ly < 25.4 ? 13 : ly > 27.6 ? 12 : (lx < -2 ? 6 : lx > 3 ? 12 : 13);
          dot3(sx, sy, sz + 0.3, col);
        }
      }
    }
    for (let a = 0; a < Math.PI * 2; a += 0.16) {
      const [sx, sy, sz] = proj(Math.cos(a) * 2.8, 29.5 + Math.sin(a) * 2.8, 0.2);
      dot3(sx, sy, sz + 0.3, Math.cos(a) < 0 ? 11 : 8);
    }

    // 3. Thick 3D gold medallion coin with scalloped rim & raised 5-point star!
    const R = 17.5, mY = 47.0;
    // Extruded gold edge thickness (lz: -4.2..0)
    for (let lz = -4.2; lz <= 0; lz += 0.65) {
      for (let j = 0; j < 136; j++) {
        const a = (j / 136) * Math.PI * 2;
        const notch = Math.cos(a * 24) > 0.3;
        const [sx, sy, sz] = proj(Math.cos(a) * R, mY + Math.sin(a) * R, lz);
        const col = Math.cos(a) + Math.sin(a) < -0.5 ? 10 : Math.cos(a) + Math.sin(a) > 0.6 ? 7 : (notch ? 9 : 8);
        dot3(sx, sy, sz, col);
      }
    }
    // Front medallion relief face
    for (let mx = -R; mx <= R; mx += 0.42) {
      for (let my = -R; my <= R; my += 0.42) {
        const r = Math.hypot(mx, my);
        if (r > R) continue;
        let col = 9;
        let lz = 0.2;
        if (r > R - 3.0) {
          lz = 0.9;
          const notch = Math.cos(Math.atan2(my, mx) * 24) > 0.3;
          col = (mx + my < -5) ? 11 : (mx + my > 8) ? 7 : (notch ? 10 : 8);
        } else if (r > R - 4.4) {
          col = (mx + my < 0) ? 7 : 10;
        } else {
          col = (mx + my < -5) ? 10 : (mx + my > 7) ? 8 : 9;
          if (inStar(mx, my, 10.6, 4.6)) {
            lz = 1.4;
            col = (mx * 0.4 + my < 0) ? 11 : 10;
            if (my > 2.4 || mx > 3.6) col = 8;
            if (inStar(mx, my, 4.6, 2.2) && my < 0) col = 6;
          } else if (inStar(mx - 0.7, my - 0.8, 11.0, 4.9)) {
            col = 7;
          }
        }
        const sd = (mx + my * 0.85) - shinePos;
        if (sd > -2.2 && sd < 1.8) col = 6;
        else if (sd >= 1.8 && sd < 4.5 && col >= 8) col = 11;
        else if (sd >= -4.5 && sd <= -2.2 && col >= 8) col = 11;
        const [sx, sy, sz] = proj(mx, mY + my, lz);
        dot3(sx, sy, sz + 0.5, col);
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
return goldmedal_iso;
},
function(){
const podium_iso = (() => {
  // 表彰台　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#16162c", // 1 K outline
    "#143e86", // 2 blue deep
    "#2672ce", // 3 blue mid
    "#52aaf2", // 4 blue bright
    "#9cdaff", // 5 blue lit rim glow
    "#92a2c2", // 6 white deep shade
    "#c2cee6", // 7 white shade
    "#e6eefa", // 8 white top main
    "#ffffff", // 9 pure white glow
    "#ffe072", // 10 gold soft light
    "#fff4ba", // 11 gold bright core
    "#eab234"  // 12 gold edge rim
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

  const ox = 40, oy = 56;
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.72, oy + u * 0.34 + v * 0.38 - z, u + v * 1.1 + z * 0.04];
  }

  function drawTier(u0, u1, v0, v1, h, rimLit, centerGold) {
    // Top white deck (optional soft golden spotlight on center 1st tier!)
    for (let u = u0; u <= u1; u += 0.44) {
      for (let v = v0; v <= v1; v += 0.44) {
        let col = rimLit ? 9 : 8;
        if (centerGold > 0.15) {
          const d = Math.hypot(u - (u0 + u1) * 0.5, v - (v0 + v1) * 0.5);
          if (centerGold > 0.58 && d < 4.5) col = 11;
          else if (d < 7.5) col = 10;
          else col = (v < v0 + 1.2 || u < u0 + 1.2) ? 12 : 9;
        } else if (v > v1 - 1.2) col = 9;
        else if (v < v0 + 1.0) col = 7;
        const [sx, sy, sz] = proj(u, v, h);
        dot3(sx, sy, sz + 0.08, col);
      }
    }
    // Front-left panel (v = v1): white trim frame + vibrant blue inset
    for (let u = u0; u <= u1; u += 0.44) {
      for (let z = 0; z <= h; z += 0.44) {
        let col = 3;
        if (z > h - 3.2) col = rimLit ? 9 : (z > h - 1.0 ? (centerGold > 0.4 ? 11 : 9) : 8);
        else if (z < 2.2) col = z < 1.0 ? 6 : 7;
        else if (u < u0 + 1.6 || u > u1 - 1.6) col = u < u0 + 1.6 ? 8 : 6;
        else {
          col = z > h - 6.8 ? (rimLit ? 5 : 4) : z < 5.0 ? 2 : 3;
          if (u < u0 + 3.2) col = rimLit ? 5 : 4;
          else if (u > u1 - 3.2) col = 2;
          if (Math.abs(z - (h - 3.6)) < 0.6) col = rimLit ? 5 : 2;
        }
        const [sx, sy, sz] = proj(u, v1, z);
        dot3(sx, sy, sz, col);
      }
    }
    // Right shaded side panel (u = u1)
    for (let v = v0; v <= v1; v += 0.44) {
      for (let z = 0; z <= h; z += 0.44) {
        let col = z > h - 3.0 ? (rimLit ? 8 : 7) : z < 2.0 ? 6 : (z < 5.0 || v > v1 - 2.0 ? 2 : 3);
        if (Math.abs(z - (h - 3.5)) < 0.6) col = 2;
        const [sx, sy, sz] = proj(u1, v, z);
        dot3(sx, sy, sz, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const goldAmt = 0.5 + 0.5 * Math.cos(phase);
    const seq = Math.floor((t / N) * 4);
    const litL = (seq === 0 || seq === 3);
    const litC = (seq === 0 || seq === 1);
    const litR = (seq === 2 || seq === 3);

    // 1. Opaque soft golden light rays descending onto center 1st-place top deck
    if (goldAmt > 0.2) {
      const beamH = Math.round(goldAmt * 15);
      const [tcx, tcy, tcz] = proj(0, 0, 29.0);
      for (let dy = 1; dy <= beamH; dy++) {
        const y = Math.round(tcy - dy);
        const hw = Math.round(6 + dy * 0.22);
        for (let x = Math.round(tcx - hw); x <= Math.round(tcx + hw); x++) {
          if (dy > beamH - 4 && ((x + y) & 1)) continue;
          const nd = Math.abs(x - tcx) / hw;
          dot3(x, y, tcz - 2.0, (nd < 0.45 && dy < beamH - 3) ? 11 : nd < 0.78 ? 10 : 12);
        }
      }
    }

    // 2. Three stepped tiers in 2:1 iso: Left (2nd), Center (1st tallest), Right (3rd)
    drawTier(-24, -8, -8, 8, 19.5, litL, 0);
    drawTier(8, 24, -8, 8, 14.0, litR, 0);
    drawTier(-8, 8, -8, 8, 28.5, litC, goldAmt);

    // Gold star emblem on center 1st-place front face (NO numbers!)
    const star = [
      "...a...",
      "..aAa..",
      "aaAWAaC",
      ".aAAcC.",
      ".aC.CC."
    ];
    for (let r = 0; r < star.length; r++) {
      for (let k = 0; k < star[r].length; k++) {
        const ch = star[r][k];
        if (ch === ".") continue;
        const col = ch === "W" ? 9 : ch === "A" ? 11 : ch === "C" ? 12 : 10;
        const [sx, sy, sz] = proj((k - 3) * 1.45, 8.2, 16.5 - r * 1.45);
        dot3(sx, sy, sz + 0.5, col);
      }
    }

    // Sparkle glints above center deck when gold peaks
    if (goldAmt > 0.70) {
      for (const [sx0, sy0] of [[33, 19], [46, 17]]) {
        dot3(sx0, sy0, 50, 9);
        dot3(sx0 - 1, sy0, 50, 10); dot3(sx0 + 1, sy0, 50, 10);
        dot3(sx0, sy0 - 1, 50, 10); dot3(sx0, sy0 + 1, 50, 10);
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
return podium_iso;
},
function(){
const scoreboard_iso = (() => {
  // 得点板　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#121224", // 1 K outline
    "#162244", // 2 navy deep
    "#223668", // 3 navy mid
    "#3a5698", // 4 navy hi
    "#92a2c2", // 5 card deep shade
    "#c2cee6", // 6 card shade
    "#e8eefa", // 7 card white face
    "#ffffff", // 8 pure white hi
    "#5e6c8a", // 9 ring silver dark
    "#a8b8d6", // 10 ring silver mid
    "#e4eefc", // 11 ring silver bright
    "#e04048", // 12 red top tab accent
    "#3094e8"  // 13 blue top tab accent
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

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.86 - v * 0.72, oy + u * 0.34 + v * 0.38 - z, u + v * 1.15 + z * 0.04];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    let flipAngle = 0;
    if (t >= 4 && t < 24) flipAngle = Math.sin(((t - 4) / 20) * Math.PI * 0.5) * Math.PI;
    else if (t >= 24 && t < 40) flipAngle = Math.cos(((t - 24) / 16) * Math.PI * 0.5) * Math.PI;
    if (t === 0) flipAngle = 0.72;

    // 1. Rear angled A-frame easel board leaning behind front board
    for (let u = -24; u <= 24; u += 0.5) {
      for (let z = -12; z <= 18; z += 0.5) {
        const leanV = -2.5 - (18 - z) * 0.34;
        if (Math.abs(u) > 22.8 || z < -9.5 || z > 16.5) {
          const [sx, sy, sz] = proj(u, leanV, z);
          dot3(sx, sy, sz - 0.5, u > 20 || z < -10 ? 2 : 3);
        }
      }
    }
    // Lower tray bar connecting front & back A-frame legs
    for (let u = -25; u <= 25; u += 0.45) {
      for (let v = -12.5; v <= 3.5; v += 0.5) {
        if (v < -11 || v > 2.2 || Math.abs(u) > 24) {
          const [sx, sy, sz] = proj(u, v, -12.0);
          dot3(sx, sy, sz - 0.2, v > 1.5 ? 2 : 3);
        }
      }
    }

    // 2. Main slanted navy tabletop flipboard panel facing front-left
    function boardV(z) { return 2.8 - (z - 18) * -0.18; } // tilts slightly backward going up
    for (let u = -24.5; u <= 24.5; u += 0.42) {
      for (let z = -12; z <= 18; z += 0.42) {
        const v = boardV(z);
        const [sx, sy, sz] = proj(u, v, z);
        let col = 3;
        if (z < -9.5 || u > 22.5) col = 2;
        else if (z > 16.2 || u < -22.5) col = 4;
        if (Math.abs(u) < 1.6 && z > -10 && z < 16) col = u < 0 ? 4 : 2;
        // Recessed backing wells behind cards
        if (((u > -21.5 && u < -2.2) || (u > 2.2 && u < 21.5)) && z > -8.5 && z < 13.5) col = 2;
        dot3(sx, sy, sz, col);
        // Right side thickness edge
        if (u > 23.8) {
          for (let dv = -2.2; dv <= 0; dv += 0.7) {
            const [bx, by, bz] = proj(u, v + dv, z);
            dot3(bx, by, bz - 0.1, 2);
          }
        }
      }
    }

    // Helper: draw one blank white score flip card (no digits!)
    function drawCard(u0, u1, accentC) {
      for (let u = u0; u <= u1; u += 0.42) {
        for (let z = -7.5; z <= 12.8; z += 0.42) {
          const v = boardV(z) + 0.5;
          let col = 7;
          if (z > 12.0 || u < u0 + 0.7) col = 8;
          else if (z < -6.5) col = 5;
          else if (u > u1 - 0.7) col = 6;
          if (z >= 8.2 && z <= 10.6 && u > u0 + 1.4 && u < u1 - 1.4) col = accentC;
          if (z > 10.8 && z < 12.0 && (Math.abs(u - (u0 + 2.2)) < 0.7 || Math.abs(u - (u1 - 2.2)) < 0.7)) col = 2;
          const [sx, sy, sz] = proj(u, v, z);
          dot3(sx, sy, sz + 0.25, col);
        }
      }
    }
    drawCard(-20.5, -12.2, 12);
    drawCard(-11.0, -2.8, 12);
    drawCard(2.8, 11.0, 13);
    drawCard(12.2, 20.5, 13);

    // 3. Animated flipping rightmost white card pivoting around top ring hinge (z = 13.5)!
    const hingeZ = 13.5, hingeV = boardV(hingeZ) + 0.5, cardH = 21.0;
    const cosF = Math.cos(flipAngle), sinF = Math.sin(flipAngle);
    for (let s = 0.5; s <= cardH; s += 0.44) {
      const cz = hingeZ - s * cosF;
      const cv = hingeV + s * sinF;
      const frontLit = cosF >= 0;
      for (let u = 12.2; u <= 20.5; u += 0.44) {
        let col = frontLit ? (sinF > 0.35 ? 8 : 7) : 6;
        if (s > cardH - 1.0) col = frontLit ? 5 : 5;
        else if (u < 12.8 || u > 19.8) col = frontLit ? 6 : 7;
        else if (frontLit && s > 2.2 && s < 4.6 && u > 13.6 && u < 19.1) col = 13;
        const [sx, sy, sz] = proj(u, cv, cz);
        dot3(sx, sy, sz + 0.8 + sinF * 2.0, col);
      }
    }

    // 4. Metallic silver spiral binding rings along top edge
    const ringUs = [-18.2, -14.5, -8.8, -5.0, 5.0, 8.8, 14.5, 18.2];
    for (const ru of ringUs) {
      for (let a = -Math.PI * 0.4; a <= Math.PI * 1.1; a += 0.25) {
        const [sx, sy, sz] = proj(ru, boardV(14.5) + Math.cos(a) * 2.2, 15.2 + Math.sin(a) * 2.6);
        dot3(sx, sy, sz + 1.5, Math.sin(a) > 0 ? 11 : 9);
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
return scoreboard_iso;
},
function(){
const fencingfoil_iso = (() => {
  // フェンシングの剣　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#16162a", // 1 K outline
    "#444e6c", // 2 silver deep
    "#7a8aaa", // 3 silver mid
    "#b6c6e2", // 4 silver light
    "#e4eeff", // 5 silver hi
    "#ffffff", // 6 pure white glint
    "#24283a", // 7 grip dark
    "#444c66", // 8 grip mid sheen
    "#a82a34", // 9 red pad deep
    "#e85658"  // 10 red pad hi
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

    let lunge = 0, flex = 0;
    const u = t / N;
    if (u < 0.25) lunge = Math.sin((u / 0.25) * Math.PI * 0.5) * 6.5;
    else if (u < 0.55) {
      const k = (u - 0.25) / 0.30;
      lunge = 6.5 * (1 - k);
      flex = Math.sin(k * Math.PI * 2.5) * 3.4 * (1 - k * 0.5);
    } else {
      lunge = -1.2 * Math.sin(((u - 0.55) / 0.45) * Math.PI);
    }
    if (t === 0) { lunge = 4.0; flex = 1.6; }

    const ox = 56 - lunge * 0.65, oy = 56 - lunge * 0.55;
    // Angled 3D axis pointing diagonally toward upper-left in iso view
    function proj(s, across, z) {
      return [ox - s * 0.72 + across * 0.58, oy - s * 0.56 - across * 0.30 - z, -s * 0.2 + across * 0.8 + z * 0.2];
    }

    // 1. Long slender tapered steel foil blade flexing smoothly
    const bladeLen = 49;
    const shineS = ((t * 2.2) % (bladeLen + 14)) - 7;
    for (let s = 0; s <= bladeLen; s += 0.35) {
      const k = s / bladeLen;
      const bend = flex * Math.sin(k * Math.PI) * (0.4 + k * 0.8);
      const r = s < 13 ? 1.5 : s < 30 ? 1.15 : 0.85;
      for (let w = -r; w <= r; w += 0.45) {
        const [sx, sy, sz] = proj(s, bend + w, 0);
        let col = w > 0.2 ? 2 : w < -0.2 ? 5 : 4;
        if (Math.abs(s - shineS) < 4.5) col = 6;
        dot3(sx, sy, sz, col);
      }
    }
    // Rounded safety button tip
    const [tx, ty, tz] = proj(bladeLen, flex * 0.1, 0);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        dot3(tx + dx, ty + dy, tz + 0.5, dx < 0 && dy < 0 ? 6 : dx > 0 && dy > 0 ? 2 : 4);
      }
    }

    // 2. Curved dark rubber grip & shiny silver pommel behind bell guard
    for (let d = 1; d <= 17; d += 0.42) {
      const r = d > 13.5 ? 2.7 : 2.1;
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const [sx, sy, sz] = proj(-d, Math.cos(a) * r, Math.sin(a) * r);
        let col = d > 13.5 ? (Math.sin(a) > 0 ? 5 : 2) : (Math.sin(a) > 0 ? 8 : 7);
        if (d <= 13 && Math.floor(d) % 3 === 0) col = 2;
        dot3(sx, sy, sz, col);
      }
    }

    // 3. Shiny dome-shaped silver 3D bell guard cupping forward with crimson cushion!
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      for (let rr = 0; rr <= 10.6; rr += 0.52) {
        const bowl = Math.sqrt(Math.max(0, 1 - (rr / 10.6) * (rr / 10.6))) * 5.8 - 2.0;
        const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
        const [sx, sy, sz] = proj(bowl, ca, sa);
        let col = 4;
        if (sa > 3.5 && ca < 2) col = 5;
        else if (sa < -4.0 || ca > 4.5) col = 2;
        if (rr > 2.2 && rr < 5.5 && ca < -1 && sa > 1.5) col = 6;
        dot3(sx, sy, sz + 0.5, col);
        // Crimson inner cushion pad visible inside rear lip of bowl
        if (rr < 7.2) {
          const [rx, ry, rz] = proj(-2.2, ca, sa);
          dot3(rx, ry, rz - 0.1, ca < 0 ? 10 : 9);
        }
      }
    }

    // Crisp tip flash glint at lunge peak
    if (lunge > 4.2) {
      dot3(tx - 2, ty - 2, tz + 3, 6);
      dot3(tx - 3, ty, tz + 3, 5);
      dot3(tx, ty - 3, tz + 3, 5);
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
return fencingfoil_iso;
},
function(){
const javelin_iso = (() => {
  // やり投げのやり　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161426", // 1 K outline
    "#445272", // 2 silver deep
    "#7a8aac", // 3 silver mid
    "#b6c6e2", // 4 silver light
    "#e4eeff", // 5 silver hi
    "#ffffff", // 6 pure white glint
    "#90162a", // 7 red grip deep
    "#d62636", // 8 red grip mid
    "#fa585c"  // 9 red grip bright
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
    const slide = Math.cos(phase) * 4.2;
    const glint = 0.5 + 0.5 * Math.cos(phase);
    const ox = 40, oy = 40;

    // 3D iso diagonal axis pointing cleanly up-right
    function proj(s, v, z) {
      const ds = s + slide;
      return [ox + ds * 0.72 - v * 0.55, oy - ds * 0.56 + v * 0.34 - z, ds * 0.2 + v * 0.8 + z * 0.2];
    }

    for (let s = -34; s <= 34; s += 0.36) {
      let r = 2.2;
      let mode = "shaft";
      if (s > 18) {
        mode = "tip";
        const u = (s - 18) / 16.0;
        r = s < 20.5 ? 2.9 : 2.7 * (1 - u * 0.90);
      } else if (s >= -8.5 && s <= 8.5) {
        mode = "grip";
        r = 2.8;
      } else if (s < -18) {
        r = 2.2 * (1 - ((-s - 18) / 16.0) * 0.52);
      }
      const segs = 28;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const [sx, sy, sz] = proj(s, c * r, sn * r);
        let col = 4;
        if (mode === "grip") {
          const cord = (Math.floor(s + 40) % 2 === 0);
          if (Math.abs(s) > 7.6) col = 2;
          else if (sn > 0.35) col = cord ? 9 : 8;
          else if (sn < -0.4) col = 7;
          else col = cord ? 8 : 7;
        } else if (mode === "tip") {
          col = sn > 0.25 ? 6 : sn > -0.2 ? 5 : 3;
          if (s < 20.5 && sn < -0.2) col = 2;
        } else {
          col = sn > 0.35 ? 5 : sn > -0.15 ? 4 : sn < -0.55 ? 2 : 3;
          if (s > -12 && s < -8.5 && sn > 0.2) col = 6;
        }
        dot3(sx, sy, sz, col);
      }
    }

    // Star sparkle gleaming sharply at steel javelin tip!
    const [tx0, ty0, tz0] = proj(33, 0, 0);
    const tx = Math.round(tx0), ty = Math.round(ty0);
    if (glint > 0.45) {
      const r = glint > 0.78 ? 4 : 2;
      dot3(tx, ty, tz0 + 5, 6);
      for (let d = 1; d <= r; d++) {
        const sc = d === 1 ? 6 : 5;
        dot3(tx + d, ty, tz0 + 5, sc); dot3(tx - d, ty, tz0 + 5, sc);
        dot3(tx, ty + d, tz0 + 5, sc); dot3(tx, ty - d, tz0 + 5, sc);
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
return javelin_iso;
},
function(){
const handgrip_iso = (() => {
  // ハンドグリップ　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#121220", // 1 K outline
    "#222434", // 2 grip deep
    "#3a3e54", // 3 grip mid
    "#5e6682", // 4 grip hi
    "#929eba", // 5 grip ridge glint
    "#4c5672", // 6 coil silver deep
    "#8290ae", // 7 coil silver mid
    "#bccae4", // 8 coil silver light
    "#eaf2ff", // 9 coil silver bright
    "#ffffff"  // 10 pure white glint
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

    const u = t / N;
    let sq = 0;
    if (u < 0.35) sq = Math.pow(u / 0.35, 1.2);
    else if (u < 0.50) sq = 1.0;
    else sq = 1.0 - Math.sin(((u - 0.50) / 0.50) * Math.PI * 0.5);
    if (t === 0) sq = 0.2;

    const ox = 40, oy = 32;
    const spread = 0.39 - sq * 0.22;
    // Angled 3/4 iso plane so handles & torsion coil have lush 3D thickness!
    function proj(lx, ly, lz) {
      return [ox + lx * 0.94 + lz * 0.54, oy + ly * 0.88 + lz * 0.26, lz + lx * 0.14];
    }

    function drawLeg(side) {
      const a = side * spread;
      const sx = side * 6.8 * Math.cos(sq * 0.3);
      const sy = -7.0;
      const dx = Math.sin(a), dy = Math.cos(a);
      // Steel shaft (0..15)
      for (let d = 0; d <= 15; d += 0.45) {
        const px = sx + dx * d, py = sy + dy * d;
        for (let j = 0; j < 20; j++) {
          const ang = (j / 20) * Math.PI * 2;
          const [wx, wy, wz] = proj(px + Math.cos(ang) * 2.1, py, Math.sin(ang) * 2.1);
          dot3(wx, wy, wz, Math.cos(ang) < -0.3 ? 9 : Math.cos(ang) > 0.5 ? 6 : 8);
        }
      }
      // Sculpted black ergonomic grip handle (14..46) with wavy finger grooves!
      for (let d = 14; d <= 46; d += 0.42) {
        const k = (d - 14) / 32;
        const groove = Math.sin(k * Math.PI * 6) * 0.72;
        const r = d > 43 ? 3.8 : 4.8 + groove;
        const px = sx + dx * d, py = sy + dy * d;
        for (let j = 0; j < 32; j++) {
          const ang = (j / 32) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const [wx, wy, wz] = proj(px + ca * r, py, sa * r);
          let col = 3;
          if (d > 43) col = ca < 0 ? 4 : 2;
          else if (side < 0) col = ca < -0.45 ? 4 : ca > 0.55 ? 2 : (groove > 0.35 && ca < -0.1 ? 5 : 3);
          else col = ca > 0.45 ? 4 : ca < -0.55 ? 2 : (groove > 0.35 && ca > 0.1 ? 5 : 3);
          dot3(wx, wy, wz, col);
        }
      }
    }
    drawLeg(-1);
    drawLeg(1);

    // 3-turn shiny silver 3D torsion coil spring tightening as handles squeeze!
    const coilR = 9.0 - sq * 1.1;
    for (let ring = 0; ring < 3; ring++) {
      const zOff = (ring - 1) * 2.8;
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const cx = Math.cos(a) * (coilR - ring * 0.35);
        const cy = -10.0 + Math.sin(a) * (coilR - ring * 0.35);
        for (let dt = -1.6; dt <= 1.6; dt += 0.6) {
          const [wx, wy, wz] = proj(cx + dt * 0.4, cy + dt * 0.4, zOff + dt * 0.5);
          const col = Math.sin(a) < -0.3 ? 9 : Math.sin(a) > 0.45 ? 6 : Math.cos(a) < -0.5 ? 8 : 7;
          dot3(wx, wy, wz + 0.5, col);
        }
      }
    }
    const [gx, gy, gz] = proj(-5.5, -16.5, 3.2);
    dot3(gx, gy, gz + 2, 10); dot3(gx + 1, gy - 1, gz + 2, 10); dot3(gx - 1, gy + 1, gz + 2, 9);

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
return handgrip_iso;
},
function(){
const abroller_iso = (() => {
  // 腹筋ローラー　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#101222", // 1 K outline
    "#202230", // 2 tire black deep
    "#363a4e", // 3 tire black mid
    "#565e78", // 4 tire tread glint
    "#828eac", // 5 hub silver
    "#cedaf0", // 6 hub hi
    "#14428e", // 7 blue foam deep
    "#247cda", // 8 blue foam mid
    "#52b4fa", // 9 blue foam bright
    "#a4e0ff"  // 10 blue foam hi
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
    const rollShift = -Math.sin(phase) * 3.2;
    const spinAng = -Math.sin(phase) * Math.PI * 2;
    const shadShift = Math.sin(phase) * 0.35;
    const ox = 40, oy = 41;

    function proj(u, v, z) {
      // Axle runs along +v (back-left -> front-right), wheel rolls along u!
      const tu = u + rollShift;
      return [ox + (tu * 0.84 + v * 0.96), oy + (tu * -0.40 + v * 0.48 - z * 1.14), v + tu * 0.2 + z * 0.05];
    }

    // 1. Thick wide black rubber tire wheel (v: -5.2..5.2, R = 20.5)
    const R = 20.5;
    for (let v = -5.0; v <= 5.0; v += 0.48) {
      const segs = 128;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const cu = Math.cos(a) * R, cz = Math.sin(a) * R;
        const tread = Math.cos((a + spinAng) * 14) > 0.25;
        let col = tread ? 3 : 2;
        if (cz > 10) col = tread ? 4 : 3;
        const [sx, sy, sz] = proj(cu, v, cz);
        dot3(sx, sy, sz, col);
      }
    }
    // Front wheel rim face (v = +5.0) with blue accent ring & spinning silver 5-spoke hub!
    for (let du = -R; du <= R; du += 0.42) {
      for (let dz = -R; dz <= R; dz += 0.42) {
        const r = Math.hypot(du, dz);
        if (r > R) continue;
        const a = Math.atan2(dz, du) + spinAng;
        let col = 2;
        if (r > R - 4.0) {
          const tread = Math.cos(a * 14) > 0.3;
          col = dz > 6 ? (tread ? 4 : 3) : (tread ? 3 : 2);
        } else if (r > R - 6.8) {
          col = dz > 0 ? 9 : 7;
        } else if (r > 5.0) {
          col = Math.cos(a * 5.0) > 0.45 ? (dz > 0 ? 6 : 5) : 3;
        } else {
          col = dz > 0 ? 6 : 5;
        }
        const [sx, sy, sz] = proj(du, 5.1, dz);
        dot3(sx, sy, sz + 0.15, col);
      }
    }

    // 2. Symmetrical blue sponge grip handles along v (-25..-5 and +5..+25)
    for (const side of [-1, 1]) {
      const v0 = side < 0 ? -24 : 5.2;
      const v1 = side < 0 ? -5.0 : 24;
      for (let v = v0; v <= v1; v += 0.42) {
        const isCap = (side < 0 ? v < -21.8 : v > 21.8);
        const r = isCap ? 4.3 : 5.0;
        const ring = !isCap && Math.sin(v * 1.45) > 0.78;
        for (let j = 0; j < 40; j++) {
          const a = (j / 40) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let col;
          if (isCap) col = sa > 0 ? 4 : 2;
          else if (ring) col = sa > 0.1 ? 9 : 7;
          else if (sa > 0.56 - shadShift * 0.25) col = 10;
          else if (sa > 0.05 - shadShift * 0.2) col = 9;
          else if (sa < -0.5) col = 7;
          else col = 8;
          const [sx, sy, sz] = proj(ca * r, v, sa * r);
          dot3(sx, sy, sz + 0.5, col);
        }
      }
      // Solid end cap disc
      const endV = side < 0 ? -24.1 : 24.1;
      for (let du = -4.2; du <= 4.2; du += 0.5) {
        for (let dz = -4.2; dz <= 4.2; dz += 0.5) {
          if (Math.hypot(du, dz) <= 4.2) {
            const [sx, sy, sz] = proj(du, endV, dz);
            dot3(sx, sy, sz + 0.6, dz > 0.5 ? 4 : 2);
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
return abroller_iso;
},
function(){
const cleats_iso = (() => {
  // サッカースパイク　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161428", // 1 K outline
    "#8a98b8", // 2 white boot deep
    "#bac8e2", // 3 white boot shade
    "#e4ecf8", // 4 white boot main
    "#ffffff", // 5 pure white glint
    "#14449c", // 6 blue stream deep
    "#2a86e4", // 7 blue stream vivid
    "#76cafc", // 8 blue bright hi
    "#202234", // 9 black stud / sole deep
    "#424862", // 10 sole mid
    "#6c7692"  // 11 stud rim glint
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
    const liftAng = 0.14 * (0.5 + 0.5 * Math.cos(phase));
    const cosL = Math.cos(liftAng), sinL = Math.sin(liftAng);
    const shineU = -28 + ((t * 1.9) % 62);
    const ox = 40, oy = 46;

    // Pivot on toe nose (u = 22) so heel lifts gracefully up & down!
    function proj(u, v, z) {
      const du = u - 22;
      const tu = 22 + du * cosL + z * sinL;
      const tz = -du * sinL + z * cosL;
      return [ox + tu * 1.06 - v * 0.82, oy + tu * 0.36 + v * 0.50 - tz * 1.16, tu * 0.2 + v * 1.15 + tz * 0.05];
    }

    // 1. Conical black cleat studs underneath soleplate (two rows visible in iso!)
    const studPos = [
      [-18, -5.2], [-18, 5.2], [-11, -5.2], [-11, 5.2],
      [6, -5.5], [6, 5.5], [14, -4.8], [14, 4.8], [20, 0]
    ];
    for (const [su, sv] of studPos) {
      for (let z = -6.8; z <= -1.2; z += 0.55) {
        const tap = (z + 6.8) / 5.6;
        const r = 1.6 + tap * 0.8;
        for (let j = 0; j < 18; j++) {
          const a = (j / 18) * Math.PI * 2;
          const [sx, sy, sz] = proj(su + Math.cos(a) * r, sv + Math.sin(a) * r, z);
          dot3(sx, sy, sz, Math.cos(a) < -0.25 ? 11 : z < -4.8 ? 9 : 10);
        }
      }
    }

    // 2. Sleek right-facing 3D soccer cleat upper + dark soleplate + blue speed graphics
    for (let u = -25; u <= 25.5; u += 0.40) {
      let topZ, botZ = -1.6, hw = 7.6;
      if (u < -20) {
        const k = (-20 - u) / 5.0;
        topZ = 16.5 - k * 2.5;
        botZ = -1.4 + k * 0.8;
        hw = 7.4 * Math.sqrt(Math.max(0.2, 1 - k * k * 0.7));
      } else if (u < -12) {
        const k = (u + 20) / 8.0;
        topZ = 16.5 - Math.sin(k * Math.PI) * 5.2;
      } else if (u < -1) {
        const k = (u + 12) / 11.0;
        topZ = 16.0 + Math.sin(k * Math.PI * 0.85) * 4.2 - k * 5.0;
      } else if (u < 19) {
        const k = (u + 1) / 20.0;
        topZ = 13.5 - k * 8.2;
        hw = 7.6 - k * 0.5;
      } else {
        const k = (u - 19) / 6.5;
        topZ = 5.3 - k * k * 4.0;
        botZ = -1.6 + k * k * 1.4;
        hw = 7.1 * Math.sqrt(Math.max(0.15, 1 - k * k * 0.85));
      }
      for (let v = -hw; v <= hw; v += 0.42) {
        const nv = v / Math.max(1, hw);
        const domeTop = topZ - nv * nv * 1.8;
        // Top upper leather / ankle collar opening / laces
        if (u > -19 && u < -9 && Math.abs(nv) < 0.72) {
          const [tx, ty, tz] = proj(u, v, domeTop - 2.0);
          dot3(tx, ty, tz + 0.05, 6);
        } else {
          let tc = 5;
          if (u > 19 || nv > 0.65) tc = 3;
          else if (u < -2 && nv > 0.35) tc = 4;
          if (u >= -1 && u <= 11 && Math.abs(nv) < 0.52 && Math.round(u) % 3 === 0) tc = 2;
          const sd = u - shineU;
          if (sd > -1.8 && sd < 1.6 && tc === 4) tc = 5;
          const [tx, ty, tz] = proj(u, v, domeTop);
          dot3(tx, ty, tz + 0.12, tc);
        }
        // Visible near & rear vertical upper walls
        if (Math.abs(nv) > 0.80 || u < -23.5 || u > 24.0) {
          for (let z = botZ; z <= domeTop; z += 0.48) {
            let col = z < botZ + 2.5 ? ((u > -16 && u < 14 && z > botZ + 1.0) ? 10 : 9) : 4;
            if (col >= 4) {
              if (z < botZ + 4.8 || u < -21 || u > 20) col = 3;
              // Blue sweeping streamline graphics on side!
              if (v > 0 && u >= -22 && u <= 17) {
                const wave1 = 6.2 + Math.sin((u + 24) * 0.095) * 4.8 - (u + 8) * 0.12;
                const wave2 = 2.6 + Math.sin((u + 22) * 0.095) * 3.4 - (u + 8) * 0.08;
                if (Math.abs(z - wave1) < 2.1) col = z > wave1 + 0.6 ? 8 : z < wave1 - 1.0 ? 6 : 7;
                else if (Math.abs(z - wave2) < 1.2 && u < 11) col = 7;
              }
              if (u <= -17 && z > botZ + 2.5 && z < 11) col = u < -21 ? 6 : 7;
              const sd = (u + z * 0.35) - shineU;
              if (sd > -1.6 && sd < 1.4 && col === 4) col = 5;
              else if (sd > -1.2 && sd < 1.2 && col === 7) col = 8;
            }
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, col);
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
return cleats_iso;
},
function(){
const catcherhelmet_iso = (() => {
  // 野球ヘルメット　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#0e1022", // 1 K outline
    "#162656", // 2 navy deep
    "#264894", // 3 navy mid
    "#4472ce", // 4 navy bright
    "#7eaef0", // 5 glossy blue sheen
    "#d6ecff", // 6 pale gloss glint
    "#ffffff", // 7 pure white hi
    "#1c2034", // 8 interior dark pad
    "#424e6e"  // 9 pad rim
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

  // Precompute parametric hemisphere shell sample points once at init for blistering speed!
  const Ru = 21.5, Rv = 18.5, Rz = 21.5;
  const domePts = [];
  for (let lat = -0.58; lat <= Math.PI * 0.5; lat += 0.042) {
    const cl = Math.cos(lat), sl = Math.sin(lat);
    const nLon = Math.max(12, Math.round(cl * 140));
    for (let i = 0; i < nLon; i++) {
      const lon = (i / nLon) * Math.PI * 2;
      const u = Math.cos(lon) * cl * Ru;
      const v = Math.sin(lon) * cl * Rv;
      const z = sl * Rz;
      const isRear = u < -2.0 && z > -15;
      const isFlap = v > 10 && u > -14 && u < 8 && z > -19 && Math.hypot((u + 3) / 10.5, (z + 7) / 12.5) <= 1.0;
      if (u > 0 && z < -4.5 && !isFlap) continue;
      if (z < -9.5 && !isRear && !isFlap) continue;
      domePts.push([u, v, z, isFlap]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.065 * Math.cos(phase);
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const shineU = -6 + ((t * 1.9) % 66) - 20;
    const ox = 36, oy = 44;

    function proj(u, v, z) {
      const tu = u * cosT - z * sinT;
      const tz = u * sinT + z * cosT;
      return [ox + tu * 0.90 - v * 0.68, oy + tu * 0.28 + v * 0.36 - tz, tu * 0.25 + v * 1.15 + tz * 0.05];
    }

    // Dark inner padding visible inside lower front rim
    for (let u = -8; u <= 16; u += 0.9) {
      for (let v = -12; v <= 10; v += 0.9) {
        if (Math.hypot(u / 16, v / 12) <= 0.9) {
          const [sx, sy, sz] = proj(u, v, -5.0);
          dot3(sx, sy, sz - 2.0, 8);
        }
      }
    }

    // Glossy navy 3D batter's helmet dome shell (ultra-fast parametric!)
    for (let i = 0; i < domePts.length; i++) {
      const [u, v, z, isFlap] = domePts[i];
      let col = 3;
      const ld = Math.hypot((u + 7) / 18, (z - 11) / 16);
      if (ld < 0.45 && v > -4) col = 4;
      else if (u > 11 || z < -6 || v > 13) col = 2;
      if (isFlap) {
        const ed = Math.hypot(u + 3.0, z + 10.5);
        if (ed < 3.1) col = ed < 1.9 ? 8 : 9;
      }
      if (z > 14 && (Math.hypot(u + 1, v) < 1.6 || Math.hypot(u + 10, v) < 1.4)) col = 2;
      if (col !== 8 && col !== 9) {
        const sd = (u + (20 - z) * 0.45) - shineU;
        if (sd > -2.2 && sd < 1.8) col = 7;
        else if (sd >= 1.8 && sd < 4.4) col = 6;
        else if (sd >= -4.8 && sd <= -2.2) col = 5;
      }
      const [sx, sy, sz] = proj(u, v, z);
      dot3(sx, sy, sz, col);
    }

    // Stiff curved forward navy brim visor projecting right
    for (let u = 13.5; u <= 34.5; u += 0.52) {
      const k = (u - 13.5) / 21.0;
      const bw = 13.5 * Math.sqrt(Math.max(0.2, 1 - k * k * 0.65));
      const bz = -3.8 - k * 2.5;
      for (let v = -bw; v <= bw; v += 0.52) {
        const curveZ = bz - Math.pow(v / 14, 2) * 2.8;
        let col = 4;
        if (v > bw - 2.0 || u > 32.0) col = 2;
        else if (u > 27 && v < -2) col = 5;
        const sd = (u + (20 - curveZ) * 0.45) - shineU;
        if (sd > -2.2 && sd < 1.8) col = 7;
        else if (sd >= 1.8 && sd < 4.4) col = 6;
        else if (sd >= -4.8 && sd <= -2.2) col = 5;
        const [sx, sy, sz] = proj(u, v, curveZ);
        dot3(sx, sy, sz + 0.5, col);
        dot3(sx, sy + 1, sz + 0.4, 2);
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
return catcherhelmet_iso;
},
function(){
const cricketbat_iso = (() => {
  // クリケットバット　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c1412", // 1 K outline
    "#88562c", // 2 willow wood deep
    "#ba844a", // 3 wood shade
    "#e0ae6c", // 4 wood mid
    "#f4ce92", // 5 wood bright
    "#ffecc2", // 6 wood hi crest
    "#144498", // 7 blue grip deep
    "#2a84e0", // 8 blue grip mid
    "#72c8fc", // 9 blue grip hi
    "#d8eeff"  // 10 blue grip sheen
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

    const u = t / N;
    let swing = 0;
    if (u < 0.30) swing = -0.20 * Math.sin((u / 0.30) * Math.PI * 0.5);
    else if (u < 0.62) swing = -0.20 + 0.48 * Math.sin(((u - 0.30) / 0.32) * Math.PI * 0.5);
    else swing = 0.28 * (1 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5));
    if (t === 0) swing = 0.14;

    const pivX = 20, pivY = 19;
    const ang = 0.72 + swing;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    function proj(s, w, z) {
      const rx = s * cosA - w * sinA;
      const ry = s * sinA + w * cosA;
      return [pivX + rx + z * 0.46, pivY + ry + z * 0.28, z + w * 0.12];
    }

    // 1. Blue rubber wrapped grip handle (s: -2..20)
    for (let s = -2; s <= 20; s += 0.42) {
      const r = s < 0.6 ? 3.4 : 3.0;
      const band = Math.floor(s + 10) % 3 === 0;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const [sx, sy, sz] = proj(s, Math.cos(a) * r, Math.sin(a) * r);
        let col;
        if (s > 18.2) col = 2;
        else if (Math.cos(a) < -0.3) col = band ? 10 : 9;
        else if (Math.cos(a) > 0.45) col = 7;
        else col = band ? 7 : 8;
        dot3(sx, sy, sz, col);
      }
    }

    // 2. Tapered wooden splice shoulders joining handle to wide flat willow blade (s: 20..26)
    for (let s = 20; s <= 26; s += 0.42) {
      const k = (s - 20) / 6;
      const hw = 3.2 + k * 6.4;
      for (let w = -hw; w <= hw; w += 0.42) {
        for (let z = -2.2; z <= 2.2; z += 0.85) {
          let col = w < 0 ? 5 : w > hw - 1.8 ? 2 : 3;
          if (Math.abs(w) < (1 - k) * 3.2 + 0.7 && z > 0) col = 2;
          const [sx, sy, sz] = proj(s, w, z);
          dot3(sx, sy, sz, col);
        }
      }
    }

    // 3. Wide thick flat willow blade with raised back spine ridge & wood grain!
    for (let s = 26; s <= 59; s += 0.40) {
      const hw = s > 53 ? 9.6 * Math.sqrt(Math.max(0, 1 - Math.pow((s - 53) / 6.2, 2) * 0.82)) : 9.6;
      for (let w = -hw; w <= hw; w += 0.40) {
        const edge = Math.abs(w) > hw - 1.2 || s > 57.5;
        const ridge = (1 - Math.abs(w) / Math.max(1, hw)) * 2.4;
        if (edge) {
          for (let z = -3.8; z <= 1.2; z += 0.8) {
            const [sx, sy, sz] = proj(s, w, z);
            dot3(sx, sy, sz, (w > 0 || z < -2.0) ? 2 : 3);
          }
        }
        let col = 5;
        if (w > hw - 2.0 || s > 57.2) col = 2;
        else if (w < -hw + 1.8) col = 6;
        else if (Math.abs(w) < 1.35) col = 6;
        else if (w > 1.35) col = 3;
        const grain = Math.sin(w * 1.55 + Math.sin(s * 0.25) * 0.8);
        if (grain > 0.82 && Math.abs(w) < hw - 2.2) col = 4;
        const sd = (s - 26) - (swing * 35 + 16);
        if (Math.abs(sd) < 2.2 && w < hw - 2.4 && col >= 4) col = 6;
        const [sx, sy, sz] = proj(s, w, 1.2 + ridge);
        dot3(sx, sy, sz + 0.3, col);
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
return cricketbat_iso;
}
]);
