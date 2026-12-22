window.pixelBatch("3731-iso",[
function(){
const steelpan_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1a1424", // 1 outline
    "#4c5672", // 2 steel deep shadow
    "#808caa", // 3 steel mid shadow
    "#b6c4e0", // 4 steel bright
    "#e0ecfc", // 5 steel sheen
    "#ffffff", // 6 pure white glint
    "#202230", // 7 stand tripod black
    "#444a66", // 8 tripod hi
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 58;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, c1, c2) {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const px = x0 + (x1 - x0) * k;
      const py = y0 + (y1 - y0) * k;
      const pz = z0 + (z1 - z0) * k;
      for (let dx = -r; dx <= r; dx += 0.55) {
        for (let dy = -r; dy <= r; dy += 0.55) {
          pset(px + dx, py + dy, pz, dx + dy < 0 ? c2 : c1);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const rimAng = (t / N) * Math.PI * 2;
    const activePetal = Math.floor((t / N) * 8);

    // 3 chrome-and-black tripod legs supporting the steel pan
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.52;
      line3(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 22, Math.cos(a) * 18.0, Math.sin(a) * 18.0, 0, 0.9, 7, 8);
    }
    // Collar ring around tripod hub
    for (let s = 0; s < 48; s++) {
      const a = (s / 48) * Math.PI * 2;
      pset(Math.cos(a) * 12.8, Math.sin(a) * 12.8, 16.5, 8);
      pset(Math.cos(a) * 12.8, Math.sin(a) * 12.8, 15.6, 7);
    }

    // Shallow rounded silver outer skirt below pan rim (z=19..30)
    const R = 19.5;
    for (let z = 19; z <= 30; z += 0.36) {
      const k = (30 - z) / 11;
      const r = R * (1 - k * k * 0.14);
      for (let s = 0; s < 144; s++) {
        const a = (s / 144) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        if (dx < -r * 0.35 && dy < -r * 0.35) continue;
        let c = 3;
        if (dx > r * 0.45 || k > 0.72) c = 2;
        else if (dy > 0 && dx < r * 0.1) c = 4;
        pset(dx, dy, z, c);
      }
    }

    // Concave silver steelpan playing dish with 8 petal tone notes!
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dy = -R; dy <= R; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const rn = d / R;
        const dishZ = 30.0 - (1 - rn * rn) * 3.8;
        const a = Math.atan2(dy, dx);
        let c = 4;
        if (rn >= 0.87) {
          const diff = Math.abs(Math.atan2(Math.sin(a - rimAng), Math.cos(a - rimAng)));
          c = diff < 0.45 ? 6 : diff < 0.9 ? 5 : (dx > 5 || dy > 5 ? 2 : 3);
        } else if (rn < 0.22) {
          c = rn > 0.16 ? 2 : (t % 8 < 2 ? 6 : 4);
        } else {
          c = rn < 0.35 ? 3 : (dx < -3 && dy < 2 ? 5 : dx > 9 || dy > 8 ? 3 : 4);
          const secAng = ((a + Math.PI) / (Math.PI * 2)) * 8;
          const secIdx = Math.floor(secAng) % 8;
          const frac = secAng - Math.floor(secAng);
          if (rn > 0.30 && rn < 0.84) {
            const isEdge = frac < 0.08 || frac > 0.92 || Math.abs(rn - 0.32) < 0.05 || Math.abs(rn - 0.82) < 0.04;
            if (isEdge) c = 2;
            else if (secIdx === activePetal) c = rn > 0.44 && rn < 0.72 ? 6 : 5;
            else if (secIdx === (activePetal + 7) % 8) c = 5;
          }
        }
        pset(dx, dy, dishZ + (rn >= 0.87 ? 0.8 : 0), c);
      }
    }

    pset(-13, -6, 31.2, 6);

    flush();
    return canvas;
  };
})();
return steelpan_iso;
},
function(){
const symphonicgong_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#1c1e2c", // 2 stand iron deep
    "#363a52", // 3 stand iron mid
    "#5e6686", // 4 stand hi
    "#7a4a16", // 5 bronze deep
    "#b07622", // 6 bronze mid
    "#e2ae34", // 7 gold bright
    "#ffe26c", // 8 gold wave ring
    "#ffface", // 9 pale gold peak
    "#ffffff", // 10 white spark
    "#c23034", // 11 red hanging cords
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 60;

  function pset(x, y, z, c) {
    const k = 0.79;
    const sx = Math.round(cx + (x - y) * k);
    const sy = Math.round(cy + (x + y) * 0.5 * k - z * k);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) pset(x, y, z1, cTop);
      for (let z = z0; z <= z1; z += 0.45) pset(x, y1, z, cLeft);
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) pset(x1, y, z, cRight);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const swingY = Math.sin((t / N) * Math.PI * 4) * 1.9;
    const waveR = ((t % 16) / 16) * 17.5;

    // Sturdy black orchestral metal stand frame
    for (const lx of [-21, 18.0]) {
      box(lx - 0.5, lx + 3.5, -8.5, 8.5, 0, 3.5, 4, 3, 2);
      box(lx, lx + 3.0, -1.8, 1.8, 3.5, 50.5, 4, 3, 2);
    }
    box(-22.5, 22.5, -2.4, 2.4, 49.5, 53.5, 4, 3, 2);

    // Two red hanging cords suspending the brass gong
    for (const cordX of [-9.5, 9.5]) {
      for (let z = 39; z <= 49.5; z += 0.5) {
        const k = (49.5 - z) / 10.5;
        pset(cordX, swingY * k, z, 11);
        pset(cordX + 0.6, swingY * k, z, 11);
      }
    }

    // Huge hammered brass tam-tam gong disc facing front-left (+y)
    const R = 16.5;
    const gcz = 25.5;
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dz = -R; dz <= R; dz += 0.4) {
        const d = Math.hypot(dx, dz);
        if (d > R) continue;
        let c = 6;
        if (d >= 14.8) c = (dx < 3 && dz > -3) ? 7 : 5;
        else if (d >= 12.8) c = (dx < 0 && dz > 0) ? 8 : 5;
        else if (d <= 4.6) {
          c = d < 2.6 ? 5 : 6;
          if (dx < -1 && dz > 1 && d < 3.8) c = 8;
        } else {
          const ang = Math.atan2(dz, dx);
          const sheen = Math.cos(ang - 0.8);
          c = sheen > 0.35 ? 7 : sheen < -0.55 ? 5 : 6;
          if (Math.abs((d % 3.5) - 1.75) < 0.3 && c === 6) c = 5;
        }
        const distW = Math.abs(d - waveR);
        if (distW < 1.6 && waveR > 2.0 && waveR < 15.0) {
          c = waveR < 7 ? 10 : waveR < 11 ? 9 : 8;
        }
        const bossY = d <= 4.6 ? 1.0 : 0;
        pset(dx, swingY + 1.8 + bossY, gcz + dz, c);
        if (d >= 14.8) {
          for (let dy = -1.6; dy <= 1.8; dy += 0.6) pset(dx, swingY + dy, gcz + dz, 5);
        }
      }
    }
    pset(-10, swingY + 2.0, gcz + 9.5, 10);

    flush();
    return canvas;
  };
})();
return symphonicgong_iso;
},
function(){
const marchingbass_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#841622", // 2 red deep
    "#ce2834", // 3 red mid
    "#f44e4e", // 4 red bright
    "#ff948a", // 5 red specular
    "#f4f0ea", // 6 white hoop / drumhead
    "#ced2e0", // 7 white shade / ripple
    "#9aa0b8", // 8 dimple pressed
    "#1c1e2c", // 9 black harness deep
    "#3a405a", // 10 black harness mid
    "#cedaee", // 11 chrome lug
    "#ffffff", // 12 pure white hi
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 47;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const boomAge = t % 12;
    const bounce = boomAge < 2 ? -1.4 : boomAge === 2 ? -0.7 : 0;
    const ringR = boomAge * 1.6;

    // Black shoulder harness carrier rising above the drum
    for (const sx of [-4.5, 4.5]) {
      for (let z = 14.5; z <= 23.0; z += 0.5) {
        for (let dx = -1.4; dx <= 1.4; dx += 0.5) {
          for (let dy = -1.2; dy <= 1.2; dy += 0.5) pset(sx + dx, -3.0 + dy, z + bounce, dy > 0.5 ? 10 : 9);
        }
      }
    }
    // Horizontal yoke bar & twin arcing shoulder straps
    for (let x = -9.5; x <= 9.5; x += 0.5) {
      for (let z = 22.0; z <= 25.0; z += 0.5) {
        pset(x, -3.0, z + bounce, z > 24.0 ? 10 : 9);
        pset(x, -4.5, z + bounce, 9);
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 16; i++) {
        const p = i / 16;
        const hx = side * (6.5 + Math.sin(p * Math.PI) * 1.5);
        const hy = -3.5 - p * 9.0;
        const hz = 24.0 + Math.sin(p * Math.PI * 0.9) * 8.5 + bounce;
        for (let dx = -1.3; dx <= 1.3; dx += 0.6) {
          pset(hx + dx, hy, hz, 10);
          pset(hx + dx, hy, hz - 1.2, 9);
        }
      }
    }

    // Thick vivid red cylindrical bass drum shell oriented along y (front white head at +y=9.5, back at -y=-9.5)
    const R = 15.5;
    for (let y = -9.5; y <= 9.5; y += 0.35) {
      const isHoop = y > 7.2 || y < -7.2;
      for (let s = 0; s < 136; s++) {
        const a = (s / 136) * Math.PI * 2;
        const dx = Math.cos(a) * R;
        const dz = Math.sin(a) * R;
        let c = 3;
        if (isHoop) {
          c = dz > 4 ? 12 : dz < -5 || dx > 6 ? 7 : 6;
        } else {
          if (dz < -5 || dx > 7) c = 2;
          else if (dz > 5) c = 4;
          if (dz > 9 && y > -5 && y < 5) c = 5;
          if ((s % 16 === 0) && y > -6 && y < 6) c = 11;
        }
        pset(dx, y, dz + bounce, c);
      }
    }

    // Huge front white drumhead facing front-left (+y=9.5) with booming strike ripple!
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dz = -R; dz <= R; dz += 0.4) {
        const d = Math.hypot(dx, dz);
        if (d > R) continue;
        const rn = d / R;
        let c = 6;
        if (rn > 0.86) c = (dx < 0 && dz > 0) ? 12 : 7;
        else if (rn > 0.79) c = 11;
        else {
          if (boomAge <= 2 && d < 4.8) c = 8;
          else if (Math.abs(d - ringR) < 1.9 && ringR < 13.0) c = 8;
          else if (Math.abs(d - (ringR - 2.8)) < 1.4 && ringR < 13.5) c = 7;
          if (dx < -4 && dz > 4 && c === 6) c = 12;
        }
        pset(dx, 9.7, dz + bounce, c);
      }
    }

    flush();
    return canvas;
  };
})();
return marchingbass_iso;
},
function(){
const cowbell_iso = (() => {
  const S = 80;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#16121e", // 1 outline
    "#1a1c2a", // 2 dark iron deep
    "#30344a", // 3 dark iron mid
    "#525878", // 4 dark iron bright
    "#8892b2", // 5 brushed highlight
    "#12141e", // 6 hollow mouth shadow
    "#d6e0f0", // 7 silver clamp bolt
    "#ffffff", // 8 white glint spark
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 62;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) pset(x, y, z1, cTop);
      for (let z = z0; z <= z1; z += 0.45) pset(x, y1, z, cLeft);
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) pset(x1, y, z, cRight);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    let vibX = 0;
    if (t < 8) vibX = (t % 2 === 0 ? 1 : -1) * (t < 4 ? 1.8 : 0.9);
    else if (t >= 12 && t < 20) vibX = (t % 2 === 0 ? 1 : -1) * (t < 16 ? 1.8 : 0.9);
    const glint1 = t >= 1 && t <= 4;
    const glint2 = t >= 13 && t <= 16;

    // Top mounting clamp bracket + silver wing bolt
    box(vibX - 4.5, vibX + 4.5, -3.5, 3.5, 42.0, 48.0, 4, 3, 2);
    box(vibX - 1.2, vibX + 1.2, -1.2, 1.2, 48.0, 51.0, 7, 7, 5);
    box(vibX - 3.8, vibX + 3.8, -1.2, 1.2, 50.5, 52.5, 8, 7, 5);

    // Tapered flattened trapezoidal 3D iron cowbell body (z=5..42)
    for (let z = 5; z <= 42; z += 0.45) {
      const k = (42 - z) / 37; // 0 top -> 1 wide bottom opening
      const hx = 9.0 + k * 9.5;
      const hy = 5.5 + k * 4.5;
      const topCap = z > 40.5;
      for (let dx = -hx; dx <= hx; dx += 0.45) {
        if (topCap) {
          for (let dy = -hy; dy <= hy; dy += 0.45) pset(vibX + dx, dy, z, 4);
        }
        let cF = 3;
        if (z > 40 || dx < -hx + 3.2) cF = 4;
        else if (dx > hx - 2.6) cF = 2;
        else if (z < 8.5) cF = dx < 0 ? 5 : 4;
        if (Math.abs(dx + hx * 0.35) < 1.6 && z > 10 && z < 38) cF = 5;
        if (Math.abs(z - 39.5) < 0.8 && dx < hx * 0.4) cF = 5;
        pset(vibX + dx, hy, z, cF);
      }
      for (let dy = -hy; dy <= hy; dy += 0.45) {
        pset(vibX + hx, dy, z, z < 8 ? 3 : 2);
      }
      // Subtle lower lip rim & hollow cavity hint at very bottom
      if (z <= 5.8) {
        for (let dx = -hx + 1.4; dx <= hx - 1.4; dx += 0.5) {
          for (let dy = -hy + 1.4; dy <= hy - 1.4; dy += 0.5) {
            pset(vibX + dx, dy, 4.5, 6);
          }
        }
      }
    }

    // Two crisp sparkles flashing along the lower striking rim!
    if (glint1 || glint2) {
      const lx = glint1 ? vibX - 8 : vibX + 7;
      const sx = cx + (lx - 10);
      const sy = cy + (lx + 10) * 0.5 - 6.0;
      gset(sx, sy, 8);
      gset(sx - 1.5, sy, 8); gset(sx + 1.5, sy, 8);
      gset(sx, sy - 1.5, 8); gset(sx, sy + 1.5, 8);
      gset(sx - 3.5, sy, 5); gset(sx + 3.5, sy, 5);
      gset(sx, sy - 3.5, 5); gset(sx, sy + 3.5, 5);
    }

    flush();
    return canvas;
  };
})();
return cowbell_iso;
},
function(){
const vibraslap_iso = (() => {
  const S = 80;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c121e", // 1 outline
    "#1c1e2c", // 2 black L-wire deep
    "#404660", // 3 black L-wire hi
    "#5e3418", // 4 wood deep
    "#9a582a", // 5 wood mid
    "#d08644", // 6 wood bright
    "#f8ca80", // 7 wood hi
    "#8a96b2", // 8 metal teeth shade
    "#d6e0f2", // 9 metal teeth bright
    "#fffffc", // 10 pure white glint
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 54;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function wireSeg(x0, z0, x1, z1) {
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k;
      const wz = z0 + (z1 - z0) * k;
      for (let dx = -1.1; dx <= 1.1; dx += 0.55) {
        for (let dy = -1.1; dy <= 1.1; dy += 0.55) {
          for (let dz = -1.1; dz <= 1.1; dz += 0.55) {
            if (dx * dx + dy * dy + dz * dz <= 1.3) pset(wx + dx, dy, wz + dz, dz > 0.3 ? 3 : 2);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const ballTap = t < 4 ? -Math.sin((t / 4) * Math.PI) * 2.5 : 0;
    const buzzAmp = (t >= 2 && t < 24) ? Math.exp(-(t - 2) * 0.14) * 2.6 : 0;
    const buzzZ = Math.sin(t * 2.6) * buzzAmp;
    const rattle = Math.sin(t * 3.1) * buzzAmp * 0.7;

    // Thick black L-shaped spring steel wire connecting round ball (bottom-left) to triangle box (top-left)
    wireSeg(-13, 3, 18, 3);
    for (let a = 0; a <= 12; a++) {
      const ang = (a / 12) * Math.PI * 0.5;
      const wx = 18 + Math.sin(ang) * 6.5;
      const wz = 9.5 - Math.cos(ang) * 6.5;
      wireSeg(wx, wz, wx, wz);
    }
    wireSeg(24.5, 9.5, 24.5, 26.5 + buzzZ * 0.3);
    wireSeg(24.5, 26.5 + buzzZ * 0.3, 10, 32.0 + buzzZ * 0.8);

    // Round polished wooden slap ball mounted at bottom-left (-17, 0, 3+ballTap)
    const R = 7.6;
    for (let dx = -R; dx <= R; dx += 0.45) {
      for (let dy = -R; dy <= R; dy += 0.45) {
        for (let dz = -R; dz <= R; dz += 0.45) {
          const d = Math.hypot(dx, dy, dz);
          if (d > R || d < R - 1.2) continue;
          let c = 5;
          if (dx > 2.5 || dz < -3.0) c = 4;
          else if (dx < -1 && dz > 1) c = 6;
          if (dx < -2.5 && dz > 2.5 && dy > 0) c = 7;
          pset(-17 + dx, dy, 3.5 + ballTap + dz, c);
        }
      }
    }
    pset(-21, 3.5, 7.5 + ballTap, 10);

    // Iconic triangular hollow 3D wooden jawbone soundbox (hovering upper-left, x=-22..11)
    const boxZ = 33.0 + buzzZ;
    for (let x = -22; x <= 11; x += 0.45) {
      const k = (x + 22) / 33;
      const hZ = 10.5 * (1 - k * 0.68);
      for (let y = -5.5; y <= 5.5; y += 0.45) {
        // Top & bottom jaws
        pset(x, y, boxZ + hZ, y < -3.5 ? 7 : 6);
        pset(x, y, boxZ + hZ - 1.6, 5);
        pset(x, y, boxZ - hZ, 4);
        pset(x, y, boxZ - hZ + 1.6, 5);
        if (x >= 9.0) {
          for (let dz = -hZ; dz <= hZ; dz += 0.5) pset(x, y, boxZ + dz, 4);
        }
      }
      // Front-left bevel lip along top/bottom jaw edge
      for (let dz = hZ - 2.0; dz <= hZ; dz += 0.5) pset(x, 5.5, boxZ + dz, 6);
      for (let dz = -hZ; dz <= -hZ + 2.0; dz += 0.5) pset(x, 5.5, boxZ + dz, 4);
    }

    // Rattling metallic pins/teeth buzzing inside the open wooden jaw!
    for (let i = 0; i < 6; i++) {
      const tx = -18 + i * 4.2;
      const sh = rattle * ((i & 1) === 0 ? 1 : -1);
      const h = 4.5 - i * 0.4;
      for (let dz = -h; dz <= h; dz += 0.45) {
        const col = Math.abs(rattle) > 0.6 ? 10 : (dz > 0 ? 9 : 8);
        pset(tx, 1.5, boxZ + dz + sh, col);
        pset(tx + 0.8, 1.5, boxZ + dz + sh, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return vibraslap_iso;
},
function(){
const airfryer_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#181220", // 1 outline
    "#1c1e2e", // 2 black body deep
    "#32364e", // 3 black body mid
    "#545a7a", // 4 black body bright
    "#7e86a8", // 5 gloss edge hi
    "#7e8aa6", // 6 silver shade
    "#cedaf0", // 7 silver mid
    "#ffffff", // 8 pure specular
    "#1858b2", // 9 blue led dim
    "#44c2ff", // 10 blue led bright
    "#ccf6ff", // 11 blue led core
    "#282c3e", // 12 basket recess
    "#f4923e", // 13 amber indicator dot
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 59;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const pull = Math.max(0, Math.sin((t / N) * Math.PI * 2 - 0.5)) * 5.8;
    const ledGlow = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);

    // Rubber feet
    for (const [fx, fy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
      for (let z = 0; z <= 2.2; z += 0.5) {
        pset(fx, fy, z, 2); pset(fx + 1, fy, z, 2); pset(fx, fy + 1, z, 2);
      }
    }

    // Rounded glossy black vertical egg-like air fryer housing (z=2..44)
    for (let z = 2; z <= 44; z += 0.38) {
      const k = (z - 2) / 42;
      let r = 15.2;
      if (k > 0.78) r = 15.2 - Math.pow((k - 0.78) / 0.22, 1.8) * 3.8;
      else if (k < 0.14) r = 13.6 + Math.sin((k / 0.14) * Math.PI * 0.5) * 1.6;
      const inBasket = z >= 5 && z <= 22;
      for (let s = 0; s < 144; s++) {
        const a = (s / 144) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        if (dx < -r * 0.3 && dy < -r * 0.3) continue;
        // Cut recessed cavity when drawer slides forward (+y side)
        if (inBasket && pull > 0.5 && dy > 2.0) {
          pset(dx, 2.0, z, 12);
          continue;
        }
        let c = 3;
        if (dx > r * 0.42 || z < 5.0) c = 2;
        else if (dy > 0 && dx < r * 0.15) c = 4;
        if (dx < -r * 0.62 && z > 6 && z < 40) c = 5;
        if (z > 41 && dx < r * 0.2) c = 5;
        pset(dx, dy, z, c);
      }
    }
    // Rounded flat top cap + glowing blue LED digital ring panel
    const rTop = 11.4;
    for (let dx = -rTop; dx <= rTop; dx += 0.4) {
      for (let dy = -rTop; dy <= rTop; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > rTop) continue;
        let c = dy < -2 ? 5 : 4;
        if (d < 7.8) c = 12;
        const lc = ledGlow > 0.68 ? 11 : ledGlow > 0.32 ? 10 : 9;
        if (d < 4.0 && d > 1.8) c = lc;
        else if (d <= 1.8) c = 11;
        pset(dx, dy, 44.2, c);
      }
    }
    pset(-5.2, 2.0, 44.5, ledGlow > 0.4 ? 10 : 9);
    pset(5.2, 2.0, 44.5, ledGlow > 0.5 ? 13 : 2);
    pset(-6.5, -5.5, 44.5, 8);

    // Pull-out lower basket drawer sliding forward along +y!
    for (let z = 4.5; z <= 22.5; z += 0.38) {
      const k = (z - 4.5) / 18;
      const r = 15.2 - (k < 0.2 ? (0.2 - k) * 6 : 0);
      for (let s = 0; s < 96; s++) {
        const a = 0.06 + (s / 95) * (Math.PI - 0.12);
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r + pull;
        let c = 3;
        if (z > 21.5) c = 5;
        else if (z > 20.0) c = 7; // sleek chrome trim strip
        else if (dx > r * 0.45 || z < 6.5) c = 2;
        else if (dx < r * 0.05) c = 4;
        if (dx < -r * 0.62 && z > 8 && z < 19) c = 5;
        pset(dx, dy, z, c);
      }
      if (z > 21.8 && pull > 0.8) {
        for (let dx = -13; dx <= 13; dx += 0.5) {
          for (let y = 8; y <= 8 + pull; y += 0.5) pset(dx, y, z, 12);
        }
      }
    }

    // Prominent curved vertical silver grab handle centered on front-left (+y) basket face
    for (let z = 8.0; z <= 19.5; z += 0.38) {
      for (let dx = -2.6; dx <= 2.6; dx += 0.38) {
        for (let dy = 14.8; dy <= 18.6; dy += 0.4) {
          if (dx > -1.3 && dx < 1.3 && z > 15.5 && z < 17.8 && dy > 17.5) {
            pset(dx + 3.0, dy + pull, z, 2);
            continue;
          }
          pset(dx + 3.0, dy + pull, z, dx < -1.0 ? 8 : dx > 1.3 ? 6 : 7);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return airfryer_iso;
},
function(){
const breadmaker_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#201622", // 1 outline
    "#a4aec6", // 2 white deep shade
    "#d6deee", // 3 white mid
    "#f4f6fc", // 4 white bright
    "#ffffff", // 5 pure white / steam
    "#282c3e", // 6 lid glass rim dark
    "#62748e", // 7 glass tint sheen
    "#9a5622", // 8 bread crust deep
    "#ce8034", // 9 golden crust mid
    "#f4b256", // 10 loaf top bright
    "#ffde90", // 11 golden highlight
    "#44c2ff", // 12 panel blue dot
    "#ee5c5c", // 13 warm bake dot
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 58;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        if ((x <= x0 + 0.8 || x >= x1 - 0.8) && (y <= y0 + 0.8 || y >= y1 - 0.8)) continue;
        pset(x, y, z1, cEdge && (x <= x0 + 0.8 || y <= y0 + 0.8) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x, y1, z, z >= z1 - 0.8 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    const rise = Math.sin((t / N) * Math.PI * 2) * 1.4;

    // Rubber feet
    for (const [fx, fy] of [[-11, -10], [8, -10], [-11, 7], [8, 7]]) {
      box(fx, fx + 3.5, fy, fy + 3.5, 0, 2.2, 2, 2, 2);
    }

    // White rounded upright breadmaker housing (x=-14..14, y=-13..13, z=2..35)
    box(-14, 14, -13, 13, 2, 31, 4, 4, 2, 5);
    // Side vent louvers on right (+x=14) face
    for (let z = 10; z <= 22; z += 3.0) {
      for (let y = -7; y <= 7; y += 0.5) pset(14.1, y, z, 6);
    }
    // Lid seam collar line
    box(-14.2, 14.2, -13.2, 13.2, 29.8, 31.2, 2, 2, 2);

    // Slightly rounded upper lid dome (z=31..36.5)
    box(-13.8, 13.8, -12.8, 12.8, 31.2, 35.8, 5, 4, 3, 5);

    // Clear viewing pane on top lid showing rising golden bread loaf!
    for (let x = -9.5; x <= 9.5; x += 0.4) {
      for (let y = -8.0; y <= 8.0; y += 0.4) {
        const border = Math.abs(x) > 8.2 || Math.abs(y) > 6.7;
        if (border) {
          pset(x, y, 36.1, 6);
          continue;
        }
        // Plump golden-brown domed loaf crown inside pane
        const d = Math.hypot(x / 7.5, y / 5.5);
        const swell = Math.max(0, 1 - d * d) * (2.6 + rise * 0.9);
        let c = 6;
        if (d < 0.88) {
          c = swell > 2.2 ? 11 : swell > 1.3 ? 10 : d > 0.72 ? 8 : 9;
        }
        if (Math.abs((x + y) - (-2.5)) < 0.9) c = 7;
        if (x < -7.0 && y < -5.2) c = 5;
        pset(x, y, 35.9 + swell * 0.55, c);
      }
    }

    // Front clean control panel bezel on front-left (+y=13) face
    box(-9.0, 9.0, 12.8, 13.6, 17.5, 27.0, 2, 6, 6);
    box(-7.5, 1.0, 13.5, 13.9, 21.5, 25.0, 7, 7, 7);
    pset(4.0, 13.9, 23.2, (t % 18) < 9 ? 13 : 8);
    pset(6.8, 13.9, 23.2, 12);
    for (const bx of [-6.5, -1.5, 3.5]) {
      box(bx, bx + 2.8, 13.5, 13.9, 18.8, 20.0, 3, 3, 3);
    }

    // Gentle wisps of white baking steam rising subtly from top lid seam
    for (let w = 0; w < 2; w++) {
      const p = ((t / N) + w * 0.5) % 1;
      const sx = cx + (w === 0 ? -8 : 6) + Math.sin(p * Math.PI * 2 + w) * 3.0;
      const sy = cy - 41 - p * 10.0;
      gset(sx, sy, 5);
      if (p < 0.7) gset(sx + 1, sy, 4);
      if (p < 0.5) gset(sx, sy - 1, 5);
    }

    pset(-12, -11, 36.2, 5);

    flush();
    return canvas;
  };
})();
return breadmaker_iso;
},
function(){
const inductionhob_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#16121e", // 1 outline
    "#181a28", // 2 glass top deep
    "#282c40", // 3 glass top mid
    "#444c6c", // 4 glass sheen band
    "#7680a6", // 5 bevel silver edge
    "#861822", // 6 red ring deep
    "#d6302e", // 7 red ring vivid
    "#ff7630", // 8 orange hot glow
    "#ffce5c", // 9 bright amber peak
    "#fff8c6", // 10 hot white-gold center
    "#ffffff", // 11 pure white glint
    "#a4aec6", // 12 button mark
    "#4cc4ff", // 13 cool blue dot
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 44;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const heat = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);

    // Sleek low-profile 2:1 isometric induction hob body (x=-19..19, y=-14..14, z=0..5.5)
    for (let x = -19; x <= 19; x += 0.45) {
      for (let y = -14; y <= 14; y += 0.45) {
        if ((x < -18 || x > 18) && (y < -13 || y > 13)) continue;
        let c = 2;
        if (x < -18.2 || y < -13.2 || x > 18.2 || y > 13.2) c = 5;
        else if (Math.abs((x - y * 0.9) - 2) < 3.4) c = 3;
        if (Math.abs((x - y * 0.9) - 2) < 1.1 && x > -18 && y > -13) c = 4;
        pset(x, y, 5.5, c);
      }
      // Front-left bevel lip (y=14)
      for (let z = 0; z <= 5.5; z += 0.45) {
        pset(x, 14, z, z > 4.6 ? 5 : z < 1.5 ? 2 : 3);
      }
    }
    // Right dark bevel side (x=19)
    for (let y = -14; y <= 14; y += 0.45) {
      for (let z = 0; z <= 5.5; z += 0.45) pset(19, y, z, z > 4.6 ? 5 : 2);
    }

    // Glowing circular red -> orange -> bright amber heating guide rings on top glass!
    const R = 9.8;
    for (let dx = -R - 1; dx <= R + 1; dx += 0.4) {
      for (let dy = -R - 1; dy <= R + 1; dy += 0.4) {
        const d = Math.hypot(dx, dy) / R;
        const outer = d >= 0.86 && d <= 1.03;
        const inner = d >= 0.46 && d <= 0.63;
        if (outer || inner) {
          let c = 6;
          if (heat > 0.78) c = inner ? 10 : 9;
          else if (heat > 0.48) c = inner ? 9 : 8;
          else if (heat > 0.22) c = inner ? 8 : 7;
          else c = inner ? 7 : 6;
          if (outer && heat < 0.2 && ((Math.round(Math.atan2(dy, dx) * 6) & 1) === 0)) continue;
          pset(dx, dy - 1.5, 5.8, c);
        } else if (d < 0.46 && heat > 0.35 && ((Math.round(dx * 2 + dy * 2)) & 1) === 0) {
          pset(dx, dy - 1.5, 5.8, heat > 0.72 ? 8 : 6);
        }
      }
    }
    pset(0, -1.5, 5.9, heat > 0.6 ? 10 : 7);

    // Front touch button strip along y=10.5..12.5
    for (const bx of [-12, -7, 7, 12]) {
      for (let x = bx - 1.6; x <= bx + 1.6; x += 0.45) {
        for (let y = 10.0; y <= 12.2; y += 0.45) pset(x, y, 5.8, 3);
      }
      pset(bx, 11.1, 6.0, 12);
    }
    for (let x = -1.6; x <= 1.6; x += 0.45) {
      for (let y = 10.0; y <= 12.2; y += 0.45) pset(x, y, 5.8, heat > 0.4 ? 8 : 7);
    }
    pset(0, 11.1, 6.0, heat > 0.6 ? 10 : 11);
    pset(-3.8, 11.1, 6.0, 13);

    pset(-17.5, -12.5, 5.9, 11);
    pset(17.5, -12.5, 5.9, 11);

    flush();
    return canvas;
  };
})();
return inductionhob_iso;
},
function(){
const standmixer_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#881420", // 2 red deep
    "#ce2634", // 3 red mid
    "#f44c4e", // 4 red bright
    "#ff9892", // 5 red specular
    "#76829e", // 6 silver bowl deep
    "#bac6e0", // 7 silver bowl mid
    "#e8f0fc", // 8 silver bright
    "#ffffff", // 9 pure white hi
    "#282a3a", // 10 dark inner bowl
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 59;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const spinAng = (t / N) * Math.PI * 2;

    // Glossy red stand mixer solid base platform (x=-16..18, y=-10..10, z=0..6)
    for (let x = -16; x <= 18; x += 0.45) {
      for (let y = -10; y <= 10; y += 0.45) {
        const c1 = (x < -13 && Math.abs(y) > 7);
        const c2 = (x > 15 && Math.abs(y) > 7);
        if (c1 || c2) continue;
        pset(x, y, 6.0, x < -12 || y < -8 ? 5 : 4);
        if (y >= 9.4 || c1 || c2) {
          for (let z = 0; z <= 6.0; z += 0.5) pset(x, y, z, z > 4.5 ? 4 : z < 1.8 ? 2 : 3);
        }
        if (x >= 17.3) {
          for (let z = 0; z <= 6.0; z += 0.5) pset(x, y, z, 2);
        }
      }
    }

    // Thick rear vertical curved red column rising on right side (x=6..17)
    for (let z = 5.5; z <= 35; z += 0.45) {
      const bulge = Math.sin(((z - 5.5) / 29.5) * Math.PI) * 2.0;
      const xL = 7.5 - bulge * 0.3, xR = 16.5 + bulge * 0.8;
      for (let x = xL; x <= xR; x += 0.45) {
        for (let y = -7.0; y <= 7.0; y += 0.45) {
          if (Math.hypot((x - (xL + xR) * 0.5) / ((xR - xL) * 0.5), y / 7.0) > 1.0) continue;
          const isSide = x > xR - 1.2 || y > 5.8 || x < xL + 1.2;
          if (!isSide && z < 34) continue;
          pset(x, y, z, x > xR - 2.6 ? 2 : x < xL + 2.5 ? 4 : 3);
        }
      }
    }

    // Sleek streamlined rounded red mixer head extending left over the bowl (x=-15..18, z=31..44)
    for (let x = -15; x <= 18; x += 0.32) {
      const dx = x < -6 ? (x + 6) / 9 : x > 9 ? (x - 9) / 9 : 0;
      const rScale = Math.sqrt(Math.max(0.05, 1 - dx * dx));
      const ry = 7.5 * rScale, rz = 6.8 * rScale;
      for (let s = 0; s < 68; s++) {
        const a = (s / 68) * Math.PI * 2;
        const y = Math.cos(a) * ry;
        const z = 37.5 + Math.sin(a) * rz;
        let c = 3;
        if (Math.sin(a) < -0.35 || x > 13) c = 2;
        else if (Math.sin(a) > 0.35) c = 4;
        if (Math.sin(a) > 0.72 && x > -9 && x < 10) c = 5;
        if (Math.abs(z - 36.2) < 0.9) c = x > 10 ? 6 : x < -5 ? 9 : 8;
        pset(x, y, z, c);
      }
    }
    // Silver attachment nose cap on left front + side speed knob
    for (let y = -2.8; y <= 2.8; y += 0.5) {
      for (let z = 34.5; z <= 39.5; z += 0.5) {
        if (y * y + (z - 37) ** 2 <= 8) pset(-15.5, y, z, z > 37 ? 9 : 7);
      }
    }
    for (let z = 33; z <= 35.5; z += 0.5) pset(10.5, 7.6, z, 6);
    pset(10.5, 7.8, 35.0, 9);

    // Chrome vertical drop shaft under head
    for (let z = 23; z <= 32; z += 0.5) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        pset(-5.5 + Math.cos(ang) * 1.6, Math.sin(ang) * 1.6, z, Math.cos(ang) < 0 ? 8 : 6);
      }
    }

    // Stainless steel mixing bowl (x=-5.5, y=0, z=6..23)
    const bx = -5.5, by = 0;
    for (let z = 6.0; z <= 23.0; z += 0.35) {
      const k = (z - 6.0) / 17.0;
      const r = 10.6 * Math.sqrt(Math.max(0.32, 1 - (1 - k) * (1 - k) * 0.55));
      for (let s = 0; s < 120; s++) {
        const a = (s / 120) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        const isFront = dx + dy > -1.0;
        if (!isFront && z < 21.5) continue;
        let c = isFront ? 7 : 10;
        if (z > 21.8) c = dx < 2 ? 9 : 8;
        else if (isFront) {
          if (dx > r * 0.42 || z < 8.5) c = 6;
          else if (dx < -r * 0.28 && dx > -r * 0.65) c = 8;
          if (dx < -r * 0.35 && dx > -r * 0.58 && z > 10 && z < 20) c = 9;
        }
        pset(bx + dx, by + dy, z, c);
      }
    }
    // Bowl side handle
    for (let z = 11; z <= 20; z += 0.5) {
      pset(bx - 12.2, 0, z, 8);
      pset(bx - 12.2, 0.8, z, 6);
    }
    pset(bx - 11.2, 0, 19.8, 8);
    pset(bx - 11.2, 0, 11.2, 6);

    // Spinning silver balloon whisk rotating briskly inside the bowl!
    for (let w = 0; w < 3; w++) {
      const a = spinAng + (w * Math.PI * 2) / 3;
      for (let s = 0; s <= 16; s++) {
        const k = s / 16;
        const rad = Math.sin(k * Math.PI) * 5.4;
        const wx = bx + Math.cos(a) * rad;
        const wy = by + Math.sin(a) * rad;
        const wz = 28.0 - k * 10.5;
        pset(wx, wy, wz, Math.sin(a) > 0 ? 9 : 7);
      }
    }
    for (let z = 18; z <= 28; z += 0.5) pset(bx, by, z, 8);

    pset(-9, -2, 43.8, 9);

    flush();
    return canvas;
  };
})();
return standmixer_iso;
},
function(){
const foodprocessor_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1422", // 1 outline
    "#a4aec6", // 2 white deep
    "#d6deee", // 3 white mid
    "#f4f6fc", // 4 white bright
    "#ffffff", // 5 pure white spin blur / glint
    "#7ab8e0", // 6 clear glass shade
    "#aedef8", // 7 clear glass tint
    "#def6ff", // 8 clear glass shine
    "#76829e", // 9 steel blade shade
    "#bccae4", // 10 steel blade bright
    "#282c3e", // 11 dark button trim
    "#44c2ff", // 12 blue power lamp
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 62;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const vibX = (t % 2 === 0 ? 0.7 : -0.7) * (t % 4 < 2 ? 1 : 0);
    const spin = (t / N) * Math.PI * 8;

    // Sturdy wide white tapered motor base (z=0..18)
    for (let z = 0; z <= 18; z += 0.38) {
      const k = z / 18;
      const r = 16.0 - k * 3.0;
      for (let s = 0; s < 132; s++) {
        const a = (s / 132) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        if (dx < -r * 0.35 && dy < -r * 0.35) continue;
        let c = 4;
        if (z < 2.2) c = 11;
        else if (dx > r * 0.42 || z < 4.5) c = 2;
        else if (dx > r * 0.1 || z < 7.5) c = 3;
        if (dx < -r * 0.65 && z > 3) c = 5;
        pset(vibX + dx, dy, z, c);
      }
    }
    for (let dx = -13; dx <= 13; dx += 0.45) {
      for (let dy = -13; dy <= 13; dy += 0.45) {
        if (dx * dx + dy * dy <= 169) pset(vibX + dx, dy, 18.2, 5);
      }
    }
    // Front dark button strip & blue power LED (+y front-left)
    for (let x = -7.5; x <= 7.5; x += 0.45) {
      for (let z = 6.5; z <= 12.0; z += 0.45) pset(vibX + x, 14.5, z, 11);
    }
    for (const [bx, bc] of [[-5.0, 12], [0, 4], [5.0, 3]]) {
      for (let dx = -1.4; dx <= 1.4; dx += 0.45) {
        for (let dz = -1.0; dz <= 1.0; dz += 0.45) pset(vibX + bx + dx, 14.9, 9.2 + dz, bc);
      }
    }

    // Transparent rounded work bowl + inner white spindle + spinning S-blade! (z=18..38)
    for (let z = 18.5; z <= 37.5; z += 0.4) {
      const r = 13.0 + ((z - 18.5) / 19) * 1.0;
      for (let s = 0; s < 112; s++) {
        const a = (s / 112) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        const isFront = dx + dy > -1.0;
        if (isFront) {
          // Sparse crystal glass shell showing spinning S-blade inside!
          const shine = dx < -r * 0.45 && dx > -r * 0.72;
          const rim = z > 36.2 || z < 19.6;
          if (!shine && !rim && (s & 1) === 1 && Math.round(z) % 2 === 1) continue;
          pset(vibX + dx, dy, z, shine ? 5 : rim ? 8 : dx > r * 0.55 ? 6 : 7);
        } else {
          pset(vibX + dx, dy, z, 6);
        }
      }
    }
    // Central drive shaft
    for (let z = 18.5; z <= 36.5; z += 0.5) {
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        pset(vibX + Math.cos(ang) * 1.5, Math.sin(ang) * 1.5, z, Math.cos(ang) < 0 ? 4 : 2);
      }
    }
    // High-speed spinning silver S-blade & white blur ring!
    for (let s = 0; s < 40; s++) {
      const a = (s / 40) * Math.PI * 2;
      if (((s + t) & 1) === 0) {
        pset(vibX + Math.cos(a) * 10.2, Math.sin(a) * 10.2, 24.5, 5);
        pset(vibX + Math.cos(a) * 8.5, Math.sin(a) * 8.5, 24.8, 8);
      }
    }
    for (let k = -1; k <= 1; k += 2) {
      for (let d = 1.5; d <= 10.5; d += 0.45) {
        const a = spin + (k === 1 ? 0 : Math.PI) + (d / 10.5) * 0.35;
        pset(vibX + Math.cos(a) * d, Math.sin(a) * d, 24.2, d > 6.5 ? 5 : 10);
        pset(vibX + Math.cos(a) * d, Math.sin(a) * d, 23.4, 9);
      }
    }

    // Thick clear container handle protruding rightward (+x)
    for (let z = 22; z <= 35; z += 0.45) {
      if (z === 22 || z >= 33.5 || z < 23.5) {
        for (let x = 13.5; x <= 19.2; x += 0.45) pset(vibX + x, 0, z, z > 32 ? 8 : 6);
      }
      pset(vibX + 19.2, 0, z, 7);
      pset(vibX + 18.6, 0, z, 6);
    }

    // Clear lid rim cap + tall feed chute on upper left
    for (let dx = -14.2; dx <= 14.2; dx += 0.45) {
      for (let dy = -14.2; dy <= 14.2; dy += 0.45) {
        const d = Math.hypot(dx, dy);
        if (d > 14.2) continue;
        pset(vibX + dx, dy, 38.2, d > 12.2 ? 8 : dx < -4 ? 8 : 7);
      }
    }
    for (let z = 38; z <= 51; z += 0.38) {
      for (let s = 0; s < 64; s++) {
        const a = (s / 64) * Math.PI * 2;
        const dx = -4.2 + Math.cos(a) * 4.4, dy = -2.0 + Math.sin(a) * 4.4;
        pset(vibX + dx, dy, z, z > 50 ? 5 : Math.cos(a) < -0.3 ? 8 : Math.cos(a) > 0.4 ? 6 : 7);
      }
    }
    pset(vibX - 5.5, -2.5, 51.4, 5);

    flush();
    return canvas;
  };
})();
return foodprocessor_iso;
}
]);
