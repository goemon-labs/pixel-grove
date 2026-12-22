window.pixelBatch("3641-iso",[
function(){
const drinkingbird_iso = (() => {
  // 水飲み鳥のおもちゃ（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,36],
    [136,22,40],[224,46,60],[255,112,110],[255,196,192],
    [138,186,214],[202,236,252],[242,252,255],[255,255,255],
    [18,58,148],[42,126,232],[122,202,255],
    [164,120,24],[244,196,48],[255,244,158],
    [40,42,60]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 38, oy = 62, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const line3 = (x0, y0, z0, x1, y1, z1, c) => {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, c);
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + 0.7, z0 + (z1 - z0) * f, 13);
    }
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.6)
      for (let y = y0; y <= y1; y += 0.6) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let bow = 0, liq = 0.25;
    if (u < 0.55) {
      const k = u / 0.55;
      bow = Math.pow(k, 1.35);
      liq = 0.22 + k * 0.72;
    } else if (u < 0.68) {
      bow = 1.0; liq = 0.94;
    } else {
      const k = (u - 0.68) / 0.32;
      bow = Math.max(0, 1 - Math.sin(k * Math.PI * 0.5) * 1.05);
      if (u > 0.90) bow = Math.sin(((u - 0.90) / 0.10) * Math.PI) * -0.08;
      liq = 0.94 - k * 0.72;
    }
    const ang = bow * 1.05;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivZ = 22;
    // Bow forward toward +X (down-right)
    const bput = (lx, ly, lz, c) => put3(lx * ca + lz * sa, ly, pivZ - lx * sa + lz * ca, c);

    grid.fill(0);
    zbuf.fill(-9999);

    // Blue sturdy base platform + gold metal wire legs
    box(-11, 11, -8, 8, 0, 3.2, 12, 11, 10);
    for (const sy of [-6.5, 6.5]) {
      line3(-7, sy, 3.2, 0, sy, pivZ, 14);
      line3(7, sy, 3.2, 0, sy, pivZ, 14);
    }

    // Classic red tail feather fan attached behind lower bulb
    for (let i = 0; i <= 10; i += 0.6) {
      for (let w = -2.2; w <= 2.2; w += 0.7) {
        bput(-6 - i * 0.85, w * 0.5, -6 + i * 0.65, w < -0.5 ? 4 : w > 0.8 ? 2 : 3);
      }
    }

    // Lower round glass bulb (local center 0, 0, -9.5) with horizontal red liquid!
    const bulbFill = 1.0 - Math.max(0, liq - 0.15) * 0.82;
    for (let dz = -7.2; dz <= 7.2; dz += 0.65)
      for (let dy = -7.2; dy <= 7.2; dy += 0.65)
        for (let dx = -7.2; dx <= 7.2; dx += 0.65) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 7.2 || d < 5.6) continue;
          const lz = -9.5 + dz;
          const worldZ = (-dx * sa + dz * ca);
          let c;
          if (worldZ < -6.5 + bulbFill * 12.5) {
            c = dx < -1.5 && dz > 0 ? 4 : dx > 3 ? 2 : 3;
          } else {
            c = dz > 3 && dx < -1 ? 9 : dx > 3 ? 6 : 8;
          }
          if (dx < -3 && dy > 2 && dz > -2 && dz < 3) c = 9;
          bput(dx, dy, lz, c);
        }

    // Slender glass neck tube connecting lower bulb to head bulb
    for (let lz = -3.5; lz <= 16.5; lz += 0.6) {
      const tubeFill = liq > 0.25 && ((lz + 3.5) / 20) <= (liq - 0.15) / 0.80;
      for (let a = 0; a < Math.PI * 2; a += 0.45) {
        const lx = Math.cos(a) * 2.0, ly = Math.sin(a) * 2.0;
        bput(lx, ly, lz, tubeFill ? (lx < -0.5 ? 4 : lx > 0.8 ? 2 : 3) : (lx < -0.5 ? 9 : lx > 0.8 ? 6 : 8));
      }
    }

    // Round glass head bulb (local center 0, 0, 20.5)
    for (let dz = -6.2; dz <= 6.2; dz += 0.65)
      for (let dy = -6.2; dy <= 6.2; dy += 0.65)
        for (let dx = -6.2; dx <= 6.2; dx += 0.65) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 6.2 || d < 4.7) continue;
          const headFull = liq > 0.72 && (dz < -5 + (liq - 0.72) * 32);
          let c = headFull ? (dx < -1.5 ? 4 : dx > 3 ? 2 : 3) : (dz > 2.5 && dx < -1 ? 9 : dx > 3 ? 6 : 8);
          bput(dx, dy, 20.5 + dz, c);
        }

    // Red fuzzy beak pointing forward (+X) & cute round bead eyes
    for (let lx = 5; lx <= 12.5; lx += 0.6) {
      const r = 2.6 * (1 - (lx - 5) / 8.5);
      for (let a = 0; a < Math.PI * 2; a += 0.5)
        bput(lx, Math.cos(a) * r, 20.5 + Math.sin(a) * r, Math.sin(a) > 0.2 ? 4 : Math.sin(a) < -0.3 ? 2 : 3);
    }
    bput(3.2, 5.2, 22.0, 1); bput(3.2, -5.2, 22.0, 1);

    // Jaunty tiny red top hat perched atop head!
    for (let y = -6.5; y <= 6.5; y += 0.7)
      for (let x = -6.5; x <= 6.5; x += 0.7)
        if (x * x + y * y <= 42) bput(x, y, 26.2, x < 0 ? 4 : 2);
    for (let lz = 26.8; lz <= 33.5; lz += 0.65)
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const lx = Math.cos(a) * 3.8, ly = Math.sin(a) * 3.8;
        bput(lx, ly, lz, lz < 28.4 ? 16 : lx < -1 ? 4 : lx > 1.5 ? 2 : 3);
      }

    // Gold metal collar clamp & pivot pin at center
    for (let a = 0; a < Math.PI * 2; a += 0.3) {
      put3(Math.cos(a) * 2.5, Math.sin(a) * 2.5, pivZ, 14);
      put3(Math.cos(a) * 2.5, Math.sin(a) * 2.5, pivZ + 1.0, 15);
    }
    put3(0, 6.8, pivZ, 15); put3(0, -6.8, pivZ, 14);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drinkingbird_iso;
},
function(){
const sandcastlekit_iso = (() => {
  // 砂場バケツセット（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,18,36],
    [138,24,42],[222,46,60],[255,112,110],[255,196,192],
    [172,118,16],[250,204,42],[255,240,126],[255,255,255],
    [28,112,174],[70,178,240],[154,228,255],
    [22,116,66],[52,198,98],[146,246,162]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 57, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const starTest = (dx, dy, rO, rI) => {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const rLimit = rI + (rO - rI) * (Math.abs(sect - Math.PI / 5) / (Math.PI / 5));
    return Math.hypot(dx, dy) <= rLimit;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const handleSway = Math.sin(u * Math.PI * 2) * 0.24;
    const shovelTilt = Math.sin(u * Math.PI * 2) * 0.10 - 0.30;
    const sheenPos = Math.sin(u * Math.PI * 2) * 10;

    grid.fill(0);
    zbuf.fill(-9999);

    // Sky-blue plastic toy rake sticking up from back-right of red bucket!
    for (let i = 0; i <= 28; i += 0.7) {
      const rx = 5 + i * 0.25, ry = -4 - i * 0.10, rz = 16 + i * 0.92;
      for (let d = -1.1; d <= 1.1; d += 0.7)
        put3(rx + d, ry, rz, d < 0 ? 12 : d > 0.5 ? 10 : 11);
    }
    // Rake head & 4 rounded prongs
    const rcx = 12, rcy = -6.8, rcz = 42;
    for (let dx = -5.5; dx <= 5.5; dx += 0.65) {
      put3(rcx + dx, rcy, rcz, 11); put3(rcx + dx, rcy, rcz - 1.0, 10);
      if (Math.abs(Math.abs(dx) - 5) < 0.7 || Math.abs(Math.abs(dx) - 1.6) < 0.7) {
        for (let dz = 0.5; dz <= 4.5; dz += 0.65) put3(rcx + dx, rcy + 0.8, rcz + dz, dz > 3.5 ? 12 : 11);
      }
    }

    // Yellow mini beach shovel sticking up at left (tilting & gleaming!)
    const cs = Math.cos(shovelTilt), ss = Math.sin(shovelTilt);
    const sput = (lx, ly, lz, c) => put3(-6 + lx * cs + lz * ss, -2 + ly, 24 - lx * ss + lz * cs, c);
    for (let lz = 2; lz <= 15; lz += 0.6) {
      const hw = lz > 10 ? 5.2 * Math.sqrt(Math.max(0.05, 1 - Math.pow((lz - 10) / 5.5, 2))) : 5.0;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        let c = lx < -1.5 ? 8 : lx > 2.5 ? 6 : 7;
        if (Math.abs((lz - 8) - sheenPos * 0.35) < 1.6) c = 9;
        sput(lx, 0, lz, c);
        sput(lx, 0.7, lz, c);
      }
    }
    for (let lz = -10; lz <= 3; lz += 0.65)
      for (let lx = -1.6; lx <= 1.6; lx += 0.65) sput(lx, 0, lz, lx < 0 ? 8 : lx > 1 ? 6 : 7);

    // Tapered red plastic beach bucket body + ribbed upper collar!
    for (let z = 0; z <= 25; z += 0.55) {
      const f = z / 25;
      const r = 11.8 + f * 3.8;
      const segs = Math.round(r * 7.2);
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
        let c = 3;
        if (z >= 22.8) c = wx < -4 ? 5 : wx > 6 ? 2 : 4;
        else if (Math.abs(z - 22.0) < 0.6 || z < 1.8) c = 2;
        else if (wx < -r * 0.45 && wy < r * 0.3) c = 4;
        else if (wx > -r * 0.35 && wx < -r * 0.15 && wy > 0 && z > 5 && z < 20) c = 5;
        else if (wx > r * 0.45) c = 2;
        put3(-1 + wx, -1 + wy, z, c);
      }
    }
    // Dark red bucket interior shadow
    for (let y = -13; y <= 13; y += 0.7)
      for (let x = -13; x <= 13; x += 0.7)
        if (x * x + y * y <= 165) put3(-1 + x, -1 + y, 22.5, 2);

    // White swing carry handle draped across front (+Y) swaying gently!
    const ch = Math.cos(handleSway), sh = Math.sin(handleSway);
    for (let i = 0; i <= 50; i++) {
      const a = (i / 50) * Math.PI;
      const lx = -Math.cos(a) * 16.5;
      const ly = Math.sin(a) * 16.5 * ch;
      const lz = 23.0 - Math.sin(a) * 16.5 * (0.45 + sh * 0.6);
      put3(-1 + lx, -1 + ly, lz, 9);
      put3(-1 + lx, -1 + ly, lz - 0.8, 7);
    }
    // Yellow pivot bosses on sides
    for (const sx of [-17, 15]) {
      for (let dy = -1.6; dy <= 1.6; dy += 0.7)
        for (let dz = -1.6; dz <= 1.6; dz += 0.7)
          if (dy * dy + dz * dz <= 2.6) put3(sx, -1 + dy, 23 + dz, dz > 0 ? 8 : 7);
    }

    // Green 5-point star-shaped sand mold sitting cleanly in front-right!
    for (let z = 0; z <= 5.2; z += 0.6) {
      for (let y = -7.5; y <= 7.5; y += 0.55) {
        for (let x = -7.5; x <= 7.5; x += 0.55) {
          if (!starTest(x, y, 7.6, 3.4)) continue;
          const isTop = z >= 4.6;
          if (!isTop && starTest(x, y, 6.2, 2.5)) continue;
          put3(14 + x, 11 + y, z, isTop ? (x + y < -2 ? 15 : x + y > 3 ? 13 : 14) : 13);
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandcastlekit_iso;
},
function(){
const bathduck_iso = (() => {
  // お風呂のアヒル玩具（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,20,34],
    [172,110,16],[238,176,22],[255,220,52],[255,248,162],[255,255,255],
    [164,58,18],[242,110,28],[255,176,86],
    [54,148,224],[144,218,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 54, sc = 1.08;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.095;
    const bobZ = Math.sin(u * Math.PI * 2 + 0.6) * 1.8;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const dput = (lx, ly, lz, c) => put3(lx * ct + lz * st, ly, 10 + bobZ - lx * st + lz * ct, c);
    const ellip = (cx, cy, cz, rx, ry, rz, fn) => {
      for (let dz = -rz; dz <= rz; dz += 0.65)
        for (let dy = -ry; dy <= ry; dy += 0.65)
          for (let dx = -rx; dx <= rx; dx += 0.65) {
            const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
            if (d > 1.0 || (rx > 4 && d < 0.68)) continue;
            dput(cx + dx, cy + dy, cz + dz, fn(dx, dy, dz));
          }
    };

    grid.fill(0);
    zbuf.fill(-9999);

    // Plump glossy flat-bottom rubber yellow bath duck body (facing +X)
    ellip(-1, 0, 0, 17, 12.5, 10.5, (dx, dy, dz) => {
      if (dz < -7.5) return 2;
      if (dz > 5.5 && dx < 6) return 5;
      if (dz > 2.5 && dx < -3 && dy < -2 && dz > 5) return 6;
      if (dz < -2.5 || dx > 12) return 2;
      if (dz < 0) return 3;
      return 4;
    });

    // Cute upturned perky yellow tail (-X)
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      ellip(-13 - f * 8, 0, 3 + f * 9, 4.5 - f * 2.5, 4.2 - f * 2.0, 3.6 - f * 1.8, (dx, dy, dz) => dz > 1 ? 5 : dz < -1 ? 2 : 4);
    }

    // Side molded glossy wings with crisp vinyl white reflection
    for (const sy of [-11.5, 11.5]) {
      ellip(-2, sy, 1.5, 7.8, 2.8, 5.2, (dx, dy, dz) => {
        if (dz > 2.2 && dx < -1 && sy > 0) return 6;
        if (dz > 1.8) return 5;
        if (dz < -2.5) return 2;
        if (dz < 0) return 3;
        return 4;
      });
    }

    // Plump rounded shiny head positioned forward (+X)
    const hx = 8, hz = 16;
    ellip(hx, 0, hz, 10.6, 10.2, 10.4, (dx, dy, dz) => {
      if (dz > 6.5 && dx < 2 && dy < 3 && dx > -5) return 6;
      if (dz > 4.5 && dx < 4) return 5;
      if (dz < -5 || dx > 8) return 2;
      if (dz < -1.5) return 3;
      return 4;
    });

    // Adorable orange rubber bill facing +X
    for (let dx = 7; dx <= 17.5; dx += 0.55) {
      const f = (dx - 7) / 10.5;
      const hw = 5.0 * (1 - f * 0.25);
      for (let dy = -hw; dy <= hw; dy += 0.55) {
        dput(hx + dx, dy, hz + 0.5, f > 0.72 && dy < 0 ? 6 : 9);
        dput(hx + dx, dy, hz - 1.3, 7);
        dput(hx + dx, dy, hz - 2.9, 8);
      }
    }

    // Big sparkling cute round black eyes
    for (const sy of [-8.8, 8.8]) {
      ellip(hx + 4.8, sy, hz + 1.8, 2.1, 1.3, 2.2, (dx, dy, dz) => (dx < -0.2 && dz > 0.8) ? 6 : (dx > 0.6 && dz < -0.6) ? 11 : 1);
    }

    // One tiny sky-blue water droplet jumping off duck's back & vanishing!
    if (u < 0.65) {
      const k = u / 0.65;
      const wx = -6 - k * 11;
      const wz = 20 + 4 * k * (1 - k) * 16;
      if (k < 0.56) {
        for (let dz = -2; dz <= 2; dz += 0.6)
          for (let dx = -1.8; dx <= 1.8; dx += 0.6)
            for (let dy = -1.8; dy <= 1.8; dy += 0.6)
              if (dx * dx + dy * dy + dz * dz <= 3.5) put3(wx + dx, dy, wz + dz, dz > 0.8 ? 6 : 10);
        put3(wx, 0, wz + 2.6, 11);
      } else {
        put3(wx, 0, wz, 11); put3(wx - 1, 0, wz + 1, 6);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bathduck_iso;
},
function(){
const playtent_iso = (() => {
  // キッズティピーテント（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,22,36],
    [186,168,140],[228,214,186],[248,238,216],[255,252,242],
    [60,126,178],[118,192,238],[194,236,255],
    [118,72,38],[172,114,64],[222,166,108],
    [54,48,68],[86,78,104],
    [194,68,94],[244,126,148]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 63, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const pole3 = (x0, y0, z0, x1, y1, z1) => {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, z = z0 + (z1 - z0) * f;
      for (let dy = -0.9; dy <= 0.9; dy += 0.6)
        for (let dx = -0.9; dx <= 0.9; dx += 0.6)
          put3(x + dx, y + dy, z, dx < -0.2 ? 11 : dx > 0.3 ? 9 : 10);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * Math.PI * 2) * 2.2 + 1.5;
    const shinePos = -20 + ((u * 44) % 40);

    grid.fill(0);
    zbuf.fill(-9999);

    // 4 crossing natural wood teepee poles sticking cleanly above peak
    pole3(-18, -18, 0, 7, 7, 51);
    pole3(18, -18, 0, -7, 7, 51);
    pole3(-18, 18, 0, 7, -7, 51);
    pole3(18, 18, 0, -7, -7, 51);
    // Coral-red rope wrap binding poles together
    for (let z = 39.5; z <= 42.5; z += 0.6)
      for (let a = 0; a < Math.PI * 2; a += 0.25)
        put3(Math.cos(a) * 3.4, Math.sin(a) * 3.4, z, z > 41 ? 15 : 14);

    // 4-sided pyramid cream canvas tent body (open entrance on +Y front-left face!)
    const topZ = 40;
    const baseHW = 19.5;
    const starCheck = (a, b, list) => {
      for (const [sa, sb] of list) {
        if (Math.hypot(a - sa, b - sb) < 2.3 && (Math.abs(a - sa) < 0.9 || Math.abs(b - sb) < 0.9)) return true;
      }
      return false;
    };
    const starsY = [[-9, 10], [9, 10], [-11, 20], [11, 20], [0, 31]];
    const starsX = [[-9, 10], [9, 10], [0, 19], [-6, 28], [6, 28]];

    for (let z = 0; z <= topZ; z += 0.55) {
      const f = 1 - z / topZ;
      const hw = 2.5 + f * (baseHW - 2.5);
      // Front-left face (+Y = hw): entrance doorway opening + billowing flaps!
      for (let x = -hw; x <= hw; x += 0.55) {
        const doorZ = 25;
        const dw = z < doorZ ? (1.0 + (1 - z / doorZ) * (6.2 + sway * 0.55)) : -1;
        if (Math.abs(x) < dw) {
          // Dark cozy interior recess
          put3(x, hw - 2.0, z, z > 18 ? 12 : (Math.abs(x) < dw * 0.5 ? 13 : 12));
          continue;
        }
        let c = x < -hw * 0.4 ? 5 : 4;
        if (Math.abs(x - dw) < 1.8 && z < doorZ) c = Math.abs(x) < dw + 0.7 ? 5 : 4;
        if (z < 2.8) c = ((Math.floor(x + 20) >> 2) & 1) ? 7 : 6;
        else if (Math.abs(x - shinePos) < 3.0 && c === 4) c = 5;
        if (starCheck(x, z, starsY)) c = Math.abs(x - shinePos) < 7 ? 8 : 7;
        put3(x, hw, z, c);
      }
      // Cute red tie-back ribbons on doorway flaps
      if (Math.abs(z - 11) < 0.6) { put3(-7.8, hw + 0.6, z, 15); put3(7.8, hw + 0.6, z, 15); }
      // Front-right face (+X = hw): shaded cream canvas with blue star pattern!
      for (let y = -hw; y <= hw; y += 0.55) {
        let c = y > hw * 0.4 ? 3 : 2;
        if (z < 2.8) c = ((Math.floor(y + 20) >> 2) & 1) ? 7 : 6;
        else if (Math.abs(y - shinePos) < 3.0 && c === 2) c = 3;
        if (starCheck(y, z, starsX)) c = Math.abs(y - shinePos) < 7 ? 8 : 6;
        put3(hw, y, z, c);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return playtent_iso;
},
function(){
const diecastcar_iso = (() => {
  // ダイキャストミニカー（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,34],
    [118,16,32],[196,30,44],[238,54,62],[255,126,120],[255,204,200],[255,255,255],
    [32,36,54],[64,74,104],[126,144,176],[206,222,244],
    [186,128,18],[252,216,74],[255,248,178],
    [60,126,196],[142,210,252]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 47, sc = 0.80;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const wheelY = (cx, y0, y1, cz, r, phase) => {
    for (let y = y0; y <= y1; y += 0.9) {
      const side = Math.abs(y - y1) < 0.95 || Math.abs(y - y0) < 0.95;
      for (let dz = -r; dz <= r; dz += 0.75)
        for (let dx = -r; dx <= r; dx += 0.75) {
          const d = Math.hypot(dx, dz);
          if (d > r + 0.15 || (!side && d < r - 1.2)) continue;
          const a = Math.atan2(dz, dx) + phase;
          let c = 8;
          if (side) c = d > 4.0 ? (dz > 1.5 ? 9 : 8) : d > 3.2 ? 1 : d > 1.3 ? (Math.cos(a * 4) > 0.2 ? 11 : 10) : 7;
          else c = dz > 1.5 ? 9 : 8;
          put3(cx + dx, y, cz + dz, c);
        }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 6;
    const by = Math.sin(u * Math.PI * 4) * 1.2;
    const sheenX = -14 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 32;

    grid.fill(0);
    zbuf.fill(-9999);

    // 4 spinning tires with silver alloy rims
    wheelY(-14, -12.0, -8.5, 5.5, 5.8, spin);
    wheelY(14, -12.0, -8.5, 5.5, 5.8, spin);
    wheelY(-14, 8.5, 12.0, 5.5, 5.8, spin);
    wheelY(14, 8.5, 12.0, 5.5, 5.8, spin);

    // Candy-red streamlined die-cast sports coupe body! (nose toward +X)
    for (let x = -25; x <= 25; x += 0.65) {
      let zTop;
      if (x < -17) zTop = 12.5 + (x + 25) * 0.25;
      else if (x < -9) zTop = 14.5 + (x + 17) * 0.85;
      else if (x < 4) zTop = 21.3;
      else if (x < 12) zTop = 21.3 - (x - 4) * 0.92;
      else if (x < 22) zTop = 13.9 - (x - 12) * 0.25;
      else zTop = 11.4 - (x - 22) * 0.85;
      const hw = x > 20 ? 10.5 - (x - 20) * 0.35 : 10.5;
      for (let y = -hw; y <= hw; y += 0.65) {
        const isTopRoof = x >= -10 && x <= 5;
        const crown = (1 - (y / hw) * (y / hw)) * 1.4;
        const zMax = zTop + crown;
        // Top metallic candy-red face with twin crisp WHITE racing stripes!
        let cTop = (y < -2) ? 5 : 4;
        if (Math.abs(Math.abs(y) - 2.6) < 1.2 && x > -22 && x < 23) cTop = 7;
        if (x > 4 && x <= 11 && Math.abs(y) < 7.8) cTop = (y < -2) ? 16 : 15;
        if (x < -9 && x >= -16 && Math.abs(y) < 7.8) cTop = (y < -2) ? 16 : 15;
        if (Math.abs(x - sheenX) < 2.2) cTop = 7;
        else if (Math.abs(x - sheenX) < 4.5 && cTop !== 15 && cTop !== 16) cTop = 6;
        put3(x, y, zMax + by, cTop);

        // Sides & front/rear bumpers
        if (Math.abs(y) > hw - 0.9 || x > 24.1 || x < -24.1) {
          for (let z = 5.5; z <= zMax; z += 0.7) {
            let cs = x > 24.1 ? 3 : 4;
            if (z < 7.5) cs = 2;
            else if (Math.abs(z - 10.5) < 0.7 && Math.abs(x) < 16) cs = 5;
            else if (Math.abs(z - 9.8) < 0.6 && Math.abs(x) < 16) cs = 3;
            // Side cabin glass with B-pillar
            if (y > hw - 0.9 && z > 13.8 && z < zMax - 1.2 && x > -12 && x < 8) {
              cs = Math.abs(x + 2) < 1.0 ? 8 : (z > 16.5 ? 16 : 15);
            }
            // Door handle
            if (y > hw - 0.9 && Math.abs(z - 11.8) < 0.6 && x > -4 && x < 0) cs = 11;
            // Headlights & taillights
            if (x > 24.1 && Math.abs(y) > 4.5 && Math.abs(y) < 8.0 && z > 8.5 && z < 11.2) cs = z > 10 ? 14 : 13;
            if (x < -24.1 && Math.abs(y) > 4.5 && Math.abs(y) < 8.0 && z > 9.0 && z < 11.5) cs = 6;
            // Chrome front & rear bumpers
            if ((x > 24.1 || x < -24.1) && z < 7.2) cs = 11;
            if (isTopRoof && Math.abs(z - zMax) < 0.6) cs = 5;
            put3(x, y, z + by, cs);
          }
        }
      }
    }

    // Subtle crisp metallic speed glint behind car
    if (t % 2 === 0) {
      put3(-28, -4, 13 + by, 7); put3(-29, -4, 13 + by, 16);
      put3(-28, 5, 9 + by, 11);
    } else {
      put3(-27, 4, 15 + by, 7);
      put3(-29, -3, 10 + by, 16);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diecastcar_iso;
},
function(){
const coinpusher_iso = (() => {
  // メダルプッシャー機（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,18,36],
    [18,52,134],[36,108,214],[88,168,248],[184,230,255],
    [166,112,18],[238,178,32],[255,222,74],[255,250,176],
    [82,94,122],[136,152,182],[198,212,236],[246,250,255],
    [42,52,78],[74,94,132],[122,166,214],
    [226,56,88]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 63, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.6)
      for (let y = y0; y <= y1; y += 0.6) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x1, y, z, cRight);
  };
  const coin3 = (cx, cy, cz, tilt = 0) => {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let dy = -2.4; dy <= 2.4; dy += 0.6)
      for (let dx = -2.4; dx <= 2.4; dx += 0.6)
        if (dx * dx + dy * dy <= 5.8) {
          const ly = dy * ct, lz = dy * st;
          put3(cx + dx, cy + ly, cz + lz + 0.5, dx < 0 ? 9 : 8);
          put3(cx + dx, cy + ly, cz + lz - 0.3, 6);
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const push = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    const shelfY = -3 + push * 7.5;
    const tipAmt = push > 0.65 ? (push - 0.65) / 0.35 : 0;
    const mLight = Math.floor(u * 6);

    grid.fill(0);
    zbuf.fill(-9999);

    // Lower cabinet base box + payout slot with gold coins inside!
    box(-16, 16, -12, 12, 0, 14, 7, 3, 2);
    box(-11, 11, 11.8, 12.2, 3, 10, 1, 14, 1);
    coin3(-6, 12.0, 4.2); coin3(0, 12.0, 4.2); coin3(6, 12.0, 4.2);

    // Glass display chamber walls: back wall, left/right side pillars
    box(-16, 16, -12, -9, 14, 42, 4, 15, 2);
    box(-16, -13, -12, 11, 14, 42, 8, 8, 6);
    box(13, 16, -12, 11, 14, 42, 8, 7, 2);
    // Decorative geometric diamond pattern on chamber back panel (y = -8.8)
    for (let x = -12; x <= 12; x += 0.7)
      for (let z = 25; z <= 40; z += 0.7)
        if (((Math.round(x + z + 30) % 7 === 0) || (Math.round(x - z + 50) % 7 === 0))) put3(x, -8.8, z, 3);

    // Stationary lower coin bed deck
    box(-13, 13, -9, 11, 14, 17, 11, 10, 6);
    // Stacked shimmering gold coins waiting at front lip (+Y = 9.0)
    const wobble = (t % 12) < 3 ? 0.5 : 0;
    coin3(-9, 8.5, 17.5); coin3(-3, 8.5, 17.5); coin3(3, 8.5, 17.5); coin3(9, 8.5, 17.5);
    coin3(0, 9.8, 17.8 + wobble);
    // One hero gold coin tipping down over the front lip!
    coin3(0, 11.4 + tipAmt * 1.4, 17.4 - tipAmt * 4.2, tipAmt * 1.1);

    // Sliding silver metal pusher table gliding smoothly back & forth along Y!
    box(-13, 13, -9, shelfY, 17.5, 22.5, 13, 10, 10);
    // Gold coins riding right on top of the moving pusher shelf!
    coin3(-8, shelfY - 3, 23.0); coin3(-2, shelfY - 3, 23.0);
    coin3(4, shelfY - 3, 23.0); coin3(9, shelfY - 3, 23.0);

    // Ornate curved blue & gold marquee crown header with chasing bulb lights!
    box(-17, 17, -12.5, 12.5, 42, 51, 5, 3, 2);
    box(-17, 17, -12.5, 12.8, 41.2, 42.6, 9, 7, 6);
    for (let i = 0; i < 6; i++) {
      const bx = -12 + i * 4.8;
      const lit = (i % 6) === mLight || ((i + 3) % 6) === mLight;
      box(bx - 1.4, bx + 1.4, 12.5, 13.0, 44.5, 48.0, lit ? 9 : 17, lit ? 9 : 17, 17);
      if (lit) put3(bx, 13.1, 46.5, 13);
    }

    // Subtle slanted glass reflection lines across open front bay
    for (let i = 0; i < 9; i++) {
      put3(-9 + i * 1.4, 11.2, 39 - i * 1.6, 16);
      if (i < 7) put3(-7 + i * 1.4, 11.2, 39 - i * 1.6, 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coinpusher_iso;
},
function(){
const whackamole_iso = (() => {
  // もぐらたたき台（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,32],
    [136,24,42],[222,46,60],[255,112,110],
    [172,120,16],[250,206,44],[255,246,162],
    [22,108,58],[48,186,86],[112,232,128],
    [34,36,48],
    [98,56,34],[158,94,54],[206,144,88],
    [238,132,158],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 61, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.6)
      for (let y = y0; y <= y1; y += 0.6) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x1, y, z, cRight);
  };
  const drawHole = (cx, cy, deckZ, pop) => {
    for (let dy = -4.2; dy <= 4.2; dy += 0.55)
      for (let dx = -4.2; dx <= 4.2; dx += 0.55) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.2) put3(cx + dx, cy + dy, deckZ + 0.3, d > 3.2 ? 8 : 11);
      }
    const h = pop * 11.5;
    if (h > 1.2) {
      for (let z = deckZ + 0.5; z <= deckZ + h; z += 0.6) {
        const f = (deckZ + h - z) / 4.2;
        const r = z > deckZ + h - 3.2 ? 3.4 * Math.sqrt(Math.max(0.15, 1 - Math.pow(1 - f, 2))) : 3.4;
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
          put3(cx + wx, cy + wy, z, wx < -1 ? 14 : wx > 1.5 ? 12 : 13);
        }
      }
      // Top cap of mole head + eyes, pink nose & buck teeth!
      const topZ = deckZ + h;
      for (let dx = -2.4; dx <= 2.4; dx += 0.6)
        for (let dy = -2.4; dy <= 2.4; dy += 0.6)
          if (dx * dx + dy * dy <= 5.8) put3(cx + dx, cy + dy, topZ, 14);
      if (h > 5.0) {
        put3(cx - 1.5, cy + 3.4, topZ - 3.2, 1); put3(cx + 1.5, cy + 3.4, topZ - 3.2, 1);
        put3(cx - 1.5, cy + 3.4, topZ - 2.4, 16);
        put3(cx, cy + 3.6, topZ - 4.8, 15);
      }
      if (h > 7.5) {
        put3(cx - 0.8, cy + 3.5, topZ - 6.0, 16); put3(cx + 0.8, cy + 3.5, topZ - 6.0, 16);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let popL = 0, popR = 0;
    if (u < 0.45) popL = Math.sin((u / 0.45) * Math.PI);
    if (u >= 0.48 && u < 0.94) popR = Math.sin(((u - 0.48) / 0.46) * Math.PI);

    grid.fill(0);
    zbuf.fill(-9999);

    // Main red arcade cabinet box base + yellow trim + coin slot plate
    box(-19, 19, -15, 15, 0, 22, 9, 3, 2);
    box(-19.5, 19.5, -15.5, 15.5, 19.5, 22.0, 7, 6, 5);
    box(-16, 16, 15.0, 15.4, 8, 11.5, 7, 6, 5);
    box(-4, 4, 15.0, 15.7, 5, 14, 11, 11, 11);
    put3(0, 15.9, 9.5, 3); put3(0, 15.9, 10.5, 3);

    // Lush green turf playfield top deck (Z = 22.2)
    for (let x = -18; x <= 18; x += 0.6)
      for (let y = -13; y <= 14; y += 0.6) {
        const stripe = ((Math.floor(x + y + 40) & 3) === 0);
        put3(x, y, 22.2, stripe ? 10 : 9);
      }

    // Rear red arcade headboard panel + yellow lights!
    box(-19, 19, -15.5, -10.5, 22, 38, 4, 3, 2);
    box(-18.5, 18.5, -10.6, -10.0, 32, 35, 7, 6, 5);
    for (const lx of [-11, 0, 11]) {
      const lit = (lx === -11 && popL > 0.3) || (lx === 11 && popR > 0.3) || (lx === 0 && (t % 12) < 6);
      box(lx - 2.2, lx + 2.2, -10.5, -9.6, 26, 30, lit ? 7 : 5, lit ? 7 : 5, 5);
      if (lit) put3(lx, -9.4, 28.5, 16);
    }

    // 5 dark oval mole holes (2 back row, 3 front row) + popping brown moles!
    drawHole(-8.5, -3.5, 22.2, popL);
    drawHole(8.5, -3.5, 22.2, 0);
    drawHole(-11.5, 7.0, 22.2, 0);
    drawHole(0, 7.0, 22.2, 0);
    drawHole(11.5, 7.0, 22.2, popR);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whackamole_iso;
},
function(){
const racingcabinet_iso = (() => {
  // レースゲーム筐体（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,18,34],
    [130,22,40],[216,42,56],[255,108,104],
    [36,38,56],[64,70,98],[116,126,156],[198,210,232],
    [28,112,216],[88,186,252],[196,240,255],
    [40,152,66],[92,208,96],
    [48,50,68],[252,214,68],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 61, sc = 0.80;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const steerAng = Math.sin(u * Math.PI * 2) * 0.55;
    const scroll = (t % 6) / 6;

    grid.fill(0);
    zbuf.fill(-9999);

    // Sturdy dark platform joining front monitor cabinet & red bucket seat!
    box(-21, 20, -13, 13, 0, 5.5, 7, 6, 5);

    // Front large red monitor cabinet (back side -X, screen facing +X toward driver!)
    box(-21, -2, -13, 13, 5.5, 43, 4, 3, 2);
    // Decorative top marquee cap with yellow banner
    box(-21.5, -1, -13.5, 13.5, 43, 48.5, 4, 3, 2);
    for (let y = -10.5; y <= 10.5; y += 0.65)
      for (let z = 44.2; z <= 47.2; z += 0.65)
        put3(-0.8, y, z, (y < -4 && z > 45.5) ? 16 : 15);

    // Dark hooded monitor bezel framing animated racing screen!
    box(-4, -0.5, -11.5, 11.5, 22, 41, 6, 5, 1);
    for (let y = -9.5; y <= 9.5; y += 0.6) {
      for (let z = 24; z <= 39; z += 0.6) {
        const horiz = 32;
        if (z > horiz) {
          let c = z > 35.5 ? 9 : 10;
          const cy = ((y + 10 + u * 18) % 18) - 9;
          if (z > 34 && z < 36.5 && cy > -3 && cy < 2) c = 11;
          put3(-0.3, y, z, c);
        } else if (z > horiz - 1.8) {
          put3(-0.3, y, z, (Math.floor(y + 20) % 6 < 3) ? 12 : 13);
        } else {
          const d = (horiz - z) / (horiz - 24);
          const roadHalf = 1.6 + d * 7.8;
          const roadCy = Math.sin(u * Math.PI * 2) * (1 - d) * 2.0;
          const dy = Math.abs(y - roadCy);
          if (dy > roadHalf + 1.2) put3(-0.3, y, z, ((Math.floor(d * 5 - scroll * 2) & 1) === 0) ? 12 : 13);
          else if (dy > roadHalf - 0.3) put3(-0.3, y, z, ((Math.floor(d * 5 - scroll * 2) & 1) === 0) ? 3 : 16);
          else if (dy < 0.7 && ((d * 4 - scroll) % 1 + 1) % 1 < 0.55) put3(-0.3, y, z, 15);
          else put3(-0.3, y, z, 14);
        }
      }
    }

    // Black steering console dashboard & gear shifter
    box(-2, 7.5, -10.5, 10.5, 5.5, 22, 7, 6, 5);
    box(3, 6.5, 7.5, 11.5, 14, 17, 4, 3, 2);
    put3(4.8, 9.5, 18.0, 16);

    // Turning chunky black steering wheel facing seat (+X)
    const cs = Math.cos(steerAng), ss = Math.sin(steerAng);
    const wy = 0, wz = 22.0, wx = 9.0;
    for (let a = 0; a < Math.PI * 2; a += 0.22) {
      put3(wx, wy + Math.cos(a) * 5.0, wz + Math.sin(a) * 5.0, Math.sin(a) > 0 ? 7 : 5);
      put3(wx + 0.7, wy + Math.cos(a) * 5.0, wz + Math.sin(a) * 5.0, 6);
    }
    for (let k = -4.2; k <= 4.2; k += 0.7) put3(wx, wy + k * cs, wz + k * ss, 8);
    put3(wx, wy, wz, 3);

    // Iconic molded RED bucket seat facing monitor (-X)
    box(9, 20, -9.5, 9.5, 5.5, 14.5, 4, 3, 2);
    // Angled backrest
    for (let z = 14; z <= 32; z += 0.65) {
      const xB = 16.5 + (z - 14) * 0.22;
      for (let y = -9.5; y <= 9.5; y += 0.65) {
        const bolster = Math.abs(y) > 7.2 ? -2.2 : 0;
        put3(xB + bolster, y, z, z > 30.5 ? 4 : Math.abs(y) > 7.2 ? 2 : 3);
        put3(xB + 2.8, y, z, 2);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return racingcabinet_iso;
},
function(){
const rhythmcabinet_iso = (() => {
  // 音楽ゲーム筐体（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[18,16,30],
    [32,34,50],[52,56,82],[84,92,126],[132,144,178],
    [24,132,226],[96,216,255],[214,250,255],
    [214,42,138],[255,114,196],[255,212,238],
    [252,216,66],[74,228,118],[255,255,255]
  ];
  const notes = [
    [0, 0.00, 7], [1, 0.20, 10], [2, 0.40, 12], [3, 0.60, 13], [4, 0.80, 10],
    [0, 0.55, 7], [2, 0.05, 12], [4, 0.30, 7], [1, 0.72, 10], [3, 0.15, 13]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 65, sc = 0.84;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.6)
      for (let y = y0; y <= y1; y += 0.6) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.6)
      for (let z = z0; z <= z1; z += 0.6) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const active = [0, 0, 0, 0, 0];

    grid.fill(0);
    zbuf.fill(-9999);

    // Tall sleek upright black arcade rhythm cabinet chassis!
    box(-14, 14, -10, 6, 0, 50, 4, 3, 2);
    // Lower front recessed door panel
    box(-9.5, 9.5, 5.8, 6.2, 3, 15, 4, 2, 2);
    // Top speaker woofers & cyan/pink header light bar
    box(-11.5, -7.5, 5.8, 6.3, 44, 48, 4, 1, 1);
    box(7.5, 11.5, 5.8, 6.3, 44, 48, 4, 1, 1);
    box(-6.5, 0, 5.8, 6.3, 44.5, 47.5, 7, 7, 6);
    box(0, 6.5, 5.8, 6.3, 44.5, 47.5, 10, 10, 9);

    // Glowing electric CYAN neon trim (left edge -X) & PINK neon trim (right edge +X)!
    box(-15.5, -13.8, 5.2, 7.2, 1, 49, 8, (t % 6 < 3 ? 8 : 7), 6);
    box(13.8, 15.5, 5.2, 7.2, 1, 49, 11, (t % 6 >= 3 ? 11 : 10), 9);

    // Recessed vertical screen with 5 note lanes & cascading colorful light bars!
    box(-11, 11, 5.8, 6.1, 23, 42.5, 1, 1, 1);
    for (let l = 0; l < 5; l++) {
      const lx0 = -10 + l * 4.1;
      for (let x = lx0; x <= lx0 + 3.1; x += 0.65)
        for (let z = 24; z <= 41.5; z += 0.65)
          put3(x, 6.2, z, Math.abs(z - 26.2) < 0.7 ? 14 : 2);
    }
    for (const [lane, off, col] of notes) {
      const prog = (u + off) % 1;
      const nz = 41 - prog * 16.5;
      const lx0 = -10 + lane * 4.1;
      if (nz >= 24 && nz <= 41) {
        for (let x = lx0; x <= lx0 + 3.1; x += 0.65)
          for (let z = nz; z <= Math.min(41.5, nz + 2.2); z += 0.65)
            put3(x, 6.4, z, z > nz + 1.4 ? 14 : col);
      }
      if (prog > 0.78 && prog < 0.96) active[lane] = 1;
    }

    // Projecting front control deck holding 5 glowing rhythm keys!
    box(-15.5, 15.5, 5.5, 16.5, 15.5, 22.0, 5, 4, 2);
    const keyCols = [7, 10, 12, 13, 10];
    const keyDim = [6, 9, 5, 4, 9];
    for (let l = 0; l < 5; l++) {
      const kx0 = -13 + l * 5.4;
      const lit = active[l] === 1;
      box(kx0, kx0 + 4.0, 8.2, 14.2, 22.0, 23.2, lit ? 14 : keyDim[l], lit ? keyCols[l] : keyDim[l], 2);
      if (lit) {
        put3(kx0 + 2.0, 11.2, 24.5, keyCols[l]); put3(kx0 + 2.0, 11.2, 25.8, 14);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rhythmcabinet_iso;
},
function(){
const dancepad_iso = (() => {
  // ダンスゲームマット（iso） 12fps・32コマ
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [76,84,108],[122,132,160],[176,186,210],[222,230,246],
    [22,82,168],[56,162,248],[184,238,255],
    [176,42,102],[248,96,170],[255,204,230],
    [176,126,18],[252,212,48],[255,248,168],
    [24,118,62],[58,208,104],[176,252,196],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 44, sc = 0.70;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.05;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const beat = Math.floor(t / 8); // 0=Up(blue), 1=Right(green), 2=Down(yellow), 3=Left(pink)

    grid.fill(0);
    zbuf.fill(-9999);

    const HW = 22.5, H = 5.5;
    // Extruded thick metallic gray sides
    for (let x = -HW; x <= HW; x += 0.55) {
      for (let z = 0; z <= H; z += 0.6) {
        put3(x, HW, z, z > H - 1 ? 4 : z < 1.2 ? 2 : 3);
        put3(HW, x, z, z > H - 1 ? 3 : 2);
      }
    }

    // 3x3 dance pad tile grid on top face (Z = H)!
    for (let wy = -HW; wy <= HW; wy += 0.5) {
      const v = (wy + HW) / (HW * 2);
      for (let wx = -HW; wx <= HW; wx += 0.5) {
        const u = (wx + HW) / (HW * 2);
        const col = u < 0.333 ? 0 : u < 0.666 ? 1 : 2;
        const row = v < 0.333 ? 0 : v < 0.666 ? 1 : 2;
        const lu = (u * 3) % 1;
        const lv = (v * 3) % 1;
        const edge = lu < 0.08 || lu > 0.92 || lv < 0.08 || lv > 0.92;
        let c = 3;
        if (edge) c = 2;
        else if (col === 1 && row === 0) {
          // UP arrow (blue)
          const lit = beat === 0;
          const dx = lu - 0.5, dy = lv - 0.5;
          const arr = (dy >= -0.30 && dy <= -0.02 && Math.abs(dx) <= (dy + 0.32) * 1.1) || (dy > -0.02 && dy <= 0.28 && Math.abs(dx) <= 0.14);
          c = arr ? (lit ? 18 : 8) : (lit && (lu < 0.18 || lv < 0.18) ? 8 : (lit ? 7 : 6));
        } else if (col === 0 && row === 1) {
          // LEFT arrow (pink)
          const lit = beat === 3;
          const dx = lu - 0.5, dy = lv - 0.5;
          const arr = (dx >= -0.30 && dx <= -0.02 && Math.abs(dy) <= (dx + 0.32) * 1.1) || (dx > -0.02 && dx <= 0.28 && Math.abs(dy) <= 0.14);
          c = arr ? (lit ? 18 : 11) : (lit && (lu < 0.18 || lv < 0.18) ? 11 : (lit ? 10 : 9));
        } else if (col === 1 && row === 2) {
          // DOWN arrow (yellow)
          const lit = beat === 2;
          const dx = lu - 0.5, dy = lv - 0.5;
          const arr = (dy <= 0.30 && dy >= 0.02 && Math.abs(dx) <= (0.32 - dy) * 1.1) || (dy < 0.02 && dy >= -0.28 && Math.abs(dx) <= 0.14);
          c = arr ? (lit ? 18 : 14) : (lit && (lu < 0.18 || lv < 0.18) ? 14 : (lit ? 13 : 12));
        } else if (col === 2 && row === 1) {
          // RIGHT arrow (green)
          const lit = beat === 1;
          const dx = lu - 0.5, dy = lv - 0.5;
          const arr = (dx <= 0.30 && dx >= 0.02 && Math.abs(dy) <= (0.32 - dx) * 1.1) || (dx < 0.02 && dx >= -0.28 && Math.abs(dy) <= 0.14);
          c = arr ? (lit ? 18 : 17) : (lit && (lu < 0.18 || lv < 0.18) ? 17 : (lit ? 16 : 15));
        } else if (col === 1 && row === 1) {
          const d = Math.abs(lu - 0.5) + Math.abs(lv - 0.5);
          c = d < 0.28 ? 5 : d < 0.38 ? 2 : 3;
        } else {
          c = (lv < 0.20 || lu < 0.20) ? 5 : (lv > 0.80 || lu > 0.80) ? 3 : 4;
          if ((Math.abs(lu - 0.22) < 0.09 || Math.abs(lu - 0.78) < 0.09) && (Math.abs(lv - 0.22) < 0.09 || Math.abs(lv - 0.78) < 0.09)) c = 2;
        }
        if (Math.abs(wx) > HW - 1.1 || Math.abs(wy) > HW - 1.1) c = (wx < -HW + 1.1 || wy < -HW + 1.1) ? 5 : 4;
        put3(wx, wy, H + (edge ? -0.5 : 0), c);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dancepad_iso;
}
]);
