window.pixelBatch("3611-iso",[
function(){
const marionette_iso = (() => {
  // 操り人形（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,18,36],
    [88,48,30],[146,84,48],[204,138,82],[242,196,136],
    [136,24,42],[218,44,58],[255,112,108],
    [22,56,136],[44,114,224],[108,184,252],
    [176,120,18],[248,196,46],[255,242,152],
    [176,168,188],[236,232,246],[255,255,255],
    [214,158,118],[246,204,164]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 62;
  const sc = 0.84;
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
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, c);
    }
  };
  const sphere = (cx, cy, cz, r, cHi, cMid, cLo) => {
    for (let dz = -r; dz <= r; dz += 0.6)
      for (let dy = -r; dy <= r; dy += 0.6)
        for (let dx = -r; dx <= r; dx += 0.6) {
          const d = dx * dx + dy * dy + dz * dz;
          if (d > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.35 && dx < 0 ? cHi : dz < -r * 0.35 || dy > r * 0.4 ? cLo : cMid);
        }
  };
  const limb = (x0, y0, z0, x1, y1, z1, r, cHi, cMid, cLo) => {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      sphere(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, r, cHi, cMid, cLo);
    }
  };
  const bar = (x0, y0, z0, x1, y1, z1) => {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, z = z0 + (z1 - z0) * f;
      for (let dz = -1.2; dz <= 1.2; dz += 0.6)
        for (let dw = -1.2; dw <= 1.2; dw += 0.6)
          put3(x + dw * 0.4, y + dw * 0.4, z + dz, dz > 0.6 ? 5 : dz < -0.6 ? 2 : 4);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * Math.PI * 2);
    const bob = Math.sin(u * Math.PI * 4) * 1.2;
    const tilt = sway * 0.14;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const barZ = 51;
    const bp = (lx, ly) => [lx * ct, ly, barZ + lx * st];

    const [hlX, hlY, hlZ] = bp(-15, 0);
    const [hrX, hrY, hrZ] = bp(15, 0);
    const [flX, flY, flZ] = bp(0, -10);
    const [frX, frY, frZ] = bp(0, 10);

    const pX = sway * 1.6;
    const hZ = 29 + bob;
    const lHandLift = Math.max(-3, Math.min(6, -sway * 5.5));
    const rHandLift = Math.max(-3, Math.min(6, sway * 5.5));
    const lLegLift = Math.max(-2, Math.min(6, sway * 5.0));
    const rLegLift = Math.max(-2, Math.min(6, -sway * 5.0));

    const lHand = [pX - 11, 4, 18 + lHandLift + bob];
    const rHand = [pX + 11, 4, 18 + rHandLift + bob];
    const lKnee = [pX - 5, 4, 9 + lLegLift + bob];
    const rKnee = [pX + 5, 4, 9 + rLegLift + bob];

    grid.fill(0);
    zbuf.fill(-9999);

    // Taut pale strings from wooden cross down to hands, knees, head
    line3(hlX, hlY, hlZ, lHand[0], lHand[1], lHand[2], 16);
    line3(hrX, hrY, hrZ, rHand[0], rHand[1], rHand[2], 16);
    line3(flX, flY, flZ, lKnee[0], lKnee[1], lKnee[2], 15);
    line3(frX, frY, frZ, rKnee[0], rKnee[1], rKnee[2], 15);
    line3(0, 0, barZ, pX, 0, hZ + 4, 16);

    // 3D isometric wooden cross controller bar
    bar(hlX, hlY, hlZ, hrX, hrY, hrZ);
    bar(flX, flY, flZ, frX, frY, frZ);
    sphere(0, 0, barZ + 0.8, 2.0, 14, 13, 12);
    put3(hlX, hlY, hlZ, 14); put3(hrX, hrY, hrZ, 14);

    // Legs (left blue, right red) with opposite shoes
    limb(pX - 3.5, 0, 14 + bob, lKnee[0], lKnee[1], lKnee[2], 2.0, 11, 10, 9);
    limb(lKnee[0], lKnee[1], lKnee[2], lKnee[0] - 1, lKnee[1] + 2, lKnee[2] - 6, 1.9, 11, 10, 9);
    sphere(lKnee[0] - 2.5, lKnee[1] + 3.5, lKnee[2] - 6.5, 2.1, 8, 7, 6);
    put3(lKnee[0] - 3.8, lKnee[1] + 4.5, lKnee[2] - 6.5, 13);

    limb(pX + 3.5, 0, 14 + bob, rKnee[0], rKnee[1], rKnee[2], 2.0, 8, 7, 6);
    limb(rKnee[0], rKnee[1], rKnee[2], rKnee[0] + 1, rKnee[1] + 2, rKnee[2] - 6, 1.9, 8, 7, 6);
    sphere(rKnee[0] + 2.5, rKnee[1] + 3.5, rKnee[2] - 6.5, 2.1, 11, 10, 9);
    put3(rKnee[0] + 3.8, rKnee[1] + 4.5, rKnee[2] - 6.5, 13);

    // Arms (left red, right blue)
    limb(pX - 5.5, 0, 22 + bob, lHand[0], lHand[1], lHand[2], 1.8, 8, 7, 6);
    sphere(lHand[0], lHand[1], lHand[2], 1.9, 17, 19, 18);
    limb(pX + 5.5, 0, 22 + bob, rHand[0], rHand[1], rHand[2], 1.8, 11, 10, 9);
    sphere(rHand[0], rHand[1], rHand[2], 1.9, 17, 19, 18);

    // Harlequin red & blue diamond tunic torso (3D tapered cylinder)
    for (let z = 13; z <= 24; z += 0.5) {
      const f = (z - 13) / 11;
      const rx = 6.2 - f * 1.4, ry = 4.6 - f * 0.8;
      for (let a = 0; a < Math.PI * 2; a += 0.22) {
        const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
        const checker = (lx > 0 ? 1 : 0) + ((Math.floor((z - 13) / 3.5)) & 1);
        let c = z < 14.2 ? 13 : (checker & 1) ? (ly > 0 ? 10 : 9) : (ly > 0 ? 7 : 6);
        if (z > 22.8) c = (checker & 1) ? 11 : 8;
        put3(pX + lx, ly, z + bob, c);
      }
    }
    // Gold buttons
    put3(pX, 4.6, 19.5 + bob, 14);
    put3(pX, 4.6, 16.5 + bob, 14);

    // White scalloped jester ruff collar
    for (let a = 0; a < Math.PI * 2; a += 0.22) {
      const sc = 5.4 + Math.sin(a * 6) * 1.1;
      put3(pX + Math.cos(a) * sc, Math.sin(a) * sc * 0.8, 24.5 + bob, 17);
      put3(pX + Math.cos(a) * sc, Math.sin(a) * sc * 0.8, 23.6 + bob, 15);
    }

    // Round wooden painted head
    sphere(pX, 0, hZ, 4.8, 19, 19, 18);
    // Cute eyes, cheeks & smile facing front (+Y)
    put3(pX - 1.6, 4.7, hZ + 0.3, 1); put3(pX + 1.6, 4.7, hZ + 0.3, 1);
    put3(pX - 2.6, 4.5, hZ - 1.2, 8); put3(pX + 2.6, 4.5, hZ - 1.2, 8);
    put3(pX - 0.8, 4.7, hZ - 2.0, 6); put3(pX, 4.7, hZ - 2.2, 6); put3(pX + 0.8, 4.7, hZ - 2.0, 6);

    // Twin-horned red & blue jester cap with golden bells
    limb(pX - 2, 0, hZ + 4, pX - 9, 0, hZ + 6.5, 2.0, 8, 7, 6);
    sphere(pX - 9.8, 0, hZ + 5.8, 1.8, 14, 13, 12);
    limb(pX + 2, 0, hZ + 4, pX + 9, 0, hZ + 6.5, 2.0, 11, 10, 9);
    sphere(pX + 9.8, 0, hZ + 5.8, 1.8, 14, 13, 12);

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
return marionette_iso;
},
function(){
const handpuppet_iso = (() => {
  // パペット人形（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,24,34],
    [40,94,38],[88,168,54],[144,218,78],[204,246,144],
    [126,24,42],[216,46,60],[255,118,124],
    [224,116,40],[255,186,68],[255,238,144],
    [194,200,218],[242,246,255],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 38, oy = 52;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 1.12);
    const sy = Math.round(oy + (X + Y) * 0.56 - Z * 1.12);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const sphere = (cx, cy, cz, r, fn) => {
    for (let dz = -r; dz <= r; dz += 0.55)
      for (let dy = -r; dy <= r; dy += 0.55)
        for (let dx = -r; dx <= r; dx += 0.55) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, fn(dx, dy, dz));
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const uShift = (u + 0.11) % 1;
    let open = 0;
    if (uShift < 0.24) open = Math.sin((uShift / 0.24) * Math.PI);
    else if (uShift >= 0.34 && uShift < 0.58) open = Math.sin(((uShift - 0.34) / 0.24) * Math.PI);
    else open = 0.20 + 0.10 * Math.sin(u * Math.PI * 2);

    const upperAng = open * 0.30;
    const lowerAng = -open * 0.38;
    const finWig = Math.sin(u * Math.PI * 8) * 1.2;

    grid.fill(0);
    zbuf.fill(-9999);

    // Cloth puppet cuff body (vertical hollow felt cylinder)
    for (let z = -12; z <= 14; z += 0.45) {
      const f = (z + 12) / 26;
      const rx = 10.5 - f * 1.5, ry = 8.5 - f * 1.0;
      for (let a = 0; a < Math.PI * 2; a += 0.09) {
        const x = -10 + Math.cos(a) * rx, y = Math.sin(a) * ry;
        let c = y > 3 ? 3 : x < -14 ? 4 : 2;
        if (z < -9 && z > -10.5 && (Math.floor(a * 4) & 1) === 0) c = 10;
        if (Math.abs(z + 2) < 0.6 || Math.abs(z - 4) < 0.6) c = 2;
        put3(x, y, z, c);
      }
    }

    // 3 wiggling orange-yellow felt triangular dorsal fins along back
    const fins = [[-19, 12, 0], [-20, 3, 1], [-21, -6, -1]];
    for (const [fx, fz, ph] of fins) {
      const wz = fz + finWig * (ph === 0 ? 1 : ph);
      for (let i = 0; i <= 7; i += 0.5) {
        const hw = Math.max(0.5, 3.8 - i * 0.5);
        for (let dz = -hw; dz <= hw; dz += 0.5)
          for (let dy = -1.1; dy <= 1.1; dy += 0.6)
            put3(fx - i, dy, wz + dz, dz > 0 ? 11 : dz < -1 ? 9 : 10);
      }
    }

    const px0 = -5, pz0 = 12;
    const cu = Math.cos(upperAng), su = Math.sin(upperAng);
    const cl = Math.cos(lowerAng), sl = Math.sin(lowerAng);
    const rotU = (lx, ly, lz, c) => put3(px0 + lx * cu - lz * su, ly, pz0 + lx * su + lz * cu, c);
    const rotL = (lx, ly, lz, c) => put3(px0 + lx * cl - lz * sl, ly, pz0 + lx * sl + lz * cl, c);

    // Lower hinged jaw with pink tongue & red inner mouth + white teeth
    for (let lx = -2; lx <= 24; lx += 0.6) {
      const hw = 7.5 - Math.max(0, lx - 12) * 0.3;
      for (let ly = -hw; ly <= hw; ly += 0.6) {
        const inner = Math.abs(ly) < hw - 1.5 && lx < 22;
        const tongue = inner && lx > 4 && lx < 16 && Math.abs(ly) < 4.2;
        // Top inner mouth floor
        rotL(lx, ly, -0.5, tongue ? (lx < 12 ? 8 : 7) : inner ? 6 : 3);
        // Side/bottom jaw green plush shell
        if (Math.abs(ly) > hw - 1.1 || lx > 23) {
          for (let lz = -5.5; lz <= -0.5; lz += 0.6)
            rotL(lx, ly, lz, lz < -4.2 ? 2 : ly > 0 ? 3 : 2);
        }
        // Lower chin fill
        if (lx % 1.2 < 0.7) rotL(lx, ly, -5.5, 2);
      }
    }
    // Lower zigzag white teeth along both rims
    for (const sy of [-5.8, 5.8]) {
      for (let k = 0; k < 4; k++) {
        const bx = 5 + k * 4.5;
        for (let tx = -1.2; tx <= 1.2; tx += 0.5)
          for (let tz = 0; tz <= 3.0 - Math.abs(tx) * 1.4; tz += 0.5)
            rotL(bx + tx, sy, tz, tz > 1.8 ? 14 : 13);
      }
    }

    // Upper hinged snout & skull
    for (let lx = -10; lx <= 26; lx += 0.6) {
      const hw = lx > 18 ? 7.8 - (lx - 18) * 0.45 : 8.2;
      const topH = lx < -4 ? 8.5 : lx < 12 ? 9.5 : 8.5 - (lx - 12) * 0.22;
      for (let ly = -hw; ly <= hw; ly += 0.6) {
        const arch = topH * Math.sqrt(Math.max(0.05, 1 - (ly / (hw + 0.8)) * (ly / (hw + 0.8))));
        // Upper roof inside mouth
        if (Math.abs(ly) < hw - 1.3 && lx > 0 && lx < 24) rotU(lx, ly, 0.5, 6);
        // Top curved surface
        let cTop = arch > 7 ? 5 : ly > 3 ? 3 : 4;
        if (lx > 18 && lx < 21 && Math.abs(Math.abs(ly) - 3.0) < 1.0) cTop = 2;
        rotU(lx, ly, arch, cTop);
        // Outer cheek side walls
        if (Math.abs(ly) > hw - 1.0 || lx > 25 || lx < -9.2) {
          for (let lz = 0.5; lz <= arch; lz += 0.6) {
            let c = lz > arch - 1.5 ? 4 : lz < 2 ? 2 : 3;
            if (lx > -2 && lx < 3 && lz > 2.5 && lz < 5.0 && ly > 0) c = 8;
            rotU(lx, ly, lz, c);
          }
        }
      }
    }
    // Upper zigzag white teeth
    for (const sy of [-6.4, 6.4]) {
      for (let k = 0; k < 4; k++) {
        const bx = 5 + k * 5;
        for (let tx = -1.3; tx <= 1.3; tx += 0.5)
          for (let tz = 0; tz <= 3.6 - Math.abs(tx) * 1.6; tz += 0.5)
            rotU(bx + tx, sy, -tz, tz > 2.0 ? 14 : 13);
      }
    }

    // Two big round cartoon cloth eyes perched on top of snout
    for (const [ex, ey] of [[3, -4.4], [5, 4.4]]) {
      const ewx = px0 + ex * cu - 10.5 * su;
      const ewz = pz0 + ex * su + 10.5 * cu;
      sphere(ewx, ey, ewz, 4.2, (dx, dy, dz) => {
        if (dx > 2.2 && Math.hypot(dy, dz) < 2.2) return (dy < -0.5 && dz > 0.5) ? 14 : 1;
        return dz < -1.5 ? 12 : 14;
      });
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
return handpuppet_iso;
},
function(){
const actionfigure_iso = (() => {
  // 可動ヒーローフィギュア（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,34],
    [126,22,40],[214,38,52],[255,96,96],[255,180,174],
    [68,78,108],[124,138,168],[194,206,228],[248,252,255],
    [20,88,168],[52,172,248],[184,242,255],
    [186,126,18],[252,206,52],[255,248,172],
    [38,40,56]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 65;
  const sc = 0.85;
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
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.35 && dx < 0 ? cHi : dz < -r * 0.3 || dx > r * 0.4 ? cLo : cMid);
        }
  };
  const caps = (x0, y0, z0, x1, y1, z1, r, cHi, cMid, cLo) => {
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      sphere(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, r, cHi, cMid, cLo);
    }
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight) => {
    for (let x = x0; x <= x1; x += 0.55)
      for (let y = y0; y <= y1; y += 0.55) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x, y1, z, cLeft);
    for (let y = y0; y <= y1; y += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let raise = 0;
    if (u < 0.25) raise = u / 0.25;
    else if (u < 0.58) raise = 1;
    else if (u < 0.85) raise = 1 - (u - 0.58) / 0.27;
    const ease = raise * raise * (3 - 2 * raise);
    const gemFlash = (t >= 16 && t <= 26) ? Math.sin(((t - 16) / 10) * Math.PI) : 0;

    grid.fill(0);
    zbuf.fill(-9999);

    // Facing down-left (+Y front!) so torso, chest gem, belt & raised arm look epic in iso!
    // Left & right legs + chunky red boots + silver knee ball joints
    box(-7.5, -2.5, -2, 5.5, 0, 3.8, 4, 3, 2);
    caps(-5, 0, 4, -5.5, 0, 12, 3.0, 9, 7, 6);
    sphere(-5.5, 0.8, 12.8, 2.8, 8, 7, 16);
    caps(-5.5, 0, 14, -4.5, 0, 22, 3.1, 4, 3, 2);

    box(2.5, 7.5, -2, 5.5, 0, 3.8, 4, 3, 2);
    caps(5, 0, 4, 5.5, 0, 12, 3.0, 9, 7, 6);
    sphere(5.5, 0.8, 12.8, 2.8, 8, 7, 16);
    caps(5.5, 0, 14, 4.5, 0, 22, 3.1, 4, 3, 2);

    // Pelvis + side joint pins + gold/silver hero belt
    box(-7, 7, -4, 4, 21, 26, 4, 3, 2);
    sphere(-7.5, 0, 23, 2.2, 7, 16, 16);
    sphere(7.5, 0, 23, 2.2, 7, 16, 16);
    box(-8, 8, -4.5, 4.8, 25.5, 29, 8, 7, 6);
    box(-3.2, 3.2, 3.5, 5.6, 25.2, 29.8, 15, 14, 13);
    put3(-0.6, 5.7, 27.5, 11); put3(0.6, 5.7, 27.5, 11);

    // Red torso + sculpted silver chest armor plate
    box(-8, 8, -5, 5, 29, 43, 4, 3, 2);
    box(-7.5, 7.5, -3.5, 5.8, 32, 42.5, 9, 8, 7);
    // Glowing cyan central chest gem + flash rays!
    sphere(0, 6.2, 37.5, 2.7, gemFlash > 0.45 ? 12 : 11, gemFlash > 0.45 ? 9 : 11, 10);
    if (gemFlash > 0.25) {
      const ray = gemFlash > 0.7 ? 5 : 3;
      for (let i = 1; i <= ray; i++) {
        const gc = i === 1 ? 9 : 12;
        put3(-i, 7.2, 37.5, gc); put3(i, 7.2, 37.5, gc);
        put3(0, 7.2, 37.5 + i, gc); put3(0, 7.2, 37.5 - i, gc);
      }
    }

    // Left arm (relaxed resting pose, +X)
    sphere(10.5, 0, 41, 3.6, 9, 8, 6);
    caps(11, 0, 39, 13, 0, 31, 2.6, 4, 3, 2);
    sphere(13, 0, 31, 2.4, 7, 16, 16);
    caps(13, 0, 30, 14, 1.5, 23, 2.6, 9, 8, 6);
    sphere(14, 2, 22, 2.4, 5, 3, 2);

    // Hero's RIGHT arm (-X side) bending sharply upward from elbow!
    sphere(-10.5, 0, 41, 3.6, 9, 8, 6);
    const eX = -13 - ease * 3.0;
    const eZ = 31 + ease * 5.0;
    caps(-11, 0, 39, eX, 0, eZ, 2.6, 4, 3, 2);
    sphere(eX, 0, eZ, 2.4, 7, 16, 16);
    const hX = eX - ease * 2.0;
    const hY = ease * 3.5;
    const hZ = eZ - 8 + ease * 19.5;
    caps(eX, 0, eZ, hX, hY, hZ, 2.7, 9, 8, 6);
    sphere(hX, hY, hZ + (ease > 0.5 ? 1.5 : -1.0), 2.8, 5, 3, 2);

    // Neck + helmeted retro hero head + glowing cyan visor + crest fin
    caps(0, 0, 42.5, 0, 0, 46, 2.5, 3, 2, 2);
    sphere(0, 0, 51, 6.2, 5, 3, 2);
    // Silver ear pods
    sphere(-6.2, 0, 50.5, 1.8, 9, 8, 7);
    sphere(6.2, 0, 50.5, 1.8, 9, 7, 6);
    // Glowing cyan visor eyes across front (+Y)
    box(-4.2, 4.2, 4.4, 6.6, 49.5, 52.5, 12, 11, 16);
    put3(-2, 6.7, 51.5, 9); put3(2, 6.7, 51.2, 12);
    // Silver & gold helmet crest fin
    box(-1.2, 1.2, -5.5, 4.5, 55.5, 61.5, 9, 8, 6);
    box(-1.2, 1.2, 2.5, 5.2, 56.5, 59.5, 15, 14, 13);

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
return actionfigure_iso;
},
function(){
const windupduck_iso = (() => {
  // ぜんまいアヒル（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [172,110,16],[238,176,26],[255,218,56],[255,246,158],
    [156,54,18],[236,104,28],[255,168,78],[255,222,158],
    [108,120,148],[174,188,214],[232,240,255],[255,255,255],
    [224,94,116]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 41, oy = 56;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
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
    const rockZ = Math.sin(u * Math.PI * 4) * 1.4;
    const footStep = Math.sin(u * Math.PI * 4);
    const keyAng = u * Math.PI * 4;
    const ck = Math.cos(keyAng), sk = Math.sin(keyAng);

    grid.fill(0);
    zbuf.fill(-9999);

    // Two orange webbed feet paddling alternately underneath
    for (const [fy, lift] of [[-5.5, -footStep * 3.0], [5.5, footStep * 3.0]]) {
      const fz = 2 + Math.max(0, lift);
      for (let z = fz; z <= fz + 4.5; z += 0.6)
        put3(1, fy, z, z > fz + 2 ? 7 : 6);
      for (let dx = -3; dx <= 7; dx += 0.55) {
        const hw = dx > 1 ? 3.8 : 2.5;
        for (let dy = -hw; dy <= hw; dy += 0.55) {
          put3(1 + dx, fy + dy, fz + 1.2, dx > 4 ? 9 : 8);
          put3(1 + dx, fy + dy, fz, 6);
        }
      }
    }

    // Silver butterfly wind-up key protruding from back (-X), rotating in 3D!
    for (let x = -20; x <= -11; x += 0.6) {
      put3(x, 0, 18 + rockZ, 12);
      put3(x, 0, 17 + rockZ, 10);
      put3(x, 0.7, 17.5 + rockZ, 11);
    }
    for (const side of [-1, 1]) {
      for (let a = 0; a < Math.PI * 2; a += 0.2) {
        const r = 4.6;
        const lv = side * 5.2 + Math.sin(a) * r;
        const lu = Math.cos(a) * 3.4;
        const ky = lu * ck - lv * sk;
        const kz = lu * sk + lv * ck;
        put3(-20.5, ky, 17.8 + rockZ + kz, kz > 2 ? 13 : kz < -2 ? 10 : 12);
        put3(-20.5, ky + 0.6, 17.8 + rockZ + kz, 11);
      }
    }
    ellip(-20.5, 0, 17.8 + rockZ, 1.8, 1.8, 1.8, (dx, dy, dz) => dz > 0 ? 13 : 11);

    // Chubby rounded yellow duck body
    ellip(0, 0, 14 + rockZ, 13, 10.5, 10, (dx, dy, dz) => {
      if (dz > 5 && dx < 4) return 5;
      if (dz < -4 || dx > 9) return 2;
      if (dz < -1) return 3;
      return 4;
    });
    // Pert tail tip
    ellip(-12, 0, 19 + rockZ, 5, 4, 4, (dx, dy, dz) => dz > 1.5 ? 5 : dz < -1 ? 2 : 4);

    // Side rounded wings (left & right)
    const wingBob = Math.sin(u * Math.PI * 4 + 0.8) * 1.2;
    for (const sy of [-10.0, 10.0]) {
      ellip(-1, sy, 14.5 + rockZ + wingBob, 6.5, 2.5, 4.8, (dx, dy, dz) => {
        if (dz > 2.2) return 5;
        if (dz < -2.2) return 2;
        return 4;
      });
    }

    // Rounded head positioned forward (+X)
    const hx = 6, hz = 29 + rockZ;
    ellip(hx, 0, hz, 9.5, 9.0, 9.2, (dx, dy, dz) => {
      if (dz > 5.5 && dx < 3 && dy < 2) return 13;
      if (dz > 4 && dx < 4) return 5;
      if (dz < -4.5 || dx > 7) return 2;
      if (dz < -1.5) return 3;
      return 4;
    });

    // Cute orange duck bill projecting forward (+X)
    for (let dx = 7; dx <= 16; dx += 0.5) {
      const f = (dx - 7) / 9;
      const hw = 4.6 * (1 - f * 0.25);
      for (let dy = -hw; dy <= hw; dy += 0.5) {
        put3(hx + dx, dy, hz + 0.5, f > 0.7 ? 9 : 8);
        put3(hx + dx, dy, hz - 1.2, 6);
        put3(hx + dx, dy, hz - 2.6, 7);
      }
    }

    // Big shiny round black eyes + rosy cheeks
    for (const sy of [-7.8, 7.8]) {
      ellip(hx + 4.5, sy, hz + 1.5, 1.8, 1.2, 2.0, (dx, dy, dz) => (dx > 0 && dz > 0.8) ? 13 : 1);
      put3(hx + 2.5, sy * 1.05, hz - 2.2, 14);
      put3(hx + 3.5, sy * 1.05, hz - 2.2, 14);
    }

    if (t % 3 === 0) { put3(-24, -4, 24 + rockZ, 13); put3(-24, 4, 12 + rockZ, 12); }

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
return windupduck_iso;
},
function(){
const windupmouse_iso = (() => {
  // ぜんまいネズミ（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,20,34],
    [88,92,114],[136,142,166],[184,192,216],[228,234,248],
    [164,66,94],[234,116,152],[255,180,204],[255,224,234],
    [104,116,144],[170,184,212],[232,240,255],[255,255,255],
    [40,42,58]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 41, oy = 46;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 0.92);
    const sy = Math.round(oy + (X + Y) * 0.46 - Z * 0.92);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const sphere = (cx, cy, cz, r, fn) => {
    for (let dz = -r; dz <= r; dz += 0.55)
      for (let dy = -r; dy <= r; dy += 0.55)
        for (let dx = -r; dx <= r; dx += 0.55) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, fn(dx, dy, dz));
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const jit = Math.sin(u * Math.PI * 8) * 1.2;
    const earBob = Math.sin(u * Math.PI * 6) * 1.5;
    const tailW = Math.sin(u * Math.PI * 4) * 5.0;
    const keyAng = u * Math.PI * 4;
    const ck = Math.cos(keyAng), sk = Math.sin(keyAng);

    grid.fill(0);
    zbuf.fill(-9999);

    // Long curved pink rubber mouse tail wagging behind (-X)
    for (let i = 0; i <= 20; i++) {
      const f = i / 20;
      const tx = -13 - f * 16;
      const ty = tailW * f * f;
      const tz = 4 + Math.sin(f * Math.PI * 1.2) * 5 + jit;
      sphere(tx, ty, tz, 1.4, (dx, dy, dz) => dz > 0.5 ? 8 : dz < -0.5 ? 6 : 7);
    }

    // Small hidden plastic wheels underneath mouse belly
    const wRot = t % 2;
    for (const [wx, wy] of [[-7, -7], [-7, 7], [7, -7], [7, 7]]) {
      sphere(wx, wy, 1, 2.5, (dx, dy, dz) => (dx === wRot - 0.5 && dy > 0) ? 11 : 14);
    }

    // Plump tapered gray teardrop plastic mouse body (nose at +X)
    for (let x = -16; x <= 20; x += 0.5) {
      const rScale = x > 2 ? Math.max(0.22, 1 - (x - 2) / 19.5) : Math.sqrt(Math.max(0.1, 1 - ((x + 2) / 15) * ((x + 2) / 15) * 0.72));
      const ry = 11.2 * rScale;
      const rz = 9.8 * rScale;
      for (let dz = -rz; dz <= rz; dz += 0.5) {
        for (let dy = -ry; dy <= ry; dy += 0.5) {
          const d = (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d > 1.0 || d < 0.78) continue;
          let c = 3;
          if (dz > rz * 0.65 && x > -8 && x < 4 && dy < 2) c = 13;
          else if (dz > rz * 0.45 && x < 10) c = 5;
          else if (dz > rz * 0.1) c = 4;
          else if (dz < -rz * 0.5) c = 2;
          put3(x, dy, 8 + dz + jit, c);
        }
      }
    }

    // Two plump round gray & pink ears bobbing!
    for (const sy of [-6.8, 6.8]) {
      const ex = 2, ez = 18 + earBob + jit;
      sphere(ex, sy, ez, 4.8, (dx, dy, dz) => {
        if (dx > 1.8 && Math.hypot(dy, dz) < 3.4) return dz > 1 ? 8 : 7;
        return dz > 2 ? 5 : 4;
      });
    }

    // Bright pink nose tip + shiny black bead eyes + tiny whiskers
    sphere(21.5, 0, 8 + jit, 2.5, (dx, dy, dz) => dz > 0.8 ? 9 : dz < -1 ? 6 : 7);
    for (const sy of [-4.2, 4.2]) {
      sphere(12.5, sy, 11.2 + jit, 1.7, (dx, dy, dz) => dz > 0.6 ? 13 : 1);
    }
    put3(17, 4.8, 8.2 + jit, 1); put3(18.5, 5.5, 7.2 + jit, 1); put3(17, 5.2, 6.5 + jit, 1);

    // Prominent silver butterfly wind-up key on near (+Y) side flank!
    for (let y = 9; y <= 16; y += 0.6) {
      put3(-3, y, 9 + jit, 12);
      put3(-3, y, 8 + jit, 10);
    }
    for (const side of [-1, 1]) {
      for (let a = 0; a < Math.PI * 2; a += 0.22) {
        const lu = side * 4.5 + Math.cos(a) * 3.8;
        const lv = Math.sin(a) * 3.2;
        const kx = lu * ck - lv * sk;
        const kz = lu * sk + lv * ck;
        put3(-3 + kx, 16.5, 8.5 + jit + kz, kz > 1.5 ? 13 : kz < -1.5 ? 10 : 12);
        put3(-3 + kx, 17.2, 8.5 + jit + kz, 11);
      }
    }
    sphere(-3, 16.8, 8.5 + jit, 1.8, (dx, dy, dz) => dz > 0 ? 13 : 11);
    if (t % 2 === 0) { put3(-9, 18, 15 + jit, 13); put3(3, 18, 2 + jit, 12); }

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
return windupmouse_iso;
},
function(){
const plushcat_iso = (() => {
  // ネコのぬいぐるみ（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,22,36],
    [176,164,158],[226,218,210],[248,244,238],[255,252,248],
    [116,66,34],[178,108,54],[220,152,86],
    [48,44,58],[74,70,88],
    [140,26,44],[224,48,64],[255,112,118],
    [186,128,22],[250,206,56],[255,244,166],
    [232,140,162]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 60;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 0.94);
    const sy = Math.round(oy + (X + Y) * 0.47 - Z * 0.94);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const ellip = (cx, cy, cz, rx, ry, rz, fn) => {
    for (let dz = -rz; dz <= rz; dz += 0.72)
      for (let dy = -ry; dy <= ry; dy += 0.72)
        for (let dx = -rx; dx <= rx; dx += 0.72) {
          const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d > 1.0 || (rx > 4 && d < 0.66)) continue;
          put3(cx + dx, cy + dy, cz + dz, fn(dx, dy, dz));
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const headTilt = 0.05 + Math.sin(u * Math.PI * 2) * 0.08;
    const tailSway = Math.sin(u * Math.PI * 2 + 0.6) * 5.8;
    const ct = Math.cos(headTilt), st = Math.sin(headTilt);

    grid.fill(0);
    zbuf.fill(-9999);

    // Short matte calico tail swaying gently behind (-X, -Y)
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const tx = -9 - f * 9 + tailSway * f * 0.7;
      const ty = -6 - f * 3 - Math.abs(tailSway) * 0.25 * f;
      const tz = 6 + f * 16;
      const r = f > 0.7 ? 3.4 : 2.6;
      const base = f > 0.55 ? 9 : f > 0.25 ? 7 : 4;
      ellip(tx, ty, tz, r, r, r, (dx, dy, dz) => {
        if (dz < -1 || dx > 1) return base === 4 ? 3 : base === 7 ? 6 : 9;
        return base === 9 ? 10 : base;
      });
    }

    // Plump sitting cat plush body facing +Y (down-left)
    ellip(0, 0, 13, 12.5, 11.2, 13.5, (dx, dy, dz) => {
      if (dx < -4 && dz > -1 && dz < 7 && Math.hypot(dx + 8, dy + 2, dz - 3) < 6.5) {
        return dz < 1 ? 6 : dx < -7 ? 8 : 7;
      }
      if (dx > 4 && dz > -4 && dz < 5 && Math.hypot(dx - 8, dy + 2, dz) < 6.0) {
        return dz > 2 ? 10 : 9;
      }
      if (dx < -5 && dz > 3) return 5;
      if (dx > 7 || dz < -7) return 2;
      if (dx > 3 || dz < -4) return 3;
      return 4;
    });
    // Chubby sitting side haunches
    ellip(-10, 0, 5, 5.2, 6.2, 5.2, (dx, dy, dz) => dz > 2 ? 4 : 3);
    ellip(10, 0, 5, 5.2, 6.2, 5.2, (dx, dy, dz) => dz > 2 ? 3 : 2);
    // Stubby front plush paws resting together (+Y front)
    ellip(-4.2, 9.5, 3.0, 3.2, 3.8, 3.0, (dx, dy, dz) => dz > 1 ? 5 : dz < -1.5 ? 2 : 4);
    ellip(4.2, 9.5, 3.0, 3.2, 3.8, 3.0, (dx, dy, dz) => dz > 1 ? 5 : dz < -1.5 ? 2 : 4);

    // Bright red collar ribbon & golden bell
    for (let a = 0; a < Math.PI * 2; a += 0.18) {
      const rx = Math.cos(a) * 10.6, ry = Math.sin(a) * 9.8;
      put3(rx, ry, 25.2, 13);
      put3(rx, ry, 24.1, 12);
      put3(rx, ry, 23.0, 11);
    }
    put3(-3, 10.2, 21.5, 12); put3(3, 10.2, 21.5, 12);
    ellip(0, 10.8, 22.0, 2.7, 2.6, 2.7, (dx, dy, dz) => (dx < -0.5 && dz > 0.8) ? 16 : dz < -1.2 ? 14 : 15);
    put3(0, 13.0, 20.8, 1);

    // Round calico head gently tilting to the right
    const hz = 36.5;
    const hput = (lx, ly, lz, c) => put3(lx * ct - lz * st, ly, hz + lx * st + lz * ct, c);
    // Triangular plush ears (left brown, right charcoal, pink inner felt)
    for (const [ex, baseC, hiC] of [[-8.5, 7, 8], [8.5, 9, 10]]) {
      for (let iz = 0; iz <= 9; iz += 0.55) {
        const hw = Math.max(0.5, 5.2 - iz * 0.52);
        for (let lx = -hw; lx <= hw; lx += 0.55) {
          for (let ly = -2.2; ly <= 2.2; ly += 0.6) {
            const inner = ly > 1.2 && Math.abs(lx) < hw - 1.5 && iz < 6.5;
            hput(ex + lx, ly, 8.5 + iz, inner ? 17 : iz > 6 ? hiC : baseC);
          }
        }
      }
    }
    // Plump oval cat head
    for (let dz = -11; dz <= 11; dz += 0.70)
      for (let dy = -11.5; dy <= 11.5; dy += 0.70)
        for (let dx = -13.5; dx <= 13.5; dx += 0.70) {
          const dd = (dx * dx) / 182 + (dy * dy) / 132 + (dz * dz) / 121;
          if (dd > 1.0 || dd < 0.72) continue;
          let c = 4;
          if (dx < -3 && dz > 0 && Math.hypot(dx + 9, dz - 5) < 7.8) {
            c = dz > 5 ? 8 : dx < -10 ? 6 : 7;
          } else if (dx > 3 && dz > 0 && Math.hypot(dx - 9, dz - 5) < 7.2) {
            c = dz > 5 ? 10 : 9;
          } else if (dx < -6 && dz > 2) c = 5;
          else if (dx > 8 || dz < -6) c = 2;
          else if (dz < -3) c = 3;
          hput(dx, dy, dz, c);
        }
    // Cute stitched dark bead eyes, pink nose, smile & blush facing +Y
    for (const ex of [-5.2, 5.2]) {
      for (let dz = -1.6; dz <= 1.4; dz += 0.55)
        for (let dx = -0.9; dx <= 0.9; dx += 0.55) hput(ex + dx, 11.0, -0.5 + dz, 1);
      hput(ex - 0.8, 11.3, 1.2, 5);
    }
    hput(0, 11.6, -2.5, 17); hput(-0.8, 11.5, -2.2, 17); hput(0.8, 11.5, -2.2, 17);
    hput(-1.8, 11.3, -4.0, 1); hput(-0.8, 11.4, -4.7, 1); hput(0, 11.5, -4.0, 1);
    hput(0.8, 11.4, -4.7, 1); hput(1.8, 11.3, -4.0, 1);
    hput(-8.2, 10.0, -3.0, 17); hput(-7.2, 10.4, -3.0, 17);
    hput(7.2, 10.4, -3.0, 17); hput(8.2, 10.0, -3.0, 17);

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
return plushcat_iso;
},
function(){
const plushdino_iso = (() => {
  // 恐竜のぬいぐるみ（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,26,32],
    [42,96,42],[92,172,62],[148,218,92],[196,242,148],
    [176,124,20],[248,204,52],[255,238,136],
    [194,180,140],[242,232,196],[255,250,232],
    [232,132,150]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 41, oy = 59;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 0.94);
    const sy = Math.round(oy + (X + Y) * 0.47 - Z * 0.94);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const ellip = (cx, cy, cz, rx, ry, rz, fn) => {
    for (let dz = -rz; dz <= rz; dz += 0.72)
      for (let dy = -ry; dy <= ry; dy += 0.72)
        for (let dx = -rx; dx <= rx; dx += 0.72) {
          const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d > 1.0 || (rx > 4 && d < 0.66)) continue;
          put3(cx + dx, cy + dy, cz + dz, fn(dx, dy, dz));
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const breathe = Math.sin(u * Math.PI * 2);
    const bellyPuff = breathe * 1.4;
    const armBob = Math.sin(u * Math.PI * 4) * 2.2;
    const headBob = breathe * 1.0;

    grid.fill(0);
    zbuf.fill(-9999);

    // 5 yellow felt triangular dorsal spikes down head, back & tail
    const spikes = [
      [0, 44 + headBob, -0.3],
      [-7, 38 + headBob, -0.6],
      [-11, 29 + headBob * 0.5, -0.8],
      [-13, 19, -0.9],
      [-17, 11, -0.7]
    ];
    for (const [sx, sz, tilt] of spikes) {
      for (let i = 0; i <= 6.5; i += 0.55) {
        const hw = Math.max(0.5, 3.6 - i * 0.55);
        for (let dz = -hw; dz <= hw; dz += 0.55)
          for (let dy = -1.2; dy <= 1.2; dy += 0.6)
            put3(sx - i, dy, sz + dz + i * tilt * 0.3, dz > 0 ? 8 : dz < -1 ? 6 : 7);
      }
    }

    // Thick cute plush tail sweeping back (-X)
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const r = 7.4 - f * 4.5;
      ellip(-8 - f * 15, 0, 7 + Math.sin(f * Math.PI) * 2.2 - f * 1.5, r, r * 0.85, r * 0.9, (dx, dy, dz) => dz > r * 0.35 ? 4 : dz < -r * 0.4 ? 2 : 3);
    }

    // Chubby sitting dino plush body (+X front facing down-right)
    const rxB = 13.0 + bellyPuff;
    ellip(0, 0, 14, rxB, 11.8, 13.5, (dx, dy, dz) => {
      if (dx > 5.0 && Math.abs(dy) < 7.2 && dz < 7 && dz > -10) {
        const d = (dy * dy) / 52 + ((dz + 1.5) * (dz + 1.5)) / 72;
        if (d < 1.0) return (dz > 2 && dy < 0) ? 11 : d > 0.72 ? 9 : 10;
      }
      if (dz > 6 && dx < 2) return 4;
      if (dz < -6 || dx < -8) return 2;
      return 3;
    });

    // Cute sitting plush legs & soft feet with tiny cream claws
    for (const sy of [-9.5, 9.5]) {
      ellip(2, sy, 5, 6.2, 4.5, 5.2, (dx, dy, dz) => dz > 2 ? 4 : dz < -2 ? 2 : 3);
      ellip(7, sy, 2.8, 3.8, 3.2, 2.8, (dx, dy, dz) => dx > 2.2 ? 11 : dz > 1 ? 4 : 3);
    }

    // Short stubby plush arms bobbing happily!
    ellip(8.5, -10.0, 18.5 + armBob, 4.0, 2.8, 3.2, (dx, dy, dz) => dz > 1 ? 4 : 2);
    ellip(8.5, 10.0, 18.5 - armBob, 4.0, 2.8, 3.2, (dx, dy, dz) => dz > 1 ? 5 : dz < -1.5 ? 2 : 3);

    // Cute plump rounded dino head facing +X (down-right)
    const hx = 4, hz = 32 + headBob;
    ellip(hx, 0, hz, 12.2, 10.2, 10.4, (dx, dy, dz) => {
      if (dz > 5.5 && dx < 4) return 5;
      if (dz > 2.0 && dx < 6) return 4;
      if (dz < -5.5 || dx < -7) return 2;
      return 3;
    });
    // Stitched bead eyes, blush, nostrils & gentle smile
    for (const sy of [-8.2, 8.2]) {
      ellip(hx + 5.0, sy, hz + 1.8, 1.8, 1.2, 2.0, (dx, dy, dz) => (dx < 0 && dz > 0.8) ? 11 : 1);
      put3(hx + 3.0, sy * 1.04, hz - 2.0, 12); put3(hx + 4.0, sy * 1.04, hz - 2.0, 12);
    }
    put3(hx + 11.4, -2.2, hz + 1.2, 2); put3(hx + 11.4, 2.2, hz + 1.2, 2);
    put3(hx + 10.5, 3.5, hz - 3.5, 1); put3(hx + 11.2, 1.5, hz - 4.0, 1); put3(hx + 11.2, -1.5, hz - 4.0, 1);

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
return plushdino_iso;
},
function(){
const plushwhale_iso = (() => {
  // クジラのぬいぐるみ（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,26,44],
    [68,128,176],[118,188,232],[172,222,250],[216,244,255],
    [174,186,204],[228,234,244],[248,250,255],[255,255,255],
    [238,142,168]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 41, oy = 44;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 0.90);
    const sy = Math.round(oy + (X + Y) * 0.45 - Z * 0.90);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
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
    const bobZ = Math.sin(u * Math.PI * 2) * 2.8;
    const finFlap = Math.sin(u * Math.PI * 4) * 3.0;
    const tailFlap = Math.sin(u * Math.PI * 4 - 0.6) * 3.5;

    grid.fill(0);
    zbuf.fill(-9999);

    // Forked plush tail fluke flapping softly on back (-X)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 10; i++) {
        const f = i / 10;
        const x = -18 - f * 9;
        const y = side * (2 + f * 9);
        const z = 1 + bobZ + tailFlap * f * 0.8;
        const r = 3.2 - f * 1.3;
        ellip(x, y, z, r, r, r * 0.7, (dx, dy, dz) => dz > 0.8 ? 4 : dz < -0.6 ? 2 : 3);
      }
    }

    // Plump pastel sky-blue whale plush body (nose at +X, ribbed white belly underneath)
    for (let x = -21; x <= 20; x += 0.55) {
      const f = x < 0 ? 1 - (-x) / 23.0 : Math.sqrt(Math.max(0.08, 1 - (x / 20.5) * (x / 20.5)));
      const ry = x < 0 ? 13.5 * Math.max(0.28, f) : 13.5 * f;
      const rz = x < 0 ? 13.0 * Math.max(0.26, f) : 12.5 * f;
      for (let dz = -rz; dz <= rz; dz += 0.55) {
        for (let dy = -ry; dy <= ry; dy += 0.55) {
          const d = (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d > 1.0 || d < 0.76) continue;
          const bellyZ = -3.8 + Math.max(0, x * 0.14);
          let c;
          if (dz <= bellyZ && x > -13) {
            const rib = Math.abs(dy % 4.0) < 0.65 && x > -6 && x < 14;
            c = rib ? 6 : dz < -9 ? 6 : dz < -6 ? 7 : 8;
          } else {
            if (dz > 9.5 && x > 2 && x < 10 && Math.abs(dy) < 3) c = 9;
            else if (dz > 7.5 && x > -4) c = 5;
            else if (dz > 3.0) c = 4;
            else if (dz < bellyZ + 1.8) c = 2;
            else c = 3;
          }
          put3(x, dy, dz + bobZ, c);
        }
      }
    }

    // Sweet bead eyes, blush cheeks & gentle smile
    for (const sy of [-11.5, 11.5]) {
      ellip(10.5, sy, 0.5 + bobZ, 1.6, 1.2, 1.8, (dx, dy, dz) => dz > 0.6 ? 9 : 1);
      put3(8.5, sy * 1.02, -2.5 + bobZ, 10); put3(9.5, sy * 1.02, -2.5 + bobZ, 10);
    }
    put3(16.5, 6.2, -2.5 + bobZ, 1); put3(17.5, 4.5, -3.0 + bobZ, 1); put3(18.0, 2.5, -2.8 + bobZ, 1);

    // Pectoral flippers flapping softly symmetrically on both flanks!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        const f = i / 8;
        const fx = 2 - f * 8;
        const fy = side * (12.0 + f * 6.5);
        const fz = -4.5 + bobZ + finFlap * f * 0.9;
        const r = Math.max(1.2, 3.6 - f * 1.5);
        ellip(fx, fy, fz, r, r, r * 0.7, (dx, dy, dz) => dz > 0.8 ? 4 : dz < -0.7 ? 2 : 3);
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
return plushwhale_iso;
},
function(){
const squishytoy_iso = (() => {
  // ぷにぷにスクイーズ（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,20,38],
    [154,96,48],[212,148,78],[242,196,120],[255,232,174],
    [176,82,118],[242,138,176],[255,190,214],[255,232,240],
    [224,52,66],[252,208,52],[56,196,142],[76,174,248],[255,255,255]
  ];
  const sprinkles = [
    [-0.58, -0.35, 11, 0.3], [-0.25, -0.58, 12, -0.4], [0.18, -0.60, 13, 0.6],
    [0.52, -0.38, 10, -0.3], [0.64, -0.02, 11, 0.5], [0.48, 0.34, 14, -0.5],
    [0.14, 0.56, 10, 0.2], [-0.22, 0.55, 13, -0.3], [-0.54, 0.36, 12, 0.4],
    [-0.68, 0.04, 14, -0.4], [-0.42, -0.14, 10, 0.8], [0.38, -0.14, 12, -0.7]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 46;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 0.78);
    const sy = Math.round(oy + (X + Y) * 0.39 - Z * 0.78);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.05;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sq = 0;
    if (u < 0.20) sq = Math.sin((u / 0.20) * Math.PI * 0.5);
    else if (u < 0.38) sq = 1;
    else if (u < 0.88) sq = Math.pow(1 - (u - 0.38) / 0.50, 1.35);

    const Rm = 14.5 + sq * 3.0;
    const rTubeX = 9.0 + sq * 1.4;
    const rTubeZ = 8.4 - sq * 3.6;
    const baseZ = rTubeZ - 2.0;

    grid.fill(0);
    zbuf.fill(-9999);

    // True 3D isometric torus donut with scalloped pink icing glaze!
    const uSegs = 136, vSegs = 64;
    for (let i = 0; i < uSegs; i++) {
      const a = (i / uSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const drip = Math.sin(a * 7) * 0.22;
      for (let j = 0; j < vSegs; j++) {
        const b = (j / vSegs) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const rad = Rm + cb * rTubeX;
        const wx = ca * rad;
        const wy = sa * rad;
        const wz = baseZ + sb * rTubeZ;
        // Upper scalloped frosting glaze vs golden-brown spongy dough bottom
        const isIcing = sb > 0.08 + drip;
        let c;
        if (isIcing) {
          c = 7;
          if (sb > 0.85 && wx < 2 && wy < 2) c = 9;
          else if (sb > 0.55 && wx + wy < 4) c = 8;
          else if (sb < 0.28 + drip) c = 6;
          if (wx < -10 && wy < -4 && sb > 0.72 && sb < 0.94) c = 14;
        } else {
          c = 3;
          if (sb < -0.55) c = 2;
          else if (Math.abs(sb - (-0.05)) < 0.14) c = 4;
        }
        put3(wx, wy, wz, c);
      }
    }

    // Colorful pill sprinkles riding along the squishing top icing!
    for (const [nx, ny, col, rot] of sprinkles) {
      const sx = nx * (Rm + rTubeX * 0.75);
      const sy = ny * (Rm + rTubeX * 0.75);
      const dist = Math.hypot(sx, sy);
      const cb = Math.max(-0.85, Math.min(0.85, (dist - Rm) / rTubeX));
      const sz = baseZ + Math.sqrt(Math.max(0.1, 1 - cb * cb)) * rTubeZ + 0.5;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      for (let k = -1.8; k <= 1.8; k += 0.6) {
        put3(sx + k * cr, sy + k * sr, sz, col);
        put3(sx + k * cr, sy + k * sr, sz + 0.5, col);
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
return squishytoy_iso;
},
function(){
const toykitchen_iso = (() => {
  // おままごとキッチン（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[32,20,38],
    [176,72,112],[238,128,166],[255,184,208],[255,228,238],
    [136,88,48],[194,136,78],[232,184,122],[252,226,174],
    [134,24,40],[220,44,56],[255,108,104],[255,196,192],
    [186,128,16],[250,204,44],[255,242,148],
    [48,54,74],[96,108,136],[184,196,222],[244,248,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 62;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * 0.90);
    const sy = Math.round(oy + (X + Y) * 0.45 - Z * 0.90);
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
    const step = Math.floor(u * 4);
    const dialAng = step * (Math.PI * 0.5) - Math.PI * 0.35;
    let lidHop = 0, lidTilt = 0;
    if (u >= 0.15 && u < 0.65) {
      const k = (u - 0.15) / 0.50;
      const amp = Math.sin(k * Math.PI);
      lidHop = Math.abs(Math.sin(k * Math.PI * 6)) * 3.5 * amp;
      lidTilt = Math.sin(k * Math.PI * 6) * 0.16 * amp;
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // 4 short wooden legs
    for (const [lx, ly] of [[-14, -9], [11, -9], [-14, 7], [11, 7]]) {
      box(lx, lx + 3.5, ly, ly + 3.5, 0, 5, 8, 7, 6);
    }

    // Main pink play stove cabinet with natural wood side trims
    box(-16, 16, -11, 11, 5, 31, 4, 3, 2);
    box(-16, -13, -11, 11, 5, 31, 8, 7, 6);
    box(13, 16, -11, 11, 5, 31, 8, 7, 6);

    // Oven door on +Y front face with wooden handle & viewing glass
    box(-11.5, 11.5, 11.0, 11.8, 7, 20, 4, 3, 2);
    box(-7.5, 7.5, 11.8, 12.6, 17.5, 18.8, 9, 7, 6);
    box(-7.5, 7.5, 11.8, 12.0, 9.5, 15.5, 18, 18, 17);
    put3(-5, 12.1, 14, 20); put3(-4, 12.1, 14, 19); put3(-5, 12.1, 13, 19);

    // Control strip panel + silver knob + clicky yellow turning dial
    box(-12.5, 12.5, 11.0, 11.7, 22, 29, 5, 4, 2);
    // Silver knob
    for (let dx = -2.2; dx <= 2.2; dx += 0.55)
      for (let dz = -2.2; dz <= 2.2; dz += 0.55)
        if (dx * dx + dz * dz <= 4.8) put3(-6 + dx, 12.2, 25.5 + dz, dz > 1 ? 20 : 19);
    // Bright yellow clicky dial turning in steps!
    for (let dx = -3.4; dx <= 3.4; dx += 0.55)
      for (let dz = -3.4; dz <= 3.4; dz += 0.55)
        if (dx * dx + dz * dz <= 11.5) put3(5.5 + dx, 12.2, 25.5 + dz, dz > 1.5 ? 16 : 15);
    for (let i = -2.6; i <= 2.6; i += 0.55) {
      put3(5.5 + Math.cos(dialAng) * i, 12.8, 25.5 + Math.sin(dialAng) * i, i > 1 ? 10 : 14);
    }

    // Natural wood grain countertop overhang
    box(-18, 18, -12.5, 12.5, 31, 34, 9, 7, 6);
    // Circular dark stove burner ring on top (+Z = 34.2)
    for (let dx = -8; dx <= 8; dx += 0.55)
      for (let dy = -7; dy <= 7; dy += 0.55) {
        const d = Math.hypot(dx, dy);
        if (d <= 7.8) put3(dx, dy, 34.2, d > 6.2 ? 17 : d > 3.5 ? 18 : 17);
      }

    // Splashback lip behind stove top
    box(-16, 16, -12.5, -9.8, 34, 41, 4, 3, 2);
    box(-16, -13, -12.5, -9.8, 34, 41, 8, 7, 6);
    box(13, 16, -12.5, -9.8, 34, 41, 8, 7, 6);

    // Glossy red mini toy pot sitting on burner!
    const potR = 7.4;
    for (let z = 34.5; z <= 43.5; z += 0.55) {
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const px = Math.cos(a) * potR, py = Math.sin(a) * potR;
        const c = px < -3 ? 13 : py < -2 ? 12 : px > 4 ? 10 : 11;
        put3(px, py, z, c);
      }
    }
    // Pot side twin silver handles
    box(-10.2, -7.2, -1.8, 1.8, 39, 41.5, 20, 19, 17);
    box(7.2, 10.2, -1.8, 1.8, 39, 41.5, 20, 19, 17);

    // Rattling domed red pot lid + yellow wooden knob!
    const cl = Math.cos(lidTilt), sl = Math.sin(lidTilt);
    for (let r = 0; r <= potR + 0.8; r += 0.55) {
      const lz = Math.sqrt(Math.max(0, 1 - (r / (potR + 1.2)) * (r / (potR + 1.2)))) * 4.2;
      const segs = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const lx = Math.cos(a) * r, ly = Math.sin(a) * r;
        const rx = lx * cl - lz * sl, rz = lx * sl + lz * cl;
        const c = r > potR ? 19 : (lx < -2 && ly < 1) ? 13 : lx < 2 ? 12 : lx > 4 ? 10 : 11;
        put3(rx, ly, 43.8 + lidHop + rz, c);
      }
    }
    // Yellow round lid knob
    for (let dz = -1.8; dz <= 1.8; dz += 0.55)
      for (let dx = -1.8; dx <= 1.8; dx += 0.55)
        for (let dy = -1.8; dy <= 1.8; dy += 0.55)
          if (dx * dx + dy * dy + dz * dz <= 3.3) {
            const lx = dx, lz = 5.8 + dz;
            put3(lx * cl - lz * sl, dy, 43.8 + lidHop + lx * sl + lz * cl, dz > 0.6 ? 16 : 15);
          }

    // Steam puff pixels when lid rattles high!
    if (lidHop >= 1.8) {
      put3(-9, 1, 45.5, 20); put3(9, -1, 46.5, 20);
      put3(-10, 1, 48.0, 19); put3(10, -1, 49.0, 19);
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
return toykitchen_iso;
}
]);
