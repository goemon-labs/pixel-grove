window.pixelBatch("3621-iso",[
function(){
const toyteaset_iso = (() => {
  // おままごとティーセット（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,20,38],
    [164,174,198],[216,224,240],[246,248,255],[255,255,255],
    [176,82,118],[238,134,172],[255,186,212],[255,228,238],
    [186,126,20],[250,206,52],[255,244,158],
    [52,158,92],[122,216,144]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 50, sc = 0.85;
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
  const ellip = (cx, cy, cz, rx, ry, rz, fn) => {
    for (let dz = -rz; dz <= rz; dz += 0.55)
      for (let dy = -ry; dy <= ry; dy += 0.55)
        for (let dx = -rx; dx <= rx; dx += 0.55) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) > 1.0) continue;
          put3(cx + dx, cy + dy, cz + dz, fn(dx, dy, dz));
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const potTilt = Math.sin(u * Math.PI * 2) * 0.11 + 0.03;
    const lidBob = Math.abs(Math.sin(u * Math.PI * 6)) * 1.6;
    const sheenShift = Math.sin(u * Math.PI * 2) * 4.0;
    const ct = Math.cos(potTilt), st = Math.sin(potTilt);

    grid.fill(0);
    zbuf.fill(-9999);

    // Round white glossy plastic serving tray (3D disc with raised rim lip)
    const R = 25.5;
    for (let wy = -R; wy <= R; wy += 0.6) {
      for (let wx = -R; wx <= R; wx += 0.6) {
        const d = Math.hypot(wx, wy);
        if (d > R) continue;
        if (d > R - 1.1) {
          for (let z = 0; z <= 3.8; z += 0.65) put3(wx, wy, z, z > 2.6 ? 5 : wx > 4 ? 2 : 3);
        }
        let cTop = (wx < -6 && wy < -4) ? 5 : 4;
        if (d > R - 2.6) cTop = (wx + wy < 0) ? 5 : 2;
        else if (d > R - 4.2) cTop = (wx + wy < 0) ? 3 : 4;
        // Soft shadows under pot & two cups
        if (Math.hypot(wx + 7.5, wy + 2.5) < 9.5) cTop = 2;
        if (Math.hypot(wx - 9, wy - 7) < 5.5 || Math.hypot(wx - 11, wy + 8.5) < 5.5) cTop = 2;
        put3(wx, wy, d > R - 2.6 ? 3.8 : 2.6, cTop);
      }
    }

    // Pastel pink plastic teapot tilting forward (+X)
    const px0 = -7.5, py0 = -2.5, pz0 = 11.5;
    const pput = (lx, ly, lz, c) => {
      put3(px0 + lx * ct + lz * st, py0 + ly, pz0 - lx * st + lz * ct, c);
    };
    // Curved rear handle loop
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI * 0.65 + (i / 24) * Math.PI * 1.3;
      const hx = -9.5 - Math.cos(a) * 5.2;
      const hz = Math.sin(a) * 6.5;
      for (let dz = -1.0; dz <= 1.0; dz += 0.65)
        for (let dy = -1.0; dy <= 1.0; dy += 0.65)
          pput(hx, dy, hz + dz, dz > 0.3 ? 8 : dz < -0.4 ? 6 : 7);
    }
    // Curved front pouring spout (+X)
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      const spx = 8.0 + f * 7.8;
      const spz = -1.8 + f * 8.0;
      const r = 2.8 - f * 1.2;
      for (let dz = -r; dz <= r; dz += 0.6)
        for (let dy = -r; dy <= r; dy += 0.6)
          if (dy * dy + dz * dz <= r * r)
            pput(spx, dy, spz + dz, dz > 0.8 ? 9 : dz < -0.8 ? 6 : 7);
    }
    // Round plump teapot body + flower decal
    for (let dz = -9.0; dz <= 9.0; dz += 0.55)
      for (let dy = -9.8; dy <= 9.8; dy += 0.55)
        for (let dx = -9.8; dx <= 9.8; dx += 0.55) {
          const d = (dx * dx) / 96 + (dy * dy) / 96 + (dz * dz) / 81;
          if (d > 1.0 || d < 0.72) continue;
          let c = 7;
          if (dz > 5.2 && dx < 2 && dy < 2) c = 9;
          else if (dz > 2.2 && dx < 4) c = 8;
          else if (dz < -4.5 || dx > 6.0) c = 6;
          if (dy > 7.5 && Math.hypot(dx - 0.5, dz + 0.5) < 3.0) {
            if (Math.hypot(dx - 0.5, dz + 0.5) < 1.1) c = 11;
            else if (Math.abs(dx - 0.5) < 0.8 || Math.abs(dz + 0.5) < 0.8) c = 5;
          }
          if (dy > 7.8 && dx > 2.0 && dx < 3.8 && dz < -1.5 && dz > -3.2) c = 13;
          pput(dx, dy, dz, c);
        }
    // Rattling domed teapot lid & round yellow knob
    for (let dz = 0; dz <= 5.2; dz += 0.55) {
      const r = 7.4 * Math.sqrt(Math.max(0.05, 1 - (dz / 5.5) * (dz / 5.5)));
      for (let a = 0; a < Math.PI * 2; a += 0.22)
        pput(Math.cos(a) * r, Math.sin(a) * r, 8.2 + lidBob + dz, dz < 0.6 ? 6 : dz > 3.2 ? 9 : 8);
    }
    for (let dz = -1.6; dz <= 1.6; dz += 0.55)
      for (let dy = -1.6; dy <= 1.6; dy += 0.55)
        for (let dx = -1.6; dx <= 1.6; dx += 0.55)
          if (dx * dx + dy * dy + dz * dz <= 2.7) pput(dx, dy, 14.5 + lidBob + dz, dz > 0.5 ? 12 : 11);

    // Two pink teacups on white saucers with drifting glossy sheen
    const drawCup = (cx, cy, ph) => {
      for (let wy = -6.0; wy <= 6.0; wy += 0.6)
        for (let wx = -6.0; wx <= 6.0; wx += 0.6) {
          const d = Math.hypot(wx, wy);
          if (d <= 6.0) put3(cx + wx, cy + wy, 3.0, d > 4.6 ? 5 : 4);
        }
      const glint = Math.sin(u * Math.PI * 2) * 2.2 * ph;
      for (let z = 3.2; z <= 9.6; z += 0.55) {
        const r = 3.6 + (z - 3.2) * 0.22;
        for (let a = 0; a < Math.PI * 2; a += 0.22) {
          const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
          let c = wy > 1.5 ? 7 : wx > 1.8 ? 6 : 8;
          if (z > 9.0) c = 9;
          else if (Math.abs(wx - glint) < 1.0 && wy > 1.2) c = 5;
          put3(cx + wx, cy + wy, z, c);
        }
      }
      // Interior dark pink rim
      for (let r = 0; r <= 3.8; r += 0.7)
        for (let a = 0; a < Math.PI * 2; a += 0.35)
          put3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 8.8, r > 2.5 ? 6 : 2);
      // Cup side handle loop
      for (let a = -1.2; a <= 1.2; a += 0.3) {
        put3(cx + 4.4 + Math.cos(a) * 2.2, cy, 6.4 + Math.sin(a) * 2.1, 8);
        put3(cx + 4.4 + Math.cos(a) * 2.2, cy + 0.6, 6.4 + Math.sin(a) * 2.1, 7);
      }
    };
    drawCup(9.5, 7.0, 1);
    drawCup(11.0, -8.5, -1);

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
return toyteaset_iso;
},
function(){
const pulltoypuppy_iso = (() => {
  // ひも引き木製イヌ（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [136,84,42],[196,134,74],[234,184,116],[252,226,168],
    [138,24,40],[220,46,56],[255,112,108],
    [186,128,20],[250,206,52],[255,244,158],
    [108,60,36],[172,102,58]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 38, oy = 55, sc = 1.02;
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
  const wheelY = (cx, y0, y1, cz, r, phase) => {
    for (let y = y0; y <= y1; y += 0.8) {
      const side = Math.abs(y - y1) < 0.85 || Math.abs(y - y0) < 0.85;
      for (let dz = -r; dz <= r; dz += 0.7)
        for (let dx = -r; dx <= r; dx += 0.7) {
          const d = Math.hypot(dx, dz);
          if (d > r + 0.15) continue;
          if (!side && d < r - 1.2) continue;
          const a = Math.atan2(dz, dx) + phase;
          let c = 7;
          if (side) c = d > 4.2 ? (dz > 2 ? 8 : dz < -2 ? 6 : 7) : d > 3.2 ? 6 : d > 1.5 ? (Math.cos(a * 3) > 0.3 ? 10 : 7) : 11;
          else c = dz > 2 ? 8 : dz < -2 ? 6 : 7;
          put3(cx + dx, y, cz + dz, c);
        }
    }
  };
  const sphere = (cx, cy, cz, r, cHi, cMid, cLo) => {
    for (let dz = -r; dz <= r; dz += 0.6)
      for (let dy = -r; dy <= r; dy += 0.6)
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.3 ? cHi : dz < -r * 0.3 ? cLo : cMid);
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 4;
    const bz = Math.sin(u * Math.PI * 4) * 1.1;
    const earFlap = Math.sin(u * Math.PI * 4) * 0.45;
    const tailFlap = Math.sin(u * Math.PI * 4 + 0.8) * 0.45;

    grid.fill(0);
    zbuf.fill(-9999);

    // 4 spinning red wooden wheels
    wheelY(-11, -11.5, -8.2, 5.5, 5.6, spin);
    wheelY(9, -11.5, -8.2, 5.5, 5.6, spin);
    wheelY(-11, 8.2, 11.5, 5.5, 5.6, spin);
    wheelY(9, 8.2, 11.5, 5.5, 5.6, spin);

    // Chunky natural wood puppy body + red collar stripe
    box(-16, 13, -7.5, 7.5, 5 + bz, 17 + bz, 5, 4, 2);
    box(7, 13, -7.7, 7.7, 13 + bz, 17.5 + bz, 8, 7, 6);

    // Wavy yellow pull string extending forward (+X) to red bead
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const sx = 13 + f * 15;
      const sz = 10 + bz + Math.sin(f * Math.PI * 2 + u * Math.PI * 4) * 1.8;
      put3(sx, 0, sz, 10); put3(sx, 0, sz - 0.7, 9);
    }
    sphere(28.5, 0, 10 + bz, 2.2, 8, 7, 6);

    // Hinged upright wooden tail flapping playfully!
    const ct = Math.cos(tailFlap), st = Math.sin(tailFlap);
    for (let i = 0; i <= 11; i++) {
      const lx = -i * 0.55, lz = i * 0.9;
      const wx = -15 + lx * ct - lz * st;
      const wz = 15 + bz + lx * st + lz * ct;
      sphere(wx, 0, wz, 2.0, 13, 12, 12);
    }
    sphere(-15, 0, 15 + bz, 1.8, 11, 10, 9);

    // Chunky rounded wooden puppy head & extending snout (+X)
    box(4, 17, -7, 7, 17 + bz, 31 + bz, 5, 4, 2);
    box(15, 25, -4.5, 4.5, 17.5 + bz, 25 + bz, 5, 3, 2);
    // Shiny red wooden nose tip & bead eyes
    sphere(25.5, 0, 22.8 + bz, 2.6, 8, 7, 6);
    for (const sy of [-6.8, 6.8]) {
      sphere(13, sy, 26.5 + bz, 1.5, 11, 1, 1);
    }

    // Hinged floppy darker-wood ears flanking head (+Y and -Y)
    const ce = Math.cos(earFlap), se = Math.sin(earFlap);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 11; i += 0.8) {
        const hw = i > 8 ? 2.0 : 3.2;
        const lx = -i * se, lz = -i * ce;
        for (let w = -hw; w <= hw; w += 0.8) {
          put3(9.5 + lx + w * ce, side * 8.2, 28 + bz + lz - w * se, w < 0 ? 13 : 12);
          put3(9.5 + lx + w * ce, side * 7.2, 28 + bz + lz - w * se, 12);
        }
      }
      sphere(9.5, side * 8.5, 28 + bz, 1.8, 11, 10, 9);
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
return pulltoypuppy_iso;
},
function(){
const foamdartblaster_iso = (() => {
  // スポンジ弾ブラスター（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,20,38],
    [18,54,142],[36,116,226],[88,176,255],[192,236,255],
    [164,62,16],[244,118,28],[255,178,76],[255,226,158],
    [176,126,18],[252,208,44],[255,244,154],
    [60,68,94],[112,124,156],[178,192,220],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 38, oy = 48, sc = 0.85;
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
    for (let x = x0; x <= x1; x += 0.55)
      for (let y = y0; y <= y1; y += 0.55) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let trig = 0, dartOut = 0, rx = 0;
    if (u < 0.18) trig = u / 0.18;
    else if (u < 0.45) {
      const k = (u - 0.18) / 0.27;
      trig = 1;
      dartOut = Math.sin(k * Math.PI * 0.5) * 14;
      rx = k < 0.35 ? -2 : -1;
    } else if (u < 0.72) {
      const k = (u - 0.45) / 0.27;
      trig = 1 - k * 0.5;
      dartOut = (1 - k) * 14;
    } else {
      trig = Math.max(0, 0.5 - (u - 0.72) / 0.20 * 0.5);
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // Chunky orange blaster pistol grip tilted slightly backward
    for (let z = -12; z <= 6; z += 0.6) {
      const sh = (6 - z) * 0.34;
      for (let x = -14 - sh + rx; x <= -4 - sh + rx; x += 0.6) {
        const notch = Math.floor(z) % 4 === 0 && x > -12 - sh + rx && x < -6 - sh + rx;
        for (let y = -4.2; y <= 4.2; y += 0.8) {
          if (Math.abs(y) > 3.5 || x < -13.3 - sh + rx || x > -4.7 - sh + rx || z < -11.3) {
            put3(x, y, z, notch ? 6 : x > -5.5 - sh + rx ? 6 : z < -10 ? 6 : 7);
          }
        }
      }
    }
    // Rounded blue trigger guard & sliding orange trigger
    box(-6 + rx, 4 + rx, -3.5, 3.5, -2.5, -0.5, 4, 3, 2);
    box(2 + rx, 4 + rx, -3.5, 3.5, -2.5, 6, 4, 3, 2);
    const tx = -2 - trig * 3 + rx;
    box(tx, tx + 2.5, -2.2, 2.2, 0.5, 6, 9, 7, 6);

    // Main chunky rounded blue plastic blaster barrel & body
    box(-21 + rx, 13 + rx, -5.8, 5.8, 5.5, 20.5, 5, 3, 2);
    // Side recessed panel & gray cylinder vent + screw bosses
    for (let x = -16 + rx; x <= 9 + rx; x += 0.6) {
      put3(x, 5.9, 12.2, 2); put3(x, 5.9, 11.4, 4);
    }
    box(-10 + rx, 4 + rx, 5.6, 6.4, 13.5, 16.5, 15, 14, 13);
    put3(-16 + rx, 6.0, 9.2, 13); put3(6 + rx, 6.0, 9.2, 13);
    for (let x = -15 + rx; x <= -4 + rx; x += 0.6) put3(x, 4.0, 20.6, 16);

    // Top orange priming slide rail with grooves
    box(-16 + rx, 9 + rx, -4.8, 4.8, 20.5, 25.0, 9, 7, 6);
    for (let gx = -12; gx <= 4; gx += 4)
      box(gx + rx, gx + 1.4 + rx, -5.0, 5.0, 21.0, 24.5, 6, 6, 6);

    // Bright orange muzzle nozzle shroud ring
    box(11 + rx, 17 + rx, -6.2, 6.2, 6.5, 19.5, 9, 7, 6);
    // Dark recessed barrel bore
    for (let y = -3.8; y <= 3.8; y += 0.6)
      for (let z = 9.5; z <= 16.5; z += 0.6)
        put3(17.1 + rx, y, z, dartOut === 0 ? (Math.hypot(y, z - 13) < 2.2 ? 11 : 1) : 1);

    // Soft yellow foam dart with rounded orange bumper tip shooting out!
    if (dartOut > 0) {
      const dx0 = 13 + dartOut;
      for (let x = dx0; x <= dx0 + 10; x += 0.55) {
        for (let a = 0; a < Math.PI * 2; a += 0.28) {
          const dy = Math.cos(a) * 2.8, dz = Math.sin(a) * 2.8;
          put3(x, dy, 13 + dz, dz > 1 ? 12 : dz < -1 ? 10 : 11);
        }
      }
      for (let x = dx0 + 10; x <= dx0 + 13.5; x += 0.55) {
        const r = 3.1 * Math.sqrt(Math.max(0.1, 1 - Math.pow((x - (dx0 + 10)) / 3.8, 2)));
        for (let a = 0; a < Math.PI * 2; a += 0.28) {
          const dy = Math.cos(a) * r, dz = Math.sin(a) * r;
          put3(x, dy, 13 + dz, dz > 1 ? 9 : dz < -1 ? 6 : 7);
        }
      }
      if (dartOut >= 3 && dartOut <= 12) {
        put3(19, 5, 19, 16); put3(19, -5, 7, 16);
        put3(22, 6, 20, 5); put3(22, -6, 6, 5);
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
return foamdartblaster_iso;
},
function(){
const digitalpet_iso = (() => {
  // 育成デジタルペット（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,24,42],
    [34,110,168],[74,174,234],[144,222,255],[218,246,255],
    [136,150,180],[198,210,232],[246,248,255],[255,255,255],
    [156,170,130],[194,206,162],[48,60,44],
    [186,128,18],[252,208,52],[255,244,160],
    [194,54,104],[248,118,162],[255,196,216]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 63, sc = 0.88;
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
  const sphere = (cx, cy, cz, r, cHi, cMid, cLo) => {
    for (let dz = -r; dz <= r; dz += 0.55)
      for (let dy = -r; dy <= r; dy += 0.55)
        for (let dx = -r; dx <= r; dx += 0.55) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.3 ? cHi : dz < -r * 0.3 ? cLo : cMid);
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hop = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 3.8);
    const critterX = Math.round(Math.sin(u * Math.PI * 2) * 3.2);
    const litBtn = Math.floor(u * 3);

    grid.fill(0);
    zbuf.fill(-9999);

    // Silver ball-chain keychain loop at top!
    const beads = [
      [-1, 45], [-3, 48], [-5, 51], [-4, 54.5], [0, 56], [4, 54.5], [5, 51], [3, 48], [1, 45]
    ];
    for (const [bx, bz] of beads) sphere(bx, 0, bz, 1.5, 8, 7, 6);

    // Keychain eyelet tab at top of egg
    for (let x = -3.2; x <= 3.2; x += 0.6)
      for (let y = -2.2; y <= 2.2; y += 0.6)
        for (let z = 41.5; z <= 45.5; z += 0.6)
          put3(x, y, z, z > 44 ? 4 : x > 2 ? 2 : 3);

    // Chunky egg-shaped pastel sky-blue plastic handheld body (extruded rounded shell)
    const eggCz = 21;
    for (let z = 0; z <= 42; z += 0.55) {
      const nz = (z - eggCz) / 21.0;
      if (Math.abs(nz) > 1.0) continue;
      const rx = (nz > 0 ? 17.5 - nz * 4.2 : 17.5 - nz * 3.0) * Math.sqrt(Math.max(0, 1 - nz * nz));
      const ry = 7.2 * Math.sqrt(Math.max(0.15, 1 - nz * nz * 0.85));
      for (let x = -rx; x <= rx; x += 0.55) {
        const nx = x / Math.max(1, rx);
        for (let y = -ry; y <= ry; y += 0.65) {
          const d = nx * nx + (y * y) / (ry * ry);
          if (d > 1.0 || d < 0.72) continue;
          let c = 3;
          if (nx < -0.4 && nz > 0.1) c = 4;
          if (nx < -0.62 && nz > 0.35) c = 5;
          if (nx > 0.58 || nz < -0.65 || y < -1.5) c = 2;
          put3(x, y, z, c);
        }
      }
    }

    // Yellow scalloped bezel frame on front face (+Y = 7.0)
    for (let z = 17; z <= 35; z += 0.55) {
      for (let x = -11.5; x <= 11.5; x += 0.55) {
        const scEdge = (Math.abs(x) > 10 || z < 18.5 || z > 33.5) && (((Math.round(x) + Math.round(z)) & 1) === 0);
        if (scEdge) continue;
        put3(x, 7.1, z, z > 33.5 || x < -10 ? 15 : z < 18.5 || x > 10 ? 13 : 14);
      }
    }

    // Recessed olive-green monochrome LCD screen
    for (let z = 19.5; z <= 32.5; z += 0.55) {
      for (let x = -9; x <= 9; x += 0.55) {
        let c = 11;
        if (z > 31.8 || x < -8.2) c = 10;
        if (Math.abs(z - 21.5) < 0.45 && (Math.round(x + 9) % 2 === 0)) c = 10;
        // Bouncy monochrome pixel critter!
        const lx = x - critterX, lz = z - (24.5 + hop);
        if (Math.abs(lx) <= 2.6 && Math.abs(lz) <= 2.1) {
          c = 12;
          if (Math.abs(Math.abs(lx) - 1.2) < 0.6 && Math.abs(lz - 0.6) < 0.6) c = 11;
        }
        if (Math.abs(Math.abs(lx) - 1.8) < 0.6 && lz > 2.0 && lz < 3.2) c = 12;
        if (Math.abs(Math.abs(lx) - 1.6) < 0.6 && lz < -2.0 && lz > -3.1) c = 12;
        if (hop >= 2.5 && Math.abs(x - (critterX + 5)) < 1.2 && Math.abs(z - 29.5) < 1.2) c = 12;
        put3(x, 7.2, z, c);
      }
    }

    // Three protruding round buttons below screen lighting sequentially!
    const btns = [[-7.2, 11.2], [0, 9.5], [7.2, 11.2]];
    for (let i = 0; i < 3; i++) {
      const [bx, bz] = btns[i];
      const lit = i === litBtn;
      sphere(bx, 7.4, bz, 2.5, lit ? 9 : 18, lit ? 15 : 17, lit ? 14 : 16);
      if (lit) { put3(bx, 9.0, bz + 2.8, 15); }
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
return digitalpet_iso;
},
function(){
const toypiano_iso = (() => {
  // ミニトイピアノ（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,18,34],
    [118,18,34],[182,30,46],[228,50,62],[255,114,112],[255,194,188],
    [172,180,204],[228,232,246],[252,253,255],[255,255,255],
    [36,38,56],[72,76,104],
    [186,128,20],[250,206,56],[255,244,158]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 60, sc = 0.88;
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
    for (let x = x0; x <= x1; x += 0.55)
      for (let y = y0; y <= y1; y += 0.55) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const activeKey = u < 0.72 ? Math.floor((u / 0.72) * 3) : -1;
    const targetKeys = [1, 3, 5];
    const sheenPos = Math.sin(u * Math.PI * 2) * 20;

    grid.fill(0);
    zbuf.fill(-9999);

    // 4 short sturdy red wooden legs
    for (const [lx, ly] of [[-17, -10], [13.5, -10], [-17, 7], [13.5, 7]]) {
      box(lx, lx + 3.5, ly, ly + 3.5, 0, 7, 4, 3, 2);
    }

    // Main red upright piano cabinet body
    box(-19, 19, -11, 2, 7, 37, 5, 4, 2);
    // Glossy white sheen sweeping across top lid & upper front fallboard
    for (let x = -18.5; x <= 18.5; x += 0.55) {
      for (let y = -10.5; y <= 1.5; y += 0.55) {
        const d = Math.abs((x + y * 0.7) - sheenPos);
        if (d < 2.6) put3(x, y, 37.2, 10);
        else if (d < 5.0) put3(x, y, 37.2, 6);
      }
      for (let z = 21; z <= 35; z += 0.55) {
        const d = Math.abs((x + (z - 28) * 0.8) - sheenPos);
        if (d < 2.2) put3(x, 2.2, z, 6);
      }
    }
    // Golden trim piping strip & emblem on upper front panel
    box(-17, 17, 2.0, 2.6, 20.5, 22.0, 15, 14, 13);
    box(-4, 4, 2.0, 2.7, 27, 31, 15, 14, 13);
    put3(-1.5, 2.8, 29.5, 10);

    // Projecting keyboard bed frame + side red cheek wings
    box(-20, 20, -1, 12.5, 7, 13, 5, 4, 2);
    box(-20, -17.5, 2, 12.5, 13, 20, 5, 4, 2);
    box(17.5, 20, 2, 12.5, 13, 20, 5, 4, 2);

    // 8 white mini keys (3 pressing down sequentially left to right!)
    const keyW = 3.8, gap = 0.55, xStart = -16.8;
    for (let k = 0; k < 8; k++) {
      const x0 = xStart + k * (keyW + gap);
      const isDown = activeKey >= 0 && k === targetKeys[activeKey];
      const dz = isDown ? -1.8 : 0;
      box(x0, x0 + keyW, 2.3, 11.4, 13.0, 16.5 + dz, isDown ? 8 : 10, isDown ? 7 : 8, 7);
    }
    // 5 glossy black sharp keys resting between white keys
    for (const s of [0, 1, 3, 4, 5]) {
      const sx = xStart + s * (keyW + gap) + keyW * 0.65;
      box(sx, sx + 2.4, 2.3, 7.2, 16.5, 19.0, 12, 11, 11);
      put3(sx + 0.6, 3.8, 19.1, 7);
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
return toypiano_iso;
},
function(){
const bouncyball_iso = (() => {
  // マーブルゴムボール（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,22,42],
    [34,116,178],[74,180,238],[144,224,255],[214,246,255],[255,255,255],
    [164,28,48],[236,56,74],[255,126,130],
    [194,134,18],[252,212,54],[255,246,162]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 56;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let cz, rXY, rZ;
    const r0 = 15.5;
    if (u < 0.14) {
      const k = Math.sin((u / 0.14) * Math.PI);
      rXY = r0 + k * 3.2;
      rZ = r0 - k * 3.6;
      cz = rZ + 1.0;
    } else {
      const k = (u - 0.14) / 0.86;
      const arc = 4 * k * (1 - k);
      const vel = Math.abs(1 - 2 * k);
      rXY = r0 - vel * 1.1;
      rZ = r0 + vel * 1.1;
      cz = r0 + arc * 19.5;
    }
    const swirlRot = u * Math.PI * 2;

    grid.fill(0);
    zbuf.fill(-9999);

    // True 3D translucent sky-blue rubber sphere with internal red & yellow swirling ribbons!
    const step = 0.72;
    for (let dz = -rZ; dz <= rZ; dz += step) {
      const nz = dz / rZ;
      for (let dy = -rXY; dy <= rXY; dy += step) {
        const ny = dy / rXY;
        for (let dx = -rXY; dx <= rXY; dx += step) {
          const nx = dx / rXY;
          const d2 = nx * nx + ny * ny + nz * nz;
          if (d2 > 1.0 || d2 < 0.84) continue;
          const d = Math.sqrt(d2);
          const ang = Math.atan2(ny + nz * 0.5, nx - ny * 0.3) + swirlRot;
          const swirl = ang + Math.hypot(nx - ny, nz) * 3.8;
          const sR = Math.sin(swirl * 2);
          const sY = Math.sin(swirl * 2 + Math.PI);
          let c = 3;
          if (sR > 0.45 && nz < 0.72 && nz > -0.72) {
            c = nz > 0.2 ? 9 : nz < -0.25 ? 7 : 8;
          } else if (sY > 0.45 && nz < 0.72 && nz > -0.72) {
            c = nz > 0.2 ? 12 : nz < -0.25 ? 10 : 11;
          } else {
            if (nz > 0.42 && nx < 0.3) c = 4;
            else if (nz < -0.45 || nx > 0.45) c = 2;
          }
          // Bright glossy top-left reflection arc
          if (nz > 0.48 && nx < -0.05 && ny < 0.25 && Math.hypot(nx + 0.45, ny + 0.25, nz - 0.65) < 0.40) {
            c = Math.hypot(nx + 0.45, ny + 0.25, nz - 0.65) < 0.24 ? 6 : 5;
          }
          put3(dx, dy, cz + dz, c);
        }
      }
    }

    // Subtle motion lines on launch
    if (u > 0.16 && u < 0.34) {
      put3(-10, 6, cz - rZ - 2, 5); put3(-10, 6, cz - rZ - 4, 4);
      put3(10, -6, cz - rZ - 2, 5); put3(10, -6, cz - rZ - 4, 4);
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
return bouncyball_iso;
},
function(){
const clackertoy_iso = (() => {
  // カチカチボール玩具（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,18,36],
    [18,56,144],[36,120,228],[88,180,255],[192,236,255],
    [136,20,38],[220,38,54],[255,102,98],[255,192,184],[255,255,255],
    [184,196,220],[238,244,255],
    [252,216,74]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 46;
  const sc = 0.80;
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
  const sphere = (cx, cy, cz, r) => {
    for (let dz = -r; dz <= r; dz += 0.5)
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5) {
          const d = dx * dx + dy * dy + dz * dz;
          if (d > r * r) continue;
          let c = 7;
          if (dz > r * 0.35 && dx < 0) c = 8;
          if (dz > r * 0.5 && dx < -1.5 && dy < 1) c = 9;
          if (dz > r * 0.62 && dx < -2 && dy < 0.5 && d < r * r * 0.68) c = 10;
          if (dz < -r * 0.4 || dx > r * 0.45) c = 6;
          put3(cx + dx, cy + dy, cz + dz, c);
        }
  };
  const line3 = (x0, y0, z0, x1, y1, z1, c) => {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, z = z0 + (z1 - z0) * f;
      put3(x, y, z, c); put3(x + 0.7, y, z, 11);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.abs(Math.sin(u * Math.PI));
    const minSep = 0.35;
    const theta = minSep + Math.pow(swing, 0.72) * 0.90;
    const len = 25.0, hubZ = 18;
    const lx = -Math.sin(theta) * len, ly = Math.sin(theta) * 5.0;
    const lz = hubZ - Math.cos(theta) * len;
    const rx = Math.sin(theta) * len, ry = -Math.sin(theta) * 5.0;
    const rz = hubZ - Math.cos(theta) * len;
    const clack = theta < 0.44;

    grid.fill(0);
    zbuf.fill(-9999);

    // Taut white strings from blue hub collar to swinging red clacker spheres
    line3(-1.2, 0, hubZ, lx, ly, lz, 12);
    line3(1.2, 0, hubZ, rx, ry, rz, 12);

    // Blue molded finger-ring handle torus at top
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      const rx0 = Math.cos(a) * 6.4, rz0 = 26.5 + Math.sin(a) * 6.4;
      for (let b = 0; b < Math.PI * 2; b += 0.45) {
        const px = rx0 + Math.cos(a) * Math.cos(b) * 1.9;
        const py = Math.sin(b) * 1.9;
        const pz = rz0 + Math.sin(a) * Math.cos(b) * 1.9;
        put3(px, py, pz, pz > 29 ? 5 : pz > 26 ? 4 : pz < 23 ? 2 : 3);
      }
    }
    // Connector hub collar beneath ring
    for (let z = 16; z <= 20.5; z += 0.55)
      for (let x = -3.4; x <= 3.4; x += 0.55)
        for (let y = -2.4; y <= 2.4; y += 0.6)
          put3(x, y, z, z > 19.5 ? 4 : z < 17 ? 2 : 3);

    // Two glossy vivid red clacker spheres
    sphere(lx, ly, lz, 7.6);
    sphere(rx, ry, rz, 7.6);

    // Golden-white impact clack sparks at collision!
    if (clack) {
      const mz = (lz + rz) * 0.5;
      put3(0, 0, mz + 10, 13); put3(0, 0, mz + 11.5, 10);
      put3(-2, 0, mz + 9, 10); put3(2, 0, mz + 9, 10);
      put3(0, 0, mz - 10, 13); put3(0, 0, mz - 11.5, 10);
      put3(-2, 0, mz - 9, 10); put3(2, 0, mz - 9, 10);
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
return clackertoy_iso;
},
function(){
const stackingrings_iso = (() => {
  // 輪積みタワー（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [138,88,46],[198,140,78],[238,190,122],[252,226,168],
    [20,60,148],[42,126,232],[122,202,255],
    [22,110,58],[48,192,88],[146,244,158],
    [168,122,16],[250,214,44],[255,246,160],
    [164,66,18],[248,132,34],[255,204,118],
    [142,22,42],[228,48,60],[255,140,136],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 61, sc = 0.86;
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
  const torus = (cx, cy, cz, Rm, rt, lo, mid, hi) => {
    const uS = Math.max(72, Math.round(Rm * 7));
    const vS = 38;
    for (let i = 0; i < uS; i++) {
      const a = (i / uS) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < vS; j++) {
        const b = (j / vS) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const r = Rm + cb * rt;
        const wx = cx + ca * r, wy = cy + sa * r, wz = cz + sb * rt * 0.85;
        let c = mid;
        if (sb > 0.52 && wx + wy < cx + cy + 3) c = hi;
        else if (sb < -0.35 || (cb > 0.55 && ca > 0.2)) c = lo;
        if (sb > 0.35 && sb < 0.72 && wx < cx - 3 && wy > cy - 2 && cb > 0.2) c = 21;
        put3(wx, wy, wz, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let lift = 0, wobble = 0;
    if (u < 0.22) lift = Math.sin((u / 0.22) * Math.PI * 0.5) * 14.5;
    else if (u < 0.64) {
      lift = 14.5 + Math.sin(((u - 0.22) / 0.42) * Math.PI * 2) * 1.5;
      wobble = Math.sin(((u - 0.22) / 0.42) * Math.PI * 4) * 2.4;
    } else if (u < 0.84) {
      const k = (u - 0.64) / 0.20;
      lift = (1 - k * k) * 14.5;
    } else if (u < 0.92) {
      lift = Math.sin(((u - 0.84) / 0.08) * Math.PI) * 2.2;
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // Circular natural wood base disc
    const baseR = 23.0;
    for (let wy = -baseR; wy <= baseR; wy += 0.6) {
      for (let wx = -baseR; wx <= baseR; wx += 0.6) {
        const d = Math.hypot(wx, wy);
        if (d > baseR) continue;
        if (d > baseR - 1.1) {
          for (let z = 0; z <= 5; z += 0.65) put3(wx, wy, z, z > 3.8 ? 4 : wx > 4 ? 2 : 3);
        }
        put3(wx, wy, 5, wx + wy < -4 ? 5 : 4);
      }
    }

    // 4 stacked glossy torus rings (blue, green, yellow, orange)
    torus(0, 0, 9.2, 16.5, 4.4, 6, 7, 8);
    torus(0, 0, 16.2, 13.8, 4.1, 9, 10, 11);
    torus(0, 0, 22.8, 11.4, 3.8, 12, 13, 14);
    torus(0, 0, 28.8, 9.0, 3.5, 15, 16, 17);

    // Central natural wooden peg sticking out cleanly through the rings
    for (let z = 28; z <= 42; z += 0.55) {
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const wx = Math.cos(a) * 3.6, wy = Math.sin(a) * 3.6;
        put3(wx, wy, z, wx < -1 ? 5 : wx > 1.6 ? 2 : 4);
      }
    }
    for (let r = 0; r <= 3.6; r += 0.6)
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        put3(Math.cos(a) * r, Math.sin(a) * r, 42.5, r < 2.2 ? 5 : 4);

    // Floating / landing top small red torus ring!
    torus(wobble, 0, 34.4 + lift, 6.8, 3.2, 18, 19, 20);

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
return stackingrings_iso;
},
function(){
const shapesorter_iso = (() => {
  // 型はめパズルボックス（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [130,82,42],[184,126,68],[226,174,108],[250,218,158],
    [54,36,28],[84,54,36],
    [136,22,40],[224,46,58],[255,112,108],[255,196,192]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 56, sc = 0.88;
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
  const starTest = (dx, dy, rOuter, rInner) => {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const rLimit = rInner + (rOuter - rInner) * (Math.abs(sect - half) / half);
    return Math.hypot(dx, dy) <= rLimit;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let drop = 0;
    if (u < 0.30) drop = u / 0.30;
    else if (u < 0.55) drop = 1;
    else if (u < 0.85) drop = 1 - (u - 0.55) / 0.30;
    const ease = drop * drop * (3 - 2 * drop);
    const starZ = 44 - ease * 16.5;

    grid.fill(0);
    zbuf.fill(-9999);

    const H = 29, HW = 18;
    // Top wooden face (+Z = H) with recessed 5-point star hole cutout
    for (let x = -HW; x <= HW; x += 0.5) {
      for (let y = -HW; y <= HW; y += 0.5) {
        let c = 5;
        if (Math.abs(x) > HW - 0.8 || Math.abs(y) > HW - 0.8) c = 4;
        else if ((Math.round(x + y) % 9) === 0) c = 4;
        if (starTest(x, y, 9.2, 4.0)) {
          c = starTest(x - 1.2, y - 1.2, 9.2, 4.0) ? 6 : 7;
        }
        put3(x, y, H, c);
      }
    }
    // Front-left wooden face (+Y = HW) with recessed CIRCLE hole cutout
    for (let x = -HW; x <= HW; x += 0.5) {
      for (let z = 0; z <= H; z += 0.5) {
        let c = 4;
        if (x < -HW + 0.8 || z > H - 0.8) c = 5;
        else if (x > HW - 0.8 || z < 0.8) c = 3;
        else if (Math.abs(z - 10) < 0.5 || Math.abs(z - 20) < 0.5) c = 3;
        const d = Math.hypot(x, z - 14.5);
        if (d <= 6.2) c = Math.hypot(x - 1.4, z - 15.8) <= 5.6 ? 6 : 7;
        put3(x, HW, z, c);
      }
    }
    // Front-right wooden face (+X = HW) with recessed TRIANGLE hole cutout
    for (let y = -HW; y <= HW; y += 0.5) {
      for (let z = 0; z <= H; z += 0.5) {
        let c = 3;
        if (y > HW - 0.8 || z > H - 0.8) c = 4;
        else if (y < -HW + 0.8 || z < 0.8) c = 2;
        else if (Math.abs(z - 10) < 0.5 || Math.abs(z - 20) < 0.5) c = 2;
        const ly = z - 14.5;
        if (ly >= -5.5 && ly <= 6.5 && Math.abs(y) <= (6.5 - ly) * 0.58) {
          c = (y < 3 && ly < 4) ? 6 : 7;
        }
        put3(HW, y, z, c);
      }
    }

    // Chunky bevelled red 3D wooden star block hovering above -> clicking cleanly into top hole!
    const thickness = 5.5;
    for (let z = Math.max(H - 1.0, starZ); z <= starZ + thickness; z += 0.55) {
      const isTop = z >= starZ + thickness - 0.6;
      for (let y = -9.5; y <= 9.5; y += 0.5) {
        for (let x = -9.5; x <= 9.5; x += 0.5) {
          if (!starTest(x, y, 8.8, 3.8)) continue;
          if (!isTop && starTest(x, y, 7.6, 3.0)) continue;
          let c = isTop ? (x + y < -3 ? 10 : x + y > 4 ? 8 : 9) : (x > 2 || y > 2 ? 8 : 9);
          if (isTop && Math.hypot(x + 1.5, y + 1.5) < 1.3) c = 11;
          put3(x, y, z, c);
        }
      }
    }
    if (ease > 0.92 && (t % 6) < 3) {
      put3(-10, -2, H + 5, 11); put3(10, 2, H + 5, 11); put3(0, -10, H + 6, 11);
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
return shapesorter_iso;
},
function(){
const beadcoaster_iso = (() => {
  // ルーピングビーズ玩具（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [136,88,46],[196,138,78],[236,188,120],[252,226,168],
    [136,24,42],[222,46,58],[255,118,112],
    [18,58,148],[42,126,232],[118,200,255],
    [172,122,16],[250,210,48],[255,248,162],
    [22,110,58],[48,196,88],[156,246,162],
    [176,72,112],[242,128,170],[255,204,222]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 59, sc = 0.86;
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
  const sphere = (cx, cy, cz, r, lo, mid, hi) => {
    for (let dz = -r; dz <= r; dz += 0.55)
      for (let dy = -r; dy <= r; dy += 0.55)
        for (let dx = -r; dx <= r; dx += 0.55) {
          const d = dx * dx + dy * dy + dz * dz;
          if (d > r * r) continue;
          const c = (dz > r * 0.35 && dx < 0) ? hi : (dz < -r * 0.3 || dx > r * 0.45) ? lo : mid;
          put3(cx + dx, cy + dy, cz + dz, c);
        }
  };
  const redPt = f => [-16 + f * 32, -8 + Math.sin(f * Math.PI * 2) * 5, 5 + Math.sin(f * Math.PI) * 28 + Math.sin(f * Math.PI * 3) * 7.5];
  const bluePt = f => [-9 + Math.cos(f * Math.PI * 2) * 5, -16 + f * 32, 5 + Math.sin(f * Math.PI) * 20 - Math.cos(f * Math.PI * 3 - 0.6) * 7.5];
  const drawWire = (ptFn, lo, mid, hi) => {
    for (let i = 0; i <= 140; i++) {
      const [x, y, z] = ptFn(i / 140);
      sphere(x, y, z, 1.5, lo, mid, hi);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const yPos = 0.16 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.68;
    const gPos = 0.84 - (Math.sin(u * Math.PI * 2 + 0.8) * 0.5 + 0.5) * 0.68;
    const pPos = 0.25 + (Math.sin(u * Math.PI * 2 + 2.0) * 0.5 + 0.5) * 0.50;

    grid.fill(0);
    zbuf.fill(-9999);

    // Round natural wood base plate
    const R = 23.0;
    for (let wy = -R; wy <= R; wy += 0.6) {
      for (let wx = -R; wx <= R; wx += 0.6) {
        const d = Math.hypot(wx, wy);
        if (d > R) continue;
        if (d > R - 1.1) {
          for (let z = 0; z <= 5; z += 0.65) put3(wx, wy, z, z > 3.8 ? 4 : wx > 4 ? 2 : 3);
        }
        put3(wx, wy, 5, wx + wy < -4 ? 5 : 4);
      }
    }

    // Two 3D looping wavy wires + brass anchor pegs
    drawWire(redPt, 6, 7, 8);
    drawWire(bluePt, 9, 10, 11);
    for (const pt of [redPt(0), redPt(1), bluePt(0), bluePt(1)]) sphere(pt[0], pt[1], pt[2], 2.1, 12, 13, 14);

    // Sliding colorful glossy wooden beads!
    const [yx, yy, yz] = redPt(yPos);
    const [px1, py1, pz1] = redPt(pPos);
    const [gx, gy, gz] = bluePt(gPos);
    const [bx, by, bz] = bluePt(0.10);
    sphere(px1, py1, pz1, 3.6, 18, 19, 20);
    sphere(yx, yy, yz, 4.2, 12, 13, 14);
    sphere(gx, gy, gz, 4.2, 15, 16, 17);
    sphere(bx, by, bz, 3.6, 12, 13, 14);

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
return beadcoaster_iso;
}
]);
