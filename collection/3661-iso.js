window.pixelBatch("3661-iso",[
function(){
const swingride_iso = (() => {
  const S = 82;
  const N = 36;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 42],     // 1 outline
    [138, 22, 38],    // 2 red deep
    [222, 46, 56],    // 3 red mid
    [255, 118, 114],  // 4 red light
    [176, 186, 210],  // 5 white shade
    [228, 234, 246],  // 6 white mid
    [255, 255, 255],  // 7 pure white
    [28, 86, 184],    // 8 blue deep
    [62, 146, 242],   // 9 blue mid
    [146, 214, 255],  // 10 blue light
    [132, 144, 174],  // 11 silver chain
    [206, 216, 236],  // 12 silver bright
    [194, 134, 24],   // 13 gold deep
    [252, 212, 66],   // 14 gold mid
    [255, 244, 152],  // 15 gold hi
    [62, 68, 96],     // 16 base slate dark
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function seg3D(p0, p1, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + bias, c);
    }
  }
  function drawSeat(sx, sy, sz, isRed) {
    const d = isRed ? 2 : 8, m = isRed ? 3 : 9, l = isRed ? 4 : 10;
    const p = proj(sx, sy, sz);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && Math.abs(dy) === 2) continue;
        let c = dy < -1 ? l : dy > 1 ? d : m;
        if (dx === -2 && dy === 0) c = 14;
        plot(p[0] + dx, p[1] + dy, p[2] + 1.0, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const spin = (t / N) * Math.PI * 2;
    const flare = 1 + 0.08 * Math.sin(spin * 2);

    // Circular pedestal base disc (screen-space ellipse for crisp zero-gap shading)
    for (let sy = cy - 6; sy <= cy + 12; sy++) {
      for (let sx = cx - 22; sx <= cx + 22; sx++) {
        const dx = (sx - cx) / 21;
        const dyTop = (sy - (cy + 1)) / 9.5;
        const dyBot = (sy - (cy + 5)) / 9.5;
        const dTop = dx * dx + dyTop * dyTop;
        const dBot = dx * dx + dyBot * dyBot;
        if (dTop <= 1.0) {
          let c = dTop > 0.74 ? 3 : dTop < 0.42 ? 7 : 6;
          plot(sx, sy, -20 + sy * 0.15, c);
        } else if (dBot <= 1.0 || (Math.abs(dx) <= 1 && sy >= cy + 1 && sy <= cy + 5)) {
          plot(sx, sy, -25 + sy * 0.15, 16);
        }
      }
    }

    // Central tall red carousel pillar with gold rings (z: 0..33)
    for (let z = 0; z <= 33; z += 0.5) {
      const sp = proj(0, 0, z);
      const ring = (Math.abs(z - 10) < 1 || Math.abs(z - 22) < 1);
      for (let dx = -4; dx <= 4; dx++) {
        const c = ring ? (dx < 0 ? 15 : 14) : (dx < -1 ? 4 : dx > 1 ? 2 : 3);
        plot(sp[0] + dx, sp[1], sp[2], c);
      }
    }

    // Red-and-white striped spinning umbrella canopy dome (dense zero-pinhole fill!)
    for (let z = 31; z <= 47; z += 0.22) {
      const v = (47 - z) / 16; // 0 apex -> 1 skirt
      const r = 1.5 + Math.pow(v, 0.72) * 18.0;
      const segs = Math.max(36, Math.round(r * 12));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        if (z < 33.2) {
          const tab = (((a + spin) / (Math.PI * 2)) * 12) % 1;
          if (tab < 0.16 || tab > 0.84) continue;
        }
        const stripe = Math.floor((((a + spin) / (Math.PI * 2)) * 8 + 16)) & 1;
        const shade = Math.cos(a) - Math.sin(a);
        let c;
        if (stripe === 0) c = (z > 43 || shade < -0.35) ? 4 : (shade > 0.45 || z < 32.5 ? 2 : 3);
        else c = (z > 43 || shade < -0.35) ? 7 : (shade > 0.45 || z < 32.5 ? 5 : 6);
        if (Math.abs(z - 34) < 0.45) c = 14;
        const sp = proj(Math.cos(a) * r, Math.sin(a) * r, z);
        plot(sp[0], sp[1], sp[2] + 0.5, c);
        plot(sp[0], sp[1] + 1, sp[2] + 0.45, c);
      }
    }
    // Gold dome crown finial knob
    const topP = proj(0, 0, 48);
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) plot(topP[0] + dx, topP[1] + dy, topP[2] + 2, dx + dy < -1 ? 15 : dx + dy > 1 ? 13 : 14);
      }
    }
    plot(topP[0], topP[1] - 4, topP[2] + 2, 15);

    // 4 swinging seats & taut silver chains flung outward by centrifugal force
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const topR = 14.5;
      const sway = Math.sin(spin * 2 + i * 1.1) * 1.5;
      const seatR = 20.5 * flare + sway * 0.6;
      const topPt = [Math.cos(a) * topR, Math.sin(a) * topR, 32];
      const seatPt = [Math.cos(a) * seatR, Math.sin(a) * seatR, 12 + Math.abs(sway) * 0.8];
      seg3D(topPt, seatPt, 11, 0.2);
      seg3D([topPt[0] + 0.3, topPt[1], topPt[2] + 0.3], [seatPt[0] + 0.3, seatPt[1], seatPt[2] + 0.3], 12, 0.25);
      const mp = proj((topPt[0] + seatPt[0]) * 0.5, (topPt[1] + seatPt[1]) * 0.5, (topPt[2] + seatPt[2]) * 0.5);
      plot(mp[0], mp[1], mp[2] + 0.5, 7);
      drawSeat(seatPt[0], seatPt[1], seatPt[2], i % 2 === 0);
    }

    flush();
    return canvas;
  };
})();
return swingride_iso;
},
function(){
const hauntedcart_iso = (() => {
  const S = 82;
  const N = 36;
  const cx = 39, cy = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 16, 32],     // 1 outline
    [40, 26, 62],     // 2 dark obsidian purple
    [76, 46, 118],    // 3 purple mid
    [126, 78, 186],   // 4 purple light
    [182, 134, 232],  // 5 purple hi
    [34, 34, 48],     // 6 charcoal black
    [60, 62, 82],     // 7 charcoal sheen
    [138, 34, 62],    // 8 velvet deep
    [186, 54, 86],    // 9 velvet mid
    [194, 152, 54],   // 10 brass deep
    [244, 206, 98],   // 11 brass light
    [78, 182, 208],   // 12 lantern cyan deep
    [154, 236, 250],  // 13 lantern cyan mid
    [232, 252, 255],  // 14 lantern bright
    [120, 128, 152],  // 15 wheel hub metal
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn, bias = 0) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function seg3D(p0, p1, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + bias, c);
    }
  }
  function drawBatWing(ySide, dz, bias) {
    leftFace(-17, 7, 6 + dz, 28 + dz, ySide, (x, z) => {
      const wx = x + 2;
      const wz = z - (11 + dz);
      const topArc = 14 - Math.pow((wx + 4) / 14, 2) * 8;
      if (wz > topArc) return 0;
      let botArc = -3;
      if (wx < -6) botArc = 1 + Math.abs(Math.sin((wx + 6) * 0.42)) * 4;
      else if (wx < 3) botArc = -1 + Math.abs(Math.sin(wx * 0.42)) * 4;
      else botArc = -2 + (wx - 3) * 0.7;
      if (wz < botArc) return 0;
      if (wz > topArc - 2.0) return 5;
      if (wz > topArc - 3.4) return 4;
      if (Math.abs(wx + 6) < 0.9 || Math.abs(wx - 2) < 0.9) return 4;
      return 2;
    }, bias);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const bounce = [0, 1, 0, 0, 1, -1, 0, 1, 0][t % 9];
    const dz = bounce * 1.1;
    const flick = 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 12) * Math.cos(t * 0.9);
    const bright = flick > 0.68 ? 2 : (flick > 0.35 ? 1 : 0);

    // 4 dark iron underside wheels with silver hubcaps
    for (const [wx, wy] of [[-12, 8.5], [10, 8.5], [-12, -8.5], [10, -8.5]]) {
      const p = proj(wx, wy, 2.5 + dz);
      for (let dy = -3.5; dy <= 3.5; dy++) {
        for (let dx = -3.5; dx <= 3.5; dx++) {
          const d = dx * dx + dy * dy;
          if (d > 12) continue;
          let c = d < 3 ? 15 : (dx < -1 && dy < -1 ? 7 : 6);
          plot(p[0] + dx, p[1] + dy, p[2] - (wy < 0 ? 5 : 0), c);
        }
      }
    }

    // Main gothic haunted ride cart hull (facing +x right-front!)
    box(-17, -10, 3 + dz, 16, 10, 12 + dz,
      (x, y) => (Math.abs(y) < 7.5 && x > -11 && x < 10) ? 6 : 4,
      (x, z) => (z > 6.5 + dz && z < 8.5 + dz) ? 11 : (z < 5.5 + dz ? 6 : 3),
      (y, z) => (z > 6.5 + dz && z < 8.5 + dz) ? 10 : (z < 5.5 + dz ? 6 : 2)
    );
    // Raised gothic front nose prow (+x) and rear headrest cowling (-x)
    box(10, -10, 12 + dz, 16, 10, 16 + dz, 5, 3, 2);
    box(-17, -10, 12 + dz, -10, 10, 19 + dz, 5, 3, 2);
    // Twin velvet crimson seat cushions inside open cockpit
    box(-10, -8, 12 + dz, -4, -0.8, 22 + dz, 9, 9, 8);
    box(-10, 0.8, 12 + dz, -4, 8, 22 + dz, 9, 9, 8);
    // Gold tuft buttons on seats
    for (const sy of [-4.5, 4.5]) {
      const sp = proj(-4, sy, 19 + dz);
      plot(sp[0], sp[1], sp[2] + 1, 11);
    }
    // Front lap restraint bar spanning across seats
    seg3D([3, -8, 14.5 + dz], [3, 8, 14.5 + dz], 15, 0.6);

    // Scalloped purple & black bat wings mounted on BOTH outer sides!
    drawBatWing(-10.5, dz, -0.2);
    drawBatWing(10.5, dz, 0.8);

    // Curved brass lantern hook extending from front nose (+x)
    seg3D([16, 0, 15 + dz], [23, 0, 21 + dz], 11, 1.0);
    seg3D([23, 0, 21 + dz], [25, 0, 18.5 + dz], 10, 1.0);

    // Dangling eerie pale-cyan glowing lantern swaying beneath hook
    const sway = Math.sin((t * Math.PI * 2) / 18) * 1.4;
    const lx = 25 + sway, ly = 0, lz = 13 + dz;
    seg3D([25, 0, 18.5 + dz], [lx, ly, lz + 2.5], 15, 1.1);
    box(lx - 2.2, ly - 2.2, lz - 3, lx + 2.2, ly + 2.2, lz + 2.5,
      6,
      (x, z) => (z > lz + 1.5 || z < lz - 2) ? 6 : (bright === 2 ? 14 : bright === 1 ? 13 : 12),
      (y, z) => (z > lz + 1.5 || z < lz - 2) ? 6 : (bright >= 1 ? 13 : 12)
    );
    if (bright >= 1) {
      const lp = proj(lx, ly, lz);
      plot(lp[0] - 5, lp[1], lp[2] + 5, bright === 2 ? 14 : 12);
      plot(lp[0] + 5, lp[1], lp[2] + 5, bright === 2 ? 14 : 12);
      plot(lp[0], lp[1] + 6, lp[2] + 5, 13);
      if (bright === 2) {
        plot(lp[0] - 4, lp[1] - 4, lp[2] + 5, 13);
        plot(lp[0] + 4, lp[1] - 4, lp[2] + 5, 13);
      }
    }

    flush();
    return canvas;
  };
})();
return hauntedcart_iso;
},
function(){
const clownballtoss_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 40],     // 1 outline
    [206, 198, 214],  // 2 face cream shade
    [244, 238, 240],  // 3 face cream mid
    [255, 255, 255],  // 4 pure white
    [156, 22, 38],    // 5 red deep
    [232, 46, 56],    // 6 red mid
    [255, 128, 126],  // 7 red hi
    [186, 78, 20],    // 8 orange hair deep
    [242, 132, 34],   // 9 orange hair mid
    [255, 194, 88],   // 10 orange hair light
    [28, 86, 184],    // 11 blue deep
    [56, 146, 244],   // 12 blue mid
    [146, 214, 255],  // 13 blue light
    [206, 152, 20],   // 14 bulb yellow deep
    [254, 216, 56],   // 15 bulb yellow mid
    [255, 246, 148],  // 16 bulb glow bright
    [252, 146, 174],  // 17 rosy cheek
    [28, 22, 42],     // 18 dark mouth interior
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function sphere(bx, by, bz, r, cD, cM, cL, spec, bias = 0) {
    const p = proj(bx, by, bz);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.3) continue;
        const nz = Math.sqrt(Math.max(0, r * r - d2)) / r;
        let c = cM;
        if (dx + dy < -r * 0.35) c = cL;
        else if (dx + dy > r * 0.35 || d2 > r * r - 1.5) c = cD;
        if (spec && dx === -1 && dy === -1) c = spec;
        plot(p[0] + dx, p[1] + dy, p[2] + nz * r + bias, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const bulbLit = (t >= 18 && t <= 29);

    // Base stand feet
    topFace(-16, 16, -7, 7, 2.5, 11);
    leftFace(-16, 16, 0, 2.5, 7, 12);
    rightFace(-7, 7, 0, 2.5, 16, 11);

    // Curly bright orange side hair puffs flanking the thick clown head board
    for (const side of [-1, 1]) {
      sphere(side * 16.5, 0, 24, 5.6, 8, 9, 10, 0, 0.2);
      sphere(side * 18.2, 0.5, 17, 5.2, 8, 9, 10, 0, 0.2);
      sphere(side * 15.8, 0, 11, 4.8, 8, 9, 10, 0, 0.2);
    }

    // Thick extruded oval cream-white clown face target board (y: -4..3)
    for (let y = -4; y <= 3; y += 0.8) {
      leftFace(-16, 16, 3, 38, y, (x, z) => {
        const dx = x / 15.2, dz = (z - 20.5) / 17.5;
        if (dx * dx + dz * dz > 1.0) return 0;
        if (y < 2.2) return 2;
        // Front face features
        // Big red lipstick mouth rim + dark open ball-toss hole
        const mx = x / 9.2, mz = (z - 12) / 6.2;
        const md = mx * mx + mz * mz;
        if (md <= 1.0) {
          if (md > 0.62) return z > 13.5 ? 7 : 6;
          if (md > 0.50) return 5;
          if (z > 14 && Math.abs(x) < 4) return 4; // teeth peek
          return 18;
        }
        // Rosy pink cheeks
        if (Math.hypot((Math.abs(x) - 9.5) / 2.6, (z - 18.5) / 1.8) <= 1.0) return 17;
        // Eyes
        const ex = Math.abs(x) - 6.2, ez = z - 26;
        if (bulbLit) {
          if (Math.abs(ez - (1.2 - Math.abs(ex) * 0.8)) < 0.9 && Math.abs(ex) < 2.6) return 11;
        } else {
          if (ex * ex / 4.2 + ez * ez / 5.5 <= 1.0) return (ex < -0.5 && ez > 0.5) ? 4 : 1;
          if (Math.abs(ez - 4.2) < 0.7 && Math.abs(ex) < 2.2) return 12;
        }
        if (dx - dz > 0.65) return 2;
        if (dz - dx > 0.55) return 4;
        return 3;
      }, y > 2.2 ? 0.5 : -0.1);
    }

    // Mini blue clown hat brim + dome atop forehead
    topFace(-9.5, 9.5, -2.5, 4.5, 39.2, 15);
    leftFace(-9.5, 9.5, 36.5, 39.2, 4.5, 14);
    rightFace(-2.5, 4.5, 36.5, 39.2, 9.5, 14);
    sphere(0, 0.5, 41.2, 5.8, 11, 12, 13, 4, 0.5);

    // Yellow jackpot bulb standing atop hat
    sphere(0, 0.5, 48.2, 3.8, bulbLit ? 15 : 14, bulbLit ? 16 : 15, 4, 4, 1.0);
    if (bulbLit) {
      const bp = proj(0, 0.5, 48.2);
      for (let i = 0; i < 6; i++) {
        const a = Math.PI + i * (Math.PI / 5);
        const len = (t % 2 === 0) ? 7.5 : 5.5;
        plot(bp[0] + Math.cos(a) * len, bp[1] + Math.sin(a) * len, bp[2] + 6, 4);
        plot(bp[0] + Math.cos(a) * (len - 2), bp[1] + Math.sin(a) * (len - 2), bp[2] + 6, 16);
      }
    }

    // Big glossy 3D red clown nose protruding outward
    sphere(0, 6.2, 21.2, 4.0, 5, 6, 7, 4, 2.0);

    // Small blue ball flying along 3D parabola from front-left into clown mouth
    if (t <= 17) {
      const u = t / 17;
      const bx = -12 + u * 12;
      const by = 22 - u * 19;
      const bz = 5 + u * 7 + 4 * u * (1 - u) * 14;
      sphere(bx, by, bz, u > 0.7 ? 2.5 : 3.2, 11, 12, 13, 4, 2.5);
    } else if (t >= 31) {
      const u = (t - 31) / 9;
      sphere(-12, 22, 2 + Math.sin(u * Math.PI * 0.5) * 3, 3.0, 11, 12, 13, 4, 2.5);
    }

    flush();
    return canvas;
  };
})();
return clownballtoss_iso;
},
function(){
const foosballtable_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [122, 74, 34],    // 2 wood deep
    [182, 118, 56],   // 3 wood mid
    [228, 168, 92],   // 4 wood light
    [250, 212, 146],  // 5 wood hi
    [20, 92, 52],     // 6 pitch deep
    [34, 138, 76],    // 7 pitch mid
    [54, 166, 96],    // 8 pitch stripe
    [228, 236, 246],  // 9 lines / ball
    [255, 255, 255],  // 10 pure white
    [146, 158, 184],  // 11 steel rod deep
    [214, 224, 240],  // 12 steel rod bright
    [38, 40, 56],     // 13 black grip / leg
    [164, 24, 38],    // 14 red deep
    [234, 52, 62],    // 15 red mid
    [26, 78, 174],    // 16 blue deep
    [58, 142, 242],   // 17 blue mid
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function segThick(p0, p1, r, c, cHi, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.8));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = a[0] + (b[0] - a[0]) * u, sy = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u + bias;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          plot(sx + dx, sy + dy, d, (cHi && dx + dy < -0.5) ? cHi : c);
        }
      }
    }
  }
  function drawPlayer(px, py, isRed, kick) {
    const d = isRed ? 14 : 16, m = isRed ? 15 : 17;
    const dx = kick * 2.5;
    box(px - 1 + dx, py - 1.2, 16, px + 1 + dx, py + 1.2, 18.8, 13, 13, 13);
    box(px - 1.6, py - 1.6, 18.8, px + 1.6, py + 1.6, 22.8, m, m, d);
    box(px - 1.2, py - 1.2, 22.8, px + 1.2, py + 1.2, 25.2, 5, 5, 4);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // 4 dark corner table legs
    for (const [lx, ly] of [[-18, -10], [15, -10], [-18, 7], [15, 7]]) {
      box(lx, ly, 0, lx + 3, ly + 3, 11, 13, 13, 1);
    }

    // Wooden foosball cabinet walls & recessed emerald pitch
    box(-19, -11, 11, 19, 11, 19,
      (x, y) => {
        if (Math.abs(x) > 16.5 || Math.abs(y) > 8.8) return x < -16 || y < -8.8 ? 5 : 4;
        if (Math.abs(x) < 0.7) return 9;
        const dc = Math.hypot(x, y);
        if (Math.abs(dc - 3.6) < 0.65) return 9;
        if ((x < -11.5 || x > 11.5) && Math.abs(y) < 4.5) {
          if (Math.abs(Math.abs(y) - 4.2) < 0.5 || Math.abs(Math.abs(x) - 11.8) < 0.5) return 9;
        }
        return (Math.floor((x + 17) / 5.5) & 1) === 0 ? 7 : 8;
      },
      (x, z) => z > 17.5 ? 5 : z < 12.5 ? 2 : 3,
      (y, z) => (Math.abs(y) < 4.2 && z > 13.5 && z < 17) ? 13 : (z > 17.5 ? 4 : 2)
    );
    // Raised wood top side rail lips
    box(-19, -11, 19, 19, -8.8, 20.8, 5, 4, 2);
    box(-19, 8.8, 19, 19, 11, 20.8, 5, 3, 2);
    box(-19, -11, 19, -16.5, 11, 20.8, 5, 4, 2);
    box(16.5, -11, 19, 19, 11, 20.8, 4, 3, 2);

    // Ball motion (matches 16bit cycle N=40)
    let bx = 0, by = 0, kickRed = 0, kickBlue = 0;
    if (t >= 7 && t <= 11) kickRed = Math.sin(((t - 7) / 4) * Math.PI);
    if (t >= 9 && t <= 20) {
      const u = (t - 9) / 11;
      bx = u * 14;
      by = -Math.sin(u * Math.PI) * 1.8;
    } else if (t > 20 && t <= 32) {
      const u = (t - 20) / 12;
      bx = 14 - u * 14;
      by = Math.sin(u * Math.PI) * 1.8;
      kickBlue = u < 0.35 ? -Math.sin((u / 0.35) * Math.PI) * 0.7 : 0;
    }
    const bp = proj(bx, by, 19.6);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) plot(bp[0] + dx, bp[1] + dy, bp[2] + 1.2, dx + dy > 1 ? 11 : 10);
      }
    }

    // 4 steel rods with alternating black rubber handles + 3D player figures
    const rods = [
      { x: -11, isRed: true, handleFront: false, ys: [0], kick: 0 },
      { x: -4, isRed: true, handleFront: true, ys: [-3.5, 3.5], kick: kickRed },
      { x: 4, isRed: false, handleFront: false, ys: [-3.5, 3.5], kick: kickBlue },
      { x: 11, isRed: false, handleFront: true, ys: [0], kick: 0 }
    ];
    for (const r of rods) {
      const y0 = r.handleFront ? -12.5 : -16.5;
      const y1 = r.handleFront ? 16.5 : 12.5;
      segThick([r.x, y0, 20.6], [r.x, y1, 20.6], 0, 11, 12, 1.5);
      if (r.handleFront) segThick([r.x, 12.5, 20.6], [r.x, 17, 20.6], 1, 13, 13, 1.8);
      else segThick([r.x, -17, 20.6], [r.x, -12.5, 20.6], 1, 13, 13, 1.8);
      for (const py of r.ys) drawPlayer(r.x, py, r.isRed, r.kick);
    }

    // Impact sparkle when ball hits right goal mouth
    if (t >= 19 && t <= 22) {
      const sp = proj(15.5, 0, 20.5);
      plot(sp[0], sp[1], sp[2] + 3, 10);
      plot(sp[0] - 2, sp[1] - 1, sp[2] + 3, 10);
      plot(sp[0] + 1, sp[1] + 2, sp[2] + 3, 10);
    }

    flush();
    return canvas;
  };
})();
return foosballtable_iso;
},
function(){
const billiardtable_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 18, 34],     // 1 outline
    [76, 40, 22],     // 2 dark walnut deep
    [124, 68, 36],    // 3 walnut mid
    [176, 108, 58],   // 4 walnut light
    [214, 152, 92],   // 5 wood hi
    [18, 86, 56],     // 6 felt deep
    [26, 128, 80],    // 7 felt mid
    [42, 158, 98],    // 8 felt hi
    [22, 22, 34],     // 9 pocket / leg
    [224, 232, 244],  // 10 white ball shade
    [255, 255, 255],  // 11 pure white
    [244, 200, 48],   // 12 yellow ball
    [228, 52, 58],    // 13 red ball
    [48, 134, 236],   // 14 blue ball
    [164, 72, 212],   // 15 purple ball
    [242, 128, 36],   // 16 orange ball
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawBall(bx, by, cBase) {
    const r = 2.4;
    const sp = proj(bx, by, 18.2);
    plot(sp[0] + 1, sp[1] + 2, sp[2] + 0.2, 6);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        let c = cBase;
        if (dx === -1 && dy === -1) c = 11;
        else if (dx + dy > 2) c = 1;
        plot(sp[0] + dx, sp[1] + dy, sp[2] + 1.5, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // 4 chunky walnut legs underneath
    for (const [lx, ly] of [[-19, -11], [15, -11], [-19, 7], [15, 7]]) {
      box(lx, ly, 0, lx + 4, ly + 4, 11, 2, 3, 2);
    }

    // Thick walnut body + emerald felt playing bed
    const pockets = [
      [-17.2, -9.2], [0, -9.6], [17.2, -9.2],
      [-17.2, 9.2], [0, 9.6], [17.2, 9.2]
    ];
    box(-20, -12, 11, 20, 12, 17,
      (x, y) => {
        for (const [px0, py0] of pockets) {
          if (Math.hypot(x - px0, y - py0) < 2.3) return 9;
        }
        if (Math.abs(x) > 16.8 || Math.abs(y) > 9.0) {
          if (Math.abs(y) > 10.2 && (Math.abs(x + 8) < 0.7 || Math.abs(x - 8) < 0.7)) return 5;
          return (x < -16.8 || y < -9.0) ? 5 : 4;
        }
        if (x < -15.5 || y < -7.6) return 6;
        return y < 0 ? 8 : 7;
      },
      (x, z) => z > 15.5 ? 5 : z < 12.5 ? 2 : 3,
      (y, z) => z > 15.5 ? 4 : 2
    );

    // Break shot animation (matches 16bit cycle N=40)
    let cueX = -11, apexNudge = 0, spark = false;
    if (t <= 14) {
      const u = t / 14;
      cueX = -11 + u * u * 13;
    } else if (t <= 22) {
      const u = (t - 14) / 8;
      cueX = 2 - u * 3;
      apexNudge = Math.sin(u * Math.PI) * 2.2;
      spark = u < 0.45;
    } else {
      const u = (t - 22) / 17;
      cueX = -1 - u * 10;
    }

    // Triangular rack of colorful pool balls on right (+x)
    const rack = [
      [5 + apexNudge, 0, 12],
      [8.5, -2.5, 13], [8.5, 2.5, 14],
      [12, -4.5, 15], [12, 0, 9], [12, 4.5, 16]
    ];
    for (const [rx, ry, rc] of rack) drawBall(rx, ry, rc);
    // White cue ball
    drawBall(cueX, 0, 10);

    if (spark) {
      const sp = proj(3.5, 0, 20.5);
      plot(sp[0], sp[1], sp[2] + 3, 11);
      plot(sp[0] - 1, sp[1], sp[2] + 3, 12);
      plot(sp[0] + 1, sp[1], sp[2] + 3, 12);
      plot(sp[0], sp[1] - 1, sp[2] + 3, 12);
      plot(sp[0], sp[1] + 1, sp[2] + 3, 12);
    }

    flush();
    return canvas;
  };
})();
return billiardtable_iso;
},
function(){
const bowlinglane_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [134, 88, 38],    // 2 wood lane deep
    [192, 136, 66],   // 3 wood lane mid
    [234, 184, 104],  // 4 wood lane light
    [252, 222, 154],  // 5 wood lane sheen
    [40, 44, 66],     // 6 gutter dark
    [76, 86, 118],    // 7 gutter rim mid
    [164, 24, 38],    // 8 red pinsetter deep
    [232, 48, 58],    // 9 red pinsetter mid
    [255, 122, 118],  // 10 red hi
    [186, 198, 220],  // 11 white pin shade
    [238, 244, 252],  // 12 white pin mid
    [255, 255, 255],  // 13 pure white glint
    [24, 24, 40],     // 14 back pit shadow
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawPin(px, py, shine) {
    const sp = proj(px, py, 5);
    const rows = [
      [-1, 0, 12], [-1, 1, 12], [0, 0, 9],
      [-1, 1, 12], [-2, 2, 12], [-2, 2, 11], [-1, 1, 11]
    ];
    for (let r = 0; r < rows.length; r++) {
      const y = sp[1] - (rows.length - 1 - r);
      const [a, b, baseC] = rows[r];
      for (let dx = a; dx <= b; dx++) {
        let c = dx === a ? (shine ? 13 : 12) : dx === b && b >= 1 ? 11 : baseC;
        if (r === 2) c = dx === a ? 10 : 9;
        if (shine && r === 1) c = 13;
        plot(sp[0] + dx, y, sp[2] + (rows.length - r) * 0.05 + 1.0, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Glossy maple wood bowling lane + dark side gutters (y: -21..21)
    box(-11, -21, 0, 11, 21, 5,
      (x, y) => {
        if (Math.abs(x) > 8.4) return Math.abs(x) > 9.9 ? 7 : 6;
        const plank = Math.floor((x + 9) * 0.8);
        let c = (plank & 1) === 0 ? 4 : 3;
        if (Math.abs(x) < 1.3 && y > -15) c = 5;
        // Red aiming arrows on wood lane
        if (y > 4 && y < 7 && Math.abs(x) < 0.7) c = 8;
        if (y > 7 && y < 9.5 && (Math.abs(x + 2.8) < 0.6 || Math.abs(x - 2.8) < 0.6)) c = 8;
        if (y > 19.2) c = 2;
        return c;
      },
      (x, z) => z > 3.5 ? 4 : 2,
      (y, z) => z > 3.5 ? 7 : 6
    );

    // Rear pinsetter pit backdrop + arch hood (open in front of pins!)
    box(-12, -22, 5, 12, -19.5, 22, 10, 14, 8);
    box(-12, -22, 5, -9.8, -11, 22, 10, 9, 8);
    box(9.8, -22, 5, 12, -11, 22, 10, 9, 8);
    box(-12, -22, 19.5, 12, -10.5, 23, 10, 9, 8);

    // 10 crisp white bowling pins racked in classic triangle at y = -17..-8
    const pinShine = (t >= 18 && t <= 26);
    for (const px of [-6, -2, 2, 6]) drawPin(px, -17, pinShine && t >= 20);
    for (const px of [-4, 0, 4]) drawPin(px, -13.5, pinShine && t >= 19);
    for (const px of [-2, 2]) drawPin(px, -10, pinShine);
    drawPin(0, -6.5, pinShine);

    // Overhead red horizontal pinsetter sweep bar descends, grooms, shines, lifts back!
    let barZ = 17;
    if (t >= 4 && t <= 14) {
      const u = (t - 4) / 10;
      barZ = 17 - u * u * 8.5;
    } else if (t > 14 && t <= 24) barZ = 8.5;
    else if (t > 24 && t <= 36) {
      const u = (t - 24) / 12;
      barZ = 8.5 + u * 8.5;
    }
    box(-8.5, -5.2, barZ, -7.2, -3.8, 19.5, 7, 7, 6);
    box(7.2, -5.2, barZ, 8.5, -3.8, 19.5, 7, 7, 6);
    box(-9.2, -5.5, barZ - 2.2, 9.2, -3.5, barZ + 0.8, 10, 9, 8);

    // Dancing white sparkles over pins when freshly groomed
    if (t >= 19 && t <= 25) {
      const sx = -5 + (t - 19) * 1.6;
      const sp = proj(sx, -11, 14);
      plot(sp[0], sp[1], sp[2] + 4, 13);
      plot(sp[0] - 1, sp[1], sp[2] + 4, 12);
      plot(sp[0] + 1, sp[1], sp[2] + 4, 12);
      plot(sp[0], sp[1] - 1, sp[2] + 4, 12);
    }

    flush();
    return canvas;
  };
})();
return bowlinglane_iso;
},
function(){
const automahjong_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 18, 34],     // 1 outline
    [40, 42, 60],     // 2 outer black frame deep
    [68, 72, 98],     // 3 outer frame mid
    [110, 118, 150],  // 4 outer frame bevel light
    [18, 92, 56],     // 5 felt green deep
    [28, 138, 82],    // 6 felt green mid
    [48, 172, 106],   // 7 felt green light
    [206, 200, 186],  // 8 ivory tile shade
    [244, 240, 228],  // 9 ivory tile face
    [255, 255, 255],  // 10 pure white glint
    [34, 156, 98],    // 11 tile green back
    [246, 206, 72],   // 12 score stick yellow
    [232, 68, 72],    // 13 score stick red
    [82, 174, 244],   // 14 score stick blue
    [24, 30, 42],     // 15 pit recess interior
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Center pedestal column & base plate underneath
    box(-9, -9, 0, 9, 9, 3, 4, 3, 2);
    box(-4.5, -4.5, 3, 4.5, 4.5, 11, 3, 3, 2);

    // Elevator hatch & rising white mahjong tile wall animation (N=44)
    let lidOpen = 0, wallLift = 0;
    if (t >= 6 && t <= 12) lidOpen = (t - 6) / 6;
    else if (t > 12 && t <= 28) {
      lidOpen = 1;
      if (t <= 18) wallLift = (t - 12) / 6;
      else if (t <= 23) wallLift = 1;
      else wallLift = 1 - (t - 23) / 5;
    } else if (t > 28 && t <= 34) lidOpen = 1 - (t - 28) / 6;

    // Square automatic mahjong table top deck + point-stick trays
    box(-16, -16, 11, 16, 16, 16,
      (x, y) => {
        if (Math.abs(x) > 12 || Math.abs(y) > 12) {
          // 4 recessed point-stick trays
          if (Math.abs(x) < 6.8 && Math.abs(y) > 13.1 && Math.abs(y) < 14.9) {
            return x < -2.5 ? 10 : x < 2 ? 12 : 13;
          }
          if (Math.abs(y) < 6.8 && Math.abs(x) > 13.1 && Math.abs(x) < 14.9) {
            return y < -2.5 ? 10 : y < 2 ? 14 : 12;
          }
          return (x < -12.5 || y < -12.5) ? 4 : 3;
        }
        if (Math.abs(x) > 11.2 || Math.abs(y) > 11.2) return 1;
        // Center elevator hatch square
        if (Math.abs(x) < 4.0 && Math.abs(y) < 4.0) {
          if (Math.abs(x) > 3.2 || Math.abs(y) > 3.2) return 1;
          if (lidOpen > 0.2) return Math.abs(x) < 3.0 - lidOpen * 1.4 && Math.abs(y) < 3.0 - lidOpen * 1.4 ? 2 : 15;
          if (Math.abs(x) < 1.1 && Math.abs(y) < 1.1) return 12;
          return 3;
        }
        if (x < -9.2 || y < -9.2) return 5;
        if (x > 9.2 || y > 9.2) return 7;
        return 6;
      },
      (x, z) => z > 14.5 ? 4 : z < 12 ? 2 : 3,
      (y, z) => z > 14.5 ? 3 : 2
    );

    // Rising crisp white ivory mahjong tile walls along all 4 sides!
    if (wallLift > 0.05) {
      const h = wallLift * 4.2;
      for (let i = 0; i < 6; i++) {
        const tx = -8.0 + i * 2.75;
        box(tx, -9.5, 16, tx + 2.0, -7.5, 16 + h, 11, 9, 8);
        box(tx, 7.5, 16, tx + 2.0, 9.5, 16 + h, 11, 9, 8);
      }
      for (let i = 0; i < 5; i++) {
        const ty = -6.8 + i * 2.75;
        box(-9.5, ty, 16, -7.5, ty + 2.0, 16 + h, 11, 9, 8);
        box(7.5, ty, 16, 9.5, ty + 2.0, 16 + h, 11, 9, 8);
      }
      if (wallLift > 0.85) {
        const gp = proj(-7 + ((t * 2) % 14), -9.5, 16.5 + h);
        plot(gp[0], gp[1], gp[2] + 2, 10);
        const gp2 = proj(7 - ((t * 2) % 14), 9.5, 16.5 + h);
        plot(gp2[0], gp2[1], gp2[2] + 2, 10);
      }
    }

    flush();
    return canvas;
  };
})();
return automahjong_iso;
},
function(){
const blocktower_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [34, 22, 34],     // 1 outline
    [118, 72, 34],    // 2 wood deep (right side)
    [172, 114, 56],   // 3 wood mid (front-left)
    [222, 166, 96],   // 4 wood light (top)
    [248, 212, 146],  // 5 wood highlight edge
    [48, 32, 38],     // 6 hollow slot shadow
    [146, 92, 42],    // 7 wood grain line
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function woodBlock(x0, y0, z0, x1, y1, z1) {
    topFace(x0, x1, y0, y1, z1, (x, y) => {
      if (Math.abs(x - x0) < 0.55 || Math.abs(y - y0) < 0.55 || Math.abs(x - x1) < 0.55 || Math.abs(y - y1) < 0.55) return 5;
      return (Math.floor(x + y) % 5 === 0) ? 3 : 4;
    });
    leftFace(x0, x1, z0, z1, y1, (x, z) => {
      if (z < z0 + 0.65 || x < x0 + 0.55 || x > x1 - 0.55) return 7;
      return z > z1 - 0.8 ? 5 : 3;
    });
    rightFace(y0, y1, z0, z1, x1, (y, z) => {
      if (z < z0 + 0.65 || y < y0 + 0.55 || y > y1 - 0.55) return 6;
      return z > z1 - 0.8 ? 3 : 2;
    });
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Pull out middle right block (layer 4, index 2) while upper tower wobbles gently!
    let pull = 0, wobble = 0;
    if (t >= 6 && t <= 22) {
      const u = (t - 6) / 16;
      pull = u * u * (3 - 2 * u) * 10;
      if (u > 0.35) wobble = Math.sin((t - 6) * 1.4) * 0.7;
    } else if (t > 22 && t <= 29) {
      pull = 10;
      wobble = Math.sin((t - 22) * 1.6) * 1.0;
    } else if (t > 29 && t <= 42) {
      const u = (t - 29) / 13;
      pull = (1 - u * u * (3 - 2 * u)) * 10;
    }

    const layerH = 5.0;
    const layers = 9;
    const bw = 6.0; // 3 * 6 = 18 wide (-9..9)
    for (let L = 0; L < layers; L++) {
      const z0 = L * layerH, z1 = z0 + layerH - 0.15;
      const sw = L > 4 ? wobble : 0;
      if (L % 2 === 0) {
        // 3 blocks running along Y (ends face +y front-left!)
        for (let i = 0; i < 3; i++) {
          const x0 = -9 + i * bw + sw;
          const x1 = x0 + bw - 0.25;
          const dyPull = (L === 4 && i === 2) ? pull : 0;
          woodBlock(x0, -9 + dyPull, z0, x1, 9 + dyPull, z1);
        }
      } else {
        // 3 blocks running along X (ends face +x right-front!)
        for (let i = 0; i < 3; i++) {
          const y0 = -9 + i * bw + sw * 0.5;
          const y1 = y0 + bw - 0.25;
          woodBlock(-9 + sw, y0, z0, 9 + sw, y1, z1);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return blocktower_iso;
},
function(){
const backgammon_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [30, 18, 34],     // 1 outline
    [82, 42, 22],     // 2 dark wood case deep
    [134, 74, 36],    // 3 dark wood case mid
    [186, 114, 58],   // 4 wood rim hi
    [224, 206, 174],  // 5 cream board shade
    [248, 236, 210],  // 6 cream board mid
    [164, 30, 42],    // 7 red triangle deep
    [214, 56, 62],    // 8 red triangle mid
    [194, 152, 54],   // 9 brass hinge
    [248, 216, 110],  // 10 brass light
    [40, 42, 56],     // 11 black checker deep
    [76, 80, 102],    // 12 black checker hi
    [206, 198, 184],  // 13 white checker shade
    [255, 253, 246],  // 14 white checker hi
    [176, 146, 104],  // 15 warm tan alt triangle
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function drawChecker(bx, by, bz, isWhite) {
    const sp = proj(bx, by, bz);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 5) continue;
        const c = d > 3.2 ? 1 : isWhite ? (dx + dy > 1 ? 13 : 14) : (dx + dy < 0 ? 12 : 11);
        plot(sp[0] + dx, sp[1] + dy, sp[2] + 1.5, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Open rich walnut wooden backgammon case
    leftFace(-20, 20, 0, 5.5, 14, (x, z) => z > 4.4 ? 4 : z < 1.3 ? 2 : 3);
    rightFace(-14, 14, 0, 5.5, 20, (y, z) => z > 4.4 ? 3 : 2);
    topFace(-20, 20, -14, 14, 5.5, (x, y) => {
      // Center walnut divider bar & 2 brass hinges
      if (Math.abs(x) < 1.6) {
        if ((y > -8 && y < -4.5) || (y > 4.5 && y < 8)) return x > 0.5 ? 9 : 10;
        return x < 0 ? 3 : 2;
      }
      // Outer walnut border rim
      if (Math.abs(x) > 18 || Math.abs(y) > 11.8) return (x < -18 || y < -11.8) ? 4 : 3;
      // Left & right cream playing beds with alternating red & tan triangular points!
      const lx = x < 0 ? x + 18 : x - 1.6;
      const idx = Math.floor(lx / (16.4 / 6));
      const frac = (lx % (16.4 / 6)) / (16.4 / 6);
      if (y < -2.2) {
        const prog = (y - (-11.8)) / 9.6;
        if (Math.abs(frac - 0.5) < (1 - prog) * 0.48) return (idx & 1) === 0 ? 8 : 15;
      }
      if (y > 2.2) {
        const prog = (11.8 - y) / 9.6;
        if (Math.abs(frac - 0.5) < (1 - prog) * 0.48) return (idx & 1) === 0 ? 15 : 8;
      }
      return y < -9.5 ? 5 : 6;
    });

    // Static checker stacks resting on triangular points
    const whites = [[-16.5, -10], [-16.5, -6.5], [3.5, 10], [3.5, 6.5], [11.5, 10], [14.2, -10]];
    const blacks = [[-16.5, 10], [-16.5, 6.5], [-8.5, -10], [-5.5, -10], [3.5, -10], [16.5, 10], [16.5, 6.5]];
    for (const [x, y] of whites) drawChecker(x, y, 6.0, true);
    for (const [x, y] of blacks) drawChecker(x, y, 6.0, false);

    // Animated hopping white checker arcing across the board & back!
    let mx = 8.5, my = 10, arcH = 0;
    if (t <= 16) {
      const u = t / 16;
      mx = 8.5 - u * 11.5;
      my = 10 - u * 20;
      arcH = Math.sin(u * Math.PI) * 9;
    } else if (t <= 24) {
      mx = -3; my = -10; arcH = 0;
    } else if (t <= 40) {
      const u = (t - 24) / 16;
      mx = -3 + u * 11.5;
      my = -10 + u * 20;
      arcH = Math.sin(u * Math.PI) * 9;
    }
    if (arcH > 0.5) {
      const sh = proj(mx, my, 5.7);
      plot(sh[0], sh[1], sh[2] + 0.3, 5);
      plot(sh[0] - 1, sh[1], sh[2] + 0.3, 5);
      plot(sh[0] + 1, sh[1], sh[2] + 0.3, 5);
    }
    drawChecker(mx, my, 6.0 + arcH, true);

    flush();
    return canvas;
  };
})();
return backgammon_iso;
},
function(){
const mancalaboard_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 34],     // 1 outline
    [118, 68, 32],    // 2 wood deep
    [176, 114, 54],   // 3 wood mid
    [224, 166, 94],   // 4 wood light
    [248, 212, 146],  // 5 wood hi
    [82, 46, 22],     // 6 cup shadow
    [142, 86, 42],    // 7 cup bottom
    [42, 126, 232],   // 8 blue gem
    [146, 216, 255],  // 9 blue light
    [226, 48, 58],    // 10 red gem
    [255, 138, 134],  // 11 red light
    [46, 178, 102],   // 12 green gem
    [248, 204, 54],   // 13 amber gem
    [255, 255, 255],  // 14 white specular
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function drawGem(gx, gy, gz, baseC, lightC) {
    const sp = proj(gx, gy, gz);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4) continue;
        let c = baseC;
        if (dx === -1 && dy === -1) c = 14;
        else if (dx + dy < 0) c = lightC;
        plot(sp[0] + dx, sp[1] + dy, sp[2] + 1.5, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const pitXs = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5];
    const pitYs = [-4.2, 4.2];

    // Rounded honey-oak wooden slab body (z: 0..5.5)
    for (let z = 0; z <= 5.5; z += 0.65) {
      const minX = Math.max(2, Math.floor(cx - 38));
      const maxX = Math.min(S - 3, Math.ceil(cx + 38));
      const minY = Math.max(2, Math.floor(cy - 28 - z));
      const maxY = Math.min(S - 3, Math.ceil(cy + 28 - z));
      const isTop = z > 4.9;
      for (let sy = minY; sy <= maxY; sy++) {
        const b = (sy - cy + z) * 2;
        for (let sx = minX; sx <= maxX; sx++) {
          const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
          const rx = Math.max(0, Math.abs(x) - 18);
          const ry = Math.max(0, Math.abs(y) - 6.5);
          if (rx * rx + ry * ry > 22) continue;
          let c;
          if (!isTop) {
            c = x > 14 ? 2 : 3;
            if (z < 1.0) c = 2;
          } else {
            c = 4;
            if (x < -19 || y < -9.5) c = 5;
            if (Math.abs(y) < 0.5 && Math.abs(x) < 15) c = 2;
            // 2 large oval store pits at ends
            for (const endX of [-18, 18]) {
              const d = Math.hypot((x - endX) / 2.8, y / 6.2);
              if (d <= 1.0) c = d > 0.72 && (x < endX || y < 0) ? 6 : 7;
            }
            // 12 round carved cups (2x6)
            for (const py of pitYs) {
              for (const px of pitXs) {
                const d = Math.hypot((x - px) / 2.0, (y - py) / 2.4);
                if (d <= 1.0) c = d > 0.65 && y < py ? 6 : 7;
              }
            }
          }
          plot(sx, sy, x + y + z, c);
        }
      }
    }

    // Colorful glossy glass gems resting inside stores & cups
    drawGem(-18, -2.5, 6.0, 8, 9); drawGem(-18, 2.5, 6.0, 12, 12);
    drawGem(18, -2.5, 6.0, 10, 11); drawGem(18, 2.5, 6.0, 13, 13);
    drawGem(-12.5, -4.2, 6.0, 12, 12); drawGem(-7.5, -4.2, 6.0, 13, 13);
    drawGem(2.5, -4.2, 6.0, 8, 9); drawGem(7.5, -4.2, 6.0, 10, 11); drawGem(12.5, -4.2, 6.0, 13, 13);
    drawGem(-12.5, 4.2, 6.0, 10, 11); drawGem(-7.5, 4.2, 6.0, 12, 12);
    drawGem(-2.5, 4.2, 6.0, 8, 9); drawGem(7.5, 4.2, 6.0, 13, 13); drawGem(12.5, 4.2, 6.0, 12, 12);

    // Hopping animated blue & red glass stones arcing gracefully between cups!
    let bx = -2.5, bh = 0;
    if (t <= 14) { const u = t / 14; bx = -2.5 + u * 5.0; bh = Math.sin(u * Math.PI) * 8; }
    else if (t <= 22) bx = 2.5;
    else if (t <= 36) { const u = (t - 22) / 14; bx = 2.5 - u * 5.0; bh = Math.sin(u * Math.PI) * 8; }
    drawGem(bx, -4.2, 6.0 + bh, 8, 9);

    let rx = 2.5, rh = 0;
    if (t >= 8 && t <= 22) { const u = (t - 8) / 14; rx = 2.5 + u * 5.0; rh = Math.sin(u * Math.PI) * 7.5; }
    else if (t > 22 && t <= 30) rx = 7.5;
    else if (t > 30) { const u = (t - 30) / 13; rx = 7.5 - u * 5.0; rh = Math.sin(u * Math.PI) * 7.5; }
    drawGem(rx, 4.2, 6.0 + rh, 10, 11);

    flush();
    return canvas;
  };
})();
return mancalaboard_iso;
}
]);
